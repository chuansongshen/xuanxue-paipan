import { Solar } from 'lunar-javascript';
import { BRANCH_TO_PALACE, JIE_QI_JU, YANG_DUN_JIE_QI } from './constants.js';

const GANS = ['甲', '乙', '丙', '丁', '戊', '己', '庚', '辛', '壬', '癸'];
const ZHIS = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥'];
const PALACE_NUMS = ['一', '二', '三', '四', '五', '六', '七', '八', '九'];
const PALACE_NAME_BY_NUM = {
  '一': '坎',
  '二': '坤',
  '三': '震',
  '四': '巽',
  '五': '中',
  '六': '乾',
  '七': '兑',
  '八': '艮',
  '九': '离'
};
const PALACE_ID_BY_NAME = {
  '坎': 1,
  '坤': 2,
  '震': 3,
  '巽': 4,
  '中': 5,
  '乾': 6,
  '兑': 7,
  '兌': 7,
  '艮': 8,
  '离': 9,
  '離': 9
};

const JIE_QI_CYCLE = [
  '春分', '清明', '谷雨', '立夏', '小满', '芒种',
  '夏至', '小暑', '大暑', '立秋', '处暑', '白露',
  '秋分', '寒露', '霜降', '立冬', '小雪', '大雪',
  '冬至', '小寒', '大寒', '立春', '雨水', '惊蛰'
];

const YANG_DUN_SET = new Set(YANG_DUN_JIE_QI);

const CLOCKWISE_EIGHT_PALACES = ['坎', '艮', '震', '巽', '离', '坤', '兑', '乾'];
const EARTH_STEMS = {
  阳: ['戊', '己', '庚', '辛', '壬', '癸', '丁', '丙', '乙'],
  阴: ['戊', '乙', '丙', '丁', '癸', '壬', '辛', '庚', '己']
};

const XUN_HEADS = ['甲子', '甲戌', '甲申', '甲午', '甲辰', '甲寅'];
const XUN_HEAD_HIDE_STEM = {
  '甲子': '戊',
  '甲戌': '己',
  '甲申': '庚',
  '甲午': '辛',
  '甲辰': '壬',
  '甲寅': '癸'
};

const YUAN_LABELS = ['上元', '中元', '下元'];
const YIN_YANG_TYPE_LABEL = {
  阳: '阳遁',
  阴: '阴遁'
};

const ZHIFU_PAI = {
  阳: {
    '一': '九八七一二三四五六',
    '二': '一九八二三四五六七',
    '三': '二一九三四五六七八',
    '四': '三二一四五六七八九',
    '五': '四三二五六七八九一',
    '六': '五四三六七八九一二',
    '七': '六五四七八九一二三',
    '八': '七六五八九一二三四',
    '九': '八七六九一二三四五'
  },
  阴: {
    '九': '一二三九八七六五四',
    '八': '九一二八七六五四三',
    '七': '八九一七六五四三二',
    '六': '七八九六五四三二一',
    '五': '六七八五四三二一九',
    '四': '五六七四三二一九八',
    '三': '四五六三二一九八七',
    '二': '三四五二一九八七六',
    '一': '二三四一九八七六五'
  }
};

const ZHISHI_MAPPING = ['休', '死', '伤', '杜', '中', '开', '惊', '生', '景'];
const ZHIFU_STAR_MAPPING = ['蓬', '芮', '冲', '辅', '禽', '心', '柱', '任', '英'];

const STAR_ROTATE_BASE = ['蓬', '任', '冲', '辅', '英', '芮', '柱', '心'];
const DOOR_ROTATE_BASE = ['休', '生', '伤', '杜', '景', '死', '惊', '开'];
const GOD_ROTATE_BASE = {
  阳: ['值符', '腾蛇', '太阴', '六合', '勾陈', '朱雀', '九地', '九天'],
  阴: ['值符', '腾蛇', '太阴', '六合', '白虎', '玄武', '九地', '九天']
};

