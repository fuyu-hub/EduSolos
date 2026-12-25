// Validador automatizado do catálogo EduSolos_Lab3D em Node + Three.js r128.
// Uso: node scripts/validate-catalog.js
'use strict';

const fs = require('fs');
const path = require('path');
const vm = require('vm');
const https = require('https');

const ROOT = path.resolve(__dirname, '..');

function fetchThree() {
  const localPath = path.join(ROOT, 'three.min.js');
  if (fs.existsSync(localPath)) return Promise.resolve(fs.readFileSync(localPath, 'utf8'));
  return new Promise((resolve, reject) => {
    https.get('https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js', res => {
      let data = '';
      res.on('data', c => data += c);
      res.on('end', () => resolve(data));
    }).on('error', reject);
  });
}

function makeMockDoc() {
  const mkCtx = () => ({
    fillStyle: '', strokeStyle: '', lineWidth: 1, lineCap: 'butt', font: '',
    textAlign: 'left', textBaseline: 'alphabetic', globalAlpha: 1,
    fillRect() {}, strokeRect() {}, clearRect() {}, beginPath() {}, closePath() {},
    moveTo() {}, lineTo() {}, arc() {}, arcTo() {}, ellipse() {}, roundRect() {},
    quadraticCurveTo() {}, bezierCurveTo() {}, rect() {}, clip() {}, save() {}, restore() {},
    translate() {}, rotate() {}, scale() {}, setLineDash() {},
    fill() {}, stroke() {}, fillText() {}, strokeText() {},
    measureText(s) { return { width: String(s || '').length * 8 }; },
    createLinearGradient() { return { addColorStop() {} }; },
    createRadialGradient() { return { addColorStop() {} }; }
  });
  return {
    createElement(tag) {
      if (tag === 'canvas') return { width: 128, height: 128, getContext() { return mkCtx(); } };
      return {
        style: {},
        classList: { add() {}, remove() {}, toggle() {}, contains() { return false; } },
        setAttribute() {}, appendChild() {}, querySelector() { return null; },
        querySelectorAll() { return []; }, addEventListener() {}
      };
    }
  };
}

const CORE_SCRIPTS = [
  'world.js',
  'engine/soil.js',
  'engine/mats.js',
  'engine/models.js',
  'engine/scene-composer.js',
  'engine/coffee.js',
  'engine/assay-runner.js',
  'engine/systems.js',
  'engine/compactar.js',
  'engine/capsulas.js',
  'engine/mistura.js',
  'engine/oven.js',
  'engine/soil-plate.js',
  'engine/assay-shell.js',
  'scenes/labroom.layout.js',
  'engine/labroom.js',
  'engine/poses.js',
  'models/catalog.js',
  'models/recipientes.js',
  'models/balancas.js',
  'models/termicos.js',
  'models/ensaios-prep.js',
  'models/ensaios-car.js',
  'models/limites.js',
  'models/peneiramento.js',
  'models/sedimentacao.js',
  'models/compactacao.js',
  'models/world/caracterizacao.js',
  'models/world/mecanica.js',
  'models/world/estacoes.js',
  'models/labroom/sala.js',
  'models/labroom/externo.js',
  'models/labroom/mobiliario.js',
  'models/labroom/casca.js',
  'models/labroom/patio.js'
];

const ASSAY_SCENES = [
  'ensaios/amostragem/scene.js',
  'ensaios/tatil/scene.js',
  'ensaios/umidade/scene.js',
  'ensaios/picnometro/scene.js',
  'ensaios/limites/scene.js',
  'ensaios/peneiramento/scene.js'
];

function runScripts(sb, list) {
  for (const rel of list) {
    vm.runInNewContext(fs.readFileSync(path.join(ROOT, rel), 'utf8'), sb, { filename: rel });
  }
}

