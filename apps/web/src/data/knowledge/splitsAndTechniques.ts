import type { KnowledgeArticle } from './types';

export const SPLITS_AND_TECHNIQUES_ARTICLES: KnowledgeArticle[] = [
  {
    id: 'art-divisoes-alta-frequencia',
    slug: 'divisoes-de-alta-frequencia',
    title: 'Guia completo de divisões de treino: 6 modelos prontos de alta frequência e volume controlado',
    subtitle:
      'Upper/Lower 4×, Torso/Limbs 4×, PPL + Upper/Lower 5×, PPL/OFF/REPEAT, Upper/Lower/Upper/FB e Full Body 3× — estrutura completa, séries e como escolher a sua.',
    category: 'divisoes',
    readingMinutes: 12,
    tags: ['Upper/Lower', 'Torso/Limbs', 'PPL + UL', 'Full Body', 'Divisões'],
    featured: true,
    keyTakeaways: [
      'A melhor divisão é a que encaixa na sua rotina real com adesão acima de 95% e garante 48 a 72 horas de recuperação entre estímulos do mesmo músculo.',
      'Upper/Lower 4× é o padrão mais versátil: 2×/semana para o corpo inteiro, 3 dias de descanso e sessões objetivas de 55–70 minutos.',
      'Torso/Limbs 4× tira braços do final de sessões exaustivas de tronco, acelerando o desenvolvimento de bíceps, tríceps e ombros.',
      'Modelos de 5 dias (PPL + UL) ou ciclo assíncrono (PPL/OFF) brilham quando o sono e a alimentação estão alinhados e há boa tolerância a volume.',
    ],
    blocks: [
      { type: 'heading', title: '1. Como escolher sua divisão sem cair em modismos' },
      {
        type: 'paragraph',
        text: 'Nenhuma divisão possui "mágica" isolada: o que gera resultado é o volume semanal recuperável, a proximidade real da falha e a progressão de cargas ao longo dos meses. A função da divisão é apenas distribuir esses exercícios na semana para que você chegue descansado nos seus movimentos prioritários e consiga repetir a rotina com consistência o ano todo.',
      },
      {
        type: 'table',
        caption: 'Comparativo completo das 6 principais divisões de alta frequência',
        headers: ['Divisão', 'Dias / sem', 'Frequência', 'Duração média', 'Para quem funciona melhor'],
        rows: [
          ['Full Body 3×', '3 dias (Seg/Qua/Sex)', '3×/semana', '50–60 min', 'Rotina corrida, retorno de pausa, cutting ou fase de manutenção'],
          ['Upper / Lower 4×', '4 dias (Seg/Ter/Qui/Sex)', '2×/semana', '55–70 min', 'Melhor equilíbrio geral para hipertrofia natural e recuperação'],
          ['Torso / Limbs 4×', '4 dias (Seg/Ter/Qui/Sex)', '2×/semana', '55–70 min', 'Prioridade em braços (bíceps/tríceps) sem perder frequência de tronco'],
          ['Upper / Lower / Upper / FB', '4 dias (Seg/Ter/Qui/Sáb)', '2–3×/semana', '55–65 min', 'Ênfase em superiores mantendo estímulo sólido de inferiores 2×/sem'],
          ['PPL + Upper / Lower', '5 dias (Seg–Qua, Sex–Sáb)', '2×/semana', '50–65 min', 'Recuperação elevada e preferência por sessões de tronco menos densas'],
          ['Push / Pull / OFF / Legs / OFF', '4–5 dias (ciclo 5d)', '1× / 5 dias', '55–70 min', 'Foco máximo em cada padrão de movimento com descanso extra entre blocos'],
        ],
      },
      { type: 'heading', title: '2. Seis modelos estruturais completos para adaptar' },
      {
        type: 'paragraph',
        text: 'Todos os modelos abaixo seguem a base de 2 séries válidas por exercício (entre 5–9 ou 8–12 repetições a 0–1 RIR), resultando em sessões enxutas, altíssima intensidade e volume semanal na faixa produtiva de 6 a 12 séries válidas (Total Fracionado).',
      },
      {
        type: 'example_cards',
        title: 'Modelos prontos de alta frequência e volume controlado',
        cards: [
          {
            badge: '4× / semana · Padrão-ouro',
            title: '1. Upper / Lower 4× (Equilibrado)',
            subtitle: 'Seg: Upper A · Ter: Lower A · Qui: Upper B · Sex: Lower B',
            bullets: [
              'Upper A: Supino Inclinado Smith (1× Top 5–7 + 1× Back-off 8–10), Remada Barra T Apoio (2× 6–9), Voador (2× 8–12), Puxada Fechada (2× 8–10), Elevação Lateral Cabo (2× 10–14), Tríceps Francês Polia (2×), Rosca Scott Máquina (2×).',
              'Lower A: Agachamento Hack (2× 6–9), Mesa Flexora (2× 8–12), Cadeira Extensora (2× 10–12), Stiff/RDL (2× 6–8), Adutora (2×), Panturrilha Leg (3×), Abdominal Polia (2×).',
              'Upper B: Puxada Aberta (2×), Supino Reto Máquina (2×), Remada Unilateral Polia (2×), Desenvolvimento Máquina (2×), Crucifixo Inverso (2×), Rosca Inclinada (2×), Tríceps Polia Unilateral (2×).',
              'Lower B: Cadeira Flexora (2×), Leg Press 45º (2×), Cadeira Extensora (2×), Elevação Pélvica ou Búlgaro (2×), Adutora (2×), Panturrilha Sentado (3×), Abdominal Infra (2×).',
            ],
          },
          {
            badge: '4× / semana · Foco em braços',
            title: '2. Torso / Limbs 4×',
            subtitle: 'Seg: Torso A · Ter: Limbs A · Qui: Torso B · Sex: Limbs B',
            bullets: [
              'Torso A: Supino Inclinado Máquina (2×), Remada Apoiada Pronada (2×), Voador (2×), Puxada Neutra (2×), Elevação Lateral Halter (3×), Crucifixo Inverso (2×).',
              'Limbs A: Rosca Scott (2×) + Tríceps Francês Polia (2×) frescos no início (ou após quads), Agachamento Hack (2×), Mesa Flexora (2×), Cadeira Extensora (2×), Panturrilha (3×).',
              'Torso B / Limbs B variam ângulos (Supino Reto, Remada Baixa, Leg Press 45º, Cadeira Flexora, Rosca Direta, Tríceps Testa/Cabo).',
              'Dica: monitore a recuperação de cotovelos; evite excesso de falha absoluta nos braços no dia anterior ao Torso.',
            ],
          },
          {
            badge: '5× / semana · Alta densidade',
            title: '3. Push / Pull / Legs + Upper / Lower',
            subtitle: 'Seg: Push · Ter: Pull · Qua: Legs · Qui: OFF · Sex: Upper · Sáb: Lower',
            bullets: [
              'Push (Seg): Supino Inclinado (2×), Supino Reto Máquina (2×), Voador (1–2×), Elevação Lateral (3×), Tríceps Acima da Cabeça (2×), Tríceps Polia (1–2×).',
              'Pull (Ter): Puxada Alta (2×), Remada Barra T Apoio (2×), Remada Unilateral (2×), Crucifixo Inverso (2×), Rosca Scott (2×), Rosca Martelo/Antebraço (2×).',
              'Legs (Qua): Hack ou Smith (2×), Mesa Flexora (2×), Extensora (2×), Adutora (2×), Panturrilha (3×), Abdômen (3×).',
              'Upper (Sex) e Lower (Sáb): sessões compactas cobrindo todos os padrões pela 2ª vez na semana com fadiga controlada.',
            ],
          },
          {
            badge: 'Ciclo 5 dias · Recuperação máxima',
            title: '4. Push / Pull / OFF / Legs / OFF',
            subtitle: 'Rotação contínua independente do dia da semana (1× a cada 5 dias)',
            bullets: [
              'A e B alternados (Push 1, Pull 1, OFF, Legs 1, OFF, Push 2, Pull 2, OFF, Legs 2, OFF).',
              'Permite 2 dias inteiros de descanso a cada 5 dias, excelente para treinar muito pesado em compostos com foco total no logbook.',
              'Ideal para quem tem agenda flexível e não se importa com os treinos caírem em dias diferentes a cada semana.',
            ],
          },
          {
            badge: '4× / semana · Ênfase superior',
            title: '5. Upper / Lower / Upper / Full Body',
            subtitle: 'Seg: Upper 1 · Ter: Lower · Qui: Upper 2 · Sáb: Full Body',
            bullets: [
              'Garante frequência 3×/semana para pontos fracos de superiores (ex.: dorsais, ombro lateral ou braços) e 2×/semana para pernas.',
              'No sábado (Full Body), execute 1 exercício de quadríceps, 1 de posterior e 4–5 movimentos enxutos de superiores (1–2 séries cada).',
              'Ótima escolha para quem quer priorizar largura de ombros/costas sem abrir mão do desenvolvimento de pernas.',
            ],
          },
          {
            badge: '3× / semana · Máxima eficiência',
            title: '6. Full Body 3× (A / B / C)',
            subtitle: 'Seg: FB A · Qua: FB B · Sex: FB C (48–72h entre todas as sessões)',
            bullets: [
              'Cada sessão tem 6 a 7 exercícios (2 séries cada): 1 empurrada, 1 puxada, 1 quadríceps, 1 posterior, 1 deltoide lateral/posterior e 1–2 isoladores (braço/panturrilha/core).',
              'Sessões A, B e C alternam a ordem dos grupos para que cada músculo comece o treino descansado ao menos 1 vez na semana.',
              'Entrega 85–90% dos resultados possíveis com apenas 3 horas semanais de academia — perfeito para fases de estudo/trabalho pesado.',
            ],
          },
        ],
      },
      { type: 'heading', title: '3. Quando mudar de divisão (e quando manter)' },
      {
        type: 'list',
        items: [
          'Mantenha a mesma divisão por pelo menos 12 a 16 semanas antes de julgar seus resultados — resultados sólidos vêm de meses de progressão nos mesmos padrões.',
          'Se apenas 1 músculo está ficando para trás, não troque a divisão inteira: simplesmente coloque esse músculo como 1º exercício da sessão ou adicione +1–2 séries via Camada de Volume.',
          'Troque de divisão apenas quando sua disponibilidade de dias mudar, sua recuperação não acompanhar mais a frequência atual ou seu foco estético principal mudar de ciclo.',
        ],
      },
    ],
    references: [
      {
        label: 'Training Split Design & Recovery Windows (48–72h)',
        author: 'Literatura de Periodização e Treinamento de Força',
        note: 'Estruturação de divisões de alta frequência priorizando recuperação entre sessões.',
      },
      {
        label: 'Phase 1 (Upper/Lower) & Phase 2 (PPL/OFF/REPEAT)',
        author: 'TrainedByJP',
        url: 'https://www.trainedbyjp.com',
        note: 'Referência prática para rotação assíncrona e gerenciamento de fadiga sistêmica.',
      },
    ],
  },
  {
    id: 'art-selecao-execucao',
    slug: 'selecao-ordem-e-execucao',
    title: 'Seleção de exercícios, estabilidade, aquecimento sem fadiga e execução técnica',
    subtitle:
      'Os 4 critérios biomecânicos para escolher seus exercícios âncora, tabela de substituições equivalentes, rampa de aquecimento e controle excêntrico.',
    category: 'tecnicas',
    readingMinutes: 9,
    tags: ['Biomecânica', 'Estabilidade', 'Aquecimento', 'Execução'],
    keyTakeaways: [
      'Quanto maior a estabilidade externa (apoio no peito, Smith, máquinas articuladas), maior a capacidade neural de recrutar o músculo-alvo perto da falha sem ser limitado pelo equilíbrio.',
      'Nenhum exercício é obrigatório para hipertrofia: escolha movimentos compatíveis com sua anatomia, confortáveis nas articulações e fáceis de progredir no logbook.',
      'A ordem da sessão define prioridades: o 1º exercício recebe o maior estímulo neural e maior ganho de força porque a fadiga central ainda é zero.',
      'Aqueça com repetições decrescentes (rampa de aproximação) para ativar o sistema nervoso sem acumular ácido lático antes da série válida.',
    ],
    blocks: [
      { type: 'heading', title: '1. Os 4 critérios para escolher exercícios de hipertrofia' },
      {
        type: 'list',
        ordered: true,
        items: [
          'Estabilidade externa: quanto menos energia o corpo gasta equilibrando a carga, maior o recrutamento de fibras de alto limiar no músculo-alvo (efeito de estabilidade na produção de força).',
          'Alinhamento com a anatomia: comprimento de fêmur, mobilidade de tornozelo e largura de clavícula mudam completamente qual variação funciona melhor para cada pessoa.',
          'Perfil de resistência e amplitude útil: prefira exercícios que imponham boa tensão na posição alongada e média do músculo, sem gerar pinçamento articular.',
          'Progressibilidade no logbook: exercícios que permitem somar pequenas frações de carga de forma previsível por meses constroem mais físico do que variações mirabolantes.',
        ],
      },
      { type: 'heading', title: '2. Exercícios âncora e trocas equivalentes (like-for-like)' },
      {
        type: 'table',
        caption: 'Referência de exercícios estáveis por grupamento e alternativas diretas',
        headers: ['Grupamento', 'Âncoras de alta estabilidade', 'Equivalentes (like-for-like)', 'Erro clássico a evitar'],
        rows: [
          ['Peito', 'Supino Inclinado Smith · Supino Máquina Convergente · Voador', 'Supino Inclinado Halter · Crucifixo na Polia', 'Abrir demais os cotovelos a 90º ou perder retração escapular'],
          ['Dorsais', 'Puxada Alta Pegada Neutra/Fechada · Puxada Unilateral Polia', 'Pullover Máquina · Barra Fixa assistida', 'Puxar com o bíceps encolhendo os ombros em vez de deprimir escápulas'],
          ['Upper Back', 'Remada Barra T com Apoio · Remada Iso-Lateral Máquina', 'Remada Inclinada no Banco (Halter) · Remada Corda', 'Usar impulso da lombar para iniciar o movimento'],
          ['Quadríceps', 'Agachamento Hack · Agachamento Smith · Leg Press 45º · Extensora', 'Agachamento com calço · Leg Press Unilateral', 'Tirar o quadril do encosto no Leg Press ou encurtar a descida'],
          ['Posterior', 'Cadeira Flexora · Mesa Flexora · RDL / Stiff controlado', 'Flexão em pé · RDL com halteres', 'Arredondar a lombar no Stiff tentando descer além da flexibilidade do quadril'],
          ['Ombros / Braços', 'Elevação Lateral Cabo · Rosca Scott Máquina · Tríceps Francês Polia', 'Elevação Lateral Máquina · Rosca Inclinada · Tríceps Unilateral', 'Balançar o tronco para levantar carga acima do que o músculo controla'],
        ],
      },
      { type: 'heading', title: '3. Estratégia de ordem dos exercícios na sessão' },
      {
        type: 'paragraph',
        text: 'A fadiga central cresce a cada série pesada realizada. Por isso, o músculo que você treina nos primeiros 15 minutos da sessão quase sempre evolui mais rápido do que o músculo deixado para o final. Se você tem dificuldade em desenvolver deltoide lateral, panturrilha ou braços, colocá-los como 1º exercício (antes de compostos pesados que não dependam diretamente deles) é uma das intervenções mais simples e eficazes da musculação.',
      },
      { type: 'heading', title: '4. Protocolo de aquecimento sem fadiga (rampa de aproximação)' },
      {
        type: 'paragraph',
        text: 'Fazer 3 séries de 15 repetições com peso médio antes da Top Set rouba glicogênio local e cansa os estabilizadores. Em vez disso, use repetições baixas e progressivas no 1º exercício do treino (nos exercícios seguintes do mesmo grupamento, 1–2 séries rápidas de reconhecimento já bastam):',
      },
      {
        type: 'table',
        caption: 'Rampa prática para uma Top Set de 100 kg (ex.: Hack, Supino Smith ou Remada Apoiada)',
        headers: ['Etapa', 'Carga (% da Top Set)', 'Repetições', 'Descanso', 'Função'],
        rows: [
          ['Fluxo geral', 'Muito leve (3–5 min)', 'Livre', '—', 'Aumentar circulação e lubrificação articular'],
          ['Aproximação 1', '40% (40 kg)', '6–8 reps', '45–60s', 'Calibrar trajetória, postura e amplitude'],
          ['Aproximação 2', '60% (60 kg)', '4 reps', '60s', 'Acelerar a fase concêntrica com zero queimação'],
          ['Aproximação 3', '80% (80 kg)', '2 reps', '90s', 'Potenciação pós-ativação (preparar SNC para peso alto)'],
          ['Aproximação 4', '90% (90 kg)', '1 rep', '2–3 min', 'Sentir a carga real sem gerar fadiga'],
          ['Top Set Válida', '100% (100 kg)', '5–8 reps (0–1 RIR)', '2,5–3 min', 'Execução máxima com foco total no logbook'],
        ],
      },
      {
        type: 'callout',
        variant: 'tip',
        title: 'Cadência padronizada (referência 2–3s na excêntrica)',
        text: 'Controle a descida por 2 a 3 segundos, faça uma reversão limpa no ponto de maior alongamento (sem quicar usando elasticidade de tendão) e empurre/puxe com intenção explosiva mantendo o controle total da articulação.',
      },
    ],
    references: [
      {
        label: 'Effect of Exercise Order on Muscular Strength and Hypertrophy',
        author: 'Nunes et al. / Simão et al. (Sports Medicine)',
        note: 'Evidência consistente de maior ganho de força e prioridade neural nos exercícios iniciais da sessão.',
      },
      {
        label: 'Warm-up Ramps & Controlled Eccentric Tempo (3010)',
        author: 'TrainedByJP',
        url: 'https://www.trainedbyjp.com',
        note: 'Protocolo de séries de aproximação de baixas repetições antes de Top Sets pesadas.',
      },
    ],
  },
  {
    id: 'art-tecnicas-intensidade',
    slug: 'tecnicas-de-intensidade-e-equivalencia',
    title: 'Técnicas de intensidade e equivalência de volume: Top Set, Back-off, Muscle Round e Rest-Pause',
    subtitle:
      'Como executar, progredir no logbook e contabilizar a equivalência real de cada uma das 9 técnicas integradas ao sistema sem estourar sua recuperação.',
    category: 'tecnicas',
    readingMinutes: 9,
    tags: ['Top Set', 'Back-off', 'Muscle Round', 'Rest-Pause', 'Cluster'],
    keyTakeaways: [
      'Top Set + Back-off é a combinação mais produtiva para compostos: une tensão mecânica máxima (5–7 reps) com volume qualificado em faixa moderada (8–12 reps).',
      'Técnicas de alta densidade (Muscle Round, Rest-Pause, Cluster-Set, Myo-Reps) empilham múltiplas mini-falhas na mesma série — por isso equivalem a ~2.0× séries válidas no volume semanal.',
      'Use técnicas de falha estendida apenas em máquinas estáveis e isoladores, nunca em agachamento livre ou levantamento terra.',
      'Técnicas avançadas são uma alavanca para economizar tempo ou quebrar platôs — não devem estar em 100% dos exercícios da ficha.',
    ],
    blocks: [
      { type: 'heading', title: '1. Por que contar equivalência de séries válidas' },
      {
        type: 'paragraph',
        text: 'Se você realiza uma série comum (Work-set) até RIR 0, acumula um bloco de repetições estimulantes. Quando executa um Rest-Pause (falha + 15–20s + nova falha + 15–20s + nova falha) ou um Muscle Round (6 blocos de 4 reps com 10s de pausa), o músculo permanece com alto recrutamento de fibras desde o primeiro mini-bloco até o fim, multiplicando tanto o estímulo quanto a fadiga. Contar isso como apenas "1 série" mascara seu volume real e leva facilmente ao excesso de fadiga.',
      },
      {
        type: 'chart',
        chartId: 'set-techniques-equiv',
        title: 'Equivalência prática de séries válidas por técnica (padrão no Meu Espaço)',
        subtitle:
          'Ponderar cada técnica evita subestimar o volume semanal real quando você combina Work-sets com intensificadores.',
      },
      { type: 'heading', title: '2. Manual operacional das 9 técnicas de série' },
      {
        type: 'table',
        caption: 'Execução, equivalência e regra de progressão para cada técnica',
        headers: ['Técnica', 'Como executar na prática', 'Equiv.', 'Como progredir no logbook'],
        rows: [
          ['Work-set', 'Série tradicional controlada a 0–1 RIR', '1.0×', 'Dupla progressão padrão (ex.: 8–12 reps)'],
          ['Top Set', 'Série mais pesada do exercício (5–7 ou 6–8 reps)', '1.0×', 'Bateu o topo da faixa limpa → sobe 2,5–5% na próxima'],
          ['Back-off Set', 'Redução de 10–15% sobre a Top Set (8–12 reps)', '1.0×', 'Progride independente da Top Set (progressão dinâmica)'],
          ['Deadstop', 'Pausa morta de 1–2s apoiando a carga a cada repetição', '1.0×', 'Zera o reflexo de estiramento; ideal em remadas apoiadas e Leg Press'],
          ['Drop-Set', 'Chega à falha, reduz 20–30% imediatamente e vai até nova falha', '1.5×', 'Registre o total de reps dos dois pesos (ex.: 10 + 7)'],
          ['Muscle Round', 'Carga de ~15RM dividida em 6×4 reps com 10s de pausa entre blocos', '2.0×', 'Quando completar todos os 6×4 (ou passar de 4 no 6º bloco), suba a carga'],
          ['Rest-Pause', 'Falha (ex.: 8–10) + 15–20s + falha + 15–20s + falha (mesma carga)', '2.0×', 'Some as 3 parcelas (ex.: 8+4+2 = 14); suba peso ao bater a meta total'],
          ['Cluster-Set', 'Mini-séries pesadas (ex.: 4×3 com 15–20s de pausa) com carga de 5–6RM', '2.0×', 'Mantém altíssima carga mecânica com técnica intacta em cada mini-bloco'],
          ['Myo-Reps', 'Série ativadora (12–15 reps) + 3–5 mini-séries de 3–5 reps (10–15s pausa)', '2.0×', 'Excelente em isoladores (panturrilha, elevação lateral, braços)'],
        ],
      },
      { type: 'heading', title: '3. Como combinar blocos no mesmo exercício' },
      {
        type: 'list',
        items: [
          'Composto principal (ex.: Supino Inclinado Smith ou Hack): 1× Top Set (5–7 reps) + 1 ou 2× Back-off (-10–15%, 8–10 reps). Entrega força e volume no mesmo movimento.',
          'Máquina secundária (ex.: Voador ou Cadeira Extensora): 1× Work-set (8–12) + 1× Rest-Pause ou Drop-Set. Economiza 3 minutos de descanso e eleva a densidade.',
          'Progressão via Camada de Volume sem aumentar o tempo de treino: mantenha 2 séries no exercício, convertendo a 2ª série de Work-set para Rest-Pause ou Muscle Round (+1.0 série equivalente sem adicionar uma série inteira extra).',
        ],
      },
      {
        type: 'callout',
        variant: 'warning',
        title: 'Onde NÃO usar técnicas de falha estendida',
        text: 'Evite Drop-Sets, Rest-Pause e Myo-Reps em agachamento livre, levantamento terra, RDL ou remada curvada livre: a fadiga de estabilizadores e lombar aumenta o risco de lesão muito antes do músculo-alvo se beneficiar da técnica.',
      },
    ],
    references: [
      {
        label: 'Fortitude Training — Physiological Basis of Muscle Rounds (6×4)',
        author: 'Dr. Scott Stevenson',
        note: 'Criação e detalhamento prático dos Muscle Rounds em 6 blocos de 4 repetições.',
      },
      {
        label: 'Top Set / Back-off, Rest-Pause & 6×4 Execution',
        author: 'TrainedByJP',
        url: 'https://www.trainedbyjp.com',
        note: 'Diretrizes práticas de redução de 10–15% no Back-off e progressão no Rest-Pause.',
      },
      {
        label: 'Rest-Pause vs. Traditional Resistance Training (Hypertrophy & Time Efficiency)',
        author: 'Prestes et al. (Journal of Strength and Conditioning Research)',
        note: 'Comparativo de hipertrofia e eficiência de tempo em séries Rest-Pause.',
      },
    ],
  },
];
