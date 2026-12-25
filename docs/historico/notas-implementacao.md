> **Histórico.** Documento superado, guardado só como registro. Não descreve o app atual: veja `docs/README.md`.

# EduSolos: notas de implementação

Registro de 17/12/2026. Continua o arquivo `decisoes-redesign-edusolos.md`.
Telas: EduSolos: telas do redesign (Claude Design).
Site atual: React 18, Tailwind 3 e Vite.

Livros, normas e conteúdo do Aprender ficaram de fora. O Samuel vai reunir esse material.

## 1. O que mudou nesta rodada

- **Recalque:** página nova no canvas, com 7 pranchas. A ferramenta saiu de "Em planejamento" na barra lateral e ganhou cartão na tela Calcular.
- **Sedimentação:** refeita a partir da planilha da amostra 01.
- **Celular:** os pontos de compactação, LL, LP e densímetro viraram cartões. Em Tensões, a coluna da profundidade fica parada e o resto da tabela rola.
- **Gráficos:** nova regra de tamanho em todas as ferramentas do Calcular (seção 2).

- **Contas fora das telas:** saíram o passo a passo do Recalque e do Acréscimo, as parcelas de "Somado ao peso do solo" e a fórmula da conta rápida do menu.

## Regra: sem contas na tela

- Nenhuma tela mostra a conta, a fórmula ou como o resultado foi obtido. Aparecem só os dados, os resultados, os gráficos e os avisos.
- Vale também para telas novas, impressão e PDF.
- Ficam na tela a equação da reta no LL, escolhida nas decisões, e a da parábola na Compactação. São resultado do ajuste.
- As fórmulas deste arquivo servem só para programar e testar.

## 2. Tamanho dos gráficos

Vale para qualquer tela, atual ou futura.

- O tamanho do gráfico depende da **largura do cartão onde ele está**, e não da largura da janela. A barra lateral aberta ou recolhida muda o cartão sem mudar a janela.
- Altura entre 264 e 430 px, proporcional a 62% da largura do cartão.
- A razão entre largura e altura fica entre 0,85 e 2,4. Gráfico mais estreito que isso está comprimido.
- Se o cartão do gráfico ficaria com menos de 420 px ao lado do formulário, ele desce e ocupa a linha inteira.
- Desenho de perfil do solo é exceção: pode ser mais alto que largo, porque representa profundidade.
- Estado vazio usa altura menor, de 200 a 240 px.

```css
.cartao-grafico { container-type: inline-size; }
.grafico {
  height: auto;
  min-height: clamp(264px, 62cqw, 430px);
  max-height: max(264px, min(560px, 92cqw));
}
.linha { display: flex; flex-wrap: wrap; gap: 16px; }
.linha > .dados   { flex: 1 1 540px; min-width: 0; }
.linha > .grafico-col { flex: 1 1 420px; min-width: 0; }
```

No React:

- Um único componente `<Grafico>` mede o próprio espaço com `ResizeObserver` e entrega largura e altura em px ao desenho.
- `min-width: 0` em todo filho de flex ou grid. Sem isso a tabela empurra o gráfico.
- Não esticar o SVG com `preserveAspectRatio="none"` se houver texto, círculo ou rótulo dentro dele. No canvas só as linhas são esticadas; textos e pontos são HTML por cima.
- Espessura de linha com `vector-effect: non-scaling-stroke`.
- Número de divisões do eixo conforme o tamanho: cerca de uma a cada 60 px em x e uma a cada 45 px em y. Passos 1, 2, 2,5 ou 5 vezes potência de 10.
- Texto do eixo nunca abaixo de 14 px. Se não couber, diminuir o número de divisões.
- Rótulo perto da borda muda de lado. Dois rótulos que se cruzam: um sobe.
- Impressão e "Baixar gráfico" usam tamanho fixo (sugestão: 1600 × 1000 px, fundo branco, tema claro), sem depender da tela.

Medido nas telas de cálculo em 1440, 1280, 1120, 1024, 860, 768, 600 e 390 px.

## 3. Peças comuns a todas as páginas

**Casca**

