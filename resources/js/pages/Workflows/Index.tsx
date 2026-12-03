import { Link, router } from '@inertiajs/react';
import { FormEvent, useState } from 'react';

import AppLayout from '../../layouts/AppLayout';
import EmptyState from '../../components/EmptyState';
import PageHeader from '../../components/PageHeader';
import RefreshButton from '../../components/RefreshButton';
import { ArrowRightIcon, SearchIcon, WorkflowsIcon } from '../../components/icons';
import { cn } from '../../lib/cn';
import { formatNumber, formatPercent, formatRelative } from '../../lib/format';
import type { WorkflowStat } from '../../types';

interface WorkflowsIndexProps {
    workflows: WorkflowStat[];
    search: string;
}

export default function WorkflowsIndex({ workflows, search }: WorkflowsIndexProps) {
    const [query, setQuery] = useState(search);

    const totals = workflows.reduce(
        (carry, workflow) => ({
            runs: carry.runs + workflow.total,
            active: carry.active + workflow.active,
            failed: carry.failed + workflow.failed,
        }),
        { runs: 0, active: 0, failed: 0 },
    );

    function submit(event: FormEvent) {
        event.preventDefault();
        router.get('/workflows', query ? { search: query } : {}, { preserveState: true, replace: true });
    }

    return (
        <AppLayout>
            <PageHeader
                eyebrow="Catalog"
                title="Workflows"
                description="Registered workflow definitions and their aggregate execution health."
                actions={<RefreshButton />}
            />

            <div className="mb-5 grid gap-4 sm:grid-cols-3">
                <Summary label="Workflow definitions" value={formatNumber(workflows.length)} />
                <Summary label="Executions tracked" value={formatNumber(totals.runs)} />
                <Summary
                    label="Active / failed"
                    value={`${formatNumber(totals.active)} / ${formatNumber(totals.failed)}`}
                    accent={totals.failed > 0 ? 'danger' : 'success'}
                />
            </div>

            <div className="panel overflow-hidden">
                <div className="flex flex-col gap-3 border-b border-line/70 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h2 className="text-[13.5px] font-semibold text-ink">All workflows</h2>
                        <p className="mt-0.5 text-[10.5px] text-muted">Aggregated from every recorded workflow run</p>
                    </div>
                    <form onSubmit={submit} className="relative w-full sm:w-64">
                        <SearchIcon className="pointer-events-none absolute top-1/2 left-3 size-3.5 -translate-y-1/2 text-muted/60" />
                        <input
                            value={query}
                            onChange={(event) => setQuery(event.target.value)}
                            placeholder="Filter workflows…"
                            className="focus-ring h-9 w-full rounded-lg border border-line bg-canvas pr-3 pl-9 text-[12px] text-ink placeholder:text-muted/50"
                        />
                    </form>
                </div>

                {workflows.length === 0 ? (
                    <EmptyState
                        icon={<WorkflowsIcon className="size-5" />}
                        title={search ? 'No matching workflows' : 'No workflows yet'}
                        description={
                            search
                                ? 'Try a different name or clear the filter.'
                                : 'Workflow definitions appear here after their first execution.'
                        }
                        action={
                            search ? (
                                <button
                                    type="button"
                                    onClick={() => {
                                        setQuery('');
                                        router.get('/workflows');
                                    }}
                                    className="rounded-lg border border-line px-3 py-1.5 text-[11.5px] font-medium text-muted hover:text-ink"
                                >
                                    Clear filter
                                </button>
                            ) : undefined
                        }
                    />
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[760px] text-left">
                            <thead>
                                <tr className="border-b border-line/70 text-[10px] font-semibold tracking-[0.12em] text-muted/70 uppercase">
                                    <th className="px-5 py-3">Workflow</th>
                                    <th className="px-5 py-3">Runs</th>
                                    <th className="px-5 py-3">Success rate</th>
                                    <th className="px-5 py-3">Failed</th>
                                    <th className="px-5 py-3">Active</th>
                                    <th className="px-5 py-3">Last run</th>
                                    <th className="w-10 px-3 py-3" />
                                </tr>
                            </thead>
                            <tbody>
                                {workflows.map((workflow) => (
                                    <tr
                                        key={workflow.workflow}
                                        className="group border-b border-line/50 transition-colors last:border-0 hover:bg-white/[0.025]"
                                    >
                                        <td className="px-5 py-4">
                                            <Link
                                                href={`/workflows/${encodeURIComponent(workflow.workflow)}`}
                                                className="flex items-center gap-3"
                                            >
                                                <div className="flex size-8 items-center justify-center rounded-lg border border-line bg-elevated text-muted">
                                                    <WorkflowsIcon className="size-4" />
                                                </div>
                                                <span className="text-[12.5px] font-medium text-ink group-hover:text-brand">
                                                    {workflow.workflow}
                                                </span>
                                            </Link>
                                        </td>
                                        <td className="px-5 py-4 text-[12px] text-muted">
                                            {formatNumber(workflow.total)}
                                        </td>
                                        <td className="px-5 py-4">
                                            <div className="flex items-center gap-2.5">
                                                <div className="h-1.5 w-24 overflow-hidden rounded-full bg-white/[0.06]">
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
                                                <span className="w-10 text-[11px] text-muted">
                                                    {formatPercent(workflow.success_rate, 0)}
                                                </span>
                                            </div>
                                        </td>
                                        <td className="px-5 py-4">
                                            <span
                                                className={cn(
                                                    'text-[12px]',
                                                    workflow.failed > 0 ? 'text-danger' : 'text-muted/50',
                                                )}
                                            >
                                                {formatNumber(workflow.failed)}
                                            </span>
                                        </td>
                                        <td className="px-5 py-4">
                                            <span
                                                className={cn(
                                                    'text-[12px]',
                                                    workflow.active > 0 ? 'text-info' : 'text-muted/50',
                                                )}
                                            >
                                                {formatNumber(workflow.active)}
                                            </span>
                                        </td>
                                        <td className="px-5 py-4 text-[11.5px] text-muted">
                                            {formatRelative(workflow.last_run_at)}
                                        </td>
                                        <td className="px-3 py-4">
                                            <Link href={`/workflows/${encodeURIComponent(workflow.workflow)}`}>
                                                <ArrowRightIcon className="size-3.5 text-muted/30 transition-colors group-hover:text-brand" />
                                            </Link>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </AppLayout>
    );
}

function Summary({
    label,
    value,
    accent = 'default',
}: {
    label: string;
    value: string;
    accent?: 'default' | 'success' | 'danger';
}) {
    return (
        <div className="panel px-5 py-4">
            <p className="text-[10px] font-semibold tracking-[0.14em] text-muted uppercase">{label}</p>
            <p
                className={cn(
                    'mt-2 text-[22px] font-semibold tracking-tight',
                    accent === 'success' && 'text-success',
                    accent === 'danger' && 'text-danger',
                    accent === 'default' && 'text-ink',
                )}
            >
                {value}
            </p>
        </div>
    );
}
