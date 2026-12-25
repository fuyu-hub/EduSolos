export default {
  n: 9,
  titulo: 'Recalques',
  sub: 'Por que o prédio afunda',
  abertura: {
    fundo: '#5b46c9',
    cor: '#ffffff',
    fundoImagem: '#d9d2ff',
    selo: ['#ffffff', '#5b46c9'],
    botao: ['#ffffff', '#5b46c9'],
    numero: '100+',
    corNumero: '#ffc83d',
    unidade: 'edifícios inclinados em Santos',
    titulo: 'Mais de 100 prédios tortos na orla',
    texto: 'Na orla de Santos, mais de 100 edifícios estão inclinados. Eles foram apoiados em fundações rasas sobre uma camada de areia, e embaixo dela havia argila mole, que foi se comprimindo devagar, mais de um lado que do outro.',
    espaco: {
      id: '09-abertura',
      tipo: 'foto',
      prop: '4 / 3',
      desc: 'dois edifícios residenciais vizinhos na orla de Santos, visivelmente inclinados um em direção ao outro, vistos da praia, com a areia e o calçadão em primeiro plano. Usar foto do Wikimedia Commons com autor e licença.',
    },
  },
  secoes: [
    {
      id: 'recalque-e-levantamento',
      titulo: 'Recalque e levantamento',
      blocos: [
        'Todo solo carregado se deforma. Dependendo das dimensões e da rigidez da fundação e das condições do subsolo, essa deformação vira deslocamentos verticais e horizontais na obra, que podem ir de pequenas trincas e inclinações até comprometer a estabilidade da estrutura. Numa fundação, os deslocamentos verticais são os que mais importam, e é deles que este tópico trata.',
        'Compressibilidade é a propriedade de um material diminuir de volume quando recebe forças externas. Recalque é o deslocamento vertical para baixo que resulta dessa compressão. Levantamento é o deslocamento para cima, que acontece quando o solo expande, típico de algumas argilas não saturadas que incham ao receber água, os solos expansivos do tópico 2.',
        'Num terreno homogêneo sob uma estrutura rígida, os recalques tendem a ser uniformes e o dano, pequeno. O problema aparece quando o recalque é desigual, por causa do terreno ou do carregamento. O recalque total é o valor absoluto do deslocamento de cada elemento de fundação; o recalque diferencial é a diferença entre os recalques totais de dois elementos. É o diferencial que inclina e trinca. A Torre de Pisa é o exemplo clássico: o solo compressível embaixo dela tinha deformabilidade variável, um lado comprimiu mais que o outro e a torre inclinou.',
        {
          figura: {
            titulo: 'Total e diferencial',
            grupo: 'Caso',
            vistas: [
              {
                nome: 'Recalque uniforme',
                legenda: 'Recalque uniforme: o prédio todo desce junto. Incomoda pouco, a não ser nas ligações com redes e calçadas.',
                espaco: {
                  id: '09-01a',
                  tipo: 'imagem',
                  prop: '16 / 10',
                  desc: 'corte de um sobrado simples sobre duas sapatas, no estilo terreno do EduSolos, com uma linha tracejada marcando a posição original do terreno e da base do prédio. O prédio inteiro desce por igual, sem trincas, com duas setas iguais para baixo sob as sapatas.',
                },
              },
              {
                nome: 'Recalque diferencial',
                legenda: 'Recalque diferencial: um apoio desce mais que o outro. É a diferença que inclina e trinca a estrutura.',
                espaco: {
                  id: '09-01b',
                  tipo: 'imagem',
                  prop: '16 / 10',
                  desc: 'corte de um sobrado simples sobre duas sapatas, no estilo terreno do EduSolos, com uma linha tracejada marcando a posição original do terreno e da base do prédio. Uma sapata desce mais que a outra, o prédio inclina levemente e aparece uma trinca diagonal na parede. Duas setas de tamanhos diferentes, com a diferença entre elas destacada.',
                },
              },
              {
                nome: 'Levantamento',
                legenda: 'Levantamento: uma argila expansiva que ganha água incha e empurra a obra para cima.',
                espaco: {
                  id: '09-01c',
                  tipo: 'imagem',
                  prop: '16 / 10',
                  desc: 'corte de um sobrado simples sobre duas sapatas, no estilo terreno do EduSolos, com uma linha tracejada marcando a posição original do terreno e da base do prédio. O centro do piso sobe sobre uma argila expansiva molhada, com trincas no piso e setas para cima; uma poça perto da parede indica de onde veio a água.',
                },
              },
            ],
          },
        },
      ],
    },
    {
      id: 'quanto-um-predio-pode-recalcar',
      titulo: 'Quanto um prédio pode recalcar',
      blocos: [
        'Algumas estruturas toleram mais deslocamento que outras, e estimar o recalque é parte essencial do projeto de uma fundação. Os danos se dividem em três tipos. Os estéticos não afetam a função nem a estabilidade, mas trazem sensação de insegurança. Os funcionais atrapalham o uso: portas que não fecham, tubulações rompidas, inclinações excessivas, vidros trincados. Os estruturais podem comprometer a estabilidade.',
        'Há limites propostos na literatura. Para sapatas isoladas em areia, Terzaghi e Peck sugerem um recalque admissível de 25 mm; Skempton e MacDonald admitem, para sapatas isoladas, cerca de 40 mm em areia e 65 mm em argila. Mais importante que o total é a distorção angular, a razão entre o recalque diferencial de dois apoios e a distância entre eles. Bjerrum (1963) e outros autores associam distorções de 1/300 a fissuras em paredes e divisórias e de 1/150 a danos estruturais.',
        'Velloso e Lopes lembram que prever recalques é um dos exercícios mais difíceis da geotecnia, e que o resultado de um cálculo, por mais sofisticado, deve ser lido como uma estimativa.',
        {
          figura: {
            titulo: 'A distorção angular',
            espaco: {
              id: '09-02',
              tipo: 'imagem',
              prop: '16 / 9',
              desc: 'dois pilares de um pórtico simples sobre sapatas, vistos de lado, com o pilar da direita mais baixo. Entre as bases, um triângulo destacado com o recalque diferencial na vertical e a distância entre os pilares na horizontal, e a etiqueta “distorção angular”. Abaixo, uma régua horizontal de distorção com três marcas: 1/500, 1/300 (fissuras em paredes) e 1/150 (danos estruturais), com ícones pequenos de parede trincada e de viga rompida.',
            },
          },
        },
      ],
    },
    {
      id: 'os-tipos-de-recalque',
      titulo: 'Os tipos de recalque',
      blocos: [
        'O recalque total de uma fundação se divide em parcelas. O recalque imediato, ou elástico, acontece logo que a carga é aplicada, sobretudo por distorção do solo; só é grande em proporção nas areias. Os recalques com o tempo vêm do adensamento das camadas argilosas saturadas: o adensamento primário, pela expulsão da água dos vazios, e o adensamento secundário, ou fluência, uma deformação viscosa que continua depois. Na maioria das argilas o secundário é pequeno perto do primário; nas argilas orgânicas pode pesar. Além desses, há o recalque por colapso, em solos não saturados que perdem volume ao ser molhados, e o recalque por contração de solos expansivos que secam.',
        'Os recalques também têm outras causas além da carga da obra: o rebaixamento do lençol freático, que aumenta as tensões efetivas e acelera o adensamento; vibrações, que compactam areias fofas; obras vizinhas, por escavação, cravação de estacas ou tráfego; o clima, que contrai argilas na seca; o colapso de solos não saturados molhados; e agentes químicos, como esgotos e ácidos, que alteram a estrutura de alguns solos.',
        {
          figura: {
            titulo: 'Recalque com o tempo',
            grupo: 'Solo',
            vistas: [
              {
                nome: 'Areia',
                legenda: 'Areia: o recalque é quase todo imediato, porque a água sai rápido dos vazios.',
                espaco: {
                  id: '09-03a',
                  tipo: 'imagem',
                  prop: '16 / 9',
                  desc: 'gráfico simples com o tempo no eixo horizontal e o recalque crescendo para baixo no vertical, com três trechos em cores fixas: imediato, adensamento primário e secundário. Ao lado da curva, um ícone pequeno do solo. Quase todo o recalque acontece no início: a curva desce reta e fica plana logo.',
                },
              },
              {
                nome: 'Argila inorgânica',
                legenda: 'Argila inorgânica: o recalque vem sobretudo do adensamento primário, que pode levar anos.',
                espaco: {
                  id: '09-03b',
                  tipo: 'imagem',
                  prop: '16 / 9',
                  desc: 'gráfico simples com o tempo no eixo horizontal e o recalque crescendo para baixo no vertical, com três trechos em cores fixas: imediato, adensamento primário e secundário. Ao lado da curva, um ícone pequeno do solo. Um pequeno recalque imediato, depois uma curva longa do adensamento primário e quase nada de secundário.',
                },
              },
              {
                nome: 'Argila orgânica',
                legenda: 'Argila orgânica: além do primário, o adensamento secundário continua e pesa no total.',
                espaco: {
                  id: '09-03c',
                  tipo: 'imagem',
                  prop: '16 / 9',
                  desc: 'gráfico simples com o tempo no eixo horizontal e o recalque crescendo para baixo no vertical, com três trechos em cores fixas: imediato, adensamento primário e secundário. Ao lado da curva, um ícone pequeno do solo. Depois do primário, o secundário continua descendo de forma visível, sem estabilizar.',
                },
              },
            ],
          },
        },
      ],
    },
    {
      id: 'o-ensaio-edometrico',
      titulo: 'O ensaio edométrico',
      blocos: [
        'Para estimar recalques é preciso conhecer a deformabilidade do solo. Quando a área carregada é muito extensa em relação à espessura da camada, como um aterro largo sobre argila, as deformações horizontais podem ser consideradas nulas e o problema é unidimensional. O ensaio que reproduz essa situação é o edométrico, ou de adensamento.',
        'Um corpo de prova cilíndrico é confinado num anel de aço, com pedras porosas no topo e na base para a água sair. A carga vertical chega por uma placa rígida, e uma bacia mantém a amostra sob água. A carga é aplicada em estágios, cada um mantido até a deformação estabilizar, o que se acompanha por uma curva de deformação com o tempo.',
        'O resultado é uma curva do índice de vazios contra a tensão efetiva vertical, quase sempre com a tensão em escala logarítmica, como propôs Terzaghi. Ela tem um trecho inicial pouco inclinado, em que o solo quase não se deforma, cuja inclinação é o índice de recompressão, Cr. A partir de uma certa tensão as deformações se intensificam num trecho quase reto, a reta virgem, em que a deformação não se recupera; sua inclinação é o índice de compressão, Cc. Se o solo for descarregado, a curva volta por um trecho cuja inclinação é o índice de expansão, Cs.',
        'A tensão que separa o trecho de recompressão da reta virgem é a tensão de pré-adensamento: a maior tensão efetiva que o solo já suportou. Ela se determina graficamente pelos métodos de Casagrande ou de Pacheco Silva. No de Casagrande, parte-se do ponto de menor raio de curvatura, traçam-se a tangente e a horizontal, a bissetriz entre elas, e prolonga-se a reta virgem até a bissetriz. No de Pacheco Silva, prolonga-se a reta virgem até a horizontal do índice de vazios inicial, desce-se até a curva e volta-se na horizontal até a reta virgem.',
        'Quando a área carregada é pequena em relação à espessura da camada, as deformações laterais contam, e o ensaio indicado passa a ser o triaxial, de onde saem o módulo de Young e o coeficiente de Poisson.',
        {
          figura: {
            titulo: 'A célula edométrica',
            espaco: {
              id: '09-04',
              tipo: 'imagem',
              prop: '16 / 10',
              desc: 'corte de uma célula edométrica em ilustração técnica limpa: anel de aço com o corpo de prova de argila no meio, pedra porosa em cima e embaixo, placa rígida de carga no topo com uma seta da carga, bacia com água em volta e um extensômetro de mostrador apoiado na placa. Setas azuis da água saindo pelas pedras porosas para cima e para baixo. Etiquetas curtas: “anel rígido: sem deformação lateral” e “pedras porosas: drenagem”.',
            },
          },
        },
        {
          figura: {
            titulo: 'A curva de compressão',
            espaco: {
              id: '09-05',
              tipo: 'grafico',
              prop: '16 / 10',
              desc: 'Gráfico gerado no EduSolos (Calcular, Recalque, botão Baixar gráfico): curva do índice de vazios contra a tensão efetiva vertical em escala logarítmica de uma argila, com o trecho de recompressão pouco inclinado, a reta virgem mais inclinada e um descarregamento no fim; Cr, Cc e Cs marcados nas inclinações e a tensão de pré-adensamento na transição, com a construção de Casagrande tracejada. Se o módulo não traçar essa curva, fazer como ilustração com os mesmos elementos.',
            },
          },
        },
      ],
    },
    {
      id: 'normalmente-adensada-ou-pre-adensada',
      titulo: 'Normalmente adensada ou pré-adensada',
      blocos: [
        'Comparando a tensão de pré-adensamento com a tensão efetiva atual no campo, a argila se classifica em três estados. A razão entre as duas é a razão de pré-adensamento, RPA. Na argila normalmente adensada, as duas são iguais e a RPA vale 1: a argila nunca suportou mais do que suporta hoje e está sobre a reta virgem. Na pré-adensada, a tensão de pré-adensamento é maior e a RPA passa de 1: a argila já esteve mais carregada. Na sub-adensada, a RPA é menor que 1: a argila ainda está adensando sob o próprio peso, como num depósito recente.',
        'A causa clássica do pré-adensamento é a remoção de uma sobrecarga, por erosão ou por escavação. A argila guarda na memória a maior tensão que sofreu. Outras causas são a subida do nível d’água, que reduz as tensões efetivas; o ressecamento perto da superfície, que forma uma crosta pré-adensada; o adensamento secundário; e cimentações por elementos solúveis, comuns em solos tropicais.',
        'A diferença importa muito: enquanto a carga nova não passa da tensão de pré-adensamento, a argila recompressa e recalca pouco; quando passa, entra na reta virgem e recalca muito mais.',
        {
          figura: {
            titulo: 'A memória da argila',
            grupo: 'Momento',
            vistas: [
              {
                nome: 'Depositada',
                legenda: 'Depositada e nunca descarregada, a argila está sobre a reta virgem: normalmente adensada.',
                espaco: {
                  id: '09-06a',
                  tipo: 'imagem',
                  prop: '16 / 9',
                  desc: 'à esquerda, um corte de terreno com um ponto A numa camada de argila; à direita, a curva do índice de vazios contra a tensão efetiva em escala log, com o ponto A marcado. Uma camada grossa de areia acima da argila e o ponto sobre a reta virgem, com a etiqueta “normalmente adensada”.',
                },
              },
              {
                nome: 'Sobrecarga removida',
                legenda: 'Tirada a sobrecarga, a argila descarrega, mas guarda a maior tensão que já sofreu: ficou pré-adensada.',
                espaco: {
                  id: '09-06b',
                  tipo: 'imagem',
                  prop: '16 / 9',
                  desc: 'à esquerda, um corte de terreno com um ponto A numa camada de argila; à direita, a curva do índice de vazios contra a tensão efetiva em escala log, com o ponto A marcado. A areia de cima foi escavada ou erodida, com um contorno tracejado de onde estava; o ponto voltou pelo trecho de descarregamento, com a etiqueta “pré-adensada”.',
                },
              },
              {
                nome: 'Carregada de novo',
                legenda: 'Recarregada, a argila recalca pouco até a tensão de pré-adensamento. Daí em diante, volta à reta virgem e recalca muito mais.',
                espaco: {
                  id: '09-06c',
                  tipo: 'imagem',
                  prop: '16 / 9',
                  desc: 'à esquerda, um corte de terreno com um ponto A numa camada de argila; à direita, a curva do índice de vazios contra a tensão efetiva em escala log, com o ponto A marcado. Um aterro novo em cima; o ponto sobe pelo trecho de recompressão, pouco inclinado, até a tensão de pré-adensamento e só então entra na reta virgem, mais inclinada.',
                },
              },
            ],
          },
        },
      ],
    },
    {
      id: 'o-recalque-por-adensamento',
      titulo: 'O recalque por adensamento',
      blocos: [
        'No caso unidimensional, o recalque de uma camada é a deformação vertical vezes a espessura da camada, e a deformação vem da variação do índice de vazios dividida por um mais o índice de vazios inicial. Na prática, calcula-se a deformação no centro da camada, com a tensão efetiva inicial e a final, que é a inicial mais o acréscimo trazido pela obra, calculado como no tópico 7.',
        'Para uma argila normalmente adensada, a deformação toda acontece na reta virgem e depende do Cc. Para uma pré-adensada, depende de a tensão final passar ou não da tensão de pré-adensamento: se não passar, só o Cr entra; se passar, entra o Cr até a tensão de pré-adensamento e o Cc daí em diante. Camadas grossas se dividem em subcamadas, e o recalque total é a soma.',
        'Para recalques imediatos ou em casos tridimensionais, usam-se soluções da teoria da elasticidade, com o módulo de Young e o coeficiente de Poisson do solo e fatores de forma e de espessura da camada, como na solução de Perloff para sapatas. Como o solo só se comporta como elástico numa faixa estreita de tensões, esses módulos variam e costumam ser estimados por correlações com o SPT ou o cone.',
        {
          figura: {
            titulo: 'Aterro sobre argila mole',
            grupo: 'Momento',
            vistas: [
              {
                nome: 'Antes do aterro',
                legenda: 'Antes do aterro, a argila está em equilíbrio com o peso das camadas de cima.',
                espaco: {
                  id: '09-07a',
                  tipo: 'imagem',
                  prop: '16 / 9',
                  desc: 'corte de terreno no estilo terreno do EduSolos, com areia em cima, uma camada de argila mole saturada no meio e areia embaixo, e uma placa de recalque com haste no centro da área do aterro. Terreno original, sem aterro, com a placa no nível zero.',
                },
              },
              {
                nome: 'Logo depois',
                legenda: 'Logo depois, quase nada recalcou: o acréscimo de tensão está todo na água, como excesso de pressão neutra.',
                espaco: {
                  id: '09-07b',
                  tipo: 'imagem',
                  prop: '16 / 9',
                  desc: 'corte de terreno no estilo terreno do EduSolos, com areia em cima, uma camada de argila mole saturada no meio e areia embaixo, e uma placa de recalque com haste no centro da área do aterro. Aterro largo de areia pronto em cima; a placa quase no mesmo nível; a argila com sinais de mais azuis indicando a água sob pressão.',
                },
              },
              {
                nome: 'Anos depois',
                legenda: 'Anos depois, a água saiu, a tensão efetiva subiu e a argila se comprimiu. O recalque é a soma do que cada subcamada encolheu.',
                espaco: {
                  id: '09-07c',
                  tipo: 'imagem',
                  prop: '16 / 9',
                  desc: 'corte de terreno no estilo terreno do EduSolos, com areia em cima, uma camada de argila mole saturada no meio e areia embaixo, e uma placa de recalque com haste no centro da área do aterro. A superfície do aterro mais baixa, a placa marcando o recalque, setas azuis da água saindo da argila para as areias de cima e de baixo e a camada de argila visivelmente mais fina.',
                },
              },
            ],
          },
        },
      ],
    },
    {
      id: 'o-tempo-do-adensamento',
      titulo: 'O tempo do adensamento',
      blocos: [
        'Terzaghi explicou o adensamento pela analogia da mola. Uma mola dentro de um cilindro cheio de água, com um pistão em cima e uma válvula: com a válvula fechada, a carga no pistão vai toda para a água, que é incompressível, e a mola não se deforma. Ao abrir a válvula, a água sai aos poucos e a carga passa da água para a mola, até a mola carregar tudo. No solo, a mola é o esqueleto de grãos, a água é a água dos vazios e a válvula é a permeabilidade. Como a argila é pouco permeável, a passagem da carga da água para os grãos leva tempo.',
        'No início, todo o acréscimo de tensão total vira acréscimo de pressão neutra; no fim, vira acréscimo de tensão efetiva. O grau de adensamento num ponto mede quanto disso já aconteceu: é ao mesmo tempo a fração da deformação final já ocorrida, a fração da tensão efetiva já transferida e a fração da pressão neutra já dissipada.',
        'A teoria do adensamento primário de Terzaghi supõe solo saturado e homogêneo, compressão e fluxo unidimensionais, fluxo segundo Darcy, água e grãos incompressíveis, propriedades constantes e variação linear do índice de vazios com a tensão efetiva. Ela leva a uma equação em que o excesso de pressão neutra se dissipa com o tempo, controlada pelo coeficiente de adensamento, cv, que combina a permeabilidade e a compressibilidade.',
        'O tempo entra pelo fator tempo, que cresce com o cv e com o tempo e diminui com o quadrado da distância de drenagem. Por isso a drenagem manda: uma camada drenada em cima e embaixo tem distância de drenagem igual à metade da espessura; drenada só de um lado, igual à espessura toda, e leva quatro vezes mais tempo para atingir o mesmo grau de adensamento. As isócronas mostram o excesso de pressão neutra ao longo da camada em vários instantes, dissipando primeiro perto das fronteiras drenantes.',
        {
          figura: {
            titulo: 'A mola de Terzaghi',
            grupo: 'Momento',
            vistas: [
              {
                nome: 'Válvula fechada',
                legenda: 'Com a válvula fechada, a água não sai e carrega todo o peso. A mola, que é o esqueleto do solo, não se deforma.',
                espaco: {
                  id: '09-08a',
                  tipo: 'imagem',
                  prop: '16 / 10',
                  desc: 'um cilindro transparente com uma mola dentro, cheio de água, um pistão com um peso em cima e uma pequena válvula no pistão; ao lado, duas barras, “água” e “mola”, mostrando quem carrega o peso, e um manômetro. A mola com o comprimento original, a barra da água cheia e a da mola vazia, o manômetro marcando pressão alta.',
                },
              },
              {
                nome: 'Válvula aberta',
                legenda: 'Com a válvula aberta, a água sai aos poucos e o peso passa para a mola. A válvula faz o papel da permeabilidade.',
                espaco: {
                  id: '09-08b',
                  tipo: 'imagem',
                  prop: '16 / 10',
                  desc: 'um cilindro transparente com uma mola dentro, cheio de água, um pistão com um peso em cima e uma pequena válvula no pistão; ao lado, duas barras, “água” e “mola”, mostrando quem carrega o peso, e um manômetro. Gotas saindo pela válvula, a mola um pouco comprimida, as duas barras pela metade, o manômetro baixando.',
                },
              },
              {
                nome: 'Fim do adensamento',
                legenda: 'No fim, a mola carrega todo o peso e a água volta à pressão inicial. Todo o acréscimo virou tensão efetiva.',
                espaco: {
                  id: '09-08c',
                  tipo: 'imagem',
                  prop: '16 / 10',
                  desc: 'um cilindro transparente com uma mola dentro, cheio de água, um pistão com um peso em cima e uma pequena válvula no pistão; ao lado, duas barras, “água” e “mola”, mostrando quem carrega o peso, e um manômetro. A mola comprimida, a água parada, a barra da mola cheia e a da água vazia, o manômetro em zero.',
                },
              },
            ],
          },
        },
        {
          figura: {
            titulo: 'A água sai pelas bordas',
            grupo: 'Momento',
            vistas: [
              {
                nome: 'Logo após a carga',
                legenda: 'Logo após a carga, o excesso de pressão neutra é igual em toda a camada.',
                espaco: {
                  id: '09-09a',
                  tipo: 'imagem',
                  prop: '16 / 9',
                  desc: 'à esquerda, uma camada de argila entre duas camadas de areia, com setas azuis da água saindo para cima e para baixo; à direita, um gráfico do excesso de pressão neutra ao longo da espessura da camada. O excesso igual em toda a espessura: curva retangular.',
                },
              },
              {
                nome: 'Meio do caminho',
                legenda: 'A água sai primeiro perto das areias. O meio da camada é o último a adensar.',
                espaco: {
                  id: '09-09b',
                  tipo: 'imagem',
                  prop: '16 / 9',
                  desc: 'à esquerda, uma camada de argila entre duas camadas de areia, com setas azuis da água saindo para cima e para baixo; à direita, um gráfico do excesso de pressão neutra ao longo da espessura da camada. O excesso já zerado nas bordas e ainda alto no meio: curva em arco.',
                },
              },
              {
                nome: 'Quase no fim',
                legenda: 'Quase no fim, sobra pouco excesso. Com uma face drenante só, a distância de drenagem dobra e o tempo fica quatro vezes maior.',
                espaco: {
                  id: '09-09c',
                  tipo: 'imagem',
                  prop: '16 / 9',
                  desc: 'à esquerda, uma camada de argila entre duas camadas de areia, com setas azuis da água saindo para cima e para baixo; à direita, um gráfico do excesso de pressão neutra ao longo da espessura da camada. Um arco bem baixo. No canto, uma versão pequena com drenagem só por cima, com o arco deslocado para baixo e a etiqueta “só uma face drenante: quatro vezes mais lento”.',
                },
              },
            ],
          },
        },
      ],
    },
    {
      id: 'colapso-e-expansao',
      titulo: 'Colapso e expansão',
      blocos: [
        'Alguns solos não saturados, ao serem molhados, perdem volume de repente: são os solos colapsíveis. Eles têm uma estrutura aberta, com grãos presos por vínculos que dependem da sucção, a pressão negativa da água nos meniscos. Quando entra água, a sucção cai, a tensão efetiva e os vínculos enfraquecem e a estrutura desaba. Num solo colapsível o recalque tem duas parcelas: uma imediata, pela carga, e outra pelo umedecimento, normalmente sem aumento de carga.',
        'O colapso se avalia no edômetro. No ensaio duplo, dois corpos de prova da mesma amostra, um na umidade natural e outro inundado, são carregados em estágios; a diferença entre as deformações para uma mesma tensão é a deformação de colapso. No ensaio simples, um corpo de prova é carregado na umidade natural até a tensão de projeto e então inundado.',
        'Os solos expansivos fazem o caminho contrário: incham ao ganhar água e contraem ao perder. Em laboratório, o ensaio de expansão livre inunda o corpo de prova sob uma tensão quase nula e mede a expansão; depois, o carregamento necessário para trazê-lo à altura inicial é a tensão de expansão. Uma argila de Rio Branco, no Acre, chegou a 10 % de expansão, com 160 kPa de tensão de expansão. A expansão depende da mineralogia (a montmorilonita é a vilã), da umidade inicial (quanto mais seco, mais expande) e do clima.',
        'Perto da superfície a umidade varia muito entre as estações; mais fundo, ela se estabiliza num valor de equilíbrio. A espessura que varia é a zona ativa, onde acontecem as variações de volume; abaixo dela, o solo fica estável.',
        {
          figura: {
            titulo: 'Colapso no edômetro',
            grupo: 'Etapa',
            vistas: [
              {
                nome: 'Carregando seco',
                legenda: 'Seco, o solo tem estrutura aberta, mas os vínculos e a sucção seguram os grãos. Recalca pouco.',
                espaco: {
                  id: '09-10a',
                  tipo: 'imagem',
                  prop: '16 / 9',
                  desc: 'à esquerda, uma lupa sobre a estrutura de um solo colapsível; à direita, uma curva de deformação contra a tensão. Grãos grandes ligados por pontes finas de argila e meniscos nos contatos; a curva descendo pouco.',
                },
              },
              {
                nome: 'Inundando',
                legenda: 'Ao molhar, a sucção cai e os vínculos enfraquecem. O solo recalca de repente, sem aumento de carga.',
                espaco: {
                  id: '09-10b',
                  tipo: 'imagem',
                  prop: '16 / 9',
                  desc: 'à esquerda, uma lupa sobre a estrutura de um solo colapsível; à direita, uma curva de deformação contra a tensão. Água azul entrando, as pontes se desmanchando; uma seta grande no gráfico descendo na vertical na tensão de projeto.',
                },
              },
              {
                nome: 'Depois do colapso',
                legenda: 'Depois do colapso, a estrutura ficou mais fechada. O degrau na curva é a deformação de colapso.',
                espaco: {
                  id: '09-10c',
                  tipo: 'imagem',
                  prop: '16 / 9',
                  desc: 'à esquerda, uma lupa sobre a estrutura de um solo colapsível; à direita, uma curva de deformação contra a tensão. Grãos rearranjados mais juntos; a curva com o degrau marcado como “deformação de colapso”.',
                },
              },
            ],
          },
        },
        {
          figura: {
            titulo: 'A zona ativa',
            espaco: {
              id: '09-11',
              tipo: 'imagem',
              prop: '16 / 9',
              desc: 'corte de terreno com uma casa térrea sobre argila expansiva e, ao lado, um gráfico da umidade com a profundidade com duas curvas, estação seca e estação chuvosa, bem afastadas perto da superfície e se juntando numa linha vertical de umidade de equilíbrio mais abaixo. Uma faixa marcada entre a superfície e o ponto de encontro, com a etiqueta “zona ativa”. Conferir com o perfil do litoral de Pernambuco (Jucá e Pontes Filho, 1997) citado nas notas.',
            },
          },
        },
      ],
    },
  ],
  fotos: [
    {
      nome: 'Prédios inclinados na orla de Santos',
      secao: 'Recalque e levantamento',
      espaco: { id: '09-foto1', tipo: 'foto', prop: '4 / 3' },
    },
    { nome: 'Torre de Pisa', secao: 'Recalque e levantamento', espaco: { id: '09-foto2', tipo: 'foto', prop: '4 / 3' } },
    {
      nome: 'Trinca diagonal em parede por recalque diferencial',
      secao: 'Quanto um prédio pode recalcar',
      espaco: { id: '09-foto3', tipo: 'foto', prop: '4 / 3' },
    },
    {
      nome: 'Placa de recalque instalada num aterro sobre solo mole',
      secao: 'O recalque por adensamento',
      espaco: { id: '09-foto4', tipo: 'foto', prop: '4 / 3' },
    },
    {
      nome: 'Prensa de adensamento no laboratório',
      secao: 'O ensaio edométrico',
      espaco: { id: '09-foto5', tipo: 'foto', prop: '4 / 3' },
    },
    {
      nome: 'Piso trincado e levantado por argila expansiva',
      secao: 'Colapso e expansão',
      espaco: { id: '09-foto6', tipo: 'foto', prop: '4 / 3' },
    },
  ],
  teste: [
    {
      pergunta: 'O que mais causa danos numa estrutura?',
      opcoes: ['O recalque total, mesmo que uniforme', 'O recalque diferencial', 'O recalque imediato'],
      certa: 1,
      explicacao: 'Recalques iguais em todos os apoios movem a estrutura inteira; a diferença entre eles é que inclina e trinca.',
    },
    {
      pergunta: 'Uma argila tem tensão de pré-adensamento maior que a tensão efetiva atual. Ela é:',
      opcoes: ['Normalmente adensada', 'Pré-adensada', 'Sub-adensada'],
      certa: 1,
      explicacao: 'A RPA passa de 1; a argila já suportou mais do que suporta hoje.',
    },
    {
      pergunta: 'Um aterro novo leva a tensão numa argila pré-adensada a um valor ainda abaixo da tensão de pré-adensamento. O recalque será:',
      opcoes: ['Pequeno, controlado pelo Cr', 'Grande, controlado pelo Cc', 'Nulo'],
      certa: 0,
      explicacao: 'Enquanto a tensão não passa da de pré-adensamento, a argila fica no trecho de recompressão.',
    },
    {
      pergunta: 'Na analogia de Terzaghi, logo depois de aplicar a carga, quem a suporta?',
      opcoes: ['A água', 'A mola', 'As duas igualmente'],
      certa: 0,
      explicacao: 'Com a válvula ainda fechada, a água incompressível pega toda a carga; ela passa para a mola à medida que a água sai.',
    },
    {
      pergunta: 'Duas camadas iguais de argila, uma drenada em cima e embaixo e outra só em cima. A segunda leva, para o mesmo grau de adensamento:',
      opcoes: ['O mesmo tempo', 'O dobro do tempo', 'Quatro vezes mais tempo'],
      certa: 2,
      explicacao: 'O tempo cresce com o quadrado da distância de drenagem, que dobra quando só uma face drena.',
    },
    {
      pergunta: 'Um solo poroso e seco recalca de repente quando um cano vaza embaixo da casa, sem aumento de carga. É:',
      opcoes: ['Adensamento primário', 'Colapso', 'Expansão'],
      certa: 1,
      explicacao: 'A água reduz a sucção que segurava os vínculos entre os grãos, e a estrutura aberta desaba.',
    },
  ],
  siga: [
    { rotulo: 'Próximo tópico', topico: 'cisalhamento', titulo: '10. Cisalhamento', sub: 'Quando o solo rompe' },
    { rotulo: 'Calcular', rota: 'recalque', titulo: 'Recalque', sub: 'Adensamento e tempo' },
    { rotulo: 'Ensaiar', rota: 'ensaiar', titulo: 'Adensamento', sub: 'O ensaio edométrico' },
    { rotulo: 'Tópico anterior', topico: 'hidraulica', titulo: '8. Hidráulica dos solos', sub: 'Água em movimento' },
  ],
  referencias: [
    'Bjerrum, L. Allowable settlement of structures. Em: European Conference on Soil Mechanics and Foundation Engineering. Wiesbaden, 1963.',
    'Pinto, C. S. Curso básico de mecânica dos solos. São Paulo: Oficina de Textos, 2000.',
    'Skempton, A. W.; MacDonald, D. H. The allowable settlements of buildings. Proceedings of the Institution of Civil Engineers, v. 5, 1956.',
    'Terzaghi, K.; Peck, R. B. Soil mechanics in engineering practice. 2. ed. Nova York: Wiley, 1967.',
    'Velloso, D. A.; Lopes, F. R. Fundações. v. 1. Rio de Janeiro: COPPE/UFRJ, 1997.',
  ],
};
