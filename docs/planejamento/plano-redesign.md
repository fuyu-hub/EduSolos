# Plano de implementação do redesign

> **Organização de 24/12/2026.** Os caminhos citados abaixo são os da época: `planejamento/` virou `docs/planejamento/`, `EduSolos_projeto/redesign/` virou `design/`, `docs/ARCHITECTURE.md` e `docs/MODULES.md` viraram `docs/arquitetura.md` e `docs/modulos.md`, e os documentos superados foram para `docs/historico/`. A situação atual de cada pedido está em `pontos-do-usuario.md`.

Rascunho de 20/12/2026. Substitui, onde houver conflito, `docs/ARCHITECTURE.md`, `docs/MODULES.md`, `planejamento/auditoria_migracao_modulos.md` e os números de `EduSolos_projeto/documentos/modulos-edusolos.md` (18 ensaios e 11 tópicos). Valem **16 ensaios** e **13 tópicos do Aprender** (`redesign/planejamento/6-plano-aprender.md`).

O app novo é o redesign (`EduSolos_projeto/redesign/react/src/edusolos`) virando o app inteiro. O app atual não é migrado: é referência de conferência e fonte de algumas peças.

## 1. Decisões da entrevista

| Tema | Decisão |
|---|---|
| Não perder o digitado | **Rascunho automático por ferramenta**, no navegador, guardado como texto. Botão "Limpar" em cada ferramenta. Sem passar dados de uma ferramenta para outra por enquanto. |
| Cálculos salvos | **Manter salvar com nome**, por ferramenta: salvar, carregar, renomear, excluir. Sem arquivo `.json`. |
| Relatórios recentes e Dashboard | **Saem.** |
| Exportação | **Só gráficos**, em PNG, no jeito do redesign (`baixarFigura`, html-to-image, escala 2, respeita o tema). Acrescenta a data no nome do arquivo e o aviso "baixado". **Saem:** imprimir, salvar PDF, jsPDF, Excel e o botão "Imprimir". |
| Configurações | **Só tema claro/escuro e menu recolhido.** Saem: unidades, casas decimais, notação científica, densidade, opções de impressão, dicas educativas e "mostrar fórmulas" (contraria a regra de produto). |
| Avisos (toast) | **Toast leve só para ações** (salvo, excluído, gráfico baixado, rascunho restaurado). Sem biblioteca pesada. Erro de dado continua dentro da tela. |
| Escopo do lançamento | **Início, Calcular e Ensaiar entram completos, com as features.** **Aprender entra só com a página inicial** (as 3 cenas e os 13 assuntos), sem os tópicos internos, que o Samuel ainda está produzindo. Os dois tópicos que já existem (Índices e limites) ficam disponíveis. Os outros 11 mostram uma tela "em breve". |
| Identidade de toasts e janelas | **Toasts, diálogos e janelas usam a identidade nova** (variáveis de tema, Outfit, 44 px, reduced-motion), num kit próprio. Nada do visual shadcn/sonner do app atual. |
| Telas de apoio | **Ficam:** Sobre/créditos, boas-vindas na primeira visita, página 404. **Saem:** Dashboard, Educacional, bloqueio de celular. |
| Linguagem | **TypeScript, migrando aos poucos**, começando por `logica/`. |
| Dados antigos no navegador | **Limpar as chaves antigas** (`edusolo-cache-version` e as demais do app antigo). Sem migração. |
| Funções extras do app atual | **Conferir contra o novo e descartar o antigo.** O que o novo não fizer vira pendência para o Samuel decidir. |
| Offline/PWA | **Não por enquanto.** Mantém o manifest. |
| SEO | **Título e descrição por rota, sitemap e robots** atualizados. Sem react-helmet-async. |

Conteúdo do Aprender, livros e normas continuam sendo escolhidos pelo Samuel. Nada é inventado.

## 2. O que sai, o que fica, o que vem do app atual

**Sai com o app atual:** `src/modulos/*`, `src/modules/*`, `src/pages/*`, `src/components/ui` (shadcn/Radix), Tailwind, Recharts, react-hook-form, zod, zustand, KaTeX, jsPDF, jspdf-autotable, html2canvas, xlsx, react-helmet-async, lovable-tagger, contexts de Settings e Theme, hooks de salvos/recentes/notificação, `export-utils.ts`, `reportManager`, `cache-version`.

