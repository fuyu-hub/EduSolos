> **Histórico.** Documento superado, guardado só como registro. Não descreve o app atual: veja `docs/README.md`.

# Correções do site atual

Nas telas novas, os itens 1 e 9 a 13 já estão resolvidos. Use a lista se for manter alguma página antiga no ar.

Problemas encontrados em https://dev.edusolos.pages.dev/ (v1.1.0), em 15/12/2026. Se algum já foi corrigido, risque da lista.

Os itens 1 a 7 vêm primeiro: um quebra a página e os outros mostram número ou limite errado.

| # | Onde | Problema | Correção sugerida |
|---|---|---|---|
| 1 | `/recalque-adensamento` | Quebra ao abrir: `DialogConfiguracoes is not defined` | Importar ou remover o componente |
| 2 | `/granulometria-lab` | Sem sedimentação, divide os finos ao meio: 35,59% vira 17,80% de silte e 17,80% de argila | Mostrar só "finos" até existir ensaio de sedimentação |
| 3 | `/granulometria-lab`, curva | A linha entre argila e silte está em cerca de 0,02 mm; a legenda ao lado diz 0,002 mm | Mover a linha para 0,002 mm e começar o eixo antes de 0,001 mm |
| 4 | `/granulometria-lab` | Pedregulho aparece como 4,24% e 11,02% na mesma tela | Identificar o limite usado: 4,8 mm (USCS) ou 2 mm (ABNT) |
| 5 | `/granulometria`, exemplo SC | Dados impossíveis: 40% passa em 0,075 mm, mas D30 = 0,08 mm; 65% passa em 0,42 mm, mas D60 = 0,6 mm | Recalcular o exemplo a partir de uma curva única |
| 6 | `/granulometria`, exemplo SC | Pedregulho de 5%, mas só 85% passa na Nº 10 (2 mm) | Deveria passar 95% pelos limites da ABNT |
| 7 | `/granulometria-lab`, exemplo SC | A observação fala em 40% de finos; o cálculo dá 35,59% | Ajustar o texto ou as massas |
| 8 | `/compactacao` | ρd máx. da parábola (1,634) menor que um ponto medido (1,636), sem explicação | Manter o ajuste e explicar, como na tela nova |
| 9 | `/compactacao` | A equação da curva usa γd, mas a unidade é g/cm³ | Trocar por ρd |
| 10 | `/tensoes`, gráfico | O eixo começa em −14 kPa e as divisões são irregulares (−14, 41, 96, 193) | Começar em 0 com divisões redondas |
| 11 | `/acrescimo-tensoes` | O Newmark calcula, mas o menu diz "em breve" | Liberar depois de conferir os quatro métodos |
| 12 | Celular | Todas as páginas mostram "Versão Desktop Apenas" | Ver as telas de celular |
| 13 | Gráficos | Fundo branco no tema escuro | Usar as cores do tema |

Conferências feitas: o índice de grupo dos dois exemplos SC está certo (4,4 e 2,2), e o Newmark do exemplo 3 × 5 m a 1 m de profundidade também (136,08 kPa).

Não abri as telas de Love e Carothers. Confira as duas antes de liberar o módulo.
