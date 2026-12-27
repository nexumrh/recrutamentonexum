/* =====================================================================
   NEXUM Recrutamento: visual novo em 5 áreas (20/12/2026)
   Painel, Vagas, Candidatos, Avaliações e Gestão. Menu lateral recolhível,
   busca geral (Ctrl+K), avisos, modo claro e escuro, fila única de prioridades,
   lista de candidatos com filtros salvos e ações em lote, ficha em painel lateral.
   Não muda regras, servidor nem os dados gravados: só lê os mesmos campos e
   usa as mesmas gravações que as telas já faziam.
   Para voltar como era: apague a linha <script src="rs-visual-20dez.js..."> do index.html.
   ===================================================================== */
(function () {
  'use strict';
  if (typeof S === 'undefined' || typeof shell !== 'function' || typeof render !== 'function') return;
  const LS = (k, v) => { try { if (v === undefined) return localStorage.getItem(k); if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) { return null; } };
  const ehGer = () => typeof ehGerente === 'function' && ehGerente();
  const low = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const plural = (n, s, p) => `${n} ${n === 1 ? s : (p || s + 's')}`;
  const I = d => ICO(d);
  const IC = {
    busca: I('<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>'),
    sino: I('<path d="M6 8a6 6 0 1 1 12 0c0 7 3 8 3 8H3s3-1 3-8"/><path d="M10.3 21a1.9 1.9 0 0 0 3.4 0"/>'),
    lua: I('<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/>'),
    sol: I('<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>'),
    recolher: I('<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M9 4v16M15 10l-2 2 2 2"/>'),
    abrir: I('<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M9 4v16M13 10l2 2-2 2"/>'),
    sobe: I('<path d="m6 15 6-6 6 6"/>'), desce: I('<path d="m6 9 6 6 6-6"/>'),
    aval: I('<path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/>'),
    gestao: I('<path d="M3 3v18h18"/><path d="M7 15l4-4 3 3 5-6"/>'),
    lista: I('<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>'),
    olho: I('<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>'),
    estrela: I('<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/>'),
    baixar: I('<path d="M12 4v11M7 10l5 5 5-5M5 20h14"/>'),
    nuvem: I('<path d="M12 13v8M8 17l4-4 4 4"/><path d="M20 16.6A5 5 0 0 0 18 7h-1.3A8 8 0 1 0 4 15.2"/>'),
    cal: I('<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>'),
    alvo: I('<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>'),
    seta: I('<path d="M5 12h14M13 6l6 6-6 6"/>'), x: I('<path d="M6 6l12 12M18 6 6 18"/>'), filtro: I('<path d="M3 5h18l-7 8v6l-4 2v-8z"/>')
  };
  const icQ = k => (typeof ic17 === 'function' ? ic17(k) : '');

  /* ---------- 5 áreas ---------- */
  const AREAS = [
    { k: 'painel', t: 'Painel', v: ['painel'], ic: () => ICONES.painel, d: 'Prioridades, prazos e a agenda do dia.' },
    { k: 'nexum', t: 'Pedidos', v: ['nxped'], ic: () => ICONES.nxped || IC.lista, d: 'Pedidos de seleção terceirizada da NEXUM (só na área da NEXUM).' },
    { k: 'vagas', t: 'Vagas', v: ['vagas', 'clientes'], ic: () => ICONES.vagas, d: 'Vagas, pedidos das lojas, empresas clientes e divulgação.' },
    { k: 'cands', t: 'Candidatos', v: ['cands', 'lista20', 'banco', 'ind'], ic: () => ICONES.cands, d: 'Funil, lista com filtros, banco de talentos e indicações.' },
    { k: 'aval', t: 'Avaliações', v: ['ent', 'mutirao', 'quest'], ic: () => IC.aval, d: 'Entrevistas, calendário, mutirão de contratação e questionários.' },
    { k: 'gestao', t: 'Gestão', v: ['relat', 'trein', 'equipe', 'config'], ic: () => IC.gestao, d: 'Relatórios, equipe, treinamento e configurações.' }
  ];
  const ABA = { painel: 'Visão geral', nxped: 'Pedidos da NEXUM', vagas: 'Vagas', clientes: 'Seleção para clientes', cands: 'Funil', lista20: 'Lista', banco: 'Banco de talentos', ind: 'Indicações', ent: 'Entrevistas', mutirao: 'Mutirão', quest: 'Questionários', relat: 'Relatórios', trein: 'Treinamento', equipe: 'Equipe', config: 'Configurações' };
  const areaDe = v => AREAS.find(a => a.v.includes(v));
  let VIS = new Set();
  const visiveis = a => a.v.filter(v => VIS.has(v));
  if (typeof SUBT === 'object') SUBT.lista20 = 'Todos os candidatos numa tabela: filtre, ordene, salve filtros e faça ações em lote.';

  /* ---------- estilo ---------- */
  const CSS = `
:root{--nx-navy:#0A1733;--nx-blue:#1A5CFF;--paper:#F4F5F9;--bg:#F4F5F9;--card:#fff;--sf:#fff;--ink:#0A1733;--ink2:#47506B;--ink3:#727B95;--mut:#5C6580;--line:#E1E5EE;--line2:#EEF1F6;--pri:#1A5CFF;--pri-d:#1249D6;--pri-s:#E8EFFF;--nav:#0A1733;--r:16px;--rs:10px;
  --f-disp:'Figtree',ui-sans-serif,system-ui,-apple-system,'Segoe UI',sans-serif;--f-txt:'Figtree',ui-sans-serif,system-ui,-apple-system,'Segoe UI',sans-serif;--sh20:0 1px 2px rgba(10,23,51,.05),0 6px 20px rgba(10,23,51,.04)}
html[data-tema=escuro]{color-scheme:dark;--paper:#0B1224;--bg:#0B1224;--card:#121B33;--sf:#121B33;--ink:#E8ECF6;--ink2:#B4BDD3;--ink3:#8A94AE;--mut:#9AA3BC;--line:#243050;--line2:#1B2643;--pri:#4C82FF;--pri-d:#3B6FF0;--pri-s:#1A2A55;--ok-s:#0F2E25;--warn-s:#33270E;--bad-s:#3A1620;--sh20:none}
html[data-tema=escuro] body{background:var(--paper);color:var(--ink)}
html[data-tema=escuro] .kanban .kcol,html[data-tema=escuro] .kcol{background:#0F1830}
html[data-tema=escuro] .cp17,html[data-tema=escuro] .panel.ia,html[data-tema=escuro] .tc-ban{background:var(--card)!important;border-color:var(--line)!important}
html[data-tema=escuro] .toast{background:#24314F}html[data-tema=escuro] .modal,html[data-tema=escuro] .mn-l{background:var(--card);color:var(--ink)}
html[data-tema=escuro] .btn.sec{background:var(--card);color:var(--ink)!important;border-color:var(--line)}
html[data-tema=escuro] .inp,html[data-tema=escuro] select.inp,html[data-tema=escuro] textarea.inp{background:#0E1730;color:var(--ink);border-color:var(--line)}
html[data-tema=escuro] .pill{background:#1E2947;color:var(--ink2)}
html[data-tema=escuro] .tbl-wrap,html[data-tema=escuro] .panel,html[data-tema=escuro] .kpi,html[data-tema=escuro] .kcard{background:var(--card);border-color:var(--line)}
html[data-tema=escuro] [style*="background:#fff"],html[data-tema=escuro] [style*="background: #fff"]{background:var(--card)!important}
body,button,input,select,textarea{font-family:var(--f-txt)}
h1,h2,h3,h4,.kpi b,.funil-l b,.modal-h h2,.modal-h h3{font-family:var(--f-disp)}
.app{grid-template-columns:248px 1fr!important;transition:grid-template-columns .18s}
.side{background:var(--nx-navy)!important;color:#fff!important;border-right:0!important;width:auto!important;padding:18px 12px 14px!important;overflow:hidden}
.side .marca{padding:2px 8px 0}
.side .marca .lg-w,.side .marca .lg-rh{color:#fff!important}.side .marca .lg-sub{color:#9FB2DD!important}
.side .emp{color:#9FB2DD!important;border-bottom:1px solid rgba(255,255,255,.08)!important;padding:0 8px 14px!important;margin:8px 0 12px!important;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.side .nav{gap:4px!important}
.side .nav button{color:#C3CDE6!important;font-size:14.5px!important;padding:10px 12px!important;border-radius:12px!important;min-height:44px;white-space:nowrap}
.side .nav button svg{color:#8FA3D1!important;width:20px!important;height:20px!important;flex:0 0 20px!important}
.side .nav button:hover{background:rgba(255,255,255,.07)!important;color:#fff!important}
.side .nav button.on{background:var(--nx-blue)!important;color:#fff!important;box-shadow:0 6px 18px rgba(26,92,255,.35)}
.side .nav button.on svg{color:#fff!important}
.side .nav .n20-c{margin-left:auto;background:rgba(255,255,255,.14);color:#fff;border-radius:999px;font-size:12px;font-weight:700;padding:1px 8px}
.side .nav button.on .n20-c{background:rgba(255,255,255,.25)}
.side .eu{border-top:1px solid rgba(255,255,255,.08)!important;color:#fff!important}
.side .eu b{color:#fff!important}.side .eu span{color:#9FB2DD!important}.side .eu .btn{color:#C3CDE6!important}
.side .eu .btn:hover{background:rgba(255,255,255,.07)!important}
.s20-rec{display:flex;align-items:center;gap:10px;width:100%;border:0;background:none;color:#8FA3D1;padding:9px 12px;border-radius:10px;cursor:pointer;font-weight:600;font-size:13.5px;margin-bottom:6px;min-height:40px;white-space:nowrap}
.s20-rec:hover{background:rgba(255,255,255,.07);color:#fff}.s20-rec svg{width:19px;height:19px;flex:0 0 19px}
body.m20-curto .app{grid-template-columns:76px 1fr!important}
body.m20-curto .side .nav button span,body.m20-curto .side .nav .n20-c,body.m20-curto .side .emp,body.m20-curto .side .eu b,body.m20-curto .side .eu span,body.m20-curto .s20-rec span,body.m20-curto .side .marca .lg-t{display:none!important}
body.m20-curto .side .nav button{justify-content:center;padding:10px!important}
body.m20-curto .side .eu .btn{justify-content:center;padding:6px 0!important}
.main{background:var(--paper)}
.top{padding:20px 32px 0!important;align-items:center!important;gap:16px;flex-wrap:wrap;position:sticky;top:0;z-index:20;background:color-mix(in srgb,var(--paper) 97%,transparent);backdrop-filter:blur(8px)}
.top>div:first-child{flex:1;min-width:240px}
.top h1{font-size:26px!important;letter-spacing:-.02em}
#t-sub{font-size:14px!important;margin-top:2px!important}
.t20-ac{display:flex;align-items:center;gap:8px}
.t20-b{display:inline-flex;align-items:center;gap:8px;height:42px;min-width:42px;padding:0 12px;border-radius:12px;border:1px solid var(--line);background:var(--card);color:var(--ink2);cursor:pointer;font-weight:600;font-size:14px;position:relative}
.t20-b:hover{border-color:var(--pri);color:var(--pri)}.t20-b svg{width:19px;height:19px}
.t20-k{min-width:260px;justify-content:flex-start;color:var(--ink3)}.t20-k kbd{margin-left:auto;font:600 11.5px var(--f-txt);background:var(--line2);border:1px solid var(--line);border-radius:6px;padding:1px 6px;color:var(--ink2)}
.t20-n{position:absolute;top:-6px;right:-6px;min-width:19px;height:19px;border-radius:999px;background:#E5484D;color:#fff;font-size:11.5px;font-weight:800;display:grid;place-items:center;padding:0 5px;border:2px solid var(--paper)}
.sub20[hidden]{display:none!important}.sub20{display:flex;gap:4px;width:100%;margin-top:14px;border-bottom:1px solid var(--line);overflow-x:auto}
.sub20 button{border:0;background:none;padding:10px 14px 11px;font-weight:600;font-size:14.5px;color:var(--ink2);cursor:pointer;border-bottom:2px solid transparent;margin-bottom:-1px;white-space:nowrap;min-height:44px;display:inline-flex;align-items:center;gap:7px}
.sub20 button:hover{color:var(--ink)}.sub20 button.on{color:var(--pri);border-bottom-color:var(--pri)}
.sub20 .c{background:var(--pri-s);color:var(--pri-d);border-radius:999px;font-size:12px;padding:0 7px;font-weight:700}
#view{padding:20px 32px 56px!important;max-width:1480px!important}
.panel{border-radius:16px!important;box-shadow:var(--sh20)}
.kpi{border-radius:16px!important;box-shadow:var(--sh20)}
.btn{border-radius:10px!important;min-height:40px}.btn.sm{min-height:34px;border-radius:9px!important}
.tbl-wrap{border-radius:16px!important;box-shadow:var(--sh20)}
.tbl-wrap th.s20{cursor:pointer;user-select:none;white-space:nowrap}.tbl-wrap th.s20:hover{color:var(--ink)}
.tbl-wrap th.s20 i{font-style:normal;opacity:.35;margin-left:4px;font-size:11px}.tbl-wrap th.s20.on i{opacity:1;color:var(--pri)}
.tabs button{min-height:44px}
/* painel */
.k20{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:14px;margin-bottom:16px}
.k20 button{all:unset;box-sizing:border-box;cursor:pointer;background:var(--card);border:1px solid var(--line);border-radius:16px;padding:16px 18px;display:flex;flex-direction:column;gap:4px;box-shadow:var(--sh20);transition:border-color .15s,transform .15s}
.k20 button:hover{border-color:var(--pri);transform:translateY(-1px)}.k20 button:focus-visible{outline:2px solid var(--pri);outline-offset:2px}
.k20 .r{display:flex;align-items:center;justify-content:space-between;color:var(--ink2);font-size:13.5px;font-weight:600}
.k20 .r svg{width:18px;height:18px;color:var(--ink3)}
.k20 b{font:800 32px/1.1 var(--f-disp);letter-spacing:-.03em;color:var(--ink)}
.k20 .tr{font-size:12.5px;font-weight:700;display:inline-flex;align-items:center;gap:3px}.k20 .tr svg{width:14px;height:14px}
.k20 .tr.up{color:var(--ok)}.k20 .tr.dn{color:var(--bad)}.k20 .tr.eq{color:var(--ink3)}
.p20g{display:grid;grid-template-columns:minmax(0,1.7fr) minmax(300px,1fr);gap:16px;align-items:start}
.q20 h2,.a20 h2{display:flex;align-items:center;gap:8px;font-size:17px}
.q20-l{list-style:none;margin:12px 0 0;padding:0;display:grid;gap:8px}
.q20-l li{display:flex;align-items:center;gap:12px;border:1px solid var(--line);border-radius:14px;padding:10px 12px;background:var(--card)}
.q20-l li:hover{border-color:#B8C6F5}
.q20-l .cp17-ic{flex:0 0 36px}
.q20-l .t{flex:1;min-width:0}.q20-l .t b{display:block;font-size:14.5px}.q20-l .t>span{display:block;color:var(--ink3);font-size:13px}
.q20-tag{font-style:normal;display:inline-block;font-size:11px;font-weight:800;letter-spacing:.04em;text-transform:uppercase;border-radius:6px;padding:2px 7px;margin-right:6px;vertical-align:1px}
.q20-tag.u{background:var(--bad-s);color:var(--bad)}.q20-tag.h{background:var(--warn-s);color:var(--warn)}
.q20-mais{margin-top:10px}
.a20-l{list-style:none;margin:10px 0 0;padding:0;display:grid;gap:8px}
.a20-l li{display:grid;grid-template-columns:58px 1fr auto;gap:10px;align-items:center;padding:10px 0;border-bottom:1px solid var(--line2)}
.a20-l li:last-child{border-bottom:0}
.a20-h{font:800 17px var(--f-disp);color:var(--ink)}.a20-h small{display:block;font:600 11.5px var(--f-txt);color:var(--ink3)}
.a20-l .t b{display:block;font-size:14.5px}.a20-l .t span{color:var(--ink3);font-size:13px}
.a20-d{font-size:12.5px;font-weight:700;color:var(--ink3);text-transform:uppercase;letter-spacing:.05em;margin:14px 0 2px}
/* vagas */
.vg20-f{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin:0 0 12px}
.ch20{display:inline-flex;align-items:center;gap:6px;border:1px solid var(--line);background:var(--card);color:var(--ink2);border-radius:999px;padding:6px 12px;font-weight:600;font-size:13.5px;cursor:pointer;min-height:36px}
.ch20:hover{border-color:var(--pri)}.ch20.on{background:var(--pri-s);border-color:var(--pri);color:var(--pri-d)}
.ch20 i{font-style:normal;background:var(--line2);border-radius:999px;padding:0 7px;font-size:12px}.ch20.on i{background:#fff;color:var(--pri-d)}
.vg20-m{display:flex;flex-wrap:wrap;gap:6px;margin-top:6px}
.vg20-m span{display:inline-flex;align-items:center;gap:5px;font-size:12.5px;color:var(--ink2);background:var(--line2);border-radius:7px;padding:2px 8px}
.vg20-m span.o{background:var(--pri-s);color:var(--pri-d)}.vg20-m span.w{background:var(--warn-s);color:var(--warn)}
.vg20-m svg{width:13px;height:13px}
tr.vg20-r{cursor:pointer}tr.vg20-r:hover td{background:color-mix(in srgb,var(--pri-s) 45%,transparent)}
.mn-b.vg20-ac{border:1px solid var(--line)!important;color:var(--ink)!important;background:var(--card)!important;gap:4px}
.av20{display:flex;gap:12px;align-items:center;flex-wrap:wrap;padding:12px 16px;border:1px solid #F1C98A;background:var(--warn-s);border-radius:14px;margin-bottom:14px}
.av20 b{color:var(--ink)}.av20 span{color:var(--ink2);font-size:14px}
/* candidatos */
.leg20{margin:10px 2px 0;font-size:13px;color:var(--ink3)}.leg20 b{color:var(--ink2)}
.kcol h3 .pz20{margin-left:auto;font-size:11.5px;font-weight:600;color:var(--ink3);background:none!important;padding:0!important}
.l20-f{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-bottom:10px}
.l20-f .inp{width:auto}
.l20-s{display:flex;gap:6px;flex-wrap:wrap;align-items:center;margin-bottom:12px}
.l20-s .ch20 .xx{border:0;background:none;color:inherit;cursor:pointer;padding:0;display:inline-flex}.l20-s .ch20 .xx svg{width:13px;height:13px}
.l20 td .nm{display:flex;align-items:center;gap:10px}.l20 td .nm b{display:block}.l20 td .nm div span{font-size:12.5px;color:var(--ink3)}
.l20 tr.sel td{background:color-mix(in srgb,var(--pri-s) 70%,transparent)}
.l20 tbody tr{cursor:pointer}
.et20{display:inline-flex;align-items:center;gap:6px;font-weight:700;font-size:12.5px;border-radius:999px;padding:3px 10px;background:color-mix(in srgb,var(--c) 14%,transparent);color:var(--c)}
.et20::before{content:"";width:7px;height:7px;border-radius:50%;background:var(--c)}
#l20-lote{position:sticky;bottom:14px;z-index:15}.lote20{display:flex;gap:8px;align-items:center;flex-wrap:wrap;background:var(--nx-navy);color:#fff;border-radius:14px;padding:10px 14px;margin-top:12px;box-shadow:0 14px 34px rgba(10,23,51,.3)}
.lote20 b{margin-right:6px}.lote20 .inp{width:auto;min-height:36px;background:#fff;color:#0A1733}
.lote20 .btn.sec{background:transparent!important;border-color:rgba(255,255,255,.3)!important;color:#fff!important}
/* ficha em painel lateral */
#modal-root .ov.gav20{justify-content:flex-end;align-items:stretch;padding:0;background:rgba(10,23,51,.35)}
#modal-root .ov.gav20 .modal{max-width:min(880px,96vw);width:100%;min-height:100vh;border-radius:20px 0 0 20px;margin:0;animation:gv20 .2s ease-out;box-shadow:-20px 0 60px rgba(10,23,51,.2)}
#modal-root .ov.gav20 .modal-h{position:sticky;top:0;background:var(--card);z-index:2;border-radius:20px 0 0 0}
#modal-root .ov.gav20 .modal-f{position:sticky;bottom:0;background:var(--card)}
@keyframes gv20{from{transform:translateX(40px);opacity:.4}to{transform:none;opacity:1}}
/* avaliações */
.qs20-f{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin:-4px 0 12px}
.sem20{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:8px}
.sem20 .d{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:10px;min-height:180px}
.sem20 .d.hj{border-color:var(--pri);box-shadow:0 0 0 2px var(--pri-s)}
.sem20 .d h4{font-size:12.5px;text-transform:uppercase;letter-spacing:.05em;color:var(--ink3);margin:0 0 8px;font-weight:700}.sem20 .d h4 b{display:block;font:800 20px var(--f-disp);color:var(--ink);letter-spacing:0;text-transform:none}
.sem20 .e{display:block;width:100%;text-align:left;border:0;border-left:3px solid var(--e-entrevista,#C2730A);background:color-mix(in srgb,var(--e-entrevista,#C2730A) 10%,transparent);border-radius:8px;padding:6px 8px;margin-bottom:6px;cursor:pointer;color:var(--ink);font-size:12.5px}
.sem20 .e b{display:block;font-size:13px}
.sem20 .l{display:block;border:1px dashed var(--ok);color:var(--ok);border-radius:8px;padding:4px 8px;margin-bottom:6px;font-size:12.5px;font-weight:600}
.sem20-n{display:flex;align-items:center;gap:8px;margin-bottom:12px}
/* configurações */
.cfg20{display:grid;grid-template-columns:250px minmax(0,1fr);gap:20px;align-items:start}
.cfg20-m{position:sticky;top:150px;background:var(--card);border:1px solid var(--line);border-radius:16px;padding:10px;box-shadow:var(--sh20)}
.cfg20-m .inp{margin-bottom:8px}
.cfg20-m .tabs{display:flex;flex-direction:column;border:0;margin:0;gap:2px}
.cfg20-m .tabs button{text-align:left;border-radius:10px;box-shadow:none!important;padding:10px 12px}
.cfg20-m .tabs button.on{background:var(--pri-s);color:var(--pri-d)}
.cfg20-m .tabs button[hidden]{display:none}
.mp20{margin:-4px 0 14px;padding:10px 12px;border-radius:12px;background:var(--line2);font-size:13.5px;color:var(--ink2);white-space:pre-wrap}
.mp20 b{display:block;font-size:11.5px;text-transform:uppercase;letter-spacing:.05em;color:var(--ink3);margin-bottom:4px}
.mp20.av{background:var(--warn-s);color:var(--warn)}
/* arrastar arquivo */
.dz20{display:flex;align-items:center;gap:12px;border:1.5px dashed var(--line);border-radius:14px;padding:14px 16px;background:var(--card);cursor:pointer;color:var(--ink2);font-size:14px;transition:border-color .15s,background .15s}
.dz20:hover,.dz20.on{border-color:var(--pri);background:var(--pri-s)}.dz20 svg{width:26px;height:26px;color:var(--pri);flex:none}
.dz20 b{color:var(--ink);display:block}.dz20 .nm{font-size:12.5px;color:var(--ok);font-weight:600}
.dz20-in{position:absolute!important;width:1px!important;height:1px!important;opacity:0!important;pointer-events:none}
/* busca geral e avisos */
#k20{position:fixed;inset:0;z-index:90;background:rgba(10,23,51,.42);display:flex;align-items:flex-start;justify-content:center;padding:12vh 16px}
#k20 .bx{width:min(640px,100%);background:var(--card);border-radius:18px;box-shadow:0 30px 80px rgba(10,23,51,.35);overflow:hidden;color:var(--ink)}
#k20 .in{display:flex;align-items:center;gap:10px;padding:14px 16px;border-bottom:1px solid var(--line)}
#k20 .in svg{width:20px;height:20px;color:var(--ink3)}
#k20 .in input{flex:1;border:0;outline:0;background:none;font-size:17px;color:var(--ink)}
#k20 .rs{max-height:56vh;overflow:auto;padding:6px}
#k20 .g{font-size:11.5px;font-weight:800;color:var(--ink3);text-transform:uppercase;letter-spacing:.06em;padding:10px 10px 4px}
#k20 .it{display:flex;align-items:center;gap:10px;width:100%;border:0;background:none;text-align:left;padding:9px 10px;border-radius:10px;cursor:pointer;color:var(--ink);font-size:14.5px;min-height:44px}
#k20 .it span{color:var(--ink3);font-size:13px;margin-left:auto}
#k20 .it.on{background:var(--pri-s)}#k20 .it svg{width:18px;height:18px;color:var(--ink3);flex:none}
#k20 .vz{padding:24px;text-align:center;color:var(--ink3)}
#k20 .rp{display:flex;gap:14px;padding:8px 14px;border-top:1px solid var(--line);font-size:12px;color:var(--ink3)}
#n20{position:fixed;z-index:85;width:min(420px,calc(100vw - 24px));background:var(--card);border:1px solid var(--line);border-radius:16px;box-shadow:0 24px 60px rgba(10,23,51,.25);padding:8px;color:var(--ink)}
#n20 h3{font-size:15px;padding:8px 10px 6px;margin:0}
#n20 button.it{display:flex;gap:10px;align-items:flex-start;width:100%;border:0;background:none;text-align:left;padding:10px;border-radius:12px;cursor:pointer;color:var(--ink)}
#n20 button.it:hover{background:var(--line2)}#n20 .it b{display:block;font-size:14px}#n20 .it span{display:block;font-size:12.5px;color:var(--ink3)}
#n20 .vz{padding:18px 10px;color:var(--ink3);font-size:14px}
@media(max-width:1180px){.k20{grid-template-columns:repeat(2,minmax(0,1fr))}.p20g{grid-template-columns:1fr}.t20-k{min-width:0}.t20-k .tx,.t20-k kbd{display:none}.cfg20{grid-template-columns:1fr}.cfg20-m{position:static}.sem20{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media(max-width:900px){.app{grid-template-columns:1fr!important}.side{padding:10px!important}.s20-rec{display:none}.top{position:static;padding:14px 16px 0!important}#view{padding:14px 16px 40px!important}}
@media print{.side,.top .t20-ac,.sub20{display:none!important}}
`;
  document.head.insertAdjacentHTML('beforeend', `<style id="rs20-css">${CSS}</style>`);
  const temaAplicar = () => { const t = LS('rs20:tema') || 'claro'; document.documentElement.dataset.tema = t; const m = document.querySelector('meta[name=theme-color]'); if (m) m.content = t === 'escuro' ? '#0B1224' : '#0A1733'; const b = document.getElementById('t20-tema'); if (b) { b.innerHTML = t === 'escuro' ? IC.sol : IC.lua; b.title = t === 'escuro' ? 'Usar modo claro' : 'Usar modo escuro'; b.setAttribute('aria-label', b.title); } };
  temaAplicar();
  if (LS('rs20:curto') === '1') document.body.classList.add('m20-curto');

  /* ---------- estrutura: menu de 5 áreas, abas e barra do topo ---------- */
  function montar20() {
    const nav = $('.side .nav'); if (!nav || nav.dataset.v20) return; nav.dataset.v20 = '1';
    const orig = $$('button[data-v]', nav); VIS = new Set(orig.map(b => b.dataset.v)); if (VIS.has('cands')) VIS.add('lista20');
    const mk = $('.side .marca'); if (mk && typeof logoNexum === 'function') mk.innerHTML = logoNexum({ claro: true, tam: .7 });
    if (!ehGer()) {
      const box = document.createElement('div'); box.hidden = true; box.className = 'nav-orig'; orig.forEach(b => box.appendChild(b));
      nav.innerHTML = AREAS.filter(a => visiveis(a).length).map(a => `<button data-ar="${a.k}" title="${a.t}">${a.ic()}<span>${a.t}</span>${a.k === 'painel' ? '<em class="n20-c" hidden></em>' : ''}</button>`).join('');
      nav.appendChild(box);
      $$('button[data-ar]', nav).forEach(b => b.onclick = () => { const a = AREAS.find(x => x.k === b.dataset.ar), vs = visiveis(a), ult = LS('rs20:ult:' + a.k); go(vs.includes(ult) ? ult : vs[0]); });
    }
    const eu = $('.side .eu'); if (eu && !$('.s20-rec', eu)) { eu.insertAdjacentHTML('afterbegin', `<button type="button" class="s20-rec" id="s20-rec"></button>`); const rb = $('#s20-rec'); const pr = () => { const c = document.body.classList.contains('m20-curto'); rb.innerHTML = `${c ? IC.abrir : IC.recolher}<span>${c ? 'Abrir menu' : 'Recolher menu'}</span>`; rb.title = c ? 'Abrir menu' : 'Recolher menu'; }; pr(); rb.onclick = () => { document.body.classList.toggle('m20-curto'); LS('rs20:curto', document.body.classList.contains('m20-curto') ? '1' : '0'); pr(); }; }
    const top = $('.top'); if (top && !$('.t20-ac', top)) {
      top.insertAdjacentHTML('beforeend', `<div class="t20-ac"><button class="t20-b t20-k" id="t20-k" title="Buscar (Ctrl+K)">${IC.busca}<span class="tx">Buscar candidato, vaga ou tela</span><kbd>Ctrl K</kbd></button><button class="t20-b" id="t20-n" aria-label="Avisos" title="Avisos">${IC.sino}</button><button class="t20-b" id="t20-tema"></button></div><nav class="sub20" id="sub20" aria-label="Seções da área"></nav>`);
      $('#t20-k').onclick = abrirBusca; $('#t20-n').onclick = e => { e.stopPropagation(); abrirAvisos(); }; $('#t20-tema').onclick = () => { LS('rs20:tema', document.documentElement.dataset.tema === 'escuro' ? 'claro' : 'escuro'); temaAplicar(); }; temaAplicar();
    }
  }
  function marcar20() {
    const a = areaDe(S.view); $$('.side .nav button[data-ar]').forEach(b => b.classList.toggle('on', !!a && b.dataset.ar === a.k));
    if (a) LS('rs20:ult:' + a.k, S.view);
    const s = $('#sub20'); if (s) { const vs = a ? visiveis(a) : []; s.hidden = vs.length < 2; s.innerHTML = vs.map(v => `<button class="${v === S.view ? 'on' : ''}" data-v20="${v}">${v === 'lista20' ? IC.lista.replace('<svg', '<svg width="16" height="16"') : ''}${ABA[v] || v}${v === 'vagas' && ehEditorS() && (S.d.pedidos || []).filter(p => p.status === 'pendente').length ? `<span class="c">${(S.d.pedidos || []).filter(p => p.status === 'pendente').length}</span>` : ''}</button>`).join(''); $$('[data-v20]', s).forEach(b => b.onclick = () => go(b.dataset.v20)); }
    const t = $('#t-view'); if (t && a) t.textContent = a.t;
    const sb = $('#t-sub'); if (sb && S.view === 'lista20') sb.textContent = SUBT.lista20;
    contarAvisos();
  }
  const ehEditorS = () => typeof ehEditor === 'function' && ehEditor();
  { const _sh = shell; shell = function () { const r = _sh.apply(this, arguments); try { montar20(); marcar20(); } catch (e) { console.warn(e); } return r; }; }
  { const _go = go; go = function (v) { const r = _go.apply(this, arguments); try { marcar20(); } catch (e) { console.warn(e); } return r; }; }
  { const _rd = render; render = function () {
      if (S.view === 'lista20') { const el = $('#view'); if (!el) return; try { regEtapas(); } catch (e) { self.__eng && __eng(e); } try { vLista20(el); } catch (e) { console.warn(e); el.innerHTML = '<div class="panel empty"><b>Não foi possível abrir a lista</b>Tente de novo.</div>'; } try { marcar20(); } catch (e) { } return; }
      const r = _rd.apply(this, arguments); try { marcar20(); depois20(); } catch (e) { console.warn(e); } return r; }; }
  /* a ficha do candidato abre em painel lateral */
  if (typeof abrirCand === 'function') { const _ac = abrirCand; abrirCand = function () { const r = _ac.apply(this, arguments); try { const ov = $('#modal-root .ov'); if (ov) ov.classList.add('gav20'); } catch (e) { } return r; }; }

  /* ---------- fila única de prioridades ---------- */
  function vencidas20() { const hj = iso(); return (S.d.vagas || []).filter(v => v.status === 'aberta' && v.prazo && v.prazo < hj); }
  function prioridades20() {
    const it = [], ed = ehEditorS(); if (!S.d || !S.d.apps) return it;
    const venc = vencidas20();
    if (ed && venc.length) it.push({ ic: 'relogio', cor: 'w', u: 1, t: venc.length === 1 ? `A vaga ${venc[0].titulo}${venc[0].loja ? ` (${venc[0].loja})` : ''} passou do prazo` : `${venc.length} vagas passaram do prazo e seguem publicadas aqui`, s: 'As inscrições já fecharam no site. Encerre e dê o retorno ou prorrogue o prazo.', b: 'Encerrar ou prorrogar', f: abrirPrazos20 });
    const atr = S.d.apps.filter(a => typeof atrasoSLA === 'function' && atrasoSLA(a) > 0).sort((x, y) => atrasoSLA(y) - atrasoSLA(x));
    if (atr.length) it.push({ ic: 'relogio', cor: 'w', u: atrasoSLA(atr[0]) > 14 ? 1 : 0, h: 1, t: atr.length === 1 ? `${nomeVis(atr[0])} está parado(a) ${atrasoSLA(atr[0])} dias além do prazo da etapa` : `${atr.length} candidatos parados além do prazo da etapa`, s: atr.length === 1 ? `${ETAPA[etapaV(atr[0])] || atr[0].etapa} · ${vagaDe(atr[0].vagaId).titulo || atr[0].vagaTitulo || ''}` : `O mais antigo: ${nomeVis(atr[0])}, ${atrasoSLA(atr[0])} dias além do prazo.`, b: atr.length === 1 ? 'Ver ficha' : 'Ver lista', f: () => { if (atr.length === 1) return abrirCand(atr[0].id); L20().pre = 'atraso'; go('lista20'); } });
    if (ed) { const ped = (S.d.pedidos || []).filter(p => p.status === 'pendente'); if (ped.length) it.push({ ic: 'doc', h: 1, u: ped.some(p => p.urgencia === 'urgente') ? 1 : 0, t: ped.length === 1 ? `${ped[0].por || 'Uma loja'} pediu uma vaga de ${ped[0].cargo}` : `${ped.length} pedidos de vaga aguardando aprovação`, s: 'Aprove para abrir a vaga ou recuse com o motivo.', b: 'Ver pedidos', f: () => { S.vgAba = 'ped'; go('vagas'); } }); }
    try { const corr = S.d.apps.filter(a => !final(a)).map(a => ({ a, n: notas(a) })).filter(x => (x.n.tri && x.n.tri.pend) || x.n.testes.some(t => t.pend)); if (ed && corr.length) it.push({ ic: 'check', t: corr.length === 1 ? `Corrigir a resposta escrita de ${nomeVis(corr[0].a)}` : `${corr.length} respostas escritas esperando a sua nota`, s: 'As notas dos testes ficam incompletas até a correção.', b: 'Corrigir', f: () => abrirCand(corr[0].a.id, 'resp') }); } catch (e) { self.__eng && __eng(e); }
    let pp = []; try { pp = typeof proximosPassos17 === 'function' ? proximosPassos17() : []; } catch (e) { self.__eng && __eng(e); }
    pp.forEach(x => { if (/^Avaliar a entrevista|mandou mensagem|mandaram mensagem/.test(x.t)) x.h = 1; it.push(x); });
    return it.sort((a, b) => (b.u || 0) - (a.u || 0) || (b.h || 0) - (a.h || 0));
  }
  function abrirPrazos20() { if (typeof faixaPrazos !== 'function') return go('vagas'); const h = faixaPrazos(); if (!h) return toast('Nenhuma vaga com prazo para resolver.'); modal('Prazos das vagas', h.replace('<h2 style="margin:0 0 8px">Prazos das vagas</h2>', '<p class="hint" style="margin-top:0">Prorrogar mantém a vaga publicada com novo prazo. Fechar encerra a vaga e abre o retorno para quem não foi aprovado.</p>').replace('class="panel vp-box" id="vp-box"', 'class="vp-box" style="border:0;padding:0;margin:0;box-shadow:none"'), { size: 'lg', onMount: m => { ligarPrazos(m); } }); }
  const ligarItem = (li, x) => { const b = $('button', li); if (!b) return; b.onclick = () => { if (x.id === 'cp17-ia' && typeof analisarLote17 === 'function') return analisarLote17(semIA17(), b); if (x.f) x.f(); }; };
  function contarAvisos() { const n = $('#t20-n'); if (!n || !S.d || !S.d.apps) return; let q = 0; try { q = prioridades20().length; } catch (e) { } let c = $('.t20-n', n); if (!q) { if (c) c.remove(); } else { if (!c) { n.insertAdjacentHTML('beforeend', '<span class="t20-n"></span>'); c = $('.t20-n', n); } c.textContent = q > 9 ? '9+' : q; } n.setAttribute('aria-label', q ? `Avisos: ${q} para resolver` : 'Avisos'); const pc = $('.side .nav [data-ar=painel] .n20-c'); if (pc) { pc.hidden = !q; pc.textContent = q; } }

  /* ---------- Painel ---------- */
  function tend(a, b, inverso) { if (a === b) return `<span class="tr eq">igual ao período anterior</span>`; const up = a > b, bom = inverso ? !up : up; return `<span class="tr ${bom ? 'up' : 'dn'}">${up ? IC.sobe : IC.desce}${up ? '+' : ''}${a - b} vs. período anterior</span>`; }
  function painel20(el) {
    if (!S.d || !S.d.apps || $('.p20', el)) return;
    const D = 864e5, agoraMs = Date.now(), em = (s, de, ate) => { const t = Date.parse(s || 0); return t > agoraMs - de * D && t <= agoraMs - ate * D; };
    const hj = iso(), ap = S.d.apps, ativos = ap.filter(a => !final(a)), atr = ativos.filter(a => atrasoSLA(a) > 0).length;
    const pub = S.d.vagas.filter(v => v.status === 'aberta' && (!v.prazo || v.prazo >= hj)).length, vencN = vencidas20().length;
    const ins7 = ap.filter(a => em(a.criadoEm, 7, 0)).length, ins14 = ap.filter(a => em(a.criadoEm, 14, 7)).length;
    const mes = hj.slice(0, 7), dAnt = new Date(); dAnt.setDate(1); dAnt.setMonth(dAnt.getMonth() - 1); const mesAnt = iso(dAnt).slice(0, 7);
    const aprovM = m => ap.filter(a => etapaV(a) === 'aprovado' && ((a.decisao || {}).em || '').slice(0, 7) === m).length;
    const entH = S.d.ent.filter(e => e.status === 'agendada' && e.inicio.slice(0, 10) === hj).length, entS = S.d.ent.filter(e => e.status === 'agendada' && e.inicio.slice(0, 10) >= hj && e.inicio.slice(0, 10) <= iso(addD(new Date(), 6))).length;
    const k = `<div class="k20">
      <button data-k="vagas"><span class="r">Vagas publicadas ${ICONES.vagas}</span><b>${pub}</b>${vencN ? `<span class="tr dn">${plural(vencN, 'vencida')} ainda aberta${vencN > 1 ? 's' : ''}</span>` : '<span class="tr eq">todas no prazo</span>'}</button>
      <button data-k="novos"><span class="r">Inscrições em 7 dias ${ICONES.cands}</span><b>${ins7}</b>${tend(ins7, ins14)}</button>
      <button data-k="atraso"><span class="r">Em andamento ${IC.alvo}</span><b>${ativos.length}</b>${atr ? `<span class="tr dn">${plural(atr, 'parado')} além do prazo</span>` : '<span class="tr up">ninguém parado além do prazo</span>'}</button>
      <button data-k="aprov"><span class="r">Contratados no mês ${IC.estrela}</span><b>${aprovM(mes)}</b>${tend(aprovM(mes), aprovM(mesAnt))}</button></div>`;
    const it = prioridades20();
    const q = `<section class="panel q20"><div class="row" style="align-items:baseline"><h2>${icQ('ia')}Prioridades</h2><span class="sp"></span><span class="hint">${it.length ? `${plural(it.length, 'coisa')} para resolver, das mais urgentes para as outras` : ''}</span></div>
      ${it.length ? `<ul class="q20-l">${it.slice(0, 8).map((x, i) => `<li><span class="cp17-ic ${x.cor || ''}">${icQ(x.ic)}</span><div class="t"><b>${x.u ? '<em class="q20-tag u">Urgente</em>' : x.h ? '<em class="q20-tag h">Hoje</em>' : ''}${esc(x.t)}</b><span>${esc(x.s)}</span></div><button class="btn ${i ? 'sec' : ''} sm">${esc(x.b)}</button></li>`).join('')}</ul>${it.length > 8 ? `<button class="btn ghost sm q20-mais" id="q20-m">Ver mais ${it.length - 8}</button>` : ''}`
        : `<p class="cp17-ok" style="margin-top:12px">${icQ('ok')}Tudo em dia. Nenhuma vaga vencida, ninguém parado além do prazo e nenhuma mensagem sem resposta.</p>`}</section>`;
    const lst = S.d.ent.filter(e => e.status === 'agendada' && e.inicio.slice(0, 10) >= hj).sort((a, b) => a.inicio.localeCompare(b.inicio)), hoje = lst.filter(e => e.inicio.slice(0, 10) === hj), dps = lst.filter(e => e.inicio.slice(0, 10) > hj).slice(0, 3);
    const linha = e => { const a = S.d.apps.find(x => x.id === e.appId), conf = a && (a.confirmacoes || {})[e.id]; return `<li><span class="a20-h">${fhm(e.inicio)}<small>${e.duracao || 30} min</small></span><div class="t"><b>${esc(e.candNome)}</b><span>${esc(e.vagaTitulo || '')} · ${e.tipo === 'video' ? 'vídeo' : e.tipo === 'presencial' ? 'presencial' : 'telefone'}${conf ? ' · confirmou' : ''}</span></div>${e.tipo === 'video' && e.inicio.slice(0, 10) === hj ? `<button class="btn sm" data-sala20="${e.id}">Entrar</button>` : `<button class="btn ghost sm" data-ab20="${e.appId}">Ficha</button>`}</li>`; };
    const ag = `<section class="panel a20"><div class="row" style="align-items:baseline"><h2>${IC.cal.replace('<svg', '<svg width="19" height="19" style="color:var(--pri)"')}Agenda de hoje</h2><span class="sp"></span><span class="hint">${new Date().toLocaleDateString('pt-BR', { weekday: 'long', day: '2-digit', month: 'long' })}</span></div>
      ${hoje.length ? `<ul class="a20-l">${hoje.map(linha).join('')}</ul>` : '<p class="hint" style="margin:12px 0 0">Nenhuma entrevista hoje.</p>'}
      ${dps.length ? `<p class="a20-d">Próximas</p><ul class="a20-l">${dps.map(e => linha(e).replace('<span class="a20-h">', `<span class="a20-h"><small>${new Date(e.inicio).toLocaleDateString('pt-BR', { weekday: 'short', day: '2-digit' })}</small>`)).join('')}</ul>` : ''}
      <div class="row" style="margin-top:12px;gap:8px"><button class="btn sec sm" id="a20-sem">Ver a semana</button>${ehEditorS() ? '<button class="btn ghost sm" id="a20-ag">Agendar entrevista</button>' : ''}</div></section>`;
    const box = document.createElement('div'); box.className = 'p20'; box.innerHTML = `${k}<div class="p20g">${q}${ag}</div>`;
    const kp = $('.kpis', el); if (kp) kp.replaceWith(box); else el.prepend(box);
    const fa = $('[data-fe=aprovado]', el); if (fa && !fa.dataset.v20) { fa.dataset.v20 = 1; $('b', fa).textContent = aprovM(mes); $('span', fa).textContent = 'Aprovados no mês'; }
    ['#cp17', '#vp-box'].forEach(s => { const x = $(s, el); if (x) x.remove(); });
    const cols = $$(':scope > .cols', el); cols.forEach(c => { if (/Entrevistas de hoje|Respostas escritas para corrigir|Parados há mais de 7 dias/.test(c.textContent)) c.remove(); });
    const lis = $$('.q20-l li', box); lis.forEach((li, i) => ligarItem(li, it[i]));
    const mm = $('#q20-m', box); if (mm) mm.onclick = () => { const ul = $('.q20-l', box); ul.insertAdjacentHTML('beforeend', it.slice(8).map(x => `<li><span class="cp17-ic ${x.cor || ''}">${icQ(x.ic)}</span><div class="t"><b>${esc(x.t)}</b><span>${esc(x.s)}</span></div><button class="btn sec sm">${esc(x.b)}</button></li>`).join('')); $$('li', ul).slice(8).forEach((li, j) => ligarItem(li, it[8 + j])); mm.remove(); };
    $$('[data-k]', box).forEach(b => b.onclick = () => { const k = b.dataset.k; if (k === 'vagas') return go('vagas'); L20().pre = k === 'novos' ? 'novos' : k === 'aprov' ? 'aprov' : 'atraso'; go('lista20'); });
    $$('[data-sala20]', box).forEach(b => b.onclick = () => salaHost(S.d.ent.find(e => e.id === b.dataset.sala20)));
    $$('[data-ab20]', box).forEach(b => b.onclick = () => abrirCand(b.dataset.ab20));
    $('#a20-sem', box).onclick = () => { S.entAba = 'sem'; go('ent'); }; const ag2 = $('#a20-ag', box); if (ag2) ag2.onclick = () => { S.entAba = 'agendar'; go('ent'); };
  }
  { const _vp = vPainel; vPainel = function (el) { const r = _vp.apply(this, arguments); try { painel20(el); } catch (e) { console.warn(e); } return r; }; }
  { const _ps = painelSLA; painelSLA = function (el) { if (el && $('.p20', el)) return; return _ps.apply(this, arguments); }; }

  /* ---------- Vagas ---------- */
  const st20 = v => { if (v.status === 'aberta') return v.prazo && v.prazo < iso() ? ['warn', 'Inscrições encerradas'] : ['ok', 'Publicada']; if (v.status === 'pausada') return ['', 'Pausada']; return ['', 'Fechada']; };
  const stK = v => ({ 'Publicada': 'pub', 'Inscrições encerradas': 'enc', 'Pausada': 'pau', 'Fechada': 'fec' })[st20(v)[1]];
  const ICP = { loja: I('<path d="M3 9l1.5-5h15L21 9"/><path d="M4 9v11h16V9"/><path d="M9 20v-6h6v6"/>'), prazo: I('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'), orig: I('<path d="M4 12h12M12 6l6 6-6 6"/>'), data: I('<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18"/>') };
  function vagas20(el) {
    const tb = $('table', el); if (!tb || tb.dataset.v20) return; tb.dataset.v20 = '1';
    const F = S.vg20 || (S.vg20 = { st: 'ativas', loja: '' }), rows = $$('tbody tr', tb).map(tr => { const b = $('[data-vc]', tr); return { tr, v: b ? vagaDe(b.dataset.vc) : null }; }).filter(x => x.v && x.v.id);
    const cont = { ativas: 0, pub: 0, enc: 0, pau: 0, fec: 0, todas: rows.length };
    rows.forEach(({ tr, v }) => {
      const [c, t] = st20(v), k = stK(v); cont[k]++; if (k !== 'fec') cont.ativas++;
      const p = $('td:nth-child(2) .pill', tr); if (p) { p.className = `pill ${c}`; p.textContent = t; }
      const td = tr.cells[0], h = $('.hint', td), mesmo = rows.filter(x => low(x.v.titulo) === low(v.titulo)).length > 1;
      const orig = v.clienteNome ? `Seleção para ${esc(v.clienteNome)}` : v.pedidoId ? 'Pedido de loja' : `Criada pelo RH${v.por ? ` (${esc(v.por)})` : ''}`;
      const pz = v.prazo ? (v.prazo < iso() ? `<span class="w">${ICP.prazo}Prazo venceu ${fd(v.prazo)}</span>` : `<span>${ICP.prazo}Inscrições até ${fd(v.prazo)}</span>`) : `<span>${ICP.prazo}Sem prazo</span>`;
      const meta = `<div class="vg20-m"><span class="${mesmo ? 'o' : ''}">${ICP.loja}${esc(v.loja || 'Sem loja definida')}</span>${pz}<span>${ICP.orig}${orig}</span><span>${ICP.data}Aberta em ${fd(v.criadoEm)}</span></div>`;
      if (h) { h.textContent = [v.local, v.modalidade, v.contrato].filter(Boolean).join(', '); h.insertAdjacentHTML('afterend', meta); } else td.insertAdjacentHTML('beforeend', meta);
      const pl = $(':scope > .pill', td); if (pl && v.loja) pl.remove();
      const vc = $('[data-vc]', tr), ml = $('.mn-l', tr), mb = $('.mn-b', tr);
      if (vc && ml) { vc.className = 'btn ghost sm'; ml.prepend(vc); let ref = vc; [['[data-va2]', 'Arte para Instagram e WhatsApp'], ['[data-dvv]', 'Divulgar em vários sites']].forEach(([s, t]) => { const x = $(s, tr); if (x && x.parentElement !== ml) { x.className = 'btn ghost sm'; x.textContent = t; ref.after(x); ref = x; } }); }
      if (mb) { mb.classList.add('vg20-ac'); mb.innerHTML = `Ações ${IC.desce.replace('<svg', '<svg width="15" height="15"')}`; mb.setAttribute('aria-label', `Ações da vaga ${v.titulo}`); }
      tr.classList.add('vg20-r'); tr.dataset.st = k; tr.dataset.loja = v.loja || '';
      tr.onclick = e => { if (e.target.closest('button,a,.mn,input,select')) return; S.vagaSel = v.id; go('cands'); };
    });
    const lojas = [...new Set(rows.map(x => x.v.loja).filter(Boolean))].sort();
    const ch = [['ativas', 'Ativas'], ['pub', 'Publicadas'], ['enc', 'Inscrições encerradas'], ['pau', 'Pausadas'], ['fec', 'Fechadas'], ['todas', 'Todas']];
    const venc = vencidas20();
    const bar = document.createElement('div'); bar.innerHTML = `${venc.length && ehEditorS() ? `<div class="av20">${icQ('relogio')}<div style="flex:1;min-width:220px"><b>${venc.length === 1 ? `A vaga ${esc(venc[0].titulo)} passou do prazo` : `${venc.length} vagas passaram do prazo`}</b><br><span>As inscrições já fecharam no site, mas a vaga segue aberta aqui. Encerre e dê o retorno ou prorrogue.</span></div><button class="btn sm" id="vg20-pz">Encerrar ou prorrogar</button></div>` : ''}
      <div class="vg20-f" role="group" aria-label="Filtrar vagas">${ch.map(([k, t]) => `<button class="ch20 ${F.st === k ? 'on' : ''}" data-st20="${k}">${t} <i>${cont[k]}</i></button>`).join('')}${lojas.length > 1 ? `<select class="inp" id="vg20-lj" style="width:auto;min-height:36px" aria-label="Loja"><option value="">Todas as lojas</option>${lojas.map(l => `<option ${l === F.loja ? 'selected' : ''}>${esc(l)}</option>`).join('')}</select>` : ''}</div>`;
    tb.closest('.tbl-wrap').before(bar);
    const ap = () => rows.forEach(({ tr, v }) => { const k = stK(v); tr.hidden = !((F.st === 'todas' || (F.st === 'ativas' ? k !== 'fec' : k === F.st)) && (!F.loja || v.loja === F.loja)); });
    ap(); $$('[data-st20]', bar).forEach(b => b.onclick = () => { F.st = b.dataset.st20; $$('[data-st20]', bar).forEach(x => x.classList.toggle('on', x === b)); ap(); });
    const lj = $('#vg20-lj', bar); if (lj) lj.onchange = () => { F.loja = lj.value; ap(); };
    const pz = $('#vg20-pz', bar); if (pz) pz.onclick = abrirPrazos20;
    const th = $$('thead th', tb); if (th[1]) th[1].textContent = 'Situação';
  }
  { const _vl = vVagasLista; vVagasLista = function (el) { const r = _vl.apply(this, arguments); try { vagas20(el); } catch (e) { console.warn(e); } return r; }; }
  if (typeof formVaga === 'function') { const _fv = formVaga; formVaga = function () { const r = _fv.apply(this, arguments); try { const s = $('#modal-root #v-st'); if (s) { const o = { aberta: 'Publicada (recebe inscrições até o prazo)', pausada: 'Pausada (some do site, processo continua)', fechada: 'Fechada (processo encerrado)' }; $$('option', s).forEach(x => { if (o[x.value]) x.textContent = o[x.value]; }); const lb = $('#modal-root label[for="v-st"]'); if (lb) lb.textContent = 'Situação da vaga'; } } catch (e) { } return r; }; }

  /* ---------- Candidatos: funil ---------- */
  function funil20(el) {
    $$('.kcol', el).forEach(k => { const p = typeof prazoEtapa === 'function' ? prazoEtapa(k.dataset.col) : 0, h = $('h3', k); if (p && h && !$('.pz20', h)) h.insertAdjacentHTML('beforeend', `<span class="pz20" title="Prazo da etapa, definido em Gestão > Configurações">prazo ${p} ${p === 1 ? 'dia' : 'dias'}</span>`); });
    if (!$('.leg20', el)) { const temAst = $$('.kcard .ch i', el).some(i => /\*$/.test(i.textContent)); const kb = $('.kanban', el); if (kb) kb.insertAdjacentHTML('afterend', `<p class="leg20">${temAst ? '<b>* Nota parcial:</b> o teste tem resposta escrita esperando a sua correção. ' : ''}Arraste o cartão para mudar a etapa. Os prazos de cada etapa ficam em Gestão &gt; Configurações &gt; Prazos das etapas.</p>`); }
  }
  { const _vc = vCands; vCands = function (el) { const r = _vc.apply(this, arguments); try { funil20(el); } catch (e) { console.warn(e); } return r; }; }

  /* ---------- Candidatos: lista com filtros salvos e ações em lote ---------- */
  function L20() { return S.l20 || (S.l20 = { q: '', vaga: '', etapa: '', loja: '', pre: '', enc: false, sort: ['dias', -1], sel: new Set() }); }
  const COR_ET = k => `var(--e-${['inscrito', 'triagem', 'teste', 'entrevista', 'aprovado', 'reprovado', 'desistiu'].includes(k) ? k : 'entrevista'})`;
  const PRE = { atraso: 'Parados além do prazo', novos: 'Inscritos nos últimos 7 dias', aprov: 'Contratados no mês', ent: 'Na entrevista' };
  function filtrarL20() {
    const F = L20(), q = low(F.q), hj = iso(), mes = hj.slice(0, 7), sete = Date.now() - 7 * 864e5;
    return S.d.apps.filter(a => !a.anonimizado).filter(a => {
      const e = etapaV(a), v = vagaDe(a.vagaId);
      if (F.pre === 'atraso' && !(atrasoSLA(a) > 0)) return false;
      if (F.pre === 'novos' && !(Date.parse(a.criadoEm || 0) >= sete)) return false;
      if (F.pre === 'aprov' && !(e === 'aprovado' && ((a.decisao || {}).em || '').slice(0, 7) === mes)) return false;
      if (F.pre === 'ent' && e !== 'entrevista') return false;
      if (!F.enc && !F.pre && ['reprovado', 'desistiu'].includes(e) && F.etapa !== e) return false;
      if (F.vaga && a.vagaId !== F.vaga) return false; if (F.etapa && e !== F.etapa) return false; if (F.loja && (v.loja || '') !== F.loja) return false;
      if (q && !low([nomeVis(a), v.titulo || a.vagaTitulo, (a.perfil || {}).cidade, ((a.perfil || {}).habilidades || []).join(' '), a.origem].join(' ')).includes(q)) return false;
      return true; });
  }
  const dias20 = a => diffD(new Date(a.atualizadoEm || a.criadoEm), new Date());
  const nota20 = a => { try { const p = pontuar(a); return p && p.nota != null ? p.nota : null; } catch (e) { return null; } };
  function vLista20(el) {
    const F = L20(), l = filtrarL20(), [sk, sd] = F.sort;
    const val = { nome: a => low(nomeVis(a)), vaga: a => low(vagaDe(a.vagaId).titulo || a.vagaTitulo), etapa: a => ETAPAS.findIndex(x => x[0] === etapaV(a)), dias: a => dias20(a), nota: a => nota20(a) ?? -1, ins: a => a.criadoEm || '' };
    l.sort((a, b) => { const x = val[sk](a), y = val[sk](b); return (x > y ? 1 : x < y ? -1 : 0) * sd; });
    F.sel = new Set([...F.sel].filter(id => l.some(a => a.id === id)));
    const vagas = S.d.vagas.slice().sort((a, b) => a.titulo.localeCompare(b.titulo)), lojas = [...new Set(S.d.vagas.map(v => v.loja).filter(Boolean))].sort();
    const salvos = (() => { try { return JSON.parse(LS('rs20:filtros:' + S.eid) || '[]'); } catch (e) { return []; } })();
    const th = (k, t, cl = '') => `<th class="s20 ${cl} ${sk === k ? 'on' : ''}" data-s="${k}" aria-sort="${sk === k ? (sd > 0 ? 'ascending' : 'descending') : 'none'}">${t}<i>${sk === k ? (sd > 0 ? '▲' : '▼') : '↕'}</i></th>`;
    const vgN = v => { const d = S.d.vagas.filter(x => low(x.titulo) === low(v.titulo)).length > 1; return `${v.titulo}${d && v.loja ? ` · ${v.loja}` : ''}`; };
    el.innerHTML = `<div class="l20-f"><input class="inp" id="l20-q" placeholder="Buscar nome, vaga, cidade, habilidade ou origem" value="${esc(F.q)}" style="flex:1;min-width:220px">
      <select class="inp" id="l20-v" aria-label="Vaga">${opts([['', 'Todas as vagas'], ...vagas.map(v => [v.id, vgN(v)])], F.vaga)}</select>
      <select class="inp" id="l20-e" aria-label="Etapa">${opts([['', 'Todas as etapas'], ...ETAPAS], F.etapa)}</select>
      ${lojas.length ? `<select class="inp" id="l20-l" aria-label="Loja">${opts([['', 'Todas as lojas'], ...lojas.map(x => [x, x])], F.loja)}</select>` : ''}
      <label class="row hint" style="gap:6px"><input type="checkbox" id="l20-x" ${F.enc ? 'checked' : ''}> Reprovados e desistentes</label></div>
      <div class="l20-s" role="group" aria-label="Filtros prontos e salvos">${Object.entries(PRE).map(([k, t]) => `<button class="ch20 ${F.pre === k ? 'on' : ''}" data-pre="${k}">${t}</button>`).join('')}${salvos.map((s, i) => `<span class="ch20" data-sv="${i}">${IC.filtro.replace('<svg', '<svg width="13" height="13"')}${esc(s.n)}<button class="xx" data-svx="${i}" aria-label="Apagar o filtro ${esc(s.n)}">${IC.x}</button></span>`).join('')}<button class="btn ghost sm" id="l20-sv">Salvar este filtro</button>${F.q || F.vaga || F.etapa || F.loja || F.pre ? '<button class="btn ghost sm" id="l20-lp">Limpar</button>' : ''}<span class="sp"></span><span class="hint">${plural(l.length, 'candidato')}</span></div>
      ${l.length ? `<div class="tbl-wrap l20"><table><thead><tr><th style="width:36px"><input type="checkbox" id="l20-all" aria-label="Selecionar todos" ${l.length && F.sel.size === l.length ? 'checked' : ''}></th>${th('nome', 'Candidato')}${th('vaga', 'Vaga')}${th('etapa', 'Etapa')}${th('dias', 'Na etapa', 'n')}${th('nota', 'Nota', 'n')}${th('ins', 'Inscrição', 'n')}</tr></thead><tbody>
        ${l.map(a => { const e = etapaV(a), v = vagaDe(a.vagaId), at = atrasoSLA(a), d = dias20(a), n = nota20(a); return `<tr data-id="${a.id}" class="${F.sel.has(a.id) ? 'sel' : ''}"><td><input type="checkbox" data-sl="${a.id}" aria-label="Selecionar ${esc(nomeVis(a))}" ${F.sel.has(a.id) ? 'checked' : ''}></td>
          <td><div class="nm"><span class="av" style="--h:${hueNome(nomeVis(a))}" aria-hidden="true">${esc(iniciaisN(nomeVis(a)))}</span><div><b>${esc(nomeVis(a))}</b><span>${esc([ocultar(a) ? '' : (a.perfil || {}).cidade, a.origem].filter(Boolean).join(' · '))}</span></div></div></td>
          <td>${esc(v.titulo || a.vagaTitulo || '')}${v.loja ? `<div class="hint" style="font-size:12.5px">${esc(v.loja)}</div>` : ''}</td>
          <td><span class="et20" style="--c:${COR_ET(e)}">${esc(ETAPA[e] || e)}</span></td>
          <td class="n">${final(a) ? '<span class="hint">—</span>' : `${d} ${d === 1 ? 'dia' : 'dias'}${at ? `<div><span class="pill bad">+${at}d além do prazo</span></div>` : ''}`}</td>
          <td class="n">${n == null ? '<span class="hint">—</span>' : `<b>${n}</b>`}</td><td class="n">${fd(a.criadoEm)}</td></tr>`; }).join('')}</tbody></table></div>`
        : `<div class="panel empty"><b>Nenhum candidato com esses filtros</b>Limpe os filtros ou escolha outra vaga.${F.pre || F.q || F.vaga || F.etapa || F.loja ? '<div style="margin-top:12px"><button class="btn sec" id="l20-lp2">Limpar filtros</button></div>' : ''}</div>`}
      <div id="l20-lote"></div>`;
    const re = () => { const y = window.scrollY; vLista20(el); window.scrollTo(0, y); };
    const q = $('#l20-q', el); q.oninput = () => { clearTimeout(q._t); q._t = setTimeout(() => { F.q = q.value; re(); const n = $('#l20-q'); if (n) { n.focus(); n.setSelectionRange(n.value.length, n.value.length); } }, 250); };
    [['#l20-v', 'vaga'], ['#l20-e', 'etapa'], ['#l20-l', 'loja']].forEach(([s, k]) => { const x = $(s, el); if (x) x.onchange = () => { F[k] = x.value; re(); }; });
    $('#l20-x', el).onchange = e => { F.enc = e.target.checked; re(); };
    $$('[data-pre]', el).forEach(b => b.onclick = () => { F.pre = F.pre === b.dataset.pre ? '' : b.dataset.pre; re(); });
    const limpa = () => { Object.assign(F, { q: '', vaga: '', etapa: '', loja: '', pre: '' }); re(); }; ['#l20-lp', '#l20-lp2'].forEach(s => { const b = $(s, el); if (b) b.onclick = limpa; });
    $$('[data-sv]', el).forEach(c => c.onclick = e => { if (e.target.closest('[data-svx]')) return; Object.assign(F, salvos[+c.dataset.sv].f); re(); });
    $$('[data-svx]', el).forEach(b => b.onclick = e => { e.stopPropagation(); salvos.splice(+b.dataset.svx, 1); LS('rs20:filtros:' + S.eid, JSON.stringify(salvos)); re(); });
    $('#l20-sv', el).onclick = () => modal('Salvar filtro', '<div class="fld"><label for="sv20-n">Nome do filtro</label><input class="inp" id="sv20-n" maxlength="40" placeholder="Ex.: Vendedores da Loja Centro"></div><p class="hint" style="margin:0">O filtro fica salvo neste computador e aparece como atalho acima da lista.</p>', { size: 'sm', foot: '<button class="btn sec" data-close>Cancelar</button><button class="btn" id="sv20-ok">Salvar</button>', onMount: m => { const ok = () => { const n = $('#sv20-n', m).value.trim(); if (!n) return toast('Dê um nome ao filtro.', true); salvos.push({ n, f: { q: F.q, vaga: F.vaga, etapa: F.etapa, loja: F.loja, pre: F.pre, enc: F.enc } }); LS('rs20:filtros:' + S.eid, JSON.stringify(salvos.slice(-12))); closeModal(); toast('Filtro salvo.'); re(); }; $('#sv20-ok', m).onclick = ok; $('#sv20-n', m).onkeydown = e => { if (e.key === 'Enter') ok(); }; } });
    $$('th.s20', el).forEach(t => t.onclick = () => { const k = t.dataset.s; F.sort = [k, sk === k ? -sd : (k === 'nome' || k === 'vaga' ? 1 : -1)]; re(); });
    const all = $('#l20-all', el); if (all) all.onchange = () => { F.sel = all.checked ? new Set(l.map(a => a.id)) : new Set(); re(); };
    $$('[data-sl]', el).forEach(c => c.onclick = e => { e.stopPropagation(); c.checked ? F.sel.add(c.dataset.sl) : F.sel.delete(c.dataset.sl); c.closest('tr').classList.toggle('sel', c.checked); lote20(el, l); });
    $$('tbody tr[data-id]', el).forEach(tr => tr.onclick = e => { if (e.target.closest('input,button,a')) return; abrirCand(tr.dataset.id); });
    lote20(el, l);
  }
  function lote20(el, l) {
    const F = L20(), w = $('#l20-lote', el); if (!w) return; const sel = l.filter(a => F.sel.has(a.id)); if (!sel.length) { w.innerHTML = ''; return; }
    const ed = ehEditorS(), mov = sel.filter(a => !final(a));
    w.innerHTML = `<div class="lote20" role="region" aria-label="Ações em lote"><b>${plural(sel.length, 'selecionado')}</b>${ed ? `<select class="inp" id="lt20-e" aria-label="Mover para a etapa">${opts([['', 'Mover para a etapa…'], ...BASE_ETAPAS.map(k => [k, ETAPA[k]])], '')}</select><button class="btn sm" id="lt20-m">Mover</button>` : ''}<button class="btn sec sm" id="lt20-c">Comparar lado a lado</button><button class="btn sec sm" id="lt20-x">Baixar planilha</button><span class="sp"></span><button class="btn sec sm" id="lt20-l">Limpar seleção</button></div>`;
    $('#lt20-l', w).onclick = () => { F.sel.clear(); vLista20(el); };
    const m = $('#lt20-m', w); if (m) m.onclick = () => { const dest = $('#lt20-e', w).value; if (!dest) return toast('Escolha a etapa.', true); const alvo = mov.filter(a => etapaV(a) !== dest); if (!alvo.length) return toast(sel.length === mov.length ? 'Todos já estão nessa etapa.' : 'Aprovados, reprovados e desistentes não mudam de etapa em lote.', true);
      confirmar(`Mover ${plural(alvo.length, 'candidato')} para <b>${esc(ETAPA[dest])}</b>?${sel.length > mov.length ? ` ${sel.length - mov.length} com resultado final ficam como estão.` : ''} Aprovar e reprovar continuam sendo feitos um a um, na ficha.`, async () => { let ok = 0; for (const a of alvo) { try { await sub(S.eid, 'apps').doc(a.id).update({ etapa: dest, atualizadoEm: agora(), historico: [...(a.historico || []), { t: `Movido para ${ETAPA[dest]}`, em: agora(), por: S.me.nome }] }); ok++; } catch (er) { toast(msgErro(er), true); break; } } if (ok) { log(`Moveu ${plural(ok, 'candidato')} para ${ETAPA[dest]} em lote`); toast(`${plural(ok, 'candidato')} movido${ok > 1 ? 's' : ''} para ${ETAPA[dest]}.`); } F.sel.clear(); }, 'Mover'); };
    $('#lt20-c', w).onclick = () => comparar20(sel.slice(0, 4), sel.length > 4);
    $('#lt20-x', w).onclick = () => { const cab = ['Candidato', 'Vaga', 'Loja', 'Etapa', 'Dias na etapa', 'Nota', 'Origem', 'Inscrição']; const lin = sel.map(a => { const v = vagaDe(a.vagaId); return [nomeVis(a), v.titulo || a.vagaTitulo || '', v.loja || '', ETAPA[etapaV(a)] || '', final(a) ? '' : dias20(a), nota20(a) ?? '', a.origem || '', fd(a.criadoEm)]; });
      const csv = '\ufeff' + [cab, ...lin].map(r => r.map(c => `"${String(c).replace(/"/g, '""')}"`).join(';')).join('\r\n'), u = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' })), a = document.createElement('a'); a.href = u; a.download = `candidatos-${iso()}.csv`; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 2000); toast('Planilha baixada, sem telefone, e-mail e documentos.'); };
  }
  function comparar20(l, cortou) {
    const lin = (t, f) => `<tr><th style="text-align:left;white-space:nowrap">${t}</th>${l.map(a => `<td>${f(a)}</td>`).join('')}</tr>`;
    const nt = a => notas(a), pv = a => privDe(a.id);
    const tb = `<div class="tbl-wrap"><table data-s20="1"><thead><tr><th></th>${l.map(a => `<th style="text-align:left"><div class="nm" style="display:flex;gap:8px;align-items:center"><span class="av" style="--h:${hueNome(nomeVis(a))}">${esc(iniciaisN(nomeVis(a)))}</span><b>${esc(nomeVis(a))}</b></div></th>`).join('')}</tr></thead><tbody>
      ${lin('Vaga', a => esc(vagaDe(a.vagaId).titulo || a.vagaTitulo || ''))}${lin('Etapa', a => `<span class="et20" style="--c:${COR_ET(etapaV(a))}">${esc(ETAPA[etapaV(a)] || '')}</span>`)}
      ${lin('Nota geral', a => nota20(a) == null ? '—' : `<b>${nota20(a)}</b>`)}${lin('Triagem', a => { const n = nt(a); return n.tri && n.tri.pct != null ? `${n.tri.pct}%${n.tri.pend ? '*' : ''}` : '—'; })}
      ${lin('Testes', a => { const n = nt(a); return n.testes.filter(t => t.pct != null).map(t => `${t.pct}%${t.pend ? '*' : ''}`).join(', ') || '—'; })}${lin('Entrevista', a => { const n = nt(a); return n.ent != null ? String(n.ent).replace('.', ',') : '—'; })}
      ${lin('Nota da OLY', a => pv(a).ia ? `${pv(a).ia.aderencia}/10` : '—')}${lin('Experiência', a => ocultar(a) ? '<span class="hint">oculta na triagem às cegas</span>' : esc(((a.perfil || {}).experiencias || []).slice(0, 2).map(x => x.cargo).filter(Boolean).join(', ') || '—'))}
      ${lin('Na etapa', a => final(a) ? '—' : `${dias20(a)} dias`)}</tbody></table></div><p class="hint" style="margin:10px 0 0">* Nota parcial: falta corrigir a resposta escrita. A OLY só sugere: a decisão é de quem avalia.${cortou ? ' Mostrando os 4 primeiros selecionados.' : ''}</p>`;
    modal('Comparar candidatos', tb, { size: 'lg', foot: '<button class="btn" data-close>Fechar</button>' });
  }

  /* ---------- Avaliações ---------- */
  function quest20(el) {
    const tb = $('table', el); if (!tb || $('.qs20-f', el)) return; const F = S.qs20 || (S.qs20 = { t: '', a: '' });
    const rows = $$('tbody tr', tb).map(tr => { const b = $('[data-qe],[data-qd]', tr), q = b ? questDe(b.dataset.qe || b.dataset.qd) : S.d.quest.find(x => x.titulo === ($('b', tr) || {}).textContent); return { tr, q }; }).filter(x => x.q);
    const tipo = q => q.finalidade === 'roteiro' ? 'rot' : q.finalidade === 'triagem' ? 'tri' : 'tes';
    const area = q => q.area || (S.d.vagas.find(v => (v.triagem && v.triagem.questId === q.id) || v.roteiroId === q.id) || {}).area || '';
    const areas = [...new Set(rows.map(x => area(x.q)).filter(Boolean))].sort(), cnt = k => rows.filter(x => !k || tipo(x.q) === k).length;
    const tipos = [['', 'Todos'], ['tri', 'Triagem'], ['tes', 'Testes'], ['rot', 'Roteiros de entrevista']].filter(([k]) => !k || cnt(k));
    el.querySelector('.tbl-wrap').insertAdjacentHTML('beforebegin', `<div class="qs20-f">${tipos.map(([k, t]) => `<button class="ch20 ${F.t === k ? 'on' : ''}" data-qt="${k}">${t} <i>${cnt(k)}</i></button>`).join('')}${areas.length ? `<select class="inp" id="qs20-a" style="width:auto;min-height:36px" aria-label="Cargo ou área"><option value="">Todos os cargos e áreas</option>${areas.map(a => `<option ${a === F.a ? 'selected' : ''}>${esc(a)}</option>`).join('')}</select>` : ''}</div>`);
    rows.forEach(({ tr, q }) => { const c = tr.cells[tr.cells.length - 1]; if (c && !$('[data-qp]', c)) c.insertAdjacentHTML('afterbegin', `<button class="btn ghost sm" data-qp="${q.id}">Prévia</button>`); const u = tr.cells[1]; if (u) u.textContent = { rot: 'Roteiro de entrevista', tri: 'Triagem na inscrição', tes: 'Teste para o candidato' }[tipo(q)] + (area(q) ? ` · ${area(q)}` : ''); });
    const ap = () => rows.forEach(({ tr, q }) => { tr.hidden = !((!F.t || tipo(q) === F.t) && (!F.a || area(q) === F.a)); }); ap();
    $$('[data-qt]', el).forEach(b => b.onclick = () => { F.t = b.dataset.qt; $$('[data-qt]', el).forEach(x => x.classList.toggle('on', x === b)); ap(); });
    const sa = $('#qs20-a', el); if (sa) sa.onchange = () => { F.a = sa.value; ap(); };
    $$('[data-qp]', el).forEach(b => b.onclick = () => { const q = questDe(b.dataset.qp); if (!q) return; modal(`Prévia: ${q.titulo}`, `<p class="hint" style="margin-top:0">Assim o ${q.finalidade === 'roteiro' ? 'entrevistador vê o roteiro' : 'candidato vê as perguntas'}. Nada é gravado nesta prévia.</p><form onsubmit="return false" style="pointer-events:none;opacity:.95">${(q.perguntas || []).map((p, i) => campoPergunta(p, i, null, 'pv20')).join('')}</form>`, { size: 'lg', foot: '<button class="btn" data-close>Fechar</button>' }); });
  }
  { const _vq = vQuest; vQuest = function (el) { const r = _vq.apply(this, arguments); try { quest20(el); } catch (e) { console.warn(e); } return r; }; }
  function semana20(el) {
    S.sem20 = S.sem20 || 0; const ini = new Date(); ini.setHours(12, 0, 0, 0); ini.setDate(ini.getDate() - ((ini.getDay() + 6) % 7) + S.sem20 * 7);
    const dias = [...Array(7)].map((_, i) => iso(addD(ini, i))), hj = iso();
    const ents = S.d.ent.filter(e => e.status === 'agendada' && dias.includes(e.inicio.slice(0, 10))), livres = (S.d.horarios || []).filter(h => h.livre && dias.includes(String(h.inicio).slice(0, 10)) && new Date(h.inicio).getTime() > Date.now());
    el.innerHTML = `<div class="tabs"><button data-a="prox">Próximas</button><button data-a="ant">Anteriores</button><button data-a="liv">Horários livres</button><button class="on" data-a="sem">Semana</button></div>
      <div class="sem20-n"><button class="btn sec sm" id="s20-a" aria-label="Semana anterior">‹</button><b>${new Date(dias[0] + 'T12:00').toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' })} a ${new Date(dias[6] + 'T12:00').toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' })}</b><button class="btn sec sm" id="s20-p" aria-label="Próxima semana">›</button>${S.sem20 ? '<button class="btn ghost sm" id="s20-h">Esta semana</button>' : ''}<span class="sp"></span><span class="hint"><span class="l" style="display:inline-block;border:1px dashed var(--ok);color:var(--ok);border-radius:6px;padding:0 6px;font-weight:600">livre</span> horário liberado para o candidato escolher</span>${ehEditorS() ? '<button class="btn sm" id="s20-lib">Liberar horários</button>' : ''}</div>
      <div class="sem20">${dias.map(d => { const de = ents.filter(e => e.inicio.slice(0, 10) === d).sort((a, b) => a.inicio.localeCompare(b.inicio)), dl = livres.filter(h => String(h.inicio).slice(0, 10) === d).sort((a, b) => String(a.inicio).localeCompare(String(b.inicio))); const dt = new Date(d + 'T12:00');
        return `<div class="d ${d === hj ? 'hj' : ''}"><h4>${dt.toLocaleDateString('pt-BR', { weekday: 'short' })}<b>${dt.getDate()}</b></h4>${de.map(e => `<button class="e" data-ab="${e.appId}"><b>${fhm(e.inicio)} ${esc(primeiro(e.candNome))}</b>${esc(e.vagaTitulo || '')}</button>`).join('')}${dl.map(h => `<span class="l">${fhm(h.inicio)} livre</span>`).join('')}${!de.length && !dl.length ? '<span class="hint" style="font-size:12.5px">Sem horários</span>' : ''}</div>`; }).join('')}</div>`;
    $$('.tabs button', el).forEach(b => b.onclick = () => vEnt(el, b.dataset.a));
    $('#s20-a', el).onclick = () => { S.sem20--; semana20(el); }; $('#s20-p', el).onclick = () => { S.sem20++; semana20(el); }; const h = $('#s20-h', el); if (h) h.onclick = () => { S.sem20 = 0; semana20(el); };
    const lb = $('#s20-lib', el); if (lb) lb.onclick = () => { vEnt(el, 'liv'); setTimeout(() => { const b = $('#hl-n'); if (b) b.click(); }, 50); };
    $$('[data-ab]', el).forEach(b => b.onclick = () => abrirCand(b.dataset.ab));
  }
  { const _ve = vEnt; vEnt = function (el, aba) { if ((aba || S.entAba) === 'sem') { S.entAba = 'sem'; return semana20(el); } const r = _ve.apply(this, arguments); try { const t = $('.tabs', el); if (t && !$('[data-a=sem]', t)) { t.insertAdjacentHTML('beforeend', '<button data-a="sem">Semana</button>'); $('[data-a=sem]', t).onclick = () => vEnt(el, 'sem'); } } catch (e) { } return r; }; }

  /* ---------- Gestão ---------- */
  const CHAVES_CFG = { emp: 'empresa nome cidade endereço sobre guardar prazo lgpd anonimizar retenção', car: 'carreiras página site fotos depoimentos cor logo', prazo: 'prazos etapas atraso sla dias', ia: 'inteligência artificial oly chave', msg: 'mensagens padrão texto reprovação aprovação convite teste whatsapp e-mail', rh: 'nexum rh admissão integração', lojas: 'lojas endereço gerente', log: 'registro atividades histórico auditoria' };
  function cfg20(el) {
    const t = $(':scope > .tabs', el), w = $('#cf-b', el); if (!t || !w || $('.cfg20', el)) return;
    const box = document.createElement('div'); box.className = 'cfg20'; const m = document.createElement('aside'); m.className = 'cfg20-m'; m.innerHTML = `<input class="inp" id="cfg20-q" placeholder="Buscar ajuste" aria-label="Buscar ajuste" value="${esc(S.cfgQ || '')}">`;
    t.before(box); m.appendChild(t); box.appendChild(m); box.appendChild(w);
    const q = $('#cfg20-q', m), ap = () => { const x = low(q.value); S.cfgQ = q.value; $$('button[data-a]', t).forEach(b => b.hidden = !!x && !low(b.textContent + ' ' + (CHAVES_CFG[b.dataset.a] || '')).includes(x)); }; q.oninput = ap; ap();
    if (S.cfgAba === 'msg') msgs20(w);
  }
  function msgs20(w) {
    const ex = { nome: 'Maria', vaga: 'Vendedor(a) de celulares', prazo: new Date(Date.now() + 3 * 864e5).toLocaleDateString('pt-BR'), data: `${new Date(Date.now() + 2 * 864e5).toLocaleDateString('pt-BR', { weekday: 'long', day: '2-digit', month: '2-digit' })} às 14:00` };
    $$('textarea[id^="cm-"]', w).forEach(t => { if (t.dataset.v20) return; t.dataset.v20 = 1; const p = document.createElement('div'); p.className = 'mp20'; t.closest('.fld') ? t.closest('.fld').after(p) : t.after(p);
      const up = () => { const txt = t.value.replace(/\{(\w+)\}/g, (_, x) => ex[x] ?? `{${x}}`); const k = t.id.slice(3), meses = (S.emp || {}).retencaoMeses || 12, avisa = k === 'reprovado' && /banco de talentos/i.test(t.value) && !/\d+\s*mes|\{guarda\}/i.test(t.value);
        p.className = 'mp20'; p.innerHTML = `<b>Prévia com dados de exemplo</b>${esc(txt)}${avisa ? `<div class="mp20 av" style="margin:8px 0 0">A mensagem cita o banco de talentos, mas não diz por quanto tempo os dados ficam guardados (${meses} meses, em Empresa). <button class="btn ghost sm" type="button" data-pz20>Incluir o prazo</button></div>` : ''}`;
        const bz = $('[data-pz20]', p); if (bz) bz.onclick = () => { t.value = t.value.replace(/banco de talentos/i, `banco de talentos por ${meses} meses`); up(); }; };
      t.addEventListener('input', up); up(); });
  }
  { const _cf = vConfig; vConfig = function (el) { const r = _cf.apply(this, arguments); try { cfg20(el); } catch (e) { console.warn(e); } return r; }; }
  /* mensagem padrão de reprovação: diz o prazo de guarda no banco de talentos */
  function reprov20() { try { const m = (S.emp || {}).retencaoMeses || 12; MSGS_PADRAO.reprovado = MSGS_PADRAO.reprovado.replace(/banco de talentos( por \d+ meses)?/, `banco de talentos por ${m} meses`); } catch (e) { } }
  function relat20(el) {
    $$('b', el).forEach(b => { const s = b.nextElementSibling; if (!s || !/da inscrição até a aprovação/.test(s.textContent) || b.dataset.v20) return; b.dataset.v20 = 1; const ap = S.d.apps.filter(a => etapaV(a) === 'aprovado' && a.decisao && a.decisao.em), n = ap.length;
      if (b.textContent.trim() === '0') { b.textContent = 'menos de 1'; s.textContent = `dia em média da inscrição até a aprovação`; } s.insertAdjacentHTML('beforeend', ` (${plural(n, 'aprovação', 'aprovações')})`); });
  }
  function ind20(el) {
    const apps = S.d.apps.filter(a => a.indicacao && !a.anonimizado), cods = [...new Set(apps.map(a => a.indicacao.cod).filter(Boolean))], sem = cods.filter(c => !S.d.ind.some(x => x.id === c)), porNome = apps.filter(a => !a.indicacao.cod && a.indicacao.nome).length;
    const k = $$('.kpi', el)[0]; if (k && (sem.length || porNome) && !k.dataset.v20) { k.dataset.v20 = 1; const tot = S.d.ind.length + sem.length; $('b', k).textContent = tot; $('span', k).textContent = 'indicadores'; k.insertAdjacentHTML('beforeend', `<span class="hint" style="display:block;font-size:12.5px">${[sem.length ? `${plural(sem.length, 'código')} sem cadastro` : '', porNome ? `${porNome} por nome` : ''].filter(Boolean).join(' e ')}</span>`); }
    if (sem.length && !$('.ind20', el)) { const sec = $$('section.panel', el)[1]; if (sec) sec.insertAdjacentHTML('beforeend', `<div class="ind20 av20" style="margin:12px 0 0">${icQ('doc')}<div style="flex:1"><b>Indicações com código sem cadastro</b><br><span>${sem.map(c => `${esc(c)} (${apps.filter(a => a.indicacao.cod === c).length} indicado${apps.filter(a => a.indicacao.cod === c).length > 1 ? 's' : ''}, ${apps.filter(a => a.indicacao.cod === c && etapaV(a) === 'aprovado').length} contratado)`).join(', ')}. O indicador foi removido ou o link foi feito à mão. Cadastre de novo com o mesmo código para contar o bônus.</span></div></div>`); }
  }
  { const _vi = vIndicacoes; vIndicacoes = function (el) { const r = _vi.apply(this, arguments); try { ind20(el); } catch (e) { console.warn(e); } return r; }; }

  /* depois de cada tela */
  function depois20() { const el = $('#view'); if (!el) return; reprov20(); if (S.view === 'relat') relat20(el); }

  /* ---------- tabelas ordenáveis e arquivos por arrastar ---------- */
  function ordenaveis(root) {
    $$('.tbl-wrap table', root).forEach(tb => { if (tb.dataset.s20 || tb.closest('.l20')) return; tb.dataset.s20 = 1; const ths = $$('thead th', tb); ths.forEach((th, i) => { if (!th.textContent.trim() || $('input', th)) return; th.classList.add('s20'); th.insertAdjacentHTML('beforeend', '<i>↕</i>'); th.tabIndex = 0; th.title = 'Ordenar';
      const f = () => { const tbd = tb.tBodies[0]; if (!tbd) return; const dir = th.dataset.d === '1' ? -1 : 1; ths.forEach(x => { x.classList.remove('on'); delete x.dataset.d; const ii = $('i', x); if (ii) ii.textContent = '↕'; }); th.dataset.d = dir === 1 ? '1' : '-1'; th.classList.add('on'); $('i', th).textContent = dir === 1 ? '▲' : '▼';
        const val = tr => { const c = tr.cells[i]; const t = c ? c.textContent.trim() : ''; const d = t.match(/^(\d{2})\/(\d{2})\/(\d{4})/); if (d) return `${d[3]}${d[2]}${d[1]}`; const n = t.replace(/\./g, '').replace(',', '.').match(/^-?\d+(\.\d+)?/); return n ? +n[0] : low(t); };
        [...tbd.rows].sort((a, b) => { const x = val(a), y = val(b); return (typeof x === 'number' && typeof y === 'number' ? x - y : String(x).localeCompare(String(y), 'pt-BR', { numeric: true })) * dir; }).forEach(r => tbd.appendChild(r)); };
      th.onclick = f; th.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); f(); } }; }); });
  }
  function arrastar(root) {
    $$('input[type=file]', root).forEach(inp => { if (inp.dataset.dz20 || inp.hidden || inp.closest('label') || getComputedStyle(inp).display === 'none') return; inp.dataset.dz20 = 1;
      const dz = document.createElement('div'); dz.className = 'dz20'; dz.tabIndex = 0; dz.setAttribute('role', 'button'); const img = /image/.test(inp.accept || '');
      dz.innerHTML = `${IC.nuvem}<div><b>Arraste ${img ? 'a imagem' : 'o arquivo'} para cá</b><span class="hint">ou clique para escolher${inp.accept ? ` (${esc(inp.accept.replace(/image\/\*/g, 'imagens').replace(/application\/pdf/g, 'PDF').replace(/,/g, ', '))})` : ''}</span><div class="nm"></div></div>`;
      inp.before(dz); inp.classList.add('dz20-in');
      const nome = () => { const n = $('.nm', dz); n.textContent = inp.files && inp.files.length ? `Escolhido: ${[...inp.files].map(f => f.name).join(', ')}` : ''; };
      dz.onclick = () => inp.click(); dz.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); inp.click(); } }; inp.addEventListener('change', nome);
      dz.ondragover = e => { e.preventDefault(); dz.classList.add('on'); }; dz.ondragleave = () => dz.classList.remove('on');
      dz.ondrop = e => { e.preventDefault(); dz.classList.remove('on'); const fs = e.dataTransfer && e.dataTransfer.files; if (!fs || !fs.length) return; try { const dt = new DataTransfer(); [...fs].slice(0, inp.multiple ? 20 : 1).forEach(f => dt.items.add(f)); inp.files = dt.files; inp.dispatchEvent(new Event('change', { bubbles: true })); } catch (er) { toast('Não foi possível usar o arquivo arrastado. Clique para escolher.', true); } };
    });
  }
  let _mo; new MutationObserver(() => { clearTimeout(_mo); _mo = setTimeout(() => { try { ordenaveis(document); arrastar(document); } catch (e) { } }, 60); }).observe(document.body, { childList: true, subtree: true });

  /* ---------- busca geral (Ctrl+K) ---------- */
  function abrirBusca() {
    if ($('#k20') || !S.me || !S.d) return; const prev = document.activeElement;
    document.body.insertAdjacentHTML('beforeend', `<div id="k20" role="dialog" aria-modal="true" aria-label="Busca geral"><div class="bx"><div class="in">${IC.busca}<input id="k20-i" placeholder="Buscar candidato, vaga, tela ou ação" autocomplete="off" aria-controls="k20-r"><kbd style="font:600 11px var(--f-txt);border:1px solid var(--line);border-radius:6px;padding:1px 6px;color:var(--ink3)">Esc</kbd></div><div class="rs" id="k20-r" role="listbox"></div><div class="rp"><span>↑ ↓ para escolher</span><span>Enter para abrir</span><span>Ctrl K abre de qualquer tela</span></div></div></div>`);
    const ov = $('#k20'), inp = $('#k20-i'), rs = $('#k20-r'); let lst = [], sel = 0;
    const fechar = () => { ov.remove(); if (prev && prev.focus) prev.focus(); };
    const telas = []; AREAS.forEach(a => visiveis(a).forEach(v => telas.push({ g: 'Telas', t: `${a.t} · ${ABA[v]}`, s: '', ic: a.ic(), f: () => go(v) })));
    const acoes = []; if (ehEditorS()) { acoes.push({ g: 'Ações', t: 'Nova vaga', ic: ICONES.vagas, f: () => formVaga() }); if (typeof novoQuest === 'function') acoes.push({ g: 'Ações', t: 'Novo questionário', ic: IC.aval, f: () => novoQuest() }); } else if (typeof formPedido === 'function') acoes.push({ g: 'Ações', t: 'Pedir uma vaga', ic: ICONES.vagas, f: () => formPedido() });
    acoes.push({ g: 'Ações', t: 'Ver a agenda da semana', ic: IC.cal, f: () => { S.entAba = 'sem'; go('ent'); } });
    const desenha = () => { const q = low(inp.value.trim()); let cand = [], vg = [];
      if (q) { cand = S.d.apps.filter(a => !a.anonimizado && low(nomeVis(a) + ' ' + (vagaDe(a.vagaId).titulo || a.vagaTitulo || '')).includes(q)).slice(0, 7).map(a => ({ g: 'Candidatos', t: nomeVis(a), s: `${vagaDe(a.vagaId).titulo || a.vagaTitulo || ''} · ${ETAPA[etapaV(a)] || ''}`, ic: ICONES.cands, f: () => abrirCand(a.id) }));
        vg = S.d.vagas.filter(v => low(v.titulo + ' ' + (v.loja || '') + ' ' + (v.area || '')).includes(q)).slice(0, 5).map(v => ({ g: 'Vagas', t: v.titulo + (v.loja ? ` · ${v.loja}` : ''), s: st20(v)[1], ic: ICONES.vagas, f: () => { S.vagaSel = v.id; go('cands'); } })); }
      lst = [...cand, ...vg, ...telas.filter(x => !q || low(x.t).includes(q)).slice(0, q ? 5 : 13), ...acoes.filter(x => !q || low(x.t).includes(q))]; sel = Math.min(sel, Math.max(0, lst.length - 1));
      let g = ''; rs.innerHTML = lst.length ? lst.map((x, i) => { const h = x.g !== g ? `<div class="g">${x.g}</div>` : ''; g = x.g; return `${h}<button class="it ${i === sel ? 'on' : ''}" role="option" aria-selected="${i === sel}" data-i="${i}">${x.ic || ''}<b style="font-weight:600">${esc(x.t)}</b>${x.s ? `<span>${esc(x.s)}</span>` : ''}</button>`; }).join('') : `<div class="vz">Nada encontrado para "${esc(inp.value)}".</div>`;
      $$('[data-i]', rs).forEach(b => { b.onclick = () => { const x = lst[+b.dataset.i]; fechar(); x.f(); }; b.onmousemove = () => { if (sel !== +b.dataset.i) { sel = +b.dataset.i; $$('.it', rs).forEach((y, j) => y.classList.toggle('on', j === sel)); } }; }); const on = $('.it.on', rs); if (on) on.scrollIntoView({ block: 'nearest' }); };
    inp.oninput = () => { sel = 0; desenha(); };
    inp.onkeydown = e => { if (e.key === 'ArrowDown') { e.preventDefault(); sel = Math.min(lst.length - 1, sel + 1); desenha(); } else if (e.key === 'ArrowUp') { e.preventDefault(); sel = Math.max(0, sel - 1); desenha(); } else if (e.key === 'Enter') { e.preventDefault(); const x = lst[sel]; if (x) { fechar(); x.f(); } } else if (e.key === 'Escape') { e.preventDefault(); fechar(); } };
    ov.onmousedown = e => { if (e.target === ov) fechar(); }; desenha(); inp.focus();
  }
  document.addEventListener('keydown', e => { if ((e.ctrlKey || e.metaKey) && (e.key === 'k' || e.key === 'K') && S.me) { e.preventDefault(); if ($('#k20')) $('#k20').remove(); else abrirBusca(); } });

  /* ---------- avisos ---------- */
  function abrirAvisos() {
    const o = $('#n20'); if (o) { o.remove(); return; } const b = $('#t20-n'), r = b.getBoundingClientRect(), it = prioridades20();
    document.body.insertAdjacentHTML('beforeend', `<div id="n20" role="dialog" aria-label="Avisos" style="top:${r.bottom + 8}px;right:${Math.max(12, innerWidth - r.right)}px"><h3>Avisos</h3>${it.length ? it.slice(0, 10).map((x, i) => `<button class="it" data-n="${i}"><span class="cp17-ic ${x.cor || ''}" style="flex:0 0 32px;height:32px">${icQ(x.ic)}</span><div><b>${esc(x.t)}</b><span>${esc(x.b)}</span></div></button>`).join('') : '<div class="vz">Nenhum aviso. Tudo em dia.</div>'}</div>`);
    const n = $('#n20'); $$('[data-n]', n).forEach(bt => bt.onclick = () => { const x = it[+bt.dataset.n]; n.remove(); if (x.id === 'cp17-ia') { go('painel'); return; } if (x.f) x.f(); });
    setTimeout(() => { const f = e => { if (!e.target.closest('#n20,#t20-n')) { const x = $('#n20'); if (x) x.remove(); document.removeEventListener('mousedown', f); } }; document.addEventListener('mousedown', f); }, 0);
  }
  document.addEventListener('keydown', e => { if (e.key === 'Escape') { const n = $('#n20'); if (n) n.remove(); } });

  /* se o sistema já estiver aberto quando este arquivo carregar */
  try { if (S.me && $('.side .nav')) { montar20(); marcar20(); if (S.view === 'painel') render(); } } catch (e) { console.warn(e); }
})();
