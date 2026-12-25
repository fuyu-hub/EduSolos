export default {
  n: 8,
  titulo: 'Hidráulica dos solos',
  sub: 'Água em movimento',
  abertura: {
    fundo: '#7cc4f2',
    cor: '#14213d',
    fundoImagem: '#d6ecfb',
    selo: ['#14213d', '#7cc4f2'],
    botao: ['#14213d', '#ffffff'],
    comparacao: [
      { rotulo: '1 m de areia', valor: '2,8 horas', fundo: '#ffffff', cor: '#1d4fc4' },
      { rotulo: '1 m de argila', valor: '32 anos', fundo: '#14213d', cor: '#ffffff' },
    ],
    titulo: '32 anos para atravessar um metro',
    texto: 'Com o mesmo gradiente, uma gota d’água leva cerca de 2,8 horas para atravessar um metro de areia e cerca de 32 anos para atravessar um metro de argila. É por isso que o núcleo de uma barragem é de argila e o dreno, de areia.',
    espaco: {
      id: '08-abertura',
      tipo: 'imagem',
      prop: '3 / 4',
      desc: 'dois tubos de vidro verticais lado a lado, um cheio de areia clara e outro de argila marrom, cada um com uma gota azul descendo. Ao lado da areia, um relógio de parede marcando poucas horas; ao lado da argila, um calendário com as folhas voando. Fundo azul-claro liso.',
    },
  },
  secoes: [
    {
      id: 'a-agua-no-solo',
      titulo: 'A água no solo',
      blocos: [
        'Até aqui, nas tensões, a água estava parada: em pressão hidrostática abaixo do nível d’água ou em tensão capilar acima dele. Neste tópico ela se move. Quando um solo saturado fica sob uma diferença de energia entre dois pontos, a água se desloca pelos vazios, do ponto de maior energia para o de menor. Esse movimento se chama percolação.',
        'Entender a percolação resolve problemas muito práticos: a vazão que entra numa escavação e precisa ser bombeada; a velocidade de um recalque, que depende da água sair dos vazios da argila; as pressões neutras num talude quando o lençol sobe; e o dimensionamento de drenos, de filtros de barragens, de lagoas de decantação e da camada de fundo de aterros sanitários.',
        'A água no solo aparece de várias formas. A água de constituição faz parte da estrutura dos minerais. A água adsorvida é a película presa à superfície das partículas finas. A água higroscópica é a que ainda fica num solo seco ao ar. A água capilar sobe pelos vazios finos acima do nível d’água. E a água livre enche os vazios abaixo do lençol e obedece às leis da hidráulica: é dela que este tópico trata.',
        'O estudo do fluxo se apoia em três ideias: a conservação de energia, de Bernoulli; a proporcionalidade entre a velocidade e o gradiente, de Darcy; e a conservação de massa, que garante que a vazão que entra num trecho é a mesma que sai.',
        {
          figura: {
            titulo: 'O permeâmetro como modelo',
            espaco: {
              id: '08-01',
              tipo: 'imagem',
              prop: '16 / 8',
              desc: 'um permeâmetro em corte, no estilo terreno do EduSolos: um tubo em U de vidro com uma amostra de areia no ramo da direita, apoiada numa tela, e dois reservatórios nas pontas. Duas versões lado a lado: à esquerda, os níveis d’água iguais nos dois lados, sem fluxo, com a etiqueta “água parada”; à direita, o nível da esquerda mais alto, mantido por uma torneira, com setas azuis atravessando a areia e a água transbordando do outro lado, com a etiqueta “diferença de carga, fluxo”.',
            },
          },
        },
      ],
    },
    {
      id: 'permeabilidade-e-lei-de-darcy',
      titulo: 'Permeabilidade e lei de Darcy',
      blocos: [
        'Permeabilidade é a propriedade do solo de deixar a água passar. Todos os solos são mais ou menos permeáveis, e a medida dessa propriedade é o coeficiente de permeabilidade, k, que tem unidade de velocidade.',
        'Em 1856, Darcy mediu como a vazão através de uma coluna de areia dependia da geometria. Ele observou que a vazão cresce com a diferença de carga entre as pontas e com a área da seção, e diminui com o comprimento percorrido. A razão entre a carga que se perde e o comprimento ao longo do qual ela se perde é o gradiente hidráulico, i. A lei de Darcy diz que a velocidade com que a água sai do solo é proporcional ao gradiente, e a constante de proporcionalidade é o próprio k. Por isso o coeficiente de permeabilidade pode ser lido como a velocidade da água quando o gradiente vale 1. A lei vale para escoamento laminar, que é o caso de quase todo fluxo em solos.',
        'Os valores de k são muito pequenos e se espalham por muitas ordens de grandeza, por isso se escrevem como potências de 10. Na prática, o expoente importa mais que o número da frente: uma areia com k de 10⁻⁴ m/s e uma argila com 10⁻⁹ m/s diferem cem mil vezes. Valores típicos para solos sedimentares: areias grossas, 10⁻³ m/s; areias médias, 10⁻⁴ m/s; areias finas, 10⁻⁵ m/s; areias argilosas, 10⁻⁷ m/s; siltes, de 10⁻⁶ a 10⁻⁹ m/s; argilas, abaixo de 10⁻⁹ m/s. Esses números são indicadores: alguns solos argilosos tropicais formam grumos e se comportam como areia.',
        'Quando o terreno tem camadas de permeabilidades diferentes, o k equivalente depende da direção do fluxo. Paralelo às camadas, a água escolhe a mais permeável; atravessando as camadas, a menos permeável controla.',
        'A velocidade dada por Darcy é a velocidade de descarga, calculada como se a água passasse pela seção inteira. Mas a água só passa pelos vazios, uma área menor, então a velocidade real dentro dos poros é maior: é a de descarga dividida pela porosidade.',
        {
          figura: {
            titulo: 'Da areia à argila',
            grupo: 'Solo',
            vistas: [
              {
                nome: 'Areia grossa',
                legenda: 'Areia grossa: vazios largos e bem ligados. A água passa com facilidade.',
                espaco: {
                  id: '08-02a',
                  tipo: 'imagem',
                  prop: '16 / 9',
                  desc: 'uma régua horizontal de permeabilidade em escala de potências de 10, de 10⁻¹ a 10⁻¹¹ m/s, com faixas para pedregulho, areias, areias finas e siltes e argilas. Acima da régua, uma coluna de areia grossa, grãos grandes e vazios largos em corte, com os grãos no tamanho certo e uma gota azul atravessando; um marcador amarelo na régua em cerca de 10⁻³ m/s. Os outros solos aparecem pequenos e esmaecidos acima das suas faixas. Etiqueta embaixo: “quanto mais fino, mais devagar”.',
                },
              },
              {
                nome: 'Areia fina',
                legenda: 'Areia fina: os vazios encolhem com os grãos, e a permeabilidade cai bastante.',
                espaco: {
                  id: '08-02b',
                  tipo: 'imagem',
                  prop: '16 / 9',
                  desc: 'uma régua horizontal de permeabilidade em escala de potências de 10, de 10⁻¹ a 10⁻¹¹ m/s, com faixas para pedregulho, areias, areias finas e siltes e argilas. Acima da régua, uma coluna de areia fina, grãos menores e vazios estreitos em corte, com os grãos no tamanho certo e uma gota azul atravessando; um marcador amarelo na régua em cerca de 10⁻⁵ m/s. Os outros solos aparecem pequenos e esmaecidos acima das suas faixas. Etiqueta embaixo: “quanto mais fino, mais devagar”.',
                },
              },
              {
                nome: 'Silte',
                legenda: 'Silte: a água ainda passa, mas devagar. A drenagem já é lenta.',
                espaco: {
                  id: '08-02c',
                  tipo: 'imagem',
                  prop: '16 / 9',
                  desc: 'uma régua horizontal de permeabilidade em escala de potências de 10, de 10⁻¹ a 10⁻¹¹ m/s, com faixas para pedregulho, areias, areias finas e siltes e argilas. Acima da régua, uma coluna de silte, grãos quase invisíveis a olho nu em corte, com os grãos no tamanho certo e uma gota azul atravessando; um marcador amarelo na régua em cerca de 10⁻⁷ m/s. Os outros solos aparecem pequenos e esmaecidos acima das suas faixas. Etiqueta embaixo: “quanto mais fino, mais devagar”.',
                },
              },
              {
                nome: 'Argila',
                legenda: 'Argila: vazios muito finos e água presa às partículas. Na prática, quase impermeável.',
                espaco: {
                  id: '08-02d',
                  tipo: 'imagem',
                  prop: '16 / 9',
                  desc: 'uma régua horizontal de permeabilidade em escala de potências de 10, de 10⁻¹ a 10⁻¹¹ m/s, com faixas para pedregulho, areias, areias finas e siltes e argilas. Acima da régua, uma coluna de argila, com placas minúsculas e vazios muito finos em corte, com os grãos no tamanho certo e uma gota azul atravessando; um marcador amarelo na régua em cerca de 10⁻⁹ m/s. Os outros solos aparecem pequenos e esmaecidos acima das suas faixas. Etiqueta embaixo: “quanto mais fino, mais devagar”.',
                },
              },
            ],
          },
        },
        {
          figura: {
            titulo: 'Velocidade de descarga e velocidade real',
            grupo: 'Onde a água passa',
            vistas: [
              {
                nome: 'Na seção toda',
                legenda: 'A lei de Darcy trata a água como se passasse pela seção toda: é a velocidade de descarga, a vazão dividida pela área total.',
                espaco: {
                  id: '08-03a',
                  tipo: 'imagem',
                  prop: '16 / 8',
                  desc: 'um tubo com solo em corte longitudinal, sem os grãos desenhados, com setas azuis uniformes ocupando toda a seção e a etiqueta “velocidade de descarga”. Uma pequena barra embaixo mostra a área total da seção.',
                },
              },
              {
                nome: 'Nos vazios',
                legenda: 'A água só passa pelos vazios, uma área menor. Por isso a velocidade real é maior: é a de descarga dividida pela porosidade.',
                espaco: {
                  id: '08-03b',
                  tipo: 'imagem',
                  prop: '16 / 8',
                  desc: 'o mesmo tubo com os grãos desenhados e as setas azuis passando só pelos canais entre eles, mais longas, com a etiqueta “velocidade real, maior”. A barra embaixo mostra a porosidade como a fração da seção que fica livre para a água.',
                },
              },
            ],
          },
        },
      ],
    },
    {
      id: 'como-se-mede-a-permeabilidade',
      titulo: 'Como se mede a permeabilidade',
      blocos: [
        'Em laboratório há dois permeâmetros. O de carga constante serve para solos de permeabilidade alta, como as areias. A carga é mantida fixa, espera-se o fluxo ficar permanente e mede-se o volume de água que sai num tempo cronometrado, de preferência três vezes, até as medidas coincidirem. Com a vazão, a área, o comprimento e a carga, a lei de Darcy dá o k.',
        'O de carga variável serve para solos pouco permeáveis, como as argilas, em que a água que passa num tempo razoável é pouca demais para medir numa proveta. A amostra é alimentada por um tubo fino graduado, e o que se mede é quanto o nível nesse tubo desce num intervalo de tempo. Como a vazão que desce pelo tubo é a mesma que atravessa a amostra, a queda do nível dá o k.',
        'No campo, há o ensaio de infiltração em furos e cavas, que mede quanta água é preciso adicionar para manter um nível constante; o ensaio de bombeamento, que mede o volume bombeado para rebaixar o nível num poço; e o ensaio de rebaixamento num furo de sondagem, que mede quanto tempo o nível leva para cair depois de o furo ser cheio. O ensaio de tubo aberto crava um tubo até a profundidade de interesse e mede a velocidade com que a água escoa por ele para o terreno.',
        'Há também métodos indiretos: no ensaio de adensamento, a velocidade com que a argila recalca depende da saída de água, e dela se tira o k; no piezocone (CPTU), o tempo que a pressão neutra leva para se dissipar depois da cravação depende da permeabilidade. E há fórmulas empíricas, como a de Hazen, que relaciona o k de areias uniformes com o diâmetro efetivo D10.',
        'O k medido em laboratório é corrigido para uma temperatura de referência, normalmente 20 °C, porque a água fica menos viscosa quando esquenta e passa mais fácil.',
        {
          figura: {
            titulo: 'Os dois permeâmetros',
            grupo: 'Ensaio',
            vistas: [
              {
                nome: 'Carga constante',
                legenda: 'Carga constante: o nível fica fixo, e mede-se o volume que passa num tempo. É o ensaio para areias e pedregulhos, onde passa bastante água.',
                espaco: {
                  id: '08-04a',
                  tipo: 'imagem',
                  prop: '16 / 10',
                  desc: 'bancada de laboratório em leve perspectiva: reservatório superior com extravasor mantendo o nível fixo, mangueira até o cilindro com a amostra de areia entre pedras porosas, saída para uma proveta graduada e um cronômetro. A carga h está marcada entre os dois níveis. Etiqueta: “areias”.',
                },
              },
              {
                nome: 'Carga variável',
                legenda: 'Carga variável: mede-se quanto o nível desce no tubo fino num tempo. É o ensaio para solos finos, onde passa tão pouca água que só um tubo fino mostra a diferença.',
                espaco: {
                  id: '08-04b',
                  tipo: 'imagem',
                  prop: '16 / 10',
                  desc: 'a mesma bancada com um cilindro de amostra de argila alimentado por um tubo de vidro fino e graduado, com o nível inicial e o nível final marcados e um cronômetro; a saída em nível constante. Etiqueta: “argilas”.',
                },
              },
            ],
          },
        },
      ],
    },
    {
      id: 'o-que-muda-a-permeabilidade',
      titulo: 'O que muda a permeabilidade',
      blocos: [
        'O tamanho dos grãos e o índice de vazios são os fatores mais óbvios: quanto menores os vazios, mais difícil a água passar. Mas não são os únicos.',
        'O grau de saturação conta: num solo não saturado, os meniscos capilares geram pressão negativa na água, aproximam os grãos e bloqueiam caminhos; a permeabilidade cai quando a saturação diminui.',
        'A estrutura conta muito. Argilas tropicais com grumos podem ter permeabilidade de areia: as argilas porosas de Brasília chegam a 10⁻⁴ m/s. Em solos compactados, a estrutura também muda o k: no ramo seco, a estrutura floculada deixa a água passar mais; no ramo úmido, as partículas orientadas dificultam. Um exemplo é um solo da barragem de Ilha Solteira compactado sempre com índice de vazios 0,71: com 17 % de umidade, k de 2 × 10⁻⁸ m/s; com 21 %, k de 5 × 10⁻⁹ m/s.',
        'A anisotropia conta: em solos sedimentares, especialmente argilosos, as partículas deitam na horizontal, e a permeabilidade horizontal fica maior que a vertical.',
        'E a temperatura conta, pela viscosidade da água, como visto no ensaio.',
        {
          figura: {
            titulo: 'Mesmo solo, outra estrutura',
            grupo: 'Estrutura',
            vistas: [
              {
                nome: 'Floculada',
                legenda: 'Estrutura floculada: placas em castelo de cartas deixam vazios maiores, e a água passa mais fácil.',
                espaco: {
                  id: '08-05a',
                  tipo: 'imagem',
                  prop: '16 / 9',
                  desc: 'uma lupa circular grande sobre um mesmo solo argiloso, com setas azuis de fluxo. Placas de argila arrumadas em castelo de cartas, tocando-se pelas pontas, com vazios grandes e irregulares; as setas passam com facilidade.',
                },
              },
              {
                nome: 'Dispersa',
                legenda: 'Estrutura dispersa: as placas se alinham, os vazios ficam finos, e a permeabilidade cai, mesmo com o mesmo índice de vazios.',
                espaco: {
                  id: '08-05b',
                  tipo: 'imagem',
                  prop: '16 / 9',
                  desc: 'uma lupa circular grande sobre um mesmo solo argiloso, com setas azuis de fluxo. Placas de argila paralelas e próximas umas das outras, com vazios finos; as setas são finas e tortuosas.',
                },
              },
              {
                nome: 'Em camadas',
                legenda: 'Em camadas: a água corre mais fácil ao longo das camadas do que atravessando-as. A permeabilidade horizontal costuma ser maior que a vertical.',
                espaco: {
                  id: '08-05c',
                  tipo: 'imagem',
                  prop: '16 / 9',
                  desc: 'uma lupa circular grande sobre um mesmo solo argiloso, com setas azuis de fluxo. Faixas horizontais alternadas de solo mais fino e mais grosso, com uma seta horizontal longa e grossa e uma seta vertical curta e fina, etiquetadas “k horizontal” e “k vertical”.',
                },
              },
            ],
          },
        },
      ],
    },
    {
      id: 'cargas-hidraulicas',
      titulo: 'Cargas hidráulicas',
      blocos: [
        'Para estudar o fluxo, a energia da água num ponto se escreve como altura de coluna d’água, a carga hidráulica. A carga total tem três parcelas. A carga altimétrica é a cota do ponto acima de uma referência escolhida. A carga piezométrica é a pressão neutra no ponto expressa em altura de água: é até onde a água subiria num tubo ligado ao ponto. A carga cinética vem da velocidade, mas no solo a água anda tão devagar que ela é desprezada. Assim, a carga total é a soma da altimétrica com a piezométrica.',
        'O fluxo só existe quando há diferença de carga total. Num recipiente com água parada, a carga altimétrica e a piezométrica variam de ponto a ponto, mas a soma é a mesma em todos: não há fluxo. Num permeâmetro com fluxo, a carga total cai ao longo da amostra, e cai na mesma proporção em cada trecho se o solo for homogêneo. A água sempre vai do ponto de maior carga total para o de menor, não importa se para cima ou para baixo.',
        'A forma prática de resolver um problema é escolher a referência, escrever a carga altimétrica de cada ponto, usar as fronteiras onde a pressão é conhecida para achar as cargas piezométricas, e então montar os diagramas das três cargas com a profundidade.',
        {
          figura: {
            titulo: 'Os diagramas de carga',
            grupo: 'Situação',
            vistas: [
              {
                nome: 'Sem fluxo',
                legenda: 'Sem fluxo, a carga total é a mesma em todos os pontos. O que a água ganha de pressão ao descer, perde de cota.',
                espaco: {
                  id: '08-06a',
                  tipo: 'imagem',
                  prop: '16 / 10',
                  desc: 'à esquerda, um permeâmetro em corte com a amostra de solo, a referência de cotas marcada na base e pontos numerados nas fronteiras da amostra; à direita, um gráfico com a cota no eixo vertical e as cargas no eixo horizontal, com três linhas de cores fixas: carga altimétrica, carga piezométrica e carga total. Os níveis d’água dos dois reservatórios iguais e a linha da carga total vertical, igual em todos os pontos. Conferir com as figuras de Ortigão (1993).',
                },
              },
              {
                nome: 'Fluxo descendente',
                legenda: 'Fluxo descendente: a carga total cai ao longo da amostra no sentido do fluxo. A perda dividida pela espessura é o gradiente.',
                espaco: {
                  id: '08-06b',
                  tipo: 'imagem',
                  prop: '16 / 10',
                  desc: 'à esquerda, um permeâmetro em corte com a amostra de solo, a referência de cotas marcada na base e pontos numerados nas fronteiras da amostra; à direita, um gráfico com a cota no eixo vertical e as cargas no eixo horizontal, com três linhas de cores fixas: carga altimétrica, carga piezométrica e carga total. O reservatório de cima mais alto, setas azuis descendo pela amostra e a linha da carga total diminuindo de cima para baixo dentro da amostra. Conferir com as figuras de Ortigão (1993).',
                },
              },
              {
                nome: 'Fluxo ascendente',
                legenda: 'Fluxo ascendente: a carga total é maior embaixo, e a água sobe, mesmo contra a gravidade.',
                espaco: {
                  id: '08-06c',
                  tipo: 'imagem',
                  prop: '16 / 10',
                  desc: 'à esquerda, um permeâmetro em corte com a amostra de solo, a referência de cotas marcada na base e pontos numerados nas fronteiras da amostra; à direita, um gráfico com a cota no eixo vertical e as cargas no eixo horizontal, com três linhas de cores fixas: carga altimétrica, carga piezométrica e carga total. O reservatório de baixo mais alto, setas azuis subindo pela amostra e a linha da carga total diminuindo de baixo para cima. Conferir com as figuras de Ortigão (1993).',
                },
              },
            ],
          },
        },
      ],
    },
    {
      id: 'forca-de-percolacao-e-tensoes-com-fluxo',
      titulo: 'Força de percolação e tensões com fluxo',
      blocos: [
        'A carga que a água perde ao atravessar o solo não some: ela se dissipa em atrito viscoso contra os grãos. Esse atrito empurra as partículas no sentido do fluxo. É a força de percolação. Num fluxo uniforme, ela se distribui por todo o volume, e por unidade de volume vale o gradiente vezes o peso específico da água. Tem a mesma unidade de um peso específico, e isso deixa o cálculo simples: ela se soma ao peso do solo quando o fluxo desce e se subtrai quando o fluxo sobe.',
        'As tensões num solo com fluxo seguem o mesmo princípio das tensões efetivas do tópico 7: tensão efetiva igual à total menos a pressão neutra. A diferença é que a pressão neutra já não é a hidrostática; ela vem da carga piezométrica, que depende do sentido do fluxo. A tensão total não muda com o fluxo, porque o peso do solo e da água é o mesmo.',
        'Com fluxo descendente, a água empurra os grãos para baixo, a pressão neutra na base fica menor que a hidrostática e a tensão efetiva aumenta. Com fluxo ascendente, a água empurra os grãos para cima, a pressão neutra na base fica maior e a tensão efetiva diminui.',
        {
          figura: {
            titulo: 'O que a água faz com os grãos',
            grupo: 'Fluxo',
            vistas: [
              {
                nome: 'Sem fluxo',
                legenda: 'Sem fluxo, a tensão efetiva na base vem só do peso submerso dos grãos.',
                espaco: {
                  id: '08-07a',
                  tipo: 'imagem',
                  prop: '16 / 10',
                  desc: 'uma coluna de areia saturada num permeâmetro, com uma lupa nos grãos do meio e, ao lado, três barras fixas na base da amostra: tensão total, pressão neutra e tensão efetiva. Grãos apoiados uns nos outros, setas pretas do peso para baixo. As barras mostram o caso hidrostático.',
                },
              },
              {
                nome: 'Descendo',
                legenda: 'Com a água descendo, a força de percolação empurra os grãos para baixo. A tensão efetiva aumenta.',
                espaco: {
                  id: '08-07b',
                  tipo: 'imagem',
                  prop: '16 / 10',
                  desc: 'uma coluna de areia saturada num permeâmetro, com uma lupa nos grãos do meio e, ao lado, três barras fixas na base da amostra: tensão total, pressão neutra e tensão efetiva. Setas azuis da água para baixo somando-se ao peso, grãos mais apertados. A barra da pressão neutra menor e a da tensão efetiva maior; a total igual.',
                },
              },
              {
                nome: 'Subindo',
                legenda: 'Com a água subindo, a força de percolação alivia o peso dos grãos. A tensão efetiva diminui.',
                espaco: {
                  id: '08-07c',
                  tipo: 'imagem',
                  prop: '16 / 10',
                  desc: 'uma coluna de areia saturada num permeâmetro, com uma lupa nos grãos do meio e, ao lado, três barras fixas na base da amostra: tensão total, pressão neutra e tensão efetiva. Setas azuis para cima contra o peso, grãos menos apertados. A barra da pressão neutra maior e a da tensão efetiva menor; a total igual.',
                },
              },
            ],
          },
        },
      ],
    },
    {
      id: 'areia-movedica-e-filtros',
      titulo: 'Areia movediça e filtros',
      blocos: [
        'No fluxo ascendente, a tensão efetiva diminui à medida que o gradiente aumenta. Existe um gradiente em que ela se anula: o gradiente hidráulico crítico. Nesse ponto, a força de percolação para cima iguala o peso submerso dos grãos, o atrito entre eles some e a areia passa a se comportar como um líquido. É a areia movediça. O gradiente crítico é a razão entre o peso específico submerso do solo e o da água, e para a maioria das areias fica perto de 1.',
        'Na natureza a areia movediça é rara. Em obras, porém, ela aparece: no fundo de escavações com rebaixamento, a jusante de barragens e diques, onde a água sai do terreno subindo. Quando a água arrasta os grãos e abre um caminho que vai crescendo para trás, o fenômeno se chama piping, ou erosão regressiva, uma das causas de ruptura de barragens.',
        'A segurança se mede por um fator de segurança, a razão entre o gradiente crítico e o gradiente de saída. Para aumentar essa segurança há dois caminhos: colocar na saída um material mais permeável, que dissipa menos carga, ou um material pesado o bastante para contrapor a força de percolação. Isso só é necessário quando o fluxo é ascendente.',
        'Um exemplo ajuda: se a metade de cima de uma amostra de areia for trocada por um material quatro vezes mais permeável, o gradiente nessa camada cai muito, enquanto a camada de baixo pode até passar do gradiente crítico. Mesmo assim, a camada de cima funciona como uma tela e impede que a força de percolação arraste os grãos de baixo. É o princípio dos filtros no pé de barragens e dos drenos atrás de muros de arrimo.',
        'Mas o filtro não pode ter vazios grandes demais, ou os grãos do solo passam por eles. Terzaghi propôs dois critérios a partir das curvas granulométricas: o D15 do filtro deve ser de 4 a 5 vezes maior que o D15 do solo, para o filtro ser mais permeável; e o D15 do filtro deve ser menor que 4 a 5 vezes o D85 do solo, para segurar os grãos. Hoje também se usam filtros de geotêxtil.',
        {
          figura: {
            titulo: 'Até a areia ferver',
            grupo: 'Gradiente',
            vistas: [
              {
                nome: 'Gradiente baixo',
                legenda: 'Com gradiente baixo, a água sobe pela areia sem tirar os grãos do lugar.',
                espaco: {
                  id: '08-08a',
                  tipo: 'imagem',
                  prop: '16 / 10',
                  desc: 'um permeâmetro com fluxo ascendente, com o reservatório de alimentação à esquerda e uma régua vertical de gradiente ao lado, marcada até “i crítico, perto de 1”. Reservatório pouco acima, areia em repouso, superfície plana, uma bola pequena apoiada em cima. Marcador da régua embaixo.',
                },
              },
              {
                nome: 'Perto do crítico',
                legenda: 'Perto do gradiente crítico, a tensão efetiva fica muito pequena e os grãos começam a se soltar.',
                espaco: {
                  id: '08-08b',
                  tipo: 'imagem',
                  prop: '16 / 10',
                  desc: 'um permeâmetro com fluxo ascendente, com o reservatório de alimentação à esquerda e uma régua vertical de gradiente ao lado, marcada até “i crítico, perto de 1”. Reservatório mais alto, superfície tremendo, pequenas bolhas e grãos começando a se mexer. Marcador perto da marca crítica.',
                },
              },
              {
                nome: 'Gradiente crítico',
                legenda: 'No gradiente crítico, a tensão efetiva é zero e a areia perde a resistência: é a areia movediça. Não é um tipo de areia, é uma condição de fluxo.',
                espaco: {
                  id: '08-08c',
                  tipo: 'imagem',
                  prop: '16 / 10',
                  desc: 'um permeâmetro com fluxo ascendente, com o reservatório de alimentação à esquerda e uma régua vertical de gradiente ao lado, marcada até “i crítico, perto de 1”. Reservatório bem alto, areia “fervendo”, grãos suspensos, a bola afundando. Marcador na marca crítica.',
                },
              },
            ],
          },
        },
        {
          figura: {
            titulo: 'O filtro que segura',
            grupo: 'Situação',
            vistas: [
              {
                nome: 'Sem filtro',
                legenda: 'Sem filtro, a água que sai arrasta grãos. O canal cresce para dentro da barragem: é o piping, ou erosão regressiva.',
                espaco: {
                  id: '08-09a',
                  tipo: 'imagem',
                  prop: '16 / 10',
                  desc: 'o pé de jusante de uma barragem de terra em corte, com a linha de fluxo saindo no pé e uma lupa na interface entre o solo do maciço e o pé. Grãos sendo carregados pela água, um pequeno cone de areia na saída e um canal crescendo para dentro do maciço, com a etiqueta “piping”.',
                },
              },
              {
                nome: 'Filtro bom',
                legenda: 'Um filtro bem graduado deixa a água sair e segura os grãos do solo. É o que os critérios de Terzaghi garantem.',
                espaco: {
                  id: '08-09b',
                  tipo: 'imagem',
                  prop: '16 / 10',
                  desc: 'o pé de jusante de uma barragem de terra em corte, com a linha de fluxo saindo no pé e uma lupa na interface entre o solo do maciço e o pé. Uma camada de areia e pedrisco no pé, a água saindo limpa e os grãos do maciço parados na interface.',
                },
              },
              {
                nome: 'Filtro aberto demais',
                legenda: 'Um filtro com vazios grandes demais deixa os grãos passarem e não resolve. Por isso o D15 do filtro é limitado pelo D85 do solo.',
                espaco: {
                  id: '08-09c',
                  tipo: 'imagem',
                  prop: '16 / 10',
                  desc: 'o pé de jusante de uma barragem de terra em corte, com a linha de fluxo saindo no pé e uma lupa na interface entre o solo do maciço e o pé. Brita grossa no pé, com os grãos finos do maciço atravessando os vazios da brita.',
                },
              },
            ],
          },
        },
      ],
    },
    {
      id: 'redes-de-fluxo',
      titulo: 'Redes de fluxo',
      blocos: [
        'No permeâmetro, numa areia uniforme, o fluxo é unidimensional: o gradiente e a direção da água são os mesmos em todos os pontos. Sob uma barragem, em volta de uma cortina de estacas-prancha ou na direção de um poço, a água muda de direção e de velocidade, e o fluxo é bidimensional ou tridimensional.',
        'Para fluxo permanente num solo homogêneo e isotrópico, com água e solo incompressíveis, o balanço da água que entra e sai de um pequeno elemento leva à equação de Laplace. A solução dessa equação são duas famílias de curvas que se cruzam em ângulos retos. As linhas de fluxo mostram o caminho das partículas de água. As linhas equipotenciais ligam os pontos com a mesma carga total. O desenho das duas famílias juntas é a rede de fluxo.',
        'Entre duas linhas de fluxo vizinhas fica um canal de fluxo; entre duas equipotenciais vizinhas, uma faixa de perda de potencial. A rede é traçada à mão seguindo poucas regras. As malhas são quadradas, a ponto de caber um círculo tangente aos quatro lados. Linhas de fluxo não se cruzam, porque duas gotas não ocupam o mesmo lugar, e equipotenciais também não, porque um ponto não tem duas cargas. As superfícies em que a água entra e sai do solo são equipotenciais, e as superfícies impermeáveis são linhas de fluxo.',
        'Com a rede pronta, a perda de carga total se divide igualmente entre as faixas de potencial, e a vazão sai do número de canais, do número de faixas, da permeabilidade e da perda de carga total. Da mesma rede saem a carga e a pressão neutra em qualquer ponto e o gradiente de saída, onde a água volta à superfície. É ali, no pé de uma barragem ou no fundo de uma escavação, que se verifica o risco de areia movediça visto na seção anterior.',
        'Além do traçado à mão, a equação de Laplace pode ser resolvida por modelos físicos, por analogia com o fluxo elétrico ou de calor e por métodos numéricos, como os elementos finitos.',
        {
          figura: {
            titulo: 'A rede sob uma cortina',
            grupo: 'Etapa',
            vistas: [
              {
                nome: 'O caminho da água',
                legenda: 'A diferença de carga entre os dois lados faz a água descer, contornar a ponta da cortina e subir do outro lado.',
                espaco: {
                  id: '08-10a',
                  tipo: 'imagem',
                  prop: '16 / 9',
                  desc: 'corte de uma cortina de estacas-prancha cravada numa camada de areia sobre uma base impermeável, com a água mais alta à esquerda e mais baixa à direita, no estilo terreno do EduSolos. Setas azuis descendo pela esquerda, contornando a ponta da cortina e subindo pela direita.',
                },
              },
              {
                nome: 'Linhas de fluxo',
                legenda: 'As linhas de fluxo mostram o caminho da água. A base impermeável e a cortina também são linhas de fluxo. Entre duas linhas vizinhas fica um canal.',
                espaco: {
                  id: '08-10b',
                  tipo: 'imagem',
                  prop: '16 / 9',
                  desc: 'corte de uma cortina de estacas-prancha cravada numa camada de areia sobre uma base impermeável, com a água mais alta à esquerda e mais baixa à direita, no estilo terreno do EduSolos. Quatro ou cinco linhas azuis em U contornando a cortina, a de baixo seguindo a base impermeável, com um canal de fluxo sombreado.',
                },
              },
              {
                nome: 'Equipotenciais',
                legenda: 'As equipotenciais ligam pontos de mesma carga total. A carga perdida se divide igualmente entre as faixas.',
                espaco: {
                  id: '08-10c',
                  tipo: 'imagem',
                  prop: '16 / 9',
                  desc: 'corte de uma cortina de estacas-prancha cravada numa camada de areia sobre uma base impermeável, com a água mais alta à esquerda e mais baixa à direita, no estilo terreno do EduSolos. Linhas vermelhas saindo da cortina em leque até a base, numeradas, com uma faixa de perda de potencial sombreada.',
                },
              },
              {
                nome: 'A rede completa',
                legenda: 'Juntas, as duas famílias formam malhas quadradas. Da rede saem a vazão, a pressão neutra em qualquer ponto e o gradiente de saída, onde se verifica a areia movediça.',
                espaco: {
                  id: '08-10d',
                  tipo: 'imagem',
                  prop: '16 / 9',
                  desc: 'corte de uma cortina de estacas-prancha cravada numa camada de areia sobre uma base impermeável, com a água mais alta à esquerda e mais baixa à direita, no estilo terreno do EduSolos. As duas famílias juntas formando malhas quase quadradas, um círculo inscrito numa delas, um ponto A no meio da camada e o elemento de saída, junto à cortina do lado de baixo, destacado.',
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
      nome: 'Escavação com água brotando do fundo ou bombas de rebaixamento',
      secao: 'Força de percolação e tensões com fluxo',
      espaco: { id: '08-foto1', tipo: 'foto', prop: '4 / 3' },
    },
    {
      nome: 'Barragem de terra de um açude do Ceará, com o dreno de pé visível',
      secao: 'Areia movediça e filtros',
      espaco: { id: '08-foto2', tipo: 'foto', prop: '4 / 3' },
    },
    {
      nome: 'Ensaio de permeabilidade no laboratório',
      secao: 'Como se mede a permeabilidade',
      espaco: { id: '08-foto3', tipo: 'foto', prop: '4 / 3' },
    },
    {
      nome: 'Furo de sondagem com ensaio de infiltração',
      secao: 'Como se mede a permeabilidade',
      espaco: { id: '08-foto4', tipo: 'foto', prop: '4 / 3' },
    },
    {
      nome: 'Barbacãs drenando um muro de arrimo',
      secao: 'Areia movediça e filtros',
      espaco: { id: '08-foto5', tipo: 'foto', prop: '4 / 3' },
    },
    {
      nome: 'Manta geotêxtil sendo instalada',
      secao: 'Areia movediça e filtros',
      espaco: { id: '08-foto6', tipo: 'foto', prop: '4 / 3' },
    },
    {
      nome: 'Modelo físico de fluxo numa barragem, com corante marcando as linhas de fluxo',
      secao: 'Redes de fluxo',
      espaco: { id: '08-foto7', tipo: 'foto', prop: '4 / 3' },
    },
  ],
  teste: [
    {
      pergunta: 'A água vai sempre:',
      opcoes: ['De cima para baixo', 'Do ponto de maior carga total para o de menor', 'Do ponto de maior pressão para o de menor'],
      certa: 1,
      explicacao: 'O fluxo depende da diferença de carga total, a soma da altimétrica com a piezométrica. Pode subir, se a carga total embaixo for maior.',
    },
    {
      pergunta: 'Uma areia tem k de 10⁻⁴ m/s e uma argila, de 10⁻⁹ m/s. Qual serve para o núcleo de uma barragem?',
      opcoes: ['A areia', 'A argila', 'Tanto faz'],
      certa: 1,
      explicacao: 'O núcleo precisa barrar a água. Com o mesmo gradiente, a água leva horas para atravessar 1 m da areia e décadas para atravessar 1 m da argila.',
    },
    {
      pergunta: 'Para medir o k de uma argila em laboratório, o mais indicado é:',
      opcoes: ['O permeâmetro de carga constante', 'O permeâmetro de carga variável', 'O ensaio de bombeamento'],
      certa: 1,
      explicacao: 'Na argila passa pouca água; o tubo fino do permeâmetro de carga variável torna mensurável a queda de nível.',
    },
    {
      pergunta: 'A velocidade real da água nos poros, comparada com a velocidade de Darcy, é:',
      opcoes: ['Menor', 'Igual', 'Maior'],
      certa: 2,
      explicacao: 'A água só passa pelos vazios, uma área menor que a seção toda; a velocidade real é a de descarga dividida pela porosidade.',
    },
    {
      pergunta: 'Num fluxo ascendente, aumentando o gradiente, a tensão efetiva:',
      opcoes: ['Aumenta', 'Diminui, até poder se anular', 'Não muda'],
      certa: 1,
      explicacao: 'A força de percolação para cima alivia o peso submerso. No gradiente crítico a tensão efetiva é zero e a areia vira movediça.',
    },
    {
      pergunta: 'Por que o filtro no pé de uma barragem não pode ter vazios grandes demais?',
      opcoes: ['Porque fica pesado', 'Porque os grãos do solo passariam por ele', 'Porque a água não passaria'],
      certa: 1,
      explicacao: 'O filtro precisa deixar a água sair e segurar os grãos; o segundo critério de Terzaghi limita o D15 do filtro pelo D85 do solo.',
    },
    {
      pergunta: 'Numa rede de fluxo, as linhas equipotenciais:',
      opcoes: ['São paralelas às linhas de fluxo', 'Cruzam as linhas de fluxo em ângulo reto', 'Seguem as superfícies impermeáveis'],
      certa: 1,
      explicacao: 'Não há fluxo ao longo de uma equipotencial, então a água a atravessa a 90°. As superfícies impermeáveis é que são linhas de fluxo.',
    },
  ],
  siga: [
    { rotulo: 'Próximo tópico', topico: 'recalques', titulo: '9. Recalques', sub: 'Por que o prédio afunda' },
    { rotulo: 'Calcular', rota: 'tensoes', titulo: 'Tensões geostáticas', sub: 'Pressão neutra no perfil' },
    { rotulo: 'Ensaiar', rota: 'ensaiar', titulo: 'Permeâmetros', sub: 'Carga constante e variável' },
    { rotulo: 'Tópico anterior', topico: 'tensoes', titulo: '7. Tensões no solo', sub: 'O peso que ele carrega' },
  ],
  referencias: [
    'Pinto, C. S. Curso básico de mecânica dos solos. São Paulo: Oficina de Textos, 2000.',
    'Caputo, H. P. Mecânica dos solos e suas aplicações. Rio de Janeiro: LTC, 1991.',
    'Ortigão, J. A. R. Introdução à mecânica dos solos dos estados críticos. Rio de Janeiro: LTC, 1993.',
  ],
};
