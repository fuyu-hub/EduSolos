export default {
  n: 12,
  titulo: 'Empuxo de terra',
  sub: 'O solo que empurra',
  abertura: {
    fundo: '#ffd9c7',
    cor: '#14213d',
    fundoImagem: '#c9421a',
    selo: ['#14213d', '#ffd9c7'],
    botao: ['#14213d', '#ffffff'],
    numero: '5 mm',
    corNumero: '#c9421a',
    unidade: 'bastam para o estado ativo',
    titulo: 'Basta o muro se mexer alguns milímetros',
    texto: 'Numa areia compacta, um muro de 5 m de altura que se afasta só 2,5 a 5 mm do solo já faz o empuxo cair ao valor mínimo, o ativo. Para chegar ao máximo, o passivo, o muro precisaria ser empurrado contra o solo de cinco a dez vezes mais.',
    espaco: {
      id: '12-abertura',
      tipo: 'imagem',
      prop: '4 / 3',
      desc: 'um muro de arrimo de 5 m em corte com o terrapleno atrás; no topo, uma régua milimétrica ampliada numa lupa mostra o pequeno afastamento entre o muro e o solo, e uma cunha de solo estreita está destacada atrás do muro. Fundo transparente sobre o painel coral.',
    },
  },
  secoes: [
    {
      id: 'o-que-e-empuxo',
      titulo: 'O que é empuxo',
      blocos: [
        'Empuxo é a força resultante das pressões laterais que o solo exerce sobre uma estrutura em contato com ele. Calculá-lo é a base do projeto de estruturas de contenção: muros de arrimo, cortinas de estacas-prancha, cortinas atirantadas, paredes de subsolos e encontros de pontes.',
        'O empuxo depende da tensão horizontal no solo, que por sua vez depende da tensão vertical efetiva vista no tópico 7 e de um coeficiente de empuxo. E esse coeficiente depende de como a estrutura se desloca: se ela fica parada, se se afasta do solo ou se é empurrada contra ele. Em cada caso o solo resiste de um jeito, e a força muda muito.',
        'Por unidade de comprimento da estrutura, o empuxo é a área do diagrama de tensões horizontais, e ele atua no centro de gravidade desse diagrama. Num diagrama triangular, como o de um solo homogêneo sem água, isso fica a um terço da altura, contado da base.',
        {
          figura: {
            titulo: 'Onde o solo empurra',
            grupo: 'Estrutura',
            vistas: [
              {
                nome: 'Muro de arrimo',
                legenda: 'Num muro de arrimo, o solo do terrapleno empurra a parede para a frente.',
                espaco: {
                  id: '12-01a',
                  tipo: 'imagem',
                  prop: '16 / 9',
                  desc: 'corte no estilo terreno do EduSolos com a estrutura de contenção e o solo atrás dela, e setas amarelas horizontais crescendo com a profundidade sobre a face da estrutura, com a resultante destacada a um terço da altura. Um muro de concreto segurando um desnível de terreno, com uma casa em cima.',
                },
              },
              {
                nome: 'Subsolo',
                legenda: 'A parede de um subsolo recebe o empuxo do terreno em volta, e as lajes a travam.',
                espaco: {
                  id: '12-01b',
                  tipo: 'imagem',
                  prop: '16 / 9',
                  desc: 'corte no estilo terreno do EduSolos com a estrutura de contenção e o solo atrás dela, e setas amarelas horizontais crescendo com a profundidade sobre a face da estrutura, com a resultante destacada a um terço da altura. A parede de concreto do subsolo de um prédio, com o solo de um lado e garagens do outro, travada pelas lajes.',
                },
              },
              {
                nome: 'Encontro de ponte',
                legenda: 'O encontro de uma ponte segura o aterro de acesso e ainda apoia o tabuleiro.',
                espaco: {
                  id: '12-01c',
                  tipo: 'imagem',
                  prop: '16 / 9',
                  desc: 'corte no estilo terreno do EduSolos com a estrutura de contenção e o solo atrás dela, e setas amarelas horizontais crescendo com a profundidade sobre a face da estrutura, com a resultante destacada a um terço da altura. O encontro de uma ponte com o aterro de acesso atrás e o tabuleiro apoiado em cima.',
                },
              },
            ],
          },
        },
      ],
    },
    {
      id: 'o-empuxo-em-repouso',
      titulo: 'O empuxo em repouso',
      blocos: [
        'Quando a estrutura não se desloca e o solo não sofre deformação lateral, o empuxo é o de repouso. O coeficiente de empuxo em repouso, K0, é a razão entre a tensão horizontal efetiva e a vertical efetiva, já vista no tópico 7. Para areias e argilas normalmente adensadas, a fórmula de Jaky estima K0 a partir do ângulo de atrito efetivo. Valores típicos ficam entre 0,5 e 0,65 em argilas normalmente adensadas, 0,45 e 0,5 em areias fofas e 0,4 e 0,45 em areias compactas; em argilas pré-adensadas, K0 cresce com a razão de pré-adensamento e pode passar de 1.',
        'É a condição de estruturas rígidas e bem travadas, como paredes de subsolo escoradas pelas lajes ou a parede impermeável de uma barragem subterrânea.',
        'Num perfil com várias camadas, cada camada tem o seu K0. Na passagem de uma camada para outra, a tensão vertical é a mesma, mas o coeficiente muda, e o diagrama de tensões horizontais dá um salto. A camada de cima funciona como uma sobrecarga uniforme sobre a de baixo. Uma sobrecarga na superfície, como um aterro ou um pátio de estacionamento, pode ser tratada como uma altura equivalente de solo, somando um retângulo ao diagrama.',
        {
          figura: {
            titulo: 'O diagrama em repouso',
            grupo: 'Caso',
            vistas: [
              {
                nome: 'Uma camada',
                legenda: 'Num solo homogêneo sem água, o diagrama é um triângulo e o empuxo atua a um terço da altura.',
                espaco: {
                  id: '12-02a',
                  tipo: 'imagem',
                  prop: '16 / 9',
                  desc: 'à esquerda, uma parede vertical rígida com o solo à direita, em corte; à direita da parede, o diagrama das tensões horizontais com a profundidade. Areia homogênea e um diagrama triangular, com a resultante a um terço da altura.',
                },
              },
              {
                nome: 'Duas camadas',
                legenda: 'Na mudança de camada a tensão vertical é a mesma, mas o K0 muda, e o diagrama dá um salto.',
                espaco: {
                  id: '12-02b',
                  tipo: 'imagem',
                  prop: '16 / 9',
                  desc: 'à esquerda, uma parede vertical rígida com o solo à direita, em corte; à direita da parede, o diagrama das tensões horizontais com a profundidade. Areia em cima e argila embaixo, e o diagrama com um salto na mudança de camada.',
                },
              },
              {
                nome: 'Com sobrecarga',
                legenda: 'Uma sobrecarga uniforme soma um retângulo ao diagrama, como se fosse uma altura a mais de solo.',
                espaco: {
                  id: '12-02c',
                  tipo: 'imagem',
                  prop: '16 / 9',
                  desc: 'à esquerda, uma parede vertical rígida com o solo à direita, em corte; à direita da parede, o diagrama das tensões horizontais com a profundidade. Uma carga uniforme na superfície, como um caminhão estacionado ou um aterro, e o diagrama com um retângulo somado ao triângulo.',
                },
              },
            ],
          },
        },
      ],
    },
    {
      id: 'ativo-e-passivo',
      titulo: 'Ativo e passivo',
      blocos: [
        'Se a estrutura se afasta do solo, a tensão horizontal cai, porque o solo, deixado mais livre, mobiliza a resistência ao cisalhamento e passa a se sustentar em parte sozinho. Ela cai até um valor mínimo, em que uma cunha de solo atrás da estrutura entra em ruptura: é o estado ativo, e a força é o empuxo ativo. É o que acontece atrás de um muro de arrimo, que sempre se desloca um pouco para a frente.',
        'Se a estrutura é empurrada contra o solo, a tensão horizontal sobe até um valor máximo, em que o solo também rompe, agora sendo levantado: é o estado passivo, e a força é o empuxo passivo. É o que acontece no solo à frente do pé de uma cortina ou contra a placa de uma ancoragem.',
        'Os deslocamentos necessários são muito diferentes. Para o estado ativo bastam deslocamentos pequenos, de 0,05 % a 0,2 % da altura nas areias, enquanto o passivo exige deslocamentos de cinco a dez vezes maiores. Por isso, em projeto, o empuxo passivo costuma ser reduzido por um fator de segurança ou simplesmente desprezado.',
        {
          figura: {
            titulo: 'O muro que se move',
            grupo: 'Movimento',
            vistas: [
              {
                nome: 'Parado',
                legenda: 'Parado, o muro recebe o empuxo em repouso.',
                espaco: {
                  id: '12-03a',
                  tipo: 'imagem',
                  prop: '16 / 9',
                  desc: 'à esquerda, um muro vertical com o solo à direita, em corte; à direita, um gráfico do coeficiente de empuxo contra o deslocamento do muro, com o repouso no meio, o ativo baixo à esquerda e o passivo alto à direita. O muro na posição original; o ponto no repouso.',
                },
              },
              {
                nome: 'Afastando',
                legenda: 'Afastando-se um pouco do solo, o empuxo cai rápido até o mínimo, o ativo, e uma cunha estreita entra em ruptura.',
                espaco: {
                  id: '12-03b',
                  tipo: 'imagem',
                  prop: '16 / 9',
                  desc: 'à esquerda, um muro vertical com o solo à direita, em corte; à direita, um gráfico do coeficiente de empuxo contra o deslocamento do muro, com o repouso no meio, o ativo baixo à esquerda e o passivo alto à direita. O muro inclinado levemente para longe do solo, uma cunha de solo estreita atrás dele com a superfície de ruptura plana, as setas de empuxo menores e o ponto descendo rápido até o ativo.',
                },
              },
              {
                nome: 'Empurrando',
                legenda: 'Empurrado contra o solo, o empuxo sobe até o máximo, o passivo, mas só com deslocamentos de cinco a dez vezes maiores.',
                espaco: {
                  id: '12-03c',
                  tipo: 'imagem',
                  prop: '16 / 9',
                  desc: 'à esquerda, um muro vertical com o solo à direita, em corte; à direita, um gráfico do coeficiente de empuxo contra o deslocamento do muro, com o repouso no meio, o ativo baixo à esquerda e o passivo alto à direita. O muro empurrado contra o solo, uma cunha larga sendo levantada, as setas maiores e o ponto subindo devagar até o passivo, com o deslocamento bem maior marcado.',
                },
              },
            ],
          },
        },
      ],
    },
    {
      id: 'a-teoria-de-rankine',
      titulo: 'A teoria de Rankine',
      blocos: [
        'Rankine estudou os estados ativo e passivo supondo solo homogêneo e isotrópico, superfície do terreno plana, parede vertical e lisa, sem atrito entre o solo e o muro, e ruptura ao mesmo tempo em todos os pontos do maciço.',
        'No círculo de Mohr do tópico 10, o estado em repouso é um círculo abaixo da envoltória. No estado ativo, a tensão vertical efetiva fica constante e a horizontal diminui: o círculo cresce para a esquerda até tocar a envoltória. No estado passivo, a horizontal aumenta até passar a vertical: o círculo cresce para a direita até tocar a envoltória do outro lado. Dessa construção saem os coeficientes de empuxo ativo e passivo, que dependem só do ângulo de atrito: o passivo é o inverso do ativo. Para uma areia com ângulo de atrito de 30°, o ativo vale um terço e o passivo, três.',
        'Os planos de ruptura também saem do círculo. No estado ativo, eles fazem 45° mais metade do ângulo de atrito com a horizontal; no passivo, 45° menos metade do ângulo de atrito. Por isso a cunha ativa é estreita e íngreme, e a passiva é larga e baixa.',
        'A teoria de Rankine tende a dar empuxos ativos um pouco maiores que a realidade, mas é muito usada por ser simples e porque o atrito entre o solo e o muro raramente é conhecido.',
        {
          figura: {
            titulo: 'Rankine no círculo de Mohr',
            grupo: 'Estado',
            vistas: [
              {
                nome: 'Repouso',
                legenda: 'Em repouso, o círculo fica abaixo da envoltória: o solo não está em ruptura.',
                espaco: {
                  id: '12-04a',
                  tipo: 'imagem',
                  prop: '16 / 9',
                  desc: 'à esquerda, um elemento de solo atrás de um muro com as tensões vertical e horizontal; à direita, o círculo de Mohr com a envoltória em reta, no estilo do tópico 10, com a tensão vertical efetiva sempre no mesmo lugar do eixo. Círculo pequeno, abaixo da envoltória, com a horizontal menor que a vertical.',
                },
              },
              {
                nome: 'Ativo',
                legenda: 'No estado ativo, a horizontal cai até o círculo tocar a envoltória. Os planos de ruptura ficam íngremes.',
                espaco: {
                  id: '12-04b',
                  tipo: 'imagem',
                  prop: '16 / 9',
                  desc: 'à esquerda, um elemento de solo atrás de um muro com as tensões vertical e horizontal; à direita, o círculo de Mohr com a envoltória em reta, no estilo do tópico 10, com a tensão vertical efetiva sempre no mesmo lugar do eixo. A horizontal diminuindo e o círculo crescendo para a esquerda até tocar a envoltória; os planos de ruptura no elemento a 45° mais metade do ângulo de atrito.',
                },
              },
              {
                nome: 'Passivo',
                legenda: 'No estado passivo, a horizontal sobe até passar a vertical e tocar a envoltória. Os planos de ruptura ficam baixos.',
                espaco: {
                  id: '12-04c',
                  tipo: 'imagem',
                  prop: '16 / 9',
                  desc: 'à esquerda, um elemento de solo atrás de um muro com as tensões vertical e horizontal; à direita, o círculo de Mohr com a envoltória em reta, no estilo do tópico 10, com a tensão vertical efetiva sempre no mesmo lugar do eixo. A horizontal maior que a vertical e o círculo crescendo para a direita até tocar a envoltória; os planos de ruptura a 45° menos metade do ângulo de atrito.',
                },
              },
            ],
          },
        },
      ],
    },
    {
      id: 'solos-coesivos-e-a-fenda-de-tracao',
      titulo: 'Solos coesivos e a fenda de tração',
      blocos: [
        'Num solo com coesão, a coesão diminui o empuxo ativo e aumenta o passivo. No estado ativo, perto da superfície, a teoria de Rankine dá tensões horizontais negativas, de tração, até uma certa profundidade. Como o solo não resiste à tração, aparece ali uma fenda vertical, a fenda de tração, e na prática não se conta com o alívio dessas tensões negativas.',
        'A profundidade em que a tensão horizontal ativa é nula é a profundidade crítica, e o empuxo ativo total se anula numa profundidade que é o dobro dela. Isso explica por que um corte vertical num solo coesivo pode ficar de pé sem escoramento até uma certa altura. Mas essa altura não é segura a longo prazo: a fenda pode encher de água na chuva, a coesão aparente pode sumir com a saturação, e o corte desaba.',
        {
          figura: {
            titulo: 'O corte que fica de pé',
            grupo: 'Situação',
            vistas: [
              {
                nome: 'Diagrama ativo',
                legenda: 'A coesão leva a tensões de tração perto da superfície, até a profundidade crítica.',
                espaco: {
                  id: '12-05a',
                  tipo: 'imagem',
                  prop: '16 / 9',
                  desc: 'um corte vertical numa argila, em corte lateral, no estilo terreno do EduSolos, com o diagrama das tensões horizontais ativas ao lado. O diagrama com uma parte negativa, de tração, perto da superfície, até a profundidade crítica marcada, e positivo abaixo.',
                },
              },
              {
                nome: 'A fenda',
                legenda: 'Como o solo não resiste à tração, abre-se uma fenda, e o alívio da tração deixa de contar.',
                espaco: {
                  id: '12-05b',
                  tipo: 'imagem',
                  prop: '16 / 9',
                  desc: 'um corte vertical numa argila, em corte lateral, no estilo terreno do EduSolos, com o diagrama das tensões horizontais ativas ao lado. Uma trinca vertical aberta na superfície atrás da crista, até a profundidade crítica, e o diagrama sem a parte de tração.',
                },
              },
              {
                nome: 'Fenda com água',
                legenda: 'Na chuva, a fenda enche de água e a coesão aparente some. O corte que ficava de pé desaba.',
                espaco: {
                  id: '12-05c',
                  tipo: 'imagem',
                  prop: '16 / 9',
                  desc: 'um corte vertical numa argila, em corte lateral, no estilo terreno do EduSolos, com o diagrama das tensões horizontais ativas ao lado. Chuva caindo, a fenda cheia de água azul, setas da pressão da água na fenda e um bloco de solo começando a tombar para dentro do corte.',
                },
              },
            ],
          },
        },
      ],
    },
    {
      id: 'terreno-inclinado-e-a-teoria-de-coulomb',
      titulo: 'Terreno inclinado e a teoria de Coulomb',
      blocos: [
        'Quando o terreno atrás do muro é inclinado, a teoria de Rankine ainda se aplica a solos sem coesão e paredes verticais, com coeficientes que dependem também da inclinação do terreno; o empuxo passa a ser paralelo à superfície do terreno. Há tabelas desses coeficientes para cada inclinação.',
        'Coulomb partiu de outra ideia, mais antiga que a de Rankine: considerou uma cunha de solo atrás do muro, limitada por uma superfície de ruptura plana, e estudou o equilíbrio das forças nessa cunha, que são o peso, a reação do solo e o empuxo. A teoria considera o atrito entre o solo e o muro, desde que o ângulo de atrito solo-muro seja conhecido, e aceita paredes e terrenos inclinados. O empuxo é o maior valor encontrado entre as cunhas possíveis.',
        'O ponto de aplicação do empuxo de Coulomb é incerto, e as duas teorias exigem terreno e parede planos. Quando o terreno é irregular ou há cargas no terrapleno, usam-se métodos gráficos, como os de Culmann e Poncelet.',
        {
          figura: {
            titulo: 'A cunha de Coulomb',
            grupo: 'Etapa',
            vistas: [
              {
                nome: 'Uma cunha',
                legenda: 'Coulomb estuda o equilíbrio de uma cunha de solo: o peso, a reação do solo e o empuxo fecham um triângulo de forças.',
                espaco: {
                  id: '12-06a',
                  tipo: 'imagem',
                  prop: '16 / 9',
                  desc: 'corte de um muro de parede inclinada com o terreno inclinado atrás, no estilo terreno do EduSolos. Uma cunha triangular de solo destacada, limitada por uma superfície de ruptura plana, com três forças sobre ela: peso, reação do solo inclinada pelo ângulo de atrito e empuxo inclinado pelo atrito solo-muro; ao lado, o triângulo de forças fechado.',
                },
              },
              {
                nome: 'Várias cunhas',
                legenda: 'Cada inclinação da superfície de ruptura dá um empuxo diferente.',
                espaco: {
                  id: '12-06b',
                  tipo: 'imagem',
                  prop: '16 / 9',
                  desc: 'corte de um muro de parede inclinada com o terreno inclinado atrás, no estilo terreno do EduSolos. Cinco superfícies tracejadas com inclinações diferentes e um pequeno gráfico do empuxo de cada uma.',
                },
              },
              {
                nome: 'A cunha crítica',
                legenda: 'O empuxo ativo é o maior valor entre as cunhas possíveis: o da cunha crítica.',
                espaco: {
                  id: '12-06c',
                  tipo: 'imagem',
                  prop: '16 / 9',
                  desc: 'corte de um muro de parede inclinada com o terreno inclinado atrás, no estilo terreno do EduSolos. A cunha que dá o maior empuxo em destaque, com o valor máximo marcado no gráfico.',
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
      nome: 'Muro de arrimo de gravidade com terreno atrás',
      secao: 'O que é empuxo',
      espaco: { id: '12-foto1', tipo: 'foto', prop: '4 / 3' },
    },
    {
      nome: 'Parede de subsolo em construção',
      secao: 'O empuxo em repouso',
      espaco: { id: '12-foto2', tipo: 'foto', prop: '4 / 3' },
    },
    {
      nome: 'Cortina atirantada com as cabeças dos tirantes',
      secao: 'Ativo e passivo',
      espaco: { id: '12-foto3', tipo: 'foto', prop: '4 / 3' },
    },
    {
      nome: 'Corte vertical em solo argiloso com fendas de tração no topo',
      secao: 'Solos coesivos e a fenda de tração',
      espaco: { id: '12-foto4', tipo: 'foto', prop: '4 / 3' },
    },
    {
      nome: 'Muro tombado ou rompido após chuva',
      secao: 'Solos coesivos e a fenda de tração',
      espaco: { id: '12-foto5', tipo: 'foto', prop: '4 / 3' },
    },
    { nome: 'Encontro de ponte com aterro', secao: 'O que é empuxo', espaco: { id: '12-foto6', tipo: 'foto', prop: '4 / 3' } },
  ],
  teste: [
    {
      pergunta: 'Um muro de arrimo que se desloca um pouco para a frente fica sujeito ao empuxo:',
      opcoes: ['Em repouso', 'Ativo', 'Passivo'],
      certa: 1,
      explicacao: 'Ao se afastar do solo, a tensão horizontal cai até o mínimo, o estado ativo.',
    },
    {
      pergunta: 'Para mobilizar o empuxo passivo, o deslocamento necessário é:',
      opcoes: ['Igual ao do ativo', 'Menor que o do ativo', 'Bem maior que o do ativo'],
      certa: 2,
      explicacao: 'O passivo exige deslocamentos de cinco a dez vezes maiores; por isso é reduzido ou desprezado em projeto.',
    },
    {
      pergunta: 'Para uma areia com ângulo de atrito de 30°, o coeficiente de empuxo passivo de Rankine vale:',
      opcoes: ['Um terço', 'Um', 'Três'],
      certa: 2,
      explicacao: 'O ativo vale um terço e o passivo, o inverso, três.',
    },
    {
      pergunta: 'Num solo homogêneo sem água, o empuxo atua:',
      opcoes: ['No topo do muro', 'A um terço da altura, a partir da base', 'Na metade da altura'],
      certa: 1,
      explicacao: 'O diagrama é triangular, e o centro de gravidade de um triângulo fica a um terço da base.',
    },
    {
      pergunta: 'A fenda de tração aparece:',
      opcoes: ['Em areias secas', 'Perto da superfície, em solos coesivos no estado ativo', 'No pé do muro, no estado passivo'],
      certa: 1,
      explicacao: 'A coesão leva a tensões horizontais negativas perto da superfície, e o solo, que não resiste à tração, trinca.',
    },
    {
      pergunta: 'Qual hipótese de Rankine a teoria de Coulomb deixa de fazer?',
      opcoes: ['Solo homogêneo', 'Muro liso, sem atrito com o solo', 'Terreno plano'],
      certa: 1,
      explicacao: 'Coulomb considera o atrito entre o solo e o muro; os dois ainda exigem superfícies planas.',
    },
  ],
  siga: [
    { rotulo: 'Próximo tópico', topico: 'muros', titulo: '13. Muros e estaca-prancha', sub: 'Segurar o terreno' },
    { rotulo: 'Rever', topico: 'cisalhamento', titulo: '10. Cisalhamento', sub: 'O círculo de Mohr' },
    {
      rotulo: 'Tópico anterior',
      topico: 'investigacao',
      titulo: '11. Investigação geotécnica',
      sub: 'Conhecer antes de construir',
    },
    { rotulo: 'Aprender', rota: 'aprender', titulo: 'Voltar ao terreno', sub: 'Todos os tópicos' },
  ],
  referencias: [
    'Caputo, H. P. Mecânica dos solos e suas aplicações. Rio de Janeiro: LTC, 1991.',
    'Jaky, J. The coefficient of earth pressure at rest. Journal of the Society of Hungarian Architects and Engineers, 1944.',
    'Pinto, C. S. Curso básico de mecânica dos solos. São Paulo: Oficina de Textos, 2000.',
  ],
};
