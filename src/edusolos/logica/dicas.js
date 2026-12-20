// Explicação curta de cada campo e a norma que o define. A busca é pelo nome que aparece no rótulo.
const N6502 = 'ABNT NBR 6502:2022 — Terminologia';
const N7181 = 'ABNT NBR 7181:2016 — Análise granulométrica';
const N6459 = 'ABNT NBR 6459:2025 — Limite de liquidez';
const N7180 = 'ABNT NBR 7180:2016 — Limite de plasticidade';
const N7182 = 'ABNT NBR 7182:2016 — Ensaio de compactação';
const N6457 = 'ABNT NBR 6457:2016 — Preparação e umidade';
const N6122 = 'ABNT NBR 6122:2022 — Projeto de fundações';
const N12007 = 'ABNT NBR 12007:2025 — Adensamento unidimensional';

const LISTA = [
  [/^Limite de liquidez/i, 'Umidade em que a ranhura fecha com 25 golpes. Acima dela, o solo escorre como líquido.', N6459],
  [/^Limite de plasticidade/i, 'Menor umidade em que o solo ainda se molda em rolinho de 3 mm sem quebrar.', N7180],
  [/^Pedregulho/i, 'Grãos de 2 a 60 mm.', N6502],
  [/^Areia grossa/i, 'Grãos de 0,6 a 2 mm.', N6502],
  [/^Areia média/i, 'Grãos de 0,2 a 0,6 mm.', N6502],
  [/^Areia fina/i, 'Grãos de 0,06 a 0,2 mm.', N6502],
  [/^Silte/i, 'Grãos de 0,002 a 0,06 mm.', N6502],
  [/^Argila$/i, 'Grãos menores que 0,002 mm.', N6502],
  [/^nº (10|40|200)/i, 'Porcentagem do solo que passa nessa peneira.', N7181],
  [/^D10/, 'Diâmetro abaixo do qual ficam 10% dos grãos, em massa. É o diâmetro efetivo.', N6502],
  [/^D30/, 'Diâmetro abaixo do qual ficam 30% dos grãos, em massa.', N6502],
  [/^D60/, 'Diâmetro abaixo do qual ficam 60% dos grãos, em massa.', N6502],
  [/^Gs dos grãos/i, 'Densidade dos grãos: relação entre a massa do sólido e a massa de igual volume de água destilada a 4 °C.', N6502],
  [/^Leitura Ld/i, 'Leitura do densímetro na água com defloculante, sem solo.', N7181],
  [/menisco/i, 'Correção da leitura do densímetro porque a água sobe pela haste e a leitura é feita no topo do menisco.', N7181],
  [/^Altura de queda/i, 'Distância do centro do bulbo do densímetro à superfície da suspensão.', N7181],
  [/^Leitura na marca/i, 'Leitura do densímetro na marca usada para calibrar a altura de queda.', N7181],
  [/^Volume entre dois traços/i, 'Volume da proveta entre duas marcas, usado para calibrar o densímetro.', N7181],
  [/^Distância entre os traços/i, 'Distância medida com régua entre as mesmas duas marcas da proveta.', N7181],
  [/^Volume do densímetro/i, 'Volume do bulbo e da haste, em cm³. Perto da massa do densímetro em gramas.', N7181],
  [/^Volume do cilindro/i, 'Volume interno do molde de compactação, sem o colar.', N7182],
  [/^Massa do cilindro/i, 'Massa do molde vazio, sem o colar.', N7182],
  [/^Peso específico da água|^γw/i, 'Peso específico da água: 10 kN/m³ em contas rápidas ou 9,81 kN/m³ para mais precisão.', N6502],
  [/^Nível d'água/i, 'Profundidade do lençol freático a partir da superfície do terreno.', N6502],
  [/^Franja capilar/i, 'Faixa acima do nível d’água em que o solo fica saturado por capilaridade, com pressão neutra negativa.', N6502],
  [/^Sobrecarga/i, 'Carga espalhada na superfície do terreno, somada à tensão vertical em todas as profundidades.', N6122],
  [/^Pontos a cada/i, 'Espaçamento, em metros, entre os pontos calculados na tabela de tensões.', null],
  [/^Espessura/i, 'Altura da camada de solo.', N6502],
  [/^Peso específico saturado/i, 'Peso do solo com todos os vazios cheios de água, por volume. Vale abaixo do nível d’água.', N6502],
  [/^Peso específico natural/i, 'Peso do solo com a umidade do campo, por volume. Vale acima do nível d’água.', N6502],
  [/^Coeficiente de empuxo/i, 'Razão entre a tensão horizontal e a vertical efetivas quando o solo está em repouso.', N6502],
  [/piezom/i, 'Altura em que a água sobe num tubo ligado a esta camada, medida da superfície. Vazio usa o nível d’água do perfil.', null],
  [/^Espessura, H|^H$/i, 'Espessura da camada de argila que adensa.', N12007],
  [/^Vazios iniciais|^e₀/i, 'Índice de vazios antes de a carga ser aplicada: volume de vazios dividido pelo volume de sólidos.', N12007],
  [/^Compressão, Cc/i, 'Índice de compressão: inclinação da reta virgem na curva e × log σ′v.', N12007],
  [/^Recompressão, Cs/i, 'Índice de recompressão: inclinação do trecho de descarga e recarga. Só importa se o solo for pré-adensado.', N12007],
  [/^Pré-adensamento|σ′vm/i, 'Maior tensão vertical efetiva que o solo já suportou. Vazio: solo normalmente adensado.', N12007],
  [/^Adensamento, cv/i, 'Coeficiente de adensamento: velocidade com que a água sai da argila. Define o tempo do recalque.', N12007],
  [/σ′v0/i, 'Tensão vertical efetiva no meio da camada, antes da carga. Vem de Tensões geostáticas.', N12007],
  [/Δσz/i, 'Acréscimo de tensão vertical no meio da camada causado pela carga. Vem de Acréscimo de tensões.', N6122],
  [/^Largura|^Comprimento|^Raio|^Lado/i, 'Dimensão da área carregada na superfície.', N6122],
  [/^Carga|^Pressão|^q$/i, 'Carga aplicada na superfície do terreno.', N6122],
  [/^Profundidade|^z$/i, 'Profundidade, a partir da superfície, em que o acréscimo de tensão é calculado.', N6122],
];

export function acharDica(nome) {
  const n = String(nome || '').trim();
  const f = LISTA.find(([r]) => r.test(n));
  return f ? { t: f[1], norma: f[2] } : null;
}
