import { ReactNode } from 'react';

import { CloseIcon } from './icons';

interface ConfirmDialogProps {
    open: boolean;
    title: string;
    description: ReactNode;
    confirmLabel: string;
    cancelLabel?: string;
    destructive?: boolean;
    processing?: boolean;
    onConfirm: () => void;
    onCancel: () => void;
}

export default function ConfirmDialog({
    open,
    title,
    description,
    confirmLabel,
    cancelLabel = 'Cancel',
    destructive = false,
    processing = false,
    onConfirm,
    onCancel,
}: ConfirmDialogProps) {
    if (!open) return null;

    return (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
            <button
                type="button"
                aria-label="Close dialog"
                className="absolute inset-0 bg-black/70 backdrop-blur-sm"
                onClick={processing ? undefined : onCancel}
            />
            <div className="relative w-full max-w-md rounded-2xl border border-line bg-elevated p-5 shadow-2xl shadow-black/50">
                <div className="flex items-start justify-between gap-4">
                    <div>
                        <h2 className="text-[16px] font-semibold text-ink">{title}</h2>
                        <div className="mt-2 text-[12.5px] leading-relaxed text-muted">{description}</div>
                    </div>
                    <button
                        type="button"
                        onClick={onCancel}
                        disabled={processing}
                        className="rounded-lg p-1.5 text-muted transition-colors hover:bg-white/5 hover:text-ink disabled:opacity-40"
                        aria-label="Close"
                    >
                        <CloseIcon className="size-4" />
                    </button>
                </div>
                <div className="mt-6 flex justify-end gap-2">
                    <button
                        type="button"
                        onClick={onCancel}
                        disabled={processing}
                        className="focus-ring rounded-lg border border-line px-3.5 py-2 text-[12px] font-medium text-muted transition-colors hover:bg-white/5 hover:text-ink disabled:opacity-50"
                    >
                        {cancelLabel}
                    </button>
                    <button
                        type="button"
                        onClick={onConfirm}
                        disabled={processing}
                        className={
                            destructive
                                ? 'focus-ring rounded-lg bg-danger px-3.5 py-2 text-[12px] font-semibold text-white transition-opacity hover:opacity-90 disabled:opacity-60'
                                : 'focus-ring rounded-lg bg-brand px-3.5 py-2 text-[12px] font-semibold text-white transition-opacity hover:opacity-90 disabled:opacity-60'
                        }
                    >
                        {processing ? 'Working…' : confirmLabel}
                    </button>
                </div>
            </div>
        </div>
    );
}
