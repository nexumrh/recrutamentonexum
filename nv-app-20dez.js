/* =====================================================================
   NEXUM Vagas e portal do candidato em formato de app (20/12/2026)
   Barra inferior no celular e menu no topo no computador: Vagas, Candidaturas,
   Perfil e Ajuda (OLY). Contadores só quando há vagas, alerta por área quando não há,
   erro e sem internet separados, vagas salvas, compartilhar no WhatsApp,
   candidaturas em aba própria com a etapa e o próximo passo, itens do perfil
   clicáveis e prévia do currículo antes de baixar.
   Mantém: regra de uma seleção por vez, LGPD, OLY e todas as funções.
   Para voltar como era: apague a linha <script src="nv-app-20dez.js..."> do rs_candidato.html.
   ===================================================================== */
(function () {
  'use strict';
  if (typeof P === 'undefined' || typeof render !== 'function') return;
  const NV = typeof NV65 !== 'undefined' && !EID;
  const LS = (k, v) => { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } };
  const svg = (d, s = 22) => `<svg viewBox="0 0 24 24" width="${s}" height="${s}" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const IC = {
    vagas: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>',
    cand: '<path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/>',
    perfil: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
    ajuda: '<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .8-1 1.5M12 16.5h.01"/>',
    salvar: '<path d="M6 3h12v18l-6-4-6 4z"/>', zap: '<path d="M3 21l1.6-4.6A8.5 8.5 0 1 1 8 19.6z"/><path d="M9 9c.5 2 2 3.5 4 4l1-1.2 2 .8c-.2 1.3-1.2 2-2.4 1.8C10 13.8 8.6 11.6 8.4 9.8 8.3 8.6 9 7.6 10.2 7.4l.8 2z"/>',
    sino: '<path d="M6 8a6 6 0 1 1 12 0c0 7 3 8 3 8H3s3-1 3-8"/><path d="M10.3 21a1.9 1.9 0 0 0 3.4 0"/>', semnet: '<path d="M2 8.8a15 15 0 0 1 20 0M5 12.6a10 10 0 0 1 14 0M8.5 16.4a5 5 0 0 1 7 0M12 20h.01M3 3l18 18"/>',
    erro: '<circle cx="12" cy="12" r="9"/><path d="M12 7v6M12 16.5h.01"/>', olho: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>', seta: '<path d="M5 12h14M13 6l6 6-6 6"/>', ok: '<path d="m5 12 4 4 10-10"/>', mais: '<path d="M12 5v14M5 12h14"/>'
  };
  const ic = (k, s) => svg(IC[k] || '', s);
  const logado = () => !!(P.user && !P.user.isAnonymous);

  const CSS = `
:root{--nx-navy:#0A1733;--nx-blue:#1A5CFF;--bg:#F4F5F9;--sf:#fff;--ink:#0A1733;--mut:#5C6580;--line:#E1E5EE;--line2:#EEF1F6;--pri:#1A5CFF;--pri-d:#1249D6;--pri-s:#E8EFFF;--nav:#0A1733;--r:16px;--rs:12px}
body{background:var(--bg);font-family:'Figtree',system-ui,-apple-system,'Segoe UI',sans-serif}
h1,h2,h3{font-family:'Figtree',system-ui,sans-serif}
.btn{min-height:44px;border-radius:12px}.btn.sm{min-height:40px;border-radius:10px}.inp{min-height:44px;border-radius:12px}
.panel{border-radius:16px}
.topo{background:var(--nx-navy)}.topo .in{max-width:1120px}
#menu button{min-height:44px;padding:8px 14px;border-radius:10px;display:inline-flex;align-items:center;gap:8px;font-size:15px}
#menu button svg{width:19px;height:19px}
#menu button.on{background:var(--nx-blue)!important;color:#fff!important}
main.cont{max-width:1040px!important}
.nv2-busca{display:flex!important;gap:8px}.nv2-busca label{flex:1;min-width:0}.nv2-busca input{min-width:0;width:100%}.nv2-busca .btn{flex:none}
.nv2-nums{display:flex!important;flex-wrap:wrap;gap:6px 22px}
#nv70-v{display:none!important}
.nv20-reg svg{flex:none;color:var(--nx-blue)}
#nv20-bar{display:none}
@media(max-width:760px){
  #menu .nv20-it{display:none}
  #nv20-bar{display:grid;grid-template-columns:repeat(4,1fr);position:fixed;left:0;right:0;bottom:0;z-index:50;background:#fff;border-top:1px solid var(--line);padding:6px 6px calc(6px + env(safe-area-inset-bottom));box-shadow:0 -8px 24px rgba(10,23,51,.06)}
  #nv20-bar button{border:0;background:none;display:flex;flex-direction:column;align-items:center;gap:3px;min-height:52px;font:600 12px 'Figtree',system-ui,sans-serif;color:#727B95;cursor:pointer;border-radius:12px;position:relative}
  #nv20-bar button.on{color:var(--nx-blue)}#nv20-bar button.on::before{content:"";position:absolute;top:-6px;width:28px;height:3px;border-radius:0 0 3px 3px;background:var(--nx-blue)}
  #nv20-bar .b{position:absolute;top:2px;left:calc(50% + 6px);min-width:17px;height:17px;border-radius:999px;background:#E5484D;color:#fff;font-size:10.5px;display:grid;place-items:center;padding:0 4px}
  body.nv20 .cont{padding-bottom:96px}
  body.nv20 #bt-duv{display:none!important}
}
@media(min-width:761px){body.nv20 #bt-duv{display:none!important}}
.nv2-hero{border-radius:20px!important;background:linear-gradient(135deg,#0A1733 0%,#12307F 55%,#1A5CFF 100%)!important}
.nv2-busca button{min-height:44px}
.nv2-g{gap:14px!important}
.nv2-c{position:relative;border-radius:16px!important;padding:16px!important;box-shadow:0 1px 2px rgba(10,23,51,.04)}
.nv2-c .top{background:none!important;padding:0!important;padding-right:96px!important;min-height:44px}
.nv2-c .emp{color:#5C6580!important}
.nv2-c h3{font-size:17.5px!important;margin:2px 0 0!important}
.nv20-ac{position:absolute;top:12px;right:12px;display:flex;gap:6px;z-index:2}
.nv20-ac button{width:44px;height:44px;border-radius:12px;border:1px solid var(--line);background:#fff;color:#5C6580;display:grid;place-items:center;cursor:pointer}
.nv20-ac button:hover{border-color:var(--nx-blue);color:var(--nx-blue)}
.nv20-ac button.on{background:var(--pri-s);color:var(--nx-blue);border-color:var(--nx-blue)}.nv20-ac button.on svg{fill:currentColor}
.nv20-chips{display:flex;gap:8px;flex-wrap:wrap;margin:0 0 12px}
.nv20-chips button{min-height:40px;border-radius:999px;border:1px solid var(--line);background:#fff;padding:6px 14px;font-weight:600;font-size:14px;color:#47506B;cursor:pointer}
.nv20-chips button.on{background:var(--nx-navy);border-color:var(--nx-navy);color:#fff}
.nv20-est{display:flex;flex-direction:column;align-items:center;text-align:center;gap:8px;padding:28px 20px;background:#fff;border:1px solid var(--line);border-radius:20px;margin:6px 0 16px}
.nv20-est .i{width:56px;height:56px;border-radius:16px;display:grid;place-items:center;background:var(--pri-s);color:var(--nx-blue)}
.nv20-est.erro .i{background:#FDECEF;color:#C23A2B}.nv20-est.off .i{background:#FFF4E0;color:#9A5D00}
.nv20-est h2{margin:4px 0 0;font-size:19px}.nv20-est p{margin:0;color:#5C6580;max-width:46ch}
.nv20-al{display:flex;gap:8px;flex-wrap:wrap;justify-content:center;margin-top:8px;width:100%;max-width:460px}
.nv20-al .inp{flex:1;min-width:190px;width:auto}
.nv20-alb{display:flex;gap:10px;align-items:center;flex-wrap:wrap;padding:12px 14px;border-radius:14px;background:#fff;border:1px solid var(--line);margin:0 0 14px;font-size:14px;color:#47506B}
.nv20-alb svg{color:var(--nx-blue);flex:none}.nv20-alb b{color:var(--ink)}
.nv20-c{background:#fff;border:1px solid var(--line);border-radius:18px;padding:16px;margin-bottom:12px}
.nv20-c .h{display:flex;gap:10px;align-items:flex-start}.nv20-c .h div{flex:1;min-width:0}.nv20-c .h b{font-size:16.5px;display:block}.nv20-c .h span{color:#5C6580;font-size:13.5px}
.nv20-px{display:flex;gap:10px;align-items:flex-start;margin-top:12px;padding:12px;border-radius:14px;background:var(--pri-s);color:#12307F;font-size:14px}
.nv20-px svg{flex:none;margin-top:1px}.nv20-px.ok{background:#E7F6EF;color:#0F6B4A}.nv20-px.mut{background:var(--line2);color:#47506B}
.nv20-c .trilho{margin:12px 0 0}
.nv20-c .row{margin-top:12px}
.nv20-reg{display:flex;gap:10px;align-items:flex-start;padding:12px 14px;border-radius:14px;background:#fff;border:1px solid var(--line);margin-bottom:14px;font-size:14px;color:#47506B}
.nv20-sec{font-size:13px;font-weight:800;color:#727B95;text-transform:uppercase;letter-spacing:.06em;margin:18px 0 8px}
.pf70-it span.nv20-pend{cursor:pointer;opacity:1!important;color:var(--nx-blue)!important;text-decoration:underline;text-underline-offset:3px;font-weight:600;border:0;background:none;padding:6px 0;min-height:32px;display:inline-flex;align-items:center;gap:4px}
.nv20-pv iframe{width:100%;height:70vh;border:1px solid var(--line);border-radius:12px;background:#fff}
`;
  document.head.insertAdjacentHTML('beforeend', `<style id="nv20-css">${CSS}</style>`);
  document.body.classList.add('nv20');
  const mt = document.querySelector('meta[name=theme-color]'); if (mt) mt.content = '#0A1733';

  /* ---------- navegação ---------- */
  const viewAt = () => NV ? (NV65.view === 'perfil' ? 'perfil' : NV65.view === 'cand' ? 'cand' : 'vagas') : (P.view === 'minhas' ? 'cand' : P.view === 'perfil' ? 'perfil' : 'vagas');
  function ir(k) {
    if (k === 'ajuda') { try { olyChat2(); } catch (e) { try { $('#bt-duv').click(); } catch (er) { } } return; }
    if (k !== 'vagas' && !logado()) { return telaAuth(() => ir(k), k === 'perfil' ? 'up' : 'in'); }
    if (NV) { NV65.view = k; nvRender65(); window.scrollTo(0, 0); return; }
    go(k === 'cand' ? 'minhas' : k);
  }
  const ITENS = [['vagas', 'Vagas'], ['cand', 'Candidaturas'], ['perfil', 'Perfil'], ['ajuda', 'Ajuda']];
  function pend() { try { if (NV) return (NV65.apps || []).filter(c => c.a && ((c.a.convite && !c.a.agendamento) || (c.a.testes || []).some(t => !t.respondidoEm))).length; return (P.apps || []).filter(a => (a.convite && !a.agendamento) || (a.testes || []).some(t => !t.respondidoEm && t.prazo >= iso())).length; } catch (e) { return 0; } }
  function navegar() {
    const v = viewAt(), n = pend(), m = $('#menu');
    if (m) { m.innerHTML = ITENS.map(([k, t]) => `<button class="nv20-it ${k === v ? 'on' : ''}" data-n20="${k}">${ic(k, 18)}${t}</button>`).join('') + (P.user ? '<button data-n20="sair">Sair</button>' : '<button data-n20="entrar" class="ent">Entrar</button>');
      $$('[data-n20]', m).forEach(b => b.onclick = () => b.dataset.n20 === 'sair' ? (NV && (NV65.view = 'vagas'), auth.signOut()) : b.dataset.n20 === 'entrar' ? telaAuth(NV ? () => nvMinhas65() : null, 'in') : ir(b.dataset.n20)); }
    let bar = $('#nv20-bar'); if (!bar) { document.body.insertAdjacentHTML('beforeend', '<nav id="nv20-bar" aria-label="Menu principal"></nav>'); bar = $('#nv20-bar'); }
    bar.innerHTML = ITENS.map(([k, t]) => `<button class="${k === v ? 'on' : ''}" data-b20="${k}" ${k === v ? 'aria-current="page"' : ''}>${ic(k, 22)}${t}${k === 'cand' && n ? `<span class="b">${n}</span>` : ''}</button>`).join('');
    $$('[data-b20]', bar).forEach(b => b.onclick = () => ir(b.dataset.b20));
  }

  /* ---------- NEXUM Vagas: vagas ---------- */
  const salvas = () => { try { return new Set(JSON.parse(LS('nv20:salvas') || '[]')); } catch (e) { return new Set(); } };
  const chave = a => { try { const u = new URL(a.getAttribute('href'), location.href); return `${u.searchParams.get('e')}|${u.searchParams.get('v')}`; } catch (e) { return ''; } };
  function vagas20(el) {
    const T = NV65.vagas || [], sv = salvas();
    const nums = $('.nv2-nums', el); if (nums && !T.length) nums.remove();
    const minH = [...el.querySelectorAll(':scope > h2')].find(h => h.textContent.trim() === 'Minhas candidaturas'); if (minH) { const nx = minH.nextElementSibling; if (nx && nx.classList.contains('nv2-min')) nx.remove(); minH.remove(); }
    /* cartões: salvar e compartilhar */
    $$('a.nv2-c', el).forEach(a => { const k = chave(a); if (!k || $('.nv20-ac', a)) return; const tit = ($('h3', a) || {}).textContent || 'Vaga';
      a.insertAdjacentHTML('afterbegin', `<span class="nv20-ac"><button type="button" data-sv20="${esc(k)}" class="${sv.has(k) ? 'on' : ''}" aria-pressed="${sv.has(k)}" aria-label="${sv.has(k) ? 'Tirar dos salvos' : 'Salvar vaga'}: ${esc(tit)}" title="${sv.has(k) ? 'Salva' : 'Salvar vaga'}">${ic('salvar', 19)}</button><button type="button" data-wa20 aria-label="Mandar ${esc(tit)} no WhatsApp" title="Mandar no WhatsApp">${ic('zap', 19)}</button></span>`);
      $('[data-sv20]', a).onclick = e => { e.preventDefault(); e.stopPropagation(); const s = salvas(); s.has(k) ? s.delete(k) : s.add(k); LS('nv20:salvas', JSON.stringify([...s])); toast(s.has(k) ? 'Vaga salva. Veja em Salvas.' : 'Vaga tirada dos salvos.'); nvRender65(); };
      $('[data-wa20]', a).onclick = e => { e.preventDefault(); e.stopPropagation(); const u = new URL(a.getAttribute('href'), location.href); u.searchParams.set('origem', 'WhatsApp'); window.open(`https://wa.me/?text=${encodeURIComponent(`Vaga de ${tit} no NEXUM Vagas: ${u.href}`)}`, '_blank', 'noopener'); };
      if (NV65.so20 === 'salvas' && !sv.has(k)) a.hidden = true; });
    /* chip de salvas */
    const nSv = T.filter(v => sv.has(`${v.eid}|${v.vid}`)).length; let ch = $('.nv2-chips', el);
    if (T.length && (nSv || NV65.so20)) { if (!ch) { const f = $('.nv2-f', el); if (f) { f.insertAdjacentHTML('afterend', '<div class="nv2-chips"><button data-so="" class="on">Todas</button></div>'); ch = $('.nv2-chips', el); $('[data-so]', ch).onclick = () => { NV65.so = ''; NV65.so20 = ''; nvRender65(); }; } }
      if (ch && !$('[data-so20]', ch)) { ch.insertAdjacentHTML('beforeend', `<button data-so20="salvas" class="${NV65.so20 ? 'on' : ''}">Salvas (${nSv})</button>`); if (NV65.so20) $$('[data-so]', ch).forEach(b => b.classList.remove('on')); $('[data-so20]', ch).onclick = () => { NV65.so20 = NV65.so20 ? '' : 'salvas'; nvRender65(); }; $$('[data-so]', ch).forEach(b => b.addEventListener('click', () => { NV65.so20 = ''; })); } }
    if (NV65.so20 === 'salvas' && !nSv) { const g = $('.nv2-g', el); if (g) g.insertAdjacentHTML('beforebegin', '<div class="panel empty"><b>Nenhuma vaga salva</b>Toque no marcador de uma vaga para guardar e ver depois.</div>'); }
    /* alertas */
    const p = P.perfil || {}, ints = p.interesses || [];
    if (logado() && ints.length && T.length) { const h = $('.pf70-cta', el) || $('.nv2-hero', el); if (h && !$('.nv20-alb', el)) { h.insertAdjacentHTML('afterend', `<div class="nv20-alb">${ic('sino', 20)}<div style="flex:1;min-width:200px"><b>Alerta ligado:</b> ${esc(ints.join(', '))}. ${T.filter(v => ints.some(x => normArea(x) === normArea(v.area))).length} vaga(s) dessas áreas abertas agora.</div><button class="btn ghost sm" id="nv20-ale">Mudar alerta</button></div>`); $('#nv20-ale', el).onclick = () => alerta20(); } }
    /* estados: sem vagas, erro e sem internet */
    const vz = [...el.querySelectorAll('.panel.empty')].find(x => /Nenhuma vaga aberta agora|As vagas estão sendo atualizadas/.test(x.textContent));
    if (vz) { const off = !navigator.onLine, er = /atualizadas/.test(vz.textContent) || NV65.erro;
      vz.outerHTML = off ? `<div class="nv20-est off"><span class="i">${ic('semnet', 28)}</span><h2>Sem internet</h2><p>Confira o Wi-Fi ou os dados móveis. As vagas aparecem assim que a conexão voltar.</p><button class="btn" id="nv20-rt">Tentar de novo</button></div>`
        : er ? `<div class="nv20-est erro"><span class="i">${ic('erro', 28)}</span><h2>Não conseguimos carregar as vagas</h2><p>O problema é do nosso lado, não do seu celular. Tente de novo em alguns minutos.</p><button class="btn" id="nv20-rt">Tentar de novo</button></div>`
        : `<div class="nv20-est"><span class="i">${ic('sino', 28)}</span><h2>Nenhuma vaga aberta agora</h2><p>Crie um alerta para a área que você procura. Quando uma vaga dessa área abrir, ela aparece em destaque aqui e as empresas em que você já se candidatou podem te avisar.</p><div class="nv20-al"><select class="inp" id="nv20-ar" aria-label="Área">${AREAS.map(a => `<option ${ints.includes(a) ? 'selected' : ''}>${esc(a)}</option>`).join('')}</select><button class="btn" id="nv20-cr">${ic('sino', 18)} Criar alerta</button></div></div>`;
      const rt = $('#nv20-rt', el); if (rt) rt.onclick = () => { NV65.erro = ''; NV65.vagas = null; nvRender65(); nvCarregar65(); };
      const cr = $('#nv20-cr', el); if (cr) cr.onclick = () => salvarAlerta([$('#nv20-ar', el).value]); }
  }
  async function salvarAlerta(areas) {
    if (!logado()) return telaAuth(() => salvarAlerta(areas), 'up');
    const p = P.perfil || {}, novo = [...new Set([...(p.interesses || []), ...areas])].filter(a => AREAS.includes(a));
    try { await pf70Salvar({ ...p, interesses: novo, alertas: true, atualizadoEm: agora() }); toast(`Alerta criado: ${novo.join(', ')}.`); nvRender65(); } catch (er) { toast(msgErro(er), true); }
  }
  function alerta20() {
    const p = P.perfil || {}, ints = p.interesses || [];
    modal('Alerta de vagas', `<p style="margin-top:0">Escolha as áreas em que você quer trabalhar. As vagas dessas áreas aparecem em destaque para você.</p><div style="display:grid;gap:6px">${AREAS.map(a => `<label class="opc" style="min-height:44px;align-items:center"><input type="checkbox" value="${esc(a)}" ${ints.includes(a) ? 'checked' : ''}><span>${esc(a)}</span></label>`).join('')}</div>`, { size: 'sm', foot: '<button class="btn sec" data-close>Cancelar</button><button class="btn" id="al20-ok">Salvar alerta</button>', onMount: m => $('#al20-ok', m).onclick = async () => { const l = $$('input:checked', m).map(i => i.value); try { await pf70Salvar({ ...p, interesses: l, alertas: l.length > 0, atualizadoEm: agora() }); closeModal(); toast(l.length ? 'Alerta salvo.' : 'Alerta desligado.'); nvRender65(); } catch (er) { toast(msgErro(er), true); } } });
  }

  /* ---------- Candidaturas ---------- */
  const ETX = { inscrito: 'Inscrição recebida', triagem: 'Em análise', teste: 'Teste', entrevista: 'Entrevista', aprovado: 'Aprovado(a)', reprovado: 'Não seguiu desta vez', desistiu: 'Você desistiu' };
  function proximo(a) {
    if (!a) return ['mut', 'Abra a candidatura para ver as novidades.'];
    const et = etapaC(a);
    if (et === 'aprovado') return ['ok', 'Parabéns! Abra a candidatura para ver os próximos passos com a empresa.'];
    if (et === 'reprovado' || et === 'desistiu') return ['mut', 'Esta seleção terminou. Você já pode se candidatar a outra vaga.'];
    if ((a.testes || []).some(t => !t.respondidoEm && (!t.prazo || t.prazo >= iso()))) { const t = a.testes.find(t => !t.respondidoEm); return ['', `Responda o teste ${t.titulo ? `"${t.titulo}"` : ''}${t.prazo ? ` até ${fd(t.prazo)}` : ''}.`]; }
    if (a.convite && !a.agendamento) return ['', 'Escolha o horário da sua entrevista. Você também pode remarcar por lá, se precisar.'];
    if (et === 'entrevista') return ['', 'Confira a data, o local ou o link da entrevista e confirme sua presença.'];
    return ['mut', 'A empresa está analisando seu perfil. Você recebe aviso aqui quando houver novidade.'];
  }
  function cartao(t, emp, a, link, data) {
    const et = a ? etapaC(a) : '', [cl, tx] = proximo(a), hist = a && (a.historico || []).length ? a.historico[a.historico.length - 1] : null;
    return `<article class="nv20-c"><div class="h"><div><b>${esc(t || 'Vaga')}</b><span>${esc(emp || '')}${data ? ` · inscrição em ${fd(data)}` : ''}</span></div>${et ? `<span class="pill ${et === 'aprovado' ? 'ok' : ['reprovado', 'desistiu'].includes(et) ? '' : 'pri'}">${esc(ETX[et] || et)}</span>` : ''}</div>
      ${et ? trilho(et) : ''}<div class="nv20-px ${cl}">${ic(cl === 'ok' ? 'ok' : 'seta', 18)}<div><b style="display:block">Próximo passo</b>${esc(tx)}${hist ? `<div style="opacity:.8;font-size:12.5px;margin-top:4px">Última novidade: ${esc(hist.t)}, em ${fd(hist.em)}</div>` : ''}</div></div>
      ${link ? `<div class="row end"><a class="btn sec sm" href="${esc(link)}">Abrir candidatura ${ic('seta', 16)}</a></div>` : ''}</article>`;
  }
  function vCand20(el) {
    document.title = 'Minhas candidaturas · NEXUM Vagas';
    if (NV65.apps == null) { el.innerHTML = '<div class="panel empty"><b>Carregando suas candidaturas…</b></div>'; if (!NV65.cdC) { NV65.cdC = 1; nvMinhas65().finally(() => { NV65.cdC = 0; }); } return; }
    const l = NV65.apps || [], at = l.filter(c => c.a && !final(etapaC(c.a))), fin = l.filter(c => !at.includes(c));
    el.innerHTML = `<h1 style="margin:4px 0 12px;font-size:26px">Minhas candidaturas</h1>
      <div class="nv20-reg">${ic('ok', 20)}<div>No NEXUM você participa de <b>uma seleção por vez</b>. Se não for aprovado(a) ou desistir, pode se candidatar a outra vaga. ${at.length ? `Agora você está em ${at.length === 1 ? '1 seleção' : `${at.length} seleções`}.` : 'Agora você não está em nenhuma seleção.'}</div></div>
      ${l.length ? `${at.length ? `<p class="nv20-sec">Em andamento</p>${at.map(c => cartao(c.vagaTitulo, c.empresa, c.a, `rs_candidato.html?e=${encodeURIComponent(c.eid)}`, c.em)).join('')}` : ''}${fin.length ? `<p class="nv20-sec">Encerradas</p>${fin.map(c => cartao(c.vagaTitulo, c.empresa, c.a, `rs_candidato.html?e=${encodeURIComponent(c.eid)}`, c.em)).join('')}` : ''}`
        : `<div class="nv20-est"><span class="i">${ic('vagas', 28)}</span><h2>Você ainda não se candidatou</h2><p>Escolha uma vaga e envie seu perfil com um toque. Você acompanha cada etapa por aqui.</p><button class="btn" id="nv20-vv">Ver vagas</button></div>`}`;
    const vv = $('#nv20-vv', el); if (vv) vv.onclick = () => ir('vagas');
  }

  /* ---------- Perfil ---------- */
  function perfil20(el) {
    const s = [...el.querySelectorAll('section.panel')].find(x => ($('h2', x) || {}).textContent === 'Minhas candidaturas'); if (s) s.remove();
    $$('.pf70-it span', el).forEach(sp => { if (sp.classList.contains('ok') || sp.dataset.v20) return; sp.dataset.v20 = 1; sp.classList.add('nv20-pend'); sp.setAttribute('role', 'button'); sp.tabIndex = 0; sp.title = 'Toque para preencher';
      const f = () => /Currículo/.test(sp.textContent) ? (($('#pf70-an', el) || {}).click || (() => editarPerfil()))() : editarPerfil(); sp.onclick = f; sp.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); f(); } }; });
    const it = $('.pf70-it', el); if (it && !$('.nv20-dica', el)) it.insertAdjacentHTML('afterend', '<p class="hint nv20-dica" style="margin:6px 0 0;font-size:13px">Toque no item em azul para preencher o que falta.</p>');
    const box = $('.cv-box', el); if (box && !$('#nv20-pv', box) && typeof montarCurriculoPDF === 'function') { box.insertAdjacentHTML('beforeend', `<button class="btn ghost" id="nv20-pv">${ic('olho', 16)} Ver prévia antes de baixar</button>`); $('#nv20-pv', box).onclick = previa; }
  }
  async function previa() {
    const p = P.perfil || {}; if (!p.nome) return toast('Preencha pelo menos o seu nome no perfil.', true);
    try { const doc = await montarCurriculoPDF(p), u = URL.createObjectURL(doc.output('blob'));
      modal('Prévia do currículo', `<div class="nv20-pv"><iframe src="${u}#toolbar=0" title="Prévia do currículo"></iframe></div><p class="hint" style="margin:8px 0 0">Confira os dados. Para corrigir, feche e toque em Editar perfil.</p>`, { size: 'lg', foot: `<button class="btn sec" data-close>Fechar</button><a class="btn" href="${u}" download="curriculo-${esc(String(p.nome).split(' ')[0].toLowerCase())}.pdf">Baixar PDF</a>` });
    } catch (e) { toast('Não foi possível montar a prévia agora.', true); }
  }

  /* ---------- ligações ---------- */
  if (NV) {
    const _nv = nvRender65;
    nvRender65 = function () {
      if (NV65.view === 'cand' && logado()) { const el = $('#view'); if (el) { try { vCand20(el); } catch (e) { console.warn(e); } } try { navegar(); } catch (e) { } return; }
      if (NV65.view === 'cand') NV65.view = 'vagas';
      const r = _nv.apply(this, arguments);
      try { const el = $('#view'); if (el) { if (NV65.view === 'perfil') perfil20(el); else vagas20(el); } navegar(); } catch (e) { console.warn(e); }
      return r;
    };
    if ($('#view') && NV65.vagas != null) nvRender65();
  } else {
    const _rd = render; render = function () { const r = _rd.apply(this, arguments); try { navegar(); const el = $('#view'); if (el && P.view === 'perfil') perfil20(el); } catch (e) { console.warn(e); } return r; };
    if (typeof menu === 'function') { const _mn = menu; menu = function () { const r = _mn.apply(this, arguments); try { navegar(); } catch (e) { } return r; }; }
    try { if ($('#menu')) navegar(); } catch (e) { }
  }
})();
