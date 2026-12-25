import { useId, useMemo } from 'react';
import { GRAFICOS } from '../logica/aprenderGraficos.js';
import { BR, GR } from '../logica/indicesLimites.js';
import { SERIES } from '../logica/tensoes.js';
import { CartaPlasticidade } from './CartaPlasticidade.jsx';
import { CurvaGranulometrica } from './CurvaGranulometrica.jsx';
import { PerfilSolo } from './PerfilSolo.jsx';

const traco = { vectorEffect: 'non-scaling-stroke', fill: 'none', strokeLinecap: 'round', strokeLinejoin: 'round' };
const COR = Object.fromEntries(SERIES.map(([k, , c]) => [k, c]));
const NOME = Object.fromEntries(SERIES.map(([k, n]) => [k, n]));

/**
 * Quadro de eixos no mesmo desenho dos gráficos do Calcular: traçados em SVG esticado e textos em HTML,
 * que não deformam. topo: eixo x em cima, com a profundidade crescendo para baixo.
 */
function Quadro({ g, rx, ry, topo = false, solo = false, cargas, alt, children, textos }) {
  return (
    <div className={'ga-q' + (topo ? ' ga-topo' : '') + (cargas ? ' ga-carga' : '')} role="img" aria-label={alt}>
      <p className="ga-ry">{ry}</p>
      <div className={'ga-plano' + (solo ? ' ga-solo' : '')}>
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          <path d={g.grade} stroke="var(--gd)" strokeWidth="1" {...traco} />
          {children}
          <path d={topo || cargas ? 'M0 100V0H100' : 'M0 0V100H100'} stroke="var(--tx)" strokeWidth="2" {...traco} />
        </svg>
        {g.tx.map((t) => (
          <span key={'x' + t.p} className="ga-tx" style={{ left: t.p }}>
            {t.n}
          </span>
        ))}
        {g.ty.map((t) => (
          <span key={'y' + t.p} className="ga-ty" style={{ top: t.p }}>
            {t.n}
          </span>
        ))}
        {cargas?.map((c) => (
          <span key={c.l} className="ga-c" style={{ left: c.l, width: c.w }}>
            <svg viewBox="0 0 60 26" aria-hidden="true">
              <path d="M8 1V23M3 17L8 23L13 17M30 1V23M25 17L30 23L35 17M52 1V23M47 17L52 23L57 17" stroke="currentColor" strokeWidth="2.6" fill="none" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </span>
        ))}
        {textos}
      </div>
      <p className="ga-rx">{rx}</p>
    </div>
  );
}

const Legenda = ({ itens }) => (
  <ul className="ga-leg">
    {itens.map(([nome, cor, tipo]) => (
      <li key={nome}>
        <span aria-hidden="true" className={'ga-m-' + tipo} style={{ color: cor }} />
        {nome}
      </li>
    ))}
  </ul>
);

function Proctor({ g }) {
  return (
    <>
      <Quadro
        g={g}
        alt={g.alt}
        ry="Peso específico seco, γd (kN/m³)"
        rx="Umidade, w (%)"
        textos={
          <>
            {g.outras.map((c) => (
              <span key={c.nome} className="ga-rot" style={{ left: c.ox + '%', top: c.oy + '%', transform: 'translate(-50%, -130%)' }}>
                {c.nome.replace('energia ', '')}
              </span>
            ))}
            {g.sel.pts.map((p) => (
              <span key={p.x} className="ga-pt" style={{ left: p.x, top: p.y }} />
            ))}
            <span className="ga-pt ga-ot" style={{ left: g.sel.ox + '%', top: g.sel.oy + '%' }} />
            <span className="ga-etq" style={{ left: g.sel.ox + '%', top: g.sel.oy + '%', transform: `translate(${g.sel.ox > 55 ? '-85%' : '-15%'}, -150%)` }}>
              {g.otimo}
            </span>
          </>
        }
      >
        <path d={g.sat} stroke="var(--tx2)" strokeWidth="2" strokeDasharray="7 6" {...traco} />
        {g.outras.map((c) => (
          <path key={c.nome} d={c.d} stroke="var(--bd)" strokeWidth="2" {...traco} />
        ))}
        <path d={g.otimos} stroke="var(--er)" strokeWidth="2" strokeDasharray="2 6" {...traco} />
        <path d={`M${g.sel.ox} 100V${g.sel.oy}H0`} stroke="var(--er)" strokeWidth="1.6" strokeDasharray="6 5" {...traco} />
        <path d={g.sel.d} stroke="var(--rt)" strokeWidth="3" {...traco} />
      </Quadro>
      <Legenda
        itens={[
          ['Pontos do ensaio', 'var(--rt)', 'ponto'],
          ['Ponto ótimo', 'var(--er)', 'ponto'],
          ['Saturação de 100 %', 'var(--tx2)', 'trac'],
          ...(g.otimos ? [['Outras energias', 'var(--bd)', 'linha'], ['Linha dos ótimos', 'var(--er)', 'pont']] : []),
        ]}
      />
    </>
  );
}

