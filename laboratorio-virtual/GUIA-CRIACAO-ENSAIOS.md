# Como criar um ensaio no EduSolos 3D

Este guia leva da ideia ao ensaio jogável. Ele descreve o motor como está na versão 20 (dezembro de 2026), com o que aprendemos nos quatro primeiros ensaios: Amostragem (`amo`), Tátil-visual (`tat`), Umidade rápida (`umi`) e Massa específica (`pic`).

O exemplo da seção 3 é um ensaio inteiro e funciona se for copiado como está.

## 1. As regras que não mudam

1. **JavaScript puro e Three.js r128**, em funções fechadas `(function (root) { ... })(this)`. Sem módulos, sem empacotador. Tem que abrir com dois cliques no `index.html` (`file://`).
2. **Nada de arquivo externo:** textura, som e reflexo são gerados em código. Não use `fetch`, `TextureLoader`, PNG ou MP3.
3. **O que serve a dois ensaios fica no motor.** A pasta do ensaio só tem o que é dele: a posição das peças, a norma e as contas.
4. **O aluno faz, o jogo confere.** Quantidade, leitura e ponto certo são decididos pela pessoa. O erro é permitido, tem consequência no resultado e aparece nos pontos a rever.
5. **O jogo nunca deixa a pessoa sem saída.** Toda recusa diz o que fazer, e a dica sempre leva ao fim.
6. **Valor de norma vem da norma.** O que for exemplo fica marcado como exemplo no código e no caderno.

## 2. Onde fica cada coisa

| Pasta ou arquivo | Papel |
| :--- | :--- |
| `engine/assay-shell.js` | A casca: mão, mira, rótulo, holograma, gestos, vistas de perto, teclado, relógio, café, reinício e resultado |
| `engine/systems.js` | Sistemas prontos para regras e cenas (seção 7) |
| `engine/maos.js` | As mãos: qual pose, presa a quê e em que ponto toca |
| `engine/assay-runner.js` | Relógio, seta-guia, holograma e ciclo de vida |
| `engine/hud.js`, `hud.css` | Tudo o que aparece na tela |
| `engine/anim-engine.js` | Animações |
| `engine/interaction.js`, `fps-controller.js` | Mira, colisão na bancada, andar e olhar |
| `engine/mats.js`, `models.js`, `poses.js` | Materiais, formas básicas e luz, poses na mão |
| `engine/soil.js` | Solos e contas de lote |
| `engine/particulas.js` | Poeira e respingo, em todo despejo, sem o ensaio pedir |
| `engine/synth.js`, `musica.js`, `sound.js` | Sons sintetizados, partitura e o motor que toca. A aba Sons do estúdio deixa ouvir cada um |
| `engine/labroom.js`, `scene-composer.js` | A sala em volta da bancada |
| `models/` | As peças: `recipientes`, `balancas`, `termicos`, `ensaios-prep`, `ensaios-car` |
| `ensaios/<nome>/` | `scene.js`, `rules.js`, `notebook.js`, `index.js`, e as regras em partes se passarem de umas 400 linhas (seção 5) |
| `ensaios/registry.js` | A lista dos ensaios jogáveis |
| `testes/` | Testes automáticos, em Node: `node testes/rodar.js` |
| `ENSAIOS.md` | Como cada ensaio está feito e o rascunho dos próximos |
| `studio.html`, `estudio/` | Estúdio: mostra modelos, ensaios inteiros, salas, peças na mão, solos, materiais e sons. Modelo novo no catálogo aparece sozinho |

**Coordenadas.** Nas regras e nas posições usamos `[x, y, z]` em centímetros: `x` ao longo da bancada, `y` da parede para a pessoa e `z` para cima. O tampo fica em `z = 90`. O Three.js usa `(x, z, y)`; `posOf` e `setPos` fazem a troca.

## 3. Um ensaio completo

Pesar uma cápsula vazia, pôr solo com a concha e pesar de novo.

### Registro

Em `ensaios/registry.js`, com o mesmo id que o laboratório usa em `TESTS` (`lab3d.js`). Para o resumo oferecer o próximo ensaio, ponha o id também em `ORDER`.

```js
// ensaios/registry.js
register('demo', {
  n: 'Pesagem de exemplo',
  files: ['ensaios/demo/scene.js', 'ensaios/demo/rules.js', 'ensaios/demo/notebook.js', 'ensaios/demo/index.js'],
  factory: 'EduSolosEnsaioDemo',
  soilConfig: { modo: 'padrao', solo: 'areia_argilosa', opcoes: ['areia_argilosa'] }
});
```

### A cena

Só monta e posiciona. As peças vêm de `models/`.

