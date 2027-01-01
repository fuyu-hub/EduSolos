# Plano de Correções — Módulo de Recalque por Adensamento

Este documento descreve o plano de migração do fluxo do app antigo (`6ae58fe`: `src/pages/RecalqueAdensamento.tsx`, `src/modules/recalque/components/DiagramaRecalque.tsx` e `src/lib/calculations/recalque-adensamento.ts`) para o redesign em `src/edusolos/`, mantendo a identidade visual nova (Outfit, variáveis de tema claro/escuro, sem fórmulas na tela, alvos `≥ 44 px`, exportação PNG com data).

---

## 1. Diferença principal (Antigo × Redesign atual)

| Aspecto | App antigo (`6ae58fe`) | Redesign atual (`src/edusolos`) |
|---|---|---|
| Modelo de entrada | **Perfil por camadas** em 3 períodos históricos: **Passado** (`σ′vm`), **Presente** (`σ′v0`) e **Futuro** (`σ′vf`) | Entrada direta de `σ′v0`, `σ′vm` e `Δσ` (ou importação de perfil/carga fixos de exemplo) |
| Interação visual | Desenho interativo do perfil com clique direto na **camada de argila**, na **base** (drenante ou impermeável) e nas **camadas de aterro** acima | Desenho ilustrativo do terreno recalcando + lista de cartões de camada |
| Cálculo das tensões | Calcula tensões geostáticas no ponto médio da camada de argila para cada um dos 3 períodos (reutilizando o motor de tensões geostáticas) | Usa valores digitados ou interpolação estática de 3 perfis prontos |
| Camada espessa | Não subdivide automaticamente (usa ponto médio da camada) | Possui agrupamento opcional |

---

## 2. Arquitetura proposta (na identidade visual nova)

### 2.1 Camada de lógica (`src/edusolos/logica/recalque.js`)
1. **Estrutura de estado do perfil histórico:**
   - `periodo`: `'passado' | 'presente' | 'futuro'` (padrão `'presente'`).
   - `argila`: `{ espessura, gamaNat, gamaSat, profundidadeNA, e0, cc, cs, cv }` (camada compressível única central, editável pelo desenho).
   - `base`: `{ drenante: boolean }` (`true` → drenagem dupla `Hd = H/2`; `false` → drenagem simples `Hd = H`).
   - `aterros`: `{ passado: Camada[], presente: Camada[], futuro: Camada[] }`, cada camada com `{ nome, tipo, espessura, gamaNat, gamaSat }`.
   - `config`: `{ gw: '10', naGlobal: '' }` (nível d'água e peso específico da água).
2. **Motor de tensões nos 3 períodos (reutilizando `perfil` + `tensoes` de `logica/tensoes.js`):**
   - Para cada período (`passado`, `presente`, `futuro`), montar a pilha `[...aterros[periodo], argila]` e calcular a tensão efetiva vertical `σ′v` no **centro da camada de argila** (`z_centro = sum(h_aterros) + h_argila / 2`).
   - Obter automaticamente:
     - `σ′vm` = tensão efetiva no centro da argila no **Passado** (se igual ou menor que o Presente, trata como normalmente adensada com aviso amigável).
     - `σ′v0` = tensão efetiva no centro da argila no **Presente**.
     - `σ′vf` = tensão efetiva no centro da argila no **Futuro** (e `Δσ′ = σ′vf − σ′v0`).
3. **Cálculo do recalque e do tempo (Terzaghi):**
   - Manter a série exata `Um(T)` e `tempoEm` já conferidos na Fase 2 (e validados nos testes unitários).
   - Classificação automática da argila:
     - **Normalmente adensada (NA)** quando `OCR ≈ 1` (`σ′vm ≤ σ′v0`)
     - **Pré-adensada — trecho de recompressão (PA1)** quando `σ′vf ≤ σ′vm`
     - **Pré-adensada — ultrapassa pré-adensamento (PA2)** quando `σ′v0 < σ′vm < σ′vf`
   - Sem divisão automática de camada espessa (conforme decisão do Samuel).
4. **Exemplos prontos compatíveis:**
   - Portar os exemplos do app antigo (`6ae58fe:src/lib/exemplos/recalque-adensamento.ts`) cobrindo os 3 casos (NA, PA1 e PA2), garantindo número par de exemplos sem órfão (`exemplosCols`).

### 2.2 Componente visual do perfil (`src/edusolos/componentes/PerfilRecalque.jsx`)
- Seguir o mesmo estilo técnico limpo de `PerfilSolo.jsx` (folha branca/escura adaptada ao tema, hachuras técnicas por tipo de solo, cotas à esquerda, linha de NA em azul):
  - **Abas no topo do perfil:** `Passado (σ′vm)` · `Presente (σ′v0)` · `Futuro (σ′vf)` com indicador do valor calculado de cada período.
  - **Camadas de aterro (topo):** clicáveis para editar ou remover + botão **"Adicionar camada acima"** naquele período (com atalho opcional *"Copiar camadas do Presente"* ao entrar em Passado ou Futuro para agilizar o uso).
  - **Camada de argila (meio):** destacada e clicável para abrir edição rápida de espessura, `γnat`/`γsat`, `e0`, `Cc`, `Cs`/`Cr` e `cv`, marcando o ponto médio `zm` onde a tensão efetiva é calculada.
  - **Camada base (fundo):** clicável para alternar entre **Base drenante (areia — drenagem dupla)** e **Base impermeável (rocha — drenagem simples)**, com hachura e setas visuais de saída de água.

### 2.3 Tela `src/edusolos/telas/Recalque.jsx`
1. **Cabeçalho:** integrado à casca única (`<h1>Recalque</h1>` + `Exemplos` / `Limpar` na mesma linha).
2. **Coluna esquerda:** `PerfilRecalque` (com abas Passado / Presente / Futuro) + painel inline de edição da camada selecionada (argila, aterro ou base) — sem janelas pesadas externas.
3. **Coluna direita / Faixa de resultados:**
   - Cartões principais: **Recalque total (cm e m)**, **OCR / Estado (NA / PA)**, **`σ′v0`**, **`σ′vm`**, **`σ′vf`**, e **tempo para 50% e 90%** do adensamento (quando `cv` preenchido).
   - Controle deslizante de tempo interativo mostrando recalque `s(t)` e grau de adensamento `U(t)`.
   - Gráficos exportáveis em PNG (`baixarFigura`):
     - Curva **índice de vazios × tensão efetiva** (`e × log σ′`) marcando antes (`σ′v0`), pré-adensamento (`σ′vm`) e depois (`σ′vf`).
     - Curva **recalque no tempo** (`s × t`).
   - Sem fórmulas exibidas na tela (regra A.5).
4. **Persistência:** atualizar as chaves de `comRascunho` (`ferr: 'recalque'`) e incrementar a versão/migração segura do rascunho para descartar formatos incompatíveis sem erro.

---

## 3. Verificação planejada para quando executar

1. **Testes unitários em `contas.test.js`:** validar os 3 casos (NA, PA1, PA2), troca de drenagem simples/dupla, nível d'água dentro e acima da argila, e comparação numérica direta contra os resultados de `6ae58fe:recalque-adensamento.ts`.
2. **Verificação visual no navegador (`1536×690`, `390×844`, claro e escuro):** testar adição/edição/remoção de camadas nos 3 períodos, troca de base drenante/impermeável, exportação PNG dos gráficos e rascunho automático ao recarregar.
3. **Refino posterior:** deixar a estrutura limpa para os ajustes finais que o usuário fará em conjunto com o Talude.
