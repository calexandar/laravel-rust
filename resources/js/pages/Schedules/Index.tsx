import { Link } from '@inertiajs/react';

import AppLayout from '../../layouts/AppLayout';
import EmptyState from '../../components/EmptyState';
import PageHeader from '../../components/PageHeader';
import RefreshButton from '../../components/RefreshButton';
import StatusBadge from '../../components/StatusBadge';
import { ArrowRightIcon, ClockIcon, SchedulesIcon } from '../../components/icons';
import { formatNumber, formatRelative, formatShortDateTime } from '../../lib/format';
import type { ScheduledTask, WorkflowRun } from '../../types';

interface SchedulesIndexProps {
    schedules: ScheduledTask[];
    upcoming: WorkflowRun[];
    upcoming_total: number;
}

export default function SchedulesIndex({ schedules, upcoming, upcoming_total }: SchedulesIndexProps) {
    return (
        <AppLayout>
            <PageHeader
                eyebrow="Automation"
                title="Schedules"
                description="Recurring console commands and workflow timers registered by the application."
                actions={<RefreshButton />}
            />

            <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_360px]">
                <section className="panel overflow-hidden">
                    <div className="flex items-start justify-between gap-3 border-b border-line/70 px-5 py-4">
                        <div>
                            <h2 className="text-[13.5px] font-semibold text-ink">Registered schedules</h2>
                            <p className="mt-0.5 text-[10.5px] text-muted">
                                {schedules.length} commands run by the task scheduler
                            </p>
                        </div>
                        <span className="rounded-full border border-success/20 bg-success/10 px-2.5 py-1 text-[10px] font-medium text-success">
                            Active
                        </span>
                    </div>

                    {schedules.length === 0 ? (
                        <EmptyState
                            icon={<SchedulesIcon className="size-5" />}
                            title="No schedules registered"
                            description="Scheduled console commands will appear here."
                        />
                    ) : (
                        <div className="divide-y divide-line/50">
                            {schedules.map((schedule) => (
                                <div key={schedule.name} className="px-5 py-4">
                                    <div className="flex flex-wrap items-start justify-between gap-3">
                                        <div className="flex min-w-0 items-start gap-3">
                                            <div className="flex size-9 shrink-0 items-center justify-center rounded-xl border border-info/20 bg-info/10 text-info">
                                                <ClockIcon className="size-4" />
                                            </div>
                                            <div className="min-w-0">
                                                <p className="text-[12.5px] font-semibold text-ink">{schedule.name}</p>
                                                <p className="mt-0.5 text-[11px] leading-relaxed text-muted">
                                                    {schedule.description}
                                                </p>
                                                <code className="mono mt-2 inline-flex rounded-md border border-line bg-canvas px-2 py-1 text-[10.5px] text-[#B8C0D9]">
                                                    {schedule.command}
                                                </code>
                                            </div>
                                        </div>
                                        <div className="text-right">
                                            <p className="text-[10px] text-muted/60">Next run</p>
                                            <p className="mt-0.5 text-[11.5px] font-medium text-ink">
                                                {formatRelative(schedule.next_run)}
                                            </p>
                                            <p className="mt-0.5 text-[10px] text-muted/50">
                                                {schedule.next_run
                                                    ? formatShortDateTime(schedule.next_run)
                                                    : 'Not scheduled'}
                                            </p>
                                        </div>
                                    </div>
                                    <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-line/40 pt-3">
                                        <span className="rounded-md bg-white/[0.04] px-2 py-1 text-[10px] text-muted">
                                            {schedule.recurrence}
                                        </span>
                                        <code className="mono rounded-md bg-white/[0.04] px-2 py-1 text-[10px] text-muted/70">
                                            {schedule.expression}
                                        </code>
                                        <span className="rounded-md bg-white/[0.04] px-2 py-1 text-[10px] text-muted">
                                            {schedule.timezone}
                                        </span>
                                        <StatusBadge
                                            status={schedule.active ? 'active' : 'paused'}
                                            className="ml-auto"
                                        />
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </section>

                <section className="panel overflow-hidden">
                    <div className="flex items-start justify-between gap-3 border-b border-line/70 px-5 py-4">
                        <div>
                            <h2 className="text-[13.5px] font-semibold text-ink">Upcoming wakeups</h2>
                            <p className="mt-0.5 text-[10.5px] text-muted">
                                {formatNumber(upcoming_total)} scheduled workflow timers
                            </p>
                        </div>
                    </div>
                    {upcoming.length === 0 ? (
                        <EmptyState
                            compact
                            icon={<ClockIcon className="size-5" />}
                            title="No upcoming timers"
                            description="Delayed workflow steps will list their next wake time here."
                        />
                    ) : (
                        <div className="divide-y divide-line/50">
                            {upcoming.map((run) => (
                                <Link
                                    key={run.id}
                                    href={`/executions/${run.id}`}
                                    className="group flex items-center gap-3 px-5 py-3.5 transition-colors hover:bg-white/[0.025]"
                                >
                                    <div className="flex size-8 shrink-0 items-center justify-center rounded-lg border border-warning/15 bg-warning/10">
                                        <ClockIcon className="size-3.5 text-warning" />
                                    </div>
                                    <div className="min-w-0 flex-1">
                                        <p className="truncate text-[11.5px] font-medium text-ink group-hover:text-brand">
                                            {run.workflow}
                                        </p>
                                        <p className="mt-0.5 text-[10px] text-muted">
                                            Wakes {formatRelative(run.wake_at)}
                                        </p>
                                    </div>
                                    <ArrowRightIcon className="size-3.5 text-muted/25 transition-colors group-hover:text-brand" />
                                </Link>
                            ))}
                        </div>
                    )}
                    {upcoming_total > upcoming.length && (
                        <Link
                            href="/executions?status=waiting"
                            className="flex items-center justify-between border-t border-line/70 px-5 py-3 text-[11px] font-medium text-brand hover:bg-brand/5"
                        >
                            View all waiting executions
                            <ArrowRightIcon className="size-3.5" />
                        </Link>
                    )}
                </section>
            </div>
        </AppLayout>
    );
}
