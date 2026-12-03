import { Link, useForm } from '@inertiajs/react';
import type { ReactNode } from 'react';

import AppLayout from '../layouts/AppLayout';
import ExecutionChart from '../components/ExecutionChart';
import ExecutionTable from '../components/ExecutionTable';
import EmptyState from '../components/EmptyState';
import MetricCard from '../components/MetricCard';
import PageHeader from '../components/PageHeader';
import RangeSelector from '../components/RangeSelector';
import RefreshButton from '../components/RefreshButton';
import StatusBadge from '../components/StatusBadge';
import {
    ArrowRightIcon,
    CheckCircleIcon,
    ClockIcon,
    ExecutionsIcon,
    FailedIcon,
    PlayIcon,
    SchedulesIcon,
    SparkIcon,
    WorkersIcon,
    WorkflowsIcon,
} from '../components/icons';
import { cn } from '../lib/cn';
import {
    durationBetween,
    formatCompact,
    formatDuration,
    formatNumber,
    formatPercent,
    formatRelative,
    formatShortDateTime,
    formatTime,
    shortId,
} from '../lib/format';
import { statusMeta } from '../lib/status';
import type { ExecutionChart as ChartData, QueueSummary, WorkflowRun, WorkflowStat, WorkflowStep } from '../types';

interface DashboardProps {
    filters: { range: string };
    metrics: {
        total: number;
        total_change: number | null;
        success_rate: number;
        success_change: number | null;
        failed: number;
        failed_change: number | null;
        running: number;
    };
    chart: ChartData;
    top_workflows: WorkflowStat[];
    recent_executions: WorkflowRun[];
    featured_execution: { run: WorkflowRun; steps: WorkflowStep[] } | null;
    failed_executions: Array<{ run: WorkflowRun; failed_step: string | null }>;
    queues: QueueSummary[];
    upcoming: WorkflowRun[];
    upcoming_total: number;
    health: { healthy: boolean; checked_at: string };
}

