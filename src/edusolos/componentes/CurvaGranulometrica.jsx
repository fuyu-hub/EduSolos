import { fd } from '../logica/comum.js';
import { useLargura } from './useLargura.js';

const FONTE = 'Outfit, "Segoe UI", sans-serif';

// Interpolação cúbica monótona (Fritsch-Carlson) em coordenadas SVG para curva suave sem ultrapassar [0, 100]
function caminhoSuave(pts) {
  if (pts.length === 0) return '';
  if (pts.length === 1) return `M${pts[0][0].toFixed(2)} ${pts[0][1].toFixed(2)}`;
  if (pts.length === 2) {
    return `M${pts[0][0].toFixed(2)} ${pts[0][1].toFixed(2)}L${pts[1][0].toFixed(2)} ${pts[1][1].toFixed(2)}`;
  }
  const n = pts.length;
  const dx = [];
  const m = [];
  for (let i = 0; i < n - 1; i++) {
    dx[i] = pts[i + 1][0] - pts[i][0];
    m[i] = dx[i] !== 0 ? (pts[i + 1][1] - pts[i][1]) / dx[i] : 0;
  }
  const t = new Array(n).fill(0);
  t[0] = m[0];
  t[n - 1] = m[n - 2];
  for (let i = 1; i < n - 1; i++) {
    if (m[i - 1] * m[i] <= 0) t[i] = 0;
    else t[i] = (m[i - 1] + m[i]) / 2;
  }
  for (let i = 0; i < n - 1; i++) {
    if (Math.abs(m[i]) < 1e-9) {
      t[i] = 0;
      t[i + 1] = 0;
    } else {
      const a = t[i] / m[i];
      const b = t[i + 1] / m[i];
      const h = Math.hypot(a, b);
      if (h > 3) {
        t[i] = (3 / h) * a * m[i];
        t[i + 1] = (3 / h) * b * m[i];
      }
    }
  }
  let d = `M${pts[0][0].toFixed(2)} ${pts[0][1].toFixed(2)}`;
  for (let i = 0; i < n - 1; i++) {
    const h = dx[i] / 3;
    const c1x = pts[i][0] + h;
    const c1y = pts[i][1] + t[i] * h;
    const c2x = pts[i + 1][0] - h;
    const c2y = pts[i + 1][1] - t[i + 1] * h;
    d += ` C${c1x.toFixed(2)} ${c1y.toFixed(2)} ${c2x.toFixed(2)} ${c2y.toFixed(2)} ${pts[i + 1][0].toFixed(2)} ${pts[i + 1][1].toFixed(2)}`;
  }
  return d;
}

const formataX = (v) => {
  if (v >= 1) return String(v);
  if (v >= 0.1) return v.toFixed(1).replace('.', ',');
  if (v >= 0.01) return v.toFixed(2).replace('.', ',');
  return v.toFixed(3).replace('.', ',');
};

/**
 * Curva Granulométrica no modelo do app antigo:
 * - Eixo X logarítmico (0,01 a 100 mm; expande para 0,001 mm se houver pontos de sedimentação abaixo de 0,01)
 * - Eixo Y de 0 a 100 (% Passante)
 * - Faixas creme separando Argila, Silte, Areia (Fina, Média, Grossa) e Pedregulho com nomes em vermelho no topo
 * - Grade vertical logarítmica fina + linhas de década pretas + limites das frações em vermelho
 * - Curva verde-escura contínua suave com pontos circulares
 */