**Fica (infraestrutura de publicação):** `public/_redirects`, `robots.txt`, `sitemap.xml` (reescrito), `manifest.webmanifest`, favicons, LICENSE, CHANGELOG, configuração de ESLint e TypeScript.

**Vem do redesign:** as 6 ferramentas de Calcular, o Aprender (cenas e 2 tópicos), o Início, o laboratório 3D, o tema por variáveis CSS, `logica/*.js` com 19 testes.

**Conferido numericamente contra o antigo (20/12/2026):** Boussinesq, Carothers, Newmark e Love no eixo batem. Love fora do eixo difere: o antigo usa ábaco e erra cerca de 14% (43,18 contra 37,74, que é o valor exato). Compactação bate (w_ot e γd,máx dos 3 exemplos). **Falta conferir:** índices físicos e limites, USCS/HRB, densímetro e granulometria completa, tensões geostáticas, recalque e tempo.

## 3. Fases e etapas

### Fase 0. Congelar e preparar
1. Commitar a limpeza de lint em `dev` como está (ponto de volta).
2. Criar a branch `redesign` a partir de `dev`.
3. Marcar como superados os documentos antigos (nota no topo) e registrar 16 ensaios e 13 tópicos.
4. Guardar o conteúdo de `EduSolos_projeto/` no lugar certo (ver Fase 1) sem apagar nada do original até a Fase 2 terminar.

Pronto quando: branch criada, `npm run build` do app antigo ainda passa, docs antigos marcados.

### Fase 1. Base do app novo
1. Mover `redesign/react/src/edusolos` para `src/` e `redesign/react/public/laboratorio-3d` para `public/`.
2. `main` passa a usar `rotasEduSolos` fora do layout antigo. Trocar `package.json`: sair as dependências antigas, entrar `html-to-image` e `vitest`.
3. Remover `src/modulos`, `src/modules`, `src/pages`, `src/components/ui`, contexts e hooks antigos.
4. Manter `tsconfig` e ESLint; aceitar `.js` e `.jsx` enquanto durar a migração (`allowJs`).
5. Rodar o CI mínimo: build, lint e `npm test`.

Pronto quando: o app abre as 11 rotas do `rotas.js`, `npm run build` e `npm test` passam, sem dependência do app antigo.

### Fase 2. Paridade de cálculo
1. Cruzar números antigo × novo para os módulos ainda não conferidos (ver lista na seção 2), com as mesmas entradas, em script de conferência.
2. Cada divergência: decidir qual está certo (como no Love fora do eixo) e registrar em `contas.test.js`.
3. Lista de pendências do que o antigo faz e o novo não (Newmark por ábaco, avisos extras de tensões, granulometria lab) para o Samuel decidir.
4. Decidir as quatro escolhas das tensões geostáticas e a divisão automática de camadas grossas no Recalque (abertas em `decisoes-redesign-edusolos.md`).

Pronto quando: cada módulo tem teste cobrindo os casos conferidos, e a lista de pendências está decidida.

### Fase 3. Rascunho, salvos e avisos
0. **Kit de sobreposições na identidade nova** (`identidade-visual.md`): toast, diálogo (boas-vindas, salvar com nome, confirmar exclusão) e qualquer janela. Cores só por variáveis do tema (`--tx`, `--sf`, `--pri`), fonte Outfit, classes `.edusolos*`, alvos de 44 px, texto de 14 px ou mais, informação nunca só por cor, foco preso e `Esc` fecha no diálogo, `prefers-reduced-motion` mostra direto o estado final. Sem Radix, sonner nem shadcn. Verificar em claro e escuro, nos 4 tamanhos.
1. Camada de armazenamento única (`armazenamento.ts`): chaves com prefixo `edusolos-`, versão do esquema, falha silenciosa quando o navegador bloqueia.
2. Hook `useRascunho(ferramenta)`: grava o texto digitado com atraso curto, restaura ao abrir, "Limpar" apaga. Aviso "rascunho restaurado".
3. Salvar com nome por ferramenta (lista, carregar, renomear, excluir).
4. Toast leve acessível (`role="status"`), com `prefers-reduced-motion`.
5. Limpeza única das chaves do app antigo na primeira abertura.
6. Testes do armazenamento (incluindo armazenamento bloqueado e dado corrompido).