export default function Dashboard({
    filters,
    metrics,
    chart,
    top_workflows,
    recent_executions,
    featured_execution,
    failed_executions,
    queues,
    upcoming,
    upcoming_total,
    health,
}: DashboardProps) {
    const demo = useForm({});

    return (
        <AppLayout>
            <PageHeader
                eyebrow="Operations overview"
                title="Workflow dashboard"
                description="A live view of execution health, throughput, and the work waiting on your queues."
                actions={
                    <>
                        <button
                            type="button"
                            onClick={() => demo.post('/demo/start')}
                            disabled={demo.processing}
                            className="inline-flex h-9 items-center gap-2 rounded-lg border border-brand/30 bg-brand/10 px-3 text-[11.5px] font-medium text-[#B7A6FF] transition-colors hover:border-brand/50 hover:bg-brand/15 hover:text-white disabled:cursor-not-allowed disabled:opacity-60"
                        >
                            <PlayIcon className="size-3.5" />
                            Start demo
                        </button>
                        <RangeSelector value={filters.range} basePath="/dashboard" />
                        <RefreshButton />
                    </>
                }
            />

            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <MetricCard
                    label="Total executions"
                    value={formatNumber(metrics.total)}
                    icon={<ExecutionsIcon className="size-[18px]" />}
                    change={metrics.total_change}
                    tone="brand"
                    trend={chart.buckets.map((bucket) => bucket.total)}
                />
                <MetricCard
                    label="Success rate"
                    value={formatPercent(metrics.success_rate)}
                    icon={<CheckCircleIcon className="size-[18px]" />}
                    change={metrics.success_change}
                    changeSuffix=" pts"
                    tone="success"
                    trend={chart.buckets.map((bucket) => bucket.success)}
                />
                <MetricCard
                    label="Failed executions"
                    value={formatNumber(metrics.failed)}
                    icon={<FailedIcon className="size-[18px]" />}
                    change={metrics.failed_change}
                    invertChange
                    tone="danger"
                    trend={chart.buckets.map((bucket) => bucket.failed)}
                />
                <MetricCard
                    label="Active now"
                    value={formatNumber(metrics.running)}
                    icon={<SparkIcon className="size-[18px]" />}
                    change={null}
                    hint="Pending, running, or waiting"
                    tone="info"
                />
            </div>

            <div className="mt-5 grid gap-5 xl:grid-cols-[minmax(0,1fr)_360px]">
                <div className="min-w-0 space-y-5">
                    <ExecutionChart chart={chart} range={filters.range} />

                    <section className="panel overflow-hidden">
                        <PanelHeader
                            title="Top workflows"
                            subtitle="Highest volume in this window"
                            icon={<WorkflowsIcon className="size-4" />}
                            action={
                                <Link
                                    href="/workflows"
                                    className="text-[11px] font-medium text-brand hover:text-[#9B84FF]"
                                >
                                    View all
                                </Link>
                            }
                        />
                        {top_workflows.length === 0 ? (
                            <EmptyState
                                compact
                                icon={<WorkflowsIcon className="size-5" />}
                                title="No workflow activity"
                                description="Runs will be ranked here once workflows start executing."
                            />
                        ) : (
                            <div className="divide-y divide-line/50">
                                {top_workflows.map((workflow) => (
                                    <Link
                                        key={workflow.workflow}
                                        href={`/workflows/${encodeURIComponent(workflow.workflow)}`}
                                        className="group flex items-center gap-4 px-5 py-3.5 transition-colors hover:bg-white/[0.025]"
                                    >
                                        <div className="flex size-8 shrink-0 items-center justify-center rounded-lg border border-line bg-elevated text-muted">
                                            <WorkflowsIcon className="size-4" />
                                        </div>
                                        <div className="min-w-0 flex-1">
                                            <p className="truncate text-[12.5px] font-medium text-ink group-hover:text-brand">
                                                {workflow.workflow}
                                            </p>
                                            <p className="mt-0.5 text-[10.5px] text-muted">
                                                {formatNumber(workflow.total)} runs · {workflow.active} active
                                            </p>
                                        </div>
                                        <div className="hidden w-32 sm:block">
                                            <div className="mb-1 flex items-center justify-between text-[10px]">
                                                <span className="text-muted/60">Success</span>
                                                <span className="text-muted">
                                                    {formatPercent(workflow.success_rate, 0)}
                                                </span>
                                            </div>
                                            <div className="h-1 overflow-hidden rounded-full bg-white/[0.06]">
                                                <div
                                                    className={cn(
                                                        'h-full rounded-full',
                                                        workflow.success_rate >= 95
                                                            ? 'bg-success'
                                                            : workflow.success_rate >= 80
                                                              ? 'bg-warning'
                                                              : 'bg-danger',
                                                    )}
                                                    style={{ width: `${Math.min(100, workflow.success_rate)}%` }}
                                                />
                                            </div>
                                        </div>
                                        <div className="hidden w-24 text-right md:block">
                                            <p className="text-[10px] text-muted/60">Last run</p>
                                            <p className="mt-0.5 text-[10.5px] text-muted">
                                                {formatRelative(workflow.last_run_at)}
                                            </p>
                                        </div>
                                        <ArrowRightIcon className="size-3.5 text-muted/20 transition-colors group-hover:text-brand" />
                                    </Link>
                                ))}
                            </div>
                        )}
                    </section>

                    <section className="panel overflow-hidden">
                        <PanelHeader
                            title="Recent executions"
                            subtitle="Newest workflow runs across every queue"
                            icon={<ExecutionsIcon className="size-4" />}
                            action={
                                <Link
                                    href="/executions"
                                    className="text-[11px] font-medium text-brand hover:text-[#9B84FF]"
                                >
                                    View all
                                </Link>
                            }
                        />
                        <ExecutionTable executions={recent_executions} compact />
                    </section>

                    <div className="grid gap-5 lg:grid-cols-2">
                        <section className="panel overflow-hidden">
                            <PanelHeader
                                title="Failed executions"
                                subtitle="Latest failures needing attention"
                                icon={<FailedIcon className="size-4" />}
                                action={
                                    <Link
                                        href="/failed-jobs"
                                        className="text-[11px] font-medium text-brand hover:text-[#9B84FF]"
                                    >
                                        View all
                                    </Link>
                                }
                            />
                            {failed_executions.length === 0 ? (
                                <EmptyState
                                    compact
                                    icon={<CheckCircleIcon className="size-5 text-success" />}
                                    title="No failed executions"
                                    description="Nothing is broken right now."
                                />
                            ) : (
                                <div className="divide-y divide-line/50">
                                    {failed_executions.map(({ run, failed_step }) => (
                                        <Link
                                            key={run.id}
                                            href={`/executions/${run.id}`}
                                            className="group block px-5 py-3.5 transition-colors hover:bg-white/[0.025]"
                                        >
                                            <div className="flex items-center justify-between gap-3">
                                                <p className="truncate text-[12.5px] font-medium text-ink group-hover:text-danger">
                                                    {run.workflow}
                                                </p>
                                                <span className="shrink-0 text-[10px] text-muted">
                                                    {formatRelative(run.created_at)}
                                                </span>
                                            </div>
                                            <p className="mono mt-0.5 text-[10px] text-muted/60">
                                                {shortId(run.id, 18)}
                                            </p>
                                            <p className="mt-2 line-clamp-1 text-[11px] text-danger/80">
                                                {failed_step
                                                    ? `Failed at ${failed_step}`
                                                    : (run.error ?? 'Execution failed')}
                                            </p>
                                        </Link>
                                    ))}
                                </div>
                            )}
                        </section>

                        <section className="panel overflow-hidden">
                            <PanelHeader
                                title="Queue health"
                                subtitle="Backlog and in-flight work by queue"
                                icon={<WorkersIcon className="size-4" />}
                                action={
                                    <Link
                                        href="/workers"
                                        className="text-[11px] font-medium text-brand hover:text-[#9B84FF]"
                                    >
                                        Inspect
                                    </Link>
                                }
                            />
                            {queues.length === 0 ? (
                                <EmptyState
                                    compact
                                    icon={<WorkersIcon className="size-5" />}
                                    title="No queue activity"
                                    description="Queued jobs and workflow leases will appear here."
                                />
                            ) : (
                                <div className="divide-y divide-line/50">
                                    {queues.slice(0, 5).map((queue) => (
                                        <div key={queue.queue} className="flex items-center gap-3 px-5 py-3">
                                            <span
                                                className={cn(
                                                    'size-2 shrink-0 rounded-full',
                                                    queue.load === 'backlogged'
                                                        ? 'bg-danger'
                                                        : queue.load === 'active'
                                                          ? 'bg-success'
                                                          : 'bg-slate-500',
                                                )}
                                            />
                                            <div className="min-w-0 flex-1">
                                                <p className="mono truncate text-[11.5px] text-ink">{queue.queue}</p>
                                                <p className="mt-0.5 text-[10px] text-muted">
                                                    {queue.active_runs} active · {queue.reserved} reserved
                                                </p>
                                            </div>
                                            <div className="text-right">
                                                <p className="text-[12px] font-semibold text-ink">
                                                    {formatCompact(queue.pending)}
                                                </p>
                                                <p className="text-[9.5px] text-muted/60">pending</p>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </section>
                    </div>
                </div>

                <div className="space-y-5">
                    <FeaturedExecution execution={featured_execution} />
                    <UpcomingPanel upcoming={upcoming} total={upcoming_total} />

                    <div className="panel p-5">
                        <div className="flex items-center gap-2">
                            <span className="relative flex size-2">
                                <span className="absolute inline-flex size-full animate-ping rounded-full bg-success/40" />
                                <span className="relative inline-flex size-2 rounded-full bg-success" />
                            </span>
                            <p className="text-[12px] font-medium text-ink">System operational</p>
                        </div>
                        <p className="mt-2 text-[11px] leading-relaxed text-muted">
                            Last checked {formatRelative(health.checked_at)}. Workflow store queries are responding
                            normally.
                        </p>
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}

function PanelHeader({
    title,
    subtitle,
    icon,
    action,
}: {
    title: string;
    subtitle?: string;
    icon?: ReactNode;
    action?: ReactNode;
}) {
    return (
        <div className="flex items-start justify-between gap-3 border-b border-line/70 px-5 py-4">
            <div className="flex items-start gap-2.5">
                {icon && <span className="mt-0.5 text-muted">{icon}</span>}
                <div>
                    <h2 className="text-[13.5px] font-semibold text-ink">{title}</h2>
                    {subtitle && <p className="mt-0.5 text-[10.5px] text-muted">{subtitle}</p>}
                </div>
            </div>
            {action}
        </div>
    );
}

function FeaturedExecution({ execution }: { execution: DashboardProps['featured_execution'] }) {
    if (!execution) {
        return (
            <section className="panel overflow-hidden">
                <div className="border-b border-line/70 px-5 py-4">
                    <h2 className="text-[13.5px] font-semibold text-ink">Latest execution</h2>
                    <p className="mt-0.5 text-[10.5px] text-muted">Most recent workflow activity</p>
                </div>
                <EmptyState
                    compact
                    icon={<ExecutionsIcon className="size-5" />}
                    title="No executions yet"
                    description="Trigger a workflow and its live trace will show up here."
                />
            </section>
        );
    }

    const { run, steps } = execution;
    const duration = durationBetween(run.created_at, run.finished_at);
    const completed = steps.filter((step) => step.status === 'completed').length;

    return (
        <section className="panel overflow-hidden">
            <div className="flex items-start justify-between gap-3 border-b border-line/70 px-5 py-4">
                <div className="min-w-0">
                    <p className="text-[10px] font-semibold tracking-[0.14em] text-muted uppercase">Latest execution</p>
                    <h2 className="mt-1 truncate text-[14px] font-semibold text-ink">{run.workflow}</h2>
                    <p className="mono mt-0.5 text-[10px] text-muted/60">{shortId(run.id, 20)}</p>
                </div>
                <StatusBadge status={run.status} />
            </div>

            <div className="grid grid-cols-3 divide-x divide-line/60 border-b border-line/60 text-center">
                <div className="px-2 py-3">
                    <p className="text-[9.5px] tracking-wider text-muted/60 uppercase">Duration</p>
                    <p className="mt-1 text-[11.5px] font-medium text-ink">
                        {duration === null ? 'Running' : formatDuration(duration)}
                    </p>
                </div>
                <div className="px-2 py-3">
                    <p className="text-[9.5px] tracking-wider text-muted/60 uppercase">Queue</p>
                    <p className="mono mt-1 truncate text-[11.5px] font-medium text-ink">{run.queue}</p>
                </div>
                <div className="px-2 py-3">
                    <p className="text-[9.5px] tracking-wider text-muted/60 uppercase">Started</p>
                    <p className="mt-1 text-[11.5px] font-medium text-ink">{formatTime(run.created_at)}</p>
                </div>
            </div>

            <div className="px-5 py-4">
                <div className="mb-3 flex items-center justify-between">
                    <p className="text-[10.5px] font-medium text-muted">Steps</p>
                    <p className="text-[10px] text-muted/60">
                        {completed}/{steps.length} complete
                    </p>
                </div>
                {steps.length === 0 ? (
                    <p className="rounded-lg border border-dashed border-line/80 px-3 py-4 text-center text-[11px] text-muted/60">
                        Waiting for the first step to start.
                    </p>
                ) : (
                    <ol className="space-y-3">
                        {steps.slice(0, 5).map((step, index) => {
                            const meta = statusMeta(step.status);
                            return (
                                <li key={step.id} className="relative flex gap-3">
                                    {index < Math.min(steps.length, 5) - 1 && (
                                        <span className="absolute top-4 left-[5px] h-[calc(100%+2px)] w-px bg-line/70" />
                                    )}
                                    <span
                                        className={cn(
                                            'relative z-10 mt-1 size-[11px] shrink-0 rounded-full border-2 border-card',
                                            meta.dot,
                                        )}
                                    />
                                    <div className="min-w-0 flex-1">
                                        <div className="flex items-center justify-between gap-2">
                                            <p className="truncate text-[11.5px] font-medium text-ink">{step.name}</p>
                                            <span className={cn('shrink-0 text-[9.5px] font-medium', meta.text)}>
                                                {meta.label}
                                            </span>
                                        </div>
                                        <p className="mono mt-0.5 text-[9.5px] text-muted/50">
                                            {step.kind}
                                            {step.finished_at && step.started_at
                                                ? ` · ${formatDuration(durationBetween(step.started_at, step.finished_at))}`
                                                : step.wake_at
                                                  ? ` · wakes ${formatShortDateTime(step.wake_at)}`
                                                  : ''}
                                        </p>
                                    </div>
                                </li>
                            );
                        })}
                    </ol>
                )}
            </div>

            <Link
                href={`/executions/${run.id}`}
                className="flex items-center justify-between border-t border-line/70 px-5 py-3 text-[11.5px] font-medium text-brand transition-colors hover:bg-brand/5"
            >
                Open execution inspector
                <ArrowRightIcon className="size-3.5" />
            </Link>
        </section>
    );
}

function UpcomingPanel({ upcoming, total }: { upcoming: WorkflowRun[]; total: number }) {
    return (
        <section className="panel overflow-hidden">
            <div className="flex items-start justify-between gap-3 border-b border-line/70 px-5 py-4">
                <div className="flex items-start gap-2.5">
                    <SchedulesIcon className="mt-0.5 size-4 text-muted" />
                    <div>
                        <h2 className="text-[13.5px] font-semibold text-ink">Upcoming wakeups</h2>
                        <p className="mt-0.5 text-[10.5px] text-muted">Workflow timers due soon</p>
                    </div>
                </div>
                <Link href="/schedules" className="text-[11px] font-medium text-brand hover:text-[#9B84FF]">
                    {total} total
                </Link>
            </div>
            {upcoming.length === 0 ? (
                <EmptyState
                    compact
                    icon={<ClockIcon className="size-5" />}
                    title="No pending timers"
                    description="Delayed workflow steps will show their next wake time here."
                />
            ) : (
                <div className="divide-y divide-line/50">
                    {upcoming.map((run) => (
                        <Link
                            key={run.id}
                            href={`/executions/${run.id}`}
                            className="group flex items-center gap-3 px-5 py-3 transition-colors hover:bg-white/[0.025]"
                        >
                            <div className="flex size-8 shrink-0 items-center justify-center rounded-lg border border-warning/15 bg-warning/10">
                                <ClockIcon className="size-3.5 text-warning" />
                            </div>
                            <div className="min-w-0 flex-1">
                                <p className="truncate text-[11.5px] font-medium text-ink group-hover:text-brand">
                                    {run.workflow}
                                </p>
                                <p className="mt-0.5 text-[10px] text-muted">
                                    {run.wake_at ? formatRelative(run.wake_at) : 'Awaiting wakeup'}
                                </p>
                            </div>
                            <StatusBadge status={run.status} dot={false} />
                        </Link>
                    ))}
                </div>
            )}
        </section>
    );
}
