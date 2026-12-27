# EduSolos: histórico de decisões

O que foi decidido em cada versão e por quê. Para o resto:

- **Como criar um ensaio e usar o motor:** `GUIA-CRIACAO-ENSAIOS.md`.
- **Como cada ensaio está feito e o rascunho dos próximos:** `ENSAIOS.md`.
- **Testes:** `node testes/rodar.js`.

As versões antigas citam arquivos e pastas que mudaram de nome (`ensaio-amo/`, `ensaios/amo/`, `ensaios/umi/`) ou que não estão nesta cópia (`ensaios/pen/`, `models/granulometria.js`, `TESTES-E-VISTORIAS.md`). O texto delas foi mantido como estava.

## Em aberto

- Lista de equipamentos do laboratório da UFCA, para trocar modelos genéricos pelos de lá.
- Trocar os sons.
- Conferir os perfis de solo de exemplo (`argila_mole`, `pedregulho`, `arenoso`, `siltoso`, `argiloso`) antes de cada ensaio que os usar.
- Ensaio 2: conferir os tempos de decantação, a força de cada torrão e os parâmetros da placa.
- Ensaio 3: conferir a curva do speedy, o tempo de queima do álcool e quanto a frigideira queima sem mexer.
- Ensaio 1: conferir as taras dos recipientes.

## Decisões, por versão

1. Desenho em SVG das telas de ensaio trocado por 3D imitando 2D (Three.js), para ter um único ambiente e só mudar a câmera.
2. Um laboratório único com quatro bancadas e o campo. O frasco de areia foi para o campo; compactação ficou com Proctor e CBR.
3. Bancada de preparação encostada na parede, paredes grossas, exterior escondido até No campo.
4. Transparência das outras bancadas ao entrar numa; rótulos sem sobreposição.
5. A pessoa não gira a vista. Ângulos fixos por bancada (mínimo do seletor em caracterização, água, compactação e campo; máximo em preparação).
6. Animações de câmera e da porta da estufa mais lentas e suaves.
7. Identificação tátil-visual: plasticidade só por grudar na mão quando úmido. A dilatância foi removida no dia 18 e volta no ensaio 2 (decisão de 19/12/2026, seguindo o vídeo de referência).
8. Ensaio 1 como jogo (versão 2): pegar e soltar, sem telas de etapa.
9. Versão 3 (18/12/2026), depois do retorno do Samuel:
   - vista de frente em perspectiva no lugar da isométrica;
   - bacia circular de alumínio no lugar do saco;
   - bandeja grande sem a balança embaixo (a balança de 20 kg é separada);
   - torrões dentro da bandeja (um passava da borda);
   - dessecador saiu da frente da estufa e foi para o lado dela;
   - repartidor no chão, depois do fim da bancada, liberando espaço;
   - controles de clicar para pegar e clicar para usar, com anel no alvo e ficha do objeto.
10. Versão 4 (18/12/2026): andar pela bancada e girar a câmera com o mouse foram descartados (mais bugs, modelar o resto da sala, e controle difícil para professores). No lugar, postos fixos, a cabeça seguindo a mão de leve, a mão como cursor e só três ações. Referências de jogos: The Room, Cooking Simulator, PowerWash Simulator, PC Building Simulator; de estilo, Firewatch, The Witness, Unpacking, Townscaper.
11. Versão 5 (18/12/2026): mão nova com luva e braço de jaleco, pegada própria de cada peça, colisão da mão e do objeto levado, dessecador com tampa, sem fumaça. Correções: a peça sumia ao passar sobre a balança ou a estufa (pairava na origem do grupo) e apertar no alto do cabo da mão de gral tirava ela do almofariz.
12. A umidade em estufa ficou dentro do ensaio 1. O ensaio 3 passa a ser Umidade por métodos rápidos: speedy (DNER-ME 052), frigideira e micro-ondas, comparados com a estufa.

13. Versão 6 (18/12/2026), a partir do zip `laboratorio-3d-fps` que o Samuel mandou (primeira pessoa, em módulos):
   - tela cheia ao entrar; a roda não rola mais a página;
   - caderno recolhido no canto com a tecla C, sem soltar a câmera;
   - a concha volta para a mão depois de usada;
   - estufa vista de frente para escolher a prateleira com o cursor;
   - botão direito olha de perto; Q devolve;
   - atalhos 1 a 4 de troca de trecho removidos;
   - relógio da parede trocado pelo relógio do canto, com tempo acelerado e saltos;
   - dessecador só com a animação de pôr e tirar;
   - modelos novos de concha (como a foto de referência), cápsula, balanças (como as fotos), almofariz e mãos de gral (borracha preta);
   - sala com forro, luminárias, bancada de granito, piso de cimento queimado, paredes bege e janelas basculantes;
   - texturas e materiais PBR em tudo.
14. Versão 6.1 (18/12/2026), depois do retorno do Samuel: a sala estava branca demais e pesada. Cores como no esquema que ele mandou (paredes bege, piso cinza claro liso, bancada com contraste), aço cinza liso, quase sem texturas, sem reflexos e sem luzes extras, resolução limitada; peneiras de volta ao modelo anterior; almofariz todo branco; caderno em miniatura; relógio com botão que abre a janela de escolher o tempo; aviso de clique arrumado em lista.

15. Versão 6.2 (18/12/2026, feita fora desta conversa): tela Ensaiar nova com o laboratório montável (`lab3d.js`, `EduLab3D.mount`), mesmos materiais do ensaio 1 na vista geral, menu no canto com a tecla M e a coluna da esquerda com nome, relógio, objeto na mão e visor.
16. Versão 7 (19/12/2026), refinos para deixar o ensaio 1 final e servir de base para os outros:
   - tela Ensaiar: título numa linha, faixa do solo mais baixa e etiquetas das bancadas menores;
   - aterro do campo fora do grupo da instrumentação (sumia no detalhe do frasco de areia);
   - rótulo da mira discreto, com atraso, e escondido durante as ações;
   - Esc abre o menu no meio da tela (a tecla M saiu), com a dica, o passo a passo e os avisos;
   - o mouse não se solta mais no menu, no relógio nem nas vistas de perto: cursor desenhado no lugar, para o aviso de tela cheia aparecer menos;
   - estufa com botões − e + e temperatura simulada; cápsula vai sozinha para a vaga livre;
   - botão direito chega perto e deixa usar o objeto (tecla TARA nas balanças); roda sem zoom;
   - balanças pesam o recipiente junto, e a tara desconta;
   - fundo de peneira aberto em cima (a borda era um disco fechado); bacia sem o cartão da amostra.

17. Versão 7.1 (19/12/2026), depois do retorno do Samuel: passo a passo fora do menu, compacto no canto direito (o caderno toma o lugar quando aberto); menu reorganizado só com controles e ações; estufa sem espera para aquecer; tara removida; almofariz sem o bico solto e sombras sem listras; saco plástico amarrado com etiqueta em cada bandeja de destino, como os do laboratório.

18. Versão 7.2 (19/12/2026), etapas 1 e 2 do plano técnico do Samuel (`analise_e_plano_tecnico_edusolos.md`):
   - correções: saco da prateleira (etiqueta por fora, plástico de uma face, centralizado), seletor `[data-lab="labels"]` no CSS, proteção contra divisão por zero em `wCap`, rótulo de soltar no ponto do cursor nas vistas de perto, `buildEnv` removido, cópias da textura do solo (`soilClones`) atualizadas em `setSoil`;
   - `destroy()` no ensaio 1 (laço, ouvintes guardados em `offs`, `ResizeObserver`, `fps.destroy`, interface e carregamento, `dispose` da cena) e o ouvinte de `reduce` tirado no `destroy()` do `lab3d.js`;
   - peneira com clique curto para pegar e solo devolvido da peneira; guardar não apaga solo por peneirar;
   - porcentagem retida no caderno e aviso de massa insuficiente;
   - até 3 cápsulas na mão;
   - trechos da bancada no toque.
   - A tecla M continua fora (o menu é o Esc). O `three.min.js` do CDN fica no artefato; no projeto local, use o arquivo do zip.

19. Versão 8 (19/12/2026), etapas 3 e 4 do plano técnico do Samuel:
   - a faixa de escolha de solo saiu da tela Ensaiar, aqui e na prancha do Claude Design; no lugar, o título "Faça os ensaios no laboratório", a linha "Cinco salas e 16 ensaios…" e três passos (entre numa sala, escolha o ensaio, leve o resultado), porque cada ensaio já traz a amostra certa;
   - ensaio 3 como Umidade por métodos rápidos, com speedy, álcool e frigideira (o Samuel confirmou os três; micro-ondas não entra), e o speedy modelado pela foto dele;
   - limites de liquidez e de plasticidade num ensaio só, 16 ensaios no total;
   - o código separado em `engine/` e `ensaios/`, com registro, solo por ensaio, pegada declarada no item e lupa pelas estações com `readout`.