```js
// ensaios/demo/scene.js
(function (root) {
  'use strict';
  function cena(opt) {
    const SOIL = opt.soil, SYS = root.EduSolosSystems, REC = root.EduSolosModels.recipientes;
    // materiais, luz, câmera e a sala em volta da bancada de BL centímetros
    const L = SYS.labScene(opt, { active: ['demo'], BL: 450 });
    const T = L.T, K = L.K, MT = L.MT, M = L.M, P = L.P, Z = L.Z, BL = L.BL, root3 = L.root3, item = L.item, station = L.station, grp = L.grp;
    const soilM = function () { return L.soilMat(MT.col(SOIL.cor)); };

    const cad = grp(root3, 22, 72, Z); K.caderno(cad, 0, 0, 0);
    station('caderno', cad, [], { name: 'Caderno', anchor: [22, 72, Z + 2] });

    const bacia = grp(root3, 46, 36, Z);
    REC.baciaComSolo({ M: M, lathe: P.lathe }, bacia, { scale: 1, soilMat: soilM() });
    item('bacia', 'saco', bacia, { name: 'Bacia com a amostra', lip: 8.5, hw: 17, home0: [46, 36, Z] });

    const conchaG = grp(root3, 48, 70, Z); conchaG.rotation.y = Math.PI / 2;
    const noFundo = REC.concha({ T: T, M: M, K: K, put: P.put }, conchaG, { scale: 0.74, soilMat: soilM() }).soil;
    item('concha', 'concha', conchaG, { name: 'Concha', lip: 1.6, hw: 6, load: 0, home0: [48, 70, Z], restRot: [0, Math.PI / 2, 0],
      show: function () { SYS.scoopLoad(noFundo, this.load / SYS.CONCHA); } });

    const capG = grp(root3, 72, 66, Z);
    const solo = REC.capsulaNumerada({ T: T, M: M, MT: MT, lathe: P.lathe }, capG, { label: 'C-1', soilMat: soilM() }).soil;
    item('cap', 'capsula', capG, { name: 'Cápsula C-1', lip: 3.85, hw: 3.4, tare: 18.42, solo: 0, home0: [72, 66, Z],
      show: function () { solo.visible = this.solo > 0.5; solo.scale.y = Math.max(0.15, Math.min(2.9, this.solo / 62 * 2.7)); } });

    const balG = new T.Group(); root3.add(balG);
    const bal = root.EduSolosModels.balancas.bancada({ T: T, M: M, MT: MT, Z: Z, bx: P.bx, cyl: P.cyl, put: P.put }, balG, 90, 22, 26, 32, Z + 7.4, 9.2, { digits: 6, unit: 'g' });
    station('bal', balG, [bal.pan], { name: 'Balança de precisão', readout: { key: 'bal', post: 0 }, pan: bal.pan, tex: bal.tex, anchor: bal.pan });

    const grM = soilM(), grains = SYS.soilGrains(L, 14, 0.45, grM);
    root3.traverse(function (m) { if (m.isMesh) m.receiveShadow = true; });

    return {
      T: T, Z: Z, SOIL: SOIL, LR: L.LR, scene: L.scene, cam: L.cam, root3: root3, IT: L.IT, ST: L.ST, mats: MT,
      posOf: L.posOf, setPos: L.setPos, paint: function () {}, grains: grains, grM: grM, drops: [],
      SPOTS: [{ n: 'Amostra e balança', x: 66, y: 148, yaw: 0, pitch: -0.52 }],
      BOUNDS: L.BOUNDS, BLOCKED: L.BLOCKED,
      DROPS: [{ z: Z, x0: 4, x1: BL - 4, y0: 6, y1: 86 }],
      FOC: { bal: { eye: [bal.pan[0], bal.pan[1] + 34, Z + 26], at: [bal.pan[0], bal.pan[1], Z + 8] } }
    };
  }
  root.EduSolosDemoScene = cena;
})(this);
```

### As regras

Não conhecem mouse nem DOM. Recebem a cena (`sc`), as animações (`an`), os avisos (`hud`) e a casca (`cb`).

