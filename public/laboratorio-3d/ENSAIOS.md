# Os ensaios do EduSolos 3D

Como estão feitos os ensaios 1 a 6 e o rascunho dos outros 10. Os rascunhos existem para começar a modelar e a jogar; **a norma decide o final**.

## Como ler os números

- **Sem marca:** está no código, ou foi lido num método público (DNER ou outro, citado no ensaio).
- **✱:** prática comum, de memória. Confira na NBR antes de programar.
- **Exemplo:** valor inventado para o jogo funcionar.

Os métodos do DNER (1994) servem de apoio e podem diferir da NBR atual. Onde houver diferença, vale a NBR.

## Situação

| Nº | Id | Ensaio | Norma de referência | Situação |
| ---: | :--- | :--- | :--- | :--- |
| 1 | `amo` | Amostragem e preparação | NBR 6457:2024 | Pronto |
| 2 | `tat` | Identificação tátil-visual | Vídeo da UFOP | Pronto |
| 3 | `umi` | Umidade por métodos rápidos | DNIT 456/2025-ME; DNER-ME 088/94 (cancelada, só base) | Pronto |
| 4 | `pic` | Massa específica dos sólidos | NBR 17212:2025 | Pronto |
| 5 | `lim` | Limites de liquidez e plasticidade | NBR 6459:2025 e NBR 7180:2025 | Pronto para jogar e revisar |
| 6 | `pen` | Granulometria por peneiramento | NBR 7181, 01/2025, com errata de 12/2025 | Pronto para jogar, conferido com a norma |
| 7 | `sed` | Sedimentação | NBR 7181, 01/2025, com errata de 12/2025 | Pronto para jogar, conferido com a norma |
| 8 | `pc` | Compactação Proctor | NBR 7182, 02/2025 | Pronto para jogar, conferido com a norma |
| 9 | `cbr` | Índice de Suporte Califórnia | NBR 9895, 07/2025 | Rascunho |
| 10 | `per` | Permeabilidade | NBR 13292, 02/2021, e NBR 14545, 03/2021 | Rascunho |
| 11 | `ade` | Adensamento | NBR 16853, 05/2020, confirmada em 01/2025 | Rascunho |
| 12 | `exp` | Expansão e colapso | Nenhuma NBR encontrada; ASTM D4546 ✱ | Rascunho |
| 13 | `cis` | Cisalhamento direto | Nenhuma NBR confirmada; ASTM D3080/D3080M-23e1 | Rascunho |
| 14 | `spt` | Sondagem SPT | NBR 6484, 10/2020, confirmada em 01/2025 | Rascunho |
| 15 | `fra` | Frasco de areia | NBR 7185, 09/2025 | Rascunho |
| 16 | `ins` | Instrumentação de campo | Nenhuma única; varia por instrumento | Rascunho |

As datas vêm de catálogos de venda (Target e normas.com.br), consultados em 23/12/2026. Para a 6459, a 7182 e a 6484, páginas do mesmo site dizem "vigente" e "cancelada" ao mesmo tempo. **Confirme no catálogo da ABNT antes de comprar ou citar.**

## O que todos têm em comum

- **Percurso:** a pessoa pega, leva, segura o clique para dosar e solta no ponto. A dica e a seta saem da mesma conta e levam ao fim.
- **Resultado:** o valor vem do que ela mediu. O erro permitido muda o número e aparece em "Pontos a rever".
- **Arquivos:** `scene.js` posiciona, `rules.js` decide (em partes nos ensaios 1, 3 e do 5 em diante), `notebook.js` mostra e `index.js` liga à casca.
- **Lugar:** os quatro primeiros usam a bancada da frente (450 cm; nos ensaios 2 e 3, os aparelhos ocupam os primeiros 330). Do quinto ao sétimo, a de Caracterização. O oitavo volta à da frente.

---

# Parte 1. Ensaios prontos

## 1. Amostragem e preparação (`amo`)

**Objetivo.** Medir a umidade natural e separar as porções dos outros ensaios.

**Solo.** Areia argilosa: umidade natural de 22 %, higroscópica de 3,2 %, 6,8 kg secos. Passam 96,1 % na peneira de 4,8 mm, 84,2 % na de 2,0 e 47,2 % na de 0,42.

**Trechos da bancada:** Amostra e umidade; Secagem e destorroamento; Peneiras e bandejas; Repartidor.

**Etapas**
1. Pesar as três cápsulas vazias.
2. Encher cada uma com a concha (30 a 65 g; uns 45 g bastam) e pesar.
3. Ajustar a estufa para 105 °C a 110 °C. Ela começa em 60 °C.
4. Abrir a porta, pôr as cápsulas uma a uma, fechar e deixar por 24 h.
5. Tirar com o pegador, esfriar uns 30 min no dessecador e pesar.
6. Despejar a bacia na bandeja grande, para secar ao ar.
7. Destorroar no almofariz com a mão de borracha.
8. Dividir no repartidor.
9. Peneirar e encher as quatro bandejas da prateleira.

| Bandeja | Peneira | Precisa de |
| :--- | :--- | ---: |
| Compactação | 4,8 mm | 3,0 kg |
| Granulometria | sem peneirar | 1,0 kg |
| Massa específica | 2,0 mm | 0,5 kg |
| Limites | 0,42 mm | 0,2 kg |

**Mecânicas próprias**
- **Estufa:** só seca fechada. Depois de 6 min a cápsula queima a mão e exige o pegador, uma por vez.
- **Peneiramento na mão:** fundo, peneira e tampa vão juntos; segurar o clique peneira.
- **Grão retido:** fica à vista e guarda a peneira em que parou. Pode ficar na bacia, voltar ao almofariz ou ir a uma malha mais grossa.
- **Bandejas:** enchem em partes, também com a concha.

**Erros que contam:** menos de 16 h de estufa; temperatura fora da faixa; mão de porcelana, que quebra grãos; cápsula enchida depois de começar a secagem ao ar; menos de três cápsulas; solo insuficiente.

**Contas.** w = (M1 − M2) ÷ (M2 − M3), média das cápsulas. A secagem ao ar segue uma exponencial de 14 h.

**Código.** `estufa.js` (porta, pegador, dessecador), `preparo.js` (almofariz, repartidor, peneiras), `guia.js` (dica, etapas, textos) e `rules.js` (balanças, mão, `resolve`).

**A conferir.** Pesos dos recipientes, que são exemplo.

## 2. Identificação tátil-visual (`tat`)

**Objetivo.** Descobrir qual das amostras A, B e C é arenosa, siltosa e argilosa. A ordem é sorteada.

**Trechos:** Amostras e torrões; Cápsulas e placa; Provetas; Tanque de lavagem.

