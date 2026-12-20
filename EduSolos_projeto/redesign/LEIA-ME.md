# EduSolos: pacote do redesign

Versão de 20/12/2026. As telas são protótipos: veja `../PROTOTIPO-LEIA-ANTES.md`.

| Pasta | Conteúdo |
|---|---|
| `react/` | As 11 telas do Claude Design em React (JSX), prontas para rodar e copiar. O tema escuro, as situações (vazia, exemplos, etapas) e o celular são estados das próprias telas |
| `planejamento/` | Plano, conteúdo dos módulos, correções do site, decisões, notas de implementação e o plano do Aprender (`6-plano-aprender.md`) |
| `artefato/` | Arquivos do canvas do Claude Design, com guia de leitura |
| `telas/` | Imagens das telas, de computador, tema escuro, situações e celular |
| `identidade/` | Cores, letra, formas, figuras e jeito de escrever |
| `elementos/` | Logo, ícones, figuras e equipamentos em SVG separados |

## Ver funcionando

Precisa do Node 18 ou mais novo.

```
cd react
npm install
npm run dev
```

`npm test` confere as contas com os valores esperados.

## Por onde começar

1. `react/INTEGRACAO.md`: como levar as telas para o projeto atual.
2. `planejamento/1-plano.md`: o que está pronto e a ordem sugerida.
3. `planejamento/5-notas-implementacao.md`: detalhes de cada tela.
4. `react/CLAUDE.md`: regras para as próximas telas. Se usar o Claude Code, copie este arquivo para dentro da pasta `edusolos` do projeto.

## Situação

| Parte | Situação |
|---|---|
| Início, com seis perguntas que se alternam | Pronta |
| Aprender, início em três partes com os 13 tópicos | Pronta |
| Aprender: índices e limites | Pronta |
| Aprender: outros 11 tópicos | A fazer, depende do conteúdo (plano em `planejamento/6-plano-aprender.md`) |
| Calcular: menu e seis ferramentas | Prontas |
| Calcular: cisalhamento | A fazer |
| Ensaiar, com o laboratório 3D | Pronta para integrar (`Ensaiar.jsx` + `Laboratorio3D.jsx`) |
| Ensaio 1, Amostragem e preparação | Jogável, em primeira pessoa |
| Ensaio 2, Identificação tátil-visual | Jogável, em primeira pessoa |
| Demais ensaios (3 a 16) | A fazer |
| Símbolo do app | A definir |

Canvas com as telas: https://claude.ai/artifact/3JvAr5GCdiFKgghEZzSWow
