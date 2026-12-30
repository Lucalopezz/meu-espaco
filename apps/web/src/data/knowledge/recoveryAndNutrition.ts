import type { KnowledgeArticle } from './types';

export const RECOVERY_AND_NUTRITION_ARTICLES: KnowledgeArticle[] = [
  {
    id: 'art-recuperacao-deload',
    slug: 'recuperacao-fadiga-e-deload',
    title: 'Recuperação, sono, cardio inteligente e quando fazer Deload',
    subtitle:
      'Você não cresce durante o treino, mas na recuperação dele. Aprenda a ler sinais de fadiga sistêmica no logbook e programar deloads sem perder resultados.',
    category: 'recuperacao',
    readingMinutes: 6,
    tags: ['Deload', 'Recuperação', 'Sono', 'Cardio', 'SNC'],
    keyTakeaways: [
      'Duas pessoas com a mesma genética e rotinas distintas (sono, trabalho, estresse) têm capacidades de recuperação completamente diferentes.',
      'Deload não é sinal de fraqueza: é a estratégia que dissipa a fadiga acumulada para revelar o ganho real de força e hipertrofia (supercompensação).',
      'Passos diários (8.000–10.000 passos/dia) são a base mais sustentável de gasto energético e saúde cardiovascular com impacto mínimo na recuperação muscular.',
      'Quando fizer cardio estruturado, prefira realizá-lo longe do treino de força (ou em intensidade leve/moderada pós-treino, sem comprometer o rendimento das pernas).',
    ],
    blocks: [
      { type: 'heading', title: 'A equação da recuperação fora da academia' },
      {
        type: 'paragraph',
        text: 'Um dos pontos mais lúcidos do material de Jordan Peters é comparar duas pessoas idênticas em genética e objetivo: a primeira trabalha fisicamente 8 horas, enfrenta trânsito longo, dorme 6 horas e come sem regularidade; a segunda trabalha em casa, dorme 8–9 horas e faz refeições consistentes. Tentar aplicar o mesmo volume e frequência de treino às duas gera estagnação ou lesão na primeira.',
      },
      {
        type: 'chart',
        chartId: 'deload-supercompensation',
        title: 'Ciclo de mesociclo: acúmulo de fadiga, deload e supercompensação',
        subtitle:
          'Reduzir volume e proximidade da falha por 1 semana dissipa a fadiga sistêmica e destrava novos recordes no bloco seguinte.',
      },
      { type: 'heading', title: 'Quando o seu corpo está pedindo um Deload' },
      {
        type: 'list',
        items: [
          'Queda simultânea de desempenho em 3 ou mais exercícios diferentes no logbook (não apenas em um movimento isolado).',
          'Dores articulares persistentes (cotovelos, ombros, patela) que não somem após o aquecimento.',
          'Sono mais leve, queda de apetite, irritabilidade ou sensação crônica de "peso" mesmo após dias de descanso.',
          'Ciclo natural de 8 a 14 semanas consecutivas empurrando cargas próximas à falha.',
        ],
      },
      { type: 'heading', title: 'Duas formas eficazes de fazer Deload' },
      {
        type: 'table',
        caption: 'Protocolos práticos de Deload (1 semana)',
        headers: ['Opção', 'Como executar', 'Quando escolher'],
        rows: [
          ['Deload ativo (recomendado)', 'Manter os mesmos exercícios, cortar 30–50% das séries e parar com 2–3 RIR (sem falha)', 'Maior parte dos casos — preserva técnica e fluxo sanguíneo sem perder força'],
          ['Semana OFF completa', '5 a 7 dias longe da musculação, mantendo passos diários e alimentação em manutenção', 'Fadiga mental extrema, viagens ou incômodos articulares generalizados'],
        ],
      },
      { type: 'heading', title: 'Cardio inteligente sem sabotar a hipertrofia' },
      {
        type: 'paragraph',
        text: 'Cardio não "queima músculo" quando bem dosado — pelo contrário, melhora a sensibilidade à insulina, a saúde cardiovascular e a recuperação entre séries pesadas. Priorize primeiro atingir 8.000 a 10.000 passos diários em caminhadas leves. Ao adicionar sessões formais de cardio (esteira inclinada, bike ergométrica ou elíptico em Zona 2, onde ainda é possível conversar), separe-as do treino de força sempre que possível ou execute-as após a musculação com baixo impacto excêntrico.',
      },
      {
        type: 'callout',
        variant: 'tip',
        title: 'Sono é o suplemento anabólico mais subestimado',
        text: 'Dormir consistentemente 7 a 8,5 horas por noite melhora diretamente testosterona, sensibilidade à insulina, controle de apetite e coordenação motora. Antes de adicionar mais um suplemento, corrija seu horário de dormir no Calendário.',
      },
    ],
    references: [
      {
        label: 'Training Principles — Everyone Is Different, Phase 3 (Deload) & Cardio',
        author: 'Jordan Peters (TrainedByJP)',
        url: 'https://www.trainedbyjp.com',
        note: 'Critérios objetivos de deload via logbook e priorização de passos diários.',
      },
      {
        label: 'The Muscle and Strength Pyramid — Training (Fatigue Management)',
        author: 'Eric Helms, Andy Morgan & Andrea Valdez',
        note: 'Gestão de fadiga, deloads proativos e reativos baseados em evidências.',
      },
    ],
  },
  {
    id: 'art-fundamentos-dieta',
    slug: 'fundamentos-dieta-macros-aderencia',
    title: 'Dieta para hipertrofia e definição: calorias, macros e aderência',
    subtitle:
      'Como montar sua base calórica com Mifflin-St Jeor, ajustar macros por kg corporal e usar a média semanal de peso para evoluir sem decisões precipitadas.',
    category: 'nutricao',
    readingMinutes: 7,
    tags: ['Mifflin-St Jeor', 'Macros', 'Cutting', 'Bulking', 'Aderência'],
    featured: true,
    keyTakeaways: [
      'Aderência sustentada vence qualquer dieta "perfeita" no papel que dura apenas duas semanas.',
      'A fórmula de Mifflin-St Jeor fornece um ótimo ponto de partida para o GET/TDEE, mas é a média móvel de 7 dias do seu peso que valida os ajustes reais (±150 a 250 kcal).',
      'Proteína entre 1,8 e 2,2 g/kg (até 2,4 g/kg em cutting avançado) e gorduras mínimas de 0,6–0,8 g/kg garantem síntese muscular e saúde hormonal; o restante vai prioritariamente para carboidratos.',
      'Flutuações de 0,5 a 1,5 kg de um dia para o outro são quase sempre água, sódio, glicogênio ou sono — nunca reaja a uma pesagem isolada.',
    ],
    blocks: [
      { type: 'heading', title: '1. Escolha um objetivo claro por fase' },
      {
        type: 'paragraph',
        text: 'A recomposição corporal simultânea acontece com facilidade em iniciantes ou em retornos de pausa, mas para praticantes intermediários e avançados o caminho mais rápido para evoluir ao longo dos anos é alternar fases bem definidas: superávit controlado (construção muscular minimizando ganho de gordura), manutenção/consolidação e déficit sustentável (definição preservando o máximo de força e massa magra).',
      },
      {
        type: 'chart',
        chartId: 'macros-by-phase',
        title: 'Distribuição prática de macronutrientes por fase (referência por kg corporal)',
        subtitle:
          'Proteína permanece alta (e sobe ligeiramente no cutting); carboidrato é a principal alavanca de ajuste calórico.',
      },
      { type: 'heading', title: '2. Metas práticas de macronutrientes' },
      {
        type: 'table',
        caption: 'Diretrizes de macronutrientes baseadas em evidências (Samuel Meller, Eric Helms, Gabriel Aiello)',
        headers: ['Macronutriente', 'Cutting (déficit)', 'Manutenção', 'Bulking limpo (superávit)'],
        rows: [
          ['Calorias', '-300 a -500 kcal (~15–20%)', 'GET / TDEE', '+200 a +350 kcal (~8–12%)'],
          ['Proteína', '2,0 a 2,4 g/kg', '1,8 a 2,2 g/kg', '1,8 a 2,2 g/kg'],
          ['Gorduras', '0,6 a 0,8 g/kg (mín. hormonal)', '0,7 a 0,9 g/kg', '0,7 a 1,0 g/kg'],
          ['Carboidratos', 'Calorias restantes (foco perto do treino)', 'Calorias restantes', 'Alto (4,0 a 6,0+ g/kg conforme gasto)'],
          ['Fibras', '25 a 35 g/dia (saciedade)', '25 a 35 g/dia', '25 a 40 g/dia (sem atrapalhar apetite)'],
        ],
      },
      { type: 'heading', title: '3. Ajuste guiado pela média semanal, nunca pelo pânico diário' },
      {
        type: 'paragraph',
        text: 'Se você se pesa apenas uma vez por semana e justamente na véspera dormiu mal ou jantou fora com mais sódio, a balança pode subir 1 kg de retenção hídrica e fazer você cortar calorias sem necessidade. Ao registrar o peso em jejum vários dias na semana e acompanhar a média móvel de 7 dias, o ruído desaparece e a tendência real fica cristalina. Faça ajustes pequenos (150 a 250 kcal ou +1.500 passos/dia) apenas após 10 a 14 dias de estagnação real na média.',
      },
      {
        type: 'callout',
        variant: 'app',
        title: 'Tudo integrado no Meu Espaço',
        text: 'Use o Perfil (Mifflin-St Jeor) para definir seu GET e metas automáticas, acompanhe a Média de 7 dias no Monitoramento de peso e registre cada corte ou aporte calórico como uma nova etapa na Timeline da sua dieta — preservando o histórico completo.',
      },
    ],
    references: [
      {
        label: 'The Muscle and Strength Pyramid — Nutrition',
        author: 'Eric Helms, Andy Morgan & Andrea Valdez',
        note: 'Hierarquia nutricional: balanço energético, macros, micronutrientes, timing e suplementos.',
      },
      {
        label: 'Hypertrophy Academy — Nutrição prática e aderência',
        author: 'Samuel Meller',
        url: 'https://samuelmeller.com',
        note: 'Estratégias sustentáveis de cutting/bulking, flexibilidade com consistência e substituições equivalentes.',
      },
      {
        label: 'Training Principles — Nutrition & Weekly Averages',
        author: 'Jordan Peters (TrainedByJP)',
        url: 'https://www.trainedbyjp.com',
        note: 'Controle por média semanal de peso e ajustes graduais de ±200 kcal.',
      },
    ],
  },
  {
    id: 'art-nutrient-timing',
    slug: 'nutrient-timing-pre-intra-pos',
    title: 'Nutrient Timing na prática: pré, intra, pós-treino e dias de descanso',
    subtitle:
      'Como distribuir proteínas a cada 3–4 horas e concentrar carboidratos perto do treino para maximizar performance, pump e recuperação.',
    category: 'nutricao',
    readingMinutes: 7,
    tags: ['Nutrient Timing', 'Pré-treino', 'Pós-treino', 'Carb Cycling'],
    keyTakeaways: [
      'A hierarquia sempre vale: primeiro acerte calorias e macros totais do dia; depois use o nutrient timing para extrair mais performance de cada sessão.',
      'Dividir a proteína total em 4 a 5 refeições espaçadas de 3 a 4 horas (0,35–0,5 g/kg por refeição) otimiza os pulsos de síntese proteica muscular.',
      'Concentrar 40% a 60% dos carboidratos do dia entre o pré-treino e o pós-treino (com baixa gordura e fibra logo antes de treinar) melhora energia, digestão e reposição de glicogênio.',
      'Em dias de descanso (OFF), reduzir levemente o carboidrato e subir um pouco a gordura ou manter calorias confortáveis ajuda na saciedade sem prejudicar o treino seguinte.',
    ],
    blocks: [
      { type: 'heading', title: 'Onde o Nutrient Timing entra na pirâmide' },
      {
        type: 'paragraph',
        text: 'Como ensinam Samuel Meller (Hypertrophy Academy), Gabriel Aiello e Jordan Peters, o nutrient timing não faz milagre se as calorias e proteínas diárias estiverem erradas. Porém, quando a base já está sólida e você treina com alta intensidade, organizar estrategicamente o que come antes e depois da sessão faz diferença perceptível na disposição, na manutenção da carga até a última série e na qualidade da digestão.',
      },
      {
        type: 'chart',
        chartId: 'nutrient-timing-curve',
        title: 'Distribuição estratégica de carboidratos e gorduras em um dia de treino',
        subtitle:
          'Mais carboidratos de fácil digestão ao redor da janela de treino; gorduras mais presentes nas refeições distantes da sessão.',
      },
      { type: 'heading', title: 'Os 4 pilares práticos do Nutrient Timing' },
      {
        type: 'list',
        items: [
          'Proteína bem distribuída: divida sua meta diária em 4 a 5 refeições de ~30 a 45 g de proteína de alto valor biológico a cada 3–4 horas.',
          'Pré-treino (60–120 min antes): priorize carboidratos de boa digestibilidade (arroz branco, creme de arroz, pão, banana, tapioca, batata) + proteína magra, mantendo gorduras e fibras baixas para não pesar no estômago.',
          'Intra-treino (opcional): só é realmente útil em treinos longos (>75 min), alto volume ou cutting muito baixo — nesses casos, 20–40 g de carboidrato rápido (maltodextrina, dextrose ou suco diluído) + pitada de sal ajudam a segurar a intensidade.',
          'Pós-treino (até 1–2h depois): refeição rica em proteína e carboidrato para restaurar glicogênio muscular, reduzir catabolismo e preparar a sessão seguinte — especialmente importante em divisões de alta frequência.',
        ],
      },
      { type: 'heading', title: 'Exemplo de estrutura de dia de treino vs. dia de descanso' },
      {
        type: 'table',
        caption: 'Exemplo ilustrativo para treino às 17:30 (adapte os horários à sua rotina)',
        headers: ['Refeição', 'Horário', 'Foco de macros', 'Exemplos práticos (TACO)'],
        rows: [
          ['Café da manhã', '07:30', 'Proteína + Carbo moderado + Gordura moderada', 'Ovos mexidos, pão ou aveia, fruta'],
          ['Almoço', '12:30', 'Proteína + Carbo moderado + Vegetais', 'Arroz, feijão, peito de frango, salada e azeite'],
          ['Pré-treino', '16:00', 'Carbo alto/digestão leve + Proteína magra + Baixa gordura', 'Iogurte desnatado/whey, banana, aveia fina ou pão com doce de leite/mel'],
          ['Pós-treino / Jantar', '19:30', 'Carbo alto + Proteína alta + Baixa gordura', 'Arroz branco ou batata inglesa/doce, frango ou patinho grelhado'],
          ['Ceia', '22:00', 'Proteína + Gordura moderada + Carbo baixo', 'Iogurte natural/whey + castanhas ou pasta de amendoim + fruta leve'],
        ],
      },
      {
        type: 'callout',
        variant: 'tip',
        title: 'Dia de descanso (OFF) sem complicação',
        text: 'Você não precisa zerar carboidratos no dia OFF — o músculo continua estocando glicogênio e se recuperando por 24–48h. Uma redução leve de 10–15% nos carboidratos (ou simplesmente manter o mesmo plano se preferir máxima praticidade) já funciona muito bem.',
      },
    ],
    references: [
      {
        label: 'Hypertrophy Academy — Nutrient Timing e Crononutrição Aplicada',
        author: 'Samuel Meller',
        url: 'https://samuelmeller.com',
        note: 'Alocação inteligente de carboidratos pré/pós-treino sem terrorismo nutricional.',
      },
      {
        label: 'Planejamento dietético e ajustes de carboidrato por dia de treino',
        author: 'Gabriel Aiello',
        note: 'Aplicação prática de nutrient timing e equivalências alimentares na rotina diária.',
      },
      {
        label: 'Training Principles — How to Divide Your Macros & Rest Days',
        author: 'Jordan Peters (TrainedByJP)',
        url: 'https://www.trainedbyjp.com',
        note: 'Distribuição proteica a cada 3–4h e concentração de carboidratos ao redor do treino.',
      },
    ],
  },
];
