> **Histórico.** Documento superado, guardado só como registro. Não descreve o app atual: veja `docs/README.md`.

# EduSolos: anotações do redesign

Base: análise de https://dev.edusolos.pages.dev/ (v1.1.0) em 15/12/2026, em tela de 1440 × 900, e as telas produzidas no canvas "EduSolos: telas do redesign".

## 1. Decisões

- O foco é aprendizado. O uso em laboratório continua, no modo Calcular.
- Cada módulo tem três modos:
  - **Ensaiar**: simulador visual, com equipamento, amostra e leituras.
  - **Calcular**: dados digitados, resultado e passo a passo de cada conta.
  - **Aprender**: um conceito que a pessoa manipula e vê reagir.
- Entra agora: **amostra virtual**. O mesmo solo passa por todos os módulos.
- Fica para depois: permeabilidade, SPT, erros de ensaio e modo projetor (seção 7).
- Fora do escopo: gerador de exercícios, cenários A/B e atividades de prática.
- Granulometria tem duas abas em Calcular: simplificada (HRB) e completa (peneiras e sedimentação).

## 2. O que corrigir no site atual

| # | Onde | Problema | Correção sugerida |
|---|---|---|---|
| 1 | `/recalque-adensamento` | Quebra ao abrir: `DialogConfiguracoes is not defined` | Importar ou remover o componente |
| 2 | `/granulometria-lab` | Sem sedimentação, divide os finos ao meio: 35,59% vira 17,80% de silte e 17,80% de argila | Mostrar só "finos" até existir ensaio de sedimentação |
| 3 | `/granulometria-lab`, curva | A linha entre argila e silte está em cerca de 0,02 mm; a legenda ao lado diz 0,002 mm | Mover a linha para 0,002 mm e começar o eixo antes de 0,001 mm |
| 4 | `/granulometria-lab` | Pedregulho aparece como 4,24% e 11,02% na mesma tela | Identificar o limite usado: 4,8 mm (USCS) ou 2 mm (ABNT) |
| 5 | `/granulometria`, exemplo SC | Dados impossíveis: 40% passa em 0,075 mm, mas D30 = 0,08 mm; 65% passa em 0,42 mm, mas D60 = 0,6 mm | Recalcular o exemplo a partir de uma curva única |
| 6 | `/granulometria`, exemplo SC | Pedregulho de 5%, mas só 85% passa na Nº 10 (2 mm) | Deveria passar 95% pelos limites da ABNT |
| 7 | `/granulometria-lab`, exemplo SC | A observação fala em 40% de finos; o cálculo dá 35,59% | Ajustar o texto ou as massas |
| 8 | `/compactacao` | ρd máx. da parábola (1,634) menor que um ponto medido (1,636), sem explicação | Manter o ajuste e explicar, como na tela nova |
| 9 | `/compactacao` | A equação da curva usa γd, mas a unidade é g/cm³ | Trocar por ρd |
| 10 | `/tensoes`, gráfico | O eixo começa em −14 kPa e as divisões são irregulares (−14, 41, 96, 193) | Começar em 0 com divisões redondas |
| 11 | `/acrescimo-tensoes` | O Newmark calcula, mas o menu diz "em breve" | Liberar depois de conferir os quatro métodos |
| 12 | Celular | Todas as páginas mostram "Versão Desktop Apenas" | Ver as telas de celular |
| 13 | Gráficos | Fundo branco no tema escuro | Usar as cores do tema |

Conferências feitas: o índice de grupo dos dois exemplos SC está certo (4,4 e 2,2), e o Newmark do exemplo 3 × 5 m a 1 m de profundidade também (136,08 kPa).

Não abri as telas de Love e Carothers. Confira as duas antes de liberar o módulo.

## 3. Amostra virtual

Solo padrão das telas, fictício e coerente entre os módulos:

