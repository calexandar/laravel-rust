import { Link } from '@inertiajs/react';

import type { Paginator } from '../types';
import { cn } from '../lib/cn';
import { ChevronRightIcon } from './icons';

export default function Pagination<T>({ paginator }: { paginator: Paginator<T> }) {
    if (paginator.last_page <= 1) {
        return (
            <div className="flex items-center justify-between border-t border-line/70 px-5 py-3 text-[11px] text-muted">
                <span>
                    {paginator.total === 0
                        ? 'No results'
                        : `Showing ${paginator.from ?? 0}–${paginator.to ?? 0} of ${new Intl.NumberFormat('en-US').format(paginator.total)}`}
                </span>
            </div>
        );
    }

    const visible = paginator.links.filter((link) => {
        const label = link.label.replace(/&[^;]+;/g, '').trim();
        return label !== 'Previous' && label !== 'Next';
    });

    return (
        <div className="flex flex-col gap-3 border-t border-line/70 px-5 py-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-[11px] text-muted">
                Showing {paginator.from ?? 0}–{paginator.to ?? 0} of{' '}
                {new Intl.NumberFormat('en-US').format(paginator.total)}
            </p>
            <div className="flex items-center gap-1">
                <PageControl href={paginator.prev_page_url} label="Previous" direction="previous" />
                {visible.map((link, index) =>
                    link.page === null ? (
                        <span
                            key={`gap-${index}`}
                            className="flex size-8 items-center justify-center text-[11px] text-muted/50"
                        >
                            …
                        </span>
                    ) : (
                        <Link
                            key={`${link.page}-${index}`}
                            href={link.url ?? '#'}
                            preserveScroll
                            className={cn(
                                'flex size-8 items-center justify-center rounded-lg text-[11.5px] font-medium transition-colors',
                                link.active ? 'bg-brand text-white' : 'text-muted hover:bg-white/5 hover:text-ink',
                            )}
                        >
                            {link.label.replace(/&[^;]+;/g, '')}
                        </Link>
                    ),
                )}
                <PageControl href={paginator.next_page_url} label="Next" direction="next" />
            </div>
        </div>
    );
}

function PageControl({
    href,
    label,
    direction,
}: {
    href: string | null;
    label: string;
    direction: 'previous' | 'next';
}) {
    if (!href) {
        return (
            <span
                aria-disabled="true"
                className="flex size-8 items-center justify-center rounded-lg text-muted/25"
                title={label}
            >
                <ChevronRightIcon className={cn('size-4', direction === 'previous' && 'rotate-180')} />
            </span>
        );
    }

    return (
        <Link
            href={href}
            preserveScroll
            aria-label={label}
            className="flex size-8 items-center justify-center rounded-lg text-muted transition-colors hover:bg-white/5 hover:text-ink"
        >
            <ChevronRightIcon className={cn('size-4', direction === 'previous' && 'rotate-180')} />
        </Link>
    );
}
