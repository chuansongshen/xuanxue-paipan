import assert from 'node:assert/strict';
import { getBaZiPaiPan } from '../src/bazi.js';

console.log('[BaZi][ShenSha][Test] 开始神煞回归测试');

const tianDeSample = getBaZiPaiPan(new Date('2020-12-15T10:00:00+08:00'), 2020, '男');
assert.equal(tianDeSample.月柱.干支, '戊子', '天德样本月柱应为戊子');
assert.equal(tianDeSample.日柱.干支, '壬辰', '天德样本日柱应为壬辰');
assert.equal(tianDeSample.时柱.干支, '乙巳', '天德样本时柱应为乙巳');
assert.ok(
  tianDeSample.时柱.神煞.includes('天德贵人'),
  '子月见巳应命中天德贵人'
);
assert.ok(
  !tianDeSample.日柱.神煞.includes('天德贵人'),
  '子月不应仅因见壬而误判天德贵人'
);

const kuiGangSample = getBaZiPaiPan(new Date('2000-02-10T00:00:00+08:00'), 2000, '男');
assert.equal(kuiGangSample.日柱.干支, '戊戌', '魁罡样本日柱应为戊戌');
assert.ok(kuiGangSample.日柱.神煞.includes('魁罡'), '戊戌日柱应命中魁罡');

const wenChangByYearGanSample = getBaZiPaiPan(new Date('2004-02-08T00:00:00+08:00'), 2004, '男');
assert.equal(wenChangByYearGanSample.年柱.干支, '甲申', '文昌样本年柱应为甲申');
assert.equal(wenChangByYearGanSample.日柱.干支, '丁巳', '文昌样本日柱应为丁巳');
assert.ok(
  wenChangByYearGanSample.日柱.神煞.includes('文昌贵人'),
  '甲年见巳时，文昌贵人应支持按年干判定'
);

const xueTangStrictSample = getBaZiPaiPan(new Date('2004-02-26T00:00:00+08:00'), 2004, '男');
assert.equal(xueTangStrictSample.年柱.干支, '甲申', '学堂样本年柱应为甲申');
assert.equal(xueTangStrictSample.日柱.干支, '乙亥', '学堂样本日柱应为乙亥');
assert.ok(
  !xueTangStrictSample.日柱.神煞.includes('学堂'),
  '乙亥不应仅因亥支而误判为甲干学堂'
);

const hasShenSha = (sample, pillarName, shenShaName) => sample[pillarName].神煞.includes(shenShaName);

const deXiuSample = getBaZiPaiPan(new Date('1990-01-01T00:00:00+08:00'), 1990, '男');
assert.equal(deXiuSample.八字, '己巳 丙子 丙寅 戊子', '德秀样本八字应稳定');
assert.ok(hasShenSha(deXiuSample, '年柱', '德秀贵人'), '子月己干应命中德秀贵人');
assert.ok(hasShenSha(deXiuSample, '年柱', '天厨贵人'), '丙日见巳应命中天厨贵人');
assert.ok(hasShenSha(deXiuSample, '日柱', '勾煞'), '巳年男命见寅应命中勾煞');

const jiaoShaSample = getBaZiPaiPan(new Date('1990-01-01T16:00:00+08:00'), 1990, '男');
assert.equal(jiaoShaSample.八字, '己巳 丙子 丙寅 丙申', '绞煞样本八字应稳定');
assert.ok(hasShenSha(jiaoShaSample, '时柱', '绞煞'), '巳年男命见申应命中绞煞');

const yueDeHeSample = getBaZiPaiPan(new Date('1990-01-01T18:00:00+08:00'), 1990, '男');
assert.equal(yueDeHeSample.八字, '己巳 丙子 丙寅 丁酉', '月德合样本八字应稳定');
assert.ok(hasShenSha(yueDeHeSample, '时柱', '月德合'), '子月见丁应命中月德合');

// 三奇贵人须顺次相邻排于年月日或月日时（乙丙丁顺排于月日时）
const sanQiSample = getBaZiPaiPan(new Date('2018-03-15T18:00:00+08:00'), 2018, '男');
assert.equal(sanQiSample.八字, '戊戌 乙卯 丙午 丁酉', '顺排三奇样本八字应稳定');
assert.equal(hasShenSha(sanQiSample, '年柱', '三奇贵人'), false, '非三奇窗口的年柱不应命中三奇贵人');
assert.ok(hasShenSha(sanQiSample, '月柱', '三奇贵人'), '月日时顺排乙丙丁时月柱应命中三奇贵人');
assert.ok(hasShenSha(sanQiSample, '日柱', '三奇贵人'), '月日时顺排乙丙丁时日柱应命中三奇贵人');
assert.ok(hasShenSha(sanQiSample, '时柱', '三奇贵人'), '月日时顺排乙丙丁时时柱应命中三奇贵人');

