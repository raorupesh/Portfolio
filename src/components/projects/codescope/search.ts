/** Snapshot shape served from /projects/codescope/sample.json. */
export interface Snapshot {
  revision: string;
  files: Record<string, string>;
}

export const SNAPSHOT_URL = '/projects/codescope/sample.json';
export const SOURCE_URL = 'https://github.com/raorupesh/CodeScope';
export const LINE_LIMIT = 80;

export type FileType = '' | '.cpp' | '.hpp';

export interface SearchIndex {
  paths: string[];
  lines: Map<string, string[]>;
  /** Trigram → files whose lowercased source contains it. */
  postings: Map<string, Set<string>>;
}

export interface TrigramTerm {
  trigram: string;
  /** Selected files whose posting list contains this trigram. */
  files: number;
}

export interface MatchRange {
  start: number;
  end: number;
}

export interface MatchedLine {
  /** 1-based line number in the file. */
  line: number;
  text: string;
  ranges: MatchRange[];
}

export interface FileMatches {
  path: string;
  lines: MatchedLine[];
}

export interface SearchResult {
  /** Unique query trigrams, most selective (fewest files) first. */
  terms: TrigramTerm[];
  sourceFiles: number;
  candidateFiles: number;
  scannedLines: number;
  matchingLines: number;
  shownLines: number;
  files: FileMatches[];
}

/** ASCII-only lowercase, matching the engine's normalization. */
export function asciiLower(text: string): string {
  return text.replace(/[A-Z]/g, (char) => String.fromCharCode(char.charCodeAt(0) + 32));
}

export function trigrams(text: string): string[] {
  const out: string[] = [];
  for (let i = 0; i + 3 <= text.length; i++) out.push(text.slice(i, i + 3));
  return out;
}

export function buildIndex(snapshot: Snapshot): SearchIndex {
  const paths: string[] = [];
  const lines = new Map<string, string[]>();
  const postings = new Map<string, Set<string>>();

  for (const [path, source] of Object.entries(snapshot.files)) {
    paths.push(path);
    lines.set(path, source.split('\n'));
    const lowered = asciiLower(source);
    for (let i = 0; i + 3 <= lowered.length; i++) {
      const trigram = lowered.slice(i, i + 3);
      let posting = postings.get(trigram);
      if (!posting) {
        posting = new Set<string>();
        postings.set(trigram, posting);
      }
      posting.add(path);
    }
  }

  return { paths, lines, postings };
}

/**
 * Legacy CodeScope demo algorithm:
 * 1. q = exact ? input : asciiLower(input); terms = trigrams(asciiLower(q)).
 * 2. pool = files ending with the selected extension; candidates = pool files in every term's posting list.
 * 3. Scan candidate lines for literal q; count every matching line, keep the first 80.
 */
export function runSearch(index: SearchIndex, rawQuery: string, exact: boolean, ext: FileType): SearchResult {
  const pool = ext === '' ? index.paths : index.paths.filter((path) => path.endsWith(ext));

  if (rawQuery === '') {
    return {
      terms: [],
      sourceFiles: pool.length,
      candidateFiles: 0,
      scannedLines: 0,
      matchingLines: 0,
      shownLines: 0,
      files: [],
    };
  }

  const needle = exact ? rawQuery : asciiLower(rawQuery);
  const unique = [...new Set(trigrams(asciiLower(rawQuery)))];
  const terms: TrigramTerm[] = unique
    .map((trigram) => {
      const posting = index.postings.get(trigram);
      let files = 0;
      if (posting) {
        for (const path of pool) if (posting.has(path)) files++;
      }
      return { trigram, files };
    })
    .sort((a, b) => a.files - b.files || a.trigram.localeCompare(b.trigram));

  const candidates = pool.filter((path) =>
    terms.every(({ trigram }) => index.postings.get(trigram)?.has(path) === true),
  );

  const files: FileMatches[] = [];
  let scannedLines = 0;
  let matchingLines = 0;
  let shownLines = 0;

  for (const path of candidates) {
    const sourceLines = index.lines.get(path) ?? [];
    let group: FileMatches | null = null;

    for (let i = 0; i < sourceLines.length; i++) {
      const text = sourceLines[i] ?? '';
      scannedLines++;
      const haystack = exact ? text : asciiLower(text);
      const ranges: MatchRange[] = [];
      let from = 0;
      while (from <= haystack.length - needle.length) {
        const at = haystack.indexOf(needle, from);
        if (at === -1) break;
        const last = ranges[ranges.length - 1];
        if (!last || at >= last.end) ranges.push({ start: at, end: at + needle.length });
        from = at + 1;
      }
      if (ranges.length === 0) continue;

      matchingLines++;
      if (shownLines < LINE_LIMIT) {
        if (!group) {
          group = { path, lines: [] };
          files.push(group);
        }
        group.lines.push({ line: i + 1, text, ranges });
        shownLines++;
      }
    }
  }

  return {
    terms,
    sourceFiles: pool.length,
    candidateFiles: candidates.length,
    scannedLines,
    matchingLines,
    shownLines,
    files,
  };
}

export function lineUrl(revision: string, path: string, line: number): string {
  return `${SOURCE_URL}/blob/${revision}/${path}#L${line}`;
}
