export default {
  n: 1,
  titulo: 'Origem dos solos',
  sub: 'De rocha a solo',
  abertura: {
    fundo: '#b6e08a',
    cor: '#14213d',
    fundoImagem: '#d9f0c2',
    selo: ['#14213d', '#ffffff'],
    botao: ['#14213d', '#ffffff'],
    numero: '100 a 400',
    corNumero: '#14213d',
    unidade: 'anos para cada centímetro',
    titulo: 'Um centímetro de solo leva séculos',
    texto: 'Pelas estimativas mais usadas, a natureza gasta de 100 a 400 anos para transformar rocha em um centímetro de solo. O que uma retroescavadeira tira numa tarde levou milênios para existir.',
    espaco: {
      id: '01-abertura',
      tipo: 'imagem',
      prop: '4 / 3',
      desc: 'bloco de rocha cinza em corte, grande, com uma camada bem fina de solo marrom avermelhado no topo, coberta por grama. Uma cota marca a camada de solo com “1 cm”. Pequenas fissuras na rocha logo abaixo do solo, para mostrar que a rocha vira solo de cima para baixo.',
    },
  },
  secoes: [
    {
      id: 'o-que-e-solo-para-a-engenharia',
      titulo: 'O que é solo para a engenharia',
      blocos: [
        'A NBR 6502 define solo como o material proveniente da decomposição das rochas pela ação de agentes físicos ou químicos, podendo ou não conter matéria orgânica. Em outras palavras, o solo é o produto da desintegração e da decomposição da rocha pela ação dos agentes atmosféricos ao longo de muito tempo. Enquanto houver chuva, calor e vida agindo sobre a rocha, esse processo continua.',
        'Para o engenheiro civil, a definição mais útil é prática: solo é o aglomerado de partículas que pode ser escavado com facilidade, sem explosivos, e que serve de suporte para estruturas ou de material de construção (Ortigão, 2007). Ela deixa de lado boa parte da complexidade do material, mas descreve bem os dois papéis que o solo tem numa obra.',
        'No primeiro papel, o solo está na sua condição natural e recebe as cargas das fundações, de um aterro ou de um pavimento. Nem sempre é possível melhorar suas propriedades de forma econômica, e muitas vezes é o projeto que precisa se adaptar a ele. No segundo papel, o solo é retirado de uma jazida e recolocado de forma controlada, como em aterros, barragens de terra e nas bases e sub-bases de pavimentos.',
        'Nos dois casos, saber como o solo se formou ajuda a prever como ele vai se comportar. A rocha de origem, o clima e o caminho que os grãos percorreram deixam marcas no tamanho das partículas, nos minerais, na cor e na estrutura do solo. O resto deste tópico mostra como essas marcas aparecem.',
        {
          figura: {
            titulo: 'Suporte e material de construção',
            espaco: {
              id: '01-01',
              tipo: 'imagem',
              prop: '16 / 9',
              desc: 'corte do terreno em vista lateral, dividido em duas metades. À esquerda, uma casa térrea sobre uma sapata de concreto apoiada no solo natural, com três setas da carga descendo da sapata para o solo. À direita, uma estrada sobre um aterro de solo compactado em camadas visíveis, com um rolo compactador pequeno no topo. Rótulos curtos em cada metade: “solo como suporte” e “solo como material”.',
            },
          },
        },
      ],
    },
    {
      id: 'as-rochas-de-origem',
      titulo: 'As rochas de origem',
      blocos: [
        'Rochas são agregados de um ou mais minerais que formam unidades mais ou menos definidas na crosta terrestre (Chiossi, 2013). Os minerais, por sua vez, são compostos formados por processos inorgânicos, com composição química definida. Alguns se decompõem com facilidade; outros, como o quartzo, são quase indestrutíveis e passam inteiros para o solo. Por isso a rocha de origem já antecipa muito do solo que vai surgir dela.',
        'Pela origem, as rochas se dividem em três classes. As **ígneas** ou magmáticas vêm do resfriamento do magma. Quando o magma esfria devagar, em profundidade, formam-se as rochas intrusivas ou plutônicas, com cristais grandes e visíveis a olho nu, como o granito e o gabro. Quando a lava extravasa e esfria na superfície, formam-se as extrusivas ou vulcânicas, de grão fino ou vítreo, como o basalto. O granito é abundante no Brasil e aparece no Cariri, na Colina do Horto. O basalto forma mais de 90 % das rochas vulcânicas da Formação Serra Geral, na Bacia do Paraná.',
        'As **sedimentares** se formam a partir de grãos de outras rochas que foram transportados, depositados em camadas nas partes baixas do relevo e depois consolidados pelo peso das camadas de cima ou pela cimentação da água subterrânea. Por isso costumam ter estratos visíveis. O arenito tem mais da metade dos grãos entre 0,06 e 2 mm, quase sempre de quartzo, e é poroso: no topo da Chapada do Araripe, a chuva infiltra rápido no arenito e abastece os aquíferos, enquanto a superfície fica seca. Calcários e dolomitos têm mais da metade de minerais carbonáticos e são matéria-prima de cimento e cal. A “Pedra Cariri” é um calcário laminado da região.',
        'As **metamórficas** são rochas que já existiam e foram transformadas por pressão, temperatura e soluções químicas. A pressão orienta os minerais em planos, e o calor os recristaliza. O granito vira gnaisse, comum no litoral do Rio de Janeiro; o calcário vira mármore; o arenito de quartzo vira quartzito; a ardósia vem de rochas argilosas. Os planos de minerais orientados se chamam xistosidade ou foliação, e o metamorfismo em geral deixa a rocha mais resistente.',
        'As três classes se ligam num ciclo. A rocha exposta vira solo; o solo é transportado, depositado e cimentado, num processo chamado litificação, e volta a ser rocha sedimentar. Pressão e calor transformam essa rocha em metamórfica, e o calor extremo pode fundi-la de novo em magma.',
        'Um quadro adaptado do DNIT mostra a ligação entre rocha e solo:',
        {
          tabela: {
            cab: ['Rocha', 'Minerais principais', 'Solo que costuma gerar'],
            linhas: [
              ['Basalto', 'Plagioclásio, piroxênios', 'Argiloso, com pouca areia'],
              ['Quartzito', 'Quartzo', 'Arenoso'],
              ['Filito', 'Micas (sericita)', 'Argiloso'],
              ['Granito', 'Quartzo, feldspato, mica', 'Areno-argiloso, com mica'],
            ],
          },
        },
        {
          figura: {
            espaco: {
              id: '01-02',
              tipo: 'imagem',
              prop: '16 / 10',
              desc: 'Ilustração do ciclo das rochas: rocha ígnea, solo, rocha sedimentar e rocha metamórfica em volta do magma, com as setas intemperismo, transporte e cimentação, pressão e calor, fusão e resfriamento',
            },
            legenda: 'O ciclo das rochas. Ilustração do EduSolos.',
          },
        },
      ],
    },
    {
      id: 'intemperismo',
      titulo: 'Intemperismo',
      blocos: [
        'Intemperismo é o conjunto de processos físicos, químicos e biológicos que desintegram e decompõem as rochas e os minerais pela ação dos agentes atmosféricos e dos seres vivos. Os fragmentos que ele gera podem ficar no lugar ou ser levados por água, vento, gravidade ou gelo, e continuam mudando ao longo do tempo. O resultado é uma mistura de partículas que diferem pelo tamanho e pela composição química, e a proporção de cada tipo depende da rocha de origem.',
        'O **intemperismo físico**, ou desagregação, quebra a rocha em pedaços de vários tamanhos sem mudar a estrutura cristalina dos minerais. Os fragmentos têm os mesmos minerais da rocha-mãe. Os agentes principais são a variação de temperatura, que faz a rocha expandir e contrair até trincar; o congelamento da água nas fendas, que aumenta o volume em cerca de 10 % e força as paredes; a cristalização de sais, que exerce pressão ao formar cristais; e o crescimento de raízes, que abrem as fissuras. A água que entra nas fendas também exerce pressão e, com o tempo, alarga as fissuras até partir o bloco.',
        'O **intemperismo químico**, ou decomposição, transforma os minerais primários da rocha em minerais secundários, com a água como principal reagente e o calor acelerando as reações. Os processos mais comuns são quatro. Na hidrólise, a água decompõe o mineral, como o feldspato que vira argila; é o processo mais importante na decomposição dos silicatos. Na hidratação, moléculas de água entram na estrutura do mineral, que expande e fratura, como a anidrita que vira gipsita. Na oxidação, o ferro reage com o oxigênio do ar e o material fica avermelhado. Na carbonatação, o ácido carbônico dissolvido na água ataca rochas calcárias e pode abrir cavernas.',
        'O **intemperismo biológico** é a ação dos seres vivos nos dois processos anteriores. As raízes forçam as fendas, e bactérias, fungos e liquens alteram minerais quimicamente. Os restos vegetais acumulados na superfície se transformam em húmus, e a decomposição da matéria orgânica libera gás carbônico, cuja concentração no solo pode chegar a 100 vezes a da atmosfera, o que reforça o ataque químico.',
        'Em clima quente e úmido, um caso especial de intemperismo químico é a **laterização**. A chuva lava os minerais solúveis (lixiviação), e o solo vai ficando rico em hidróxidos de ferro e alumínio. O resultado são os solos lateríticos, avermelhados, com fração argila formada por caulinita, que aparecem de novo no tópico 2.',
      ],
    },
    {
      id: 'fatores-de-formacao',
      titulo: 'Fatores de formação',
      blocos: [
        'O mesmo granito pode dar solos muito diferentes em Juazeiro do Norte e no litoral de São Paulo. O solo resulta da combinação de cinco fatores: rocha de origem, clima, organismos, relevo e tempo. Nenhum deles age sozinho.',
        'A **rocha de origem** entra com seus minerais, sua estrutura e sua textura. Rochas como granito e gnaisse resistem muito; calcários e arenitos se desfazem com mais facilidade. Os minerais também têm resistências diferentes: o quartzo se fragmenta, mas não se decompõe, e fica no solo como fração grossa (areia e silte); feldspatos e micas, sob as condições certas, viram argilominerais e formam a fração fina. Rochas ricas em quartzo tendem a dar solos arenosos, e rochas ricas em feldspato e mica, solos argilosos.',
        'O **clima** controla a água da chuva e a temperatura, que regulam a velocidade das reações. Em regiões quentes e úmidas, predomina o intemperismo químico, e os perfis de solo são profundos e variados em minerais. Em desertos, regiões semiáridas e regiões frias, predomina o intemperismo físico: os solos são granulares, feitos de minerais primários, e os perfis têm poucos metros, às vezes menos de um. Nessas regiões aparecem grandes afloramentos de rocha e vegetação rasteira.',
        'Os **organismos**, vegetais e animais, mudam o microclima, fornecem matéria orgânica e forçam as rochas com as raízes. A vegetação também protege o solo recém-formado da erosão. Cupins e formigas fazem pequenos transportes de solo perto da superfície.',
        'O **relevo** atua pela dinâmica da água. Num terreno suave e permeável, a chuva infiltra mais do que escorre, o intemperismo atinge grandes profundidades e a erosão é pequena. Numa encosta íngreme, a água escorre rápido e pode levar o solo mais depressa do que ele se forma, depositando os grãos embaixo, num ambiente de menor energia chamado bacia sedimentar. É comum ver floresta densa no pé de uma serra e paredes de rocha nua mais acima.',
        'O **tempo** é o período em que os outros fatores atuaram. Onde o intemperismo é pouco agressivo, é preciso muito tempo de exposição para que um perfil de alteração se desenvolva.',
        'A formação de um solo sobre a rocha exposta costuma seguir uma sequência: chuva, vento e sol abrem fendas e buracos e a rocha começa a esfarelar; microrganismos se instalam nesses espaços e ajudam a decompor a rocha; acumulam-se água e restos orgânicos; surgem organismos maiores e as primeiras plantas; o solo engrossa e aparecem animais pequenos; plantas maiores colonizam a área, protegidas pela sombra das outras; o processo continua até o equilíbrio, que define a paisagem do lugar.',
        {
          figura: {
            titulo: 'Quatro paisagens, quatro perfis',
            grupo: 'Exemplo',
            vistas: [
              {
                nome: 'Floresta tropical sobre basalto',
                legenda: 'Perfil profundo, argiloso e vermelho.',
                espaco: {
                  id: '01-03a',
                  tipo: 'imagem',
                  prop: '16 / 9',
                  desc: 'corte de uma paisagem plana de floresta tropical úmida: árvores altas, nuvens e chuva. Embaixo, um perfil de solo profundo, argiloso e vermelho escuro, sobre o basalto escuro no fundo. Régua de profundidade à esquerda e um termômetro e um pluviômetro pequenos no canto, ambos altos.',
                },
              },
              {
                nome: 'Semiárido sobre granito',
                legenda: 'Perfil raso, arenoso, quase rocha.',
                espaco: {
                  id: '01-03b',
                  tipo: 'imagem',
                  prop: '16 / 9',
                  desc: 'o mesmo enquadramento no semiárido: caatinga baixa e espaçada, sol forte, céu limpo. Perfil raso e arenoso, cinza amarelado, com blocos de granito aflorando perto da superfície. Termômetro alto e pluviômetro quase vazio.',
                },
              },
              {
                nome: 'Topo de chapada de arenito',
                legenda: 'Perfil de espessura média, arenoso, amarelado.',
                espaco: {
                  id: '01-03c',
                  tipo: 'imagem',
                  prop: '16 / 9',
                  desc: 'o mesmo enquadramento no topo plano de uma chapada com cerrado: perfil de espessura média, arenoso e amarelado, sobre o arenito em camadas horizontais. Chuva moderada.',
                },
              },
              {
                nome: 'Encosta íngreme',
                legenda: 'Perfil fino no alto da encosta e espesso no pé. No terreno íngreme a água escorre e leva o solo para baixo mais depressa do que ele se forma.',
                espaco: {
                  id: '01-03d',
                  tipo: 'imagem',
                  prop: '16 / 9',
                  desc: 'uma encosta íngreme sobre granito, com floresta: solo vermelho areno-argiloso mais fino no alto da encosta e acumulado no pé. Setas azuis da água escorrendo pela superfície e levando solo para baixo.',
                },
              },
            ],
          },
        },
      ],
    },
    {
      id: 'o-perfil-de-intemperismo',
      titulo: 'O perfil de intemperismo',
      blocos: [
        'Quando o material que o intemperismo produz fica no lugar da rocha, forma-se um **solo residual**. Ele é muito comum no Brasil e em outras regiões tropicais, onde chuva e calor favorecem as reações químicas, e recebe o nome da rocha que o originou: solo residual de gnaisse, de basalto, de arenito.',
        'Como o intemperismo avança da superfície para dentro da rocha, o material muda com a profundidade. Perto da superfície, os minerais estão mais alterados e há mais minerais secundários; mais fundo, predominam os minerais primários, os mesmos da rocha, até chegar à rocha sã. Essa sequência de camadas é chamada de perfil de intemperismo, e cada camada é um horizonte.',
        'No topo fica o **solo residual maduro**. Ele não guarda semelhança de estrutura nem de minerais com a rocha, é relativamente homogêneo e tem textura que depende dos minerais da rocha: rochas ricas em mica e feldspato dão maduros argilosos, e rochas ricas em quartzo dão maduros arenosos. Muitos têm estrutura bem porosa, com vazios visíveis a olho nu, e alguns são colapsíveis, mesmo quando argilosos.',
        'Abaixo vem o **solo residual jovem**. Ele mantém a estrutura e os minerais da rocha, mas tem baixa resistência e se desfaz ao ser manuseado, por isso é chamado de “rocha podre”. Tem bastante material do tamanho de pedregulho (maior que 2,0 mm) e é muito irregular em resistência, cor, permeabilidade e compressibilidade, porque a alteração não avançou igual em todos os pontos. Como herda planos de fraqueza da rocha, como as foliações, seu comportamento no campo é difícil de prever e pede mais amostras. A heterogeneidade é a sua marca.',
        'Mais fundo está o **saprolito**, ou material de transição: rocha muito intemperizada, com os mesmos minerais da rocha sã, mas com resistência bem reduzida. É uma matriz de solo que envolve grandes pedaços de rocha muito alterada. Depois vem a **rocha alterada**, que preserva parte da estrutura e dos minerais, tem dureza menor que a rocha sã e costuma ser muito fraturada, deixando a água passar com facilidade pelas descontinuidades. Por último, a **rocha sã**.',
        'Os nomes variam entre autores. Alguns chamam o solo residual jovem de solo saprolítico ou saprolito; outros reservam “saprolito” para a camada entre o solo e a rocha. Na engenharia, prefere-se solo residual maduro, solo residual jovem, material de transição (saprolito) e rocha sã.',
        {
          figura: {
            titulo: 'Corte do terreno',
            grupo: 'Horizonte',
            vistas: [
              {
                nome: 'Solo maduro',
                legenda: 'Homogêneo, sem lembrar a rocha; poroso, às vezes com vazios visíveis. Ao martelo, esfarela. Na obra: alguns são colapsíveis, perdem volume ao serem molhados sob carga.',
                espaco: {
                  id: '01-04a',
                  tipo: 'imagem',
                  prop: '16 / 9',
                  desc: 'corte de estrada sobre gnaisse com os cinco horizontes do perfil de intemperismo empilhados (solo maduro, solo jovem, saprolito, rocha alterada e rocha sã) e a estrada no pé do corte. O horizonte “Solo maduro” fica em destaque e os outros ficam esmaecidos. Uma lupa circular sai dele e mostra Grãos misturados e poros entre eles.',
                },
              },
              {
                nome: 'Solo jovem',
                legenda: 'Guarda a estrutura e os minerais da rocha, mas se desfaz na mão; é chamado de rocha podre. Ao martelo, desfaz-se em lascas com a forma da rocha. Na obra: planos herdados da rocha podem guiar escorregamentos.',
                espaco: {
                  id: '01-04b',
                  tipo: 'imagem',
                  prop: '16 / 9',
                  desc: 'corte de estrada sobre gnaisse com os cinco horizontes do perfil de intemperismo empilhados (solo maduro, solo jovem, saprolito, rocha alterada e rocha sã) e a estrada no pé do corte. O horizonte “Solo jovem” fica em destaque e os outros ficam esmaecidos. Uma lupa circular sai dele e mostra os minerais ainda alinhados como na rocha.',
                },
              },
              {
                nome: 'Saprolito',
                legenda: 'Matriz de solo envolvendo grandes pedaços de rocha muito alterada. Ao martelo, a matriz cede e os blocos soltam. Na obra: blocos soltos no meio do solo atrapalham escavação e cravação de estacas.',
                espaco: {
                  id: '01-04c',
                  tipo: 'imagem',
                  prop: '16 / 9',
                  desc: 'corte de estrada sobre gnaisse com os cinco horizontes do perfil de intemperismo empilhados (solo maduro, solo jovem, saprolito, rocha alterada e rocha sã) e a estrada no pé do corte. O horizonte “Saprolito” fica em destaque e os outros ficam esmaecidos. Uma lupa circular sai dele e mostra um bloco de rocha alterada dentro da matriz de solo.',
                },
              },
              {
                nome: 'Rocha alterada',
                legenda: 'Preserva parte da estrutura, com dureza menor e muitas fraturas manchadas de óxido. Ao martelo, quebra em pedaços. Na obra: a água passa pelas fraturas.',
                espaco: {
                  id: '01-04d',
                  tipo: 'imagem',
                  prop: '16 / 9',
                  desc: 'corte de estrada sobre gnaisse com os cinco horizontes do perfil de intemperismo empilhados (solo maduro, solo jovem, saprolito, rocha alterada e rocha sã) e a estrada no pé do corte. O horizonte “Rocha alterada” fica em destaque e os outros ficam esmaecidos. Uma lupa circular sai dele e mostra cristais da rocha cortados por uma fratura manchada de ferro.',
                },
              },
              {
                nome: 'Rocha sã',
                legenda: 'Rocha inteira, sem alteração visível. Ao martelo, devolve o golpe. Na obra: base firme; para escavar, é preciso desmonte.',
                espaco: {
                  id: '01-04e',
                  tipo: 'imagem',
                  prop: '16 / 9',
                  desc: 'corte de estrada sobre gnaisse com os cinco horizontes do perfil de intemperismo empilhados (solo maduro, solo jovem, saprolito, rocha alterada e rocha sã) e a estrada no pé do corte. O horizonte “Rocha sã” fica em destaque e os outros ficam esmaecidos. Uma lupa circular sai dele e mostra cristais inteiros e encaixados.',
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
      nome: 'Granito da Colina do Horto, em Juazeiro do Norte',
      secao: 'As rochas de origem',
      espaco: { id: '01-foto1', tipo: 'foto', prop: '4 / 3' },
    },
    {
      nome: '“Pedra Cariri”, calcário laminado usado em pisos',
      secao: 'As rochas de origem',
      espaco: { id: '01-foto2', tipo: 'foto', prop: '4 / 3' },
    },
    {
      nome: 'Chapada do Araripe, com o arenito no topo',
      secao: 'Fatores de formação',
      espaco: { id: '01-foto3', tipo: 'foto', prop: '4 / 3' },
    },
    { nome: 'Bloco de rocha partido por raízes', secao: 'Intemperismo', espaco: { id: '01-foto4', tipo: 'foto', prop: '4 / 3' } },
    {
      nome: 'Corte de estrada com perfil residual e as cores dos horizontes',
      secao: 'O perfil de intemperismo',
      espaco: { id: '01-foto5', tipo: 'foto', prop: '4 / 3' },
    },
  ],
  teste: [
    {
      pergunta: 'Qual rocha tende a gerar um solo arenoso?',
      opcoes: ['Basalto', 'Quartzito', 'Filito'],
      certa: 1,
      explicacao: 'O quartzito é feito quase só de quartzo, que se fragmenta mas não se decompõe. O basalto e o filito têm minerais que viram argila.',
    },
    {
      pergunta: 'O que diferencia o intemperismo físico do químico?',
      opcoes: [
        'O físico quebra a rocha sem mudar os minerais; o químico transforma os minerais',
        'O físico só acontece em clima frio',
        'O químico só age em rochas calcárias',
      ],
      certa: 0,
      explicacao: 'No físico, os pedaços têm os mesmos minerais da rocha. No químico, o feldspato vira argila, o ferro oxida e o calcário se dissolve.',
    },
    {
      pergunta: 'Por que o quartzo aparece como areia nos solos de granito?',
      opcoes: [
        'Porque resiste ao intemperismo químico e só se fragmenta',
        'Porque o quartzo vira argila e depois areia',
        'Porque o vento traz o quartzo de longe',
      ],
      certa: 0,
      explicacao: 'O feldspato e a mica do granito se decompõem em argila; o quartzo continua inteiro e forma a fração grossa.',
    },
    {
      pergunta: 'Que perfil de solo se espera numa região quente e úmida?',
      opcoes: ['Raso e arenoso, com minerais da rocha', 'Profundo, com muitos minerais secundários', 'Quase só rocha sã'],
      certa: 1,
      explicacao: 'Chuva e calor aceleram as reações químicas, e o intemperismo vai fundo. No clima seco, o perfil é raso.',
    },
    {
      pergunta: 'Um solo ainda mostra os planos e os minerais da rocha, mas se desfaz na mão. Que solo é esse?',
      opcoes: ['Solo residual maduro', 'Solo residual jovem', 'Rocha sã'],
      certa: 1,
      explicacao: 'O jovem guarda a estrutura da rocha com resistência baixa. O maduro já não lembra a rocha.',
    },
  ],
  siga: [
    { rotulo: 'Próximo tópico', topico: 'tipos', titulo: '2. Tipos de solo', sub: 'Cada um com sua história' },
    { rotulo: 'Aprender', rota: 'aprender', titulo: 'Voltar ao terreno', sub: 'Todos os tópicos' },
  ],
  referencias: [
    'ABNT. NBR 6502: Rochas e solos. Rio de Janeiro, 1995.',
    'Chiossi, N. J. Geologia de engenharia. 3. ed. São Paulo: Oficina de Textos, 2013.',
    'DNIT. Manual de pavimentação. 3. ed. Rio de Janeiro: IPR, 2006.',
    'Frascá, M. H. B. O.; Sartori, P. L. P. Minerais e rochas. Em: Oliveira, A. M. S.; Brito, S. N. A. (ed.). Geologia de engenharia. São Paulo: ABGE, 1998.',
    'Ortigão, J. A. R. Introdução à mecânica dos solos dos estados críticos. 3. ed. Rio de Janeiro: Terratek, 2007.',
  ],
};
