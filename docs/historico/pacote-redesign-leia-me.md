> **Histórico.** Documento superado, guardado só como registro. Não descreve o app atual: veja `docs/README.md`.

# EduSolos: projeto do redesign

Tudo o que foi feito no redesign do EduSolos até 20/12/2026: o laboratório 3D, o pacote React das telas, os arquivos do canvas do Claude Design, as imagens das telas e a documentação.

> **As telas são protótipos.** Servem de referência visual e de comportamento, e várias coisas vão precisar de ajuste no app real. Leia `PROTOTIPO-LEIA-ANTES.md` primeiro.

| Pasta ou arquivo | O que tem |
|---|---|
| `decisoes-redesign-edusolos.md` | Decisões gerais do redesign (Aprender, Calcular, Ensaiar), do jeito que você mandou. |
| `documentos/modulos-edusolos.md` | Itens de cada módulo: Calcular, Aprender e os ensaios do Ensaiar. |
| `documentos/guia-visuais-ensaios-edusolos.md` | Guia dos visuais dos ensaios: decisões, fotos e fontes, termos de busca, ficha de cada ensaio, regras de desenho. |
| `documentos/notas-implementacao-edusolos.md` | Notas de implementação de cada tela do Calcular. |
| `documentos/indices-limites-correcoes.md` | Correções e regras de Índices e limites, testadas no site atual em 17/12. |
| `documentos/anotacoes-redesign.md` | Primeira análise do site atual (15/12): decisões iniciais, erros encontrados e a amostra virtual. |
| `laboratorio-3d/` | O laboratório 3D como está no artefato "EduSolos: Ensaiar com o laboratório 3D": motor em `engine/`, registro e uma pasta por ensaio em `ensaios/` (1 Amostragem e preparação, 2 Identificação tátil-visual), `index.html` com a tela Ensaiar e o Three.js r128 junto. Abra por um servidor local (`npx serve`). Documentação técnica em `DOCUMENTACAO.md`. |
| `PROTOTIPO-LEIA-ANTES.md` | O que é referência fiel e o que ajustar ao implementar. |
| `redesign/` | Pacote React das telas (JSX), identidade visual, elementos e planejamento. Antes de rodar, `npm install` em `redesign/react`. |
| `redesign/artefato/` | Todos os arquivos do canvas do Claude Design (`.dc.html` e `canvas.json`), com um guia de como ler cada um. |
| `redesign/telas/` | Imagens das telas. A pasta `0-novas-aprender-e-talude` tem as desta versão. |
| `redesign/planejamento/6-plano-aprender.md` | Plano aprovado do Aprender: 13 tópicos, etapas e recursos de cada um. |
| `referencias/` | Planilha de curva granulométrica usada na tela de sedimentação. |

## O que mudou nesta versão (20/12/2026)

- **Aprender, início em três partes.** Os 13 tópicos do plano, distribuídos em três cenas (Formação e caracterização, Comportamento do solo, Obras de terra), com setas dos lados e abas embaixo. Em React: `telas/Aprender.jsx`, `logica/aprenderCenas.js` e `estilo/aprender.css`. Abre numa parte pelo endereço `/aprender?parte=2`.
- **Início, pergunta do talude.** Em vez de um bloco deslizando, mostra a superfície de ruptura curva: apagada com FS alto, mais forte e com trinca no topo perto de 1, e a massa escorregando (escarpa no alto, abaulamento no pé) abaixo de 1. Em React: `fTalude` em `logica/inicio.js`, o SVG em `telas/Inicio.jsx` e a animação `ini-rompe` em `estilo/inicio.css`.
- **Calcular.** A tela inicial do canvas agora mostra as seis ferramentas prontas. O React já estava assim.
- **Canvas inteiro no pacote**, em `redesign/artefato/`, e as imagens das telas de volta em `redesign/telas/`.
- **Plano do Aprender** em `redesign/planejamento/6-plano-aprender.md`.
- Conferido: `npm run build` e `npm test` (19 testes) sem erros em `redesign/react`.

## Versão anterior (19/12/2026)

- O laboratório 3D é o da sua reorganização (motor, registro, ensaios `amo` e `tat`). `redesign/react/public/laboratorio-3d/` tem uma cópia dele, sem o `index.html`.
- A tela `Ensaiar.jsx` é a do artefato "Ensaiar com o laboratório 3D": cabeçalho, faixa com três passos e o laboratório no resto da altura, sem escolha de solo. As classes da página começam com `ep-` para não esbarrar nas `ens-*` do laboratório.
- `Laboratorio3D.jsx` carrega a nova ordem de scripts e aponta os arquivos de cada ensaio para `/laboratorio-3d/`. A prop `cor` virou opcional.
- A tela `Ensaiar` do Claude Design (bancada em SVG) e as salas em 2D não vão para o React. As outras onze telas do canvas não mudaram desde a última vez; o pacote React delas é o mesmo.
- Sai `logica/ensaiar.js` (os três solos da faixa antiga).

Dois pontos para decidir: a faixa da tela diz "16 ensaios" e os documentos dizem 18; e o catálogo de solos do motor só está conferido para a areia argilosa.

Fora do zip: a pasta `testes/` do laboratório 3D. O canvas continua no artefato "EduSolos: telas do redesign": https://claude.ai/artifact/3JvAr5GCdiFKgghEZzSWow
