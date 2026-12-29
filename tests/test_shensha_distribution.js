import assert from 'node:assert/strict';
import { getDaLiuRenPaiPan } from '../src/daliuren.js';
import { ZHI_ZHI_DATA } from '../src/zhizhi_data.js';

console.log('[DaLiuRen][ShenSha][Test] 开始神煞与直指全量回归测试');

// 1. 神煞查表 5 处错录回归验证
// 2024-12-27 10:00: 甲辰年 丙子月 乙丑日（丑日六害=午；乙日游都=子、鲁都=午；辰年丧门=午、吊客=寅、将军=子；子月信神=未）
const chouDayPan = getDaLiuRenPaiPan(new Date('2024-12-27T10:00:00+08:00'), 1999, '男');
assert.equal(chouDayPan.error, undefined, '大六壬排盘不应出错');
assert.equal(chouDayPan.ganZhi.year, '甲辰', '年柱应为甲辰');
assert.equal(chouDayPan.ganZhi.month, '丙子', '月柱应为丙子');
assert.equal(chouDayPan.ganZhi.day, '乙丑', '日柱应为乙丑');
assert.equal(chouDayPan.shenSha.zhiSha['六害'].zhi, '午', '丑日六害应为午（丑午相害）');
assert.equal(chouDayPan.shenSha.riSha['游都'].zhi, '子', '乙日游都应为子');
assert.equal(chouDayPan.shenSha.riSha['鲁都'].zhi, '午', '乙日鲁都应为游都对冲（午）');
assert.equal(chouDayPan.shenSha.nianSha['丧门'].zhi, '午', '辰年丧门应为岁前二辰（午）');
assert.equal(chouDayPan.shenSha.nianSha['吊客'].zhi, '寅', '辰年吊客应为岁后二辰（寅）');
assert.equal(chouDayPan.shenSha.nianSha['将军'].zhi, '子', '辰年大将军应按年支取子（而非子月取酉）');
assert.equal(chouDayPan.shenSha.yueSha['信神'].zhi, '未', '十一月（子月）信神应为未（正月起酉顺行十二辰）');

// 2. 十二宫神煞分布完整性回归：空亡（双支）、丁马/天转/地转（干支）、岁德/岁德合/五合/天德（天干寄宫）均不得被静默丢弃
const dist = chouDayPan.shenShaDistribution;
assert.ok(dist, '应存在十二宫神煞分布');
const branches = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥'];
assert.deepEqual(Object.keys(dist), branches, '十二宫神煞分布应包含全部十二地支');

// 乙丑日（甲子旬）空亡戌亥，应同时落入戌、亥两宫
assert.ok(dist['戌'].includes('空亡'), '空亡戌应落入戌宫');
assert.ok(dist['亥'].includes('空亡'), '空亡亥应落入亥宫');
// 甲子旬丁马为丁卯，应落入卯宫
assert.ok(dist['卯'].includes('丁马'), '丁马丁卯应落入卯宫');
// 冬季（子月）天转壬子、地转丙子，应落入子宫
assert.ok(dist['子'].includes('天转'), '天转壬子应落入子宫');
assert.ok(dist['子'].includes('地转'), '地转丙子应落入子宫');
// 甲年岁德为甲（寄寅）、岁德合为己（寄未）；乙日五合为庚（寄申）
assert.ok(dist['寅'].includes('岁德'), '岁德甲应按十干寄宫落入寅宫');
assert.ok(dist['未'].includes('岁德合'), '岁德合己应按十干寄宫落入未宫');
assert.ok(dist['申'].includes('五合'), '五合庚应按十干寄宫落入申宫');

// 寅月（2025-02-10 10:00）天德为丁（寄未），验证天干类天德不丢弃
const yinMonthPan = getDaLiuRenPaiPan(new Date('2025-02-10T10:00:00+08:00'), 1999, '男');
assert.equal(yinMonthPan.shenSha.yueSha['天德'].zhi, '丁', '寅月天德应为丁');
assert.ok(yinMonthPan.shenShaDistribution['未'].includes('天德'), '寅月天德丁应按寄宫落入未宫');
assert.equal(yinMonthPan.shenSha.yueSha['信神'].zhi, '酉', '正月（寅月）信神应为酉');

// 3. 全量扫描 720 条《大六壬直指》数据：60 甲子每日柱标题严格一致，12 干上无重复无缺失
const GAN = ['甲', '乙', '丙', '丁', '戊', '己', '庚', '辛', '壬', '癸'];
for (let d = 0; d < 60; d += 1) {
  const expectedDay = GAN[d % 10] + branches[d % 12];
  const base = d * 12 + 1;
  const ganShangSet = new Set();
  for (let i = 0; i < 12; i += 1) {
    const idx = base + i;
    const text = ZHI_ZHI_DATA[idx] || '';
    const firstLine = text.split('\n')[0];
    const dayMatch = firstLine.match(/^(.{2})日/);
    const gsMatch = firstLine.match(/干上(.)/);
    assert.ok(dayMatch, `直指索引 ${idx} 首行缺少日柱标题: ${firstLine}`);
    assert.equal(dayMatch[1], expectedDay, `直指索引 ${idx} 标题日柱应为 ${expectedDay}，实际为 ${dayMatch[1]}`);
    assert.ok(gsMatch, `直指索引 ${idx} 首行缺少干上标注: ${firstLine}`);
    ganShangSet.add(gsMatch[1]);
  }
  assert.equal(ganShangSet.size, 12, `${expectedDay}日直指应完整覆盖 12 干上`);
}

// 4. 边界错误处理：无效时间返回明确 error，不崩溃
const invalidPan = getDaLiuRenPaiPan(new Date('invalid'), 1999, '男');
assert.ok(invalidPan.error, '无效时间应返回 error 字段');

console.log('[DaLiuRen][ShenSha][Test] 神煞与直指全量回归测试通过');
