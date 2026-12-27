/* =====================================================================
   Portal do candidato: salvar vaga e mandar a vaga a um amigo (27/12/2026)
   - Cartões da lista de vagas e página da vaga: botão Salvar (marcador) e
     botão Mandar no WhatsApp. Na página da vaga também Copiar link
     (e Compartilhar, nos celulares que têm a folha de compartilhar).
   - Filtro "Salvas" na lista. Vaga salva perto do fim das inscrições mostra
     quantos dias faltam.
   - As vagas salvas ficam neste aparelho (localStorage), na mesma lista que o
     NEXUM Vagas já usa (nv20:salvas, item "empresa|vaga"), sem ir para o banco
     e sem aparecer para o RH.
   - O link mandado leva origem=Indicação de amigo, que já é uma das origens
     do relatório de origem dos candidatos.
   Para voltar como era: apague a linha <script src="rs-vaga-salvar-27dez.js..."> do rs_candidato.html.
   ===================================================================== */
(function () {
  'use strict';
  if (typeof P === 'undefined' || typeof render !== 'function' || typeof EID === 'undefined' || !EID) return;
  const CH = 'nv20:salvas';
  const ler = () => { try { return new Set(JSON.parse(localStorage.getItem(CH) || '[]')); } catch (e) { return new Set(); } };
  const gravar = s => { try { localStorage.setItem(CH, JSON.stringify([...s])); } catch (e) { } };
  const k = v => `${EID}|${v.id}`;
  const salva = v => ler().has(k(v));
  const es = () => !!(window.RSI18N && window.RSI18N.lang === 'es');
  const ic = (d, s) => `<svg viewBox="0 0 24 24" width="${s || 18}" height="${s || 18}" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const I = {
    salvar: '<path d="M6 3h12v18l-6-4-6 4z"/>',
    zap: '<path d="M3 21l1.6-4.6A8.5 8.5 0 1 1 8 19.6z"/><path d="M9 9c.5 2 2 3.5 4 4l1-1.2 2 .8c-.2 1.3-1.2 2-2.4 1.8C10 13.8 8.6 11.6 8.4 9.8 8.3 8.6 9 7.6 10.2 7.4l.8 2z"/>',
    link: '<path d="M10 13a5 5 0 0 0 7.1 0l3-3a5 5 0 0 0-7.1-7.1l-1.1 1.1"/><path d="M14 11a5 5 0 0 0-7.1 0l-3 3a5 5 0 0 0 7.1 7.1l1.1-1.1"/>',
    share: '<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.6 13.5 6.8 4M15.4 6.5l-6.8 4"/>'
  };
  const css = `
.rsv27-ac{display:flex;gap:6px;flex-wrap:wrap;margin-top:12px;padding-right:22px}
.rsv27-b{display:inline-flex;align-items:center;gap:6px;min-height:40px;padding:6px 12px;border:1px solid var(--line);border-radius:10px;background:var(--card,#fff);color:var(--ink2,#4A5170);font:inherit;font-size:13.5px;font-weight:700;cursor:pointer}
.rsv27-b:hover{border-color:var(--pri);color:var(--pri)}
.rsv27-b.on{background:var(--pri-s);border-color:var(--pri);color:var(--pri-d,var(--pri))}.rsv27-b.on svg{fill:currentColor}
.rsv27-b.zap:hover{border-color:#128C4A;color:#128C4A}
.rsv27-fim{display:inline-block;margin-top:8px;font-size:13px;font-weight:700;color:var(--warn,#B76E00)}
.rsv27-f{display:flex;gap:6px;flex-wrap:wrap;margin:18px 0 0}
.rsv27-f button{border:1px solid var(--line);background:var(--card,#fff);color:var(--ink2,#4A5170);border-radius:999px;padding:7px 14px;min-height:38px;font:inherit;font-size:14px;font-weight:700;cursor:pointer}
.rsv27-f button.on{background:var(--ink,#1C2140);border-color:var(--ink,#1C2140);color:#fff}
.rsv27-vg{display:flex;gap:8px;flex-wrap:wrap;margin-top:14px}
`;
  if (!document.getElementById('rsv27-css')) { const st = document.createElement('style'); st.id = 'rsv27-css'; st.textContent = css; document.head.appendChild(st); }

  function link(v) {
    const u = new URL(location.pathname, location.origin);
    u.searchParams.set('e', EID); u.searchParams.set('v', v.id); u.searchParams.set('origem', 'Indicação de amigo'); if (es()) u.searchParams.set('lang', 'es');
    return u.href;
  }
  function texto(v) {
    const emp = (P.emp && P.emp.nome) || '', sal = v.salario ? ` (${v.salario})` : '';
    return es() ? `Mira esta vacante: ${v.titulo}${emp ? ' en ' + emp : ''}${sal}. Para verla y postularte: ${link(v)}`
      : `Olha esta vaga: ${v.titulo}${emp ? ' na ' + emp : ''}${sal}. Para ver e se candidatar: ${link(v)}`;
  }
  function alternar(v) {
    const s = ler(), kk = k(v); const ficou = !s.has(kk); ficou ? s.add(kk) : s.delete(kk); gravar(s);
    toast(ficou ? 'Vaga salva. Veja em Salvas, na lista de vagas.' : 'Vaga tirada dos salvos.');
    if (!ficou && P.rsv27 === 'salvas' && !P.vagas.some(x => salva(x))) P.rsv27 = '';
    render();
  }
  function whats(v) { window.open(`https://wa.me/?text=${encodeURIComponent(texto(v))}`, '_blank', 'noopener'); }
  async function copiar(v) {
    const t = link(v);
    try { await navigator.clipboard.writeText(t); toast('Link da vaga copiado.'); }
    catch (e) { const i = document.createElement('textarea'); i.value = t; document.body.appendChild(i); i.select(); try { document.execCommand('copy'); toast('Link da vaga copiado.'); } catch (er) { toast('Não foi possível copiar. Use o botão do WhatsApp.', true); } i.remove(); }
  }
  async function partilhar(v) { try { await navigator.share({ title: v.titulo, text: texto(v).replace(link(v), '').trim(), url: link(v) }); } catch (e) { } }
  const diasFim = v => { if (!v.prazo) return null; const d = diffD(new Date(), pd(v.prazo)); return d >= 0 && d <= 5 ? d : null; };
  const fimTxt = d => d === 0 ? 'As inscrições terminam hoje' : d === 1 ? 'As inscrições terminam amanhã' : `As inscrições terminam em ${d} dias`;

  function botoes(v, grande) {
    const on = salva(v), t = esc(v.titulo || 'Vaga');
    return `<button type="button" class="rsv27-b${on ? ' on' : ''}" data-rsv-s="${esc(v.id)}" aria-pressed="${on}" aria-label="${on ? 'Tirar dos salvos' : 'Salvar vaga'}: ${t}">${ic(I.salvar)}<span class="rsv27-t">${on ? 'Salva' : grande ? 'Salvar vaga' : 'Salvar'}</span></button>`
      + `<button type="button" class="rsv27-b zap" data-rsv-w="${esc(v.id)}" aria-label="Mandar ${t} no WhatsApp">${ic(I.zap)}<span class="rsv27-t">${grande ? 'Mandar no WhatsApp' : 'WhatsApp'}</span></button>`
      + (grande ? `<button type="button" class="rsv27-b" data-rsv-c="${esc(v.id)}" aria-label="Copiar o link de ${t}">${ic(I.link)}<span class="rsv27-t">Copiar link</span></button>`
        + (navigator.share ? `<button type="button" class="rsv27-b" data-rsv-p="${esc(v.id)}" aria-label="Compartilhar ${t}">${ic(I.share)}<span class="rsv27-t">Compartilhar</span></button>` : '') : '');
  }
  function ligar(el) {
    const vg = id => P.vagas.find(x => x.id === id);
    const pare = (b, f) => { b.onclick = e => { e.preventDefault(); e.stopPropagation(); const v = vg(b.dataset[Object.keys(b.dataset)[0]]); if (v) f(v); }; b.onkeydown = e => e.stopPropagation(); };
    $$('[data-rsv-s]', el).forEach(b => pare(b, alternar)); $$('[data-rsv-w]', el).forEach(b => pare(b, whats));
    $$('[data-rsv-c]', el).forEach(b => pare(b, copiar)); $$('[data-rsv-p]', el).forEach(b => pare(b, partilhar));
  }

  function lista(el) {
    const cards = $$('article.vg[data-vg]', el); if (!cards.length) return;
    const sv = ler(), abertas = cards.map(a => P.vagas.find(v => v.id === a.dataset.vg)).filter(Boolean), nS = abertas.filter(v => sv.has(k(v))).length;
    if (!nS && P.rsv27) P.rsv27 = '';
    cards.forEach(a => {
      const v = P.vagas.find(x => x.id === a.dataset.vg); if (!v || $('.rsv27-ac', a)) return;
      if (P.rsv27 === 'salvas' && !sv.has(k(v))) { a.hidden = true; return; }
      const d = sv.has(k(v)) ? diasFim(v) : null;
      a.insertAdjacentHTML('beforeend', `${d != null ? `<span class="rsv27-fim">${fimTxt(d)}</span>` : ''}<div class="rsv27-ac">${botoes(v, false)}</div>`);
    });
    const h = [...el.querySelectorAll('h2.sec-t')].find(x => /Vagas abertas|Vacantes abiertas/.test(x.textContent));
    if (h && nS && !$('.rsv27-f', el)) {
      h.insertAdjacentHTML('beforebegin', `<div class="rsv27-f" role="group" aria-label="Filtrar vagas"><button type="button" data-rsv-f="" class="${P.rsv27 ? '' : 'on'}" aria-pressed="${!P.rsv27}">Todas (${abertas.length})</button><button type="button" data-rsv-f="salvas" class="${P.rsv27 ? 'on' : ''}" aria-pressed="${!!P.rsv27}">Salvas (${nS})</button></div>`);
      $$('[data-rsv-f]', el).forEach(b => b.onclick = () => { P.rsv27 = b.dataset.rsvF; render(); });
    }
    if (P.rsv27 === 'salvas' && h) h.textContent = 'Vagas salvas';
    ligar(el);
  }
  function pagina(el) {
    const v = P.vagas.find(x => x.id === P.vaga), cab = $('.vaga-h', el); if (!v || !cab || $('.rsv27-vg', cab)) return;
    const d = salva(v) ? diasFim(v) : null;
    cab.insertAdjacentHTML('beforeend', `${d != null ? `<span class="rsv27-fim">${fimTxt(d)}</span>` : ''}<div class="rsv27-vg" aria-label="Salvar e compartilhar">${botoes(v, true)}</div>`);
    ligar(cab);
  }
  function decorar() { const el = $('#view'); if (!el) return; try { if (P.view === 'vagas') lista(el); else if (P.view === 'vaga') pagina(el); } catch (e) { self.__eng && __eng(e); } }
  const _r = render; render = function () { const r = _r.apply(this, arguments); decorar(); return r; };
  window.RSV27 = { ler, link, texto };
  if ($('#view')) decorar();
})();
