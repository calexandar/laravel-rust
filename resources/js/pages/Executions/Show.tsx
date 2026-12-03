import { Link, router } from '@inertiajs/react';
import { useState, type ReactNode } from 'react';

import AppLayout from '../../layouts/AppLayout';
import ConfirmDialog from '../../components/ConfirmDialog';
import EmptyState from '../../components/EmptyState';
import JsonViewer from '../../components/JsonViewer';
import PageHeader from '../../components/PageHeader';
import RefreshButton from '../../components/RefreshButton';
import StatusBadge from '../../components/StatusBadge';
import {
    AlertTriangleIcon,
    CheckCircleIcon,
    ClockIcon,
    CopyIcon,
    ExecutionsIcon,
    LogsIcon,
    WorkersIcon,
} from '../../components/icons';
import { cn } from '../../lib/cn';
import {
    copyText,
    formatDateTime,
    formatDuration,
    formatRelative,
    formatShortDateTime,
    formatTime,
    shortId,
} from '../../lib/format';
import { statusMeta } from '../../lib/status';
import type { Execution, ExecutionStep } from '../../types';

interface ExecutionShowProps {
    execution: Execution;
}

type Tab = 'overview' | 'steps' | 'timeline' | 'logs' | 'payloads';

const tabs: Array<{ value: Tab; label: string; count?: (execution: Execution) => number }> = [
    { value: 'overview', label: 'Overview' },
    { value: 'steps', label: 'Steps', count: (execution) => execution.steps.length },
    { value: 'timeline', label: 'Timeline' },
    { value: 'logs', label: 'Logs', count: (execution) => execution.steps.length },
    { value: 'payloads', label: 'Input & output' },
];

