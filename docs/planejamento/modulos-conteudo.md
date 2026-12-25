> **Documento em revisão (dez/2026).** Hoje são 16 ensaios e 13 tópicos no Aprender (este texto traz 18 e 11).

# EduSolos: módulos de Calcular, Aprender e Ensaiar

Registro de 17/12/2026. Continua `decisoes-redesign-edusolos.md` e `notas-implementacao-edusolos.md`.
Base: cronogramas de Mecânica dos Solos I (ECI0031), Mecânica dos Solos II (ECI0037) e Ensaios de Solos e Instrumentação (ECI0094) da UFCA.

Siglas: **S1** Mecânica dos Solos I · **S2** Mecânica dos Solos II · **ES** Ensaios de Solos e Instrumentação.

## 1. Decisões

- **18/12/2026:** o módulo Ensaiar será o laboratório 3D (Three.js). As salas em 2D feitas no Claude Design ficam só como estudo e não vão para o React.
- **18/12/2026:** a umidade em estufa ficou dentro do ensaio 1 (Amostragem e preparação), que já faz as cápsulas, a estufa e o dessecador pela NBR 6457. O ensaio 3 passa a ser Umidade por métodos rápidos: speedy, frigideira e micro-ondas, comparados com a estufa.

- Calcular: depois de Cisalhamento, no máximo mais 4 módulos. Os ensaios de laboratório entram como etapas das ferramentas que já existem.
- Aprender: pode ter mais tópicos. Assuntos próximos ficam juntos e o detalhe vai dentro de cada um.
- Aprender: Empuxo e contenções separado de Taludes e erosão.
- Ensaiar: os 18 ensaios entram, mesmo que alguns sejam feitos de forma simples.
- Ensaiar: a bancada continua, dividida em salas. Sem filtros por disciplina, sem marcas embaixo dos equipamentos e sem o interruptor de erros na entrada.
- Livros, normas e conteúdo do Aprender: o Samuel vai reunir.

## 2. Calcular: 11 módulos

| Nº | Módulo | Etapas | Disciplina | Situação |
|---|---|---|---|---|
| 1 | Índices físicos e limites | Índices, LL, LP, resultados, **picnômetro** (novo) | S1, ES | Pronto; falta o picnômetro |
| 2 | Granulometria e classificação | Peneiramento, sedimentação com calibração do densímetro, limites, resultados | S1, ES | Pronto |
| 3 | Compactação | Proctor, **frasco de areia e grau de compactação** (novo), **CBR e expansão** (novo) | S1, ES | Pronto; faltam as duas etapas |
| 4 | Tensões geostáticas | – | S1 | Pronto |
| 5 | Acréscimo de tensões | – | S1 | Pronto |
| 6 | Recalque e adensamento | Recalque, **ensaio de adensamento** (novo), **colapso** (novo) | S1, ES | Pronto; faltam as duas etapas |
| 7 | Cisalhamento | Envoltória, cisalhamento direto como entrada de dados | S1, ES | A fazer |
| 8 | Hidráulica dos solos | Permeabilidade (ensaio e camadas), capilaridade, gradiente crítico, redes de fluxo | S1, S2, ES | A fazer |
| 9 | Investigação geotécnica | Perfil de SPT e boletim | S2 | A fazer |
| 10 | Empuxo e contenções | Empuxo, muro de arrimo, estaca-prancha | S2 | A fazer |
| 11 | Estabilidade de taludes | Talude infinito, Culmann, fatias | S2 | A fazer |

Observações:

- O ensaio de adensamento entrega Cc, Cs, σ′vm e cv para a etapa de recalque, sem digitar de novo.
- O Gs do picnômetro deve chegar sozinho a Granulometria e Compactação.
- A expansão fica junto do CBR, que é o caso mais comum no laboratório. O colapso fica no oedômetro, junto do adensamento.
- Fica fora: capacidade de carga (é de Fundações), triaxial, compressão simples e palheta.

## 3. Aprender: 11 tópicos

| Nº | Tópico | O que entra | Disciplina | Situação |
|---|---|---|---|---|
| 1 | O solo | Origem, formação, intemperismo, partículas, argilominerais | S1 | A fazer |
| 2 | Índices físicos e consistência | Fases, índices, limites, teste rápido | S1 | Pronto |
| 3 | Granulometria e classificação | Curva, SUCS, HRB, identificação tátil-visual | S1 | A fazer |
| 4 | Compactação | Curva, energia, campo, CBR | S1 | A fazer |
| 5 | Tensões no solo | Geostáticas e acréscimo por cargas | S1 | A fazer |
| 6 | Água no solo | Capilaridade, permeabilidade, fluxo, redes de fluxo | S1, S2 | A fazer |
| 7 | Compressibilidade e adensamento | Recalques, teoria do adensamento | S1 | A fazer |
| 8 | Resistência ao cisalhamento | Areias e argilas, drenado e não drenado | S1 | A fazer |
| 9 | Investigação geotécnica | Sondagens, SPT, boletim, instrumentação | S2, ES | A fazer |
| 10 | Empuxo e contenções | Empuxo, muros de arrimo, cortinas, estacas-prancha, geossintéticos em contenção | S2 | A fazer |
| 11 | Taludes e erosão | Movimentos de massa, erosão, obras de proteção, geossintéticos em proteção | S2 | A fazer |

