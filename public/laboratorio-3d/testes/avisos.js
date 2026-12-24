// O que vale para todos os ensaios: indicador na borda, dica, aviso de dois minutos, porta por clique, luva, giro da peneira e balanças.
'use strict';
const t = require('./tela')('pen'), T = t.T, ok = t.ok, S = t.S(), I = t.IT, ST = t.ST, r = t.r, sc = t.sc, LT = t.sb.EduSolosPenLote, cl = function (q, c) { return t.q(q).classList.contains(c); };
t.fps.state.yaw += Math.PI; t.corre(1); ok(cl('.ens-edge', 'on') && /^calc\((0|100)\.0%/.test(t.q('.ens-edge').style.left), 'de costas, o círculo encosta na borda: ' + t.q('.ens-edge').style.left); t.mira('passou'); t.corre(1); ok(!cl('.ens-edge', 'on'), 'de frente, some');
// parado dois minutos
t.corre(100); ok(!cl('.ens-hint', 'chama'), 'com menos de dois minutos, nada'); t.corre(25); ok(cl('.ens-hint', 'chama') && /^Precisa de ajuda\?/.test(t.dica()), 'parado: ' + t.dica()); t.corre(12); ok(!cl('.ens-hint', 'chama') && !/Precisa/.test(t.dica()), 'depois volta ao normal');
// porta da sala
const P = sc.LR.porta; ok(ST.portaLab && !P.aberta(), 'a porta começa fechada'); const c = new T.Box3().setFromObject(ST.portaLab.g).getCenter(new T.Vector3()); ok(Math.abs(c.y - 107) < 3, 'o alvo fica no vão');
const n = sc.LR.g.getObjectByName('porta_lab').getWorldPosition(new T.Vector3()); ok(Math.hypot(n.x - c.x, n.z - c.z) < 12, 'em cima da porta de verdade'); const v = new T.Vector3(); sc.LR.g.updateWorldMatrix(true, false); const de = sc.LR.g.worldToLocal(c.clone()); v.set(de.x, 120, 110); sc.LR.g.localToWorld(v);
t.fps.state.x = v.x; t.fps.state.y = v.z; t.corre(2); ok(!P.aberta() && sc.LR.door.open === 0, 'chegar perto não abre'); t.e._t.aim([c.x, c.z, 120]); t.corre(0.5); ok(t.rotulo() === 'Abrir a porta', t.rotulo()); t.clica(1); ok(P.aberta() && sc.LR.door.open > 0.9, 'um clique abre'); t.clica(1); ok(!P.aberta(), 'outro fecha');
// luva: só com a peça quente na mão
const b = I.bandG; b.lot = LT.vazio(0); b.lot.m[4] = 100; const luvas = function () { let q = 0; b.g.traverse(function (o) { if (o.isMesh && o.name === 'luva') { let vis = true; for (let k = o; k; k = k.parent) if (!k.visible) vis = false; if (vis) q++; } }); return q; };
t.pega('bandG'); t.corre(0.6); ok(!luvas(), 'bandeja fria, sem luva'); b.quente = true; t.corre(0.6); ok(luvas() === 2, 'quente, com o par de luvas'); t.tecla('q', 1.5); ok(!luvas(), 'fora da mão, a luva sai'); b.quente = false;
// peneirar: meia volta para cada lado
I.p6.lot = LT.vazio(0); I.p6.lot.m[9] = 900; r.pilha.ja(I.p6); r.pilha.ja(I.tampa); t.corre(0.2); t.pega('fundo'); t.olha(274, 60, 95); t.aperta(); let a0 = null, soma = 0, mn = 0, mx = 0; const e = new T.Euler();
for (let k = 0; k < 260 && t.naMao() && r.falta() > 0.01; k++) { t.corre(0.016); const a = e.setFromQuaternion(I.fundo.g.quaternion, 'YXZ').y; if (a0 != null && k > 30) { let d = a - a0; if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI; soma += d; mn = Math.min(mn, soma); mx = Math.max(mx, soma); } a0 = a; } t.solta();
ok(mx - mn > 2.7 && mx - mn < 3.3, 'vai e volta de ' + ((mx - mn) * 180 / Math.PI).toFixed(0) + '°');
// dosar à mão: a concha que esvazia antes do mínimo busca mais e a vista não fecha; sem solo, espera
t.solta(); t.tecla('q', 1.5); I.p6.com = null; r.pilha.limpa(); I.p6.lot = null; I.amostra.lot = null; S.bp = 'passou'; S.p2 = true; S.Mt = 1000; const cheio = LT.vazio(0); cheio.m[9] = 700; I.passou.lot = cheio; t.usa('cuba', 'bal', 2); t.mira('bal'); t.clica(1); t.usa('concha', 'passou', 2);
const pouco = function (g) { const l = I.passou.reserva; I.passou.reserva = LT.tira(l, g / LT.massa(l)); I.concha.load = g; I.concha.show(); }; pouco(40); t.mira('bal'); t.clica(1); ok(r.session.active(), 'despejando com só 40 g na concha');
let saiu = false; t.aperta(); for (let k = 0; k < 900 && !t.noPonto(); k++) { t.corre(0.016); if (!r.session.active()) saiu = true; } t.solta(); ok(!saiu && LT.massa(I.cuba.lot) >= 110, 'a concha buscou mais e a vista não fechou: ' + LT.massa(I.cuba.lot).toFixed(0) + ' g'); t.corre(2); ok(!r.session.active() && S.Mu >= 110, 'solta no ponto, conclui');
S.Mu = null; t.tecla('q', 1.5); I.cuba.lot = null; t.usa('concha', 'bal', 0.1); I.passou.lot = LT.vazio(0); if (r.session.active()) { pouco(30); t.corre(1); t.aperta(); t.corre(6); t.solta(); t.corre(1); ok(r.session.active(), 'sem solo na bacia, a vista espera'); t.direito(); t.corre(1); ok(!r.session.active(), 'e Esc ou botão direito sai'); } else ok(false, 'não abriu: ' + t.dica());
// balanças diferentes, e a estufa já em 105 °C
const w = function (k) { const q = new T.Box3().setFromObject(ST[k].g).getSize(new T.Vector3()); return q.x * q.z; }; ok(w('balG') > w('bal') * 1.4, 'a de 5 kg é bem maior que a de precisão'); ok(S.estSP === 105, 'estufa em 105 °C');
process.exitCode = process.exitCode || 0;
