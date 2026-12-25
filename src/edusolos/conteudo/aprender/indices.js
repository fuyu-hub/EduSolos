export default {
  n: 3,
  titulo: 'Índices físicos',
  sub: 'Grãos, água e vazios',
  abertura: {
    fundo: '#c9421a',
    cor: '#ffffff',
    fundoImagem: '#ffd9c7',
    selo: ['#ffffff', '#c9421a'],
    botao: ['#ffffff', '#c9421a'],
    numero: '150 %',
    corNumero: '#ffffff',
    unidade: 'de umidade',
    titulo: 'Pode haver mais água do que grãos',
    texto: 'Argilas orgânicas moles chegam a 150 % de umidade. Como a umidade divide a massa de água pela massa de grãos, passar de 100 % quer dizer que, num punhado desse solo, a água pesa mais que os grãos.',
    espaco: {
      id: '03-abertura',
      tipo: 'imagem',
      prop: '16 / 9',
      desc: 'duas barras horizontais lado a lado, como uma balança de comparação: a de cima, azul, maior, com “água 1,5 kg”; a de baixo, cor de grão, menor, com “grãos 1,0 kg”. Embaixo, a legenda “num punhado de argila orgânica mole”. Ou: uma balança de pratos com mais água de um lado do que grãos do outro.',
    },
  },
  secoes: [
    {
      id: 'as-tres-fases',
      titulo: 'As três fases',
      blocos: [
        'Um elemento de solo tem três fases: a sólida, formada pelas partículas minerais; a líquida, formada pela água; e a gasosa, formada pelo ar e pelo vapor d’água. Os grãos se apoiam uns nos outros e deixam entre si espaços chamados vazios, poros ou interstícios, que podem estar cheios de água, de ar ou dos dois.',
        'O comportamento do solo depende muito de quanto há de cada fase. Um solo seco tem só ar nos vazios; um solo completamente saturado tem os vazios cheios de água; e a maior parte dos solos acima do nível d’água está não saturada, com água e ar ao mesmo tempo. O volume dos sólidos praticamente não muda; o que muda de um dia para o outro é quanto dos vazios a água ocupa.',
        'No solo, as fases estão misturadas. Para comparar volumes e massas, usa-se uma idealização, o **diagrama de fases**: as três fases são separadas em blocos empilhados, com o ar em cima, a água no meio e os sólidos embaixo. De um lado do diagrama ficam os volumes (Va, Vw, Vs, Vv e o volume total); do outro, as massas ou pesos (a massa do ar é considerada nula).',
        {
          figura: {
            selo: 'Imagens',
            titulo: 'Um torrão de perto',
            itens: [
              {
                espaco: {
                  id: '03-01',
                  tipo: 'imagem',
                  prop: '1 / 1',
                  desc: 'Grãos de areia e silte ampliados, encostados uns nos outros, com os vazios entre eles só com ar. Sem nenhuma água visível.',
                },
                nome: 'Solo seco',
              },
              {
                espaco: {
                  id: '03-02',
                  tipo: 'imagem',
                  prop: '1 / 1',
                  desc: 'Os mesmos grãos, agora com água envolvendo cada grão e se juntando nos contatos, em pontes que circulam os grãos. Ainda sobram bolsões de ar no meio dos vazios.',
                },
                nome: 'Solo não saturado',
              },
              {
                espaco: {
                  id: '03-03',
                  tipo: 'imagem',
                  prop: '1 / 1',
                  desc: 'Os mesmos grãos com todos os vazios cheios de água, sem nenhuma bolha de ar.',
                },
                nome: 'Solo completamente saturado',
              },
            ],
          },
        },
      ],
    },
    {
      id: 'os-indices-fisicos',
      titulo: 'Os índices físicos',
      blocos: [
        'Os índices físicos são relações entre os volumes e as massas das três fases. Cada um compara duas partes do diagrama, e é por isso que eles se entendem melhor olhando o diagrama do que decorando definições.',
        'O **teor de umidade** (w) compara a massa de água com a massa de sólidos, e não com a massa total. Por isso pode passar de 100 %: os valores costumam ficar entre 10 % e 40 %, mas argilas orgânicas moles chegam a 150 % ou mais. A umidade tem grande influência nos solos argilosos, cuja resistência depende da quantidade de água.',
        'O **índice de vazios** (e) compara o volume de vazios com o volume de sólidos. Passa de 1 quando há mais vazio do que grão, o que é comum em argilas moles. A **porosidade** (n) compara o volume de vazios com o volume total e, por isso, nunca passa de 100 %. O **grau de saturação** (S) compara o volume de água com o volume de vazios: 0 % no solo seco, 100 % no saturado.',
        'O **peso específico natural** (γ) é o peso total dividido pelo volume total, o solo como ele está. Valores comuns ficam entre 16 e 21 kN/m³, e solos orgânicos moles ficam abaixo de 15 kN/m³. O **peso específico seco** (γd) considera só o peso dos sólidos no volume total; ele não se mede direto no laboratório, sai do γ e da umidade, e é o valor que a compactação tenta aumentar. O **peso específico saturado** (γsat) é o do solo com todos os vazios cheios de água, e o **submerso** (γsub) é o saturado menos o peso específico da água: é o peso efetivo do solo abaixo do nível d’água, porque a água empurra os grãos para cima.',
        'O **peso específico dos grãos** (γs) é o peso dos sólidos dividido pelo volume dos sólidos, sem vazios, e costuma ficar entre 25 e 28 kN/m³. A **densidade relativa dos grãos** (Gs) compara esse valor com o peso específico da água e dá uma pista do tipo de solo: abaixo de 2,5 sugere solo orgânico; de 2,5 a 2,9, o mais comum, solo inorgânico; acima de 2,9, solo rico em óxido de ferro.',
        'Como os índices são relações, é prático fixar o volume de sólidos em 1. Esse é o **diagrama de fases transformado**: os vazios passam a valer e, a água vale e·S e o ar vale e·(1 − S). A partir dele saem todas as relações entre os índices, que o Calcular usa.',
        {
          figura: {
            titulo: 'O diagrama de fases de três solos',
            grupo: 'Solo',
            vistas: [
              {
                nome: 'Areia compacta e úmida',
                legenda: 'Na areia compacta há menos vazio do que grão: o índice de vazios fica abaixo de 1.',
                espaco: {
                  id: '03-04a',
                  tipo: 'grafico',
                  prop: '16 / 10',
                  desc: 'Diagrama de fases do EduSolos (Calcular, Índices e limites): areia compacta e úmida, com índice de vazios 0,55, grau de saturação de 40 % e Gs de 2,65.',
                },
              },
              {
                nome: 'Argila mole saturada',
                legenda: 'Na argila mole saturada há mais vazio do que grão, todo cheio de água: a umidade passa de 50 %.',
                espaco: {
                  id: '03-04b',
                  tipo: 'grafico',
                  prop: '16 / 10',
                  desc: 'Diagrama de fases do EduSolos (Calcular, Índices e limites): argila mole saturada, com índice de vazios 1,6, grau de saturação de 100 % e Gs de 2,70.',
                },
              },
              {
                nome: 'Solo residual não saturado',
                legenda: 'No solo não saturado os vazios têm água e ar ao mesmo tempo.',
                espaco: {
                  id: '03-04c',
                  tipo: 'grafico',
                  prop: '16 / 10',
                  desc: 'Diagrama de fases do EduSolos (Calcular, Índices e limites): solo residual não saturado, com índice de vazios 1,0, grau de saturação de 55 % e Gs de 2,70.',
                },
              },
            ],
          },
        },
      ],
    },
    {
      id: 'a-agua-no-solo',
      titulo: 'A água no solo',
      blocos: [
        'A água não está toda do mesmo jeito dentro do solo. A **água livre** preenche os vazios e escoa pela ação da gravidade. A **água capilar** fica retida nos vazios pelas forças capilares, nos meniscos entre os grãos, mesmo acima do nível d’água. A **água higroscópica** é a que o solo retém da umidade do ar e continua lá mesmo quando ele parece seco. A **água adsorvida** é uma película muito fina presa à superfície das partículas finas por forças elétricas. A **água de constituição** faz parte da composição química do próprio mineral.',
        'Essa distinção define o que se chama de umidade. A umidade é medida secando a amostra na estufa, perto de 110 °C, até a massa ficar constante. Nessa temperatura saem a água livre, a capilar e a higroscópica. A adsorvida e a de constituição só saem com temperaturas maiores e não entram na umidade; se a estufa passasse do ponto, a umidade sairia maior do que a real e o mineral seria alterado.',
        'A película adsorvida é muito mais importante nas argilas do que nas areias, porque a área de superfície dos grãos finos é enorme (seção “Superfície específica e estrutura”). É ela que dá às argilas a plasticidade estudada no tópico 4.',
      ],
    },
    {
      id: 'como-se-mede',
      titulo: 'Como se mede',
      blocos: [
        'Nem todos os índices são medidos diretamente. No laboratório se determinam a umidade, o peso específico natural e o peso específico dos grãos; os outros índices são calculados a partir deles pelas relações do diagrama de fases.',
        'A **umidade** é determinada pelo método da estufa: pesa-se a amostra úmida numa cápsula, leva-se à estufa até a massa ficar constante e pesa-se o solo seco. A diferença é a massa de água. Costuma-se usar três cápsulas e tirar a média. Um método mais rápido, muito usado no campo, é o **Speedy**: uma garrafa metálica fechada, ligada a um manômetro, recebe uma quantidade de solo úmido e de carbureto de cálcio. A água do solo reage com o carbureto e gera gás acetileno; o aumento de pressão lido no manômetro indica a quantidade de água.',
        'O **peso específico natural** pode ser obtido no laboratório moldando um cilindro de dimensões conhecidas, com um anel cravado na amostra, e pesando o corpo de prova. No campo, usa-se o **frasco de areia**: escava-se um pequeno buraco, pesa-se o solo retirado e preenche-se o buraco com uma areia de peso específico conhecido, que sai de um frasco com funil; a quantidade de areia usada dá o volume do buraco.',
        'O **peso específico dos grãos** é determinado com o **picnômetro** (NBR 6508): um frasco de volume calibrado é pesado com água e depois com água e solo. O volume de água que os grãos deslocam dá o volume dos sólidos, e com ele o γs e o Gs.',
        {
          figura: {
            selo: 'Fotos',
            titulo: 'Os ensaios',
            itens: [
              {
                espaco: { id: '03-05', tipo: 'foto', prop: '4 / 3', desc: 'estufa no laboratório' },
                nome: 'Estufa',
                legenda: 'entra: solo úmido; sai: umidade',
              },
              {
                espaco: { id: '03-06', tipo: 'foto', prop: '4 / 3', desc: 'speedy no laboratório' },
                nome: 'Speedy',
                legenda: 'entra: solo úmido; sai: umidade no campo',
              },
              {
                espaco: { id: '03-07', tipo: 'foto', prop: '4 / 3', desc: 'anel moldado no laboratório' },
                nome: 'Anel moldado',
                legenda: 'entra: amostra indeformada; sai: γ natural',
              },
              {
                espaco: { id: '03-08', tipo: 'foto', prop: '4 / 3', desc: 'frasco de areia no laboratório' },
                nome: 'Frasco de areia',
                legenda: 'entra: solo no campo; sai: γ natural',
              },
              {
                espaco: { id: '03-09', tipo: 'foto', prop: '4 / 3', desc: 'picnômetro no laboratório' },
                nome: 'Picnômetro',
                legenda: 'entra: solo seco; sai: γs e Gs',
              },
            ],
          },
        },
      ],
    },
    {
      id: 'areia-fofa-ou-compacta',
      titulo: 'Areia fofa ou compacta',
      blocos: [
        'Nas areias, o que mais muda o comportamento mecânico e hidráulico é o arranjo das partículas, a estrutura. A mesma areia pode estar fofa, com os grãos soltos e muitos vazios, ou compacta, com os grãos encaixados e poucos vazios. Uma analogia útil é pensar em esferas iguais: empilhadas em fileiras retas, uma em cima da outra, deixam muito vazio; encaixadas nos espaços entre as de baixo, deixam bem menos.',
        'Cada areia tem um índice de vazios máximo, emax, que corresponde ao estado mais fofo possível, e um mínimo, emin, o mais compacto. Esses extremos dependem da forma e da graduação dos grãos. Grãos angulares travam uns nos outros e deixam mais vazios que grãos arredondados; numa areia bem graduada, os grãos menores ocupam os vazios entre os maiores e os índices ficam menores.',
        {
          tabela: {
            cab: ['Areia (Pinto, 2000)', 'emin', 'emax'],
            linhas: [
              ['Uniforme, de grãos angulares', '0,70', '1,10'],
              ['Bem graduada, de grãos angulares', '0,45', '0,75'],
              ['Uniforme, de grãos arredondados', '0,45', '0,75'],
              ['Bem graduada, de grãos arredondados', '0,35', '0,65'],
            ],
          },
        },
        'O índice de vazios sozinho não diz se uma areia está fofa ou compacta, porque um mesmo valor pode ser fofo para uma areia e compacto para outra. Por isso se usa a **compacidade relativa** (Dr), que mostra onde o índice de vazios atual está entre os dois extremos daquela areia: 0 % no mais fofo e 100 % no mais compacto. As classes são: muito fofa (0 a 15 %), fofa (15 a 35 %), de compacidade média (35 a 65 %), compacta (65 a 85 %) e muito compacta (85 a 100 %). Para solos argilosos, o estado se descreve pela consistência, no tópico 4.',
        {
          figura: {
            titulo: 'Areia fofa ou compacta',
            grupo: 'Arranjo',
            vistas: [
              {
                nome: 'Areia fofa',
                legenda: 'Fofa: os grãos se apoiam uns em cima dos outros e deixam muito vazio. A compacidade relativa fica perto de 0 %.',
                espaco: {
                  id: '03-10a',
                  tipo: 'imagem',
                  prop: '16 / 9',
                  desc: 'caixa de vidro em corte com esferas iguais de areia empilhadas em arranjo fofo, cada uma apoiada em cima da outra, com muito vazio entre elas. Ao lado, a régua da compacidade relativa de 0 a 100 % com as cinco classes (muito fofa, fofa, média, compacta, muito compacta) e um marcador perto de 0 %.',
                },
              },
              {
                nome: 'Areia compacta',
                legenda: 'Compacta: os grãos se encaixam nos espaços dos de baixo e sobra pouco vazio. A compacidade relativa fica perto de 100 %.',
                espaco: {
                  id: '03-10b',
                  tipo: 'imagem',
                  prop: '16 / 9',
                  desc: 'a mesma caixa com as mesmas esferas encaixadas nos espaços das de baixo, em arranjo compacto, com a pilha mais baixa e pouco vazio. O marcador da régua perto de 100 %.',
                },
              },
            ],
          },
        },
      ],
    },
    {
      id: 'tamanho-e-forma-dos-graos',
      titulo: 'Tamanho e forma dos grãos',
      blocos: [
        'As partículas de um solo diferem pela forma e pelo tamanho, que juntos formam a **textura**. As diferenças vêm da rocha de origem, do intemperismo e do agente que transportou os grãos, e influenciam as propriedades mecânicas e hidráulicas do solo.',
        'Pelo tamanho, a NBR 6502 divide as partículas em frações: argila, abaixo de 0,002 mm; silte, de 0,002 a 0,06 mm; areia fina, de 0,06 a 0,2 mm; areia média, de 0,2 a 0,6 mm; areia grossa, de 0,6 a 2,0 mm; e pedregulho, acima de 2,0 mm. A partir da areia, os grãos são visíveis a olho nu. Na prática, a fronteira entre a fração fina e a grossa é tomada como 0,075 mm, a abertura da peneira nº 200: o que passa nela é fração fina (silte e argila), e o que fica retido é fração grossa. Para ter uma ideia das proporções, se um grão de areia de 1 mm crescesse até o tamanho de uma bola de futebol, um grão de silte de 0,02 mm seria uma lentilha, e uma partícula de argila de 0,002 mm, um grão de sal.',
        'Pela forma, os grãos dos solos grossos são esferoidais ou volumosos, com as três dimensões parecidas, e podem ser arredondados ou angulosos. As partículas dos solos finos argilosos são lamelares, em forma de placas. As dos solos orgânicos são fibrosas.',
        'A forma muda o tipo de interação entre as partículas. Nos grãos grossos predominam as forças gravitacionais: cada grão se apoia no outro pelo peso, e a resistência vem do atrito nos contatos. Grãos angulosos travam mais que os arredondados. Nas placas de argila, muito pequenas e leves, predominam as forças de superfície, de natureza elétrica, fortemente afetadas pela água entre as partículas. São elas que dão às argilas coesão e plasticidade. Como o solo quase sempre mistura vários tamanhos, a distribuição deles é medida pela análise granulométrica, assunto do tópico 5.',
        {
          figura: {
            titulo: 'A régua dos grãos',
            espaco: {
              id: '03-11',
              tipo: 'imagem',
              prop: '16 / 6',
              desc: 'régua horizontal em escala logarítmica, de 0,001 mm a 100 mm, com as seis frações da NBR 6502 em faixas de cor (argila abaixo de 0,002 mm, silte, areia fina, média e grossa, pedregulho acima de 2 mm). Uma marca destacada na abertura da peneira nº 200, 0,075 mm. Acima da régua, a comparação do texto: se o grão de areia de 1 mm fosse uma bola de futebol, o de silte de 0,02 mm seria uma lentilha e o de argila de 0,002 mm, um grão de sal.',
            },
          },
        },
        {
          figura: {
            titulo: 'Forma e arranjo',
            grupo: 'Forma dos grãos',
            vistas: [
              {
                nome: 'Arredondado',
                legenda: 'Grãos arredondados se apoiam pelo peso e, sob força lateral, rolam e escorregam: há pouco atrito nos contatos.',
                espaco: {
                  id: '03-12a',
                  tipo: 'imagem',
                  prop: '16 / 9',
                  desc: 'caixa em corte com uma pilha de grãos arredondados, de rio, com uma seta de força lateral e os grãos de cima rolando e escorregando. Contatos pequenos destacados.',
                },
              },
              {
                nome: 'Anguloso',
                legenda: 'Grãos angulosos se encaixam e travam, com atrito maior nos contatos.',
                espaco: {
                  id: '03-12b',
                  tipo: 'imagem',
                  prop: '16 / 9',
                  desc: 'a mesma caixa com grãos angulosos, de britagem, encaixados e travados uns nos outros, com a mesma seta de força lateral e os grãos parados.',
                },
              },
              {
                nome: 'Placa',
                legenda: 'Entre as placas fica uma película de água. Aqui mandam as forças de superfície, de natureza elétrica, e não o peso dos grãos.',
                espaco: {
                  id: '03-12c',
                  tipo: 'imagem',
                  prop: '16 / 9',
                  desc: 'a mesma caixa com placas finas de argila empilhadas, com uma película fina de água azul entre elas e pequenos sinais de mais e de menos nas faces, para lembrar as forças elétricas.',
                },
              },
            ],
          },
        },
      ],
    },
    {
      id: 'superficie-especifica-e-estrutura',
      titulo: 'Superfície específica e estrutura',
      blocos: [
        'Superfície específica é a soma das áreas das superfícies de todas as partículas contidas numa unidade de volume ou de massa do solo. Quanto mais fino o solo, maior ela é. O efeito aparece bem dividindo um cubo de 1 cm de aresta em cubos cada vez menores, sempre com o mesmo volume total de 1 cm³: com aresta de 1 cm, a área total é de 6 cm²; com 1 mm, 60 cm²; com 0,1 mm, 600 cm²; com 0,01 mm, 6 000 cm²; e com 0,001 mm, o tamanho de uma partícula de argila, 60 000 cm², ou 6 m².',
        'Nos argilominerais, que além de pequenos são placas finas, os valores são ainda maiores e costumam ser dados em m²/g: cerca de 10 m²/g na caulinita, de 80 a 90 m²/g na ilita e cerca de 800 m²/g na montmorilonita. Quanto maior a superfície específica, mais as forças elétricas de superfície pesam em relação às gravitacionais, e isso muda a estrutura, a plasticidade e a coesão do solo. Para amostras de mesma massa, a que tem maior superfície é a de partículas menores.',
        'Estrutura é o arranjo ou a configuração das partículas entre si, a maneira como elas se dispõem formando um agregado. Há algumas estruturas típicas:',
        {
          lista: [
            '**Simples:** os grãos se apoiam uns nos outros pelo peso, por predomínio da força gravitacional. É a estrutura dos pedregulhos e das areias sem coesão, que pode ser fofa ou compacta.',
            '**Alveolar:** típica de grãos pequenos, menores que 0,02 mm, em que já predominam as forças de atração molecular. Os grãos se juntam em arcos, formando alvéolos com muitos vazios. Aparece em siltes e algumas areias muito finas.',
            '**Floculada:** os alvéolos se unem por atração e formam painéis com ainda mais vazios, numa estrutura frágil e solta. Nas argilas, é a estrutura que se forma quando predomina a atração entre as placas, como na água salgada: os íons fazem as partículas flocularem, os flocos sedimentam e as placas ficam dispostas ao acaso, num “castelo de cartas”.',
            '**Dispersa:** predomina a repulsão entre as placas, que sedimentam separadas e se depositam quase paralelas. É o que acontece com argilas depositadas em água doce.',
            '**Em esqueleto ou complexa:** solos com várias frações combinam essas estruturas, com grãos maiores formando um esqueleto e finos entre eles (Caputo, 1991).',
          ],
        },
        {
          figura: {
            titulo: 'Divida o cubo',
            espaco: {
              id: '03-13',
              tipo: 'imagem',
              prop: '16 / 7',
              desc: 'um cubo de 1 cm em três etapas, da esquerda para a direita: inteiro, dividido em 8 cubos e dividido em muitos cubos pequenos, com a área total de faces escrita embaixo de cada etapa e crescendo. À direita, barras horizontais com a superfície específica de 1 grama de caulinita, ilita e montmorilonita, com os valores do texto do tópico.',
            },
          },
        },
        {
          figura: {
            titulo: 'Água doce ou salgada',
            grupo: 'Água',
            vistas: [
              {
                nome: 'Água doce',
                legenda: 'Na água doce, as placas descem soltas e devagar e deitam paralelas, com poucos vazios.',
                espaco: {
                  id: '03-14a',
                  tipo: 'imagem',
                  prop: '16 / 9',
                  desc: 'proveta de vidro com água doce e placas de argila descendo soltas e devagar, uma a uma, e no fundo um sedimento fino de placas deitadas paralelas, com poucos vazios.',
                },
              },
              {
                nome: 'Água salgada',
                legenda: 'Na água salgada, as placas se juntam em flocos, descem mais rápido e montam um castelo de cartas, com muitos vazios.',
                espaco: {
                  id: '03-14b',
                  tipo: 'imagem',
                  prop: '16 / 9',
                  desc: 'a mesma proveta com água salgada (um saleiro pequeno ao lado): as placas se juntam em flocos, descem mais rápido e, no fundo, montam um castelo de cartas, com placas encostadas ponta com face e muitos vazios.',
                },
              },
            ],
          },
        },
      ],
    },
  ],
  fotos: [
    {
      nome: 'Ensaio de frasco de areia no controle de um aterro',
      secao: 'Como se mede',
      espaco: { id: '03-foto1', tipo: 'foto', prop: '4 / 3' },
    },
    { nome: 'Speedy sendo usado na obra', secao: 'Como se mede', espaco: { id: '03-foto2', tipo: 'foto', prop: '4 / 3' } },
    {
      nome: 'Picnômetro e estufa do laboratório',
      secao: 'A água no solo, Como se mede',
      espaco: { id: '03-foto3', tipo: 'foto', prop: '4 / 3' },
    },
    {
      nome: 'Areia de praia pisada ao lado da areia solta da duna',
      secao: 'Areia fofa ou compacta',
      espaco: { id: '03-foto4', tipo: 'foto', prop: '4 / 3' },
    },
    {
      nome: 'Grãos de areia ao microscópio, arredondados e angulosos',
      secao: 'Tamanho e forma dos grãos',
      espaco: { id: '03-foto5', tipo: 'foto', prop: '4 / 3' },
    },
    {
      nome: 'Placas de caulinita em microscopia eletrônica',
      secao: 'Superfície específica e estrutura',
      espaco: { id: '03-foto6', tipo: 'foto', prop: '4 / 3' },
    },
  ],
  teste: [
    {
      pergunta: 'Um solo tem índice de vazios igual a 1,2. O que isso quer dizer?',
      opcoes: ['Há mais volume de vazios do que de grãos', 'O solo está saturado', 'A umidade do solo é 120 %'],
      certa: 0,
      explicacao: 'O índice de vazios compara vazios com sólidos. Acima de 1, os vazios ocupam mais volume que os grãos. Ele não diz se há água.',
    },
    {
      pergunta: 'Uma argila orgânica tem umidade de 150 %. Isso é possível?',
      opcoes: ['Não, a umidade nunca passa de 100 %', 'Sim, porque a umidade compara a água com a massa dos grãos'],
      certa: 1,
      explicacao: 'A umidade divide a massa de água pela massa de sólidos. Se há mais água que grão, ela passa de 100 %.',
    },
    {
      pergunta: 'Com grau de saturação de 100 %, o que há nos vazios?',
      opcoes: ['Água e ar', 'Só ar', 'Só água'],
      certa: 2,
      explicacao: 'Saturado quer dizer que a água ocupa todo o volume de vazios, sem ar.',
    },
    {
      pergunta: 'Por que a estufa trabalha perto de 110 °C e não mais quente?',
      opcoes: [
        'Para não queimar a cápsula',
        'Porque acima disso sai água que não faz parte da umidade',
        'Porque a água livre só sai acima de 110 °C',
      ],
      certa: 1,
      explicacao: 'Até essa temperatura saem a água livre, a capilar e a higroscópica. Mais quente, a estufa começa a tirar a água adsorvida e a de constituição.',
    },
    {
      pergunta: 'Uma areia bem graduada de grãos angulares tem emin de 0,45 e emax de 0,75. Duas amostras têm e de 0,50 e de 0,70. Qual está compacta?',
      opcoes: ['A de e = 0,50', 'A de e = 0,70', 'As duas, porque estão entre os extremos'],
      certa: 0,
      explicacao: 'A de 0,50 está perto do emin, com Dr de cerca de 83 %. A de 0,70 está perto do emax, com Dr de cerca de 17 %, e é fofa.',
    },
    {
      pergunta: 'Que partícula tem a maior superfície específica?',
      opcoes: ['Areia de quartzo', 'Caulinita', 'Montmorilonita'],
      certa: 2,
      explicacao: 'Quanto menores e mais finas as placas, maior a área por grama. A montmorilonita chega a cerca de 800 m²/g, e a caulinita fica perto de 10 m²/g.',
    },
  ],
  siga: [
    { rotulo: 'Próximo tópico', topico: 'consistencia', titulo: '4. Limites de consistência', sub: 'Da água ao barro' },
    { rotulo: 'Calcular', rota: 'indices', titulo: 'Índices e limites', sub: 'Calcule com seus dados' },
    { rotulo: 'Tópico anterior', topico: 'tipos', titulo: '2. Tipos de solo', sub: 'Cada um com sua história' },
  ],
  referencias: [
    'ABNT. NBR 6502: Rochas e solos. Rio de Janeiro, 1995.',
    'ABNT. NBR 6508: Grãos de solos que passam na peneira de 4,8 mm: determinação da massa específica. Rio de Janeiro, 1984.',
    'Pinto, C. S. Curso básico de mecânica dos solos. São Paulo: Oficina de Textos, 2000.',
    'Caputo, H. P. Mecânica dos solos e suas aplicações. Rio de Janeiro: LTC, 1991.',
  ],
};
