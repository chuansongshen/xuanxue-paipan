import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import * as rootPkg from 'xuanxue-paipan';
import * as qimenPkg from 'xuanxue-paipan/qimen';
import * as constantsPkg from 'xuanxue-paipan/constants';
import * as daliurenPkg from 'xuanxue-paipan/daliuren';
import * as daliurenProPkg from 'xuanxue-paipan/daliuren/pro';
import * as zhizhiPkg from 'xuanxue-paipan/daliuren/zhizhi';
import * as liuyaoPkg from 'xuanxue-paipan/liuyao';
import * as liuyaoDataPkg from 'xuanxue-paipan/liuyao/data';
import * as liuyaoYaociPkg from 'xuanxue-paipan/liuyao/yaoci';
import * as baziPkg from 'xuanxue-paipan/bazi';
import * as ziweiPkg from 'xuanxue-paipan/ziwei';
import * as ziweiAppPkg from 'xuanxue-paipan/ziwei/app';
import * as ziweiBrightnessPkg from 'xuanxue-paipan/ziwei/brightness';
import * as ziweiCalendarPkg from 'xuanxue-paipan/ziwei/calendar';
import * as ziweiCopyPkg from 'xuanxue-paipan/ziwei/copy';
import * as ziweiDisplayPkg from 'xuanxue-paipan/ziwei/display';
import * as ziweiNamingPkg from 'xuanxue-paipan/ziwei/naming';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, '..');
const packageJson = JSON.parse(
  fs.readFileSync(path.join(projectRoot, 'package.json'), 'utf8')
);

console.log('[Exports][Test] 开始验证包导出与类型声明完整性');

// 1. 校验 package.json exports 中所有目标与类型声明文件真实存在
for (const [subpath, target] of Object.entries(packageJson.exports)) {
  if (typeof target === 'string') {
    assert.ok(
      fs.existsSync(path.join(projectRoot, target)),
      `exports["${subpath}"] 目标文件缺失: ${target}`
    );
  } else {
    assert.ok(
      fs.existsSync(path.join(projectRoot, target.default)),
      `exports["${subpath}"].default 缺失: ${target.default}`
    );
    assert.ok(
      fs.existsSync(path.join(projectRoot, target.types)),
      `exports["${subpath}"].types 缺失: ${target.types}`
    );
  }
}

// 2. 校验统一入口与子路径导出引用一致
assert.equal(rootPkg.getPaiPan, qimenPkg.getPaiPan, '奇门 getPaiPan 应与子路径导出一致');
assert.equal(rootPkg.getQimenPaiPan, qimenPkg.getPaiPan, 'getQimenPaiPan 应为 getPaiPan 别名');
assert.equal(rootPkg.calculateJu, qimenPkg.calculateJu, '奇门 calculateJu 应一致');
assert.equal(rootPkg.JIE_QI_JU, constantsPkg.JIE_QI_JU, '奇门常量 JIE_QI_JU 应一致');

assert.equal(rootPkg.getDaLiuRenPaiPan, daliurenPkg.getDaLiuRenPaiPan, '大六壬主入口应一致');
assert.equal(rootPkg.buildDaLiuRenProRows, daliurenProPkg.buildDaLiuRenProRows, '大六壬批量计算入口应一致');
assert.equal(rootPkg.ZHI_ZHI_DATA, zhizhiPkg.ZHI_ZHI_DATA, '大六壬直指数据应一致');

assert.equal(rootPkg.getLiuYaoPaiPan, liuyaoPkg.getLiuYaoPaiPan, '六爻主入口应一致');
assert.equal(rootPkg.TRIGRAMS, liuyaoDataPkg.TRIGRAMS, '六爻基础数据应一致');
assert.equal(rootPkg.COMPLETE_YAOCI, liuyaoYaociPkg.COMPLETE_YAOCI, '六爻爻辞数据应一致');

assert.equal(rootPkg.getBaZiPaiPan, baziPkg.getBaZiPaiPan, '八字主入口应一致');

assert.equal(rootPkg.getZiWeiPaiPan, ziweiPkg.getZiWeiPaiPan, '紫微主入口应一致');
assert.equal(rootPkg.getZiWeiTimeIndex, ziweiPkg.getZiWeiTimeIndex, '紫微时辰索引入口应一致');
assert.equal(rootPkg.shiftZiWeiTargetDateByAge, ziweiAppPkg.shiftZiWeiTargetDateByAge, '紫微年龄切换入口应一致');
assert.equal(rootPkg.resolveZiWeiStarBrightness, ziweiBrightnessPkg.resolveZiWeiStarBrightness, '紫微亮度入口应一致');
assert.equal(rootPkg.buildZiWeiLunarMeta, ziweiCalendarPkg.buildZiWeiLunarMeta, '紫微历法入口应一致');
assert.equal(rootPkg.buildZiWeiCopyText, ziweiCopyPkg.buildZiWeiCopyText, '紫微复制文本入口应一致');
assert.equal(rootPkg.filterZiWeiAutoInsights, ziweiDisplayPkg.filterZiWeiAutoInsights, '紫微展示辅助入口应一致');
assert.equal(rootPkg.getZiWeiPalaceDisplayName, ziweiNamingPkg.getZiWeiPalaceDisplayName, '紫微命名入口应一致');

// 3. 校验命名空间导出
assert.equal(rootPkg.qimen.getPaiPan, qimenPkg.getPaiPan);
assert.equal(rootPkg.daliuren.getDaLiuRenPaiPan, daliurenPkg.getDaLiuRenPaiPan);
assert.equal(rootPkg.daliurenPro.buildDaLiuRenProRows, daliurenProPkg.buildDaLiuRenProRows);
assert.equal(rootPkg.liuyao.getLiuYaoPaiPan, liuyaoPkg.getLiuYaoPaiPan);
assert.equal(rootPkg.bazi.getBaZiPaiPan, baziPkg.getBaZiPaiPan);
assert.equal(rootPkg.ziwei.getZiWeiPaiPan, ziweiPkg.getZiWeiPaiPan);

// 4. 校验五大排盘算法通过包名导入端到端可执行
const fixedDate = new Date('2026-03-21T10:00:00+08:00');
const birthDate = new Date('2000-08-16T03:00:00+08:00');

const qimenResult = qimenPkg.getPaiPan(fixedDate, 'chaibu');
assert.equal(qimenResult.error, undefined, '奇门排盘应成功');
assert.ok(qimenResult.juNum >= 1 && qimenResult.juNum <= 9, '奇门局数应在 1~9');

const daliurenResult = daliurenPkg.getDaLiuRenPaiPan(fixedDate, 1990, '男');
assert.equal(daliurenResult.error, undefined, '大六壬排盘应成功');
assert.equal(daliurenResult.sanChuan.length, 3, '大六壬应输出三传');

const liuyaoResult = liuyaoPkg.getLiuYaoPaiPan(fixedDate, 1990, null, '男');
assert.equal(liuyaoResult.error, undefined, '六爻排盘应成功');
assert.equal(liuyaoResult.benGua.yaoData.length, 6, '六爻本卦应包含六爻');

const baziResult = baziPkg.getBaZiPaiPan(birthDate, 2000, '男');
assert.equal(baziResult.error, undefined, '八字排盘应成功');
assert.equal(baziResult.大运.大运.length, 10, '八字应输出十步大运');

const ziweiResult = ziweiPkg.getZiWeiPaiPan(birthDate, '男', fixedDate);
assert.equal(ziweiResult.palaces.length, 12, '紫微斗数应输出十二宫');

console.log('[Exports][Test] 包导出与端到端冒烟验证通过');
