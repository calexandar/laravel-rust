import type { ReactNode } from 'react';
import { useState } from 'react';

import { cn } from '../lib/cn';
import { copyText } from '../lib/format';
import { CheckIcon, CopyIcon } from './icons';

function highlightJson(text: string): ReactNode[] {
    const token = /("(?:\\.|[^"\\])*")|(-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?)|\b(true|false|null)\b/g;
    const nodes: ReactNode[] = [];
    let cursor = 0;
    let match: RegExpExecArray | null;

    while ((match = token.exec(text)) !== null) {
        if (match.index > cursor) {
            nodes.push(text.slice(cursor, match.index));
        }

        const [value, string, number, literal] = match;
        nodes.push(
            <span
                key={`${match.index}-${value}`}
                className={string ? 'text-[#8BD5A5]' : number ? 'text-[#C4A7FF]' : literal ? 'text-warning' : undefined}
            >
                {value}
            </span>,
        );
        cursor = match.index + value.length;
    }

    if (cursor < text.length) {
        nodes.push(text.slice(cursor));
    }

    return nodes;
}

interface JsonViewerProps {
    value: unknown;
    label?: string;
    maxHeight?: string;
    className?: string;
    emptyLabel?: string;
}

export default function JsonViewer({
    value,
    label,
    maxHeight = '320px',
    className,
    emptyLabel = 'No data',
}: JsonViewerProps) {
    const [copied, setCopied] = useState(false);

    const isEmpty =
        value === null ||
        value === undefined ||
        (typeof value === 'object' && Object.keys(value as object).length === 0);

    const text = isEmpty ? '' : JSON.stringify(value, null, 2);

    async function copy() {
        if (!text) return;
        await copyText(text);
        setCopied(true);
        window.setTimeout(() => setCopied(false), 1_800);
    }

    return (
        <div className={cn('overflow-hidden rounded-xl border border-line bg-[#0D1020]', className)}>
            <div className="flex items-center justify-between border-b border-line/60 px-3 py-2">
                <span className="mono text-[10.5px] font-medium tracking-wider text-muted uppercase">
                    {label ?? 'JSON'}
                </span>
                <button
                    type="button"
                    onClick={copy}
                    disabled={isEmpty}
                    className="flex items-center gap-1.5 rounded-md px-2 py-1 text-[10.5px] text-muted transition-colors hover:bg-white/5 hover:text-ink disabled:cursor-not-allowed disabled:opacity-40"
                >
                    {copied ? <CheckIcon className="size-3.5 text-success" /> : <CopyIcon className="size-3.5" />}
                    {copied ? 'Copied' : 'Copy'}
                </button>
            </div>
            {isEmpty ? (
                <p className="px-4 py-6 text-center text-[11.5px] text-muted/50">{emptyLabel}</p>
            ) : (
                <pre
                    className="mono overflow-auto p-3.5 text-[11.5px] leading-[1.7] text-[#B8C0D9] selection:bg-brand/40"
                    style={{ maxHeight }}
                >
                    {highlightJson(text)}
                </pre>
            )}
        </div>
    );
}