```js
// ensaios/demo/rules.js
(function (root) {
  'use strict';
  function regras(sc, an, hud, cb) {
    const IT = sc.IT, ST = sc.ST, SYS = root.EduSolosSystems, num = SYS.num, S = {}, lastR = { bal: '0,00 g' };
    const cap = IT.cap, concha = IT.concha;

    function reset() {
      Object.assign(S, { h: 0, vazia: null, cheia: null, logs: [], issues: [], done: false });
      cap.solo = 0; concha.load = 0; cap.show(); concha.show();
      ST.bal.slots[0].it = null; cap.slot = null; bal.cancel(); leitura();
    }
    function nota(t) { S.logs.push(t); hud.toast('Anotado no caderno: ' + t, 'ok'); cb.onCad(); }
    function topo(it, dz) { const p = sc.posOf(it); return [p[0], p[1], p[2] + it.lip + (dz || 0)]; }

    // ---- balança: oscila, estabiliza e só então anota
    function massa() { const it = ST.bal.slots[0].it; return it ? it.tare + it.solo : 0; }
    function leitura() { const t = num(bal.disp('bal'), 2); lastR.bal = t + ' g'; ST.bal.tex.userData.paint(t, !bal.moving('bal')); }
    const bal = SYS.balance({ read: massa, show: leitura, done: function () {
      const g = Math.round(massa() * 100) / 100;
      if (cap.solo < 0.5) { if (S.vazia == null) { S.vazia = g; nota('cápsula vazia, ' + num(g, 2) + ' g.'); } return; }
      if (S.vazia == null) { S.issues.push('A cápsula foi pesada com solo sem ter sido pesada vazia.'); S.vazia = cap.tare; }
      if (S.cheia != null) return;
      S.cheia = g; nota('cápsula com solo, ' + num(g, 2) + ' g.');
      S.done = true; cb.onDone();
    } });
    function sai(it) { if (it === cap && cap.slot) { ST.bal.slots[0].it = null; cap.slot = null; bal.cancel('bal'); leitura(); } }

    // ---- despejar segurando o clique
    const pourer = SYS.pourer({ an: an, sc: sc, sound: cb.sound, toast: function (t, k) { hud.toast(t, k); }, onFocus: cb.onFocus, onGauge: cb.onGauge, onEnd: cb.onRegrab });
    const session = SYS.sessions([pourer]);

    // ---- o que acontece ao usar a peça da mão (h) no alvo (tg)
    function resolve(h, tg) {
      if (h === cap && tg === 'bal') {
        return { label: 'Pesar', fit: [ST.bal.pan, [0, 0, 0]], go: function () {
          ST.bal.slots[0].it = cap; cap.slot = ['bal', 0];
          an.arcGlide(cap, ST.bal.pan, [0, 0, 0], 0.34, function () { cb.sound('put', 'capsula'); bal.start('bal', cap); });
        } };
      }
      if (h === cap && tg === 'bacia') {
        if (cap.solo < 0.5) return { label: 'A cápsula está vazia' };
        return { label: 'Devolver o solo à bacia', go: function () {
          an.pourTo(cap, topo(IT.bacia, -1), { lot: sc.SOIL.id, mid: function () { cap.solo = 0; cap.show(); }, done: function () { cb.onRegrab(cap); } });
        } };
      }
      if (h === concha && tg === 'bacia') {
        const cheia = concha.load > 0;
        const fim = { mid: function () { concha.load = cheia ? 0 : SYS.CONCHA; concha.show(); }, done: function () { cb.onRegrab(concha); }, lot: sc.SOIL.id };
        return { label: cheia ? 'Devolver o solo à bacia' : 'Encher a concha', go: function () { an[cheia ? 'pourTo' : 'scoopFrom'](concha, topo(IT.bacia, -1), fim); } };
      }
      if (h === concha && tg === 'cap') {
        if (!concha.load) return { label: 'A concha está vazia', msg: 'Encha a concha na bacia antes.' };
        if (cap.solo >= 50) return { label: 'Já tem solo', msg: 'Pese a cápsula, ou devolva o solo à bacia.' };
        return { label: 'Pôr solo na cápsula', go: function () {
          pourer.open(SYS.scoopPour(an, concha, topo(cap, 0.5), sc.SOIL.id, {
            rate: 26, min: 50, max: 72, level: function () { return cap.solo; }, left: function () { return concha.load; },
            add: function (g) { cap.solo += g; concha.load = Math.max(0, concha.load - g); cap.show(); concha.show(); leitura(); },
            gauge: function (v) { return SYS.dose(v, 50, 70, num(v, 0) + ' g', 'O método pede uns 60 g'); },
            ok: function () { if (cap.slot) bal.start('bal', cap); },
            msg: { start: 'Segure o clique para pôr o solo e solte perto de 60 g.', below: 'Ainda é pouco solo. Segure o clique para pôr mais.', over: 'A cápsula encheu.', empty: 'A concha esvaziou. Encha de novo para completar.' }
          }));
        } };
      }
      return null;   // sem uso aqui: a peça pode ser solta na bancada
    }

    // ---- o próximo passo: [dica, peça a pegar, onde usar, outros lugares que servem?]. A dica e as setas saem daqui
    function next() {
      if (S.done) return ['Pesagem concluída. Esc abre o menu.', null, null];
      if (S.vazia == null) return ['Leve a cápsula vazia à balança.', 'cap', 'bal'];
      if (cap.solo < 50) return concha.load ? ['Ponha o solo na cápsula.', 'concha', 'cap'] : ['Pegue a concha e encha na bacia.', 'concha', 'bacia'];
      return ['Leve a cápsula com solo à balança.', 'cap', 'bal'];
    }
    const G = SYS.guide(IT, next);

    reset();
    return {
      reset: reset, getState: function () { return S; }, resolve: resolve, session: session,
      next: G.next, hintText: G.hintText, guideTarget: G.guideTarget,
      onPick: function (it) { sai(it); return null; }, isPlaced: function (it) { return !!it.slot; },
      readings: function () { return lastR; },
      steps: function () { return SYS.steps([['Pesar a cápsula vazia', S.vazia != null ? 1 : 0, 1], ['Pôr uns 60 g de solo e pesar', S.cheia != null ? 1 : 0, 1]]); },
      issues: function () { return S.issues.slice(); },
      infoText: function (id) {
        if (id === 'concha') return ['Concha', concha.load ? 'Com uns ' + num(concha.load, 0) + ' g de solo.' : 'Vazia. Encha na bacia.'];
        return [(IT[id] || ST[id]).name, id === 'cap' ? (S.vazia == null ? 'Ainda não foi pesada vazia.' : 'Vazia: ' + num(S.vazia, 2) + ' g.') : ''];
      },
      advance: function (dh) { S.h += dh; }, tickReal: function (dt) { bal.tick(dt); session.tick(dt); },
      clockInfo: function () { return { h: S.h, rows: [] }; }, timeSugs: function () { return []; }
    };
  }
  root.EduSolosDemoRules = regras;
})(this);
```

### O caderno

```js
// ensaios/demo/notebook.js
(function (root) {
  'use strict';
  const num = root.EduSolosSystems.num;
  root.EduSolosDemoNotebook = {
    html: function (S) { return '<table class="tat-mx"><tbody><tr><th>Cápsula vazia</th><td>' + num(S.vazia, 2) + ' g</td></tr><tr><th>Com solo</th><td>' + num(S.cheia, 2) + ' g</td></tr></tbody></table>'; },
    result: function (S) { return { title: 'Pesagem concluída', lead: 'A massa de solo é a diferença das duas pesagens.', rows: [['Solo', num(S.cheia - S.vazia, 2) + ' g']], obs: S.issues.slice() }; }
  };
})(this);
```

### O index

```js
// ensaios/demo/index.js
(function (root) {
  'use strict';
  root.EduSolosEnsaioDemo = function (o) {
    return root.EduSolosShell.create(o, {
      id: 'demo', short: 'Exemplo', title: 'Exemplo · Pesagem', enterText: 'Preparando a bancada…',
      keys: [['Segurar', 'Despejar']],
      scene: root.EduSolosDemoScene, notebook: root.EduSolosDemoNotebook,
      rules: function (sh, cb) { return root.EduSolosDemoRules(sh.sc, sh.an, sh.hud, cb); }
    });
  };
})(this);
```

## 4. O que a cena devolve

