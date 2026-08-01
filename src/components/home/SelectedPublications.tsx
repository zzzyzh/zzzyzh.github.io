'use client';

import { motion } from 'framer-motion';
import Link from 'next/link';
import Image from 'next/image';
import { Globe } from 'lucide-react';
import { Publication } from '@/types/publication';
import { useMessages } from '@/lib/i18n/useMessages';

interface SelectedPublicationsProps {
    publications: Publication[];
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

function ArxivIcon() {
    return (
        <span className="text-[10px] font-semibold italic leading-none tracking-tight">
            arXiv
        </span>
    );
}

export default function SelectedPublications({ publications, title, enableOnePageMode = false }: SelectedPublicationsProps) {
    const messages = useMessages();
    const resolvedTitle = title || messages.home.selectedPublications;
    const shouldScroll = publications.length > 3;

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
            <div
                className={shouldScroll
                    ? 'space-y-4 max-h-[34rem] overflow-y-auto pr-2'
                    : 'space-y-4'}
            >
                {publications.map((pub, index) => (
                    <motion.div
                        key={pub.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.4, delay: 0.1 * index }}
                        className="bg-neutral-50 dark:bg-neutral-800 p-4 rounded-lg shadow-sm border border-neutral-200 dark:border-[rgba(148,163,184,0.24)] hover:shadow-lg transition-all duration-200 hover:scale-[1.02]"
                    >
                        <div className="flex flex-col sm:flex-row gap-4">
                            {pub.preview && (
                                <div className="w-full sm:w-40 flex-shrink-0">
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
                            <div className="flex-grow">
                                <h3 className="mb-2 leading-tight">
                                    <Link
                                        href={`/publications#${pub.id}`}
                                        prefetch={true}
                                        className="font-semibold text-primary transition-colors hover:text-accent"
                                    >
                                        {pub.title}
                                    </Link>
                                </h3>
                                <p className="text-sm text-neutral-600 dark:text-neutral-500 mb-1">
                                    {pub.authors.map((author, idx) => (
                                        <span key={idx}>
                                            <span className={`${author.isHighlighted ? 'font-semibold text-accent' : ''} ${author.isCoAuthor ? `underline underline-offset-4 ${author.isHighlighted ? 'decoration-accent' : 'decoration-neutral-400'}` : ''}`}>
                                                {author.name}
                                            </span>
                                            {author.isCoAuthor && (
                                                <sup className={`ml-0 ${author.isHighlighted ? 'text-accent' : 'text-neutral-600 dark:text-neutral-500'}`}>*</sup>
                                            )}
                                            {author.isCorresponding && (
                                                <sup className={`ml-0 ${author.isHighlighted ? 'text-accent' : 'text-neutral-600 dark:text-neutral-500'}`}>†</sup>
                                            )}
                                            {author.hasDoubleDagger && (
                                                <sup className={`ml-0 ${author.isHighlighted ? 'text-accent' : 'text-neutral-600 dark:text-neutral-500'}`}>‡</sup>
                                            )}
                                            {idx < pub.authors.length - 1 && ', '}
                                        </span>
                                    ))}
                                </p>
                                {pub.description && (
                                    <p className="text-sm text-neutral-500 dark:text-neutral-500 line-clamp-2">
                                        {pub.description}
                                    </p>
                                )}
                                {(pub.released || pub.project || pub.paper) && (
                                    <div className="mt-3 flex flex-wrap items-center gap-2">
                                        {pub.released && (
                                            <span
                                                className={`inline-flex items-center whitespace-nowrap rounded-md border px-3 py-1 text-xs font-medium ${getReleasedClassName(pub.released)}`}
                                            >
                                                {pub.released}
                                            </span>
                                        )}
                                        {pub.project && (
                                            <a
                                                href={pub.project}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="inline-flex items-center rounded-md border border-transparent bg-neutral-100 px-3 py-1 text-xs font-medium text-neutral-700 transition-colors hover:bg-accent hover:text-white dark:bg-neutral-900 dark:text-neutral-500"
                                            >
                                                <Globe className="mr-1.5 h-3.5 w-3.5" />
                                                Project
                                            </a>
                                        )}
                                        {pub.paper && (
                                            <a
                                                href={pub.paper}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="inline-flex items-center rounded-md border border-transparent bg-neutral-100 px-3 py-1 text-xs font-medium text-neutral-700 transition-colors hover:bg-accent hover:text-white dark:bg-neutral-900 dark:text-neutral-500"
                                            >
                                                <span className="mr-1.5 inline-flex items-center">
                                                    <ArxivIcon />
                                                </span>
                                                Paper
                                            </a>
                                        )}
                                    </div>
                                )}
                            </div>
                        </div>
                    </motion.div>
                ))}
            </div>
        </motion.section>
    );
}