const FULL_STAR_NAME = {
  '蓬': '天蓬',
  '芮': '天芮',
  '冲': '天冲',
  '輔': '天辅',
  '辅': '天辅',
  '英': '天英',
  '禽': '天禽',
  '心': '天心',
  '柱': '天柱',
  '任': '天任'
};
const FULL_DOOR_NAME = {
  '休': '休门',
  '生': '生门',
  '伤': '伤门',
  '傷': '伤门',
  '杜': '杜门',
  '景': '景门',
  '死': '死门',
  '惊': '惊门',
  '驚': '惊门',
  '开': '开门',
  '開': '开门'
};

const STAR_HOME_PALACE = {
  '蓬': '坎',
  '芮': '坤',
  '冲': '震',
  '辅': '巽',
  '輔': '巽',
  '禽': '中',
  '心': '乾',
  '柱': '兑',
  '任': '艮',
  '英': '离'
};

const BRANCH_HORSE_MAP = {
  '申': '寅',
  '子': '寅',
  '辰': '寅',
  '寅': '申',
  '午': '申',
  '戌': '申',
  '亥': '巳',
  '卯': '巳',
  '未': '巳',
  '巳': '亥',
  '酉': '亥',
  '丑': '亥'
};

const AN_GAN_SEQUENCE = ['戊', '己', '庚', '辛', '壬', '癸', '丁', '丙', '乙'];

const SIXTY_JIAZI = buildSixtyJiaZi();

function buildSixtyJiaZi() {
  const result = [];
  for (let i = 0; i < 60; i += 1) {
    result.push(`${GANS[i % 10]}${ZHIS[i % 12]}`);
  }
  return result;
}

function getGanZhiIndex(ganZhi) {
  const index = SIXTY_JIAZI.indexOf(ganZhi);
  if (index === -1) {
    throw new Error(`无法定位干支序号: ${ganZhi}`);
  }
  return index;
}

function rotateList(list, startValue) {
  const startIndex = list.indexOf(startValue);
  if (startIndex === -1) {
    throw new Error(`无法轮转列表，未找到起点: ${startValue}`);
  }
  return [...list.slice(startIndex), ...list.slice(0, startIndex)];
}

function reverseRotateList(list, startValue) {
  return rotateList([...list].reverse(), startValue);
}

function getPalaceNumChar(juNum) {
  const value = PALACE_NUMS[juNum - 1];
  if (!value) {
    throw new Error(`无效局数: ${juNum}`);
  }
  return value;
}

function normalizeMethod(method) {
  if (method === 'zhirun') {
    return 'zhirun';
  }
  if (method !== 'chaibu') {
    console.warn(`[Qimen] 未知定局方式 "${method}"，已回退为拆补法`);
  }
  return 'chaibu';
}

function normalizeJieQiName(name) {
  const map = {
    '穀雨': '谷雨',
    '小滿': '小满',
    '處暑': '处暑',
    '驚蟄': '惊蛰',
    '兌': '兑',
    '離': '离'
  };
  return map[name] || name || '';
}

function getCurrentJieQiInfo(date) {
  const solar = Solar.fromDate(date);
  const lunar = solar.getLunar();
  const currentJieQi = lunar.getPrevJieQi(false);
  const jieQiName = normalizeJieQiName(currentJieQi?.getName?.());
  if (!jieQiName) {
    throw new Error('无法获取当前节气');
  }
  return {
    solar,
    lunar,
    jieQiName,
    jieQiSolar: currentJieQi.getSolar()
  };
}

function getYuanIndex(dayGanZhi) {
  return Math.floor(getGanZhiIndex(dayGanZhi) / 5) % 3;
}

function getYinYangByJieQi(jieQiName) {
  return YANG_DUN_SET.has(jieQiName) ? '阳' : '阴';
}

function getJuNum(jieQiName, yuanIndex) {
  const juInfo = JIE_QI_JU[jieQiName];
  if (!juInfo) {
    throw new Error(`未知节气局数配置: ${jieQiName}`);
  }
  const juNum = juInfo[yuanIndex];
  if (!juNum) {
    throw new Error(`节气局数配置缺失: ${jieQiName} yuanIndex=${yuanIndex}`);
  }
  return juNum;
}

const ZHIRUN_THRESHOLD_DAYS = 9;
const ZHIRUN_TARGET_JIE_QI = new Set(['芒种', '大雪']);
const ZHIRUN_SCHEDULE_CACHE = new Map();