## 4. Ensaiar: 18 ensaios

### 4.1 Os dois níveis

- **Completo:** a pessoa faz os gestos do ensaio, como no protótipo do Casagrande. Para os ensaios mais feitos ou em que o gesto é o que se aprende.
- **Simples:** o ensaio em passos, com um gesto curto por passo (arrastar, pesar, ler um mostrador). Para ensaios longos ou com equipamento grande. O tempo longo passa acelerado.

Um ensaio pode começar simples e virar completo depois, sem refazer a tela.

### 4.2 2D ou 3D

- **3D** quando o volume e o movimento do equipamento importam: girar a manivela, empilhar e agitar peneiras, socar o cilindro, cavar o furo, erguer o martelo. São 6.
- **2D** quando um corte mostra melhor o que acontece dentro: água atravessando a amostra, partículas caindo na proveta, a amostra cedendo no anel. São 11, mais o modo de erros.

O 3D usa a bancada já testada (Three.js, vista de cima). O 2D é SVG, mais leve, e funciona bem em celular fraco.

### 4.3 Lista

| Nº | Ensaio | Grupo | Vista | Nível | Tempo de uso | O que a pessoa faz | No fim | Vai para | Disciplina |
|---|---|---|---|---|---|---|---|---|---|
| 1 | Amostragem e preparação | Preparar a amostra | 3D | Completo | 15 min | Seca ao ar, destorroa, passa no quarteador, separa as porções e faz a umidade em estufa (cápsulas, estufa, dessecador) | Porções com a massa de cada ensaio e umidade | Índices | ES, S1 |
| 2 | Identificação tátil-visual | Preparar a amostra | 2D | Completo | 10 min | Esfrega entre os dedos, molha, sacode na palma, quebra o torrão seco | Descrição do solo | Granulometria, para comparar | ES, S1 |
| 3 | Umidade por métodos rápidos | Preparar a amostra | 3D | Completo | 10 min | Speedy (DNER-ME 052): pesa o solo, põe com a ampola de carbureto na garrafa, sacode e lê o manômetro. Frigideira e micro-ondas: seca e pesa. No fim, compara com a umidade em estufa do ensaio 1 | Umidade de cada método e a diferença para a estufa | Índices, Compactação | ES, S1 |
| 4 | Massa específica dos grãos | Caracterização | 2D | Simples | 5 min | Põe o solo no picnômetro, liga o vácuo, completa com água, pesa e lê a temperatura | Gs | Índices, Granulometria, Compactação | ES, S1 |
| 5 | Peneiramento | Caracterização | 3D | Completo | 12 min | Lava na nº 200, empilha as peneiras, agita, pesa o retido | Parte grossa da curva | Granulometria | ES, S1 |
| 6 | Sedimentação | Caracterização | 2D | Completo | 12 min | Mistura o defloculante, agita a proveta, põe o densímetro, lê nos tempos | Parte fina da curva | Granulometria | ES, S1 |
| 7 | Limite de liquidez | Caracterização | 3D | Completo | 12 min | Espalha a pasta, abre o sulco, gira a manivela, conta golpes, pesa | Pontos e LL | Índices | ES, S1 |
| 8 | Limite de plasticidade | Caracterização | 3D | Completo | 10 min | Faz a bolinha, rola na placa, compara com o gabarito de 3 mm, pesa | Umidades e LP | Índices | ES, S1 |
| 9 | Compactação Proctor | Compactação e campo | 3D | Completo | 15 min | Escolhe a energia, acerta a umidade, soca as camadas, rasa e pesa, repete | Pontos da curva | Compactação | ES, S1 |
| 10 | Índice de Suporte Califórnia | Compactação e campo | 2D | Simples | 8 min | Molda na umidade ótima, deixa imerso lendo a expansão, leva à prensa, lê a força | CBR e expansão | Compactação | ES |
| 11 | Frasco de areia | Compactação e campo | 3D | Simples | 8 min | Assenta a bandeja, cava o furo, abre o registro, pesa a areia | Peso específico em campo e grau de compactação | Compactação | ES, S1 |
| 12 | Permeabilidade | Água e deformação | 2D | Simples | 8 min | Escolhe carga constante ou variável, satura, abre a água, mede volume ou altura | k | Hidráulica | ES, S1 |
| 13 | Adensamento | Água e deformação | 2D | Simples | 10 min | Monta o anel, aplica os estágios, lê o extensômetro no tempo | Cc, Cs, σ′vm, cv | Recalque | ES, S1 |
| 14 | Expansão e colapso | Água e deformação | 2D | Simples | 6 min | Monta a amostra, carrega, inunda, lê se subiu ou desceu | Potencial de expansão ou colapso | Recalque | ES |
| 15 | Cisalhamento direto | Resistência | 2D | Simples | 8 min | Monta a caixa bipartida, aplica a carga vertical, desloca, repete com outras cargas | Envoltória, c e φ | Cisalhamento | ES, S1 |
| 16 | Sondagem SPT | No campo | 3D | Completo | 15 min | Monta o tripé, ergue o martelo a 75 cm, conta golpes a cada 15 cm, retira a amostra | NSPT e perfil | Investigação | S2 |
| 17 | Instrumentação de campo | No campo | 2D | Simples | 6 min | Instala piezômetro e placa, sobe o aterro, lê em cada visita, compara com o previsto | Pressão da água e recalque no tempo | Recalque | ES |
| 18 | Erros de ensaio | Todos | – | Modo | – | Liga um erro escondido (tara trocada, solo mal seco, golpe a menos) e descobre qual foi pelo resultado | – | – | Todas |