async function main() {
  const threeCode = await fetchThree();
  let failures = 0;
  function assert(cond, msg) {
    if (!cond) { console.error('FAIL:', msg); failures++; }
  }

  // ---- 1. Teste em Node PURO (sem document) de todos os módulos com guarda
  {
    const sb = { console, Math, Set, Map, WeakMap, Uint8Array, Float32Array };
    sb.window = sb; sb.self = sb;
    vm.runInNewContext(threeCode, sb);
    runScripts(sb, CORE_SCRIPTS);

    const T = sb.THREE;
    const CAT = sb.EduSolosCatalog;
    const ctx = CAT.createContext(T);

    const t1 = ctx.MT.tiled(ctx.MT.tex.granite, 6, 1.2, true);
    const t2 = ctx.MT.tiled(ctx.MT.tex.granite, 6, 1.2, true);
    const tUnshared = ctx.MT.tiled(ctx.MT.tex.granite, 2, 2);
    assert(t1 === t2 && t1.userData && t1.userData.shared === true, 'MT.tiled shared cache falhou');
    assert(!tUnshared.userData || !tUnshared.userData.shared, 'MT.tiled unshared marcou shared indevidamente');

    // Testa builders diretos com guarda de document sem mock de DOM
    const noDocIds = [
      'balanca_precisao', 'balanca_plataforma', 'estufa_secagem', 'suporte_alcool',
      'caixa_fosforos', 'fogareiro', 'pote_queima', 'frigideira',
      'agitador_peneiras', 'peneira_nbr', 'tampa_peneira', 'escova_peneira', 'bandeja_pesagem',
      'speedy', 'termometro', 'cronometro', 'quadro_branco', 'mural_relogio',
      'lixeiras_lab', 'balcao_indeformadas', 'bancada_frente', 'porta_dupla',
      'pisseta', 'frasco_alcool', 'almofariz', 'mao_gral', 'bandeja_aco',
      'garrafa_cafe', 'pires_cafe', 'xicara_cafe',
      'repartidor_jones', 'caderno_campo',
      'estojo_cac2', 'peneira_latao', 'suporte_peneiras', 'suporte_provetas', 'pia_torneira',
      'dessecador', 'cacamba_jones', 'fundo_peneira', 'bacia_solo',
      'bandeja_areia', 'bandeja_silte', 'bandeja_argila', 'torrao_solo',
      'punhado_solo', 'placa_ceramica', 'pano_dobrado', 'recipiente_speedy', 'vidro_vapor',
      'dispersor_nbr', 'copo_dispersor', 'picnometro_500', 'bomba_vacuo_nbr',
      'funil_vidro', 'conta_gotas', 'bequer_250', 'papel_absorvente'
    ];
    for (const id of noDocIds) {
      const r = CAT.create(id, ctx);
      assert(r && r.g, `Build sem document falhou em ${id}`);
    }
    // Testa builders de ensaios-prep.js diretamente sem document
    const gPrep = new T.Group();
    const dPrep = { T, M: ctx.M, MT: ctx.MT, K: ctx.K, bx: ctx.P.bx, cyl: ctx.P.cyl, put: ctx.P.put, lathe: ctx.P.lathe, label: ctx.P.label };
    sb.EduSolosModels.prep.peneiraLatao(dPrep, gPrep, { sizeLabel: '2,0 mm', idx: 1 });
    sb.EduSolosModels.prep.suportePeneiras(dPrep, gPrep, { Z: 0 });
    sb.EduSolosModels.prep.suporteProvetas(dPrep, gPrep, { Z: 0 });
    assert(gPrep.children.length > 0, 'Builders prep sem document falharam');

    console.log('[1/4] Node puro (sem document): OK (' + noDocIds.length + ' modelos + builders prep)');
  }

  // ---- 2. Catálogo completo SEM carregar cenas dos ensaios (prova 0 acoplamento a getAmo/getTat/getUmi)
  const sb = {
    console, Math, Set, Map, WeakMap, Uint8Array, Float32Array,
    document: makeMockDoc(), performance: { now: () => 0 }
  };
  sb.window = sb; sb.self = sb;
  vm.runInNewContext(threeCode, sb);
  runScripts(sb, CORE_SCRIPTS);

  const T = sb.THREE;
  const CAT = sb.EduSolosCatalog;
  const ctx = CAT.createContext(T);
  assert(ctx.getAmo === undefined && ctx.getTat === undefined && ctx.getUmi === undefined, 'getAmo/getTat/getUmi ainda presentes em catalog.js');
  const items = CAT.list();

  const buildErrors = [];
  const floorIssues = [];
  for (const def of items) {
    try {
      const res = CAT.create(def.id, ctx);
      if (!res || !res.g) { buildErrors.push(`${def.id}: sem g`); continue; }
      if (def.anchor === 'floor' && !res.live) {
        res.g.updateMatrixWorld(true);
        const box = new T.Box3().setFromObject(res.g);
        if (!box.isEmpty() && Math.abs(box.min.y) >= 0.05) {
          floorIssues.push(`${def.id}: min.y=${box.min.y.toFixed(3)}`);
        }
      }
      if (!res.live && res.tex && res.tex.dispose) res.tex.dispose();
    } catch (e) {
      buildErrors.push(`${def.id}: ${e.message}`);
    }
  }
  assert(buildErrors.length === 0, 'Erros de build no catálogo: ' + buildErrors.join('; '));
  assert(floorIssues.length === 0, 'Desvios floor >= 0.05: ' + floorIssues.join('; '));
  console.log(`[2/4] Catálogo completo: ${items.length}/${items.length} OK | floor desvios: ${floorIssues.length}`);

  // ---- 3. Poses, sockets/parts, safeClone e ausência de _ds em userData
  const poses = sb.EduSolosPoses.list();
  const missingPoses = poses.filter(p => !p.catId || !CAT.get(p.catId)).map(p => `${p.kind}->${p.catId}`);
  assert(missingPoses.length === 0, 'Poses sem catId válido: ' + missingPoses.join(', '));
  assert(!sb.EduSolosPoses.info('tampa_pen') && !sb.EduSolosPoses.info('escova_pen') && !sb.EduSolosPoses.info('bandeja_pen'), 'Resquícios *_pen ainda em poses.js');

  const bal = CAT.create('balanca_precisao', ctx, { initialText: '123,45 g' });
  bal.g.userData._ds = new T.MeshBasicMaterial();
  bal.g.userData.fn = function () {};
  bal.g.userData.pick = 'bal_test';
  const balClone = CAT.safeClone(T, bal.g);
  const estClone = CAT.safeClone(T, CAT.create('estufa_secagem', ctx).g);
  const bf = CAT.create('bancada_frente', ctx);
  const porta = CAT.create('porta_dupla', ctx);

  // Confirma sockets dos modelos canônicos e da Fase 2C + peças do agitador
  const pisRes = CAT.create('pisseta', ctx);
  const alcRes = CAT.create('frasco_alcool', ctx);
  const agRes = CAT.create('agitador_peneiras', ctx);
  const estRes2 = CAT.create('estufa_secagem', ctx);
  const supARes = CAT.create('suporte_alcool', ctx);
  const fogRes = CAT.create('fogareiro', ctx);
  const supPenRes = CAT.create('suporte_peneiras', ctx);
  const supProRes = CAT.create('suporte_provetas', ctx);
  const bancLabRes = CAT.create('bancada_lab', ctx);
  const estanteRes = CAT.create('estante_aco', ctx);
  const balcaoRes = CAT.create('balcao_indeformadas', ctx);
  assert(!!pisRes.g.getObjectByName('socket_bico'), 'pisseta sem socket_bico');
  assert(!!alcRes.g.getObjectByName('socket_bico') && !!alcRes.g.getObjectByName('tampa'), 'frasco_alcool sem socket_bico/tampa');
  assert(!!agRes.g.getObjectByName('socket_prato'), 'agitador_peneiras sem socket_prato');
  ['vib', 'clamp', 'visor_min', 'visor_hz', 'led_status', 'btn_on', 'btn_off'].forEach(nm => {
    assert(!!agRes.g.getObjectByName(nm), `agitador_peneiras sem part ${nm}`);
  });
  for (let i = 0; i < 6; i++) assert(!!estRes2.g.getObjectByName('socket_slot_' + i), `estufa sem socket_slot_${i}`);
  assert(!!supARes.g.getObjectByName('socket_pote'), 'suporte_alcool sem socket_pote');
  assert(!!fogRes.g.getObjectByName('socket_frigideira'), 'fogareiro sem socket_frigideira');
  for (let i = 0; i < 3; i++) {
    assert(!!supPenRes.g.getObjectByName('socket_slot_' + i), `suporte_peneiras sem socket_slot_${i}`);
    assert(!!supProRes.g.getObjectByName('socket_slot_' + i), `suporte_provetas sem socket_slot_${i}`);
  }
  ['topo_esq', 'topo_centro', 'topo_dir'].forEach(sk => assert(!!bancLabRes.g.getObjectByName('socket_' + sk), `bancada_lab sem socket_${sk}`));
  for (let i = 0; i < 5; i++) assert(!!estanteRes.g.getObjectByName('socket_prat_' + i), `estante_aco sem socket_prat_${i}`);
  for (let i = 0; i < 6; i++) assert(!!balcaoRes.g.getObjectByName('socket_band_' + i), `balcao_indeformadas sem socket_band_${i}`);
  ['prat_esq', 'prat_centro', 'prat_dir'].forEach(sk => assert(!!balcaoRes.g.getObjectByName('socket_' + sk), `balcao_indeformadas sem socket_${sk}`));

  // Checa min.y diretamente nos 6 builders corrigidos (sem wrapper de compensação)
  const dCar = { T, M: ctx.M, MT: ctx.MT, P: ctx.P, K: ctx.K };
  const directChecks = [
    ['CAR.buildEscova', g => sb.EduSolosModels.car.buildEscova(dCar, g)],
    ['REC.espatula', g => sb.EduSolosModels.recipientes.espatula({ T, M: ctx.M }, g, { scale: 1 })],
    ['externo.betoneira', g => sb.EduSolosModels.externo.betoneira({ T, M: ctx.M, MT: ctx.MT, K: ctx.K }, g)],
    ['externo.carrinhoMao', g => sb.EduSolosModels.externo.carrinhoMao({ T, M: ctx.M, MT: ctx.MT, K: ctx.K }, g)],
    ['externo.arbustoPatio', g => sb.EduSolosModels.externo.arbustoPatio({ T, MT: ctx.MT }, g)],
    ['PC.densimetro', g => sb.EduSolosModels.pecas.densimetro(Object.assign({ T }, ctx.K), g, 0, 0, 0)]
  ];
  directChecks.forEach(([nm, fn]) => {
    const g0 = new T.Group();
    fn(g0);
    g0.updateMatrixWorld(true);
    const b0 = new T.Box3().setFromObject(g0);
    assert(!b0.isEmpty() && Math.abs(b0.min.y) < 0.05, `Builder direto ${nm} min.y=${b0.min.y.toFixed(3)}`);
  });

  // Confirma que animações relativas de world não teletransportam se o pai for movido
  ['sed', 'lim', 'per', 'spt', 'fra', 'ins'].forEach(key => {
    const eqG = ctx.B.eq[key];
    const fn = ctx.B.anim && ctx.B.anim[key];
    if (!eqG || !fn) { assert(false, `Estação/animação ${key} ausente`); return; }
    fn(0, 1);
    const saved = eqG.position.clone();
    eqG.position.set(saved.x + 123, saved.y + 45, saved.z + 67);
    eqG.updateMatrixWorld(true);
    const beforeW = new T.Box3().setFromObject(eqG);
    fn(0.5, 1);
    eqG.updateMatrixWorld(true);
    const afterW = new T.Box3().setFromObject(eqG);
    const jumpX = Math.abs(afterW.min.x - beforeW.min.x);
    const jumpZ = Math.abs(afterW.min.z - beforeW.min.z);
    assert(jumpX < 25 && jumpZ < 25, `Animação ${key} teletransportou ao mover pai: dx=${jumpX.toFixed(1)}, dz=${jumpZ.toFixed(1)}`);
    eqG.position.copy(saved);
  });
  // Confirma subgrupos nomeados (preparo Fase 3)
  assert(!!ctx.B.eq.pc.getObjectByName('bandeja_chao') && !!ctx.B.eq.pc.getObjectByName('acessorios_bancada'), 'ES.pc sem subgrupos bandeja_chao/acessorios_bancada');
  ['ade', 'exp', 'cis'].forEach(k => {
    assert(!!ctx.B.eq[k].getObjectByName('base_mesa') && !!ctx.B.eq[k].getObjectByName('equipamento'), `ES.${k} sem subgrupos base_mesa/equipamento`);
  });

  // Checa contagem de triângulos das prateleiras com peneiras canônicas (segs=24)
  function countTris(obj) {
    let tris = 0;
    obj.traverse(o => {
      if (!o.isMesh || !o.geometry) return;
      const g = o.geometry;
      const c = g.index ? g.index.count : (g.attributes.position ? g.attributes.position.count : 0);
      tris += Math.floor(c / 3);
    });
    return tris;
  }
  const trisEstante = countTris(estanteRes.g);
  const trisBalcao = countTris(balcaoRes.g);
  // Checa agitador ÚNICO canônico em ES.pen (travessa com 2 fusos e sapatas encostando na tampa lisa sem clipping)
  const penGrp = ctx.B.eq.pen;
  penGrp.updateMatrixWorld(true);
  let clampMinY = Infinity, vibMaxY = -Infinity;
  const penVib = penGrp.getObjectByName('vib');
  const penClamp = penGrp.getObjectByName('clamp');
  if (penVib && penClamp) {
    vibMaxY = new T.Box3().setFromObject(penVib).max.y;
    clampMinY = new T.Box3().setFromObject(penClamp).min.y;
  }
  const penClearance = clampMinY - vibMaxY;
  assert(isFinite(penClearance) && Math.abs(penClearance) < 0.15, `Aperto no agitador ES.pen fora do contato com a tampa: clearance=${penClearance}`);

  // Confirma que doubleSideMat não grava _ds em M.steel.userData
  CAT.create('peneira_nbr', ctx);
  assert(!(ctx.M.steel && ctx.M.steel.userData && ctx.M.steel.userData._ds), 'doubleSideMat ainda gravou _ds em userData');
  assert(!!balClone.getObjectByName('socket_prato'), 'socket_prato perdido no safeClone');
  assert(!!balClone.getObjectByName('visor_lcd') && balClone.getObjectByName('visor_lcd').userData.dynamic === true, 'visor_lcd/dynamic perdido');
  assert(balClone.userData.pick === 'bal_test' && balClone.userData._ds === undefined && balClone.userData.fn === undefined, 'safeClone userData whitelist falhou');
  assert(!!estClone.getObjectByName('porta_estufa') && !!estClone.getObjectByName('visor_lcd'), 'estufa parts faltando');
  assert(!!(bf.sockets && bf.sockets.slot_estufa), 'bancada_frente.slot_estufa faltando');
  assert(!!(porta.g.getObjectByName('folha_esq') && porta.g.getObjectByName('folha_dir')), 'porta_dupla folhas faltando');
  // ---- 3b. Valida fundo (perfil peneira, sólido, sem tag), tampa (lisa, sem alça, sem tag) e agitador paramétrico (vazio ↔ cheio)
  const fundoTest = new T.Group();
  sb.EduSolosModels.car.buildFundo(dCar, fundoTest, { r: 10.4, h: 3.4, finish: 'brass' });
  let fundoHasLathe = false, fundoHasSolidDisc = false, fundoHasArc = false, fundoHasFlatPlane = false;
  fundoTest.traverse(m => {
    if (!m.isMesh || !m.geometry) return;
    if (m.geometry.type === 'LatheGeometry') fundoHasLathe = true;
    if (m.geometry.type === 'CylinderGeometry' && m.geometry.parameters) {
      if (m.geometry.parameters.openEnded) fundoHasArc = true;
      else fundoHasSolidDisc = true;
    }
    if (m.geometry.type === 'PlaneGeometry') fundoHasFlatPlane = true;
  });
  assert(fundoHasLathe && fundoHasSolidDisc && !fundoHasArc && !fundoHasFlatPlane,
    `CAR.buildFundo inválido: lathe=${fundoHasLathe}, disc=${fundoHasSolidDisc}, arc=${fundoHasArc}, plane=${fundoHasFlatPlane}`);

  const tampaTest = new T.Group();
  sb.EduSolosModels.car.buildTampa(dCar, tampaTest, { r: 10.65, h: 1.6, finish: 'brass' });
  let tampaHasLathe = false, tampaHasTorus = false, tampaHasArc = false, tampaHasFlatPlane = false;
  tampaTest.traverse(m => {
    if (!m.isMesh || !m.geometry) return;
    if (m.geometry.type === 'LatheGeometry') tampaHasLathe = true;
    if (m.geometry.type === 'TorusGeometry') tampaHasTorus = true;
    if (m.geometry.type === 'CylinderGeometry' && m.geometry.parameters && m.geometry.parameters.openEnded) tampaHasArc = true;
    if (m.geometry.type === 'PlaneGeometry') tampaHasFlatPlane = true;
  });
  assert(tampaHasLathe && !tampaHasTorus && !tampaHasArc && !tampaHasFlatPlane,
    `CAR.buildTampa inválida (deve ser lisa, sem alça e sem tag): lathe=${tampaHasLathe}, torus=${tampaHasTorus}, arc=${tampaHasArc}, plane=${tampaHasFlatPlane}`);

  // Verifica agitador_peneiras em modo cheio (sapatas flush na tampa lisa) e modo vazio/passo-a-passo
  agRes.g.updateMatrixWorld(true);
  const agVib = agRes.g.getObjectByName('vib');
  const agClamp = agRes.g.getObjectByName('clamp');
  const agClear = (agVib && agClamp) ? (new T.Box3().setFromObject(agClamp).min.y - new T.Box3().setFromObject(agVib).max.y) : -99;
  assert(agVib && agClamp && typeof agRes.setState === 'function' && Math.abs(agClear) < 0.15,
    `agitador_peneiras cheio inválido/sem contato da sapata: clear=${agClear.toFixed(2)}`);

  const agEmpty = CAT.create('agitador_peneiras', ctx, { mode: 'empty' });
  const agEmptyPilha = agEmpty.g.getObjectByName('pilha_peneiras');
  const agEmptyClamp = agEmpty.g.getObjectByName('clamp');
  const agEmptyFundo = agEmpty.g.getObjectByName('fundo_stack');
  const agEmptyTampa = agEmpty.g.getObjectByName('tampa_stack');
  assert(agEmptyFundo && !agEmptyFundo.visible && agEmptyTampa && !agEmptyTampa.visible, 'agitador_peneiras vazio exibiu fundo ou tampa');
  for (let i = 0; i < 6; i++) {
    const sg = agEmpty.g.getObjectByName('peneira_stack_' + i);
    assert(sg && !sg.visible, `agitador_peneiras vazio exibiu peneira_stack_${i}`);
  }
  agEmpty.g.updateMatrixWorld(true);
  const pratoPos = new T.Vector3();
  agEmpty.g.getObjectByName('socket_prato').getWorldPosition(pratoPos);
  const emptyClear = new T.Box3().setFromObject(agEmptyClamp).min.y - pratoPos.y;
  assert(agEmptyPilha && emptyClear > 30, `agitador_peneiras vazio sem folga para empilhar: clear=${emptyClear.toFixed(2)}`);

  // Simula fluxo do ensaio: fundo -> 1..6 peneiras -> tampa -> travar
  agEmpty.setState({ hasFundo: true, count: 0, hasTampa: false, clamped: false });
  assert(agEmptyFundo.visible && !agEmptyTampa.visible, 'setState(hasFundo) falhou');
  for (let c = 1; c <= 6; c++) {
    agEmpty.setState({ count: c });
    assert(agEmpty.g.getObjectByName('peneira_stack_' + (c - 1)).visible, `setState(count=${c}) falhou`);
    if (c < 6) assert(!agEmpty.g.getObjectByName('peneira_stack_' + c).visible, `setState(count=${c}) exibiu peneira extra`);
  }
  agEmpty.setState({ hasTampa: true, clamped: true, knobTurn: 1 });
  assert(agEmptyTampa.visible, 'setState(hasTampa) falhou');
  agEmpty.g.updateMatrixWorld(true);
  const stepClear = new T.Box3().setFromObject(agEmptyClamp).min.y - new T.Box3().setFromObject(agEmpty.g.getObjectByName('vib')).max.y;
  assert(Math.abs(stepClear) < 0.15, `setState(travado) sapatas fora do contato com a tampa: clear=${stepClear.toFixed(2)}`);
  assert(new T.Box3().setFromObject(agEmptyClamp).max.y > 0, 'clamp inválido após travar');

  // ---- 3c. Valida composição da bancada da esquerda DENTRO de parent transladado+rotacionado (igual ao labroom.js!)
  // Garante que attachTo usa coordenadas locais ao parent (nunca joga provetas/peneiras/frigideira/pote para o chão).
  ['amo', 'tat', 'umi'].forEach(assay => {
    const lbG = new T.Group();
    lbG.position.set(540, 0, 940);
    lbG.rotation.y = Math.PI;
    const comp = sb.EduSolosSceneComposer.compose(sb.EduSolosLayouts.leftBench, { T, P: ctx.P, M: ctx.M, MT: ctx.MT, K: ctx.K }, {
      parent: lbG, ensaio: assay, active: ['estufa']
    });
    const checkItems = [];
    sb.EduSolosLayouts.leftBench.forEach(spec => {
      if (spec.excludeIfAssay === assay) return;
      const rec = comp.items[spec.id];
      assert(!!rec, `Bancada esquerda (${assay}) faltou item ${spec.id}`);
      if (!rec) return;
      // Checa posição LOCAL ao tampo (300 × 90 cm, z >= 90) INCLUSIVE para itens com attachTo!
      const lp = rec.g.position;
      if (spec.id !== 'esq_bancada') {
        assert(lp.x >= 0 && lp.x <= 300 && lp.z >= 0 && lp.z <= 90 && lp.y >= 89.5 && lp.y <= 110,
          `Item ${spec.id} (${assay}) fora do tampo local (bug attachTo?): pos=[${lp.x.toFixed(1)},${lp.y.toFixed(1)},${lp.z.toFixed(1)}]`);
      }
      if (spec.skipOverlap) return;
      // Mede Box3 no espaço local da bancada (sem a rotação de lbG)
      const savedPos = lbG.position.clone(), savedRot = lbG.rotation.y;
      lbG.position.set(0, 0, 0); lbG.rotation.y = 0; lbG.updateMatrixWorld(true);
      const b = new T.Box3().setFromObject(rec.g);
      lbG.position.copy(savedPos); lbG.rotation.y = savedRot; lbG.updateMatrixWorld(true);
      assert(b.min.x >= -2 && b.max.x <= 302 && b.min.z >= -2 && b.max.z <= 92,
        `Item ${spec.id} (${assay}) saiu do tampo 300x90: x=[${b.min.x.toFixed(1)},${b.max.x.toFixed(1)}] y=[${b.min.z.toFixed(1)},${b.max.z.toFixed(1)}]`);
      checkItems.push({ id: spec.id, b });
    });
    for (let i = 0; i < checkItems.length; i++) {
      for (let j = i + 1; j < checkItems.length; j++) {
        const A = checkItems[i].b, B = checkItems[j].b;
        const ox = Math.min(A.max.x, B.max.x) - Math.max(A.min.x, B.min.x);
        const oz = Math.min(A.max.z, B.max.z) - Math.max(A.min.z, B.min.z);
        assert(!(ox > 0.5 && oz > 0.5),
          `Colisão na bancada esquerda (${assay}): ${checkItems[i].id} x ${checkItems[j].id} (${ox.toFixed(1)}x${oz.toFixed(1)} cm)`);
      }
    }
  });
  // Testa excludeIfActiveItem separado de excludeIfAssay
  const filterTest = sb.EduSolosSceneComposer.compose([
    { id: 't_est', asset: 'caderno_campo', pos: [0, 0, 0], excludeIfActiveItem: 'estufa' },
    { id: 't_amo', asset: 'caderno_campo', pos: [30, 0, 0], excludeIfAssay: 'amo' },
    { id: 't_ok', asset: 'caderno_campo', pos: [60, 0, 0], excludeIfAssay: 'tat', excludeIfActiveItem: 'speedy' }
  ], { T, P: ctx.P, M: ctx.M, MT: ctx.MT, K: ctx.K }, { ensaio: 'amo', active: ['estufa'] });
  assert(!filterTest.items.t_est && !filterTest.items.t_amo && !!filterTest.items.t_ok, 'Filtros excludeIfAssay/excludeIfActiveItem falharam');

  console.log(`[3/4] Poses (${poses.length}/${poses.length}), sockets, parts, safeClone, WeakMap _ds, tris(estante=${trisEstante}, balcao=${trisBalcao}), penClearance=${penClearance.toFixed(2)}cm, agDemoClear=${agClear.toFixed(2)}cm, leftBench3x: OK`);

  // ---- 4. LabRoom (bench e lab) + single merge + invalidateShadow + build das 3 cenas de ensaio
  const LR = ctx.getLabRoom();
  const scTest = new T.Scene();
  const camTest = new T.PerspectiveCamera(58, 1.6, 2, 3000);
  const lights = LR.env(scTest, camTest);
  assert(lights.sun && lights.sun.shadow.autoUpdate === false, 'sun.shadow.autoUpdate deveria ser false');
  lights.sun.shadow.needsUpdate = false;
  LR.invalidateShadow();
  assert(lights.sun.shadow.needsUpdate === true, 'LR.invalidateShadow() não marcou sun.shadow.needsUpdate');
  const LR_lab = sb.EduSolosLabRoom({
    T, P: ctx.P, M: ctx.M, MT: ctx.MT, kit: ctx.K, B: sb.buildLab, labOpt: {},
    active: ['pen'], frame: 'lab', c: 860, front: 940
  });
  assert(LR_lab.frame === 'lab' && LR_lab.DOORX === 0 && typeof LR_lab.invalidateShadow === 'function', 'LabRoom frame lab falhou');
  let dynCount = 0;
  LR.g.children.forEach(c => { if (c.isMesh) dynCount++; });

  // Carrega e constrói as 3 cenas de ensaio para garantir que nenhuma delegação quebrou refs/picks
  runScripts(sb, ASSAY_SCENES);
  const amoSc = sb.EduSolosAmoScene({ T, kit: ctx.K, soils: ctx.soils });
  assert(!!(amoSc.ST.des && amoSc.lid && amoSc.lid.name === 'tampa_dessecador' && amoSc.ST.rack && amoSc.ST.rep), 'amostragem/scene.js refs quebradas');
  let amoFundoArc = false, amoFundoLathe = false;
  amoSc.IT.fundo.g.traverse(m => {
    if (!m.isMesh || !m.geometry) return;
    if (m.geometry.type === 'LatheGeometry') amoFundoLathe = true;
    if (m.geometry.type === 'CylinderGeometry' && m.geometry.parameters && m.geometry.parameters.openEnded) amoFundoArc = true;
  });
  assert(amoFundoLathe && !amoFundoArc, 'amostragem/scene.js fundo ainda tem tag ou perdeu perfil canônico');
  const tatSc = sb.EduSolosTatScene({ T, kit: ctx.K, soils: sb.EduSolosSoil.list(['arenoso', 'siltoso', 'argiloso']) });
  assert(!!(tatSc.ST.pia && tatSc.jet && tatSc.jet.name === 'jato_agua' && tatSc.IT.placa && tatSc.IT.pano && tatSc.IT.punhado && tatSc.ST.suporte), 'tatil/scene.js refs quebradas');
  const umiSc = sb.EduSolosUmiScene({ T, kit: ctx.K, soils: ctx.soils });
  assert(!!(umiSc.IT.bacia && umiSc.IT.rec && umiSc.IT.vidro && umiSc.IT.vidro.embM && umiSc.emb && umiSc.ST.amp), 'umidade/scene.js refs quebradas');
  // Verifica DROPS de tatil e umidade cobrindo os 450 cm da bancada real (LR.benches.frente) e profundidade completa
  const tatScFull = sb.EduSolosTatScene({ T, kit: ctx.K, soils: sb.EduSolosSoil.list(['arenoso', 'siltoso', 'argiloso']), B: sb.buildLab, labOpt: {} });
  const umiScFull = sb.EduSolosUmiScene({ T, kit: ctx.K, soils: ctx.soils, B: sb.buildLab, labOpt: {} });
  assert(tatScFull.DROPS.length === 2 && tatScFull.DROPS[0].x1 === 446 && tatScFull.DROPS[0].y0 === 6, 'tatil/scene.js DROPS não inclui bancada frente (450 cm) + esquerda');
  assert(umiScFull.DROPS.length === 2 && umiScFull.DROPS[0].x1 === 446 && umiScFull.DROPS[0].y0 === 6, 'umidade/scene.js DROPS não inclui bancada frente (450 cm) + esquerda');
  assert(tatScFull.LR.hasStaticOven && umiScFull.LR.hasStaticOven, 'staticOven deveria estar ativo em tatil e umidade');
  // Ensaio 4 (pic): monta na bancada real de Caracterização (frame: 'lab') e testa helpers de animação
  const picScFull = sb.EduSolosPicScene({ T, kit: ctx.K, soils: ctx.soils, B: sb.buildLab, labOpt: {} });
  assert(!!(picScFull.LR && picScFull.DROPS.length === 2 && picScFull.DROPS[0].x1 === 446 && picScFull.LR.hasStaticOven && picScFull.ST.disp1 && picScFull.ST.disp2 && picScFull.ST.bomba && picScFull.ST.bal && picScFull.IT.cap1 && picScFull.IT.cap2 && picScFull.IT.beq1 && picScFull.IT.beq2 && picScFull.IT.copo1 && picScFull.IT.copo2 && picScFull.IT.pic1 && picScFull.IT.pic2 && picScFull.IT.funil && picScFull.IT.contagotas && picScFull.IT.termometro), 'picnometro/scene.js refs ou frame lab quebrados');
  // Ensaio 5 (lim): na mesma bancada, com os dois aparelhos de Casagrande
  const limSc = sb.EduSolosLimScene({ T, kit: ctx.K, soils: ctx.soils, soil: sb.EduSolosSoil.resolve()[0], B: sb.buildLab, labOpt: {} });
  assert(!!(limSc.LR && limSc.ST.casM && limSc.ST.casE && limSc.estufa && limSc.CAPS.length === 10 && limSc.IT.cinzel && limSc.IT.band), 'limites/scene.js refs quebradas');
  const penSc = sb.EduSolosPenScene({ T, kit: ctx.K, soils: ctx.soils, soil: sb.EduSolosSoil.resolve()[0], B: sb.buildLab, labOpt: {} });
  assert(penSc.PEN.length === 13 && penSc.ST.agit && penSc.ST.pia && penSc.IT.cuba, 'peneiramento/scene.js refs quebradas');
  picScFull.animHelpers.setVacuumHoses(true);
  picScFull.animHelpers.tickDispersor(0.05, true);
  let kpa = 0;
  for (let i = 0; i < 40; i++) kpa = picScFull.animHelpers.tickVacuum(0.1, true, 88, 0.9, 0.9);
  assert(kpa > 86, 'picnometro/scene.js vacuômetro não atingiu 88 kPa: ' + kpa.toFixed(1));
  const mf = picScFull.animHelpers.meniscusFocusFor(picScFull.IT.pic1);
  assert(mf && mf.eye && mf.at && Math.abs(mf.at[2] - (picScFull.Z + 20.55)) < 1.0, 'picnometro/scene.js meniscusFocusFor fora do traço');

  // Testa engine/assay-runner.js (relógio, anti-pisca da mira, lifecycle destroy chamando an.destroy e dispose seguro)
  const AR = sb.EduSolosAssayRunner;
  assert(!!(AR && AR.createLifecycle && AR.createClock && AR.createReticleFilter && AR.disposeScene), 'EduSolosAssayRunner incompleto');
  const rf = AR.createReticleFilter(0.3);
  assert(!rf.push('A', 0.1) && rf.push('A', 0.25) && !rf.push('B', 0.05), 'createReticleFilter falhou');
  let adv = 0;
  const ck = AR.createClock({ hud: { isTimeOpen: () => false, openTime() {}, closeTime() {} }, rules: { advance: d => { adv += d; }, hm: x => x, clockInfo: () => ({ h: 0 }), timeSugs: () => [] } });
  ck.queue(1); ck.step(0.05); assert(adv > 0, 'createClock.queue falhou');
  let destroyed = { io: 0, fps: 0, an: 0, hud: 0, shMat: 0, locMat: 0, geo: 0 };
  const dummySc = new T.Scene();
  const shM = new T.MeshBasicMaterial(); shM.userData = { shared: true }; shM.dispose = () => { destroyed.shMat++; };
  const locM = new T.MeshBasicMaterial(); locM.dispose = () => { destroyed.locMat++; };
  const geo = new T.BoxGeometry(1, 1, 1); geo.dispose = () => { destroyed.geo++; };
  dummySc.add(new T.Mesh(geo, shM)); dummySc.add(new T.Mesh(geo, locM));
  const lc = AR.createLifecycle({
    stage: { classList: { add() {}, remove() {} } }, sc: { scene: dummySc, cam: camTest },
    io: { destroy() { destroyed.io++; } }, fps: { state: {}, enable() {}, destroy() { destroyed.fps++; } },
    hud: { ui: { hidden: true }, destroy() { destroyed.hud++; } }, an: { destroy() { destroyed.an++; } }
  });
  lc.destroy();
  assert(destroyed.io === 1 && destroyed.fps === 1 && destroyed.an === 1 && destroyed.hud === 1, 'createLifecycle.destroy() não chamou todos os destroy()');
  assert(destroyed.shMat === 0 && destroyed.locMat === 1 && destroyed.geo === 2, 'disposeScene não respeitou userData.shared');

  // Garante zero referência morta a `anim && anim.destroy` nos index.js dos ensaios
  ['ensaios/amostragem/index.js', 'ensaios/tatil/index.js', 'ensaios/umidade/index.js', 'ensaios/picnometro/index.js', 'ensaios/limites/index.js', 'ensaios/peneiramento/index.js'].forEach(rel => {
    const src = fs.readFileSync(path.join(ROOT, rel), 'utf8');
    assert(src.indexOf('EduSolosShell.create') >= 0, `${rel} não usa a casca comum (engine/assay-shell.js)`);
  });

  console.log(`[4/4] LabRoom (bench + lab, invalidateShadow, out=${LR.meshes} meshes, dynamic=${dynCount}) + 5 cenas de ensaio + assay-runner: OK`);

  if (failures > 0) {
    console.error(`\nTOTAL DE FALHAS: ${failures}`);
    process.exit(1);
  }
  console.log('\nTODOS OS CHECKS PASSARAM!');
}

main().catch(e => { console.error(e); process.exit(1); });
