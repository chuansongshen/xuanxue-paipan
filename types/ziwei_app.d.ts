import type { Dayjs } from 'dayjs';
import type { ZiWeiPaiPanResult } from './ziwei.js';

export type ZiWeiTargetMode = 'birth' | 'now' | 'custom';

export interface ZiWeiQuickSelectionState {
  activeDecadalKey: string;
  activeYearlyKey: string;
  activeMonthlyKey: string;
  activeDailyKey: string;
  isBirthChart: boolean;
}

export interface ZiWeiDecadalOption {
  key: string;
  startAge: number;
  endAge: number;
  palaceName: string;
  periodText: string;
  primaryLabel: string;
  secondaryLabel: string;
  isCurrent: boolean;
}

export interface ZiWeiYearlyOption {
  key: string;
  nominalAge: number;
  solarYear: number;
  primaryLabel: string;
  secondaryLabel: string;
  isCurrent: boolean;
}

export interface ZiWeiMonthlyOption {
  key: string;
  monthValue: number;
  primaryLabel: string;
  secondaryLabel: string;
  isCurrent: boolean;
}

export interface ZiWeiDailyOption {
  key: string;
  dayValue: number;
  primaryLabel: string;
  secondaryLabel: string;
  isCurrent: boolean;
}

export function resolveZiWeiTargetDateTime(
  targetMode: ZiWeiTargetMode,
  customTargetDate: Dayjs,
  nowValue?: Dayjs,
  birthDateValue?: Dayjs
): Dayjs;

export function deriveZiWeiFullSelectionState(
  panData: ZiWeiPaiPanResult | null | undefined,
  targetDate: Dayjs
): ZiWeiQuickSelectionState;

export function getZiWeiQuickSelectionState(
  targetMode: ZiWeiTargetMode,
  selectionState?: Partial<ZiWeiQuickSelectionState>
): ZiWeiQuickSelectionState;

export function buildZiWeiDecadalOptions(
  panData: ZiWeiPaiPanResult | null | undefined
): ZiWeiDecadalOption[];

export function getZiWeiCurrentDecadalOption(
  panData: ZiWeiPaiPanResult | null | undefined
): ZiWeiDecadalOption | null;

export function buildZiWeiYearlyOptions(
  panData: ZiWeiPaiPanResult | null | undefined,
  targetDate: Dayjs
): ZiWeiYearlyOption[];

export function shiftZiWeiTargetDateByAge(
  targetDate: Dayjs,
  currentNominalAge: number,
  nextNominalAge: number
): Dayjs;

export function buildZiWeiMonthlyOptions(targetDate: Dayjs): ZiWeiMonthlyOption[];
export function buildZiWeiDailyOptions(targetDate: Dayjs): ZiWeiDailyOption[];
export function shiftZiWeiTargetDateByMonth(targetDate: Dayjs, nextMonthValue: number): Dayjs;
export function shiftZiWeiTargetDateByDay(targetDate: Dayjs, nextDayValue: number): Dayjs;
export function getCopyBlockReason(
  appMode: string,
  ziweiLoading: boolean,
  panData: { error?: string } | null | undefined
): string;
