# Auditoria tela a tela: app antigo (`dev.edusolos.pages.dev`) contra o redesign

Atualizada em 20/12/2026 após a rodada de refino. O antigo só tem 4 ferramentas; o redesign tem 6 mais Início, Aprender e Ensaiar.

| Tela | Antigo | Novo | Veredito |
|---|---|---|---|
| Índices e limites | 4 abas (físicos, LL, LP, resultados), diagrama de fases, Dr, IC e classificações | Mesmas 4 etapas, diagrama de fases em recipiente, Dr, **IC + classificações de plasticidade e consistência** e **Carta de plasticidade colorida** em Resultados (sem fórmulas expostas) | **Concluído.** |
| Granulometria | Frações, barra de composição, USCS e HRB lado a lado com IG e "subleito", carta de plasticidade com regiões coloridas, curva granulométrica com faixas creme e nomes em vermelho | Versão simplificada e completa, Cu e Cc, **Carta de plasticidade refeita com regiões coloridas** (CL, CH, ML/OL, MH/OH, CL-ML) e **Curva granulométrica refeita no modelo do antigo** (faixas creme, nomes em vermelho no topo, grade log fina, curva verde-escura suave e pontos circulares). Exemplo SC usa `5/15/25/16/13/26`. | **Concluído.** |
| Compactação | Abas Resultados (`w_ót`, `γd,máx`, tabela de pontos) e Gráficos (`CurvaCompactacao` com parábola e saturação 100%) | Mostra cilindro, pontos (`w` e `ρd`), resultados ótimos e gráfico (parábola, ponto ótimo e curva de saturação 100%) na mesma tela, sem fórmulas expostas. Mantido aviso sem ótimo quando máximo cai fora da faixa ensaiada. | **Auditado — paridade completa.** |
| Tensões geostáticas | Desenho técnico em preto e branco com hachuras, cotas, NA, camadas clicáveis e editáveis, avisos `γnat > γsat` e `K0 > 1` | Desenho técnico em `PerfilSolo.jsx` (camada escolhível e editável), com os dois avisos extras (`γnat > γsat` e `K0 > 1`). | **Concluído.** |
| Acréscimo de tensões | Boussinesq, Carothers, Love e Newmark (com alternância entre Fórmula e Ábaco tabelado) | Todos os 4 tipos numa tela só + **alternância Exato (contínuo) × Ábaco de Newmark** para carga retangular. | **Concluído.** |
| Recalque | Perfil por camadas com abas **Passado / Presente / Futuro** (camada de argila, base drenante/impermeável e aterros por período) | Atualmente usa entrada direta/perfil simplificado. **Plano pronto em `planejamento/10-plano-correcao-recalque.md`** para migração na etapa final. | **Pendente (próxima etapa).** |

## O que o redesign trouxe e o antigo não tinha
Início, Aprender (13 assuntos em 3 partes, 2 prontos e 11 em breve), Ensaiar (laboratório 3D), casca única (barra lateral + barra do topo compartilhadas), rascunho automático, exemplos guardados com nome, exportação de gráfico PNG com data, Sobre, 404, boas-vindas.
