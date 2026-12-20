export const GS = 2.65;
export const GW = 10;
// grãos da lupa
export const bl = (x, y, r, q) => {
  let p = '';
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * 6.283 + q,
      R = r * (1 + 0.12 * Math.sin(i * 2.3 + q * 5));
    p += (i ? 'L' : 'M') + (x + R * Math.cos(a)).toFixed(1) + ' ' + (y + R * Math.sin(a)).toFixed(1);
  }
  return p + 'Z';
};
export let GRAOS = '';
for (let j = 0; j < 8; j++)
  for (let i = 0; i < 8; i++) {
    const q = Math.abs(Math.sin(i * 12.9 + j * 78.2));
    GRAOS += bl(22 + i * 30 + (j % 2 ? 15 : 0), 24 + j * 30, 11 + q * 3.5, q * 6);
  }
export const PARTES = [
  ['fases', 'As três fases', 'Sólidos, água e ar'],
  ['indices', 'Os índices', 'O que cada um compara'],
  ['consist', 'Consistência', 'Da secagem ao barro'],
  ['teste', 'Teste rápido', ''],
];
export const ESTADOS = { seco: ['Seco', 0], umido: ['Úmido', 0.5], sat: ['Saturado', 1] };
export const EXS = [
  ['Areia compacta', 0.5, 30],
  ['Silte úmido', 0.8, 60],
  ['Argila mole', 1.4, 100],
];
// cada índice: nome, símbolo, lado do diagrama, numerador, denominador, frase
export const IDX = {
  e: [
    'Índice de vazios',
    'e',
    'volumes',
    [['ar', 'água'], 'Volume de vazios'],
    [['sólidos'], 'Volume de sólidos'],
    'Passa de 1 quando há mais vazio do que grão. Em argilas moles, isso é comum.',
  ],
  n: [
    'Porosidade',
    'n',
    'volumes',
    [['ar', 'água'], 'Volume de vazios'],
    [['ar', 'água', 'sólidos'], 'Volume total'],
    'Nunca passa de 100 %, porque os vazios fazem parte do volume total.',
  ],
  S: [
    'Grau de saturação',
    'S',
    'volumes',
    [['água'], 'Volume de água'],
    [['ar', 'água'], 'Volume de vazios'],
    'Em 0 % o solo está seco, e em 100 % todos os vazios têm água. Abaixo do nível d’água, o solo costuma estar saturado.',
  ],
  w: [
    'Umidade',
    'w',
    'massas',
    [['água'], 'Massa de água'],
    [['sólidos'], 'Massa de sólidos'],
    'Compara a água com os grãos, e não com o total. Por isso passa de 100 % em argilas orgânicas.',
  ],
  gd: [
    'Peso específico seco',
    'γd',
    'peso e volume',
    [['sólidos'], 'Peso dos sólidos'],
    [['ar', 'água', 'sólidos'], 'Volume total'],
    'Mede o quanto os grãos estão juntos. É o valor que a compactação tenta aumentar.',
  ],
  g: [
    'Peso específico natural',
    'γ',
    'peso e volume',
    [['água', 'sólidos'], 'Peso total'],
    [['ar', 'água', 'sólidos'], 'Volume total'],
    'É o peso de um metro cúbico de solo como ele está. Entra no cálculo das tensões no terreno.',
  ],
};
export const COR = { ar: 'var(--ar)', água: '#5aa9e6', sólidos: '#b5623a' };
export const TXC = { ar: '#14213d', água: '#14213d', sólidos: '#ffffff' };
export const SOLOS = { arg: ['Argila', 60, 28, '#8a5a44'], sil: ['Silte argiloso', 38, 24, '#a77b56'], are: ['Areia argilosa', 30, 20, '#c08a55'] };
export const plast = (IP) =>
  IP <= 0 ? 'Não plástico' : IP <= 5 ? 'Ligeiramente plástico' : IP <= 10 ? 'Baixa' : IP <= 20 ? 'Média' : IP <= 40 ? 'Alta' : 'Muito alta';
export const consC = (IC) => (IC < 0 ? 'Muito mole' : IC <= 0.5 ? 'Mole' : IC <= 0.75 ? 'Média' : IC <= 1 ? 'Rija' : 'Dura');
export const PERG = [
  [
    'Um solo tem índice de vazios igual a 1,2. O que isso quer dizer?',
    ['Há mais volume de vazios do que de grãos', 'O solo está saturado', 'A umidade do solo é 120 %'],
    0,
    'O índice de vazios compara vazios com sólidos. Acima de 1, os vazios ocupam mais volume que os grãos. Ele não diz se há água.',
  ],
  [
    'Uma argila orgânica tem umidade de 150 %. Isso é possível?',
    ['Não, a umidade nunca passa de 100 %', 'Sim, porque a umidade compara a água com a massa dos grãos'],
    1,
    'A umidade divide a massa de água pela massa de sólidos. Se há mais água que grão, ela passa de 100 %.',
  ],
  [
    'Com grau de saturação de 100 %, o que há nos vazios?',
    ['Água e ar', 'Só ar', 'Só água'],
    2,
    'Saturado quer dizer que a água ocupa todo o volume de vazios, sem ar.',
  ],
  [
    'Uma argila tem LL de 50 % e LP de 30 %. Com umidade de 40 %, em que estado ela está?',
    ['Semissólido', 'Plástico', 'Líquido'],
    1,
    'A umidade de 40 % fica entre o LP e o LL. O IP é 20 % e o IC é 0,5.',
  ],
];
export function inicio(q) {
  const resp = String(q.resp || '')
    .split(',')
    .map((x) => (x === '' || x === '-' ? null : Number(x)));
  while (resp.length < PERG.length) resp.push(null);
  return {
    parte: q.parte || 'fases',
    estado: q.estado || 'umido',
    sep: q.separado === 'sim',
    e: q.e ? Number(q.e) : 0.8,
    S: q.S ? Number(q.S) : 50,
    idx: q.idx || 'e',
    solo: q.solo || 'arg',
    w: q.w ? Number(q.w) : 40,
    resp: resp.slice(0, PERG.length),
  };
}
