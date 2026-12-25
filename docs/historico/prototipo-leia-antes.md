> **Histórico.** Documento superado, guardado só como registro. Não descreve o app atual: veja `docs/README.md`.

# Leia antes: estas telas são protótipos

Tudo o que está neste pacote saiu de protótipos feitos no Claude Design e em artefatos. Serve como referência visual e de comportamento. **Não é o app final.** Ao levar para o projeto real, conte com ajustes.

## O que é referência fiel

- Textos, ordem das telas, cores, letra (Outfit), tamanhos e espaçamentos.
- As contas de `redesign/react/src/edusolos/logica/`, que têm teste (`npm test`).
- As regras de produto de `redesign/react/CLAUDE.md`.

## O que precisa de ajuste ao implementar

| Onde | O que ajustar |
|---|---|
| Todas as telas | Foram convertidas do canvas com estilo escrito na própria marcação. No app real, vale passar para componentes e classes do projeto. |
| Todas as telas | Os dados digitados não ficam guardados e não passam de uma ferramenta para outra. |
| Aprender, início (3 partes) | As três cenas são SVG estáticos dentro de `logica/aprenderCenas.js`, inseridos com `dangerouslySetInnerHTML`. Funciona, mas o ideal é virar componentes, com as animações em uma biblioteca ou em CSS próprio. |
| Aprender, início | A tela tem largura mínima de 1180 px e rola de lado no celular. Falta uma versão para celular (cenas em coluna ou uma lista dos 13 assuntos). |
| Aprender, início | A troca entre partes é um deslize simples. Falta gesto de arrastar no toque e uma transição mais suave. |
| Aprender, início | Só os assuntos 2 e 3 têm tela (Índices e limites). Os outros 11 levam a `/aprender/<id>`, que ainda não existe. O conteúdo vem do Samuel (ver `redesign/planejamento/6-plano-aprender.md`). |
| Aprender, início | Os ids de gradiente do SVG (`ceu`, `ver`, `are`...) são globais. Se outro SVG da página usar os mesmos nomes, as cores se misturam. |
| Início, pergunta do talude | O desenho mostra uma ruptura circular, mas o FS vem da conta simplificada de talude infinito (tan 32° / tan β). A troca entre o talude inteiro e o rompido é seca. Para suavizar: montar os dois perfis com o mesmo número de pontos e interpolar conforme o FS cai. |
| Início | Valores das seis perguntas são ilustrativos, para mostrar o fenômeno. Não use como dado de projeto. |
| Ensaiar e laboratório 3D | Só dois ensaios jogáveis. Não testado em celular real. |
| Calcular | Cisalhamento ainda não existe. |
| Acessibilidade | Conferida no protótipo (teclado, contraste, alvo de 44 px, `prefers-reduced-motion`). Confira de novo no app real. |

## O que não está aqui

- As telas do canvas são o desenho de referência. Os arquivos `.dc.html` em `redesign/artefato/project/` só abrem no Claude Design. Para ver no navegador, use as imagens de `redesign/telas/` ou rode o React.
