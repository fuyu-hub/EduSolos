> **Histórico.** Documento superado, guardado só como registro. Não descreve o app atual: veja `docs/README.md`.

# Índices e limites: correções e regras

Testado em https://dev.edusolos.pages.dev/indices-limites em 17/12/2026, com leitura do código publicado.

## 1. O que corrigir

| # | Problema | Como repetir | Correção |
|---|---|---|---|
| 1 | O desvio do LP é comparado em pontos, e não em relação à média. Valores muito distantes passam como bons | LP com 20%, 15,8%, 15,3% e 15,4%: o site mostra desvio de 3,4% e aceita. O correto é cerca de 20% da média | `abs(w − média) / média ≤ 5%` |
| 2 | Digitar a umidade muda o resultado. A massa seca é recalculada com uma casa decimal | Úmido 15,2, tara 5,0, w = 16,35: a massa seca vira 13,8, que equivale a 15,9% | Guardar a umidade digitada e usá-la direto. Nas telas novas, a pessoa escolhe entre "Massas" e "Só umidade" |
| 3 | A saturação é cortada em 100% e esconde dado errado | Exemplo da argila com massa úmida de 200: dá 112%, o site mostra 100%, e sólidos mais água somam 105% no diagrama | Mostrar o valor calculado e avisar |
| 4 | Os erros só aparecem na aba "Todos os Resultados". Nas outras, tudo vira "—" sem explicação | Massa seca maior que a úmida | Mensagem no campo com problema |
| 5 | Pontos fora de 15 a 35 golpes são marcados em vermelho, mas entram na reta do LL | Qualquer exemplo: todos têm um ponto com 10 ou 12 golpes | Mostrar no gráfico e deixar fora da reta |
| 6 | Compacidade relativa vira "—" sem explicação | e fora da faixa entre mínimo e máximo, mínimo maior que máximo ou solo com LP | Dizer o motivo |
| 7 | A contagem "5/5" inclui pontos fora da faixa e com golpes repetidos | Exemplo da argila | Contar só os válidos, e pedir 2 acima e 2 abaixo de 25 |
| 8 | O ponto vermelho do LL fica fora da reta, porque usa o valor arredondado | Compare a reta em 25 golpes com o ponto | Usar o valor sem arredondar no desenho e o inteiro no texto |
| 9 | A legenda cobre a reta e parte dos pontos | Aba do LL em 1440 px | Rótulo ao lado do ponto, sem caixa |
| 10 | Recarregar a página apaga tudo | F5 com dados preenchidos | Salvar em `localStorage` |
| 11 | Resultados com ponto decimal | Todos | Vírgula |
| 12 | Não há como registrar solo não plástico | – | Opção "não plástico" na etapa do LP |
| 13 | γw é fixo em 10 na tela, mas pode ser mudado ao criar um exemplo | Criar Exemplo | Campo na própria etapa |
| 14 | As explicações citam NBR 6459:2016 e 7180:2016 em alguns lugares e 2025 em outros | Textos de ajuda do LL e do LP | Uma edição só |

## 2. Exemplos atuais com problema

| Exemplo | Problema |
|---|---|
| Argila Mole Alta Plasticidade | A descrição diz "consistência muito mole", mas o IC dá 0,90, que é rija. A umidade de 20% é baixa demais |
| Solo Orgânico Mole | LL 106 e LP 15 dão IP acima da linha U da carta de plasticidade, combinação que não ocorre em solo natural. O IC dá "Média", e não mole |
| Areia Argilosa Pouco Plástica | A descrição diz "baixa plasticidade", mas o IP de 16 é classificado como média |

A janela diz "dados reais de ensaio". Se não forem, troque o texto.

## 3. Regras usadas nas telas novas

- **LL:** reta `w = A · log10(N) + B` por mínimos quadrados, só com pontos de 15 a 35 golpes. LL é o valor em N = 25, arredondado. Com menos de 5 pontos, aparece como provisório. Se a reta sobe, não há resultado.
- **LP:** média de pelo menos 3 valores a até 5% da média. Com mais de 3 valores, o mais distante sai e a média é refeita, até sobrarem 3.
- **IP e IC:** usam LL e LP inteiros. Se o LP for maior que o LL, não há resultado e a tela explica.
- **Compacidade relativa:** só sem LP e com e entre o mínimo e o máximo.
- **Classificações:** as mesmas faixas do site atual.

