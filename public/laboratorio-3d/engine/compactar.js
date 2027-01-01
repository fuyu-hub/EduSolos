// Compactação, igual em todo ensaio que compacta solo em camadas (Proctor, CBR): cilindros, soquetes e energias da ABNT NBR
// 7182:2025, as contas de densidade e a sessão de golpes.
//   CIL, SOQ, ENERGIA        medidas da norma. energia(cilindro, nome) devolve { soq, camadas, golpes }
//   solo(perfil)             { rd(w, E), rsat(w, S) }: massa específica seca em g/cm³ para umidade w (fração) e energia relativa E
//   cobertura(batidas, R, r, n)   de 0 a 1: quão bem os golpes se espalharam pela camada
//   golpes(o)                sessão: segurar o clique bate no ritmo, o mouse leva o tubo-guia pela camada
//   trabalho(o), alavanca(o)  sessões: segurar para completar; mover o mouse para cima e para baixo para bombear
//   ajuste(pts)              parábola pelos pontos [w, rd]: { wot, rdmax, f } ou null
(function (root) {
  'use strict';
  const CIL = {
    pequeno: { R: 5, H: 12.73, HC: 5, V: 1000, nome: 'PROCTOR', vol: '1.000 cm³' },
    grande: { R: 7.62, H: 11.43, HC: 5, V: 2085, disco: 6.35, nome: 'ISC', vol: '2.085 cm³' }
  };
  const SOQ = { pequeno: { r: 2.5, m: 2500, queda: 30.5, LT: 41 }, grande: { r: 2.54, m: 4536, queda: 45.7, LT: 57 } };
  const ENERGIA = {
    pequeno: { normal: ['pequeno', 3, 26], intermediaria: ['grande', 3, 21], modificada: ['grande', 5, 27] },
    grande: { normal: ['grande', 5, 12], intermediaria: ['grande', 5, 26], modificada: ['grande', 5, 55] }
  };
  function energia(cil, nome) { const e = ENERGIA[cil][nome]; return { soq: e[0], camadas: e[1], golpes: e[2] }; }

  // curva de compactação do solo na energia normal: p = { wot, rdmax, Gs }. O ramo seco sobe devagar; o úmido desce rente à saturação
  function solo(p) {
    function rsat(w, S) { return p.Gs / (1 + w * p.Gs / (S || 1)); }
    function rd(w, E) { const x = (w - p.wot) * 100, y = p.rdmax - (x < 0 ? 0.0042 : 0.0053) * x * x + 0.00012 * x * x * Math.abs(x) * (x < 0 ? 1 : 0); return Math.min(rsat(w, 0.96), Math.max(p.rdmax * 0.72, y) * (1 + 0.05 * Math.log(Math.max(0.05, E == null ? 1 : E)))); }
    return { rd: rd, rsat: rsat };
  }
  function cobertura(bat, R, r, n) {
    if (!bat.length) return 0; const alvo = n * r * r / (R * R) * 0.62; let s = 0, k = 0;
    for (let i = -9; i <= 9; i++) for (let j = -9; j <= 9; j++) { const x = i / 9 * R, z = j / 9 * R; if (x * x + z * z > R * R * 0.93) continue; k++; let h = 0; bat.forEach(function (b) { const q = Math.hypot(x - b[0], z - b[1]); if (q < r * 1.08) h++; }); s += Math.min(1, h / alvo); }
    return Math.min(1, s / k / 0.86);
  }
  function ajuste(pts) {
    if (pts.length < 3) return null; const m = [[0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0]], c = pts.reduce(function (a, q) { return a + q[0]; }, 0) / pts.length;
    pts.forEach(function (q) { const x = q[0] - c, v = [1, x, x * x]; for (let i = 0; i < 3; i++) { for (let j = 0; j < 3; j++) m[i][j] += v[i] * v[j]; m[i][3] += v[i] * q[1]; } });
    for (let i = 0; i < 3; i++) { let p = i; for (let k = i + 1; k < 3; k++) if (Math.abs(m[k][i]) > Math.abs(m[p][i])) p = k; const t = m[i]; m[i] = m[p]; m[p] = t; if (Math.abs(m[i][i]) < 1e-15) return null; for (let k = 0; k < 3; k++) if (k !== i) { const f = m[k][i] / m[i][i]; for (let j = i; j < 4; j++) m[k][j] -= f * m[i][j]; } }
    const a = m[0][3] / m[0][0], b = m[1][3] / m[1][1], q = m[2][3] / m[2][2]; if (q >= 0) return null; const x = -b / (2 * q); return { wot: c + x, rdmax: a - b * b / (4 * q), f: function (w) { const u = w - c; return a + b * u + q * u * u; } };
  }

  // ---- sessão de golpes. o = { an, sc, onFocus, onGauge, onEnd(peça), toast, sound }
  // open({ tool, em: [x, y], z() altura da camada, cil, soq, n, batidas (lista [x, z, r] da camada), peso(h), focus, bateu(), pe: altura da origem da peça acima do pé do tubo })
  // Clique no círculo do mapa onde quiser golpear (ou segure para repetir). No número da norma, fecha sozinho ao soltar
  function golpes(o) {
    const an = o.an, sc = o.sc, LENTO = 0.64, RAPIDO = 0.52; let d = null;   // segundos por golpe: o ritmo da pessoa acelera só um pouco
    function lim() { return d.cil.R - d.soq.r - 0.46; }
    function dentro(m) { return !!m && Math.hypot(m[0], m[1]) <= d.cil.R * 1.15; }
    function clamp(x, y) { const r = Math.hypot(x, y), q = lim(); return r > q ? [x * q / r, y * q / r] : [x, y]; }
    function mira(m) { if (!dentro(m)) return false; const p = clamp(m[0], m[1]); d.tx = p[0]; d.ty = p[1]; return true; }
    function pose() { sc.setPos(d.tool, d.em[0] + d.x, d.em[1] + d.y, d.z() + d.pe); d.tool.g.rotation.set(0, 0, 0); }
    function mapa() {
      const k = 70 / d.cil.R; let h = '<circle cx="80" cy="93" r="76" fill="#8d979e"/><circle cx="80" cy="93" r="70" fill="#5a3a26"/>';
      d.batidas.forEach(function (b) { h += '<circle cx="' + (80 + b[0] * k).toFixed(1) + '" cy="' + (93 + b[1] * k).toFixed(1) + '" r="' + (d.soq.r * k).toFixed(1) + '" style="fill:#ffc27a;opacity:0.16"/>'; });
      if (dentro(d.m)) {
        const pv = clamp(d.m[0], d.m[1]), px = (80 + pv[0] * k).toFixed(1), py = (93 + pv[1] * k).toFixed(1);
        h += '<circle cx="' + px + '" cy="' + py + '" r="' + (d.soq.r * k).toFixed(1) + '" style="fill:rgba(255,255,255,.08);stroke:rgba(255,255,255,.45);stroke-width:1.6;stroke-dasharray:4 3"/>';
      }
      const x = (80 + d.x * k).toFixed(1), y = (93 + d.y * k).toFixed(1), ativo = d.on || d.u > 0;
      return h + '<circle cx="' + x + '" cy="' + y + '" r="' + (d.soq.r * k).toFixed(1) + '" style="fill:' + (ativo ? 'rgba(255,200,61,.28)' : 'rgba(255,255,255,.16)') + ';stroke:' + (ativo ? '#ffc83d' : '#ffffff') + ';stroke-width:3.4"/><path d="M' + x + ' ' + (y - 9) + 'V' + (+y + 9) + 'M' + (x - 9) + ' ' + y + 'H' + (+x + 9) + '" style="stroke:#ffffff;stroke-width:2"/>';
    }
    let lastGSig = '';
    function gauge() {
      const n = d.batidas.length, ativo = d.on || d.u > 0 ? 1 : 0;
      const mx = dentro(d.m) ? d.m[0].toFixed(1) + ',' + d.m[1].toFixed(1) : '';
      const sig = n + '|' + d.x.toFixed(1) + '|' + d.y.toFixed(1) + '|' + mx + '|' + ativo;
      if (sig === lastGSig) return;
      lastGSig = sig;
      o.onGauge({ t: n + ' de ' + d.n, label: n < d.n ? 'Clique no círculo onde golpear' : n === d.n ? 'Golpes completos' : 'Golpes a mais', k: n / d.n, z: n < d.n ? '' : n === d.n ? 'ok' : 'alto', mapa: mapa() });
    }
    function fim() { const c = d; d = null; lastGSig = ''; c.peso(0); o.onGauge(null); o.onFocus(null); o.onEnd(c.tool); }
    return {
      open: function (c) {
        lastGSig = '';
        o.onFocus(c.focus); d = Object.assign({ pe: 0, x: 0, y: 0, tx: 0, ty: 0, on: false, pedir: false, ready: false, u: 0, per: LENTO, solta: 0 }, c); const me = d, z = c.z() + d.pe;
        an.arcGlide(c.tool, [c.em[0], c.em[1], z + 9], [0, 0, 0], 0.45, function () { an.anim(0.22, function (u) { sc.setPos(c.tool, c.em[0], c.em[1], z + 9 * (1 - an.sm(u))); }, function () { if (d !== me) return; me.ready = true; if (me.sair) fim(); else o.toast('Clique no círculo onde quiser dar cada golpe (ou segure para repetir).', 'info'); }); }, 10);
      },
      hold: function (on) {
        if (!d) return;
        if (on && !d.on) {
          if (!d.m || mira(d.m)) { d.per = LENTO; d.livre = d.batidas.length >= d.n; d.pedir = true; d.on = true; }
          return;
        }
        d.on = on; if (!on) d.solta = 0;
      },
      // m: o cursor no desenho do mapa. Ao clicar ou segurar dentro do círculo, o soquete vai direto ao ponto escolhido
      aim: function (nd, m) { if (!d || !m) return; const k = 70 / d.cil.R; d.m = [(m[0] - 80) / k, (m[1] - 93) / k]; if (d.on) mira(d.m); },
      active: function () { return !!d; }, close: function () { if (!d) return; if (!d.ready) d.sair = true; else fim(); }, reset: function () { if (d) d.peso(0); d = null; lastGSig = ''; },
      tick: function (dt) {
        if (!d || !d.ready || !(dt > 0)) return; const c = d, n = c.batidas.length, pode = (c.on || c.pedir) && (n < c.n || (c.livre && n < c.n + 8));
        if (c.u === 0) { const f = 1 - Math.exp(-18 * dt); c.x += (c.tx - c.x) * f; c.y += (c.ty - c.y) * f; }
        if (pode || c.u > 0) {
          if (c.u === 0) c.pedir = false;
          c.u += dt / c.per; const u = c.u; c.peso(c.soq.queda * (u < 0.62 ? an.sm(u / 0.62) : Math.max(0, 1 - Math.pow((u - 0.62) / 0.2, 2)))); if (u < 0.55) { const f = 1 - Math.exp(-16 * dt); c.x += (c.tx - c.x) * f; c.y += (c.ty - c.y) * f; }
          if (u >= 0.82 && !c.deu) { c.deu = true; c.peso(0); c.batidas.push([c.x, c.y, c.soq.r]); if (o.sound) o.sound('golpe'); if (an.part) {
            const pc = (sc.grM || {}).color, z0 = c.z() + 1, pr = c.soq.r * 0.55;
            an.part.poeira([c.em[0] + c.x, c.em[1] + c.y, z0], pc);
            an.part.poeira([c.em[0] + c.x + pr, c.em[1] + c.y, z0], pc);
            an.part.poeira([c.em[0] + c.x - pr, c.em[1] + c.y, z0], pc);
          } c.bateu(); }
          if (u >= 1) { c.u = 0; c.deu = false; c.per = Math.max(RAPIDO, c.per - 0.01); if (c.batidas.length === c.n) { c.livre = false; c.pedir = false; } }
        } else if (!c.on && !c.pedir && n >= c.n) { c.solta += dt; if (c.solta > 0.45) { fim(); return; } }
        pose(); gauge();
      }
    };
  }

  // ---- trabalho de segurar que avança de 0 a 1 (misturar, rasar, bombear). o = { an, sc, onFocus, onGauge, onEnd(peça, terminou), toast, sound }
  // open({ tool, chega: [posição, giro], focus, dur, pose(u, t), anda(u), gauge(u), som, start })
  function trabalho(o) {
    const an = o.an; let d = null, soa = false;
    function som(on) { if (soa === on) return; soa = on; if (o.sound) { if (on) o.sound('rub', d && d.som || 'areia'); else o.sound('stop'); } }
    function fim(ok) { som(false); const c = d; d = null; o.onGauge(null); o.onFocus(null); if (c.fim) c.fim(ok); if (c.tool) o.onEnd(c.tool, ok); }
    return {
      open: function (c) { o.onFocus(c.focus); d = Object.assign({ u: 0, t: 0, on: false, ready: false }, c); const me = d, go = function () { if (d !== me) return; me.ready = true; if (me.sair) fim(false); else o.toast(me.start, 'info'); }; if (c.tool) an.arcGlide(c.tool, c.chega[0], c.chega[1], 0.45, go, 8); else go(); },
      hold: function (on) { if (d) d.on = on; if (!on) som(false); }, active: function () { return !!d; }, close: function () { if (!d) return; if (!d.ready) d.sair = true; else fim(false); }, reset: function () { d = null; soa = false; },
      tick: function (dt) { if (!d || !d.ready || !(dt > 0)) return; const c = d; if (c.on) { som(true); c.t += dt; c.u = Math.min(1, c.u + dt / c.dur); c.anda(c.u, dt); } if (c.pose) c.pose(c.u, c.t, c.on, dt); if (c.u >= 1) { fim(true); return; } o.onGauge(c.gauge(c.u)); }
    };
  }
  // ---- alavanca de macaco: segurando o clique, ela sobe e desce com o mouse. Só a descida empurra. o = { onFocus, onGauge, toast, sound }
  // open({ focus, u (0 a 1, de onde parou), curso (descidas inteiras até o fim), move(k de 0 embaixo a 1 em cima), anda(u), fim(ok), t, msg })
  function alavanca(o) {
    const TELA = 0.5; let d = null, soa = 0;   // TELA: quanto da altura da tela (de -1 a 1) vale a alavanca inteira
    function som(on) { if (on && !soa && o.sound) o.sound('rub', 'manivela'); if (!on && soa && o.sound) o.sound('stop'); soa = on ? 0.16 : 0; }
    function fim(ok) { som(false); const c = d; d = null; o.onGauge(null); o.onFocus(null); c.fim(ok); }
    return {
      open: function (c) { o.onFocus(c.focus); d = Object.assign({ u: 0, k: 0, alvo: 0, y: 0, on: false, desce: false }, c); o.toast(c.msg.start, 'info'); },
      hold: function (on) { if (!d) return; d.on = on; if (on) { d.y0 = d.y; d.k0 = d.k; } },
      // chegou ao fim do curso: o ponto de partida anda junto, para a volta responder na hora
      aim: function (nd) { if (!d) return; d.y = nd[1]; if (!d.on) return; let k = d.k0 + (d.y - d.y0) / TELA; if (k > 1 || k < 0) { k = Math.max(0, Math.min(1, k)); d.k0 = k; d.y0 = d.y; } d.alvo = k; },
      active: function () { return !!d; }, close: function () { if (d) fim(false); }, reset: function () { d = null; soa = 0; },
      tick: function (dt) {
        if (!d || !(dt > 0)) return; const c = d, k0 = c.k, passo = 3.4 * dt; c.k += Math.max(-passo, Math.min(passo, (c.alvo - c.k) * (1 - Math.exp(-16 * dt)))); const v = c.k - k0; c.move(c.k);
        if (v < -1e-4) { c.desce = true; c.u = Math.min(1, c.u - v / c.curso); c.anda(c.u); som(true); } else { if (v > 1e-4) c.desce = false; if (soa) { soa -= dt; if (soa <= 0) { soa = 1; som(false); } } }
        if (c.u >= 1) { fim(true); return; } o.onGauge({ t: c.t, label: !c.on ? 'Segure o clique e mova o mouse' : c.k < 0.12 ? 'Suba a alavanca' : c.k > 0.88 ? 'Desça a alavanca' : c.desce ? 'Descendo: empurra' : 'Subindo', k: c.u });
      }
    };
  }
  root.EduSolosCompactar = { CIL: CIL, SOQ: SOQ, ENERGIA: ENERGIA, energia: energia, solo: solo, cobertura: cobertura, ajuste: ajuste, golpes: golpes, trabalho: trabalho, alavanca: alavanca };
})(this);
