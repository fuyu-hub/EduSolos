# Design do EduSolos

Material de referência do redesign feito no Claude Design (versão de 20/12/2026). Fica fora do build, do lint e dos testes.

As telas são **protótipos**: textos, cores, letra e espaçamentos são referência fiel, mas o app real (`src/edusolos/`) já mudou muita coisa depois deles. Na dúvida, vale o app.

| Pasta | Conteúdo |
|---|---|
| `telas/` | Imagens das telas: computador, tema escuro, situações (vazia, exemplos, etapas) e celular. `0-novas-aprender-e-talude` tem as mais recentes. |
| `artefato/` | Arquivos do canvas (`.dc.html` e `canvas.json`) e os geradores em Python das cenas do Aprender. Os `.dc.html` só abrem no Claude Design. Veja `artefato/LEIA-ME.md`. |
| `elementos/` | Logo, ícones, figuras e equipamentos em SVG separados. |
| `identidade/` | Cores, letra, formas, figuras e jeito de escrever. |
| `referencias/` | Planilha de curva granulométrica usada na tela de sedimentação. |

## Fora desta pasta

- **Aprender**: as telas dos 14 tópicos e os 13 lotes de ilustrações (já no app) estão nos artefatos do Claude, não aqui. O canvas geral do redesign é o artefato "EduSolos: telas do redesign".
- **Planos e decisões** do redesign: `docs/planejamento/`. Os planos 1 a 5 do pacote original estão em `docs/historico/`.
- O pacote React do protótipo (`redesign/react`) foi apagado depois que virou o app; ele continua no histórico do git.
