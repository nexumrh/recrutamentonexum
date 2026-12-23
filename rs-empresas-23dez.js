/* =====================================================================
   NEXUM Recrutamento: várias empresas na mesma conta (23/12/2026)
   - No menu, embaixo da logo, o nome da empresa vira um seletor: abre a janela
     "Suas empresas" para trocar de empresa ou cadastrar outra.
   - Cada empresa tem os seus dados, vagas, candidatos, entrevistas, equipe,
     configurações e a sua ligação com o NEXUM RH (código e chave próprios).
   - Gestão > Configurações ganha "Empresas" com a mesma lista.
   - Só o administrador cria e troca. A empresa nova segue a mesma licença da
     empresa de onde foi criada (isenta se aquela é isenta ou é de antes de
     13/10/2026; senão, a assinatura pelo e-mail do administrador).
   Precisa das regras novas do Recrutamento (pacote COLAR-TUDO v15, item 6):
   sem elas a troca mostra o aviso e nada muda.
   Para voltar como era: apague a linha <script src="rs-empresas-23dez.js..."> do index.html.
   ===================================================================== */
(function () {
  'use strict';
  if (typeof S === 'undefined' || typeof render !== 'function' || typeof modal !== 'function') return;
  const SV = (d, w = 18) => `<svg viewBox="0 0 24 24" width="${w}" height="${w}" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const IC = {
    predio: '<path d="M4 21V5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v16"/><path d="M16 9h2a2 2 0 0 1 2 2v10"/><path d="M8 7h4M8 11h4M8 15h4M3 21h18"/>',
    troca: '<path d="M7 16 3 12l4-4"/><path d="M3 12h13"/><path d="m17 8 4 4-4 4"/>', desce: '<path d="m7 10 5 5 5-5"/>',
    mais: '<path d="M12 5v14M5 12h14"/>', ok: '<path d="M20 6 9 17l-5-5"/>', link: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
    vaga: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>'
  };
  const ic = (k, w) => SV(IC[k] || '', w);
  const adm = () => typeof ehAdmin === 'function' && ehAdmin();
  const ini = n => String(n || '?').trim().split(/\s+/).slice(0, 2).map(p => p[0] || '').join('').toUpperCase() || '?';
  const css = `
.e23-sel{display:flex;align-items:center;gap:10px;width:calc(100% - 4px);margin:4px 2px 10px;padding:9px 10px;border-radius:10px;border:1px solid rgba(255,255,255,.14);background:rgba(255,255,255,.06);color:#fff;cursor:pointer;text-align:left;font:inherit}
.e23-sel:hover{background:rgba(255,255,255,.11)}.e23-sel:focus-visible{outline:2px solid #7FA6FF;outline-offset:2px}
.e23-sel .av{flex:0 0 30px;height:30px;border-radius:8px;background:#2B5BE8;color:#fff;display:grid;place-items:center;font-weight:700;font-size:12px;letter-spacing:.3px}
.e23-sel .tx{flex:1;min-width:0;display:flex;flex-direction:column;line-height:1.2}.e23-sel .tx b{font-size:13.5px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.e23-sel .tx span{font-size:11.5px;color:rgba(255,255,255,.62)}.e23-sel svg{opacity:.75;flex:0 0 auto}
.side.min .e23-sel .tx,.side.min .e23-sel>svg,.app.min .e23-sel .tx,.app.min .e23-sel>svg{display:none}
.e23-l{display:grid;gap:8px;margin:0}
.e23-i{display:grid;grid-template-columns:40px 1fr auto;gap:12px;align-items:center;padding:12px 14px;border:1px solid var(--line);border-radius:12px;background:var(--card,#fff)}
.e23-i.on{border-color:var(--pri);box-shadow:0 0 0 3px var(--pri-s,rgba(31,95,232,.12))}
.e23-i .av{width:40px;height:40px;border-radius:10px;background:var(--pri-s,#E8EFFE);color:var(--pri,#1F5FE8);display:grid;place-items:center;font-weight:700}
.e23-i b{display:block;font-weight:600}.e23-i span{font-size:13px;color:var(--ink3,#667085)}
.e23-tag{display:inline-flex;align-items:center;gap:4px;font-size:12px;font-weight:600;color:var(--ok,#067647);background:rgba(6,118,71,.08);border-radius:999px;padding:4px 10px}
.e23-nx{border-style:dashed}.e23-nx .av{background:#0B1530;color:#fff}
.e23-av{display:flex;gap:10px;align-items:flex-start;background:var(--pri-s,#EEF3FF);border:1px solid #C9D6F2;border-radius:12px;padding:12px 14px;margin:0 0 14px;font-size:13.5px;line-height:1.5}
.e23-av svg{flex:0 0 auto;color:var(--pri,#1F5FE8);margin-top:2px}
.rsl .lg-in .inp:-webkit-autofill,.rsl .lg-in .inp:-webkit-autofill:hover,.rsl .lg-in .inp:-webkit-autofill:focus,.rsl .lg-in .inp:-webkit-autofill:active,.rsl .lg-in .inp:autofill{-webkit-text-fill-color:#fff!important;caret-color:#fff;-webkit-box-shadow:0 0 0 1000px #0E1A3A inset!important;box-shadow:0 0 0 1000px #0E1A3A inset!important;transition:background-color 9999s ease-out 0s}
`;
  document.head.insertAdjacentHTML('beforeend', `<style id="e23-css">${css}</style>`);

  /* ---------- dados ---------- */
  const minhas = () => {
    const l = [], vistos = new Set(), add = (eid, nome) => { if (!eid || vistos.has(eid)) return; vistos.add(eid); l.push({ eid, nome: nome || eid }); };
    add(S.eid, (S.emp || {}).nome); (S.me && Array.isArray(S.me.empresas) ? S.me.empresas : []).forEach(x => x && add(x.eid, x.nome)); if (S.me && S.me.eidOrigem) add(S.me.eidOrigem, '');
    return l.map(x => x.eid === S.eid ? { ...x, nome: (S.emp || {}).nome || x.nome } : x);
  };
  const listaSalvar = l => l.slice(0, 30).map(x => ({ eid: x.eid, nome: String(x.nome || '').slice(0, 80) }));
  async function nomesFaltando(l) {
    for (const x of l) { if (x.nome && x.nome !== x.eid) continue; try { const d = await emp(x.eid).get(); if (d.exists) x.nome = (d.data() || {}).nome || x.eid; } catch (e) { self.__eng && __eng(e); } }
    return l;
  }
  const recarregar = () => (typeof window.__recarregar23 === 'function' ? window.__recarregar23 : () => location.reload())();
  const ehDonoPlataforma = () => !!(S.user && String(S.user.email || '').toLowerCase() === 'wevellenerrera21@gmail.com');

  async function trocar(eid) {
    if (!adm()) return toast('Só o administrador troca de empresa.', true);
    if (eid === S.eid) return closeModal();
    const l = await nomesFaltando(minhas());
    try {
      await db.doc(`users/${S.user.uid}`).update({ eid, empresas: listaSalvar(l), eidOrigem: S.me.eidOrigem || S.me.eid, ultimoAcesso: agora() });
      try { log && log(`Saiu da empresa ${(S.emp || {}).nome || S.eid} para trabalhar em outra empresa`); } catch (e) { self.__eng && __eng(e); }
      toast('Abrindo a empresa…'); setTimeout(recarregar, 350);
    } catch (er) {
      if (er && er.code === 'permission-denied') modal('Falta colar as regras novas', `<p style="margin-top:0;line-height:1.55">A troca de empresa precisa das regras novas do Recrutamento no Firebase (recrutamento-bed5d). Cole o item 6 do pacote mais novo em Firestore Database &gt; Regras e tente de novo.</p>`, { size: 'sm', foot: '<button class="btn" data-close>Entendi</button>' });
      else toast(msgErro(er), true);
    }
  }

  function novaEmpresa(depois) {
    if (!adm()) return toast('Só o administrador cadastra empresas.', true);
    modal('Cadastrar outra empresa', `<div class="e23-av">${ic('predio')}<div>A empresa nova começa vazia: vagas, candidatos, equipe, mensagens e a ligação com o NEXUM RH são só dela. Você entra como administrador e pode voltar para <b>${esc((S.emp || {}).nome || 'esta empresa')}</b> quando quiser pelo seletor no menu.</div></div>
      <div class="grid"><div class="fld full"><label for="e23-n">Nome da empresa</label><input class="inp" id="e23-n" maxlength="80" placeholder="Ex.: Loja Centro Celulares" autocomplete="organization"></div>
      <div class="fld"><label for="e23-c">Cidade</label><input class="inp" id="e23-c" maxlength="80" placeholder="Ex.: Foz do Iguaçu/PR" value="${esc((S.emp || {}).cidade || '')}"></div>
      <div class="fld"><label for="e23-cn">CNPJ (opcional)</label><input class="inp" id="e23-cn" maxlength="18" inputmode="numeric" placeholder="00.000.000/0000-00"></div>
      <div class="fld full"><label class="row" style="gap:8px;font-weight:500"><input type="checkbox" id="e23-m" checked> Copiar as mensagens padrão, os prazos das etapas e as automações desta empresa</label></div></div>`,
      { foot: '<button class="btn sec" data-close>Cancelar</button><button class="btn" id="e23-ok">Cadastrar e abrir</button>', onMount: m => {
        $('#e23-ok', m).onclick = async () => {
          const nome = $('#e23-n', m).value.trim(); if (nome.length < 2) return toast('Digite o nome da empresa.', true);
          const b = $('#e23-ok', m); b.disabled = true; b.textContent = 'Cadastrando…';
          const id = (nome.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '').slice(0, 14) || 'empresa') + uid(5), e = S.emp || {}, cp = $('#e23-m', m).checked;
          const doc = { nome, cidade: $('#e23-c', m).value.trim(), ownerUid: S.user.uid, criadoEm: agora(), msgs: cp && e.msgs ? e.msgs : MSGS_PADRAO, retencaoMeses: e.retencaoMeses || 12, lgpdAuto: e.lgpdAuto !== false, criadaDe: S.eid };
          const cn = $('#e23-cn', m).value.replace(/\D/g, ''); if (cn) doc.cnpj = cn;
          if (cp && e.sla) doc.sla = e.sla; if (cp && e.auto21) doc.auto21 = e.auto21;
          if (e.licencaIsenta === true || (e.criadoEm && String(e.criadoEm) < '2026-10-13')) doc.licencaIsenta = true; if (e.licencaEmail || S.me.email) doc.licencaEmail = String(e.licencaEmail || S.me.email).toLowerCase();
          try {
            await emp(id).set(doc);
            const l = await nomesFaltando(minhas()); l.push({ eid: id, nome });
            await db.doc(`users/${S.user.uid}`).update({ eid: id, empresas: listaSalvar(l), eidOrigem: S.me.eidOrigem || S.me.eid, ultimoAcesso: agora() });
            try { await db.collection(`empresas/${id}/log`).add({ t: `Empresa cadastrada por ${S.me.nome} (veio de ${e.nome || S.eid})`, por: S.me.nome, em: agora() }); } catch (x) { self.__eng && __eng(x); }
            closeModal(); toast(`${nome} cadastrada. Abrindo…`); setTimeout(recarregar, 500);
          } catch (er) {
            b.disabled = false; b.textContent = 'Cadastrar e abrir';
            if (er && er.code === 'permission-denied') toast('Falta colar as regras novas do Recrutamento (item 6 do pacote mais novo).', true); else toast(msgErro(er), true);
          }
        };
      } });
    if (depois) depois();
  }

  function itensHtml(l) {
    return `<div class="e23-l">${l.map(x => `<div class="e23-i ${x.eid === S.eid ? 'on' : ''}"><div class="av">${esc(ini(x.nome))}</div><div><b>${esc(x.nome || x.eid)}</b><span>${x.eid === S.eid ? 'Você está nesta empresa' : 'Vagas, candidatos e equipe próprios'}</span></div>
      ${x.eid === S.eid ? `<span class="e23-tag">${ic('ok', 14)} Em uso</span>` : `<button class="btn sec sm" data-e23="${esc(x.eid)}">${ic('troca', 15)} Abrir</button>`}</div>`).join('')}
      ${ehDonoPlataforma() && typeof window.abrirVagasNexum23 === 'function' ? `<div class="e23-i e23-nx"><div class="av">NX</div><div><b>NEXUM (a própria empresa)</b><span>Vagas da NEXUM RH, NexumCell e DATACON e o link do Trabalhe conosco</span></div><button class="btn sec sm" id="e23-vn">${ic('vaga', 15)} Vagas da NEXUM</button></div>` : ''}</div>`;
  }
  function ligarItens(root) {
    $$('[data-e23]', root).forEach(b => b.onclick = () => { b.disabled = true; trocar(b.dataset.e23); });
    const vn = $('#e23-vn', root); if (vn) vn.onclick = () => { closeModal(); window.abrirVagasNexum23(); };
  }
  async function janela() {
    const l = minhas();
    const m = modal('Suas empresas', `<p class="hint" style="margin:0 0 12px">Escolha a empresa em que vai trabalhar agora. Cada uma tem as suas vagas, candidatos, equipe e ligação com o NEXUM RH.</p><div id="e23-w">${itensHtml(l)}</div>`,
      { foot: adm() ? `<button class="btn sec" data-close>Fechar</button><button class="btn" id="e23-nova">${ic('mais', 16)} Cadastrar outra empresa</button>` : '<button class="btn" data-close>Fechar</button>', onMount: mm => { ligarItens(mm); const n = $('#e23-nova', mm); if (n) n.onclick = () => novaEmpresa(); } });
    await nomesFaltando(l); const w = m && $('#e23-w', m); if (w && document.body.contains(w)) { w.innerHTML = itensHtml(l); ligarItens(m); }
  }
  window.empresasRS23 = { janela, trocar, nova: novaEmpresa, minhas };

  /* ---------- seletor no menu ---------- */
  function seletor() {
    const side = $('.side'), me = $('#marca-emp'); if (!side || !me || !S.me || S.me.role === 'gerente') return;
    let b = $('#e23-sel'); const n = minhas().length;
    if (!b) { me.style.display = 'none'; me.insertAdjacentHTML('afterend', `<button type="button" class="e23-sel" id="e23-sel" aria-haspopup="dialog"></button>`); b = $('#e23-sel'); b.onclick = janela; }
    const nome = (S.emp || {}).nome || '';
    b.innerHTML = `<span class="av">${esc(ini(nome))}</span><span class="tx"><b>${esc(nome || 'Empresa')}</b><span>${n > 1 ? `${n} empresas · trocar` : adm() ? 'Trocar de empresa' : 'Sua empresa'}</span></span>${ic('desce', 16)}`;
    b.title = adm() ? 'Trocar de empresa' : nome; b.setAttribute('aria-label', `Empresa: ${nome}. ${adm() ? 'Trocar de empresa' : ''}`);
  }

  /* ---------- Configurações: aba Empresas e aviso no NEXUM RH ---------- */
  function cfgEmpresas(w) {
    w.innerHTML = `<section class="panel"><h2 style="margin-bottom:6px">Empresas</h2><p class="hint" style="margin-top:0">Faça o recrutamento e seleção de várias empresas com o mesmo acesso. Troque de empresa pelo seletor no menu, embaixo da logo.</p><div id="e23-cw">${itensHtml(minhas())}</div>
      <div class="row end" style="margin-top:14px"><button class="btn" id="e23-cn2">${ic('mais', 16)} Cadastrar outra empresa</button></div></section>`;
    ligarItens(w); $('#e23-cn2', w).onclick = () => novaEmpresa();
    nomesFaltando(minhas()).then(l => { const c = $('#e23-cw', w); if (c && document.body.contains(c)) { c.innerHTML = itensHtml(l); ligarItens(c); } });
  }
  const abaEmpresas = el => { const t = $('.tabs', el); if (!t || !adm() || $('[data-a=empresas]', t)) return; const bt = document.createElement('button'); bt.dataset.a = 'empresas'; bt.textContent = 'Empresas'; const ref = $('[data-a=car]', t); ref ? ref.before(bt) : t.appendChild(bt); bt.onclick = () => vConfig(el, 'empresas'); };
  { const _cf = vConfig; vConfig = function (el, aba) {
      if ((aba || S.cfgAba) === 'empresas' && adm()) {
        const r = _cf.call(this, el, 'emp'); S.cfgAba = 'empresas';
        try { abaEmpresas(el); $$('.tabs button[data-a]', el).forEach(b => b.classList.toggle('on', b.dataset.a === 'empresas')); const w = $('#cf-b', el); if (w) cfgEmpresas(w); } catch (e) { console.warn(e); }
        return r;
      }
      const r = _cf.apply(this, arguments);
      try {
        abaEmpresas(el);
        if (S.cfgAba === 'rh') { const w = $('#cf-b', el); if (w && !$('.e23-av', w)) w.insertAdjacentHTML('afterbegin', `<div class="e23-av">${ic('link')}<div>Esta ligação vale só para <b>${esc((S.emp || {}).nome || 'esta empresa')}</b>. Cada empresa tem o seu código e a sua chave do NEXUM RH: para ligar outra empresa, troque de empresa no menu e cole o código e a chave dela aqui.</div></div>`); }
      } catch (e) { console.warn(e); }
      return r;
    }; }
  try { if (typeof CHAVES_CFG !== 'undefined') CHAVES_CFG.empresas = 'empresas várias trocar cadastrar outra filial cnpj'; } catch (e) { self.__eng && __eng(e); }

  /* ---------- a proprietária da plataforma sempre entra ----------
     Se o e-mail dela entrou (senha certa) mas ainda não tem acesso de recrutador nesta conta
     (por exemplo, a conta foi criada pelo portal do candidato), cria a empresa "NEXUM" dela e o
     acesso de administrador, com as regras que já estão no ar, e segue a entrada normal. */
  const DONO23 = 'wevellenerrera21@gmail.com';
  async function acessoDono(u) {
    if (!u || String(u.email || '').toLowerCase() !== DONO23) return;
    const ref = db.doc(`users/${u.uid}`); if ((await ref.get()).exists) return;
    let nome = 'Administração NEXUM'; try { const c = await db.doc(`candidatos/${u.uid}`).get(); if (c.exists && (c.data() || {}).nome) nome = String(c.data().nome).slice(0, 80); } catch (e) { self.__eng && __eng(e); }
    const id = 'nexum' + uid(6);
    await emp(id).set({ nome: 'NEXUM', cidade: 'Foz do Iguaçu/PR', ownerUid: u.uid, criadoEm: agora(), msgs: MSGS_PADRAO, retencaoMeses: 12, licencaIsenta: true, criadaPara: 'proprietaria' });
    await ref.set({ eid: id, role: 'admin', nome, email: DONO23, ativo: true, criadoEm: agora() });
    try { await db.collection(`empresas/${id}/log`).add({ t: 'Acesso da proprietária da plataforma criado na primeira entrada', por: nome, em: agora() }); } catch (e) { self.__eng && __eng(e); }
    setTimeout(() => toast('Seu acesso de administradora foi criado na empresa NEXUM. Para trabalhar com outras empresas, use o seletor embaixo da logo.'), 1500);
  }
  { const _en = entrar; entrar = async function (u) { try { await acessoDono(u); } catch (e) { console.warn(e); } return _en.apply(this, arguments); }; }

  { const _r = render; render = function () { const r = _r.apply(this, arguments); try { seletor(); } catch (e) { console.warn(e); } return r; }; }
  { const _sh = shell; shell = function () { const r = _sh.apply(this, arguments); try { seletor(); } catch (e) { console.warn(e); } return r; }; }
})();
