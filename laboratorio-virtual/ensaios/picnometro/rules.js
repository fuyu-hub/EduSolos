// Regras físicas e normativas do Ensaio 4 — Massa específica dos sólidos < 2,0 mm (ABNT NBR 17212:2025).
// Duas determinações (P-1 e P-2), cada uma com as peças do mesmo número. Vale a seção 5.2 da norma.
(function (root) {
  'use strict';

  // Tabela oficial ABNT NBR 17212:2025 — Massa específica da água ρw (g/cm³) de 15 °C a 30 °C
  const TABELA_RHO_W = {
    15: 0.99913, 16: 0.99897, 17: 0.99880, 18: 0.99862,
    19: 0.99843, 20: 0.99823, 21: 0.99802, 22: 0.99780,
    23: 0.99756, 24: 0.99732, 25: 0.99707, 26: 0.99681,
    27: 0.99654, 28: 0.99626, 29: 0.99597, 30: 0.99567
  };

  function getRhoAgua(tempC) {
    const t = Math.max(15, Math.min(30, Number(tempC) || 20));
    const tInf = Math.floor(t);
    const tSup = Math.ceil(t);
    if (tInf === tSup) return TABELA_RHO_W[tInf];
    const frac = t - tInf;
    return TABELA_RHO_W[tInf] + (TABELA_RHO_W[tSup] - TABELA_RHO_W[tInf]) * frac;
  }

  // Coeficiente volumétrico de dilatação térmica do borossilicato (3,3 × 10^-6 / °C × 3 ≈ 9,9 × 10^-6 / °C)
  const ALPHA_BOROSSILICATO = 9.9e-6;

  function getM1Calibrado(tempC, massaPicnometroVazio, volumeCalibrado20C) {
    const t = Math.max(15, Math.min(30, Number(tempC) || 20));
    const mv = massaPicnometroVazio != null ? massaPicnometroVazio : 172.45;
    const v20 = volumeCalibrado20C != null ? volumeCalibrado20C : 500.0;
    const vT = v20 * (1 + ALPHA_BOROSSILICATO * (t - 20));
    return Number((mv + vT * getRhoAgua(t)).toFixed(2));
  }

  function gerarRepeticao(rhoAlvo, tipoSolo, tempC, comVacuo, opt) {
    const o = opt || {};
    const rnd = o.rnd || Math.random;
    const isAreia = tipoSolo === 'arenoso' || tipoSolo === 'areia';
    const Ms = o.Ms != null ? o.Ms : Number(((isAreia ? 60 : 50) + (rnd() * 1.6 - 0.8)).toFixed(2));
    const mv = o.massaVazio != null ? o.massaVazio : 172.45;
    const v20 = o.vol20 != null ? o.vol20 : 500.0;
    const T = Number((Math.max(15, Math.min(30, (tempC != null ? tempC : 22.0) + (rnd() * 0.4 - 0.2)))).toFixed(1));
    const rhoW = getRhoAgua(T);
    const M1 = getM1Calibrado(T, mv, v20);

    const vacFactor = o.vacFactor != null ? o.vacFactor : (comVacuo ? 1 : 0);
    const erroAr = vacFactor >= 1 ? 0 : (1 - vacFactor) * (0.045 + rnd() * 0.035);
    const ruido = (rnd() * 0.012) - 0.006;
    const rhoEfetivo = Math.max(2.15, (rhoAlvo || 2.66) - erroAr + ruido);

    const M2 = Number((M1 + Ms - (Ms * rhoW) / rhoEfetivo).toFixed(2));
    const denom = M1 - M2 + Ms;
    const rhoCalculado = denom > 0.01 ? Number(((Ms / denom) * rhoW).toFixed(3)) : 0;

    return {
      Ms: Ms, M1: M1, M2: M2, T: T,
      rhoW: Number(rhoW.toFixed(5)),
      rhoCalculado: rhoCalculado,
      massaVazio: mv, vol20: v20,
      comVacuo: vacFactor >= 1
    };
  }

  function validarEnsaio(rep1, rep2) {
    if (!rep1 || !rep2 || rep1.rhoS == null || rep2.rhoS == null) {
      return { pronto: false, satisfatorio: false, diferenca: null, media: null };
    }
    const diff = Number(Math.abs(rep1.rhoS - rep2.rhoS).toFixed(3));
    const media = Number(((rep1.rhoS + rep2.rhoS) / 2).toFixed(2));
    return {
      pronto: true,
      satisfatorio: diff <= 0.02,
      diferenca: diff,
      media: media,
      media3Sig: media
    };
  }

  function fmtNum(v, dec) {
    if (v == null || isNaN(v)) return '—';
    return Number(v).toFixed(dec != null ? dec : 2).replace('.', ',');
  }

  function createPicRules(sc, an, hud, cb) {
    const IT = sc.IT, ST = sc.ST, SOIL = sc.SOIL;
    const RHO_ALVO = SOIL.Gs || 2.66, WH = SOIL.WH || 0;
    const ARENOSO = SOIL.id === 'arenoso' || SOIL.id === 'areia_argilosa' || SOIL.id === 'pedregulho';
    const MS_ALVO = ARENOSO ? 60 : 50;      // massa seca pedida em 5.2.1
    const TEMP_AMB = 22.0, REPOUSO = 0.5;   // h até a temperatura igualar (a norma não fixa o tempo)

    // níveis no picnômetro, em cm a partir do fundo: metade do volume, 1 cm abaixo da base do gargalo (14 cm),
    // 1 cm abaixo do traço e a base do menisco no traço (5.2.8, 5.2.9, 5.2.10 e 5.2.12)
    const Y = { meio: 4.6, gargalo: 13.0, perto: 19.2, traco: 20.2 };
    const TOL = 0.05, GOTA = 0.03, T_GOTA = 0.15;

    const PIC_CALIB = {
      1: { num: 1, nome: 'P-1', massaVazio: 172.45, vol20: 500.04 },
      2: { num: 2, nome: 'P-2', massaVazio: 174.18, vol20: 499.96 }
    };

    let rnd = Math.random;
    let balSettle = null, vacAnim = null, drop = null;
    const dispAnims = { 1: null, 2: null };
    const lastR = { bal: '0,00 g' };

    function mkRep(num) {
      return {
        num: num, Mc: null, Mcs: null, Mu: null, Ms: null,
        beqHasSoil: false, beqHasWater: false, beqImmH: 0,
        copoHasSusp: false, copoDispersed: false, copoOnDisp: null,
        noPic: false, vac1: false, agua2: false, vac2: false, agua3: false, rep: 0,
        nivel: 0, menisco: false,
        M2: null, T: null, M1: null, rhoW: null, rhoS: null, _sim: null
      };
    }
    const S = {};
    const REPS = [1, 2];
    const posOf = sc.posOf, setPos = sc.setPos, glide = an.glide, arcGlide = an.arcGlide;

    function snd(k, a) { if (cb && cb.sound) cb.sound(k, a); }
    function addIssue(msg) { if (S.issues.indexOf(msg) < 0) S.issues.push(msg); }
    function cad() { if (cb && cb.onCad) cb.onCad(); }
    function regrab(it) { if (cb && cb.onRegrab) cb.onRegrab(it); cad(); }
    function note(msg) { S.logs.push(msg); hud.toast('Anotado no caderno: ' + msg, 'ok'); cad(); }
    // o solo desta determinação já saiu da cápsula
    function moved(r) { return r.beqHasSoil || r.copoHasSusp || r.noPic; }
    function topOf(id, dz) {
      const it = IT[id];
      if (it) { const p = posOf(it); return [p[0], p[1], p[2] + (it.lip || 4) + (dz || 0)]; }
      const a = ST[id].anchor; return [a[0], a[1], a[2] + (dz || 0)];
    }

    // ================================================= massas e balança
    function simular(r) {
      if (!r._sim) {
        const cal = PIC_CALIB[r.num];
        r._sim = gerarRepeticao(RHO_ALVO, ARENOSO ? 'arenoso' : 'argiloso', TEMP_AMB, true, {
          Ms: r.Ms, massaVazio: cal.massaVazio, vol20: cal.vol20, vacFactor: (r.vac1 ? 0.5 : 0) + (r.vac2 ? 0.5 : 0), rnd: rnd
        });
      }
      return r._sim;
    }
    function picMass(it) {
      const r = S.reps[it.num], cal = PIC_CALIB[it.num];
      if (!r.noPic) return cal.massaVazio;
      if (r.menisco) return simular(r).M2;
      return Number((cal.massaVazio + (r.agua3 ? 497 : r.agua2 ? 470 : 230) + r.Ms * 0.62).toFixed(2));
    }
    function itemMass(it) {
      if (!it) return 0;
      if (it.kind === 'capsula') return Number((it.tare + (it.massG || 0)).toFixed(2));
      return it.kind === 'picnometro' ? picMass(it) : 0;
    }
    function readouts() {
      const it = S.balItem ? IT[S.balItem] : null, moving = !!(balSettle && balSettle.item === it);
      const txt = fmtNum(moving ? balSettle.disp : itemMass(it), 2) + ' g';
      lastR.bal = txt + (moving ? ' · …' : it ? ' · ESTÁVEL' : '');
      if (sc.balTex) sc.redraw(sc.balTex, txt);
      if (cb && cb.onReadouts) cb.onReadouts(lastR);
      return lastR;
    }
    function startBalSettle(it) {
      const target = itemMass(it);
      balSettle = { item: it, t: 0, dur: 0.85, target: target, disp: target * 0.90 };
      readouts();
    }
    function onBalSettled(it) {
      snd('balancaEstavel'); readouts();
      const g = itemMass(it), r = S.reps[it.num];
      if (it.kind === 'capsula') {
        if (moved(r)) return;                       // cápsula já usada: a pesagem não muda a determinação
        if ((it.massG || 0) < 0.5) {
          if (r.Mc == null) { r.Mc = g; note('cápsula C-' + it.num + ' vazia, ' + fmtNum(g, 2) + ' g.'); }
          return;
        }
        if (r.Mc == null) { addIssue('A cápsula C-' + it.num + ' foi pesada com solo sem ter sido pesada vazia antes.'); r.Mc = it.tare; }
        if (r.Mcs === g) return;
        r.Mcs = g; setSolo(r, g - r.Mc);
        note('cápsula C-' + it.num + ' com solo, ' + fmtNum(g, 2) + ' g.');
        return;
      }
      if (!r.menisco) { hud.toast('Acerte o menisco do P-' + it.num + ' no traço antes de pesar.'); return; }
      if (r.M2 != null) return;
      r.M2 = g;
      note('picnômetro P-' + it.num + ' com solo e água (M2), ' + fmtNum(g, 2) + ' g.');
      tryFinish(r);
    }
    // 5.2.4: a amostra vem seca ao ar; a umidade do restante (NBR 6457) leva a massa pesada à massa seca
    function setSolo(r, m) { r.Mu = Number(m.toFixed(2)); r.Ms = Number((r.Mu / (1 + WH)).toFixed(2)); }
    function tryFinish(r) {
      if (r.Ms == null || r.M2 == null || r.T == null || r.rhoS != null) return;
      const denom = r.M1 - r.M2 + r.Ms;
      r.rhoS = denom > 0.01 ? Number(((r.Ms / denom) * r.rhoW).toFixed(3)) : 0;
      note('P-' + r.num + ', ρs = ' + fmtNum(r.rhoS, 3) + ' g/cm³.');
      if (S.reps[1].rhoS == null || S.reps[2].rhoS == null || S.done) return;
      S.done = true;
      const v = validarEnsaio(S.reps[1], S.reps[2]);
      if (!v.satisfatorio) addIssue('As duas determinações diferem em ' + fmtNum(v.diferenca, 3) + ' g/cm³; a norma aceita até 0,02 g/cm³. Repita o ensaio.');
      cad();
      if (cb && cb.onDone) cb.onDone();
    }

    // ================================================= aparência e estado
    function syncVisuals() {
      ['cap1', 'cap2', 'concha'].forEach(function (id) { IT[id].show(); });
      REPS.forEach(function (n) {
        const r = S.reps[n], pic = IT['pic' + n];
        IT['beq' + n].ref.setState(r.beqHasSoil, r.beqHasWater ? 0.68 : 0, r.beqHasSoil && r.beqHasWater);
        IT['copo' + n].ref.setLevel(r.copoHasSusp ? 0.72 : 0, r.copoDispersed ? 'dispersed' : true);
        pic.ref.setY(r.nivel, true);
        pic.ref.parts.solo.visible = r.noPic;
      });
    }
    function reset() {
      Object.assign(S, { h: 0, balItem: null, funilOn: null, reps: { 1: mkRep(1), 2: mkRep(2) }, issues: [], logs: [], done: false });
      balSettle = null; vacAnim = null; drop = null; dispAnims[1] = dispAnims[2] = null;
      ['bal', 'disp1', 'disp2'].forEach(function (k) { ST[k].slots[0].it = null; });
      IT.cap1.massG = 0; IT.cap2.massG = 0; IT.concha.load = false;
      IT.contagotas.ref.parts.bulbo.scale.set(1, 1, 1);
      const col = IT.termometro.g.getObjectByName('coluna');
      if (col) { col.scale.y = 1; col.position.y = 6.6; }
      REPS.forEach(function (n) { IT['pic' + n].ref.parts.markRing.material.color.set(COR_TRACO); });
      snd('stopBombaVacuo'); snd('stopRub');
      const H = sc.animHelpers;
      H.setVacuumHoses(false); H.tickDispersor(1, 0.016, false); H.tickDispersor(2, 0.016, false); H.tickVacuum(0.5, false);
      syncVisuals(); readouts();
    }
    // devolve a recusa, ou null se dá para pegar
    function onPick(it) {
      if (it.kind === 'copo_disp' && dispAnims[S.reps[it.num].copoOnDisp]) return 'Espere o dispersor terminar os 15 min.';
      if (it.kind === 'picnometro' && vacAnim) return 'Espere o vácuo terminar.';
      if (it.kind === 'picnometro' && S.funilOn === it.id) return 'Tire o funil do P-' + it.num + ' antes.';
      unseat(it);
      return null;
    }
    function unseat(it) {
      if (S.balItem === it.id) { S.balItem = null; ST.bal.slots[0].it = null; balSettle = null; readouts(); }
      if (it.kind === 'copo_disp') {
        const r = S.reps[it.num];
        if (r.copoOnDisp) { ST['disp' + r.copoOnDisp].slots[0].it = null; r.copoOnDisp = null; }
      }
      if (it.id === 'funil') S.funilOn = null;
    }
    function returnHome(it, o, done) {
      unseat(it);
      const hp = o && o.freeSpotNear ? o.freeSpotNear(it.home0, it) : it.home0;
      glide(it, [hp[0], hp[1], hp[2]], it.restRot || [0, 0, 0], 0.30, done);
    }

    // ================================================= clique de mão vazia nos equipamentos
    function tap(tg) {
      if (tg === 'disp1' || tg === 'disp2') {
        const d = tg === 'disp1' ? 1 : 2, cup = ST[tg].slots[0].it;
        if (dispAnims[d]) { hud.toast('Dispersor ligado. Espere os 15 min.', 'info'); return true; }
        if (!cup) { hud.toast('Encaixe um copo com a amostra no dispersor.'); return true; }
        const r = S.reps[cup.num];
        if (!r.copoHasSusp) { hud.toast('O copo está vazio. Despeje o béquer nele antes.'); return true; }
        if (r.copoDispersed) { hud.toast('Esta amostra já foi dispersa. Passe ao picnômetro com o funil.', 'info'); return true; }
        dispAnims[d] = { t: 0, dur: 2.6, rep: cup.num };
        snd('rub', 'forte');
        hud.toast('Dispersando por 15 min.', 'info');
        return true;
      }
      if (tg === 'bomba') {
        if (vacAnim) { hud.toast('Bomba ligada. Espere os 15 min.', 'info'); return true; }
        const c1 = REPS.filter(function (n) { const r = S.reps[n]; return r.noPic && !r.vac1; });
        const c2 = REPS.filter(function (n) { const r = S.reps[n]; return r.agua2 && r.vac1 && !r.vac2 && !r.menisco; });
        const use = c1.length ? c1 : c2;
        if (!use.length) {
          hud.toast(!REPS.some(function (n) { return S.reps[n].noPic; }) ? 'Passe a amostra dispersa aos picnômetros antes do vácuo.'
            : REPS.some(function (n) { return S.reps[n].noPic && !S.reps[n].agua2; }) ? 'Ponha água até abaixo do gargalo antes do 2º vácuo.'
              : 'Os dois vácuos já foram feitos.', 'info');
          return true;
        }
        if (use.some(function (n) { return S.funilOn === 'pic' + n || S.balItem === 'pic' + n; })) { hud.toast('Deixe os picnômetros na bancada, sem o funil, antes do vácuo.'); return true; }
        vacAnim = { t: 0, dur: 4.2, cycle: c1.length ? 1 : 2, use: use };
        sc.animHelpers.setVacuumHoses(true, use.indexOf(1) >= 0, use.indexOf(2) >= 0);
        snd('bombaVacuo', true);
        hud.toast((c1.length ? '1º' : '2º') + ' vácuo: 88 kPa por 15 min.', 'info');
        return true;
      }
      if (tg === 'solo') { hud.toast('Amostra seca ao ar, passada na peneira de 2,0 mm. Use a concha.', 'info'); return true; }
      if (tg === 'bal') { hud.toast('Ponha na balança uma cápsula ou um picnômetro.', 'info'); return true; }
      return false;
    }

    // ================================================= item na mão usado num alvo
    // cada determinação usa sempre as peças do mesmo número
    function outro(h, t, nome) {
      return h.num === t.num ? null : { label: 'Esta peça é da outra amostra', msg: 'Use ' + nome + ' ' + h.num + ', para não misturar as duas amostras.' };
    }
    function resolve(h, tg) {
      if (!h || !tg) return null;
      const t = IT[tg], r = t && t.num ? S.reps[t.num] : null;

      if (tg === 'bal') {
        if (ST.bal.accepts.indexOf(h.kind) < 0) return null;
        if (S.balItem) return { label: 'Balança ocupada', msg: 'Tire o que está na balança antes.' };
        return { label: 'Pesar', go: function () {
          unseat(h); S.balItem = h.id; ST.bal.slots[0].it = h;
          arcGlide(h, ST.bal.pan.slice(0, 3), [0, 0, 0], 0.34, function () { snd('put', h.snd || h.kind); startBalSettle(h); });
        } };
      }
      if ((tg === 'disp1' || tg === 'disp2') && h.kind === 'copo_disp') {
        const s = ST[tg], d = tg === 'disp1' ? 1 : 2;
        if (s.slots[0].it) return { label: 'Dispersor ocupado', msg: 'Este dispersor já tem um copo.' };
        return { label: 'Encaixar no dispersor', go: function () {
          unseat(h); s.slots[0].it = h; S.reps[h.num].copoOnDisp = d;
          arcGlide(h, s.slots[0].p.slice(0, 3), [0, 0, 0], 0.34, function () { snd('put', 'rec'); hud.toast('Clique no dispersor para ligar.', 'info'); });
        } };
      }
      if (h.kind === 'concha') {
        if (tg === 'solo') {
          if (h.load) return { label: 'Devolver à bacia', go: function () {
            an.pourTo(h, topOf('solo', -1), { lot: SOIL.id, dur: 0.55, mid: function () { h.load = false; h.show(); }, done: function () { regrab(h); } });
          } };
          return { label: 'Encher a concha', go: function () {
            an.scoopFrom(h, topOf('solo', -1), { lot: SOIL.id, mid: function () { h.load = true; h.show(); }, done: function () { regrab(h); } });
          } };
        }
        if (!t || t.kind !== 'capsula') return null;
        if (!h.load) return { label: 'A concha está vazia', msg: 'Encha a concha na bacia antes.' };
        if (moved(r)) return { label: 'Cápsula já usada', msg: 'O solo desta cápsula já foi para o ensaio.' };
        if (t.massG > 1) return { label: 'Já tem solo' };
        return { label: 'Pôr solo na cápsula', go: function () {
          const m = Number((MS_ALVO * (1 + WH) + (rnd() * 1.8 - 0.9)).toFixed(2));
          an.pourTo(h, topOf(t.id, 0.5), {
            lot: SOIL.id, dur: 0.65,
            onProgress: function (p) { t.massG = m * p; t.show(); },
            mid: function () { t.massG = m; h.load = false; h.show(); t.show(); },
            done: function () { if (S.balItem === t.id) startBalSettle(t); regrab(h); }
          });
        } };
      }
      if (h.kind === 'capsula' && t && t.kind === 'bequer') {
        if ((h.massG || 0) < 5) return { label: 'A cápsula está vazia', msg: 'Encha a cápsula com a concha e pese antes.' };
        const o = outro(h, t, 'o béquer'); if (o) return o;
        return { label: 'Passar o solo ao béquer', go: function () {
          if (r.Mu == null) { addIssue('O solo da cápsula C-' + h.num + ' foi para o béquer sem ser pesado.'); setSolo(r, h.massG); }
          an.pourTo(h, topOf(t.id, 0.5), {
            lot: SOIL.id, dur: 0.65,
            mid: function () { h.massG = 0; r.beqHasSoil = true; r.beqImmH = 0; syncVisuals(); },
            done: function () { regrab(h); }
          });
        } };
      }
      if (h.kind === 'bequer' && t && t.kind === 'copo_disp') {
        if (!S.reps[h.num].beqHasWater) return { label: 'Falta a amostra em água', msg: 'O béquer precisa ter o solo coberto com água.' };
        const o = outro(h, t, 'o copo'); if (o) return o;
        return { label: 'Despejar no copo', go: function () {
          if (r.beqImmH < 12) addIssue('A amostra P-' + h.num + ' ficou ' + fmtNum(r.beqImmH, 1) + ' h em água; a norma pede ao menos 12 h.');
          snd('agua', 'jato');
          an.pourTo(h, topOf(t.id, 0.5), {
            lot: SOIL.id, dur: 0.95,
            onProgress: function (p) { h.ref.setState(p < 0.75, Math.max(0, (1 - p) * 0.68), true); t.ref.setLevel(p * 0.72, true); },
            mid: function () { r.beqHasSoil = r.beqHasWater = false; r.copoHasSusp = true; },
            done: function () { syncVisuals(); regrab(h); }
          });
        } };
      }
      if (h.kind === 'pisseta' && t && t.kind === 'bequer') {
        if (!r.beqHasSoil) return { label: 'Ponha o solo antes', msg: 'Passe o solo da cápsula ao béquer antes da água.' };
        if (r.beqHasWater) return { label: 'Já tem água' };
        return { label: 'Cobrir o solo com água', go: function () {
          snd('agua', 'jato');
          an.squirt(h, topOf(t.id, -1), {
            dur: 1.15, onProgress: function (k) { t.ref.setState(true, an.sm(k) * 0.68, true); },
            mid: function () { r.beqHasWater = true; r.beqImmH = 0; }, done: function () { syncVisuals(); regrab(h); }
          });
        } };
      }
      if (!t || t.kind !== 'picnometro') return null;

      // ---- daqui para baixo o alvo é um picnômetro
      if (vacAnim) return { label: 'Vácuo ligado', msg: 'Espere o vácuo terminar.' };
      if (S.balItem === t.id && h.kind !== 'termometro') return { label: 'Está na balança', msg: 'Tire o picnômetro da balança antes.' };
      if (h.kind === 'funil') {
        if (r.noPic) return { label: 'Já tem a amostra' };
        return { label: 'Encaixar o funil', go: function () {
          unseat(h); S.funilOn = t.id;
          const p = posOf(t);
          arcGlide(h, [p[0], p[1], p[2] + 22.8], [0, 0, 0], 0.34, function () { snd('put', 'vidro'); });
        } };
      }
      if (h.kind === 'copo_disp') {
        if (!S.reps[h.num].copoHasSusp) return { label: 'O copo está vazio' };
        const o = outro(h, t, 'o picnômetro'); if (o) return o;
        if (S.funilOn !== t.id) return { label: 'Falta o funil', msg: 'Encaixe o funil no picnômetro antes de despejar.' };
        return { label: 'Passar ao picnômetro', go: function () {
          if (!r.copoDispersed) addIssue('A amostra P-' + t.num + ' foi para o picnômetro sem os 15 min no dispersor.');
          snd('agua', 'jato');
          an.pourTo(h, topOf(t.id, 9.5), {
            lot: SOIL.id, dur: 1.05,
            onProgress: function (p) { h.ref.setLevel(Math.max(0, (1 - p) * 0.72), r.copoDispersed ? 'dispersed' : true); t.ref.setY(p * Y.meio, true); },
            mid: function () { r.copoHasSusp = false; r.noPic = true; r.nivel = Y.meio; },
            done: function () {
              syncVisuals(); S.funilOn = null;
              glide(IT.funil, IT.funil.home0.slice(0, 3), [0, 0, 0], 0.30, function () { snd('put', 'vidro'); });
              regrab(h);
            }
          });
        } };
      }
      if (h.kind === 'pisseta') {
        if (!r.noPic) return { label: 'Falta a amostra', msg: 'Passe a amostra dispersa ao picnômetro antes.' };
        if (r.agua3) return { label: 'Use o conta-gotas', msg: 'Falta só 1 cm até o traço: use o conta-gotas.' };
        const segunda = r.agua2;
        if (segunda && !r.vac2) return { label: 'Falta o 2º vácuo', msg: 'Aplique o 2º vácuo antes de pôr mais água.' };
        return { label: segunda ? 'Pôr água até perto do traço' : 'Pôr água até abaixo do gargalo', go: function () {
          if (!r.vac1) addIssue('O P-' + t.num + ' recebeu água sem o 1º vácuo; pode ter ficado ar preso no solo.');
          const y0 = r.nivel, y1 = segunda ? Y.perto : Y.gargalo;
          snd('agua', 'jato');
          an.squirt(h, topOf(t.id, 0.5), {
            dur: 1.25, onProgress: function (k) { t.ref.setY(an.lerp(y0, y1, an.sm(k)), true); },
            mid: function () { r.nivel = y1; if (segunda) { r.agua3 = true; r.rep = 0; } else r.agua2 = true; },
            done: function () { syncVisuals(); regrab(h); }
          });
        } };
      }
      if (h.kind === 'contagotas') {
        if (r.menisco) return { label: 'O menisco já está no traço' };
        if (!r.agua3) return { label: 'Falta água', msg: 'Ponha água com a pisseta até 1 cm abaixo do traço antes.' };
        return { label: 'Acertar o menisco', go: function () { openDrop(h, t); } };
      }
      if (h.kind === 'termometro') {
        if (!r.menisco) return { label: 'Acerte o menisco antes', msg: 'Acerte o menisco e pese o picnômetro antes de medir a temperatura.' };
        if (r.M2 == null) return { label: 'Pese antes', msg: 'Pese o picnômetro (M2) antes de medir a temperatura.' };
        if (r.T != null) return { label: 'Temperatura já medida' };
        return { label: 'Medir a temperatura', go: function () {
          // entra devagar pelo gargalo, a coluna sobe até estabilizar e a leitura acompanha
          const p0 = posOf(h), q0 = h.g.quaternion.clone(), p = posOf(t), top = [p[0], p[1], p[2] + 28.5], fundo = p[2] + 9;
          const col = h.g.getObjectByName('coluna'), T1 = simular(r).T, T0 = T1 - 3.4;
          const ler = function (v) {
            if (col) { const k = 0.55 + 0.45 * (v - T0) / (T1 - T0); col.scale.y = k; col.position.y = 2.2 + 4.4 * k; }
            gauge({ t: fmtNum(v, 1) + ' °C', label: 'Temperatura do P-' + t.num });
          };
          if (cb && cb.onFocus) cb.onFocus({ eye: [p[0] + 6, p[1] + 44, p[2] + 30], at: [p[0], p[1], p[2] + 23], label: 'Medindo a temperatura' });
          an.seq([
            [0.55, function (u) { an.carry(h, p0, q0, top, 0, 0, an.sm(u), 3); }],
            [0.9, function (u) { setPos(h, p[0], p[1], an.lerp(top[2], fundo, an.sm(u))); }],
            [2.2, function (u) { ler(T0 + (T1 - T0) * (1 - Math.exp(-u * 5)) / (1 - Math.exp(-5))); }],
            [0.6, function () { ler(T1); }],
            [0.6, function (u) { gauge(null); setPos(h, p[0], p[1], an.lerp(fundo, top[2], an.sm(u))); }]
          ], function () {
            if (cb && cb.onFocus) cb.onFocus(null);
            const cal = PIC_CALIB[t.num];
            r.T = simular(r).T; r.rhoW = getRhoAgua(r.T); r.M1 = getM1Calibrado(r.T, cal.massaVazio, cal.vol20);
            snd('beep');
            note('P-' + t.num + ' a ' + fmtNum(r.T, 1) + ' °C; pela curva de calibração, M1 = ' + fmtNum(r.M1, 2) + ' g.');
            tryFinish(r); regrab(h);
          });
        } };
      }
      return null;
    }

    // ================================================= conta-gotas: a pessoa segura o clique e solta no traço
    // Abaixo do traço, segurar pinga; se passar, segurar de novo retira o excesso.
    function openDrop(h, t) {
      const r = S.reps[t.num], p0 = posOf(h), q0 = h.g.quaternion.clone(), p = posOf(t);
      if (r.rep < REPOUSO) addIssue('O menisco do P-' + t.num + ' foi acertado sem esperar a temperatura igualar à do ambiente.');
      const over = [p[0] + 0.95, p[1], p[2] + 34.6];
      if (cb && cb.onDrop) cb.onDrop(Object.assign({ label: 'Segure o clique para pingar' }, sc.animHelpers.meniscusFocusFor(t)));
      drop = { h: h, t: t, r: r, on: false, dir: 1, acc: 0, fall: 1, ready: false };
      an.anim(0.5, function (u) {
        const e = an.sm(u);
        setPos(h, an.lerp(p0[0], over[0], e), an.lerp(p0[1], over[1], e), an.lerp(p0[2], over[2], e) + Math.sin(Math.PI * e) * 3);
        h.g.quaternion.copy(q0).slerp(QV, e);
      }, function () { if (drop) { drop.ready = true; hud.toast('Segure o clique para pingar e solte quando a base do menisco tocar o traço.', 'info'); } });
    }
    const QV = new sc.T.Quaternion().setFromAxisAngle(new sc.T.Vector3(0, 0, 1), Math.PI / 2);
    const COR_TRACO = '#2f7bff';
    function gauge(g) { if (cb && cb.onGauge) cb.onGauge(g); }
    function dropActive() { return !!drop; }
    function dropHold(on) {
      if (!drop || !drop.ready) return;
      const d = drop;
      if (on) { d.on = true; d.acc = T_GOTA * 0.6; d.dir = d.r.nivel > Y.traco + TOL ? -1 : 1; return; }
      if (!d.on) return;
      d.on = false;
      const dy = d.r.nivel - Y.traco;
      if (Math.abs(dy) <= TOL) {
        d.r.nivel = Y.traco; d.r.menisco = true;
        d.t.ref.setY(Y.traco, true);
        closeDrop();
        hud.toast('Menisco no traço. O gargalo e a parte de fora foram enxutos com papel.', 'ok');
        cad();
      } else if (dy > 0) hud.toast('Passou do traço. Segure o clique para retirar o excesso.');
      else hud.toast('Ainda abaixo do traço. Segure o clique para pingar mais.', 'info');
    }
    function closeDrop() {
      if (!drop) return;
      const h = drop.h, ring = drop.t.ref.parts.markRing; drop = null;
      ring.material.color.set(COR_TRACO); gauge(null);
      h.ref.parts.bulbo.scale.set(1, 1, 1);
      sc.drops.forEach(function (q) { q.visible = false; });
      if (cb && cb.onDrop) cb.onDrop(null);
      regrab(h);
    }
    function tickDrop(dt) {
      const d = drop;
      if (!d || !d.ready) return;
      const dr = sc.drops[0], p = posOf(d.t);
      if (d.on) {
        d.acc += dt;
        while (d.acc >= T_GOTA) {
          d.acc -= T_GOTA;
          d.r.nivel = Math.max(Y.perto, Math.min(22, d.r.nivel + d.dir * GOTA));
          if (d.dir > 0) { d.fall = 0; snd('gota'); }
        }
        d.t.ref.setY(d.r.nivel, true);
      }
      const dy = d.r.nivel - Y.traco;
      gauge({ dy: dy, tol: TOL });
      d.t.ref.parts.markRing.material.color.set(Math.abs(dy) <= TOL ? '#22c55e' : COR_TRACO);
      d.fall = Math.min(1, d.fall + dt / 0.13);
      dr.visible = d.fall < 1;
      dr.scale.setScalar(0.6);
      dr.position.set(p[0], an.lerp(p[2] + 27.2, p[2] + d.r.nivel, d.fall * d.fall), p[1]);
      const k = d.on ? 0.10 * Math.abs(Math.sin(d.acc / T_GOTA * Math.PI)) : 0;
      d.h.ref.parts.bulbo.scale.set(1 - k, 1, 1 - k);
    }

    // ================================================= tempo
    function advance(dh) {
      if (!(dh > 0)) return;
      S.h += dh;
      REPS.forEach(function (n) {
        const r = S.reps[n];
        if (r.beqHasWater) {
          const a = r.beqImmH; r.beqImmH += dh;
          if (a < 12 && r.beqImmH >= 12) hud.toast('Béquer ' + n + ': 12 h em água completas.', 'ok');
        }
        if (r.agua3 && !r.menisco) {
          const a = r.rep; r.rep += dh;
          if (a < REPOUSO && r.rep >= REPOUSO) hud.toast('P-' + n + ' na temperatura ambiente.', 'ok');
        }
      });
    }
    function tickReal(dt) {
      if (balSettle) {
        balSettle.t += dt;
        const u = Math.min(1, balSettle.t / balSettle.dur);
        if (u >= 1) { const it = balSettle.item; balSettle = null; onBalSettled(it); }
        else { balSettle.disp = Math.max(0, balSettle.target * (1 - 0.14 * Math.exp(-u * 4.5) * Math.cos(u * 16))); readouts(); }
      }
      REPS.forEach(function (d) {
        const da = dispAnims[d];
        if (!da) return;
        da.t += dt;
        const fim = da.t >= da.dur;
        sc.animHelpers.tickDispersor(d, dt, !fim);
        if (!fim) return;
        dispAnims[d] = null;
        if (!dispAnims[1] && !dispAnims[2]) snd('stopRub');
        S.reps[da.rep].copoDispersed = true;
        advance(0.25); syncVisuals(); snd('beep');
        hud.toast('Copo ' + da.rep + ' disperso.', 'ok');
      });
      if (vacAnim) {
        vacAnim.t += dt;
        const u = Math.min(1, vacAnim.t / vacAnim.dur), k = Math.max(0.18, 1 - u * 0.72);
        const f = function (n) { return vacAnim.use.indexOf(n) >= 0 ? k : 0; }, top = function (n) { return S.reps[n].nivel - 0.3; };
        sc.animHelpers.tickVacuum(dt, true, 88, f(1), f(2), top(1), top(2));
        if (u >= 1) {
          const v = vacAnim; vacAnim = null;
          v.use.forEach(function (n) { S.reps[n][v.cycle === 1 ? 'vac1' : 'vac2'] = true; });
          advance(0.25);
          snd('stopBombaVacuo'); snd('beep');
          sc.animHelpers.setVacuumHoses(false);
          hud.toast((v.cycle === 1 ? '1º' : '2º') + ' vácuo concluído.', 'ok');
          cad();
        }
      } else sc.animHelpers.tickVacuum(dt, false);
      tickDrop(dt);
    }

    // ================================================= o próximo passo: a mesma conta serve à dica e à seta-guia.
    // Cada etapa é feita nas duas amostras antes de passar à seguinte. Devolve [dica, peça a pegar, onde usar].
    function next(held) {
      if (S.done) return ['Ensaio concluído. Esc abre o menu para sair ou refazer.', null, null];
      if (dispAnims[1] || dispAnims[2]) return ['Espere o dispersor terminar os 15 min.', null, null];
      if (vacAnim) return ['Espere o vácuo terminar.', null, null];
      const first = function (f) { return REPS.filter(function (n) { return f(S.reps[n]); })[0]; };
      let n;
      // com uma cápsula na mão, a vez é dela; senão, a da primeira que falta
      const capVez = function (f) { return held && held.kind === 'capsula' && f(S.reps[held.num]) ? held.num : first(f); };
      if ((n = capVez(function (r) { return r.Mc == null && !moved(r); }))) return ['Leve a cápsula C-' + n + ' vazia à balança de precisão.', 'cap' + n, 'bal'];
      const falta = function (r) { return r.Mcs == null && !moved(r); };
      if ((n = first(function (r) { return falta(r) && IT['cap' + r.num].massG < 0.5; }))) {
        const cheia = IT.concha.load;
        return [cheia ? 'Ponha o solo na cápsula C-' + n + '.' : 'Pegue a concha e encha na bacia.', 'concha', cheia ? 'cap' + n : 'solo'];
      }
      if ((n = capVez(falta))) return ['Leve a cápsula C-' + n + ' com solo à balança de precisão.', 'cap' + n, 'bal'];
      if ((n = capVez(function (r) { return !moved(r); }))) return ['Passe o solo da cápsula C-' + n + ' ao béquer ' + n + '.', 'cap' + n, 'beq' + n];
      if ((n = first(function (r) { return r.beqHasSoil && !r.beqHasWater; }))) return ['Cubra o solo do béquer ' + n + ' com água, usando a pisseta.', 'pisseta', 'beq' + n];
      if (first(function (r) { return r.beqHasWater && r.beqImmH < 12; })) return ['Passe o tempo (R) até completar 12 h em água.', null, null];
      if ((n = first(function (r) { return r.beqHasWater; }))) return ['Despeje o béquer ' + n + ' no copo ' + n + '.', 'beq' + n, 'copo' + n];
      if ((n = first(function (r) { return r.copoHasSusp && !r.copoDispersed && !r.copoOnDisp; }))) return ['Encaixe o copo ' + n + ' num dispersor.', 'copo' + n, ST.disp1.slots[0].it ? 'disp2' : 'disp1'];
      if ((n = first(function (r) { return r.copoHasSusp && !r.copoDispersed; }))) return ['Clique no dispersor para ligar.', null, 'disp' + S.reps[n].copoOnDisp];
      if ((n = first(function (r) { return r.copoHasSusp; }))) {
        if (S.funilOn !== 'pic' + n) return ['Encaixe o funil no picnômetro P-' + n + '.', 'funil', 'pic' + n];
        return ['Despeje o copo ' + n + ' no picnômetro P-' + n + '.', 'copo' + n, 'pic' + n];
      }
      if (first(function (r) { return !r.vac1 && !r.agua2; })) return ['Clique na bomba para o 1º vácuo.', null, 'bomba'];
      if ((n = first(function (r) { return !r.agua2; }))) return ['Com a pisseta, ponha água no P-' + n + ' até abaixo do gargalo.', 'pisseta', 'pic' + n];
      if (first(function (r) { return !r.vac2 && !r.menisco; })) return ['Clique na bomba para o ' + (first(function (r) { return !r.vac1; }) ? '1º' : '2º') + ' vácuo.', null, 'bomba'];
      if ((n = first(function (r) { return !r.agua3; }))) return ['Com a pisseta, ponha água no P-' + n + ' até perto do traço.', 'pisseta', 'pic' + n];
      if (first(function (r) { return !r.menisco && r.rep < REPOUSO; })) return ['Passe uns 30 min (R) até a temperatura igualar à do ambiente.', null, null];
      if (drop) return ['Segure o clique para pingar e solte quando a base do menisco tocar o traço.', null, null];
      if ((n = first(function (r) { return !r.menisco; }))) return ['Com o conta-gotas, acerte o menisco do P-' + n + ' no traço.', 'contagotas', 'pic' + n];
      if ((n = first(function (r) { return r.M2 == null; }))) return ['Leve o picnômetro P-' + n + ' à balança de precisão.', 'pic' + n, 'bal'];
      if ((n = first(function (r) { return r.T == null; }))) return ['Meça a temperatura do P-' + n + ' com o termômetro.', 'termometro', 'pic' + n];
      return ['', null, null];
    }
    function hintText(held) { return next(held)[0]; }
    function guideTarget(held) { const q = next(held); return q[1] ? (held === IT[q[1]] ? q[2] : q[1]) : q[2]; }

    function steps() {
      const cnt = function (f) { return REPS.filter(function (n) { return f(S.reps[n]); }).length; };
      const L = [
        ['Pesar as duas cápsulas vazias na balança de precisão', function (r) { return r.Mc != null || moved(r); }],
        ['Encher cada cápsula com a concha e pesar com o solo', function (r) { return r.Mcs != null || moved(r); }],
        ['Passar o solo aos béqueres e deixar 12 h em água', function (r) { return r.beqImmH >= 12 || r.copoHasSusp || r.noPic; }],
        ['Passar aos copos e dispersar por 15 min', function (r) { return r.copoDispersed || r.noPic; }],
        ['Passar aos picnômetros com o funil e aplicar o 1º vácuo', function (r) { return r.vac1; }],
        ['Pôr água até abaixo do gargalo e aplicar o 2º vácuo', function (r) { return r.vac2; }],
        ['Pôr água até perto do traço e deixar em repouso', function (r) { return r.menisco || (r.agua3 && r.rep >= REPOUSO); }],
        ['Acertar o menisco no traço com o conta-gotas', function (r) { return r.menisco; }],
        ['Pesar os picnômetros e medir a temperatura', function (r) { return r.rhoS != null; }]
      ];
      let cur = false;
      return L.map(function (l) {
        const n = cnt(l[1]), q = { t: l[0], n: n, of: 2, done: n === 2, cur: n < 2 && !cur };
        if (q.cur) cur = true;
        return q;
      });
    }
    function infoText(id) {
      const it = IT[id], st = ST[id];
      if (!it) return st ? [st.name, ''] : ['', ''];
      const r = it.num ? S.reps[it.num] : null;
      switch (it.kind) {
        case 'capsula': return [it.name, (r.Mc == null ? 'Ainda não foi pesada vazia.' : 'Vazia: ' + fmtNum(r.Mc, 2) + ' g.') + (r.Mcs != null ? ' Com solo: ' + fmtNum(r.Mcs, 2) + ' g.' : it.massG > 0.5 ? ' Com solo, falta pesar.' : '')];
        case 'bequer': return [it.name, r.beqHasWater ? fmtNum(Math.min(12, r.beqImmH), 1) + ' de 12 h em água.' : r.beqHasSoil ? 'Com solo. Cubra com água.' : 'Vazio.'];
        case 'copo_disp': return [it.name, r.copoHasSusp ? (r.copoDispersed ? 'Amostra dispersa.' : 'Com a amostra. Leve ao dispersor.') : 'Vazio.'];
        case 'picnometro': return [it.name, r.menisco ? 'Menisco no traço.' : r.agua3 ? 'Água 1 cm abaixo do traço.' : r.agua2 ? 'Água abaixo do gargalo.' : r.noPic ? 'Com a amostra, pela metade.' : 'Vazio.'];
        case 'concha': return [it.name, it.load ? 'Com solo.' : 'Vazia. Encha na bacia.'];
        case 'pisseta': return [it.name, 'Água destilada para os béqueres e os picnômetros.'];
        case 'funil': return [it.name, 'Encaixe na boca do picnômetro.'];
        case 'contagotas': return [it.name, 'Leve ao picnômetro para acertar o menisco.'];
        case 'termometro': return [it.name, 'Mede a temperatura dentro do picnômetro.'];
      }
      return [it.name, ''];
    }
    function clockInfo() {
      const rows = [];
      REPS.forEach(function (n) {
        const r = S.reps[n];
        if (r.beqHasWater) rows.push(['Béquer ' + n, fmtNum(Math.min(12, r.beqImmH), 1) + ' de 12 h', r.beqImmH >= 12 ? 'est-ok' : '']);
        if (r.agua3 && !r.menisco) rows.push(['Repouso P-' + n, Math.round(Math.min(REPOUSO, r.rep) * 60) + ' de 30 min', r.rep >= REPOUSO ? 'est-ok' : '']);
      });
      return { h: S.h, rows: rows };
    }
    function timeSugs() {
      const out = [], imm = [], rep = [];
      REPS.forEach(function (n) { const r = S.reps[n]; if (r.beqHasWater && r.beqImmH < 12) imm.push(12 - r.beqImmH); if (r.agua3 && !r.menisco && r.rep < REPOUSO) rep.push(REPOUSO - r.rep); });
      if (imm.length) out.push(['Até 12 h em água', Math.max.apply(null, imm) + 0.01]);
      if (rep.length) out.push(['Até a temperatura igualar', Math.max.apply(null, rep) + 0.01]);
      return out;
    }

    reset();
    return {
      reset: reset, getState: function () { return S; }, resolve: resolve, tap: tap, onPick: onPick, onDrop: unseat, returnHome: returnHome,
      advance: advance, tickReal: tickReal, readouts: readouts, lastReadouts: function () { return lastR; },
      dropActive: dropActive, dropHold: dropHold, closeDrop: closeDrop,
      steps: steps, hintText: hintText, guideTarget: guideTarget, infoText: infoText, issues: function () { return S.issues.slice(); },
      clockInfo: clockInfo, timeSugs: timeSugs, validarEnsaio: validarEnsaio, getRhoAgua: getRhoAgua, getM1Calibrado: getM1Calibrado,
      PIC_CALIB: PIC_CALIB, WH: WH, Y: Y, setRandom: function (fn) { rnd = fn; }
    };
  }

  root.EduSolosPicMath = {
    TABELA_RHO_W: TABELA_RHO_W,
    ALPHA_BOROSSILICATO: ALPHA_BOROSSILICATO,
    getRhoAgua: getRhoAgua,
    getM1Calibrado: getM1Calibrado,
    gerarRepeticao: gerarRepeticao,
    validarEnsaio: validarEnsaio,
    fmtNum: fmtNum
  };
  root.EduSolosPicRules = createPicRules;
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = { EduSolosPicMath: root.EduSolosPicMath, EduSolosPicRules: createPicRules };
  }
})(this);