**Testes, em cada amostra**
1. Cor e aspecto: pegar um punhado.
2. Tato: esfregar, com vista ampliada. Mesmo pouco já vale.
3. Resistência a seco: apertar um torrão entre os dedos. Na areia, uma pitada de grãos que escorre.
4. Plasticidade e lavagem: molhar o solo da cápsula com a pisseta (um clique), mexer com a espátula e deixar um rastro na faixa da placa. Com os três rastros, levar a placa ao tanque: a areia e o silte saem, e da argila fica um filme. A dilatância saiu: quase não se vê no virtual.
5. Sedimentação: pôr solo na proveta, agitar e esperar.

| Teste | Areia | Silte | Argila |
| :--- | :--- | :--- | :--- |
| Rastro | Grãos soltos, falhado | Fosco, racha | Contínuo e brilhante |
| Lavar | Sai toda | Sai, mais devagar | Fica um filme |
| Torrão | Não forma | Quebra fácil | Resiste |
| Proveta | Clareia em segundos | Em minutos | Fica turva por horas |

**Mecânicas próprias**
- **Rastro** (`REC.rastro`): uma malha por amostra, com espessura, falhas e brilho conforme o solo, que vai sumindo na lavagem.
- **Provetas** (`EduSolosSystems.column`): cada tamanho de grão cai na sua velocidade. O relógio anda devagar enquanto decanta; avançar o tempo pula direto.

**Fim.** Classificar no caderno. Com menos de três testes numa amostra, a entrega é aceita e vira ponto a rever.

**A conferir.** Taludes, infiltração, velocidades de queda e força dos torrões, todos exemplo.

## 3. Umidade por métodos rápidos (`umi`)

**Objetivo.** Medir a umidade da mesma amostra por três métodos e comparar com a estufa (22,0 %).

**Trechos:** Amostra e balança; Speedy; Álcool; Frigideira.

**Speedy**
1. Pesar o recipiente vazio e com 6 a 20 g de solo.
2. Abrir, pôr a amostra, as esferas e a cápsula de carbureto, fechar e sacudir.
3. **Ler o ponteiro.** A umidade sai do valor lido, certo ou errado. Fora de 0,2 a 1,5 kgf/cm², repete com outra massa.

**Álcool**
1. Pesar o pote vazio e com uns 50 g.
2. Pôr a espátula no pote e o álcool aos poucos: 12 mL cobrem, mais de 26 mL é demais.
3. Acender e mexer até apagar, de 2 a 3 vezes. Pesar seco.

**Frigideira**
1. Pesar com a espátula, vazia e com uns 200 g.
2. Secar no fogareiro, mexendo. O vidro embaça enquanto sai vapor.
3. Pesar de novo até duas massas iguais.

**Erros que contam:** tara esquecida; espátula dentro numa pesagem e fora na outra; fogo perto do speedy; uma queima só; álcool demais; frigideira sem mexer, que queima partículas.

**Contas.** Speedy: h = p ÷ (0,38 × m), depois w = h ÷ (1 − h). O 0,38 é uma curva de exemplo. Nos outros, perda de massa sobre massa seca.

**Código.** `espatula.js`, `speedy.js`, `fogo.js`, `guia.js` e `rules.js`.

**A conferir.** Curva do speedy, 0,8 s de chama por mL, ritmo de secagem da frigideira.

## 4. Massa específica dos sólidos (`pic`)

**Objetivo.** Achar ρs de duas determinações, que não podem diferir mais de 0,02 g/cm³.

**Trechos:** Amostra e balança; Imersão e dispersores; Picnômetros e vácuo; Menisco e termômetro.

**Etapas, nas duas réplicas**
1. Pesar as cápsulas vazias e com uns 60 g.
2. Passar aos béqueres e deixar 12 h em água.
3. Dispersar por 15 min.
4. Passar aos picnômetros com o funil e aplicar o primeiro vácuo (88 kPa, 15 min).
5. Pôr água até abaixo do gargalo e aplicar o segundo vácuo.
6. Completar até 1 cm abaixo do traço e deixar em repouso.
7. Acertar o menisco com o conta-gotas.
8. Pesar e medir a temperatura.

**Mecânica própria.** Menisco: segurar pinga; abaixo do traço completa, acima retira. A tolerância é de 0,05 cm.

**Erros que contam:** menos de 12 h de imersão; sem dispersão; sem vácuo, que deixa ar e abaixa ρs; solo passado sem pesar; menisco acertado antes de a temperatura igualar.

**Contas.** Ms = massa seca ao ar ÷ (1 + w); ρs = Ms ÷ (M1 − M2 + Ms) × ρw. M1 vem da curva de calibração de cada picnômetro.

**A conferir.** Tempo de repouso, que a norma não fixa.

---

## 5. Limites de liquidez e plasticidade (`lim`)

**Objetivo.** Achar LL (NBR 6459:2025) e LP (NBR 7180:2025) e, com eles, IP = LL − LP.

**Trechos:** Pasta do LL; Aparelhos de Casagrande; Placa de vidro; Estufa e dessecador.

**Lugar.** A bancada de Caracterização fica só para este ensaio. Picnômetro com a bomba, peneiramento, sedimentação, estufa, dessecador e café vão para a bancada da frente.

**Etapas**
1. Juntar água ao solo seco e misturar: 20 min na primeira vez e 3 min nas outras. A norma pede de 15 a 30 min e pelo menos 3 min.
2. Levar uma porção na espátula, espalhar na concha até 10 mm no centro, puxar o cinzel uma vez e golpear a 2 voltas por segundo até fechar 13 mm.
3. Tirar solo de junto da ranhura, pôr numa cápsula e pesar. Devolver o resto à cápsula e limpar a concha.
4. Repetir até cinco pontos, de cerca de 35 a 15 golpes.
5. Preparar a pasta do LP, fazer bolinhas de 10 g e rolar na placa até quebrar com 3 mm. São três valores a até 5 % da média.
6. Levar a bandeja à estufa por 24 h, com as luvas térmicas na saída, esfriar no dessecador e pesar tudo seco.

**Os dois aparelhos.** São a mesma peça, com escala 1,3 no ensaio e 1,45 na vista geral (era 1,7).

| | Manual | Elétrico |
| :--- | :--- | :--- |
| Como golpeia | A pessoa segura e solta para manter 2 voltas por segundo | Um clique liga, outro desliga |
| Erro possível | Ritmo fora do pedido | Demorar a desligar |

