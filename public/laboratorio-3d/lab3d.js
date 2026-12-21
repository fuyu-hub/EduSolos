// Laboratório de ensaios do EduSolos em 3D, para montar em qualquer contêiner.
// Uso: const lab = EduLab3D.mount(elemento, { soil: { cor: '#b5623a' }, fill: true });
//      lab.setSoil('#7a6f66'); lab.destroy();
// Precisa, antes: three.min.js (r128), world.js, o motor dos ensaios (engine/) e o registro (ensaios/registry.js).
// Os arquivos de cada ensaio (ensaios/<id>/) vêm sob demanda pelo registro.
// fill: o palco ocupa a altura do pai, sem proporção fixa, e o ensaio aberto cobre a janela.
// page: procura também os controles de fora do palco pela id (sombras, repetir a entrada, quadros por segundo).
(function (root) {
const MARKUP = "<p class=\"sr\">Laboratório de Mecânica dos Solos com quatro bancadas e uma porta para o campo. Preparação da amostra, na bancada encostada na parede da esquerda: amostragem, identificação tátil-visual e umidade por métodos rápidos (speedy, álcool e frigideira). Caracterização: massa específica dos grãos, limites de liquidez e plasticidade, peneiramento e sedimentação. Compactação: Proctor e Índice de Suporte Califórnia. Água, deformação e resistência: permeabilidade, adensamento, expansão e colapso, cisalhamento direto. No campo, fora do prédio e com o corte do terreno à mostra: sondagem SPT, frasco de areia sobre um aterro e instrumentação de campo.</p>\n  <div class=\"msg\" data-lab=\"msg\">Carregando o laboratório 3D…</div>\n  <div class=\"tt\" data-lab=\"tt\" aria-live=\"polite\"><small data-lab=\"tt-s\"></small><b data-lab=\"tt-b\">Laboratório de ensaios</b></div>\n  <div data-lab=\"labels\"></div>\n  <div class=\"nav\"><button data-lab=\"back\" type=\"button\" hidden>Voltar</button><div class=\"snd-w\" data-lab=\"snd-w\" hidden><button data-lab=\"snd\" class=\"snd\" type=\"button\" aria-label=\"Som do laboratório\" aria-haspopup=\"true\" aria-expanded=\"false\" title=\"Som\"><svg class=\"i-on\" width=\"20\" height=\"20\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M11 5 6 9H3v6h3l5 4V5z\"/><path d=\"M15.5 8.5a5 5 0 0 1 0 7\"/><path d=\"M18.5 5.5a9 9 0 0 1 0 13\"/></svg><svg class=\"i-off\" width=\"20\" height=\"20\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M11 5 6 9H3v6h3l5 4V5z\"/><path d=\"m22 9-6 6\"/><path d=\"m16 9 6 6\"/></svg></button><div class=\"snd-p\" data-lab=\"snd-p\" hidden role=\"region\" aria-label=\"Opções de som\"><button type=\"button\" data-lab-som=\"musica\" aria-pressed=\"true\">Música</button><button type=\"button\" data-lab-som=\"sala\" aria-pressed=\"true\">Ambiente</button><button type=\"button\" data-lab-som=\"sons\" aria-pressed=\"true\">Efeitos</button></div></div></div>\n  <div class=\"steps\" data-lab=\"steps\" hidden>\n    <button data-lab=\"fazer\" class=\"go\" type=\"button\" hidden>Fazer o ensaio</button>\n    <button data-lab=\"prev\" type=\"button\">Ensaio anterior</button>\n    <button data-lab=\"next\" type=\"button\">Próximo ensaio</button>\n  </div>";
function mount(stage, opt) {
  opt = opt || {};
  stage.classList.add('stage', 'lab3d');
  if (opt.fill) stage.classList.add('fill');
  if (!stage.querySelector('[data-lab=tt]')) stage.innerHTML = MARKUP;
  // elementos do palco; os de fora (sombras, repetir, quadros por segundo) só existem na página do laboratório
  const $ = function (id) { return stage.querySelector('[data-lab=' + id + ']') || (opt.page ? document.getElementById(id) : null); };
  const msg = $('msg');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  if (!window.THREE || !window.buildLab) { msg.textContent = 'Não foi possível carregar o laboratório 3D.'; return null; }
  return start();

function start() {
  const T = THREE, B = buildLab;
  const COR = (opt.soil && opt.soil.cor) || '#b5623a';
  const ZONES = [
    ['prep', 'Preparação da amostra'],
    ['car', 'Caracterização'],
    ['com', 'Compactação'],
    ['agu', 'Água, deformação e resistência'],
    ['cam', 'No campo']
  ];
  const TESTS = [
    ['amo', 'Amostragem e preparação'], ['tat', 'Identificação tátil-visual'], ['umi', 'Umidade por métodos rápidos'],
    ['pic', 'Massa específica dos grãos'], ['lim', 'Limites de liquidez e plasticidade'],
    ['pen', 'Peneiramento'], ['sed', 'Sedimentação'],
    ['pc', 'Compactação Proctor'], ['cbr', 'Índice de Suporte Califórnia'],
    ['per', 'Permeabilidade'], ['ade', 'Adensamento'], ['exp', 'Expansão e colapso'], ['cis', 'Cisalhamento direto'],
    ['spt', 'Sondagem SPT'], ['fra', 'Frasco de areia'], ['ins', 'Instrumentação de campo']
  ];
  const zname = {}, tname = {}, tnum = {};
  ZONES.forEach(function (z) { zname[z[0]] = z[1]; });
  TESTS.forEach(function (t, i) { tname[t[0]] = t[1]; tnum[t[0]] = i + 1; });

  // texturas desenhadas em canvas
  function canvasTex(w, h, draw) {
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    draw(c.getContext('2d'), w, h);
    const t = new T.CanvasTexture(c);
    t.anisotropy = 4;
    return t;
  }
  let seed = 7;
  function rnd() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }
  function speckle(base, dot, n) {
    const t = canvasTex(256, 256, function (g, w, h) {
      g.fillStyle = base; g.fillRect(0, 0, w, h);
      g.fillStyle = dot;
      for (let i = 0; i < n; i++) {
        const r = 1.2 + rnd() * 2.6;
        g.beginPath(); g.ellipse(rnd() * w, rnd() * h, r, r * 0.8, 0, 0, 6.3); g.fill();
      }
    });
    t.wrapS = t.wrapT = T.RepeatWrapping;
    return t;
  }
  const soil = speckle(COR, 'rgba(20,33,61,.28)', 260);
  const grass = speckle('#8fae5c', 'rgba(60,90,40,.22)', 180);
  grass.repeat.set(6, 6);
  const dial = canvasTex(128, 128, function (g, w) {
    const c = w / 2;
    g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, w);
    g.strokeStyle = '#2f3a40'; g.lineWidth = 4;
    g.beginPath(); g.arc(c, c, c - 6, 0, 6.3); g.stroke();
    g.lineWidth = 3;
    for (let i = 0; i < 20; i++) {
      const a = i / 20 * Math.PI * 2, r0 = i % 5 ? c - 16 : c - 24;
      g.beginPath(); g.moveTo(c + Math.cos(a) * r0, c + Math.sin(a) * r0); g.lineTo(c + Math.cos(a) * (c - 9), c + Math.sin(a) * (c - 9)); g.stroke();
    }
  });
  function text(txt, col) {
    return canvasTex(256, 64, function (g, w, h) {
      g.fillStyle = '#0f1a1f'; g.fillRect(0, 0, w, h);
      g.fillStyle = col; g.font = '600 44px ui-monospace, Menlo, Consolas, monospace';
      g.textAlign = 'right'; g.textBaseline = 'middle';
      g.fillText(txt, w - 18, h / 2 + 2);
    });
  }
  // etiqueta impressa (frasco, balão): linhas de texto centradas sobre fundo claro
  function label(lines, fg, bg, w, h) {
    w = w || 256; h = h || 128;
    return canvasTex(w, h, function (g, W, H) {
      g.fillStyle = bg || '#ffffff'; g.fillRect(0, 0, W, H);
      g.fillStyle = fg || '#1b2a6b'; g.textAlign = 'center'; g.textBaseline = 'middle';
      const n = lines.length, fs = Math.min(H / (n + 0.6), W / 7.2);
      g.font = '700 ' + Math.round(fs) + 'px Arial, Helvetica, sans-serif';
      lines.forEach(function (t, i) { g.fillText(t, W / 2, H / 2 + (i - (n - 1) / 2) * fs * 1.08); });
    });
  }
  // os materiais do ensaio 1 dão à vista geral as mesmas cores de parede, piso, bancada e equipamentos
  const MT = window.EduSolosMats ? window.EduSolosMats(T) : null;
  // as mesmas opções servem para a sala comum dos ensaios (engine/labroom.js), que constrói uma cópia do laboratório
  const LABOPT = { tex: { soil: soil, grass: grass, dial: dial }, text: text, label: label, mats: MT };
  const S = B(T, LABOPT);

  const renderer = new T.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.5));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFSoftShadowMap;
  // para medir o custo das sombras: abrir a página com ?sombras=0 desliga todas (laboratório e ensaios)
  try { if (/[?&]sombras=0\b/.test(root.location.search || '')) renderer.shadowMap.enabled = false; } catch (e) { /* sem location */ }
  if (MT) {
    renderer.outputEncoding = T.sRGBEncoding;
    if (T.ACESFilmicToneMapping != null) {
      renderer.toneMapping = T.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 0.94;
    }
    if (MT.labEnv) {
      const labEnv = MT.labEnv(renderer);
      if (labEnv) S.scene.environment = labEnv;
    }
  }
  renderer.domElement.setAttribute('aria-hidden', 'true');
  stage.insertBefore(renderer.domElement, stage.firstChild);
  msg.hidden = true;
  // ensaios jogáveis: os do registro; cada um é criado na primeira entrada e fica guardado até o destroy()
  const REG = window.EduSolosAssays && opt.ensaio !== false ? window.EduSolosAssays : null;
  const SND = window.EduSolosSound ? window.EduSolosSound.get() : null;
  const sndW = $('snd-w'), sndB = $('snd'), sndP = $('snd-p');
  function syncSnd() {
    if (!SND || !sndB || !sndP) return;
    const any = SND.get('musica') || SND.get('sala') || SND.get('sons');
    sndB.classList.toggle('off', !any);
    sndB.setAttribute('aria-label', any ? 'Som do laboratório: ligado' : 'Som do laboratório: desligado');
    [].forEach.call(sndP.querySelectorAll('[data-lab-som]'), function (b) {
      b.setAttribute('aria-pressed', String(SND.get(b.getAttribute('data-lab-som'))));
    });
  }
  function onStageSndClose(e) { if (sndW && !sndW.contains(e.target)) closeSnd(); }
  function closeSnd() { if (sndP && !sndP.hidden) { sndP.hidden = true; sndB.setAttribute('aria-expanded', 'false'); } }
  function onFirstAudio() { if (SND && !paused && !gone) { SND.enterHome(); syncSnd(); } }
  if (SND && sndW && sndB && sndP) {
    sndW.hidden = false;
    syncSnd();
    sndB.addEventListener('click', function (e) {
      e.stopPropagation();
      SND.enterHome();
      const openP = sndP.hidden;
      sndP.hidden = !openP;
      sndB.setAttribute('aria-expanded', String(openP));
      syncSnd();
      if (SND.ui) SND.ui();
    });
    [].forEach.call(sndP.querySelectorAll('[data-lab-som]'), function (b) {
      b.addEventListener('click', function (e) {
        e.stopPropagation();
        const k = b.getAttribute('data-lab-som');
        SND.enterHome();
        SND.set(k, !SND.get(k));
        syncSnd();
        if (k === 'sons' && SND.get('sons') && SND.ui) SND.ui();
      });
    });
    stage.addEventListener('pointerdown', onFirstAudio, { once: true });
    stage.addEventListener('pointerdown', onStageSndClose);
  }
  const made = {};
  let ens = null;   // o ensaio aberto (ou o último que abriu)
  const ensCtx = { T: T, B: B, kit: S.kit, bb: S.bb, labOpt: LABOPT, renderer: renderer, stage: stage, reduce: reduce };
  const preT = REG ? setTimeout(function () { REG.list().forEach(function (d) { REG.preload(d.id); }); }, 1200) : 0;

  // luz: ambiente forte e uma direcional do alto, à esquerda e à frente
  // a mesma luz do ensaio 1: céu quente em cima, chão terroso embaixo e o sol do alto à esquerda
  if (MT) {
    S.scene.add(new T.HemisphereLight(MT.col('#fffbf2'), MT.col('#7d7262'), 0.42));
    S.scene.add(new T.AmbientLight(MT.col('#ffffff'), 0.04));
    const fillIso = new T.DirectionalLight(MT.col('#d8ecff'), 0.14);
    fillIso.position.set(600, 500, -500);
    S.scene.add(fillIso);
  } else S.scene.add(new T.AmbientLight('#ffffff', 0.62));
  const sun = new T.DirectionalLight(MT ? MT.col('#fff3df') : '#ffffff', MT ? 0.62 : 0.44);
  const L = new T.Vector3(-0.25, 1, 0.55).normalize();
  S.scene.add(sun.target);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.bias = -0.0005;
  sun.shadow.normalBias = 0.45;
  sun.shadow.radius = 2.4;
  S.scene.add(sun);
  let shadowKey = '';
  function aimSun(v) {
    const half = Math.round(Math.max(v.r - v.l, v.t - v.b) * 0.72 / 20) * 20 + 80;
    const key = v.c.map(function (n) { return Math.round(n / 20); }).join() + ':' + half;
    if (key === shadowKey) return;
    shadowKey = key;
    sun.target.position.set(v.c[0], v.c[1], v.c[2]);
    sun.position.copy(sun.target.position).addScaledVector(L, 2000);
    Object.assign(sun.shadow.camera, { left: -half, right: half, top: half, bottom: -half, near: 100, far: 4200 });
    sun.shadow.camera.updateProjectionMatrix();
    sun.target.updateMatrixWorld();
  }

  const cam = new T.OrthographicCamera();
  const back = $('back');
  const steps = $('steps');
  const fazer = $('fazer');
  const fpsEl = $('fps') || { textContent: '' };
  const ttS = $('tt-s'), ttB = $('tt-b');

  // etiquetas: uma por bancada (vista geral) e uma por ensaio (vista da bancada)
  const box = $('labels');
  const lab = {};
  function mk(id, cls, strong, span, fn) {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'et off ' + cls;
    b.innerHTML = '<strong></strong><span></span>';
    b.firstChild.textContent = strong; b.lastChild.textContent = span;
    b.tabIndex = -1; b.setAttribute('aria-hidden', 'true');
    b.addEventListener('click', fn);
    b.addEventListener('mouseenter', function () { setOver(id); });
    b.addEventListener('mouseleave', function () { setOver(null); });
    b.addEventListener('focus', function () { setOver(id); });
    b.addEventListener('blur', function () { setOver(null); });
    box.appendChild(b);
    lab[id] = b;
  }
  ZONES.forEach(function (z) {
    const n = TESTS.filter(function (t) { return S.zoneOf[t[0]] === z[0]; }).length;
    mk('z:' + z[0], 'zn', z[1], n + ' ensaios', function () { goZone(z[0]); });
  });
  TESTS.forEach(function (t) {
    mk(t[0], '', tnum[t[0]] + '. ' + t[1], 'Ver o ensaio', function () { goTest(t[0]); });
  });

  // estado da câmera
  let W = 1, H = 1;
  // giro da câmera por lugar: o laboratório de frente em diagonal, cada bancada virada para quem olha
  const AZ = { lab: 45, prep: 75, car: 15, com: 15, agu: 15, cam: 15 };
  function azOf() { return st.lv === 'lab' ? AZ.lab : AZ[st.z]; }
  let st = { lv: 'lab', z: null, k: null };
  let view = null, from = null, to = null, tv = 1, dur = 1, arc = 0;
  let wk = 1;
  const hov = {};
  const RAMP = { umi: 1.2 };
  const ta = {};
  TESTS.forEach(function (t) { ta[t[0]] = 0; });
  TESTS.forEach(function (t) { hov[t[0]] = 0; });
  let over = null;
  const t0 = performance.now();
  let intro = null;

  function outside() { return st.z === 'cam'; }

  // cada bancada e cada equipamento ganham materiais próprios para poder sumir
  // sem afetar o resto: a bancada some quando outra está em foco, e no ensaio
  // aberto os outros equipamentos da mesma bancada ficam apagados
  const fade = {};
  const eqKey = new Map();
  Object.keys(S.eq).forEach(function (k) { eqKey.set(S.eq[k], k); });
  const DIM = 0.22;
  Object.keys(S.zones).forEach(function (z) {
    const maps = {};
    function unit(id, key) {
      if (!fade[id]) fade[id] = { k: 1, mats: [], meshes: [], z: z, key: key, grp: key ? S.eq[key] : S.zones[z] };
      if (!maps[id]) maps[id] = {};
      return fade[id];
    }
    unit(z, null);
    S.zones[z].traverse(function (o) {
      if (!o.material) return;
      let q = o, key = null;
      while (q && q !== S.zones[z]) { if (eqKey.has(q)) { key = eqKey.get(q); break; } q = q.parent; }
      const id = key ? 't:' + key : z, f = unit(id, key), map = maps[id];
      const one = function (m) {
        if (!map[m.uuid]) {
          const c = m.clone();
          c.userData.op = m.opacity; c.userData.tr = m.transparent; c.userData.dw = m.depthWrite;
          map[m.uuid] = c; f.mats.push(c);
        }
        return map[m.uuid];
      };
      o.material = Array.isArray(o.material) ? o.material.map(one) : one(o.material);
      o.userData.cs = o.castShadow;
      f.meshes.push(o);
    });
  });
  function fadeTo(id) {
    const f = fade[id];
    const base = st.lv === 'lab' || st.z === f.z ? 1 : 0;
    if (f.key && st.lv === 'test' && st.z === f.z && st.k !== f.key) return base * DIM;
    return base;
  }
  function applyFade(id) {
    const f = fade[id], k = f.k;
    f.mats.forEach(function (m) {
      m.opacity = m.userData.op * k;
      const tr = m.userData.tr || k < 0.999;
      if (m.transparent !== tr) { m.transparent = tr; m.needsUpdate = true; }
      m.depthWrite = m.userData.dw && k > 0.999;
    });
    f.meshes.forEach(function (o) { o.castShadow = o.userData.cs && k > 0.5; });
    // o campo só aparece com a câmera do lado de fora, mesmo enquanto some
    f.grp.visible = k > 0.01 && (f.z !== 'cam' || extOn);
  }
  function target() {
    const az = azOf();
    if (st.lv === 'test') return B.testView(T, cam, S, st.k, az, W / H);
    if (st.lv === 'zone') return B.aim(T, cam, S.views[st.z], az, W / H, st.z === 'cam' ? 0.03 : 0.06);
    return B.aim(T, cam, S.views[st.lv], az, W / H, 0.03);
  }
  // O caminho da câmera tem duas partes que não andam juntas. Ao aproximar,
  // ela primeiro desliza até o equipamento e só depois fecha o enquadramento;
  // ao afastar, abre primeiro e depois desliza. O tamanho muda em escala
  // logarítmica, para que cada etapa do zoom pareça igual.
  let zin = true;
  function part(k, a, b) { const u = Math.min(1, Math.max(0, (k - a) / (b - a))); return 0.5 - 0.5 * Math.cos(Math.PI * u); }
  function lerpV(a, b, k) {
    const kc = zin ? part(k, 0, 0.72) : part(k, 0.28, 1);
    const kz = zin ? part(k, 0.12, 1) : part(k, 0, 0.88);
    const ka = part(k, 0, 0.9);
    const o = { c: [], az: a.az + (b.az - a.az) * ka };
    for (let i = 0; i < 3; i++) o.c[i] = a.c[i] + (b.c[i] - a.c[i]) * kc;
    const cx = (a.l + a.r) / 2 + ((b.l + b.r) / 2 - (a.l + a.r) / 2) * kc;
    const cy = (a.t + a.b) / 2 + ((b.t + b.b) / 2 - (a.t + a.b) / 2) * kc;
    let hw = Math.exp(Math.log((a.r - a.l) / 2) + (Math.log((b.r - b.l) / 2) - Math.log((a.r - a.l) / 2)) * kz);
    let hh = Math.exp(Math.log((a.t - a.b) / 2) + (Math.log((b.t - b.b) / 2) - Math.log((a.t - a.b) / 2)) * kz);
    if (arc) { const s = 1 + arc * Math.sin(Math.PI * k); hw *= s; hh *= s; }
    o.l = cx - hw; o.r = cx + hw; o.t = cy + hh; o.b = cy - hh;
    return o;
  }
  function go(instant) {
    to = target();
    if (!view || instant || reduce.matches) { view = to; tv = 1; arc = 0; }
    else {
      from = view; tv = 0;
      const d = Math.hypot(to.c[0] - from.c[0], to.c[1] - from.c[1], to.c[2] - from.c[2]);
      const w = Math.max(from.r - from.l, to.r - to.l);
      arc = Math.min(0.8, Math.max(0, d / w - 0.9) * 0.35);
      const zr = Math.abs(Math.log((to.r - to.l) / (from.r - from.l)));
      zin = to.r - to.l <= from.r - from.l;
      dur = Math.min(2.6, 1.3 + zr * 0.32 + Math.min(arc, 1) * 0.5 + Math.abs(to.az - from.az) / 120);
    }
    kick();
  }
  function ease(k) { return k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; }

  function setState(s, instant) {
    st = s;
    const lv = s.lv;
    if (lv === 'test') {
      ttS.textContent = zname[S.zoneOf[s.k]];
      ttB.textContent = tnum[s.k] + '. ' + tname[s.k];
      back.textContent = s.z === 'cam' ? 'Voltar ao campo' : 'Voltar à bancada';
    } else if (lv === 'zone') {
      ttS.textContent = s.z === 'cam' ? 'Fora do laboratório' : 'Bancada';
      ttB.textContent = zname[s.z];
      back.textContent = 'Voltar ao laboratório';
    } else {
      ttS.textContent = '';
      ttB.textContent = 'Laboratório de ensaios';
    }
    back.hidden = lv === 'lab' || lv === 'geral';
    steps.hidden = lv !== 'test';
    fazer.hidden = !(lv === 'test' && REG && REG.has(s.k));
    go(instant);
  }
  function goZone(z) { if (SND && SND.nav) SND.nav(true); setState({ lv: 'zone', z: z, k: null }); }
  function goTest(k) { if (SND && SND.nav) SND.nav(true); setState({ lv: 'test', z: S.zoneOf[k], k: k }); back.focus({ preventScroll: true }); }
  function goLab() { setState({ lv: 'lab', z: null, k: null }); }
  function up() {
    if (st.lv === 'test') { if (SND && SND.nav) SND.nav(false); const k = st.k; setState({ lv: 'zone', z: st.z, k: null }); setTimeout(function () { lab[k].focus({ preventScroll: true }); }, 0); }
    else if (st.lv === 'zone') { if (SND && SND.nav) SND.nav(false); const z = st.z; goLab(); setTimeout(function () { lab['z:' + z].focus({ preventScroll: true }); }, 0); }
  }
  function step(d) {
    if (SND && SND.ui) SND.ui();
    const i = TESTS.findIndex(function (t) { return t[0] === st.k; });
    const n = TESTS[(i + d + TESTS.length) % TESTS.length][0];
    setState({ lv: 'test', z: S.zoneOf[n], k: n });
  }
  back.addEventListener('click', up);
  $('prev').addEventListener('click', function () { step(-1); });
  $('next').addEventListener('click', function () { step(1); });
  function onStageKey(e) { if (e.key === 'Escape' && !paused) up(); }
  stage.addEventListener('keydown', onStageKey);

  function resize() {
    const r = stage.getBoundingClientRect();
    W = Math.max(1, r.width); H = Math.max(1, r.height);
    stage.style.setProperty('--s', (W / 1256).toFixed(3));
    // as etiquetas acompanham o tamanho da sala na tela (que cabe pela altura ou pela largura), não só a largura do palco
    stage.style.setProperty('--c', Math.min(1.1, Math.max(0.8, Math.min(W / 1256, H / 780))).toFixed(3));
    renderer.setSize(W, H, false);
    sizes = {};
    view = null;
    go(true);
  }
  const ro = new ResizeObserver(resize); ro.observe(stage);
  if (document.fonts) document.fonts.ready.then(function () { sizes = {}; kick(); });

  // etiquetas acompanham a câmera
  const pv = new T.Matrix4();
  const vv = new T.Vector3();
  let sizes = {};
  function size(id) {
    if (!sizes[id]) { const el = lab[id]; sizes[id] = { w: el.offsetWidth || 0, h: el.offsetHeight || 0 }; }
    return sizes[id];
  }
  function setHide(el, hide) {
    if (el.classList.contains('off') === hide) return;
    el.classList.toggle('off', hide);
    el.tabIndex = hide ? -1 : 0;
    if (hide) el.setAttribute('aria-hidden', 'true'); else el.removeAttribute('aria-hidden');
  }
  // o que as etiquetas não podem cobrir: cada bancada, prateleira e equipamento, como caixas no mundo
  const obst = [];
  (function () {
    const isEq = {};
    Object.keys(S.eq).forEach(function (k) { isEq[S.eq[k].uuid] = k; });
    function dims(p) {
      const xs = p.map(function (a) { return a[0]; }), ys = p.map(function (a) { return a[1]; }), zs = p.map(function (a) { return a[2]; });
      return { dx: Math.max.apply(0, xs) - Math.min.apply(0, xs), dy: Math.max.apply(0, ys) - Math.min.apply(0, ys), z0: Math.min.apply(0, zs), z1: Math.max.apply(0, zs) };
    }
    function push(o, z, pts) {
      if (pts.length < 8 || !isFinite(pts[0][0])) return;
      const d = dims(pts);
      if (d.z1 <= 6 && d.z1 - d.z0 < 8) return; // tapete e sombra no chão
      if (Math.max(d.dx, d.dy, d.z1 - d.z0) < 12) return;
      obst.push({ o: o, z: z, pts: pts.slice(0, 8) });
    }
    // equipamento grande ou espalhado (tripé, estufa com balança ao lado) entra peça por peça
    function split(c, z, pts) {
      const d = dims(pts);
      if (Math.max(d.dx, d.dy, d.z1 - d.z0) <= 70 || !c.children.length) { push(c, z, pts); return; }
      c.children.forEach(function (cc) { const p = S.bb([cc]); if (p.length) split(cc, z, p); });
    }
    Object.keys(S.zones).forEach(function (z) {
      S.zones[z].children.forEach(function (c) {
        const pts = S.bb([c]);
        if (isEq[c.uuid] && pts.length) { split(c, z, pts); return; }
        push(c, z, pts);
      });
    });
    // árvores do caminho, que só aparecem no campo
    if (S.outside[1]) S.outside[1].children.forEach(function (c) { push(c, 'cam', S.bb([c])); });
  })();
  // ponto do equipamento onde a linha da etiqueta termina
  const eqPt = {};
  Object.keys(S.tv).forEach(function (k) {
    const p = S.tv[k].slice(0, 8);
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9, z0 = 1e9, z1 = -1e9;
    p.forEach(function (a) { x0 = Math.min(x0, a[0]); x1 = Math.max(x1, a[0]); y0 = Math.min(y0, a[1]); y1 = Math.max(y1, a[1]); z0 = Math.min(z0, a[2]); z1 = Math.max(z1, a[2]); });
    const zt = Math.max(z0, 0);
    eqPt[k] = [(x0 + x1) / 2, (y0 + y1) / 2, z1 - Math.min(25, (z1 - zt) * 0.3)];
    if (z1 - zt > 150) {
      // equipamento alto e espalhado: a linha vai até o topo da peça mais alta (a roldana do tripé, por exemplo)
      let top = null, tz = -1e9;
      S.eq[k].traverse(function (o) {
        if (!o.isMesh) return;
        const q = S.bb([o]); if (q.length < 8) return;
        const m = Math.max(q[0][2], q[1][2]);
        if (m > tz) { tz = m; top = q; }
      });
      if (top) eqPt[k] = [(top[0][0] + top[7][0]) / 2, (top[0][1] + top[7][1]) / 2, tz - 10];
    }
  });
  // posições candidatas em volta do ponto preferido, da mais perto para a mais longe
  function ring(upCost, xWeight, minDist) {
    const o = [];
    const xw = xWeight || 1, md = minDist || 0;
    for (let dx = -360; dx <= 360; dx += 8) for (let dy = -300; dy <= 300; dy += 8) {
      if (md && Math.hypot(dx, dy) < md) continue;
      o.push({ dx: dx, dy: dy, c: Math.hypot(dx * xw, dy * (dy < 0 ? upCost : 1 / upCost)) });
    }
    return o.sort(function (a, b) { return a.c - b.c; });
  }
  // zonas no laboratório: preferem ficar abaixo/próximas ao tampo; ensaios na bancada: acima e bem alinhados em X
  const ringDown = ring(1.35, 1.15, 24), ringUp = ring(0.55, 1.55, 26);
  const NS = 'http://www.w3.org/2000/svg';
  const lines = document.createElementNS ? document.createElementNS(NS, 'svg') : null;
  const lk = {};
  if (lines && lines.setAttribute) {
    lines.setAttribute('class', 'lk'); lines.setAttribute('aria-hidden', 'true');
    box.insertBefore(lines, box.firstChild);
    Object.keys(lab).forEach(function (id) {
      const g = document.createElementNS(NS, 'g');
      g.setAttribute('class', id.slice(0, 2) === 'z:' ? 'lz' : 'lt');
      g.innerHTML = '<line class="h"/><line class="f"/><circle r="4"/>';
      g.style.display = 'none';
      lines.appendChild(g);
      lk[id] = g;
    });
  }
  function hull(ps) {
    ps.sort(function (a, b) { return a[0] - b[0] || a[1] - b[1]; });
    const cr = function (o, a, b) { return (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]); };
    const lo = [], hi = [];
    ps.forEach(function (p) { while (lo.length > 1 && cr(lo[lo.length - 2], lo[lo.length - 1], p) <= 0) lo.pop(); lo.push(p); });
    for (let i = ps.length - 1; i >= 0; i--) { const p = ps[i]; while (hi.length > 1 && cr(hi[hi.length - 2], hi[hi.length - 1], p) <= 0) hi.pop(); hi.push(p); }
    lo.pop(); hi.pop();
    return lo.concat(hi);
  }
  function hitPoly(r, P) {
    if (r.x1 < P.x0 || r.x0 > P.x1 || r.y1 < P.y0 || r.y0 > P.y1) return false;
    const h = P.h, n = h.length;
    const rc = [[r.x0, r.y0], [r.x1, r.y0], [r.x1, r.y1], [r.x0, r.y1]];
    for (let i = 0; i < n; i++) {
      const a = h[i], b = h[(i + 1) % n];
      const nx = a[1] - b[1], ny = b[0] - a[0];
      let pmin = 1e9, pmax = -1e9, rmin = 1e9, rmax = -1e9;
      h.forEach(function (q) { const d = q[0] * nx + q[1] * ny; if (d < pmin) pmin = d; if (d > pmax) pmax = d; });
      rc.forEach(function (q) { const d = q[0] * nx + q[1] * ny; if (d < rmin) rmin = d; if (d > rmax) rmax = d; });
      if (rmax < pmin || rmin > pmax) return false;
    }
    return true;
  }
  function scr(a) {
    vv.set(a[0], a[2], a[1]).applyMatrix4(pv);
    return [(vv.x + 1) / 2 * W, (1 - vv.y) / 2 * H];
  }
  function uiRect(el) {
    if (!el || el.hidden || !el.offsetWidth) return null;
    return { x0: (el.offsetLeft || 0) - 6, y0: (el.offsetTop || 0) - 6, x1: (el.offsetLeft || 0) + el.offsetWidth + 6, y1: (el.offsetTop || 0) + (el.offsetHeight || 0) + 6 };
  }
  const tt = $('tt');
  const last = {};
  let placeSig = '';
  function place() {
    pv.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse);
    // com a câmera, o tamanho, a sala e o destaque iguais ao quadro anterior, as etiquetas já estão no lugar
    let sig = pv.elements.join(',') + '|' + W + 'x' + H + '|' + st.lv + '|' + st.z + '|' + (intro ? 1 : 0) + '|' + tv + '|' + over;
    for (const id in fade) sig += '|' + fade[id].k;
    if (sig === placeSig) return;
    placeSig = sig;
    const items = [];
    function add(id, a, tip, on) {
      let hide = !on || !!intro || tv < 0.85;
      if (!hide) {
        const p = scr(a);
        hide = p[0] < 20 || p[0] > W - 20 || p[1] < 20 || p[1] > H - 20;
        if (!hide) items.push({ id: id, x: p[0], y: p[1], tip: tip ? scr(tip) : p, zn: id.slice(0, 2) === 'z:' });
      }
      if (hide) { setHide(lab[id], true); if (lk[id]) lk[id].style.display = 'none'; }
      lab[id].classList.toggle('on', over === id);
    }
    ZONES.forEach(function (z) { add('z:' + z[0], S.zoneAnchors[z[0]], null, st.lv === 'lab'); });
    TESTS.forEach(function (t) { add(t[0], eqPt[t[0]], eqPt[t[0]], st.lv === 'zone' && S.zoneOf[t[0]] === st.z); });
    if (!items.length) return;
    // contornos na tela de tudo que está à vista
    const polys = [];
    obst.forEach(function (ob) {
      if (!S.zones[ob.z].visible || fade[ob.z].k < 0.5) return;
      let n = ob.o; while (n) { if (!n.visible) return; n = n.parent; }
      const h = hull(ob.pts.map(scr));
      let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
      h.forEach(function (q) { x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); });
      if (x1 < 0 || x0 > W || y1 < 0 || y0 > H) return;
      polys.push({ h: h, x0: x0, x1: x1, y0: y0, y1: y1 });
    });
    const ui = [uiRect(back), uiRect(steps)].filter(Boolean);
    const top = tt ? (tt.offsetTop || 0) + (tt.offsetHeight || 0) + 6 : 60;
    const done = [], doneLines = [];
    function segHitSeg(ax, ay, bx, by, cx, cy, dx, dy) {
      const d1 = (dx - cx) * (ay - cy) - (dy - cy) * (ax - cx);
      const d2 = (dx - cx) * (by - cy) - (dy - cy) * (bx - cx);
      const d3 = (bx - ax) * (cy - ay) - (by - ay) * (cx - ax);
      const d4 = (bx - ax) * (dy - ay) - (by - ay) * (dx - ax);
      return ((d1 > 0 && d2 < 0) || (d1 < 0 && d2 > 0)) && ((d3 > 0 && d4 < 0) || (d3 < 0 && d4 > 0));
    }
    function segHitRect(x1, y1, x2, y2, r, pad) {
      const p = pad || 3;
      const rx0 = r.x0 - p, rx1 = r.x1 + p, ry0 = r.y0 - p, ry1 = r.y1 + p;
      if (Math.max(x1, x2) < rx0 || Math.min(x1, x2) > rx1 || Math.max(y1, y2) < ry0 || Math.min(y1, y2) > ry1) return false;
      if ((x1 >= rx0 && x1 <= rx1 && y1 >= ry0 && y1 <= ry1) || (x2 >= rx0 && x2 <= rx1 && y2 >= ry0 && y2 <= ry1)) return true;
      return segHitSeg(x1, y1, x2, y2, rx0, ry0, rx1, ry0) ||
             segHitSeg(x1, y1, x2, y2, rx1, ry0, rx1, ry1) ||
             segHitSeg(x1, y1, x2, y2, rx1, ry1, rx0, ry1) ||
             segHitSeg(x1, y1, x2, y2, rx0, ry1, rx0, ry0);
    }
    function lineOf(it, r) {
      const px = it.tip[0], py = it.tip[1];
      const qx = Math.min(Math.max(px, r.x0 + 10), r.x1 - 10), qy = Math.min(Math.max(py, r.y0), r.y1);
      return [px, py, qx, qy];
    }
    function free(r, it) {
      if (r.x0 < 6 || r.x1 > W - 6 || r.y0 < top || r.y1 > H - 6) return false;
      for (let i = 0; i < done.length; i++) { const d = done[i]; if (r.x1 + 8 > d.x0 && r.x0 - 8 < d.x1 && r.y1 + 8 > d.y0 && r.y0 - 8 < d.y1) return false; }
      for (let i = 0; i < ui.length; i++) { const d = ui[i]; if (r.x1 > d.x0 && r.x0 < d.x1 && r.y1 > d.y0 && r.y0 < d.y1) return false; }
      // não cobrir o ponto-alvo de nenhuma etiqueta
      for (let i = 0; i < items.length; i++) {
        const tp = items[i].tip;
        if (tp[0] >= r.x0 - 6 && tp[0] <= r.x1 + 6 && tp[1] >= r.y0 - 6 && tp[1] <= r.y1 + 6) return false;
      }
      // não cruzar linhas já colocadas nem deixar a própria linha atravessar outro cartão
      const ln = lineOf(it, r);
      for (let i = 0; i < done.length; i++) if (segHitRect(ln[0], ln[1], ln[2], ln[3], done[i], 4)) return false;
      for (let i = 0; i < doneLines.length; i++) {
        const dl = doneLines[i];
        if (segHitRect(dl[0], dl[1], dl[2], dl[3], r, 4)) return false;
        if (segHitSeg(ln[0], ln[1], ln[2], ln[3], dl[0], dl[1], dl[2], dl[3])) return false;
      }
      const g = { x0: r.x0 - 4, x1: r.x1 + 4, y0: r.y0 - 4, y1: r.y1 + 4 };
      for (let i = 0; i < polys.length; i++) if (hitPoly(g, polys[i])) return false;
      return true;
    }
    function rect(cx, cy, sz) { return { x0: cx - sz.w / 2, x1: cx + sz.w / 2, y0: cy - sz.h / 2, y1: cy + sz.h / 2 }; }
    // na vista de bancada, ordena da esquerda para a direita para distribuir 1, 2, 3... sem cruzar hastes
    items.sort(st.lv === 'zone' ? function (a, b) { return a.x - b.x || a.y - b.y; } : function (a, b) { return a.y - b.y || a.x - b.x; });
    items.forEach(function (it) {
      const sz = size(it.id);
      const cands = it.zn ? ringDown : ringUp;
      let best = null;
      for (let i = 0; i < cands.length; i++) {
        const o = cands[i];
        if (free(rect(it.x + o.dx, it.y + o.dy, sz), it)) { best = o; break; }
      }
      const l = last[it.id];
      if (l && best && l.c - best.c < 28 && free(rect(it.x + l.dx, it.y + l.dy, sz), it)) best = l;
      if (!best) {
        // nenhum lugar 100% livre: escolhe onde há menos sobreposição e penaliza fortemente cruzamento de linhas
        let low = 1e9;
        for (let i = 0; i < cands.length; i += 2) {
          const o = cands[i], r = rect(it.x + o.dx, it.y + o.dy, sz);
          if (r.x0 < 6 || r.x1 > W - 6 || r.y0 < top || r.y1 > H - 6) continue;
          let sc = o.c * 0.004;
          const ln = lineOf(it, r);
          done.forEach(function (d) {
            if (r.x1 + 6 > d.x0 && r.x0 - 6 < d.x1 && r.y1 + 6 > d.y0 && r.y0 - 6 < d.y1) sc += 12;
            if (segHitRect(ln[0], ln[1], ln[2], ln[3], d, 3)) sc += 9;
          });
          doneLines.forEach(function (dl) {
            if (segHitRect(dl[0], dl[1], dl[2], dl[3], r, 3)) sc += 9;
            if (segHitSeg(ln[0], ln[1], ln[2], ln[3], dl[0], dl[1], dl[2], dl[3])) sc += 7;
          });
          const g = { x0: r.x0 - 4, x1: r.x1 + 4, y0: r.y0 - 4, y1: r.y1 + 4 };
          polys.forEach(function (pl) { if (hitPoly(g, pl)) sc += 1.2; });
          if (sc < low) { low = sc; best = o; }
        }
        if (!best) best = { dx: 0, dy: 0, c: 0 };
      }
      last[it.id] = best;
      const r = rect(it.x + best.dx, it.y + best.dy, sz);
      done.push(r);
      const ln = lineOf(it, r);
      doneLines.push(ln);
      const el = lab[it.id];
      el.style.left = (r.x0 + sz.w / 2) + 'px'; el.style.top = r.y0 + 'px';
      setHide(el, false);
      // linha da etiqueta até o que ela nomeia
      const g = lk[it.id];
      if (!g) return;
      const px = ln[0], py = ln[1], qx = ln[2], qy = ln[3];
      if (Math.hypot(px - qx, py - qy) < 10) { g.style.display = 'none'; return; }
      g.style.display = '';
      const ls = g.querySelectorAll('line');
      for (let i = 0; i < ls.length; i++) { ls[i].setAttribute('x1', px); ls[i].setAttribute('y1', py); ls[i].setAttribute('x2', qx); ls[i].setAttribute('y2', qy); }
      const c = g.querySelector('circle'); c.setAttribute('cx', px); c.setAttribute('cy', py);
      g.classList.toggle('on', over === it.id);
    });
  }

  // entrada: vista do terreno inteiro, os equipamentos pousam e a câmera entra no laboratório
  const pieces = TESTS.map(function (t) { return S.eq[t[0]]; });
  pieces.forEach(function (g) { g.userData.y0 = g.position.y; });
  function entrance() {
    pieces.forEach(function (g) { g.position.y = g.userData.y0; g.visible = true; });
    setState({ lv: 'lab', z: null, k: null }, true);
    if (reduce.matches) { intro = null; Object.keys(fade).forEach(function (id) { if (fade[id].z === 'cam') applyFade(id); }); return; }
    pieces.forEach(function (g) { g.visible = false; });
    intro = { at: performance.now() };
    kick();
  }

  let raf = 0, frames = 0, fpsT = performance.now();
  const bgLab = new T.Color('#26333b'), bgSky = new T.Color('#cfe6f3'), bg = new T.Color();
  // tudo anda pelo relógio, não pelo número de quadros: a mesma animação leva
  // o mesmo tempo num monitor de 60 Hz ou de 144 Hz
  let lastT = 0, idle = true, extOn = null, paused = false;   // null: o primeiro quadro já aplica a visibilidade do campo
  function kick() { if (!raf) raf = requestAnimationFrame(frame); }
  function toward(v, want, dt, tau) {
    if (reduce.matches) return want;
    return v + (want - v) * (1 - Math.exp(-dt / tau));
  }
  function frame(now) {
    raf = 0;
    if (paused) return;
    const dt = idle ? 1 / 60 : Math.min(0.05, Math.max(0, (now - lastT) / 1000));
    lastT = now; idle = false;
    const t = (now - t0) / 1000;
    let busy = false;
    if (intro) {
      const e = (now - intro.at) / 1000;
      pieces.forEach(function (g, i) {
        const k = Math.min(1, Math.max(0, (e - 0.2 - i * 0.07) / 0.5));
        const b = 1 - Math.pow(1 - k, 3);
        g.position.y = g.userData.y0 + (1 - b) * 90;
        g.visible = k > 0;
      });
      if (e > 0.2 + 0.07 * pieces.length + 0.6) {
        intro = null;
        pieces.forEach(function (g) { g.visible = true; g.position.y = g.userData.y0; });
        // ao fim da entrada, o campo volta a seguir a regra: só aparece do lado de fora
        Object.keys(fade).forEach(function (id) { if (fade[id].z === 'cam') applyFade(id); });
      }
      busy = true;
    }
    if (tv < 1) {
      tv = Math.min(1, tv + dt / dur);
      view = lerpV(from, to, ease(tv));
      busy = true;
    }
    B.apply(T, cam, view);
    aimSun(view);

    // paredes baixam e o céu aparece quando a câmera está do lado de fora
    const wt = outside() ? 0.04 : 1;
    if (wk !== wt) {
      wk = toward(wk, wt, dt, 0.28);
      if (Math.abs(wt - wk) < 0.004) wk = wt;
      busy = true;
    }
    S.walls.scale.y = wk;
    S.door.rotation.y = Math.PI / 2 * Math.min(1, (1 - wk) / 0.6);
    S.shelves.forEach(function (s) { s.visible = wk > 0.6; });
    const ext = outside() || wk < 0.98;
    if (ext !== extOn) { extOn = ext; Object.keys(fade).forEach(function (id) { if (fade[id].z === 'cam') applyFade(id); }); }
    S.outside.forEach(function (o) { o.visible = ext; });
    Object.keys(fade).forEach(function (id) {
      const f = fade[id], want = fadeTo(id);
      if (f.k === want) return;
      f.k = toward(f.k, want, dt, 0.2);
      if (Math.abs(want - f.k) < 0.01) f.k = want;
      applyFade(id);
      busy = true;
    });
    const sk = (1 - wk) / 0.96;
    bg.copy(bgLab).lerp(bgSky, sk);
    renderer.setClearColor(bg);
    stage.classList.toggle('sky', sk > 0.5);

    // animações: o ensaio aberto fica rodando; na bancada, o ensaio sob o mouse;
    // no laboratório, todos os ensaios da bancada sob o mouse
    TESTS.forEach(function (tt) {
      const k = tt[0];
      let on = false;
      if (!reduce.matches && !intro) {
        if (st.lv === 'test') on = st.k === k && tv > 0.9;
        else if (st.lv === 'zone') on = over === k;
        else on = over === 'z:' + S.zoneOf[k];
      }
      const want = on ? 1 : 0;
      // cada ensaio liga e desliga numa rampa de tempo fixo; os métodos rápidos de umidade vão mais devagar
      const r = dt / (RAMP[k] || 0.55);
      if (hov[k] === 0 && want) ta[k] = 0;   // cada vez que liga, o ciclo começa do início
      hov[k] = want > hov[k] ? Math.min(want, hov[k] + r) : Math.max(want, hov[k] - r);
      if (hov[k] !== want || want) busy = true;
      // o tempo do ensaio anda na velocidade da rampa: acelera ao ligar e freia ao desligar
      const a = ease(hov[k]);
      ta[k] += dt * a;
      S.anim[k](ta[k], a);
    });
    place();
    renderer.render(S.scene, cam);
    frames++;
    if (now - fpsT > 500) {
      fpsEl.textContent = busy ? Math.round(frames * 1000 / (now - fpsT)) + ' quadros por segundo' : '';
      frames = 0; fpsT = now;
    }
    if (busy) kick();
    else { fpsEl.textContent = ''; idle = true; }
  }

  // mouse e toque
  const ray = new T.Raycaster();
  const door = S.scene.children.filter(function (o) { return o.userData.pick === 'cam'; });
  const targets = Object.keys(S.zones).map(function (k) { return S.zones[k]; }).concat(door);
  function pick(e) {
    const r = renderer.domElement.getBoundingClientRect();
    const p = new T.Vector2((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1);
    ray.setFromCamera(p, cam);
    const hits = ray.intersectObjects(targets, true);
    for (let i = 0; i < hits.length; i++) {
      let o = hits[i].object, vis = true, q = o;
      while (q) { if (!q.visible) vis = false; q = q.parent; }
      if (!vis && o.userData.pick !== 'cam') continue;
      if (o.userData.pick === 'cam') return { z: 'cam' };
      while (o) {
        if (o.userData.zone && S.eq[o.userData.key] === o) return { z: o.userData.zone, k: o.userData.key };
        if (S.zones[o.userData.key] === o) return { z: o.userData.key };
        o = o.parent;
      }
    }
    return null;
  }
  // o que o mouse destaca depende do nível: bancada inteira no laboratório, ensaio dentro da bancada
  function overId(h) {
    if (!h) return null;
    if (st.lv === 'lab') return 'z:' + h.z;
    if (st.lv === 'zone') return h.k && h.z === st.z ? h.k : (h.z === st.z ? null : 'z:' + h.z);
    if (st.lv === 'test') return h.k && h.k !== st.k ? h.k : null;
    return null;
  }
  function setOver(id) {
    if (over === id) return;
    over = id;
    renderer.domElement.classList.toggle('pt', !!id);
    kick();
  }
  function choose(h) {
    if (!h || intro) return;
    if (st.lv === 'lab') { if (h.k) goTest(h.k); else goZone(h.z); return; }
    if (h.k && h.k !== st.k) { goTest(h.k); return; }
    if (h.z !== st.z) goZone(h.z);
  }
  const cv = renderer.domElement;
  cv.addEventListener('pointermove', function (e) { if (!intro && !paused) setOver(overId(pick(e))); });
  cv.addEventListener('pointerleave', function () { if (!paused) setOver(null); });
  cv.addEventListener('click', function (e) { if (!paused) choose(pick(e)); });
  if ($('sh')) $('sh').addEventListener('change', function (e) {
    renderer.shadowMap.enabled = e.target.checked;
    S.scene.traverse(function (o) { if (o.material) [].concat(o.material).forEach(function (m) { m.needsUpdate = true; }); });
    kick();
  });
  if ($('again')) $('again').addEventListener('click', function () { entrance(); });
  const onReduce = function () { kick(); };
  reduce.addEventListener('change', onReduce);

  // ensaios jogáveis: cada um abre numa bancada própria, com tela de carregamento na ida e na volta.
  // A entrada acontece no mesmo clique (tela cheia e mouse preso); se os arquivos ainda não chegaram,
  // o botão espera por eles e entra em seguida.
  // tecla O: liga e desliga todas as sombras (laboratório e ensaios), para comparar os quadros por segundo
  function setShadows(on) {
    renderer.shadowMap.enabled = on;
    if ($('sh')) $('sh').checked = on;
    [S.scene].concat(Object.keys(made).map(function (k) { return made[k] && made[k]._scene; })).forEach(function (sc) {
      if (sc) sc.traverse(function (o) {
        if (o.material) [].concat(o.material).forEach(function (m) { m.needsUpdate = true; });
        if (on && o.isLight && o.shadow) o.shadow.needsUpdate = true;
      });
    });
    kick();
  }
  function onShadowKey(e) {
    if (e.ctrlKey || e.metaKey || e.altKey || (e.target && /INPUT|TEXTAREA|SELECT/.test(e.target.tagName))) return;
    if ((e.key || '').toLowerCase() === 'o') setShadows(!renderer.shadowMap.enabled);
  }
  document.addEventListener('keydown', onShadowKey);
  function enterTest(k) {
    if (!made[k]) made[k] = REG.create(k, ensCtx);
    ens = made[k];
    if (!ens) { paused = false; return; }
    setOver(null);
    paused = true;
    closeSnd();
    ens.enter(function () {
      paused = false; idle = true; sizes = {};
      syncSnd();
      resize(); kick();
      fazer.focus({ preventScroll: true });
    });
  }
  fazer.addEventListener('click', function () {
    if (!REG || paused || st.lv !== 'test') return;
    const k = st.k;
    if (REG.ready(k)) { enterTest(k); return; }
    fazer.disabled = true; fazer.textContent = 'Carregando o ensaio…';
    REG.load(k, function (ok) {
      fazer.disabled = false; fazer.textContent = 'Fazer o ensaio';
      if (ok && !gone && st.lv === 'test' && st.k === k) enterTest(k);
      else if (!ok) { msg.hidden = false; msg.textContent = 'Não foi possível abrir este ensaio agora.'; setTimeout(function () { msg.hidden = true; }, 3000); }
    });
  });

  resize();
  entrance();

  // controle de fora: trocar a cor do solo, refazer a entrada, sair e liberar tudo
  let gone = false;
  return {
    setSoil: function (cor) {
      if (gone || !cor) return;
      seed = 7;
      const g = soil.image.getContext('2d'), w = soil.image.width, h = soil.image.height;
      g.fillStyle = cor; g.fillRect(0, 0, w, h);
      g.fillStyle = 'rgba(20,33,61,.28)';
      for (let i = 0; i < 260; i++) { const r = 1.2 + rnd() * 2.6; g.beginPath(); g.ellipse(rnd() * w, rnd() * h, r, r * 0.8, 0, 0, 6.3); g.fill(); }
      soil.needsUpdate = true;
      (S.soilClones || []).forEach(function (t) { t.needsUpdate = true; });
      kick();
    },
    entrance: function () { if (!gone) entrance(); },
    get _ens() { return ens || made.amo || null; },
    destroy: function () {
      if (gone) return;
      gone = true; paused = true;
      if (raf) cancelAnimationFrame(raf); raf = 0;
      ro.disconnect();
      if (reduce.removeEventListener) reduce.removeEventListener('change', onReduce);
      clearTimeout(preT);
      if (SND && SND.leaveHome) SND.leaveHome();
      document.removeEventListener('keydown', onShadowKey);
      stage.removeEventListener('pointerdown', onFirstAudio);
      stage.removeEventListener('pointerdown', onStageSndClose);
      stage.removeEventListener('keydown', onStageKey);
      Object.keys(made).forEach(function (k) { const e = made[k]; if (e && e.destroy) try { e.destroy(); } catch (x) { /* o ensaio não tem destroy */ } });
      S.scene.traverse(function (o) {
        if (o.geometry) o.geometry.dispose();
        if (o.material) [].concat(o.material).forEach(function (m) { if (m.userData && m.userData.shared) return; if (m.map && !(m.map.userData && m.map.userData.shared)) m.map.dispose(); m.dispose(); });
      });
      renderer.dispose();
      stage.innerHTML = '';
      stage.classList.remove('ens-on', 'sky');
    }
  };
}
}
root.EduLab3D = { mount: mount };
})(typeof window !== 'undefined' ? window : this);