export default function ExecutionShow({ execution }: ExecutionShowProps) {
    const [tab, setTab] = useState<Tab>('overview');
    const [confirming, setConfirming] = useState(false);
    const [cancelling, setCancelling] = useState(false);
    const [copied, setCopied] = useState(false);

    async function copyId() {
        await copyText(execution.id);
        setCopied(true);
        window.setTimeout(() => setCopied(false), 1_800);
    }

    function cancel() {
        setCancelling(true);
        router.post(
            `/executions/${execution.id}/cancellations`,
            {},
            {
                preserveScroll: true,
                onFinish: () => {
                    setCancelling(false);
                    setConfirming(false);
                },
            },
        );
    }

    return (
        <AppLayout>
            <div className="mb-4 flex flex-wrap items-center gap-2 text-[11px] text-muted">
                <Link href="/executions" className="transition-colors hover:text-ink">
                    Executions
                </Link>
                <span className="text-muted/30">/</span>
                <span className="mono text-ink/80">{shortId(execution.id, 18)}</span>
            </div>

            <PageHeader
                eyebrow="Execution inspector"
                title={execution.workflow}
                description={`Run ${execution.id}`}
                actions={
                    <>
                        <button
                            type="button"
                            onClick={copyId}
                            className="flex items-center gap-1.5 rounded-lg border border-line bg-card px-3 py-2 text-[11.5px] font-medium text-muted transition-colors hover:bg-elevated hover:text-ink"
                        >
                            {copied ? (
                                <CheckCircleIcon className="size-3.5 text-success" />
                            ) : (
                                <CopyIcon className="size-3.5" />
                            )}
                            {copied ? 'Copied' : 'Copy ID'}
                        </button>
                        <RefreshButton only={['execution']} />
                        {execution.can_cancel && (
                            <button
                                type="button"
                                onClick={() => setConfirming(true)}
                                className="focus-ring rounded-lg border border-danger/30 bg-danger/10 px-3 py-2 text-[11.5px] font-semibold text-danger transition-colors hover:bg-danger/15"
                            >
                                Cancel run
                            </button>
                        )}
                    </>
                }
            />

            <div className="mb-5 flex flex-wrap items-center gap-3 rounded-xl border border-line bg-card px-4 py-3">
                <StatusBadge status={execution.status} />
                <span className="hidden h-4 w-px bg-line sm:block" />
                <span className="text-[11.5px] text-muted">
                    Started {formatShortDateTime(execution.started_at)} · {formatRelative(execution.started_at)}
                </span>
                {execution.finished_at && (
                    <>
                        <span className="hidden h-4 w-px bg-line sm:block" />
                        <span className="text-[11.5px] text-muted">
                            Finished {formatShortDateTime(execution.finished_at)}
                        </span>
                    </>
                )}
                <span className="ml-auto flex items-center gap-3 text-[11px] text-muted">
                    <span className="mono">{execution.queue}</span>
                    <span className="text-muted/30">·</span>
                    <span className="mono">{execution.connection}</span>
                </span>
            </div>

            <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_330px]">
                <div className="min-w-0">
                    <div className="panel overflow-hidden">
                        <div className="flex gap-1 overflow-x-auto border-b border-line/70 px-2 pt-2">
                            {tabs.map((item) => (
                                <button
                                    key={item.value}
                                    type="button"
                                    onClick={() => setTab(item.value)}
                                    className={cn(
                                        'relative flex shrink-0 items-center gap-1.5 rounded-t-lg px-3 py-2.5 text-[11.5px] font-medium transition-colors',
                                        tab === item.value ? 'bg-elevated/60 text-ink' : 'text-muted hover:text-ink',
                                    )}
                                >
                                    {item.label}
                                    {item.count && item.count(execution) > 0 && (
                                        <span className="rounded-full bg-white/[0.06] px-1.5 py-0.5 text-[9px] text-muted">
                                            {item.count(execution)}
                                        </span>
                                    )}
                                    {tab === item.value && (
                                        <span className="absolute inset-x-2 -bottom-px h-px bg-brand" />
                                    )}
                                </button>
                            ))}
                        </div>

                        <div className="p-5">
                            {tab === 'overview' && <Overview execution={execution} />}
                            {tab === 'steps' && <Steps execution={execution} />}
                            {tab === 'timeline' && <Timeline execution={execution} />}
                            {tab === 'logs' && <Logs execution={execution} />}
                            {tab === 'payloads' && <Payloads execution={execution} />}
                        </div>
                    </div>
                </div>

                <div className="space-y-5">
                    <section className="panel overflow-hidden">
                        <div className="border-b border-line/70 px-5 py-4">
                            <h2 className="text-[13px] font-semibold text-ink">Run details</h2>
                        </div>
                        <dl className="divide-y divide-line/50">
                            <Detail label="Status">
                                <StatusBadge status={execution.status} />
                            </Detail>
                            <Detail label="Duration">
                                <span className="text-ink">
                                    {execution.duration_ms === null
                                        ? 'In progress'
                                        : formatDuration(execution.duration_ms)}
                                </span>
                            </Detail>
                            <Detail label="Queue">
                                <span className="mono text-ink">{execution.queue}</span>
                            </Detail>
                            <Detail label="Connection">
                                <span className="mono text-ink">{execution.connection}</span>
                            </Detail>
                            <Detail label="Started">
                                <span className="text-ink">{formatDateTime(execution.started_at)}</span>
                            </Detail>
                            <Detail label="Finished">
                                <span className="text-ink">
                                    {execution.finished_at ? formatDateTime(execution.finished_at) : '—'}
                                </span>
                            </Detail>
                            <Detail label="Retries">
                                <span className="text-ink">{execution.retries}</span>
                            </Detail>
                            {execution.wake_at && (
                                <Detail label="Wake at">
                                    <span className="text-warning">{formatDateTime(execution.wake_at)}</span>
                                </Detail>
                            )}
                        </dl>
                    </section>

                    {execution.waiting_for.length > 0 && (
                        <section className="panel p-5">
                            <div className="flex items-center gap-2">
                                <ClockIcon className="size-4 text-warning" />
                                <h2 className="text-[13px] font-semibold text-ink">Waiting for</h2>
                            </div>
                            <div className="mt-3 flex flex-wrap gap-1.5">
                                {execution.waiting_for.map((item) => (
                                    <span
                                        key={item}
                                        className="rounded-md border border-warning/20 bg-warning/10 px-2 py-1 text-[10.5px] text-warning"
                                    >
                                        {item}
                                    </span>
                                ))}
                            </div>
                        </section>
                    )}

                    <section className="panel overflow-hidden">
                        <div className="border-b border-line/70 px-5 py-4">
                            <h2 className="text-[13px] font-semibold text-ink">Attributes</h2>
                        </div>
                        {execution.attributes.length === 0 ? (
                            <p className="px-5 py-5 text-[11.5px] text-muted/60">No run attributes were recorded.</p>
                        ) : (
                            <dl className="divide-y divide-line/50">
                                {execution.attributes.map((attribute) => (
                                    <Detail key={attribute.name} label={attribute.name}>
                                        <span className="mono text-ink">{attribute.value}</span>
                                    </Detail>
                                ))}
                            </dl>
                        )}
                    </section>
                </div>
            </div>

            <ConfirmDialog
                open={confirming}
                title="Cancel this execution?"
                description={
                    <>
                        This requests cancellation for run{' '}
                        <span className="mono text-ink">{shortId(execution.id, 18)}</span>. Work already in flight may
                        finish before the run stops. Cancellation is permanent.
                    </>
                }
                confirmLabel="Cancel execution"
                cancelLabel="Keep running"
                destructive
                processing={cancelling}
                onConfirm={cancel}
                onCancel={() => setConfirming(false)}
            />
        </AppLayout>
    );
}

