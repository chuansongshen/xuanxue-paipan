import { Lunar } from 'lunar-javascript';
import { TRIGRAMS, HEXAGRAM_NAMES, NAJIA_STEMS, NAJIA_BRANCHES, ZHI_WUXING, HEXAGRAM_DATA } from './liuyao_data.js';

const LOGGER_PREFIX = '[LiuYao]';

// Constants
const GAN = ['甲', '乙', '丙', '丁', '戊', '己', '庚', '辛', '壬', '癸'];
const ZHI = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥'];
const WUXING_ORDER = ['木', '火', '土', '金', '水'];
const ALL_LIUQIN = ['父母', '兄弟', '子孙', '妻财', '官鬼'];
const WUXING_RELATION = {
  '生我': '父母',
  '我生': '子孙',
  '克我': '官鬼',
  '我克': '妻财',
  '同我': '兄弟'
};
const SIX_GODS = ['青龙', '朱雀', '勾陈', '腾蛇', '白虎', '玄武'];
const SIX_GOD_START_INDEX = {
  '甲': 0, '乙': 0,
  '丙': 1, '丁': 1,
  '戊': 2,
  '己': 3,
  '庚': 4, '辛': 4,
  '壬': 5, '癸': 5
};

// 京房八宫推演步骤（相对本宫八纯卦需要翻转的爻索引，0=初爻 ... 5=上爻）
const BA_GONG_STEPS = [
  { flipIndices: [], shiYao: 6, yingYao: 3, guaType: '八纯' },
  { flipIndices: [0], shiYao: 1, yingYao: 4, guaType: '一世' },
  { flipIndices: [0, 1], shiYao: 2, yingYao: 5, guaType: '二世' },
  { flipIndices: [0, 1, 2], shiYao: 3, yingYao: 6, guaType: '三世' },
  { flipIndices: [0, 1, 2, 3], shiYao: 4, yingYao: 1, guaType: '四世' },
  { flipIndices: [0, 1, 2, 3, 4], shiYao: 5, yingYao: 2, guaType: '五世' },
  { flipIndices: [0, 1, 2, 4], shiYao: 4, yingYao: 1, guaType: '游魂' },
  { flipIndices: [4], shiYao: 3, yingYao: 6, guaType: '归魂' }
];

const getZhiIdx = (z) => ZHI.indexOf(z);
const positiveMod = (value, modulus) => ((value % modulus) + modulus) % modulus;

function findTrigramIdx(triLines) {
  return TRIGRAMS.findIndex(
    (t) => t.lines[0] === triLines[0] && t.lines[1] === triLines[1] && t.lines[2] === triLines[2]
  );
}

function buildBaGongMetaMap() {
  const map = new Map();
  TRIGRAMS.forEach((palaceTrigram, palaceIdx) => {
    const baseLines = [...palaceTrigram.lines, ...palaceTrigram.lines];
    BA_GONG_STEPS.forEach(({ flipIndices, shiYao, yingYao, guaType }) => {
      const lines = [...baseLines];
      flipIndices.forEach((idx) => {
        lines[idx] = lines[idx] === 1 ? 0 : 1;
      });
      const downIdx = findTrigramIdx(lines.slice(0, 3));
      const upIdx = findTrigramIdx(lines.slice(3, 6));
      map.set(`${upIdx}-${downIdx}`, {
        palaceIdx,
        palace: `${palaceTrigram.name}宫`,
        palaceElement: palaceTrigram.element,
        shiYao,
        yingYao,
        guaType
      });
    });
  });
  return map;
}

const BA_GONG_META_MAP = buildBaGongMetaMap();

function getLiuQin(palaceElement, yaoElement) {
  const selfIdx = WUXING_ORDER.indexOf(palaceElement);
  const targetIdx = WUXING_ORDER.indexOf(yaoElement);
  if (selfIdx === -1 || targetIdx === -1) {
    return '';
  }
  if (selfIdx === targetIdx) {
    return WUXING_RELATION['同我'];
  }
  if ((selfIdx + 1) % 5 === targetIdx) {
    return WUXING_RELATION['我生'];
  }
  if ((targetIdx + 1) % 5 === selfIdx) {
    return WUXING_RELATION['生我'];
  }
  if ((selfIdx + 2) % 5 === targetIdx) {
    return WUXING_RELATION['我克'];
  }
  if ((targetIdx + 2) % 5 === selfIdx) {
    return WUXING_RELATION['克我'];
  }
  return '';
}