- Barra lateral de 252 px, recolhível. No celular vira menu. Guardar a escolha no navegador.
- Tema claro e escuro por variáveis CSS. Na primeira visita, seguir `prefers-color-scheme`; depois, a escolha da pessoa.
- Uma rota por ferramenta, e a etapa no endereço (`/calcular/granulometria?etapa=sedimentacao`), para o botão voltar funcionar.

**Números**

- Aceitar vírgula e ponto na entrada. Mostrar sempre vírgula.
- Guardar o que a pessoa digitou como texto e converter só na conta. Converter durante a digitação apaga o "0," de quem ainda está escrevendo.
- Arredondar só na exibição. A conta seguinte usa o valor completo.
- `inputmode="decimal"` no celular.
- Campo vazio, zero e texto inválido são três casos diferentes. Vazio não é erro.

**Avisos**

- Erro no campo: borda vermelha e frase embaixo, dizendo o que conferir.
- Incoerência entre campos: faixa de aviso no fim do cartão. O resultado continua visível quando ainda fizer sentido.
- Associar a mensagem ao campo com `aria-describedby`. Resultado em região `aria-live="polite"`, atualizada depois de uma pausa na digitação.

**Dados**

- Guardar o rascunho de cada ferramenta no navegador. Hoje o canvas perde tudo ao recarregar.
- "Limpar" deve oferecer desfazer por alguns segundos.
- Exemplos substituem os dados da tela. Se houver dados digitados, avisar antes.
- Cada ferramenta guarda um objeto com versão (`{ v: 1, ... }`), para poder mudar o formato depois sem quebrar o que foi salvo.

**Contas**

- Separar as contas das telas: um arquivo por ferramenta, com funções puras, sem React. Aprender e Ensaiar usam as mesmas funções.
- Testes automáticos com os valores da seção 14.

**Dados que passam de uma ferramenta para outra**

| Dado | Nasce em | Usado em |
|---|---|---|
| Gs | Índices, Granulometria | Compactação, Granulometria, Índices |
| LL e LP | Limites | Granulometria |
| γnat e γsat | Índices | Tensões |
| Perfil (camadas, NA) | Tensões | Acréscimo, Recalque |
| Carga | Acréscimo | Recalque |
| Par densímetro e proveta | Granulometria | Todos os ensaios feitos com o mesmo par |

- Sugestão: uma "amostra" e um "terreno" guardados, que cada ferramenta pode abrir. Trazer um dado deve ser um botão, nunca automático, e mostrar de onde ele veio.

**Movimento**

- Com `prefers-reduced-motion`, mostrar direto o estado final.
- Animação contínua para quando sai da tela.

**Ainda são só desenho no canvas:** "Imprimir ou salvar em PDF", "Baixar gráfico", "Baixar perfil" e "Baixar corte". O PDF pode sair de uma folha de estilo de impressão: sem barra lateral, com dados, resultados, gráfico, nome da amostra, data e responsável.

## 4. Início

- Seis destaques: água, prédio, talude, capilaridade, peso do solo e peneira.
- O sorteio guarda o último mostrado e não o repete. Se o armazenamento estiver bloqueado, sorteia sem guardar.
- Sortear antes de desenhar, para não trocar de destaque na frente da pessoa.
- Cada destaque deve ser carregado separadamente, para a primeira tela abrir rápido.
- O controle deslizante precisa funcionar pelo teclado e dizer o valor com unidade (`aria-valuetext`).
- Com o Recalque pronto, o destaque do prédio pode levar direto a ele.

## 5. Aprender

- Só Índices e limites tem telas internas: fases, índices, consistência e teste rápido.
- Separar conteúdo de código. Cada tema em um arquivo de texto com blocos: resumo, interação, pergunta. Assim o conteúdo entra depois, sem mexer nas telas.
- Deixar no formato um campo opcional de referências, que só aparece se estiver preenchido.
- Teste rápido: explicar a resposta certa e a escolhida, permitir refazer e guardar o progresso.
- Cada interação termina com "Abrir no Calcular", levando os valores.

## 6. Ensaiar

- Tela inicial pronta. A animação dos equipamentos ao passar o mouse precisa de equivalente no toque e no foco do teclado.
- A bancada de Casagrande e do rolinho está em artefato separado.
- Carregar o 3D só quando a pessoa abrir o ensaio. Ter uma versão sem 3D para celular fraco.

## 7. Calcular: menu