20. Versão 8.1 (19/12/2026), modelos refeitos pelas fotos de referência do Samuel, sem marcas nem logotipos:
   - massa específica: bomba de vácuo com motor creme de aletas, cabeçote cinza, dois manômetros num coletor e frasco de segurança; mangueira de látex âmbar num arco alto que se divide em Y para dois balões de 500 ml de fundo chato (suspensão marrom, etiqueta "500 ml", rolha), sobre um pano marrom; um terceiro balão com funil branco, a pisseta e o termômetro;
   - pisseta: frasco branco leitoso, tampa azul de rosca com estrias, bico azul curvo e "ÁGUA DESTILADA" impresso dos dois lados (também no ensaio 2);
   - speedy: o estojo azul da foto, dois cilindros juntos em pé, placa de cima com três furos em cada ponta e a ponta direita dobrada para baixo, tampa cinza com parafuso de rosca em T no cilindro da esquerda e manômetro de mostrador para cima no da direita;
   - Casagrande: medidas reais (25 × 15 × 14 cm) ampliadas 1,7 vez; base preta, corpo preto com a frente chanfrada, suporte de latão com dois parafusos de fixação e o manípulo de regulagem, contador atrás, concha presa ao eixo do suporte (sobe 1 cm e cai) e a manivela na frente do corpo, com o braço longe de qualquer peça ao girar (antes ela entrava na caixa do contador);
   - Proctor no chão: bandeja grande com alças e o solo úmido num canto, molde de 10 cm por 12,73 cm na base quadrada com dois tirantes e porcas borboleta, colarinho de 5 cm e o soquete com tubo-guia, haste e bola (a haste sobe os 30,5 cm da altura de queda); proveta, balança e cápsulas continuam na bancada.

21. Versão 9 (19/12/2026):
   - soquete do Proctor: sobe e cai inteiro (tubo-guia, haste e bola num pivô só), como o Samuel pediu;
   - ensaio 2 jogável (identificação tátil-visual), pelo documento do Samuel `ensaio_02_analise_tatil_visual.md` e pelo vídeo da UFOP que ele resume: três amostras cegas A, B e C (arenoso, siltoso e argiloso, sorteados a cada início), os sete testes do vídeo (cor e cheiro; tato a seco, com som de atrito; sujar as mãos; bolinha na água; resistência a seco; sedimentação na proveta; dilatância) em qualquer ordem, com o passo a passo sugerindo a do vídeo, e a classificação no caderno. O caderno só anota o que se observa, nunca o nome do solo;
   - decisões do ensaio 2: no teste de sujar as mãos a mão é molhada antes de receber o solo; na dilatância o solo vai na mão seca e a pisseta forma a pasta (é assim que a simulação sabe qual teste está sendo feito). Entre uma amostra e outra a mão é lavada com o sabão. A concha só despeja a amostra na cápsula e na proveta da mesma letra. A resposta exige três solos diferentes, e o resumo avisa quando uma amostra foi classificada com menos de quatro testes;
   - tempos simulados (no relógio, que corre junto com o tempo real): bolinha de silte desmancha em uns 8 s; a de argila fica inteira; areia na proveta clareia em uns 3 s, silte em uns 8 min, argila continua turva por horas (constante de 2,5 h). Valores de exemplo, para conferir;
   - a maquete do ensaio 2 na sala mostra as três amostras, os torrões, as três provetas (a de argila turva), a cápsula com a bolinha e a pisseta;
   - sons em `engine/sound.js`, nos dois ensaios: ao pegar e soltar (pelo material da peça), ao despejar solo e água, ao destorroar, peneirar e esfregar, na porta da estufa, nos botões, nos passos e no caderno; fundo da sala e música ambiente; três chaves no menu (Sons dos materiais, Som da sala, Música).
22. Versão 10 (19/12/2026), ensaio 2 refeito pelo desenho do Samuel (entrevista das 17h38 e respostas das 17h42):
   - a mão saiu toda. No lugar dela, uma placa de cerâmica branca, a pia para lavar a placa e um pano;
   - amostras nas bacias redondas do ensaio 1, com o solo todo dentro e torrões que se escolhem pelo contorno verde que acende em volta do próprio torrão (antes era um anel em cima);
   - cor e aspecto: clicar na bacia abre a vista de perto e os grãos se espalham na superfície;
   - tato a seco: a concha leva solo seco à placa e ele se espalha (som de atrito); cheiro saiu, a pedido do Samuel;
   - plasticidade e lavagem: a pisseta molha a placa, a concha espalha o solo na placa molhada, e a placa vai à pia. Areia e silte saem com a água; a argila deixa resíduo, que só sai com o pano;
   - resistência a seco: segurar o clique no torrão traz o torrão ao meio da tela e aperta; ele quebra na força do solo (silte vira pó a 30 %, argila quebra em pedaços perto de 90 %); a areia não tem torrão, e procurar um conta como o teste;
   - dilatância: solo seco na placa e a pisseta joga água em cima; não há clique a fazer, só observar uns 6 s (a água entra, aflora ou fica, com partes turvas);
   - a bolinha na água das cápsulas saiu (o Samuel não via o intuito);
   - provetas: já com 200 mL de água (escolha minha, para conferir); a concha despeja o solo com a mesma animação do ensaio 1; pegar a proveta e segurar o clique tampa, leva para cima e para baixo e vira; soltar antes de 1,2 s avisa que agitou pouco; devolver ao suporte começa a decantação;
   - ordem livre com guia: o passo a passo diz como fazer cada teste, e a dica muda pelo que está na mão;
   - ensaio 1: o tempo agora corre sozinho, uma hora simulada por hora real, parado com o menu, o relógio ou o resumo abertos (pedido das 17h45);
   - despejar e pegar solo com a concha e o jato da pisseta viraram funções do motor (`pourTo`, `scoopFrom`, `squirt`), as mesmas nos dois ensaios.
23. Versão 10.1 (19/12/2026), pedido do Samuel das 15h21:
   - torrão: o clique leva o torrão à mão; segurar o clique com ele na mão aperta. Na mira, o torrão inteiro fica verde (o contorno saiu). Nada fica escrito por cima dele enquanto aperta (saiu o "% da força"); soltar antes avisa que ainda está inteiro. Q ou a bacia devolvem;
   - grãos: o clique na bacia pega um punhado; segurar o clique abre a vista ampliada (`lupa.js`), com os grãos entre o dedo e o polegar e o atrito diferente em cada solo. Abrir a vista anota a cor e o aspecto; esfregar uns 2 s anota o tato. A vista de perto com grãos espalhados saiu;
   - placa: não vai à mão na vista de perto; depois da pia volta para o lugar dela na bancada; o pano é que se pega e se passa na placa (antes era a placa levada ao pano);
   - pisseta na mão inclinada para frente, com o bico apontando para onde se olha;
   - proveta agitada girando para a esquerda até ficar de ponta-cabeça, em torno do meio dela (antes virava para o corpo);
   - correção (15h34): a regra `.stage.lab3d canvas` do `lab3d.css` esticava o canvas da vista ampliada e ele aparecia achatado; o `hud.css` agora devolve o tamanho dele. O punhado na mão ficou menor e mais à direita;
   - correção (15h37): não se solta mais peça atrás do suporte das provetas nem dentro da pia (`DROPS` em cinco faixas), porque a tábua e a cuba tapavam a peça e ela não dava mais para pegar;
   - pedido das 15h38: o punhado também vai à placa (limpa ou molhada), como a concha, e a mão fica vazia; na proveta continua só a concha;
   - plasticidade e dilatância viraram um teste só: solo seco e depois água, ou água e depois solo, levam à mesma observação; a lavagem na pia completa a anotação (a argila fica grudada e pede o pano). São cinco testes.
24. Versão 10.5 (19/12/2026), revisão do próprio Samuel (zip das 16h09), que substituiu os arquivos:
   - `engine/sound.js` refeito: sons por material (alumínio, alumínio fino, cerâmica, vidro, plástico, saco, pano, torrão, madeira, pele, granito), impacto na bancada ao pousar, solo com grãos por tipo de solo, água em camadas (jato, torneira, agitar), atrito contínuo, quebra de torrão, passos alternados, eco curto de sala e música com dois climas: `home` (tela inicial do laboratório, com `enterHome`, `leaveHome` e `nav`) e `lab` (dentro do ensaio);
   - `lab3d.js` e `lab3d.css`: botão de som na tela inicial do laboratório, com painel de Música, Ambiente e Efeitos; sons ao navegar entre zonas e ensaios;
   - `engine/hud.js` e `hud.css`: menu escuro com duas abas (Opções e Controles), textos mais curtos (Etapas, Dicas, Reiniciar, Sair), linhas do relógio com classe própria (aviso da estufa fora de 105–110 °C);
   - ensaio 1: painel da estufa em LED verde sem tom-mapeamento, avisos da estufa mais curtos, aviso no relógio quando a estufa está fora da faixa, som de vidro e cápsulas no dessecador, som de solo só quando há solo, foco da estufa com a temperatura;
   - ensaio 2: renderOrder da água, da turbidez e do vidro das provetas; agitar a proveta já anota "em suspensão turva" no caderno; procurar torrão vale em qualquer bacia, sem entregar qual é a areia (nas bacias com torrão, um aviso manda clicar num deles); concluir com amostra de menos de 3 testes pede um segundo clique; som de clique ao tranco da areia na vista ampliada; soltar o clique fora do canvas também conta (`pointerup` no documento); o rótulo de soltar segue o cursor na vista de perto;
   - duas correções minhas sobre a revisão: o som de plástico (`MAT.plast`) não confere se o áudio existe e quebrava ao pegar a pisseta sem áudio (no teste); e o aviso de poucos testes (`warnLow`) não voltava depois do Refazer.
25. Versão 10.6 (19/12/2026), pedidos do Samuel das 18h22 e 18h23:
   - piso de cerâmica em placas de 60 cm com rejunte (`tex.piso` e `M.piso` em `engine/mats.js`), o mesmo na vista geral do laboratório (`world.js`) e nas salas dos ensaios (`room` em `engine/models.js`, repetição a cada 120 cm). A textura de cimento queimado (`tex.concrete`) continua no arquivo, mas não é mais usada no piso;
   - bancada da Caracterização na ordem 4 massa específica, 5 limites, 6 peneiramento, 7 sedimentação: em `world.js`, os grupos `lim`, `pen` e `sed` são deslocados (−132, +148 e +135 cm) com as âncoras dos rótulos, e o caderno da bancada foi para x 196; em `lab3d.js`, a lista `TESTS` (numeração, anterior e próximo) e o texto para leitores de tela seguem a nova ordem; `testes/preview.js` aponta as vistas `lim` para o novo lugar.

