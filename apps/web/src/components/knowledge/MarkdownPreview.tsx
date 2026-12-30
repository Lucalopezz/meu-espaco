import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

export interface MarkdownPreviewProps {
  content: string;
  emptyMessage?: string;
}

/**
 * Renderizador seguro de Markdown (GFM) para notas pessoais, suportando títulos,
 * listas, checklists, tabelas, citações e blocos de código sem executar HTML arbitrário.
 */
export function MarkdownPreview({
  content,
  emptyMessage = 'Esta nota ainda não tem conteúdo em Markdown.',
}: MarkdownPreviewProps) {
  if (!content.trim()) {
    return (
      <p className="rounded-xl border border-dashed border-[var(--border)] bg-[var(--bg)] p-4 text-sm italic text-[var(--text-muted)]">
        {emptyMessage}
      </p>
    );
  }

  return (
    <div className="space-y-4 text-[15px] leading-relaxed text-[var(--text)]">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          h1: ({ children }) => (
            <h1 className="mt-6 border-b border-[var(--border)] pb-2 text-2xl font-bold tracking-tight text-[var(--text)] first:mt-0">
              {children}
            </h1>
          ),
          h2: ({ children }) => (
            <h2 className="mt-5 text-xl font-bold tracking-tight text-[var(--text)] first:mt-0">
              {children}
            </h2>
          ),
          h3: ({ children }) => (
            <h3 className="mt-4 text-lg font-bold text-[var(--text)] first:mt-0">{children}</h3>
          ),
          h4: ({ children }) => (
            <h4 className="mt-3 text-base font-bold text-[var(--text)] first:mt-0">{children}</h4>
          ),
          p: ({ children }) => <p className="leading-7 text-[var(--text)]">{children}</p>,
          ul: ({ children }) => (
            <ul className="list-disc space-y-1.5 pl-6 text-[var(--text)]">{children}</ul>
          ),
          ol: ({ children }) => (
            <ol className="list-decimal space-y-1.5 pl-6 text-[var(--text)]">{children}</ol>
          ),
          li: ({ children }) => <li className="leading-7">{children}</li>,
          blockquote: ({ children }) => (
            <blockquote className="rounded-r-xl border-l-4 border-[var(--primary)] bg-[var(--bg-subtle)] px-4 py-2.5 text-[var(--text-secondary)]">
              {children}
            </blockquote>
          ),
          hr: () => <hr className="my-5 border-[var(--border)]" />,
          a: ({ href, children }) => (
            <a
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-[var(--primary)] underline decoration-[var(--primary)]/40 underline-offset-2 hover:decoration-[var(--primary)]"
            >
              {children}
            </a>
          ),
          code: ({ className, children }) => {
            const isBlock = Boolean(className);
            if (isBlock) {
              return <code className="font-mono text-[13px] leading-6 text-[var(--text)]">{children}</code>;
            }
            return (
              <code className="rounded-md bg-[var(--bg-subtle)] px-1.5 py-0.5 font-mono text-[13px] text-[var(--primary)]">
                {children}
              </code>
            );
          },
          pre: ({ children }) => (
            <pre className="overflow-x-auto rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4 font-mono text-[13px]">
              {children}
            </pre>
          ),
          table: ({ children }) => (
            <div className="overflow-x-auto rounded-xl border border-[var(--border)]">
              <table className="w-full border-collapse text-left text-sm">{children}</table>
            </div>
          ),
          thead: ({ children }) => (
            <thead className="bg-[var(--bg-subtle)] text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)]">
              {children}
            </thead>
          ),
          th: ({ children }) => (
            <th className="border-b border-[var(--border)] px-3.5 py-2.5">{children}</th>
          ),
          td: ({ children }) => (
            <td className="border-b border-[var(--border-light)] px-3.5 py-2.5 text-[var(--text)]">
              {children}
            </td>
          ),
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
}
