import {
  buildZiWeiLunarMeta,
  resolveZiWeiBirthClockDate
} from './ziwei_calendar.js';
import { getZiWeiStarDisplayName } from './ziwei_naming.js';

const LOGGER_PREFIX = '[ZiWeiCopy]';
// 小限、流年都是 12 年一轮，列满 10 轮即覆盖 120 个虚岁，与提示词声明的
// “十二个大限共一百二十个流年”一致。
const COPY_CYCLE_AGE_LIMIT = 10;
const BRANCH_ORDER = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥'];
const ANALYSIS_ROLE_PROMPT = '你现在是资深的国学易经术数领域专家，请基于下面的紫微斗数规则总纲，详细分析下面这个文墨天机紫微斗数命盘，综合使用三合紫微、飞星紫微、河洛紫微、钦天四化等各流派紫微斗数的分析技法，对命盘十二宫星曜分布、限流叠宫和各宫位间的飞宫四化进行细致分析，进而对命主的健康、学业、事业、财运、人际关系、婚姻和感情等各个方面进行全面分析和总结，关键事件须给出发生时间范围、吉凶属性、事件对命主的影响程度等信息，并结合命主的自身特点给出针对性的解决方案和建议。另外，命盘信息里附带了十二个大限共一百二十个流年的信息，请对前八个大限的所有流年进行分析，给出每一年需要关注的重大事件和注意事项。最后，别忘了提醒用户上述分析仅限于研究或娱乐目的使用。';

const padNumber = (value) => String(value).padStart(2, '0');

const formatClockDateTime = (date) => {
  if (!(date instanceof Date) || Number.isNaN(date.getTime())) {
    return '未提供';
  }

  return `${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()} ${padNumber(date.getHours())}:${padNumber(date.getMinutes())}`;
};

const buildPromptHeaderLines = (ruleGuideText) => {
  const trimmedRule = typeof ruleGuideText === 'string' ? ruleGuideText.trim() : '';

  if (!trimmedRule) {
    console.warn(`${LOGGER_PREFIX} 未传入紫微斗数规则总纲文本，跳过规则前缀段落`);
    return [ANALYSIS_ROLE_PROMPT];
  }

  return [
    ANALYSIS_ROLE_PROMPT,
    '',
    '规则总纲如下：',
    '',
    trimmedRule
  ];
};

const appendPalaceSuffix = (palaceName) => {
  if (typeof palaceName !== 'string') {
    return '未识别宫';
  }

  const normalizedName = palaceName.trim();

  if (!normalizedName) {
    return '未识别宫';
  }

  return normalizedName.endsWith('宫') ? normalizedName : `${normalizedName}宫`;
};

const formatMutagenTags = (star) => {
  const tags = [];

  if (star?.brightness) {
    tags.push(`[${star.brightness}]`);
  }

  if (star?.mutagen) {
    tags.push(`[生年${star.mutagen}]`);
  }

  const selfMutagens = Array.isArray(star?.selfMutagens)
    ? star.selfMutagens.filter((item) => typeof item === 'string' && item.trim())
    : [];

  selfMutagens.forEach((mutagen) => {
    tags.push(`[自化${mutagen}]`);
  });

  return tags.join('');
};

const formatStarLabel = (star) => {
  if (!star || typeof star !== 'object') {
    return '未识别';
  }

  const displayName = getZiWeiStarDisplayName(star.name || '');
  return `${displayName}${formatMutagenTags(star)}`;
};

const formatStarGroup = (stars = []) => {
  const safeStars = Array.isArray(stars)
    ? stars.filter((star) => star && typeof star === 'object')
    : [];

  if (safeStars.length === 0) {
    return '无';
  }

  return safeStars.map((star) => formatStarLabel(star)).join(',');
};

const sortPalacesForCopy = (palaces = []) => {
  const safePalaces = Array.isArray(palaces)
    ? palaces.filter((palace) => palace && typeof palace === 'object')
    : [];

  return [...safePalaces].sort((prev, next) => {
    const prevIndex = BRANCH_ORDER.indexOf(prev.earthlyBranch);
    const nextIndex = BRANCH_ORDER.indexOf(next.earthlyBranch);

    if (prevIndex === -1 || nextIndex === -1) {
      return (prev.index || 0) - (next.index || 0);
    }

    return prevIndex - nextIndex;
  });
};

const resolveFirstCycleAge = (currentNominalAge, offset) => {
  // 流年命宫随太岁逐年顺行一宫，故同一宫位的虚岁 = 当前虚岁 + 相对偏移，
  // 且每 12 年复现。取 1~12 内最小的正值作为序列起点，保证各宫起点互不相同。
  if (!Number.isFinite(currentNominalAge) || currentNominalAge <= 0) {
    return 0;
  }

  const firstAge = ((Math.round(currentNominalAge) + offset - 1) % 12) + 1;

  return ((firstAge - 1 + 12) % 12) + 1;
};

