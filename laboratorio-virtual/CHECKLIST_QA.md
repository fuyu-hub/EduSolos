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

## 1. Visual e enquadramento 
- [ ] Ao entrar no ensaio, a câmera começa olhando para a bancada principal sem atravessar parede ou objeto.
- [ ] A **seta-guia 3D** aparece bem acima do alvo, sem sumir dentro de estufa, armário ou bancada.
- [ ] Quando o alvo está atrás da câmera, o **círculo verde na borda** indica a direção correta.
- [ ] Nenhum texto de dica, caderno ou cartão fica cortado ou sobreposto.

## 2. Interação
- [ ] Pegar peças finas (espátula, cápsula, conta-gotas, concha) funciona sem exigir mira milimétrica.
- [ ] `Q` devolve sem a peça flutuar fora da bancada.
- [ ] No celular e no tablet aparece só o aviso, com o endereço; "Copiar o link" ou "Enviar o link" funciona, e nada do 3D é baixado.
- [ ] Notebook com tela de toque abre o laboratório normalmente.

## 3. Fluxo e sensações (Frente 3)
- [ ] Menu → Gráficos: Leve, Médio e Alto mudam resolução e sombras na hora; no Automático, a linha embaixo diz o nível atual.
- [ ] Num computador fraco, o Automático desce de nível nos primeiros segundos e avisa uma vez.
- [ ] Animações parecem ter a mesma velocidade em notebook fraco e em computador rápido.
- [ ] Balança e estufa atualizam os valores de forma legível e coerente.
- [ ] Sons acompanham a ação (pegar, despejar, porta, bip) e pausam ao trocar de aba.
- [ ] Reiniciar no meio de uma ação deixa a cena e o caderno zerados.

## 4. Diário de defeitos (1 linha por item)
Formato: `- [ ] ensaio | onde/etapa | como reproduzir | o que esperava`

- [ ] (exemplo) `umi | pesagem | pegar cápsula e abrir caderno rápido | caderno deveria fechar com Esc`