| Propriedade | Valor |
|---|---|
| Nome | Areia argilosa vermelha, coletada a 4 m |
| Gs | 2,65 |
| w natural / e / S | 12,0% / 0,68 / 46,7% |
| LL / LP / IP | 38 / 20 / 18 |
| Pedregulho / areia / silte / argila (ABNT) | 6% / 58% / 15% / 21% |
| Passa na Nº 10 / Nº 40 / Nº 200 | 94% / 67% / 38% |
| Classificação | SC (USCS), A-6 com IG 2 (HRB) |
| Proctor normal | w ótima 14%, ρd máx. 1,85 g/cm³ |
| Tensão efetiva no local | 63 kPa, com NA a 3 m |
| Adensamento | Cr 0,03; Cc 0,22; pré-adensamento 120 kPa |
| Resistência | c′ = 12 kPa; φ′ = 31° |

Estrutura sugerida para os dados:

```ts
type Amostra = {
  id: string; nome: string; origem?: { profundidade: number; na: number };
  indices?: { Gs: number; w: number; e: number; LL: number; LP: number };
  granulometria?: { pontos: { d: number; passa: number }[] };
  compactacao?: Record<'normal' | 'intermediaria' | 'modificada', { w: number; rhod: number }[]>;
  tensoes?: { camadas: { h: number; gamaNat: number; gamaSat: number; K0: number }[] };
  adensamento?: { Cr: number; Cc: number; sigmaP: number; cv: number };
  resistencia?: { c: number; phi: number };
};
```

Regras:

1. Um módulo só grava na amostra quando a pessoa confirma o resultado.
2. O módulo seguinte abre com esses valores preenchidos e diz de onde vieram.
3. Trocar de solo não apaga a ficha anterior.
4. Salvar em `localStorage`, como o site já faz com as configurações.

## 4. Módulos

### Índices e limites
- **Ensaiar, Casagrande:** controla a água, gira a manivela, a ranhura fecha, registra. Modelo: `N = 25 · 10^((LL − w) / 14)`. A faixa válida é de 15 a 35 golpes.
- **Ensaiar, rolinho:** o diâmetro cai de 10 para 3 mm e o solo perde água. Fissura em 3 mm quando w ≤ 20,6%.
- **Calcular:** w, e, n, S, γ, IP e IC.
- **Aprender:** e e S controlam a lupa de grãos e o diagrama de fases. Mostra que e, n e γd não mudam quando só a água muda.

### Granulometria
- **Ensaiar, peneiras:** as massas retidas mudam com o tempo. Parar cedo desloca a curva.
- **Ensaiar, sedimentação:** lei de Stokes com altura fixa de 14 cm, viscosidade 10⁻³ Pa·s e massa específica dos grãos de 2650 kg/m³.
- **Calcular:** completa ou simplificada. Cada pergunta das classificações aparece com a resposta.
- **Aprender:** deformar a curva muda os grãos e o caminho nas duas classificações.

### Compactação
- **Ensaiar:** cilindro de 1000 cm³.

| Energia | Soquete | Camadas | Golpes por camada |
|---|---|---|---|
| Normal | 2,5 kg, queda de 30,5 cm | 3 | 26 |
| Intermediária | 4,5 kg, queda de 45,7 cm | 3 | 21 |
| Modificada | 4,5 kg, queda de 45,7 cm | 5 | 27 |

- **Calcular:** densidade de cada ponto, parábola por mínimos quadrados, saturação no ótimo.
- **Aprender:** ramo seco, ótimo e ramo úmido na lupa; três energias, linha dos ótimos e grau de compactação.

### Tensões geostáticas
- **Ensaiar:** a sonda desce e lê σ, u e σ′. O NA é móvel.
- **Calcular:** σv, u, σ′v, σ′h e σh em qualquer profundidade.
- **Aprender:** poço, chuva e lago, com barras de antes e depois.
- Falta levar para as telas novas: capilaridade e aquíferos separados, que o site atual já tem nos exemplos.

### Acréscimo de tensões
- **Ensaiar:** os quatro métodos no mesmo canvas: pontual (Boussinesq), faixa (Carothers), circular (Love) e retangular (Newmark). O ponto é arrastável.
- **Calcular:** Newmark no centro e no canto, comparado ao espraiamento 2:1. Faltam os passos dos outros três métodos.
- **Aprender:** duas sapatas vizinhas e a soma dos bulbos.

