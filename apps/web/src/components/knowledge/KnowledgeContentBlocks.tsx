import { AlertTriangle, Lightbulb, Quote, Sparkles } from 'lucide-react';
import type { KnowledgeBlock } from '../../data/knowledge';
import { KnowledgeChartBlock } from './KnowledgeChartBlock';

export interface KnowledgeContentBlocksProps {
  blocks: KnowledgeBlock[];
}

const CALLOUT_STYLES = {
  tip: {
    border: 'border-emerald-500/30 bg-emerald-500/8',
    iconColor: 'text-emerald-500',
    Icon: Lightbulb,
  },
  warning: {
    border: 'border-amber-500/35 bg-amber-500/8',
    iconColor: 'text-amber-500',
    Icon: AlertTriangle,
  },
  app: {
    border: 'border-[var(--primary)]/35 bg-[var(--primary-soft)]/70',
    iconColor: 'text-[var(--primary)]',
    Icon: Sparkles,
  },
  quote: {
    border: 'border-[var(--border)] bg-[var(--bg-subtle)]/70',
    iconColor: 'text-[var(--text-secondary)]',
    Icon: Quote,
  },
} as const;

/**
 * Renderiza a sequência de blocos editoriais de um artigo (títulos, parágrafos, listas,
 * caixas de destaque, tabelas comparativas, gráficos SVG e cartões de exemplos práticos).
 */
export function KnowledgeContentBlocks({ blocks }: KnowledgeContentBlocksProps) {
  return (
    <div className="space-y-4">
      {blocks.map((block, idx) => {
        if (block.type === 'heading') {
          return (
            <h2
              key={idx}
              className="pt-3 text-lg sm:text-xl font-bold tracking-tight text-[var(--text)]"
            >
              {block.title}
            </h2>
          );
        }

        if (block.type === 'paragraph') {
          return (
            <p
              key={idx}
              className="text-sm sm:text-[15px] leading-relaxed text-[var(--text-secondary)]"
            >
              {block.text}
            </p>
          );
        }

        if (block.type === 'list') {
          const ListTag = block.ordered ? 'ol' : 'ul';
          return (
            <ListTag
              key={idx}
              className={`space-y-2 pl-5 text-sm sm:text-[15px] leading-relaxed text-[var(--text-secondary)] ${
                block.ordered ? 'list-decimal' : 'list-disc'
              }`}
            >
              {block.items.map((item, i) => (
                <li key={i} className="pl-1">
                  {item}
                </li>
              ))}
            </ListTag>
          );
        }

        if (block.type === 'callout') {
          const style = CALLOUT_STYLES[block.variant];
          const Icon = style.Icon;
          return (
            <div
              key={idx}
              className={`my-4 flex gap-3 rounded-2xl border p-4 ${style.border}`}
            >
              <Icon className={`mt-0.5 h-5 w-5 shrink-0 ${style.iconColor}`} />
              <div className="space-y-1">
                <div className="text-sm font-bold text-[var(--text)]">{block.title}</div>
                <p className="text-xs sm:text-sm leading-relaxed text-[var(--text-secondary)]">
                  {block.text}
                </p>
              </div>
            </div>
          );
        }

        if (block.type === 'chart') {
          return (
            <KnowledgeChartBlock
              key={idx}
              chartId={block.chartId}
              title={block.title}
              subtitle={block.subtitle}
            />
          );
        }

        if (block.type === 'image') {
          return (
            <figure
              key={idx}
              className="my-5 overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--bg)] shadow-xs"
            >
              <img
                src={block.src}
                alt={block.alt}
                loading="lazy"
                className="w-full h-auto block"
              />
              {block.caption && (
                <figcaption className="border-t border-[var(--border)] bg-[var(--bg-subtle)]/60 px-4 py-2.5 text-xs text-[var(--text-secondary)]">
                  {block.caption}
                </figcaption>
              )}
            </figure>
          );
        }

        if (block.type === 'table') {
          return (
            <div
              key={idx}
              className="my-4 overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)]"
            >
              {block.caption && (
                <div className="border-b border-[var(--border)] bg-[var(--bg-subtle)]/70 px-4 py-2.5 text-xs font-semibold text-[var(--text-secondary)]">
                  {block.caption}
                </div>
              )}
              <div className="overflow-x-auto">
                <table className="w-full min-w-[520px] border-collapse text-left text-xs sm:text-sm">
                  <thead>
                    <tr className="border-b border-[var(--border)] bg-[var(--bg-subtle)]/40">
                      {block.headers.map((header) => (
                        <th
                          key={header}
                          className="px-4 py-2.5 font-bold text-[var(--text)]"
                        >
                          {header}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--border)]">
                    {block.rows.map((row, rIdx) => (
                      <tr key={rIdx} className="hover:bg-[var(--bg-hover)]/40">
                        {row.map((cell, cIdx) => (
                          <td
                            key={cIdx}
                            className={`px-4 py-2.5 align-top ${
                              cIdx === 0
                                ? 'font-semibold text-[var(--text)]'
                                : 'text-[var(--text-secondary)]'
                            }`}
                          >
                            {cell}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          );
        }

        // example_cards
        return (
          <div key={idx} className="my-4 space-y-3">
            {block.title && (
              <div className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
                {block.title}
              </div>
            )}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {block.cards.map((card, cIdx) => (
                <div
                  key={cIdx}
                  className="rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)] p-4 flex flex-col gap-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex rounded-full bg-[var(--primary-soft)] px-2.5 py-0.5 text-[11px] font-bold text-[var(--primary)]">
                      {card.badge}
                    </span>
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-[var(--text)]">{card.title}</h3>
                    {card.subtitle && (
                      <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
                        {card.subtitle}
                      </p>
                    )}
                  </div>
                  <ul className="mt-1 space-y-1.5 pl-4 list-disc text-xs leading-relaxed text-[var(--text-secondary)]">
                    {card.bullets.map((bullet, bIdx) => (
                      <li key={bIdx}>{bullet}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}
