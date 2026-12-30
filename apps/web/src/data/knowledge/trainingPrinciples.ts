import type { KnowledgeArticle } from './types';

export const TRAINING_PRINCIPLES_ARTICLES: KnowledgeArticle[] = [
  {
    id: 'art-tensao-mecanica',
    slug: 'tensao-mecanica-e-intensidade',
    title: 'Tensão mecânica, intensidade real e repetições estimulantes',
    subtitle:
      'Entenda a fisiologia por trás do ganho de massa muscular, como calibrar RIR 0–1 na prática e por que poucas séries de alta qualidade superam treinos intermináveis.',
    category: 'principios',
    readingMinutes: 9,
    tags: ['Tensão mecânica', 'RIR 0–1', 'Falha técnica', 'Henneman'],
    featured: true,
    keyTakeaways: [
      'A tensão mecânica ativa nas fibras de alto limiar é o único gatilho indispensável para hipertrofia; pump e dor tardia (DOMS) são efeitos colaterais, não métricas de qualidade.',
      'Pelo Princípio do Tamanho de Henneman, fibras Tipo II (maior potencial de crescimento) só recebem alto estímulo quando a carga é elevada ou a série se aproxima da falha concêntrica.',
      'As últimas ~5 repetições antes da falha (quando a velocidade concêntrica desacelera involuntariamente) concentram quase todo o estímulo útil da série.',
      'Intensidade alta sem padrão técnico é desperdício: roubar com impulso retira tensão justamente do músculo-alvo e mascara sua evolução no logbook.',
    ],
    blocks: [
      { type: 'heading', title: '1. Como o músculo realmente recebe o sinal para crescer' },
      {
        type: 'paragraph',
        text: 'Durante décadas falou-se que hipertrofia dependia igualmente de três pilares: tensão mecânica, dano muscular e estresse metabólico. A evidência mais recente consolidou uma visão muito mais clara: o estímulo primário é a tensão mecânica sentida diretamente pelas fibras musculares que estão ativas durante a contração. Quando essas fibras contraem contra uma resistência alta em velocidade lenta (curva força-velocidade), mecanossensores na membrana celular acionam cascatas anabólicas (como a via mTOR) que elevam a síntese proteica.',
      },
      {
        type: 'paragraph',
        text: 'E o dano muscular ("ficar destruído no dia seguinte")? Pesquisas mostram que dano excessivo não é requisito para crescer e, na verdade, compete pela energia de síntese proteica: em vez de adicionar miofibrilas novas (hipertrofia real), o corpo gasta dias apenas reparando tecido inflamado. Já o estresse metabólico ("pump" e acidez local) funciona indiretamente, acelerando a fadiga das fibras menores para que as maiores precisem assumir o trabalho mais cedo.',
      },
      {
        type: 'chart',
        chartId: 'rir-recruitment',
        title: 'Recrutamento de unidades motoras e estímulo por proximidade da falha',
        subtitle:
          'Séries encerradas muito longe da falha (RIR 4+) geram fadiga e gastam tempo sem recrutar integralmente as fibras com maior potencial hipertrófico.',
      },
      { type: 'heading', title: '2. Princípio do Tamanho de Henneman e repetições estimulantes' },
      {
        type: 'paragraph',
        text: 'O sistema nervoso é econômico: ao iniciar uma série de 10 repetições com carga moderada, ele recruta primeiro as unidades motoras de baixo limiar (fibras lentas, resistentes à fadiga e com menor potencial hipertrófico). Conforme essas fibras cansam e a necessidade de força continua alta, o cérebro libera o recrutamento das unidades motoras de alto limiar (fibras rápidas Tipo II).',
      },
      {
        type: 'paragraph',
        text: 'É exatamente por isso que uma série de 6 repetições até RIR 0–1 e uma série de 12 repetições até RIR 0–1 geram hipertrofia praticamente equivalente: em ambas, o músculo experimenta cerca de 4 a 5 "repetições estimulantes" — aquelas em que as fibras de alto limiar estão recrutadas e a velocidade da fase concêntrica cai de forma involuntária, mesmo com intenção máxima de empurrar ou puxar.',
      },
      { type: 'heading', title: '3. Calibrando RIR e RPE na sala de musculação' },
      {
        type: 'paragraph',
        text: 'Estudos mostram que a maioria dos praticantes subestima quantas repetições ainda tinha na reserva — quando acham que estão em RIR 1, muitas vezes ainda tinham 3 ou 4 repetições reais. A tabela abaixo ajuda a calibrar o esforço de acordo com o risco e a estabilidade de cada exercício:',
      },
      {
        type: 'table',
        caption: 'Guia prático de RIR (Repetições em Reserva) por tipo de exercício',
        headers: ['Zona de esforço', 'O que acontece na barra / máquina', 'Onde aplicar'],
        rows: [
          ['RIR 0 (Falha técnica)', 'Você tenta subir mantendo postura e amplitude padronizadas, mas o peso trava no ponto crítico', 'Máquinas estáveis (Hack, Leg Press, Remada apoiada, Voador), cabos e isoladores'],
          ['RIR 1 (1 rep limpa sobrando)', 'A última repetição sobe bem mais lenta que a anterior; a próxima provavelmente travaria ou sujaria a técnica', 'Compostos livres pesados (Agachamento, RDL/Stiff, Supino livre, Remada curvada)'],
          ['RIR 2', 'Queda clara de velocidade nas últimas 2 reps, mas ainda há controle firme para mais duas', 'Semanas iniciais de um novo bloco ou exercícios com alta carga axial na lombar'],
          ['RIR 3–4+ (Submáximo)', 'Velocidade quase constante do início ao fim; desconforto baixo ou apenas queimação leve', 'Apenas em séries de aquecimento ou semana de Deload — não conte como série válida'],
        ],
      },
      { type: 'heading', title: '4. Falha técnica vs. falha mecânica vs. "falha por ego"' },
      {
        type: 'list',
        items: [
          'Falha técnica (padrão ouro): a série termina quando não é mais possível completar outra repetição respeitando a mesma amplitude, estabilidade e tempo excêntrico das repetições anteriores.',
          'Parciais alongadas pós-falha (uso pontual): após atingir a falha na amplitude completa em exercícios estáveis (ex.: elevação lateral no cabo, mesa flexora, puxada), realizar 2–3 meias repetições controladas na porção alongada pode estender a tensão sem roubar postura.',
          'Falha por ego (evitar): jogar a lombar na rosca direta, quicar a barra no peito ou tirar o quadril do banco no Leg Press — isso aumenta drasticamente o risco articular e destrói a confiabilidade do seu logbook.',
        ],
      },
      {
        type: 'callout',
        variant: 'tip',
        title: 'Teste rápido de calibração de intensidade',
        text: 'Escolha uma máquina segura (como Cadeira Extensora ou Voador) na última série do exercício e filme as 4 últimas repetições. Se a última repetição tiver praticamente a mesma velocidade da primeira, você ainda está parando longe demais da zona estimulante.',
      },
    ],
    references: [
      {
        label: 'The Mechanisms of Muscle Hypertrophy and Their Application to Resistance Training',
        author: 'Brad J. Schoenfeld (Journal of Strength and Conditioning Research)',
        note: 'Base fisiológica da tensão mecânica, dano muscular e estresse metabólico.',
      },
      {
        label: 'Hypertrophy: Muscle Fiber Growth Caused by Mechanical Tension',
        author: 'Chris Beardsley (Strength & Conditioning Research)',
        url: 'https://www.patreon.com/SandCResearch',
        note: 'Modelo de recrutamento de unidades motoras de alto limiar e repetições estimulantes.',
      },
      {
        label: 'Training Principles — Intensity vs. Volume',
        author: 'TrainedByJP',
        url: 'https://www.trainedbyjp.com',
        note: 'Aplicação prática de séries válidas em alta intensidade com padronização técnica.',
      },
    ],
  },
  {
    id: 'art-volume-e-frequencia',
    slug: 'volume-enxuto-e-alta-frequencia',
    title: 'Volume enxuto, sinergias musculares e frequência 2×/semana: o ponto ótimo sem extremismos',
    subtitle:
      'Por que fugir tanto do junk volume (20+ séries) quanto do ultra-minimalismo extremo, como contabilizar sinergias (1.0× + 0.5×) e como escalar volume por camadas.',
    category: 'divisoes',
    readingMinutes: 10,
    tags: ['Baixo volume', 'Sinergias', 'Alta frequência', 'Camadas de volume'],
    featured: true,
    keyTakeaways: [
      'A curva estímulo × volume apresenta retornos fortemente decrescentes dentro da mesma sessão: a 1ª e a 2ª série de um exercício entregam muito mais retorno do que a 5ª ou 6ª.',
      'Ignorar sinergias distorce completamente o volume semanal: empurradas já trabalham tríceps e deltoide anterior; puxadas e remadas já trabalham bíceps e deltoide posterior.',
      'Tenha bom senso: nem 2 séries semanais totais (minimalismo extremo), nem 22 séries "fofas". Para a maioria, a zona produtiva fica entre 6 e 12 séries válidas/semana (Total Fracionado) divididas em 2×/semana.',
      'Use o conceito de Camadas de Volume: comece no mínimo efetivo que gera progressão no logbook e só acrescente séries em grupamentos específicos quando a recuperação estiver sobrando.',
    ],
    blocks: [
      { type: 'heading', title: '1. O problema do junk volume e a ilusão de fazer "mais"' },
      {
        type: 'paragraph',
        text: 'Quando um treino empilha 14 a 20 séries para o mesmo grupamento em uma única sessão (clássico treino 1×/semana), a fadiga central e local reduz progressivamente o recrutamento das unidades motoras de alto limiar já a partir da 6ª a 8ª série. Você continua suando e sentindo queimação, mas as séries finais passam a gerar cada vez menos hipertrofia e cada vez mais inflamação e desgaste articular — é o chamado junk volume (volume lixo).',
      },
      {
        type: 'chart',
        chartId: 'volume-fatigue-curve',
        title: 'Curva de retornos decrescentes: estímulo hipertrófico × fadiga acumulada',
        subtitle:
          'Entre 6 e 12 séries válidas/semana bem executadas (divididas em 2 sessões), a razão estímulo-fadiga atinge o melhor equilíbrio.',
      },
      { type: 'heading', title: '2. Por que frequência 2×/semana multiplica a qualidade do volume' },
      {
        type: 'paragraph',
        text: 'Meta-análises mostram que, quando o volume semanal é igualado, a frequência funciona principalmente como uma ferramenta para elevar a qualidade média de cada série. Em vez de fazer 8 séries de dorsais na segunda-feira (chegando destruído nas últimas 4), você faz 4 séries pesadas na segunda e 4 séries frescas na quinta. Além de manter cargas mais altas em todas as séries, você gera dois picos semanais de síntese proteica (que permanece elevada por ~24–48h após o estímulo).',
      },
      {
        type: 'chart',
        chartId: 'frequency-mps',
        title: 'Janelas de estímulo semanal: 1×/semana vs. 2×/semana com volume distribuído',
        subtitle:
          'Dividir o volume semanal em duas sessões gera dois estímulos limpos com recuperação plena entre eles (48–72h).',
      },
      { type: 'heading', title: '3. Sinergias musculares: por que contar só séries diretas engana' },
      {
        type: 'paragraph',
        text: 'Um erro muito comum ao montar treinos é somar apenas exercícios isolados de braços ou ombros e esquecer o trabalho indireto dos compostos. Em um Upper/Lower com 8 séries semanais de supinos e desenvolvimentos, o deltoide anterior e o tríceps já recebem uma carga mecânica expressiva. Contabilizar o músculo primário como 1.0× série e os sinergistas reais como 0.5× série (Total Fracionado) revela imediatamente onde há excesso oculto ou déficit real.',
      },
      {
        type: 'table',
        caption: 'Mapa prático de sinergias (como os compostos contribuem no volume semanal)',
        headers: ['Padrão / Exercício principal', 'Primário (1.0×)', 'Sinergistas relevantes (0.5×)', 'Impacto prático na montagem'],
        rows: [
          ['Supinos (reto, inclinado, máquina)', 'Peito', 'Tríceps · Deltoide Anterior', 'Raramente exige mais de 2–4 séries diretas de deltoide anterior na semana'],
          ['Puxadas verticais e Remadas', 'Dorsais / Upper Back', 'Bíceps · Antebraço · Deltoide Posterior', 'Com 10–12 séries de costas, 4–6 séries diretas de bíceps já somam 9–12s totais'],
          ['Desenvolvimentos (ombros)', 'Deltoide Anterior', 'Tríceps · Deltoide Lateral', 'Atenção à recuperação de ombros/cotovelos junto a supinos inclinados'],
          ['Agachamento, Hack e Leg Press', 'Quadríceps', 'Glúteos · Adutores', 'Reduz a necessidade de excesso de exercícios redundantes para glúteos'],
          ['RDL / Stiff / Terra', 'Posterior de Coxa', 'Glúteos · Lombar / Eretores', 'Alto custo axial na lombar — gerencie junto com remadas sem apoio'],
        ],
      },
      {
        type: 'callout',
        variant: 'warning',
        title: 'Bom senso contra os dois extremos',
        text: 'Programas ultra-minimalistas (2 a 4 séries totais por músculo na semana) funcionam muito bem como fase de reset ou para atletas extremamente fortes com alto estresse articular, mas podem subestimular certos grupamentos (como deltoide lateral, panturrilha ou braços) em praticantes intermediários. No outro extremo, 18–24 séries semanais quase sempre escondem intensidade baixa. Trabalhe com bom senso: comece entre 6 e 10 séries válidas/semana (Total Fracionado) e ajuste individualmente pela resposta do logbook.',
      },
      { type: 'heading', title: '4. Zonas de volume: MEV, MAV e MRV simplificados' },
      {
        type: 'table',
        caption: 'Referência prática de volume semanal (séries válidas a 0–1 RIR em Total Fracionado)',
        headers: ['Zona', 'Faixa semanal', 'O que significa', 'Como usar na prática'],
        rows: [
          ['Manutenção (MV)', '3 a 5 séries', 'Preserva massa muscular já construída', 'Grupamentos dominantes ou semanas de viagem/agenda crítica'],
          ['Mínimo Efetivo (MEV)', '6 a 8 séries', 'Menor volume que gera hipertrofia consistente', 'Ponto de partida ideal na Camada 1 — Base de um novo bloco'],
          ['Máximo Adaptativo (MAV)', '8 a 14 séries', 'Faixa mais produtiva de crescimento', 'Alcançada progressivamente via Camadas 2 e 3 conforme recuperação'],
          ['Acima do Recuperável (MRV)', '15+ séries intensas', 'Fadiga supera capacidade de reparo', 'Queda de carga no logbook e dores articulares — hora de reduzir ou fazer deload'],
        ],
      },
      {
        type: 'callout',
        variant: 'app',
        title: 'Na prática dentro do Meu Espaço',
        text: 'Alterne no topo do módulo de Treinos entre "Fracionado (1.0 + 0.5)" e "Só direto (1.0)" para enxergar tanto o trabalho direto quanto as sinergias. Comece sua ficha na Camada 1 dentro da zona verde e só adicione +1 ou +2 séries pontuais em uma Camada 2 quando perceber recuperação sobrando.',
      },
    ],
    references: [
      {
        label: 'Dose-response relationship between weekly resistance training volume and muscle mass',
        author: 'Brad J. Schoenfeld, Dan Ogborn & James W. Krieger (Journal of Sports Sciences)',
        note: 'Meta-análise sobre volume semanal e relação dose-resposta em hipertrofia.',
      },
      {
        label: 'How many times per week should a muscle be trained to maximize muscle hypertrophy?',
        author: 'Brad J. Schoenfeld, Jozo Grgic & James W. Krieger',
        note: 'Análise de frequência semanal e distribuição de volume com qualidade de série.',
      },
      {
        label: 'Volume Landmarks (MV, MEV, MAV, MRV)',
        author: 'Renaissance Periodization / Literatura de Periodização',
        note: 'Conceito prático de progressão gradual de volume dentro da capacidade recuperável.',
      },
    ],
  },
  {
    id: 'art-logbook-progressao',
    slug: 'logbook-e-sobrecarga-progressiva',
    title: 'Logbook e sobrecarga progressiva: 4 métodos para evoluir o ano inteiro',
    subtitle:
      'Como registrar cada treino com precisão, escolher entre dupla progressão, progressão dinâmica e micro-cargas, e saber exatamente o que fazer diante de um platô.',
    category: 'principios',
    readingMinutes: 9,
    tags: ['Logbook', 'Sobrecarga progressiva', 'Dupla progressão', 'Platô'],
    keyTakeaways: [
      'Sobrecarga progressiva não é "forçar peso a qualquer custo": é a comprovação objetiva de que o músculo se adaptou ao estímulo anterior e está pronto para um degrau acima.',
      'Sem logbook, a percepção engana: lembrar vagamente "acho que fiz com 30 kg" impede progressões pequenas que somam saltos enormes ao longo de 12 meses.',
      'Domine quatro ferramentas complementares: Dupla Progressão, Progressão Dinâmica (por série), Micro-cargas (0,5–1,25 kg) e Progressão de Técnica/Densidade.',
      'Estagnação isolada em 1 exercício pede substituição mecânica equivalente (like-for-like); estagnação generalizada em 3+ exercícios pede Deload ou revisão de sono/dieta.',
    ],
    blocks: [
      { type: 'heading', title: '1. Por que o logbook é o melhor indicador de hipertrofia' },
      {
        type: 'paragraph',
        text: 'Músculo cresce devagar demais para ser avaliado no espelho semana a semana. Porém, quando você mantém a mesma execução, amplitude e cadência, conseguir realizar mais repetições com a mesma carga — ou mover mais peso na mesma faixa de repetições — ao longo de meses é a evidência mais confiável de que houve adaptação estrutural real.',
      },
      {
        type: 'paragraph',
        text: 'Além da carga e das repetições, um bom logbook anota contexto: horas de sono, nível de estresse, refeição pré-treino e sensação articular. Isso evita conclusões precipitadas quando um único dia rende menos após uma noite mal dormida.',
      },
      {
        type: 'chart',
        chartId: 'double-progression',
        title: 'Dupla progressão na prática (faixa alvo: 6–9 repetições)',
        subtitle:
          'A carga só sobe quando você domina o topo da faixa (9 reps limpas); no treino seguinte, o peso aumenta ~2,5–5% e as reps reiniciam perto de 6.',
      },
      { type: 'heading', title: '2. Os 4 modelos mais eficientes de progressão' },
      {
        type: 'table',
        caption: 'Qual modelo de progressão usar em cada exercício',
        headers: ['Método', 'Como funciona', 'Melhor aplicação'],
        rows: [
          ['Dupla Progressão', 'Mantém a carga em todas as séries até bater o topo da faixa (ex.: 2×9 em 6–9); então sobe 2,5–5%', 'Exercícios com 2–3 séries retas (Work-sets) em máquinas ou halteres'],
          ['Progressão Dinâmica (por série)', 'Cada série progride de forma independente (ideal para Top Set 5–7 + Back-off 8–10)', 'Compostos pesados em Top Set + Back-off: se a Top Set bateu 7 reps, só ela sobe carga'],
          ['Micro-cargas', 'Aumentos mínimos de 0,5 a 1,25 kg (anilhas fracionadas ou caneleira no pino da máquina)', 'Isoladores (elevação lateral, rosca, tríceps) onde pular 2 kg por halter é salto grande demais'],
          ['Progressão de Qualidade / Densidade', 'Mesma carga e reps, porém com pausa no alongamento, excêntrica mais limpa ou técnica (ex.: Rest-Pause)', 'Quando o equipamento da academia zera a pilha de placas ou há desconforto com cargas maiores'],
        ],
      },
      { type: 'heading', title: '3. Exemplo real de 6 semanas no logbook (Top Set + Back-off)' },
      {
        type: 'table',
        caption: 'Supino Inclinado no Smith — Meta: 1× Top Set (5–7 reps) + 1× Back-off (8–10 reps)',
        headers: ['Semana', 'Top Set (5–7)', 'Back-off (8–10)', 'Decisão para a próxima semana'],
        rows: [
          ['Sem 1', '80 kg × 5', '70 kg × 8', 'Manter cargas e buscar +1 rep em ambas'],
          ['Sem 2', '80 kg × 6', '70 kg × 9', 'Evolução limpa — manter cargas'],
          ['Sem 3', '80 kg × 7 (topo!)', '70 kg × 9', 'Subir Top Set para 82,5 kg; manter Back-off em 70 kg'],
          ['Sem 4', '82,5 kg × 5', '70 kg × 10 (topo!)', 'Manter Top Set; subir Back-off para 72,5 kg'],
          ['Sem 5', '82,5 kg × 6', '72,5 kg × 8', 'Ambos os patamares subiram com execução idêntica'],
          ['Sem 6', '82,5 kg × 7', '72,5 kg × 9', 'Nova subida de Top Set para 85 kg na semana 7'],
        ],
      },
      { type: 'heading', title: '4. Árvore de decisão quando o progresso trava' },
      {
        type: 'list',
        ordered: true,
        items: [
          'Travou por apenas 1 sessão? Não mude nada — cheque sono, hidratação e alimentação das 24h anteriores e repita na semana seguinte.',
          'Travou no mesmo exercício por 2 a 3 semanas seguidas, enquanto os outros continuam subindo? Substitua-o por um exercício equivalente mecânico (like-for-like: ex. Supino Inclinado Smith → Máquina Convergente Inclinada) e progrida nele por meses antes de voltar ao anterior.',
          'Travou ou regrediu em 3 ou mais exercícios ao mesmo tempo? Sinal clássico de fadiga sistêmica acumulada — programe 1 semana de Deload mantendo os exercícios.',
        ],
      },
      {
        type: 'callout',
        variant: 'warning',
        title: 'Cuidado com a progressão falsa',
        text: 'Se na semana 1 você desceu a barra até o peito em 3 segundos e fez 7 reps, e na semana 2 você quicou a barra em 1 segundo para fazer 8 reps, você não progrediu — apenas reduziu a dificuldade mecânica do exercício. A forma de execução precisa ser uma constante.',
      },
    ],
    references: [
      {
        label: 'Double Progression & Dynamic Double Progression Models',
        author: 'Eric Helms, Andy Morgan & Andrea Valdez (The Muscle and Strength Pyramid)',
        note: 'Sistematização de modelos de sobrecarga progressiva para hipertrofia.',
      },
      {
        label: 'Log Book Progression & Like-for-Like Rotation',
        author: 'TrainedByJP / DC Training Principles',
        url: 'https://www.trainedbyjp.com',
        note: 'Disciplina de registro de sessões e critério objetivo de troca de exercícios estagnados.',
      },
    ],
  },
];