| Campo | Para quê |
| :--- | :--- |
| `scene`, `cam`, `root3`, `LR`, `mats` | Cena, câmera, grupo das peças, sala e materiais |
| `IT`, `ST` | Peças que se pegam e estações fixas, criadas com `item` e `station` do `labScene` |
| `posOf`, `setPos`, `paint`, `grains`, `grM`, `drops` | O que as animações usam. `drops` são as gotas de quem usa o conta-gotas |
| `SPOTS`, `BOUNDS`, `BLOCKED` | Trechos da bancada e até onde se anda |
| `DROPS` | Tampos onde se pode soltar: `{ z, x0, x1, y0, y1 }` |
| `FOC` | Vista do botão direito: `{ id: { eye, at } }`. Sem ela, a casca calcula uma |
| `extraObstacles` | Área reservada na bancada, como onde a tampa do speedy pousa |

**Peça** (`item(id, kind, grupo, {...})`): `name`; `home0`, o lugar dela; `restRot`, o giro em repouso; `lip` e `hw`, a altura e o raio da boca, por onde sai o que se despeja; `tilt`, quanto inclina; `show()`, que redesenha conforme o estado. `noDrop` impede soltar na bancada. `com` diz em que outra peça ela vai junto (a cápsula na bandeja). O `kind` escolhe a pose em `engine/poses.js`.

**Estação** (`station(id, grupo, vagas, {...})`): `name`, `anchor`, `accepts` e `readout: { key, post }`, que mostra a leitura ampliada.

## 5. O contrato das regras

**Obrigatórios:** `reset`, `getState`, `resolve`, `next`, `hintText`, `guideTarget`, `steps`, `issues`, `infoText`, `advance(horas)`, `tickReal(dt)`, `clockInfo`, `timeSugs`.

**Se precisar:**

| Função | Devolve |
| :--- | :--- |
| `tap(alvo)` | Clique de mão vazia num equipamento. `true` se fez algo |
| `onPick(peça)` | O motivo de não poder pegar, ou `null`. É onde a peça sai da vaga |
| `onDrop(peça, aoLugar)` | Avisa que foi solta |
| `isPlaced(peça)` | `true` se está encaixada; "Organizar bancada" não mexe nela |
| `holdKind(alvo)` | Gesto de segurar o clique, de mão vazia: `{ k, dur }` |
| `heldHoldKind(peça, alvo)` | O mesmo com algo na mão. `label` vira "Segure o clique para…" |
| `session` | Os sistemas de segurar o clique com vista própria (seção 7) |
| `peek(alvo, peça)` | Mostrador só de olhar uma peça |
| `readings()` | Textos das balanças, para a leitura ampliada |
| `rate(ritmo)` | Horas de ensaio por segundo. O normal é 0,02 (72 vezes o real) |
| `cadAction(ação, valores)` | Responde a `data-cad="ação:valor"` do caderno |
| `boardSteps()` | Etapas para o quadro branco, se forem mais de 6 |

**`resolve(peça, alvo)`** é o coração do ensaio:

- `{ label, go }`: dá para fazer. `go` é chamado com a mão já vazia; no fim, `cb.onRegrab(peça)` devolve à mão.
- `{ label, msg }`: não dá, e `msg` diz o que fazer antes.
- `fit: [[x, y, z], [rx, ry, rz], peça]`: a peça **encaixa** ali. Mostra o holograma no lugar exato e atrai a mira para perto da vaga. Só use em encaixe, nunca em despejar ou acender. A peça do terceiro valor é opcional, para quando a mão segura outra (o pegador com a cápsula).
- `null`: sem relação, e a peça pode ser solta ali.

**Regras grandes, em partes.** Quando passarem de umas 400 linhas, separe por equipamento, como nos ensaios 1 e 3. O `rules.js` monta um objeto `x` com a base (`sc`, `an`, `hud`, `cb`, `S`, `IT`, `ST`...) e junta nele o que cada parte devolve: `Object.assign(x, root.EduSolosAmoEstufa(x))`. Cada parte desmonta a base no começo e chama as outras por `x.nome()`. O estado `S` é sempre o mesmo objeto: no `reset`, use `Object.assign(S, ...)`, nunca `S = ...`.

**O que a casca oferece em `cb`:** `onCad()`, `onRegrab(peça)`, `onReturn(peça, fim)`, `onFocus(id ou pose, segundos)`, `onGauge(mostrador)`, `onRead({ title, unit, max, step, value, ok })`, `sound(nome, tipo)`, `onDone()`.

## 6. O que o index escolhe

Além do que está no exemplo, `EduSolosShell.create(o, cfg)` aceita:

| Opção | Uso |
| :--- | :--- |
| `hand: { kind, max }` | Levar várias peças do mesmo tipo |
| `inside(id, peça)` | A mira prefere o que está dentro: `{ ids, near }` |
| `redirect(alvo, peça)` | Mirar numa peça guardada vale pelo equipamento. A peça vem vazia quando a mão está vazia |
| `label(id, item, estação)` | Rótulo próprio de mão vazia |
| `gestures: { nome: { start, step, end, move, pose } }` | Um gesto de segurar. `step` devolve `'fim'` para acabar |
| `on: { ... }` | Ganchos: `press`, `grab`, `pickUp`, `use`, `useLabel`, `sendHome`, `land`, `focus`, `hover`, `release`, `frame`, `reset`, `close`, `q` |
| `coffee: { gx, gy, px, py }` | O café na bancada |
| `freeCad`, `wideCad`, `leaveOnPick`, `lookPose` | Caderno sem soltar a câmera, caderno estreito, sair da vista ao pegar, vista própria |

Quase tudo se resolve sem ganchos. Se dois ensaios precisarem do mesmo gancho, ele vira opção da casca.

## 7. Sistemas prontos

Em `EduSolosSystems`. Antes de escrever um gesto novo, procure aqui.

