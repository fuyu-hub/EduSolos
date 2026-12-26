export default {
  n: 2,
  titulo: 'Tipos de solo',
  sub: 'Cada um com sua história',
  abertura: {
    fundo: '#ffc83d',
    cor: '#14213d',
    fundoImagem: '#ffb21f',
    imagemAntes: true,
    selo: ['#14213d', '#ffc83d'],
    botao: ['#14213d', '#ffffff'],
    titulo: 'Tem solo que racha casa',
    texto: 'O massapê, comum na Bahia, é uma argila rica em montmorilonita. Molhado, ele incha; seco, encolhe e abre fendas largas. Uma casa leve em cima dele sobe e desce com as estações, e as paredes trincam.',
    espaco: {
      id: '02-abertura',
      tipo: 'foto',
      prop: '4 / 3',
      desc: 'chão de massapê seco, escuro, com fendas largas e profundas formando polígonos, visto um pouco de cima. Ao fundo, a parede de uma casa simples com uma trinca em diagonal saindo do canto da janela. Luz quente de fim de tarde.',
    },
  },
  secoes: [
    {
      id: 'residual-ou-transportado',
      titulo: 'Residual ou transportado',
      blocos: [
        'Depois que o intemperismo transforma a rocha, o material produzido pode ter dois destinos. Se fica no lugar, forma os solos residuais, vistos no tópico 1. Se é levado por água, vento, gravidade ou gelo, chega a outro lugar com a forma e o tamanho dos grãos modificados pelo caminho e forma os **solos transportados**, também chamados de sedimentares. Um terceiro grupo, os solos orgânicos, se define pela matéria orgânica que contém.',
        'Os transportados costumam formar depósitos mais fofos e menos consolidados que os residuais, com espessura variável. Eles recebem o nome do agente que os transportou, e cada agente deixa uma assinatura diferente nos grãos: o quanto eles foram separados por tamanho, o quanto se arredondaram e onde se acumularam. Reconhecer essa assinatura ajuda a prever o comportamento do depósito antes mesmo dos ensaios.',
        {
          figura: {
            titulo: 'Onde cada solo se forma',
            espaco: {
              id: '02-01',
              tipo: 'imagem',
              prop: '16 / 8',
              desc: 'paisagem em corte, da serra ao mar, lida da esquerda para a direita: uma encosta com solo residual sobre a rocha; no pé da encosta, o tálus de solo coluvionar com blocos misturados; um rio com terraços e a planície de inundação de solo aluvionar; uma várzea alagada com turfa escura; e, no litoral, dunas de areia eólica antes do mar. Uma etiqueta curta em cada lugar com o nome do solo.',
            },
          },
        },
      ],
    },
    {
      id: 'os-agentes-de-transporte',
      titulo: 'Os agentes de transporte',
      blocos: [
        'Os **solos aluvionares** são transportados pela água dos rios. A composição deles depende da velocidade da água no momento da deposição: perto das cabeceiras, onde a correnteza é forte, ficam os grãos grossos, e a argila é levada para mais longe. Por isso existem aluviões essencialmente arenosos e aluviões muito argilosos, comuns nas várzeas de córregos e rios. Os depósitos aparecem como terraços, ao longo do próprio vale, e como planícies de inundação, mais extensas. Em geral têm baixa capacidade de suporte, alta compressibilidade e são suscetíveis à erosão.',
        'Os **solos coluvionares** são transportados só pela gravidade. Ocorrem em pontos localizados, quase sempre no pé de encostas, e vêm de escorregamentos antigos. São os mais heterogêneos entre os transportados, porque a gravidade leva tudo junto, de blocos de rocha a partículas de argila. Podem ter resistência variada e costumam ter permeabilidade alta. Quando o depósito é predominantemente fino, chama-se colúvio; quando é grosseiro, tálus.',
        'Os **solos eólicos** são transportados pelo vento, que é o agente mais seletivo. Grãos grandes e pesados não são levados, e os finos argilosos também não, porque a coesão os mantém em torrões. Areias e siltes saturados também resistem, pela coesão aparente da água, de modo que o lençol freático marca o limite da ação do vento. Sobram as areias finas e os siltes. O atrito constante entre os grãos os deixa arredondados e quase do mesmo diâmetro, com curva granulométrica uniforme. A capacidade do vento de transportar é maior do que parece: as cidades de Itaúnas (ES) e Tutóia (MA) foram soterradas pela areia, e poeira fina do Saara atravessa mais de 3 000 km. As dunas do litoral do Nordeste se formam quando um obstáculo reduz a velocidade do vento e a areia se deposita; o monte vira um obstáculo maior e a duna cresce.',
        'Os **solos glaciais** são transportados por geleiras. Como o gelo não é seletivo, misturam grãos de tamanhos muito diferentes em pouca distância, quase sempre grosseiros e de minerais primários. Não se formam no Brasil hoje.',
        {
          figura: {
            titulo: 'Para onde o grão vai',
            grupo: 'Agente de transporte',
            vistas: [
              {
                nome: 'Água',
                legenda: 'Solo aluvionar: o rio deposita os grãos separados pelo tamanho, formando terraços e a planície de inundação.',
                espaco: {
                  id: '02-02a',
                  tipo: 'imagem',
                  prop: '16 / 9',
                  desc: 'a mesma paisagem da figura anterior, com o rio e seus depósitos em destaque e o resto esmaecido. Uma lupa circular mostra grãos arredondados e separados por tamanho em cada camada.',
                },
              },
              {
                nome: 'Gravidade',
                legenda: 'Solo coluvionar: um trecho da encosta escorrega e desce misturado, de blocos a finos, e forma o tálus no pé.',
                espaco: {
                  id: '02-02b',
                  tipo: 'imagem',
                  prop: '16 / 9',
                  desc: 'a mesma paisagem com a encosta e o tálus no pé em destaque, com uma cicatriz de escorregamento no alto. Lupa com grãos angulosos e misturados, de blocos a finos.',
                },
              },
              {
                nome: 'Vento',
                legenda: 'Solo eólico: só a areia fina se move, para atrás do obstáculo e forma a duna. Torrões de argila, grãos grandes e areia molhada ficam no lugar.',
                espaco: {
                  id: '02-02c',
                  tipo: 'imagem',
                  prop: '16 / 9',
                  desc: 'a mesma paisagem com as dunas do litoral em destaque, linhas de vento e areia fina voando, com uma vegetação rasteira atrás da qual a areia se acumula. Lupa com grãos redondos e quase do mesmo tamanho.',
                },
              },
              {
                nome: 'Gelo',
                legenda: 'Depósito glacial: a geleira empurra e larga uma mistura de tudo, sem separar por tamanho.',
                espaco: {
                  id: '02-02d',
                  tipo: 'imagem',
                  prop: '16 / 9',
                  desc: 'versão da paisagem com uma geleira descendo a serra e uma morena de material misturado na frente dela. Lupa com grãos angulosos e misturados.',
                },
              },
              {
                nome: 'Matéria orgânica',
                legenda: 'Na várzea, folhas e restos vegetais se acumulam em ambiente encharcado e, camada após camada, formam a turfa.',
                espaco: {
                  id: '02-02e',
                  tipo: 'imagem',
                  prop: '16 / 9',
                  desc: 'a mesma paisagem com a várzea alagada em destaque: folhas e restos vegetais se acumulando em camadas escuras sob a água rasa. Lupa com fibras vegetais e grãos finos escuros, com muita água.',
                },
              },
            ],
          },
        },
      ],
    },
    {
      id: 'solos-organicos',
      titulo: 'Solos orgânicos',
      blocos: [
        'Os solos orgânicos são misturas de material transportado com quantidades variáveis de matéria orgânica decomposta, em geral restos de vegetais e animais. São reconhecidos pela cor escura, pelo cheiro forte e pela granulação fina. A granulação é fina por uma razão física: num solo grosso, a água passa com facilidade e lava a matéria orgânica dos grãos.',
        'Quando grandes quantidades de folhas, caules e troncos se acumulam e se decompõem sobre o solo, forma-se a **turfa**, um material fibroso, de altíssima compressibilidade e resistência muito baixa. Turfas e argilas orgânicas moles aparecem em várzeas, mangues e baixadas e estão entre os terrenos mais difíceis para fundar e aterrar.',
      ],
    },
    {
      id: 'solos-lateriticos',
      titulo: 'Solos lateríticos',
      blocos: [
        'Não há uma definição única de solo tropical. A mais geral se refere a solos que ocorrem nos trópicos e têm comportamento peculiar. O Comitê Internacional de Solos Tropicais chama de solos tropicais todos os solos residuais formados em regiões tropicais e os solos lateríticos. Muitos autores estendem o conceito às argilas expansivas e aos solos colapsíveis, que também existem fora dos trópicos, mas são muito presentes no Nordeste.',
        'Os **solos lateríticos** passaram pela laterização descrita no tópico 1: em clima quente e úmido, a chuva lavou os minerais solúveis e o solo acumulou óxidos de ferro e de alumínio. Esses óxidos mudam bastante o comportamento do solo, porque agregam as partículas finas e fazem com que elas se comportem como um solo mais grosso. A fração argila é formada principalmente por caulinita.',
        'Num estágio avançado, a cimentação é tanta que se formam concreções, e o solo fica parecido com uma rocha branda: é a **laterita**. Às vezes ela aparece como uma crosta entre uma camada arenosa no topo e uma argilosa embaixo. No campo, o solo laterítico se reconhece pela cor avermelhada e pela baixa plasticidade ao ser manuseado.',
        {
          figura: {
            titulo: 'O perfil laterítico',
            itens: [
              {
                aba: 'Perfil',
                espaco: {
                  id: '02-03',
                  tipo: 'imagem',
                  prop: '4 / 3',
                  desc: 'perfil de solo laterítico em corte vertical, com três camadas e rótulos à direita: em cima, areia; no meio, a crosta laterítica, dura e cheia de concreções arredondadas de ferro em marrom avermelhado; embaixo, argila mosqueada, com manchas vermelhas e brancas.',
                },
              },
              {
                aba: 'Amostra',
                espaco: {
                  id: '02-04',
                  tipo: 'foto',
                  prop: '4 / 3',
                  desc: 'amostra de laterita com concreções de ferro, sobre fundo neutro, com uma régua ou moeda para a escala.',
                },
                legenda: 'Amostra de laterita.',
              },
            ],
          },
        },
      ],
    },
    {
      id: 'solos-expansivos-e-colapsiveis',
      titulo: 'Solos expansivos e colapsíveis',
      blocos: [
        'Os **solos expansivos** são argilosos e mudam muito de volume quando ganham ou perdem água. A expansão depende de dois fatores: a umidade inicial do solo e a mineralogia da fração argila (partículas menores que 0,002 mm), sobretudo a presença de montmorilonita. Quanto mais seco estiver o solo, maior será a expansão quando ele molhar. A expansão também diminui quanto maior for a pressão que a obra aplica, até uma pressão limite em que ela se anula, chamada pressão de expansão. O massapê da Bahia é um exemplo conhecido.',
        'Os danos aparecem sobretudo em obras pequenas, que aplicam pouca carga: paredes com fissuras, pisos levantados e, em casos graves, prejuízo à estabilidade. No campo, os sinais são taludes que desmoronam pela contração do solo, vegetação rala, trincas hexagonais quando o solo está seco, cor cinza a esverdeada (ou escura, como em algumas terras roxas do Sul) e pegajosidade alta quando molhado, a ponto de grudar no sapato.',
        'Os **solos colapsíveis** ocorrem em regiões planas com déficit hídrico, como o semiárido. Eles têm uma estrutura porosa, aberta, em que grãos ou agregados de grãos ficam presos por vínculos (pontes de argila, cimentação, meniscos de água) que só se mantêm estáveis com pouca umidade. Quando o solo é umedecido e está sob carga, esses vínculos perdem resistência e se rompem, e a estrutura desaba. O resultado são deformações de compressão e recalques que podem ser grandes o bastante para comprometer a estrutura. No campo, os sinais são vegetação de pequeno porte e afundamentos do terreno no período de chuva. Os solos porosos de Brasília são um exemplo.',
        'Os dois casos têm o mesmo gatilho, a mudança de umidade, e efeitos opostos: o expansivo sobe, e o colapsível desce.',
        {
          figura: {
            titulo: 'Casa no terreno',
            grupo: 'Situação',
            vistas: [
              {
                nome: 'Laterítico, depois da chuva',
                legenda: 'Quase nada muda. Os óxidos de ferro e alumínio cimentam os grãos do solo laterítico.',
                espaco: {
                  id: '02-05a',
                  tipo: 'imagem',
                  prop: '16 / 9',
                  desc: 'casa térrea simples sobre o terreno em corte, com nuvem e chuva em cima. O solo é laterítico, vermelho, e a casa fica parada. Lupa nos grãos cimentados por óxidos.',
                },
              },
              {
                nome: 'Expansivo, depois da chuva',
                legenda: 'O solo incha com a água, o piso sobe e abre uma fissura diagonal na parede.',
                espaco: {
                  id: '02-05b',
                  tipo: 'imagem',
                  prop: '16 / 9',
                  desc: 'a mesma casa sobre argila expansiva escura com chuva: o terreno incha, o piso sobe no meio e aparece uma fissura diagonal na parede. Seta para cima. Lupa com placas de montmorilonita afastadas pela água.',
                },
              },
              {
                nome: 'Expansivo, na seca',
                legenda: 'Ao secar, o solo retrai e aparecem trincas hexagonais no quintal.',
                espaco: {
                  id: '02-05c',
                  tipo: 'imagem',
                  prop: '16 / 9',
                  desc: 'a mesma casa sobre a argila expansiva no sol forte: o terreno retrai e o quintal mostra trincas em polígonos. Lupa com as placas juntas.',
                },
              },
              {
                nome: 'Colapsível, molhado sob carga',
                legenda: 'Molhado e sob carga, as pontes de argila entre os grãos se rompem, a estrutura desaba e a casa afunda de uma vez.',
                espaco: {
                  id: '02-05d',
                  tipo: 'imagem',
                  prop: '16 / 9',
                  desc: 'a mesma casa sobre solo colapsível poroso, com um cano vazando ou chuva: o solo sob a casa desaba e a casa afunda de uma vez, inclinada. Seta para baixo. Lupa com as pontes de argila entre os grãos se rompendo.',
                },
              },
            ],
          },
        },
      ],
    },
    {
      id: 'os-minerais-dos-graos',
      titulo: 'Os minerais dos grãos',
      blocos: [
        'As partículas de um solo são feitas de um ou mais minerais, e eles dependem da rocha de origem. Na fração grossa (pedregulho, areia e parte do silte) aparecem os minerais da própria rocha. O mais comum é o quartzo, muito resistente à degradação. Também aparecem outros silicatos (feldspato, mica, serpentina, clorita, talco), óxidos (hematita, magnetita, limonita), carbonatos (calcita, dolomita) e sulfatos (gesso, anidrita).',
        'Na fração fina predominam os **argilominerais**, minerais secundários formados pela alteração de feldspatos e micas. Eles são silicatos complexos de alumínio, magnésio e ferro, construídos com duas unidades básicas: o tetraedro, um átomo de silício cercado por quatro de oxigênio, e o octaedro, um átomo de alumínio ou magnésio cercado por seis de oxigênio ou hidroxila. As unidades se juntam em folhas, e as folhas se empilham em lâminas. Por isso as partículas de argila têm forma de placa, e essa forma é a origem da plasticidade, que é o tema do tópico 4.',
        'O jeito como as folhas se unem define três grandes grupos:',
        {
          tabela: {
            cab: ['Argilomineral', 'Como as lâminas se formam', 'Comportamento'],
            linhas: [
              [
                'Caulinita',
                'Uma folha de silício e uma de alumínio, unidas com firmeza',
                'Estável na presença de água, pouco plástica, não expansiva, baixa atividade e LL baixo. Pura, é usada em porcelana',
              ],
              [
                'Ilita',
                'Uma folha de alumínio entre duas de silício, com íons de potássio entre as lâminas',
                'Menos expansiva que a montmorilonita. Presente em quase todos os sedimentos marinhos',
              ],
              [
                'Montmorilonita',
                'Uma folha de alumínio entre duas de silício, com água entrando entre as lâminas',
                'Muito expansiva e instável na presença de água, muito plástica e coesiva. Mais comum no semiárido',
              ],
            ],
          },
        },
        'Argilas de origem sedimentar costumam ser misturas de caulinita e ilita. Como cada argilomineral reage de um jeito à água, dois solos argilosos com a mesma granulometria podem ter propriedades inteiramente diferentes. O argilomineral presente num solo é identificado por análise térmica diferencial, difração de raios X ou microscopia eletrônica de varredura.',
      ],
    },
    {
      id: 'a-cor-do-solo',
      titulo: 'A cor do solo',
      blocos: [
        'A cor é uma das primeiras características que se notam num solo e resulta das cores dos seus minerais. Ela não muda diretamente o comportamento, mas dá pistas do mineral predominante e de alguma peculiaridade do solo. A intensidade da cor varia com a umidade: o mesmo solo parece mais escuro molhado do que seco.',
        'Cores escuras, como marrom escuro, cinza escuro e preto, indicam matéria orgânica; quanto mais matéria orgânica, mais escuro o solo. Vermelho, amarelo e tons de marrom resultam do intemperismo químico e estão ligados aos diferentes óxidos de ferro; o vermelho escuro indica óxido de ferro não hidratado, como na terra roxa. Cores claras indicam solos inorgânicos com predominância de quartzo, sílica, gipsita ou caulinita. Em solos mal drenados, com excesso de água, os óxidos de ferro são levados para o lençol freático e o solo fica acinzentado.',
        'Nas sondagens, a cor é sempre descrita. Embora seja uma descrição subjetiva, usam-se os nomes branco, cinza, preto, marrom, amarelo, vermelho, roxo, azul e verde; quando a amostra tem mais de duas cores, ela é descrita como variegada.',
        {
          figura: {
            titulo: 'Qual é a cor?',
            grupo: 'Amostra',
            vistas: [
              {
                nome: 'Vermelho escuro',
                legenda: 'Vermelho escuro: óxido de ferro não hidratado, como na terra roxa. Úmida, a amostra escurece.',
                espaco: {
                  id: '02-06a',
                  tipo: 'foto',
                  prop: '4 / 3',
                  desc: 'amostra de terra roxa sobre fundo cinza neutro, metade seca e metade umedecida, com uma régua de 5 cm e uma etiqueta “seco” e “úmido” em cada metade.',
                },
              },
              {
                nome: 'Amarelo',
                legenda: 'Amarelo: óxidos de ferro hidratados, resultado do intemperismo químico.',
                espaco: {
                  id: '02-06b',
                  tipo: 'foto',
                  prop: '4 / 3',
                  desc: 'amostra de solo amarelado de um corte de estrada, no mesmo enquadramento: metade seca e metade umedecida, régua de 5 cm.',
                },
              },
              {
                nome: 'Cinza',
                legenda: 'Cinza: solo mal drenado, em que o ferro foi levado para o lençol freático.',
                espaco: {
                  id: '02-06c',
                  tipo: 'foto',
                  prop: '4 / 3',
                  desc: 'amostra de solo acinzentado de baixada mal drenada, no mesmo enquadramento: metade seca e metade umedecida, régua de 5 cm.',
                },
              },
              {
                nome: 'Preto',
                legenda: 'Preto: matéria orgânica. Quanto mais escuro, mais matéria orgânica.',
                espaco: {
                  id: '02-06d',
                  tipo: 'foto',
                  prop: '4 / 3',
                  desc: 'amostra de solo orgânico escuro de várzea, com restos de raízes, no mesmo enquadramento: metade seca e metade umedecida, régua de 5 cm.',
                },
              },
              {
                nome: 'Branco',
                legenda: 'Branco: quartzo ou caulinita, sem óxidos de ferro.',
                espaco: {
                  id: '02-06e',
                  tipo: 'foto',
                  prop: '4 / 3',
                  desc: 'amostra de areia de quartzo ou de caulim, clara, no mesmo enquadramento: metade seca e metade umedecida, régua de 5 cm.',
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
      nome: 'Dunas do litoral do Nordeste',
      secao: 'Os agentes de transporte',
      espaco: { id: '02-foto1', tipo: 'foto', prop: '4 / 3' },
    },
    {
      nome: 'Várzea ou planície de inundação de um rio da região',
      secao: 'Os agentes de transporte',
      espaco: { id: '02-foto2', tipo: 'foto', prop: '4 / 3' },
    },
    {
      nome: 'Tálus no pé de uma encosta',
      secao: 'Os agentes de transporte',
      espaco: { id: '02-foto3', tipo: 'foto', prop: '4 / 3' },
    },
    {
      nome: 'Turfa ou argila orgânica de mangue',
      secao: 'Solos orgânicos',
      espaco: { id: '02-foto4', tipo: 'foto', prop: '4 / 3' },
    },
    {
      nome: 'Crosta laterítica num corte e uma amostra de laterita',
      secao: 'Solos lateríticos',
      espaco: { id: '02-foto5', tipo: 'foto', prop: '4 / 3' },
    },
    {
      nome: 'Trincas hexagonais em solo expansivo e parede com fissura',
      secao: 'Solos expansivos e colapsíveis',
      espaco: { id: '02-foto6', tipo: 'foto', prop: '4 / 3' },
    },
    {
      nome: 'Placas de caulinita em microscopia eletrônica',
      secao: 'Os minerais dos grãos',
      espaco: { id: '02-foto7', tipo: 'foto', prop: '4 / 3' },
    },
  ],
  teste: [
    {
      pergunta: 'Grãos arredondados e quase do mesmo tamanho, num depósito perto do litoral, indicam qual transporte?',
      opcoes: ['Gravidade', 'Vento', 'Gelo'],
      certa: 1,
      explicacao: 'O vento é o transporte mais seletivo e só leva areia fina e silte. O atrito entre os grãos os arredonda.',
    },
    {
      pergunta: 'Num aluvião, onde se espera encontrar a argila?',
      opcoes: [
        'Perto da cabeceira, onde a correnteza é forte',
        'Na várzea, longe da cabeceira, onde a água quase para',
        'Misturada aos blocos de rocha, no pé da encosta',
      ],
      certa: 1,
      explicacao: 'A água rápida só deixa os grãos grossos. A argila só se deposita quando a velocidade cai muito.',
    },
    {
      pergunta: 'Por que um solo laterítico argiloso pode se comportar como um solo mais grosso?',
      opcoes: [
        'Porque os óxidos de ferro e alumínio agregam as partículas finas',
        'Porque tem muita montmorilonita',
        'Porque foi transportado pelo vento',
      ],
      certa: 0,
      explicacao: 'A cimentação pelos óxidos junta os finos em agregados, que agem como grãos maiores.',
    },
    {
      pergunta: 'Uma casa no semiárido afunda de repente depois da primeira chuva forte, sem carga nova. Que solo se suspeita?',
      opcoes: ['Colapsível', 'Laterítico', 'Expansivo'],
      certa: 0,
      explicacao: 'A estrutura porosa do solo colapsível se mantém enquanto está seca e desaba quando molha sob carga. O expansivo faria o piso subir.',
    },
    {
      pergunta: 'Por que a montmorilonita incha com água e a caulinita não?',
      opcoes: ['Na montmorilonita a água entra entre as lâminas', 'A montmorilonita tem grãos maiores', 'A caulinita tem mais ferro'],
      certa: 0,
      explicacao: 'As lâminas da caulinita são bem presas e barram a água. As da montmorilonita deixam a água passar entre elas.',
    },
    {
      pergunta: 'Um solo acinzentado, numa baixada sempre encharcada, sugere o quê?',
      opcoes: ['Muito óxido de ferro não hidratado', 'Má drenagem, com o ferro levado para o lençol', 'Solo laterítico'],
      certa: 1,
      explicacao: 'Com excesso de água, os óxidos de ferro saem do solo, e ele fica cinza.',
    },
  ],
  siga: [
    { rotulo: 'Próximo tópico', topico: 'indices', titulo: '3. Índices físicos', sub: 'Grãos, água e vazios' },
    { rotulo: 'Tópico anterior', topico: 'origem', titulo: '1. Origem dos solos', sub: 'De rocha a solo' },
    { rotulo: 'Aprender', rota: 'aprender', titulo: 'Voltar ao terreno', sub: 'Todos os tópicos' },
  ],
  referencias: [
    'Salomão, F. X. T.; Antunes, F. S. Solos em pedologia. Em: Oliveira, A. M. S.; Brito, S. N. A. (ed.). Geologia de engenharia. São Paulo: ABGE, 1998.',
    'Pinto, C. S. Curso básico de mecânica dos solos. São Paulo: Oficina de Textos, 2000.',
  ],
};
