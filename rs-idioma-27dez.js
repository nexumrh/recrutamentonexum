/* =====================================================================
   Portal do candidato em espanhol (27/12/2026)
   Botão de idioma no topo (Español / Português). A escolha fica guardada no
   aparelho. Também abre em espanhol com ?lang=es no link, ou sozinho quando o
   navegador da pessoa está em espanhol e ela nunca escolheu.

   Como funciona: as telas continuam escritas em português. Quando o idioma é
   espanhol, este arquivo troca cada texto da tela pelo texto do dicionário
   (rs-idioma-es-27dez.js), na hora em que ele aparece. Nada muda no banco:
   respostas, etapas e mensagens continuam gravadas como antes.

   PARA QUEM ACRESCENTA TELA NOVA NO PORTAL DO CANDIDATO
   No fim do seu arquivo (ou num arquivo seu carregado depois deste):
     window.RSI18N && RSI18N.add({
       'Texto exato que aparece na tela': 'Texto en español',
       'Olá, {}! Sua vaga é {}.': '¡Hola, {}! Tu vacante es {}.'   // {} = parte que muda
     });
   Se o seu arquivo carregar ANTES deste, use a fila (funciona nos dois casos):
     (window.RSI18N_FILA = window.RSI18N_FILA || []).push({ 'Texto': 'Texto' });
   - A chave é o texto de um pedaço da tela entre tags (um <b> no meio quebra a
     frase em pedaços: traduza cada pedaço). Espaços repetidos não contam.
   - Também traduz placeholder, title, aria-label e alt.
   - Algo que não deve ser traduzido (nome, texto digitado pela pessoa):
     coloque o atributo data-i18n-no no elemento.
   - Para conferir o que ficou sem tradução: abra a tela com ?lang=es e rode
     RSI18N.faltas() no console (lista os textos da tela que ficaram em português;
     nomes, cidades e o que a empresa escreveu aparecem ali e não precisam de tradução).
   Para voltar como era: apague as duas linhas <script src="rs-idioma..."> do rs_candidato.html.
   ===================================================================== */