Pronto quando: recarregar a página em qualquer ferramenta devolve o que estava digitado, e dado corrompido nunca derruba a tela.

### Fase 4. Gráficos, telas de apoio e publicação
1. `baixarFigura`: nome com data, aviso de download, teste em tema claro e escuro.
2. Remover todo botão "Imprimir", o CSS de impressão e o item "imprimir em PDF" das verificações do `CLAUDE.md`.
3. **Boas-vindas de hoje (referência, imagem enviada pelo Samuel):** título "Bem-vindo ao EduSolos", frase "Plataforma educacional para Mecânica dos Solos", parágrafo de apresentação, caixa **AVISO IMPORTANTE** (ferramenta exclusivamente educacional; resultados não devem ser usados profissionalmente sem verificação e validação por profissional habilitado; o autor não se responsabiliza), créditos com nome completo, curso e universidade (Samuel Sousa Santos e Danilo Ferreira da Silva, alunos de Engenharia Civil, UFCA), caixa "Não exibir novamente", versão v1.1.0 e botão "Entendido". O artefato precisa ganhar o aviso, os nomes completos e a versão. Páginas Sobre, 404 e boas-vindas (uma vez, com opção de não mostrar de novo). Boas-vindas e Sobre trazem os créditos: Samuel Sousa Santos e Danilo (contato e lista de livros e normas ficam como pendência do Samuel).
4. Rota `/aprender/<id>` de um dos 11 assuntos sem tela mostra uma tela "em breve" com link de volta ao Aprender. A 404 fica só para endereço que não existe de verdade (ex.: `/aprender/xyz`). `rotas.js` ganha a lista dos 13 assuntos com o campo "pronto".
5. Título e descrição por rota (`rotas.js` ganha os campos), sitemap e robots reescritos, `index.html` atualizado.

Pronto quando: cada rota tem título próprio, 404 funciona, nenhum botão de impressão sobra.

### Fase 5. Qualidade
1. Migração para TypeScript por pasta: `logica/` primeiro, depois `componentes/`, depois `telas/`.
2. Estilo: tirar o estilo escrito na marcação das telas, usar classes `.edusolos*`.
3. Cenas do Aprender: de `dangerouslySetInnerHTML` para componentes; ids de gradiente únicos.
4. `.stage` e `.ens-*` do laboratório 3D com prefixo.
5. Verificações por tela: 390, 820, 1120 e 1440 px, claro e escuro, teclado, sem rolagem lateral.
6. Versão para celular da tela inicial do Aprender (hoje 1180 px de largura mínima).

### Fase 6. Conteúdo novo (depende do Samuel, fora do caminho crítico do lançamento)
O lançamento acontece ao fim da Fase 5. Início, Calcular e Ensaiar vão completos; Aprender vai só com a página inicial. A Fase 6 acontece depois, em lançamentos menores, um tópico por vez.

1. Os 11 tópicos do Aprender restantes, na ordem do plano. Cada tópico pronto vira um item `pronto: true` em `rotas.js` e sai do "em breve".
2. Ferramenta de Cisalhamento.
3. Ensaios 3 em diante do laboratório 3D (16 no total; hoje só 2 jogáveis).
4. Teste com pessoas reais antes de cada lançamento.

## 4. Riscos

- **Perder cálculo certo do app antigo ao apagá-lo.** Por isso a Fase 2 vem antes de qualquer remoção definitiva; o app antigo fica no histórico da `dev`.
- **Rascunho com versão incompatível** depois que o formato das entradas mudar. Mitigação: versão do esquema na chave e descarte seguro.
- **Erro silencioso do `html-to-image`** com variáveis de tema fora da página (já tratado em `baixarFigura`; testar nos dois temas).
- **Ordem das fases 1 e 2.** Se a Fase 1 apagar o antigo antes da conferência, perde-se a referência. Alternativa: na Fase 1, mover o antigo para `legado/` fora do build e apagar só no fim da Fase 2.

## 5. Perguntas ainda abertas

