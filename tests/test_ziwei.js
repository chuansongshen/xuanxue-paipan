import assert from 'node:assert/strict';
import dayjs from 'dayjs';
import { getZiWeiPaiPan, getZiWeiTimeIndex } from '../src/ziwei.js';
import { resolveZiWeiStarBrightness } from '../src/ziwei_brightness.js';
import { buildZiWeiLunarMeta } from '../src/ziwei_calendar.js';
import { buildZiWeiCopyText } from '../src/ziwei_copy.js';
import { getZiWeiSectionLabel, getZiWeiStarDisplayName } from '../src/ziwei_naming.js';
import {
  filterZiWeiAutoInsights,
  getZiWeiPalaceScopeLabels,
  getZiWeiPalaceDisplayStars,
  getZiWeiStarMetaDisplayItems,
  getZiWeiStarScopeMutagenSlots,
  getZiWeiStarDisplayMeta,
  getZiWeiVerticalTextTokens,
  getZiWeiVisibleStars
} from '../src/ziwei_display.js';
import {
  buildZiWeiDecadalOptions,
  buildZiWeiDailyOptions,
  buildZiWeiMonthlyOptions,
  buildZiWeiYearlyOptions,
  deriveZiWeiFullSelectionState,
  getCopyBlockReason,
  getZiWeiQuickSelectionState,
  resolveZiWeiTargetDateTime,
  shiftZiWeiTargetDateByAge,
  shiftZiWeiTargetDateByDay,
  shiftZiWeiTargetDateByMonth
} from '../src/ziwei_app.js';

// 独立算法库不绑定业务规则文档文件，测试内联示例规则文本用于验证规则前缀拼接逻辑
const ziweiRuleGuideText = [
  '# 紫微斗数规则总纲',
  '',
  '## 一、断盘前规矩（前置核心）',
  '生成断语时，必须遵守：',
  '5. 只输出结论：不加建议、劝导、安慰',
  '',
  '## 八、心法诀窍',
  '示例心法条目'
].join('\n');

