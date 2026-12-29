export interface DaLiuRenGanZhi {
  year: string;
  month: string;
  day: string;
  hour: string;
}

export interface DaLiuRenKeItem {
  gan: string;
  zhi: string;
}

export interface DaLiuRenSiKe {
  first: DaLiuRenKeItem;
  second: DaLiuRenKeItem;
  third: DaLiuRenKeItem;
  fourth: DaLiuRenKeItem;
}

export interface DaLiuRenChuanItem {
  gan: string;
  zhi: string;
  relation?: string;
}

export interface DaLiuRenPaiPanResult {
  dateStr: string;
  ganZhi: DaLiuRenGanZhi;
  yueJiang: string;
  kongWang: string;
  tianPan: string[];
  siKe: DaLiuRenSiKe;
  sanChuan: DaLiuRenChuanItem[];
  tianJiang: Record<string, string>;
  shenSha: Record<string, unknown>;
  shenShaText: string;
  shenShaDistribution: Record<string, string[]>;
  zhiZhi: string;
  birthYear: number;
  birthYearGanZhi: string;
  gender: '男' | '女' | string;
  xingNian: string;
  error?: undefined;
}

export interface DaLiuRenErrorResult {
  error: string;
}

export function getDaLiuRenPaiPan(
  date: Date,
  birthYear?: number,
  gender?: '男' | '女' | string
): DaLiuRenPaiPanResult | DaLiuRenErrorResult;