function getSixGods(dayGan) {
  const startIdx = SIX_GOD_START_INDEX[dayGan];
  if (startIdx === undefined) {
    return Array(6).fill('');
  }
  return Array.from({ length: 6 }, (_, i) => SIX_GODS[(startIdx + i) % 6]);
}

function buildRawNajiaLines(upIdx, downIdx) {
  const lowerStem = NAJIA_STEMS[downIdx].inner;
  const lowerBranches = NAJIA_BRANCHES[downIdx].inner;
  const upperStem = NAJIA_STEMS[upIdx].outer;
  const upperBranches = NAJIA_BRANCHES[upIdx].outer;

  const stems = [lowerStem, lowerStem, lowerStem, upperStem, upperStem, upperStem];
  const branches = [...lowerBranches, ...upperBranches];

  return stems.map((stem, idx) => ({
    position: idx + 1,
    stem,
    branch: branches[idx],
    wuxing: ZHI_WUXING[branches[idx]]
  }));
}

// Calculate Hexagram based on Time (Zheng Shi) or Manual Input
// manualYao: array of 6 numbers [1-6]: 9=老阳, 7=少阳, 6=老阴, 8=少阴 (from bottom to top)
export function getLiuYaoPaiPan(date, birthYear = 2000, manualYao = null, gender = '男') {
  try {
    if (!(date instanceof Date) || Number.isNaN(date.getTime())) {
      throw new Error('起卦时间无效');
    }

    const lunar = Lunar.fromDate(date);

    // 统一使用精确交节与晚子时换日的四柱干支，保证神煞、空亡、六神口径一致
    const yearGanZhi = lunar.getYearInGanZhiExact();
    const monthGanZhi = lunar.getMonthInGanZhiExact();
    const dayGanZhi = lunar.getDayInGanZhiExact();
    const hourGanZhi = lunar.getTimeInGanZhi();
    const dayGan = dayGanZhi.substring(0, 1);
    const dayZhi = dayGanZhi.substring(1, 2);
    const monthZhi = monthGanZhi.substring(1, 2);
    const sixGods = getSixGods(dayGan);

    let upIdx, downIdx, movingYao, benGua, bianGua;
    let movingYaos = [];

    if (manualYao && manualYao.length === 6) {
      // Manual input mode: 9=老阳(moving yang), 7=少阳(yang), 6=老阴(moving yin), 8=少阴(yin)
      const isValidManual = manualYao.every((y) => [6, 7, 8, 9].includes(y));
      if (!isValidManual) {
        throw new Error('manualYao 包含非法值，必须为 6/7/8/9');
      }

      const lines = manualYao.map((y) => (y === 9 || y === 7 ? 1 : 0));
      const movingLines = manualYao
        .map((y, idx) => (y === 9 || y === 6 ? idx + 1 : 0))
        .filter((x) => x > 0);
      movingYaos = movingLines;

      downIdx = findTrigramIdx(lines.slice(0, 3));
      upIdx = findTrigramIdx(lines.slice(3, 6));
      if (downIdx === -1 || upIdx === -1) {
        throw new Error('无法由手动爻象定位上下卦');
      }

      // 兼容旧字段：movingYao 仍保留首个动爻
      movingYao = movingLines.length > 0 ? movingLines[0] : 0;

      benGua = getHexagramData(upIdx, downIdx, { sixGods, includeFuShen: true });
      bianGua = movingLines.length > 0
        ? getChangedHexagram(benGua, movingLines)
        : null;
    } else {
      // 正时起卦：农历闰月在 lunar-javascript 中返回负数（如闰四月为 -4），按绝对值当月数取数
      const yearZhi = lunar.getYearZhi();
      const rawMonth = lunar.getMonth();
      const month = Math.abs(rawMonth);
      const day = Math.abs(lunar.getDay());
      const hourZhi = lunar.getTimeZhi();

      if (rawMonth < 0) {
        console.log(`${LOGGER_PREFIX} 农历闰月按当月数起卦`, { rawMonth, month, day });
      }

      const yearZhiIdx = getZhiIdx(yearZhi) + 1; // 1-12
      const hourZhiIdx = getZhiIdx(hourZhi) + 1; // 1-12
      if (yearZhiIdx <= 0 || hourZhiIdx <= 0 || month <= 0 || day <= 0) {
        throw new Error(`农历起卦参数无效: yearZhi=${yearZhi}, month=${rawMonth}, day=${day}, hourZhi=${hourZhi}`);
      }

      // Upper Gua = (YearZhi + Month + Day) % 8
      const upRem = positiveMod(yearZhiIdx + month + day, 8);
      upIdx = (upRem === 0 ? 8 : upRem) - 1;

      // Lower Gua = (YearZhi + Month + Day + HourZhi) % 8
      const downRem = positiveMod(yearZhiIdx + month + day + hourZhiIdx, 8);
      downIdx = (downRem === 0 ? 8 : downRem) - 1;

      // Moving Yao = (YearZhi + Month + Day + HourZhi) % 6
      const movingRem = positiveMod(yearZhiIdx + month + day + hourZhiIdx, 6);
      movingYao = movingRem === 0 ? 6 : movingRem;
      movingYaos = [movingYao];

      benGua = getHexagramData(upIdx, downIdx, { sixGods, includeFuShen: true });
      bianGua = getChangedHexagram(benGua, movingYao);
    }

    const shenSha = getLiuYaoShenSha(dayGan, dayZhi, monthZhi);
    const dayXunKong = getKongWang(dayGanZhi);
    const hourXunKong = getKongWang(hourGanZhi);

    // Calculate Ben Ming (Birth Year Gan Zhi): 1984 is Jia Zi
    const safeBirthYear = Number.isFinite(Number(birthYear)) ? Number(birthYear) : 2000;
    const offset = positiveMod(safeBirthYear - 1984, 60);
    const benMing = GAN[offset % 10] + ZHI[offset % 12];

    // Calculate Xing Nian (Current Age Year) - aligned to lunar year with DaLiuRen
    // Male: Start from Bing Yin (丙寅), clockwise; Female: Start from Ren Shen (壬申), counter-clockwise.
    const currentYear = lunar.getYear();
    const age = currentYear - safeBirthYear + 1;
    let xingNian = '';
    if (age >= 1) {
      let xGanIdx, xZhiIdx;
      if (gender === '男') {
        xGanIdx = positiveMod(2 + (age - 1), 10);
        xZhiIdx = positiveMod(2 + (age - 1), 12);
      } else {
        xGanIdx = positiveMod(8 - (age - 1), 10);
        xZhiIdx = positiveMod(8 - (age - 1), 12);
      }
      xingNian = GAN[xGanIdx] + ZHI[xZhiIdx];
    }

    return {
      dateStr: date.toLocaleString(),
      lunarStr: lunar.toString(),
      ganZhi: {
        year: yearGanZhi,
        month: monthGanZhi,
        day: dayGanZhi,
        hour: hourGanZhi
      },
      benGua,
      bianGua,
      movingYao,
      movingYaos,
      shenSha,
      birthYear: safeBirthYear,
      benMing,
      xingNian,
      dayXunKong,
      hourXunKong,
      isManual: manualYao !== null
    };
  } catch (error) {
    console.error(`${LOGGER_PREFIX} 六爻排盘失败:`, error);
    return {
      error: error instanceof Error ? error.message : '六爻排盘失败'
    };
  }
}

