# Os ensaios do EduSolos 3D

Como estão feitos os ensaios 1 a 4 e o rascunho dos outros 12. Os rascunhos existem para começar a modelar e a jogar; **a norma decide o final**.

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
| 5 | `lim` | Limites de liquidez e plasticidade | NBR 6459 e NBR 7180, 09/2025 | Rascunho |
| 6 | `pen` | Granulometria por peneiramento | NBR 7181, 01/2025, com errata de 12/2025 | Rascunho |
| 7 | `sed` | Sedimentação | NBR 7181, 01/2025, com errata de 12/2025 | Rascunho |
| 8 | `pc` | Compactação Proctor | NBR 7182, 02/2025 | Rascunho |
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
- **Arquivos:** `scene.js` posiciona, `rules.js` decide (em partes nos ensaios 1 e 3), `notebook.js` mostra e `index.js` liga à casca.
- **Lugar:** os quatro primeiros usam a bancada da frente (450 cm; nos ensaios 2 e 3, os aparelhos ocupam os primeiros 330).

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
4. Abrir a porta, pôr as cápsulas uma a uma, fechar e deixar de 16 h a 24 h.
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

**Trechos:** Amostras e torrões; Placa e pia; Provetas.

**Testes, em cada amostra**
1. Cor e aspecto: pegar um punhado.
2. Tato: esfregar, com vista ampliada. Mesmo pouco já vale.
3. Plasticidade e dilatância: pôr solo na placa, molhar, amassar com a espátula, sacudir e lavar na pia.
4. Resistência a seco: apertar um torrão.
5. Sedimentação: pôr solo na proveta, agitar e esperar.

| Teste | Areia | Silte | Argila |
| :--- | :--- | :--- | :--- |
| Placa | A água entra logo | Aflora ao sacudir | Fica por cima, turva |
| Lavar | Sai toda | Deixa resíduo leve | Só sai com o pano |
| Torrão | Não forma | Quebra fácil | Resiste |
| Proveta | Clareia em segundos | Em minutos | Fica turva por horas |

**Mecânicas próprias**
- **Placa simulada** (`engine/soil-plate.js`): 39 × 39 pontos com altura de solo, água nos poros, água livre, turbidez e quanto foi amassado. A água se conserva.
- **Provetas** (`EduSolosSystems.column`): cada tamanho de grão cai na sua velocidade. O relógio anda devagar enquanto decanta, e saltos de até 12 h são vistos acontecer.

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

# Parte 2. Rascunhos

## Ordem sugerida

| Lote | Ensaios | Por quê |
| :--- | :--- | :--- |
| 1 | Limites, depois granulometria | Abrem a bancada de Caracterização. Reaproveitam solo, cápsulas, estufa e peneiras |
| 2 | Compactação, depois ISC | O corpo de prova da compactação é o começo do ISC |
| 3 | SPT e frasco de areia | Abrem o pátio. O frasco fecha a história da compactação, no campo |
| 4 | Sedimentação | Completa a granulometria e usa a decantação que já existe |
| 5 | Permeabilidade | O mais simples dos de água |
| 6 | Adensamento, depois expansão e colapso | São quase o mesmo aparelho |
| 7 | Cisalhamento direto e instrumentação | Precisam de mais decisão sua |

## A bancada de Caracterização

Limites e granulometria vão para a bancada de verdade, sem mudar os ensaios 1 a 4.

- O motor já aceita `frame: 'lab'`: a sala usa as coordenadas do laboratório e a bancada fica no lugar. Montei essa sala num teste e ela abre, mas falta jogar nela.
- Na bancada (`x` 60 a 480, `y` 0 a 90) estão hoje: massa específica em 60 a 145, limites em 149 a 286, agitador em 299 a 334 e sedimentação em 350 a 456.
- Cada ensaio tira do lugar **só o que é dele** (`active` e `hide`) e monta a versão jogável ali. O resto fica parado e bloqueado.
- A prateleira de cima (`x` 170 a 400, altura de 126 a 181 cm) já tem a série toda: 50, 38, 25, 19, 9,5, 4,8, 2,0, 1,2, 0,6, 0,42, 0,25, 0,15 e 0,075 mm, tampa e fundo.
- O tanque de lavagem está em `x` 570 a 666, `y` 844 a 940, a uns 7 m: 4 s andando, 2 s correndo.
- `labScene` monta hoje só a bancada da frente. Precisa de uma opção para a de Caracterização, que serve aos dois.
- A estufa e o dessecador do ensaio 1 precisam estar ao alcance. A saída mais simples é uma estufa pequena na ponta da bancada.

