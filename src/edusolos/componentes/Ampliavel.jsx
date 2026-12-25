import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useCasca } from './ContextoCasca.jsx';

const MAX = 6;
const PASSO = 1.5;
const entre = (v) => Math.min(MAX, Math.max(1, v));

const Icone = ({ d }) => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={d} />
  </svg>
);

/**
 * Janela em tela cheia. 100 % é a figura inteira na tela.
 * Zoom: pinça, toque ou clique duplo, Ctrl + roda, botões e teclas + − 0. Mover: arrastar, rolar ou setas.
 * escala: gráfico em HTML, que cresce com os textos (CSS zoom); os desenhos crescem pela largura.
 */
function Janela({ titulo, prop, escala, fecha, children }) {
  const { escuro } = useCasca();
  const janela = useRef(null);
  const area = useRef(null);
  const fig = useRef(null);
  const zoom = useRef(1);
  const ancora = useRef(null);
  const [z, setZ] = useState(1);
  const [base, setBase] = useState(0);

  // antes de medir a área, e fechada antes de sair da página, para o foco voltar ao botão
  useLayoutEffect(() => {
    const d = janela.current;
    d.showModal();
    return () => d.close();
  }, []);

  // largura com que a figura inteira cabe na área
  useLayoutEffect(() => {
    const el = area.current;
    const [a, b] = prop.split('/').map(Number);
    const mede = () => setBase(escala ? Math.min(el.clientWidth - 24, 900) : Math.min(el.clientWidth, (el.clientHeight * a) / b));
    mede();
    const obs = new ResizeObserver(mede);
    obs.observe(el);
    return () => obs.disconnect();
  }, [prop, escala]);

  /** Muda o zoom sem tirar do lugar o ponto (x, y) da tela; sem ponto, vale o centro da área. */
  const vai = useCallback((novo, x, y) => {
    const alvo = entre(novo);
    if (alvo === zoom.current) return;
    const r = area.current.getBoundingClientRect();
    const f = fig.current.getBoundingClientRect();
    const cx = x ?? r.left + r.width / 2;
    const cy = y ?? r.top + r.height / 2;
    // dois movimentos antes de o desenho atualizar: vale a âncora do primeiro
    ancora.current ??= { cx, cy, fx: (cx - f.left) / f.width, fy: (cy - f.top) / f.height };
    zoom.current = alvo;
    setZ(alvo);
  }, []);

  useLayoutEffect(() => {
    const a = ancora.current;
    if (!a) return;
    ancora.current = null;
    const f = fig.current.getBoundingClientRect();
    area.current.scrollLeft += f.left + a.fx * f.width - a.cx;
    area.current.scrollTop += f.top + a.fy * f.height - a.cy;
  }, [z]);

  // pinça e Ctrl + roda precisam cancelar o zoom do navegador, o que os eventos do React não deixam
  useEffect(() => {
    const el = area.current;
    let pinca = null;
    const mede = ([a, b]) => ({ d: Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY), x: (a.clientX + b.clientX) / 2, y: (a.clientY + b.clientY) / 2 });
    const comeca = (e) => {
      pinca = e.touches.length === 2 ? { d: mede(e.touches).d, z: zoom.current } : null;
    };
    const move = (e) => {
      if (!pinca || e.touches.length !== 2) return;
      e.preventDefault();
      const m = mede(e.touches);
      vai((pinca.z * m.d) / pinca.d, m.x, m.y);
    };
    const roda = (e) => {
      if (!e.ctrlKey) return;
      e.preventDefault();
      vai(zoom.current * Math.exp(-e.deltaY / 200), e.clientX, e.clientY);
    };
    el.addEventListener('touchstart', comeca, { passive: true });
    el.addEventListener('touchend', comeca, { passive: true });
    el.addEventListener('touchmove', move, { passive: false });
    el.addEventListener('wheel', roda, { passive: false });
    return () => {
      el.removeEventListener('touchstart', comeca);
      el.removeEventListener('touchend', comeca);
      el.removeEventListener('touchmove', move);
      el.removeEventListener('wheel', roda);
    };
  }, [vai]);

  // arrastar com o mouse; no toque, a rolagem do navegador já faz isso
  const arrasta = (e) => {
    if (e.pointerType !== 'mouse' || e.button !== 0 || e.target.closest('button')) return;
    const el = area.current;
    const ini = { x: e.clientX + el.scrollLeft, y: e.clientY + el.scrollTop };
    const move = (m) => {
      el.scrollLeft = ini.x - m.clientX;
      el.scrollTop = ini.y - m.clientY;
    };
    const solta = () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', solta);
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', solta);
    e.preventDefault();
    el.focus();
  };

  const tecla = (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key === '+' || e.key === '=') vai(zoom.current * PASSO);
    else if (e.key === '-') vai(zoom.current / PASSO);
    else if (e.key === '0') vai(1);
  };

  const pct = Math.round(z * 100) + ' %';
  return createPortal(
    <dialog ref={janela} className="edusolos-app amp" aria-label={'Figura ampliada: ' + titulo} onClose={() => !janela.current?.open && fecha()} onKeyDown={tecla}>
      <div className={'es amp-cx' + (escuro ? ' esc' : '')}>
        <div className="amp-topo">
          <strong>{titulo}</strong>
          <button type="button" className="amp-b" aria-label="Fechar" onClick={fecha}>
            <Icone d="M6 6l12 12M18 6L6 18" />
          </button>
        </div>
        <div
          ref={area}
          className="amp-area"
          tabIndex={0}
          role="group"
          aria-label="Figura. Use as setas para mover."
          onPointerDown={arrasta}
          onDoubleClick={(e) => {
            if (!e.target.closest('button')) vai(zoom.current > 1.05 ? 1 : 2.5, e.clientX, e.clientY);
          }}
        >
          <div ref={fig} className="topico amp-fig" style={escala ? { width: base, zoom: z } : { width: base * z }}>
            {base ? children : null}
          </div>
        </div>
        <div className="amp-pe">
          <p className="amp-dica">Afaste os dedos ou toque duas vezes para aproximar.</p>
          <button type="button" className="amp-b" aria-label="Afastar" disabled={z <= 1} onClick={() => vai(z / PASSO)}>
            <Icone d="M5 12h14" />
          </button>
          <button type="button" className="amp-b amp-pct" aria-label={`Zoom em ${pct}. Mostrar a figura inteira`} onClick={() => vai(1)}>
            {pct}
          </button>
          <button type="button" className="amp-b" aria-label="Aproximar" disabled={z >= MAX} onClick={() => vai(z * PASSO)}>
            <Icone d="M12 5v14M5 12h14" />
          </button>
        </div>
      </div>
    </dialog>,
    document.body,
  );
}

/**
 * Figura que abre em tela cheia ao toque, com um botão para quem usa teclado ou leitor de tela.
 * ampliada: o que a janela mostra, quando não é o mesmo da página (foto sem corte).
 */
export function Ampliavel({ titulo, prop, escala = false, ampliada, children }) {
  const [aberta, setAberta] = useState(false);
  const fecha = useCallback(() => setAberta(false), []);
  return (
    <div className="tp-amp">
      <div
        className="tp-amp-fig"
        onClick={(e) => {
          if (!e.target.closest('button, a')) setAberta(true);
        }}
      >
        {children}
      </div>
      <button type="button" className="tp-amp-b" aria-label={'Ampliar: ' + titulo} onClick={() => setAberta(true)}>
        <Icone d="M14 4h6v6M10 20H4v-6M20 4l-7 7M4 20l7-7" />
        Ampliar
      </button>
      {aberta ? (
        <Janela titulo={titulo} prop={prop} escala={escala} fecha={fecha}>
          {ampliada ?? children}
        </Janela>
      ) : null}
    </div>
  );
}
