export type TimeRange = '1h' | '6h' | '24h' | '7d' | '30d';

export interface WorkflowRun {
    id: string;
    workflow: string;
    status: string;
    error: string | null;
    connection: string;
    queue: string;
    wake_at: string | null;
    created_at: string;
    finished_at: string | null;
}

export interface WorkflowStat {
    workflow: string;
    total: number;
    completed: number;
    failed: number;
    cancelled: number;
    active: number;
    success_rate: number;
    last_run_at: string | null;
}

export interface WorkflowStep {
    id: number;
    run_id: string;
    kind: string;
    name: string;
    status: string;
    tries: number;
    output: string | null;
    error: string | null;
    wake_at: string | null;
    started_at: string;
    finished_at: string | null;
}

export interface ExecutionAttribute {
    name: string;
    value: string;
}

export interface ExecutionStep {
    kind: string;
    name: string;
    status: string;
    tries: number;
    error: string | null;
    output: unknown;
    wake_at: string | null;
    started_at: string;
    finished_at: string | null;
    duration_ms: number | null;
    timed_out: boolean;
}

export interface Execution {
    id: string;
    workflow: string;
    status: string;
    input: unknown;
    output: unknown;
    error: string | null;
    connection: string;
    queue: string;
    wake_at: string | null;
    started_at: string;
    finished_at: string | null;
    duration_ms: number | null;
    retries: number;
    can_cancel: boolean;
    waiting_for: string[];
    attributes: ExecutionAttribute[];
    steps: ExecutionStep[];
}

export interface QueueSummary {
    queue: string;
    pending: number;
    reserved: number;
    failed: number;
    active_runs: number;
    load: 'idle' | 'active' | 'backlogged';
}

export interface QueueTotals {
    pending: number;
    reserved: number;
    failed: number;
    active_runs: number;
}

export interface ChartBucket {
    start: number;
    total: number;
    success: number;
    failed: number;
}

export interface ExecutionChart {
    buckets: ChartBucket[];
    total: number;
    success: number;
    failed: number;
    has_data: boolean;
}

export interface PageLink {
    url: string | null;
    label: string;
    page: number | null;
    active: boolean;
}

export interface Paginator<T> {
    current_page: number;
    data: T[];
    first_page_url: string;
    from: number | null;
    last_page: number;
    last_page_url: string;
    links: PageLink[];
    next_page_url: string | null;
    path: string;
    per_page: number;
    prev_page_url: string | null;
    to: number | null;
    total: number;
}

export interface ScheduledTask {
    name: string;
    command: string;
    description: string;
    expression: string;
    recurrence: string;
    timezone: string;
    next_run: string | null;
    active: boolean;
}

export interface LogEntry {
    level: 'info' | 'warn' | 'error';
    message: string;
    run_id: string;
    workflow: string;
    kind: string;
    step: string;
    timestamp: string;
    error: string | null;
}
