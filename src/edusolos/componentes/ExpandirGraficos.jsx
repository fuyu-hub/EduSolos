import { useEffect, useState } from 'react';
import { baixarCartao } from './baixarFigura.js';
import '../estilo/sobreposicoes.css';

const SVG_AMPLIA =
  '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 4h6v6M10 20H4v-6M20 4l-7 7M4 20l7-7"/></svg>';
const SVG_REDUZ =
  '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 10h-6V4M4 14h6v6M14 10l7-7M10 14l-7 7"/></svg>';

/**
 * Dá a todo cartão de gráfico (.gc) um botão para ampliar e, se faltar, um para baixar.
 * O cartão ampliado é o mesmo desenho (mesmo estado e mesmos toques), só maior e sobre a tela.
 */
export function ExpandirGraficos() {
  const [aberto, setAberto] = useState(null);

  useEffect(() => {
    let quadro = 0;
    const equipa = () => {
      quadro = 0;
      // O cartão pode ter sido equipado antes de a tela desenhar o próprio "Baixar gráfico"
      // (por exemplo, a carta só ganha o botão quando há ponto). Aí o botão extra sai.
      document.querySelectorAll('.edusolos-app .gc.gc-solto').forEach((card) => {
        const proprio = [...card.querySelectorAll('button')].find((b) => !b.classList.contains('gc-exp') && /^Baixar/.test(b.textContent.trim()));
        const grupo = card.querySelector('.gc-grupo');
        if (!proprio || !grupo) return;
        const amplia = grupo.querySelector('[data-acao="ampliar"]');
        if (amplia) proprio.parentNode.insertBefore(amplia, proprio);
        grupo.remove();
        card.classList.remove('gc-solto');
      });
      document.querySelectorAll('.edusolos-app .gc:not([data-exp]), .edusolos-app .gc-ext:not([data-exp])').forEach((card) => {
        card.dataset.exp = '1';
        const baixar = [...card.querySelectorAll('button')].find((b) => !b.classList.contains('gc-exp') && /^Baixar/.test(b.textContent.trim()));
        const amplia = document.createElement('button');
        amplia.type = 'button';
        amplia.className = 'gc-exp';
        amplia.dataset.acao = 'ampliar';
        amplia.innerHTML = SVG_AMPLIA + '<span>Ampliar</span>';
        amplia.setAttribute('aria-label', 'Ampliar gráfico');
        amplia.addEventListener('click', () => setAberto((a) => (a === card ? null : card)));
        if (card.classList.contains('gc-ext')) amplia.remove();
        if (baixar && !card.classList.contains('gc-ext')) {
          baixar.parentNode.insertBefore(amplia, baixar);
          return;
        }
        card.classList.add('gc-solto');
        const baixa = document.createElement('button');
        baixa.type = 'button';
        baixa.className = 'gc-exp';
        baixa.textContent = 'Baixar gráfico';
        baixa.addEventListener('click', () => baixarCartao(card));
        const grupo = document.createElement('div');
        grupo.className = 'gc-grupo';
        if (card.classList.contains('gc-ext')) grupo.append(baixa);
        else grupo.append(amplia, baixa);
        // com uma linha de título própria, os botões entram nela, à direita do título;
        // nos demais cartões, ficam logo após o título (no celular vêm abaixo dele, no desktop no canto superior direito)
        const cab = card.querySelector(':scope > div > h2')?.parentNode;
        if (cab && card.classList.contains('gc-ext')) {
          grupo.classList.add('gc-grupo-cab');
          cab.append(grupo);
        } else {
          const topo = cab || card.querySelector(':scope > h2');
          if (topo) topo.after(grupo);
          else card.prepend(grupo);
        }
      });
    };
    const agenda = () => {
      if (!quadro) quadro = requestAnimationFrame(equipa);
    };
    equipa();
    const obs = new MutationObserver(agenda);
    obs.observe(document.body, { childList: true, subtree: true });
    return () => {
      obs.disconnect();
      if (quadro) cancelAnimationFrame(quadro);
    };
  }, []);

  useEffect(() => {
    if (!aberto) return undefined;
    aberto.classList.add('gc-amp');
    document.documentElement.classList.add('gc-amp-aberto');
    const btn = aberto.querySelector('[data-acao="ampliar"]');
    if (btn) {
      btn.innerHTML = SVG_REDUZ + '<span>Reduzir</span>';
      btn.setAttribute('aria-label', 'Reduzir gráfico');
    }
    const esc = (e) => {
      if (e.key === 'Escape') setAberto(null);
    };
    document.addEventListener('keydown', esc);
    const some = setInterval(() => {
      if (!document.contains(aberto)) setAberto(null);
    }, 400);
    return () => {
      clearInterval(some);
      document.removeEventListener('keydown', esc);
      aberto.classList.remove('gc-amp');
      document.documentElement.classList.remove('gc-amp-aberto');
      if (btn) {
        btn.innerHTML = SVG_AMPLIA + '<span>Ampliar</span>';
        btn.setAttribute('aria-label', 'Ampliar gráfico');
      }
    };
  }, [aberto]);

  return aberto ? <div className="gc-fundo" onMouseDown={() => setAberto(null)} aria-hidden="true" /> : null;
}
