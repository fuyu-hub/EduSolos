# Arquivos do canvas (Claude Design)

Cópia de todos os arquivos do artefato "EduSolos: telas do redesign" em 20/12/2026:
https://claude.ai/artifact/3JvAr5GCdiFKgghEZzSWow

São **protótipos**. Servem para consultar como uma tela foi desenhada, não para rodar no app. O código para o app está em `../react/`.

## O que tem

- `project/canvas.json`: lista de todas as telas (`boards`), com título, página do canvas (`page`), posição e tamanho. As páginas são: Telas principais, Calcular (seis ferramentas), Aprender: índices e limites, Ensaiar: telas finais.
- `project/*.dc.html`: uma tela por arquivo. As telas grandes (`Inicio`, `Aprender`, `Calcular`, `IndicesLimites`, `Granulometria`, `Compactacao`, `Tensoes`, `Acrescimo`, `Recalque`, `AprIndices`, `Ensaiar`) têm o desenho e a lógica. As pequenas (`InicioTalude`, `CompEsc`, `CelLL`...) só abrem uma grande num estado: tema escuro, exemplo, etapa ou largura de celular.
- `geradores/`: scripts em Python que geraram as três partes do início do Aprender (`cenas.py` desenha, `aprender2.py` monta o arquivo) e o que levou essas partes para o React (`react_aprender.py`). Só servem se for redesenhar as cenas do mesmo jeito.

## Como ler um `.dc.html`

| No arquivo | Em React |
|---|---|
| `{{ nome }}` | Valor que vem de `renderVals()` no script do fim do arquivo |
| `<sc-if value="{{ x }}">` | `{x ? ... : null}` |
| `<sc-for list="{{ itens }}" as="i">` | `itens.map((i) => ...)` |
| `<dc-import name="Inicio" modelo="talude">` | `<Inicio modelo="talude" />` |
| `onClick="{{ fn }}"` | `onClick={fn}` |
| `class Component extends DCLogic` | Componente com `state` e `setState` |
| `data-props` no `<script>` | Props da tela e seus valores padrão |
| `hint-placeholder-...` | Só para o editor. Ignore |

## Qual tela do canvas vira qual arquivo React

| Canvas | React (`react/src/edusolos/telas/`) | Endereço |
|---|---|---|
| Inicio (+ 6 perguntas) | `Inicio.jsx` | `/?modelo=talude` |
| Aprender, AprenderP2, AprenderP3 | `Aprender.jsx` | `/aprender?parte=2` |
| AprIndices e variações | `AprenderIndices.jsx` | `/aprender/indices?parte=consist` |
| Calcular, CalcularMenu | `Calcular.jsx` | `/calcular` |
| IndicesLimites e variações | `IndicesLimites.jsx` | `/indices-limites` |
| Granulometria e variações | `Granulometria.jsx` | `/granulometria` |
| Compactacao e variações | `Compactacao.jsx` | `/compactacao` |
| Tensoes e variações | `Tensoes.jsx` | `/tensoes` |
| Acrescimo e variações | `Acrescimo.jsx` | `/acrescimo-tensoes` |
| Recalque e variações | `Recalque.jsx` | `/recalque-adensamento` |
| Ensaiar, EnsaiarSalas, Sala*, CelLab, CelSala* | Não vão para o React. O Ensaiar do app usa o laboratório 3D (`../../laboratorio-3d/`) | `/ensaiar` |

`AprenderP2` e `AprenderP3` são cópias de `Aprender` abertas em outra parte, só para aparecerem lado a lado no canvas. No React é uma tela só.
