<p align="center">
  <img src="./public/favicon.svg" alt="Logo do EduSolos" width="100" />
</p>

<h1 align="center">EduSolos</h1>

<p align="center">
  <strong>Plataforma educacional de Mecânica dos Solos: aprender, calcular e ensaiar.</strong>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Versão-2.0.0-blue?style=flat-square" alt="Versão">
  <img src="https://img.shields.io/badge/Status-Em%20Desenvolvimento-orange?style=flat-square" alt="Status">
  <img src="https://img.shields.io/badge/Licença-PolyForm%20NC-green?style=flat-square" alt="Licença">
</p>

---

## O que é

O EduSolos ajuda estudantes de Engenharia Civil a entender e calcular Mecânica dos Solos, com base nas normas da ABNT. Tudo roda no navegador: nenhum dado sai do computador de quem usa.

O app tem quatro modos:

- **Início**: perguntas curtas com figuras para mexer (por exemplo, a inclinação de um talude ou a abertura de uma peneira).
- **Aprender**: 14 tópicos em três partes (formação e caracterização, comportamento do solo, obras de terra), com texto, figuras e teste rápido. Parte das fotos ainda está em preparação.
- **Calcular**: seis ferramentas com exemplos, dicas com a norma de cada campo, avisos de erro e gráficos que podem ser ampliados e baixados em PNG.
  - Índices físicos e limites de consistência
  - Granulometria (peneiramento e sedimentação, USCS e HRB)
  - Compactação
  - Tensões geostáticas
  - Acréscimo de tensões
  - Recalque por adensamento
- **Ensaiar**: laboratório em 3D, em primeira pessoa. Os ensaios 1 a 6 estão prontos (amostragem, tátil-visual, umidade, massa específica dos sólidos, limites e peneiramento); os outros 10 estão em rascunho.

O resultado é educacional e não deve ser usado em projeto sem a conferência de um profissional habilitado.

## Rodar no computador

Precisa do [Node.js](https://nodejs.org/) 18 ou mais novo.

```bash
npm install
npm run dev        # abre em http://localhost:8080
npm test           # confere as contas
npm run lint       # padrão de código
npm run build      # gera a versão de publicação em dist/
```

## Tecnologias

React 18, React Router e Vite. As figuras e gráficos são SVG feitos à mão; a exportação em PNG usa `html-to-image`. O laboratório 3D usa Three.js r128 e fica em `public/laboratorio-3d/`. A lógica vai migrando de JavaScript para TypeScript aos poucos.

## Pastas

| Pasta | O que tem |
|---|---|
| `src/edusolos/` | O app: telas, componentes, contas e estilos. Veja [docs/arquitetura.md](./docs/arquitetura.md). |
| `public/laboratorio-3d/` | O laboratório 3D (motor, ensaios, modelos e testes próprios). |
| `docs/` | Guias do app, planejamento e histórico. Comece por [docs/README.md](./docs/README.md). |
| `design/` | Material do Claude Design: imagens das telas, canvas, elementos e identidade visual. |

## Contribuir

Veja [CONTRIBUTING.md](./CONTRIBUTING.md).

## Licença

**PolyForm Noncommercial 1.0.0**. Veja [LICENSE](./LICENSE).

---
<p align="center">
  Desenvolvido por <strong>Samuel Sousa Santos</strong> e <strong>Danilo Ferreira da Silva</strong>, alunos de Engenharia Civil da UFCA.
</p>