Tempo de uso é uma estimativa para quem já conhece o ensaio. Os números não aparecem na tela como contas.

### 4.4 Solo da bancada

- O solo escolhido no topo vale para todos os ensaios. A cor do solo nos desenhos muda junto.
- Pedregulho: Sedimentação, LL, LP, Adensamento e Expansão e colapso aparecem apagados, com "Não se aplica a este solo".

### 4.5 Erros de ensaio

- Não fica na tela de entrada do Ensaiar. A faixa com interruptor foi descartada.
- A sugestão é que entre dentro de cada ensaio, como uma opção ao começar ("Fazer com um erro escondido").
- A pessoa faz o ensaio, vê o resultado e tenta dizer o que deu errado: tara trocada, solo retirado da estufa antes da hora, golpe a menos, peneira esquecida, água demais na pasta, cilindro mal rasado, temperatura não anotada.

### 4.6 Peças comuns da bancada

Fazer uma vez e usar em todos os ensaios:

- Balança, com tara e leitura
- Estufa e cápsulas
- Bandeja, espátula, cápsula de porcelana
- Proveta e densímetro
- Extensômetro e anel de carga (adensamento, CBR, cisalhamento, expansão)
- Cronômetro com tempo acelerado
- Caderno de anotações, que leva os números para Calcular

Ordem sugerida: os dois protótipos, depois Peneiramento e Proctor (a umidade em estufa já está no ensaio 1). São os primeiros do cronograma de Ensaios de Solos e, com eles, as peças comuns já ficam prontas.

### 4.7 Tela do Ensaiar

Página "Ensaiar: os 18 ensaios" no canvas. A bancada continua, agora dividida em cinco salas.

| Sala | Ensaios | Cena |
|---|---|---|
| 1. Preparo da amostra | 1 a 3 | Bancada |
| 2. Caracterização | 4 a 8 | Bancada |
| 3. Compactação | 9 a 11 | Bancada |
| 4. Água, deformação e resistência | 12 a 15 | Bancada |
| 5. No campo | 16 e 17 | Terreno com céu, grama e o solo escolhido |

- Topo laranja com a escolha do solo, igual à tela atual.
- Abaixo, as cinco salas em botões numerados. Setas nas laterais da bancada levam à sala anterior e à próxima.
- Cada equipamento fica sobre a bancada, com a etiqueta amarela de nome e uma linha curta: "Abrir a bancada", "Em 3D", "Ver os passos" ou "Não se aplica a este solo".
- Ao tocar no equipamento, abre o painel lateral: desenho maior, o que se faz, os passos, o que sai no fim, "Começar o ensaio" e "Abrir em Calcular".
- Sem filtros por disciplina e sem marcas embaixo dos equipamentos.
- No celular, os equipamentos da sala ficam em duas colunas sobre a bancada, e o painel ocupa a tela inteira.
- A cor do solo nos desenhos muda com a amostra escolhida.

## 5. Para decidir

1. Cisalhamento direto como etapa de Cisalhamento ou ferramenta própria.
2. Expansão no CBR ou em ensaio próprio no Calcular.
3. Onde entram os erros de ensaio: dentro de cada ensaio, como opção ao começar, ou em outro lugar.
4. Se Identificação tátil-visual merece o nível completo, que é mais trabalhoso.
