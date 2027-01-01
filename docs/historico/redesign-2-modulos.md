> **Histórico.** Documento superado, guardado só como registro. Não descreve o app atual: veja `docs/README.md`.

# Conteúdo dos módulos

As ferramentas de Calcular já têm tela pronta, menos Cisalhamento. Para elas vale `5-notas-implementacao.md`. Aqui ficam as ideias para Aprender e Ensaiar.

Use como ponto de partida para as telas que faltam. As ideias vêm da primeira rodada de telas, na página Exploração do canvas; o visual daquela rodada foi descartado.

## 1. Solo de referência

Solo fictício, com valores coerentes entre os módulos. Serve para os exemplos e para os ensaios com **areia argilosa**.

| Propriedade | Valor |
|---|---|
| Gs | 2,65 |
| w natural / e / S | 12,0% / 0,68 / 47% |
| LL / LP / IP | 38 / 20 / 18 |
| Pedregulho / areia / silte / argila (ABNT) | 6% / 58% / 15% / 21% |
| Passa na Nº 10 / Nº 40 / Nº 200 | 94% / 67% / 38% |
| Classificação | SC (USCS), A-6 com IG 2 (HRB) |
| Proctor normal | w ótima 14%, ρd máx. 1,85 g/cm³ |
| Adensamento | Cr 0,03; Cc 0,22; pré-adensamento 120 kPa |
| Resistência | c′ = 12 kPa; φ′ = 31° |

Argila mole e Pedregulho ainda precisam de uma tabela igual.

Estrutura sugerida:

```ts
type DadosDoSolo = {
  indices?: { Gs: number; w: number; e: number; LL?: number; LP?: number };
  granulometria?: { pontos: { d: number; passa: number }[] };
  compactacao?: Record<'normal' | 'intermediaria' | 'modificada', { w: number; rhod: number }[]>;
  tensoes?: { camadas: { h: number; gamaNat: number; gamaSat: number; K0: number }[]; na: number };
  adensamento?: { Cr: number; Cc: number; sigmaP: number; cv: number };
  resistencia?: { c: number; phi: number };
};
```

Regras:

1. Um ensaio só grava no solo quando a pessoa confirma o resultado.
2. A tela seguinte abre com os valores preenchidos e diz de onde vieram.
3. Trocar de solo não apaga os resultados do anterior.

## 2. Módulos

### Índices e limites
- **Aprender:** água e vazios mudam a lupa de grãos e o diagrama de fases. Mostra que e, n e γd não mudam quando só a água muda.
- **Calcular:** w, e, n, S, pesos específicos, LL, LP, IP e IC.
- **Ensaiar:** Casagrande e rolinho, já no protótipo 3D.

### Granulometria
- **Aprender:** a pessoa deforma a curva e vê mudar os grãos e o caminho nas classificações.
- **Calcular:** versão simplificada (HRB) e completa. 
- **Ensaiar:** agitar as peneiras e pesar cada uma; parar cedo desloca a curva. Depois, a sedimentação.

### Compactação
- **Aprender:** ramo seco, ótimo e ramo úmido na lupa; três energias e grau de compactação.
- **Calcular:** curva ajustada, ponto ótimo e saturação.
- **Ensaiar:** encher o cilindro em camadas, bater o soquete, rasar e pesar.

### Tensões geostáticas
- **Aprender:** poço, chuva e lago, com barras de antes e depois.
- **Calcular:** σ, u e σ′ verticais e horizontais em qualquer profundidade. Manter capilaridade e aquíferos separados, que o site atual já tem.
- **Ensaiar:** descer uma sonda e ler as três tensões, com nível d’água móvel.

### Acréscimo de tensões
- **Aprender:** duas sapatas vizinhas e a soma dos bulbos.
- **Calcular:** Boussinesq, Carothers, Love e Newmark, com comparação ao espraiamento 2:1.
- **Ensaiar:** não tem ensaio de bancada. Pode ficar só nos outros dois modos.

### Recalque
- **Aprender:** mola e pistão com tempos para areia, silte e argila.
- **Calcular:** recompressão, compressão virgem, tempo e porcentagem de adensamento.
- **Ensaiar:** edômetro de 12,5 a 800 kPa. A curva muda de inclinação na tensão de pré-adensamento.

### Cisalhamento
- **Aprender:** círculo de Mohr com plano giratório.
- **Calcular:** c′, φ′, resistência, fator de segurança e plano de ruptura.
- **Ensaiar:** cisalhamento direto e triaxial adensado drenado.

## 3. Modelos dos simuladores

| Ensaio | Modelo |
|---|---|
| Casagrande | `N = 25 · 10^((LL − w) / 14)`, com LL = 38; golpes válidos de 15 a 35 |
| Rolinho | O solo perde água enquanto rola; fissura perto de 3 mm quando w chega a 20% |
| Sedimentação | Stokes, com viscosidade de 10⁻³ Pa·s e grãos de 2650 kg/m³ |
| Proctor, cilindro de 1000 cm³ | Tabela abaixo |

| Energia | Soquete | Camadas | Golpes por camada |
|---|---|---|---|
| Normal | 2,5 kg, queda de 30,5 cm | 3 | 26 |
| Intermediária | 4,5 kg, queda de 45,7 cm | 3 | 21 |
| Modificada | 4,5 kg, queda de 45,7 cm | 5 | 27 |

## 4. O que conferir nas normas

Estes valores não foram conferidos no texto vigente da ABNT. Confira antes de liberar:

- Casagrande: queda de 10 mm, fechamento de 13 mm, 2 voltas por segundo, número mínimo de pontos. Os três primeiros vieram de um guia do Serviço Geológico do Brasil e de normas DNER.
- Rolinho: diâmetro de 3 mm e tolerância de 5% em torno da média.
- Proctor: soquete, camadas e golpes da tabela acima.

## 5. Simplificações que o app deve avisar

- O tempo é acelerado.
- As curvas vêm de modelos ajustados ao solo, sem a dispersão de um ensaio real.
- O peneiramento usa uma pilha só e não mostra a lavagem dos finos.
- A sedimentação ignora correções de menisco, temperatura e defloculante.
- O adensamento não mostra a compressão secundária.
- O cisalhamento vai até o patamar, sem pico.