(function () {
  'use strict';
  if (window.RSI18N && window.RSI18N.motor) return;
  const CH = 'rs:idioma';
  const I = window.RSI18N = Object.assign(window.RSI18N || {}, { motor: 1, lang: 'pt', dic: new Map(), pads: [], regs: [] });
  const norm = s => String(s).replace(/\s+/g, ' ').trim();
  const escRe = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

  /* ---------- dicionário ---------- */
  I.add = function (obj) {
    for (let [k0, v] of Object.entries(obj || {})) {
      let k = norm(k0); if (!k || v == null) continue;
      if (k.includes('{}')) { k = k.replace(/(\{\})+/g, '{}'); v = String(v).replace(/(\{\})+/g, '{}');
        const partes = k.split('{}');
        const re = new RegExp('^' + partes.map(p => escRe(p).replace(/ /g, '\\s*')).join('(.*?)') + '$', 's');
        const pre = norm(partes[0]).slice(0, 3).toLowerCase();
        I.pads.push({ re, v: String(v), pre, n: partes.length - 1, tam: k.length });
      } else I.dic.set(k, String(v));
    }
    I.pads.sort((a, b) => b.tam - a.tam);
    if (I.lang === 'es') agendar(document.body);
  };
  // regra livre: I.addRegex(/^(\d+) vagas?$/, (m, a) => `${a} vacantes`)
  I.addRegex = function (re, f) { I.regs.push({ re, f }); if (I.lang === 'es') agendar(document.body); };

  const DIAS = [['segunda-feira', 'lunes'], ['terça-feira', 'martes'], ['quarta-feira', 'miércoles'], ['quinta-feira', 'jueves'], ['sexta-feira', 'viernes']];
  const MESES = [['janeiro', 'enero'], ['fevereiro', 'febrero'], ['março', 'marzo'], ['abril', 'abril'], ['maio', 'mayo'], ['junho', 'junio'], ['julho', 'julio'], ['agosto', 'agosto'], ['setembro', 'septiembre'], ['outubro', 'octubre'], ['novembro', 'noviembre'], ['dezembro', 'diciembre']];
  const reDM = new RegExp('(^|[^\\p{L}])(' + [...DIAS, ...MESES].map(x => x[0]).join('|') + ')(?=$|[^\\p{L}])', 'giu');
  const mapaDM = Object.fromEntries([...DIAS, ...MESES]);
  const datas = s => s.replace(reDM, (m, a, w) => { const t = mapaDM[w.toLowerCase()]; return a + (w[0] === w[0].toUpperCase() ? t[0].toUpperCase() + t.slice(1) : t); });

  function trad(core, prof) {
    prof = prof || 0;
    if (I.dic.has(core)) return I.dic.get(core);
    for (const r of I.regs) { const m = core.match(r.re); if (m) return typeof r.f === 'function' ? r.f(...m) : core.replace(r.re, r.f); }
    const low = core.toLowerCase();
    for (const p of I.pads) {
      if (p.pre && !low.startsWith(p.pre)) continue;
      const m = core.match(p.re); if (!m) continue;
      let i = 0; return p.v.replace(/\{\}/g, () => { const g = m[++i] ?? ''; const gn = norm(g); if (!gn || prof > 3 || gn.length >= core.length) return g; const t = trad(gn, prof + 1); return t != null ? g.replace(gn, t) : g; });
    }
    if (core.includes(' · ') && prof < 4) { let mud = false; const ps = core.split(' · ').map(x => { const t = trad(x.trim(), prof + 1); if (t != null) { mud = true; return t; } return x; }); if (mud) return ps.join(' · '); }
    const d = datas(core); return d !== core ? d : null;
  }
  I.t = s => { if (I.lang !== 'es') return s; const c = norm(s); const t = c ? trad(c) : null; return t == null ? s : t; };

  /* ---------- tela ---------- */
  const ORIG = new WeakMap(), FEITO = new WeakMap(), ATR = new WeakMap();
  const ATTRS = ['placeholder', 'title', 'aria-label', 'alt'];
  const PULA = new Set(['SCRIPT', 'STYLE', 'TEXTAREA', 'NOSCRIPT', 'CODE', 'PRE', 'svg']);
  const fora = el => { for (let e = el; e && e.nodeType === 1; e = e.parentNode) { if (PULA.has(e.nodeName) || e.isContentEditable || (e.hasAttribute && e.hasAttribute('data-i18n-no'))) return true; } return false; };
  function textoNo(n) {
    const v = n.nodeValue; if (!v || !/\p{L}/u.test(v)) return;
    if (FEITO.get(n) === v) return;
    const c = norm(v); if (!c) return;
    const t = trad(c);
    if (t == null) return;
    ORIG.set(n, v); const m = /^\s*/.exec(v)[0], f = /\s*$/.exec(v)[0], nv = m + t + f;
    FEITO.set(n, nv); n.nodeValue = nv;
  }
  function atributos(el) {
    for (const a of ATTRS) {
      const v = el.getAttribute(a); if (!v || !/\p{L}/u.test(v)) continue;
      const reg = ATR.get(el) || {}; if (reg[a] && reg[a].es === v) continue;
      const t = trad(norm(v)); if (t == null) continue;
      reg[a] = { pt: v, es: t }; ATR.set(el, reg); el.setAttribute(a, t);
    }
    if (el.nodeName === 'INPUT' && /^(button|submit)$/.test(el.type) && el.value) { const t = trad(norm(el.value)); if (t != null && t !== el.value) { const reg = ATR.get(el) || {}; reg.value = { pt: el.value, es: t }; ATR.set(el, reg); el.value = t; } }
  }
  function varrer(raiz) {
    if (!raiz || I.lang !== 'es') return;
    if (raiz.nodeType === 3) { if (!fora(raiz.parentNode)) textoNo(raiz); return; }
    if (raiz.nodeType !== 1 && raiz.nodeType !== 9 && raiz.nodeType !== 11) return;
    if (raiz.nodeType === 1 && fora(raiz)) return;
    const w = document.createTreeWalker(raiz, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT, { acceptNode: n => n.nodeType === 1 && (PULA.has(n.nodeName) || n.hasAttribute('data-i18n-no') || n.isContentEditable) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT });
    if (raiz.nodeType === 1) atributos(raiz);
    for (let n = w.nextNode(); n; n = w.nextNode()) { if (n.nodeType === 3) textoNo(n); else atributos(n); }
  }
  let fila = new Set(), marcado = false;
  function agendar(n) { if (!n) return; fila.add(n); if (!marcado) { marcado = true; queueMicrotask(processar); } }
  function processar() { marcado = false; const l = [...fila]; fila = new Set(); obs.disconnect(); try { l.forEach(varrer); titulo(); botao(); } finally { ligarObs(); } }
  const obs = new MutationObserver(ms => {
    if (I.lang !== 'es') { botaoDepois(); return; }
    for (const m of ms) {
      if (m.type === 'childList') m.addedNodes.forEach(agendar);
      else if (m.type === 'characterData') agendar(m.target);
      else if (m.type === 'attributes') agendar(m.target);
    }
  });
  function ligarObs() { if (document.body) obs.observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ATTRS }); if (tituloEl()) obs.observe(tituloEl(), { childList: true, characterData: true, subtree: true }); }
  const tituloEl = () => document.querySelector('title');
  let tituloPt = null;
  function titulo() { const t = document.title; if (!t) return; if (I.lang === 'es') { if (t === I._tEs) return; const x = trad(norm(t)); if (x != null) { tituloPt = t; I._tEs = x; document.title = x; } } }

  function restaurar() {
    const w = document.createTreeWalker(document.body, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT);
    for (let n = w.nextNode(); n; n = w.nextNode()) {
      if (n.nodeType === 3) { if (ORIG.has(n) && FEITO.get(n) === n.nodeValue) n.nodeValue = ORIG.get(n); ORIG.delete(n); FEITO.delete(n); }
      else { const reg = ATR.get(n); if (reg) { for (const [a, o] of Object.entries(reg)) { if (a === 'value') { if (n.value === o.es) n.value = o.pt; } else if (n.getAttribute(a) === o.es) n.setAttribute(a, o.pt); } ATR.delete(n); } }
    }
    if (tituloPt && document.title === I._tEs) document.title = tituloPt; I._tEs = null;
  }

  /* ---------- botão de idioma ---------- */
  const GLOBO = '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/></svg>';
  const css = `.rsi27{display:inline-flex;align-items:center;gap:6px;min-height:38px;padding:6px 12px;border-radius:999px;border:1px solid rgba(255,255,255,.35);background:transparent;color:#fff;font:inherit;font-size:13.5px;font-weight:700;cursor:pointer;white-space:nowrap}
.rsi27:hover{background:rgba(255,255,255,.12)}.rsi27:focus-visible{outline:2px solid #fff;outline-offset:2px}
.rsi27.solto{position:fixed;top:10px;right:10px;z-index:45;background:#1C2140;border-color:#1C2140}
.rsi27-c{display:none}@media(max-width:560px){.rsi27{padding:6px 10px;min-height:40px}.rsi27-l{display:none}.rsi27-c{display:inline}}`;
  function botao() {
    if (!document.body) return;
    if (!document.getElementById('rsi27-css')) { const s = document.createElement('style'); s.id = 'rsi27-css'; s.textContent = css; document.head.appendChild(s); }
    const lugar = document.querySelector('header.topo .in') || document.querySelector('.nv2-top .in, .nv2-top, header');
    let b = document.getElementById('rsi27');
    const rot = I.lang === 'es' ? 'Português' : 'Español', aria = I.lang === 'es' ? 'Ver o portal em português' : 'Ver el portal en español';
    if (b && lugar && !lugar.contains(b)) { b.remove(); b = null; }
    if (!b) {
      b = document.createElement('button'); b.type = 'button'; b.id = 'rsi27'; b.className = 'rsi27'; b.setAttribute('data-i18n-no', '');
      b.onclick = () => I.mudar(I.lang === 'es' ? 'pt' : 'es');
      if (lugar) { const m = lugar.querySelector('#menu'); m ? lugar.insertBefore(b, m) : lugar.appendChild(b); } else { b.classList.add('solto'); document.body.appendChild(b); }
    }
    if (b.dataset.l !== I.lang) { b.dataset.l = I.lang; b.innerHTML = GLOBO + `<span class="rsi27-l" lang="${I.lang === 'es' ? 'pt' : 'es'}">${rot}</span><span class="rsi27-c" aria-hidden="true">${I.lang === 'es' ? 'PT' : 'ES'}</span>`; b.setAttribute('aria-label', aria); b.title = aria; }
  }
  let _bd; const botaoDepois = () => { clearTimeout(_bd); _bd = setTimeout(() => { obs.disconnect(); try { botao(); } finally { ligarObs(); } }, 30); };

  I.mudar = function (l, quieto) {
    l = l === 'es' ? 'es' : 'pt'; if (l === I.lang && !quieto) return;
    I.lang = l; try { localStorage.setItem(CH, l); } catch (e) { }
    document.documentElement.lang = l === 'es' ? 'es' : 'pt-BR';
    obs.disconnect();
    try { if (l === 'es') { varrer(document.body); titulo(); } else restaurar(); botao(); } finally { ligarObs(); }
    try { window.dispatchEvent(new CustomEvent('rs-idioma', { detail: { lang: l } })); } catch (e) { }
  };
  I.faltas = () => { const l = new Set(), w = document.createTreeWalker(document.body, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT, { acceptNode: n => n.nodeType === 1 && (PULA.has(n.nodeName) || n.hasAttribute('data-i18n-no')) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT });
    for (let n = w.nextNode(); n; n = w.nextNode()) { if (n.nodeType === 3) { if (/\p{L}{2}/u.test(n.nodeValue) && !FEITO.has(n)) l.add(norm(n.nodeValue)); } else for (const a of ATTRS) { const v = n.getAttribute(a); if (v && /\p{L}{2}/u.test(v) && !(ATR.get(n) || {})[a]) l.add(norm(v)); } }
    const r = [...l].sort(); console.log(r.join('\n')); return r; };

  /* ---------- início ---------- */
  (window.RSI18N_FILA || []).forEach(o => I.add(o)); window.RSI18N_FILA = { push: o => I.add(o) };
  let ini = 'pt';
  try {
    const q = new URLSearchParams(location.search), ql = (q.get('lang') || q.get('idioma') || '').toLowerCase();
    const salvo = localStorage.getItem(CH);
    if (/^es/.test(ql)) ini = 'es'; else if (/^pt/.test(ql)) ini = 'pt';
    else if (salvo) ini = salvo;
    else if ((navigator.languages || [navigator.language || '']).some((x, i) => i === 0 && /^es\b/i.test(x))) ini = 'es';
  } catch (e) { }
  const comecar = () => { I.mudar(ini, true); ligarObs(); };
  if (document.body) comecar(); else document.addEventListener('DOMContentLoaded', comecar);
})();
