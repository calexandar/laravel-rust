import { Link } from '@inertiajs/react';

import { cn } from '../lib/cn';

const ranges = [
    { value: '1h', label: '1H' },
    { value: '6h', label: '6H' },
    { value: '24h', label: '24H' },
    { value: '7d', label: '7D' },
    { value: '30d', label: '30D' },
];

export default function RangeSelector({ value, basePath }: { value: string; basePath: string }) {
    return (
        <div className="inline-flex items-center rounded-lg border border-line bg-card p-0.5">
            {ranges.map((range) => (
                <Link
                    key={range.value}
                    href={`${basePath}?range=${range.value}`}
                    preserveScroll
                    className={cn(
                        'rounded-md px-2.5 py-1.5 text-[11px] font-semibold transition-colors',
                        value === range.value ? 'bg-elevated text-ink shadow-sm' : 'text-muted hover:text-ink',
                    )}
                >
                    {range.label}
                </Link>
            ))}
        </div>
    );
}