**Mecânica própria**
- **Concha:** fica presa ao aparelho, pelo pino. Todo o trabalho é feito ali.
- **Água:** acumula por cima do solo e entra aos poucos, e o solo escurece junto. O mostrador diz quantos mL já há. O jato corre no começo e fica bem lento perto do ponto. Depois do primeiro ponto (uns 35 golpes), os golpes pedidos se ajustam ao último. Mole demais: um clique na lixeira descarta a pasta, e a concha leva solo seco da bacia à cápsula vazia.
- **Mistura:** é uma animação; a pessoa manda e assiste.
- **Espalhar:** também é animação. A porção tem 30 % a mais; a espátula alisa, tira o que passa de 10 mm e devolve a sobra à cápsula.
- **Ranhura:** o cinzel, curvo, entra junto do pino e é puxado para baixo, uma vez só.
- **Rolinho:** mover o mouse para a frente e para trás afina e seca o solo. Com 3 mm e inteiro, soltar amassa; quebrou antes, volta à cápsula. O mostrador diz como está a pasta (mole e lisa, trincas finas, trincando), e as trincas aparecem no rolinho. Pasta seca ou mole demais nem vira bolinha.
- **Bandeja:** dez cápsulas com massa já conhecida. Vai inteira à estufa e ao dessecador. Cada cápsula se pesa à mão: a pessoa põe no prato, lê e devolve à bandeja.

**Erros que contam:** girar fora do ritmo; golpear depois de fechar; pontos que não cobrem o intervalo; estufa fora da faixa ou por pouco tempo.

**Contas.** Reta da umidade pelo logaritmo dos golpes, lida em 25. LP é a média dos valores a até 5 % dela. Tudo arredondado ao inteiro.

**Inventado para o jogo:** a relação entre umidade e golpes vem do método de um ponto do DNER-ME 122/94 (expoente 0,156). A velocidade de secagem do rolinho, as massas de pasta e as taras são exemplos.

**Diferenças da norma, a pedido:** o cinzel é o curvo, e não o da figura 2; a ranhura sai numa passada em qualquer solo.

**Ficou de fora:** calibrar a queda de 10 mm com o cabo do cinzel; o solo que não dá LL ou LP (NL e NP); trocar o solo.

---

## 6. Granulometria por peneiramento (`pen`)

**Objetivo.** Traçar a curva granulométrica, do pedregulho até 0,075 mm, só por peneiramento (NBR 7181:2025, 4.2, 4.4 e 4.5).

**Trechos:** Amostra e balanças; Peneiras; Bandejas e agitador; Tanque de lavagem; Estufa.

**Etapas**
1. Zerar a balança de 5 kg com a bacia vazia e despejar nela a amostra seca ao ar (Mt).
2. Passar na peneira de 2,0 mm, sobre o fundo e com a tampa. O que passou vai para qualquer uma das bacias vazias.
3. Encher as três cápsulas, um clique em cada, e só depois pesar uma a uma.
4. Zerar a balança de precisão com a cuba e pesar uns 120 g para o peneiramento fino (Mu).
5. Encaixar cada peneira num fundo (há dois), levar um conjunto por vez ao tanque e lavar até a água sair limpa. O conjunto fica na beirada do tanque; dali vai à bancada, e o solo passa para a bandeja.
6. Secar as três bandejas na estufa por 24 h, tirar com as luvas e deixar esfriar.
7. Pesar as cápsulas secas e as duas bandejas (Mg e Mf).
8. Peneiramento grosso (50 a 4,8 mm): pesar o retido de cada peneira e o fundo. A soma confere com Mg.
9. Peneiramento fino (1,2 a 0,075 mm), do mesmo jeito.

**O que vem da norma e o que não vem.** Os números ficam em `NORMA`, no começo de `rules.js`.

| Item | Valor | Origem |
| :--- | :--- | :--- |
| Balança da amostra e do grosso | 5 kg, 0,5 g | Tabela 1, grãos de 5 a 25 mm |
| Balança da porção fina, das cápsulas e dos retidos | 0,01 g | 4.2.4 e 4.4 |
| Porção fina | uns 120 g (aceita de 110 a 130 g) | 4.2.4; a faixa é nossa |
| Umidade | uns 100 g em três cápsulas | 4.2.4 |
| Estufa | 105 °C a 110 °C, até constância de massa | 4.2.3; as 24 h são da prática (menos de 16 h conta como erro) |
| Amostra de 1.000 g | | É a porção que o ensaio 1 separa |
| Agitação de 10 min e 30 min para esfriar | | Prática; a norma não dá tempo |

**Mecânica própria**
- **Pilha:** as peneiras saem da prateleira, até três por vez, e encaixam no fundo na ordem em que foram pegas. Um clique na prateleira guarda a que está na mão. A de cima se pega sozinha; pelo meio ou pelo fundo vai a pilha toda. Fora de ordem ou incompleta, ela avisa e não recebe o solo.
- **Na mão ou no aparelho:** em cada peneiramento, segurar o clique com a pilha tampada na mão, ou levar ao agitador.
- **Lavagem:** peneira com solo só atravessa a sala encaixada num fundo. Nenhuma peneira voa sozinha pela sala: depois de lavada, ela espera na beirada do tanque. A água cai pela malha, junta no fundo, turva com o que sai do solo e escoa pelo ralo.
- **Balança de precisão:** com a cuba vazia no prato, um clique zera. Se ela sair do prato com solo e voltar, a tara continua descontada.
- **Retido de cada peneira:** a pessoa segura o clique e escova, primeiro por baixo da malha, sobre a peneira seguinte, e depois por cima, com a peneira virada na cuba. Depois da leitura, a cuba se esvazia na bacia da amostra e se zera de novo. Peneira vazia guardada anota zero. O caderno calcula o acumulado, que é o que entra na conta da norma.
- **O solo é simulado por tamanho de grão:** cada sacudida passa uma parte para baixo, e o retido vem daí.

**Erros que contam:** tirar da estufa antes de 16 h.

**Contas.** Ms = (Mt − Mg) ÷ (1 + w) + Mg. Grosso: passa = (Ms − Mr) ÷ Ms. Fino: passa = (Mu − Mr (1 + w)) ÷ Mu × N. Mr é o retido acumulado, e N, o que passa em 2,0 mm.

**Simplificado:** a amostra já vem destorroada, como sai do ensaio 1; as bandejas esfriam na bancada, sem dessecador; a constância de massa não se confere com uma segunda pesagem.

**Código.** `lote.js` (contas do solo), `pesagem.js` (balanças), `guia.js` (dica, etapas, textos) e `rules.js` (pilha, agitador, lavagem, estufa).

**Cabe 1 kg na de 2,0 mm?** Cabe: solto, dá uns 700 cm³, ou 2,3 cm de altura numa peneira de 20 cm de diâmetro e 5 cm de aro.

**A conferir com um professor:** a curva da areia argilosa e os 3 % de fino grudado no grosso, que são exemplos.

