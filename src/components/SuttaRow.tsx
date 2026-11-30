import { ArrowUpRight } from 'lucide-react';
import { SuttaItem } from '../types';

interface SuttaRowProps {
  sutta: SuttaItem;
  onTopicClick?: (topicTitle: string) => void;
}

export function SuttaRow({ sutta, onTopicClick }: SuttaRowProps) {
  return (
    <li className="group border-b border-[var(--edge)] transition-colors hover:bg-[var(--paper)] last:border-b-0">
      <div className="flex flex-col gap-1.5 px-3 py-3.5 sm:grid sm:grid-cols-[5.75rem_minmax(0,1fr)_auto] sm:items-baseline sm:gap-x-4 sm:px-4">
        {/* Top / Left meta row on mobile; Col 1 on desktop */}
        <div className="flex items-center justify-between gap-2 sm:block">
          <span className="font-sans text-sm font-bold tabular-nums text-[var(--wine)]">
            {sutta.code}
          </span>
          <div className="flex items-center gap-2 text-xs text-[var(--muted)] sm:hidden">
            {sutta.date && (
              <>
                <time dateTime={sutta.date} className="tabular-nums">
                  {sutta.date}
                </time>
                <span aria-hidden="true">·</span>
              </>
            )}
            <span className="text-[var(--wine)]">{sutta.source}</span>
          </div>
        </div>

        {/* Title & unboxed topics */}
        <div className="min-w-0">
          <a
            href={sutta.url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-baseline gap-1.5 font-reading text-base font-medium leading-snug text-[var(--ink)] transition-colors group-hover:text-[var(--wine)] hover:underline underline-offset-4"
          >
            <span className="break-words">{sutta.title}</span>
            <ArrowUpRight
              className="h-3.5 w-3.5 shrink-0 translate-y-[1px] text-[var(--muted)] transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[var(--wine)]"
              aria-hidden="true"
            />
          </a>

          {sutta.topics.length > 0 && (
            <div className="mt-1 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-xs text-[var(--muted)]">
              {sutta.topics.slice(0, 4).map((topic, idx) => (
                <span key={topic} className="inline-flex items-center gap-1.5">
                  {idx > 0 && <span aria-hidden="true">·</span>}
                  {onTopicClick ? (
                    <button
                      type="button"
                      onClick={() => onTopicClick(topic)}
                      className="text-left transition-colors hover:text-[var(--wine)] hover:underline underline-offset-2 cursor-pointer"
                    >
                      {topic}
                    </button>
                  ) : (
                    <span>{topic}</span>
                  )}
                </span>
              ))}
              {sutta.topics.length > 4 && (
                <span aria-hidden="true">· +{sutta.topics.length - 4}</span>
              )}
            </div>
          )}
        </div>

        {/* Desktop Col 3: Date + Source */}
        <div className="hidden sm:flex items-baseline gap-2.5 whitespace-nowrap text-xs text-[var(--muted)]">
          {sutta.date && (
            <time dateTime={sutta.date} className="tabular-nums">
              {sutta.date}
            </time>
          )}
          <span className="font-medium text-[var(--wine)]">{sutta.source}</span>
        </div>
      </div>
    </li>
  );
}
