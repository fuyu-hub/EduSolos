import { fm, tem } from '../logica/comum.js';
import { linhaA } from '../logica/granulometria.js';
import { useLargura } from './useLargura.js';

const FONTE = 'Outfit, "Segoe UI", sans-serif';
const LL_IP4_A = 4 / 0.73 + 20; // 25,479...
const LL_IP7_A = 7 / 0.73 + 20; // 29,589...

const CORES = {
  claro: {
    fundo: '#ffffff',
    grade: '#cbd5e1',
    eixo: '#14213d',
    texto: '#14213d',
    textoSec: '#4a566e',
    linhaA: '#14213d',
    linha50: '#14213d',
    ponto: '#c9421a',
    pontoBorda: '#ffffff',
    zonas: {
      CL: '#6ee7c8',
      CH: '#ffe066',
      ML: '#f9c2ce',
      MH: '#9ad4f5',
      CLML: '#cbb092',
    },
    zonaOp: 0.72,
    rotulo: '#14213d',
  },
  escuro: {
    fundo: '#182138',
    grade: '#3a4769',
    eixo: '#e2e8f0',
    texto: '#f1f4fb',
    textoSec: '#b0bbd5',
    linhaA: '#f8fafc',
    linha50: '#cbd5e1',
    ponto: '#ff8a5c',
    pontoBorda: '#0f1626',
    zonas: {
      CL: '#1d8f74',
      CH: '#b8921f',
      ML: '#9e4d63',
      MH: '#2c6f9e',
      CLML: '#7d6247',
    },
    zonaOp: 0.52,
    rotulo: '#f8fafc',
  },
};

const poly = (pts, X, Y) =>
  pts.map(([x, y], i) => `${i === 0 ? 'M' : 'L'}${X(x).toFixed(2)} ${Y(y).toFixed(2)}`).join(' ') + ' Z';

function zonaPlasticidade(LL, IP, np) {
  if (np || !tem(LL) || !tem(IP) || IP < 0) return null;
  const A = Math.max(0, linhaA(LL));
  if (LL >= 50) return IP >= A ? 'CH' : 'MH ou OH';
  if (IP > 7 && IP >= A) return 'CL';
  if (IP >= 4 && IP <= 7 && IP >= A) return 'CL-ML';
  return 'ML ou OL';
}

/**
 * Carta de Plasticidade de Casagrande no estilo do app antigo (regiões coloridas CL, CH, ML/OL, MH/OH, CL-ML)
 * com a identidade visual nova (Outfit, vírgula, tema claro/escuro e exportação em PNG).
 * sobe: afasta a etiqueta do ponto para cima, quando ela cobriria o nome de uma região.
 */