26. Versão 11 (19/12/2026), pedido do Samuel das 18h45: ensaio 3 jogável.
   - álcool num pote, mexido com a espátula até secar, repetindo o álcool até secar (2 a 3 vezes); frigideira no fogo, mexida com a espátula até secar; fósforo que acende tanto o álcool quanto o fogareiro;
   - normas: speedy e frigideira pela DNIT 456/2025-ME; álcool pela DNER-ME 088/94, cancelada em 10/06/2025 e mantida como base, como o Samuel decidiu;
   - escolhas minhas, para conferir: curva do speedy de exemplo (0,38 kgf/cm² por grama de água); porções da concha de uns 6 g no recipiente do speedy, 25 g no pote e 50 g na frigideira; tara do pote 62,37 g, do recipiente 14,62 g e da frigideira com espátula 412,6 g; a amostra é a areia argilosa do ensaio 1, com a umidade em estufa dele (22,0 %) como referência; o pote no lugar do prato de porcelana do laboratório (a norma fala em cápsula metálica de fundo perfurado);
   - o speedy aberto mostra a garrafa sem o parafuso em T; a frigideira fica com o cabo de lado na balança, para não tapar o visor; o recipiente vazio volta sozinho ao lugar depois de despejar no speedy.

27. Versão 11.1 (20/12/2026), pedido do Samuel das 16h05, com uma foto de vídeo do speedy:
   - speedy: clique abre a tampa (o tampão rosqueado com filetes, a cúpula e o parafuso em T formam `SK.cap` no `kit.speedy`; desenrosca três voltas e vai para a bancada à esquerda); o recipiente pesado despeja pela boca da garrafa (aro de aço e fundo escuro); clique no estojo leva as três esferas e a cápsula de carbureto; clique fecha (enrosca); clique de novo leva o speedy para a frente da câmera e sacode para cima e para baixo por 3,2 s, com o ponteiro subindo; ele volta à bancada e a vista desce 2,8 s sobre o manômetro (`cb.onFocus`). Depois da leitura, clique abre e limpa. Estados: fechado, aberto, amostra, carregado, pronto, agitando, lido. Saiu o segurar o clique para agitar;
   - uma espátula só (`esp`, 38,4 g), que funciona como a mão de gral: vai para dentro do pote ou da frigideira e fica lá (filha do grupo do recipiente, vai junto se ele for pego); segurar o clique nela ou no recipiente mexe em círculos; clique curto pega de volta. Não sai do pote enquanto o álcool queima. A pesagem conta a espátula quando ela está dentro; a pesagem seca precisa estar como a tara (com ou sem espátula), senão o aviso pede para pesar de novo. A frigideira sozinha tem 374,2 g; a tara da norma é com a espátula (412,6 g), e sem ela fica um aviso no resumo;
   - o pote do álcool começa no suporte (`home: 'supA'`; Q devolve ao suporte);
   - frasco de álcool com a escrita no próprio frasco (`kit.wrapLabel`, como a pisseta) e tampa de rosca: vai para o lado do pote, desenrosca, a tampa vai para a bancada, o frasco inclina e despeja um filete, volta e tampa;
   - fósforo: caixa com capa, lixas nos lados e gaveta com palitos; ao usar, a caixa vai para perto do alvo, a gaveta abre, um palito sai, a gaveta fecha, o palito risca na lixa e acende, a chama vai até o álcool ou o fogareiro, acende e o palito é apagado sacudindo.

28. Versão 12 (20/12/2026), pedido do Samuel das 16h48, com fotos do dispersor e do agitador de peneiras:
   - anotações saíram dos cadernos de todos os ensaios (só o 2 e o 3 tinham a lista);
   - sala comum, em teste no ensaio 1 (`engine/labroom.js`): o laboratório inteiro em volta do balcão, com as outras bancadas paradas e sem interação. O balcão de 450 cm do ensaio 1 é maior que a bancada de preparação do laboratório (300 cm, que termina na porta), então a sala ganhou 300 cm para a frente (parede da frente em y = 940 do laboratório) e a porta fica na parede do fundo à direita do repartidor. Os limites de andar do ensaio 1 continuam os de antes (a sala não tem colisão com as outras bancadas);
   - balcão extra na parede da frente, que a vista geral não mostra: a bancada da preparação com a prateleira de frascos, as maquetes da identificação tátil-visual e da umidade, o tanque de lavagem, os blocos de solo indeformado e os sacos de amostra;
   - bancada da Caracterização: 420 cm (era 360), a prateleira de frascos virou a prateleira de peneiras (`peneiras()` em `world.js`: grossas e tampa em cima; finas e fundo embaixo; plaquinha com a abertura em cada uma); agitador de peneiras pela foto (base escura, painel claro com dois botões de girar e visores, peneiras de inox, tirantes com manípulos pretos); dispersor ao lado do banho da sedimentação (base branca, haste com pé de borracha, braço, motor branco com as pontas pretas, copo de inox);
   - `index.html` carrega `engine/labroom.js`; `lab3d.js` passa `labOpt` no contexto dos ensaios; `testes/preview.js` ganhou as vistas `pen`, `disp` e `pnr`.

29. Versão 12.1 (20/12/2026), o Samuel pediu para levar os ensaios 2 e 3 para a sala comum: as cenas `tat` e `umi` chamam `EduSolosLabRoom` com `active` igual ao próprio ensaio, o mesmo `c = 860` e a parede da frente em 940; o balcão extra mostra as maquetes dos outros dois ensaios da preparação. Os índices passam `o.B` e `o.labOpt` às cenas. Sem o laboratório (página sem `lab3d.js`), cada ensaio volta à sala própria de antes.

30. Versão 12.2 (20/12/2026), pedido do Samuel das 17h09 (laboratório completo, por partes; esta é a primeira):
   - andar livre: os limites de andar passam a ser os da sala inteira (`LR.bounds`) e `engine/fps-controller.js` aceita `opt.blocked(x, y)`, que testa a grade de ocupação da sala (`LR.walk`, células de 10 cm, raio da pessoa 18 cm). A grade é marcada pelas peças das outras bancadas e dos móveis que descem abaixo de 1 m e têm mais de 8 cm de altura, e pelo balcão do próprio ensaio (`LR.walk.mark`; no ensaio 1, também o repartidor no chão). Cada eixo anda sozinho, para deslizar rente à bancada;
   - tanque de lavagem de alvenaria refeito como o Samuel descreveu: quadrado de meia parede (96 × 96 cm, 82 cm de altura, paredes de 10 cm) subindo do chão, oco no meio, todo de azulejo (`tex.azulejo` e `M.azulejo` em `engine/mats.js`), com ralo, borda de granito, torneira na parede, mangueira enrolada e balde;
   - balcão de amostras indeformadas na parede da direita do laboratório (atrás de quem está no balcão do ensaio), pelas fotos: tampo de granito sobre base de alvenaria com azulejo e prateleira de baixo; em cima, seis bandejas com blocos de solo (laterítico vermelho, amarelado, um parafinado e um com filme plástico) e torrões soltos; embaixo, peneiras, discos de madeira, balde e caixas;
   - `testes/fps_test.js` confere que os postos estão livres, que a pessoa anda para trás até o meio da sala e para na frente do tampo, e grava a planta da grade em `testes/r/f_mapa.png`.

31. Versão 12.3 (20/12/2026), segunda parte do pedido das 17h09: o lado de fora.
   - `engine/models.js`: `room(parent, R, { noWalls: true })` não faz as paredes nem o rodapé (quem chama faz). Sem a opção, nada muda.
   - `engine/labroom.js`, paredes: cada parede é feita em pedaços em volta dos vãos (`pieces`), com material por face (pintura por dentro, fachada creme por fora). Vão da porta de 140 × 215 cm na parede do fundo (x 570 a 710 do ensaio), quatro vãos de janela de 120 × 80 cm na parede da direita (y 20, 440, 640 e 800, de 140 a 220 cm de altura). Barra escura de 60 cm na fachada, laje e platibanda em cima, soleira de granito.
   - Janelas basculantes de verdade: marco de alumínio, montante no meio e lâminas de vidro claro inclinadas (transparentes); vê-se o pátio de dentro. O plano de céu pintado saiu.
   - Porta de duas folhas de madeira com visor de vidro, chapa de chute e puxadores, que abrem para fora sozinhas quando a pessoa chega a menos de 1,6 m do vão e fecham quando ela se afasta. As folhas ficam fora da malha juntada. `LR.update(dt, x, y)` é chamado a cada quadro pelos três índices; enquanto a porta não abriu 80 %, o vão é bloqueado em `blocked`.
   - Pátio (coordenadas do ensaio x de −330 a 1250, y de −640 a 1126), cercado por grade de barras verticais a cada 15 cm, três travessas e montantes a cada 2,5 m, toda em geometria (sem textura com furos). A grade de ocupação passou a cobrir o pátio; as paredes, a grade e as peças de fora (troncos, arbustos, condensadoras, pés do tripé) ficam marcadas. `LR.bounds` agora é o pátio.
   - Lá fora: calçada de concreto de 1 m em volta do prédio, gramado (textura de grama com manchas secas), terreno de terra batida com o tripé do SPT do laboratório montado (só o que fica acima do chão; o corte do terreno da vista geral fica de fora), caminho de placas da porta até ele, quatro árvores (tronco que afina, galhos, copa de bolos de folha), arbustos ao pé da grade e duas condensadoras de ar-condicionado na fachada da direita. O frasco de areia e o equipamento de infiltração não aparecem (estão guardados, como o Samuel pediu).
   - Limite de visão: depois da grade, gramado até 42 m, uma fileira de 80 árvores entre 17 e 28 m, dois blocos de aula ao longe, céu num domo com degradê e nuvens desenhadas (e uma chapada baixa no horizonte de um lado) e névoa da cor do horizonte de 16 a 43 m. `LR.env(scene, cam)` põe o fundo, a névoa e o alcance da câmera em 70 m; as cenas chamam logo depois de criar a sala.
   - Materiais de fora num cache por cor (`lamC`), para a junção dar uma malha por cor.
   - Testes: o rasterizador dos testes passou a desenhar faces `BackSide` (o domo do céu). `fps_test.js` sai pela porta, anda até a grade e confere que a porta fecha e bloqueia o vão; vistas novas `fora-fachada`, `fora-spt`, `fora-arvore`, `fora-grade`, `fora-lateral`, `janela-dentro`, `porta-aberta` e `ceu`.

