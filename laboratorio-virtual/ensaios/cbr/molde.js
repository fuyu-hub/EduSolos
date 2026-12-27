// Ensaio 9, regras: moldar o corpo de prova. Montar com o disco espaçador, compactar no chão (engine/moldagem.js), tirar a umidade da
// bandeja depois da segunda camada, rasar, pesar e inverter sobre o prato perfurado.
(function (root) {
  'use strict';
  root.EduSolosCbrMolde = function (x) {
    const { sc, an, hud, cb, S, IT, ST, SYS, NORMA, num, issue, nota, regrab, tom } = x, prato = IT.prato, disco = IT.disco, mol = IT.mol, colar = IT.colar, cj = IT.cj, conc = IT.concha, esp = IT.esp, CIL = sc.CIL, TR = sc.TRAY, tray = ST.tray, PF = root.EduSolosPapel.regras(x), PC = cj.ref.partes.papel;
    const conj = SYS.pilha({ an: an, sc: sc, base: prato, encaixe: 0, altura: function (it) { return it === prato ? sc.BASE_H : it === disco ? 0 : it === mol ? sc.HM : CIL.HC; }, som: function (it) { cb.sound('put', it.kind); } });
    function onde(it) { return it.slot && it.slot[0]; } function naMao(it) { return cb.mao().indexOf(it) >= 0; } function comDisco() { return conj.tem(disco); } function naBase() { return conj.tem(mol); } function comColar() { return conj.tem(colar); } function noChao() { return onde(prato) === 'chao'; }
    function noMolde(tg) { return tg === 'prato' || ((tg === 'mol' || tg === 'colar' || tg === 'disco') && conj.tem(IT[tg])) || (tg === 'chao' && noChao()); }
    function montado() { return comColar() && S.porcas; } function fundo() { const p = sc.posOf(prato); return [p[0], p[1], p[2] + sc.BASE_H + CIL.disco]; } function vazio() { return !S.mol.cams.length; }

    const pourer = SYS.pourer({ an: an, sc: sc, sound: cb.sound, toast: function (t, k) { hud.toast(t, k); }, onFocus: cb.onFocus, onGauge: cb.onGauge, onEnd: regrab }), trab = root.EduSolosCompactar.trabalho({ an: an, sc: sc, onFocus: cb.onFocus, onGauge: cb.onGauge, sound: cb.sound, toast: function (t, k) { hud.toast(t, k); }, onEnd: function (h) { regrab(h); } });
    Object.assign(x, { pourer: pourer, trab: trab, encheConcha: encheConcha, soloPronto: function () { return null; }, mostraSolo: mostraSolo });
    const MD = root.EduSolosMoldagem(x, { cil: CIL, soq: sc.SOQ, fundo: fundo, montado: montado, noChao: noChao, mostra: mostraMolde, quem: function () { return 'Corpo de prova 3'; }, olho: 118, monte: 'Disco espaçador, papel-filtro, molde, cilindro complementar e porcas antes do solo.', levaChao: 'Primeira camada posta. Leve o conjunto à base de concreto, no chão.',
      depois: function (n) { return n === NORMA.umidade && !x.usadas().length ? 'Segunda camada pronta. Agora tire duas amostras da bandeja, para a umidade.' : null; } }), { ultima, altura, falta, pronto } = MD;
    function mostraMolde() { const c = ultima(), v = MD.vistaSolo(); mol.ref.solo(v[0], v[1], v[2]); if (c) sc.pinta(mol.mat, tom(c.w)); disco.ref.folha.visible = S.papel === 'disco'; mol.ref.folha.visible = S.papel === 'molde'; PC.visible = S.papel2; x.pesaG.show('balG'); }

    // ================================================= solo da bandeja, já na umidade ótima
    function umida() { return S.solo.md * (1 + S.solo.w); } function mostraSolo() { tray.ref.solo(umida(), S.solo.cava, 0, null); }
    function encheConcha() { const s = S.solo, m = Math.min(conc.cabe - conc.load, Math.max(0, umida())); if (m < 5) return false; s.md -= m / (1 + s.w); conc.load += m; conc.show(); mostraSolo(); return true; }
    function naBandeja(h) {
      if (h.load) return { label: 'Devolver à bandeja', go: function () { an.pourTo(h, [TR[0], TR[1], sc.Z + 6], { lot: x.SOIL.id, dur: 0.55, mid: function () { S.solo.md += h.load / (1 + S.solo.w); h.load = 0; h.show(); mostraSolo(); cb.sound('solo'); }, done: function () { regrab(h); } }); } };
      return { label: 'Encher a concha', go: function () { an.scoopFrom(h, [TR[0], TR[1], sc.Z + 4], { lot: x.SOIL.id, mid: function () { encheConcha(); cb.sound('solo'); }, done: function () { regrab(h); } }); } };
    }
    // a amostra da umidade sai logo depois da segunda camada
    function carrega(c) { esp.carga = c; esp.solo.visible = !!c; if (c) sc.pinta(esp.solo.material, tom(c.w)); }
    function faltaAmostra() { return NORMA.amostras - x.usadas().length - (esp.carga ? 1 : 0); } function horaDaUmidade() { const c = S.mol.cams; return c.length >= NORMA.umidade && !falta(c[NORMA.umidade - 1]) || S.Mt != null; }
    function amostra(h) {
      if (faltaAmostra() <= 0) return { label: 'As duas amostras já foram tiradas' }; if (!horaDaUmidade()) return { label: 'Espere a segunda camada', msg: 'A amostra da umidade sai da bandeja logo depois da segunda camada.' };
      return { label: 'Tirar a ' + (x.usadas().length + 1) + 'ª amostra do solo', go: function () { const p0 = sc.posOf(h), q0 = h.g.quaternion.clone(), p = [TR[0] + 8 * (x.usadas().length ? -1 : 1), TR[1] + 4, sc.Z + 3], y = an.yawTo(p0, p) + Math.PI, a = [p[0] + 6.6 * Math.cos(y), p[1] - 6.6 * Math.sin(y), p[2] + 5.2]; let foi = false;
        an.anim(0.42, function (u) { an.carry(h, p0, q0, a, y, 0.55, an.sm(u), 6); }, function () { an.anim(0.4, function (u) { sc.setPos(h, a[0], a[1], a[2] - 3 * Math.sin(Math.PI * u)); if (u > 0.5 && !foi) { foi = true; if (S.mol.cams.length > NORMA.umidade || S.Mt != null) issue('A amostra da umidade saiu depois da terceira camada. A norma pede logo depois da segunda.'); carrega({ de: 3, w: S.solo.w }); cb.sound('pasta'); } }, function () { regrab(h); }); }); } };
    }

    // ================================================= montar
    // a folha da mão: sobre o disco espaçador e, mais tarde, sobre o prato perfurado
    function porPapel(tg) {
      if (tg === 'papel') return PF.naPilha();
      if (tg === 'cj') { if (x.K.A.molde || S.papel2) return { label: 'O papel-filtro já está no lugar' }; if (S.Mt == null) return { label: 'Este papel vai depois', msg: 'No prato perfurado o papel vai logo antes de inverter o molde. O primeiro vai sobre o disco espaçador.' }; const p = sc.posOf(cj); return PF.poeFolha('Pôr no prato perfurado', [p[0], p[1], p[2] + sc.BASE_H], function () { S.papel2 = true; mostraMolde(); }); }
      if (!noMolde(tg) && tg !== 'disco') return null; if (S.papel || S.Mt != null) return { label: 'O papel-filtro já foi posto' }; if (!comDisco()) return { label: 'Ponha o disco espaçador antes', msg: 'O papel vai em cima do disco espaçador, dentro do molde.' }; if (naBase()) return { label: 'O papel entra antes do molde' };
      const p = sc.posOf(prato); return PF.poeFolha('Pôr sobre o disco espaçador', [p[0], p[1], p[2] + sc.BASE_H + CIL.disco], function () { S.papel = 'disco'; mostraMolde(); });
    }
    // fora do prato-base, o molde com o solo anda de cabeça para baixo: o vão do disco espaçador fica em cima, com o papel no fundo
    function virado() { return !vazio() && !mol.slot && !naMao(mol) && mol.g.visible && !naBase() && new sc.T.Vector3(0, 1, 0).applyQuaternion(mol.g.quaternion).y < -0.99; }
    function acaoMol() { return S.papel === 'molde' && virado() ? { label: 'Tirar o papel-filtro', faz: function () { const p = sc.posOf(mol); S.papel = 'fora'; mostraMolde(); PF.tiraFolha([p[0], p[1], p[2] - CIL.disco + 0.1]); } } : null; }
    const OFF0 = mol.holdOffset.slice(), ROT0 = mol.holdRot.slice();
    function viraNaMao(v) { mol.restRot = v ? [0, 0, Math.PI] : null; mol.viraZ = v ? sc.HM : 0; mol.holdRot = v ? [ROT0[0], ROT0[1], Math.PI] : ROT0; mol.holdOffset = v ? [OFF0[0], OFF0[1] + sc.HM, OFF0[2]] : OFF0; }
    function desce(it) { const p = conj.onde(); an.arcGlide(it, [p[0], p[1], p[2] + 26], [0, 0, 0], 0.42, function () { conj.poe(it); }, 8); }
    function discoPara(tg) { return !noMolde(tg) ? null : comDisco() ? { label: 'Lugar ocupado' } : naBase() || !vazio() || S.Mt != null ? { label: 'O disco entra antes do molde' } : { label: 'Pôr o disco espaçador', fit: [conj.onde(), [0, 0, 0]], go: function () { desce(disco); } }; }
    function moldePara(h, tg) {
      const tem = !vazio();
      if (noMolde(tg)) return naBase() ? { label: 'Lugar ocupado' } : tem ? { label: 'Este solo já foi compactado', msg: 'Siga para a balança.' } : S.Mm == null ? { label: 'Pese o molde vazio antes', msg: 'A massa do molde vazio se desconta depois. Pese na balança de 20 kg.' } : !comDisco() ? { label: 'Ponha o disco espaçador antes', msg: 'O disco espaçador guarda o lugar da sobrecarga. Ele vai primeiro no prato-base.' } : !S.papel ? { label: 'Ponha o papel-filtro antes', msg: 'Com a mão vazia, clique no papel-filtro.' }
        : { label: 'Encaixar o molde', fit: [conj.onde(), [0, 0, 0]], go: function () { desce(mol); } };
      if (tg === 'balG') {
        if (ST.balG.slots[0].it) return { label: 'Balança ocupada' }; if (tem && S.papel === 'molde') return { label: 'Tire o papel-filtro antes', msg: 'Pouse o molde na bancada e tire o papel com a mão.' }; if (tem ? S.Mt != null : S.Mm != null) return { label: 'Já foi pesado', msg: tem ? 'A massa já está no caderno. Inverta o molde sobre o prato perfurado.' : 'A massa do molde vazio já está no caderno.' };
        const b = ST.balG.pan, pb = [b[0], b[1], b[2] + (tem ? sc.HM : 0)], rb = [0, 0, tem ? Math.PI : 0]; return { label: 'Pesar o molde', fit: [pb, rb], go: function () { pousa(mol, 'balG', 0); an.arcGlide(mol, pb, rb, 0.45, function () { cb.sound('put', 'molde'); pesaG.start('balG', mol); }); } };
      }
      if (tg === 'cj') return !tem ? { label: 'O molde está vazio', msg: 'O prato perfurado recebe o molde com o solo já compactado.' } : S.Mt == null ? { label: 'Pese o molde antes', msg: 'Pese o molde com o solo antes de inverter.' } : !S.papel2 ? { label: 'Ponha o papel-filtro antes', msg: 'Com a mão vazia, clique no papel-filtro. Ele vai entre o solo e o prato perfurado.' } : { label: 'Encaixar no prato perfurado', fit: [[sc.posOf(cj)[0], sc.posOf(cj)[1], sc.posOf(cj)[2] + sc.BASE_H + sc.HM], [0, 0, Math.PI]], go: inverte };
      return null;
    }
    // já de cabeça para baixo, desce por fora dos tirantes
    function inverte() {
      const q = sc.posOf(cj), z = q[2] + sc.BASE_H + sc.HM; mol.com = cj; an.arcGlide(mol, [q[0], q[1], z + 14], [0, 0, Math.PI], 0.5, function () { an.anim(0.4, function (u) { sc.setPos(mol, q[0], q[1], z + 14 * (1 - an.sm(u))); }, function () { cb.sound('put', 'molde'); esconde(mol); mol.com = cj; const K = x.K.A; K.molde = true; cj.name = 'Corpo de prova 3'; x.mostraCj(K); sc.pinta(cj.mat, tom(S.mol.cams[0].w)); hud.toast('O vão do disco ficou em cima. Aperte as porcas.', 'info'); }); }, 6);
    }
    function esconde(it) { it.g.visible = false; it.g.rotation.set(0, 0, 0); sc.setPos(it, 0, 0, -400); }
    function apertar() { S.porcas = true; cb.sound('rosca', 'fechar'); an.anim(1.1, function (u) { prato.ref.porcas(an.sm(u)); }, function () { hud.toast('Conjunto montado. Ponha a primeira camada aqui mesmo.', 'ok'); }); }
    function soltar() { S.porcas = false; cb.sound('rosca'); an.anim(1.1, function (u) { prato.ref.porcas(1 - an.sm(u)); }); }
    // um quarto de volta: as orelhas saem dos tirantes, e o colar sobe e vai para o lado
    function tiraColar() { const p = sc.posOf(colar); conj.tira(colar); cb.sound('rub', 'aspero'); an.anim(0.6, function (u) { colar.g.rotation.set(0, -Math.PI / 2 * an.sm(u), 0); }, function () { cb.sound('stop'); an.anim(0.3, function (u) { sc.setPos(colar, p[0], p[1], p[2] + 9 * an.sm(u)); }, function () { cb.onReturn(colar); if (!vazio()) MD.confereSobra(); }); }); }
    // clique de mão vazia no conjunto: o que ele faz agora, ou null quando é para pegar
    function acao() {
      if (!naBase()) return null; const n = S.mol.cams.length; if (comColar() && !S.porcas && !n) return { label: 'Apertar as porcas', faz: apertar }; if (noChao() || (n && !pronto())) return null;
      if (S.porcas) return n ? { label: 'Soltar as porcas', faz: soltar } : null; return comColar() ? { label: 'Girar e tirar o cilindro complementar', faz: tiraColar } : null;
    }
    function colarPara(tg) { return !noMolde(tg) ? null : !naBase() ? { label: 'Encaixe o molde antes' } : comColar() ? { label: 'Lugar ocupado' } : !vazio() ? { label: 'As camadas já estão prontas' } : { label: 'Encaixar o cilindro complementar', fit: [conj.onde(), [0, 0, 0]], go: function () { desce(colar); } }; }
    function pratoPara(tg) {
      if (tg !== 'chao') return null; return !montado() ? { label: 'Monte o conjunto antes', msg: 'Monte na bancada: disco espaçador, papel-filtro, molde, cilindro complementar e porcas.' } : !ultima() ? { label: 'Ponha a primeira camada antes', msg: 'A primeira camada de solo se põe ainda na bancada.' } : pronto() ? { label: 'As cinco camadas já estão prontas', msg: 'Leve o conjunto à bancada para desmontar.' }
        : { label: 'Pôr sobre a base de concreto', fit: [sc.CHAO, [0, 0, 0]], go: function () { pousa(prato, 'chao', 0); an.arcGlide(prato, sc.CHAO, [0, 0, 0], 0.55, function () { cb.sound('put', 'prato'); }); } };
    }
    function pousa(it, st, n) { ST[st].slots[n].it = it; it.slot = [st, n]; } function larga(it) { if (it.slot) ST[it.slot[0]].slots[it.slot[1]].it = null; it.slot = null; }
    function pegaPrato() { const c = ultima(); if (noChao() && !pronto() && c && (c.n || S.mol.cams.length > 1)) return 'Termine as cinco camadas aqui no chão antes de levar à bancada.'; larga(prato); return null; }
    function pegaColar() { if (!comColar()) return null; if (S.porcas) return 'Solte as porcas antes.'; conj.tira(colar); return null; }
    function pegaDisco() { if (!comDisco()) return null; if (naBase()) return 'O disco espaçador está embaixo do molde.'; if (S.papel === 'disco') return 'O disco espaçador já está no lugar, com o papel-filtro.'; conj.tira(disco); return null; }
    function pegaMolde() {
      if (naBase()) { if (comColar()) return 'Tire o cilindro complementar antes.'; if (!vazio() && !S.mol.rasa) return 'Rase o topo com a régua antes de tirar o molde do prato.'; conj.tira(mol); if (!vazio()) { S.papel = 'molde'; viraNaMao(true); } mostraMolde(); return null; }
      if (onde(mol) === 'balG' && pesaG.moving('balG')) return 'Espere a balança estabilizar.'; larga(mol); pesaG.cancel('balG'); pesaG.show('balG'); return null;
    }
    function rasar(h, tg) {
      const m = S.mol; if (!noMolde(tg) && tg !== 'mol') return null; if (!ultima()) return { label: 'O molde está vazio' }; if (m.rasa) return { label: 'O topo já está raso', msg: 'Tire o molde do prato e pese.' }; if (!pronto()) return { label: 'Termine as cinco camadas antes' }; if (comColar()) return { label: 'Tire o cilindro complementar antes' };
      return { label: 'Rasar o topo', go: function () { MD.rasarTopo(h, function () { hud.toast('Raso. Tire o molde do prato: o disco espaçador fica, e o papel vem junto.', 'ok'); }); } };
    }

    // ================================================= balança de 20 kg
    function massaG() { return ST.balG.slots[0].it === mol ? mol.tare + (vazio() ? 0 : S.mol.m || S.mol.cams.reduce(function (a, c) { return a + c.m; }, 0)) : 0; }
    const pesaG = SYS.balance({ read: function () { return Math.round(massaG()); }, show: function () { const m = pesaG.moving('balG'), t = num(pesaG.disp('balG'), 0); x.lastR.balG = t + ' g' + (m ? ' · …' : ST.balG.slots[0].it ? ' · ESTÁVEL' : ''); ST.balG.tex.userData.paint(t, !m); }, done: function () { const g = Math.round(massaG()); if (vazio()) { S.Mm = g; nota('molde vazio, ' + num(g, 0) + ' g.'); } else { S.Mt = g; nota('molde com solo, ' + num(g, 0) + ' g.'); } } });

    function nova() { return { cams: [], rasa: 0, corte: 0, m: 0 }; }
    function resetMolde() { conj.limpa(); [prato, disco, mol, colar].forEach(function (i) { i.slot = null; i.com = null; }); ST.chao.slots[0].it = ST.balG.slots[0].it = null; mol.g.visible = true; PF.resetFolha(); viraNaMao(false); prato.ref.porcas(0); IT.soq.ref.peso(0); pesaG.cancel(); carrega(null); conc.load = 0; conc.show(); mostraMolde(); mostraSolo(); }
    return { conj: conj, noMolde: noMolde, naBase: naBase, comColar: comColar, comDisco: comDisco, noChao: noChao, montado: montado, pronto: pronto, onde: onde, ultima: ultima, altura: altura, fundo: fundo, faixa: MD.faixa, falta: falta, porSolo: MD.porSolo, bater: MD.bater, golpear: MD.golpear, porPapel: porPapel, acaoMol: acaoMol, virado: virado, pegaFolha: PF.pegaFolha, voltaFolha: PF.voltaFolha, acao: acao, discoPara: discoPara, moldePara: moldePara, colarPara: colarPara, pratoPara: pratoPara, pegaPrato: pegaPrato, pegaColar: pegaColar, pegaMolde: pegaMolde, pegaDisco: pegaDisco,
      rasar: rasar, pesaG: pesaG, naBandeja: naBandeja, carrega: carrega, amostra: amostra, faltaAmostra: faltaAmostra, horaDaUmidade: horaDaUmidade, pousa: pousa, larga: larga, esconde: esconde, nova: nova, resetMolde: resetMolde };
  };
})(this);
