import { FileText, Globe, Github } from 'lucide-react';
import type { Publication } from '@/types/publication';

const compactWidths: Record<string, string> = {
    Project: 'w-[5.25rem]',
    Paper: 'w-[4.5rem]',
    Code: 'w-[4.5rem]',
    HuggingFace: 'w-[6.75rem]',
    DOI: 'w-16',
    PDF: 'w-16',
    Website: 'w-[5.25rem]',
};

interface PublicationLinksProps {
    publication: Publication;
    compact?: boolean;
}

export default function PublicationLinks({ publication, compact = false }: PublicationLinksProps) {
    const iconClassName = compact ? 'h-3 w-3' : 'h-3.5 w-3.5';
    const links = [
        { label: 'Project', href: publication.project, icon: <Globe className={iconClassName} /> },
        { label: 'Paper', href: publication.paper, icon: compact ? <FileText className={iconClassName} /> : <span className="text-[10px] font-semibold italic leading-none tracking-tight">arXiv</span> },
        { label: 'Code', href: publication.github, icon: <Github className={iconClassName} /> },
        { label: 'Code', href: publication.code, icon: <Github className={iconClassName} /> },
        { label: 'HuggingFace', href: publication.huggingface, icon: <span className={compact ? 'text-xs leading-none' : 'text-sm leading-none'}>🤗</span> },
        { label: 'DOI', href: publication.doi ? `https://doi.org/${publication.doi}` : undefined },
        { label: 'PDF', href: publication.pdfUrl, icon: <FileText className={iconClassName} /> },
        { label: 'Website', href: publication.url, icon: <Globe className={iconClassName} /> },
    ];
    const seen = new Set<string>();

    return links.map(({ label, href, icon }) => {
        if (!href || seen.has(href)) return null;
        seen.add(href);

        return (
            <a
                key={href}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                title={label}
                className={compact
                    ? `${compactWidths[label]} inline-flex h-[1.875rem] shrink-0 items-center justify-start gap-1 whitespace-nowrap rounded-md border border-neutral-200 bg-white px-1.5 text-xs font-medium text-neutral-700 transition-colors hover:border-accent hover:bg-accent hover:text-white dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-500`
                    : 'inline-flex items-center gap-1.5 rounded-md border border-neutral-200 bg-neutral-100 px-3 py-1 text-xs font-medium text-neutral-700 transition-colors hover:border-accent hover:bg-accent hover:text-white dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-500'}
            >
                {icon}
                {label}
            </a>
        );
    });
}
