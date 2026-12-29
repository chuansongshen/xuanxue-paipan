import type { ZiWeiBirthDateInfo } from './ziwei.js';

export interface ZiWeiLunarMeta {
  lunarTimeText: string;
  seasonalFourPillars: string;
  normalFourPillars: string;
  childYearDouJun: string;
}

export function resolveZiWeiBirthClockDate(
  birthDateInfo: ZiWeiBirthDateInfo | null | undefined
): Date | null;

export function buildZiWeiLunarMeta(
  birthDate: Date | null | undefined,
  chineseDate?: string
): ZiWeiLunarMeta;
