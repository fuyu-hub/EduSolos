import { toPng } from 'html-to-image';
import { avisar } from '../logica/avisos.ts';

const hoje = () => {
  const d = new Date(),
    p = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
};

const nomeDe = (t) =>
  t
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

/** Variáveis de cor do tema. Fora da página, a imagem não as enxerga. */
function cores(el) {
  const raiz = el.closest('.es'),
    css = getComputedStyle(raiz),
    o = {};
  for (const folha of document.styleSheets) {
    let regras = [];
    try {
      regras = folha.cssRules;
    } catch {
      continue;
    }
    for (const r of regras)
      if (r.style && r.selectorText?.endsWith('.es')) for (const p of r.style) if (p.startsWith('--')) o[p] = css.getPropertyValue(p);
  }
  return o;
}

/**
 * onClick dos botões "Baixar gráfico", "Baixar perfil" e "Baixar corte".
 * Baixa em PNG o cartão onde o botão está, sem os botões. Um botão fora do cartão
 * (no fim da página) vale pelo primeiro cartão que tem um botão de mesmo texto.
 */
export async function baixarFigura(evento) {
  const botao = evento.currentTarget;
  const igual = [...botao.closest('main').querySelectorAll('section button')].find((b) => b.textContent === botao.textContent);
  const cartao = botao.closest('section') || igual?.closest('section');
  if (!cartao) return;
  return baixarCartao(cartao);
}

/** Baixa um cartão de gráfico em PNG, de cantos quadrados e sem os botões. */
export async function baixarCartao(cartao) {
  const tema = cores(cartao);
  for (const k in tema) cartao.style.setProperty(k, tema[k]);
  // fill="var(--x)" e stroke="var(--x)" no SVG não chegam à imagem: troca pela cor já resolvida e devolve depois
  const trocados = [];
  cartao.querySelectorAll('svg *').forEach((el) => {
    for (const at of ['fill', 'stroke', 'stop-color']) {
      const v = el.getAttribute(at);
      if (v && v.includes('var(')) {
        trocados.push([el, at, v]);
        el.setAttribute(at, getComputedStyle(el).getPropertyValue(at === 'stop-color' ? 'stop-color' : at));
      }
    }
  });
  let url;
  try {
    url = await toPng(cartao, {
      pixelRatio: 2,
      style: { margin: '0', animation: 'none', position: 'static', inset: 'auto', borderRadius: '0', boxShadow: 'none', ...(cartao.classList.contains('gc-amp') ? { width: cartao.offsetWidth + 'px', height: 'auto', maxHeight: 'none', overflow: 'visible' } : {}) },
      // os botões de dentro do desenho (camadas, pontos) ficam
      filter: (n) => (n.tagName !== 'BUTTON' || !!n.closest('.gx, [role="img"], [data-q]')) && !(n.classList && n.classList.contains('gc-exp')),
    });
  } catch {
    avisar('Não foi possível baixar o gráfico. Tente de novo.');
    return;
  } finally {
    for (const k in tema) cartao.style.removeProperty(k);
    for (const [el, at, v] of trocados) el.setAttribute(at, v);
  }
  const arquivo = `${nomeDe(cartao.querySelector('h2')?.textContent || 'grafico')}-${hoje()}.png`;
  const a = document.createElement('a');
  a.href = url;
  a.download = arquivo;
  a.click();
  avisar('Gráfico baixado: ' + arquivo);
}