32. Versão 12.4 (20/12/2026), terceira parte do pedido das 17h09: luzes, sombras e texturas.
   - `LR.env(scene, cam)` também acerta as luzes. A luz direcional de `P.lights` (a dos ensaios) vira a das luminárias: quase a prumo, centrada na sala, com a sombra cobrindo a sala inteira (mapa de 2048) e o plano perto da câmera de sombra logo abaixo do forro, para o forro, as luminárias e a laje não taparem essa luz. Entra um sol da tarde (segunda direcional, de 35° de altura, vindo da direita e um pouco do fundo) com sombra no pátio inteiro (mapa de 2048, caixa de 25 m): a laje faz sombra nele, então dentro da sala o sol só entra pelas janelas e pela porta aberta, e desenha manchas no chão. A luz hemisférica fica um pouco mais quente.
   - Na sala comum, tudo o que é opaco faz sombra (paredes, laje, bancadas, móveis, árvores, grade, tripé, folhas da porta); vidro, céu e grama não. As cenas só tiram a sombra da casca quando não há sala comum (`if (!LR) room.traverse(...)`).
   - Texturas (`engine/mats.js`): `tex.piso` com 4 × 4 placas de 60 cm por repetição, cada uma de um tom (umas mais quentes, outras mais frias) e manchas leves de porcelanato (a sala e a vista geral repetem a cada 2,40 m); `tex.parede`, pintura com manchas largas e fracas de rolo, em `M.wall` e `M.wallSide`; `tex.reboco`, grão mais grosso, na fachada e na barra. As paredes da sala comum têm coordenadas de textura em metros (repetem a cada 2 m, sem esticar).
   - Duas árvores do pátio saíram de perto da parede da esquerda (a copa passava pela parede).
   - Correr (pedido do Samuel, 20/12, 17h39): `engine/fps-controller.js` anda 1,9 vez mais rápido com Shift ou espaço seguros (`opt.run`), e o balanço da câmera acelera junto. O espaço deixou de acelerar o relógio: o tempo corre só segurando T. A lista de teclas do menu e o aviso de entrada do ensaio 1 mostram "Shift / espaço: Correr".
   - Testes: `fps_test.js` confere que com Shift e com espaço a pessoa anda quase o dobro no mesmo tempo. O rasterizador de `fps_test.js` desenha sombras com `SOMBRA=1` (um mapa de profundidade por luz que faz sombra, com o desvio pela normal como no three) e `SOFORA=1` tira só as vistas da sala comum e de fora.

33. Versão 12.5 (20/12/2026), quarta parte do pedido das 17h09: móveis das fotos.
   - Na sala (`engine/labroom.js`, grupo `mob`, coordenadas do ensaio): dois aparelhos de ar-condicionado split na parede da direita, entre as janelas (y 250 e 563, na altura das condensadoras de fora); quadro branco na parede da esquerda, perto do canto do fundo, com a lista dos ensaios da semana e a fórmula da umidade; mural de cortiça com avisos e relógio na parede da frente (x 638 a 752); estante de aço azul encostada na parede da frente (x 496 a 620), com caixas amarela e marrom, béqueres, provetas, peneiras, estojos de madeira, frascos âmbar e caixas de papelão; duas lixeiras; extintor com placa ao lado da porta; dois jalecos pendurados no fundo, perto do canto da direita; três banquetas do lado da ilha do meio.
   - Lá fora (grupo `obra`): betoneira laranja e carrinho de mão verde perto da porta, três tambores azuis na fachada da direita.
   - Refino: os pilares das bancadas (as do laboratório em `world.js` e a do ensaio em `P.bench`) e o azulejo do tanque e do balcão de indeformadas passam a ter azulejo de 15 cm em tamanho real (coordenadas de textura em cm), como nas fotos. Vale também para a vista geral.
   - Tudo o que fica no chão entra na grade de ocupação. `fps_test.js` ganhou as vistas `moveis-frente`, `quadro`, `split`, `banquetas`, `obra` e `porta-dentro`.
   - `lab3d.js`: a tecla O liga e desliga todas as sombras (laboratório e ensaios, `setShadows`), e a página aberta com `?sombras=0` começa sem elas, para medir o custo delas.
   - `TESTES-E-VISTORIAS.md` (novo, na pasta do protótipo): o roteiro do que conferir num navegador de verdade, porque os testes daqui não abrem o jogo num navegador (sem placa de vídeo, sem névoa, sem som, sem ponteiro de mouse de verdade).

34. Versão 13 (21/12/2026): o Samuel mandou o projeto inteiro atualizado por ele (52 arquivos) e o manual de criação de ensaios. A versão 12.5 ficou guardada em `versoes/laboratorio-v12.5` na pasta do projeto.
   - O que entrou: a pasta `models/` com o catálogo e os modelos separados do `world.js` e do `labroom.js` (o `labroom.js` passou a usar `models/labroom/*`), `studio.html`, `engine/poses.js`, mapa de ambiente procedural (`MT.labEnv`/`MT.lastEnv`) e ACES Filmic no ensaio (`interaction.setRender`), `arcGlide`, `camZoom`, `pourStream`, `hideStream` e `vaporPlume` em `anim-engine.js`, `pickWithInner` e `freeSpotNear` em `interaction.js`, e no ensaio 2 os torrões num pote à frente de cada bacia (clicar no pote pega o primeiro torrão inteiro; na areia, o clique no pote registra grãos soltos; o gesto de procurar torrão na bacia saiu).
   - Testes: `fps_test.js`, `tat_test.js` e `umi_test.js` carregam os scripts na ordem do `index.html` (antes a lista era fixa e não tinha `models/` nem `poses.js`). O `tat_test.js` mira no torrão pela posição dele no pote, clica no pote da areia em vez de procurar na bacia e espera o torrão anterior voltar ao pote antes de pegar outro. Ganchos: `_t.target()` no ensaio 2 (o alvo da mira). Os três passam.
   - Pontos em que o manual e o código diferiam (o Samuel pediu para acertar o manual pelo código; feito em 21/12, o original ficou em `versoes/GUIA-CRIACAO-ENSAIOS-original.md`):
     - o manual configura o `EduSolosFps` com `walk`, `eyeH` e `stepSnd`; o código passa `bounds` e `blocked` (a grade de `LR.walk`), e os passos tocam no laço do ensaio;
     - o manual pede sombras de 1024; a sala comum usa 2048 nas duas luzes (luminárias e sol, desde a 12.4), e `P.lights` usa 1024;
     - o manual diz que `zone` tira a bancada estática para o ensaio montar a interativa no mesmo lugar; no código, `zone` é a zona levada inteira para o balcão extra da parede da frente, sem o aparelho de `active` (que o manual não cita), e o balcão dos ensaios de preparação fica em x 0 a 450 (ensaio 1) ou 0 a 330, e não em x 230 a 530, onde a tabela do manual põe a zona `prep`;
     - o manual dá o exemplo `models/ensaios-car.js`, que ainda não existe (os modelos da caracterização estão em `models/world/caracterizacao.js`);
     - também foram acertados no manual: postos sem teclas (1 a 4 somam tempo), `EduSolosPoses.get` devolvendo `[offset, rot]` pelo `kind`, o botão Copiar JS do estúdio, os nomes das funções de `rules.js` (`holdKind`, `timeSugs`, `advance`, `hintText` etc.), o toast de alerta sem tipo (passar `'warn'` não deixa amarelo), o caderno com `html` e `result`, a lista real de sons (não existe `SND.play`), a ordem dos scripts, o contexto do catálogo no estúdio, o `camZoom` (fecha 10° do FOV de 58°), os materiais que faltavam na tabela, a pegada da ilha (`x 470..560`), o pátio (só o SPT) e o que a sala comum monta sozinha (`env`, `update`, `walk.mark`, balcão extra em `x = -80`, `y 240..540`).
   - Corrida de quem pega dois torrões seguidos no ensaio 2: o torrão que volta ao pote leva 0,32 s, e quem pega outro antes disso fica com a mão marcando "torrão" sem torrão nenhum (o fim da volta esconde o item, que é um só para todos os torrões). Não corrigido; anotado aqui.

