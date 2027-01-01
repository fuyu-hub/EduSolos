// Registro dos ensaios jogáveis do EduSolos. O laboratório 3D (lab3d.js) mostra "Fazer o ensaio"
// só para os ensaios registrados aqui, e cria cada um na primeira vez que alguém entra nele
// (os arquivos já vêm carregados em segundo plano logo depois de a página abrir).
//
// Cada entrada:
//   n          nome do ensaio
//   files      scripts do ensaio, carregados sob demanda (o motor, em engine/, já vem na página)
//   factory    nome da função global que o último arquivo define: factory(ctx) devolve { enter, exit, destroy }
//   soilConfig o solo ou os solos que o ensaio usa (veja engine/soil.js, resolve)
//
// Para pôr um ensaio novo: crie ensaios/<nome>/ (uma palavra inteira, ex.: limites/)
// e registre aqui com o id do laboratório (o mesmo de TESTS em lab3d.js, como 'tat' ou 'umi').
(function (root) {
  const REG = {};
  const loading = {};

  function register(id, def) { REG[id] = Object.assign({ id: id }, REG[id] || {}, def); }
  function has(id) { return !!REG[id]; }
  function get(id) { return REG[id] || null; }
  function list() { return Object.keys(REG).map(function (k) { return REG[k]; }); }
  function ready(id) { const d = REG[id]; return !!(d && root[d.factory]); }

  // carrega os scripts do ensaio, em ordem, a partir da pasta da página; cb(true) quando a função existe
  function load(id, cb) {
    const d = REG[id];
    if (!d) { cb(false); return; }
    if (ready(id)) { cb(true); return; }
    if (loading[id]) { loading[id].push(cb); return; }
    loading[id] = [cb];
    const files = (d.files || []).slice();
    function done(ok) { const q = loading[id] || []; delete loading[id]; q.forEach(function (f) { f(ok); }); }
    // todos de uma vez: o navegador baixa em paralelo e executa na ordem (async=false)
    if (!files.length) { done(ready(id)); return; }
    let left = files.length, failed = false;
    const els = [];
    function cleanup() { els.forEach(function (el) { if (el.parentNode) el.parentNode.removeChild(el); }); els.length = 0; }
    files.forEach(function (f) {
      const sEl = document.createElement('script');
      sEl.src = f;
      sEl.async = false;
      sEl.onload = function () {
        if (failed) return;
        if (--left === 0) {
          const ok = ready(id);
          if (!ok) cleanup();
          done(ok);
        }
      };
      sEl.onerror = function () { if (!failed) { failed = true; cleanup(); done(false); } };
      els.push(sEl);
      document.head.appendChild(sEl);
    });
  }
  // carrega antes de alguém clicar, para a entrada acontecer no mesmo clique (tela cheia e mouse preso)
  function preload(id) { if (REG[id] && !ready(id)) load(id, function () {}); }

  // cria uma instância do ensaio; quem guarda e destrói é o laboratório que a criou.
  // ctx vem do laboratório ({ T, B, kit, bb, renderer, stage, reduce })
  function create(id, ctx) {
    const d = REG[id];
    if (!d || !ready(id)) return null;
    return root[d.factory](Object.assign({ soilConfig: d.soilConfig }, ctx));
  }

  register('amo', {
    n: 'Amostragem e preparação',
    files: [
      'ensaios/amostragem/scene.js',
      'ensaios/amostragem/estufa.js',
      'ensaios/amostragem/preparo.js',
      'ensaios/amostragem/guia.js',
      'ensaios/amostragem/rules.js',
      'ensaios/amostragem/notebook.js',
      'ensaios/amostragem/index.js'
    ],
    factory: 'EduSolosEnsaioAmo',
    // amostra padrão curada: abre direto com a areia argilosa, que serve a todas as porções da preparação
    soilConfig: { modo: 'padrao', solo: 'areia_argilosa', opcoes: ['areia_argilosa'] }
  });
  register('tat', {
    n: 'Identificação tátil-visual',
    files: [
      'ensaios/tatil/scene.js',
      'ensaios/tatil/rules.js',
      'ensaios/tatil/notebook.js',
      'ensaios/tatil/lupa.js',
      'ensaios/tatil/index.js'
    ],
    factory: 'EduSolosEnsaioTat',
    // três solos contrastantes ao mesmo tempo, como no vídeo de referência: viram as amostras cegas A, B e C
    soilConfig: { modo: 'conjunto', solos: ['arenoso', 'siltoso', 'argiloso'] }
  });
  register('umi', {
    n: 'Umidade por métodos rápidos',
    files: [
      'ensaios/umidade/scene.js',
      'ensaios/umidade/espatula.js',
      'ensaios/umidade/speedy.js',
      'ensaios/umidade/fogo.js',
      'ensaios/umidade/guia.js',
      'ensaios/umidade/rules.js',
      'ensaios/umidade/notebook.js',
      'ensaios/umidade/index.js'
    ],
    factory: 'EduSolosEnsaioUmi',
    // a mesma areia argilosa úmida nos três métodos; a referência é a umidade em estufa dela (W0)
    soilConfig: { modo: 'padrao', solo: 'areia_argilosa', opcoes: ['areia_argilosa'] }
  });
  register('pic', {
    n: 'Massa específica dos grãos',
    files: [
      'ensaios/picnometro/scene.js',
      'ensaios/picnometro/rules.js',
      'ensaios/picnometro/notebook.js',
      'ensaios/picnometro/index.js'
    ],
    factory: 'EduSolosEnsaioPic',
    // amostra seca ao ar passante na peneira 2,0 mm (ABNT NBR 17212:2025)
    soilConfig: { modo: 'padrao', solo: 'areia_argilosa', opcoes: ['areia_argilosa'] }
  });
  register('lim', {
    n: 'Limites de liquidez e plasticidade',
    files: [
      'ensaios/limites/scene.js',
      'ensaios/limites/liquidez.js',
      'ensaios/limites/plasticidade.js',
      'ensaios/limites/umidade.js',
      'ensaios/limites/guia.js',
      'ensaios/limites/rules.js',
      'ensaios/limites/notebook.js',
      'ensaios/limites/index.js'
    ],
    factory: 'EduSolosEnsaioLim',
    // a parte do ensaio 1 que passou em 0,42 mm (LL 32, LP 19)
    soilConfig: { modo: 'padrao', solo: 'areia_argilosa', opcoes: ['areia_argilosa'] }
  });

  register('pen', {
    n: 'Granulometria por peneiramento',
    files: ['scene', 'lote', 'pesagem', 'guia', 'rules', 'notebook', 'index'].map(function (f) { return 'ensaios/peneiramento/' + f + '.js'; }),
    factory: 'EduSolosEnsaioPen',
    // 1 kg da amostra seca ao ar do ensaio 1, com a curva do perfil
    soilConfig: { modo: 'padrao', solo: 'areia_argilosa', opcoes: ['areia_argilosa'] }
  });

  register('sed', {
    n: 'Sedimentação',
    files: ['contas', 'scene', 'leituras', 'preparo', 'guia', 'rules', 'notebook', 'index'].map(function (f) { return 'ensaios/sedimentacao/' + f + '.js'; }),
    factory: 'EduSolosEnsaioSed',
    // o que passou em 2,0 mm no ensaio 6; a parte fina da curva está em soil.js (fina)
    soilConfig: { modo: 'padrao', solo: 'areia_argilosa', opcoes: ['areia_argilosa'] }
  });

  register('pc', {
    n: 'Compactação Proctor',
    files: ['contas', 'scene', 'molde', 'solo', 'guia', 'rules', 'notebook', 'index'].map(function (f) { return 'ensaios/compactacao/' + f + '.js'; }),
    factory: 'EduSolosEnsaioPc',
    // 3 kg do ensaio 1, passados em 4,8 mm e secos ao ar; a curva de exemplo está em soil.js (comp)
    soilConfig: { modo: 'padrao', solo: 'areia_argilosa', opcoes: ['areia_argilosa'] }
  });

  register('cbr', {
    n: 'Índice de Suporte Califórnia',
    files: ['contas', 'scene', 'molde', 'expansao', 'penetracao', 'guia', 'rules', 'notebook', 'index'].map(function (f) { return 'ensaios/cbr/' + f + '.js'; }),
    factory: 'EduSolosEnsaioCbr',
    // o mesmo solo do ensaio 8, na umidade ótima dele; a resistência dos cinco corpos de prova está em ensaios/cbr/contas.js
    soilConfig: { modo: 'padrao', solo: 'areia_argilosa', opcoes: ['areia_argilosa'] }
  });

  const ORDER = ['amo', 'tat', 'umi', 'pic', 'lim', 'pen', 'sed', 'pc', 'cbr'];
  function nextOf(id) {
    const idx = ORDER.indexOf(id);
    if (idx < 0 || idx >= ORDER.length - 1) return null;
    const nxt = REG[ORDER[idx + 1]];
    return nxt ? { id: nxt.id, n: nxt.n } : null;
  }

  root.EduSolosAssays = { register: register, has: has, get: get, list: list, ready: ready, load: load, preload: preload,
    create: create, nextOf: nextOf };
})(this);
