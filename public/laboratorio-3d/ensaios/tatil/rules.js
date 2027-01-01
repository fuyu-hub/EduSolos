// Ensaio 2, Identificação tátil-visual: as regras. Cinco testes, como o Samuel desenhou a partir do vídeo da
// UFOP (19/12/2026): cor e aspecto e tato no punhado esfregado (vista ampliada); resistência do torrão seco, apertado
// entre os dedos; plasticidade na cápsula e na placa (molhar, mexer com a espátula, deixar um rastro e lavar no tanque); sedimentação na proveta.
// Nada fica escondido: cada ação tem o nome do teste no rótulo da mira. O caderno anota o que se observa,
// sem dizer o solo. O que cada solo faz em cada teste está em PROPS (valores de exemplo, para conferir).
(function (root) {
  const NOMES = { arenoso: 'Arenoso', siltoso: 'Siltoso', argiloso: 'Argiloso' };
  const PROPS = {
    arenoso: {
      visual: 'Cor clara, amarelada; grãos grandes que se veem a olho nu; sem torrões',
      tato: 'Áspero; os grãos prendem e soltam aos trancos ao esfregar', som: 'aspero',
      rastro: 'Não faz pasta: a espátula deixa grãos soltos e falhas', lavagem: 'saiu toda com a água', grupo: 'areia',
      torrao: false, forca: 0, secoTxt: 'Não forma torrão seco: os grãos escorrem entre os dedos',
      resumo: 'grãos visíveis e ásperos, não faz pasta e sai toda da placa, não forma torrão seco e decanta em segundos'
    },
    siltoso: {
      visual: 'Marrom-claro e fosco; grãos finos que não se distinguem; algumas raízes finas',
      tato: 'Macio e sedoso; desliza com pouca resistência', som: 'suave',
      rastro: 'Pasta pouco plástica: rastro fosco, que racha', lavagem: 'saiu com a água', grupo: 'silte',
      torrao: true, forca: 0.3, secoTxt: 'Quebrou com pouca força e virou pó',
      resumo: 'sedoso ao tato, rastro que racha e sai na água, torrão seco que vira pó e proveta que clareia em minutos'
    },
    argiloso: {
      visual: 'Avermelhado escuro e uniforme, muito fino; forma torrões firmes',
      tato: 'Muito fino, como talco; desliza quase sem resistência', som: 'nenhum',
      rastro: 'Pasta lisa e plástica: rastro contínuo e brilhante', lavagem: 'ficou um filme grudado na placa', grupo: 'argila',
      torrao: true, forca: 0.92, secoTxt: 'Resistiu à pressão dos dedos sem quebrar (resistência seca muito alta)',
      resumo: 'fino como talco, pasta plástica que fica grudada na placa, torrão seco muito resistente e proveta turva por horas'
    }
  };
  // tamanhos de grão na proveta: [fração, velocidade de queda em cm/h]
  const QUEDA = {
    arenoso: [[0.88, 30000], [0.12, 9000]],
    siltoso: [[0.4, 900], [0.5, 270], [0.1, 150]],
    argiloso: [[0.1, 300], [0.35, 6], [0.55, 0.9]]
  };
  const TESTES = ['Cor e aspecto', 'Tato, a seco', 'Resistência a seco', 'Plasticidade e lavagem', 'Sedimentação na proveta'];

  function createTatRules(sc, an, hud, cb) {
    const L = sc.L, IT = sc.IT;
    const S = {};
    let order = null;
    function shuffle() {
      const ids = ['arenoso', 'siltoso', 'argiloso'];
      if (order) return order.slice();
      for (let i = ids.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); const t = ids[i]; ids[i] = ids[j]; ids[j] = t; }
      return ids;
    }
    function nova() { return { agua: 0, mex: 0, a: 1, b: 0, feito: false, k: 1, lav: false }; }
    function reset() {
      const ids = shuffle();
      Object.assign(S, {
        slots: { A: ids[0], B: ids[1], C: ids[2] }, h: 0, logs: [], issues: [], done: false,
        obs: { A: {}, B: {}, C: {} },
        // cápsulas: agua (0 a 1), mex (0 a 1), a e b (trecho do rastro na placa), feito, k (o que resta na placa) e lav (já foi ao tanque)
        cap: { A: nova(), B: nova(), C: nova() },
        pro: { A: {}, B: {}, C: {} },
        cls: { A: null, B: null, C: null }, warnLow: false
      });
      sc.applySlots(S.slots);
      faixa = null; tLav = 0;
      IT.concha.load = null; IT.concha.show();
      IT.torrao.g.visible = false; IT.torrao.tor = null; IT.punhado.g.visible = false;
      if (esp.inC) espat.tira(); espat.reset(); session.reset(); carrega(null); L.forEach(function (k) { showCap(k); showRastro(k); }); showPro();
    }
    function P(k) { return PROPS[S.slots[k]]; }
    function log(t) { S.logs.push(t); cb.onCad(); }
    function rec(k, n, txt) {
      const novo = !S.obs[k][n];
      S.obs[k][n] = txt;
      if (novo) log('Amostra ' + k + ', ' + TESTES[n - 1].toLowerCase() + ': ' + txt + '.');
      else cb.onCad();
    }
    function nDone(k) { return Object.keys(S.obs[k]).length; }
    function hm(h) {
      const s = Math.round(h * 3600);
      if (s < 90) return s + ' s';
      const m = Math.round(h * 60);
      if (m < 60) return m + ' min';
      return Math.floor(m / 60) + ' h ' + String(m % 60).padStart(2, '0') + ' min';
    }
    function top(tg, dz) {
      const it = IT[tg];
      if (it) { const p = sc.posOf(it); return [p[0], p[1], p[2] + it.lip + (dz || 0)]; }
      const a = sc.ST[tg].anchor; return [a[0], a[1], a[2] + (dz || 0)];
    }
    function regrab(it) { cb.onRegrab(it); }

    // ================================================= plasticidade: molhar na cápsula, mexer, passar na placa e lavar no tanque
    const SYS = root.EduSolosSystems, esp = IT.esp, placa = IT.placa;
    const CAPQ = {}; sc.CAPS.forEach(function (q) { CAPQ[q.k] = q; }); const RAS = {}; sc.RASTRO.forEach(function (q) { RAS[q.k] = q; });
    // molhado, o solo escurece: a areia e o silte na hora, a argila só depois de mexer, com a água parada por cima
    function showCap(k) {
      const c = S.cap[k], q = CAPQ[k], arg = P(k).grupo === 'argila', u = c.agua * (arg ? 0.3 + 0.7 * c.mex : 0.85 + 0.15 * c.mex);
      q.m.color.setScalar(1 - 0.5 * u); q.m.roughness = 0.93 - 0.4 * u * (0.4 + 0.6 * c.mex); q.solo.scale.y = 1.1 - 0.12 * c.mex - (c.feito ? 0.2 : 0);
      const poca = c.agua * (1 - c.mex) * (arg ? 1 : 0.35); q.agua.visible = poca > 0.04; q.agua.position.y = 2.15 + 0.45 * poca; q.agua.material.opacity = 0.25 + 0.4 * poca;
    }
    function showRastro(k) { const c = S.cap[k]; RAS[k].set({ tipo: P(k).grupo, a: c.a, b: c.b, k: c.k }); }
    function carrega(k) { esp.carga = k; esp.solo.visible = !!k; if (k) { esp.mat.map = sc.soilTex[S.slots[k]]; esp.mat.color.setScalar(0.5); esp.mat.needsUpdate = true; } }
    const daVista = { onFocus: function (p) { cb.onFocus(p); }, onGauge: function (g) { cb.onGauge(g); }, toast: function (t, k) { hud.toast(t, k); }, sound: function (k, a) { if (cb.sound) cb.sound(k, a); } };
    const alvos = {}; L.forEach(function (k) { alvos['cap:' + k] = { t: 0.95, y: 1.5, r0: 0.3, r1: 1.4 }; });
    const espat = SYS.spatula({ T: sc.mats.T, an: an, sc: sc, tool: esp, alvos: alvos });
    const mexer = root.EduSolosCompactar.trabalho(Object.assign({ an: an, sc: sc, onEnd: function () {} }, daVista));
    const passar = SYS.surface(Object.assign({ T: sc.mats.T, an: an, sc: sc, onEnd: function (h) { fimRastro(); regrab(h); } }, daVista));
    const enx = SYS.enxague(Object.assign({ T: sc.mats.T, an: an, sc: sc, tanque: sc.TANQUE, raio: 10, onEnd: fimLavar }, daVista));
    const session = SYS.sessions([mexer, passar, enx]);

    // aqui a quantidade não entra em conta nenhuma: um clique molha
    function molhar(it, k) {
      const c = S.cap[k], p = sc.posOf(CAPQ[k]); daVista.sound('agua', 'jato');
      an.squirt(it, [p[0], p[1], p[2] + 2.4], { dur: 1.1, onProgress: function (u) { c.agua = Math.max(c.agua, an.sm(u)); showCap(k); },
        done: function () { c.agua = 1; showCap(k); regrab(it); hud.toast(P(k).grupo === 'argila' ? 'Na argila a água fica por cima. Mexa com a espátula.' : 'Solo molhado. Mexa com a espátula.', 'info'); } });
    }
    function mexe(k) {
      const c = S.cap[k], id = 'cap:' + k, p = sc.posOf(CAPQ[k]); let soa = false;
      espat.poe(id, function () {
        mexer.open({ tool: null, som: 'pasta', dur: 2.6, u: c.mex, start: 'Segure o clique para mexer o solo com a água.', focus: { label: 'Mexer com a espátula', eye: [p[0] - 2, p[1] + 27, p[2] + 27], at: [p[0], p[1], p[2] + 1.5] },
          pose: function (u, t, on) { if (on === soa) return; soa = on; espat.mexe(on ? id : null); }, anda: function (u) { c.mex = u; showCap(k); },
          gauge: function (u) { return { t: Math.round(u * 100) + ' %', label: u < 1 ? 'Mexendo o solo com a água' : 'Tudo molhado por igual', k: u, z: u >= 1 ? 'ok' : '' }; },
          fim: function (ok) { espat.mexe(null); espat.tira(); if (ok) carrega(k); regrab(esp); hud.toast(ok ? 'Solo molhado por igual. A espátula já saiu com uma porção: passe na placa.' : 'Ainda falta mexer.', 'info'); } });
      });
    }
    function pega(k) { espat.poe('cap:' + k, function () { espat.tira(); carrega(k); regrab(esp); if (cb.sound) cb.sound('pasta'); }); }
    // a lâmina desce na faixa da amostra, e o rastro aparece por onde ela passa
    let faixa = null;
    function passa(it, k) {
      const c = S.cap[k], p = sc.posOf(placa), R = RAS[k], C = [p[0] + R.x, p[1] + 1, p[2] + sc.PZ], M = sc.COMP / 2; let alt = 2.4; faixa = k;
      passar.open({ tool: it, center: C, R: M, height: function () { return 0; }, snd: 'rub', sndA: P(k).grupo === 'areia' ? 'aspero' : 'pasta',
        focus: { label: 'Segure o clique e arraste a espátula para baixo', eye: [C[0] + 2, C[1] + 33, C[2] + 32], at: [p[0], C[1] + 1, C[2]] },
        pose: function (h, q, on, dt) { const l = 7.4, tl = 0.4; alt += ((on ? 0.15 : 2.4) - alt) * (dt ? Math.min(1, dt * 11) : 1); h.g.rotation.set(0, -Math.PI / 2 + 0.35, tl); h.g.position.set(C[0] + l * Math.cos(tl) * Math.sin(0.35), C[2] + alt + l * Math.sin(tl) - 0.45, q[1] + l * Math.cos(tl) * Math.cos(0.35)); },
        act: function (x, z) { if (alt > 0.6) return; const v = Math.max(0, Math.min(1, z / sc.COMP + 0.5)); c.a = Math.min(c.a, v); c.b = Math.max(c.b, v); esp.solo.scale.set(1.7 - 0.9 * cobre(k), 0.5 - 0.3 * cobre(k), 0.95); showRastro(k); },
        gauge: function () { const u = cobre(k), g = SYS.dose(u, 0.75, 9, u < 0.05 ? 'Encoste a espátula' : 'Rastro da amostra ' + k, u > 0.3 ? { areia: 'Grãos soltos, com falhas', silte: 'Fosco, começa a rachar', argila: 'Liso e contínuo' }[P(k).grupo] : ''); if (g.z === 'ok') g.pronto = 'Rastro feito.'; return g; },
        msg: { start: 'Segure o clique e arraste para baixo, de uma ponta à outra da faixa ' + k + '.' } });
    }
    function cobre(k) { const c = S.cap[k]; return Math.max(0, c.b - c.a); }
    function fimRastro() {
      const k = faixa, c = S.cap[k]; faixa = null; esp.solo.scale.set(1.7, 0.5, 0.95);
      if (cobre(k) < 0.75) { hud.toast('O rastro ficou curto. Passe a espátula na faixa inteira.', 'info'); return; }
      c.feito = true; carrega(null); showCap(k); rec(k, 4, P(k).rastro); hud.showInfo(['Amostra ' + k + ': rastro na placa', P(k).rastro + '.'], 6);
    }
    // no tanque: a areia sai na hora, o silte demora um pouco, e da argila fica um filme
    let tLav = 0;
    function sujas() { return L.filter(function (k) { return S.cap[k].feito && !S.cap[k].lav; }); }
    function limpou() { const l = sujas(); return tLav > 1.6 && l.every(function (k) { return P(k).grupo === 'argila' ? S.cap[k].k < 0.62 : S.cap[k].k <= 0; }); }
    function lavar(it) {
      tLav = 0; enx.open({ tool: it, bico: sc.BICO, em: sc.LAVA, focus: sc.VISTA_TANQUE,
        suja: function () { return Math.min(1, sujas().reduce(function (m, k) { return Math.max(m, P(k).grupo === 'argila' ? (S.cap[k].k - 0.6) * 1.2 : S.cap[k].k); }, 0)); },
        lava: function (dt) { tLav += dt; sujas().forEach(function (k) { const c = S.cap[k], g = P(k).grupo; c.k = g === 'argila' ? 0.6 + (c.k - 0.6) * Math.exp(-dt * 1.7) : Math.max(0, c.k - dt * (g === 'areia' ? 0.9 : 0.4)); showRastro(k); }); },
        gauge: function () { const ok = limpou(); return { t: ok ? 'O que tinha de sair, saiu' : 'Lavando a placa', label: ok ? '' : 'Veja o que a água leva', k: Math.min(1, tLav / 2.6), z: ok ? 'ok' : '', pronto: ok ? 'Veja o que ficou grudado.' : null }; },
        msg: { start: 'Segure o clique para abrir a água sobre a placa.' } });
    }
    function fimLavar(h) {
      if (!limpou()) { hud.toast('Lave mais um pouco: a água ainda leva solo.', 'info'); regrab(h); return; }
      const l = sujas(); l.forEach(function (k) { const c = S.cap[k]; c.lav = true; rec(k, 4, P(k).rastro + '; na lavagem, ' + P(k).lavagem); });
      hud.showInfo(['Placa lavada', l.map(function (k) { return k + ': ' + P(k).lavagem; }).join('. ') + '.'], 8); regrab(h);
    }

    // ================================================= provetas
    const COL = {}; Object.keys(QUEDA).forEach(function (id) { COL[id] = SYS.column(QUEDA[id], sc.PROV[0].wH); });
    function col(k) { return COL[S.slots[k]]; }
    function tempo(k) { const st = S.pro[k]; return st.t0 == null ? 0 : S.h - st.t0; }
    function proTurb(k) { const st = S.pro[k]; return st.t0 == null ? (st.shaking ? 1 : 0) : col(k).mean(tempo(k)); }
    function proText(k) {
      const st = S.pro[k];
      if (st.t0 == null) return null;
      const tc = col(k).clearTime(0.08), dt = tempo(k);
      if (dt >= tc) return 'Clareou em ' + hm(tc) + (tc < 0.003 ? ': os grãos foram logo para o fundo' : '');
      return 'Ainda turva depois de ' + hm(dt);
    }
    function showPro() {
      sc.PROV.forEach(function (pv) {
        const st = S.pro[pv.k];
        const tb = proTurb(pv.k);
        const settled = 1 - tb, kind = P(pv.k).grupo, c = col(pv.k), t = tempo(pv.k), ativa = st.shaking || st.t0 != null;
        const baseH = !st.soil || st.shaking ? 0 : (st.t0 == null ? 1.6 : (kind === 'areia' ? 3.15 * settled : kind === 'silte' ? 2.15 * settled : 1.5 * settled));
        pv.sed.visible = !!(st.soil && baseH > 0.05);
        if (pv.sed.visible) {
          pv.sed.scale.y = baseH;
          pv.sed.position.y = 1.05 + baseH * 0.5;
        }
        const ck = !ativa ? 'x' : st.shaking ? 's' : Math.round(t * 7200);   // só redesenha quando muda
        if (pv.ck !== ck) { pv.ck = ck; pv.setTurb(function (z) { return !ativa ? 0 : st.shaking ? 1 : c.at(z, t); }, pv.sed.visible ? (baseH + (pv.sedTop && pv.sedTop.visible ? pv.sedTop.scale.y : 0)) : 0); }
        if (pv.sedTop) {
          // camada fina superior (evidente no silte e gradual na argila após decantação)
          const topH = (st.t0 != null && !st.shaking) ? (kind === 'silte' ? 0.95 * settled : kind === 'argila' ? 0.8 * settled : 0.18 * settled) : 0;
          pv.sedTop.visible = !!(st.soil && topH > 0.08);
          if (pv.sedTop.visible) {
            pv.sedTop.scale.y = topH;
            pv.sedTop.position.y = 1.05 + baseH + topH * 0.5;
          }
        }
        pv.alto = baseH + (pv.sedTop.visible ? pv.sedTop.scale.y : 0);
        pv.stop.visible = !!st.shaking;
        if (st.t0 != null) {
          const dt = S.h - st.t0, tc = col(pv.k).clearTime(0.08);
          if (dt >= Math.min(tc, 0.25)) {
            const tx = proText(pv.k);
            if (S.obs[pv.k][5] !== tx) { const nova = !S.obs[pv.k][5]; rec(pv.k, 5, tx); if (nova) hud.toast('Anotado no caderno: proveta ' + pv.k + ', ' + tx.charAt(0).toLowerCase() + tx.slice(1) + '. Já pode seguir.', 'ok'); }   // só quando o texto muda, não a cada quadro
          }
        }
      });
    }
    // agitar a proveta na mão: o ensaio diz quando começa e quando acaba (index.js faz o movimento)
    function shakeStart(it) { const st = S.pro[it.letter]; st.shaking = true; st.t0 = null; showPro(); }
    function shakeEnd(it, secs) {
      const k = it.letter, st = S.pro[k];
      st.shaking = false;
      if (secs < 1.2) { st.t0 = null; showPro(); hud.toast('Agite um pouco mais (segure o clique com a proveta na mão).'); return; }
      st.t0 = S.h; st.shaken = true;
      showPro();
      hud.toast('Proveta ' + k + ' agitada. Ponha no suporte e avance o tempo para ver decantar.', 'ok');
    }

    // ================================================= torrões secos: clique leva à mão, segurar aperta
    function torOf(tg) { const st = sc.ST[tg]; return st && st.tor; }
    function pickTor(tg) {
      const tr = torOf(tg), it = IT.torrao;
      if (!tr || tr.broken) return null;
      it.pitada.visible = false; it.mesh.visible = true;
      const wp = tr.m.getWorldPosition(new sc.mats.T.Vector3());
      it.mesh.geometry = tr.m.geometry; it.mesh.material = tr.mat; it.mesh.rotation.copy(tr.m.rotation);
      it.mesh.position.set(0, 0, 0); it.mesh.scale.setScalar(1.15);
      tr.glow.visible = false;
      it.tor = tr; it.letter = tr.k; it.name = 'Torrão seco da amostra ' + tr.k;
      it.g.position.copy(wp); it.g.rotation.set(0, 0, 0); it.g.visible = true;
      tr.m.visible = false;
      return it;
    }
    // solo que não forma torrão: uma pitada de grãos soltos, que escorre ao apertar
    function pickGraos(k) {
      const it = IT.torrao, a = sc.ST['pot:' + k].anchor; it.pitM.map = sc.soilTex[S.slots[k]]; it.pitM.needsUpdate = true; it.mesh.visible = false; it.pitada.visible = true; it.pitada.scale.setScalar(0.62);
      it.tor = { k: k, graos: true, broken: false }; it.letter = k; it.name = 'Pitada de grãos da amostra ' + k; it.g.position.set(a[0], a[2] + 1, a[1]); it.g.rotation.set(0, 0, 0); it.g.visible = true; return it;
    }
    function dropTor(it) { it.g.visible = false; it.tor = null; sc.setPos(it, it.home0[0], it.home0[1], it.home0[2]); }
    // volta à bacia: o torrão desliza da mão até o lugar dele
    function returnTor(it, done) {
      const tr = it.tor;
      if (!tr) { dropTor(it); if (done) done(); return; }
      it.tor = null;
      if (tr.graos) { dropTor(it); if (done) done(); return; }
      const to = tr.m.getWorldPosition(new sc.mats.T.Vector3()), p0 = it.g.position.clone();
      an.anim(0.32, function (u) { if (it.tor) return; it.g.position.lerpVectors(p0, to, an.sm(u)); }, function () {
        if (!tr.broken) tr.m.visible = true;
        if (!it.tor) dropTor(it);
        if (done) done();
      });
    }
    function breakTor(it) {
      const tr = it.tor, k = tr.k, p = P(k);
      tr.broken = true;
      const c = it.g.getWorldPosition(new sc.mats.T.Vector3()); dropTor(it);
      const silt = S.slots[k] !== 'argiloso';
      sc.bits.forEach(function (b, i) {
        b.visible = silt ? i >= 3 : i < 5;
        b.material.map = sc.soilTex[S.slots[k]]; b.material.needsUpdate = true;
        b.position.copy(c); b.userData.v = [(Math.random() - 0.5) * 14, 3 + Math.random() * 5, (Math.random() - 0.5) * 8];
      });
      an.anim(0.9, function (u) {
        sc.bits.forEach(function (b) { if (!b.visible) return; const v = b.userData.v; b.position.set(c.x + v[0] * u, c.y + v[1] * u - 40 * u * u, c.z + v[2] * u); });
      }, function () { sc.bits.forEach(function (b) { b.visible = false; }); });
      hud.toast(tr.graos ? 'Os grãos escorreram entre os dedos: não há torrão para apertar.' : 'O torrão esfarelou com pouca força e virou pó.', 'ok');
      rec(k, 3, p.secoTxt);
    }
    // apertar o torrão que está na mão: silte quebra e vira pó; argila resiste e NÃO quebra
    function squeeze(it, dt, u, t) {
      if (!it.tor || it.tor.broken) return false;
      const k = it.letter, p = P(k), f = Math.min(u, 1), clay = S.slots[k] === 'argiloso', forca = it.tor.graos ? 0.22 : p.forca;
      if (it.tor.graos) it.pitada.scale.setScalar(0.62 * (1 - 0.5 * f));
      const jit = (clay ? 0.18 : 0.05) * f;
      it.mesh.position.set(Math.sin(t * 61) * jit, Math.sin(t * 47) * jit, 0);
      it.mesh.scale.set(1.15 + (clay ? 0.03 : 0.08) * f, 1.15 - (clay ? 0.04 : 0.12) * f, 1.15 + (clay ? 0.03 : 0.08) * f);
      if (u >= forca) {
        if (clay) {
          it.mesh.position.set(0, 0, 0); it.mesh.scale.setScalar(1.15);
          hud.toast('O torrão resistiu à força dos dedos e não quebrou (resistência seca muito alta).', 'ok');
          rec(k, 3, p.secoTxt);
          return 'resist';
        }
        breakTor(it);
        return 'broke';
      }
      return false;
    }
    function squeezeEnd(it) {
      if (!it.tor) return;
      it.mesh.position.set(0, 0, 0); it.mesh.scale.setScalar(1.15);
      hud.toast('O torrão ainda está inteiro. Segure o clique por mais tempo para apertar com mais força.');
    }

    // ================================================= o punhado: cor e aspecto e tato (esfregar)
    function pickPun(k) {
      const it = IT.punhado, b = sc.BAS.filter(function (q) { return q.k === k; })[0];
      it.letter = k; it.name = 'Punhado da amostra ' + k;
      it.mat.map = sc.soilTex[S.slots[k]]; it.mat.needsUpdate = true;
      const wp = b.g.getWorldPosition(new sc.mats.T.Vector3());
      it.monte.visible = true; it.g.position.set(wp.x, wp.y + 6, wp.z); it.g.rotation.set(0, 0, 0); it.g.visible = true;
      return it;
    }
    function returnPun(it, done) {
      const b = sc.BAS.filter(function (q) { return q.k === it.letter; })[0];
      const to = b.g.getWorldPosition(new sc.mats.T.Vector3()).add(new sc.mats.T.Vector3(0, 6, 0)), p0 = it.g.position.clone();
      an.anim(0.3, function (u) { it.g.position.lerpVectors(p0, to, an.sm(u)); }, function () {
        it.g.visible = false; sc.setPos(it, it.home0[0], it.home0[1], it.home0[2]);
        if (cb.sound) cb.sound('solo', S.slots[it.letter]);
        if (done) done();
      });
    }
    // a vista ampliada abre: a cor e o tamanho dos grãos já contam como cor e aspecto
    function rubOpen(it) { it.monte.visible = false; const k = it.letter, p = P(k); rec(k, 1, p.visual); }
    // na vista ampliada, o punhado da mão sai da frente
    // depois de esfregar o bastante, o tato fica anotado
    function rubFim(it) { it.monte.visible = true; }
    function rubDone(it) {
      const k = it.letter, p = P(k);
      if (!S.obs[k][2]) hud.showInfo(['Amostra ' + k + ' esfregada a seco', p.tato + '.'], 6);
      rec(k, 2, p.tato);
    }

    // ================================================= o que acontece ao usar um objeto num alvo
    function resolve(it, tg) {
      if (!it || !tg) return null;
      const st = sc.ST[tg], ti = IT[tg];
      const k = (st && st.letter) || (ti && ti.letter);
      if (it.kind === 'torrao') {
        if ((tg.indexOf('pot:') === 0 || tg.indexOf('band:') === 0 || tg.indexOf('tor:') === 0) && k === it.letter) return { label: 'Devolver o torrão ao pote ' + k, go: function () { returnTor(it); } };
        return { label: 'Este torrão é da amostra ' + it.letter, msg: 'Segure o clique para apertar o torrão, ou devolva ao pote ' + it.letter + ' (Q).' };
      }
      if (it.kind === 'punhado') {
        if ((tg.indexOf('band:') === 0 || tg.indexOf('tor:') === 0) && k === it.letter) return { label: 'Devolver o punhado à bacia ' + k, go: function () { returnPun(it); } };
        if (tg.indexOf('pro:') === 0) return { label: 'Use a concha', msg: 'Para levar solo à proveta, use a concha.' };
        return { label: 'Punhado da amostra ' + it.letter, msg: 'Segure o clique para esfregar o punhado, ou devolva à bacia ' + it.letter + ' (Q).' };
      }
      if (it.kind === 'placa') {
        if (tg !== 'pia') return null;
        return sujas().length ? { label: 'Lavar a placa', go: function () { lavar(it); } } : { label: 'Nada para lavar', msg: 'Passe antes a pasta das amostras na placa, com a espátula.' };
      }
      if (it.kind === 'esp') {
        const g = it.carga;
        if (tg === 'placa') { if (!g) return { label: 'A espátula está limpa', msg: 'Mexa o solo molhado numa cápsula e traga uma porção.' }; return S.cap[g].lav ? { label: 'Esta faixa já foi lavada' } : { label: 'Passar a amostra ' + g + ' na faixa dela', go: function () { passa(it, g); } }; }
        if (tg.indexOf('cap:') !== 0) return null;
        const c = S.cap[k];
        if (g) return g === k ? { label: 'Devolver a porção à cápsula ' + k, go: function () { espat.poe(tg, function () { espat.tira(); carrega(null); regrab(esp); }); } } : { label: 'A espátula tem a amostra ' + g, msg: 'Passe a amostra ' + g + ' na placa antes, ou devolva à cápsula ' + g + '.' };
        if (c.agua < 1) return { label: 'O solo ainda está seco', msg: 'Molhe o solo da cápsula ' + k + ' com a pisseta antes.' };
        return c.mex < 1 ? { label: 'Mexer o solo com a água', go: function () { mexe(k); } } : c.feito ? { label: 'O rastro desta amostra já está na placa' } : { label: 'Pegar uma porção', go: function () { pega(k); } };
      }
      if (it.kind === 'concha') {
        const c = it.load;
        if (tg.indexOf('band:') === 0 || tg.indexOf('tor:') === 0) {
          const kk = sc.ST[tg].letter, bt = 'band:' + kk;
          if (!c) return { label: 'Pegar um punhado da amostra ' + kk + ' com a concha', go: function () {
            an.scoopFrom(it, top(bt, -1), { mid: function () { it.load = kk; it.show(S.slots[kk]); }, done: function () { regrab(it); } });
          } };
          if (c === kk) return { label: 'Devolver o solo à amostra ' + kk, go: function () {
            an.pourTo(it, top(bt, -1), { lot: S.slots[kk], mid: function () { it.load = null; it.show(); }, done: function () { regrab(it); } });
          } };
          return { label: 'A concha tem a amostra ' + c, msg: 'A concha tem solo da amostra ' + c + '. Devolva na bacia ' + c + ' antes.' };
        }
        if (!c) return tg.indexOf('pro:') === 0 ? { label: 'A concha está vazia', msg: 'Pegue antes um punhado de uma das amostras (A, B ou C).' } : null;
        if (tg.indexOf('pro:') === 0) {
          if (k !== c) return { label: 'Esta é a proveta ' + k, msg: 'Use a proveta ' + c + ' para a amostra ' + c + '.' };
          if (S.pro[k].soil) return { label: 'A proveta já tem solo', msg: 'A proveta ' + k + ' já tem um punhado da amostra.' };
          return { label: 'Pôr um punhado da amostra ' + k + ' na proveta', go: function () {
            an.pourTo(it, top(tg, 1), { lot: S.slots[k], mid: function () { S.pro[k].soil = true; it.load = null; it.show(); showPro(); }, done: function () {
              regrab(it);
              hud.toast('Solo no fundo da proveta ' + k + '. Pegue a proveta e segure o clique para agitar.', 'ok');
            } });
          } };
        }
        return null;
      }
      if (it.kind === 'pisseta') {
        if (tg.indexOf('cap:') === 0) return S.cap[k].agua >= 1 ? { label: 'Já está molhado', msg: 'Agora mexa com a espátula.' } : { label: 'Molhar o solo da cápsula ' + k, go: function () { molhar(it, k); } };
        if (tg.indexOf('pro:') === 0) return { label: 'A proveta já tem água', msg: 'As provetas já estão com 200 mL de água.' };
        if (tg.indexOf('band:') === 0 || tg.indexOf('tor:') === 0) return { label: 'Não molhe a amostra', msg: 'A água vai nas cápsulas. As amostras das bacias ficam secas.' };
        return null;
      }
      if (it.kind === 'proveta') {
        if (tg === 'suporte' || (ti && ti.kind === 'proveta')) return { label: 'Pôr a proveta ' + it.letter + ' no suporte', go: function () {
          an.glide(it, it.home0, [0, 0, 0], 0.32, function () { if (cb.sound) cb.sound('vidro'); });
        }, fit: [it.home0, [0, 0, 0]] };
        return null;
      }
      return null;
    }
    // Q com algo na mão: o torrão e o punhado voltam para a bacia; o resto vai para o lugar dele
    function putBack(it, done) {
      if (it.kind === 'torrao') { returnTor(it, done); return true; }
      if (it.kind === 'punhado') { returnPun(it, done); return true; }
      return false;
    }

    // clique curto, com a mão vazia, numa estação
    function tap(tg) {
      if (tg === 'pia') { hud.showInfo(['Tanque de lavagem', 'Traga a placa com os rastros até aqui para lavar.'], 5); return true; }
      return false;
    }
    // segurar o clique com algo na mão
    function heldHoldKind(it, tg) {
      if (!it) return null;
      if (it.kind === 'proveta' && S.pro[it.letter].soil) return tg === 'suporte' ? null : { k: 'agitar', dur: 1.2, label: 'agitar' };
      if (it.kind === 'torrao' && it.tor && !it.tor.broken) return { k: 'apertar', dur: 2.4, label: 'apertar' };
      if (it.kind === 'punhado') return { k: 'esfregar', dur: 2.2, label: 'esfregar' };
      return null;
    }

    // ================================================= tempo
    function advance(dh) { S.h += dh; showPro(); }
    // com uma proveta decantando, o relógio anda devagar
    function decantando() { return L.filter(function (k) { return S.pro[k].t0 != null && proTurb(k) >= 0.02; }); }
    function rate(r) { return decantando().length ? 10 / 3600 : r; }
    function tickReal(dt) { espat.tick(dt); session.tick(dt); advance(dt / 3600); }
    function clockInfo() {
      const rows = [];
      L.forEach(function (k) { if (S.pro[k].t0 != null) rows.push(['Proveta ' + k, proTurb(k) < 0.08 ? 'clara' : 'turva']); });
      return { h: S.h, rows: rows };
    }
    function timeSugs() {
      const out = [];
      const turva = L.filter(function (k) { return S.pro[k].t0 != null && proTurb(k) >= 0.08; }); if (!turva.length) return out;
      const falta = turva.filter(function (k) { return !S.obs[k][5]; }).map(function (k) { return Math.min(0.25, col(k).clearTime(0.08)) - tempo(k); });
      if (falta.length) out.push(['Até a proveta mostrar o resultado', Math.max(0.02, Math.max.apply(null, falta) + 0.005)]); else out.push(['Algumas horas', 4]);
      return out;
    }

    // ================================================= passo a passo, dica e problemas
    function count(n) { return L.filter(function (k) { return S.obs[k][n]; }).length; }
    const STEPS = ['Pegar um punhado de cada bacia e observar cor e aspecto', 'Esfregar o punhado entre os dedos',
      'Apertar um torrão seco de cada amostra', 'Molhar e mexer cada amostra na cápsula e passar na placa', 'Lavar a placa no tanque e ver o que fica', 'Pôr solo nas provetas, agitar e esperar decantar'];
    function steps() {
      return root.EduSolosSystems.steps(STEPS.map(function (t, i) { return [t, i === 4 ? L.filter(function (k) { return S.cap[k].lav; }).length : count(i < 4 ? i + 1 : i), 3]; })
        .concat([['Classificar as amostras no caderno', S.done ? 3 : Math.min(2, L.filter(function (k) { return S.cls[k]; }).length), 3]]));
    }
    function issues() { return S.issues.slice(); }
    // o próximo passo: [dica, peça a pegar, onde usar]
    // olhar a proveta agitada mostra a coluna ampliada
    function peek(tg, held) {
      const id = held && held.kind === 'proveta' ? held.id : tg, k = id && id.indexOf('pro:') === 0 ? id.slice(4) : null;
      if (!k || S.pro[k].t0 == null) return null;
      const c = col(k), t = tempo(k), H = sc.PROV[0].wH, fx = [];
      for (let i = 0; i < 16; i++) fx.push(c.at((i + 0.5) / 16 * H, t));
      const s = root.EduSolosSoil.get(S.slots[k]);
      return { bands: fx, fundo: 4 + 30 * (1 - c.mean(t)), cor: s.cor, t: 'Proveta ' + k, label: hm(t) + ' depois de agitar' };
    }
    function next(held) {
      if (S.done) return ['Identificação concluída. Esc abre o menu para sair ou refazer.', null, null];
      const falta = function (n) { return L.filter(function (q) { return !S.obs[q][n]; })[0]; };
      if (held && held.kind === 'torrao') return [held.tor && held.tor.graos ? 'Segure o clique para apertar os grãos entre os dedos.' : 'Segure o clique para apertar o torrão.', null, null];
      if (held && held.kind === 'punhado') return S.obs[held.letter][2] ? ['Clique na bacia ' + held.letter + ' (ou Q) para devolver o punhado.', null, 'band:' + held.letter] : ['Segure o clique e mova o mouse para os lados para esfregar.', null, null];
      if (session.active()) return [enx.active() ? 'Segure o clique para lavar e veja o que fica na placa.' : passar.active() ? 'Segure o clique e arraste a espátula para baixo.' : 'Segure o clique para mexer.', null, null];
      if (L.some(function (k) { return S.pro[k].shaken && !S.obs[k][5]; }) && !(held && held.kind === 'proveta')) return ['Passe o tempo (R) e veja a proveta clarear.', null, null];
      for (let n = 1; n <= TESTES.length; n++) {
        const k = falta(n);
        if (!k) continue;
        if (n < 3) return ['Pegue um punhado da bacia ' + k + ' e segure o clique para esfregar.', null, 'band:' + k];
        if (n === 3) return ['Clique no pote da amostra ' + k + ' para testar a resistência a seco.', null, 'pot:' + k];
        if (n === 4) {
          const c = S.cap[k], g = esp.carga;
          if (g) return ['Passe a espátula na faixa ' + g + ' da placa.', 'esp', 'placa'];
          if (c.agua < 1) return ['Com a pisseta, molhe o solo da cápsula ' + k + '.', 'pisseta', 'cap:' + k];
          return [c.mex < 1 ? 'Com a espátula, mexa o solo da cápsula ' + k + '.' : 'Pegue uma porção da cápsula ' + k + ' com a espátula.', 'esp', 'cap:' + k];
        }
        if (sujas().length) return ['Leve a placa ao tanque e lave, para ver o que fica grudado.', 'placa', 'pia'];
        if (S.pro[k].soil) return ['Pegue a proveta ' + k + ' e segure o clique para agitar.', null, 'pro:' + k];
        return ['Com a concha, leve solo da amostra ' + k + ' à proveta ' + k + '.', 'concha', IT.concha.load === k ? 'pro:' + k : 'band:' + k];
      }
      if (sujas().length) return ['Leve a placa ao tanque e lave, para ver o que fica grudado.', 'placa', 'pia'];
      return ['Abra o caderno (C) e diga qual amostra é arenosa, siltosa e argilosa.', null, 'caderno'];
    }
    const G = root.EduSolosSystems.guide(IT, next);
    function infoText(id) {
      const it = IT[id], st = sc.ST[id];
      if (it && it.kind === 'concha') return ['Concha', it.load ? 'Com um punhado da amostra ' + it.load + '.' : 'Vazia. Pega um punhado de uma amostra.'];
      if (it && it.kind === 'pisseta') return ['Pisseta', 'Água destilada para as três cápsulas.'];
      if (it && it.kind === 'torrao') return [it.name, 'Segure o clique para apertar entre os dedos.'];
      if (it && it.kind === 'punhado') return ['Punhado da amostra ' + it.letter, 'Segure o clique para esfregar e ver os grãos de perto.'];
      if (it && it.kind === 'esp') return [it.name, it.carga ? 'Com uma porção da amostra ' + it.carga + '. Passe na faixa ' + it.carga + ' da placa.' : 'Mexe o solo molhado nas cápsulas e passa na placa.'];
      if (it && it.kind === 'placa') return [it.name, sujas().length ? 'Com o rastro de ' + sujas().join(', ') + '. Lave no tanque.' : 'Uma faixa para o rastro de cada amostra.'];
      if (it && it.kind === 'proveta') return ['Proveta ' + it.letter, S.pro[it.letter].soil ? 'Com solo e 200 mL de água. Segure o clique para agitar.' : '200 mL de água. Ponha um punhado da amostra ' + it.letter + '.'];
      if (st && id.indexOf('pot:') === 0) return [st.name, P(st.letter).torrao ? 'Torrões secos da amostra ' + st.letter + '. Clique para pegar e segure para apertar.' : 'Grãos soltos da amostra ' + st.letter + ', sem torrões. Clique para pegar uma pitada e segure para apertar.'];
      if (st && id.indexOf('cap:') === 0) return [st.name, !S.cap[st.letter].agua ? 'Solo seco. Molhe com a pisseta.' : S.cap[st.letter].mex < 1 ? 'Molhado. Mexa com a espátula.' : 'Molhado por igual.'];
      if (st && st.letter) return [st.name, 'Clique para pegar um punhado; a concha também pega.'];
      if (st) return [st.name, ''];
      return ['', ''];
    }

    // ================================================= classificação
    function setCls(k, v) { if (S.done) return; S.cls[k] = v; cb.onCad(); }
    function conclude() {
      if (S.done) return 'ok';
      const miss = L.filter(function (k) { return !S.cls[k]; });
      if (miss.length) return 'Falta classificar a amostra ' + miss.join(' e ') + '.';
      const used = {};
      L.forEach(function (k) { used[S.cls[k]] = 1; });
      if (Object.keys(used).length < 3) return 'Cada amostra é de um solo diferente: há uma arenosa, uma siltosa e uma argilosa.';
      if (!S.warnLow && L.some(function (k) { return nDone(k) < 3; })) {
        S.warnLow = true;
        return 'Alguma amostra tem menos de 3 testes. Clique de novo para entregar mesmo assim.';
      }
      L.forEach(function (k) { if (nDone(k) < 3) S.issues.push('A amostra ' + k + ' foi classificada com menos de 3 testes.'); });
      S.done = true;
      log('Classificação: ' + L.map(function (k) { return k + ' ' + NOMES[S.cls[k]].toLowerCase(); }).join(', ') + '.');
      cb.onDone();
      return 'ok';
    }

    // botões do caderno (data-cad)
    function cadAction(a, v) { if (a === 'cls') { setCls(v[0], v[1]); return ''; } const r = conclude(); return r === 'ok' ? '' : r; }

    reset();
    return {
      cadAction: cadAction,
      reset: reset, getState: function () { return S; }, resolve: resolve, tap: tap, heldHoldKind: heldHoldKind,
      shakeStart: shakeStart, shakeEnd: shakeEnd,
      pickTor: pickTor, pickGraos: pickGraos, rubFim: rubFim, isPlaced: function (it) { return it === esp && !!esp.inC; }, returnTor: returnTor, squeeze: squeeze, squeezeEnd: squeezeEnd, pickPun: pickPun, rubOpen: rubOpen, rubDone: rubDone, putBack: putBack,
      advance: advance, rate: rate, tickReal: tickReal, clockInfo: clockInfo, timeSugs: timeSugs, hm: hm,
      steps: steps, issues: issues, session: session, peek: peek, next: G.next, hintText: G.hintText, guideTarget: G.guideTarget, infoText: infoText, setCls: setCls, conclude: conclude,
      proText: proText, nDone: nDone, setOrder: function (o) { order = o; }, PROPS: PROPS, TESTES: TESTES, NOMES: NOMES
    };
  }
  root.EduSolosTatRules = createTatRules;
})(this);
