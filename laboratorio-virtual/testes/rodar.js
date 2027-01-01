// Roda todos os testes em paralelo e resume. Uso: node testes/rodar.js [filtro]     ex.: node testes/rodar.js umi
'use strict';
const { spawn } = require('child_process'), os = require('os'), path = require('path');
const ENS = ['amo', 'umi', 'pic'], filtro = process.argv[2];
let lista = [['../scripts/validate-catalog.js'], ['sobreposicao.js'], ['espaco.js'], ['menu.js'], ['som.js'], ['efeitos.js'], ['avisos.js'], ['estudio.js'], ['estudio.js', 'cenas'], ['exemplo.js']].concat(ENS.map(function (e) { return [e + '.js']; }), [['guia.js', 'tat']], ['placa', 'resto'].map(function (p) { return ['tat.js', p]; }), ENS.map(function (e) { return ['guia.js', e]; }), ENS.concat('lim', 'pen', 'sed', 'pc', 'cbr').map(function (e) { return ['comum.js', e]; }),
  ENS.concat('tat', 'lim', 'pen', 'sed', 'pc', 'cbr').map(function (e) { return ['estresse.js', e]; }),
  ['conta', 'preparo', 'inteiro', 'jogos', 'erros', 'teimoso 1', 'teimoso 2', 'teimoso 3'].map(function (p) { return ['pen.js'].concat(p.split(' ')); }),
  ['conta', 'jogo', 'erros', 'teimoso 1', 'teimoso 2'].map(function (p) { return ['sed.js'].concat(p.split(' ')); }),
  ['conta', 'jogo 1', 'jogo 2', 'erros 1', 'erros 2', 'teimoso 1', 'teimoso 2'].map(function (p) { return ['pc.js'].concat(p.split(' ')); }),
  ['conta', 'jogo 1', 'jogo 2', 'erros 1', 'erros 2', 'teimoso 1', 'teimoso 2'].map(function (p) { return ['cbr.js'].concat(p.split(' ')); }),
  ['tat', 'pic', 'lim', 'sed', 'pc'].map(function (e) { return ['jato.js', e]; }),
  ['ll1', 'll2', 'lp', 'fim', 'erros'].map(function (p) { return ['lim.js', p]; }));   // o ensaio 5 se joga pela dica no próprio lim.js, em partes
if (filtro) lista = lista.filter(function (q) { return q.join(' ').indexOf(filtro) >= 0; });
const t0 = Date.now(); let ruins = 0, total = 0;
function um() {
  const q = lista.shift(); if (!q) return Promise.resolve();
  return new Promise(function (fim) {
    let txt = ''; const p = spawn(process.execPath, [path.join(__dirname, q[0])].concat(q.slice(1)), { cwd: path.resolve(__dirname, '..') }), limite = setTimeout(function () { txt += '\nFALHA  passou de 2 minutos'; p.kill(); }, 120000);
    p.stdout.on('data', function (d) { txt += d; }); p.stderr.on('data', function (d) { txt += d; });
    p.on('close', function (c) {
      clearTimeout(limite); const n = (txt.match(/^ok /gm) || []).length, f = txt.split('\n').filter(function (l) { return /^FALHA|^FAIL|Error:/.test(l); }); total += n;
      if (c || f.length) ruins++;
      console.log((c || f.length ? 'FALHA  ' : 'ok     ') + q.join(' ').replace('../scripts/', '') + (n ? ', ' + n + ' conferências' : '') + (f.length ? '\n         ' + f.slice(0, 6).join('\n         ') : c ? '\n' + txt.slice(-600) : '')); fim();
    });
  }).then(um);
}
Promise.all(Array.from({ length: Math.max(2, Math.min(9, os.cpus().length - 2, Math.floor(os.freemem() / 6e8))) }, um)).then(function () { console.log('\n' + (ruins ? ruins + ' teste(s) com falha' : 'Tudo certo') + ': ' + total + ' conferências em ' + ((Date.now() - t0) / 1000).toFixed(0) + ' s'); process.exitCode = ruins ? 1 : 0; });
