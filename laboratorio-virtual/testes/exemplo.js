// O ensaio de exemplo do GUIA-CRIACAO-ENSAIOS.md: tira o código do próprio texto, monta numa cópia e joga pela dica.
'use strict';
const fs = require('fs'), os = require('os'), path = require('path'), raiz = path.resolve(__dirname, '..'), copia = fs.mkdtempSync(path.join(os.tmpdir(), 'edusolos-'));
process.on('exit', function () { fs.rmSync(copia, { recursive: true, force: true }); });
['engine', 'models', 'scenes', 'ensaios', 'index.html', 'world.js', 'three.min.js'].forEach(function (f) { fs.cpSync(path.join(raiz, f), path.join(copia, f), { recursive: true }); });
const guia = fs.readFileSync(path.join(raiz, 'GUIA-CRIACAO-ENSAIOS.md'), 'utf8'); let blocos = 0;
for (const m of guia.matchAll(/```js\r?\n\/\/ (ensaios\/\S+)\r?\n([\s\S]*?)```/g)) {
  const p = path.join(copia, m[1]); blocos++;
  if (/registry\.js$/.test(p)) fs.writeFileSync(p, fs.readFileSync(p, 'utf8').replace('  const ORDER =', m[2] + '\n  const ORDER =')); else { fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, m[2]); }
}
process.env.EDUSOLOS_RAIZ = copia;
const t = require('./tela')('demo'), ok = t.ok, S = t.S(), I = t.IT, r = t.r;
ok(blocos === 5, 'o guia traz os 5 arquivos');
for (let k = 0; !S.done && k < 15; k++) {
  const q = r.next(null, 0); if (t.naMao() !== q[1]) { if (t.naMao()) t.tecla('q'); t.mira(q[1]); t.clica(); }
  t.mira(q[2]); t.clica(2); if (r.session.active()) { t.aperta(); for (let n = 0; I.cap.solo < 60 && n < 400; n++) t.corre(0.016); t.solta(); t.corre(1.2); } t.corre(1);
}
t.corre(4); ok(S.done && t.resultado, 'termina pela dica: ' + (t.resultado && t.resultado.rows[0].join(' '))); t.reset(); ok(!t.S().done && I.cap.solo === 0, 'reinicia');
