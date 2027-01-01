<p align="center">
  <img src="./public/favicon.svg" alt="Logo do EduSolos" width="96" />
</p>

<h1 align="center">EduSolos</h1>

<p align="center">
  <strong>Mecânica dos Solos para aprender, calcular e ensaiar.</strong><br />
  Uma plataforma educacional gratuita, feita na UFCA para estudantes de Engenharia Civil.
</p>

<p align="center">
  <img src="https://img.shields.io/badge/versão-2.0.0-14213d?style=for-the-badge" alt="Versão 2.0.0" />
  <img src="https://img.shields.io/badge/aprender-14_tópicos-1d4fc4?style=for-the-badge" alt="14 tópicos" />
  <img src="https://img.shields.io/badge/calcular-6_ferramentas-ffc83d?style=for-the-badge&labelColor=14213d" alt="6 ferramentas" />
  <img src="https://img.shields.io/badge/ensaiar-laboratório_3D-ff8a5c?style=for-the-badge&labelColor=14213d" alt="Laboratório 3D" />
</p>

<p align="center">
  <a href="https://edusolos.pages.dev"><strong>Abrir o EduSolos</strong></a>
</p>

<p align="center">
  <img src="./docs/prints/inicio.png" alt="Tela inicial do EduSolos, com uma pergunta para mexer e os três modos" width="880" />
</p>

---

## O que é

O EduSolos ajuda quem está estudando Mecânica dos Solos a ver o assunto, e não só decorar fórmulas. Cada conceito vem com uma figura para mexer, cada cálculo mostra o passo a passo com a norma da ABNT, e os ensaios podem ser feitos num laboratório em 3D.

Tudo roda no navegador, no computador ou no celular; só o laboratório 3D pede um computador ou notebook. Nenhum dado sai do aparelho de quem usa.

## Três modos

### 📖 Aprender

São 14 tópicos em três partes: formação e caracterização, comportamento do solo e obras de terra. Cada tópico tem texto, figuras que mudam com o toque, fotos de campo e de obra, teste rápido e referências.

<p align="center">
  <img src="./docs/prints/aprender.png" alt="Tópico Origem dos solos, com o destaque Você sabia e o sumário da página" width="880" />
</p>

### 🧮 Calcular

São seis ferramentas que trabalham com os seus dados. Todas trazem exemplos prontos, a dica da norma em cada campo, avisos quando um valor não faz sentido e gráficos que podem ser ampliados e baixados.

| Ferramenta | O que faz |
|---|---|
| Índices e limites | Índices físicos e limites de consistência |
| Granulometria | Peneiramento e sedimentação, com classificação USCS e HRB |
| Compactação | Curva de compactação, umidade ótima e peso específico máximo |
| Tensões geostáticas | Tensões total, neutra e efetiva ao longo do perfil |
| Acréscimo de tensões | Quanto da carga de uma fundação chega a cada profundidade |
| Recalque | Recalque por adensamento, no passado, no presente e no futuro |

<p align="center">
  <img src="./docs/prints/granulometria.png" alt="Granulometria com a tabela de peneiras e a curva granulométrica" width="880" />
</p>

<table>
  <tr>
    <td width="50%"><img src="./docs/prints/recalque.png" alt="Recalque com o perfil do terreno e o terreno afundando no tempo" /></td>
    <td width="50%"><img src="./docs/prints/tensoes.png" alt="Tensões geostáticas no tema escuro, com o perfil do solo e as camadas" /></td>
  </tr>
  <tr>
    <td align="center"><sub>Recalque: o terreno afunda com o tempo</sub></td>
    <td align="center"><sub>Tensões geostáticas, no tema escuro</sub></td>
  </tr>
</table>

### 🧪 Ensaiar

Um laboratório em 3D, em primeira pessoa, com cinco salas e 16 ensaios na ordem em que o solo chega: do preparo da amostra até os ensaios de campo. Os números de cada ensaio podem seguir para o Calcular.

<p align="center">
  <img src="./docs/prints/ensaiar.png" alt="Laboratório de ensaios visto de cima, com as cinco salas numeradas" width="880" />
</p>

### 📱 No celular

<p align="center">
  <img src="./docs/prints/celular.png" alt="Aprender no celular, com o terreno ilustrado e os tópicos" width="300" />
</p>

## Para quem é

- Estudantes de Engenharia Civil nas disciplinas de Mecânica dos Solos e Geotecnia.
- Professores que querem mostrar o assunto em sala com figuras que se mexem.
- Quem precisa conferir uma conta de lista ou de relatório de laboratório.

> O EduSolos é uma ferramenta de ensino. Os resultados não substituem a análise de um profissional habilitado em projeto.

## Quem fez

O EduSolos foi desenvolvido por **Samuel Sousa Santos** e **Danilo Ferreira da Silva**, discentes de Engenharia Civil da **Universidade Federal do Cariri (UFCA)**, com orientação da **Profa. Dra. Ana Patrícia Nunes Bandeira**.

---

## Rodar no computador

Precisa do [Node.js](https://nodejs.org/) 18 ou mais novo.

```bash
npm install
npm run dev        # abre em http://localhost:8080
npm test           # confere as contas
npm run lint       # padrão de código
npm run build      # gera a versão de publicação em dist/
```

Feito com React 18, React Router e Vite. As figuras e os gráficos são SVG feitos à mão, e o laboratório usa Three.js. A organização do código está em [docs/arquitetura.md](./docs/arquitetura.md), e o resto da documentação começa em [docs/README.md](./docs/README.md). Para contribuir, veja [CONTRIBUTING.md](./CONTRIBUTING.md).

## Licença

[PolyForm Noncommercial 1.0.0](./LICENSE): livre para estudar, ensinar e adaptar, sem uso comercial.

<p align="center">
  <img src="./public/favicon.svg" alt="" width="32" /><br />
  <sub>EduSolos · UFCA · Engenharia Civil</sub>
</p>
