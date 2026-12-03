import { Link, router } from '@inertiajs/react';

import type { WorkflowRun } from '../types';
import { cn } from '../lib/cn';
import { durationBetween, formatDuration, formatRelative, shortId } from '../lib/format';
import EmptyState from './EmptyState';
import StatusBadge from './StatusBadge';
import { ChevronRightIcon, ExecutionsIcon } from './icons';

interface ExecutionTableProps {
    executions: WorkflowRun[];
    failedSteps?: Record<string, string>;
    showWorkflow?: boolean;
    compact?: boolean;
    emptyTitle?: string;
    emptyDescription?: string;
}

export default function ExecutionTable({
    executions,
    failedSteps = {},
    showWorkflow = true,
    compact = false,
    emptyTitle = 'No executions yet',
    emptyDescription = 'Workflow runs will appear here as soon as they are dispatched.',
}: ExecutionTableProps) {
    if (executions.length === 0) {
        return (
            <EmptyState
                compact={compact}
                icon={<ExecutionsIcon className="size-5" />}
                title={emptyTitle}
                description={emptyDescription}
            />
        );
    }

    return (
        <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] border-collapse text-left">
                <thead>
                    <tr className="border-b border-line/70 text-[10px] font-semibold tracking-[0.12em] text-muted/70 uppercase">
                        <th className="px-5 py-3">Execution</th>
                        {showWorkflow && <th className="px-5 py-3">Workflow</th>}
                        <th className="px-5 py-3">Status</th>
                        <th className="px-5 py-3">Queue</th>
                        <th className="px-5 py-3">Duration</th>
                        <th className="px-5 py-3">Started</th>
                        <th className="w-10 px-3 py-3" />
                    </tr>
                </thead>
                <tbody>
                    {executions.map((run) => {
                        const duration =
                            run.finished_at === null ? null : durationBetween(run.created_at, run.finished_at);
                        const failedStep = failedSteps[run.id];

                        return (
                            <tr
                                key={run.id}
                                tabIndex={0}
                                onClick={() => router.visit(`/executions/${run.id}`)}
                                onKeyDown={(event) => {
                                    if (event.key === 'Enter') router.visit(`/executions/${run.id}`);
                                }}
                                className="group cursor-pointer border-b border-line/50 transition-colors last:border-0 hover:bg-white/[0.025] focus-visible:bg-white/[0.025] focus-visible:outline-none"
                            >
                                <td className="px-5 py-3.5">
                                    <Link
                                        href={`/executions/${run.id}`}
                                        onClick={(event) => event.stopPropagation()}
                                        className="mono text-[12px] text-ink transition-colors group-hover:text-brand"
                                    >
                                        {shortId(run.id, 14)}
                                    </Link>
                                </td>
                                {showWorkflow && (
                                    <td className="px-5 py-3.5">
                                        <Link
                                            href={`/workflows/${encodeURIComponent(run.workflow)}`}
                                            onClick={(event) => event.stopPropagation()}
                                            className="text-[12.5px] font-medium text-ink/90 hover:text-brand"
                                        >
                                            {run.workflow}
                                        </Link>
                                        {(failedStep || run.error) && (
                                            <p className="mt-0.5 line-clamp-1 text-[10.5px] text-danger/80">
                                                {failedStep ? `Failed at ${failedStep}` : run.error}
                                            </p>
                                        )}
                                    </td>
                                )}
                                <td className="px-5 py-3.5">
                                    <StatusBadge status={run.status} />
                                </td>
                                <td className="px-5 py-3.5">
                                    <span className="mono text-[11px] text-muted">{run.queue}</span>
                                </td>
                                <td
                                    className={cn(
                                        'px-5 py-3.5 text-[12px]',
                                        duration === null ? 'text-muted/60' : 'text-muted',
                                    )}
                                >
                                    {run.finished_at === null ? 'In progress' : formatDuration(duration)}
                                </td>
                                <td className="px-5 py-3.5">
                                    <span
                                        className="text-[12px] text-muted"
                                        title={new Date(run.created_at).toLocaleString()}
                                    >
                                        {formatRelative(run.created_at)}
                                    </span>
                                </td>
                                <td className="px-3 py-3.5">
                                    <ChevronRightIcon className="size-4 text-muted/30 transition-colors group-hover:text-muted" />
                                </td>
                            </tr>
                        );
                    })}
                </tbody>
            </table>
        </div>
    );
}
