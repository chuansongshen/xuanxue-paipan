export type LiuYaoManualValue = 6 | 7 | 8 | 9;

export interface LiuYaoFuShen {
  relation: string;
  stem: string;
  branch: string;
  wuxing: string;
}

export interface LiuYaoFuShenItem extends LiuYaoFuShen {
  position: number;
}

export interface LiuYaoLine {
  position: number;
  yinYang: 0 | 1;
  stem: string;
  branch: string;
  wuxing: string;
  relation: string;
  sixGod: string;
  isShi: boolean;
  isYing: boolean;
  fuShen: LiuYaoFuShen | null;
  yaoCi: string;
}

export interface LiuYaoHexagram {
  name: string;
  upIdx: number;
  downIdx: number;
  palace: string;
  palaceElement: string;
  relationPalaceElement: string;
  guaType: string;
  shiYao: number;
  yingYao: number;
  missingRelations: string[];
  fuShenList: LiuYaoFuShenItem[];
  lines: Array<0 | 1>;
  yaoData: LiuYaoLine[];
  yaoCi: string[];
}

export interface LiuYaoPaiPanResult {
  dateStr: string;
  lunarStr: string;
  ganZhi: {
    year: string;
    month: string;
    day: string;
    hour: string;
  };
  benGua: LiuYaoHexagram;
  bianGua: LiuYaoHexagram | null;
  movingYao: number;
  movingYaos: number[];
  shenSha: Record<string, string>;
  birthYear: number;
  benMing: string;
  xingNian: string;
  dayXunKong: string;
  hourXunKong: string;
  isManual: boolean;
  error?: undefined;
}

export interface LiuYaoErrorResult {
  error: string;
}

export function getLiuYaoPaiPan(
  date: Date,
  birthYear?: number,
  manualYao?: LiuYaoManualValue[] | null,
  gender?: '男' | '女' | string
): LiuYaoPaiPanResult | LiuYaoErrorResult;