---

## 7. Sedimentação (`sed`)

**Objetivo.** Completar a curva abaixo de 0,075 mm, medindo a densidade da água com solo enquanto os grãos descem (NBR 7181:2025, 4.3, 5.3, 5.4 e Anexo A).

**Trechos:** Amostra e defloculante; Dispersão; Proveta e banho; Leituras.

**Etapas**
1. Zerar a balança com o béquer vazio e pôr uns 120 g do que passou em 2,0 mm.
2. Medir 125 cm³ de defloculante na proveta de 250 cm³, juntar ao solo e misturar com a bagueta.
3. Deixar 12 h em repouso.
4. Passar ao copo, lavar o béquer com a pisseta, completar até 5 cm da borda e dispersar por 15 min.
5. Passar à proveta de 1.000 cm³, lavar o copo e completar até o traço.
6. Pôr no banho até a temperatura igualar, tirar e agitar por 1 min.
7. Pousar, mergulhar o densímetro e ler aos 30 s, 1 min e 2 min, sem tirar.
8. Guardar o densímetro na água limpa, medir a temperatura e levar a proveta ao banho.
9. Ler aos 4, 8, 15 e 30 min, 1, 2, 4, 8 e 24 h, medindo a temperatura a cada leitura.

**Mecânica própria**
- **Densímetro:** segurar o clique desce; solto perto do ponto, ele flutua. Fundo demais, balança por mais tempo.
- **Leitura:** a haste aparece ampliada, e a pessoa arrasta uma barra até o topo do menisco, de 0,0005 em 0,0005. A primeira leitura mostra onde ele fica; longe dele, a tela avisa uma vez. O valor lido é o que vai para a conta.
- **Relógio:** começa quando a proveta pousa e, nos primeiros minutos, anda como o de verdade. Ele espera pelo densímetro: ninguém perde leitura por demora nem por saltar o tempo.
- **Lugar certo:** antes de igualar a temperatura, a proveta não se agita; antes das três primeiras leituras, ela não volta ao banho. As recusas explicam por quê.
- **Medir líquido:** vista de frente, com a ferramenta à direita e o nível ampliado à esquerda.
- **Suspensão:** a água clareia de cima para baixo e o depósito cresce no fundo, pela mesma conta que gera a leitura.

**Erros que contam:** repouso curto (os finos ficam em grumos e a curva sai baixa); não lavar o béquer; copo cheio demais; passar do traço; densímetro fundo demais; leitura longe do menisco; temperatura que faltou.

**Contas.** d = √(1800 μ ÷ (ρs − 1) × z ÷ t), com μ da Tabela 2. P = (1 ÷ Ms) × ρs ÷ (ρs − 1) × (L − L meio) × 1000 × N. A altura z é `a` nas três primeiras leituras e `a'` nas outras.

**O que vem de outros ensaios:** ρs do 4; umidade higroscópica, N e a parte grossa da curva, do 6.

**Simplificado:** a solução já vem pronta e com o pH certo; a proveta é tampada com rolha, não com a mão; não se mexe com a bagueta enquanto a temperatura iguala; a lavagem final na de 0,075 mm e o peneiramento fino são os do ensaio 6.

**Exemplos nossos, a conferir com um professor:** a parte fina da curva do solo (`fina`, em `soil.js`), a calibração do densímetro (`meio` e `queda`) e a sala a 27,4 °C. A norma pede solo arenoso com 120 g e solo fino com 70 g; usamos 120 g.

**Código.** `contas.js` (fórmulas), `preparo.js` (até a proveta cheia), `leituras.js` (agitar, mergulhar, ler), `guia.js` e `rules.js`.

---

## 8. Compactação Proctor (`pc`)

**Objetivo.** Achar a umidade ótima e a massa específica seca máxima, na energia normal (NBR 7182:2025, cilindro e soquete pequenos, com reúso).

**Trechos:** Montagem do molde; Bandeja e água; Balanças e extrator; Estufa e dessecador.

**Lugar.** Bancada da frente. O molde se monta e desmonta em cima dela; os golpes são no chão, na frente das balanças, sobre uma base de concreto. O extrator fica entre o dessecador e a estufa. A ilha de compactação fica como estava.

**Etapas**
1. Pesar o molde vazio, na balança de 20 kg.
2. Medir a água na proveta e pingar por toda a bandeja, com a mão tampando a boca.
3. Misturar com as mãos até ficar tudo de uma cor só.
4. Montar na bancada: papel-filtro, molde, cilindro complementar e porcas. Pôr ali a primeira camada.
5. Levar o conjunto ao chão. Dar 26 golpes, pôr a segunda camada, golpear, pôr a terceira e golpear.
6. Trazer de volta e desmontar: um clique solta as porcas, outro gira 90° e tira o cilindro complementar.
7. Rasar o topo com a régua, tirar o papel de baixo, virar o molde, rasar a outra face e pesar.
8. Pôr o molde no extrator, o prato de trava em cima, levantar e apertar os tirantes e bombear. Levar o corpo de prova à bandeja, abrir ao meio e tirar duas amostras do centro, uma de cada metade, cada uma numa cápsula.
9. Desmanchar com as mãos, juntar mais 2 % de água e repetir até ter cinco pontos. Depois do primeiro, a tela pergunta se a pessoa quer fazer os outros ou pular para a estufa.
10. Secar as cápsulas por 24 h, esfriar e pesar.

**Energias da norma**

| Energia | Cilindro pequeno, 1.000 cm³ | Cilindro grande, 2.085 cm³ |
| :--- | :--- | :--- |
| Normal | Soquete pequeno, 3 camadas, 26 golpes | Soquete grande, 5 camadas, 12 golpes |
| Intermediária | Soquete grande, 3 camadas, 21 golpes | Soquete grande, 5 camadas, 26 golpes |
| Modificada | Soquete grande, 5 camadas, 27 golpes | Soquete grande, 5 camadas, 55 golpes |

Todas estão em `EduSolosCompactar.ENERGIA`, com as medidas dos cilindros e dos soquetes. O ISC só escolhe outra.

