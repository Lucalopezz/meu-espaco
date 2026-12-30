import { ONBOARDING_TOUR_ARTICLE_SLUG } from '@meu-espaco/shared';
import type { KnowledgeArticle } from './types';

export const APP_TUTORIALS_ARTICLES: KnowledgeArticle[] = [
  {
    id: 'art-tour-sistema-meu-espaco',
    slug: ONBOARDING_TOUR_ARTICLE_SLUG,
    title: 'Bem-vindo ao Meu Espaço: tour completo pelo sistema',
    subtitle:
      'Entenda como os módulos de Calendário, Treinos, Dieta (TACO), Perfil & Peso e Biblioteca & Teoria se conectam no seu ambiente self-hosted e siga o passo a passo inicial.',
    category: 'tutoriais',
    readingMinutes: 6,
    tags: ['Tour', 'Boas-vindas', 'Primeiros passos', 'Self-hosted', 'Guia inicial'],
    featured: true,
    keyTakeaways: [
      'Tudo roda 100% local no seu servidor com SQLite e sincronização em tempo real entre abas e dispositivos.',
      'Você pode explorar planos de treino, camadas de volume e dietas livremente: nada altera seu plano vigente até você clicar no botão verde Marcar como ativo.',
      'Comece configurando seu Perfil corporal (Mifflin-St Jeor), depois ajuste seu Treino, sua Dieta e conecte ambos na aba Semana do Calendário.',
      'Sempre que quiser revisar estes tutoriais ou os guias técnicos, abra Perfil → Biblioteca & Teoria no canto superior direito.',
    ],
    blocks: [
      { type: 'heading', title: 'Os 5 pilares integrados do Meu Espaço' },
      {
        type: 'paragraph',
        text: 'O Meu Espaço foi desenhado para centralizar sua rotina diária, seu planejamento de treino, sua alimentação e o acompanhamento corporal em um só lugar — sem assinaturas, sem nuvem obrigatória e pronto para uso tanto no computador quanto no celular.',
      },
      {
        type: 'example_cards',
        title: 'Mapa rápido dos módulos',
        cards: [
          {
            badge: '1 · Calendário',
            title: 'Rotinas, blocos e semana integrada',
            subtitle: 'Templates de dia + banco de tarefas',
            bullets: [
              'Monte templates como Dia de Treino, Cardio ou Fim de Semana e arraste para a semana.',
              'Compare rotinas lado a lado e imprima a grade em A4 paisagem.',
              'Veja treino do dia e refeições da dieta unificados no Resumo do dia.',
            ],
          },
          {
            badge: '2 · Treinos',
            title: 'Divisões, sinergias e Camadas de Volume',
            subtitle: 'Catálogo offline com 138 exercícios',
            bullets: [
              'Organize fichas em pastas e combine 9 tipos de série (Work-set, Top Set, Back-off, Rest-Pause...).',
              'Acompanhe o volume semanal em Total Fracionado (1.0× + 0.5×) ou Só Direto (1.0×).',
              'Evolua o mesociclo com Camadas de Volume (± séries) sem duplicar a ficha.',
            ],
          },
          {
            badge: '3 · Dieta',
            title: 'Refeições, equivalentes e Tabela TACO',
            subtitle: 'Busca instantânea offline (FTS5)',
            bullets: [
              'Pesquise alimentos da Tabela TACO 4ª Ed. sem precisar de acentos e crie receitas/marmitas.',
              'Cadastre opções equivalentes na mesma refeição para variar o cardápio sem somar calorias duplicadas.',
              'Registre cada ajuste na Timeline de progressões e use a calculadora de Conversões.',
            ],
          },
          {
            badge: '4 · Perfil & Peso',
            title: 'Mifflin-St Jeor e média móvel de 7 dias',
            subtitle: 'Fonte única da verdade para metas',
            bullets: [
              'Calcule TMB e GET (TDEE) com recomendações guiadas de Cutting, Manutenção ou Lean Bulk.',
              'Registre o peso diário em jejum, importe histórico em lote e acompanhe a tendência limpa de 7 dias.',
              'Sincronize automaticamente o peso corporal com as metas em g/kg da aba Dieta.',
            ],
          },
          {
            badge: '5 · Biblioteca & Teoria',
            title: 'Guias práticos e base científica',
            subtitle: 'Sempre acessível pelo menu Perfil',
            bullets: [
              'Consulte artigos ilustrados sobre tensão mecânica, divisões, deload, macros e nutrient timing.',
              'Use a aba Guias do App para tutoriais passo a passo com capturas de tela.',
              'Busque qualquer termo instantaneamente sem precisar de acentos.',
            ],
          },
        ],
      },
      { type: 'heading', title: 'Ordem recomendada para configurar em 10 minutos' },
      {
        type: 'list',
        ordered: true,
        items: [
          'Abra Perfil → Gasto energético e metas (canto superior direito): preencha sexo, idade, altura, peso e rotina de atividade para definir seu TDEE e aplicar as metas iniciais na Dieta.',
          'Abra Perfil → Monitoramento de peso: registre sua pesagem inicial (ou importe suas anotações antigas) para inaugurar sua curva de média móvel de 7 dias.',
          'Vá na aba Treinos: escolha ou adapte uma ficha, ajuste os exercícios e distribua as sessões nos dias da semana. Quando estiver pronta, clique em Marcar como ativo e depois em Sincronizar.',
          'Vá na aba Dieta: revise o template inicial ou crie sua dieta usando a busca offline da Tabela TACO e opções equivalentes por refeição. Clique em Marcar como ativo na dieta vigente.',
          'Vá na aba Calendário → Semana: arraste seus templates de dia para Segunda a Domingo e clique em Resumo do dia para conferir horários, treino e refeições juntos.',
        ],
      },
      {
        type: 'image',
        src: '/guides/01-calendario-semana.png',
        alt: 'Visão semanal do Calendário integrando rotina, treino e dieta no Meu Espaço',
        caption:
          'Calendário → Semana: o ponto de encontro entre seus blocos de horário, a sessão de treino do dia e o resumo calórico da dieta.',
      },
      { type: 'heading', title: 'Boas práticas para aproveitar melhor o app' },
      {
        type: 'callout',
        variant: 'app',
        title: 'Pré-visualização segura: explore sem medo',
        text: 'Tanto em Treinos quanto em Dieta, clicar em outra ficha, camada de volume ou etapa da timeline abre apenas uma pré-visualização. O plano que alimenta sua semana só muda quando você confirma no botão verde Marcar como ativo.',
      },
      {
        type: 'callout',
        variant: 'tip',
        title: 'Consulte seus dados com IA quando quiser',
        text: 'No topo direito, o botão IA permite copiar um resumo estruturado em Markdown do seu treino, dieta, peso e rotina (ou expor endpoints somente-leitura protegidos por AI_READ_TOKEN) para analisar ajustes com Gemini ou ChatGPT.',
      },
      {
        type: 'callout',
        variant: 'quote',
        title: 'Quer aprofundar agora?',
        text: 'Logo abaixo deste artigo você pode avançar para os dois tutoriais ilustrados detalhados: o guia prático de TDEE, peso e dieta, e o guia de sinergias musculares, camadas de volume e calendário.',
      },
    ],
    references: [
      {
        label: 'Documentação e arquitetura do Meu Espaço',
        author: 'Guias integrados da plataforma',
        note: 'Aplicação self-hosted com SQLite local, backup automático e sessão autenticada de longa duração.',
      },
    ],
  },
  {
    id: 'art-tutorial-tdee-peso-dieta',
    slug: 'tutorial-tdee-peso-e-dieta-no-app',
    title: 'Tutorial prático: como calcular TDEE, definir déficit/superávit e montar sua dieta no Meu Espaço',
    subtitle:
      'Passo a passo ilustrado com telas do aplicativo para configurar Mifflin-St Jeor, usar a média móvel de 7 dias do peso e montar refeições com equivalentes na Tabela TACO.',
    category: 'tutoriais',
    readingMinutes: 8,
    tags: ['Tutorial', 'TDEE', 'Mifflin-St Jeor', 'Dieta TACO', 'Peso'],
    featured: true,
    keyTakeaways: [
      'O Perfil (Mifflin-St Jeor) é a fonte única da verdade: ao salvar seus dados e aplicar a sugestão de objetivo, as metas de calorias e g/kg da aba Dieta se atualizam automaticamente.',
      'Use o Monitoramento de peso para acompanhar a Média de 7 dias antes de ajustar sua dieta — cada nova pesagem também pode sincronizar automaticamente seu peso corporal.',
      'Na aba Dieta, use opções equivalentes dentro da mesma refeição para variar o cardápio sem somar calorias duplicadas, e registre cada corte/aporte na Timeline de progressões.',
    ],
    blocks: [
      { type: 'heading', title: 'Passo 1 — Calcule seu GET (TDEE) e defina seu objetivo no Perfil' },
      {
        type: 'paragraph',
        text: 'No canto superior direito do aplicativo, clique em Perfil → Gasto energético e metas. Preencha sexo biológico, idade, altura e peso atual para o sistema calcular automaticamente sua Taxa Metabólica Basal (TMB) pela fórmula de Mifflin-St Jeor.',
      },
      {
        type: 'list',
        ordered: true,
        items: [
          'Informe seus treinos/semana, cardios/semana e média de passos diários para receber uma recomendação automática de Fator de Atividade (ou clique direto em um dos 5 cartões: Sedentário até Extremamente ativo).',
          'Confira seu GET / TDEE (calorias de manutenção) na base do modal.',
          'Escolha a fase desejada (Cutting leve, Cutting moderado, Manutenção ou Bulking limpo) e marque a opção de aplicar a sugestão às metas nutricionais antes de salvar.',
        ],
      },
      {
        type: 'image',
        src: '/guides/05-perfil-mifflin-st-jeor.png',
        alt: 'Tela de Perfil corporal e gasto energético (Mifflin-St Jeor) no Meu Espaço',
        caption:
          'Perfil → Gasto energético e metas: seletor guiado de atividade, cálculo em tempo real de TMB/GET e sugestões prontas de calorias e macros.',
      },
      { type: 'heading', title: 'Passo 2 — Acompanhe sua tendência real no Monitoramento de peso' },
      {
        type: 'paragraph',
        text: 'Nenhuma calculadora de TDEE acerta 100% de primeira porque cada metabolismo e nível de NEAT variam. Por isso, registre seu peso em jejum em Perfil → Monitoramento de peso (você também pode importar anotações antigas em lote no formato DD/MM - peso - observação).',
      },
      {
        type: 'list',
        items: [
          'Observe o cartão "Média 7 dias" e "Tendência sem.": são esses dois números que confirmam se seu déficit ou Lean Bulking está no ritmo certo.',
          'Use o campo de observação para anotar dias fora do padrão (ex.: jantar fora, pouco sono, creatina) — esses dias aparecem destacados com ponto laranja no gráfico.',
          'Mantenha marcada a opção "Atualizar peso do Perfil e Dieta" para que suas metas por kg (g/kg) fiquem sempre sincronizadas.',
        ],
      },
      {
        type: 'image',
        src: '/guides/04-peso-evolucao.png',
        alt: 'Modal de Monitoramento de peso com gráfico de evolução e média móvel de 7 dias',
        caption:
          'Monitoramento de peso: tendência semanal limpa via média móvel de 7 dias, sem cair na armadilha de flutuações de um único dia.',
      },
      { type: 'heading', title: 'Passo 3 — Monte sua dieta com Tabela TACO, equivalentes e Timeline' },
      {
        type: 'paragraph',
        text: 'Agora abra a aba Dieta. Organize suas estratégias em pastas na barra lateral esquerda (ex.: "Cutting", "Manutenção", "Lean Bulk") e crie seu template clicando em + Novo.',
      },
      {
        type: 'list',
        ordered: true,
        items: [
          'Adicione suas refeições com horário sugerido (ex.: Café da manhã 07:30, Almoço 12:30, Pré-treino 16:30, Jantar 20:30) para aparecerem organizadas na Visão Unificada do Dia.',
          'Em cada refeição, clique em + Item e pesquise na Tabela TACO offline sem precisar de acentos (ex.: "feijao carioca", "arroz tipo 1", "frango peito") ou use Receitas/Marmitas compostas.',
          'Clique em + Equivalente dentro de uma refeição (ex.: Café da manhã ou Almoço) para cadastrar uma segunda opção substitutiva — o app permite simular a troca com um clique sem somar duplicado nas calorias diárias.',
          'Quando chegar a hora de ajustar -150 kcal no cutting ou +200 kcal no lean bulk, clique em Nova progressão em vez de sobrescrever tudo: assim você cria etapas na Timeline (Fase 1, Fase 2...) e pode pré-visualizar ou restaurar qualquer etapa anterior com segurança.',
          'Só muda a dieta vigente quando você clicar no botão verde Marcar como ativo — você pode navegar e inspecionar outras dietas sem alterar seu plano atual.',
        ],
      },
      {
        type: 'image',
        src: '/guides/03-dieta-refeicoes-equivalentes.png',
        alt: 'Módulo de Dieta mostrando pastas, etapas de progressão, resumo de macros e refeições equivalentes',
        caption:
          'Aba Dieta: pastas laterais, etapas de progressão com delta calórico, resumo de macros vs. meta em g/kg e abas de opções equivalentes por refeição.',
      },
      {
        type: 'callout',
        variant: 'tip',
        title: 'Dica extra: Conversões automáticas na palma da mão',
        text: 'Na sub-aba Conversões (topo do módulo de Dieta), digite a quantidade de qualquer alimento da sua refeição (ex.: 160g de arroz cozido) para ver na hora a gramagem equivalente de batata doce, batata inglesa, macarrão, mandioca ou pão — perfeito para o dia a dia.',
      },
    ],
    references: [
      {
        label: 'Fórmula de Mifflin-St Jeor & Tabela TACO 4ª Ed. (NEPA/UNICAMP)',
        author: 'Base integrada do Meu Espaço',
        note: 'Cálculos executados 100% offline sobre SQLite FTS5 local.',
      },
    ],
  },
  {
    id: 'art-tutorial-treinos-sinergias-calendario',
    slug: 'tutorial-treinos-sinergias-camadas-e-calendario',
    title: 'Tutorial prático: dominando sinergias, Camadas de Volume, técnicas de série e o Calendário semanal',
    subtitle:
      'Como estruturar seu plano de treino, interpretar Total Fracionado vs. Só Direto, evoluir o mesociclo com Camadas de Volume e conectar tudo à sua semana.',
    category: 'tutoriais',
    readingMinutes: 8,
    tags: ['Tutorial', 'Sinergias', 'Camadas de volume', 'Calendário', 'Tipos de série'],
    keyTakeaways: [
      'Você pode explorar, comparar e simular planos ou camadas diferentes livremente — o plano vigente só muda ao clicar no botão verde Marcar como ativo.',
      'Use o seletor Fracionado (1.0 + 0.5) para enxergar o volume real somando sinergistas e ajuste as metas de cada músculo clicando em Metas.',
      'As Camadas de Volume permitem adicionar séries (+N), remover séries (-N), trocar a técnica de um exercício (ex.: Work-set → Rest-Pause) ou adicionar exercícios novos sem duplicar a ficha.',
      'Sincronize seu treino ativo e sua dieta na aba Semana do Calendário para ter horários, treino e refeições unificados no mesmo painel.',
    ],
    blocks: [
      { type: 'heading', title: 'Passo 1 — Organize suas fichas em pastas e monte as sessões' },
      {
        type: 'paragraph',
        text: 'No módulo Treinos, utilize a árvore lateral à esquerda para organizar seus planos em pastas (por exemplo: "Hipertrofia" e "Manutenção & Deload"). Você pode arrastar planos entre pastas ou usar o seletor rápido no cabeçalho. Clicar em qualquer ficha abre apenas uma pré-visualização segura — seu plano vigente só é alterado ao clicar no botão verde Marcar como ativo.',
      },
      {
        type: 'list',
        ordered: true,
        items: [
          'Crie ou edite as sessões da divisão (ex.: Upper A, Lower A, Upper B, Lower B) e selecione os exercícios no catálogo offline (138 itens com busca e filtro por grupamento).',
          'Todo exercício entra por padrão como Work-set (1.0×). Clique em "+ Tipo" dentro do modal da sessão para combinar blocos — por exemplo, 1× Top Set (5–7) + 2× Back-off (8–10) ou 1× Work-set + 1× Rest-Pause (2.0×).',
          'Distribua cada sessão nos dias da semana (Seg a Dom) na grade "Distribuição semanal" para recalcular automaticamente o volume semanal.',
        ],
      },
      { type: 'heading', title: 'Passo 2 — Leia o painel de Volume Semanal e as sinergias' },
      {
        type: 'paragraph',
        text: 'À direita das sessões, o painel "Volume semanal por músculo" exibe todos os 16 grupamentos com barras coloridas frente às suas faixas-alvo (Abaixo / Ideal / Acima).',
      },
      {
        type: 'list',
        items: [
          'Fracionado (1.0 + 0.5): soma 100% das séries diretas + 50% (editável por exercício) dos movimentos em que aquele músculo atua como sinergista — visão recomendada para evitar excesso oculto em tríceps, bíceps e ombros.',
          'Só direto (1.0): mostra exclusivamente exercícios onde aquele músculo é o primário.',
          'Botão Metas (topo direito): personalize livremente o mínimo e o máximo de séries semanais de cada grupamento conforme seu nível e suas prioridades.',
        ],
      },
      {
        type: 'image',
        src: '/guides/02-treinos-planos-volume.png',
        alt: 'Módulo de Treinos com pastas, camadas de volume, técnicas de série e volume semanal por músculo',
        caption:
          'Aba Treinos: organização em pastas, Camadas de Volume com deltas por músculo (+1 / +0.5), cartões com Top Set/Back-off e painel de volume Fracionado vs. Só direto.',
      },
      { type: 'heading', title: 'Passo 3 — Escale seu mesociclo com Camadas de Volume' },
      {
        type: 'paragraph',
        text: 'Em vez de duplicar seu plano inteiro toda vez que quiser aumentar ou ajustar o volume no meio de um mesociclo, clique em + Nova camada na barra "Camadas de volume desta rotina":',
      },
      {
        type: 'list',
        items: [
          'Você pode somar séries (+1, +2) ou remover séries (-1) de exercícios já existentes na sessão.',
          'Também pode trocar o bloco de séries diretamente na camada (ex.: transformar 2× Work-set em 1× Work-set + 1× Rest-Pause) ou inserir um exercício novo na posição exata da sessão.',
          'Ao clicar entre Camada 1, Camada 2 e Camada 3, o painel de volume à direita mostra os deltas em tempo real sem alterar sua camada ativa até você confirmar em Marcar como ativo.',
        ],
      },
      { type: 'heading', title: 'Passo 4 — Conecte treino, dieta e rotina na aba Calendário' },
      {
        type: 'paragraph',
        text: 'Por fim, clique em Sincronizar no cabeçalho do seu plano ativo (ou abra diretamente a aba Calendário → Semana). Cada dia de Segunda a Domingo passa a exibir o template de horários, o selo da sessão de treino daquele dia (ex.: Upper A, Lower A) e as calorias da dieta vinculada.',
      },
      {
        type: 'list',
        items: [
          'Arraste templates da barra lateral (Dia de Treino, Dia de Cardio, Fim de Semana) sobre qualquer dia da semana ou clique na barra superior para aplicar em Hoje.',
          'Clique em "Resumo do dia" em qualquer coluna para abrir a Visão Unificada do Dia com sua grade de horários, a ficha de treino completa do dia e todas as refeições organizadas por horário.',
          'Use a sub-aba Comparar para colocar múltiplos templates de dia lado a lado e verificar quantas horas ocupadas e livres cada rotina entrega.',
        ],
      },
      {
        type: 'image',
        src: '/guides/01-calendario-semana.png',
        alt: 'Calendário semanal integrado com blocos de rotina, sessão de treino e dieta vinculada',
        caption:
          'Aba Calendário → Semana: visão integrada de horários, templates arrastáveis, badges do treino do dia e resumo calórico da dieta.',
      },
    ],
    references: [
      {
        label: 'Cálculo de volume fracionado e camadas cumulativas',
        author: 'Arquitetura de domínio do Meu Espaço',
        note: 'Equivalência ponderada por bloco de série (1.0× / 1.5× / 2.0×) + sinergias configuráveis por exercício.',
      },
    ],
  },
  {
    id: 'art-tutorial-checkins-fotos',
    slug: 'tutorial-checkins-fotos-criptografadas',
    title: 'Tutorial prático: check-ins físicos com fotos criptografadas e vínculo ao peso',
    subtitle:
      'Como padronizar suas fotos de frente e costas, cruzar automaticamente cada check-in com o peso do dia, usar o comparador lado a lado e configurar armazenamento local seguro.',
    category: 'tutoriais',
    readingMinutes: 6,
    tags: ['Tutorial', 'Check-in', 'Fotos', 'Criptografia', 'Evolução corporal', 'Privacidade'],
    keyTakeaways: [
      'Cada foto enviada fica vinculada à data do check-in (AAAA-MM-DD), conectando-se automaticamente ao peso daquele dia e à média móvel de 7 dias.',
      'Os check-ins são opcionais: fazer 1 check-in a cada 1, 2 ou 4 semanas (em jejum, mesma luz e distância) entrega uma leitura muito mais honesta do que a balança sozinha.',
      'As imagens são comprimidas no navegador (removendo metadados EXIF/GPS), criptografadas em repouso no disco com AES-256-GCM (.enc) e servidas apenas para sua sessão autenticada.',
      'Por padrão, o backup automático em nuvem não sobe as fotos (BACKUP_INCLUDE_MEDIA=false) para preservar seu espaço no Google Drive — você decide se e onde armazenar.',
    ],
    blocks: [
      { type: 'heading', title: 'Por que combinar fotos periódicas com a média de peso' },
      {
        type: 'paragraph',
        text: 'Em fases de recomposição corporal, Lean Bulking ou Cutting, a balança sozinha oscila por retenção hídrica e glicogênio. Registrar 1 ou 2 fotos padronizadas (frente e costas) no mesmo dia em que você registra o peso permite enxergar mudanças reais de composição corporal com muito mais precisão.',
      },
      { type: 'heading', title: 'Como padronizar suas poses de Frente e Costas' },
      {
        type: 'list',
        ordered: true,
        items: [
          'Tire as fotos sempre pela manhã em jejum, logo após ir ao banheiro — nas mesmas condições em que registra seu peso diário.',
          'Use o mesmo local, iluminação fixa (evitando luz dura direta de um só lado) e a mesma distância da câmera apoiada na altura do tronco.',
          'Mantenha postura neutra e relaxada: braços levemente afastados do corpo, pés paralelos na largura dos ombros e olhar reto para frente.',
          'Faça ao menos duas fotos por check-in: Frente e Costas (opcionalmente adicione uma Lateral se quiser acompanhar profundidade de tronco e abdômen).',
        ],
      },
      {
        type: 'image',
        src: '/guides/06-checkin-exemplo-frente.jpg',
        alt: 'Modelo ilustrativo de postura neutra de frente para check-in físico',
        caption:
          'Referência de pose de Frente: postura neutra, câmera na altura do peito, braços relaxados ligeiramente afastados e enquadramento consistente.',
      },
      {
        type: 'image',
        src: '/guides/07-checkin-exemplo-costas.jpg',
        alt: 'Modelo ilustrativo de postura neutra de costas para check-in físico',
        caption:
          'Referência de pose de Costas: mesma distância, iluminação e enquadramento para permitir comparação limpa de dorsais, ombros e cintura.',
      },
      { type: 'heading', title: 'Passo a passo dentro do Meu Espaço' },
      {
        type: 'list',
        ordered: true,
        items: [
          'Abra Perfil → Evolução & Check-ins no canto superior direito (ou use o atalho direto dentro do Monitoramento de peso).',
          'Clique em + Novo check-in, escolha a data da foto (padrão: hoje) e, se ainda não tiver registrado a pesagem do dia, você pode informar o peso ali mesmo.',
          'Selecione as fotos de Frente e/ou Costas (e opcionalmente Lateral) e adicione uma observação curta (ex.: "Semana 4 do cutting", "Pós-deload").',
          'Assim que existir mais de uma data registrada, clique em Comparar datas para colocar duas fotos lado a lado com o cálculo automático de dias decorridos e variação de peso.',
        ],
      },
      { type: 'heading', title: 'Como funciona a segurança e o armazenamento local' },
      {
        type: 'callout',
        variant: 'app',
        title: 'Criptografia AES-256-GCM em repouso + zero pasta pública',
        text: 'Antes do envio, o navegador re-codifica a imagem removendo metadados EXIF (como modelo do celular e localização GPS). No servidor, cada foto é criptografada com AES-256-GCM e gravada em disco apenas como arquivo .enc ilegível (permissão 0600). As imagens nunca ficam em pasta estática pública — só são descriptografadas em memória quando você acessa logado.',
      },
      {
        type: 'table',
        caption: 'Variáveis de ambiente opcionais para personalizar armazenamento e backup (.env)',
        headers: ['Variável', 'Padrão', 'Função'],
        rows: [
          [
            'MEDIA_HOST_DIR',
            './data/media/checkins',
            'Pasta no servidor onde os arquivos .enc ficam salvos (você pode apontar para um SSD ou pasta isolada).',
          ],
          [
            'MEDIA_ENCRYPTION_KEY',
            'Gerada automaticamente',
            'Chave forte usada na criptografia AES-256-GCM. Definir no .env mantém a chave separada da pasta de mídia.',
          ],
          [
            'BACKUP_INCLUDE_MEDIA',
            'false',
            'Mantém as fotos fora do backup do Google Drive por padrão para não consumir espaço; defina true se quiser sincronizar os .enc.',
          ],
        ],
      },
      {
        type: 'callout',
        variant: 'warning',
        title: 'Guarde sua MEDIA_ENCRYPTION_KEY se defini-la manualmente',
        text: 'Se você configurar uma MEDIA_ENCRYPTION_KEY própria no seu .env, salve uma cópia em um gerenciador de senhas: sem a mesma chave, arquivos .enc criptografados não podem ser descriptografados no futuro.',
      },
    ],
    references: [
      {
        label: 'AES-256-GCM autenticado via node:crypto',
        author: 'Arquitetura de privacidade local do Meu Espaço',
        note: 'Criptografia simétrica autenticada em repouso com IV aleatório de 96 bits por arquivo e entrega exclusiva sob sessão autenticada.',
      },
    ],
  },
];