- Branch: criar `redesign` a partir de `dev` depois de commitar a limpeza de lint?
- O app antigo fica em `legado/` até o fim da Fase 2, ou sai direto na Fase 1?
- Quem decide a lista de pendências da Fase 2 (Samuel)?

## Andamento

- **Fase 0: feita** (branch `redesign`, docs antigas marcadas como em revisão, build antigo passava antes da troca).
- **Fase 1: feita.** `src/edusolos`, `src/main.jsx` e `public/laboratorio-3d` vieram do redesign; saíram o código antigo, Tailwind, shadcn, Radix, Recharts, RHF, zod, zustand, KaTeX, jsPDF, html2canvas, xlsx, helmet e lovable-tagger. Build, 19 testes e lint (0 erros, 12 avisos) passam; as 11 rotas e o laboratório 3D abrem sem erro no console. O app antigo continua no histórico do git (commit `5915663`) para a conferência da Fase 2.
- Pendências da Fase 1 que ficam para as próximas: 404 provisória em `main.jsx` (Fase 4), `README` e `docs/` ainda descrevem o app antigo, e `EduSolos_projeto/redesign/react` segue como cópia de referência até a Fase 2 terminar.
- **Fase 2: conferência feita** (antigo extraído do commit `6ae58fe`, rodado lado a lado com `logica/*.js`). Testes agora: 24.
  - **Iguais:** índices físicos, LL/LP/IP, compactação (w_ot e γd,max), carga pontual/faixa/retângulo/círculo no eixo, tensões geostáticas (exemplos com NA e franja capilar, diferença 0), recalque total (0,5018 m; 0,2902 m; 0,0133 m) e tempos de adensamento, passantes e D10/D30/D60 da granulometria (diferença < 0,005%), USCS (29 646 combinações) e HRB (4 575 combinações).
  - **Novo está certo, antigo errava:** círculo fora do eixo (antigo ~14% acima; confere com integração numérica).
  - **Diferenças de propósito:** USCS com 5–12% de finos e CL-ML agora dá dupla SP-SC/SW-SC/GP-GC/GW-GC (antigo escrevia SP-SC-SM); HRB só dá A-3 com solo marcado "não plástico" (antigo aceitava IP 0 digitado); tempo de adensamento pela série exata (antigo usava a aproximação, ~0,2% de diferença); LL só com pontos de 15–35 golpes; LP descarta valores fora de 5% da média; "Medianamente compacta" no lugar de "Média".
  - **Pendências para o Samuel decidir:** Newmark por ábaco (antigo tinha), IC e classificação de plasticidade/consistência (antigo mostrava; ver se o novo deve), avisos extras de tensões (Ko > 1, γnat > γsat), comportamento de compactação quando o máximo cai fora da faixa, as quatro escolhas geostáticas e a divisão automática de camada espessa no recalque (em `decisoes-redesign-edusolos.md`).
- **Fase 3: feita.**
  - `logica/armazenamento.ts`: chaves `edusolos-*` com versão do esquema; bloqueio do navegador, dado corrompido e versão diferente voltam ao padrão sem erro; `limparAntigas()` roda uma vez na abertura (`main.jsx`) e apaga as chaves do app antigo.
  - `logica/comRascunho.js` envolve as 6 ferramentas: rascunho automático (grava 0,4 s depois de digitar, restaura só quando a ferramenta abre vazia, apaga sozinho quando a tela volta ao vazio, então o "Limpar" já existente basta) e exemplos guardados com nome que sobrevivem ao recarregar.
  - Identidade nova: `componentes/Avisos.jsx` (toast `role="status"`, 5 s, botão Fechar, sem animação com `prefers-reduced-motion`), `componentes/ListaSalvos.jsx` (abrir, renomear, excluir com confirmação na própria linha), `estilo/sobreposicoes.css` (só variáveis do tema, 44 px, 15–17 px).
  - Avisos de ação: rascunho restaurado, guardado como "X", nome alterado, exemplo excluído.
  - 6 testes novos do armazenamento (30 no total). Conferido no navegador em Compactação (digitar, recarregar, guardar, renomear); as outras 5 ferramentas abrem sem erro, mas não foram exercitadas uma a uma. Falta olhar o tema escuro e os 4 tamanhos de tela.
  - Pendente: diálogos de boas-vindas e de confirmar "Limpar" ainda usam o visual antigo (Fase 4 troca o primeiro).