| Preciso de… | Use |
| :--- | :--- |
| Começar a cena | `labScene(opt, { active, BL, staticOven, mark })` e `soilGrains`. `bench: 'car'` usa a bancada de Caracterização |
| Estufa com porta, botões e secagem | `EduSolosOven` (`scene`, `rules` e `hooks`), em `engine/oven.js` |
| Cápsulas numa bandeja, da pesagem úmida à seca, com estufa, dessecador e a dica desse trecho | `EduSolosCapsulas` (`scene`, `rules` e `hooks`), em `engine/capsulas.js` |
| Compactar em camadas: cilindros, soquetes e energias da NBR 7182, golpes e cobertura | `EduSolosCompactar`, em `engine/compactar.js` |
| Moldar em camadas: quanto solo pôr, golpear, rasar e conferir a sobra | `EduSolosMoldagem`, em `engine/moldagem.js` |
| Papel-filtro que se pega, se põe e se tira com a mão | `EduSolosPapel`, em `engine/moldagem.js` |
| Peça que pousa de cabeça para baixo | `it.restRot = [0, 0, Math.PI]` e `it.viraZ` com a altura dela |
| Prensa com motor, que para em cada leitura | `EduSolosPrensa.motor`, em `engine/prensa.js` |
| Ler um relógio comparador | `cb.onRead({ relogio: true, value, ini, title, max, ok })` |
| Arrastar num gráfico do caderno | `SYS.grafico({ arrasta: 'nome' })`, `rules.cadDrag(nome, ponto, soltou)` e `SYS.doGrafico` |
| Segurar para completar um trabalho (misturar, rasar, bombear), continuando de onde parou | `EduSolosCompactar.trabalho` |
| Pingar água sobre o solo de uma bandeja e misturar com as mãos até uma cor só | `EduSolosMistura` (`campo`, `gotas` e `maos`), em `engine/mistura.js` |
| Perguntar algo com botões, com o ensaio parado | `hud.pergunta({ t, texto, ops })` |
| Alavanca que sobe e desce com o mouse (macaco, prensa) | `EduSolosCompactar.alavanca` |
| Pisseta sobre a boca de um recipiente | `jato`, com o `pourer` |
| Balança que oscila e anota | `balance({ read, show, done })` |
| Despejar aos poucos | `pourer`, e `scoopPour` para a concha |
| Pingar até o traço | `dropper` |
| Trabalhar com o cursor sobre uma superfície | `surface` |
| Mexer dentro de um recipiente | `stirrer` |
| Espátula que fica e mexe dentro de peças | `spatula` |
| Manter uma cadência, à mão ou com motor | `ritmo` |
| Mostrar um trabalho demorado, sem gesto | `assistir` |
| Pôr peças em outra bancada, virada | `lugar` e `FRENTE`, com `labScene({ leva })` para os equipamentos parados |
| Reunir os gestos acima | `sessions([...])`, devolvido como `session` |
| Pegar peça quente, uma por vez | `gripper` (o pegador da estufa) |
| Acender com fósforo | `match` |
| Solo que aparece mesmo quando é pouco | `soilView` |
| Concha que guarda o que sobra | `CONCHA` (250 g) e `scoopLoad` |
| Decantação por tamanho de grão | `column` |
| Lavar uma peça no tanque da sala | `SYS.tanque` (cena) e `SYS.enxague` (sessão) |
| Mão da pessoa, com poses (só no LP do ensaio 5) | `EduSolosMaos` (modelo em `models/mao.js`) |
| Dois métodos abertos ao mesmo tempo: a dica segue o último mexido | `SYS.metodos` |
| Mostrador com a barrinha de quanto falta | `dose(valor, min, max, texto, rótulo)` |
| Dica e seta juntas | `guide(IT, next)` |
| Peças que encaixam umas sobre as outras e andam juntas | `pilha` |
| Descer uma peça que flutua num líquido | `mergulho` |
| Medir volume de frente, com o nível ampliado | `pourer` com `lado: { dist, desce }` e `gauge` com `nivel: { v, alvo, max, cor }` |
| Ler uma haste graduada no menisco | `cb.onRead({ haste: true, ... })` |
| Tampar e virar uma proveta na mão | `sh.emborca(t, meio, longe)`, num gesto de segurar |
| Despejar um líquido de uma vez | `an.pourTo(h, alvo, { liquido: { color, radius, opacity } })` |
| Lavar uma peça sob a torneira, com poça que turva | `enxague` |
| Escovar a malha de uma peneira, por baixo e por cima, segurando o clique | `escova` |
| Peças que moram numa bandeja e vão junto com ela | `vagas` |
| Peneirar com a peça na mão | `sh.sacode(dt)`, num gesto de segurar |
| Gráfico no caderno, com eixo logarítmico | `grafico` (`liga: true` une os pontos) |
| Etapas do painel | `steps([[texto, feitas, total], ...])` |

**Mostrador** (`onGauge`): `{ t, label, k, z, pronto }`. `k` de 0 a 1 acende a borda; `z` é `'ok'` no ponto e `'alto'` quando passou; `pronto` diz o próximo passo e troca o botão "Voltar" por "Continuar". O menisco usa `{ dy, tol }` e a proveta, `{ bands }`, e os dois aparecem ampliados.

## 8. O que aprendemos sobre jogar bem

**Mão e mira**
- Todo gesto parte da mão da pessoa. Nada surge ao lado do alvo.
- A ferramenta entra de lado e não cobre o que importa. O cabo sai para a direita.
- Uma ação por clique. Encher a estufa de uma vez parecia defeito; uma cápsula por clique, com a porta já aberta, ficou claro.
- Mirar perto da vaga basta. Mirar no que já está guardado não pode travar.
- Tudo o que tem solo devolve solo a algum lugar.

