// Ensaio 6: as contas do peneiramento, o ensaio jogado pela dica (um jogo no agitador, outro na mão) e os erros possíveis.
//   node testes/pen.js [conta|preparo|jogos|erros|teimoso]      sem nada, roda todas
'use strict';
const parte = process.argv[2] || 'tudo', mostra = process.argv.indexOf('v') > 0, mostra2 = mostra;
if (parte === 'tudo') { const cp = require('child_process'); ['conta', 'preparo', 'inteiro', 'jogos', 'erros', 'teimoso 1', 'teimoso 2', 'teimoso 3'].forEach(function (p) { cp.execFile(process.execPath, [__filename].concat(p.split(' ')), function (e, out, err) { process.stdout.write(out + err); if (e) process.exitCode = 1; }); }); }
else if (parte === 'conta') {
  const { sb, ok, carrega } = require('./base'), L = sb.EduSolosPenLote, AB = [50, 38, 25, 19, 9.5, 4.8, 2, 1.2, 0.6, 0.42, 0.25, 0.15, 0.075], s = sb.EduSolosSoil.get('areia_argilosa');
  const l = L.cria(1000, s.curva, AB, 0.032), t0 = L.seca(l); ok(Math.abs(t0 - 1000) < 1e-9 && Math.abs(L.soma(l, 7, 14) - 842) < 1e-6, 'o lote segue a curva do solo');
  const u = L.vazio(0); for (let k = 0; k < 400; k++) L.sacode([{ i: 6, lot: L.cria(100, s.curva, AB, 0.032) }], u, 0.05); ok(Math.abs(u.hig - 0.032) < 1e-9 && Math.abs(L.junta(L.vazio(0), u).hig - 0.032) < 1e-9, 'o que passa na peneira leva a umidade dele');
  const p = L.tira(l, 0.25); ok(Math.abs(L.seca(p) - 250) < 1e-9 && Math.abs(L.seca(l) + L.seca(p) - t0) < 1e-9, 'dividir não cria nem some com solo');
  const F = [12, 11, 10, 9, 8, 7].map(function (i) { return { i: i, lot: L.vazio(0) }; }), fundo = L.vazio(0); F[5].lot = L.cria(100, s.curva, AB, 0); for (let i = 0; i < 7; i++) F[5].lot.m[i] = 0; const a = L.seca(F[5].lot); for (let k = 0; k < 600; k++) L.sacode(F, fundo, 0.05);
  ok(L.falta(F, fundo) < 1e-3 && Math.abs(F.reduce(function (q, x) { return q + L.seca(x.lot); }, L.seca(fundo)) - a) < 1e-9, 'a pilha separa tudo e conserva a massa'); ok(F.every(function (x) { return Math.abs(x.lot.m[x.i] - L.seca(x.lot)) < 0.05; }), 'cada peneira fica com o tamanho dela');
  const T = [{ i: 5, lot: L.vazio(0) }, { i: 12, lot: L.cria(100, s.curva, AB, 0) }]; for (let k = 0; k < 600; k++) L.sacode(T, L.vazio(0), 0.05); ok(L.seca(T[1].lot) > 65 && T[0].lot.m[5] === 0, 'fora de ordem, a malha fina de cima segura tudo');
  // exemplo conferido à mão: Mt 1000, w 0, acumulados 0 0 0 0 100 200 e Mg 400; porção de 100 com 10 em cada
  const c = L.curva(1000, 400, 100, 0, [0, 0, 0, 0, 100, 200], [10, 20, 30, 40, 50, 60]); ok(Math.abs(c.n - 60) < 1e-9 && Math.abs(c.P[5] - 80) < 1e-9 && Math.abs(c.P[7] - 54) < 1e-9 && Math.abs(c.P[12] - 24) < 1e-9, 'as contas batem com o exemplo feito à mão');
  const cw = L.curva(1026.944, 158, 103.2, 0.032, [0, 0, 0, 0, 15, 39], [10, 20, 30, 40, 50, 60]); ok(Math.abs(cw.Ms - 1000) < 0.01 && Math.abs(cw.P[7] - 84.2 * 0.9) < 1e-6, 'a umidade só corrige o que passa em 2,0 mm: Ms ' + cw.Ms.toFixed(2)); ok(Math.abs(L.diametro([10, 1], [100, 0], 50) - Math.sqrt(10)) < 1e-9, 'D50 na reta em log');
} else {
  const t = require('./tela')('pen'), T = t.T, ok = t.ok, S = t.S(), I = t.IT, ST = t.ST, r = t.r, sc = t.sc, LT = t.sb.EduSolosPenLote, naMao_ = { 2: 1, G: 0, F: 1 };
  const silhueta = []; let ultima = '', passos = 0, parado = 0, marca = '';
  function soma() { let s = 0; Object.keys(I).forEach(function (k) { if (I[k].lot) s += LT.seca(I[k].lot); if (I[k].reserva) s += LT.seca(I[k].reserva); }); return s; }
  // algo na frente da peça: um passo para o lado, como uma pessoa faria
  function deLado(id, k) {
    for (let j = 0; j < 4 && t.naMao(); j++) t.tecla('q', 1.4);
    const p = sc.posOf(I[id]), d = [30, -30, 55, -55, 80, -80, 15, -15][k], frente = p[1] > 200 && p[0] < 120; t.fps.state.x = frente ? 135 : Math.max(75, p[0] + d); t.fps.state.y = frente ? p[1] + d : 140; t.e._t.aim([p[0], p[1], p[2] + 1]); t.corre(0.4); t.clica(1.3);
  }
  function joga(fim) {
    while (!fim() && passos++ < 460) {
      const h = t.naMao() ? I[t.naMao()] : null, q = r.next(h, 0).slice(), dica = q[0], agora = JSON.stringify([S.logs.length, Math.round(S.h * 1000), t.naMao(), r.pilha.pecas.length, S.parte, S.vib && 1, I.passou.lot && 1, S.tara, I.concha.load, ST.bal.slots[0].it && 1, Object.keys(S.ret).length, t.mao().length, S.descarta, S.taraG, sc.PEN.filter(function (p) { return p.com; }).length, sc.CAPS.filter(function (c) { return c.com; }).length]);
      if (mostra && dica !== ultima) console.log('   ' + passos + '. ' + dica); ultima = dica; parado = agora === marca ? parado + 1 : 0; marca = agora; if (parado > 10) { ok(false, 'parado em: ' + dica + ' | mira: ' + t.rotulo() + ' | mão ' + t.naMao()); return; }
      if (r.session.active()) { t.corre(0.8); t.aperta(); for (let k = 0; k < 40 && !t.noPonto() && r.session.active(); k += 0.016) t.corre(0.016); t.corre(0.05); t.solta(); t.corre(0.8); if (r.session.active() && /água/.test(t.q('.ens-focus p').textContent)) t.direito(); t.corre(0.8); continue; }
      if (/^Passe (o tempo|uns)/.test(dica)) { const s = r.timeSugs()[0]; for (let k = 0; k < 40; k++) r.advance((s ? s[1] : 1) / 40); t.corre(0.1); continue; }
      if (/^Agitando|^Passando|^Espere a bal/.test(dica)) { t.corre(1); continue; }
      if (/Ajuste a estufa/.test(dica)) { r.estAdjust(107 - r.getState().estSP); r.advance(0.5); t.corre(0.1); continue; }
      if (q[1] && t.naMao() !== q[1]) { for (let k = 0; k < 4 && t.naMao(); k++) t.tecla('q', 1.4); for (let k = 0; k < 3 && t.naMao() !== q[1]; k++) { t.mira(q[1]); t.clica(1.3); } for (let k = 0; parte === 'teimoso' && k < 8 && t.naMao() !== q[1]; k++) deLado(q[1], k); if (t.naMao() !== q[1]) { if (parte === 'teimoso') return; ok(false, 'não pegou ' + q[1] + ' em: ' + dica + ' | aviso: ' + t.dica() + ' | mira: ' + t.rotulo()); return; } continue; }
      // peneirar na mão
      if (h === I.fundo && /Segure o clique/.test(dica) && (!S.parte || naMao_[S.parte])) { t.olha(274, 60, 95); t.segura(45, null); t.corre(0.4); continue; }
      if (q[1] && q[2] == null) { t.tecla('q', 1.4); continue; }
      if (!q[1] && t.naMao()) { t.tecla('q', 1.4); continue; }
      if (q[2] === 'caderno') { ok(false, 'chegou ao caderno sem concluir'); return; } if (!q[2]) { t.corre(0.5); continue; }
      if (parte === 'inteiro' && q[2] === 'prat' && h && h.casa) { t.olha(300, 60, 90); const f = t.holograma(); silhueta.push(!!f && Math.hypot(f[0] - h.casa[0], f[1] - h.casa[1], f[2] - h.casa[2]) < 0.5); }
      t.mira(q[2]); t.clica(1.8);
    }
  }
  if (parte === 'inteiro') {
    joga(function () { return S.done; }); const R = r.resultados(); ok(S.done, 'do quilo de solo ao fim, pela dica, em ' + passos + ' passos'); ok(R && Math.abs(R.w - 0.032) < 0.002, 'a umidade das cápsulas vem do solo peneirado: ' + (R && (R.w * 100).toFixed(2)) + ' %');
    if (R) { const d = R.P.map(function (p, i) { return Math.abs(p - sc.SOIL.curva[sc.AB[i]] * 100); }); ok(Math.max.apply(null, d) < 1.2, 'a curva bate com a da amostra, a ' + Math.max.apply(null, d).toFixed(2) + ' ponto'); }
    ok(S.ret[0] === 0 && S.ret[1] === 0 && S.ret[2] === 0, 'nada fica nas de 50, 38 e 25 mm: ' + [S.ret[0], S.ret[1], S.ret[2]]); ok(silhueta.length > 5 && silhueta.every(Boolean), 'na hora de guardar, a silhueta marca o lugar na prateleira, ' + silhueta.length + ' vezes'); ok(S.logs.filter(function (l) { return /Mu =/.test(l); }).length === 1, 'a porção fina é anotada uma vez'); ok(!r.issues().length, 'nada a rever ' + r.issues().join(' | '));
  } else if (parte === 'preparo') {
    let agua = 0, turva = 0; const m0 = soma(); joga(function () { agua = Math.max(agua, r.enx.nivel()); turva = Math.max(turva, r.enx.turva()); return S.lavou.G && S.lavou.F && !t.naMao(); });
    ok(S.lavou.G && S.lavou.F, 'do quilo de solo às bandejas lavadas, em ' + passos + ' passos'); ok(Math.abs(S.Mt - 1002.5) < 0.6 && S.Mt * 2 % 1 === 0, 'balança de 5 kg lê de meio em meio grama: Mt ' + S.Mt); ok(S.Mu >= 110 && S.Mu <= 130, 'porção fina, Mu ' + S.Mu + ' g');
    ok(sc.CAPS.every(function (c) { return c.Mu - c.tare >= 30 && c.Mu - c.tare <= 37 && c.com === I.band; }) && new Set(sc.CAPS.map(function (c) { return (c.Mu - c.tare).toFixed(1); })).size > 1, 'três cápsulas de uns 33 g, cada uma com a sua massa, de volta à bandeja'); ok(agua > 1 && turva > 0.15, 'a água junta no fundo do tanque e fica turva: ' + agua.toFixed(1) + ' cm, turva ' + turva.toFixed(2)); t.corre(60); ok(r.enx.nivel() === 0, 'e depois escoa pelo ralo');
    if (S.lavou.F) ok(I.bandG.lot.barro < 0.3 && LT.soma(I.bandF.lot, 13, 14) < 1.5 && I.bandG.lot.agua > 5, 'a lavagem levou o fino e deixou o solo molhado'); ok(soma() < m0 && soma() > m0 - 60, 'só o fino lavado foi embora: ' + (m0 - soma()).toFixed(1) + ' g'); ok(!r.issues().length, 'nada a rever ' + r.issues().join(' | '));
  } else {
    // começa com as bandejas lavadas, já na bancada
    const base = I.amostra.lot, tot = LT.seca(base), umaVez = function () {
      const g = LT.vazio(0.032), f = LT.vazio(0.032), fina = 120 / 1.032, F0 = LT.soma(base, 7, 14) + base.barro; for (let i = 0; i <= 6; i++) g.m[i] = base.m[i]; for (let i = 7; i < 13; i++) f.m[i] = tot * (sc.SOIL.curva[sc.AB[i - 1]] - sc.SOIL.curva[sc.AB[i]]) * fina / F0; g.agua = 30; f.agua = 18;
      Object.assign(S, { Mt: 1002.5, Mu: 120, p2: true, bp: 'passou', lavou: { G: true, F: true } }); sc.CAPS.forEach(function (c) { c.lot = LT.vazio(0.032); c.lot.m[9] = 32; c.Mu = Math.round((c.tare + 32 * 1.032) * 100) / 100; }); I.amostra.lot = null; I.passou.lot = LT.vazio(0.032); I.bandG.lot = g; I.bandF.lot = f; };
    umaVez();
    if (parte === 'jogos') {
      joga(function () { return S.done; }); const R = r.resultados(); ok(S.done, 'estufa, umidade, dois peneiramentos e pesagens levam ao fim, em ' + passos + ' passos'); if (R) { const C = sc.SOIL.curva, d = R.P.map(function (p, i) { return Math.abs(p - C[sc.AB[i]] * 100); }); console.log('   passa: ' + R.P.map(function (p) { return p.toFixed(1); }).join(' ')); ok(Math.max.apply(null, d) < 1, 'a curva bate com a da amostra, a ' + Math.max.apply(null, d).toFixed(2) + ' ponto'); }
      ok(S.modo.G === 'no agitador' && S.modo.F === 'na mão', 'um jogo no agitador e outro na mão'); ok(!r.issues().length, 'nada a rever ' + r.issues().join(' | ')); ok(Math.abs(S.somaG - S.Mg) < 1, 'a soma do grosso confere com Mg: ' + S.somaG + ' e ' + S.Mg); ok(R && Math.abs(R.w - 0.032) < 0.001, 'umidade higroscópica de ' + (R && (R.w * 100).toFixed(2)) + ' %'); ok(S.Mf > 60, 'a bandeja do fino também se pesa: ' + S.Mf); ok(LT.seca(I.amostra.lot) > 150, 'os pesados foram para a bacia da amostra'); ok(r.steps().slice(5).every(function (e) { return e.done; }), 'etapas marcadas');
      t.tecla('q', 1.5); ok(Object.keys(sc.PEN).every(function (i) { const p = sc.posOf(sc.PEN[i]), h = sc.PEN[i].home0; return Math.hypot(p[0] - h[0], p[1] - h[1], p[2] - h[2]) < 1; }), 'as peneiras voltam à prateleira');
      const c = t.sb.EduSolosPenNotebook.html(S, sc, r); ok(/cad-gr/.test(c) && !/NaN|undefined/.test(c), 'caderno com a curva'); t.fim(); ok(t.resultado && t.resultado.rows.length === 6, 'resumo: ' + (t.resultado && t.resultado.lead)); r.reset(); ok(!S.done && LT.massa(I.amostra.lot) > 1000 && !r.pilha.pecas.length, 'recomeçar devolve a amostra');
    } else if (parte === 'teimoso') {
      // quem mexe em tudo fora de hora: a cada poucos passos, pega e larga peças ao acaso. Depois a dica ainda leva ao fim
      let sem = +process.argv[3] || 1; const caso = function (l) { sem = (sem * 48271) % 2147483647; return l[sem % l.length]; }, pecas = Object.keys(I).filter(function (k) { return k !== 'amostra'; }), alvos = pecas.concat(Object.keys(ST)).filter(function (k) { return k !== 'caderno'; }); let prox = 0;
      while (!S.done && passos < 460 && process.exitCode !== 1) {
        prox = passos + 3; joga(function () { return S.done || passos >= prox; }); if (S.done || process.exitCode === 1) break;
        for (let n = 0; n < 2; n++) { const a = caso(pecas), b = caso(alvos); if (r.session.active()) { t.direito(); t.corre(1); } t.mira(a); t.clica(1); t.mira(b); t.clica(1.5); if (mostra2) console.log('      mexeu: ' + a + ' em ' + b + ' | mão ' + t.naMao() + ' | ' + t.dica()); }
      }
      ok(S.done, 'mexendo em tudo fora de hora, ainda dá para terminar, em ' + passos + ' passos');
    } else {
      [I.bandG, I.bandF].forEach(function (b) { b.lot.agua = 0; b.lot.hig = 0; b.estOk = 17; }); S.Mg = 154;
      const poe = function (i) { t.usa('p' + i, 'fundo', 1.2); }; ok(r.erro('G').indexOf('Faltam 6') === 0, 'pilha vazia: ' + r.erro('G')); poe(4); poe(5); ok(/Ordem trocada|Faltam/.test(r.erro('G')), 'diz o que falta');
      [3, 2, 1, 0].forEach(poe); ok(/Ordem trocada: a de 4,8 mm está acima da de 9,5 mm/.test(r.erro('G')), r.erro('G')); t.usa('bandG', 'fundo', 1.5); ok(LT.massa(I.bandG.lot) > 100 && /Ordem trocada/.test(t.dica()), 'fora de ordem, o solo não entra'); t.tecla('q', 1.4);
      // a bancada: um caderno só, e nada na frente da seta das peneiras da prateleira
      const ve = function (o) { for (let k = o; k; k = k.parent) if (!k.visible) return false; return true; }; sc.scene.updateMatrixWorld(true);
      let cad = 0; for (let x = 250; x <= 264; x += 7) for (let y = 60; y <= 78; y += 6) if (new T.Raycaster(new T.Vector3(x, 110, y), new T.Vector3(0, -1, 0), 0, 19.6).intersectObjects(sc.LR.g.children, true).some(function (q) { for (let k = q.object; k; k = k.parent) if (k === I.escova.g) return false; return ve(q.object) && q.object.material.opacity !== 0; })) cad++;
      ok(!cad, 'o caderno parado saiu da bancada');
      const tapa = Object.keys(sc.PEN).filter(function (i) { const c = sc.PEN[i].casa, a = new T.Vector3(c[0], c[2] + 20, c[1]), e = new T.Vector3(300, 162, 146), d = a.clone().sub(e), L = d.length(); return new T.Raycaster(e, d.normalize(), 1, L - 1).intersectObjects(sc.LR.g.children, true).some(function (x) { return ve(x.object) && x.object.material.opacity !== 0; }); });
      ok(!tapa.length, 'nada cobre as setas das peneiras' + (tapa.length ? ': ' + tapa : ''));
      // tirar do meio pega a pilha toda; a de cima sai sozinha
      t.mira('p5'); t.clica(1.2); ok(t.naMao() === 'fundo' && r.pilha.pecas.length === 6, 'pegar pelo meio leva a pilha toda'); t.corre(0.5); const a = sc.posOf(I.p0), b = sc.posOf(I.fundo); ok(a[2] - b[2] > 18, 'e ela anda junta, em pé'); t.usa('fundo', 'agit', 1); ok(!r.noAgit(), 'sem tampa não vai ao agitador: ' + t.dica()); t.tecla('q', 1.4);
      t.mira('p0'); t.clica(1.2); ok(t.naMao() === 'p0' && r.pilha.pecas.length === 5, 'a de cima sai sozinha'); t.tecla('q', 1.4);
      // solo molhado, bandeja trocada, retido sem peneirar
      I.bandF.lot.agua = 20; t.usa('bandF', 'fundo', 1.2); ok(/molhado|Seque/.test(t.dica()), 'solo molhado não se peneira'); t.tecla('q', 1.4); t.usa('p7', 'bal', 1); ok(S.ret[7] == null, 'peneira vazia fora de hora não se pesa'); t.tecla('q', 1.4);
      // sem lavar vira ponto a rever e muda o resultado
      // primeiro se derrama o retido, depois a escova varre a malha. A cuba com solo volta com a tara e só recebe outro depois de esvaziada
      const varre = function (cada) { t.corre(0.9); t.aperta(); for (let k = 0; k < 700 && r.session.active(); k++) { t.corre(0.016); if (cada) cada(); } t.solta(); t.corre(3); };
      if (t.naMao()) t.tecla('q', 1.4); r.pilha.limpa(); S.parte = 'G'; S.bp = 'passou'; S.p2 = true; [0, 1, 2, 3].forEach(function (i) { S.ret[i] = 0; }); [4, 5].forEach(function (i) { const l = LT.vazio(0); l.m[i] = 20 + i; I['p' + i].lot = l; I['p' + i].com = null; sc.setPos(I['p' + i], sc.PARADA[i - 4][0], sc.PARADA[i - 4][1], sc.Z); });
      I.amostra.lot = null; I.fundo.lot = null; I.p4.lot.m[5] = 0.1; const E = I.escova.g, H = I.p4.g, v = new T.Vector3(), m = new T.Matrix4(); let bate = 0;
      t.usa('cuba', 'bal', 2); t.mira('bal'); t.clica(1); ok(S.tara === I.cuba.tare, 'zerou com a cuba'); t.usa('p4', 'bal', 0.1); ok(r.session.active(), 'despejar o retido é um gesto da pessoa');
      t.corre(2); { const h0 = I.escova.home0, q0 = sc.posOf(I.escova); ok(Math.hypot(q0[0] - h0[0], q0[1] - h0[1]) < 1, 'a escova só vem depois'); } ok(LT.massa(I.cuba.lot) === 0 && LT.massa(I.p4.lot) > 23.9, 'sem segurar, nada cai');
      varre(function () { sc.scene.updateMatrixWorld(true); if (!LT.massa(I.p4.lot)) return; m.copy(H.matrixWorld).invert(); for (let x = -7; x <= 7; x += 0.7) { v.set(x, 1.62, 0).applyMatrix4(E.matrixWorld).applyMatrix4(m); if (v.y > -1.2 && v.y < 5.7 && Math.abs(Math.hypot(v.x, v.z) - 10.4) < 1.2) bate++; } });
      ok(!bate, 'a escova não atravessa o aro da peneira'); ok(Math.abs(I.p5.lot.m[5] - 25.1) < 1e-6 && Math.abs(S.ret[4] - 24) < 0.02 && t.naMao() === 'p4', 'o preso embaixo vai para a peneira seguinte, e só o retido para a cuba: ' + S.ret[4]);
      t.mira('prat'); t.clica(1.5); ok(!t.naMao() && Math.abs(sc.posOf(I.p4)[2] - I.p4.casa[2]) < 1, 'com um clique, a peneira volta à prateleira');
      t.usa('p5', 'bal', 1); ok(!r.session.active() && /Descarte/.test(t.dica()), 'com solo na cuba, a seguinte espera'); t.tecla('q', 1.5);
      t.usa('cuba', 'caderno', 0.6); t.tecla('q', 1.5); t.usa('cuba', 'bal', 2); ok(S.tara === I.cuba.tare, 'cheia, a cuba volta com a tara'); t.usa('cuba', 'amostra', 2); ok(!S.descarta && Math.abs(LT.seca(I.amostra.lot) - 24) < 0.02, 'descarte na bacia da amostra'); t.usa('cuba', 'bal', 2); ok(!S.tara, 'e a tara se faz de novo'); t.mira('bal'); t.clica(1);
      // largar no meio do despejo não perde solo
      const antes = soma(); t.usa('p5', 'bal', 1.2); t.aperta(); t.corre(0.5); t.solta(); t.direito(); t.corre(1.5); ok(!r.session.active() && Math.abs(soma() - antes) < 1e-9 && S.ret[5] == null, 'largar no meio não perde solo'); t.mira('bal'); t.clica(1); varre(); ok(Math.abs(S.ret[5] - 25.1) < 0.02, 'e dá para retomar: ' + S.ret[5]); t.tecla('q', 1.5);
      // a peneira com solo só atravessa a sala sobre um fundo; lavada, fica com ele na beirada do tanque
      S.parte = null; S.descarta = false; S.lavou = { G: null, F: null }; I.bandG.lot = null; I.bandF.lot = null; I.p6.lot = LT.vazio(0.032); I.p6.lot.m[6] = 100; I.p6.lot.barro = 5; I.p6.com = null; sc.setPos(I.p6, sc.PARADA[0][0], sc.PARADA[0][1], sc.Z);
      t.pega('p6'); t.mira('pia'); ok(/fundo/.test(t.rotulo()), 'peneira solta não vai ao tanque: ' + t.rotulo()); t.mira('bandG'); ok(/Lave antes/.test(t.rotulo()), 'nem à bandeja sem lavar'); t.usa('p6', 'fundo2', 1); ok(I.fundo2.pen === I.p6, 'encaixa no segundo fundo');
      t.mira('p6'); t.clica(1); t.corre(0.5); const perto = function () { const a = sc.posOf(I.fundo2), b = sc.posOf(I.p6); return Math.hypot(a[0] - b[0], a[1] - b[1]) < 3 && b[2] > a[2]; }; ok(t.naMao() === 'fundo2' && perto(), 'e os dois andam juntos'); t.mira('bandG'); ok(/Lave antes/.test(t.rotulo()), 'sujo, não vai à bandeja');
      t.mira('pia'); t.clica(1.2); ok(r.session.active(), 'lava com o fundo na beirada'); t.aperta(); for (let k = 0; k < 900 && !t.noPonto(); k++) t.corre(0.016); t.solta(); t.direito(); t.corre(1.5);
      const na = sc.posOf(I.fundo2); ok(!t.naMao() && perto() && I.p6.lavada && na[0] > 565 && na[1] < 870, 'lavado, o conjunto fica na beirada do tanque'); t.mira('fundo2'); ok(/fundo com a peneira/.test(t.rotulo()), t.rotulo()); t.clica(1); ok(t.naMao() === 'fundo2', 'e se pega dali');
      let longe = 0; t.mira('bandG'); t.aperta(); t.corre(0.032); t.solta(); for (let k = 0; k < 150; k++) { t.corre(0.016); const p = sc.posOf(I.p6), q = sc.posOf(I.bandG); longe = Math.max(longe, Math.min(Math.hypot(p[0] - q[0], p[1] - q[1]), Math.hypot(p[0] - sc.cam.position.x, p[1] - sc.cam.position.z))); } ok(LT.massa(I.bandG.lot) > 90 && S.lavou.G && longe < 90, 'o solo vai para a bandeja, sem peneira voando pela sala (' + longe.toFixed(0) + ' cm)'); ok(t.naMao() === 'fundo2' && perto(), 'a peneira volta para o fundo, na mão');
    }
  }
}
