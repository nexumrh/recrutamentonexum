/* =====================================================================
   NEXUM Recrutamento: visual profissional com janelas e novidades (21/12/2026)
   - Visual sério e limpo (letra Inter, tons neutros, cartões e tabelas enxutos).
   - Vaga em janela: funil arrastável da vaga (Inscritos, Triagem, Teste,
     Entrevista, Proposta, Contratado), lista com comparação, talentos do
     banco que combinam e relatório da vaga.
   - Ficha do candidato em janela com linha do tempo (etapas, conversas,
     entrevistas, testes, OLY, comentários e notas da sala).
   - Comparar 2 ou 3 candidatos lado a lado.
   - Agendar com os horários livres da agenda, ou mandar opções para o
     candidato escolher pelo link.
   - Relatórios: tempo para contratar, origem dos candidatos e onde desistem.
   Usa as mesmas gravações que as telas já faziam; não muda regras nem servidor.
   Para voltar como era: apague a linha <script src="rs-pro-21dez.js..."> do index.html.
   ===================================================================== */
(function () {
  'use strict';
  if (typeof S === 'undefined' || typeof render !== 'function' || typeof modal !== 'function') return;
  const low = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const plural = (n, s, p) => `${n} ${n === 1 ? s : (p || s + 's')}`;
  const fN = n => String(n).replace('.', ',');
  const dias = (a, b) => Math.max(0, Math.round((new Date(b || Date.now()) - new Date(a)) / 86400000));
  const SV = (d, w = 18) => `<svg viewBox="0 0 24 24" width="${w}" height="${w}" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const IC = {
    x: '<path d="M6 6l12 12M18 6 6 18"/>', funil: '<path d="M3 4h18l-7 9v6l-4 2v-8z"/>', lista: '<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>',
    estrela: '<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/>', graf: '<path d="M3 3v18h18"/><path d="M7 15l4-4 3 3 5-6"/>',
    editar: '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>', link: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
    comparar: '<rect x="3" y="4" width="7" height="16" rx="1.5"/><rect x="14" y="4" width="7" height="16" rx="1.5"/>', cal: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
    msg: '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>', video: '<rect x="2.5" y="6" width="13" height="12" rx="2"/><path d="M15.5 10.5 21 7.5v9l-5.5-3"/>',
    seta: '<path d="M5 12h14M13 6l6 6-6 6"/>', ok: '<path d="M20 6 9 17l-5-5"/>', teste: '<path d="M9 4h6"/><rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 11l2 2 4-4"/>',
    ia: '<path d="M12 3l1.8 4.7L18.5 9l-4.7 1.8L12 15.5l-1.8-4.7L5.5 9l4.7-1.3z"/><path d="M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z"/>', nota: '<path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/><path d="M14 3v6h6M8 13h8M8 17h5"/>',
    pessoa: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>', relogio: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>', mais: '<circle cx="5" cy="12" r="1.3"/><circle cx="12" cy="12" r="1.3"/><circle cx="19" cy="12" r="1.3"/>',
    whats: '<path d="M3 21l1.6-4.6A8.5 8.5 0 1 1 8 19.6z"/><path d="M9 9.5c.3 1.6 1.9 3.6 4.5 4.6l1.2-1.2 2 .8c-.2 1-1 1.8-2.1 1.8C11 15.5 8.5 13 8.5 9.4c0-1 .8-1.9 1.8-2.1l.8 2z"/>', mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
    bandeira: '<path d="M4 21V4M4 4h12l-2 4 2 4H4"/>', desce: '<path d="m6 9 6 6 6-6"/>', sino: '<path d="M6 8a6 6 0 1 1 12 0c0 7 3 8 3 8H3s3-1 3-8"/>', busca: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>'
  };
  const ic = (k, w) => SV(IC[k] || '', w);

  /* ---------------- visual ---------------- */
  const css = `
body.pro21{--paper:#F6F7F9;--bg:#F6F7F9;--line:#E4E7EC;--line2:#F0F2F5;--ink:#101828;--ink2:#475467;--ink3:#667085;--mut:#667085;--pri:#1A5CFF;--pri-d:#1249D6;--pri-s:#EEF3FF;--sh20:0 1px 2px rgba(16,24,40,.05);--r:12px;--rs:8px;
  --f-txt:Inter,ui-sans-serif,system-ui,-apple-system,'Segoe UI',sans-serif;--f-disp:Inter,ui-sans-serif,system-ui,-apple-system,'Segoe UI',sans-serif;font-size:14px;-webkit-font-smoothing:antialiased}
html[data-tema=escuro] body.pro21{--paper:#0B1120;--bg:#0B1120;--line:#1F2A44;--line2:#172036;--ink:#E6EAF2;--ink2:#AEB8CC;--ink3:#8893A9;--pri-s:#16244A}
body.pro21,body.pro21 button,body.pro21 input,body.pro21 select,body.pro21 textarea{font-family:var(--f-txt)}
body.pro21 h1,body.pro21 h2,body.pro21 h3{letter-spacing:-.01em}
@media (min-width:901px){body.pro21 .app{grid-template-columns:240px 1fr!important}body.pro21.m20-curto .app{grid-template-columns:72px 1fr!important}body.pro21 .top{padding:14px 28px 0!important}body.pro21 #view{padding:20px 28px 56px!important}}
body.pro21 .side{background:#0B1530!important;padding:16px 10px 12px!important}
body.pro21 .side .nav button{font-size:14px!important;font-weight:500;min-height:38px;padding:8px 12px!important;border-radius:8px!important}
body.pro21 .side .nav button.on{background:rgba(255,255,255,.10)!important;box-shadow:inset 3px 0 0 #4C82FF!important;color:#fff!important}
body.pro21 .side .nav button svg{width:18px!important;height:18px!important;flex-basis:18px!important}
body.pro21 .top{background:var(--paper)!important;border-bottom:0}
body.pro21 .top h1{font-size:22px!important;font-weight:600!important;letter-spacing:-.02em}
body.pro21 #t-sub{font-size:13.5px!important;color:var(--ink3)!important}
body.pro21 .t20-b{height:38px;border-radius:8px;font-size:13.5px;font-weight:500}
@media (min-width:901px){body.pro21 .t20-k{min-width:280px}}
body.pro21 .sub20{margin-top:10px}body.pro21 .sub20 button{font-size:14px;font-weight:500;min-height:40px;padding:8px 12px 10px}
body.pro21 .panel{border-radius:12px!important;border:1px solid var(--line)!important;box-shadow:var(--sh20)!important;padding:18px 20px}
body.pro21 .panel h2{font-size:16px;font-weight:600}body.pro21 .panel h3{font-size:14.5px;font-weight:600}
body.pro21 .btn{min-height:36px;border-radius:8px!important;font-size:13.5px;font-weight:600;padding:0 14px;box-shadow:none}
body.pro21 .btn.sm{min-height:32px;font-size:13px;padding:0 11px}
body.pro21 .btn.sec{background:var(--card,#fff);border:1px solid #D0D5DD;color:#344054}
html[data-tema=escuro] body.pro21 .btn.sec{border-color:var(--line);color:var(--ink)}
body.pro21 .btn.sec:hover{background:#F9FAFB}
body.pro21 .pill{border-radius:6px;font-size:12px;font-weight:500;padding:2px 8px}
body.pro21 .inp{border-radius:8px;border-color:#D0D5DD;min-height:38px;font-size:14px}
body.pro21 .inp:focus{border-color:var(--pri);box-shadow:0 0 0 3px rgba(26,92,255,.14);outline:0}
body.pro21 .tbl-wrap{border-radius:12px!important;border:1px solid var(--line);box-shadow:var(--sh20)!important}
body.pro21 .tbl-wrap th{font-size:12px;font-weight:500;color:var(--ink3);background:#F9FAFB;text-transform:none;letter-spacing:0}
html[data-tema=escuro] body.pro21 .tbl-wrap th{background:#111A2E}
body.pro21 .tbl-wrap td{font-size:14px;padding-top:12px;padding-bottom:12px}
body.pro21 .tbl-wrap tbody tr:hover td{background:#FAFBFC}
html[data-tema=escuro] body.pro21 .tbl-wrap tbody tr:hover td{background:#111A2E}
body.pro21 .k20 button{border-radius:12px;padding:14px 16px}body.pro21 .k20 b{font-size:26px;font-weight:600}
body.pro21 .kcol{border-radius:12px!important}body.pro21 .kcard{border-radius:10px!important}
/* janelas */
body.pro21 #modal-root .ov{background:rgba(16,24,40,.45);backdrop-filter:blur(3px);padding:6vh 16px}
body.pro21 .modal{border-radius:14px!important;box-shadow:0 24px 48px -12px rgba(16,24,40,.25)!important;border:1px solid var(--line);overflow:hidden;animation:pro21in .16s ease-out}
@keyframes pro21in{from{opacity:0;transform:translateY(8px) scale(.99)}to{opacity:1;transform:none}}
body.pro21 .modal-h{padding:18px 22px 14px!important;border-bottom:1px solid var(--line)!important;align-items:center}
body.pro21 .modal-h h3,body.pro21 .modal-h h2{font-size:17px!important;font-weight:600!important;letter-spacing:-.01em}
body.pro21 .modal-h .x{width:34px;height:34px;border-radius:8px;display:grid;place-items:center;color:var(--ink3);font-size:0}
body.pro21 .modal-h .x:hover{background:var(--line2)}body.pro21 .modal-h .x svg{width:18px;height:18px}
body.pro21 .modal-b{padding:20px 22px!important}
body.pro21 .modal-f{padding:14px 22px!important;background:#F9FAFB;border-top:1px solid var(--line)!important;gap:8px}
html[data-tema=escuro] body.pro21 .modal-f{background:#0F172A}
body.pro21 .modal .fld label,body.pro21 .modal .lbl{font-size:13px;font-weight:500;color:#344054}
html[data-tema=escuro] body.pro21 .modal .fld label,html[data-tema=escuro] body.pro21 .modal .lbl{color:var(--ink2)}
/* ficha do candidato */
body.pro21 #modal-root .ov.gav20 .modal{border-radius:16px 0 0 16px!important;max-width:min(920px,96vw)}
body.pro21 .p21-fh{display:flex;align-items:center;gap:14px;flex:1;min-width:0}
body.pro21 .p21-av{width:44px;height:44px;border-radius:50%;display:grid;place-items:center;color:#fff;font-weight:600;font-size:15px;background:hsl(var(--h,220) 45% 45%);flex:0 0 auto}
body.pro21 .p21-av.sm{width:30px;height:30px;font-size:12px}
body.pro21 .p21-fh h3 .av{display:none!important}body.pro21 .p21-fh .t{min-width:0}body.pro21 .p21-fh .t h3{margin:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
body.pro21 .p21-fh .t span{display:block;font-size:13px;color:var(--ink3);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
body.pro21 .p21-qa{display:flex;gap:6px;margin-right:6px}
body.pro21 .p21-qa a,body.pro21 .p21-qa button{width:34px;height:34px;border-radius:8px;border:1px solid var(--line);display:grid;place-items:center;color:var(--ink2);background:var(--card,#fff);cursor:pointer}
body.pro21 .p21-qa a:hover,body.pro21 .p21-qa button:hover{border-color:var(--pri);color:var(--pri)}
body.pro21 .p21-mais{position:relative}
body.pro21 .p21-menu{position:absolute;bottom:calc(100% + 6px);left:0;background:var(--card,#fff);border:1px solid var(--line);border-radius:10px;box-shadow:0 16px 32px -8px rgba(16,24,40,.2);padding:6px;min-width:250px;z-index:5;display:grid}
body.pro21 .p21-menu[hidden]{display:none}
body.pro21 .p21-menu .btn{justify-content:flex-start;border:0!important;background:none!important;color:var(--ink)!important;font-weight:500;width:100%;min-height:36px}
body.pro21 .p21-menu .btn:hover{background:var(--line2)!important}
body.pro21 .p21-menu select{width:100%!important}
/* linha do tempo */
.p21-tlf{display:flex;gap:6px;flex-wrap:wrap;margin-bottom:14px}
.p21-tlf button{border:1px solid var(--line);background:var(--card,#fff);border-radius:999px;padding:5px 12px;font-size:13px;font-weight:500;color:var(--ink2);cursor:pointer}
.p21-tlf button.on{background:var(--ink);color:#fff;border-color:var(--ink)}
html[data-tema=escuro] .p21-tlf button.on{background:var(--pri);border-color:var(--pri)}
.p21-tl{list-style:none;margin:0;padding:0;position:relative}
.p21-tl:before{content:"";position:absolute;left:15px;top:6px;bottom:6px;width:2px;background:var(--line)}
.p21-tl li{position:relative;display:grid;grid-template-columns:32px 1fr;gap:12px;padding:0 0 16px}
.p21-tl .i{width:32px;height:32px;border-radius:50%;display:grid;place-items:center;background:var(--card,#fff);border:1px solid var(--line);color:var(--ink3);z-index:1}
.p21-tl .i svg{width:15px;height:15px}
.p21-tl li[data-k=conversa] .i{color:#1A5CFF;border-color:#C7D7FE;background:#EEF3FF}.p21-tl li[data-k=entrevista] .i{color:#B54708;border-color:#FEDF89;background:#FFFAEB}
.p21-tl li[data-k=decisao] .i{color:#027A48;border-color:#A6F4C5;background:#ECFDF3}.p21-tl li[data-k=ia] .i{color:#6941C6;border-color:#D9D6FE;background:#F4F3FF}
.p21-tl .c{padding-top:5px;min-width:0}.p21-tl .c b{font-weight:600;font-size:14px}.p21-tl .c small{display:block;color:var(--ink3);font-size:12.5px;margin-top:1px}
.p21-tl .c p{margin:6px 0 0;background:var(--line2);border-radius:10px;padding:8px 12px;font-size:13.5px;white-space:pre-wrap;word-break:break-word}
.p21-tl li[data-de=cand] .c p{background:#EEF3FF}
html[data-tema=escuro] .p21-tl li[data-de=cand] .c p{background:#16244A}
/* vaga em janela */
.p21-ov{position:fixed;inset:0;z-index:62;background:rgba(16,24,40,.45);backdrop-filter:blur(3px);display:flex;justify-content:center;align-items:stretch;padding:24px}
.p21-w{background:var(--paper);border-radius:16px;width:min(1400px,100%);display:flex;flex-direction:column;overflow:hidden;box-shadow:0 24px 48px -12px rgba(16,24,40,.3);animation:pro21in .16s ease-out;border:1px solid var(--line)}
.p21-wh{background:var(--card,#fff);border-bottom:1px solid var(--line);padding:16px 22px 0}
.p21-wt{display:flex;align-items:flex-start;gap:14px;flex-wrap:wrap}
.p21-wt .t{flex:1;min-width:240px}.p21-wt h2{margin:0;font-size:20px;font-weight:600;letter-spacing:-.02em}
.p21-wt .m{display:flex;flex-wrap:wrap;gap:6px 14px;margin-top:6px;color:var(--ink3);font-size:13px}
.p21-wt .m span{display:inline-flex;align-items:center;gap:5px}.p21-wt .m svg{width:14px;height:14px}
.p21-wa{display:flex;gap:8px;flex-wrap:wrap;align-items:center}
.p21-x{width:36px;height:36px;border-radius:8px;border:0;background:none;color:var(--ink3);display:grid;place-items:center;cursor:pointer}.p21-x:hover{background:var(--line2)}
.p21-tabs{display:flex;gap:4px;margin-top:12px;overflow-x:auto}
.p21-tabs button{border:0;background:none;padding:10px 12px 11px;font:500 14px var(--f-txt);color:var(--ink3);border-bottom:2px solid transparent;cursor:pointer;display:inline-flex;align-items:center;gap:7px;white-space:nowrap}
.p21-tabs button.on{color:var(--pri);border-bottom-color:var(--pri)}.p21-tabs button svg{width:16px;height:16px}
.p21-tabs .c{background:var(--line2);color:var(--ink2);border-radius:999px;font-size:12px;padding:0 7px}
.p21-wb{flex:1;overflow:auto;padding:18px 22px 26px}
.p21-kb{display:grid;grid-auto-flow:column;grid-auto-columns:minmax(200px,1fr);gap:12px;align-items:start;min-height:100%}
.p21-col{background:var(--line2);border-radius:12px;display:flex;flex-direction:column;max-height:calc(100vh - 230px);min-height:200px;border:1px solid transparent;transition:border-color .12s,background .12s}
html[data-tema=escuro] .p21-col{background:#0F182C}
.p21-col.drop{border-color:var(--pri);background:var(--pri-s)}
.p21-ch{display:flex;align-items:center;gap:8px;padding:12px 12px 8px;font-size:13.5px;font-weight:600}
.p21-ch i{width:8px;height:8px;border-radius:50%;background:var(--c)}.p21-ch .n{color:var(--ink3);font-weight:500}
.p21-ch .h{margin-left:auto;color:var(--ink3);font-weight:400;font-size:12px}
.p21-cl{padding:0 8px 10px;overflow-y:auto;display:grid;gap:8px;align-content:start;flex:1}
.p21-cd{background:var(--card,#fff);border:1px solid var(--line);border-radius:10px;padding:10px 12px;cursor:grab;display:grid;gap:8px;position:relative;box-shadow:0 1px 2px rgba(16,24,40,.04)}
.p21-cd:hover{border-color:#B2C5FF}.p21-cd.arr{opacity:.45}
.p21-cd .tp{display:flex;gap:10px;align-items:center;min-width:0;padding-right:20px}.p21-cd .tp b{font-size:14px;font-weight:600;line-height:1.25;flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.p21-cd .ck{position:absolute;right:10px;top:10px;width:16px;height:16px;accent-color:var(--pri)}
.p21-cd .ch{display:flex;flex-wrap:wrap;gap:4px}
.p21-sc{font-size:11.5px;font-weight:600;border-radius:5px;padding:1px 6px;background:var(--line2);color:var(--ink2)}
.p21-sc.g{background:#ECFDF3;color:#027A48}.p21-sc.y{background:#FFFAEB;color:#B54708}.p21-sc.r{background:#FEF3F2;color:#B42318}
html[data-tema=escuro] .p21-sc.g{background:#0B2E22;color:#6CE9A6}html[data-tema=escuro] .p21-sc.y{background:#33270E;color:#FEC84B}html[data-tema=escuro] .p21-sc.r{background:#3A1620;color:#FDA29B}
.p21-cd .ft{display:flex;justify-content:space-between;gap:8px;font-size:12px;color:var(--ink3);white-space:nowrap}.p21-cd .ft span:last-child{overflow:hidden;text-overflow:ellipsis}.p21-cd .ft .w{color:#B42318;font-weight:500}
.p21-mvs{display:none}@media (hover:none),(max-width:900px){.p21-mvs{display:block}}
.p21-vz{color:var(--ink3);font-size:13px;text-align:center;padding:18px 8px;border:1px dashed var(--line);border-radius:10px}
.p21-bar{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:14px}
.p21-bar .sp{flex:1}
.p21-w{position:relative}.p21-sel{position:absolute;left:50%;transform:translateX(-50%);bottom:20px;width:max-content;max-width:100%;background:#101828;color:#fff;border-radius:12px;padding:8px 8px 8px 16px;display:flex;align-items:center;gap:10px;box-shadow:0 12px 30px rgba(16,24,40,.3);font-size:14px;z-index:3}
.p21-sel[hidden]{display:none}.p21-sel .btn.sec{background:#fff;color:#101828}
.p21-kp{display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:12px;margin-bottom:16px}
.p21-kp div{background:var(--card,#fff);border:1px solid var(--line);border-radius:12px;padding:14px 16px}
.p21-kp small{display:block;color:var(--ink3);font-size:13px}.p21-kp b{display:block;font-size:24px;font-weight:600;letter-spacing:-.02em;margin-top:2px}
.p21-kp span{font-size:12.5px;color:var(--ink3)}
.p21-g2{display:grid;grid-template-columns:repeat(auto-fit,minmax(340px,1fr));gap:14px}
.p21-hb{display:grid;grid-template-columns:minmax(110px,170px) 1fr auto;gap:10px;align-items:center;font-size:13.5px;margin:8px 0}
.p21-hb .tr{height:10px;background:var(--line2);border-radius:999px;overflow:hidden;position:relative}
.p21-hb .tr i{position:absolute;left:0;top:0;bottom:0;background:var(--c,#1A5CFF);border-radius:999px}
.p21-hb .tr i.b{background:#12B76A;opacity:.95}
.p21-hb .v{color:var(--ink2);font-variant-numeric:tabular-nums;white-space:nowrap}
.p21-tal{display:grid;gap:10px}
.p21-tc{background:var(--card,#fff);border:1px solid var(--line);border-radius:12px;padding:14px 16px;display:grid;grid-template-columns:auto 1fr auto;gap:14px;align-items:center}
.p21-tc .t b{font-weight:600}.p21-tc .t span{display:block;color:var(--ink3);font-size:13px}
.p21-tc .ok{font-size:12px;color:#027A48;display:inline-flex;align-items:center;gap:4px}.p21-tc .no{font-size:12px;color:var(--ink3)}
/* comparar */
.p21-cmp{display:grid;gap:0;border:1px solid var(--line);border-radius:12px;overflow:hidden;background:var(--card,#fff)}
.p21-cmp .r{display:grid;grid-template-columns:180px repeat(var(--n),minmax(0,1fr));border-top:1px solid var(--line)}
.p21-cmp .r:first-child{border-top:0}
.p21-cmp .r>div{padding:10px 14px;font-size:13.5px;border-left:1px solid var(--line);min-width:0;word-break:break-word}
.p21-cmp .r>div:first-child{border-left:0;color:var(--ink3);font-size:13px;background:#F9FAFB}
html[data-tema=escuro] .p21-cmp .r>div:first-child{background:#0F172A}
.p21-cmp .r>div.best{background:#ECFDF3;font-weight:600}
html[data-tema=escuro] .p21-cmp .r>div.best{background:#0B2E22}
.p21-cmp .hd>div{display:grid;gap:6px;justify-items:start;padding:14px}
/* agenda com horários livres */
.p21-ag{border:1px solid var(--line);border-radius:12px;padding:14px;margin-bottom:16px;background:var(--card,#fff)}
.p21-ag .hd{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:10px}.p21-ag .hd b{flex:1;font-weight:600}
.p21-dias{display:flex;gap:6px;overflow-x:auto;padding-bottom:4px;margin-bottom:10px}
.p21-dias button{border:1px solid var(--line);background:var(--card,#fff);border-radius:10px;padding:6px 10px;min-width:62px;cursor:pointer;display:grid;justify-items:center;color:var(--ink2)}
.p21-dias button small{font-size:11.5px;text-transform:capitalize}.p21-dias button b{font-size:16px;font-weight:600;color:var(--ink)}
.p21-dias button.on{border-color:var(--pri);background:var(--pri-s)}.p21-dias button.on b{color:var(--pri)}
.p21-hs{display:grid;grid-template-columns:repeat(auto-fill,minmax(76px,1fr));gap:6px}
.p21-hs button{height:36px;border:1px solid var(--line);border-radius:8px;background:var(--card,#fff);font:500 13.5px var(--f-txt);color:var(--ink);cursor:pointer;font-variant-numeric:tabular-nums}
.p21-hs button:hover:not(:disabled){border-color:var(--pri);color:var(--pri)}
.p21-hs button:disabled{background:var(--line2);color:var(--ink3);text-decoration:line-through;cursor:not-allowed;border-color:transparent}
.p21-hs button.on{background:var(--pri);border-color:var(--pri);color:#fff}
.p21-modo{display:inline-flex;border:1px solid var(--line);border-radius:8px;overflow:hidden}
.p21-modo button{border:0;background:var(--card,#fff);padding:6px 12px;font:500 13px var(--f-txt);color:var(--ink2);cursor:pointer}
.p21-modo button.on{background:var(--ink);color:#fff}
html[data-tema=escuro] .p21-modo button.on{background:var(--pri)}
/* vagas e painel */
body.pro21 tr.vg20-r{cursor:pointer}
.p21-vl{display:grid;gap:8px}
.p21-vr{display:grid;grid-template-columns:1fr 220px 110px auto;gap:16px;align-items:center;background:var(--card,#fff);border:1px solid var(--line);border-radius:12px;padding:12px 16px;cursor:pointer}
.p21-vr:hover{border-color:#B2C5FF}.p21-vr b{font-weight:600}.p21-vr span.h{display:block;color:var(--ink3);font-size:12.5px}
.p21-mf{display:flex;height:8px;border-radius:999px;overflow:hidden;background:var(--line2)}.p21-mf i{display:block}
body.pro21:has(.p21-ov) #sup-b,body.pro21:has(#modal-root .ov) #sup-b{display:none!important}
@media (max-width:900px){
  .p21-ov{padding:0}.p21-w{border-radius:0}.p21-wh{padding:12px 14px 0}.p21-wb{padding:14px}
  .p21-kb{grid-auto-columns:84%;scroll-snap-type:x mandatory}.p21-col{scroll-snap-align:start;max-height:none}
  .p21-vr{grid-template-columns:1fr auto}.p21-vr .mf,.p21-vr .n{display:none}
  .p21-cmp{overflow-x:auto}.p21-cmp .r{grid-template-columns:120px repeat(var(--n),minmax(150px,1fr))}
  .p21-tc{grid-template-columns:auto 1fr}.p21-tc>.a{grid-column:1/-1}
  body.pro21 #modal-root .ov.gav20 .modal{border-radius:0!important}
  .p21-qa{display:none!important}
}`;
  if (!document.getElementById('p21-css')) {
    document.head.insertAdjacentHTML('beforeend', `<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap"><style id="p21-css">${css}</style>`);
  }
  document.body.classList.add('pro21');

  /* ---------------- janelas: cabeçalho e botão fechar com ícone ---------------- */
  { const _m = modal; modal = function (titulo, corpo, o = {}) { const m = _m.apply(this, arguments); try { const x = m && $('.modal-h .x', m); if (x) x.innerHTML = ic('x'); if (o.sub) $('.modal-h h3', m).insertAdjacentHTML('afterend', `<p class="hint" style="margin:2px 0 0">${esc(o.sub)}</p>`); } catch (e) { } return m; }; }
  const ed = () => typeof ehEditor === 'function' && ehEditor();

  /* ---------------- dados de cada candidato ---------------- */
  const compatDe = pv => { const ia = pv && pv.ia; if (!ia) return null; if (ia.compat != null) return Math.round(ia.compat); return ia.aderencia != null ? ia.aderencia * 10 : null; };
  const cor = (v, ok, md) => v == null ? '' : v >= ok ? 'g' : v >= md ? 'y' : 'r';
  function resumo(a) {
    const pv = privDe(a.id), n = notas(a), c = compatDe(pv), tri = n.tri && n.tri.pct != null ? n.tri.pct : null, tst = (n.testes || []).filter(t => t.pct != null).map(t => t.pct), ent = n.ent || null;
    const resp = (a.triagem && a.triagem.perguntas || []).map(q => [low(q.texto), (a.triagem.respostas || {})[q.id], q]);
    const achar = re => { const r = resp.find(([t]) => re.test(t)); if (!r || r[1] == null || r[1] === '') return null; const [, v, q] = r; if (q.tipo === 'simnao') return +v === 0 ? 'Sim' : 'Não'; if (Array.isArray(v)) return v.map(i => (q.opcoes || [])[i]).join(', '); if (['unica'].includes(q.tipo)) return (q.opcoes || [])[v] || String(v); return String(v); };
    return { pv, n, compat: c, tri, testes: tst, ent, nota: pv.nota || null, pret: (a.perfil || {}).pretensao || achar(/pretens|salari|quanto .*ganhar/), disp: (a.perfil || {}).disponibilidade || achar(/disponib|horario|sabado|domingo|turno|escala/), rec: Object.values(pv.entrevistas || {}).map(x => x.recomendacao).filter(Boolean).pop() || null };
  }
  const chips = r => `${r.compat != null ? `<span class="p21-sc ${cor(r.compat, 70, 50)}" title="Compatível com a vaga, segundo a OLY">OLY ${r.compat}%</span>` : ''}${r.tri != null ? `<span class="p21-sc ${cor(r.tri, 70, 50)}" title="Triagem">Triagem ${r.tri}%</span>` : ''}${r.testes.length ? `<span class="p21-sc ${cor(Math.max(...r.testes), 70, 50)}" title="Teste">Teste ${Math.max(...r.testes)}%</span>` : ''}${r.ent ? `<span class="p21-sc ${cor(r.ent, 4, 3)}" title="Média da entrevista">Entrevista ${fN(r.ent)}</span>` : ''}`;
  const av = (nome, sm) => `<span class="p21-av ${sm ? 'sm' : ''}" style="--h:${hueNome(nome)}" aria-hidden="true">${esc(iniciaisN(nome))}</span>`;

  /* ---------------- colunas do funil da vaga ---------------- */
  const COLS = [['inscrito', 'Inscritos', 'var(--e-inscrito,#667085)'], ['triagem', 'Triagem', 'var(--e-triagem,#4F46E5)'], ['teste', 'Teste', 'var(--e-teste,#7C3AED)'], ['entrevista', 'Entrevista', 'var(--e-entrevista,#D97706)'], ['proposta', 'Proposta', '#0E9384'], ['contratado', 'Contratado', 'var(--e-aprovado,#12B76A)']];
  function colsDaVaga(v) { const ex = typeof extrasVaga === 'function' ? extrasVaga(v) || [] : []; const l = COLS.slice(); if (ex.length) l.splice(3, 0, ...ex.map(x => [x.k, x.t, '#475467'])); return l; }
  function colDe(a, ks) { const e = etapaV(a); if (e === 'aprovado') return 'contratado'; if (final(a)) return null; if (a.proposta && (!a.propostaResp || a.propostaResp.status !== 'recusada')) return 'proposta'; return ks.includes(e) ? e : 'triagem'; }
  async function moverPara(a, k) {
    if (k === 'contratado') return decidir(a, 'aprovado');
    if (k === 'proposta') { if (typeof enviarProposta === 'function') return enviarProposta(a); return toast('Envie a carta-proposta pela ficha do candidato.', true); }
    if (etapaV(a) === k && !a.proposta) return;
    try { await sub(S.eid, 'apps').doc(a.id).update({ etapa: k, etapaRot: ETAPA[k] || '', atualizadoEm: agora(), historico: [...(a.historico || []), { t: `Movido para ${ETAPA[k] || k}`, em: agora(), por: S.me.nome }] }); log(`Movido para ${ETAPA[k] || k}: ${a.perfil.nome}`); toast(`${primeiro(a.perfil.nome)} foi para ${ETAPA[k] || k}.`); }
    catch (er) { toast(msgErro(er), true); }
  }

  /* ---------------- vaga em janela ---------------- */
  const W = { vid: null, aba: 'funil', sel: new Set(), el: null };
  function abrirVaga(vid, aba) { W.vid = vid; W.aba = aba || W.aba || 'funil'; W.sel = new Set(); desenharVaga(); }
  window.abrirVaga21 = abrirVaga; window.vagaAberta21 = () => W.el ? W.vid : null;
  function fecharVaga() { if (W.el) W.el.remove(); W.el = null; W.vid = null; document.body.style.overflow = ''; }
  function appsDaVaga(v) { return S.d.apps.filter(a => a.vagaId === v.id && !a.anonimizado); }
  function desenharVaga() {
    const v = vagaDe(W.vid); if (!v.id) return fecharVaga();
    const apps = appsDaVaga(v), abertos = apps.filter(a => !final(a)), contr = apps.filter(a => etapaV(a) === 'aprovado'), tal = talentos(v);
    const st = v.status === 'fechada' ? ['Fechada', ''] : v.status === 'pausada' ? ['Pausada', 'warn'] : v.prazo && v.prazo < iso() ? ['Inscrições encerradas', 'warn'] : ['Publicada', 'ok'];
    let sc = 0; if (W.el) { const b = $('.p21-wb', W.el); sc = b ? b.scrollTop : 0; }
    if (!W.el) { W.el = document.createElement('div'); W.el.className = 'p21-ov'; document.body.appendChild(W.el); document.body.style.overflow = 'hidden';
      W.el.addEventListener('mousedown', e => { if (e.target === W.el) fecharVaga(); }); }
    const abas = [['funil', 'Funil', 'funil', abertos.length], ['lista', 'Candidatos', 'lista', apps.length], ['talentos', 'Banco de talentos', 'estrela', tal.length], ['relat', 'Relatório', 'graf', null]];
    W.el.innerHTML = `<div class="p21-w" role="dialog" aria-modal="true" aria-label="Vaga ${esc(v.titulo)}"><div class="p21-wh"><div class="p21-wt"><div class="t"><div class="row" style="gap:10px;align-items:center"><h2>${esc(v.titulo)}</h2><span class="pill ${st[1]}">${st[0]}</span></div>
        <div class="m"><span>${ic('pessoa', 14)}${esc(v.loja || 'Sem loja')}</span><span>${ic('relogio', 14)}${v.prazo ? `Inscrições até ${fd(v.prazo)}` : 'Sem prazo'}</span><span>${ic('cal', 14)}Aberta há ${plural(dias(v.criadoEm), 'dia')}</span><span>${ic('ok', 14)}${contr.length} de ${v.qtd || 1} contratado${(v.qtd || 1) > 1 ? 's' : ''}</span></div></div>
        <div class="p21-wa">${ed() ? `<button class="btn sec sm" id="w-ed">${ic('editar', 15)} Editar vaga</button>` : ''}<button class="btn sec sm" id="w-lk">${ic('link', 15)} Copiar link</button>${ed() ? `<button class="btn sm" id="w-pz">Encerrar ou prorrogar</button>` : ''}<button class="p21-x" id="w-x" aria-label="Fechar">${ic('x', 20)}</button></div></div>
        <div class="p21-tabs" role="tablist">${abas.map(([k, t, i, n]) => `<button role="tab" data-wa="${k}" class="${W.aba === k ? 'on' : ''}" aria-selected="${W.aba === k}">${ic(i, 16)}${t}${n != null ? `<span class="c">${n}</span>` : ''}</button>`).join('')}</div></div>
      <div class="p21-wb">${W.aba === 'funil' ? kanbanHtml(v, apps) : W.aba === 'lista' ? listaHtml(v, apps) : W.aba === 'talentos' ? talentosHtml(v, tal) : relatVagaHtml(v, apps)}
        <div class="p21-sel" id="w-sel" hidden><span id="w-seln"></span><button class="btn sec sm" id="w-cmp">${ic('comparar', 15)} Comparar lado a lado</button><button class="btn ghost sm" id="w-clr" style="color:#fff">Limpar</button></div></div></div>`;
    const el = W.el; $('.p21-wb', el).scrollTop = sc;
    $('#w-x', el).onclick = fecharVaga; $$('[data-wa]', el).forEach(b => b.onclick = () => { W.aba = b.dataset.wa; desenharVaga(); });
    $('#w-lk', el).onclick = () => { try { navigator.clipboard.writeText(linkPortal(v.id)); toast('Link da vaga copiado. Cole no WhatsApp ou no Instagram.'); } catch (e) { toast(linkPortal(v.id)); } };
    const be = $('#w-ed', el); if (be) be.onclick = () => formVaga(v);
    const bp = $('#w-pz', el); if (bp) bp.onclick = () => prazoVaga(v);
    const selUp = () => { const n = W.sel.size, s = $('#w-sel', el); s.hidden = !n || !['funil', 'lista'].includes(W.aba); $('#w-seln', el).textContent = n === 1 ? '1 selecionado. Marque mais 1 ou 2.' : `${n} selecionados`; $('#w-cmp', el).disabled = n < 2; };
    $$('[data-ck]', el).forEach(c => { c.checked = W.sel.has(c.dataset.ck); c.onclick = e => e.stopPropagation(); c.onchange = () => { if (c.checked) { if (W.sel.size >= 3) { c.checked = false; return toast('Compare até 3 candidatos por vez.', true); } W.sel.add(c.dataset.ck); } else W.sel.delete(c.dataset.ck); selUp(); }; });
    $('#w-cmp', el).onclick = () => comparar([...W.sel]); $('#w-clr', el).onclick = () => { W.sel.clear(); $$('[data-ck]', el).forEach(c => c.checked = false); selUp(); }; selUp();
    $$('[data-ca21]', el).forEach(c => c.onclick = e => { if (e.target.closest('input,button,a')) return; abrirCand(c.dataset.ca21); });
    $$('[data-tl]', el).forEach(b => b.onclick = () => avisarTalento(v, S.d.apps.find(a => a.id === b.dataset.tl)));
    $$('[data-tf]', el).forEach(b => b.onclick = () => abrirCand(b.dataset.tf));
    if (W.aba === 'funil' && ed()) arrastar(el, v);
    const kb = $('#w-kmv', el); if (kb) kb.onchange = null;
    $$('[data-mv21]', el).forEach(s => { s.onclick = e => e.stopPropagation(); s.onchange = () => { const a = S.d.apps.find(x => x.id === s.dataset.mv21); if (a && s.value) moverPara(a, s.value); s.value = ''; }; });
  }
  function cardHtml(a, ks, cols) {
    const r = resumo(a), d = dias(a.atualizadoEm || a.criadoEm), lim = ((S.emp || {}).sla || {})[etapaV(a)], at = lim && d > lim;
    return `<div class="p21-cd" draggable="${ed()}" data-ca21="${a.id}" data-app="${a.id}" tabindex="0" aria-label="${esc(a.perfil.nome)}"><input type="checkbox" class="ck" data-ck="${a.id}" aria-label="Selecionar para comparar">
      <div class="tp">${av(a.perfil.nome, true)}<b>${esc(typeof nomeVis === 'function' ? nomeVis(a) : a.perfil.nome)}</b></div>${chips(r) ? `<div class="ch">${chips(r)}</div>` : ''}
      <div class="ft"><span class="${at ? 'w' : ''}">${d ? plural(d, 'dia') : 'hoje'} na etapa</span><span>${esc(a.origem || '')}</span></div>
      ${ed() ? `<select class="inp p21-mvs" data-mv21="${a.id}" aria-label="Mover ${esc(a.perfil.nome)}" style="min-height:30px;font-size:12.5px;padding:0 6px"><option value="">Mover para…</option>${cols.filter(c => c[0] !== colDe(a, ks)).map(c => `<option value="${c[0]}">${esc(c[1])}</option>`).join('')}</select>` : ''}</div>`;
  }
  function kanbanHtml(v, apps) {
    const cols = colsDaVaga(v), ks = cols.map(c => c[0]), enc = apps.filter(a => final(a) && etapaV(a) !== 'aprovado');
    const por = Object.fromEntries(ks.map(k => [k, []])); apps.forEach(a => { const k = colDe(a, ks); if (k && por[k]) por[k].push(a); });
    const sla = (S.emp || {}).sla || {};
    return `<div class="p21-bar"><span class="hint">${ed() ? 'Arraste o cartão para mudar de etapa. Em Proposta, abre a carta-proposta; em Contratado, a aprovação.' : 'Funil da vaga.'} Marque 2 ou 3 cartões para comparar.</span><span class="sp"></span>${enc.length ? `<button class="btn ghost sm" data-wa="lista">${plural(enc.length, 'encerrado')} (reprovados e desistentes)</button>` : ''}</div>
      <div class="p21-kb">${cols.map(([k, t, c]) => `<section class="p21-col" data-col="${k}" style="--c:${c}" aria-label="${esc(t)}"><div class="p21-ch"><i></i>${esc(t)} <span class="n">${por[k].length}</span>${sla[k] ? `<span class="h">prazo ${sla[k]} d</span>` : ''}</div><div class="p21-cl">${por[k].sort((x, y) => (resumo(y).compat || 0) - (resumo(x).compat || 0)).map(a => cardHtml(a, ks, cols)).join('') || `<div class="p21-vz">${k === 'proposta' ? 'Arraste aqui para mandar a carta-proposta' : k === 'contratado' ? 'Arraste aqui para aprovar' : 'Ninguém nesta etapa'}</div>`}</div></section>`).join('')}</div>`;
  }
  function arrastar(el, v) {
    let arr = null; const ks = colsDaVaga(v).map(c => c[0]);
    $$('.p21-cd[draggable=true]', el).forEach(c => { c.ondragstart = e => { arr = c.dataset.app; c.classList.add('arr'); e.dataTransfer.effectAllowed = 'move'; try { e.dataTransfer.setData('text/plain', arr); } catch (x) { } }; c.ondragend = () => { c.classList.remove('arr'); $$('.p21-col', el).forEach(x => x.classList.remove('drop')); }; });
    $$('.p21-col', el).forEach(col => { col.ondragover = e => { if (!arr) return; e.preventDefault(); col.classList.add('drop'); }; col.ondragleave = e => { if (!col.contains(e.relatedTarget)) col.classList.remove('drop'); };
      col.ondrop = e => { e.preventDefault(); col.classList.remove('drop'); const a = S.d.apps.find(x => x.id === arr); arr = null; if (!a) return; const k = col.dataset.col; if (colDe(a, ks) === k) return; moverPara(a, k); }; });
  }
  function listaHtml(v, apps) {
    const l = apps.slice().sort((x, y) => { const fx = final(x) ? 1 : 0, fy = final(y) ? 1 : 0; if (fx !== fy) return fx - fy; return ((resumo(y).compat || resumo(y).tri || 0) - (resumo(x).compat || resumo(x).tri || 0)); });
    if (!l.length) return `<div class="panel empty"><b>Ninguém se inscreveu ainda</b>Copie o link da vaga e divulgue no WhatsApp e no Instagram.</div>`;
    return `<div class="tbl-wrap"><table><thead><tr><th style="width:36px"></th><th>Candidato</th><th>Etapa</th><th>OLY</th><th>Triagem</th><th>Teste</th><th>Entrevista</th><th>Origem</th><th>Inscrição</th></tr></thead><tbody>${l.map(a => { const r = resumo(a), e = etapaV(a);
      return `<tr data-ca21="${a.id}" style="cursor:pointer"><td><input type="checkbox" data-ck="${a.id}" aria-label="Selecionar ${esc(a.perfil.nome)}"></td><td><div class="row" style="gap:10px;flex-wrap:nowrap">${av(a.perfil.nome, true)}<div><b>${esc(typeof nomeVis === 'function' ? nomeVis(a) : a.perfil.nome)}</b><div class="hint">${esc(a.perfil.cidade || '')}</div></div></div></td>
        <td><span class="pill ${e === 'aprovado' ? 'ok' : ['reprovado', 'desistiu'].includes(e) ? 'bad' : a.proposta && !final(a) ? 'pri' : ''}">${a.proposta && !final(a) ? 'Proposta' : e === 'aprovado' ? 'Contratado' : esc(ETAPA[e] || e)}</span></td>
        <td>${r.compat != null ? `<span class="p21-sc ${cor(r.compat, 70, 50)}">${r.compat}%</span>` : '<span class="hint">—</span>'}</td><td>${r.tri != null ? r.tri + '%' : '<span class="hint">—</span>'}</td><td>${r.testes.length ? Math.max(...r.testes) + '%' : '<span class="hint">—</span>'}</td><td>${r.ent ? fN(r.ent) : '<span class="hint">—</span>'}</td><td class="hint">${esc(a.origem || '—')}</td><td class="hint">${fd(a.criadoEm)}</td></tr>`; }).join('')}</tbody></table></div>`;
  }
  /* banco de talentos que combina com a vaga: foi bem, não passou, e pediu aviso de vagas da área */
  function talentos(v) {
    const ult = {}; S.d.apps.forEach(a => { if (a.anonimizado || !a.candUid) return; const x = ult[a.candUid]; if (!x || (a.atualizadoEm || a.criadoEm || '') > (x.atualizadoEm || x.criadoEm || '')) ult[a.candUid] = a; });
    const naVaga = new Set(S.d.apps.filter(a => a.vagaId === v.id).map(a => a.candUid)), pal = low(v.titulo).split(/[^a-z]+/).filter(w => w.length > 3);
    return Object.values(ult).filter(a => !naVaga.has(a.candUid) && ['reprovado', 'desistiu'].includes(etapaV(a))).map(a => {
      const r = resumo(a), va = vagaDe(a.vagaId), mesmaArea = v.area && (low(va.area) === low(v.area) || (a.perfil.interesses || []).some(x => low(x) === low(v.area))), parecida = pal.some(w => low(va.titulo || a.vagaTitulo).includes(w));
      const pts = Math.max(r.compat || 0, r.tri || 0, r.testes.length ? Math.max(...r.testes) : 0, r.ent ? r.ent * 20 : 0, r.nota ? r.nota * 20 : 0);
      const consent = a.perfil.alertas !== false && (a.perfil.interesses || []).some(x => low(x) === low(v.area));
      return { a, r, pts, mesmaArea, parecida, consent, va };
    }).filter(x => (x.mesmaArea || x.parecida) && x.pts >= 60).sort((x, y) => y.pts - x.pts).slice(0, 30);
  }
  function talentosHtml(v, l) {
    if (!l.length) return `<div class="panel empty"><b>Ninguém do banco combina ainda</b>Aparecem aqui pessoas que foram bem em processos parecidos (nota da OLY, triagem, teste ou entrevista a partir de 60%) e não foram contratadas.</div>`;
    return `<p class="hint" style="margin:0 0 12px">${l.length === 1 ? '1 pessoa do banco de talentos foi bem numa vaga parecida e não foi contratada.' : `${l.length} pessoas do banco de talentos foram bem em vagas parecidas e não foram contratadas.`} Só dá para avisar quem pediu aviso de vagas de ${esc(v.area || 'esta área')} no NEXUM Vagas, como a LGPD pede. As outras você pode ver na ficha.</p>
      <div class="p21-tal">${l.map(x => `<div class="p21-tc">${av(x.a.perfil.nome)}<div class="t"><b>${esc(x.a.perfil.nome)}</b><span>${esc(x.va.titulo || x.a.vagaTitulo || '')} · ${esc(ETAPA[etapaV(x.a)] || '')} em ${fd(x.a.atualizadoEm || x.a.criadoEm)}${x.a.perfil.cidade ? ` · ${esc(x.a.perfil.cidade)}` : ''}</span><div class="ch" style="display:flex;gap:4px;margin-top:6px;flex-wrap:wrap">${chips(x.r)}${x.r.nota ? `<span class="p21-sc g">Nota ${x.r.nota}/5</span>` : ''}</div>
        ${x.consent ? `<span class="ok">${ic('ok', 13)} Pediu aviso de vagas de ${esc(v.area)}</span>` : '<span class="no">Não pediu aviso de vagas desta área</span>'}</div>
        <div class="a row" style="gap:6px;justify-content:flex-end"><button class="btn sec sm" data-tf="${x.a.id}">Ver ficha</button>${ed() ? `<button class="btn sm" data-tl="${x.a.id}" ${x.consent ? '' : 'disabled title="Só quem pediu aviso de vagas desta área"'}>Avisar da vaga</button>` : ''}</div></div>`).join('')}</div>`;
  }
  function avisarTalento(v, a) {
    if (!a) return; const t = `Olá, ${primeiro(a.perfil.nome)}! Abrimos a vaga de ${v.titulo}${v.area ? `, na área de ${v.area} que você marcou como interesse` : ''}. Lembramos de você do processo anterior. Se quiser participar, inscreva-se: ${linkPortal(v.id) + '&origem=' + encodeURIComponent('Banco de talentos')}`;
    modal(`Avisar ${a.perfil.nome}`, `<div class="fld"><label for="tl-m">Mensagem pelo portal do candidato</label><textarea class="inp" id="tl-m" style="min-height:120px">${esc(t)}</textarea></div><p class="hint" style="margin:0">A pessoa decide se quer se inscrever. Ela pediu aviso de vagas desta área no NEXUM Vagas.</p>`,
      { sub: v.titulo, foot: `<button class="btn sec" data-close>Cancelar</button>${a.perfil.telefone ? `<a class="btn sec" target="_blank" rel="noopener" id="tl-w">Abrir no WhatsApp</a>` : ''}<button class="btn" id="tl-ok">Enviar pelo portal</button>`, onMount: m => {
        const w = $('#tl-w', m), tx = $('#tl-m', m), up = () => { if (w) w.href = waLink(a.perfil.telefone, tx.value); }; tx.oninput = up; up();
        $('#tl-ok', m).onclick = async () => { try { await sub(S.eid, 'apps').doc(a.id).update({ mensagens: [...(a.mensagens || []), { de: 'rh', t: tx.value.trim(), por: S.me.nome, em: agora() }] }); log(`Avisou ${a.perfil.nome} do banco de talentos sobre a vaga ${v.titulo}`); closeModal(); toast('Aviso enviado pelo portal.'); } catch (er) { toast(msgErro(er), true); } }; } });
  }
  function prazoVaga(v) {
    const ab = appsDaVaga(v).filter(a => !final(a));
    modal('Encerrar ou prorrogar a vaga', `<p style="margin-top:0">${esc(v.titulo)}${v.prazo ? `, inscrições até <b>${fd(v.prazo)}</b>` : ''}. ${ab.length ? `${plural(ab.length, 'pessoa')} ainda no processo.` : 'Ninguém em andamento.'}</p>
      <div class="grid"><div class="fld"><label for="pz-d">Novo prazo das inscrições</label><input class="inp" type="date" id="pz-d" min="${iso()}" value="${iso(addD(new Date(), 15))}"></div></div>`,
      { sub: 'Prorrogar mantém a vaga no site. Encerrar fecha a vaga.', foot: `<button class="btn sec" data-close>Cancelar</button><button class="btn bad" id="pz-f">Encerrar a vaga</button><button class="btn" id="pz-p">Prorrogar</button>`, onMount: m => {
        $('#pz-p', m).onclick = async () => { const d = $('#pz-d', m).value; if (!d) return toast('Escolha a data.', true); try { await sub(S.eid, 'vagas').doc(v.id).update({ prazo: d, status: 'aberta', atualizadoEm: agora() }); log(`Prorrogou a vaga ${v.titulo} até ${fd(d)}`); closeModal(); toast(`Inscrições abertas até ${fd(d)}.`); } catch (er) { toast(msgErro(er), true); } };
        $('#pz-f', m).onclick = async () => { try { await sub(S.eid, 'vagas').doc(v.id).update({ status: 'fechada', atualizadoEm: agora() }); log(`Encerrou a vaga ${v.titulo}`); closeModal(); toast('Vaga encerrada.'); if (ab.length && typeof retornoLote === 'function') setTimeout(() => confirmar(`${plural(ab.length, 'pessoa')} ainda ${ab.length === 1 ? 'está' : 'estão'} no processo. Quer mandar o retorno agora?`, () => retornoLote(v), 'Mandar o retorno'), 300); } catch (er) { toast(msgErro(er), true); } };
      } });
  }

  /* ---------------- relatório (da vaga e geral) ---------------- */
  const ORD = ['inscrito', 'triagem', 'teste', 'entrevista', 'aprovado'];
  function alcancou(a) { let m = Math.max(0, ORD.indexOf(a.etapa)); (a.historico || []).forEach(h => ORD.forEach((k, i) => { if (low(h.t).includes(low(ETAPA[k]))) m = Math.max(m, i); })); if (etapaV(a) === 'aprovado') m = 4; if (a.proposta) m = Math.max(m, 3); return m; }
  function relatDados(apps) {
    const contr = apps.filter(a => etapaV(a) === 'aprovado'), t = contr.map(a => dias(a.criadoEm, (a.decisao || {}).em || a.atualizadoEm)).sort((x, y) => x - y), med = t.length ? t[Math.floor(t.length / 2)] : null;
    const orig = {}; apps.forEach(a => { const o = a.origem || 'Não informado'; orig[o] = orig[o] || { n: 0, c: 0 }; orig[o].n++; if (etapaV(a) === 'aprovado') orig[o].c++; });
    const alc = apps.map(alcancou), fun = ORD.map((k, i) => alc.filter(x => x >= i).length);
    const des = {}, rep = {}; apps.forEach(a => { const e = a.etapa === 'desistiu' ? 'inscrito' : a.etapa; if (etapaV(a) === 'desistiu') des[e] = (des[e] || 0) + 1; if (etapaV(a) === 'reprovado') { const k = ORD[Math.min(3, alcancou(a))]; rep[k] = (rep[k] || 0) + 1; } });
    return { contr, t, med, media: t.length ? Math.round(t.reduce((x, y) => x + y, 0) / t.length) : null, orig, fun, des, rep, total: apps.length };
  }
  function blocosRelat(d, titulo) {
    const mx = Math.max(1, ...Object.values(d.orig).map(o => o.n)), f0 = Math.max(1, d.fun[0]);
    const nomeEt = k => ({ inscrito: 'Inscrição', triagem: 'Triagem', teste: 'Teste', entrevista: 'Entrevista', aprovado: 'Contratação' }[k] || ETAPA[k] || k);
    const desT = Object.values(d.des).reduce((x, y) => x + y, 0);
    return `<div class="p21-kp"><div><small>Candidatos</small><b>${d.total}</b><span>${titulo}</span></div><div><small>Contratados</small><b>${d.contr.length}</b><span>${d.total ? Math.round(d.contr.length / d.total * 100) : 0}% dos candidatos</span></div><div><small>Tempo para contratar</small><b>${d.med != null ? plural(d.med, 'dia') : '—'}</b><span>${d.media != null ? `mediana · média ${plural(d.media, 'dia')}` : 'sem contratação ainda'}</span></div><div><small>Desistências</small><b>${desT}</b><span>${d.total ? Math.round(desT / d.total * 100) : 0}% dos candidatos</span></div></div>
      <div class="p21-g2"><section class="panel"><h3 style="margin:0 0 4px">Onde o funil perde gente</h3><p class="hint" style="margin:0 0 10px">Quantas pessoas chegaram a cada etapa, e quanto passou da anterior.</p>${ORD.map((k, i) => `<div class="p21-hb"><span>${nomeEt(k)}</span><span class="tr"><i style="width:${Math.round(d.fun[i] / f0 * 100)}%;--c:${corEt(k)}"></i></span><span class="v"><b>${d.fun[i]}</b>${i ? ` · ${d.fun[i - 1] ? Math.round(d.fun[i] / d.fun[i - 1] * 100) : 0}%` : ''}</span></div>`).join('')}
        ${desT || Object.keys(d.rep).length ? `<h3 style="margin:16px 0 6px">Onde desistem e onde são reprovados</h3>${ORD.slice(0, 4).map(k => (d.des[k] || d.rep[k]) ? `<div class="p21-hb"><span>${nomeEt(k)}</span><span class="hint">${d.des[k] ? plural(d.des[k], 'desistência', 'desistências') : ''}${d.des[k] && d.rep[k] ? ' · ' : ''}${d.rep[k] ? plural(d.rep[k], 'reprovação', 'reprovações') : ''}</span><span></span></div>` : '').join('')}` : ''}</section>
      <section class="panel"><h3 style="margin:0 0 4px">De onde vêm os candidatos</h3><p class="hint" style="margin:0 0 10px">Barra azul: inscritos. Verde: contratados.</p>${Object.entries(d.orig).sort((x, y) => y[1].n - x[1].n).map(([o, x]) => `<div class="p21-hb"><span>${esc(o)}</span><span class="tr"><i style="width:${Math.round(x.n / mx * 100)}%;background:#B2C5FF"></i><i class="b" style="width:${Math.round(x.c / mx * 100)}%"></i></span><span class="v">${x.n}${x.c ? ` · <b style="color:#027A48">${x.c} contratado${x.c > 1 ? 's' : ''}</b>` : ''}</span></div>`).join('') || '<p class="hint">Sem dados ainda.</p>'}</section></div>`;
  }
  function relatVagaHtml(v, apps) { return blocosRelat(relatDados(apps), 'nesta vaga'); }
  function relatGeral(el) {
    if ($('#p21-rg', el)) return; const apps = S.d.apps.filter(a => !a.anonimizado), d = relatDados(apps);
    const porVaga = S.d.vagas.map(v => { const l = apps.filter(a => a.vagaId === v.id), c = l.filter(a => etapaV(a) === 'aprovado'), t = c.map(a => dias(a.criadoEm, (a.decisao || {}).em || a.atualizadoEm)); return { v, n: l.length, c: c.length, t: t.length ? Math.round(t.reduce((x, y) => x + y, 0) / t.length) : null, ab: dias(v.criadoEm) }; }).filter(x => x.n).sort((x, y) => (y.t || 0) - (x.t || 0));
    const box = document.createElement('div'); box.id = 'p21-rg'; box.style.marginBottom = '18px';
    box.innerHTML = `${blocosRelat(d, 'em todas as vagas')}<section class="panel" style="margin-top:14px"><h3 style="margin:0 0 10px">Tempo para contratar por vaga</h3>${porVaga.length ? `<div class="tbl-wrap" style="box-shadow:none"><table><thead><tr><th>Vaga</th><th>Candidatos</th><th>Contratados</th><th>Dias até contratar</th><th>Aberta há</th><th></th></tr></thead><tbody>${porVaga.map(x => `<tr><td><b>${esc(x.v.titulo)}</b><div class="hint">${esc(x.v.loja || '')}</div></td><td>${x.n}</td><td>${x.c}</td><td>${x.t != null ? plural(x.t, 'dia') : '<span class="hint">—</span>'}</td><td>${plural(x.ab, 'dia')}</td><td class="n"><button class="btn ghost sm" data-ov21="${x.v.id}">Abrir</button></td></tr>`).join('')}</tbody></table></div>` : '<p class="hint">Sem dados ainda.</p>'}</section>`;
    const resto = [...el.children]; el.prepend(box); if (resto.length) { const dt = document.createElement('details'); dt.className = 'panel'; dt.style.marginTop = '14px'; dt.innerHTML = '<summary style="cursor:pointer;font-weight:600">Mais relatórios: gráficos detalhados e pesquisa com os candidatos</summary><div style="margin-top:14px"></div>'; resto.forEach(c => $('div', dt).appendChild(c)); box.after(dt); } $$('[data-ov21]', box).forEach(b => b.onclick = () => abrirVaga(b.dataset.ov21, 'relat'));
  }

  /* ---------------- comparar lado a lado ---------------- */
  function comparar(ids) {
    const l = ids.map(id => S.d.apps.find(a => a.id === id)).filter(Boolean).slice(0, 3); if (l.length < 2) return toast('Escolha 2 ou 3 candidatos.', true);
    const R = l.map(resumo), best = (vals, mais = true) => { const ok = vals.filter(x => x != null); if (ok.length < 2) return -1; const m = mais ? Math.max(...ok) : Math.min(...ok); return vals.filter(x => x === m).length === 1 ? vals.indexOf(m) : -1; };
    const linha = (rot, vals, b = -1) => `<div class="r"><div>${rot}</div>${vals.map((x, i) => `<div class="${i === b ? 'best' : ''}">${x}</div>`).join('')}</div>`;
    const recT = { aprovar: 'Aprovar', duvida: 'Em dúvida', reprovar: 'Reprovar' }, ult = a => ((a.perfil.experiencias || [])[0]) || null;
    const h = `<div class="p21-cmp" style="--n:${l.length}"><div class="r hd"><div></div>${l.map(a => `<div>${av(a.perfil.nome)}<b>${esc(a.perfil.nome)}</b><span class="hint">${esc(vagaDe(a.vagaId).titulo || a.vagaTitulo || '')}</span><span class="pill">${a.proposta && !final(a) ? 'Proposta' : esc(ETAPA[etapaV(a)] || '')}</span></div>`).join('')}</div>
      ${linha('Compatível (OLY)', R.map(r => r.compat != null ? r.compat + '%' : '—'), best(R.map(r => r.compat)))}
      ${linha('Triagem', R.map(r => r.tri != null ? r.tri + '%' : '—'), best(R.map(r => r.tri)))}
      ${linha('Teste', R.map(r => r.testes.length ? Math.max(...r.testes) + '%' : '—'), best(R.map(r => r.testes.length ? Math.max(...r.testes) : null)))}
      ${linha('Entrevista (1 a 5)', R.map(r => r.ent ? fN(r.ent) : '—'), best(R.map(r => r.ent || null)))}
      ${linha('Recomendação', R.map(r => r.rec ? recT[r.rec] || r.rec : '—'))}
      ${linha('Nota geral (1 a 5)', R.map(r => r.nota ? r.nota : '—'), best(R.map(r => r.nota)))}
      ${linha('Pretensão salarial', R.map(r => r.pret ? esc(r.pret) : '<span class="hint">Não informou</span>'))}
      ${linha('Disponibilidade', R.map(r => r.disp ? esc(r.disp) : '<span class="hint">Não informou</span>'))}
      ${linha('Cidade', l.map(a => esc(a.perfil.cidade || '—')))}
      ${linha('Última experiência', l.map(a => { const x = ult(a); return x ? `<b>${esc(x.cargo)}</b><br><span class="hint">${esc(x.empresa)}${x.periodo ? ` · ${esc(x.periodo)}` : ''}</span>` : '—'; }))}
      ${linha('Habilidades', l.map(a => esc((a.perfil.habilidades || []).slice(0, 6).join(', ') || '—')))}
      ${linha('Soube da vaga por', l.map(a => esc(a.origem || '—')))}
      ${linha('Dias no processo', l.map(a => plural(dias(a.criadoEm), 'dia')), best(l.map(a => dias(a.criadoEm)), false))}
      <div class="r"><div></div>${l.map(a => `<div class="row" style="gap:6px"><button class="btn sec sm" data-cf="${a.id}">Abrir ficha</button>${ed() && !final(a) ? `<button class="btn sm" data-cg="${a.id}">Agendar</button>` : ''}</div>`).join('')}</div></div>
      <p class="hint" style="margin:10px 0 0">Verde: o melhor resultado em cada linha. Pretensão e disponibilidade vêm das respostas da inscrição.</p>`;
    modal('Comparar candidatos', h, { size: 'lg', sub: `${l.length} candidatos lado a lado`, onMount: m => { m.style.maxWidth = l.length === 3 ? '1100px' : '920px';
      $$('[data-cf]', m).forEach(b => b.onclick = () => { closeModal(); abrirCand(b.dataset.cf); }); $$('[data-cg]', m).forEach(b => b.onclick = () => { const a = S.d.apps.find(x => x.id === b.dataset.cg); closeModal(); agendarEntrevista(a); }); } });
  }
  window.comparar21 = comparar;

  /* ---------------- ficha: cabeçalho, ações e linha do tempo ---------------- */
  function linhaDoTempo(a, filtro) {
    const pv = privDe(a.id), it = [];
    (a.historico || []).forEach(h => it.push({ k: /aprovad|reprovad|proposta|admiss/i.test(h.t) ? 'decisao' : 'etapa', ic: /aprovad|reprovad/i.test(h.t) ? 'bandeira' : 'seta', t: h.t, em: h.em, por: h.por }));
    (a.mensagens || []).forEach(m => it.push({ k: 'conversa', ic: 'msg', de: m.de, t: m.de === 'rh' ? `Mensagem de ${m.por || 'RH'}` : `Mensagem de ${primeiro(a.perfil.nome)}`, em: m.em, txt: m.t }));
    S.d.ent.filter(e => e.appId === a.id).forEach(e => { const avv = (pv.entrevistas || {})[e.id], st = { agendada: 'marcada', realizada: 'realizada', falta: 'não compareceu', cancelada: 'cancelada' }[e.status] || e.status;
      it.push({ k: 'entrevista', ic: 'video', t: `Entrevista ${st} · ${e.tipo === 'video' ? 'vídeo' : e.tipo === 'presencial' ? 'presencial' : 'telefone'}`, em: e.inicio, por: (e.entrevistadores || []).map(u => primeiro((S.d.users.find(x => x.id === u) || {}).nome)).filter(Boolean).join(', '), txt: avv ? `Média ${fN(avv.media)}${avv.recomendacao ? ` · ${({ aprovar: 'recomenda aprovar', duvida: 'em dúvida', reprovar: 'recomenda reprovar' })[avv.recomendacao]}` : ''}${avv.obs ? `\n${avv.obs}` : ''}` : '' });
      const ns = (pv.notasSala || {})[e.id]; if (ns && ns.t) it.push({ k: 'entrevista', ic: 'nota', t: 'Notas da sala de entrevista', em: ns.em, por: ns.por, txt: ns.t }); });
    (a.testes || []).forEach(t => { it.push({ k: 'etapa', ic: 'teste', t: `Teste enviado: ${t.titulo}`, em: t.enviadoEm }); if (t.respondidoEm) it.push({ k: 'etapa', ic: 'teste', t: `Teste respondido: ${t.titulo}`, em: t.respondidoEm }); });
    if (pv.ia && pv.ia.em) it.push({ k: 'ia', ic: 'ia', t: `Análise da OLY${compatDe(pv) != null ? `: ${compatDe(pv)}% compatível` : ''}`, em: pv.ia.em, txt: pv.ia.resumo || '' });
    (pv.comentarios || []).forEach(c => it.push({ k: 'conversa', ic: 'pessoa', t: `Comentário de ${c.por}`, em: c.em, txt: c.t }));
    if (a.criadoEm && !it.some(x => /inscri/i.test(x.t))) it.push({ k: 'etapa', ic: 'pessoa', t: 'Inscrição enviada', em: a.criadoEm });
    const f = { tudo: () => true, conversa: x => x.k === 'conversa', entrevista: x => x.k === 'entrevista', etapa: x => ['etapa', 'decisao', 'ia'].includes(x.k) }[filtro || 'tudo'];
    const l = it.filter(x => x.em).filter(f).sort((x, y) => String(y.em).localeCompare(String(x.em)));
    return `<div class="p21-tlf" role="group" aria-label="Filtrar">${[['tudo', 'Tudo'], ['etapa', 'Etapas'], ['conversa', 'Conversas'], ['entrevista', 'Entrevistas']].map(([k, t]) => `<button data-tlf="${k}" class="${(filtro || 'tudo') === k ? 'on' : ''}">${t}</button>`).join('')}</div>
      ${l.length ? `<ul class="p21-tl">${l.map(x => `<li data-k="${x.k}" data-de="${x.de || ''}"><span class="i">${ic(x.ic, 15)}</span><div class="c"><b>${esc(x.t)}</b><small>${fdt(x.em)}${x.por ? ` · ${esc(x.por)}` : ''}</small>${x.txt ? `<p>${esc(x.txt)}</p>` : ''}</div></li>`).join('')}</ul>` : '<p class="hint">Nada aqui ainda.</p>'}`;
  }
  { const _ac = abrirCand; abrirCand = function (id, aba) { const r = _ac.apply(this, arguments); try { fichaPro(id, aba || 'resumo'); } catch (e) { console.warn(e); } return r; }; }
  function fichaPro(id, aba) {
    const m = $('#modal-root .modal'), a = S.d.apps.find(x => x.id === id); if (!m || !a) return; const p = a.perfil || {};
    const h = $('.modal-h', m), h3 = $('h3', h); if (h && h3 && !$('.p21-fh', h)) { const v = vagaDe(a.vagaId), oc = typeof ocultar === 'function' && ocultar(a);
      const wrap = document.createElement('div'); wrap.className = 'p21-fh'; wrap.innerHTML = `${av(oc ? '?' : p.nome)}<div class="t"></div>`; h3.before(wrap); $('.t', wrap).appendChild(h3);
      $('.t', wrap).insertAdjacentHTML('beforeend', `<span>${esc(v.titulo || a.vagaTitulo || '')}${p.cidade && !oc ? ` · ${esc(p.cidade)}` : ''} · inscrição em ${fd(a.criadoEm)}</span>`);
      if (!oc) { const qa = document.createElement('div'); qa.className = 'p21-qa'; qa.innerHTML = `${p.telefone ? `<a href="${waLink(p.telefone, `Olá, ${primeiro(p.nome)}! Aqui é do RH da ${S.emp.nome || ''}.`)}" target="_blank" rel="noopener" title="WhatsApp" aria-label="WhatsApp">${ic('whats', 17)}</a>` : ''}${p.email ? `<a href="mailto:${esc(p.email)}" title="E-mail" aria-label="E-mail">${ic('mail', 17)}</a>` : ''}`; h.insertBefore(qa, $('.x', h)); } }
    /* aba Histórico vira Linha do tempo */
    const hb = $('[data-ca="hist"]', m); if (hb) hb.textContent = 'Linha do tempo';
    if (aba === 'hist') { const body = $('#cd-body', m); if (body) { const pinta = f => { body.innerHTML = linhaDoTempo(a, f); $$('[data-tlf]', body).forEach(b => b.onclick = () => pinta(b.dataset.tlf)); }; pinta('tudo'); } }
    /* rodapé: ações principais à vista, o resto em Mais ações */
    const f = $('.modal-f', m); if (f && !$('.p21-mais', f)) {
      const extra = ['#cd-t', '#cd-cv', '#cd-gv', '#cd-pp', '#cd-ref', '[data-gv17]', '[data-grav]'].map(s => $(s, f)).filter(Boolean).concat($$('.btn', f).filter(b => !['cd-e', 'cd-r', 'cd-a', 'cd-reab', 'cd-nx'].includes(b.id) && !b.closest('.p21-mais') && b.tagName !== 'SELECT'));
      const mv = $('#cd-mv', f), uniq = [...new Set(extra)].filter(b => b && b.parentElement === f);
      if (uniq.length || mv) { const box = document.createElement('div'); box.className = 'p21-mais'; box.style.marginRight = 'auto'; box.innerHTML = `<button type="button" class="btn sec" aria-haspopup="true" aria-expanded="false">${ic('mais', 16)} Mais ações</button><div class="p21-menu" hidden></div>`;
        const menu = $('.p21-menu', box); if (mv) { mv.classList.add('inp'); menu.appendChild(mv); } uniq.forEach(b => { b.classList.remove('sec'); menu.appendChild(b); });
        f.prepend(box); const tb = $('button', box); tb.onclick = e => { e.stopPropagation(); menu.hidden = !menu.hidden; tb.setAttribute('aria-expanded', !menu.hidden); };
        m.addEventListener('click', e => { if (!menu.hidden && !box.contains(e.target)) { menu.hidden = true; tb.setAttribute('aria-expanded', 'false'); } }); }
      const be = $('#cd-e', f); if (be) be.classList.remove('sec');
    }
  }

  /* ---------------- agendar: horários livres e opções para o candidato escolher ---------------- */
  if (typeof agendarEntrevista === 'function') { const _ag = agendarEntrevista; agendarEntrevista = function (a, ent) { const r = _ag.apply(this, arguments); try { agendaLivre(a, ent); } catch (e) { console.warn(e); } return r; }; }
  function ocupados(uids, ignorar) { return S.d.ent.filter(e => e.status === 'agendada' && e.id !== ignorar && (!(e.entrevistadores || []).length || (e.entrevistadores || []).some(u => uids.includes(u)))).map(e => [new Date(e.inicio).getTime(), new Date(e.inicio).getTime() + (+e.duracao || 30) * 60000]); }
  function agendaLivre(a, ent) {
    const m = $('#modal-root .modal'); if (!m || !$('#ag-d', m) || $('.p21-ag', m)) return;
    const grid = $('.grid', $('.modal-b', m)); if (!grid) return;
    const box = document.createElement('div'); box.className = 'p21-ag';
    const hoje = new Date(); hoje.setHours(0, 0, 0, 0); const ds = []; for (let i = 0; ds.length < 12 && i < 21; i++) { const d = addD(hoje, i); if (d.getDay() !== 0) ds.push(d); }
    let dia = iso(ds[0] > new Date() ? ds[0] : ds[0]), modo = 'eu', esc2 = new Set();
    box.innerHTML = `<div class="hd"><b>${ic('cal', 16)} Horários livres</b>${!ent && typeof convidarHorario === 'function' ? `<div class="p21-modo" role="group" aria-label="Quem escolhe"><button type="button" data-md="eu" class="on">Eu escolho</button><button type="button" data-md="ele">O candidato escolhe</button></div>` : ''}</div>
      <p class="hint" id="p21-agh" style="margin:0 0 10px">Os horários riscados já têm entrevista com quem vai entrevistar. Toque num horário livre para marcar.</p><div class="p21-dias" id="p21-ds"></div><div class="p21-hs" id="p21-hs"></div><div id="p21-agx" style="margin-top:10px" hidden></div>`;
    grid.before(box);
    const uids = () => $$('[data-u]', m).filter(i => i.checked).map(i => i.dataset.u);
    const pintaDias = () => { $('#p21-ds', box).innerHTML = ds.map(d => `<button type="button" data-dd="${iso(d)}" class="${iso(d) === dia ? 'on' : ''}"><small>${d.toLocaleDateString('pt-BR', { weekday: 'short' }).replace('.', '')}</small><b>${d.getDate()}</b><small>${d.toLocaleDateString('pt-BR', { month: 'short' }).replace('.', '')}</small></button>`).join(''); $$('[data-dd]', box).forEach(b => b.onclick = () => { dia = b.dataset.dd; pintaDias(); pintaHs(); }); };
    const pintaHs = () => { const du = +$('#ag-du', m).value || 30, oc = ocupados(uids(), ent && ent.id), agora2 = Date.now() + 30 * 60000, l = [];
      for (let t = 8 * 60; t + du <= 18 * 60; t += 30) { const ini = new Date(`${dia}T${String(Math.floor(t / 60)).padStart(2, '0')}:${String(t % 60).padStart(2, '0')}:00`), s = ini.getTime(), e = s + du * 60000, livre = s > agora2 && !oc.some(([x, y]) => s < y && e > x); l.push([ini, livre]); }
      const sel = $('#ag-d', m).value === dia ? $('#ag-h', m).value : null;
      $('#p21-hs', box).innerHTML = l.map(([d, ok]) => { const hm = fhm(d.toISOString()), k = d.toISOString(); return `<button type="button" data-hh="${hm}" data-iso="${k}" ${ok ? '' : 'disabled'} class="${modo === 'eu' ? (sel === hm ? 'on' : '') : esc2.has(k) ? 'on' : ''}">${hm}</button>`; }).join('');
      $$('[data-hh]', box).forEach(b => b.onclick = () => { if (modo === 'eu') { $('#ag-d', m).value = dia; $('#ag-h', m).value = b.dataset.hh; ['#ag-d', '#ag-h'].forEach(q => $(q, m).dispatchEvent(new Event('input'))); pintaHs(); } else { const k = b.dataset.iso; if (esc2.has(k)) esc2.delete(k); else esc2.add(k); pintaHs(); pintaEle(); } }); };
    const pintaEle = () => { const x = $('#p21-agx', box); x.hidden = modo !== 'ele'; if (modo !== 'ele') return; x.innerHTML = `<div class="row" style="gap:10px;align-items:center"><span class="hint" style="flex:1">${esc2.size ? `${plural(esc2.size, 'horário')} para ${esc(primeiro(a.perfil.nome))} escolher pelo portal.` : 'Marque 2 ou mais horários.'}</span><button type="button" class="btn" id="p21-ele" ${esc2.size ? '' : 'disabled'}>Mandar as opções</button></div>`; const b = $('#p21-ele', x); if (b) b.onclick = mandarOpcoes; };
    const mandarOpcoes = async () => { const ents = uids(); if (!ents.length) return toast('Escolha pelo menos um entrevistador.', true); const t = $('#ag-t', m).value, du = +$('#ag-du', m).value, b = $('#p21-ele', box); b.disabled = true;
      try { const bt = db.batch(); [...esc2].sort().forEach(i => bt.set(sub(S.eid, 'horarios').doc(), { inicio: i, duracao: du, tipo: t, local: t === 'presencial' ? ($('#ag-l', m).value || '').trim() : '', entrevistadores: ents, livre: true, criadoEm: agora(), por: S.me.nome })); await bt.commit();
        const txt = `Olá, ${primeiro(a.perfil.nome)}! Você avançou para a entrevista da vaga de ${vagaDe(a.vagaId).titulo || a.vagaTitulo}. Separamos ${esc2.size} horários: escolha o melhor para você no portal do candidato.`;
        await sub(S.eid, 'apps').doc(a.id).update({ convite: { em: agora(), roteiroId: $('#ag-r', m).value, por: S.me.nome }, agendamento: null, etapa: 'entrevista', atualizadoEm: agora(), mensagens: [...(a.mensagens || []), { de: 'rh', t: txt, por: S.me.nome, em: agora() }], historico: [...(a.historico || []), { t: `Convidado para escolher entre ${esc2.size} horários de entrevista`, em: agora(), por: S.me.nome }] });
        log(`Mandou ${esc2.size} horários para ${a.perfil.nome} escolher`); closeModal(); toast('Opções enviadas. Quando o candidato escolher, a entrevista entra na agenda.'); }
      catch (er) { b.disabled = false; toast(msgErro(er), true); } };
    $$('[data-md]', box).forEach(b => b.onclick = () => { modo = b.dataset.md; $$('[data-md]', box).forEach(x => x.classList.toggle('on', x === b)); $('#p21-agh', box).textContent = modo === 'eu' ? 'Os horários riscados já têm entrevista com quem vai entrevistar. Toque num horário livre para marcar.' : 'Marque os horários que servem para você. O candidato escolhe um deles pelo portal e a entrevista entra na agenda sozinha.'; const ok = $('#ag-ok', m); if (ok) ok.hidden = modo === 'ele'; pintaHs(); pintaEle(); });
    if (ent) dia = ent.inicio.slice(0, 10); else if ($('#ag-d', m).value) dia = $('#ag-d', m).value;
    if (!ds.some(d => iso(d) === dia)) ds.unshift(new Date(`${dia}T12:00:00`));
    $$('[data-u]', m).forEach(i => i.addEventListener('change', pintaHs)); $('#ag-du', m).addEventListener('change', pintaHs); $('#ag-d', m).addEventListener('input', () => { const d = $('#ag-d', m).value; if (d && d !== dia) { dia = d; if (!ds.some(x => iso(x) === dia)) ds.unshift(new Date(`${dia}T12:00:00`)); pintaDias(); pintaHs(); } });
    pintaDias(); pintaHs(); pintaEle();
  }

  /* ---------------- telas: vagas abrem em janela, relatórios e painel ---------------- */
  function vagasAtivasHtml() {
    const l = S.d.vagas.filter(v => v.status !== 'fechada').map(v => ({ v, a: appsDaVaga(v) })).sort((x, y) => y.a.filter(a => !final(a)).length - x.a.filter(a => !final(a)).length).slice(0, 6); if (!l.length) return '';
    const ks = ['inscrito', 'triagem', 'teste', 'entrevista', 'aprovado'];
    return `<section class="panel" id="p21-va" style="margin-top:16px"><div class="row" style="align-items:center;margin-bottom:12px"><h2 style="flex:1;margin:0">Vagas em andamento</h2><button class="btn ghost sm" data-go21="vagas">Ver todas</button></div><div class="p21-vl">${l.map(({ v, a }) => { const ab = a.filter(x => !final(x)).length;
      return `<div class="p21-vr" data-ov21="${v.id}" tabindex="0" role="button" aria-label="Abrir a vaga ${esc(v.titulo)}"><div><b>${esc(v.titulo)}</b><span class="h">${esc(v.loja || 'Sem loja')}${v.prazo ? ` · inscrições até ${fd(v.prazo)}` : ''}</span></div><div class="mf"><div class="p21-mf" title="${ks.map(k => `${ETAPA[k]}: ${a.filter(x => etapaV(x) === k).length}`).join(', ')}">${ks.map(k => { const n = a.filter(x => etapaV(x) === k).length; return n ? `<i style="flex:${n};background:${corEt(k)}"></i>` : ''; }).join('') || '<i style="flex:1"></i>'}</div></div><div class="n hint">${plural(ab, 'em andamento', 'em andamento')}</div><span class="btn sec sm">Abrir</span></div>`; }).join('')}</div></section>`;
  }
  function depois() {
    const el = $('#view'); if (!el) return;
    if (S.view === 'vagas') $$('tr', el).forEach(tr => { const b = $('[data-vc]', tr); if (!b || tr.dataset.p21) return; tr.dataset.p21 = '1'; const vid = b.dataset.vc; tr.onclick = e => { if (e.target.closest('button,a,.mn,input,select')) return; abrirVaga(vid, 'funil'); };
      const ml = $('.mn-l', tr); if (ml && !$('[data-ov21]', ml)) ml.insertAdjacentHTML('afterbegin', `<button class="btn ghost sm" data-ov21="${vid}">Abrir funil da vaga</button>`); });
    if (S.view === 'relat') relatGeral(el);
    if (S.view === 'painel' && !$('#p21-va', el)) { const h = vagasAtivasHtml(); if (h) el.insertAdjacentHTML('beforeend', h); }
    $$('[data-ov21]', el).forEach(b => { if (b.dataset.p21b) return; b.dataset.p21b = '1'; b.onclick = e => { e.stopPropagation(); abrirVaga(b.dataset.ov21, 'funil'); }; b.onkeydown = e => { if (e.key === 'Enter') abrirVaga(b.dataset.ov21, 'funil'); }; });
    $$('[data-go21]', el).forEach(b => b.onclick = () => go(b.dataset.go21));
    if (W.el) desenharVaga();
  }
  { const _rd = render; render = function () { const r = _rd.apply(this, arguments); try { depois(); } catch (e) { console.warn(e); } return r; }; }
  { const _cm = closeModal; closeModal = function () { const r = _cm.apply(this, arguments); try { if (W.el) setTimeout(() => { if (W.el && !$('#modal-root .ov')) desenharVaga(); }, 120); } catch (e) { } return r; }; }
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && W.el && !$('#modal-root .ov') && !$('.sala')) fecharVaga(); }, true);
  /* a lista do funil (aba Candidatos) usa o mesmo filtro de vaga: botão para abrir a vaga em janela */
  setTimeout(() => { try { render(); } catch (e) { } }, 0);
})();
