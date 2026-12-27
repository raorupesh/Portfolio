import raw from '../../../assets/projects/pyaudit/reports.json';

export type FindingCategory = 'warning' | 'convention' | 'refactor';

export interface Finding {
  file: string;
  line: number;
  column: number;
  symbol: string;
  message: string;
  category: FindingCategory;
}

export interface Report {
  health_score: number;
  static: { issues: Finding[] };
  deadcode: { dead_lines: number; total_lines: number };
  complexity: { average_complexity: number; files: { maintainability_index: number }[] };
  source: string;
}

export interface Reports {
  before: Report;
  after: Report;
}

export const CATEGORIES: readonly FindingCategory[] = ['warning', 'convention', 'refactor'];

export const reports = raw as unknown as Reports;
export const { before, after } = reports;

/** Line-by-line source without the trailing newline. */
export function sourceLines(source: string): string[] {
  return source.replace(/\n$/, '').split('\n');
}

export function maintainabilityIndex(report: Report): number {
  const file = report.complexity.files[0];
  if (!file) throw new Error('Report has no complexity file entry');
  return file.maintainability_index;
}
