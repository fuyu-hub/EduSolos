# EduSolos: pontos levantados por Samuel/Danilo (lista única)

Este arquivo reúne tudo o que foi pedido, criticado ou decidido ao longo da conversa. As seções A a Q descrevem cada ponto como foi pedido; a situação de cada bloco está logo abaixo.

## Situação em 24/12/2026

Conferida contra o código e o histórico do git. Os caminhos citados nas seções abaixo são os antigos: `planejamento/` virou `docs/planejamento/` e `EduSolos_projeto/redesign/` virou `design/`.

| Bloco | Situação |
|---|---|
| A. Regras e decisões | Valem. A pasta `EduSolos_projeto/redesign/react` foi apagada (A.14). |
| B, C. Casca e estrutura | Feito: casca única (barra lateral e barra do topo compartilhadas), seletor de modos em todas as telas, topbar idêntica entre os modos. |
| D. Ajuste de tela | Feito: escala fixa a partir de 1920 px, independente de zoom e da escala do Windows. |
| E. Aprender | Feito o início (3 partes, celular em lista, tela cheia). Faltam os 11 assuntos: telas e os 13 lotes de ilustrações já estão nos artefatos do Claude. |
| F. Talude | Feito: superfície contínua, sem pontos nem grãos, deslizamento com atraso e sem salto. Refino fica com o usuário. |
| G. Exemplos | Feito: duas colunas, sem órfão. |
| H. Granulometria | Feito: carta de plasticidade e curva no modelo antigo, exemplo SC, rótulos D10/D30/D60 sem sobreposição. |
| I. Índices e limites | Feito: IC e classificações de plasticidade e consistência. |
| J. Compactação | Feito (comportamento mantido). |
| K. Tensões | Feito: desenho técnico, camadas escolhíveis, edição em janela, avisos K0 > 1 e γnat > γsat. |
| L. Acréscimo | O ábaco de Newmark entrou e depois saiu a pedido (P.5). |
| **M. Recalque** | **Feito.** Perfil em três períodos (passado, presente e futuro), como no app antigo, com o visual de hoje. Refino do usuário depois. |
| N. Auditoria e processo | Feito. Auditoria em `auditoria-antigo-novo.md`. |
| O. Longo prazo | Pendentes: Cisalhamento, conteúdo dos 11 assuntos do Aprender, migração gradual de `logica/` para TypeScript. README e docs reescritos e avisos de lint zerados em 24/12. |
| P. Rodada seguinte | Feito (commit `312905b` e seguintes). |
| Q. Anotações de uso | Feitas (commits `43bde9a`, `3cbf714`, `1d35093`, `41c1a0d`), com estas exceções: Q/Aprender 2 (itens da barra lateral do Aprender ainda clicáveis) e Q/Ensaiar 1 (etiquetas da bancada, com o usuário no 3D). O diagrama de fases ficou sem a visão "misturada" (`1d35093`). |
| Sobre | Contato, livros e normas: o Samuel passa depois (A.12). |


## A. Regras e decisões de produto

1. O redesign transforma o app antigo em um app novo (código em `src/edusolos`), seguindo `planejamento/7-plano-implementacao-redesign.md` (fases 0 a 6). O app antigo publicado em `dev.edusolos.pages.dev` (4 ferramentas: Índices, Granulometria, Compactação, Tensões) é a referência visual e de comportamento. O novo é testado em `redesign.edusolos.pages.dev`.
2. Início, Calcular e Ensaiar já entram completos. O Aprender entra só com a página inicial: são 13 assuntos, dos quais 2 têm tela e 11 aparecem como "em breve".
3. Exportação: somente gráficos em PNG. Nada de imprimir, salvar PDF ou exportar Excel.
4. Configurações: apenas tema claro/escuro e menu recolhido.
5. Nenhuma tela mostra fórmulas nem como o resultado foi obtido.
6. Gráficos nunca comprimidos. Números com vírgula. Alvos de toque de pelo menos 44 px. Texto de pelo menos 14 px. Nenhuma informação só por cor. Respeitar `prefers-reduced-motion`.
7. Toasts, janelas e diálogos com identidade visual nova.
8. TypeScript de forma gradual. Sem offline/PWA. Título e descrição de SEO em cada rota.
9. Conteúdo do Aprender é do Samuel.
10. Rascunho automático por ferramenta e salvar com nome. Boas-vindas, Sobre/créditos e 404 existem.
11. Boas-vindas: "Não exibir novamente" fica marcado por padrão.
12. Contato, livros e normas da página Sobre serão passados depois pelo usuário.
13. Decisões aprovadas do Samuel: Newmark por ábaco (adicionar); IC e classificação de consistência/plasticidade em Índices e limites (adicionar e ver como fica); avisos extras em Tensões (Ko > 1 e γnat > γsat); compactação com ponto fora da faixa ensaiada: manter como está (parábola com máximo fora da faixa não dá ótimo, só o aviso); as quatro escolhas das tensões geostáticas: ajustar como achar melhor; Recalque como o antigo, com refino posterior do usuário.
14. Apagar apenas a pasta de referência não usada `EduSolos_projeto/redesign/react`.

