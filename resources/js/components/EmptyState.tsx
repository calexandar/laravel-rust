import type { ReactNode } from 'react';

interface EmptyStateProps {
    title: string;
    description?: string;
    icon?: ReactNode;
    action?: ReactNode;
    compact?: boolean;
}

export default function EmptyState({ title, description, icon, action, compact = false }: EmptyStateProps) {
    return (
        <div
            className={
                compact
                    ? 'flex flex-col items-center px-6 py-10 text-center'
                    : 'flex flex-col items-center px-6 py-16 text-center'
            }
        >
            {icon && (
                <div className="mb-4 flex size-11 items-center justify-center rounded-2xl border border-line bg-elevated text-muted">
                    {icon}
                </div>
            )}
            <p className="text-[14px] font-medium text-ink">{title}</p>
            {description && <p className="mt-1.5 max-w-sm text-[12px] leading-relaxed text-muted">{description}</p>}
            {action && <div className="mt-5">{action}</div>}
        </div>
    );
}
