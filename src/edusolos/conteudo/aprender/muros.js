export default {
  n: 13,
  titulo: 'Muros e estaca-prancha',
  sub: 'Segurar o terreno',
  abertura: {
    fundo: '#2f6b22',
    cor: '#ffffff',
    fundoImagem: '#fff6df',
    imagemAntes: true,
    selo: ['#fff6df', '#2f6b22'],
    botao: ['#fff6df', '#2f6b22'],
    numero: '2×',
    corNumero: '#ffc83d',
    unidade: 'o empuxo, sem drenagem',
    titulo: 'A água pode dobrar o empuxo',
    texto: 'Grande parte dos acidentes com muros de arrimo vem da água acumulada atrás deles. Sem drenagem, a água pode chegar a duplicar o empuxo, e por isso os barbacãs, aqueles furos na face do muro, não são enfeite.',
    espaco: {
      id: '13-abertura',
      tipo: 'foto',
      prop: '3 / 4',
      desc: 'um muro de arrimo de concreto ou alvenaria com uma fileira de barbacãs na face, alguns com água escorrendo e manchas escuras de umidade abaixo deles, logo depois de uma chuva.',
    },
  },
  secoes: [
    {
      id: 'estruturas-de-contencao',
      titulo: 'Estruturas de contenção',
      blocos: [
        'Estruturas de contenção são obras projetadas para resistir a empuxos de terra ou de água, a cargas estruturais e a outros esforços de construções vizinhas. Elas são usadas quando é preciso manter um desnível no terreno e não há espaço para vencê-lo com um talude.',
        'Um muro tem nomes para cada parte. A crista é o topo; o corpo é a parede; o tardoz é a face voltada para o solo contido, o terrapleno ou reaterro; a base apoia o muro na fundação, às vezes com um dente para aumentar a resistência ao deslizamento.',
        'Os muros se dividem pela forma de resistir. Os de gravidade se opõem ao empuxo pelo próprio peso; os de flexão são mais esbeltos e usam o peso do solo sobre a base; e há os ancorados, com tirantes. Quando o desnível é maior ou não há espaço para a base de um muro, entram as cortinas, como as de estaca-prancha.',
        {
          figura: {
            titulo: 'As partes de um muro',
            espaco: {
              id: '13-01',
              tipo: 'imagem',
              prop: '16 / 9',
              desc: 'corte transversal de um muro de arrimo de gravidade trapezoidal de concreto, em ilustração técnica limpa no estilo terreno do EduSolos, com o terrapleno à direita e o terreno mais baixo à esquerda. Etiquetas curtas apontando cada parte: crista, corpo, tardoz, base, dente, fundação e terrapleno. Uma seta amarela do empuxo sobre o tardoz e uma seta do peso próprio no centro do muro.',
            },
          },
        },
      ],
    },
    {
      id: 'os-muros-de-gravidade',
      titulo: 'Os muros de gravidade',
      blocos: [
        'Muros de gravidade são estruturas corridas que resistem ao empuxo pelo peso próprio. Servem para desníveis pequenos a médios, de até cerca de 5 m, e podem ser feitos de vários materiais.',
        'Os de pedra arrumada à mão resistem pelo encaixe dos blocos; são simples, baratos quando há pedra no local e drenantes, mas indicados só até cerca de 2 m. Com argamassa chegam a uns 3 m, mas perdem a drenagem. Os de concreto ciclópico, com concreto e blocos de rocha numa fôrma, são econômicos até cerca de 4 m, com base da ordem da metade da altura, e precisam de drenagem por serem impermeáveis.',
        'Os gabiões são gaiolas de arame galvanizado, em malha hexagonal de dupla torção, cheias de pedras. São flexíveis, acompanham recalques diferenciais sem romper e são permeáveis. Os crib walls, ou muros em fogueira, são montados com peças pré-moldadas encaixadas e cheias de material granular. Os muros de sacos de solo-cimento empilham sacos de mistura compactada, com custo da ordem de 60 % do de um muro de concreto armado. E os muros de pneus usam camadas de pneus amarrados e cheios de solo compactado, reaproveitando pneus descartados, mas deformam mais que os outros.',
        {
          figura: {
            titulo: 'Muros de gravidade',
            grupo: 'Tipo',
            vistas: [
              {
                nome: 'Pedra',
                legenda: 'Pedra arrumada: resiste pelo encaixe dos blocos e é drenante. Indicada só até cerca de 2 m.',
                espaco: {
                  id: '13-02a',
                  tipo: 'imagem',
                  prop: '16 / 10',
                  desc: 'o mesmo desnível de terreno em corte, com uma casa no alto, e o muro escolhido segurando o desnível, sempre com a mesma altura e o mesmo enquadramento, em ilustração chapada. Blocos de pedra arrumados sem argamassa, com água passando entre eles.',
                },
              },
              {
                nome: 'Concreto ciclópico',
                legenda: 'Concreto ciclópico: econômico até cerca de 4 m, com base da ordem da metade da altura. Precisa de drenagem.',
                espaco: {
                  id: '13-02b',
                  tipo: 'imagem',
                  prop: '16 / 10',
                  desc: 'o mesmo desnível de terreno em corte, com uma casa no alto, e o muro escolhido segurando o desnível, sempre com a mesma altura e o mesmo enquadramento, em ilustração chapada. Seção trapezoidal de concreto com blocos de rocha aparentes no corte e barbacãs na face.',
                },
              },
              {
                nome: 'Gabião',
                legenda: 'Gabião: gaiolas de arame com pedras, flexíveis e permeáveis. Acompanham recalques sem romper.',
                espaco: {
                  id: '13-02c',
                  tipo: 'imagem',
                  prop: '16 / 10',
                  desc: 'o mesmo desnível de terreno em corte, com uma casa no alto, e o muro escolhido segurando o desnível, sempre com a mesma altura e o mesmo enquadramento, em ilustração chapada. Caixas de arame empilhadas em degraus, cheias de pedras, com a malha hexagonal visível.',
                },
              },
              {
                nome: 'Solo-cimento',
                legenda: 'Sacos de solo-cimento: baratos, sem fôrma e sem mão de obra especializada, da ordem de 60 % do custo do concreto armado.',
                espaco: {
                  id: '13-02d',
                  tipo: 'imagem',
                  prop: '16 / 10',
                  desc: 'o mesmo desnível de terreno em corte, com uma casa no alto, e o muro escolhido segurando o desnível, sempre com a mesma altura e o mesmo enquadramento, em ilustração chapada. Sacos empilhados em fiadas desencontradas, com a face revestida de argamassa.',
                },
              },
              {
                nome: 'Pneus',
                legenda: 'Pneus com solo: reaproveitam pneus descartados, mas deformam mais. Não servem para segurar obras sensíveis.',
                espaco: {
                  id: '13-02e',
                  tipo: 'imagem',
                  prop: '16 / 10',
                  desc: 'o mesmo desnível de terreno em corte, com uma casa no alto, e o muro escolhido segurando o desnível, sempre com a mesma altura e o mesmo enquadramento, em ilustração chapada. Camadas de pneus deitados, amarrados e cheios de solo, com a face coberta de vegetação.',
                },
              },
            ],
          },
        },
      ],
    },
    {
      id: 'os-muros-de-flexao',
      titulo: 'Os muros de flexão',
      blocos: [
        'Os muros de flexão são mais esbeltos, com seção em forma de L ou de T invertido, em concreto armado. A parede trabalha à flexão, e o peso do solo que se apoia sobre a laje da base ajuda a manter o muro em equilíbrio. A base costuma ter de 50 % a 70 % da altura do muro, e eles ficam antieconômicos acima de 5 a 7 m.',
        'Acima de cerca de 5 m, convém usar contrafortes, nervuras que ligam a parede à base e aumentam a estabilidade contra o tombamento, espaçadas de cerca de 70 % da altura. Quando a fundação é rocha e falta espaço para a base, o muro pode ser ancorado na base com tirantes ou chumbadores.',
        {
          figura: {
            titulo: 'Muros de flexão',
            grupo: 'Tipo',
            vistas: [
              {
                nome: 'Em L',
                legenda: 'Em L: a parede trabalha à flexão, e o peso do solo sobre a base ajuda a segurar o muro.',
                espaco: {
                  id: '13-03a',
                  tipo: 'imagem',
                  prop: '16 / 10',
                  desc: 'corte transversal de um muro de concreto armado segurando um terrapleno, em ilustração técnica limpa. A parede fina e a laje da base entrando sob o terrapleno, com o solo sobre a base destacado e uma seta do peso desse solo.',
                },
              },
              {
                nome: 'Com contraforte',
                legenda: 'Com contrafortes: para alturas acima de cerca de 5 m, as nervuras enrijecem a parede e ajudam contra o tombamento.',
                espaco: {
                  id: '13-03b',
                  tipo: 'imagem',
                  prop: '16 / 10',
                  desc: 'corte transversal de um muro de concreto armado segurando um terrapleno, em ilustração técnica limpa. O mesmo muro em perspectiva leve, com nervuras triangulares ligando a parede à base a intervalos regulares.',
                },
              },
              {
                nome: 'Ancorado',
                legenda: 'Ancorado na base: quando a fundação é rocha e falta espaço para uma base larga.',
                espaco: {
                  id: '13-03c',
                  tipo: 'imagem',
                  prop: '16 / 10',
                  desc: 'corte transversal de um muro de concreto armado segurando um terrapleno, em ilustração técnica limpa. O muro com a base apoiada em rocha e chumbadores atravessando a base até a rocha.',
                },
              },
            ],
          },
        },
      ],
    },
    {
      id: 'a-agua-atras-do-muro',
      titulo: 'A água atrás do muro',
      blocos: [
        'Grande parte dos acidentes com muros de arrimo está ligada à água acumulada no maciço. O efeito direto é a pressão da água no tardoz, que se soma ao empuxo do solo e pode chegar a duplicá-lo. O efeito indireto é a queda da resistência ao cisalhamento do solo, porque a pressão neutra maior reduz a tensão efetiva. A chuva, os vazamentos de tubulações e a subida do lençol podem causar os dois.',
        'O efeito direto pode ser eliminado ou muito reduzido com drenagem. Atrás do muro, um dreno vertical ou inclinado de material granular ou de geossintético capta a água, protegido por um filtro, como no tópico 8, que impede o solo de entupi-lo. A água sai por barbacãs, furos na face do muro, ou por tubos na base. Na superfície, canaletas recolhem a chuva antes que ela infiltre. Mesmo muros drenantes, como gabiões e crib walls, precisam de filtro no tardoz para não perder os finos do aterro.',
        {
          figura: {
            titulo: 'Com e sem drenagem',
            grupo: 'Situação',
            vistas: [
              {
                nome: 'Sem drenagem',
                legenda: 'Sem drenagem, a pressão da água se soma ao empuxo do solo, e a força total pode dobrar.',
                espaco: {
                  id: '13-04a',
                  tipo: 'imagem',
                  prop: '16 / 9',
                  desc: 'corte de um muro de concreto com o terrapleno atrás e chuva caindo, com o diagrama de pressões no tardoz ao lado. O nível d’água alto no terrapleno, quase até o topo, com a pressão da água em azul somada ao empuxo do solo em amarelo e um diagrama bem maior.',
                },
              },
              {
                nome: 'Dreno vertical',
                legenda: 'Um dreno vertical no tardoz recolhe a água e a leva aos barbacãs e ao tubo da base.',
                espaco: {
                  id: '13-04b',
                  tipo: 'imagem',
                  prop: '16 / 9',
                  desc: 'corte de um muro de concreto com o terrapleno atrás e chuva caindo, com o diagrama de pressões no tardoz ao lado. Uma faixa de brita com geotêxtil colada ao tardoz, linhas de fluxo azuis descendo até um tubo na base e barbacãs na face; o nível d’água baixo e o diagrama menor.',
                },
              },
              {
                nome: 'Dreno inclinado',
                legenda: 'Um dreno inclinado intercepta o fluxo antes de chegar ao muro, e a pressão no tardoz fica ainda menor.',
                espaco: {
                  id: '13-04c',
                  tipo: 'imagem',
                  prop: '16 / 9',
                  desc: 'corte de um muro de concreto com o terrapleno atrás e chuva caindo, com o diagrama de pressões no tardoz ao lado. Uma faixa de material drenante inclinada dentro do terrapleno, com as linhas de fluxo indo para ela e o diagrama ainda menor.',
                },
              },
            ],
          },
        },
      ],
    },
    {
      id: 'as-quatro-verificacoes',
      titulo: 'As quatro verificações',
      blocos: [
        'O projeto de um muro começa por um pré-dimensionamento, a partir das proporções usuais, e segue com o cálculo dos esforços e quatro verificações de estabilidade.',
        'A primeira é o tombamento: o momento das forças que seguram o muro em torno do pé, sobretudo o peso, precisa superar com folga o momento do empuxo; o fator de segurança mínimo é 1,5. A segunda é o deslizamento da base: a resistência ao longo da base, que vem do atrito e da adesão entre a base e o solo e, se considerado, do empuxo passivo na frente, precisa superar a componente horizontal do empuxo, também com fator de 1,5. O empuxo passivo, quando entra, é reduzido por um fator entre 2 e 3, ou desprezado, porque exige deslocamentos grandes. Inclinar a base ou fazer um dente ajuda nessa verificação.',
        'A terceira é a capacidade de carga da fundação: as tensões sob a base precisam ficar abaixo da admissível. Como o empuxo inclina a resultante, as tensões não são uniformes; o ideal é que a resultante caia no terço central da base, para que não haja tração. A quarta é a ruptura global, uma superfície de ruptura que passa por baixo do muro e envolve o maciço todo, verificada pelos métodos de estabilidade de taludes.',
        {
          figura: {
            titulo: 'Como um muro falha',
            grupo: 'Verificação',
            vistas: [
              {
                nome: 'Tombamento',
                legenda: 'Tombamento: o momento do peso em torno do pé precisa superar com folga o do empuxo.',
                espaco: {
                  id: '13-05a',
                  tipo: 'imagem',
                  prop: '16 / 10',
                  desc: 'o mesmo muro de gravidade em corte, com o terrapleno, sempre no mesmo enquadramento, com uma linha tracejada da posição original. O muro girando para a frente em torno do pé, com o ponto de giro marcado, a seta do empuxo e a do peso.',
                },
              },
              {
                nome: 'Deslizamento',
                legenda: 'Deslizamento: a resistência na base precisa superar a componente horizontal do empuxo. Um dente ou a base inclinada ajudam.',
                espaco: {
                  id: '13-05b',
                  tipo: 'imagem',
                  prop: '16 / 10',
                  desc: 'o mesmo muro de gravidade em corte, com o terrapleno, sempre no mesmo enquadramento, com uma linha tracejada da posição original. O muro deslocado na horizontal sobre a base, com setas do empuxo e da resistência na base, e um dente desenhado em tracejado como solução.',
                },
              },
              {
                nome: 'Fundação',
                legenda: 'Fundação: as tensões sob a base ficam abaixo da admissível, com a resultante no terço central.',
                espaco: {
                  id: '13-05c',
                  tipo: 'imagem',
                  prop: '16 / 10',
                  desc: 'o mesmo muro de gravidade em corte, com o terrapleno, sempre no mesmo enquadramento, com uma linha tracejada da posição original. O muro afundando mais na ponta da frente, com o diagrama de tensões sob a base, maior na frente, e o terço central da base marcado.',
                },
              },
              {
                nome: 'Ruptura global',
                legenda: 'Ruptura global: uma superfície que passa por baixo do muro, verificada como um talude.',
                espaco: {
                  id: '13-05d',
                  tipo: 'imagem',
                  prop: '16 / 10',
                  desc: 'o mesmo muro de gravidade em corte, com o terrapleno, sempre no mesmo enquadramento, com uma linha tracejada da posição original. Uma superfície curva vermelha passando por baixo do muro e do terrapleno, com a massa toda girando.',
                },
              },
            ],
          },
        },
      ],
    },
    {
      id: 'as-cortinas-de-estaca-prancha',
      titulo: 'As cortinas de estaca-prancha',
      blocos: [
        'A estaca-prancha é uma estrutura de contenção feita de perfis cravados um ao lado do outro, que se encaixam formando uma parede contínua. Geralmente é metálica, e pode ser provisória, sendo recuperada no fim da obra, ou definitiva, normalmente ancorada. É recomendada quando não há espaço para a base de um muro de arrimo ou quando o desnível passa de cerca de 5 m. Aparece em fundações, obras subterrâneas como metrôs, galerias e subsolos, e em obras portuárias. Há também cortinas de estacas escavadas justapostas, de concreto.',
        'A cortina resiste porque a parte cravada abaixo do fundo da escavação, a ficha, é empurrada contra o solo da frente e mobiliza o empuxo passivo. Acima do ponto de rotação, a cortina recebe o empuxo ativo atrás e o passivo na frente da ficha; abaixo dele, os papéis se invertem.',
        'As cortinas em balanço, sem ancoragem, servem para alturas até cerca de 5 m, com momento fletor alto e ficha comprida. As ancoradas, com um tirante perto do topo, chegam a cerca de 10 m, com momento menor e ficha mais curta. Em qualquer projeto, verifica-se também a estabilidade global, a ruptura de fundo em escavações em argila e o piping no fundo de escavações em areia quando há rebaixamento do lençol, o assunto das redes de fluxo do tópico 8.',
        {
          figura: {
            titulo: 'Em balanço ou ancorada',
            grupo: 'Tipo',
            vistas: [
              {
                nome: 'Em balanço',
                legenda: 'Em balanço: a ficha segura tudo pelo empuxo passivo. Até cerca de 5 m, com momento alto e ficha comprida.',
                espaco: {
                  id: '13-06a',
                  tipo: 'imagem',
                  prop: '16 / 10',
                  desc: 'corte de uma escavação com uma cortina de estaca-prancha, o solo atrás e a ficha abaixo do fundo, com o diagrama de momentos ao lado. A cortina livre no topo, levemente deformada, com o ponto de rotação marcado na ficha, as zonas ativa e passiva indicadas e um diagrama de momento grande; etiqueta “até cerca de 5 m”. No canto, dois perfis em Z encaixados.',
                },
              },
              {
                nome: 'Ancorada',
                legenda: 'Ancorada: o tirante divide o esforço com a ficha. Até cerca de 10 m, com momento menor e ficha mais curta.',
                espaco: {
                  id: '13-06b',
                  tipo: 'imagem',
                  prop: '16 / 10',
                  desc: 'corte de uma escavação com uma cortina de estaca-prancha, o solo atrás e a ficha abaixo do fundo, com o diagrama de momentos ao lado. Um tirante saindo perto do topo até uma placa de ancoragem no terreno atrás, a cortina pouco deformada, a ficha mais curta e um diagrama de momento menor; etiqueta “até cerca de 10 m”.',
                },
              },
            ],
          },
        },
      ],
    },
    {
      id: 'a-ficha-da-cortina',
      titulo: 'A ficha da cortina',
      blocos: [
        'O comprimento da ficha é a principal incógnita do projeto de uma cortina em balanço. No método de Blum, para solos não coesivos, o diagrama real de tensões é simplificado: abaixo do ponto de rotação, as tensões que agem do outro lado são substituídas por uma força concentrada. A ficha sai do equilíbrio de momentos em torno desse ponto, entre o empuxo ativo atrás e o passivo na frente.',
        'O valor encontrado é então aumentado em 20 % a 40 %, para compensar a simplificação e garantir a força concentrada abaixo do ponto.',
        {
          figura: {
            titulo: 'O método de Blum',
            grupo: 'Etapa',
            vistas: [
              {
                nome: 'Diagrama real',
                legenda: 'Acima do ponto de rotação a cortina recebe o ativo atrás e o passivo na frente; abaixo dele, os lados se invertem.',
                espaco: {
                  id: '13-07a',
                  tipo: 'imagem',
                  prop: '16 / 10',
                  desc: 'uma cortina em balanço numa escavação em areia, em corte, com os diagramas de tensões ao lado. O empuxo ativo atrás, o passivo na frente da ficha e a inversão abaixo do ponto de rotação, com as áreas sombreadas.',
                },
              },
              {
                nome: 'Diagrama simplificado',
                legenda: 'Blum troca as tensões abaixo do ponto de rotação por uma força concentrada e acha a ficha pelo equilíbrio de momentos.',
                espaco: {
                  id: '13-07b',
                  tipo: 'imagem',
                  prop: '16 / 10',
                  desc: 'uma cortina em balanço numa escavação em areia, em corte, com os diagramas de tensões ao lado. As tensões abaixo do ponto de rotação substituídas por uma força concentrada no pé, e o empuxo ativo e o passivo como triângulos com as resultantes a um terço.',
                },
              },
              {
                nome: 'Ficha final',
                legenda: 'A ficha calculada é aumentada de 20 % a 40 % para compensar a simplificação.',
                espaco: {
                  id: '13-07c',
                  tipo: 'imagem',
                  prop: '16 / 10',
                  desc: 'uma cortina em balanço numa escavação em areia, em corte, com os diagramas de tensões ao lado. A ficha do cálculo marcada e um trecho a mais, de 20 % a 40 %, em outra cor, com a etiqueta “aumento da ficha”.',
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
      nome: 'Muro de gabião em encosta ou margem de rio',
      secao: 'Os muros de gravidade',
      espaco: { id: '13-foto1', tipo: 'foto', prop: '4 / 3' },
    },
    {
      nome: 'Muro de pedra arrumada antigo',
      secao: 'Os muros de gravidade',
      espaco: { id: '13-foto2', tipo: 'foto', prop: '4 / 3' },
    },
    {
      nome: 'Muro de concreto em L com contrafortes',
      secao: 'Os muros de flexão',
      espaco: { id: '13-foto3', tipo: 'foto', prop: '4 / 3' },
    },
    {
      nome: 'Barbacãs drenando após chuva',
      secao: 'A água atrás do muro',
      espaco: { id: '13-foto4', tipo: 'foto', prop: '4 / 3' },
    },
    {
      nome: 'Cortina de estaca-prancha metálica numa escavação',
      secao: 'As cortinas de estaca-prancha',
      espaco: { id: '13-foto5', tipo: 'foto', prop: '4 / 3' },
    },
    {
      nome: 'Cravação de estacas-prancha com martelo vibratório',
      secao: 'As cortinas de estaca-prancha',
      espaco: { id: '13-foto6', tipo: 'foto', prop: '4 / 3' },
    },
  ],
  teste: [
    {
      pergunta: 'Um muro de gravidade resiste ao empuxo:',
      opcoes: ['Pela flexão da parede', 'Pelo peso próprio', 'Pelos tirantes'],
      certa: 1,
      explicacao: 'É o peso do muro, de pedra, concreto, gabião ou pneus, que se opõe ao empuxo.',
    },
    {
      pergunta: 'Qual é uma vantagem dos muros de gabião?',
      opcoes: ['Acompanham recalques sem romper e são permeáveis', 'Dispensam filtro em qualquer caso', 'Servem para qualquer altura'],
      certa: 0,
      explicacao: 'A malha de dupla torção é flexível e as pedras deixam a água passar; mesmo assim, pede-se filtro no tardoz.',
    },
    {
      pergunta: 'Por que um muro precisa de drenagem?',
      opcoes: [
        'Para ficar mais leve',
        'Porque a água acumulada aumenta o empuxo e reduz a resistência do solo',
        'Para evitar o tombamento por vento',
      ],
      certa: 1,
      explicacao: 'A pressão da água se soma ao empuxo e pode chegar a duplicá-lo; a pressão neutra também diminui a tensão efetiva.',
    },
    {
      pergunta: 'Na verificação ao deslizamento, o empuxo passivo na frente do muro:',
      opcoes: ['Entra sempre com valor integral', 'É reduzido por um fator de 2 a 3 ou desprezado', 'Soma-se ao empuxo ativo'],
      certa: 1,
      explicacao: 'O passivo só se mobiliza com deslocamentos grandes, que o muro não deve ter.',
    },
    {
      pergunta: 'Onde deve cair a resultante das forças na base de um muro?',
      opcoes: ['Fora da base', 'No terço central da base', 'Na ponta da frente'],
      certa: 1,
      explicacao: 'Assim toda a base fica comprimida, sem tração entre o muro e o solo.',
    },
    {
      pergunta: 'Por que a ficha do método de Blum é aumentada de 20 % a 40 %?',
      opcoes: ['Para economizar aço', 'Para compensar a simplificação do diagrama abaixo do ponto de rotação', 'Por causa da corrosão'],
      certa: 1,
      explicacao: 'O método troca as tensões abaixo do ponto de rotação por uma força concentrada, e é preciso ficha extra para mobilizá-la.',
    },
  ],
  siga: [
    { rotulo: 'Próximo tópico', topico: 'taludes', titulo: '14. Taludes e contenções', sub: 'Encostas que ficam de pé' },
    { rotulo: 'Rever', topico: 'hidraulica', titulo: '8. Hidráulica dos solos', sub: 'Filtros e redes de fluxo' },
    { rotulo: 'Tópico anterior', topico: 'empuxo', titulo: '12. Empuxo de terra', sub: 'O solo que empurra' },
    { rotulo: 'Aprender', rota: 'aprender', titulo: 'Voltar ao terreno', sub: 'Todos os tópicos' },
  ],
  referencias: [
    'Gerscovich, D. M. S. Estruturas de contenção: muros de arrimo. Notas de aula. Rio de Janeiro: FEN/UERJ.',
    'Fundação GEO-RIO. Manual técnico de encostas. Rio de Janeiro, 2000.',
  ],
};
