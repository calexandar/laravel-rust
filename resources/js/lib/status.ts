export type StatusTone = 'success' | 'danger' | 'warning' | 'info' | 'neutral';

export interface StatusMeta {
    label: string;
    tone: StatusTone;
    dot: string;
    badge: string;
    text: string;
}

const statuses: Record<string, StatusMeta> = {
    pending: {
        label: 'Pending',
        tone: 'neutral',
        dot: 'bg-slate-400',
        badge: 'border-slate-400/20 bg-slate-400/10 text-slate-300',
        text: 'text-slate-300',
    },
    running: {
        label: 'Running',
        tone: 'info',
        dot: 'bg-info',
        badge: 'border-info/20 bg-info/10 text-info',
        text: 'text-info',
    },
    waiting: {
        label: 'Waiting',
        tone: 'warning',
        dot: 'bg-warning',
        badge: 'border-warning/20 bg-warning/10 text-warning',
        text: 'text-warning',
    },
    retrying: {
        label: 'Retrying',
        tone: 'warning',
        dot: 'bg-warning',
        badge: 'border-warning/20 bg-warning/10 text-warning',
        text: 'text-warning',
    },
    completed: {
        label: 'Completed',
        tone: 'success',
        dot: 'bg-success',
        badge: 'border-success/20 bg-success/10 text-success',
        text: 'text-success',
    },
    failed: {
        label: 'Failed',
        tone: 'danger',
        dot: 'bg-danger',
        badge: 'border-danger/20 bg-danger/10 text-danger',
        text: 'text-danger',
    },
    cancelled: {
        label: 'Cancelled',
        tone: 'neutral',
        dot: 'bg-slate-500',
        badge: 'border-slate-500/20 bg-slate-500/10 text-slate-300',
        text: 'text-slate-300',
    },
    success: {
        label: 'Success',
        tone: 'success',
        dot: 'bg-success',
        badge: 'border-success/20 bg-success/10 text-success',
        text: 'text-success',
    },
    active: {
        label: 'Active',
        tone: 'success',
        dot: 'bg-success',
        badge: 'border-success/20 bg-success/10 text-success',
        text: 'text-success',
    },
    paused: {
        label: 'Paused',
        tone: 'neutral',
        dot: 'bg-slate-500',
        badge: 'border-slate-500/20 bg-slate-500/10 text-slate-300',
        text: 'text-slate-300',
    },
    idle: {
        label: 'Idle',
        tone: 'neutral',
        dot: 'bg-slate-400',
        badge: 'border-slate-400/20 bg-slate-400/10 text-slate-300',
        text: 'text-slate-300',
    },
    backlogged: {
        label: 'Backlogged',
        tone: 'danger',
        dot: 'bg-danger',
        badge: 'border-danger/20 bg-danger/10 text-danger',
        text: 'text-danger',
    },
    info: {
        label: 'Info',
        tone: 'info',
        dot: 'bg-info',
        badge: 'border-info/20 bg-info/10 text-info',
        text: 'text-info',
    },
    warn: {
        label: 'Warn',
        tone: 'warning',
        dot: 'bg-warning',
        badge: 'border-warning/20 bg-warning/10 text-warning',
        text: 'text-warning',
    },
    error: {
        label: 'Error',
        tone: 'danger',
        dot: 'bg-danger',
        badge: 'border-danger/20 bg-danger/10 text-danger',
        text: 'text-danger',
    },
};

export function statusMeta(status: string): StatusMeta {
    return statuses[status] ?? statuses.pending;
}

export function statusToneClass(tone: StatusTone): string {
    switch (tone) {
        case 'success':
            return 'text-success';
        case 'danger':
            return 'text-danger';
        case 'warning':
            return 'text-warning';
        case 'info':
            return 'text-info';
        default:
            return 'text-muted';
    }
}