export function CurvaGranulometrica({ curva = [], D = {}, temCurva = false, falta = '' }) {
  const escuro = false; // gráficos sempre no tema claro
  const validos = (curva || [])
    .filter((q) => q.d > 0 && q.d <= 100 && q.p !== null && q.p !== undefined)
    .slice()
    .sort((a, b) => a.d - b.d);

  const usa001 = validos.some((q) => q.d < 0.01);
  const logMin = usa001 ? -3 : -2; // 0,001 ou 0,01 mm
  const logMax = 2; // 100 mm
  const dMin = 10 ** logMin;

  // Até 860 px de largura o desenho fica 1:1 com a tela (letra de 14 px de verdade); abaixo de 560 px, modo estreito
  const [caixa, largura] = useLargura(860);
  const W = Math.round(Math.max(300, Math.min(860, largura)));
  const estreito = W < 560;
  const H = estreito ? Math.round(W * 0.95) : Math.round(Math.max(340, W * 0.5));
  const ml = estreito ? 46 : 66;
  const mr = estreito ? 16 : 24;
  const mt = estreito ? 46 : 54;
  const mb = estreito ? 52 : 58;
  const pw = W - ml - mr;
  const ph = H - mt - mb;

  const Xlog = (lv) => ml + ((lv - logMin) / (logMax - logMin)) * pw;
  const X = (d) => Xlog(Math.log10(Math.max(dMin, Math.min(100, d))));
  const Y = (p) => mt + ph - (Math.max(0, Math.min(100, p)) / 100) * ph;

  const pal = escuro
    ? {
        fundo: '#182138',
        creme: '#27261f',
        cremeAlt: '#2e2b21',
        gradeH: '#3a4769',
        gradeLog: '#4a5572',
        decada: '#cbd5e1',
        limite: '#f87171',
        rotuloFrac: '#fca5a5',
        curva: '#34d399',
        pontoBorda: '#182138',
        texto: '#f1f4fb',
        textoSec: '#b0bbd5',
        eixo: '#cbd5e1',
        dxCor: '#fbbf24',
      }
    : {
        fundo: '#ffffff',
        creme: '#fef6d8',
        cremeAlt: '#fdf0c0',
        gradeH: '#d1d5db',
        gradeLog: '#9ca3af',
        decada: '#1f2937',
        limite: '#dc2626',
        rotuloFrac: '#c81e1e',
        curva: '#065f46',
        pontoBorda: '#ffffff',
        texto: '#14213d',
        textoSec: '#4b5563',
        eixo: '#14213d',
        dxCor: '#b23410',
      };

  // Limites das frações conforme ABNT (quando começa em 0,01, Argila/Silte visual fica no limite de 0,02 como no antigo)
  const limArgSil = usa001 ? 0.002 : 0.02;
  const limSilAre = 0.06;
  const limAreFM = 0.2;
  const limAreMG = 0.6;
  const limArePed = 2.0;
  const limPedMax = 60.0;

  const faixas = [
    { a: dMin, b: limArgSil, alt: false, nome: 'ARGILA' },
    { a: limArgSil, b: limSilAre, alt: true, nome: 'SILTE' },
    { a: limSilAre, b: limArePed, alt: false, nome: 'AREIA' },
    { a: limArePed, b: 100, alt: true, nome: 'PEDREGULHO' },
  ];

  const subAreia = [
    { a: limSilAre, b: limAreFM, nome: 'Fina' },
    { a: limAreFM, b: limAreMG, nome: 'Média' },
    { a: limAreMG, b: limArePed, nome: 'Grossa' },
  ];

  // Grade vertical logarítmica: décadas e subdivisões 2..9
  const decadas = [];
  const gridLog = [];
  for (let exp = logMin; exp <= logMax; exp++) {
    decadas.push(10 ** exp);
    if (exp < logMax) {
      for (let m = 2; m <= 9; m++) {
        gridLog.push(exp + Math.log10(m));
      }
    }
  }
  const yTicks = [0, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100];
  const yRotulos = estreito ? yTicks.filter((v) => v % 20 === 0) : yTicks;

  // No modo estreito os nomes das frações vão em duas linhas, sem se encostar e sem sair do desenho
  const nomesEstreito = [];
  if (estreito) {
    const ultimo = [-Infinity, -Infinity];
    faixas.forEach((f) => {
      const larg = f.nome.length * 14 * 0.7;
      let xm = (X(f.a) + X(Math.min(f.b, f.nome === 'PEDREGULHO' ? limPedMax : f.b))) / 2;
      xm = Math.max(larg / 2 + 2, Math.min(W - larg / 2 - 2, xm));
      const linha = xm - larg / 2 >= ultimo[0] + 6 ? 0 : 1;
      ultimo[linha] = xm + larg / 2;
      nomesEstreito.push({ nome: f.nome, x: xm, y: linha ? 37 : 18 });
    });
  }

  const ptsSvg = validos.map((q) => [X(q.d), Y(q.p), q]);
  const dCurva = caminhoSuave(ptsSvg);
  const temSed = validos.some((q) => q.k === 's');

  const dMarcas = [
    ['D10', 10, D?.d10],
    ['D30', 30, D?.d30],
    ['D60', 60, D?.d60],
  ].filter(([, , val]) => val && val >= dMin && val <= 100);

  // Etiquetas de D10, D30 e D60. No estreito: só o nome, sobre a linha tracejada junto do eixo; o valor vai para a legenda
  const fsD = estreito ? 14 : 12.5;
  const hD = estreito ? 24 : 22;
  const etqD = [];
  dMarcas.forEach(([nome, p, val]) => {
    const x = X(val);
    const y = Y(p);
    if (estreito) {
      etqD.push({ nome, val, bx: ml + 4, by: y - hD / 2, bw: 42, curto: true });
      return;
    }
    const esq = x > ml + pw * 0.78;
    const baixo = y < mt + ph - 60;
    etqD.push({ nome, val, bx: esq || !baixo ? x - 118 : x + 8, by: baixo ? y + 26 : y - 34, bw: 110 });
  });

  const alt = temCurva
    ? 'Curva granulométrica com ' +
      validos.length +
      ' pontos' +
      dMarcas.map(([n, , v]) => `, ${n} de ${fd(v)} mm`).join('')
    : 'Curva granulométrica sem pontos ainda';

  return (
    <div ref={caixa} className="gf-claro" style={{ width: '100%' }}>
      <svg
        viewBox={`0 0 ${W} ${H}`}
        role="img"
        aria-label={alt}
        style={{ display: 'block', width: '100%', height: 'auto', borderRadius: '12px', background: pal.fundo }}
      >
        <rect x="0" y="0" width={W} height={H} fill={pal.fundo} />

        {/* Faixas de fundo creme por fração */}
        {faixas.map((f) => {
          const x0 = X(f.a);
          const x1 = X(f.b);
          return <rect key={f.nome} x={x0} y={mt} width={Math.max(0, x1 - x0)} height={ph} fill={f.alt ? pal.cremeAlt : pal.creme} opacity={escuro ? 0.85 : 0.72} />;
        })}

        {/* Grade horizontal linear (0..100 de 10 em 10) */}
        <g stroke={pal.gradeH} strokeWidth="0.9">
          {yTicks.map((v) => (
            <line key={'hy' + v} x1={ml} y1={Y(v)} x2={ml + pw} y2={Y(v)} />
          ))}
        </g>

        {/* Grade vertical logarítmica fina (subdivisões 2..9) */}
        <g stroke={pal.gradeLog} strokeWidth="0.85" opacity={escuro ? 0.5 : 0.75}>
          {gridLog.map((lv, i) => (
            <line key={'gl' + i} x1={Xlog(lv)} y1={mt} x2={Xlog(lv)} y2={mt + ph} />
          ))}
        </g>

        {/* Linhas verticais pretas nas décadas principais */}
        <g stroke={pal.decada} strokeWidth="1.6" opacity={escuro ? 0.75 : 0.85}>
          {decadas.map((v) => (
            <line key={'dec' + v} x1={X(v)} y1={mt} x2={X(v)} y2={mt + ph} />
          ))}
        </g>

        {/* Linhas verticais vermelhas dos limites das frações */}
        <g stroke={pal.limite}>
          {[limArgSil, limSilAre, limArePed, limPedMax].map((v) => (
            <line key={'lim' + v} x1={X(v)} y1={mt} x2={X(v)} y2={mt + ph} strokeWidth="2.3" opacity="0.9" />
          ))}
          {[limAreFM, limAreMG].map((v) => (
            <line key={'sub' + v} x1={X(v)} y1={mt} x2={X(v)} y2={mt + ph} strokeWidth="1.4" strokeDasharray="5 4" opacity="0.78" />
          ))}
        </g>

        {/* Nomes das frações em vermelho no topo */}
        {estreito ? (
          <g fontFamily={FONTE} fill={pal.rotuloFrac} textAnchor="middle" fontSize="14" fontWeight="800" letterSpacing="0.03em">
            {nomesEstreito.map((n) => (
              <text key={'lbl' + n.nome} x={n.x} y={n.y}>
                {n.nome}
              </text>
            ))}
          </g>
        ) : (
          <g fontFamily={FONTE} fill={pal.rotuloFrac} textAnchor="middle">
            {faixas.map((f) => {
              const xm = (X(f.a) + X(Math.min(f.b, f.nome === 'PEDREGULHO' ? limPedMax : f.b))) / 2;
              return (
                <text key={'lbl' + f.nome} x={xm} y={f.nome === 'AREIA' ? 20 : 30} fontSize="14" fontWeight="800" letterSpacing="0.03em">
                  {f.nome}
                </text>
              );
            })}
            {subAreia.map((s) => {
              const xm = (X(s.a) + X(s.b)) / 2;
              return (
                <text key={'subl' + s.nome} x={xm} y={44} fontSize="13.5" fontWeight="600">
                  {s.nome}
                </text>
              );
            })}
          </g>
        )}

        {/* Moldura do gráfico */}
        <rect x={ml} y={mt} width={pw} height={ph} fill="none" stroke={pal.eixo} strokeWidth="2" />

        {/* Linhas tracejadas de D10, D30, D60 */}
        {temCurva
          ? dMarcas.map(([nome, p, val]) => {
              const x = X(val);
              const y = Y(p);
              return (
                <path
                  key={'dl-' + nome}
                  d={`M${ml} ${y.toFixed(1)}H${x.toFixed(1)}V${(mt + ph).toFixed(1)}`}
                  stroke={pal.dxCor}
                  strokeWidth="1.6"
                  strokeDasharray="5 4"
                  fill="none"
                  opacity="0.85"
                />
              );
            })
          : null}

        {/* Curva granulométrica suave verde-escura */}
        {validos.length > 0 ? <path d={dCurva} fill="none" stroke={pal.curva} strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" /> : null}

        {/* Pontos circulares */}
        {ptsSvg.map(([cx, cy, q], i) => (
          <circle
            key={i}
            cx={cx}
            cy={cy}
            r={estreito ? 4.5 : 5}
            fill={q.k === 's' ? pal.fundo : pal.curva}
            stroke={q.k === 's' ? pal.curva : pal.pontoBorda}
            strokeWidth="2.2"
          />
        ))}

        {/* Etiquetas de D10, D30, D60 desenhadas por cima, abaixo-à-direita (área livre da curva crescente) */}
        {temCurva
          ? etqD.map((e) => (
              <g key={'dt-' + e.nome}>
                <rect x={e.bx} y={e.by} width={e.bw} height={hD} rx="7" fill={pal.dxCor} />
                <text
                  x={e.bx + e.bw / 2}
                  y={e.by + hD / 2}
                  fontFamily={FONTE}
                  fontSize={fsD}
                  fontWeight="700"
                  fill="#ffffff"
                  textAnchor="middle"
                  dominantBaseline="central"
                >
                  {e.curto ? e.nome : `${e.nome} ${fd(e.val)} mm`}
                </text>
              </g>
            ))
          : null}

        {/* Ticks do eixo Y */}
        <g fontFamily={FONTE} fontSize="14" fill={pal.textoSec} textAnchor="end" dominantBaseline="central">
          {yRotulos.map((v) => (
            <text key={'ty' + v} x={ml - 10} y={Y(v)} style={{ fontVariantNumeric: 'tabular-nums' }}>
              {v}
            </text>
          ))}
        </g>

        {/* Ticks do eixo X */}
        <g fontFamily={FONTE} fontSize="14" fill={pal.textoSec} textAnchor="middle">
          {decadas.map((v) => (
            <text key={'tx' + v} x={X(v)} y={mt + ph + 22} style={{ fontVariantNumeric: 'tabular-nums' }}>
              {formataX(v)}
            </text>
          ))}
        </g>

        {/* Títulos dos eixos */}
        <text x={ml + pw / 2} y={H - 12} fontFamily={FONTE} fontSize={estreito ? 14 : 15} fontWeight="700" fill={pal.texto} textAnchor="middle">
          Diâmetro das partículas (mm)
        </text>
        <text
          x={estreito ? 14 : 18}
          y={mt + ph / 2}
          transform={`rotate(-90 ${estreito ? 14 : 18} ${(mt + ph / 2).toFixed(1)})`}
          fontFamily={FONTE}
          fontSize={estreito ? 14 : 15}
          fontWeight="700"
          fill={pal.texto}
          textAnchor="middle"
        >
          % Passante
        </text>

        {/* Mensagem quando vazio */}
        {validos.length === 0 ? (
          <g>
            <rect
              x={ml + pw * (estreito ? 0.02 : 0.18)}
              y={mt + ph * 0.4}
              width={pw * (estreito ? 0.96 : 0.64)}
              height="52"
              rx="14"
              fill={pal.fundo}
              fillOpacity="0.94"
              stroke={pal.gradeH}
              strokeWidth="1.5"
            />
            <text
              x={ml + pw / 2}
              y={mt + ph * 0.4 + 26}
              fontFamily={FONTE}
              fontSize={estreito ? 14 : 15}
              fontWeight="600"
              fill={pal.textoSec}
              textAnchor="middle"
              dominantBaseline="central"
            >
              {falta || 'Preencha as peneiras para traçar a curva.'}
            </text>
          </g>
        ) : null}
      </svg>

      {/* Legenda dos pontos (peneiramento e sedimentação) */}
      <ul
        style={{
          margin: '10px 0 0',
          padding: '0',
          listStyle: 'none',
          display: 'flex',
          flexWrap: 'wrap',
          gap: '8px 18px',
          fontSize: '14.5px',
          lineHeight: '1.3',
          color: 'var(--tx2)',
        }}
      >
        <li style={{ display: 'flex', alignItems: 'center', gap: '7px' }}>
          <span
            aria-hidden="true"
            style={{
              flex: 'none',
              width: '11px',
              height: '11px',
              borderRadius: '50%',
              background: pal.curva,
            }}
          />
          Peneiramento
        </li>
        {temSed ? (
          <li style={{ display: 'flex', alignItems: 'center', gap: '7px' }}>
            <span
              aria-hidden="true"
              style={{
                flex: 'none',
                width: '11px',
                height: '11px',
                boxSizing: 'border-box',
                borderRadius: '50%',
                border: `2.5px solid ${pal.curva}`,
                background: 'var(--sf)',
              }}
            />
            Sedimentação
          </li>
        ) : null}
        <li style={{ display: 'flex', alignItems: 'center', gap: '7px' }}>
          <span
            aria-hidden="true"
            style={{
              flex: 'none',
              width: '16px',
              height: '3px',
              background: pal.limite,
            }}
          />
          Limites das frações (ABNT)
        </li>
        {estreito && temCurva
          ? dMarcas.map(([nome, , val]) => (
              <li key={'lg' + nome} style={{ display: 'flex', alignItems: 'center', gap: '7px' }}>
                <span aria-hidden="true" style={{ flex: 'none', width: '16px', height: '0', borderTop: `2px dashed ${pal.dxCor}` }} />
                {nome} {fd(val)} mm
              </li>
            ))
          : null}
      </ul>
    </div>
  );
}
