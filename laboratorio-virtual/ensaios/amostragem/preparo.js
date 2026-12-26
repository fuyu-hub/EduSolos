// Ensaio 1, regras: almofariz, repartidor, peneiras e as bandejas de cada ensaio.
(function (root) {
  'use strict';
  root.EduSolosAmoPreparo = function (x) {
    const { S, fmtG, empty, PASS, IT, anim, lerp, sm, hud, mass, mix, take, paint, lvl, sc, DEST, cb, ST, lot, WH, SIEVES, posOf, setPos, an, glide, pct } = x;

    const SPLIT = [0.006, -0.004, 0.008, -0.005, 0.003, -0.007, 0.004, -0.003];

    function destRule(l, d) {
      if (S.dest[d.k]) return 'A bandeja de ' + d.n.toLowerCase() + ' já está pronta.';
      if (l.br < 0.99) return 'Esta porção ainda tem torrões.';
      if (l.ret) return 'Estes grãos ficaram retidos na peneira de ' + l.ret + ': não representam a amostra.';
      if (d.s && l.sv !== d.s) return d.n + ' usa só o que passa na peneira de ' + d.s + '.';
      if (!d.s && (l.sv || l.moido)) return 'A granulometria usa a amostra inteira, sem peneirar.';
      const ja = S.parc[d.k] ? S.parc[d.k].md : 0;
      if (l.md + ja > d.need * 2.2) return 'Com esta porção seriam ' + fmtG(l.md + ja) + '; ' + d.n.toLowerCase() + ' precisa de cerca de ' + fmtG(d.need) + '. Reparta de novo.';
      return null;
    }

    // o retido na peneira não volta a se misturar com a amostra
    function naoMistura(l, t) { 
      if (!l || empty(t) || (l.ret || null) === (t.lot.ret || null)) return null;
      return { label: 'Não misture', msg: l.ret ? 'Estes grãos não passaram na peneira. Ponha num recipiente vazio, como a bacia.' : 'Aqui estão os grãos que sobraram na peneira. Use um recipiente vazio.' };
    }
    // que parte de um lote passa numa malha, sabendo por onde ele já passou e onde ficou retido
    function passa(l, size) {
      const hi = l.sv ? PASS[l.sv] || 1 : 1, lo = l.ret ? PASS[l.ret] : 0;
      return hi - lo > 1e-6 ? Math.max(0, Math.min(1, (Math.min(PASS[size], hi) - lo) / (hi - lo))) : 0;
    }
    function afterMor(h) {
      if (h.kind === 'almofariz' && S.morDone && !S.auto && IT.bandeja.lot && IT.bandeja.lot.md > 0.05) {
        S.auto = true;
        const b = IT.bandeja, b0 = b.lot.br, cr = S.porc;
        anim(1.6, function (k) { if (!b.lot) return; b.lot.br = lerp(b0, 1, sm(k)); b.show(); }, function () { if (!b.lot) return; b.lot.br = 1; if (cr) b.lot.cr = true; b.show(); });
        hud.toast('Você destorroou o resto da bandeja do mesmo jeito.', 'ok');
      }
    }
    // a bacia vazia passa a morar perto das peneiras, onde vai receber o que ficar retido
    function startAir() { S.sacoH = S.h; S.ar0 = mass(IT.bandeja.lot); IT.saco.home0 = [354, 62, sc.Z]; }
    function umido(l) { return !!l && l.w > WH + 0.006; }
    function fillDest(d, h) {
      const l = mix(S.parc[d.k] || null, take(h.lot, mass(h.lot))); h.lot = null; h.show();
      // porção menor que o pedido fica na bandeja, à espera do resto
      if (l.md < d.need * 0.995) {
        S.parc[d.k] = l; paint(d.sm, l); lvl(d.soil, Math.min(4.2, 0.6 + l.md / d.need * 2.4));
        hud.toast(d.n + ': ' + fmtG(l.md) + ' de ' + fmtG(d.need) + '. Ponha mais solo.', 'info');
        return;
      }
      S.dest[d.k] = l; S.parc[d.k] = null;
      checkMass();
      paint(d.sm, l);
      if (sc.showBag) sc.showBag(d, l); else lvl(d.soil, Math.min(4.2, 1 + l.md / 3.2 * 3));
      x.note(d.n + ': ' + fmtG(l.md) + ' de solo seco' + (d.s ? ', passado na peneira de ' + d.s : '') + '.');
      if (DEST.every(function (x) { return S.dest[x.k]; })) {
        S.done = true;
        if (cb && cb.onDone) cb.onDone();
      }
    }
    function split(h) {
      const l = take(h.lot, mass(h.lot)); h.lot = null; h.show();
      const e = SPLIT[S.nsplit % SPLIT.length]; S.nsplit++;
      const a = Object.assign({}, l, { md: l.md * (0.5 + e) }), b = Object.assign({}, l, { md: l.md * (0.5 - e) });
      const p0 = ST.rep.slots[0].it, p1 = ST.rep.slots[1].it;
      p0.lot = mix(p0.lot, a); p1.lot = mix(p1.lot, b); p0.show(); p1.show();
      afterMor(h);
    }
    // o que está na peneira: o que falta peneirar (un) e o retido (ret, em kg de solo seco)
    function sieveAll(t) { return (t.un && t.un.md > 1e-5) || t.ret > 1e-5 ? mix(t.un, t.ret > 1e-5 ? lot(t.ret, t.un ? t.un.w : t.wRet != null ? t.wRet : WH, { br: 1, sv: t.un ? t.un.sv : t.svRet || null, ret: t.un ? t.un.ret : t.size, moido: t.moRet }) : null) : null; }
    // tirar solo da peneira (concha ou devolver): o que sobra nela volta a ser solo por peneirar
    function sieveTake(t, m) {
      const all = sieveAll(t);
      if (!all) return null;
      const out = take(all, Math.min(m, mass(all)));
      t.un = all.md > 1e-5 ? all : null; t.ret = 0; t.passed = 0; t.q0 = 0;
      return out;
    }
    // solo seco que ainda dá para usar nas bandejas que faltam (separando o não peneirado para granulometria)
    function soilLeft() {
      let md = 0;
      ['saco', 'bandeja', 'almofariz', 'concha', 'pan1', 'pan2', 'pan3', 'pan4', 'fundo'].forEach(function (k) { if (IT[k].lot && !IT[k].lot.ret) md += IT[k].lot.md; });
      SIEVES.forEach(function (s2) { if (s2.un) md += s2.un.md; });
      return md;
    }
    function unsievedSoilLeft() {
      let md = 0;
      ['saco', 'bandeja', 'almofariz', 'concha', 'pan1', 'pan2', 'pan3', 'pan4', 'fundo'].forEach(function (k) {
        if (IT[k].lot && !IT[k].lot.sv && !IT[k].lot.ret && !IT[k].lot.moido) md += IT[k].lot.md;
      });
      SIEVES.forEach(function (s2) { if (s2.un && !s2.un.sv) md += s2.un.md; });
      return md;
    }
    function soilNeed() { return DEST.filter(function (d) { return !S.dest[d.k]; }).reduce(function (a, d) { return a + d.need - (S.parc[d.k] ? S.parc[d.k].md : 0); }, 0); }
    function checkMass() {
      if (S.warnMass || S.done) return;
      if (S.sacoH == null) return;
      const gran = DEST.filter(function (d) { return !d.s && !S.dest[d.k]; })[0];
      if (gran && unsievedSoilLeft() + (S.parc.gra ? S.parc.gra.md : 0) < gran.need * 0.995) {
        S.warnMass = true;
        hud.toast('Sobrou pouco solo sem peneirar para a granulometria (pede ' + fmtG(gran.need) + '). No menu (Esc) dá para reiniciar o ensaio.');
        return;
      }
      if (soilLeft() < soilNeed() * 0.995) {
        S.warnMass = true;
        hud.toast('Sobrou menos solo do que as bandejas que faltam pedem. No menu (Esc) dá para reiniciar o ensaio.');
      }
    }

    const MOR_R = 4.2;
    function morC() { return posOf(IT.almofariz); }
    function pestlePose(h, dx, dy) {
      const c = morC(), r = Math.hypot(dx, dy), k = r > MOR_R ? MOR_R / r : 1;
      dx *= k; dy *= k;
      setPos(h, c[0] + dx, c[1] + dy, c[2] + 7.2);
      h.g.rotation.set(dy * 0.03, 0, -0.18 - dx * 0.03);
      h.gx = dx; h.gy = dy;
    }
    function putPestle(h) {
      const c = morC();
      h.inMor = true;
      (an.arcGlide || glide)(h, [c[0] + 2, c[1], c[2] + 7.2], [0, 0, -0.18], 0.34, function () { h.gx = 2; h.gy = 0; }, 7);
    }
    function grind(h, ds) {
      const mo = IT.almofariz;
      if (!mo.lot || mo.lot.br >= 1) return;
      const b0 = mo.lot.br;
      mo.lot.br = Math.min(1, b0 + ds / 110);
      S.mao = h.rubber ? 'B' : 'P';
      if (!h.rubber) {
        mo.lot.cr = true; S.porc = true;
        if (mo.lot.br > 0.25 && !S.warnedPorc) {
          S.warnedPorc = true;
          hud.toast('Os grãos estão quebrando: a ponta de porcelana tritura o solo. A norma pede mão revestida de borracha.');
        }
      }
      if (b0 < 1 && mo.lot.br >= 1) {
        // o retido destorroado volta a passar pela peneira como solo solto
        if (mo.lot.ret) { mo.lot.ret = null; mo.lot.moido = true; } else S.morDone = true;
        hud.toast('Torrões desfeitos.', 'ok'); }
      mo.show();
    }

    function putSieve(h) {
      const f = IT.fundo, p = posOf(f);
      f.sieve = h; h.onF = true;
      glide(h, [p[0], p[1], p[2] + 3.6], [0, 0, 0], 0.28);
    }
    function putTampa(h, sv) {
      const p = posOf(sv);
      sv.tampa = h; h.onS = sv;
      glide(h, [p[0], p[1], p[2] + 5.9], [0, 0, 0], 0.26);
    }
    function shake(h, ds) {
      if (!h.un || h.un.md < 1e-6) return;
      const f = IT.fundo;
      // ritmo constante: a mesma porção some por segundo até acabar
      h.q0 = Math.max(h.q0 || 0, h.un.md);
      let mv = Math.min(h.un.md, h.q0 * ds / 95);
      if (h.un.md - mv < 0.002) mv = h.un.md;
      const part = take(h.un, mv * (1 + h.un.w));
      const pass = Object.assign({}, part, { md: part.md * passa(part, h.size), sv: PASS[h.size] < (PASS[part.sv] || 1) ? h.size : part.sv });
      h.svRet = part.sv; h.moRet = part.moido;
      h.ret += part.md - pass.md;
      h.passed = (h.passed || 0) + pass.md;
      f.lot = mix(f.lot, pass);
      if (h.un.md < 1e-6) {
        h.un = null; h.q0 = 0;
        const pr = h.ret / Math.max(1e-9, h.ret + h.passed);
        let t = 'peneira de ' + h.size + ': passaram ' + fmtG(h.passed) + ', ficaram retidos ' + fmtG(h.ret) + ' (' + pct(pr) + ').';
        if (h.size === '4,8 mm') t += pr < 0.07 ? ' Menos de 7 % retido em 4,8 mm: pela Tabela 1 da NBR 6457, o retido pode ser descartado.' : ' Mais de 7 % retido em 4,8 mm: veja na Tabela 1 da NBR 6457 como tratar o material grosso.';
        x.note(t);
      }
      h.show(); f.show(); x.readouts();
    }

    return { umido: umido, destRule: destRule, naoMistura: naoMistura, passa: passa, afterMor: afterMor, startAir: startAir, fillDest: fillDest, split: split,
      sieveAll: sieveAll, sieveTake: sieveTake, checkMass: checkMass, morC: morC, pestlePose: pestlePose, putPestle: putPestle, grind: grind,
      putSieve: putSieve, putTampa: putTampa, shake: shake };
  };
})(this);
