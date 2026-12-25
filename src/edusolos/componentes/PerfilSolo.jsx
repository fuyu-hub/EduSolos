// Perfil do solo em desenho técnico: cada camada é uma área que se escolhe (toque, clique, Enter ou espaço).
const T = '#14213d';
const FONTE = 'Outfit, "Segoe UI", sans-serif';

const Sub = ({ s, t }) => (
  <>
    {s}
    <tspan dy="4" fontSize="12">
      {t}
    </tspan>
    <tspan dy="-4"> </tspan>
  </>
);

const Padrao = () => (
  <defs>
    <pattern id="pf-ar" width="12" height="12" patternUnits="userSpaceOnUse">
      <circle cx="3" cy="3" r="1.3" fill={T} />
      <circle cx="9" cy="9" r="1.3" fill={T} />
    </pattern>
    <pattern id="pf-pd" width="22" height="22" patternUnits="userSpaceOnUse">
      <circle cx="6" cy="6" r="4" fill="none" stroke={T} strokeWidth="1.4" />
      <circle cx="16" cy="16" r="3" fill="none" stroke={T} strokeWidth="1.4" />
    </pattern>
    <pattern id="pf-si" width="24" height="12" patternUnits="userSpaceOnUse">
      <path d="M0 6h14" stroke={T} strokeWidth="1.5" />
    </pattern>
    <pattern id="pf-ag" width="16" height="16" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
      <path d="M0 0v16" stroke={T} strokeWidth="1.5" />
    </pattern>
    <pattern id="pf-at" width="26" height="26" patternUnits="userSpaceOnUse">
      <path d="M0 26L26 0M-4 4L4 -4M22 30L30 22" stroke={T} strokeWidth="1.4" />
      <path d="M0 0l26 26" stroke={T} strokeWidth="1" strokeDasharray="4 6" />
    </pattern>
    <pattern id="pf-imp" width="12" height="12" patternUnits="userSpaceOnUse" patternTransform="rotate(-45)">
      <path d="M0 0v12" stroke={T} strokeWidth="2.4" />
    </pattern>
    <pattern id="pf-cap" width="14" height="9" patternUnits="userSpaceOnUse">
      <path d="M0 4.5q3.5 -4 7 0t7 0" fill="none" stroke="#1f6fb8" strokeWidth="1.6" />
    </pattern>
  </defs>
);

const Halo = { paintOrder: 'stroke', stroke: '#ffffff', strokeWidth: 7, strokeLinejoin: 'round' };