- Conta rápida no topo: umidade, índice de vazios e plasticidade. "Abrir" leva os valores para a ferramenta completa.
- Seis ferramentas. Cisalhamento segue em planejamento.
- "Ver com um exemplo" abre a ferramenta já preenchida (`?exemplo=...`).

## 8. Índices e limites

**Contas**

- w = (Mu − Ms) / (Ms − tara); Vs = Ms / (Gs · ρw); e = Vv / Vs; n = Vv / V; S = Vw / Vv.
- LL: reta de mínimos quadrados de w por log N, lida em 25 golpes, em número inteiro. Entram só os pontos de 15 a 35 golpes.
- LP: média de pelo menos três valores a até 5% da média. O valor mais distante sai, um por vez, enquanto houver mais de três.
- IP = LL − LP; IC = (LL − w) / IP.

**Casos a tratar**

- Saturação acima de 100%: avisar e desenhar sem ar. Há tolerância de 0,5 ponto por arredondamento.
- Reta do LL subindo: não mostrar LL.
- Dois pontos com o mesmo número de golpes: avisar.
- Menos de 5 pontos: mostrar LL como provisório.
- Não plástico: LP, IP e IC sem valor. Usar NP, nunca zero.
- IP zero ou negativo: IC não existe.

**Interface**

- A troca entre "Massas" e "Só umidade" não deve apagar o outro modo.
- No celular cada ponto é um cartão. Enter vai para o próximo campo.

## 9. Granulometria

**Peneiramento**

- Campo novo: umidade higroscópica. Só o que passa na nº 10 recebe a correção: Ms = (Mt − Mg) / (1 + h) + Mg.
- Passante na parte fina é multiplicado pelo passante na nº 10.
- Avisar quando a soma retida passa da massa da amostra.
- D10, D30 e D60 por interpolação em log do diâmetro. Se a curva não chega lá, escrever "Abaixo do último ponto".

**Sedimentação: como ficou**

- **Equipamento** separado das leituras. Calibra uma vez e reaproveita em todos os ensaios.
  - Altura de queda medida em duas marcas da haste; o restante sai da reta entre elas.
  - Depois de 2 minutos o densímetro sai e volta a cada leitura. A altura de queda perde Vd / (2 · A), em que A é a área da proveta (volume entre dois traços dividido pela distância entre eles).
  - Ld fixo ou pela temperatura, com reta entre os dois pontos de calibração vizinhos.
  - Correção do menisco somada à leitura.
- **Leituras:** tempo, temperatura e leitura. Diâmetro e passante saem na hora, com a curva ao lado.
  - "Ler às" mostra o horário de cada leitura a partir da hora de início. Serve para usar durante o ensaio.
  - Dá para colar uma coluna ou um bloco do Excel.
  - Botão para repetir a temperatura nas linhas vazias.

**Contas da sedimentação**

- d = √[18 · η · a / ((ρs − ρw) · g · t)], com ρw = 1 g/cm³.
- η = 2,414 × 10⁻⁵ · 10^(247,8 / (T + 133,15)), em Pa·s, com T em °C.
- P = N · Gs / (Gs − 1) · 1000 · (L + menisco − Ld) / Ms. Os 1000 são o volume da proveta em cm³, e N é o passante na nº 10.

**Avisos**

- Passante que sobe com o tempo.
- Todas as leituras iguais.
- Sedimentação que começa acima do ponto da nº 200.
- Temperatura fora da faixa calibrada: o canvas prolonga a última reta, sem avisar. Implementar o aviso.

**O que falta**

- Aviso sonoro ou notificação na hora de cada leitura, se a pessoa quiser.
- Importar a planilha .xls inteira. Começar por colar blocos, que já resolve a maior parte.
- Exportar a tabela em .csv.

**O que a planilha da amostra 01 mostrou**