function getXunKongByGanZhi(ganZhi) {
  const index = getGanZhiIndex(ganZhi);
  const xunStartBranchIdx = ((index % 12) - (index % 10) + 12) % 12;
  const k1 = ZHIS[(xunStartBranchIdx - 2 + 12) % 12];
  const k2 = ZHIS[(xunStartBranchIdx - 1 + 12) % 12];
  return `${k1}${k2}`;
}

// 奇门以 23:00 换日，将公历时刻折算为连续的奇门日序号（UTC 整日刻度）
function getQimenDayIndexFromParts(year, month, day, hour) {
  const baseDay = Math.floor(Date.UTC(year, month - 1, day) / (24 * 60 * 60 * 1000));
  return hour >= 23 ? baseDay + 1 : baseDay;
}

function getQimenDayIndexFromSolar(solar) {
  if (!solar) {
    throw new Error('缺少节气公历信息');
  }
  return getQimenDayIndexFromParts(
    solar.getYear(),
    solar.getMonth(),
    solar.getDay(),
    solar.getHour?.() || 0
  );
}

function getDayGanZhiIndexByQimenDay(qimenDay) {
  const utcDate = new Date(qimenDay * 24 * 60 * 60 * 1000);
  const lunar = Solar.fromYmdHms(
    utcDate.getUTCFullYear(),
    utcDate.getUTCMonth() + 1,
    utcDate.getUTCDate(),
    12,
    0,
    0
  ).getLunar();
  return getGanZhiIndex(lunar.getDayInGanZhi());
}

function collectOrderedJieQi(startYear, endYear) {
  const termMap = new Map();
  for (let year = startYear; year <= endYear; year += 1) {
    const table = Solar.fromYmd(year, 6, 15).getLunar().getJieQiTable();
    Object.entries(table).forEach(([rawName, solar]) => {
      const name = normalizeJieQiName(rawName);
      if (!JIE_QI_CYCLE.includes(name) || !solar) {
        return;
      }
      const key = solar.toYmdHms();
      if (!termMap.has(key)) {
        termMap.set(key, {
          name,
          solar,
          qDay: getQimenDayIndexFromSolar(solar),
          ms: Date.UTC(
            solar.getYear(),
            solar.getMonth() - 1,
            solar.getDay(),
            solar.getHour?.() || 0,
            solar.getMinute?.() || 0,
            solar.getSecond?.() || 0
          )
        });
      }
    });
  }
  return [...termMap.values()].sort((a, b) => a.ms - b.ms);
}

// 1900-2100 全量核验：立春相对其所属上元符头的差值恒落在 [-7, +7] 内，可作为无歧义锚点
function buildZhiRunYearBlocks(targetYear) {
  if (ZHIRUN_SCHEDULE_CACHE.has(targetYear)) {
    return ZHIRUN_SCHEDULE_CACHE.get(targetYear);
  }

  const terms = collectOrderedJieQi(targetYear - 1, targetYear + 1);
  const anchorIndex = terms.findIndex(
    (term) => term.name === '立春' && term.solar.getYear() === targetYear - 1
  );
  if (anchorIndex === -1) {
    throw new Error(`无法构建置润排局表：缺少 ${targetYear - 1} 年立春锚点`);
  }

  const anchorTerm = terms[anchorIndex];
  const anchorOffset = getDayGanZhiIndexByQimenDay(anchorTerm.qDay) % 15;
  let blockStart = anchorOffset <= 7
    ? anchorTerm.qDay - anchorOffset
    : anchorTerm.qDay + (15 - anchorOffset);

  const blocks = [];
  for (let i = anchorIndex; i < terms.length; i += 1) {
    const term = terms[i];
    const chaoShenDays = term.qDay - blockStart;
    const isRun = ZHIRUN_TARGET_JIE_QI.has(term.name) && chaoShenDays >= ZHIRUN_THRESHOLD_DAYS;

    blocks.push({
      startDay: blockStart,
      endDay: blockStart + 14,
      jieQi: term.name,
      chaoShenDays,
      isZhiRun: false
    });
    blockStart += 15;

    if (isRun) {
      blocks.push({
        startDay: blockStart,
        endDay: blockStart + 14,
        jieQi: term.name,
        chaoShenDays: term.qDay - blockStart,
        isZhiRun: true
      });
      blockStart += 15;
    }
  }

  if (ZHIRUN_SCHEDULE_CACHE.size > 64) {
    ZHIRUN_SCHEDULE_CACHE.clear();
  }
  ZHIRUN_SCHEDULE_CACHE.set(targetYear, blocks);
  return blocks;
}

