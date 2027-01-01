// Ensaio 5, regras: o limite de plasticidade (NBR 7180:2025). A bolinha de 10 g é rolada na placa de vidro até 3 mm;
// rolando, ela seca. Quebrou com 3 mm: é o limite. Não quebrou: amassa e rola de novo. Quebrou antes: volta à cápsula.
(function (root) {
  'use strict';
  root.EduSolosLimPlasticidade = function (x) {
    const { sc, an, hud, cb, S, IT, ST, SYS, SOIL, LL, LP, WH, num, regrab, aviso } = x;
    const D0 = 1.9, FIM = 0.3, b = IT.bola, MA = sc.maos;
    // na mão, a bolinha ou os pedaços ficam na palma; na placa, os dedos esticados rolam por cima, deixando ver uma ponta
    function naPalma() { MA.usa('d', { pai: b.g, em: [0, 0.1, 0], toca: 'palma', rot: [0, 0.25, 0], pose: 'concha' }); }
    function rolando(on) { if (!on || !b.st || b.st.quebrou) { if (MA.ativa('d')) MA.move('d', [2.6, 2.6, 0]); MA.some('d'); return; } MA.usa('d', { pai: b.g, em: [2.6, b.st.d * 1.3 + 0.2, 0], toca: [0, 0.95, -6.6], rot: [-0.24, 0.12, Math.PI], pose: 'plana', ritmo: 14 }); }
    const rola = SYS.surface({ T: sc.T, an: an, sc: sc, sound: cb.sound, toast: aviso, onFocus: cb.onFocus, onGauge: cb.onGauge, onEnd: function () { if (b.st && b.st.quebrou) b.r.junta(); naPalma(); regrab(b); } });
    let espera = 0;

    function pinta() { if (b.st) sc.pinta(b.mat, x.cor(b.st.w, 'LP')); }
    function semPasta() {
      const p = S.porc.LP, r = x.w('LP') / LP;
      return x.vazia('LP') ? 'A cápsula do LP está vazia. Ponha solo seco com a concha.' : p.primeira || !p.mexido ? (p.posta > 0 ? 'Misture a pasta do LP com a espátula antes.' : 'O solo do LP está seco. Junte água com a pisseta.') : r < 1 ? 'Seca demais: a bolinha se desfaz na mão. Junte água e misture.' : r > 1.3 ? 'Mole demais: gruda na mão. Clique na lixeira para descartar.' : null;
    }
    // o que se vê na pasta, do mole ao limite: [texto, trinca de 0 a 1]
    function aspecto(s) {
      const r = s.w / s.limite, t = Math.max(0, Math.min(1, (1.14 - r) / 0.14));
      return [r > 1.14 ? 'Mole e lisa, sem trincas' : r > 1.06 ? 'Plástica, com trincas finas' : r > 1 ? 'Firme, trincando: falta pouco' : 'No limite', t];
    }

    // clique de mão vazia na cápsula do LP: uma bolinha de uns 10 g
    function pegaBola() {
      const no = semPasta(); if (no) { hud.toast(no); return null; }
      const a = ST.porcP.anchor, p = S.porc.LP;
      b.st = { w: x.w('LP'), d: D0, quebrou: false, cedo: false, voltas: 0, limite: LP * (1.03 + (S.rnd() * 2 - 1) * 0.012) }; 
      const ms = Math.min(p.ms, 10 / (1 + b.st.w)); b.st.ms = ms; if (p.ms > 1e-6) { p.mw *= (p.ms - ms) / p.ms; p.ms -= ms; } else { p.ms = 0; p.mw = 0; } x.mostraPorc('LP');
      b.r.set(D0, 0); pinta(); b.name = 'Bolinha de solo'; b.g.position.set(a[0], a[2] + 3, a[1]); b.g.rotation.set(0, 0, 0); b.g.visible = true; naPalma();
      return b;
    }
    function some() { MA.some('d', true); b.st = null; b.g.visible = false; sc.setPos(b, 0, 0, -400); }
    function devolveBola(done) {
      const a = ST.porcP.anchor, p0 = sc.posOf(b), p = S.porc.LP;
      an.anim(0.32, function (u) { const e = an.sm(u); sc.setPos(b, an.lerp(p0[0], a[0], e), an.lerp(p0[1], a[1], e), an.lerp(p0[2], a[2], e) + 5 * Math.sin(Math.PI * u)); }, function () {
        const ms = b.st.ms != null ? b.st.ms : 10 / (1 + b.st.w); p.ms += ms; p.mw += ms * b.st.w; if (b.st.quebrou) p.mexido = false; x.mostraPorc('LP'); some(); cb.sound('pasta'); if (done) done();
      });
    }
    function rolar() {
      const st = ST.vidro, C = [st.anchor[0], st.anchor[1], st.topo], s = b.st;
      return { label: s.d < D0 ? 'Continuar rolando' : 'Rolar a bolinha na placa', go: function () {
        let zf = 0, xf = 0;
        rola.open({ tool: b, center: C, R: 10, height: function () { return 0; }, snd: 'rub', sndA: 'rolinho',
          focus: { label: 'Segure o clique e mova para a frente e para trás', eye: [C[0] + 2, C[1] + 26, C[2] + 36], at: [C[0], C[1] - 1, C[2]] },
          pose: function (h, p, on) { if (on) { zf = p[1] - C[1]; xf = (p[0] - C[0]) * 0.25; } h.g.position.set(C[0] + xf, C[2], C[1] + zf); rolando(on); },
          onHold: function (on) {
            if (on || !b.st || s.quebrou || s.d > FIM + 0.01) return;
            // chegou a 3 mm inteiro: amassa e volta a ser bolinha
            s.voltas++; const a = aspecto(s); an.anim(0.45, function (u) { s.d = FIM * Math.pow(D0 / FIM, an.sm(u)); b.r.set(s.d, 0); }, function () { s.d = D0; b.r.set(D0, 0); hud.toast(a[1] < 0.05 ? 'Chegou a 3 mm liso: ainda tem água demais. Amassado, role de novo.' : 'Chegou a 3 mm com trincas, mas inteiro. Falta pouco: role de novo.', 'info'); });
          },
          act: function (a, z, vx, vz, dt) {
            if (s.quebrou) return;
            const curso = Math.min(60, Math.abs(vz)) * dt;
            if (s.d > FIM) s.w = Math.max(LP * 0.8, s.w - curso * 0.000088);   // rolar seca o solo
            s.d = Math.max(FIM, s.d * Math.exp(-curso * 0.0135));
            const trinca = aspecto(s)[1], dq = s.w < s.limite * 0.92 ? 0.3 + (s.limite * 0.92 - s.w) / s.limite * 6 : FIM;
            b.r.set(s.d, trinca); pinta();
            if (s.w <= s.limite && s.d <= dq + 0.01) { s.quebrou = true; s.cedo = s.d > 0.36; b.r.quebra(s.d); b.name = s.cedo ? 'Pedaços grossos' : 'Pedaços do cilindro'; cb.sound('quebra'); espera = 0.7; }
          },
          gauge: function () {
            if (s.quebrou) return { t: s.cedo ? 'Quebrou com ' + num(s.d * 10, 1) + ' mm' : 'Quebrou com 3 mm', label: s.cedo ? 'Antes do gabarito' : 'Igual ao gabarito', k: 1, z: s.cedo ? 'alto' : 'ok' };
            const fim = s.d <= FIM + 0.01, a = aspecto(s), g = { t: num(s.d * 10, 1) + ' mm', label: a[0], k: Math.min(1, (D0 - s.d) / (D0 - FIM)), z: '' };
            if (fim) g.label = 'Não quebrou: solte para amassar e role de novo';
            return g;
          },
          msg: { start: 'Segure o clique e mova o mouse para a frente e para trás, até a espessura do gabarito.' } });
      } };
    }
    function tick(dt) {
      MA.tick(dt);
      if (!b.st || !b.st.quebrou || espera <= 0) return;
      espera -= dt; if (espera > 0) return;
      rola.close();
      if (b.st.cedo) hud.toast('Quebrou antes de 3 mm: solo seco demais. Devolva à cápsula, junte água e espatule por 3 min.'); else hud.toast('Quebrou com 3 mm. Ponha os pedaços numa cápsula, logo.', 'ok');
    }
    function reset() { espera = 0; MA.reset(); b.st = null; b.g.visible = false; }
    return { rola: rola, pegaBola: pegaBola, someBola: some, devolveBola: devolveBola, rolar: rolar, semPasta: semPasta, tickPla: tick, resetPla: reset };
  };
})(this);
