# Arquitetura do EduSolos

Atualizado em 24/12/2026 (versão 2.0.0).

## Visão geral

Aplicação de uma página só (SPA) em React 18 com React Router 6, construída com Vite. Não há servidor: as contas, o rascunho e os exemplos guardados ficam no navegador. A publicação é estática (Cloudflare Pages; `public/_redirects` manda todo endereço para o `index.html`).

Dependências de execução: `react`, `react-dom`, `react-router-dom` e `html-to-image` (para baixar os gráficos em PNG). Nada de biblioteca de componentes, de gráficos ou de CSS: figuras e gráficos são SVG escritos à mão, e os estilos ficam em CSS próprio com variáveis de tema.

## Pastas

```
src/
  main.jsx                 entrada: provedor da casca, roteador, escala, boas-vindas e avisos
  edusolos/
    index.js               exporta as rotas e carrega o CSS base
    Rotas.jsx              todas as rotas, dentro da casca
    rotas.js               endereços, título e descrição de cada rota
    componentes/           peças compartilhadas (casca, barras, janelas, gráficos, laboratório 3D)
    logica/                contas e regras, sem React; testes em *.test.js
    telas/                 uma tela por rota
    estilo/                CSS por área (base, casca, ferramentas, aprender, ensaiar, início, apoio, sobreposições) e a fonte Outfit
public/
  laboratorio-3d/          o laboratório 3D (Three.js r128), carregado por componentes/Laboratorio3D.jsx
docs/                      guias, planejamento e histórico
design/                    material de referência do Claude Design (fora do build, do lint e dos testes)
```

## Casca única

Todas as telas ficam dentro de `componentes/Casca.jsx`, que monta a barra lateral (`BarraLateral.jsx`) e a barra do topo (`BarraTopo.jsx`). O estado compartilhado (tema claro/escuro, menu recolhido, gaveta do celular) mora em `ContextoCasca.jsx` e é lido com `useCasca()`. A barra lateral muda conforme o modo: no Aprender mostra a trilha dos assuntos; nas ferramentas, a lista do Calcular.

## Escala fixa

`componentes/Escala.jsx` desenha o app como se a janela tivesse 1920 px de largura e aplica um fator entre 0,75 e 1,5. Assim o app ocupa a mesma fração da tela qualquer que seja o zoom do navegador ou a escala do Windows. Abaixo de 1000 px (celular e tablet) não há escala: vale o layout responsivo. A altura útil já corrigida fica na variável CSS `--vh100`.

## Ferramentas do Calcular

Cada ferramenta segue o mesmo desenho:

- **Contas** em `logica/<ferramenta>.js`, puras e testadas em `logica/contas.test.js`.
- **Tela** em `telas/<Ferramenta>.jsx`, aberta por `componentes/PelaRota.jsx`, que lê as opções do endereço.
- **Rascunho e exemplos guardados** por `logica/comRascunho.js`. O rascunho fica no `sessionStorage` (sobrevive a recarregar, some ao fechar o site); os exemplos guardados com nome ficam no `localStorage`.
- **Armazenamento** em `logica/armazenamento.ts`: chaves com prefixo `edusolos-` e versão do esquema. Dado corrompido, versão diferente ou navegador que bloqueia o armazenamento voltam ao padrão sem erro. `limparAntigas()` apaga as chaves do app antigo na abertura.
- **Dicas** com a norma de cada campo em `logica/dicas.js`, mostradas por `componentes/Dica.jsx`. Campo com erro ganha `aria-invalid` e um aviso vermelho (`AlertaErros.jsx`).
- **Gráficos**: todo cartão `.gc` ganha botões de ampliar e baixar (`ExpandirGraficos.jsx`). `baixarFigura.js` gera o PNG com a data no nome. Os gráficos usam sempre o tema claro.
- **Avisos de ação** (rascunho restaurado, guardado, excluído) por `logica/avisos.ts` e `componentes/Avisos.jsx`.

## Aprender

`telas/Aprender.jsx` mostra as três cenas (SVG em `logica/aprenderCenas.js`) com setas e abas; abaixo de 1000 px vira uma lista. Os 14 tópicos (número, id, título e posição na cena) ficam em `logica/aprenderAssuntos.js`.

Todos os tópicos usam a mesma tela, `telas/Topico.jsx`, no endereço `/aprender/<id>`. O conteúdo de cada um fica em `conteudo/aprender/<id>.js` e é baixado só ao abrir. Um bloco de seção é um parágrafo (texto, com `**negrito**`), `lista`, `tabela` ou `figura`. Cada lugar de mídia é um `espaco` com código único (ex.: `05-03b`), tipo, proporção e a descrição, que também é o texto alternativo. As ilustrações (`imagem` e `animacao`) são arquivos `public/aprender/<código>.svg`, baixados quando chegam perto da tela e postos dentro da página por `componentes/Ilustracao.jsx`, para usarem a fonte do app; por isso os ids de cada SVG precisam ser únicos (prefixo `i<código>-`). Imagem que não é SVG e vídeo indicam o nome em `arquivo`. Toda figura abre em tela cheia ao toque, com zoom (`componentes/Ampliavel.jsx`). As fotos (`foto`) ficam em `logica/aprenderFotos.js`, por código de espaço, com legenda, texto alternativo, autor, licença e fonte; os arquivos estão em `public/aprender/fotos/`. Só entra foto de licença livre. Espaço sem foto mostra "Foto em preparação" e, em desenvolvimento, o código e a descrição. Os espaços do tipo `grafico` são desenhados por `componentes/GraficoAprender.jsx` com os dados de `logica/aprenderGraficos.js`, que usa as contas do Calcular; a chave de cada gráfico é o código do espaço.

`telas/AprenderIndices.jsx` e `logica/aprenderIndices.js` são a tela antiga de índices e consistência. Não têm mais rota; ficaram no repositório pelas figuras interativas.

## Laboratório 3D

`componentes/Laboratorio3D.jsx` carrega os scripts de `public/laboratorio-3d/` e monta o laboratório na tela Ensaiar. O laboratório tem documentação e testes próprios:

- `public/laboratorio-3d/DOCUMENTACAO.md`: motor, histórico de versões e decisões.
- `public/laboratorio-3d/ENSAIOS.md`: situação de cada um dos 16 ensaios.
- `public/laboratorio-3d/GUIA-CRIACAO-ENSAIOS.md`: como criar um ensaio novo.
- Testes: `node testes/rodar.js` dentro de `public/laboratorio-3d/`.

## Qualidade

- `npm test`: contas e armazenamento (Vitest).
- `npm run lint`: ESLint com TypeScript, React Hooks e React Refresh.
- Regras de produto: sem fórmulas na tela, números com vírgula, alvos de toque de pelo menos 44 px, texto de pelo menos 14 px, nenhuma informação só por cor e respeito a `prefers-reduced-motion`.
