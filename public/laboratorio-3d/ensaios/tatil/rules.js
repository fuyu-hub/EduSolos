// Ensaio 2, Identificação tátil-visual: as regras. Cinco testes, como o Samuel desenhou a partir do vídeo da
// UFOP (19/12/2026): cor e aspecto e tato no punhado esfregado (vista ampliada); plasticidade e dilatância na
// placa (solo e água em qualquer ordem, só observar; depois a pia, e a argila pede o pano); resistência do
// torrão seco (na mão, apertado); sedimentação na proveta.
// Nada fica escondido: cada ação tem o nome do teste no rótulo da mira. O caderno anota o que se observa,
// sem dizer o solo. O que cada solo faz em cada teste está em PROPS (valores de exemplo, para conferir).
(function (root) {
  const NOMES = { arenoso: 'Arenoso', siltoso: 'Siltoso', argiloso: 'Argiloso' };
  const PROPS = {
    arenoso: {
      visual: 'Cor clara, amarelada; grãos grandes que se veem a olho nu; sem torrões',
      tato: 'Áspero; os grãos prendem e soltam aos trancos ao esfregar', som: 'aspero',
      plast: 'Não forma pasta: os grãos se soltam e escorrem com a água',
      plastDil: 'A água entrou no solo na hora; os grãos não fizeram pasta e escorrem', lavagem: 'saiu toda com a água', res: 0, pano: false,
      torrao: false, forca: 0, secoTxt: 'Não forma torrão seco: os grãos escorrem entre os dedos',
      dilat: 'A água entrou no solo na hora; a superfície só escureceu', dilatK: 'entra',
      resumo: 'grãos visíveis e ásperos, a água entra e não faz pasta, não forma torrão seco e decanta em segundos'
    },
    siltoso: {
      visual: 'Marrom-claro e fosco; grãos finos que não se distinguem; algumas raízes finas',
      tato: 'Macio e sedoso; desliza com pouca resistência', som: 'suave',
      plast: 'Pasta pouco plástica, que racha e se esfarela ao espalhar',
      plastDil: 'A água aflorou na superfície, brilhante; pasta pouco plástica, que racha', lavagem: 'saiu com a água, deixando um resíduo leve', res: 0.25, pano: false,
      torrao: true, forca: 0.3, secoTxt: 'Quebrou com pouca força e virou pó',
      dilat: 'A água aflorou na superfície, brilhante, e o solo desmanchou mais líquido', dilatK: 'aflora',
      resumo: 'sedoso ao tato, pasta que racha, torrão seco que vira pó, a água aflora e clareia em minutos'
    },
    argiloso: {
      visual: 'Avermelhado escuro e uniforme, muito fino; forma torrões firmes',
      tato: 'Muito fino, como talco; desliza quase sem resistência', som: 'nenhum',
      plast: 'Pasta lisa e plástica, que se espalha como massa',
      plastDil: 'A água ficou por cima, turva nas bordas; pasta lisa e plástica, como massa', lavagem: 'a água não tirou; só saiu com o pano', res: 0.85, pano: true,
      torrao: true, forca: 0.92, secoTxt: 'Resistiu à pressão dos dedos sem quebrar (resistência seca muito alta)',
      dilat: 'A água ficou por cima, turva nas bordas; o solo quase não mudou', dilatK: 'fica',
      resumo: 'fino como talco, pasta plástica que só sai com o pano, torrão seco muito resistente e proveta turva por horas'
    }
  };
  // tamanhos de grão na proveta: [fração, velocidade de queda em cm/h]
  const QUEDA = {
    arenoso: [[0.88, 30000], [0.12, 9000]],
    siltoso: [[0.4, 900], [0.5, 270], [0.1, 150]],
    argiloso: [[0.1, 300], [0.35, 6], [0.55, 0.9]]
  };
  const TESTES = ['Cor e aspecto', 'Tato, a seco', 'Plasticidade e dilatância', 'Resistência a seco', 'Sedimentação na proveta'];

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
    function reset() {
      const ids = shuffle();
      sc.placa.prato.reset();
      Object.assign(S, {
        slots: { A: ids[0], B: ids[1], C: ids[2] }, h: 0, logs: [], issues: [], done: false,
        obs: { A: {}, B: {}, C: {} },
        // placa: limpa; molhada (só água); solo (em trabalho); pronta (já observada); residuo (pede o pano)
        // sac: segundos sacudindo com a água no ponto; aviso: já avisou que encharcou
        placa: { st: 'limpa', s: null, sac: 0, aviso: false, pend: false },
        pro: { A: {}, B: {}, C: {} },
        cls: { A: null, B: null, C: null }, warnLow: false
      });
      sc.applySlots(S.slots);
      IT.concha.load = null; IT.concha.show();
      IT.torrao.g.visible = false; IT.torrao.tor = null; IT.punhado.g.visible = false;
      showPlaca(); showPro();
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
      if (it) { const p = sc.posOf(it); return [p[0], p[1], p[2] + (it.kind === 'placa' ? 1.5 : it.lip) + (dz || 0)]; }
      const a = sc.ST[tg].anchor; return [a[0], a[1], a[2] + (dz || 0)];
    }
    function regrab(it) { cb.onRegrab(it); }

    // ================================================= a placa de cerâmica
    // O solo e a água são simulados (engine/soil-plate.js). A pessoa molha onde e quanto quer, amassa com a espátula e
    // sacode a placa. A observação sai quando o solo foi molhado, amassado no ponto e sacudido.
    const PR = sc.placa.prato, PLT = root.EduSolosSoilPlate, SYS = root.EduSolosSystems;
    const MIN = { sat: 0.45, pasta: 0.45, sac: 2 };
    function showPlaca() { sc.placa.res.visible = S.placa.st === 'residuo'; }
    function placaCentro() { const p = sc.posOf(IT.placa); return [p[0], p[1], p[2] + sc.placa.topZ]; }
    function porSolo(k, x, z, v) {
      const pl = S.placa;
      if (!pl.s) { const id = S.slots[k]; pl.s = k; PR.setSoil(id, sc.soilCol(id), sc.soilTex[id]); sc.placa.resM.color.copy(sc.soilCol(id)); }
      pl.st = 'solo'; PR.addSoil(x, z, v); showPlaca();
    }
    // na argila a água fica por cima: vale a que entrou ou a que está pronta para ser amassada
    function agua(q) { return Math.max(q.sat / MIN.sat, q.solo > 5 ? q.livre / (0.25 * q.solo) : 0); }
    function feito() { const q = PR.stats(), pl = S.placa; return { agua: agua(q) >= 1, pasta: q.pasta >= MIN.pasta, sac: pl.sac >= MIN.sac, q: q }; }
    // molhando: a borda acende até o solo ter água bastante. amassando: até virar pasta
    function molharGauge() {
      const q = PR.stats(), g = SYS.dose(agua(q), 1, 99, q.solo < 5 ? 'Água na placa' : q.sat < 0.3 && agua(q) >= 1 ? 'Água por cima do solo' : PLT.estado(q));
      if (q.solo < 5) { g.k = 0; g.z = ''; }
      if (q.excesso > 0.9) { g.z = 'alto'; g.label = 'Água demais'; }
      if (g.z === 'ok') g.pronto = 'Já tem água bastante. Agora amasse com a espátula.';
      return g;
    }
    function amassarGauge() {
      const q = PR.stats(), f = feito();
      if (!f.agua) return { t: PLT.estado(q), label: 'Falta água para amassar', k: 0, z: '', pronto: 'Falta água: volte com a pisseta.' };
      const g = SYS.dose(q.pasta, MIN.pasta, 9, Math.round(Math.min(1, q.pasta / MIN.pasta) * 100) + ' %', 'Amassado');
      if (g.z === 'ok') g.pronto = 'Pasta pronta. Agora pegue a placa e sacuda.';
      return g;
    }
    function tickPlaca(dt) {
      PR.step(dt);
      const pl = S.placa;
      if (pl.st !== 'solo') return;
      const f = feito();
      if (!pl.aviso && f.q.excesso > 0.9 && f.q.pasta > 0.1) { pl.aviso = true; hud.toast('Água demais: o solo virou lama. Ponha mais solo da mesma amostra ou continue amassando.'); }
      if (!f.agua || !f.pasta || !f.sac) return;
      const p = P(pl.s);
      pl.st = 'pronta'; pl.pend = true;
      hud.showInfo(['Amostra ' + pl.s + ': plasticidade e dilatância', p.plastDil + '. Leve a placa à pia para lavar.'], 8);
      rec(pl.s, 3, p.plastDil);
    }
    const surf = SYS.surface({ T: sc.mats.T, an: an, sc: sc, sound: function (k, a) { cb.sound(k, a); }, toast: function (t, k) { hud.toast(t, k); },
      onFocus: function (p) { cb.onFocus(p); }, onGauge: function (g) { cb.onGauge(g); }, onEnd: regrab });
    const session = SYS.sessions([surf]);
    function vista(label) { const c = placaCentro(); return { label: label, eye: [c[0] + 3, c[1] + 30, c[2] + 50], at: [c[0] + 3, c[1] + 1, c[2]] }; }
    // pisseta: o frasco fica à direita da placa, com o bico virado para ela, e o jato cai onde está o cursor
    function molhar(it) {
      const c = placaCentro(), TILT = 0.3;
      surf.open({
        tool: it, center: c, R: PR.R - 1, focus: vista('Segure o clique para molhar'), height: PR.height, snd: 'agua', sndA: 'corre', gauge: molharGauge,
        pose: function (h, p) { h.g.rotation.set(0, Math.PI, -TILT); h.g.position.set(c[0] + 23 + (p[0] - c[0]) * 0.4, sc.Z + 3, c[1] + (p[1] - c[1]) * 0.6); },
        act: function (x, z, vx, vz, dt) {
          an.pourStream(an.lipW(it), [c[0] + x, c[1] + z, c[2] + PR.height(x, z)], 0.5, { color: '#bce4ff', radius: 0.16, opacity: 0.6, arc: 2 });
          PR.addWater(x, z, 7 * dt);
          if (S.placa.st === 'limpa') { S.placa.st = 'molhada'; showPlaca(); }
        },
        msg: { start: 'Segure o clique para jogar água aos poucos. O cursor escolhe onde.' }
      });
    }
    // espátula: a ponta segue o cursor; segurando, amassa
    function amassar(it) {
      const c = placaCentro();
      let alt = 2.6, rol = 0, ult = [c[0], c[1]];
      surf.open({
        tool: it, center: c, R: PR.R - 1.4, focus: vista('Segure o clique e mova para amassar'), height: function () { return 0; }, snd: 'rub', sndA: 'pasta', gauge: amassarGauge,
        // o cabo sai para a direita, para não cobrir o solo; a lâmina deita um pouco para o lado em que vai
        pose: function (h, p, on, dt) {
          const L = 7.6, tl = 0.42, ya = -0.55, k = Math.min(1, (dt || 0) * 10);
          alt += ((on ? 0.25 : 2.6) - alt) * (dt ? k : 1);
          const vx = dt ? (p[0] - ult[0]) / dt : 0, vz = dt ? (p[1] - ult[1]) / dt : 0; ult = [p[0], p[1]];
          rol += ((on ? Math.max(-0.4, Math.min(0.4, (vz * 0.8 - vx * 0.5) * 0.02)) : 0) - rol) * k;
          h.g.rotation.set(0, ya + rol * 0.35, tl); h.g.rotateX(rol);
          h.g.position.set(p[0] + L * Math.cos(tl) * Math.cos(ya), c[2] + alt + L * Math.sin(tl) - 0.5, p[1] - L * Math.cos(tl) * Math.sin(ya));
        },
        act: function (x, z, vx, vz, dt) { PR.stir(x, z, vx, vz, dt); },
        msg: { start: 'Segure o clique e mova o mouse para amassar o solo com a água.' }
      });
    }
    // sacudir a placa na mão: no silte a água aflora, brilhante
    const VIU = { entra: 'A água já entrou no solo', aflora: 'A água aflorou', fica: 'A água ficou por cima' };
    function sacudir(dt) {
      PR.shake(dt);
      const f = feito();
      if (!f.agua) return { t: 'Falta água', label: 'Molhe com a pisseta antes', k: 0, z: '' };
      if (!f.pasta) return { t: 'Falta amassar', label: 'Use a espátula antes', k: 0, z: '' };
      S.placa.sac += dt;
      const ok = S.placa.sac >= MIN.sac;
      return SYS.dose(S.placa.sac, MIN.sac, 1e9, ok ? VIU[P(S.placa.s).dilatK] : 'Sacudindo', ok ? 'Solte o clique' : 'Olhe a superfície');
    }
    // lavar a placa na pia: sobe acima da cuba em arco limpo, inclina sob o jato com zoom suave e volta à bancada
    function lavar(it) {
      const pl = S.placa, k = pl.s, p = k ? P(k) : null;
      const a = sc.ST.pia.anchor, p0 = sc.posOf(it);
      const pos = [a[0], a[1] + 2.5, sc.Z + 6.5];
      let aguaTocou = false;
      an.seq([
        [0.42, function (u) {
          const e = an.sm(u), arc = Math.sin(Math.PI * u) * 14;
          sc.setPos(it, an.lerp(p0[0], pos[0], e), an.lerp(p0[1], pos[1], e), an.lerp(p0[2], pos[2], e) + arc);
          it.g.rotation.set(0.28 * e, 0, 0);
        }],
        [1.45, function (u) {
          sc.jet.visible = true;
          if (!aguaTocou && cb.sound) { aguaTocou = true; cb.sound('agua', 'torneira'); }
          sc.setPos(it, pos[0] + Math.sin(u * 10) * 1.4, pos[1] + Math.cos(u * 8) * 0.8, pos[2]);
          it.g.rotation.set(0.28, 0, Math.sin(u * 12) * 0.08);
          PR.wash(0.016);
        }],
        [0.26, function (u) {
          sc.jet.visible = false;
          const e = an.sm(u);
          sc.setPos(it, pos[0], pos[1], pos[2] + 10 * e);
          it.g.rotation.set(0.28 * (1 - e), 0, 0);
        }]
      ], function () {
        sc.jet.visible = false;
        const wet = PR.stats().livre + PR.stats().poros > 1 || pl.pend;
        PR.reset();
        if (p && wet && p.pano) {
          pl.st = 'residuo'; showPlaca(); sc.placa.resM.opacity = 0.65;
          hud.toast('A água não tirou: a argila ficou grudada na placa. Pegue o pano e passe na placa.', 'ok');
        } else {
          if (p && wet && p.res > 0) hud.toast('Saiu com a água, mas ficou um resíduo leve que a água leva aos poucos.', 'ok');
          else hud.toast('Placa limpa.', 'ok');
          pl.st = 'limpa'; showPlaca();
        }
        if (k && pl.pend) { rec(k, 3, p.plastDil + '; na lavagem, ' + p.lavagem); pl.pend = false; }
        if (pl.st === 'limpa') pl.s = null;
        pl.sac = 0; pl.aviso = false;
        an.glide(it, it.home0, [0, 0, 0], 0.38, function () { if (cb.sound) cb.sound('ceramica'); });
      });
    }
    // o pano vai até a placa, limpa em zigue-zague com zoom suave e volta à bancada
    function panoLimpa(it) {
      const pl = S.placa, c = sc.posOf(IT.placa), p0 = sc.posOf(it);
      let panoTocou = false;
      an.seq([
        [0.32, function (u) {
          const e = an.sm(u);
          sc.setPos(it, an.lerp(p0[0], c[0] - 6.5, e), an.lerp(p0[1], c[1] - 5.2, e), an.lerp(p0[2], c[2] + 1.3, e) + Math.sin(Math.PI * u) * 5);
          it.g.rotation.set(0, 0, 0);
        }],
        [1.35, function (u) {
          const zigX = Math.sin(u * Math.PI * 6) * 7.2;
          const zigY = an.lerp(-5.2, 5.2, u);
          sc.setPos(it, c[0] + zigX, c[1] + zigY, c[2] + 1.3);
          it.g.rotation.set(0, Math.cos(u * Math.PI * 6) * 0.22, 0);
          sc.placa.resM.opacity = 0.65 * (1 - u);
          if (!panoTocou && cb.sound) { panoTocou = true; cb.sound('pano'); }
        }]
      ], function () {
        it.g.rotation.set(0, 0, 0);
        pl.st = 'limpa'; pl.s = null; showPlaca();
        hud.toast('O pano tirou a película de argila. Placa limpa.', 'ok');
        if (cb.onReturn) cb.onReturn(it); else regrab(it);
      });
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
        pv.sed.visible = !!st.soil;
        const tb = proTurb(pv.k);
        const settled = 1 - tb, kind = P(pv.k).dilatK, c = col(pv.k), t = tempo(pv.k), ativa = st.shaking || st.t0 != null;
        const ck = !ativa ? 'x' : st.shaking ? 's' : Math.round(t * 7200);   // só redesenha quando muda
        if (pv.ck !== ck) { pv.ck = ck; pv.setTurb(function (z) { return !ativa ? 0 : st.shaking ? 1 : c.at(z, t); }); }
        const baseH = st.t0 == null && !st.shaking ? 1.6 : (kind === 'entra' ? 1.6 + 1.55 * settled : kind === 'aflora' ? 1.2 + 0.95 * settled : 0.85 + 0.65 * settled);
        pv.sed.scale.y = baseH;
        pv.sed.position.y = 1.05 + baseH * 0.5;
        if (pv.sedTop) {
          // camada fina superior (evidente no silte e gradual na argila após decantação)
          const topH = (st.t0 != null && !st.shaking) ? (kind === 'aflora' ? 0.95 * settled : kind === 'fica' ? 0.8 * settled : 0.18 * settled) : 0;
          pv.sedTop.visible = !!(st.soil && topH > 0.08);
          if (pv.sedTop.visible) {
            pv.sedTop.scale.y = topH;
            pv.sedTop.position.y = 1.05 + baseH + topH * 0.5;
          }
        }
        pv.stop.visible = !!st.shaking;
        if (st.t0 != null) {
          const dt = S.h - st.t0, tc = col(pv.k).clearTime(0.08);
          if (dt >= Math.min(tc, 0.25)) {
            const tx = proText(pv.k);
            if (S.obs[pv.k][5] !== tx) rec(pv.k, 5, tx);   // só quando o texto muda, não a cada quadro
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
      const wp = tr.m.getWorldPosition(new sc.mats.T.Vector3());
      it.mesh.geometry = tr.m.geometry; it.mesh.material = tr.mat; it.mesh.rotation.copy(tr.m.rotation);
      it.mesh.position.set(0, 0, 0); it.mesh.scale.setScalar(1.15);
      tr.glow.visible = false;
      it.tor = tr; it.letter = tr.k; it.name = 'Torrão seco da amostra ' + tr.k;
      it.g.position.copy(wp); it.g.rotation.set(0, 0, 0); it.g.visible = true;
      tr.m.visible = false;
      return it;
    }
    function dropTor(it) { it.g.visible = false; it.tor = null; sc.setPos(it, it.home0[0], it.home0[1], it.home0[2]); }
    // volta à bacia: o torrão desliza da mão até o lugar dele
    function returnTor(it, done) {
      const tr = it.tor;
      if (!tr) { dropTor(it); if (done) done(); return; }
      it.tor = null;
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
      const c = it.mesh.getWorldPosition(new sc.mats.T.Vector3());
      dropTor(it);
      const silt = S.slots[k] === 'siltoso';
      sc.bits.forEach(function (b, i) {
        b.visible = silt ? i >= 3 : i < 5;
        b.material.map = sc.soilTex[S.slots[k]]; b.material.needsUpdate = true;
        b.position.copy(c); b.userData.v = [(Math.random() - 0.5) * 14, 3 + Math.random() * 5, (Math.random() - 0.5) * 8];
      });
      an.anim(0.9, function (u) {
        sc.bits.forEach(function (b) { if (!b.visible) return; const v = b.userData.v; b.position.set(c.x + v[0] * u, c.y + v[1] * u - 40 * u * u, c.z + v[2] * u); });
      }, function () { sc.bits.forEach(function (b) { b.visible = false; }); });
      hud.toast('O torrão esfarelou com pouca força e virou pó.', 'ok');
      rec(k, 4, p.secoTxt);
    }
    // apertar o torrão que está na mão: silte quebra e vira pó; argila resiste e NÃO quebra
    function squeeze(it, dt, u, t) {
      if (!it.tor || it.tor.broken) return false;
      const k = it.letter, p = P(k), f = Math.min(u, 1), clay = S.slots[k] === 'argiloso';
      const jit = (clay ? 0.18 : 0.05) * f;
      it.mesh.position.set(Math.sin(t * 61) * jit, Math.sin(t * 47) * jit, 0);
      it.mesh.scale.set(1.15 + (clay ? 0.03 : 0.08) * f, 1.15 - (clay ? 0.04 : 0.12) * f, 1.15 + (clay ? 0.03 : 0.08) * f);
      if (u >= p.forca) {
        if (clay) {
          it.mesh.position.set(0, 0, 0); it.mesh.scale.setScalar(1.15);
          hud.toast('O torrão resistiu à força dos dedos e não quebrou (resistência seca muito alta).', 'ok');
          rec(k, 4, p.secoTxt);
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
      it.g.position.set(wp.x, wp.y + 6, wp.z); it.g.rotation.set(0, 0, 0); it.g.visible = true;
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
    // o punhado vai até a placa e cai nela (a mão fica vazia)
    function dropPun(it, done) {
      const c = sc.posOf(IT.placa), p0 = sc.posOf(it);
      an.seq([
        [0.3, function (u) { const e = an.sm(u); sc.setPos(it, an.lerp(p0[0], c[0], e), an.lerp(p0[1], c[1], e), an.lerp(p0[2], c[2] + 4, e)); }],
        [0.2, function (u) { sc.setPos(it, c[0], c[1], c[2] + 4 - 3 * u); it.g.scale.set(1 + 0.6 * u, 1 - 0.6 * u, 1 + 0.6 * u); }]
      ], function () {
        it.g.visible = false; it.g.scale.set(1, 1, 1); sc.setPos(it, it.home0[0], it.home0[1], it.home0[2]);
        if (cb.sound) cb.sound('solo', S.slots[it.letter]);
        if (done) done();
      });
    }
    // a vista ampliada abre: a cor e o tamanho dos grãos já contam como cor e aspecto
    function rubOpen(it) { const k = it.letter, p = P(k); rec(k, 1, p.visual); }
    // depois de esfregar o bastante, o tato fica anotado
    function rubDone(it) {
      const k = it.letter, p = P(k);
      if (!S.obs[k][2]) hud.showInfo(['Amostra ' + k + ' esfregada a seco', p.tato + '.'], 6);
      rec(k, 2, p.tato);
    }

    // ================================================= o que acontece ao usar um objeto num alvo
    function placaState() { return S.placa.st; }
    function podeSolo(k) { const pl = S.placa; return pl.st === 'limpa' || pl.st === 'molhada' || (pl.st === 'solo' && pl.s === k && PR.stats().solo < 140); }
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
        if (tg === 'placa') {
          const kk = it.letter;
          if (podeSolo(kk)) return { label: 'Pôr o punhado na placa', go: function () { dropPun(it, function () { porSolo(kk, 0, 0, 55); }); } };
          return { label: 'Lave a placa antes', msg: 'A placa está suja. Leve a placa à pia para lavar antes de pôr outra amostra.' };
        }
        if (tg.indexOf('pro:') === 0) return { label: 'Use a concha', msg: 'Para levar solo à proveta, use a concha.' };
        return { label: 'Punhado da amostra ' + it.letter, msg: 'Segure o clique para esfregar o punhado, ou devolva à bacia ' + it.letter + ' (Q).' };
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
        if (!c) return tg === 'placa' || tg.indexOf('pro:') === 0 ? { label: 'A concha está vazia', msg: 'Pegue antes um punhado de uma das amostras (A, B ou C).' } : null;
        if (tg === 'placa') {
          if (podeSolo(c)) return { label: S.placa.s ? 'Pôr mais solo na placa' : 'Pôr solo na placa', go: function () {
            let v0 = 0;
            an.pourTo(it, top('placa'), { lot: S.slots[c], dur: 0.8, onProgress: function (u) { porSolo(c, 0, 0, 55 * (u - v0)); v0 = u; }, mid: function () { it.load = null; it.show(); }, done: function () { regrab(it); } });
          } };
          return { label: 'Lave a placa antes', msg: 'A placa está suja. Leve a placa à pia para lavar antes de pôr outra amostra.' };
        }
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
        if (tg === 'placa') {
          if (placaState() === 'residuo') return { label: 'Passe o pano', msg: 'A placa está com argila grudada. Passe o pano antes.' };
          return { label: 'Molhar aos poucos', go: function () { molhar(it); } };
        }
        if (tg.indexOf('pro:') === 0) return { label: 'A proveta já tem água', msg: 'As provetas já estão com 200 mL de água.' };
        if (tg.indexOf('band:') === 0 || tg.indexOf('tor:') === 0) return { label: 'Não molhe a amostra', msg: 'A água vai na placa. As amostras ficam secas.' };
        return null;
      }
      if (it.kind === 'placa') {
        if (tg === 'pia') {
          if (S.placa.st === 'limpa') return { label: 'A placa já está limpa', msg: 'A placa já está limpa. Devolva ao lugar (Q) ou solte na bancada.' };
          if (S.placa.st === 'residuo') return { label: 'Passe o pano', msg: 'A água não tira essa película. Pegue o pano e passe na placa.' };
          return { label: 'Lavar a placa na pia', go: function () { lavar(it); } };
        }
        return null;
      }
      if (it.kind === 'esp') {
        if (tg !== 'placa') return null;
        if (S.placa.st !== 'solo' && S.placa.st !== 'pronta') return { label: 'Ponha solo antes', msg: 'Ponha solo na placa antes de amassar.' };
        return { label: 'Amassar o solo', go: function () { amassar(it); } };
      }
      if (it.kind === 'pano') {
        if (tg === 'placa') {
          if (S.placa.st === 'residuo') return { label: 'Passar o pano na placa', go: function () { panoLimpa(it); } };
          if (S.placa.st === 'limpa') return { label: 'A placa já está limpa', msg: 'A placa já está limpa.' };
          return { label: 'Lave na pia antes', msg: 'Lave a placa na pia primeiro; o pano é para o que a água não tira.' };
        }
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
      if (tg === 'pia') { hud.showInfo(['Pia', 'Leve a placa até aqui para lavar.'], 5); return true; }
      if (tg && tg.indexOf('pot:') === 0) {
        const k = sc.ST[tg].letter, p = P(k);
        if (!p.torrao) {
          rec(k, 4, p.secoTxt);
          hud.showInfo(['Amostra ' + k + ': grãos soltos (sem torrões)', 'Não forma torrão seco: os grãos escorrem entre os dedos.'], 6);
          return true;
        }
      }
      return false;
    }
    // segurar o clique com algo na mão
    function heldHoldKind(it, tg) {
      if (!it) return null;
      if (it.kind === 'placa' && tg !== 'pia' && (S.placa.st === 'solo' || S.placa.st === 'pronta')) return { k: 'sacudir', dur: 2, label: 'sacudir a placa' };
      if (it.kind === 'proveta' && S.pro[it.letter].soil) return tg === 'suporte' ? null : { k: 'agitar', dur: 1.2, label: 'agitar' };
      if (it.kind === 'torrao' && it.tor && !it.tor.broken) return { k: 'apertar', dur: 2.4, label: 'apertar' };
      if (it.kind === 'punhado') return { k: 'esfregar', dur: 2.2, label: 'esfregar' };
      return null;
    }

    // ================================================= tempo
    function advance(dh) { S.h += dh; showPro(); }
    // com uma proveta decantando, o relógio anda devagar; e um salto de tempo é visto acontecer, em vez de escurecer a tela
    function decantando() { return L.filter(function (k) { return S.pro[k].t0 != null && proTurb(k) >= 0.02; }); }
    function rate(r) { return decantando().length ? 10 / 3600 : r; }
    function lapse(dh) {
      if (!decantando().length || dh > 12) return null;
      const a = sc.ST.suporte.anchor;
      return { secs: Math.max(9, Math.min(15, 9 + Math.log(1 + dh) * 3.5)), focus: { label: 'O tempo está passando', eye: [a[0] + 2, a[1] + 62, a[2] + 24], at: [a[0] + 2, a[1], a[2] + 15] } };
    }
    function tickReal(dt) { tickPlaca(dt); session.tick(dt); advance(dt / 3600); }
    function clockInfo() {
      const rows = [];
      L.forEach(function (k) { if (S.pro[k].t0 != null) rows.push(['Proveta ' + k, proTurb(k) < 0.08 ? 'clara' : 'turva']); });
      return { h: S.h, rows: rows };
    }
    function timeSugs() {
      const out = [];
      if (L.some(function (k) { return S.pro[k].t0 != null && proTurb(k) >= 0.08; })) out.push(['Até 15 min nas provetas', 0.25], ['Algumas horas', 4]);
      return out;
    }

    // ================================================= passo a passo, dica e problemas
    function count(n) { return L.filter(function (k) { return S.obs[k][n]; }).length; }
    const STEPS = ['Pegar um punhado de cada bacia e observar cor e aspecto', 'Esfregar o punhado entre os dedos',
      'Molhar, amassar e sacudir o solo na placa e lavar na pia', 'Apertar um torrão seco de cada amostra', 'Pôr solo nas provetas, agitar e esperar decantar'];
    function steps() {
      return root.EduSolosSystems.steps(STEPS.map(function (t, i) { return [t, count(i + 1), 3]; })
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
      const pl = S.placa, falta = function (n) { return L.filter(function (q) { return !S.obs[q][n]; })[0]; };
      const comSolo = function (k, alvo) { return IT.concha.load ? alvo : 'band:' + k; };
      if (held && held.kind === 'torrao') return ['Segure o clique para apertar o torrão.', null, null];
      if (held && held.kind === 'punhado') return S.obs[held.letter][2] ? ['Clique na bacia ' + held.letter + ' (ou Q) para devolver o punhado.', null, 'band:' + held.letter] : ['Segure o clique e mova o mouse para os lados para esfregar.', null, null];
      if (session.active()) return ['Segure o clique e mova o mouse sobre a placa.', null, null];
      if (pl.st === 'pronta') return ['Leve a placa à pia para lavar e ver se a amostra ' + pl.s + ' gruda.', 'placa', 'pia'];
      if (pl.st === 'residuo') return ['Passe o pano na placa para tirar a argila grudada.', 'pano', 'placa'];
      if (pl.st === 'molhada') return ['Com a concha, ponha solo na placa molhada.', 'concha', comSolo(falta(3) || 'A', 'placa')];
      if (pl.st === 'solo') {
        const f = feito();
        if (!f.agua) return ['Com a pisseta, molhe o solo aos poucos.', 'pisseta', 'placa'];
        if (!f.pasta) return ['Com a espátula, amasse o solo com a água.', 'esp', 'placa'];
        return ['Pegue a placa e segure o clique para sacudir. Veja se a água aflora.', 'placa', null];
      }
      if (L.some(function (k) { return S.pro[k].shaken && !S.obs[k][5]; }) && !(held && held.kind === 'proveta')) return ['Passe o tempo (R) e veja a proveta clarear.', null, null];
      for (let n = 1; n <= TESTES.length; n++) {
        const k = falta(n);
        if (!k) continue;
        if (n < 3) return ['Pegue um punhado da bacia ' + k + ' e segure o clique para esfregar.', null, 'band:' + k];
        if (n === 3) return ['Com a concha, ponha solo da amostra ' + k + ' na placa.', 'concha', comSolo(k, 'placa')];
        if (n === 4) return ['Clique no pote da amostra ' + k + ' para testar a resistência a seco.', null, 'pot:' + k];
        if (S.pro[k].soil) return ['Pegue a proveta ' + k + ' e segure o clique para agitar.', null, 'pro:' + k];
        return ['Com a concha, leve solo da amostra ' + k + ' à proveta ' + k + '.', 'concha', IT.concha.load === k ? 'pro:' + k : 'band:' + k];
      }
      return ['Abra o caderno (C) e diga qual amostra é arenosa, siltosa e argilosa.', null, 'caderno'];
    }
    const G = root.EduSolosSystems.guide(IT, next);
    function infoText(id) {
      const it = IT[id], st = sc.ST[id];
      if (it && it.kind === 'concha') return ['Concha', it.load ? 'Com um punhado da amostra ' + it.load + '.' : 'Vazia. Pega um punhado de uma amostra.'];
      if (it && it.kind === 'pisseta') return ['Pisseta', 'Água destilada para a placa.'];
      if (it && it.kind === 'esp') return ['Espátula', 'Leve à placa para amassar o solo com a água.'];
      if (it && it.kind === 'pano') return ['Pano', 'Tira da placa o que a água não tira.'];
      if (it && it.kind === 'torrao') return ['Torrão seco da amostra ' + it.letter, 'Segure o clique para apertar.'];
      if (it && it.kind === 'punhado') return ['Punhado da amostra ' + it.letter, 'Segure o clique para esfregar e ver os grãos de perto.'];
      if (it && it.kind === 'placa') return ['Placa de cerâmica', ({ limpa: 'Limpa e seca.', molhada: 'Molhada. Ponha solo com a concha.', solo: 'Com a amostra ' + S.placa.s + '. Molhe, amasse e segure o clique para sacudir.', pronta: 'Com a amostra ' + S.placa.s + ' já observada. Lave na pia.', residuo: 'Com argila grudada. Passe o pano.' })[S.placa.st]];
      if (it && it.kind === 'proveta') return ['Proveta ' + it.letter, S.pro[it.letter].soil ? 'Com solo e 200 mL de água. Segure o clique para agitar.' : '200 mL de água. Ponha um punhado da amostra ' + it.letter + '.'];
      if (st && id.indexOf('pot:') === 0) return [st.name, P(st.letter).torrao ? 'Torrões secos da amostra ' + st.letter + '. Clique para pegar e segure para apertar.' : 'Grãos soltos da amostra ' + st.letter + ' (sem torrões). Clique para registrar.'];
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
      pickTor: pickTor, returnTor: returnTor, squeeze: squeeze, squeezeEnd: squeezeEnd, pickPun: pickPun, rubOpen: rubOpen, rubDone: rubDone, putBack: putBack,
      advance: advance, rate: rate, lapse: lapse, tickReal: tickReal, clockInfo: clockInfo, timeSugs: timeSugs, hm: hm,
      steps: steps, issues: issues, session: session, sacudir: sacudir, peek: peek, next: G.next, hintText: G.hintText, guideTarget: G.guideTarget, infoText: infoText, setCls: setCls, conclude: conclude,
      proText: proText, nDone: nDone, setOrder: function (o) { order = o; }, PROPS: PROPS, TESTES: TESTES, NOMES: NOMES
    };
  }
  root.EduSolosTatRules = createTatRules;
})(this);
