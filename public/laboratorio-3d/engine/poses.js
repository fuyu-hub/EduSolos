// Poses centralizadas dos itens na mão em primeira pessoa (EduSolos).
// Cada entrada define:
//   offset: [direita (+X), cima (+Y / baixo -Y), frente (-Z)] em cm a partir da câmera
//   rot:    [pitch (X), yaw extra (Y), roll (Z)] em radianos, aplicados no referencial horizontal da câmera
//   label:  nome amigável para o Inspetor de Poses (studio.html)
//   assay:  ensaio de origem ('amo' | 'tat' | 'umi' | 'comum')
//   catId:  id correspondente no EduSolosCatalog para pré-visualização no Studio
(function (root) {
  'use strict';

  const DEFAULT_POSE = { offset: [14, -14, -36], rot: [0.08, 0, 0] };

  const POSES = {
    // ---- Compartilhados
    concha:    { offset: [13, -12, -37], rot: [0.10,  1.57,  0.00], label: 'Concha metálica',          assay: 'comum', catId: 'concha_cheia' },
    xicara:    { offset: [11, -13, -30], rot: [0.12, -1.25,  0.00], label: 'Xícara de café',           assay: 'comum', catId: 'xicara_cafe' },

    // ---- Ensaio 1: Amostragem e Preparação (amo)
    bandeja:   { offset: [22, -26, -68], rot: [0.06,  0.10,  0.00], label: 'Bandeja grande de aço',    assay: 'amo',   catId: 'bandeja_aco' },
    saco:      { offset: [22, -25, -58], rot: [0.06,  0.14,  0.00], label: 'Bacia com amostra',        assay: 'amo',   catId: 'bacia_aluminio' },
    almofariz: { offset: [20, -23, -52], rot: [0.06,  0.10,  0.00], label: 'Almofariz de porcelana',   assay: 'amo',   catId: 'almofariz' },
    sieve:     { offset: [16, -15, -42], rot: [0.08,  0.00,  0.00], label: 'Peneira de latão',         assay: 'amo',   catId: 'peneira_latao' },
    fundo:     { offset: [16, -15, -42], rot: [0.08,  0.00,  0.00], label: 'Fundo de peneira',         assay: 'amo',   catId: 'fundo_peneira' },
    fundo2:    { offset: [16, -17, -44], rot: [0.08,  0.00,  0.00], label: 'Fundo de lavagem',         assay: 'pen',   catId: 'fundo_peneira' },
    tampa:     { offset: [15, -14, -40], rot: [0.10,  0.00,  0.00], label: 'Tampa de peneira',         assay: 'amo',   catId: 'tampa_peneira' },
    pan:       { offset: [16, -17, -46], rot: [0.08,  0.00,  0.00], label: 'Caçamba do repartidor',    assay: 'amo',   catId: 'cacamba_jones' },
    mao:       { offset: [12, -12, -30], rot: [0.22,  0.00, -0.32], label: 'Mão de gral',              assay: 'amo',   catId: 'mao_gral' },
    capsula:   { offset: [15, -15, -39], rot: [0.10, -0.18,  0.00], label: 'Cápsula de alumínio',      assay: 'amo',   catId: 'capsula_aluminio' },

    pegador:   { offset: [11, -11, -25], rot: [0.10,  1.57,  0.00], label: 'Pegador de cápsulas',       assay: 'amo',   catId: 'pegador_capsula' },

    // ---- Ensaio 2: Identificação Tátil-Visual (tat)
    pisseta:   { offset: [15, -20, -46], rot: [0.06,  1.85, -0.05], label: 'Pisseta de água destilada', assay: 'tat',   catId: 'pisseta' },
    placa:     { offset: [12, -16, -50], rot: [0.22,  0.08,  0.00], label: 'Placa de cerâmica',         assay: 'tat',   catId: 'placa_ceramica' },
    proveta:   { offset: [12, -23, -44], rot: [0.04,  0.00,  0.00], label: 'Proveta graduada',          assay: 'tat',   catId: 'proveta_grad' },
    torrao:    { offset: [ 0,  -5, -24], rot: [0.18,  0.00,  0.00], label: 'Torrão de solo seco',       assay: 'tat',   catId: 'torrao_solo' },
    punhado:   { offset: [ 8, -10, -30], rot: [0.24,  0.00,  0.00], label: 'Punhado de solo',           assay: 'tat',   catId: 'punhado_solo' },

    // ---- Ensaio 3: Umidade por Métodos Rápidos (umi)
    rec:       { offset: [11, -11, -34], rot: [0.10,  0.00,  0.00], label: 'Recipiente do Speedy',      assay: 'umi',   catId: 'recipiente_speedy' },
    esp:       { offset: [13, -14, -36], rot: [0.05, -1.35,  0.42], label: 'Espátula (cabo madeira)',   assay: 'umi',   catId: 'espatula' },
    pote:      { offset: [12, -13, -38], rot: [0.10,  0.00,  0.00], label: 'Pote do álcool',            assay: 'umi',   catId: 'pote_queima' },
    frig:      { offset: [10, -16, -48], rot: [0.08,  0.28,  0.00], label: 'Frigideira',                assay: 'umi',   catId: 'frigideira' },
    alcool:    { offset: [14, -16, -38], rot: [-0.02, -2.08, -0.04], label: 'Frasco de álcool etílico',  assay: 'umi',   catId: 'frasco_alcool' },
    fosforo:   { offset: [12, -12, -34], rot: [0.16,  0.22,  0.00], label: 'Caixa de fósforos',         assay: 'umi',   catId: 'caixa_fosforos' },
    vidro:     { offset: [10, -11, -32], rot: [0.22,  0.00,  0.00], label: 'Placa de vidro (vapor)',    assay: 'umi',   catId: 'vidro_vapor' },

    // ---- Ensaio 4: Massa Específica dos Sólidos (pic — NBR 17212:2025)
    picnometro: { offset: [13, -22, -42], rot: [0.05,  0.00,  0.00], label: 'Picnômetro 500 cm³',       assay: 'pic',   catId: 'picnometro_500' },
    copo_disp:  { offset: [13, -18, -38], rot: [0.08,  0.00,  0.00], label: 'Copo de dispersão',        assay: 'pic',   catId: 'copo_dispersor' },
    funil:      { offset: [11, -15, -34], rot: [0.12,  0.00,  0.00], label: 'Funil de vidro',           assay: 'pic',   catId: 'funil_vidro' },
    contagotas: { offset: [10, -10, -28], rot: [0.15,  0.30,  0.42], label: 'Conta-gotas',              assay: 'pic',   catId: 'conta_gotas' },
    bequer:     { offset: [13, -15, -36], rot: [0.08,  0.00,  0.00], label: 'Béquer 250 mL',            assay: 'pic',   catId: 'bequer_250' },
    papel:      { offset: [12, -12, -32], rot: [0.16,  0.18,  0.00], label: 'Papel absorvente',         assay: 'pic',   catId: 'papel_absorvente' },
    // ---- Ensaio 5: Limites (lim — NBR 6459 e NBR 7180:2025)
    cinzel:     { offset: [ 7,  -8, -36], rot: [1.27, -2.78, -1.57], label: 'Cinzel',                   assay: 'lim',   catId: 'cinzel_casagrande' },
    bola:       { offset: [ 7, -11, -33], rot: [0.42,  0.00,  0.00], label: 'Bolinha de solo (LP)',     assay: 'lim',   catId: 'bola_solo' },
    proveta1000: { offset: [15, -34, -62], rot: [0.03, -0.15, 0.00], label: 'Proveta de 1.000 cm³', assay: 'sed', catId: 'proveta_1000' },
    densimetro: { offset: [12, -24, -46], rot: [0.05, 0.00, 0.06], label: 'Densímetro', assay: 'sed', catId: 'densimetro' },
    frasco:     { offset: [13, -19, -38], rot: [0.06, 0.00, 0.00], label: 'Frasco de defloculante', assay: 'sed', catId: 'frasco_defloculante' },
    proveta250: { offset: [12, -22, -42], rot: [0.04, 0.00, 0.00], label: 'Proveta de 250 cm³', assay: 'sed', catId: 'proveta_250' },
    bagueta:    { offset: [11, -17, -36], rot: [0.10, 0.00, 0.35], label: 'Bagueta de vidro', assay: 'sed', catId: 'bagueta' },
    escova_malha: { offset: [11, -11, -34], rot: [0.12,  1.40,  0.00], label: 'Escova de cerdas metálicas', assay: 'pen', catId: 'escova_peneira' },
    molde:      { offset: [15, -16, -46], rot: [0.08, 0.00, 0.00], label: 'Molde cilíndrico', assay: 'pc', catId: 'molde_compactacao' },
    prato:      { offset: [14, -22, -52], rot: [0.08, 0.00, 0.00], label: 'Prato-base', assay: 'pc', catId: 'base_compactacao' },
    trava:      { offset: [15, -15, -48], rot: [0.30, 0.00, 0.00], label: 'Prato de trava', assay: 'pc', catId: 'trava_extrator' },
    colar:      { offset: [15, -16, -42], rot: [0.10, 0.00, 0.00], label: 'Cilindro complementar', assay: 'pc', catId: 'colar_compactacao' },
    soquete:    { offset: [15, -4, -62], rot: [0.04, 0.00, 0.05], label: 'Soquete', assay: 'pc', catId: 'soquete_pequeno' },
    regua:      { offset: [ 8, -13, -40], rot: [0.30, 0.25, 0.00], label: 'Régua biselada', assay: 'pc', catId: 'regua_biselada' },
    corpo_prova: { offset: [14, -19, -44], rot: [0.08, 0.00, 0.00], label: 'Corpo de prova', assay: 'pc', catId: 'corpo_prova' },
    papel_filtro: { offset: [10, -13, -36], rot: [0.55, 0.00, 0.00], label: 'Papel-filtro', assay: 'pc', catId: 'papel_filtro' },
    disco_esp:  { offset: [14, -17, -42], rot: [0.10, 0.00, 0.00], label: 'Disco espaçador', assay: 'cbr', catId: 'disco_espacador' },
    haste_cbr:  { offset: [14, -17, -42], rot: [0.10, 0.00, 0.00], label: 'Prato perfurado com haste', assay: 'cbr', catId: 'prato_haste' },
    sobrecarga: { offset: [14, -17, -42], rot: [0.14, 0.00, 0.00], label: 'Sobrecarga bipartida', assay: 'cbr', catId: 'sobrecarga_cbr' },
    relogio_cbr: { offset: [13, -17, -44], rot: [0.06, 0.00, 0.00], label: 'Relógio comparador no suporte', assay: 'cbr', catId: 'relogio_expansao' },
    cj_cbr:     { offset: [16, -32, -66], rot: [0.06, 0.00, 0.00], label: 'Corpo de prova com a sobrecarga', assay: 'cbr', catId: 'conjunto_expansao' },
    band_cap:   { offset: [ 6, -19, -50], rot: [0.10,  0.00,  0.00], label: 'Bandeja de cápsulas',      assay: 'lim',   catId: 'bandeja_capsulas' },
    termometro: { offset: [10, -14, -32], rot: [0.10,  0.00, -0.18], label: 'Termômetro (0,1 °C)',      assay: 'pic',   catId: 'termometro' }
  };

  function get(kind) {
    const p = POSES[kind] || DEFAULT_POSE;
    return [p.offset.slice(), p.rot.slice()];
  }

  function info(kind) {
    return POSES[kind] || null;
  }

  function list() {
    return Object.keys(POSES).map(function (k) {
      const p = POSES[k];
      return {
        kind: k,
        label: p.label,
        assay: p.assay,
        catId: p.catId,
        offset: p.offset.slice(),
        rot: p.rot.slice()
      };
    });
  }

  function set(kind, offset, rot) {
    if (!POSES[kind]) POSES[kind] = { offset: [14, -14, -36], rot: [0.08, 0, 0], label: kind, assay: 'comum' };
    if (offset) POSES[kind].offset = offset.slice();
    if (rot) POSES[kind].rot = rot.slice();
  }

  root.EduSolosPoses = {
    POSES: POSES,
    get: get,
    info: info,
    list: list,
    set: set
  };
})(this);
