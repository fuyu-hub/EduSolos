# Módulos do EduSolos

Atualizado em 24/12/2026 (versão 2.0.0). O que cada parte do app faz hoje. O que ainda falta está em [planejamento/pontos-do-usuario.md](./planejamento/pontos-do-usuario.md).

## Início

Uma pergunta por vez, com uma figura para mexer: água que cabe no solo, subida capilar, peneira, peso da terra sobre um ponto, recalque de um prédio e talude. O botão "Outra pergunta" troca a figura. Os valores são ilustrativos.

## Aprender

14 tópicos em três partes:

1. **Formação e caracterização**: origem, tipos de solo, índices físicos, consistência, granulometria e classificação.
2. **Comportamento do solo**: compactação, tensões, hidráulica, recalques, cisalhamento.
3. **Obras de terra**: investigação, empuxo, muros, taludes.

Cada tópico (`/aprender/<id>`) tem cartão de abertura, seções com texto e figuras, fotos de obra, teste rápido, atalhos e referências. Os 25 gráficos usam as contas do Calcular. As 280 ilustrações vieram dos 13 lotes de figuras. Entraram 68 das 103 fotos, com autor e licença; as outras mostram um espaço reservado.

## Calcular

| Ferramenta | Endereço | O que faz |
|---|---|---|
| Índices físicos e limites | `/indices-limites` | Quatro etapas: índices físicos (com diagrama de fases), limite de liquidez (gráfico em escala log), limite de plasticidade e resultados com IP, IC, classificações de plasticidade e consistência e carta de plasticidade. |
| Granulometria | `/granulometria` | Versão simplificada e completa (peneiramento e sedimentação), curva granulométrica no modelo do app antigo, D10, D30, D60, Cu, Cc, USCS e HRB e carta de plasticidade. |
| Compactação | `/compactacao` | Pontos do ensaio Proctor, curva ajustada, umidade ótima, peso específico seco máximo e curva de saturação. Avisa quando o máximo cai fora da faixa ensaiada. |
| Tensões geostáticas | `/tensoes` | Perfil em desenho técnico com camadas escolhíveis e editáveis, nível d'água, franja capilar e sobrecarga; tensão total, pressão neutra e efetiva. Avisa K0 > 1 e γnat > γsat. |
| Acréscimo de tensões | `/acrescimo-tensoes` | Carga pontual, faixa, retângulo e círculo, no ponto e em profundidade, com pontos que se arrastam no corte e na vista de cima. |
| Recalque por adensamento | `/recalque-adensamento` | Recalque total e tempo de adensamento para argila normalmente adensada ou pré-adensada. A entrada ainda é direta; a migração para o perfil por períodos (passado, presente e futuro) está planejada em [planejamento/plano-recalque.md](./planejamento/plano-recalque.md). |

Em todas: exemplos prontos e exemplos guardados com nome, cor e descrição (editáveis), rascunho automático, dicas com a norma de cada campo, avisos de erro em vermelho e gráficos que se ampliam e se baixam em PNG.

Cisalhamento aparece no menu como "em planejamento".

## Ensaiar

Laboratório 3D em primeira pessoa. Situação em 24/12/2026, segundo `public/laboratorio-3d/ENSAIOS.md`:

| Nº | Ensaio | Situação |
|---:|---|---|
| 1 | Amostragem e preparação | Pronto |
| 2 | Identificação tátil-visual | Pronto |
| 3 | Umidade por métodos rápidos | Pronto |
| 4 | Massa específica dos sólidos | Pronto |
| 5 | Limites de liquidez e plasticidade | Pronto para jogar e revisar |
| 6 | Granulometria por peneiramento | Pronto para jogar |
| 7 a 16 | Sedimentação, Proctor, CBR, permeabilidade, adensamento, expansão e colapso, cisalhamento direto, SPT, frasco de areia, instrumentação | Rascunho |

## Páginas de apoio

Boas-vindas na primeira visita, Sobre (`/sobre`) e a página de endereço não encontrado.
