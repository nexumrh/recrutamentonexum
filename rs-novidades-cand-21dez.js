/* =====================================================================
   NEXUM Vagas: lembrete da entrevista para o candidato (21/12/2026)
   Aviso no topo do portal quando a entrevista é hoje ou amanhã, com o
   horário e o jeito de entrar, e notificação do navegador uma hora antes
   (se o candidato permitiu notificações e o portal estiver aberto).
   Para voltar como era: apague a linha <script src="rs-novidades-cand-21dez.js..."> do rs_candidato.html.
   ===================================================================== */
(function () {
  'use strict';
  if (typeof P === 'undefined' || typeof render !== 'function') return;
  const css = `.nc21{display:flex;gap:12px;align-items:center;border:1px solid #C7D7FE;background:#EEF3FF;color:#1D2939;border-radius:14px;padding:12px 14px;margin:0 0 14px}
.nc21 i{width:40px;height:40px;border-radius:10px;background:#1A5CFF;color:#fff;display:grid;place-items:center;flex:0 0 40px}.nc21 i svg{width:20px;height:20px}
.nc21 b{display:block;font-weight:600}.nc21 span{font-size:13.5px;color:#475467}.nc21 .t{flex:1;min-width:0}
.nc21.hoje{border-color:#FEDF89;background:#FFFAEB}.nc21.hoje i{background:#F79009}`;
  document.head.insertAdjacentHTML('beforeend', `<style>${css}</style>`);
  const cal = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/></svg>';
  const E = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const proximas = () => (P.ents || []).filter(e => e.status === 'agendada' && e.inicio).map(e => ({ e, dt: new Date(e.inicio).getTime() - Date.now() })).filter(x => x.dt > -30 * 60000 && x.dt < 36 * 3600000).sort((a, b) => a.dt - b.dt);
  function banner() {
    const el = document.getElementById('view'); if (!el || !P.user || el.querySelector('.nc21')) return;
    const l = proximas(); if (!l.length) return;
    el.insertAdjacentHTML('afterbegin', l.slice(0, 2).map(({ e, dt }) => { const d = new Date(e.inicio), hoje = d.toDateString() === new Date().toDateString(), hm = d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
      const quando = dt < 75 * 60000 ? (dt > 0 ? `daqui a ${Math.max(1, Math.round(dt / 60000))} minutos` : 'agora') : hoje ? `hoje às ${hm}` : `amanhã às ${hm}`;
      const como = e.tipo === 'video' ? (e.linkMeet ? 'Pelo Google Meet: o link está em Minhas candidaturas.' : 'Por vídeo aqui no portal: o botão Entrar aparece em Minhas candidaturas.') : e.tipo === 'presencial' ? `Presencial${e.local ? `: ${E(e.local)}` : ''}. Leve um documento com foto.` : 'Por telefone: deixe o celular por perto.';
      return `<div class="nc21 ${hoje ? 'hoje' : ''}" role="status"><i>${cal}</i><div class="t"><b>Sua entrevista para ${E(e.vagaTitulo || '')} é ${quando}</b><span>${como}</span></div></div>`; }).join(''));
  }
  function notificar() {
    try { if (!('Notification' in window) || Notification.permission !== 'granted') return;
      proximas().forEach(({ e, dt }) => { const k = 'nc21:' + e.id; if (dt > 0 && dt <= 60 * 60000 && !localStorage.getItem(k)) { localStorage.setItem(k, '1'); new Notification('Sua entrevista é daqui a pouco', { body: `${e.vagaTitulo || 'Entrevista'} às ${new Date(e.inicio).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}` }); } }); } catch (e) { }
  }
  { const _r = render; render = function () { const r = _r.apply(this, arguments); try { banner(); notificar(); } catch (e) { } return r; }; }
  setInterval(() => { try { notificar(); const b = document.querySelector('.nc21'); if (b) b.remove(); banner(); } catch (e) { } }, 60000);
})();
