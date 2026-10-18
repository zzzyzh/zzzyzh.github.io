'use client';

import { useState, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Image from 'next/image';
import {
    MagnifyingGlassIcon,
    FunnelIcon,
    CalendarIcon,
    BookOpenIcon,
    DocumentTextIcon
} from '@heroicons/react/24/outline';
import { Globe, Github } from 'lucide-react';
import { Publication } from '@/types/publication';
import { PublicationPageConfig } from '@/types/page';
import { cn } from '@/lib/utils';
import { useMessages } from '@/lib/i18n/useMessages';

interface PublicationsListProps {
    config: PublicationPageConfig;
    publications: Publication[];
    embedded?: boolean;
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

function HuggingFaceIcon() {
    return <span className="text-sm leading-none">🤗</span>;
}

export default function PublicationsList({ config, publications, embedded = false }: PublicationsListProps) {
    const messages = useMessages();
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedYear, setSelectedYear] = useState<number | 'all'>('all');
    const [selectedType, setSelectedType] = useState<string | 'all'>('all');
    const [showFilters, setShowFilters] = useState(false);
    const [expandedAbstractId, setExpandedAbstractId] = useState<string | null>(null);

    useEffect(() => {
        if (embedded) return;

        const scrollToHashTarget = () => {
            const hash = window.location.hash.slice(1);
            if (!hash) return;

            const target = document.getElementById(hash);
            if (!target) return;

            requestAnimationFrame(() => {
                target.scrollIntoView({
                    behavior: 'smooth',
                    block: 'center',
                });
            });
        };

        scrollToHashTarget();
        window.addEventListener('hashchange', scrollToHashTarget);

        return () => {
            window.removeEventListener('hashchange', scrollToHashTarget);
        };
    }, [embedded]);

    // Extract unique years and types for filters
    const years = useMemo(() => {
        const uniqueYears = Array.from(new Set(publications.map(p => p.year)));
        return uniqueYears.sort((a, b) => b - a);
    }, [publications]);

    const types = useMemo(() => {
        const uniqueTypes = Array.from(new Set(publications.map(p => p.type)));
        return uniqueTypes.sort();
    }, [publications]);

    const ccfStats = useMemo(() => {
        return publications.reduce((stats, publication) => {
            const isFirstAuthor = publication.authors[0]?.isHighlighted === true;
            const isCoFirstAuthor = publication.authors.some(
                author => author.isHighlighted && author.isCoAuthor
            );

            if (!isFirstAuthor && !isCoFirstAuthor) {
                return stats;
            }

            const released = publication.released?.toLowerCase() || '';
            if (!released) {
                return stats;
            }

            stats.total += 1;

            if (released.includes('ccf-a')) {
                stats.ccfA += 1;
            } else if (released.includes('ccf-b')) {
                stats.ccfB += 1;
            }

            return stats;
        }, { total: 0, ccfA: 0, ccfB: 0 });
    }, [publications]);

    const publishedStats = useMemo(() => {
        return publications.reduce((stats, publication) => {
            const released = publication.released?.toLowerCase() || '';
            const isPreprint = released.includes('arxiv');
            const isTechnicalReport = released.includes('technical report');

            if (!released) {
                return stats;
            }

            stats.total += 1;

            if (isPreprint || isTechnicalReport) {
                stats.arxiv += 1;
            } else if (released.includes('ccf-a')) {
                stats.ccfA += 1;
            } else if (released.includes('ccf-b')) {
                stats.ccfB += 1;
            } else if (publication.type === 'conference') {
                stats.ei += 1;
            }

            return stats;
        }, { total: 0, ccfA: 0, ccfB: 0, ei: 0, arxiv: 0 });
    }, [publications]);

    // Filter publications
    const filteredPublications = useMemo(() => {
        return publications.filter(pub => {
            const matchesSearch =
                pub.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                pub.authors.some(author => author.name.toLowerCase().includes(searchQuery.toLowerCase())) ||
                pub.journal?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                pub.conference?.toLowerCase().includes(searchQuery.toLowerCase());

            const matchesYear = selectedYear === 'all' || pub.year === selectedYear;
            const matchesType = selectedType === 'all' || pub.type === selectedType;

            return matchesSearch && matchesYear && matchesType;
        });
    }, [publications, searchQuery, selectedYear, selectedType]);

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.4 }}
        >
            <div className="mb-8">
                <h1 className={`${embedded ? "text-2xl" : "text-4xl"} font-serif font-bold text-primary mb-4`}>{config.title}</h1>
                {config.description && (
                    <p className={`${embedded ? "text-base" : "text-lg"} text-neutral-600 dark:text-neutral-500 max-w-2xl`}>
                        {config.description}
                    </p>
                )}
                {!embedded && (
                    <>
                        <p className="mt-3 text-sm italic text-neutral-500 dark:text-neutral-400">
                            <span className="font-semibold">*</span>: Equal Contribution, <span className="font-semibold">&dagger;</span>: Project Lead, <span className="font-semibold">&Dagger;</span>: Corresponding Author
                        </p>
                        <div className="mt-4 grid gap-y-2 text-sm sm:grid-cols-[max-content_1fr] sm:items-center sm:gap-x-3">
                            <span className="font-medium text-neutral-600 dark:text-neutral-300">
                                {messages.publications.firstAuthorCcfStats}
                            </span>
                            <div className="flex flex-wrap items-center gap-2">
                                <span className="inline-flex w-28 shrink-0 items-center justify-between gap-2 rounded-md border border-info/25 bg-info/10 px-3 py-1 text-info">
                                    <span>Total</span>
                                    <span className="font-semibold tabular-nums">{ccfStats.total}</span>
                                </span>
                                <span className="inline-flex w-28 shrink-0 items-center justify-between gap-2 rounded-md border border-publication-ccf-a/25 bg-publication-ccf-a/10 px-3 py-1 text-publication-ccf-a">
                                    <span>CCF-A</span>
                                    <span className="font-semibold tabular-nums">{ccfStats.ccfA}</span>
                                </span>
                                <span className="inline-flex w-28 shrink-0 items-center justify-between gap-2 rounded-md border border-publication-ccf-b/25 bg-publication-ccf-b/10 px-3 py-1 text-publication-ccf-b">
                                    <span>CCF-B</span>
                                    <span className="font-semibold tabular-nums">{ccfStats.ccfB}</span>
                                </span>
                            </div>
                            <span className="font-medium text-neutral-600 dark:text-neutral-300">
                                Published Papers
                            </span>
                            <div className="flex flex-wrap items-center gap-2">
                                <span className="inline-flex w-28 shrink-0 items-center justify-between gap-2 rounded-md border border-info/25 bg-info/10 px-3 py-1 text-info">
                                    <span>Total</span>
                                    <span className="font-semibold tabular-nums">{publishedStats.total}</span>
                                </span>
                                <span className="inline-flex w-28 shrink-0 items-center justify-between gap-2 rounded-md border border-publication-ccf-a/25 bg-publication-ccf-a/10 px-3 py-1 text-publication-ccf-a">
                                    <span>CCF-A</span>
                                    <span className="font-semibold tabular-nums">{publishedStats.ccfA}</span>
                                </span>
                                <span className="inline-flex w-28 shrink-0 items-center justify-between gap-2 rounded-md border border-publication-ccf-b/25 bg-publication-ccf-b/10 px-3 py-1 text-publication-ccf-b">
                                    <span>CCF-B</span>
                                    <span className="font-semibold tabular-nums">{publishedStats.ccfB}</span>
                                </span>
                                <span className="inline-flex w-28 shrink-0 items-center justify-between gap-2 rounded-md border border-publication-ei/25 bg-publication-ei/10 px-3 py-1 text-publication-ei">
                                    <span>EI</span>
                                    <span className="font-semibold tabular-nums">{publishedStats.ei}</span>
                                </span>
                                <span className="inline-flex w-28 shrink-0 items-center justify-between gap-2 rounded-md border border-publication-preprint/20 bg-publication-preprint/10 px-3 py-1 text-publication-preprint">
                                    <span>ArXiv</span>
                                    <span className="font-semibold tabular-nums">{publishedStats.arxiv}</span>
                                </span>
                            </div>
                        </div>
                    </>
                )}
            </div>

            {/* Search and Filter Controls */}
            <div className="mb-8 space-y-4">
                {/* ... (keep existing controls) ... */}
                <div className="flex flex-col sm:flex-row gap-4">
                    <div className="relative flex-grow">
                        <MagnifyingGlassIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-neutral-400" />
                        <input
                            type="text"
                            placeholder={messages.publications.searchPlaceholder}
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="w-full pl-10 pr-4 py-2 rounded-lg border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 focus:ring-2 focus:ring-accent focus:border-transparent transition-all duration-200"
                        />
                    </div>
                    <button
                        onClick={() => setShowFilters(!showFilters)}
                        className={cn(
                            "flex items-center justify-center px-4 py-2 rounded-lg border transition-all duration-200",
                            showFilters
                                ? "bg-accent text-white border-accent"
                                : "bg-white dark:bg-neutral-900 border-neutral-200 dark:border-neutral-800 text-neutral-600 hover:border-accent hover:text-accent"
                        )}
                    >
                        <FunnelIcon className="h-5 w-5 mr-2" />
                        {messages.publications.filters}
                    </button>
                </div>

                <AnimatePresence>
                    {showFilters && (
                        <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            exit={{ opacity: 0, height: 0 }}
                            className="overflow-hidden"
                        >
                            <div className="p-4 bg-neutral-50 dark:bg-neutral-800/50 rounded-lg border border-neutral-200 dark:border-neutral-800 flex flex-wrap gap-6">
                                {/* Year Filter */}
                                <div className="space-y-2">
                                    <label className="text-sm font-medium text-neutral-700 dark:text-neutral-300 flex items-center">
                                        <CalendarIcon className="h-4 w-4 mr-1" /> {messages.publications.year}
                                    </label>
                                    <div className="flex flex-wrap gap-2">
                                        <button
                                            onClick={() => setSelectedYear('all')}
                                            className={cn(
                                                "px-3 py-1 text-xs rounded-full transition-colors",
                                                selectedYear === 'all'
                                                    ? "bg-accent text-white"
                                                    : "bg-white dark:bg-neutral-800 text-neutral-600 hover:bg-neutral-100 dark:hover:bg-neutral-700"
                                            )}
                                        >
                                            {messages.common.all}
                                        </button>
                                        {years.map(year => (
                                            <button
                                                key={year}
                                                onClick={() => setSelectedYear(year)}
                                                className={cn(
                                                    "px-3 py-1 text-xs rounded-full transition-colors",
                                                    selectedYear === year
                                                        ? "bg-accent text-white"
                                                        : "bg-white dark:bg-neutral-800 text-neutral-600 hover:bg-neutral-100 dark:hover:bg-neutral-700"
                                                )}
                                            >
                                                {year}
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                {/* Type Filter */}
                                <div className="space-y-2">
                                    <label className="text-sm font-medium text-neutral-700 dark:text-neutral-300 flex items-center">
                                        <BookOpenIcon className="h-4 w-4 mr-1" /> {messages.publications.type}
                                    </label>
                                    <div className="flex flex-wrap gap-2">
                                        <button
                                            onClick={() => setSelectedType('all')}
                                            className={cn(
                                                "px-3 py-1 text-xs rounded-full transition-colors",
                                                selectedType === 'all'
                                                    ? "bg-accent text-white"
                                                    : "bg-white dark:bg-neutral-800 text-neutral-600 hover:bg-neutral-100 dark:hover:bg-neutral-700"
                                            )}
                                        >
                                            {messages.common.all}
                                        </button>
                                        {types.map(type => (
                                            <button
                                                key={type}
                                                onClick={() => setSelectedType(type)}
                                                className={cn(
                                                    "px-3 py-1 text-xs rounded-full capitalize transition-colors",
                                                    selectedType === type
                                                        ? "bg-accent text-white"
                                                        : "bg-white dark:bg-neutral-800 text-neutral-600 hover:bg-neutral-100 dark:hover:bg-neutral-700"
                                                )}
                                            >
                                                {type.replace('-', ' ')}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>

            {/* Publications Grid */}
            <div className="space-y-6">
                {filteredPublications.length === 0 ? (
                    <div className="text-center py-12 text-neutral-500">
                        {messages.publications.noResults}
                    </div>
                ) : (
                    filteredPublications.map((pub, index) => (
                        <motion.div
                            key={pub.id}
                            id={pub.id}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.4, delay: 0.1 * index }}
                            className="scroll-mt-24 bg-white dark:bg-neutral-900 p-6 rounded-xl shadow-sm border border-neutral-200 dark:border-neutral-800 hover:shadow-md transition-all duration-200"
                        >
                            <div className="flex flex-col md:flex-row gap-6">
                                {pub.preview && (
                                    <div className="w-full md:w-48 flex-shrink-0">
                                        <div className="aspect-video md:aspect-[4/3] relative rounded-lg overflow-hidden bg-neutral-100 dark:bg-neutral-800">
                                            <Image
                                                src={`/papers/${pub.preview}`}
                                                alt={pub.title}
                                                fill
                                                className="object-cover"
                                                sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                                            />
                                        </div>
                                    </div>
                                )}
                                <div className="flex-grow">
                                    <h3 className={`${embedded ? "text-lg" : "text-xl"} font-semibold text-primary mb-2 leading-tight`}>
                                        {pub.title}
                                    </h3>
                                    <p className={`${embedded ? "text-sm" : "text-base"} text-neutral-600 dark:text-neutral-400 mb-2`}>
                                        {pub.authors.map((author, idx) => (
                                            <span key={idx}>
                                                <span className={`${author.isHighlighted ? 'font-semibold text-accent' : ''} ${author.isCoAuthor ? `underline underline-offset-4 ${author.isHighlighted ? 'decoration-accent' : 'decoration-neutral-400'}` : ''}`}>
                                                    {author.name}
                                                </span>
                                                {author.isCoAuthor && (
                                                    <sup className={`ml-0 ${author.isHighlighted ? 'text-accent' : 'text-neutral-600 dark:text-neutral-400'}`}>*</sup>
                                                )}
                                                {author.isCorresponding && (
                                                    <sup className={`ml-0 ${author.isHighlighted ? 'text-accent' : 'text-neutral-600 dark:text-neutral-400'}`}>†</sup>
                                                )}
                                                {author.hasDoubleDagger && (
                                                    <sup className={`ml-0 ${author.isHighlighted ? 'text-accent' : 'text-neutral-600 dark:text-neutral-400'}`}>‡</sup>
                                                )}
                                                {idx < pub.authors.length - 1 && ', '}
                                            </span>
                                        ))}
                                    </p>
                                    {pub.description && (
                                        <p className="text-sm text-neutral-600 dark:text-neutral-500 line-clamp-3">
                                            {pub.description}
                                        </p>
                                    )}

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
                                                className="inline-flex items-center rounded-md border border-transparent bg-neutral-100 px-3 py-1 text-xs font-medium text-neutral-700 transition-colors hover:bg-accent hover:text-white dark:bg-neutral-800 dark:text-neutral-300"
                                            >
                                                <Globe className="h-3.5 w-3.5 mr-1.5" />
                                                Project
                                            </a>
                                        )}
                                        {pub.paper && (
                                            <a
                                                href={pub.paper}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="inline-flex items-center rounded-md border border-transparent bg-neutral-100 px-3 py-1 text-xs font-medium text-neutral-700 transition-colors hover:bg-accent hover:text-white dark:bg-neutral-800 dark:text-neutral-300"
                                            >
                                                <span className="mr-1.5 inline-flex items-center">
                                                    <ArxivIcon />
                                                </span>
                                                Paper
                                            </a>
                                        )}
                                        {(pub.github || pub.code) && (
                                            <a
                                                href={pub.github || pub.code}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="inline-flex items-center rounded-md border border-transparent bg-neutral-100 px-3 py-1 text-xs font-medium text-neutral-700 transition-colors hover:bg-accent hover:text-white dark:bg-neutral-800 dark:text-neutral-300"
                                            >
                                                <Github className="h-3.5 w-3.5 mr-1.5" />
                                                Code
                                            </a>
                                        )}
                                        {pub.huggingface && (
                                            <a
                                                href={pub.huggingface}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="inline-flex items-center rounded-md border border-transparent bg-neutral-100 px-3 py-1 text-xs font-medium text-neutral-700 transition-colors hover:bg-accent hover:text-white dark:bg-neutral-800 dark:text-neutral-300"
                                            >
                                                <span className="mr-1.5 inline-flex items-center">
                                                    <HuggingFaceIcon />
                                                </span>
                                                HuggingFace
                                            </a>
                                        )}
                                        {pub.doi && (
                                            <a
                                                href={`https://doi.org/${pub.doi}`}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="inline-flex items-center rounded-md border border-transparent bg-neutral-100 px-3 py-1 text-xs font-medium text-neutral-700 transition-colors hover:bg-accent hover:text-white dark:bg-neutral-800 dark:text-neutral-300"
                                            >
                                                DOI
                                            </a>
                                        )}
                                        {pub.abstract && (
                                            <button
                                                onClick={() => setExpandedAbstractId(expandedAbstractId === pub.id ? null : pub.id)}
                                                className={cn(
                                                    "inline-flex items-center rounded-md border border-transparent px-3 py-1 text-xs font-medium transition-colors",
                                                    expandedAbstractId === pub.id
                                                        ? "bg-accent text-white"
                                                        : "bg-neutral-100 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300 hover:bg-accent hover:text-white"
                                                )}
                                            >
                                                <DocumentTextIcon className="h-3 w-3 mr-1.5" />
                                                {messages.publications.abstract}
                                            </button>
                                        )}
                                    </div>

                                    <AnimatePresence>
                                        {expandedAbstractId === pub.id && pub.abstract ? (
                                            <motion.div
                                                key="abstract"
                                                initial={{ opacity: 0, height: 0 }}
                                                animate={{ opacity: 1, height: 'auto' }}
                                                exit={{ opacity: 0, height: 0 }}
                                                className="overflow-hidden mt-4"
                                            >
                                                <div className="bg-neutral-50 dark:bg-neutral-800 rounded-lg p-4 border border-neutral-200 dark:border-neutral-700">
                                                    <p className="text-sm text-neutral-600 dark:text-neutral-500 leading-relaxed">
                                                        {pub.abstract}
                                                    </p>
                                                </div>
                                            </motion.div>
                                        ) : null}
                                    </AnimatePresence>
                                </div>
                            </div>
                        </motion.div>
                    ))
                )}
            </div>
        </motion.div>
    );
}