| Ponto | O que conferir |
|---|---|
| Alturas de queda | Estão rotuladas em mm, mas os valores são em cm |
| Ld por polinômio de 3º grau | Abaixo de uns 12 °C a curva desce, e Ld deveria subir. A reta entre pontos evita isso e muda no máximo 0,2 ponto no passante |
| Calibração do Ld | A tabela de densidades medidas ao lado não bate com os quatro pontos usados. A 28 °C: cerca de 1,000 contra 1,0018. Vale perto de 2 pontos no passante |
| Leituras | As doze são 1,007. Parece valor repetido |
| Passante | Sobe de 6,9% (4 h) para 8,4% (8 h), o que não pode acontecer |
| Resumo, peneiras de 50,8 a 19,1 mm | Cada linha usa o passante da peneira seguinte |
| D10, D30 e D60 | As células dão #N/A |
| Gs | Média de 2,377, baixa para solo mineral. Conferir o picnômetro ou a presença de matéria orgânica |

As contas do canvas com esses dados ficam perto das da planilha: aos 30 s, d de 0,075 mm contra 0,0756 mm, e passante de 9,1% contra 8,9%.

**Classificação**

- Mostrar a sigla e o nome do solo, sem o caminho da decisão.
- O IG sai inteiro.

## 10. Compactação

- ρ = (M − Mcil) / V; ρd = ρ / (1 + w); γd = ρd · γw.
- Saturação de 100%: ρd = Gs / (1 + w · Gs).
- Parábola por mínimos quadrados, com todos os pontos. O ajuste pelos três pontos do topo foi descartado.
- Ponto ótimo fora da faixa ensaiada: não mostrar, e pedir mais pontos.
- Ponto acima da curva de saturação: é erro de medida ou de Gs. Falta criar esse aviso.
- A curva desenhada não passa muito além dos pontos.

## 11. Tensões geostáticas

- σv soma γnat acima da água e γsat abaixo. u cresce com γw. σ′v = σv − u. σ′h = K0 · σ′v. σh = σ′h + u.
- Franja capilar: u negativa, solo com γsat.
- Em mudança de camada há dois valores de σ′h. Por isso a tabela tem duas linhas nessa profundidade.
- Implementar como lista de trechos, com quebras em topo, base, NA, franja e nível piezométrico. Passo fixo em profundidade perde essas quebras.
- σ′v negativa com artesianismo: avisar sobre levantamento do fundo. Falta criar esse aviso.
- Arrastar camada para mudar a ordem precisa ter também os botões de subir e descer.
- As quatro escolhas de cálculo do arquivo de decisões (seção 5) continuam abertas. A recomendação é manter as quatro.

## 12. Acréscimo de tensões

- Pontual por Boussinesq, faixa por Carothers, círculo por Love, retângulo por Newmark com soma de quatro retângulos.
- Círculo fora do eixo: soma numérica em 360 partes.
- Newmark: usar `atan2`. Com `atan` o valor sai errado quando m² · n² passa de m² + n² + 1.
- Pontual: z = 0 embaixo da carga dá infinito. Exigir z maior que zero.
- Método 2:1 só dentro da área espalhada. Fora, escrever "fora da área".
- O bulbo é a parte mais pesada. Calcular numa grade, guardar o resultado e refazer só quando a carga muda. Arrastar um ponto não refaz o bulbo.
- Se pesar no celular, levar a grade para um Web Worker.
- Pontos arrastáveis também por teclado: setas movem 0,1 m, com Shift 1 m.

## 13. Recalque

**Contas**

- Normalmente adensada: s = H / (1 + e₀) · Cc · log(σ′vf / σ′v0).
- Pré-adensada, abaixo da σ′vm: troca Cc por Cs.
- Pré-adensada, passando da σ′vm: Cs até a σ′vm e Cc daí em diante.
- Tempo: Tv = cv · t / Hd². Hd é metade da camada com drenagem dos dois lados, e a camada inteira com um lado só.
- U médio pela série de Terzaghi. Abaixo de Tv = 0,05, usar U = √(4 · Tv / π), porque a série converge devagar ali.
- Várias camadas: cada uma adensa com seu cv e sua drenagem, e os recalques se somam.

**Entrada**

- "Digitar as tensões" ou "Trazer do perfil e da carga". No canvas, a segunda opção usa os exemplos de Tensões e Acréscimo. No app deve usar os dados que a pessoa tem nessas ferramentas.
- Valores no meio da camada, sob o centro da carga.
- **Camada grossa perto da carga:** o acréscimo muda muito dentro dela, e o ponto do meio erra para menos. No exemplo da sapata: 10,7 cm com uma camada, 11,7 cm em duas, 11,9 cm em oito. O botão "Dividir em duas" serve para isso. Sugestão: dividir sozinho na conta e mostrar o resultado por camada original.
- Ao dividir, o tempo não muda: a água ainda atravessa a camada original. As partes guardam um campo de grupo (`g`), e Hd usa a espessura somada do grupo. Drenagem e cv mudam juntos em todas as partes. Teste: dividir a sapata mantém 90% em 10,2 anos.
- cv em m²/ano, com a conversão para cm²/s ao lado.

