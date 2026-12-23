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
      proTau: 1.2 / 3600,
      dilat: 'A água entrou no solo na hora; a superfície só escureceu', dilatK: 'entra',
      resumo: 'grãos visíveis e ásperos, a água entra e não faz pasta, não forma torrão seco e decanta em segundos'
    },
    siltoso: {
      visual: 'Marrom-claro e fosco; grãos finos que não se distinguem; algumas raízes finas',
      tato: 'Macio e sedoso; desliza com pouca resistência', som: 'suave',
      plast: 'Pasta pouco plástica, que racha e se esfarela ao espalhar',
      plastDil: 'A água aflorou na superfície, brilhante; pasta pouco plástica, que racha', lavagem: 'saiu com a água, deixando um resíduo leve', res: 0.25, pano: false,
      torrao: true, forca: 0.3, secoTxt: 'Quebrou com pouca força e virou pó',
      proTau: 3 / 60,
      dilat: 'A água aflorou na superfície, brilhante, e o solo desmanchou mais líquido', dilatK: 'aflora',
      resumo: 'sedoso ao tato, pasta que racha, torrão seco que vira pó, a água aflora e clareia em minutos'
    },
    argiloso: {
      visual: 'Avermelhado escuro e uniforme, muito fino; forma torrões firmes',
      tato: 'Muito fino, como talco; desliza quase sem resistência', som: 'nenhum',
      plast: 'Pasta lisa e plástica, que se espalha como massa',
      plastDil: 'A água ficou por cima, turva nas bordas; pasta lisa e plástica, como massa', lavagem: 'a água não tirou; só saiu com o pano', res: 0.85, pano: true,
      torrao: true, forca: 0.92, secoTxt: 'Resistiu à pressão dos dedos sem quebrar (resistência seca muito alta)',
      proTau: 2.5,
      dilat: 'A água ficou por cima, turva nas bordas; o solo quase não mudou', dilatK: 'fica',
      resumo: 'fino como talco, pasta plástica que só sai com o pano, torrão seco muito resistente e proveta turva por horas'
    }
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
      Object.assign(S, {
        slots: { A: ids[0], B: ids[1], C: ids[2] }, h: 0, logs: [], done: false,
        obs: { A: {}, B: {}, C: {} },
        // placa: limpa; molhada; com solo seco; mistura (observar); pasta; com resíduo (pede o pano)
        placa: { st: 'limpa', s: null, k: 0, ordem: null, agua: 0, pend: false },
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
    // estados: limpa; molhada (só água); seco (solo seco); mistura (a água e o solo se encontrando, só observar);
    // pasta (o que ficou da mistura, mostra a plasticidade); residuo (argila grudada depois da pia, pede o pano)
    function showPlaca() {
      const pl = S.placa, v = sc.placa, id = pl.s ? S.slots[pl.s] : null;
      v.dry.visible = pl.st === 'seco' || pl.st === 'mistura';
      v.heap.visible = false;
      v.wet.visible = pl.st === 'pasta' || (pl.st === 'mistura' && pl.ordem === 'soloNaAgua');
      v.water.visible = pl.st === 'molhada' || pl.st === 'mistura' || (pl.st === 'pasta' && pl.agua > 0);
      v.turb.visible = pl.st === 'mistura' || (pl.st === 'pasta' && pl.agua > 0);
      v.res.visible = pl.st === 'residuo';
      if (id) {
        sc.paint(v.dry.material, id);
        v.wetM.map = sc.wetTex[id]; v.wetM.needsUpdate = true;
        v.resM.color.copy(sc.soilCol(id));
        v.turbM.color.copy(sc.soilCol(id));
        v.wetM.shininess = id === 'argiloso' ? 60 : id === 'siltoso' ? 14 : 4;
        v.wetM.specular.setScalar(id === 'argiloso' ? 0.35 : 0.06);
      }
      if (pl.st === 'seco') { v.dry.material.color.setScalar(1); const r = 2 + 7.5 * pl.k; v.dry.scale.set(r, 1, r * 0.85); }
      if (pl.st === 'pasta') { v.wet.scale.set(9, 1, 7.2); if (pl.agua > 0) { v.waterM.opacity = pl.agua; v.water.scale.set(9.4, 1, 8); } }
      if (pl.st === 'molhada') { v.water.scale.set(9, 1, 9); v.waterM.opacity = 0.45; }
    }
    // solo seco na placa: o monte que caiu da concha se abre (é o primeiro passo da plasticidade e dilatância)
    function spreadDry(k, done) {
      const pl = S.placa;
      pl.st = 'seco'; pl.s = k; pl.k = 0; showPlaca();
      if (cb.sound) cb.sound('rub', P(k).som);
      an.anim(1.4, function (u) { pl.k = an.sm(u); showPlaca(); sc.placa.dry.rotation.y = u * 0.8; }, function () {
        if (cb.sound) cb.sound('stop');
        hud.toast('Solo seco da amostra ' + k + ' na placa. Jogue água com a pisseta e observe.', 'ok');
        if (done) done();
      });
    }
    // a água e o solo se encontram na placa, em qualquer ordem: a pessoa só observa (uns 6 s).
    // Areia: a água entra logo e os grãos não fazem pasta. Silte: a água aflora, brilhante. Argila: a água fica
    // por cima, turva, e a pasta é lisa. No fim fica a pasta, que vai à pia.
    let mixJob = null;
    function stepMistura(dt) {
      if (!mixJob) return;
      const j = mixJob, pl = S.placa, v = sc.placa, kind = j.kind;
      j.t += dt;
      const u = Math.min(1, j.t / j.dur);
      if (j.ordem === 'soloNaAgua') {
        const r = 2 + 7.5 * an.sm(Math.min(1, u * 2.5));
        v.dry.scale.set(r, 1, r * 0.85); v.wet.scale.set(r * 0.9, 1, r * 0.72);
        v.water.scale.set(9.4, 1, 8.6);
      } else {
        const spreadW = 3 + 6.5 * Math.min(1, u * 2);
        v.water.scale.set(spreadW, 1, spreadW * 0.85);
      }
      let op;
      if (kind === 'entra') op = 0.55 * Math.max(0, 1 - u * 4);
      else if (kind === 'aflora') op = u < 0.3 ? 0.5 * (1 - u / 0.3) : 0.7 * Math.min(1, (u - 0.3) / 0.4);
      else op = 0.6;
      const shinePulse = kind === 'aflora' && u > 0.3 ? 0.12 * Math.sin((u - 0.3) * 18) : 0;
      v.waterM.opacity = Math.min(0.85, Math.max(0, op + shinePulse));
      v.waterM.shininess = kind === 'aflora' ? 175 : 90;
      v.turbM.opacity = kind === 'fica' ? 0.52 * u : kind === 'aflora' ? 0.35 * Math.max(0, u - 0.3) : 0;
      if (kind === 'fica') v.wet.scale.y = 1 + 0.35 * an.sm(u);
      const wetK = kind === 'entra' ? Math.min(1, u * 4) : kind === 'aflora' ? Math.min(1, u * 1.6) : 0.25 * u;
      v.dry.material.color.setScalar(1 - 0.4 * wetK);
      if (kind === 'aflora') v.dry.scale.set(9.5 * (1 + 0.15 * u), 1, 8 * (1 + 0.15 * u));
      if (u >= 1) {
        mixJob = null;
        pl.st = 'pasta'; pl.agua = kind === 'entra' ? 0 : kind === 'aflora' ? 0.5 : 0.55;
        showPlaca();
        hud.showInfo(['Amostra ' + j.k + ': plasticidade e dilatância', j.p.plastDil + '. Leve a placa à pia para lavar.'], 8);
        rec(j.k, 3, j.p.plastDil);
        pl.pend = true;
      }
    }
    function mistura(k, ordem) {
      const pl = S.placa, p = P(k), v = sc.placa, kind = p.dilatK;
      pl.st = 'mistura'; pl.s = k; pl.ordem = ordem; pl.k = 1; showPlaca();
      v.dry.material.color.setScalar(1);
      if (ordem === 'soloNaAgua') { v.dry.scale.set(2, 1, 1.7); v.wet.scale.set(1, 1, 0.8); }
      else v.dry.scale.set(9.5, 1, 8.1);
      hud.toast('Observe o que a água faz com o solo.', 'info');
      // Executa em segundo plano sem travar o jogador (fim do soft-lock)
      mixJob = { k: k, p: p, kind: kind, ordem: ordem, t: 0, dur: 3.2 };
    }
    // lavar a placa na pia: sobe acima da cuba em arco limpo, inclina sob o jato com zoom suave e volta à bancada
    function lavar(it) {
      const pl = S.placa, k = pl.s, p = k ? P(k) : null;
      const a = sc.ST.pia.anchor, p0 = sc.posOf(it);
      const pos = [a[0], a[1] + 2.5, sc.Z + 6.5];
      const v = sc.placa;
      let aguaTocou = false;
      if (an.camZoom) an.camZoom(2.2, 44);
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
          const fade = Math.max(0, 1 - u * 1.6);
          v.dry.visible = v.dry.visible && fade > 0.05;
          v.wet.visible = v.wet.visible && fade > 0.05;
          v.heap.visible = false; v.turb.visible = v.turb.visible && fade > 0.05;
          v.water.visible = false;
        }],
        [0.26, function (u) {
          sc.jet.visible = false;
          const e = an.sm(u);
          sc.setPos(it, pos[0], pos[1], pos[2] + 10 * e);
          it.g.rotation.set(0.28 * (1 - e), 0, 0);
        }]
      ], function () {
        sc.jet.visible = false;
        const wet = pl.st === 'pasta' || pl.st === 'molhada';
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
        an.glide(it, it.home0, [0, 0, 0], 0.38, function () { if (cb.sound) cb.sound('ceramica'); });
      });
    }
    // o pano vai até a placa, limpa em zigue-zague com zoom suave e volta à bancada
    function panoLimpa(it) {
      const pl = S.placa, c = sc.posOf(IT.placa), p0 = sc.posOf(it);
      let panoTocou = false;
      if (an.camZoom) an.camZoom(1.75, 45);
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
    function proTurb(k) {
      const st = S.pro[k];
      if (st.t0 == null) return st.shaking ? 1 : 0;
      return Math.exp(-(S.h - st.t0) / P(k).proTau);
    }
    function proText(k) {
      const st = S.pro[k];
      if (st.t0 == null) return null;
      const tau = P(k).proTau, tc = tau * Math.log(1 / 0.08), dt = S.h - st.t0;
      if (dt >= tc) return 'Clareou em ' + hm(tc) + (tc < 0.002 ? ': os grãos foram logo para o fundo' : '');
      return 'Ainda turva depois de ' + hm(dt);
    }
    function showPro() {
      sc.PROV.forEach(function (pv) {
        const st = S.pro[pv.k];
        pv.sed.visible = !!st.soil;
        const tb = proTurb(pv.k);
        const settled = 1 - tb;
        const kind = P(pv.k).dilatK; // 'entra'=areia, 'aflora'=silte, 'fica'=argila
        pv.turbM.opacity = 0.88 * tb;
        if (pv.turbLowM && pv.turbLow) {
          // faixa inferior mais densa assenta primeiro em areia/silte e permanece em suspensão na argila
          const lowTb = Math.min(1, tb * 1.25);
          pv.turbLowM.opacity = st.soil && (st.shaking || st.t0 != null) ? 0.55 * lowTb : 0;
          pv.turbLow.scale.y = Math.max(0.15, 0.35 + 0.65 * lowTb);
        }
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
          const dt = S.h - st.t0, tc = P(pv.k).proTau * Math.log(1 / 0.08);
          if (dt >= Math.min(tc, 0.25)) rec(pv.k, 5, proText(pv.k));
          else if (S.obs[pv.k][5]) S.obs[pv.k][5] = proText(pv.k);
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
      if (!S.obs[k][5]) rec(k, 5, 'Em suspensão turva; avance o tempo para observar');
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
      hud.toast(silt ? 'O torrão esfarelou com pouca força e virou pó.' : 'O torrão resistiu muito e quebrou em pedaços duros.', 'ok');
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
          const ps = placaState(), kk = it.letter;
          if (ps === 'limpa' || ps === 'molhada') return { label: ps === 'limpa' ? 'Pôr o punhado seco na placa' : 'Pôr o punhado na placa molhada', go: function () {
            dropPun(it, function () { if (ps === 'limpa') spreadDry(kk); else mistura(kk, 'soloNaAgua'); });
          } };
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
          const ps = placaState();
          if (ps === 'limpa') return { label: 'Pôr o solo seco na placa', go: function () {
            an.pourTo(it, top('placa'), { lot: S.slots[c], dur: 0.55, mid: function () { it.load = null; it.show(); spreadDry(c); }, done: function () { regrab(it); } });
          } };
          if (ps === 'molhada') return { label: 'Pôr o solo na placa molhada', go: function () {
            an.pourTo(it, top('placa'), { lot: S.slots[c], dur: 0.55, mid: function () { it.load = null; it.show(); mistura(c, 'soloNaAgua'); }, done: function () { regrab(it); } });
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
          const ps = placaState(), pl = S.placa;
          if (ps === 'limpa') return { label: 'Molhar a placa', go: function () { an.squirt(it, top('placa'), { mid: function () { pl.st = 'molhada'; showPlaca(); }, done: function () { if (cb.onReturn) cb.onReturn(it); else regrab(it); hud.toast('Placa molhada. Ponha um punhado de uma amostra com a concha e observe.', 'ok'); } }); } };
          if (ps === 'seco') return { label: 'Jogar água no solo seco', go: function () { an.squirt(it, top('placa'), { dur: 1.1, mid: function () { mistura(pl.s, 'aguaNoSolo'); }, done: function () { if (cb.onReturn) cb.onReturn(it); else regrab(it); } }); } };
          if (ps === 'molhada') return { label: 'A placa já está molhada', msg: 'Agora ponha um punhado de uma amostra com a concha.' };
          if (ps === 'mistura') return { label: 'Observe a placa', msg: 'Espere e observe o que a água faz com o solo.' };
          return { label: 'Lave a placa na pia', msg: 'A placa está suja. Leve a placa à pia.' };
        }
        if (tg.indexOf('pro:') === 0) return { label: 'A proveta já tem água', msg: 'As provetas já estão com 200 mL de água.' };
        if (tg.indexOf('band:') === 0 || tg.indexOf('tor:') === 0) return { label: 'Não molhe a amostra', msg: 'A água vai na placa. As amostras ficam secas.' };
        return null;
      }
      if (it.kind === 'placa') {
        if (tg === 'pia') {
          if (S.placa.st === 'limpa') return { label: 'A placa já está limpa', msg: 'A placa já está limpa. Devolva ao lugar (Q) ou solte na bancada.' };
          if (S.placa.st === 'residuo') return { label: 'Passe o pano', msg: 'A água não tira essa película. Pegue o pano e passe na placa.' };
          if (S.placa.st === 'mistura') return { label: 'Observe antes', msg: 'Espere a água e o solo se acomodarem antes de lavar.' };
          return { label: 'Lavar a placa na pia', go: function () { lavar(it); } };
        }
        return null;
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
        } };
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
    // sem gesto de "procurar torrão" na bacia: cada amostra agora tem seu potinho dedicado à frente
    function holdKind(tg) {
      return null;
    }
    // segurar o clique com algo na mão
    function heldHoldKind(it) {
      if (!it) return null;
      if (it.kind === 'proveta' && S.pro[it.letter].soil) return { k: 'agitar', dur: 1.2, label: '' };
      if (it.kind === 'torrao' && it.tor && !it.tor.broken) return { k: 'apertar', dur: 2.4, label: '' };
      if (it.kind === 'punhado') return { k: 'esfregar', dur: 2.2, label: '' };
      return null;
    }
    function holdEnd(tg, hk, u) {
      const k = sc.ST[tg] && sc.ST[tg].letter;
      if (hk.k === 'procurar' && u >= 1) {
        if (P(k).torrao) { hud.toast('Há torrões visíveis nesta bacia — clique direto num deles.', 'info'); return; }
        rec(k, 4, P(k).secoTxt);
        hud.showInfo(['Amostra ' + k + ': torrão seco', 'Não há torrão: os grãos escorrem entre os dedos.'], 6);
      }
    }
    function rubKind(tg, hk) { return hk.k === 'procurar' ? 'aspero' : null; }

    // ================================================= tempo
    function advance(dh) { S.h += dh; showPro(); }
    function tickReal(dt) { stepMistura(dt); advance(dt / 3600); }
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
    const STEPS = ['Cor e aspecto: clique na bacia para pegar um punhado', 'Tato: segure o clique e esfregue o punhado',
      'Plasticidade e dilatância: solo e água na placa, depois a pia', 'Resistência: pegue um torrão e segure o clique', 'Sedimentação: solo na proveta e agitar'];
    function steps() {
      const out = STEPS.map(function (t, i) { const n = count(i + 1); return { t: t, n: n, of: 3, done: n === 3 }; });
      const cl = L.filter(function (k) { return S.cls[k]; }).length;
      out.push({ t: 'Classificar no caderno (C)', n: cl, of: 3, done: S.done });
      let cur = false;
      out.forEach(function (s) { if (!s.done && !cur) { s.cur = true; cur = true; } });
      return out;
    }
    function issues() { return []; }
    function hintText(held) {
      if (S.done) return 'Identificação concluída. Esc abre o menu para sair ou refazer.';
      const pl = S.placa;
      if (held && held.kind === 'torrao') return 'Segure o clique para apertar o torrão. Q devolve à bacia.';
      if (held && held.kind === 'punhado') return S.obs[held.letter][2] ? 'Clique na bacia ' + held.letter + ' (ou Q) para devolver o punhado.' : 'Segure o clique e mova o mouse para os lados para esfregar o punhado.';
      if (pl.st === 'mistura') return 'Observe o que a água faz com o solo na placa.';
      if (pl.st === 'pasta') return 'Leve a placa à pia para lavar e ver se a amostra ' + pl.s + ' gruda.';
      if (pl.st === 'residuo') return held && held.kind === 'pano' ? 'Clique na placa para passar o pano.' : 'Pegue o pano e passe na placa para tirar a argila grudada.';
      if (pl.st === 'seco') return 'Com a pisseta, jogue água no solo seco da placa e observe.';
      if (pl.st === 'molhada') return 'Com a concha, ponha um punhado de uma amostra na placa molhada e observe.';
      if (L.some(function (k) { return S.pro[k].shaken && sc.IT['pro:' + k] !== held && !S.obs[k][5]; })) return 'Passe o tempo (R ou 1 a 4) e veja as provetas clarearem.';
      for (let n = 1; n <= TESTES.length; n++) {
        const k = L.filter(function (q) { return !S.obs[q][n]; })[0];
        if (!k) continue;
        if (n === 1 || n === 2) return 'Clique na bacia ' + k + ' para pegar um punhado e segure o clique para esfregar.';
        if (n === 3) return 'Plasticidade e dilatância: ponha a amostra ' + k + ' na placa (punhado ou concha) e jogue água com a pisseta (em qualquer ordem).';
        if (n === 4) return 'Resistência a seco: clique no potinho na frente da amostra ' + k + ' (torrões ou grãos).';
        if (n === 5) return S.pro[k].soil ? 'Pegue a proveta ' + k + ' e segure o clique para agitar.' : 'Leve um punhado da amostra ' + k + ' para a proveta ' + k + ' com a concha.';
      }
      return 'Abra o caderno (C) e diga qual amostra é arenosa, siltosa e argilosa.';
    }
    function infoText(id) {
      const it = IT[id], st = sc.ST[id];
      if (it && it.kind === 'concha') return ['Concha', it.load ? 'Com um punhado da amostra ' + it.load + '.' : 'Vazia. Pega um punhado de uma amostra.'];
      if (it && it.kind === 'pisseta') return ['Pisseta', 'Água destilada para a placa.'];
      if (it && it.kind === 'pano') return ['Pano', 'Tira da placa o que a água não tira.'];
      if (it && it.kind === 'torrao') return ['Torrão seco da amostra ' + it.letter, 'Segure o clique para apertar.'];
      if (it && it.kind === 'punhado') return ['Punhado da amostra ' + it.letter, 'Segure o clique para esfregar e ver os grãos de perto.'];
      if (it && it.kind === 'placa') return ['Placa de cerâmica', ({ limpa: 'Limpa e seca.', molhada: 'Molhada. Ponha um punhado com a concha.', seco: 'Com solo seco da amostra ' + S.placa.s + '. Jogue água com a pisseta.', mistura: 'A água e o solo se acomodando. Observe.', pasta: 'Com a pasta da amostra ' + S.placa.s + '. Lave na pia.', residuo: 'Com argila grudada. Passe o pano.' })[S.placa.st]];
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
      S.done = true;
      log('Classificação: ' + L.map(function (k) { return k + ' ' + NOMES[S.cls[k]].toLowerCase(); }).join(', ') + '.');
      cb.onDone();
      return 'ok';
    }

    reset();
    return {
      reset: reset, getState: function () { return S; }, resolve: resolve, tap: tap, holdKind: holdKind, heldHoldKind: heldHoldKind,
      holdEnd: holdEnd, rubKind: rubKind, shakeStart: shakeStart, shakeEnd: shakeEnd,
      pickTor: pickTor, returnTor: returnTor, squeeze: squeeze, squeezeEnd: squeezeEnd, pickPun: pickPun, rubOpen: rubOpen, rubDone: rubDone, putBack: putBack,
      advance: advance, tickReal: tickReal, clockInfo: clockInfo, timeSugs: timeSugs, hm: hm,
      steps: steps, issues: issues, hintText: hintText, infoText: infoText, setCls: setCls, conclude: conclude,
      proText: proText, nDone: nDone, setOrder: function (o) { order = o; }, PROPS: PROPS, TESTES: TESTES, NOMES: NOMES
    };
  }
  root.EduSolosTatRules = createTatRules;
})(this);