function Detail({ label, children }: { label: string; children: ReactNode }) {
    return (
        <div className="flex items-start justify-between gap-3 px-5 py-3">
            <dt className="text-[10.5px] text-muted">{label}</dt>
            <dd className="max-w-[190px] text-right text-[11.5px] break-words">{children}</dd>
        </div>
    );
}

function Overview({ execution }: { execution: Execution }) {
    const completed = execution.steps.filter((step) => step.status === 'completed').length;
    const failed = execution.steps.filter((step) => step.status === 'failed').length;

    return (
        <div className="space-y-5">
            {execution.error && <ErrorDetails error={execution.error} />}

            <div className="grid gap-3 sm:grid-cols-3">
                <OverviewStat
                    label="Steps completed"
                    value={`${completed} / ${execution.steps.length}`}
                    tone="success"
                />
                <OverviewStat label="Failed steps" value={String(failed)} tone={failed > 0 ? 'danger' : 'default'} />
                <OverviewStat
                    label="Retries"
                    value={String(execution.retries)}
                    tone={execution.retries > 0 ? 'warning' : 'default'}
                />
            </div>

            <div>
                <h3 className="text-[11px] font-semibold tracking-wider text-muted uppercase">Latest activity</h3>
                <div className="mt-3 space-y-0">
                    {execution.steps.length === 0 ? (
                        <p className="rounded-xl border border-dashed border-line px-4 py-6 text-center text-[11.5px] text-muted/60">
                            No steps have been recorded for this run yet.
                        </p>
                    ) : (
                        execution.steps.slice(0, 6).map((step, index) => {
                            const meta = statusMeta(step.status);
                            return (
                                <div key={`${step.name}-${index}`} className="flex items-start gap-3 py-2.5">
                                    <span className={cn('mt-1.5 size-2 shrink-0 rounded-full', meta.dot)} />
                                    <div className="min-w-0 flex-1">
                                        <p className="text-[12px] font-medium text-ink">{step.name}</p>
                                        <p className="mono mt-0.5 text-[10px] text-muted/60">
                                            {step.kind}
                                            {step.duration_ms !== null ? ` · ${formatDuration(step.duration_ms)}` : ''}
                                        </p>
                                    </div>
                                    <span className="text-[10px] text-muted/50">{formatTime(step.started_at)}</span>
                                </div>
                            );
                        })
                    )}
                </div>
            </div>
        </div>
    );
}

