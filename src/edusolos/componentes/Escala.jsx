import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { ROTAS } from '../rotas.js';

// Tamanho de referência das telas e o quanto elas podem encolher.
// Em notebook a 125% (cerca de 1536 x 690 de área útil) a escala fica perto do piso.
const LARGURA_BASE = 1280;
const ALTURA_BASE = 820;
const PISO = 0.85;
const SO_CELULAR = 1000; // abaixo disso o layout já é de celular/tablet: não encolhe
// Ensaiar tem autoajuste próprio e o Aprender é uma cena de tela cheia.
const SEM_ESCALA = [ROTAS.ensaiar, ROTAS.aprender];

export function escalaPara(largura, altura, caminho) {
  if (largura < SO_CELULAR || SEM_ESCALA.includes(caminho)) return 1;
  const z = Math.min(largura / LARGURA_BASE, altura / ALTURA_BASE, 1);
  return Math.round(Math.max(PISO, z) * 100) / 100;
}

/**
 * Encolhe a tela inteira para caber na janela (CSS zoom), sem mexer no que é celular.
 * Dentro dela, use var(--vh100) no lugar de 100vh: o zoom também escalaria o vh.
 */
export function Escala({ children }) {
  const { pathname } = useLocation();
  const medir = () => escalaPara(window.innerWidth, window.innerHeight, pathname);
  const [z, setZ] = useState(medir);
  useEffect(() => {
    const atualiza = () => setZ(medir());
    atualiza();
    window.addEventListener('resize', atualiza);
    return () => window.removeEventListener('resize', atualiza);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);
  const estilo = z === 1 ? { '--vh100': '100vh' } : { zoom: z, '--vh100': window.innerHeight / z + 'px' };
  return (
    <div className="escala" style={estilo}>
      {children}
    </div>
  );
}