**Quantidade e ponto**
- Segurar faz, soltar conclui. Pouco não conclui, demais tem consequência.
- O recipiente mostra a mudança desde o primeiro grama, e o que diminui, diminui aos poucos.
- Nunca esvazie nem descarte por conta própria. Sobrou na concha, fica na concha.
- Se a pessoa faz certo e nada muda, falta retorno: diga o que falta ("Falta água").
- Ao chegar ao ponto, diga que chegou e como seguir.

**Vista de perto**
- Afaste mais do que parece preciso. A mão e a ferramenta ocupam metade da tela.
- Durante o trabalho, só a peça, o mostrador e o que fazer.
- Vista que prende a câmera cansa. Use para menisco, placa e leitura; para o resto, a pessoa se aproxima andando.

**Tempo**
- Só se dosa segurando o clique quando a quantidade entra na conta ou é o que se aprende. No resto, um clique e a animação bastam.
- Avançar o tempo é sempre um salto: a tela escurece e diz quanto passou. Nada de acelerar à vista.
- Nada seca com a porta aberta, e a dica lembra de fechar.

**Dica e seta**
- A dica vem do estado, nunca de "já clicou". Pôr na estufa não é ter secado.
- Com uma peça na mão, a vez é dela.
- Faça a mesma etapa em todas as réplicas antes da seguinte.

## 9. Textos

- Português do Brasil, vírgula decimal, espaço antes da unidade: `25,4 g`, `18,2 %`, `105 °C`. Use `EduSolosSystems.num`.
- Rótulo da mira: verbo no infinitivo, até 5 palavras ("Pôr solo na cápsula").
- Dica: uma frase, no imperativo ("Leve a cápsula C-1 à balança.").
- Etapa: verbo no infinitivo, até 9 linhas.
- As mesmas palavras em todos: Pôr, Encher, Despejar, Devolver, Encaixar, Pesar, "Passe o tempo (R)", Concha, Pisseta, Cápsula C-1, Balança de precisão.
- `hud.toast(texto, tipo)`: `'info'` orienta, `'ok'` confirma, sem tipo alerta em amarelo.
- Cite a norma no caderno. Não copie trechos dela nem ponha o PDF no repositório.

## 10. Modelos, materiais e poses

**Modelos** ficam em `models/`, com a base em `y = 0`, e entram no catálogo com `EduSolosCatalog.register(id, { name, cat, build })` para aparecer no `studio.html`. Um arquivo novo precisa do `<script>` em `index.html` e em `studio.html`, depois de `engine/models.js`, e do nome em `CORE_SCRIPTS`, no validador.

**Materiais prontos** em `MT.M`:

| Tipo | Nomes |
| :--- | :--- |
| Metal | `steel`, `aluD`, `inoxD`, `steelDark`, `alum`, `chrome`, `brass` |
| Porcelana e azulejo | `porc`, `porcIn`, `azulejo` |
| Vidro | `glass`, `glassEdge` |
| Bancada | `granite`, `graniteEdge` |
| Fosco | `rubber`, `wood`, `plastic`, `plasticDark`, `plasticGray`, `paint`, `paintGray`, `gasket`, `foot`, `shelf`, `paperTag` |

- Precisou de cor própria? Prefira `MT.lamShared` e `MT.phoShared`, que reaproveitam. Metal próprio: `MT.std`, com `metalness` até 0,75.
- Vista de cima, peça escura e metálica fica preta. Use até 0,30.
- Cor em material guardado para reúso só pode ser convertida uma vez (foi o defeito do copo preto).
- Vidro, líquido e etiqueta: `castShadow = false`; líquido com `depthWrite: false` e `renderOrder` crescente de dentro para fora.
- Texto em superfície: `MT.plateTex`. Visor: `MT.lcdTex`.
- Entre duas superfícies paralelas, deixe ao menos 0,06 cm.
- Peça apoiada em outra: some a altura do apoio. A proveta entrava 0,6 cm no suporte.

**Poses:** cadastre o `kind` em `engine/poses.js` com `offset`, `rot`, `label`, `assay` e `catId`, e ajuste na aba "Poses na Mão" do estúdio. A frente da peça é `+x`.

## 11. Animações

| Função de `an` | Para quê |
| :--- | :--- |
| `anim(s, fn(u), fim)`, `seq([[s, fn], ...], fim)` | Uma etapa ou várias em sequência |
| `glide`, `arcGlide(peça, destino, giro, s, fim, altura)` | Levar até um lugar, reto ou em arco |
| `pourTo`, `scoopFrom`, `squirt` | Despejar, encher a concha, esguichar |
| `pourStream`, `hideStream`, `grainsFlow`, `vaporPlume` | Filete, grãos caindo, vapor |
| `yawTo`, `carry` | Virar a peça para o alvo sem salto de giro |
| `sm(u)`, `lerp` | Suavizar e interpolar |
| `isBusy()` | Há animação correndo; a casca ignora cliques enquanto isso |

- Interpole posição **e** giro (`quaternion.slerp`). Trocar só o ângulo dá tranco.
- Gesto contínuo tem velocidade própria, que cresce e cai. Nunca volte à posição inicial num quadro só.
- Uma peça dentro de outra (cápsula no pegador) é filha dela só enquanto durar, e volta para `root3` com `attach`.
- Partículas e filetes já existem na cena. Não crie objeto a cada quadro.

## 12. Solos, sons e tempo

