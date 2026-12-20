# Levar as telas para o projeto atual

As telas são em JavaScript, para React 18. Funcionam com o Tailwind 3 do site e não dependem dele.

## 1. Copiar

1. `src/edusolos/` para dentro do `src/` do projeto.
2. `public/laboratorio-3d/` para dentro do `public/` do projeto. É o laboratório 3D da tela Ensaiar, com o Three.js r128 junto.
3. `npm install react-router-dom html-to-image`

`html-to-image` só é usada nos botões de baixar gráfico. Não consegui confirmar pelo site publicado qual roteador você usa. As telas foram feitas para o `react-router-dom` 6.

## 2. Criar as rotas

```jsx
import { rotasEduSolos } from './edusolos';

<Routes>
  {rotasEduSolos}
  {/* suas outras rotas */}
</Routes>
```

- Deixe essas rotas **fora** do layout atual. As telas têm menu próprio.
- Os endereços são os do site: `/indices-limites`, `/granulometria`, `/compactacao`, `/tensoes`, `/acrescimo-tensoes` e `/recalque-adensamento`. Tire as rotas antigas ou mude os endereços em `rotas.js`.
- Tire as telas do aviso "Versão Desktop Apenas". Elas funcionam no celular.
- Cada tela é baixada só quando é aberta.

## 3. Opções pelo endereço

| Endereço | O que faz |
|---|---|
| `/compactacao` | Abre vazia |
| `/compactacao?exemplo=mod` | Abre com um exemplo |
| `/granulometria?modo=completa&etapa=sed` | Abre numa etapa: `pen`, `sed`, `lim` ou `res` |
| `/indices-limites?etapa=ll` | Etapas: `dados`, `ll`, `lp` ou `res` |
| `/aprender?parte=2` | Início do Aprender numa parte: `1`, `2` ou `3` |
| `/aprender/indices?parte=consist` | Partes: `fases`, `indices`, `consist` ou `teste` |

Exemplos de cada ferramenta:

| Ferramenta | `exemplo` |
|---|---|
| Índices | `areia`, `mole`, `org`, `fina` |
| Granulometria | `sc`, `ml`, `gp` e `zb`. O `zb` é a amostra 01 da planilha |
| Compactação | `normal`, `int`, `mod` |
| Tensões | `aa`, `fc`, `aq` |
| Acréscimo | `ret`, `fai`, `cir`, `pon` |
| Recalque | `ate`, `sap`, `duas` |

Trocar de etapa dentro da tela ainda não muda o endereço.

## 4. Pastas de `src/edusolos`

| Pasta | O que tem |
|---|---|
| `telas/` | Uma tela por arquivo |
| `logica/` | Contas, exemplos e desenho dos gráficos, sem React |
| `componentes/` | Menu lateral, leitura do endereço e download de figura |
| `estilo/` | `base.css` (letra e impressão), `ferramentas.css` (Calcular e Aprender de índices) e um arquivo para cada tela de abertura |
| `rotas.js` | Todos os endereços |

As telas foram convertidas do canvas. O conteúdo visual está no `render()`, com estilos na própria marcação, e os dados vêm de `renderVals()`. Para mudar um texto ou uma cor, procure no `render()`. Para mudar uma conta, vá em `logica/`.

### Funções principais de `logica/`

| Arquivo | Função | O que devolve |
|---|---|---|
| `indicesLimites.js` | `indices`, `liquidez`, `plasticidade` | Índices físicos, LL com a reta, LP |
| `granulometria.js` | `completa`, `uscs`, `hrb`, `equip` | Curva e diâmetros, classificações, calibração do densímetro |
| `compactacao.js` | `calc` | Pontos, parábola e ponto ótimo |
| `tensoes.js` | `perfil`, `tensoes` | Camadas com a água, tensões em cada profundidade |
| `carga.js` | `bous`, `faixa`, `circ`, `retang`, `dois` | Acréscimo de tensão por tipo de carga |
| `recalque.js` | `camadas`, `Um`, `tempoEm` | Recalque por camada, adensamento, tempo até uma porcentagem |
| `comum.js` | `num`, `fm`, `casca` | Leitura com vírgula, escrita com vírgula, tema e menu |

Em `logica/indicesLimites.js` e `logica/granulometria.js` ainda são montados textos de passo a passo que nenhuma tela mostra. Podem ser apagados.

## 5. O que já funciona e o que falta

Funciona:

