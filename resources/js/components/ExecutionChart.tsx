import { useState } from 'react';

import type { ExecutionChart as ChartData } from '../types';
import { cn } from '../lib/cn';
import { formatChartTick, formatNumber, formatShortDateTime } from '../lib/format';
import EmptyState from './EmptyState';
import { ExecutionsIcon } from './icons';

interface ExecutionChartProps {
    chart: ChartData;
    range: string;
}

const HEIGHT = 236;
const TOP = 20;
const BASELINE = 178;
const PLOT_HEIGHT = BASELINE - TOP;

export default function ExecutionChart({ chart, range }: ExecutionChartProps) {
    const [active, setActive] = useState<number | null>(null);
    const count = chart.buckets.length;
    const width = 840;
    const slot = width / Math.max(count, 1);
    const barWidth = Math.max(4, Math.min(18, slot * 0.46));
    const max = Math.max(1, ...chart.buckets.map((bucket) => bucket.total));

    const point = (index: number, value: number) => {
        const x = slot * index + slot / 2;
        const y = BASELINE - (value / max) * PLOT_HEIGHT;
        return { x, y };
    };

    const line = chart.buckets
        .map((bucket, index) => {
            const { x, y } = point(index, bucket.total);
            return `${index === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`;
        })
        .join(' ');
    const area = `${line} L ${(width - slot / 2).toFixed(1)} ${BASELINE} L ${(slot / 2).toFixed(1)} ${BASELINE} Z`;

    const tickIndexes =
        count <= 7
            ? chart.buckets.map((_, index) => index)
            : [0, 1, 2, 3, 4, 5].map((n) => Math.round((n * (count - 1)) / 5));
    const hovered = active !== null ? chart.buckets[active] : null;

    return (
        <div className="panel overflow-hidden">
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-line/70 px-5 py-4">
                <div>
                    <h2 className="text-[14px] font-semibold text-ink">Execution volume</h2>
                    <p className="mt-0.5 text-[11px] text-muted">Runs created in the selected window</p>
                </div>
                <div className="flex items-center gap-4 text-[11px]">
                    <span className="flex items-center gap-1.5 text-muted">
                        <span className="size-2 rounded-full bg-success" />
                        {formatNumber(chart.success)} completed
                    </span>
                    <span className="flex items-center gap-1.5 text-muted">
                        <span className="size-2 rounded-full bg-danger" />
                        {formatNumber(chart.failed)} failed
                    </span>
                    <span className="hidden items-center gap-1.5 text-muted sm:flex">
                        <span className="size-2 rounded-full bg-brand" />
                        {formatNumber(chart.total)} total
                    </span>
                </div>
            </div>

            {!chart.has_data ? (
                <EmptyState
                    compact
                    icon={<ExecutionsIcon className="size-5" />}
                    title="No executions in this window"
                    description="Widen the time range or trigger a workflow to see execution telemetry here."
                />
            ) : (
                <div className="relative px-2 pt-4 pb-2 sm:px-5">
                    {hovered && active !== null && (
                        <div
                            className="pointer-events-none absolute top-3 z-10 w-40 rounded-lg border border-line bg-elevated p-2.5 text-[11px] shadow-xl shadow-black/30"
                            style={{
                                left: `clamp(8px, ${((active + 0.5) / count) * 100}%, calc(100% - 168px))`,
                            }}
                        >
                            <p className="font-medium text-ink">
                                {formatShortDateTime(new Date(hovered.start).toISOString())}
                            </p>
                            <div className="mt-1.5 space-y-0.5 text-muted">
                                <p>Total: {hovered.total}</p>
                                <p className="text-success">Completed: {hovered.success}</p>
                                <p className="text-danger">Failed: {hovered.failed}</p>
                            </div>
                        </div>
                    )}
                    <svg
                        viewBox={`0 0 ${width} ${HEIGHT}`}
                        className="h-[220px] w-full"
                        role="img"
                        aria-label="Execution volume chart"
                    >
                        <defs>
                            <linearGradient id="execution-area" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="0%" stopColor="#7655F5" stopOpacity="0.28" />
                                <stop offset="100%" stopColor="#7655F5" stopOpacity="0" />
                            </linearGradient>
                            <linearGradient id="execution-line" x1="0" y1="0" x2="1" y2="0">
                                <stop offset="0%" stopColor="#8B6CFF" />
                                <stop offset="100%" stopColor="#6A47F0" />
                            </linearGradient>
                        </defs>

                        {[0, 1, 2, 3].map((line) => (
                            <line
                                key={line}
                                x1={0}
                                x2={width}
                                y1={TOP + (PLOT_HEIGHT / 3) * line}
                                y2={TOP + (PLOT_HEIGHT / 3) * line}
                                stroke="#282E42"
                                strokeDasharray="4 6"
                                strokeOpacity="0.7"
                            />
                        ))}

                        {chart.buckets.map((bucket, index) => {
                            const x = slot * index + slot / 2;
                            const other = Math.max(0, bucket.total - bucket.success - bucket.failed);
                            const successHeight = (bucket.success / max) * PLOT_HEIGHT;
                            const failedHeight = (bucket.failed / max) * PLOT_HEIGHT;
                            const otherHeight = (other / max) * PLOT_HEIGHT;
                            const segments = [
                                { value: bucket.success, height: successHeight, color: '#32D296' },
                                { value: bucket.failed, height: failedHeight, color: '#F05262' },
                                { value: other, height: otherHeight, color: '#7655F5' },
                            ].filter((segment) => segment.value > 0);

                            let cursor = BASELINE;

                            return (
                                <g
                                    key={bucket.start}
                                    onMouseEnter={() => setActive(index)}
                                    onMouseLeave={() => setActive(null)}
                                >
                                    <rect
                                        x={slot * index}
                                        y={TOP}
                                        width={slot}
                                        height={PLOT_HEIGHT}
                                        fill={active === index ? '#FFFFFF' : '#000000'}
                                        fillOpacity={active === index ? 0.025 : 0}
                                    />
                                    {segments.map((segment, segmentIndex) => {
                                        cursor -= segment.height;
                                        return (
                                            <rect
                                                key={segmentIndex}
                                                x={x - barWidth / 2}
                                                y={cursor}
                                                width={barWidth}
                                                height={Math.max(0, segment.height - 1)}
                                                rx={2}
                                                fill={segment.color}
                                                fillOpacity={active === index ? 1 : 0.72}
                                            />
                                        );
                                    })}
                                    <rect
                                        x={slot * index}
                                        y={TOP}
                                        width={slot}
                                        height={PLOT_HEIGHT}
                                        fill="transparent"
                                    />
                                </g>
                            );
                        })}

                        <path d={area} fill="url(#execution-area)" />
                        <path
                            d={line}
                            fill="none"
                            stroke="url(#execution-line)"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                        />

                        {chart.buckets.map((bucket, index) => {
                            const { x, y } = point(index, bucket.total);
                            return (
                                <circle
                                    key={`dot-${bucket.start}`}
                                    cx={x}
                                    cy={y}
                                    r={active === index ? 4 : 2.5}
                                    fill="#0B0D17"
                                    stroke="#8B6CFF"
                                    strokeWidth="2"
                                    opacity={active === index ? 1 : 0}
                                />
                            );
                        })}

                        {tickIndexes.map((index) => (
                            <text
                                key={`tick-${index}`}
                                x={slot * index + slot / 2}
                                y={HEIGHT - 10}
                                textAnchor={index === 0 ? 'start' : index === count - 1 ? 'end' : 'middle'}
                                fill="#929AB1"
                                fontSize="10.5"
                            >
                                {formatChartTick(chart.buckets[index].start, range)}
                            </text>
                        ))}
                    </svg>
                </div>
            )}

            <div
                className={cn(
                    'flex flex-wrap items-center justify-between gap-2 border-t border-line/70 px-5 py-3 text-[11px] text-muted',
                )}
            >
                <span>Hover a column to inspect the bucket</span>
                <span className="mono text-muted/60">
                    {chart.buckets.length} buckets · {range}
                </span>
            </div>
        </div>
    );
}
