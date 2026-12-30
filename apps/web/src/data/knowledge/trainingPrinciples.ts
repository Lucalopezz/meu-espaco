import type { KnowledgeArticle } from './types';

export const TRAINING_PRINCIPLES_ARTICLES: KnowledgeArticle[] = [
  {
    id: 'art-tensao-mecanica',
    slug: 'tensao-mecanica-e-intensidade',
    title: 'Tensão mecânica, intensidade real e repetições estimulantes',
    subtitle:
      'Por que 2 séries levadas com execução impecável perto da falha constroem mais músculo do que 6 séries feitas no piloto automático.',
    category: 'principios',
    readingMinutes: 6,
    tags: ['Tensão mecânica', 'RIR 0–1', 'Falha técnica', 'Henneman'],
    featured: true,
    keyTakeaways: [
      'A tensão mecânica ativa nas fibras de alto limiar é o principal gatilho biológico da hipertrofia; pump e dor tardia são consequências, não objetivos.',
      'Pelo Princípio do Tamanho de Henneman, as fibras com maior potencial de crescimento (Tipo II) só entram plenamente em ação sob alta carga ou perto da falha muscular.',
      'A velocidade involuntária da fase concêntrica desacelerando perto do fim da série sinaliza as chamadas repetições estimulantes (RIR 0–2).',
      'Treinar pesado nunca significa sacrificar a técnica: perder postura ou usar impulso retira tensão justamente do músculo-alvo.',
    ],
    blocks: [
      { type: 'heading', title: 'O que realmente faz o músculo crescer' },
      {
        type: 'paragraph',
        text: 'Durante muitos anos a literatura de musculação citou três mecanismos principais de hipertrofia: tensão mecânica, dano muscular e estresse metabólico. Revisões modernas de pesquisadores como Brad Schoenfeld e a síntese mecanística de Chris Beardsley convergiram para um ponto central: a tensão mecânica ativa é o motor primário e indispensável do crescimento muscular. Dano excessivo (DOMS forte demais) compete com a recuperação e limita a frequência semanal; já o estresse metabólico ajuda sobretudo por acelerar a fadiga e forçar o recrutamento de fibras maiores mais cedo.',
      },
      {
        type: 'paragraph',
        text: 'Na prática da sala de musculação, isso traduz exatamente a filosofia popularizada por treinadores e atletas como Jordan Peters, Fabrício Pacholok e Mr. Saizen: o corpo só constrói tecido muscular novo quando recebe um sinal mecânico inequívoco de que precisa ficar mais forte para suportar aquela demanda.',
      },
      {
        type: 'chart',
        chartId: 'rir-recruitment',
        title: 'Recrutamento de unidades motoras e estímulo por proximidade da falha',
        subtitle:
          'As últimas repetições de uma série (RIR 0–2) concentram a maior fração do estímulo hipertrófico útil.',
      },
      { type: 'heading', title: 'Repetições estimulantes e falha técnica' },
      {
        type: 'paragraph',
        text: 'Em uma série moderada de 8 a 10 repetições, as primeiras repetições servem principalmente para acumular fadiga nas fibras de baixo limiar até que o sistema nervoso recrute as unidades motoras de alto limiar. Quando a barra ou máquina começa a desacelerar involuntariamente — mesmo você aplicando força máxima na concêntrica — cada repetição gera altíssima tensão nas fibras com maior potencial hipertrófico.',
      },
      {
        type: 'list',
        items: [
          'RIR 0 (falha concêntrica técnica): você tenta completar a repetição mantendo a execução padronizada e o músculo-alvo não vence mais a resistência.',
          'RIR 1: resta exatamente 1 repetição limpa antes da falha — excelente ponto de equilíbrio em compostos pesados (agachamento, RDL, remadas pesadas) para preservar o sistema nervoso central.',
          'RIR 3 ou mais ("série fofa"): gera fadiga local e gasta tempo sem recrutar integralmente as fibras de alto limiar — é a raiz do chamado junk volume.',
        ],
      },
      {
        type: 'callout',
        variant: 'warning',
        title: 'Intensidade alta exige técnica inegociável',
        text: 'Chegar à falha jogando a lombar, quicando o peso no peito ou encurtando metade da amplitude não aumenta a tensão no músculo-alvo — apenas transfere carga para tendões e articulações e torna impossível comparar sua progressão no logbook.',
      },
      { type: 'heading', title: 'Como aplicar já no próximo treino' },
      {
        type: 'list',
        ordered: true,
        items: [
          'Padronize uma excêntrica controlada (2 a 3 segundos) e uma pausa breve ou reversão limpa sem quique na posição alongada.',
          'Trabalhe majoritariamente entre RIR 0 e RIR 1 nas séries de trabalho, reservando falha absoluta para máquinas estáveis e isoladores.',
          'Se uma série termina com a velocidade igual à primeira repetição, ela foi aquecimento — não a contabilize como série válida.',
        ],
      },
    ],
    references: [
      {
        label: 'The Mechanisms of Muscle Hypertrophy and Their Application to Resistance Training',
        author: 'Brad Schoenfeld (JSCR)',
        note: 'Revisão clássica sobre tensão mecânica e aplicação prática em treinamento resistido.',
      },
      {
        label: 'Strength & Conditioning Research — Stimulating Reps & Mechanical Tension',
        author: 'Chris Beardsley',
        url: 'https://www.patreon.com/SandCResearch',
        note: 'Modelo conceitual de unidades motoras de alto limiar e repetições estimulantes.',
      },
      {
        label: 'Training Principles — Intensity vs. Volume',
        author: 'Jordan Peters (TrainedByJP)',
        url: 'https://www.trainedbyjp.com',
        note: 'Ênfase prática em poucas séries válidas executadas com intensidade real e padronização técnica.',
      },
    ],
  },
  {
    id: 'art-volume-e-frequencia',
    slug: 'volume-enxuto-e-alta-frequencia',
    title: 'Volume enxuto × frequência mais alta: o ponto ótimo sem extremismos',
    subtitle:
      'Como fugir do junk volume de 20+ séries sem cair no ultra-minimalismo extremo, usando frequência 2×/semana e escalabilidade por camadas.',
    category: 'divisoes',
    readingMinutes: 7,
    tags: ['Baixo volume', 'Alta frequência', 'Junk volume', 'Camadas de volume'],
    featured: true,
    keyTakeaways: [
      'A relação entre séries na mesma sessão e hipertrofia tem retornos fortemente decrescentes: as primeiras 2 a 4 séries entregam a maior parte do estímulo com pouca fadiga.',
      'Dividir o volume semanal em 2 sessões por músculo (ex.: Upper/Lower) permite treinar mais fresco, levantar mais carga e elevar a síntese proteica mais vezes na semana.',
      'Tenha bom senso: métodos ultra-minimalistas (2–4 séries semanais totais) servem como reset ou para atletas muito fortes, mas a maioria progride melhor entre 6 e 12 séries válidas/semana por grupamento.',
      'Comece no mínimo efetivo recuperável e só adicione séries quando o logbook mostrar boa recuperação e estagnação localizada.',
    ],
    blocks: [
      { type: 'heading', title: 'Por que mais séries nem sempre significam mais músculo' },
      {
        type: 'paragraph',
        text: 'Quando um praticante executa 16 ou 20 séries para peito em um único dia ("dia internacional do peito"), o estímulo por série cai drasticamente a partir da 6ª ou 8ª série por causa da fadiga central e local, enquanto o dano muscular e o tempo de recuperação continuam subindo. O resultado prático é treinar as últimas séries com cargas bem menores e passar dias dolorido sem ganho proporcional de massa magra.',
      },
      {
        type: 'chart',
        chartId: 'volume-fatigue-curve',
        title: 'Curva de retornos decrescentes: estímulo hipertrófico × fadiga acumulada',
        subtitle:
          'Entre 6 e 12 séries válidas/semana bem executadas (divididas em 2 sessões), a razão estímulo-fadiga atinge seu ponto mais eficiente.',
      },
      { type: 'heading', title: 'Por que combinar volume controlado com frequência 2×/semana' },
      {
        type: 'paragraph',
        text: 'A síntese proteica muscular permanece significativamente elevada por cerca de 24 a 48 horas após um treino intenso. Ao dividir 8 séries semanais de dorsais em duas sessões de 4 séries (por exemplo, segunda e quinta), cada série é feita com mais energia neural, melhor técnica e maior carga absoluta do que tentar empilhar 8 séries seguidas no mesmo dia.',
      },
      {
        type: 'chart',
        chartId: 'frequency-mps',
        title: 'Janelas de estímulo semanal: 1×/semana (alto volume) vs. 2×/semana (volume distribuído)',
        subtitle:
          'Maior frequência distribui a fadiga e gera múltiplos picos de estímulo com qualidade de série muito superior.',
      },
      {
        type: 'callout',
        variant: 'warning',
        title: 'Bom senso contra os dois extremos',
        text: 'Abordagens como a de Jordan Peters são excelentes referências de intensidade e disciplina de logbook, mas o volume de base (2 séries por exercício em 3 dias/semana) pode ser minimalista demais para vários grupamentos se aplicado sem critério. Por outro lado, 18–24 séries semanais quase sempre mascaram falta de intensidade real. Como destacam treinadores baseados em evidências (Samuel Meller, Rafael Baraúna, Arthur Garin), o ponto ideal para a maioria dos praticantes naturais fica entre 6 e 12 séries válidas/semana (ou até ~14 em músculos prioritários), sempre ajustado à capacidade real de recuperação.',
      },
      { type: 'heading', title: 'Faixas de referência prática por grupamento' },
      {
        type: 'table',
        caption: 'Volume semanal de partida (séries válidas a 0–1 RIR, considerando trabalho direto + fração de sinergistas)',
        headers: ['Perfil / Fase', 'Séries válidas / semana', 'Frequência ideal', 'Quando usar'],
        rows: [
          ['Reset / Manutenção / Rotina corrida', '4 a 6 séries', '2× por semana (ou 3×/10d)', 'Retorno de pausa, estresse alto ou cutting avançado'],
          ['Base produtiva (maioria dos músculos)', '6 a 10 séries', '2× por semana', 'Crescimento consistente com excelente recuperação'],
          ['Ênfase / Ponto fraco específico', '10 a 14 séries', '2× a 3× por semana', 'Apenas 1–2 grupamentos prioritários por mesociclo'],
        ],
      },
      {
        type: 'callout',
        variant: 'app',
        title: 'Como aplicar isso no Meu Espaço',
        text: 'No módulo de Treinos, comece sua divisão na Camada 1 — Base dentro da faixa verde (6–10 séries em Total Fracionado 1.0× + 0.5×). Se após algumas semanas o logbook mostrar recuperação sobrando em um músculo específico, crie a Camada 2 adicionando +1 ou +2 séries pontuais — sem precisar duplicar a ficha inteira.',
      },
    ],
    references: [
      {
        label: 'Dose-response relationship between weekly resistance training volume and increases in muscle mass',
        author: 'Brad Schoenfeld et al. (Journal of Sports Sciences)',
        note: 'Meta-análise de referência sobre volume semanal e hipertrofia.',
      },
      {
        label: 'How many times per week should a muscle be trained to maximize muscle hypertrophy?',
        author: 'Brad Schoenfeld, Jozo Grgic & James Krieger',
        note: 'Meta-análise demonstrando a vantagem prática da frequência como veículo para séries de maior qualidade.',
      },
      {
        label: 'Análises de volume ótimo e progressão em camadas',
        author: 'Rafael Baraúna, Samuel Meller e Arthur Garin',
        note: 'Equilíbrio prático entre low volume de alta intensidade e volume individualizado.',
      },
    ],
  },
  {
    id: 'art-logbook-progressao',
    slug: 'logbook-e-sobrecarga-progressiva',
    title: 'Logbook e sobrecarga progressiva: como evoluir o ano inteiro',
    subtitle:
      'Sem registrar cargas e repetições, você apenas se exercita. Veja como aplicar dupla progressão, micro-cargas e troca inteligente de exercícios estagnados.',
    category: 'principios',
    readingMinutes: 6,
    tags: ['Logbook', 'Sobrecarga progressiva', 'Dupla progressão', 'Platô'],
    keyTakeaways: [
      'A sobrecarga progressiva é a prova objetiva de que o estímulo está gerando adaptação: se a carga e as repetições não sobem ao longo dos meses, o músculo dificilmente muda.',
      'Na dupla progressão, você mantém a carga até atingir o topo da faixa de repetições com técnica limpa e então sobe 2,5% a 5%.',
      'Micro-progressões (0,5 kg a 1,25 kg por lado ou +1 repetição) parecem pequenas hoje, mas acumulam saltos enormes em 12 meses.',
      'Se um único exercício estagnar por 2–3 semanas seguidas (com sono e dieta em dia), troque-o por um equivalente mecânico (like-for-like); se vários estagnarem juntos, faça deload.',
    ],
    blocks: [
      { type: 'heading', title: 'A mentalidade de vencer o logbook' },
      {
        type: 'paragraph',
        text: 'Popularizado por Dante Trudel (DC Training) e transformado em pilar central por Jordan Peters, o logbook elimina a subjetividade do treino. Em vez de escolher o peso "pelo que parece bom no dia", você entra em cada exercício com uma meta numérica clara: bater o registro da sessão anterior em pelo menos 1 repetição ou uma pequena fração de carga — mantendo exatamente a mesma amplitude e controle de execução.',
      },
      {
        type: 'paragraph',
        text: 'Esse princípio explica um paradoxo famoso do treino de baixa quantidade de séries: quem faz 4×8 com 100 kg o ano todo move menos carga total ao final de 12 meses do que quem faz 2 séries intensas em maior frequência e evolui progressivamente de 100 kg para 150–180 kg no mesmo movimento.',
      },
      {
        type: 'chart',
        chartId: 'double-progression',
        title: 'Dupla progressão na prática (faixa alvo: 6–9 repetições)',
        subtitle:
          'A carga só aumenta quando o topo da faixa (9 reps) é atingido com técnica padronizada; depois o ciclo recomeça.',
      },
      { type: 'heading', title: 'Os 4 passos da dupla progressão bem feita' },
      {
        type: 'list',
        ordered: true,
        items: [
          'Defina uma faixa clara por exercício (ex.: 5–7 ou 6–9 para compostos pesados; 8–12 ou 10–15 para máquinas e isoladores).',
          'Mantenha a carga fixa sessão após sessão buscando adicionar +1 repetição limpa.',
          'Ao bater ou superar o teto da faixa (ex.: 9 repetições com 40 kg em cada halter), aumente a carga em ~2,5% a 5% na sessão seguinte (ex.: 42 kg).',
          'Registre também variáveis de contexto (sono, estresse, alimentação) — quedas pontuais após uma noite mal dormida não significam platô real.',
        ],
      },
      { type: 'heading', title: 'Quando trocar um exercício (e quando não trocar)' },
      {
        type: 'paragraph',
        text: 'Trocar de exercício toda semana para "confundir o músculo" sabota a hipertrofia porque você gasta semanas apenas aprendendo o padrão neural novo com cargas submáximas. Por outro lado, manter indefinidamente um exercício em que você não progride há 3 semanas seguidas também gera estagnação.',
      },
      {
        type: 'table',
        caption: 'Diagnóstico prático baseado no logbook',
        headers: ['Sinal no logbook', 'Causa provável', 'Ação recomendada'],
        rows: [
          ['Estagnou em 1 exercício por 2–3 semanas (demais evoluindo)', 'Platô neural/mecânico local', 'Substituir por movimento equivalente (ex.: Supino inclinado barra → Smith ou halter)'],
          ['Estagnou ou caiu em 3+ exercícios na mesma semana', 'Fadiga sistêmica acumulada', 'Manter exercícios e programar 1 semana de Deload'],
          ['Sobe carga mas a execução piora (impulso / meia amplitude)', 'Progressão falsa por ego', 'Voltar 5–10% da carga e padronizar cadência 2–3s na excêntrica'],
        ],
      },
      {
        type: 'callout',
        variant: 'tip',
        title: 'Regra de ouro da padronização',
        text: 'Bater 9 repetições limpas e tentar a 10ª falhando no meio do caminho é progresso real. Roubar a 10ª repetição jogando o tronco não é progresso — é autoengano no logbook.',
      },
    ],
    references: [
      {
        label: 'Training Principles — Your Log Book & Stalling',
        author: 'Jordan Peters (TrainedByJP)',
        url: 'https://www.trainedbyjp.com',
        note: 'Protocolo de registro de sessões, dupla progressão e rotação like-for-like.',
      },
      {
        label: 'Doggcrapp (DC) Training — Beat the Logbook',
        author: 'Dante Trudel',
        note: 'Origem da cultura moderna de logbook rigoroso na musculação de hipertrofia.',
      },
    ],
  },
];