function createJuDescriptor({
  method,
  currentJieQi,
  effectiveJieQi,
  yuanIndex,
  yinYang,
  juNum,
  rule,
  isZhiRun = false
}) {
  return {
    method,
    jieQi: currentJieQi,
    effectiveJieQi,
    yuanIndex,
    yuan: YUAN_LABELS[yuanIndex],
    juNum,
    type: YIN_YANG_TYPE_LABEL[yinYang],
    isYang: yinYang === '阳',
    isZhiRun,
    rule
  };
}

function getHourXunHead(hourGanZhi) {
  const index = getGanZhiIndex(hourGanZhi);
  return SIXTY_JIAZI[Math.floor(index / 10) * 10];
}

function getHiddenStemByXunHead(xunHead) {
  const stem = XUN_HEAD_HIDE_STEM[xunHead];
  if (!stem) {
    throw new Error(`未知旬首遁干: ${xunHead}`);
  }
  return stem;
}

function calculateJuChaibu(date) {
  const { lunar, jieQiName } = getCurrentJieQiInfo(date);
  const dayGanZhi = lunar.getDayInGanZhiExact?.() || lunar.getDayInGanZhi();
  const yuanIndex = getYuanIndex(dayGanZhi);
  const yinYang = getYinYangByJieQi(jieQiName);
  return createJuDescriptor({
    method: 'chaibu',
    currentJieQi: jieQiName,
    effectiveJieQi: jieQiName,
    yuanIndex,
    yinYang,
    juNum: getJuNum(jieQiName, yuanIndex),
    rule: '拆补正授'
  });
}

function calculateJuZhiRun(date) {
  const { solar, lunar, jieQiName } = getCurrentJieQiInfo(date);
  const dayGanZhi = lunar.getDayInGanZhiExact?.() || lunar.getDayInGanZhi();
  const yuanIndex = getYuanIndex(dayGanZhi);
  const targetQDay = getQimenDayIndexFromSolar(solar);
  const blocks = buildZhiRunYearBlocks(solar.getYear());
  const matchedBlock = blocks.find(
    (block) => targetQDay >= block.startDay && targetQDay <= block.endDay
  );

  if (!matchedBlock) {
    throw new Error(`置润排局未命中对应符头周期: ${solar.toYmdHms()}`);
  }

  const effectiveJieQi = matchedBlock.jieQi;
  const yinYang = getYinYangByJieQi(effectiveJieQi);
  let rule = '正授';
  if (matchedBlock.isZhiRun) {
    rule = `置润（闰${effectiveJieQi}）`;
  } else if (matchedBlock.chaoShenDays > 0) {
    rule = '超神';
  } else if (matchedBlock.chaoShenDays < 0) {
    rule = '接气';
  }

  return createJuDescriptor({
    method: 'zhirun',
    currentJieQi: jieQiName,
    effectiveJieQi,
    yuanIndex,
    yinYang,
    juNum: getJuNum(effectiveJieQi, yuanIndex),
    isZhiRun: matchedBlock.isZhiRun,
    rule
  });
}

export const calculateJu = (date, method = 'chaibu') => {
  try {
    const effectiveMethod = normalizeMethod(method);
    return effectiveMethod === 'zhirun'
      ? calculateJuZhiRun(date)
      : calculateJuChaibu(date);
  } catch (error) {
    console.error('[Qimen] 定局失败:', error);
    return {
      error: error.message || '奇门定局失败'
    };
  }
};

function getSixJiaRoundKeys(juNum, yinYang) {
  const juChar = getPalaceNumChar(juNum);
  return yinYang === '阳'
    ? rotateList(PALACE_NUMS, juChar).slice(0, 6)
    : reverseRotateList(PALACE_NUMS, juChar).slice(0, 6);
}

