// O que há para ver no estúdio: cada aba é uma lista de entradas { id, nome, grupo, ficha: [[rótulo, valor]], monta() }.
// monta() devolve { g, anima(t, dt)?, vivo? } para as peças, ou { cena, alvo, pontos, pecas } para os ensaios inteiros.
// Só dados: a tela fica em estudio.js.
(function (root) {
  'use strict';
  const GRUPO = {
    'World — Preparo & Caracterização': 'Estações da vista geral: caracterização', 'World — Mecânica dos Solos & Campo': 'Estações da vista geral: mecânica e campo',
    'Peças Separadas — Caracterização & Compactação': 'Peças das estações', 'Sala Completa (LabRoom)': 'Sala: partes fixas', 'Mobiliário & Apoio (LabRoom)': 'Sala: móveis e apoio', 'Área Externa & Campus': 'Pátio e campus',
    'Caracterização': 'Limites (NBR 6459 e NBR 7180)', 'Caracterização (NBR 7181)': 'Peneiramento (NBR 7181)', 'Massa Específica (NBR 17212)': 'Massa específica (NBR 17212)'
  };
  const MATERIAL = { steel: 'Aço escovado', aluD: 'Alumínio, dois lados', inoxD: 'Inox, dois lados', steelDark: 'Aço escuro', alum: 'Alumínio', chrome: 'Cromado', brass: 'Latão', porc: 'Porcelana', porcIn: 'Porcelana, por dentro', rubber: 'Borracha', wood: 'Madeira', plastic: 'Plástico claro', plasticDark: 'Plástico escuro', plasticGray: 'Plástico cinza', keyGray: 'Tecla', paint: 'Pintura clara', paintGray: 'Pintura cinza', gasket: 'Vedação', mesh: 'Tela de peneira', glass: 'Vidro', glassEdge: 'Borda do vidro', frosted: 'Vidro fosco', silica: 'Sílica', grid: 'Grade', granite: 'Granito', graniteEdge: 'Borda do granito', concrete: 'Concreto', piso: 'Piso', wall: 'Parede', wallSide: 'Parede lateral', forro: 'Forro', masonry: 'Alvenaria', azulejo: 'Azulejo', plinth: 'Rodapé', frame: 'Esquadria', led: 'Luminária acesa', ledHousing: 'Corpo da luminária', sky: 'Céu', shelf: 'Prateleira', shelfDark: 'Prateleira escura', paperTag: 'Etiqueta', foot: 'Pé de borracha' };
  const NOTA = ['Dó', 'Dó#', 'Ré', 'Ré#', 'Mi', 'Fá', 'Fá#', 'Sol', 'Sol#', 'Lá', 'Lá#', 'Si'];
  function limpa(s) { return s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''); }
  function num(v, d) { return v == null ? '—' : v.toFixed(d == null ? 1 : d).replace('.', ','); }

  root.EduSolosVitrine = function (ctx) {
    const T = ctx.T, C = root.EduSolosCatalog, REG = root.EduSolosAssays, PO = root.EduSolosPoses, SO = root.EduSolosSoil, SY = root.EduSolosSynth, MU = root.EduSolosMusica, MT = ctx.MT, M = ctx.M, abas = [];
    const ENS = {}; REG.list().forEach(function (d, i) { ENS[d.id] = (i + 1) + '. ' + d.n; });
    function aba(id, nome, tipo, l) { l.forEach(function (e) { e.aba = id; e.tipo = tipo; e.chave = id + ':' + e.id; e.busca = limpa(e.nome + ' ' + e.grupo + ' ' + e.id); }); abas.push({ id: id, nome: nome, tipo: tipo, itens: l }); }

    // ---- modelos do catálogo; as peças que vão à mão dizem em que ensaio
    const usa = {}; PO.list().forEach(function (p) { if (p.catId) (usa[p.catId] = usa[p.catId] || []).push(p.assay === 'comum' ? 'todos os ensaios' : ENS[p.assay] || p.assay); });
    aba('modelos', 'Modelos', 'peca', C.list().map(function (it) {
      return { id: it.id, nome: it.name, grupo: GRUPO[it.cat] || it.cat, ficha: [['Código', it.id]].concat(usa[it.id] ? [['Vai à mão em', usa[it.id].filter(function (x, i, a) { return a.indexOf(x) === i; }).join(', ')]] : []),
        monta: function () { const r = C.create(it.id, ctx); return { g: r.g, anima: r.animate || null, vivo: !!r.live, tex: r.tex }; } };
    }));

    // ---- ensaios inteiros: a cena de verdade, com cada peça no lugar
    aba('ensaios', 'Ensaios', 'cena', REG.list().map(function (d) {
      return { id: d.id, nome: ENS[d.id], grupo: 'Bancadas dos ensaios', ficha: [], arquivos: d.id,
        monta: function () {
          const f = root[d.factory.replace('EduSolosEnsaio', 'EduSolos') + 'Scene'], solos = SO.resolve(d.soilConfig), sc = f({ T: T, kit: ctx.K, soils: solos, soil: solos[0], B: root.buildLab, labOpt: {} }), pecas = [];
          [sc.ST, sc.IT].forEach(function (o, k) { Object.keys(o).forEach(function (id) { const p = o[id]; if (p.g && p.name) pecas.push({ id: id, nome: p.name, g: p.g, solta: !!k }); }); });
          return { cena: sc.scene, sc: sc, pecas: pecas, pontos: sc.SPOTS.map(function (s) { const a = s.yaw || 0; return { nome: s.n, de: [s.x, 158, s.y], para: [s.x - Math.sin(a) * 95, 92, s.y - Math.cos(a) * 95] }; }) };
        } };
    }));

    // ---- salas
    aba('salas', 'Salas', 'peca', [
      { id: 'geral', nome: 'Vista geral do laboratório', grupo: 'Vistas completas', ficha: [['Onde', 'Tela Ensaiar, ao abrir']], grande: true, monta: function () { const a = ctx.B.anim || {}, k = Object.keys(a); return { g: ctx.B.scene, vivo: true, anima: function (t) { k.forEach(function (q) { a[q](t, 1); }); } }; } },
      { id: 'sala', nome: 'Sala e pátio em primeira pessoa', grupo: 'Vistas completas', ficha: [['Onde', 'Em volta de todos os ensaios']], grande: true, monta: function () { const L = ctx.getLabRoom(); return { g: L.g, vivo: true, anima: function (t, dt) { if (L.update) L.update(dt, 645, Math.sin(t * 0.7) > 0 ? 100 : 600); L.patio.visible = true; } }; } }
    ]);

    // ---- o que se segura, do jeito que aparece no jogo
    aba('mao', 'Na mão', 'mao', PO.list().map(function (p) {
      return { id: p.kind, nome: p.label, grupo: p.assay === 'comum' ? 'Todos os ensaios' : ENS[p.assay] || p.assay, ficha: [], pose: p.kind,
        monta: function () { const d = p.catId && C.get(p.catId), r = d ? C.create(p.catId, ctx) : null; return { g: r ? r.g : new T.Group(), tex: r && r.tex, falta: !d }; } };
    }));

    // ---- solos: um monte seco, um úmido e um molhado
    aba('solos', 'Solos', 'peca', SO.list().map(function (s) {
      return { id: s.id, nome: s.n, grupo: s.id === 'areia_argilosa' ? 'Em uso' : 'Perfis de exemplo', cor: s.cor,
        ficha: [['LL', s.LL == null ? 'NP' : s.LL + ' %'], ['LP', s.LP == null ? 'NP' : s.LP + ' %'], ['Gs', num(s.Gs, 2)], ['Umidade natural', num(s.W0 * 100) + ' %'], ['Seco ao ar', num(s.WH * 100) + ' %']].concat(Object.keys(s.pass).map(function (k) { return ['Passa em ' + k, num(s.pass[k] * 100) + ' %']; })),
        monta: function () {
          const g = new T.Group();
          [['Seco', 1, 0.94], ['Úmido', 0.74, 0.75], ['Molhado', 0.5, 0.45]].forEach(function (q, i) {
            const m = new T.MeshStandardMaterial({ color: MT.col(s.cor).multiplyScalar(q[1]), map: MT.tex.soil || null, bumpMap: MT.tex.soilBump, bumpScale: 1.05, roughness: q[2] }), geo = new T.SphereGeometry(8, 48, 24, 0, Math.PI * 2, 0, Math.PI / 2), p = geo.attributes.position;
            for (let k = 0; k < p.count; k++) { const x = p.getX(k), y = p.getY(k), z = p.getZ(k), r = 1 + 0.035 * Math.sin(x * 2.1 + z) * Math.cos(z * 1.7 - y); p.setXYZ(k, x * r, y * 0.55 * r, z * r); } geo.computeVertexNormals();
            const o = new T.Mesh(geo, m); o.name = q[0]; o.position.x = (i - 1) * 20; o.castShadow = o.receiveShadow = true; g.add(o);
          }); return { g: g };
        } };
    }));

    // ---- materiais: o painel com todos e um por um, em esfera, cubo e chapa
    const mats = Object.keys(M).filter(function (k) { return M[k] && M[k].isMaterial; });
    function bola(k, r) { const o = new T.Mesh(new T.SphereGeometry(r, 40, 28), M[k]); o.name = MATERIAL[k] || k; o.castShadow = o.receiveShadow = true; return o; }
    aba('materiais', 'Materiais', 'peca', [{ id: 'todos', nome: 'Painel com todos', grupo: 'Conjunto', ficha: [['Quantos', String(mats.length)]], monta: function () { const g = new T.Group(); mats.forEach(function (k, i) { const o = bola(k, 4); o.position.set((i % 8) * 11, 4 + Math.floor(i / 8) * 11, 0); g.add(o); }); return { g: g }; } }].concat(mats.map(function (k) {
      const m = M[k];
      return { id: k, nome: MATERIAL[k] || k, grupo: m.transparent ? 'Transparentes' : m.metalness > 0.4 ? 'Metais' : 'Opacos', ficha: [['Código', 'M.' + k], ['Tipo', m.type.replace(/^Mesh|Material$/g, '')], ['Cor', '#' + m.color.getHexString()]].concat(m.roughness != null ? [['Aspereza', num(m.roughness, 2)], ['Metal', num(m.metalness, 2)]] : []).concat(m.transparent ? [['Opacidade', num(m.opacity, 2)]] : []),
        monta: function () { const g = new T.Group(), a = bola(k, 8), b = new T.Mesh(new T.BoxGeometry(13, 13, 13), m), c = new T.Mesh(new T.BoxGeometry(16, 16, 0.8), m); a.position.set(-20, 8, 0); b.position.set(0, 6.5, 0); b.rotation.y = 0.5; b.name = 'Cubo'; c.position.set(22, 8, 0); c.rotation.y = -0.45; c.name = 'Chapa'; [b, c].forEach(function (o) { o.castShadow = o.receiveShadow = true; }); g.add(a, b, c); return { g: g }; } };
    })));

    // ---- sons e músicas
    const GS = [['Peças pousando', /^pousa_/], ['Peças saindo da bancada', /^pega_/], ['Solo e pasta', /^(solo_|graos|peneira|destorroa|esfrega|pasta|rolinho|torrao|pano)/], ['Água e café', /^(agua|gota|cafe|rolha|rosca)/], ['Aparelhos e fogo', /^(bomba|dispersor|motor|agitador|manivela|chave|golpe|esferas|agitar|fosforo|fogo|chiado)/], ['Portas e passos', /^(porta|passo)/], ['Avisos', /^(bip|ui|nav|pronto|nao|pagina|tique)/], ['Ambiente', /^(sala|fora|passaro)/]];
    const PECA = { casa: 'Menu', bancada: 'Ensaios, primeira', quieta: 'Ensaios, segunda' };
    aba('sons', 'Sons', 'som', MU.nomes.map(function (n) { return { id: 'musica-' + n, nome: PECA[n] || n, grupo: 'Música', musica: n, ficha: [] }; }).concat(SY.lista().map(function (n) {
      const c = SY.CAT[n], g = GS.filter(function (q) { return q[1].test(n); })[0], t = n.replace(/^(pousa|pega)_/, '').replace(/_/g, ' ');
      return { id: n, nome: t.charAt(0).toUpperCase() + t.slice(1), grupo: g ? g[0] : 'Outros', som: n, ficha: [['Código', n], ['Nível', c.db + ' dB'], ['Variações', String(c.n)], ['Contínuo', c.loop ? 'sim' : 'não']] };
    })));
    return { abas: abas, limpa: limpa, num: num, nota: function (m) { return NOTA[m % 12]; }, acha: function (ch) { for (let i = 0; i < abas.length; i++) { const e = abas[i].itens.filter(function (x) { return x.chave === ch; })[0]; if (e) return e; } return null; } };
  };
})(this);