function getHexagramData(upIdx, downIdx, options = {}) {
  const {
    relationPalaceElement = null,
    sixGods = [],
    includeFuShen = false
  } = options;

  const name = HEXAGRAM_NAMES[upIdx]?.[downIdx];
  const upTrigram = TRIGRAMS[upIdx];
  const downTrigram = TRIGRAMS[downIdx];
  if (!name || !upTrigram || !downTrigram) {
    throw new Error(`无效的上下卦索引: upIdx=${upIdx}, downIdx=${downIdx}`);
  }

  const lines = [...downTrigram.lines, ...upTrigram.lines];
  const key = `${upIdx}-${downIdx}`;
  const hexagramInfo = HEXAGRAM_DATA[key];
  const yaoCi = hexagramInfo ? hexagramInfo.yaoCi : [
    '爻辞数据暂缺',
    '爻辞数据暂缺',
    '爻辞数据暂缺',
    '爻辞数据暂缺',
    '爻辞数据暂缺',
    '爻辞数据暂缺'
  ];

  const baGongMeta = BA_GONG_META_MAP.get(key);
  if (!baGongMeta) {
    throw new Error(`无法定位卦宫信息: ${key}`);
  }

  // 变卦六亲必须仍依本卦卦宫五行论，不得改用变卦自身卦宫五行
  const effectivePalaceElement = relationPalaceElement || baGongMeta.palaceElement;
  const rawNajia = buildRawNajiaLines(upIdx, downIdx);

  const yaoData = rawNajia.map((line, i) => ({
    position: line.position,
    yinYang: lines[i],
    stem: line.stem,
    branch: line.branch,
    wuxing: line.wuxing,
    relation: getLiuQin(effectivePalaceElement, line.wuxing),
    sixGod: sixGods[i] || '',
    isShi: line.position === baGongMeta.shiYao,
    isYing: line.position === baGongMeta.yingYao,
    fuShen: null,
    yaoCi: yaoCi[i]
  }));

  let missingRelations = [];
  const fuShenList = [];
  if (includeFuShen) {
    const presentRelations = new Set(yaoData.map((item) => item.relation));
    missingRelations = ALL_LIUQIN.filter((rel) => !presentRelations.has(rel));
    if (missingRelations.length > 0) {
      const missingSet = new Set(missingRelations);
      const pureLines = buildRawNajiaLines(baGongMeta.palaceIdx, baGongMeta.palaceIdx);
      pureLines.forEach((pureLine, idx) => {
        const rel = getLiuQin(baGongMeta.palaceElement, pureLine.wuxing);
        if (missingSet.has(rel)) {
          const fuShen = {
            relation: rel,
            stem: pureLine.stem,
            branch: pureLine.branch,
            wuxing: pureLine.wuxing
          };
          yaoData[idx].fuShen = fuShen;
          fuShenList.push({
            position: idx + 1,
            ...fuShen
          });
        }
      });
    }
  }

  return {
    name,
    upIdx,
    downIdx,
    palace: baGongMeta.palace,
    palaceElement: baGongMeta.palaceElement,
    relationPalaceElement: effectivePalaceElement,
    guaType: baGongMeta.guaType,
    shiYao: baGongMeta.shiYao,
    yingYao: baGongMeta.yingYao,
    missingRelations,
    fuShenList,
    lines,
    yaoData,
    yaoCi
  };
}