- **Solos** em `engine/soil.js`: `areia_argilosa`, `argila_mole`, `pedregulho`, `arenoso`, `siltoso`, `argiloso`. Só a areia argilosa foi ajustada com uso; os outros são exemplos a conferir. No registro, `modo: 'padrao'` usa um solo e `modo: 'conjunto'` usa vários.
- **Lote de solo:** `lot`, `mass`, `mix`, `take`, `airDry`. O lote lembra da umidade (`w`), dos torrões (`br`), da peneira por onde passou (`sv`) e daquela em que ficou retido (`ret`).
- **Sons** pelo `cb.sound(nome, tipo)`:
  - `put` e `pick` com o `kind` ou `snd` da peça. Peça nova: diga de que é feita em `FEITA` (`engine/sound.js`).
  - `rub` com `suave`, `aspero`, `peneira`, `grind`, `pasta` ou `rolinho`, até o `stop`; `agua` com `corre` (até o `stop`), `jato` ou `torneira`.
  - `liga` e `desliga` com `bomba`, `dispersor`, `motor`, `fogareiro` ou `chiado`; `chave`, `golpe`, `solo`, `pasta`, `beep` e os outros da lista `SOUND` da casca.
  - Som novo: `reg(nome, nível em dB, variações, função)` em `engine/synth.js`. O nível é igualado sozinho. `node testes/som.js` acusa nome que não existe.
- **`tickReal(dt)`** corre em segundos de verdade (balança, chama, gesto). **`advance(horas)`** corre no relógio do ensaio (estufa, repouso). Não misture: o mesmo processo num só dos dois.

## 13. A sala e as bancadas

O laboratório da página inicial (`world.js`) e a sala em primeira pessoa usam a mesma planta: `x_ensaio = 860 − Y`, `y_ensaio = X`. Os quatro ensaios de hoje usam a bancada da frente (`x` de 0 a 450, `y` de 0 a 90).

| Zona | Ensaios | Lugar na sala |
| :--- | :--- | :--- |
| `prep` | `amo`, `tat`, `umi` | Bancada da frente |
| `car` | `pic` (hoje na bancada da frente), `lim`, `pen`, `sed` | `x` 770 a 860, `y` 60 a 480 |
| `com` | `pc`, `cbr` | Ilha, `x` 470 a 560, `y` 560 a 790 (`SYS.ILHA`); o tanque de imersão fica no chão, em `y` 488 a 550 |
| `agu` | `per`, `ade`, `exp`, `cis` | `x` 770 a 860, `y` 500 a 905 |
| `cam` | `spt`, `fra`, `ins` | Pátio, `LR.YARD`; a porta é `LR.DOOR` |

- `active` tira da sala os aparelhos que o ensaio monta. `zone` e `zones` escolhem o que fica no balcão extra e o que fica parado. `staticOven: false` tira a estufa fixa, se o ensaio tiver a dele.
- `LR.walk.mark(x0, y0, x1, y1)` impede atravessar a bancada e os equipamentos de chão.
- `frame: 'lab'` faz a sala usar as coordenadas do `world.js`. Existe no motor, mas nenhum ensaio atual usa: teste antes de depender.

## 14. Desempenho

O alvo é notebook com vídeo integrado e 8 GB. Medidas de dezembro de 2026, por ensaio: 500 a 740 malhas à vista, 265 a 285 mil triângulos (uns 85 % são da sala), 360 a 380 materiais e 32 a 34 MB de textura.

- Peça nova: até 3 mil triângulos; até 8 mil se for a estrela do ensaio.
- Muitas peças iguais: `InstancedMesh`, como em `recipientes.graos`.
- Não use `MeshPhysicalMaterial`: a compilação trava em vídeo integrado.
- Texturas e materiais compartilhados têm `userData.shared` e não podem ser descartados.
- Simulação própria para sozinha quando ninguém mexe, como as partículas.

## 15. Conferir antes de entregar

### O que já foi corrigido em outros ensaios

Leia antes de desenhar o fluxo e de novo antes de entregar.

1. **Quem faz é a pessoa.** Ela põe, espera, lê e tira. Nada volta sozinho da balança, e nada de "pesar as outras" num clique.
2. **Recipiente se pesa ou se zera vazio** antes de receber solo. Massa que já vem pronta é dita de onde veio.
3. **Nada voa sozinho pela sala.** Depois de usada, a peça fica por perto. Solo e água suja só andam aparados por outra peça.
4. **Ferramenta que se pega se usa.** Se ela só entra em animação, não deve ser pegável.
5. **O gesto imita a técnica:** sentido do giro, onde a mão apoia, por cima ou por baixo.
6. **Quantidade que importa se dosa segurando o clique,** e a vista não fecha antes do mínimo. Repetição sem valor didático é um clique.
7. **Ordem prática:** encher tudo e depois pesar tudo. A primeira peça que se pega é a primeira que se usa, e a seta leva à próxima.
8. **Equipamentos parecidos** têm cor, tamanho e placa diferentes.
9. **Modelos contínuos,** não formas geométricas coladas. Água tem nível, turbidez e escoamento.
10. **Peça solta** precisa caber inteira na bancada e continuar alcançável: atrás de vidro, atrás de outra peça, comprida.
11. **Peças empilhadas na mão** não podem se atravessar, nem com outra em cima.
12. **Nada repetido na bancada** (caderno, equipamento parado da sala), e nada na frente das setas.
13. **Sem beco sem saída:** tirar, largar e devolver fora de hora, em qualquer ponto. O teste `teimoso` procura isso.
14. **Peça fina** (menos de 4,6 cm) já tem folga na mira. O recipiente que a guarda deve valer por ela (`redirect`).
15. **Vidro não encosta no tampo:** no mesmo plano, ele tremula. A casca já sobe meio milímetro.
16. **Medir volume se vê de frente,** com o nível ampliado ao lado, e o líquido entra já com a cor dele.
17. **Ensaio com hora marcada espera pela pessoa.** O relógio para antes do momento importante, e o lugar errado é recusado com explicação, não punido no fim.
18. **Espera de meia hora ou mais** ganha sozinha o botão Avançar (V), se a dica começar com "Passe o tempo" ou "Passe uns" e `timeSugs` trouxer a espera.
19. **O fim passa pelo caderno.** Ele abre no gráfico, ou no resultado, e a conclusão vem ao fechar. Ponha o resultado no fim do caderno.
20. **Norma e prática separadas:** o que a norma não diz fica anotado como prática ou exemplo.

