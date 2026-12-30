// Cantinho do café interativo (engine/coffee.js) — garrafa térmica + pires + xícara branca de porcelana.
// Fluxo:
//   1. Xícara começa emborcada (virada de cabeça para baixo) no pires; clicar pega e desvira suavemente na mão.
//   2. Na garrafa: 1º clique tira a tampa-copo externa; 2º clique desenrosca a rolha (e com a xícara na mão, já traz a garrafa para a mão esquerda e serve o café!).
//   3. Servir café: traz a garrafa para a mão esquerda em frente à câmera (base ortonormal exata) e alinha o bico exatamente acima da xícara na mão direita, mantendo tampa e rolha paradas na bancada.
//   4. Com café na xícara na mão: clique curto pousa no balcão; segurar o clique (~0,24 s) inclina a xícara e bebe devagar (3 goles).
//   5. Com mão vazia e garrafa aberta: clicar enrosca a rolha de volta e depois recoloca a tampa externa.
//   6. Clicar no pires ou apertar Q devolve a xícara ao pires (emborcada se vazia).
(function (root) {
  'use strict';

  function ease(t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
  function easeOut(t) { return 1 - Math.pow(1 - t, 3); }
  function easeInOut(t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
  function clamp01(v) { return v < 0 ? 0 : (v > 1 ? 1 : v); }

  function mount(opt) {
    const T = opt.T, sc = opt.sc, MT = opt.MT || sc.mats;
    const REC = root.EduSolosModels && root.EduSolosModels.recipientes;
    if (!T || !sc || !sc.root3 || !REC || !REC.garrafaCafe || !REC.xicaraCafe || !REC.piresCafe) return null;

    const z = opt.z != null ? opt.z : (sc.Z || 90);
    const gx = opt.gx != null ? opt.gx : 354;
    const gy = opt.gy != null ? opt.gy : 58;
    const px = opt.px != null ? opt.px : gx + 18;
    const py = opt.py != null ? opt.py : gy + 10;

    // 1. Garrafa térmica (estação interativa; `corpo` se move independente de `tampa` e `rolha`)
    const gWrap = new T.Group();
    gWrap.name = 'garrafa_cafe';
    gWrap.userData = { st: 'garrafa' };
    gWrap.position.set(gx, z, gy);
    const garRes = REC.garrafaCafe({ T: T, MT: MT }, gWrap, { segs: 36 });
    sc.root3.add(gWrap);
    sc.ST.garrafa = {
      id: 'garrafa', g: gWrap, name: 'Garrafa térmica de café', anchor: [gx, gy, z + 24],
      info: 'Garrafa térmica com café quente. Clique para tirar a tampa e desenroscar a rolha.'
    };

    // 2. Pires branco de porcelana (puramente decorativo, sem interação/raycast para não atrapalhar)
    const pWrap = new T.Group();
    pWrap.name = 'pires_cafe';
    pWrap.position.set(px, z, py);
    REC.piresCafe({ T: T, MT: MT }, pWrap, { segs: 36 });
    pWrap.traverse(function (o) { if (o.isMesh) o.raycast = function () {}; });
    sc.root3.add(pWrap);

    // 3. Xícara branca de porcelana começando emborcada no pires
    const xWrap = new T.Group();
    xWrap.name = 'xicara_cafe';
    xWrap.userData = { it: 'xicara' };
    xWrap.position.set(px, z + 0.42, py);
    const xicRes = REC.xicaraCafe({ T: T, MT: MT }, xWrap, { upsideDown: true, coffeeLevel: 0, segs: 36 });
    sc.root3.add(xWrap);
    const xItem = {
      id: 'xicara', kind: 'xicara', g: xWrap, inner: xicRes.inner, cafe: xicRes.cafe,
      ripple: xicRes.ripple, h: xicRes.h,
      name: 'Xícara de café', drag: true, home0: [px, py, z + 0.42], lip: 8.4, hw: 3.4,
      coffeeLevel: 0, onSaucer: true, snd: 'xicara'
    };
    sc.IT.xicara = xItem;

    // 4. Jato de café brilhante + 5 puffs de vapor com opacidade individual suave
    const streamM = MT && MT.phoShared
      ? MT.phoShared('#2b1408', 150, '#ffd8a8')
      : new T.MeshPhongMaterial({ color: 0x2b1408, shininess: 150 });
    const stream = new T.Mesh(new T.CylinderGeometry(0.24, 0.15, 1, 12).translate(0, -0.5, 0), streamM);
    stream.visible = false; stream.castShadow = false;
    sc.root3.add(stream);

    const steam = [];
    for (let i = 0; i < 5; i++) {
      const sm = new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.0, depthWrite: false });
      const sp = new T.Mesh(new T.SphereGeometry(0.72 + (i % 3) * 0.20, 8, 6), sm);
      sp.visible = false; sp.castShadow = false;
      sc.root3.add(sp);
      steam.push({ m: sp, mat: sm, ph: i / 5, sway: (i % 2 === 0 ? 1 : -1) * (0.42 + i * 0.10) });
    }

    // Estado da garrafa e animações ativas
    let garState = 'fechada'; // 'fechada' | 'sem_tampa' | 'aberta'
    let closingLid = false;
    let anim = null;          // { type, t, dur, ... }
    let flipAnim = null;      // { t, dur, fromX, toX, fromY, toY, hop }
    let drinkAnim = null;     // { t, dur, startLvl, endLvl, sipped, hud, SND }
    let holdDrink = null;     // { t, tg, sx, sy, onShort, hud, SND } — segurar ~0,24s bebe; clique curto pousa no balcão
    let steamT = 0;

    const HOLD_DRINK_S = 0.24;
    const corpo = garRes.parts.corpo || gWrap;
    const tampa = garRes.parts.tampa;
    const rolha = garRes.parts.rolha;
    const bicoLocal = garRes.sockets.bico.position.clone(); // (-3.45, 24.05, 0) no espaço de `corpo`

    // Posições bem espaçadas na bancada (sem sobreposição entre tampa e rolha)
    const tHome = { x: 0, y: 22.05, z: 0 };
    const tBench = { x: -11.8, y: 6.68, z: 6.0 };
    const rHome = { x: 0, y: 22.8, z: 0 };
    const rBench = { x: -11.8, y: 0.55, z: -7.2 };

    // Pose padrão da xícara na mão (sincronizada com engine/poses.js)
    const HAND_OFF = [11, -13, -30];
    const HAND_ROT = [0.12, -1.25, 0.0];
    let rubSndT = 0;
    let lastSND = null;

    // objetos temporários pré-alocados (zero alocações por quadro em step())
    const _fwd = new T.Vector3(), _rgt = new T.Vector3(), _up = new T.Vector3();
    const _curHandPos = new T.Vector3(), _curHandQuat = new T.Quaternion();
    const _pourCupPos = new T.Vector3(), _pourCupQuat = new T.Quaternion();
    const _camHRight = new T.Vector3(), _worldUp = new T.Vector3(0, 1, 0), _camHFwd = new T.Vector3();
    const _xAxis = new T.Vector3(), _yAxis = new T.Vector3(), _zAxis = new T.Vector3();
    const _basisM = new T.Matrix4(), _targetCorpoWorldQuat = new T.Quaternion();
    const _desiredBicoWorld = new T.Vector3(), _bicoOffsetWorld = new T.Vector3(), _targetCorpoWorldPos = new T.Vector3();
    const _gWrapWorldQuat = new T.Quaternion(), _targetCorpoLocalQuat = new T.Quaternion();
    const _zeroPos = new T.Vector3(0, 0, 0), _idQuat = new T.Quaternion();
    const _sp = new T.Vector3(), _steamBase = new T.Vector3();
    const _tmpEuler = new T.Euler(), _tmpQuat = new T.Quaternion();
    const _handRotQuat = new T.Quaternion().setFromEuler(new T.Euler(HAND_ROT[0], HAND_ROT[1], HAND_ROT[2]));

    // Escala horizontal acompanha o afunilamento interno da xícara — zero sobreposição/z-fighting!
    function setCoffeeLevel(lvl) {
      xItem.coffeeLevel = clamp01(lvl);
      xItem.cafe.visible = xItem.coffeeLevel > 0.02;
      const rScale = 0.80 + 0.20 * xItem.coffeeLevel;
      xItem.cafe.scale.set(rScale, Math.max(0.02, xItem.coffeeLevel), rScale);
    }

    function flipTo(upsideDown, dur) {
      flipAnim = {
        t: 0, dur: dur || 0.36,
        fromX: xItem.inner.rotation.x, toX: upsideDown ? Math.PI : 0,
        fromY: xItem.inner.position.y, toY: upsideDown ? xItem.h : 0,
        hop: upsideDown ? 2.2 : 2.8
      };
    }

    function onPick(it) {
      if (it !== xItem) return;
      xItem.onSaucer = false;
      flipTo(false, 0.34);
    }

    function onReturn(it, onSaucer) {
      if (it !== xItem) return;
      holdDrink = null;
      xItem.onSaucer = !!onSaucer;
      flipTo(!!onSaucer && xItem.coffeeLevel <= 0.02, 0.36);
    }

    // a xícara aparece cheia (quem chama põe na mão); não mexe se já há café ou algo em curso
    function gift() {
      if (isBusy() || xItem.coffeeLevel > 0.05) return false;
      setCoffeeLevel(1);
      return true;
    }
    function isBusy() { return !!(anim || drinkAnim); }

    function labelFor(tg, held) {
      if (tg === 'garrafa') {
        if (garState === 'fechada') return { kind: 'hit', text: 'Tirar a tampa da garrafa de café' };
        if (garState === 'sem_tampa') {
          if (held === xItem && xItem.coffeeLevel < 0.98) {
            return { kind: 'ok', text: 'Desenroscar a rolha e servir café na xícara', ring: false };
          }
          if (closingLid && held !== xItem) return { kind: 'hit', text: 'Recolocar a tampa da garrafa' };
          return { kind: 'hit', text: 'Desenroscar a rolha da garrafa' };
        }
        if (held === xItem) {
          if (xItem.coffeeLevel >= 0.98) return { kind: 'no', text: 'A xícara já está cheia (segure o clique para beber)' };
          return { kind: 'ok', text: 'Servir café na xícara', ring: false };
        }
        return { kind: 'hit', text: 'Fechar a rolha da garrafa' };
      }
      if (tg === 'xicara' && !held) {
        return { kind: 'hit', text: xItem.coffeeLevel > 0.02 ? 'Pegar a xícara com café' : 'Pegar a xícara no pires' };
      }
      if (tg === 'pires' && held === xItem) {
        return { kind: 'ok', text: xItem.coffeeLevel > 0.02 ? 'Apoiar a xícara no pires' : 'Guardar a xícara emborcada no pires', ring: true };
      }
      if (canDrink(held)) {
        return { kind: 'ok', text: 'Beber café', drink: true };
      }
      return null;
    }

    function canDrink(held) {
      return held === xItem && xItem.coffeeLevel > 0.05 && !drinkAnim && !anim;
    }

    function startDrink(hud, SND) {
      if (!canDrink(xItem)) return false;
      const start = xItem.coffeeLevel;
      const end = start <= 0.36 ? 0 : Math.max(0, start - 0.34);
      // Animação calma e natural (2,35 s)
      drinkAnim = { t: 0, dur: 2.35, startLvl: start, endLvl: end, sipped: false, hud: hud, SND: SND };
      return true;
    }

    // Controle unificado de ponteiro quando a xícara está na mão:
    // - Clique curto na bancada -> pousa a xícara;
    // - Segurar o clique (~0,24 s) com café -> bebe!
    function pointerDown(tg, sx, sy, held, onShortClick, hud, SND, instantDrink) {
      if (held !== xItem) return false;
      if (isBusy()) return true; // bloqueia cliques acidentais enquanto abre/serve/bebe
      if (tg === 'garrafa') { handleGarrafa(held, hud, SND); return true; }
      if (tg === 'pires') { onShortClick(tg, sx, sy); return true; }
      if (canDrink(held)) {
        if (instantDrink) { startDrink(hud, SND); return true; }
        holdDrink = { t: 0, tg: tg, sx: sx, sy: sy, onShort: onShortClick, hud: hud, SND: SND };
        return true;
      }
      return false; // xícara vazia: segue o fluxo normal (pousar na bancada)
    }

    function pointerUp() {
      if (!holdDrink) return false;
      const h = holdDrink;
      holdDrink = null;
      if (h.t < HOLD_DRINK_S && h.onShort) {
        h.onShort(h.tg, h.sx, h.sy);
      }
      return true;
    }

    function startPour(hud, SND) {
      xWrap.updateMatrixWorld(true);
      gWrap.updateMatrixWorld(true);
      anim = {
        type: 'pour', t: 0, dur: 2.55,
        startLvl: xItem.coffeeLevel,
        pourSndPlayed: false,
        cupStartPos: xWrap.position.clone(),
        cupStartQuat: xWrap.quaternion.clone(),
        hud: hud, SND: SND
      };
    }

    function handleGarrafa(held, hud, SND) {
      if (anim || drinkAnim) return true;
      if (garState === 'fechada') {
        garState = 'sem_tampa';
        closingLid = false;
        anim = { type: 'openLid', t: 0, dur: 0.78, SND: SND };
        if (SND && SND.tampaPop) SND.tampaPop(true);
        else if (SND && SND.pick) SND.pick('garrafa_cafe');
        if (hud && hud.toast) {
          hud.toast(held === xItem
            ? 'Tampa removida! Clique de novo para desenroscar e servir o café.'
            : 'Tampa removida. Pegue a xícara no pires ou clique de novo para desenroscar a rolha.', 'info');
        }
        return true;
      }
      if (garState === 'sem_tampa') {
        if (closingLid && held !== xItem) {
          closingLid = false;
          garState = 'fechada';
          anim = { type: 'closeLid', t: 0, dur: 0.72, snapPlayed: false, SND: SND };
          if (hud && hud.toast) hud.toast('Garrafa fechada.', 'info');
          return true;
        }
        garState = 'aberta';
        closingLid = false;
        const autoPour = (held === xItem && xItem.coffeeLevel < 0.98);
        anim = { type: 'openStopper', t: 0, dur: 0.88, autoPour: autoPour, hud: hud, SND: SND };
        if (SND && SND.rosca) SND.rosca(true);
        else if (SND && SND.rub) { lastSND = SND; clearTimeout(rubSndT); SND.rub('suave'); rubSndT = setTimeout(function () { if (SND.stopRub) SND.stopRub(); }, 380); }
        if (!autoPour && hud && hud.toast) {
          hud.toast(held === xItem
            ? 'Garrafa aberta! A xícara já está cheia (segure o clique para beber).'
            : 'Rolha desenroscada! Pegue a xícara no pires e clique na garrafa para servir.', 'info');
        }
        return true;
      }
      // aberta
      if (held === xItem) {
        if (xItem.coffeeLevel >= 0.98) {
          if (hud && hud.toast) hud.toast('A xícara já está cheia! Segure o clique para beber.');
          return true;
        }
        startPour(hud, SND);
        return true;
      }
      garState = 'sem_tampa';
      closingLid = true;
      anim = { type: 'closeStopper', t: 0, dur: 0.82, screwPlayed: false, SND: SND };
      if (hud && hud.toast) hud.toast('Rolha fechada. Clique de novo para recolocar a tampa.', 'info');
      return true;
    }

    function handPoseWorld(cam, outPos, outQuat) {
      _fwd.set(0, 0, -1).applyQuaternion(cam.quaternion);
      _rgt.set(1, 0, 0).applyQuaternion(cam.quaternion);
      _up.set(0, 1, 0).applyQuaternion(cam.quaternion);
      outPos.copy(cam.position)
        .addScaledVector(_rgt, HAND_OFF[0])
        .addScaledVector(_up, HAND_OFF[1])
        .addScaledVector(_fwd, -HAND_OFF[2]);
      outQuat.copy(cam.quaternion).multiply(_handRotQuat);
    }

    function step(dt, cam, held) {
      // 0. Gestual de segurar o clique para beber
      if (holdDrink) {
        if (held !== xItem || !canDrink(held)) {
          holdDrink = null;
        } else {
          holdDrink.t += dt;
          if (holdDrink.t >= HOLD_DRINK_S) {
            const h = holdDrink;
            holdDrink = null;
            startDrink(h.hud, h.SND);
          }
        }
      }

      // 1. Animação suave de desvirar/emborcar a xícara com pequeno arco natural
      if (flipAnim) {
        flipAnim.t += dt;
        const u = clamp01(flipAnim.t / flipAnim.dur);
        const k = easeInOut(u);
        const hop = Math.sin(u * Math.PI) * flipAnim.hop;
        xItem.inner.rotation.x = flipAnim.fromX + (flipAnim.toX - flipAnim.fromX) * k;
        xItem.inner.rotation.z = Math.sin(u * Math.PI) * 0.14;
        xItem.inner.position.y = flipAnim.fromY + (flipAnim.toY - flipAnim.fromY) * k + hop;
        if (u >= 1) {
          xItem.inner.rotation.x = flipAnim.toX;
          xItem.inner.rotation.z = 0;
          xItem.inner.position.y = flipAnim.toY;
          flipAnim = null;
        }
      }

      // 2. Animações da garrafa (tampa externa, rolha roscada e servir na mão esquerda)
      if (anim) {
        anim.t += dt;
        const u = clamp01(anim.t / anim.dur);

        if (anim.type === 'openLid') {
          if (u < 0.30) {
            const k1 = easeOut(u / 0.30);
            tampa.position.set(tHome.x, tHome.y + 4.4 * k1, tHome.z);
            tampa.rotation.set(0, 0, 0);
          } else {
            const u2 = (u - 0.30) / 0.70;
            const k2 = easeInOut(u2);
            const liftY = tHome.y + 4.4;
            const arc = Math.sin(u2 * Math.PI) * 6.5;
            tampa.position.set(
              tHome.x + (tBench.x - tHome.x) * k2,
              liftY + (tBench.y - liftY) * k2 + arc,
              tHome.z + (tBench.z - tHome.z) * k2
            );
            tampa.rotation.set(Math.PI * k2, 0, 0);
          }
          if (u >= 1) {
            tampa.position.set(tBench.x, tBench.y, tBench.z);
            tampa.rotation.set(Math.PI, 0, 0);
            if (anim.SND && anim.SND.put) anim.SND.put('garrafa_cafe');
          }
        } else if (anim.type === 'closeLid') {
          if (u < 0.70) {
            const u1 = u / 0.70;
            const k1 = easeInOut(u1);
            const targetY = tHome.y + 4.4;
            const arc = Math.sin(u1 * Math.PI) * 6.5;
            tampa.position.set(
              tBench.x + (tHome.x - tBench.x) * k1,
              tBench.y + (targetY - tBench.y) * k1 + arc,
              tBench.z + (tHome.z - tBench.z) * k1
            );
            tampa.rotation.set(Math.PI * (1 - k1), 0, 0);
          } else {
            const k2 = ease((u - 0.70) / 0.30);
            tampa.position.set(tHome.x, tHome.y + 4.4 * (1 - k2), tHome.z);
            tampa.rotation.set(0, 0, 0);
            if (!anim.snapPlayed && u >= 0.88) {
              anim.snapPlayed = true;
              if (anim.SND && anim.SND.tampaPop) anim.SND.tampaPop(false);
              else if (anim.SND && anim.SND.put) anim.SND.put('garrafa_cafe');
            }
          }
          if (u >= 1) {
            tampa.position.set(tHome.x, tHome.y, tHome.z);
            tampa.rotation.set(0, 0, 0);
            garState = 'fechada';
          }
        } else if (anim.type === 'openStopper') {
          if (u < 0.48) {
            const k1 = easeInOut(u / 0.48);
            rolha.position.set(rHome.x, rHome.y + 2.8 * k1, rHome.z);
            rolha.rotation.set(0, Math.PI * 6 * k1, 0);
          } else {
            const u2 = (u - 0.48) / 0.52;
            const k2 = easeInOut(u2);
            const liftY = rHome.y + 2.8;
            const arc = Math.sin(u2 * Math.PI) * 5.2;
            rolha.position.set(
              rHome.x + (rBench.x - rHome.x) * k2,
              liftY + (rBench.y - liftY) * k2 + arc,
              rHome.z + (rBench.z - rHome.z) * k2
            );
            rolha.rotation.set(0, Math.PI * 6, 0);
          }
          if (u >= 1) {
            rolha.position.set(rBench.x, rBench.y, rBench.z);
            rolha.rotation.set(0, 0, 0);
            if (anim.SND && anim.SND.put) anim.SND.put('garrafa_cafe');
            if (anim.autoPour && held === xItem) {
              const hudRef = anim.hud, sndRef = anim.SND;
              startPour(hudRef, sndRef);
              return;
            }
          }
        } else if (anim.type === 'closeStopper') {
          if (u < 0.52) {
            const u1 = u / 0.52;
            const k1 = easeInOut(u1);
            const liftY = rHome.y + 2.8;
            const arc = Math.sin(u1 * Math.PI) * 5.2;
            rolha.position.set(
              rBench.x + (rHome.x - rBench.x) * k1,
              rBench.y + (liftY - rBench.y) * k1 + arc,
              rBench.z + (rHome.z - rBench.z) * k1
            );
            rolha.rotation.set(0, 0, 0);
          } else {
            if (!anim.screwPlayed) {
              anim.screwPlayed = true;
              if (anim.SND && anim.SND.rosca) anim.SND.rosca(false);
              else if (anim.SND && anim.SND.put) anim.SND.put('garrafa_cafe');
            }
            const k2 = easeInOut((u - 0.52) / 0.48);
            rolha.position.set(rHome.x, rHome.y + 2.8 * (1 - k2), rHome.z);
            rolha.rotation.set(0, -Math.PI * 6 * k2, 0);
          }
          if (u >= 1) {
            rolha.position.set(rHome.x, rHome.y, rHome.z);
            rolha.rotation.set(0, 0, 0);
            garState = 'sem_tampa';
          }
        } else if (anim.type === 'pour' && cam) {
          // Base ortonormal direita explícita:
          // - Xícara na mão DIREITA (+rgt * 5.5, fwd * 36)
          // - Garrafa (`corpo`) na mão ESQUERDA (-rgt), inclinada ~60° para a DIREITA (+rgt),
          //   com alça (+X local) à esquerda/cima e bico (-X local) à direita/baixo EXATAMENTE sobre a xícara!
          const pIn = clamp01(u / 0.24);
          const pOut = u > 0.78 ? clamp01((u - 0.78) / 0.22) : 0;
          const kIn = easeInOut(pIn);
          const kOut = easeInOut(pOut);
          const blend = kIn * (1 - kOut);

          // 1) Xícara na mão direita (sempre vertical no mundo, bem enquadrada à frente)
          handPoseWorld(cam, _curHandPos, _curHandQuat);

          _pourCupPos.copy(cam.position)
            .addScaledVector(_rgt, 5.5)
            .addScaledVector(_up, -13.5)
            .addScaledVector(_fwd, 36.0);
          const yawCam = Math.atan2(_fwd.x, _fwd.z);
          _pourCupQuat.setFromEuler(_tmpEuler.set(0, yawCam + Math.PI * 0.55, 0));

          if (held === xItem) {
            if (u < 0.24) {
              xWrap.position.lerpVectors(anim.cupStartPos, _pourCupPos, kIn);
              xWrap.quaternion.copy(anim.cupStartQuat).slerp(_pourCupQuat, kIn);
            } else if (u <= 0.78) {
              const sway = Math.sin((u - 0.24) * 12) * 0.09;
              xWrap.position.set(_pourCupPos.x, _pourCupPos.y + sway, _pourCupPos.z);
              xWrap.quaternion.copy(_pourCupQuat);
            } else {
              xWrap.position.lerpVectors(_pourCupPos, _curHandPos, kOut);
              xWrap.quaternion.copy(_pourCupQuat).slerp(_curHandQuat, kOut);
            }
          }

          // 2) Orientação exata da garrafa (`corpo`) pela base ortonormal (xAxis, yAxis, zAxis)
          _camHRight.set(_rgt.x, 0, _rgt.z);
          if (_camHRight.lengthSq() < 1e-4) _camHRight.set(1, 0, 0);
          _camHRight.normalize();
          _camHFwd.crossVectors(_worldUp, _camHRight).normalize(); // ponta para frente (-Z da câmera)

          const tilt = 1.06 * blend; // ~60° inclinando o topo (+Y local) na direção da xícara (+camHRight)
          _yAxis.copy(_camHRight).multiplyScalar(Math.sin(tilt))
            .addScaledVector(_worldUp, Math.cos(tilt)).normalize();
          _zAxis.copy(_camHFwd);
          _xAxis.crossVectors(_yAxis, _zAxis).normalize(); // aponta para a ESQUERDA (alça +X na mão esquerda, bico -X para a direita!)

          _basisM.makeBasis(_xAxis, _yAxis, _zAxis);
          _targetCorpoWorldQuat.setFromRotationMatrix(_basisM);

          // Posiciona `corpo` para que `socket_bico` fique exatamente 12.5 cm acima da base da xícara (4 cm acima da borda)
          _desiredBicoWorld.set(_pourCupPos.x, _pourCupPos.y + 12.5, _pourCupPos.z);
          _bicoOffsetWorld.copy(bicoLocal).applyQuaternion(_targetCorpoWorldQuat);
          _targetCorpoWorldPos.copy(_desiredBicoWorld).sub(_bicoOffsetWorld);

          // Converte mundo -> local de gWrap (tampa e rolha ficam 100% paradas na bancada!)
          gWrap.updateMatrixWorld(true);
          gWrap.worldToLocal(_targetCorpoWorldPos);
          gWrap.getWorldQuaternion(_gWrapWorldQuat);
          _targetCorpoLocalQuat.copy(_gWrapWorldQuat).invert().multiply(_targetCorpoWorldQuat);

          corpo.position.lerpVectors(_zeroPos, _targetCorpoWorldPos, blend);
          corpo.quaternion.copy(_idQuat).slerp(_targetCorpoLocalQuat, blend);
          corpo.updateMatrixWorld(true);

          // 3) Jato de café + ondulação na crema + som de encher xícara
          const pouring = u >= 0.26 && u <= 0.76;
          if (pouring) {
            const pk = (u - 0.26) / 0.50;
            if (!anim.pourSndPlayed) {
              anim.pourSndPlayed = true;
              if (anim.SND && anim.SND.servirCafe) anim.SND.servirCafe(1.25);
              else if (anim.SND && anim.SND.agua) anim.SND.agua(1.0, 'jato');
            }
            setCoffeeLevel(anim.startLvl + (1 - anim.startLvl) * ease(pk));

            garRes.sockets.bico.getWorldPosition(_sp);
            const surfY = xWrap.position.y + 0.72 + 6.45 * xItem.coffeeLevel;
            const hStream = Math.max(1.0, _sp.y - surfY);
            const pulse = 0.88 + 0.14 * Math.sin(anim.t * 30);
            stream.visible = true;
            stream.position.set(_sp.x, _sp.y, _sp.z);
            stream.scale.set(pulse, hStream, pulse);

            if (xItem.ripple) {
              const rp = (anim.t * 2.6) % 1;
              xItem.ripple.visible = true;
              const rs = 0.42 + rp * 2.0;
              xItem.ripple.scale.set(rs, rs, 1);
              xItem.ripple.material.opacity = 0.42 * (1 - rp);
            }
          } else {
            stream.visible = false;
            if (xItem.ripple) xItem.ripple.visible = false;
          }

          if (u >= 1) {
            corpo.position.set(0, 0, 0);
            corpo.quaternion.identity();
            stream.visible = false;
            if (xItem.ripple) xItem.ripple.visible = false;
            if (anim.SND && anim.SND.put) anim.SND.put('garrafa_cafe');
            if (anim.hud && anim.hud.setHeldCard) {
              anim.hud.setHeldCard(['Xícara de café', 'Segure o clique para beber. Clique curto pousa no balcão; Q devolve ao pires.']);
            }
            if (anim.hud && anim.hud.toast) {
              anim.hud.toast('Café servido! Segure o clique para tomar.', 'info');
            }
          }
        }

        if (u >= 1) anim = null;
      }

      // 3. Animação de beber segurando a xícara na mão (calma, inclinação maior e natural, zero clipping na câmera)
      if (drinkAnim && cam) {
        drinkAnim.t += dt;
        const u = clamp01(drinkAnim.t / drinkAnim.dur);
        // Subida 0..0.30 | Inclinação e gole sustentado 0.30..0.72 | Retorno suave 0.72..1.0
        const liftPh = u < 0.30 ? easeInOut(u / 0.30) : (u < 0.72 ? 1 : 1 - easeInOut((u - 0.72) / 0.28));
        const sipPh = u < 0.24 ? 0 : (u < 0.46 ? easeInOut((u - 0.24) / 0.22) : (u < 0.70 ? 1 : 1 - easeInOut((u - 0.70) / 0.26)));
        const sipMicro = (u >= 0.36 && u <= 0.68) ? Math.sin((u - 0.36) / 0.32 * Math.PI * 2) * 0.045 : 0;

        _fwd.set(0, 0, -1).applyQuaternion(cam.quaternion);
        _rgt.set(1, 0, 0).applyQuaternion(cam.quaternion);
        _up.set(0, 1, 0).applyQuaternion(cam.quaternion);

        // Mantém distância segura (-23.5 cm) para a xícara inclinar bastante sem invadir a câmera
        const ox = HAND_OFF[0] * (1 - liftPh) + 2.6 * liftPh;
        const oy = HAND_OFF[1] * (1 - liftPh) + (-9.8 + 0.8 * sipPh) * liftPh;
        const oz = HAND_OFF[2] * (1 - liftPh) + (-23.5) * liftPh;

        xWrap.position.copy(cam.position)
          .addScaledVector(_rgt, ox)
          .addScaledVector(_up, oy)
          .addScaledVector(_fwd, -oz);

        xWrap.quaternion.copy(cam.quaternion);
        const rx = HAND_ROT[0] + (0.92 * sipPh + sipMicro);
        const ry = HAND_ROT[1] * (1 - liftPh * 0.48);
        const rz = 0.28 * sipPh;
        xWrap.quaternion.multiply(_tmpQuat.setFromEuler(_tmpEuler.set(rx, ry, rz)));

        if (u >= 0.35 && u <= 0.72) {
          const sk = (u - 0.35) / 0.37;
          setCoffeeLevel(drinkAnim.startLvl + (drinkAnim.endLvl - drinkAnim.startLvl) * ease(sk));
          if (!drinkAnim.sipped) {
            drinkAnim.sipped = true;
            if (drinkAnim.SND && drinkAnim.SND.beber) drinkAnim.SND.beber();
            else if (drinkAnim.SND && drinkAnim.SND.agua) drinkAnim.SND.agua(0.45, 'jato');
          }
        }
        if (u >= 1) {
          if (drinkAnim.endLvl <= 0.02) {
            if (drinkAnim.hud && drinkAnim.hud.setHeldCard) {
              drinkAnim.hud.setHeldCard(['Xícara de café', 'Clique na garrafa de café aberta para servir. Q devolve emborcada ao pires.']);
            }
            if (drinkAnim.hud && drinkAnim.hud.toast) {
              drinkAnim.hud.toast('Café finalizado! Sirva mais na garrafa ou aperte Q para guardar a xícara.', 'info');
            }
          }
          drinkAnim = null;
        }
      }

      // 4. Vapor quente suave (5 puffs com fade-in/fade-out individual)
      const isPouring = !!(anim && anim.type === 'pour');
      steamT += dt * (isPouring ? 0.95 : 0.55);
      const hasHotCoffee = xItem.coffeeLevel > 0.05 && !(xItem.onSaucer && xItem.coffeeLevel <= 0.02);
      if (hasHotCoffee) {
        xWrap.updateMatrixWorld(true);
        xicRes.sockets.boca.getWorldPosition(_steamBase);
        steam.forEach(function (st) {
          st.m.visible = true;
          const p = (steamT + st.ph) % 1;
          const fade = Math.sin(p * Math.PI);
          st.mat.opacity = (isPouring ? 0.24 : 0.16) * fade;
          st.m.position.set(
            _steamBase.x + Math.sin(p * 5.2 + st.ph * 9) * st.sway,
            _steamBase.y + 0.6 + p * (isPouring ? 10.5 : 8.0),
            _steamBase.z + Math.cos(p * 4.5 + st.ph * 7) * 0.42
          );
          const scS = 0.45 + p * 0.95;
          st.m.scale.set(scS, scS * 1.15, scS);
        });
      } else {
        steam.forEach(function (st) { st.m.visible = false; });
      }
    }

    function reset() {
      clearTimeout(rubSndT); rubSndT = 0;
      if (lastSND && lastSND.stopRub) lastSND.stopRub();
      anim = null; flipAnim = null; drinkAnim = null; holdDrink = null;
      garState = 'fechada';
      closingLid = false;
      stream.visible = false;
      if (xItem.ripple) xItem.ripple.visible = false;
      gWrap.position.set(gx, z, gy); gWrap.rotation.set(0, 0, 0);
      corpo.position.set(0, 0, 0); corpo.quaternion.identity();
      tampa.position.set(tHome.x, tHome.y, tHome.z); tampa.rotation.set(0, 0, 0);
      rolha.position.set(rHome.x, rHome.y, rHome.z); rolha.rotation.set(0, 0, 0);
      xWrap.position.set(px, z + 0.42, py); xWrap.rotation.set(0, 0, 0);
      xItem.inner.rotation.set(Math.PI, 0, 0);
      xItem.inner.position.set(0, xItem.h, 0);
      xItem.onSaucer = true;
      setCoffeeLevel(0);
      steam.forEach(function (st) { st.m.visible = false; });
    }

    function closeLidIfOpen(SND) {
      if (anim || garState !== 'sem_tampa') return false;
      anim = { type: 'closeLid', t: 0, dur: 0.72, snapPlayed: false, SND: SND };
      return true;
    }

    return {
      gift: gift,
      xItem: xItem,
      garState: function () { return garState; },
      isBusy: isBusy,
      isPouring: function () { return !!(anim && anim.type === 'pour'); },
      isDrinking: function () { return !!drinkAnim; },
      canDrink: canDrink,
      labelFor: labelFor,
      onPick: onPick,
      onReturn: onReturn,
      startDrink: startDrink,
      pointerDown: pointerDown,
      pointerUp: pointerUp,
      handleGarrafa: handleGarrafa,
      closeLidIfOpen: closeLidIfOpen,
      step: step,
      reset: reset
    };
  }

  root.EduSolosCoffee = { mount: mount };
})(this);
