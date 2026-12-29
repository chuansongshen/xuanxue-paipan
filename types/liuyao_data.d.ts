import type { HexagramYaoCiEntry } from './hexagram_yaoci_data.js';

export interface TrigramInfo {
  name: string;
  element: string;
  lines: [0 | 1, 0 | 1, 0 | 1];
}

export const TRIGRAMS: TrigramInfo[];
export const HEXAGRAM_DATA: Record<string, HexagramYaoCiEntry>;
export const HEXAGRAM_NAMES: string[][];
export const NAJIA_STEMS: Record<string, [string, string]>;
export const NAJIA_BRANCHES: Record<string, { inner: string[]; outer: string[] }>;
export const ZHI_WUXING: Record<string, string>;
