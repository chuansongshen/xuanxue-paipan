import assert from 'node:assert/strict';
import { getLiuYaoPaiPan } from '../src/liuyao.js';

console.log('[LiuYao][Test] 开始回归测试');

// 1. 农历闰月正时起卦回归（此前因 lunar.getMonth() 返回负数导致崩溃或算错）
const leap2020Midnight = getLiuYaoPaiPan(new Date('2020-05-23T00:30:00+08:00'), 2000);
assert.equal(leap2020Midnight.error, undefined, '2020 闰四月初一子时不应崩溃');
assert.ok(leap2020Midnight.benGua?.name, '2020 闰四月初一子时应排出有效本卦');
assert.ok(leap2020Midnight.movingYao >= 1 && leap2020Midnight.movingYao <= 6, '动爻应在 1-6 之间');

const leap2020Day = getLiuYaoPaiPan(new Date('2020-05-23T10:00:00+08:00'), 2000);
assert.equal(leap2020Day.error, undefined, '2020 闰四月初一巳时不应崩溃');
assert.ok(leap2020Day.benGua?.name, '2020 闰四月初一巳时应排出有效本卦');

const leap2025 = getLiuYaoPaiPan(new Date('2025-07-25T10:00:00+08:00'), 2000);
assert.equal(leap2025.error, undefined, '2025 闰六月初一不应崩溃');
// 乙巳年(6) + 6月 + 1日 = 13 -> 13 % 8 = 5 (上卦索引 4 = 巽)
// 13 + 巳时(6) = 19 -> 19 % 8 = 3 (下卦索引 2 = 离), 19 % 6 = 1 (初爻动)
assert.equal(leap2025.benGua.name, '风火家人', '2025 闰六月初一巳时应为风火家人');
assert.equal(leap2025.movingYao, 1, '2025 闰六月初一巳时动爻应为初爻');

// 2. 边界错误处理：无效时间与非法手动爻象返回明确 error，不崩溃
const invalidDateRes = getLiuYaoPaiPan(new Date('invalid'), 2000);
assert.ok(invalidDateRes.error, '无效时间应返回 error 字段');

const invalidManualRes = getLiuYaoPaiPan(new Date('2025-06-03T10:00:00+08:00'), 2000, [1, 2, 3, 4, 5, 6]);
assert.ok(invalidManualRes.error, '非法 manualYao 应返回 error 字段');

// 3. 晚子时与交节当天四柱/神煞/空亡/六神口径统一回归
const lateZi = getLiuYaoPaiPan(new Date('2025-06-03T23:30:00+08:00'), 2000);
assert.equal(lateZi.ganZhi.day, '甲辰', '晚子时日柱应为甲辰');
assert.equal(lateZi.shenSha['禄神'], '寅', '甲辰日禄神应为寅');
assert.equal(lateZi.dayXunKong, '寅卯', '甲辰日空亡应为寅卯');
assert.equal(lateZi.benGua.yaoData[0].sixGod, '青龙', '甲日初爻六神应起青龙');
assert.equal(lateZi.shenSha['谋星'], '戌', '辰日谋星应为戌（申子辰→戌）');

const beforeLiChun = getLiuYaoPaiPan(new Date('2025-02-03T10:00:00+08:00'), 2000);
assert.equal(beforeLiChun.ganZhi.month, '丁丑', '立春前月柱应为丁丑');
assert.equal(beforeLiChun.shenSha['天医'], '子', '丑月天医应为子');
assert.equal(beforeLiChun.shenSha['天喜'], '未', '冬月（丑月）天喜应为未');

// 4. 谋星四组三合墓库对冲全量核验
const mouXingCases = [
  ['2025-06-03T23:30:00+08:00', '辰', '戌'],
  ['2025-06-06T10:00:00+08:00', '午', '辰'],
  ['2025-06-09T10:00:00+08:00', '酉', '未'],
  ['2025-06-03T10:00:00+08:00', '卯', '丑']
];
for (const [iso, expectedZhi, expectedMou] of mouXingCases) {
  const res = getLiuYaoPaiPan(new Date(iso), 2000);
  assert.equal(res.ganZhi.day[1], expectedZhi, `${iso} 日支核对`);
  assert.equal(res.shenSha['谋星'], expectedMou, `${expectedZhi}日谋星应为 ${expectedMou}`);
}

