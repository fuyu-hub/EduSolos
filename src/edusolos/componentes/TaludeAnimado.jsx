import { useEffect, useRef, useState } from 'react';
import { fTalude } from '../logica/inicio.js';

const sem = () => typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

/**
 * Talude que desliza de verdade: o ângulo e o giro da massa são suavizados quadro a quadro,
 * então arrastar o controle move o desenho de forma contínua (sem trocar de imagem em FS = 1).
 * A massa gira como um bloco em torno do centro da superfície de ruptura.
 */
export function TaludeAnimado({ angulo }) {
  const [v, setV] = useState(() => ({ b: angulo, th: fTalude(angulo).th }));
  const alvo = useRef(angulo);
  const atual = useRef(v);
  const raf = useRef(0);

  useEffect(() => {
    alvo.current = angulo;
    const quadro = () => {
      const { b, th } = atual.current;
      const thAlvo = fTalude(alvo.current).th;
      const nb = Math.abs(alvo.current - b) < 0.02 ? alvo.current : b + (alvo.current - b) * 0.4;
      const nth = Math.abs(thAlvo - th) < 0.02 ? thAlvo : th + (thAlvo - th) * 0.18;
      atual.current = { b: nb, th: nth };
      setV(atual.current);
      raf.current = nb === alvo.current && nth === thAlvo ? 0 : requestAnimationFrame(quadro);
    };
    cancelAnimationFrame(raf.current);
    if (sem()) {
      atual.current = { b: angulo, th: fTalude(angulo).th };
      setV(atual.current);
    } else {
      raf.current = requestAnimationFrame(quadro);
    }
    return () => cancelAnimationFrame(raf.current);
  }, [angulo]);

  const g = fTalude(v.b);
  const t = fTalude(angulo); // textos e valores seguem o controle, não o desenho em transição
  return (
    <svg
      viewBox="0 0 620 420"
      role="img"
      aria-label="Talude com uma superfície de ruptura curva e a massa de solo que escorrega por ela"
      style={{ display: 'block', width: '100%', height: 'auto' }}
    >
      <defs>
        <clipPath id="massaT">
          <path d={g.massa} />
        </clipPath>
      </defs>
      <path d={g.solo} fill="#d9a35f" />
      <path d={g.grama} fill="none" stroke="#4f9a3a" strokeWidth="7" strokeLinejoin="round" />
      <path d={g.fend} fill="#6b3f22" opacity={g.opF} />
      <path d={g.orig} fill="none" stroke="#14213d" strokeWidth="3" strokeDasharray="8 7" opacity={g.opO} />
      <g transform={`rotate(${g.th === 0 ? 0 : v.th.toFixed(3)} ${g.cx.toFixed(1)} ${g.cy.toFixed(1)})`}>
        <path d={g.massa} fill="#e9b872" />
        <path d={g.camadas} clipPath="url(#massaT)" fill="none" stroke="#d39a5c" strokeWidth="5" strokeLinecap="round" />
        <path d={g.gramaM} fill="none" stroke="#4f9a3a" strokeWidth="7" strokeLinejoin="round" />
      </g>
      <path d={g.arcoR} fill="none" stroke="#b23410" strokeWidth="4" strokeDasharray="12 8" strokeLinecap="round" opacity={g.opA} />
      <path d={g.arco} fill="none" stroke="#14213d" strokeWidth="3" />
      <text x={g.xA} y="350" fontSize="20" fontFamily="Outfit, Segoe UI, sans-serif" fontWeight="700" fill="#14213d">
        {t.bTxt}
      </text>
      <rect x="22" y="22" width="150" height="54" rx="14" fill="#ffffff" />
      <text x="38" y="58" fontSize="26" fontFamily="Outfit, Segoe UI, sans-serif" fontWeight="700" fill={t.corFS}>
        {t.fsTxt}
      </text>
    </svg>
  );
}