35. Versão 14 (21/12/2026), pedido do Samuel das 01h51 e 01h52: o ensaio de granulometria nos moldes dos três primeiros, com o guia e os modelos compartilhados, pela norma que ele mandou (NBR 7181:2025; a DNIT 459/2025-ME de apoio).
   - Só por peneiramento (4.2.4 da norma): a sedimentação é o ensaio 7. No laboratório o ensaio é o 6, Peneiramento (a ordem de `TESTS` em `lab3d.js`), por isso o título "Ensaio 6".
   - Na bancada de caracterização de verdade: a sala comum ganhou `frame: 'lab'`, `hide` e `zone: false` (veja a linha do `labroom.js`); a bancada fica parada com a massa específica, os limites e a sedimentação, e o agitador e a prateleira das peneiras passam a ser do ensaio. A zona de preparação entra parada no lugar dela, e o balcão extra fica vazio. Os ensaios 1 a 3 continuam como antes (os testes deles passam).
   - Modelos novos em `models/granulometria.js` e, em `models/recipientes.js`, o almofariz, a mão de gral e a cápsula com os perfis do ensaio 1 (o ensaio 1 ainda usa os dele). Poses `tampa` e `capgrande` em `engine/poses.js`; sons dos mesmos tipos em `engine/sound.js`; a curva completa da areia argilosa em `engine/soil.js` (`curva`, valores de exemplo coerentes com os passantes que já havia); o quadro branco tem o roteiro do ensaio 6; estilos `.pen-t` e `.pen-curva` em `engine/hud.css`; `models/granulometria.js` no `index.html` e no `studio.html`.
   - Escolhas que valem conferir: agitação de 10 min por jogo (a norma não fixa); amostra de 1.000 g ± 20 g; 10 % do fino em torrões antes do almofariz; balança de 5 kg (0,5 g) para Mt, Mg e o grosso, pela tabela 1 com grãos de 5 a 25 mm; 0,2 % dos grãos quase do tamanho da malha ficam presos em cada peneira; constância de massa ao fim de 12 h na estufa.
   - Conteúdo que não mexi (para o Samuel decidir): o agitador parado do `world.js` (`models/world/caracterizacao.js`, `ES.pen`) tem oito peças no jogo (fundo, seis peneiras e tampa), mais que as seis da norma, e uma peneira de 0,30 mm, que é da série da DNIT 459 e não da NBR 7181 (0,25 mm); a prateleira segue a NBR. No quadro branco, o ensaio 3 cita a DNER-ME 052 para o speedy (o ensaio usa a DNIT 456/2025-ME) e "3 queimas" para o álcool (o ensaio aceita de 2 a 3).

36. Versão 15 (22/12/2026), auditoria completa de usabilidade, modelos 3D, exterior e correções de playtest:
   - **Arquitetura e motor:** extração de `engine/assay-runner.js` e `engine/coffee.js`; unificação da textura de aço inox (`M.steel`), solo granular orgânico com rugosidade dinâmica (`soilTex` + `soilBump`) e colisão unificada entre holograma e pouso real (`resolveOnSurface` com margem 0,4 cm e folga 0,35/0,55 cm, além de `extraObstacles`);
   - **HUD e controles:** janela inicial exclusiva de controles ao entrar; dicas e avisos compactos logo abaixo do painel `ETAPAS` (sem janelas brancas no centro da tela); hologramas restritos a encaixes reais (`isSnapTarget`); orientação do item ao pousar acompanhando o jogador (`dropYawFor`);
   - **Ensaio 1 (Amostragem):** abertura da estufa em 1ª pessoa sem zoom forçado; enchimento progressivo ao despejar; remoção da espera de secagem ao ar para quartear/peneirar; fundo inicia fora da balança (`[426, 62, Z]`); peneiramento na mão com conjunto `fundo + peneira + tampa` (movimento circular) e separação limpa da tampa (com `home0` em `H0`) e da peneira após pousar; estabilização de 0,85 s na balança; café reposicionado na Zona A livre;
   - **Ensaio 2 (Tátil-visual):** solo orgânico irregular na placa cerâmica, pia maior embutida com torneira/cuba detalhadas e correção do soft-lock durante animações;
   - **Ensaio 3 (Umidade rápida):** solo granular realista nos recipientes, agitação do Speedy na mão acompanhando a câmera, ampola animada idêntica ao modelo de borossilicato com CaC₂, animações melhoradas de esferas/espátula, estabilização de 0,85 s nas balanças (`bal` e `balG`), e proteção dupla contra softlock na área de pouso da tampa do Speedy (`CAPOFF` em `extraObstacles` + afastamento automático ao abrir);
   - **Exterior e cenário do Cariri (`models/labroom/externo.js` e `patio.js`):** grama baixa realista sem cones, banco do lago girado para a vista, muro perimetral completo com portão ao norte, substituição das árvores distantes por 48 modelos detalhados do Cariri (incluindo `palmeiraCarnauba`), estacionamento ampliado com 6 veículos em escala real (`sedan`, `hatch`, `pickup`), equipamentos externos dessaturados e areia do SPT suavizada;
   - **Documentação:** `IDEIAS.md` removido; `GUIA-CRIACAO-ENSAIOS.md` e `DOCUMENTACAO.md` atualizados.

37. Versão 16 (23/12/2026), paridade dos ensaios 1 a 4:
   - **Gestos:** despejar, esguichar e pôr álcool saem da mão do jogador, como a concha (`an.yawTo`, `an.carry`). A espátula fica com o cabo virado para a pessoa e só a ponta gira.
   - **Ensaio 4:** etapas pela seção 5.2 da NBR 17212 (água até 1 cm abaixo do gargalo, depois até 1 cm abaixo do traço, repouso, menisco); conta-gotas manual (segurar e soltar no traço); o papel saiu e a secagem é automática; Ms corrigida pela umidade higroscópica (5.2.4); cada amostra usa as peças do mesmo número; a cápsula é a do ensaio 1 e as duas vão juntas na mão; dica e seta fazem cada etapa nas duas amostras. O repouso de 30 min é escolha do jogo: a norma não fixa o tempo.
   - **Modelos:** cápsula com o número para a frente, copo com duas chicanas longas e duas curtas (Fig. 3), dispersor com cabeçote e motor numa coluna (Fig. 1), hélice de três pás (Fig. 2), líquido que acompanha o vidro e menisco com a base no traço.
   - **Mão:** do balcão, a cápsula nova entra na frente; de volta da balança, da estufa ou do dessecador, vai para o fim, e a vez é da que falta. X troca.
   - **Ensaio 1:** a porção de massa específica passa na peneira de 2,0 mm. **Ensaio 2:** a proveta só conta depois de decantar. **Ensaio 3:** a frigideira pede ao menos 150 g.
   - **Interface:** menu numa tela só; caderno com rolagem; quadro branco com o roteiro dos quatro ensaios; setas entre bancadas na vista geral.
   - **Desempenho:** o pátio só é desenhado quando a porta ou uma janela está à vista; um ensaio por vez na memória; a sombra das luminárias só é refeita a cada três quadros quando nada se anima; o caderno só é refeito quando muda.
   - **Cor do aço:** o material guardado entre ensaios era convertido de novo a cada sala montada e escurecia até ficar preto.

38. Versão 16.1 (23/12/2026), transições:
   - **Tempo:** saltos de 10 min ou mais escurecem a tela, dizem quanto tempo passou e a hora nova (`hud.timeFade`). De mão vazia, em 8 % dos saltos de 30 min ou mais, a pessoa volta com um café (`coffee.gift`).
   - **Reiniciar e Refazer:** acontecem com a tela coberta (`restart`). **Conclusão:** 2,4 s depois da última ação, com entrada suave.
   - **Menisco:** vista mais afastada, mostrador ampliado ao lado (`hud.setGauge`) e traço que fica verde no ponto certo. **Termômetro:** desce pelo gargalo, a coluna sobe e a leitura acompanha.
   - **Garrafa de café:** o bico faz parte da borda.

39. Versão 17 (23/12/2026), sistemas comuns:
   - `engine/assay-shell.js` e `engine/systems.js` concentram mão, mira, gestos, foco, teclado, balança, conta-gotas, dica e seta. Os quatro `index.js` passaram de 2.890 para cerca de 335 linhas.
   - **Seta-guia fora da tela:** um sinal discreto na borda mostra para que lado virar (`hud.setEdge`).
   - **Guia:** dica e seta saem de `next`, e seguir só a guia leva ao fim nos quatro ensaios. No ensaio 1, uma porção já peneirada pode ir para uma peneira mais fina.
   - **Mostrador:** manômetro do speedy com valor e faixa, porcentagem ao destorroar e ao peneirar, força dos dedos no torrão. **Visor:** o ensaio 3 ganhou a leitura das duas balanças na tela.
   - A peça devolvida volta ao lugar exato dela; só desvia se outra estiver em cima.

40. Versão 18 (23/12/2026), solo simulado e gestos de quantidade:
   - **Placa do ensaio 2 (`engine/soil-plate.js`):** solo e água numa grade de 39 × 39. Cada ponto guarda altura de solo, água nos poros, água livre, turbidez e quanto foi amassado. A água escorre, infiltra na velocidade de cada solo e se conserva. Areia drena e a água limpa sai em volta; silte vira pasta e a água aflora ao sacudir; na argila a água fica por cima, turva, até ser amassada. Fluxo: solo, água com a pisseta, espátula, sacudir a placa, pia. Os parâmetros são de exemplo, para o comportamento, e pedem conferência.
   - **Provetas:** cada tamanho de grão cai com a sua velocidade, então a água clareia de cima para baixo. Olhar a proveta mostra a coluna ampliada.
   - **Ensaio 3:** álcool aos poucos (12 mL cobrem a amostra; acima de 26 mL é demais, e a chama dura conforme o volume). O manômetro é lido pela pessoa, e a umidade sai da leitura dela.
   - **Ensaios 1, 3 e 4:** o solo entra aos poucos na cápsula, no recipiente do speedy e no pote, com a massa na tela.

