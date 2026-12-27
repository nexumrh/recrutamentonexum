/* =====================================================================
   Portal do candidato: avisos no celular (27/12/2026)
   Em "Minhas candidaturas" aparece "Avisos no celular" com o botão Ativar avisos.
   Depois de ativar, o celular avisa quando a candidatura muda de etapa, quando
   chega um teste e quando a entrevista é marcada, mesmo com o portal fechado.
   - O navegador pede licença (é dele a pergunta). Quem negar pode ativar depois
     pelo cadeado do navegador.
   - Em Meu perfil > Conta e privacidade dá para desligar neste aparelho.
   - No iPhone só funciona com o portal na Tela de Início (regra da Apple): o
     cartão explica como fazer.
   - Peças: rs-push-sw.js (recebe e mostra o aviso), servidor nexumrh (rotas
     /api/rs/push/*, guarda a inscrição em pushCand/{uid}) e rs-push-rec-27dez.js
     no Recrutamento (avisa o servidor quando o recrutador muda algo).
   Para voltar como era: apague a linha <script src="rs-push-cand-27dez.js..."> do rs_candidato.html.
   ===================================================================== */
(function () {
  'use strict';
  if (typeof P === 'undefined' || typeof render !== 'function') return;
  const SRV = 'https://nexumrh.wevellenerrera21.workers.dev/api/rs/push/';
  const LS = (k, v) => { try { if (v === undefined) return localStorage.getItem(k); if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) { return null; } };
  const tem = 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window && window.isSecureContext;
  const ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const instalado = (window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true;
  const idioma = () => (window.RSI18N && RSI18N.lang === 'es') ? 'es' : 'pt';
  const Q = new URLSearchParams(location.search);

  /* aberto pela Tela de Início sem o link da empresa: volta para a última empresa */
  try { if (typeof EID !== 'undefined' && EID) LS('rs:ultEmpresa', EID); else if (instalado && LS('rs:ultEmpresa') && !Q.get('e')) { location.replace(location.pathname + '?e=' + encodeURIComponent(LS('rs:ultEmpresa'))); return; } } catch (e) { }

  /* aviso tocado: abre direto em Minhas candidaturas */
  let irFeito = Q.get('ir') !== 'minhas';
  const _r = render;
  render = function () {
    if (!irFeito && P.user && typeof EID !== 'undefined' && EID) { irFeito = true; P.view = 'minhas'; }
    const r = _r.apply(this, arguments); try { decorar(); } catch (e) { self.__eng && __eng(e); } return r;
  };
  if (typeof nvRender65 === 'function') { const _n = nvRender65; nvRender65 = function () { const r = _n.apply(this, arguments); try { decorar(); } catch (e) { self.__eng && __eng(e); } return r; }; }

  const ic = d => `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const SINO = '<path d="M6 8a6 6 0 1 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.9 1.9 0 0 0 3.4 0"/>';
  const css = `.rsp27{display:flex;gap:12px;align-items:flex-start;flex-wrap:wrap;background:var(--card,#fff);border:1px solid var(--line);border-radius:14px;padding:14px 16px;margin:0 0 14px}
.rsp27 .ic{flex:0 0 40px;height:40px;border-radius:12px;background:var(--pri-s);color:var(--pri);display:grid;place-items:center}
.rsp27 .tx{flex:1;min-width:200px}.rsp27 .tx b{display:block;font-size:15px}.rsp27 .tx p{margin:2px 0 0;color:var(--ink2,#4A5170);font-size:14px}
.rsp27 .bt{display:flex;gap:8px;flex-wrap:wrap;align-items:center}
.rsp27.ok{background:var(--ok-s);border-color:transparent}.rsp27.ok .ic{background:#fff;color:var(--ok)}
.rsp27-l{display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin-top:12px;color:var(--ink2,#4A5170);font-size:14px}`;
  const estilo = () => { if (!document.getElementById('rsp27-css')) { const s = document.createElement('style'); s.id = 'rsp27-css'; s.textContent = css; document.head.appendChild(s); } };

  async function registro() { return navigator.serviceWorker.register('rs-push-sw.js', { scope: './rs_candidato' }); }
  async function inscricaoAtual() { try { const r = await navigator.serviceWorker.getRegistration('./rs_candidato'); return r ? await r.pushManager.getSubscription() : null; } catch (e) { return null; } }
  const b64u8 = s => { const p = '='.repeat((4 - s.length % 4) % 4), b = atob((s + p).replace(/-/g, '+').replace(/_/g, '/')); return Uint8Array.from(b, c => c.charCodeAt(0)); };
  async function chamar(rota, corpo, login) {
    const h = { 'Content-Type': 'application/json' };
    if (login) { const u = (typeof auth !== 'undefined' && auth.currentUser) || P.user; if (!u) throw Object.assign(new Error('Entre na sua conta para ativar os avisos.'), { st: 401 }); h.Authorization = 'Bearer ' + await u.getIdToken(); }
    const r = await fetch(SRV + rota, { method: 'POST', headers: h, body: JSON.stringify(corpo || {}) });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) throw Object.assign(new Error((j.error && j.error.message) || 'Falha ' + r.status), { st: r.status });
    return j;
  }
  let ocupado = false;
  async function ativar() {
    if (ocupado) return; ocupado = true;
    try {
      if (!tem) { toast(ios ? 'No iPhone, adicione o portal à Tela de Início e abra por lá para ativar os avisos.' : 'Este navegador não aceita avisos. Use o Chrome, o Edge ou o Firefox atualizado.', true); return; }
      const perm = await Notification.requestPermission();
      if (perm !== 'granted') { toast(perm === 'denied' ? 'Os avisos estão bloqueados neste navegador. Toque no cadeado ao lado do endereço do site e permita as notificações.' : 'Avisos não ativados.', true); desenhar(); return; }
      const reg = await registro(); await navigator.serviceWorker.ready;
      const { chave } = await chamar('chave', {});
      let sub = await reg.pushManager.getSubscription();
      try { if (!sub) sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64u8(chave) }); }
      catch (e) { if (sub) { await sub.unsubscribe(); } sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64u8(chave) }); }
      await chamar('inscrever', { sub: sub.toJSON(), idioma: idioma(), eid: (typeof EID !== 'undefined' && EID) || '' }, true);
      LS('rs:push', sub.endpoint); LS('rs:pushUid', P.user && P.user.uid); LS('rs:pushEm', String(Date.now()));
      toast('Avisos ativados. Você recebe um aviso a cada novidade da sua candidatura.');
    } catch (e) {
      toast(e.st === 503 ? 'Os avisos no celular ainda estão sendo ligados. Tente de novo mais tarde.' : e.st === 401 ? 'Entre na sua conta de novo para ativar os avisos.' : 'Não foi possível ativar os avisos agora. Tente de novo.', true);
    } finally { ocupado = false; desenhar(); }
  }
  async function desligar() {
    try { const s = await inscricaoAtual(); if (s) { await chamar('inscrever', { sair: true, endpoint: s.endpoint }, true).catch(() => null); await s.unsubscribe(); } } catch (e) { }
    LS('rs:push', null); toast('Avisos desligados neste aparelho.'); desenhar();
  }
  const ligado = () => tem && Notification.permission === 'granted' && !!LS('rs:push');
  function cartao() {
    if (!P.user) return '';
    if (ligado()) return `<div class="rsp27 ok" id="rsp27"><span class="ic">${ic(SINO)}</span><div class="tx"><b>Avisos no celular ligados</b><p>Você recebe um aviso quando a candidatura mudar de etapa, chegar um teste ou a entrevista for marcada.</p></div></div>`;
    const adiado = +(LS('rs:pushDepois') || 0) > Date.now();
    if (adiado) return '';
    if (!tem && ios && !instalado) return `<div class="rsp27" id="rsp27"><span class="ic">${ic(SINO)}</span><div class="tx"><b>Avisos no celular</b><p>No iPhone, toque em Compartilhar e em Adicionar à Tela de Início. Abra o portal pelo ícone novo e ative os avisos por lá.</p></div><div class="bt"><button class="btn ghost sm" data-rsp="depois">Agora não</button></div></div>`;
    if (!tem) return '';
    const neg = Notification.permission === 'denied';
    return `<div class="rsp27" id="rsp27"><span class="ic">${ic(SINO)}</span><div class="tx"><b>Avisos no celular</b><p>${neg ? 'Os avisos estão bloqueados neste navegador. Toque no cadeado ao lado do endereço do site, permita as notificações e volte aqui.' : 'Receba um aviso quando a candidatura mudar de etapa, chegar um teste ou a entrevista for marcada, mesmo com o portal fechado.'}</p></div><div class="bt">${neg ? '' : '<button class="btn" data-rsp="ativar">Ativar avisos</button>'}<button class="btn ghost sm" data-rsp="depois">Agora não</button></div></div>`;
  }
  function ligar(el) {
    $$('[data-rsp]', el).forEach(b => b.onclick = () => { const a = b.dataset.rsp; if (a === 'ativar') ativar(); else if (a === 'desligar') desligar(); else { LS('rs:pushDepois', String(Date.now() + 7 * 864e5)); desenhar(); } });
  }
  function desenhar() { const c = $('#rsp27'); if (c) c.remove(); const l = $('#rsp27-l'); if (l) l.remove(); decorar(); }
  function decorar() {
    const el = $('#view'); if (!el || !P.user) return; estilo();
    const nv = typeof NV65 !== 'undefined' && (typeof EID === 'undefined' || !EID);
    const naMinhas = nv ? NV65.view === 'cand' : P.view === 'minhas', noPerfil = nv ? NV65.view === 'perfil' : P.view === 'perfil';
    if (naMinhas && !$('#rsp27', el)) { const h = cartao(); if (h) { el.insertAdjacentHTML('afterbegin', h); ligar(el); } }
    if (noPerfil && tem && !$('#rsp27-l', el)) {
      const alvo = [...el.querySelectorAll('.panel h2')].find(x => /Conta e privacidade|Cuenta y privacidad/.test(x.textContent));
      const box = alvo ? alvo.closest('.panel') : null;
      if (box) { box.insertAdjacentHTML('beforeend', `<div class="rsp27-l" id="rsp27-l">${ic(SINO)}<span>${ligado() ? 'Avisos no celular: ligados neste aparelho.' : 'Avisos no celular: desligados neste aparelho.'}</span>${ligado() ? '<button class="btn ghost sm" data-rsp="desligar">Desligar avisos</button>' : (Notification.permission === 'denied' ? '' : '<button class="btn ghost sm" data-rsp="ativar">Ativar avisos</button>')}</div>`); ligar(box); }
    }
  }
  /* mantém a inscrição em dia (troca de idioma, de conta ou endereço novo do navegador) */
  async function conferir() {
    if (!tem || !P.user || Notification.permission !== 'granted') return;
    const s = await inscricaoAtual(); if (!s) { if (LS('rs:push')) { LS('rs:push', null); desenhar(); } return; }
    const velho = s.endpoint !== LS('rs:push') || LS('rs:pushUid') !== P.user.uid || Date.now() - +(LS('rs:pushEm') || 0) > 7 * 864e5;
    if (!velho) return;
    try { await chamar('inscrever', { sub: s.toJSON(), idioma: idioma(), eid: (typeof EID !== 'undefined' && EID) || '' }, true); LS('rs:push', s.endpoint); LS('rs:pushUid', P.user.uid); LS('rs:pushEm', String(Date.now())); } catch (e) { }
  }
  window.addEventListener('rs-idioma', () => { if (ligado() && P.user) chamar('idioma', { idioma: idioma() }, true).catch(() => null); });
  let ultUid = null; setInterval(() => { const u = P.user && P.user.uid; if (u && u !== ultUid) { ultUid = u; conferir(); } }, 1500);

  ((o) => (window.RSI18N && RSI18N.add) ? RSI18N.add(o) : (window.RSI18N_FILA = window.RSI18N_FILA || []).push(o))({
    'Avisos no celular': 'Avisos en el celular', 'Avisos no celular ligados': 'Avisos en el celular activados',
    'Você recebe um aviso quando a candidatura mudar de etapa, chegar um teste ou a entrevista for marcada.': 'Recibes un aviso cuando tu postulación cambie de etapa, llegue una prueba o se agende la entrevista.',
    'Receba um aviso quando a candidatura mudar de etapa, chegar um teste ou a entrevista for marcada, mesmo com o portal fechado.': 'Recibe un aviso cuando tu postulación cambie de etapa, llegue una prueba o se agende la entrevista, aunque el portal esté cerrado.',
    'Os avisos estão bloqueados neste navegador. Toque no cadeado ao lado do endereço do site, permita as notificações e volte aqui.': 'Los avisos están bloqueados en este navegador. Toca el candado al lado de la dirección del sitio, permite las notificaciones y vuelve aquí.',
    'No iPhone, toque em Compartilhar e em Adicionar à Tela de Início. Abra o portal pelo ícone novo e ative os avisos por lá.': 'En el iPhone, toca Compartir y Agregar a inicio. Abre el portal desde el ícono nuevo y activa los avisos desde ahí.',
    'Ativar avisos': 'Activar avisos', 'Desligar avisos': 'Desactivar avisos', 'Agora não': 'Ahora no',
    'Avisos no celular: ligados neste aparelho.': 'Avisos en el celular: activados en este dispositivo.', 'Avisos no celular: desligados neste aparelho.': 'Avisos en el celular: desactivados en este dispositivo.',
    'No iPhone, adicione o portal à Tela de Início e abra por lá para ativar os avisos.': 'En el iPhone, agrega el portal a la pantalla de inicio y ábrelo desde ahí para activar los avisos.',
    'Este navegador não aceita avisos. Use o Chrome, o Edge ou o Firefox atualizado.': 'Este navegador no acepta avisos. Usa Chrome, Edge o Firefox actualizado.',
    'Os avisos estão bloqueados neste navegador. Toque no cadeado ao lado do endereço do site e permita as notificações.': 'Los avisos están bloqueados en este navegador. Toca el candado al lado de la dirección del sitio y permite las notificaciones.',
    'Avisos não ativados.': 'Avisos no activados.', 'Avisos ativados. Você recebe um aviso a cada novidade da sua candidatura.': 'Avisos activados. Recibes un aviso con cada novedad de tu postulación.',
    'Os avisos no celular ainda estão sendo ligados. Tente de novo mais tarde.': 'Los avisos en el celular todavía se están activando. Inténtalo de nuevo más tarde.',
    'Entre na sua conta de novo para ativar os avisos.': 'Entra de nuevo a tu cuenta para activar los avisos.', 'Não foi possível ativar os avisos agora. Tente de novo.': 'No se pudieron activar los avisos ahora. Inténtalo de nuevo.',
    'Avisos desligados neste aparelho.': 'Avisos desactivados en este dispositivo.'
  });
  if ($('#view')) decorar();
})();
