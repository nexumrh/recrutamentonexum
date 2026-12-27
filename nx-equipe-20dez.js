/* =====================================================================
   NEXUM Recrutamento: área da própria NEXUM (20/12/2026)
   A equipe de RH da NEXUM faz aqui as seleções terceirizadas das empresas clientes.
   - Entrada com a matrícula (cadastro e e-mail pelo Painel do Dono > Equipe de RH).
     Senha provisória 123456: no primeiro acesso a pessoa é obrigada a criar a dela.
   - Empresa do Recrutamento "NEXUM Seleção" (id nexum-selecao): clientes, vagas, candidatos e entrevistas
     com as mesmas telas de sempre.
   - "Pedidos da NEXUM": os pedidos de seleção terceirizada que chegam pelo site de vendas, pelo NEXUM RH e
     pelo Recrutamento (coleção rsTerceirizado do NEXUM RH). Assumir, abrir cliente e vagas, apresentar
     candidatos, mudar a situação. [27/12] Cada candidato apresentado e cada contratado vira sozinho uma cobrança
     no NEXUM PAY do cliente, que o Financeiro da NEXUM aprova em Cobranças da seleção (Portal da Equipe).
   Para voltar como era: apague a linha <script src="nx-equipe-20dez.js..."> do index.html.
   ===================================================================== */
