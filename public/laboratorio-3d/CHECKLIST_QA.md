# Checklist de QA — EduSolos 3D (Olhos Frescos)

Use este roteiro **somente para o que os testes automáticos não enxergam** (cerca de 5 minutos por ensaio).
Antes do teste manual, rode sempre:

```bash
node testes/rodar.js
```

Para testar rápido só uma parte:

```bash
node testes/rodar.js estresse
node testes/rodar.js guia
node testes/rodar.js comum
```

## 1. Visual e enquadramento (Desktop + Celular)
- [ ] Ao entrar no ensaio, a câmera começa olhando para a bancada principal sem atravessar parede ou objeto.
- [ ] A **seta-guia 3D** aparece bem acima do alvo, sem sumir dentro de estufa, armário ou bancada.
- [ ] Quando o alvo está atrás da câmera, o **círculo verde na borda** indica a direção correta.
- [ ] Nenhum texto de dica, caderno ou cartão fica cortado ou sobreposto no celular.

## 2. Interação e toque (Mobile)
- [ ] Arrastar com 1 dedo gira a câmera suavemente, sem saltos.
- [ ] Tocar com um segundo dedo ou receber notificação (`pointercancel`) não trava a câmera.
- [ ] Pegar peças finas (espátula, cápsula, conta-gotas, concha) funciona sem exigir mira milimétrica.
- [ ] Tecla `Q` (ou botão de soltar/devolver) devolve corretamente sem a peça flutuar fora da bancada.
- [ ] Celular e tablet abrem o ensaio já com joystick e botões; notebook com tela de toque continua com mouse e teclado.
- [ ] Ao abrir um ensaio no celular ou tablet Android, a tela cheia liga e a tela fica deitada sozinha; no iPhone e no iPad, em pé, aparece o aviso de girar.
- [ ] A pílula da etapa (embaixo do relógio) mostra "Etapa n de m" e abre e fecha a lista com um toque.
- [ ] Menu e Caderno no topo pegam o toque mesmo com o dedo um pouco fora do botão.
- [ ] Com um mostrador aberto (balança, dose, manômetro) em paisagem baixa, ele não encosta no bloco de botões.
- [ ] O som liga no primeiro toque no iPhone, inclusive com a chave de silencioso ligada (Safari 17 ou mais novo).

## 3. Fluxo e sensações (Frente 3)
- [ ] Menu → Gráficos: Leve, Médio e Alto mudam resolução e sombras na hora; no Automático, a linha embaixo diz o nível atual.
- [ ] Num celular fraco, o Automático desce de nível nos primeiros segundos e avisa uma vez.
- [ ] Animações parecem ter a mesma velocidade no notebook/PC e no celular (~30 fps).
- [ ] Balança e estufa atualizam os valores de forma legível e coerente.
- [ ] Sons acompanham a ação (pegar, despejar, porta, bip) e pausam ao trocar de aba.
- [ ] Reiniciar no meio de uma ação deixa a cena e o caderno zerados.

## 4. Diário de defeitos (1 linha por item)
Formato: `- [ ] ensaio | onde/etapa | como reproduzir | o que esperava`

- [ ] (exemplo) `umi | pesagem | pegar cápsula e abrir caderno rápido | caderno deveria fechar com Esc`

## Celular e tablet: HUD de 29/12/2026

- [ ] Toque numa peça fora do centro da tela: vem a que você tocou.
- [ ] Polegar em qualquer ponto do canto de baixo à esquerda: o anel aparece ali; na borda, corre. Toque curto nesse canto pega a peça.
- [ ] Com o botão da direita seguro, mover a câmera com outro dedo não larga o que está sendo feito.
- [ ] Despejar com a concha: aparece o botão Segurar. Golpear: toca-se direto no mapa, à direita.
- [ ] Nome da peça, em cima do botão, devolve ao lugar. O relógio inteiro abre o tempo.
- [ ] Tablet: botões maiores, nada encostado.
