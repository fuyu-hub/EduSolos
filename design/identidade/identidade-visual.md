# Identidade visual

A ideia: cores cheias, formas simples e algo para mexer logo na abertura. As figuras explicam o assunto; não são enfeite.

Os valores das ferramentas estão no começo de `react/src/edusolos/estilo/ferramentas.css`, nos dois temas. As telas de abertura (Início, Aprender e Ensaiar) têm as cores na própria marcação.

## 1. Cores

### Base

| Uso | Cor |
|---|---|
| Fundo | `#ffffff` |
| Fundo suave e botões claros | `#eef2fb` |
| Linha de cartão | `#dfe5f1` |
| Borda de campo | `#7f8cab` |
| Texto | `#14213d` |
| Texto secundário | `#4a566e` |

### Modos

| Modo | Cor | Texto por cima |
|---|---|---|
| Aprender | `#14213d` | Branco |
| Calcular | `#1d4fc4` | Branco |
| Ensaiar | `#ff8a5c` | Marinho |
| Destaque: experimento, resultado, ação na bancada | `#ffc83d` | Marinho |

### Assuntos

| Assunto | Cor | Texto por cima |
|---|---|---|
| Índices e limites | `#c9421a` | Branco |
| Granulometria | `#2563eb` | Branco |
| Compactação | `#14213d` | Branco |
| Tensões geostáticas | `#bfe0fb` | Marinho |
| Acréscimo de tensões | `#ffd9c7` | Marinho |
| Recalque | `#d9d2ff` | Marinho |
| Cisalhamento | `#ffc83d` | Marinho |

Cada assunto mantém a cor nos três modos.

### Contraste

Todas as combinações de texto acima passam de 4,5:1. As mais justas são branco no vermelho de Índices (4,9:1) e branco no azul de Granulometria (5,2:1). **Não use texto branco em coral, amarelo, azul-claro, pêssego ou lilás.**

### Tema escuro

Vale para Calcular e para Aprender: índices e limites. Início, Aprender e Ensaiar só têm tema claro.

| Uso | Variável | Claro | Escuro |
|---|---|---|---|
| Fundo | `--fu` | `#ffffff` | `#0f1626` |
| Cartão | `--sf` | `#ffffff` | `#182138` |
| Botão claro | `--sf2` | `#eef2fb` | `#25304d` |
| Linha | `--ln` | `#dfe5f1` | `#303c5c` |
| Texto | `--tx` | `#14213d` | `#f1f4fb` |
| Texto secundário | `--tx2` | `#4a566e` | `#b0bbd5` |
| Ação principal | `--pri` | `#1d4fc4` | `#2a5ce0` |
| Faixa de resultado | `--bz` | `#1d4fc4` | `#15306f` |
| Painel de desenho | `--yp` | `#ffc83d` | `#22305a` |
| Aviso | `--wn` | `#ffe6dc` | `#4a2213` |

### Gráficos

- Linha principal em azul; ponto ou valor de destaque em vermelho; referência tracejada.
- A altura segue a largura do cartão, entre 264 e 430 px. Razão entre largura e altura de 0,85 a 2,4.
- Texto do eixo com 14 px ou mais.

### Solo e materiais

| Material | Cor |
|---|---|
| Areia argilosa | `#b5623a` |
| Argila mole | `#76706c` |
| Pedregulho | `#c9a06a` |
| Água | `#3b9be0`, com `#7cc4f2` na superfície |
| Bancada | `#3b4b54` |

## 2. Letra

**Outfit**, gratuita (licença OFL). Já vai dentro do pacote, sem depender de internet.

| Uso | Tamanho | Peso |
|---|---|---|
| Título da tela | 34 a 52 px | 800 |
| Título de seção | 26 px | 700 |
| Nome em cartão | 20 a 26 px | 700 |
| Frase de abertura | 20 px | 400 |
| Texto | 17 px | 400 |
| Rótulo e texto de apoio | 14 a 16 px | 400 |
| Resultado | 40 px | 700 |

- Nada abaixo de 14 px.
- Números de resultado usam algarismos de largura igual (`font-variant-numeric: tabular-nums`).
- A Outfit não tem letras gregas. σ, γ, ρ e φ aparecem na letra do sistema.

## 3. Formas

| Peça | Canto |
|---|---|
| Faixa de abertura e bancada | 28 px |
| Cartão | 22 px |
| Campo e etiqueta | 12 px |
| Botão | Totalmente arredondado |

- Espaço entre blocos: 16 px. Largura máxima do conteúdo: 1320 px.
- Alvo de toque: 44 px ou mais.
- Sem sombras nos cartões. Só as etiquetas do terreno têm uma linha fina embaixo.
- Ao passar o mouse, cartões sobem 4 px.

## 4. Figuras

- Formas chapadas, com poucos detalhes e sem contorno preto.
- Nos cartões, até três cores por figura, tiradas da paleta.
- Equipamentos sempre vistos de cima, com luz vindo do alto à esquerda e sombra para baixo e à direita.
- Metal usa um degradê só: aço (`#eef2f4` a `#8a959c`) ou latão (`#f6dc98` a `#94692a`).
- A cor do solo muda com a amostra; a do equipamento, não.
- Ícones de linha, em quadro de 24 × 24, traço de 1,5 a 1,9 e pontas redondas.

## 5. Logo

"Edu" em azul e "Solos" em marinho, na Outfit 800. Há versões branca e marinho em `elementos/logo/`, para fundos coloridos.

- Deixe em volta um espaço livre do tamanho da letra "o".
- Não use a versão colorida sobre azul, coral ou amarelo.
- O símbolo para ícone de celular e favicon ainda não foi desenhado.

## 6. Jeito de escrever

- Fale com "você", em frases curtas.
- Comece por uma pergunta ou por uma ação: "Quanta água cabe neste solo?", "Faça os ensaios no laboratório".
- Use o nome técnico e explique na mesma frase: "Saturado. Cada vazio está cheio e não cabe mais nenhuma gota."
- Botões dizem o que acontece: "Abrir", "Calcular com meus dados".
- Erros dizem o que fazer: "Confira os valores".
- Número com vírgula, espaço antes da unidade e % junto: `18,5 kN/m³`, `12,0%`.
- O que não está pronto aparece como "Em planejamento".