function getChangedHexagram(benGua, movingYao) {
  const movingList = Array.isArray(movingYao) ? movingYao : [movingYao];
  const validMovingList = [...new Set(movingList.filter((v) => Number.isInteger(v) && v >= 1 && v <= 6))];
  const newLines = [...benGua.lines];
  validMovingList.forEach((lineNo) => {
    const idx = lineNo - 1;
    newLines[idx] = newLines[idx] === 1 ? 0 : 1;
  });

  const newDownIdx = findTrigramIdx(newLines.slice(0, 3));
  const newUpIdx = findTrigramIdx(newLines.slice(3, 6));

  return getHexagramData(newUpIdx, newDownIdx, {
    relationPalaceElement: benGua.palaceElement,
    includeFuShen: false
  });
}

function getSeason(monthZhi) {
  const seasons = {
    '寅': 'Spring', '卯': 'Spring', '辰': 'Spring',
    '巳': 'Summer', '午': 'Summer', '未': 'Summer',
    '申': 'Autumn', '酉': 'Autumn', '戌': 'Autumn',
    '亥': 'Winter', '子': 'Winter', '丑': 'Winter'
  };
  return seasons[monthZhi];
}

function getKongWang(ganZhi) {
  const gan = ganZhi.substring(0, 1);
  const zhi = ganZhi.substring(1, 2);
  const ganIdx = GAN.indexOf(gan);
  const zhiIdx = ZHI.indexOf(zhi);
  const diff = (zhiIdx - ganIdx + 12) % 12;
  const map = {
    0: '戌亥', 10: '申酉', 8: '午未', 6: '辰巳', 4: '寅卯', 2: '子丑'
  };
  return map[diff] || '';
}