- Tema claro e escuro, e menu recolhido. Ficam guardados no navegador.
- "Imprimir ou salvar em PDF", que abre a impressão do navegador sem menu e sem botões.
- "Baixar gráfico", "Baixar perfil" e "Baixar corte", em PNG.
- Colar colunas do Excel nas leituras do densímetro.
- Arrastar pontos no Acréscimo, com mouse, toque ou setas do teclado.

Falta:

- Guardar os dados digitados. Ao recarregar ou sair da tela, eles se perdem. O mesmo vale para equipamentos e exemplos salvos pela pessoa.
- Levar dados de uma ferramenta para outra. No Recalque, "Trazer do perfil e da carga" usa os exemplos prontos, e não o que a pessoa digitou em Tensões e Acréscimo.
- As telas do Aprender para 11 tópicos. Os endereços `/aprender/origem`, `/aprender/classificacao` e parecidos caem na rota `*`. Os ids estão em `logica/aprenderCenas.js` (`ASSUNTOS`).

## 6. Estilos

- Toda regra de CSS começa por uma classe `.edusolos...`, e os nomes de animação têm prefixo. Nada muda nas páginas antigas, com uma exceção: `base.css` tira a margem do `body`, como o Tailwind já faz.
- Testei com o CSS base do Tailwind 3 carregado depois. A diferença fica em até 4 px de altura em algumas telas.

## 7. Ensaiar e o laboratório 3D

- `telas/Ensaiar.jsx`: cabeçalho, faixa de abertura (três passos, sem escolha de solo) e o laboratório ocupando o resto da altura. A tela tem `height: 100dvh` e cabe num notebook sem rolar; no celular, rola.
- `componentes/Laboratorio3D.jsx`: carrega os arquivos de `public/laboratorio-3d/` uma vez, na ordem do `index.html` do laboratório, e monta com `EduLab3D.mount`. Os arquivos de cada ensaio (`ensaios/<id>/`) são pedidos pelo registro em segundo plano; o componente troca os endereços deles para a pasta `/laboratorio-3d/`. Ao sair da tela, chama `destroy()`, que também fecha os ensaios abertos e tira as teclas que eles registraram.
- Para pôr um ensaio novo, registre em `public/laboratorio-3d/ensaios/registry.js`. A tela não muda.
- Ao fazer um ensaio, o laboratório pede a tela cheia do navegador; se ela for negada, cobre a janela por CSS (`.stage.lab3d.fill.ens-on`). O menu do ensaio (Esc) tem os controles, a dica, o som, reiniciar e sair.
- Por enquanto nenhum dado do Calcular chega ao laboratório, nem o contrário. A faixa diz que os números "seguem para o Calcular": isso ainda é só texto.
- Se o site tiver service worker, confira se ele não devolve o `index.html` do app no lugar de `/laboratorio-3d/`. No `vite-plugin-pwa`, a opção é `workbox.navigateFallbackDenylist: [/^\/laboratorio-3d/]`.
- `lab3d.css` e `engine/hud.css` usam a classe global `.stage` e várias `.ens-*`. Se o site já usa `.stage`, renomeie nos dois. As classes da página (`ep-*`) ficam em `estilo/ensaiar.css`.
- Ainda não foi testado em celular real nem em notebook simples. O desenho usa WebGL e o som só liga depois do primeiro clique.

## 8. Início do Aprender (20/12/2026)

- `telas/Aprender.jsx`: três partes com setas, abas embaixo e deslize entre elas. Estado `pag`; a prop `parte` vem do endereço.
- `logica/aprenderCenas.js`: `FUNDO` (gradientes), `CENAS` (as três ilustrações em SVG, como texto), `PARTES` (títulos) e `ASSUNTOS` (os 13 tópicos, com posição em % da cena de 1440 × 900 e o id do endereço).
- As ilustrações são inseridas com `dangerouslySetInnerHTML`. O conteúdo é fixo e vem do próprio pacote, então não há risco de texto de fora; mesmo assim, o ideal é transformar cada cena em componente quando for mexer nos desenhos.
- `estilo/aprender.css` foi refeito a partir do protótipo; animações com prefixo `apr-`. Todas param com `prefers-reduced-motion`.
- Os assuntos 2 e 3 levam a `/aprender/indices` e `/aprender/indices?parte=consist`. Os demais, a `ROTAS.assunto(id)`.
- Largura mínima de 1180 px: no celular a tela rola de lado. Falta a versão de celular.
