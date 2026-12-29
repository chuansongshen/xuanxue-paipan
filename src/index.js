// 奇门遁甲
export {
  calculateJu,
  getPaiPan,
  getPaiPan as getQimenPaiPan
} from './qimen.js';
export {
  JIE_QI_JU,
  YANG_DUN_JIE_QI,
  YIN_DUN_JIE_QI,
  GUA_GONG,
  STARS,
  GATES,
  GODS,
  BRANCH_TO_PALACE
} from './constants.js';

// 大六壬
export { getDaLiuRenPaiPan } from './daliuren.js';
export {
  MAX_DALIUREN_PRO_BATCH_DAYS,
  getTransmissionSeatBranch,
  buildDaLiuRenProRows
} from './daliuren_pro.js';
export { ZHI_ZHI_DATA } from './zhizhi_data.js';

// 六爻
export { getLiuYaoPaiPan } from './liuyao.js';
export {
  TRIGRAMS,
  HEXAGRAM_DATA,
  HEXAGRAM_NAMES,
  NAJIA_STEMS,
  NAJIA_BRANCHES,
  ZHI_WUXING
} from './liuyao_data.js';
export { COMPLETE_YAOCI } from './hexagram_yaoci_data.js';

// 四柱八字
export { getBaZiPaiPan } from './bazi.js';

// 紫微斗数
export { getZiWeiPaiPan, getZiWeiTimeIndex } from './ziwei.js';
export { resolveZiWeiStarBrightness } from './ziwei_brightness.js';
export {
  resolveZiWeiBirthClockDate,
  buildZiWeiLunarMeta
} from './ziwei_calendar.js';
export {
  getZiWeiPalaceDisplayName,
  getZiWeiStarDisplayName,
  getZiWeiSectionLabel
} from './ziwei_naming.js';
export { buildZiWeiCopyText } from './ziwei_copy.js';
export {
  getZiWeiVisibleStars,
  getZiWeiStarDisplayMeta,
  getZiWeiPalaceDisplayStars,
  getZiWeiVerticalTextTokens,
  getZiWeiStarMetaDisplayItems,
  getZiWeiStarScopeMutagenSlots,
  getZiWeiPalaceScopeLabels,
  filterZiWeiAutoInsights
} from './ziwei_display.js';
export {
  resolveZiWeiTargetDateTime,
  deriveZiWeiFullSelectionState,
  getZiWeiQuickSelectionState,
  buildZiWeiDecadalOptions,
  getZiWeiCurrentDecadalOption,
  buildZiWeiYearlyOptions,
  shiftZiWeiTargetDateByAge,
  buildZiWeiMonthlyOptions,
  buildZiWeiDailyOptions,
  shiftZiWeiTargetDateByMonth,
  shiftZiWeiTargetDateByDay,
  getCopyBlockReason
} from './ziwei_app.js';

// 分域命名空间导出（纯静态 ESM re-export，支持 Tree-shaking）
export * as qimen from './qimen.js';
export * as daliuren from './daliuren.js';
export * as daliurenPro from './daliuren_pro.js';
export * as liuyao from './liuyao.js';
export * as bazi from './bazi.js';
export * as ziwei from './ziwei.js';