**Teste que protege os outros:** `node testes/rodar.js` tem que continuar passando nos quatro.

## Sistemas novos que os rascunhos pedem

Cada um entra em `engine/systems.js` e serve a mais de um ensaio.

| Sistema | O que faz | Quem usa |
| :--- | :--- | :--- |
| `ritmo` | Gesto repetido numa cadência: mostra se está lento, no ponto ou rápido, e conta | Casagrande, rolinho, soquete, martelo |
| `grafico` | Gráfico no caderno com pontos, reta ou curva e escala logarítmica | Quase todos |
| `pilha` | Empilhar, travar e desmontar peças em ordem | Peneiras, cilindros, células |
| `camadas` | Encher e compactar em camadas, com altura e golpes de cada uma | Compactação, ISC |
| `leitura` | Ler relógio comparador, régua, bureta, densímetro ou mira. Já existe para o speedy | Oito ensaios |
| `prensa` | Avanço lento e contínuo, com leituras em pontos marcados | ISC, cisalhamento, adensamento |
| `serie` | Leituras em tempos marcados, com o relógio saltando de uma à outra | Sedimentação, permeabilidade, adensamento, instrumentação |

**Dados do solo.** Cada perfil de `engine/soil.js` vai precisar de curva granulométrica, umidade ótima e massa específica máxima, ISC, k, parâmetros de adensamento, c′ e φ′. Hoje só há LL, LP, Gs e os passantes em três peneiras.

---

## 5. Limites de liquidez e plasticidade (`lim`)

**Objetivo.** Achar LL e LP e, com eles, IP = LL − LP.

**Apoio lido:** DNER-ME 122/94 e DNER-ME 082/94.

### Os aparelhos

**O de hoje está grande demais.** Ele foi ampliado 1,7 vez para aparecer na vista geral: 43 × 32 × 24 cm com a manivela, e uma concha de 18 cm. A concha de verdade tem uns 9 cm ✱.

- **Proposta:** escala 1,1 no ensaio, 35 % menor. A concha fica com uns 12 cm: perto do real e ainda boa de ver.
- Fazer a peça em `models/ensaios-car.js`, com a escala como opção. A vista geral pode continuar com a grande.

| | Manual | Automático |
| :--- | :--- | :--- |
| Como golpeia | A pessoa gira, segurando o clique no ritmo | Liga no botão e golpeia sozinho |
| O que se decide | A cadência e a hora de parar | Só a hora de parar |
| Contagem | A pessoa acompanha o contador | O visor conta |
| Erro possível | Ritmo fora de 2 golpes por segundo | Demorar a desligar |

A preparação e a ranhura são iguais nos dois. A pessoa escolhe em qual golpear, e o caderno registra. Confira se a NBR aceita o motorizado.

### Liquidez

1. **Amostra:** 70 g do que passou em 0,42 mm.
2. **Calibrar a queda** em 1 cm, com o cabo do cinzel. É rápido e ensina; pode já vir pronto na primeira versão.
3. **Misturar:** 15 a 20 cm³ de água e espatular de 15 a 30 min, mais tempo se for argiloso. Depois, de 1 a 3 cm³ por vez.
4. **Encher a concha** em cerca de 2/3, com 1 cm na parte mais alta, e alisar.
5. **Abrir a ranhura** com o cinzel. Argila: uma passada. Areia: várias, aprofundando.
6. **Golpear** a 2 voltas por segundo até a ranhura fechar em 1 cm.
7. **Tirar solo** do trecho que fechou, pôr na cápsula, pesar e secar.
8. **Repetir** com mais água, pelo menos mais três vezes, com pontos entre 15 e 35 golpes.

**Conta.** Umidade por golpes, com golpes em escala logarítmica. LL é a umidade da reta em 25 golpes, arredondada ao inteiro.

**Conta de um ponto** (método expedito do DNER, entre 20 e 30 golpes): LL = h × (N ÷ 25)^0,156. Serve para o jogo calcular quantos golpes cada umidade dá.

### Plasticidade

1. Separar uns 20 g da massa plástica (a NBR pode pedir 10 g ✱).
2. **Rolar** na placa de vidro fosca, de 80 a 90 vezes por minuto.
3. Comparar com o gabarito de 3 mm.
4. Chegou a 3 mm sem quebrar: juntar, amassar e rolar de novo.
5. **Fragmentou em 3 mm:** pesar os pedaços e secar.
6. Repetir até três valores próximos da média (até 5 % dela ✱).

### Mecânica

