import { ReactNode } from 'react';

interface PageHeaderProps {
    title: string;
    eyebrow?: string;
    description?: string;
    actions?: ReactNode;
}

export default function PageHeader({ title, eyebrow, description, actions }: PageHeaderProps) {
    return (
        <div className="mb-6 flex flex-col gap-4 sm:mb-8 sm:flex-row sm:items-end sm:justify-between">
            <div className="min-w-0">
                {eyebrow && (
                    <p className="mb-2 text-[10px] font-semibold tracking-[0.18em] text-brand uppercase">{eyebrow}</p>
                )}
                <h1 className="text-[26px] leading-tight font-semibold tracking-[-0.02em] text-ink sm:text-[30px]">
                    {title}
                </h1>
                {description && (
                    <p className="mt-1.5 max-w-2xl text-[13px] leading-relaxed text-muted">{description}</p>
                )}
            </div>
            {actions && <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div>}
        </div>
    );
}