Base dos critérios: um guia de laboratório do Serviço Geológico do Brasil pede no mínimo 5 pontos no LL, dois acima e dois abaixo de 25 golpes, e LP com valores a até 5% da média (https://rigeo.sgb.gov.br/server/api/core/bitstreams/892bbeed-103b-4c79-b5ec-6f42a709b004/content). **Não consultei o texto das NBR 6459 e 7180 de 2025. Confira esses números nelas.** O descarte do valor mais distante no LP foi escolha minha.

## 4. Exemplos corrigidos

Dados fictícios. Massas em g e volume em cm³, com γw = 10 kN/m³. Servem também para testar o cálculo.

### Areia argilosa

| Gs | Volume | Úmido + tara | Seco + tara | Tara |
|---|---|---|---|---|
| 2,65 | 100 | 194,60 | 175,70 | 18,00 |

| Golpes | Úmido + tara | Seco + tara | Tara |
|---|---|---|---|
| 33 | 27,12 | 22,58 | 10,12 |
| 28 | 26,09 | 21,70 | 9,87 |
| 24 | 28,50 | 23,47 | 10,35 |
| 20 | 26,84 | 22,11 | 10,04 |
| 16 | 26,18 | 21,47 | 9,93 |

| LP: úmido + tara | Seco + tara | Tara |
|---|---|---|
| 12,18 | 11,23 | 6,41 |
| 12,48 | 11,44 | 6,28 |
| 12,50 | 11,50 | 6,53 |

Resultado esperado: w 12,0%; e 0,68; S 46,7%; LL 38; LP 20; IP 18 (média); IC 1,45 (dura).

### Argila mole

| Gs | Volume | Úmido + tara | Seco + tara | Tara |
|---|---|---|---|---|
| 2,70 | 100 | 189,37 | 132,97 | 20,00 |

| Golpes | Úmido + tara | Seco + tara | Tara |
|---|---|---|---|
| 33 | 29,34 | 22,58 | 10,12 |
| 28 | 28,26 | 21,70 | 9,87 |
| 24 | 31,03 | 23,47 | 10,35 |
| 20 | 29,25 | 22,11 | 10,04 |
| 16 | 28,63 | 21,47 | 9,93 |

| LP: úmido + tara | Seco + tara | Tara |
|---|---|---|
| 12,42 | 11,23 | 6,41 |
| 12,75 | 11,44 | 6,28 |
| 12,75 | 11,50 | 6,53 |

Resultado esperado: w 49,9%; e 1,39; S 97,0%; LL 57; LP 25; IP 32 (alta); IC 0,22 (mole).

### Argila orgânica

| Gs | Volume | Úmido + tara | Seco + tara | Tara |
|---|---|---|---|---|
| 2,40 | 100 | 160,60 | 92,10 | 20,00 |

| Golpes | Úmido + tara | Seco + tara | Tara |
|---|---|---|---|
| 33 | 35,12 | 22,58 | 10,12 |
| 28 | 33,82 | 21,70 | 9,87 |
| 24 | 37,38 | 23,47 | 10,35 |
| 20 | 35,20 | 22,11 | 10,04 |
| 16 | 34,51 | 21,47 | 9,93 |

| LP: úmido + tara | Seco + tara | Tara |
|---|---|---|
| 13,51 | 11,23 | 6,41 |
| 13,94 | 11,44 | 6,28 |
| 13,89 | 11,50 | 6,53 |

Resultado esperado: w 95,0%; e 2,33; S 97,9%; LL 105; LP 48; IP 57 (muito alta); IC 0,18 (mole).

### Areia fina limpa

| Gs | Volume | Úmido + tara | Seco + tara | Tara | e mín. | e máx. |
|---|---|---|---|---|---|---|
| 2,65 | 100 | 187,20 | 177,60 | 18,00 | 0,52 | 0,86 |

Solo não plástico, sem pontos de LL e LP.

Resultado esperado: w 6,0%; e 0,66; S 24,1%; Dr 59% (medianamente compacta).