(function () {
  'use strict';
  if (typeof S === 'undefined' || typeof telaLogin !== 'function' || typeof render !== 'function') return;
  const NXE = {
    EID: 'nexum-selecao', PROV: '123456',
    SITE: 'https://vendas.nexumdp.com.br/#selecao', PEDIR: 'https://vendas.nexumdp.com.br/#pedir-selecao',
    CONTRATO: 'https://rh.nexumdp.com.br/contrato-selecao.html', VAGAS: 'https://recrutamento.nexumdp.com.br/vagas.html',
    app: null, l: [], unsub: null, erro: '', filtro: 'abertos', busca: '', vistos: null
  };
  const SRV = () => String((typeof NEXUM_IA_URL !== 'undefined' && NEXUM_IA_URL) || 'https://nexumrh.wevellenerrera21.workers.dev').replace(/\/+$/, '');
  const ehNx = () => !!(S && S.me && (S.eid === NXE.EID || S.me.nexum));
  const MAT = /^(NEX|M)\d{7}$/i;
  const I = d => `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const IC = {
    pedido: '<path d="M9 3h6v4H9z"/><path d="M7 5H5v16h14V5h-2"/><path d="M9 12h6M9 16h4"/>',
    cracha: '<rect x="4" y="3" width="16" height="18" rx="2"/><circle cx="12" cy="10" r="3"/><path d="M8 17a4 4 0 0 1 8 0"/>',
    link: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
    whats: '<path d="M4 20l1.3-3.9A8 8 0 1 1 8 19z"/><path d="M9 9.5c0 3 2.5 5.5 5.5 5.5l1.2-1.4-1.9-1-.9.8a4 4 0 0 1-2.3-2.3l.8-.9-1-1.9z"/>',
    pessoa: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
    vaga: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>',
    check: '<path d="M20 6 9 17l-5-5"/>', mais: '<path d="M12 5v14M5 12h14"/>', doc: '<path d="M14 3H6v18h12V7z"/><path d="M14 3v4h4M9 13h6M9 17h6"/>',
    copiar: '<rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15V5a2 2 0 0 1 2-2h10"/>', abrir: '<path d="M14 4h6v6M20 4l-9 9"/><path d="M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>',
    cadeado: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>', predio: '<rect x="4" y="3" width="16" height="18" rx="1.5"/><path d="M9 7h1M14 7h1M9 11h1M14 11h1M9 15h1M14 15h1M10 21v-3h4v3"/>'
  };
  const ST = { novo: ['warn', 'Novo'], andamento: ['pri', 'Em seleção'], concluido: ['ok', 'Concluído'], cancelado: ['', 'Cancelado'] };
  const CST = { apresentado: ['pri', 'Apresentado'], contratado: ['ok', 'Contratado'], recusado: ['', 'Não aprovado'] };
  const ORIG = { site: 'Site de vendas', rh: 'NEXUM RH', recrutamento: 'Recrutamento' };
  // [27/12] situação da cobrança no NEXUM PAY (o servidor do PAY grava payCobranca no pedido)
  const PCB = { PENDENTE: 'esperando aprovação', PROCESSANDO: 'sendo cobrada', COBRADO: 'cobrada', RECUSADO: 'sem cobrança' };
  const cobrancaTxt = (p, c) => { const x = (p.payCobranca || {})[c.id]; if (!x) return ''; const t = [x.candidato ? 'apresentação ' + (PCB[x.candidato] || '') : '', x.contratado ? 'contratação ' + (PCB[x.contratado] || '') : ''].filter(Boolean).join(' · '); return t ? `<div class="hint">Cobrança: ${esc(t)}</div>` : ''; };
  const soDig = s => String(s || '').replace(/\D/g, '');
  const waLink = (tel, txt) => { const d = soDig(tel).replace(/^55(?=\d{10,11}$)/, ''); return d.length >= 10 ? `https://wa.me/55${d}${txt ? '?text=' + encodeURIComponent(txt) : ''}` : ''; };
  const dataBR = s => s ? new Date(s).toLocaleDateString('pt-BR') : '';
  const copiar = (t, ok) => navigator.clipboard.writeText(t).then(() => toast(ok || 'Copiado.'), () => toast('Copie manualmente: ' + t, true));

  /* ---------- estilo ---------- */
  if (!document.getElementById('nxe-css')) document.head.insertAdjacentHTML('beforeend', `<style id="nxe-css">
.nxe-mat{margin:18px 0 0;padding-top:16px;border-top:1px solid rgba(255,255,255,.12);text-align:center}
.nxe-mat .lg-link{display:inline-flex;align-items:center;gap:8px}
.nxe-tag{display:inline-flex;align-items:center;gap:6px;margin:0 0 12px;padding:6px 12px;border-radius:999px;background:rgba(47,140,255,.16);color:#BFD7FF;font-size:13px;font-weight:600;letter-spacing:.02em}
.nxe-req{margin:4px 0 0;padding:0 0 0 18px;color:#AEBBD8;font-size:13px;line-height:1.6;text-align:left}.nxe-req li.ok{color:#7FE0B5}
.nxe-hd{display:flex;gap:16px;align-items:flex-start;flex-wrap:wrap}
.nxe-hd h2{margin:0 0 4px;font-size:20px}.nxe-hd p{margin:0}
.nxe-links{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(270px,100%),1fr));gap:10px;margin-top:14px}
.nxe-lk{display:flex;gap:10px;align-items:center;padding:12px 14px;border:1px solid var(--line);border-radius:12px;background:var(--card,#fff);min-width:0}
.nxe-lk .ic{flex:none;width:34px;height:34px;border-radius:10px;display:grid;place-items:center;background:var(--pri-s,#E8EFFF);color:var(--pri,#1A5CFF)}
.nxe-lk .tx{flex:1;min-width:0}.nxe-lk b{display:block;font-size:14px;white-space:normal;overflow:visible}.nxe-lk span{display:block;font-size:12px;color:var(--ink3,#727B95);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.nxe-lk .ac{display:flex;gap:4px}.nxe-lk .ac button,.nxe-lk .ac a{width:32px;height:32px;border-radius:8px;border:1px solid var(--line);background:transparent;color:var(--ink2,#47506B);display:grid;place-items:center;cursor:pointer}
.nxe-lk .ac button:hover,.nxe-lk .ac a:hover{border-color:var(--pri);color:var(--pri)}
.nxe-flt{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin:14px 0}
.nxe-flt button.f{padding:7px 14px;border-radius:999px;border:1px solid var(--line);background:var(--card,#fff);color:var(--ink2);font-weight:600;cursor:pointer}
.nxe-flt button.f.on{background:var(--pri);border-color:var(--pri);color:#fff}
.nxe-flt input{flex:1;min-width:200px;max-width:340px}
.nxe-ped{border:1px solid var(--line);border-radius:16px;background:var(--card,#fff);padding:16px 18px;margin-bottom:14px}
.nxe-ped.novo{border-left:4px solid #E8A21A}
.nxe-ph{display:flex;gap:12px;flex-wrap:wrap;align-items:flex-start}
.nxe-ph h3{margin:0;font-size:17px}.nxe-ph .mt{font-size:13px;color:var(--ink3,#727B95);margin-top:3px}
.nxe-ct{display:flex;gap:14px;flex-wrap:wrap;margin-top:8px;font-size:13px;color:var(--ink2)}.nxe-ct span,.nxe-ct a{display:inline-flex;gap:6px;align-items:center;color:inherit}
.nxe-vg{display:flex;flex-direction:column;gap:6px;margin-top:12px}
.nxe-vg>div{display:flex;gap:10px;align-items:center;flex-wrap:wrap;padding:8px 12px;border-radius:10px;background:var(--line2,#EEF1F6)}
.nxe-vg b{font-size:14px}.nxe-vg .hint{font-size:12.5px}.nxe-vg .sp{flex:1}
.nxe-obs{margin:10px 0 0;padding:10px 12px;border-radius:10px;border:1px dashed var(--line);font-size:13px;white-space:pre-wrap;color:var(--ink2)}
.nxe-acts{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-top:12px}
.nxe-acts .sp{flex:1}
.nxe-resp{display:inline-flex;align-items:center;gap:6px;font-size:13px;padding:4px 10px;border-radius:999px;background:var(--pri-s,#E8EFFF);color:var(--pri,#1A5CFF);font-weight:600}
.nxe-cands{margin-top:12px}.nxe-cands table{width:100%}
.nxe-av{margin:0 0 14px;padding:12px 14px;border-radius:12px;background:var(--pri-s,#E8EFFF);color:var(--ink);font-size:14px;display:flex;gap:10px;align-items:center;flex-wrap:wrap}
.nxe-av .sp{flex:1}
.nxe-pick{display:flex;flex-direction:column;gap:6px;max-height:42vh;overflow:auto}
.nxe-pick label{display:flex;gap:10px;align-items:center;padding:10px 12px;border:1px solid var(--line);border-radius:10px;cursor:pointer}
.nxe-pick label:has(input:checked){border-color:var(--pri);background:var(--pri-s)}
.nxe-pick small{display:block;color:var(--ink3);font-size:12px}
</style>`);

  /* ---------- servidor ---------- */
  async function srv(rota, corpo) {
    let r; try { r = await fetch(SRV() + rota, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(corpo) }); }
    catch (e) { throw new Error('O servidor da NEXUM não respondeu. Confira a internet e tente de novo.'); }
    const j = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error((j.error && j.error.message) || (r.status === 404 ? 'A entrada pela matrícula ainda não está no servidor.' : 'Erro ' + r.status));
    return j;
  }
  /* login no NEXUM RH (nexum-30044) com o e-mail da pessoa: é por ele que os pedidos são lidos */
  function appNx() {
    if (NXE.app) return NXE.app;
    NXE.app = firebase.apps.find(a => a.name === 'nexum-equipe') || firebase.initializeApp(SUP_FB_CFG, 'nexum-equipe');
    return NXE.app;
  }
  const nxPronto = () => new Promise(ok => { const au = appNx().auth(), u = au.onAuthStateChanged(x => { u(); ok(x); }); });
  async function nxEntrar(email, senha) { try { await appNx().auth().signInWithEmailAndPassword(email, senha); return true; } catch (e) { return false; } }

  /* ---------- tela de entrada: Equipe NEXUM com a matrícula ---------- */
  async function concluir(j, senha) {
    await nxEntrar(j.email, senha);
    S.avisoLogin = null; await auth.signInWithCustomToken(j.token);
  }
  function telaSenha(mat, senhaAtual, nome) {
    $('#lg-t').textContent = 'Crie a sua senha';
    $('#lg-p').innerHTML = `${nome ? esc(String(nome).split(' ')[0]) + ', este' : 'Este'} é o seu primeiro acesso. A senha provisória 123456 vale só agora: crie uma senha só sua para continuar.`;
    const f = $('#f-auth');
    f.innerHTML = `<div class="lg-in">${IC_LOGIN.lock}<label class="sr" for="nx-n1">Senha nova</label><input class="inp" id="nx-n1" type="password" placeholder="Senha nova" autocomplete="new-password"><button type="button" class="lg-olho" aria-label="Mostrar senha" data-olho="nx-n1">${IC_LOGIN.olho}</button></div>
      <div class="lg-in">${IC_LOGIN.lock}<label class="sr" for="nx-n2">Repita a senha nova</label><input class="inp" id="nx-n2" type="password" placeholder="Repita a senha nova" autocomplete="new-password"></div>
      <ul class="nxe-req" id="nx-req"><li data-r="t">Pelo menos 6 caracteres</li><li data-r="d">Diferente de 123456</li><li data-r="i">As duas iguais</li></ul>
      <button class="btn lg-ent">${IC_LOGIN.seta} Salvar e entrar</button>
      <p class="lg-alt"><button type="button" class="lg-link" id="nx-volta">Voltar</button></p>`;
    $$('#f-auth [data-olho]').forEach(b => b.onclick = () => { const i = $('#' + b.dataset.olho), v = i.type === 'password'; i.type = v ? 'text' : 'password'; });
    const req = () => { const a = $('#nx-n1').value, b = $('#nx-n2').value; const r = { t: a.length >= 6, d: !!a && a !== NXE.PROV, i: !!a && a === b }; $$('#nx-req li').forEach(li => li.classList.toggle('ok', r[li.dataset.r])); return r.t && r.d && r.i; };
    $('#nx-n1').oninput = $('#nx-n2').oninput = req; $('#nx-volta').onclick = () => telaLogin(); setTimeout(() => $('#nx-n1').focus(), 50);
    f.onsubmit = async ev => { ev.preventDefault(); if (!req()) return toast('Confira a senha nova: pelo menos 6 caracteres, diferente de 123456 e repetida igual.', true);
      const b = $('#f-auth .btn'), nova = $('#nx-n1').value; b.disabled = true;
      try { const j = await srv('/api/rs/equipe/senha', { matricula: mat, senha: senhaAtual, nova }); toast('Senha criada. Use esta senha daqui em diante, também no NEX.'); await concluir(j, nova); }
      catch (e) { b.disabled = false; toast(e.message, true); } };
  }
  function telaMatricula(pre) {
    const t = $('#lg-t'), p = $('#lg-p'), f = $('#f-auth'); if (!t || !f) return;
    t.textContent = 'Equipe NEXUM';
    p.innerHTML = 'Entre com a matrícula e a senha que chegaram no seu e-mail. Aqui a equipe de RH da NEXUM faz as seleções das empresas clientes.';
    f.innerHTML = `<span class="nxe-tag">${I(IC.cracha)} Acesso da equipe de RH</span>
      <div class="lg-in">${IC_LOGIN.user}<label class="sr" for="nx-m">Matrícula</label><input class="inp" id="nx-m" placeholder="Matrícula (ex.: NEX1234567)" autocomplete="username" autocapitalize="characters" spellcheck="false" value="${esc(pre || '')}"></div>
      <div class="lg-in">${IC_LOGIN.lock}<label class="sr" for="nx-s">Senha</label><input class="inp" id="nx-s" type="password" placeholder="Senha" autocomplete="current-password"><button type="button" class="lg-olho" aria-label="Mostrar senha" data-olho="nx-s">${IC_LOGIN.olho}</button></div>
      <button class="btn lg-ent">${IC_LOGIN.seta} Entrar</button>
      <p style="margin:18px 0 0" class="hint">Esqueceu a senha? Peça à proprietária da NEXUM para mandar uma nova pelo Painel do Dono.</p>
      <p class="lg-alt"><button type="button" class="lg-link" id="nx-volta">Entrar com e-mail (empresas)</button></p>`;
    const nm = $('.nxe-mat'); if (nm) nm.hidden = true;
    $$('#f-auth [data-olho]').forEach(b => b.onclick = () => { const i = $('#' + b.dataset.olho), v = i.type === 'password'; i.type = v ? 'text' : 'password'; b.setAttribute('aria-label', v ? 'Esconder senha' : 'Mostrar senha'); });
    $('#nx-volta').onclick = () => { try { history.replaceState(null, '', location.pathname); } catch (e) { } telaLogin(); };
    setTimeout(() => (pre ? $('#nx-s') : $('#nx-m')).focus(), 50);
    f.onsubmit = async ev => { ev.preventDefault(); const mat = $('#nx-m').value.trim().toUpperCase().replace(/\s+/g, ''), senha = $('#nx-s').value, b = $('#f-auth .btn');
      if (!MAT.test(mat)) return toast('Digite a matrícula como chegou no e-mail (NEX e 7 números).', true); if (!senha) return toast('Digite a senha.', true);
      b.disabled = true;
      try { const j = await srv('/api/rs/equipe/entrar', { matricula: mat, senha }); if (j.trocar) return telaSenha(mat, senha, j.nome); await concluir(j, senha); }
      catch (e) { b.disabled = false; toast(e.message, true); } };
  }
  function botaoMat() {
    const card = $('.rsl-card'), f = $('#f-auth'); if (!card || !f || $('.nxe-mat')) return;
    f.insertAdjacentHTML('afterend', `<p class="nxe-mat"><button type="button" class="lg-link" id="nx-ir">${I(IC.cracha)} Equipe NEXUM: entrar com a matrícula</button></p>`);
    $('#nx-ir').onclick = () => telaMatricula();
    if (/[?&]equipe\b/.test(location.search)) telaMatricula();
  }
  { const _tl = telaLogin; telaLogin = function () { const r = _tl.apply(this, arguments); try { botaoMat(); } catch (e) { console.warn(e); } return r; }; }
  try { botaoMat(); } catch (e) { console.warn(e); } // a tela de entrada pode ter aparecido antes deste arquivo carregar
  // quem digitar a matrícula no campo de usuário do login normal vai direto para a entrada da equipe
  document.addEventListener('submit', ev => { try { const f = ev.target; if (!f || f.id !== 'f-auth') return; const u = $('#a-e', f); if (!u || $('#a-emp', f)) return; const v = u.value.trim().toUpperCase().replace(/\s+/g, '');
    if (!MAT.test(v)) return; ev.preventDefault(); ev.stopImmediatePropagation(); const s = $('#a-s', f) ? $('#a-s', f).value : ''; telaMatricula(v); if (s) { $('#nx-s').value = s; setTimeout(() => { const f2 = $('#f-auth'); if (f2) f2.requestSubmit(); }, 0); } } catch (e) { console.warn(e); } }, true);

  /* ---------- menu da área da NEXUM ---------- */
  try { ICONES.nxped = ICO(IC.pedido); SUBT.nxped = 'Pedidos de seleção terceirizada que chegam pelo site, pelo NEXUM RH e pelo Recrutamento.'; } catch (e) { }
  const navNx = () => { const i = NAV.findIndex(n => n[0] === 'nxped'); if (ehNx() && i < 0) { const p = NAV.findIndex(n => n[0] === 'painel'); NAV.splice(p > -1 ? p + 1 : 0, 0, ['nxped', 'Pedidos da NEXUM']); } else if (!ehNx() && i > -1) NAV.splice(i, 1); };
  { const _sh = shell; shell = function () { navNx(); const r = _sh.apply(this, arguments); try { if (ehNx()) { const b = $('#b-sair'); if (b) b.onclick = sair; ouvirPedidos(); } } catch (e) { console.warn(e); } return r; }; }
  async function sair() { try { if (NXE.unsub) NXE.unsub(); NXE.unsub = null; NXE.l = []; await appNx().auth().signOut(); } catch (e) { } auth.signOut(); }
  { const _rd = render; render = function () {
      if (S.view === 'nxped') { const el = $('#view'); if (!el) return; if (!ehNx()) { S.view = 'painel'; return _rd.apply(this, arguments); } $('#t-view').textContent = 'Pedidos da NEXUM'; const sb = $('#t-sub'); if (sb) sb.textContent = SUBT.nxped; try { vPedidos(el); } catch (e) { console.warn(e); el.innerHTML = '<div class="panel empty">Não foi possível abrir esta tela.</div>'; } return; }
      const r = _rd.apply(this, arguments);
      try { if (ehNx() && S.view === 'painel') avisoPainel(); if (ehNx() && S.view === 'equipe') ajustaEquipe(); } catch (e) { console.warn(e); }
      return r; }; }

  /* ---------- pedidos (NEXUM RH, coleção rsTerceirizado) ---------- */
  async function ouvirPedidos() {
    if (NXE.unsub || !ehNx() || NXE.ouvindo) return; NXE.ouvindo = true;
    try {
      const u = await nxPronto(); NXE.ouvindo = false;
      if (!u || u.isAnonymous) { NXE.erro = 'login'; if (S.view === 'nxped') render(); return; }
      NXE.erro = '';
      NXE.unsub = appNx().firestore().collection('rsTerceirizado').onSnapshot(s => {
        const antes = NXE.vistos; NXE.l = s.docs.map(d => ({ id: d.id, ...d.data() })).sort((a, b) => String(b.em || '').localeCompare(String(a.em || '')));
        NXE.vistos = new Set(NXE.l.map(p => p.id));
        if (antes) NXE.l.filter(p => !antes.has(p.id) && (p.status || 'novo') === 'novo').forEach(p => toast(`Pedido novo (${ORIG[p.origem] || p.origem}): ${p.empresa || ''}`));
        if (S.view === 'nxped' && !(document.activeElement && document.activeElement.matches('#view input, #view textarea'))) render();
        if (S.view === 'painel') avisoPainel();
      }, e => { NXE.erro = e.code === 'permission-denied' ? 'permissao' : (e.code || e.message); NXE.unsub = null; if (S.view === 'nxped') render(); });
    } catch (e) { NXE.ouvindo = false; NXE.erro = e.message; }
  }
  const aberto = p => ['novo', 'andamento'].includes(p.status || 'novo');
  const meu = p => p.responsavelNx && String(p.responsavelNx.email || '').toLowerCase() === String(S.me.email || '').toLowerCase();
  function avisoPainel() {
    const el = $('#view'); if (!el) return; const ab = NXE.l.filter(aberto), nv = ab.filter(p => (p.status || 'novo') === 'novo').length; let bx = $('#nxe-pv', el);
    if (!ab.length) { if (bx) bx.remove(); return; }
    const html = `${I(IC.pedido)}<span><b>${ab.length} pedido(s) de seleção em aberto</b>${nv ? ` · ${nv} novo(s) esperando alguém assumir` : ''}${ab.filter(meu).length ? ` · ${ab.filter(meu).length} com você` : ''}</span><span class="sp"></span><button class="btn sm" id="nxe-pv-b">Ver pedidos</button>`;
    if (!bx) { el.insertAdjacentHTML('afterbegin', `<div class="nxe-av" id="nxe-pv"></div>`); bx = $('#nxe-pv', el); }
    bx.innerHTML = html; $('#nxe-pv-b', bx).onclick = () => go('nxped');
  }
  function ajustaEquipe() {
    const el = $('#view'); if (!el || $('#nxe-eq', el)) return; const b = $('#eq-n', el); if (b) b.remove();
    el.insertAdjacentHTML('afterbegin', `<div class="nxe-av" id="nxe-eq">${I(IC.cracha)}<span>A equipe de RH da NEXUM é cadastrada pela proprietária no <b>Painel do Dono &gt; Equipe de RH (Recrutamento)</b>. Lá saem a matrícula e o e-mail com a senha provisória. A função de cada pessoa também muda por lá.</span></div>`);
    (S.d.users || []).filter(u => u.nexum).forEach(u => { $$(`[data-pp="${u.id}"],[data-at="${u.id}"]`, el).forEach(x => { x.disabled = true; x.title = 'Muda pelo Painel do Dono'; }); });
  }
  const vagasDoPedido = (p, cl) => cl ? S.d.vagas.filter(v => v.clienteId === cl.id) : [];
  const clienteDoPedido = p => (typeof CL17 !== 'undefined' ? CL17.lista : []).find(c => c.pedidoId === p.id) || null;
  async function salvaPed(p, d, msg) {
    try { await appNx().firestore().doc(`rsTerceirizado/${p.id}`).update({ ...d, atualizadoEm: agora() }); if (msg) toast(msg); }
    catch (e) { toast('Não foi possível salvar: ' + (e.code === 'permission-denied' ? 'sem permissão. Confira se você está na Equipe de RH.' : (e.code || e.message)), true); }
  }
  function linkBox(ic, t, url, sub) {
    return `<div class="nxe-lk"><span class="ic">${I(ic)}</span><span class="tx"><b>${t}</b><span>${esc(sub || url.replace(/^https:\/\//, ''))}</span></span><span class="ac"><button type="button" data-cp="${esc(url)}" aria-label="Copiar ${t}" title="Copiar">${I(IC.copiar)}</button><a href="${esc(url)}" target="_blank" rel="noopener" aria-label="Abrir ${t}" title="Abrir">${I(IC.abrir)}</a></span></div>`;
  }
  function vPedidos(el) {
    ouvirPedidos(); if (typeof ouvirClientes17 === 'function') ouvirClientes17();
    const ed = ehEditor();
    const topo = `<section class="panel"><div class="nxe-hd"><div style="flex:1;min-width:260px"><h2>Seleção terceirizada da NEXUM</h2><p class="hint">Os pedidos chegam sozinhos do site de vendas, do NEXUM RH e do Recrutamento das empresas. Assuma um pedido, abra a empresa cliente e as vagas aqui no Recrutamento, faça a seleção e apresente os candidatos. Cada candidato apresentado (R$ 200) e cada contratado (R$ 400) vira sozinho uma cobrança no NEXUM PAY do cliente, que só sai depois da aprovação do Financeiro da NEXUM.</p></div></div>
      <div class="nxe-links">${linkBox(IC.pedido, 'Pedido pelo site', NXE.PEDIR, 'Mande ao cliente: abre o formulário')}${linkBox(IC.link, 'Seleção NEXUM no site', NXE.SITE)}${linkBox(IC.doc, 'Contrato', NXE.CONTRATO, 'Modelo da seleção terceirizada')}${linkBox(IC.vaga, 'NEXUM Vagas', NXE.VAGAS, 'Onde os candidatos se inscrevem')}</div></section>`;
    if (NXE.erro === 'login') {
      el.innerHTML = topo + `<section class="panel"><h3 style="margin:0 0 6px">Confirme a sua senha para ver os pedidos</h3><p class="hint" style="margin:0 0 12px">Os pedidos ficam no NEXUM RH. Digite a mesma senha que você usa para entrar aqui.</p><div class="row" style="gap:8px;flex-wrap:wrap"><input class="inp" id="nxe-s" type="password" autocomplete="current-password" placeholder="Sua senha" style="max-width:260px"><button class="btn" id="nxe-ok">Ver pedidos</button></div></section>`;
      ligaLinks(el);
      $('#nxe-ok', el).onclick = async () => { const s = $('#nxe-s', el).value; if (!s) return; if (await nxEntrar(S.me.email, s)) { NXE.erro = ''; ouvirPedidos(); } else toast('Senha incorreta.', true); };
      return;
    }
    if (NXE.erro) { el.innerHTML = topo + `<div class="panel empty"><b>Não foi possível ler os pedidos</b>${NXE.erro === 'permissao' ? 'Sua matrícula não tem acesso aos pedidos. Peça à proprietária para colocar você na Equipe de RH (Recrutamento).' : esc(NXE.erro)}</div>`; ligaLinks(el); return; }
    const L = NXE.l, q = String(NXE.busca || '').toLowerCase();
    const F = { abertos: ['Em aberto', aberto], novos: ['Novos', p => (p.status || 'novo') === 'novo'], meus: ['Comigo', p => aberto(p) && meu(p)], concluidos: ['Concluídos', p => p.status === 'concluido'], todos: ['Todos', () => true] };
    const vis = L.filter(F[NXE.filtro][1]).filter(p => !q || [p.empresa, p.numero, p.responsavel, p.cidade, ...(p.vagas || []).map(v => v.cargo)].join(' ').toLowerCase().includes(q));
    const cs = L.flatMap(p => p.candidatos || []);
    el.innerHTML = topo + `<div class="kpis" style="margin:14px 0"><div class="kpi"><b>${L.filter(p => (p.status || 'novo') === 'novo').length}</b><span>pedidos novos</span></div><div class="kpi"><b>${L.filter(p => p.status === 'andamento').length}</b><span>em seleção</span></div><div class="kpi"><b>${cs.length}</b><span>candidatos apresentados</span></div><div class="kpi"><b>${cs.filter(c => c.status === 'contratado').length}</b><span>contratados</span></div></div>
      <div class="nxe-flt" role="toolbar" aria-label="Filtrar pedidos">${Object.entries(F).map(([k, [t, f]]) => `<button type="button" class="f ${NXE.filtro === k ? 'on' : ''}" data-f="${k}" aria-pressed="${NXE.filtro === k}">${t} (${L.filter(f).length})</button>`).join('')}<input class="inp" id="nxe-q" type="search" placeholder="Buscar empresa, número, cargo ou cidade" value="${esc(NXE.busca || '')}" aria-label="Buscar pedido"></div>
      ${!NXE.unsub && !L.length ? '<div class="panel empty"><b>Carregando os pedidos…</b></div>' : vis.length ? vis.map(cartao).join('') : `<div class="panel empty"><b>Nenhum pedido aqui</b>${NXE.filtro === 'abertos' ? 'Quando um cliente pedir pelo site, pelo NEXUM RH ou pelo Recrutamento, o pedido aparece aqui na hora.' : 'Troque o filtro para ver outros pedidos.'}</div>`}`;
    ligaLinks(el);
    $$('[data-f]', el).forEach(b => b.onclick = () => { NXE.filtro = b.dataset.f; render(); });
    const qi = $('#nxe-q', el); qi.oninput = () => { NXE.busca = qi.value; clearTimeout(NXE.tq); NXE.tq = setTimeout(() => { render(); const n = $('#nxe-q'); if (n) { n.focus(); n.setSelectionRange(n.value.length, n.value.length); } }, 250); };
    const ped = id => L.find(p => p.id === id);
    $$('[data-as]', el).forEach(b => b.onclick = () => { const p = ped(b.dataset.as); salvaPed(p, { responsavelNx: { email: String(S.me.email || '').toLowerCase(), nome: S.me.nome || '', em: agora() }, ...((p.status || 'novo') === 'novo' ? { status: 'andamento' } : {}) }, 'Pedido com você.'); });
    $$('[data-st]', el).forEach(s => s.onchange = () => { const p = ped(s.dataset.st); if (s.value === 'cancelado' && !ehAdmin()) { s.value = p.status || 'novo'; return toast('Só a coordenação cancela um pedido.', true); } salvaPed(p, { status: s.value }, 'Situação atualizada.'); });
    $$('[data-cl]', el).forEach(b => b.onclick = () => abrirCliente(ped(b.dataset.cl)));
    $$('[data-nv]', el).forEach(b => b.onclick = () => { const [pid, i] = b.dataset.nv.split('|'); novaVaga(ped(pid), +i); });
    $$('[data-vv]', el).forEach(b => b.onclick = () => { S.vagaSel = b.dataset.vv; go('cands'); });
    $$('[data-ap]', el).forEach(b => b.onclick = () => apresentar(ped(b.dataset.ap)));
    $$('[data-rl]', el).forEach(b => b.onclick = () => { const c = clienteDoPedido(ped(b.dataset.rl)); if (c && typeof relatorioCliente17 === 'function') relatorioCliente17(c); });
    $$('[data-ct]', el).forEach(b => b.onclick = () => verContrato(ped(b.dataset.ct)));
  }
  function ligaLinks(el) { $$('[data-cp]', el).forEach(b => b.onclick = () => copiar(b.dataset.cp, 'Link copiado.')); }
  function cartao(p) {
    const st = ST[p.status || 'novo'] || ST.novo, cl = clienteDoPedido(p), vs = vagasDoPedido(p, cl), ed = ehEditor(), cs = p.candidatos || [];
    const wa = waLink(p.whatsapp, `Olá, ${String(p.responsavel || '').split(' ')[0]}! Aqui é ${String(S.me.nome || '').split(' ')[0]}, da equipe de RH da NEXUM. Recebi o seu pedido de seleção ${p.numero || ''} e já vou começar. Posso confirmar com você o perfil que você procura?`);
    const linhaVaga = (v, i) => { const t = String(v.cargo || '').trim(), achou = vs.find(x => String(x.titulo || '').trim().toLowerCase() === t.toLowerCase()), n = achou ? S.d.apps.filter(a => a.vagaId === achou.id).length : 0;
      return `<div>${I(IC.vaga)}<b>${esc(t)}</b><span class="hint">${[v.qtd > 1 ? v.qtd + ' vagas' : '1 vaga', v.loja ? 'loja ' + v.loja : '', v.salario].filter(Boolean).map(esc).join(' · ')}</span><span class="sp"></span>${achou ? `<span class="pill ${achou.status === 'aberta' ? 'ok' : ''}">${achou.status === 'aberta' ? 'Vaga aberta' : 'Vaga ' + esc(achou.status || '')}</span><button class="btn ghost sm" data-vv="${achou.id}">${n} candidato(s)</button>` : ed && cl ? `<button class="btn sec sm" data-nv="${p.id}|${i}">${I(IC.mais)} Criar a vaga</button>` : '<span class="hint">vaga ainda não criada</span>'}</div>`; };
    return `<article class="nxe-ped ${(p.status || 'novo') === 'novo' ? 'novo' : ''}"><div class="nxe-ph"><div style="flex:1;min-width:240px"><h3>${esc(p.empresa || 'Empresa')}</h3><div class="mt">Pedido ${esc(p.numero || '')} · ${esc(ORIG[p.origem] || p.origem || '')} · ${dataBR(p.em)}${p.cidade ? ' · ' + esc(p.cidade) : ''}</div></div>
        <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap">${p.responsavelNx ? `<span class="nxe-resp">${I(IC.pessoa)} ${meu(p) ? 'Com você' : 'Com ' + esc(String(p.responsavelNx.nome || '').split(' ')[0] || 'a equipe')}</span>` : ''}<span class="pill ${st[0]}">${st[1]}</span>${ed ? `<select class="inp" data-st="${p.id}" style="width:auto" aria-label="Situação do pedido ${esc(p.numero || '')}">${opts(Object.entries(ST).map(([a, b]) => [a, b[1]]), p.status || 'novo')}</select>` : ''}</div></div>
      <div class="nxe-ct">${p.responsavel ? `<span>${I(IC.pessoa)}${esc(p.responsavel)}</span>` : ''}${wa ? `<a href="${esc(wa)}" target="_blank" rel="noopener">${I(IC.whats)}${esc(p.whatsapp)}</a>` : ''}${p.email ? `<a href="mailto:${esc(p.email)}">${esc(p.email)}</a>` : ''}${p.cnpj ? `<span>CNPJ ${esc(p.cnpj)}</span>` : ''}</div>
      <div class="nxe-vg">${(p.vagas || []).map(linhaVaga).join('') || '<div><span class="hint">O pedido não trouxe as vagas: combine com o cliente.</span></div>'}</div>
      ${p.obs ? `<p class="nxe-obs">${esc(p.obs)}</p>` : ''}
      ${cs.length ? `<div class="nxe-cands tbl-wrap"><table><thead><tr><th>Candidato apresentado</th><th>Vaga</th><th>Situação</th><th>Por</th></tr></thead><tbody>${cs.map(c => { const k = CST[c.status || 'apresentado'] || CST.apresentado; return `<tr><td><b>${esc(c.nome)}</b>${c.parecer ? `<div class="hint" style="max-width:340px">${esc(c.parecer)}</div>` : ''}</td><td>${esc(c.vaga || '')}</td><td><span class="pill ${k[0]}">${k[1]}</span>${c.decididoPor ? `<div class="hint">pela empresa: ${esc(c.decididoPor)}</div>` : ''}${cobrancaTxt(p, c)}</td><td class="hint">${esc(c.porNome || '')}</td></tr>`; }).join('')}</tbody></table></div>` : ''}
      <div class="nxe-acts">${ed && !p.responsavelNx && aberto(p) ? `<button class="btn sm" data-as="${p.id}">${I(IC.check)} Assumir o pedido</button>` : ''}${ed && !meu(p) && p.responsavelNx && aberto(p) ? `<button class="btn ghost sm" data-as="${p.id}">Passar para mim</button>` : ''}
        ${ed && !cl ? `<button class="btn ${p.responsavelNx ? '' : 'sec'} sm" data-cl="${p.id}">${I(IC.predio)} Abrir o cliente no Recrutamento</button>` : ''}
        ${ed && vs.length ? `<button class="btn sec sm" data-ap="${p.id}">${I(IC.pessoa)} Apresentar candidato</button>` : ''}${cl && vs.length ? `<button class="btn ghost sm" data-rl="${p.id}">${I(IC.doc)} Relatório para o cliente</button>` : ''}
        ${p.contrato ? `<button class="btn ghost sm" data-ct="${p.id}">${I(IC.cadeado)} Contrato assinado</button>` : ''}<span class="sp"></span>${wa ? `<a class="btn ghost sm" href="${esc(wa)}" target="_blank" rel="noopener">${I(IC.whats)} Falar com o cliente</a>` : ''}</div></article>`;
  }
  async function abrirCliente(p) {
    if (!ehEditor()) return; if (typeof salvarClientes17 !== 'function') return toast('A tela de clientes não carregou. Recarregue a página.', true);
    if (clienteDoPedido(p)) return toast('Este pedido já tem o cliente aberto.');
    const d = { id: uid(10), nome: String(p.empresa || 'Empresa cliente').slice(0, 120), cnpj: p.cnpj || '', cidade: p.cidade || '', responsavel: p.responsavel || '', telefone: p.whatsapp || '', email: p.email || '', endereco: '', pedido: p.numero || '', pedidoId: p.id, mostrarNome: true, obs: String(p.obs || '').slice(0, 1500), criadoEm: agora(), atualizadoEm: agora() };
    try { await salvarClientes17([...CL17.lista, d]); log(`Abriu o cliente ${d.nome} do pedido ${p.numero || ''}`);
      if (!p.responsavelNx) await salvaPed(p, { responsavelNx: { email: String(S.me.email || '').toLowerCase(), nome: S.me.nome || '', em: agora() }, status: 'andamento' });
      toast(`Cliente ${d.nome} aberto. Agora crie as vagas.`); render(); }
    catch (e) { toast(msgErro(e), true); }
  }
  function novaVaga(p, i) {
    const cl = clienteDoPedido(p), v = (p.vagas || [])[i]; if (!cl || !v) return;
    formVaga({ titulo: v.cargo || '', salario: v.salario || '', qtd: Math.max(1, +v.qtd || 1), local: p.cidade || S.emp.cidade || '', status: 'aberta', clienteId: cl.id,
      descricao: [v.loja ? 'Loja: ' + v.loja : '', p.obs ? 'Perfil pedido pelo cliente: ' + p.obs : ''].filter(Boolean).join('\n') });
  }
  function apresentar(p) {
    const cl = clienteDoPedido(p), vs = vagasDoPedido(p, cl), ids = new Set(vs.map(v => v.id)), ja = new Set((p.candidatos || []).map(c => c.appId).filter(Boolean));
    const l = S.d.apps.filter(a => ids.has(a.vagaId) && !a.anonimizado && !['reprovado', 'desistiu'].includes(etapaV(a)) && !ja.has(a.id)).sort((a, b) => ETAPAS.findIndex(e => e[0] === etapaV(b)) - ETAPAS.findIndex(e => e[0] === etapaV(a)));
    if (!l.length) return toast('Nenhum candidato no processo das vagas deste pedido ainda (ou todos já foram apresentados).', true);
    const nomeEt = k => (ETAPAS.find(e => e[0] === k) || [, k])[1];
    const pf = a => (a && a.perfil) || {}; // [21/12] nome e contato ficam no perfil da inscrição
    modal(`Apresentar candidato · ${esc(p.empresa || '')}`, `<p class="hint" style="margin-top:0">Escolha quem tem o perfil. O nome, a vaga e o seu parecer vão para o pedido: ${p.tid ? 'a empresa vê no NEXUM RH e diz se contratou.' : 'mande também o relatório para o cliente.'} Cada candidato apresentado gera uma cobrança de R$ 200 ao cliente, que o Financeiro da NEXUM aprova antes de enviar (apresentar a mesma pessoa de novo não cobra de novo).</p>
      <div class="nxe-pick">${l.map((a, k) => { const v = vagaDe(a.vagaId); return `<label><input type="radio" name="nxe-c" value="${a.id}" ${k ? '' : 'checked'}><span><b>${esc(pf(a).nome || a.nome || 'Candidato')}</b><small>${esc(v.titulo || '')} · ${esc(nomeEt(etapaV(a)))}${pf(a).cidade ? ' · ' + esc(pf(a).cidade) : ''}</small>${(pf(a).interesses || []).length ? `<small>Áreas de interesse: ${esc(pf(a).interesses.join(', '))}</small>` : ''}</span></label>`; }).join('')}</div>
      <div class="fld full" style="margin-top:12px"><label for="nxe-p">Parecer da NEXUM (a empresa cliente vê)</label><textarea class="inp" id="nxe-p" maxlength="600" placeholder="Ex.: 2 anos em loja de celular, boa comunicação, disponível aos sábados."></textarea></div>`,
      { foot: '<button class="btn sec" data-close>Cancelar</button><button class="btn" id="nxe-a">Apresentar</button>', onMount: m => $('#nxe-a', m).onclick = async () => {
        const id = ($('input[name="nxe-c"]:checked', m) || {}).value, a = l.find(x => x.id === id); if (!a) return; const pv = privDe(a.id), v = vagaDe(a.vagaId), par = $('#nxe-p', m).value.trim();
        if (par.length < 10) return toast('Escreva um parecer curto sobre o candidato (pelo menos 10 letras).', true);
        const c = { id: uid(8), appId: a.id, nome: String(pf(a).nome || a.nome || '').slice(0, 120), telefone: String(pf(a).telefone || pv.telefone || '').slice(0, 30), email: String(pf(a).email || pv.email || '').slice(0, 120), vaga: String(v.titulo || '').slice(0, 160), parecer: par.slice(0, 600), status: 'apresentado', em: agora(), porEmail: String(S.me.email || '').toLowerCase(), porNome: S.me.nome || '' };
        $('#nxe-a', m).disabled = true; await salvaPed(p, { candidatos: [...(p.candidatos || []), c], ...((p.status || 'novo') === 'novo' ? { status: 'andamento' } : {}) }, `${c.nome} apresentado(a) à empresa.`);
        log(`Apresentou ${c.nome} no pedido ${p.numero || ''}`); closeModal(); } });
  }
  async function verContrato(p) {
    if (typeof contratoTercHTML !== 'function') return; let pub = {}; try { pub = (await appNx().firestore().doc('plataforma/publico').get()).data() || {}; } catch (e) { }
    const w = window.open('', '_blank'); if (!w) return toast('Permita as janelas novas (pop-ups) para ver o contrato.', true);
    w.document.write(`<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><title>Contrato ${esc(p.numero || '')}</title><style>body{margin:24px}@media print{.pr{display:none}}.pr{position:fixed;right:16px;top:16px;padding:9px 14px;border:0;border-radius:8px;background:#1A5CFF;color:#fff;font-weight:700;cursor:pointer}</style></head><body><button class="pr" onclick="print()">Imprimir ou salvar em PDF</button>${contratoTercHTML(p, pub)}</body></html>`); w.document.close();
  }
  // se a página já abriu com alguém da NEXUM logado (script carregado depois do primeiro shell)
  setTimeout(() => { try { if (ehNx() && document.querySelector('.side .nav') && !NAV.some(n => n[0] === 'nxped')) shell(); } catch (e) { } }, 0);
})();