**Mecânica própria**
- **Água:** cada gota molha o lugar onde cai, e o solo escurece ali. Espalhar bem encurta a mistura.
- **Mistura:** segurar o clique e passar o mouse revolve o solo e junta as cores. Parado, não mistura.
- **Golpes:** segurar o clique bate, começando devagar. No mapa à esquerda, a pessoa segura o círculo do soquete e arrasta; as marcas mostram onde já bateu. Soltar pausa. Aos 26, o soquete para; insistir dá golpe a mais.
- **Camada:** o solo solto assenta a cada golpe. As duas primeiras miram um terço do molde; a terceira completa a altura, com menos de 10 mm de sobra.
- **Extrator:** segurando o clique, a alavanca sobe e desce com o mouse. Só a descida empurra; sete inteiras tiram o corpo de prova. Sem o prato de trava, não bombeia. No fim, um clique solta tudo.
- **Densidade:** sai do que a pessoa fez: umidade real, golpes dados e quanto da camada eles cobriram.
- **Curva:** cada ponto aparece no caderno assim que é pesado, vazado, com a umidade calculada pela água. Quando a cápsula seca, ele se enche e passa para o lugar certo.
- **Quantos pontos:** cinco bastam se dois ficarem depois do pico. Senão, a dica pede mais um, até seis.
- **Pular:** os pontos que faltam entram como feitos pela equipe do laboratório, com as cápsulas já secas, e o caderno marca quais são. A pessoa volta com a bandeja na estufa, no fim das 24 h: tirar, esfriar e pesar continuam com ela. O botão também fica no caderno, entre um ponto e outro.

**Erros que contam:** golpes a mais ou concentrados; camadas de alturas muito diferentes; sobra maior que 10 mm; menos de dois pontos num dos lados; estufa fora da faixa. Golpes a menos e golpes na bancada são recusados, com explicação.

**Contas.** ρd = Mu × 100 ÷ (V × (100 + w)). Saturação: ρd = Sr ÷ (w ÷ ρw + Sr ÷ ρs). A ótima é o máximo de uma parábola ajustada aos pontos.

**O que vem de outros ensaios:** a amostra passada em 4,8 mm e seca ao ar, do 1; ρs, do 4.

**Diferente da norma, por decisão sua:** não se risca a camada antes da próxima; a NBR 7182 pede uma leve escarificação.

**Umidade do ponto:** média das duas cápsulas.

**Simplificado:** a parte que passa em 4,8 mm depois de desmanchar não se peneira de novo; o solo não descansa depois de receber água.

**Exemplos nossos, a conferir com um professor:** a curva do solo (`comp`, em `soil.js`: 13,2 % e 1,86 g/cm³), quanto a energia muda a densidade e a ótima presumida de 14 %.

**Código.** `contas.js` (fórmulas), `molde.js` (do molde vazio ao corpo de prova), `solo.js` (bandeja, água e amostra), `guia.js` e `rules.js`. Golpes em `engine/compactar.js`; água em gotas e mistura em `engine/mistura.js`; cápsulas, estufa e dessecador em `engine/capsulas.js`.

---

# Parte 2. Rascunhos

## Ordem sugerida

| Lote | Ensaios | Por quê |
| :--- | :--- | :--- |
| 2 | ISC | Usa quase tudo da compactação, com cilindro e soquete grandes |
| 3 | SPT e frasco de areia | Abrem o pátio. O frasco fecha a história da compactação, no campo |
| 5 | Permeabilidade | O mais simples dos de água |
| 6 | Adensamento, depois expansão e colapso | São quase o mesmo aparelho |
| 7 | Cisalhamento direto e instrumentação | Precisam de mais decisão sua |

## A bancada de Caracterização

O ensaio 5 abriu esta bancada, sem mudar os ensaios 1 a 4. A granulometria usa o mesmo começo.

- `leva: { pic: -40, ... }` passa equipamentos parados para a bancada da frente, e `SYS.FRENTE` posiciona lá os que se usam.
- `labScene(opt, { bench: 'car', active, hide })` põe a sala nas coordenadas do laboratório. `active` tira da vista geral as estações do ensaio, e `hide` esconde o resto que atrapalhar.
- A bancada vai de `x` 60 a 480 e `y` 0 a 90. O ensaio 5 usa a bancada toda.
- A prateleira de cima (`x` 170 a 400, altura de 126 a 181 cm) já tem a série toda: 50, 38, 25, 19, 9,5, 4,8, 2,0, 1,2, 0,6, 0,42, 0,25, 0,15 e 0,075 mm, tampa e fundo.
- O tanque de lavagem está em `x` 570 a 666, `y` 844 a 940, a uns 7 m: 4 s andando, 2 s correndo.

**Teste que protege os outros:** `node testes/rodar.js` tem que continuar passando em todos.

## Sistemas novos que os rascunhos pedem

Cada um entra em `engine/systems.js` e serve a mais de um ensaio. `ritmo` (cadência) e `grafico` já existem, feitos no ensaio 5; `pilha` e `enxague`, no 6; compactar em camadas (`engine/compactar.js`), no 8.

| Sistema | O que faz | Quem usa |
| :--- | :--- | :--- |
| `leitura` | Ler relógio comparador, régua, bureta, densímetro ou mira. Já existe para o speedy | Oito ensaios |
| `prensa` | Avanço lento e contínuo, com leituras em pontos marcados | ISC, cisalhamento, adensamento |
| `serie` | Leituras em tempos marcados, com o relógio saltando de uma à outra | Sedimentação, permeabilidade, adensamento, instrumentação |

**Dados do solo.** Cada perfil de `engine/soil.js` vai precisar de curva granulométrica, umidade ótima e massa específica máxima, ISC, k, parâmetros de adensamento, c′ e φ′. Hoje só há LL, LP, Gs e os passantes em três peneiras.

---

## 9. Índice de Suporte Califórnia (`cbr`)

**Feito em 27/12/2026, versão 44. Falta a pessoa jogar.**

**Objetivo.** Comparar a resistência do solo à de uma brita padrão, e medir quanto ele incha na água.

**Decidido pela pessoa (27/12/2026)**
- Ela molda um corpo de prova, na ótima do ensaio 8. Os outros quatro já estão submersos.
- Energia normal: 5 camadas de 12 golpes, cilindro e soquete grandes.
- Rompe dois: o 3, na ótima, e o 4, com 2 % de água a mais. Os outros vêm da equipe.
- Cinco leituras de expansão à mão, uma por dia. A reta da correção se arrasta no caderno.
- A prensa é automática. Um clique sobe e assenta com 45 N; outro penetra. Ela para em cada leitura, a carga aparece e é só anotada.
- Tanque próprio. Prensa, grelha e tanque ficam na ilha em todos os ensaios.

**Pedido depois da primeira olhada (27/12/2026)**
- Prensa igual à da foto, com a tecla de baixar. As três teclas do indicador funcionam: ▲ assenta, ↵ penetra, ▼ baixa.
- O relógio só vai no corpo de prova dentro do tanque, e sai de lá para a mão. O corpo de prova 4 não sai antes das 96 h do outro.
- Escorre deitado, ainda montado, com a boca um pouco para baixo. A grelha fica na ponta da bancada.
- A sobrecarga é um anel só, em duas metades. Os moldes são de alumínio escovado.
- Papel-filtro na mão: pega-se da pilha, põe-se, e no fim o molde pousa de cabeça para baixo e o papel sai com a mão. Vale no ensaio 8 também.