function Fases({ g }) {
  const id = useId();
  const y = (f) => 12 + 238 * f;
  // centro de cada parte, com distância mínima para os rótulos não se encostarem
  const V = g.fases.reduce((s, f) => s + f.v, 0);
  const centros = g.fases.map((f, i) => y((g.fases.slice(0, i).reduce((s, q) => s + q.v, 0) + f.v / 2) / V));
  for (let i = centros.length - 2; i >= 0; i--) centros[i] = Math.min(centros[i], centros[i + 1] - 48);
  // no celular o pote é pequeno: rótulos mais espaçados, a partir do topo
  const estreito = [...centros];
  estreito.forEach((c, i) => (estreito[i] = Math.max(c, i ? estreito[i - 1] + 82 : 36)));
  const pct = (c) => (c / 262) * 100 + '%';
  const lado = (campo, un, classe) => (
    <div className={classe}>
      {g.fases.map((f, i) => (
        <span key={f.n} style={{ '--y': pct(centros[i]), '--ym': pct(estreito[i]) }}>
          {f.n}
          <strong>
            {Math.round(f[campo])} {un}
          </strong>
        </span>
      ))}
    </div>
  );
  return (
    <>
      <div className="ga-fases" role="img" aria-label={g.alt}>
        <p>Volume</p>
        <p />
        <p>Massa</p>
        {lado('v', 'cm³', 'ga-fv')}
        <svg viewBox="0 0 240 262" aria-hidden="true">
          <defs>
            <clipPath id={id + 'p'}>
              <path d="M12 12H228V226Q228 250 204 250H36Q12 250 12 226Z" />
            </clipPath>
            <clipPath id={id + 's'}>
              <rect y={y(g.topoS)} width="240" height="262" />
            </clipPath>
          </defs>
          <g clipPath={`url(#${id}p)`}>
            <rect width="240" height="262" fill="#fff6df" />
            <rect y={y(g.topoA)} width="240" height="262" fill="#3b9be0" />
            <rect y={y(g.topoA)} width="240" height="5" fill="#7cc4f2" />
            <g clipPath={`url(#${id}s)`}>
              <rect width="240" height="262" fill="#8f4526" />
              <path d={GR} fill="#c8643a" />
              <path d={BR} fill="#e08a5e" />
            </g>
          </g>
          <path d="M9 6V226Q9 253 36 253H204Q231 253 231 226V6" fill="none" stroke="#14213d" strokeWidth="6" strokeLinecap="round" />
        </svg>
        {lado('m', 'g', 'ga-fm')}
      </div>
      <dl className="ga-ind">
        {g.indices.map(([n, v]) => (
          <div key={n}>
            <dt>{n}</dt>
            <dd>{v}</dd>
          </div>
        ))}
      </dl>
    </>
  );
}

function Tensoes({ g }) {
  const varias = g.paineis.length > 1;
  const series = g.paineis[0].ver;
  return (
    <>
      <div className={'ga-ten' + (varias ? ' ga-varias' : '')}>
        <div className="ga-perfil">
          <p className="ga-tit">Perfil do solo</p>
          <PerfilSolo d={g.perfil} />
        </div>
        {g.paineis.map((p) => (
          <div key={p.titulo}>
            <p className="ga-tit">{p.titulo}</p>
            <Quadro
              g={p}
              topo
              alt={p.alt}
              ry="Profundidade (m)"
              rx="Tensão (kPa)"
              textos={
                <>
                  {p.aguas.map((a) => (
                    <span key={a.y} className="ga-na" style={{ top: a.y }}>
                      NA
                    </span>
                  ))}
                  {p.rot.map((r) => (
                    <span key={r.y} className="ga-rot" style={{ left: r.x, top: r.y, transform: `translate(${r.esq ? 'calc(-100% - 8px)' : '8px'}, -100%)` }}>
                      {r.n}
                    </span>
                  ))}
                </>
              }
            >
              <path d={p.zero} stroke="var(--tx2)" strokeWidth="1.5" {...traco} />
              {p.lin.map((l) => (
                <path key={l.c} d={l.d} stroke={l.c} strokeWidth="3" strokeDasharray={l.c === COR.u && !varias ? '8 6' : undefined} {...traco} />
              ))}
            </Quadro>
          </div>
        ))}
      </div>
      {series.length > 1 ? <Legenda itens={series.map((k) => [NOME[k], COR[k], k === 'u' ? 'trac' : 'linha'])} /> : null}
    </>
  );
}

