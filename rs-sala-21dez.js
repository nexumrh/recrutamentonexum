/* =====================================================================
   NEXUM Recrutamento: sala de entrevista nova (21/12/2026)
   Tela de espera com teste de câmera e microfone, vídeo em grade, controles
   claros (microfone, câmera, compartilhar tela, painel, sair), painel lateral
   do entrevistador com candidato, roteiro, nota por critério, anotações e
   transcrição. Bom no celular.
   A conexão continua a mesma (conectarSala e conectarGrupo, WebRTC com
   sinalização pelo Firestore, mesmas coleções e regras). Só a tela mudou.
   Para voltar como era: apague a linha <script src="rs-sala-21dez.js..."> do
   index.html e do rs_candidato.html.
   ===================================================================== */
(function () {
  'use strict';
  if (typeof conectarSala !== 'function' || typeof conectarGrupo !== 'function') return;
  const md = navigator.mediaDevices;
  const SV = d => `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const IC = {
    mic: SV('<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>'),
    micOff: SV('<path d="M3 3l18 18"/><path d="M9 9v2a3 3 0 0 0 5.1 2.1M15 9.3V6a3 3 0 0 0-5.7-1.3"/><path d="M5 11a7 7 0 0 0 11.5 5.4M19 11a7 7 0 0 1-.6 2.8M12 18v3"/>'),
    cam: SV('<rect x="2.5" y="6" width="13" height="12" rx="2"/><path d="M15.5 10.5 21 7.5v9l-5.5-3"/>'),
    camOff: SV('<path d="M3 3l18 18"/><path d="M15.5 13.5V8a2 2 0 0 0-2-2H8.5M5 6.2A2 2 0 0 0 2.5 8v8a2 2 0 0 0 2 2h9a2 2 0 0 0 1.6-.8M15.5 10.5 21 7.5v9"/>'),
    tela: SV('<rect x="2.5" y="4" width="19" height="13" rx="2"/><path d="M8 21h8M12 17v4M9 10.5l3-3 3 3M12 7.5V14"/>'),
    sair: SV('<path d="M10.7 13.3a15 15 0 0 0 3.2 2.4l1.6-1.6a1.5 1.5 0 0 1 1.5-.4c1 .3 2 .5 3 .5a1.5 1.5 0 0 1 1.5 1.5V19a1.5 1.5 0 0 1-1.5 1.5A17.5 17.5 0 0 1 3.5 4.5 1.5 1.5 0 0 1 5 3h3.3a1.5 1.5 0 0 1 1.5 1.5c0 1 .2 2 .5 3a1.5 1.5 0 0 1-.4 1.5L8.3 10.6" transform="rotate(135 12 12)"/>'),
    painel: SV('<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M15 4v16"/>'),
    mais: SV('<circle cx="5" cy="12" r="1.3"/><circle cx="12" cy="12" r="1.3"/><circle cx="19" cy="12" r="1.3"/>'),
    link: SV('<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>'),
    tela2: SV('<path d="M8 3H5a2 2 0 0 0-2 2v3M21 8V5a2 2 0 0 0-2-2h-3M3 16v3a2 2 0 0 0 2 2h3M16 21h3a2 2 0 0 0 2-2v-3"/>'),
    pessoas: SV('<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><path d="M16 4.5a3.5 3.5 0 0 1 0 7M18 14.5a6.5 6.5 0 0 1 3.5 5.5"/>'),
    ok: SV('<path d="M20 6 9 17l-5-5"/>'), alerta: SV('<path d="M12 9v4M12 17h.01"/><path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/>'),
    x: SV('<path d="M6 6l12 12M18 6 6 18"/>'), alto: SV('<path d="M11 5 6 9H2v6h4l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M19 5a10 10 0 0 1 0 14"/>'),
    relogio: SV('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'), escudo: SV('<path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6z"/><path d="m9 12 2 2 4-4"/>')
  };
  const css = `
.sala.sl21{position:fixed;inset:0;z-index:60;background:#0B1020;color:#E8ECF6;display:block!important;font-family:Inter,ui-sans-serif,system-ui,-apple-system,'Segoe UI',sans-serif;-webkit-font-smoothing:antialiased}
.sl21 *{box-sizing:border-box}
.sl21 [hidden]{display:none!important}
.sl21 .sl-top{position:absolute;left:0;right:0;top:0;height:64px;display:flex;align-items:center;gap:14px;padding:0 20px;z-index:4}
.sl21 .sl-tt{min-width:0;flex:1}.sl21 .sl-tt b{display:block;font-size:15.5px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;color:#fff}
.sl21 .sl-tt span{display:block;font-size:12.5px;color:#93A0BD;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.sl21 .sl-chip{display:inline-flex;align-items:center;gap:7px;height:30px;padding:0 12px;border-radius:999px;background:rgba(255,255,255,.08);font-size:13px;font-weight:500;color:#D6DCEB;white-space:nowrap}
.sl21 .sl-chip i{width:8px;height:8px;border-radius:50%;background:#F5A524}
.sl21[data-estado=connected] .sl-chip.st i{background:#22C55E;box-shadow:0 0 0 4px rgba(34,197,94,.18)}
.sl21[data-estado=failed] .sl-chip.st i,.sl21[data-estado=erro-midia] .sl-chip.st i,.sl21[data-estado=disconnected] .sl-chip.st i{background:#EF4444}
.sl21 .sl-chip svg{width:15px;height:15px}
.sl21 .sl-body{position:absolute;inset:64px 0 84px 0;display:flex;gap:12px;padding:0 16px}
.sl21.sl-lobbyon .sl-body,.sl21.sl-lobbyon .sl-ctrl,.sl21.sl-lobbyon .sl-top .sl-call{display:none!important}
.sl21 .palco{position:relative;flex:1;min-width:0;display:flex}
.sl21 .vids{position:relative;flex:1;border-radius:16px;overflow:hidden;background:#121933}
.sl21 video{background:#0E1430}
.sl21 #v-remoto{position:absolute;inset:0;width:100%;height:100%;object-fit:contain;border-radius:0;border:0;background:#121933}
.sl21 #v-local,.sl21 .vg-eu{position:absolute!important;right:14px!important;bottom:14px!important;top:auto!important;left:auto!important;width:min(24%,240px)!important;aspect-ratio:16/10;height:auto;object-fit:cover;border-radius:12px!important;border:1px solid rgba(255,255,255,.18)!important;box-shadow:0 8px 24px rgba(0,0,0,.35);z-index:3;transform:scaleX(-1)}
.sl21.sl-tela #v-local,.sl21.sl-tela .vg-eu{transform:none;object-fit:contain;background:#000}
.sl21 .sl-eu-nome{position:absolute;right:22px;bottom:20px;z-index:4;font-size:12px;background:rgba(0,0,0,.55);padding:2px 8px;border-radius:6px;color:#fff;pointer-events:none}
.sl21 .vids.grupo .sl-eu-nome{display:none}
.sl21 .sl-espera{position:absolute;inset:0;display:grid;place-items:center;text-align:center;z-index:2;pointer-events:none;background:#121933}
.sl21[data-estado=connected] .sl-espera{display:none}
.sl21 .sl-espera .av{width:88px;height:88px;border-radius:50%;display:grid;place-items:center;margin:0 auto 14px;font-size:30px;font-weight:600;color:#fff;background:hsl(var(--h,220) 45% 38%)}
.sl21 .sl-espera .av svg{width:38px;height:38px}
.sl21 .sl-espera b{display:block;font-size:17px;font-weight:600;color:#fff}.sl21 .sl-espera span{display:block;color:#93A0BD;font-size:13.5px;margin-top:4px;max-width:360px}
.sl21 .est{display:none!important}
.sl21 .vids.grupo{display:block}.sl21 .grade{position:absolute;inset:0;display:grid!important;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:10px;padding:10px!important;align-content:center}
.sl21 .vg-tile{border-radius:12px!important;background:#0E1430!important;aspect-ratio:16/10!important}
.sl21 .vg-tile span{left:10px!important;bottom:8px!important;border-radius:6px!important;font-size:12px!important;padding:2px 8px!important}
.sl21 .lado{width:400px;flex:0 0 400px;background:#fff!important;color:#101828!important;border-radius:16px;overflow:hidden;display:flex;flex-direction:column;padding:0!important;max-height:none!important}
.sl21.sl-semlado .lado{display:none}
.sl21 .sl-lh{display:flex;align-items:center;gap:8px;padding:14px 16px 0}
.sl21 .sl-lh b{flex:1;font-size:15px;font-weight:600;color:#101828}
.sl21 .sl-lx{width:32px;height:32px;border:0;background:none;border-radius:8px;display:grid;place-items:center;color:#667085;cursor:pointer}
.sl21 .sl-lx:hover{background:#F2F4F7}.sl21 .sl-lx svg{width:18px;height:18px}
.sl21 .sl-tabs{display:flex;gap:2px;padding:8px 12px 0;border-bottom:1px solid #EAECF0;overflow-x:auto;scrollbar-width:none}
.sl21 .sl-tabs button{border:0;background:none;padding:9px 8px;font:500 13px/1 Inter,system-ui,sans-serif;color:#667085;border-bottom:2px solid transparent;margin-bottom:-1px;cursor:pointer;white-space:nowrap}
.sl21 .sl-tabs button.on{color:#1A5CFF;border-bottom-color:#1A5CFF}
.sl21 .sl-pane{flex:1;overflow-y:auto;padding:16px;font-size:14px;line-height:1.5}
.sl21 .sl-pane h2{font-size:18px;margin:0 0 2px;color:#101828}.sl21 .sl-pane h3{font-size:14px;font-weight:600;margin:16px 0 8px;color:#101828}
.sl21 .sl-pane .hint{color:#667085;font-size:13px}
.sl21 .sl-pane .inp{background:#fff;color:#101828;border:1px solid #D0D5DD;border-radius:8px}
.sl21 .sl-pane .btn{border-radius:8px!important}
.sl21 .sl-ficha{display:flex;gap:12px;align-items:center;margin-bottom:14px}
.sl21 .sl-ficha .av{width:48px;height:48px;border-radius:50%;display:grid;place-items:center;color:#fff;font-weight:600;background:hsl(var(--h,220) 45% 42%);flex:0 0 48px}
.sl21 .sl-kv{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin:12px 0}
.sl21 .sl-kv div{background:#F9FAFB;border:1px solid #EAECF0;border-radius:10px;padding:8px 10px}.sl21 .sl-kv small{display:block;color:#667085;font-size:12px}.sl21 .sl-kv b{font-size:15px;color:#101828}
.sl21 .sl-tags{display:flex;flex-wrap:wrap;gap:6px}.sl21 .sl-tags span{font-size:12.5px;background:#F2F4F7;border-radius:6px;padding:2px 8px;color:#344054}
.sl21 .sl-crit{border:1px solid #EAECF0;border-radius:12px;padding:10px 12px;margin-bottom:8px}
.sl21 .sl-crit .lbl{display:flex;justify-content:space-between;font-size:13.5px;font-weight:500;color:#101828;margin-bottom:8px}
.sl21 .sl-crit .escala{display:grid;grid-template-columns:repeat(5,1fr);gap:6px;max-width:none}
.sl21 .sl-crit .escala label{position:relative;margin:0}.sl21 .sl-crit .escala input{position:absolute;opacity:0;inset:0;cursor:pointer;margin:0}
.sl21 .sl-crit .escala span{display:grid;place-items:center;height:34px;border:1px solid #D0D5DD;border-radius:8px;font-weight:600;color:#344054;background:#fff;font-size:13.5px}
.sl21 .sl-crit .escala input:checked+span{background:#1A5CFF;border-color:#1A5CFF;color:#fff}
.sl21 .sl-crit .escala input:focus-visible+span{outline:2px solid #1A5CFF;outline-offset:2px}
.sl21 .sl-med{display:flex;align-items:center;gap:12px;background:#F5F8FF;border:1px solid #D6E2FF;border-radius:12px;padding:10px 12px;margin:4px 0 12px}
.sl21 .sl-med b{font-size:26px;color:#1A5CFF;font-weight:700;line-height:1}.sl21 .sl-med span{font-size:13px;color:#475467}
.sl21 .sl-rec{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin-bottom:12px}
.sl21 .sl-rec button{height:36px;border:1px solid #D0D5DD;background:#fff;border-radius:8px;font:500 13px Inter,system-ui,sans-serif;color:#344054;cursor:pointer}
.sl21 .sl-rec button.on[data-r=aprovar]{background:#ECFDF3;border-color:#12B76A;color:#027A48}.sl21 .sl-rec button.on[data-r=duvida]{background:#FFFAEB;border-color:#F79009;color:#B54708}.sl21 .sl-rec button.on[data-r=reprovar]{background:#FEF3F2;border-color:#F04438;color:#B42318}
.sl21 .sl-save{position:sticky;bottom:-16px;background:#fff;padding:12px 0 2px;margin-top:6px;border-top:1px solid #EAECF0}
.sl21 textarea.sl-notas{width:100%;min-height:260px;resize:vertical;border:1px solid #D0D5DD;border-radius:10px;padding:10px 12px;font:14px/1.55 Inter,system-ui,sans-serif;color:#101828}
.sl21 .sl-ctrl{position:absolute;left:0;right:0;bottom:0;height:84px;display:flex;align-items:center;justify-content:center;gap:10px;padding:0 16px;z-index:5}
.sl21 .sl-ctrl .sl-side{position:absolute;left:20px;display:flex;gap:8px;align-items:center}
.sl21 .sl-ctrl .sl-dir{position:absolute;right:20px;display:flex;gap:8px}
.sl21 .sl-b{width:52px;height:52px;border-radius:50%;border:0;background:#262F4F;color:#fff;display:grid;place-items:center;cursor:pointer;position:relative;transition:background .15s}
.sl21 .sl-b:hover{background:#334072}.sl21 .sl-b:focus-visible{outline:2px solid #6E9BFF;outline-offset:2px}
.sl21 .sl-b.off{background:#E5484D}.sl21 .sl-b.off:hover{background:#D33B40}
.sl21 .sl-b.on{background:#1A5CFF}
.sl21 .sl-b .tip{position:absolute;bottom:62px;left:50%;transform:translateX(-50%);background:#000;color:#fff;font-size:12px;padding:4px 8px;border-radius:6px;white-space:nowrap;opacity:0;pointer-events:none;transition:opacity .12s}
.sl21 .sl-b:hover .tip{opacity:.9}
.sl21 .sl-sair{height:52px;border:0;border-radius:999px;background:#E5484D;color:#fff;padding:0 22px 0 16px;display:inline-flex;align-items:center;gap:8px;font:600 14.5px Inter,system-ui,sans-serif;cursor:pointer}
.sl21 .sl-sair:hover{background:#D33B40}
.sl21 .sl-pop{position:absolute;bottom:76px;right:20px;background:#fff;color:#101828;border-radius:12px;box-shadow:0 16px 40px rgba(0,0,0,.35);padding:6px;min-width:230px;z-index:8}
.sl21 .sl-pop a,.sl21 .sl-pop button{display:flex;align-items:center;gap:10px;width:100%;padding:10px 12px;border:0;background:none;border-radius:8px;font:500 14px Inter,system-ui,sans-serif;color:#101828;text-decoration:none;cursor:pointer}
.sl21 .sl-pop a:hover,.sl21 .sl-pop button:hover{background:#F2F4F7}.sl21 .sl-pop svg{width:18px;height:18px;color:#667085}
/* tela de espera */
.sl21 .sl-lobby{position:absolute;inset:64px 0 0;display:flex;align-items:center;justify-content:center;gap:40px;padding:24px 32px 40px;overflow-y:auto}
.sl21 .sl-prev{position:relative;width:min(640px,58vw);aspect-ratio:16/10;border-radius:16px;overflow:hidden;background:#121933;flex:0 0 auto}
.sl21 .sl-prev video{width:100%;height:100%;object-fit:cover;transform:scaleX(-1);display:block}
.sl21 .sl-prev .sl-pv-off{position:absolute;inset:0;display:grid;place-items:center;color:#93A0BD;text-align:center;font-size:14px;padding:20px}
.sl21 .sl-prev .sl-pv-bar{position:absolute;left:0;right:0;bottom:0;display:flex;justify-content:center;gap:10px;padding:14px;background:linear-gradient(transparent,rgba(0,0,0,.55))}
.sl21 .sl-prev .sl-nome{position:absolute;left:14px;top:12px;font-size:13px;background:rgba(0,0,0,.5);padding:3px 10px;border-radius:6px}
.sl21 .sl-nivel{position:absolute;right:14px;top:12px;display:flex;align-items:flex-end;gap:3px;height:20px;background:rgba(0,0,0,.5);padding:4px 8px;border-radius:6px}
.sl21 .sl-nivel i{width:4px;border-radius:2px;background:#22C55E;height:3px;transition:height .08s}
.sl21 .sl-pronto{width:360px;max-width:100%}
.sl21 .sl-pronto h2{font-size:24px;font-weight:600;color:#fff;margin:0 0 6px;letter-spacing:-.01em}
.sl21 .sl-pronto p{color:#93A0BD;margin:0 0 20px;font-size:14px}
.sl21 .sl-dev{display:grid;gap:10px;margin-bottom:18px}
.sl21 .sl-dev label{font-size:12.5px;color:#93A0BD;display:grid;gap:5px}
.sl21 .sl-dev select{height:40px;border-radius:10px;border:1px solid #2B3558;background:#141C38;color:#E8ECF6;padding:0 10px;font:14px Inter,system-ui,sans-serif}
.sl21 .sl-chk{list-style:none;margin:0 0 20px;padding:0;display:grid;gap:8px}
.sl21 .sl-chk li{display:flex;align-items:center;gap:10px;font-size:13.5px;color:#C7CFE2}
.sl21 .sl-chk li i{width:22px;height:22px;border-radius:50%;display:grid;place-items:center;background:#262F4F;color:#93A0BD;flex:0 0 22px}
.sl21 .sl-chk li i svg{width:13px;height:13px}
.sl21 .sl-chk li.ok i{background:rgba(34,197,94,.16);color:#22C55E}.sl21 .sl-chk li.bad i{background:rgba(239,68,68,.16);color:#F87171}
.sl21 .sl-entrar{width:100%;height:48px;border:0;border-radius:12px;background:#1A5CFF;color:#fff;font:600 15px Inter,system-ui,sans-serif;cursor:pointer}
.sl21 .sl-entrar:hover{background:#1249D6}.sl21 .sl-entrar:disabled{opacity:.6;cursor:wait}
.sl21 .sl-alt{display:block;text-align:center;margin-top:12px;font-size:13.5px;color:#93A0BD}
.sl21 .sl-alt a{color:#B7C8FF}
.sl21 .sl-fx{width:40px;height:40px;border-radius:10px;border:0;background:rgba(255,255,255,.08);color:#fff;display:grid;place-items:center;cursor:pointer}
.sl21 .sl-fx svg{width:20px;height:20px}.sl21 .sl-fx:hover{background:rgba(255,255,255,.16)}
.sl21 .aviso{border-radius:12px!important}
body:has(.sala.sl21) #modal-root .ov{z-index:90!important}
body:has(.sala.sl21) #toasts{z-index:95}
body:has(.sala.sl21) #sup-b,body:has(.sala.sl21) #sup-w,body:has(.sala.sl21) .sup-fab{display:none!important}
@media (max-width:900px){
  .sl21 .sl-top{height:56px;padding:0 12px;gap:8px}.sl21 .sl-top .sl-chip.tm{display:none}
  .sl21 .sl-body{inset:56px 0 76px 0;padding:0 8px}
  .sl21 .lado{position:absolute;left:0;right:0;bottom:0;width:auto;flex:none;height:min(70vh,560px);border-radius:16px 16px 0 0;z-index:6;box-shadow:0 -12px 40px rgba(0,0,0,.4)}
  .sl21.sl-semlado .lado{display:none}
  .sl21 .vids{border-radius:12px}
  .sl21 #v-local,.sl21 .vg-eu{width:30%!important;right:10px!important;bottom:10px!important;top:auto!important}
  .sl21 .sl-eu-nome{display:none}
  .sl21 .sl-ctrl{height:76px;gap:8px;padding:0 8px}.sl21 .sl-ctrl .sl-side{display:none}.sl21 .sl-ctrl .sl-dir{position:static}
  .sl21 .sl-b{width:46px;height:46px}.sl21 .sl-b .tip{display:none}
  .sl21 .sl-sair{height:46px;padding:0 14px}.sl21 .sl-sair span{display:none}
  .sl21 .grade{grid-template-columns:1fr!important;padding:6px!important;gap:6px!important}
  .sl21 .sl-lobby{flex-direction:column;justify-content:flex-start;gap:20px;padding:12px 16px 32px;inset:56px 0 0}
  .sl21 .sl-prev{width:100%}
  .sl21 .sl-pronto{width:100%}.sl21 .sl-pronto h2{font-size:20px}
  .sl21 .sl-pop{right:8px;left:8px}
}`;
  if (!document.getElementById('sl21-css')) document.head.insertAdjacentHTML('beforeend', `<style id="sl21-css">${css}</style>`);

  const LSk = 'sl21:dev';
  const pref = () => { try { return JSON.parse(localStorage.getItem(LSk) || '{}'); } catch (e) { return {}; } };
  const salvaPref = p => { try { localStorage.setItem(LSk, JSON.stringify(p)); } catch (e) { } };
  const temTela = () => !!(md && md.getDisplayMedia) && !/Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
  const hue = s => { let h = 0; for (const ch of String(s || '')) h = (h * 31 + ch.charCodeAt(0)) % 360; return h; };
  const inic = s => String(s || '?').trim().split(/\s+/).filter(Boolean).slice(0, 2).map(p => p[0]).join('').toUpperCase() || '?';
  const E = s => (typeof esc === 'function' ? esc(s) : String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])));
  const TXT_EST = { aguardando: 'Aguardando a outra pessoa', new: 'Preparando', connecting: 'Conectando', connected: 'Conectado', disconnected: 'Conexão instável', failed: 'Sem conexão', closed: 'Encerrada', 'erro-midia': 'Câmera ou microfone bloqueados', cheia: 'Sala cheia' };

  /* troca as câmeras e microfones escolhidos na tela de espera durante a conexão */
  async function comDispositivos(fn) {
    const p = pref(); if (!md || (!p.cam && !p.mic)) return fn();
    const orig = md.getUserMedia; let restaurado = false;
    const volta = () => { if (!restaurado) { restaurado = true; md.getUserMedia = orig; } };
    md.getUserMedia = function (c) {
      const c2 = Object.assign({}, c || {});
      if (c2.video && p.cam) c2.video = Object.assign({}, typeof c2.video === 'object' ? c2.video : {}, { deviceId: { exact: p.cam } });
      if (c2.audio && p.mic) c2.audio = Object.assign({}, typeof c2.audio === 'object' ? c2.audio : {}, { deviceId: { exact: p.mic } });
      volta(); return orig.call(md, c2).catch(() => orig.call(md, c));
    };
    try { return await fn(); } finally { volta(); }
  }

  function montar({ titulo, sub, nomeOutro, eu, lado, abas, grupo }) {
    const el = document.createElement('div'); el.className = 'sala sl21 sl-lobbyon' + (lado || abas ? '' : ' sl-semlado'); el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', titulo); el.dataset.estado = 'new';
    const h = hue(nomeOutro || titulo), generico = /^os? /.test(nomeOutro || ''), avTxt = generico ? IC.pessoas : E(inic(nomeOutro));
    el.innerHTML = `
      <div class="sl-top"><div class="sl-tt"><b>${E(titulo)}</b>${sub ? `<span>${E(sub)}</span>` : ''}</div>
        <span class="sl-chip st sl-call"><i></i><span id="sl-st">Preparando</span></span><span class="sl-chip tm sl-call" title="Tempo de conversa">${IC.relogio}<span id="sl-tm">00:00</span></span>
        <button class="sl-fx" id="sl-fx" title="Tela cheia" aria-label="Tela cheia">${IC.tela2}</button></div>
      <div class="sl-lobby" id="sl-lobby">
        <div class="sl-prev"><video id="sl-pv" autoplay playsinline muted></video><div class="sl-pv-off" id="sl-pvoff" hidden></div><span class="sl-nome">${E(eu || 'Você')}</span><span class="sl-nivel" aria-hidden="true">${'<i></i>'.repeat(6)}</span>
          <div class="sl-pv-bar"><button class="sl-b" id="sl-lmic" aria-pressed="true" aria-label="Microfone">${IC.mic}<span class="tip">Microfone</span></button><button class="sl-b" id="sl-lcam" aria-pressed="true" aria-label="Câmera">${IC.cam}<span class="tip">Câmera</span></button></div></div>
        <div class="sl-pronto"><h2>Pronto para entrar?</h2><p>Confira a câmera e o microfone antes de começar. ${nomeOutro ? `Você vai conversar com ${E(nomeOutro)}.` : ''}</p>
          <div class="sl-dev"><label>Câmera<select id="sl-dcam"><option value="">Padrão do aparelho</option></select></label><label>Microfone<select id="sl-dmic"><option value="">Padrão do aparelho</option></select></label></div>
          <ul class="sl-chk"><li id="sl-c1"><i>${IC.cam}</i><span>Câmera</span></li><li id="sl-c2"><i>${IC.mic}</i><span>Microfone: fale algo para testar</span></li><li id="sl-c3"><i>${IC.escudo}</i><span>Conexão protegida, sem gravação de vídeo</span></li></ul>
          <button class="sl-entrar" id="sl-ent">Entrar na entrevista</button><span class="sl-alt" id="sl-alt"></span></div>
      </div>
      <div class="sl-body"><div class="palco">${grupo ? `<div class="vids grupo"><div class="grade" id="v-grade"></div><div class="est" id="v-est"></div><div class="sl-espera"><div><div class="av" style="--h:${h}">${avTxt}</div><b>Aguardando as outras pessoas</b><span>A conversa começa assim que alguém entrar.</span></div></div></div>`
        : `<div class="vids"><video id="v-remoto" autoplay playsinline></video><div class="sl-espera"><div><div class="av" style="--h:${h}">${avTxt}</div><b>Aguardando ${E(nomeOutro || 'a outra pessoa')} entrar</b><span>A outra pessoa já vê que você está na sala.</span></div></div><video id="v-local" autoplay playsinline muted></video><span class="sl-eu-nome">${E(eu || 'Você')}</span><div class="est" id="v-est"></div></div>`}</div>
        <aside class="lado" aria-label="Painel">${abas ? `<div class="sl-lh"><b>${E(generico ? 'Painel da entrevista' : (nomeOutro || 'Entrevista'))}</b><button class="sl-lx" data-fl aria-label="Fechar painel">${IC.x}</button></div><div class="sl-tabs" role="tablist">${abas.map((a, i) => `<button role="tab" data-ta="${a.k}" class="${i ? '' : 'on'}" aria-selected="${!i}">${E(a.t)}</button>`).join('')}</div>${abas.map((a, i) => `<div class="sl-pane" data-pa="${a.k}" ${i ? 'hidden' : ''}>${a.html}</div>`).join('')}`
          : `<div class="sl-lh"><b>Informações</b><button class="sl-lx" data-fl aria-label="Fechar painel">${IC.x}</button></div><div class="sl-pane">${lado || ''}</div>`}</aside></div>
      <div class="sl-ctrl"><div class="sl-side"><span class="sl-chip" id="sl-pp">${IC.pessoas}<span id="sl-n">1</span></span></div>
        <button class="sl-b" id="v-mic" aria-pressed="true" aria-label="Desligar microfone">${IC.mic}<span class="tip">Microfone</span></button>
        <button class="sl-b" id="v-cam" aria-pressed="true" aria-label="Desligar câmera">${IC.cam}<span class="tip">Câmera</span></button>
        ${temTela() ? `<button class="sl-b" id="sl-tela" aria-pressed="false" aria-label="Compartilhar tela">${IC.tela}<span class="tip">Compartilhar tela</span></button>` : ''}
        <button class="sl-b ${lado || abas ? 'on' : ''}" id="sl-pnl" aria-pressed="${!!(lado || abas)}" aria-label="Painel">${IC.painel}<span class="tip">${abas ? 'Roteiro e avaliação' : 'Informações'}</span></button>
        <button class="sl-b" id="sl-mais" aria-haspopup="true" aria-expanded="false" aria-label="Mais opções">${IC.mais}<span class="tip">Mais opções</span></button>
        <button class="sl-sair" id="v-sair">${IC.sair}<span>Sair</span></button>
        <div class="sl-pop" id="sl-pop" hidden></div></div>`;
    document.body.appendChild(el); document.body.style.overflow = 'hidden';
    if (!(lado || abas)) $('#sl-pnl', el).hidden = true;
    $$('[data-ta]', el).forEach(b => b.onclick = () => { $$('[data-ta]', el).forEach(x => { x.classList.toggle('on', x === b); x.setAttribute('aria-selected', x === b); }); $$('[data-pa]', el).forEach(p => p.hidden = p.dataset.pa !== b.dataset.ta); });
    const pnl = $('#sl-pnl', el), setPnl = on => { el.classList.toggle('sl-semlado', !on); pnl.classList.toggle('on', on); pnl.setAttribute('aria-pressed', on); };
    if (window.matchMedia && matchMedia('(max-width:900px)').matches) setPnl(false);
    pnl.onclick = () => setPnl(el.classList.contains('sl-semlado'));
    $$('[data-fl]', el).forEach(b => b.onclick = () => setPnl(false));
    $('#sl-fx', el).onclick = () => { try { if (document.fullscreenElement) document.exitFullscreen(); else el.requestFullscreen(); } catch (e) { } };
    return el;
  }

  /* tela de espera: prévia, nível do microfone e escolha dos aparelhos */
  function lobby(el, linkAlt, aoEntrar) {
    let prev = null, ctx = null, raf = 0, mic = true, cam = true;
    const pv = $('#sl-pv', el), off = $('#sl-pvoff', el), bars = $$('.sl-nivel i', el), c1 = $('#sl-c1', el), c2 = $('#sl-c2', el), alt = $('#sl-alt', el);
    if (linkAlt) alt.innerHTML = `Problemas para entrar? <a href="${E(linkAlt)}" target="_blank" rel="noopener">Use o link alternativo</a>`;
    const parar = () => { cancelAnimationFrame(raf); if (ctx) { try { ctx.close(); } catch (e) { } ctx = null; } if (prev) prev.getTracks().forEach(t => t.stop()); prev = null; };
    const nivel = s => { try { const AC = window.AudioContext || window.webkitAudioContext; if (!AC || !s.getAudioTracks().length) return; ctx = new AC(); const an = ctx.createAnalyser(); an.fftSize = 256; ctx.createMediaStreamSource(s).connect(an); const d = new Uint8Array(an.frequencyBinCount); let ouviu = false;
      const tick = () => { an.getByteFrequencyData(d); const m = d.reduce((a, b) => a + b, 0) / d.length, n = mic ? Math.min(6, Math.round(m / 9)) : 0; bars.forEach((b, i) => b.style.height = (i < n ? 6 + i * 2.4 : 3) + 'px'); if (!ouviu && n >= 2) { ouviu = true; c2.className = 'ok'; c2.querySelector('span').textContent = 'Microfone funcionando'; c2.querySelector('i').innerHTML = IC.ok; } raf = requestAnimationFrame(tick); }; tick(); } catch (e) { } };
    const listar = async () => { try { const ds = await md.enumerateDevices(), p = pref(); const enc = (k, sel, rot) => { const l = ds.filter(d => d.kind === k); if (!l.length) return; sel.innerHTML = l.map((d, i) => `<option value="${E(d.deviceId)}" ${d.deviceId === p[rot] ? 'selected' : ''}>${E(d.label || (k === 'videoinput' ? 'Câmera ' : 'Microfone ') + (i + 1))}</option>`).join(''); };
      enc('videoinput', $('#sl-dcam', el), 'cam'); enc('audioinput', $('#sl-dmic', el), 'mic'); } catch (e) { } };
    const abrir = async () => { parar(); const p = pref();
      if (!md || !md.getUserMedia) { off.hidden = false; off.textContent = 'Este navegador não libera câmera. Use o Chrome, o Edge ou o Safari atualizado.'; c1.className = 'bad'; c1.querySelector('i').innerHTML = IC.alerta; return; }
      try { prev = await md.getUserMedia({ video: p.cam ? { deviceId: { exact: p.cam } } : true, audio: p.mic ? { deviceId: { exact: p.mic }, echoCancellation: true, noiseSuppression: true } : { echoCancellation: true, noiseSuppression: true } }); }
      catch (e) { try { prev = await md.getUserMedia({ video: true, audio: true }); } catch (e2) { prev = null; } }
      if (!prev) { off.hidden = false; off.innerHTML = '<div><b style="display:block;color:#fff;margin-bottom:6px">Câmera e microfone bloqueados</b>Toque no cadeado ao lado do endereço do site, permita câmera e microfone e recarregue a página.</div>'; c1.className = 'bad'; c1.querySelector('i').innerHTML = IC.alerta; c1.querySelector('span').textContent = 'Câmera bloqueada no navegador'; return; }
      off.hidden = true; pv.srcObject = prev; prev.getVideoTracks().forEach(t => t.enabled = cam); prev.getAudioTracks().forEach(t => t.enabled = mic);
      c1.className = prev.getVideoTracks().length ? 'ok' : 'bad'; c1.querySelector('i').innerHTML = prev.getVideoTracks().length ? IC.ok : IC.alerta; c1.querySelector('span').textContent = prev.getVideoTracks().length ? 'Câmera funcionando' : 'Nenhuma câmera encontrada';
      nivel(prev); listar(); };
    $('#sl-dcam', el).onchange = e => { const p = pref(); p.cam = e.target.value; salvaPref(p); abrir(); };
    $('#sl-dmic', el).onchange = e => { const p = pref(); p.mic = e.target.value; salvaPref(p); abrir(); };
    const lm = $('#sl-lmic', el), lc = $('#sl-lcam', el);
    lm.onclick = () => { mic = !mic; lm.classList.toggle('off', !mic); lm.innerHTML = (mic ? IC.mic : IC.micOff) + '<span class="tip">Microfone</span>'; lm.setAttribute('aria-pressed', mic); if (prev) prev.getAudioTracks().forEach(t => t.enabled = mic); };
    lc.onclick = () => { cam = !cam; lc.classList.toggle('off', !cam); lc.innerHTML = (cam ? IC.cam : IC.camOff) + '<span class="tip">Câmera</span>'; lc.setAttribute('aria-pressed', cam); if (prev) prev.getVideoTracks().forEach(t => t.enabled = cam); pv.style.visibility = cam ? '' : 'hidden'; };
    $('#sl-ent', el).onclick = () => { const b = $('#sl-ent', el); b.disabled = true; b.textContent = 'Entrando…'; parar(); aoEntrar({ mic, cam }); };
    abrir();
    return { parar };
  }

  /* chamada: estado, tempo, microfone, câmera, tela e saída */
  function ligarChamada(el, { grupo, linkAlt, conectar, aoSair, aoEstado, inicial }) {
    let ses = null, mic = inicial.mic, cam = inicial.cam, tela = null, t0 = 0, tmr = 0, fechou = false;
    const st = $('#sl-st', el), tm = $('#sl-tm', el), nEl = $('#sl-n', el);
    const est = (s, n) => { el.dataset.estado = s; st.textContent = s === 'connected' && grupo ? `Conectado com ${n} pessoa${n > 1 ? 's' : ''}` : (TXT_EST[s] || (typeof ESTADOS_SALA !== 'undefined' && ESTADOS_SALA[s]) || s);
      if (nEl) nEl.textContent = s === 'connected' ? String((grupo ? n || 1 : 1) + 1) : '1';
      if (s === 'connected' && !t0) { t0 = Date.now(); tmr = setInterval(() => { const d = Math.floor((Date.now() - t0) / 1000); tm.textContent = `${String(Math.floor(d / 60)).padStart(2, '0')}:${String(d % 60).padStart(2, '0')}`; }, 1000); }
      if (s === 'connected' && tela) aplicarTela(tela.getVideoTracks()[0]);
      if (s === 'failed' && linkAlt) toastS('Não foi possível conectar. Use o link alternativo em Mais opções.');
      aoEstado && aoEstado(s, n); };
    const toastS = t => { if (typeof toast === 'function') toast(t, true); };
    const conexoes = () => { if (!ses) return []; if (grupo) return Object.values(ses.pares || {}).map(p => p.pc).filter(Boolean); return ses.pc ? [ses.pc] : []; };
    const localV = () => grupo ? $('.vg-eu', el) : $('#v-local', el);
    const aplicarTela = trk => conexoes().forEach(pc => pc.getSenders().filter(s => s.track && s.track.kind === 'video').forEach(s => s.replaceTrack(trk).catch(() => { })));
    const pararTela = () => { if (!tela) return; const camT = ses && ses.stream.getVideoTracks()[0]; tela.getTracks().forEach(t => t.stop()); tela = null; if (camT) aplicarTela(camT); const v = localV(); if (v && ses) v.srcObject = ses.stream; el.classList.remove('sl-tela'); const b = $('#sl-tela', el); if (b) { b.classList.remove('on'); b.setAttribute('aria-pressed', 'false'); } };
    const bm = $('#v-mic', el), bc = $('#v-cam', el), bt = $('#sl-tela', el);
    const pintar = () => { bm.classList.toggle('off', !mic); bm.innerHTML = (mic ? IC.mic : IC.micOff) + `<span class="tip">${mic ? 'Desligar microfone' : 'Ligar microfone'}</span>`; bm.setAttribute('aria-pressed', mic); bm.setAttribute('aria-label', mic ? 'Desligar microfone' : 'Ligar microfone');
      bc.classList.toggle('off', !cam); bc.innerHTML = (cam ? IC.cam : IC.camOff) + `<span class="tip">${cam ? 'Desligar câmera' : 'Ligar câmera'}</span>`; bc.setAttribute('aria-pressed', cam); bc.setAttribute('aria-label', cam ? 'Desligar câmera' : 'Ligar câmera'); };
    bm.onclick = () => { mic = !mic; ses && ses.mic(mic); pintar(); };
    bc.onclick = () => { cam = !cam; ses && ses.cam(cam); pintar(); };
    if (bt) bt.onclick = async () => { if (tela) return pararTela(); if (!ses) return;
      try { tela = await md.getDisplayMedia({ video: true, audio: false }); } catch (e) { tela = null; return; }
      const trk = tela.getVideoTracks()[0]; aplicarTela(trk); const v = localV(); if (v) v.srcObject = tela; el.classList.add('sl-tela'); bt.classList.add('on'); bt.setAttribute('aria-pressed', 'true'); trk.onended = pararTela; };
    const pop = $('#sl-pop', el), bmais = $('#sl-mais', el);
    pop.innerHTML = `${linkAlt ? `<a href="${E(linkAlt)}" target="_blank" rel="noopener">${IC.link}Abrir pelo link alternativo</a>` : ''}<button type="button" data-cp>${IC.link}Copiar o link alternativo</button><button type="button" data-fs>${IC.tela2}Tela cheia</button>`;
    if (!linkAlt) $('[data-cp]', pop).remove();
    bmais.onclick = e => { e.stopPropagation(); pop.hidden = !pop.hidden; bmais.setAttribute('aria-expanded', !pop.hidden); };
    el.addEventListener('click', e => { if (!pop.hidden && !pop.contains(e.target) && e.target !== bmais) { pop.hidden = true; bmais.setAttribute('aria-expanded', 'false'); } });
    const cp = $('[data-cp]', pop); if (cp) cp.onclick = () => { try { navigator.clipboard.writeText(linkAlt); if (typeof toast === 'function') toast('Link copiado.'); } catch (e) { } pop.hidden = true; };
    $('[data-fs]', pop).onclick = () => { try { if (document.fullscreenElement) document.exitFullscreen(); else el.requestFullscreen(); } catch (e) { } pop.hidden = true; };
    pintar();
    comDispositivos(() => conectar(est)).then(s => { ses = s; if (fechou) { try { s.sair(); } catch (e) { } return; } if (!mic) s.mic(false); if (!cam) s.cam(false);
      if (grupo) { const v = $('.vg-eu', el); if (v && !$('.sl-eu-nome2', el)) { /* fica no canto, como no 1 a 1 */ } } })
      .catch(e => { est('erro-midia'); if (typeof toast === 'function') toast(e.message, true); });
    const fechar = () => { if (fechou) return; fechou = true; clearInterval(tmr); try { pararTela(); } catch (e) { } try { ses && ses.sair(); } catch (e) { } try { if (document.fullscreenElement) document.exitFullscreen(); } catch (e) { } el.remove(); document.body.style.overflow = ''; aoSair && aoSair(); };
    $('#v-sair', el).onclick = fechar;
    return { fechar, get ses() { return ses; } };
  }

  function abrir(o, grupo) {
    const el = montar({ titulo: o.titulo, sub: o.sub, nomeOutro: o.nomeOutro, eu: o.eu || o.nome, lado: o.lado, abas: o.abas, grupo });
    let chamada = null, lb = null, saiu = false;
    const fechar = () => { if (chamada) return chamada.fechar(); saiu = true; if (lb) lb.parar(); el.remove(); document.body.style.overflow = ''; o.aoSair && o.aoSair(); };
    $('#v-sair', el).onclick = fechar;
    lb = lobby(el, o.linkAlt, inicial => { if (saiu) return; el.classList.remove('sl-lobbyon'); $('#sl-lobby', el).remove();
      chamada = ligarChamada(el, { grupo, linkAlt: o.linkAlt, inicial, aoSair: o.aoSair, aoEstado: o.aoEstado,
        conectar: est => grupo ? conectarGrupo(o.ref, o.eu, o.nome, o.papel, $('#v-grade', el), est) : conectarSala(o.ref, o.papel, $('#v-local', el), $('#v-remoto', el), est) });
      o.aoEntrar && o.aoEntrar(); });
    /* Esc não fecha a chamada por engano; o botão Sair fecha */
    return { el, fechar };
  }

  window.abrirSala = function ({ ref, papel, titulo, linkAlt, lado, aoSair, sub, nomeOutro, eu, abas, aoEntrar }) {
    return abrir({ ref, papel, titulo, linkAlt, lado, aoSair, sub, nomeOutro: nomeOutro || (papel === 'guest' ? 'o entrevistador' : ''), eu, abas, aoEntrar }, false);
  };
  window.abrirSalaGrupo = function ({ ref, eu, nome, papel, titulo, linkAlt, lado, aoSair, aoEstado, sub, nomeOutro, abas, aoEntrar }) {
    return abrir({ ref, eu, nome, papel, titulo, linkAlt, lado, aoSair, aoEstado, sub, nomeOutro: nomeOutro || (papel === 'candidato' ? 'os entrevistadores' : ''), abas, aoEntrar }, true);
  };
  try { abrirSala = window.abrirSala; abrirSalaGrupo = window.abrirSalaGrupo; } catch (e) { }


  /* ---------- lado do candidato: entrevista em grupo usa a sala em grupo ---------- */
  if (typeof P !== 'undefined' && typeof salaGuest === 'function' && typeof iniciarTranscricao === 'function') {
    window.salaGuest = function (e) {
      if (!e) return; const ref = sub(EID, 'salas').doc(e.salaId), grupo = (e.entrevistadores || []).length > 1 || !!e.grupoId; let rec = null, un = null;
      const outros = (e.grupo || []).filter(x => x.appId !== e.appId).map(x => primeiro(x.nome));
      const lado = `<h2 style="margin-bottom:6px">Entrevista para ${E(e.vagaTitulo)}</h2><p class="hint" style="margin-top:0">${E(P.emp.nome || '')}${e.grupoId ? ` · entrevista em grupo${outros.length ? ` com ${E(outros.join(', '))}` : ''}` : grupo ? ` · ${e.entrevistadores.length} entrevistadores` : ''}</p><h3 style="margin:14px 0 6px">Dicas</h3><ul style="padding-left:18px;line-height:1.7;margin:0"><li>Fique num lugar silencioso e com luz de frente.</li><li>Use fone de ouvido, se tiver.</li><li>Deixe o celular apoiado, na altura dos olhos.</li>${e.grupoId ? '<li>Espere a sua vez de falar e escute os colegas.</li>' : ''}<li>Se a imagem não aparecer em 1 minuto, use o link alternativo em Mais opções.</li></ul><div id="tr-av" class="hint" style="margin-top:14px"></div>`;
      const aoSair = () => { if (un) un(); if (rec) rec.parar(); };
      const base = { ref, titulo: `Entrevista: ${e.vagaTitulo}`, sub: P.emp.nome || '', linkAlt: `https://meet.jit.si/nexum-${e.salaId}`, lado, aoSair, eu: P.perfil.nome || 'Você' };
      const s = grupo ? window.abrirSalaGrupo({ ...base, eu: P.user.uid, nome: P.perfil.nome || 'Candidato', papel: 'candidato', nomeOutro: e.grupoId ? 'os outros participantes' : 'os entrevistadores' }) : window.abrirSala({ ...base, papel: 'guest' });
      let perguntou = false; un = ref.onSnapshot(sn => { const d = sn.data() || {}; if (d.transcrever && d.consentTranscr == null && !perguntou && !e.grupoId) { perguntou = true;
          const av = document.createElement('div'); av.className = 'aviso'; av.style.cssText = 'position:absolute;left:16px;right:16px;top:16px;z-index:5;color:var(--ink);background:#fff;padding:14px;border-radius:12px';
          av.innerHTML = `<b>O entrevistador pediu para transcrever a conversa</b><p style="margin:6px 0">O texto ajuda na avaliação e fica só com a empresa. ${temTranscricao() ? 'No Chrome, o áudio passa pelo serviço de voz do Google.' : 'Seu navegador não transcreve, mas o do entrevistador pode.'}</p><div class="row"><button class="btn ok sm" id="tr-sim">Autorizo</button><button class="btn sec sm" id="tr-nao">Não autorizo</button></div>`;
          $('.vids', s.el).appendChild(av);
          $('#tr-sim', av).onclick = async () => { av.remove(); await ref.update({ consentTranscr: agora() }).catch(() => { }); rec = iniciarTranscricao(ref, primeiro(P.perfil.nome) || 'Candidato'); const t = $('#tr-av', s.el); if (t) t.textContent = 'Transcrição autorizada por você.'; };
          $('#tr-nao', av).onclick = async () => { av.remove(); await ref.update({ consentTranscr: 'negado' }).catch(() => { }); const t = $('#tr-av', s.el); if (t) t.textContent = 'Você não autorizou a transcrição.'; }; } }, () => { });
      return s;
    };
    try { salaGuest = window.salaGuest; } catch (e) { }
  }

  /* ---------- lado do entrevistador (só no sistema do recrutador) ---------- */
  if (typeof S === 'undefined' || typeof salaHost !== 'function' || typeof formScorecard !== 'function') return;
  const fmtN = n => String(n).replace('.', ',');
  function abasHost(ent, a, av, pv) {
    const p = a.perfil || {}, rot = typeof questDe === 'function' ? questDe(ent.roteiroId) : null, n = typeof notas === 'function' ? notas(a) : { testes: [] };
    const ia = pv.ia, compat = ia ? (ia.compat != null ? ia.compat : ia.aderencia != null ? ia.aderencia * 10 : null) : null;
    const quem = (ent.entrevistadores || []).map(u => primeiro((S.d.users.find(x => x.id === u) || {}).nome)).filter(Boolean);
    const cand = `<div class="sl-ficha"><span class="av" style="--h:${hue(p.nome)}">${E(inic(p.nome || ent.candNome))}</span><div><h2>${E(p.nome || ent.candNome)}</h2><div class="hint">${E(ent.vagaTitulo)}${p.cidade ? ` · ${E(p.cidade)}` : ''}</div></div></div>
      <div class="sl-kv"><div><small>Triagem</small><b>${n.tri && n.tri.pct != null ? n.tri.pct + '%' : '—'}</b></div><div><small>Compatível (OLY)</small><b>${compat != null ? Math.round(compat) + '%' : '—'}</b></div><div><small>Testes</small><b>${(n.testes || []).filter(t => t.pct != null).map(t => t.pct + '%').join(', ') || '—'}</b></div><div><small>Entrevistadores</small><b style="font-size:13.5px">${E(quem.join(', ') || primeiro(S.me.nome))}</b></div></div>
      ${ia && ia.resumo ? `<h3>Resumo da OLY</h3><p style="margin:0">${E(ia.resumo)}</p>` : ''}${ia && (ia.perguntar || []).length ? `<h3>Perguntas sugeridas</h3><ul style="margin:0;padding-left:18px">${ia.perguntar.map(q => `<li>${E(q)}</li>`).join('')}</ul>` : ''}
      ${p.resumo ? `<h3>Sobre</h3><p style="white-space:pre-wrap;margin:0">${E(p.resumo)}</p>` : ''}
      ${(p.experiencias || []).length ? `<h3>Experiência</h3>${p.experiencias.map(x => `<p style="margin:0 0 8px"><b>${E(x.cargo)}</b> · ${E(x.empresa)}<br><span class="hint">${E(x.periodo || '')}</span></p>`).join('')}` : ''}
      ${(p.habilidades || []).length ? `<h3>Habilidades</h3><div class="sl-tags">${p.habilidades.map(x => `<span>${E(x)}</span>`).join('')}</div>` : ''}`;
    const perg = `<button type="button" class="btn sec" data-rot-ent="${ent.id}" style="width:100%;margin-bottom:12px">Roteiro de perguntas profissionais</button>${rot ? `<h3 style="margin-top:0">${E(rot.titulo)}</h3><p class="hint" style="margin-top:0">Anote a resposta de cada pergunta enquanto conversa.</p>${rot.perguntas.map((q, i) => campoPergunta(q, i, (av.resp || {})[q.id], 'r')).join('')}` : '<p class="hint">Esta entrevista não tem roteiro. Use o botão acima para ver perguntas prontas, ou anote em Anotações.</p>'}`;
    const rec = av.recomendacao || 'duvida';
    const aval = `<div class="sl-med"><b id="sl-media">—</b><span>Média dos critérios<br>de 1 a 5</span></div>
      ${CRITERIOS.map((c, i) => `<div class="sl-crit"><div class="lbl"><span>${E(c)}</span><span class="hint" data-crv="${i}"></span></div><div class="escala">${[1, 2, 3, 4, 5].map(k => `<label><input type="radio" name="cr${i}" value="${k}" ${(av.criterios || [])[i] === k ? 'checked' : ''} aria-label="${E(c)}: ${k}"><span>${k}</span></label>`).join('')}</div></div>`).join('')}
      <h3>Recomendação</h3><div class="sl-rec">${[['aprovar', 'Aprovar'], ['duvida', 'Em dúvida'], ['reprovar', 'Reprovar']].map(([k, t]) => `<button type="button" data-r="${k}" class="${rec === k ? 'on' : ''}">${t}</button>`).join('')}</div><select id="sc-r" hidden>${[['aprovar', 'Aprovar'], ['duvida', 'Em dúvida'], ['reprovar', 'Reprovar']].map(([k, t]) => `<option value="${k}" ${rec === k ? 'selected' : ''}>${t}</option>`).join('')}</select>
      <h3>Observações</h3><textarea class="inp" id="sc-o" style="width:100%;min-height:90px">${E(av.obs || '')}</textarea>
      <div class="sl-save"><button class="btn" id="sc-ok" style="width:100%">Salvar avaliação</button><p class="hint" style="margin:6px 0 0;text-align:center">${av.em ? `Salva por ${E(av.por || '')} em ${fdt(av.em)}.` : 'O candidato não vê a avaliação.'}</p></div>`;
    const nt = ((pv.notasSala || {})[ent.id] || {}).t || '';
    const notasH = `<p class="hint" style="margin-top:0">Só a equipe vê. Salva sozinho enquanto você escreve.</p><textarea class="sl-notas" id="sl-nt" placeholder="Pontos fortes, dúvidas, combinados…">${E(nt)}</textarea><div class="row" style="margin-top:8px;gap:8px;align-items:center"><button type="button" class="btn sec sm" id="sl-mk">Marcar o minuto</button><span class="hint" id="sl-nts"></span></div>`;
    return [{ k: 'cand', t: 'Candidato', html: cand }, { k: 'perg', t: 'Roteiro', html: perg }, { k: 'aval', t: 'Avaliação', html: aval }, { k: 'notas', t: 'Notas', html: notasH }, { k: 'tr', t: 'Transcrição', html: '<div id="sl-trbox"></div>' }];
  }
  window.salaHost = function (ent) {
    if (!ent) return; const pv = privDe(ent.appId), av = (pv.entrevistas || {})[ent.id] || {}, a = S.d.apps.find(x => x.id === ent.appId) || { perfil: {} }, ref = sub(S.eid, 'salas').doc(ent.salaId), grupo = (ent.entrevistadores || []).length > 1 || !!ent.grupoId, entsG = ent.grupoId ? S.d.ent.filter(x => x.grupoId === ent.grupoId) : [ent];
    const abas = abasHost(ent, a, av, pv), quando = ent.inicio ? `${fdt(ent.inicio)}${ent.duracao ? ` · ${ent.duracao} min` : ''}` : '';
    let parar = null; const aoSair = () => { if (parar) parar(); ref.set({ hostOn: false }, { merge: true }).catch(() => { }); if (S.pend) { S.pend = false; render(); } };
    const base = { ref, papel: grupo ? 'rh' : 'host', titulo: ent.grupoId ? `Entrevista em grupo · ${entsG.length} candidatos` : `Entrevista com ${ent.candNome}`, sub: [ent.vagaTitulo, quando].filter(Boolean).join(' · '), nomeOutro: ent.grupoId ? 'os candidatos' : ent.candNome, linkAlt: `https://meet.jit.si/nexum-${ent.salaId}`, abas, aoSair };
    const s = grupo ? abrirSalaGrupo({ ...base, eu: S.user.uid, nome: S.me.nome }) : abrirSala({ ...base, eu: S.me.nome });
    ref.set({ hostOn: true, hostEm: agora(), hostNome: S.me.nome }, { merge: true }).catch(() => { });
    const el = s.el;
    /* avaliação: média ao vivo e recomendação em botões */
    let atual = ent;
    const ligarAval = () => { const media = () => { const v = CRITERIOS.map((_, i) => +(($(`[name=cr${i}]:checked`, el) || {}).value || 0)).filter(Boolean); $('#sl-media', el).textContent = v.length ? fmtN(Math.round(v.reduce((x, y) => x + y, 0) / v.length * 10) / 10) : '—'; };
      $$('[name^=cr]', el).forEach(i => i.addEventListener('change', media)); media();
      $$('.sl-rec button', el).forEach(b => b.onclick = () => { $$('.sl-rec button', el).forEach(x => x.classList.toggle('on', x === b)); $('#sc-r', el).value = b.dataset.r; });
      $('#sc-ok', el).onclick = () => salvarScorecard(atual, el); };
    ligarAval();
    if (entsG.length > 1) { const sel = `<div class="sl-gsel" style="position:sticky;top:0;z-index:2;display:flex;gap:8px;align-items:center;margin-bottom:12px;background:#F5F8FF;border:1px solid #D6E2FF;border-radius:12px;padding:8px 10px"><b style="font-size:13px;white-space:nowrap">Avaliando</b><select class="inp sl-gs" aria-label="Candidato que está sendo avaliado" style="flex:1;min-height:34px">${entsG.map(x => `<option value="${x.id}">${E(x.candNome)}</option>`).join('')}</select></div>`;
      const pinta = id => { atual = entsG.find(x => x.id === id) || ent; const ax = S.d.apps.find(x => x.id === atual.appId) || { perfil: {} }, px = privDe(atual.appId), avx = (px.entrevistas || {})[atual.id] || {}, ab = abasHost(atual, ax, avx, px);
        ['perg', 'aval'].forEach(k => { const pane = $(`[data-pa="${k}"]`, el); if (pane) pane.innerHTML = sel + ab.find(x => x.k === k).html; });
        const cp = $('[data-pa="cand"]', el); if (cp) cp.innerHTML = `<p class="hint" style="margin-top:0">Entrevista em grupo com ${entsG.length} candidatos. Escolha em Avaliação quem você está avaliando.</p>` + entsG.map(x => { const ax2 = S.d.apps.find(y => y.id === x.appId) || { perfil: {} }; return abasHost(x, ax2, {}, privDe(x.appId))[0].html; }).join('<hr style="border:0;border-top:1px solid #EAECF0;margin:16px 0">');
        $$(".sl-gs", el).forEach(s2 => { s2.value = atual.id; s2.onchange = () => pinta(s2.value); }); ligarAval(); };
      pinta(ent.id); }
    /* anotações: salvam sozinhas na ficha (priv), só a equipe vê */
    const nt = $('#sl-nt', el), nts = $('#sl-nts', el); let tmo = 0, t0 = Date.now();
    const salvarNt = async () => { try { for (const x of entsG) await sub(S.eid, 'priv').doc(x.appId).set({ notasSala: { [x.id]: { t: nt.value, por: S.me.nome, em: agora() } } }, { merge: true }); nts.textContent = `Salvo às ${fhm(agora())}`; } catch (e) { nts.textContent = 'Não foi possível salvar. Copie o texto antes de sair.'; } };
    nt.oninput = () => { nts.textContent = 'Salvando…'; clearTimeout(tmo); tmo = setTimeout(salvarNt, 900); };
    $('#sl-mk', el).onclick = () => { const tx = $('#sl-tm', el), m = tx && tx.textContent !== '00:00' ? tx.textContent : (() => { const d = Math.floor((Date.now() - t0) / 1000); return `${String(Math.floor(d / 60)).padStart(2, '0')}:${String(d % 60).padStart(2, '0')}`; })(); nt.value += `${nt.value && !nt.value.endsWith('\n') ? '\n' : ''}[${m}] `; nt.focus(); nt.dispatchEvent(new Event('input')); };
    /* transcrição: o mesmo painel de antes, dentro da aba */
    try { parar = painelTranscricao(el, ref, ent); const lado = $('.lado', el), box = lado && lado.lastElementChild; if (box && box.tagName === 'SECTION') { box.style.cssText = ''; const h = box.querySelector('h3'); if (h) h.remove(); $('#sl-trbox', el).appendChild(box); } } catch (e) { console.warn(e); }
    log(`Entrou na sala de entrevista com ${ent.candNome}`);
    return s;
  };
  try { salaHost = window.salaHost; } catch (e) { }
})();
