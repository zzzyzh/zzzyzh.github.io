'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowUpRight, BookMarked, GitFork, Github, Scale, Star } from 'lucide-react';
import type { CardItem, GitHubRepositoryConfig } from '@/types/page';

const languageColors: Record<string, string> = {
    TypeScript: '#3178c6',
    Rust: '#dea584',
    Python: '#3572a5',
};

interface GitHubRepositoryResponse {
    language: string | null;
    stargazers_count: number;
    forks_count: number;
    license: { spdx_id: string } | null;
}

interface GitHubRepositoryCardProps {
    item: CardItem;
    github: GitHubRepositoryConfig;
    embedded?: boolean;
    index: number;
}

export default function GitHubRepositoryCard({ item, github, embedded = false, index }: GitHubRepositoryCardProps) {
    const [stats, setStats] = useState(github);
    const [owner, name] = github.repository.split('/');

    useEffect(() => {
        const controller = new AbortController();

        async function refreshStats() {
            try {
                const response = await fetch(`https://api.github.com/repos/${github.repository}`, {
                    headers: { Accept: 'application/vnd.github+json' },
                    signal: controller.signal,
                });
                if (!response.ok) return;

                const data: GitHubRepositoryResponse = await response.json();
                if (controller.signal.aborted) return;

                setStats((current) => ({
                    ...current,
                    language: data.language ?? current.language,
                    stars: data.stargazers_count,
                    forks: data.forks_count,
                    license: data.license?.spdx_id === 'NOASSERTION' ? undefined : data.license?.spdx_id,
                }));
            } catch {
                // Keep the configured snapshot when GitHub is unavailable or rate-limited.
            }
        }

        void refreshStats();
        return () => controller.abort();
    }, [github.repository]);

    return (
        <motion.a
            href={`https://github.com/${github.repository}`}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`${github.repository} on GitHub (opens in a new tab)`}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.1 * index }}
            className={`group block min-w-0 rounded-xl border border-neutral-200 card-bg ${embedded ? 'p-4' : 'p-5 sm:p-6'} transition-colors hover:border-accent/60 hover:bg-neutral-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-4 focus-visible:ring-offset-background`}
        >
            <div className="flex items-start gap-3">
                <BookMarked className="mt-1 h-5 w-5 shrink-0 text-neutral-500" aria-hidden="true" />
                <div className="flex min-w-0 flex-1 flex-wrap items-center gap-x-3 gap-y-1.5">
                    <h2 className={`${embedded ? 'text-base' : 'text-lg'} min-w-0 break-words font-semibold leading-relaxed text-primary group-hover:text-accent`}>
                        <span className="font-normal text-neutral-500">{owner} / </span>{name}
                    </h2>
                    <span className="rounded-full border border-neutral-200 px-2 py-0.5 text-[11px] font-medium text-neutral-500">Public</span>
                </div>
                <ArrowUpRight className="mt-1 h-4 w-4 shrink-0 text-neutral-400 transition-colors group-hover:text-accent" aria-hidden="true" />
            </div>

            {item.subtitle && <p className="mt-3 text-sm font-medium text-primary">{item.subtitle}</p>}
            {item.content && <p className="mt-1.5 text-sm leading-relaxed text-neutral-600">{item.content}</p>}

            <div className="mt-4 flex flex-wrap items-center justify-between gap-x-6 gap-y-3 border-t border-neutral-200/70 pt-3 text-xs text-neutral-500">
                <span className="inline-flex items-center gap-1.5">
                    <Github className="h-3.5 w-3.5" aria-hidden="true" />
                    GitHub
                </span>
                <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                    <span className="inline-flex items-center gap-1.5">
                        <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: languageColors[stats.language] || 'var(--accent)' }} aria-hidden="true" />
                        {stats.language}
                    </span>
                    <span className="inline-flex items-center gap-1" title="Stars">
                        <Star className="h-3.5 w-3.5" aria-hidden="true" />
                        <span className="tabular-nums">{stats.stars.toLocaleString('en')}</span>
                        <span className="sr-only"> stars</span>
                    </span>
                    <span className="inline-flex items-center gap-1" title="Forks">
                        <GitFork className="h-3.5 w-3.5" aria-hidden="true" />
                        <span className="tabular-nums">{stats.forks.toLocaleString('en')}</span>
                        <span className="sr-only"> forks</span>
                    </span>
                    {stats.license && (
                        <span className="inline-flex items-center gap-1" title="License">
                            <Scale className="h-3.5 w-3.5" aria-hidden="true" />
                            {stats.license}
                        </span>
                    )}
                </div>
            </div>
        </motion.a>
    );
}