- **Água:** pisseta segurando o clique, como na placa do ensaio 2. O solo muda de brilho e consistência.
- **Ranhura:** a malha da placa ganha o corte. Os golpes aproximam as bordas aos poucos, e a pessoa vê fechar 1 cm.
- **Rolinho:** mover o mouse para a frente e para trás. O diâmetro cai, a umidade também, e trincas avisam o fim.
- **Tempo:** a estufa entra uma vez, com todas as cápsulas juntas.

**Erros que contam:** golpear fora do ritmo; tirar solo de outro trecho; pontos todos do mesmo lado de 25; rolinho grosso demais ou fino demais.

**Já existe:** aparelho, cinzel, placa de vidro com gabarito, cápsulas, espátula, pisseta, balança, estufa.
**Falta modelar:** aparelho motorizado, cápsula de porcelana de 500 mL.
**Decidir com a norma:** massa do LP, tolerância das repetições, número de pontos, motorizado.

## 6. Granulometria por peneiramento (`pen`)

**Objetivo.** Traçar a curva granulométrica da parte grossa e da fina.

**O que já foi decidido.** A versão 14 teve este ensaio, fora desta cópia. Valem como ponto de partida: 1.000 g ± 20 g; 10 % do fino em torrões; 10 min de agitação por jogo; 0,2 % dos grãos presos em cada tela. Se você ainda tiver aquela pasta, dá para recuperar modelos e regras.

**Lugar.** Bancada de Caracterização. Peneiras **pegas da prateleira**, lavagem no **tanque da sala**.

### Fluxo

1. Pesar a amostra seca ao ar e separar três cápsulas para a umidade.
2. Passar na peneira de 2,0 mm, desfazendo torrões.
3. **Lavar o retido** no tanque, até a água sair limpa, e secar.
4. **Montar o jogo grosso:** fundo, 2,0, 4,8, 9,5, 19, 25, 38 e 50 mm, tampa.
5. Peneirar e pesar o retido em cada uma.
6. Do que passou em 2,0 mm, separar uns 120 g ✱ e **lavar na 0,075 mm**. Secar.
7. **Montar o jogo fino:** fundo, 0,075, 0,15, 0,25, 0,42, 0,6 e 1,2 mm, tampa.
8. Peneirar e pesar de novo.

### Na mão ou no aparelho

| | Na mão | Agitador |
| :--- | :--- | :--- |
| Como | Uma peneira por vez, com fundo e tampa, como no ensaio 1 | O jogo montado, preso e ligado |
| Tempo do aluno | Mais longo, um gesto por peneira | Curto, mas exige montar certo |
| Erro possível | Parar antes de terminar de passar | Ordem trocada, falta de fundo ou tampa, pouco tempo |

A pessoa escolhe em cada jogo. No agitador, a pilha fica transparente em corte enquanto vibra, e dá para ver os grãos descendo.

### Mecânica

- **Montar a pilha:** cada peneira encaixa na de baixo, com holograma. Ordem errada é permitida: o aluno vê a pilha não separar e desmonta.
- **Lavar:** segurar a peneira sob a torneira, movendo. A água sai barrenta e vai clareando. Reaproveita a turbidez da placa.
- **Pesar em série:** despejar cada retido na mesma bandeja, zerando entre eles. É repetitivo: oferecer "pesar os próximos" depois de três feitos à mão.

**Contas.** Porcentagem que passa em cada peneira, corrigida pela umidade e pela proporção que passou em 2,0 mm. A curva aparece no caderno conforme pesa.

**Erros que contam:** não lavar, que faz os finos sumirem da conta; não desfazer torrões; soma dos retidos longe da massa inicial.

**Já existe:** série completa na prateleira, agitador, tampa, fundo, escova, bandeja de pesagem, balança, tanque.
**Falta modelar:** nada essencial.
**Decidir com a norma:** massas mínimas por tamanho de grão, tempo de agitação, perda aceita.

**Cuidado.** O agitador da vista geral mostra uma peneira de 0,30 mm, que é da série rodoviária. A da NBR é 0,25.

## 7. Sedimentação (`sed`)

**Objetivo.** Completar a curva abaixo de 0,075 mm, medindo a densidade da água com solo enquanto os grãos descem.

**A ideia, em uma frase.** Grão grande cai rápido, pequeno cai devagar: a densidade num certo tempo diz quanto ainda há em suspensão, e de que tamanho.

### Fluxo ✱