function OverviewStat({
    label,
    value,
    tone,
}: {
    label: string;
    value: string;
    tone: 'default' | 'success' | 'danger' | 'warning';
}) {
    return (
        <div className="rounded-xl border border-line/70 bg-elevated/35 p-3.5">
            <p className="text-[9.5px] font-semibold tracking-wider text-muted/70 uppercase">{label}</p>
            <p
                className={cn(
                    'mt-1.5 text-[18px] font-semibold',
                    tone === 'default' && 'text-ink',
                    tone === 'success' && 'text-success',
                    tone === 'danger' && 'text-danger',
                    tone === 'warning' && 'text-warning',
                )}
            >
                {value}
            </p>
        </div>
    );
}

function ErrorDetails({ error }: { error: string }) {
    const [copied, setCopied] = useState(false);

    async function copy() {
        await copyText(error);
        setCopied(true);
        window.setTimeout(() => setCopied(false), 1_800);
    }

    return (
        <div className="rounded-xl border border-danger/25 bg-danger/[0.07] p-4">
            <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2 text-[11.5px] font-medium text-danger">
                    <AlertTriangleIcon className="size-4" />
                    Execution error
                </div>
                <button
                    type="button"
                    onClick={copy}
                    className="flex items-center gap-1.5 rounded-md px-2 py-1 text-[10.5px] text-danger/70 transition-colors hover:bg-danger/10 hover:text-danger"
                >
                    {copied ? <CheckCircleIcon className="size-3.5" /> : <CopyIcon className="size-3.5" />}
                    {copied ? 'Copied' : 'Copy'}
                </button>
            </div>
            <pre className="mono mt-2 max-h-48 overflow-auto text-[11px] leading-relaxed whitespace-pre-wrap text-danger/80">
                {error}
            </pre>
        </div>
    );
}

function Steps({ execution }: { execution: Execution }) {
    if (execution.steps.length === 0) {
        return (
            <EmptyState
                compact
                icon={<ExecutionsIcon className="size-5" />}
                title="No steps recorded"
                description="Step execution records will appear as the workflow progresses."
            />
        );
    }

    return (
        <div className="space-y-2.5">
            {execution.steps.map((step, index) => (
                <StepCard key={`${step.name}-${index}`} step={step} index={index} />
            ))}
        </div>
    );
}

function StepCard({ step, index }: { step: ExecutionStep; index: number }) {
    const [open, setOpen] = useState(index === 0);
    const meta = statusMeta(step.status);

    return (
        <div className="overflow-hidden rounded-xl border border-line/80 bg-elevated/25">
            <button
                type="button"
                onClick={() => setOpen((value) => !value)}
                className="flex w-full items-center gap-3 px-4 py-3 text-left transition-colors hover:bg-white/[0.02]"
            >
                <span className="mono flex size-6 shrink-0 items-center justify-center rounded-md border border-line bg-card text-[10px] text-muted">
                    {index + 1}
                </span>
                <span className={cn('size-2 shrink-0 rounded-full', meta.dot)} />
                <div className="min-w-0 flex-1">
                    <p className="truncate text-[12px] font-medium text-ink">{step.name}</p>
                    <p className="mono mt-0.5 text-[10px] text-muted/60">
                        {step.kind} · {step.tries} {step.tries === 1 ? 'try' : 'tries'}
                        {step.duration_ms !== null ? ` · ${formatDuration(step.duration_ms)}` : ''}
                    </p>
                </div>
                <StatusBadge status={step.status} dot={false} />
                <span className="text-[10px] text-muted/50">{formatTime(step.started_at)}</span>
                <span className={cn('text-[10px] text-muted/40 transition-transform', open && 'rotate-180')}>▾</span>
            </button>

            {open && (
                <div className="space-y-3 border-t border-line/60 px-4 py-3.5">
                    <div className="grid gap-2 text-[10.5px] sm:grid-cols-3">
                        <div>
                            <p className="text-muted/50">Started</p>
                            <p className="mt-0.5 text-ink">{formatShortDateTime(step.started_at)}</p>
                        </div>
                        <div>
                            <p className="text-muted/50">Finished</p>
                            <p className="mt-0.5 text-ink">
                                {step.finished_at ? formatShortDateTime(step.finished_at) : 'In progress'}
                            </p>
                        </div>
                        <div>
                            <p className="text-muted/50">Wake at</p>
                            <p className="mt-0.5 text-ink">{step.wake_at ? formatShortDateTime(step.wake_at) : '—'}</p>
                        </div>
                    </div>

                    {step.timed_out && (
                        <p className="rounded-lg border border-warning/20 bg-warning/[0.07] px-3 py-2 text-[10.5px] text-warning">
                            This wait completed without a stored output, which usually indicates the timeout elapsed.
                        </p>
                    )}

                    {step.error && (
                        <div className="rounded-lg border border-danger/20 bg-danger/[0.06] px-3 py-2">
                            <p className="text-[9.5px] font-semibold tracking-wider text-danger/80 uppercase">Error</p>
                            <pre className="mono mt-1 max-h-40 overflow-auto text-[10.5px] whitespace-pre-wrap text-danger/80">
                                {step.error}
                            </pre>
                        </div>
                    )}

                    <JsonViewer
                        value={step.output}
                        label="Step output"
                        maxHeight="220px"
                        emptyLabel="No output recorded"
                    />
                </div>
            )}
        </div>
    );
}

