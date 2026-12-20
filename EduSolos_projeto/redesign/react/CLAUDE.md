# Regras para as telas do EduSolos

App para aprender Mecânica dos Solos. Três modos: Aprender (entender), Calcular (dados próprios) e Ensaiar (fazer o ensaio). Textos em português do Brasil.

## Origem das telas

As telas vieram de protótipos do Claude Design (`../artefato/`). Siga o visual e os textos, mas pode reorganizar o código. Ajustes já conhecidos em `../../PROTOTIPO-LEIA-ANTES.md`.

## Regras de produto

- **Nenhuma tela mostra conta, fórmula ou como o resultado foi obtido.** Só dados, resultados, gráficos e avisos. Vale para impressão e PDF. Exceção: a equação da reta no LL e a da parábola na compactação.
- **Gráfico nunca comprimido.** A altura segue a largura do cartão. Use `gc` no cartão e `gx` no gráfico. Razão entre largura e altura de 0,85 a 2,4. Desenho de perfil do solo usa `gx pf`.
- Não crie no Ensaiar um botão que só toca uma animação. A pessoa faz o gesto.
- Conteúdo do Aprender, livros e normas são escolhidos pelo Samuel. Não invente. A estrutura dos 13 tópicos está em `../planejamento/6-plano-aprender.md`.

## Estrutura de `src/edusolos`

- `telas/`: uma por rota.
- `logica/`: funções puras, sem React. Toda conta fica aqui, com teste em `contas.test.js`.
- `componentes/`: partes usadas em mais de uma tela.
- `estilo/`: CSS. Toda regra começa por `.edusolos`.
- `rotas.js`: endereços. Não escreva endereço dentro de tela.

## Código

- Tela de Calcular: `<BarraLateral tela={tela} atual={ROTAS...} />` e `casca()` para tema e menu.
- Cor por variável (`--tx`, `--sf`, `--pri`...), para o tema escuro funcionar.
- Entrada numérica aceita vírgula e ponto: use `num`. Saída com vírgula: use `fm`.
- Guarde o que foi digitado como texto e converta só na conta.
- Arredonde só na exibição.
- Dado impossível: não mostre resultado. Diga o que conferir.

## Visual

- Texto branco só em marinho, azul, vermelho e cores da bancada. Em coral, amarelo e tons claros, use marinho.
- Alvo de toque de 44 px ou mais. Texto de 14 px ou mais.
- Não passe informação só por cor.
- No celular, tabela de entrada vira cartões (classe `tc`).
- Com `prefers-reduced-motion`, mostre direto o estado final.

## Antes de terminar uma tela

1. `npm run build` e `npm test` sem erros.
2. Ver em 390, 820, 1120 e 1440 px, claro e escuro, sem rolagem lateral da página.
3. Usar só com o teclado.
4. Imprimir em PDF.
