// Marcas de ponto que se chocam no desenho: a escolhida fica no lugar e cada outra é
// levada ao lugar livre mais perto. Um traço com um
// ponto mostra onde cada marca deslocada está de verdade.
const FOLGA = 4;

const bate = (a, b) => a.left < b.right + FOLGA && b.left < a.right + FOLGA && a.top < b.bottom + FOLGA && b.top < a.bottom + FOLGA;
const anda = (q, dx, dy) => ({ left: q.left + dx, right: q.right + dx, top: q.top + dy, bottom: q.bottom + dy });

export function afastaMarcas(caixa) {
  if (!caixa) return;
  const bts = [...caixa.querySelectorAll('button.pa')];
  if (!bts.length) return;
  bts.forEach((b) => {
    b.classList.remove('pa-sai');
    b.firstElementChild.style.translate = '';
  });
  const lim = caixa.getBoundingClientRect(),
    zoom = lim.width / (caixa.offsetWidth || 1) || 1;
  // a escolhida primeiro, para ela nunca sair do lugar; o valor dela também ocupa espaço
  const ordem = bts.slice().sort((a, b) => (b.getAttribute('aria-pressed') === 'true') - (a.getAttribute('aria-pressed') === 'true'));
  const ocupado = [...caixa.querySelectorAll('.ac-val')].map((v) => v.getBoundingClientRect());
  // o lugar real de cada ponto também fica livre, para o ponto de quem sair aparecer
  const lugar = new Map(
    bts.map((b) => {
      const c = b.getBoundingClientRect(),
        x = (c.left + c.right) / 2,
        y = (c.top + c.bottom) / 2;
      return [b, { left: x - 5, right: x + 5, top: y - 5, bottom: y + 5 }];
    }),
  );
  ordem.forEach((b) => {
    const r = b.firstElementChild.getBoundingClientRect(),
      fixa = b.getAttribute('aria-pressed') === 'true',
      livre = ocupado.concat([...lugar].filter(([o]) => o !== b).map(([, v]) => v));
    const fora = (p) => p.left < lim.left || p.right > lim.right || p.top < lim.top || p.bottom > lim.bottom;
    let q = { left: r.left, right: r.right, top: r.top, bottom: r.bottom };
    // procura o lugar livre mais perto, em oito direções, até 3 alturas de marca de distância
    if (!fixa && livre.some((x) => bate(q, x))) {
      const h = r.bottom - r.top,
        dirs = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, 1], [1, -1], [-1, -1]];
      achou: for (let d = 4; d <= h * 3; d += 4)
        for (const [ux, uy] of dirs) {
          const p = anda(q, ux * d, uy * d);
          if (!fora(p) && !livre.some((x) => bate(p, x))) {
            q = p;
            break achou;
          }
        }
    }
    ocupado.push(q);
    const mx = (q.left - r.left) / zoom,
      my = (q.top - r.top) / zoom;
    if (Math.abs(mx) > 0.5 || Math.abs(my) > 0.5) {
      b.classList.add('pa-sai');
      b.firstElementChild.style.translate = mx + 'px ' + my + 'px';
      b.style.setProperty('--ls', Math.hypot(mx, my) + 'px');
      b.style.setProperty('--ang', Math.atan2(-mx, my) + 'rad');
    }
  });
}