### Fluxo

1. Pesar o molde. Montar: disco espaçador, papel-filtro, molde, colar, porcas.
2. Primeira camada na bancada, o resto no chão. Depois da segunda, duas amostras da bandeja para a umidade.
3. Soltar, tirar o colar, rasar. O disco fica no prato-base; o molde pousa invertido, o papel sai com a mão, e aí se pesa.
4. Papel novo no prato perfurado, molde invertido em cima, porcas, prato com haste e sobrecarga.
5. Conjunto no tanque, relógio apoiado nele e leitura inicial. Cápsulas na estufa. Leituras em 24, 48, 72 e 96 h; as cápsulas saem no primeiro dia.
6. Relógio fora, 15 min deitado na grelha. O anel abre ao meio, a haste sai para a mão e ele volta.
7. Prensa: assentar, zerar, 14 leituras até 12,70 mm, baixar o prato. Repetir com o corpo de prova 4.
8. Caderno: arrastar a reta nas duas curvas. No fim, ρd, ISC e expansão pela umidade.

**Conta.** ISC = pressão em 2,54 mm ÷ 6,90 MPa, e em 5,08 mm ÷ 10,35 MPa, com a origem corrigida. Vale o maior. Expansão = (final − inicial) ÷ 114,3 mm.

**Erros que contam:** golpes concentrados ou a mais; sobra acima de 10 mm; umidade tirada depois da terceira camada; leitura do relógio que faltou ou ficou longe do ponteiro; estufa fora da faixa ou por menos de 16 h.

**Simplificado:** o solo já vem na umidade ótima e descansado; não há escarificação entre as camadas; a água entra e sai sem se ver; a penetração corre umas 50 vezes mais rápido do que na prensa.

**Números de exemplo, nossos:** resistência, expansão e forma das curvas dos cinco corpos de prova estão em `CPS`, em `ensaios/cbr/contas.js`. O ISC sai perto de 13 % na ótima e 6 % no úmido.

**Código.** `contas.js`, `scene.js`, `molde.js` (até inverter), `expansao.js` (do prato perfurado à grelha), `penetracao.js` (prensa e reta), `guia.js`, `rules.js`, `notebook.js`. Modelos em `models/cbr.js`.

## 10. Permeabilidade (`per`)

**Objetivo.** Medir com que velocidade a água atravessa o solo: k, em cm/s.

**A ideia.** Solo com k acima de 10⁻³ cm/s (areia) vai para **carga constante**: a água entra sempre na mesma altura e se mede o volume que sai. Abaixo disso (argila), **carga variável**: sai tão pouca água que se mede a bureta baixando.

**Apoio lido:** trabalho de conclusão da FAG que seguiu o método B da NBR 14545 de 2000, edição anterior à atual.

**Primeira versão:** só carga variável, com o permeâmetro e a bureta que já existem. A constante entra depois, com o mesmo cilindro.

### Fluxo (carga variável)

1. Medir o corpo de prova: uns 10 cm de diâmetro e 10 de altura.
2. Montar de baixo para cima: tela, areia grossa, filtro e corpo de prova.
3. **Vedar a lateral** com bentonita, em camadas de 2 cm, apertando na medida. Fechar.
4. **Saturar de baixo para cima**, até sair água em cima sem bolhas, e esperar mais 12 h.
5. Encher a bureta e abrir a torneira.
6. Ler a altura em tempos marcados, várias vezes.
7. Medir a temperatura da água.

**Conta.** k = (a × H) ÷ (A × t) × ln(h1 ÷ h2), corrigido para 20 °C pela viscosidade. Aceita quando as leituras seguidas dão valores próximos, sem tendência.

### Mecânica

- **Vedar:** apertar pouco deixa a água passar pelo lado, e apertar demais levanta o corpo de prova. O jogo mostra os dois.
- **Bolhas:** saturar depressa ou por cima prende ar. A pessoa vê as bolhas saindo.
- **Leitura:** menisco da bureta, com a mecânica do ensaio 4.
- **Corte:** o cilindro transparente mostra a frente de água subindo.

**Erros que contam:** vedação ruim, k alto demais; ar preso, k baixo demais; sem corrigir a temperatura.

**Já existe:** célula de acrílico com pedras porosas, bureta com água que desce, régua, cronômetro.
**Falta modelar:** bentonita, tela e filtro, reservatório de nível constante.
**Decidir com a norma:** dimensões, gradiente, número de leituras.

## 11. Adensamento (`ade`)

**Objetivo.** Prever quanto e em quanto tempo uma argila recalca quando recebe carga.

**A ideia.** A argila saturada é uma esponja muito fina. Ao carregar, quem segura primeiro é a água. Ela sai devagar, e só então o solo encolhe. O ensaio aperta uma pastilha de argila e mede esse encolher no tempo.

### Fluxo ✱

1. Talhar o corpo de prova no anel, a partir do bloco indeformado que já existe na sala. Pesar.
2. Montar entre pedras porosas e papel-filtro, na célula. Inundar.
3. Zerar o relógio comparador.
4. **Carregar em estágios, dobrando:** 12,5, 25, 50, 100, 200, 400 e 800 kPa.
5. Em cada estágio, ler em tempos marcados até 24 h.
6. Descarregar em dois ou três estágios.
7. Secar e pesar.

### Mecânica

- **Talhar:** girar o anel e aparar com o fio, sem pressa.
- **Pesos:** pendurar no braço de alavanca, com cuidado para não bater. Batida aparece na curva.
- **Dois estágios na mão, os outros assistidos:** a pessoa carrega e lê o primeiro inteiro e metade do segundo. Depois escolhe a próxima carga e vê a curva se formar.
- **Tempo:** 24 h em cerca de 15 s, com a pastilha encolhendo em corte, ampliada, e a água saindo pelas pedras.

**Contas.** Índice de vazios de cada estágio; curva e × log σ′; tensão de pré-adensamento por Pacheco Silva, com a pessoa traçando as retas; Cc e Cr; cv por Taylor ou Casagrande num estágio.

**Erros que contam:** folga no anel; carga antes de estabilizar; esquecer a inundação.

**Já existe:** prensa de alavanca com célula e relógio.
**Falta modelar:** anel solto, fio e torno de talhar, pesos soltos, papel-filtro.
**Decidir com a norma:** cargas, tempos, quando passar de estágio, dimensões do anel.

## 12. Expansão e colapso (`exp`)

**Objetivo.** Ver o que o solo faz quando molha sob carga: **incha** (argila expansiva) ou **afunda de repente** (solo poroso, colapsível).

