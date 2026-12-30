// Motor dos ensaios do EduSolos: a interface por cima da cena em primeira pessoa
// (mira, rótulo, dica, menu, passo a passo, caderno, relógio, lupa das balanças e resumo).
// O ensaio diz o que vai dentro: opt.title (linha do menu), opt.controls (lista de teclas),
// o HTML do caderno (setNotebook) e o resumo (showResult). As balanças com readout aparecem na lupa.
(function (root) {
  const KEYS = [['WASD', 'Andar'], ['Shift / espaço', 'Correr'], ['Clique', 'Pegar / usar'], ['Scroll', 'Girar ao pousar'],
    ['Segurar', 'Destorroar / peneirar'], ['Botão direito', 'Aproximar'], ['G', 'Seta-guia'], ['X', 'Trocar a cápsula da mão'], ['Q', 'Devolver'], ['C', 'Caderno'], ['R / T', 'Tempo']];
  const KEYS_MOB = [['Joystick', 'Andar (borda corre)'], ['Arrastar tela', 'Olhar em volta'], ['Toque na peça', 'Pegar ou usar o que está ali'], ['Botão da direita', 'Pegar, usar ou segurar o que está na mira'], ['Nome da peça', 'Toque para devolver ao lugar'],
    ['Caderno', 'Anotações e resultados'], ['Relógio', 'Passar o tempo']];
  function esc(t) { return String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  function keyLi(k) { const a = [].concat(k[0]); return '<li>' + a.map(function (x) { return '<kbd>' + esc(x) + '</kbd>'; }).join(' / ') + ' ' + esc(k[1]) + '</li>'; }
  let _hudSeq = 0;
  function createHud(opt) {
    const stage = opt.stage, reduce = opt.reduce, doc = document;
    const uid = 'ens' + (++_hudSeq);
    const idMnh = uid + '-mnh', idTwh = uid + '-twh', idRh = uid + '-rh';
    const ui = doc.createElement('div');
    ui.className = 'ens' + (opt.wideCad ? ' ens-wide' : ''); ui.hidden = true;
    ui.innerHTML =
      '<div class="ens-tl"></div>' +
      '<div class="ens-hint" aria-live="off"><p></p><button type="button" class="ens-skip" hidden>Pular</button><button type="button" class="ens-hx" aria-label="Esconder a dica">×</button></div>' +
      '<button type="button" class="ens-dica" hidden>Dica</button>' +
      '<div class="ens-top"><button class="ens-menu-b" type="button" aria-haspopup="dialog" aria-expanded="false">Menu<kbd>Esc</kbd></button></div>' +
      // menu no meio da tela, tudo à vista: ações à esquerda, o que fica ligado à direita, controles embaixo
      '<div class="ens-menu" hidden role="dialog" aria-modal="true" aria-labelledby="' + idMnh + '"><div class="ens-mn-b">' +
      '<div class="ens-mn-hd"><h2 id="' + idMnh + '">' + esc(opt.title || 'Menu') + '</h2></div>' +
      '<div class="ens-mn-g"><div class="ens-m-acts"><button type="button" class="ens-m-go">Continuar</button><button type="button" class="ens-m-org">Organizar bancada</button><button type="button" class="ens-m-pri">Primeiros passos</button><button type="button" class="ens-full" title="Tela cheia (F)">Tela cheia</button><button type="button" class="ens-m-reset">Reiniciar ensaio</button><button type="button" class="ens-exit">Sair do ensaio</button></div>' +
      '<div class="ens-mn-op"><section class="ens-m-opts" aria-label="Na tela"><h3>Na tela</h3><button type="button" class="ens-m-hint" aria-pressed="true">Dicas</button><button type="button" class="ens-m-stp" aria-pressed="true">Etapas</button><button type="button" class="ens-m-g3d" aria-pressed="true">Seta-guia</button></section>' +
      // gráficos: Automático mede o aparelho; Leve, Médio e Alto fixam resolução, sombras e quadros por segundo
      (root.EduSolosGraficos ? '<section class="ens-m-gfx" aria-label="Gráficos"><h3>Gráficos</h3><div class="ens-gfx-b" role="radiogroup" aria-label="Qualidade dos gráficos">' +
        root.EduSolosGraficos.MODOS.map(function (m) { return '<button type="button" role="radio" aria-checked="false" data-gfx="' + m + '">' + (m === 'auto' ? 'Auto' : root.EduSolosGraficos.NOMES[m]) + '</button>'; }).join('') +
        '</div><small class="ens-gfx-s" aria-live="polite"></small></section>' : '') +
      (root.EduSolosSound ? '<section class="ens-m-som" aria-label="Som"><h3>Som</h3><button type="button" data-som="sons" aria-pressed="true">Efeitos</button><button type="button" data-som="sala" aria-pressed="true">Ambiente</button><button type="button" data-som="musica" aria-pressed="true">Música</button><label class="ens-m-vol">Volume<input type="range" min="0" max="100" step="5" data-vol></label></section>' : '') +
      '</div></div>' +
      '<section class="ens-m-list" aria-label="Controles"><h3>Controles</h3><ul class="keys">' + (opt.controls || KEYS).map(keyLi).join('') + '</ul></section>' +
      '</div></div>' +
      // passo a passo compacto, no canto de cima à direita; o caderno aberto toma o lugar dele
      '<p class="sr ens-anuncio" role="status" aria-live="polite"></p>' +
      '<button type="button" class="ens-stp-mob" hidden aria-expanded="false" aria-label="Etapas do ensaio"><span>Etapas</span></button>' +
      '<aside class="ens-steps min" aria-label="Etapas"><b><span>Etapas</span><kbd>E</kbd></b><ol></ol><ul class="av" hidden></ul></aside>' +
      '<div class="ens-lcd" hidden aria-live="polite"></div>' +
      '<div class="fps-reticle" aria-hidden="true"></div>' +
      '<div class="fps-prompt" hidden></div>' +
      '<nav class="ens-posts" hidden aria-label="Trechos da bancada"></nav>' +
      '<div class="ens-mob" hidden aria-label="Controles de toque">' +
      '<div class="ens-joyz" role="application" aria-roledescription="joystick" aria-label="Andar: arraste o polegar para a direção desejada; encostado na borda, corre"><div class="ens-joy"><div class="ens-joy-r"></div><div class="ens-joy-k"></div></div></div>' +
      '<div class="ens-macts"><div class="ens-ma-a">' +
      '<button type="button" class="ens-mb ens-mb-swap" hidden aria-label="Trocar peça da mão">Trocar</button></div><div class="ens-ma-b">' +
      '<button type="button" class="ens-mb ens-mb-alt" hidden aria-label="Soltar peça">Soltar</button>' +
      '<button type="button" class="ens-mb ens-mb-use" aria-label="Pegar ou usar"><span>Usar</span></button>' +
      '</div></div></div><div class="ens-barra"></div>' +
      '<div class="ens-orient" role="alert" aria-live="assertive"><div class="ens-or-b">' +
      '<svg viewBox="0 0 64 64" width="52" height="52" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<rect x="18" y="8" width="24" height="40" rx="4" opacity=".45"/><rect x="16" y="24" width="40" height="24" rx="4" stroke="#ffc83d"/>' +
      '<path d="M46 12a16 16 0 0 1 8 10" stroke="#ffc83d"/><path d="M51 19l3 3 3-3" stroke="#ffc83d"/></svg>' +
      '<b>Gire o celular para a horizontal</b><p>O laboratório funciona em modo paisagem para facilitar o manuseio das peças.</p></div></div>' +
      '<div class="ens-cur" hidden aria-hidden="true"><svg viewBox="0 0 24 24" width="24" height="24"><path d="M3 2 L3 19 L7.5 14.8 L10.6 21.5 L13.6 20.1 L10.5 13.6 L16.5 13.4 Z" fill="#ffffff" stroke="#14213d" stroke-width="1.6" stroke-linejoin="round"/></svg></div>' +
      '<div class="ens-focus" hidden><p></p><button type="button">Voltar</button></div>' +
      '<div class="ens-dose" hidden role="status"><b></b><span></span><i aria-hidden="true"><u></u></i></div>' +
      '<div class="ens-gauge" hidden role="status"><svg viewBox="0 0 160 190" width="160" height="190" aria-hidden="true"><g class="g-fx"></g><path class="g-liq"/><path class="g-cur"/><path class="g-vid" d="M40 6V184M120 6V184"/><path class="g-tr" d="M26 110H134"/></svg><b></b><span></span></div>' +
      '<div class="ens-read" hidden role="dialog" aria-modal="true"><div><h2></h2><div class="mo"><svg viewBox="0 0 220 220" width="260" height="260" aria-hidden="true"></svg></div><p hidden></p><div class="rd"><button type="button" data-d="-0.1">−0,1</button><button type="button" data-d="-0.02">−0,02</button><output></output><button type="button" data-d="0.02">+0,02</button><button type="button" data-d="0.1">+0,1</button></div><button type="button" class="ok">Anotar a leitura</button></div></div>' +
      '<div class="ens-read ens-perg" hidden role="dialog" aria-modal="true"><div><h2></h2><p></p><button type="button" class="ok"></button><button type="button" class="out"></button></div></div>' +
      '<div class="ens-edge" aria-hidden="true"><svg viewBox="0 0 24 24" width="22" height="22"><path d="M8 4l8 8-8 8"/></svg></div>' +
      '<div class="ens-fade" hidden role="status"><b></b><span></span></div>' +
      '<div class="ens-info" hidden role="status"></div>' +
      '<div class="ens-held" hidden role="status"></div>' +
      '<button type="button" class="ens-cadi" aria-label="Caderno, tecla C" aria-expanded="false"><svg viewBox="0 0 64 64" width="56" height="56" aria-hidden="true"><rect x="10" y="10" width="40" height="48" rx="4" fill="#fffdf6" stroke="#2b3a44" stroke-width="2.4"/><rect x="10" y="10" width="7" height="48" rx="2" fill="#1d4fc4"/><g stroke="#9fb3d9" stroke-width="2"><line x1="21" y1="24" x2="44" y2="24"/><line x1="21" y1="31" x2="44" y2="31"/><line x1="21" y1="38" x2="44" y2="38"/><line x1="21" y1="45" x2="38" y2="45"/></g><g fill="none" stroke="#5d666c" stroke-width="2.4" stroke-linecap="round"><path d="M19 14 v-7 a3 3 0 0 1 6 0 v4"/><path d="M27 14 v-7 a3 3 0 0 1 6 0 v4"/><path d="M35 14 v-7 a3 3 0 0 1 6 0 v4"/><path d="M43 14 v-7 a3 3 0 0 1 6 0 v4"/></g><g transform="rotate(38 46 40)"><rect x="42.5" y="20" width="7" height="30" rx="1.5" fill="#ffc83d" stroke="#8a6a12" stroke-width="1.4"/><polygon points="42.5,50 49.5,50 46,57" fill="#f1d6a8" stroke="#8a6a12" stroke-width="1.2"/><polygon points="45,54.2 47,54.2 46,57" fill="#2b3a44"/><rect x="42.5" y="17" width="7" height="4" rx="1.2" fill="#e88a8a"/></g></svg><kbd>C</kbd><i class="dot" hidden></i></button>' +
      '<button type="button" class="ens-pula" hidden aria-label="Avançar o tempo, tecla V"><svg viewBox="0 0 24 24" width="26" height="26" fill="currentColor" aria-hidden="true"><path d="M3 5.5v13l8.5-6.5zM12.5 5.5v13L21 12z"/></svg><span><b></b><small></small></span><kbd>V</kbd></button>' +
      '<div class="ens-runi" role="note" tabindex="0" aria-label="Segure Shift para correr" data-tip="Segure Shift para correr"><svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="15.5" cy="4.5" r="1.8" fill="currentColor" stroke="none"/><path d="M9 10.5 12.2 8.2l3.3 1.3 2.5-1.8M12.2 8.2l-1.5 5.3 3.8 2.3-1.2 4.4M10.7 13.5 7.5 16l-2.5-.4"/><path d="M3.5 8.5h3M2.5 12h2.5"/></svg><kbd>Shift</kbd></div>' +
      '<aside class="ens-cad" hidden aria-label="Caderno"><div class="ens-cad-hd"><b>Caderno</b><small>C fecha</small><button type="button" class="x" aria-label="Fechar o caderno">×</button></div><div class="ens-cad-b"></div><div class="ens-cad-fim" hidden><p>Ensaio concluído. Confira o resultado.</p><button type="button">Ver a conclusão</button></div></aside>' +
      '<div class="ens-clk" aria-label="Relógio do ensaio"><svg class="ens-clk-f" viewBox="0 0 64 64" width="64" height="64" aria-hidden="true"><circle cx="32" cy="32" r="29" fill="#f4f6f8" stroke="#2b3a44" stroke-width="4"/><line x1="32" y1="7" x2="32" y2="12" stroke="#2b3a44" stroke-width="3" transform="rotate(0 32 32)"/><line x1="32" y1="7" x2="32" y2="10" stroke="#2b3a44" stroke-width="1.6" transform="rotate(30 32 32)"/><line x1="32" y1="7" x2="32" y2="10" stroke="#2b3a44" stroke-width="1.6" transform="rotate(60 32 32)"/><line x1="32" y1="7" x2="32" y2="12" stroke="#2b3a44" stroke-width="3" transform="rotate(90 32 32)"/><line x1="32" y1="7" x2="32" y2="10" stroke="#2b3a44" stroke-width="1.6" transform="rotate(120 32 32)"/><line x1="32" y1="7" x2="32" y2="10" stroke="#2b3a44" stroke-width="1.6" transform="rotate(150 32 32)"/><line x1="32" y1="7" x2="32" y2="12" stroke="#2b3a44" stroke-width="3" transform="rotate(180 32 32)"/><line x1="32" y1="7" x2="32" y2="10" stroke="#2b3a44" stroke-width="1.6" transform="rotate(210 32 32)"/><line x1="32" y1="7" x2="32" y2="10" stroke="#2b3a44" stroke-width="1.6" transform="rotate(240 32 32)"/><line x1="32" y1="7" x2="32" y2="12" stroke="#2b3a44" stroke-width="3" transform="rotate(270 32 32)"/><line x1="32" y1="7" x2="32" y2="10" stroke="#2b3a44" stroke-width="1.6" transform="rotate(300 32 32)"/><line x1="32" y1="7" x2="32" y2="10" stroke="#2b3a44" stroke-width="1.6" transform="rotate(330 32 32)"/><line class="hh" x1="32" y1="32" x2="32" y2="17" stroke="#14213d" stroke-width="4" stroke-linecap="round"/><line class="mh" x1="32" y1="32" x2="32" y2="11" stroke="#c0392b" stroke-width="2.4" stroke-linecap="round"/><circle cx="32" cy="32" r="2.6" fill="#14213d"/></svg><div class="ens-clk-i"><b>08:00</b><small></small><div class="ens-clk-r"></div></div>' +
      '<button type="button" class="ens-clk-go">Passar o tempo<kbd>R</kbd></button></div>' +
      '<div class="ens-tw" hidden role="dialog" aria-modal="true" aria-labelledby="' + idTwh + '"><div class="ens-tw-b"><button type="button" class="x" aria-label="Fechar">×</button>' +
      '<h2 id="' + idTwh + '">Passar o tempo</h2><p class="now"></p><div class="sug"></div>' +
      '<div class="pre"><button type="button" data-dh="0.1667">+10 min</button><button type="button" data-dh="0.5">+30 min</button><button type="button" data-dh="1">+1 h</button><button type="button" data-dh="6">+6 h</button><button type="button" data-dh="16">+16 h</button><button type="button" data-dh="24">+24 h</button></div>' +
      '<form class="cus"><label>Horas <input type="number" min="0" max="240" step="1" value="0" name="h"></label><label>Minutos <input type="number" min="0" max="59" step="5" value="0" name="m"></label><button type="submit">Avançar</button></form>' +
      '<p class="k">Atalhos: <kbd>T</kbd> acelera · <kbd>1</kbd>–<kbd>4</kbd> (+10m, 1h, 6h, 24h)</p></div></div>' +
      '<div class="ens-intro" hidden role="dialog" aria-modal="true"><div class="ens-in-b">' +
      '<div class="ens-in-hd"><div><h2>Controles</h2><p>' + esc(opt.title || '') + '</p></div><button type="button" class="ens-in-go">Começar ensaio</button></div>' +
      '<section class="ens-m-list" aria-label="Controles"><ul class="keys">' + (opt.controls || KEYS).map(keyLi).join('') + '</ul></section>' +
      '<p class="ens-in-tip">Pressione <kbd>Esc</kbd> a qualquer momento para abrir o Menu.</p>' +
      '</div></div>' +
      '<div class="ens-res" hidden role="dialog" aria-modal="true" aria-labelledby="' + idRh + '"><div></div></div>';
    stage.appendChild(ui);

    const load = doc.createElement('div');
    load.className = 'ens-load'; load.hidden = true; load.setAttribute('role', 'status');
    load.innerHTML = '<div class="ens-cam" aria-hidden="true"><i></i><i></i><i></i><i></i></div><p></p>';
    stage.appendChild(load);

    const q = function (s) { return ui.querySelector(s); };
    const elTl = q('.ens-tl'), elHint = q('.ens-hint'), elHintP = q('.ens-hint p'), elSkip = q('.ens-skip'), elDica = q('.ens-dica');
    if (elSkip) elSkip.addEventListener('click', function () { if (opt.onSkipPrimeiros) opt.onSkipPrimeiros(); });
    let tutOn = false; function setTutorial(on) { on = !!on; if (on === tutOn) return; tutOn = on; if (elSkip) elSkip.hidden = !on; }
    const elLcd = q('.ens-lcd'), elRet = q('.fps-reticle'), elPrompt = q('.fps-prompt'), elCur = q('.ens-cur');
    const elInfo = q('.ens-info'), elHeld = q('.ens-held'), elCad = q('.ens-cad'), elCadI = q('.ens-cadi'), elCadDot = q('.ens-cadi .dot'), elCadB = q('.ens-cad-b'), elRes = q('.ens-res');
    const elRunI = q('.ens-runi'), elPula = q('.ens-pula'), elPulaB = q('.ens-pula b'), elPulaS = q('.ens-pula small'), elCadFim = q('.ens-cad-fim');
    elPula.addEventListener('click', function () { if (opt.onPula) opt.onPula(); }); q('.ens-cad-fim button').addEventListener('click', function () { if (opt.onCad) opt.onCad(); });
    // botão de avançar a espera que a dica pede: { t: 'Avançar 24 h', s: 'Até 24 h na estufa' } ou null
    let pulaK = '';
    function setPula(p) { const k = p ? p.t + p.s : ''; if (k === pulaK) return; pulaK = k; elPula.hidden = !p; if (p) { elPulaB.textContent = p.t; elPulaS.textContent = p.s; } }
    // fim do ensaio: o caderno abre no gráfico (ou no resultado), com o botão para a conclusão
    function fimCad(on) {
      elCadFim.hidden = !on; if (!on) return; const g = elCadB.querySelector('.cad-gr'), r = g && g.getBoundingClientRect ? g.getBoundingClientRect() : null;
      elCadB.scrollTop = r && r.height ? elCadB.scrollTop + r.top - elCadB.getBoundingClientRect().top - 44 : elCadB.scrollHeight || 0;
    }
    const elTw = q('.ens-tw'), elTwNow = q('.ens-tw .now'), elTwSug = q('.ens-tw .sug'), elHH = q('.ens-clk-f .hh'), elMH = q('.ens-clk-f .mh');
    const elFocus = q('.ens-focus'), elFocusP = q('.ens-focus p');
    const elClkT = q('.ens-clk-i b'), elClkS = q('.ens-clk-i small'), elClkR = q('.ens-clk-r'), elClk = q('.ens-clk');

    let hintOn = true, toastT = 0, lastHint = '', lastDica = '', infoT = 0, lupaKey = '', clkKey = '', seenLogs = 0, cadHtml = null;

    // relógio, objeto na mão e visor da balança ficam numa coluna abaixo do nome do ensaio, no alto à esquerda
    const col = document.createElement('div'); col.className = 'ens-col';
    ui.insertBefore(col, elTl);
    const elStpM = q('.ens-stp-mob'), elStpMS = q('.ens-stp-mob span'), elAnun = q('.ens-anuncio');
    [elTl, elClk, elStpM, elHeld, elLcd].forEach(function (el) { col.appendChild(el); });
    // coluna direita: etapas + dica compacta destacada logo abaixo
    const colR = document.createElement('div'); colR.className = 'ens-col-r';
    ui.appendChild(colR);
    [q('.ens-steps'), elDica].forEach(function (el) { if (el) colR.appendChild(el); });
    const elIntro = q('.ens-intro');
    function openIntro() { if (!elIntro) return; elIntro.hidden = false; if (opt.onMenu) opt.onMenu(true); }
    function closeIntro() { if (!elIntro || elIntro.hidden) return; elIntro.hidden = true; if (opt.onMenu) opt.onMenu(false); }
    if (elIntro) q('.ens-in-go').addEventListener('click', closeIntro);

    // menu: continuar, controles, o que fica na tela, reiniciar e sair
    const elMenuB = q('.ens-menu-b'), elMenu = q('.ens-menu'), elMReset = q('.ens-m-reset'), elMHint = q('.ens-m-hint'), elMStp = q('.ens-m-stp'), elMG3d = q('.ens-m-g3d'), elMOrg = q('.ens-m-org');
    const elSteps = q('.ens-steps'), elGuia = q('.ens-steps ol'), elAvL = q('.ens-steps .av');
    let resetArm = false, guideKey = '', stepsOn = true, anunFeitas = -1;
    // o painel mostra só a etapa atual; E abre a lista toda, e a escolha fica guardada
    let todas = false; try { todas = localStorage.getItem('edusolos_etapas') === '1'; } catch (e) { /* sem localStorage */ }
    const elStpT = q('.ens-steps b span'); elSteps.classList.toggle('min', !todas);
    // celular: a lista de etapas abre por cima, a partir da pílula, e fecha no mesmo toque
    function abreStpMob(on) {
      if (!elStpM) return;
      on = !!on && mobOn;
      elSteps.classList.toggle('abre', on);
      elSteps.classList.toggle('min', on ? false : !todas);
      elStpM.setAttribute('aria-expanded', String(on));
      elStpM.classList.toggle('on', on);
    }
    if (elStpM) elStpM.addEventListener('click', function (e) { e.stopPropagation(); abreStpMob(!elSteps.classList.contains('abre')); });
    function toggleSteps() { todas = !todas; try { localStorage.setItem('edusolos_etapas', todas ? '1' : '0'); } catch (e) { /* sem localStorage */ } elSteps.classList.toggle('min', !todas); if (!stepsOn) elMStp.click(); }
    function menu(on) {
      if (elIntro && !elIntro.hidden) { closeIntro(); return; }
      if (on === undefined) on = elMenu.hidden;
      if (on === !elMenu.hidden) return;
      elMenu.hidden = !on;
      elMenuB.setAttribute('aria-expanded', String(on));
      elMenuB.classList.toggle('on', on);
      if (on && SND) ui.querySelector('[data-vol]').value = Math.round(SND.volume() * 100);
      if (on && SND) [].forEach.call(ui.querySelectorAll('[data-som]'), function (b) { b.setAttribute('aria-pressed', String(SND.get(b.getAttribute('data-som')))); });
      if (!on) { resetArm = false; elMReset.textContent = 'Reiniciar ensaio'; elMReset.classList.remove('arm'); }
      if (on) { resetJoy(); syncGfx(); }
      if (opt.onMenu) opt.onMenu(on);
    }
    // passo a passo na tela: as etapas do ensaio, a atual em destaque, e o que já saiu errado
    function updateGuide() {
      if (!opt.guide) return;
      elSteps.hidden = !stepsOn || !elCad.hidden;
      if (elStpM) elStpM.hidden = !mobOn || elSteps.hidden;
      if (elSteps.hidden) { abreStpMob(false); return; }
      const g = opt.guide();
      const key = JSON.stringify(g);
      if (key === guideKey) return;
      guideKey = key;
      elGuia.innerHTML = '';
      const at = g.steps.findIndex(function (s) { return s.cur; }); elStpT.textContent = at < 0 ? 'Etapas concluídas' : 'Etapa ' + (at + 1) + ' de ' + g.steps.length;
      // no celular, a etapa da vez fica numa pílula embaixo do relógio; tocar nela abre a lista inteira
      if (elStpMS) elStpMS.textContent = at < 0 ? '✓' : (at + 1) + '/' + g.steps.length; if (elStpM) elStpM.setAttribute('aria-label', elStpT.textContent + '. Tocar abre a lista.');
      // leitor de tela: anuncia só a troca de etapa, não cada dica
      const feitas = g.steps.filter(function (s) { return s.done; }).length;
      if (elAnun && feitas !== anunFeitas) { if (anunFeitas >= 0 && feitas > anunFeitas) elAnun.textContent = at < 0 ? 'Todas as etapas concluídas.' : 'Etapa ' + feitas + ' de ' + g.steps.length + ' concluída. Agora: ' + g.steps[at].t + '.'; anunFeitas = feitas; }
      g.steps.forEach(function (st) {
        const li = doc.createElement('li'), t = doc.createElement('span'), n = doc.createElement('small');
        li.className = st.done ? 'ok' : (st.cur ? 'cur' : '');
        t.textContent = st.t;
        n.textContent = st.of > 1 && !st.done ? st.n + '/' + st.of : '';
        li.appendChild(t); li.appendChild(n); elGuia.appendChild(li);
      });
      elAvL.innerHTML = '';
      g.issues.forEach(function (x) { const li = doc.createElement('li'); li.textContent = x; elAvL.appendChild(li); });
      elAvL.hidden = !g.issues.length;
    }
    elMenuB.addEventListener('click', function () { menu(); });
    q('.ens-m-go').addEventListener('click', function () { menu(false); });
    elMHint.addEventListener('click', function () {
      hintOn = !hintOn;
      elHint.hidden = !hintOn || !elHintP.textContent; elDica.hidden = hintOn;
      elMHint.setAttribute('aria-pressed', String(hintOn));
    });
    elMStp.addEventListener('click', function () {
      stepsOn = !stepsOn; guideKey = '';
      elMStp.setAttribute('aria-pressed', String(stepsOn));
      updateGuide();
    });
    function setGuide3d(on) {
      if (elMG3d) elMG3d.setAttribute('aria-pressed', String(!!on));
    }
    // gráficos: os quatro botões marcam o modo; no Automático, a linha de baixo diz em que nível o aparelho está
    const G = root.EduSolosGraficos || null, elGfxS = q('.ens-gfx-s');
    function syncGfx() {
      if (!G) return;
      const m = opt.onGraficos ? opt.onGraficos() : G.modo();
      [].forEach.call(ui.querySelectorAll('[data-gfx]'), function (b) { b.setAttribute('aria-checked', String(b.getAttribute('data-gfx') === m)); });
      if (elGfxS) elGfxS.textContent = m === 'auto' ? 'Agora em ' + G.NOMES[G.nivel()] + ', escolhido pelo desempenho do aparelho.' : 'Fixo em ' + G.NOMES[m] + '.';
    }
    if (G) [].forEach.call(ui.querySelectorAll('[data-gfx]'), function (b) {
      b.addEventListener('click', function () { const m = b.getAttribute('data-gfx'); if (opt.onGraficos) opt.onGraficos(m); else G.modo(m); syncGfx(); });
    });
    syncGfx();
    const elMob = q('.ens-mob'), elJoyZ = q('.ens-joyz'), elBarra = q('.ens-barra'), elMaA = q('.ens-ma-a'), elJoy = q('.ens-joy'), elJoyK = q('.ens-joy-k');
    const elMbUse = q('.ens-mb-use'), elMbUseS = q('.ens-mb-use span'), elMbAlt = q('.ens-mb-alt'), elMbSwap = q('.ens-mb-swap');
    let toque = null, mobOn = false, joyId = null, joyCx = 0, joyCy = 0, joyR = 44, mobSig = '', lastHeldInfo = null, focusTxt = '', pronto = null;
    function mobTxt(t) {
      if (!mobOn || !t) return t || '';
      return String(t)
        .replace(/Segure o clique/g, toque === 'dedo' ? 'Segure o dedo na tela' : 'Segure o botão')
        .replace(/segure o clique/g, toque === 'dedo' ? 'segure o dedo na tela' : 'segure o botão')
        .replace(/\bClique\b/g, 'Toque')
        .replace(/\bclique\b/g, 'toque')
        .replace(/ ou aperte Q para devolver/g, ' ou toque no nome da peça para devolver')
        .replace(/ Q devolve o que está na mão\./g, ' Toque no nome da peça para devolver.')
        .replace(/ Q devolve ao lugar\./g, ' Toque no nome da peça para devolver.')
        .replace(/ \((?:ou )?[QCEFGVRXT]\)/g, '')
        .replace(/(puxe|mova|arraste|leve) o mouse/g, '$1 o dedo')
        .replace(/(Puxe|Mova|Arraste|Leve) o mouse/g, '$1 o dedo')
        .replace(/\bo mouse\b/g, 'o dedo')
        .replace(/Esc abre o menu para sair ou refazer\./g, 'Toque em Menu para sair ou refazer.')
        .replace(/Esc ou botão direito volta\./g, 'Toque em Voltar.');
    }
    function resetJoy() {
      joyId = null;
      if (elJoy) elJoy.classList.remove('on');
      if (elJoyK) elJoyK.style.transform = '';
      if (elJoy) { elJoy.style.transform = ''; elJoy.classList.remove('corre'); }
      if (opt.onMove) opt.onMove(0, 0, false);
    }
    function syncControlsList() {
      const extra = (opt.mobKeys || []).map(function (k) { return [/^Segurar$/i.test(k[0]) ? 'Segurar o botão' : k[0], k[1]]; });
      const html = (mobOn ? KEYS_MOB.slice(0, 3).concat(extra, KEYS_MOB.slice(3)) : (opt.controls || KEYS)).map(keyLi).join('');
      [].forEach.call(ui.querySelectorAll('.ens-m-list .keys'), function (ul) { ul.innerHTML = html; });
      const tip = q('.ens-in-tip');
      if (tip) tip.innerHTML = mobOn ? 'Toque em <b>Menu</b> a qualquer momento para ajustar opções ou sair.' : 'Pressione <kbd>Esc</kbd> a qualquer momento para abrir o Menu.';
      const clkGo = q('.ens-clk-go');
      if (clkGo) { clkGo.innerHTML = mobOn ? '<svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true"><path d="M4 5.5v13l8-6.5zM12 5.5v13l8-6.5z"/></svg>' : 'Passar o tempo<kbd>R</kbd>'; clkGo.setAttribute('aria-label', 'Passar o tempo'); }
    }
    // modo de toque: só em celular e tablet (o ponteiro principal é o dedo); notebook com tela de toque fica no modo do computador
    function setMobile(on) {
      on = !!on;
      if (on === mobOn) return;
      mobOn = on;
      ui.classList.toggle('mob', mobOn);
      if (elMob) elMob.hidden = !mobOn;
      if (!mobOn) resetJoy();
      syncControlsList();
      guideKey = ''; if (!mobOn) { abreStpMob(false); if (elStpM) elStpM.hidden = true; }
      // no celular a lista de etapas abre a partir da pílula, no canto de cima à esquerda; no computador fica na coluna da direita
      if (mobOn) ui.appendChild(elSteps); else colR.insertBefore(elSteps, colR.firstChild);
      // etapa e dica formam a faixa do alto; a ficha da peça vai para cima do botão de agir, ao alcance do polegar
      if (mobOn) { [elStpM, elHint, elDica].forEach(function (el) { elBarra.appendChild(el); }); elMaA.insertBefore(elHeld, elMaA.firstChild); }
      else { ui.insertBefore(elHint, elBarra); colR.appendChild(elDica); [elStpM, elHeld, elLcd].forEach(function (el) { col.appendChild(el); }); setSessao(null); }
      if (lastHeldInfo) setHeldCard(lastHeldInfo);
      if (focusTxt) showFocus();
      lastHint = '';
      if (opt.onMobile) opt.onMobile(mobOn);
    }
    // detecta celular e tablet pelo aparelho; a preferência antiga (edusolos_mob) deixa de valer
    (function () {
      const coarse = G ? G.toque() : (typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(pointer: coarse)').matches);
      try { localStorage.removeItem('edusolos_mob'); } catch (e) { /* sem localStorage */ }
      if (coarse) setMobile(true);
    })();
    // vibração curta ao agir, onde o aparelho tem (Android)
    function vibra(ms) { if (!mobOn || (reduce && reduce.matches)) return; try { if (root.navigator && root.navigator.vibrate) root.navigator.vibrate(ms); } catch (e) { /* sem vibração */ } }
    function joyMove(x, y) {
      const dx = x - joyCx, dy = y - joyCy, dist = Math.hypot(dx, dy);
      const r = Math.min(dist, joyR), ang = Math.atan2(dy, dx);
      const kx = Math.cos(ang) * r, ky = Math.sin(ang) * r;
      if (elJoyK) elJoyK.style.transform = 'translate(' + kx.toFixed(1) + 'px,' + ky.toFixed(1) + 'px)';
      // folga no meio: o polegar parado não anda; dali até a borda a velocidade cresce por igual
      const m0 = joyR ? r / joyR : 0, mag = Math.max(0, (m0 - 0.14) / 0.86), corre = m0 > 0.9;
      elJoy.classList.toggle('corre', corre);
      if (opt.onMove) opt.onMove(Math.cos(ang) * mag, -Math.sin(ang) * mag, corre);
    }
    if (elJoyZ) {
      let joyT = 0, joyX = 0, joyY = 0, joyLonge = false;
      elJoyZ.addEventListener('pointerdown', function (e) {
        if (joyId != null) return;
        e.stopPropagation(); e.preventDefault();
        joyId = e.pointerId; joyT = Date.now(); joyX = e.clientX; joyY = e.clientY; joyLonge = false;
        // o anel vem até o polegar, sem sair da tela
        const rc = elJoy.getBoundingClientRect(), z = elJoyZ.getBoundingClientRect(), R = rc.width / 2, cx = rc.left + R, cy = rc.top + R;
        joyCx = Math.max(z.left + R + 4, joyX); joyCy = Math.min(z.top + z.height - R - 4, joyY); joyR = Math.max(28, R * 0.78);
        elJoy.style.transform = 'translate(' + (joyCx - cx).toFixed(1) + 'px,' + (joyCy - cy).toFixed(1) + 'px)';
        elJoy.classList.add('on');
        if (elJoyZ.setPointerCapture) { try { elJoyZ.setPointerCapture(e.pointerId); } catch (er) { /* ignore */ } }
      });
      elJoyZ.addEventListener('pointermove', function (e) {
        if (joyId == null || e.pointerId !== joyId) return;
        e.stopPropagation(); e.preventDefault();
        if (!joyLonge && Math.hypot(e.clientX - joyX, e.clientY - joyY) < 8) return;
        joyLonge = true; joyMove(e.clientX, e.clientY);
      });
      // toque curto e parado não é andar: vale para a peça que está embaixo do dedo
      const joyEnd = function (e) { if (joyId == null || (e && e.pointerId !== joyId)) return; const curto = e && e.type !== 'pointercancel' && !joyLonge && Date.now() - joyT < 380; resetJoy(); if (curto && opt.onTap) opt.onTap(joyX, joyY); };
      elJoyZ.addEventListener('pointerup', joyEnd);
      elJoyZ.addEventListener('pointercancel', joyEnd);
    }
    function onJoyBlur() { if (joyId != null) resetJoy(); }
    root.addEventListener('blur', onJoyBlur);
    // gesto aberto na vista de perto: 'botao' (segurar o botão da direita), 'dedo' (o gesto segue o dedo na tela), 'nada' (anda sozinho) ou null
    function setSessao(m) { m = mobOn ? m || null : null; if (m === toque) return; toque = m; ui.classList.toggle('segura', m === 'botao'); if (m === 'botao') { mobSig = ''; if (elMbUseS) elMbUseS.textContent = 'Segurar'; } }
    // o relógio inteiro abre a janela do tempo
    elClk.addEventListener('click', function (e) { if (!mobOn || (e.target && e.target.closest && e.target.closest('.ens-clk-go'))) return; if (opt.onTimeWin) opt.onTimeWin(true); });
    let actDown = false, actX = 0, actY = 0;
    if (elMbUse) {
      elMbUse.addEventListener('pointerdown', function (e) {
        e.stopPropagation(); e.preventDefault();
        actDown = true; actX = e.clientX; actY = e.clientY; elMbUse.classList.add('on'); vibra(10);
        if (elMbUse.setPointerCapture) { try { elMbUse.setPointerCapture(e.pointerId); } catch (er) { /* ignore */ } }
        if (opt.onAction) opt.onAction(true);
      });
      // esfregar e afins: com o botão seguro, o próprio polegar faz o movimento
      elMbUse.addEventListener('pointermove', function (e) { if (!actDown) return; const dx = e.clientX - actX, dy = e.clientY - actY; actX = e.clientX; actY = e.clientY; if (opt.onActionMove) opt.onActionMove(dx, dy); });
      const actEnd = function (e) {
        if (!actDown) return;
        if (e) { e.stopPropagation(); e.preventDefault(); }
        actDown = false; elMbUse.classList.remove('on');
        if (opt.onAction) opt.onAction(false);
      };
      elMbUse.addEventListener('pointerup', actEnd);
      elMbUse.addEventListener('pointercancel', actEnd);
    }
    if (elMbAlt) elMbAlt.addEventListener('click', function (e) { e.stopPropagation(); if (opt.onAlt) opt.onAlt(); });
    if (elMbSwap) elMbSwap.addEventListener('click', function (e) { e.stopPropagation(); if (opt.onSwap) opt.onSwap(); });
    elHeld.addEventListener('click', function (e) {
      if (!mobOn || elHeld.hidden) return;
      e.stopPropagation();
      if (opt.onReturn) opt.onReturn();
    });
    function setMobState(st) {
      if (!mobOn || !st || toque) return;
      const sig = [st.act, st.kind, st.alt || '', !!st.canSwap].join('|');
      if (sig === mobSig) return;
      mobSig = sig;
      if (elMbUseS) elMbUseS.textContent = st.act || 'Usar';
      if (elMbUse) {
        elMbUse.classList.toggle('ok', st.kind === 'ok');
        elMbUse.classList.toggle('hit', st.kind === 'hit');
      }
      if (elMbAlt) {
        elMbAlt.hidden = !st.alt;
        if (st.alt) elMbAlt.textContent = st.alt;
      }
      if (elMbSwap) elMbSwap.hidden = !st.canSwap;
    }
    q('.ens-m-pri').addEventListener('click', function () { menu(false); if (opt.onPrimeiros) opt.onPrimeiros(); });
    if (elMG3d) elMG3d.addEventListener('click', function () {
      if (opt.onGuide3d) {
        const res = opt.onGuide3d();
        if (res !== undefined) setGuide3d(res);
      } else {
        setGuide3d(elMG3d.getAttribute('aria-pressed') !== 'true');
      }
    });
    if (elMOrg) elMOrg.addEventListener('click', function () {
      menu(false);
      if (opt.onOrganize) opt.onOrganize();
    });
    // reiniciar apaga as pesagens: o primeiro clique pede confirmação
    elMReset.addEventListener('click', function () {
      if (!resetArm) { resetArm = true; elMReset.textContent = 'Clique de novo para apagar tudo'; elMReset.classList.add('arm'); return; }
      menu(false);
      if (opt.onReset) opt.onReset();
    });
    // chaves de som: cada uma liga e desliga um canal do motor de som (engine/sound.js)
    const SND = root.EduSolosSound ? root.EduSolosSound.get() : null;
    const elVol = SND && ui.querySelector('[data-vol]');
    if (elVol) { elVol.value = Math.round(SND.volume() * 100); elVol.addEventListener('input', function () { SND.wake(); SND.volume(elVol.value / 100); }); elVol.addEventListener('change', function () { SND.ui(); }); }
    [].forEach.call(ui.querySelectorAll('[data-som]'), function (b) {
      const k = b.getAttribute('data-som');
      b.setAttribute('aria-pressed', String(SND.get(k)));
      b.addEventListener('click', function () { const on = !SND.get(k); SND.wake(); SND.set(k, on); b.setAttribute('aria-pressed', String(on)); });
    });
    q('.ens-exit').addEventListener('click', function () { menu(false); if (opt.onExit) opt.onExit(); });
    q('.ens-full').addEventListener('click', function () { menu(false); if (opt.onFull) opt.onFull(); });
    q('.ens-hx').addEventListener('click', function () { hintOn = false; elHint.hidden = true; elDica.hidden = false; elMHint.setAttribute('aria-pressed', 'false'); });
    elDica.addEventListener('click', function () { hintOn = true; elHint.hidden = false; elDica.hidden = true; elMHint.setAttribute('aria-pressed', 'true'); });
    elCadI.addEventListener('click', function () { if (opt.onCad) opt.onCad(); });
    q('.ens-cad .x').addEventListener('click', function () { if (opt.onCad) opt.onCad(); });
    q('.ens-clk-go').addEventListener('click', function () { if (opt.onTimeWin) opt.onTimeWin(true); });
    q('.ens-tw .x').addEventListener('click', function () { if (opt.onTimeWin) opt.onTimeWin(false); });
    elTw.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        e.preventDefault(); e.stopPropagation();
        if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
        if (opt.onTimeWin) opt.onTimeWin(false);
      }
    }, true);
    elTw.addEventListener('click', function (e) {
      const b = e.target.closest ? e.target.closest('[data-dh]') : null;
      if (b && opt.onTime) { opt.onTime(parseFloat(b.getAttribute('data-dh'))); if (opt.onTimeWin) opt.onTimeWin(false); }
    });
    q('.ens-tw form').addEventListener('submit', function (e) {
      e.preventDefault();
      const f = e.target, dh = (parseFloat(f.h.value) || 0) + (parseFloat(f.m.value) || 0) / 60;
      if (dh > 0 && opt.onTime) opt.onTime(Math.min(240, dh));
      if (opt.onTimeWin) opt.onTimeWin(false);
    });
    q('.ens-focus button').addEventListener('click', function () { if (opt.onFocusBack) opt.onFocusBack(); });
    // a roda do mouse não rola a página enquanto o ensaio está aberto (só o caderno aberto rola)
    ui.addEventListener('wheel', function (e) {
      if ((!elCad.hidden && elCadB.contains(e.target)) || elTw.contains(e.target) || elMenu.contains(e.target) || elSteps.contains(e.target)) return;
      e.preventDefault();
    }, { passive: false });

    function toast(t, kind) {
      elHint.hidden = false; elDica.hidden = true;
      elHintP.textContent = mobTxt(t);
      elHint.classList.toggle('warn', !kind);
      elHint.classList.toggle('ok', kind === 'ok');
      toastT = kind === 'ok' ? 2.6 : kind === 'info' ? 6 : 4.2;
    }

    // parado há muito tempo: a dica volta, maior, por alguns segundos, mesmo escondida
    let chamaT = 0;
    function chama(t) { if (!t) return; toastT = 0; chamaT = 9; elHint.classList.add('chama'); elHint.classList.remove('warn', 'ok'); elHintP.textContent = 'Precisa de ajuda? ' + mobTxt(t); lastHint = ''; elHint.hidden = false; elDica.hidden = true; }
    // a dica nova dá um pulinho, para ser notada
    function pula() { elHint.classList.remove('nova'); void elHint.offsetWidth; elHint.classList.add('nova'); }

    let guideT = 0;
    function tick(dt, hintText) {
      ui.classList.toggle('comcad', !elCad.hidden);
      if (covered) return;   // os avisos esperam a cena voltar
      guideT -= dt; if (guideT <= 0) { guideT = 0.4; updateGuide(); }
      if (chamaT > 0 && toastT <= 0) { chamaT -= dt; if (chamaT <= 0) elHint.classList.remove('chama'); }
      else if (toastT > 0) {
        chamaT = 0; elHint.classList.remove('chama'); toastT -= dt;
        if (toastT <= 0) { toastT = 0; lastHint = ''; }
      }
      if (toastT <= 0 && chamaT <= 0) {
        elHint.classList.remove('warn', 'ok');
        const shown = mobTxt(hintText);
        if (shown !== lastHint || elHintP.textContent !== shown) { if (shown !== lastDica) pula(); lastDica = shown; lastHint = shown; elHintP.textContent = shown; }
        if (hintOn) { elHint.hidden = !shown; elDica.hidden = true; }
        else { elHint.hidden = true; elDica.hidden = false; }
      }
      if (infoT > 0) {
        infoT -= dt;
        if (infoT <= 0) elInfo.hidden = true;
      }
    }

    function setSpot(idx, spot, total) {
      elTl.textContent = (opt.short || 'Ensaio 1') + ' · ' + spot.n;
      const bs = elPosts.querySelectorAll('button');
      for (let i = 0; i < bs.length; i++) bs[i].setAttribute('aria-current', String(i === idx));
    }
    // no toque não há WASD: uma barra com os trechos da bancada leva a câmera direto a cada um
    const elPosts = q('.ens-posts');
    function setPosts(spots, cur) {
      elPosts.innerHTML = '';
      spots.forEach(function (sp, i) {
        const b = doc.createElement('button');
        b.type = 'button'; b.textContent = sp.n; b.setAttribute('aria-current', String(i === cur));
        b.addEventListener('click', function () { if (opt.onPost) opt.onPost(i); });
        elPosts.appendChild(b);
      });
      elPosts.hidden = false;
    }

    // at: [x, y] do cursor desenhado; sem ele, o rótulo fica logo abaixo da mira
    function setReticle(kind, text, at) {
      elRet.classList.toggle('hit', kind === 'hit');
      elRet.classList.toggle('ok', kind === 'ok');
      elRet.classList.toggle('no', kind === 'no');
      if (!text) { elPrompt.hidden = true; return; }
      if (elPrompt.textContent !== text) elPrompt.textContent = text;
      elPrompt.classList.toggle('ok', kind === 'ok');
      elPrompt.classList.toggle('no', kind === 'no');
      elPrompt.classList.toggle('at', !!at);
      if (at) { elPrompt.style.left = Math.round(at[0] + 16) + 'px'; elPrompt.style.top = Math.round(at[1] + 20) + 'px'; }
      else { elPrompt.style.left = ''; elPrompt.style.top = ''; }
      elPrompt.hidden = false;
    }
    function setReticleShown(on) { elRet.hidden = !on; if (!on) elPrompt.hidden = true; }

    // cursor desenhado (o mouse continua preso): segue o movimento e acende o botão embaixo dele
    let curHover = null;
    function setCursor(on, x, y) {
      elCur.hidden = !on;
      if (!on) { if (curHover) curHover.classList.remove('vh'); curHover = null; return; }
      elCur.style.left = Math.round(x) + 'px'; elCur.style.top = Math.round(y) + 'px';
      const b = uiAt(x, y);
      const bt = b && b.closest ? b.closest('button,input,label') : null;
      if (bt !== curHover) { if (curHover) curHover.classList.remove('vh'); curHover = bt; if (bt) bt.classList.add('vh'); }
    }
    // o elemento da interface embaixo de um ponto do palco (ou null, quando é a cena 3D)
    function uiAt(x, y) {
      if (!doc.elementFromPoint) return null;
      const r = stage.getBoundingClientRect();
      // .ens-cur já possui pointer-events:none em hud.css, evitando reflow síncrono por display:none
      const el = doc.elementFromPoint(r.left + x, r.top + y);
      if (!el || !ui.contains(el) || el === ui) return null;
      if (el.closest && el.closest('.fps-reticle,.fps-prompt,.ens-cur')) return null;
      return el;
    }
    // clique do cursor desenhado num elemento da interface
    // barra (volume): o cursor desenhado leva o valor para onde aponta, e segue até soltar
    let barraUi = null;
    function puxa(x) { if (!barraUi) return; const r = barraUi.getBoundingClientRect(), u = Math.max(0, Math.min(1, (stage.getBoundingClientRect().left + x - r.left - 8) / Math.max(1, r.width - 16))), a = +barraUi.min || 0, b = barraUi.max === '' ? 100 : +barraUi.max; barraUi.value = Math.round(a + (b - a) * u); barraUi.dispatchEvent(new root.Event('input', { bubbles: true })); }
    function soltaBarra() { if (!barraUi) return; const b = barraUi; barraUi = null; b.dispatchEvent(new root.Event('change', { bubbles: true })); }
    function uiClick(el, x) {
      const c = el.closest ? el.closest('button,input,select,label,summary') : el;
      if (!c) return false;
      if (c.type === 'range') { barraUi = c; puxa(x); return true; }
      if (c.tagName === 'INPUT' || c.tagName === 'SELECT') { c.focus(); if (c.select) c.select(); return true; }
      if (c.tagName === 'LABEL') { const i = c.querySelector('input'); if (i) { i.focus(); if (i.select) i.select(); } return true; }
      c.click();
      return true;
    }

    function setFocus(text) {
      focusTxt = text; pronto = null;
      ui.classList.toggle('perto', !!text);
      if (text) resetJoy();
      if (!text) { elFocus.hidden = true; return; }
      showFocus();
      elFocus.hidden = false;
    }
    // com o trabalho no ponto, a barra diz o que vem depois e o botão vira Continuar
    function showFocus() {
      if (mobOn) {
        elFocusP.textContent = pronto ? mobTxt(pronto) : mobTxt(focusTxt);
      } else {
        elFocusP.textContent = pronto ? pronto + ' Esc ou botão direito continua.' : (focusTxt + ' · Esc ou botão direito para sair');
      }
      elFocus.classList.toggle('ok', !!pronto);
      q('.ens-focus button').textContent = pronto ? 'Continuar' : 'Voltar';
    }
    function setPronto(t) { if (t === pronto) return; pronto = t; if (focusTxt) showFocus(); }
    // some com etapas, relógio, caderno e avisos leves enquanto a pessoa trabalha com a mão
    function setQuiet(on) { ui.classList.toggle('quieto', !!on); }

    function setHeldCard(info) {
      lastHeldInfo = info || null;
      if (!info) { elHeld.hidden = true; elHeld.removeAttribute('role'); elHeld.removeAttribute('tabindex'); elHeld.removeAttribute('title'); return; }
      if (mobOn) {
        elHeld.innerHTML = '<span class="ens-held-n"></span><span class="ens-held-q" aria-hidden="true">↩</span>';
        elHeld.firstChild.textContent = info[0];
        elHeld.setAttribute('role', 'button');
        elHeld.setAttribute('tabindex', '0');
        elHeld.setAttribute('title', 'Toque para devolver ao lugar');
      } else {
        elHeld.innerHTML = '<b></b><p></p><small>Clique usa · Scroll gira · Q devolve</small>';
        elHeld.firstChild.textContent = info[0];
        elHeld.children[1].textContent = info[1];
        elHeld.setAttribute('role', 'status');
        elHeld.removeAttribute('tabindex');
        elHeld.removeAttribute('title');
      }
      elHeld.hidden = false;
    }

    function showInfo(info, secs) {
      if (!info) return;
      elInfo.hidden = true;
      infoT = 0;
      const msg = info[1] ? (info[0] + ' — ' + info[1]) : String(info[0] || '');
      if (msg) {
        toast(msg, 'info');
        if (secs) toastT = Math.max(2.5, Math.min(8, secs));
      }
    }
    function hideInfo() { elInfo.hidden = true; infoT = 0; }

    // lupa: as estações com readout { key, post } mostram a leitura lastR[key] quando a pessoa está no trecho post,
    // ou quando a mira está sobre elas
    function updateLupa(ST, lastR, spotIndex, hoveredKey) {
      const rows = [];
      Object.keys(ST).forEach(function (k) {
        const rd = ST[k].readout;
        if (!rd) return;
        const on = !!(ST[k].slots[0] && ST[k].slots[0].it);
        const near = hoveredKey === k;
        const v = lastR[rd.key] || '';
        if ((on && rd.post === spotIndex && !/^0(,0+)? (g|kg)$/.test(v)) || near) rows.push([ST[k].name, v]);
      });
      let key = '';
      for (let i = 0; i < rows.length; i++) key += rows[i][0] + '=' + rows[i][1] + ';';
      if (key === lupaKey) return;
      lupaKey = key;
      elLcd.innerHTML = '';
      rows.forEach(function (rw) {
        const d = doc.createElement('div'), a = doc.createElement('small'), b = doc.createElement('b');
        a.textContent = rw[0]; b.textContent = rw[1]; d.appendChild(a); d.appendChild(b); elLcd.appendChild(d);
      });
      elLcd.hidden = !rows.length;
    }

    // relógio do ensaio: hora real (início 08:00, degraus de 10 min in-game) e processos correndo
    function updateClock(info, speed) {
      const totalH = Math.max(0, 8 + (info.h || 0));
      const step10 = Math.floor(totalH * 6);
      const h10 = step10 / 6;
      const spTxt = speed ? (speed >= 1 ? Math.round(speed) + 'h' : Math.round(speed * 60) + 'm') : '';
      let key = step10 + '|' + spTxt;
      for (let i = 0; i < info.rows.length; i++) {
        const r = info.rows[i];
        key += '|' + r[0] + ':' + r[1] + ':' + (r[2] || '');
      }
      if (key === clkKey) return;
      clkKey = key;
      elHH.setAttribute('transform', 'rotate(' + (((h10 % 12) / 12) * 360).toFixed(1) + ' 32 32)');
      elMH.setAttribute('transform', 'rotate(' + ((h10 % 1) * 360).toFixed(1) + ' 32 32)');
      const fmt = root.EduSolosAssayRunner && root.EduSolosAssayRunner.fmtRealClock;
      if (fmt) {
        elClkT.textContent = fmt(info.h);
      } else {
        const totalMin = step10 * 10;
        const day = Math.floor(totalMin / 1440) + 1;
        const dayMin = totalMin % 1440;
        elClkT.textContent = (day > 1 ? 'Dia ' + day + ' · ' : '') + String(Math.floor(dayMin / 60)).padStart(2, '0') + ':' + String(dayMin % 60).padStart(2, '0');
      }
      elClkS.textContent = speed ? 'correndo ' + (speed >= 1 ? Math.round(speed) + ' h' : Math.round(speed * 60) + ' min') + ' por segundo' : '';
      elClk.classList.toggle('run', !!speed);
      elClkR.innerHTML = '';
      info.rows.forEach(function (r) {
        const d = doc.createElement('div'), a = doc.createElement('span'), b = doc.createElement('b');
        if (r[2]) d.className = r[2];
        a.textContent = r[0]; b.textContent = r[1]; d.appendChild(a); d.appendChild(b); elClkR.appendChild(d);
      });
    }

    // caderno: o ensaio manda o HTML pronto e quantas anotações já fez (a bolinha mostra que há novidade)
    function setNotebook(html, count) {
      if (elCad.hidden) { elCadDot.hidden = (count || 0) <= seenLogs; return; }
      seenLogs = count || 0; elCadDot.hidden = true;
      if (html === cadHtml) return;   // sem novidade: não troca os botões debaixo do clique
      cadHtml = html; elCadB.innerHTML = html;
    }

    // arrastar num gráfico do caderno, [data-arrasta="nome"]: opt.onArrasta(nome, [x, y] no desenho, soltou). O caderno se redesenha no meio, então o gráfico é procurado de novo
    let arrN = null; function noGrafico(e) { const s = elCadB.querySelector('[data-arrasta="' + arrN + '"]'); if (!s) return null; const r = s.getBoundingClientRect(), v = (s.getAttribute('viewBox') || '0 0 1 1').split(' '); return [(e.clientX - r.left) / (r.width || 1) * v[2], (e.clientY - r.top) / (r.height || 1) * v[3]]; }
    function arrCad(e, solta) { if (!arrN) return; const p = noGrafico(e), n = arrN; if (solta) arrN = null; if (p && opt.onArrasta) opt.onArrasta(n, p, !!solta); if (!p) arrN = null; }
    elCadB.addEventListener('pointerdown', function (e) { const s = e.target && e.target.closest ? e.target.closest('[data-arrasta]') : null; if (!s) return; arrN = s.getAttribute('data-arrasta'); if (elCadB.setPointerCapture && e.pointerId != null) elCadB.setPointerCapture(e.pointerId); if (e.preventDefault) e.preventDefault(); arrCad(e); });
    elCadB.addEventListener('pointermove', function (e) { arrCad(e); }); elCadB.addEventListener('pointerup', function (e) { arrCad(e, true); }); elCadB.addEventListener('pointercancel', function () { arrN = null; });

    function toggleCad(renderFn) {
      const open = elCad.hidden;
      elCad.hidden = !open;
      if (open) hideInfo();
      guideKey = ''; updateGuide();
      elCadI.setAttribute('aria-expanded', String(open));
      elCadI.classList.toggle('on', open);
      if (open && renderFn) renderFn();
      if (!open) { elCadFim.hidden = true; if (opt.onCadFechou) opt.onCadFechou(); }
    }
    // janela de escolher quanto tempo passar
    function openTime(nowTxt, sugs) {
      elTwNow.textContent = 'Agora: ' + nowTxt + ' de ensaio.';
      elTwSug.innerHTML = '';
      sugs.forEach(function (sg) {
        const b = doc.createElement('button'); b.type = 'button'; b.setAttribute('data-dh', String(sg[1]));
        const t = Math.round(sg[1] * 60);
        const parts = []; if (t >= 60) parts.push(Math.floor(t / 60) + ' h'); if (t % 60) parts.push((t % 60) + ' min');
        b.textContent = sg[0] + ' (+' + parts.join(' ') + ')';
        elTwSug.appendChild(b);
      });
      elTwSug.hidden = !sugs.length;
      elTw.hidden = false;
    }
    function closeTime() { elTw.hidden = true; }

    // resumo do fim: r = { title, lead, rows: [[rótulo, valor]], obs: [pontos a rever] }
    function showResult(r, onExit, onReset, onNext) {
      const obs = r.obs || [];
      const box = elRes.firstChild;
      const hasNext = !!(onNext && onNext.label && typeof onNext.fn === 'function');
      let h = '<h2 id="' + idRh + '" tabindex="-1"></h2><p class="ld"></p><table>';
      (r.rows || []).forEach(function () { h += '<tr><td></td><td class="n"></td></tr>'; });
      h += '</table>';
      if (obs.length) { h += '<p><b>Pontos a rever</b></p><ul>'; obs.forEach(function () { h += '<li></li>'; }); h += '</ul>'; }
      h += '<div class="bt">' +
        (hasNext ? '<button type="button" class="pri" data-a="next"></button>' : '') +
        '<button type="button"' + (hasNext ? '' : ' class="pri"') + ' data-a="lab">Voltar ao laboratório</button>' +
        '<button type="button" data-a="re">Refazer</button>' +
        '<button type="button" data-a="cad">Ver o caderno</button><button type="button" data-a="ver">Continuar olhando</button></div>';
      box.innerHTML = h;
      box.querySelector('h2').textContent = r.title || '';
      box.querySelector('.ld').textContent = r.lead || '';
      const tds = box.querySelectorAll('td');
      (r.rows || []).forEach(function (rw, i) { tds[i * 2].textContent = rw[0]; tds[i * 2 + 1].textContent = rw[1]; });
      const lis = box.querySelectorAll('li'); obs.forEach(function (x, i) { lis[i].textContent = x; });
      if (hasNext) {
        const bn = box.querySelector('[data-a=next]');
        bn.textContent = 'Próximo: ' + onNext.label + ' →';
        bn.addEventListener('click', function () { elRes.hidden = true; onNext.fn(); });
      }
      box.querySelector('[data-a=lab]').addEventListener('click', onExit);
      box.querySelector('[data-a=re]').addEventListener('click', function () { onReset(); });
      box.querySelector('[data-a=cad]').addEventListener('click', function () { elRes.hidden = true; if (opt.onResultClose) opt.onResultClose(); if (elCad.hidden && opt.onCad) opt.onCad(); });
      box.querySelector('[data-a=ver]').addEventListener('click', function () { elRes.hidden = true; if (opt.onResultClose) opt.onResultClose(); });
      elRes.hidden = false;
    }

    // mostradores. O menisco ({ dy: cm acima do traço, tol }) e a proveta ({ bands }) vêm ampliados ao lado; o resto
    // ({ t, label }) é uma linha embaixo. k (0 a 1) enche a barrinha; z: 'ok' no ponto, 'alto' passou; pronto: texto
    // que avisa que dá para continuar.
    const elDoK = q('.ens-dose u'), elDo = q('.ens-dose'), doB = q('.ens-dose b'), doT = q('.ens-dose span');
    let gKey = '';
    // o quanto falta aparece numa barrinha dentro do mostrador
    function setBarra(g) {
      const tem = !!g && g.k != null, k = tem ? (g.z ? 1 : Math.max(0, Math.min(1, g.k))) : 0, key = tem + k.toFixed(2);
      if (key === gKey) return;
      gKey = key; elDo.classList.toggle('barra', tem); elDoK.style.width = (k * 100).toFixed(0) + '%';
    }
    function setText(el, t) { if (el.textContent !== t) el.textContent = t; }
    const elG = q('.ens-gauge'), gS = q('.ens-gauge svg'), gL = q('.ens-gauge .g-liq'), gC = q('.ens-gauge .g-cur'), gX = q('.ens-gauge .g-fx'), gB = q('.ens-gauge b'), gT = q('.ens-gauge span');
    // recipiente graduado visto de perto, à esquerda: { v, alvo, max, cor }. A janela fecha sobre o traço conforme o nível chega
    function nivelSvg(n, z) {
      const vao = Math.max(n.max * 0.1, Math.min(n.max, Math.abs(n.alvo - n.v) * 2.1)), alto = Math.min(n.max, n.alvo + vao * 0.32), baixo = Math.max(0, alto - vao), Y = function (v) { return 182 - (v - baixo) / (alto - baixo) * 172; }, f = function (v) { return v.toFixed(1); };
      const P = [1, 2, 5, 10, 20, 50, 100, 200], g = P.filter(function (p) { return p >= (alto - baixo) / 6; })[0] || 200, m = g / (g === 2 || g === 20 || g === 200 ? 4 : 5), yl = Math.max(4, Math.min(186, Y(n.v))), cor = z === 'ok' ? '#3ecf6e' : '#ff5a47';
      let h = '<rect x="26" y="4" width="66" height="182" rx="4" fill="#dfeef4"/><path d="M26 ' + f(yl - 3) + 'Q59 ' + f(yl + 5) + ' 92 ' + f(yl - 3) + 'V186H26Z" style="fill:' + n.cor + '"/><path d="M26 ' + f(yl - 3) + 'Q59 ' + f(yl + 5) + ' 92 ' + f(yl - 3) + '" stroke="#fff" stroke-width="1.6"/><path d="M26 4V186M92 4V186" stroke="#8fb0bf" stroke-width="2.4"/>';
      for (let k = Math.ceil(baixo / m); k * m <= alto + 1e-6; k++) { const v = k * m, y = f(Y(v)), G = Math.abs(v / g - Math.round(v / g)) < 1e-6; h += '<path d="M92 ' + y + 'h' + (G ? 14 : 7) + '" stroke="#f1f4fb" stroke-width="' + (G ? 1.8 : 1) + '"/>'; if (G) h += '<text x="110" y="' + y + '" dominant-baseline="central" font-size="11" fill="#f1f4fb">' + Math.round(v) + '</text>'; }
      return h + '<path d="M14 ' + f(Y(n.alvo)) + 'H104" stroke="' + cor + '" stroke-width="2.6"/><path d="M6 ' + f(Y(n.alvo) - 5) + 'l8 5-8 5z" style="fill:' + cor + '"/>';
    }
    function setGauge(g) {
      const lado = !!g && (g.dy != null || !!g.bands || !!g.nivel || !!g.mapa); elG.classList.toggle('esq', !!g && !!(g.nivel || g.mapa)); elG.classList.toggle('mapa', !!g && !!g.mapa); comMapa = !!g && !!g.mapa;
      elG.classList.toggle('faixas', !!g && !!g.bands); elG.hidden = !lado; elDo.hidden = !g || lado; ui.classList.toggle('comdose', !!g && !lado);
      setBarra(g); setPronto(g && g.pronto || null);
      if (!g) return;
      if (!lado) { setText(doB, g.t); setText(doT, g.label || ''); elDo.classList.toggle('ok', g.z === 'ok'); elDo.classList.toggle('alto', g.z === 'alto'); return; }
      const men = g.dy != null, fx = g.bands;
      gS.style.display = men || fx || g.nivel || g.mapa ? 'block' : 'none';
      gS.setAttribute('class', fx ? 'fx' : g.nivel || g.mapa ? 'fx desenho' : '');
      if (g.nivel || g.mapa) { gX.innerHTML = g.mapa || nivelSvg(g.nivel, g.z); setText(gB, g.t); setText(gT, g.label || ''); elG.classList.toggle('ok', g.z === 'ok'); elG.classList.toggle('alto', g.z === 'alto'); return; }
      if (fx) {   // coluna em faixas: quanto mais grão em suspensão, mais escura; embaixo, o que já assentou
        const n = fx.length, hz = (172 - g.fundo) / n;
        gX.innerHTML = '<rect x="40" y="8" width="80" height="176" fill="#cfe9f6"/>' + fx.map(function (c, i) { return '<rect x="40" y="' + (8 + i * hz).toFixed(1) + '" width="80" height="' + (hz + 0.6).toFixed(1) + '" fill="' + g.cor + '" opacity="' + (0.92 * c).toFixed(2) + '"/>'; }).join('') +
          '<rect x="40" y="' + (184 - g.fundo).toFixed(1) + '" width="80" height="' + g.fundo.toFixed(1) + '" fill="' + g.cor + '"/>';
        gB.textContent = g.t; gT.textContent = g.label || '';
        return;
      }
      elG.classList.toggle('ok', men && Math.abs(g.dy) <= g.tol);
      elG.classList.toggle('alto', men && g.dy > g.tol);
      const y = 110 - Math.max(-1.1, Math.min(1.4, g.dy)) * 62;
      const c = 'M40 ' + (y - 26) + 'C43 ' + (y - 6) + ' 60 ' + y + ' 80 ' + y + 'S117 ' + (y - 6) + ' 120 ' + (y - 26);
      gC.setAttribute('d', c); gL.setAttribute('d', c + 'V184H40Z');
      gB.textContent = Math.abs(g.dy) <= g.tol ? 'No traço: solte' : g.dy > 0 ? 'Passou do traço' : 'Abaixo do traço';
      gT.textContent = '';
    }

    // o ponto da tela no desenho do mapa (160 × 190), ou null sem mapa
    let comMapa = false; function mapaEm(x, y) { if (!comMapa || elG.hidden) return null; const s = stage.getBoundingClientRect(), r = gS.getBoundingClientRect(); return [(s.left + x - r.left) / (r.width || 1) * 160, (s.top + y - r.top) / (r.height || 1) * 190]; }
    // pergunta com botões: { t, texto, ops: [{ t, fn }] }; o primeiro é o principal
    const elPe = q('.ens-perg'), elPeB = [].slice.call(ui.querySelectorAll('.ens-perg button')); let perg = null;
    function pergunta(o) { perg = o; q('.ens-perg h2').textContent = o.t; q('.ens-perg p').textContent = o.texto || ''; elPeB.forEach(function (b, i) { b.hidden = !o.ops[i]; if (o.ops[i]) b.textContent = o.ops[i].t; }); elPe.hidden = false; if (opt.onMenu) opt.onMenu(true); }
    function responde(i) { if (!perg || !perg.ops[i]) return; const f = perg.ops[i].fn; perg = null; elPe.hidden = true; if (opt.onMenu) opt.onMenu(false); if (f) f(); }
    elPeB.forEach(function (b, i) { b.addEventListener('click', function () { responde(i); }); });

    // ler um mostrador: o ponteiro está no valor real, sem número; a pessoa diz quanto leu
    const elRd = q('.ens-read'), rdV = q('.ens-read output');
    let rd = null;
    // haste graduada (densímetro, régua): { haste: true, value, ini, cor, ajuda }. A pessoa arrasta a barra até o topo do menisco
    // (também roda do mouse, setas e botões). ajuda mostra onde é, na primeira vez
    const elMo = q('.ens-read .mo'), elRdS = q('.ens-read svg'), elRdP = q('.ens-read p'), RB = [].slice.call(ui.querySelectorAll('.ens-read [data-d]')), JAN = 0.004, HH = 300, DICA_L = 'Arraste a barra até o topo do menisco: o ponto mais alto que a água alcança na haste.'; let pegou = false;
    function yHaste(v) { return HH / 2 + (v - rd.c) / JAN * (HH / 2 - 6); }
    function hasteSvg(o) {
      const c = rd.c, ys = yHaste(o.value), yl = ys + 24, A = 120, B = 200, br = function (v) { return (v / 1000).toFixed(3).replace('.', ','); }; let h = '<rect width="320" height="300" rx="10" fill="#e4eef3"/><rect x="' + A + '" width="' + (B - A) + '" height="300" fill="#fbfaf3" stroke="#8fa3b0"/>';
      for (let k = Math.ceil((c - JAN) * 2000); k <= Math.floor((c + JAN) * 2000); k++) { const y = yHaste(k / 2000).toFixed(1), g = k % 2 === 0, m = k % 10 === 0; h += '<path d="M' + A + ' ' + y + 'h' + (g ? 20 : 11) + '" stroke="#14213d" stroke-width="' + (m ? 3 : g ? 2 : 1.1) + '"/>'; if (g) h += '<text x="' + (A + 51) + '" y="' + y + '" text-anchor="middle" dominant-baseline="central" font-size="' + (m ? 16 : 14) + '" font-weight="' + (m ? 800 : 500) + '" fill="#14213d">' + br(k / 2) + '</text>'; }
      const lado = function (a, b) { return 'M' + a + ' ' + yl.toFixed(1) + 'C' + (a + (b - a) * 0.62) + ' ' + yl.toFixed(1) + ' ' + b + ' ' + (ys + 13).toFixed(1) + ' ' + b + ' ' + ys.toFixed(1); }, cor = o.cor || '#a9d3e6';
      h += '<path d="' + lado(0, A) + 'V300H0Z' + lado(320, B) + 'V300H320Z" fill="' + cor + '"/><rect x="' + A + '" y="' + ys.toFixed(1) + '" width="' + (B - A) + '" height="300" fill="' + cor + '" opacity="0.22"/><path d="' + lado(0, A) + lado(320, B) + '" fill="none" stroke="#ffffff" stroke-width="3"/>';
      if (o.ajuda) h += '<g><rect x="6" y="' + (ys - 50).toFixed(1) + '" width="96" height="36" rx="8" fill="#14213d"/><text x="54" y="' + (ys - 37).toFixed(1) + '" text-anchor="middle" font-size="12.5" font-weight="600" fill="#fff">Topo do</text><text x="54" y="' + (ys - 22).toFixed(1) + '" text-anchor="middle" font-size="12.5" font-weight="600" fill="#fff">menisco</text><path d="M96 ' + (ys - 14).toFixed(1) + 'L' + (A - 5) + ' ' + (ys - 1.5).toFixed(1) + '" stroke="#14213d" stroke-width="3" fill="none"/><circle cx="' + A + '" cy="' + ys.toFixed(1) + '" r="4.5" fill="#14213d"/></g>';
      return h + '<g class="ln"><path d="M0 0H320" stroke="#e2552c" stroke-width="3"/><rect x="236" y="-15" width="80" height="30" rx="8" fill="#e2552c"/><text class="lv" x="276" y="1" text-anchor="middle" dominant-baseline="central" font-size="16" font-weight="700" fill="#fff"></text></g>';
    }
    // y em pixels da tela do ensaio. liga: true pega a barra, false solta, sem ele só move
    function arrasta(y, liga, x) {
      if (liga === false) { pegou = false; return false; } if (!rd || !rd.o.haste) return false; const s = stage.getBoundingClientRect(), r = elMo.getBoundingClientRect();
      if (liga) { const cx = s.left + (x || 0), cy = s.top + y; if (cx < r.left || cx > r.right || cy < r.top || cy > r.top + r.height) return false; pegou = true; } if (!pegou) return false;
      const u = Math.max(0, Math.min(1, (s.top + y - r.top) / (r.height || 1))) * HH; rd.v = meio(rd.c + (u - HH / 2) / (HH / 2 - 6) * JAN); showRd(); return true;
    }
    function passoLeitura(n) { if (!rd || !rd.o.haste) return false; rd.v = meio(rd.v + n * 0.0005); showRd(); return true; }
    ['pointerdown', 'pointermove', 'pointerup'].forEach(function (ev, i) { elMo.addEventListener(ev, function (e) { if (doc.pointerLockElement) return; arrasta(e.clientY - stage.getBoundingClientRect().top, i === 0 ? true : i === 2 ? false : undefined, e.clientX - stage.getBoundingClientRect().left); if (e.preventDefault) e.preventDefault(); }); });
    function askReading(o) {
      const hs = !!o.haste; elRdP.hidden = !hs; elMo.classList.toggle('haste', hs); elRdS.setAttribute('viewBox', hs ? '0 0 320 300' : '0 0 220 220'); RB.forEach(function (b) { const d = parseFloat(b.getAttribute('data-d')); b.textContent = (d > 0 ? '+' : '−') + (hs ? (Math.abs(d) > 0.05 ? '0,0025' : '0,0005') : Math.abs(d) > 0.05 ? '0,1' : '0,02'); });
      if (hs) {
        rd = { o: o, v: 0, c: Math.round(o.value * 1000 + (o.desvio || 0)) / 1000 }; rd.v = meio(Math.max(rd.c - JAN * 0.8, Math.min(rd.c + JAN * 0.8, o.ini))); if (Math.abs(rd.v - o.value) < 0.0012) rd.v = meio(rd.c - JAN * 0.8); elRdS.innerHTML = hasteSvg(o); q('.ens-read h2').textContent = o.title; elRdP.textContent = DICA_L; elRdP.classList.remove('longe');
        showRd(); elRd.hidden = false; if (opt.onMenu) opt.onMenu(true); return;
      }
      if (o.relogio) { relogioSvg(o); return; }
      rd = { o: o, v: 0 };
      const ang = function (v) { return (-135 + 270 * v / o.max) * Math.PI / 180; }, pt = function (a, r) { return (110 + Math.sin(a) * r).toFixed(1) + ' ' + (110 - Math.cos(a) * r).toFixed(1); };
      let h = '<circle cx="110" cy="110" r="104" fill="#fbfcfd" stroke="#2b3a44" stroke-width="6"/>';
      const n = Math.round(o.max / o.step);
      for (let i = 0; i <= n; i++) {
        const a = ang(i * o.step), maior = i % 5 === 0;
        h += '<path d="M' + pt(a, maior ? 80 : 88) + 'L' + pt(a, 96) + '" stroke="#14213d" stroke-width="' + (maior ? 3 : 1.4) + '"/>';
        if (maior) { const p = pt(a, 64).split(' '); h += '<text x="' + p[0] + '" y="' + p[1] + '" text-anchor="middle" dominant-baseline="central" font-size="17" font-weight="600" fill="#14213d">' + (i * o.step).toFixed(1).replace('.', ',') + '</text>'; }
      }
      h += '<text x="110" y="158" text-anchor="middle" font-size="13" fill="#4a566e">' + esc(o.unit) + '</text><path d="M' + pt(ang(o.value) + Math.PI, 18) + 'L' + pt(ang(o.value), 84) + '" stroke="#c0392b" stroke-width="4" stroke-linecap="round"/><circle cx="110" cy="110" r="7" fill="#14213d"/>';
      q('.ens-read svg').innerHTML = h; q('.ens-read h2').textContent = o.title;
      showRd(); elRd.hidden = false;
      if (opt.onMenu) opt.onMenu(true);
    }
    // relógio comparador: { relogio: true, value, ini, title }. O ponteiro grande dá uma volta por milímetro; o pequeno conta as voltas
    function relogioSvg(o) {
      const pt = function (v, r, x, y) { const a = v * Math.PI * 2; return ((x || 110) + Math.sin(a) * r).toFixed(1) + ' ' + ((y || 110) - Math.cos(a) * r).toFixed(1); }; rd = { o: o, v: o.ini || 0 }; let h = '<circle cx="110" cy="110" r="105" fill="#fbfcfd" stroke="#2b3a44" stroke-width="6"/>';
      for (let i = 0; i < 100; i++) { const g = i % 10 === 0, m = i % 5 === 0; h += '<path d="M' + pt(i / 100, g ? 84 : m ? 89 : 93) + 'L' + pt(i / 100, 99) + '" stroke="#14213d" stroke-width="' + (g ? 2.6 : m ? 1.6 : 0.9) + '"/>'; if (g) { const p = pt(i / 100, 72).split(' '); h += '<text x="' + p[0] + '" y="' + p[1] + '" text-anchor="middle" dominant-baseline="central" font-size="14" font-weight="600" fill="#14213d">' + i + '</text>'; } }
      h += '<circle cx="110" cy="148" r="22" fill="#eef2f4" stroke="#4a566e" stroke-width="1.4"/>'; for (let i = 0; i < 10; i++) { const p = pt(i / 10, 15, 110, 148).split(' '); h += '<text x="' + p[0] + '" y="' + p[1] + '" text-anchor="middle" dominant-baseline="central" font-size="8.5" font-weight="600" fill="#14213d">' + i + '</text>'; }
      h += '<path d="M110 148L' + pt(o.value / 10, 11, 110, 148) + '" stroke="#c0392b" stroke-width="2.4" stroke-linecap="round"/><path d="M' + pt(o.value + 0.5, 16) + 'L' + pt(o.value, 92) + '" stroke="#c0392b" stroke-width="2.6" stroke-linecap="round"/><circle cx="110" cy="110" r="6" fill="#14213d"/>';
      elRdS.innerHTML = h; q('.ens-read h2').textContent = o.title; elRdP.hidden = false; elRdP.classList.remove('longe'); elRdP.textContent = 'O ponteiro pequeno mostra os milímetros inteiros; o grande, os centésimos.'; RB.forEach(function (b) { const d = parseFloat(b.getAttribute('data-d')); b.textContent = (d > 0 ? '+' : '−') + (Math.abs(d) > 0.05 ? '0,1' : '0,01'); });
      showRd(); elRd.hidden = false; if (opt.onMenu) opt.onMenu(true);
    }
    function showRd() {
      if (!rd) return;
      if (!rd.o.haste) { rdV.textContent = rd.v.toFixed(2).replace('.', ',') + ' ' + rd.o.unit; return; }
      const tx = rd.v.toFixed(4).replace('.', ','), l = q('.ens-read .ln'), lv = q('.ens-read .lv'); rdV.textContent = tx; if (l) l.setAttribute('transform', 'translate(0 ' + Math.max(3, Math.min(HH - 3, yHaste(rd.v))).toFixed(1) + ')'); if (lv) lv.textContent = tx;
    }
    function meio(v) { return Math.round(v * 2000) / 2000; }
    RB.forEach(function (b) { b.addEventListener('click', function () { if (!rd) return; if (rd.o.haste) { rd.v = meio(rd.v + parseFloat(b.getAttribute('data-d')) * 0.025); showRd(); return; } if (rd.o.relogio) { const d = parseFloat(b.getAttribute('data-d')); rd.v = Math.max(0, Math.min(rd.o.max, Math.round((rd.v + (Math.abs(d) > 0.05 ? d : d / 2)) * 100) / 100)); showRd(); return; } rd.v = Math.max(0, Math.min(rd.o.max, Math.round((rd.v + parseFloat(b.getAttribute('data-d'))) * 100) / 100)); showRd(); }); });
    q('.ens-read .ok').addEventListener('click', confirmReading);
    function confirmReading() {
      if (!rd) return;
      // longe do menisco: avisa uma vez, e a pessoa decide
      if (rd.o.haste && !rd.avisou && Math.abs(rd.v - rd.o.value) > 0.0011) { rd.avisou = true; elRdP.textContent = 'A barra está longe do topo do menisco. Arraste até onde a água encosta na haste, ou confirme assim mesmo.'; elRdP.classList.add('longe'); return; }
      if (rd.o.relogio && !rd.avisou && Math.abs(rd.v - rd.o.value) > 0.015) { rd.avisou = true; elRdP.textContent = 'O número não bate com os ponteiros. Confira, ou anote assim mesmo.'; elRdP.classList.add('longe'); return; }
      pegou = false; const r = rd; rd = null; elRd.hidden = true; if (opt.onMenu) opt.onMenu(false); r.o.ok(r.v); }

    // alvo fora da tela: um círculo verde encosta na borda, na direção dele. a em radianos, para cima positivo
    const elEdge = q('.ens-edge'), elEdgeS = q('.ens-edge svg');
    function setEdge(a) {
      if (a != null && !isFinite(a)) a = null;
      elEdge.classList.toggle('on', a != null);
      if (a == null) return;
      const c = Math.cos(a), s = Math.sin(a), m = Math.max(Math.abs(c), Math.abs(s));
      elEdge.style.left = 'calc(' + (50 + 50 * c / m).toFixed(1) + '% - ' + (40 * c / m).toFixed(0) + 'px)';
      elEdge.style.top = 'calc(' + (50 - 50 * s / m).toFixed(1) + '% + ' + (40 * s / m).toFixed(0) + 'px)';
      elEdgeS.style.transform = 'rotate(' + (-a * 180 / Math.PI).toFixed(0) + 'deg)';
    }

    // passagem de tempo: escurece, mid() faz o tempo andar e devolve a hora nova, e a cena volta
    const elFade = q('.ens-fade'), elFadeB = q('.ens-fade b'), elFadeS = q('.ens-fade span');
    let covered = false, fadeTimers = [];
    function clearFade() { fadeTimers.forEach(clearTimeout); fadeTimers = []; elFade.classList.remove('on'); elFade.hidden = true; }
    function timeFade(txt, mid, end) {
      clearFade();
      const fast = reduce && reduce.matches, later = function (fn, ms) { fadeTimers.push(setTimeout(fn, ms)); };
      covered = true;
      elFadeB.textContent = txt; elFadeS.textContent = '';
      elFade.hidden = false; void elFade.offsetWidth; elFade.classList.add('on');
      later(function () {
        elFadeS.textContent = mid() || '';
        later(function () {
          elFade.classList.remove('on');
          later(function () { elFade.hidden = true; covered = false; if (end) end(); }, fast ? 0 : 350);
        }, fast ? 700 : 850);
      }, fast ? 0 : 350);
    }

    let curtTimers = [];
    function clearCurtain() { curtTimers.forEach(clearTimeout); curtTimers = []; }
    function curtain(txt, mid, end) {
      clearCurtain(); clearFade();
      covered = true;
      load.lastChild.textContent = txt;
      load.hidden = false;
      const fast = reduce && reduce.matches;
      void load.offsetWidth;
      load.classList.add('on');
      curtTimers.push(setTimeout(function () {
        mid();
        curtTimers.push(setTimeout(function () {
          load.classList.remove('on');
          curtTimers.push(setTimeout(function () { load.hidden = true; covered = false; if (end) end(); }, fast ? 0 : 260));
        }, fast ? 0 : 850));
      }, fast ? 0 : 220));
    }

    function reset() {
      elCadFim.hidden = true; setPula(null); elCad.hidden = true; elCadI.setAttribute('aria-expanded', 'false'); elCadI.classList.remove('on'); elCadDot.hidden = true; seenLogs = 0; elTw.hidden = true;
      elInfo.hidden = true; elHeld.hidden = true; elRes.hidden = true; elFocus.hidden = true;
      if (!elMenu.hidden) { elMenu.hidden = true; elMenuB.classList.remove('on'); elMenuB.setAttribute('aria-expanded', 'false'); }
      if (elIntro) elIntro.hidden = true;
      setCursor(false); setGauge(null); setQuiet(false); rd = null; elRd.hidden = true; perg = null; elPe.hidden = true;
      toastT = 0; lastHint = ''; infoT = 0; lupaKey = ''; clkKey = ''; guideKey = '';
      setReticle('', '');
    }

    function onShiftKey(e) {
      if (!elRunI || ui.hidden) return;
      if (e.key === 'Shift') elRunI.classList.toggle('on', e.type === 'keydown');
    }
    function onShiftBlur() { if (elRunI) elRunI.classList.remove('on'); }
    root.addEventListener('keydown', onShiftKey);
    root.addEventListener('keyup', onShiftKey);
    root.addEventListener('blur', onShiftBlur);

    return {
      ui: ui,
      toast: toast, chama: chama,
      tick: tick,
      setSpot: setSpot,
      setReticle: setReticle,
      setReticleShown: setReticleShown,
      setCursor: setCursor,
      setPosts: setPosts,
      postsShown: function () { return !elPosts.hidden; },
      uiAt: uiAt,
      uiClick: uiClick, puxa: puxa, soltaBarra: soltaBarra,
      updateGuide: updateGuide,
      setGuide3d: setGuide3d, setTutorial: setTutorial, toggleSteps: toggleSteps,
      setMobile: setMobile, setSessao: setSessao, vibra: vibra, agindo: function () { return actDown; }, isMobile: function () { return mobOn; }, setMobState: setMobState,
      setFocus: setFocus,
      setHeldCard: setHeldCard,
      showInfo: showInfo,
      hideInfo: hideInfo,
      updateLupa: updateLupa,
      setNotebook: setNotebook,
      updateClock: updateClock,
      toggleCad: toggleCad, setPula: setPula, fimCad: fimCad,
      showResult: showResult,
      curtain: curtain,
      timeFade: timeFade,
      isCovered: function () { return covered; },
      setGauge: setGauge,
      setQuiet: setQuiet,
      setEdge: setEdge,
      askReading: askReading, arrasta: arrasta, passoLeitura: passoLeitura,
      mapaEm: mapaEm, pergunta: pergunta, responde: responde, isAsking: function () { return !elPe.hidden; },
      isReading: function () { return !elRd.hidden; },
      scrollCad: function (dy) { elCadB.scrollTop += dy; },
      reset: reset,
      isResultOpen: function () { return !elRes.hidden; },
      isCadOpen: function () { return !elCad.hidden; },
      openTime: openTime,
      closeTime: closeTime,
      isTimeOpen: function () { return !elTw.hidden; },
      menu: menu,
      // tira da página a interface e a tela de carregamento do ensaio
      destroy: function () {
        clearCurtain(); clearFade();
        root.removeEventListener('keydown', onShiftKey);
        root.removeEventListener('keyup', onShiftKey);
        root.removeEventListener('blur', onShiftBlur);
        root.removeEventListener('blur', onJoyBlur);
        if (ui.parentNode) ui.parentNode.removeChild(ui);
        if (load.parentNode) load.parentNode.removeChild(load);
      },
      openIntro: openIntro,
      closeIntro: closeIntro,
      isMenuOpen: function () { return covered || !elRd.hidden || !elPe.hidden || !elMenu.hidden || (elIntro && !elIntro.hidden); }
    };
  }

  root.EduSolosHud = createHud;
})(this);
