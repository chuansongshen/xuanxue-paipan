import assert from 'node:assert/strict';
import { calculateJu, getPaiPan } from '../src/qimen.js';

function expectJu(actual, expected, message) {
  assert.equal(actual.jieQi, expected.jieQi, `${message} 节气不符`);
  assert.equal(actual.effectiveJieQi, expected.effectiveJieQi, `${message} 生效节气不符`);
  assert.equal(actual.yuan, expected.yuan, `${message} 三元不符`);
  assert.equal(actual.juNum, expected.juNum, `${message} 局数不符`);
  assert.equal(actual.type, expected.type, `${message} 阴阳遁不符`);
  assert.equal(actual.rule, expected.rule, `${message} 判局规则不符`);
}

console.log('[Qimen][Test] 开始回归测试');

const beforeLiChun = getPaiPan(new Date('2026-02-04T00:00:00+08:00'), 'chaibu');
const afterLiChun = getPaiPan(new Date('2026-02-04T06:00:00+08:00'), 'chaibu');

assert.equal(beforeLiChun.yearGanZhi, '乙巳', '立春前年柱应仍为乙巳');
assert.equal(beforeLiChun.monthGanZhi, '己丑', '立春前月柱应仍为己丑');
assert.equal(beforeLiChun.jieQi, '大寒', '立春前节气应仍为大寒');
assert.equal(afterLiChun.yearGanZhi, '丙午', '立春后年柱应切换为丙午');
assert.equal(afterLiChun.monthGanZhi, '庚寅', '立春后月柱应切换为庚寅');
assert.equal(afterLiChun.jieQi, '立春', '立春后节气应切换为立春');

expectJu(
  calculateJu(new Date('2026-01-05T00:00:00+08:00'), 'chaibu'),
  {
    jieQi: '冬至',
    effectiveJieQi: '冬至',
    yuan: '上元',
    juNum: 1,
    type: '阳遁',
    rule: '拆补正授'
  },
  '拆补法基准样本'
);

expectJu(
  calculateJu(new Date('2026-05-28T12:00:00+08:00'), 'chaibu'),
  {
    jieQi: '小满',
    effectiveJieQi: '小满',
    yuan: '中元',
    juNum: 2,
    type: '阳遁',
    rule: '拆补正授'
  },
  '拆补法小满样本'
);

// 正统置润法回归：2024 大雪置润、2025 全年无阴阳遁反转/倒退、2026 超神
expectJu(
  calculateJu(new Date('2024-12-15T12:00:00+08:00'), 'zhirun'),
  {
    jieQi: '大雪',
    effectiveJieQi: '大雪',
    yuan: '上元',
    juNum: 4,
    type: '阴遁',
    rule: '置润（闰大雪）'
  },
  '2024 大雪置润样本'
);

expectJu(
  calculateJu(new Date('2025-06-10T12:00:00+08:00'), 'zhirun'),
  {
    jieQi: '芒种',
    effectiveJieQi: '芒种',
    yuan: '上元',
    juNum: 6,
    type: '阳遁',
    rule: '接气'
  },
  '2025 芒种接气样本不应出现阴遁'
);

expectJu(
  calculateJu(new Date('2025-06-15T12:00:00+08:00'), 'zhirun'),
  {
    jieQi: '芒种',
    effectiveJieQi: '芒种',
    yuan: '中元',
    juNum: 3,
    type: '阳遁',
    rule: '接气'
  },
  '2025 芒种中元样本应为阳遁 3 局'
);

expectJu(
  calculateJu(new Date('2025-12-17T12:00:00+08:00'), 'zhirun'),
  {
    jieQi: '大雪',
    effectiveJieQi: '大雪',
    yuan: '下元',
    juNum: 1,
    type: '阴遁',
    rule: '超神'
  },
  '2025 大雪超神样本应为阴遁 1 局'
);

expectJu(
  calculateJu(new Date('2026-05-28T12:00:00+08:00'), 'zhirun'),
  {
    jieQi: '小满',
    effectiveJieQi: '小满',
    yuan: '中元',
    juNum: 2,
    type: '阳遁',
    rule: '超神'
  },
  '2026 小满中元置润法样本'
);

expectJu(
  calculateJu(new Date('2026-12-07T00:00:00+08:00'), 'zhirun'),
  {
    jieQi: '小雪',
    effectiveJieQi: '大雪',
    yuan: '中元',
    juNum: 7,
    type: '阴遁',
    rule: '超神'
  },
  '2026 大雪超神样本'
);

