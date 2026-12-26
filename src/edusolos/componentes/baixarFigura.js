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

/** Largura em que todo cartão é desenhado para baixar, igual em qualquer tela. */
const LARGURA = 1000;
/** Pixels por px de CSS: 2000 px de largura, cerca de 17 cm a 300 dpi. */
const RAZAO = 2;
const DPI = 300;

const espera = (ms) => new Promise((r) => setTimeout(r, ms));
const quadro = () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));

/** CRC-32 dos blocos do PNG. */
const TABELA = Array.from({ length: 256 }, (_, n) => {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c >>> 0;
});
function crc(bytes) {
  let c = 0xffffffff;
  for (const b of bytes) c = TABELA[(c ^ b) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

/** Grava a resolução (bloco pHYs) no PNG, para o editor de texto já inserir no tamanho certo. */
export function comDpi(url, dpi = DPI) {
  const bin = atob(url.slice(url.indexOf(',') + 1));
  const png = Uint8Array.from(bin, (c) => c.charCodeAt(0));
  const ppm = Math.round(dpi / 0.0254);
  const bloco = new Uint8Array(21);
  const v = new DataView(bloco.buffer);
  v.setUint32(0, 9);
  bloco.set([0x70, 0x48, 0x59, 0x73], 4); // "pHYs"
  v.setUint32(8, ppm);
  v.setUint32(12, ppm);
  bloco[16] = 1; // metros
  v.setUint32(17, crc(bloco.subarray(4, 17)));
  const fimIHDR = 8 + 25; // assinatura + bloco IHDR
  const saida = new Uint8Array(png.length + bloco.length);
  saida.set(png.subarray(0, fimIHDR), 0);
  saida.set(bloco, fimIHDR);
  saida.set(png.subarray(fimIHDR), fimIHDR + bloco.length);
  let s = '';
  for (let i = 0; i < saida.length; i += 0x8000) s += String.fromCharCode(...saida.subarray(i, i + 0x8000));
  return 'data:image/png;base64,' + btoa(s);
}

/**
 * Tira o cartão da página por um instante e o desenha fora da tela, com a largura fixa
 * de LARGURA. Um marcador do mesmo tamanho segura o lugar, para a página não pular.
 * Devolve a função que põe tudo de volta.
 */
async function emMedidaFixa(cartao) {
  const r = cartao.getBoundingClientRect();
  const lugar = document.createElement('div');
  lugar.style.cssText = `width:${cartao.offsetWidth}px;height:${cartao.offsetHeight}px;flex:none;visibility:hidden`;
  if (r.width) cartao.before(lugar);
  const ampliado = cartao.classList.contains('gc-amp');
  if (ampliado) cartao.classList.remove('gc-amp');
  cartao.classList.add('gc-baixa');
  cartao.style.setProperty('--baixa-larg', LARGURA + 'px');
  // os gráficos se redesenham na medida nova (ResizeObserver): espera assentar
  await quadro();
  await espera(120);
  await quadro();
  return async () => {
    cartao.classList.remove('gc-baixa');
    cartao.style.removeProperty('--baixa-larg');
    if (ampliado) cartao.classList.add('gc-amp');
    lugar.remove();
    await quadro();
  };
}

/** Baixa um cartão de gráfico em PNG, de cantos quadrados e sem os botões, sempre na mesma medida. */
export async function baixarCartao(cartao) {
  const volta = await emMedidaFixa(cartao);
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
      pixelRatio: RAZAO,
      width: cartao.offsetWidth,
      height: cartao.offsetHeight,
      style: { margin: '0', animation: 'none', position: 'static', inset: 'auto', left: 'auto', top: 'auto', translate: 'none', borderRadius: '0', boxShadow: 'none' },
      // os botões de dentro do desenho (camadas, pontos) ficam
      filter: (n) => (n.tagName !== 'BUTTON' || !!n.closest('.gx, [role="img"], [data-q]')) && !(n.classList && n.classList.contains('gc-exp')),
    });
  } catch {
    avisar('Não foi possível baixar o gráfico. Tente de novo.');
    return;
  } finally {
    for (const k in tema) cartao.style.removeProperty(k);
    for (const [el, at, v] of trocados) el.setAttribute(at, v);
    await volta();
  }
  url = comDpi(url);
  const arquivo = `${nomeDe(cartao.querySelector('h2')?.textContent || 'grafico')}-${hoje()}.png`;
  const a = document.createElement('a');
  a.href = url;
  a.download = arquivo;
  a.click();
  avisar('Gráfico baixado: ' + arquivo);
}
