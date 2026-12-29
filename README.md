# xuanxue-paipan

中国传统术数排盘纯算法库（ESM，支持 Node.js 与现代前端打包工具），无 UI / 框架耦合，可作为独立三方库直接引入使用。

## 包含模块

| 模块 | 子路径导入 | 核心函数 | 能力摘要 |
| :--- | :--- | :--- | :--- |
| **奇门遁甲** | `xuanxue-paipan/qimen` | `getPaiPan`、`calculateJu` | 拆补法 / 置润法定局、地盘/天盘（含天芮寄坤双干）、九星、八门、八神、暗干、旬首、值符值使、马星与空亡 |
| **大六壬** | `xuanxue-paipan/daliuren`<br>`xuanxue-paipan/daliuren/pro` | `getDaLiuRenPaiPan`<br>`buildDaLiuRenProRows`、`getTransmissionSeatBranch` | 天地盘、四课、九宗门三传（含涉害深度）、十二天将、神煞与十二宫分布、《大六壬直指》720 课检索、批量逐日三传计算 |
| **六爻** | `xuanxue-paipan/liuyao` | `getLiuYaoPaiPan` | 正时起卦（含闰月处理）与手动起卦、本卦/变卦、八宫归属、世应、六亲、六神、伏神、纳甲、神煞与完整卦爻辞 |
| **四柱八字** | `xuanxue-paipan/bazi` | `getBaZiPaiPan` | 精确交节四柱、十神、藏干、纳音、长生十二神、神煞、刑冲合会、十步大运、胎元/胎息/命宫/身宫 |
| **紫微斗数** | `xuanxue-paipan/ziwei` | `getZiWeiPaiPan`、`getZiWeiTimeIndex` | 中州派排盘、十二宫星曜与完整辅星亮度表、生年/大限/流年/流月/流日四化、自化、子年斗君、三方四正与运限切换辅助 |

## 安装

```bash
# 从 npm 安装（发布后）
npm install xuanxue-paipan

# 或直接从 GitHub 仓库安装（无需构建步骤）
npm install github:chuansongshen/xuanxue-paipan
```

## 快速开始

### 1. 按需子路径引入（推荐）

由于大六壬《直指》数据（约 1.1 MB）和紫微斗数底层依赖 `iztro` 体积较大，在前端工程中**推荐按子路径按需导入**，避免将未使用的术数模块打入主包：

```js
import { getPaiPan } from 'xuanxue-paipan/qimen';
import { getDaLiuRenPaiPan } from 'xuanxue-paipan/daliuren';
import { getLiuYaoPaiPan } from 'xuanxue-paipan/liuyao';
import { getBaZiPaiPan } from 'xuanxue-paipan/bazi';
import { getZiWeiPaiPan } from 'xuanxue-paipan/ziwei';

const date = new Date('2026-03-21T10:00:00+08:00');

// 奇门遁甲（method: 'chaibu' | 'zhirun'）
const qimen = getPaiPan(date, 'chaibu');

// 大六壬（date, birthYear, gender）
const daliuren = getDaLiuRenPaiPan(date, 1990, '男');

// 六爻（正时起卦；手动起卦传入长度 6 的 6/7/8/9 数组）
const liuyao = getLiuYaoPaiPan(date, 1990, null, '男');

// 四柱八字（birthDate, birthYear, gender）
const bazi = getBaZiPaiPan(new Date('1990-06-15T10:00:00+08:00'), 1990, '男');

// 紫微斗数（birthDate, gender, targetDate, options）
const ziwei = getZiWeiPaiPan(new Date('2000-08-16T03:00:00+08:00'), '男', date);
```

### 2. 统一入口引入

```js
import {
  getQimenPaiPan, // getPaiPan 的语义别名
  getDaLiuRenPaiPan,
  getLiuYaoPaiPan,
  getBaZiPaiPan,
  getZiWeiPaiPan
} from 'xuanxue-paipan';
```

也支持命名空间方式引入：

```js
import { qimen, daliuren, liuyao, bazi, ziwei } from 'xuanxue-paipan';
```

## 全部子路径导出

- `xuanxue-paipan` — 统一入口（全量命名导出与分域命名空间）
- `xuanxue-paipan/qimen` — 奇门遁甲算法（`getPaiPan`, `calculateJu`）
- `xuanxue-paipan/constants` — 奇门遁甲节气/九星/八门/八神常量
- `xuanxue-paipan/daliuren` — 大六壬算法（`getDaLiuRenPaiPan`）
- `xuanxue-paipan/daliuren/pro` — 大六壬批量排盘与坐支反查（`buildDaLiuRenProRows`, `getTransmissionSeatBranch`, `MAX_DALIUREN_PRO_BATCH_DAYS`）
- `xuanxue-paipan/daliuren/zhizhi` — 《大六壬直指》720 课原文数组（`ZHI_ZHI_DATA`）
- `xuanxue-paipan/liuyao` — 六爻算法（`getLiuYaoPaiPan`）
- `xuanxue-paipan/liuyao/data` — 六爻八卦、64 卦名与纳甲五行映射
- `xuanxue-paipan/liuyao/yaoci` — 六十四卦完整爻辞数据（`COMPLETE_YAOCI`）
- `xuanxue-paipan/bazi` — 四柱八字算法（`getBaZiPaiPan`）
- `xuanxue-paipan/ziwei` — 紫微斗数核心排盘（`getZiWeiPaiPan`, `getZiWeiTimeIndex`）
- `xuanxue-paipan/ziwei/brightness` — 紫微辅星/杂曜十二宫亮度表（`resolveZiWeiStarBrightness`）
- `xuanxue-paipan/ziwei/calendar` — 紫微农历/四柱/子年斗君计算（`buildZiWeiLunarMeta`, `resolveZiWeiBirthClockDate`）
- `xuanxue-paipan/ziwei/naming` — 紫微宫位/星曜/分组规范命名
- `xuanxue-paipan/ziwei/copy` — 紫微命盘树形文本生成（`buildZiWeiCopyText`）
- `xuanxue-paipan/ziwei/display` — 紫微星曜/四化/判语结构化展示辅助
- `xuanxue-paipan/ziwei/app` — 紫微大限/流年/流月/流日时间切换与选项构建

## 开发与测试

```bash
npm install
npm run lint   # ESLint 代码检查
npm test       # 运行全部排盘算法与导出回归测试
```

## 开源协议

MIT