/** Sem escolhe, o desenho é só para ver: as camadas não viram botões. */
export function PerfilSolo({ d, escolhe }) {
  if (!d || !d.cam.length) return null;
  const { x0, x1 } = d;
  const meio = (x0 + x1) / 2;
  return (
    <svg viewBox={`0 0 ${d.W} ${d.H}`} role={escolhe ? 'group' : 'img'} aria-label={d.alt} style={{ display: 'block', width: '100%', height: 'auto', maxHeight: '420px', background: '#ffffff' }}>
      <Padrao />
      <rect x="0" y="0" width={d.W} height={d.H} fill="#ffffff" />
      {d.cam.map((c) => (
        <g
          key={c.i}
          className={escolhe ? 'pfc' : undefined}
          {...(escolhe && {
            role: 'button',
            tabIndex: 0,
            'aria-label': c.ed,
            'aria-pressed': c.sel,
            onClick: () => escolhe(c.i),
            onKeyDown: (e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                escolhe(c.i);
              }
            },
            style: { cursor: 'pointer', outline: 'none' },
          })}
        >
          <rect x={x0} y={c.ya} width={x1 - x0} height={c.px} fill="#ffffff" />
          <rect x={x0} y={c.ya} width={x1 - x0} height={c.px} fill={`url(#pf-${c.tipo})`} opacity="0.55" />
          {c.imp ? <rect x={x0} y={c.ya} width={x1 - x0} height={c.px} fill="url(#pf-imp)" opacity="0.35" /> : null}
          <rect className="pfv" x={x0} y={c.ya} width={x1 - x0} height={c.px} fill="#1d4fc4" opacity="0" />
          {c.sel ? <rect x={x0 + 3} y={c.ya + 3} width={x1 - x0 - 6} height={c.px - 6} fill="none" stroke="#1d4fc4" strokeWidth="5" rx="3" /> : null}
          <rect className="pff" x={x0 + 3} y={c.ya + 3} width={x1 - x0 - 6} height={c.px - 6} fill="none" stroke="#1d4fc4" strokeWidth="5" strokeDasharray="10 7" rx="3" opacity="0" />
        </g>
      ))}
      {/* divisas e moldura */}
      {d.cam.map((c) => (
        <path key={'l' + c.i} d={`M${x0} ${c.yb}H${x1}`} stroke={T} strokeWidth="2.6" pointerEvents="none" />
      ))}
      <rect x={x0} y={d.y0} width={x1 - x0} height={d.yf - d.y0} fill="none" stroke={T} strokeWidth="3" pointerEvents="none" />
      {/* franja capilar e nível d'água */}
      {d.na && d.na.temF ? <rect x={x0} y={d.na.fy} width={x1 - x0} height={d.na.y - d.na.fy} fill="url(#pf-cap)" opacity="0.9" pointerEvents="none" /> : null}
      {d.na ? (
        <g pointerEvents="none">
          <path d={`M${x0 - 14} ${d.na.y}H${x1}`} stroke="#1f6fb8" strokeWidth="3.5" strokeDasharray="12 7" />
          <path d={`M${x1 - 50} ${d.na.y - 18}h26l-13 16z`} fill="#1f6fb8" stroke="#ffffff" strokeWidth="2" />
          <path d={`M${x1 - 58} ${d.na.y + 6}h42M${x1 - 51} ${d.na.y + 12}h28M${x1 - 44} ${d.na.y + 18}h14`} stroke="#1f6fb8" strokeWidth="3" strokeLinecap="round" />
          <text x={x1 - 60} y={d.na.y - 6} textAnchor="end" fontFamily={FONTE} fontSize="17" fontWeight="700" fill="#14588f" style={Halo}>
            NA {d.na.n}
          </text>
        </g>
      ) : null}
      {/* textos das camadas, por cima da franja capilar */}
      {d.cam.map((c) => (
        <g key={'t' + c.i} pointerEvents="none">
      {c.nivel >= 1 ? (
          <text x={meio} y={c.ty + 20} textAnchor="middle" fontFamily={FONTE} fontSize="18" fontWeight="700" fill={T} style={Halo}>
            {c.nome}
            {c.imp && !/imperme/i.test(c.nome) ? ' (impermeável)' : ''}
          </text>
        ) : null}
        {c.nivel === 2 ? (
          <>
            <text x={x0 + 12} y={c.ty + 46} fontFamily={FONTE} fontSize="15" fill={T} style={Halo}>
              {c.gn ? (
                <>
                  <Sub s="γ" t="nat" /> = {c.gn} kN/m³
                </>
              ) : null}
            </text>
            <text x={x0 + 12} y={c.ty + (c.gn ? 68 : 46)} fontFamily={FONTE} fontSize="15" fill={T} style={Halo}>
              <Sub s="γ" t="sat" /> = {c.gs} kN/m³
            </text>
            <text x={x1 - 12} y={c.ty + 46} textAnchor="end" fontFamily={FONTE} fontSize="15" fill={T} style={Halo}>
              <tspan fontStyle="italic">h</tspan> = {c.h} m
            </text>
            {c.k0 ? (
              <text x={x1 - 12} y={c.ty + 68} textAnchor="end" fontFamily={FONTE} fontSize="15" fill={T} style={Halo}>
                <tspan fontStyle="italic">K</tspan>
                <tspan dy="4" fontSize="11">
                  0
                </tspan>
                <tspan dy="-4"> = {c.k0}</tspan>
              </text>
            ) : null}
          </>
        ) : null}
          </g>
      ))}
      {d.piez.map((p, i) => (
        <g key={'pz' + i} pointerEvents="none">
          <path d={`M${x0 - 14} ${p.y}H${x1}`} stroke="#6d43b8" strokeWidth="3.5" strokeDasharray="3 7" strokeLinecap="round" />
          <text x={x1 - 8} y={p.y - 7} textAnchor="end" fontFamily={FONTE} fontSize="17" fontWeight="700" fill="#4b2a8a" style={Halo}>
            NP {p.n}
          </text>
        </g>
      ))}
      {/* cotas */}
      {d.cotas.map((z, i) => (
        <g key={'z' + i} pointerEvents="none">
          <path d={`M${x0 - 10} ${z.y}H${x0}`} stroke={T} strokeWidth="2.6" />
          <text x={x0 - 14} y={z.y + 6} textAnchor="end" fontFamily={FONTE} fontSize="17" fontWeight="600" fill={T} style={{ fontVariantNumeric: 'tabular-nums' }}>
            {z.n}
          </text>
        </g>
      ))}
    </svg>
  );
}