### Passo a passo

1. `node testes/rodar.js` termina com "Tudo certo". Leva menos de um minuto e não precisa de navegador. Para um ensaio novo:
   - ponha o nome em `NOME` (`testes/base.js`) e o id em `ENS` (`testes/rodar.js`);
   - em `testes/guia.js`, diga em `ESPECIAL` o que fazer nos gestos que não são "leve a peça ao alvo";
   - crie `testes/<id>.js` com o que só ele tem, usando `testes/tela.js` (mira, clique, segurar, teclas);
   - inclua a cena nova em `scripts/validate-catalog.js`.
2. Seguindo só a dica e a seta, o ensaio chega ao fim.
3. Fazendo na ordem errada, toda recusa tem explicação, e o erro permitido aparece nos pontos a rever.
4. Reiniciar no meio devolve tudo: peças, porta, tampa, chama, solo e caderno.
5. Nenhuma peça atravessa outra em repouso, e cada uma volta ao lugar com Q.
6. Sair e entrar três vezes não deixa som tocando nem fica mais lento.
7. Na tela: a ferramenta não cobre o alvo, o rótulo cabe, o mostrador some no fim.
8. Os textos seguem a seção 9, e os valores de exemplo estão marcados.
9. Anote a mudança no histórico do `DOCUMENTACAO.md`.

## 16. Robustez, desempenho e celular

- **Independência de FPS**: nunca multiplique interpolações por fator fixo por quadro (`v += (alvo - v) * 0.2`); use sempre `1 - Math.exp(-k * dt)` e limite `dt <= 0.1`.
- **Guardas numéricas**: proteja divisões, raízes, logaritmos e projeções 3D contra `0`, `NaN` e `Infinity`; trate `0` válido com `v != null` (nunca `if (v)`).
- **Relógios sincronizados**: ao avançar tempo em ações automáticas (ex.: penetração, dispersão), passe sempre por `advance(dh)`; se dois equipamentos rodam em paralelo, calcule `Math.max(0, h0 + dur - S.h)` para não contar o mesmo intervalo duas vezes.
- **Seta-guia e dica íntegras**: `hintText(held, spot)` nunca deve retornar string vazia e `guideTarget(held, spot)` deve sempre apontar para um `id` existente em `IT`/`ST` (ou `{ em: [x, y, z] }` com números finitos).
- **Memória WebGL e ouvintes**: qualquer listener em `window`/`document` ou recurso extra fora da cena precisa ser limpo em `destroy()`; materiais/texturas compartilhados devem ter `userData.shared = true` (e clones descartáveis devem limpar `userData`).
- **Desktop + Celular**: evite mecânicas que exijam arrastar com precisão milimétrica; prefira cliques/toques diretos com prévia visual e respeite o tutorial automático (`Primeiros passos`).
- **Multi-solo**: sempre que possível, derive massas, umidades iniciais e faixas aceitas de `SOIL` (`engine/soil.js`) em vez de fixar constantes de um único solo.
- **Toque**: o toque vale na peça que está embaixo do dedo. Sessão com `aim` segue o dedo na tela; sem `aim`, o HUD mostra o botão Segurar; a que anda sozinha leva `sozinho: true`. Quem decide é `comoToca()`, em `SYS.sessions`.
- **Textos**: escreva para mouse ("Segure o clique", "Clique"). `mobTxt`, em `engine/hud.js`, troca as palavras no celular.
- **Testes do ensaio**: `conta` (fórmulas à mão), `jogo` (até o fim só pela dica) e `erros` (fora de ordem), mais a entrada em `testes/estresse.js`, `testes/comum.js` e `testes/rodar.js`. Depois, `CHECKLIST_QA.md` no computador e no celular.

## Um aparelho, um modelo

Cada aparelho tem um modelo só, o mais refinado que houver, e ele vale para todos os ensaios, para a sala parada e para o estúdio. Antes de modelar, procure no catálogo. Se um ensaio novo precisar de algo melhor, melhore o modelo comum em vez de fazer outro: assim todos ganham.

| Aparelho | Modelo |
| :--- | :--- |
| Mão | `models/mao.js`, uma malha com ossos; pose nova entra em `POSES` |
| Bandejas, cubas e a bandeja de cápsulas | `REC.chapa` e `REC.alca`, em `models/recipientes.js`; com solo em relevo, `CO.bandeja` |
| Cápsula de alumínio | `REC.capsulaNumerada`; sem número, `REC.capsula` (o mesmo perfil) |
| Provetas de até 250 cm³ | `SED.corpoProveta`; pronta, `SED.proveta250`. `traco(v)` põe o traço vermelho onde o ensaio pede |
| Proveta de 1.000 cm³, densímetro, banho | `SED.proveta`, `SED.densimetro`, `SED.banho` |
| Pisseta | `REC.pisseta`. A água sai de `socket_bico`, na direção `userData.dir` |
| Picnômetro, bomba, funil, béquer, dispersor, copo | `models/ensaios-car.js` |
| Molde, colar, prato-base, soquete, extrator | `models/compactacao.js`; com `cil.disco`, o molde ganha o lugar do espaçador |
| Prensa CBR / Marshall, tanque de imersão, relógio comparador, sobrecarga | `models/cbr.js`; `leve: true` nas peças de fundo |
| Balanças | `balancas.bancada` e `balancas.plataforma` |

As estações paradas (`models/world/`) usam esses mesmos modelos, pelo `deps(ctx)`.
