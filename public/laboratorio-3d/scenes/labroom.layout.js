// Layout declarativo da bancada da esquerda (300 × 90 × 90 cm) no laboratório EduSolos.
// Coordenadas locais da bancada: x = 0..300 (esquerda → direita olhando de frente),
// y = 0..90 (parede em y = 0, borda frontal em y = 90), z = 90 (tampo de granito).
//
// Regras de exclusão (separadas explicitamente no engine/scene-composer.js):
//   - excludeIfAssay:      compara com o.ensaio ('amo' | 'tat' | 'umi')
//   - excludeIfActiveItem: compara com o.active (chaves de equipamento, ex.: 'estufa')
(function (root) {
  'use strict';

  const LEFT_BENCH_LAYOUT = [
    // ---- Estrutura da bancada da esquerda (300 × 90 cm) + caderno comum
    { id: 'esq_bancada', asset: 'bancada_frente', opt: { len: 300, depth: 90, pillars: [0, 145, 290] }, pos: [0, 0, 0], static: true, skipOverlap: true },
    { id: 'esq_caderno', asset: 'caderno_campo', pos: [284, 62, 90], static: true },

    // ---- Zona A: Preparo / Amostragem (x = 0..96) — oculta quando ensaio === 'amo'
    { id: 'esq_sup_peneiras', asset: 'suporte_peneiras', pos: [42, 22, 90], static: true, excludeIfAssay: 'amo' },
    { id: 'esq_pen_1', asset: 'peneira_latao', opt: { sizeLabel: '4,8 mm', idx: 0, segs: 28, finish: 'brass' }, attachTo: 'esq_sup_peneiras.slot_0', static: true, excludeIfAssay: 'amo', skipOverlap: true },
    { id: 'esq_pen_2', asset: 'peneira_latao', opt: { sizeLabel: '2,0 mm', idx: 1, segs: 28, finish: 'inox' }, attachTo: 'esq_sup_peneiras.slot_1', static: true, excludeIfAssay: 'amo', skipOverlap: true },
    { id: 'esq_pen_3', asset: 'peneira_latao', opt: { sizeLabel: '0,42 mm', idx: 2, segs: 28, finish: 'brass' }, attachTo: 'esq_sup_peneiras.slot_2', static: true, excludeIfAssay: 'amo', skipOverlap: true },
    { id: 'esq_almofariz', asset: 'almofariz', pos: [20, 56, 90], static: true, excludeIfAssay: 'amo' },
    { id: 'esq_mao_gral', asset: 'mao_gral', opt: { lie: true }, pos: [48, 80, 90], static: true, excludeIfAssay: 'amo' },
    { id: 'esq_cacamba', asset: 'cacamba_jones', pos: [74, 58, 90], static: true, excludeIfAssay: 'amo' },

    // ---- Zona B: Identificação tátil-visual (x = 96..200) — oculta quando ensaio === 'tat'
    { id: 'esq_sup_provetas', asset: 'suporte_provetas', pos: [134, 22, 90], static: true, excludeIfAssay: 'tat' },
    { id: 'esq_prov_a', asset: 'proveta_grad', attachTo: 'esq_sup_provetas.slot_0', static: true, excludeIfAssay: 'tat', skipOverlap: true },
    { id: 'esq_prov_b', asset: 'proveta_grad', attachTo: 'esq_sup_provetas.slot_1', static: true, excludeIfAssay: 'tat', skipOverlap: true },
    { id: 'esq_prov_c', asset: 'proveta_grad', attachTo: 'esq_sup_provetas.slot_2', static: true, excludeIfAssay: 'tat', skipOverlap: true },
    { id: 'esq_pisseta', asset: 'pisseta', pos: [182, 24, 90], rotY: -0.6, static: true, excludeIfAssay: 'tat' },
    { id: 'esq_band_a', asset: 'bandeja_areia', pos: [112, 62, 90], static: true, excludeIfAssay: 'tat' },
    { id: 'esq_band_b', asset: 'bandeja_silte', pos: [146, 62, 90], static: true, excludeIfAssay: 'tat' },
    { id: 'esq_band_c', asset: 'bandeja_argila', pos: [180, 62, 90], static: true, excludeIfAssay: 'tat' },

    // ---- Zona C: Umidade rápida (x = 200..300) — oculta quando ensaio === 'umi'
    { id: 'esq_fogareiro', asset: 'fogareiro', pos: [216, 24, 90], static: true, excludeIfAssay: 'umi' },
    { id: 'esq_frigideira', asset: 'frigideira', attachTo: 'esq_fogareiro.frigideira', rotY: -0.65, static: true, excludeIfAssay: 'umi', skipOverlap: true },
    { id: 'esq_sup_alcool', asset: 'suporte_alcool', pos: [250, 24, 90], static: true, excludeIfAssay: 'umi' },
    { id: 'esq_pote', asset: 'pote_queima', attachTo: 'esq_sup_alcool.pote', static: true, excludeIfAssay: 'umi', skipOverlap: true },
    { id: 'esq_alcool', asset: 'frasco_alcool', pos: [278, 24, 90], static: true, excludeIfAssay: 'umi' },
    { id: 'esq_speedy', asset: 'speedy', pos: [214, 62, 90], static: true, excludeIfAssay: 'umi' },
    { id: 'esq_estojo', asset: 'estojo_cac2', pos: [242, 62, 90], static: true, excludeIfAssay: 'umi' },
    { id: 'esq_fosforos', asset: 'caixa_fosforos', pos: [264, 62, 90], static: true, excludeIfAssay: 'umi' }
  ];

  // Itens de piso ao lado da bancada da esquerda (evita congestionar o tampo de 300 × 90 cm)
  const LEFT_BENCH_FLOOR_LAYOUT = [
    { id: 'esq_repartidor', asset: 'repartidor_jones', pos: [334, 30, 0], static: true, excludeIfAssay: 'amo' }
  ];

  root.EduSolosLayouts = root.EduSolosLayouts || {};
  root.EduSolosLayouts.leftBench = LEFT_BENCH_LAYOUT;
  root.EduSolosLayouts.leftBenchFloor = LEFT_BENCH_FLOOR_LAYOUT;
})(this);