**Mesma máquina do 11.** O que muda é a hora da água. Por isso vem depois, e pode virar um modo do adensamento.

### Fluxo ✱

1. Montar o corpo de prova **na umidade natural**, com pedras porosas secas.
2. Aplicar uma carga pequena, de ajuste (uns 10 kPa; valor citado em aula da USP).
3. Escolher o caminho:
   - **Colapso:** carregar até 200 kPa, inundar e medir a queda.
   - **Expansão livre:** inundar já na carga pequena e medir quanto incha.
   - **Pressão de expansão:** inundar e ir somando peso para o relógio não sair do lugar.
4. Calcular a porcentagem de variação da altura.

### Mecânica

- **O momento da água é o ensaio.** A vista fecha em corte: grãos ligados por argila seca, a água chega e a estrutura cede, ou as placas de argila se afastam.
- **Pressão de expansão** é um jogo de equilíbrio: pôr pesos pequenos no tempo certo para o ponteiro ficar parado.
- Duas amostras cegas: uma incha, a outra colapsa. A pessoa classifica no fim.

**Solo.** Precisa de dois perfis novos: argila expansiva e solo colapsível.

**Já existe:** a prensa com a célula inundada.
**Decidir:** a referência. Na busca não apareceu NBR específica. Vale perguntar a um professor de geotecnia qual método a UFCA usa.

## 13. Cisalhamento direto (`cis`)

**Objetivo.** Achar a coesão c′ e o ângulo de atrito φ′.

**Apoio lido:** artigo da Biopdi, fabricante de prensas, sobre a ASTM D3080/D3080M-23e1. Ele afirma que não há NBR para este ensaio. Um site comercial cita uma "NBR 13527", que não consegui confirmar.

**A ideia.** O solo fica numa caixa cortada ao meio na horizontal. Uma força aperta por cima, outra empurra metade da caixa para o lado, até o solo romper no plano do corte.

### Fluxo

1. Moldar o corpo de prova: caixa de 60 × 60 ou 100 × 100 mm, com 20 a 25 mm de altura.
2. Montar, travando as metades com os parafusos.
3. Aplicar a tensão normal e esperar adensar.
4. **Tirar os parafusos e abrir a folga** entre as metades (0,64 mm em solo fino).
5. Cisalhar devagar, na velocidade que o adensamento indicar.
6. Ler força, deslocamento e altura até pelo menos 10 % do lado da caixa.
7. Repetir com outras tensões: **no mínimo três**, como 50, 100 e 200 kPa.

**Conta.** τ = T ÷ A e σ = N ÷ A. A reta dos três pontos dá φ′ (inclinação) e c′ (onde corta o eixo).

### Mecânica

- **Os parafusos são a pegadinha.** Esquecer de tirar faz a prensa medir o aço. É permitido, e a curva sai absurda.
- **Escolher a velocidade:** depressa demais em argila prende água e muda o resultado.
- **Em corte:** a metade de baixo anda, e os grãos no plano sobem uns nos outros (areia compacta) ou se acomodam (areia fofa).
- **Primeiro corpo de prova na mão, os outros mais rápidos.**

**Erros que contam:** parafusos; folga; velocidade; tensões muito próximas entre si.

**Já existe:** prensa com caixa bipartida, anel de carga, dois relógios e pendural.
**Falta modelar:** caixa que desmonta, moldador, pedras porosas.
**Decidir:** areia ou argila na primeira versão. Sugiro areia: seca rápido e ensina o essencial.

## 14. Sondagem SPT (`spt`)

**Objetivo.** Descobrir as camadas do terreno, a resistência de cada metro e o nível d'água.

**Lugar.** Pátio, saindo pela porta. O tripé já está lá.

### Fluxo

1. Locar o furo e montar o tripé.
2. **Primeiro metro com trado ✱**, guardando amostra.
3. Descer o amostrador até o fundo do furo e marcar a haste em **três trechos de 15 cm**.
4. **Golpear:** martelo de 65 kg, queda livre de 75 cm. Contar os golpes de cada trecho.
5. **N = golpes dos 30 cm finais.**
6. Subir, abrir o amostrador, **identificar o solo** e guardar em saco com etiqueta.
7. Avançar o furo com trado até o próximo metro. Abaixo do nível d'água, com **lavagem ✱**.
8. Repetir a cada metro, até o critério de parada.
9. Medir o nível d'água na hora e no dia seguinte ✱.

### Mecânica

- **O golpe:** segurar puxa a corda e o martelo sobe; soltar na marca de 75 cm. Baixo demais dá N alto; não soltar a corda também. A barrinha do mostrador mostra a altura.
- **Contar é da pessoa.** O caderno pede os três números, e o jogo compara com o que aconteceu.
- **Ouvir e ver:** a haste afunda muito por golpe em argila mole e quase nada em areia compacta.
- **Abrir o amostrador** leva à identificação do ensaio 2: cor, tato e plasticidade dizem o nome da camada.
- **Terreno em corte** ao lado, que só revela o que já foi furado.
- **Contra a repetição:** três metros completos na mão. Nos seguintes, a equipe golpeia e a pessoa conta, identifica e decide.

**Terreno.** Sorteado entre três ou quatro perfis, com nível d'água. Exemplo: aterro, argila mole, areia fofa, areia compacta.

**Resultado.** O boletim de sondagem, desenhado metro a metro: profundidade, golpes, N, solo, compacidade ou consistência e nível d'água. É o melhor prêmio deste ensaio: sai um documento de verdade.

**Erros que contam:** altura de queda; contagem; confundir o N com os 45 cm; parar cedo; não medir o nível d'água.

**Já existe:** tripé com roldana, martelo com coxim, guincho, revestimento, tambor de água, haste marcada.
**Falta modelar:** amostrador bipartido que abre, trado, bomba e trépano de lavagem, sacos, medidor de nível d'água.
**Sistema novo:** furar o chão do pátio, com o corte do terreno.
**Decidir com a norma:** critérios de parada (item 5.2.4.2 da NBR 6484) e a tabela de compacidade e consistência, que mudaram em 2020.

## 15. Frasco de areia (`fra`)

**Objetivo.** Conferir, no aterro, se a compactação chegou ao que o laboratório pediu.

**Fecha a história:** GC = ρd do campo ÷ ρd máxima do ensaio 8. O caderno diz se o aterro passa.

**A ideia.** Não dá para medir o volume de um buraco torto. Então se enche o buraco com uma areia de densidade conhecida: a massa que entrou dá o volume.

### Fluxo

