import type { ReactNode } from 'react';

import { cn } from '../lib/cn';
import { formatPercent } from '../lib/format';

interface MetricCardProps {
    label: string;
    value: ReactNode;
    icon: ReactNode;
    change?: number | null;
    changeSuffix?: string;
    hint?: string;
    tone?: 'brand' | 'success' | 'danger' | 'info';
    invertChange?: boolean;
    trend?: number[];
}

const tones = {
    brand: 'border-brand/20 bg-brand/10 text-brand',
    success: 'border-success/20 bg-success/10 text-success',
    danger: 'border-danger/20 bg-danger/10 text-danger',
    info: 'border-info/20 bg-info/10 text-info',
};

export default function MetricCard({
    label,
    value,
    icon,
    change,
    changeSuffix = '',
    hint = 'vs previous period',
    tone = 'brand',
    invertChange = false,
    trend,
}: MetricCardProps) {
    const trendMax = Math.max(1, ...(trend ?? []));
    const positive = change !== null && change !== undefined && (invertChange ? change < 0 : change > 0);
    const negative = change !== null && change !== undefined && (invertChange ? change > 0 : change < 0);

    return (
        <div className="panel relative overflow-hidden p-5">
            <div className="flex items-start justify-between gap-4">
                <div>
                    <p className="text-[10px] font-semibold tracking-[0.14em] text-muted uppercase">{label}</p>
                    <p className="mt-3 text-[30px] leading-none font-semibold tracking-[-0.03em] text-ink">{value}</p>
                </div>
                <div className={cn('flex size-9 shrink-0 items-center justify-center rounded-xl border', tones[tone])}>
                    {icon}
                </div>
            </div>
            {trend && trend.length > 1 && trend.some((value) => value > 0) && (
                <div className="mt-4 flex h-6 items-end gap-[3px]" aria-hidden="true">
                    {trend.map((value, index) => (
                        <span
                            key={index}
                            className={cn(
                                'min-w-0 flex-1 rounded-sm',
                                tone === 'success' && 'bg-success/35',
                                tone === 'danger' && 'bg-danger/35',
                                tone === 'info' && 'bg-info/35',
                                tone === 'brand' && 'bg-brand/40',
                            )}
                            style={{ height: `${Math.max(6, (value / trendMax) * 100)}%` }}
                        />
                    ))}
                </div>
            )}
            <div className="mt-4 flex min-h-5 items-center gap-2 text-[11px]">
                {change === null || change === undefined ? (
                    <span className="text-muted/60">No prior data</span>
                ) : (
                    <>
                        <span
                            className={cn(
                                'inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 font-medium',
                                positive && 'bg-success/10 text-success',
                                negative && 'bg-danger/10 text-danger',
                                !positive && !negative && 'bg-white/5 text-muted',
                            )}
                        >
                            <span>{change >= 0 ? '↑' : '↓'}</span>
                            {Math.abs(change) < 100
                                ? `${Math.abs(change).toFixed(1)}${changeSuffix || '%'}`
                                : formatPercent(Math.abs(change))}
                        </span>
                        <span className="text-muted/60">{hint}</span>
                    </>
                )}
            </div>
        </div>
    );
}