## B. Observação geral do usuário

- "Tudo parece ter sido jogado do design para cá, sem a ligação contínua entre as coisas e sem consideração ao app anterior."
- Alguns gráficos eram melhores como antes e podem ser buscados na outra branch.
- Muitas telas, quando necessário, não deveriam ter rolagem (desde que não fiquem pequenas demais).

## C. Estrutura do app: barra lateral e barra do topo

1. A barra lateral deve estar em todas as telas (Início, Aprender, Ensaiar, Sobre etc.), não só em Calcular. Assim as telas deixam de parecer soltas e passam a parecer o mesmo app.
2. Ela pode vir recolhida por padrão.
3. Também deve poder mudar de acordo com a tela, no caso das ferramentas.
4. Calcular parece uma anomalia: as outras telas têm o seletor de modos em cima (Início, Aprender, Calcular, Ensaiar) e Calcular não. Para ir a outros módulos hoje é preciso usar a barra lateral. Calcular e as ferramentas devem ter o seletor de cima também.
5. **Novo:** a topbar e a sidebar devem ser um componente compartilhado por todas as telas (uma única casca do app), em vez de cada tela ter a sua versão. Na verificação feita no navegador do usuário, o resultado atual "ainda está horrível" e "não fica a visualização perfeita nem tudo encaixado como deveria". Observações dos prints:
   - Nas ferramentas (ex.: Índices e limites), o seletor de modos fica numa linha e os botões Exemplos/Limpar caem numa segunda linha abaixo, desalinhados com o título.
   - No Aprender, o título grande ("O que existe embaixo dos seus pés?") se sobrepõe aos potes e às árvores da ilustração; o texto de apoio fica sobre o solo; o cabeçalho tem aparência diferente da das outras telas e a barra lateral não aparece.
   - Em Calcular o seletor fica solto sobre o bloco azul.
6. Na próxima verificação, usar o navegador (o do notebook, Brave, ou o painel embutido) e comparar com os prints do usuário.

## D. Ajuste de tela (escala e rolagem)

1. O app deve se encaixar e se ajustar à tela em tudo, como já faz o Ensaiar (só ele tinha código para se adaptar), exceto dentro dos módulos de Calcular. O Aprender entra na regra de se ajustar.
2. Notebook do usuário: Windows a 125%, Brave, área útil de cerca de 1536×690 px CSS. O usuário também mostrou uma tela de 1920 de largura em que o Aprender não cabia.
3. Reduzir o zoom do navegador quebra todo o layout, então a solução não pode depender de zoom manual. Com zoom em 110% os elementos ficam onde deveriam.
4. Referência de encaixe do Aprender: captura de 1918×875 com o cabeçalho sobre o céu e a cena inteira visível sem rolar (título, marcadores 1 a 4, potes, camadas de solo, setas). A ilustração pode ser esticada para os lados para funcionar até em widescreen.
5. Barra lateral: fixa, com rolagem própria, com o botão de recolher sempre visível, completa sem precisar rolar a página.
6. Telas que devem caber sem rolagem quando fizer sentido.

## E. Aprender

1. Início do Aprender com 13 assuntos em 3 partes, setas e abas embaixo.
2. No celular, em lista.
3. Cena em tela cheia (full-bleed), com cabeçalho sobreposto, ajustando-se à altura e à largura da janela.
4. Os assuntos que ainda não têm tela ficam como "em breve".

## F. Talude (animação do Início)

1. A animação não era fluida: era uma mudança de estado (de 32° para 33° a massa "pulava").
2. Desejado: uma superfície definida por pontos, com animação mais realista, em que o solo realmente se desloca.
3. Havia atraso enquanto o seletor de ângulo era movido, e, ao parar, a animação recomeçava do início. Isso não deve acontecer.
4. Desenho do talude precisa de ajuste de design; ancorado no fundo.
5. Resposta mais recente: "ainda preciso corrigir bastante, mas vejo depois."

## G. Lista de exemplos

- Quando houver número par de exemplos, exibir em duas colunas ou os quatro em linha. Evitar item órfão.

## H. Granulometria

