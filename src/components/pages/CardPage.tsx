'use client';

import { motion } from 'framer-motion';
import Image from 'next/image';
import ReactMarkdown from 'react-markdown';
import { CardPageConfig } from '@/types/page';
import GitHubRepositoryCard from '@/components/pages/GitHubRepositoryCard';

export default function CardPage({ config, embedded = false }: { config: CardPageConfig; embedded?: boolean }) {
    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.4 }}
        >
            <div className={embedded ? "mb-4" : "mb-8"}>
                <h1 className={`${embedded ? "text-2xl" : "text-4xl"} font-serif font-bold text-primary mb-4`}>{config.title}</h1>
                {config.description && (
                    <p className={`${embedded ? "text-base" : "text-lg"} text-neutral-600 dark:text-neutral-500 max-w-2xl`}>
                        {config.description}
                    </p>
                )}
            </div>

            <div className={`grid ${embedded ? "gap-4" : "gap-6"}`}>
                {config.items.map((item, index) => item.github ? (
                    <GitHubRepositoryCard
                        key={item.github.repository}
                        item={item}
                        github={item.github}
                        embedded={embedded}
                        index={index}
                    />
                ) : (
                    <motion.div
                        key={index}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.4, delay: 0.1 * index }}
                        className={`bg-white dark:bg-neutral-900 ${embedded ? "p-4" : "p-6"} rounded-xl shadow-sm border border-neutral-200 dark:border-neutral-800 hover:shadow-lg transition-all duration-200 hover:scale-[1.01]`}
                    >
                        <div className="flex justify-between items-start mb-2">
                            <div className="flex items-center gap-3">
                                {item.image && (
                                    <div className="flex-shrink-0 overflow-hidden rounded-md border border-neutral-200 dark:border-neutral-800 bg-white">
                                        <Image
                                            src={item.image}
                                            alt={`${item.subtitle?.replace(/\[([^\]]+)\]\([^)]+\)/g, '$1') || item.title} icon`}
                                            width={embedded ? 32 : 40}
                                            height={embedded ? 32 : 40}
                                            className="h-8 w-8 object-contain p-1 sm:h-10 sm:w-10"
                                        />
                                    </div>
                                )}
                                {item.link ? (
                                    <a
                                        href={item.link}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className={`${embedded ? "text-lg" : "text-xl"} font-semibold text-primary transition-colors hover:text-accent`}
                                    >
                                        {item.title}
                                    </a>
                                ) : (
                                    <h3 className={`${embedded ? "text-lg" : "text-xl"} font-semibold text-primary`}>{item.title}</h3>
                                )}
                            </div>
                            {item.date && (
                                <span className="text-sm text-neutral-500 font-medium bg-neutral-100 dark:bg-neutral-800 px-2 py-1 rounded">
                                    {item.date}
                                </span>
                            )}
                        </div>
                        {item.subtitle && (
                            <ReactMarkdown
                                components={{
                                    p: ({ children }) => (
                                        <p className={`${embedded ? "text-sm" : "text-base"} text-accent font-medium mb-3`}>{children}</p>
                                    ),
                                    a: ({ ...props }) => (
                                        <a
                                            {...props}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="transition-colors hover:underline"
                                        />
                                    ),
                                }}
                            >
                                {item.subtitle}
                            </ReactMarkdown>
                        )}
                        {item.content && (
                            <div className={`${embedded ? "text-sm" : "text-base"} text-neutral-600 dark:text-neutral-500 leading-relaxed`}>
                                <ReactMarkdown
                                    components={{
                                        p: ({ children }) => <p className="mb-0">{children}</p>,
                                        a: ({ ...props }) => (
                                            <a
                                                {...props}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="text-accent font-medium transition-colors hover:underline"
                                            />
                                        ),
                                    }}
                                >
                                    {item.content}
                                </ReactMarkdown>
                            </div>
                        )}
                        {item.tags && (
                            <div className="flex flex-wrap gap-2 mt-4">
                                {item.tags.map(tag => (
                                    <span key={tag} className="text-xs text-neutral-500 bg-neutral-50 dark:bg-neutral-800/50 px-2 py-1 rounded border border-neutral-100 dark:border-neutral-800">
                                        {tag}
                                    </span>
                                ))}
                            </div>
                        )}
                    </motion.div>
                ))}
            </div>
        </motion.div>
    );
}