### Recalque
- **Ensaiar:** edômetro de 12,5 a 800 kPa. A curva muda de inclinação na tensão de pré-adensamento.
- **Calcular:** recompressão, compressão virgem, tempo e porcentagem de adensamento.
- **Aprender:** mola e pistão, com tempos para areia, silte e argila, e a pressão na camada.

### Cisalhamento
- **Ensaiar:** cisalhamento direto e triaxial adensado drenado.
- **Calcular:** c′, φ′, resistência, fator de segurança e plano de ruptura.
- **Aprender:** círculo de Mohr com plano giratório.

## 5. Simplificações dos simuladores

Deixe estas simplificações visíveis no app, para ninguém confundir com o procedimento da norma.

- O tempo é acelerado em todos.
- As curvas vêm de modelos ajustados ao solo padrão, sem dispersão de ensaio real.
- O peneiramento usa uma pilha única. Na norma, o grosso e o fino são separados, e o fino é lavado.
- A sedimentação ignora correções de menisco, temperatura e defloculante.
- A capilaridade é desprezada na sonda.
- O adensamento simulado não mostra a compressão secundária.
- O cisalhamento vai até o patamar, sem pico e queda.

Antes de publicar, confira as etapas e tolerâncias nas edições vigentes das normas. O site cita NBR 6459/2025 e NBR 7182/2025. As energias de Proctor acima foram escritas sem consulta ao texto da norma.

## 6. Visual

| Uso | Cor |
|---|---|
| Fundo / painel / menu | `#131416` / `#1C1E21` / `#0D0E10` |
| Texto / texto secundário | `#F1F2F4` / `#A9AFB8` |
| Ação principal / seleção | `#2563EB` / `#23427E` |
| Curva ativa / tensão efetiva / água | `#7FB0FF` / `#FF9A66` / `#5CBCEA` |
| Solo | `#C8754A` a `#8E4526` |

- Fonte: IBM Plex Sans. Texto de 16 px; rótulos de 14 px ou mais; botões com 44 px ou mais.
- Faixa azul abaixo do ensaio: diz o que está acontecendo, em até duas frases.
- O equipamento fica em uma cena clara de laboratório; os números ficam nos painéis escuros.
- Ainda falta desenhar o tema claro.

## 7. Plano futuro

| Ordem | Ferramenta | O que a pessoa faz | O que precisa antes |
|---|---|---|---|
| 1 | **Permeabilidade** | Carga constante e variável: abre a válvula, mede volume e tempo, vê o fluxo entre os grãos e calcula k | Reaproveita a lupa de grãos |
| 2 | **SPT** | Crava o amostrador, conta golpes a cada 15 cm, monta o perfil e o N | Reaproveita o perfil de camadas |
| 3 | **Erros de ensaio** | Liga um erro (tara trocada, solo mal seco, golpe a menos) e vê o resultado mudar | Todos os modos Ensaiar prontos |
| 4 | **Modo projetor** | Tela limpa, letras grandes e controle por teclado, para uso em aula | Componentes de cena separados dos painéis |

## 8. Ordem de implementação

1. Corrigir os itens 1 a 7 da seção 2.
2. Criar os componentes comuns: menu, abas dos três modos, cena, gráfico, caderno do ensaio e passo a passo.
3. Implementar Compactação inteira e testar com alguns colegas.
4. Criar a amostra virtual e ligar Índices, Granulometria e Compactação.
5. Tensões e Acréscimo, que já têm cálculo pronto no site.
6. Recalque e Cisalhamento.
7. Celular e tema claro.
8. Plano futuro.

## 9. Limites do protótipo

- Cada tela guarda o próprio estado. Um ponto registrado em Ensaiar ainda não aparece em Calcular nem na amostra.
- Trocar o solo em "Minha amostra" muda a ficha, mas não os simuladores.
- No celular há três telas prontas. As demais abrem a versão de desktop adaptada.
- Recarregar a tela volta ao estado inicial.
