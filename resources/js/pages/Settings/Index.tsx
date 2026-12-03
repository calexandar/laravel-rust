import type { ReactNode } from 'react';

import AppLayout from '../../layouts/AppLayout';
import PageHeader from '../../components/PageHeader';
import { DatabaseIcon, ExecutionsIcon, SettingsIcon, WorkersIcon } from '../../components/icons';
import { cn } from '../../lib/cn';

interface Settings {
    app_name: string;
    environment: string;
    app_url: string;
    debug: boolean;
    laravel_version: string;
    database_connection: string;
    queue_connection: string;
    workflow_store: string;
}

export default function SettingsIndex({ settings }: { settings: Settings }) {
    return (
        <AppLayout>
            <PageHeader
                eyebrow="System"
                title="Settings"
                description="Runtime configuration for this installation. Values are read from the application environment and are not editable here."
            />

            <div className="grid gap-5 lg:grid-cols-2">
                <section className="panel overflow-hidden">
                    <div className="flex items-center gap-2.5 border-b border-line/70 px-5 py-4">
                        <SettingsIcon className="size-4 text-muted" />
                        <div>
                            <h2 className="text-[13px] font-semibold text-ink">Application</h2>
                            <p className="mt-0.5 text-[10.5px] text-muted">Identity and framework version</p>
                        </div>
                    </div>
                    <dl className="divide-y divide-line/50">
                        <Row label="Application name" value={settings.app_name} />
                        <Row
                            label="Environment"
                            value={
                                <span
                                    className={cn(
                                        'rounded-md border px-2 py-0.5 text-[10.5px] font-medium capitalize',
                                        settings.environment === 'production'
                                            ? 'border-success/20 bg-success/10 text-success'
                                            : 'border-warning/20 bg-warning/10 text-warning',
                                    )}
                                >
                                    {settings.environment}
                                </span>
                            }
                        />
                        <Row label="Application URL" value={settings.app_url} mono />
                        <Row
                            label="Debug mode"
                            value={
                                <span className={settings.debug ? 'text-warning' : 'text-muted'}>
                                    {settings.debug ? 'Enabled' : 'Disabled'}
                                </span>
                            }
                        />
                        <Row label="Laravel Rust" value={settings.laravel_version} mono />
                    </dl>
                </section>

                <section className="panel overflow-hidden">
                    <div className="flex items-center gap-2.5 border-b border-line/70 px-5 py-4">
                        <DatabaseIcon className="size-4 text-muted" />
                        <div>
                            <h2 className="text-[13px] font-semibold text-ink">Persistence</h2>
                            <p className="mt-0.5 text-[10.5px] text-muted">Connections used by workflows and queues</p>
                        </div>
                    </div>
                    <dl className="divide-y divide-line/50">
                        <Row label="Database connection" value={settings.database_connection} mono />
                        <Row label="Queue connection" value={settings.queue_connection} mono />
                        <Row label="Workflow store" value={settings.workflow_store} mono />
                    </dl>
                    <div className="border-t border-line/60 px-5 py-4">
                        <div className="flex items-start gap-2.5">
                            <WorkersIcon className="mt-0.5 size-4 shrink-0 text-muted" />
                            <p className="text-[10.5px] leading-relaxed text-muted">
                                Queue and workflow telemetry on this console reads directly from these stores. No
                                configuration values are written back from the dashboard.
                            </p>
                        </div>
                    </div>
                </section>
            </div>

            <div className="mt-5 grid gap-5 lg:grid-cols-2">
                <section className="panel p-5">
                    <div className="flex items-center gap-2">
                        <ExecutionsIcon className="size-4 text-brand" />
                        <h2 className="text-[13px] font-semibold text-ink">Telemetry sources</h2>
                    </div>
                    <ul className="mt-4 space-y-3 text-[11.5px] leading-relaxed text-muted">
                        <li className="flex gap-2.5">
                            <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-brand" />
                            Workflow runs, steps, waits, and attributes come from the workflow store tables.
                        </li>
                        <li className="flex gap-2.5">
                            <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-brand" />
                            Queue depth is derived from <code className="mono text-ink/80">jobs</code> and{' '}
                            <code className="mono text-ink/80">failed_jobs</code>.
                        </li>
                        <li className="flex gap-2.5">
                            <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-brand" />
                            Schedules are sourced from the console schedule registry at request time.
                        </li>
                    </ul>
                </section>

                <section className="panel p-5">
                    <h2 className="text-[13px] font-semibold text-ink">Safety notes</h2>
                    <p className="mt-3 text-[11.5px] leading-relaxed text-muted">
                        The only mutating action exposed by this console is workflow cancellation. Retry and replay are
                        intentionally absent because the installed workflow runtime does not expose them as public
                        operations.
                    </p>
                </section>
            </div>
        </AppLayout>
    );
}

function Row({ label, value, mono = false }: { label: string; value: ReactNode; mono?: boolean }) {
    return (
        <div className="flex items-center justify-between gap-4 px-5 py-3">
            <dt className="text-[11px] text-muted">{label}</dt>
            <dd className={cn('text-right text-[11.5px] text-ink', mono && 'mono break-all')}>{value}</dd>
        </div>
    );
}