const run = () => {
  const sampleDate = new Date(2000, 7, 16, 3, 0, 0);
  const targetDate = new Date(2026, 2, 6, 10, 0, 0);
  const currentPanDate = new Date(2026, 2, 6, 14, 53, 0);
  const wenmoSoulAlignedDate = new Date(1987, 1, 16, 2, 0, 0);
  const panData = getZiWeiPaiPan(sampleDate, '男', targetDate);
  const currentPanData = getZiWeiPaiPan(currentPanDate, '男', currentPanDate);
  const wenmoSoulAlignedPanData = getZiWeiPaiPan(wenmoSoulAlignedDate, '男', targetDate);
  const copyText = buildZiWeiCopyText(panData, ziweiRuleGuideText);
  const decadalOptions = buildZiWeiDecadalOptions(panData);
  const currentDecadalOption = decadalOptions.find((item) => item.isCurrent) || null;
  const yearlyOptions = buildZiWeiYearlyOptions(panData, dayjs('2026-03-06 10:00'));
  const monthlyOptions = buildZiWeiMonthlyOptions(dayjs('2026-03-06 10:00'));
  const dailyOptions = buildZiWeiDailyOptions(dayjs('2026-03-06 10:00'));
  const birthSelectionState = getZiWeiQuickSelectionState('birth', {
    activeDecadalKey: currentDecadalOption?.key || '',
    activeYearlyKey: '27',
    activeMonthlyKey: '3',
    activeDailyKey: '6'
  });
  const decadalOnlySelectionState = getZiWeiQuickSelectionState('custom', {
    activeDecadalKey: '23-32',
    activeYearlyKey: '',
    activeMonthlyKey: '',
    activeDailyKey: ''
  });
  const fullDerivedSelectionState = deriveZiWeiFullSelectionState(panData, dayjs('2026-03-06 10:00'));
  const palaceStars = panData.palaces.flatMap((palace) => [
    ...palace.majorStars,
    ...palace.minorStars,
    ...palace.adjectiveStars
  ]);
  const findStar = (palaceName, starName) => {
    const palace = panData.palaces.find((item) => item.name === palaceName);

    assert.ok(palace, `应存在 ${palaceName}`);

    const star = [...palace.majorStars, ...palace.minorStars, ...palace.adjectiveStars]
      .find((item) => item.name === starName);

    assert.ok(star, `${palaceName} 应包含 ${starName}`);

    return star;
  };
  const findCurrentStar = (palaceName, starName) => {
    const palace = currentPanData.palaces.find((item) => item.name === palaceName);

    assert.ok(palace, `当前盘应存在 ${palaceName}`);

    const star = [...palace.majorStars, ...palace.minorStars, ...palace.adjectiveStars]
      .find((item) => item.name === starName);

    assert.ok(star, `当前盘 ${palaceName} 应包含 ${starName}`);

    return star;
  };
  const starWithState = palaceStars.find((star) => Boolean(star.brightness));

  assert.equal(getZiWeiTimeIndex(new Date(2026, 2, 6, 0, 30, 0)), 0, '00:30 应映射为早子时');
  assert.equal(getZiWeiTimeIndex(new Date(2026, 2, 6, 23, 30, 0)), 12, '23:30 应映射为晚子时');
  assert.equal(getZiWeiTimeIndex(new Date(2026, 2, 6, 3, 0, 0)), 2, '03:00 应映射为寅时');
  assert.equal(resolveZiWeiStarBrightness({ name: '左辅' }, '戌'), '庙', '左辅在戌宫应补齐为庙');
  assert.equal(resolveZiWeiStarBrightness({ name: '红鸾' }, '亥'), '旺', '红鸾在亥宫应补齐为旺');
  assert.equal(resolveZiWeiStarBrightness({ name: '天喜' }, '卯'), '旺', '天喜在卯宫应按文墨样例修正为旺');
  assert.equal(resolveZiWeiStarBrightness({ name: '天钺' }, '酉'), '庙', '天钺在酉宫应补齐为庙');
  assert.equal(resolveZiWeiStarBrightness({ name: '未知星' }, '子'), '', '未配置的星曜不应硬填亮度');
  assert.equal(getZiWeiStarDisplayName('官府'), '官符', '官府应按文墨风格显示为官符');
  assert.equal(getZiWeiSectionLabel('boshi12'), '太岁煞禄', '博士十二神标签应按文墨风格输出');
  assert.equal(
    getZiWeiVisibleStars([{ name: '紫微' }, null, { name: '天机' }]).length,
    2,
    '星曜展示列表应保留全部有效星曜，不应截断'
  );
  assert.deepEqual(getZiWeiVisibleStars(null), [], '无效星曜列表应返回空数组');
  assert.deepEqual(
    getZiWeiPalaceDisplayStars({
      majorStars: [{ name: '紫微' }],
      minorStars: [null, { name: '文昌' }],
      adjectiveStars: [{ name: '天喜' }]
    }).map((item) => item.name),
    ['紫微', '文昌', '天喜'],
    '宫位星曜展示序列应按主星、辅星、杂曜顺序合并，并忽略无效项'
  );
  assert.deepEqual(getZiWeiPalaceDisplayStars(null), [], '无效宫位数据应返回空展示序列');
  assert.deepEqual(getZiWeiVerticalTextTokens('紫微'), ['紫', '微'], '星名竖排应按单字拆分');
  assert.deepEqual(getZiWeiVerticalTextTokens('  天机 '), ['天', '机'], '竖排拆分前应去掉首尾空白');
  assert.deepEqual(getZiWeiVerticalTextTokens(null), [], '无效竖排文本应返回空数组');
  assert.deepEqual(
    getZiWeiStarScopeMutagenSlots({
      palaceName: '夫妻',
      star: { name: '文曲' },
      visibleScopes: ['birth', 'decadal', 'yearly', 'monthly', 'daily'],
      birthMutagenSummary: [{ palaceName: '命宫', starName: '文曲', mutagen: '科' }],
      decadalMutagenSummary: [],
      yearlyMutagenSummary: [{ palaceName: '夫妻', starName: '文曲', mutagen: '忌' }],
      monthlyMutagenSummary: [{ palaceName: '夫妻', starName: '文曲', mutagen: '权' }],
      dailyMutagenSummary: []
    }),
    [
      { scope: 'birth', mutagen: '', empty: true },
      { scope: 'decadal', mutagen: '', empty: true },
      { scope: 'yearly', mutagen: '忌', empty: false },
      { scope: 'monthly', mutagen: '权', empty: false },
      { scope: 'daily', mutagen: '', empty: true }
    ],
    '星曜作用域四化应按固定层级输出，并为缺失项保留空槽位'
  );
  assert.deepEqual(
    getZiWeiPalaceScopeLabels({
      palaceIndex: 0,
      visibleScopes: ['decadal', 'yearly'],
      horoscope: {
        decadal: { palaceNames: ['命宫'] },
        yearly: { palaceNames: ['夫妻'] }
      }
    }),
    [
      { scope: 'decadal', label: '大限命宫' },
      { scope: 'yearly', label: '流年夫妻宫' }
    ],
    '宫位作用域标签应补齐“宫”字并保留作用域前缀'
  );
  assert.deepEqual(
    getZiWeiStarMetaDisplayItems({ name: '文曲', brightness: '旺', mutagen: '科' }),
    [
      { key: 'state', value: '旺' },
      { key: 'mutagen', value: '科' }
    ],
    '星曜元信息展示顺序应为亮度在上、四化在下'
  );
  assert.deepEqual(
    getZiWeiStarDisplayMeta({ name: '紫微', brightness: '庙' }),
    { name: '紫微', mutagen: '', selfMutagens: [], state: '庙', title: '紫微 庙' },
    '星曜展示元数据应包含亮度状态'
  );
  assert.deepEqual(
    getZiWeiStarDisplayMeta({ name: '文曲', brightness: '旺', mutagen: '科', selfMutagens: ['忌'] }),
    { name: '文曲', mutagen: '科', selfMutagens: ['忌'], state: '旺', title: '文曲 化科 旺' },
    '星曜展示元数据应仅展示星曜自身四化，不显示自化文本'
  );
  assert.deepEqual(
    getZiWeiStarDisplayMeta(null),
    { name: '未识别', mutagen: '', selfMutagens: [], state: '', title: '未识别' },
    '无效星曜数据应返回兜底展示信息'
  );
  assert.equal(
    resolveZiWeiTargetDateTime(
      'birth',
      dayjs('2031-02-03 04:05'),
      dayjs('2030-01-02 03:04'),
      dayjs('2000-08-16 03:00')
    ).format('YYYY-MM-DD HH:mm'),
    '2000-08-16 03:00',
    '本命盘模式应始终使用出生时间'
  );
  assert.equal(
    resolveZiWeiTargetDateTime('now', dayjs('2000-01-01 08:00'), dayjs('2030-01-02 03:04')).format('YYYY-MM-DD HH:mm'),
    '2030-01-02 03:04',
    '当前时间模式应始终使用最新当前时间'
  );
  assert.equal(
    resolveZiWeiTargetDateTime('custom', dayjs('2031-02-03 04:05'), dayjs('2030-01-02 03:04')).format('YYYY-MM-DD HH:mm'),
    '2031-02-03 04:05',
    '自定义模式应保留用户指定时间'
  );
  assert.equal(
    getCopyBlockReason('ziwei', true, panData),
    '紫微斗数模块仍在加载，请稍后再复制',
    '紫微加载中时应阻止复制'
  );
  assert.equal(
    getCopyBlockReason('ziwei', false, { error: '紫微斗数排盘失败：出生时间无效' }),
    '紫微斗数排盘失败：出生时间无效',
    '排盘失败时应阻止复制并返回明确错误'
  );
  assert.equal(decadalOptions.length, 12, '应基于十二宫生成完整的大限切换选项');
  assert.equal(decadalOptions[0].primaryLabel, '3-12', '大限切换选项应按年龄升序排列');
  assert.equal(
    decadalOptions.find((item) => item.isCurrent)?.key,
    '23-32',
    '当前大限应被正确标记'
  );
  assert.equal(yearlyOptions.length, 10, '应根据当前大限生成十个流年切换选项');
  assert.equal(yearlyOptions[0].primaryLabel, '2022', '流年切换应能正确反推起始公历年份');
  assert.equal(
    yearlyOptions.find((item) => item.isCurrent)?.nominalAge,
    27,
    '当前流年应被正确标记'
  );
  assert.equal(monthlyOptions.length, 12, '应生成完整的十二个月流月切换选项');
  assert.equal(monthlyOptions[2].isCurrent, true, '当前流月应被正确标记');
  assert.equal(dailyOptions.length, 31, '应根据目标月份生成完整的流日切换选项');
  assert.equal(dailyOptions[5].isCurrent, true, '当前流日应被正确标记');
  assert.deepEqual(
    birthSelectionState,
    {
      activeDecadalKey: '',
      activeYearlyKey: '',
      activeMonthlyKey: '',
      activeDailyKey: '',
      isBirthChart: true
    },
    '本命盘模式下大运流年流月流日都不应默认高亮'
  );
  assert.deepEqual(
    decadalOnlySelectionState,
    {
      activeDecadalKey: '23-32',
      activeYearlyKey: '',
      activeMonthlyKey: '',
      activeDailyKey: '',
      isBirthChart: false
    },
    '仅选择大限时，不应自动选中流年流月流日'
  );
  assert.deepEqual(
    fullDerivedSelectionState,
    {
      activeDecadalKey: '23-32',
      activeYearlyKey: '27',
      activeMonthlyKey: '3',
      activeDailyKey: '6',
      isBirthChart: false
    },
    '直接给定目标时间时，应能回填完整的大限流年流月流日路径'
  );
  assert.equal(
    shiftZiWeiTargetDateByAge(dayjs('2026-03-06 10:00'), 27, 23).format('YYYY-MM-DD HH:mm'),
    '2022-03-06 10:00',
    '按虚岁切换运限时应按年龄差平移目标时间'
  );
  assert.equal(
    shiftZiWeiTargetDateByMonth(dayjs('2026-03-31 10:00'), 2).format('YYYY-MM-DD HH:mm'),
    '2026-02-28 10:00',
    '流月切换时应自动处理月底越界'
  );
  assert.equal(
    shiftZiWeiTargetDateByDay(dayjs('2026-03-06 10:00'), 21).format('YYYY-MM-DD HH:mm'),
    '2026-03-21 10:00',
    '流日切换时应保留月份和时分'
  );

  assert.equal(panData.gender, '男');
  assert.equal(panData.horoscopeTargetDateTime, '2026-03-06 10:00', '应输出固定的运限目标时间');
  assert.equal(panData.palaces.length, 12, '紫微斗数应返回十二宫');
  assert.equal(panData.soul, '破军', '命主应按命宫地支映射，和文墨天机口径保持一致');
  assert.ok(panData.soulPalace, '应存在命宫');
  assert.ok(panData.bodyPalace, '应存在身宫');
  assert.equal(wenmoSoulAlignedPanData.soul, '巨门', '1987-02-16 02:00 的命主应为巨门');
  assert.equal(wenmoSoulAlignedPanData.body, '天同', '1987-02-16 02:00 的身主应保持为天同');
  assert.equal(panData.palaces.some((palace) => palace.name === '仆役'), false, '宫位名称不应再显示为仆役');
  assert.equal(panData.palaces.some((palace) => palace.name === '交友'), true, '宫位名称应统一显示为交友');
  assert.equal(findCurrentStar('子女', '截空').brightness, '陷', '当前盘应使用中州派截空命名');
  assert.equal(findCurrentStar('迁移', '龙德').brightness, '', '当前盘龙德应已出现，未配置亮度时保持为空');
  assert.equal(findCurrentStar('迁移', '大耗').brightness, '平', '当前盘大耗应与文墨样例一致');
  assert.equal(findCurrentStar('官禄', '劫杀').brightness, '', '当前盘劫杀应已出现，未配置亮度时保持为空');
  assert.equal(findCurrentStar('财帛', '副旬').brightness, '平', '当前盘应补出文墨风格副旬');
  assert.equal(findCurrentStar('夫妻', '副截').brightness, '庙', '当前盘应补出文墨风格副截');
  assert.ok(starWithState, '示例命盘应至少存在带亮度状态的星曜');
  assert.ok(getZiWeiStarDisplayMeta(starWithState).state, '宫位星曜展示应能读取亮度状态');
  assert.ok(
    panData.birthMutagenSummary.every((item) => {
      const targetPalace = panData.palaces.find((palace) => palace.name === item.palaceName);
      return targetPalace
        ? [...targetPalace.majorStars, ...targetPalace.minorStars, ...targetPalace.adjectiveStars]
          .some((star) => star.name === item.starName && star.mutagen === item.mutagen)
        : false;
    }),
    '生年四化应直接挂在对应星曜对象上，供界面跟随星名展示'
  );
  assert.deepEqual(
    findStar('子女', '天梁').selfMutagens,
    ['科'],
    '子女宫的自科应挂在对应的天梁星后'
  );
  assert.deepEqual(
    findStar('命宫', '紫微').selfMutagens,
    ['权'],
    '命宫的自权应挂在对应的紫微星后'
  );
  assert.deepEqual(
    findStar('官禄', '廉贞').selfMutagens,
    ['忌'],
    '官禄宫的自忌应挂在对应的廉贞星后'
  );
  assert.equal(findStar('官禄', '左辅').brightness, '庙', '左辅应补齐宫位亮度');
  assert.equal(findStar('财帛', '天马').brightness, '旺', '天马应补齐宫位亮度');
  assert.equal(findStar('福德', '禄存').brightness, '庙', '禄存在四马地（申宫）应与巳宫一致为庙');
  assert.equal(findStar('田宅', '地空').brightness, '庙', '地空应补齐宫位亮度');
  assert.equal(findStar('交友', '红鸾').brightness, '旺', '红鸾应补齐宫位亮度');
  assert.equal(findStar('财帛', '天寿').brightness, '旺', '天寿应补齐宫位亮度');
  assert.equal(findStar('疾厄', '天使').brightness, '陷', '天使应补齐宫位亮度');
  assert.equal(findCurrentStar('交友', '天哭').brightness, '平', '当前盘天哭应与文墨样例一致');
  assert.equal(findCurrentStar('交友', '天虚').brightness, '陷', '当前盘天虚应与文墨样例一致');
  assert.equal(findCurrentStar('财帛', '天喜').brightness, '旺', '当前盘天喜应与文墨样例一致');
  assert.equal(findCurrentStar('夫妻', '禄存').brightness, '庙', '当前盘禄存应与文墨样例一致');
  assert.equal(findCurrentStar('命宫', '天空').brightness, '陷', '当前盘天空应与文墨样例一致');
  assert.equal(findCurrentStar('父母', '解神').brightness, '不', '当前盘解神应与文墨样例一致');
  assert.equal(findCurrentStar('福德', '天钺').brightness, '庙', '当前盘天钺应与文墨样例一致');
  assert.equal(findCurrentStar('福德', '红鸾').brightness, '旺', '当前盘红鸾应与文墨样例一致');
  assert.equal(findCurrentStar('田宅', '龙池').brightness, '陷', '当前盘龙池应与文墨样例一致');
  assert.equal(findCurrentStar('官禄', '天魁').brightness, '旺', '当前盘天魁应与文墨样例一致');
  assert.equal(
    currentPanData.palaces.some((palace) => [...palace.adjectiveStars].some((star) => star.name === '空亡')),
    false,
    '中州派当前盘不应再出现空亡星'
  );
  assert.equal(currentPanData.palaces.find((palace) => palace.name === '子女')?.boshi12, '官符', '太岁煞禄星名应贴近文墨风格');
  assert.ok(
    copyText.startsWith('你现在是资深的国学易经术数领域专家，请基于下面的紫微斗数规则总纲，详细分析下面这个文墨天机紫微斗数命盘'),
    '复制文本应在最前面带上新的紫微分析角色说明'
  );
  assert.ok(copyText.includes('规则总纲如下：\n\n# 紫微斗数规则总纲'), '复制文本前缀应包含紫微斗数规则总纲标题');
  assert.ok(copyText.includes('## 一、断盘前规矩（前置核心）'), '复制文本前缀应包含紫微斗数规则总纲正文');
  assert.ok(copyText.includes('生成断语时，必须遵守：'), '复制文本前缀应包含生成断语要求');
  assert.ok(copyText.includes('5. 只输出结论：不加建议、劝导、安慰'), '复制文本前缀应包含只输出结论要求');
  assert.ok(copyText.includes('请对前八个大限的所有流年进行分析，给出每一年需要关注的重大事件和注意事项。'), '复制文本前缀应包含前八个大限的流年分析要求');
  assert.ok(copyText.includes('最后，别忘了提醒用户上述分析仅限于研究或娱乐目的使用。'), '复制文本前缀应包含研究或娱乐目的提醒');
  assert.ok(copyText.includes('## 八、心法诀窍'), '复制文本前缀应包含完整的规则总纲尾部');
  assert.ok(copyText.includes('\n\n├基本信息'), '复制文本前缀后应进入树形命盘数据');
  assert.ok(!copyText.includes('下面是需要分析的文墨天机紫微斗数命盘数据：'), '复制文本不应再包含旧的命盘数据引导语');
  assert.ok(copyText.includes('├基本信息'), '复制文本应切换为树形基本信息区块');
  assert.ok(copyText.includes('├命盘十二宫'), '复制文本应切换为树形十二宫区块');
  assert.ok(copyText.includes('│ ├排盘时间基准 : 钟表时间（未启用经度真太阳时校正）'), '复制文本应明确声明钟表时间基准');
  assert.ok(copyText.includes('│ ├钟表时间 : 2000-8-16 03:00'), '复制文本应输出出生钟表时间');
  assert.ok(!copyText.includes('│ ├真太阳时 :'), '未启用真太阳时起盘时不应输出脱节的真太阳时行');
  assert.ok(copyText.includes('│ ├节气四柱 : 庚辰 甲申 丙午 庚寅'), '复制文本应输出节气四柱');
  assert.ok(copyText.includes('│ ├非节气四柱 : 庚辰 甲申 丙午 庚寅'), '复制文本应输出非节气四柱');
  assert.ok(copyText.includes('│ └身主:文昌; 命主:破军; 子年斗君:申; 身宫:戌'), '复制文本应输出按文墨口径修正后的身主、命主、斗君与身宫');
  assert.ok(copyText.includes('│ ├迁移宫[戊子]'), '复制文本中的十二宫应按地支顺序输出');
  assert.ok(copyText.includes('太阴[庙][生年科][自化禄]'), '复制文本应在星曜后带出亮度、生年四化与自化标签');
  assert.ok(copyText.includes('太岁煞禄'), '复制文本应使用文墨风格的太岁煞禄标签');
  assert.ok(copyText.includes('岁前星'), '复制文本应使用文墨风格的岁前星标签');
  assert.ok(copyText.includes('将前星'), '复制文本应使用文墨风格的将前星标签');
  assert.ok(copyText.includes('十二长生'), '复制文本应使用文墨风格的十二长生标签');
  assert.ok(!copyText.includes('博士十二神'), '复制文本不应再使用旧的博士十二神标签');
  assert.ok(!copyText.includes('【自动判语】'), '复制文本不应再包含旧的自动判语区块');
  assert.ok(!copyText.includes('【目标运限】'), '复制文本不应再包含旧的目标运限区块');
  assert.ok(!copyText.includes('【十二宫】'), '复制文本不应再包含旧的自由文本十二宫标题');

  // 流年回归：流年命宫随太岁顺行，十二宫的流年虚岁序列必须互不相同，
  // 且每宫覆盖 10 轮（120 个虚岁）；本命盘（当前虚岁为 1）下同样不能退化成同一串数字。
  const extractYearlyAgeLines = (text) => [...text.matchAll(/├流年 : ([\d,]+)虚岁/g)].map((item) => item[1]);
  const yearlyAgeLines = extractYearlyAgeLines(copyText);
  assert.equal(yearlyAgeLines.length, 12, '复制文本应为十二宫各输出一行流年');
  assert.equal(new Set(yearlyAgeLines).size, 12, '十二宫的流年虚岁序列不应相同');
  assert.ok(
    yearlyAgeLines.every((line) => line.split(',').length === 10),
    '每宫流年应列满十轮虚岁以覆盖一百二十个流年'
  );
  assert.ok(
    copyText.includes('│ │ ├流年 : 3,15,27,39,51,63,75,87,99,111虚岁'),
    '命宫流年应含当前虚岁并按 12 年复现'
  );
  assert.ok(
    copyText.includes('│ │ ├小限 : 9,21,33,45,57,69,81,93,105,117虚岁'),
    '小限应输出完整的十轮虚岁'
  );
  assert.ok(copyText.includes('│ │ └限流叠宫 : 无'), '限流叠宫在无叠宫情形下应输出「无」');

  const birthDayCopyText = buildZiWeiCopyText(
    getZiWeiPaiPan(sampleDate, '男', new Date(2000, 7, 16, 3, 0, 0)),
    ziweiRuleGuideText
  );
  const birthDayYearlyAgeLines = extractYearlyAgeLines(birthDayCopyText);
  assert.equal(new Set(birthDayYearlyAgeLines).size, 12, '本命盘（虚岁 1）下十二宫流年也应各不相同');

  assert.ok(panData.horoscope.yearly.mutagen.length > 0, '应包含流年四化');
  assert.equal(panData.birthMutagenSummary.length, 4, '应返回完整的生年四化摘要');
  assert.equal(panData.monthlyMutagenSummary.length, 4, '应返回完整的流月四化落宫');
  assert.equal(panData.dailyMutagenSummary.length, 4, '应返回完整的流日四化落宫');
  assert.ok(
    panData.birthMutagenSummary.every((item) => item.starName && item.mutagen),
    '生年四化摘要应包含四化类型与对应星曜'
  );
  assert.equal(panData.yearlyMutagenSummary.length, 4, '应返回完整的流年四化落宫');
  assert.ok(panData.commandPalaceOverview.length >= 4, '应返回命迁财官摘要');
  assert.ok(panData.autoInsights.length > 0, '应生成自动判语');
  assert.ok(
    panData.autoInsights.every((item) => typeof item.title === 'string' && item.title && typeof item.message === 'string' && item.message),
    '自动判语应包含标题和内容'
  );
  assert.ok(
    panData.corePalaceSummaries.every((item) => item.surrounding.rolePalaces.length === 4 && item.flyMutagens.length === 4),
    '每个核心宫位都应包含三方四正和四化飞宫摘要'
  );
  assert.ok(
    panData.palaces.every((palace) => Array.isArray(palace.majorStars) && Array.isArray(palace.minorStars) && Array.isArray(palace.adjectiveStars)),
    '每个宫位都应包含主星/辅星/杂耀数组'
  );
  assert.ok(
    panData.palaces.every((palace) => Array.isArray(palace.mutagenTags) && Array.isArray(palace.selfMutagens)),
    '每个宫位都应包含四化标签和自化信息'
  );

  let errorCaught = false;
  try {
    getZiWeiPaiPan(new Date('invalid date'), '男');
  } catch (error) {
    errorCaught = true;
    assert.match(error.message, /出生时间无效/);
  }

  assert.equal(errorCaught, true, '无效日期应抛出异常');
  assert.equal(panData.horoscope.solarDate, '2026-3-6', '应使用固定运限目标日期');
  assert.deepEqual(
    panData.birthDateInfo,
    { year: 2000, month: 8, day: 16, hour: 3, minute: 0 },
    '紫微排盘结果应保留出生钟表时间供复制文本复用'
  );
  assert.equal(panData.lunarTimeText, '庚辰年七月十七日寅时', '紫微排盘结果应提供农历时间');
  assert.equal(panData.seasonalFourPillars, '庚辰 甲申 丙午 庚寅', '紫微排盘结果应提供节气四柱');
  assert.equal(panData.normalFourPillars, '庚辰 甲申 丙午 庚寅', '紫微排盘结果应保留非节气四柱');

  // === 新增算法审查回归测试 ===

  // 1. 子年斗君方向回归：2025-04-01 00:30（农历三月初四子时）应为戌
  const douJunMeta = buildZiWeiLunarMeta(new Date(2025, 3, 1, 0, 30, 0), '');
  assert.equal(douJunMeta.childYearDouJun, '戌', '子年斗君应自子起正月逆数生月再顺数生时，三月初四子时为戌');

  // 2. 立春后春节前农历年份回归：2026-02-10 10:00 应为乙巳年腊月廿三日巳时
  const preSpringMeta = buildZiWeiLunarMeta(new Date(2026, 1, 10, 10, 0, 0), '');
  assert.equal(preSpringMeta.lunarTimeText, '乙巳年腊月廿三日巳时', '立春后春节前农历文本年份应仍为乙巳年');

  // 3. 阴年副旬/副截宫位回归：2001-06-15 10:00（辛巳阴年）副旬应在申、副截应在辰
  const yinYearPan = getZiWeiPaiPan(new Date(2001, 5, 15, 10, 0, 0), '男', targetDate);
  const findBranchOfStar = (pan, starName) => pan.palaces.find((p) => (
    [...p.majorStars, ...p.minorStars, ...p.adjectiveStars].some((s) => s.name === starName)
  ))?.earthlyBranch || '';
  assert.equal(findBranchOfStar(yinYearPan, '旬空'), '酉', '辛巳年旬空正星应在酉');
  assert.equal(findBranchOfStar(yinYearPan, '副旬'), '申', '阴年副旬应在前一宫申');
  assert.equal(findBranchOfStar(yinYearPan, '截空'), '巳', '辛巳年截空正星应在巳');
  assert.equal(findBranchOfStar(yinYearPan, '副截'), '辰', '阴年副截应在前一宫辰');

  // 4. 跨春节切换大限/流年虚岁回归：1995-01-25（腊月廿五）出生者 2~40 虚岁全部精准对齐
  const preSpringBirth = new Date(1995, 0, 25, 10, 0, 0);
  const preSpringBirthDayjs = dayjs('1995-01-25 10:00');
  for (let targetAge = 2; targetAge <= 40; targetAge += 1) {
    const shifted = shiftZiWeiTargetDateByAge(preSpringBirthDayjs, 1, targetAge);
    const shiftedPan = getZiWeiPaiPan(preSpringBirth, '男', shifted.toDate());
    assert.equal(
      shiftedPan.horoscope.age.nominalAge,
      targetAge,
      `1995-01-25 切换至 ${targetAge} 虚岁（${shifted.format('YYYY-MM-DD')}）后实排虚岁应精确匹配`
    );
  }

  // 5. 飞化目标宫名统一：corePalaceSummaries 与 autoInsights 不得出现“仆役”
  const allFlyTargets = panData.corePalaceSummaries.flatMap((s) => s.flyMutagens.map((f) => f.targetPalaceName));
  assert.equal(allFlyTargets.includes('仆役'), false, '飞化目标宫名不应残留仆役');
  assert.equal(
    panData.autoInsights.some((item) => item.title.includes('仆役') || item.message.includes('仆役')),
    false,
    '自动判语不应残留仆役'
  );

  // 6. 钟表时间与复制文本一致：2000-11-03 00:50 为子时盘，复制文案不应输出 01:06（丑时）真太阳时
  const boundaryPan = getZiWeiPaiPan(new Date(2000, 10, 3, 0, 50, 0), '男', targetDate);
  const boundaryCopy = buildZiWeiCopyText(boundaryPan, ziweiRuleGuideText);
  assert.equal(boundaryPan.time, '早子时', '2000-11-03 00:50 排盘时辰应为早子时');
  assert.ok(boundaryCopy.includes('│ ├钟表时间 : 2000-11-3 00:50'), '复制文案应如实输出钟表时间');
  assert.equal(boundaryCopy.includes('01:06'), false, '复制文案不应出现与子时盘矛盾的 01:06 真太阳时');

  // 7. 本命盘不暴露运限自动判语
  const birthOnlyPan = getZiWeiPaiPan(sampleDate, '男', sampleDate, { includeTargetInsights: false });
  assert.equal(
    birthOnlyPan.autoInsights.some((item) => item.kind === 'target'),
    false,
    '本命盘模式生成的 autoInsights 不应包含目标大限/流年判语'
  );
  assert.equal(
    filterZiWeiAutoInsights(panData.autoInsights, { isBirthChart: true }).some((item) => item.kind === 'target'),
    false,
    'UI 过滤函数在本命盘状态下应隐藏目标运限判语'
  );
  const decadalOnlyInsights = filterZiWeiAutoInsights(panData.autoInsights, {
    isBirthChart: false,
    hasDecadalSelection: true,
    hasYearlySelection: false
  });
  assert.equal(
    decadalOnlyInsights.some((item) => item.scope === 'yearly'),
    false,
    '仅选大限时不应提前暴露流年判语'
  );

  // 8. 流曜亮度正确传入对应宫位地支
  const yearlyNianJie = panData.horoscope.yearly.stars
    .flat()
    .find((star) => star.name === '年解');
  assert.ok(yearlyNianJie, '2026 流年星曜应包含年解');
  assert.equal(yearlyNianJie.brightness, '庙', '2026 流年辰宫年解应正确查得庙亮度');

  // 9. 完整十二地支亮度总表：非单盘覆写，任意宫位均有完整亮度定义
  assert.equal(resolveZiWeiStarBrightness({ name: '禄存' }, '寅'), '庙', '禄存寅宫应为庙');
  assert.equal(resolveZiWeiStarBrightness({ name: '禄存' }, '巳'), '庙', '禄存巳宫应为庙');
  assert.equal(resolveZiWeiStarBrightness({ name: '禄存' }, '申'), '庙', '禄存申宫应为庙');
  assert.equal(resolveZiWeiStarBrightness({ name: '禄存' }, '亥'), '庙', '禄存亥宫应为庙');
  assert.equal(resolveZiWeiStarBrightness({ name: '天魁' }, '丑'), '庙', '天魁在丑宫应有亮度');
  assert.equal(resolveZiWeiStarBrightness({ name: '天钺' }, '未'), '旺', '天钺在未宫应有亮度');

  console.log('[test_ziwei] 所有断言通过');
};

run();
