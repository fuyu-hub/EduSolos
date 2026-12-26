// Ensaio 1, Amostragem e preparação: o que vai no caderno e no resumo do fim.
// engine/hud.js cuida da casca (abrir, fechar, bolinha de novidade); aqui só o conteúdo.
(function (root) {
  // S: estado das regras; sc: a cena (CAPS, DEST, IT, ST); r: as regras (wCap, umid, fmt)
  function html(S, sc, r) {
    const CAPS = sc.CAPS, DEST = sc.DEST, IT = sc.IT, ST = sc.ST;
    const num = r.fmt.num, fmtG = r.fmt.fmtG, pct = r.fmt.pct;
    const td = function (v) { return v == null ? '<td class="vz">—</td>' : '<td>' + num(v, 2) + '</td>'; };
    let h = '<h3>Umidade natural</h3><table><tr><th>Cápsula</th><th>Vazia</th><th>Úmida</th><th>Seca</th><th>w</th></tr>';
    CAPS.forEach(function (c) {
      h += '<tr><td>' + c.n + '</td>' + td(c.M3) + td(c.M1) + td(c.M2) + (c.M2 != null ? '<td>' + pct(r.wCap(c)) + '</td>' : '<td class="vz">—</td>') + '</tr>';
    });
    h += '</table>';
    const u = r.umid();
    h += u ? '<p>Média: <b>' + pct(u.w) + '</b> (' + u.n + (u.n === 1 ? ' cápsula' : ' cápsulas') + ').</p>' : '<p class="vz">w = (úmida − seca) ÷ (seca − vazia)</p>';
    h += '<h3>Secagem ao ar</h3>';
    if (S.ar0 != null) {
      const b = IT.bandeja.lot ? IT.bandeja.lot.md * (1 + IT.bandeja.lot.w) : null;
      h += '<p>Início: ' + num(S.ar0, 3) + ' kg' + (S.ar1 != null ? ' · Seco ao ar: ' + num(Math.round(S.ar1 * 200) / 200, 3) + ' kg' : b != null && ST.balP.slots[0].it ? ' · Agora: ' + num(Math.round(b * 200) / 200, 3) + ' kg' : '') + ' · ' + Math.floor(S.arH != null ? S.arH : S.h - S.sacoH) + ' h.</p>';
    } else h += '<p class="vz">Ainda não começou.</p>';
    h += '<h3>Destorroamento</h3><p' + (S.mao ? '>' + (S.mao === 'B' ? 'Mão de gral com borracha.' : 'Mão de gral de porcelana: grãos quebrados.') : ' class="vz">Ainda não começou.') + '</p>';
    h += '<h3>Porções</h3><table>';
    DEST.forEach(function (d) {
      const l = S.dest[d.k];
      h += '<tr><td>' + d.n + '</td>' + (l ? '<td>' + fmtG(l.md) + ' seco</td>' : '<td class="vz">falta</td>') + '</tr>';
    });
    h += '</table>';
    return h;
  }
  function result(S, sc, r) {
    const u = r.umid(), IT = sc.IT, pct = r.fmt.pct, fmtG = r.fmt.fmtG;
    const bdW = IT.bandeja.lot ? IT.bandeja.lot.w : null;
    const rows = [];
    if (u) rows.push(['Umidade natural', pct(u.w)]);
    const arW = S.dest.gra ? S.dest.gra.w : bdW;
    if (arW != null) rows.push(['Umidade depois da secagem ao ar', pct(arW)]);
    sc.DEST.forEach(function (d) { rows.push([d.n, fmtG(S.dest[d.k].md)]); });
    return { title: 'Amostra preparada', lead: 'As quatro porções estão na prateleira.', rows: rows, obs: r.issues() };
  }
  root.EduSolosAmoNotebook = { html: html, result: result };
})(this);