1. Pesar uns 70 g (solo argiloso) ou 120 g (arenoso) do que passou em 2,0 mm.
2. Pôr em defloculante (hexametafosfato de sódio) por 12 h.
3. Dispersar no copo do dispersor.
4. Passar à proveta e completar 1.000 mL.
5. Agitar por 1 min, tampando com a mão, e pousar.
6. **Ler o densímetro** em 30 s, 1 e 2 min, sem tirar; depois em 4, 8, 15 e 30 min, 1, 2, 4, 8 e 24 h, pondo e tirando com cuidado.
7. Medir a temperatura a cada leitura.
8. Lavar na 0,075 mm, secar e seguir para o jogo fino do ensaio 6.

### Mecânica

- **Agitar:** já existe na proveta do ensaio 2.
- **Densímetro:** descer devagar. Soltar de uma vez faz balançar e atrasa a leitura.
- **Leitura:** a pessoa lê a haste na superfície, como o ponteiro do speedy.
- **Tempo:** as três primeiras leituras em tempo real acelerado; as outras, por saltos vistos acontecer.
- **A coluna** usa `EduSolosSystems.column` com a curva do solo: o que se vê e o que se lê saem da mesma conta.

**Contas.** Lei de Stokes para o diâmetro; porcentagem em suspensão pela leitura corrigida (temperatura e defloculante).

**Erros que contam:** sem defloculante, os grãos grudam e a curva sai grossa; leitura fora do tempo; densímetro mergulhado bruscamente.

**Já existe:** duas provetas de 1.000 mL, densímetro, banho, dispersor, termômetro.
**Falta modelar:** frasco de defloculante.
**Decidir com a norma:** concentração e volume do defloculante, massas, tempos e correções. O ensaio 6 pode continuar daqui: vale decidir se são dois ensaios ou um com duas partes.

## 8. Compactação Proctor (`pc`)

**Objetivo.** Achar a umidade ótima e a massa específica seca máxima, numa certa energia.

**Apoio lido:** DNER-ME 162/94, que usa o cilindro grande. A versão pequena é ✱.

**Lugar.** Ilha de compactação. O cilindro fica no chão, sobre base firme: a pessoa olha de cima.

| Energia | Cilindro pequeno ✱ | Cilindro grande (DNER) |
| :--- | :--- | :--- |
| Soquete | 2,5 kg, queda de 30,5 cm | 4,536 kg, queda de 45,72 cm |
| Normal | 3 camadas, 26 golpes | 5 camadas, 12 golpes |
| Intermediária | outra combinação da NBR | 5 camadas, 26 golpes |
| Modificada | outra combinação da NBR | 5 camadas, 55 golpes |

**Primeira versão:** cilindro pequeno, energia normal, com reúso do solo. É o que o ensaio 1 já prepara (3 kg que passam em 4,8 mm) e o molde e o soquete já existem (10 × 12,7 cm; 2,5 kg).

### Fluxo

1. Pesar o cilindro sem o colarinho.
2. Juntar água ao solo, uns 5 pontos abaixo da ótima ✱, e misturar.
3. Pôr a primeira camada e golpear, espalhando os golpes. Riscar a superfície e repetir.
4. Tirar o colarinho, rasar com a régua e pesar.
5. Extrair, abrir ao meio e tirar solo do centro para a umidade.
6. Desmanchar, juntar mais água (uns 2 pontos) e repetir. **No mínimo cinco pontos**, com dois de cada lado da ótima ✱.

### Mecânica

- **Umidade:** a pessoa aperta um punhado. Solto, no ponto ou grudando na mão. É o teste de campo, e ensina a prever.
- **Golpes:** segurar o clique levanta o soquete; soltar no alto deixa cair. O cursor escolhe onde bate. Golpes no mesmo lugar compactam mal.
- **Para não cansar:** a primeira camada é na mão. Depois, segurar o clique repete no ritmo da pessoa. Do segundo ponto em diante, pode usar o soquete mecânico.
- **Altura de cada camada:** sobra demais ou de menos aparece ao tirar o colarinho.
- **Curva:** cada ponto surge no caderno, com a linha de saturação. A pessoa decide se precisa de mais um.

**Contas.** ρd = ρ ÷ (1 + w). Máximo da curva ajustada aos pontos.

**Erros que contam:** golpes a mais ou a menos; camadas desiguais; pontos de um lado só; umidade tirada da borda; reúso de solo que se quebra.

**Já existe:** molde com colarinho, soquete, bandeja com alças, balança de 20 kg, repartidor, pisseta.
**Falta modelar:** régua biselada, extrator, proveta de água.
**Decidir com a norma:** tabela de energias, reúso, tolerância de altura.

## 9. Índice de Suporte Califórnia (`cbr`)

**Objetivo.** Comparar a resistência do solo à de uma brita padrão, e medir a expansão em água.