41. Versão 19 (23/12/2026), revisão pelos prints:
   - **Tela:** durante os gestos e as vistas de trabalho somem etapas, relógio, caderno e seta. O mostrador virou uma linha embaixo e a borda da tela acende em verde ao chegar ao ponto (laranja se passar). No ponto, a barra diz o próximo passo e o botão vira "Continuar".
   - **Encaixes:** o holograma usa a posição final da peça (`fit`) e só aparece quando ela encaixa. O repartidor aceita de volta qualquer bandeja pequena, vazia ou com solo.
   - **Solo:** a concha guarda a massa que sobra. Cápsula, recipiente, pote e frigideira devolvem à bacia o solo ainda não usado. As bacias dos ensaios 3 e 4 são a mesma peça do ensaio 1.
   - **Ensaio 1:** as balanças de 20 kg e de 10 kg mostram o peso com o recipiente (taras de exemplo). O retido aparece como grãos e só sai da peneira quando é devolvido; guardar não descarta mais. O fundo aceita o solo de volta, e as bandejas dos ensaios enchem em partes, também com a concha. Tampa, fundo e balança ganharam folga.
   - **Ensaio 2:** vista da placa mais longe, com pisseta e espátula de lado. Sacudir mostra a placa de frente e diz o que falta. Com proveta decantando, o relógio anda a 10 s por segundo e os saltos de até 12 h são vistos acontecer. A proveta não entra mais no apoio do suporte.
   - **Ensaio 3:** fósforo refeito, entrando de lado. A espátula é exigida antes de acender, a vista abre direto para mexer e a chama dura 0,8 s por mL.

42. Versão 20 (23/12/2026), estufa e peneira:
   - **Estufa:** a porta abre e fecha no clique, e só com ela aberta as cápsulas entram, uma por clique. Seca só fechada. Depois de 6 min de estufa a cápsula queima a mão e sai com o pegador (`SYS.gripper`), que fica em cima da estufa e leva uma por vez. A dica só manda ao dessecador depois de 16 h entre 103 °C e 112 °C.
   - **Seta fora da tela:** a borda daquele lado acende em verde, no lugar do botão com a setinha.
   - **Peneira:** o solo some em ritmo constante e os grãos retidos aparecem por cima. O retido guarda a peneira em que ficou (`ret`): vai para a bacia e aparece lá, para descarte, para o almofariz (`moido`, volta a passar) ou para uma malha mais grossa (`passa`).
   - **Pouco solo** aparece como grãos em qualquer recipiente (`SYS.soilView`).
   - **Punhado:** esfregar, mesmo pouco, já registra o tato.
   - **Frigideira:** mexer ou olhar mostra como está o solo e avisa quando esquenta demais. O cabo da espátula sai para a direita.
43. Versão 21 (23/12/2026), organização:
   - Testes automáticos no projeto, em `testes/`, sem navegador: jogam os quatro ensaios pela dica e com mouse simulado, conferem reinício, sobreposição de peças, a placa simulada e o exemplo do guia.
   - `EduSolosSystems.labScene` e `soilGrains`: o começo comum das quatro cenas. O anel de destaque, que ninguém usava, saiu.
   - Regras do ensaio 1 em quatro arquivos (`estufa`, `preparo`, `guia` e `rules`) e do ensaio 3 em cinco (`espatula`, `speedy`, `fogo`, `guia` e `rules`).
   - Grão retido na bandeja grande não desmarca mais a etapa de secar ao ar.
   - Este arquivo ficou só com o histórico. A descrição dos ensaios foi para `ENSAIOS.md`.
   - Rejeitados por enquanto: salvar o progresso, modo avaliação, levar a amostra de um ensaio a outro, escolha de solo, simplificar a sala, trocar o vidro do dessecador, solos com textura própria e mãos nos gestos. Os gráficos ficam como estão.

44. Versão 22 (23/12/2026), ensaio 5, limites:
   - **Ensaio novo**, jogável, pela NBR 6459:2025 e NBR 7180:2025, na bancada de Caracterização. Dois aparelhos de Casagrande, manual e elétrico.
   - **Modelos refeitos** em `models/limites.js`, com as medidas da norma: aparelho (escala 1,3 no ensaio e 1,45 na vista geral, no lugar de 1,7), cinzel, placa de vidro com gabarito, cápsula de porcelana. Novos: bandeja de cápsulas e dessecador de gabinete.
   - **Na engine:** a estufa do ensaio 1 virou `engine/oven.js` e a espátula do ensaio 3 virou `SYS.spatula`; os dois ensaios passaram a usar as versões comuns. Novos: `ritmo`, `ajuste` e `grafico`.
   - **Casca:** `redirect` vale também de mão vazia, e a peça com `com` acompanha a que está na mão.
   - Umidade por golpes simulada com o método de um ponto do DNER-ME 122/94.

45. Versão 23 (23/12/2026), limites revistos pelos prints:
   - **Aparelho:** a concha não sai mais; manivela e excêntrico giram para o outro lado; o solo da concha perdeu os cantos que apareciam por fora.
   - **Cinzel** curvo, como na foto enviada, puxado uma vez no próprio aparelho.
   - **Pasta:** pote maior no LL, partindo de solo seco. A água acumula por cima e entra aos poucos, a cor muda sem salto e o jato é contínuo. A mistura virou animação. Pasta que passou do ponto é trocada na lixeira, agora ao lado.
   - **Espátula:** pega a porção, espalha na concha, tira o excesso, colhe o solo da ranhura e limpa.
   - **LP:** o mostrador e as trincas dizem como está a pasta, e cada passada avisa quanto falta.
   - **Sala:** no ensaio 5, picnômetro, bomba, peneiramento, sedimentação, estufa, dessecador e café ficam na bancada da frente (`leva`, `SYS.lugar`, `SYS.FRENTE`).
   - **Na engine:** entrou `assistir`; saiu `ajuste`, que ficou sem uso. `pourer` aceita `min` como função.

46. Versão 24 (23/12/2026), ajustes pelos prints:
   - **Exterior:** no ensaio 5 o pátio sumia. As aberturas eram calculadas antes de a sala girar para a bancada de Caracterização. `testes/comum.js` agora confere isso em todos os ensaios.
   - **Luz verde:** a borda de quem procura a seta ficou menor e mais fraca; a do ponto, mais fraca.
   - **Pasta:** o resto da concha volta à cápsula do LL. A lixeira só troca a pasta que passou do ponto.
   - **Concha:** espalhar virou animação. O solo escondido sob o latão não fura mais a concha com pontinhos.
   - **Cinzel:** seguro pelo cabo, com a lâmina para longe, e menor: tamanho real (uns 12 cm), sem a ampliação do aparelho.
   - **Setas:** quando mais de um lugar serve, cada um ganha a sua (`next` devolve os outros no quarto item). Já vale para os aparelhos de Casagrande e os dispersores do ensaio 4.
   - A lâmina do cinzel acompanha a curva da concha, sem entrar no latão, e o cabo fino ficou fácil de mirar.

47. Versão 25 (23/12/2026), limites (só na cópia de trabalho):
   - **Excêntrico** invertido, com a peça da concha que ele empurra, como na figura da norma: sobe aos poucos e cai de uma vez.
   - **Água:** corre até perto da pasta pedida e daí sai bem devagar. Soltar o clique não tira mais da vista (`fica`, no `pourer`).
   - **Entre pontos:** a dica pede água e diz para quantos golpes, e a espátula não pega de novo a mesma umidade. Os golpes pedidos se ajustam ao último ponto, então passar um pouco só obriga a trocar a pasta no primeiro.

48. Versão 26 (23/12/2026), som (só na cópia de trabalho):
   - **Motor novo**, sem arquivos: `synth.js` gera 76 sons por material e por fenômeno (grãos, bolhas, atrito, motores), `musica.js` guarda a partitura e `sound.js` toca. A geração roda num processo à parte.
   - **Volume:** todo som sai num nível medido igual, com um limitador no fim e um controle geral nos menus.
   - **Música:** violão, piano de feltro e baixo, em ré. Uma peça no menu e outra, mais rala e com pausas, nos ensaios.
   - **Consertos:** o som do dispersor nunca desligava; a água durava 0,9 s mesmo despejando por mais tempo.
   - **Ensaio 5:** a lixeira só descarta; o solo seco vem de uma bacia na bancada, com a concha.
   - `testes/som.js` confere nomes, níveis e desligamento, com uma placa simulada que segue as regras do Web Audio.

49. Versão 27 (23/12/2026), refino geral (só na cópia de trabalho):
   - **Sons de solo secos.** Cada grão era uma nota que decai, como uma bolha; agora é um estalo de ruído, sem nota. A esfregada sobe e para seco, em vez de ir e vir como onda, e o eco da sala diminuiu.
   - **Tela cheia:** sem a faixa preta (a página do app reservava o espaço da barra de rolagem) e sem cantos arredondados.
   - **Poeira e respingo** em todo despejo (`particulas.js`) e **sombra de contato** sob as peças da bancada, num desenho só.
   - **Painel de etapas** mostra só a atual; a tecla E abre a lista.
   - **Nitidez alta**, opcional, no menu.
   - **Primeiros passos:** na primeira vez, a dica ensina a olhar, andar, pegar e devolver. Também no menu.
   - `testes/efeitos.js` confere cada um acontecendo.

