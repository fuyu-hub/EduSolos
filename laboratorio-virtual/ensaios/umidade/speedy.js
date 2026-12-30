// Ensaio 3, regras: o speedy (tampa, carga, agitar e a leitura do manômetro) e os cliques de mão vazia.
(function (root) {
  'use strict';
  root.EduSolosUmiSpeedy = function (x) {
    const { sc, IT, an, T3, cb, S, KSP, hud, fmt, ST } = x;

    // ================================================= speedy, pelo vídeo que o Samuel mandou (20/12/2026):
    // clique abre a tampa (desenrosca e vai para a bancada); o solo pesado entra pela boca; depois as esferas e a
    // cápsula de carbureto; clique fecha (enrosca); clique de novo leva o speedy à mão e sacode para cima e para
    // baixo; ele volta à bancada e a vista desce um instante sobre o manômetro
    function needleFor(p) { return 0.9 - Math.min(2.2, p) / 2.0 * 3.6; }
    function clearCapOff() {
      const cx = sc.CAPOFF[0], cy = sc.CAPOFF[1], cz = sc.Z;
      Object.keys(IT).forEach(function (k) {
        const it = IT[k];
        if (!it || it.on || it.inC) return;
        const p = sc.posOf(it);
        if (Math.abs(p[2] - cz) > 5) return;
        if (Math.hypot(p[0] - cx, p[1] - cy) < 13.5) {
          let dest = (it.home0 && Math.hypot(it.home0[0] - cx, it.home0[1] - cy) >= 14)
            ? it.home0.slice(0, 3)
            : [cx, Math.min(82, cy + 18), cz];
          an.glide(it, dest, [0, it.g.rotation.y, 0], 0.28);
        }
      });
    }
    function capTo(open, done) {
      const cap = sc.SK.cap, c0 = sc.CAP0, off = new T3.Vector3(sc.CAPOFF[0] - sc.SK.sp.position.x, 0, sc.CAPOFF[1] - sc.SK.sp.position.z);
      const up = new T3.Vector3(c0.x, c0.y + 2.4, c0.z);
      const r0 = cap.rotation.y;
      if (cb.sound) cb.sound('rosca');
      if (open) { clearCapOff(); an.seq([
        // desenrosca: três voltas para a esquerda, subindo pelos filetes
        [0.9, function (u) { cap.rotation.y = r0 + 6 * Math.PI * an.sm(u); cap.position.set(c0.x, c0.y + 2.4 * u, c0.z); }],
        [0.45, function (u) { const e = an.sm(u); cap.position.set(an.lerp(up.x, off.x, e), an.lerp(up.y, off.y, e) + Math.sin(Math.PI * u) * 4, an.lerp(up.z, off.z, e)); }]
      ], done); }
      else an.seq([
        [0.45, function (u) { const e = an.sm(u); cap.position.set(an.lerp(off.x, up.x, e), an.lerp(off.y, up.y, e) + Math.sin(Math.PI * u) * 4, an.lerp(off.z, up.z, e)); }],
        [0.9, function (u) { cap.rotation.y = r0 - 6 * Math.PI * an.sm(u); cap.position.set(c0.x, c0.y + 2.4 * (1 - u), c0.z); }]
      ], function () { cap.rotation.set(0, 0, 0); cap.position.copy(c0); if (done) done(); });
    }
    function mouthW() { return sc.SK.sp.localToWorld(new T3.Vector3(-sc.SK.dx, sc.SK.H + 1.5, 0)); }
    // na mão: vem para a frente da câmera, sacode rápido para cima e para baixo (como a proveta) e volta
    const SHAKE_S = 2.4;
    function shakeSpeedy(done) {
      const sp = sc.SK.sp, P = S.spd, p0 = sp.position.clone();
      const _eu = new T3.Euler(0, 0, 0, 'YXZ');
      function handTarget(ox, oy, oz) {
        sc.cam.updateMatrixWorld();
        const v = new T3.Vector3(ox, oy, oz).applyMatrix4(sc.cam.matrixWorld);
        v.y -= sc.SK.H * 0.45;
        _eu.setFromQuaternion(sc.cam.quaternion, 'YXZ');
        return { v: v, yaw: _eu.y };
      }
      const pf = KSP * P.mw * 0.97;
      if (S.fog.lit || S.alc.burning) { x.issue('O speedy foi agitado perto de uma chama; o gás do carbureto é inflamável.'); hud.toast('Cuidado: o gás do speedy é inflamável. Faça o ensaio longe do fogo.'); }
      if (cb.sound) cb.sound('agitar');
      let lastH = handTarget(10, -18, -56);
      an.seq([
        [0.42, function (u) {
          const h = handTarget(10, -18, -56); lastH = h;
          const e = an.sm(u);
          sp.position.lerpVectors(p0, h.v, e);
          sp.rotation.set(0, h.yaw * e, 0);
        }],
        [SHAKE_S, function (u) {
          const t = u * SHAKE_S, w = Math.sin(t * 2 * Math.PI * 3.2);
          const h = handTarget(10 + Math.sin(t * 7) * 0.8, -18 + w * 5.8, -56); lastH = h;
          sp.position.copy(h.v);
          sp.rotation.set(w * 0.22, h.yaw, Math.sin(t * 9) * 0.08);
          P.p = pf * (1 - Math.exp(-t / 0.72));
          sc.SK.needle.rotation.y = needleFor(P.p) - w * 0.045 * (1 - 0.5 * u);
        }],
        [0.45, function (u) {
          const e = an.sm(u);
          sp.position.lerpVectors(lastH.v, p0, e);
          sp.rotation.set(0, lastH.yaw * (1 - e), 0);
          const settle = Math.exp(-u * 6) * Math.sin(u * 18) * 0.035;
          sc.SK.needle.rotation.y = needleFor(pf) + settle;
        }]
      ], function () { sp.position.copy(p0); sp.rotation.set(0, 0, 0); P.p = pf; sc.SK.needle.rotation.y = needleFor(P.p); if (done) done(); });
    }
    // a pessoa lê o ponteiro; a umidade sai da leitura dela, certa ou errada
    function readSpeedy() {
      S.spd.lendo = true;
      cb.onFocus('speedy');
      cb.onRead({ title: 'Quanto marca o manômetro?', unit: 'kgf/cm²', max: 2.2, step: 0.1, value: S.spd.p, ok: function (v) { cb.onFocus(null); anotaSpeedy(v); } });
    }
    function anotaSpeedy(lido) {
      const sp = S.spd, erro = lido - sp.p;
      sp.st = 'lido'; sp.lendo = false;
      const h = sp.m > 0 ? lido / (KSP * sp.m) * 100 : 100;
      const wValido = isFinite(h) && h >= 0 && h < 100;
      const w = wValido ? h / (100 - h) : null;
      const r = { m: sp.m, p: lido, real: sp.p, h: h, w: w, ok: wValido && lido >= 0.2 && lido <= 1.5 };
      sp.reads.push(r);
      x.log('Speedy: ' + fmt(sp.m, 2) + ' g de amostra, leitura de ' + fmt(lido, 2) + ' kgf/cm² (' + Math.round(lido * 98.07) + ' kPa); ' + (wValido ? 'pela curva do aparelho, w = ' + fmt(w * 100, 1) + ' %.' : 'fora da curva do aparelho (h ≥ 100 %): repita com outra massa ou confira a leitura.'));
      if (Math.abs(erro) > 0.05) {
        x.issue('O manômetro do speedy marcava ' + fmt(sp.p, 2) + ' e foi lido ' + fmt(lido, 2) + ' kgf/cm²; a umidade saiu ' + (erro > 0 ? 'maior' : 'menor') + ' por isso.');
        hud.toast('O ponteiro estava em ' + fmt(sp.p, 2) + ' kgf/cm². A leitura de ' + fmt(lido, 2) + ' ficou anotada.');
      }
      if (lido < 0.2) hud.showInfo(['Speedy: leitura baixa', 'Abaixo de 0,2 kgf/cm² (20 kPa). A norma manda repetir com uma massa maior.'], 7);
      else if (lido > 1.5) hud.showInfo(['Speedy: leitura alta', 'Acima de 1,5 kgf/cm² (150 kPa). A norma manda repetir com uma massa menor.'], 7);
      else hud.showInfo(['Speedy: ' + fmt(lido, 2) + ' kgf/cm²', (wValido ? 'Pela curva do aparelho, w = ' + fmt(w * 100, 1) + ' %. ' : 'Leitura fora da curva do aparelho. ') + 'Clique no speedy para abrir e limpar.'], 7);
    }
    function speedyResult() {
      const ok = S.spd.reads.filter(function (r) { return r.ok; });
      return ok.length ? ok[ok.length - 1] : null;
    }
    // clique curto, com a mão vazia, numa estação
    function tap(tg) {
      if (tg === 'amp') {
        const sp = S.spd;
        if (sp.st === 'fechado' || sp.st === 'aberto') { hud.toast(sp.st === 'fechado' ? 'Abra o speedy e ponha a amostra pesada antes das esferas e da cápsula.' : 'Ponha a amostra pesada no speedy antes das esferas e da cápsula.'); return true; }
        if (sp.st !== 'amostra') { hud.toast('O speedy já tem as esferas e a cápsula.'); return true; }
        const a = mouthW();
        const src = (ST.amp && ST.amp.anchor) ? ST.amp.anchor : [152, 72, sc.Z + 3];
        const spheres = sc.spheresFly;
        const amp = sc.capFly;
        spheres.forEach(function (b, i) { b.visible = true; b.position.set(src[0] - 2.4 + i * 1.8, src[2], src[1]); });
        amp.visible = true; amp.position.set(src[0] + 3.2, src[2], src[1]); amp.rotation.set(0, 0, Math.PI / 2);
        an.seq([
          // 1) Esferas de aço sobem uma a uma do estojo e descem verticalmente pela boca do Speedy
          [0.95, function (u) {
            spheres.forEach(function (b, i) {
              const loc = Math.max(0, Math.min(1, (u - i * 0.16) / 0.64));
              const sx0 = src[0] - 2.4 + i * 1.8;
              if (loc < 0.72) {
                const e = an.sm(loc / 0.72);
                b.position.set(an.lerp(sx0, a.x, e), an.lerp(src[2], a.y + 5.5, e) + Math.sin(Math.PI * e) * 9, an.lerp(src[1], a.z, e));
              } else {
                const d = (loc - 0.72) / 0.28;
                b.position.set(a.x, an.lerp(a.y + 5.5, a.y - 3.5, d * d), a.z);
                if (d > 0.85) b.visible = false;
              }
            });
          }],
          // 2) Ampola de CaC2 levanta verticalmente, posiciona sobre a boca e escorrega suave para dentro
          [0.75, function (u) {
            spheres.forEach(function (b) { b.visible = false; });
            if (u < 0.68) {
              const e = an.sm(u / 0.68);
              amp.position.set(an.lerp(src[0] + 3.2, a.x, e), an.lerp(src[2], a.y + 6.5, e) + Math.sin(Math.PI * e) * 8, an.lerp(src[1], a.z, e));
              amp.rotation.set(0, 0, Math.PI / 2 * (1 - e));
            } else {
              const d = an.sm((u - 0.68) / 0.32);
              amp.position.set(a.x, an.lerp(a.y + 6.5, a.y - 4.0, d), a.z);
              amp.rotation.set(0, 0, 0);
            }
          }]
        ], function () {
          spheres.forEach(function (b) { b.visible = false; });
          amp.visible = false;
          sp.st = 'carregado';
          x.log('Speedy: três esferas de aço e a cápsula de carbureto na garrafa.');
          hud.toast('Agora feche: clique no speedy para enroscar a tampa.', 'info');
        });
        if (cb.sound) cb.sound('esferas');
        return true;
      }
      if (tg === 'speedy') {
        const sp = S.spd;
        if (sp.st === 'fechado') { capTo(true, function () { sp.st = 'aberto'; hud.toast('Tampa aberta. Ponha a amostra pesada pela boca da garrafa.', 'info'); }); return true; }
        if (sp.st === 'aberto') { hud.showInfo(['Speedy aberto', 'Ponha a amostra pesada no recipiente pela boca da garrafa.'], 5); return true; }
        if (sp.st === 'amostra') { hud.toast('Faltam as esferas e a cápsula de carbureto: clique no estojo ao lado.'); return true; }
        if (sp.st === 'carregado') { capTo(false, function () { sp.st = 'pronto'; hud.toast('Tampa fechada. Clique de novo para pegar e sacudir.', 'info'); }); return true; }
        if (sp.st === 'pronto') { sp.st = 'agitando'; shakeSpeedy(readSpeedy); return true; }
        if (sp.st === 'lido') {
          if (S.fog.lit || S.alc.burning) x.issue('O speedy foi aberto perto de uma chama; o gás do carbureto é inflamável.');
          capTo(true, function () {
            sp.st = 'aberto'; sp.p = 0; sp.m = null; sp.mw = 0; sp.md = 0;
            sc.spSoil.visible = false; sc.SK.needle.rotation.y = 0.9;
            hud.toast('Tampa aberta com cuidado, solo, esferas e cápsula retirados. O speedy está limpo.', 'ok');
          });
          return true;
        }
        return true;
      }
      if (tg === 'fog') {
        if (S.fog.lit) { S.fog.lit = false; ST.fog.fl.visible = false; hud.toast('Fogareiro apagado.', 'ok'); }
        else hud.toast('Acenda o fogareiro com o fósforo.');
        return true;
      }
      return false;
    }

    return { mouthW: mouthW, speedyResult: speedyResult, tap: tap };
  };
})(this);
