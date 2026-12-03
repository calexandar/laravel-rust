export default function LoadingSkeleton() {
    return (
        <div className="animate-pulse" aria-label="Loading page" role="status">
            <div className="mb-8 space-y-2">
                <div className="h-2.5 w-24 rounded-full bg-white/[0.06]" />
                <div className="h-7 w-64 rounded-lg bg-white/[0.07]" />
                <div className="h-3 w-full max-w-xl rounded-full bg-white/[0.04]" />
            </div>

            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {Array.from({ length: 4 }).map((_, index) => (
                    <div key={index} className="panel h-[132px] p-5">
                        <div className="h-2.5 w-20 rounded-full bg-white/[0.06]" />
                        <div className="mt-5 h-7 w-24 rounded-lg bg-white/[0.07]" />
                        <div className="mt-5 h-2.5 w-28 rounded-full bg-white/[0.04]" />
                    </div>
                ))}
            </div>

            <div className="mt-5 grid gap-5 xl:grid-cols-[minmax(0,1fr)_360px]">
                <div className="panel h-[320px] p-5">
                    <div className="h-3 w-32 rounded-full bg-white/[0.06]" />
                    <div className="mt-8 h-[220px] rounded-xl bg-white/[0.025]" />
                </div>
                <div className="panel h-[320px] p-5">
                    <div className="h-3 w-28 rounded-full bg-white/[0.06]" />
                    <div className="mt-6 space-y-4">
                        {Array.from({ length: 5 }).map((_, index) => (
                            <div key={index} className="flex items-center gap-3">
                                <div className="size-2 rounded-full bg-white/[0.07]" />
                                <div className="h-2.5 flex-1 rounded-full bg-white/[0.05]" />
                            </div>
                        ))}
                    </div>
                </div>
            </div>
            <span className="sr-only">Loading page</span>
        </div>
    );
}
