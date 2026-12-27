import raw from '../../../assets/projects/causeway/incident.json';

export type Health = 'healthy' | 'degraded' | 'critical';

export interface ServiceSeries {
  health: Health[];
  latency_p99: number[];
}

export interface Incident {
  root: string;
  score: number;
  services: Record<string, ServiceSeries>;
}

export interface Service extends ServiceSeries {
  name: string;
}

/** Minutes covered by the recording; index = minute + BUCKET_OFFSET. */
export const MIN_MINUTE = -3;
export const MAX_MINUTE = 16;
export const MINUTE_COUNT = 20;
export const BUCKET_OFFSET = 3;

const incident = raw as Incident;

/** Read one recorded bucket, failing loudly outside the recording. */
export function at<T>(values: readonly T[], index: number): T {
  const value = values[index];
  if (value === undefined) throw new Error(`Bucket index ${index} is outside the recorded run`);
  return value;
}

export function bucketAt<T>(values: readonly T[], minute: number): T {
  const index = minute + BUCKET_OFFSET;
  if (index < 0 || index >= MINUTE_COUNT) throw new Error(`Minute ${minute} is outside the recorded range`);
  return at(values, index);
}

/** Minutes are shown with an explicit + sign after zero, matching the replay clock. */
export function formatMinute(minute: number): string {
  return `${minute > 0 ? '+' : ''}${minute} min`;
}

/** First degraded and first critical bucket indexes for a service. */
export function healthSpan(series: ServiceSeries): { degraded: number; critical: number } {
  const degraded = series.health.findIndex((health) => health !== 'healthy');
  const critical = series.health.indexOf('critical');
  if (degraded < 0 || critical < 0) throw new Error('Recorded run is missing a degraded or critical bucket');
  return { degraded, critical };
}

/** Services in the order they degraded in the recorded run (derived from the data, not key order). */
export const services: Service[] = Object.entries(incident.services)
  .map(([name, series]) => ({ name, ...series }))
  .sort((a, b) => healthSpan(a).degraded - healthSpan(b).degraded);

export { incident };
