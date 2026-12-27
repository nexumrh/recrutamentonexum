/* =====================================================================
   NEXUM Recrutamento · Portal do candidato: boas-vindas antes do primeiro dia
   (27/12/2026, item 7 da lista dela)
   Quando a empresa manda as boas-vindas, a candidatura mostra um cartão com o
   vídeo da empresa, a história, as regras principais e o mini-quiz
   "conheça a empresa". Depois de responder, a pessoa vê o que acertou e a
   resposta certa. Grava só confirmacoes.bv27 (objeto; campo que o candidato já
   podia gravar), com as respostas e quando assistiu ao vídeo.
   Para voltar: tirar a linha <script src="rs-boasvindas-cand-27dez.js"> do rs_candidato.html.
   ===================================================================== */
(function () {
  'use strict';
  if (window.__rsBVc27 || typeof P === 'undefined' || typeof blocoProposta !== 'function' || typeof sub !== 'function') return;
  window.__rsBVc27 = true;
  const E = v => esc(v == null ? '' : v);
  const svg = (d, s = 18) => `<svg viewBox="0 0 24 24" width="${s}" height="${s}" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const IC = {
    estrela: '<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9Z"/>',
    play: '<circle cx="12" cy="12" r="9"/><path d="m10 8 6 4-6 4Z"/>',
    livro: '<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2Z"/><path d="M4 19V5M8 7h7"/>',
    lista: '<path d="M9 6h11M9 12h11M9 18h11"/><path d="m4 6 1 1 2-2M4 12l1 1 2-2M4 18l1 1 2-2"/>',
    quiz: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.5 2.5 0 1 1 3.5 2.3c-.7.3-1 .9-1 1.7M12 17h.01"/>',
    ok: '<path d="m5 12 4 4 10-10"/>',
    x: '<path d="M18 6 6 18M6 6l12 12"/>',
    pessoa: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>'
  };
  const ic = (k, s) => svg(IC[k] || '', s);
  const tr = t => (window.RSI18N && typeof RSI18N.t === 'function') ? RSI18N.t(t) : t;
  const resp = a => { const r = (a.confirmacoes || {}).bv27; return r && typeof r === 'object' ? r : null; };
  const appDe = id => (P.apps || []).find(x => x.id === id);

  function tipoLink(u) {
    u = String(u || '').trim(); if (!/^https:\/\//i.test(u)) return null;
    let m = u.match(/(?:youtube\.com\/(?:watch\?(?:.*&)?v=|shorts\/|embed\/)|youtu\.be\/)([\w-]{6,15})/i); if (m) return { tipo: 'youtube', id: m[1] };
    m = u.match(/vimeo\.com\/(?:video\/)?(\d{5,12})/i); if (m) return { tipo: 'vimeo', id: m[1] };
    m = u.match(/drive\.google\.com\/(?:file\/d\/|open\?id=)([\w-]{10,})/i); if (m) return { tipo: 'drive', id: m[1] };
    if (/\.(mp4|webm|mov|m4v)(\?|$)/i.test(u)) return { tipo: 'mp4', url: u };
    return null;
  }
  function playerHtml(v) {
    const t = v && v.tipo === 'link' ? tipoLink(v.url) : null;
    if (t && t.tipo === 'youtube') return `<iframe src="https://www.youtube-nocookie.com/embed/${E(t.id)}?rel=0&autoplay=1" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen title="Vídeo de boas-vindas"></iframe>`;
    if (t && t.tipo === 'vimeo') return `<iframe src="https://player.vimeo.com/video/${E(t.id)}?autoplay=1" allow="autoplay; fullscreen; picture-in-picture" allowfullscreen title="Vídeo de boas-vindas"></iframe>`;
    if (t && t.tipo === 'drive') return `<iframe src="https://drive.google.com/file/d/${E(t.id)}/preview" allow="autoplay" allowfullscreen title="Vídeo de boas-vindas"></iframe>`;
    if (t && t.tipo === 'mp4') return `<video src="${E(t.url)}" controls autoplay playsinline></video>`;
    if (v && v.tipo === 'arquivo') return `<video controls playsinline data-bvc27-arq="1"></video><p class="hint" data-bvc27-ld>${E(tr('Carregando o vídeo…'))}</p>`;
    return '';
  }
  async function carregarArquivo(v, el) {
    try { const partes = [];
      for (let i = 0; i < v.partes; i++) { const s = await sub(EID, 'midia').doc(`${v.id}_p${i}`).get(); if (!s.exists) throw new Error('falta'); partes.push(s.data().data); }
      const bin = atob(partes.join('')), u8 = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
      const vd = $('video', el); vd.src = URL.createObjectURL(new Blob([u8], { type: v.mime || 'video/mp4' })); const l = $('[data-bvc27-ld]', el); if (l) l.remove(); vd.play().catch(() => { });
    } catch (e) { el.innerHTML = `<p class="hint">${E(tr('O vídeo não está disponível agora. Tente de novo mais tarde.'))}</p>`; }
  }

  function card(a) {
    const b = a.boasVindas; if (!b) return ''; const r = resp(a), q = b.quiz || [];
    return `<section class="bvc27" aria-label="${E(tr('Boas-vindas'))}"><div class="bvc27-hd"><span class="bvc27-i">${ic('estrela', 20)}</span><div><b>${E(tr('Boas-vindas'))}${b.empresa ? ` · <span data-i18n-no>${E(b.empresa)}</span>` : ''}</b><span>${E(tr('Antes do primeiro dia: conheça a empresa em poucos minutos.'))}</span></div></div>
      ${b.msg ? `<p class="bvc27-m" data-i18n-no>${E(b.msg)}</p>` : ''}
      ${b.video ? `<div class="bvc27-v" data-bvc27-v="${E(a.id)}">${r && r.videoEm ? `<button type="button" class="btn sec" data-bvc27-play="${E(a.id)}">${ic('play')} ${E(tr('Ver o vídeo de novo'))}</button><span class="pill ok">${E(tr('Vídeo assistido'))}</span>` : `<button type="button" class="btn" data-bvc27-play="${E(a.id)}">${ic('play')} ${E(tr('Assistir ao vídeo da empresa'))}</button>`}</div>` : ''}
      ${b.historia ? `<details class="bvc27-d"><summary>${ic('livro', 16)} ${E(tr('Nossa história'))}</summary><p data-i18n-no>${E(b.historia)}</p></details>` : ''}
      ${(b.regras || []).length ? `<details class="bvc27-d"><summary>${ic('lista', 16)} ${E(tr('Regras principais'))}</summary><ul data-i18n-no>${b.regras.map(x => `<li>${E(x)}</li>`).join('')}</ul></details>` : ''}
      ${b.gerente ? `<p class="bvc27-g">${ic('pessoa', 16)} <span>${E(tr('Seu gerente'))}${b.loja ? ` · <span data-i18n-no>${E(b.loja)}</span>` : ''}: <b data-i18n-no>${E(b.gerente)}</b></span></p>` : ''}
      ${q.length ? `<div class="bvc27-q">${r && r.em ? `<span class="pill ${r.acertos === r.total ? 'ok' : 'pri'}">${E(tr('Quiz: {} de {} certas').replace('{}', r.acertos).replace('{}', r.total))}</span><button type="button" class="btn ghost" data-bvc27-q="${E(a.id)}">${ic('quiz')} ${E(tr('Ver respostas ou refazer'))}</button>` : `<button type="button" class="btn ${b.video && !(r && r.videoEm) ? 'sec' : ''}" data-bvc27-q="${E(a.id)}">${ic('quiz')} ${E(tr('Fazer o mini-quiz'))} (${q.length})</button>`}</div>` : ''}</section>`;
  }
  { const _bp = blocoProposta; blocoProposta = function (a) {
      let h = _bp.apply(this, arguments);
      try { const c = a && a.boasVindas ? card(a) : ''; if (c) { const i = h.indexOf('<section class="pd27'); if (i === 0) { const f = h.indexOf('</section>') + 10; h = h.slice(0, f) + c + h.slice(f); } else h = c + h; } } catch (e) { console.warn(e); }
      return h; }; }

  async function gravar(a, d) {
    const atual = resp(a) || {}; const novo = { ...atual, ...d };
    await sub(EID, 'apps').doc(a.id).update({ confirmacoes: { ...(a.confirmacoes || {}), bv27: novo } });
  }
  async function assistir(a) {
    const v = a.boasVindas.video;
    const m = modal(tr('Vídeo de boas-vindas'), `<div class="bvc27-pl">${playerHtml(v)}</div>`, { size: 'lg', foot: `<button class="btn" id="bvc27-fv">${E(tr('Fechar'))}</button>`, onMount: mm => { $('#bvc27-fv', mm).onclick = () => { closeModal(); if (typeof render === 'function') render(); }; } });
    if (v.tipo === 'arquivo') carregarArquivo(v, $('.bvc27-pl', m || document));
    if (!(resp(a) || {}).videoEm) gravar(a, { videoEm: agora() }).catch(e => console.warn(e));
  }
  function quiz(a) {
    const b = a.boasVindas, q = b.quiz || [], r = resp(a); let ver = !!(r && r.em);
    const corpo = () => `<p class="hint" style="margin-top:0">${E(tr('Escolha uma opção em cada pergunta. Não vale nota: é só para você chegar sabendo o básico.'))}</p>${q.map((x, i) => { const m = ver && r ? (r.resp || [])[i] : null;
      return `<fieldset class="bvc27-f"><legend data-i18n-no>${i + 1}. ${E(x.p)}</legend>${x.ops.map((o, j) => `<label class="bvc27-o${ver ? (j === x.c ? ' certa' : j === m ? ' errada' : '') : ''}"><input type="radio" name="bvq${i}" value="${j}" ${m === j ? 'checked' : ''} ${ver ? 'disabled' : ''}><span data-i18n-no>${E(o)}</span>${ver && j === x.c ? ic('ok', 16) : ver && j === m ? ic('x', 16) : ''}</label>`).join('')}</fieldset>`; }).join('')}
      ${ver && r ? `<p class="bvc27-res">${E(tr('Você acertou {} de {}.').replace('{}', r.acertos).replace('{}', r.total))} ${r.acertos === r.total ? E(tr('Muito bem!')) : E(tr('As certas estão marcadas em verde.'))}</p>` : ''}`;
    modal(tr('Conheça a empresa'), corpo(), { foot: ver ? `<button class="btn sec" id="bvc27-fq">${E(tr('Fechar'))}</button><button class="btn" id="bvc27-re">${E(tr('Refazer'))}</button>` : `<button class="btn sec" data-close>${E(tr('Depois'))}</button><button class="btn" id="bvc27-ok">${E(tr('Conferir respostas'))}</button>`, onMount: m => {
      const liga = () => { const fq = $('#bvc27-fq', m); if (fq) fq.onclick = () => { closeModal(); if (typeof render === 'function') render(); };
        const ok = $('#bvc27-ok', m); if (ok) ok.onclick = async () => {
          const rs = q.map((x, i) => { const s = $(`input[name=bvq${i}]:checked`, m); return s ? +s.value : null; }); if (rs.some(x => x == null)) return toast(tr('Responda todas as perguntas.'), true);
          ok.disabled = true; const acertos = rs.filter((x, i) => x === q[i].c).length;
          try { await gravar(a, { em: agora(), acertos, total: q.length, resp: rs }); const a2 = appDe(a.id) || a; a2.confirmacoes = { ...(a2.confirmacoes || {}), bv27: { ...(resp(a2) || {}), em: agora(), acertos, total: q.length, resp: rs } };
            closeModal(); setTimeout(() => quiz(a2), 120); } catch (er) { ok.disabled = false; toast(msgErro(er), true); } };
        const re = $('#bvc27-re', m); if (re) re.onclick = () => { ver = false; closeModal(); setTimeout(() => { const a2 = { ...a, confirmacoes: { ...(a.confirmacoes || {}), bv27: { ...(resp(a) || {}), em: null } } }; quiz(a2); }, 120); };
      }; liga(); } });
  }
  document.addEventListener('click', e => {
    const t = e.target.closest && e.target.closest('[data-bvc27-play],[data-bvc27-q]'); if (!t) return;
    const a = appDe(t.dataset.bvc27Play || t.dataset.bvc27Q); if (!a || !a.boasVindas) return;
    if (t.dataset.bvc27Play) assistir(a); else quiz(a);
  });

  const st = document.createElement('style');
  st.textContent = `.bvc27{border:1px solid #CFE0FF;background:linear-gradient(180deg,#F4F8FF,#fff);border-radius:14px;padding:14px 16px;margin:0 0 12px}
.bvc27-hd{display:flex;gap:12px;align-items:center}.bvc27-i{width:40px;height:40px;border-radius:12px;background:#E5EDFF;color:#2F4FC4;display:inline-flex;align-items:center;justify-content:center;flex:none}.bvc27-hd b{display:block;font-size:15.5px}.bvc27-hd>div>span{display:block;font-size:13px;color:#5B6478}
.bvc27-m{margin:10px 0 0;white-space:pre-wrap}.bvc27-v,.bvc27-q{display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin-top:12px}.bvc27-pl{width:100%}.bvc27-pl iframe,.bvc27-pl video{width:100%;aspect-ratio:16/9;border:0;border-radius:12px;background:#0B1020}
.bvc27-d{margin-top:10px;border-top:1px solid #E4E9F2;padding-top:8px}.bvc27-d summary{cursor:pointer;font-weight:600;display:flex;gap:8px;align-items:center}.bvc27-d p{white-space:pre-wrap;margin:8px 0 0}.bvc27-d ul{margin:8px 0 0;padding-left:20px}
.bvc27-g{display:flex;gap:8px;align-items:center;margin:10px 0 0;font-size:14px}
.bvc27-f{border:0;padding:0;margin:0 0 14px}.bvc27-f legend{font-weight:600;margin-bottom:6px}.bvc27-o{display:flex;gap:10px;align-items:center;border:1px solid #E2E6EF;border-radius:10px;padding:10px 12px;margin:0 0 6px;cursor:pointer}.bvc27-o span{flex:1}
.bvc27-o.certa{border-color:#7CCBA6;background:#F0FAF5}.bvc27-o.certa svg{color:#0F7A52}.bvc27-o.errada{border-color:#F0A8A8;background:#FFF5F5}.bvc27-o.errada svg{color:#B3261E}.bvc27-res{font-weight:600;margin:4px 0 0}`;
  document.head.appendChild(st);

  (window.RSI18N_FILA = window.RSI18N_FILA || []).push({
    'Boas-vindas': 'Bienvenida', 'Antes do primeiro dia: conheça a empresa em poucos minutos.': 'Antes del primer día: conoce la empresa en pocos minutos.',
    'Assistir ao vídeo da empresa': 'Ver el video de la empresa', 'Ver o vídeo de novo': 'Ver el video de nuevo', 'Vídeo assistido': 'Video visto',
    'Nossa história': 'Nuestra historia', 'Regras principais': 'Reglas principales', 'Seu gerente': 'Tu gerente', 'Fazer o mini-quiz': 'Hacer el mini-quiz',
    'Ver respostas ou refazer': 'Ver respuestas o rehacer', 'Quiz: {} de {} certas': 'Quiz: {} de {} correctas', 'Conheça a empresa': 'Conoce la empresa',
    'Escolha uma opção em cada pergunta. Não vale nota: é só para você chegar sabendo o básico.': 'Elige una opción en cada pregunta. No cuenta como nota: es solo para que llegues sabiendo lo básico.',
    'Você acertou {} de {}.': 'Acertaste {} de {}.', 'Muito bem!': '¡Muy bien!', 'As certas estão marcadas em verde.': 'Las correctas están marcadas en verde.',
    'Fechar': 'Cerrar', 'Refazer': 'Rehacer', 'Depois': 'Después', 'Conferir respostas': 'Revisar respuestas', 'Responda todas as perguntas.': 'Responde todas las preguntas.',
    'Carregando o vídeo…': 'Cargando el video…', 'Vídeo de boas-vindas': 'Video de bienvenida', 'O vídeo não está disponível agora. Tente de novo mais tarde.': 'El video no está disponible ahora. Inténtalo de nuevo más tarde.'
  });
})();
