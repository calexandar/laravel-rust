import { Head, Link, useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';
import { useState } from 'react';

interface PollSummary {
    title: string;
    slug: string;
    total_votes: number;
    questions: number;
}

interface Props {
    polls: PollSummary[];
}

const optionalOptions = ['option_3', 'option_4', 'option_5'] as const;

export default function Home({ polls }: Props) {
    const [extraOptions, setExtraOptions] = useState(0);
    const form = useForm({
        title: '',
        option_1: '',
        option_2: '',
        option_3: '',
        option_4: '',
        option_5: '',
    });

    const submit = (event: FormEvent) => {
        event.preventDefault();
        form.post('/polls', { preserveScroll: true });
    };

    return (
        <div className="min-h-screen bg-slate-950 text-slate-100">
            <Head title="Live Poll & Q&A" />

            <div
                aria-hidden
                className="pointer-events-none fixed inset-0 bg-[radial-gradient(60rem_40rem_at_120%_-10%,rgba(99,102,241,0.18),transparent),radial-gradient(50rem_40rem_at_-20%_20%,rgba(217,70,239,0.14),transparent)]"
            />

            <main className="relative mx-auto w-full max-w-5xl px-4 py-12 sm:px-6 lg:py-16">
                <header className="mb-10 flex flex-col gap-3">
                    <span className="flex w-fit items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs font-medium tracking-wide text-slate-300">
                        <span className="size-1.5 animate-pulse rounded-full bg-emerald-400" />
                        Real-time, no login required
                    </span>
                    <h1 className="text-4xl font-semibold tracking-tight text-white sm:text-5xl">Live Poll & Q&A</h1>
                    <p className="max-w-2xl text-sm leading-6 text-slate-400 sm:text-base">
                        Ask a question, add a few options, and share the link. Votes and questions update for everyone
                        the moment they happen.
                    </p>
                    <Link
                        href="/dashboard"
                        className="mt-2 flex w-fit items-center gap-1.5 rounded-lg border border-indigo-400/20 bg-indigo-500/10 px-3 py-1.5 text-xs font-medium text-indigo-200 transition hover:border-indigo-400/40 hover:bg-indigo-500/15 hover:text-white"
                    >
                        Open workflow dashboard →
                    </Link>
                </header>

                <div className="grid gap-8 lg:grid-cols-[1.05fr_0.95fr]">
                    <section className="rounded-3xl border border-white/10 bg-white/5 p-6 backdrop-blur sm:p-8">
                        <h2 className="text-lg font-semibold text-white">Create a poll</h2>
                        <p className="mt-1 text-sm text-slate-400">Give it a title and at least two answer options.</p>

                        <form onSubmit={submit} className="mt-6 space-y-6">
                            <div>
                                <label htmlFor="title" className="mb-2 block text-sm font-medium text-slate-200">
                                    Question
                                </label>
                                <input
                                    id="title"
                                    type="text"
                                    value={form.data.title}
                                    onChange={(event) => form.setData('title', event.target.value)}
                                    placeholder="What should we build next?"
                                    maxLength={200}
                                    className="w-full rounded-xl border border-white/10 bg-slate-900/60 px-4 py-3 text-sm text-white placeholder-slate-500 outline-none transition focus:border-indigo-400 focus:ring-2 focus:ring-indigo-500/30"
                                />
                                {form.errors.title && <p className="mt-2 text-sm text-rose-400">{form.errors.title}</p>}
                            </div>

                            <div className="space-y-3">
                                <span className="block text-sm font-medium text-slate-200">Answer options</span>

                                {(['option_1', 'option_2'] as const).map((name, index) => (
                                    <div key={name}>
                                        <input
                                            type="text"
                                            value={form.data[name]}
                                            onChange={(event) => form.setData(name, event.target.value)}
                                            placeholder={`Option ${index + 1}`}
                                            maxLength={120}
                                            className="w-full rounded-xl border border-white/10 bg-slate-900/60 px-4 py-3 text-sm text-white placeholder-slate-500 outline-none transition focus:border-indigo-400 focus:ring-2 focus:ring-indigo-500/30"
                                        />
                                        {form.errors[name] && (
                                            <p className="mt-2 text-sm text-rose-400">{form.errors[name]}</p>
                                        )}
                                    </div>
                                ))}

                                {optionalOptions.slice(0, extraOptions).map((name, index) => (
                                    <div key={name}>
                                        <input
                                            type="text"
                                            value={form.data[name]}
                                            onChange={(event) => form.setData(name, event.target.value)}
                                            placeholder={`Option ${index + 3}`}
                                            maxLength={120}
                                            className="w-full rounded-xl border border-white/10 bg-slate-900/60 px-4 py-3 text-sm text-white placeholder-slate-500 outline-none transition focus:border-indigo-400 focus:ring-2 focus:ring-indigo-500/30"
                                        />
                                        {form.errors[name] && (
                                            <p className="mt-2 text-sm text-rose-400">{form.errors[name]}</p>
                                        )}
                                    </div>
                                ))}

                                <button
                                    type="button"
                                    onClick={() =>
                                        setExtraOptions((count) => Math.min(count + 1, optionalOptions.length))
                                    }
                                    disabled={extraOptions >= optionalOptions.length}
                                    className="text-sm font-medium text-indigo-300 transition hover:text-indigo-200 disabled:cursor-not-allowed disabled:opacity-40"
                                >
                                    + Add another option
                                </button>
                            </div>

                            <button
                                type="submit"
                                disabled={form.processing}
                                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-500 px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-400 disabled:cursor-not-allowed disabled:opacity-60"
                            >
                                {form.processing ? 'Creating…' : 'Create poll'}
                            </button>
                        </form>
                    </section>

                    <section className="rounded-3xl border border-white/10 bg-white/5 p-6 backdrop-blur sm:p-8">
                        <div className="flex items-center justify-between">
                            <h2 className="text-lg font-semibold text-white">Recent polls</h2>
                            <span className="rounded-full bg-white/5 px-2.5 py-1 text-xs font-medium text-slate-400">
                                {polls.length}
                            </span>
                        </div>

                        {polls.length === 0 ? (
                            <div className="mt-8 rounded-2xl border border-dashed border-white/10 px-6 py-10 text-center">
                                <p className="text-sm font-medium text-slate-300">No polls yet</p>
                                <p className="mt-1 text-sm text-slate-500">Create the first one and share the link.</p>
                            </div>
                        ) : (
                            <ul className="mt-5 space-y-3">
                                {polls.map((poll) => (
                                    <li key={poll.slug}>
                                        <Link
                                            href={`/p/${poll.slug}`}
                                            className="group flex items-start justify-between gap-4 rounded-2xl border border-white/5 bg-slate-900/40 px-4 py-4 transition hover:border-indigo-400/40 hover:bg-slate-900/70"
                                        >
                                            <div className="min-w-0">
                                                <p className="truncate text-sm font-medium text-white">{poll.title}</p>
                                                <p className="mt-1 text-xs text-slate-500">/p/{poll.slug}</p>
                                            </div>
                                            <div className="flex shrink-0 items-center gap-2 text-xs text-slate-400">
                                                <span className="rounded-full bg-white/5 px-2 py-1">
                                                    {poll.total_votes} {poll.total_votes === 1 ? 'vote' : 'votes'}
                                                </span>
                                                <span className="rounded-full bg-white/5 px-2 py-1">
                                                    {poll.questions} {poll.questions === 1 ? 'question' : 'questions'}
                                                </span>
                                            </div>
                                        </Link>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </section>
                </div>
            </main>
        </div>
    );
}
