// O laboratório 3D é para computador e notebook. Este arquivo diz se o aparelho serve e mostra o aviso quando não serve,
// antes de qualquer outro arquivo do laboratório ser baixado.
//   serve()               false em celular e tablet. Notebook com tela de toque serve; tablet, só com mouse e com a trava do ponteiro
//   aviso(palco, acoes)   o aviso, com o endereço para abrir no computador. acoes = [{ t, fn }], botões a mais (opcional)
(function (root) {
  'use strict';
  function mm(q) { try { return !!(root.matchMedia && root.matchMedia(q).matches); } catch (e) { return false; } }
  function serve() {
    if (!mm('(pointer: coarse)')) return true;   // o ponteiro principal é o mouse ou o touchpad
    // o principal é o dedo: só serve com um mouse ligado, tela de tablet para cima e um navegador que prende o ponteiro.
    // O tamanho entra porque a caneta de alguns celulares se apresenta como mouse
    const s = root.screen || {}, menor = Math.min(s.width || 0, s.height || 0), P = root.Element && root.Element.prototype;
    return mm('(any-pointer: fine)') && menor >= 700 && !!(P && P.requestPointerLock);
  }
  function aviso(palco, acoes) {
    const doc = root.document, nav = root.navigator || {}, url = String(root.location && root.location.href || '').split('#')[0];
    palco.classList.add('stage', 'lab3d', 'so-pc');
    palco.innerHTML = '<div class="pc" role="note"><svg viewBox="0 0 96 64" width="96" height="64" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="18" y="6" width="60" height="40" rx="5"/><path d="M6 56h84M40 50h16"/><path d="m43 18 5 16 3-6 6-2z" fill="currentColor"/></svg>' +
      '<h2>O laboratório 3D funciona no computador</h2><p>Para fazer os ensaios, abra este endereço num computador ou notebook:</p><p class="end"></p><div class="bts"><button type="button" class="pri"></button></div><p class="ok" role="status"></p></div>';
    palco.querySelector('.end').textContent = url.replace(/^https?:\/\//, '');
    const b = palco.querySelector('.pri'), ok = palco.querySelector('.ok'), bts = palco.querySelector('.bts'); b.textContent = nav.share ? 'Enviar o link' : 'Copiar o link';
    function copia() {
      const falhou = function () { ok.textContent = 'Não deu para copiar. Anote o endereço acima.'; };
      if (!nav.clipboard || !nav.clipboard.writeText) { falhou(); return; }
      nav.clipboard.writeText(url).then(function () { ok.textContent = 'Link copiado. Cole numa mensagem para você e abra no computador.'; }, falhou);
    }
    b.addEventListener('click', function () {
      if (!nav.share) { copia(); return; }
      const r = nav.share({ title: 'EduSolos, laboratório 3D', url: url }); if (r && r.catch) r.catch(function (e) { if (!e || e.name !== 'AbortError') copia(); });
    });
    (acoes || []).forEach(function (a) { const q = doc.createElement('button'); q.type = 'button'; q.textContent = a.t; q.addEventListener('click', a.fn); bts.appendChild(q); });
  }
  root.EduSolosAparelho = { serve: serve, aviso: aviso };
})(typeof window !== 'undefined' ? window : this);
