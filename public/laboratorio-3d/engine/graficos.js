// Motor do EduSolos: modo de gráficos, escolhido no menu (Automático, Leve, Médio ou Alto).
// O mesmo modo vale para a vista geral do laboratório e para os ensaios, no computador e no celular.
// Cada nível diz a resolução (pontos por pixel da tela), se há sombras, se elas são suaves, o tamanho
// dos mapas de sombra e o limite de quadros por segundo. No Automático, o laboratório mede os primeiros
// segundos de cada ensaio: desce um nível na hora se o aparelho não acompanha, e, se sobra, sobe um na abertura do
// próximo ensaio (nunca no meio). O nível aprendido fica guardado; o que já foi reprovado só é tentado de novo dias depois.
// Uso: const G = EduSolosGraficos; G.aplica(T, renderer, [cena]); G.quadro(segundosDesdeOUltimoDesenho)
(function (root) {
  const KEY = 'edusolos_graficos', KEY_AUTO = 'edusolos_graficos_auto';
  const MODOS = ['auto', 'leve', 'medio', 'alto'], ORDEM = ['leve', 'medio', 'alto'];
  const NOMES = { auto: 'Automático', leve: 'Leve', medio: 'Médio', alto: 'Alto' };
  function mm(q) { try { return !!(root.matchMedia && root.matchMedia(q).matches); } catch (e) { return false; } }
  // celular e tablet: o ponteiro principal é o dedo. Notebook com tela de toque continua sendo computador
  function toque() { return mm('(pointer: coarse)'); }
  function ler(k) { try { return root.localStorage ? root.localStorage.getItem(k) : null; } catch (e) { return null; } }
  function grava(k, v) { try { if (root.localStorage) root.localStorage.setItem(k, v); } catch (e) { /* sem localStorage */ } }

  let modo = ler(KEY); if (MODOS.indexOf(modo) < 0) modo = 'auto';
  // ponto de partida do Automático: o que o aparelho aguentou da última vez, ou Médio. No celular ele para no Médio, por causa da bateria e do calor
  const KEY_RUIM = 'edusolos_graficos_ruim', DIAS = 3 * 864e5;
  let autoNivel = ler(KEY_AUTO); if (ORDEM.indexOf(autoNivel) < 0) autoNivel = 'medio';
  function teto() { return toque() ? 1 : 2; }
  // o nível em que o aparelho engasgou: { i, t }
  function ruim() { const q = String(ler(KEY_RUIM) || '').split(':'), i = parseInt(q[0], 10), t = parseFloat(q[1]); return i >= 0 && Date.now() - t < DIAS ? i : 9; }

  // avisos de mudança: quem ouve recebe { nivel, modo, porQue: 'menu' | 'auto' }
  const ouv = [];
  function addEventListener(ev, fn) { if (ev === 'muda' && typeof fn === 'function') ouv.push(fn); }
  function removeEventListener(ev, fn) { const i = ouv.indexOf(fn); if (i >= 0) ouv.splice(i, 1); }
  function avisa(porQue) { const d = { nivel: nivel(), modo: modo, porQue: porQue }; ouv.slice().forEach(function (f) { try { f(d); } catch (e) { if (root.console) root.console.warn('EduSolos, gráficos:', e); } }); }

  function nivel() { return modo === 'auto' ? autoNivel : modo; }
  function perfil(n) {
    n = n || nivel();
    const d = root.devicePixelRatio || 1, t = toque();
    if (n === 'leve') return { nivel: 'leve', pr: 1, sombras: false, suave: false, mapa: 512, fps: 30 };
    // médio: no computador é o padrão de antes (sombras suaves de 1024); no celular, sombras simples de 512 e 30 quadros
    if (n === 'medio') return { nivel: 'medio', pr: Math.min(d, 1.25), sombras: true, suave: !t, mapa: t ? 512 : 1024, fps: t ? 30 : 0 };
    // alto: no computador desenha com mais pontos do que a tela tem (bordas lisas); no celular, até 1,5x e 60 quadros
    return { nivel: 'alto', pr: t ? Math.min(d, 1.5) : Math.min(2, Math.max(1.5, d)), sombras: true, suave: true, mapa: 1024, fps: t ? 60 : 0 };
  }
  function setModo(v) {
    if (v == null) return modo;
    if (MODOS.indexOf(v) < 0) return modo;
    modo = v; grava(KEY, v);
    if (v === 'auto') { autoNivel = 'medio'; grava(KEY_AUTO, autoNivel); grava(KEY_RUIM, ''); sobra = false; comeca(); }   // escolher Automático de novo recomeça do zero
    avisa('menu');
    return modo;
  }

  // aplica o nível no renderizador e nas luzes das cenas dadas
  function aplica(T, renderer, cenas) {
    if (!renderer) return null;
    const p = perfil();
    if (renderer.setPixelRatio) renderer.setPixelRatio(p.pr);
    const sm = renderer.shadowMap;
    if (!sm) return p;
    if (root.EduSolosSombrasOff) { sm.enabled = false; return p; }   // ?sombras=0 na página
    const tipo = T && T.PCFSoftShadowMap != null ? (p.suave ? T.PCFSoftShadowMap : T.PCFShadowMap) : sm.type;
    const mudou = sm.enabled !== p.sombras || sm.type !== tipo;
    sm.enabled = p.sombras; sm.type = tipo;
    [].concat(cenas || []).forEach(function (sc) {
      if (!sc || !sc.traverse) return;
      sc.traverse(function (o) {
        if (o.isLight && o.shadow && o.castShadow && o.shadow.mapSize) {
          const m = o.shadow.mapSize, ud = o.userData || (o.userData = {});
          if (!ud.mapa0) ud.mapa0 = m.x;
          const alvo = Math.min(ud.mapa0, p.mapa);
          if (m.x !== alvo) { m.set(alvo, alvo); if (o.shadow.map) { o.shadow.map.dispose(); o.shadow.map = null; } }
          o.shadow.needsUpdate = true;
        }
        if (mudou && o.material) [].concat(o.material).forEach(function (mt) { if (mt) mt.needsUpdate = true; });
      });
    });
    return p;
  }

  // limite de quadros: devolve true quando este quadro pode ser pulado
  function pula(agora, ultimo) {
    const f = perfil().fps;
    return !!(f && ultimo && agora - ultimo < 1000 / f - 4);
  }

  // Automático: 2 s para a cena assentar, depois 4 s de medida; abaixo de 75% da meta, desce um nível (no máximo dois por vez).
  // Perto da meta, o próximo ensaio abre um nível acima. comeca() vem antes de aplica()
  let amostra = null, quedas = 0, sobra = false;
  function comeca() {
    if (modo === 'auto' && sobra) { const i = ORDEM.indexOf(autoNivel) + 1; if (i <= teto() && i < ruim()) { autoNivel = ORDEM[i]; grava(KEY_AUTO, autoNivel); } }
    sobra = false; amostra = { espera: 2, t: 0, n: 0 }; quedas = 0;
  }
  function quadro(seg) {
    if (modo !== 'auto' || !amostra || !(seg > 0)) return null;
    if (seg > 0.5) return null;   // aba escondida, cortina ou travada passageira: não conta
    if (amostra.espera > 0) { amostra.espera -= seg; return null; }
    amostra.t += seg; amostra.n++;
    if (amostra.t < 4) return null;
    const fps = amostra.n / amostra.t, meta = perfil().fps || 60, i = ORDEM.indexOf(autoNivel);
    amostra = null; sobra = fps >= meta * 0.92 && !quedas;
    if (fps < meta * 0.75 && i > 0 && quedas < 2) {
      grava(KEY_RUIM, i + ':' + Date.now()); autoNivel = ORDEM[i - 1]; quedas++; grava(KEY_AUTO, autoNivel);
      amostra = { espera: 1, t: 0, n: 0 };   // mede de novo no nível novo
      avisa('auto');
      return autoNivel;
    }
    return null;
  }

  root.EduSolosGraficos = {
    MODOS: MODOS, NOMES: NOMES, toque: toque, modo: setModo, nivel: nivel, perfil: perfil,
    aplica: aplica, pula: pula, comeca: comeca, quadro: quadro,
    addEventListener: addEventListener, removeEventListener: removeEventListener
  };
})(typeof window !== 'undefined' ? window : this);
