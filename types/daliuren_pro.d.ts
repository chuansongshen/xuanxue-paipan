import type { Dayjs } from 'dayjs';

export const MAX_DALIUREN_PRO_BATCH_DAYS: number;

export interface DaLiuRenProRow {
  key: string;
  date: string;
  year: string;
  month: string;
  day: string;
  chu: string;
  chuSeat: string;
  zhong: string;
  zhongSeat: string;
  mo: string;
  moSeat: string;
  hasError: boolean;
}

export function getTransmissionSeatBranch(
  transmissionBranch: string,
  tianPan: string[]
): string;

export function buildDaLiuRenProRows(
  dateRange: [Dayjs, Dayjs],
  timePoint: Dayjs,
  birthYear?: number,
  gender?: '男' | '女' | string
): DaLiuRenProRow[];
