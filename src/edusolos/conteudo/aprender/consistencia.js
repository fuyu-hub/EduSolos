export default {
  n: 4,
  titulo: 'Limites de consistência',
  sub: 'Da água ao barro',
  abertura: {
    fundo: '#d9d2ff',
    cor: '#14213d',
    fundoImagem: '#bfb3ff',
    imagemAntes: true,
    selo: ['#14213d', '#d9d2ff'],
    botao: ['#14213d', '#ffffff'],
    numero: '1911',
    corNumero: '#5b46c9',
    unidade: 'Atterberg, Suécia',
    titulo: 'Os limites vieram da agricultura',
    texto: 'Albert Atterberg, um químico sueco que estudava solos para a agricultura, propôs em 1911 as umidades que separam o sólido, o plástico e o líquido. Arthur Casagrande padronizou os ensaios depois, e o aparelho da concha leva o nome dele.',
    espaco: {
      id: '04-abertura',
      tipo: 'foto',
      prop: '1 / 1',
      desc: 'o aparelho de Casagrande numa bancada de laboratório, visto de lado, com a concha de latão, a manivela e o cinzel ao lado. Atrás, desfocado e encostado na parede, um retrato antigo em preto e branco de Albert Atterberg, em domínio público.',
    },
  },
  secoes: [
    {
      id: 'os-estados-de-consistencia',
      titulo: 'Os estados de consistência',
      blocos: [
        'A fração fina tem enorme importância no comportamento de um solo. Quanto menores as partículas, maior a superfície específica, e superfícies tão diferentes em contato com a água geram comportamentos diferentes. Um solo argiloso aparece com aspectos muito distintos conforme o teor de umidade: seco, é duro e quebradiço; com um pouco mais de água, pode ser moldado; com muita água, escorre. Esses aspectos são os estados de consistência.',
        'No **estado líquido**, o solo se comporta como um fluido denso, que escorre entre os dedos, e não tem resistência ao cisalhamento. No **estado plástico**, perde a capacidade de fluir e ganha alguma resistência; pode sofrer grandes deformações sem romper nem fissurar e é facilmente moldado. No **estado semissólido**, mostra-se quebradiço ao ser deformado, já sem comportamento plástico, mas ainda perde volume quando seca. No **estado sólido**, o volume não muda mais com a secagem.',
        'As umidades que marcam a passagem de um estado para outro são os **limites de consistência**, ou limites de Atterberg. Como dependem das partículas finas e dos seus minerais, só fazem sentido para solos finos e para a fração fina dos solos mistos. As propriedades plásticas dependem do teor de umidade, da forma das partículas, da granulometria e da composição química e mineralógica, e dois solos finos com granulometria parecida podem se comportar de modo bem diferente quando moldados à mão, por causa dos minerais.',
        {
          figura: {
            titulo: 'Os quatro estados',
            grupo: 'Estado',
            vistas: [
              {
                nome: 'Sólido',
                legenda: 'Sólido: abaixo do LC, a pastilha está dura e não perde mais volume ao secar.',
                espaco: {
                  id: '04-01a',
                  tipo: 'imagem',
                  prop: '16 / 9',
                  desc: 'a mesma amostra de argila sobre uma placa de vidro, como pastilha seca, dura, clara e com rachaduras finas. Embaixo, a régua de umidade com o LC, o LP e o LL marcados e um marcador no trecho deste estado.',
                },
              },
              {
                nome: 'Semissólido',
                legenda: 'Semissólido: entre o LC e o LP, o bastão se parte em pedaços quando é moldado. Ainda perde volume ao secar.',
                espaco: {
                  id: '04-01b',
                  tipo: 'imagem',
                  prop: '16 / 9',
                  desc: 'a mesma amostra rolada num bastão fino que se parte em pedaços ao ser moldado. Embaixo, a régua de umidade com o LC, o LP e o LL marcados e um marcador no trecho deste estado.',
                },
              },
              {
                nome: 'Plástico',
                legenda: 'Plástico: entre o LP e o LL, o solo se molda sem trincar e guarda a forma. As placas deslizam umas sobre as outras.',
                espaco: {
                  id: '04-01c',
                  tipo: 'imagem',
                  prop: '16 / 9',
                  desc: 'a mesma amostra moldada num anel liso, sem trincas, que guarda a forma. Embaixo, a régua de umidade com o LC, o LP e o LL marcados e um marcador no trecho deste estado.',
                },
              },
              {
                nome: 'Líquido',
                legenda: 'Líquido: acima do LL, o solo escorre como um fluido denso e não tem resistência ao cisalhamento.',
                espaco: {
                  id: '04-01d',
                  tipo: 'imagem',
                  prop: '16 / 9',
                  desc: 'a mesma amostra virada uma pasta brilhante que escorre pela placa inclinada. Embaixo, a régua de umidade com o LC, o LP e o LL marcados e um marcador no trecho deste estado.',
                },
              },
            ],
          },
        },
      ],
    },
    {
      id: 'por-que-a-argila-e-plastica',
      titulo: 'Por que a argila é plástica',
      blocos: [
        'Plasticidade é a propriedade que alguns materiais têm de sofrer grandes deformações sem romper, sem fissurar e sem variar de volume, sob certas condições de umidade. No solo, ela é típica das argilas e vem da forma das partículas: as placas dos argilominerais, envolvidas pela água adsorvida, podem deslizar umas em relação às outras sem precisar abrir espaço entre si. É por isso que o oleiro consegue dar forma a um vaso. Areias e siltes, de grãos volumosos, não têm essa propriedade e são chamados de não plásticos (NP).',
        'A mesma interação entre placas e água explica a **coesão**, que é a resistência que a fração argilosa dá ao solo, permitindo que ele se mantenha em torrões ou blocos, seja cortado em formas diversas e mantenha essas formas. A coesão tem três origens: a cimentação natural que aglutina os grãos; a atração exercida pela água adsorvida, de natureza molecular ou coloidal; e a pressão capilar na água entre os grãos. Esta última é chamada de **coesão aparente**, porque os meniscos se desfazem quando o solo satura ou quando a água se movimenta, e a resistência desaparece. É ela que deixa a areia úmida de praia firme o bastante para um castelo, que desaba quando seca ou quando a onda chega.',
        {
          figura: {
            titulo: 'Placas e película de água',
            grupo: 'Película',
            vistas: [
              {
                nome: 'Película fina',
                legenda: 'Película fina: as placas travam umas nas outras, a pilha trinca e se parte. É o estado semissólido.',
                espaco: {
                  id: '04-02a',
                  tipo: 'imagem',
                  prop: '16 / 9',
                  desc: 'lupa circular grande mostrando uma pilha de placas de argila com uma película de água azul bem fina entre elas; a pilha está trincada e partida.',
                },
              },
              {
                nome: 'Película média',
                legenda: 'Película média: as placas deslizam umas sobre as outras e a pilha muda de forma sem trincar. É o estado plástico.',
                espaco: {
                  id: '04-02b',
                  tipo: 'imagem',
                  prop: '16 / 9',
                  desc: 'a mesma lupa com a película de água mais grossa e a pilha de placas inclinada, deslizando umas sobre as outras sem trincar.',
                },
              },
              {
                nome: 'Película grossa',
                legenda: 'Película grossa: as placas se soltam e a pilha escorre. É o estado líquido.',
                espaco: {
                  id: '04-02c',
                  tipo: 'imagem',
                  prop: '16 / 9',
                  desc: 'a mesma lupa com muita água: as placas soltas e espalhadas, a pilha escorrendo.',
                },
              },
              {
                nome: 'Grãos de areia',
                legenda: 'Grãos de areia: com qualquer quantidade de água, os grãos rolam e se separam, mas não deslizam juntos como placas. A areia é não plástica.',
                espaco: {
                  id: '04-02d',
                  tipo: 'imagem',
                  prop: '16 / 9',
                  desc: 'a mesma lupa com grãos de areia arredondados no lugar das placas, com água nos contatos, rolando e se separando.',
                },
              },
            ],
          },
        },
      ],
    },
    {
      id: 'os-limites-de-atterberg',
      titulo: 'Os limites de Atterberg',
      blocos: [
        'Os limites foram propostos por Atterberg, um químico que estudava o comportamento dos solos do ponto de vista agronômico, e os ensaios foram padronizados por Arthur Casagrande. São três umidades.',
        'O **limite de liquidez** (LL) é o menor teor de umidade com que o solo ainda é capaz de fluir, a fronteira entre o estado plástico e o líquido. O **limite de plasticidade** (LP) é o teor de umidade em que o solo, estando no estado plástico, passa ao semissólido se perder umidade; na prática, é o menor teor de umidade com que se consegue moldar um cilindro de 3 mm de diâmetro e cerca de 10 cm de comprimento sem fissurar. O **limite de contração** (LC) é o teor de umidade da passagem do semissólido para o sólido: o máximo teor de umidade a partir do qual uma redução da umidade não diminui mais o volume do solo.',
        'O que acontece na secagem ajuda a entender os três. Partindo de uma argila acima do LL, a água que evapora sai dos vazios e o volume do solo diminui na mesma medida, com o solo ainda saturado. Passa-se pelo LL e pelo LP com o volume caindo. Ao chegar ao LC, os grãos já estão encostados e não há mais como o solo encolher: a água que sai a partir daí dá lugar ao ar, e o volume fica constante.',
        'Durante a secagem, os meniscos capilares se retraem e a pressão capilar aumenta. Quando essas tensões ultrapassam a resistência à tração da argila, aparecem as rachaduras hexagonais vistas na superfície de lagos, açudes e pântanos secos.',
        'O LL pode variar de 0 a 1000 %, mas a maioria dos solos tem LL abaixo de 100 %. O LP pode ir de 0 a mais de 100 %, mas na maioria dos solos fica abaixo de 40 %.',
        {
          figura: {
            titulo: 'Secando a amostra',
            grupo: 'Momento da secagem',
            vistas: [
              {
                nome: 'Acima do LL',
                legenda: 'Acima do LL, a pastilha ainda escorre um pouco. Cada grama de água que evapora sai dos vazios, e o volume cai na mesma medida.',
                espaco: {
                  id: '04-03a',
                  tipo: 'imagem',
                  prop: '16 / 9',
                  desc: 'pastilha de argila molhada numa cápsula, ainda escorrendo um pouco, com gotas evaporando. Ao lado, um gráfico simples de volume da pastilha contra a umidade, uma reta inclinada até o LC e horizontal depois dele, com um ponto no momento mostrado.',
                },
              },
              {
                nome: 'Entre o LL e o LP',
                legenda: 'Passou do LL para o estado plástico. A pastilha continua encolhendo e continua saturada.',
                espaco: {
                  id: '04-03b',
                  tipo: 'imagem',
                  prop: '16 / 9',
                  desc: 'a mesma pastilha mais firme e um pouco menor, ainda escura e brilhante. Ao lado, um gráfico simples de volume da pastilha contra a umidade, uma reta inclinada até o LC e horizontal depois dele, com um ponto no momento mostrado.',
                },
              },
              {
                nome: 'Entre o LP e o LC',
                legenda: 'Passou do LP para o semissólido. Ainda encolhe: o volume perdido é igual ao volume de água que sai.',
                espaco: {
                  id: '04-03c',
                  tipo: 'imagem',
                  prop: '16 / 9',
                  desc: 'a mesma pastilha ainda menor, fosca, descolando da borda da cápsula. Ao lado, um gráfico simples de volume da pastilha contra a umidade, uma reta inclinada até o LC e horizontal depois dele, com um ponto no momento mostrado.',
                },
              },
              {
                nome: 'Abaixo do LC',
                legenda: 'No LC os grãos já estão encostados. A água que sai dá lugar ao ar, o volume fica constante, a pastilha clareia e abre rachaduras hexagonais.',
                espaco: {
                  id: '04-03d',
                  tipo: 'imagem',
                  prop: '16 / 9',
                  desc: 'a mesma pastilha com o tamanho final, mais clara e com rachaduras hexagonais. Ao lado, um gráfico simples de volume da pastilha contra a umidade, uma reta inclinada até o LC e horizontal depois dele, com um ponto no momento mostrado.',
                },
              },
            ],
          },
        },
        {
          figura: {
            espaco: {
              id: '04-04',
              tipo: 'foto',
              prop: '16 / 7',
              desc: 'rachaduras hexagonais no fundo de um açude seco, vistas de cima, com uma bota ou uma régua para dar a escala',
            },
          },
        },
      ],
    },
    {
      id: 'como-se-acha-o-ll-o-lp-e-o-lc',
      titulo: 'Como se acha o LL, o LP e o LC',
      blocos: [
        'O **limite de liquidez** é determinado no aparelho de Casagrande (NBR 6459). Uma pasta de solo é espalhada na concha, e com um cinzel abre-se uma ranhura no meio dela. Gira-se a manivela a duas voltas por segundo, e a cada volta a concha sobe e cai de uma altura de 1 cm sobre a base. Conta-se o número de golpes até que as bordas da ranhura se unam ao longo de 13 mm. O ensaio é repetido com pelo menos quatro teores de umidade diferentes, e os pontos de umidade pelo logaritmo do número de golpes ficam aproximadamente numa reta. O LL é a umidade que corresponde a 25 golpes nessa reta.',
        'O **limite de plasticidade** é determinado rolando uma pequena porção de solo com a palma da mão sobre uma placa de vidro esmerilhada (NBR 7180), até formar um cilindro com 3 mm de diâmetro, conferido com um gabarito. Se o cilindro chega a 3 mm sem se partir, o solo está úmido demais e continua secando nas mãos; quando ele começa a se fragmentar exatamente nesse diâmetro, a umidade é medida. O procedimento é repetido cinco vezes, e o LP é a média, desprezando as umidades que se afastam mais de 5 % dela.',
        'O **limite de contração** é obtido moldando uma pastilha de solo com umidade acima do LL e secando-a até o volume parar de mudar. Medem-se a massa e o volume da pastilha seca e, com o peso específico dos grãos, calcula-se a umidade em que os vazios da pastilha seca estariam cheios de água: essa é a umidade do LC.',
        'Os resultados são sensíveis ao preparo da amostra. Mitchell e Sitar (1982) mostram um solo que, secado parcialmente ao ar antes do ensaio, teve o LL reduzido de 245 % para 217 %, e que, completamente seco ao ar, ficou não plástico, sem recuperar a plasticidade nem depois de sete dias imerso em água. O tempo de manipulação da pasta também conta: misturar por mais tempo pode aumentar o LL.',
        {
          figura: {
            selo: 'Imagens',
            titulo: 'Os três ensaios',
            largo: true,
            itens: [
              {
                espaco: {
                  id: '04-05',
                  tipo: 'imagem',
                  arquivo: '04-05.jpg',
                  prop: '2400 / 1370',
                  desc: 'aparelho de Casagrande visto de cima e de lado, com a pasta de solo na concha, o sulco aberto pelo cinzel e, num detalhe, o sulco fechado em 13 mm depois dos golpes.',
                },
                nome: 'Limite de liquidez',
              },
              {
                espaco: {
                  id: '04-06',
                  tipo: 'imagem',
                  prop: '1 / 1',
                  desc: 'mão rolando um cilindro de solo sobre a placa de vidro esmerilhada, ao lado do gabarito de 3 mm; num detalhe, o cilindro começando a se fragmentar nesse diâmetro.',
                },
                nome: 'Limite de plasticidade',
              },
              {
                espaco: {
                  id: '04-07',
                  tipo: 'imagem',
                  prop: '16 / 9',
                  desc: 'a mesma pastilha antes e depois de secar, lado a lado: úmida, escura e maior; seca, clara, menor e rachada.',
                },
                nome: 'Limite de contração',
              },
            ],
          },
        },
        {
          figura: {
            selo: 'Animação',
            titulo: 'Os ensaios em movimento',
            grupo: 'Ensaio',
            vistas: [
              {
                nome: 'Limite de liquidez',
                legenda: 'A concha cai 1 cm a cada golpe. Quando a ranhura fecha 13 mm no fundo com 25 golpes, a umidade da pasta é o LL.',
                espaco: {
                  id: '04-anim-ll',
                  tipo: 'video',
                  arquivo: '04-anim-ll.mp4',
                  prop: '16 / 9',
                  desc: 'animação do ensaio de limite de liquidez: a concha do aparelho de Casagrande bate 25 vezes e a ranhura na pasta de solo se fecha no fundo.',
                },
              },
              {
                nome: 'Limite de plasticidade',
                legenda: 'O rolinho afina até a espessura do gabarito, de 3 mm. Quando se parte nesse diâmetro, a umidade do solo é o LP.',
                espaco: {
                  id: '04-anim-lp',
                  tipo: 'animacao',
                  prop: '16 / 9',
                  desc: 'animação do ensaio de limite de plasticidade: a mão rola o cilindro de solo na placa de vidro até ele chegar a 3 mm e se partir.',
                },
              },
            ],
            atalho: { rota: 'ensaiar', texto: 'Ver o ensaio no laboratório' },
          },
        },
      ],
    },
    {
      id: 'ip-e-ic',
      titulo: 'IP e IC',
      blocos: [
        'O **índice de plasticidade** (IP) é a diferença entre o LL e o LP, ou seja, a largura da faixa de umidade em que o solo está no estado plástico. Fisicamente, representa a quantidade de água que seria preciso acrescentar a um solo para ele passar do estado plástico ao líquido. Quanto maior o IP, mais compressível tende a ser a argila. Solos granulares não têm plasticidade e são registrados como NP.',
        'Pela escala que o EduSolos usa, o solo é não plástico (NP) quando não tem IP; ligeiramente plástico com IP de 1 a 5 %; de plasticidade baixa de 5 a 10 %; média de 10 a 20 %; alta de 20 a 40 %; e muito alta acima de 40 %.',
        'O IP diz o tamanho da faixa plástica, mas não diz onde o solo está dentro dela. Para isso serve o **índice de consistência** (IC), que compara a umidade natural do solo com os limites: vale 1 quando a umidade está no LP e 0 quando está no LL. Quanto mais perto do LL, mais mole a argila. As classes são: IC abaixo de 0, argila muito mole (a umidade já passou do LL); de 0 a 0,5, mole; de 0,5 a 0,75, média; de 0,75 a 1,0, rija; acima de 1,0, dura.',
        'A consistência de uma argila também pode ser descrita pela resistência que ela oferece:',
        {
          tabela: {
            cab: ['Consistência', 'Resistência (kPa)'],
            linhas: [
              ['Muito mole', 'Menos de 25'],
              ['Mole', '25 a 50'],
              ['Média', '50 a 100'],
              ['Rija', '100 a 200'],
              ['Muito rija', '200 a 400'],
              ['Dura', 'Mais de 400'],
            ],
          },
        },
        {
          figura: {
            titulo: 'Duas encostas',
            grupo: 'Umidade de campo',
            vistas: [
              {
                nome: 'Tempo seco (15 %)',
                legenda: 'No tempo seco, as duas encostas estão abaixo do LP, com IC acima de 1: duras e trincadas na superfície.',
                espaco: {
                  id: '04-08a',
                  tipo: 'imagem',
                  prop: '16 / 9',
                  desc: 'duas encostas de argila lado a lado, solo A (LL de 50 %, LP de 30 %) e solo B (LL de 35 %, LP de 25 %), cada uma com uma casa no topo. Embaixo, a régua de cada solo com o LP, o LL e a umidade de campo marcada. Sol forte; as duas encostas duras e trincadas na superfície; a umidade de 15 % abaixo do LP nas duas réguas.',
                },
              },
              {
                nome: 'Umidade de 30 %',
                legenda: 'Com 30 % de umidade, o solo A está no LP e é rijo; o solo B está a meio caminho do LL e é mole. A encosta B corre mais risco, porque está mais perto do estado líquido.',
                espaco: {
                  id: '04-08b',
                  tipo: 'imagem',
                  prop: '16 / 9',
                  desc: 'duas encostas de argila lado a lado, solo A (LL de 50 %, LP de 30 %) e solo B (LL de 35 %, LP de 25 %), cada uma com uma casa no topo. Embaixo, a régua de cada solo com o LP, o LL e a umidade de campo marcada. Tempo nublado; a encosta B mais escura e amolecida; a umidade de 30 % no LP do solo A e no meio entre o LP e o LL do solo B.',
                },
              },
              {
                nome: 'Depois da chuva (45 %)',
                legenda: 'Depois da chuva, a umidade passa do LL do solo B, que começa a escorrer como corrida de lama. O solo A, com LL de 50 %, ainda está no estado plástico.',
                espaco: {
                  id: '04-08c',
                  tipo: 'imagem',
                  prop: '16 / 9',
                  desc: 'duas encostas de argila lado a lado, solo A (LL de 50 %, LP de 30 %) e solo B (LL de 35 %, LP de 25 %), cada uma com uma casa no topo. Embaixo, a régua de cada solo com o LP, o LL e a umidade de campo marcada. Chuva; a encosta B escorrendo como corrida de lama e a encosta A inteira; a umidade de 45 % além do LL do solo B e ainda abaixo do LL do solo A.',
                },
              },
            ],
          },
        },
      ],
    },
    {
      id: 'atividade',
      titulo: 'Atividade',
      blocos: [
        'Dois solos com a mesma porcentagem de argila podem ter plasticidades muito diferentes, porque a força com que a argila dá plasticidade e coesão ao solo depende do argilomineral. Essa capacidade é medida pela **atividade**, que divide o IP pela porcentagem da fração argila (partículas menores que 0,002 mm).',
        'Skempton classificou as argilas em inativas (atividade abaixo de 0,75), normais (de 0,75 a 1,25) e ativas (acima de 1,25). Os valores típicos acompanham os argilominerais vistos no tópico 2: de 0,4 a 0,5 na caulinita, de 0,5 a 1,0 na ilita e de 1,0 a 7,0 na montmorilonita.',
        'Na prática, isso quer dizer que uma amostra com muita areia e silte na granulometria ainda pode se comportar como solo coesivo, se a pouca argila que ela tem for ativa. E uma argila muito ativa é um sinal de alerta para solos expansivos.',
        {
          figura: {
            titulo: 'Escolha a argila',
            grupo: 'Amostra',
            vistas: [
              {
                nome: '60 % de caulinita',
                legenda: 'Valores típicos de cada mineral, para estudo. Mesmo com 60 % de argila, a caulinita é inativa e o IP fica em cerca de 27 %.',
                espaco: {
                  id: '04-09a',
                  tipo: 'imagem',
                  prop: '16 / 9',
                  desc: 'amostra com 60 % de caulinita, placas grossas e empilhadas na lupa. Uma barra de composição mostra a fração de argila, e uma régua de atividade (inativa, normal, ativa) tem o marcador desta amostra. Lupa com as placas do mineral.',
                },
              },
              {
                nome: '30 % de ilita',
                legenda: 'Valores típicos de cada mineral, para estudo. A ilita é uma argila normal: com 30 % de argila, o IP fica em cerca de 23 %.',
                espaco: {
                  id: '04-09b',
                  tipo: 'imagem',
                  prop: '16 / 9',
                  desc: 'amostra com 30 % de ilita, placas médias na lupa. Uma barra de composição mostra a fração de argila, e uma régua de atividade (inativa, normal, ativa) tem o marcador desta amostra. Lupa com as placas do mineral.',
                },
              },
              {
                nome: '20 % de montmorilonita',
                legenda: 'Valores típicos de cada mineral, para estudo. Com só 20 % de montmorilonita, o IP chega a 60 %, mais que o dobro do IP da amostra com 60 % de caulinita.',
                espaco: {
                  id: '04-09c',
                  tipo: 'imagem',
                  prop: '16 / 9',
                  desc: 'amostra com 20 % de montmorilonita, placas muito finas com água entre elas na lupa. Uma barra de composição mostra a fração de argila, e uma régua de atividade (inativa, normal, ativa) tem o marcador desta amostra. Lupa com as placas do mineral.',
                },
              },
            ],
          },
        },
      ],
    },
    {
      id: 'sensibilidade-e-tixotropia',
      titulo: 'Sensibilidade e tixotropia',
      blocos: [
        'Algumas argilas floculadas e saturadas perdem boa parte da resistência quando são manuseadas ou amolgadas, isto é, quando sua estrutura é desfeita sem mudar a umidade. Essa perda é a **sensibilidade**, ou sensitividade. Ela se explica pela estrutura: o castelo de cartas da argila floculada tem muitos vazios cheios de água e se mantém pelos contatos entre as placas. Quando esses contatos são desfeitos, as placas perdem o arranjo e a argila fica muito mais fraca.',
        'Em algumas argilas, a resistência perdida volta com o tempo, em repouso. Essa perda seguida de recuperação da resistência coesiva é a **tixotropia**, e acontece porque a estrutura das camadas de água adsorvida em volta das partículas é destruída ao remexer e depois se reorganiza. A bentonita, rica em montmorilonita, é o exemplo clássico.',
        {
          figura: {
            titulo: 'Remexa a argila',
            grupo: 'Situação',
            vistas: [
              {
                nome: 'Bentonita intacta',
                legenda: 'Argila intacta: o castelo de cartas da estrutura floculada sustenta o cubo.',
                espaco: {
                  id: '04-10a',
                  tipo: 'imagem',
                  prop: '16 / 9',
                  desc: 'um cubo de bentonita intacta sustentando um peso pequeno em cima, firme. Lupa com a estrutura das placas. Placas em castelo de cartas.',
                },
              },
              {
                nome: 'Bentonita amolgada',
                legenda: 'Amolgada, sem mudar a umidade, a estrutura se desmancha, o cubo cede e a resistência cai. Essa perda é a sensibilidade.',
                espaco: {
                  id: '04-10b',
                  tipo: 'imagem',
                  prop: '16 / 9',
                  desc: 'a mesma bentonita depois de amassada à mão, com a mesma umidade: o cubo cede e se deforma sob o mesmo peso. Lupa com a estrutura das placas. Placas desarrumadas.',
                },
              },
              {
                nome: 'Bentonita em repouso',
                legenda: 'Depois de dias em repouso, a bentonita reorganiza a estrutura e recupera boa parte da resistência: é a tixotropia.',
                espaco: {
                  id: '04-10c',
                  tipo: 'imagem',
                  prop: '16 / 9',
                  desc: 'a mesma bentonita depois de dias em repouso, com um calendário pequeno ao lado: o cubo volta a sustentar o peso. Lupa com a estrutura das placas. Placas reorganizadas.',
                },
              },
              {
                nome: 'Argila sensível em repouso',
                legenda: 'A argila sensível sem tixotropia recupera pouco da resistência com o tempo.',
                espaco: {
                  id: '04-10d',
                  tipo: 'imagem',
                  prop: '16 / 9',
                  desc: 'um cubo de argila sensível depois de amolgado e de dias em repouso, com o calendário: o cubo continua mole sob o peso. Lupa com a estrutura das placas. Placas ainda desarrumadas.',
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
      nome: 'Oleiro moldando argila numa olaria da região',
      secao: 'Por que a argila é plástica',
      espaco: { id: '04-foto1', tipo: 'foto', prop: '4 / 3' },
    },
    {
      nome: 'Rachaduras hexagonais no fundo de um açude seco',
      secao: 'Os limites de Atterberg',
      espaco: { id: '04-foto2', tipo: 'foto', prop: '4 / 3' },
    },
    {
      nome: 'Aparelho de Casagrande e placa de vidro do laboratório',
      secao: 'Como se acha o LL, o LP e o LC',
      espaco: { id: '04-foto3', tipo: 'foto', prop: '4 / 3' },
    },
    {
      nome: 'Corrida de lama em encosta argilosa depois de chuva',
      secao: 'IP e IC',
      espaco: { id: '04-foto4', tipo: 'foto', prop: '4 / 3' },
    },
    {
      nome: 'Lama bentonítica na escavação de estacas ou parede diafragma',
      secao: 'Sensibilidade e tixotropia',
      espaco: { id: '04-foto5', tipo: 'foto', prop: '4 / 3' },
    },
  ],
  teste: [
    {
      pergunta: 'Uma argila tem LL de 50 % e LP de 30 %. Com umidade de 40 %, em que estado ela está?',
      opcoes: ['Semissólido', 'Plástico', 'Líquido'],
      certa: 1,
      explicacao: 'A umidade de 40 % fica entre o LP e o LL. O IP é 20 % e o IC é 0,5.',
    },
    {
      pergunta: 'Uma argila foi descrita na sondagem como “de consistência mole”. No laboratório, deu umidade de 53 %, LL de 75 % e LP de 40 %. A descrição está certa?',
      opcoes: ['Sim, a argila é mole', 'Não, a consistência é média', 'Não, a argila é dura'],
      certa: 1,
      explicacao: 'A umidade fica mais perto do LP que do LL, e o IC passa de 0,5.',
    },
    {
      pergunta: 'O que acontece quando uma argila abaixo do LC continua secando?',
      opcoes: ['O volume não diminui mais', 'Ela volta ao estado plástico', 'O volume diminui mais rápido'],
      certa: 0,
      explicacao: 'Abaixo do LC, a água que sai dá lugar ao ar, e o volume fica constante.',
    },
    {
      pergunta: 'Um solo tem IP de 12 %. Pela escala do EduSolos, a plasticidade dele é:',
      opcoes: ['Baixa', 'Média', 'Alta'],
      certa: 1,
      explicacao: 'Um IP de 10 a 20 % indica plasticidade média. Acima de 20 %, ela já é alta.',
    },
    {
      pergunta: 'Um solo tem 20 % de argila e IP de 40 %. Como é a atividade da argila?',
      opcoes: ['Inativa', 'Normal', 'Ativa'],
      certa: 2,
      explicacao: 'A atividade dá 2, acima de 1,25. Uma argila assim faz suspeitar de montmorilonita.',
    },
    {
      pergunta: 'Uma argila remexida perde resistência e, depois de dias em repouso, recupera parte dela. Como se chama isso?',
      opcoes: ['Tixotropia', 'Colapso', 'Contração'],
      certa: 0,
      explicacao: 'Na tixotropia a estrutura se refaz com o tempo. A perda ao amolgar, sozinha, é a sensibilidade.',
    },
  ],
  siga: [
    { rotulo: 'Ensaiar', rota: 'ensaiar', titulo: 'Limite de liquidez e de plasticidade', sub: 'Faça os ensaios na bancada' },
    { rotulo: 'Calcular', rota: 'indices', titulo: 'Índices e limites', sub: 'IP, IC e atividade com seus dados' },
    { rotulo: 'Tópico anterior', topico: 'indices', titulo: '3. Índices físicos', sub: 'Grãos, água e vazios' },
    { rotulo: 'Próximo tópico', topico: 'classificacao', titulo: '5. Granulometria e classificação', sub: 'Dar nome ao solo' },
  ],
  referencias: [
    'ABNT. NBR 6459: Solo: determinação do limite de liquidez. Rio de Janeiro, 2016.',
    'ABNT. NBR 7180: Solo: determinação do limite de plasticidade. Rio de Janeiro, 2016.',
    'Mitchell, J. K.; Sitar, N. Engineering properties of tropical residual soils. Em: ASCE Specialty Conference on Engineering and Construction in Tropical and Residual Soils. Honolulu, 1982.',
    'Skempton, A. W. The colloidal activity of clays. Em: 3rd International Conference on Soil Mechanics and Foundation Engineering. Zurique, 1953.',
    'Pinto, C. S. Curso básico de mecânica dos solos. São Paulo: Oficina de Textos, 2000.',
  ],
};
