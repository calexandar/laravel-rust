import { Link, router } from '@inertiajs/react';
import { FormEvent, useState, type ReactNode } from 'react';

import AppLayout from '../layouts/AppLayout';
import EmptyState from '../components/EmptyState';
import PageHeader from '../components/PageHeader';
import StatusBadge from '../components/StatusBadge';
import { ArrowRightIcon, ExecutionsIcon, LogsIcon, SearchIcon, WorkflowsIcon, WorkersIcon } from '../components/icons';
import { cn } from '../lib/cn';
import { formatNumber, formatPercent, formatRelative, formatShortDateTime, shortId } from '../lib/format';
import type { QueueSummary, WorkflowRun, WorkflowStat } from '../types';

interface SearchResults {
    query: string;
    workflows: WorkflowStat[];
    executions: WorkflowRun[];
    logs: Array<{ run_id: string; workflow: string; message: string; timestamp: string }>;
    queues: QueueSummary[];
}

export default function Search({ results }: { results: SearchResults }) {
    const [query, setQuery] = useState(results.query);

    const total = results.workflows.length + results.executions.length + results.logs.length + results.queues.length;

    function submit(event: FormEvent) {
        event.preventDefault();
        router.get('/search', query.trim() ? { q: query.trim() } : {}, { preserveState: true });
    }

    return (
        <AppLayout>
            <PageHeader
                eyebrow="Search"
                title="Search the console"
                description="Find workflow definitions, execution runs, failure events, and queues by name or identifier."
            />

            <form onSubmit={submit} className="panel mb-6 p-4">
                <div className="relative">
                    <SearchIcon className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-muted/60" />
                    <input
                        autoFocus
                        value={query}
                        onChange={(event) => setQuery(event.target.value)}
                        placeholder="Search workflows, run IDs, errors, queues…"
                        className="focus-ring h-12 w-full rounded-xl border border-line bg-canvas pr-24 pl-11 text-[13px] text-ink placeholder:text-muted/50"
                    />
                    <button
                        type="submit"
                        className="focus-ring absolute top-1/2 right-2 -translate-y-1/2 rounded-lg bg-brand px-3.5 py-2 text-[11.5px] font-semibold text-white transition-opacity hover:opacity-90"
                    >
                        Search
                    </button>
                </div>
            </form>

            {!results.query ? (
                <EmptyState
                    icon={<SearchIcon className="size-5" />}
                    title="Start with a name or identifier"
                    description="Search across every workflow name, execution ID, step error, and queue label."
                />
            ) : total === 0 ? (
                <EmptyState
                    icon={<SearchIcon className="size-5" />}
                    title={`No results for “${results.query}”`}
                    description="Try a shorter term, an execution ID prefix, or a workflow name."
                />
            ) : (
                <div className="space-y-5">
                    <p className="text-[11px] text-muted">
                        {formatNumber(total)} result{total === 1 ? '' : 's'} for{' '}
                        <span className="text-ink">“{results.query}”</span>
                    </p>

                    {results.workflows.length > 0 && (
                        <section className="panel overflow-hidden">
                            <GroupHeader
                                icon={<WorkflowsIcon className="size-4" />}
                                title="Workflows"
                                count={results.workflows.length}
                            />
                            <div className="divide-y divide-line/50">
                                {results.workflows.map((workflow) => (
                                    <Link
                                        key={workflow.workflow}
                                        href={`/workflows/${encodeURIComponent(workflow.workflow)}`}
                                        className="group flex items-center gap-3 px-5 py-3 transition-colors hover:bg-white/[0.025]"
                                    >
                                        <div className="flex size-8 items-center justify-center rounded-lg border border-line bg-elevated text-muted">
                                            <WorkflowsIcon className="size-4" />
                                        </div>
                                        <div className="min-w-0 flex-1">
                                            <p className="truncate text-[12px] font-medium text-ink group-hover:text-brand">
                                                {workflow.workflow}
                                            </p>
                                            <p className="mt-0.5 text-[10px] text-muted">
                                                {workflow.total} runs · {formatPercent(workflow.success_rate, 0)}{' '}
                                                success
                                            </p>
                                        </div>
                                        <ArrowRightIcon className="size-3.5 text-muted/25 group-hover:text-brand" />
                                    </Link>
                                ))}
                            </div>
                        </section>
                    )}

                    {results.executions.length > 0 && (
                        <section className="panel overflow-hidden">
                            <GroupHeader
                                icon={<ExecutionsIcon className="size-4" />}
                                title="Executions"
                                count={results.executions.length}
                            />
                            <div className="divide-y divide-line/50">
                                {results.executions.map((run) => (
                                    <Link
                                        key={run.id}
                                        href={`/executions/${run.id}`}
                                        className="group flex items-center gap-3 px-5 py-3 transition-colors hover:bg-white/[0.025]"
                                    >
                                        <div className="min-w-0 flex-1">
                                            <p className="truncate text-[12px] font-medium text-ink group-hover:text-brand">
                                                {run.workflow}
                                            </p>
                                            <p className="mono mt-0.5 text-[10px] text-muted/60">
                                                {shortId(run.id, 22)}
                                            </p>
                                        </div>
                                        <StatusBadge status={run.status} />
                                        <span className="w-20 text-right text-[10px] text-muted">
                                            {formatRelative(run.created_at)}
                                        </span>
                                    </Link>
                                ))}
                            </div>
                        </section>
                    )}

                    {results.logs.length > 0 && (
                        <section className="panel overflow-hidden">
                            <GroupHeader
                                icon={<LogsIcon className="size-4" />}
                                title="Events"
                                count={results.logs.length}
                            />
                            <div className="divide-y divide-line/50">
                                {results.logs.map((log, index) => (
                                    <Link
                                        key={`${log.run_id}-${index}`}
                                        href={`/executions/${log.run_id}`}
                                        className="group block px-5 py-3 transition-colors hover:bg-white/[0.025]"
                                    >
                                        <div className="flex items-center justify-between gap-3">
                                            <p className="text-[11.5px] text-ink/90 group-hover:text-brand">
                                                {log.message}
                                            </p>
                                            <span className="shrink-0 text-[10px] text-muted/60">
                                                {formatShortDateTime(log.timestamp)}
                                            </span>
                                        </div>
                                        <p className="mt-0.5 text-[10px] text-muted/50">{log.workflow}</p>
                                    </Link>
                                ))}
                            </div>
                        </section>
                    )}

                    {results.queues.length > 0 && (
                        <section className="panel overflow-hidden">
                            <GroupHeader
                                icon={<WorkersIcon className="size-4" />}
                                title="Queues"
                                count={results.queues.length}
                            />
                            <div className="divide-y divide-line/50">
                                {results.queues.map((queue) => (
                                    <Link
                                        key={queue.queue}
                                        href="/workers"
                                        className="group flex items-center gap-3 px-5 py-3 transition-colors hover:bg-white/[0.025]"
                                    >
                                        <span
                                            className={cn(
                                                'size-2 rounded-full',
                                                queue.load === 'backlogged'
                                                    ? 'bg-danger'
                                                    : queue.load === 'active'
                                                      ? 'bg-success'
                                                      : 'bg-slate-500',
                                            )}
                                        />
                                        <span className="mono text-[11.5px] text-ink group-hover:text-brand">
                                            {queue.queue}
                                        </span>
                                        <span className="ml-auto text-[10.5px] text-muted">
                                            {queue.pending} pending · {queue.failed} failed
                                        </span>
                                    </Link>
                                ))}
                            </div>
                        </section>
                    )}
                </div>
            )}
        </AppLayout>
    );
}

function GroupHeader({ icon, title, count }: { icon: ReactNode; title: string; count: number }) {
    return (
        <div className="flex items-center gap-2 border-b border-line/70 px-5 py-3">
            <span className="text-muted">{icon}</span>
            <h2 className="text-[12.5px] font-semibold text-ink">{title}</h2>
            <span className="rounded-full bg-white/[0.05] px-1.5 py-0.5 text-[9.5px] text-muted">{count}</span>
        </div>
    );
}