// 2025 全年逐日扫描置润法：阴阳遁严格匹配生效节气，生效节气单调推进不倒退
const JIE_QI_ORDER = [
  '冬至', '小寒', '大寒', '立春', '雨水', '惊蛰',
  '春分', '清明', '谷雨', '立夏', '小满', '芒种',
  '夏至', '小暑', '大暑', '立秋', '处暑', '白露',
  '秋分', '寒露', '霜降', '立冬', '小雪', '大雪'
];
const YANG_SET = new Set(JIE_QI_ORDER.slice(0, 12));
let prevTermIdx = -1;
for (let dayOffset = 0; dayOffset < 365; dayOffset += 1) {
  const sample = new Date(Date.UTC(2025, 0, 1 + dayOffset, 4, 0, 0)); // 12:00 +08:00
  const ju = calculateJu(sample, 'zhirun');
  assert.equal(ju.error, undefined, `2025 第 ${dayOffset + 1} 天置润排局不应出错`);
  const expectedType = YANG_SET.has(ju.effectiveJieQi) ? '阳遁' : '阴遁';
  assert.equal(ju.type, expectedType, `${sample.toISOString()} 生效节气 ${ju.effectiveJieQi} 阴阳遁不匹配`);
  const currIdx = JIE_QI_ORDER.indexOf(ju.effectiveJieQi);
  if (prevTermIdx !== -1) {
    const step = (currIdx - prevTermIdx + 24) % 24;
    assert.ok(step === 0 || step === 1, `${sample.toISOString()} 生效节气出现倒退或跳变: ${JIE_QI_ORDER[prevTermIdx]} -> ${ju.effectiveJieQi}`);
  }
  prevTermIdx = currIdx;
}

// 天芮星与坤二宫/中五宫双干寄宫回归：天盘八宫必须完整覆盖九仪三奇
const ruiPan = getPaiPan(new Date('2025-01-10T10:00:00+08:00'), 'chaibu');
const outerPalaceIds = [1, 2, 3, 4, 6, 7, 8, 9];
const ruiPalaceId = outerPalaceIds.find((id) => ruiPan.tianPan[id] === '天芮/天禽');
assert.ok(ruiPalaceId, '九宫外八宫必须存在天芮/天禽星');
assert.equal(ruiPan.tianPanStems[ruiPalaceId], ruiPan.diPan[2], '天芮落宫主天盘干应为坤二宫地盘干');
assert.equal(ruiPan.tianPanCarryStems[ruiPalaceId], ruiPan.diPan[5], '天芮落宫寄天盘干应为中五宫地盘干');
const allSkyStems = new Set([
  ...outerPalaceIds.map((id) => ruiPan.tianPanStems[id]),
  ...Object.values(ruiPan.tianPanCarryStems)
]);
assert.equal(allSkyStems.size, 9, '天盘八宫（含寄干）必须完整覆盖三奇六仪全部 9 干');
for (const stem of ['戊', '己', '庚', '辛', '壬', '癸', '丁', '丙', '乙']) {
  assert.ok(allSkyStems.has(stem), `天盘缺失 ${stem}`);
}

// 晚子时跨旬日空亡回归：2025-06-03 23:30 日柱已换为甲辰，日空亡应为寅卯
const lateZiPan = getPaiPan(new Date('2025-06-03T23:30:00+08:00'), 'chaibu');
assert.equal(lateZiPan.dayGanZhi, '甲辰', '晚子时日柱应换为甲辰');
assert.equal(lateZiPan.dayXunKong, '寅卯', '晚子时甲辰日空亡应为寅卯而非前日辰巳');

// 值使门落中五宫时，暗干应从中五宫起飞而非坤二宫
const centerZhiShiPan = getPaiPan(new Date('2025-01-10T06:30:00+08:00'), 'chaibu');
assert.equal(centerZhiShiPan.zhiShiPalace, '中', '2025-01-10 06:30 值使死门原始落宫应为中宫');
assert.equal(centerZhiShiPan.anGan[5], '丁', '值使门落中五宫时，时干丁应落在中 5 宫');

const pan = getPaiPan(new Date('2026-03-05T12:00:00+08:00'), 'chaibu');
assert.equal(pan.zhiFuStar, '天任', '值符星应为天任');
assert.equal(pan.zhiShiGate, '生门', '值使门应为生门');
assert.equal(pan.tianPan[3], '天任', '震三宫九星应为天任');
assert.equal(pan.renPan[3], '生门', '震三宫八门应为生门');
assert.equal(pan.shenPan[3], '值符', '震三宫八神应为值符');
assert.equal(pan.tianPanStems[3], '癸', '震三宫天盘干应为癸');
assert.equal(pan.anGan[3], '戊', '震三宫暗干应为戊');

console.log('[Qimen][Test] 拆补法与置润法回归测试通过');
