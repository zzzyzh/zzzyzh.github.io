'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import ReactMarkdown from 'react-markdown';
import type {
    ResearchTone,
    ResearchTrajectoryData,
    ResearchWork,
} from '@/types/researchTrajectory';

interface ResearchTrajectoryProps {
    data: ResearchTrajectoryData;
}

const toneStyles: Record<ResearchTone, {
    text: string;
    line: string;
    border: string;
    surface: string;
    dotBorder: string;
    dotFill: string;
}> = {
    blue: {
        text: 'text-publication-report',
        line: 'bg-publication-report/25',
        border: 'border-publication-report/25',
        surface: 'bg-publication-report/10 hover:bg-publication-report/15',
        dotBorder: 'border-publication-report',
        dotFill: 'bg-publication-report',
    },
    gold: {
        text: 'text-publication-ccf-b',
        line: 'bg-publication-ccf-b/25',
        border: 'border-publication-ccf-b/25',
        surface: 'bg-publication-ccf-b/10 hover:bg-publication-ccf-b/15',
        dotBorder: 'border-publication-ccf-b',
        dotFill: 'bg-publication-ccf-b',
    },
    red: {
        text: 'text-publication-ccf-a',
        line: 'bg-publication-ccf-a/25',
        border: 'border-publication-ccf-a/25',
        surface: 'bg-publication-ccf-a/10 hover:bg-publication-ccf-a/15',
        dotBorder: 'border-publication-ccf-a',
        dotFill: 'bg-publication-ccf-a',
    },
};

function getMonthIndex(date: string): number {
    const [yearText, monthText = '1'] = date.split('-');
    const year = Number.parseInt(yearText, 10);
    const month = Number.parseInt(monthText, 10);
    return year * 12 + Math.max(0, Math.min(11, month - 1));
}

function isPrimaryWork(work: ResearchWork): boolean {
    return work.role === 'primary' || /\btech(?:nical)?\s+report\b/i.test(work.venue);
}

function createCompressedTimelineScale(
    works: ResearchWork[],
    startYear: number,
    endYear: number,
): (date: string) => number {
    const start = startYear * 12;
    const end = (endYear + 1) * 12 - 1;
    const occupiedMonths = new Set(works.map((work) => getMonthIndex(work.date)));
    const firstOccupiedMonth = Math.min(...occupiedMonths, end);
    const intervalWeights: number[] = [];
    const cumulativeWeights = [0];

    for (let month = start; month < end; month += 1) {
        // Empty stretches shared by every track retain time order but consume less space.
        const touchesPaper = occupiedMonths.has(month) || occupiedMonths.has(month + 1);
        const emptyWeight = month < firstOccupiedMonth - 1 ? 0.08 : 0.35;
        intervalWeights.push(touchesPaper ? 1 : emptyWeight);
    }

    for (const weight of intervalWeights) {
        cumulativeWeights.push(cumulativeWeights[cumulativeWeights.length - 1] + weight);
    }

    const totalWeight = cumulativeWeights[cumulativeWeights.length - 1] || 1;

    return (date: string) => {
        const month = Math.max(start, Math.min(end, getMonthIndex(date)));
        const progress = cumulativeWeights[month - start] / totalWeight;
        // Newer dates sit on the left, in the initial scroll viewport.
        return 92 - progress * 89.5;
    };
}

function getYearPosition(year: number, getPosition: (date: string) => number): number {
    return getPosition(`${year}-12`);
}

function getRelaxedTimelinePositions(
    works: ResearchWork[],
    getPosition: (date: string) => number,
): number[] {
    if (works.length === 0) return [];

    const positions = works.map((work) => getPosition(work.date));
    // Preserve the real time scale, only separating nodes that would visually collide.
    const minGap = Math.min(12, 80 / Math.max(1, positions.length - 1));

    for (let index = 1; index < positions.length; index += 1) {
        positions[index] = Math.max(positions[index], positions[index - 1] + minGap);
    }

    if (positions[positions.length - 1] > 92) {
        positions[positions.length - 1] = 92;
        for (let index = positions.length - 2; index >= 0; index -= 1) {
            positions[index] = Math.min(positions[index], positions[index + 1] - minGap);
        }
    }

    if (positions[0] < 12) {
        positions[0] = 12;
        for (let index = 1; index < positions.length; index += 1) {
            positions[index] = Math.max(positions[index], positions[index - 1] + minGap);
        }
    }

    return positions;
}

