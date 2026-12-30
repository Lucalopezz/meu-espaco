import { BarChart3 } from 'lucide-react';
import type { KnowledgeChartId } from '../../data/knowledge';
import { KnowledgeAdvancedCharts } from './KnowledgeAdvancedCharts';
import { KnowledgeTrainingCharts } from './KnowledgeTrainingCharts';

export interface KnowledgeChartBlockProps {
  chartId: KnowledgeChartId;
  title: string;
  subtitle: string;
}

/**
 * Container estilizado para os gráficos SVG educacionais exibidos no meio dos artigos
 * da biblioteca de teoria.
 */
export function KnowledgeChartBlock({ chartId, title, subtitle }: KnowledgeChartBlockProps) {
  const isTrainingChart =
    chartId === 'rir-recruitment' ||
    chartId === 'volume-fatigue-curve' ||
    chartId === 'double-progression' ||
    chartId === 'frequency-mps';

  return (
    <figure className="my-5 rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)] p-4 sm:p-5 shadow-xs">
      <figcaption className="mb-3 flex items-start gap-2.5">
        <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[var(--primary-soft)] text-[var(--primary)]">
          <BarChart3 className="h-4 w-4" />
        </span>
        <div>
          <div className="text-sm font-bold text-[var(--text)]">{title}</div>
          <div className="text-xs text-[var(--text-secondary)]">{subtitle}</div>
        </div>
      </figcaption>

      <div className="overflow-x-auto">
        <div className="min-w-[460px]">
          {isTrainingChart ? (
            <KnowledgeTrainingCharts chartId={chartId} />
          ) : (
            <KnowledgeAdvancedCharts chartId={chartId} />
          )}
        </div>
      </div>
    </figure>
  );
}
