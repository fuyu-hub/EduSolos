export default {
  n: 11,
  titulo: 'Investigação geotécnica',
  sub: 'Conhecer antes de construir',
  abertura: {
    fundo: '#1d4fc4',
    cor: '#ffffff',
    fundoImagem: '#ffc83d',
    imagemAntes: true,
    selo: ['#ffc83d', '#14213d'],
    botao: ['#ffc83d', '#14213d'],
    numero: '0,2 a 0,5 %',
    corNumero: '#ffc83d',
    unidade: 'do custo total da obra',
    titulo: 'Menos de 1 % da obra',
    texto: 'Uma boa investigação geotécnica custa de 0,2 % a 0,5 % do valor total da obra, segundo Schnaid (2012). Economizar nela sai caro: a informação incompleta custa mais que a investigação correta.',
    fonte: 'Fonte: Schnaid (2012).',
    espaco: {
      id: '11-abertura',
      tipo: 'imagem',
      prop: '4 / 3',
      desc: 'uma pilha alta de moedas representando o custo de uma obra, com uma moeda bem pequena separada ao lado, etiquetada “investigação”, e uma pequena sonda de SPT de tripé desenhada sobre essa moeda. Fundo amarelo liso.',
    },
  },
  secoes: [
    {
      id: 'para-que-investigar',
      titulo: 'Para que investigar',
      blocos: [
        'Investigação geotécnica é o conjunto de operações que determinam a natureza e as características do terreno de uma obra. Ela responde a perguntas que nenhum cálculo resolve sozinho: quais camadas existem, com que espessura e profundidade; onde está o nível d’água; a que profundidade aparece a rocha, de que tipo e em que estado de alteração; e quais as propriedades hidráulicas e mecânicas de cada camada.',
        'O trabalho acontece em etapas. O reconhecimento vem primeiro, com a observação da superfície, dos afloramentos e da geologia local, para escolher as áreas mais adequadas. A prospecção vem depois, em fases: uma exploração preliminar para o anteprojeto, uma complementar para o projeto executivo e, se preciso, uma localizada durante a construção. O acompanhamento começa com a obra e pode continuar depois dela, com instrumentação para comparar o comportamento previsto com o real.',
        'O custo é pequeno perto da obra: de 0,2 % a 0,5 % do total, segundo Schnaid, chegando a 1 % em obras menores ou com condições críticas de execução. A investigação desejável é aquela que fornece os elementos necessários no prazo e com custo compatível com o valor da informação. Pouca informação leva a um projeto ousado, com risco alto, ou a um projeto conservador demais, com custo alto.',
        {
          figura: {
            titulo: 'As três etapas',
            grupo: 'Etapa',
            vistas: [
              {
                nome: 'Reconhecimento',
                legenda: 'Reconhecimento: observar a superfície, os afloramentos e a geologia local para escolher as áreas mais adequadas.',
                espaco: {
                  id: '11-01a',
                  tipo: 'imagem',
                  prop: '16 / 9',
                  desc: 'a mesma paisagem de um terreno com um morro, um vale e um rio, no estilo terreno do EduSolos, em corte na parte de baixo. Um geólogo caminhando com uma prancheta e uma lupa, olhando um afloramento de rocha; o subsolo ainda em cinza, desconhecido.',
                },
              },
              {
                nome: 'Prospecção',
                legenda: 'Prospecção: sondagens e ensaios em fases, para o anteprojeto, o projeto executivo e, se preciso, durante a obra.',
                espaco: {
                  id: '11-01b',
                  tipo: 'imagem',
                  prop: '16 / 9',
                  desc: 'a mesma paisagem de um terreno com um morro, um vale e um rio, no estilo terreno do EduSolos, em corte na parte de baixo. Duas ou três sondas de SPT montadas no terreno e o corte já mostrando as camadas perto das sondas, com pontos de interrogação entre elas.',
                },
              },
              {
                nome: 'Acompanhamento',
                legenda: 'Acompanhamento: instrumentar a obra para comparar o comportamento previsto com o real.',
                espaco: {
                  id: '11-01c',
                  tipo: 'imagem',
                  prop: '16 / 9',
                  desc: 'a mesma paisagem de um terreno com um morro, um vale e um rio, no estilo terreno do EduSolos, em corte na parte de baixo. Um prédio construído no lugar das sondas, com marcos de recalque na base, um inclinômetro na encosta e um técnico lendo os instrumentos.',
                },
              },
            ],
          },
        },
      ],
    },
    {
      id: 'os-tipos-de-metodo',
      titulo: 'Os tipos de método',
      blocos: [
        'Os métodos de investigação se dividem em três grupos. Os diretos permitem observar o subsolo ou coletar amostras: poços, trincheiras, sondagens a trado, sondagens de simples reconhecimento com SPT e sondagens rotativas. Os semi-diretos medem no próprio terreno uma propriedade específica, sem coletar amostras: os ensaios de cone, de palheta, pressiométrico e dilatométrico. Os indiretos estimam as propriedades à distância, por outras grandezas físicas: o sensoriamento remoto e os ensaios geofísicos.',
        'O método mais simples é a sondagem a trado, feita com um trado manual tipo concha ou helicoidal. Ela traz amostras deformadas, que permitem descrever as camadas, mas não mede propriedades mecânicas e para no nível d’água. Poços e trincheiras deixam ver o perfil e permitem tirar blocos indeformados, também acima do nível d’água.',
        {
          figura: {
            titulo: 'Três jeitos de olhar o subsolo',
            grupo: 'Método',
            vistas: [
              {
                nome: 'Diretos',
                legenda: 'Métodos diretos: permitem ver o subsolo ou tirar amostras, como poços, trincheiras, trado, SPT e sondagem rotativa.',
                espaco: {
                  id: '11-02a',
                  tipo: 'imagem',
                  prop: '16 / 9',
                  desc: 'o mesmo corte de terreno com três camadas e o nível d’água marcado. Um poço aberto com uma escada e uma pessoa coletando um bloco de solo; ao lado, um furo de trado com a amostra num saco.',
                },
              },
              {
                nome: 'Semi-diretos',
                legenda: 'Métodos semi-diretos: medem uma propriedade no próprio terreno, sem amostras, como o cone, a palheta e o pressiômetro.',
                espaco: {
                  id: '11-02b',
                  tipo: 'imagem',
                  prop: '16 / 9',
                  desc: 'o mesmo corte de terreno com três camadas e o nível d’água marcado. Uma ponta de cone sendo empurrada no solo, com um gráfico contínuo da resistência subindo ao lado do furo.',
                },
              },
              {
                nome: 'Indiretos',
                legenda: 'Métodos indiretos: estimam as camadas à distância, por grandezas físicas, como os ensaios geofísicos.',
                espaco: {
                  id: '11-02c',
                  tipo: 'imagem',
                  prop: '16 / 9',
                  desc: 'o mesmo corte de terreno com três camadas e o nível d’água marcado. Um técnico na superfície com uma linha de eletrodos ou geofones, e ondas e linhas de corrente em azul atravessando as camadas.',
                },
              },
            ],
          },
        },
      ],
    },
    {
      id: 'a-sondagem-spt',
      titulo: 'A sondagem SPT',
      blocos: [
        'A sondagem de simples reconhecimento com ensaio de penetração padrão, o SPT, é o ensaio mais usado no Brasil e um dos mais usados no mundo. Ele é simples, tem custo relativamente baixo, permite sondar abaixo do nível d’água, traz amostras para descrever o solo e fornece um índice ligado à resistência, o N, que alimenta muitas correlações. A norma é a ABNT NBR 6484:2020.',
        'Num tripé montado sobre o furo, o furo é aberto com trado acima do nível d’água e, abaixo dele ou quando o trado não avança, por circulação de água com o trépano. A cada metro, o amostrador padrão é cravado por um martelo de 65 kg caindo de 75 cm. Contam-se os golpes para cada 15 cm de penetração, num total de 45 cm. O N é a soma dos golpes dos últimos 30 cm. O amostrador sobe com uma amostra deformada, que é descrita pelo exame tátil-visual.',
        'A norma de 2020 trouxe mudanças. Ela passou a aceitar o sistema mecanizado de golpes, que controla melhor a energia aplicada. Deixou ao contratante a locação e a quantidade de furos e o critério de paralisação. Na falta desse critério, a sondagem avança até obter, por exemplo, 10 m seguidos com N de pelo menos 25 golpes. E exigiu que os furos sejam preenchidos com calda de cimento ou bentonita no fim, para que produtos derramados na superfície não cheguem ao subsolo.',
        'A energia que chega ao amostrador no Brasil fica entre 70 % e 80 % da teórica. Para usar correlações internacionais, que se baseiam numa energia de 60 %, o N é corrigido para o N60. O resultado também depende do estado do equipamento, da limpeza do furo, da altura de queda do martelo e de erros na contagem dos golpes.',
        {
          figura: {
            titulo: 'O ensaio passo a passo',
            grupo: 'Etapa',
            vistas: [
              {
                nome: 'Abrir o furo',
                legenda: 'O furo é aberto com trado acima do nível d’água e por circulação de água com o trépano abaixo dele.',
                espaco: {
                  id: '11-03a',
                  tipo: 'imagem',
                  prop: '16 / 10',
                  desc: 'um tripé de sondagem SPT em corte com o furo e as camadas e dois operadores, em ilustração técnica limpa. Um operador girando o trado helicoidal acima do nível d’água; ao lado, um detalhe pequeno do trépano com circulação de água, para abaixo do nível.',
                },
              },
              {
                nome: 'Cravar o amostrador',
                legenda: 'A cada metro, o amostrador padrão é cravado por um martelo de 65 kg que cai de 75 cm.',
                espaco: {
                  id: '11-03b',
                  tipo: 'imagem',
                  prop: '16 / 10',
                  desc: 'um tripé de sondagem SPT em corte com o furo e as camadas e dois operadores, em ilustração técnica limpa. O martelo de 65 kg suspenso pela corda do tripé, com a altura de queda de 75 cm marcada, e o amostrador na ponta da haste.',
                },
              },
              {
                nome: 'Contar os golpes',
                legenda: 'Contam-se os golpes a cada 15 cm. O N é a soma dos golpes dos últimos 30 cm.',
                espaco: {
                  id: '11-03c',
                  tipo: 'imagem',
                  prop: '16 / 10',
                  desc: 'um tripé de sondagem SPT em corte com o furo e as camadas e dois operadores, em ilustração técnica limpa. O amostrador dentro do solo com três trechos de 15 cm marcados na haste e os golpes de cada trecho, como 4, 6 e 7, com os dois últimos destacados e a soma N = 13.',
                },
              },
              {
                nome: 'Tirar a amostra',
                legenda: 'O amostrador traz uma amostra deformada, descrita pelo exame tátil-visual.',
                espaco: {
                  id: '11-03d',
                  tipo: 'imagem',
                  prop: '16 / 10',
                  desc: 'um tripé de sondagem SPT em corte com o furo e as camadas e dois operadores, em ilustração técnica limpa. O amostrador aberto ao meio sobre uma bancada, com a amostra de solo dentro e um saquinho etiquetado com a profundidade.',
                },
              },
            ],
          },
        },
      ],
    },
    {
      id: 'lendo-um-boletim-de-sondagem',
      titulo: 'Lendo um boletim de sondagem',
      blocos: [
        'O resultado de cada furo vira um boletim, com as profundidades, a descrição das camadas, o nível d’água e o N a cada metro, geralmente com um gráfico do N com a profundidade. O relatório traz também um croqui com a locação dos furos e, juntando os furos vizinhos, um perfil do subsolo.',
        'A descrição de cada amostra começa pela granulometria, nas duas grandes divisões, solos grossos e finos, e usa no máximo três frações, como “argila silto-arenosa”. Seguem a plasticidade, a cor, com nomes padronizados (branco, cinza, preto, marrom, amarelo, vermelho, roxo, azul e verde), e a origem: residual, coluvial, aluvial ou aterro. Nos residuais, recomenda-se indicar a rocha de origem.',
        'Pelo N, a norma dá a compacidade das areias e a consistência das argilas. Nas areias e siltes arenosos, até 4 golpes a areia é fofa, de 5 a 8 pouco compacta, de 9 a 18 medianamente compacta, de 19 a 40 compacta e acima de 40 muito compacta. Nas argilas e siltes argilosos, até 2 a argila é muito mole, de 3 a 5 mole, de 6 a 10 média, de 11 a 19 rija, de 20 a 30 muito rija e acima de 30 dura. As classes muito rija e dura foram redefinidas na versão de 2020. Esses nomes vêm do N e não se confundem com a compacidade relativa do tópico 3 nem com a consistência pelo IC do tópico 4, que usam nomes parecidos com outras fronteiras.',
        'A sondagem vai até o impenetrável ou, ao menos, até a profundidade em que as tensões da obra ainda são importantes, a do bulbo de tensões do tópico 7.',
        {
          figura: {
            titulo: 'Do furo ao perfil',
            grupo: 'Vista',
            vistas: [
              {
                nome: 'Um furo',
                legenda: 'Cada furo vira um boletim, com as camadas, o nível d’água e o N a cada metro.',
                espaco: {
                  id: '11-04a',
                  tipo: 'imagem',
                  prop: '16 / 10',
                  desc: 'um boletim de sondagem estilizado com a coluna da profundidade, a coluna das camadas com as hachuras padrão, a descrição de cada camada, a marca do nível d’água e, à direita, o gráfico do N com a profundidade.',
                },
              },
              {
                nome: 'Três furos',
                legenda: 'Os furos vizinhos mostram as camadas em pontos diferentes do terreno.',
                espaco: {
                  id: '11-04b',
                  tipo: 'imagem',
                  prop: '16 / 10',
                  desc: 'três colunas de sondagem lado a lado sobre a linha do terreno, com as camadas desenhadas em cada uma, nas mesmas cores e hachuras.',
                },
              },
              {
                nome: 'O perfil',
                legenda: 'Ligando as camadas dos furos, monta-se o perfil do subsolo. Entre os furos, o perfil é uma interpretação.',
                espaco: {
                  id: '11-04c',
                  tipo: 'imagem',
                  prop: '16 / 10',
                  desc: 'as mesmas três colunas ligadas por linhas que unem as camadas, formando um corte contínuo do subsolo, com uma camada de argila mole afinando de um furo para o outro.',
                },
              },
            ],
          },
        },
      ],
    },
    {
      id: 'sondagem-rotativa-e-amostras',
      titulo: 'Sondagem rotativa e amostras',
      blocos: [
        'Quando a sondagem chega a rocha ou a blocos que o SPT não atravessa, usa-se a sondagem rotativa. Uma coroa com diamantes ou pastilhas de metal duro, na ponta de um barrilete, gira e corta a rocha, e o cilindro de rocha cortado, o testemunho, fica dentro do barrilete. A qualidade da rocha se avalia pela recuperação, a razão entre o comprimento de testemunho recuperado e o comprimento perfurado, e pelo grau de fraturamento.',
        'As amostras de solo podem ser deformadas, quando a estrutura se perde, ou indeformadas, quando estrutura e umidade se mantêm. As deformadas representativas vêm de jazidas, do trado ou do amostrador do SPT, e servem para caracterização, como granulometria e limites. O material da lavagem do SPT é deformado e não representativo: perde a estrutura e parte dos constituintes.',
        'As indeformadas servem para os ensaios de resistência e compressibilidade. Uma forma é o bloco indeformado: abre-se um poço até cerca de 10 cm acima da cota de amostragem, molda-se à faca um bloco de cerca de 30 por 30 cm, protege-se com camadas finas de parafina e tecido e transporta-se numa caixa de madeira com serragem úmida. Outra é o tubo de parede fina, ou Shelby, cravado devagar no fundo do furo, indicado para argilas moles a médias e possível abaixo do nível d’água.',
        {
          figura: {
            titulo: 'O bloco indeformado',
            grupo: 'Etapa',
            vistas: [
              {
                nome: 'Escavar',
                legenda: 'Escava-se um poço até cerca de 10 cm acima da cota de amostragem.',
                espaco: {
                  id: '11-05a',
                  tipo: 'imagem',
                  prop: '16 / 10',
                  desc: 'a mesma sequência num poço aberto no solo, em ilustração limpa com tons de terra. O poço com uma escada e a escavação parando um pouco acima do bloco a ser tirado.',
                },
              },
              {
                nome: 'Moldar',
                legenda: 'O bloco, de cerca de 30 por 30 cm, é moldado à faca, e tiram-se cápsulas para a umidade.',
                espaco: {
                  id: '11-05b',
                  tipo: 'imagem',
                  prop: '16 / 10',
                  desc: 'a mesma sequência num poço aberto no solo, em ilustração limpa com tons de terra. Uma pessoa talhando com faca um cubo de solo de 30 cm ainda preso ao fundo, com três cápsulas de umidade ao lado.',
                },
              },
              {
                nome: 'Parafinar',
                legenda: 'Camadas finas de parafina e tecido mantêm a umidade e a estrutura do bloco.',
                espaco: {
                  id: '11-05c',
                  tipo: 'imagem',
                  prop: '16 / 10',
                  desc: 'a mesma sequência num poço aberto no solo, em ilustração limpa com tons de terra. O bloco envolto em tecido de algodão recebendo parafina com um pincel.',
                },
              },
              {
                nome: 'Embalar',
                legenda: 'A caixa de madeira com serragem úmida protege o bloco da vibração no transporte.',
                espaco: {
                  id: '11-05d',
                  tipo: 'imagem',
                  prop: '16 / 10',
                  desc: 'a mesma sequência num poço aberto no solo, em ilustração limpa com tons de terra. O bloco numa caixa de madeira parafusada, com serragem úmida em volta e uma etiqueta com a profundidade e o topo marcado.',
                },
              },
            ],
          },
        },
        {
          figura: {
            titulo: 'O tubo Shelby',
            espaco: {
              id: '11-06',
              tipo: 'imagem',
              prop: '16 / 9',
              desc: 'corte de um furo de sondagem em argila mole abaixo do nível d’água, com um tubo de parede fina sendo cravado devagar na ponta da haste; ao lado, o tubo já retirado, com a amostra dentro, as duas pontas seladas com parafina e uma etiqueta.',
            },
          },
        },
      ],
    },
    {
      id: 'palheta-cone-e-pressiometro',
      titulo: 'Palheta, cone e pressiômetro',
      blocos: [
        'O ensaio de palheta, ou vane test, mede a resistência não drenada de argilas moles no próprio terreno. Uma palheta em cruz, de quatro lâminas, é cravada no solo e girada devagar, a cerca de 6° por minuto, enquanto se mede o torque. O torque máximo dá a resistência não drenada. Depois de dez voltas completas, o ensaio é refeito e dá a resistência amolgada. A razão entre as duas é a sensibilidade da argila: baixa de 2 a 4, média de 4 a 8, alta de 8 a 16 e muito alta acima de 16.',
        'No ensaio de cone, o CPT, uma ponta cônica é cravada no solo a velocidade constante, de cerca de 2 cm/s, medindo-se separadamente a resistência de ponta e o atrito lateral numa luva. A razão entre os dois ajuda a identificar o solo: nas areias o atrito é pequeno perto da ponta; nas argilas, grande. O piezocone, ou CPTU, mede também a pressão neutra durante a cravação. Os resultados formam um perfil contínuo, preciso e rápido, de onde se estimam a resistência não drenada, a história de tensões e a capacidade de carga de estacas. A desvantagem é que não há amostras.',
        'O ensaio pressiométrico, o PMT, expande uma sonda cilíndrica com membrana flexível contra as paredes de um furo e mede pressão contra volume. A curva tem a pressão em que a sonda encosta no solo, a pressão de fluência, no fim do trecho linear, e a pressão limite, na ruptura; dela sai o módulo pressiométrico. O dilatômetro, o DMT, é uma lâmina fina cravada no solo com um diafragma circular que se expande com gás.',
        {
          figura: {
            titulo: 'Ensaios no próprio terreno',
            grupo: 'Ensaio',
            vistas: [
              {
                nome: 'Palheta',
                legenda: 'Palheta: o torque máximo dá a resistência não drenada; depois de dez voltas, a amolgada. A razão entre elas é a sensibilidade.',
                espaco: {
                  id: '11-07a',
                  tipo: 'imagem',
                  prop: '16 / 9',
                  desc: 'corte de terreno com uma camada de argila mole sob uma crosta, e a ponta do ensaio em detalhe numa lupa. A palheta em cruz dentro da argila girando, com uma seta curva do torque e uma pequena curva de torque com o pico e a resistência amolgada.',
                },
              },
              {
                nome: 'Cone',
                legenda: 'Cone: a ponta e a luva medem a resistência e o atrito a cada centímetro, num perfil contínuo, sem amostras.',
                espaco: {
                  id: '11-07b',
                  tipo: 'imagem',
                  prop: '16 / 9',
                  desc: 'corte de terreno com uma camada de argila mole sob uma crosta, e a ponta do ensaio em detalhe numa lupa. A ponta cônica com a luva de atrito descendo, setas da resistência de ponta e do atrito, e ao lado o perfil contínuo das duas medidas com a profundidade.',
                },
              },
              {
                nome: 'Pressiômetro',
                legenda: 'Pressiômetro: a sonda se expande contra a parede do furo; a curva de pressão por volume dá o módulo e a pressão limite.',
                espaco: {
                  id: '11-07c',
                  tipo: 'imagem',
                  prop: '16 / 9',
                  desc: 'corte de terreno com uma camada de argila mole sob uma crosta, e a ponta do ensaio em detalhe numa lupa. A sonda cilíndrica inflada no furo empurrando a parede, com setas radiais, e uma pequena curva de pressão por volume com as três pressões marcadas.',
                },
              },
            ],
          },
        },
      ],
    },
    {
      id: 'os-metodos-geofisicos',
      titulo: 'Os métodos geofísicos',
      blocos: [
        'Os ensaios geofísicos são feitos da superfície e estimam a profundidade e as características das camadas e do nível d’água por grandezas físicas. São rápidos e cobrem grandes áreas, por isso entram no reconhecimento ou para completar as sondagens, nunca no lugar delas.',
        'Na eletrorresistividade, injeta-se corrente elétrica no solo por dois eletrodos e mede-se a diferença de potencial em outros dois. Quanto maior o afastamento dos eletrodos, mais fundo se investiga. Como a resistividade muda com a umidade, os sais e o tipo de material, o método serve para achar o nível d’água, aquíferos, contaminações e infiltrações em barragens.',
        'Na sísmica de refração e de reflexão, gera-se uma onda na superfície e mede-se o tempo que ela leva para voltar a sensores alinhados. A velocidade da onda cresce do solo solto para a rocha sã, o que permite estimar a profundidade da rocha. No georradar, o GPR, uma antena emite ondas eletromagnéticas e registra os reflexos, revelando dutos enterrados, fraturas e o contato entre solo e rocha.',
        {
          figura: {
            titulo: 'Medindo da superfície',
            grupo: 'Método',
            vistas: [
              {
                nome: 'Eletrorresistividade',
                legenda: 'Eletrorresistividade: a corrente injetada no solo revela mudanças de umidade, sais e material. Mais afastamento, mais profundidade.',
                espaco: {
                  id: '11-08a',
                  tipo: 'imagem',
                  prop: '16 / 9',
                  desc: 'o mesmo corte de terreno com solo, uma camada de areia saturada e rocha embaixo, e o nível d’água. Quatro eletrodos cravados em linha na superfície, ligados a um aparelho, com linhas de corrente em arco descendo mais fundo entre os eletrodos externos.',
                },
              },
              {
                nome: 'Sísmica',
                legenda: 'Sísmica: o tempo de volta das ondas mostra onde a velocidade muda, como no topo da rocha.',
                espaco: {
                  id: '11-08b',
                  tipo: 'imagem',
                  prop: '16 / 9',
                  desc: 'o mesmo corte de terreno com solo, uma camada de areia saturada e rocha embaixo, e o nível d’água. Uma marreta batendo numa placa e geofones em linha, com raios de onda descendo, refratando no topo da rocha e voltando à superfície.',
                },
              },
              {
                nome: 'Georradar',
                legenda: 'Georradar: os reflexos das ondas eletromagnéticas revelam dutos, fraturas e o contato entre solo e rocha.',
                espaco: {
                  id: '11-08c',
                  tipo: 'imagem',
                  prop: '16 / 9',
                  desc: 'o mesmo corte de terreno com solo, uma camada de areia saturada e rocha embaixo, e o nível d’água. Um técnico empurrando o carrinho do GPR, com ondas descendo e refletindo num tubo enterrado e no topo da rocha; ao lado, um radargrama com a hipérbole do tubo.',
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
      nome: 'Tripé de sondagem SPT em operação',
      secao: 'A sondagem SPT',
      espaco: { id: '11-foto1', tipo: 'foto', prop: '4 / 3' },
    },
    {
      nome: 'Amostrador padrão aberto com a amostra',
      secao: 'A sondagem SPT',
      espaco: { id: '11-foto2', tipo: 'foto', prop: '4 / 3' },
    },
    {
      nome: 'Caixas de testemunhos de sondagem rotativa',
      secao: 'Sondagem rotativa e amostras',
      espaco: { id: '11-foto3', tipo: 'foto', prop: '4 / 3' },
    },
    {
      nome: 'Bloco indeformado parafinado',
      secao: 'Sondagem rotativa e amostras',
      espaco: { id: '11-foto4', tipo: 'foto', prop: '4 / 3' },
    },
    {
      nome: 'Caminhão de piezocone',
      secao: 'Palheta, cone e pressiômetro',
      espaco: { id: '11-foto5', tipo: 'foto', prop: '4 / 3' },
    },
    {
      nome: 'Levantamento de eletrorresistividade em campo',
      secao: 'Os métodos geofísicos',
      espaco: { id: '11-foto6', tipo: 'foto', prop: '4 / 3' },
    },
  ],
  teste: [
    {
      pergunta: 'Quanto custa, em geral, uma investigação geotécnica perto do total da obra?',
      opcoes: ['De 5 % a 10 %', 'De 0,2 % a 0,5 %', 'Mais de 20 %'],
      certa: 1,
      explicacao: 'Segundo Schnaid, de 0,2 % a 0,5 %, chegando a 1 % em obras menores ou críticas. É pouco perto do risco de projetar sem informação.',
    },
    {
      pergunta: 'O ensaio de cone (CPT) é um método:',
      opcoes: ['Direto', 'Semi-direto', 'Indireto'],
      certa: 1,
      explicacao: 'Ele mede uma propriedade no próprio terreno, mas não coleta amostras.',
    },
    {
      pergunta: 'No SPT, o N é:',
      opcoes: ['O total de golpes nos 45 cm', 'A soma dos golpes dos últimos 30 cm', 'Os golpes dos primeiros 15 cm'],
      certa: 1,
      explicacao: 'Os primeiros 15 cm atravessam o solo perturbado no fundo do furo e ficam de fora.',
    },
    {
      pergunta: 'Uma argila com N = 4 tem consistência:',
      opcoes: ['Mole', 'Média', 'Rija'],
      certa: 0,
      explicacao: 'Pela NBR 6484, de 3 a 5 golpes a argila é mole.',
    },
    {
      pergunta: 'Qual amostra serve para um ensaio de adensamento?',
      opcoes: ['A da lavagem do SPT', 'A do trado', 'A de um bloco indeformado ou de um tubo Shelby'],
      certa: 2,
      explicacao: 'Resistência e compressibilidade dependem da estrutura do solo, que só as amostras indeformadas preservam.',
    },
    {
      pergunta: 'No ensaio de palheta, a sensibilidade de uma argila é:',
      opcoes: ['A razão entre a resistência não drenada e a amolgada', 'A velocidade de rotação da palheta', 'O torque máximo'],
      certa: 0,
      explicacao: 'Depois de amolgada por dez voltas, a argila resiste menos; quanto maior essa perda, mais sensível ela é.',
    },
  ],
  siga: [
    { rotulo: 'Próximo tópico', topico: 'empuxo', titulo: '12. Empuxo de terra', sub: 'O solo que empurra' },
    { rotulo: 'Ensaiar', rota: 'ensaiar', titulo: 'SPT e palheta', sub: 'Ensaios de campo' },
    { rotulo: 'Tópico anterior', topico: 'cisalhamento', titulo: '10. Cisalhamento', sub: 'Quando o solo rompe' },
    { rotulo: 'Aprender', rota: 'aprender', titulo: 'Voltar ao terreno', sub: 'Todos os tópicos' },
  ],
  referencias: [
    'ABNT. NBR 6484: Solo: sondagem de simples reconhecimento com SPT: método de ensaio. Rio de Janeiro, 2020.',
    'Schnaid, F.; Odebrecht, E. Ensaios de campo e suas aplicações à engenharia de fundações. 2. ed. São Paulo: Oficina de Textos, 2012.',
  ],
};
