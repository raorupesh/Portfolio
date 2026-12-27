export interface PipelineStage {
  id: string;
  name: string;
  title: string;
  text: string;
}

export const pipelineStages: PipelineStage[] = [
  {
    id: 'receive',
    name: 'Receive',
    title: 'HTTP or gRPC',
    text: 'I accept OTLP over HTTP on port 4318 or gRPC on 4317. HTTP supports JSON and protobuf. I limit the expanded request to 4 MiB by default.',
  },
  {
    id: 'admit',
    name: 'Admit',
    title: 'Auth & quotas',
    text: 'I map bearer tokens to tenants and reserve span quotas. A full queue releases the reservation and returns a retry hint.',
  },
  {
    id: 'queue',
    name: 'Queue',
    title: 'Bounded work',
    text: 'The reference queue accepts up to 1,024 requests or 200,000 queued spans, whichever fills first. Workers take requests from this queue.',
  },
  {
    id: 'redact',
    name: 'Redact',
    title: 'Sensitive fields',
    text: 'I remove configured headers and mask prompts before I split a request into spans. Shared resource attributes only need processing once.',
  },
  {
    id: 'sample',
    name: 'Sample',
    title: 'Trace ID shards',
    text: 'I route each trace to one shard. A late error can change a cached drop to keep. Earlier discarded spans are gone.',
  },
  {
    id: 'batch',
    name: 'Batch',
    title: 'Regroup spans',
    text: 'I rebuild resource and scope groups, flushing at 8,192 spans, approximately 3 MiB or one second in the example configuration.',
  },
  {
    id: 'export',
    name: 'Export',
    title: 'Send or replay',
    text: 'Each backend gets a queue and retry policy. I can spill eligible batches to disk and replay them when the destination recovers.',
  },
];

export interface BenchmarkReading {
  value: number;
  display: string;
}

export interface BenchmarkRow {
  id: string;
  label: string;
  before: BenchmarkReading;
  after: BenchmarkReading;
  delta: string;
}

export interface BenchmarkView {
  id: 'processing' | 'parallel';
  label: string;
  description: string;
  beforeLabel: string;
  afterLabel: string;
  /** Shared scale ceiling. `null` scales every pair against its own larger value. */
  scaleMax: number | null;
  rows: BenchmarkRow[];
}

export const benchmarkViews: BenchmarkView[] = [
  {
    id: 'processing',
    label: 'Processing',
    description: 'Single-core processing and string checks. Each pair has its own scale.',
    beforeLabel: 'Before',
    afterLabel: 'After',
    scaleMax: null,
    rows: [
      {
        id: 'allocations',
        label: 'Allocations per request',
        before: { value: 25646, display: '25,646' },
        after: { value: 14143, display: '14,143' },
        delta: '45% fewer',
      },
      {
        id: 'bytes',
        label: 'Allocated bytes',
        before: { value: 964, display: '964 KB' },
        after: { value: 823, display: '823 KB' },
        delta: '15% fewer',
      },
      {
        id: 'spans',
        label: 'Spans per second',
        before: { value: 75500, display: '75,500' },
        after: { value: 88700, display: '88,700' },
        delta: '17% higher',
      },
      {
        id: 'scan',
        label: 'String scan time',
        before: { value: 1507, display: '1,507 ns' },
        after: { value: 422, display: '422 ns' },
        delta: '3.6× faster',
      },
      {
        id: 'string-allocations',
        label: 'String allocations',
        before: { value: 10, display: '10' },
        after: { value: 0, display: '0' },
        delta: 'Zero on test input',
      },
    ],
  },
  {
    id: 'parallel',
    label: 'Parallel sampling',
    description: 'Parallel Add throughput in spans per second. All groups share a scale.',
    beforeLabel: 'Single lock',
    afterLabel: 'Automatic sharding',
    scaleMax: 306900,
    rows: [
      {
        id: 'gomaxprocs-1',
        label: 'GOMAXPROCS = 1',
        before: { value: 191584, display: '191,584' },
        after: { value: 221101, display: '221,101' },
        delta: 'Run variation',
      },
      {
        id: 'gomaxprocs-2',
        label: 'GOMAXPROCS = 2',
        before: { value: 193972, display: '193,972' },
        after: { value: 229460, display: '229,460' },
        delta: '1.2×',
      },
      {
        id: 'gomaxprocs-4',
        label: 'GOMAXPROCS = 4',
        before: { value: 191851, display: '191,851' },
        after: { value: 266411, display: '266,411' },
        delta: '1.4×',
      },
      {
        id: 'gomaxprocs-8',
        label: 'GOMAXPROCS = 8',
        before: { value: 186550, display: '186,550' },
        after: { value: 306900, display: '306,900' },
        delta: '1.6×',
      },
    ],
  },
];

export interface TimelineStep {
  title: string;
  detail: string;
}

export const lateErrorSteps: TimelineStep[] = [
  { title: 'Child arrives', detail: 'Deadline expires · Drop cached' },
  { title: 'Error root arrives', detail: 'Decision changes · Root forwarded' },
  { title: 'Next child arrives', detail: 'Cached keep · Child forwarded' },
];
