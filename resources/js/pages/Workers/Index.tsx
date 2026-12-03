import AppLayout from '../../layouts/AppLayout';
import EmptyState from '../../components/EmptyState';
import MetricCard from '../../components/MetricCard';
import PageHeader from '../../components/PageHeader';
import RefreshButton from '../../components/RefreshButton';
import { ClockIcon, DatabaseIcon, FailedIcon, WorkersIcon } from '../../components/icons';
import { cn } from '../../lib/cn';
import { formatCompact, formatNumber } from '../../lib/format';
import type { QueueSummary, QueueTotals } from '../../types';

interface WorkersIndexProps {
    queues: QueueSummary[];
    totals: QueueTotals;
}

const loadStyles: Record<string, { label: string; className: string; dot: string }> = {
    idle: { label: 'Idle', className: 'border-slate-500/20 bg-slate-500/10 text-slate-300', dot: 'bg-slate-400' },
    active: { label: 'Active', className: 'border-success/20 bg-success/10 text-success', dot: 'bg-success' },
    backlogged: { label: 'Backlogged', className: 'border-danger/20 bg-danger/10 text-danger', dot: 'bg-danger' },
};

export default function WorkersIndex({ queues, totals }: WorkersIndexProps) {
    const busiest = Math.max(1, ...queues.map((queue) => queue.pending + queue.reserved));

    return (
        <AppLayout>
            <PageHeader
                eyebrow="Infrastructure"
                title="Queues & workers"
                description="Queue depth and in-flight workflow leases. Worker heartbeats are not reported by this application."
                actions={<RefreshButton />}
            />

            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <MetricCard
                    label="Pending jobs"
                    value={formatCompact(totals.pending)}
                    icon={<ClockIcon className="size-[18px]" />}
                    change={null}
                    hint="Waiting for a worker"
                    tone="brand"
                />
                <MetricCard
                    label="Reserved jobs"
                    value={formatCompact(totals.reserved)}
                    icon={<WorkersIcon className="size-[18px]" />}
                    change={null}
                    hint="Currently leased"
                    tone="info"
                />
                <MetricCard
                    label="Active workflows"
                    value={formatCompact(totals.active_runs)}
                    icon={<DatabaseIcon className="size-[18px]" />}
                    change={null}
                    hint="Across pending and running runs"
                    tone="success"
                />
                <MetricCard
                    label="Failed jobs"
                    value={formatCompact(totals.failed)}
                    icon={<FailedIcon className="size-[18px]" />}
                    change={null}
                    hint="Stored in failed_jobs"
                    tone="danger"
                />
            </div>

            <div className="mt-5 grid gap-5 xl:grid-cols-[minmax(0,1fr)_340px]">
                <section className="panel overflow-hidden">
                    <div className="flex items-start justify-between gap-3 border-b border-line/70 px-5 py-4">
                        <div>
                            <h2 className="text-[13.5px] font-semibold text-ink">Queue depth</h2>
                            <p className="mt-0.5 text-[10.5px] text-muted">
                                {queues.length === 0
                                    ? 'No queue activity recorded'
                                    : `${queues.length} queue${queues.length === 1 ? '' : 's'} observed`}
                            </p>
                        </div>
                    </div>

                    {queues.length === 0 ? (
                        <EmptyState
                            icon={<WorkersIcon className="size-5" />}
                            title="Queues are empty"
                            description="Queued jobs, reserved leases, and failed jobs will appear here once work is dispatched."
                        />
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full min-w-[680px] text-left">
                                <thead>
                                    <tr className="border-b border-line/70 text-[10px] font-semibold tracking-[0.12em] text-muted/70 uppercase">
                                        <th className="px-5 py-3">Queue</th>
                                        <th className="px-5 py-3">Load</th>
                                        <th className="px-5 py-3">Pending</th>
                                        <th className="px-5 py-3">Reserved</th>
                                        <th className="px-5 py-3">Active runs</th>
                                        <th className="px-5 py-3">Failed</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {queues.map((queue) => {
                                        const load = loadStyles[queue.load] ?? loadStyles.idle;
                                        const depth = queue.pending + queue.reserved;
                                        return (
                                            <tr
                                                key={queue.queue}
                                                className="border-b border-line/50 last:border-0 hover:bg-white/[0.02]"
                                            >
                                                <td className="px-5 py-4">
                                                    <div className="flex items-center gap-2.5">
                                                        <span className={cn('size-2 rounded-full', load.dot)} />
                                                        <span className="mono text-[12px] text-ink">{queue.queue}</span>
                                                    </div>
                                                    <div className="mt-2 flex items-center gap-2">
                                                        <div className="h-1 w-24 overflow-hidden rounded-full bg-white/[0.06]">
                                                            <div
                                                                className={cn(
                                                                    'h-full rounded-full',
                                                                    queue.load === 'backlogged'
                                                                        ? 'bg-danger'
                                                                        : queue.load === 'active'
                                                                          ? 'bg-success'
                                                                          : 'bg-slate-500',
                                                                )}
                                                                style={{
                                                                    width: `${Math.min(100, (depth / busiest) * 100)}%`,
                                                                }}
                                                            />
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="px-5 py-4">
                                                    <span
                                                        className={cn(
                                                            'rounded-full border px-2.5 py-1 text-[10.5px] font-medium',
                                                            load.className,
                                                        )}
                                                    >
                                                        {load.label}
                                                    </span>
                                                </td>
                                                <td className="px-5 py-4 text-[12px] text-ink">
                                                    {formatNumber(queue.pending)}
                                                </td>
                                                <td className="px-5 py-4 text-[12px] text-muted">
                                                    {formatNumber(queue.reserved)}
                                                </td>
                                                <td className="px-5 py-4 text-[12px] text-muted">
                                                    {formatNumber(queue.active_runs)}
                                                </td>
                                                <td className="px-5 py-4">
                                                    <span
                                                        className={cn(
                                                            'text-[12px]',
                                                            queue.failed > 0 ? 'text-danger' : 'text-muted/50',
                                                        )}
                                                    >
                                                        {formatNumber(queue.failed)}
                                                    </span>
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    )}
                </section>

                <section className="panel p-5">
                    <div className="flex items-center gap-2">
                        <WorkersIcon className="size-4 text-muted" />
                        <h2 className="text-[13px] font-semibold text-ink">How this is measured</h2>
                    </div>
                    <div className="mt-4 space-y-3 text-[11.5px] leading-relaxed text-muted">
                        <p>
                            Queue depth is read from the <code className="mono text-ink/80">jobs</code> and{' '}
                            <code className="mono text-ink/80">failed_jobs</code> tables.
                        </p>
                        <p>
                            Active workflow counts come from runs in <code className="mono text-ink/80">pending</code>,{' '}
                            <code className="mono text-ink/80">running</code>, or{' '}
                            <code className="mono text-ink/80">waiting</code> state.
                        </p>
                        <div className="rounded-lg border border-warning/20 bg-warning/[0.06] px-3 py-2.5 text-[10.5px] text-warning/90">
                            This installation does not register worker heartbeats, so online/offline worker counts are
                            intentionally omitted.
                        </div>
                    </div>
                </section>
            </div>
        </AppLayout>
    );
}
