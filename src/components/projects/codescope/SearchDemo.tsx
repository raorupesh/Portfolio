import type { ReactNode } from 'react';
import { useEffect, useId, useMemo, useRef, useState } from 'react';
import './codescope.css';
import type { FileType, MatchedLine, SearchResult, Snapshot, TrigramTerm } from './search';
import { buildIndex, LINE_LIMIT, lineUrl, runSearch, SNAPSHOT_URL, SOURCE_URL } from './search';

const DEFAULT_QUERY = 'extract_trigrams';
const SUGGESTIONS = ['Trigram', 'ascii_lower', 'std::sort'] as const;
const FILE_TYPES: ReadonlyArray<{ label: string; value: FileType }> = [
  { label: 'All', value: '' },
  { label: '.cpp', value: '.cpp' },
  { label: '.hpp', value: '.hpp' },
];
const MAX_TRIGRAM_CHIPS = 18;

type Status = 'loading' | 'ready' | 'error';

function isSnapshot(value: unknown): value is Snapshot {
  if (typeof value !== 'object' || value === null) return false;
  const candidate = value as { revision?: unknown; files?: unknown };
  if (typeof candidate.revision !== 'string') return false;
  if (typeof candidate.files !== 'object' || candidate.files === null) return false;
  return Object.values(candidate.files).every((source) => typeof source === 'string');
}

function isEditing(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  if (target.isContentEditable) return true;
  const tag = target.tagName;
  return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT';
}

