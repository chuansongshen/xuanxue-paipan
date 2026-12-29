export interface ZiWeiStar {
  name: string;
  type?: string;
  scope?: string;
  brightness: string;
  mutagen: string;
  selfMutagens?: string[];
  [key: string]: unknown;
}

export interface ZiWeiPalace {
  index: number;
  name: string;
  isBodyPalace: boolean;
  isOriginalPalace: boolean;
  heavenlyStem: string;
  earthlyBranch: string;
  majorStars: ZiWeiStar[];
  minorStars: ZiWeiStar[];
  adjectiveStars: ZiWeiStar[];
  changsheng12: string;
  boshi12: string;
  jiangqian12: string;
  suiqian12: string;
  decadal: {
    range: [number, number];
    heavenlyStem: string;
    earthlyBranch: string;
  };
  ages: number[];
  mutagenTags: string[];
  selfMutagens: string[];
  [key: string]: unknown;
}

export interface ZiWeiMutagenSummaryItem {
  mutagen: string;
  starName: string;
  palaceName: string;
  [key: string]: unknown;
}

export interface ZiWeiAutoInsight {
  kind: string;
  scope?: string;
  title: string;
  message: string;
  [key: string]: unknown;
}

export interface ZiWeiBirthDateInfo {
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
}

export interface ZiWeiPaiPanOptions {
  includeTargetInsights?: boolean;
}

export interface ZiWeiPaiPanResult {
  gender: '男' | '女';
  solarDate: string;
  lunarDate: string;
  chineseDate: string;
  time: string;
  timeRange: string;
  sign: string;
  zodiac: string;
  earthlyBranchOfSoulPalace: string;
  earthlyBranchOfBodyPalace: string;
  soul: string;
  body: string;
  fiveElementsClass: string;
  birthTimeIndex: number;
  birthDateInfo: ZiWeiBirthDateInfo;
  birthDateTime: string;
  lunarTimeText: string;
  seasonalFourPillars: string;
  normalFourPillars: string;
  horoscopeTargetDateTime: string;
  horoscopeTargetTimeIndex: number;
  palaces: ZiWeiPalace[];
  soulPalace: ZiWeiPalace | null;
  bodyPalace: ZiWeiPalace | null;
  fortunePalace: ZiWeiPalace | null;
  careerPalace: ZiWeiPalace | null;
  spousePalace: ZiWeiPalace | null;
  movePalace: ZiWeiPalace | null;
  birthMutagenSummary: ZiWeiMutagenSummaryItem[];
  decadalMutagenSummary: ZiWeiMutagenSummaryItem[];
  yearlyMutagenSummary: ZiWeiMutagenSummaryItem[];
  monthlyMutagenSummary: ZiWeiMutagenSummaryItem[];
  dailyMutagenSummary: ZiWeiMutagenSummaryItem[];
  surroundedSummaries: unknown[];
  corePalaceSummaries: unknown[];
  commandPalaceOverview: unknown[];
  autoInsights: ZiWeiAutoInsight[];
  horoscope: Record<string, unknown>;
  copyright?: string;
}

export function getZiWeiPaiPan(
  date: Date,
  gender?: '男' | '女',
  targetDate?: Date,
  options?: ZiWeiPaiPanOptions
): ZiWeiPaiPanResult;

export function getZiWeiTimeIndex(date: Date): number;
