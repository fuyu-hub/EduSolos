// Ensaio 1, regras: a estufa (porta, temperatura, cápsulas), o pegador e o dessecador.
(function (root) {
  'use strict';
  root.EduSolosAmoEstufa = function (x) {
    const { SYS, sc, an, cb, bal, glide, ST_DES, anim, lerp, sm, ST, seq, empty, S, hud, ST_EST } = x;

    const ESQUENTA = 0.1;   // h na estufa fechada até a cápsula queimar a mão
    function quente(c) { return !!c.hot || !!(c.slot && c.slot[0] === 'est' && c.estH >= ESQUENTA); }
    // devolve a recusa, ou null se dá para pegar com a mão
    function onPick(it) { return it.kind === 'capsula' && quente(it) ? 'A cápsula C-' + it.n + ' está quente. Use o pegador que fica em cima da estufa.' : null; }
    const pinca = SYS.gripper({ T: sc.T, an: an, sc: sc, onRegrab: function (h) { cb.onRegrab(h); x.readouts(); }, onGrip: function (c) { x.unseat(c); if (cb.sound) cb.sound('put', 'capsula'); } });

    // o pegador: vazio, pega uma cápsula; com ela, faz o que a cápsula faria no equipamento
    function resolvePeg(h, tg, t, s) {
      const c = h.cap;
      if (!c) {
        if (!t || t.kind !== 'capsula') return s && s.accepts === 'capsula' ? { label: 'Aponte para uma cápsula', msg: 'O pegador segura uma cápsula por vez.' } : null;
        const via = t.slot && t.slot[0] === 'est' ? 'frente' : 'cima', des = t.slot && t.slot[0] === 'des';
        return { label: 'Pegar a cápsula C-' + t.n + ' com o pegador', go: function () {
          if (des) lidTo(1, 0.55, function () { pinca.pegar(h, t, via, function () { lidTo(0, 0.55); }); }); else pinca.pegar(h, t, via);
        } };
      }
      if (t && t.kind === 'capsula') return { label: 'Uma por vez', msg: 'O pegador já está com a cápsula C-' + c.n + '. Leve ao dessecador antes de pegar outra.' };
      if (!s || s.accepts !== 'capsula') return { label: 'Leve ao dessecador', msg: 'O pegador está com a cápsula C-' + c.n + '. Ponha no dessecador ou na estufa; Q deixa na bancada.' };
      const r = x.resolve(c, tg);
      if (!r || !r.go) return r;
      const i = x.freeSlot(tg), p = x.slotPos(tg, i);
      return { label: r.label, fit: [p, [0, 0, 0], c], go: function () {
        s.slots[i].it = c; c.slot = [tg, i];
        const pousa = function (fim) {
          pinca.soltar(h, p, tg === 'est' ? 'frente' : 'cima', function () { if (cb.sound) cb.sound('put', 'capsula'); c.coolH = 0; if (tg === 'balC') bal.start('balC', c); else x.readouts(); if (tg === 'est') avisaTemp(); }, fim);
        };
        if (tg === 'des') lidTo(1, 0.55, function () { pousa(function () { cb.onRegrab(h); lidTo(0, 0.55); }); }); else pousa();
      } };
    }
    // Q com uma cápsula no pegador: ela fica na bancada e o pegador volta para cima da estufa
    function guardaPeg(h, p, done) { pinca.soltar(h, p, 'cima', null, function () { glide(h, h.home0.slice(0, 3), h.restRot, 0.4, done); }); }

    // pôr e tirar do dessecador: a tampa abre, a cápsula passa e a tampa fecha
    function lidTo(k1, dur, done) {
      const k0 = ST_DES.k;
      if (k1 > 0) ST_DES.open = true;
      anim(dur, function (k) { ST_DES.k = lerp(k0, k1, sm(k)); sc.lidPose(ST_DES.k); }, function () { if (k1 === 0) ST_DES.open = false; if (done) done(); });
    }
    function putInDes(h, i) {
      ST.des.slots[i].it = h; h.slot = ['des', i];
      const p = x.slotPos('des', i);
      seq([[0.001, function () {}]], function () {
        lidTo(1, 0.55, function () {
          glide(h, p, [0, 0, 0], 0.4, function () {
            h.coolH = 0;
            lidTo(0, 0.55, function () { x.readouts(); });
          });
        });
      });
    }
    function putInDesMany(list) {
      list.forEach(function (h) { const i = x.freeSlot('des'); ST.des.slots[i].it = h; h.slot = ['des', i]; });
      lidTo(1, 0.55, function () {
        let n = list.length;
        list.forEach(function (h, j) {
          seq([[0.001 + j * 0.15, function () {}]], function () {
            glide(h, x.slotPos('des', h.slot[1]), [0, 0, 0], 0.4, function () {
              h.coolH = 0;
              if (--n === 0) lidTo(0, 0.55, function () { x.readouts(); });
            });
          });
        });
      });
    }
    function takeManyFromDes(list, done) {
      lidTo(1, 0.55, function () {
        list.forEach(x.unseat);
        if (done) done();
        lidTo(0, 0.55);
      });
    }
    function takeFromDes(h, done) {
      lidTo(1, 0.55, function () {
        x.unseat(h);
        if (done) done();
        lidTo(0, 0.55);
      });
    }
    function estCheck(h) {
      if (h.kind !== 'capsula') return 'Só as cápsulas vão para a estufa.';
      if (empty(h)) return 'A cápsula está vazia.';
      if (h.M1 == null) return 'Pese a cápsula com o solo úmido antes de levar à estufa.';
      if (x.freeSlot('est') < 0) return 'A estufa está cheia.';
      return null;
    }
    // a cápsula vai sozinha para a primeira vaga livre
    function placeEst(h, i) {
      if (i == null || i < 0) i = x.freeSlot('est');
      if (i < 0 || ST.est.slots[i].it) return false;
      x.seatGlide(h, 'est', i);
      avisaTemp();
      return true;
    }
    function avisaTemp() {
      if (S.estSP < 105 || S.estSP > 110) hud.toast('Estufa a ' + Math.round(S.estSP) + ' °C — ajuste para 105–110 °C (+ / −).');
    }
    // botões − e + da estufa: o visor mostra a temperatura escolhida, piscando, e depois volta à de dentro
    function estAdjust(d) {
      S.estSP = Math.max(30, Math.min(250, Math.round(S.estSP + d)));
      S.estT = S.estSP;
      S.spShow = 1.2; S.spBlink = 0;
      if (sc.estTex) sc.redraw(sc.estTex, String(S.estSP));
    }
    function setDoor(open, done) {
      if (ST_EST.open === open) { if (done) done(); return; }
      const o0 = ST_EST.ang, o1 = open ? -1.45 : 0;
      ST_EST.open = open;
      anim(0.75, function (k) { ST_EST.ang = lerp(o0, o1, sm(k)); sc.door.rotation.y = ST_EST.ang; }, done);
    }

    return { ESQUENTA: ESQUENTA, quente: quente, onPick: onPick, pinca: pinca, resolvePeg: resolvePeg, guardaPeg: guardaPeg, putInDes: putInDes,
      putInDesMany: putInDesMany, takeManyFromDes: takeManyFromDes, takeFromDes: takeFromDes, estCheck: estCheck, placeEst: placeEst,
      estAdjust: estAdjust, setDoor: setDoor };
  };
})(this);
