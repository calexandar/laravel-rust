import { statusMeta } from '../lib/status';
import { cn } from '../lib/cn';

export default function StatusBadge({
    status,
    className,
    dot = true,
}: {
    status: string;
    className?: string;
    dot?: boolean;
}) {
    const meta = statusMeta(status);

    return (
        <span
            className={cn(
                'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] leading-none font-medium whitespace-nowrap',
                meta.badge,
                className,
            )}
        >
            {dot && <span className={cn('size-1.5 rounded-full', meta.dot)} />}
            {meta.label}
        </span>
    );
}