const buildYearlyAgeMap = (panData) => {
  const palaceMap = new Map();
  const palaces = Array.isArray(panData?.palaces) ? panData.palaces : [];
  const currentNominalAge = Number(panData?.horoscope?.age?.nominalAge || 0);
  const yearlyPalaceNames = Array.isArray(panData?.horoscope?.yearly?.palaceNames)
    ? panData.horoscope.yearly.palaceNames
    : [];
  const currentLifePalaceIndex = yearlyPalaceNames.findIndex((palaceName) => palaceName === '命宫');

  if (currentNominalAge <= 0 || currentLifePalaceIndex < 0) {
    console.warn(`${LOGGER_PREFIX} 流年虚岁映射缺少必要数据`, {
      currentNominalAge,
      currentLifePalaceIndex
    });
    return palaceMap;
  }

  palaces.forEach((palace, fallbackIndex) => {
    const palaceIndex = Number.isInteger(palace?.index) ? palace.index : fallbackIndex;
    const offset = (palaceIndex - currentLifePalaceIndex + 12) % 12;
    const firstAge = resolveFirstCycleAge(currentNominalAge, offset);

    if (firstAge <= 0) {
      return;
    }

    palaceMap.set(
      palaceIndex,
      Array.from({ length: COPY_CYCLE_AGE_LIMIT }, (_, index) => firstAge + (index * 12))
    );
  });

  return palaceMap;
};

const formatAgeList = (ages = []) => {
  const safeAges = Array.isArray(ages)
    ? ages.filter((age) => Number.isFinite(age)).slice(0, COPY_CYCLE_AGE_LIMIT)
    : [];

  return safeAges.length > 0 ? `${safeAges.join(',')}虚岁` : '未提供';
};

const formatDecadalRange = (range = []) => {
  if (!Array.isArray(range) || range.length < 2) {
    return '未提供';
  }

  return `${range[0]}~${range[1]}虚岁`;
};

const formatPalaceHeader = (palace) => {
  const palaceLabel = appendPalaceSuffix(palace?.name);
  const suffixes = [];

  if (palace?.isOriginalPalace) {
    suffixes.push('[来因]');
  }

  if (palace?.isBodyPalace) {
    suffixes.push('[身宫]');
  }

  return `${palaceLabel}[${palace?.heavenlyStem || ''}${palace?.earthlyBranch || ''}]${suffixes.join('')}`;
};

const buildPalaceBlockLines = (palace, yearlyAgeMap) => {
  const palaceIndex = Number.isInteger(palace?.index) ? palace.index : -1;
  const yearlyAges = yearlyAgeMap.get(palaceIndex) || [];

  return [
    `│ │ ├主星 : ${formatStarGroup(palace?.majorStars)}`,
    `│ │ ├辅星 : ${formatStarGroup(palace?.minorStars)}`,
    `│ │ ├小星 : ${formatStarGroup(palace?.adjectiveStars)}`,
    '│ │ ├神煞',
    `│ │ │ ├岁前星 : ${palace?.suiqian12 || '未提供'}`,
    `│ │ │ ├将前星 : ${palace?.jiangqian12 || '未提供'}`,
    `│ │ │ ├十二长生 : ${palace?.changsheng12 || '未提供'}`,
    `│ │ │ └太岁煞禄 : ${palace?.boshi12 || '未提供'}`,
    `│ │ ├大限 : ${formatDecadalRange(palace?.decadal?.range)}`,
    `│ │ ├小限 : ${formatAgeList(palace?.ages)}`,
    `│ │ ├流年 : ${formatAgeList(yearlyAges)}`,
    '│ │ └限流叠宫 : 无'
  ];
};

export const buildZiWeiCopyText = (panData, ruleGuideText = '') => {
  try {
    if (!panData || typeof panData !== 'object') {
      throw new Error('紫微斗数排盘数据无效');
    }

    const birthDate = resolveZiWeiBirthClockDate(panData?.birthDateInfo);
    const lunarMeta = buildZiWeiLunarMeta(birthDate, panData?.chineseDate);
    const yearlyAgeMap = buildYearlyAgeMap(panData);
    const palaces = sortPalacesForCopy(panData.palaces);
    const lines = [
      ...buildPromptHeaderLines(ruleGuideText),
      '',
      '├基本信息',
      '│ │',
      `│ ├性别 : ${panData.gender || '未提供'}`,
      '│ ├排盘时间基准 : 钟表时间（未启用经度真太阳时校正）',
      `│ ├钟表时间 : ${formatClockDateTime(birthDate)}`,
      `│ ├农历时间 : ${lunarMeta.lunarTimeText}`,
      `│ ├节气四柱 : ${lunarMeta.seasonalFourPillars}`,
      `│ ├非节气四柱 : ${lunarMeta.normalFourPillars}`,
      `│ ├五行局数 : ${panData.fiveElementsClass || '未提供'}`,
      `│ └身主:${panData.body || '未提供'}; 命主:${panData.soul || '未提供'}; 子年斗君:${lunarMeta.childYearDouJun}; 身宫:${panData.earthlyBranchOfBodyPalace || '未提供'}`,
      '│',
      '├命盘十二宫',
      '│ │'
    ];

    palaces.forEach((palace, index) => {
      const isLastPalace = index === palaces.length - 1;
      const palacePrefix = isLastPalace ? '└' : '├';

      lines.push(`│ ${palacePrefix}${formatPalaceHeader(palace)}`);
      lines.push(...buildPalaceBlockLines(palace, yearlyAgeMap));

      if (!isLastPalace) {
        lines.push('│ │');
      }
    });

    return lines.join('\n');
  } catch (error) {
    const wrappedError = error instanceof Error
      ? error
      : new Error('紫微斗数复制文本构建失败');

    console.error(`${LOGGER_PREFIX} 构建复制文本失败`, wrappedError);
    throw wrappedError;
  }
};
