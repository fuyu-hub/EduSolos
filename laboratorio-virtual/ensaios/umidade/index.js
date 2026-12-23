// Ensaio 3 do EduSolos, Umidade por métodos rápidos.
// O que é comum a todos os ensaios está em engine/assay-shell.js; aqui, o gesto de mexer e os rótulos do speedy.
(function (root) {
  'use strict';
  const SPEEDY = { fechado: 'clique para abrir a tampa', aberto: 'aberto, ponha a amostra', amostra: 'ponha as esferas e a cápsula', carregado: 'clique para fechar a tampa',
    pronto: 'clique para pegar e sacudir', agitando: 'sacudindo', lido: 'clique para abrir e limpar' };

  root.EduSolosEnsaioUmi = function (o) {
    let sh = null;
    const inst = root.EduSolosShell.create(o, {
      id: 'umi', short: 'Ensaio 3', title: 'Ensaio 3 · Umidade por métodos rápidos',
      enterText: 'Preparando a bancada de umidade…',
      keys: [['Segurar', 'Mexer com a espátula']],
      coffee: { gx: 354, gy: 58, px: 372, py: 68 },
      scene: root.EduSolosUmiScene, notebook: root.EduSolosUmiNotebook,
      rules: function (s, cb) { sh = s; return root.EduSolosUmiRules(s.sc, s.an, s.hud, cb); },
      snap: function (tg, h) { return tg === 'bal' || tg === 'balG' || tg === 'fog' || tg === 'supA'; },
      // a espátula dentro do pote ou da frigideira vem antes do recipiente; com o pote em chamas, sempre
      inside: function (id, held) {
        if (held || (id !== 'pote' && id !== 'frig') || sh.sc.IT.esp.inC !== id) return null;
        return { ids: ['esp'], near: id === 'pote' && sh.rules.getState().alc.burning ? 1e4 : 7.5 };
      },
      label: function (tg, it, st) {
        const S = sh.rules.getState(), hk = sh.rules.holdKind(tg);
        if (hk) return (tg === 'esp' ? 'Espátula' : it.name) + ' · segure para mexer · clique para pegar';
        if (tg === 'fog' && S.fog.lit) return 'Fogareiro aceso · clique para apagar';
        if (tg === 'speedy') return 'Speedy · ' + SPEEDY[S.spd.st];
        return tg === 'amp' ? 'Esferas e cápsula de carbureto · clique para pôr no speedy' : null;
      },
      gestures: {
        mexer: {
          start: function (h) { if (sh.SND) { if (h.hk.c === 'frig') sh.SND.frigideira(1.3); sh.SND.rub('suave'); } },
          step: function (dt, h) { sh.rules.holdStep(h.tg, h.hk, dt, h.t); },
          end: function (h) { sh.rules.holdEnd(h.tg, h.hk); }
        }
      }
    });
    return inst;
  };
})(this);
