export default {
  n: 5,
  titulo: 'Granulometria e classificação',
  sub: 'Dar nome ao solo',
  abertura: {
    fundo: '#2563eb',
    cor: '#ffffff',
    fundoImagem: '#1d4fc4',
    selo: ['#ffc83d', '#14213d'],
    botao: ['#ffc83d', '#14213d'],
    titulo: 'Mil vezes menor',
    texto: 'Pela NBR 6502, a areia grossa vai até 2 mm, e a argila fica abaixo de 0,002 mm. Se um grão de areia grossa crescesse até 2 metros, a altura de uma porta, a partícula de argila teria 2 milímetros.',
    fonte: 'Fonte: ABNT NBR 6502.',
    espaco: {
      id: '05-abertura',
      tipo: 'imagem',
      prop: '4 / 3',
      desc: 'um grão de areia grossa ampliado até a altura de uma porta, 2 m, com uma cota vertical e uma porta desenhada ao lado para comparar. Perto do pé da porta, um ponto minúsculo de 2 mm destacado por um círculo amarelo, com a legenda “argila na mesma escala”.',
    },
  },
  secoes: [
    {
      id: 'por-que-classificar',
      titulo: 'Por que classificar',
      blocos: [
        'Em qualquer obra, o engenheiro precisa falar dos solos de forma curta e sem ambiguidade: no boletim de sondagem, no projeto de um aterro, na escolha de uma jazida. Classificar um solo é colocá-lo num grupo de solos que se comportam de maneira parecida, de modo que um nome de poucas letras já carregue a experiência acumulada com aquele tipo de material.',
        'Os sistemas de classificação têm três objetivos. O primeiro é servir de linguagem comum entre engenheiros. O segundo é agrupar os solos de forma sistemática conforme o comportamento, o que facilita a formulação inicial dos problemas. O terceiro é dar uma ideia inicial de propriedades como permeabilidade, compressibilidade e resistência, antes mesmo de ensaios mais demorados.',
        'Para isso, os sistemas usam dois tipos de informação que já apareceram nos tópicos anteriores: a distribuição do tamanho dos grãos, que pesa mais nos solos grossos, e os limites de consistência, que dizem mais sobre os solos finos, porque nestes o comportamento depende dos argilominerais e não só do tamanho. Este tópico apresenta três sistemas: a classificação granulométrica, o Sistema Unificado (SUCS) e o sistema rodoviário HRB, da AASHTO.',
        'A classificação é um ponto de partida. Dois solos com o mesmo símbolo podem ter comportamentos diferentes em campo, e nenhum sistema substitui os ensaios específicos de cada obra.',
        {
          figura: {
            titulo: 'Um solo, três nomes',
            espaco: {
              id: '05-01',
              tipo: 'imagem',
              prop: '16 / 7',
              desc: 'uma mesma amostra de solo do Cariri ao centro, um torrão marrom-avermelhado sobre uma etiqueta de laboratório. Saem dela três setas para três cartões: “Granulométrica: areia siltosa”, “SUCS: SM” e “HRB: A-2-4”, cada um com um ícone discreto (peneira, carta de plasticidade, pista de rodovia).',
            },
          },
        },
      ],
    },
    {
      id: 'como-se-mede-o-tamanho-dos-graos',
      titulo: 'Como se mede o tamanho dos grãos',
      blocos: [
        'A distribuição do tamanho dos grãos de um solo é a sua granulometria, e o ensaio que a mede é a análise granulométrica (NBR 7181). Como as partículas vão de pedregulhos de centímetros a argilas de micrômetros, o ensaio tem duas partes.',
        'A fração grossa é medida por **peneiramento**, também chamado de análise mecânica. Uma amostra seca é passada por uma série de peneiras empilhadas, da abertura maior para a menor, e o conjunto é sacudido num agitador. Pesa-se o que ficou retido em cada peneira, e daí se calcula a porcentagem que passou em cada abertura. As peneiras são designadas por um número, que é a quantidade de aberturas por polegada linear. As que mais aparecem na classificação são a nº 4 (4,8 mm), a nº 10 (2,0 mm), a nº 40 (0,42 mm) e a nº 200 (0,075 mm). A nº 200 é a fronteira prática entre a fração grossa e a fração fina.',
        'O que passa na nº 200 é fino demais para ser peneirado, e é medido por **sedimentação**, a análise hidráulica. O solo é misturado com água e um defloculante numa proveta, para que as partículas fiquem separadas, e a suspensão é deixada em repouso. Pela lei de Stokes, a velocidade com que uma partícula cai depende do seu diâmetro, do peso específico dos grãos e da água e da viscosidade da água: as maiores descem primeiro. Medindo a densidade da suspensão com um densímetro em tempos sucessivos, sabe-se quanto material ainda está em suspensão abaixo de cada diâmetro. A lei vale para esferas, e as placas de argila não são esferas, por isso o resultado é um diâmetro equivalente.',
        {
          figura: {
            titulo: 'A pilha de peneiras',
            espaco: {
              id: '05-02',
              tipo: 'imagem',
              prop: '16 / 9',
              desc: 'corte frontal de uma pilha de peneiras sobre um agitador elétrico, em vista levemente isométrica. Cada peneira com a tela visível e o nome ao lado (nº 4, nº 10, nº 40, nº 100, nº 200, fundo), com os grãos retidos cada vez menores e o pó no fundo. Linhas de vibração ao lado do agitador e uma régua com a abertura de cada peneira.',
            },
          },
        },
        {
          figura: {
            titulo: 'A proveta de sedimentação',
            grupo: 'Tempo',
            vistas: [
              {
                nome: 'Logo após agitar',
                legenda: 'Logo após agitar, todas as partículas estão espalhadas na suspensão, e o densímetro marca a densidade mais alta.',
                espaco: {
                  id: '05-03a',
                  tipo: 'imagem',
                  prop: '16 / 9',
                  desc: 'proveta de vidro de 1 litro com a suspensão de solo uniforme e escura e um densímetro boiando. Ao lado, uma lupa com partículas de três tamanhos (silte grosso, silte fino e argila) espalhadas. Um relógio discreto no zero.',
                },
              },
              {
                nome: 'Depois de minutos',
                legenda: 'Pela lei de Stokes, as partículas maiores descem primeiro. Em minutos, o silte grosso já está no fundo.',
                espaco: {
                  id: '05-03b',
                  tipo: 'imagem',
                  prop: '16 / 9',
                  desc: 'a mesma proveta: o silte grosso já chegou ao fundo, a parte de cima clareou um pouco e o densímetro afundou um tanto. Na lupa, só silte fino e argila. Relógio em alguns minutos.',
                },
              },
              {
                nome: 'Depois de horas',
                legenda: 'Depois de horas, só as placas de argila continuam em suspensão. A densidade em cada tempo diz quanto material é menor que cada diâmetro.',
                espaco: {
                  id: '05-03c',
                  tipo: 'imagem',
                  prop: '16 / 9',
                  desc: 'a mesma proveta: a coluna clara em cima, uma camada depositada no fundo e o densímetro mais afundado. Na lupa, só as placas de argila ainda suspensas. Relógio em algumas horas.',
                },
              },
            ],
          },
        },
      ],
    },
    {
      id: 'a-curva-granulometrica',
      titulo: 'A curva granulométrica',
      blocos: [
        'O resultado da análise é a **curva granulométrica**: no eixo horizontal, o diâmetro dos grãos em escala logarítmica; no vertical, a porcentagem de material que passa, ou seja, a porcentagem com grãos menores que aquele diâmetro. A escala logarítmica é necessária porque os diâmetros variam por milhares de vezes, e assim cada fração (pedregulho, areia, silte, argila) ocupa uma faixa legível do gráfico.',
        'A forma da curva diz como os tamanhos estão distribuídos. Um solo **bem graduado** tem grãos de todos os tamanhos em proporções parecidas, e a curva desce suavemente por várias frações: os grãos menores ocupam os vazios entre os maiores, e o solo atinge arranjos densos. Um solo de **granulação uniforme** tem quase todos os grãos do mesmo tamanho, e a curva é quase vertical. Um solo de **granulação descontínua** tem falta de uma faixa de tamanhos, e a curva mostra um patamar horizontal nessa faixa. Uniformes e descontínuos são chamados de mal graduados.',
        'Para descrever a forma com números, leem-se na curva três diâmetros: o D10, o D30 e o D60, abaixo dos quais estão 10 %, 30 % e 60 % do material. O D10 é chamado de diâmetro efetivo. O **coeficiente de uniformidade** (Cu) compara o D60 com o D10: quanto maior, mais variados os tamanhos. Abaixo de 5, o solo é muito uniforme; de 5 a 15, de uniformidade média; acima de 15, não uniforme. O **coeficiente de curvatura** (Cc) usa os três diâmetros e mostra se a curva tem barrigas ou patamares; entre 1 e 3, o solo é bem graduado.',
        'A curva também dá a **classificação granulométrica**, a mais simples de todas: o solo recebe o nome da fração dominante, seguido da fração secundária como adjetivo. Assim, uma argila com bastante areia é uma argila arenosa, e uma areia com silte é uma areia siltosa. As fronteiras das frações são as da NBR 6502, vistas no tópico 3.',
        {
          figura: {
            titulo: 'Três curvas',
            grupo: 'Curva',
            vistas: [
              {
                nome: 'Bem graduado',
                legenda: 'Bem graduado: a curva desce suave por várias frações. Os grãos menores ocupam os vazios dos maiores; o Cu é alto e o Cc fica entre 1 e 3.',
                espaco: {
                  id: '05-04a',
                  tipo: 'grafico',
                  prop: '16 / 10',
                  desc: 'Gráfico gerado no EduSolos (Calcular, Granulometria, Curva granulométrica, botão Baixar gráfico): um solo bem graduado, de pedregulho fino a silte, com Cu acima de 6 e Cc entre 1 e 3, com D10, D30 e D60 marcados.',
                },
              },
              {
                nome: 'Uniforme',
                legenda: 'Uniforme: quase todos os grãos têm o mesmo tamanho e a curva fica quase vertical. O D10 e o D60 ficam colados, e o Cu é baixo.',
                espaco: {
                  id: '05-04b',
                  tipo: 'grafico',
                  prop: '16 / 10',
                  desc: 'Gráfico gerado no EduSolos (Calcular, Granulometria, Curva granulométrica, botão Baixar gráfico): uma areia fina uniforme, com a curva quase vertical e o D10 e o D60 bem próximos.',
                },
              },
              {
                nome: 'Descontínuo',
                legenda: 'Descontínuo: falta uma faixa de tamanhos, e a curva faz um patamar na areia média e grossa. É mal graduado, mesmo com tamanhos variados.',
                espaco: {
                  id: '05-04c',
                  tipo: 'grafico',
                  prop: '16 / 10',
                  desc: 'Gráfico gerado no EduSolos (Calcular, Granulometria, Curva granulométrica, botão Baixar gráfico): um solo de graduação descontínua, com pedregulho e areia fina e quase nada de areia média e grossa, de modo que a curva faça um patamar.',
                },
              },
            ],
          },
        },
      ],
    },
    {
      id: 'sistema-unificado-sucs',
      titulo: 'Sistema Unificado (SUCS)',
      blocos: [
        'O Sistema Unificado de Classificação dos Solos foi proposto por Casagrande em 1948, para obras de aeroportos, e hoje é o mais usado em fundações e obras de terra. Ele dá a cada solo um símbolo de duas letras. A primeira diz o tipo: G para pedregulho (gravel), S para areia (sand), M para silte (do sueco mo), C para argila (clay) e O para solo orgânico. Turfas, solos muito orgânicos com fibras vegetais em decomposição, recebem o símbolo Pt. A segunda letra diz uma característica secundária: W para bem graduado (well graded), P para mal graduado (poorly graded), L para baixa compressibilidade (low) e H para alta (high).',
        'A primeira pergunta é quanto passa na peneira nº 200. Se menos de 50 % passa, o solo é grosso, e a fração grossa decide se ele é pedregulho ou areia, conforme o que predomina nela. Depois olha-se a quantidade de finos. Com menos de 5 % de finos, os finos não importam, e o que conta é a graduação: GW e SW para bem graduados, GP e SP para mal graduados, usando o Cu e o Cc. Com mais de 12 % de finos, as propriedades dos finos passam a contar: se eles se comportam como silte, o solo é GM ou SM; se contêm argila plástica, GC ou SC. Entre 5 % e 12 % de finos, o sistema pede as duas características, num símbolo duplo, como SP-SC, areia mal graduada argilosa.',
        'Se 50 % ou mais passa na nº 200, o solo é fino, e aqui a classificação não depende das porcentagens, mas dos limites de consistência, porque é a atividade da argila que comanda o comportamento. O solo será silte (M), argila (C) ou orgânico (O), e a segunda letra diz a compressibilidade, L ou H. Isso se lê na carta de plasticidade, na seção seguinte.',
        {
          figura: {
            titulo: 'O caminho até o símbolo',
            espaco: {
              id: '05-05',
              tipo: 'imagem',
              prop: '16 / 10',
              desc: 'fluxograma limpo da classificação pelo SUCS, de cima para baixo, com caixas brancas de cantos arredondados e setas: a primeira pergunta é se mais da metade passa na peneira nº 200; se sim, solo fino, que segue para a carta de plasticidade (CL, ML, CH, MH, OL, OH); se não, solo grosso, que se divide em pedregulho (G) ou areia (S) pela peneira nº 4 e depois pela quantidade de finos: poucos finos, W ou P pelo Cu e Cc; muitos finos, M ou C pela carta; faixa intermediária, símbolo duplo. Turfa (Pt) à parte.',
            },
          },
        },
      ],
    },
    {
      id: 'a-carta-de-plasticidade',
      titulo: 'A carta de plasticidade',
      blocos: [
        'A carta de plasticidade de Casagrande é um gráfico com o limite de liquidez (LL) no eixo horizontal e o índice de plasticidade (IP) no vertical. Cada solo fino vira um ponto. Duas linhas dividem a carta.',
        'A **linha A** é uma reta inclinada que começa em LL igual a 20 %. Acima dela ficam as argilas, que para um mesmo LL têm mais plasticidade; abaixo, os siltes e os solos orgânicos, que se distinguem pelo aspecto, pela cor escura e pelo cheiro. A **linha B** é a vertical em LL igual a 50 %. À esquerda dela, os solos são de baixa compressibilidade e plasticidade baixa a média (L); à direita, compressíveis e muito plásticos (H). Quanto maior o LL, mais compressível tende a ser o solo, como visto no tópico 4.',
        'Assim se chega aos símbolos CL, CH, ML, MH, OL e OH. Pontos muito perto das linhas, ou na faixa de IP entre 4 % e 7 % acima da linha A, recebem os dois símbolos, como CL-ML. A mesma carta serve para os finos de um solo grosso com mais de 12 % de finos: é ela que decide se a segunda letra é M ou C.',
        {
          figura: {
            titulo: 'Solos da região na carta',
            grupo: 'Solo',
            vistas: [
              {
                nome: 'Crato (Seminário)',
                legenda: 'Crato, bairro Seminário: LL de 23 % e IP de 6 %. O ponto cai na faixa de IP entre 4 % e 7 % acima da linha A, e o solo recebe os dois símbolos, CL-ML.',
                espaco: {
                  id: '05-06a',
                  tipo: 'grafico',
                  prop: '16 / 11',
                  desc: 'Gráfico gerado no EduSolos (Calcular, Granulometria, Carta de plasticidade, botão Baixar gráfico): o ponto do solo do Crato, bairro Seminário, com LL de 23 % e IP de 6 %.',
                },
              },
              {
                nome: 'Campo Experimental',
                legenda: 'Campo Experimental, a 1,5 m: LL de 19 % e IP de 8 %. O ponto fica acima da linha A e à esquerda da linha B: argila de baixa compressibilidade, CL.',
                espaco: {
                  id: '05-06b',
                  tipo: 'grafico',
                  prop: '16 / 11',
                  desc: 'Gráfico gerado no EduSolos (Calcular, Granulometria, Carta de plasticidade, botão Baixar gráfico): o ponto do Campo Experimental, a 1,5 m, com LL de 19 % e IP de 8 %.',
                },
              },
              {
                nome: 'Barbalha',
                legenda: 'Barbalha, área de risco alto: LL de 40 %, LP de 26 % e IP de 14 %. O ponto fica logo abaixo da linha A e à esquerda da linha B: silte de baixa compressibilidade, ML, quase na fronteira com as argilas.',
                espaco: {
                  id: '05-06c',
                  tipo: 'grafico',
                  prop: '16 / 11',
                  desc: 'Gráfico gerado no EduSolos (Calcular, Granulometria, Carta de plasticidade, botão Baixar gráfico): o ponto do solo de Barbalha, área de risco alto, com LL de 40 % e IP de 14 %.',
                },
              },
            ],
          },
        },
      ],
    },
    {
      id: 'sistema-rodoviario-hrb',
      titulo: 'Sistema rodoviário (HRB)',
      blocos: [
        'O sistema da AASHTO, conhecido como HRB (Highway Research Board), foi criado para estradas e é o mais usado em pavimentação no Brasil. Também se baseia na granulometria e nos limites de Atterberg, mas com outras fronteiras e com o olhar voltado para uma pergunta: como esse solo se comporta como subleito, a camada que recebe o pavimento?',
        'Aqui o corte entre grossos e finos é 35 % passando na nº 200. Os solos com menos que isso são materiais granulares, dos grupos A-1, A-2 e A-3. O A-1 reúne misturas bem graduadas de pedregulho e areia com poucos finos, divididas em A-1-a e A-1-b. O A-3 é a areia fina com pouquíssimos finos, sem plasticidade, como a areia de praia. O A-2 reúne os materiais granulares com mais finos, em quatro subgrupos (A-2-4 a A-2-7) conforme o LL e o IP desses finos. Os solos com mais de 35 % passando na nº 200 são silto-argilosos, dos grupos A-4 e A-5, mais siltosos, e A-6 e A-7, mais argilosos. O A-7 se divide em A-7-5 e A-7-6, conforme o IP fique abaixo ou acima de uma linha que depende do LL. Os solos orgânicos e turfas formam o grupo A-8.',
        'Os LL e IP usados no HRB são os da fração que passa na nº 40, e a tabela é lida da esquerda para a direita: o solo fica no primeiro grupo cujas condições ele atende. Por isso o A-3 aparece antes do A-2 na tabela, sem que isso queira dizer que seja melhor.',
        'Dentro de cada grupo, o **índice de grupo** (IG) refina a avaliação. É um número obtido por uma fórmula empírica, montada a partir do comportamento observado de subleitos de rodovias, que cresce com a quantidade de finos, com o LL e com o IP. Um IG igual a 0 indica um solo ótimo como fundação de pavimento; um IG de 20 indica um solo péssimo, que deve ser evitado na obra.',
        {
          figura: {
            titulo: 'Do subleito bom ao ruim',
            espaco: {
              id: '05-07',
              tipo: 'imagem',
              prop: '16 / 5',
              desc: 'régua horizontal com os grupos do HRB da esquerda para a direita (A-1-a, A-1-b, A-3, A-2-4 a A-2-7, A-4, A-5, A-6, A-7-5 e A-7-6), num degradê de bom para ruim como subleito, com os granulares em tom de areia e os silto-argilosos em tom de argila, e uma seta embaixo do índice de grupo crescendo para a direita.',
            },
          },
        },
        {
          figura: {
            titulo: 'A tabela do HRB',
            espaco: {
              id: '05-08',
              tipo: 'imagem',
              prop: '16 / 8',
              desc: 'a tabela de classificação HRB redesenhada de forma limpa, com as colunas dos grupos (A-1-a, A-1-b, A-3, A-2-4 a A-2-7, A-4, A-5, A-6, A-7-5 e A-7-6) e as linhas de passante nas peneiras nº 10, 40 e 200, LL e IP. Seta no topo com “leia da esquerda para a direita”. Colunas dos granulares em tom de areia e dos silto-argilosos em tom de argila.',
            },
          },
        },
      ],
    },
  ],
  fotos: [
    {
      nome: 'Peneiras e agitador com material retido',
      secao: 'Como se mede o tamanho dos grãos',
      espaco: { id: '05-foto1', tipo: 'foto', prop: '4 / 3' },
    },
    {
      nome: 'Proveta de sedimentação com densímetro',
      secao: 'Como se mede o tamanho dos grãos',
      espaco: { id: '05-foto2', tipo: 'foto', prop: '4 / 3' },
    },
    {
      nome: 'Boletim de sondagem com a descrição dos solos por camada',
      secao: 'Por que classificar',
      espaco: { id: '05-foto3', tipo: 'foto', prop: '4 / 3' },
    },
    {
      nome: 'Jazida de solo para aterro ou base de estrada',
      secao: 'Sistema rodoviário (HRB)',
      espaco: { id: '05-foto4', tipo: 'foto', prop: '4 / 3' },
    },
    {
      nome: 'Corte de estrada com subleito exposto',
      secao: 'Sistema rodoviário (HRB)',
      espaco: { id: '05-foto5', tipo: 'foto', prop: '4 / 3' },
    },
  ],
  teste: [
    {
      pergunta: 'Um solo tem 30 % passando na peneira nº 200 e, na fração grossa, mais areia que pedregulho. Os finos estão abaixo da linha A. Qual o símbolo no SUCS?',
      opcoes: ['SC', 'SM', 'ML'],
      certa: 1,
      explicacao: 'Com menos de 50 % passando na nº 200, o solo é grosso; a areia domina a fração grossa; com mais de 12 % de finos e finos abaixo da linha A, a segunda letra é M.',
    },
    {
      pergunta: 'Uma curva granulométrica é quase vertical, com quase todos os grãos entre 0,2 e 0,4 mm. Como é esse solo?',
      opcoes: ['Bem graduado', 'Uniforme', 'Descontínuo'],
      certa: 1,
      explicacao: 'Grãos quase do mesmo tamanho dão uma curva íngreme e um Cu baixo.',
    },
    {
      pergunta: 'Para medir os grãos menores que 0,075 mm, usa-se:',
      opcoes: ['Uma peneira mais fina que a nº 200', 'A sedimentação, pela lei de Stokes', 'O aparelho de Casagrande'],
      certa: 1,
      explicacao: 'Abaixo da nº 200 o peneiramento não funciona; mede-se a velocidade de queda das partículas numa proveta.',
    },
    {
      pergunta: 'Um solo fino tem LL de 65 % e o ponto fica acima da linha A. Qual o símbolo?',
      opcoes: ['CL', 'CH', 'MH'],
      certa: 1,
      explicacao: 'Acima da linha A é argila; LL acima de 50 % dá alta compressibilidade.',
    },
    {
      pergunta: 'No HRB, o que separa os materiais granulares dos silto-argilosos?',
      opcoes: ['50 % passando na nº 200', '35 % passando na nº 200', '12 % passando na nº 200'],
      certa: 1,
      explicacao: 'O HRB usa 35 %, e o SUCS usa 50 %. Um mesmo solo pode ser granular num sistema e fino no outro.',
    },
    {
      pergunta: 'Um solo tem IG igual a 0. O que isso indica?',
      opcoes: ['Bom comportamento como subleito', 'Que o solo não tem finos', 'Que o solo é orgânico'],
      certa: 0,
      explicacao: 'O IG cresce com os finos, o LL e o IP. Zero é o melhor valor para fundação de pavimento.',
    },
  ],
  siga: [
    { rotulo: 'Próximo tópico', topico: 'compactacao', titulo: '6. Compactação', sub: 'Apertar do jeito certo' },
    { rotulo: 'Calcular', rota: 'granulometria', titulo: 'Granulometria', sub: 'Classificação HRB com seus dados' },
    { rotulo: 'Ensaiar', rota: 'ensaiar', titulo: 'Análise granulométrica', sub: 'Peneiramento e sedimentação' },
    { rotulo: 'Tópico anterior', topico: 'consistencia', titulo: '4. Limites de consistência', sub: 'Da água ao barro' },
  ],
  referencias: [
    'ABNT. NBR 6502: Rochas e solos. Rio de Janeiro, 1995.',
    'ABNT. NBR 7181: Solo: análise granulométrica. Rio de Janeiro, 2016.',
    'Casagrande, A. Classification and identification of soils. Transactions of the ASCE, v. 113, 1948.',
    'Pinto, C. S. Curso básico de mecânica dos solos. São Paulo: Oficina de Textos, 2000.',
  ],
};
