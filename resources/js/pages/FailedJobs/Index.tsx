import { router } from '@inertiajs/react';
import { FormEvent, useState } from 'react';

import AppLayout from '../../layouts/AppLayout';
import ExecutionTable from '../../components/ExecutionTable';
import PageHeader from '../../components/PageHeader';
import Pagination from '../../components/Pagination';
import RefreshButton from '../../components/RefreshButton';
import { FailedIcon, SearchIcon } from '../../components/icons';
import type { Paginator, WorkflowRun } from '../../types';

interface FailedJobsIndexProps {
    failed: Paginator<WorkflowRun>;
    failed_steps: Record<string, string>;
    search: string;
    range: string | null;
}

const ranges = [
    { value: '', label: 'Any time' },
    { value: '1h', label: 'Last hour' },
    { value: '6h', label: 'Last 6 hours' },
    { value: '24h', label: 'Last 24 hours' },
    { value: '7d', label: 'Last 7 days' },
    { value: '30d', label: 'Last 30 days' },
];

export default function FailedJobsIndex({ failed, failed_steps, search, range }: FailedJobsIndexProps) {
    const [query, setQuery] = useState(search);
    const [timeRange, setTimeRange] = useState(range ?? '');

    function submit(event: FormEvent) {
        event.preventDefault();
        const params: Record<string, string> = {};
        if (query.trim()) params.search = query.trim();
        if (timeRange) params.range = timeRange;
        router.get('/failed-jobs', params, { preserveState: true, replace: true, preserveScroll: true });
    }

    return (
        <AppLayout>
            <PageHeader
                eyebrow="Operations"
                title="Failed jobs"
                description="Workflow runs that ended in a failed state, including the step where each one stopped."
                actions={<RefreshButton only={['failed', 'failed_steps']} />}
            />

            <div className="panel mb-5 flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-2.5">
                    <div className="flex size-9 items-center justify-center rounded-xl border border-danger/20 bg-danger/10 text-danger">
                        <FailedIcon className="size-4" />
                    </div>
                    <div>
                        <p className="text-[12.5px] font-medium text-ink">
                            {new Intl.NumberFormat('en-US').format(failed.total)} failed{' '}
                            {failed.total === 1 ? 'run' : 'runs'}
                        </p>
                        <p className="text-[10.5px] text-muted">Failures are retained until a run is pruned</p>
                    </div>
                </div>

                <form onSubmit={submit} className="flex flex-col gap-2 sm:flex-row sm:items-center">
                    <div className="relative">
                        <SearchIcon className="pointer-events-none absolute top-1/2 left-3 size-3.5 -translate-y-1/2 text-muted/60" />
                        <input
                            value={query}
                            onChange={(event) => setQuery(event.target.value)}
                            placeholder="Run ID or workflow…"
                            className="focus-ring h-9 w-full rounded-lg border border-line bg-canvas pr-3 pl-9 text-[12px] text-ink placeholder:text-muted/50 sm:w-56"
                        />
                    </div>
                    <select
                        value={timeRange}
                        onChange={(event) => setTimeRange(event.target.value)}
                        className="focus-ring h-9 rounded-lg border border-line bg-canvas px-3 text-[12px] text-ink"
                    >
                        {ranges.map((option) => (
                            <option key={option.value} value={option.value}>
                                {option.label}
                            </option>
                        ))}
                    </select>
                    <button
                        type="submit"
                        className="focus-ring h-9 rounded-lg bg-brand px-3.5 text-[11.5px] font-semibold text-white transition-opacity hover:opacity-90"
                    >
                        Apply
                    </button>
                </form>
            </div>

            <div className="panel overflow-hidden">
                <div className="border-b border-line/70 px-5 py-4">
                    <h2 className="text-[13.5px] font-semibold text-ink">Failure log</h2>
                    <p className="mt-0.5 text-[10.5px] text-muted">Newest failures first</p>
                </div>
                <ExecutionTable
                    executions={failed.data}
                    failedSteps={failed_steps}
                    emptyTitle={search || range ? 'No failures match' : 'No failed executions'}
                    emptyDescription={
                        search || range
                            ? 'Try widening the time range or clearing the search.'
                            : 'Every recorded workflow run has succeeded or is still in progress.'
                    }
                />
                <Pagination paginator={failed} />
            </div>
        </AppLayout>
    );
}