export default function SearchDemo() {
  const inputId = useId();
  const statusId = `${inputId}-status`;
  const inputRef = useRef<HTMLInputElement>(null);
  const rootRef = useRef<HTMLDivElement>(null);

  const [query, setQuery] = useState(DEFAULT_QUERY);
  const [exact, setExact] = useState(false);
  const [ext, setExt] = useState<FileType>('');
  const [snapshot, setSnapshot] = useState<Snapshot | null>(null);
  const [status, setStatus] = useState<Status>('loading');
  const [attempt, setAttempt] = useState(0);

  // Fetch the fixed snapshot once on mount; retry bumps `attempt`.
  useEffect(() => {
    const controller = new AbortController();
    const url = attempt === 0 ? SNAPSHOT_URL : `${SNAPSHOT_URL}?retry=${attempt}`;
    const load = async () => {
      try {
        const response = await fetch(url, { signal: controller.signal });
        if (!response.ok) throw new Error(`Snapshot request failed with ${response.status}`);
        const data: unknown = await response.json();
        if (!isSnapshot(data)) throw new Error('Snapshot has an unexpected shape');
        if (controller.signal.aborted) return;
        setSnapshot(data);
        setStatus('ready');
      } catch {
        if (controller.signal.aborted) return;
        setSnapshot(null);
        setStatus('error');
      }
    };
    setStatus('loading');
    void load();
    return () => controller.abort();
  }, [attempt]);

  // "/" jumps to the search box from anywhere on the page unless the user is already typing somewhere.
  // Escape clears the query, or blurs the empty search box, when focus is inside the demo.
  useEffect(() => {
    const onKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key === '/') {
        if (event.metaKey || event.ctrlKey || event.altKey) return;
        if (event.defaultPrevented || isEditing(event.target)) return;
        event.preventDefault();
        inputRef.current?.focus();
        inputRef.current?.select();
        return;
      }
      if (event.key !== 'Escape' || !(event.target instanceof Node)) return;
      if (!rootRef.current?.contains(event.target)) return;
      if (query !== '') {
        event.preventDefault();
        setQuery('');
        inputRef.current?.focus();
      } else if (event.target === inputRef.current) {
        inputRef.current.blur();
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [query]);

  const index = useMemo(() => (snapshot ? buildIndex(snapshot) : null), [snapshot]);
  const result = useMemo(
    () => (index ? runSearch(index, query, exact, ext) : null),
    [index, query, exact, ext],
  );
  const filterKey = JSON.stringify([query, exact, ext]);

  const explanation = (() => {
    if (status === 'loading') return 'Loading the snapshot…';
    if (status === 'error') return '';
    if (!result) return '';
    if (query === '') return 'Type a term to search the snapshot.';
    const method =
      result.terms.length === 0
        ? 'Short query: scanned every selected file.'
        : 'Intersected posting lists, then verified literal text.';
    if (result.matchingLines === 0) return `${method} No matches. Try another term.`;
    if (result.matchingLines > LINE_LIMIT) return `${method} Showing the first ${LINE_LIMIT} lines.`;
    return method;
  })();

  const clearQuery = () => {
    setQuery('');
    inputRef.current?.focus();
  };

  return (
    <div ref={rootRef} className="text-base text-fg">
      <div>
        <label htmlFor={inputId} className="label">
          Search the snapshot
        </label>
        <div className="relative mt-2">
          <svg
            className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-faint"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
            aria-hidden="true"
          >
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-3.6-3.6" />
          </svg>
          <input
            ref={inputRef}
            id={inputId}
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            maxLength={90}
            autoComplete="off"
            autoCapitalize="off"
            spellCheck={false}
            className="cs-search-input h-12 w-full rounded-lg border border-line bg-bg pr-24 pl-12 font-mono text-base text-fg transition-colors hover:border-line-strong focus:border-accent"
          />
          <div className="absolute top-1/2 right-2 flex -translate-y-1/2 items-center gap-1">
            {query !== '' && (
              <button
                type="button"
                onClick={clearQuery}
                aria-label="Clear query"
                className="grid size-10 place-items-center rounded-full text-muted transition-colors hover:bg-raised hover:text-fg"
              >
                <svg
                  className="size-4"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  aria-hidden="true"
                >
                  <path d="M6 6l12 12M18 6 6 18" />
                </svg>
              </button>
            )}
            <kbd className="mr-2 hidden rounded-sm border border-line bg-raised px-2 py-0.5 font-mono text-xs text-muted md:inline-block">
              /
            </kbd>
          </div>
        </div>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-x-6 gap-y-1">
        <label className="inline-flex min-h-10 cursor-pointer items-center gap-2.5 text-sm text-fg">
          <input
            type="checkbox"
            checked={exact}
            onChange={(event) => setExact(event.target.checked)}
            className="size-4 accent-accent"
          />
          Match case
        </label>
        <fieldset className="m-0 flex min-w-0 items-center gap-2 border-0 p-0">
          <legend className="sr-only">File type</legend>
          <span className="label" aria-hidden="true">
            File type
          </span>
          <div className="inline-flex rounded-full border border-line bg-bg p-0.5">
            {FILE_TYPES.map((option) => {
              const active = option.value === ext;
              return (
                <button
                  key={option.label}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setExt(option.value)}
                  className={`min-h-10 rounded-full px-3.5 font-mono text-xs transition-colors ${
                    active ? 'bg-accent text-accent-ink' : 'text-muted hover:text-fg'
                  }`}
                >
                  {option.label}
                </button>
              );
            })}
          </div>
        </fieldset>
      </div>

      <div className="mt-2 flex flex-wrap items-center gap-2">
        <span className="label mr-1">Try</span>
        {SUGGESTIONS.map((suggestion) => (
          <button
            key={suggestion}
            type="button"
            onClick={() => setQuery(suggestion)}
            className="min-h-10 rounded-full border border-line bg-bg px-3.5 font-mono text-xs text-muted transition-colors hover:border-accent hover:text-fg"
          >
            {suggestion}
          </button>
        ))}
      </div>

      <div className="mt-5 min-h-[30rem] border-t border-line pt-5">
        {status === 'loading' && <LoadingSkeleton />}
        {status === 'error' && <ErrorPanel onRetry={() => setAttempt((n) => n + 1)} />}
        {status === 'ready' && result && (
          <div className="grid gap-4 md:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)]">
            <TrigramCard terms={result.terms} />
            <FunnelCard result={result} />
          </div>
        )}
        <p
          id={statusId}
          aria-live="polite"
          className={`mt-4 min-h-5 text-sm text-muted ${status === 'error' ? 'sr-only' : ''}`}
        >
          {explanation}
        </p>
        {status === 'ready' && result && snapshot && (
          <ResultList result={result} revision={snapshot.revision} filterKey={filterKey} />
        )}
      </div>

      <p className="mt-5 border-t border-line pt-4 text-xs text-muted">
        Browser implementation of the search algorithm on a fixed source snapshot. Selecting a result opens
        that revision on GitHub.
        {snapshot && status === 'ready' && (
          <>
            {' '}
            Snapshot revision <span className="font-mono text-fg">{snapshot.revision.slice(0, 7)}</span>.
          </>
        )}
      </p>
    </div>
  );
}

