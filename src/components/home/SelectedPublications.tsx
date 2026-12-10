'use client';

import { motion } from 'framer-motion';
import Link from 'next/link';
import Image from 'next/image';
import PublicationLinks from '@/components/publications/PublicationLinks';
import SelectedPublicationAuthors from '@/components/home/SelectedPublicationAuthors';
import type { ResearchTrack, ResearchTone } from '@/types/researchTrajectory';
import { Publication } from '@/types/publication';
import { useMessages } from '@/lib/i18n/useMessages';

interface SelectedPublicationsProps {
    publications: Publication[];
    researchTracks?: ResearchTrack[];
    title?: string;
    enableOnePageMode?: boolean;
}

function getReleasedClassName(released: string): string {
    const text = released.toLowerCase();

    if (text.includes('ccf-a')) {
        return 'border-publication-ccf-a/25 bg-publication-ccf-a/10 text-publication-ccf-a';
    }

    if (text.includes('ccf-b')) {
        return 'border-publication-ccf-b/25 bg-publication-ccf-b/10 text-publication-ccf-b';
    }

    if (text.includes('technical report')) {
        return 'border-publication-report/25 bg-publication-report/10 text-publication-report';
    }

    if (text.includes('arxiv')) {
        return 'border-publication-preprint/20 bg-publication-preprint/10 text-publication-preprint';
    }

    return 'border-primary/20 bg-primary/5 text-primary';
}

const categoryStyles: Record<ResearchTone, string> = {
    gold: 'border-publication-ccf-b/25 bg-publication-ccf-b/10 text-publication-ccf-b',
    red: 'border-publication-ccf-a/25 bg-publication-ccf-a/10 text-publication-ccf-a',
    blue: 'border-publication-report/25 bg-publication-report/10 text-publication-report',
};

export default function SelectedPublications({ publications, researchTracks = [], title, enableOnePageMode = false }: SelectedPublicationsProps) {
    const messages = useMessages();
    const resolvedTitle = title || messages.home.selectedPublications;

    return (
        <motion.section
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.4 }}
        >
            <div className="flex items-center justify-between mb-4">
                <h2 className="text-2xl font-serif font-bold text-primary">{resolvedTitle}</h2>
                <Link
                    href={enableOnePageMode ? "/#publications" : "/publications"}
                    prefetch={true}
                    className="text-accent hover:text-accent-dark text-sm font-medium transition-all duration-200 rounded hover:bg-accent/10 hover:shadow-sm"
                >
                    {messages.home.viewAll} →
                </Link>
            </div>
            <p className="mt-4 text-sm italic text-neutral-500 dark:text-neutral-400">
                <span className="font-semibold">*</span>: Equal Contribution, <span className="font-semibold">&dagger;</span>: Project Lead, <span className="font-semibold">&Dagger;</span>: Corresponding Author
            </p>
            <div className="space-y-4 mt-4">
                {publications.map((pub, index) => {
                    const categories = researchTracks.filter((track) =>
                        track.works.some((work) => work.href === pub.paper),
                    );

                    return (
                        <motion.div
                            key={pub.id}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.4, delay: 0.1 * index }}
                            className="bg-neutral-50 dark:bg-neutral-800 p-4 rounded-lg shadow-sm border border-neutral-200 dark:border-[rgba(148,163,184,0.24)] hover:shadow-lg transition-all duration-200 hover:scale-[1.02]"
                        >
                            <div className="grid grid-cols-1 gap-x-4 gap-y-3 sm:grid-cols-[10rem_minmax(0,1fr)]">
                                {pub.preview && (
                                    <div className="min-w-0">
                                        <div className="aspect-video relative rounded-lg overflow-hidden bg-neutral-100 dark:bg-neutral-700">
                                            <Image
                                                src={`/papers/${pub.preview}`}
                                                alt={pub.title}
                                                fill
                                                className="object-cover"
                                                sizes="(max-width: 640px) 100vw, 160px"
                                            />
                                        </div>
                                    </div>
                                )}
                                <div className={pub.preview ? 'min-w-0' : 'min-w-0 sm:col-span-2'}>
                                    <h3 className="mb-2 h-12 text-base leading-6">
                                        <Link
                                            href={`/publications#${pub.id}`}
                                            prefetch={true}
                                            title={pub.title}
                                            className="line-clamp-2 font-semibold text-primary transition-colors hover:text-accent"
                                        >
                                            {pub.title}
                                        </Link>
                                    </h3>
                                    <SelectedPublicationAuthors authors={pub.authors} />
                                    {pub.description && (
                                        <p className="text-sm text-neutral-500 dark:text-neutral-500 line-clamp-2">
                                            {pub.description}
                                        </p>
                                    )}
                                </div>
                                <div className="flex min-w-0 items-center gap-4 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:col-span-2">
                                    <div className="w-40 shrink-0 text-left">
                                        {pub.released && (
                                            <span
                                                className={`inline-flex h-[1.875rem] shrink-0 items-center whitespace-nowrap rounded-md border px-2 text-xs font-medium leading-none ${getReleasedClassName(pub.released)}`}
                                            >
                                                {pub.released}
                                            </span>
                                        )}
                                    </div>
                                    <div className="flex shrink-0 items-center gap-1.5">
                                        <PublicationLinks publication={pub} compact />
                                    </div>
                                    <div className="ml-auto flex shrink-0 items-center justify-end text-right">
                                        {categories.map((track) => {
                                            const fullTitle = track.title.replace(/\\/g, ' ').replace(/\s+/g, ' ').trim();

                                            return (
                                                <span
                                                    key={track.id}
                                                    title={fullTitle}
                                                    className={`inline-flex h-[1.875rem] shrink-0 items-center justify-end whitespace-nowrap rounded-md border px-2 text-xs font-medium leading-none ${categoryStyles[track.tone]}`}
                                                >
                                                    {track.id === 'mllm' ? 'MLLM' : fullTitle}
                                                </span>
                                            );
                                        })}
                                    </div>
                                </div>
                            </div>
                        </motion.div>
                    );
                })}
            </div>
        </motion.section>
    );
}