1. **Calibrar:** a areia que enche o cone e a densidade dela, num cilindro de volume conhecido.
2. Nivelar o terreno e assentar a placa com furo.
3. **Cavar** uns 15 cm ✱, guardando **todo** o solo.
4. Pesar o frasco cheio, virar sobre a placa e abrir a válvula até a areia parar.
5. Fechar e pesar o que sobrou.
6. Pesar o solo tirado e medir a umidade. O speedy do ensaio 3 serve no campo.

**Conta.** Volume = (areia que saiu − areia do cone) ÷ densidade da areia. ρ = solo ÷ volume. ρd = ρ ÷ (1 + w).

### Mecânica

- **Cavar:** talhadeira e concha. A malha da placa serve: aqui ela perde solo em vez de ganhar.
- **Grão perdido fora da bandeja** é erro silencioso: o jogo registra e mostra no fim.
- **A areia descendo** no frasco transparente, com a pessoa decidindo quando parou.
- **Não pisar perto:** andar ou mexer durante o escoamento adensa a areia.

**Já existe:** frasco com cone e válvula, placa, furo, saco.
**Falta modelar:** talhadeira, marreta, cilindro de calibração, balança de campo.
**Decidir com a norma:** tamanho do furo e granulometria da areia. O DNER-ME 092/94 usa de 0,6 a 0,8 mm.

## 16. Instrumentação de campo (`ins`)

**O que ele faz.** Não é um ensaio de amostra. É **acompanhar uma obra no tempo** e decidir com base nas leituras.

**Proposta.** Um aterro de estrada sobre argila mole, no pátio. A pessoa instala os instrumentos, a obra sobe em etapas e, a cada visita, ela lê, desenha e decide: subir mais uma camada, esperar ou parar.

| Instrumento | Responde | Como se lê |
| :--- | :--- | :--- |
| **Placa de recalque** | Quanto o terreno afundou sob o aterro | Nível óptico na haste da placa |
| **Marco superficial** | Quanto a superfície se moveu | Nível óptico no pino |
| **Piezômetro de Casagrande** | Quanta pressão de água ainda há no solo | Sonda que apita ao tocar a água no tubo |
| **Inclinômetro** (segunda versão) | Se o aterro está escorregando de lado | Sonda descida no tubo, a cada meio metro ✱ |

### Fluxo

1. **Instalar antes do aterro:** assentar a placa sobre o terreno e montar a haste. Furar, pôr a ponta do piezômetro, envolver com areia e vedar com bentonita ✱.
2. **Leitura zero.** Sem ela, nada depois tem valor.
3. Subir a primeira camada.
4. **A cada visita:** nivelar o aparelho, visar a referência fixa, visar cada ponto e medir a água.
5. Ver as curvas: recalque pelo tempo e pressão de água pelo tempo.
6. **Decidir.** A pressão de água caiu? Sobe outra camada. Subiu demais? Espera.
7. No fim, estimar o recalque final pelo método de Asaoka e dizer quando a obra pode ser pavimentada.

### Mecânica

- **Nível óptico:** calar a bolha girando os três parafusos e ler a mira pela luneta. É o gesto central, e serve a outros ensaios.
- **Sonda no tubo:** descer devagar até apitar. Como o menisco: passar do ponto e voltar.
- **O tempo é o tabuleiro:** semanas por salto, com o aterro afundando em corte.
- **Risco:** subir rápido demais faz aparecer trinca e, por fim, ruptura. É a consequência mais clara de todo o laboratório.

**Contas.** Recalque = cota inicial − cota atual. Pressão de água pela altura no tubo.

**Já existe:** marco com pino, tripé com nível óptico, piezômetro em corte com água, placa com haste.
**Falta modelar:** mira graduada, sonda de nível d'água, aterro em camadas.
**Decidir:** se entram só placa e piezômetro na primeira versão. Sugiro que sim: já contam a história inteira do adensamento, em tamanho real.

---

## O que preciso de você

1. **Normas:** 6459, 7180, 7181, 7182, 9895 e DNIT 172/2016 já vieram. Faltam as dos ensaios depois do CBR. Não vão para o repositório.
2. **A pasta da versão 14**, se ainda existir, com o ensaio de peneiramento.
3. **Fotos** do Casagrande elétrico, para conferir o modelo, e do soquete da UFCA, se houver.
4. **Um professor** para os de água, expansão e cisalhamento: qual método a UFCA usa e o que o aluno mais erra.

## Fontes consultadas

- NBR 6459:2025, NBR 7180:2025 e NBR 7181:2025, nos arquivos que você mandou. As duas primeiras, lidas para o ensaio 5; a 7181, para o ensaio 6.
- [DNER-ME 122/94, limite de liquidez](https://www.gov.br/dnit/pt-br/assuntos/planejamento-e-pesquisa/ipr/coletanea-de-normas/coletanea-de-normas/metodo-de-ensaio-me/dner_me_122_94-1.pdf), [DNER-ME 082/94, limite de plasticidade](https://www.gov.br/dnit/pt-br/assuntos/planejamento-e-pesquisa/ipr/coletanea-de-normas/coletanea-de-normas/metodo-de-ensaio-me/dner_me_082_94-1.pdf) e [DNER-ME 162/94, compactação](https://www.gov.br/dnit/pt-br/assuntos/planejamento-e-pesquisa/ipr/coletanea-de-normas/coletanea-de-normas/metodo-de-ensaio-me/dner_me_162_94-1.pdf), lidos.
- [FAG, permeabilidade pelo método B da NBR 14545](https://www2.fag.edu.br/coopex/arquivos/producao/148098606058460dcc2cdd2.pdf), lido em parte.
- [Biopdi, cisalhamento direto](https://biopdi.com.br/artigos/ensaio-de-cisalhamento-direto/), lido.
- Situação das normas: [NBR 6459](https://www.normas.com.br/visualizar/abnt-nbr-nm/1966/abnt-nbr6459-solos-determinacao-do-limite-de-liquidez), [NBR 7181](https://www.normas.com.br/visualizar/abnt-nbr-nm/1968/abnt-nbr7181-solo-analise-granulometrica), [NBR 7182](https://www.target.com.br/produtos/normas-tecnicas/27933/nbr7182-solos-ensaio-de-compactacao), [NBR 7185](https://www.normas.com.br/visualizar/abnt-nbr-nm/2088/abnt-nbr7185-solos-determinacao-da-massa-especifica-aparente-in-situ-com-emprego-de-frasco-de-areia), [NBR 6484](https://www.normas.com.br/visualizar/abnt-nbr-nm/2743/abnt-nbr6484-solo-sondagem-de-simples-reconhecimento-com-spt-metodo-de-ensaio) e [NBR 16853](https://www.normas.com.br/visualizar/abnt-nbr-nm/12687/abnt-nbr16853-solo-ensaio-de-adensamento-unidimensional), pelo resumo da busca.
