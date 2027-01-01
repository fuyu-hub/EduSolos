// Motor dos ensaios do EduSolos: sistemas que qualquer ensaio usa nas regras e na cena.
//   labScene   o começo de toda cena: materiais, luz, câmera, a sala em volta e o sceneKit
//   soilGrains grãos que caem ao despejar
//   sceneKit   itens (IT), estações (ST), posições, material e monte de solo
//   soilView   solo dentro de um recipiente: camada pela massa e grãos soltos quando é pouco ou ficou na peneira
//   balance    balança que oscila 0,55 s, estabiliza e só então anota
//   dropper    pingar segurando o clique e soltar no ponto certo (menisco, umedecer aos poucos etc.)
//   pourer     despejar segurando o clique (líquido ou solo), vendo o quanto já foi
//   surface    trabalhar sobre uma superfície com uma ferramenta: o cursor diz onde, segurar faz
//   stirrer    mexer dentro de um recipiente: segurar mexe, e a vista fecha sozinha quando acaba
//   sessions   junta os quatro acima: a casca só conversa com o que estiver aberto
//   spatula    espátula dentro de um recipiente, mexendo em círculos sem salto
//   ritmo      gesto que gira numa cadência: segurar acelera, soltar freia (ou motor ligado no clique)
//   pilha      peças que encaixam umas sobre as outras e andam juntas
//   mergulho   descer uma peça que flutua num líquido, segurando o clique (densímetro)
//   vagas      peças que moram numa bandeja e vão junto com ela
//   escova     escovar a malha de uma peneira, por baixo e por cima, segurando o clique
//   enxague    lavar uma peça sob a torneira, até a água sair limpa
//   assistir   um trabalho demorado que se vê acontecer, sem gesto (a mistura da pasta)
//   grafico    gráfico em SVG para o caderno, com eixo comum ou logarítmico
//   dose       mostrador comum: valor, rótulo e o quanto falta (barrinha)
//   scoopLoad  quanto solo aparece na concha
//   column     decantação numa coluna de água, por faixas de tamanho de grão
//   match      riscar o fósforo perto da vista e levar o palito aceso até o alvo
//   gripper    pegador: segura uma peça quente por vez, leva e solta no lugar
//   guide      dica e seta-guia tiradas da mesma função next(na mão) -> [texto, peça a pegar, onde usar]
//   steps      etapas no formato do painel, com a atual marcada
//   num        número com vírgula
(function (root) {
  'use strict';

  function num(v, d) { return v == null || isNaN(v) ? '—' : (Math.round(v * Math.pow(10, d)) / Math.pow(10, d)).toFixed(d).replace('.', ','); }

  // ---- cena: o que todo scene.js declarava do mesmo jeito
  function sceneKit(o) {
    const T = o.T, K = o.K, MT = o.MT, IT = {}, ST = {};
    function item(id, kind, g, x) {
      const hd = root.EduSolosPoses.get(kind);
      const it = Object.assign({ id: id, kind: kind, g: g, slot: null, drag: true, lip: 4, show: function () {}, holdOffset: hd[0], holdRot: hd[1] }, x || {});
      g.userData.it = id; IT[id] = it;
      return it;
    }
    function station(id, g, slots, x) {
      const s = Object.assign({ id: id, g: g, slots: (slots || []).map(function (p) { return { p: p, it: null }; }) }, x || {});
      g.userData.st = id; ST[id] = s;
      return s;
    }
    return {
      IT: IT, ST: ST, item: item, station: station,
      grp: function (p, x, y, z) { return K.pivot(p, x, y, z); },
      posOf: function (it) { const p = it.g.position; return [p.x, p.z, p.y]; },
      setPos: function (it, x, y, z) { it.g.position.set(x, z, y); },
      // solo granulado; x muda cor, textura ou rugosidade
      soilMat: function (color, x) {
        return new T.MeshStandardMaterial(Object.assign({ color: color, map: MT.tex.soil || null, roughnessMap: MT.tex.soilRough || null, bumpMap: MT.tex.soilBump, bumpScale: 1.05, roughness: 0.94, metalness: 0.02 }, x || {}));
      }
    };
  }

  // ---- mostrador comum: v de min a max está bom. k (0 a 1) acende a borda da tela; z diz se está no ponto ou passou
  // 0,5 % de folga: quando o mostrador, arredondado, já diz o mínimo, ele vale
  const CHEGOU = 0.995;
  function dose(v, min, max, t, label) { return { t: t, label: label || '', k: Math.max(0, Math.min(1, v / min)), z: v < min * CHEGOU ? '' : v <= max ? 'ok' : 'alto' }; }

  // ---- concha: CONCHA é o que ela leva cheia nos ensaios de porção pequena (g); r é a fração cheia
  const CONCHA = 250;
  function scoopLoad(mesh, r) {
    mesh.visible = r > 0.001;
    if (!mesh.visible) return;
    const q = Math.max(0, Math.min(1, r || 0)), sy = 0.42 + 0.58 * q;
    mesh.scale.set(0.80 + 0.20 * q, sy, 0.72 + 0.28 * q);
    mesh.position.y = (1 - sy) * 2.15;
  }

  // ---- o começo de toda cena de bancada. opt é o que a casca passa; o = { active, hide, BL, bench: 'car' para a bancada de Caracterização, ensaio (nome no quadro, se active não disser), staticOven, mark: [[x0, y0, x1, y1], ...],
  // fundo (cor sem a sala), target e shadow (luz), fov, room: { box, windows, xs }, pillars }
  // o caderno parado da bancada de caracterização: cada ensaio tem o dele
  function cadernoParado(lab, T) {
    const car = lab.zones.car, eq = Object.keys(lab.eq).map(function (k) { return lab.eq[k]; }); lab.scene.updateMatrixWorld(true);
    return car.children.filter(function (c) { if (eq.indexOf(c) >= 0) return false; const b = new T.Box3().setFromObject(c); return b.min.y > 89 && b.max.y < 96 && b.min.x > 240 && b.max.x < 272 && b.min.z > 50; });
  }
  function labScene(opt, o) {
    const T = opt.T, K = opt.kit, MT = root.EduSolosMats(T), M = MT.M, P = root.EduSolosModels(T, K, M), Z = 90, BL = o.BL;
    const scene = new T.Scene(), root3 = new T.Group(), cam = new T.PerspectiveCamera(o.fov || 58, 1.6, 2, 3000);
    scene.background = MT.col(o.fundo || '#cfc5b3'); scene.add(root3);
    P.lights(scene, MT, { target: o.target || [170, 60, 60], shadow: o.shadow });
    // o laboratório inteiro em volta do balcão; sem ele (testes de cena, estúdio), uma sala simples
    const LR = opt.B && opt.labOpt && root.EduSolosLabRoom ? root.EduSolosLabRoom({ T: T, P: P, M: M, MT: MT, kit: K, B: opt.B, labOpt: opt.labOpt, active: o.active, hide: o.bench ? function (lab) { return cadernoParado(lab, T).concat(o.hide ? o.hide(lab) : []); } : o.hide, leva: o.leva, frame: o.bench ? 'lab' : undefined, ensaio: o.ensaio, staticOven: o.staticOven, c: 860, front: 940 }) : null;
    if (LR) {
      root3.add(LR.g); LR.env(scene, cam);
      [o.bench ? [58, 0, 482, 94] : [-2, 0, BL + 2, 94]].concat(o.mark || []).forEach(function (q) { LR.walk.mark(q[0], q[1], q[2], q[3]); });
    } else {
      const r = o.room || {}, box = r.box || { x0: -70, x1: BL + 80, y0: -16, y1: 260, h: 290 };
      P.room(root3, box, { windows: r.windows || [[0, 128, 154, 236], [190, 318, 154, 236]], lamps: { xs: r.xs || [60, 200, 330], ys: [60, 170] } })
        .traverse(function (m) { if (m.isMesh) m.castShadow = false; });
      P.bench(root3, BL, Z, { pillars: o.pillars });
    }
    const kit = sceneKit({ T: T, K: K, MT: MT });
    return Object.assign({ T: T, K: K, MT: MT, M: M, P: P, Z: Z, BL: BL, scene: scene, root3: root3, cam: cam, LR: LR,
      BOUNDS: LR ? LR.bounds : { x0: -40, x1: BL + 50, y0: 108, y1: 240 }, BLOCKED: LR ? LR.walk.blocked : null }, kit);
  }
  // ---- outra bancada: lugar({ x, y, giro }) leva da coordenada local (x ao longo, y a partir da parede) à da cena
  function lugar(o) {
    const c = Math.cos(o.giro), s = Math.sin(o.giro);
    return { giro: o.giro, poe: function (g) { g.rotation.y = o.giro; g.position.x = o.x; g.position.z = o.y; },
      ponto: function (p) { return [o.x + p[0] * c + p[1] * s, o.y - p[0] * s + p[1] * c, p[2]]; } };
  }
  // a bancada da frente (450 cm) vista por um ensaio que fica na de caracterização
  const FRENTE = lugar({ x: 0, y: 860, giro: Math.PI / 2 });
  // a ilha da compactação, com a prensa, vista pelos mesmos ensaios
  const ILHA = lugar({ x: 560, y: 560, giro: -Math.PI / 2 });

  // o tanque de lavagem da sala, em coordenadas do laboratório; daFrente: o ensaio usa a bancada da frente como eixo.
  // cena(L, daFrente, cor da água suja) põe a estação 'pia' e devolve { BICO, LAVA, TANQUE, SPOT, perto(eye, at) }
  function tanque(L, daFrente, cor) {
    const c = function (p) { return daFrente ? [860 - p[1], p[0], p[2]] : p; }, T = L.T, o = c([618, 892, 0]), g = L.grp(L.root3, o[0], o[1], 0);
    const alvo = new T.Mesh(new T.BoxGeometry(98, 24, 98), new T.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false, colorWrite: false })); alvo.position.y = 96; alvo.castShadow = false; g.add(alvo);
    L.station('pia', g, [], { name: 'Tanque de lavagem', anchor: c([618, 900, 92]), info: 'Torneira e ralo. Segure a peça debaixo da água até ela sair limpa.' });
    const e = [618, 916.5, 77], p = c([618, 800, 0]);
    return { BICO: c([618, 921.5, 99.5]), LAVA: c(e), TANQUE: { x: o[0], y: o[1], w: 75.6, d: 75.6, fundo: 12.9, cheio: 11, cor: cor },   // a peça fica dentro do tanque, abaixo da borda
      VISTA: { label: 'Segure o clique para abrir a água', eye: c([e[0] + 9, e[1] - 44, e[2] + 50]), at: c([e[0], e[1] - 5, e[2] - 6]) }, SPOT: { n: 'Tanque de lavagem', x: p[0], y: p[1], yaw: daFrente ? Math.PI / 2 : Math.PI, pitch: -0.62 } };
  }

  function soilGrains(L, n, r, mat) {
    const l = [];
    for (let i = 0; i < n; i++) { const g = L.P.rock(L.root3, 0, 0, r, mat); g.visible = false; l.push(g); }
    return l;
  }

  // ---- solo num recipiente. o = { g, layer (malha de altura 1), mat, r (raio dos grãos), y (fundo), n, lvl(malha, h) }
  // devolve show(lote, altura da camada, massa em kg): camada fina demais vira grãos; o retido na peneira, sempre
  const GRAO = { '4,8 mm': 0.46, '2,0 mm': 0.27, '0,42 mm': 0.16 };
  function soilView(T, o) {
    // a mesma massa mostra a mesma quantidade de grãos em qualquer recipiente, até onde cabe
    const n = o.n || 130, gr = root.EduSolosModels.recipientes.graos({ T: T }, o.g, { soilMat: o.mat, r: o.r, y: o.y, n: n });
    return function (l, h, m) {
      if (h < 0.12) h = 0;
      o.lvl(o.layer, h);
      const solto = l && m > 1e-4 && (l.ret || !h);
      gr.mesh.position.y = h * 0.92;
      gr.set(solto ? Math.min(1, 130 / n * (0.3 + m / 0.4)) : 0, l && GRAO[l.ret] || 0.2);
    };
  }

  // ---- balança: o = { read(st) massa, over(st)?, show(st, valor, oscilando), done(st, item) }
  function balance(o) {
    const cur = {}, last = {};
    function show(st) {
      const b = cur[st], v = b ? b.disp : o.read(st), osc = !!b;
      const sig = (typeof v === 'number' && isFinite(v) ? v.toFixed(3) : String(v)) + '|' + (osc ? 1 : 0);
      if (last[st] === sig) return;
      last[st] = sig;
      o.show(st, v, osc);
    }
    return {
      start: function (st, item) {
        const g = o.read(st);
        if (o.over && o.over(st)) { delete cur[st]; delete last[st]; show(st); return; }
        cur[st] = { t: 0, target: g, disp: g * 0.88, item: item };
        show(st);
      },
      cancel: function (st) {
        if (st == null) { Object.keys(cur).forEach(function (k) { delete cur[k]; }); Object.keys(last).forEach(function (k) { delete last[k]; }); }
        else { delete cur[st]; delete last[st]; }
      },
      moving: function (st) { return !!cur[st]; },
      disp: function (st) { return cur[st] ? cur[st].disp : o.read(st); },
      show: show,
      tick: function (dt) {
        Object.keys(cur).forEach(function (st) {
          const b = cur[st];
          b.t += dt;
          const u = Math.min(1, b.t / 0.55);
          if (u < 1) { b.disp = Math.max(0, b.target * (1 - 0.14 * Math.exp(-u * 4.5) * Math.cos(u * 16))); show(st); return; }
          delete cur[st];
          show(st);
          if (root.EduSolosSound) root.EduSolosSound.get().balancaEstavel();
          o.done(st, b.item);
        });
      }
    };
  }

  // ---- pingar à mão. o = { T, an, sc, onFocus(pose|null), onGauge(g|null), onEnd(peça), toast, sound }
  // open({ tool, level(), set(nível), target, tol, min, max, step, over: ponto da peça, drip: [x, y, z de onde cai],
  //        focus, mark (malha do traço), ok(), msg: { start, below, above, ok } })
  // Abaixo do alvo, segurar pinga; acima, retira. Soltar dentro da tolerância conclui.
  const COR_TRACO = '#2f7bff', COR_OK = '#22c55e', T_GOTA = 0.15;
  function dropper(o) {
    const T = o.T, an = o.an, sc = o.sc;
    const QV = new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 0, 1), Math.PI / 2);
    let d = null;
    function bulb(k) { const b = d.tool.ref && d.tool.ref.parts.bulbo; if (b) b.scale.set(1 - k, 1, 1 - k); }
    function paintMark(c) { if (d.mark) d.mark.material.color.set(c); }
    function open(c) {
      const h = c.tool, p0 = sc.posOf(h), q0 = h.g.quaternion.clone();
      o.onFocus(Object.assign({ label: 'Segure o clique para pingar' }, c.focus));
      d = Object.assign({ on: false, dir: 1, acc: 0, fall: 1, ready: false }, c);
      an.anim(0.5, function (u) { an.carry(h, p0, q0, c.over, 0, 0, an.sm(u), 3); h.g.quaternion.copy(q0).slerp(QV, an.sm(u)); },
        function () { if (d) { d.ready = true; o.toast(d.msg.start, 'info'); } });
    }
    function close() {
      if (!d) return;
      const h = d.tool;
      bulb(0); paintMark(COR_TRACO); d = null;
      sc.drops.forEach(function (q) { q.visible = false; });
      o.onGauge(null); o.onFocus(null); o.onEnd(h);
    }
    function hold(on) {
      if (!d || !d.ready) return;
      const dy = d.level() - d.target;
      if (on) { d.on = true; d.acc = T_GOTA * 0.6; d.dir = dy > d.tol ? -1 : 1; return; }
      if (!d.on) return;
      d.on = false;
      if (Math.abs(dy) > d.tol) { if (dy > 0) o.toast(d.msg.above); else o.toast(d.msg.below, 'info'); return; }
      const c = d;
      c.set(c.target); close(); c.ok(); o.toast(c.msg.ok, 'ok');
    }
    function tick(dt) {
      if (!d || !d.ready) return;
      if (d.on) {
        for (d.acc += dt; d.acc >= T_GOTA; d.acc -= T_GOTA) {
          d.set(Math.max(d.min, Math.min(d.max, d.level() + d.dir * d.step)));
          if (d.dir > 0) { d.fall = 0; if (o.sound) o.sound('gota'); }
        }
      }
      const dy = d.level() - d.target, dr = sc.drops[0];
      o.onGauge({ dy: dy, tol: d.tol, k: Math.max(0, 1 - Math.abs(dy)), z: Math.abs(dy) <= d.tol ? 'ok' : dy > 0 ? 'alto' : '' });
      paintMark(Math.abs(dy) <= d.tol ? COR_OK : COR_TRACO);
      d.fall = Math.min(1, d.fall + dt / 0.13);
      dr.visible = d.fall < 1; dr.scale.setScalar(0.6);
      dr.position.set(d.drip[0], an.lerp(d.drip[2], d.surface(), d.fall * d.fall), d.drip[1]);
      bulb(d.on ? 0.10 * Math.abs(Math.sin(d.acc / T_GOTA * Math.PI)) : 0);
    }
    return { open: open, close: close, hold: hold, tick: tick, active: function () { return !!d; }, reset: function () { if (d) { bulb(0); paintMark(COR_TRACO); } d = null; } };
  }

  // ---- despejar aos poucos. o = { an, sc, onFocus, onGauge, onEnd(peça), toast, sound }
  // open({ tool, at: [x, y, z], tilt, reach, lift, rate (número ou função), min, max, level(), left() (o que resta na ferramenta), add(dv),
  //        gauge(v) (veja dose), view: [atrás, de lado, acima], flow(from, at, fase), before(fim), after(fim), ok(v),
  //        msg: { start, below, over, empty } })
  //        mais: { de() ponto do solo, pega() enche a ferramenta e diz se conseguiu }
  // Segurar inclina e despeja; soltar endireita. Com pelo menos min, soltar conclui; em max, para sozinho. Antes de min a vista
  // nunca fecha sozinha: a ferramenta vazia busca mais com mais; sem ter de onde, espera a pessoa sair (Esc).
  function pourer(o) {
    const an = o.an, sc = o.sc;
    let d = null;
    function pose() { d.tool.g.rotation.set(0, d.yaw, -d.a); }
    function stopFlow() { an.hideStream(); sc.grains.forEach(function (g) { g.visible = false; }); if (o.sound) o.sound('stop'); }
    function open(c) {
      // lado: vista de frente, com a ferramenta à direita do recipiente: { dist, desce (cm abaixo da boca para onde se olha) }
      const h = c.tool, p0 = sc.posOf(h), q0 = h.g.quaternion.clone(), yaw = c.lado ? Math.PI : an.yawTo(p0, c.at), vw = c.view || [30, 12, 26];
      const base = [c.at[0] - c.reach * Math.cos(yaw), c.at[1] + c.reach * Math.sin(yaw), c.at[2] + c.lift];
      const vx = -Math.cos(yaw), vy = Math.sin(yaw);   // do alvo para a pessoa
      if (c.lado) o.onFocus({ label: 'Segure o clique para despejar', eye: [c.at[0] + 1, c.at[1] + c.lado.dist, c.at[2] - c.lado.desce + 7], at: [c.at[0] + 4, c.at[1], c.at[2] - c.lado.desce] });
      else o.onFocus({ label: 'Segure o clique para despejar', eye: [c.at[0] + vx * vw[0] - vy * vw[1], c.at[1] + vy * vw[0] + vx * vw[1], c.at[2] + vw[2]], at: [c.at[0], c.at[1], c.at[2] + 3] });
      d = Object.assign({ yaw: yaw, base: base, a: 0, on: false, ready: false, t: 0, closing: false }, c);
      const me = d;
      an.anim(0.4, function (u) { an.carry(h, p0, q0, base, yaw, 0, an.sm(u), 3); }, function () {
        const go = function () { if (d === me) { me.ready = true; o.toast(me.msg.start, 'info'); } };
        if (me.before) me.before(go); else go();
      });
    }
    // ritmo fixo: perto do mínimo corre cada vez mais devagar, para dar para soltar no ponto. Ritmo em função já cuida disso
    function vazao() { if (typeof d.rate === 'function') return d.rate(); if (typeof d.min !== 'number') return d.rate; const f = (d.min - d.level()) / (0.25 * d.min); return d.rate * (f <= 0 ? 0.2 : Math.max(0.16, Math.min(1, f))); }
    function finish(done) {
      if (!d || d.closing) return;
      const me = d, a0 = d.a;
      d.closing = true; d.on = false; stopFlow();
      o.onGauge(null);
      an.anim(0.3, function (u) { me.a = a0 * (1 - an.sm(u)); me.tool.g.rotation.set(0, me.yaw, -me.a); }, function () {
        const end = function () { d = null; o.onFocus(null); if (done) me.ok(me.level()); o.onEnd(me.tool, me); };
        if (me.after) me.after(end); else end();
      });
    }
    // min: a quantidade que já serve, ou uma função que diz se já serve
    function basta() { return typeof d.min === 'function' ? d.min() : d.level() >= d.min * CHEGOU; }
    function hold(on) {
      if (d && d.buscando) { d.on = on; return; }
      if (!d || !d.ready || d.closing) return;
      if (on) { d.on = true; return; }
      if (!d.on) return;
      d.on = false; stopFlow();
      if (!basta()) o.toast(d.msg.below, 'info'); else if (!d.fica) finish(true);   // fica: só sai quando a pessoa quiser
    }
    // vazia antes do mínimo: vai ao solo, enche e volta, sem sair da vista
    function busca() {
      const me = d, h = d.tool; stopFlow(); if (d.seco) return;
      const p = d.mais && d.mais.de(); if (!p) { d.seco = true; o.toast(d.msg.empty); return; }
      d.ready = false; d.buscando = true; d.t = 0; an.arcGlide(h, [p[0], p[1], p[2] + 2], [0, d.yaw, -0.5], 0.5, function () {
        if (d !== me) return; if (!me.mais.pega()) { me.seco = true; o.toast(me.msg.empty); } else if (o.sound) o.sound('solo'); me.a = 0; const p1 = sc.posOf(h), q1 = h.g.quaternion.clone();
        an.anim(0.5, function (u) { an.carry(h, p1, q1, me.base, me.yaw, 0, an.sm(u), 5); }, function () { if (d !== me) return; me.ready = true; me.buscando = false; if (me.sair) finish(basta()); else if (!me.seco) o.toast('Concha cheia de novo. Continue segurando.', 'info'); });
      }, 8);
    }
    function tick(dt) {
      if (!d || !d.ready || d.closing) return;
      const alvo = d.on ? d.tilt : d.tilt * 0.45;
      d.a += (alvo - d.a) * (1 - Math.exp(-7 * Math.min(0.1, Math.max(0, dt || 0)))); pose();
      if (d.on && d.a > d.tilt * 0.85) {
        if (!d.t && o.sound) o.sound(d.snd || 'agua', 'corre');
        d.t += dt;
        const resta = d.left ? d.left() : Infinity;
        if (resta <= 1e-6) { if (basta()) finish(true); else busca(); return; }
        d.add(Math.max(0, Math.min(vazao() * dt, d.max - d.level(), resta)));
        d.flow(an.lipW(d.tool), d.at, d.t);
        if (d.level() >= d.max - 1e-6) { o.toast(d.msg.over); finish(true); return; }
      } else d.t = 0;
      o.onGauge(d.gauge(d.level()));
    }
    return { open: open, close: function () { if (d && d.buscando) d.sair = true; else finish(!!d && basta()); }, hold: hold, tick: tick, active: function () { return !!d; }, reset: function () { if (d) stopFlow(); d = null; } };
  }

  // pisseta sobre a boca de um recipiente, em a = [x, y, z da borda]: o bico fica sobre o meio, um dedo acima. x completa o despejo
  const JATO = { color: '#bce4ff', radius: 0.26, opacity: 0.66, arc: 1.2 };
  function jato(an, h, a, x) { const k = h.g.getObjectByName('socket_bico').position, c = Math.cos(0.42), s = Math.sin(0.42); return Object.assign({ tool: h, at: a, tilt: 0.42, reach: k.x * c + k.y * s + 0.6, lift: 1.6 - (k.y * c - k.x * s), view: [40, 16, 26], snd: 'agua', flow: function (de, para) { an.pourStream(de, para, 0.5, JATO); } }, x); }

  // o que muda pouco ao despejar com a concha; x completa (rate, min, max, level, add, gauge, ok, msg)
  function scoopPour(an, h, at, lot, x) {
    return Object.assign({ tool: h, at: at, tilt: 0.88, reach: (h.hw || 0) + 2.5, lift: 7.5, snd: 'rub', flow: function (from, to, t) { const ph = 0.05 + (t * 0.9) % 0.9; an.grainsFlow(from, to, lot, ph); if (an.pourStream) { const gm = (an.grM || (an.grains && an.grains[0] && an.grains[0].material)), col = (gm && gm.color) ? gm.color : '#9c6c52'; an.pourStream(from, to, 0.5, { color: col, radius: 0.32, opacity: 0.72, arc: 1.1, solo: true }); } } }, x);
  }

  // ---- ferramenta sobre uma superfície. o = { T, an, sc, onFocus, onGauge, onEnd, toast, sound }
  // open({ tool, center: [x, y, z], R, focus, height(x, z), pose(ferramenta, ponto, apertando, dt), act(x, z, vx, vz, dt),
  //        gauge(), snd, msg: { start }, onHold(liga) })
  function surface(o) {
    const T = o.T, an = o.an, sc = o.sc;
    const ray = new T.Raycaster(), pl = new T.Plane(new T.Vector3(0, 1, 0), 0), hp = new T.Vector3(), v2 = new T.Vector2();
    let d = null;
    function open(c) {
      const h = c.tool, p0 = sc.posOf(h), q0 = h.g.quaternion.clone();
      o.onFocus(c.focus);
      d = Object.assign({ x: 0, z: 0, tx: 0, tz: 0, on: false, ready: false }, c);
      const me = d, pos = new T.Vector3(), q1 = new T.Quaternion();
      c.pose(h, c.center, false, 0); pos.copy(h.g.position); q1.copy(h.g.quaternion);
      an.anim(0.45, function (u) { const e = an.sm(u); h.g.position.set(an.lerp(p0[0], pos.x, e), an.lerp(p0[2], pos.y, e) + 3 * Math.sin(Math.PI * e), an.lerp(p0[1], pos.z, e)); h.g.quaternion.copy(q0).slerp(q1, e); },
        function () { if (d === me) { me.ready = true; o.toast(me.msg.start, 'info'); } });
    }
    function close() {
      if (!d) return;
      const h = d.tool; hold(false); d = null;
      o.onGauge(null); o.onFocus(null); o.onEnd(h);
    }
    function hold(on) {
      if (!d || !d.ready || d.on === on) return;
      d.on = on;
      if (o.sound && d.snd) o.sound(on ? d.snd : 'stop', d.sndA);
      if (d.onHold) d.onHold(on);
      if (!on) an.hideStream();
    }
    // nd: cursor na tela; vira um ponto da superfície
    function aim(nd) {
      if (!d) return;
      pl.constant = -d.center[2];
      ray.setFromCamera(v2.set(nd[0], nd[1]), sc.cam);
      if (!ray.ray.intersectPlane(pl, hp)) return;
      const x = hp.x - d.center[0], z = hp.z - d.center[1], r = Math.hypot(x, z), k = r > d.R ? d.R / r : 1;
      d.tx = x * k; d.tz = z * k;
    }
    function tick(dt) {
      if (!d || !d.ready || !(dt > 0)) return;
      const e = Math.min(1, dt * 12), x0 = d.x, z0 = d.z;
      d.x += (d.tx - d.x) * e; d.z += (d.tz - d.z) * e;
      d.pose(d.tool, [d.center[0] + d.x, d.center[1] + d.z, d.center[2] + d.height(d.x, d.z)], d.on, dt);
      if (d.on) d.act(d.x, d.z, (d.x - x0) / dt, (d.z - z0) / dt, dt);
      o.onGauge(d.gauge());
    }
    return { open: open, close: close, hold: hold, aim: aim, tick: tick, active: function () { return !!d; }, reset: function () { d = null; an.hideStream(); } };
  }

  // ---- mexer com a ferramenta que já está dentro do recipiente. o = { onFocus, onGauge, toast }
  // open({ focus, stir(liga), gauge(), done() -> true quando acabou, msg: { start } })
  function stirrer(o) {
    let d = null, fim = 0;
    function open(c) { o.onFocus(c.focus); d = c; fim = 0; if (c.msg) o.toast(c.msg.start, 'info'); }
    function close() { if (!d) return; const c = d; d = null; c.stir(false); o.onGauge(null); o.onFocus(null); }
    return {
      open: open, close: close, active: function () { return !!d; },
      hold: function (on) { if (d) d.stir(on); },
      tick: function (dt) {
        if (!d) return;
        if (d.done()) { d.stir(false); fim += dt; if (fim > 0.7) close(); return; }
        o.onGauge(d.gauge());
      },
      reset: function () { d = null; }
    };
  }

  // ---- fósforo. o = { T, an, sc, sound, onReturn(peça) }; strike(caixa, alvo, fogo): alvo = { p: onde a cabeça do palito
  // encosta, yaw, tilt: para onde o palito aponta }. Ele entra e sai no próprio eixo, então nunca passa por cima da peça.
  function match(o) {
    const T = o.T, an = o.an, sc = o.sc, _q = new T.Quaternion();
    return function strike(it, alvo, fogo) {
      const pal = it.palito, gav = it.gaveta, fl = it.fl, p0 = sc.posOf(it), r0 = it.g.quaternion.clone(), cam = sc.cam;
      cam.updateMatrixWorld();
      const B = new T.Vector3(4.5, -7.5, -27).applyMatrix4(cam.matrixWorld);
      const qB = new T.Quaternion().setFromEuler(new T.Euler(0.42, new T.Euler().setFromQuaternion(cam.quaternion, 'YXZ').y - 0.15, 0, 'YXZ'));
      const ct = Math.cos(alvo.tilt), eixo = new T.Vector3(ct * Math.cos(alvo.yaw), Math.sin(alvo.tilt), -ct * Math.sin(alvo.yaw));
      const fim = new T.Vector3(alvo.p[0], alvo.p[2], alvo.p[1]), fora = fim.clone().addScaledVector(eixo, -13); fora.y += 0.8;
      const qF = new T.Quaternion().setFromEuler(new T.Euler(0, alvo.yaw, alvo.tilt));
      let w = null, q = null, t = 0, acesa = false;
      // a chama fica sempre em pé, em qualquer giro do palito
      function chama(k) { t = (typeof performance !== 'undefined' ? performance.now() : Date.now()) * 0.024; pal.updateMatrixWorld(true); pal.getWorldQuaternion(_q); fl.quaternion.copy(_q).invert(); fl.scale.set(k * (0.94 + 0.08 * Math.cos(t * 1.7)), k * (0.94 + 0.12 * Math.sin(t)), k); }
      function solta() { sc.root3.attach(pal); w = pal.position.clone(); q = pal.quaternion.clone(); }
      an.seq([
        [0.34, function (u) { const e = an.sm(u); sc.setPos(it, an.lerp(p0[0], B.x, e), an.lerp(p0[1], B.z, e), an.lerp(p0[2], B.y, e)); it.g.quaternion.copy(r0).slerp(qB, e); }],
        [0.24, function (u) { gav.position.x = 2.8 * an.sm(u); }],
        [0.30, function (u) { const e = an.sm(u); pal.visible = true; pal.position.set(2.2 + 3 * e, 0.6 + 2.6 * Math.sin(e * 1.8), 0.5 * e); pal.rotation.set(0, 0, 0.3 * e); }],
        [0.30, function (u) { const e = an.sm(u); gav.position.x = 2.8 * (1 - e); pal.position.set(an.lerp(5.2, -1.5, e), an.lerp(3.1, 0.85, e), an.lerp(0.5, 2.75, e)); pal.rotation.set(0, 0.55 * e, an.lerp(0.3, -0.1, e)); }],
        // encosta na lixa e recua um pouco antes do golpe
        [0.16, function (u) { const e = an.sm(u); pal.position.set(-1.5 - 0.7 * e, 0.85, 2.75 - 0.5 * e); }],
        // risca rápido, de uma vez; a caixa cede com o golpe
        [0.17, function (u) {
          const e = u * u;
          pal.position.set(-2.2 + 5 * e, 0.85 + 0.2 * e, 2.25); it.g.position.x = B.x + 0.35 * Math.sin(Math.PI * u);
          if (u > 0.55) { if (!acesa) { acesa = true; fl.visible = true; if (o.sound) o.sound('fosforo'); } chama(0.3 + 1.2 * (u - 0.55)); }
        }],
        // a cabeça estoura e a chama assenta
        [0.42, function (u) {
          const e = an.sm(u);
          pal.position.set(2.8 + 1.4 * e, 1.05 + 1.9 * e, 2.25 + 0.9 * e); pal.rotation.set(0, 0.55, -0.1 + 0.35 * e);
          chama(u < 0.3 ? an.lerp(0.85, 2.1, u / 0.3) : an.lerp(2.1, 1, an.sm((u - 0.3) / 0.7)));
        }],
        [0.55, function (u) { if (!w) solta(); const e = an.sm(u); pal.position.lerpVectors(w, fora, e); pal.quaternion.copy(q).slerp(qF, e); chama(1 - 0.18 * Math.sin(Math.PI * u)); }],
        [0.34, function (u) { pal.position.lerpVectors(fora, fim, an.sm(u)); chama(0.85); }],
        [0.24, function (u) { chama(0.85 + 0.2 * u); if (u > 0.6 && fogo) { const f = fogo; fogo = null; f(); } }],
        [0.30, function (u) { pal.position.lerpVectors(fim, fora, an.sm(u)); chama(0.9); }],
        // duas sacudidas apagam o palito
        [0.42, function (u) {
          const s = Math.sin(u * Math.PI * 4) * (1 - u);
          pal.position.set(fora.x + s * 1.8, fora.y + 1.5 * u, fora.z); pal.quaternion.copy(qF).multiply(_q.setFromAxisAngle(new T.Vector3(0, 1, 0), s * 0.35));
          if (u < 0.4) chama(0.9 - u); else fl.visible = false;
        }]
      ], function () {
        if (fogo) fogo();
        fl.visible = false; fl.scale.setScalar(1); fl.quaternion.identity(); pal.visible = false; gav.position.x = 0;
        it.g.attach(pal); pal.position.set(0, 0.6, 0); pal.rotation.set(0, 0, 0);
        o.onReturn(it);
      });
    };
  }

  // ---- pegador. o = { T, an, sc, onRegrab(pegador), onGrip(peça) }; a peça pega fica em h.cap e anda junto, sempre em pé.
  // via: 'frente' entra na horizontal (estufa, prateleira) e 'cima' desce sobre a peça (dessecador, balança, bancada)
  function gripper(o) {
    const T = o.T, an = o.an, sc = o.sc, TIP = root.EduSolosModels.recipientes.PEGA, ALT = 2.3;   // altura da garra na peça
    const _q = new T.Quaternion(), _y = new T.Quaternion(), _e = new T.Euler(0, 0, 0, 'YXZ'), _v = new T.Vector3();
    function pose(h, p, via) {
      const frente = via === 'frente', yaw = frente ? Math.PI / 2 : an.yawTo(sc.posOf(h), p);
      const q = new T.Quaternion().setFromEuler(new T.Euler(0, yaw, frente ? -0.28 : -0.95));
      const g = new T.Vector3(p[0], p[2] + ALT, p[1]).sub(_v.set(TIP, 0.6, 0).applyQuaternion(q));
      const fora = g.clone(); if (frente) { fora.z += 22; fora.y += 1; } else fora.y += 11;
      return { q: q, g: g, fora: fora };
    }
    function vai(h, a, b, qa, qb) { return function (u) { const e = an.sm(u); h.g.position.lerpVectors(a, b, e); h.g.quaternion.copy(qa).slerp(qb, e); emPe(h); }; }
    // a peça pega acompanha a garra sem tombar
    function emPe(h) {
      const c = h.cap;
      if (!c) return;
      _q.copy(h.g.quaternion).invert();
      _e.setFromQuaternion(h.g.quaternion, 'YXZ');
      c.g.position.set(0, -ALT, 0).applyQuaternion(_q).add(_v.set(TIP, 0.6, 0));
      c.g.quaternion.copy(_q).multiply(_y.setFromEuler(_e.set(0, _e.y - Math.PI / 2, 0, 'YXZ')));
    }
    function pegar(h, it, via, done) {
      const P = pose(h, sc.posOf(it), via), a = h.g.position.clone(), q = h.g.quaternion.clone();
      an.seq([
        [0.40, function (u) { h.abre(0.45 * u); vai(h, a, P.fora, q, P.q)(u); }],
        [0.30, vai(h, P.fora, P.g, P.q, P.q)],
        [0.16, function (u) { h.abre(0.45 * (1 - u)); }]
      ], function () {
        h.g.attach(it.g); h.cap = it; h.noDrop = true;
        if (o.onGrip) o.onGrip(it);
        an.anim(0.34, vai(h, P.g, P.fora, P.q, P.q), function () { if (done) done(); o.onRegrab(h); });
      });
    }
    // fim: 'mao' devolve o pegador à mão; done roda assim que a peça fica no lugar
    function soltar(h, p, via, done, depois) {
      const P = pose(h, p, via), a = h.g.position.clone(), q = h.g.quaternion.clone(), it = h.cap;
      an.seq([[0.42, vai(h, a, P.fora, q, P.q)], [0.32, vai(h, P.fora, P.g, P.q, P.q)]], function () {
        largar(h); sc.setPos(it, p[0], p[1], p[2]); it.g.rotation.set(0, 0, 0);
        if (done) done(it);
        an.seq([[0.14, function (u) { h.abre(0.45 * u); }], [0.30, vai(h, P.g, P.fora, P.q, P.q)]], function () { h.abre(0.3); if (depois) depois(); else o.onRegrab(h); });
      });
    }
    function largar(h) { if (!h.cap) return; sc.root3.attach(h.cap.g); h.cap = null; h.noDrop = false; }
    return { pegar: pegar, soltar: soltar, largar: largar, tick: function (h) { emPe(h); } };
  }

  // ---- espátula. o = { T, an, sc, tool, alvos: { id: { t inclinação, y fundo, r0, r1 raios, k escala } }, onIn(recipiente) }
  // O recipiente é uma peça ou estação. poe(id) leva a espátula para dentro; mexe(id ou null) liga e desliga
  function spatula(o) {
    const T = o.T, an = o.an, sc = o.sc, e = o.tool, G = { phi: 0.6, rr: 0, w: 0, indo: false, ang: -Math.PI / 2, alvo: -Math.PI / 2, on: null };
    function rec(id) { return sc.IT[id] || sc.ST[id]; }
    // o cabo sai para a direita da pessoa, sem cobrir o solo
    function vira(c) {
      const w = c.g.getWorldPosition(new T.Vector3()), q = c.g.getWorldQuaternion(new T.Quaternion()).invert(), d = new T.Vector3(sc.cam.position.x - w.x, 0, sc.cam.position.z - w.z);
      if (d.length() < 12) d.set(0, 0, 1);
      d.normalize().applyQuaternion(q);
      return Math.atan2(-d.z, d.x) + 0.9;
    }
    function pose(id, phi, rr) {
      const c = o.alvos[id], L = 6.3, tilt = c.t + Math.sin(phi * 2) * 0.1, ang = G.ang + Math.sin(phi) * 0.22, ct = Math.cos(tilt), st = Math.sin(tilt);
      e.g.position.set(rr * Math.cos(phi) + L * ct * Math.cos(ang), c.y + Math.sin(phi * 2) * 0.35 + L * st - 0.4 * ct, rr * Math.sin(phi) - L * ct * Math.sin(ang));
      e.g.rotation.set(0, ang, tilt); e.g.rotateX(Math.cos(phi) * 0.3);
    }
    function tick(dt) {
      const id = e.inC;
      if (!id || G.indo) return;
      const on = G.on === id, E = o.alvos[id], alvo = on ? E.r0 + (E.r1 - E.r0) * (0.6 + 0.4 * Math.sin(G.phi * 0.31)) : E.r0, da = Math.atan2(Math.sin(G.alvo - G.ang), Math.cos(G.alvo - G.ang));
      G.w += ((on ? 5.2 : 0) - G.w) * Math.min(1, dt * 5);
      if (!on && G.w < 0.02 && Math.abs(G.rr - alvo) < 0.02) return;
      G.phi += G.w * dt; G.rr += (alvo - G.rr) * Math.min(1, dt * 4); G.ang += da * Math.min(1, dt * 5);
      pose(id, G.phi, G.rr);
    }
    function mexe(id) { if (id && G.on !== id) G.alvo = vira(rec(id)); G.on = id; }
    function poe(id, done) {
      const c = rec(id), p = sc.posOf(c), p0 = sc.posOf(e), q0 = e.g.quaternion.clone(), y0 = an.yawTo(p0, p) + Math.PI;   // o cabo (+x) aponta para a mão
      G.indo = true;
      // chega por cima, com a ponta para baixo, e só então desce
      an.seq([[0.42, function (u) { an.carry(e, p0, q0, [p[0] + 5.5 * Math.cos(y0), p[1] - 5.5 * Math.sin(y0), p[2] + c.lip + 7], y0, 0.85, an.sm(u), 6); }]], function () {
        c.g.attach(e.g); e.inC = id; G.ang = G.alvo = vira(c); G.phi = 0.6; G.w = 0; G.rr = o.alvos[id].r0;
        const a0 = e.g.position.clone(), b0 = e.g.quaternion.clone(); pose(id, 0.6, G.rr);
        const a1 = e.g.position.clone(), b1 = e.g.quaternion.clone(); e.g.position.copy(a0); e.g.quaternion.copy(b0);
        an.anim(0.36, function (u) { const k = an.sm(u); e.g.position.lerpVectors(a0, a1, k); e.g.quaternion.copy(b0).slerp(b1, k); }, function () { G.indo = false; if (o.onIn) o.onIn(c); if (done) done(); });
      });
    }
    // a espátula volta a ser peça solta
    function tira() { if (e.g.parent !== sc.root3) sc.root3.attach(e.g); e.inC = null; G.indo = false; G.on = null; }
    return { poe: poe, tira: tira, mexe: mexe, tick: tick, reset: function () { G.indo = false; G.on = null; } };
  }

  // ---- cadência. o = { onFocus, onGauge, toast }
  // open({ focus, max, auto (voltas/s do motor, ou nada), gira(voltas acumuladas, voltas/s, dt), gauge(v), onLiga(liga), onClose, msg })
  function ritmo(o) {
    let d = null;
    function open(c) { o.onFocus(c.focus); d = Object.assign({ v: 0, n: 0, on: false }, c); if (c.msg) o.toast(c.msg.start, 'info'); }
    function close() { if (!d) return; const c = d; d = null; if (c.auto && c.on && c.onLiga) c.onLiga(false); o.onGauge(null); o.onFocus(null); if (c.onClose) c.onClose(); }
    return {
      open: open, close: close, active: function () { return !!d; }, reset: function () { d = null; },
      hold: function (on) { if (!d) return; if (!d.auto) { d.on = on; return; } if (on) { d.on = !d.on; if (d.onLiga) d.onLiga(d.on); } },
      tick: function (dt) {
        if (!d || !(dt > 0)) return;
        const alvo = d.on ? d.auto || d.max : 0;
        d.v += (alvo - d.v) * Math.min(1, dt / (d.auto ? 0.12 : 0.1));
        if (!d.on && d.v < 0.06) d.v = 0;
        d.n += d.v * dt; d.gira(d.n, d.v, dt);
        if (d) o.onGauge(d.gauge(d.v, d.on));
      }
    };
  }

  // ---- assistir: um trabalho demorado que se vê acontecer, sem gesto. o = { onFocus, onGauge }
  // open({ focus, dur (s), step(u de 0 a 1, dt), gauge(u), fim() }); fechar antes leva direto ao fim
  function assistir(o) {
    let d = null;
    function close() { if (!d) return; const c = d; d = null; if (c.u < 1) c.step(1, 0); o.onGauge(null); o.onFocus(null); c.fim(); }
    return {
      open: function (c) { o.onFocus(c.focus); d = Object.assign({ u: 0 }, c); }, close: close, active: function () { return !!d; }, reset: function () { d = null; },
      tick: function (dt) { if (!d || !(dt > 0)) return; d.u = Math.min(1, d.u + dt / d.dur); d.step(d.u, dt); o.onGauge(d.gauge(d.u)); if (d.u >= 1) close(); }
    };
  }

  // ---- mergulhar uma peça que flutua (densímetro), segurando o clique. o = { an, sc, onFocus, onGauge, onEnd(peça, flutuando), toast, sound }
  // open({ tool, em: [x, y], boca (z acima da borda), flut (z em que ela flutua), focus, flutuou(cm afundados além da conta),
  //        vive(dt) -> mostrador enquanto ela flutua, ou false para sair }). Soltar perto do ponto deixa flutuar; quem segura
  // demais afunda a peça, e ela balança por mais tempo
  function mergulho(o) {
    const an = o.an, sc = o.sc, FOLGA = 1.8, FUNDO = 6; let d = null;
    function poe(z) { sc.setPos(d.tool, d.em[0], d.em[1], z); d.tool.g.rotation.set(0, 0, 0); }
    function fim() { const c = d; d = null; if (o.sound) o.sound('stop'); o.onGauge(null); o.onFocus(null); o.onEnd(c.tool, c.fase > 0); }
    return {
      open: function (c) { o.onFocus(c.focus); d = Object.assign({ fase: 0, z: c.boca, on: false, ready: false, t: 0, A: 0 }, c); const me = d; an.arcGlide(c.tool, [c.em[0], c.em[1], c.boca], [0, 0, 0], 0.5, function () { if (d !== me) return; me.ready = true; if (me.sair) fim(); else o.toast('Segure o clique para descer devagar e solte quando ele flutuar.', 'info'); }, 6); },
      hold: function (on) { if (d) d.on = on; }, active: function () { return !!d; }, flutuando: function () { return !!d && d.fase === 2; },
      close: function () { if (!d) return; if (!d.ready) { d.sair = true; return; } if (d.fase === 1) { d.fase = 2; poe(d.flut); d.flutuou(Math.max(0, d.A - 0.6)); } fim(); }, reset: function () { d = null; },
      tick: function (dt) {
        if (!d || !d.ready || !(dt > 0)) return; const c = d;
        if (c.fase === 0) {
          if (c.on) { c.z = Math.max(c.flut - FUNDO, c.z - dt * (c.z > c.flut + 5 ? 16 : 8)); if (!c.agua && c.z < c.nivel) { c.agua = true; if (o.sound) o.sound('gota'); } }
          poe(c.z); const falta = c.z - c.flut; if (falta <= FOLGA && (!c.on || falta <= -FUNDO)) { c.fase = 1; c.t = 0; c.A = Math.max(0.35, Math.abs(falta)); c.s = falta < 0 ? -1 : 1; return; }
          o.onGauge(falta > FOLGA ? { t: 'Descendo', label: 'Segure o clique', k: 1 - falta / (c.boca - c.flut) } : falta > -1.4 ? { t: 'Solte: ele flutua', label: '', k: 1, z: 'ok' } : { t: 'Fundo demais', label: 'Solte o clique', k: 1, z: 'alto' }); return;
        }
        if (c.fase === 1) { c.t += dt; const e = c.A * Math.exp(-c.t * 1.15); poe(c.flut + c.s * e * Math.cos(c.t * 6.4)); o.onGauge({ t: 'Balançando', label: 'Espere parar' }); if (e < 0.07) { c.fase = 2; poe(c.flut); c.flutuou(c.s < 0 ? c.A : 0); } return; }
        const g = c.vive(dt); if (d !== c) return; if (g === false) fim(); else o.onGauge(g);
      },
      // muda a altura em que ela flutua (a densidade da água muda com o tempo)
      nivela: function (z) { if (d && d.fase === 2) { d.flut = z; poe(z); } }
    };
  }

  // ---- pilha: peças que encaixam umas sobre as outras e andam juntas (peneiras, cilindros, células).
  // o = { an, sc, base, altura(peça) quanto ela sobe a pilha, encaixe (cm que entram na de baixo), som(peça) }
  // A de cima se pega sozinha; pela base vai a pilha toda. Cada peça empilhada fica com it.com = base
  function pilha(o) {
    const an = o.an, sc = o.sc, base = o.base, l = [], V = base.g.position.clone(); let indo = null;
    function h(n) { let z = o.altura(base); for (let i = 0; i < n; i++) z += o.altura(l[i]) - o.encaixe; return z; }
    function onde(n) { base.g.updateMatrixWorld(true); V.set(0, h(n), 0).applyMatrix4(base.g.matrixWorld); return [V.x, V.z, V.y]; }
    return {
      pecas: l, tem: function (it) { return l.indexOf(it) >= 0; }, topo: function () { return l[l.length - 1] || base; },
      // topo da pilha, em cm acima da base
      total: function () { return h(l.length) + (l.length ? o.encaixe : 0); }, onde: function () { return onde(l.length); },
      poe: function (it, done) { const p = onde(l.length); l.push(it); it.com = base; indo = it; an.arcGlide(it, p, [0, 0, 0], 0.4, function () { indo = null; if (o.som) o.som(it); if (done) done(); }); },
      // tira a de cima; devolve null se a peça não for ela
      tira: function (it) { if (l[l.length - 1] !== it) return null; l.pop(); it.com = null; return it; },
      // põe sem animação (reinício e testes)
      ja: function (it) { l.push(it); it.com = base; }, limpa: function () { l.forEach(function (i) { i.com = null; }); l.length = 0; indo = null; },
      tick: function () {
        if (!l.length) return;
        base.g.updateMatrixWorld(false);
        const mw = base.g.matrixWorld, bq = base.g.quaternion;
        for (let i = 0; i < l.length; i++) {
          const it = l[i]; if (it === indo) continue;
          V.set(0, h(i), 0).applyMatrix4(mw);
          sc.setPos(it, V.x, V.z, V.y); it.g.quaternion.copy(bq);
        }
      }
    };
  }

  // ---- vagas: peças que moram numa bandeja e vão junto com ela (cápsulas). o = { T, an, sc, base (com vagas), itens (com vaga), som }
  function vagas(o) {
    const V = new o.T.Vector3(), base = o.base, sc = o.sc;
    function onde(c) { const q = base.vagas[c.vaga]; base.g.updateMatrixWorld(true); V.set(q[0], q[2], q[1]).applyMatrix4(base.g.matrixWorld); return [V.x, V.z, V.y]; }
    return { onde: onde, tick: function () {
      let updated = false;
      for (let i = 0; i < o.itens.length; i++) {
        const c = o.itens[i]; if (c.com !== base) continue;
        if (!updated) { base.g.updateMatrixWorld(false); updated = true; }
        const q = base.vagas[c.vaga];
        V.set(q[0], q[2], q[1]).applyMatrix4(base.g.matrixWorld);
        sc.setPos(c, V.x, V.z, V.y); c.g.quaternion.copy(base.g.quaternion);
      }
    },
      guarda: function (c, done) { o.an.arcGlide(c, onde(c), [0, 0, 0], 0.36, function () { c.com = base; if (o.som) o.som(c); if (done) done(); }); } };
  }

  // ---- escovar a malha de uma peneira, segurando o clique. o = { T, an, sc, it (a escova, cerdas para +x), sound, lot, toast, onVista(pose), onFocus, onGauge, onEnd(h, terminou) }
  // open({ h, em, comeca(), cima(f), sai(terminou) }): segurar vira a peneira sobre o recipiente (em) e o retido cai; depois a escova
  // varre a malha. cima recebe quanto já caiu, de 0 a 1; comeca avisa que vai começar a cair, e sai, que a vista fechou
  function escova(o) {
    const T = o.T, an = o.an, sc = o.sc, e = o.it, MALHA = 1.25, EIXO = 1.62, V = new T.Vector3(), Q = new T.Quaternion(), E = new T.Euler(), DUR = [1.5, 1.9], A = 1.75, yaw = Math.PI + 0.5, dx = Math.cos(yaw), dy = -Math.sin(yaw), ca = Math.cos(A), sa = Math.sin(A); let L = 0, d = null;
    function comp() { if (!L) { const q = e.g.quaternion.clone(); e.g.quaternion.identity(); e.g.updateMatrixWorld(true); L = new T.Box3().setFromObject(e.g).max.x - e.g.getWorldPosition(V).x; e.g.quaternion.copy(q); } return L; }
    // onde fica a escova para a ponta das cerdas tocar em p (x, y, z)
    function base(p, y, t) { V.set(comp(), EIXO, 0).applyQuaternion(Q.setFromEuler(E.set(0, y, t))); return [p[0] - V.x, p[1] - V.z, p[2] - V.y]; }
    function toca(p, y, t) { const b = base(p, y, t); sc.setPos(e, b[0], b[1], b[2]); e.g.quaternion.setFromEuler(E.set(0, y, t)); }
    function vai(p, y, t, s, done) { an.arcGlide(e, base(p, y, t), [0, y, t], s, done, 3); }
    function calado() { sc.grains.forEach(function (g) { g.visible = false; }); if (o.sound) o.sound('stop'); }
    const YC = yaw - Math.PI, TC = -0.35, LEVA = 0.88;   // LEVA: o que cai só de virar a peneira; o resto sai na escova
    // ponto da malha a x do centro, para o lado que despeja, com a peneira virada
    function malha(x, s) { const b = d.b, u = x * ca + (MALHA + 0.15) * sa; return [b[0] + dx * u - dy * s, b[1] + dy * u + dx * s, b[2] - x * sa + (MALHA + 0.15) * ca]; }
    // três passadas de cima para baixo, cada uma numa faixa da malha
    function pontoC(u) { const n = Math.min(2.999, u * 3), f = n % 1; return malha(f < 0.7 ? an.lerp(-3, 7, an.sm(f / 0.7)) : an.lerp(7, -3, an.sm((f - 0.7) / 0.3)), an.lerp(-4, 4, u)); }
    function pronta(me) { if (d !== me) return; me.ready = true; if (me.sair) { encerra(false); return; } o.toast(me.fase ? 'Segure o clique para varrer o que ficou na malha.' : 'Segure o clique para virar a peneira sobre a cuba.', 'info'); }
    // vira o quanto já se segurou: a peneira para onde a pessoa soltar
    function inclina(k) { const me = d; me.h.g.position.set(me.b[0], me.b[2] + 1.5 * (1 - k), me.b[1]); me.h.g.quaternion.setFromEuler(E.set(0, yaw, -A * (0.18 + 0.82 * k))); }
    function open(c) {
      const em = c.em; d = Object.assign({ fase: 0, u: 0, on: false, ready: false, sair: false, b: [em[0] - dx * 2, em[1] - dy * 2, em[2] + 12.6] }, c); const me = d, h = c.h, p0 = sc.posOf(h), q0 = h.g.quaternion.clone(); me.borda = [me.b[0] + dx * 2.6, me.b[1] + dy * 2.6, me.b[2] - 11];
      if (me.comeca) me.comeca(); o.onFocus({ label: 'Despejar o retido na cuba', eye: [em[0] - 24, em[1] + 42, em[2] + 26], at: [em[0], em[1], em[2] + 9] });
      an.anim(0.5, function (u) { an.carry(h, p0, q0, [me.b[0], me.b[1], me.b[2] + 1.5], yaw, -A * 0.18, an.sm(u), 4); }, function () { pronta(me); });
    }
    // derramado: a escova chega pela frente, sem atravessar o aro
    function varre() {
      const me = d; calado(); me.ready = false; me.fase = 1; me.u = 0; o.onGauge(null); o.onVista({ label: 'Varrer a malha com a escova', eye: [me.em[0] - 24, me.em[1] + 42, me.em[2] + 26], at: [me.em[0], me.em[1], me.em[2] + 9] });
      const fora = malha(-3, 0); fora[0] += dx * 20 + 4; fora[1] += dy * 20 + 8; vai(fora, YC, TC, 0.5, function () { vai(malha(-3, -4), YC, TC, 0.28, function () { pronta(me); }); });
    }
    function encerra(fim) { const me = d; calado(); d = null; if (me.sai) me.sai(fim); o.onGauge(null); o.onFocus(null); guarda(); const q0 = me.h.g.quaternion.clone(); an.anim(0.2, function (u) { me.h.g.quaternion.copy(q0).slerp(Q.set(0, 0, 0, 1), an.sm(u)); }, function () { o.onEnd(me.h, fim); }); }
    function hold(on) { if (!d) return; d.on = on; if (!on) calado(); else if (d.ready && o.sound) o.sound('rub', d.fase ? 'aspero' : 'areia'); }
    function tick(dt) {
      if (!d || !d.ready) return;
      if (d.on && dt > 0) {
        d.u = Math.min(1, d.u + dt / DUR[d.fase]); const k = 0.05 + (d.u * 3 % 1) * 0.9;
        if (!d.fase) { inclina(an.sm(Math.min(1, d.u * 1.7))); const v = Math.max(0, (d.u - 0.35) / 0.65); if (v > 0) { an.grainsFlow(d.borda, d.em, o.lot, k); d.cima(v * LEVA); } if (d.u >= 1) { varre(); return; } }
        else { toca(pontoC(d.u), YC, TC); an.grainsFlow(d.borda, d.em, o.lot, k); d.cima(LEVA + (1 - LEVA) * d.u); if (d.u >= 1) { encerra(true); return; } }
      }
      o.onGauge(d.fase ? { t: 'Varrendo a malha', label: 'O que ficou preso', k: d.u } : { t: 'Despejando o retido', label: 'Vire a peneira sobre a cuba', k: d.u });
    }
    function guarda() { const c = e.home0; an.arcGlide(e, c, [0, 0, 0], 0.4, function () { if (o.sound) o.sound('put', e.kind); }); }
    return { open: open, hold: hold, tick: tick, active: function () { return !!d; }, close: function () { if (!d) return; if (d.ready) encerra(false); else d.sair = true; }, reset: function () { if (d) calado(); d = null; } };
  }

  // ---- lavar sob a torneira. o = { T, an, sc, onFocus, onGauge, onEnd(peça), toast, sound }
  // open({ tool, bico, em, focus, suja() de 0 (limpa) a 1, lava(dt), gauge(), msg }): segurar abre a água.
  // o.tanque = { x, y, w, d, fundo, cheio, cor (da água suja) }: a água cai pela malha, junta no fundo, turva, e escoa devagar
  function enxague(o) {
    const T = o.T, an = o.an, sc = o.sc, Q = o.tanque, N = 42, LIMPA = new T.Color('#cfe6ee'), cor = new T.Color(); let d = null, giro = 0, t = 0, g = null, nivel = 0, turva = 0, fluxo = 0, normAcc = 0;
    function mat(op, x) { return new T.MeshPhongMaterial(Object.assign({ color: LIMPA, transparent: true, opacity: op, shininess: 110, specular: new T.Color('#ffffff'), depthWrite: false }, x || {})); }
    function solta(m, r) { m.userData.ns = true; m.raycast = function () {}; m.castShadow = false; m.renderOrder = r; m.visible = false; sc.root3.add(m); return m; }
    function monta() {
      if (g) return g; g = {};
      g.jato = solta(new T.Mesh(new T.CylinderGeometry(0.62, 0.95, 1, 18, 6, true), mat(0.5, { side: T.DoubleSide })), 5);
      g.filme = solta(new T.Mesh(new T.CircleGeometry(o.raio, 32).rotateX(-Math.PI / 2), mat(0.5)), 4);
      g.gotas = solta(new T.InstancedMesh(new T.CylinderGeometry(0.09, 0.16, 1, 6), mat(0.62), N), 5); g.gotas.frustumCulled = false;
      g.poca = solta(new T.Mesh(new T.PlaneGeometry(Q.w, Q.d, 22, 22).rotateX(-Math.PI / 2), mat(0.8)), 3); g.onda = g.poca.geometry.attributes.position; return g;
    }
    const M = new T.Matrix4(), P = new T.Vector3(), E = new T.Vector3(), I = new T.Quaternion();
    function hold(on) { if (!d || !d.ready || d.on === on) return; d.on = on; if (o.sound) { if (on) o.sound('agua', 'corre'); else o.sound('stop'); } }
    function desenha(dt) {
      t += dt; const aberta = !!(d && d.on), s = d ? Math.min(1, d.suja()) : 0; fluxo += ((aberta ? 1 : 0) - fluxo) * Math.min(1, dt * (aberta ? 9 : 4));
      // o que chega suja a poça na proporção do que entra; o ralo leva sempre um pouco
      const entra = aberta ? dt * Q.cheio / 9 : 0; if (entra) turva = (turva * nivel + s * entra) / (nivel + entra); nivel = Math.max(0, Math.min(Q.cheio, nivel + entra) - dt * (aberta ? 0.18 : 0.34)); if (!nivel) turva = 0;
      if (!g && !aberta) return; const m = monta(); m.poca.visible = nivel > 0.02; m.jato.visible = m.filme.visible = m.gotas.visible = fluxo > 0.03 && !!d; const zp = Q.fundo + nivel;
      if (m.poca.visible) {
        m.poca.position.set(Q.x, zp, Q.y); m.poca.material.color.copy(LIMPA).lerp(Q.cor, Math.min(1, turva * 1.25)); m.poca.material.opacity = 0.42 + 0.5 * Math.min(1, turva * 1.6); const p = m.onda, cx = d ? d.em[0] - Q.x : 0, cy = d ? d.em[1] - Q.y : 0;
        for (let i = 0; i < p.count; i++) { const r = Math.hypot(p.getX(i) - cx, p.getZ(i) - cy); p.setY(i, fluxo * 0.5 * Math.sin(r * 0.62 - t * 13) * Math.exp(-r / 17) + 0.05 * Math.sin(p.getX(i) * 0.3 + t * 1.7)); } p.needsUpdate = true; normAcc += dt; if (normAcc >= 0.05) { normAcc = 0; m.poca.geometry.computeVertexNormals(); }
      }
      if (!d || !m.jato.visible) return;
      const e = sc.posOf(d.tool), z0 = e[2] + 2.2, h = d.bico[2] - z0; m.jato.position.set(d.bico[0] + Math.sin(t * 21) * 0.05, z0 + h / 2, d.bico[1]); m.jato.scale.set(fluxo * (1 + 0.07 * Math.sin(t * 31)), h, fluxo * (1 + 0.07 * Math.cos(t * 27)));
      cor.copy(LIMPA).lerp(Q.cor, s); m.filme.position.set(e[0], z0 - 0.15 + 0.1 * Math.sin(t * 9), e[1]); m.filme.material.color.copy(cor); m.filme.material.opacity = fluxo * (0.35 + 0.4 * s);
      // a água passa pela malha em fios e pingos
      m.gotas.material.color.copy(cor); const cai = e[2] - 0.4 - zp; for (let i = 0; i < N; i++) { const a = i * 2.39996, r = o.raio * 0.86 * Math.sqrt((i + 0.5) / N), u = (t * (1.9 + 0.5 * ((i * 7) % 5) / 5) + i * 0.377) % 1, c = 2.2 + 7 * u; P.set(e[0] + Math.cos(a) * r, Math.max(zp + c / 2, e[2] - 0.4 - cai * u * u - c / 2), e[1] + Math.sin(a) * r); E.set(fluxo, c, fluxo); M.compose(P, I, E); m.gotas.setMatrixAt(i, M); } m.gotas.instanceMatrix.needsUpdate = true;
      if (an.part && Math.random() < fluxo * 0.7) { const a = Math.random() * 6.28, r = Math.random() * o.raio * 0.8; an.part.respingo([e[0] + Math.cos(a) * r, e[1] + Math.sin(a) * r, zp]); }
    }
    return {
      open: function (c) { o.onFocus(c.focus); d = Object.assign({ on: false, ready: false }, c); const me = d; giro = 0; an.arcGlide(c.tool, c.em, [0, 0, 0], 0.5, function () { if (d === me) { me.ready = true; o.toast(c.msg.start, 'info'); } }, 8); },
      close: function () { if (!d) return; const c = d; hold(false); d = null; fluxo = 0; o.onGauge(null); o.onFocus(null); o.onEnd(c.tool); }, nivel: function () { return nivel; }, turva: function () { return turva; },
      hold: hold, active: function () { return !!d; }, reset: function () { d = null; nivel = turva = fluxo = 0; if (g) Object.keys(g).forEach(function (k) { if (g[k].isObject3D) g[k].visible = false; }); },
      tick: function (dt) {
        if (!(dt > 0)) return;
        if (d && d.ready) { if (d.on) { giro += dt * 5; d.lava(dt); const e = d.em; sc.setPos(d.tool, e[0] + Math.cos(giro) * 1.8, e[1] + Math.sin(giro) * 1.8, e[2]); d.tool.g.rotation.set(Math.sin(giro) * 0.05, 0, Math.cos(giro) * 0.05); } o.onGauge(d.gauge()); }
        desenha(dt);
      }
    };
  }

  // ---- gráfico para o caderno. o = { w, h, x: { min, max, log, ticks, t }, y: { min, max, ticks, t }, pts: [[x, y, rótulo]], linha: fn(x), marca: [x, y, texto],
  // vazios: pontos provisórios, linhas: [{ f: fn(x), x0, x1, t: nome na ponta, tr: true tracejada }]; y.d: casas decimais }
  function grafico(o) {
    const W = o.w || 300, H = o.h || 190, x0 = 40, x1 = W - 10, y0 = H - 34, y1 = 12, L = function (v, e) { return e.log ? Math.log(Math.max(1e-9, v)) : v; };
    const X = function (v) { return x0 + (L(v, o.x) - L(o.x.min, o.x)) / (L(o.x.max, o.x) - L(o.x.min, o.x)) * (x1 - x0); }, Y = function (v) { return y0 - (L(v, o.y) - L(o.y.min, o.y)) / (L(o.y.max, o.y) - L(o.y.min, o.y)) * (y0 - y1); };
    const f = function (v) { return v.toFixed(1); }, txt = function (x, y, t, a, x2) { return '<text x="' + f(x) + '" y="' + f(y) + '" text-anchor="' + a + '"' + (x2 || '') + '>' + t + '</text>'; };
    let h = '<svg class="cad-gr' + (o.arrasta ? ' cad-puxa" data-arrasta="' + o.arrasta : '') + '" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + (o.alt || o.y.t + ' por ' + o.x.t) + '">';
    o.x.ticks.forEach(function (v) { h += '<path class="gd" d="M' + f(X(v)) + ' ' + y0 + 'V' + y1 + '"/>' + txt(X(v), y0 + 13, num(v, v % 1 ? (v < 0.01 ? 3 : v < 0.1 ? 2 : 1) : 0), 'middle'); });
    o.y.ticks.forEach(function (v) { h += '<path class="gd" d="M' + x0 + ' ' + f(Y(v)) + 'H' + x1 + '"/>' + txt(x0 - 5, Y(v) + 3.5, num(v, o.y.d != null ? o.y.d : v % 1 ? 1 : 0), 'end'); });
    h += txt((x0 + x1) / 2, H - 4, o.x.t, 'middle') + txt(0, 0, o.y.t, 'middle', ' transform="translate(11 ' + f((y0 + y1) / 2) + ') rotate(-90)"');
    // liga: os pontos em ordem de x, unidos por retas (curva granulométrica)
    if (o.liga) h += '<path class="ln" d="' + o.pts.slice().sort(function (a, b) { return a[0] - b[0]; }).map(function (p, i) { return (i ? 'L' : 'M') + f(X(p[0])) + ' ' + f(Y(p[1])); }).join('') + '"/>';
    if (o.linha) { let p = ''; for (let i = 0; i <= 40; i++) { const u = i / 40, v = o.x.log ? o.x.min * Math.pow(o.x.max / o.x.min, u) : o.x.min + (o.x.max - o.x.min) * u, y = o.linha(v); if (y >= o.y.min && y <= o.y.max) p += (p ? 'L' : 'M') + f(X(v)) + ' ' + f(Y(y)); } h += '<path class="ln" d="' + p + '"/>'; }
    (o.linhas || []).forEach(function (l) {
      let p = '', u = null; const a = l.x0 == null ? o.x.min : l.x0, b = l.x1 == null ? o.x.max : l.x1; for (let i = 0; i <= 60; i++) { const v = a + (b - a) * i / 60, q = l.f(v); if (q < o.y.min || q > o.y.max) continue; p += (p ? 'L' : 'M') + f(X(v)) + ' ' + f(Y(q)); u = u && l.tr ? u : [v, q]; }
      if (p) h += '<path class="ln" d="' + p + '"' + (l.cor || l.tr ? ' style="' + (l.cor ? 'stroke:' + l.cor + ';stroke-width:3' : 'stroke-dasharray:6 4;opacity:0.65') + '"' : '') + '/>' + (l.t && u ? txt(X(u[0]) + 6, Math.max(y1 + 9, Y(u[1]) + 9), l.t, 'start') : '');
    });
    // quedas: pontos da curva ligados aos dois eixos
    (o.quedas || []).forEach(function (p) { h += '<path class="mk" d="M' + f(X(p[0])) + ' ' + y0 + 'V' + f(Y(p[1])) + 'H' + x0 + '"/>'; });
    (o.vazios || []).forEach(function (p) { h += '<circle cx="' + f(X(p[0])) + '" cy="' + f(Y(p[1])) + '" r="4" style="fill:none;stroke:currentColor;stroke-width:1.6"/>'; });
    if (o.marca) h += '<path class="mk" d="M' + f(X(o.marca[0])) + ' ' + y0 + 'V' + f(Y(o.marca[1])) + 'H' + x0 + '"/>' + txt(X(o.marca[0]) + 6, Y(o.marca[1]) - 7, o.marca[2], 'start', ' class="mt"');
    (o.pts || []).forEach(function (p) { h += '<circle cx="' + f(X(p[0])) + '" cy="' + f(Y(p[1])) + '" r="4"/>'; });
    return h + '</svg>';
  }

  // o caminho de volta, em eixos lineares: de um ponto [x, y] do desenho aos valores
  function doGrafico(o, p) { const x0 = 40, x1 = (o.w || 300) - 10, y0 = (o.h || 190) - 34, y1 = 12; return [o.x.min + (p[0] - x0) / (x1 - x0) * (o.x.max - o.x.min), o.y.min + (y0 - p[1]) / (y0 - y1) * (o.y.max - o.y.min)]; }

  function sessions(list) {
    function cur() { return list.filter(function (s) { return s.active(); })[0]; }
    function call(fn) { return function (a, b) { const s = cur(); if (s && s[fn]) s[fn](a, b); }; }
    return { active: function () { return !!cur(); }, hold: call('hold'), close: call('close'), aim: call('aim'),
      tick: function (dt) { list.forEach(function (s) { s.tick(dt); }); }, reset: function () { list.forEach(function (s) { s.reset(); }); } };
  }

  // ---- decantação: classes [[fração, velocidade em cm/h], ...] numa coluna de H cm, agitada em t = 0 (Stokes: cada
  // tamanho cai com a sua velocidade, então a água clareia de cima para baixo, em faixas)
  function column(classes, H) {
    return {
      at: function (depth, t) { return classes.reduce(function (a, c) { return a + (c[1] * t < depth ? c[0] : 0); }, 0); },
      mean: function (t) { return classes.reduce(function (a, c) { return a + c[0] * Math.max(0, 1 - c[1] * t / H); }, 0); },
      settled: function (t) { return classes.map(function (c) { return c[0] * Math.min(1, c[1] * t / H); }); },
      clearTime: function (lim) { let a = 0, b = 1e4; for (let i = 0; i < 60; i++) { const m = (a + b) / 2; if (this.mean(m) > lim) a = m; else b = m; } return b; }
    };
  }

  function guide(IT, next) {
    return {
      next: next,
      // com outra peça na mão, a dica lembra de devolver
      hintText: function (held, spot) {
        const q = next(held, spot);
        return q[0] + (held && q[1] && IT[q[1]] && held !== IT[q[1]] && held.kind !== IT[q[1]].kind ? ' Q devolve o que está na mão.' : '');
      },
      guideTarget: function (held, spot) { const q = next(held, spot); return q[1] ? (held && held === IT[q[1]] ? q[2] : q[1]) : q[2]; }
    };
  }
  // dois ou mais métodos abertos ao mesmo tempo: a dica segue o último em que a pessoa mexeu, até ele terminar.
  // lista: [{ k, pecas: [ids que são só dele], marca() o que muda quando se mexe nele, feito() }], na ordem do ensaio
  function metodos(lista) {
    let atual = null, antes = null;
    return {
      reset: function () { atual = null; antes = null; },
      qual: function (held) {
        const marcas = lista.map(function (m) { return JSON.stringify(m.marca()); });
        if (antes) lista.forEach(function (m, i) { if (marcas[i] !== antes[i]) atual = m; });
        antes = marcas;
        if (held) lista.forEach(function (m) { if (m.pecas.indexOf(held.id) >= 0) atual = m; });
        if (!atual || atual.feito()) atual = lista.filter(function (m) { return !m.feito(); })[0] || null;
        return atual && atual.k;
      }
    };
  }
  // linhas [texto, feitas, total]
  function steps(rows) {
    let cur = false;
    return rows.map(function (l) {
      const done = l[1] >= l[2], r = { t: l[0], n: l[1], of: l[2], done: done, cur: !done && !cur };
      if (r.cur) cur = true;
      return r;
    });
  }

  root.EduSolosSystems = { metodos: metodos, num: num, sceneKit: sceneKit, labScene: labScene, soilGrains: soilGrains, lugar: lugar, FRENTE: FRENTE, ILHA: ILHA, doGrafico: doGrafico, tanque: tanque, soilView: soilView, GRAO: GRAO, balance: balance, dropper: dropper, pourer: pourer, scoopPour: scoopPour, jato: jato, surface: surface, stirrer: stirrer, spatula: spatula, ritmo: ritmo, assistir: assistir, grafico: grafico, mergulho: mergulho, pilha: pilha, vagas: vagas, escova: escova, enxague: enxague, match: match, gripper: gripper, dose: dose, CONCHA: CONCHA, scoopLoad: scoopLoad, sessions: sessions, column: column, guide: guide, steps: steps };
})(this);
