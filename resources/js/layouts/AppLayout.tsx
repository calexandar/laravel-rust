import { Link, router, usePage } from '@inertiajs/react';
import { FormEvent, ReactNode, useEffect, useRef, useState } from 'react';

import {
    BellIcon,
    CheckCircleIcon,
    ChevronRightIcon,
    CloseIcon,
    DashboardIcon,
    ExecutionsIcon,
    FailedIcon,
    LogsIcon,
    MenuIcon,
    SearchIcon,
    SettingsIcon,
    SchedulesIcon,
    SparkIcon,
    SunIcon,
    WorkflowsIcon,
    WorkersIcon,
} from '../components/icons';
import LoadingSkeleton from '../components/LoadingSkeleton';
import { cn } from '../lib/cn';

interface NavItem {
    label: string;
    href: string;
    icon: (props: { className?: string }) => ReactNode;
    exact?: boolean;
}

interface NavGroup {
    label: string;
    items: NavItem[];
}

const navigation: NavGroup[] = [
    {
        label: 'Overview',
        items: [
            { label: 'Dashboard', href: '/dashboard', icon: DashboardIcon, exact: true },
            { label: 'Executions', href: '/executions', icon: ExecutionsIcon },
            { label: 'Workflows', href: '/workflows', icon: WorkflowsIcon },
        ],
    },
    {
        label: 'Operations',
        items: [
            { label: 'Schedules', href: '/schedules', icon: SchedulesIcon },
            { label: 'Workers', href: '/workers', icon: WorkersIcon },
            { label: 'Failed jobs', href: '/failed-jobs', icon: FailedIcon },
            { label: 'Logs', href: '/logs', icon: LogsIcon },
        ],
    },
    {
        label: 'System',
        items: [{ label: 'Settings', href: '/settings', icon: SettingsIcon, exact: true }],
    },
];

