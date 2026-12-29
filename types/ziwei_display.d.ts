import type {
  ZiWeiAutoInsight,
  ZiWeiMutagenSummaryItem,
  ZiWeiPalace,
  ZiWeiStar
} from './ziwei.js';

export interface ZiWeiStarDisplayMeta {
  name: string;
  mutagen: string;
  selfMutagens: string[];
  state: string;
  title: string;
}

export interface ZiWeiStarMetaDisplayItem {
  key: 'state' | 'mutagen';
  value: string;
}

export type ZiWeiMutagenScope = 'birth' | 'decadal' | 'yearly' | 'monthly' | 'daily';

export interface ZiWeiStarScopeMutagenSlot {
  scope: ZiWeiMutagenScope;
  mutagen: string;
  empty: boolean;
}

export interface ZiWeiPalaceScopeLabel {
  scope: 'decadal' | 'yearly' | 'monthly' | 'daily';
  label: string;
}

export function getZiWeiVisibleStars(stars: unknown): ZiWeiStar[];
export function getZiWeiStarDisplayMeta(star: unknown): ZiWeiStarDisplayMeta;
export function getZiWeiPalaceDisplayStars(palace: ZiWeiPalace | null | undefined): ZiWeiStar[];
export function getZiWeiVerticalTextTokens(text: unknown): string[];
export function getZiWeiStarMetaDisplayItems(star: unknown): ZiWeiStarMetaDisplayItem[];
export function getZiWeiStarScopeMutagenSlots(params: {
  palaceName?: string;
  star?: unknown;
  visibleScopes?: ZiWeiMutagenScope[];
  birthMutagenSummary?: ZiWeiMutagenSummaryItem[];
  decadalMutagenSummary?: ZiWeiMutagenSummaryItem[];
  yearlyMutagenSummary?: ZiWeiMutagenSummaryItem[];
  monthlyMutagenSummary?: ZiWeiMutagenSummaryItem[];
  dailyMutagenSummary?: ZiWeiMutagenSummaryItem[];
}): ZiWeiStarScopeMutagenSlot[];
export function getZiWeiPalaceScopeLabels(params: {
  palaceIndex: number;
  visibleScopes?: Array<'decadal' | 'yearly' | 'monthly' | 'daily'>;
  horoscope?: Record<string, unknown>;
}): ZiWeiPalaceScopeLabel[];
export function filterZiWeiAutoInsights(
  autoInsights?: ZiWeiAutoInsight[],
  options?: {
    isBirthChart?: boolean;
    hasDecadalSelection?: boolean;
    hasYearlySelection?: boolean;
  }
): ZiWeiAutoInsight[];