- **Fase 4: feita.**
  - `baixarFigura`: nome com data (`curva-de-compactacao-2026-12-20.png`), aviso "Gráfico baixado: …" e aviso de erro se a imagem falhar.
  - Impressão: removidos os 6 botões "Imprimir ou salvar em PDF", as funções `imprime` e o `@media print`.
  - Telas de apoio em `telas/Apoio.jsx`: Sobre (`/sobre`, com créditos, aviso e versão), "em breve" (`/aprender/<id>` dos 11 assuntos sem tela) e a 404 de verdade (`/aprender/xyz` e qualquer endereço inexistente). Link "Sobre" no menu lateral das ferramentas.
  - Boas-vindas (`componentes/BoasVindas.jsx`): aviso importante, nomes completos, UFCA, v1.1.0, foco preso, `Esc` fecha. "Não exibir novamente" vem marcado; desmarcado, a janela volta na próxima sessão.
  - `rotas.js`: `META` com título e descrição de cada rota (aplicados por `PelaRota`), `ASSUNTOS_PRONTOS` (índices e consistência). `sitemap.xml` e `robots.txt` reescritos com as rotas novas (saíram /about, /manual e /planos-futuros); `index.html` com título e descrição novos.
  - Verificado no navegador: boas-vindas, Sobre, em breve, 404, títulos e download com aviso (tema claro). Faltam: download no tema escuro, tamanhos 390/820/1120/1440, e a página Sobre ainda sem contato e lista de livros e normas (pendência do Samuel).
- **Fase 5: feita em parte.**
  - Verificado (12 rotas × 390/820/1120/1440 px × claro/escuro): nenhuma estoura a largura e nenhum botão ou link de ferramenta tem menos de 44 px de altura.
  - Corrigido: Aprender no celular (era uma paisagem de 1180 px com rolagem lateral) agora é uma lista de assuntos até 999 px; logo com alvo de 44 px; botão de menu do laboratório 3D com 44 px.
  - TypeScript: `logica/calcular` migrado (junto com `armazenamento` e `avisos`). As demais ficam para ir aos poucos, junto das mudanças em cada tela.
  - Não feito, de propósito: o `dangerouslySetInnerHTML` do Aprender (2 usos, só textos SVG fixos do próprio projeto, sem entrada de usuário) fica até as cenas serem refeitas na Fase 6. O prefixo `.stage`/`.ens-*` já está contido em `.lab3d`/`.ep-lab`.
  - Pendente para a Fase 6 (laboratório 3D): HUD com textos de 11 a 13 px e vários botões de 30 a 38 px (`public/laboratorio-3d/engine/hud.css`).

## Rodada de refino (após o teste do Samuel no notebook, 125%)

**Decisões do Samuel**
- Newmark por ábaco: entra (o antigo tinha).
- IC e classificação de consistência e plasticidade: podem entrar; ver como fica na tela antes de fechar.
- Avisos extras de tensões (Ko > 1, γnat > γsat): entram.
- Recalque: ele prefere o antigo; vai refinar ao final. Divisão automática de camada espessa: voltar ao comportamento do antigo.
- Compactação (máximo fora da faixa): pediu mais detalhes (ver resposta no chat); decidir depois.
- Quatro escolhas geostáticas: pediu a lista (ver `decisoes-redesign-edusolos.md`, seção 5); decidir depois.
- Sobre (contato, livros e normas): o Samuel passa depois.
- O Aprender tem 13 assuntos (2 prontos, 11 em breve).

**Princípios novos**
- Alguns gráficos eram melhores no app antigo (granulometria, carta de plasticidade). Recuperar da branch `dev` e refazer com a identidade nova, sem copiar o visual antigo.
- Muitas telas devem caber sem rolagem quando isso não as deixar pequenas demais. Piso de escala: 0,85.
- A Fase 2 conferiu só os cálculos. Falta uma **auditoria tela a tela, antigo contra novo** (fluxo, textos, gráficos, o que cada tela mostra e liga), porque o redesign veio do design sem conexão contínua com o app anterior.

