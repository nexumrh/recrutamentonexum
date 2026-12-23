/* =====================================================================
   NEXUM Recrutamento: sala de entrevista melhorada (23/12/2026)
   Por cima da sala de 21/12 (rs-sala-21dez.js), sem mexer na conexão:
   - Marca da empresa e "Entrevista segura" no topo.
   - Tempo previsto da entrevista com barra de progresso; o relógio fica
     amarelo quando passa do previsto e vermelho 10 minutos depois.
   - Dicas antes de entrar: fone de ouvido, lugar silencioso, luz de frente.
   Para voltar como era: apague a linha <script src="rs-sala-plus-23dez.js..."> do index.html e do rs_candidato.html.
   ===================================================================== */
(function () {
  'use strict';
  const SV = (d, w = 16) => `<svg viewBox="0 0 24 24" width="${w}" height="${w}" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const IC = {
    escudo: '<path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6z"/><path d="m9 12 2 2 4-4"/>',
    fone: '<path d="M3 18v-6a9 9 0 0 1 18 0v6"/><path d="M21 19a2 2 0 0 1-2 2h-1v-6h3zM3 19a2 2 0 0 0 2 2h1v-6H3z"/>',
    silencio: '<path d="M11 5 6 9H2v6h4l5 4z"/><path d="m22 9-6 6M16 9l6 6"/>', luz: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>'
  };
  const E = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const css = `
.sl21 .sp23-marca{display:flex;align-items:center;gap:10px;padding-right:14px;margin-right:2px;border-right:1px solid rgba(255,255,255,.12)}
.sl21 .sp23-marca .lg{width:34px;height:34px;border-radius:9px;background:#1A5CFF;color:#fff;display:grid;place-items:center;font-weight:800;font-size:13px;letter-spacing:.3px;overflow:hidden}
.sl21 .sp23-marca .lg img{width:100%;height:100%;object-fit:cover}
.sl21 .sp23-seg{display:inline-flex;align-items:center;gap:6px;height:30px;padding:0 12px;border-radius:999px;background:rgba(34,197,94,.12);color:#86EFAC;font-size:12.5px;font-weight:600;white-space:nowrap}
.sl21 .sp23-bar{position:absolute;left:0;right:0;top:64px;height:3px;background:rgba(255,255,255,.06);z-index:4;display:none}
.sl21:not(.sl-lobbyon) .sp23-bar{display:block}
.sl21 .sp23-bar i{display:block;height:100%;width:0;background:#4C82FF;transition:width 1s linear,background .3s}
.sl21.sp23-passou .sp23-bar i{background:#F5A524}.sl21.sp23-muito .sp23-bar i{background:#EF4444}
.sl21.sp23-passou .sl-chip.tm{background:rgba(245,165,36,.16);color:#FCD34D}.sl21.sp23-muito .sl-chip.tm{background:rgba(239,68,68,.18);color:#FCA5A5}
.sl21 .sp23-prev{font-size:12px;color:#8E9AB6;margin-left:4px}
.sl21 .sp23-dicas{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin:0 0 18px}
.sl21 .sp23-dicas div{display:flex;flex-direction:column;gap:6px;padding:10px;border-radius:10px;background:rgba(255,255,255,.05);font-size:12.5px;color:#C7CFE2;line-height:1.35}
.sl21 .sp23-dicas svg{color:#7FA6FF}
@media (max-width:760px){.sl21 .sp23-marca{display:none}.sl21 .sp23-seg{display:none}.sl21 .sp23-bar{top:56px}.sl21 .sp23-dicas{grid-template-columns:1fr}}
`;
  document.head.insertAdjacentHTML('beforeend', `<style id="sp23-css">${css}</style>`);
  const empresa = () => { try { if (typeof S !== 'undefined' && S && S.emp && S.emp.nome) return { nome: S.emp.nome, logo: S.emp.logo || (S.emp.carreiras || {}).logo || '' }; } catch (e) { } return null; };
  const ini = n => String(n || 'N').trim().split(/\s+/).slice(0, 2).map(p => p[0] || '').join('').toUpperCase();

  function melhorar(el) {
    if (!el || el.dataset.sp23) return; el.dataset.sp23 = '1';
    const top = el.querySelector('.sl-top'), tt = el.querySelector('.sl-tt'); if (!top || !tt) return;
    const emp = empresa(), sub = (tt.querySelector('span') || {}).textContent || '', mt = sub.match(/(\d+)\s*min/), prev = mt ? +mt[1] : 0;
    if (emp) tt.insertAdjacentHTML('beforebegin', `<div class="sp23-marca"><span class="lg">${emp.logo && /^(data:image|https:)/.test(emp.logo) ? `<img src="${E(emp.logo)}" alt="">` : E(ini(emp.nome))}</span></div>`);
    const st = top.querySelector('.sl-chip.st'); if (st) st.insertAdjacentHTML('beforebegin', `<span class="sp23-seg" title="Conexão direta e protegida, sem gravação de vídeo">${SV(IC.escudo, 14)} Entrevista segura</span>`);
    if (prev) { const tm = top.querySelector('.sl-chip.tm'); if (tm) tm.insertAdjacentHTML('beforeend', `<span class="sp23-prev">de ${prev} min</span>`); }
    top.insertAdjacentHTML('afterend', '<div class="sp23-bar" aria-hidden="true"><i></i></div>');
    const chk = el.querySelector('.sl-chk'); if (chk) chk.insertAdjacentHTML('afterend', `<div class="sp23-dicas"><div>${SV(IC.fone, 18)}Fone de ouvido evita eco</div><div>${SV(IC.silencio, 18)}Lugar silencioso, celular no silencioso</div><div>${SV(IC.luz, 18)}Luz de frente para o rosto</div></div>`);
    if (!prev) return;
    const bar = el.querySelector('.sp23-bar i'), tmEl = el.querySelector('#sl-tm');
    const t = setInterval(() => {
      if (!document.body.contains(el)) return clearInterval(t);
      const s = (tmEl && tmEl.textContent || '00:00').split(':').map(Number), min = s.length === 3 ? s[0] * 60 + s[1] + s[2] / 60 : s[0] + (s[1] || 0) / 60;
      if (bar) bar.style.width = Math.min(100, min / prev * 100) + '%';
      el.classList.toggle('sp23-passou', min >= prev && min < prev + 10); el.classList.toggle('sp23-muito', min >= prev + 10);
    }, 1000);
  }
  new MutationObserver(ms => ms.forEach(m => m.addedNodes.forEach(n => { if (n.nodeType === 1 && n.classList && n.classList.contains('sl21')) melhorar(n); }))).observe(document.body, { childList: true });
})();
