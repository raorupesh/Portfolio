import { type KeyboardEvent, useEffect, useMemo, useRef, useState } from 'react';
import styles from './ReportCompare.module.css';
import {
  CATEGORIES,
  type Finding,
  type FindingCategory,
  maintainabilityIndex,
  type Report,
  reports,
  sourceLines,
} from './reports';

type Side = 'before' | 'after';
type CategoryFilter = 'all' | FindingCategory;
type View = 'single' | 'diff';

const SIDE_REPORT: Record<Side, Report> = { before: reports.before, after: reports.after };
const SIDE_LABEL: Record<Side, string> = { before: 'Original', after: 'Refactored' };
const SIDE_COLUMNS: readonly Side[] = ['before', 'after'];
const FILTERS: readonly { value: CategoryFilter; label: string }[] = [
  { value: 'all', label: 'All' },
  ...CATEGORIES.map((category) => ({ value: category, label: category })),
];

const CATEGORY_DOT: Record<FindingCategory, string> = {
  warning: 'bg-warn',
  convention: 'bg-accent',
  refactor: 'bg-critical',
};

function useTween(target: number): number {
  const [shown, setShown] = useState(target);
  const current = useRef(target);

  useEffect(() => {
    const from = current.current;
    if (from === target) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      current.current = target;
      setShown(target);
      return;
    }
    let frame = 0;
    const start = performance.now();
    const duration = 420;
    const step = (now: number) => {
      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - (1 - progress) ** 3;
      current.current = progress < 1 ? from + (target - from) * eased : target;
      setShown(current.current);
      if (progress < 1) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [target]);

  return shown;
}

function TweenNumber({ value, decimals }: { value: number; decimals: number }) {
  const shown = useTween(value);
  return (
    <>
      <span aria-hidden="true">{shown.toFixed(decimals)}</span>
      <span className="sr-only">{value.toFixed(decimals)}</span>
    </>
  );
}

function StatusMark({ report }: { report: Report }) {
  const issues = report.static.issues;
  if (issues.length === 0) {
    return (
      <span className="inline-flex items-center text-ok">
        <svg viewBox="0 0 16 16" className="size-4" aria-hidden="true" fill="none">
          <path
            d="M3.5 8.5 6.5 11.5 12.5 4.5"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
        <span className="sr-only">Clean: no lint findings</span>
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 rounded-full border border-line bg-surface px-2 py-1">
      {issues.map((issue) => (
        <span
          key={`${issue.symbol}-${issue.line}-${issue.column}`}
          className={`size-1.5 rounded-full ${CATEGORY_DOT[issue.category]}`}
          aria-hidden="true"
        />
      ))}
      <span className="sr-only">
        {issues.length} lint {issues.length === 1 ? 'finding' : 'findings'}
      </span>
    </span>
  );
}

interface CodePanelProps {
  report: Report;
  label: string;
  highlightLine: number | null;
  compact?: boolean;
}

function CodePanel({ report, label, highlightLine, compact = false }: CodePanelProps) {
  const lines = useMemo(() => sourceLines(report.source), [report.source]);
  const findingsByLine = useMemo(() => {
    const map = new Map<number, Finding[]>();
    for (const issue of report.static.issues) {
      const existing = map.get(issue.line);
      if (existing) existing.push(issue);
      else map.set(issue.line, [issue]);
    }
    return map;
  }, [report]);

  return (
    <figure className="overflow-hidden rounded-lg border border-line bg-bg">
      <figcaption className="flex items-center justify-between gap-3 border-b border-line bg-raised/60 px-3.5 py-2">
        <span className="flex items-center gap-2 font-mono text-xs">
          <span className="text-muted">{label}</span>
          <span className="text-muted" aria-hidden="true">
            ·
          </span>
          <span className="text-fg">cart.py</span>
        </span>
        <StatusMark report={report} />
      </figcaption>
      <div className="overflow-x-auto">
        <div
          className={`w-max min-w-full py-2.5 font-mono leading-6 ${
            compact ? 'text-xs' : 'text-xs md:text-sm md:leading-7'
          }`}
        >
          {lines.map((line, index) => {
            const number = index + 1;
            const lineIssues = findingsByLine.get(number) ?? [];
            const active = highlightLine === number && lineIssues.length > 0;
            return (
              <div
                key={number}
                aria-current={active ? 'true' : undefined}
                className={`flex border-l-2 ${
                  active ? 'border-accent bg-accent-soft' : 'border-transparent'
                }`}
              >
                <span
                  className="w-9 shrink-0 select-none pr-2 text-right text-faint md:w-11"
                  aria-hidden="true"
                >
                  {number}
                </span>
                <span className="flex w-6 shrink-0 items-center justify-center gap-1">
                  {lineIssues.map((issue) => (
                    <span
                      key={`${issue.symbol}-${issue.column}`}
                      className={`size-1.5 shrink-0 rounded-full ${CATEGORY_DOT[issue.category]}`}
                      aria-hidden="true"
                    />
                  ))}
                  {lineIssues.length > 0 && (
                    <span className="sr-only">
                      {`Line ${number}: ${lineIssues
                        .map((issue) => `${issue.category} ${issue.symbol}`)
                        .join(', ')}.`}
                    </span>
                  )}
                </span>
                <code className="block whitespace-pre pr-5 text-fg">{line}</code>
              </div>
            );
          })}
        </div>
      </div>
    </figure>
  );
}

export default function ReportCompare() {
  const [side, setSide] = useState<Side>('before');
  const [category, setCategory] = useState<CategoryFilter>('all');
  const [view, setView] = useState<View>('single');
  const [selected, setSelected] = useState(0);
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);

  const report = SIDE_REPORT[side];
  const issues = report.static.issues;
  const visible = useMemo(
    () => issues.filter((issue) => category === 'all' || issue.category === category),
    [issues, category],
  );
  const selectedIndex = selected < visible.length ? selected : 0;
  const current = visible[selectedIndex];

  const maintainability = maintainabilityIndex(report);
  const stats = [
    {
      key: 'health',
      label: 'Health score',
      value: report.health_score,
      decimals: 0,
      suffix: '/100',
      accent: true,
    },
    {
      key: 'findings',
      label: 'Lint findings',
      value: issues.length,
      decimals: 0,
      suffix: '',
      accent: false,
    },
    {
      key: 'unused',
      label: 'Unused lines',
      value: report.deadcode.dead_lines,
      decimals: 0,
      suffix: '',
      accent: false,
    },
    {
      key: 'complexity',
      label: 'Complexity',
      value: report.complexity.average_complexity,
      decimals: 0,
      suffix: '',
      accent: false,
    },
    {
      key: 'maintainability',
      label: 'Maintainability index',
      value: maintainability,
      decimals: 2,
      suffix: '',
      accent: false,
    },
  ];

  const categoryCount = (filter: CategoryFilter) =>
    filter === 'all' ? issues.length : issues.filter((issue) => issue.category === filter).length;

  const emptyMessage =
    issues.length === 0
      ? 'No lint findings in this scan. Compare the shorter function with the original.'
      : 'No findings in this category.';

  const selectSide = (next: Side) => {
    if (next === side) return;
    setSide(next);
    setSelected(0);
  };

  const selectCategory = (next: CategoryFilter) => {
    setCategory(next);
    setSelected(0);
  };

  const handleListKeyDown = (event: KeyboardEvent<HTMLFieldSetElement>) => {
    if (visible.length === 0) return;
    let next: number;
    if (event.key === 'ArrowDown' || event.key === 'ArrowRight') {
      next = (selectedIndex + 1) % visible.length;
    } else if (event.key === 'ArrowUp' || event.key === 'ArrowLeft') {
      next = (selectedIndex - 1 + visible.length) % visible.length;
    } else if (event.key === 'Home') {
      next = 0;
    } else if (event.key === 'End') {
      next = visible.length - 1;
    } else {
      return;
    }
    event.preventDefault();
    setSelected(next);
    buttons.current[next]?.focus();
  };

  const activeLine = current ? current.line : null;
  const isComparing = view === 'diff';

  return (
    <div className={styles.island}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <fieldset
          aria-label="Report version"
          className="inline-flex rounded-full border border-line bg-bg p-1"
        >
          {SIDE_COLUMNS.map((option) => (
            <button
              key={option}
              type="button"
              aria-pressed={side === option}
              onClick={() => selectSide(option)}
              className={`min-h-10 rounded-full px-4 text-sm font-medium transition-colors duration-150 ${
                side === option ? 'bg-accent text-accent-ink' : 'text-muted hover:text-fg'
              }`}
            >
              {SIDE_LABEL[option]}
            </button>
          ))}
        </fieldset>
        <button
          type="button"
          aria-pressed={isComparing}
          onClick={() => setView(isComparing ? 'single' : 'diff')}
          className={`inline-flex min-h-10 items-center gap-2 rounded-full border px-4 text-sm transition-colors duration-150 ${
            isComparing
              ? 'border-accent bg-accent-soft text-fg'
              : 'border-line bg-bg text-muted hover:border-line-strong hover:text-fg'
          }`}
        >
          <svg viewBox="0 0 18 18" className="size-4" aria-hidden="true" fill="none">
            <path
              d="M4.5 6.5h9m0 0L11 4m2.5 2.5L11 9M13.5 11.5h-9m0 0L7 9m-2.5 2.5L7 14"
              stroke="currentColor"
              strokeWidth="1.4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          Diff view
        </button>
      </div>

      <p aria-live="polite" className="sr-only">
        {`${SIDE_LABEL[side]} report: health score ${report.health_score} of 100, ${issues.length} lint ${
          issues.length === 1 ? 'finding' : 'findings'
        }, ${report.deadcode.dead_lines} unused ${
          report.deadcode.dead_lines === 1 ? 'line' : 'lines'
        }, complexity ${report.complexity.average_complexity}, maintainability index ${maintainability.toFixed(2)}.`}
      </p>

      <dl className="mt-5 grid grid-cols-2 gap-px overflow-hidden rounded-lg border border-line bg-line md:grid-cols-5">
        {stats.map((stat, index) => (
          <div
            key={stat.key}
            className={`flex flex-col-reverse gap-0.5 bg-bg p-3 md:p-4 ${
              index === stats.length - 1 ? 'col-span-2 md:col-span-1' : ''
            }`}
          >
            <dt className="text-xs text-muted">{stat.label}</dt>
            <dd
              className={`text-xl font-semibold tracking-tight tabular-nums md:text-2xl ${
                stat.accent ? 'text-accent' : 'text-fg'
              }`}
            >
              <TweenNumber value={stat.value} decimals={stat.decimals} />
              {stat.suffix}
            </dd>
          </div>
        ))}
      </dl>

      <div className="mt-5 grid gap-4">
        {isComparing ? (
          <div className="grid gap-3 md:grid-cols-2">
            <CodePanel
              report={SIDE_REPORT.before}
              label={`Before · ${SIDE_LABEL.before}`}
              highlightLine={side === 'before' ? activeLine : null}
              compact
            />
            <CodePanel
              report={SIDE_REPORT.after}
              label={`After · ${SIDE_LABEL.after}`}
              highlightLine={side === 'after' ? activeLine : null}
              compact
            />
          </div>
        ) : (
          <CodePanel report={report} label={SIDE_LABEL[side]} highlightLine={activeLine} />
        )}

        <section
          aria-labelledby="pyaudit-findings-title"
          className="overflow-hidden rounded-lg border border-line bg-bg"
        >
          <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2 border-b border-line bg-raised/60 px-3.5 py-2">
            <h3 id="pyaudit-findings-title" className="text-sm font-medium text-fg">
              Lint findings{' '}
              <span className="ml-0.5 font-mono text-xs text-muted">
                {visible.length === issues.length ? visible.length : `${visible.length} of ${issues.length}`}
              </span>
            </h3>
            <div className="flex items-center gap-2">
              <label htmlFor="pyaudit-category" className="text-xs text-muted">
                Category
              </label>
              <select
                id="pyaudit-category"
                value={category}
                onChange={(event) => selectCategory(event.target.value as CategoryFilter)}
                className="min-h-10 rounded-md border border-line bg-surface px-2.5 text-sm text-fg"
              >
                {FILTERS.map((filter) => (
                  <option key={filter.value} value={filter.value}>
                    {filter.label} ({categoryCount(filter.value)})
                  </option>
                ))}
              </select>
            </div>
          </div>

          {visible.length > 0 && (
            <fieldset
              aria-label="Findings"
              onKeyDown={handleListKeyDown}
              className="grid gap-1.5 p-3 md:grid-cols-2 md:p-3.5"
            >
              {visible.map((issue, index) => {
                const isSelected = index === selectedIndex;
                return (
                  <button
                    key={`${issue.symbol}-${issue.line}-${issue.column}`}
                    ref={(node) => {
                      buttons.current[index] = node;
                    }}
                    type="button"
                    aria-pressed={isSelected}
                    tabIndex={isSelected ? 0 : -1}
                    onClick={() => setSelected(index)}
                    className={`flex min-h-10 flex-wrap items-center justify-between gap-x-2 gap-y-1 rounded-md border px-3 py-2 text-left text-xs transition-colors duration-150 ${
                      isSelected
                        ? 'border-accent bg-accent-soft text-fg'
                        : 'border-line bg-surface text-muted hover:border-line-strong hover:text-fg'
                    }`}
                  >
                    <span className="font-mono">
                      L{issue.line} · {issue.symbol}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <span
                        className={`size-1.5 rounded-full ${CATEGORY_DOT[issue.category]}`}
                        aria-hidden="true"
                      />
                      {issue.category}
                    </span>
                  </button>
                );
              })}
            </fieldset>
          )}

          <div aria-live="polite" aria-atomic="true" className="border-t border-line p-3.5 text-sm">
            {current ? (
              <div>
                <span className="font-mono text-xs text-muted">
                  L{current.line}:{current.column}
                </span>
                <p className="mt-1.5 text-fg">{current.message}</p>
              </div>
            ) : (
              <p className="flex items-start gap-2 text-muted">
                <svg
                  viewBox="0 0 16 16"
                  className="mt-0.5 size-4 shrink-0 text-ok"
                  aria-hidden="true"
                  fill="none"
                >
                  <path
                    d="M3.5 8.5 6.5 11.5 12.5 4.5"
                    stroke="currentColor"
                    strokeWidth="1.75"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
                <span>{emptyMessage}</span>
              </p>
            )}
          </div>
        </section>
      </div>

      <p className="mt-4 text-xs text-muted">
        Captured PyAudit reports · No test coverage run or dependency manifest. Scores reflect the available
        checks. No code is uploaded.
      </p>
    </div>
  );
}