1. Carta de plasticidade: refazer no estilo do app antigo (regiões coloridas CL, ML, CH, MH, CL-ML, rótulos dentro das regiões, eixos até 100), com a identidade visual nova.
2. Exemplo SC: usar os dados do app novo (5/15/25/16/13/26).
3. **Novo:** a curva granulométrica deve ficar no modelo antigo. Características vistas no print de referência: eixo X em escala logarítmica de 0,01 a 100 mm; eixo Y de 0 a 100 % passante; faixas de fundo creme separando argila, silte, areia e pedregulho, com os nomes em vermelho no topo; subdivisões Fina, Média e Grossa da areia; linhas verticais vermelhas e pretas marcando os limites das frações; grade vertical fina nas escalas intermediárias; linha verde-escura contínua suave com pontos circulares nos dados; título dos eixos "% Passante" e "Diâmetro das partículas (mm)".
4. O app antigo também tinha cartões de classificação USCS e HRB com IG e "subleito" e uma barra de composição; o novo traz versões simplificadas ou completas, com Cu e Cc.

## I. Índices e limites

1. Adicionar IC e a classificação de consistência/plasticidade (ver como fica).
2. O fluxo em 4 etapas do novo (Índices físicos, Limite de liquidez, Limite de plasticidade, Resultados) é aceito.

## J. Compactação

- Manter o comportamento atual para ponto fora da faixa ensaiada.
- O app antigo tinha abas Resultados e Gráficos (ainda não auditada).

## K. Tensões geostáticas

1. Desenho do perfil no estilo do app antigo, com refino: folha branca, hachuras e pontilhados em preto, cotas à esquerda (0,00 m / 3,00 m / 4,00 m / 10,00 m), nível d'água em azul, γnat e γsat à esquerda e h e K0 à direita, nome em negrito centralizado.
2. Camadas selecionáveis e editáveis pelo próprio desenho.
3. Avisos extras: Ko > 1 e γnat > γsat.
4. As quatro escolhas das tensões geostáticas ficam como o redesign as definiu ("ajuste como achar melhor").

## L. Acréscimo de tensões

- Newmark por ábaco (adicionar; código antigo no histórico do git).

## M. Recalque

1. No app antigo era o mesmo esquema da adição de camadas, com o perfil do passado, do presente e do futuro.
2. Trazer esse comportamento para a identidade visual atual. O usuário refina depois.

## N. Limpeza, auditoria e processo

1. Fazer a auditoria do antigo contra o novo (existe em `planejamento/8-auditoria-antigo-novo.md`).
2. Atualizar o plano com a "Rodada de refino".
3. Commits em português, terminando com a linha de coautoria; push da branch `redesign`.
4. Verificar no navegador, inclusive em `dev.edusolos.pages.dev` para comparar com o antigo.

## O. Pendências de longo prazo citadas

- HUD do laboratório 3D (textos de 11 a 13 px e botões de 30 a 38 px).
- Cisalhamento (em planejamento).
- Conteúdo dos 11 assuntos restantes do Aprender (do Samuel).
- Atualizar o artefato "boas-vindas".
- README e docs ainda descrevem o app antigo.
- Avisos de lint restantes e migração gradual de `logica/` de JS para TS.

## P. Pontos da rodada seguinte

1. Em tela cheia o encaixe está perfeito, mas fora dela o Aprender fica achatado, a barra lateral fica grande demais e falta espaço.
2. A visão que o usuário tem com zoom do navegador em 80% deve ser o padrão, com os itens com mais espaço nas laterais, em todas as páginas. O notebook com Windows a 125% já mostra essa vista de 80%; com Windows a 100% ela deveria continuar igual. Ou seja, o tamanho do app deve ser fixo e independente do zoom do navegador e da escala do Windows.
3. A curva granulométrica bugava com zoom em 100% e ficava perfeita em 80%; a correção é o tamanho de tela fixo independente de zoom.
4. Animação do Aprender: levemente mais rápida e exibida só na primeira vez.
5. Remover o ábaco de Newmark do Acréscimo de tensões.
6. Remover a mensagem de "rascunho restaurado".
7. O modo escuro não deve afetar os gráficos.
8. Tensões geostáticas: o perfil vai para a esquerda, com mais largura; "editar solo" abre numa janelinha no lugar de aparecer embaixo, para facilitar o fechamento.
9. Curva granulométrica: ajustar os rótulos D30/D60 que se sobrepõem aos pontos (visto no print do usuário).
10. A topbar não parece fixa entre os modos: ainda há variações de tamanho e posição dos botões.