function TrigramCard({ terms }: { terms: TrigramTerm[] }) {
  const shown = terms.slice(0, MAX_TRIGRAM_CHIPS);
  const hidden = terms.length - shown.length;

  return (
    <div className="flex h-full flex-col rounded-lg border border-line bg-bg p-4 md:p-5">
      <p className="label">Unique trigrams</p>
      <p className="mt-1 text-3xl leading-none font-semibold tracking-tight text-accent tabular-nums">
        {terms.length}
      </p>
      {terms.length > 0 && (
        <ul className="mt-3 flex list-none flex-wrap gap-1.5 p-0" aria-label="Query trigrams and file counts">
          {shown.map((term) => (
            <li
              key={term.trigram}
              title={`${term.files} selected ${term.files === 1 ? 'file contains' : 'files contain'} ${term.trigram}`}
              className="mt-0 inline-flex items-center gap-1.5 rounded-sm border border-line bg-surface px-2 py-1 font-mono text-xs"
            >
              <span className="whitespace-pre text-fg">{term.trigram}</span>
              <span className={`tabular-nums ${term.files === 0 ? 'text-critical' : 'text-faint'}`}>
                {term.files}
                <span className="sr-only"> selected files</span>
              </span>
            </li>
          ))}
          {hidden > 0 && (
            <li className="mt-0 inline-flex items-center rounded-sm px-1.5 py-1 font-mono text-xs text-faint">
              +{hidden} more
            </li>
          )}
        </ul>
      )}
    </div>
  );
}

function barWidth(value: number, share: number): number {
  if (value <= 0) return 0;
  return Math.round(Math.min(100, Math.max(1.2, share)) * 100) / 100;
}

function FunnelCard({ result }: { result: SearchResult }) {
  const rows = [
    {
      label: 'Source files',
      value: result.sourceFiles,
      share: result.sourceFiles > 0 ? 100 : 0,
      bar: 'fill-line-strong',
      hint: `${result.sourceFiles} selected source files`,
    },
    {
      label: 'Candidate files',
      value: result.candidateFiles,
      share: result.sourceFiles > 0 ? (result.candidateFiles / result.sourceFiles) * 100 : 0,
      bar: 'fill-accent',
      hint: `${result.candidateFiles} of ${result.sourceFiles} source ${result.sourceFiles === 1 ? 'file' : 'files'}`,
    },
    {
      label: 'Matching lines',
      value: result.matchingLines,
      share: result.scannedLines > 0 ? (result.matchingLines / result.scannedLines) * 100 : 0,
      bar: 'fill-fg',
      hint: `${result.matchingLines} of ${result.scannedLines} candidate lines`,
    },
  ];

  return (
    <div className="flex h-full flex-col rounded-lg border border-line bg-bg p-4 md:p-5">
      <p className="label">Funnel</p>
      <ul className="mt-2 grid list-none gap-3.5 p-0">
        {rows.map((row) => (
          <li key={row.label} title={row.hint} className="mt-0">
            <div className="flex items-baseline justify-between gap-3">
              <span className="text-sm text-muted">{row.label}</span>
              <span className="font-mono text-sm text-fg tabular-nums">{row.value}</span>
            </div>
            <svg
              className="mt-1.5 block h-2.5 w-full"
              viewBox="0 0 100 4"
              preserveAspectRatio="none"
              aria-hidden="true"
              focusable="false"
            >
              <rect x="0" y="0" width="100" height="4" rx="1.5" className="fill-raised" />
              <rect
                x="0"
                y="0"
                width={barWidth(row.value, row.share)}
                height="4"
                rx="1.5"
                className={`cs-funnel-bar ${row.bar}`}
              />
            </svg>
          </li>
        ))}
      </ul>
    </div>
  );
}