50. Versão 28 (23/12/2026), estúdio e música (só na cópia de trabalho):
   - **Música:** piano de feltro na frente e violão bem baixo, sem brilho no ataque, no espírito dos jogos calmos de simulação. Duas peças se revezam nos ensaios, com uns 40 s de silêncio entre elas.
   - **Estúdio refeito** (`estudio/`), só para ver, sem editar: sete abas com tudo o que há no app. Galeria com miniaturas, busca sem acento, favoritos, abrir a peça, corte, raio X, cotas, régua, comparação com moeda ou pessoa, luzes, foto e ficha de cada parte. Os ensaios abrem inteiros, com a lista de peças.
   - A mesa de som (`sons.html`) virou a aba Sons. A aba Na mão passou a mostrar os ensaios 4 e 5, que faltavam.
   - `testes/estudio.js` abre todos os itens e usa cada ferramenta.
   - Decidido: a tela de celular fica para o fim de tudo.
   - **Desempenho:** a mira testava cada triângulo da sala a cada quadro, à toa. Sem isso, o processamento do jogo por quadro caiu para uma fração (nos testes, de 18 s para 3 s no mesmo trecho).

51. Versão 29 (23/12/2026), ensaio 6, peneiramento (só na cópia de trabalho):
   - **Ensaio novo**, jogável do quilo de solo até a curva, na bancada de Caracterização, com as peneiras da prateleira, o tanque da sala e a estufa.
   - **Na engine:** `pilha`, `enxague`, `sh.sacode` (o ensaio 1 passou a usar) e pontos unidos no `grafico`. Peças do mesmo tipo que voltam à mão ficam atrás da que já está nela.
   - **Solo:** campo `curva` na areia argilosa. Som novo: `agitador`.
   - **Pendente:** conferir massas e tempos com a NBR 7181, cujo arquivo não estava mais no computador.

52. Versão 30 (23/12/2026), ensaio 6 refeito pela NBR 7181 (só na cópia de trabalho):
   - **Bancada:** saiu o caderno repetido. A regra passou para `labScene` e vale para todo ensaio da Caracterização.
   - **Ar-condicionado** dessa bancada subiu 48 cm e não cobre mais as peneiras de cima nem as setas.
   - **Tanque:** `enxague` refeito, com jato, água que passa pela malha e poça no fundo, que turva e escoa.
   - **Balanças:** a de 5 kg lê de 0,5 em 0,5 g; a de precisão se zera com a cuba, com um clique.
   - **Processo:** entraram as três cápsulas de umidade, a pesagem do grosso lavado e seco, os retidos acumulados na cuba, a escova na malha e a lixeira de solo.
   - **Na engine:** `vagas` (peças que moram numa bandeja; o ensaio 5 passou a usar) e mais de um tipo de peça em pilha na mão.
   - Resolve a pendência do item 51.

53. Versão 31 (23/12/2026), ensaio 6:
   - **Travamento corrigido:** a cuba com solo que saía da balança perdia a tara e não dava mais para zerar. Agora ela volta com a tara descontada.
   - A cuba com o solo do peneiramento grosso não recebe mais o fino antes de ser esvaziada.
   - **Escova refeita** (`SYS.escova`): por baixo da malha, o grão preso cai na peneira seguinte; por cima, com a peneira virada, o retido cai na cuba.
   - **Teste novo:** `testes/pen.js teimoso N` pega e larga peças ao acaso no meio do ensaio e confere que ainda dá para terminar.

54. Versão 32 (24/12/2026), avisos da tela e processo do ensaio 6 (só na cópia de trabalho):
   - **Tela, em todos os ensaios:** saiu o brilho verde da borda; o quanto falta virou uma barrinha no mostrador. O alvo fora da tela é um círculo verde na borda, com aro branco e contorno preto. A dica foi para o centro, embaixo, e sai da frente do caderno. Dois minutos sem avançar, ela chama a atenção.
   - **Mão, em todos:** a primeira peça que se pega é a primeira que se usa.
   - **Porta da sala, em todos:** abre e fecha com um clique; não abre mais quando a pessoa chega perto.
   - **Estufa:** 24 h em todos (`EduSolosOven.HORAS`); menos de 16 h conta como erro. Começa em 95 °C no ensaio 1 e em 105 °C nos ensaios 5 e 6.
   - **Luvas térmicas** (`EduSolosOven.luvas`): aparecem na peça quente que está na mão. As regras dizem qual é, em `quente(peça)`.
   - **Peneirar na mão** (ensaios 1 e 6): meia volta para um lado e meia para o outro.
   - **Balanças:** `bancada` aceita cor, prato, placa e redoma. A de 5 kg é azul e maior; a de precisão é clara, de prato redondo com anel de vidro.
   - **Ensaio 6:** processo novo, descrito em `ENSAIOS.md`. A escova virou sessão de segurar o clique.
   - **Agitador** no canto da direita, atrás das bandejas; o meio da bancada ficou livre.
   - **Dosar à mão, em todos:** a vista não fecha sozinha antes do mínimo. A concha que esvazia busca mais solo e volta (`mais`, no `pourer`).
   - **Segundo fundo:** a peneira de 2,0 mm vai ao tanque num fundo, e a de 0,075 mm no outro.
   - **Teste novo:** `testes/avisos.js`.

55. Versão 33 (24/12/2026), só na cópia de trabalho:
   - **Ensaio 5:** saiu a pesagem automática das cápsulas secas. Cada cápsula fica no prato até a pessoa tirar e devolver à bandeja, como no ensaio 6.
   - **Luvas térmicas** refeitas em `models/termicos.js` (`luva`, catálogo `luvas_termicas`): uma malha só, de uns 16 mil triângulos por mão, com costura acolchoada, bainha e a manga do jaleco. Ela se calcula uma vez, na entrada dos ensaios que usam. `it.luva` diz onde está a alça da peça.

56. Versão 34 (24/12/2026), ensaio 7, sedimentação (só na cópia de trabalho):
   - **Ensaio novo,** jogável da amostra à leitura de 24 h, na bancada de Caracterização, pela NBR 7181:2025. Processo em `ENSAIOS.md`.
   - **Modelos** em `models/sedimentacao.js`: proveta de 1.000 cm³ com suspensão em faixas, densímetro com escala de verdade, banho com termostato, frasco de defloculante, proveta de 250 cm³, bagueta e suporte do termômetro.
   - **Na engine:** `mergulho`, leitura de haste em `askReading`, `sh.emborca` (o ensaio 2 passou a usar) e despejo de líquido sem grãos em `pourTo`.
   - **Gráfico do caderno:** eixo com 0,06 e 0,002, que antes saíam arredondados.
   - **Solo:** campo `fina` na areia argilosa, com valores de exemplo.
   - **Rascunhos** de compactação e CBR atualizados com as normas 7182, 9895 e DNIT 172.
   - **Ao levar para o app:** incluir `models/sedimentacao.js` em `Laboratorio3D.jsx`.

57. Versão 35 (25/12/2026), depois de jogar o ensaio 7 (só na cópia de trabalho):
   - **Em todos os ensaios:** peças finas (espátula, cinzel, conta-gotas, termômetro, bagueta, densímetro) se pegam passando perto delas. O fundo dos vidros não tremula mais.
   - **Despejo de frente** (`lado`, no `pourer`) e **nível ampliado** (`nivel`, no mostrador): defloculante e água na proveta.
   - **Leitura da haste** refeita: barra de arrastar, também com a roda do mouse, as setas e os botões.
   - **Ensaio 7:** a suspensão sobe barrenta desde o começo; o cronômetro começa quando a proveta pousa e espera por cada leitura; agitar cedo demais e voltar ao banho cedo demais são recusados com explicação.

58. Versão 36 (25/12/2026), em todos os ensaios (só na cópia de trabalho):
   - **Botão Avançar (tecla V),** ao lado do caderno e do correr: aparece quando a dica manda esperar 30 min ou mais e pula direto para o fim da espera, com a transição de sempre. O relógio (R) continua para escolher outro tempo.
   - **Caderno antes da conclusão:** no fim do ensaio ele abre no gráfico, com o botão "Ver a conclusão". A janela de conclusão ganhou "Ver o caderno".

59. Versão 37 (25/12/2026), ensaio 8, compactação Proctor (só na cópia de trabalho):
   - **Ensaio novo,** jogável do molde vazio à curva, na ilha de compactação, pela NBR 7182:2025. Processo em `ENSAIOS.md`.
   - **Modelos** em `models/compactacao.js`, com as medidas por parâmetro para o ISC usar os grandes: molde, colar, prato-base, soquete com guia, régua biselada, extrator, corpo de prova que abre, bandeja, desempenadeira e base de concreto.
   - **Na engine:** `compactar.js` (energias, golpes, cobertura e trabalho de segurar), `capsulas.js` (saiu do ensaio 5, que passou a usá-lo), `labScene({ bench: 'com' })`, `SYS.jato` (o ensaio 7 passou a usar), mapa no mostrador e, no gráfico, várias linhas, pontos provisórios e casas decimais.
   - **Solo:** campo `comp` na areia argilosa, com valores de exemplo.
   - **Testes:** `testes/pc.js`.
   - **Ao levar para o app:** incluir `models/compactacao.js`, `engine/compactar.js` e `engine/capsulas.js` em `Laboratorio3D.jsx`.

