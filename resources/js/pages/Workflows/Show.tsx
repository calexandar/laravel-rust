import { Link } from '@inertiajs/react';

import AppLayout from '../../layouts/AppLayout';
import ExecutionTable from '../../components/ExecutionTable';
import MetricCard from '../../components/MetricCard';
import PageHeader from '../../components/PageHeader';
import RefreshButton from '../../components/RefreshButton';
import { CheckCircleIcon, ExecutionsIcon, FailedIcon, SparkIcon, WorkflowsIcon } from '../../components/icons';
import { cn } from '../../lib/cn';
import { formatNumber, formatPercent, formatRelative } from '../../lib/format';
import type { WorkflowRun, WorkflowStat } from '../../types';

interface WorkflowShowProps {
    workflow: WorkflowStat;
    executions: WorkflowRun[];
}

export default function WorkflowShow({ workflow, executions }: WorkflowShowProps) {
    const queueCounts = executions.reduce<Record<string, number>>((carry, execution) => {
        carry[execution.queue] = (carry[execution.queue] ?? 0) + 1;
        return carry;
    }, {});
    const queues = Object.entries(queueCounts).sort((a, b) => b[1] - a[1]);
    const distribution = [
        { label: 'Completed', value: workflow.completed, className: 'bg-success' },
        { label: 'Failed', value: workflow.failed, className: 'bg-danger' },
        { label: 'Active', value: workflow.active, className: 'bg-info' },
        { label: 'Cancelled', value: workflow.cancelled, className: 'bg-slate-500' },
    ];

    return (
        <AppLayout>
            <div className="mb-4 flex items-center gap-2 text-[11px] text-muted">
                <Link href="/workflows" className="transition-colors hover:text-ink">
                    Workflows
                </Link>
                <span className="text-muted/30">/</span>
                <span className="text-ink/80">{workflow.workflow}</span>
            </div>

            <PageHeader
                eyebrow="Workflow"
                title={workflow.workflow}
                description="Execution history and reliability for this workflow definition."
                actions={
                    <>
                        <Link
                            href={`/executions?workflow=${encodeURIComponent(workflow.workflow)}`}
                            className="focus-ring rounded-lg border border-line bg-card px-3 py-2 text-[11.5px] font-medium text-muted transition-colors hover:bg-elevated hover:text-ink"
                        >
                            Filter executions
                        </Link>
                        <RefreshButton />
                    </>
                }
            />

            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <MetricCard
                    label="Total runs"
                    value={formatNumber(workflow.total)}
                    icon={<ExecutionsIcon className="size-[18px]" />}
                    change={null}
                    hint={`Last run ${formatRelative(workflow.last_run_at)}`}
                    tone="brand"
                />
                <MetricCard
                    label="Success rate"
                    value={formatPercent(workflow.success_rate)}
                    icon={<CheckCircleIcon className="size-[18px]" />}
                    change={null}
                    hint={`${formatNumber(workflow.completed)} completed`}
                    tone="success"
                />
                <MetricCard
                    label="Failed"
                    value={formatNumber(workflow.failed)}
                    icon={<FailedIcon className="size-[18px]" />}
                    change={null}
                    hint="Across all recorded runs"
                    tone="danger"
                />
                <MetricCard
                    label="In flight"
                    value={formatNumber(workflow.active)}
                    icon={<SparkIcon className="size-[18px]" />}
                    change={null}
                    hint="Pending, running, or waiting"
                    tone="info"
                />
            </div>

            <div className="mt-5 grid gap-5 lg:grid-cols-[minmax(0,1fr)_320px]">
                <section className="panel overflow-hidden">
                    <div className="flex items-start justify-between gap-3 border-b border-line/70 px-5 py-4">
                        <div className="flex items-start gap-2.5">
                            <WorkflowsIcon className="mt-0.5 size-4 text-muted" />
                            <div>
                                <h2 className="text-[13.5px] font-semibold text-ink">Recent executions</h2>
                                <p className="mt-0.5 text-[10.5px] text-muted">Latest 12 runs for this workflow</p>
                            </div>
                        </div>
                        <Link
                            href={`/executions?workflow=${encodeURIComponent(workflow.workflow)}`}
                            className="text-[11px] font-medium text-brand hover:text-[#9B84FF]"
                        >
                            View all
                        </Link>
                    </div>
                    <ExecutionTable
                        executions={executions}
                        showWorkflow={false}
                        emptyTitle="No runs recorded"
                        emptyDescription="This workflow has not been dispatched yet."
                    />
                </section>

                <div className="space-y-5">
                    <section className="panel p-5">
                        <h2 className="text-[13.5px] font-semibold text-ink">Execution distribution</h2>
                        <p className="mt-0.5 text-[10.5px] text-muted">Every outcome recorded for this definition</p>

                        <div className="mt-4 flex h-2.5 overflow-hidden rounded-full bg-white/[0.05]">
                            {distribution.map((item) =>
                                item.value > 0 ? (
                                    <div
                                        key={item.label}
                                        className={item.className}
                                        style={{ width: `${(item.value / Math.max(1, workflow.total)) * 100}%` }}
                                        title={`${item.label}: ${item.value}`}
                                    />
                                ) : null,
                            )}
                        </div>

                        <div className="mt-4 space-y-2.5">
                            {distribution.map((item) => (
                                <div key={item.label} className="flex items-center gap-2.5 text-[11.5px]">
                                    <span className={cn('size-2 rounded-full', item.className)} />
                                    <span className="flex-1 text-muted">{item.label}</span>
                                    <span className="font-medium text-ink">{formatNumber(item.value)}</span>
                                </div>
                            ))}
                        </div>
                    </section>

                    <section className="panel p-5">
                        <h2 className="text-[13.5px] font-semibold text-ink">Routing</h2>
                        <p className="mt-0.5 text-[10.5px] text-muted">Queues observed in recent runs</p>
                        {queues.length === 0 ? (
                            <p className="mt-4 text-[11.5px] text-muted/60">No queue data yet.</p>
                        ) : (
                            <div className="mt-3 space-y-2">
                                {queues.map(([queue, count]) => (
                                    <div
                                        key={queue}
                                        className="flex items-center justify-between rounded-lg border border-line/70 bg-elevated/40 px-3 py-2"
                                    >
                                        <span className="mono text-[11px] text-muted">{queue}</span>
                                        <span className="text-[10px] text-muted/50">{count} runs</span>
                                    </div>
                                ))}
                            </div>
                        )}
                    </section>
                </div>
            </div>
        </AppLayout>
    );
}
