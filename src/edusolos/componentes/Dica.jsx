import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { acharDica } from '../logica/dicas.js';

const abertas = new Set();
const fechaOutras = (atual) => {
  abertas.forEach((fn) => {
    if (fn !== atual) fn(false);
  });
};

/** Explicação curta de um campo, com a norma que o define. Abre ao passar o mouse, tocar ou focar com o teclado, sem sair da tela. */
export function Dica({ t, norma, nome }) {
  const a = t ? { t, norma } : acharDica(nome);
  const [aberta, setAberta] = useState(false);
  const [pos, setPos] = useState(null);
  const raiz = useRef(null);
  const btn = useRef(null);
  const tip = useRef(null);
  const porHover = useRef(false);

  useEffect(() => {
    abertas.add(setAberta);
    return () => abertas.delete(setAberta);
  }, []);

  useEffect(() => {
    if (!aberta) return undefined;
    const fora = (e) => {
      if (raiz.current && !raiz.current.contains(e.target)) setAberta(false);
    };
    const esc = (e) => {
      if (e.key === 'Escape') setAberta(false);
    };
    const rola = () => setAberta(false);
    document.addEventListener('pointerdown', fora);
    document.addEventListener('keydown', esc);
    window.addEventListener('scroll', rola, true);
    return () => {
      document.removeEventListener('pointerdown', fora);
      document.removeEventListener('keydown', esc);
      window.removeEventListener('scroll', rola, true);
    };
  }, [aberta]);

  useLayoutEffect(() => {
    if (!aberta || !btn.current || !tip.current) return;
    const r = btn.current.getBoundingClientRect();
    const tr = tip.current.getBoundingClientRect();
    const margem = 8;
    const vw = document.documentElement.clientWidth || window.innerWidth;
    let left = r.left + r.width / 2 - tr.width / 2;
    left = Math.max(margem, Math.min(vw - tr.width - margem, left));
    let top = r.top - tr.height - 8;
    if (top < margem) top = r.bottom + 8;
    setPos({ left: Math.round(left), top: Math.round(top) });
  }, [aberta]);

  if (!a) return null;

  const abre = (viaHover = false) => {
    fechaOutras(setAberta);
    porHover.current = viaHover;
    setAberta(true);
  };

  return (
    <span
      ref={raiz}
      className={'dica' + (aberta ? ' dica-aberta' : '')}
      onMouseEnter={() => {
        if (window.matchMedia('(hover: hover)').matches && !aberta) abre(true);
      }}
      onMouseLeave={() => {
        if (window.matchMedia('(hover: hover)').matches && porHover.current) {
          porHover.current = false;
          setAberta(false);
        }
      }}
    >
      <button
        ref={btn}
        type="button"
        aria-label={'O que é ' + (nome || 'este campo')}
        aria-expanded={aberta}
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          if (aberta && !porHover.current) setAberta(false);
          else abre(false);
        }}
        onFocus={(e) => {
          if (e.currentTarget.matches(':focus-visible')) abre(false);
        }}
        onBlur={(e) => {
          if (!raiz.current?.contains(e.relatedTarget)) {
            porHover.current = false;
            setAberta(false);
          }
        }}
      >
        ?
      </button>
      <span
        ref={tip}
        className="dica-t"
        role="tooltip"
        style={pos ? { left: pos.left + 'px', top: pos.top + 'px' } : { left: '-9999px', top: '0px' }}
      >
        {a.t}
        {a.norma ? <span className="dica-n">{a.norma}</span> : null}
      </span>
    </span>
  );
}