60. Versão 38 (25/12/2026), ensaio 8 refeito depois de jogar (só na cópia de trabalho):
   - **Lugar:** saiu da ilha e foi para a bancada da frente. O apoio à ilha em `labScene` saiu junto.
   - **Molde novo,** como o da foto enviada: reto, bicromatizado, com as orelhas no alto e quatro porcas borboleta. Vale também para a estação parada, onde agora sobe só a haste do soquete.
   - **Montagem na bancada, golpes no chão:** o prato-base leva o conjunto inteiro (`SYS.pilha`). Cliques para apertar e soltar as porcas e para girar e tirar o cilindro complementar.
   - **Saíram:** riscar entre as camadas, rasar a face de baixo e a desempenadeira.
   - **Na engine:** `mistura.js` (gotas e mistura com as mãos), arrastar o círculo do soquete no mapa, `hud.pergunta`, `semGiro` nas peças que pousam sempre alinhadas.
   - **Corpo de prova:** a pele estava virada do avesso; inteiro, agora é um cilindro só.
   - **Mostrador:** duas linhas do desenho do menisco apareciam por cima do mapa e do nível ampliado.
   - **Ao levar para o app:** incluir também `engine/mistura.js` em `Laboratorio3D.jsx`.
   - **Para depois:** primeiros passos separados, sugeridos na tela inicial.

61. Versão 39 (25/12/2026), segunda revisão do ensaio 8 (só na cópia de trabalho):
   - **Lugares:** base de concreto na frente das balanças; extrator antes da estufa, com a manivela para a pessoa; dessecador 28 cm mais à esquerda, para o extrator não tampar a entrada (`des`, em `EduSolosCapsulas.scene`); soquete deitado.
   - **Molde** de volta ao cinza de metal, no ensaio e na estação parada.
   - **Golpes:** o ritmo vai de 0,64 s a 0,52 s por golpe. Antes chegava a 0,27 s.
   - **Face de baixo:** o papel sai, o molde vira e se rasa com o mesmo gesto do topo.
   - **Duas amostras por ponto,** com a média no caderno. A bandeja tem 12 cápsulas, para até seis pontos.
   - **Pular** leva à estufa, com as cápsulas dos cinco pontos secas (`prontaNaEstufa`).
   - **Extrator refeito** conforme o vídeo enviado: macaco de garrafa num pórtico de dois montantes, anel com rasgos, tirantes articulados com borboletas, cantoneira e alavanca. O prato de trava (`CO.trava`) é uma peça à parte.
   - **Na engine:** `EduSolosCompactar.alavanca`.

62. Versão 40 (25/12/2026): a base de concreto do ensaio 8 foi mais para fora e deixou livre o corredor da bancada. Enviada ao repositório com o ensaio 8 completo.

63. Versão 41 (25/12/2026), jato da pisseta e modelos únicos:
   - **Jato:** a marca da saída estava 1 cm para dentro do bico, e um arco fixo fazia a água dar uma volta por cima dele. Agora ela sai da ponta, na direção do bico, e cai. Vale para todo despejo. Teste em `testes/jato.js`.
   - **Proveta de 250 cm³:** o traço vermelho era fixo em 125. Agora fica no volume que o ensaio pede.
   - **Nível ampliado:** apareceu sem o desenho num print do ensaio 8. A classe `so` virou `desenho`, e o desenho fica visível por conta própria. A causa não foi confirmada.
   - **Modelos únicos:** bandejas, cápsulas e provetas saem de uma fonte só. Na sala, a massa específica, a sedimentação e a compactação usam os aparelhos dos ensaios. As versões simples (`EduSolosModels.pecas`) saíram.
   - **Ainda diferentes:** a prensa de CBR da sala, que muda com o ensaio 9, e os aparelhos dos ensaios que ainda são rascunho.

64. Versão 42 (25/12/2026), correções depois dos relatórios de vídeo, em todos os ensaios:
   - **Ensaio 6, umidade 0,0 %:** o fundo da peneira nascia sem umidade, e as cápsulas saíam dele. Agora quem recebe solo fica com a umidade média (`junta` e `sacode` em `lote.js`). O teste joga o ensaio do começo ao fim (`pen.js inteiro`). Junto: porção fina anotada uma vez, barro que não fica na peneira de 50 mm e escova que só solta grão quando há grão preso.
   - **Pouso na bancada:** a colisão usa o contorno da peça em 16 direções, não um quadrado, e procura vaga a até 36 cm. Teste em `testes/espaco.js`.
   - **Dica por método:** `SYS.metodos`, nos ensaios 3 e 5.
   - **Avançar o tempo** pula direto em todos; `lapse` saiu.
   - **Mão:** `models/mao.js` (uma malha com 16 ossos, unhas, dobras, manga fechada) e `engine/maos.js`. Usada nos ensaios 2, 5 e 8. Na proveta do 8, uma mão tampa e a outra segura; o braço vem sempre de quem olha.
   - **Ensaio 2 refeito:** torrão antes, sem placa cerâmica, com três cápsulas e tudo na palma. A água, uma vez bastante, não volta a faltar. Proveta sem sobreposição no fundo.
   - **Ensaio 1:** secar ao ar é obrigatório antes de destorroar; a dica pede a tampa; a bacia vazia mora perto das peneiras; o solo passa aos poucos de um recipiente ao outro e não atravessa a bacia (`REC.soloBacia`); o caderno mostra a massa seca ao ar.
   - **Ensaio 3:** mínimos iguais ao texto (6, 45 e 185 g para "6 a 20", "uns 50" e "uns 200"); a etapa do speedy fecha depois de limpo; a frigideira seca em uns 12 s.
   - **Ensaio 4:** pisseta com o clique segurado; o solo só escurece com a água.
   - **Ensaio 5:** pasta do LP pronta só avisa. **Ensaio 8:** o papel-filtro vai até a pilha.
   - **Ritmo:** balança para em 0,55 s, despejos e concha mais curtos, chama, vácuo, dispersor, agitador e mistura encurtados, andar a 205 cm/s e tela de tempo com metade da duração.

65. Versão 43 (26/12/2026), revisão depois de jogar. Onde ela contraria a versão 42, vale esta:
   - **Dosar:** todo despejo só termina no mínimo pedido e corre mais devagar nos últimos 25 %.
   - **Menu:** a barra de volume se clica e se arrasta com o cursor desenhado; o amarelo sob o cursor ficou mais escuro. Teste em `testes/menu.js`.
   - **Ensaio 1:** a mesa do repartidor veio 56 cm para a frente, e as duas saídas ficam lado a lado para quem está nas peneiras.
   - **Ensaio 2:** sem mão no punhado, no torrão e na plasticidade. Cápsula, pisseta (um clique, só animação), espátula, placa com três faixas e lavagem no tanque (`SYS.tanque`, o mesmo do ensaio 6). `engine/soil-plate.js` saiu.
   - **Ensaio 3:** no segundo fogo, o mostrador fala em conferir a massa constante, e não em solo seco.
   - **Ensaio 5:** água fixa por ponto (35, 30, 25, 20 e 16 golpes), que para sozinha; segurar a manivela dá duas voltas por segundo; a pasta do LP seca e clareia com o tempo; as pastas ficaram mais escuras.
   - **Ensaio 6:** dica das peneiras conforme a etapa; silhueta fixa no lugar da prateleira, com a seta (`sempre` em `resolve`); primeiro se derrama o retido, depois se varre.
   - **Umidades:** cada cápsula dá um valor um pouco diferente, nos ensaios 1, 5, 6 e 8.
   - **Ensaio 7:** o termômetro solto na bancada fica deitado (`deita`).
   - **Ensaio 8:** sem mãos; extrator na beirada da bancada e sem a cantoneira. A mão ficou só no LP.
   - **Precisão só onde conta:** no ensaio 4, a água dos béqueres e dos picnômetros voltou a ser um clique com animação. O menisco segue no conta-gotas.
   - **LP:** a pasta perde água mais depressa, e a bolinha feita mais tarde quebra em menos roladas.

66. Versão 44 (27/12/2026), ensaio 9, Índice de Suporte Califórnia. O roteiro e as decisões estão em `ENSAIOS.md`, item 9.
   - **Modelos novos (`models/cbr.js`):** prensa automática com indicador, tanque de imersão, grelha de escorrer, disco espaçador, prato perfurado com haste, sobrecarga bipartida e relógio comparador. A prensa simples que ficava parada na sala saiu; a nova vale para todos os ensaios.
   - **Na engine:** `moldagem.js` (as camadas saíram do ensaio 8, que passou a usá-lo), `prensa.js`, leitura de relógio comparador e arrastar em gráfico do caderno. A silhueta da peça se refaz cada vez que ela é pega.
   - **No motor de golpes:** o solo assenta conforme a fração dos golpes da norma, e não por um número fixo. Com 12 golpes, antes, ele ficaria 4 % mais solto do que devia.
   - **No ensaio 9**, a base de concreto e a bandeja que ficam no chão da ilha saem de lá, porque estão em uso na bancada da frente. Isso abre o corredor até a prensa.
   - **Ao levar para o app:** incluir `models/cbr.js`, `engine/moldagem.js` e `engine/prensa.js` em `Laboratorio3D.jsx`.
   - **Depois da primeira olhada (27/12/2026):** prensa refeita pela foto (gabinete largo, colunas à esquerda, prato dourado, célula redonda, sensor verde, indicador bege com três teclas que funcionam); sobrecarga em anel de duas metades; suporte do relógio com três pernas; moldes, colar, bases e soquetes em alumínio escovado, também no ensaio 8; o tanque barra o caminho; papel-filtro na mão (`EduSolosPapel`), nos ensaios 8 e 9.
   - **Na sala, em todos os ensaios:** as três banquetas foram para a frente do balcão de amostras indeformadas, a ilha ficou sem as peças soltas e o caderno, e a grelha de escorrer foi para a ponta dela.
   - **Gráfico que não aparecia:** a classe `arr`, dada ao gráfico que se arrasta, é a das setas da página inicial, e `lab3d.css` a esconde durante o ensaio. Passou a ser `cad-puxa`, e `testes/cbr.js` confere que o caderno não usa classe escondida pela página.