function ContributionDot({ work, tone }: { work: ResearchWork; tone: ResearchTone }) {
    const styles = toneStyles[tone];

    return (
        <span
            className={`block h-3 w-3 shrink-0 rounded-full border-2 ${styles.dotBorder} ${isPrimaryWork(work)
                ? styles.dotFill
                : 'bg-background'
                }`}
            aria-hidden="true"
        />
    );
}

function TrackTitle({ title }: { title: string }) {
    const lines = title.split('\\\\').map((line) => line.trim());

    return (
        <h3 className="text-sm font-semibold leading-snug text-primary">
            {lines.map((line, index) => (
                <span key={`${line}-${index}`} className="block">
                    {line}
                </span>
            ))}
        </h3>
    );
}

export default function ResearchTrajectory({ data }: ResearchTrajectoryProps) {
    const [selectedYear, setSelectedYear] = useState('all');
    const [selectedRole, setSelectedRole] = useState<'all' | 'primary' | 'coauthor'>('all');
    const availableYears = Array.from(
        { length: data.end_year - data.start_year + 1 },
        (_, index) => data.end_year - index,
    );
    const years = selectedYear === 'all' ? availableYears : [Number(selectedYear)];
    const timeFilteredTracks = data.tracks.map((track) => ({
        ...track,
        works: track.works
            .filter((work) => (
                selectedYear === 'all' || work.date.split('-')[0] === selectedYear
            ))
            .sort((a, b) => getMonthIndex(a.date) - getMonthIndex(b.date))
            .reverse(),
    }));
    const filteredTracks = timeFilteredTracks.map((track) => ({
        ...track,
        works: track.works.filter((work) => (
            selectedRole === 'all' || isPrimaryWork(work) === (selectedRole === 'primary')
        )),
    }));
    const visibleWorkCount = filteredTracks.reduce((count, track) => count + track.works.length, 0);
    const allWorks = timeFilteredTracks.flatMap((track) => track.works);
    const getTimelinePosition = createCompressedTimelineScale(
        allWorks,
        years[years.length - 1],
        years[0],
    );
    const maxWorksInTrack = Math.max(0, ...timeFilteredTracks.map((track) => track.works.length));
    const timelineMinWidth = Math.max(520, years.length * 310, maxWorksInTrack * 100);
    const trackTitleWidth = 192;
    const trajectoryMinWidth = trackTitleWidth + timelineMinWidth;
    const filterButtonClass = (active: boolean) => (
        `rounded-md border px-2.5 py-1.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${active
            ? 'border-primary bg-primary text-background'
            : 'border-neutral-200 bg-background text-neutral-600 hover:border-accent hover:text-primary dark:border-neutral-700'
        }`
    );

    return (
        <motion.section
            id="research-trajectory"
            className="scroll-mt-28"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.45 }}
        >
            <div className="mb-5">
                <h2 className="text-2xl font-serif font-bold text-primary">{data.title}</h2>
                {data.description && (
                    <ReactMarkdown
                        components={{
                            p: ({ children }) => (
                                <p className="mt-2 text-sm leading-relaxed text-neutral-600 dark:text-neutral-500">
                                    {children}
                                </p>
                            ),
                            strong: ({ children }) => (
                                <strong className="font-semibold text-primary">{children}</strong>
                            ),
                        }}
                    >
                        {data.description}
                    </ReactMarkdown>
                )}
            </div>

            <div className="mb-4 space-y-2.5">
                <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
                    <div role="group" aria-label="Filter research by year" className="flex flex-wrap items-center gap-1.5">
                        <span className="mr-1 text-xs font-medium text-neutral-500">Year</span>
                        {['all', ...availableYears.map(String)].map((year) => (
                            <button
                                key={year}
                                type="button"
                                aria-pressed={selectedYear === year}
                                onClick={() => setSelectedYear(year)}
                                className={filterButtonClass(selectedYear === year)}
                            >
                                {year === 'all' ? 'All' : year}
                            </button>
                        ))}
                    </div>
                    <div role="group" aria-label="Filter research by authorship" className="flex flex-wrap items-center gap-1.5">
                        <span className="mr-1 text-xs font-medium text-neutral-500">Authorship</span>
                        {([
                            ['all', 'All'],
                            ['primary', 'First / Co-first / Lead'],
                            ['coauthor', 'Non-first'],
                        ] as const).map(([role, label]) => (
                            <button
                                key={role}
                                type="button"
                                aria-pressed={selectedRole === role}
                                onClick={() => setSelectedRole(role)}
                                className={filterButtonClass(selectedRole === role)}
                            >
                                {label}
                            </button>
                        ))}
                    </div>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 text-[11px] text-neutral-500">
                    <span>Technical reports are included in the first-author group.</span>
                    <span role="status" aria-live="polite" aria-atomic="true" className="tabular-nums">
                        {visibleWorkCount} {visibleWorkCount === 1 ? 'work' : 'works'}
                    </span>
                </div>
            </div>

            {visibleWorkCount === 0 ? (
                <p className="rounded-xl border border-neutral-200 bg-neutral-50/60 px-4 py-10 text-center text-sm text-neutral-500 dark:border-neutral-700 dark:bg-neutral-900/40">
                    No works match these filters. Try another year or authorship group.
                </p>
            ) : (
                <>
                    <div
                        className="hidden overflow-x-auto overscroll-x-contain rounded-xl border border-neutral-200 bg-neutral-50/60 shadow-sm dark:border-[rgba(148,163,184,0.24)] dark:bg-neutral-900/40 md:block"
                        role="region"
                        aria-label="Research trajectory timeline"
                        tabIndex={0}
                    >
                        <div style={{ minWidth: `${trajectoryMinWidth}px` }}>
                            <div className="grid grid-cols-[12rem_minmax(0,1fr)] border-b border-neutral-200 dark:border-[rgba(148,163,184,0.18)]">
                                <div className="sticky left-0 z-30 flex flex-col items-start justify-center gap-1 bg-neutral-50 px-4 py-2 text-[10px] font-medium text-neutral-500 dark:bg-neutral-900">
                                    <span className="inline-flex items-center gap-1.5">
                                        <span className="h-2.5 w-2.5 rounded-full bg-primary" />
                                        First / Co-first / Lead / Report
                                    </span>
                                    <span className="inline-flex items-center gap-1.5">
                                        <span className="h-2.5 w-2.5 rounded-full border-2 border-neutral-500 bg-background" />
                                        Non-first Author
                                    </span>
                                </div>
                                <div className="relative h-12 border-l border-neutral-200 dark:border-[rgba(148,163,184,0.18)]">
                                    <div className="absolute inset-x-0 bottom-3 h-px bg-neutral-200 dark:bg-neutral-800" />
                                    {years.map((year) => (
                                        <div
                                            key={year}
                                            className="absolute bottom-2 -translate-x-1/2"
                                            style={{ left: `${getYearPosition(year, getTimelinePosition)}%` }}
                                        >
                                            <span className="block h-2 w-px bg-neutral-300 dark:bg-neutral-600" />
                                            <span className="absolute bottom-3 left-1/2 -translate-x-1/2 text-[11px] font-semibold text-neutral-500">
                                                {year}
                                            </span>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {filteredTracks.map((track, trackIndex) => {
                                const styles = toneStyles[track.tone];
                                const workPositions = getRelaxedTimelinePositions(
                                    track.works,
                                    getTimelinePosition,
                                );

                                return (
                                    <div
                                        key={track.id}
                                        className={`grid grid-cols-[12rem_minmax(0,1fr)] ${trackIndex < filteredTracks.length - 1
                                            ? 'border-b border-neutral-200 dark:border-[rgba(148,163,184,0.18)]'
                                            : ''
                                            }`}
                                    >
                                        <div className="sticky left-0 z-30 flex h-36 items-center gap-3 bg-neutral-50 px-4 dark:bg-neutral-900">
                                            <span className={`text-xs font-semibold tabular-nums ${styles.text}`}>
                                                {String(trackIndex + 1).padStart(2, '0')}
                                            </span>
                                            <TrackTitle title={track.title} />
                                        </div>

                                        <div className="relative h-36 border-l border-neutral-200 dark:border-[rgba(148,163,184,0.18)]">
                                            {years.map((year) => (
                                                <span
                                                    key={year}
                                                    className="absolute inset-y-0 w-px bg-neutral-200/60 dark:bg-neutral-800/70"
                                                    style={{ left: `${getYearPosition(year, getTimelinePosition)}%` }}
                                                    aria-hidden="true"
                                                />
                                            ))}
                                            <div className={`absolute inset-x-0 top-1/2 h-px ${styles.line}`} />
                                            {track.works.length === 0 && (
                                                <span className="absolute left-4 top-6 text-xs text-neutral-500">No matching works</span>
                                            )}

                                            {track.works.map((work, workIndex) => {
                                                const isAbove = workIndex % 2 === 0;

                                                return (
                                                    <div
                                                        key={`${track.id}-${work.title}`}
                                                        className="absolute inset-y-0 z-10 w-0"
                                                        style={{ left: `${workPositions[workIndex]}%` }}
                                                    >
                                                        <span
                                                            className={`absolute left-1/2 h-3 w-px -translate-x-1/2 ${styles.line} ${isAbove ? 'bottom-1/2' : 'top-1/2'}`}
                                                            aria-hidden="true"
                                                        />
                                                        <span className="absolute left-1/2 top-1/2 z-20 -translate-x-1/2 -translate-y-1/2">
                                                            <ContributionDot work={work} tone={track.tone} />
                                                        </span>
                                                        <a
                                                            href={work.href}
                                                            target="_blank"
                                                            rel="noopener noreferrer"
                                                            className={`absolute left-1/2 w-max max-w-48 -translate-x-1/2 rounded-lg border px-2.5 py-1.5 text-center shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md ${styles.border} ${styles.surface} ${isAbove
                                                                ? 'bottom-[calc(50%+0.75rem)]'
                                                                : 'top-[calc(50%+0.75rem)]'
                                                                }`}
                                                            aria-label={`${work.title}, ${work.venue}, ${work.date}`}
                                                        >
                                                            <span className={`block truncate text-xs font-semibold leading-tight ${styles.text}`}>
                                                                {work.title}
                                                            </span>
                                                            <span className="mt-0.5 block text-[10px] leading-tight text-neutral-500">
                                                                {work.venue}
                                                            </span>
                                                        </a>
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>

                    <div className="space-y-4 md:hidden">
                        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-[11px] font-medium text-neutral-500">
                            <span className="inline-flex items-center gap-1.5">
                                <span className="h-2.5 w-2.5 rounded-full bg-primary" />
                                First / Co-first / Lead / Report
                            </span>
                            <span className="inline-flex items-center gap-1.5">
                                <span className="h-2.5 w-2.5 rounded-full border-2 border-neutral-500 bg-background" />
                                Non-first Author
                            </span>
                        </div>

                        {filteredTracks.map((track, trackIndex) => {
                            const styles = toneStyles[track.tone];

                            return (
                                <div
                                    key={track.id}
                                    className={`rounded-xl border bg-neutral-50 p-4 shadow-sm dark:bg-neutral-900/50 ${styles.border}`}
                                >
                                    <div className="flex items-start gap-3">
                                        <span className={`text-xs font-semibold tabular-nums ${styles.text}`}>
                                            {String(trackIndex + 1).padStart(2, '0')}
                                        </span>
                                        <TrackTitle title={track.title} />
                                    </div>
                                    <div className="mt-4 space-y-2">
                                        {track.works.length === 0 && (
                                            <p className="text-xs text-neutral-500">No matching works</p>
                                        )}
                                        {track.works.map((work) => (
                                            <a
                                                key={`${track.id}-${work.title}`}
                                                href={work.href}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className={`flex items-center gap-3 rounded-lg border px-3 py-2 transition-colors ${styles.border} ${styles.surface}`}
                                            >
                                                <ContributionDot work={work} tone={track.tone} />
                                                <span className="min-w-0 flex-1">
                                                    <span className={`block truncate text-xs font-semibold ${styles.text}`}>
                                                        {work.title}
                                                    </span>
                                                    <span className="block text-[10px] text-neutral-500">{work.venue}</span>
                                                </span>
                                                <span className="text-[10px] tabular-nums text-neutral-500">
                                                    {work.date.replace('-', '.')}
                                                </span>
                                            </a>
                                        ))}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </>
            )}
        </motion.section>
    );
}