export default function AppLayout({ children }: { children: ReactNode }) {
    const page = usePage();
    const url = page.url;
    const path = url.split('?')[0];
    const status = (page.props as { status?: string | null }).status ?? null;
    const [mobileOpen, setMobileOpen] = useState(false);
    const [navigating, setNavigating] = useState(false);
    const [toast, setToast] = useState<string | null>(status);
    const searchRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        setToast(status);
    }, [status]);

    useEffect(() => {
        if (!toast) return;
        const timeout = window.setTimeout(() => setToast(null), 4_500);
        return () => window.clearTimeout(timeout);
    }, [toast]);

    useEffect(() => {
        setMobileOpen(false);
    }, [url]);

    useEffect(() => {
        const handler = (event: KeyboardEvent) => {
            if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
                event.preventDefault();
                searchRef.current?.focus();
            }
        };
        window.addEventListener('keydown', handler);
        return () => window.removeEventListener('keydown', handler);
    }, []);

    useEffect(() => {
        let timeout: number | undefined;

        const start = () => {
            window.clearTimeout(timeout);
            timeout = window.setTimeout(() => setNavigating(true), 120);
        };
        const stop = () => {
            window.clearTimeout(timeout);
            setNavigating(false);
        };

        const offStart = router.on('start', start);
        const offFinish = router.on('finish', stop);
        const offCancel = router.on('cancel', stop);

        return () => {
            window.clearTimeout(timeout);
            offStart();
            offFinish();
            offCancel();
        };
    }, []);

    function submitSearch(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        const value = searchRef.current?.value.trim() ?? '';
        if (!value) return;
        router.get('/search', { q: value });
        setMobileOpen(false);
    }

    return (
        <div className="min-h-screen bg-canvas text-ink">
            <aside
                className={cn(
                    'fixed inset-y-0 left-0 z-50 flex w-[248px] flex-col border-r border-line bg-sidebar transition-transform duration-200 lg:translate-x-0',
                    mobileOpen ? 'translate-x-0' : '-translate-x-full',
                )}
            >
                <div className="flex h-[72px] items-center gap-3 border-b border-line/70 px-5">
                    <div className="flex size-9 items-center justify-center rounded-xl bg-linear-to-br from-[#8B6CFF] to-[#5936D9] shadow-lg shadow-brand/30">
                        <SparkIcon className="size-4 text-white" />
                    </div>
                    <div className="min-w-0">
                        <p className="truncate text-[15px] font-semibold tracking-tight text-ink">Laravel Rust</p>
                        <p className="text-[11px] font-medium tracking-[0.14em] text-muted/80 uppercase">
                            Workflow console
                        </p>
                    </div>
                    <button
                        type="button"
                        onClick={() => setMobileOpen(false)}
                        className="ml-auto rounded-lg p-1.5 text-muted hover:bg-white/5 hover:text-ink lg:hidden"
                        aria-label="Close navigation"
                    >
                        <CloseIcon className="size-5" />
                    </button>
                </div>

                <nav className="flex-1 overflow-y-auto px-3 py-5">
                    {navigation.map((group) => (
                        <div key={group.label} className="mb-6">
                            <p className="px-3 pb-2 text-[10px] font-semibold tracking-[0.18em] text-muted/60 uppercase">
                                {group.label}
                            </p>
                            <div className="space-y-1">
                                {group.items.map((item) => {
                                    const active = item.exact
                                        ? path === item.href
                                        : path === item.href || path.startsWith(`${item.href}/`);
                                    const Icon = item.icon;
                                    return (
                                        <Link
                                            key={item.href}
                                            href={item.href}
                                            className={cn(
                                                'group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-[13.5px] font-medium transition-colors',
                                                active
                                                    ? 'bg-brand/10 text-ink'
                                                    : 'text-muted hover:bg-white/[0.035] hover:text-ink',
                                            )}
                                        >
                                            {active && (
                                                <span className="absolute top-1/2 left-0 h-5 w-[3px] -translate-y-1/2 rounded-r-full bg-brand" />
                                            )}
                                            <Icon
                                                className={cn(
                                                    'size-[18px] shrink-0',
                                                    active ? 'text-brand' : 'text-muted/80 group-hover:text-ink',
                                                )}
                                            />
                                            {item.label}
                                        </Link>
                                    );
                                })}
                            </div>
                        </div>
                    ))}
                </nav>

                <div className="border-t border-line/70 p-4">
                    <div className="rounded-xl border border-line/80 bg-elevated/50 p-3">
                        <div className="flex items-center gap-2 text-[11px] font-medium text-muted">
                            <span className="size-1.5 rounded-full bg-success shadow-[0_0_8px] shadow-success/60" />
                            Local workspace
                        </div>
                        <p className="mt-1 text-[11px] leading-relaxed text-muted/70">
                            Workflow telemetry is read directly from the application database.
                        </p>
                    </div>
                    <Link
                        href="/settings"
                        className="mt-3 flex items-center gap-3 rounded-xl px-2 py-2 transition-colors hover:bg-white/[0.035]"
                    >
                        <div className="flex size-9 items-center justify-center rounded-full border border-line bg-elevated text-xs font-semibold text-ink">
                            LR
                        </div>
                        <div className="min-w-0 flex-1">
                            <p className="truncate text-[13px] font-medium text-ink">Developer console</p>
                            <p className="text-[11px] text-muted">Operator access</p>
                        </div>
                        <ChevronRightIcon className="size-4 text-muted/50" />
                    </Link>
                </div>
            </aside>

            {mobileOpen && (
                <button
                    type="button"
                    aria-label="Close navigation overlay"
                    onClick={() => setMobileOpen(false)}
                    className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm lg:hidden"
                />
            )}

            <div className="lg:pl-[248px]">
                <header className="sticky top-0 z-30 flex h-[72px] items-center gap-4 border-b border-line bg-canvas/85 px-4 backdrop-blur-xl sm:px-6 lg:px-8">
                    <button
                        type="button"
                        onClick={() => setMobileOpen(true)}
                        className="rounded-lg p-2 text-muted hover:bg-white/5 hover:text-ink lg:hidden"
                        aria-label="Open navigation"
                    >
                        <MenuIcon className="size-5" />
                    </button>

                    <form onSubmit={submitSearch} className="relative w-full max-w-[420px]">
                        <SearchIcon className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted/70" />
                        <input
                            ref={searchRef}
                            type="search"
                            name="q"
                            placeholder="Search executions, workflows, logs…"
                            className="focus-ring h-10 w-full rounded-xl border border-line bg-card pr-16 pl-10 text-[13px] text-ink placeholder:text-muted/60"
                        />
                        <kbd className="pointer-events-none absolute top-1/2 right-2.5 -translate-y-1/2 rounded-md border border-line bg-elevated px-1.5 py-0.5 text-[10px] font-medium text-muted">
                            Ctrl K
                        </kbd>
                    </form>

                    <div className="ml-auto flex items-center gap-1.5 sm:gap-3">
                        <div className="hidden items-center gap-2 rounded-full border border-line bg-card px-3 py-1.5 sm:flex">
                            <span className="relative flex size-2">
                                <span className="absolute inline-flex size-full animate-ping rounded-full bg-success/50" />
                                <span className="relative inline-flex size-2 rounded-full bg-success" />
                            </span>
                            <span className="text-[11px] font-medium text-muted">Operational</span>
                        </div>
                        <span className="hidden h-6 w-px bg-line sm:block" />
                        <Link
                            href="/failed-jobs"
                            className="relative rounded-lg p-2 text-muted transition-colors hover:bg-white/5 hover:text-ink"
                            aria-label="View failed jobs"
                        >
                            <BellIcon className="size-[18px]" />
                        </Link>
                        <span className="rounded-lg p-2 text-muted/70" title="Dark theme" aria-label="Dark theme">
                            <SunIcon className="size-[18px]" />
                        </span>
                        <div className="ml-1 flex size-8 items-center justify-center rounded-full border border-line bg-elevated text-[11px] font-semibold text-ink sm:ml-0">
                            LR
                        </div>
                    </div>
                </header>

                <main className="relative mx-auto w-full max-w-[1600px] px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
                    {navigating && (
                        <div className="absolute inset-0 z-20 bg-canvas px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
                            <LoadingSkeleton />
                        </div>
                    )}
                    {children}
                </main>
            </div>

            {toast && (
                <div className="fixed right-5 bottom-5 z-50 flex max-w-sm items-start gap-3 rounded-xl border border-line bg-elevated px-4 py-3 text-[13px] text-ink shadow-2xl shadow-black/40">
                    <CheckCircleIcon className="mt-0.5 size-4 shrink-0 text-success" />
                    <span className="leading-relaxed">{toast}</span>
                    <button
                        type="button"
                        onClick={() => setToast(null)}
                        className="ml-1 rounded p-0.5 text-muted hover:text-ink"
                        aria-label="Dismiss notification"
                    >
                        <CloseIcon className="size-3.5" />
                    </button>
                </div>
            )}
        </div>
    );
}