function Timeline({ execution }: { execution: Execution }) {
    if (execution.steps.length === 0) {
        return (
            <EmptyState
                compact
                icon={<ClockIcon className="size-5" />}
                title="Nothing to plot"
                description="A timeline appears once workflow steps have executed."
            />
        );
    }

    const start = Math.min(...execution.steps.map((step) => new Date(step.started_at).getTime()));
    const end = Math.max(
        ...execution.steps.map((step) =>
            step.finished_at ? new Date(step.finished_at).getTime() : new Date(step.started_at).getTime(),
        ),
    );
    const total = Math.max(1, end - start);

    return (
        <div>
            <div className="mb-4 flex items-center justify-between text-[10px] text-muted">
                <span>{formatShortDateTime(new Date(start).toISOString())}</span>
                <span>{formatDuration(total)}</span>
                <span>{formatShortDateTime(new Date(end).toISOString())}</span>
            </div>
            <div className="space-y-2">
                {execution.steps.map((step, index) => {
                    const stepStart = new Date(step.started_at).getTime();
                    const stepEnd = step.finished_at ? new Date(step.finished_at).getTime() : stepStart;
                    const left = ((stepStart - start) / total) * 100;
                    const width = Math.max(1.5, ((stepEnd - stepStart) / total) * 100);
                    const meta = statusMeta(step.status);

                    return (
                        <div key={`${step.name}-${index}`} className="group">
                            <div className="mb-1 flex items-center justify-between gap-2 text-[10.5px]">
                                <span className="flex min-w-0 items-center gap-1.5 text-muted">
                                    <span className={cn('size-1.5 shrink-0 rounded-full', meta.dot)} />
                                    <span className="truncate text-ink/90">{step.name}</span>
                                </span>
                                <span className="shrink-0 text-muted/60">
                                    {step.duration_ms !== null ? formatDuration(step.duration_ms) : 'active'}
                                </span>
                            </div>
                            <div className="relative h-5 overflow-hidden rounded-md bg-white/[0.03]">
                                <div
                                    className={cn(
                                        'absolute inset-y-0 rounded-md border',
                                        step.status === 'failed'
                                            ? 'border-danger/30 bg-danger/30'
                                            : step.status === 'completed'
                                              ? 'border-success/25 bg-success/25'
                                              : step.status === 'pending'
                                                ? 'border-warning/25 bg-warning/20'
                                                : 'border-brand/25 bg-brand/25',
                                    )}
                                    style={{ left: `${left}%`, width: `${Math.min(100 - left, width)}%` }}
                                    title={`${step.name}: ${formatDuration(step.duration_ms)}`}
                                />
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}

interface LogLine {
    timestamp: string;
    level: 'info' | 'warn' | 'error';
    message: string;
    step: string;
}

function buildLogs(execution: Execution): LogLine[] {
    const lines: LogLine[] = [];

    for (const step of execution.steps) {
        lines.push({
            timestamp: step.started_at,
            level: 'info',
            message: `Started ${step.kind} "${step.name}"`,
            step: step.name,
        });

        if (step.finished_at) {
            lines.push({
                timestamp: step.finished_at,
                level: step.status === 'failed' ? 'error' : 'info',
                message:
                    step.status === 'failed'
                        ? `${step.kind} "${step.name}" failed after ${step.tries} ${step.tries === 1 ? 'try' : 'tries'}`
                        : `${step.kind} "${step.name}" ${step.status}${step.duration_ms !== null ? ` in ${formatDuration(step.duration_ms)}` : ''}`,
                step: step.name,
            });
        }

        if (step.error) {
            lines.push({
                timestamp: step.finished_at ?? step.started_at,
                level: 'error',
                message: step.error,
                step: step.name,
            });
        }

        if (step.wake_at) {
            lines.push({
                timestamp: step.wake_at,
                level: 'warn',
                message: `${step.kind} "${step.name}" is waiting until ${formatShortDateTime(step.wake_at)}`,
                step: step.name,
            });
        }
    }

    return lines.sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());
}

function Logs({ execution }: { execution: Execution }) {
    const lines = buildLogs(execution);

    if (lines.length === 0) {
        return (
            <EmptyState
                compact
                icon={<LogsIcon className="size-5" />}
                title="No execution events"
                description="Events are derived from the recorded workflow steps."
            />
        );
    }

    return (
        <div className="overflow-hidden rounded-xl border border-line bg-[#0D1020]">
            <div className="flex items-center justify-between border-b border-line/60 px-4 py-2">
                <span className="mono text-[10px] tracking-wider text-muted uppercase">Execution events</span>
                <span className="text-[10px] text-muted/50">{lines.length} entries</span>
            </div>
            <div className="mono divide-y divide-line/30">
                {lines.map((line, index) => (
                    <div
                        key={index}
                        className="flex gap-3 px-4 py-1.5 text-[11px] leading-relaxed hover:bg-white/[0.02]"
                    >
                        <span className="w-16 shrink-0 text-muted/40">{formatTime(line.timestamp)}</span>
                        <span
                            className={cn(
                                'w-10 shrink-0 text-[9.5px] font-semibold uppercase',
                                line.level === 'error'
                                    ? 'text-danger'
                                    : line.level === 'warn'
                                      ? 'text-warning'
                                      : 'text-info',
                            )}
                        >
                            {line.level}
                        </span>
                        <span className="min-w-0 flex-1 break-words text-[#B8C0D9]">{line.message}</span>
                    </div>
                ))}
            </div>
        </div>
    );
}

function Payloads({ execution }: { execution: Execution }) {
    return (
        <div className="grid gap-4 lg:grid-cols-2">
            <div>
                <h3 className="mb-2 flex items-center gap-1.5 text-[11px] font-semibold tracking-wider text-muted uppercase">
                    <WorkersIcon className="size-3.5" />
                    Input
                </h3>
                <JsonViewer
                    value={execution.input}
                    label="Run input"
                    maxHeight="420px"
                    emptyLabel="No input captured"
                />
            </div>
            <div>
                <h3 className="mb-2 flex items-center gap-1.5 text-[11px] font-semibold tracking-wider text-muted uppercase">
                    <CheckCircleIcon className="size-3.5" />
                    Output
                </h3>
                <JsonViewer
                    value={execution.output}
                    label="Run output"
                    maxHeight="420px"
                    emptyLabel="No output recorded for this run"
                />
            </div>
        </div>
    );
}
