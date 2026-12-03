import { router } from '@inertiajs/react';
import { FormEvent, useState, type ReactNode } from 'react';

import AppLayout from '../../layouts/AppLayout';
import ExecutionTable from '../../components/ExecutionTable';
import PageHeader from '../../components/PageHeader';
import Pagination from '../../components/Pagination';
import RefreshButton from '../../components/RefreshButton';
import { FilterIcon, RefreshIcon, SearchIcon } from '../../components/icons';
import { cn } from '../../lib/cn';
import type { Paginator, WorkflowRun } from '../../types';

interface Filters {
    search: string;
    status: string | null;
    workflow: string | null;
    range: string | null;
    sort: string;
}

interface ExecutionsIndexProps {
    executions: Paginator<WorkflowRun>;
    workflows: string[];
    statuses: string[];
    filters: Filters;
}

const rangeOptions = [
    { value: '', label: 'Any time' },
    { value: '1h', label: 'Last hour' },
    { value: '6h', label: 'Last 6 hours' },
    { value: '24h', label: 'Last 24 hours' },
    { value: '7d', label: 'Last 7 days' },
    { value: '30d', label: 'Last 30 days' },
];

const sortOptions = [
    { value: 'newest', label: 'Newest first' },
    { value: 'oldest', label: 'Oldest first' },
    { value: 'workflow', label: 'Workflow name' },
];

export default function ExecutionsIndex({ executions, workflows, statuses, filters }: ExecutionsIndexProps) {
    const [search, setSearch] = useState(filters.search);
    const [status, setStatus] = useState(filters.status ?? '');
    const [workflow, setWorkflow] = useState(filters.workflow ?? '');
    const [range, setRange] = useState(filters.range ?? '');
    const [sort, setSort] = useState(filters.sort);

    const hasFilters = Boolean(
        filters.search || filters.status || filters.workflow || filters.range || filters.sort !== 'newest',
    );

    function submit(event: FormEvent) {
        event.preventDefault();
        const params: Record<string, string> = {};
        if (search.trim()) params.search = search.trim();
        if (status) params.status = status;
        if (workflow) params.workflow = workflow;
        if (range) params.range = range;
        if (sort !== 'newest') params.sort = sort;

        router.get('/executions', params, { preserveState: true, replace: true, preserveScroll: true });
    }

    function reset() {
        setSearch('');
        setStatus('');
        setWorkflow('');
        setRange('');
        setSort('newest');
        router.get('/executions', {}, { preserveState: true, replace: true });
    }

    return (
        <AppLayout>
            <PageHeader
                eyebrow="Telemetry"
                title="Executions"
                description="Every workflow run, searchable by identifier, workflow, status, and time window."
                actions={<RefreshButton only={['executions', 'filters', 'workflows']} />}
            />

            <form onSubmit={submit} className="panel mb-5 p-4">
                <div className="grid gap-3 lg:grid-cols-[minmax(220px,1.4fr)_repeat(4,minmax(130px,1fr))_auto]">
                    <div className="relative">
                        <SearchIcon className="pointer-events-none absolute top-1/2 left-3 size-3.5 -translate-y-1/2 text-muted/60" />
                        <input
                            value={search}
                            onChange={(event) => setSearch(event.target.value)}
                            placeholder="Search run ID or workflow…"
                            className="focus-ring h-9 w-full rounded-lg border border-line bg-canvas pr-3 pl-9 text-[12px] text-ink placeholder:text-muted/50"
                        />
                    </div>

                    <Select value={status} onChange={setStatus} label="Status">
                        <option value="">All statuses</option>
                        {statuses.map((value) => (
                            <option key={value} value={value} className="capitalize">
                                {value[0].toUpperCase() + value.slice(1)}
                            </option>
                        ))}
                    </Select>

                    <Select value={workflow} onChange={setWorkflow} label="Workflow">
                        <option value="">All workflows</option>
                        {workflows.map((value) => (
                            <option key={value} value={value}>
                                {value}
                            </option>
                        ))}
                    </Select>

                    <Select value={range} onChange={setRange} label="Time range">
                        {rangeOptions.map((option) => (
                            <option key={option.value} value={option.value}>
                                {option.label}
                            </option>
                        ))}
                    </Select>

                    <Select value={sort} onChange={setSort} label="Sort">
                        {sortOptions.map((option) => (
                            <option key={option.value} value={option.value}>
                                {option.label}
                            </option>
                        ))}
                    </Select>

                    <div className="flex items-center gap-2">
                        <button
                            type="submit"
                            className="focus-ring flex h-9 items-center gap-1.5 rounded-lg bg-brand px-3.5 text-[11.5px] font-semibold text-white transition-opacity hover:opacity-90"
                        >
                            <FilterIcon className="size-3.5" />
                            Apply
                        </button>
                        <button
                            type="button"
                            onClick={reset}
                            className="flex h-9 items-center gap-1.5 rounded-lg border border-line px-3 text-[11.5px] font-medium text-muted transition-colors hover:bg-white/5 hover:text-ink"
                        >
                            <RefreshIcon className="size-3.5" />
                            Reset
                        </button>
                    </div>
                </div>
            </form>

            <div className="panel overflow-hidden">
                <div className="flex items-center justify-between border-b border-line/70 px-5 py-4">
                    <div>
                        <h2 className="text-[13.5px] font-semibold text-ink">Execution log</h2>
                        <p className="mt-0.5 text-[10.5px] text-muted">
                            {executions.total === 0
                                ? 'No runs matched the current filters'
                                : `${new Intl.NumberFormat('en-US').format(executions.total)} run${executions.total === 1 ? '' : 's'} matched`}
                        </p>
                    </div>
                    {hasFilters && (
                        <span className="hidden items-center gap-1.5 rounded-full border border-brand/20 bg-brand/10 px-2.5 py-1 text-[10px] font-medium text-brand sm:flex">
                            Filters active
                        </span>
                    )}
                </div>

                <ExecutionTable
                    executions={executions.data}
                    emptyTitle={hasFilters ? 'No executions match' : 'No executions yet'}
                    emptyDescription={
                        hasFilters
                            ? 'Adjust or clear the filters to widen the result set.'
                            : 'Workflow runs will appear here as soon as they are dispatched.'
                    }
                />

                <Pagination paginator={executions} />
            </div>
        </AppLayout>
    );
}

function Select({
    value,
    onChange,
    label,
    children,
}: {
    value: string;
    onChange: (value: string) => void;
    label: string;
    children: ReactNode;
}) {
    return (
        <label className="relative block">
            <span className="sr-only">{label}</span>
            <select
                value={value}
                onChange={(event) => onChange(event.target.value)}
                className={cn(
                    'focus-ring h-9 w-full appearance-none rounded-lg border border-line bg-canvas px-3 pr-8 text-[12px] text-ink',
                    !value && 'text-muted/60',
                )}
            >
                {children}
            </select>
            <span className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-[9px] text-muted/60">
                ▾
            </span>
        </label>
    );
}