function ResultList({
  result,
  revision,
  filterKey,
}: {
  result: SearchResult;
  revision: string;
  filterKey: string;
}) {
  if (result.files.length === 0) return null;
  return (
    <div className="mt-4 grid gap-3">
      {result.files.map((file) => (
        <details
          key={`${filterKey}:${file.path}`}
          open
          className="group overflow-hidden rounded-lg border border-line bg-bg"
        >
          <summary className="flex min-h-11 cursor-pointer list-none items-center gap-3 px-4 py-2.5 transition-colors hover:bg-raised [&::-webkit-details-marker]:hidden">
            <svg
              className="size-4 shrink-0 text-faint transition-transform duration-200 ease-out group-open:rotate-90"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="m9 6 6 6-6 6" />
            </svg>
            <span className="min-w-0 flex-1 truncate font-mono text-sm text-fg">{file.path}</span>
            <span className="shrink-0 rounded-full bg-accent-soft px-2.5 py-0.5 font-mono text-xs text-fg tabular-nums">
              {file.lines.length} {file.lines.length === 1 ? 'line' : 'lines'}
            </span>
          </summary>
          <ul className="m-0 list-none overflow-x-auto border-t border-line p-0">
            {file.lines.map((line) => (
              <li key={line.line} className="mt-0 border-t border-line/60 first:border-t-0">
                <a
                  href={lineUrl(revision, file.path, line.line)}
                  target="_blank"
                  rel="noopener noreferrer"
                  title="Open on GitHub"
                  className="cs-line group/line flex min-w-max items-start py-2 pr-5 text-xs leading-6 text-fg no-underline transition-colors hover:bg-raised hover:text-fg focus-visible:bg-raised md:text-sm md:leading-6"
                >
                  <span className="sticky left-0 w-12 shrink-0 bg-bg pr-3 text-right font-mono text-faint tabular-nums select-none group-hover/line:bg-raised group-focus-visible/line:bg-raised group-hover/line:text-muted">
                    {line.line}
                  </span>
                  <span className="min-w-0 font-mono whitespace-pre">{renderLine(line)}</span>
                </a>
              </li>
            ))}
          </ul>
        </details>
      ))}
    </div>
  );
}

function renderLine(line: MatchedLine): ReactNode[] {
  const parts: ReactNode[] = [];
  let cursor = 0;
  for (const range of line.ranges) {
    if (range.start > cursor) {
      parts.push(<span key={`t-${cursor}`}>{line.text.slice(cursor, range.start)}</span>);
    }
    parts.push(
      <mark key={`m-${range.start}`} className="rounded-sm bg-(--selection) text-fg">
        {line.text.slice(range.start, range.end)}
      </mark>,
    );
    cursor = range.end;
  }
  if (cursor < line.text.length) {
    parts.push(<span key={`t-${cursor}`}>{line.text.slice(cursor)}</span>);
  }
  return parts;
}

function LoadingSkeleton() {
  return (
    <div aria-hidden="true">
      <div className="grid gap-4 md:grid-cols-2">
        <div className="h-44 animate-pulse rounded-lg border border-line bg-bg p-5 motion-reduce:animate-none">
          <div className="h-3 w-24 rounded-full bg-raised" />
          <div className="mt-4 h-8 w-16 rounded-md bg-raised" />
          <div className="mt-5 flex flex-wrap gap-1.5">
            {['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'i', 'j', 'k', 'l'].map((key) => (
              <span key={key} className="h-6 w-12 rounded-sm bg-raised" />
            ))}
          </div>
        </div>
        <div className="h-44 animate-pulse rounded-lg border border-line bg-bg p-5 motion-reduce:animate-none">
          <div className="h-3 w-16 rounded-full bg-raised" />
          {['a', 'b', 'c'].map((key) => (
            <div key={key} className="mt-4">
              <div className="flex justify-between gap-4">
                <span className="h-3 w-24 rounded-full bg-raised" />
                <span className="h-3 w-8 rounded-full bg-raised" />
              </div>
              <div className="mt-2 h-2.5 w-full rounded-full bg-raised" />
            </div>
          ))}
        </div>
      </div>
      <div className="mt-5 grid gap-2">
        {['a', 'b', 'c'].map((key) => (
          <div
            key={key}
            className="h-12 animate-pulse rounded-lg border border-line bg-bg motion-reduce:animate-none"
          />
        ))}
      </div>
    </div>
  );
}

function ErrorPanel({ onRetry }: { onRetry: () => void }) {
  return (
    <div role="alert" className="rounded-lg border border-critical/40 bg-bg p-5 md:p-6">
      <p className="font-medium text-fg">Couldn’t load the snapshot.</p>
      <p className="mt-1.5 text-sm text-muted">Check your connection and try again.</p>
      <div className="mt-4 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={onRetry}
          className="min-h-10 rounded-full bg-primary px-4 text-sm font-medium text-primary-ink transition-transform hover:scale-[1.02] active:scale-[0.98]"
        >
          Try again
        </button>
        <a
          href={SOURCE_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-10 items-center gap-1.5 rounded-full border border-line px-4 text-sm font-medium text-fg no-underline transition-colors hover:border-line-strong hover:bg-raised"
        >
          View source on GitHub
          <svg
            className="size-3.5"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M7 17 17 7M8 7h9v9" />
          </svg>
        </a>
      </div>
    </div>
  );
}
