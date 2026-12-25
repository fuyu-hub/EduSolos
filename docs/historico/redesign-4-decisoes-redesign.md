> **Histórico.** Documento superado, guardado só como registro. Não descreve o app atual: veja `docs/README.md`.

# EduSolos: decisões e discussões do redesign

Registro de 17/12/2026. Referência do redesign: dev.edusolos.pages.dev.
Artefato: EduSolos: telas do redesign (Claude Design).

## 1. Organização do artefato

- Páginas do canvas, nesta ordem: Calcular: índices e limites; Calcular: granulometria; Calcular: compactação; Calcular: tensões geostáticas; Telas principais; Exploração, primeira versão.
- Em cada página, seções com título: computador (tema claro e escuro), situações e avisos, celular.
- As telas de celular são numeradas como as do computador (ex.: "2. Limite de liquidez, celular").
- Cada situação diz a etapa a que pertence (ex.: "3. Limite de plasticidade, valor fora da média").
- A prancha antiga da exploração passou a se chamar "Índices e limites, primeira versão".
- Nenhuma prancha foi apagada.

## 2. Índices e limites

Fórmulas, unidades e classes conferidas com o site e com a NBR 6459 e a NBR 7180.

Correções escolhidas e aplicadas:

- **Ponto descartado no LL:** quando há ponto fora de 15 a 35 golpes, ele aparece vazado no gráfico e um aviso explica que não entra na reta.
- **Texto dos exemplos:** passou a dizer "São dados de ensaio para estudar". Não foi usado "dados reais", porque os números da prancha não são os do site.
- **Equação da reta:** "w = A · log N + B" abaixo do gráfico, no limite de liquidez e nos resultados.
- **γw no resumo:** a tabela de índices físicos mostra o γw usado (10 ou 9,81).
- **Nome da classe:** "ligeiramente plástico" para IP de 1 a 5.

Ajustes pedidos depois:

- Faixa de consistência com os estados semissólido, plástico e líquido, e sem o "hoje".
- Botão "Baixar gráfico" ao lado do título da curva de fluidez.

Observado no site, sem decisão: o exemplo "Areia Argilosa Pouco Plástica" dá IP 16 e a tela classifica como plasticidade média; os números aparecem com ponto em vez de vírgula.

## 3. Granulometria

- Duas versões: simplificada e completa.
- A granulometria-teste do site não abriu (página não encontrada). A versão completa foi montada pela NBR 7181, em etapas: peneiramento, sedimentação, limites e resultados. A versão traz a curva granulométrica, D10, D30, D60, Cu e Cc.
- Simplificada: o resultado fica numa coluna à direita e atualiza enquanto os dados são digitados.
- Completa: a curva granulométrica fica abaixo das tabelas, nas etapas e nos resultados.
- A classificação SUCS e HRB já está na granulometria.
- Diferença conhecida: o IG aparece como inteiro (4), e o site mostra 4,4.

## 4. Compactação

- Dados do cilindro (volume, massa do molde, Gs, γw) e pontos do ensaio (massa do cilindro com solo e as três massas da cápsula de umidade).
- Pontos podem ser adicionados e removidos.
- Resultado à direita, atualizado enquanto se digita: w ótima, ρd,máx, γd,máx e grau de saturação no ponto ótimo.
- Gráfico com os pontos, a parábola ajustada, a curva de saturação de 100% e o ponto ótimo, com botão "Baixar gráfico".
- Exemplos: energia normal, intermediária e modificada, com os dados do site. As contas conferem com o site nos três:

| Exemplo | w ótima | ρd,máx (g/cm³) | S no ótimo |
|---|---|---|---|
| Normal | 20,0 % | 1,634 | 85 % |
| Modificada | 7,5 % | 2,140 | 75 % |
| Intermediária | 15,2 % | 1,729 | 74 % |

Correções sugeridas para o site, ainda sem decisão:

- A legenda do ajuste diz γd, mas o gráfico mostra ρd em g/cm³.
- O eixo vai de 6 a 44 %, largo demais para os pontos.
- A curva de saturação aparece só em parte.

## 5. Tensões geostáticas

- Camadas adicionadas, editadas, reordenadas e removidas na própria tela, por um formulário. Os campos são nome, tipo de solo, espessura, γsat, γnat, K0 e camada impermeável.
- Tocar numa camada do desenho abre a edição.
- Desenho do perfil com hachuras por tipo de solo, cotas, NA e franja capilar.
- Água e sobrecarga: NA, franja capilar, γw, sobrecarga na superfície e intervalo dos pontos.
- Campo de profundidade com as tensões naquele ponto: σv, u, σ′v, σ′h e σh.
- Gráfico das tensões com a profundidade, escolhendo quais tensões aparecem, com botão "Baixar gráfico".
- Tabela de tensões com duas linhas em cada mudança de camada (fim de uma, topo da outra), além das linhas do NA e do topo da franja.
- Exemplos: Areia sobre argila (dados do site), Franja capilar (exemplo novo) e Aquíferos separados.

Escolhas de cálculo, para o Samuel decidir:

1. Fica um NA geral para o perfil. Uma camada logo abaixo de uma camada impermeável pode ter seu próprio nível piezométrico.
2. A camada impermeável abaixo do NA usa γsat. O site usa γnat.
3. A pressão neutra dentro da camada impermeável cresce em linha reta entre a água de cima e a de baixo. O site zera a pressão ali.
4. No exemplo Aquíferos separados, o nível piezométrico da areia grossa ficou em 1,0 m. Com os 5,0 m do site, a pressão no topo dessa areia fica zero.

Correções sugeridas para o site, ainda sem decisão:

- As divisões do gráfico são irregulares (−14, 41, 96, 193), e o eixo começa negativo mesmo sem pressão negativa.
- Os cartões das camadas escrevem "γnat = 19" sem unidade e alternam "h = 2m" com "h = 3 m".

## 6. Módulos de cálculo: plano

Decidido:

- **Acréscimo de tensões:** os quatro modelos numa tela só. É a próxima a ser feita, depois de confirmar a lista abaixo.
- **Recalque** e **Cisalhamento:** mantidos no plano.
- **Permeabilidade** e **Redes de fluxo:** entram depois.
- **Estabilidade de taludes:** para o futuro.
- CBR e empuxo de terra vão mais para o Aprender e o Ensaiar que para o Calcular.
- Sugestão: o tempo de adensamento fica dentro do Recalque.

Conteúdo proposto de cada módulo (aguardando confirmação):

- **Acréscimo de tensões:** escolha da carga no topo: pontual (Boussinesq), em faixa, circular (Love) e retangular (Newmark), com o 2:1 para comparar. Entrada: carga, dimensões e o ponto (profundidade e afastamento). Saída: Δσ no ponto, gráfico de Δσ pela profundidade e bulbo de tensões. Opção de somar ao perfil de tensões geostáticas. Ainda falta conferir se essas quatro cargas são os quatro modelos do canvas que o Samuel já fez.
- **Recalque:** camadas de argila com e0, Cc, Cs e σ′vm (ou OCR), usando o σ′v0 do perfil e o Δσ do acréscimo. Saída: recalque por camada e total, e o caminho de cada camada (normalmente adensada ou pré-adensada). No tempo: cv, drenagem simples ou dupla, curva de U por Tv e de recalque pelo tempo.
- **Cisalhamento:** cisalhamento direto (σ e τ na ruptura) ou triaxial (σ3, tensão desviadora e u). Saída: c e φ ajustados, envoltória com círculos de Mohr e verificação de um estado com fator de segurança.
- **Permeabilidade:** carga constante e carga variável, k corrigido para 20 °C, k equivalente de camadas na horizontal e na vertical, comparação com as faixas típicas.
- **Redes de fluxo:** Nf, Nd, perda de carga e k para a vazão. Carga e pressão num ponto, subpressão, gradiente de saída e fator de segurança contra a areia movediça. Rede desenhada para casos prontos (barragem com cortina, ensecadeira). A rede desenhada pelo aluno fica para depois.
- **Estabilidade de taludes:** talude infinito (seco e com percolação), Culmann e método das fatias (Fellenius e Bishop simplificado), com busca do círculo de menor fator de segurança.

## 7. Telas iniciais e navegação

Pedidos do Samuel:

- Falta o botão de Início nas telas.
- O destaque da tela inicial (hoje "Quanta água cabe neste solo?") deve mudar a cada visita, com vários modelos diferentes.
- As telas iniciais do Aprender e do Ensaiar devem ter animação ao entrar. Deve ser bem animado no Aprender, e no Ensaiar cada equipamento se mexe ao passar o mouse.

Proposta:

- Botão Início no topo da barra lateral de todas as telas, e o logo também leva ao Início.
- Destaque do Início sorteado a cada visita, sem repetir o anterior, sempre com uma pergunta e um controle deslizante. Ideias: "Quanto este prédio afunda?" (carga), "Por que o talude desliza?" (inclinação), "Até onde a água sobe no solo?" (capilaridade), "Quanto pesa a terra acima de você?" (profundidade), "Qual grão passa na peneira?" (peneira balançando).
- Aprender: temas entrando um por vez, cada cartão com um desenho que se monta (grãos caindo, camadas assentando, círculo de Mohr crescendo).
- Ensaiar: animação de cada equipamento ao passar o mouse (Casagrande batendo a concha, peneiras balançando, soquete no cilindro, água descendo no permeâmetro, caixa de cisalhamento deslizando).
- Quem desliga as animações no sistema vê as telas paradas.

## 8. Observações gerais

- As telas novas não foram vistas desenhadas. As alturas das pranchas são estimativas.
- Correções de conteúdo que o Samuel não pediu ficam listadas para ele decidir, sem aplicar.

## 9. Próximos passos

1. Confirmar a lista da seção 6, em especial as quatro cargas do acréscimo.
2. Montar a tela de acréscimo de tensões.
3. Pôr o botão Início nas telas e montar o destaque que troca no Início.
4. Decidir as escolhas de cálculo das tensões geostáticas (seção 5) e as correções sugeridas para o site.
