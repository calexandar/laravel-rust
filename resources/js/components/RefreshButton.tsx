import { router } from '@inertiajs/react';
import { useState } from 'react';

import { RefreshIcon } from './icons';
import { cn } from '../lib/cn';

export default function RefreshButton({ only }: { only?: string[] }) {
    const [refreshing, setRefreshing] = useState(false);

    function refresh() {
        setRefreshing(true);
        router.reload({
            only,
            onFinish: () => setRefreshing(false),
        });
    }

    return (
        <button
            type="button"
            onClick={refresh}
            disabled={refreshing}
            className="focus-ring flex items-center gap-1.5 rounded-lg border border-line bg-card px-3 py-2 text-[11.5px] font-medium text-muted transition-colors hover:bg-elevated hover:text-ink disabled:opacity-60"
        >
            <RefreshIcon className={cn('size-3.5', refreshing && 'animate-spin')} />
            Refresh
        </button>
    );
}