**Casos a tratar**

- σ′vm menor que σ′v0: a argila ainda adensa sob o próprio peso. O canvas avisa e trata como normalmente adensada.
- Pré-adensada sem Cs: pedir o Cs.
- Cs maior ou igual ao Cc: avisar.
- Sem cv: mostra o recalque total e esconde o tempo.
- Camada que passa do fim do perfil: avisar.

**Não entra na conta, e a tela deve dizer**

- Recalque imediato e compressão secundária.
- Rigidez da sapata e carga aplicada aos poucos.
- Comparação com recalque admissível. Se entrar, o limite deve ser digitado pela pessoa.

**Animação**

- O movimento é exagerado, e isso está escrito na tela. O número é o real.
- O tempo do controle segue escala que mostra bem o começo, quando o recalque é mais rápido.

## 14. Valores para os testes

| Ferramenta | Entrada | Esperado |
|---|---|---|
| Índices | 194,6 / 175,7 / 18,0 g, 100 cm³, Gs 2,65, γw 10 | w 12,0%; e 0,68; n 40,5%; S 46,7%; γn 17,66; γd 15,77; γsat 19,82 |
| LL | Exemplo areia argilosa | LL 38; w = −14,02 · log N + 57,59 |
| LP | 19,7 / 20,2 / 20,1% | LP 20; IP 18; IC 1,45 |
| Granulometria | Exemplo areia argilosa, LL 45, LP 22 | SC; A-7-6; IG 4; D30 0,0086 mm; D60 0,250 mm |
| Sedimentação | Amostra 01, 30 s | d 0,075 mm; passante 9,1% |
| Compactação | Exemplo normal | 20,0%; 1,634 g/cm³; S 85% |
| Tensões | Areia sobre argila, 10 m | σv 184,5; u 70,0; σ′v 114,5; σ′h 68,7; σh 138,7 kPa |
| Acréscimo | Sapata 6 × 8 m, 200 kPa, z = 4 m | Centro 123,8; borda 77,46; canto 44,72 kPa; 2:1 no centro 80,0 |
| Recalque | Aterro: H 6, e₀ 2,0, Cc 0,90, 40 + 36 kPa, cv 1,5, dois lados | 50,2 cm; 90% em 5,1 anos |
| Recalque | Sapata: H 6, e₀ 0,80, Cc 0,25, Cs 0,04, σ′vm 120, 88,1 + 65,6 kPa, cv 3, um lado | 10,7 cm; 90% em 10,2 anos |
| Recalque | Duas argilas | 29,0 + 1,3 = 30,3 cm |
| Adensamento | Tv 0,197 e 0,848 | U 50% e 90% |

Testes de coerência que valem mais que um número: passante nunca cresce quando o diâmetro diminui; σ′v + u = σv; Δσz cai com a profundidade; U vai de 0 a 1 sem degrau em Tv = 0,05.

## 15. Ordem sugerida

1. Peças comuns: casca, campo numérico, `<Grafico>`, avisos, armazenamento.
2. Contas separadas e testes da seção 14.
3. Índices, Granulometria, Compactação, Tensões.
4. Acréscimo e Recalque, junto com a troca de dados entre as três ferramentas de tensão.
5. Impressão e "Baixar gráfico" em todas de uma vez.
6. Aprender, uma ferramenta por vez, conforme o material ficar pronto.
7. Cisalhamento.

## 16. Para o Samuel decidir

1. Recalque: dividir a camada sozinho na conta ou deixar no botão.
2. Tensões: as quatro escolhas de cálculo do arquivo de decisões.
3. Acréscimo: se as quatro cargas são as feitas no site.
4. Planilha: qual calibração do Ld é a correta.
5. Edições das normas citadas nas telas: várias foram revisadas em 2025. As contas seguem as anteriores.