function buildZhifuPaiMap(juData) {
  const juChar = getPalaceNumChar(juData.juNum);
  const pai = ZHIFU_PAI[juData.isYang ? '阳' : '阴'][juChar];
  const keys = getSixJiaRoundKeys(juData.juNum, juData.isYang ? '阳' : '阴');
  return Object.fromEntries(XUN_HEADS.map((xunHead, index) => [xunHead, `${keys[index]}${pai}`]));
}

function buildZhishiPaiMap(juData) {
  const juChar = getPalaceNumChar(juData.juNum);
  const base = juData.isYang ? rotateList(PALACE_NUMS, juChar) : reverseRotateList(PALACE_NUMS, juChar);
  const longList = [...base, ...base, ...base].join('');
  const keys = getSixJiaRoundKeys(juData.juNum, juData.isYang ? '阳' : '阴');

  return Object.fromEntries(XUN_HEADS.map((xunHead, index) => {
    const start = keys[index];
    const startIndex = longList.indexOf(start);
    return [xunHead, `${start}${longList.slice(startIndex + 1, startIndex + 12)}`];
  }));
}

function getZhifuZhiShi(juData, hourGanZhi) {
  const hourStem = hourGanZhi[0];
  const hourStemIndex = GANS.indexOf(hourStem);
  if (hourStemIndex === -1) {
    throw new Error(`无法解析时干: ${hourGanZhi}`);
  }

  const xunHead = getHourXunHead(hourGanZhi);
  const hiddenStem = getHiddenStemByXunHead(xunHead);
  const zhifuPai = buildZhifuPaiMap(juData);
  const zhishiPai = buildZhishiPaiMap(juData);
  const zhifuValue = zhifuPai[xunHead];
  const zhishiValue = zhishiPai[xunHead];

  if (!zhifuValue || !zhishiValue) {
    throw new Error(`无法获取值符值使排布: xunHead=${xunHead}`);
  }

  const zhiFuStarShort = ZHIFU_STAR_MAPPING[PALACE_NUMS.indexOf(zhifuValue[0])];
  const zhiFuPalace = PALACE_NAME_BY_NUM[zhifuValue[hourStemIndex]];
  const zhiShiDoorShort = ZHISHI_MAPPING[PALACE_NUMS.indexOf(zhishiValue[0])] === '中'
    ? '死'
    : ZHISHI_MAPPING[PALACE_NUMS.indexOf(zhishiValue[0])];
  const zhiShiPalace = PALACE_NAME_BY_NUM[zhishiValue[hourStemIndex]];

  return {
    xunHead,
    hiddenStem,
    zhiFuStarShort,
    zhiFuStar: FULL_STAR_NAME[zhiFuStarShort] || zhiFuStarShort,
    zhiFuPalace,
    zhiShiDoorShort,
    zhiShiGate: FULL_DOOR_NAME[zhiShiDoorShort] || zhiShiDoorShort,
    zhiShiPalace
  };
}

function buildEarthPlate(juData) {
  const juChar = getPalaceNumChar(juData.juNum);
  const palaceSeq = rotateList(PALACE_NUMS, juChar);
  const stems = EARTH_STEMS[juData.isYang ? '阳' : '阴'];
  const earthByGua = {};

  palaceSeq.forEach((palaceNum, index) => {
    const palaceName = PALACE_NAME_BY_NUM[palaceNum];
    earthByGua[palaceName] = stems[index];
  });

  return earthByGua;
}

function normalizeOuterPalace(palaceName) {
  return palaceName === '中' ? '坤' : normalizeJieQiName(palaceName);
}

function buildStarPlate(juData, zhifuInfo) {
  const rotatePalaces = juData.isYang ? CLOCKWISE_EIGHT_PALACES : [...CLOCKWISE_EIGHT_PALACES].reverse();
  const startPalace = normalizeOuterPalace(zhifuInfo.zhiFuPalace);
  const palaceOrder = rotateList(rotatePalaces, startPalace);
  const starBase = juData.isYang ? STAR_ROTATE_BASE : [...STAR_ROTATE_BASE].reverse();
  // 转盘奇门中五宫天禽寄坤二宫，与天芮同宫共转
  const startStar = zhifuInfo.zhiFuStarShort === '禽' ? '芮' : zhifuInfo.zhiFuStarShort;
  const starOrder = rotateList(starBase, startStar);

  return Object.fromEntries(palaceOrder.map((palaceName, index) => {
    const shortName = starOrder[index];
    const fullName = shortName === '芮'
      ? `${FULL_STAR_NAME['芮']}/${FULL_STAR_NAME['禽']}`
      : (FULL_STAR_NAME[shortName] || shortName);
    return [palaceName, fullName];
  }));
}

