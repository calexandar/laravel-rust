import { Head, Link, router, useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';
import { useState } from 'react';

interface OptionView {
    id: number;
    label: string;
    votes: number;
    percentage: number;
}

interface QuestionView {
    id: number;
    body: string;
    upvotes: number;
    upvoted: boolean;
}

interface PollView {
    id: number;
    title: string;
    slug: string;
    is_active: boolean;
    total_votes: number;
    options: OptionView[];
    questions: QuestionView[];
    voted_option_id: number | null;
}

interface Props {
    poll: PollView;
}

export default function PollShow({ poll }: Props) {
    const questionForm = useForm({ body: '' });
    const [voting, setVoting] = useState<number | null>(null);
    const [upvoting, setUpvoting] = useState<number | null>(null);
    const [copied, setCopied] = useState(false);

    const vote = (optionId: number) => {
        setVoting(optionId);
        router.post(
            `/p/${poll.slug}/votes`,
            { option_id: optionId },
            {
                preserveScroll: true,
                preserveState: true,
                onFinish: () => setVoting(null),
            },
        );
    };

    const upvote = (questionId: number) => {
        setUpvoting(questionId);
        router.post(
            `/p/${poll.slug}/questions/${questionId}/upvotes`,
            {},
            {
                preserveScroll: true,
                preserveState: true,
                onFinish: () => setUpvoting(null),
            },
        );
    };

    const askQuestion = (event: FormEvent) => {
        event.preventDefault();
        questionForm.post(`/p/${poll.slug}/questions`, {
            preserveScroll: true,
            onSuccess: () => questionForm.reset(),
        });
    };

    const share = async () => {
        try {
            await navigator.clipboard.writeText(window.location.href);
            setCopied(true);
            window.setTimeout(() => setCopied(false), 2000);
        } catch {
            setCopied(false);
        }
    };

    return (
        <div className="min-h-screen bg-slate-950 text-slate-100">
            <Head title={poll.title} />

            <div
                aria-hidden
                className="pointer-events-none fixed inset-0 bg-[radial-gradient(60rem_40rem_at_110%_-10%,rgba(99,102,241,0.18),transparent),radial-gradient(50rem_40rem_at_-20%_30%,rgba(217,70,239,0.12),transparent)]"
            />

            <main className="relative mx-auto w-full max-w-4xl px-4 py-10 sm:px-6 lg:py-16">
                <div className="mb-8 flex items-center justify-between gap-4">
                    <Link
                        href="/"
                        className="inline-flex items-center gap-2 text-sm font-medium text-slate-400 transition hover:text-white"
                    >
                        <svg viewBox="0 0 20 20" fill="currentColor" className="size-4">
                            <path d="M12.7 4.3a1 1 0 010 1.4L8.4 10l4.3 4.3a1 1 0 01-1.4 1.4l-5-5a1 1 0 010-1.4l5-5a1 1 0 011.4 0z" />
                        </svg>
                        All polls
                    </Link>

                    <span className="flex items-center gap-2 rounded-full border border-emerald-400/20 bg-emerald-400/10 px-3 py-1 text-xs font-medium text-emerald-300">
                        <span className="size-1.5 animate-pulse rounded-full bg-emerald-400" />
                        Live
                    </span>
                </div>

                <header className="mb-8">
                    <h1 className="text-3xl font-semibold tracking-tight text-white sm:text-4xl">{poll.title}</h1>
                    <div className="mt-3 flex flex-wrap items-center gap-3 text-sm text-slate-400">
                        <span>
                            {poll.total_votes} {poll.total_votes === 1 ? 'vote' : 'votes'}
                        </span>
                        <span className="text-slate-600">•</span>
                        <span>
                            {poll.questions.length} {poll.questions.length === 1 ? 'question' : 'questions'}
                        </span>
                        <button
                            type="button"
                            onClick={share}
                            className="ml-auto rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-medium text-slate-300 transition hover:border-white/20 hover:text-white"
                        >
                            {copied ? 'Link copied' : 'Share link'}
                        </button>
                    </div>
                </header>

                <section className="rounded-3xl border border-white/10 bg-white/5 p-6 backdrop-blur sm:p-8">
                    <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-400">Cast your vote</h2>

                    <ul className="mt-5 space-y-3">
                        {poll.options.map((option) => {
                            const selected = poll.voted_option_id === option.id;

                            return (
                                <li key={option.id}>
                                    <button
                                        type="button"
                                        onClick={() => vote(option.id)}
                                        disabled={voting !== null}
                                        className={`group relative w-full overflow-hidden rounded-2xl border px-4 py-4 text-left transition ${
                                            selected
                                                ? 'border-indigo-400/60 bg-indigo-400/10'
                                                : 'border-white/10 bg-slate-900/40 hover:border-indigo-400/40 hover:bg-slate-900/70'
                                        } disabled:cursor-wait`}
                                    >
                                        <div
                                            aria-hidden
                                            className="absolute inset-y-0 left-0 bg-gradient-to-r from-indigo-500/25 to-fuchsia-500/10 transition-all duration-700"
                                            style={{ width: `${option.percentage}%` }}
                                        />

                                        <div className="relative flex items-center justify-between gap-4">
                                            <div className="flex min-w-0 items-center gap-3">
                                                <span
                                                    className={`grid size-5 shrink-0 place-items-center rounded-full border ${
                                                        selected
                                                            ? 'border-indigo-400 bg-indigo-400 text-slate-950'
                                                            : 'border-white/20 text-transparent'
                                                    }`}
                                                >
                                                    {selected && (
                                                        <svg
                                                            viewBox="0 0 20 20"
                                                            fill="currentColor"
                                                            className="size-3.5"
                                                        >
                                                            <path d="M16.7 5.3a1 1 0 010 1.4l-8 8a1 1 0 01-1.4 0l-4-4a1 1 0 011.4-1.4L8 12.6l7.3-7.3a1 1 0 011.4 0z" />
                                                        </svg>
                                                    )}
                                                </span>
                                                <span className="truncate text-sm font-medium text-white">
                                                    {option.label}
                                                </span>
                                            </div>

                                            <div className="flex shrink-0 items-center gap-3 text-sm">
                                                <span className="text-slate-400">
                                                    {option.votes} {option.votes === 1 ? 'vote' : 'votes'}
                                                </span>
                                                <span className="w-12 text-right font-semibold text-white">
                                                    {option.percentage.toFixed(1)}%
                                                </span>
                                            </div>
                                        </div>
                                    </button>
                                </li>
                            );
                        })}
                    </ul>

                    <p className="mt-4 text-xs text-slate-500">
                        Click an option to vote. Click it again to remove your vote, or pick another option to move it.
                    </p>
                </section>

                <section className="mt-8 rounded-3xl border border-white/10 bg-white/5 p-6 backdrop-blur sm:p-8">
                    <div className="flex items-center justify-between">
                        <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-400">Questions</h2>
                        <span className="rounded-full bg-white/5 px-2.5 py-1 text-xs font-medium text-slate-400">
                            {poll.questions.length}
                        </span>
                    </div>

                    <form onSubmit={askQuestion} className="mt-5">
                        <div className="flex flex-col gap-2 sm:flex-row">
                            <input
                                type="text"
                                value={questionForm.data.body}
                                onChange={(event) => questionForm.setData('body', event.target.value)}
                                placeholder="Ask a question…"
                                maxLength={200}
                                className="w-full rounded-xl border border-white/10 bg-slate-900/60 px-4 py-3 text-sm text-white placeholder-slate-500 outline-none transition focus:border-indigo-400 focus:ring-2 focus:ring-indigo-500/30"
                            />
                            <button
                                type="submit"
                                disabled={questionForm.processing}
                                className="shrink-0 rounded-xl bg-indigo-500 px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-400 disabled:cursor-not-allowed disabled:opacity-60"
                            >
                                Ask
                            </button>
                        </div>
                        <div className="mt-2 flex items-center justify-between text-xs">
                            <span className="text-slate-500">{questionForm.data.body.length}/200</span>
                            {questionForm.errors.body && (
                                <span className="text-rose-400">{questionForm.errors.body}</span>
                            )}
                        </div>
                    </form>

                    {poll.questions.length === 0 ? (
                        <div className="mt-8 rounded-2xl border border-dashed border-white/10 px-6 py-10 text-center">
                            <p className="text-sm font-medium text-slate-300">No questions yet</p>
                            <p className="mt-1 text-sm text-slate-500">Be the first to ask something.</p>
                        </div>
                    ) : (
                        <ul className="mt-6 space-y-3">
                            {poll.questions.map((question) => (
                                <li
                                    key={question.id}
                                    className="flex items-start gap-4 rounded-2xl border border-white/5 bg-slate-900/40 px-4 py-4"
                                >
                                    <button
                                        type="button"
                                        onClick={() => upvote(question.id)}
                                        disabled={upvoting !== null}
                                        className={`flex shrink-0 flex-col items-center rounded-xl border px-2.5 py-2 transition ${
                                            question.upvoted
                                                ? 'border-indigo-400/60 bg-indigo-400/10 text-indigo-300'
                                                : 'border-white/10 bg-white/5 text-slate-400 hover:border-indigo-400/40 hover:text-indigo-200'
                                        } disabled:cursor-wait`}
                                        aria-label={question.upvoted ? 'Remove upvote' : 'Upvote'}
                                    >
                                        <svg viewBox="0 0 20 20" fill="currentColor" className="size-4">
                                            <path d="M10 4l7 9H3l7-9z" />
                                        </svg>
                                        <span className="mt-0.5 text-xs font-semibold">{question.upvotes}</span>
                                    </button>

                                    <p className="min-w-0 flex-1 pt-1 text-sm leading-6 text-slate-200">
                                        {question.body}
                                    </p>
                                </li>
                            ))}
                        </ul>
                    )}
                </section>
            </main>
        </div>
    );
}
