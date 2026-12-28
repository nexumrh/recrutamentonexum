/* =====================================================================
   Portal do candidato: retorno gentil para quem não passou (28/12/2026)
   - Na candidatura que não seguiu, a etapa aparece como "Não seguiu"
     (no lugar de "Reprovado").
   - Logo abaixo da mensagem do RH, as vagas abertas da empresa que podem
     combinar com a pessoa: primeiro as que o recrutador escolheu no convite
     (decisao.convites), e se não houver, as da mesma área ou cidade.
     Nunca a mesma vaga nem uma vaga a que ela já se candidatou (UMA_POR_VEZ).
   Para voltar como era: apague a linha <script src="rs-retorno-gentil-cand-28dez.js..."> do rs_candidato.html.
   ===================================================================== */
(function () {
  'use strict';
  if (window.__rsRGc28 || typeof P === 'undefined' || typeof vMinhas !== 'function' || typeof ETAPA === 'undefined') return;
  window.__rsRGc28 = true;
  const E = v => esc(v == null ? '' : v);
  try { ETAPA.reprovado = 'Não seguiu'; } catch (e) { self.__eng && __eng(e); }
  const norm = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
  const FRACA = new Set(['de', 'da', 'do', 'e', 'a', 'o', 'em', 'para', 'com', 'temporario', 'temporaria', 'vaga', 'loja']);
  const pal = s => norm(s).replace(/\(.*?\)/g, ' ').split(/[^a-z0-9]+/).filter(w => w.length > 2 && !FRACA.has(w));
  const lugar = v => v.lojaCidade || v.local || '';
  const ICV = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="vertical-align:-3px;flex:none"><rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M3 13h18"/></svg>';

  function sugestoes(a) {
    const hoje = iso(), ja = new Set((P.apps || []).map(x => x.vagaId)), abertas = (P.vagas || []).filter(v => v.id !== a.vagaId && !ja.has(v.id) && (!v.prazo || v.prazo >= hoje));
    const conv = ((a.decisao || {}).convites || []).map(id => abertas.find(v => v.id === id)).filter(Boolean);
    if (conv.length) return conv.slice(0, 3);
    const p = P.perfil || a.perfil || {}, cid = norm(p.cidade), base = new Set([...pal(a.vagaTitulo), ...(p.habilidades || []).flatMap(pal), ...(p.experiencias || []).flatMap(x => pal(x && x.cargo))]);
    return abertas.map(v => { let s = 0; const vc = [v.local, v.lojaCidade].map(norm).filter(Boolean); if (cid && vc.some(x => x.includes(cid) || cid.includes(x))) s += 2; if (/remoto/i.test(v.modalidade || '')) s += 1; s += Math.min(2, pal(v.titulo).filter(w => base.has(w)).length); return { v, s }; })
      .filter(x => x.s >= 2).sort((x, y) => y.s - x.s).slice(0, 3).map(x => x.v);
  }
  const link = v => { const u = new URL('rs_candidato.html', location.href); u.search = ''; u.searchParams.set('e', EID); u.searchParams.set('v', v.id); return u.pathname + u.search; };

  { const _vm = vMinhas; vMinhas = function (el) {
    const r = _vm.apply(this, arguments);
    try {
      const l = (P.apps || []).slice().sort((a, b) => (b.atualizadoEm || b.criadoEm || '').localeCompare(a.atualizadoEm || a.criadoEm || ''));
      const comDec = l.filter(a => a.decisao && a.decisao.resultado !== 'aprovado');
      const avisos = Array.from(el.querySelectorAll('.aviso')).filter(d => { const b = d.querySelector('b'); return b && b.textContent.trim() === 'Resultado do processo'; });
      const andamento = (P.apps || []).some(a => !['aprovado', 'reprovado', 'desistiu'].includes(a.desistiu && !['aprovado', 'reprovado'].includes(a.etapa) ? 'desistiu' : a.etapa));
      comDec.forEach((a, i) => {
        const av = avisos[i]; if (!av || a.etapa !== 'reprovado' || av.nextElementSibling && av.nextElementSibling.classList.contains('rg-out')) return;
        const vs = sugestoes(a); if (!vs.length) return;
        av.insertAdjacentHTML('afterend', `<div class="rg-out"><b>Outras vagas abertas que podem combinar com você</b>${vs.map(v => `<a class="rg-vg" href="${E(link(v))}">${ICV}<span style="flex:1"><span class="rg-t" data-i18n-no>${E(v.titulo)}</span>${lugar(v) ? `<span class="hint" data-i18n-no>${E(lugar(v))}</span>` : ''}</span><span class="btn sec sm">Ver vaga</span></a>`).join('')}${andamento ? '<p class="hint" style="margin:6px 0 0">Você pode se candidatar quando terminar a candidatura que está em andamento.</p>' : ''}</div>`);
      });
    } catch (e) { console.warn(e); }
    return r;
  }; }

  const css = document.createElement('style');
  css.textContent = '.rg-out{margin:10px 0 0;border:1px solid var(--line);border-radius:12px;padding:12px 14px}.rg-out>b{display:block;margin-bottom:6px}.rg-vg{display:flex;gap:10px;align-items:center;padding:8px 0;border-top:1px solid var(--line);text-decoration:none;color:inherit}.rg-vg:first-of-type{border-top:0}.rg-t{display:block;font-weight:600}.rg-vg .hint{display:block}';
  document.head.appendChild(css);
  (window.RSI18N_FILA = window.RSI18N_FILA || []).push({ 'Não seguiu': 'No siguió', 'Outras vagas abertas que podem combinar com você': 'Otras vacantes abiertas que pueden encajar contigo', 'Ver vaga': 'Ver vacante', 'Você pode se candidatar quando terminar a candidatura que está em andamento.': 'Puedes postularte cuando termines la postulación que está en curso.' });
  if (window.RSI18N && RSI18N.add) RSI18N.add({ 'Não seguiu': 'No siguió', 'Outras vagas abertas que podem combinar com você': 'Otras vacantes abiertas que pueden encajar contigo', 'Ver vaga': 'Ver vacante', 'Você pode se candidatar quando terminar a candidatura que está em andamento.': 'Puedes postularte cuando termines la postulación que está en curso.' });
})();