function buildDoorPlate(juData, zhifuInfo) {
  const rotatePalaces = juData.isYang ? CLOCKWISE_EIGHT_PALACES : [...CLOCKWISE_EIGHT_PALACES].reverse();
  const startPalace = normalizeOuterPalace(zhifuInfo.zhiShiPalace);
  const palaceOrder = rotateList(rotatePalaces, startPalace);
  const doorBase = juData.isYang ? DOOR_ROTATE_BASE : [...DOOR_ROTATE_BASE].reverse();
  const doorOrder = rotateList(doorBase, zhifuInfo.zhiShiDoorShort);

  return Object.fromEntries(palaceOrder.map((palaceName, index) => [
    palaceName,
    FULL_DOOR_NAME[doorOrder[index]] || doorOrder[index]
  ]));
}

function buildGodPlate(juData, zhifuInfo) {
  const rotatePalaces = juData.isYang ? CLOCKWISE_EIGHT_PALACES : [...CLOCKWISE_EIGHT_PALACES].reverse();
  const startPalace = normalizeOuterPalace(zhifuInfo.zhiFuPalace);
  const palaceOrder = rotateList(rotatePalaces, startPalace);
  const godOrder = GOD_ROTATE_BASE[juData.isYang ? '阳' : '阴'];

  return Object.fromEntries(palaceOrder.map((palaceName, index) => [palaceName, godOrder[index]]));
}

function getStarShortFromFullName(fullName) {
  const primaryName = typeof fullName === 'string' ? fullName.split('/')[0] : '';
  return Object.entries(FULL_STAR_NAME).find(([, value]) => value === primaryName)?.[0] || '';
}

function buildSkyStemPlate(earthByGua, starByGua) {
  const skyStemByGua = {
    '中': earthByGua['中']
  };
  const skyCarryStemByGua = {};

  Object.entries(starByGua).forEach(([palaceName, starFullName]) => {
    const starShort = getStarShortFromFullName(starFullName);
    const sourcePalace = STAR_HOME_PALACE[starShort] || palaceName;
    skyStemByGua[palaceName] = earthByGua[sourcePalace] || earthByGua[palaceName] || '';
    if (starShort === '芮') {
      skyCarryStemByGua[palaceName] = earthByGua['中'] || '';
    }
  });

  return {
    skyStemByGua,
    skyCarryStemByGua
  };
}

function convertPlateByGuaToIdMap(plateByGua, includeCenter = true) {
  const result = {};
  if (includeCenter) {
    result[5] = plateByGua['中'] || '';
  }
  Object.entries(plateByGua).forEach(([palaceName, value]) => {
    const palaceId = PALACE_ID_BY_NAME[palaceName];
    if (palaceId && palaceId !== 5) {
      result[palaceId] = value;
    }
  });
  return result;
}

function getKongWangPalaces(hourXunKong) {
  const kongWangPalaces = [];
  if (!hourXunKong) {
    return kongWangPalaces;
  }
  for (const zhi of hourXunKong) {
    const palaceId = BRANCH_TO_PALACE[zhi];
    if (palaceId && !kongWangPalaces.includes(palaceId)) {
      kongWangPalaces.push(palaceId);
    }
  }
  return kongWangPalaces;
}

function getMaXing(hourBranch) {
  return BRANCH_HORSE_MAP[hourBranch] || '';
}

