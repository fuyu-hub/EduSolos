// Laboratório de ensaios do EduSolos em 3D, para montar em qualquer contêiner.
// Uso: const lab = EduLab3D.mount(elemento, { soil: { cor: '#b5623a' }, fill: true });
//      lab.setSoil('#7a6f66'); lab.destroy();
// Precisa, antes: three.min.js (r128), world.js, o motor dos ensaios (engine/) e o registro (ensaios/registry.js).
// Os arquivos de cada ensaio (ensaios/<id>/) vêm sob demanda pelo registro.
// fill: o palco ocupa a altura do pai, sem proporção fixa, e o ensaio aberto cobre a janela.
// page: procura também os controles de fora do palco pela id (sombras, repetir a entrada, quadros por segundo).
(function (root) {
const MARKUP = "<p class=\"sr\">Laboratório de Mecânica dos Solos com quatro bancadas e uma porta para o campo. Preparação da amostra, na bancada encostada na parede da esquerda: amostragem, identificação tátil-visual e umidade por métodos rápidos (speedy, álcool e frigideira). Caracterização: massa específica dos grãos, limites de liquidez e plasticidade, peneiramento e sedimentação. Compactação: Proctor e Índice de Suporte Califórnia. Água, deformação e resistência: permeabilidade, adensamento, expansão e colapso, cisalhamento direto. No campo, fora do prédio e com o corte do terreno à mostra: sondagem SPT, frasco de areia sobre um aterro e instrumentação de campo.</p>\n  <div class=\"msg\" data-lab=\"msg\">Carregando o laboratório 3D…</div>\n  <div class=\"tt\" data-lab=\"tt\" aria-live=\"polite\"><small data-lab=\"tt-s\"></small><b data-lab=\"tt-b\">Laboratório de ensaios</b></div>\n  <div class=\"pins\" data-lab=\"labels\"></div>\n  <div class=\"dock off\" data-lab=\"dock\" role=\"navigation\" aria-label=\"Setores e ensaios\"></div>\n  <div class=\"nav\"><button data-lab=\"back\" type=\"button\" hidden>Voltar</button><div class=\"snd-w\" data-lab=\"snd-w\" hidden><button data-lab=\"snd\" class=\"snd\" type=\"button\" aria-label=\"Som do laboratório\" aria-haspopup=\"true\" aria-expanded=\"false\" title=\"Som\"><svg class=\"i-on\" width=\"20\" height=\"20\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M11 5 6 9H3v6h3l5 4V5z\"/><path d=\"M15.5 8.5a5 5 0 0 1 0 7\"/><path d=\"M18.5 5.5a9 9 0 0 1 0 13\"/></svg><svg class=\"i-off\" width=\"20\" height=\"20\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M11 5 6 9H3v6h3l5 4V5z\"/><path d=\"m22 9-6 6\"/><path d=\"m16 9 6 6\"/></svg></button><div class=\"snd-p\" data-lab=\"snd-p\" hidden role=\"region\" aria-label=\"Opções de som\"><button type=\"button\" data-lab-som=\"musica\" aria-pressed=\"true\">Música</button><label>Volume<input type=\"range\" min=\"0\" max=\"100\" step=\"5\" data-lab-vol></label><button type=\"button\" data-lab-som=\"sala\" aria-pressed=\"true\">Ambiente</button><button type=\"button\" data-lab-som=\"sons\" aria-pressed=\"true\">Efeitos</button></div></div></div>\n  <button class=\"arr prev\" data-lab=\"zprev\" type=\"button\" hidden><svg width=\"26\" height=\"26\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.6\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"m15 5-7 7 7 7\"/></svg></button>\n  <button class=\"arr next\" data-lab=\"znext\" type=\"button\" hidden><svg width=\"26\" height=\"26\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.6\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"m9 5 7 7-7 7\"/></svg></button>\n  <div class=\"steps\" data-lab=\"steps\" hidden>\n    <button data-lab=\"fazer\" class=\"go\" type=\"button\" hidden>Fazer o ensaio</button>\n    <button data-lab=\"prev\" type=\"button\">Ensaio anterior</button>\n    <button data-lab=\"next\" type=\"button\">Próximo ensaio</button>\n  </div>";
function mount(stage, opt) {
  opt = opt || {};
  stage.classList.add('stage', 'lab3d');
  if (opt.fill) stage.classList.add('fill');
  // celular e tablet: o aviso, e nada de 3D
  const AP = window.EduSolosAparelho; if (AP && !AP.serve()) { AP.aviso(stage); return { destroy: function () { stage.innerHTML = ''; stage.classList.remove('so-pc'); }, setSoil: function () {} }; }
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

  let renderer;
  try {
    renderer = new T.WebGLRenderer({ antialias: true });
  } catch (e) {
    try { renderer = new T.WebGLRenderer({ antialias: false }); } catch (e2) {
      msg.hidden = false;
      msg.textContent = 'Não foi possível iniciar o WebGL neste navegador ou dispositivo.';
      return null;
    }
  }
  // resolução e sombras vêm do modo de gráficos (Menu → Gráficos), o mesmo da vista geral e dos ensaios
  const G = window.EduSolosGraficos || null;
  // para medir o custo das sombras: abrir a página com ?sombras=0 desliga todas (laboratório e ensaios)
  try { if (/[?&]sombras=0\b/.test(root.location.search || '')) window.EduSolosSombrasOff = true; } catch (e) { /* sem location */ }
  if (G) G.aplica(T, renderer, []);
  else {
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = !window.EduSolosSombrasOff;
    renderer.shadowMap.type = T.PCFSoftShadowMap;
  }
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
  let gone = false;
  // ensaios jogáveis: os do registro; cada um é criado na primeira entrada e fica guardado até o destroy()
  const REG = window.EduSolosAssays && opt.ensaio !== false ? window.EduSolosAssays : null;
  const SND = window.EduSolosSound ? window.EduSolosSound.get() : null;
  const sndW = $('snd-w'), sndB = $('snd'), sndP = $('snd-p');
  function syncSnd() {
    if (!SND || !sndB || !sndP) return;
    const any = SND.get('musica') || SND.get('sala') || SND.get('sons');
    sndB.classList.toggle('off', !any);
    const v = sndP.querySelector('[data-lab-vol]'); if (v) v.value = Math.round(SND.volume() * 100);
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
    const vol = sndP.querySelector('[data-lab-vol]');
    if (vol) { vol.value = Math.round(SND.volume() * 100); vol.addEventListener('input', function () { SND.enterHome(); SND.volume(vol.value / 100); }); vol.addEventListener('change', function () { SND.ui(); }); }
    // há navegador que só libera o som no fim do clique: tenta também no pointerup e no click
    stage.addEventListener('pointerdown', onFirstAudio, { once: true });
    stage.addEventListener('pointerup', onFirstAudio, { once: true });
    stage.addEventListener('click', onFirstAudio, { once: true });
    stage.addEventListener('pointerdown', onStageSndClose);
  }
  const made = {};
  let ens = null;   // o ensaio aberto (ou o último que abriu)
  const ensCtx = { T: T, B: B, kit: S.kit, bb: S.bb, labOpt: LABOPT, renderer: renderer, stage: stage, reduce: reduce };
  // pré-carrega os ensaios só quando a conexão permite: com economia de dados ou rede lenta, cada um vem quando for aberto
  const net = root.navigator && root.navigator.connection;
  const poupa = !!(net && (net.saveData || /(^|-)2g$|^3g$/.test(net.effectiveType || '')));
  const preT = REG && !poupa ? setTimeout(function () { REG.list().forEach(function (d) { REG.preload(d.id); }); }, 1200) : 0;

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
  const zprev = $('zprev'), znext = $('znext');
  const fazer = $('fazer');
  const fpsEl = $('fps') || { textContent: '' };
  const ttS = $('tt-s'), ttB = $('tt-b');

  // dock fixo inferior (cards fora da cena 3D) + pinos discretos ancorados nos equipamentos
  const box = $('labels');
  const dock = $('dock');
  const lab = {};
  const pins = {};
  function mk(id, cls, badge, strong, span, fn) {
    // Card fixo no dock
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'dc ' + cls;
    b.innerHTML = '<i class="num" aria-hidden="true"></i><span class="txt"><strong></strong><span></span></span>';
    b.querySelector('.num').textContent = badge;
    b.querySelector('strong').textContent = strong;
    b.querySelector('.txt span').textContent = span;
    b.hidden = true;
    b.addEventListener('click', fn);
    b.addEventListener('mouseenter', function () { setOver(id); });
    b.addEventListener('mouseleave', function () { setOver(null); });
    b.addEventListener('focus', function () { setOver(id); });
    b.addEventListener('blur', function () { setOver(null); });
    dock.appendChild(b);
    lab[id] = b;

    // Pino minimalista ancorado no 3D (sem haste nem desvio de colisão)
    const p = document.createElement('button');
    p.type = 'button'; p.className = 'pin off ' + cls;
    p.textContent = badge;
    p.setAttribute('data-tip', strong);
    p.setAttribute('aria-label', strong);
    p.tabIndex = -1; p.setAttribute('aria-hidden', 'true');
    p.addEventListener('click', fn);
    p.addEventListener('mouseenter', function () { setOver(id); });
    p.addEventListener('mouseleave', function () { setOver(null); });
    box.appendChild(p);
    pins[id] = p;
  }
  ZONES.forEach(function (z, idx) {
    const n = TESTS.filter(function (t) { return S.zoneOf[t[0]] === z[0]; }).length;
    mk('z:' + z[0], 'zn', String(idx + 1), z[1], n + ' ensaios', function () { goZone(z[0]); });
  });
  TESTS.forEach(function (t) {
    mk(t[0], 'ts', String(tnum[t[0]]), t[1], 'Ver o ensaio', function () { goTest(t[0]); });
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
          if (c.userData) delete c.userData.shared;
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
    [[zprev, -1, 'Bancada anterior: '], [znext, 1, 'Próxima bancada: ']].forEach(function (q) {
      q[0].hidden = lv !== 'zone';
      if (lv === 'zone') { const t = q[2] + zname[zoneAt(q[1])]; q[0].title = t; q[0].setAttribute('aria-label', t); }
    });
    fazer.hidden = !(lv === 'test' && REG && REG.has(s.k));
    go(instant);
  }
  // setas dos lados: andam entre as bancadas (e o campo), em volta
  function zoneAt(d) {
    const i = ZONES.findIndex(function (z) { return z[0] === st.z; });
    return ZONES[(i + d + ZONES.length) % ZONES.length][0];
  }
  zprev.addEventListener('click', function () { goZone(zoneAt(-1)); });
  znext.addEventListener('click', function () { goZone(zoneAt(1)); });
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
    view = null;
    go(true);
  }
  const ro = new ResizeObserver(resize); ro.observe(stage);
  if (document.fonts) document.fonts.ready.then(function () { kick(); });

  // etiquetas acompanham a câmera
  const pv = new T.Matrix4();
  const vv = new T.Vector3();
  function setHide(el, hide) {
    if (el.classList.contains('off') === hide) return;
    el.classList.toggle('off', hide);
    el.tabIndex = hide ? -1 : 0;
    if (hide) el.setAttribute('aria-hidden', 'true'); else el.removeAttribute('aria-hidden');
  }
  // ponto 3D de ancoragem do pino de cada equipamento (topo central, sem desvio de colisão)
  const eqPt = {};
  Object.keys(S.tv).forEach(function (k) {
    const p = S.tv[k].slice(0, 8);
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9, z0 = 1e9, z1 = -1e9;
    p.forEach(function (a) { x0 = Math.min(x0, a[0]); x1 = Math.max(x1, a[0]); y0 = Math.min(y0, a[1]); y1 = Math.max(y1, a[1]); z0 = Math.min(z0, a[2]); z1 = Math.max(z1, a[2]); });
    const zt = Math.max(z0, 0);
    eqPt[k] = [(x0 + x1) / 2, (y0 + y1) / 2, z1 + Math.min(18, Math.max(8, (z1 - zt) * 0.14))];
    if (z1 - zt > 150) {
      let top = null, tz = -1e9;
      S.eq[k].traverse(function (o) {
        if (!o.isMesh) return;
        const q = S.bb([o]); if (q.length < 8) return;
        const m = Math.max(q[0][2], q[1][2]);
        if (m > tz) { tz = m; top = q; }
      });
      if (top) eqPt[k] = [(top[0][0] + top[7][0]) / 2, (top[0][1] + top[7][1]) / 2, tz + 8];
    }
  });
  function scr(a) {
    vv.set(a[0], a[2], a[1]).applyMatrix4(pv);
    return [(vv.x + 1) / 2 * W, (1 - vv.y) / 2 * H];
  }
  const prevPv = new Float32Array(16);
  let prevPvOk = false, prevPlaceW = 0, prevPlaceH = 0, prevLv = '', prevZ = null, prevIntro = false, prevTv = -1, prevOver = undefined;
  function place() {
    pv.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse);
    const e = pv.elements;
    let same = prevPvOk && prevPlaceW === W && prevPlaceH === H && prevLv === st.lv && prevZ === st.z && prevIntro === !!intro && prevTv === tv && prevOver === over;
    if (same) {
      for (let i = 0; i < 16; i++) { if (e[i] !== prevPv[i]) { same = false; break; } }
    }
    if (same) return;
    for (let i = 0; i < 16; i++) prevPv[i] = e[i];
    prevPvOk = true; prevPlaceW = W; prevPlaceH = H; prevLv = st.lv; prevZ = st.z; prevIntro = !!intro; prevTv = tv; prevOver = over;

    const showDock = !intro && tv >= 0.85 && (st.lv === 'lab' || st.lv === 'zone');
    dock.hidden = st.lv === 'test';
    dock.classList.toggle('off', !showDock);

    function sync(id, anchor, on) {
      const card = lab[id];
      const pin = pins[id];
      const active = over === id;
      card.hidden = !on;
      card.classList.toggle('on', active);
      const hidePin = !on || !showDock || !anchor;
      if (hidePin) {
        setHide(pin, true);
        pin.classList.remove('on');
        return;
      }
      const p = scr(anchor);
      const out = p[0] < 16 || p[0] > W - 16 || p[1] < 16 || p[1] > H - 76;
      if (out) {
        setHide(pin, true);
        pin.classList.remove('on');
        return;
      }
      pin.style.left = p[0].toFixed(1) + 'px';
      pin.style.top = p[1].toFixed(1) + 'px';
      setHide(pin, false);
      pin.classList.toggle('on', active);
    }

    ZONES.forEach(function (z) { sync('z:' + z[0], S.zoneAnchors[z[0]], st.lv === 'lab'); });
    TESTS.forEach(function (t) { sync(t[0], eqPt[t[0]], st.lv === 'zone' && S.zoneOf[t[0]] === st.z); });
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
  const bgLab = new T.Color('#8ea0ac'), bgSky = new T.Color('#cfe6f3'), bg = new T.Color();
  // tudo anda pelo relógio, não pelo número de quadros: a mesma animação leva
  // o mesmo tempo num monitor de 60 Hz ou de 144 Hz
  let lastT = 0, idle = true, extOn = null, paused = false, ctxLost = false;   // null: o primeiro quadro já aplica a visibilidade do campo
  function kick() { if (!raf && !ctxLost && !gone) raf = requestAnimationFrame(frame); }
  function onContextLost(e) {
    e.preventDefault();
    ctxLost = true;
    if (raf) { cancelAnimationFrame(raf); raf = 0; }
    msg.hidden = false;
    msg.textContent = 'O contexto gráfico WebGL foi interrompido. Aguarde a restauração ou recarregue a página.';
  }
  function onContextRestored() {
    ctxLost = false;
    msg.hidden = true;
    if (MT && MT.disposeLabEnv) MT.disposeLabEnv(renderer);
    if (MT && MT.labEnv) {
      const env = MT.labEnv(renderer);
      if (env) S.scene.environment = env;
    }
    idle = true;
    if (!paused) {
      resize();
      kick();
    }
  }
  renderer.domElement.addEventListener('webglcontextlost', onContextLost, false);
  renderer.domElement.addEventListener('webglcontextrestored', onContextRestored, false);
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
  const _pickV2 = new T.Vector2();
  const door = S.scene.children.filter(function (o) { return o.userData.pick === 'cam'; });
  const targets = Object.keys(S.zones).map(function (k) { return S.zones[k]; }).concat(door);
  function pick(e) {
    const r = renderer.domElement.getBoundingClientRect();
    _pickV2.set((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1);
    ray.setFromCamera(_pickV2, cam);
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
    if (st.lv === 'lab') { goZone(h.z); return; }
    if (st.lv === 'zone') {
      if (h.z !== st.z) { goZone(h.z); return; }
      if (h.k && h.k !== st.k) goTest(h.k);
      return;
    }
    if (h.k && h.k !== st.k) { goTest(h.k); return; }
    if (h.z !== st.z) goZone(h.z);
  }
  const cv = renderer.domElement;
  let moveRaf = 0, lastMoveEv = null;
  cv.addEventListener('pointermove', function (e) {
    if (intro || paused) return;
    lastMoveEv = e;
    if (!moveRaf) {
      moveRaf = requestAnimationFrame(function () {
        moveRaf = 0;
        if (!intro && !paused && !gone && lastMoveEv) setOver(overId(pick(lastMoveEv)));
      });
    }
  });
  cv.addEventListener('pointerleave', function () { lastMoveEv = null; if (!paused) setOver(null); });
  cv.addEventListener('click', function (e) { if (!paused) choose(pick(e)); });
  const shEl = $('sh'), againEl = $('again');
  const onShChange = function (e) { setShadows(e.target.checked); };
  const onAgainClick = function () { entrance(); };
  if (shEl) shEl.addEventListener('change', onShChange);
  if (againEl) againEl.addEventListener('click', onAgainClick);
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
  // modo de gráficos: aplica já na vista geral (mapas de sombra incluídos) e de novo quando o menu de um ensaio ou o Automático mudar
  function onGraficos() { if (gone || !G) return; G.aplica(T, renderer, [S.scene]); if (!paused) { resize(); kick(); } }
  if (G) { G.aplica(T, renderer, [S.scene]); G.addEventListener('muda', onGraficos); }
  function onShadowKey(e) {
    if (e.ctrlKey || e.metaKey || e.altKey || (e.target && /INPUT|TEXTAREA|SELECT/.test(e.target.tagName))) return;
    if ((e.key || '').toLowerCase() === 'o') setShadows(!renderer.shadowMap.enabled);
  }
  document.addEventListener('keydown', onShadowKey);
  function enterTest(k) {
    // cada ensaio traz uma sala inteira: só um fica na memória (o progresso já recomeçava a cada entrada)
    stage._keepFull = true;
    Object.keys(made).forEach(function (q) { if (q !== k && made[q]) { made[q].destroy(); delete made[q]; } });
    stage._keepFull = false;
    if (!made[k]) made[k] = REG.create(k, ensCtx);
    ens = made[k];
    if (!ens) { paused = false; return; }
    setOver(null);
    paused = true;
    closeSnd();
    ens.enter(function () {
      paused = false; idle = true;
      syncSnd();
      resize(); kick();
      fazer.focus({ preventScroll: true });
    });
  }
  let loadingAssay = null;
  function openAssayById(k) {
    if (gone || !REG || !REG.has(k) || loadingAssay === k) return;
    if (REG.ready(k)) { enterTest(k); return; }
    loadingAssay = k;
    REG.load(k, function (ok) {
      if (loadingAssay === k) loadingAssay = null;
      if (gone) return;
      if (ok) enterTest(k);
      else { msg.hidden = false; msg.textContent = 'Não foi possível abrir este ensaio agora.'; setTimeout(function () { if (!gone) msg.hidden = true; }, 3000); }
    });
  }
  ensCtx.openNext = openAssayById;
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
      if (moveRaf) cancelAnimationFrame(moveRaf); moveRaf = 0;
      ro.disconnect();
      if (reduce.removeEventListener) reduce.removeEventListener('change', onReduce);
      clearTimeout(preT);
      if (SND && SND.leaveHome) SND.leaveHome();
      document.removeEventListener('keydown', onShadowKey);
      if (shEl) shEl.removeEventListener('change', onShChange);
      if (againEl) againEl.removeEventListener('click', onAgainClick);
      stage.removeEventListener('pointerdown', onFirstAudio);
      stage.removeEventListener('pointerup', onFirstAudio);
      stage.removeEventListener('click', onFirstAudio);
      stage.removeEventListener('pointerdown', onStageSndClose);
      if (G) G.removeEventListener('muda', onGraficos);
      stage.removeEventListener('keydown', onStageKey);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost, false);
      renderer.domElement.removeEventListener('webglcontextrestored', onContextRestored, false);
      Object.keys(made).forEach(function (k) { const e = made[k]; if (e && e.destroy) try { e.destroy(); } catch (x) { /* o ensaio não tem destroy */ } });
      const TEX_SLOTS = ['map', 'roughnessMap', 'metalnessMap', 'normalMap', 'bumpMap', 'emissiveMap', 'alphaMap'];
      S.scene.traverse(function (o) {
        if (o.geometry && !(o.geometry.userData && o.geometry.userData.shared)) o.geometry.dispose();
        if (o.material) [].concat(o.material).forEach(function (m) {
          if (!m || (m.userData && m.userData.shared)) return;
          for (let i = 0; i < TEX_SLOTS.length; i++) {
            const tx = m[TEX_SLOTS[i]];
            if (tx && !(tx.userData && tx.userData.shared) && tx.dispose) tx.dispose();
          }
          m.dispose();
        });
      });
      if (soil && soil.dispose) soil.dispose();
      if (grass && grass.dispose) grass.dispose();
      if (dial && dial.dispose) dial.dispose();
      if (MT && MT.disposeLabEnv) MT.disposeLabEnv(renderer);
      renderer.dispose();
      stage.innerHTML = '';
      stage.classList.remove('ens-on', 'sky');
    }
  };
}
}
root.EduLab3D = { mount: mount };
})(typeof window !== 'undefined' ? window : this);