function Bulbo({ g }) {
  return (
    <div style={{ color: g.cor }}>
      <Quadro
        g={g}
        solo
        cargas={g.cargas}
        alt={g.alt}
        ry="Profundidade, em larguras B"
        rx="Distância do centro, em larguras B"
        textos={g.iso.map((i) => (
          <span key={i.n} className="ga-rot" style={{ left: i.x, top: i.y, transform: 'translate(-50%, -50%)' }}>
            {i.n}
          </span>
        ))}
      >
        {g.iso.map((i) => (
          <path key={i.n} d={i.d} stroke={g.cor} strokeWidth="1.8" {...traco} fill={g.cor} fillOpacity=".15" />
        ))}
      </Quadro>
    </div>
  );
}

function Faixa({ g }) {
  return (
    <div style={{ color: '#1f9e6e' }}>
      <Quadro
        g={g}
        solo
        cargas={g.cargas}
        alt={g.alt}
        ry="Profundidade (m)"
        rx="Distância do centro (m)"
        textos={g.niveis.map((n) => (
          <span key={n.n} className="ga-rot" style={{ left: n.x, top: n.y, transform: 'translate(-50%, -50%)' }}>
            {n.n}
          </span>
        ))}
      >
        {g.niveis.map((n) => (
          <g key={n.n}>
            <path d={n.d} stroke="#1f9e6e" strokeWidth="2" {...traco} fill="#1f9e6e" fillOpacity=".28" />
            <path d={n.base} stroke="var(--tx)" strokeWidth="1.4" {...traco} />
          </g>
        ))}
        <path d={g.tronco} stroke="var(--tx)" strokeWidth="2" strokeDasharray="7 6" {...traco} />
      </Quadro>
    </div>
  );
}

function Edometro({ g }) {
  return (
    <>
      <Quadro
        g={g}
        alt={g.alt}
        ry="Índice de vazios, e"
        rx="Tensão efetiva vertical, σ′v (kPa, escala log)"
        textos={
          <>
            <span className="ga-pt ga-ot" style={{ left: g.A.x, top: g.A.y }} />
            {g.rot.map((r) => (
              <span key={r.n} className={'ga-rot' + (r.vm ? ' ga-vm' : '')} style={{ left: r.x, top: r.y, transform: 'translate(-50%, -50%)' }}>
                {r.n}
              </span>
            ))}
          </>
        }
      >
        <path d={g.casag} stroke="var(--tx2)" strokeWidth="1.8" strokeDasharray="6 5" {...traco} />
        <path d={g.vert} stroke="var(--er)" strokeWidth="2" strokeDasharray="7 6" {...traco} />
        <path d={g.volta} stroke="#1f9e6e" strokeWidth="3" {...traco} />
        <path d={g.ida} stroke="var(--rt)" strokeWidth="3" {...traco} />
      </Quadro>
      <Legenda
        itens={[
          ['Carregamento', 'var(--rt)', 'linha'],
          ['Descarregamento', '#1f9e6e', 'linha'],
          ['Construção de Casagrande', 'var(--tx2)', 'trac'],
          ['Ponto de maior curvatura', 'var(--er)', 'ponto'],
        ]}
      />
    </>
  );
}

const DESENHO = {
  curva: ({ g }) => <CurvaGranulometrica curva={g.curva} D={g.D} temCurva />,
  carta: ({ g }) => <CartaPlasticidade ll={g.ll} ip={g.ip} sobe={g.ip < 10 ? 34 : 0} />,
  proctor: Proctor,
  fases: Fases,
  tensoes: Tensoes,
  bulbo: Bulbo,
  faixa: Faixa,
  edometro: Edometro,
};

/** Gráfico de um tópico do Aprender, sempre no tema claro como os do Calcular. id: código do espaço. */
export function GraficoAprender({ id }) {
  const g = useMemo(() => GRAFICOS[id](), [id]);
  const Desenho = DESENHO[g.tipo];
  return (
    <div className="ga gf-claro" data-espaco={id}>
      <Desenho g={g} />
    </div>
  );
}
