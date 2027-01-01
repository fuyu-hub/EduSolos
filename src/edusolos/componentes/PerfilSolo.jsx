// Perfil do solo em desenho técnico: cada camada é uma área que se escolhe (toque, clique, Enter ou espaço).
import { useLayoutEffect, useRef, useState } from 'react';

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

/** Mede a caixa (largura e altura) e só avisa mudanças de 2 px ou mais. */
function useCaixa() {
  const ref = useRef(null);
  const [m, setM] = useState([0, 0, false]);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    const mede = () => {
      const amp = !!el.closest('.gc-amp');
      setM((a) => (Math.abs(a[0] - el.clientWidth) < 2 && Math.abs(a[1] - el.clientHeight) < 2 && a[2] === amp ? a : [el.clientWidth, el.clientHeight, amp]));
    };
    mede();
    const obs = new ResizeObserver(mede);
    obs.observe(el);
    const card = el.closest('.gc');
    const mo = card ? new MutationObserver(mede) : null;
    if (mo && card) mo.observe(card, { attributes: true, attributeFilter: ['class'] });
    return () => {
      obs.disconnect();
      mo?.disconnect();
    };
  }, []);
  return [ref, m[0], m[1], m[2]];
}

/**
 * Sem escolhe, o desenho é só para ver: as camadas não viram botões.
 * Com gera(W, alt), o perfil se desenha na medida da caixa, 1:1 com a tela: ocupa a largura e,
 * quando o cartão estica, a altura. A altura mínima é a do desenho pela profundidade.
 */
export function PerfilSolo({ d: fixo, gera, escolhe }) {
  const [caixa, larg, alto, amp] = useCaixa();
  if (!gera) return fixo && fixo.cam.length ? <Desenho d={fixo} escolhe={escolhe} estilo={{ display: 'block', width: '100%', height: 'auto', maxHeight: '420px' }} /> : null;
  const W0 = Math.min(larg || 440, 1000);
  const base0 = gera(W0);
  if (!base0.cam.length) return null;
  // ampliado, ajusta a escala para caber na caixa sem cortar a camada de baixo
  const k = amp && alto && base0.H ? Math.max(0.7, Math.min(1.6, alto / base0.H, alto / 560)) : 1;
  const W = Math.min((larg || 440) / k, 1000);
  const base = k === 1 ? base0 : gera(W);
  if (!base.cam.length) return null;
  const d = alto / k > base.H ? gera(W, alto / k - (base.H - (base.yf - base.y0))) : base;
  return (
    <div ref={caixa} style={{ position: 'relative', flex: '1 1 auto', minHeight: Math.ceil(d.H * k) + 'px' }}>
      <Desenho d={d} escolhe={escolhe} estilo={{ position: 'absolute', top: 0, left: '50%', translate: '-50% 0', display: 'block', width: d.W * k + 'px', height: d.H * k + 'px' }} />
    </div>
  );
}