**Feito nesta rodada**
- **Casca única compartilhada (`ContextoCasca.jsx`, `Casca.jsx`, `BarraLateral.jsx`, `BarraTopo.jsx`, `estilo/casca.css`):** uma única barra lateral (recolhida por padrão, fixa com rodapé sempre visível e adaptada ao contexto de Aprender × Ferramentas) e uma única barra do topo em todas as rotas, sincronizando tema claro/escuro e gaveta mobile (com rótulos completos no celular). Removidos cabeçalhos duplicados e alinhados título + `Exemplos`/`Limpar` numa única linha.
- **Encaixe em tela (`1536×690`, `1920×875`, `390×844`):** `Escala.jsx` sem CSS zoom forçado; `Aprender` em tela cheia com esticamento horizontal, cabeçalho sobreposto alinhado ao título, zero sobreposição sobre potes/árvores/solo e zero rolagem; `Ensaiar` encaixado na altura útil sem rolagem; `Início` adaptado a tema claro/escuro.
- **Granulometria e Índices (`CartaPlasticidade.jsx`, `CurvaGranulometrica.jsx`):** carta de plasticidade refeita com regiões coloridas (CL, CH, ML/OL, MH/OH, CL-ML) na Granulometria e em Resultados de Índices e Limites; curva granulométrica refeita no modelo do app antigo (faixas creme, nomes em vermelho no topo, subdivisões da areia, grade log fina, curva verde-escura suave com pontos circulares e selos D10/D30/D60 livres de sobreposição).
- **Tensões, Acréscimo, Compactação e regra sem fórmulas:** aviso extra `K0 > 1` em Tensões (junto com `γnat > γsat`); alternador Exato × **Ábaco de Newmark** em Acréscimo de tensões (tabela exata do app antigo); auditoria da Compactação concluída; equações de ajuste removidas de Índices e Compactação.
- **Verificação:** 31 testes passando, 0 erros de lint, build limpo e verificação visual no navegador em `1536×690`, `1920×875` e `390×844` (claro e escuro).

**Aberto**
- **Recalque (Passado / Presente / Futuro):** plano detalhado pronto em `planejamento/10-plano-correcao-recalque.md`.
- **Talude (`TaludeAnimado.jsx`):** mantida a edição local do usuário para refino final posterior.
- HUD do laboratório 3D (textos e botões pequenos) e pendências de longo prazo (conteúdo dos 11 assuntos do Aprender, Cisalhamento, contatos/livros/normas da página Sobre, README/docs).

## Depois da rodada de refino (20 a 24/12/2026)

**Feito**
- Escala fixa independente de zoom, topbar idêntica em todas as telas, gráficos sempre no tema claro, edição de camada em janela no Tensoes, animação do Aprender só na primeira vez; saíram o ábaco de Newmark e o aviso de rascunho (`312905b`).
- Anotações de uso: layout largo (teto de 1560 px), exemplos editáveis com cor, ampliar e baixar gráficos, LL em escala log, categorias de plasticidade e consistência, dicas com norma em todos os campos, avisos com barra de tempo e campo com erro em vermelho (`43bde9a`, `3cbf714`).
- Auditoria do Calcular: PNG com eixos e grade, curva de fluidez como no antigo, perfil do Tensoes menor, sedimentação sem vazio (`1d35093`, `41c1a0d`).
- Nova logo e identidade visual (`a92e35f`); versão 2.0.0 (`a1816e4`).
- Laboratório 3D: ensaios 3 a 6 prontos, motor compartilhado, som novo, estúdio e luvas (PRs 3 a 5).
- 24/12: pastas reorganizadas (`docs/` e `design/`), README e docs reescritos para o app atual, avisos de lint zerados, endereço curto `/aprender/consistencia` leva à tela do assunto.

**Aberto**
- Recalque por períodos (passado, presente e futuro): `plano-recalque.md`.
- Os 11 assuntos do Aprender (telas e ilustrações já nos artefatos do Claude) e os itens da barra lateral do Aprender ainda clicáveis.
- Cisalhamento; ensaios 7 a 16 do laboratório 3D; contato, livros e normas da página Sobre; migração gradual de `logica/` para TypeScript.
