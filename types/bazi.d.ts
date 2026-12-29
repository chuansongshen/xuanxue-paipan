export interface BaZiHiddenStemInfo {
  天干: string;
  十神: string;
}

export interface BaZiPillar {
  干支: string;
  天干: {
    天干: string;
    五行: string;
    阴阳: string;
    十神: string;
  };
  地支: {
    地支: string;
    五行: string;
    阴阳: string;
    藏干: Record<string, BaZiHiddenStemInfo>;
  };
  纳音: string;
  旬: string;
  空亡: string;
  星运: string;
  自坐: string;
  神煞: string[];
}

export interface BaZiDaYunStep {
  干支: string;
  开始年份: number;
  结束年份: number;
  开始日期: string;
  结束日期: string;
  天干十神: string;
  地支藏干: string[];
  地支十神: string[];
  开始年龄: number;
  结束年龄: number;
}

export interface BaZiDaYunInfo {
  起运年龄: number;
  起运月数: number;
  起运天数: number;
  起运公历: string;
  起运描述: string;
  首运年龄: number;
  大运: BaZiDaYunStep[];
}

export interface BaZiPaiPanResult {
  性别: '男' | '女' | string;
  阳历: string;
  农历: string;
  八字: string;
  生肖: string;
  日主: string;
  年柱: BaZiPillar;
  月柱: BaZiPillar;
  日柱: BaZiPillar;
  时柱: BaZiPillar;
  胎元: string;
  胎息: string;
  命宫: string;
  身宫: string;
  大运: BaZiDaYunInfo;
  刑冲合会: string[];
  dateStr: string;
  birthYear: number;
  error?: undefined;
}

export interface BaZiErrorResult {
  error: string;
  性别: '男' | '女' | string;
  dateStr: string;
}

export function getBaZiPaiPan(
  date: Date,
  birthYear?: number,
  gender?: '男' | '女' | string
): BaZiPaiPanResult | BaZiErrorResult;
