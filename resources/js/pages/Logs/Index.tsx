import { Link, router } from '@inertiajs/react';
import { Fragment, FormEvent, useState } from 'react';

import AppLayout from '../../layouts/AppLayout';
import EmptyState from '../../components/EmptyState';
import PageHeader from '../../components/PageHeader';
import RefreshButton from '../../components/RefreshButton';
import { LogsIcon, SearchIcon } from '../../components/icons';
import { cn } from '../../lib/cn';
import { formatShortDateTime, shortId } from '../../lib/format';
import { statusMeta } from '../../lib/status';
import type { LogEntry } from '../../types';

interface LogsIndexProps {
    logs: LogEntry[];
    workflows: string[];
    levels: string[];
    filters: {
        search: string;
        level: string | null;
        workflow: string | null;
        run: string | null;
        range: string | null;
    };
}

export default function LogsIndex({ logs, workflows, levels, filters }: LogsIndexProps) {
    const [query, setQuery] = useState(filters.search);
    const [level, setLevel] = useState(filters.level ?? '');
    const [workflow, setWorkflow] = useState(filters.workflow ?? '');
    const [run, setRun] = useState(filters.run ?? '');
    const [range, setRange] = useState(filters.range ?? '');
    const [expanded, setExpanded] = useState<string | null>(null);

    const counts = logs.reduce<Record<string, number>>((carry, log) => {
        carry[log.level] = (carry[log.level] ?? 0) + 1;
        return carry;
    }, {});

    function submit(event: FormEvent) {
        event.preventDefault();
        const params: Record<string, string> = {};
        if (query.trim()) params.search = query.trim();
        if (level) params.level = level;
        if (workflow) params.workflow = workflow;
        if (run.trim()) params.run = run.trim();
        if (range) params.range = range;
        router.get('/logs', params, { preserveState: true, replace: true, preserveScroll: true });
    }

    return (
        <AppLayout>
            <PageHeader
                eyebrow="Observability"
                title="Logs"
                description="Execution events reconstructed from recorded workflow steps. This installation does not persist application log files."
                actions={<RefreshButton only={['logs', 'workflows', 'filters']} />}
            />

            <form onSubmit={submit} className="panel mb-5 flex flex-col gap-3 p-4 lg:flex-row lg:items-center">
                <div className="relative flex-1">
                    <SearchIcon className="pointer-events-none absolute top-1/2 left-3 size-3.5 -translate-y-1/2 text-muted/60" />
                    <input
                        value={query}
                        onChange={(event) => setQuery(event.target.value)}
                        placeholder="Search step, error, workflow, or run ID…"
                        className="focus-ring h-9 w-full rounded-lg border border-line bg-canvas pr-3 pl-9 text-[12px] text-ink placeholder:text-muted/50"
                    />
                </div>
                <select
                    value={level}
                    onChange={(event) => setLevel(event.target.value)}
                    className="focus-ring h-9 rounded-lg border border-line bg-canvas px-3 text-[12px] text-ink"
                >
                    <option value="">All levels</option>
                    {levels.map((value) => (
                        <option key={value} value={value}>
                            {value[0].toUpperCase() + value.slice(1)}
                        </option>
                    ))}
                </select>
                <select
                    value={workflow}
                    onChange={(event) => setWorkflow(event.target.value)}
                    className="focus-ring h-9 max-w-[220px] rounded-lg border border-line bg-canvas px-3 text-[12px] text-ink"
                >
                    <option value="">All workflows</option>
                    {workflows.map((value) => (
                        <option key={value} value={value}>
                            {value}
                        </option>
                    ))}
                </select>
                <input
                    value={run}
                    onChange={(event) => setRun(event.target.value)}
                    placeholder="Execution ID"
                    className="focus-ring mono h-9 rounded-lg border border-line bg-canvas px-3 text-[11px] text-ink placeholder:text-muted/50"
                />
                <select
                    value={range}
                    onChange={(event) => setRange(event.target.value)}
                    className="focus-ring h-9 rounded-lg border border-line bg-canvas px-3 text-[12px] text-ink"
                >
                    <option value="">Any time</option>
                    <option value="1h">Last hour</option>
                    <option value="6h">Last 6 hours</option>
                    <option value="24h">Last 24 hours</option>
                    <option value="7d">Last 7 days</option>
                    <option value="30d">Last 30 days</option>
                </select>
                <button
                    type="submit"
                    className="focus-ring h-9 rounded-lg bg-brand px-3.5 text-[11.5px] font-semibold text-white transition-opacity hover:opacity-90"
                >
                    Apply
                </button>
            </form>

            <div className="mb-4 flex flex-wrap items-center gap-2">
                {(['info', 'warn', 'error'] as const).map((value) => (
                    <span
                        key={value}
                        className={cn(
                            'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10.5px] font-medium capitalize',
                            statusMeta(value).badge,
                        )}
                    >
                        <span className={cn('size-1.5 rounded-full', statusMeta(value).dot)} />
                        {value} · {counts[value] ?? 0}
                    </span>
                ))}
                <span className="ml-auto text-[10.5px] text-muted/60">
                    Showing {logs.length} most recent event{logs.length === 1 ? '' : 's'}
                </span>
            </div>

            <section className="panel overflow-hidden">
                {logs.length === 0 ? (
                    <EmptyState
                        icon={<LogsIcon className="size-5" />}
                        title="No matching events"
                        description="Execution events appear as workflow steps run. Try widening your filters."
                    />
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[820px] text-left">
                            <thead>
                                <tr className="border-b border-line/70 text-[10px] font-semibold tracking-[0.12em] text-muted/70 uppercase">
                                    <th className="w-32 px-5 py-3">Time</th>
                                    <th className="w-20 px-3 py-3">Level</th>
                                    <th className="px-3 py-3">Event</th>
                                    <th className="w-44 px-3 py-3">Workflow</th>
                                    <th className="w-32 px-5 py-3">Execution</th>
                                </tr>
                            </thead>
                            <tbody>
                                {logs.map((log, index) => {
                                    const key = `${log.run_id}-${index}`;
                                    const open = expanded === key;

                                    return (
                                        <Fragment key={key}>
                                            <tr
                                                onClick={() => setExpanded(open ? null : key)}
                                                className="group cursor-pointer border-b border-line/40 transition-colors last:border-0 hover:bg-white/[0.02]"
                                            >
                                                <td className="mono px-5 py-2.5 text-[10.5px] whitespace-nowrap text-muted/60">
                                                    {formatShortDateTime(log.timestamp)}
                                                </td>
                                                <td className="px-3 py-2.5">
                                                    <span
                                                        className={cn(
                                                            'rounded-md border px-1.5 py-0.5 text-[9.5px] font-semibold uppercase',
                                                            statusMeta(log.level).badge,
                                                        )}
                                                    >
                                                        {log.level}
                                                    </span>
                                                </td>
                                                <td className="px-3 py-2.5">
                                                    <p className="text-[11.5px] text-ink/90">{log.message}</p>
                                                    {log.error && (
                                                        <p className="mono mt-0.5 line-clamp-1 text-[10px] text-danger/70">
                                                            {log.error}
                                                        </p>
                                                    )}
                                                </td>
                                                <td className="px-3 py-2.5">
                                                    <Link
                                                        href={`/workflows/${encodeURIComponent(log.workflow)}`}
                                                        onClick={(event) => event.stopPropagation()}
                                                        className="text-[11px] text-muted transition-colors hover:text-brand"
                                                    >
                                                        {log.workflow}
                                                    </Link>
                                                </td>
                                                <td className="px-5 py-2.5">
                                                    <Link
                                                        href={`/executions/${log.run_id}`}
                                                        onClick={(event) => event.stopPropagation()}
                                                        className="mono text-[10.5px] text-muted/70 transition-colors hover:text-brand"
                                                    >
                                                        {shortId(log.run_id, 12)}
                                                    </Link>
                                                </td>
                                            </tr>
                                            {open && (
                                                <tr className="border-b border-line/40 bg-[#0D1020]">
                                                    <td colSpan={5} className="px-5 py-4">
                                                        <div className="grid gap-4 lg:grid-cols-[1fr_auto]">
                                                            <div>
                                                                <p className="text-[9.5px] font-semibold tracking-wider text-muted/60 uppercase">
                                                                    Full event
                                                                </p>
                                                                <p className="mono mt-1.5 text-[11px] leading-relaxed break-words text-[#B8C0D9]">
                                                                    {log.message}
                                                                </p>
                                                                {log.error && (
                                                                    <pre className="mono mt-2 max-h-44 overflow-auto rounded-lg border border-danger/15 bg-danger/[0.04] p-3 text-[10.5px] whitespace-pre-wrap text-danger/80">
                                                                        {log.error}
                                                                    </pre>
                                                                )}
                                                            </div>
                                                            <div className="grid grid-cols-2 gap-x-6 gap-y-2 text-[10.5px] sm:grid-cols-3 lg:grid-cols-1">
                                                                <Meta label="Step" value={log.step} />
                                                                <Meta label="Kind" value={log.kind} />
                                                                <Meta
                                                                    label="Execution"
                                                                    value={shortId(log.run_id, 14)}
                                                                    mono
                                                                />
                                                            </div>
                                                        </div>
                                                    </td>
                                                </tr>
                                            )}
                                        </Fragment>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                )}
            </section>
        </AppLayout>
    );
}

function Meta({ label, value, mono = false }: { label: string; value: string; mono?: boolean }) {
    return (
        <div>
            <p className="text-[9px] tracking-wider text-muted/50 uppercase">{label}</p>
            <p className={cn('mt-0.5 text-[10.5px] text-ink/80', mono && 'mono')}>{value}</p>
        </div>
    );
}