// 散乱或非顺排的壬癸辛/乙丙丁不应误判为三奇贵人
const scatteredSanQi = getBaZiPaiPan(new Date('1984-01-28T08:00:00+08:00'), 1984, '男');
assert.equal(scatteredSanQi.八字, '癸亥 乙丑 辛酉 壬辰', '散乱天干样本应稳定');
for (const pillar of ['年柱', '月柱', '日柱', '时柱']) {
  assert.equal(hasShenSha(scatteredSanQi, pillar, '三奇贵人'), false, `天干癸乙辛壬不顺排不相邻，${pillar}不应误判三奇贵人`);
}
const scrambledSanQi = getBaZiPaiPan(new Date('1990-01-02T10:00:00+08:00'), 1990, '男');
assert.equal(scrambledSanQi.八字, '己巳 丙子 丁卯 乙巳', '乱序乙丙丁样本应稳定');
for (const pillar of ['年柱', '月柱', '日柱', '时柱']) {
  assert.equal(hasShenSha(scrambledSanQi, pillar, '三奇贵人'), false, `丙丁乙非顺排，${pillar}不应误判三奇贵人`);
}

// 日柱专属神煞（魁罡/十恶大败/天赦/阴差阳错）在伏吟柱上不得扩散
const fuYinDaySha = getBaZiPaiPan(new Date('1987-09-28T08:00:00+08:00'), 1987, '男');
assert.equal(fuYinDaySha.八字, '丁卯 己酉 庚辰 庚辰', '伏吟柱样本应稳定');
assert.ok(hasShenSha(fuYinDaySha, '日柱', '魁罡'), '庚辰日柱应命中魁罡');
assert.ok(hasShenSha(fuYinDaySha, '日柱', '十恶大败'), '庚辰日柱应命中十恶大败');
assert.equal(hasShenSha(fuYinDaySha, '时柱', '魁罡'), false, '伏吟时柱庚辰不应误标魁罡');
assert.equal(hasShenSha(fuYinDaySha, '时柱', '十恶大败'), false, '伏吟时柱庚辰不应误标十恶大败');

const ciGuanSample = getBaZiPaiPan(new Date('1990-01-03T10:00:00+08:00'), 1990, '男');
assert.equal(ciGuanSample.八字, '己巳 丙子 戊辰 丁巳', '词馆样本八字应稳定');
assert.ok(hasShenSha(ciGuanSample, '时柱', '词馆'), '戊日见丁巳应命中词馆');

const jinShenSample = getBaZiPaiPan(new Date('1990-01-04T00:00:00+08:00'), 1990, '男');
assert.equal(jinShenSample.八字, '己巳 丙子 己巳 甲子', '金神样本八字应稳定');
assert.ok(hasShenSha(jinShenSample, '日柱', '金神'), '己巳日柱应命中金神');

const luoWangSample = getBaZiPaiPan(new Date('1990-01-01T08:00:00+08:00'), 1990, '男');
assert.equal(luoWangSample.八字, '己巳 丙子 丙寅 壬辰', '地网样本八字应稳定');
assert.ok(hasShenSha(luoWangSample, '年柱', '地网'), '辰巳齐见时巳支应命中地网');
assert.ok(hasShenSha(luoWangSample, '时柱', '地网'), '辰巳齐见时辰支应命中地网');

const yuanChenSample = getBaZiPaiPan(new Date('1990-01-01T20:00:00+08:00'), 1990, '男');
assert.equal(yuanChenSample.八字, '己巳 丙子 丙寅 戊戌', '元辰样本八字应稳定');
assert.ok(hasShenSha(yuanChenSample, '时柱', '元辰'), '巳年男命见戌应命中元辰');

const tianLuoSample = getBaZiPaiPan(new Date('1990-01-09T22:00:00+08:00'), 1990, '男');
assert.equal(tianLuoSample.八字, '己巳 丁丑 甲戌 乙亥', '天罗样本八字应稳定');
assert.ok(hasShenSha(tianLuoSample, '日柱', '天罗'), '戌亥齐见时戌支应命中天罗');
assert.ok(hasShenSha(tianLuoSample, '时柱', '天罗'), '戌亥齐见时亥支应命中天罗');

const yinChaYangCuoSample = getBaZiPaiPan(new Date('1990-01-11T00:00:00+08:00'), 1990, '男');
assert.equal(yinChaYangCuoSample.八字, '己巳 丁丑 丙子 戊子', '阴差阳错样本八字应稳定');
assert.ok(hasShenSha(yinChaYangCuoSample, '日柱', '阴差阳错'), '丙子日柱应命中阴差阳错');

const tianSheSample = getBaZiPaiPan(new Date('1990-03-14T00:00:00+08:00'), 1990, '男');
assert.equal(tianSheSample.八字, '庚午 己卯 戊寅 壬子', '天赦样本八字应稳定');
assert.ok(hasShenSha(tianSheSample, '日柱', '天赦'), '卯月戊寅日应命中天赦');

console.log('[BaZi][ShenSha][Test] 神煞回归测试通过');
