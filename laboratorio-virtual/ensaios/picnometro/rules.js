// Regras físicas e normativas do Ensaio 4 — Massa específica dos sólidos < 2,0 mm (ABNT NBR 17212:2025).
// Paridade completa com os Ensaios 1–3: tara das 2 cápsulas vazias (Mc), 2 béqueres (12 h),
// 2 dispersores + 2 copos (15 min), ciclos de vácuo 88 kPa com som e bolhas, nível de água gradual,
// card de estabilidade da balança (· … / · ESTÁVEL) e repetibilidade <= 0,02 g/cm³.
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
    const IT = sc.IT, ST = sc.ST;
    const SOIL = sc.SOIL || { id: 'solo', n: 'Areia siltosa', c: '#8c5e3a', gs: 2.66 };
    const RHO_ALVO = SOIL.gs || 2.66;
    const TIPO_SOLO = /argil|silte|fino/i.test(SOIL.n || '') && !/areia/i.test(SOIL.n || '') ? 'argiloso' : 'arenoso';
    const TEMP_AMB = 22.0;

    const PIC_CALIB = {
      1: { num: 1, nome: 'P-1', massaVazio: 172.45, vol20: 500.04 },
      2: { num: 2, nome: 'P-2', massaVazio: 174.18, vol20: 499.96 }
    };

    let rnd = Math.random;
    let balSettle = null;
    const dispAnims = { 1: null, 2: null };
    let vacAnim = null;
    const lastR = { bal: '0,00 g' };

    function mkRep(num) {
      return {
        num: num,
        Mc: null, Mcs: null, Ms: null,
        beqHasSoil: false, beqHasWater: false, beqImmH: 0,
        copoHasSusp: false, copoDispersed: false, copoOnDisp: null,
        noPic: false, vac1: false, agua2: false, vac2: false,
        menisco: false, limpo: false,
        M2: null, T: null, M1: null, rhoW: null, rhoS: null,
        _sim: null
      };
    }

    const S = {
      h: 0,
      balItem: null,
      funilOn: null,
      reps: { 1: mkRep(1), 2: mkRep(2) },
      issues: [],
      logs: [],
      done: false
    };

    const posOf = sc.posOf, setPos = sc.setPos;
    const glide = an.glide, arcGlide = an.arcGlide;

    function snd(k, a) { if (cb && cb.sound) cb.sound(k, a); }
    function addIssue(msg) { if (S.issues.indexOf(msg) < 0) S.issues.push(msg); }
    function note(msg) {
      S.logs.push(msg);
      hud.toast('Anotado no caderno: ' + msg, 'ok');
      if (cb && cb.onCad) cb.onCad();
    }

    function topOf(id, dz) {
      const it = IT[id];
      if (it) { const p = posOf(it); return [p[0], p[1], p[2] + (it.lip || 4) + (dz || 0)]; }
      const s = ST[id];
      if (s && s.anchor) return [s.anchor[0], s.anchor[1], s.anchor[2] + (dz || 0)];
      return [0, 0, sc.Z + 10];
    }

    function computePicMass(pic) {
      const r = S.reps[pic.num];
      const cal = PIC_CALIB[pic.num];
      if (!r.noPic) return cal.massaVazio;
      if (!r.menisco) return Number((cal.massaVazio + (r.agua2 ? 430 : 255) + (r.Ms || 55)).toFixed(2));
      if (!r._sim) {
        const vacFactor = (r.vac1 ? 0.5 : 0) + (r.vac2 ? 0.5 : 0);
        r._sim = gerarRepeticao(RHO_ALVO, TIPO_SOLO, TEMP_AMB, vacFactor >= 1, {
          Ms: r.Ms || (TIPO_SOLO === 'arenoso' ? 60 : 50),
          massaVazio: cal.massaVazio,
          vol20: cal.vol20,
          vacFactor: vacFactor,
          rnd: rnd
        });
      }
      return r._sim.M2;
    }

    function itemMass(it) {
      if (!it) return 0;
      if (it.kind === 'capsula') return Number(((it.tare || 0) + (it.massG || 0)).toFixed(2));
      if (it.kind === 'picnometro') return computePicMass(it);
      return 0;
    }

    function paintBalDisplay(g, settling, hasItem) {
      const lcdTxt = fmtNum(g, 2) + ' g';
      lastR.bal = settling
        ? (lcdTxt + ' · …')
        : (lcdTxt + (hasItem ? ' · ESTÁVEL' : ''));
      if (sc.balTex) {
        if (sc.balTex.userData && sc.balTex.userData.paint) {
          sc.balTex.userData.paint(lcdTxt, !settling);
        } else if (sc.redraw) {
          sc.redraw(sc.balTex, lcdTxt);
        }
      }
      if (cb && cb.onReadouts) cb.onReadouts(lastR);
    }

    function readouts() {
      const it = S.balItem ? IT[S.balItem] : null;
      if (balSettle && balSettle.item === it) {
        paintBalDisplay(balSettle.disp, true, true);
        return lastR;
      }
      paintBalDisplay(it ? itemMass(it) : 0, false, !!it);
      return lastR;
    }

    function syncVisuals() {
      ['cap1', 'cap2', 'concha'].forEach(function (id) {
        if (IT[id] && IT[id].show) IT[id].show();
      });
      [1, 2].forEach(function (n) {
        const r = S.reps[n];
        const beq = IT['beq' + n];
        if (beq && beq.ref && beq.ref.setState) {
          beq.ref.setState(!!r.beqHasSoil, r.beqHasWater ? 0.68 : 0, !!(r.beqHasSoil && r.beqHasWater));
        }
        const copo = IT['copo' + n];
        if (copo && copo.ref && copo.ref.setLevel) {
          copo.ref.setLevel(r.copoHasSusp ? 0.72 : 0, r.copoDispersed ? 'dispersed' : true);
        }
        const pic = IT['pic' + n];
        if (pic && pic.ref) {
          const lv = r.menisco ? 1.0 : (r.agua2 ? 0.82 : (r.noPic ? 0.48 : 0));
          const hasDrops = r.menisco && !r.limpo;
          if (pic.ref.setLevel) pic.ref.setLevel(lv, !!r.noPic);
          if (pic.ref.parts) {
            if (pic.ref.parts.solo) pic.ref.parts.solo.visible = !!r.noPic;
            if (pic.ref.parts.gotasExt) pic.ref.parts.gotasExt.visible = !!hasDrops;
          }
        }
      });
    }

    function reset() {
      S.h = 0; S.balItem = null; S.funilOn = null;
      S.reps = { 1: mkRep(1), 2: mkRep(2) };
      S.issues = []; S.logs = []; S.done = false;
      balSettle = null; dispAnims[1] = null; dispAnims[2] = null; vacAnim = null;
      if (ST.bal && ST.bal.slots[0]) ST.bal.slots[0].it = null;
      if (ST.disp1 && ST.disp1.slots[0]) ST.disp1.slots[0].it = null;
      if (ST.disp2 && ST.disp2.slots[0]) ST.disp2.slots[0].it = null;
      if (IT.cap1) IT.cap1.massG = 0;
      if (IT.cap2) IT.cap2.massG = 0;
      if (IT.concha) IT.concha.load = false;
      snd('stopBombaVacuo');
      snd('stopRub');
      sc.animHelpers.setVacuumHoses(false, false, false);
      sc.animHelpers.tickDispersor(1, 0.016, false);
      sc.animHelpers.tickDispersor(2, 0.016, false);
      sc.animHelpers.tickVacuum(0.5, false, 0, 0, 0);
      syncVisuals();
      readouts();
    }

    function onPick(it) {
      if (!it) return null;
      if (it.kind === 'copo_disp') {
        const dNum = S.reps[it.num].copoOnDisp;
        if (dNum && dispAnims[dNum]) return 'Aguarde o dispersor ' + dNum + ' terminar o ciclo de 15 min.';
      }
      if (it.kind === 'picnometro' && vacAnim) return 'Aguarde o ciclo de vácuo (88 kPa) terminar.';
      unseat(it);
      return null;
    }

    function onDrop(it) { unseat(it); }

    function unseat(it) {
      if (!it) return;
      if (S.balItem === it.id) {
        S.balItem = null;
        if (ST.bal && ST.bal.slots[0]) ST.bal.slots[0].it = null;
        balSettle = null;
        readouts();
      }
      if (it.kind === 'copo_disp') {
        const r = S.reps[it.num];
        if (r && r.copoOnDisp) {
          const stD = ST['disp' + r.copoOnDisp];
          if (stD && stD.slots[0] && stD.slots[0].it === it) stD.slots[0].it = null;
          r.copoOnDisp = null;
        }
      }
      if (it.id === 'funil' && S.funilOn) S.funilOn = null;
    }

    function returnHome(it, o, onDone) {
      unseat(it);
      const hp = (o && o.freeSpotNear) ? o.freeSpotNear(it.home0, it) : it.home0;
      const rr = it.restRot || [0, 0, 0];
      glide(it, [hp[0], hp[1], hp[2]], rr, 0.30, onDone);
    }

    function startBalSettle(it) {
      const target = itemMass(it);
      balSettle = { item: it, t: 0, dur: 0.85, target: target, disp: target * 0.90 };
      readouts();
    }

    function onBalSettled(it) {
      if (!it) return;
      snd('balancaEstavel');
      readouts();
      if (it.kind === 'capsula') {
        const r = S.reps[it.num];
        const gross = itemMass(it);
        const mSolo = Number((it.massG || 0).toFixed(2));
        if (mSolo < 0.5) {
          if (r.Mc == null) {
            r.Mc = gross;
            note('cápsula ' + it.num + ' vazia (tara), ' + fmtNum(gross, 2) + ' g.');
          } else {
            hud.toast('Cápsula ' + it.num + ' vazia: ' + fmtNum(gross, 2) + ' g. Encha com solo (< 2,0 mm) usando a concha.', 'info');
          }
          return;
        }
        if (r.Mc == null) {
          addIssue('A cápsula ' + it.num + ' foi pesada com solo sem a tara da cápsula vazia antes.');
          r.Mc = it.tare;
        }
        r.Mcs = gross;
        r.Ms = Number((gross - r.Mc).toFixed(2));
        note('cápsula ' + it.num + ' com solo seco, ' + fmtNum(gross, 2) + ' g (Ms = ' + fmtNum(r.Ms, 2) + ' g).');
        return;
      }
      if (it.kind === 'picnometro') {
        const r = S.reps[it.num];
        if (!r.menisco) {
          hud.toast('Picnômetro P-' + it.num + ': ' + fmtNum(itemMass(it), 2) + ' g (ajuste o menisco antes de registrar M2).', 'info');
          return;
        }
        if (!r.limpo) addIssue('Picnômetro P-' + it.num + ' pesado sem secar as gotas externas com papel absorvente.');
        r.M2 = computePicMass(it);
        note('picnômetro P-' + it.num + ' (M2), ' + fmtNum(r.M2, 2) + ' g.');
        tryFinishRep(r);
      }
    }

    function tryFinishRep(r) {
      if (r.Ms != null && r.M2 != null && r.T != null && r.rhoS == null) {
        const cal = PIC_CALIB[r.num];
        r.rhoW = getRhoAgua(r.T);
        r.M1 = getM1Calibrado(r.T, cal.massaVazio, cal.vol20);
        const denom = r.M1 - r.M2 + r.Ms;
        r.rhoS = denom > 0.01 ? Number(((r.Ms / denom) * r.rhoW).toFixed(3)) : 0;
        snd('beep');
        note('P-' + r.num + ' concluído: ρs = ' + fmtNum(r.rhoS, 3) + ' g/cm³ (T = ' + fmtNum(r.T, 1) + ' °C).');
        if (S.reps[1].rhoS != null && S.reps[2].rhoS != null && !S.done) {
          S.done = true;
          const val = validarEnsaio(S.reps[1], S.reps[2]);
          if (!val.satisfatorio) {
            addIssue('Diferença entre determinações |ρs1 − ρs2| = ' + fmtNum(val.diferenca, 3) + ' g/cm³ (> 0,02 g/cm³ — repetir ensaio conforme NBR 17212:2025).');
          }
          if (cb && cb.onCad) cb.onCad();
          if (cb && cb.onDone) cb.onDone();
        }
      }
    }

    // ---- Interações de clique direto (mão vazia)
    function tap(tg) {
      if (tg === 'disp1' || tg === 'disp2') {
        const dNum = tg === 'disp1' ? 1 : 2;
        if (dispAnims[dNum]) { hud.toast('Dispersor ' + dNum + ' em operação (≥ 9 000 r/min)…', 'info'); return true; }
        const stD = ST[tg];
        const cup = stD && stD.slots[0] ? stD.slots[0].it : null;
        if (!cup) { hud.toast('Encaixe um copo de dispersão com suspensão na base do dispersor ' + dNum + ' primeiro.', 'info'); return true; }
        const r = S.reps[cup.num];
        if (!r.copoHasSusp) { hud.toast('O copo ' + cup.num + ' está vazio. Despeje o béquer imerso primeiro.', 'info'); return true; }
        if (r.copoDispersed) { hud.toast('A suspensão do copo ' + cup.num + ' já está dispersa. Transfira com o funil para o picnômetro.', 'info'); return true; }
        dispAnims[dNum] = { t: 0, dur: 2.6, repNum: cup.num };
        snd('rub', 'forte');
        hud.toast('Dispersor ' + dNum + ' ligado a 10 000 r/min (ciclo de 15 min)…', 'ok');
        return true;
      }

      if (tg === 'bomba') {
        if (vacAnim) { hud.toast('Bomba de vácuo operando em 88 kPa (66 cm Hg)…', 'info'); return true; }
        const r1 = S.reps[1], r2 = S.reps[2];
        const anyIn = r1.noPic || r2.noPic;
        if (!anyIn) { hud.toast('Transfira a suspensão dispersa para os picnômetros antes de aplicar vácuo.', 'info'); return true; }
        const need1 = (r1.noPic && !r1.vac1) || (r2.noPic && !r2.vac1);
        const need2 = (r1.agua2 && !r1.vac2) || (r2.agua2 && !r2.vac2);
        if (!need1 && !need2) {
          if ((r1.vac1 && !r1.agua2) || (r2.vac1 && !r2.agua2)) {
            hud.toast('Complete água com a pisseta até 1 cm abaixo da base do gargalo antes do 2º ciclo de vácuo.', 'info');
          } else {
            hud.toast('Os dois ciclos de vácuo (88 kPa · 15 min) já foram concluídos. Ajuste o menisco com o conta-gotas.', 'info');
          }
          return true;
        }
        const cycle = need1 ? 1 : 2;
        const use1 = cycle === 1 ? (r1.noPic && !r1.vac1) : (r1.agua2 && !r1.vac2);
        const use2 = cycle === 1 ? (r2.noPic && !r2.vac1) : (r2.agua2 && !r2.vac2);
        vacAnim = { t: 0, dur: 4.2, cycle: cycle, use1: use1, use2: use2 };
        sc.animHelpers.setVacuumHoses(true, use1, use2);
        snd('bombaVacuo', true);
        hud.toast(cycle === 1
          ? '1º ciclo de vácuo (88 kPa / 66 cm Hg · 15 min) — observando bolhas subindo…'
          : '2º ciclo de vácuo (88 kPa · 15 min) — desaerando a suspensão completa…', 'ok');
        return true;
      }

      if (tg === 'solo') {
        hud.toast('Amostra seca ao ar passante na peneira 2,0 mm. Use a concha para encher as cápsulas.', 'info');
        return true;
      }
      if (tg === 'bal') {
        hud.toast('Balança de precisão (0,01 g). Leitura atual: ' + lastR.bal, 'info');
        return true;
      }
      return false;
    }

    // ---- Interações com item na mão (resolve(held, tg))
    function resolve(h, tg) {
      if (!h || !tg) return null;
      const t = IT[tg], s = ST[tg];

      // 1. Balança (0,01 g): recebe cápsulas (tara ou Ms) ou picnômetros P-1 / P-2
      if (tg === 'bal' && s && s.accepts && s.accepts.indexOf(h.kind) >= 0) {
        if (S.balItem && S.balItem !== h.id) return { label: 'Balança ocupada', msg: 'Retire o item da balança primeiro.' };
        return {
          label: 'Pesar ' + h.name.toLowerCase() + ' na balança',
          go: function () {
            unseat(h);
            S.balItem = h.id;
            if (ST.bal && ST.bal.slots[0]) ST.bal.slots[0].it = h;
            const p = s.pan;
            arcGlide(h, [p[0], p[1], p[2]], [0, 0, 0], 0.34, function () {
              snd('put', h.snd || h.kind);
              startBalSettle(h);
            });
          }
        };
      }

      // 2. Dispersor 1 ou 2: recebe qualquer copo de dispersão
      if ((tg === 'disp1' || tg === 'disp2') && h.kind === 'copo_disp') {
        const dNum = tg === 'disp1' ? 1 : 2;
        if (s.slots[0] && s.slots[0].it) return { label: 'Dispersor ' + dNum + ' ocupado' };
        return {
          label: 'Encaixar ' + h.name.toLowerCase() + ' no dispersor ' + dNum,
          go: function () {
            unseat(h);
            s.slots[0].it = h;
            S.reps[h.num].copoOnDisp = dNum;
            const slot = s.slots[0].p;
            arcGlide(h, [slot[0], slot[1], slot[2]], [0, 0, 0], 0.34, function () {
              snd('put', 'rec');
              hud.toast('Copo ' + h.num + ' encaixado no dispersor ' + dNum + '. Clique no dispersor para ligar (15 min).', 'info');
            });
          }
        };
      }

      // 3. Concha -> coletar solo (< 2,0 mm) na bacia ou despejar em cap1 / cap2
      if (h.kind === 'concha') {
        if (tg === 'solo') {
          if (h.load) {
            return {
              label: 'Devolver solo à bacia',
              go: function () {
                an.pourTo(h, topOf('solo', -1), {
                  lot: SOIL.id, dur: 0.55,
                  mid: function () { h.load = false; h.show(); },
                  done: function () { if (cb && cb.onRegrab) cb.onRegrab(h); }
                });
              }
            };
          }
          return {
            label: 'Encher concha com solo (< 2,0 mm)',
            go: function () {
              if (an.camZoom) an.camZoom(0.75, 49);
              an.scoopFrom(h, topOf('solo', -1), {
                lot: SOIL.id,
                mid: function () { h.load = true; h.show(); },
                done: function () {
                  hud.toast('Concha cheia. Despeje na cápsula 1 ou 2 (pese a cápsula vazia antes para a tara).', 'info');
                  if (cb && cb.onRegrab) cb.onRegrab(h);
                }
              });
            }
          };
        }
        if (t && t.kind === 'capsula') {
          if (!h.load) return { label: 'Concha vazia', msg: 'Encha a concha na bacia de solo (< 2,0 mm) primeiro.' };
          if ((t.massG || 0) > 1) return { label: 'Cápsula ' + t.num + ' já cheia' };
          return {
            label: 'Despejar solo na ' + t.name.toLowerCase(),
            go: function () {
              const alvo = TIPO_SOLO === 'arenoso' ? 60 : 50;
              const targetMass = Number((alvo + (rnd() * 1.8 - 0.9)).toFixed(2));
              if (an.camZoom) an.camZoom(1.1, 48);
              an.pourTo(h, topOf(t.id, 0.5), {
                lot: SOIL.id, dur: 0.65,
                onProgress: function (p) { t.massG = targetMass * p; t.show(); },
                mid: function () { t.massG = targetMass; h.load = false; h.show(); t.show(); },
                done: function () {
                  if (S.balItem === t.id) startBalSettle(t);
                  else hud.toast('Solo na cápsula ' + t.num + ' (~' + fmtNum(t.massG, 1) + ' g). Leve à balança (0,01 g) para registrar Ms.', 'ok');
                  if (cb && cb.onRegrab) cb.onRegrab(h);
                }
              });
            }
          };
        }
        return null;
      }

      // 4. Cápsula (cap1 / cap2) -> transferir solo pesado para o béquer correspondente (beq1 / beq2)
      if (h.kind === 'capsula' && t && t.kind === 'bequer') {
        const r = S.reps[t.num];
        if ((h.massG || 0) < 5) return { label: 'Cápsula vazia', msg: 'Encha a cápsula com solo e pese Ms na balança primeiro.' };
        if (r.beqHasSoil) return { label: 'Béquer ' + t.num + ' já tem solo' };
        return {
          label: 'Transferir solo para o béquer ' + t.num,
          go: function () {
            const capRep = S.reps[h.num];
            const msVal = capRep.Ms != null ? capRep.Ms : Number(h.massG.toFixed(2));
            if (capRep.Ms == null) {
              addIssue('O solo da cápsula ' + h.num + ' foi transferido ao béquer sem pesar Ms na balança.');
              r.Ms = msVal;
            } else if (t.num !== h.num && r.Ms == null) {
              r.Ms = msVal; r.Mc = capRep.Mc; r.Mcs = capRep.Mcs;
            }
            if (an.camZoom) an.camZoom(1.1, 48);
            an.pourTo(h, topOf(t.id, 0.5), {
              lot: SOIL.id, dur: 0.65,
              mid: function () {
                h.massG = 0; h.show();
                r.beqHasSoil = true; r.beqImmH = 0;
                syncVisuals();
              },
              done: function () {
                hud.toast('Solo no béquer ' + t.num + '. Cubra com água destilada usando a pisseta (imersão 12 h).', 'ok');
                if (cb && cb.onRegrab) cb.onRegrab(h);
                if (cb && cb.onCad) cb.onCad();
              }
            });
          }
        };
      }

      // 5. Pisseta -> adicionar água destilada gradualmente no béquer (imersão) ou completar picnômetro
      if (h.kind === 'pisseta') {
        if (t && t.kind === 'bequer') {
          const r = S.reps[t.num];
          if (!r.beqHasSoil) return { label: 'Coloque o solo primeiro', msg: 'Transfira o solo pesado (Ms) da cápsula para o béquer ' + t.num + ' antes da água.' };
          if (r.beqHasWater) return { label: 'Béquer ' + t.num + ' já tem água' };
          return {
            label: 'Cobrir solo com água no béquer ' + t.num,
            go: function () {
              snd('agua', 'jato');
              an.squirt(h, topOf(t.id, -1), {
                dur: 1.15, color: '#bce4ff', zoomFov: 48,
                onProgress: function (k) {
                  if (t.ref && t.ref.setState) t.ref.setState(true, an.sm(k) * 0.68, true);
                },
                mid: function () { r.beqHasWater = true; r.beqImmH = 0; },
                done: function () {
                  syncVisuals();
                  hud.toast('Béquer ' + t.num + ' com água destilada. Avance 12 h no relógio (R) para a imersão.', 'ok');
                  if (cb && cb.onRegrab) cb.onRegrab(h);
                }
              });
            }
          };
        }
        if (t && t.kind === 'picnometro') {
          const r = S.reps[t.num];
          if (!r.noPic) return { label: 'Picnômetro vazio', msg: 'Transfira a suspensão dispersa do copo para o P-' + t.num + ' primeiro.' };
          if (r.agua2) return { label: 'Água já completada' };
          return {
            label: 'Completar água (1 cm abaixo do gargalo)',
            go: function () {
              if (!r.vac1) addIssue('Água completada no P-' + t.num + ' antes do 1º ciclo de vácuo (88 kPa).');
              snd('agua', 'jato');
              an.squirt(h, topOf(t.id, 0.5), {
                dur: 1.25, color: '#bce4ff', zoomFov: 47,
                onProgress: function (k) {
                  if (t.ref && t.ref.setLevel) t.ref.setLevel(an.lerp(0.48, 0.82, an.sm(k)), true);
                },
                mid: function () { r.agua2 = true; },
                done: function () {
                  syncVisuals();
                  hud.toast('P-' + t.num + ' preenchido até 1 cm abaixo do gargalo. Acione o 2º ciclo de vácuo na bomba.', 'ok');
                  if (cb && cb.onRegrab) cb.onRegrab(h);
                  if (cb && cb.onCad) cb.onCad();
                }
              });
            }
          };
        }
        return null;
      }

      // 6. Béquer (beq1 / beq2) -> despejar suspensão imersa gradualmente no copo de dispersão
      if (h.kind === 'bequer' && t && t.kind === 'copo_disp') {
        const rb = S.reps[h.num], rc = S.reps[t.num];
        if (!rb.beqHasSoil || !rb.beqHasWater) return { label: 'Prepare a imersão antes', msg: 'Coloque solo e água destilada no béquer ' + h.num + ' primeiro.' };
        if (rc.copoHasSusp) return { label: 'Copo ' + t.num + ' já carregado' };
        return {
          label: 'Despejar béquer ' + h.num + ' no copo ' + t.num,
          go: function () {
            if (rb.beqImmH < 12) addIssue('Imersão do P-' + h.num + ' inferior a 12 h (' + fmtNum(rb.beqImmH, 1) + ' h) antes da dispersão.');
            snd('agua', 'jato');
            an.pourTo(h, topOf(t.id, 0.5), {
              lot: SOIL.id, dur: 0.95,
              onProgress: function (p) {
                if (h.ref && h.ref.setState) h.ref.setState(p < 0.75, Math.max(0, (1 - p) * 0.68), true);
                if (t.ref && t.ref.setLevel) t.ref.setLevel(p * 0.72, true);
              },
              mid: function () {
                rb.beqHasSoil = false; rb.beqHasWater = false; rb.beqImmH = 0;
                rc.copoHasSusp = true; rc.copoDispersed = false;
              },
              done: function () {
                syncVisuals();
                hud.toast('Suspensão no copo ' + t.num + '. Encaixe-o no dispersor ' + t.num + ' e ligue por 15 min.', 'ok');
                if (cb && cb.onRegrab) cb.onRegrab(h);
              }
            });
          }
        };
      }

      // 7. Funil -> encaixar na boca do picnômetro P-1 ou P-2
      if (h.kind === 'funil' && t && t.kind === 'picnometro') {
        if (S.funilOn === t.id) return { label: 'Funil já encaixado aqui' };
        return {
          label: 'Encaixar funil no P-' + t.num,
          go: function () {
            unseat(h);
            S.funilOn = t.id;
            const tp = posOf(t);
            arcGlide(h, [tp[0], tp[1], tp[2] + 22.8], [0, 0, 0], 0.34, function () {
              snd('put', 'vidro');
              hud.toast('Funil encaixado no P-' + t.num + '. Despeje a suspensão do copo de dispersão.', 'info');
            });
          }
        };
      }

      // 8. Copo de dispersão -> transferir suspensão gradualmente para o picnômetro P-1 ou P-2 (com funil)
      if (h.kind === 'copo_disp' && t && t.kind === 'picnometro') {
        const rc = S.reps[h.num], rp = S.reps[t.num];
        if (!rc.copoHasSusp) return { label: 'Copo ' + h.num + ' vazio' };
        if (rp.noPic) return { label: 'P-' + t.num + ' já recebeu suspensão' };
        if (S.funilOn !== t.id) return { label: 'Encaixe o funil antes', msg: 'Encaixe o funil de vidro na boca do P-' + t.num + ' antes de despejar.' };
        return {
          label: 'Transferir suspensão para o P-' + t.num,
          go: function () {
            if (!rc.copoDispersed) addIssue('Suspensão transferida para o P-' + t.num + ' sem dispersão mecânica de 15 min.');
            snd('agua', 'jato');
            an.pourTo(h, topOf(t.id, 9.5), {
              lot: SOIL.id, dur: 1.05,
              onProgress: function (p) {
                if (h.ref && h.ref.setLevel) h.ref.setLevel(Math.max(0, (1 - p) * 0.72), rc.copoDispersed ? 'dispersed' : true);
                if (t.ref && t.ref.setLevel) t.ref.setLevel(p * 0.48, true);
              },
              mid: function () {
                rc.copoHasSusp = false; rc.copoDispersed = false;
                rp.noPic = true;
              },
              done: function () {
                syncVisuals();
                S.funilOn = null;
                glide(IT.funil, IT.funil.home0.slice(0, 3), [0, 0, 0], 0.30, function () { snd('put', 'vidro'); });
                hud.toast('P-' + t.num + ' carregado (água até a metade). Acione o 1º ciclo de vácuo na bomba.', 'ok');
                if (cb && cb.onRegrab) cb.onRegrab(h);
                if (cb && cb.onCad) cb.onCad();
              }
            });
          }
        };
      }

      // 9. Conta-gotas -> ajustar menisco no traço de 500 mL (ponta para baixo, gotas lentas e visíveis)
      if (h.kind === 'contagotas' && t && t.kind === 'picnometro') {
        const r = S.reps[t.num];
        if (!r.noPic) return { label: 'Picnômetro vazio' };
        if (r.menisco) return { label: 'Menisco já ajustado' };
        return {
          label: 'Ajustar menisco no traço (500 mL)',
          go: function () {
            if (!r.agua2) r.agua2 = true;
            if (!r.vac2) addIssue('Menisco ajustado no P-' + t.num + ' antes do 2º ciclo de vácuo.');
            const p0 = posOf(h), pt = posOf(t), drops = sc.drops || [];
            const over = [pt[0] + 0.95, pt[1], pt[2] + 34.4];
            if (cb && cb.onFocus) cb.onFocus(sc.animHelpers.meniscusFocusFor(t), 3.6);
            snd('agua', 'jato');
            let doneMid = false;
            an.seq([
              [0.50, function (u) {
                const e = an.sm(u);
                setPos(h, an.lerp(p0[0], over[0], e), an.lerp(p0[1], over[1], e), an.lerp(p0[2], over[2], e) + Math.sin(Math.PI * e) * 3.5);
                h.g.rotation.set(0, 0, (Math.PI / 2) * e);
              }],
              [2.40, function (u) {
                const pulse = Math.sin(u * Math.PI * 5);
                h.g.scale.set(1 - 0.045 * Math.max(0, pulse), 1, 1 - 0.045 * Math.max(0, pulse));
                drops.forEach(function (d, i) {
                  const k = (u * 1.7 + i / Math.max(1, drops.length)) % 1;
                  d.visible = u > 0.06 && u < 0.94;
                  d.position.set(pt[0], an.lerp(pt[2] + 27.0, pt[2] + 20.4, k * k), pt[1]);
                });
                if (t.ref && t.ref.setLevel) {
                  t.ref.setLevel(an.lerp(0.82, 1.0, an.sm(u)), true);
                  if (t.ref.parts && t.ref.parts.gotasExt) t.ref.parts.gotasExt.visible = true;
                }
                if (u > 0.88 && !doneMid) { doneMid = true; r.menisco = true; syncVisuals(); }
              }],
              [0.42, function (u) {
                h.g.scale.set(1, 1, 1);
                h.g.rotation.set(0, 0, (Math.PI / 2) * (1 - an.sm(u)));
                drops.forEach(function (d) { d.visible = false; });
              }]
            ], function () {
              drops.forEach(function (d) { d.visible = false; });
              r.menisco = true; syncVisuals();
              hud.toast('Menisco tangenciando o traço de 500 mL no P-' + t.num + '. Seque as gotas com o papel absorvente.', 'ok');
              if (cb && cb.onRegrab) cb.onRegrab(h);
            });
          }
        };
      }

      // 10. Papel absorvente -> secar gotas externas e interior do gargalo
      if (h.kind === 'papel' && t && t.kind === 'picnometro') {
        const r = S.reps[t.num];
        if (!r.menisco) return { label: 'Ajuste o menisco antes', msg: 'Ajuste o menisco com o conta-gotas antes de secar o gargalo.' };
        if (r.limpo) return { label: 'Já está seco' };
        return {
          label: 'Secar exterior e gargalo do P-' + t.num,
          go: function () {
            const p0 = posOf(h), pt = posOf(t);
            if (an.camZoom) an.camZoom(1.4, 46);
            let sounded = false;
            an.seq([
              [0.28, function (u) {
                const e = an.sm(u);
                setPos(h, an.lerp(p0[0], pt[0] + 5.5, e), an.lerp(p0[1], pt[1], e), an.lerp(p0[2], pt[2] + 18, e) + Math.sin(Math.PI * e) * 4);
              }],
              [0.85, function (u) {
                if (!sounded) { sounded = true; snd('pano'); }
                const ang = u * Math.PI * 4;
                const rad = u < 0.5 ? 2.6 : 5.4;
                const zz = an.lerp(pt[2] + 22, pt[2] + 9, u);
                setPos(h, pt[0] + Math.cos(ang) * rad, pt[1] + Math.sin(ang) * rad, zz);
                h.g.rotation.set(0, ang, 0.35);
                if (u > 0.72) sc.animHelpers.wipeDrops(t);
              }],
              [0.20, function () { h.g.rotation.set(0, 0, 0); }]
            ], function () {
              r.limpo = true;
              sc.animHelpers.wipeDrops(t);
              hud.toast('P-' + t.num + ' limpo e seco. Leve à balança (0,01 g) para pesar M2.', 'ok');
              if (cb && cb.onRegrab) cb.onRegrab(h);
            });
          }
        };
      }

      // 11. Termômetro (0,1 °C) -> inserir verticalmente no gargalo e medir T da suspensão
      if (h.kind === 'termometro' && t && t.kind === 'picnometro') {
        const r = S.reps[t.num];
        if (!r.menisco) return { label: 'Ajuste o menisco antes', msg: 'Ajuste o menisco antes de medir a temperatura.' };
        return {
          label: 'Medir temperatura T (0,1 °C)',
          go: function () {
            const p0 = posOf(h), pt = posOf(t);
            const topPos = [pt[0], pt[1], pt[2] + 30];
            const inPos = [pt[0], pt[1], pt[2] + 15];
            if (an.camZoom) an.camZoom(1.65, 45);
            an.seq([
              [0.30, function (u) {
                const e = an.sm(u);
                setPos(h, an.lerp(p0[0], topPos[0], e), an.lerp(p0[1], topPos[1], e), an.lerp(p0[2], topPos[2], e));
                h.g.rotation.set(0, 0, 0);
              }],
              [0.38, function (u) {
                const e = an.sm(u);
                setPos(h, inPos[0], inPos[1], an.lerp(topPos[2], inPos[2], e));
              }],
              [0.55, function () {}],
              [0.34, function (u) {
                const e = an.sm(u);
                setPos(h, topPos[0], topPos[1], an.lerp(inPos[2], topPos[2], e));
              }]
            ], function () {
              computePicMass(t);
              r.T = r._sim.T;
              const cal = PIC_CALIB[t.num];
              r.rhoW = getRhoAgua(r.T);
              r.M1 = getM1Calibrado(r.T, cal.massaVazio, cal.vol20);
              snd('beep');
              note('temperatura do P-' + t.num + ', ' + fmtNum(r.T, 1) + ' °C (M1 = ' + fmtNum(r.M1, 2) + ' g).');
              tryFinishRep(r);
              if (cb && cb.onRegrab) cb.onRegrab(h);
            });
          }
        };
      }

      return null;
    }

    // ---- Avanço de tempo simulado (imersão de 12 h nos dois béqueres em paralelo)
    function advance(dh) {
      if (!dh || dh <= 0) return;
      S.h += dh;
      [1, 2].forEach(function (n) {
        const r = S.reps[n];
        if (r.beqHasSoil && r.beqHasWater) {
          const prev = r.beqImmH;
          r.beqImmH = Math.min(24, r.beqImmH + dh);
          if (prev < 12 && r.beqImmH >= 12) {
            hud.toast('Imersão de 12 h concluída no béquer ' + n + '. Despeje no copo de dispersão ' + n + '.', 'ok');
          }
        }
      });
    }

    // ---- Loop em tempo real (estabilização 0,85 s, 2 dispersores e bomba de vácuo 88 kPa)
    function tickReal(dt) {
      if (balSettle) {
        if (!S.balItem || IT[S.balItem] !== balSettle.item) {
          balSettle = null; readouts();
        } else {
          balSettle.t += dt;
          const u = Math.min(1, balSettle.t / balSettle.dur);
          if (u >= 1) {
            const it = balSettle.item;
            balSettle = null;
            onBalSettled(it);
          } else {
            const osc = 1 - 0.14 * Math.exp(-u * 4.5) * Math.cos(u * 16);
            balSettle.disp = Math.max(0, Number((balSettle.target * osc).toFixed(2)));
            readouts();
          }
        }
      }

      [1, 2].forEach(function (dNum) {
        const da = dispAnims[dNum];
        if (da) {
          da.t += dt;
          sc.animHelpers.tickDispersor(dNum, dt, true);
          if (da.t >= da.dur) {
            const repNum = da.repNum;
            dispAnims[dNum] = null;
            if (!dispAnims[1] && !dispAnims[2]) snd('stopRub');
            S.reps[repNum].copoDispersed = true;
            S.h += 0.25;
            sc.animHelpers.tickDispersor(dNum, dt, false);
            syncVisuals();
            snd('beep');
            hud.toast('Dispersão de 15 min concluída no copo ' + repNum + '. Encaixe o funil no picnômetro e despeje.', 'ok');
          }
        }
      });

      if (vacAnim) {
        vacAnim.t += dt;
        const u = Math.min(1, vacAnim.t / vacAnim.dur);
        const intensity = Math.max(0.18, 1 - u * 0.72);
        const r1 = S.reps[1], r2 = S.reps[2];
        const i1 = vacAnim.use1 ? intensity : 0;
        const i2 = vacAnim.use2 ? intensity : 0;
        const h1 = r1.agua2 ? 17.5 : 12.6;
        const h2 = r2.agua2 ? 17.5 : 12.6;
        sc.animHelpers.tickVacuum(dt, true, 88, i1, i2, h1, h2);
        if (u >= 1) {
          const cyc = vacAnim.cycle, u1 = vacAnim.use1, u2 = vacAnim.use2;
          vacAnim = null;
          S.h += 0.25;
          snd('stopBombaVacuo');
          sc.animHelpers.setVacuumHoses(false, false, false);
          sc.animHelpers.tickVacuum(0.5, false, 0, 0, 0);
          if (cyc === 1) {
            if (u1) r1.vac1 = true;
            if (u2) r2.vac1 = true;
            hud.toast('1º ciclo de vácuo (88 kPa · 15 min) concluído. Complete água com a pisseta até 1 cm abaixo do gargalo.', 'ok');
          } else {
            if (u1) r1.vac2 = true;
            if (u2) r2.vac2 = true;
            hud.toast('2º ciclo de vácuo (88 kPa · 15 min) concluído. Ajuste o menisco em 500 mL com o conta-gotas.', 'ok');
          }
          snd('beep');
          if (cb && cb.onCad) cb.onCad();
        }
      } else {
        sc.animHelpers.tickVacuum(dt, false, 0, 0, 0);
      }
    }

    // ---- Etapas no padrão exato dos Ensaios 1–3 ({ t, n, of, done, cur })
    function steps() {
      const r1 = S.reps[1], r2 = S.reps[2];
      const cnt = function (fn) { return (fn(r1) ? 1 : 0) + (fn(r2) ? 1 : 0); };
      const raw = [
        ['Pesar as duas cápsulas vazias na balança de precisão (tara)', cnt(function (r) { return r.Mc != null; }), 2],
        ['Encher cada cápsula com solo (< 2,0 mm) e pesar (Ms)', cnt(function (r) { return r.Ms != null; }), 2],
        ['Transferir aos béqueres, cobrir com água e imergir por 12 h', cnt(function (r) { return (r.beqHasSoil && r.beqHasWater && r.beqImmH >= 12) || r.copoHasSusp || r.noPic; }), 2],
        ['Despejar nos copos e dispersar por 15 min (≥ 9 000 r/min)', cnt(function (r) { return r.copoDispersed || r.noPic; }), 2],
        ['Transferir com funil aos picnômetros e aplicar 1º vácuo (88 kPa · 15 min)', cnt(function (r) { return r.vac1; }), 2],
        ['Completar água abaixo do gargalo e aplicar 2º vácuo (88 kPa · 15 min)', cnt(function (r) { return r.vac2; }), 2],
        ['Ajustar o menisco em 500 mL com conta-gotas e secar com papel', cnt(function (r) { return r.menisco && r.limpo; }), 2],
        ['Pesar os picnômetros (M2) e medir a temperatura (T)', cnt(function (r) { return r.rhoS != null; }), 2]
      ];
      let foundCur = false;
      return raw.map(function (row) {
        const done = row[1] >= row[2];
        const cur = !done && !foundCur;
        if (cur) foundCur = true;
        return { t: row[0], n: row[1], of: row[2], done: done, cur: cur };
      });
    }

    function hintText(held) {
      if (S.done) return 'Ensaio concluído. Abra o caderno (C) para conferir a média de ρs e a curva M1(T).';
      if (dispAnims[1] || dispAnims[2]) return 'Dispersão em andamento (10 000 r/min · 15 min)…';
      if (vacAnim) return (vacAnim.cycle === 1 ? '1º' : '2º') + ' ciclo de vácuo a 88 kPa em andamento — aguarde as bolhas saírem.';
      const r1 = S.reps[1], r2 = S.reps[2];
      const reps = [r1, r2];
      for (let i = 0; i < 2; i++) {
        const r = reps[i], n = r.num;
        if (r.Mc == null) return 'Pese a cápsula ' + n + ' vazia na balança de precisão (0,01 g) para registrar a tara.';
        if (r.Ms == null) {
          if ((IT['cap' + n].massG || 0) < 0.5) return 'Com a concha, encha a cápsula ' + n + ' com solo (< 2,0 mm) e pese na balança.';
          return 'Leve a cápsula ' + n + ' com solo à balança (0,01 g) para registrar Ms.';
        }
        if (!r.beqHasSoil && !r.copoHasSusp && !r.noPic) return 'Transfira o solo da cápsula ' + n + ' para o béquer ' + n + '.';
        if (r.beqHasSoil && !r.beqHasWater) return 'Cubra o solo do béquer ' + n + ' com água destilada usando a pisseta.';
      }
      if ((r1.beqHasSoil && r1.beqHasWater && r1.beqImmH < 12) || (r2.beqHasSoil && r2.beqHasWater && r2.beqImmH < 12)) {
        return 'Avance 12 h no relógio (R) para concluir a imersão nos béqueres.';
      }
      for (let i = 0; i < 2; i++) {
        const r = reps[i], n = r.num;
        if (r.beqHasSoil && r.beqHasWater) return 'Despeje o béquer ' + n + ' no copo de dispersão ' + n + '.';
        if (r.copoHasSusp && !r.copoDispersed) {
          return r.copoOnDisp ? 'Clique no dispersor ' + r.copoOnDisp + ' para dispersar por 15 min.' : 'Encaixe o copo ' + n + ' no dispersor ' + n + ' e ligue.';
        }
        if (r.copoHasSusp && r.copoDispersed) {
          return S.funilOn === 'pic' + n ? 'Despeje o copo ' + n + ' no picnômetro P-' + n + '.' : 'Encaixe o funil no picnômetro P-' + n + ' e transfira a suspensão.';
        }
      }
      if (!r1.vac1 || !r2.vac1) return 'Clique na bomba de vácuo para aplicar o 1º ciclo (88 kPa · 15 min).';
      if (!r1.agua2 || !r2.agua2) return 'Com a pisseta, complete água nos picnômetros até 1 cm abaixo da base do gargalo.';
      if (!r1.vac2 || !r2.vac2) return 'Clique na bomba de vácuo para o 2º ciclo (88 kPa · 15 min).';
      for (let i = 0; i < 2; i++) {
        const r = reps[i], n = r.num;
        if (!r.menisco) return 'Use o conta-gotas para ajustar a base do menisco no traço de 500 mL do P-' + n + '.';
        if (!r.limpo) return 'Use o papel absorvente para secar o exterior e o gargalo do P-' + n + '.';
        if (r.M2 == null) return 'Leve o picnômetro P-' + n + ' à balança de precisão para registrar M2.';
        if (r.T == null) return 'Insira o termômetro no gargalo do P-' + n + ' para medir a temperatura T.';
      }
      return '';
    }

    function infoText(id) {
      const it = IT[id], st = ST[id];
      if (it) {
        if (it.kind === 'capsula') {
          const r = S.reps[it.num];
          const tTxt = r.Mc != null ? 'Tara: ' + fmtNum(r.Mc, 2) + ' g.' : 'Ainda não foi pesada vazia.';
          return [it.name, (it.massG > 0.5 ? fmtNum(it.massG, 2) + ' g de solo. ' : 'Vazia. ') + tTxt];
        }
        if (it.kind === 'bequer') {
          const r = S.reps[it.num];
          return [it.name, r.beqHasSoil ? (r.beqHasWater ? (r.beqImmH >= 12 ? 'Imersão de 12 h pronta. Despeje no copo ' + it.num + '.' : 'Com solo e água (' + fmtNum(r.beqImmH, 1) + ' / 12 h). Avance o relógio (R).') : 'Com solo. Cubra com água usando a pisseta.') : 'Vazio. Recebe o solo pesado da cápsula ' + it.num + '.'];
        }
        if (it.kind === 'copo_disp') {
          const r = S.reps[it.num];
          return [it.name, r.copoHasSusp ? (r.copoDispersed ? 'Suspensão dispersa. Despeje no picnômetro usando o funil.' : 'Com suspensão. Encaixe no dispersor e ligue.') : 'Vazio. Recebe a suspensão imersa do béquer.'];
        }
        if (it.kind === 'picnometro') {
          const r = S.reps[it.num];
          const cal = PIC_CALIB[it.num];
          const stTxt = r.rhoS != null ? 'Concluído (ρs = ' + fmtNum(r.rhoS, 3) + ' g/cm³).' : (r.menisco ? 'Menisco em 500 mL.' : (r.noPic ? 'Com suspensão de solo.' : 'Vazio (massa ' + fmtNum(cal.massaVazio, 2) + ' g).'));
          return [it.name, stTxt];
        }
        return [it.name, ''];
      }
      if (st) return [st.name, ''];
      return ['', ''];
    }

    function clockInfo() {
      const rows = [];
      [1, 2].forEach(function (n) {
        const r = S.reps[n];
        if (r.beqHasSoil && r.beqHasWater) {
          rows.push(['Imersão B-' + n, fmtNum(r.beqImmH, 1) + ' h de 12 h', r.beqImmH >= 12 ? 'est-ok' : '']);
        }
      });
      if (dispAnims[1] || dispAnims[2]) rows.push(['Dispersão', '10 000 r/min · 15 min', 'est-ok']);
      if (vacAnim) rows.push(['Vácuo 88 kPa', (vacAnim.cycle === 1 ? '1º' : '2º') + ' ciclo · 15 min', 'est-ok']);
      return { h: S.h, rows: rows };
    }

    function timeSugs() {
      const need12 = [1, 2].some(function (n) {
        const r = S.reps[n];
        return r.beqHasSoil && r.beqHasWater && r.beqImmH < 12;
      });
      if (need12) {
        const minH = Math.min(
          S.reps[1].beqHasWater ? S.reps[1].beqImmH : 12,
          S.reps[2].beqHasWater ? S.reps[2].beqImmH : 12
        );
        const falta = Math.max(0.5, Math.ceil((12 - minH) * 2) / 2);
        return [['+' + fmtNum(falta, 1) + ' h (completar 12 h de imersão)', falta], ['+1 h', 1]];
      }
      return [['+15 min', 0.25], ['+1 h', 1], ['+12 h', 12]];
    }

    reset();

    return {
      reset: reset,
      getState: function () { return S; },
      resolve: resolve,
      tap: tap,
      onPick: onPick,
      onDrop: onDrop,
      unseat: unseat,
      returnHome: returnHome,
      advance: advance,
      tickReal: tickReal,
      readouts: readouts,
      lastReadouts: function () { return lastR; },
      syncVisuals: syncVisuals,
      steps: steps,
      hintText: hintText,
      infoText: infoText,
      issues: function () { return S.issues.slice(); },
      clockInfo: clockInfo,
      timeSugs: timeSugs,
      validar: function () { return validarEnsaio(S.reps[1], S.reps[2]); },
      validarEnsaio: validarEnsaio,
      getRhoAgua: getRhoAgua,
      getM1Calibrado: getM1Calibrado,
      PIC_CALIB: PIC_CALIB,
      setRandom: function (fn) { rnd = fn; }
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
