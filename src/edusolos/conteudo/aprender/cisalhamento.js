export default {
  n: 10,
  titulo: 'Cisalhamento',
  sub: 'Quando o solo rompe',
  abertura: {
    fundo: '#ffc83d',
    cor: '#14213d',
    fundoImagem: '#14213d',
    selo: ['#14213d', '#ffc83d'],
    botao: ['#14213d', '#ffffff'],
    numero: 'mais de 25°',
    corNumero: '#14213d',
    unidade: 'de inclinação em menos de um dia',
    titulo: 'O silo que deitou em um dia',
    texto: 'Em outubro de 1913, no Canadá, um silo de grãos recém-construído foi enchido pela primeira vez e, em menos de um dia, inclinou mais de 25 graus. A argila da fundação rompeu por cisalhamento sob o peso dos grãos. Um ano depois, o silo foi reaprumado e apoiado em pilares até a rocha.',
    espaco: {
      id: '10-abertura',
      tipo: 'foto',
      prop: '4 / 3',
      desc: 'o silo de grãos de Transcona, perto de Winnipeg, no Canadá, em outubro de 1913: a fileira de silos de concreto inclinada de lado, com o solo levantado em volta da base do lado que afundou. Foto histórica em preto e branco, em domínio público (Wikimedia Commons).',
    },
  },
  secoes: [
    {
      id: 'por-que-o-solo-rompe-por-cisalhamento',
      titulo: 'Por que o solo rompe por cisalhamento',
      blocos: [
        'Os solos resistem bem à compressão, mas têm resistência pequena à tração e ao cisalhamento. Quando um solo rompe, o que acontece é que as partículas deslizam ou rolam umas sobre as outras ao longo de uma superfície: uma ruptura por cisalhamento. Por isso, falar da resistência de um solo é, na prática, falar da sua resistência ao cisalhamento.',
        'Ela está por trás de quase todos os problemas de estabilidade da geotecnia: aterros sobre solos moles, taludes naturais e de corte, barragens, capacidade de carga de fundações, estruturas de contenção e pavimentos. Em todos eles a condição de segurança é a mesma: as tensões que o solo consegue resistir precisam ser maiores que as tensões que atuam sobre ele, vindas do peso próprio e das cargas externas.',
        {
          figura: {
            titulo: 'Onde o solo desliza',
            grupo: 'Obra',
            vistas: [
              {
                nome: 'Talude',
                legenda: 'Num talude, uma massa de solo desliza sobre uma superfície em que o cisalhamento passou da resistência.',
                espaco: {
                  id: '10-01a',
                  tipo: 'imagem',
                  prop: '16 / 9',
                  desc: 'corte de terreno no estilo terreno do EduSolos, com a superfície de ruptura desenhada como uma linha curva vermelha e a massa que desliza levemente deslocada, com setas ao longo da superfície. Uma lupa na superfície mostra os grãos deslizando uns sobre os outros. Uma encosta com uma cunha de solo escorregando pelo pé.',
                },
              },
              {
                nome: 'Fundação',
                legenda: 'Sob uma fundação carregada demais, o solo é empurrado para os lados e sobe em volta: é a ruptura por capacidade de carga.',
                espaco: {
                  id: '10-01b',
                  tipo: 'imagem',
                  prop: '16 / 9',
                  desc: 'corte de terreno no estilo terreno do EduSolos, com a superfície de ruptura desenhada como uma linha curva vermelha e a massa que desliza levemente deslocada, com setas ao longo da superfície. Uma lupa na superfície mostra os grãos deslizando uns sobre os outros. Uma sapata afundando e o solo subindo dos dois lados, com as superfícies de ruptura em forma de concha.',
                },
              },
              {
                nome: 'Aterro sobre argila mole',
                legenda: 'Um aterro construído rápido sobre argila mole pode romper antes que a argila ganhe resistência com o adensamento.',
                espaco: {
                  id: '10-01c',
                  tipo: 'imagem',
                  prop: '16 / 9',
                  desc: 'corte de terreno no estilo terreno do EduSolos, com a superfície de ruptura desenhada como uma linha curva vermelha e a massa que desliza levemente deslocada, com setas ao longo da superfície. Uma lupa na superfície mostra os grãos deslizando uns sobre os outros. Um aterro largo afundando de um lado, com a superfície curva passando pela camada de argila mole.',
                },
              },
            ],
          },
        },
      ],
    },
    {
      id: 'atrito-e-coesao',
      titulo: 'Atrito e coesão',
      blocos: [
        'A resistência ao cisalhamento vem da interação entre as partículas e tem duas parcelas. A primeira é o atrito, que depende da tensão normal. A analogia é a de um bloco apoiado num plano: para empurrá-lo é preciso uma força proporcional ao peso que o aperta contra o plano, e a constante é o coeficiente de atrito, a tangente do ângulo de atrito. Num solo, quanto maior a tensão normal efetiva entre os grãos, maior a resistência por atrito. Além do deslizamento, grãos encaixados precisam subir uns sobre os outros para se mover, o embricamento, que soma resistência nas areias compactas.',
        'A segunda parcela é a coesão, uma resistência que existe mesmo sem tensão normal, como uma cola entre as partículas. Ela pode vir da atração química entre partículas de argila, da cimentação dos grãos por carbonatos, sílica ou óxidos, herdada da rocha ou trazida pela água, e das tensões superficiais dos meniscos capilares num solo úmido não saturado. Esta última é a coesão aparente: some quando o solo seca ou se satura, como no castelo de areia.',
        {
          figura: {
            titulo: 'As duas parcelas',
            grupo: 'Parcela',
            vistas: [
              {
                nome: 'Atrito',
                legenda: 'Atrito: a resistência cresce com a força que aperta os grãos uns contra os outros, a tensão normal efetiva.',
                espaco: {
                  id: '10-02a',
                  tipo: 'imagem',
                  prop: '16 / 8',
                  desc: 'três painéis com a mesma moldura, em ilustração limpa; o painel escolhido em destaque e os outros esmaecidos. Em destaque: um bloco sobre um plano com o peso para baixo, a força lateral e a força de atrito, e ao lado dois grãos de areia em contato com a mesma decomposição de forças.',
                },
              },
              {
                nome: 'Coesão verdadeira',
                legenda: 'Coesão verdadeira: atração química entre partículas de argila ou cimentação dos grãos. Existe mesmo sem tensão normal.',
                espaco: {
                  id: '10-02b',
                  tipo: 'imagem',
                  prop: '16 / 8',
                  desc: 'três painéis com a mesma moldura, em ilustração limpa; o painel escolhido em destaque e os outros esmaecidos. Em destaque: grãos ligados por pontes de cimento cinza-claro, presos mesmo sem nenhuma força para baixo.',
                },
              },
              {
                nome: 'Coesão aparente',
                legenda: 'Coesão aparente: os meniscos de água num solo úmido puxam os grãos. Some quando o solo seca ou se satura.',
                espaco: {
                  id: '10-02c',
                  tipo: 'imagem',
                  prop: '16 / 8',
                  desc: 'três painéis com a mesma moldura, em ilustração limpa; o painel escolhido em destaque e os outros esmaecidos. Em destaque: grãos de areia úmida com meniscos azuis nos contatos puxando um contra o outro, e um pequeno castelo de areia ao lado.',
                },
              },
            ],
          },
        },
      ],
    },
    {
      id: 'tensoes-num-ponto-e-o-circulo-de-mohr',
      titulo: 'Tensões num ponto e o círculo de Mohr',
      blocos: [
        'Para estudar a ruptura, o solo é tratado como um meio contínuo, embora seja feito de grãos, água e ar. Num ponto do maciço atuam, em cada plano, uma tensão normal e uma tensão cisalhante, que mudam conforme a inclinação do plano. Sempre existem três planos ortogonais em que a tensão cisalhante é nula: os planos principais, com as tensões principais maior, intermediária e menor. Em muitos problemas de solos, como taludes e muros longos, considera-se o estado plano de deformação, em que só as tensões num plano interessam.',
        'Conhecidas as tensões principais maior e menor, as tensões num plano qualquer dependem do ângulo desse plano. Mohr mostrou que todos esses pares de tensão normal e cisalhante caem sobre um círculo num gráfico com a tensão normal no eixo horizontal e a cisalhante no vertical. O círculo corta o eixo horizontal nas duas tensões principais; seu centro fica na média delas e seu raio é a metade da diferença. Um ponto do círculo a um ângulo duas vezes maior que o do plano, medido a partir da tensão principal maior, dá as tensões naquele plano. A maior tensão cisalhante, igual ao raio, atua num plano a 45° dos planos principais.',
        {
          figura: {
            titulo: 'Girando o plano',
            grupo: 'Plano',
            vistas: [
              {
                nome: 'Plano horizontal',
                legenda: 'No plano horizontal só atua a tensão principal maior: o ponto fica no eixo, sem cisalhamento.',
                espaco: {
                  id: '10-03a',
                  tipo: 'imagem',
                  prop: '16 / 9',
                  desc: 'à esquerda, um elemento quadrado de solo com a tensão principal maior na vertical e a menor na horizontal, cortado por um plano inclinado, com as setas da tensão normal e da cisalhante sobre ele; à direita, o círculo de Mohr com o eixo da tensão normal e o da cisalhante, as tensões principais marcadas no eixo e o ponto do plano destacado em amarelo, com o ângulo duplo marcado a partir do centro. O mesmo círculo em todas as vistas. Plano horizontal; o ponto amarelo na tensão principal maior, no eixo, sem cisalhamento.',
                },
              },
              {
                nome: 'Plano a 30°',
                legenda: 'Girando o plano 30°, o ponto anda 60° no círculo. Já aparece tensão cisalhante.',
                espaco: {
                  id: '10-03b',
                  tipo: 'imagem',
                  prop: '16 / 9',
                  desc: 'à esquerda, um elemento quadrado de solo com a tensão principal maior na vertical e a menor na horizontal, cortado por um plano inclinado, com as setas da tensão normal e da cisalhante sobre ele; à direita, o círculo de Mohr com o eixo da tensão normal e o da cisalhante, as tensões principais marcadas no eixo e o ponto do plano destacado em amarelo, com o ângulo duplo marcado a partir do centro. O mesmo círculo em todas as vistas. Plano a 30°; o ponto amarelo a 60° no círculo.',
                },
              },
              {
                nome: 'Plano a 45°',
                legenda: 'A 45°, o ponto chega ao topo: é a maior tensão cisalhante, igual ao raio do círculo.',
                espaco: {
                  id: '10-03c',
                  tipo: 'imagem',
                  prop: '16 / 9',
                  desc: 'à esquerda, um elemento quadrado de solo com a tensão principal maior na vertical e a menor na horizontal, cortado por um plano inclinado, com as setas da tensão normal e da cisalhante sobre ele; à direita, o círculo de Mohr com o eixo da tensão normal e o da cisalhante, as tensões principais marcadas no eixo e o ponto do plano destacado em amarelo, com o ângulo duplo marcado a partir do centro. O mesmo círculo em todas as vistas. Plano a 45°; o ponto amarelo no topo do círculo, com o raio destacado.',
                },
              },
              {
                nome: 'Plano a 60°',
                legenda: 'A 60°, o cisalhamento diminui e a tensão normal se aproxima da principal menor.',
                espaco: {
                  id: '10-03d',
                  tipo: 'imagem',
                  prop: '16 / 9',
                  desc: 'à esquerda, um elemento quadrado de solo com a tensão principal maior na vertical e a menor na horizontal, cortado por um plano inclinado, com as setas da tensão normal e da cisalhante sobre ele; à direita, o círculo de Mohr com o eixo da tensão normal e o da cisalhante, as tensões principais marcadas no eixo e o ponto do plano destacado em amarelo, com o ângulo duplo marcado a partir do centro. O mesmo círculo em todas as vistas. Plano a 60°; o ponto amarelo a 120° no círculo, descendo para a tensão principal menor.',
                },
              },
            ],
          },
        },
      ],
    },
    {
      id: 'o-criterio-de-mohr-coulomb',
      titulo: 'O critério de Mohr-Coulomb',
      blocos: [
        'Coulomb propôs que não há ruptura enquanto a tensão cisalhante num plano não passar de um valor igual à coesão mais a tensão normal vezes a tangente do ângulo de atrito, dois parâmetros do material. Mohr propôs que não há ruptura enquanto o círculo do estado de tensões ficar dentro de uma curva, a envoltória dos círculos de ruptura observados em ensaios. A envoltória real é curva e difícil de usar; ela se aproxima por uma reta. Juntando as duas ideias, chega-se ao critério de Mohr-Coulomb: a envoltória é uma reta com intercepto c e inclinação φ. Quando a reta é só um ajuste, o c perde o sentido físico de coesão e se chama intercepto de coesão.',
        'Como a resistência vem dos contatos entre os grãos, ela depende da tensão efetiva. Em tensões efetivas, os parâmetros são o intercepto de coesão efetivo, c′, e o ângulo de atrito efetivo, φ′. Para uma areia, c′ é zero.',
        'Um estado de tensões é seguro quando o círculo fica abaixo da envoltória. O círculo que toca a envoltória representa a ruptura, e o ponto de contato dá as tensões no plano em que ela acontece.',
        {
          figura: {
            titulo: 'Até tocar a envoltória',
            grupo: 'Estado',
            vistas: [
              {
                nome: 'Longe da ruptura',
                legenda: 'Com o círculo bem abaixo da envoltória, o solo está longe de romper.',
                espaco: {
                  id: '10-04a',
                  tipo: 'imagem',
                  prop: '16 / 9',
                  desc: 'gráfico com a tensão normal efetiva no eixo horizontal e a cisalhante no vertical, com a envoltória de Mohr-Coulomb em reta e o intercepto de coesão e o ângulo de atrito marcados. A mesma tensão principal menor em todas as vistas. Um círculo pequeno bem abaixo da reta.',
                },
              },
              {
                nome: 'Mais perto',
                legenda: 'Aumentando a tensão principal maior, o círculo cresce e se aproxima da envoltória.',
                espaco: {
                  id: '10-04b',
                  tipo: 'imagem',
                  prop: '16 / 9',
                  desc: 'gráfico com a tensão normal efetiva no eixo horizontal e a cisalhante no vertical, com a envoltória de Mohr-Coulomb em reta e o intercepto de coesão e o ângulo de atrito marcados. A mesma tensão principal menor em todas as vistas. A tensão principal maior aumentou: o círculo cresceu e chegou perto da reta.',
                },
              },
              {
                nome: 'Na ruptura',
                legenda: 'Quando o círculo toca a envoltória, o solo rompe. O ponto de contato dá as tensões no plano de ruptura.',
                espaco: {
                  id: '10-04c',
                  tipo: 'imagem',
                  prop: '16 / 9',
                  desc: 'gráfico com a tensão normal efetiva no eixo horizontal e a cisalhante no vertical, com a envoltória de Mohr-Coulomb em reta e o intercepto de coesão e o ângulo de atrito marcados. A mesma tensão principal menor em todas as vistas. O círculo toca a reta, com o ponto de contato em vermelho e uma pequena figura do corpo de prova com o plano de ruptura inclinado.',
                },
              },
            ],
          },
        },
      ],
    },
    {
      id: 'o-ensaio-de-cisalhamento-direto',
      titulo: 'O ensaio de cisalhamento direto',
      blocos: [
        'O ensaio de cisalhamento direto segue a ideia de Coulomb. O corpo de prova, circular ou quadrado de 60 ou 100 mm, fica numa caixa bipartida. Aplica-se uma força vertical, que dá a tensão normal no plano horizontal entre as duas metades, e a metade de baixo é deslocada com velocidade controlada. Mede-se a força horizontal necessária, que dá a tensão cisalhante, e os deslocamentos horizontal e vertical.',
        'O resultado é uma curva da tensão cisalhante contra o deslocamento horizontal, com um pico de resistência e, depois de grandes deslocamentos, uma resistência residual menor. O deslocamento vertical mostra se o solo comprime ou dilata durante o cisalhamento. Repetindo o ensaio com três tensões normais diferentes, por exemplo 50, 100 e 200 kPa, obtêm-se três pares de tensão normal e cisalhante na ruptura, que definem a envoltória.',
        'O ensaio é feito drenado, com velocidade lenta o bastante para não gerar pressão neutra; assim, as tensões medidas são efetivas. Ele é simples e barato, mas o plano de ruptura é imposto e não se controla a drenagem nem se mede a pressão neutra.',
        {
          figura: {
            titulo: 'A caixa bipartida',
            grupo: 'Etapa',
            vistas: [
              {
                nome: 'Montagem',
                legenda: 'Montagem: o corpo de prova fica na caixa bipartida e recebe uma força vertical, que dá a tensão normal no plano do meio.',
                espaco: {
                  id: '10-05a',
                  tipo: 'imagem',
                  prop: '16 / 9',
                  desc: 'ilustração técnica da caixa de cisalhamento direto em corte, com as duas metades da caixa, pedras porosas e o corpo de prova no meio. As duas metades alinhadas e a força vertical aplicada em cima.',
                },
              },
              {
                nome: 'Durante o cisalhamento',
                legenda: 'A metade de baixo é deslocada devagar. A força horizontal medida dá a tensão cisalhante no plano imposto.',
                espaco: {
                  id: '10-05b',
                  tipo: 'imagem',
                  prop: '16 / 9',
                  desc: 'ilustração técnica da caixa de cisalhamento direto em corte, com as duas metades da caixa, pedras porosas e o corpo de prova no meio. A metade de baixo deslocada para a direita, o plano horizontal de ruptura marcado, a força horizontal medida e um extensômetro vertical em cima.',
                },
              },
              {
                nome: 'Três ensaios',
                legenda: 'Com três tensões normais, saem três pontos de ruptura. A reta que passa por eles é a envoltória.',
                espaco: {
                  id: '10-05c',
                  tipo: 'imagem',
                  prop: '16 / 9',
                  desc: 'ilustração técnica da caixa de cisalhamento direto em corte, com as duas metades da caixa, pedras porosas e o corpo de prova no meio. Em tamanho menor, à esquerda; à direita, um gráfico com três curvas da tensão cisalhante pelo deslocamento, com pico e residual, e embaixo os três pontos de ruptura num gráfico de tensão normal por cisalhante com a reta passando por eles.',
                },
              },
            ],
          },
        },
      ],
    },
    {
      id: 'o-ensaio-triaxial',
      titulo: 'O ensaio triaxial',
      blocos: [
        'O ensaio triaxial é o mais versátil e o mais usado. Um corpo de prova cilíndrico, envolto numa membrana de borracha, fica numa câmara cheia de água. Primeiro aplica-se uma tensão confinante igual em todas as direções; depois, por um pistão, uma carga axial controlada. Os planos horizontal e vertical do corpo de prova não têm cisalhamento, então são planos principais: no horizontal atua a tensão principal maior, no vertical a menor, igual à confinante. A diferença entre as duas é a tensão desviadora.',
        'Para cada tensão confinante, a tensão desviadora máxima define um círculo de Mohr de ruptura, e a reta que tangencia os círculos é a envoltória.',
        'A grande vantagem é controlar a drenagem, e daí vêm três tipos de ensaio. No adensado drenado (CD), a drenagem é permitida nas duas etapas: o corpo de prova adensa sob a confinante e é cisalhado devagar, sem gerar pressão neutra; dá parâmetros efetivos e serve para solos permeáveis e análises de longo prazo. No adensado não drenado (CU), adensa-se sob a confinante e cisalha-se sem drenagem, mais rápido, podendo-se medir a pressão neutra; dá parâmetros totais e efetivos e serve para analisar a curto e a longo prazo solos pouco permeáveis já adensados. No não adensado não drenado (UU), não há drenagem em nenhuma etapa, a umidade não muda, e os parâmetros são em tensões totais; é o caso típico de um aterro rápido sobre argila mole.',
        {
          figura: {
            titulo: 'A câmara triaxial',
            grupo: 'Etapa',
            vistas: [
              {
                nome: 'Confinamento',
                legenda: 'Primeiro, a água da câmara aplica a tensão confinante, igual em todas as direções.',
                espaco: {
                  id: '10-06a',
                  tipo: 'imagem',
                  prop: '16 / 9',
                  desc: 'ilustração técnica da câmara triaxial em corte: cilindro de acrílico cheio de água, corpo de prova com membrana entre pedras porosas e o cabeçote, pistão no topo e linhas de drenagem e de pressão neutra na base, com um registro. Setas azuis iguais em todas as direções sobre o corpo de prova.',
                },
              },
              {
                nome: 'Carregamento axial',
                legenda: 'Depois, o pistão aplica a tensão desviadora até a ruptura. O registro de drenagem define se o ensaio é CD, CU ou UU.',
                espaco: {
                  id: '10-06b',
                  tipo: 'imagem',
                  prop: '16 / 9',
                  desc: 'ilustração técnica da câmara triaxial em corte: cilindro de acrílico cheio de água, corpo de prova com membrana entre pedras porosas e o cabeçote, pistão no topo e linhas de drenagem e de pressão neutra na base, com um registro. O pistão descendo, uma seta vertical grande somada às azuis e o corpo de prova embarrigando.',
                },
              },
              {
                nome: 'Círculos de ruptura',
                legenda: 'Cada confinante dá um círculo de ruptura. A reta que tangencia os círculos é a envoltória.',
                espaco: {
                  id: '10-06c',
                  tipo: 'imagem',
                  prop: '16 / 9',
                  desc: 'ilustração técnica da câmara triaxial em corte: cilindro de acrílico cheio de água, corpo de prova com membrana entre pedras porosas e o cabeçote, pistão no topo e linhas de drenagem e de pressão neutra na base, com um registro. Em tamanho menor, à esquerda; à direita, três círculos de Mohr de tamanhos crescentes, de três confinantes, e a reta tangente a eles.',
                },
              },
            ],
          },
        },
      ],
    },
    {
      id: 'a-resistencia-das-areias',
      titulo: 'A resistência das areias',
      blocos: [
        'Nas areias, o ensaio usual é o triaxial drenado. O comportamento depende da compacidade. Uma areia compacta, ao ser cisalhada, precisa dilatar para os grãos passarem uns sobre os outros: mostra um pico de resistência e depois cai. Uma areia fofa se contrai e a resistência cresce até um valor final, sem pico. Com grandes deformações, as duas tendem ao mesmo índice de vazios, o índice de vazios crítico, em que a areia cisalha sem mudar de volume. Esse índice crítico diminui quando a tensão confinante aumenta.',
        'Também influenciam a granulometria (areias bem graduadas resistem mais), a forma dos grãos (angulosos travam mais que arredondados) e a tensão confinante. O tamanho dos grãos pouco influencia. A água tem pouca influência nas areias saturadas; nas não saturadas, os meniscos criam a coesão aparente.',
        {
          figura: {
            titulo: 'Fofa ou compacta',
            grupo: 'Areia',
            vistas: [
              {
                nome: 'Areia compacta',
                legenda: 'Areia compacta: os grãos precisam subir uns sobre os outros. A curva tem pico, e o volume aumenta.',
                espaco: {
                  id: '10-07a',
                  tipo: 'imagem',
                  prop: '16 / 9',
                  desc: 'à esquerda, uma lupa com os grãos durante o cisalhamento; à direita, dois gráficos empilhados contra a deformação axial: tensão desviadora em cima e variação de volume embaixo, com uma linha tracejada indicando o estado crítico no fim. Grãos encaixados subindo uns sobre os outros, com setas de dilatação; a curva de cima com pico e queda, a de baixo subindo (expansão).',
                },
              },
              {
                nome: 'Areia fofa',
                legenda: 'Areia fofa: os grãos caem nos vazios. Não há pico, o volume diminui, e as duas chegam ao mesmo estado crítico.',
                espaco: {
                  id: '10-07b',
                  tipo: 'imagem',
                  prop: '16 / 9',
                  desc: 'à esquerda, uma lupa com os grãos durante o cisalhamento; à direita, dois gráficos empilhados contra a deformação axial: tensão desviadora em cima e variação de volume embaixo, com uma linha tracejada indicando o estado crítico no fim. Grãos afastados caindo nos vazios; a curva de cima crescendo até um patamar, a de baixo descendo (contração).',
                },
              },
            ],
          },
        },
      ],
    },
    {
      id: 'a-resistencia-das-argilas',
      titulo: 'A resistência das argilas',
      blocos: [
        'Nas argilas, o que mais pesa é a história de tensões. O índice de vazios de uma areia depende de como os grãos se depositaram; o de uma argila depende das tensões que ela já sofreu. Por isso o comportamento no ensaio depende da relação entre a tensão confinante e a tensão de pré-adensamento vista no tópico 9. Uma argila normalmente adensada se comporta como uma areia fofa: contrai e não tem pico. Uma argila pré-adensada se comporta como uma areia compacta: tende a dilatar e mostra pico.',
        'A drenagem divide a análise. Na condição drenada, o carregamento é lento o bastante para não gerar excesso de pressão neutra: é a análise de longo prazo, em tensões efetivas. Na condição não drenada, o carregamento é tão rápido que não há tempo para a pressão neutra se dissipar: é a análise de curto prazo, em tensões totais.',
        'Nos ensaios drenados, o ângulo de atrito efetivo diminui quando o índice de plasticidade cresce. Valores típicos vão, por exemplo, de 30° a 38° para IP de 10 % e de 18° a 25° para IP de 60 %, com faixas um pouco menores para argilas de São Paulo.',
        'Nas rupturas rápidas de argilas moles, sem tempo de drenagem, mobiliza-se a resistência não drenada, Su, obtida no ensaio UU: os círculos de ruptura em tensões totais têm todos o mesmo tamanho, e a envoltória fica horizontal. Em argilas normalmente adensadas, a razão entre o Su e a tensão efetiva vertical é aproximadamente constante; em pré-adensadas, ela cresce com a RPA.',
        {
          figura: {
            titulo: 'História de tensões',
            grupo: 'Caso',
            vistas: [
              {
                nome: 'Normalmente adensada',
                legenda: 'Normalmente adensada: comporta-se como uma areia fofa, contrai e não tem pico.',
                espaco: {
                  id: '10-08a',
                  tipo: 'imagem',
                  prop: '16 / 9',
                  desc: 'à esquerda, uma pequena curva do índice de vazios contra o log da tensão com o ponto da argila; à direita, o resultado do ensaio. O ponto sobre a reta virgem; à direita, a tensão desviadora crescendo até um patamar, sem pico, com um ícone de areia fofa.',
                },
              },
              {
                nome: 'Pré-adensada',
                legenda: 'Pré-adensada: comporta-se como uma areia compacta, tende a dilatar e mostra pico.',
                espaco: {
                  id: '10-08b',
                  tipo: 'imagem',
                  prop: '16 / 9',
                  desc: 'à esquerda, uma pequena curva do índice de vazios contra o log da tensão com o ponto da argila; à direita, o resultado do ensaio. O ponto no trecho de recompressão; à direita, a curva com pico e queda, com um ícone de areia compacta.',
                },
              },
              {
                nome: 'Não drenada (UU)',
                legenda: 'Sem drenagem, os círculos em tensões totais têm o mesmo tamanho. A envoltória é horizontal, na altura da resistência não drenada, Su.',
                espaco: {
                  id: '10-08c',
                  tipo: 'imagem',
                  prop: '16 / 9',
                  desc: 'à esquerda, uma pequena curva do índice de vazios contra o log da tensão com o ponto da argila; à direita, o resultado do ensaio. À direita, três círculos de Mohr do mesmo tamanho em tensões totais, lado a lado, com a envoltória horizontal e a resistência não drenada marcada.',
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
      nome: 'Escorregamento em encosta com a cicatriz da ruptura',
      secao: 'Por que o solo rompe por cisalhamento',
      espaco: { id: '10-foto1', tipo: 'foto', prop: '4 / 3' },
    },
    {
      nome: 'Ruptura de aterro sobre solo mole',
      secao: 'Por que o solo rompe por cisalhamento',
      espaco: { id: '10-foto2', tipo: 'foto', prop: '4 / 3' },
    },
    {
      nome: 'Prensa de cisalhamento direto',
      secao: 'O ensaio de cisalhamento direto',
      espaco: { id: '10-foto3', tipo: 'foto', prop: '4 / 3' },
    },
    {
      nome: 'Câmara triaxial com corpo de prova rompido',
      secao: 'O ensaio triaxial',
      espaco: { id: '10-foto4', tipo: 'foto', prop: '4 / 3' },
    },
    {
      nome: 'Corpo de prova com o plano de ruptura inclinado',
      secao: 'O critério de Mohr-Coulomb',
      espaco: { id: '10-foto5', tipo: 'foto', prop: '4 / 3' },
    },
    {
      nome: 'Talude de corte em solo residual com blocos',
      secao: 'A resistência das argilas',
      espaco: { id: '10-foto6', tipo: 'foto', prop: '4 / 3' },
    },
  ],
  teste: [
    {
      pergunta: 'Quando um solo rompe, o que acontece com as partículas?',
      opcoes: ['Elas se quebram', 'Elas deslizam ou rolam umas sobre as outras', 'Elas se esticam'],
      certa: 1,
      explicacao: 'A ruptura dos solos é por cisalhamento, com deslocamento relativo entre partículas.',
    },
    {
      pergunta: 'A coesão aparente de uma areia úmida:',
      opcoes: ['Fica para sempre', 'Some quando a areia seca ou se satura', 'Vem da cimentação por óxidos'],
      certa: 1,
      explicacao: 'Ela vem dos meniscos capilares entre os grãos, que só existem com o solo úmido e não saturado.',
    },
    {
      pergunta: 'No círculo de Mohr, a maior tensão cisalhante atua num plano:',
      opcoes: ['Horizontal', 'A 45° dos planos principais', 'Vertical'],
      certa: 1,
      explicacao: 'Ela é igual ao raio do círculo, no topo, que corresponde a um ângulo duplo de 90°.',
    },
    {
      pergunta: 'Para uma areia limpa, o intercepto de coesão efetivo vale:',
      opcoes: ['Mais que o ângulo de atrito', 'Zero', 'Depende da umidade'],
      certa: 1,
      explicacao: 'Em tensões efetivas, a areia limpa não tem coesão; a resistência é só atrito.',
    },
    {
      pergunta: 'Um aterro será construído rapidamente sobre uma argila mole. Qual ensaio representa melhor a condição de fim de obra?',
      opcoes: ['CD', 'UU', 'Cisalhamento direto drenado'],
      certa: 1,
      explicacao: 'Sem tempo de drenagem, mobiliza-se a resistência não drenada da argila, medida no UU.',
    },
    {
      pergunta: 'Uma areia compacta, ao ser cisalhada:',
      opcoes: ['Contrai e não tem pico', 'Dilata e mostra um pico de resistência', 'Não muda de volume'],
      certa: 1,
      explicacao: 'Os grãos encaixados precisam subir uns sobre os outros; depois do pico, a resistência cai até o estado crítico.',
    },
  ],
  siga: [
    {
      rotulo: 'Próximo tópico',
      topico: 'investigacao',
      titulo: '11. Investigação geotécnica',
      sub: 'Conhecer antes de construir',
    },
    { rotulo: 'Calcular', titulo: 'Cisalhamento', sub: 'Em planejamento no EduSolos' },
    { rotulo: 'Ensaiar', rota: 'ensaiar', titulo: 'Cisalhamento direto e triaxial', sub: 'Os ensaios de resistência' },
    { rotulo: 'Tópico anterior', topico: 'recalques', titulo: '9. Recalques', sub: 'Por que o prédio afunda' },
  ],
  referencias: [
    'Gerscovich, D. M. S. Resistência ao cisalhamento. Notas de aula. Rio de Janeiro: FEN/UERJ, 2010.',
    'Pinto, C. S. Curso básico de mecânica dos solos. São Paulo: Oficina de Textos, 2000.',
  ],
};