function buildAnGan(juData, hourStem, hiddenStem, zhiShiPalaceName, renPan, zhiShiGate) {
  const startStem = hourStem === '甲' ? hiddenStem : hourStem;
  const startStemIndex = AN_GAN_SEQUENCE.indexOf(startStem);
  if (startStemIndex === -1) {
    throw new Error(`无法确定暗干起始时干: ${startStem}`);
  }

  // 直接按值使门原始落宫（含中五宫）起飞九宫，避免寄坤后从二宫误起
  let zhiShiPalace = PALACE_ID_BY_NAME[normalizeJieQiName(zhiShiPalaceName)] || 0;
  if (zhiShiPalace === 0) {
    zhiShiPalace = Number(Object.entries(renPan).find(([, gate]) => gate === zhiShiGate)?.[0] || 0);
  }
  if (zhiShiPalace === 0) {
    zhiShiPalace = 2;
    console.warn('[Qimen] 未定位到值使门落宫，暗干起宫回退到坤二宫');
  }

  const anGan = {};
  for (let i = 0; i < 9; i += 1) {
    const stem = AN_GAN_SEQUENCE[(startStemIndex + i) % AN_GAN_SEQUENCE.length];
    let palaceId;
    if (juData.isYang) {
      palaceId = ((zhiShiPalace - 1 + i) % 9) + 1;
    } else {
      let value = (zhiShiPalace - 1 - i) % 9;
      if (value < 0) {
        value += 9;
      }
      palaceId = value + 1;
    }
    anGan[palaceId] = stem;
  }
  return anGan;
}

export const getPaiPan = (date, method = 'chaibu') => {
  try {
    const ju = calculateJu(date, method);
    if (ju.error) {
      return ju;
    }

    const solar = Solar.fromDate(date);
    const lunar = solar.getLunar();
    const yearGanZhi = lunar.getYearInGanZhiExact?.() || lunar.getYearInGanZhi();
    const monthGanZhi = lunar.getMonthInGanZhiExact?.() || lunar.getMonthInGanZhi();
    const dayGanZhi = lunar.getDayInGanZhiExact?.() || lunar.getDayInGanZhi();
    const hourGanZhi = lunar.getTimeInGanZhi();
    const dayXunKong = getXunKongByGanZhi(dayGanZhi);
    const hourXunKong = getXunKongByGanZhi(hourGanZhi);
    const hourStem = hourGanZhi[0];
    const hourBranch = hourGanZhi[1];

    const earthByGua = buildEarthPlate(ju);
    const zhifuInfo = getZhifuZhiShi(ju, hourGanZhi);
    const starByGua = buildStarPlate(ju, zhifuInfo);
    const doorByGua = buildDoorPlate(ju, zhifuInfo);
    const godByGua = buildGodPlate(ju, zhifuInfo);
    const { skyStemByGua, skyCarryStemByGua } = buildSkyStemPlate(earthByGua, starByGua);

    const diPan = convertPlateByGuaToIdMap(earthByGua);
    const diPanCarryStems = { 2: earthByGua['中'] || '' };
    const tianPan = convertPlateByGuaToIdMap(starByGua);
    const renPan = convertPlateByGuaToIdMap(doorByGua, false);
    const shenPan = convertPlateByGuaToIdMap(godByGua, false);
    const tianPanStems = convertPlateByGuaToIdMap(skyStemByGua);
    const tianPanCarryStems = convertPlateByGuaToIdMap(skyCarryStemByGua, false);
    const maXing = getMaXing(hourBranch);
    const maXingPalace = BRANCH_TO_PALACE[maXing] || 0;
    const kongWangPalaces = getKongWangPalaces(hourXunKong);
    const anGan = buildAnGan(
      ju,
      hourStem,
      zhifuInfo.hiddenStem,
      zhifuInfo.zhiShiPalace,
      renPan,
      zhifuInfo.zhiShiGate
    );

    return {
      ...ju,
      method: normalizeMethod(method),
      yearGanZhi,
      monthGanZhi,
      dayGanZhi,
      hourGanZhi,
      dayXunKong,
      hourXunKong,
      maXing,
      maXingPalace,
      kongWangPalaces,
      anGan,
      xun: zhifuInfo.xunHead,
      zhiFuStar: zhifuInfo.zhiFuStar,
      zhiShiGate: zhifuInfo.zhiShiGate,
      zhiFuPalace: zhifuInfo.zhiFuPalace,
      zhiShiPalace: zhifuInfo.zhiShiPalace,
      diPan,
      diPanCarryStems,
      tianPan,
      renPan,
      shenPan,
      tianPanStems,
      tianPanCarryStems
    };
  } catch (error) {
    console.error('[Qimen] 排盘失败:', error);
    return {
      error: error.message || '奇门排盘失败'
    };
  }
};