## Q. Anotações de uso (em andamento; nada será feito até o usuário dizer que terminou)

### Aba Início
1. Aproveitar a área lateral que sobra dos dois lados do conteúdo (cerca de 195 px de cada lado em 1920 px). Plano aprovado, com tudo o que foi proposto:
   - alargar o conteúdo até preencher, com teto de cerca de 1560 px e margem de 40 a 48 px de cada lado;
   - hero maior, cartões de modo maiores, grade de assuntos com 5 colunas no lugar de 4 (sem fileira solta);
   - sem decoração nem painéis laterais;
   - manter um teto para monitores muito largos (acima de 2400 px), onde só a margem cresce;
   - aplicar o mesmo teto em Calcular e nas ferramentas (hoje 1240 px).

### Aba Aprender
1. A cena está perfeita; só a barra lateral precisa de correções.
2. As páginas "ativas" da barra lateral não deveriam estar ativas, porque o usuário ainda vai refazer as telas do Aprender. Isso vale para a seção "Tópicos prontos" (Índices físicos e Consistência) e para os itens da "Trilha do Aprender".
3. Itens da trilha cortados na barra lateral: "Formação e caracteriz…" e "Comportamento do so…" não cabem na largura.

### Geral (todas as telas)
1. **Aviso "rascunho restaurado"**: deve ter uma barrinha contadora de tempo e sumir mais rápido. (O aviso foi removido na rodada anterior; o usuário o quer de volta, com barra de tempo e duração menor.)
2. **Exemplos** (janela "Comece por um exemplo"): duas colunas e distribuição melhor dos cartões (hoje 4 cartões lado a lado, com o texto espremido e quebrado a cada palavra); os exemplos devem poder ser **editados**.
3. **Criar exemplo**: inspirar-se em como é na branch `dev`. O usuário escolhe a cor do solo, o nome e a descrição, e pode inserir os dados na ficha.
4. **Todos os diagramas e gráficos**: expansíveis (ampliar) e com download. O diagrama de fases baixa direto o cartão. Todos os arquivos baixados têm cantos quadrados.
5. **Diagrama de fases**: a distribuição de água, ar e sólidos deve se parecer mais com a referência (slide "Composição volumétrica dos solos minerais": círculos com grãos, água nos vazios, poros), com alternância entre essa visão e a atual, na qual tudo fica separado em vez de misturado.
6. **Trazer do EduSolos antigo**: todos os itens tinham tooltip dizendo o que eram, com a referência normativa (ex.: "Densidade dos Grãos: relação entre a massa do sólido e a massa de igual volume de água destilada a 4 °C. ABNT NBR 6502:2022, Terminologia"). Os erros também eram indicados e marcados em vermelho (ex.: "38 golpes, fora do intervalo 15–35 (NBR 6459/2025)", com a linha da tabela e o campo marcados em vermelho e um aviso vermelho no topo).
7. **Gráfico do limite de liquidez** não está em escala logarítmica no novo: ajustar.
8. **Limites de consistência e plasticidade**: os nomes usados devem ser puxados do antigo. Há dois botões "Baixar gráfico" na carta de plasticidade (um dentro do cartão e outro fora): deixar um só.
9. **Limpar a seção ao sair do site** (os dados da sessão não devem ficar guardados depois que o usuário sai).

### Granulometria completa
1. Na aba de sedimentação, o gráfico aparece embaixo, como no peneiramento.
2. Dividir as leituras do densímetro e os demais campos em duas colunas de alturas iguais.

### Tensões geostáticas
1. Reduzir a altura do perfil, aproveitando a largura extra (tudo será esticado).
2. Reduzir o tamanho dos textos do perfil.
3. O texto tem prioridade mais alta: a franja capilar está sendo desenhada por cima dele.
4. Arrumar as caixas desordenadas do bloco "Água e sobrecarga" (Nível d'água, Franja capilar, Peso específico da água, Sobrecarga na superfície, Pontos a cada): alturas e alinhamentos diferentes entre os campos.

### Ensaiar
1. As caixinhas de rótulo sobre a bancada (1. Amostragem e preparação, 2. Identificação tátil-visual, 3. Umidade por métodos rápidos) têm problema, mas o usuário arruma no 3D.

### Esclarecimentos do usuário sobre os pontos acima
1. **Limpar a seção ao sair do site**: apagar só o rascunho; os exemplos salvos permanecem.
2. **Limites de consistência e plasticidade**: puxar do app antigo as categorias (nomes) e os limites de cada categoria. Referência na tela: os cartões "Plasticidade: Alta, IP de 32%" e "Consistência: Mole, IC de 0,22" do resultado do Índices e limites.
