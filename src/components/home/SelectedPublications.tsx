'use client';

import { motion } from 'framer-motion';
import Link from 'next/link';
import Image from 'next/image';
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
        return 'text-red-600 dark:text-red-400';
    }

    if (text.includes('ccf-b')) {
        return 'text-amber-600 dark:text-amber-400';
    }

    if (text.includes('technical report')) {
        return 'text-blue-600 dark:text-blue-400';
    }

    if (text.includes('arxiv')) {
        return 'text-neutral-700 dark:text-neutral-300';
    }

    return 'text-neutral-900 dark:text-neutral-100';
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
                                {pub.released && (
                                    <p
                                        className={`text-sm font-semibold mb-2 ${getReleasedClassName(pub.released)}`}
                                    >
                                        {pub.released}
                                    </p>
                                )}
                                {pub.description && (
                                    <p className="text-sm text-neutral-500 dark:text-neutral-500 line-clamp-2">
                                        {pub.description}
                                    </p>
                                )}
                            </div>
                        </div>
                    </motion.div>
                ))}
            </div>
        </motion.section>
    );
}
