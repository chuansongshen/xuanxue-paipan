export type QimenMethod = 'chaibu' | 'zhirun';

export interface QimenJuResult {
  method: QimenMethod;
  jieQi: string;
  effectiveJieQi: string;
  yuanIndex: number;
  yuan: string;
  juNum: number;
  type: string;
  isYang: boolean;
  isZhiRun: boolean;
  rule: string;
  error?: undefined;
}

export interface QimenErrorResult {
  error: string;
}

export type QimenPalaceMap = Record<number, string>;

export interface QimenPaiPanResult extends QimenJuResult {
  yearGanZhi: string;
  monthGanZhi: string;
  dayGanZhi: string;
  hourGanZhi: string;
  dayXunKong: string;
  hourXunKong: string;
  maXing: string;
  maXingPalace: number;
  kongWangPalaces: number[];
  anGan: QimenPalaceMap;
  xun: string;
  zhiFuStar: string;
  zhiShiGate: string;
  zhiFuPalace: string;
  zhiShiPalace: string;
  diPan: QimenPalaceMap;
  diPanCarryStems: QimenPalaceMap;
  tianPan: QimenPalaceMap;
  renPan: QimenPalaceMap;
  shenPan: QimenPalaceMap;
  tianPanStems: QimenPalaceMap;
  tianPanCarryStems: QimenPalaceMap;
}

export function calculateJu(date: Date, method?: QimenMethod): QimenJuResult | QimenErrorResult;
export function getPaiPan(date: Date, method?: QimenMethod): QimenPaiPanResult | QimenErrorResult;
