import type { KnowledgeChartId } from '../../data/knowledge';

export interface KnowledgeTrainingChartProps {
  chartId: Extract<
    KnowledgeChartId,
    'rir-recruitment' | 'volume-fatigue-curve' | 'double-progression' | 'frequency-mps'
  >;
}

/**
 * Renderiza os gráficos SVG didáticos da trilha de princípios de treino e volume
 * (recrutamento por RIR, curva estímulo × fadiga, dupla progressão e frequência semanal).
 */
export function KnowledgeTrainingCharts({ chartId }: KnowledgeTrainingChartProps) {
  if (chartId === 'rir-recruitment') {
    const bars = [
      { label: 'RIR 4+', pct: 22, color: '#64748b', tag: 'Aquecimento / lixo' },
      { label: 'RIR 3', pct: 46, color: '#f59e0b', tag: 'Estímulo parcial' },
      { label: 'RIR 2', pct: 76, color: '#3b82f6', tag: 'Boa zona base' },
      { label: 'RIR 1', pct: 93, color: '#10b981', tag: 'Zona ótima' },
      { label: 'RIR 0', pct: 100, color: '#059669', tag: 'Falha técnica' },
    ];
    return (
      <svg
        viewBox="0 0 640 220"
        className="w-full h-auto"
        role="img"
        aria-label="Recrutamento e estímulo hipertrófico conforme proximidade da falha (RIR)"
      >
        <line x1="56" y1="172" x2="612" y2="172" stroke="var(--border)" strokeWidth="1.5" />
        <line x1="56" y1="26" x2="56" y2="172" stroke="var(--border)" strokeWidth="1.5" />
        {[25, 50, 75, 100].map((v) => {
          const y = 172 - (v / 100) * 136;
          return (
            <g key={v}>
              <line
                x1="56"
                y1={y}
                x2="612"
                y2={y}
                stroke="var(--border)"
                strokeDasharray="4 4"
                strokeOpacity="0.45"
              />
              <text
                x="48"
                y={y + 4}
                textAnchor="end"
                fontSize="11"
                fill="var(--text-muted)"
              >
                {v}%
              </text>
            </g>
          );
        })}
        {bars.map((b, i) => {
          const x = 82 + i * 106;
          const h = (b.pct / 100) * 136;
          const y = 172 - h;
          return (
            <g key={b.label}>
              <rect x={x} y={y} width="64" height={h} rx="8" fill={b.color} opacity="0.9" />
              <text
                x={x + 32}
                y={y - 7}
                textAnchor="middle"
                fontSize="12"
                fontWeight="700"
                fill="var(--text)"
              >
                {b.pct}%
              </text>
              <text
                x={x + 32}
                y="191"
                textAnchor="middle"
                fontSize="12"
                fontWeight="700"
                fill="var(--text)"
              >
                {b.label}
              </text>
              <text
                x={x + 32}
                y="207"
                textAnchor="middle"
                fontSize="10"
                fill="var(--text-secondary)"
              >
                {b.tag}
              </text>
            </g>
          );
        })}
      </svg>
    );
  }

  if (chartId === 'volume-fatigue-curve') {
    return (
      <svg
        viewBox="0 0 640 230"
        className="w-full h-auto"
        role="img"
        aria-label="Curva de estímulo hipertrófico versus fadiga acumulada por séries semanais"
      >
        {/* Optimal zone band (6-12 sets) */}
        <rect
          x="196"
          y="24"
          width="178"
          height="156"
          rx="10"
          fill="#10b981"
          fillOpacity="0.12"
          stroke="#10b981"
          strokeOpacity="0.35"
          strokeDasharray="4 4"
        />
        <text
          x="285"
          y="42"
          textAnchor="middle"
          fontSize="11"
          fontWeight="700"
          fill="#10b981"
        >
          Zona mais eficiente (6–12 séries/sem)
        </text>

        <line x1="56" y1="180" x2="612" y2="180" stroke="var(--border)" strokeWidth="1.5" />
        <line x1="56" y1="24" x2="56" y2="180" stroke="var(--border)" strokeWidth="1.5" />

        {/* Stimulus curve (diminishing returns) */}
        <path
          d="M 68 168 C 145 104, 235 66, 355 58 C 445 53, 520 55, 595 62"
          fill="none"
          stroke="#3b82f6"
          strokeWidth="3.2"
          strokeLinecap="round"
        />
        {/* Fatigue curve (accelerating) */}
        <path
          d="M 68 172 C 175 166, 285 154, 385 126 C 470 100, 540 62, 595 30"
          fill="none"
          stroke="#ef4444"
          strokeWidth="3"
          strokeDasharray="6 4"
          strokeLinecap="round"
        />

        {[
          { x: 96, label: '2–4s' },
          { x: 210, label: '6s' },
          { x: 292, label: '9s' },
          { x: 372, label: '12s' },
          { x: 472, label: '16s' },
          { x: 575, label: '20+s' },
        ].map((tick) => (
          <text
            key={tick.label}
            x={tick.x}
            y="198"
            textAnchor="middle"
            fontSize="11"
            fill="var(--text-secondary)"
          >
            {tick.label}
          </text>
        ))}

        {/* Legend */}
        <g transform="translate(72, 214)">
          <line x1="0" y1="0" x2="22" y2="0" stroke="#3b82f6" strokeWidth="3" />
          <text x="28" y="4" fontSize="11" fontWeight="600" fill="var(--text)">
            Estímulo hipertrófico (retornos decrescentes)
          </text>
          <line
            x1="312"
            y1="0"
            x2="334"
            y2="0"
            stroke="#ef4444"
            strokeWidth="3"
            strokeDasharray="6 4"
          />
          <text x="340" y="4" fontSize="11" fontWeight="600" fill="var(--text)">
            Fadiga sistêmica e articular
          </text>
        </g>
      </svg>
    );
  }

  if (chartId === 'double-progression') {
    const weeks = [
      { w: 'Sem 1', load: '80 kg', reps: 6, y: 145 },
      { w: 'Sem 2', load: '80 kg', reps: 7, y: 122 },
      { w: 'Sem 3', load: '80 kg', reps: 8, y: 98 },
      { w: 'Sem 4', load: '80 kg', reps: 9, y: 74, bump: true },
      { w: 'Sem 5', load: '82,5 kg', reps: 6, y: 128 },
      { w: 'Sem 6', load: '82,5 kg', reps: 7, y: 104 },
      { w: 'Sem 7', load: '82,5 kg', reps: 8, y: 78 },
      { w: 'Sem 8', load: '82,5 kg', reps: 9, y: 52, bump: true },
    ];
    const points = weeks.map((pt, i) => `${86 + i * 72},${pt.y}`).join(' ');
    return (
      <svg
        viewBox="0 0 640 220"
        className="w-full h-auto"
        role="img"
        aria-label="Exemplo de dupla progressão ao longo de 8 semanas"
      >
        <line x1="50" y1="172" x2="612" y2="172" stroke="var(--border)" strokeWidth="1.5" />
        <polyline
          points={points}
          fill="none"
          stroke="#3b82f6"
          strokeWidth="3"
          strokeLinejoin="round"
        />
        {weeks.map((pt, i) => {
          const x = 86 + i * 72;
          return (
            <g key={pt.w}>
              <circle
                cx={x}
                cy={pt.y}
                r={pt.bump ? 6.5 : 5}
                fill={pt.bump ? '#10b981' : '#3b82f6'}
                stroke="var(--bg-elevated)"
                strokeWidth="2"
              />
              <text
                x={x}
                y={pt.y - 12}
                textAnchor="middle"
                fontSize="11"
                fontWeight="700"
                fill={pt.bump ? '#10b981' : 'var(--text)'}
              >
                {pt.reps} reps
              </text>
              <text
                x={x}
                y="190"
                textAnchor="middle"
                fontSize="11"
                fontWeight="600"
                fill="var(--text)"
              >
                {pt.w}
              </text>
              <text
                x={x}
                y="206"
                textAnchor="middle"
                fontSize="10"
                fill="var(--text-secondary)"
              >
                {pt.load}
              </text>
            </g>
          );
        })}
      </svg>
    );
  }

  // frequency-mps
  const days = ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom'];
  return (
    <svg
      viewBox="0 0 640 220"
      className="w-full h-auto"
      role="img"
      aria-label="Comparação de janelas de síntese proteica entre frequência 1x e 2x por semana"
    >
      <line x1="48" y1="168" x2="612" y2="168" stroke="var(--border)" strokeWidth="1.5" />
      {/* 1x/week wave */}
      <path
        d="M 88 168 Q 112 52, 168 96 Q 230 156, 300 166 L 580 166"
        fill="#f59e0b"
        fillOpacity="0.14"
        stroke="#f59e0b"
        strokeWidth="2.5"
        strokeDasharray="6 4"
      />
      {/* 2x/week wave (Seg + Qui) */}
      <path
        d="M 88 168 Q 114 58, 174 104 Q 235 156, 290 162 Q 332 166, 348 164 Q 374 58, 434 104 Q 498 156, 568 166"
        fill="#10b981"
        fillOpacity="0.18"
        stroke="#10b981"
        strokeWidth="3"
      />
      {days.map((d, i) => {
        const x = 88 + i * 82;
        return (
          <g key={d}>
            <line
              x1={x}
              y1="30"
              x2={x}
              y2="168"
              stroke="var(--border)"
              strokeOpacity="0.3"
              strokeDasharray="3 3"
            />
            <text
              x={x}
              y="186"
              textAnchor="middle"
              fontSize="11.5"
              fontWeight="600"
              fill="var(--text)"
            >
              {d}
            </text>
          </g>
        );
      })}
      <g transform="translate(64, 206)">
        <line x1="0" y1="0" x2="22" y2="0" stroke="#10b981" strokeWidth="3" />
        <text x="28" y="4" fontSize="11" fontWeight="600" fill="var(--text)">
          2×/semana (4+4 séries frescas — 2 picos de estímulo)
        </text>
        <line
          x1="348"
          y1="0"
          x2="370"
          y2="0"
          stroke="#f59e0b"
          strokeWidth="2.5"
          strokeDasharray="6 4"
        />
        <text x="376" y="4" fontSize="11" fontWeight="600" fill="var(--text)">
          1×/semana (1 pico + fadiga local)
        </text>
      </g>
    </svg>
  );
}
