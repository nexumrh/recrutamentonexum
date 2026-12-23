/* =====================================================================
   NEXUM Recrutamento: vagas da própria NEXUM (23/12/2026)
   - Vagas > Vagas da NEXUM (só para a proprietária da plataforma): abre as vagas
     da NEXUM RH, da NexumCell e do DATACON, as mesmas do Painel do Dono >
     Vagas da NEXUM. Nada duplicado: grava no mesmo lugar do NEXUM RH
     (tenants/nexumtrabalherh, nexumtrabalhecell e nexumtrabalhedatacon).
   - Adicionar vaga, editar, pausar, encerrar, candidatos com currículo e WhatsApp.
   - Links do Trabalhe conosco: a página das três empresas (trabalhe.html) e a
     página de cada empresa (vagas.html?nexum=rh, cell, datacon), com QR code.
   - Também abre pelo seletor de empresas do menu (item "NEXUM").
   Entra com a mesma conta do Painel do Dono (o e-mail da proprietária). Usa as
   regras que já estão no ar: nada para colar.
   Para voltar como era: apague a linha <script src="rs-vagas-nexum-23dez.js..."> do index.html.
   ===================================================================== */
(function () {
  'use strict';
  if (typeof S === 'undefined' || typeof render !== 'function' || typeof modal !== 'function' || typeof SUP_FB_CFG === 'undefined') return;
  const DONO = 'wevellenerrera21@gmail.com', RH = 'https://rh.nexumdp.com.br';
  const EMP = {
    rh: { tid: 'nexumtrabalherh', nome: 'NEXUM RH', cor: '#1A5CFF' },
    cell: { tid: 'nexumtrabalhecell', nome: 'NexumCell', cor: '#7A45E6' },
    datacon: { tid: 'nexumtrabalhedatacon', nome: 'DATACON', cor: '#0F9F8F' }
  };
  const KS = Object.keys(EMP);
  const AREAS = ['Vendas', 'Atendimento', 'Suporte ao cliente', 'Comercial', 'Crédito e cobrança', 'Caixa e financeiro', 'Administrativo', 'Recursos humanos', 'Tecnologia', 'Marketing', 'Gestão', 'Logística', 'Outra'];
  const SV = (d, w = 18) => `<svg viewBox="0 0 24 24" width="${w}" height="${w}" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const IC = {
    mais: '<path d="M12 5v14M5 12h14"/>', link: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
    copiar: '<rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15V5a2 2 0 0 1 2-2h10"/>', abrir: '<path d="M14 4h6v6M20 4l-9 9"/><path d="M20 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1h5"/>',
    qr: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><path d="M14 14h3v3h-3zM20 14v.01M14 20h.01M17 20h4v-3"/>',
    whats: '<path d="M3 21l1.6-4.6A8.5 8.5 0 1 1 8 19.6z"/><path d="M9 9.5c.3 1.6 1.9 3.6 4.5 4.6l1.2-1.2 2 .8c-.2 1-1 1.8-2.1 1.8C11 15.5 8.5 13 8.5 9.4c0-1 .8-1.9 1.8-2.1l.8 2z"/>',
    pessoas: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><path d="M16 4.5a3.5 3.5 0 0 1 0 7M18 14.5a6.5 6.5 0 0 1 3.5 5.5"/>',
    editar: '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>', pausa: '<path d="M9 5v14M15 5v14"/>', play: '<path d="M7 5l12 7-12 7z"/>',
    fim: '<rect x="5" y="5" width="14" height="14" rx="2"/>', lixo: '<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>', cadeado: '<rect x="4" y="10" width="16" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>',
    doc: '<path d="M14 3H6v18h12V7z"/><path d="M14 3v4h4M9 13h6M9 17h6"/>', local: '<path d="M12 21s-7-6.2-7-12a7 7 0 0 1 14 0c0 5.8-7 12-7 12z"/><circle cx="12" cy="9" r="2.5"/>', mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>'
  };
  const ic = (k, w) => SV(IC[k] || '', w);
  const css = `
.vn23-top{display:grid;grid-template-columns:1.3fr 1fr;gap:16px;margin-bottom:16px}
.vn23-card{border:1px solid var(--line);border-radius:14px;background:var(--card,#fff);padding:18px 20px}
.vn23-card h3{margin:0 0 4px;font-size:16px}.vn23-card p{margin:0;color:var(--ink3,#667085);font-size:13.5px;line-height:1.5}
.vn23-lks{display:grid;gap:8px;margin-top:12px}
.vn23-lk{display:grid;grid-template-columns:10px 1fr auto;gap:10px;align-items:center;padding:10px 12px;border:1px solid var(--line);border-radius:10px}
.vn23-lk i{width:10px;height:10px;border-radius:3px}.vn23-lk b{display:block;font-size:13.5px;font-weight:600}.vn23-lk span{font-size:12.5px;color:var(--ink3,#667085);word-break:break-all}
.vn23-lk .ac{display:flex;gap:4px}.vn23-ib{width:34px;height:34px;display:grid;place-items:center;border:1px solid var(--line);border-radius:8px;background:var(--card,#fff);color:var(--ink2,#344054);cursor:pointer}
.vn23-ib:hover{border-color:var(--pri);color:var(--pri)}
.vn23-nums{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin-top:12px}
.vn23-nums div{border:1px solid var(--line);border-radius:10px;padding:10px 12px}.vn23-nums b{display:block;font-size:22px;font-weight:700;line-height:1.1}.vn23-nums span{font-size:12.5px;color:var(--ink3,#667085)}
.vn23-bar{display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin:0 0 12px}
.vn23-ch{border:1px solid var(--line);background:var(--card,#fff);border-radius:999px;padding:7px 14px;font:inherit;font-size:13.5px;font-weight:500;cursor:pointer;color:var(--ink2,#344054)}
.vn23-ch.on{background:var(--pri);border-color:var(--pri);color:#fff}
.vn23-l{display:grid;gap:10px}
.vn23-v{display:grid;grid-template-columns:6px 1fr auto;gap:0 16px;border:1px solid var(--line);border-radius:12px;background:var(--card,#fff);overflow:hidden}
.vn23-v>i{display:block}.vn23-v .c{padding:14px 0}.vn23-v .c b{font-size:15px;font-weight:600}
.vn23-v .m{display:flex;flex-wrap:wrap;gap:6px 14px;margin-top:4px;font-size:13px;color:var(--ink3,#667085)}
.vn23-v .m span{display:inline-flex;align-items:center;gap:5px}
.vn23-v .a{display:flex;align-items:center;gap:6px;padding:12px 14px 12px 0;flex-wrap:wrap;justify-content:flex-end}
.vn23-st{display:inline-flex;align-items:center;gap:5px;font-size:12px;font-weight:600;border-radius:999px;padding:3px 10px}
.vn23-st.ab{background:rgba(6,118,71,.09);color:#067647}.vn23-st.pa{background:rgba(181,71,8,.09);color:#B54708}.vn23-st.en{background:#F2F4F7;color:#475467}
.vn23-nv{background:#E8EFFE;color:#1F5FE8;font-size:12px;font-weight:700;border-radius:999px;padding:2px 8px;margin-left:6px}
.vn23-login{max-width:440px;margin:24px auto;text-align:center}.vn23-login .vn23-card{text-align:left}
.vn23-cd{display:grid;grid-template-columns:40px 1fr auto;gap:12px;align-items:flex-start;padding:12px 0;border-top:1px solid var(--line)}
.vn23-cd:first-child{border-top:0}.vn23-cd .av{width:40px;height:40px;border-radius:50%;background:#E8EFFE;color:#1F5FE8;display:grid;place-items:center;font-weight:700;font-size:13px}
.vn23-cd b{display:block}.vn23-cd .m{font-size:13px;color:var(--ink3,#667085);display:flex;flex-wrap:wrap;gap:4px 12px;margin-top:2px}.vn23-cd p{margin:6px 0 0;font-size:13.5px;line-height:1.5;white-space:pre-wrap}
.vn23-cd .a{display:flex;flex-direction:column;gap:6px;align-items:flex-end}
.vn23-qr{display:grid;place-items:center;gap:10px;text-align:center}.vn23-qr img{width:220px;height:220px;border:1px solid var(--line);border-radius:12px}
@media (max-width:900px){.vn23-top{grid-template-columns:1fr}.vn23-v{grid-template-columns:6px 1fr}.vn23-v .a{grid-column:2;justify-content:flex-start;padding:0 14px 14px 0}}
`;
  document.head.insertAdjacentHTML('beforeend', `<style id="vn23-css">${css}</style>`);
  const ehDono = () => !!(S.user && String(S.user.email || '').toLowerCase() === DONO);
  const linkEmp = k => `${RH}/vagas.html?nexum=${k}`, linkVaga = (k, id) => `${RH}/vagas.html?nexum=${k}&vaga=${encodeURIComponent(id)}`, LINK_TODAS = `${RH}/trabalhe.html`;
  const copiar = t => { try { navigator.clipboard.writeText(t); toast('Link copiado.'); } catch (e) { toast('Copie: ' + t); } };
  const wa = (t) => `https://wa.me/?text=${encodeURIComponent(t)}`;
  const kDe = tid => KS.find(k => EMP[k].tid === tid);
  const salTxt = v => v.salarioTexto || (v.salario ? `R$ ${Number(v.salario).toLocaleString('pt-BR')}` : 'A combinar');
  const stDe = v => v.status === 'aberta' && v.publica !== false ? ['ab', 'Publicada'] : v.status === 'pausada' || (v.status === 'aberta' && v.publica === false) ? ['pa', 'Pausada'] : ['en', 'Encerrada'];

  const NX = { app: null, auth: null, db: null, vagas: [], cands: [], unsubs: [], filtro: 'todas', erro: '', carregado: false };
  function fb() {
    if (NX.app) return true;
    try { NX.app = firebase.initializeApp(SUP_FB_CFG, 'nexum-vagas23'); } catch (e) { try { NX.app = firebase.app('nexum-vagas23'); } catch (x) { return false; } }
    NX.auth = NX.app.auth(); NX.db = NX.app.firestore(); return true;
  }
  const logadoNx = () => !!(NX.auth && NX.auth.currentUser && String(NX.auth.currentUser.email || '').toLowerCase() === DONO);
  function parar() { NX.unsubs.forEach(f => { try { f(); } catch (e) { } }); NX.unsubs = []; }
  function ouvir() {
    parar(); NX.carregado = false; const vg = {}, cd = {};
    const junta = () => { NX.vagas = Object.values(vg).flat(); NX.cands = Object.values(cd).flat(); NX.carregado = true; desenhar(); };
    KS.forEach(k => {
      const t = EMP[k].tid;
      NX.unsubs.push(NX.db.collection(`tenants/${t}/vagas`).onSnapshot(s => { vg[k] = s.docs.map(d => ({ ...d.data(), id: d.id, _k: k })); junta(); }, e => { NX.erro = msgErro(e); desenhar(); }));
      NX.unsubs.push(NX.db.collection(`tenants/${t}/cands`).onSnapshot(s => { cd[k] = s.docs.map(d => ({ ...d.data(), id: d.id, _k: k })); junta(); }, () => { }));
    });
  }

  let EL = null;
  function desenhar() { if (EL && document.body.contains(EL)) tela(EL); }
  async function tela(el) {
    EL = el;
    if (!ehDono()) { el.innerHTML = '<div class="panel empty"><b>Acesso restrito</b>Só a proprietária da plataforma cuida das vagas da NEXUM.</div>'; return; }
    if (!fb()) { el.innerHTML = '<div class="panel empty"><b>Sem conexão</b>Não foi possível abrir o banco do NEXUM RH. Recarregue a página.</div>'; return; }
    if (!NX.pronto) { NX.pronto = true; NX.auth.onAuthStateChanged(() => { if (logadoNx()) ouvir(); else parar(); desenhar(); }); }
    if (!logadoNx()) return login(el);
    const abertas = NX.vagas.filter(v => stDe(v)[0] === 'ab'), novos = NX.cands.filter(c => !c.vistoEm && NX.vagas.some(v => v.id === c.vagaId && v._k === c._k));
    const f = NX.filtro, lista = NX.vagas.filter(v => f === 'todas' ? stDe(v)[0] !== 'en' : f === 'encerradas' ? stDe(v)[0] === 'en' : v._k === f)
      .sort((a, b) => (stDe(a)[0] === 'ab' ? 0 : 1) - (stDe(b)[0] === 'ab' ? 0 : 1) || String(b.criadoEm || b.criado || '').localeCompare(String(a.criadoEm || a.criado || '')));
    const nCand = v => NX.cands.filter(c => c.vagaId === v.id && c._k === v._k), nNovo = v => nCand(v).filter(c => !c.vistoEm).length;
    el.innerHTML = `<div class="vn23-top"><section class="vn23-card"><h3>Trabalhe conosco da NEXUM</h3><p>Divulgue estes links no Instagram, no WhatsApp e no site. As vagas publicadas aqui aparecem na hora nas páginas.</p>
        <div class="vn23-lks">${[['todas', 'Trabalhe na NEXUM (as três empresas)', LINK_TODAS, '#0B1530'], ...KS.map(k => [k, `Vagas da ${EMP[k].nome}`, linkEmp(k), EMP[k].cor])].map(([k, t, u, c]) => `<div class="vn23-lk"><i style="background:${c}"></i><div><b>${esc(t)}</b><span>${esc(u.replace('https://', ''))}</span></div>
          <div class="ac"><button class="vn23-ib" data-cp="${esc(u)}" title="Copiar link" aria-label="Copiar link: ${esc(t)}">${ic('copiar', 16)}</button><button class="vn23-ib" data-qr="${esc(u)}" data-qrn="${esc(t)}" title="QR code" aria-label="QR code: ${esc(t)}">${ic('qr', 16)}</button><a class="vn23-ib" href="${wa(`Venha trabalhar com a gente! Veja as vagas: ${u}`)}" target="_blank" rel="noopener" title="Enviar pelo WhatsApp" aria-label="Enviar pelo WhatsApp: ${esc(t)}">${ic('whats', 16)}</a><a class="vn23-ib" href="${esc(u)}" target="_blank" rel="noopener" title="Abrir página" aria-label="Abrir página: ${esc(t)}">${ic('abrir', 16)}</a></div></div>`).join('')}</div></section>
      <section class="vn23-card"><h3>Resumo</h3><p>NEXUM RH, NexumCell e DATACON juntas. As mesmas vagas do Painel do Dono.</p>
        <div class="vn23-nums"><div><b>${abertas.length}</b><span>vagas publicadas</span></div><div><b>${NX.cands.length}</b><span>candidatos</span></div><div><b>${novos.length}</b><span>novos para ver</span></div></div>
        <div class="row" style="margin-top:14px;gap:8px"><button class="btn" id="vn23-n">${ic('mais', 16)} Adicionar vaga</button><span class="sp"></span><button class="btn ghost sm" id="vn23-s" title="Sair só desta área">Sair da conta da NEXUM</button></div></section></div>
      <div class="vn23-bar" role="tablist">${[['todas', 'Ativas'], ...KS.map(k => [k, EMP[k].nome]), ['encerradas', 'Encerradas']].map(([k, t]) => `<button class="vn23-ch ${f === k ? 'on' : ''}" data-f="${k}" role="tab" aria-selected="${f === k}">${esc(t)}</button>`).join('')}</div>
      ${NX.erro ? `<div class="panel" style="color:var(--bad)">${esc(NX.erro)}</div>` : ''}
      ${!NX.carregado ? '<div class="panel empty"><b>Carregando as vagas…</b></div>' : lista.length ? `<div class="vn23-l">${lista.map(v => { const [sc, st] = stDe(v), n = nCand(v).length, nn = nNovo(v); return `<article class="vn23-v"><i style="background:${EMP[v._k].cor}"></i><div class="c"><b>${esc(v.titulo || 'Vaga')}</b>${nn ? `<span class="vn23-nv">${nn} novo${nn > 1 ? 's' : ''}</span>` : ''}
          <div class="m"><span style="color:${EMP[v._k].cor};font-weight:600">${esc(EMP[v._k].nome)}</span><span class="vn23-st ${sc}">${st}</span>${v.area ? `<span>${esc(v.area)}</span>` : ''}<span>${ic('local', 14)} ${esc(v.loja || v.cidade || 'Foz do Iguaçu/PR')}</span><span>${esc(v.contrato || 'CLT')}</span><span>${esc(salTxt(v))}</span></div></div>
          <div class="a"><button class="btn sec sm" data-va="cands" data-id="${esc(v.id)}" data-k="${v._k}">${ic('pessoas', 15)} Candidatos (${n})</button><button class="btn ghost sm" data-va="ed" data-id="${esc(v.id)}" data-k="${v._k}">${ic('editar', 15)} Editar</button>
          ${sc === 'ab' ? `<button class="vn23-ib" data-va="link" data-id="${esc(v.id)}" data-k="${v._k}" title="Copiar link da vaga" aria-label="Copiar link da vaga ${esc(v.titulo)}">${ic('link', 16)}</button><button class="vn23-ib" data-va="pausar" data-id="${esc(v.id)}" data-k="${v._k}" title="Pausar (sai das páginas)" aria-label="Pausar a vaga ${esc(v.titulo)}">${ic('pausa', 16)}</button>` : sc === 'pa' ? `<button class="vn23-ib" data-va="publicar" data-id="${esc(v.id)}" data-k="${v._k}" title="Publicar de novo" aria-label="Publicar a vaga ${esc(v.titulo)}">${ic('play', 16)}</button>` : `<button class="vn23-ib" data-va="publicar" data-id="${esc(v.id)}" data-k="${v._k}" title="Reabrir" aria-label="Reabrir a vaga ${esc(v.titulo)}">${ic('play', 16)}</button>`}
          ${sc !== 'en' ? `<button class="vn23-ib" data-va="encerrar" data-id="${esc(v.id)}" data-k="${v._k}" title="Encerrar" aria-label="Encerrar a vaga ${esc(v.titulo)}">${ic('fim', 16)}</button>` : `<button class="vn23-ib" data-va="excluir" data-id="${esc(v.id)}" data-k="${v._k}" title="Excluir" aria-label="Excluir a vaga ${esc(v.titulo)}">${ic('lixo', 16)}</button>`}</div></article>`; }).join('')}</div>`
        : `<div class="panel empty"><b>${f === 'encerradas' ? 'Nenhuma vaga encerrada' : 'Nenhuma vaga aqui ainda'}</b>${f === 'encerradas' ? '' : 'Clique em Adicionar vaga: ela aparece na hora no Trabalhe conosco.'}</div>`}`;
    $$('[data-cp]', el).forEach(b => b.onclick = () => copiar(b.dataset.cp));
    $$('[data-qr]', el).forEach(b => b.onclick = () => qr(b.dataset.qr, b.dataset.qrn));
    $$('[data-f]', el).forEach(b => b.onclick = () => { NX.filtro = b.dataset.f; tela(el); });
    $('#vn23-n', el).onclick = () => editar(null, NX.filtro in EMP ? NX.filtro : 'rh');
    $('#vn23-s', el).onclick = () => { parar(); NX.auth.signOut(); };
    $$('[data-va]', el).forEach(b => b.onclick = () => acao(b.dataset.va, NX.vagas.find(v => v.id === b.dataset.id && v._k === b.dataset.k)));
  }

  function login(el) {
    el.innerHTML = `<div class="vn23-login"><section class="vn23-card"><div class="row" style="gap:10px;margin-bottom:8px;color:var(--pri)">${ic('cadeado', 22)}<h3 style="margin:0;color:var(--ink)">Entrar nas vagas da NEXUM</h3></div>
      <p>As vagas da NEXUM RH, da NexumCell e do DATACON ficam no banco do NEXUM RH, junto com o Painel do Dono. Entre uma vez com a mesma conta do Painel do Dono: fica guardado neste navegador.</p>
      <form id="vn23-f" style="margin-top:14px"><div class="fld"><label for="vn23-e">E-mail</label><input class="inp" id="vn23-e" type="email" autocomplete="username" value="${esc(DONO)}"></div>
      <div class="fld"><label for="vn23-p">Senha do Painel do Dono</label><input class="inp" id="vn23-p" type="password" autocomplete="current-password" required></div>
      <div class="row end"><button class="btn" type="submit">Entrar</button></div></form></section></div>`;
    $('#vn23-f', el).onsubmit = async ev => { ev.preventDefault(); const b = $('#vn23-f button', el), e = $('#vn23-e', el).value.trim().toLowerCase();
      if (e !== DONO) return toast('Use o e-mail da proprietária da plataforma.', true);
      b.disabled = true; b.textContent = 'Entrando…';
      try { await NX.auth.signInWithEmailAndPassword(e, $('#vn23-p', el).value); toast('Pronto. Vagas da NEXUM abertas.'); }
      catch (er) { b.disabled = false; b.textContent = 'Entrar'; toast(msgErro(er), true); } };
  }

  async function qr(u, nome) {
    let src = ''; try { src = await qrDataURL(u); } catch (e) { return toast('Não foi possível gerar o QR code. Verifique a internet.', true); }
    modal('QR code', `<div class="vn23-qr"><img src="${src}" alt="QR code de ${esc(nome)}"><b>${esc(nome)}</b><span class="hint">${esc(u.replace('https://', ''))}</span></div>`, { size: 'sm', foot: `<a class="btn sec" href="${src}" download="qr-${esc(nome.toLowerCase().replace(/[^a-z0-9]+/g, '-'))}.png">Baixar imagem</a><button class="btn" data-close>Fechar</button>` });
  }

  const ref = v => NX.db.doc(`tenants/${EMP[v._k].tid}/vagas/${v.id}`);
  async function acao(a, v) {
    if (!v) return;
    try {
      if (a === 'cands') return candidatos(v);
      if (a === 'ed') return editar(v, v._k);
      if (a === 'link') return copiar(linkVaga(v._k, v.id));
      if (a === 'pausar') { await ref(v).update({ publica: false, status: 'pausada', atualizadoEm: agora() }); return toast('Vaga pausada: saiu das páginas.'); }
      if (a === 'publicar') { await ref(v).update({ publica: true, status: 'aberta', atualizadoEm: agora() }); return toast('Vaga publicada no Trabalhe conosco.'); }
      if (a === 'encerrar') return confirmar(`Encerrar a vaga <b>${esc(v.titulo)}</b>? Ela sai das páginas e os candidatos continuam guardados.`, async () => { await ref(v).update({ publica: false, status: 'encerrada', encerradaEm: agora(), atualizadoEm: agora() }); toast('Vaga encerrada.'); }, 'Encerrar');
      if (a === 'excluir') { const n = NX.cands.filter(c => c.vagaId === v.id && c._k === v._k).length; return confirmar(`Excluir a vaga <b>${esc(v.titulo)}</b> para sempre?${n ? ` Os ${n} candidato(s) dela continuam guardados.` : ''}`, async () => { await ref(v).delete(); toast('Vaga excluída.'); }, 'Excluir', true); }
    } catch (er) { toast(msgErro(er), true); }
  }

  function editar(v, k0) {
    const nova = !v, x = v || { contrato: 'CLT', cidade: 'Foz do Iguaçu/PR', qtd: 1 };
    const lst = a => Array.isArray(a) ? a.join('\n') : String(a || '');
    modal(nova ? 'Adicionar vaga da NEXUM' : 'Editar vaga da NEXUM', `<div class="grid">
      <div class="fld"><label for="vx-e">Empresa</label><select class="inp" id="vx-e" ${nova ? '' : 'disabled'}>${opts(KS.map(k => [k, EMP[k].nome]), k0)}</select></div>
      <div class="fld"><label for="vx-a">Área</label><select class="inp" id="vx-a">${opts(AREAS.map(a => [a, a]), x.area || 'Vendas')}</select></div>
      <div class="fld full"><label for="vx-t">Cargo</label><input class="inp" id="vx-t" maxlength="90" value="${esc(x.titulo || '')}" placeholder="Ex.: Consultor(a) de crédito"></div>
      <div class="fld"><label for="vx-c">Cidade</label><input class="inp" id="vx-c" maxlength="80" value="${esc(x.cidade || '')}"></div>
      <div class="fld"><label for="vx-l">Local de trabalho</label><input class="inp" id="vx-l" maxlength="80" value="${esc(x.loja || '')}" placeholder="Ex.: Escritório central ou Remoto"></div>
      <div class="fld"><label for="vx-ct">Contrato</label><select class="inp" id="vx-ct">${opts(['CLT', 'PJ', 'Estágio', 'Temporário', 'Freelancer'].map(c => [c, c]), x.contrato || 'CLT')}</select></div>
      <div class="fld"><label for="vx-q">Quantidade de vagas</label><input class="inp" id="vx-q" type="number" min="1" max="99" value="${esc(x.qtd || 1)}"></div>
      <div class="fld"><label for="vx-s">Salário</label><input class="inp" id="vx-s" maxlength="60" value="${esc(x.salarioTexto || (x.salario ? 'R$ ' + Number(x.salario).toLocaleString('pt-BR') : ''))}" placeholder="Ex.: R$ 2.200 + comissão"></div>
      <div class="fld"><label for="vx-h">Horário</label><input class="inp" id="vx-h" maxlength="80" value="${esc(x.horario || '')}" placeholder="Ex.: Seg a sex, 8h às 18h"></div>
      <div class="fld full"><label for="vx-d">O que a pessoa vai fazer</label><textarea class="inp" id="vx-d" maxlength="2000" rows="3">${esc(x.desc || '')}</textarea></div>
      <div class="fld"><label for="vx-r">Requisitos (um por linha)</label><textarea class="inp" id="vx-r" rows="3">${esc(lst(x.requisitos))}</textarea></div>
      <div class="fld"><label for="vx-b">Benefícios (um por linha)</label><textarea class="inp" id="vx-b" rows="3">${esc(lst(x.beneficios))}</textarea></div>
      <div class="fld full"><label class="row" style="gap:8px;font-weight:500"><input type="checkbox" id="vx-p" ${x.publica === false || (x.status && x.status !== 'aberta') ? '' : 'checked'}> Publicar agora no Trabalhe conosco</label></div></div>`,
      { size: 'lg', foot: `<button class="btn sec" data-close>Cancelar</button><button class="btn" id="vx-ok">${nova ? 'Adicionar vaga' : 'Salvar'}</button>`, onMount: m => {
        $('#vx-ok', m).onclick = async () => {
          const t = $('#vx-t', m).value.trim(); if (t.length < 3) return toast('Digite o cargo.', true);
          const k = nova ? $('#vx-e', m).value : k0, E = EMP[k], st = $('#vx-s', m).value.trim(), sn = /^(R\$\s*)?\d{1,3}(\.\d{3})*(,\d{2})?$/.test(st) ? num(st.replace(/R\$\s*/, '').replace(/\./g, '')) : 0;
          const ln = id => $(id, m).value.split('\n').map(s => s.trim()).filter(Boolean).slice(0, 15), pub = $('#vx-p', m).checked;
          const d = { titulo: t, empresa: E.nome, cor: E.cor, area: $('#vx-a', m).value, depto: $('#vx-a', m).value, cidade: $('#vx-c', m).value.trim(), loja: $('#vx-l', m).value.trim(), contrato: $('#vx-ct', m).value,
            qtd: Math.max(1, parseInt($('#vx-q', m).value) || 1), salarioTexto: st, salario: sn || null, horario: $('#vx-h', m).value.trim(), desc: $('#vx-d', m).value.trim(), requisitos: ln('#vx-r'), beneficios: ln('#vx-b'),
            publica: pub, status: pub ? 'aberta' : (nova ? 'pausada' : (x.status === 'encerrada' ? 'encerrada' : 'pausada')), atualizadoEm: agora() };
          const irma = NX.vagas.find(y => y._k === k && y.sobreEmpresa); if (irma && !x.sobreEmpresa) d.sobreEmpresa = irma.sobreEmpresa;
          const b = $('#vx-ok', m); b.disabled = true;
          try {
            if (nova) { const id = 'v' + uid(10); await NX.db.doc(`tenants/${E.tid}/vagas/${id}`).set({ id, ...d, criado: iso(), criadoEm: agora(), por: S.me.nome, origemCadastro: 'Recrutamento' }); }
            else await ref(v).update(d);
            closeModal(); toast(nova ? (pub ? 'Vaga adicionada e publicada no Trabalhe conosco.' : 'Vaga adicionada (pausada).') : 'Vaga salva.');
          } catch (er) { b.disabled = false; toast(msgErro(er), true); }
        };
      } });
  }

  function candidatos(v) {
    const l = NX.cands.filter(c => c.vagaId === v.id && c._k === v._k).sort((a, b) => String(b.criado || '').localeCompare(String(a.criado || '')));
    const ET = [['triagem', 'Triagem'], ['entrevista', 'Entrevista'], ['aprovado', 'Aprovado'], ['reprovado', 'Reprovado']];
    const m = modal(`Candidatos: ${v.titulo}`, l.length ? `<div>${l.map(c => `<div class="vn23-cd"><div class="av">${esc(String(c.nome || '?').split(' ').slice(0, 2).map(p => p[0]).join('').toUpperCase())}</div>
        <div><b>${esc(c.nome || 'Sem nome')}</b>${!c.vistoEm ? '<span class="vn23-nv">novo</span>' : ''}<div class="m">${c.cidade ? `<span>${esc(c.cidade)}</span>` : ''}${c.telefone ? `<span>${esc(tel(c.telefone))}</span>` : ''}${c.email ? `<span>${esc(c.email)}</span>` : ''}<span>${fd(c.criado)}</span></div>${c.notas ? `<p>${esc(c.notas)}</p>` : ''}</div>
        <div class="a"><select class="inp" data-et="${esc(c.id)}" aria-label="Etapa de ${esc(c.nome)}" style="min-width:140px">${opts(ET, c.etapa || 'triagem')}</select><div class="row" style="gap:6px">${c.telefone ? `<a class="btn sec sm" target="_blank" rel="noopener" href="${waLink(c.telefone, `Olá, ${primeiro(c.nome)}! Aqui é da ${EMP[v._k].nome}, sobre a vaga de ${v.titulo}.`)}">${ic('whats', 15)} WhatsApp</a>` : ''}${c.curriculo && c.curriculo.data ? `<a class="btn ghost sm" href="${esc(c.curriculo.data)}" download="${esc(c.curriculo.nome || 'curriculo')}">${ic('doc', 15)} Currículo</a>` : ''}</div></div></div>`).join('')}</div>`
      : '<div class="panel empty" style="margin:0"><b>Nenhum candidato ainda</b>Divulgue o link da vaga no WhatsApp e no Instagram.</div>',
      { size: 'lg', foot: `<button class="btn sec" data-cvl>${ic('link', 15)} Copiar link da vaga</button><button class="btn" data-close>Fechar</button>` });
    $('[data-cvl]', m).onclick = () => copiar(linkVaga(v._k, v.id));
    const t = EMP[v._k].tid;
    $$('[data-et]', m).forEach(s => s.onchange = async () => { try { await NX.db.doc(`tenants/${t}/cands/${s.dataset.et}`).update({ etapa: s.value, vistoEm: agora() }); toast('Etapa salva.'); } catch (er) { toast(msgErro(er), true); } });
    l.filter(c => !c.vistoEm).forEach(c => NX.db.doc(`tenants/${t}/cands/${c.id}`).update({ vistoEm: agora() }).catch(e => { self.__eng && __eng(e); }));
  }

  /* ---------- Vagas > Vagas da NEXUM ---------- */
  { const _vv = vVagas; vVagas = function (el, aba) {
      const a = aba || S.vgAba || 'vagas';
      if (a === 'vgnx' && ehDono()) {
        const r = _vv.call(this, el, 'vagas'); S.vgAba = 'vgnx';
        try { abaNx(el); $$(':scope > .tabs button', el).forEach(b => b.classList.toggle('on', b.dataset.a === 'vgnx')); const w = $('#vg-b', el); if (w) tela(w); } catch (e) { console.warn(e); }
        return r;
      }
      const r = _vv.apply(this, arguments); try { abaNx(el); } catch (e) { console.warn(e); } return r;
    }; }
  function abaNx(el) {
    const t = $(':scope > .tabs', el); if (!t || !ehDono() || $('[data-a=vgnx]', t)) return;
    const b = document.createElement('button'); b.dataset.a = 'vgnx'; b.innerHTML = 'Vagas da NEXUM'; t.appendChild(b); b.onclick = () => vVagas(el, 'vgnx');
  }
  window.abrirVagasNexum23 = () => { if (!ehDono()) return; S.vgAba = 'vgnx'; go('vagas'); };
})();