// 5. 八宫、世应、六亲（含变卦依本卦宫）、六神、伏神全量验证
// 天地否（上乾下坤：下[0,0,0] 上[1,1,1]），手动设为初爻老阴(6)动 -> 变天雷无妄（上乾下震）
// 天地否属乾宫（金）三世卦（世3应6），缺子孙（水）与妻财（木），应从乾为天纯卦初爻子水、二爻寅木取伏神
const fouResult = getLiuYaoPaiPan(
  new Date('2025-06-03T23:30:00+08:00'),
  2000,
  [6, 8, 8, 7, 7, 7],
  '男'
);
assert.equal(fouResult.benGua.name, '天地否', '本卦应为天地否');
assert.equal(fouResult.benGua.palace, '乾宫', '天地否应属乾宫');
assert.equal(fouResult.benGua.palaceElement, '金', '乾宫五行应为金');
assert.equal(fouResult.benGua.guaType, '三世', '天地否应为三世卦');
assert.equal(fouResult.benGua.shiYao, 3, '天地否世爻应在三爻');
assert.equal(fouResult.benGua.yingYao, 6, '天地否应爻应在上爻');
assert.equal(fouResult.benGua.yaoData[2].isShi, true, '三爻应标记为世爻');
assert.equal(fouResult.benGua.yaoData[5].isYing, true, '六爻应标记为应爻');
assert.deepEqual(
  fouResult.benGua.yaoData.map((y) => y.relation),
  ['父母', '官鬼', '妻财', '官鬼', '兄弟', '父母'],
  '天地否（乾宫金）六亲应为：未土父母、巳火官鬼、卯木妻财、午火官鬼、申金兄弟、戌土父母'
);
// 天地否仅缺子孙（水），伏神在初爻甲子水（子孙）
assert.deepEqual(fouResult.benGua.missingRelations, ['子孙'], '天地否应仅缺子孙');
assert.deepEqual(
  fouResult.benGua.yaoData[0].fuShen,
  { relation: '子孙', stem: '甲', branch: '子', wuxing: '水' },
  '天地否初爻应伏甲子水子孙'
);
assert.deepEqual(
  fouResult.benGua.yaoData.map((y) => y.sixGod),
  ['青龙', '朱雀', '勾陈', '腾蛇', '白虎', '玄武'],
  '甲日六神应从初爻至上爻顺排青龙至玄武'
);

// 验证变卦天雷无妄（自身属巽宫木）的六亲必须仍按本卦乾宫（金）计算！
// 天雷无妄初爻庚子水 -> 乾宫金生水为「子孙」（若误按巽宫木则是水生木「父母」！）
assert.equal(fouResult.bianGua.name, '天雷无妄', '变卦应为天雷无妄');
assert.equal(fouResult.bianGua.palace, '巽宫', '天雷无妄本宫为巽宫');
assert.equal(fouResult.bianGua.relationPalaceElement, '金', '变卦六亲基准五行必须沿用本卦乾宫金');
assert.equal(fouResult.bianGua.yaoData[0].branch, '子', '天雷无妄初爻地支应为子');
assert.equal(fouResult.bianGua.yaoData[0].relation, '子孙', '变卦初爻子水必须依本卦乾宫金论为子孙');

// 6. 多动爻与静卦测试
const multiMoving = getLiuYaoPaiPan(new Date('2025-06-03T10:00:00+08:00'), 2000, [9, 6, 9, 6, 9, 6], '女');
assert.equal(multiMoving.movingYaos.length, 6, '全动卦应记录 6 个动爻');
assert.equal(multiMoving.benGua.name, '水火既济');
assert.equal(multiMoving.bianGua.name, '火水未济');

const staticGua = getLiuYaoPaiPan(new Date('2025-06-03T10:00:00+08:00'), 2000, [7, 7, 7, 7, 7, 7], '男');
assert.equal(staticGua.movingYao, 0, '静卦 movingYao 应为 0');
assert.deepEqual(staticGua.movingYaos, [], '静卦 movingYaos 应为空数组');
assert.equal(staticGua.bianGua, null, '静卦不应有变卦');

// 7. 64 卦全量校验：每卦均有八宫归属、世应相隔三位、六亲完整且缺失六亲必有伏神对应
const palaceCount = new Map();
for (let bits = 0; bits < 64; bits += 1) {
  const yaoArr = Array.from({ length: 6 }, (_, i) => ((bits >> i) & 1 ? 7 : 8));
  const res = getLiuYaoPaiPan(new Date('2025-06-03T10:00:00+08:00'), 2000, yaoArr, '男');
  assert.equal(res.error, undefined, `64卦编码 ${bits} 不应排盘失败`);
  const g = res.benGua;
  assert.ok(g.palace && g.palaceElement, `卦 ${g.name} 应有卦宫与五行`);
  assert.equal(Math.abs(g.shiYao - g.yingYao), 3, `卦 ${g.name} 世应应相隔三位`);
  assert.equal(g.yaoData.every((y) => Boolean(y.relation) && Boolean(y.sixGod)), true, `卦 ${g.name} 六亲六神应齐全`);
  const fuRelSet = new Set(g.fuShenList.map((f) => f.relation));
  for (const miss of g.missingRelations) {
    assert.ok(fuRelSet.has(miss), `卦 ${g.name} 缺失六亲 ${miss} 应在伏神中出现`);
  }
  palaceCount.set(g.palace, (palaceCount.get(g.palace) || 0) + 1);
}
assert.equal(palaceCount.size, 8, '64 卦应恰好归属八宫');
for (const [palace, count] of palaceCount.entries()) {
  assert.equal(count, 8, `${palace} 应恰好包含 8 卦`);
}

console.log('[LiuYao][Test] 所有回归测试通过');
