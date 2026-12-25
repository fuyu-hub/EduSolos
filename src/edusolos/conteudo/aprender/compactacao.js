export default {
  n: 6,
  titulo: 'Compactação',
  sub: 'Apertar do jeito certo',
  abertura: {
    fundo: '#14213d',
    cor: '#ffffff',
    fundoImagem: '#ffc83d',
    imagemAntes: true,
    selo: ['#ffc83d', '#14213d'],
    botao: ['#ffc83d', '#14213d'],
    numero: '1933',
    corNumero: '#ffc83d',
    unidade: 'Proctor, Estados Unidos',
    titulo: 'O ensaio nasceu nas barragens',
    texto: 'Em 1933, Ralph Proctor publicou na revista Engineering News-Record uma série de artigos sobre como controlar a compactação de barragens de terra. Ele mostrou que, com o mesmo esforço, o solo fica mais denso numa certa umidade, e não mais seco nem mais molhado.',
    fonte: 'Fonte: Proctor (1933), Engineering News-Record, v. 111.',
    espaco: {
      id: '06-abertura',
      tipo: 'foto',
      prop: '4 / 3',
      desc: 'uma barragem de terra de um açude do Ceará vista do alto da crista, com o talude de jusante coberto de grama, o espelho d’água à esquerda e a caatinga ao fundo. Um rolo pé de carneiro pequeno num canto da crista, para lembrar como a barragem foi feita.',
    },
  },
  secoes: [
    {
      id: 'o-que-e-compactar',
      titulo: 'O que é compactar',
      blocos: [
        'Compactar um solo é densificá-lo por meios mecânicos, com um rolo compactador ou um soquete, reduzindo o volume de vazios. A compactação expulsa ar: o solo fica com os grãos mais próximos, mais contatos entre eles, e um peso específico seco maior. Ela se distingue do adensamento, que é a redução de volume pela expulsão de água, um processo lento que será visto no tópico de recalques.',
        'Compactar tem quatro objetivos principais: reduzir recalques futuros; aumentar a rigidez, a resistência e a estabilidade; reduzir a permeabilidade; e aumentar a capacidade de carga. Um ponto importante é que um solo bem compactado não tem necessariamente uma resistência muito alta. O que ele tem é uma resistência estável, que não varia muito quando o solo se satura mais tarde.',
        'A compactação aparece na construção de aterros, das camadas de pavimentos e de barragens de terra, no preenchimento entre um maciço e uma estrutura de arrimo e no reaterro de cavas de fundações e de valas de tubulações. Ela é um dos métodos mecânicos de melhoria de solos. Há também métodos físicos, como o confinamento, a pré-consolidação, a mistura de solos e a vibroflotação, e químicos, com a adição de cal, cimento, asfalto ou sal.',
        'Em laboratório, a compactação pode ser dinâmica, pela queda de um soquete, que é a do ensaio normal; estática, apertando o solo num molde, usada só para moldar corpos de prova; ou por pisoteamento, com um pistão de mola que tenta reproduzir o efeito de um rolo pé-de-carneiro.',
        {
          figura: {
            titulo: 'Solo solto e solo compactado',
            grupo: 'Estado',
            vistas: [
              {
                nome: 'Solto',
                legenda: 'Solto: muitos vazios de ar entre os grãos.',
                espaco: {
                  id: '06-01a',
                  tipo: 'imagem',
                  prop: '16 / 9',
                  desc: 'um cubo de solo em corte com grãos de vários tamanhos desenhados um a um, afastados, com muitos vazios de ar em branco e algumas películas de água. Ao lado, o diagrama de fases em barras (ar, água, sólidos).',
                },
              },
              {
                nome: 'Compactado',
                legenda: 'Compactado: o ar saiu, e a água e os sólidos ficaram. O peso específico seco aumentou.',
                espaco: {
                  id: '06-01b',
                  tipo: 'imagem',
                  prop: '16 / 9',
                  desc: 'os mesmos grãos, com a mesma quantidade e as mesmas cores, mais juntos, e o cubo mais baixo, com poucos vazios. No diagrama de fases, só a barra do ar diminui, com as etiquetas “ar sai” e “água e sólidos ficam”.',
                },
              },
            ],
          },
        },
      ],
    },
    {
      id: 'por-que-a-agua-ajuda-ate-certo-ponto',
      titulo: 'Por que a água ajuda até certo ponto',
      blocos: [
        'Com a mesma energia de compactação, o peso específico seco que se consegue depende da umidade do solo. Foi essa a observação de Proctor, contada no cartão de abertura.',
        'Com o solo seco, o atrito entre os grãos e a coesão das partes mais finas impedem que eles se rearranjem, e a compactação reduz pouco os vazios. Acrescentando água, ela atua como um lubrificante: os grãos deslizam uns sobre os outros e se acomodam num arranjo mais compacto, e o peso específico seco sobe. Mas a partir de certo teor de umidade, o grau de saturação já é alto e o ar que resta fica envolvido por água, em bolhas isoladas. A compactação não consegue mais expulsá-lo, e a água em excesso passa a ocupar volume que seria dos grãos; o peso específico seco cai. Com ainda mais água, o solo vira uma massa fluida.',
        'Existe, portanto, para cada energia de compactação, uma **umidade ótima**, que leva ao **peso específico seco máximo**. A umidade ótima costuma ficar perto do limite de plasticidade.',
        {
          figura: {
            titulo: 'O ar que não sai',
            grupo: 'Umidade',
            vistas: [
              {
                nome: 'Ramo seco',
                legenda: 'No ramo seco, o ar tem caminho para sair, mas o atrito impede que os grãos se acomodem.',
                espaco: {
                  id: '06-02a',
                  tipo: 'imagem',
                  prop: '16 / 9',
                  desc: 'lupa circular grande com grãos e películas finas de água nos contatos, canais de ar contínuos ligando os vazios até a superfície e setas mostrando o ar saindo.',
                },
              },
              {
                nome: 'Umidade ótima',
                legenda: 'Na umidade ótima, a água lubrificou os contatos e quase todo o ar saiu.',
                espaco: {
                  id: '06-02b',
                  tipo: 'imagem',
                  prop: '16 / 9',
                  desc: 'a mesma lupa com os grãos encaixados, a água preenchendo boa parte dos vazios e o ar ainda em pequenos canais.',
                },
              },
              {
                nome: 'Ramo úmido',
                legenda: 'No ramo úmido, o ar fica preso em bolhas e a água ocupa o lugar que seria dos grãos.',
                espaco: {
                  id: '06-02c',
                  tipo: 'imagem',
                  prop: '16 / 9',
                  desc: 'a mesma lupa com a água preenchendo quase tudo e o ar em bolhas redondas isoladas, presas, sem caminho para sair, com um pequeno “x” na seta de saída.',
                },
              },
            ],
          },
        },
      ],
    },
    {
      id: 'o-ensaio-de-proctor',
      titulo: 'O ensaio de Proctor',
      blocos: [
        'O ensaio de compactação, ou ensaio de Proctor, é padronizado no Brasil pela NBR 7182. Na energia normal, usa-se uma amostra de 2,5 a 3,0 kg, seca ao ar e destorroada, que recebe água até ficar cerca de 5 % abaixo da umidade ótima esperada. Depois de bem homogeneizado, o solo é colocado num cilindro padrão de 10 cm de diâmetro e cerca de 1000 cm³, para solos com grãos de até 4,8 mm, e compactado em três camadas, cada uma com 26 golpes de um soquete de 2,5 kg que cai de 30,5 cm de altura. Cada camada ocupa cerca de um terço do cilindro, e a última passa um pouco da borda, graças a um anel complementar. O excesso é raspado, o corpo de prova é pesado e uma porção do interior vai para a determinação da umidade. Com esses dois valores, obtém-se o peso específico seco.',
        'O procedimento é repetido acrescentando cerca de 2 % de umidade de cada vez, até que o peso específico seco comece a cair. Cada repetição dá um ponto da curva de compactação. A energia aplicada por volume de solo depende do número de golpes por camada, do número de camadas, da massa do soquete e da altura de queda.',
        'Há variações do ensaio. Com amostra nova a cada ponto, sem reaproveitar o material, o resultado é mais confiável, o que é recomendado quando os grãos se quebram com facilidade, embora exija mais solo. Sem secagem prévia, evita-se que a secagem altere as propriedades do solo, reduzindo a umidade só até cerca de 5 % abaixo da ótima. Para solos com pedregulho, usa-se um cilindro maior, de 15,24 cm de diâmetro e 2085 cm³, com cinco camadas de 12 golpes de um soquete de 4,536 kg caindo de 45,7 cm, o que aplica a mesma energia.',
        'O resultado é sensível à execução. Os erros mais comuns são o destorroamento incompleto, a água mal distribuída na amostra, poucos pontos para definir a curva, uma base inadequada para apoiar o molde, o volume do molde medido errado, golpes mal distribuídos ou fora da vertical, variações na altura de queda e uma amostra de umidade que não representa o corpo de prova.',
        {
          figura: {
            titulo: 'A bancada do Proctor',
            espaco: {
              id: '06-03',
              tipo: 'imagem',
              prop: '16 / 9',
              desc: 'bancada de laboratório em leve perspectiva: cilindro metálico com base e anel complementar, soquete com a altura de queda de 30,5 cm indicada por uma seta, bandeja com solo úmido e espátula, balança e cápsula de umidade. Dentro do cilindro, um corte com as três camadas. Etiquetas: “3 camadas”, “26 golpes por camada”, “soquete de 2,5 kg”.',
            },
          },
        },
      ],
    },
    {
      id: 'a-curva-de-compactacao',
      titulo: 'A curva de compactação',
      blocos: [
        'Com os pares de umidade e peso específico seco, traça-se a **curva de compactação**. Ela sobe, passa por um pico e desce. O pico define a umidade ótima e o peso específico seco máximo. O trecho à esquerda do pico é o **ramo seco**, e o da direita, o **ramo úmido**.',
        'No mesmo gráfico costuma-se desenhar a **curva de saturação**, que mostra o peso específico seco que o solo teria se todos os vazios estivessem cheios de água, para cada umidade. A curva de compactação nunca a cruza, porque nenhum processo de compactação expulsa todo o ar. Os pontos ótimos ficam, em geral, entre 80 % e 90 % de saturação, e o ramo úmido corre quase paralelo à curva de saturação.',
        'A forma e a posição da curva dependem do solo. Argilas têm umidade ótima de 25 % a 30 % e peso específico seco máximo de 14 a 15 kN/m³. Areias com pedregulho bem graduadas têm umidade ótima de 9 % a 10 % e peso específico seco máximo de 20 a 21 kN/m³. Areias finas argilosas lateríticas ficam em 12 % a 14 % e cerca de 19 kN/m³, com um ramo seco nitidamente íngreme. Os siltes têm valores baixos e curvas bem abatidas.',
        {
          figura: {
            titulo: 'Curvas de quatro solos',
            grupo: 'Solo',
            vistas: [
              {
                nome: 'Argila',
                legenda: 'Argila: umidade ótima de 25 % a 30 % e peso específico seco máximo de 14 a 15 kN/m³, com uma curva larga.',
                espaco: {
                  id: '06-04a',
                  tipo: 'grafico',
                  prop: '16 / 10',
                  desc: 'Gráfico gerado no EduSolos (Calcular, Compactação, botão Baixar gráfico): curva de uma argila, com umidade ótima entre 25 % e 30 % e peso específico seco máximo de 14 a 15 kN/m³, com a curva de saturação.',
                },
              },
              {
                nome: 'Silte',
                legenda: 'Silte: valores baixos e uma curva bem abatida, que muda pouco com a umidade.',
                espaco: {
                  id: '06-04b',
                  tipo: 'grafico',
                  prop: '16 / 10',
                  desc: 'Gráfico gerado no EduSolos (Calcular, Compactação, botão Baixar gráfico): curva de um silte, baixa e bem abatida, com a curva de saturação.',
                },
              },
              {
                nome: 'Areia com pedregulho',
                legenda: 'Areia com pedregulho bem graduada: umidade ótima de 9 % a 10 % e peso específico seco máximo de 20 a 21 kN/m³, com uma curva estreita.',
                espaco: {
                  id: '06-04c',
                  tipo: 'grafico',
                  prop: '16 / 10',
                  desc: 'Gráfico gerado no EduSolos (Calcular, Compactação, botão Baixar gráfico): curva de uma areia com pedregulho bem graduada, com umidade ótima de 9 % a 10 % e peso específico seco máximo de 20 a 21 kN/m³.',
                },
              },
              {
                nome: 'Areia laterítica',
                legenda: 'Areia fina argilosa laterítica: umidade ótima de 12 % a 14 % e cerca de 19 kN/m³, com o ramo seco nitidamente íngreme.',
                espaco: {
                  id: '06-04d',
                  tipo: 'grafico',
                  prop: '16 / 10',
                  desc: 'Gráfico gerado no EduSolos (Calcular, Compactação, botão Baixar gráfico): curva de uma areia fina argilosa laterítica, com umidade ótima de 12 % a 14 % e cerca de 19 kN/m³, com o ramo seco íngreme.',
                },
              },
            ],
          },
        },
      ],
    },
    {
      id: 'a-energia-muda-a-curva',
      titulo: 'A energia muda a curva',
      blocos: [
        'A umidade ótima e o peso específico seco máximo não são propriedades índices do solo, como o LL ou o peso específico dos grãos. Eles são a resposta do solo a uma energia de compactação. Com mais energia, a curva se desloca para cima e para a esquerda: o peso específico seco máximo aumenta e a umidade ótima diminui.',
        'Um ensaio padronizado com energia maior é o **Proctor modificado**, feito no cilindro grande com o soquete grande e 55 golpes em cada uma das cinco camadas. Ele é a referência para as camadas mais importantes dos pavimentos, que recebem as solicitações do tráfego. Entre as duas fica a energia intermediária, feita no cilindro grande com o soquete grande e 26 golpes em cada uma das cinco camadas, muito usada em sub-bases.',
        'O ganho com mais energia acontece no ramo seco. Acima da umidade ótima, aumentar a energia quase não muda o peso específico seco, porque o ar está preso na água e não sai. No campo, é o que se vê quando o rolo passa sobre um solo muito úmido: em vez de compactar, a camada afunda sob o rolo e volta, como borracha. É o solo “borrachudo”, que só se corrige deixando o solo perder umidade e compactando de novo.',
        {
          figura: {
            titulo: 'Mais golpes, outra curva',
            grupo: 'Energia',
            vistas: [
              {
                nome: 'Normal',
                legenda: 'Energia normal: três camadas de 26 golpes do soquete pequeno, no cilindro pequeno.',
                espaco: {
                  id: '06-05a',
                  tipo: 'grafico',
                  prop: '16 / 10',
                  desc: 'Gráfico gerado no EduSolos (Calcular, Compactação, botão Baixar gráfico): o mesmo solo compactado na energia normal, com a curva de saturação.',
                },
              },
              {
                nome: 'Intermediária',
                legenda: 'Energia intermediária: cinco camadas de 26 golpes do soquete grande, no cilindro grande. A curva sobe e vai para a esquerda.',
                espaco: {
                  id: '06-05b',
                  tipo: 'grafico',
                  prop: '16 / 10',
                  desc: 'Gráfico gerado no EduSolos (Calcular, Compactação, botão Baixar gráfico): o mesmo solo na energia intermediária, mais alto e à esquerda da curva normal. Se o EduSolos sobrepuser ensaios, mostrar as três curvas e a linha dos ótimos.',
                },
              },
              {
                nome: 'Modificada',
                legenda: 'Energia modificada: cinco camadas de 55 golpes do soquete grande, no cilindro grande. Peso específico seco máximo maior e umidade ótima menor; no ramo úmido, as curvas quase se encontram.',
                espaco: {
                  id: '06-05c',
                  tipo: 'grafico',
                  prop: '16 / 10',
                  desc: 'Gráfico gerado no EduSolos (Calcular, Compactação, botão Baixar gráfico): o mesmo solo na energia modificada, com o maior peso específico seco e a menor umidade ótima.',
                },
              },
            ],
          },
        },
      ],
    },
    {
      id: 'compactacao-no-campo',
      titulo: 'Compactação no campo',
      blocos: [
        'No campo, o grau de compactação que se atinge depende da espessura das camadas, da área e da intensidade da pressão aplicada, do tipo de equipamento e do número de passadas. As especificações exigem um **grau de compactação** mínimo, a razão entre o peso específico seco no campo e o máximo obtido no laboratório para a energia especificada. O valor mais comum é 95 %, e camadas nobres de pavimento chegam a pedir 100 %.',
        'A obra segue uma sequência. Primeiro escolhe-se a área de empréstimo, considerando a distância de transporte e a umidade natural do solo. O solo é transportado e espalhado em camadas soltas, que diminuem bastante ao serem compactadas: uma camada de 23 cm de solo solto dá cerca de 15 cm compactados. A umidade é corrigida por irrigação, quando o solo está seco, ou por aeração, revolvendo o solo, quando está úmido demais. Por fim, a camada é compactada.',
        'O equipamento depende do solo. Os **rolos pé-de-carneiro**, com patas que penetram na camada, servem para solos argilosos. Os **rolos pneumáticos**, com pneus que amassam o solo, servem para uma grande variedade de solos. Os **rolos lisos** servem para solos arenosos ou para o acabamento de subleitos argilosos. Há também compactação por vibração, com placas e rolos vibratórios, e por impacto, com soquetes manuais ou mecânicos. O **sapo mecânico**, um soquete motorizado, é usado em áreas pequenas, como encontros de pontes, junto a meios-fios e em valas.',
        {
          figura: {
            titulo: 'Qual rolo para qual solo',
            grupo: 'Equipamento',
            vistas: [
              {
                nome: 'Pé-de-carneiro',
                legenda: 'Pé-de-carneiro: as patas penetram na camada argilosa e a compactam de baixo para cima. Passa até as patas não deixarem mais marcas.',
                espaco: {
                  id: '06-06a',
                  tipo: 'imagem',
                  prop: '16 / 9',
                  desc: 'cena lateral de um aterro em camadas com um rolo pé-de-carneiro, tambor com patas, sobre uma camada argilosa avermelhada, com as marcas das patas sumindo à medida que a camada fica compacta.',
                },
              },
              {
                nome: 'Pneumático',
                legenda: 'Pneumático: os pneus amassam o solo e servem para uma grande variedade de solos.',
                espaco: {
                  id: '06-06b',
                  tipo: 'imagem',
                  prop: '16 / 9',
                  desc: 'a mesma cena com um rolo de uma fileira de pneus sobre uma camada mista, com a superfície ficando lisa atrás dele.',
                },
              },
              {
                nome: 'Liso',
                legenda: 'Liso: para solos arenosos e para o acabamento de subleitos argilosos.',
                espaco: {
                  id: '06-06c',
                  tipo: 'imagem',
                  prop: '16 / 9',
                  desc: 'a mesma cena com um rolo de tambor de aço liso sobre areia ou sobre o topo do subleito.',
                },
              },
              {
                nome: 'Sapo mecânico',
                legenda: 'Sapo mecânico: compacta por impacto em áreas pequenas, como encontros de pontes, valas e junto a meios-fios.',
                espaco: {
                  id: '06-06d',
                  tipo: 'imagem',
                  prop: '16 / 9',
                  desc: 'um operador com um soquete motorizado numa vala estreita junto a um meio-fio.',
                },
              },
            ],
          },
        },
      ],
    },
    {
      id: 'o-controle-da-compactacao',
      titulo: 'O controle da compactação',
      blocos: [
        'O controle verifica se o solo compactado atende à especificação. A fiscalização acompanha o lançamento das camadas, que não devem passar de 30 cm soltas nem, em média, de 20 cm depois de compactadas; a umidade, que deve ficar perto da ótima, em geral entre 2 % abaixo e 2 % acima dela; e o grau de compactação, que costuma ter mínimo de 95 %. As superfícies lisas são escarificadas antes da camada seguinte, para que as camadas se liguem, e o rolo deve dar o mesmo número de passadas em cada faixa, numa velocidade de até 4 km/h, que um fiscal acompanha andando ao lado.',
        'O número de passadas sai dos primeiros resultados da obra. Como ponto de partida, sugerem-se 12 passadas do pé-de-carneiro e 8 do pneumático, sem baixar de 8 e 6. Na prática, o pé-de-carneiro passa até que as patas não deixem mais marcas na camada, e o pneumático, até que a superfície fique lisa. Quando a camada não atinge a compactação desejada, ela é revolvida, corrigida e compactada de novo.',
        'Para saber o grau de compactação, mede-se o peso específico do solo no lugar. O método mais comum é o **frasco de areia**: abre-se um furo de cerca de 15 cm na camada, pesa-se o solo retirado e enche-se o furo com uma areia de peso específico conhecido, cuja massa dá o volume do furo. A umidade é medida no campo pelo **Speedy**, que dá o resultado em minutos, ou pelos métodos da frigideira e do álcool, e em laboratório pela estufa. Esses ensaios já apareceram no tópico 3.',
        'Uma compactação deficiente aparece depois: recalques do aterro, trincas no pavimento, infiltração e perda de resistência quando o solo se satura.',
        {
          figura: {
            titulo: 'O frasco de areia',
            grupo: 'Etapa',
            vistas: [
              {
                nome: 'Abrir o furo',
                legenda: 'Abre-se um furo de cerca de 15 cm na camada, e todo o solo retirado vai para a bandeja.',
                espaco: {
                  id: '06-07a',
                  tipo: 'imagem',
                  prop: '16 / 9',
                  desc: 'corte de uma camada compactada com a bandeja metálica de orifício central apoiada na superfície e uma escavação cilíndrica de cerca de 15 cm, com a talhadeira e o solo retirado na bandeja.',
                },
              },
              {
                nome: 'Pesar o solo',
                legenda: 'O solo retirado é pesado, e uma amostra vai para o Speedy medir a umidade.',
                espaco: {
                  id: '06-07b',
                  tipo: 'imagem',
                  prop: '16 / 9',
                  desc: 'o solo da bandeja numa balança de campo e uma pequena amostra indo para o Speedy.',
                },
              },
              {
                nome: 'Encher com areia',
                legenda: 'A areia de peso específico conhecido enche o furo; a massa que saiu do frasco dá o volume. Com isso sai o peso específico seco do campo.',
                espaco: {
                  id: '06-07c',
                  tipo: 'imagem',
                  prop: '16 / 9',
                  desc: 'o frasco de areia invertido sobre o funil, a areia clara escorrendo e enchendo o furo, com uma seta “volume do furo = areia que saiu do frasco”.',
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
      nome: 'Cilindro e soquete do Proctor',
      secao: 'O ensaio de Proctor',
      espaco: { id: '06-foto1', tipo: 'foto', prop: '4 / 3' },
    },
    {
      nome: 'Rolo pé-de-carneiro num aterro',
      secao: 'Compactação no campo',
      espaco: { id: '06-foto2', tipo: 'foto', prop: '4 / 3' },
    },
    {
      nome: 'Rolo liso ou pneumático no acabamento de uma camada',
      secao: 'Compactação no campo',
      espaco: { id: '06-foto3', tipo: 'foto', prop: '4 / 3' },
    },
    {
      nome: 'Sapo mecânico numa vala ou junto a um meio-fio',
      secao: 'Compactação no campo',
      espaco: { id: '06-foto4', tipo: 'foto', prop: '4 / 3' },
    },
    {
      nome: 'Frasco de areia em campo',
      secao: 'O controle da compactação',
      espaco: { id: '06-foto5', tipo: 'foto', prop: '4 / 3' },
    },
    {
      nome: 'Aterro com camadas visíveis num corte',
      secao: 'O que é compactar',
      espaco: { id: '06-foto6', tipo: 'foto', prop: '4 / 3' },
    },
  ],
  teste: [
    {
      pergunta: 'O que a compactação retira do solo?',
      opcoes: ['Água', 'Ar', 'Sólidos'],
      certa: 1,
      explicacao: 'A compactação expulsa ar dos vazios. A saída de água, lenta, é o adensamento.',
    },
    {
      pergunta: 'O rolo passa e o solo afunda e volta, ondulando, sem ganhar densidade. O que provavelmente está acontecendo?',
      opcoes: ['O solo está seco demais', 'O solo está muito acima da umidade ótima', 'O rolo é pesado demais'],
      certa: 1,
      explicacao: 'No ramo úmido o ar está preso na água e não sai. É o solo borrachudo, que precisa perder umidade antes de ser compactado.',
    },
    {
      pergunta: 'Se o mesmo solo for ensaiado com energia modificada no lugar da normal, a curva:',
      opcoes: ['Desce e vai para a direita', 'Sobe e vai para a esquerda', 'Não muda'],
      certa: 1,
      explicacao: 'Mais energia dá peso específico seco máximo maior com umidade ótima menor.',
    },
    {
      pergunta: 'Por que a curva de compactação nunca cruza a curva de saturação?',
      opcoes: [
        'Porque o solo absorve a água',
        'Porque a compactação não consegue expulsar todo o ar',
        'Porque a umidade ótima é sempre baixa',
      ],
      certa: 1,
      explicacao: 'Os pontos ótimos ficam entre 80 % e 90 % de saturação; sempre sobra algum ar.',
    },
    {
      pergunta: 'Qual rolo é mais indicado para compactar uma camada de argila?',
      opcoes: ['Pé-de-carneiro', 'Liso', 'Placa vibratória'],
      certa: 0,
      explicacao: 'As patas penetram na camada argilosa e a compactam de baixo para cima.',
    },
    {
      pergunta: 'Um aterro foi especificado com grau de compactação mínimo de 95 %. O que se compara para verificar isso?',
      opcoes: [
        'A umidade do campo com o LL',
        'O peso específico seco do campo com o máximo do laboratório',
        'O número de passadas com o especificado',
      ],
      certa: 1,
      explicacao: 'O grau de compactação é a razão entre o peso específico seco medido no campo, pelo frasco de areia, e o máximo do Proctor.',
    },
  ],
  siga: [
    { rotulo: 'Próximo tópico', topico: 'tensoes', titulo: '7. Tensões no solo', sub: 'O peso que ele carrega' },
    { rotulo: 'Calcular', rota: 'compactacao', titulo: 'Compactação', sub: 'Curva e grau de compactação' },
    { rotulo: 'Ensaiar', rota: 'ensaiar', titulo: 'Proctor e frasco de areia', sub: 'Faça os ensaios na bancada' },
    { rotulo: 'Tópico anterior', topico: 'classificacao', titulo: '5. Granulometria e classificação', sub: 'Dar nome ao solo' },
  ],
  referencias: [
    'ABNT. NBR 7182: Solo: ensaio de compactação. Rio de Janeiro, 2020.',
    'Proctor, R. R. Fundamental principles of soil compaction. Engineering News-Record, v. 111, 1933.',
    'Pinto, C. S. Curso básico de mecânica dos solos. São Paulo: Oficina de Textos, 2000.',
  ],
};
