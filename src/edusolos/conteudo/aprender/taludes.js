export default {
  n: 14,
  titulo: 'Taludes e contenções',
  sub: 'Encostas que ficam de pé',
  abertura: {
    fundo: '#e9b872',
    cor: '#14213d',
    fundoImagem: '#c8643a',
    selo: ['#14213d', '#e9b872'],
    botao: ['#14213d', '#ffffff'],
    numero: '270',
    corNumero: '#8a3a17',
    unidade: 'tirantes de 15 a 40 m',
    titulo: 'Um morro ancorado na rocha',
    texto: 'Depois dos temporais de 1966 e 1967, que deixaram mais de 300 mortos no Rio de Janeiro, a encosta do Corcovado foi estabilizada com 270 tirantes de 15 a 40 m, ancorados na rocha e presos a contrafortes de concreto.',
    espaco: {
      id: '14-abertura',
      tipo: 'foto',
      prop: '3 / 4',
      desc: 'a encosta do Corcovado vista de baixo, com a estrutura de contrafortes de concreto e as cabeças dos tirantes visíveis na rocha; ou uma cortina atirantada com as cabeças dos tirantes em linhas regulares. Usar foto do Wikimedia Commons com autor e licença.',
    },
  },
  secoes: [
    {
      id: 'taludes-e-encostas',
      titulo: 'Taludes e encostas',
      blocos: [
        'Talude é a superfície inclinada que liga duas superfícies do terreno em níveis diferentes. Os taludes naturais são as encostas. Os artificiais são feitos pelo homem: os de corte, abertos por escavação, e os de aterro, formados por solo lançado e compactado, além de pilhas de rejeito e bota-foras.',
        'Um talude tem crista, no topo, pé, na base, altura, que é a diferença de cota entre os dois, e inclinação. A inclinação pode ser dada como ângulo, como declividade em porcentagem ou como proporção entre a distância horizontal e a altura, como 2,0 para 1,0.',
        'Estudar a estabilidade de taludes serve para avaliar a segurança de encostas e taludes contra deslizamentos, decidir se são necessárias obras de estabilização, escolher a seção mais econômica de um corte ou aterro e entender, por retroanálise, as rupturas que já aconteceram. Aparece em cortes de estradas, barragens de terra, aterros sanitários, aterros sobre solos moles e no risco de deslizamento em encostas urbanas.',
        {
          figura: {
            titulo: 'Três taludes',
            grupo: 'Talude',
            vistas: [
              {
                nome: 'Encosta natural',
                legenda: 'Encosta: um talude natural, formado pela própria evolução do relevo.',
                espaco: {
                  id: '14-01a',
                  tipo: 'imagem',
                  prop: '16 / 9',
                  desc: 'corte de terreno no estilo terreno do EduSolos, sempre com as mesmas etiquetas: crista, pé, altura e inclinação, com um pequeno triângulo da proporção horizontal por vertical. Um morro com vegetação e solo residual sobre rocha, com casas no alto.',
                },
              },
              {
                nome: 'Talude de corte',
                legenda: 'Talude de corte: aberto por escavação, expõe as camadas do terreno.',
                espaco: {
                  id: '14-01b',
                  tipo: 'imagem',
                  prop: '16 / 9',
                  desc: 'corte de terreno no estilo terreno do EduSolos, sempre com as mesmas etiquetas: crista, pé, altura e inclinação, com um pequeno triângulo da proporção horizontal por vertical. Uma estrada cortando a encosta, com o talude escavado e as camadas expostas.',
                },
              },
              {
                nome: 'Talude de aterro',
                legenda: 'Talude de aterro: formado por solo lançado e compactado em camadas.',
                espaco: {
                  id: '14-01c',
                  tipo: 'imagem',
                  prop: '16 / 9',
                  desc: 'corte de terreno no estilo terreno do EduSolos, sempre com as mesmas etiquetas: crista, pé, altura e inclinação, com um pequeno triângulo da proporção horizontal por vertical. Uma estrada sobre um aterro compactado em camadas, com o talude do aterro gramado.',
                },
              },
            ],
          },
        },
      ],
    },
    {
      id: 'os-movimentos-de-massa',
      titulo: 'Os movimentos de massa',
      blocos: [
        'Os movimentos de massa são classificados pelo tipo de movimento e pelo material. Nas quedas, blocos de rocha ou massas maiores se soltam e caem em queda livre, com velocidade muito alta; o rolamento de matacões é um caso comum. No tombamento, o material gira em torno de um ponto da base, o que depende de estruturas geológicas muito inclinadas.',
        'Os escorregamentos são rápidos, de curta duração e com volume bem definido, e o centro de gravidade da massa se desloca para baixo e para fora do talude. Nos rotacionais, a superfície de ruptura é curva, e acontecem em materiais mais ou menos homogêneos e coesivos. Nos translacionais ou planares, a massa desliza ao longo de uma superfície plana, em geral uma descontinuidade ou plano de fraqueza, como o contato entre o solo e a rocha. No escorregamento em cunha, a massa desliza pela interseção de dois planos.',
        'Os escoamentos são movimentos contínuos, com ou sem superfície de ruptura definida. O rastejo, ou creep, é muito lento e pode ser constante, sazonal ou intermitente; percebe-se por árvores, postes e cercas inclinados. As corridas são rápidas e se comportam quase como um fluido, por excesso de água: corridas de lama, de areia e de detritos. Há ainda as expansões laterais e as subsidências, afundamentos do terreno.',
        {
          figura: {
            titulo: 'Como a encosta se move',
            grupo: 'Movimento',
            vistas: [
              {
                nome: 'Queda',
                legenda: 'Queda: blocos se soltam e caem em queda livre, muito rápido.',
                espaco: {
                  id: '14-02a',
                  tipo: 'imagem',
                  prop: '16 / 9',
                  desc: 'a mesma encosta em corte, com solo sobre rocha e uma estrada no pé, no estilo terreno do EduSolos, com o movimento escolhido em destaque e setas mostrando a direção. Um bloco de rocha se soltando de um paredão e caindo na estrada.',
                },
              },
              {
                nome: 'Tombamento',
                legenda: 'Tombamento: o bloco gira em torno de um ponto da base, ao longo de fraturas muito inclinadas.',
                espaco: {
                  id: '14-02b',
                  tipo: 'imagem',
                  prop: '16 / 9',
                  desc: 'a mesma encosta em corte, com solo sobre rocha e uma estrada no pé, no estilo terreno do EduSolos, com o movimento escolhido em destaque e setas mostrando a direção. Uma lasca alta de rocha girando para fora em torno da base.',
                },
              },
              {
                nome: 'Rotacional',
                legenda: 'Escorregamento rotacional: a massa gira sobre uma superfície curva, em solos mais ou menos homogêneos e coesivos.',
                espaco: {
                  id: '14-02c',
                  tipo: 'imagem',
                  prop: '16 / 9',
                  desc: 'a mesma encosta em corte, com solo sobre rocha e uma estrada no pé, no estilo terreno do EduSolos, com o movimento escolhido em destaque e setas mostrando a direção. Uma massa de solo deslizando sobre uma superfície curva em forma de colher, com um degrau no topo e o pé empurrado para fora.',
                },
              },
              {
                nome: 'Planar',
                legenda: 'Escorregamento planar: a massa desliza sobre um plano de fraqueza, como o contato entre o solo e a rocha.',
                espaco: {
                  id: '14-02d',
                  tipo: 'imagem',
                  prop: '16 / 9',
                  desc: 'a mesma encosta em corte, com solo sobre rocha e uma estrada no pé, no estilo terreno do EduSolos, com o movimento escolhido em destaque e setas mostrando a direção. Uma camada de solo deslizando sobre a superfície plana da rocha.',
                },
              },
              {
                nome: 'Rastejo',
                legenda: 'Rastejo: um movimento muito lento e contínuo, que se nota pelas árvores e postes inclinados.',
                espaco: {
                  id: '14-02e',
                  tipo: 'imagem',
                  prop: '16 / 9',
                  desc: 'a mesma encosta em corte, com solo sobre rocha e uma estrada no pé, no estilo terreno do EduSolos, com o movimento escolhido em destaque e setas mostrando a direção. A encosta inteira com árvores, postes e uma cerca inclinados morro abaixo, sem superfície de ruptura.',
                },
              },
              {
                nome: 'Corrida',
                legenda: 'Corrida: com excesso de água, a massa escoa rápido, quase como um fluido.',
                espaco: {
                  id: '14-02f',
                  tipo: 'imagem',
                  prop: '16 / 9',
                  desc: 'a mesma encosta em corte, com solo sobre rocha e uma estrada no pé, no estilo terreno do EduSolos, com o movimento escolhido em destaque e setas mostrando a direção. Uma língua de lama e detritos descendo por um vale e espalhando-se no pé.',
                },
              },
            ],
          },
        },
      ],
    },
    {
      id: 'por-que-uma-encosta-escorrega',
      titulo: 'Por que uma encosta escorrega',
      blocos: [
        'O escorregamento acontece quando as forças que tendem a mover a massa superam as que a seguram. Os fatores que levam a isso são de quatro tipos. Os geológicos incluem materiais problemáticos, como solos moles, colapsíveis ou sensíveis, rochas alteradas e descontinuidades com orientação desfavorável. Os geomorfológicos incluem a declividade e a forma da encosta, a erosão no pé por um rio e a remoção da vegetação. Os físicos são as chuvas intensas ou longas, o rebaixamento rápido de um reservatório e a expansão e contração de argilas.',
        'Os antrópicos, causados pela ocupação humana, estão por trás de grande parte dos acidentes urbanos: cortes com geometria inadequada, aterros mal compactados, lixo e entulho lançados nas encostas, remoção da vegetação, lançamento de águas de chuva e servidas sem drenagem e vazamentos de redes de água e esgoto.',
        'A água é o gatilho mais comum. Ela infiltra, aumenta o grau de saturação e faz sumir a coesão aparente dos solos não saturados; eleva o nível d’água e a pressão neutra, reduzindo a tensão efetiva e a resistência; e pode causar erosão interna, o piping. Por isso os escorregamentos se concentram nas chuvas. Estudos em Recife e em Cubatão relacionaram as ocorrências à chuva acumulada e à intensidade, e essas relações orientam os níveis de alerta da Defesa Civil.',
        'A vegetação ajuda: protege o solo do impacto da chuva, redistribui a água e as raízes aumentam a resistência. Mas árvores grandes também podem atrapalhar, pelo peso, pelo efeito de alavanca do vento nos troncos e pelas raízes que abrem fendas na rocha.',
        {
          figura: {
            titulo: 'O que a ocupação faz com a encosta',
            grupo: 'Situação',
            vistas: [
              {
                nome: 'Encosta natural',
                legenda: 'Com vegetação, a encosta recebe a chuva aos poucos e a água tem seus caminhos naturais.',
                espaco: {
                  id: '14-03a',
                  tipo: 'imagem',
                  prop: '16 / 9',
                  desc: 'a mesma encosta urbana em corte, no estilo terreno do EduSolos. Vegetação cobrindo a encosta, a água da chuva infiltrando aos poucos e escorrendo por linhas naturais.',
                },
              },
              {
                nome: 'Ocupação desordenada',
                legenda: 'Cortes verticais, aterros com lixo, água servida e vazamentos preparam o escorregamento.',
                espaco: {
                  id: '14-03b',
                  tipo: 'imagem',
                  prop: '16 / 9',
                  desc: 'a mesma encosta urbana em corte, no estilo terreno do EduSolos. Casas em cortes verticais, um aterro solto com lixo no meio da encosta, canos de água servida saindo para o solo, a vegetação removida e uma fossa vazando.',
                },
              },
              {
                nome: 'Depois da chuva',
                legenda: 'Na chuva, a água infiltra, a pressão neutra sobe, a coesão aparente some e a massa escorrega.',
                espaco: {
                  id: '14-03c',
                  tipo: 'imagem',
                  prop: '16 / 9',
                  desc: 'a mesma encosta urbana em corte, no estilo terreno do EduSolos. O nível d’água subiu dentro da encosta e uma massa de solo escorregou a partir do aterro de lixo, atingindo uma casa no pé.',
                },
              },
            ],
          },
        },
      ],
    },
    {
      id: 'os-sinais-de-que-vai-escorregar',
      titulo: 'Os sinais de que vai escorregar',
      blocos: [
        'Muitos escorregamentos dão sinais antes de acontecer, e reconhecê-los permite retirar as pessoas a tempo. Os principais são fendas abertas no solo, degraus ou batentes no terreno, estalos e trincas em paredes e pisos, água brotando em pontos onde antes não havia, árvores, postes e muros inclinados e o embarrigamento, o estufamento, no pé de um talude ou num muro de arrimo.',
        {
          figura: {
            titulo: 'Sinais na encosta',
            grupo: 'Sinal',
            vistas: [
              {
                nome: 'Fendas e degraus',
                legenda: 'Fendas e degraus no terreno mostram que a massa já começou a se deslocar.',
                espaco: {
                  id: '14-04a',
                  tipo: 'imagem',
                  prop: '16 / 9',
                  desc: 'a mesma encosta com uma casa e um muro de arrimo no pé, em ilustração chapada, com o sinal escolhido ampliado numa lupa amarela. Fendas curvas abertas no solo acima da casa e um degrau de alguns centímetros no terreno.',
                },
              },
              {
                nome: 'Trincas',
                legenda: 'Trincas novas em paredes e pisos, às vezes com estalos, indicam movimento do terreno.',
                espaco: {
                  id: '14-04b',
                  tipo: 'imagem',
                  prop: '16 / 9',
                  desc: 'a mesma encosta com uma casa e um muro de arrimo no pé, em ilustração chapada, com o sinal escolhido ampliado numa lupa amarela. Trincas diagonais nas paredes e no piso da casa.',
                },
              },
              {
                nome: 'Água brotando',
                legenda: 'Água brotando onde não havia sinaliza nível d’água alto ou um vazamento dentro da encosta.',
                espaco: {
                  id: '14-04c',
                  tipo: 'imagem',
                  prop: '16 / 9',
                  desc: 'a mesma encosta com uma casa e um muro de arrimo no pé, em ilustração chapada, com o sinal escolhido ampliado numa lupa amarela. Um olho d’água no meio da encosta com uma mancha úmida.',
                },
              },
              {
                nome: 'Árvores inclinadas',
                legenda: 'Árvores, postes e cercas inclinados são marcas de rastejo.',
                espaco: {
                  id: '14-04d',
                  tipo: 'imagem',
                  prop: '16 / 9',
                  desc: 'a mesma encosta com uma casa e um muro de arrimo no pé, em ilustração chapada, com o sinal escolhido ampliado numa lupa amarela. Árvores e um poste tortos encosta abaixo.',
                },
              },
              {
                nome: 'Muro embarrigado',
                legenda: 'Um muro estufado está recebendo mais empuxo do que suporta.',
                espaco: {
                  id: '14-04e',
                  tipo: 'imagem',
                  prop: '16 / 9',
                  desc: 'a mesma encosta com uma casa e um muro de arrimo no pé, em ilustração chapada, com o sinal escolhido ampliado numa lupa amarela. O muro de arrimo estufado no meio, com trincas horizontais.',
                },
              },
            ],
          },
        },
      ],
    },
    {
      id: 'o-fator-de-seguranca',
      titulo: 'O fator de segurança',
      blocos: [
        'A estabilidade de um talude se mede pelo fator de segurança, a razão entre a resistência ao cisalhamento do solo e a tensão cisalhante mobilizada, ou entre as forças que resistem e as que atuam. Com fator igual a 1, o talude está no limite da ruptura; acima de 1, há folga; abaixo de 1, ele não ficaria de pé.',
        'O fator de segurança exigido no projeto depende do que está em jogo. A NBR 11682:2009 combina o risco de perdas de vidas humanas com o risco de danos materiais e ambientais: quando os dois são altos, pede 1,5; quando os dois são baixos, 1,2. Para taludes provisórios ou de menor responsabilidade, o Manual da Geo-Rio traz valores próprios.',
        'As análises têm limitações conhecidas. Os movimentos reais são complexos e os métodos simplificam; o perfil é heterogêneo e as condições de fluxo, difíceis de definir; os parâmetros de resistência são incertos. Por isso a qualidade da investigação geotécnica, vista no tópico 11, decide a qualidade da análise.',
        {
          figura: {
            titulo: 'Resistência contra solicitação',
            grupo: 'Situação',
            vistas: [
              {
                nome: 'FS maior que 1',
                legenda: 'Com fator de segurança acima de 1, a resistência supera a solicitação e o talude tem folga.',
                espaco: {
                  id: '14-05a',
                  tipo: 'imagem',
                  prop: '16 / 9',
                  desc: 'um talude em corte com uma superfície de ruptura curva tracejada e, ao lado, uma balança de dois pratos: “forças que resistem” e “forças que atuam”. A balança pendendo para o lado da resistência, o talude intacto, com a etiqueta “estável”.',
                },
              },
              {
                nome: 'FS igual a 1',
                legenda: 'Com fator de segurança igual a 1, o talude está no limite da ruptura.',
                espaco: {
                  id: '14-05b',
                  tipo: 'imagem',
                  prop: '16 / 9',
                  desc: 'um talude em corte com uma superfície de ruptura curva tracejada e, ao lado, uma balança de dois pratos: “forças que resistem” e “forças que atuam”. A balança equilibrada e a superfície de ruptura em vermelho, com a etiqueta “equilíbrio limite”.',
                },
              },
              {
                nome: 'FS menor que 1',
                legenda: 'Abaixo de 1, a solicitação supera a resistência e o talude não fica de pé.',
                espaco: {
                  id: '14-05c',
                  tipo: 'imagem',
                  prop: '16 / 9',
                  desc: 'um talude em corte com uma superfície de ruptura curva tracejada e, ao lado, uma balança de dois pratos: “forças que resistem” e “forças que atuam”. A balança pendendo para as forças atuantes e a massa deslizando ao longo da superfície.',
                },
              },
            ],
          },
        },
      ],
    },
    {
      id: 'talude-infinito-e-metodo-das-fatias',
      titulo: 'Talude infinito e método das fatias',
      blocos: [
        'Os métodos mais usados são os de equilíbrio limite. Eles supõem uma superfície de ruptura bem definida, a massa de solo prestes a romper ao longo dela, um critério de ruptura, em geral o de Mohr-Coulomb, e um fator de segurança único ao longo de toda a superfície. São simples e dão bons resultados, mas não informam deformações.',
        'O caso mais simples é o talude infinito: uma camada de solo de espessura pequena perto do comprimento, menos de um décimo, sobre uma superfície paralela à encosta, como uma camada de solo residual sobre rocha. Numa areia sem coesão e sem água, o talude é estável enquanto a inclinação for menor que o ângulo de atrito, qualquer que seja a altura. Com coesão, existe uma profundidade crítica em que o fator de segurança chega a 1. Com fluxo de água paralelo à encosta, a pressão neutra reduz a tensão efetiva e o fator de segurança cai, chegando a quase a metade numa areia com o nível d’água na superfície.',
        'Para taludes de altura finita, com superfície de ruptura curva, usa-se o método das fatias. Arbitra-se uma superfície circular, divide-se a massa em fatias verticais e calcula-se, para cada uma, o peso e as forças na base. O fator de segurança sai da soma das forças resistentes dividida pela soma das atuantes. Como há mais incógnitas que equações, cada método faz uma hipótese sobre as forças entre as fatias. Fellenius as despreza e é conservador. Bishop simplificado considera as forças horizontais entre elas e dá fatores de segurança em geral de 5 % a 20 % maiores, exigindo iteração. Há métodos mais rigorosos, como os de Janbu, Spencer e Morgenstern-Price. Repete-se o cálculo para várias superfícies até achar a de menor fator de segurança, a superfície crítica, hoje quase sempre com programas de computador.',
        {
          figura: {
            titulo: 'Do talude infinito às fatias',
            grupo: 'Etapa',
            vistas: [
              {
                nome: 'Talude infinito',
                legenda: 'Talude infinito: uma camada fina sobre uma superfície paralela à encosta. Numa areia seca, é estável enquanto a inclinação for menor que o ângulo de atrito.',
                espaco: {
                  id: '14-06a',
                  tipo: 'imagem',
                  prop: '16 / 10',
                  desc: 'uma encosta longa com uma camada fina de solo sobre rocha, uma fatia destacada com o peso decomposto em componente normal e paralela à encosta, e a etiqueta “espessura menor que um décimo do comprimento”.',
                },
              },
              {
                nome: 'Com percolação',
                legenda: 'Com fluxo paralelo à encosta, a pressão neutra reduz a tensão efetiva e o fator de segurança cai, até cerca da metade numa areia.',
                espaco: {
                  id: '14-06b',
                  tipo: 'imagem',
                  prop: '16 / 10',
                  desc: 'a mesma encosta com o nível d’água na superfície e linhas de fluxo azuis paralelas à encosta, e a pressão neutra na base da fatia.',
                },
              },
              {
                nome: 'Método das fatias',
                legenda: 'Método das fatias: a massa acima da superfície é dividida em fatias, e o fator de segurança vem das forças na base de cada uma.',
                espaco: {
                  id: '14-06c',
                  tipo: 'imagem',
                  prop: '16 / 10',
                  desc: 'um talude finito com uma superfície circular, o centro e o raio marcados, e a massa dividida em oito fatias numeradas, com o peso e as forças na base de uma fatia destacada.',
                },
              },
              {
                nome: 'Superfície crítica',
                legenda: 'Repetindo para várias superfícies, a de menor fator de segurança é a crítica.',
                espaco: {
                  id: '14-06d',
                  tipo: 'imagem',
                  prop: '16 / 10',
                  desc: 'várias superfícies circulares tracejadas no mesmo talude, com o fator de segurança de cada uma escrito, e a de menor valor em vermelho.',
                },
              },
            ],
          },
        },
      ],
    },
    {
      id: 'a-erosao',
      titulo: 'A erosão',
      blocos: [
        'Erosão é o processo de desagregação e remoção de partículas do solo ou de fragmentos de rocha pela ação combinada da gravidade com a água, o vento, o gelo e os organismos. A erosão natural está em equilíbrio com a formação do solo; a acelerada, ou antrópica, não. Seus efeitos vão além do terreno: degradam o solo, assoreiam rios e reservatórios, poluem mananciais e agravam inundações.',
        'Na erosão hídrica pluvial, tudo começa com o impacto das gotas de chuva, que soltam as partículas, o splash, e formam crostas que reduzem a infiltração. Na erosão laminar, uma lâmina de água remove o solo de modo suave e uniforme. Na erosão linear, a água se concentra em linhas: os sulcos têm em geral menos de 50 cm de profundidade; as ravinas, mais de 50 cm; e as voçorocas surgem quando as ravinas se alargam e aprofundam, combinando o escoamento na superfície com o piping, a erosão interna no nível do lençol, que forma tubos vazios e provoca o desabamento das paredes.',
        'A erosão depende da erosividade da chuva, a capacidade de erodir, que cresce com a intensidade, a duração e a frequência; e da erodibilidade do solo, a facilidade de ser removido. A areia fina e o silte são os mais erodíveis: a areia grossa resiste ao transporte e a argila resiste à desagregação. Também contam a estrutura, a permeabilidade, o teor de matéria orgânica, a densidade, o aumento de argila em profundidade e a sucção, que torna os solos mais erodíveis no início das chuvas, quando ainda estão secos. O relevo, com a declividade e o comprimento da rampa, e a cobertura vegetal completam os fatores naturais. Os antrópicos são o desmatamento, a urbanização sem planejamento e as intervenções inadequadas, como galerias que despejam água sem dissipadores, loteamentos sem guia e sarjeta e canaletas que lançam a água direto no solo.',
        {
          figura: {
            titulo: 'Da gota à voçoroca',
            grupo: 'Estágio',
            vistas: [
              {
                nome: 'Splash',
                legenda: 'O impacto das gotas solta as partículas e forma crostas que reduzem a infiltração.',
                espaco: {
                  id: '14-07a',
                  tipo: 'imagem',
                  prop: '16 / 9',
                  desc: 'a mesma encosta de solo arenoso exposto, em corte e perspectiva leve, no estilo terreno do EduSolos. Uma gota grande ampliada batendo no solo e lançando partículas para os lados.',
                },
              },
              {
                nome: 'Laminar',
                legenda: 'Na erosão laminar, uma lâmina de água remove o solo de modo uniforme.',
                espaco: {
                  id: '14-07b',
                  tipo: 'imagem',
                  prop: '16 / 9',
                  desc: 'a mesma encosta de solo arenoso exposto, em corte e perspectiva leve, no estilo terreno do EduSolos. Uma lâmina fina de água escorrendo por toda a encosta, levando uma camada uniforme de solo.',
                },
              },
              {
                nome: 'Sulcos e ravinas',
                legenda: 'Concentrada, a água abre sulcos, com menos de 50 cm, e ravinas, mais fundas.',
                espaco: {
                  id: '14-07c',
                  tipo: 'imagem',
                  prop: '16 / 9',
                  desc: 'a mesma encosta de solo arenoso exposto, em corte e perspectiva leve, no estilo terreno do EduSolos. A água concentrada em canais rasos e, mais abaixo, em canais mais fundos, com uma régua marcando 50 cm.',
                },
              },
              {
                nome: 'Voçoroca',
                legenda: 'A voçoroca junta o escoamento na superfície com o piping no nível do lençol, e as paredes desabam.',
                espaco: {
                  id: '14-07d',
                  tipo: 'imagem',
                  prop: '16 / 9',
                  desc: 'a mesma encosta de solo arenoso exposto, em corte e perspectiva leve, no estilo terreno do EduSolos. Um canal largo e profundo, com paredes desabando, água brotando no fundo pelo nível d’água e tubos de piping nas paredes.',
                },
              },
            ],
          },
        },
      ],
    },
    {
      id: 'obras-sem-estrutura-de-contencao',
      titulo: 'Obras sem estrutura de contenção',
      blocos: [
        'Muitas instabilidades se resolvem sem uma estrutura de contenção. O retaludamento muda a geometria do talude: suavizar a inclinação, cortar a crista para tirar peso ou fazer um aterro no pé, uma berma, que é em geral mais eficaz que cortar a crista. Os cortes são feitos contínuos até cerca de 5 m e, acima disso, com banquetas intermediárias. Os aterros usam de preferência o solo local, compactado, sobre uma superfície escavada em degraus.',
        'A proteção superficial reduz a infiltração e a erosão. Pode ser natural, com gramíneas e vegetação de pequeno porte adaptada ao clima, biomantas e a selagem de fendas com solo argiloso; ou artificial, com geomantas, geocélulas, cimentado, tela argamassada nos taludes mais íngremes e alvenaria de pedra. Em emergências, lonas plásticas ancoradas na crista e ligadas à drenagem evitam a infiltração antes que a encosta sature, como foi feito na encosta do Seminário, no Crato.',
        'A drenagem superficial, com canaletas de crista, de berma e de pé, descidas d’água em degraus e dissipadores de energia, recolhe e conduz a chuva. A drenagem profunda, com drenos sub-horizontais de 6 a 18 m de comprimento, tubos perfurados envoltos em geotêxtil, rebaixa o nível d’água dentro do talude e evita o piping. Para massas que já se movem, usam-se muros de espera e barreiras vegetais.',
        {
          figura: {
            titulo: 'Estabilizar sem muro',
            grupo: 'Obra',
            vistas: [
              {
                nome: 'Retaludamento',
                legenda: 'Retaludamento: mudar a geometria. Um aterro no pé costuma ajudar mais que cortar a crista.',
                espaco: {
                  id: '14-08a',
                  tipo: 'imagem',
                  prop: '16 / 9',
                  desc: 'o mesmo talude de corte de uma estrada, em corte, no estilo terreno do EduSolos. A geometria original tracejada, a crista cortada e um aterro compactado no pé formando uma berma, com banquetas intermediárias.',
                },
              },
              {
                nome: 'Proteção superficial',
                legenda: 'Proteção superficial: vegetação, mantas e revestimentos reduzem a infiltração e a erosão.',
                espaco: {
                  id: '14-08b',
                  tipo: 'imagem',
                  prop: '16 / 9',
                  desc: 'o mesmo talude de corte de uma estrada, em corte, no estilo terreno do EduSolos. O talude coberto de grama e biomanta, com uma faixa de geocélula preenchida de solo e uma faixa de tela argamassada na parte mais íngreme.',
                },
              },
              {
                nome: 'Drenagem',
                legenda: 'Drenagem: canaletas conduzem a chuva e drenos profundos rebaixam o nível d’água dentro do talude.',
                espaco: {
                  id: '14-08c',
                  tipo: 'imagem',
                  prop: '16 / 9',
                  desc: 'o mesmo talude de corte de uma estrada, em corte, no estilo terreno do EduSolos. Canaletas na crista, nas banquetas e no pé, uma descida d’água em degraus com dissipador e drenos sub-horizontais saindo da face com água escorrendo.',
                },
              },
            ],
          },
        },
      ],
    },
    {
      id: 'obras-com-estrutura-de-contencao',
      titulo: 'Obras com estrutura de contenção',
      blocos: [
        'Quando não há espaço para retaludar, entram as estruturas de contenção. Além dos muros do tópico 13, há soluções que reforçam o próprio maciço.',
        'A cortina atirantada é uma parede de concreto armado, de 20 a 30 cm, presa ao terreno por tirantes protendidos, ancorados no solo ou na rocha além da cunha de ruptura. Serve para cortes e aterros de até cerca de 20 m, com um tirante para cada 6 m² de parede, mas é cara para taludes baixos. O solo grampeado usa chumbadores, os grampos, instalados em furos de cerca de 10 cm preenchidos com argamassa, sem protensão, a cada 1,5 m², com uma parede fina de concreto projetado sobre tela e drenagem. Serve para cortes de até cerca de 15 m e custa menos que a cortina atirantada.',
        'No solo reforçado, camadas de solo compactado são intercaladas com reforços que trabalham à tração: tiras metálicas, na terra armada, ou geossintéticos, como geogrelhas e geotêxteis. A face pode ser de placas pré-moldadas, blocos ou vegetação. A escolha da solução segue o princípio de cada obra: reduzir a pressão neutra pela drenagem, reduzir as forças que atuam pela geometria, aumentar as que resistem com bermas e reforços, ou suportar a massa com uma estrutura.',
        {
          figura: {
            titulo: 'Reforçando o maciço',
            grupo: 'Solução',
            vistas: [
              {
                nome: 'Cortina atirantada',
                legenda: 'Cortina atirantada: tirantes protendidos, ancorados além da cunha, prendem a parede de concreto. Até cerca de 20 m.',
                espaco: {
                  id: '14-09a',
                  tipo: 'imagem',
                  prop: '16 / 9',
                  desc: 'o mesmo corte vertical no terreno, em corte, com a cunha de ruptura tracejada atrás da face. Uma parede de concreto com três linhas de tirantes longos atravessando a cunha, com o trecho ancorado, mais grosso, além dela, e as cabeças dos tirantes na face.',
                },
              },
              {
                nome: 'Solo grampeado',
                legenda: 'Solo grampeado: grampos sem protensão costuram o maciço, com concreto projetado na face. Até cerca de 15 m.',
                espaco: {
                  id: '14-09b',
                  tipo: 'imagem',
                  prop: '16 / 9',
                  desc: 'o mesmo corte vertical no terreno, em corte, com a cunha de ruptura tracejada atrás da face. Uma malha densa de grampos curtos, sem protensão, atravessando a cunha, e uma camada fina de concreto projetado com tela na face, com drenos.',
                },
              },
              {
                nome: 'Solo reforçado',
                legenda: 'Solo reforçado: reforços que trabalham à tração entre camadas de aterro compactado.',
                espaco: {
                  id: '14-09c',
                  tipo: 'imagem',
                  prop: '16 / 9',
                  desc: 'o mesmo corte vertical no terreno, em corte, com a cunha de ruptura tracejada atrás da face. Um aterro em camadas com geogrelhas horizontais entre elas e uma face de blocos pré-moldados.',
                },
              },
            ],
          },
        },
      ],
    },
    {
      id: 'os-geossinteticos',
      titulo: 'Os geossintéticos',
      blocos: [
        'Geossintéticos são produtos de polímeros usados em obras de terra. Os polímeros mais comuns são o polietileno, o polipropileno e o PVC, com aditivos que mudam as propriedades ou dão durabilidade, como os estabilizantes contra a radiação ultravioleta, a que mais degrada os polímeros.',
        'Eles têm várias formas: geotêxteis, mantas tecidas ou não tecidas; geogrelhas, malhas abertas para reforço; geomembranas, praticamente impermeáveis; geomantas e geocélulas, para proteção contra erosão; e geodrenos e geotubos. As funções principais são reforço, filtração, drenagem, separação de camadas, impermeabilização e controle de erosão. Aparecem nesta página e nos tópicos 8 e 13: como filtro no pé de barragens, atrás de muros, envolvendo drenos e reforçando aterros.',
        {
          figura: {
            titulo: 'Tipos de geossintético',
            grupo: 'Tipo',
            vistas: [
              {
                nome: 'Geotêxtil',
                legenda: 'Geotêxtil: manta que filtra, drena e separa camadas.',
                espaco: {
                  id: '14-10a',
                  tipo: 'imagem',
                  prop: '16 / 9',
                  desc: 'o geossintético escolhido em destaque, em perspectiva leve sobre fundo creme, com um pequeno corte de obra embaixo mostrando o uso. Uma manta branca não tecida; o uso como filtro envolvendo a brita de um dreno.',
                },
              },
              {
                nome: 'Geogrelha',
                legenda: 'Geogrelha: malha aberta que reforça o solo, trabalhando à tração.',
                espaco: {
                  id: '14-10b',
                  tipo: 'imagem',
                  prop: '16 / 9',
                  desc: 'o geossintético escolhido em destaque, em perspectiva leve sobre fundo creme, com um pequeno corte de obra embaixo mostrando o uso. Uma grelha preta de malha retangular; o uso entre camadas de um aterro reforçado.',
                },
              },
              {
                nome: 'Geomembrana',
                legenda: 'Geomembrana: praticamente impermeável, para conter líquidos.',
                espaco: {
                  id: '14-10c',
                  tipo: 'imagem',
                  prop: '16 / 9',
                  desc: 'o geossintético escolhido em destaque, em perspectiva leve sobre fundo creme, com um pequeno corte de obra embaixo mostrando o uso. Uma lona preta lisa; o uso no fundo de um aterro sanitário ou de um reservatório.',
                },
              },
              {
                nome: 'Geocélula',
                legenda: 'Geocélula: colmeia que confina o solo e protege taludes contra a erosão.',
                espaco: {
                  id: '14-10d',
                  tipo: 'imagem',
                  prop: '16 / 9',
                  desc: 'o geossintético escolhido em destaque, em perspectiva leve sobre fundo creme, com um pequeno corte de obra embaixo mostrando o uso. Uma colmeia de tiras plásticas preenchida com solo e grama; o uso num talude.',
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
      nome: 'Escorregamento numa encosta urbana, com casas atingidas',
      secao: 'Por que uma encosta escorrega',
      espaco: { id: '14-foto1', tipo: 'foto', prop: '4 / 3' },
    },
    {
      nome: 'Rastejo com árvores inclinadas em Missão Velha',
      secao: 'Os movimentos de massa',
      espaco: { id: '14-foto2', tipo: 'foto', prop: '4 / 3' },
    },
    {
      nome: 'Voçoroca no Parque das Timbaúbas, em Juazeiro do Norte',
      secao: 'A erosão',
      espaco: { id: '14-foto3', tipo: 'foto', prop: '4 / 3' },
    },
    {
      nome: 'Erosão em loteamento na CE-292, entre Crato e Nova Olinda',
      secao: 'A erosão',
      espaco: { id: '14-foto4', tipo: 'foto', prop: '4 / 3' },
    },
    {
      nome: 'Lonas na encosta do Seminário, no Crato',
      secao: 'Obras sem estrutura de contenção',
      espaco: { id: '14-foto5', tipo: 'foto', prop: '4 / 3' },
    },
    {
      nome: 'Solo grampeado ou cortina atirantada em obra',
      secao: 'Obras com estrutura de contenção',
      espaco: { id: '14-foto6', tipo: 'foto', prop: '4 / 3' },
    },
    {
      nome: 'Geocélula ou geogrelha sendo instalada',
      secao: 'Os geossintéticos',
      espaco: { id: '14-foto7', tipo: 'foto', prop: '4 / 3' },
    },
  ],
  teste: [
    {
      pergunta: 'Num escorregamento rotacional, a superfície de ruptura é:',
      opcoes: ['Plana, seguindo a rocha', 'Curva', 'Inexistente'],
      certa: 1,
      explicacao: 'O movimento vem com uma rotação, sobre uma superfície curva, em materiais mais ou menos homogêneos e coesivos.',
    },
    {
      pergunta: 'Qual sinal indica que uma encosta pode estar se movendo?',
      opcoes: ['Grama mais verde', 'Árvores e postes inclinados e fendas no solo', 'Menos água na encosta'],
      certa: 1,
      explicacao: 'Inclinações, fendas, degraus, trincas e água brotando são indícios de movimento.',
    },
    {
      pergunta: 'Um talude com fator de segurança igual a 1 está:',
      opcoes: ['Muito seguro', 'No limite da ruptura', 'Já rompido'],
      certa: 1,
      explicacao: 'As forças que resistem igualam as que atuam; qualquer piora o leva à ruptura.',
    },
    {
      pergunta: 'Numa areia seca, um talude infinito é estável enquanto:',
      opcoes: ['A altura for menor que 5 m', 'A inclinação for menor que o ângulo de atrito', 'Não chover'],
      certa: 1,
      explicacao: 'Sem coesão e sem água, a altura não importa; só a inclinação comparada ao ângulo de atrito.',
    },
    {
      pergunta: 'Quais solos são mais erodíveis?',
      opcoes: ['Pedregulhos', 'Argilas', 'Areias finas e siltes'],
      certa: 2,
      explicacao: 'A areia grossa resiste ao transporte e a argila resiste à desagregação; a areia fina e o silte se soltam e são levados com facilidade.',
    },
    {
      pergunta: 'Para estabilizar um escorregamento rotacional, costuma ser mais eficaz:',
      opcoes: ['Cortar a crista', 'Fazer um aterro no pé', 'Plantar árvores grandes no topo'],
      certa: 1,
      explicacao: 'A berma no pé aumenta as forças que resistem justamente onde a massa tende a sair.',
    },
    {
      pergunta: 'Qual a diferença principal entre solo grampeado e cortina atirantada?',
      opcoes: [
        'O grampeado usa concreto armado espesso',
        'Os grampos não são protendidos; os tirantes são',
        'Os tirantes são mais curtos',
      ],
      certa: 1,
      explicacao: 'Os tirantes são protendidos e ancorados além da cunha; os grampos trabalham passivamente, mais curtos e mais próximos.',
    },
  ],
  siga: [
    { rotulo: 'Aprender', rota: 'aprender', titulo: 'Voltar ao terreno', sub: 'Todos os tópicos' },
    { rotulo: 'Rever', topico: 'investigacao', titulo: '11. Investigação geotécnica', sub: 'Conhecer antes de construir' },
    { rotulo: 'Tópico anterior', topico: 'muros', titulo: '13. Muros e estaca-prancha', sub: 'Segurar o terreno' },
  ],
  referencias: [
    'ABNT. NBR 11682: Estabilidade de encostas. Rio de Janeiro, 2009.',
    'Cruden, D. M.; Varnes, D. J. Landslide types and processes. Em: Turner, A. K.; Schuster, R. L. (ed.). Landslides: investigation and mitigation. Washington: Transportation Research Board, 1996. (Special Report 247).',
    'Fundação GEO-RIO. Manual técnico de encostas. Rio de Janeiro, 2000.',
  ],
};