**Depende do 8:** usa a umidade ótima. No cilindro grande, com disco espaçador de 6,35 cm (medida lida no DNER-ME 162/94), 5 camadas e 12, 26 ou 55 golpes.

### Fluxo

1. Compactar os corpos de prova, na ótima e em volta dela.
2. Inverter o cilindro, tirar o disco e pôr sobrecarga de 4,54 kg ✱ e o extensômetro.
3. **Imersão por 4 dias ✱**, lendo a expansão a cada 24 h.
4. Escorrer 15 min ✱.
5. Levar à prensa: pistão de uns 5 cm a 1,27 mm/min ✱.
6. Ler a carga em penetrações marcadas, até 12,7 mm ✱.
7. Traçar pressão por penetração e corrigir a curva, se começar para cima.

**Conta.** ISC = pressão em 2,54 mm ÷ 6,90 MPa, e em 5,08 mm ÷ 10,35 MPa. Vale o maior.

### Mecânica

- **Zerar:** encostar o pistão girando o volante, com pouca carga. Encostar demais estraga o começo.
- **Penetrar:** manter a velocidade com a manivela, guiada pela borda verde, ou ligar o motor.
- **Ler:** dois relógios, penetração e carga. A pessoa anota quatro ou cinco pontos; o resto entra sozinho.
- **Imersão:** o tempo passa à vista, com o solo inchando e o ponteiro andando.

**Erros que contam:** sem sobrecarga; imersão curta; velocidade errada; curva sem correção.

**Já existe:** prensa com anel e relógios, molde com sobrecarga.
**Falta modelar:** disco espaçador, prato perfurado com haste, tripé do extensômetro, tanque de imersão.
**Decidir com a norma:** quantos corpos de prova, tolerâncias, método da correção.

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

- **O golpe:** segurar puxa a corda e o martelo sobe; soltar na marca de 75 cm. Baixo demais dá N alto; não soltar a corda também. A borda verde mostra a altura.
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

1. **Normas:** a NBR do ensaio que vier primeiro. Para o lote 1, a 6459, a 7180 e a 7181. Não vão para o repositório.
2. **A pasta da versão 14**, se ainda existir, com o ensaio de peneiramento.
3. **Fotos** do Casagrande motorizado e do soquete da UFCA, se houver.
4. **Um professor** para os de água, expansão e cisalhamento: qual método a UFCA usa e o que o aluno mais erra.

## Fontes consultadas

- [DNER-ME 122/94, limite de liquidez](https://www.gov.br/dnit/pt-br/assuntos/planejamento-e-pesquisa/ipr/coletanea-de-normas/coletanea-de-normas/metodo-de-ensaio-me/dner_me_122_94-1.pdf), [DNER-ME 082/94, limite de plasticidade](https://www.gov.br/dnit/pt-br/assuntos/planejamento-e-pesquisa/ipr/coletanea-de-normas/coletanea-de-normas/metodo-de-ensaio-me/dner_me_082_94-1.pdf) e [DNER-ME 162/94, compactação](https://www.gov.br/dnit/pt-br/assuntos/planejamento-e-pesquisa/ipr/coletanea-de-normas/coletanea-de-normas/metodo-de-ensaio-me/dner_me_162_94-1.pdf), lidos.
- [FAG, permeabilidade pelo método B da NBR 14545](https://www2.fag.edu.br/coopex/arquivos/producao/148098606058460dcc2cdd2.pdf), lido em parte.
- [Biopdi, cisalhamento direto](https://biopdi.com.br/artigos/ensaio-de-cisalhamento-direto/), lido.
- Situação das normas: [NBR 6459](https://www.normas.com.br/visualizar/abnt-nbr-nm/1966/abnt-nbr6459-solos-determinacao-do-limite-de-liquidez), [NBR 7181](https://www.normas.com.br/visualizar/abnt-nbr-nm/1968/abnt-nbr7181-solo-analise-granulometrica), [NBR 7182](https://www.target.com.br/produtos/normas-tecnicas/27933/nbr7182-solos-ensaio-de-compactacao), [NBR 7185](https://www.normas.com.br/visualizar/abnt-nbr-nm/2088/abnt-nbr7185-solos-determinacao-da-massa-especifica-aparente-in-situ-com-emprego-de-frasco-de-areia), [NBR 6484](https://www.normas.com.br/visualizar/abnt-nbr-nm/2743/abnt-nbr6484-solo-sondagem-de-simples-reconhecimento-com-spt-metodo-de-ensaio) e [NBR 16853](https://www.normas.com.br/visualizar/abnt-nbr-nm/12687/abnt-nbr16853-solo-ensaio-de-adensamento-unidimensional), pelo resumo da busca.
