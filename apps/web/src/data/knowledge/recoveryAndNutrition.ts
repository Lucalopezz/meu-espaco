import type { KnowledgeArticle } from './types';

export const RECOVERY_AND_NUTRITION_ARTICLES: KnowledgeArticle[] = [
  {
    id: 'art-fases-cutting-lean-bulk-maingaining',
    slug: 'fases-cutting-lean-bulking-maingaining',
    title: 'Cutting, Lean Bulking e Maingaining: como escolher a fase certa sem ganhar gordura à toa',
    subtitle:
      'Por que o Lean Bulking responsivo vence o "dirty bulk", quando o Maingaining funciona de verdade e como conduzir um Cutting preservando força e massa magra.',
    category: 'nutricao',
    readingMinutes: 11,
    tags: ['Lean Bulking', 'Maingaining', 'Cutting', 'Composição corporal'],
    featured: true,
    keyTakeaways: [
      'A taxa biológica de síntese de tecido muscular em praticantes naturais é lenta: jogar +800 ou +1.000 kcal de uma vez não acelera o ganho de músculo — apenas acelera o acúmulo de gordura.',
      'No Lean Bulking responsivo, comece com +150 a +250 kcal acima da manutenção, observe a média semanal de peso e o logbook por 2–3 semanas e só aumente a comida quando o corpo pedir.',
      'Maingaining (ganhar músculo próximo à manutenção calórica) funciona muito bem para iniciantes, retornos de pausa ou percentuais de gordura moderados, mas tem retorno menor em avançados já secos.',
      'No Cutting, mantenha a intensidade no treino alta, suba a proteína (2,0–2,4 g/kg) e mire uma perda sustentável de 0,5% a 0,8% do peso corporal por semana.',
    ],
    blocks: [
      { type: 'heading', title: '1. O erro clássico do "bulking sujo" vs. Lean Bulking responsivo' },
      {
        type: 'paragraph',
        text: 'Um dos maiores equívocos na musculação é acreditar que basta "comer tudo o que vê pela frente" para construir músculo rápido. A síntese de massa magra tem um teto biológico estreito: um praticante natural intermediário raramente constrói mais do que 0,25 a 0,5 kg de tecido muscular líquido por mês. Quando se aplica um superávit exagerado (+700 a +1.000 kcal/dia), a maior parte do excedente vira tecido adiposo, piora a sensibilidade à insulina, reduz a disposição e obriga você a passar meses em um cutting difícil depois.',
      },
      {
        type: 'paragraph',
        text: 'A abordagem inteligente é o Lean Bulking responsivo: em vez de despejar calorias desde a semana 1, você inicia com um superávit modesto (+150 a +250 kcal sobre o GET real) e monitora dois indicadores objetivos: a média móvel de 7 dias do peso corporal e a evolução das cargas no logbook. Enquanto a força estiver subindo e o peso avançar suavemente (~0,25% a 0,5% do peso por semana, ou ~0,8 a 1,2 kg/mês), você não precisa mexer na comida. Só quando a média semanal estagnar por 2 a 3 semanas seguidas é que se adiciona um novo degrau pequeno (+150 a +200 kcal, preferencialmente em carboidratos).',
      },
      {
        type: 'callout',
        variant: 'tip',
        title: 'Regra de ouro do Lean Bulking',
        text: 'Coma conforme o seu corpo responde, não conforme um número arbitrário de internet. Se você subiu +200 kcal, o peso está subindo ~0,25 kg/semana e as cargas estão batendo recordes, fique exatamente aí até o corpo estabilizar de novo.',
      },
      { type: 'heading', title: '2. Maingaining (ganhos em manutenção): o que é e quando vale a pena' },
      {
        type: 'paragraph',
        text: 'O conceito de Maingaining (ou recomposição em manutenção) consiste em treinar com alta sobrecarga progressiva mantendo as calorias na faixa de manutenção (ou um micro-superávit imperceptível de ~50–100 kcal), utilizando parte das reservas energéticas do próprio corpo para sustentar a síntese muscular enquanto o percentual de gordura permanece estável ou cai levemente.',
      },
      {
        type: 'list',
        items: [
          'Quando o Maingaining funciona muito bem: primeiros 1–2 anos de treino consistente, retorno após meses parado (memória muscular), ou praticantes com BF moderado (aprox. 14–19% em homens / 22–28% em mulheres) que querem melhorar o físico sem passar por ciclos de engordar e secar.',
          'Quando o Maingaining encontra limite: em praticantes intermediários/avançados já com percentual de gordura baixo (<11–12% homens / <20% mulheres), a sinalização hormonal e a energia disponível na manutenção limitam o teto de hipertrofia — nesses casos, um Lean Bulking longo (6 a 12 meses) com superávit pequeno gera resultados claramente superiores.',
          'Como saber se está funcionando: seu peso médio fica praticamente estável por meses, sua cintura mantém ou reduz medidas, e suas cargas no logbook continuam subindo consistentemente.',
        ],
      },
      { type: 'heading', title: '3. Cutting sustentável: perder gordura sem perder o que você construiu' },
      {
        type: 'paragraph',
        text: 'O objetivo do Cutting não é ver o número da balança despencar o mais rápido possível, mas reduzir gordura corporal preservando 100% da força e do volume muscular. Déficits agressivos demais (>25–30%) aumentam catabolismo, derrubam o NEAT (você se mexe menos sem perceber), prejudicam o sono e geram compulsões no fim de semana.',
      },
      {
        type: 'list',
        items: [
          'Déficit inicial inteligente: comece com -300 a -450 kcal/dia (~15–20% abaixo do GET) mirando perda de 0,5% a 0,8% do peso corporal por semana (ex.: 0,4 a 0,6 kg/sem para alguém de 78 kg).',
          'Treino no cutting: NUNCA troque carga pesada por "séries leves de 20 reps para definir". O que sinaliza ao corpo que ele precisa manter o músculo é a tensão mecânica pesada. Se a recuperação cair no fim do cutting, reduza 20–30% do volume (séries), mas lute para manter as cargas.',
          'Pausas estratégicas (Diet Breaks): após 8 a 12 semanas de déficit contínuo, passar 7 a 14 dias em manutenção (subindo principalmente carboidratos) restaura glicogênio, melhora sono/humor e facilita continuar perdendo gordura com adesão alta.',
        ],
      },
      {
        type: 'chart',
        chartId: 'macros-by-phase',
        title: 'Distribuição prática de macronutrientes por fase (referência em g/kg)',
        subtitle:
          'A proteína permanece firme em todas as fases (subindo um pouco no cutting); o carboidrato é a principal alavanca para subir ou descer calorias.',
      },
      { type: 'heading', title: '4. Tabela comparativa: qual fase escolher agora?' },
      {
        type: 'table',
        caption: 'Diretrizes práticas para decidir e conduzir cada estratégia nutricional',
        headers: ['Parâmetro', 'Cutting', 'Maingaining', 'Lean Bulking'],
        rows: [
          ['Balanço calórico', '-300 a -500 kcal (-15% a -20%)', 'Manutenção (±50–100 kcal)', '+150 a +300 kcal (+6% a +12%)'],
          ['Ritmo de peso (média 7d)', '-0,5% a -0,8% / semana', 'Estável (~0 kg/mês)', '+0,25% a +0,5% / semana (~0,8–1,2 kg/mês)'],
          ['Proteína alvo', '2,0 a 2,4 g/kg', '1,8 a 2,2 g/kg', '1,8 a 2,2 g/kg'],
          ['Gorduras alvo', '0,6 a 0,8 g/kg', '0,7 a 0,9 g/kg', '0,7 a 1,0 g/kg'],
          ['Carboidratos', 'Restante (foco peri-treino)', 'Moderado–alto (3,5–4,5 g/kg)', 'Alto (4,5–6,0+ g/kg conforme gasto)'],
          ['Duração típica', '8 a 16 semanas', 'Contínuo (meses)', '6 a 12 meses com ajustes graduais'],
          ['Sinal para encerrar', 'Atingiu BF alvo ou fadiga crônica alta', 'Logbook estagnado com BF baixo', 'Cintura subindo rápido demais ou BF > ~17–18% (H) / ~27% (M)'],
        ],
      },
    ],
    references: [
      {
        label: 'Evidence-based recommendations for natural bodybuilding contest preparation & off-season',
        author: 'Eric R. Helms, Alan A. Aragon & Peter J. Fitschen (JISSN)',
        note: 'Diretrizes de taxa semanal de ganho/perda de peso e preservação de massa magra.',
      },
      {
        label: 'Body Recomposition: Can Trained Individuals Build Muscle and Lose Fat at the Same Time?',
        author: 'Christopher Barakat et al. (Strength and Conditioning Journal)',
        note: 'Revisão científica sobre recomposição corporal e ganhos em manutenção.',
      },
      {
        label: 'Gradual Caloric Adjustments (±200 kcal) & Weekly Weight Averages',
        author: 'Literatura de Nutrição Esportiva Aplicada',
        note: 'Ajustes lentos baseados na média semanal de peso para minimizar ganho de gordura.',
      },
    ],
  },
  {
    id: 'art-fundamentos-dieta',
    slug: 'fundamentos-dieta-macros-aderencia',
    title: 'Como montar sua dieta do zero: cálculo de TDEE, macros e 3 cardápios completos (Tabela TACO)',
    subtitle:
      'Passo a passo numérico da fórmula Mifflin-St Jeor até o prato, com 3 modelos completos de cardápio (Cutting, Manutenção e Lean Bulk) e guia de substituições.',
    category: 'nutricao',
    readingMinutes: 11,
    tags: ['TDEE', 'Mifflin-St Jeor', 'Cardápios', 'Tabela TACO', 'Substituições'],
    featured: true,
    keyTakeaways: [
      'A hierarquia nutricional evita perda de tempo: 1º Balanço calórico, 2º Proteína e macros, 3º Micronutrientes/fibras/água, 4º Nutrient Timing e 5º Suplementos.',
      'A fórmula de Mifflin-St Jeor estima seu ponto de partida (TMB × fator de atividade), mas o acompanhamento real da média móvel de 7 dias do peso é quem confirma seu GET verdadeiro.',
      'Ter 2 opções equivalentes nas refeições-chave (ex.: café da manhã e almoço) multiplica a aderência sem bagunçar as calorias do dia.',
      'Hidratação (35–45 ml/kg) e ingestão regular de fibras (25–35 g/dia) impactam diretamente digestão, saciedade e performance no treino.',
    ],
    blocks: [
      { type: 'heading', title: '1. Cálculo completo na prática (exemplo de 78 kg)' },
      {
        type: 'paragraph',
        text: 'Considere um praticante fictício de 26 anos, sexo masculino, 178 cm de altura e 78 kg, que treina musculação 4×/semana, faz 3 cardios leves e média de 8.500 passos/dia (fator de atividade moderado = 1,55):',
      },
      {
        type: 'list',
        ordered: true,
        items: [
          'Taxa Metabólica Basal (Mifflin-St Jeor): (10 × 78) + (6,25 × 178) - (5 × 26) + 5 = 780 + 1.112,5 - 130 + 5 = 1.768 kcal.',
          'Gasto Energético Total estimado (GET / TDEE): 1.768 × 1,55 = ~2.740 kcal/dia (esta é a estimativa de Manutenção).',
          'Definição do objetivo: para Cutting moderado (-450 kcal) → ~2.290 kcal; para Maingaining → ~2.740 kcal; para Lean Bulking (+250 kcal) → ~2.990 kcal.',
          'Divisão dos macros no Cutting (2.290 kcal): Proteína 2,2 g/kg = 172 g (688 kcal); Gordura 0,7 g/kg = 55 g (495 kcal); Carboidratos = (2.290 - 688 - 495) ÷ 4 = ~277 g.',
        ],
      },
      { type: 'heading', title: '2. Três modelos completos de dieta com alimentos da Tabela TACO' },
      {
        type: 'paragraph',
        text: 'Os cardápios abaixo mostram como a mesma base simples de alimentos acessíveis (arroz, feijão, frango, ovos, pão, aveia, banana, iogurte, batata, azeite) se adapta facilmente a qualquer fase apenas ajustando porções de carboidratos e gorduras:',
      },
      {
        type: 'example_cards',
        title: 'Cardápios de referência (quantidades de alimentos prontos/cozidos)',
        cards: [
          {
            badge: 'Cutting · ~2.250 kcal',
            title: '1. Cutting Moderado (~180g P · 245g C · 55g G)',
            subtitle: 'Alta saciedade, boa proteína e carboidratos concentrados ao redor do treino',
            bullets: [
              'Café da manhã (07:30): 3 ovos mexidos sem óleo (150g) + 2 fatias pão de forma (50g) + 1 banana prata (100g) · [Equivalente: 45g aveia + 35g whey + 110g banana].',
              'Almoço (12:30): 160g arroz cozido + 100g feijão carioca cozido + 165g peito de frango grelhado + salada verde + 8g azeite · [Equivalente: 250g batata doce + 175g frango + 8g azeite].',
              'Pré-treino (16:30): 170g iogurte natural desnatado + 35g aveia em flocos + 100g banana.',
              'Jantar / Pós-treino (20:00): 170g arroz cozido + 170g frango (ou patinho) + legumes + 6g azeite.',
              'Ceia (22:00): 170g iogurte natural + 30g whey + 20g aveia ou fruta leve.',
            ],
          },
          {
            badge: 'Manutenção · ~2.720 kcal',
            title: '2. Manutenção / Maingaining (~175g P · 340g C · 70g G)',
            subtitle: 'Energia sobrando para treinar pesado com peso estável na média semanal',
            bullets: [
              'Café da manhã: 3 ovos mexidos (150g) + 3 fatias pão de forma (75g) + 1 banana (100g) + 15g queijo minas ou requeijão.',
              'Almoço: 240g arroz cozido + 120g feijão cozido + 160g frango ou patinho + salada + 10g azeite.',
              'Pré-treino: 50g aveia + 30g whey + 120g banana + 15g mel.',
              'Jantar / Pós-treino: 240g arroz cozido (ou 380g batata inglesa) + 160g carne magra/frango + 8g azeite.',
              'Ceia: 170g iogurte natural + 25g whey + 15g pasta de amendoim ou castanhas + fruta.',
            ],
          },
          {
            badge: 'Lean Bulking · ~3.050 kcal',
            title: '3. Lean Bulking Limpo (~178g P · 415g C · 75g G)',
            subtitle: 'Mais carboidratos de fácil digestão para subir calorias sem empanturrar',
            bullets: [
              'Café da manhã: 3 ovos (150g) + 3 fatias pão (75g) + 20g doce de leite/geleia + 120g banana.',
              'Almoço: 280g arroz branco cozido + 120g feijão + 160g frango/patinho + 10g azeite.',
              'Pré-treino: 60g aveia ou creme de arroz + 30g whey + 130g banana + 20g mel.',
              'Jantar / Pós-treino: 300g arroz branco (ou 260g macarrão cozido) + 160g proteína magra + 10g azeite.',
              'Ceia: 200g iogurte natural + 30g whey + 30g granola/aveia + 15g pasta de amendoim.',
            ],
          },
          {
            badge: 'Substituições rápidas',
            title: '4. Equivalências práticas no dia a dia',
            subtitle: 'Troque sem precisar recalcular toda a dieta manualmente',
            bullets: [
              'Carboidratos (~28g carbo): 100g arroz cozido ≈ 140g batata inglesa cozida ≈ 150g batata doce cozida ≈ 90g macarrão cozido ≈ 55g pão de forma ≈ 45g aveia.',
              'Proteínas (~30g proteína): 100g peito de frango grelhado ≈ 95g patinho grelhado ≈ 125g tilápia grelhada ≈ 38g whey concentrado.',
              'Gorduras (~10g gordura): 10g azeite ≈ 15g castanha-do-pará/amendoim ≈ 20g pasta de amendoim ≈ 65g abacate.',
              'Água e sódio: mire 35–45 ml de água por kg corporal/dia (ex.: 3,0–3,5 L para 78 kg) e salgue normalmente as refeições (evite cortar sal no treino intenso).',
            ],
          },
        ],
      },
      {
        type: 'callout',
        variant: 'warning',
        title: 'Nunca ajuste a dieta por causa de uma única pesagem',
        text: 'Uma noite mal dormida, um jantar mais salgado ou um treino pesado de pernas podem oscilar seu peso em +0,8 a +1,5 kg de água no dia seguinte. Compare sempre a média dos últimos 7 dias contra a média dos 7 dias anteriores antes de alterar calorias.',
      },
    ],
    references: [
      {
        label: 'A new predictive equation for resting energy expenditure in healthy individuals',
        author: 'M. D. Mifflin & S. T. St Jeor (American Journal of Clinical Nutrition)',
        note: 'Equação de referência validada para estimativa da Taxa Metabólica Basal.',
      },
      {
        label: 'Tabela Brasileira de Composição de Alimentos (TACO — 4ª Edição)',
        author: 'NEPA / UNICAMP',
        note: 'Base oficial embarcada offline no Meu Espaço (597 alimentos).',
      },
      {
        label: 'The Muscle and Strength Pyramid — Nutrition',
        author: 'Eric Helms, Andy Morgan & Andrea Valdez',
        note: 'Hierarquia de prioridades nutricionais e aderência de longo prazo.',
      },
    ],
  },
  {
    id: 'art-nutrient-timing',
    slug: 'nutrient-timing-pre-intra-pos',
    title: 'Nutrient Timing na prática: distribuição proteica, pré, intra, pós-treino e dia OFF',
    subtitle:
      'Como organizar o horário e a composição de cada refeição ao redor do treino para ter energia do 1º ao último exercício, digestão leve e recuperação acelerada.',
    category: 'nutricao',
    readingMinutes: 10,
    tags: ['Nutrient Timing', 'Pré-treino', 'Intra-treino', 'Pós-treino', 'Carb Cycling'],
    keyTakeaways: [
      'Timing nunca substitui o total diário de calorias e macros, mas é o melhor otimizador de performance quando sua dieta base já está consistente.',
      'Espaçar 4 a 5 refeições proteicas a cada 3–5 horas (0,35–0,5 g/kg de proteína por refeição) atinge o limiar de leucina repetidas vezes ao longo do dia.',
      'A refeição pré-treino deve adaptar-se ao tempo disponível: quanto mais perto do treino, menos gordura/fibra e carboidratos de digestão mais rápida.',
      'Em divisões de alta frequência (2×/semana), repor carboidratos no pós-treino acelera a ressíntese de glicogênio para o treino seguinte.',
    ],
    blocks: [
      { type: 'heading', title: '1. Onde o Nutrient Timing realmente faz diferença' },
      {
        type: 'paragraph',
        text: 'Se você come a quantidade certa de calorias e proteínas no dia, já garantiu ~80% do resultado nutricional. Os outros 10–20% — que separam treinar arrastado de treinar batendo recordes no logbook — vêm da distribuição inteligente dos nutrientes ao redor da janela de treino. Quem treina pesado com baixo volume precisa de glicogênio cheio, glicemia estável e estômago confortável para render 100% nas poucas séries válidas da sessão.',
      },
      {
        type: 'chart',
        chartId: 'nutrient-timing-curve',
        title: 'Curva de alocação de carboidratos e gorduras em um dia de treino',
        subtitle:
          'Concentre 40–60% dos carboidratos do dia entre o pré e o pós-treino; deixe a maior parte das gorduras nas refeições distantes da sessão.',
      },
      { type: 'heading', title: '2. Distribuição de proteínas e limiar de leucina' },
      {
        type: 'paragraph',
        text: 'Para disparar ao máximo a síntese proteica muscular em uma refeição, o corpo precisa de aproximadamente 2,5 a 3 g do aminoácido leucina — o que normalmente equivale a 25–40 g de proteína de alto valor biológico (carnes, ovos, laticínios, whey ou combinações vegetais bem ajustadas). Em vez de comer 15 g no café e 100 g no jantar, distribuir sua meta em 4 ou 5 refeições equilibradas a cada 3–5 horas (incluindo uma fonte proteica na ceia antes de dormir) maximiza o balanço proteico diário.',
      },
      { type: 'heading', title: '3. Guia do Pré-treino conforme o tempo disponível' },
      {
        type: 'table',
        caption: 'O que comer antes de treinar dependendo de quanto tempo você tem até a sessão',
        headers: ['Janela até o treino', 'Estratégia digestiva', 'Sugestão prática de alimentos', 'O que evitar'],
        rows: [
          ['2h a 3h antes', 'Refeição sólida completa, baixa–moderada em gordura', 'Arroz ou batata + frango/patinho + pouca salada + pitada de sal', 'Frituras, excesso de óleo ou feijoada pesada'],
          ['60 a 90 min antes', 'Carboidrato de fácil digestão + proteína magra + pouca fibra/gordura', 'Pão de forma + ovos/whey + banana · ou iogurte desnatado + aveia fina + fruta', 'Grandes porções de oleaginosas, abacate ou vegetais muito fibrosos'],
          ['30 a 45 min antes (treino cedo)', 'Carboidrato rápido + proteína líquida/leve + hidratação + sódio', 'Banana + mel ou doce de leite + whey com água (ou creme de arroz leve) + 500 ml água', 'Gorduras e refeições volumosas que ainda estarão no estômago no treino'],
        ],
      },
      { type: 'heading', title: '4. Intra-treino: quando usar (e quando é dinheiro jogado fora)' },
      {
        type: 'paragraph',
        text: 'Se você fez uma boa refeição pré-treino 1–2 horas antes e seu treino dura 50–65 minutos, água (com uma pitada de sal se suar muito) já é suficiente. O intra-treino com carboidratos entra como ferramenta estratégica apenas em cenários específicos:',
      },
      {
        type: 'list',
        items: [
          'Treinos longos (> 75–90 minutos) ou sessões muito desgastantes de pernas/costas em alto calor.',
          'Cutting avançado com carboidratos baixos no resto do dia (jogar 20–35 g de carbo rápido durante a sessão ajuda a segurar a força até o último exercício).',
          'Treino logo ao acordar sem tempo para uma refeição sólida adequada antes.',
          'Fórmula simples e barata: 25 a 40 g de maltodextrina/dextrose (ou suco de uva/laranja diluído) + 600–800 ml de água + ~1 g de sal de cozinha.',
        ],
      },
      { type: 'heading', title: '5. Pós-treino e estratégia para Dias de Descanso (OFF)' },
      {
        type: 'paragraph',
        text: 'A "janela anabólica de 30 minutos" é um mito — você não perde o treino se demorar 1 ou 2 horas para comer, especialmente se fez pré-treino. Ainda assim, fazer uma refeição rica em proteína e carboidrato (e moderada/baixa em gordura) até 1–2 horas após treinar acelera a reposição de glicogênio muscular, melhora a recuperação entre sessões próximas (ex.: Upper segunda e Lower terça) e reduz a fome tardia à noite.',
      },
      {
        type: 'callout',
        variant: 'tip',
        title: 'Carb Cycling moderado no dia OFF',
        text: 'Em dias sem treino, você tem duas opções igualmente válidas: (1) manter a mesma dieta todos os dias para máxima simplicidade (o músculo segue se recuperando por 24–48h), ou (2) criar um template "Dia de Descanso" reduzindo ~15–20% dos carboidratos (tirando o pré/intra) e subindo um pouco vegetais/gorduras boas para aumentar saciedade.',
      },
    ],
    references: [
      {
        label: 'International Society of Sports Nutrition Position Stand: Nutrient Timing',
        author: 'Chad M. Kerksick et al. (Journal of the International Society of Sports Nutrition)',
        note: 'Consenso científico sobre distribuição proteica, pré, intra e pós-treino.',
      },
      {
        label: 'How much protein can the body use in a single meal for muscle-building?',
        author: 'Brad J. Schoenfeld & Alan A. Aragon (JISSN)',
        note: 'Distribuição prática de 0,4–0,55 g/kg/refeição ao longo de 4 refeições diárias.',
      },
      {
        label: 'Crononutrição aplicada e distribuição peri-treino',
        author: 'Hypertrophy Academy / Nutrição Esportiva Baseada em Evidências',
        note: 'Aplicação pragmática de carboidratos ao redor do treino e aderência diária.',
      },
    ],
  },
  {
    id: 'art-recuperacao-deload',
    slug: 'recuperacao-fadiga-e-deload',
    title: 'Recuperação, fadiga do SNC, cardio inteligente e como executar um Deload de verdade',
    subtitle:
      'Entenda por que sua vida fora da academia dita quanto volume você tolera, reconheça os sinais objetivos de fadiga e saiba exatamente como fazer e sair de um Deload.',
    category: 'recuperacao',
    readingMinutes: 9,
    tags: ['Deload', 'Recuperação', 'Sono', 'Cardio', 'NEAT'],
    keyTakeaways: [
      'O corpo não separa estresse do treino do estresse da vida real: sono curto, trabalho desgastante e déficit calórico reduzem diretamente seu Volume Máximo Recuperável (MRV).',
      'Deload não é "perder uma semana": é o mecanismo que dissipa a fadiga acumulada para revelar o ganho real de força e hipertrofia (supercompensação).',
      'A melhor base de cardio para hipertrofia é manter 8.000 a 10.000 passos diários (NEAT) e usar sessões estruturadas em Zona 2 separadas do treino de força.',
      'Ao voltar do Deload, não tente quebrar todos os recordes já no Dia 1 — use a 1ª semana para retomar o ritmo e avance forte a partir da 2ª semana.',
    ],
    blocks: [
      { type: 'heading', title: '1. Fadiga local vs. fadiga central vs. estresse da rotina' },
      {
        type: 'paragraph',
        text: 'Quando falamos em recuperação, existem três camadas distintas que precisam acompanhar o ritmo do seu treino: (1) recuperação muscular local (glicogênio e reparo de fibras, normalmente 48–72h), (2) recuperação de tendões e articulações (muito mais lenta que a do músculo, podendo acumular micro-inflamações ao longo de semanas) e (3) fadiga do Sistema Nervoso Central (SNC), que reduz o recrutamento de unidades motoras de alto limiar no corpo inteiro.',
      },
      {
        type: 'paragraph',
        text: 'Por isso duas pessoas com a mesma genética respondem de forma oposta ao mesmo programa: quem dorme 8 horas, trabalha sentado sem estresse extremo e come em manutenção tolera facilmente mais séries e frequência do que quem dorme 6 horas, passa horas no trânsito e está em déficit calórico.',
      },
      {
        type: 'chart',
        chartId: 'deload-supercompensation',
        title: 'Ciclo de mesociclo: acúmulo de fadiga, semana de Deload e supercompensação',
        subtitle:
          'A fadiga cai muito mais rápido do que a massa muscular ou a força — 1 semana estratégica destrava meses de evolução.',
      },
      { type: 'heading', title: '2. Checklist objetivo: 6 sinais de que é hora de fazer Deload' },
      {
        type: 'list',
        items: [
          'Queda ou estagnação simultânea em 3 ou mais exercícios diferentes no logbook por duas semanas seguidas.',
          'Desconfortos articulares persistentes (cotovelos, ombro anterior, joelhos ou lombar) que não desaparecem após o aquecimento.',
          'Sensação de peso exagerado já nas séries de aquecimento com cargas que normalmente parecem leves.',
          'Piora na qualidade do sono (acordar no meio da noite) ou queda incomum de motivação para treinar.',
          'Aumento do tempo de recuperação entre sessões (chegar no treino seguinte ainda dolorido e sem força).',
          'Você completou 8 a 14 semanas consecutivas treinando próximo à falha sem nenhuma semana de alívio.',
        ],
      },
      { type: 'heading', title: '3. Como fazer um Deload sem perder massa magra (e como voltar)' },
      {
        type: 'table',
        caption: 'Protocolos validados de Deload (duração padrão: 1 semana)',
        headers: ['Formato', 'Ajuste de volume', 'Ajuste de carga / RIR', 'Quando escolher'],
        rows: [
          ['Deload Ativo (mais usado)', 'Cortar 40% a 50% das séries (ex.: fazer 1 série por exercício)', 'Manter ~85–95% da carga, parando em RIR 2–3 (sem falha)', 'Maior parte dos casos — mantém técnica afiada e fluxo sanguíneo'],
          ['Deload de Carga Leve', 'Cortar 30% das séries', 'Reduzir cargas para ~65–70% com foco em técnica limpa (RIR 4+)', 'Quando há dor articular/tendinosa acumulada'],
          ['Semana OFF completa', 'Zero musculação por 5–7 dias', 'Manter passos diários (7–9k) e dieta em manutenção', 'Fadiga mental alta, viagens ou pós-cutting muito longo'],
        ],
      },
      { type: 'heading', title: '4. Cardio inteligente: saúde, definição e zero interferência' },
      {
        type: 'list',
        items: [
          'Base invisível (NEAT): caminhar 8.000 a 10.000 passos/dia queima 250–400 kcal extras sem gerar dano muscular nem interferir na recuperação de pernas.',
          'Cardio estruturado (Zona 2): esteira inclinada, bicicleta ergométrica ou elíptico em ritmo onde você ainda consegue conversar (60–70% FC máx), 2 a 4×/semana por 20–35 minutos.',
          'Timing do cardio: idealmente separado por 4–6+ horas do treino de força (ex.: manhã vs. tarde) ou nos dias OFF. Se só puder fazer junto, faça sempre DEPOIS da musculação e evite corrida de alto impacto antes de dias de Lower.',
          'Alavanca no Cutting: prefira subir 1.500–2.000 passos/dia ou +15 min de cardio leve antes de cortar calorias abaixo de um nível confortável.',
        ],
      },
    ],
    references: [
      {
        label: 'Fatigue Management & Deloading in Resistance Training',
        author: 'Eric Helms, Andy Morgan & Andrea Valdez (The Muscle and Strength Pyramid)',
        note: 'Critérios objetivos de deload ativo, passivo e prevenção de fadiga crônica.',
      },
      {
        label: 'Concurrent Training Interference Effect (Strength & Endurance)',
        author: 'Wilson et al. / Schumann et al. (Sports Medicine)',
        note: 'Como escolher modalidade (baixo impacto), intensidade e timing do cardio sem prejudicar a hipertrofia.',
      },
    ],
  },
];
