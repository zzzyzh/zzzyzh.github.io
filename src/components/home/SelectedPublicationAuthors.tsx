'use client';

import { useLayoutEffect, useRef, useState } from 'react';
import type { Author } from '@/types/publication';

const others: Author = { name: 'others' };

function summarizeAuthors(authors: Author[], prefixLength: number): Author[] {
    if (prefixLength >= authors.length) return authors;

    const visible: Author[] = [];
    authors.forEach((author, index) => {
        const keep = index < prefixLength
            || index === 0
            || index === authors.length - 1
            || author.isHighlighted
            || author.isCoAuthor
            || author.isCorresponding
            || author.hasDoubleDagger;

        if (keep) {
            // Adjacent omitted groups and existing BibTeX placeholders share one label.
            if (author.name.toLowerCase() !== 'others' || visible[visible.length - 1]?.name.toLowerCase() !== 'others') {
                visible.push(author);
            }
        } else if (visible[visible.length - 1]?.name.toLowerCase() !== 'others') {
            visible.push(others);
        }
    });

    return visible;
}

function authorMarkers(author: Author): string {
    return `${author.isCoAuthor ? '*' : ''}${author.isCorresponding ? '†' : ''}${author.hasDoubleDagger ? '‡' : ''}`;
}

export default function SelectedPublicationAuthors({ authors }: { authors: Author[] }) {
    const containerRef = useRef<HTMLDivElement>(null);
    const measurementRef = useRef<HTMLParagraphElement>(null);
    const [prefixLength, setPrefixLength] = useState(authors.length);
    const [fontSize, setFontSize] = useState(14);
    const visibleAuthors = summarizeAuthors(authors, prefixLength);

    useLayoutEffect(() => {
        const container = containerRef.current;
        const measurement = measurementRef.current;
        if (!container || !measurement) return;

        let active = true;
        const fitAuthors = () => {
            if (!active || container.clientWidth === 0) return;

            // Preserve marked and final authors even on narrow screens, within two lines.
            for (const size of [14, 13, 12, 11, 10, 9]) {
                measurement.style.fontSize = `${size}px`;
                for (let count = authors.length; count >= 0; count -= 1) {
                    const fragment = document.createDocumentFragment();
                    const candidates = summarizeAuthors(authors, count);

                    candidates.forEach((author, index) => {
                        const name = document.createElement('span');
                        name.textContent = author.name;
                        if (author.isHighlighted) name.className = 'font-semibold';
                        fragment.append(name);

                        const markers = authorMarkers(author);
                        if (markers) {
                            const sup = document.createElement('sup');
                            sup.textContent = markers;
                            fragment.append(sup);
                        }
                        if (index < candidates.length - 1) fragment.append(', ');
                    });

                    measurement.replaceChildren(fragment);
                    if (measurement.getBoundingClientRect().height <= container.clientHeight + 0.5 || (size === 9 && count === 0)) {
                        setPrefixLength(count);
                        setFontSize(size);
                        return;
                    }
                }
            }
        };

        fitAuthors();
        const observer = new ResizeObserver(fitAuthors);
        observer.observe(container);
        document.fonts.ready.then(fitAuthors);

        return () => {
            active = false;
            observer.disconnect();
        };
    }, [authors]);

    return (
        <div ref={containerRef} style={{ fontSize }} className="relative h-10 text-sm leading-5 text-neutral-600 dark:text-neutral-500">
            <p className="h-full overflow-hidden" title={authors.map((author) => author.name).join(', ')}>
                {visibleAuthors.map((author, index) => (
                    <span key={`${author.name}-${index}`}>
                        <span className={`${author.isHighlighted ? 'font-semibold text-accent' : ''} ${author.isCoAuthor ? `underline underline-offset-4 ${author.isHighlighted ? 'decoration-accent' : 'decoration-neutral-400'}` : ''}`}>
                            {author.name}
                        </span>
                        {authorMarkers(author) && <sup>{authorMarkers(author)}</sup>}
                        {index < visibleAuthors.length - 1 && ', '}
                    </span>
                ))}
            </p>
            <p ref={measurementRef} aria-hidden="true" className="pointer-events-none invisible absolute inset-x-0 top-0" />
        </div>
    );
}
