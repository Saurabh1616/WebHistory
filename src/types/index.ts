/** A single archived capture from the Wayback Machine. */
export interface Snapshot {
  /** 14-digit Wayback timestamp, e.g. 20050102003408 */
  timestamp: string;
  /** The original URL that was captured */
  original: string;
  /** HTTP status recorded at capture time (may be "-" for some captures) */
  status: string;
}

/** Captures-per-year summary for a URL. */
export interface YearSummary {
  year: number;
  /** Total captures recorded that year (from the Wayback sparkline index). */
  captures: number;
  /** Captures per month, Jan..Dec. */
  months: number[];
}

export interface ArchiveSummary {
  url: string;
  years: YearSummary[];
  firstTimestamp: string | null;
  lastTimestamp: string | null;
  totalCaptures: number;
}

export type ArchiveErrorKind = 'invalid-url' | 'not-archived' | 'network' | 'timeout' | 'api';

export class ArchiveError extends Error {
  kind: ArchiveErrorKind;
  constructor(kind: ArchiveErrorKind, message: string) {
    super(message);
    this.kind = kind;
    this.name = 'ArchiveError';
  }
}

export interface FavoriteSite {
  url: string;
  addedAt: number;
}

export interface FavoriteSnapshot {
  url: string;
  timestamp: string;
  addedAt: number;
}

export interface HistoryEntry {
  url: string;
  year: number;
  timestamp?: string;
  visitedAt: number;
}

export interface CuratedSite {
  name: string;
  url: string;
  glyph: string;
  color: string;
  founded: number;
  description: string;
  categories: CategoryId[];
}

export type CategoryId =
  | 'early-internet'
  | 'social'
  | 'search'
  | 'gaming'
  | 'tech-giants'
  | 'forgotten'
  | 'retro';
