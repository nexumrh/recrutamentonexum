/* Suporte do NEXUM Recrutamento e Seleção (OLY), 20/12/2026.
   1) Botão "Sair" no topo do chat, visível também no celular (o topo respeita a barra do iPhone).
   2) Sem botão "Falar com atendente". O atendimento passa para uma pessoa só quando:
      - a OLIVIA não entende ou não sabe responder (a IA marca a resposta com [ATENDENTE], ou falha, ou volta vazia), ou
      - a pessoa escreve "atendente" ou "falar com atendente" 3 vezes no mesmo atendimento.
   Para voltar ao jeito antigo: tirar a linha <script src="rs-suporte-atendente-20dez.js"> do index.html. */
(function () {
  'use strict';
  if (typeof supEnviar !== 'function' || typeof supResponder !== 'function' || typeof SUP === 'undefined') return;
  var VEZES = 3, TAG = /^\s*\[ATENDENTE\]\s*/i;
  var norm = function (t) { return String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase(); };
  // Conta como pedido de atendente uma mensagem curta com "atendente" (ou falar com uma pessoa / humano).
  var pedido = function (t) {
    var n = norm(t).replace(/[^a-z0-9 ]+/g, ' ').trim();
    if (!n || n.split(/\s+/).length > 8) return false;
    return /\batendente\b/.test(n) || /\bfalar com (uma |um )?(pessoa|humano)\b/.test(n) || /\batendimento humano\b/.test(n);
  };
  var pedidos = function (doc) { return (doc.msgs || []).filter(function (m) { return m.de === 'rh' && !m.fb && pedido(m.t); }).length; };
  var _sistema = supSistema;
  supSistema = function () {
    return String(_sistema.apply(this, arguments))
      .replace('Nunca invente recursos: se não souber, diga que não tem certeza e sugira o botão "Falar com atendente". Para pagamento, cobrança, acesso, erro técnico ou pedido de algo que o sistema não faz, sugira "Falar com atendente".',
        'Nunca invente recursos. Não existe botão para falar com atendente: quem chama o atendente é você. Quando não entender a pergunta, não souber responder com segurança, ou o problema só puder ser resolvido por uma pessoa da equipe NEXUM (erro técnico, acesso bloqueado, cobrança, pedido de algo que o sistema não faz), comece a resposta exatamente com [ATENDENTE] e escreva uma frase curta dizendo que vai chamar um atendente. Fora desses casos, responda normalmente e nunca escreva [ATENDENTE].');
  };

  var _acao = supAcao, liberado = false;
  function chamarAtendente(doc, antes) {
    if (!doc || doc.status !== 'bot') return;
    var ps = (antes || []).filter(Boolean);
    doc.msgs = (doc.msgs || []).concat(ps);
    (async function () { for (var i = 0; i < ps.length; i++) { try { await supAdd(doc.protocolo, ps[i]); } catch (e) { self.__eng && __eng(e); } } liberado = true; try { await _acao('atendente'); } finally { liberado = false; } })();
  }
  supAcao = async function (a) {
    if ((a === 'atendente' || a === 'assunto:atendente') && !liberado) return; // o botão não existe mais
    if (a === 'completa' && SUP.doc) {
      var e = SUP.doc, r = '', ok = 0; SUP.dig = true; supRender();
      try {
        var hist = e.msgs.filter(function (m) { return !m.fb && !m.fbq; }).slice(-12).map(function (m) { return { role: m.de === 'rh' ? 'user' : 'assistant', content: m.t }; });
        hist.push({ role: 'user', content: 'Explique de novo, de forma mais completa e detalhada, com o passo a passo no sistema.' });
        r = String(await supIA(hist, supSistema(), true) || '').trim(); ok = 1;
      } catch (x) { ok = 0; }
      SUP.dig = false;
      if (!ok || !r || TAG.test(r)) return chamarAtendente(e, [r.replace(TAG, '').trim() ? supMsg('bot', r.replace(TAG, '').trim()) : null]);
      var m = supMsg('bot', r); m.ia = 1; e.msgs = e.msgs.concat(m); supRender(); supAdd(e.protocolo, m).catch(function (x) { self.__eng && __eng(x); }); return;
    }
    return _acao.apply(this, arguments);
  };

  supEnviar = async function () {
    var inp = $('#sp-t'), t = inp.value.trim(), o = SUP.doc;
    if (!t || !o || ['concluido', 'cancelado'].includes(o.status)) return;
    inp.value = ''; inp.style.height = '';
    var m = supMsg('rh', t); o.msgs = (o.msgs || []).concat(m); supRender();
    try { await supAdd(o.protocolo, m, o.status === 'analise' ? { naoLidoDono: true } : {}); }
    catch (s) { return toast('Mensagem não enviada: ' + msgErro(s), true); }
    if (o.status !== 'bot') return;
    if (pedido(t)) {
      var n = pedidos(o);
      if (n >= VEZES) return chamarAtendente(o);
      var b = supMsg('bot', n === 1
        ? 'Eu posso resolver muita coisa por aqui. Me conte com as suas palavras qual é a dúvida ou o que aconteceu, ou escolha um assunto no menu.'
        : 'Ainda quero tentar te ajudar. Escreva a sua dúvida com um pouco mais de detalhe. Se mesmo assim preferir falar com uma pessoa, escreva "atendente" mais uma vez.');
      o.msgs = o.msgs.concat(b); if (n === 1) SUP.menu = o.protocolo; supRender(); supAdd(o.protocolo, b).catch(function (x) { self.__eng && __eng(x); }); return;
    }
    var r = '', ok = 0; SUP.dig = true; supRender();
    try {
      var hist = o.msgs.filter(function (x) { return !x.fb && !x.fbq; }).slice(-12).map(function (x) { return { role: x.de === 'rh' ? 'user' : 'assistant', content: x.t }; });
      r = String(await supIA(hist, supSistema(), false) || '').trim(); ok = 1; SUP.iaOk = 1;
    } catch (x) { ok = 0; SUP.iaOk = 0; }
    SUP.dig = false;
    if (!ok || !r || TAG.test(r)) {
      var txt = r.replace(TAG, '').trim();
      return chamarAtendente(o, [txt ? supMsg('bot', txt) : null]);
    }
    var i = supMsg('bot', r); i.ia = 1; o.msgs = o.msgs.concat(i); supRender(); supAdd(o.protocolo, i).catch(function (x) { self.__eng && __eng(x); });
  };

  // Tela: tira os botões de atendente, corrige textos antigos e põe o botão Sair no topo.
  var css = document.createElement('style');
  css.textContent = '#sup-p .sp-h{position:relative}#sup-p .sp-h .sp-sair{width:auto;height:34px;font-size:13px;line-height:1;flex:none;display:inline-flex;align-items:center;gap:5px;background:rgba(255,255,255,.16);color:inherit;border:1px solid rgba(255,255,255,.35);border-radius:9px;padding:6px 10px;font:600 13px var(--f,inherit);cursor:pointer;margin-left:4px;white-space:nowrap}#sup-p .sp-h .sp-sair svg{flex:none;width:16px;height:16px}' +
    '@media (max-width:520px){#sup-p .sp-h{padding-top:calc(env(safe-area-inset-top,0px) + 12px)!important}#sup-p .sp-pw{padding-bottom:calc(env(safe-area-inset-bottom,0px) + 6px)}#sup-p #sp-x{display:none}}';
  document.head.appendChild(css);
  function fechar() { var p = $('#sup-p'); SUP.aberto = false; p && p.classList.remove('on'); }
  function botaoSair(p) {
    var h = p && $('.sp-h', p); if (!h) return;
    var env = $('#sp-env'); if (env) env.onclick = function () { supEnviar(); };
    if ($('.sp-sair', h)) return;
    var b = document.createElement('button'); b.type = 'button'; b.className = 'sp-sair'; b.setAttribute('aria-label', 'Sair do suporte');
    b.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="m16 17 5-5-5-5"/><path d="M21 12H9"/></svg>Sair';
    b.onclick = function (ev) { ev.stopPropagation(); fechar(); if (history.state && history.state.sup) try { history.back(); } catch (x) { } };
    h.appendChild(b);
  }
  var _render = supRender;
  supRender = function () {
    var r = _render.apply(this, arguments), p = $('#sup-p'); if (!p) return r;
    botaoSair(p);
    $$('[data-sp="atendente"],[data-sp="assunto:atendente"]', p).forEach(function (x) { x.remove(); });
    $$('.sp-m.bot .bb', p).forEach(function (x) { var a = x.innerHTML, n = a.replace(/Se preferir falar com uma pessoa, toque em (&quot;|")Falar com atendente(&quot;|")\./, 'Se eu não entender a sua dúvida, eu mesma chamo um atendente.').replace(/, ou toque em Falar com atendente para falar com uma pessoa\./, '. Se mesmo assim eu não conseguir ajudar, eu chamo um atendente.').replace('para tirar dúvidas comigo ou falar com um atendente.', 'para tirar dúvidas comigo. Se eu não entender, eu chamo um atendente.'); if (n !== a) x.innerHTML = n; });
    return r;
  };
  // Botão voltar do celular fecha o suporte em vez de sair do sistema.
  window.addEventListener('popstate', function () { var p = $('#sup-p'); if (p && p.classList.contains('on') && innerWidth <= 520) fechar(); });
  document.addEventListener('click', function (e) {
    if (innerWidth > 520 || !e.target.closest || !e.target.closest('#sup-b')) return;
    setTimeout(function () { var p = $('#sup-p'); if (p && p.classList.contains('on')) try { history.pushState({ sup: 1 }, ''); } catch (x) { } }, 0);
  }, true);
})();
