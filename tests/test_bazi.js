import assert from 'node:assert/strict';
import { getBaZiPaiPan } from '../src/bazi.js';

console.log('[BaZi][Test] 开始基础回归测试');

const beforeLiChun = getBaZiPaiPan(new Date('2021-02-03T22:58:00+08:00'), 2021, '男');
const afterLiChun = getBaZiPaiPan(new Date('2021-02-03T22:58:58+08:00'), 2021, '男');

assert.equal(beforeLiChun.error, undefined, '立春前样本不应排盘失败');
assert.equal(afterLiChun.error, undefined, '立春后样本不应排盘失败');
assert.equal(beforeLiChun.年柱.干支, '庚子', '立春前年柱应保持上一年');
assert.equal(beforeLiChun.生肖, '鼠', '立春前生肖应与年柱口径一致');
assert.equal(afterLiChun.年柱.干支, '辛丑', '立春后年柱应切换为辛丑');
assert.equal(afterLiChun.生肖, '牛', '立春后生肖应与年柱口径一致');

const preciseYun = getBaZiPaiPan(new Date('2024-07-15T12:00:00+08:00'), 2024, '男');
const firstDaYun = preciseYun.大运.大运[0];

assert.equal(preciseYun.error, undefined, '起运样本不应排盘失败');
assert.equal(preciseYun.大运.起运年龄, 7, '起运周岁年数应保留实际相差年数');
assert.equal(preciseYun.大运.起运月数, 7, '起运月数应保留精确结果');
assert.equal(preciseYun.大运.起运天数, 10, '起运天数应保留精确结果');
assert.equal(preciseYun.大运.起运公历, '2032-02-25', '起运公历日期应与底层历法库一致');
assert.equal(preciseYun.大运.起运描述, '7年7个月10天', '起运描述应包含完整年月日');
assert.equal(preciseYun.大运.首运年龄, 9, '首运年龄应与常见大运表口径一致');
assert.equal(firstDaYun.干支, '壬申', '首运干支应正确');
assert.equal(firstDaYun.开始年份, 2032, '首运开始年份应按真实起运日期计算');
assert.equal(firstDaYun.结束年份, 2042, '首运结束年份应按真实结束日期计算');
assert.equal(firstDaYun.开始日期, '2032-02-25', '首运开始日期应精确到日');
assert.equal(firstDaYun.结束日期, '2042-02-24', '首运结束日期应精确到日');
assert.equal(firstDaYun.开始年龄, 9, '首运年龄区间应沿用常见大运表口径');
assert.equal(firstDaYun.结束年龄, 18, '首运年龄区间结束值应正确');
assert.equal(preciseYun.大运.大运.length, 10, '大运应输出完整的 10 步而非 9 步');

// 刑冲合会回归：甲己合土不丢字、标明双柱、区分拱合/半合、补全三刑/自刑/三会/六害/六破
const jiaJiHe = getBaZiPaiPan(new Date('1994-05-15T10:00:00+08:00'), 1994, '男');
assert.equal(jiaJiHe.八字, '甲戌 己巳 辛丑 癸巳');
assert.ok(jiaJiHe.刑冲合会.includes('年柱与月柱天干：甲己合土'), '甲己合应保留“土”并标明双柱');
assert.ok(jiaJiHe.刑冲合会.includes('年柱与日柱地支：戌丑相刑（无恩之刑）'), '应识别戌丑相刑');
assert.ok(jiaJiHe.刑冲合会.includes('地支拱合：巳丑拱酉金'), '缺中神酉时应标为拱合而非三字半合');

const gongHe = getBaZiPaiPan(new Date('1985-03-10T08:00:00+08:00'), 1985, '男');
assert.equal(gongHe.八字, '乙丑 己卯 戊申 丙辰');
assert.ok(gongHe.刑冲合会.includes('地支拱合：申辰拱子水'), '申辰缺子应标为地支拱合：申辰拱子水');
assert.equal(
  gongHe.刑冲合会.some((item) => item.includes('申子辰')),
  false,
  '无子水时不应误标为申子辰半合'
);
assert.ok(gongHe.刑冲合会.includes('月柱与时柱地支：卯辰相害'), '应识别卯辰六害');
assert.ok(gongHe.刑冲合会.includes('年柱与时柱地支：丑辰相破'), '应识别丑辰六破');

const fuYinZiXing = getBaZiPaiPan(new Date('1987-09-28T08:00:00+08:00'), 1987, '男');
assert.equal(fuYinZiXing.八字, '丁卯 己酉 庚辰 庚辰');
assert.ok(fuYinZiXing.刑冲合会.includes('日柱与时柱地支：辰辰自刑'), '应识别辰辰自刑');

const sanXing = getBaZiPaiPan(new Date('1986-05-15T16:00:00+08:00'), 1986, '男');
assert.equal(sanXing.八字, '丙寅 癸巳 己未 壬申');
assert.ok(sanXing.刑冲合会.includes('地支三刑：寅巳申三刑（恃势之刑）'), '应识别寅巳申三刑');

const sanHui = getBaZiPaiPan(new Date('1986-03-15T08:00:00+08:00'), 1986, '男');
assert.equal(sanHui.八字, '丙寅 辛卯 戊午 丙辰');
assert.ok(sanHui.刑冲合会.includes('地支三会：寅卯辰会木'), '应识别寅卯辰三会木局');
assert.ok(sanHui.刑冲合会.includes('地支生地半合：寅午半合火'), '应识别寅午生地半合火');

console.log('[BaZi][Test] 基础回归测试通过');
