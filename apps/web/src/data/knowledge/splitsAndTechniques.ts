import type { KnowledgeArticle } from './types';

export const SPLITS_AND_TECHNIQUES_ARTICLES: KnowledgeArticle[] = [
  {
    id: 'art-divisoes-alta-frequencia',
    slug: 'divisoes-de-alta-frequencia',
    title: 'Guia prático das melhores divisões de alta frequência e volume controlado',
    subtitle:
      'Upper/Lower 4×, Torso/Limbs 4×, Push/Pull/Legs + Upper/Lower (5×), PPL/OFF/REPEAT e Full Body 3×: comparativo e modelos prontos para adaptar.',
    category: 'divisoes',
    readingMinutes: 8,
    tags: ['Upper/Lower', 'Torso/Limbs', 'PPL + UL', 'Full Body'],
    featured: true,
    keyTakeaways: [
      'A melhor divisão não é a mais complexa, mas a que encaixa na sua rotina real e permite recuperar cada músculo em 48–72 horas.',
      'Upper/Lower 4× (Seg/Ter/Qui/Sex) é o padrão-ouro para a maioria: alta frequência (2×/sem), 3 dias de descanso e sessões de 50–70 minutos.',
      'Torso/Limbs 4× é excelente para quem quer dar mais foco a braços e ombros sem sacrificar a frequência de tronco e pernas.',
      'PPL + Upper/Lower (5×) ou PPL/OFF/REPEAT funciona muito bem quando a recuperação (sono e dieta) está sobrando e se busca mais detalhe por sessão.',
    ],
    blocks: [
      { type: 'heading', title: 'Como escolher a divisão certa para a sua semana' },
      {
        type: 'paragraph',
        text: 'Antes de copiar a ficha de qualquer atleta, responda a duas perguntas honestas: quantos dias por semana você consegue treinar com consistência de 95%+ e como está sua recuperação fora da academia (sono, trabalho, estresse e dieta)? Planilhas de referências como Arthur Garin, Fabrício Pacholok, Rafael Baraúna e Jordan Peters variam nos detalhes, mas quase todas convergem para estruturas que atingem cada grupamento a cada 3 a 5 dias com volume enxuto por sessão.',
      },
      {
        type: 'table',
        caption: 'Comparativo direto das principais divisões de alta frequência',
        headers: ['Divisão', 'Dias / sem', 'Frequência', 'Perfil ideal'],
        rows: [
          ['Full Body 3×', '3 dias (Seg/Qua/Sex)', '3×/semana', 'Agenda apertada, retorno ou manutenção eficiente'],
          ['Upper / Lower 4×', '4 dias (Seg/Ter/Qui/Sex)', '2×/semana', 'Melhor custo-benefício geral para hipertrofia natural'],
          ['Torso / Limbs 4×', '4 dias (Seg/Ter/Qui/Sex)', '2×/semana', 'Quem deseja prioridade extra em braços e deltoides'],
          ['PPL + Upper / Lower', '5 dias (Seg–Qua, Sex–Sáb)', '2×/semana', 'Recuperação alta e vontade de sessões de tronco mais curtas'],
          ['Push / Pull / OFF / Legs / OFF', '4–5 dias (ciclo 5d)', '1× a cada 5 dias', 'Estilo TBJP Fase 2: foco máximo em cada padrão de movimento'],
        ],
      },
      { type: 'heading', title: 'Exemplos estruturais prontos para inspiração' },
      {
        type: 'example_cards',
        title: 'Modelos enxutos de 2 séries válidas por exercício (base 6–10 séries/semana)',
        cards: [
          {
            badge: '4× / semana',
            title: 'Upper / Lower 4× (estilo Garin / Pacholok)',
            subtitle: 'Seg: Upper A · Ter: Lower A · Qui: Upper B · Sex: Lower B',
            bullets: [
              'Upper A: Supino Inclinado Smith (2× 5–9), Remada Barra T Apoio (2× 5–9), Voador (1–2×), Puxada Neutra (2×), Elevação Lateral (2×), Tríceps + Bíceps (2× cada).',
              'Lower A: Hack ou Smith (2× 5–9), Mesa Flexora (2×), Cadeira Extensora (2×), Stiff/RDL (1–2×), Adutora (2×), Panturrilha (2–3×), Abdômen (2×).',
              'Upper B / Lower B alternam ângulos e padrões (ex.: Leg Press 45º, Cadeira Flexora, Remada Baixa, Supino Reto Máquina).',
            ],
          },
          {
            badge: '4× / semana',
            title: 'Torso / Limbs 4× (foco em membros)',
            subtitle: 'Seg: Torso A · Ter: Limbs A · Qui: Torso B · Sex: Limbs B',
            bullets: [
              'Torso: Peito (2 exercícios), Dorsais/Upper Back (2–3 exercícios) e Deltoide Lateral/Posterior — zero disputa de energia com bíceps e tríceps no final.',
              'Limbs: Quadríceps + Posterior + Panturrilha junto com Bíceps e Tríceps frescos no início ou alternados (braços ganham qualidade real).',
              'Atenção à recuperação de cotovelos: monitore cargas de bíceps/tríceps no dia seguinte ao Torso.',
            ],
          },
          {
            badge: '5× / semana',
            title: 'Push / Pull / Legs + Upper / Lower',
            subtitle: 'Seg: Push · Ter: Pull · Qua: Legs · Qui: OFF · Sex: Upper · Sáb: Lower',
            bullets: [
              'Mantém a frequência 2×/semana completa sem sessões longas demais de superiores.',
              'Permite dedicar 1 Top Set + Back-off pesado nos compostos principais e isoladores mais focados nos dias de Push/Pull.',
              'Ideal quando o sono (7–8h+) e a dieta em manutenção ou superávit sustentam 5 treinos semanais.',
            ],
          },
          {
            badge: '3× / semana',
            title: 'Full Body 3× ou Upper/Lower 3× (Reset)',
            subtitle: 'Seg / Qua / Sex (48–72h entre sessões)',
            bullets: [
              'Inspirado na Fase 1 de Jordan Peters (Upper 1 / OFF / Lower 1 / OFF / Upper 2) ou Full Body A/B/C.',
              'Excelente para fases de trabalho intenso, faculdade ou cutting mais restrito: mantém 100% da força com volume mínimo eficaz.',
              'Cada sessão dura 45–55 minutos com altíssima intensidade do primeiro ao último exercício.',
            ],
          },
        ],
      },
      {
        type: 'callout',
        variant: 'app',
        title: 'Compare divisões antes de trocar seu plano',
        text: 'No Meu Espaço você pode manter várias divisões organizadas em pastas (ex.: "Hipertrofia" e "Manutenção"), usar a aba Comparar divisões para conferir o volume por músculo lado a lado e só ativar quando estiver seguro clicando em Marcar como ativo.',
      },
    ],
    references: [
      {
        label: 'Training Principles — Phase 1 (Upper/Lower) & Phase 2 (PPL/OFF)',
        author: 'Jordan Peters (TrainedByJP)',
        url: 'https://www.trainedbyjp.com',
        note: 'Estruturas de 3 a 4,5 dias por semana priorizando recuperação entre sessões.',
      },
      {
        label: 'Estruturas Upper/Lower 4× e alta frequência aplicada',
        author: 'Arthur Garin (Team Garin) e Fabrício Pacholok',
        url: 'https://teamgarin.com',
        note: 'Modelos práticos de 2 séries por exercício em 5–9 repetições a 0–1 RIR.',
      },
    ],
  },
  {
    id: 'art-selecao-execucao',
    slug: 'selecao-ordem-e-execucao',
    title: 'Seleção de exercícios, estabilidade, aquecimento e execução técnica',
    subtitle:
      'Por que máquinas estáveis potencializam a hipertrofia perto da falha, como aquecer sem gerar fadiga e como ordenar cada sessão.',
    category: 'tecnicas',
    readingMinutes: 6,
    tags: ['Biomecânica', 'Estabilidade', 'Aquecimento', 'Execução'],
    keyTakeaways: [
      'Quanto maior a estabilidade externa (banco com apoio no peito, Smith, máquinas articuladas), maior a capacidade do sistema nervoso de recrutar o músculo-alvo sem o fator limitante ser o equilíbrio.',
      'A ordem dos exercícios dita quem recebe mais estímulo: coloque seus grupamentos prioritários e exercícios compostos mais exigentes no início da sessão.',
      'Aquecimento serve para preparar articulações, lubrificar tendões e ativar o padrão motor — nunca para fadigar antes da série válida.',
      'Amplitude útil + excêntrica controlada (2–3 segundos) geram mais estímulo com menos carga articular.',
    ],
    blocks: [
      { type: 'heading', title: 'Estabilidade > Ego: escolhendo exercícios para hipertrofia' },
      {
        type: 'paragraph',
        text: 'Se o objetivo principal é hipertrofia (e não competir em levantamento de peso olímpico ou powerlifting), nenhum exercício é obrigatório. O melhor exercício para um grupamento é aquele que combina três critérios: (1) alinha bem a linha de tração com a sua anatomia, (2) oferece alta estabilidade para você chegar perto da falha com segurança e (3) permite progredir carga com facilidade no logbook por meses.',
      },
      {
        type: 'list',
        items: [
          'Costas / Upper Back: remadas com apoio no peito (Barra T com apoio, máquina iso-lateral) eliminam a fadiga precoce da lombar e permitem levar o meio das costas à falha real.',
          'Quadríceps: Agachamento Hack, Smith com pés estáveis e Leg Press 45º oferecem altíssima sobrecarga mecânica sem o limite ser o core ou o equilíbrio.',
          'Peito: Supino Inclinado no Smith ou máquina convergente + Voador/Crucifixo na polia garantem curva de resistência limpa e segurança total em RIR 0.',
          'Isoladores em polia (elevação lateral no cabo, tríceps francês na polia): mantêm tensão constante inclusive na posição alongada.',
        ],
      },
      { type: 'heading', title: 'Ordem lógica da sessão' },
      {
        type: 'paragraph',
        text: 'Estudos sobre ordem de exercícios mostram de forma consistente que o primeiro exercício do treino recebe o maior ganho de força e estímulo neural porque a fadiga central ainda é zero. Se seus ombros laterais ou panturrilhas são pontos fracos, iniciá-los logo no começo do treino (antes de compostos muito desgastantes) costuma destravar resultados rapidamente — tática comum nas fichas de Garin e Baraúna.',
      },
      { type: 'heading', title: 'Rampa de aquecimento sem fadigar (protocolo prático)' },
      {
        type: 'paragraph',
        text: 'Um erro clássico é fazer 3 séries de 15 repetições com carga moderada antes da Top Set e chegar na série principal já com glicogênio local depletado e antebraços cansados. O aquecimento inteligente — como defendido por Jordan Peters e Mr. Saizen — usa repetições decrescentes conforme o peso sobe:',
      },
      {
        type: 'table',
        caption: 'Exemplo de rampa de aproximação para uma Top Set de 100 kg (primeiro exercício da sessão)',
        headers: ['Etapa', 'Carga (% da Top Set)', 'Repetições', 'Objetivo'],
        rows: [
          ['Mobilidade / Fluxo', 'Leve (5 min gerais)', 'Livre', 'Aumentar temperatura corporal e lubrificação articular'],
          ['Série de aproximação 1', '40% (40 kg)', '6–8 reps', 'Ajustar trajetória, pegada e amplitude'],
          ['Série de aproximação 2', '60% (60 kg)', '4–5 reps', 'Ativar velocidade concêntrica sem gerar ácido lático'],
          ['Série de aproximação 3', '80% (80 kg)', '2–3 reps', 'Potenciação neural (acostumar o SNC ao peso)'],
          ['Série de aproximação 4', '90% (90 kg)', '1 rep', 'Checar estabilidade máxima com fadiga zero'],
          ['Série Válida (Top Set)', '100% (100 kg)', '5–8 reps (0–1 RIR)', 'Descanso de 2–3 min antes de ir para o máximo'],
        ],
      },
      {
        type: 'callout',
        variant: 'tip',
        title: 'Cadência e controle de execução',
        text: 'Use uma referência simples como 2–3 segundos na excêntrica, transição limpa (sem quicar) e concêntrica explosiva com controle total. Para exercícios subsequentes do mesmo músculo na sessão, 1 ou 2 séries rápidas de reconhecimento (3–4 reps) já bastam.',
      },
    ],
    references: [
      {
        label: 'Training Principles — Exercise Selection, Warm Up & Tempo (3010)',
        author: 'Jordan Peters (TrainedByJP)',
        url: 'https://www.trainedbyjp.com',
        note: 'Protocolo de séries de aproximação progressivas e controle excêntrico.',
      },
      {
        label: 'Biomecânica aplicada, seleção de exercícios e perfil de resistência',
        author: 'Samuel Meller e Rafael Baraúna (Hypertrophy Academy)',
        url: 'https://samuelmeller.com',
        note: 'Critérios práticos para alinhar estabilidade, amplitude e segurança articular.',
      },
    ],
  },
  {
    id: 'art-tecnicas-intensidade',
    slug: 'tecnicas-de-intensidade-e-equivalencia',
    title: 'Técnicas de intensidade e equivalência de volume: Top Set, Back-off, Muscle Round e Rest-Pause',
    subtitle:
      'Como usar cada técnica de forma cirúrgica para aumentar a densidade de estímulo sem destruir sua recuperação nem mascarar o volume semanal.',
    category: 'tecnicas',
    readingMinutes: 7,
    tags: ['Top Set', 'Back-off', 'Muscle Round', 'Rest-Pause', 'Cluster'],
    keyTakeaways: [
      'Top Set + Back-off é a estrutura mais versátil para exercícios compostos: une altíssima tensão mecânica (5–7 reps) com volume qualificado em faixa ligeiramente mais alta (8–12 reps).',
      'Técnicas de alta densidade (Muscle Round, Rest-Pause, Cluster-Set, Myo-Reps) condensam múltiplas mini-falhas em uma única série — por isso costumam equivaler a ~2 séries válidas no volume semanal.',
      'Use técnicas avançadas em máquinas estáveis e isoladores, não em agachamento livre ou levantamento terra convencional.',
      'Nunca aplique técnicas em todos os exercícios da ficha ao mesmo tempo: elas são uma ferramenta de progressão, não obrigação.',
    ],
    blocks: [
      { type: 'heading', title: 'Por que contabilizar equivalência de volume' },
      {
        type: 'paragraph',
        text: 'Uma série tradicional (Work-set) gera 1 bloco de repetições estimulantes até a falha. Já um Rest-Pause (ex.: falha em 8 reps + 15s + 4 reps + 15s + 2 reps) ou um Muscle Round (6 blocos de 4 reps com 10 segundos de pausa) expõe as fibras já recrutadas a múltiplos momentos próximos da falha em sequência. Contá-las apenas como "1 série" subestima fortemente o desgaste real e leva facilmente ao excesso de fadiga.',
      },
      {
        type: 'chart',
        chartId: 'set-techniques-equiv',
        title: 'Equivalência prática de séries válidas por técnica (padrão no Meu Espaço)',
        subtitle:
          'Técnicas que empilham mini-falhas concentram mais estímulo e fadiga por série executada.',
      },
      { type: 'heading', title: 'Guia rápido das principais técnicas' },
      {
        type: 'table',
        caption: 'Quando usar cada técnica e qual fator de equivalência considerar',
        headers: ['Técnica', 'Estrutura prática', 'Equiv. padrão', 'Melhor aplicação'],
        rows: [
          ['Work-set', 'Série tradicional controlada a 0–1 RIR', '1.0×', 'Base de toda a ficha (padrão ao adicionar exercício)'],
          ['Top Set', 'Série mais pesada do exercício (5–7 reps)', '1.0×', '1ª série válida em compostos (Supino, Remada, Hack, Leg Press)'],
          ['Back-off Set', 'Redução de 10–15% da carga (8–12 reps)', '1.0×', 'Logo após a Top Set para somar tensão com controle impecável'],
          ['Deadstop', 'Pausa morta de 1–2s no ponto inicial a cada rep', '1.0×', 'Remadas apoiadas, Leg Press ou Supino no pino para zerar impulso'],
          ['Drop-Set', 'Falha + redução imediata de 20–30% da carga', '1.5×', 'Finalizadores em máquinas com pino ou cabos (extensora, lateral)'],
          ['Muscle Round', '6×4 reps com 10s de pausa (carga de ~15RM)', '2.0×', 'Máquinas e isoladores (popularizado por JP e Scott Stevenson)'],
          ['Rest-Pause', 'Falha + 15–20s + falha + 15–20s + falha', '2.0×', 'Isoladores e máquinas (voador, tríceps, rosca, adutora)'],
          ['Cluster-Set', 'Mini-blocos pesados (ex.: 4×3 com 15–20s)', '2.0×', 'Acumular alta carga mecânica preservando velocidade e forma'],
          ['Myo-Reps', 'Série ativadora (12–15) + mini-séries de 3–5 (10–15s)', '2.0×', 'Isoladores rápidos (panturrilha, elevação lateral, braços)'],
        ],
      },
      {
        type: 'callout',
        variant: 'app',
        title: 'Escalando intensidade em vez de apenas empilhar séries',
        text: 'No Meu Espaço você pode misturar blocos no mesmo exercício (ex.: 1× Top Set 5–7 + 2× Back-off 8–10) e, em uma Camada de Volume avançada, trocar 2× Work-set por 1× Work-set + 1× Rest-Pause — mantendo o mesmo tempo de treino enquanto eleva o volume efetivo com precisão.',
      },
    ],
    references: [
      {
        label: 'Training Principles — Top Set / Back-off, Rest-Pause & 6×4 (Muscle Round)',
        author: 'Jordan Peters (TrainedByJP)',
        url: 'https://www.trainedbyjp.com',
        note: 'Descrições práticas de redução de ~10% no Back-off, Rest-Pause e 6×4.',
      },
      {
        label: 'Fortitude Training — Muscle Rounds (6×4)',
        author: 'Dr. Scott Stevenson',
        note: 'Criação e sistematização fisiológica dos Muscle Rounds para hipertrofia.',
      },
      {
        label: 'Aplicação de técnicas de intensidade sem volume lixo',
        author: 'Fabrício Pacholok e Mr. Saizen',
        note: 'Uso cirúrgico de Top Set, Back-off e técnicas avançadas em divisões enxutas.',
      },
    ],
  },
];
