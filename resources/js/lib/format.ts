export function formatNumber(value: number): string {
    return new Intl.NumberFormat('en-US').format(value);
}

export function formatCompact(value: number): string {
    return new Intl.NumberFormat('en-US', { notation: 'compact', maximumFractionDigits: 1 }).format(value);
}

export function formatPercent(value: number, digits = 1): string {
    return `${value.toFixed(digits)}%`;
}

export function formatDuration(ms: number | null | undefined): string {
    if (ms === null || ms === undefined) return '—';
    if (ms < 1_000) return `${Math.max(1, Math.round(ms))}ms`;

    const seconds = Math.round(ms / 1_000);
    if (seconds < 60) return `${seconds}s`;

    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    if (minutes < 60) return remainingSeconds ? `${minutes}m ${remainingSeconds}s` : `${minutes}m`;

    const hours = Math.floor(minutes / 60);
    const remainingMinutes = minutes % 60;
    return remainingMinutes ? `${hours}h ${remainingMinutes}m` : `${hours}h`;
}

export function durationBetween(start: string, end: string | null): number | null {
    if (!end) return null;
    return Math.max(0, new Date(end).getTime() - new Date(start).getTime());
}

export function formatDateTime(value: string | null | undefined): string {
    if (!value) return '—';
    return new Intl.DateTimeFormat('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        hour: 'numeric',
        minute: '2-digit',
    }).format(new Date(value));
}

export function formatShortDateTime(value: string | null | undefined): string {
    if (!value) return '—';
    return new Intl.DateTimeFormat('en-US', {
        month: 'short',
        day: 'numeric',
        hour: 'numeric',
        minute: '2-digit',
    }).format(new Date(value));
}

export function formatTime(value: string | null | undefined): string {
    if (!value) return '—';
    return new Intl.DateTimeFormat('en-US', { hour: 'numeric', minute: '2-digit' }).format(new Date(value));
}

export function formatRelative(value: string | null | undefined): string {
    if (!value) return '—';

    const diff = Date.now() - new Date(value).getTime();
    const future = diff < 0;
    const seconds = Math.round(Math.abs(diff) / 1_000);

    if (seconds < 45) return future ? 'in a moment' : 'just now';

    const units: Array<[Intl.RelativeTimeFormatUnit, number]> = [
        ['year', 60 * 60 * 24 * 365],
        ['month', 60 * 60 * 24 * 30],
        ['day', 60 * 60 * 24],
        ['hour', 60 * 60],
        ['minute', 60],
        ['second', 1],
    ];

    const formatter = new Intl.RelativeTimeFormat('en-US', { numeric: 'auto' });

    for (const [unit, size] of units) {
        if (seconds >= size || unit === 'second') {
            return formatter.format((future ? 1 : -1) * Math.round(seconds / size), unit);
        }
    }

    return 'just now';
}

export function shortId(id: string, length = 12): string {
    return id.length > length ? `${id.slice(0, length)}…` : id;
}

export function formatChartTick(start: number, range: string): string {
    const date = new Date(start);

    if (range === '7d' || range === '30d') {
        return new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric' }).format(date);
    }

    return new Intl.DateTimeFormat('en-US', { hour: 'numeric' }).format(date);
}

export function copyText(value: string): Promise<void> {
    return navigator.clipboard.writeText(value);
}
