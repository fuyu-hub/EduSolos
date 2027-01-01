// O estúdio: mostra tudo o que há no app. O conteúdo vem de vitrine.js; aqui fica a tela.
(function (root) {
  'use strict';
  const T = root.THREE, doc = document, $ = function (id) { return doc.getElementById(id); };
  const SND = root.EduSolosSound.get(), SY = root.EduSolosSynth, MU = root.EduSolosMusica;
  function el(tag, x, pai) { const e = doc.createElement(tag); Object.keys(x || {}).forEach(function (k) { if (k === 'texto') e.textContent = x[k]; else if (k === 'classe') e.className = x[k]; else if (k === 'on') Object.keys(x.on).forEach(function (n) { e.addEventListener(n, x.on[n]); }); else e.setAttribute(k, x[k]); }); if (pai) pai.appendChild(e); return e; }
  function le(k, v) { try { return JSON.parse(root.localStorage.getItem('edusolos_estudio_' + k)) || v; } catch (e) { return v; } }
  function grava(k, v) { try { root.localStorage.setItem('edusolos_estudio_' + k, JSON.stringify(v)); } catch (e) { /* sem localStorage */ } }

  // ================================================= cena do estúdio
  const cv = $('vp'), LADO = 2;
  let renderer, ctxLost = false;
  try {
    renderer = new T.WebGLRenderer({ canvas: cv, antialias: true });
  } catch (e) {
    try { renderer = new T.WebGLRenderer({ canvas: cv, antialias: false }); } catch (e2) {
      const a = $('aviso'); if (a) { a.hidden = false; a.textContent = 'Não foi possível iniciar o WebGL neste navegador ou dispositivo.'; }
      return;
    }
  }
  cv.addEventListener('webglcontextlost', function (e) {
    e.preventDefault(); ctxLost = true;
    aviso('O contexto gráfico WebGL foi interrompido. Aguarde a restauração ou recarregue a página.');
  }, false);
  cv.addEventListener('webglcontextrestored', function () {
    ctxLost = false; aviso(null);
    if (root.EduSolosMats && root.EduSolosMats.disposeLabEnv) root.EduSolosMats.disposeLabEnv(renderer);
    if (root.EduSolosMats && root.EduSolosMats.labEnv) {
      const env = root.EduSolosMats.labEnv(T, renderer);
      if (env) { cena.environment = env; if (feito && feito.cena) feito.cena.environment = env; }
    }
    medeTela();
  }, false);
  renderer.setPixelRatio(Math.min(root.devicePixelRatio || 1, LADO)); renderer.outputEncoding = T.sRGBEncoding; renderer.toneMapping = T.ACESFilmicToneMapping; renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap;
  const ctx = root.EduSolosCatalog.createContext(T), V = root.EduSolosVitrine(ctx), num = V.num, cena = new T.Scene(), cam = new T.PerspectiveCamera(40, 1, 0.5, 9000);
  const amb = root.EduSolosMats.labEnv ? root.EduSolosMats.labEnv(T, renderer) : null; if (amb) cena.environment = amb;
  const ceu = new T.HemisphereLight(0xfdf8ef, 0x4b5563, 0.7), sol = new T.DirectionalLight(0xfff6e5, 0.9), apoio = new T.DirectionalLight(0xcfe2ff, 0.35), plana = new T.AmbientLight(0xffffff, 0);
  sol.castShadow = true; sol.shadow.mapSize.set(2048, 2048); sol.shadow.bias = -0.0004; cena.add(ceu, sol, apoio, plana);
  const grade = new T.GridHelper(400, 40, 0x7f92b5, 0x44557a), chao = new T.Mesh(new T.PlaneGeometry(4000, 4000), new T.ShadowMaterial({ opacity: 0.26 })); chao.rotation.x = -Math.PI / 2; chao.position.y = -0.02; chao.receiveShadow = true; grade.position.y = -0.04; cena.add(chao, grade);
  const palco = new T.Group(); cena.add(palco);
  // bancada de fundo da aba Na mão
  const fundoMao = new T.Group(); fundoMao.visible = false; cena.add(fundoMao);
  [[360, 4, 92, 0, 88, 0, ctx.M.granite], [356, 86, 86, 0, 43, -2, ctx.M.azulejo], [520, 260, 6, 0, 130, -49, ctx.M.wall], [520, 1, 360, 0, -0.5, 120, ctx.M.piso]].forEach(function (b) { const m = new T.Mesh(new T.BoxGeometry(b[0], b[1], b[2]), b[6]); m.position.set(b[3], b[4], b[5]); m.receiveShadow = true; fundoMao.add(m); });

  const FUNDO = { escuro: '#1c2740', claro: '#e6edf6', laboratorio: '#cfc5b3', verde: '#2f9e4f' };
  // luz: [céu, sol, apoio, plana, posição do sol]
  const LUZ = { estudio: [0.7, 0.9, 0.35, 0, [1.1, 1.7, 1.2]], laboratorio: [0.5, 0.62, 0.1, 0.06, [0.12, 2.2, 0.2]], contraluz: [0.25, 1.3, 0.12, 0, [-0.9, 0.9, -1.5]], plana: [0, 0, 0, 1.05, [1, 1, 1]] };
  const op = Object.assign({ fundo: 'escuro', luz: 'estudio', exposicao: 1, grade: true, cotas: false, escala: false }, le('opcoes', {}));
  let aba = null, atual = null, feito = null, raiz = null, caixa = new T.Box3(), tam = new T.Vector3(), maior = 20, tempo = 0, anda = true, veloz = 1, gira = false, sel = null, modo = 'normal', corte = null, aberto = 0, medindo = null, larga = false, soFav = false;
  let fav = le('favoritos', []);

  // ================================================= câmera: desliza até o alvo pedido
  const orb = { a: 0.68, p: 0.44, d: 60, t: new T.Vector3() }, alvo = { a: 0.68, p: 0.44, d: 60, t: new T.Vector3() }, casa = { a: 0.68, p: 0.44, d: 60, t: new T.Vector3() };
  function copia(a, b) { a.a = b.a; a.p = b.p; a.d = b.d; a.t.copy(b.t); }
  function poeCam() { const c = Math.cos(orb.p); cam.position.set(orb.t.x + orb.d * c * Math.sin(orb.a), orb.t.y + orb.d * Math.sin(orb.p), orb.t.z + orb.d * c * Math.cos(orb.a)); cam.lookAt(orb.t); cam.near = Math.max(0.1, orb.d / 400); cam.far = Math.max(4500, orb.d * 12); cam.updateProjectionMatrix(); }
  function enquadra(b, q) { const s = b.getSize(new T.Vector3()); b.getCenter(alvo.t); alvo.d = Math.max(3, Math.max(s.length(), 2) * (q || 1.35)); }
  const LADOS = { frente: [0, 0.02], direita: [Math.PI / 2, 0.02], topo: [0, 1.5], canto: [0.68, 0.44] };
  function lado(k) { const v = LADOS[k]; alvo.a = orb.a + Math.atan2(Math.sin(v[0] - orb.a), Math.cos(v[0] - orb.a)); alvo.p = v[1]; }

  // ================================================= abrir uma entrada
  let volta = null;   // objetos vivos (da vista geral) voltam para onde estavam
  function fecha() {
    escolhe(null); abre(0); corta(null); mostraModo('normal'); medindo = null; cv.classList.remove('mede'); limpaMedida(); SND.desliga('mesa'); SND.paraPeca(); tocando = null;
    if (volta) { volta(); volta = null; } if (feito && feito.tex && feito.tex.dispose) feito.tex.dispose();
    if (feito && feito.cena) root.EduSolosAssayRunner.disposeScene(feito.cena);
    else if (feito && !feito.vivo && raiz && root.EduSolosAssayRunner) root.EduSolosAssayRunner.disposeScene(raiz);
    while (palco.children.length) palco.remove(palco.children[0]); feito = null; raiz = null;
  }
  // põe a peça de pé na origem; devolve como desfazer
  function assenta(r, pai) {
    const g = r.g, p = g.parent, q = [g.position.clone(), g.quaternion.clone(), g.scale.clone(), g.visible], h = new T.Group(); g.visible = true; g.position.set(0, 0, 0); g.quaternion.set(0, 0, 0, 1); g.scale.set(1, 1, 1); h.add(g); h.updateMatrixWorld(true);
    const b = new T.Box3().setFromObject(h), c = b.getCenter(new T.Vector3()); if (!b.isEmpty()) g.position.set(-c.x, -b.min.y, -c.z); pai.add(h); h.updateMatrixWorld(true);
    return { h: h, solta: function () { pai.remove(h); h.remove(g); g.position.copy(q[0]); g.quaternion.copy(q[1]); g.scale.copy(q[2]); g.visible = q[3]; if (p) p.add(g); } };
  }
  function mostra(e) {
    if (!e) return;
    fecha(); atual = e; tempo = 0; $('som').hidden = e.tipo !== 'som'; $('tNome').textContent = e.nome; $('tGrupo').textContent = e.grupo; try { root.history.replaceState(null, '', '#' + e.chave); } catch (x) { /* página aberta do disco: o endereço não muda */ }
    fundoMao.visible = e.tipo === 'mao'; palco.visible = true;
    if (e.tipo === 'som') { desenhaSom(e); pontos(); barra(); ficha(); marca(); return; }
    if (e.arquivos && !root[root.EduSolosAssays.get(e.arquivos).factory]) { aviso('Abrindo o ensaio…'); root.EduSolosAssays.load(e.arquivos, function (ok) { if (atual !== e) return; if (ok) monta(e); else aviso('Não foi possível carregar este ensaio.', 4000); }); marca(); return; }
    monta(e);
  }
  function monta(e) {
    try { feito = e.monta(); } catch (x) { aviso('Este item não abriu: ' + x.message, 6000); root.console.error(x); feito = null; pontos(); barra(); ficha(); marca(); return; }
    aviso(null);
    if (e.tipo === 'cena') { raiz = feito.cena; if (amb && !raiz.environment) raiz.environment = amb; vaiPonto(feito.pontos[0], true); }
    else {
      const a = assenta(feito, palco); raiz = a.h; if (feito.vivo) volta = a.solta;
      caixa.setFromObject(raiz); caixa.getSize(tam); maior = Math.max(tam.x, tam.y, tam.z, 3);
      if (e.tipo === 'mao') poeNaMao(e); else { enquadra(caixa, e.grande ? 0.8 : 1.3); alvo.a = e.id === 'geral' ? 0.785 : 0.68; alvo.p = e.id === 'geral' ? 0.62 : 0.44; if (e.aba === 'materiais') { alvo.a = 0.12; alvo.p = 0.14; } copia(casa, alvo); copia(orb, alvo); poeCam(); }
      luz();
    }
    cotas(); escala(); pontos(); barra(); ficha(); marca();
  }
  function aviso(t, ms) { const a = $('aviso'); a.hidden = !t; a.textContent = t || ''; clearTimeout(aviso.t); if (t && ms) aviso.t = setTimeout(function () { a.hidden = true; }, ms); }

  // ---- ensaio inteiro: trechos da bancada e peças
  function olhaDe(de, para, ja) { alvo.t.set(para[0], para[1], para[2]); const x = de[0] - para[0], y = de[1] - para[1], z = de[2] - para[2], d = Math.hypot(x, y, z); alvo.a = Math.atan2(x, z); alvo.p = Math.asin(y / d); alvo.d = d; if (ja) { copia(orb, alvo); copia(casa, alvo); poeCam(); } }
  function vaiPonto(p, ja) { olhaDe(p.de, p.para, ja); }
  function pontos() { const d = $('pontos'); d.textContent = ''; if (feito && feito.pontos) feito.pontos.forEach(function (p) { el('button', { type: 'button', texto: p.nome, on: { click: function () { vaiPonto(p); } } }, d); }); }

  // ---- na mão: a câmera do jogo diante da bancada
  const eu = new T.Euler(0, 0, 0, 'YXZ'); let pose = null, olhar = -0.38;
  function poeNaMao(e) { pose = root.EduSolosPoses.get(e.pose); const g = feito.g; palco.remove(raiz); g.position.set(0, 0, 0); raiz = new T.Group(); raiz.add(g); palco.add(raiz); luz(); ajeitaMao(); }
  function ajeitaMao() { cam.fov = 58; cam.position.set(0, 158, 108); cam.rotation.set(0, 0, 0); cam.quaternion.setFromEuler(eu.set(olhar, 0, 0)); cam.near = 0.5; cam.far = 3000; cam.updateProjectionMatrix(); cam.updateMatrixWorld(true); raiz.position.set(pose[0][0], pose[0][1], pose[0][2]).applyMatrix4(cam.matrixWorld); raiz.quaternion.setFromEuler(eu.set(pose[1][0], pose[1][1], pose[1][2])); }

  // ================================================= aparência
  function luz() {
    const l = LUZ[op.luz], m = Math.max(maior, 30); ceu.intensity = l[0]; sol.intensity = l[1]; apoio.intensity = l[2]; plana.intensity = l[3]; sol.position.set(l[4][0] * m, l[4][1] * m, l[4][2] * m); apoio.position.set(-m, m * 0.7, -m * 0.8);
    const c = sol.shadow.camera, h = m * 1.1; c.left = c.bottom = -h; c.right = c.top = h; c.near = 1; c.far = m * 6; c.updateProjectionMatrix(); renderer.toneMappingExposure = 0.98 * op.exposicao;
    if (atual && atual.tipo === 'mao') { sol.position.set(90, 320, 220); c.left = c.bottom = -200; c.right = c.top = 200; c.far = 700; c.updateProjectionMatrix(); }
    cena.background = new T.Color(atual && atual.tipo === 'mao' ? FUNDO.laboratorio : FUNDO[op.fundo]); const solto = !(atual && (atual.tipo === 'mao' || atual.grande)); chao.visible = solto; grade.visible = solto && op.grade; const k = Math.max(0.1, Math.min(4, Math.pow(10, Math.round(Math.log10(maior / 40))))); grade.scale.set(k, 1, k); grava('opcoes', op);
  }
  // normal, argila (só a forma), arame e raio X
  const argila = new T.MeshStandardMaterial({ color: 0xc3cad4, roughness: 0.85 }), arame = new T.MeshBasicMaterial({ color: 0x9fd0ff, wireframe: true }), raio = new T.MeshBasicMaterial({ color: 0x8fc7ff, transparent: true, opacity: 0.16, depthWrite: false, side: T.DoubleSide }), original = new Map();
  function malhas(f) { if (raiz) raiz.traverse(function (o) { if (o.isMesh && !(o.userData && o.userData.estudio)) f(o); }); }
  function mostraModo(m) { modo = m; original.forEach(function (v, o) { o.material = v; }); original.clear(); if (m === 'normal' || !raiz) return; const q = { argila: argila, arame: arame, raio: raio }[m]; malhas(function (o) { original.set(o, o.material); o.material = q; }); }
  // corte: um plano que esconde metade; o verso das faces aparece para se ver por dentro
  const plano = new T.Plane(), verso = new Map();
  function corta(c) {
    corte = c; renderer.clippingPlanes = c ? [plano] : []; if (!c) { verso.forEach(function (s, m) { m.side = s; m.needsUpdate = true; }); verso.clear(); return; }
    const n = { x: [-1, 0, 0], y: [0, -1, 0], z: [0, 0, -1] }[c.eixo]; plano.normal.set(n[0], n[1], n[2]); plano.constant = caixa.min[c.eixo] + (caixa.max[c.eixo] - caixa.min[c.eixo]) * c.u + 0.001;
    if (!verso.size) malhas(function (o) { [].concat(o.material).forEach(function (m) { if (m && !verso.has(m) && m.side !== T.DoubleSide) { verso.set(m, m.side); m.side = T.DoubleSide; m.needsUpdate = true; } }); });
  }
  // abrir: afasta as partes do centro, para ver como a peça é montada
  const lugar = new Map();
  function abre(u) {
    aberto = u; lugar.forEach(function (p, o) { o.position.copy(p); }); lugar.clear(); if (!u || !raiz) return;
    raiz.updateMatrixWorld(true); const c = caixa.getCenter(new T.Vector3()), b = new T.Box3(), v = new T.Vector3(), i = new T.Matrix4(), l = [];
    malhas(function (o) { b.setFromObject(o); if (!b.isEmpty()) l.push([o, b.getCenter(new T.Vector3()).sub(c).multiplyScalar(u * 1.6)]); });
    l.forEach(function (q) { if (lugar.has(q[0].parent)) return; lugar.set(q[0], q[0].position.clone()); i.copy(q[0].parent.matrixWorld).invert(); v.copy(q[1]).transformDirection(i).multiplyScalar(q[1].length()); const e = new T.Vector3().setFromMatrixScale(q[0].parent.matrixWorld); q[0].position.add(v.divide(e)); });
  }

  // ---- cotas, escala de comparação e régua
  function rotulo(t, h) { const c = doc.createElement('canvas'); c.width = 384; c.height = 96; const g = c.getContext('2d'); g.fillStyle = 'rgba(20,33,61,.92)'; g.fillRect(0, 0, 384, 96); g.fillStyle = '#ffffff'; g.font = '600 52px Outfit, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, 192, 50); const s = new T.Sprite(new T.SpriteMaterial({ map: new T.CanvasTexture(c), depthTest: false, transparent: true })); s.scale.set(h * 4, h, 1); s.renderOrder = 20; s.userData.estudio = true; return s; }
  function traco(a, b, cor) { const l = new T.Line(new T.BufferGeometry().setFromPoints([a, b]), new T.LineBasicMaterial({ color: cor || 0xffc83d, depthTest: false, transparent: true })); l.renderOrder = 19; return l; }
  function cm(v) { return v >= 100 ? num(v / 100, 2) + ' m' : v < 1 ? num(v * 10, 1) + ' mm' : num(v, 1) + ' cm'; }
  const gCota = new T.Group(), gEsc = new T.Group(), gMed = new T.Group(); cena.add(gCota, gEsc);
  function vazio(g) {
    if (root.EduSolosAssayRunner && root.EduSolosAssayRunner.disposeScene) root.EduSolosAssayRunner.disposeScene(g);
    while (g.children.length) g.remove(g.children[0]);
  }
  function cotas() {
    vazio(gCota); if (!op.cotas || !raiz || !atual || atual.tipo !== 'peca') return;
    const a = caixa.min, b = caixa.max, f = maior * 0.08, h = maior * 0.055, P = function (x, y, z) { return new T.Vector3(x, y, z); };
    [[P(a.x, a.y, b.z + f), P(b.x, a.y, b.z + f), tam.x], [P(b.x + f, a.y, a.z), P(b.x + f, a.y, b.z), tam.z], [P(b.x + f, a.y, b.z + f), P(b.x + f, b.y, b.z + f), tam.y]].forEach(function (q) { const r = rotulo(cm(q[2]), h); r.position.addVectors(q[0], q[1]).multiplyScalar(0.5); gCota.add(traco(q[0], q[1]), r); });
  }
  // ao lado de quê: uma pessoa de 1,70 m para o que é grande, uma moeda de 1 real para o que cabe na mão
  function escala() {
    vazio(gEsc); if (!op.escala || !raiz || !atual || atual.tipo !== 'peca') return;
    const m = new T.MeshStandardMaterial({ color: 0x7fa8d8, roughness: 0.8 }), poe = function (geo, x, y, z) { const o = new T.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = true; gEsc.add(o); return o; }, x = caixa.min.x - 1;
    if (maior > 60) { const c = x - 40; poe(new T.SphereGeometry(11, 24, 18), c, 159, 0); poe(new T.CylinderGeometry(19, 14, 58, 24), c, 117, 0).scale.z = 0.6; [-9, 9].forEach(function (d) { poe(new T.CylinderGeometry(8, 6, 88, 18), c + d, 44, 0); }); [-23, 23].forEach(function (d) { poe(new T.CylinderGeometry(4.5, 3.6, 62, 14), c + d, 114, 0); }); const r = rotulo('1,70 m', 14); r.position.set(c, 184, 0); gEsc.add(r); }
    else { const o = poe(new T.CylinderGeometry(1.35, 1.35, 0.2, 40), x - 1.8, 0.1, caixa.max.z); m.color.set(0xd8b04a); m.metalness = 0.7; m.roughness = 0.35; const r = rotulo('Moeda de R$ 1', Math.max(0.7, maior * 0.05)); r.position.set(o.position.x, 1.6 + maior * 0.03, o.position.z); gEsc.add(r); }
  }
  function limpaMedida() { vazio(gMed); if (gMed.parent) gMed.parent.remove(gMed); }
  function mede(p) {
    if (!medindo.length || medindo.length === 2) { limpaMedida(); medindo = []; (feito.cena || cena).add(gMed); }
    medindo.push(p.clone()); const r = orb.d * 0.006, b = new T.Mesh(new T.SphereGeometry(r, 16, 12), new T.MeshBasicMaterial({ color: 0xffc83d, depthTest: false, transparent: true })); b.position.copy(p); b.renderOrder = 21; b.raycast = function () {}; gMed.add(b);
    if (medindo.length === 2) { const d = medindo[0].distanceTo(medindo[1]), t = rotulo(cm(d), orb.d * 0.035); t.position.addVectors(medindo[0], medindo[1]).multiplyScalar(0.5); gMed.add(traco(medindo[0], medindo[1]), t); aviso('Distância: ' + cm(d), 5000); } else aviso('Clique no segundo ponto.', 4000);
  }

  // ================================================= partes: escolher, isolar, esconder
  const GEO = { Box: 'Caixa', Cylinder: 'Cilindro', Sphere: 'Esfera', Lathe: 'Torneado', Torus: 'Anel', Extrude: 'Recorte', Plane: 'Plano', Cone: 'Cone', Circle: 'Disco', Tube: 'Tubo', Ring: 'Coroa', Shape: 'Recorte plano', Buffer: 'Malha' };
  let destaque = null; const escondidas = new Set();
  function nomeDe(o) { if (o.name) return o.name.replace(/_/g, ' '); const g = (o.geometry && o.geometry.type || '').replace(/(Buffer)?Geometry$/, ''); return GEO[g] || GEO.Buffer; }
  function pecaDe(o) { if (feito && feito.pecas) for (let p = o; p; p = p.parent) { const q = feito.pecas.filter(function (x) { return x.g === p; })[0]; if (q) return q; } return null; }
  function escolhe(o) { if (destaque) { if (destaque.parent) destaque.parent.remove(destaque); if (destaque.geometry) destaque.geometry.dispose(); if (destaque.material) destaque.material.dispose(); destaque = null; } sel = o || null; if (o) { destaque = new T.BoxHelper(o, 0xffc83d); destaque.material.depthTest = false; destaque.material.transparent = true; destaque.raycast = function () {}; (feito.cena || cena).add(destaque); } }
  function esconde(o, v) { o.visible = !v; if (v) escondidas.add(o); else escondidas.delete(o); }
  function todasVisiveis() { escondidas.forEach(function (o) { o.visible = true; }); escondidas.clear(); }
  function isola(o) { todasVisiveis(); malhas(function (m) { for (let p = m; p; p = p.parent) if (p === o) return; if (m.visible) esconde(m, true); }); }
  const raioC = new T.Raycaster(), v2 = new T.Vector2();
  function acerta(e) { const r = cv.getBoundingClientRect(); v2.set((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2); raioC.setFromCamera(v2, cam); if (!raiz) return null; return raioC.intersectObject(raiz, true).filter(function (h) { if (!h.object.isMesh || (h.object.userData && h.object.userData.ns)) return false; for (let p = h.object; p; p = p.parent) if (!p.visible) return false; return !corte || plano.distanceToPoint(h.point) >= 0; })[0] || null; }

  // ================================================= painel da direita
  function secao(t) { const s = el('section', {}, $('ficha')); if (t) el('h2', { texto: t }, s); return s; }
  function linhas(s, l) { const d = el('dl', {}, s); l.forEach(function (q) { el('dt', { texto: q[0] }, d); el('dd', { texto: q[1] }, d); }); }
  function regua(s, nome, min, max, passo, v, txt, f) { const l = el('label', {}, s), n = el('span', { texto: nome }, l), i = el('input', { type: 'range', min: min, max: max, step: passo, 'aria-label': nome }, l), o = el('output', { texto: txt(v) }, l); i.value = v; i.addEventListener('input', function () { const x = parseFloat(i.value); o.textContent = txt(x); f(x); }); return n && i; }
  function escolha(s, nome, mapa, v, f) { const l = el('label', {}, s); l.style.gridTemplateColumns = '92px 1fr'; el('span', { texto: nome }, l); const c = el('select', { 'aria-label': nome }, l); Object.keys(mapa).forEach(function (k) { el('option', { value: k, texto: mapa[k] }, c); }); c.value = v; c.addEventListener('change', function () { f(c.value); }); }
  function conta(o) { let m = 0, t = 0; o.traverse(function (q) { if (!q.isMesh || !q.geometry) return; const g = q.geometry, n = g.index ? g.index.count : g.attributes.position ? g.attributes.position.count : 0; m++; t += Math.floor(Math.min(n, g.drawRange.count) / 3) * (q.isInstancedMesh ? q.count : 1); }); return [m, t]; }
  function ficha() {
    const f = $('ficha'); f.textContent = ''; if (!atual) return;
    const s = secao('Ficha'), n = raiz ? conta(raiz) : null, l = atual.ficha.slice();
    if (atual.tipo === 'peca' && raiz && !atual.grande) l.push(['Largura', cm(tam.x)], ['Profundidade', cm(tam.z)], ['Altura', cm(tam.y)]); if (n) l.push(['Malhas', n[0].toLocaleString('pt-BR')], ['Triângulos', n[1].toLocaleString('pt-BR')]); if (feito && feito.pecas) l.push(['Peças que se pegam', String(feito.pecas.filter(function (p) { return p.solta; }).length)]);
    if (atual.musica) { const p = MU.peca(atual.musica); l.push(['Duração', Math.floor(p.dur / 60) + ' min ' + Math.round(p.dur % 60) + ' s'], ['Notas', String(p.notas.length)], ['Silêncio depois', p.pausa + ' s']); }
    linhas(s, l);
    if (atual.tipo === 'som') return;
    if (sel) {
      const q = secao('Parte escolhida'), m = [].concat(original.get(sel) || sel.material || [])[0], b = new T.Box3().setFromObject(sel).getSize(new T.Vector3()), pc = pecaDe(sel), k = m && Object.keys(ctx.M).filter(function (x) { return ctx.M[x] === m; })[0], g = pc ? pc.g : sel;
      linhas(q, [['Forma', nomeDe(sel)]].concat(pc ? [['Peça', pc.nome]] : [], [['Tamanho', cm(b.x) + ' × ' + cm(b.z) + ' × ' + cm(b.y)]], m && m.color ? [['Cor', '#' + m.color.getHexString()]] : [], k ? [['Material', V.acha('materiais:' + k).nome]] : []));
      const d = el('div', { classe: 'bt' }, q); [['Isolar', function () { isola(g); ficha(); }], ['Esconder', function () { esconde(sel, true); escolhe(null); ficha(); }], ['Aproximar', function () { enquadra(new T.Box3().setFromObject(g), 1.5); }]].forEach(function (x) { el('button', { type: 'button', texto: x[0], on: { click: x[1] } }, d); }); if (k) el('button', { type: 'button', texto: 'Ver material', on: { click: function () { vai('materiais:' + k); } } }, d);
    }
    if (escondidas.size) { const q = secao(null); el('button', { type: 'button', texto: 'Mostrar as ' + escondidas.size + ' escondidas', on: { click: function () { todasVisiveis(); ficha(); } } }, el('div', { classe: 'bt' }, q)); }
    if (atual.tipo === 'mao') { fichaMao(); return; }
    if (atual.tipo === 'peca') {
      const t = secao('Por dentro'); regua(t, 'Abrir', 0, 1, 0.02, aberto, function (v) { return Math.round(v * 100) + ' %'; }, function (v) { anda = false; abre(v); barra(); });
      escolha(t, 'Cortar', { '': 'Sem corte', x: 'Pela largura', y: 'Pela altura', z: 'Pela profundidade' }, corte ? corte.eixo : '', function (v) { corta(null); if (v) corta({ eixo: v, u: 0.5 }); ficha(); }); if (corte) regua(t, 'Posição', 0, 1, 0.01, corte.u, function (v) { return Math.round(v * 100) + ' %'; }, function (v) { corte.u = v; corta(corte); });
      const lz = secao('Luz e fundo'); escolha(lz, 'Luz', { estudio: 'Estúdio', laboratorio: 'Laboratório', contraluz: 'Contraluz', plana: 'Sem sombra' }, op.luz, function (v) { op.luz = v; luz(); }); escolha(lz, 'Fundo', { escuro: 'Escuro', claro: 'Claro', laboratorio: 'Parede do laboratório', verde: 'Verde para recorte' }, op.fundo, function (v) { op.fundo = v; luz(); }); regua(lz, 'Exposição', 0.4, 1.8, 0.05, op.exposicao, function (v) { return num(v, 2); }, function (v) { op.exposicao = v; luz(); });
    }
    const pt = feito && feito.pecas ? feito.pecas.map(function (p) { return [p.g, p.nome]; }) : (function () { const r = []; malhas(function (o) { if (r.length < 160) r.push([o, nomeDe(o)]); }); return r; })();
    if (!pt.length || atual.grande) return;
    const ar = el('div', { classe: 'arvore' }, secao(feito.pecas ? 'Peças na bancada' : 'Partes'));
    pt.forEach(function (p) { const d = el('div', {}, ar), c = el('input', { type: 'checkbox', 'aria-label': 'Mostrar ' + p[1] }, d); c.checked = p[0].visible; c.addEventListener('change', function () { esconde(p[0], !c.checked); }); const b = el('button', { type: 'button', texto: p[1], on: { click: function () { escolhe(p[0]); if (feito.pecas) enquadra(new T.Box3().setFromObject(p[0]), 2.4); ficha(); } } }, d); if (sel === p[0]) b.setAttribute('aria-current', 'true'); });
  }
  function fichaMao() {
    const s = secao('Posição na mão'), k = atual.pose, muda = function () { root.EduSolosPoses.set(k, pose[0], pose[1]); ajeitaMao(); }, f = function (v) { return num(v, 1); }, g = function (v) { return Math.round(v * 57.3) + '°'; };
    if (feito && feito.falta) el('p', { texto: 'Esta peça só existe dentro do ensaio; não há modelo avulso para mostrar.' }, s);
    [['Para a direita', -25, 32], ['Para cima', -32, 5], ['Distância', -72, -14]].forEach(function (q, i) { regua(s, q[0], q[1], q[2], 0.5, pose[0][i], f, function (v) { pose[0][i] = v; muda(); }); }); ['Inclinar', 'Girar', 'Rolar'].forEach(function (n, i) { regua(s, n, -3.14, 3.14, 0.02, pose[1][i], g, function (v) { pose[1][i] = v; muda(); }); }); regua(s, 'Olhar', -1, 0.3, 0.02, olhar, g, function (v) { olhar = v; ajeitaMao(); });
    el('p', { texto: 'O que mudar aqui vale só nesta tela. Copie a linha para guardar no jogo.' }, s);
    el('button', { type: 'button', texto: 'Copiar a linha', on: { click: function () { const t = k + ': { offset: [' + pose[0].map(function (v) { return +v.toFixed(1); }).join(', ') + '], rot: [' + pose[1].map(function (v) { return +v.toFixed(2); }).join(', ') + '] }'; if (root.navigator.clipboard && root.navigator.clipboard.writeText) root.navigator.clipboard.writeText(t).then(function () { aviso('Copiado: ' + t, 4000); }).catch(function () { aviso('Não foi possível copiar automaticamente: ' + t, 6000); }); else aviso('Linha: ' + t, 6000); } } }, el('div', { classe: 'bt' }, s));
  }

  // ================================================= barra de baixo
  function barra() {
    const b = $('barra'); b.textContent = ''; if (!atual || atual.tipo === 'som') return; const g = function () { return el('div', {}, b); }, bt = function (p, t, f, on, dica) { const x = el('button', { type: 'button', texto: t, title: dica || t, on: { click: function () { f(); barra(); } } }, p); if (on != null) x.setAttribute('aria-pressed', String(!!on)); return x; };
    if (feito && feito.anima) { const a = g(); bt(a, anda ? 'Pausar' : 'Animar', function () { anda = !anda; if (anda && aberto) { abre(0); ficha(); } }, null, 'Espaço'); [[0.25, '¼×'], [1, '1×'], [2, '2×']].forEach(function (v) { bt(a, v[1], function () { veloz = v[0]; }, veloz === v[0], 'Velocidade'); }); }
    if (atual.tipo !== 'mao') {
      const v = g(); if (atual.tipo === 'peca') [['Frente', 'frente', 1], ['Lado', 'direita', 2], ['Topo', 'topo', 3], ['Canto', 'canto', 4]].forEach(function (q) { bt(v, q[0], function () { lado(q[1]); }, null, 'Tecla ' + q[2]); }); bt(v, 'Enquadrar', function () { copia(alvo, casa); }, null, 'Tecla F'); if (atual.tipo === 'peca') bt(v, 'Girar', function () { gira = !gira; }, gira, 'Gira sozinho');
      const m = g(); [['Normal', 'normal'], ['Argila', 'argila'], ['Arame', 'arame'], ['Raio X', 'raio']].forEach(function (q) { bt(m, q[0], function () { const c = corte; corta(null); mostraModo(q[1]); if (c) corta(c); }, modo === q[1]); });
    }
    const d = g(); if (atual.tipo === 'peca') { if (!atual.grande) { bt(d, 'Cotas', function () { op.cotas = !op.cotas; cotas(); luz(); }, op.cotas); bt(d, 'Comparar', function () { op.escala = !op.escala; escala(); luz(); }, op.escala, 'Moeda ou pessoa ao lado'); } bt(d, 'Grade', function () { op.grade = !op.grade; luz(); }, op.grade, 'Tecla G'); }
    if (atual.tipo !== 'mao') bt(d, 'Régua', function () { medindo = medindo ? null : []; limpaMedida(); cv.classList.toggle('mede', !!medindo); if (medindo) aviso('Clique em dois pontos.', 4000); }, !!medindo, 'Mede entre dois pontos'); bt(d, 'Foto', foto, null, 'Salva a vista em PNG');
  }
  function foto() { desenha(); cv.toBlob(function (b) { if (!b) return; const a = el('a', { href: URL.createObjectURL(b), download: (atual.id + '.png').replace(/[^\w.-]/g, '_') }); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 4000); }); }

  // ================================================= sons: a onda, ou as notas da música
  let tocando = null;
  function desenhaSom(e) {
    const c = $('onda'), g = c.getContext('2d'), W = c.width, H = c.height; g.clearRect(0, 0, W, H); $('bOuve').textContent = 'Ouvir';
    if (e.musica) { const p = MU.peca(e.musica), COR = { violao: '#d98f4e', piano: '#ffc83d', kalimba: '#8fd3c7', baixo: '#7f92e8', colchao: 'rgba(143,170,214,.45)', chocalho: '#9fb0cb', zabumba: '#e07a6a' }; p.notas.forEach(function (n) { g.fillStyle = COR[n[1]]; g.globalAlpha = 0.35 + 0.65 * n[3]; g.fillRect(n[0] / p.dur * W, H - (n[2] - 28) / 60 * H, n[1] === 'colchao' ? 6 / p.dur * W : Math.max(5, 0.5 / p.dur * W), 9); }); g.globalAlpha = 1; return; }
    const x = SY.render(e.som, 0), n = Math.max(1, Math.floor(x.length / W)); let m = 0.05; for (let i = 0; i < x.length; i++) m = Math.max(m, Math.abs(x[i])); g.fillStyle = '#ffc83d'; for (let k = 0; k < W; k++) { let a = 0; for (let i = k * n; i < (k + 1) * n && i < x.length; i++) a = Math.max(a, Math.abs(x[i])); const h = Math.max(2, a / m * H * 0.9); g.fillRect(k, (H - h) / 2, 1, h); }
  }
  function ouve() {
    const e = atual; if (!e || e.tipo !== 'som') return; SND.wake();
    if (tocando === e) { tocando = null; SND.desliga('mesa'); SND.paraPeca(); $('bOuve').textContent = 'Ouvir'; return; }
    SND.paraPeca(); if (e.musica) { SND.tocaPeca(e.musica); tocando = e; } else if (SY.CAT[e.som].loop) { SND.liga('mesa', e.som, { ramp: /bomba|dispersor|motor/.test(e.som) ? 0.8 : 0 }); tocando = e; } else SND.toca(e.som);
    if (tocando === e) $('bOuve').textContent = 'Parar';
  }
  $('bOuve').addEventListener('click', ouve);

  // ================================================= lista, busca, favoritos e galeria
  const mini = {}, fila = [], RT = new T.WebGLRenderTarget(256, 192), camM = new T.PerspectiveCamera(36, 4 / 3, 0.5, 9000), miniPx = new Uint8Array(256 * 192 * 4), miniCn = doc.createElement('canvas'); miniCn.width = 256; miniCn.height = 192; RT.texture.encoding = T.sRGBEncoding;
  // uma miniatura por vez, nos intervalos, com a mesma luz do estúdio
  function miniatura() {
    const e = fila.shift(); if (!e || mini[e.chave]) return; mini[e.chave] = 'x';
    let a = null, g = null, r = null;
    const some = [palco, grade, gCota, gEsc, fundoMao, chao].filter(function (o) { return o.visible; }), f = cena.background, p = renderer.clippingPlanes;
    try {
      r = e.monta(); g = new T.Group(); a = assenta(r, g); cena.add(g); some.forEach(function (o) { o.visible = false; });
      const b = new T.Box3().setFromObject(a.h), s = b.getSize(new T.Vector3()), c = b.getCenter(new T.Vector3()), d = Math.max(s.length() * 1.55, 3); camM.position.set(c.x + d * 0.52, c.y + d * 0.42, c.z + d * 0.74); camM.near = d / 50; camM.far = d * 6; camM.lookAt(c); camM.updateProjectionMatrix();
      renderer.clippingPlanes = []; cena.background = new T.Color('#22304b'); renderer.setRenderTarget(RT); renderer.render(cena, camM); renderer.readRenderTargetPixels(RT, 0, 0, 256, 192, miniPx);
      const q = miniCn.getContext('2d'), im = q.createImageData(256, 192); for (let y = 0; y < 192; y++) im.data.set(miniPx.subarray((191 - y) * 1024, (192 - y) * 1024), y * 1024); q.putImageData(im, 0, 0); mini[e.chave] = miniCn.toDataURL('image/jpeg', 0.82);
      const i = doc.querySelector('[data-chave="' + e.chave + '"] i'); if (i) { const n = el('img', { src: mini[e.chave], alt: '' }); i.parentNode.replaceChild(n, i); }
    } catch (x) { /* mantém placeholder em caso de falha */ }
    finally {
      renderer.setRenderTarget(null); renderer.clippingPlanes = p; cena.background = f; some.forEach(function (o) { o.visible = true; });
      if (g) cena.remove(g);
      if (a) a.solta();
      if (r && !r.vivo && r.g && root.EduSolosAssayRunner && root.EduSolosAssayRunner.disposeScene) root.EduSolosAssayRunner.disposeScene(r.g);
      if (r && r.tex && r.tex.dispose) r.tex.dispose();
    }
  }
  function lista() {
    const L = $('lista'), t = V.limpa($('q').value.trim()), ja = {}, grpOrd = {}; L.textContent = ''; fila.length = 0; let n = 0, onde = null;
    aba.itens.forEach(function (x, idx) { if (!(x.grupo in grpOrd)) grpOrd[x.grupo] = idx; });
    aba.itens.filter(function (e) { return (!t || t.split(/\s+/).every(function (p) { return e.busca.indexOf(p) >= 0; })) && (!soFav || fav.indexOf(e.chave) >= 0); }).sort(function (a, b) { return grpOrd[a.grupo] - grpOrd[b.grupo]; }).forEach(function (e) {
      if (!ja[e.grupo]) { const h = el('h2', {}, L); el('span', { texto: e.grupo }, h); ja[e.grupo] = el('span', { texto: '0' }, h); onde = el('div', { classe: 'grade' }, L); }
      ja[e.grupo].textContent = String(+ja[e.grupo].textContent + 1); n++;
      const b = el('button', { type: 'button', classe: 'it', 'data-chave': e.chave, on: { click: function () { if (larga) galeria(false); mostra(e); } } }, onde), m = mini[e.chave];
      if (e.tipo === 'peca' && !e.grande) { if (m && m !== 'x') el('img', { src: m, alt: '' }, b); else { const i = el('i', {}, b); if (e.cor) i.style.background = e.cor; fila.push(e); } } el('span', { texto: e.nome }, b);
      const s = el('b', { texto: fav.indexOf(e.chave) >= 0 ? '★' : '☆', title: 'Favorito' }, b); s.classList.toggle('on', fav.indexOf(e.chave) >= 0); s.addEventListener('click', function (ev) { ev.stopPropagation(); const i = fav.indexOf(e.chave); if (i < 0) fav.push(e.chave); else fav.splice(i, 1); grava('favoritos', fav); s.textContent = i < 0 ? '★' : '☆'; s.classList.toggle('on', i < 0); });
    });
    if (!n) el('p', { classe: 'vazio', texto: soFav ? 'Nenhum favorito nesta aba. Clique na estrela de um item para guardar.' : 'Nada com esse nome nesta aba.' }, L); marca();
  }
  function marca() { [].forEach.call(doc.querySelectorAll('.it'), function (b) { const s = atual && b.getAttribute('data-chave') === atual.chave; if (s) { b.setAttribute('aria-current', 'true'); if (b.scrollIntoView) b.scrollIntoView({ block: 'nearest' }); } else b.removeAttribute('aria-current'); }); }
  function galeria(v) { larga = v; $('app').classList.toggle('larga', v); $('bGal').setAttribute('aria-pressed', String(v)); medeTela(); }
  function vaiAba(id, sem) { aba = V.abas.filter(function (a) { return a.id === id; })[0]; [].forEach.call($('abas').children, function (b) { b.setAttribute('aria-selected', String(b.getAttribute('data-aba') === id)); }); $('q').value = ''; lista(); if (!sem) mostra(aba.itens[0]); }
  function vai(ch) { const e = V.acha(ch); if (!e) return false; if (!aba || aba.id !== e.aba) vaiAba(e.aba, true); mostra(e); return true; }
  function passo(d) { const l = [].map.call(doc.querySelectorAll('.it'), function (b) { return b.getAttribute('data-chave'); }), i = l.indexOf(atual && atual.chave); if (l.length) mostra(V.acha(l[(i + d + l.length) % l.length])); }
  V.abas.forEach(function (a) { el('button', { type: 'button', role: 'tab', 'data-aba': a.id, texto: a.nome, on: { click: function () { if (larga && a.tipo !== 'peca') galeria(false); vaiAba(a.id); } } }, $('abas')); });
  $('q').addEventListener('input', lista); $('bFav').addEventListener('click', function () { soFav = !soFav; $('bFav').setAttribute('aria-pressed', String(soFav)); lista(); }); $('bGal').addEventListener('click', function () { galeria(!larga); });

  // ================================================= mouse e teclado
  let arr = null;
  cv.addEventListener('contextmenu', function (e) { e.preventDefault(); });
  cv.addEventListener('pointerdown', function (e) { cv.setPointerCapture(e.pointerId); arr = { x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, leva: e.button === 2 || e.button === 1 || e.shiftKey, foi: false }; cv.classList.add('arrasta'); });
  cv.addEventListener('pointermove', function (e) {
    if (!arr) return; const dx = e.clientX - arr.x, dy = e.clientY - arr.y; arr.x = e.clientX; arr.y = e.clientY; if (Math.hypot(e.clientX - arr.x0, e.clientY - arr.y0) > 4) arr.foi = true; if (!arr.foi || (atual && atual.tipo === 'mao')) return;
    if (arr.leva) { const k = alvo.d * 0.0013, v = new T.Vector3(-dx * k, dy * k, 0).applyQuaternion(cam.quaternion); alvo.t.add(v); } else { alvo.a -= dx * 0.007; alvo.p = Math.max(-1.45, Math.min(1.54, alvo.p + dy * 0.007)); }
  });
  function larga_(e) { const a = arr; arr = null; cv.classList.remove('arrasta'); if (!a || a.foi || !e || a.leva || !raiz) return; const h = acerta(e); if (medindo) { if (h) mede(h.point); return; } escolhe(h ? h.object : null); ficha(); }
  cv.addEventListener('pointerup', larga_); cv.addEventListener('pointercancel', function () { larga_(null); });
  cv.addEventListener('dblclick', function (e) { const h = acerta(e); if (h) { alvo.t.copy(h.point); alvo.d *= 0.6; } });
  cv.addEventListener('wheel', function (e) { e.preventDefault(); alvo.d = Math.max(1.5, Math.min(6000, alvo.d * Math.exp(e.deltaY * 0.0012))); }, { passive: false });
  const TECLA = { arrowdown: function () { passo(1); }, arrowright: function () { passo(1); }, arrowup: function () { passo(-1); }, arrowleft: function () { passo(-1); }, 1: function () { lado('frente'); }, 2: function () { lado('direita'); }, 3: function () { lado('topo'); }, 4: function () { lado('canto'); }, f: function () { copia(alvo, casa); }, g: function () { op.grade = !op.grade; luz(); barra(); }, h: function () { if (sel) { esconde(sel, true); escolhe(null); ficha(); } }, i: function () { if (sel) { isola(sel); ficha(); } }, escape: function () { escolhe(null); todasVisiveis(); medindo = null; cv.classList.remove('mede'); limpaMedida(); ficha(); barra(); }, ' ': function () { if (atual && atual.tipo === 'som') ouve(); else { anda = !anda; barra(); } }, '/': function () { $('q').focus(); } };
  doc.addEventListener('keydown', function (e) { if (e.ctrlKey || e.metaKey || e.altKey || (e.target && /INPUT|SELECT|TEXTAREA/.test(e.target.tagName))) return; const f = TECLA[e.key.toLowerCase()]; if (!f || (e.key === ' ' && e.target && e.target.tagName === 'BUTTON')) return; e.preventDefault(); f(); });

  function safeDecode(s) { try { return decodeURIComponent(s || ''); } catch (x) { return ''; } }
  function medeTela() { const r = $('palco').getBoundingClientRect(), w = Math.max(1, Math.floor(r.width)), h = Math.max(1, Math.floor(r.height)); renderer.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); }
  root.addEventListener('resize', medeTela); root.addEventListener('hashchange', function () { const c = safeDecode(root.location.hash.slice(1)); if (!atual || c !== atual.chave) vai(c); });
  function desenha() { if (ctxLost) return; renderer.render(feito && feito.cena ? feito.cena : cena, cam); }
  let ant = 0;
  function quadro(t) {
    root.requestAnimationFrame(quadro); const dt = Math.min(0.05, (t - ant) / 1000 || 0.016); ant = t; if (ctxLost || doc.hidden) return; if (!atual || atual.tipo === 'som') { miniatura(); return; }
    if (feito && feito.anima && anda && !aberto) { tempo += dt * veloz; feito.anima(tempo, dt * veloz); }
    if (atual.tipo !== 'mao') { if (gira && !arr) alvo.a += dt * 0.45; const k = 1 - Math.exp(-dt * 11); orb.a += (alvo.a - orb.a) * k; orb.p += (alvo.p - orb.p) * k; orb.d += (alvo.d - orb.d) * k; orb.t.lerp(alvo.t, k); cam.fov = 40; poeCam(); }
    if (destaque) destaque.update(); desenha(); if (!arr) miniatura();
  }
  medeTela(); if (!vai(safeDecode((root.location.hash || '').slice(1)))) vaiAba('modelos'); root.requestAnimationFrame(quadro);
  root.EduSolosEstudio = { V: V, vai: vai, atual: function () { return atual; }, feito: function () { return feito; }, abre: abre, corta: corta, modo: mostraModo, quadro: quadro, escolhe: escolhe, isola: isola, todas: todasVisiveis, ficha: ficha, op: op, cotas: cotas, escala: escala, caixa: caixa, malhas: malhas, mede: function (a, b) { medindo = []; mede(a); mede(b); return medindo[0].distanceTo(medindo[1]); } };
})(window);
