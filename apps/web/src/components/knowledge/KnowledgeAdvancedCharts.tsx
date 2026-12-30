import type { KnowledgeChartId } from '../../data/knowledge';

export interface KnowledgeAdvancedChartProps {
  chartId: Extract<
    KnowledgeChartId,
    | 'set-techniques-equiv'
    | 'deload-supercompensation'
    | 'macros-by-phase'
    | 'nutrient-timing-curve'
  >;
}

/**
 * Renderiza os gráficos SVG didáticos de técnicas de intensidade, ciclo de deload,
 * distribuição de macros por fase e nutrient timing ao longo do dia de treino.
 */
export function KnowledgeAdvancedCharts({ chartId }: KnowledgeAdvancedChartProps) {
  if (chartId === 'set-techniques-equiv') {
    const rows = [
      { label: 'Work-set / Top Set / Back-off / Deadstop', val: 1.0, color: '#3b82f6' },
      { label: 'Drop-Set (redução de 20–30%)', val: 1.5, color: '#f59e0b' },
      { label: 'Muscle Round (6×4 · 10s)', val: 2.0, color: '#10b981' },
      { label: 'Rest-Pause / Cluster-Set / Myo-Reps', val: 2.0, color: '#8b5cf6' },
    ];
    return (
      <svg
        viewBox="0 0 640 190"
        className="w-full h-auto"
        role="img"
        aria-label="Equivalência de séries válidas por técnica de intensidade"
      >
        {rows.map((r, i) => {
          const y = 20 + i * 42;
          const w = (r.val / 2.2) * 320;
          return (
            <g key={r.label}>
              <text
                x="12"
                y={y + 16}
                fontSize="12"
                fontWeight="600"
                fill="var(--text)"
              >
                {r.label}
              </text>
              <rect
                x="268"
                y={y + 2}
                width="310"
                height="20"
                rx="6"
                fill="var(--bg-subtle)"
              />
              <rect x="268" y={y + 2} width={w} height="20" rx="6" fill={r.color} opacity="0.9" />
              <text
                x={268 + w + 10}
                y={y + 16}
                fontSize="12"
                fontWeight="700"
                fill="var(--text)"
              >
                {r.val.toFixed(1)}×
              </text>
            </g>
          );
        })}
      </svg>
    );
  }

  if (chartId === 'deload-supercompensation') {
    return (
      <svg
        viewBox="0 0 640 225"
        className="w-full h-auto"
        role="img"
        aria-label="Ciclo de mesociclo com acúmulo de fadiga, semana de deload e supercompensação"
      >
        {/* Deload shaded week */}
        <rect
          x="420"
          y="22"
          width="86"
          height="152"
          rx="8"
          fill="#06b6d4"
          fillOpacity="0.14"
          stroke="#06b6d4"
          strokeOpacity="0.4"
          strokeDasharray="4 4"
        />
        <text
          x="463"
          y="40"
          textAnchor="middle"
          fontSize="11"
          fontWeight="700"
          fill="#06b6d4"
        >
          Deload
        </text>

        <line x1="50" y1="174" x2="612" y2="174" stroke="var(--border)" strokeWidth="1.5" />

        {/* Performance line */}
        <path
          d="M 70 132 L 150 116 L 230 100 L 310 88 L 390 102 L 463 92 L 545 58 L 598 48"
          fill="none"
          stroke="#10b981"
          strokeWidth="3.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* Fatigue line */}
        <path
          d="M 70 156 L 150 144 L 230 128 L 310 104 L 390 70 L 463 142 L 545 148 L 598 134"
          fill="none"
          stroke="#ef4444"
          strokeWidth="2.6"
          strokeDasharray="6 4"
          strokeLinecap="round"
        />

        <circle cx="545" cy="58" r="5.5" fill="#10b981" stroke="var(--bg-elevated)" strokeWidth="2" />
        <text x="545" y="44" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#10b981">
          Novo PR
        </text>

        {[
          { x: 70, label: 'Sem 1' },
          { x: 150, label: 'Sem 3' },
          { x: 230, label: 'Sem 5' },
          { x: 310, label: 'Sem 7' },
          { x: 390, label: 'Sem 9 (platô)' },
          { x: 463, label: 'Sem 10' },
          { x: 555, label: 'Novo bloco' },
        ].map((t) => (
          <text
            key={t.label}
            x={t.x}
            y="192"
            textAnchor="middle"
            fontSize="10.5"
            fill="var(--text-secondary)"
          >
            {t.label}
          </text>
        ))}

        <g transform="translate(66, 210)">
          <line x1="0" y1="0" x2="22" y2="0" stroke="#10b981" strokeWidth="3" />
          <text x="28" y="4" fontSize="11" fontWeight="600" fill="var(--text)">
            Performance / Força no logbook
          </text>
          <line
            x1="268"
            y1="0"
            x2="290"
            y2="0"
            stroke="#ef4444"
            strokeWidth="2.6"
            strokeDasharray="6 4"
          />
          <text x="296" y="4" fontSize="11" fontWeight="600" fill="var(--text)">
            Fadiga acumulada (cai rápido no deload)
          </text>
        </g>
      </svg>
    );
  }

  if (chartId === 'macros-by-phase') {
    const phases = [
      { label: 'Cutting', p: 2.2, c: 2.8, g: 0.7 },
      { label: 'Manutenção', p: 2.0, c: 4.0, g: 0.8 },
      { label: 'Bulking limpo', p: 2.0, c: 5.2, g: 0.9 },
    ];
    return (
      <svg
        viewBox="0 0 640 220"
        className="w-full h-auto"
        role="img"
        aria-label="Distribuição de proteína, carboidratos e gorduras em gramas por quilo por fase"
      >
        <line x1="50" y1="168" x2="612" y2="168" stroke="var(--border)" strokeWidth="1.5" />
        {phases.map((ph, idx) => {
          const baseX = 96 + idx * 176;
          const items = [
            { val: ph.p, color: '#3b82f6' },
            { val: ph.c, color: '#f59e0b' },
            { val: ph.g, color: '#a855f7' },
          ];
          return (
            <g key={ph.label}>
              {items.map((it, j) => {
                const h = (it.val / 5.8) * 130;
                const x = baseX + j * 36;
                const y = 168 - h;
                return (
                  <g key={j}>
                    <rect x={x} y={y} width="28" height={h} rx="6" fill={it.color} opacity="0.9" />
                    <text
                      x={x + 14}
                      y={y - 6}
                      textAnchor="middle"
                      fontSize="10.5"
                      fontWeight="700"
                      fill="var(--text)"
                    >
                      {it.val.toFixed(1)}
                    </text>
                  </g>
                );
              })}
              <text
                x={baseX + 50}
                y="186"
                textAnchor="middle"
                fontSize="12"
                fontWeight="700"
                fill="var(--text)"
              >
                {ph.label}
              </text>
            </g>
          );
        })}
        <g transform="translate(115, 206)">
          <rect x="0" y="-7" width="12" height="12" rx="3" fill="#3b82f6" />
          <text x="18" y="3" fontSize="11" fontWeight="600" fill="var(--text)">
            Proteína (g/kg)
          </text>
          <rect x="135" y="-7" width="12" height="12" rx="3" fill="#f59e0b" />
          <text x="153" y="3" fontSize="11" fontWeight="600" fill="var(--text)">
            Carboidratos (g/kg)
          </text>
          <rect x="295" y="-7" width="12" height="12" rx="3" fill="#a855f7" />
          <text x="313" y="3" fontSize="11" fontWeight="600" fill="var(--text)">
            Gorduras (g/kg)
          </text>
        </g>
      </svg>
    );
  }

  // nutrient-timing-curve
  const slots = [
    { x: 86, label: 'Café', time: '07:30', carbY: 112, fatY: 108 },
    { x: 196, label: 'Almoço', time: '12:30', carbY: 96, fatY: 116 },
    { x: 312, label: 'Pré-treino', time: '16:00', carbY: 50, fatY: 152 },
    { x: 432, label: 'Pós-treino', time: '19:30', carbY: 42, fatY: 148 },
    { x: 554, label: 'Ceia', time: '22:00', carbY: 132, fatY: 84 },
  ];
  const carbPath = slots.map((s) => `${s.x},${s.carbY}`).join(' ');
  const fatPath = slots.map((s) => `${s.x},${s.fatY}`).join(' ');

  return (
    <svg
      viewBox="0 0 640 226"
      className="w-full h-auto"
      role="img"
      aria-label="Alocação de carboidratos e gorduras nas refeições ao redor do treino"
    >
      {/* Workout window highlight */}
      <rect
        x="274"
        y="20"
        width="196"
        height="148"
        rx="10"
        fill="#f59e0b"
        fillOpacity="0.11"
        stroke="#f59e0b"
        strokeOpacity="0.35"
        strokeDasharray="4 4"
      />
      <text
        x="372"
        y="36"
        textAnchor="middle"
        fontSize="11"
        fontWeight="700"
        fill="#f59e0b"
      >
        Janela peri-treino (40–60% dos carbos)
      </text>

      <line x1="48" y1="168" x2="612" y2="168" stroke="var(--border)" strokeWidth="1.5" />

      <polyline
        points={carbPath}
        fill="none"
        stroke="#f59e0b"
        strokeWidth="3.2"
        strokeLinejoin="round"
      />
      <polyline
        points={fatPath}
        fill="none"
        stroke="#a855f7"
        strokeWidth="2.8"
        strokeDasharray="6 4"
        strokeLinejoin="round"
      />

      {slots.map((s) => (
        <g key={s.label}>
          <circle cx={s.x} cy={s.carbY} r="5" fill="#f59e0b" stroke="var(--bg-elevated)" strokeWidth="2" />
          <circle cx={s.x} cy={s.fatY} r="4.5" fill="#a855f7" stroke="var(--bg-elevated)" strokeWidth="2" />
          <text
            x={s.x}
            y="186"
            textAnchor="middle"
            fontSize="11.5"
            fontWeight="700"
            fill="var(--text)"
          >
            {s.label}
          </text>
          <text x={s.x} y="200" textAnchor="middle" fontSize="10" fill="var(--text-secondary)">
            {s.time}
          </text>
        </g>
      ))}

      <g transform="translate(110, 217)">
        <line x1="0" y1="0" x2="22" y2="0" stroke="#f59e0b" strokeWidth="3" />
        <text x="28" y="4" fontSize="11" fontWeight="600" fill="var(--text)">
          Carboidratos (pico pré e pós-treino)
        </text>
        <line
          x1="270"
          y1="0"
          x2="292"
          y2="0"
          stroke="#a855f7"
          strokeWidth="2.8"
          strokeDasharray="6 4"
        />
        <text x="298" y="4" fontSize="11" fontWeight="600" fill="var(--text)">
          Gorduras (mais baixas perto do treino)
        </text>
      </g>
    </svg>
  );
}
