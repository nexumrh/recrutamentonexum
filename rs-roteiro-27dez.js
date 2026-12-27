/* =====================================================================
   NEXUM Recrutamento: roteiro de perguntas do entrevistador (27/12/2026)
   - O roteiro da vaga abre AO LADO do candidato: na entrevista presencial
     (tela cheia com o candidato à esquerda e as perguntas à direita) e
     dentro da sala de chamada, na aba Roteiro, sem cobrir o vídeo.
   - Cada pergunta tem campo para anotar a resposta e nota de 1 a 5.
     Média ao vivo, perguntas extras, parecer e recomendação.
   - Salva sozinho na ficha do candidato (priv/{app}.roteiros), que o
     candidato não lê (regras: priv só para a equipe). Aparece em
     Ficha > Entrevistas e na Avaliação da entrevista.
   - Vaga sem roteiro: a OLY monta um pela descrição da vaga (recrutador
     e administrador gravam na vaga; os outros perfis ficam com as
     perguntas só para aquela entrevista).
   Sem regras novas do Firestore.
   Para voltar como era: apague a linha <script src="rs-roteiro-27dez.js..."> do index.html
   (ou abra com ?roteiro=antigo).
   ===================================================================== */
(function () {
  'use strict';
  if (typeof S === 'undefined' || typeof roteiroEntrevista !== 'function' || typeof rotBlocos !== 'function') return;
  if (/[?&]roteiro=antigo\b/.test(location.search)) return;

  const E = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const SV = (d, w = 16) => `<svg viewBox="0 0 24 24" width="${w}" height="${w}" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const IC = {
    x: '<path d="M6 6l12 12M18 6 6 18"/>', pdf: '<path d="M12 3v12M7 10l5 5 5-5"/><path d="M5 21h14"/>', ok: '<path d="M20 6 9 17l-5-5"/>',
    oly: '<path d="M12 3l1.8 4.6L18 9.4l-4.2 1.8L12 16l-1.8-4.8L6 9.4l4.2-1.8z"/><path d="M19 15l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8z"/>',
    rel: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>', pessoa: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
    lista: '<path d="M9 6h11M9 12h11M9 18h11"/><circle cx="4.5" cy="6" r="1"/><circle cx="4.5" cy="12" r="1"/><circle cx="4.5" cy="18" r="1"/>',
    mais: '<path d="M12 5v14M5 12h14"/>', alerta: '<path d="M12 9v4M12 17h.01"/><path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/>',
    estrela: '<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>', ficha: '<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 8h8M8 12h8M8 16h5"/>'
  };
  const NOTA = ['', 'Fraco', 'Abaixo do esperado', 'Adequado', 'Bom', 'Excelente'];
  const REC = [['sim', 'Recomendo'], ['ressalva', 'Com ressalvas'], ['nao', 'Não recomendo']];
  const fN = n => String(n).replace('.', ','), fM = n => n == null ? '—' : (Math.round(n * 10) / 10).toFixed(1).replace('.', ',');

  const css = `
.rt27{font-size:14px;line-height:1.45;color:#101828}
.rt27 *{box-sizing:border-box}
.rt27-top{position:sticky;top:-16px;z-index:3;background:#fff;margin:-16px -16px 12px;padding:12px 16px 10px;border-bottom:1px solid #EAECF0}
.rt27v .rt27-top{top:0;margin:0 0 12px;padding:12px 0 10px}
.rt27-prog{display:flex;align-items:center;gap:12px;flex-wrap:wrap;font-size:13px;color:#475467}
.rt27-prog b{color:#101828;font-size:15px}.rt27-prog .md{display:inline-flex;align-items:center;gap:5px}.rt27-prog .md svg{color:#F79009}
.rt27-prog .st{margin-left:auto;font-size:12px;color:#667085}
.rt27-bar{height:5px;border-radius:9px;background:#EEF2F6;margin-top:8px;overflow:hidden}.rt27-bar i{display:block;height:100%;background:#12B76A;border-radius:9px;transition:width .3s}
.rt27-esc{display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin:0 0 10px}
.rt27-esc select{flex:1;min-width:190px;min-height:36px;border:1px solid #D0D5DD;border-radius:8px;padding:0 10px;background:#fff;color:#101828;font:inherit}
.rt27-b{display:inline-flex;align-items:center;justify-content:center;gap:6px;min-height:36px;padding:0 12px;border-radius:8px;border:1px solid #D0D5DD;background:#fff;color:#344054;font:600 13px/1 inherit;font-family:inherit;cursor:pointer;white-space:nowrap}
.rt27-b:hover{background:#F9FAFB}.rt27-b.pri{background:#1A5CFF;border-color:#1A5CFF;color:#fff}.rt27-b.pri:hover{background:#1449D6}
.rt27-b.oly{border-color:#C7D7FE;background:#EEF3FF;color:#1A47C9}.rt27-b:disabled{opacity:.6;cursor:wait}
.rt27-sem{border:1px dashed #B2CCFF;background:#F5F8FF;border-radius:12px;padding:12px 14px;margin-bottom:12px}
.rt27-sem p{margin:0 0 8px;color:#344054}
.rt27-lei{border:1px solid #FEDF89;background:#FFFAEB;border-radius:10px;margin-bottom:10px;font-size:13px}
.rt27-lei summary{cursor:pointer;padding:8px 12px;font-weight:600;color:#93370D;display:flex;gap:6px;align-items:center;list-style:none}.rt27-lei summary::-webkit-details-marker{display:none}
.rt27-lei p{margin:0;padding:0 12px 10px;color:#7A2E0E}
.rt27-dica{display:flex;gap:6px;align-items:center;font-size:13px;color:#475467;margin:0 0 10px;cursor:pointer}
.rt27-sec{border:1px solid #EAECF0;border-radius:12px;margin-bottom:10px;background:#fff}
.rt27-sec>summary{cursor:pointer;padding:11px 14px;font-weight:600;display:flex;align-items:center;gap:8px;list-style:none}.rt27-sec>summary::-webkit-details-marker{display:none}
.rt27-sec>summary .t{flex:1;min-width:0}.rt27-sec>summary .c{font-size:12px;font-weight:600;color:#475467;background:#F2F4F7;border-radius:999px;padding:2px 8px;white-space:nowrap}
.rt27-sec>summary .c.ok{background:#ECFDF3;color:#067647}
.rt27-sec.vaga{border-color:#B2CCFF}.rt27-sec.vaga>summary{color:#1A47C9}
.rt27-sec .in{padding:0 12px 10px}.rt27-sec .intro{margin:0 2px 10px;font-size:13px;color:#667085}
.rt27-q{border:1px solid #EAECF0;border-left:3px solid #D0D5DD;border-radius:10px;padding:10px 12px;margin-bottom:8px;background:#fff}
.rt27-q.feito{border-left-color:#12B76A}.rt27-q:focus-within{border-color:#84ADFF;border-left-color:#1A5CFF;box-shadow:0 0 0 3px rgba(26,92,255,.08)}
.rt27-q .p{display:flex;gap:8px;font-weight:600;color:#101828}.rt27-q .p .n{flex:0 0 auto;min-width:22px;height:22px;border-radius:6px;background:#F2F4F7;color:#475467;font-size:12px;display:grid;place-items:center}
.rt27-q .o{font-size:12.5px;color:#667085;margin:4px 0 0 30px}
.rt27-noobs .rt27-q .o{display:none}
.rt27-q .f{margin:8px 0 0 30px}
.rt27-q textarea,.rt27-q input[type=text],.rt27-q select,.rt27 .rt27-tx{width:100%;border:1px solid #D0D5DD;border-radius:8px;padding:8px 10px;font:inherit;font-size:14px;color:#101828;background:#fff;resize:vertical}
.rt27-q textarea{min-height:58px}.rt27-q select{width:auto;max-width:100%;min-height:36px}
.rt27-q .ck{display:flex;gap:6px 14px;flex-wrap:wrap}.rt27-q .ck label{display:flex;gap:6px;align-items:center}
.rt27-nt{display:flex;align-items:center;gap:4px;margin:8px 0 0 30px;flex-wrap:wrap}
.rt27-nt .l{font-size:12px;color:#667085;margin-right:4px}
.rt27-nt button{width:32px;height:30px;border-radius:7px;border:1px solid #D0D5DD;background:#fff;color:#344054;font:600 13px/1 inherit;font-family:inherit;cursor:pointer}
.rt27-nt button:hover{border-color:#84ADFF}.rt27-nt button.on{background:#1A5CFF;border-color:#1A5CFF;color:#fff}
.rt27-nt .tx{font-size:12px;color:#475467;margin-left:4px;min-width:60px}
.rt27-ex .f,.rt27-ex .rt27-nt{margin-left:0}.rt27-ex .del{border:0;background:none;color:#B42318;font:600 12px inherit;font-family:inherit;cursor:pointer;margin:6px 0 0;padding:0}
.rt27-fim{border:1px solid #101828;border-radius:12px;padding:12px 14px;margin:12px 0 4px}
.rt27-fim h4{margin:0 0 6px;font-size:14px}.rt27-fim .tx2{min-height:80px}
.rt27-rec{display:flex;gap:6px;flex-wrap:wrap;margin-top:8px}.rt27-rec button{flex:1;min-width:96px;min-height:36px;border:1px solid #D0D5DD;border-radius:8px;background:#fff;font:600 13px inherit;font-family:inherit;color:#344054;cursor:pointer}
.rt27-rec button.on[data-rc=sim]{background:#ECFDF3;border-color:#12B76A;color:#067647}.rt27-rec button.on[data-rc=ressalva]{background:#FFFAEB;border-color:#F79009;color:#93370D}.rt27-rec button.on[data-rc=nao]{background:#FEF3F2;border-color:#F04438;color:#B42318}
.rt27-pe{display:flex;gap:8px;margin-top:12px;flex-wrap:wrap}
.rt27-pv{font-size:12.5px;color:#667085;margin:8px 0 0;display:flex;gap:6px;align-items:center}
/* tela da entrevista presencial: candidato ao lado do roteiro */
.rt27v{position:fixed;inset:0;z-index:62;background:#F2F4F7;display:flex;flex-direction:column;font-family:Inter,ui-sans-serif,system-ui,-apple-system,'Segoe UI',sans-serif}
.rt27v-h{display:flex;align-items:center;gap:12px;padding:10px 18px;background:#0B1E4A;color:#fff;flex:0 0 auto}
.rt27v-h .tt{flex:1;min-width:0}.rt27v-h .tt b{display:block;font-size:16px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.rt27v-h .tt span{display:block;font-size:12.5px;color:#B8C4E0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.rt27v-h .x{width:38px;height:38px;border-radius:9px;border:0;background:rgba(255,255,255,.1);color:#fff;display:grid;place-items:center;cursor:pointer}
.rt27v-h .tm{display:inline-flex;align-items:center;gap:6px;height:32px;padding:0 12px;border-radius:999px;background:rgba(255,255,255,.1);font-size:13px;font-variant-numeric:tabular-nums;white-space:nowrap}
.rt27v-h .tm.passou{background:rgba(245,165,36,.2);color:#FCD34D}
.rt27v-h .rt27-b{border-color:rgba(255,255,255,.25);background:rgba(255,255,255,.06);color:#fff}.rt27v-h .rt27-b:hover{background:rgba(255,255,255,.14)}.rt27v-h .rt27-b.pri{background:#1A5CFF;border-color:#1A5CFF}
.rt27v-tabs{display:none}
.rt27v-c{flex:1;min-height:0;display:grid;grid-template-columns:minmax(280px,360px) minmax(0,1fr);gap:16px;padding:16px 18px;max-width:1360px;width:100%;margin:0 auto}
.rt27v-c>aside,.rt27v-c>main{background:#fff;border:1px solid #EAECF0;border-radius:14px;overflow-y:auto;min-height:0}
.rt27v-c>aside{padding:16px}.rt27v-c>main{padding:0 18px 80px}
.rt27-cd .hd{display:flex;gap:12px;align-items:center;margin-bottom:12px}.rt27-cd .av{width:48px;height:48px;border-radius:50%;display:grid;place-items:center;font-weight:700;color:#fff;background:hsl(var(--h,220) 55% 45%);flex:0 0 auto}
.rt27-cd h2{font-size:17px;margin:0}.rt27-cd .hint{color:#667085;font-size:13px}
.rt27-cd .kv{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:0 0 12px}.rt27-cd .kv div{background:#F9FAFB;border:1px solid #EAECF0;border-radius:10px;padding:8px 10px}.rt27-cd .kv small{display:block;font-size:11.5px;color:#667085}.rt27-cd .kv b{font-size:14.5px}
.rt27-cd h3{font-size:13.5px;margin:14px 0 6px;color:#101828}.rt27-cd p{margin:0 0 6px}
.rt27-cd .tags{display:flex;flex-wrap:wrap;gap:6px}.rt27-cd .tags span{background:#F2F4F7;border-radius:999px;padding:3px 10px;font-size:12.5px}
@media (max-width:860px){
  .rt27v-h{padding:8px 10px;gap:8px}.rt27v-h .esc,.rt27v-h .tm span+span{display:none}
  .rt27v-tabs{display:flex;background:#fff;border-bottom:1px solid #EAECF0}.rt27v-tabs button{flex:1;border:0;background:none;padding:11px 0;font:600 14px inherit;font-family:inherit;color:#475467;border-bottom:2px solid transparent}.rt27v-tabs button.on{color:#1A5CFF;border-bottom-color:#1A5CFF}
  .rt27v-c{display:block;padding:10px;overflow-y:auto}.rt27v-c>aside,.rt27v-c>main{overflow:visible}
  .rt27v[data-tab=rot] .rt27v-c>aside{display:none}.rt27v[data-tab=cand] .rt27v-c>main{display:none}
  .rt27-q .o,.rt27-q .f,.rt27-nt{margin-left:0}
}
/* sala de chamada: o roteiro na aba, sem cobrir o vídeo */
.sl21 .sl-pane .rt27-q textarea{background:#fff;color:#101828}
.sl-gsel~div .rt27-top{position:static;margin:0 0 12px;padding:0 0 10px}
/* ficha e avaliação */
.rt27-res{display:flex;gap:8px;align-items:center;flex-wrap:wrap;border:1px solid #D1E0FF;background:#F5F8FF;border-radius:10px;padding:8px 12px;margin:0 0 10px;font-size:13.5px}
.rt27-res .t{flex:1;min-width:180px}
`;
  document.head.insertAdjacentHTML('beforeend', `<style id="rt27-css">${css}</style>`);

  /* ---------- dados ---------- */
  const LOCALQ = {};
  const quest = id => (id && (questDe(id) || LOCALQ[id])) || null;
  const dadosDe = ent => { const pv = privDe(ent.appId) || {}; return JSON.parse(JSON.stringify(((pv.roteiros || {})[ent.id]) || {})); };
  const roteiroDe = (ent, d) => quest(d.roteiroId) || quest(ent.roteiroId) || quest((vagaDe(ent.vagaId) || {}).roteiroId);
  const vazio = v => v == null || v === '' || (Array.isArray(v) && !v.length);
  function secoes(ent, d) {
    const l = [], rq = roteiroDe(ent, d), pv = privDe(ent.appId) || {};
    if (rq) l.push({ k: 'rq', t: rq.titulo || 'Roteiro da vaga', vaga: true, qs: (rq.perguntas || []).map(q => ({ id: q.id, p: q.texto, o: q.dica || '', tipo: q.tipo || 'longa', ops: q.tipo === 'simnao' ? ['Sim', 'Não'] : (q.opcoes || []), src: 'rq' })) });
    if ((d.oly || []).length) l.push({ k: 'oly', t: 'Perguntas da OLY para esta vaga', vaga: !rq, qs: d.oly.map(q => ({ id: q.id, p: q.p, o: q.o || '', tipo: 'longa', src: 'r' })) });
    const ia = (pv.ia && pv.ia.perguntar) || [];
    if (ia.length) l.push({ k: 'ia', t: 'Perguntas da OLY para este candidato', intro: 'A OLY sugeriu estas perguntas ao analisar o currículo.', qs: ia.slice(0, 8).map((p, i) => ({ id: 'ia' + i, p, o: '', tipo: 'longa', src: 'r' })) });
    rotBlocos(ent).forEach(([id, tit, intro, qs]) => l.push({ k: id, t: tit, intro, pro: true, qs: qs.map(q => ({ id: q.id, p: q.p, o: q.o, tipo: 'longa', src: 'r' })) }));
    return l;
  }
  const resp = (q, d) => q.src === 'rq' ? (d.rq || {})[q.id] : (d.respostas || {})[q.id];
  const notaDe = (q, d) => q.src === 'rq' && q.tipo === 'escala' ? (+((d.rq || {})[q.id]) || 0) : (+((d.nq || {})[q.id]) || 0);
  function conta(ent, d) {
    let tot = 0, feitas = 0; const ns = [];
    const ss = secoes(ent, d), soPro = !ss.some(s => s.vaga);
    ss.forEach(s => s.qs.forEach(q => { const r = resp(q, d), n = notaDe(q, d), usada = !vazio(r) || n; if (!s.pro || soPro || usada) tot++; if (usada) feitas++; if (n) ns.push(n); }));
    (d.extras || []).forEach(x => { if (!x.p) return; tot++; if (x.r || x.n) feitas++; if (x.n) ns.push(+x.n); });
    return { tot, feitas, media: ns.length ? Math.round(ns.reduce((a, b) => a + b, 0) / ns.length * 10) / 10 : null, nNotas: ns.length };
  }
  /* respostas do roteiro da vaga no mesmo formato da avaliação (relatório para o cliente) */
  function respAval(rq, d) {
    const o = {}; (rq.perguntas || []).forEach(q => { const v = (d.rq || {})[q.id], ops = q.tipo === 'simnao' ? ['Sim', 'Não'] : (q.opcoes || []);
      if (vazio(v)) o[q.id] = null; else if (['unica', 'simnao'].includes(q.tipo)) { const i = ops.indexOf(v); o[q.id] = i >= 0 ? i : null; }
      else if (q.tipo === 'varias') o[q.id] = (v || []).map(x => ops.indexOf(x)).filter(i => i >= 0); else if (q.tipo === 'escala') o[q.id] = +v || null; else o[q.id] = String(v); });
    return o;
  }
  async function espelhar(ent, d, temAval) {
    try { const pv = privDe(ent.appId) || {}, av = temAval || (pv.entrevistas || {})[ent.id]; const rq = roteiroDe(ent, d || dadosDe(ent)); if (!av || !rq) return;
      await sub(S.eid, 'priv').doc(ent.appId).update({ [`entrevistas.${ent.id}.resp`]: respAval(rq, d || dadosDe(ent)) }); } catch (e) { console.warn(e); }
  }

  /* ---------- painel do roteiro (usado na tela presencial e na sala) ---------- */
  const ABERTOS = new Set();
  function montar(box, ent, o = {}) {
    const d = dadosDe(ent); ['rq', 'respostas', 'nq', 'notas'].forEach(k => { d[k] = d[k] || {}; }); d.extras = d.extras || []; d.oly = d.oly || [];
    let tm = 0, sujo = false, fechado = false;
    const st = t => { const e = box.querySelector('.rt27-prog .st'); if (e) e.textContent = t; };
    const salvar = async silencio => {
      clearTimeout(tm); if (!sujo) return true; sujo = false;
      const c = conta(ent, d); d.media = c.media; d.feitas = c.feitas; d.total = c.tot; d.por = S.me.nome; d.em = agora();
      secoes(ent, d).filter(s => s.pro).forEach(s => { const ns = s.qs.map(q => notaDe(q, d)).filter(Boolean); d.notas[s.k] = ns.length ? Math.round(ns.reduce((a, b) => a + b, 0) / ns.length) : 0; });
      try { await sub(S.eid, 'priv').doc(ent.appId).set({ roteiros: { [ent.id]: d } }, { merge: true }); await espelhar(ent, d); st('Salvo às ' + fhm(d.em)); if (!silencio) toast('Roteiro salvo na ficha do candidato.'); return true; }
      catch (e) { sujo = true; st('Não salvou. Tente de novo.'); toast('Não foi possível salvar o roteiro: ' + msgErro(e), true); return false; }
    };
    const agenda = () => { sujo = true; st('Salvando…'); clearTimeout(tm); tm = setTimeout(() => salvar(true), 900); prog(); };
    const prog = () => { const c = conta(ent, d), p = box.querySelector('.rt27-prog'); if (!p) return;
      p.querySelector('[data-f]').textContent = c.feitas; p.querySelector('[data-t]').textContent = c.tot; p.querySelector('[data-m]').textContent = fM(c.media);
      const b = box.querySelector('.rt27-bar i'); if (b) b.style.width = (c.tot ? Math.min(100, c.feitas / c.tot * 100) : 0) + '%';
      box.querySelectorAll('.rt27-sec').forEach(sec => { const qs = [...sec.querySelectorAll('.rt27-q')], f = qs.filter(x => x.classList.contains('feito')).length, cc = sec.querySelector('summary .c'); if (cc) { cc.textContent = `${f} de ${qs.length}`; cc.classList.toggle('ok', qs.length > 0 && f === qs.length); } });
      if (o.aoMudar) o.aoMudar(c); };
    const notaH = (id, n, esc) => `<div class="rt27-nt" data-nt="${E(id)}"${esc ? ' data-esc="1"' : ''} role="group" aria-label="Nota da resposta de 1 a 5"><span class="l">${esc ? 'Avaliação' : 'Nota'}</span>${[1, 2, 3, 4, 5].map(k => `<button type="button" data-v="${k}" class="${n === k ? 'on' : ''}" title="${NOTA[k]}" aria-pressed="${n === k}">${k}</button>`).join('')}<span class="tx">${n ? NOTA[n] : ''}</span></div>`;
    const campo = (q, v) => {
      if (q.src === 'rq' && q.tipo === 'escala') return '';
      if (q.src === 'rq' && ['unica', 'simnao'].includes(q.tipo)) return `<div class="f"><select data-rq="${E(q.id)}" aria-label="Resposta"><option value="">Escolha</option>${q.ops.map(x => `<option ${v === x ? 'selected' : ''}>${E(x)}</option>`).join('')}</select></div>`;
      if (q.src === 'rq' && q.tipo === 'varias') return `<div class="f ck">${q.ops.map(x => `<label><input type="checkbox" data-rqv="${E(q.id)}" value="${E(x)}" ${(v || []).includes(x) ? 'checked' : ''}> ${E(x)}</label>`).join('')}</div>`;
      if (q.src === 'rq' && q.tipo === 'curta') return `<div class="f"><input type="text" data-rq="${E(q.id)}" value="${E(v || '')}" placeholder="Resposta" aria-label="Resposta"></div>`;
      return `<div class="f"><textarea rows="2" ${q.src === 'rq' ? 'data-rq' : 'data-rr'}="${E(q.id)}" placeholder="Anote a resposta do candidato" aria-label="Anotação da resposta">${E(v || '')}</textarea></div>`;
    };
    const card = (q, i) => { const v = resp(q, d), n = notaDe(q, d); return `<div class="rt27-q ${!vazio(v) || n ? 'feito' : ''}" data-q="${E(q.id)}"><div class="p"><span class="n">${i + 1}</span><span>${E(q.p)}</span></div>${q.o ? `<div class="o">O que observar: ${E(q.o)}</div>` : ''}${campo(q, v)}${notaH(q.id, n, q.src === 'rq' && q.tipo === 'escala')}</div>`; };
    const extras = () => d.extras.map((x, i) => `<div class="rt27-q rt27-ex ${x.r || x.n ? 'feito' : ''}" data-ex="${i}"><div class="f" style="margin-top:0"><input type="text" data-exp="${i}" value="${E(x.p || '')}" placeholder="Escreva a pergunta" aria-label="Pergunta extra" style="font-weight:600"></div><div class="f"><textarea rows="2" data-exr="${i}" placeholder="Anote a resposta do candidato" aria-label="Resposta">${E(x.r || '')}</textarea></div>${notaH('ex' + i, +x.n || 0)}<button type="button" class="del" data-exd="${i}">Tirar esta pergunta</button></div>`).join('');
    const pintar = () => {
      const ss = secoes(ent, d), rq = roteiroDe(ent, d), v = vagaDe(ent.vagaId) || {}, rots = S.d.quest.filter(q => q.finalidade === 'roteiro').concat(Object.values(LOCALQ).filter(q => !questDe(q.id))), temVaga = ss.some(s => s.vaga);
      const c = conta(ent, d), ia = typeof iaOk === 'function' && iaOk();
      box.innerHTML = `<div class="rt27${d.dica === false ? ' rt27-noobs' : ''}">
        <div class="rt27-top"><div class="rt27-prog"><span><b data-f>${c.feitas}</b> de <b data-t>${c.tot}</b> respondidas</span><span class="md">${SV(IC.estrela, 15)} Nota média <b data-m>${fM(c.media)}</b></span><span class="st">${d.em ? 'Salvo às ' + fhm(d.em) : 'Salva sozinho'}</span></div><div class="rt27-bar"><i style="width:${c.tot ? Math.min(100, c.feitas / c.tot * 100) : 0}%"></i></div></div>
        <div class="rt27-esc"><select data-rot aria-label="Roteiro desta entrevista">${opts([['', rq ? 'Sem roteiro da vaga' : 'Escolha um roteiro'], ...rots.map(q => [q.id, q.titulo])], rq ? rq.id : '')}</select>${ia && temVaga ? `<button type="button" class="rt27-b oly" data-oly>${SV(IC.oly)} Montar outro com a OLY</button>` : ''}</div>
        ${temVaga ? '' : `<div class="rt27-sem"><p><b>${E(v.titulo || ent.vagaTitulo || 'Esta vaga')}</b> ainda não tem roteiro de perguntas. ${ia ? 'A OLY lê a descrição e os requisitos da vaga e monta as perguntas em poucos segundos.' : 'Escolha um roteiro acima.'} Enquanto isso, use as perguntas profissionais abaixo.</p>${ia ? `<button type="button" class="rt27-b oly" data-oly>${SV(IC.oly)} Montar o roteiro desta vaga com a OLY</button>` : ''}</div>`}
        <details class="rt27-lei"><summary>${SV(IC.alerta, 15)} O que não perguntar</summary><p>Gravidez ou planos de ter filhos, estado civil, religião, saúde, orientação sexual, idade, política ou sindicato. Essas perguntas são proibidas por lei (Lei 9.029/95) e podem gerar processo por discriminação.</p></details>
        <label class="rt27-dica"><input type="checkbox" data-dica ${d.dica === false ? '' : 'checked'}> Mostrar o que observar em cada resposta</label>
        ${ss.map(s => `<details class="rt27-sec${s.vaga ? ' vaga' : ''}" ${s.vaga || s.k === 'ia' || (!temVaga && s.k === 'abertura') ? 'open' : ''} data-sec="${E(s.k)}"><summary><span class="t">${E(s.t)}</span><span class="c">0 de ${s.qs.length}</span></summary><div class="in">${s.intro ? `<p class="intro">${s.intro}</p>` : ''}${s.qs.map(card).join('')}</div></details>`).join('')}
        <details class="rt27-sec" data-sec="extras" ${d.extras.length ? 'open' : ''}><summary><span class="t">Perguntas extras</span><span class="c">0 de 0</span></summary><div class="in"><div data-exl>${extras()}</div><button type="button" class="rt27-b" data-exa>${SV(IC.mais)} Acrescentar pergunta</button></div></details>
        <div class="rt27-fim"><h4>Parecer do entrevistador</h4><textarea class="rt27-tx tx2" data-par placeholder="Pontos fortes, pontos de atenção e conclusão" aria-label="Parecer do entrevistador">${E(d.parecer || '')}</textarea>
          <div class="rt27-rec" role="group" aria-label="Recomendação">${REC.map(([k, t]) => `<button type="button" data-rc="${k}" class="${d.rec === k ? 'on' : ''}" aria-pressed="${d.rec === k}">${t}</button>`).join('')}</div></div>
        ${o.pe !== false ? `<div class="rt27-pe"><button type="button" class="rt27-b" data-pdf>${SV(IC.pdf)} Baixar PDF</button></div>` : ''}
        <p class="rt27-pv">${SV(IC.ficha, 14)} Fica na ficha do candidato. Só a equipe de recrutamento vê; o candidato não tem acesso.</p></div>`;
      prog();
    };
    const marca = el => { const q = el.closest('.rt27-q'); if (!q) return; const tem = [...q.querySelectorAll('textarea,input[type=text],select')].some(x => x.value.trim()) || [...q.querySelectorAll('input[type=checkbox]')].some(x => x.checked) || !!q.querySelector('.rt27-nt button.on'); q.classList.toggle('feito', tem); };
    box.addEventListener('input', e => { const t = e.target;
      if (t.dataset.rq != null) d.rq[t.dataset.rq] = t.value; else if (t.dataset.rr != null) d.respostas[t.dataset.rr] = t.value;
      else if (t.dataset.exp != null) d.extras[+t.dataset.exp].p = t.value; else if (t.dataset.exr != null) d.extras[+t.dataset.exr].r = t.value;
      else if (t.dataset.par != null) d.parecer = t.value; else return; marca(t); agenda(); });
    box.addEventListener('change', async e => { const t = e.target;
      if (t.dataset.rqv != null) { d.rq[t.dataset.rqv] = [...box.querySelectorAll(`[data-rqv="${CSS.escape(t.dataset.rqv)}"]:checked`)].map(x => x.value); marca(t); agenda(); }
      else if (t.dataset.rq != null && t.tagName === 'SELECT') { d.rq[t.dataset.rq] = t.value; marca(t); agenda(); }
      else if (t.dataset.dica != null) { d.dica = t.checked; box.querySelector('.rt27').classList.toggle('rt27-noobs', !t.checked); agenda(); }
      else if (t.dataset.rot != null) { d.roteiroId = t.value || ''; sujo = true; await salvar(true); if (t.value && t.value !== ent.roteiroId) { ent.roteiroId = t.value; sub(S.eid, 'entrevistas').doc(ent.id).update({ roteiroId: t.value }).catch(() => { }); } pintar(); } });
    box.addEventListener('click', async e => { const b = e.target.closest('button'); if (!b || !box.contains(b)) return;
      const nt = b.closest('.rt27-nt');
      if (nt && b.dataset.v) { const k = nt.dataset.nt, v = +b.dataset.v, q = nt.closest('.rt27-q'); let atual;
        if (k.startsWith('ex') && q && q.dataset.ex != null) { const x = d.extras[+q.dataset.ex]; x.n = +x.n === v ? 0 : v; atual = x.n; }
        else if (nt.dataset.esc) { d.rq[k] = +d.rq[k] === v ? '' : String(v); atual = +d.rq[k] || 0; }
        else { d.nq[k] = +d.nq[k] === v ? 0 : v; atual = d.nq[k]; }
        nt.querySelectorAll('button[data-v]').forEach(x => { const on = +x.dataset.v === atual; x.classList.toggle('on', on); x.setAttribute('aria-pressed', on); });
        nt.querySelector('.tx').textContent = atual ? NOTA[atual] : ''; marca(b); agenda(); return; }
      if (b.dataset.rc) { d.rec = d.rec === b.dataset.rc ? '' : b.dataset.rc; box.querySelectorAll('[data-rc]').forEach(x => { const on = x.dataset.rc === d.rec; x.classList.toggle('on', on); x.setAttribute('aria-pressed', on); }); agenda(); return; }
      if (b.dataset.exa != null) { d.extras.push({ p: '', r: '', n: 0 }); box.querySelector('[data-exl]').innerHTML = extras(); prog(); const i = box.querySelectorAll('[data-exp]'); if (i.length) i[i.length - 1].focus(); return; }
      if (b.dataset.exd != null) { d.extras.splice(+b.dataset.exd, 1); box.querySelector('[data-exl]').innerHTML = extras(); agenda(); return; }
      if (b.dataset.pdf != null) { await salvar(true); return baixarPDF(`Entrevista - ${ent.candNome} - ${ent.vagaTitulo}`, doc27(ent, d)); }
      if (b.dataset.oly != null) { const ts = [...box.querySelectorAll('[data-oly]')]; ts.forEach(x => { x.disabled = true; x.dataset.t0 = x.innerHTML; x.textContent = 'A OLY está montando…'; });
        try { await gerarOly(ent, d); sujo = true; await salvar(true); pintar(); toast(ehEditor() ? 'Roteiro montado pela OLY e ligado à vaga.' : 'A OLY montou as perguntas desta entrevista.'); }
        catch (er) { ts.forEach(x => { x.disabled = false; x.innerHTML = x.dataset.t0; }); toast(er.message || 'A OLY não respondeu. Tente de novo.', true); } }
    });
    pintar();
    const api = { ent, salvar: () => salvar(true), forcar: () => { sujo = true; return salvar(false); }, dados: () => d, fechar: async () => { if (fechado) return; fechado = true; ABERTOS.delete(api); await salvar(true); }, conta: () => conta(ent, d), box };
    ABERTOS.add(api); return api;
  }

  /* ---------- OLY: roteiro pela vaga ---------- */
  async function gerarOly(ent, d) {
    if (!(typeof iaOk === 'function' && iaOk())) throw new Error('A OLY não está disponível agora.');
    const v = vagaDe(ent.vagaId) || {}, titulo = v.titulo || ent.vagaTitulo || 'Vaga';
    const sis = `Você monta roteiros de entrevista de emprego para empresas no Brasil. ${typeof REGRA_IA17 !== 'undefined' ? REGRA_IA17 : ''} Nunca pergunte sobre filhos, gravidez, religião, saúde, idade, estado civil, orientação sexual, política ou planos pessoais. Faça perguntas abertas e situacionais (como a pessoa agiu ou agiria), ligadas às atividades e aos requisitos da vaga. Para cada pergunta, escreva em "dica" o que o entrevistador deve observar na resposta, em uma frase curta. Responda SOMENTE com JSON {"perguntas":[{"tipo":"longa","texto":"...","dica":"..."}]} com 8 perguntas: 7 do tipo "longa" (experiência, situações do dia a dia da função, resultados) e 1 do tipo "curta" (disponibilidade para começar). Português do Brasil, frases curtas.`;
    const txt = `Cargo: ${titulo}\nÁrea: ${v.area || '-'}\nContrato: ${v.contrato || '-'}\nDescrição: ${String(v.descricao || '-').slice(0, 1500)}\nRequisitos: ${String(v.requisitos || '-').slice(0, 800)}`;
    const j = json17(await groq([{ role: 'system', content: sis }, { role: 'user', content: txt }]));
    const ps = (j.perguntas || []).filter(p => p && p.texto).slice(0, 10).map(p => ({ id: uid(6), tipo: p.tipo === 'curta' ? 'curta' : 'longa', texto: String(p.texto).slice(0, 300), dica: String(p.dica || '').slice(0, 200), obrig: false, opcoes: [], corretas: [] }));
    if (ps.length < 3) throw new Error('A OLY não montou o roteiro. Tente de novo.');
    if (ehEditor()) {
      const q = { titulo: `Roteiro: ${titulo}`.slice(0, 120), finalidade: 'roteiro', instrucoes: 'Roteiro montado pela OLY a partir da vaga. Ajuste como quiser em Questionários.', tempoMin: 0, notaMin: 0, perguntas: ps, criadoEm: agora(), por: S.me.nome };
      if (v.id) q.vagaId = v.id;
      const r = await sub(S.eid, 'quest').add(q); LOCALQ[r.id] = { id: r.id, ...q }; d.roteiroId = r.id; ent.roteiroId = r.id;
      if (v.id) await sub(S.eid, 'vagas').doc(v.id).update({ roteiroId: r.id, atualizadoEm: agora() }).catch(() => { });
      await sub(S.eid, 'entrevistas').doc(ent.id).update({ roteiroId: r.id }).catch(() => { });
      log(`Montou com a OLY o roteiro de entrevista da vaga ${titulo}`);
    } else { d.oly = ps.map((p, i) => ({ id: 'o' + i, p: p.texto, o: p.dica })); }
  }

  /* ---------- PDF ---------- */
  function doc27(ent, d) {
    const x = (S.d.users || []).filter(u => (ent.entrevistadores || []).includes(u.id)).map(u => u.nome).join(', '), c = conta(ent, d), recT = (REC.find(r => r[0] === d.rec) || [, 'Ainda não definido'])[1];
    const rv = (q) => { const r = resp(q, d); if (vazio(r)) return ''; return Array.isArray(r) ? r.join(', ') : q.src === 'rq' && q.tipo === 'escala' ? '' : String(r); };
    const ss = secoes(ent, d).map(s => ({ ...s, qs: s.qs.filter(q => !s.pro || !vazio(resp(q, d)) || notaDe(q, d)) })).filter(s => s.qs.length);
    const linha = (p, r, n) => `<div class="rp-q"><div class="p">${E(p)}${n ? `<span class="nt">Nota ${n} de 5 (${NOTA[n]})</span>` : ''}</div>${r ? `<div class="r">${E(r)}</div>` : n ? '' : '<div class="r v">Sem anotação.</div>'}</div>`;
    return `<style>.rp{font-family:Arial,Helvetica,sans-serif;color:#111827;font-size:11px;line-height:1.4}.rp .tp{display:flex;align-items:center;gap:10px;background:#0B1E4A;color:#fff;padding:11px 14px;border-radius:6px 6px 0 0}.rp .tp b{font-size:15px}.rp .tp .t{flex:1;text-align:right}.rp .tp .t b{display:block;font-size:13px}.rp .tp .t span{font-size:10px;opacity:.85}
      .rp table{width:100%;border-collapse:collapse}.rp td{border:1px solid #9FB3D3;padding:5px 8px;vertical-align:top}.rp td small{display:block;font-size:8.5px;color:#4B5B7A;text-transform:uppercase;letter-spacing:.03em}.rp td b{font-size:11.5px}
      .rp .sec{background:#DCE6F5;border:1px solid #9FB3D3;padding:5px 8px;font-weight:700;font-size:10.5px;color:#0B1E4A;margin-top:12px}.rp .rp-q{border:1px solid #9FB3D3;border-top:0;padding:6px 8px;page-break-inside:avoid}.rp .rp-q .p{font-weight:700;display:flex;gap:10px;justify-content:space-between}.rp .rp-q .nt{font-weight:600;color:#1A47C9;white-space:nowrap}.rp .rp-q .r{margin-top:3px;white-space:pre-wrap;color:#1F2A44}.rp .rp-q .v{color:#8A93AB;font-style:italic}
      .rp .fim{border:1px solid #0B1E4A;border-radius:6px;padding:8px 10px;margin-top:12px;page-break-inside:avoid}.rp .rod{display:flex;justify-content:space-between;margin-top:14px;padding-top:6px;border-top:2px solid #0B1E4A;font-size:9px;color:#4B5B7A}</style>
    <div class="rp"><div class="tp"><b>NEXUM</b><span style="opacity:.75;font-weight:600">Recrutamento e Seleção</span><span class="t"><b>ROTEIRO E REGISTRO DE ENTREVISTA</b><span>Documento interno e confidencial</span></span></div>
    <table><tr><td colspan="2"><small>Candidato</small><b>${E(ent.candNome || '')}</b></td><td colspan="2"><small>Vaga</small><b>${E(ent.vagaTitulo || '')}</b></td></tr>
    <tr><td><small>Data</small><b>${ent.inicio ? new Date(ent.inicio).toLocaleString('pt-BR').slice(0, 17) : ''}</b></td><td><small>Formato</small><b>${{ video: 'Vídeo no sistema', presencial: 'Presencial', telefone: 'Telefone', meet: 'Google Meet' }[ent.tipo] || E(ent.tipo || '')}</b></td><td><small>Entrevistador(es)</small><b>${E(x || (S.me && S.me.nome) || '')}</b></td><td><small>Nota média</small><b>${c.media != null ? fM(c.media) + ' de 5' : 'Sem nota'}</b></td></tr></table>
    ${ss.map(s => `<div class="sec">${E(s.t)}</div>${s.qs.map(q => linha(q.p, rv(q), notaDe(q, d))).join('')}`).join('')}
    ${d.extras.filter(e => e.p).length ? `<div class="sec">Perguntas extras</div>${d.extras.filter(e => e.p).map(e => linha(e.p, e.r || '', +e.n || 0)).join('')}` : ''}
    <div class="fim"><b>Parecer do entrevistador</b><div style="white-space:pre-wrap;margin-top:4px">${E(d.parecer || '') || '<span style="color:#8A93AB">Sem parecer.</span>'}</div><div style="margin-top:6px"><b>Recomendação:</b> ${E(recT)}</div></div>
    <div class="rod"><span>Emitido pelo NEXUM Recrutamento e Seleção em ${new Date().toLocaleString('pt-BR').slice(0, 17)}${d.por ? `, registrado por ${E(d.por)}` : ''}</span><span>Uso exclusivo da equipe de recrutamento</span></div></div>`;
  }

  /* ---------- tela da entrevista: candidato ao lado do roteiro ---------- */
  function cartaoCand(ent) {
    const a = S.d.apps.find(x => x.id === ent.appId) || { perfil: {} }, p = a.perfil || {}, pv = privDe(ent.appId) || {}, ia = pv.ia || null;
    const compat = ia ? (ia.compat != null ? ia.compat : ia.aderencia != null ? ia.aderencia * 10 : null) : null;
    let n = { testes: [] }; try { if (a.id && typeof notas === 'function') n = notas(a) || n; } catch (e) { }
    const nome = p.nome || ent.candNome || '';
    return `<div class="rt27-cd"><div class="hd"><span class="av" style="--h:${typeof hueNome === 'function' ? hueNome(nome) : 220}">${E(typeof iniciaisN === 'function' ? iniciaisN(nome) : nome.slice(0, 1))}</span><div><h2>${E(nome)}</h2><div class="hint">${E(ent.vagaTitulo || '')}${p.cidade ? ` · ${E(p.cidade)}` : ''}</div></div></div>
      <div class="kv"><div><small>Triagem</small><b>${n.tri && n.tri.pct != null ? n.tri.pct + '%' : '—'}</b></div><div><small>Compatível (OLY)</small><b>${compat != null ? Math.round(compat) + '%' : '—'}</b></div><div><small>Testes</small><b>${(n.testes || []).filter(t => t.pct != null).map(t => t.pct + '%').join(', ') || '—'}</b></div><div><small>Pretensão</small><b>${E(p.pretensao || '—')}</b></div></div>
      ${ia && ia.resumo ? `<h3>Resumo da OLY</h3><p>${E(ia.resumo)}</p>` : ''}
      ${p.resumo ? `<h3>Sobre</h3><p style="white-space:pre-wrap">${E(p.resumo)}</p>` : ''}
      ${(p.experiencias || []).length ? `<h3>Experiência</h3>${p.experiencias.map(x => `<p><b>${E(x.cargo)}</b>${x.empresa ? ` · ${E(x.empresa)}` : ''}<br><span class="hint">${E(x.periodo || '')}</span></p>`).join('')}` : ''}
      ${(p.formacao || []).length && Array.isArray(p.formacao) ? `<h3>Formação</h3>${p.formacao.map(x => `<p>${E(x.curso || x.nome || '')}${x.instituicao ? ` · ${E(x.instituicao)}` : ''}</p>`).join('')}` : ''}
      ${(p.habilidades || []).length ? `<h3>Habilidades</h3><div class="tags">${p.habilidades.map(x => `<span>${E(x)}</span>`).join('')}</div>` : ''}
      ${a.id ? `<p style="margin-top:14px"><button type="button" class="rt27-b" data-ficha="${E(a.id)}">${SV(IC.ficha)} Ver a ficha completa</button></p>` : ''}</div>`;
  }
  let VIEW = null;
  async function fecharView() { if (!VIEW) return; const v = VIEW; VIEW = null; clearInterval(v.t); document.removeEventListener('keydown', v.k); await v.api.fechar(); v.el.remove(); if (S.pend && !document.querySelector('#modal-root .ov') && !document.querySelector('.sala')) { S.pend = false; try { render(); } catch (e) { } } }
  function abrirEntrevista(entId) {
    const ent = S.d.ent.find(e => e.id === entId); if (!ent) return toast('Entrevista não encontrada.', true);
    if (VIEW) fecharView();
    const tipo = { video: 'Vídeo', presencial: 'Presencial', telefone: 'Telefone', meet: 'Google Meet' }[ent.tipo] || '';
    const el = document.createElement('div'); el.className = 'rt27v'; el.dataset.tab = 'rot'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', `Entrevista com ${ent.candNome}`);
    el.innerHTML = `<header class="rt27v-h"><button class="x" data-vx aria-label="Fechar e voltar">${SV(IC.x, 20)}</button><div class="tt"><b>Entrevista com ${E(ent.candNome)}</b><span>${E([ent.vagaTitulo, tipo + (ent.local ? `, ${ent.local}` : ''), ent.inicio ? fdt(ent.inicio) : ''].filter(Boolean).join(' · '))}</span></div>
      <span class="tm" aria-live="off">${SV(IC.rel, 15)} <span data-tm>00:00</span>${ent.duracao ? ` <span style="opacity:.7">de ${ent.duracao} min</span>` : ''}</span>
      <button class="rt27-b esc" data-vav>${SV(IC.lista)} Avaliação</button><button class="rt27-b esc" data-vpdf>${SV(IC.pdf)} PDF</button><button class="rt27-b pri" data-vok>${SV(IC.ok)} Concluir</button></header>
      <nav class="rt27v-tabs" role="tablist"><button data-vt="cand" role="tab">Candidato</button><button data-vt="rot" class="on" role="tab">Roteiro</button></nav>
      <div class="rt27v-c"><aside aria-label="Candidato">${cartaoCand(ent)}</aside><main aria-label="Roteiro de perguntas"><div data-rbox></div></main></div>`;
    document.body.appendChild(el);
    const api = montar(el.querySelector('[data-rbox]'), ent, { pe: false });
    const t0 = Date.now(), tmEl = el.querySelector('[data-tm]'), tmChip = el.querySelector('.tm');
    const t = setInterval(() => { const s = Math.floor((Date.now() - t0) / 1000); tmEl.textContent = `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`; if (ent.duracao) tmChip.classList.toggle('passou', s / 60 >= ent.duracao); }, 1000);
    const k = e => { if (e.key === 'Escape' && !document.querySelector('#modal-root .ov')) fecharView(); };
    document.addEventListener('keydown', k);
    VIEW = { el, api, t, k };
    el.addEventListener('click', async e => { const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.vx != null) return fecharView();
      if (b.dataset.vt) { el.dataset.tab = b.dataset.vt; el.querySelectorAll('[data-vt]').forEach(x => x.classList.toggle('on', x === b)); return; }
      if (b.dataset.ficha) { await api.salvar(); return abrirCand(b.dataset.ficha, 'ent'); }
      if (b.dataset.vav != null) { await api.salvar(); return scorecard(ent); }
      if (b.dataset.vpdf != null) { await api.salvar(); return baixarPDF(`Entrevista - ${ent.candNome} - ${ent.vagaTitulo}`, doc27(ent, api.dados())); }
      if (b.dataset.vok != null) { b.disabled = true; const ok = await api.forcar(); if (!ok) { b.disabled = false; return; }
        if (ent.status === 'agendada') await sub(S.eid, 'entrevistas').doc(ent.id).update({ status: 'realizada' }).catch(() => { });
        log(`Concluiu a entrevista de ${ent.candNome} com o roteiro`); await fecharView(); toast('Entrevista concluída. O roteiro ficou na ficha do candidato.'); }
    });
    const f = el.querySelector('.rt27-q textarea, .rt27-q input'); if (f && window.innerWidth > 860) setTimeout(() => f.focus(), 60);
    log(`Abriu o roteiro da entrevista de ${ent.candNome}`);
  }
  roteiroEntrevista = abrirEntrevista; window.abrirEntrevistaRoteiro = abrirEntrevista;

  /* ---------- sala de chamada: o roteiro dentro da aba Roteiro ---------- */
  if (typeof salaHost === 'function') {
    const _sh = salaHost;
    salaHost = function (ent) {
      if (VIEW) fecharView();
      const s = _sh.apply(this, arguments); try {
        const el = (s && s.el) || document.querySelector('.sala'); if (!el || !ent) return s;
        let api = null;
        const pane = () => el.querySelector('[data-pa="perg"]');
        const pendurar = () => { const p = pane(); if (!p || p.querySelector('.rt27')) return;
          const gs = p.querySelector('.sl-gs'), alvo = (gs && S.d.ent.find(x => x.id === gs.value)) || ent, sel = p.querySelector('.sl-gsel');
          if (api) api.fechar(); p.innerHTML = ''; if (sel) p.appendChild(sel); const box = document.createElement('div'); p.appendChild(box); api = montar(box, alvo, { pe: true });
          if (sel) { const g = sel.querySelector('.sl-gs'); if (g) g.addEventListener('change', () => setTimeout(pendurar, 0)); } };
        const tentar = (n = 0) => { if (pane()) { pendurar(); new MutationObserver(() => { if (pane() && !pane().querySelector('.rt27')) pendurar(); }).observe(pane(), { childList: true }); } else if (n < 40) setTimeout(() => tentar(n + 1), 100); };
        tentar();
        const fim = new MutationObserver(() => { if (!document.body.contains(el)) { fim.disconnect(); if (api) api.fechar(); } }); fim.observe(document.body, { childList: true });
      } catch (e) { console.warn(e); }
      return s;
    };
    try { window.salaHost = salaHost; } catch (e) { }
  }

  /* ---------- avaliação: as respostas ficam no roteiro (sem pedir duas vezes) ---------- */
  function resumoH(ent) {
    const d = dadosDe(ent), c = conta(ent, d), tem = c.feitas > 0;
    return `<div class="rt27-res"><span class="t">${tem ? `<b>Roteiro:</b> ${c.feitas} de ${c.tot} perguntas respondidas${c.media != null ? ` · nota média ${fM(c.media)}` : ''}${d.rec ? ` · ${E((REC.find(r => r[0] === d.rec) || [, ''])[1])}` : ''}` : 'As perguntas e as anotações da entrevista ficam no roteiro, ao lado do candidato.'}</span><button type="button" class="btn sec sm" data-rot-ent="${E(ent.id)}">${tem ? 'Abrir o roteiro' : 'Abrir o roteiro de perguntas'}</button></div>`;
  }
  if (typeof formScorecard === 'function') {
    const _fs = formScorecard;
    formScorecard = function (ent, av) { const h = _fs.apply(this, arguments); try { const i = h.indexOf('<h3 style="margin:16px 0 8px">Critérios'); if (i < 0) return h; return resumoH(ent) + h.slice(i); } catch (e) { return h; } };
  }
  if (typeof salvarScorecard === 'function') {
    const _ss = salvarScorecard;
    salvarScorecard = async function (ent, root) {
      for (const a of ABERTOS) if (a.ent.appId === ent.appId) await a.salvar();
      const ok = await _ss.apply(this, arguments);
      if (ok && root && !root.querySelector('fieldset.perg[data-q]')) await espelhar(ent, null, true);
      return ok;
    };
  }
  /* o botão "Abrir o roteiro" dentro de uma janela fecha a janela antes */
  document.addEventListener('click', ev => { const b = ev.target.closest && ev.target.closest('.rt27-res [data-rot-ent]'); if (!b) return; if (document.querySelector('#modal-root .ov') && !document.querySelector('.sala')) closeModal(); }, true);

  /* ---------- ficha do candidato > Entrevistas: resumo do roteiro ---------- */
  if (typeof abrirCand === 'function') {
    const _ac = abrirCand;
    abrirCand = function (id, aba) {
      const r = _ac.apply(this, arguments);
      try { if (aba === 'ent') { const m = document.querySelector('#modal-root .modal'); if (m) m.querySelectorAll('[data-av]').forEach(b => { const ent = S.d.ent.find(e => e.id === b.dataset.av); const row = b.parentElement; if (!ent || !row || row.previousElementSibling && row.previousElementSibling.classList.contains('rt27-res')) return; row.insertAdjacentHTML('beforebegin', resumoH(ent)); }); } } catch (e) { console.warn(e); }
      return r;
    };
  }

  /* ---------- Entrevistas: botão para começar a entrevista com o roteiro ---------- */
  if (typeof vEnt === 'function') {
    const _ve = vEnt;
    vEnt = function (el) {
      const r = _ve.apply(this, arguments);
      try { el.querySelectorAll('[data-rot]').forEach(b => { const e = S.d.ent.find(x => x.id === b.dataset.rot); if (!e) return;
        if (e.tipo !== 'video' && e.status === 'agendada') { b.textContent = 'Começar entrevista'; b.className = 'btn sm'; b.title = 'Abre o roteiro de perguntas ao lado do candidato'; }
        else { b.textContent = 'Roteiro'; b.title = 'Perguntas e anotações da entrevista'; } }); } catch (e) { console.warn(e); }
      return r;
    };
  }

  window.addEventListener('beforeunload', () => { for (const a of ABERTOS) a.salvar(); });
})();