function Desenho({ d, escolhe, estilo }) {
  const { x0, x1 } = d;
  const meio = (x0 + x1) / 2;
  return (
    <svg viewBox={`0 0 ${d.W} ${d.H}`} role={escolhe ? 'group' : 'img'} aria-label={d.alt} style={{ ...estilo, background: '#ffffff' }}>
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
      {d.na ? (() => {
        // evita que "NA ..." cubra o nome de uma camada na mesma altura
        const colideNa = d.cam.some((c) => c.nivel >= 1 && Math.abs(c.ty + 20 - (d.na.y - 6)) < 26);
        const yNa = colideNa && d.na.y + 24 < d.yf ? d.na.y + 22 : d.na.y - 6;
        return (
          <g pointerEvents="none">
            <path d={`M${x0 - 14} ${d.na.y}H${x1}`} stroke="#1f6fb8" strokeWidth="3.5" strokeDasharray="12 7" />
            <path d={`M${x1 - 50} ${d.na.y - 18}h26l-13 16z`} fill="#1f6fb8" stroke="#ffffff" strokeWidth="2" />
            <path d={`M${x1 - 58} ${d.na.y + 6}h42M${x1 - 51} ${d.na.y + 12}h28M${x1 - 44} ${d.na.y + 18}h14`} stroke="#1f6fb8" strokeWidth="3" strokeLinecap="round" />
            <text x={x1 - 60} y={yNa} textAnchor="end" fontFamily={FONTE} fontSize="17" fontWeight="700" fill="#14588f" style={Halo}>
              NA {d.na.n}
            </text>
          </g>
        );
      })() : null}
      {/* nível piezométrico: linha no quadro e tubo do piezômetro do lado de fora, entrando na camada confinada */}
      {d.piez.map((p, i) => {
        // tubo em pé ao lado do quadro: sai acima do terreno e desce até o meio da camada confinada;
        // o trecho dentro da camada é o filtro (paredes tracejadas) e a água sobe nele até o NP
        const tx = x1 + 20 + i * 34,
          topo = Math.min(d.y0 - 10, p.y - 18),
          fundo = Math.max(p.ya + 16, Math.min(p.yb - 8, (p.ya + p.yb) / 2)),
          agua = Math.min(p.y, fundo);
        return (
          <g key={'pt' + i} pointerEvents="none">
            <path d={`M${x0 - 14} ${p.y}H${tx}`} stroke="#6d43b8" strokeWidth="3.5" strokeDasharray="3 7" strokeLinecap="round" />
            <path d={`M${tx - 9} ${p.ya}H${tx + 9}M${tx - 9} ${p.yb}H${tx + 9}`} stroke={T} strokeWidth="1.5" strokeOpacity=".45" />
            <rect x={tx - 5} y={agua} width="10" height={fundo - agua} fill="#9fc6ee" />
            <path d={`M${tx - 6} ${topo}V${p.ya}M${tx + 6} ${topo}V${p.ya}`} fill="none" stroke="#4b2a8a" strokeWidth="2.5" />
            <path d={`M${tx - 6} ${p.ya}V${fundo}M${tx + 6} ${p.ya}V${fundo}`} fill="none" stroke="#4b2a8a" strokeWidth="2.5" strokeDasharray="4 3" />
            <path d={`M${tx - 7.5} ${fundo}H${tx + 7.5}`} stroke="#4b2a8a" strokeWidth="3" strokeLinecap="round" />
            <path d={`M${tx - 9} ${p.y - 12}h18l-9 11z`} fill="#6d43b8" stroke="#ffffff" strokeWidth="1.5" />
          </g>
        );
      })}
      {/* textos das camadas, por cima da franja capilar */}
      {d.cam.map((c) => {
        // dados à esquerda (γ) e à direita (h, K0); no quadro estreito, todos numa coluna
        const esq = [c.gn ? 'gn' : null, 'gs'].filter(Boolean),
          dir = ['h', c.k0 ? 'k0' : null].filter(Boolean),
          linhas = d.estreito
            ? [...esq, ...dir].map((k, n) => ({ k, x: x0 + 12, y: c.ty + 46 + 22 * n, fim: false }))
            : [...esq.map((k, n) => ({ k, x: x0 + 12, y: c.ty + 46 + 22 * n, fim: false })), ...dir.map((k, n) => ({ k, x: x1 - 12, y: c.ty + 46 + 22 * n, fim: true }))];
        const valor = (k) =>
          k === 'gn' ? (
            <>
              <Sub s="γ" t="nat" /> = {c.gn} kN/m³
            </>
          ) : k === 'gs' ? (
            <>
              <Sub s="γ" t="sat" /> = {c.gs} kN/m³
            </>
          ) : k === 'h' ? (
            <>
              <tspan fontStyle="italic">h</tspan> = {c.h} m
            </>
          ) : (
            <>
              <tspan fontStyle="italic">K</tspan>
              <tspan dy="4" fontSize="11">
                0
              </tspan>
              <tspan dy="-4"> = {c.k0}</tspan>
            </>
          );
        return (
          <g key={'t' + c.i} pointerEvents="none">
            {c.nivel >= 1 ? (
              <text
                x={c.aperto ? x0 + 10 : meio}
                y={c.ty + 20}
                textAnchor={c.aperto ? 'start' : 'middle'}
                fontFamily={FONTE}
                fontSize="18"
                fontWeight="700"
                fill={T}
                style={Halo}
              >
                {c.nome}
                {c.imp && !/imperme/i.test(c.nome) ? ' (impermeável)' : ''}
              </text>
            ) : null}
            {c.nivel === 2
              ? linhas.map((l) => (
                  <text key={l.k} x={l.x} y={l.y} textAnchor={l.fim ? 'end' : 'start'} fontFamily={FONTE} fontSize="15" fill={T} style={Halo}>
                    {valor(l.k)}
                  </text>
                ))
              : null}
          </g>
        );
      })}
      {d.piez.map((p, i) => {
        // o rótulo fica acima da linha, a não ser que o NA esteja logo acima dela
        const dNa = d.na ? p.y - d.na.y : 999,
          baixo = dNa > 0 && dNa < 32,
          sub = !baixo && !(dNa < 0 && dNa > -48);
        return (
          <g key={'pz' + i} pointerEvents="none">
            <text x={x1 - 6} y={baixo ? p.y + 20 : p.y - 8} textAnchor="end" fontFamily={FONTE} fontSize="17" fontWeight="700" fill="#4b2a8a" style={Halo}>
              NP {p.n}
            </text>
            {sub ? (
              <text x={x1 - 6} y={p.y + 20} textAnchor="end" fontFamily={FONTE} fontSize="14" fontWeight="600" fill="#4b2a8a" style={Halo}>
                água da {p.nome}
              </text>
            ) : null}
          </g>
        );
      })}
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