function getLiuYaoShenSha(dayGan, dayZhi, monthZhi) {
  const map = {};

  // 1. Wen Chang (文昌) - Day Gan
  const wenChangMap = { '甲': '巳', '乙': '午', '丙': '申', '丁': '酉', '戊': '申', '己': '酉', '庚': '亥', '辛': '子', '壬': '寅', '癸': '卯' };
  map['文昌'] = wenChangMap[dayGan];

  // 2. Yi Ma (驿马) - Day Branch
  const yiMaMap = {
    '申': '寅', '子': '寅', '辰': '寅',
    '寅': '申', '午': '申', '戌': '申',
    '巳': '亥', '酉': '亥', '丑': '亥',
    '亥': '巳', '卯': '巳', '未': '巳'
  };
  map['驿马'] = yiMaMap[dayZhi];

  // 3. Jiang Xing (将星) - Day Branch
  const jiangXingMap = {
    '申': '子', '子': '子', '辰': '子',
    '寅': '午', '午': '午', '戌': '午',
    '巳': '酉', '酉': '酉', '丑': '酉',
    '亥': '卯', '卯': '卯', '未': '卯'
  };
  map['将星'] = jiangXingMap[dayZhi];

  // 4. Tao Hua (桃花) - Day Branch
  const taoHuaMap = {
    '申': '酉', '子': '酉', '辰': '酉',
    '寅': '卯', '午': '卯', '戌': '卯',
    '巳': '午', '酉': '午', '丑': '午',
    '亥': '子', '卯': '子', '未': '子'
  };
  map['桃花'] = taoHuaMap[dayZhi];

  // 5. Tian Xi (天喜) - Season Based
  const season = getSeason(monthZhi);
  const tianXiMap = {
    'Spring': '戌',
    'Summer': '丑',
    'Autumn': '辰',
    'Winter': '未'
  };
  map['天喜'] = tianXiMap[season];

  // 6. Tian Yi (天医) - Month Branch (previous branch)
  const tianYiMap = {
    '子': '亥', '丑': '子', '寅': '丑', '卯': '寅', '辰': '卯', '巳': '辰',
    '午': '巳', '未': '午', '申': '未', '酉': '申', '戌': '酉', '亥': '戌'
  };
  map['天医'] = tianYiMap[monthZhi];

  // 7. Gui Ren (贵人) - Day Gan
  const guiRenMap = {
    '甲': '丑未', '乙': '子申', '丙': '亥酉', '丁': '亥酉', '戊': '丑未',
    '己': '子申', '庚': '丑未', '辛': '午寅', '壬': '巳卯', '癸': '巳卯'
  };
  map['贵人'] = guiRenMap[dayGan];

  // 8. Lu Shen (禄神) - Day Gan
  const luShenMap = { '甲': '寅', '乙': '卯', '丙': '巳', '丁': '午', '戊': '巳', '己': '午', '庚': '申', '辛': '酉', '壬': '亥', '癸': '子' };
  map['禄神'] = luShenMap[dayGan];

  // 9. Yang Ren (阳刃) - Day Gan (Liu Yao Rule)
  const yangRenMap = {
    '甲': '卯', '乙': '寅', '丙': '午', '丁': '巳', '戊': '午',
    '己': '巳', '庚': '酉', '辛': '申', '壬': '子', '癸': '亥'
  };
  map['阳刃'] = yangRenMap[dayGan];

  // 10. Jie Sha (劫煞) - Day Branch
  const jieShaMap = {
    '申': '巳', '子': '巳', '辰': '巳',
    '寅': '亥', '午': '亥', '戌': '亥',
    '巳': '寅', '酉': '寅', '丑': '寅',
    '亥': '申', '卯': '申', '未': '申'
  };
  map['劫煞'] = jieShaMap[dayZhi];

  // 11. Zai Sha (灾煞) - Day Branch
  const zaiShaMap = {
    '申': '午', '子': '午', '辰': '午',
    '寅': '子', '午': '子', '戌': '子',
    '巳': '卯', '酉': '卯', '丑': '卯',
    '亥': '酉', '卯': '酉', '未': '酉'
  };
  map['灾煞'] = zaiShaMap[dayZhi];

  // 12. Hua Gai (华盖) - Day Branch
  const huaGaiMap = {
    '申': '辰', '子': '辰', '辰': '辰',
    '寅': '戌', '午': '戌', '戌': '戌',
    '巳': '丑', '酉': '丑', '丑': '丑',
    '亥': '未', '卯': '未', '未': '未'
  };
  map['华盖'] = huaGaiMap[dayZhi];

  // 13. Mou Xing (谋星) - Day Branch（三合墓库对冲：申子辰→戌、寅午戌→辰、巳酉丑→未、亥卯未→丑）
  const mouXingMap = {
    '申': '戌', '子': '戌', '辰': '戌',
    '寅': '辰', '午': '辰', '戌': '辰',
    '巳': '未', '酉': '未', '丑': '未',
    '亥': '丑', '卯': '丑', '未': '丑'
  };
  map['谋星'] = mouXingMap[dayZhi];

  return map;
}
