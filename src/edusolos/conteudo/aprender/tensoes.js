export default {
  n: 7,
  titulo: 'Tensões no solo',
  sub: 'O peso que ele carrega',
  abertura: {
    fundo: '#8fc8f5',
    cor: '#14213d',
    fundoImagem: '#d6ecfb',
    selo: ['#14213d', '#8fc8f5'],
    botao: ['#14213d', '#ffffff'],
    numero: '50 cm',
    corNumero: '#1d4fc4',
    unidade: 'por ano, em alguns bairros',
    titulo: 'Uma cidade que afunda',
    texto: 'Partes da Cidade do México afundam quase 50 cm por ano. A água bombeada do subsolo baixa a pressão neutra, a tensão efetiva na argila sobe e o solo se comprime. No século 20, foram vários metros.',
    fonte: 'Fonte: revista Eos, da União Geofísica Americana.',
    espaco: {
      id: '07-abertura',
      tipo: 'foto',
      prop: '3 / 4',
      desc: 'na Cidade do México, a boca de um poço antigo que hoje fica bem acima do chão, com degraus acrescentados em volta; ou a escadaria do Monumento à Independência, que precisou de degraus novos porque o terreno em volta afundou. Usar foto do Wikimedia Commons com autor e licença.',
    },
  },
  secoes: [
    {
      id: 'tensoes-num-meio-de-graos',
      titulo: 'Tensões num meio de grãos',
      blocos: [
        'Para prever recalques, calcular empuxos sobre muros e avaliar a capacidade de carga de uma fundação, é preciso saber que tensões atuam no solo. Elas vêm de duas origens: o peso próprio do solo e as mudanças de carregamento, seja por escavação, que alivia tensões, seja por cargas aplicadas na superfície.',
        'O solo não é um meio contínuo. As forças passam de grão em grão, pelos pontos de contato, e parte delas é suportada pela água dos vazios. Em areias e siltes, os contatos são diretos entre os minerais. Nas argilas, as partículas são tantas e tão pequenas que as forças em cada contato são minúsculas e podem ser transmitidas através da água adsorvida. Como é impossível conhecer a força e a direção em cada contato, a engenharia substitui essas forças pelo conceito de tensão: a soma das forças num plano dividida pela área total desse plano, incluindo os vazios. Com isso, o solo passa a ser tratado como contínuo.',
        'As tensões assim definidas são muito menores que as tensões reais nos contatos. As áreas de contato são bem menores que 1 % da área total, e nelas as tensões podem chegar a cerca de 700 MPa, enquanto nos problemas de engenharia de solos as tensões raramente passam de 1 MPa.',
        {
          figura: {
            titulo: 'Do grão à tensão',
            grupo: 'Vista',
            vistas: [
              {
                nome: 'Os contatos',
                legenda: 'As forças passam de grão em grão, pelos contatos, e parte delas é suportada pela água dos vazios.',
                espaco: {
                  id: '07-01a',
                  tipo: 'imagem',
                  prop: '16 / 9',
                  desc: 'um pequeno volume de areia em corte, com os grãos desenhados um a um, setinhas vermelhas nos pontos de contato mostrando forças em direções diferentes e água azul nos vazios.',
                },
              },
              {
                nome: 'A placa',
                legenda: 'Num plano qualquer, cada força de contato tem uma parte normal e uma parte tangencial ao plano.',
                espaco: {
                  id: '07-01b',
                  tipo: 'imagem',
                  prop: '16 / 9',
                  desc: 'o mesmo volume atravessado por um plano horizontal, com as forças dos contatos decompostas numa componente normal e outra tangencial ao plano.',
                },
              },
              {
                nome: 'O meio contínuo',
                legenda: 'Somando as forças e dividindo pela área total, com os vazios, o solo passa a ser tratado como contínuo, com tensão normal e tensão cisalhante.',
                espaco: {
                  id: '07-01c',
                  tipo: 'imagem',
                  prop: '16 / 9',
                  desc: 'o mesmo volume como um bloco liso cor de areia, com duas setas uniformes no plano: uma normal (tensão normal) e uma paralela (tensão cisalhante).',
                },
              },
            ],
          },
        },
      ],
    },
    {
      id: 'o-peso-do-que-esta-em-cima',
      titulo: 'O peso do que está em cima',
      blocos: [
        'Num terreno de superfície horizontal, aceita-se que no plano horizontal a uma certa profundidade só atuam tensões normais, sem tensões cisalhantes. A tensão vertical é, portanto, uma tensão principal. Ela vale o peso de tudo o que está acima daquele plano, por unidade de área: grãos, água e o que mais estiver na superfície. É a **tensão total**, também chamada de tensão geostática quando vem só do peso próprio.',
        'Num solo de uma camada só, a tensão total cresce linearmente com a profundidade, na proporção do peso específico do solo. Num terreno com várias camadas, cada camada soma a sua parcela, o produto do seu peso específico pela sua espessura, e o diagrama de tensões com a profundidade vira uma linha quebrada, mais inclinada nas camadas mais pesadas. Essas tensões atingem valores consideráveis: a 26 m de profundidade, num perfil típico, a tensão total passa de 480 kPa.',
        {
          figura: {
            titulo: 'O diagrama da tensão total',
            espaco: {
              id: '07-02',
              tipo: 'grafico',
              prop: '16 / 9',
              desc: 'Gráfico gerado no EduSolos (Calcular, Tensões geostáticas, botão Baixar gráfico): perfil com areia fina de 0 a 10 m (19 kN/m³), areia média de 10 a 14 m (17 kN/m³) e argila dura de 14 a 26 m (19 kN/m³), sem nível d’água, com o diagrama da tensão total chegando a 190, 258 e 486 kPa nas mudanças de camada.',
            },
          },
        },
      ],
    },
    {
      id: 'a-agua-nos-poros-e-a-tensao-efetiva',
      titulo: 'A água nos poros e a tensão efetiva',
      blocos: [
        'Abaixo do nível d’água, os vazios estão cheios de água, e essa água está sob pressão. É uma pressão hidrostática, que depende só da distância até o nível d’água e não da porosidade do solo. Ela recebe o nome de **pressão neutra**, ou poropressão.',
        'Terzaghi observou que a tensão total num plano tem duas parcelas: uma transmitida pelos contatos entre os grãos, que chamou de **tensão efetiva**, e outra transmitida pela água, a pressão neutra. A tensão efetiva é, portanto, a tensão total menos a pressão neutra. Em seus experimentos, ele viu que mudar a tensão total e a pressão neutra na mesma medida não alterava o volume nem a resistência do solo; mas qualquer mudança na tensão efetiva, mesmo com a tensão total constante, fazia o solo mudar de volume. Daí o **princípio das tensões efetivas**: todos os efeitos mensuráveis das variações de tensão no solo, como compressão, distorção e resistência ao cisalhamento, se devem às variações da tensão efetiva.',
        'Pinto (2000) ilustra o princípio com uma esponja cúbica de 10 cm de aresta num recipiente com água até o topo. Colocando sobre ela um peso de 10 N, a tensão aplicada é de 1 kPa, e a esponja se deforma, expulsando água. Se, em vez do peso, o nível d’água subir 10 cm, a tensão total sobre a esponja aumenta os mesmos 1 kPa, mas ela não se deforma, porque a pressão da água atua em todas as direções e a estrutura não sente a mudança. Por isso o acréscimo é chamado de neutro, e daí vem o nome pressão neutra.',
        'Abaixo do nível d’água, a tensão efetiva também pode ser obtida diretamente com o **peso específico submerso**, que é o peso específico saturado menos o da água. Ele é o menor de todos os pesos específicos do solo, porque os grãos submersos recebem o empuxo da água. É pelo mesmo motivo que um navio de muitas toneladas flutua, enquanto um grão de areia afunda, mas pesa menos dentro d’água do que fora dela.',
        'Um perfil pode ter mais de um nível d’água. Quando uma camada de argila impermeável separa duas camadas de areia, pode se formar acima dela um lençol suspenso, também chamado de empoleirado, e o diagrama de pressões neutras e de tensões efetivas fica descontínuo no contato com a argila.',
        {
          figura: {
            titulo: 'A esponja de Terzaghi',
            grupo: 'Situação',
            vistas: [
              {
                nome: 'Em repouso',
                legenda: 'Em repouso, as tensões na esponja vêm do seu peso e da pressão da água.',
                espaco: {
                  id: '07-03a',
                  tipo: 'imagem',
                  prop: '16 / 9',
                  desc: 'recipiente de vidro com uma esponja cúbica amarela de 10 cm no fundo e água até o topo da esponja. Um mostrador com duas barras, “tensão total” e “tensão efetiva”.',
                },
              },
              {
                nome: 'Peso em cima',
                legenda: 'Um peso de 10 N aplica 1 kPa. A esponja se deforma e expulsa água: o acréscimo foi de tensão efetiva.',
                espaco: {
                  id: '07-03b',
                  tipo: 'imagem',
                  prop: '16 / 9',
                  desc: 'o mesmo recipiente com um bloco metálico de 10 N sobre a esponja, que ficou visivelmente mais baixa, com gotas e setinhas de água saindo dos lados. No mostrador, as duas barras sobem.',
                },
              },
              {
                nome: 'Mais água',
                legenda: 'Subir a água 10 cm também acrescenta 1 kPa, mas a esponja não se deforma: a pressão da água atua em todas as direções. O acréscimo foi neutro.',
                espaco: {
                  id: '07-03c',
                  tipo: 'imagem',
                  prop: '16 / 9',
                  desc: 'o mesmo recipiente com o nível d’água 10 cm mais alto e a esponja com a mesma altura do repouso, com pequenas setas azuis apertando a esponja igualmente de todos os lados. No mostrador, só a barra da tensão total sobe.',
                },
              },
            ],
          },
        },
        {
          figura: {
            titulo: 'Três diagramas lado a lado',
            espaco: {
              id: '07-04',
              tipo: 'grafico',
              prop: '16 / 9',
              desc: 'Gráfico gerado no EduSolos (Calcular, Tensões geostáticas, botão Baixar gráfico): o mesmo perfil com o nível d’água a 1 m (19 kN/m³ acima dele; 22, 20 e 22 kN/m³ saturados abaixo), com os diagramas de tensão total, pressão neutra e tensão efetiva lado a lado.',
            },
          },
        },
      ],
    },
    {
      id: 'quando-o-nivel-d-agua-muda',
      titulo: 'Quando o nível d’água muda',
      blocos: [
        'Como a tensão efetiva depende da pressão da água, qualquer mudança no nível d’água muda o estado de tensões do solo, mesmo sem nenhuma carga nova. Quando o nível d’água é rebaixado, a pressão neutra diminui; se o solo continua praticamente saturado, a tensão total quase não muda, e a tensão efetiva aumenta. Num perfil de areia sobre argila mole, rebaixar o lençol alguns metros pode quase dobrar a tensão efetiva no meio da argila.',
        'Pelo princípio das tensões efetivas, esse aumento produz deformações no solo, que podem comprometer obras vizinhas. Por isso o rebaixamento do lençol precisa ser analisado com cuidado quando é feito durante uma obra, como na construção de um subsolo, ou quando se explora um aquífero para abastecimento. No Recife, onde há camadas espessas de argila mole, a perfuração de poços tem causado subsidência do terreno em algumas áreas, além de outros problemas ambientais.',
        {
          figura: {
            titulo: 'Rebaixando o lençol',
            grupo: 'Momento',
            vistas: [
              {
                nome: 'Antes',
                legenda: 'Antes do rebaixamento, a água dos poros carrega parte do peso do terreno.',
                espaco: {
                  id: '07-05a',
                  tipo: 'imagem',
                  prop: '16 / 9',
                  desc: 'corte urbano com dois prédios vizinhos, uma escavação para subsolo entre eles e ponteiras de rebaixamento em volta, com o nível d’água alto, perto da superfície. No canto, um ponto A na argila com as barras de pressão neutra e de tensão efetiva.',
                },
              },
              {
                nome: 'Depois do rebaixamento',
                legenda: 'Com o rebaixamento, a pressão neutra cai, a tensão efetiva sobe e a argila se comprime, levando os prédios vizinhos junto.',
                espaco: {
                  id: '07-05b',
                  tipo: 'imagem',
                  prop: '16 / 9',
                  desc: 'a mesma cena com o nível d’água em forma de cone descendo para as ponteiras, a argila sob os prédios levemente comprimida, pequenas trincas no prédio mais próximo e setas de recalque. No ponto A, pressão neutra menor e tensão efetiva maior.',
                },
              },
            ],
          },
        },
      ],
    },
    {
      id: 'as-tensoes-horizontais',
      titulo: 'As tensões horizontais',
      blocos: [
        'No caso geostático, a tensão efetiva horizontal num ponto é proporcional à tensão efetiva vertical. A razão entre elas é o **coeficiente de empuxo em repouso** (K0), obtido experimentalmente. Ele varia de cerca de 0,3 a 3, conforme o tipo de solo, a história de tensões e a plasticidade. Valores típicos: areia fofa, 0,50; areia densa, 0,40; argila de baixa plasticidade, 0,50; argila muito plástica, 0,65. Em argilas pré-adensadas e em solos compactados, o K0 passa de 1, ou seja, a tensão horizontal é maior que a vertical.',
        'O K0 volta a aparecer no tópico de empuxo, quando um muro impede o solo de se deslocar.',
        {
          figura: {
            titulo: 'O elemento de solo e suas tensões',
            espaco: {
              id: '07-06',
              tipo: 'imagem',
              prop: '16 / 8',
              desc: 'um pequeno cubo de solo dentro de um corte de terreno horizontal, ampliado numa lupa, com setas verticais grandes em cima e embaixo e setas horizontais menores nas faces. Ao lado, três cubos menores com setas laterais de tamanhos diferentes: areia densa (menores), argila muito plástica (um pouco maiores) e argila pré-adensada (maiores que as verticais).',
            },
          },
        },
      ],
    },
    {
      id: 'a-agua-que-sobe-capilaridade',
      titulo: 'A água que sobe: capilaridade',
      blocos: [
        'Na superfície de contato com o ar, a água se comporta de modo diferente do seu interior, por causa da orientação das moléculas que ficam ali. Essa superfície tem uma **tensão superficial**, que funciona como uma membrana esticada. Quando a água encosta num sólido, as forças de adesão curvam a sua superfície, formando um menisco. Num tubo de vidro fino mergulhado em água, ela sobe até uma altura de equilíbrio, em que o peso da coluna é sustentado pela tensão superficial ao longo da borda do menisco. Quanto mais fino o tubo, mais alto a água sobe.',
        'Os vazios do solo funcionam como tubos capilares irregulares. Acima do nível d’água forma-se uma **franja capilar**, uma faixa em que o solo pode estar saturado ou quase saturado, embora fique acima do lençol. A altura dessa franja é tanto maior quanto mais fino o solo: vai de poucos centímetros nos pedregulhos a vários metros nas argilas. A fórmula empírica de Hazen dá uma estimativa grosseira dessa altura a partir do índice de vazios e do diâmetro efetivo D10.',
        'O grau de saturação na franja depende da história do solo. Num solo seco que entra em contato com a água, a água sobe menos e o solo fica menos saturado do que num solo que estava saturado e teve o nível d’água rebaixado, porque este último mantém presa muita água nos vazios.',
        'Na zona capilar, a água está tracionada: a pressão neutra é negativa, com valor igual ao de uma coluna d’água da altura até o nível d’água, só que com sinal trocado. Como a tensão efetiva é a total menos a pressão neutra, na franja capilar a tensão efetiva fica **maior** que a total. Esse ganho é a coesão aparente vista no tópico 4: é ele que deixa um talude de areia úmida em pé e que some quando o solo satura ou seca.',
        {
          figura: {
            titulo: 'Tubos e solo',
            grupo: 'Vista',
            vistas: [
              {
                nome: 'Tubos de vidro',
                legenda: 'Quanto mais fino o tubo, mais alto a água sobe, sustentada pela tensão superficial no menisco.',
                espaco: {
                  id: '07-07a',
                  tipo: 'imagem',
                  prop: '16 / 9',
                  desc: 'uma bacia de água com três tubos de vidro de diâmetros diferentes, a água subindo mais no tubo mais fino, com o menisco ampliado numa lupa e setinhas mostrando a tensão superficial puxando a coluna para cima.',
                },
              },
              {
                nome: 'No solo',
                legenda: 'Os vazios funcionam como tubos irregulares: a franja capilar vai de centímetros no pedregulho a metros na argila.',
                espaco: {
                  id: '07-07b',
                  tipo: 'imagem',
                  prop: '16 / 9',
                  desc: 'corte de terreno com três colunas lado a lado (pedregulho, areia e argila) e o mesmo nível d’água; a franja capilar em azul mais claro acima do NA, baixa no pedregulho, média na areia e alta na argila, com uma lupa nos meniscos entre os grãos.',
                },
              },
            ],
          },
        },
        {
          figura: {
            titulo: 'A pressão que fica negativa',
            espaco: {
              id: '07-08',
              tipo: 'grafico',
              prop: '16 / 9',
              desc: 'Gráfico gerado no EduSolos (Calcular, Tensões geostáticas, botão Baixar gráfico): perfil de areia com nível d’água a 3 m e franja capilar de 1,5 m acima dele, com a pressão neutra negativa na franja e a tensão efetiva maior que a total ali. Se o EduSolos não considerar a capilaridade, fazer como ilustração.',
            },
          },
        },
      ],
    },
    {
      id: 'terreno-inclinado',
      titulo: 'Terreno inclinado',
      blocos: [
        'Num terreno de superfície horizontal, o plano horizontal é um plano principal, sem tensão cisalhante. Quando a superfície é inclinada, o peso do solo acima de um ponto atua num plano paralelo à encosta e se decompõe em duas componentes: uma normal ao plano e outra paralela a ele, que tende a fazer o solo descer a encosta. Quanto maior a inclinação, maior a parcela paralela.',
        'A componente paralela é uma tensão cisalhante, e quem a resiste são só os grãos, porque a água não transmite cisalhamento. Se há fluxo de água paralelo à encosta, a pressão neutra reduz a tensão normal efetiva no plano e, com ela, a resistência. Quando a tensão cisalhante supera a resistência ao cisalhamento do solo, o maciço pode deslizar ao longo de uma superfície bem definida. Isso é assunto dos tópicos de resistência ao cisalhamento e de taludes.',
        {
          figura: {
            titulo: 'O peso numa encosta',
            espaco: {
              id: '07-09',
              tipo: 'imagem',
              prop: '16 / 8',
              desc: 'corte de uma encosta com cerca de 30° de inclinação e vegetação rala no topo. Um prisma vertical de solo sobre um ponto em profundidade; no ponto, a seta do peso para baixo decomposta numa seta perpendicular à encosta (tensão normal) e outra paralela, descendo a encosta (tensão cisalhante), com o ângulo marcado.',
            },
          },
        },
      ],
    },
    {
      id: 'cargas-na-superficie',
      titulo: 'Cargas na superfície',
      blocos: [
        'Quando se aplica uma carga na superfície, como uma sapata, um aterro ou um tanque, as tensões no interior do maciço aumentam, mas esse acréscimo não é uniforme. Experimentos feitos nos anos 1920 por Kögler e Scheidig, num maciço de areia com carga distribuída, mostraram que as tensões se concentram sob o centro da área carregada e diminuem ao se afastar dele, tanto para os lados quanto em profundidade, até ficarem desprezíveis.',
        'As curvas que ligam pontos de mesmo acréscimo de tensão são as isóbaras, e o conjunto delas tem a forma de um bulbo: é o **bulbo de tensões**. Na prática, chama-se de bulbo a região do subsolo que recebe acréscimo apreciável, em geral limitada pela isóbara de 10 % da tensão aplicada. O bulbo diz até onde uma obra “enxerga” o solo, e por isso orienta a profundidade das sondagens e explica por que duas sapatas vizinhas somam seus efeitos.',
        'O método mais simples é o do **espraiamento**: admite-se que a carga se espalha com a profundidade segundo um ângulo, em geral de 30°, numa área cada vez maior, sobre a qual a tensão é uniforme. A tensão a uma certa profundidade é a carga dividida pela área ampliada. O método é prático, mas não respeita a superposição de efeitos: dividir a mesma carga em duas faixas vizinhas dá um resultado diferente de considerá-la inteira.',
        'Na prática da engenharia, usam-se soluções da **teoria da elasticidade**, que supõem um meio contínuo, homogêneo, isotrópico e linear elástico. O solo não cumpre nenhuma dessas condições à risca, sobretudo a reversibilidade das deformações, mas até certo nível de tensão a proporcionalidade entre tensão e deformação é aceitável, e as soluções têm mostrado bom desempenho nas obras. Pinto (2000) observa que a maior justificativa para usá-las é a falta de alternativa melhor. As principais são:',
        {
          lista: [
            '**Boussinesq** (1885): carga concentrada num ponto da superfície. Não depende do módulo de elasticidade nem do coeficiente de Poisson, o que a torna simples, e reproduz o padrão observado nos experimentos. Sob a carga, a tensão tende a infinito junto à superfície.',
            '**Carothers**: carga uniforme numa faixa de largura constante e comprimento infinito, como uma sapata corrida.',
            '**Love**: carga uniforme numa placa circular, como um tanque ou um silo; a fórmula dá o acréscimo no eixo, e ábacos dão os demais pontos.',
            '**Newmark**: carga uniforme numa área retangular, como uma sapata; a solução dá o acréscimo sob a quina da área, e para outros pontos somam-se e subtraem-se retângulos, pela superposição de efeitos. Na prática, usam-se ábacos ou tabelas de fator de influência.',
          ],
        },
        {
          figura: {
            titulo: 'O bulbo de tensões',
            grupo: 'Carregamento',
            vistas: [
              {
                nome: 'Sapata quadrada',
                legenda: 'Sob uma sapata quadrada, o bulbo de 10 % chega a cerca de duas vezes a largura. Abaixo dele, o acréscimo de tensão é pequeno.',
                espaco: {
                  id: '07-10a',
                  tipo: 'grafico',
                  prop: '16 / 11',
                  desc: 'Gráfico gerado no EduSolos (Calcular, Acréscimo de tensões, botão Baixar gráfico): isóbaras de 80 %, 50 %, 20 % e 10 % sob uma sapata quadrada de largura B, com régua em múltiplos de B.',
                },
              },
              {
                nome: 'Sapata corrida',
                legenda: 'Sob uma sapata corrida, que é muito comprida, o bulbo vai bem mais fundo. É por isso que a profundidade das sondagens depende da forma da fundação.',
                espaco: {
                  id: '07-10b',
                  tipo: 'grafico',
                  prop: '16 / 11',
                  desc: 'Gráfico gerado no EduSolos (Calcular, Acréscimo de tensões, botão Baixar gráfico): as mesmas isóbaras sob uma sapata corrida de largura B.',
                },
              },
              {
                nome: 'Duas sapatas',
                legenda: 'Duas sapatas vizinhas somam seus efeitos onde os bulbos se encontram: o solo entre elas recebe acréscimo das duas.',
                espaco: {
                  id: '07-10c',
                  tipo: 'grafico',
                  prop: '16 / 11',
                  desc: 'Gráfico gerado no EduSolos (Calcular, Acréscimo de tensões, botão Baixar gráfico): duas sapatas quadradas vizinhas, com os bulbos se encontrando entre elas.',
                },
              },
            ],
          },
        },
        {
          figura: {
            titulo: 'Espraiamento e elasticidade',
            grupo: 'Método',
            vistas: [
              {
                nome: 'Espraiamento a 30°',
                legenda: 'Espraiamento: a carga se espalha numa área cada vez maior e, em cada profundidade, a tensão é tratada como uniforme. É prático, mas não respeita a superposição de efeitos.',
                espaco: {
                  id: '07-11a',
                  tipo: 'grafico',
                  prop: '16 / 10',
                  desc: 'Gráfico gerado no EduSolos (Calcular, Acréscimo de tensões, botão Baixar gráfico): faixa carregada na superfície e a tensão em três profundidades pelo método do espraiamento, com o tronco de 30° desenhado.',
                },
              },
              {
                nome: 'Teoria da elasticidade',
                legenda: 'Teoria da elasticidade: em cada profundidade, a tensão se concentra sob o centro e diminui para os lados, como os experimentos mostraram. Com a profundidade, a curva se achata.',
                espaco: {
                  id: '07-11b',
                  tipo: 'grafico',
                  prop: '16 / 10',
                  desc: 'Gráfico gerado no EduSolos (Calcular, Acréscimo de tensões, botão Baixar gráfico): a mesma faixa com a distribuição pela teoria da elasticidade nas mesmas três profundidades, mais concentrada sob o centro e achatando com a profundidade.',
                },
              },
            ],
          },
        },
        {
          figura: {
            titulo: 'Quatro cargas, quatro soluções',
            espaco: {
              id: '07-12',
              tipo: 'imagem',
              prop: '16 / 6',
              desc: 'quatro cartões lado a lado, cada um com a carga em perspectiva sobre o terreno e o nome da solução: um pilar pontual (Boussinesq), uma sapata corrida longa (Carothers), um tanque circular (Love) e uma sapata retangular com a quina destacada (Newmark). Embaixo de cada um, a silhueta da obra típica: poste, muro, silo e prédio.',
            },
          },
        },
      ],
    },
    {
      id: 'do-elemento-de-fundacao-para-o-solo',
      titulo: 'Do elemento de fundação para o solo',
      blocos: [
        'As soluções da elasticidade consideram só o tipo e a forma do carregamento e supõem que a tensão no contato com o solo é uniforme. Isso só acontece com uma placa **flexível**, que acompanha as deformações do terreno. Sob uma placa flexível, uma argila de consistência mole a média, com módulo de elasticidade aproximadamente constante, deforma mais no centro, acompanhando a distribuição das tensões. Numa areia, o módulo cresce com o confinamento, que é maior sob a área carregada, e as maiores deformações ficam nas bordas.',
        'Uma placa **rígida** recalca por igual, e para isso as tensões de contato se redistribuem. Borowicka (1939) estudou o caso analiticamente. Numa placa circular rígida sobre um meio elástico, a teoria dá tensões que tendem a infinito nas bordas. Como o solo não suporta tensões tão altas sem romper, a distribuição real tem a forma de uma sela, que tende a uma parábola à medida que a carga aumenta e o solo perde rigidez. Na prática de projeto, admite-se tensão de contato uniforme, e considera-se a redistribuição em fundações especiais.',
        'Quando a fundação recebe também momentos ou forças horizontais, como uma sapata sob um pilar com momento, a carga fica **excêntrica** e as tensões de contato deixam de ser uniformes: ficam maiores de um lado. Na prática, admite-se uma distribuição linear. O momento dividido pela carga vertical dá a excentricidade, como se a carga fosse deslocada para fora do eixo. Se a excentricidade passar de um sexto da largura da sapata, uma das bordas tenderia a ficar tracionada, o que o solo não suporta, e essa situação deve ser evitada no projeto.',
        {
          figura: {
            titulo: 'Tensões de contato',
            grupo: 'Caso',
            vistas: [
              {
                nome: 'Placa flexível na argila',
                legenda: 'Placa flexível na argila: as tensões de contato são uniformes, e o terreno deforma mais no centro, acompanhando a distribuição das tensões.',
                espaco: {
                  id: '07-13a',
                  tipo: 'imagem',
                  prop: '16 / 9',
                  desc: 'placa de fundação apoiada no terreno, em corte, com o terreno deformado embaixo e, separado abaixo, o diagrama das tensões de contato na base da placa, com setas para cima. Placa flexível sobre argila: a placa e o terreno afundam mais no centro, em forma de bacia, e as setas do diagrama têm todas o mesmo tamanho.',
                },
              },
              {
                nome: 'Placa flexível na areia',
                legenda: 'Placa flexível na areia: o confinamento é maior sob o centro, a areia fica mais rígida ali e as maiores deformações ficam nas bordas.',
                espaco: {
                  id: '07-13b',
                  tipo: 'imagem',
                  prop: '16 / 9',
                  desc: 'placa de fundação apoiada no terreno, em corte, com o terreno deformado embaixo e, separado abaixo, o diagrama das tensões de contato na base da placa, com setas para cima. Placa flexível sobre areia: a placa e o terreno afundam mais nas bordas, e as setas continuam do mesmo tamanho.',
                },
              },
              {
                nome: 'Placa rígida',
                legenda: 'Placa rígida: ela desce por igual, e as tensões de contato se redistribuem, maiores nas bordas e menores no centro, em forma de sela.',
                espaco: {
                  id: '07-13c',
                  tipo: 'imagem',
                  prop: '16 / 9',
                  desc: 'placa de fundação apoiada no terreno, em corte, com o terreno deformado embaixo e, separado abaixo, o diagrama das tensões de contato na base da placa, com setas para cima. Placa rígida: a placa desce por igual, plana, e as setas são maiores nas bordas e menores no centro, em forma de sela.',
                },
              },
              {
                nome: 'Carga excêntrica',
                legenda: 'Carga excêntrica: com momento, as tensões de contato crescem de um lado para o outro. Se a excentricidade passar de um sexto da largura, saindo do terço central, uma borda tenderia a ficar tracionada.',
                espaco: {
                  id: '07-13d',
                  tipo: 'imagem',
                  prop: '16 / 9',
                  desc: 'placa de fundação apoiada no terreno, em corte, com o terreno deformado embaixo e, separado abaixo, o diagrama das tensões de contato na base da placa, com setas para cima. Placa rígida com um pilar fora do centro e uma seta curva de momento: a placa inclina, as setas crescem de um lado para o outro e o terço central da base fica marcado.',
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
      nome: 'Escavação de subsolo com rebaixamento do lençol',
      secao: 'Quando o nível d’água muda',
      espaco: { id: '07-foto1', tipo: 'foto', prop: '4 / 3' },
    },
    {
      nome: 'Prédios inclinados por recalque em argila mole',
      secao: 'Quando o nível d’água muda',
      espaco: { id: '07-foto2', tipo: 'foto', prop: '4 / 3' },
    },
    {
      nome: 'Castelo ou talude de areia úmida de pé',
      secao: 'A água que sobe: capilaridade',
      espaco: { id: '07-foto3', tipo: 'foto', prop: '4 / 3' },
    },
    {
      nome: 'Mancha de umidade subindo na base de uma parede',
      secao: 'A água que sobe: capilaridade',
      espaco: { id: '07-foto4', tipo: 'foto', prop: '4 / 3' },
    },
    {
      nome: 'Sapatas ou tanque circular em construção',
      secao: 'Cargas na superfície',
      espaco: { id: '07-foto5', tipo: 'foto', prop: '4 / 3' },
    },
  ],
  teste: [
    {
      pergunta: 'Pelo princípio das tensões efetivas, o que provoca a compressão de um solo saturado?',
      opcoes: ['O aumento da tensão total, qualquer que seja', 'O aumento da tensão efetiva', 'O aumento da pressão neutra'],
      certa: 1,
      explicacao: 'Compressão, distorção e resistência dependem das variações da tensão efetiva, a parcela que passa pelos grãos.',
    },
    {
      pergunta: 'O nível d’água de um terreno é rebaixado. O que acontece com a tensão efetiva num ponto que continua saturado?',
      opcoes: ['Diminui', 'Aumenta', 'Não muda'],
      certa: 1,
      explicacao: 'A pressão neutra cai e a tensão total quase não muda, então a efetiva sobe. É a causa da subsidência por bombeamento de poços.',
    },
    {
      pergunta: 'Na franja capilar, a pressão neutra é:',
      opcoes: ['Positiva e maior que abaixo do NA', 'Zero', 'Negativa'],
      certa: 2,
      explicacao: 'A água está tracionada pelos meniscos. Por isso a tensão efetiva na franja fica maior que a total.',
    },
    {
      pergunta: 'Em qual solo a franja capilar tende a ser mais alta?',
      opcoes: ['Pedregulho', 'Areia grossa', 'Argila'],
      certa: 2,
      explicacao: 'Vazios menores funcionam como tubos mais finos, e a água sobe mais.',
    },
    {
      pergunta: 'O que é o bulbo de tensões?',
      opcoes: [
        'A região que se rompe sob a sapata',
        'A região limitada pelas isóbaras, onde o acréscimo de tensão é apreciável',
        'O volume de solo escavado para a fundação',
      ],
      certa: 1,
      explicacao: 'O bulbo liga pontos de mesmo acréscimo; em geral se usa o limite de 10 % da tensão aplicada.',
    },
    {
      pergunta: 'Qual solução serve para o acréscimo de tensão sob a quina de uma sapata retangular?',
      opcoes: ['Boussinesq', 'Love', 'Newmark'],
      certa: 2,
      explicacao: 'Newmark dá o acréscimo sob a quina de uma área retangular; outros pontos se obtêm por superposição.',
    },
  ],
  siga: [
    { rotulo: 'Próximo tópico', topico: 'hidraulica', titulo: '8. Hidráulica dos solos', sub: 'Água em movimento' },
    { rotulo: 'Calcular', rota: 'tensoes', titulo: 'Tensões no solo', sub: 'Diagramas com seus dados' },
    { rotulo: 'Tópico anterior', topico: 'compactacao', titulo: '6. Compactação', sub: 'Apertar do jeito certo' },
    { rotulo: 'Aprender', rota: 'aprender', titulo: 'Voltar ao terreno', sub: 'Todos os tópicos' },
  ],
  referencias: [
    'Pinto, C. S. Curso básico de mecânica dos solos. São Paulo: Oficina de Textos, 2000.',
    'Caputo, H. P. Mecânica dos solos e suas aplicações. Rio de Janeiro: LTC, 1991.',
  ],
};