export function CartaPlasticidade({ ll, ip, np = false, falta = '', sobe = 0 }) {
  const escuro = false; // gráficos sempre no tema claro
  const temPt = !np && tem(ll) && tem(ip) && ip >= 0;
  const xMax = temPt && ll > 100 ? Math.ceil((ll + 10) / 20) * 20 : 100;
  const yMax = temPt && ip > 60 ? Math.ceil((ip + 10) / 10) * 10 : 60;

  // Até 640 px de largura o desenho fica 1:1 com a tela (letra de 14 px de verdade); abaixo de 520 px, modo estreito
  const [caixa, largura] = useLargura(640);
  const W = Math.round(Math.max(280, Math.min(640, largura)));
  const estreito = W < 520;
  const H = estreito ? Math.round(W * 0.86) : Math.round(W * 0.672);
  const ml = estreito ? 48 : 62;
  const mr = estreito ? 16 : 22;
  const mt = estreito ? 14 : 20;
  const mb = estreito ? 50 : 58;
  const pw = W - ml - mr;
  const ph = H - mt - mb;

  const X = (v) => ml + (Math.max(0, Math.min(xMax, v)) / xMax) * pw;
  const Y = (v) => mt + ph - (Math.max(0, Math.min(yMax, v)) / yMax) * ph;

  const pal = escuro ? CORES.escuro : CORES.claro;
  const ipA = (v) => Math.max(0, linhaA(v));
  const ipA50 = ipA(50);
  const ipAMax = Math.min(yMax, ipA(xMax));
  const llTopoA = Math.min(xMax, yMax / 0.73 + 20);

  // Polígonos das 5 zonas (geometria exata de Casagrande)
  const pCL = [
    [0, yMax],
    [50, yMax],
    [50, Math.min(yMax, ipA50)],
    [LL_IP7_A, 7],
    [0, 7],
  ];
  const pCLML = [
    [0, 7],
    [LL_IP7_A, 7],
    [LL_IP4_A, 4],
    [0, 4],
  ];
  const pML = [
    [0, 0],
    [50, 0],
    [50, Math.min(yMax, ipA50)],
    [LL_IP4_A, 4],
    [0, 4],
  ];
  const pCH =
    llTopoA < xMax
      ? [
          [50, yMax],
          [llTopoA, yMax],
          [50, Math.min(yMax, ipA50)],
        ]
      : [
          [50, yMax],
          [xMax, yMax],
          [xMax, ipAMax],
          [50, Math.min(yMax, ipA50)],
        ];
  const pMH =
    llTopoA < xMax
      ? [
          [50, 0],
          [xMax, 0],
          [xMax, yMax],
          [llTopoA, yMax],
          [50, Math.min(yMax, ipA50)],
        ]
      : [
          [50, 0],
          [xMax, 0],
          [xMax, ipAMax],
          [50, Math.min(yMax, ipA50)],
        ];

  const xTicks = [];
  for (let v = 0; v <= xMax; v += 10) xTicks.push(v);
  const yTicks = [];
  for (let v = 0; v <= yMax; v += 10) yTicks.push(v);

  const px = temPt ? X(ll) : 0;
  const py = temPt ? Y(ip) : 0;
  const zona = zonaPlasticidade(ll, ip, np);
  const textoPt = temPt ? `LL ${fm(ll, 0)}% · IP ${fm(ip, 0)}%` + (zona ? ` (${zona.split(' ')[0]})` : '') : '';
  // Ângulo da Linha A em pixels para alinhar o rótulo "Linha A"
  const ax1 = X(LL_IP4_A);
  const ay1 = Y(4);
  const ax2 = X(Math.min(xMax, llTopoA));
  const ay2 = Y(Math.min(yMax, ipA(Math.min(xMax, llTopoA))));
  const angA = (Math.atan2(ay2 - ay1, ax2 - ax1) * 180) / Math.PI;
  const midAx = X(Math.min(76, (50 + Math.min(xMax, llTopoA)) / 2));
  const midAy = Y(ipA(Math.min(76, (50 + Math.min(xMax, llTopoA)) / 2)));

  // etiqueta do ponto: largura pelo texto, sempre dentro do desenho e longe dos nomes das regiões
  const fsPt = estreito ? 14 : 13.5;
  const bw = Math.round(textoPt.length * fsPt * 0.56 + 20);
  const fsCL = estreito ? 20 : 22,
    yCH = estreito ? Math.min(yMax - 6, 54) : Math.min(yMax - 8, 46),
    xCH = estreito ? 61 : 60,
    xMHo = Math.min(77, 50 + (xMax - 50) * 0.54);
  const caixaTx = (x, y, t, fs) => {
    const w = t.length * fs * 0.62 + 8;
    return [x - w / 2, y - fs * 0.7, x + w / 2, y + fs * 0.7];
  };
  const nomes = [
    caixaTx(X(31), Y(24), 'CL', fsCL),
    caixaTx(X(xCH), Y(yCH), 'CH', fsCL),
    caixaTx(X(37), Y(8), 'ML ou OL', estreito ? 14 : 15),
    caixaTx(X(xMHo), Y(18), 'MH ou OH', estreito ? 15 : 17),
    caixaTx(X(13.5), Y(5.5), 'CL-ML', 13),
    [midAx - 34, midAy - 32, midAx + 34, midAy + 12],
  ];
  const dirEsq = px > ml + pw * 0.62;
  const opcoes = [
    [dirEsq ? px - 12 - bw : px + 12, py - 12 - sobe],
    [dirEsq ? px + 12 : px - 12 - bw, py - 12 - sobe],
    [px - bw / 2, py - 26 - sobe],
    [dirEsq ? px - 12 - bw : px + 12, py + 26],
    [dirEsq ? px + 12 : px - 12 - bw, py + 26],
    [px - bw / 2, py + 34],
    [dirEsq ? px - 12 - bw : px + 12, py - 44],
    [px - bw / 2, py - 52],
  ].map(([x, y]) => [Math.max(4, Math.min(W - bw - 4, x)), Math.max(mt + 17, Math.min(mt + ph - 15, y))]);
  const bateEm = ([x, y]) => {
    const r = [x, y - 15, x + bw, y + 13];
    const toca = (q) => r[0] < q[2] && q[0] < r[2] && r[1] < q[3] && q[1] < r[3];
    return nomes.some(toca) || toca([px - 10, py - 10, px + 10, py + 10]);
  };
  const [bx, by] = opcoes.find((o) => !bateEm(o)) || opcoes[0];

  const alt = temPt
    ? `Carta de plasticidade de Casagrande com o ponto em LL ${fm(ll, 0)}% e IP ${fm(ip, 0)}% na zona ${zona}.`
    : np
      ? 'Carta de plasticidade: solo não plástico.'
      : falta || 'Carta de plasticidade sem ponto ainda.';

  return (
    <div ref={caixa} className="gf-claro" style={{ width: '100%' }}>
      <svg
        viewBox={`0 0 ${W} ${H}`}
        role="img"
        aria-label={alt}
        style={{ display: 'block', width: '100%', height: 'auto', borderRadius: '12px', background: pal.fundo }}
      >
        <rect x="0" y="0" width={W} height={H} fill={pal.fundo} />

        {/* Regiões coloridas */}
        <g opacity={pal.zonaOp}>
          <path d={poly(pCL, X, Y)} fill={pal.zonas.CL} />
          <path d={poly(pCLML, X, Y)} fill={pal.zonas.CLML} />
          <path d={poly(pML, X, Y)} fill={pal.zonas.ML} />
          <path d={poly(pCH, X, Y)} fill={pal.zonas.CH} />
          <path d={poly(pMH, X, Y)} fill={pal.zonas.MH} />
        </g>

        {/* Grade de 10 em 10 */}
        <g stroke={pal.grade} strokeWidth="1" opacity={escuro ? 0.65 : 0.75}>
          {xTicks.map((v) => (
            <line key={'gx' + v} x1={X(v)} y1={mt} x2={X(v)} y2={mt + ph} />
          ))}
          {yTicks.map((v) => (
            <line key={'gy' + v} x1={ml} y1={Y(v)} x2={ml + pw} y2={Y(v)} />
          ))}
        </g>

        {/* Contornos das fronteiras: IP=4, IP=7, LL=50 e Linha A */}
        <line x1={X(0)} y1={Y(4)} x2={X(LL_IP4_A)} y2={Y(4)} stroke={pal.linhaA} strokeWidth="1.6" />
        <line x1={X(0)} y1={Y(7)} x2={X(LL_IP7_A)} y2={Y(7)} stroke={pal.linhaA} strokeWidth="1.6" />
        <line x1={X(50)} y1={mt} x2={X(50)} y2={mt + ph} stroke={pal.linha50} strokeWidth="2.2" />
        <line x1={ax1} y1={ay1} x2={ax2} y2={ay2} stroke={pal.linhaA} strokeWidth="2.6" strokeLinecap="round" />

        {/* Moldura dos eixos */}
        <rect x={ml} y={mt} width={pw} height={ph} fill="none" stroke={pal.eixo} strokeWidth="2" />

        {/* Linhas tracejadas do ponto (abaixo dos rótulos das regiões para não riscar o texto) */}
        {temPt ? (
          <g>
            <line x1={px} y1={mt + ph} x2={px} y2={py} stroke={pal.ponto} strokeWidth="1.6" strokeDasharray="5 4" opacity="0.7" />
            <line x1={ml} y1={py} x2={px} y2={py} stroke={pal.ponto} strokeWidth="1.6" strokeDasharray="5 4" opacity="0.7" />
          </g>
        ) : null}

        {/* Rótulos dentro das regiões */}
        <g
          fontFamily={FONTE}
          fontWeight="800"
          fill={pal.rotulo}
          textAnchor="middle"
          dominantBaseline="central"
          style={{ paintOrder: 'stroke', stroke: pal.fundo, strokeOpacity: 0.78, strokeWidth: 5, strokeLinejoin: 'round' }}
        >
          <text x={X(31)} y={Y(24)} fontSize={estreito ? 20 : 22}>
            CL
          </text>
          {/* CH no começo da região, longe do rótulo da Linha A, que fica perto de LL 76; no estreito, mais acima */}
          <text x={X(xCH)} y={Y(yCH)} fontSize={estreito ? 20 : 22}>
            CH
          </text>
          <text x={X(estreito ? 38.5 : 37)} y={Y(estreito ? 5.2 : 8)} fontSize={estreito ? 12.5 : 15}>
            ML ou OL
          </text>
          <text x={X(xMHo)} y={Y(18)} fontSize={estreito ? 15 : 17}>
            MH ou OH
          </text>
          <text x={X(13.5)} y={Y(5.5)} fontSize={estreito ? 10 : 13}>
            CL-ML
          </text>
        </g>

        {/* Rótulo da Linha A */}
        <text
          x={midAx}
          y={midAy - 10}
          transform={`rotate(${angA.toFixed(1)} ${midAx.toFixed(1)} ${(midAy - 10).toFixed(1)})`}
          fontFamily={FONTE}
          fontSize="14"
          fontWeight="700"
          fill={pal.rotulo}
          textAnchor="middle"
        >
          Linha A
        </text>

        {/* Ticks e números do eixo X (de 10 em 10, rótulos de 20 em 20 ou 10 em 10 se couber) */}
        <g fontFamily={FONTE} fontSize="14" fill={pal.textoSec} textAnchor="middle">
          {xTicks.map((v) => (
            <g key={'tx' + v}>
              <line x1={X(v)} y1={mt + ph} x2={X(v)} y2={mt + ph + 5} stroke={pal.eixo} strokeWidth="1.4" />
              {v % 20 === 0 || (xMax <= 100 && !estreito) ? (
                <text x={X(v)} y={mt + ph + 21} style={{ fontVariantNumeric: 'tabular-nums' }}>
                  {v}
                </text>
              ) : null}
            </g>
          ))}
        </g>

        {/* Ticks e números do eixo Y */}
        <g fontFamily={FONTE} fontSize="14" fill={pal.textoSec} textAnchor="end" dominantBaseline="central">
          {yTicks.map((v) => (
            <g key={'ty' + v}>
              <line x1={ml - 5} y1={Y(v)} x2={ml} y2={Y(v)} stroke={pal.eixo} strokeWidth="1.4" />
              <text x={ml - 10} y={Y(v)} style={{ fontVariantNumeric: 'tabular-nums' }}>
                {v}
              </text>
            </g>
          ))}
        </g>

        {/* Títulos dos eixos */}
        <text x={ml + pw / 2} y={H - 12} fontFamily={FONTE} fontSize={estreito ? 14 : 15} fontWeight="700" fill={pal.texto} textAnchor="middle">
          Limite de liquidez, LL (%)
        </text>
        <text
          x={estreito ? 15 : 18}
          y={mt + ph / 2}
          transform={`rotate(-90 ${estreito ? 15 : 18} ${(mt + ph / 2).toFixed(1)})`}
          fontFamily={FONTE}
          fontSize={estreito ? 14 : 15}
          fontWeight="700"
          fill={pal.texto}
          textAnchor="middle"
        >
          {estreito ? 'Plasticidade, IP (%)' : 'Índice de plasticidade, IP (%)'}
        </text>

        {/* Ponto do solo */}
        {temPt ? (
          <g>
            <circle cx={px} cy={py} r="7.5" fill={pal.ponto} stroke={pal.pontoBorda} strokeWidth="3" />
            {estreito ? null : (
              <g transform={`translate(${bx}, ${by})`}>
                <rect x="0" y="-15" width={bw} height="28" rx="9" fill={pal.eixo} />
                <text x={bw / 2} y="-1" fontFamily={FONTE} fontSize={fsPt} fontWeight="700" fill={pal.fundo} textAnchor="middle" dominantBaseline="central">
                  {textoPt}
                </text>
              </g>
            )}
          </g>
        ) : (
          <g>
            <rect
              x={ml + pw * (estreito ? 0.03 : 0.16)}
              y={mt + ph * 0.38}
              width={pw * (estreito ? 0.94 : 0.68)}
              height="52"
              rx="14"
              fill={pal.fundo}
              fillOpacity="0.92"
              stroke={pal.grade}
              strokeWidth="1.5"
            />
            <text
              x={ml + pw / 2}
              y={mt + ph * 0.38 + 26}
              fontFamily={FONTE}
              fontSize={estreito ? 14 : 15}
              fontWeight="600"
              fill={pal.textoSec}
              textAnchor="middle"
              dominantBaseline="central"
            >
              {np ? 'Solo não plástico: não entra na carta.' : falta || 'Preencha LL e LP para marcar o ponto.'}
            </text>
          </g>
        )}
      </svg>
      {/* No estreito a etiqueta do ponto cobriria os nomes das regiões: ela vem logo abaixo do desenho */}
      {estreito && temPt ? (
        <p style={{ margin: '10px 0 0', display: 'flex', alignItems: 'center', gap: '8px', fontSize: '15px', fontWeight: '700', color: 'var(--tx)' }}>
          <span aria-hidden="true" style={{ flex: 'none', width: '12px', height: '12px', borderRadius: '50%', background: pal.ponto }} />
          {textoPt}
        </p>
      ) : null}
    </div>
  );
}
