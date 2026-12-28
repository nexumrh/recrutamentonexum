/* =====================================================================
   NEXUM Recrutamento: ligado ao NEXUM RH (27/12/2026, pedido da Wevellen)
   Usa a conexão de Configurações > NEXUM RH (código da empresa + chave).

   - Vagas > Sugestões do RH: quando o RH registra uma demissão, quando sai um aviso
     prévio ou quando o fim da experiência de alguém está chegando, aparece a vaga de
     substituição com o mesmo cargo, loja e salário. "Abrir a vaga" cria a vaga com 1 clique.
   - Vaga interna: na janela da vaga, a opção "Vaga interna" publica a vaga no Portal do
     Colaborador do NEXUM RH. O funcionário se candidata, o gestor atual aprova no RH e a
     candidatura aparece em Vagas > Internos. O andamento que o recrutador marca volta ao RH.
   - Relatórios > De onde vêm os melhores contratados: por canal, quantos contratados
     passaram dos 90 dias de experiência, com as datas de admissão e saída do NEXUM RH.
   - Vagas > Temporada: contratação de fim de ano e temporada. Quantas pessoas por loja e
     até quando; abre as vagas, chama de uma vez quem combina no banco de talentos e mostra
     o andamento por loja ("Loja Centro: 2 de 3 contratados").
   O resumo do RH, a vaga interna no Portal e o andamento dos internos precisam das regras do
   NEXUM RH da COLAR-TUDO-27-dez-v18 (item 2). A temporada e o relatório por canal (sem os 90
   dias) funcionam sem colar nada.
   Para voltar como era: apague a linha <script src="rs-ponte-rh-27dez.js..."> do index.html.
   ===================================================================== */
(function () {
  'use strict';
  if (window.__rsPonte27 || typeof S === 'undefined' || typeof render !== 'function' || typeof modal !== 'function') return;
  window.__rsPonte27 = true;
  const eng = e => { try { self.__eng && self.__eng(e); } catch (x) { /* nada */ } };
  const SV = (d, w = 18) => `<svg viewBox="0 0 24 24" width="${w}" height="${w}" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const IC = {
    troca: '<path d="M4 7h13l-3-3M20 17H7l3 3"/>', pessoa: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
    loja: '<path d="M3 9l1.5-5h15L21 9M4 9v11h16V9M3 9h18M9 20v-6h6v6"/>', cal: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18"/>',
    mais: '<path d="M12 5v14M5 12h14"/>', zap: '<path d="M21 12a9 9 0 0 1-13.5 7.8L3 21l1.2-4.5A9 9 0 1 1 21 12z"/>', ok: '<path d="M20 6 9 17l-5-5"/>',
    x: '<path d="M18 6 6 18M6 6l12 12"/>', sino: '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9M10 21h4"/>', graf: '<path d="M3 3v18h18M7 15l4-4 3 3 5-6"/>',
    porta: '<path d="M14 3h5a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-5M10 17l5-5-5-5M15 12H3"/>', relogio: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'
  };
  const ic = (k, w) => SV(IC[k] || '', w);
  const norm = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z ]+/g, ' ').replace(/\s+/g, ' ').trim();
  const real = v => 'R$ ' + (+v || 0).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const hojeIso = () => iso(new Date());
  const dias = (a, b) => Math.round((pd(String(b).slice(0, 10)) - pd(String(a).slice(0, 10))) / 864e5);
  const ed = () => typeof ehEditor === 'function' && ehEditor();
  const plural = (n, s, p) => `${n} ${n === 1 ? s : (p || s + 's')}`;
  const salNum = s => { const m = String(s || '').replace(/\s/g, '').match(/\d{1,3}(\.\d{3})+(,\d{1,2})?|\d+(,\d{1,2})?/); if (!m) return 0; return parseFloat(m[0].replace(/\./g, '').replace(',', '.')) || 0; };
  const ligado = () => !!(S.rh && S.rh.tid && S.rh.token);
  async function hash(s) {
    if (!s || !(window.crypto && crypto.subtle)) return '';
    const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('nexum-ponte|' + s));
    return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('').slice(0, 32);
  }
  async function sha(s) { const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)); return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join(''); }

  /* ================= o resumo que o NEXUM RH prepara ================= */
  const P = { d: null, em: 0, erro: '', lendo: null, chave: '' };
  async function ponte(forcar) {
    if (!ligado()) { P.d = null; P.erro = 'sem-rh'; return null; }
    const chave = S.rh.tid + '|' + S.rh.token;
    if (!forcar && P.chave === chave && Date.now() - P.em < 120e3) return P.d;
    if (P.lendo) return P.lendo;
    P.lendo = (async () => {
      try {
        if (!(await supConectar())) throw Object.assign(new Error('sem conexão'), { code: 'unavailable' });
        const s = await SUP.db.doc(`tenants/${S.rh.tid}/rsPonte/${S.rh.token}`).get();
        P.d = s.exists ? s.data() : { subst: [], internos: [], contratados: [], vazio: true }; P.erro = '';
      } catch (e) { P.d = null; P.erro = e && e.code === 'permission-denied' ? 'sem-regra' : 'falhou'; }
      P.em = Date.now(); P.chave = chave; P.lendo = null;
      return P.d;
    })();
    return P.lendo;
  }
  const avisoPonte = () => P.erro === 'sem-rh' ? `<div class="panel empty"><b>Conecte o NEXUM RH</b>Em Configurações &gt; NEXUM RH, cole o código da empresa e a chave que aparecem no NEXUM RH, em Admissão &gt; Conectar ao Recrutamento.</div>`
    : P.erro === 'sem-regra' ? `<div class="panel empty"><b>Falta uma atualização no NEXUM RH</b>A NEXUM precisa publicar as regras novas do NEXUM RH para o Recrutamento ler as sugestões. Assim que estiverem no ar, esta tela se preenche sozinha.</div>`
    : P.erro ? `<div class="panel empty"><b>Não deu para falar com o NEXUM RH agora</b>Tente de novo em instantes.</div>` : '';

  /* estado guardado no Recrutamento (priv/_ponteRH): sugestões dispensadas e andamento dos internos */
  const EST_ID = '_ponteRH';
  const est = () => (S.d.priv || []).find(p => p.id === EST_ID) || {};
  async function gravarEst(campo, chave, valor) {
    try { await sub(S.eid, 'priv').doc(EST_ID).set({ [campo]: { [chave]: valor } }, { merge: true }); } catch (e) { toast(msgErro(e), true); throw e; }
  }

  /* ================= 1) vagas de substituição ================= */
  const MOT = {
    demissao: s => `Demissão registrada em ${fd(s.data)}`,
    aviso: s => `Aviso prévio: o último dia é ${fd(s.data)}`,
    experiencia: s => `Fim da experiência em ${fd(s.data)}, sem avaliação para efetivar`
  };
  function sugestoesAbertas(d) {
    const feitas = new Set(S.d.vagas.filter(v => v.substitui && v.substitui.id).map(v => v.substitui.id)), disp = est().dispensadas || {};
    return ((d && d.subst) || []).filter(s => s && s.id && !feitas.has(s.id) && !disp[s.id] && (s.motivo !== 'demissao' || dias(s.data, hojeIso()) <= 45));
  }
  function lojaRS(nome) {
    const n = norm(nome); if (!n) return null;
    return (S.d.lojas || []).find(l => norm(l.nome) === n) || (S.d.lojas || []).find(l => norm(l.nome).includes(n) || n.includes(norm(l.nome))) || null;
  }
  function modeloDe(cargo) { const c = normArea(cargo); return (typeof MODELOS_VAGA !== 'undefined' ? MODELOS_VAGA : []).find(m => normArea(m.titulo) === c) || null; }
  function dadosSubst(s) {
    const l = lojaRS(s.loja), mv = modeloDe(s.cargo) || {};
    return {
      lojaId: l ? l.id : '', loja: l ? l.nome : (s.loja || ''), lojaCidade: l ? l.cidade || '' : '', foto: '',
      titulo: s.cargo, area: mv.area || s.depto || '', local: l && l.cidade ? l.cidade : (S.emp.cidade || ''), modalidade: 'Presencial',
      contrato: ['CLT', 'Estágio', 'Jovem aprendiz', 'Temporário', 'Intermitente', 'PJ'].includes(s.contrato) ? s.contrato : 'CLT',
      salario: s.salario ? real(s.salario) : '', qtd: 1, descricao: mv.descricao || '', requisitos: mv.requisitos || '', beneficios: mv.beneficios || '',
      substitui: { id: s.id, quem: s.quem || '', motivo: s.motivo, data: s.data }
    };
  }
  async function abrirSubst(s, btn) {
    if (!ed()) return toast('Só o administrador ou o recrutador abre vagas.', true);
    if (btn) btn.disabled = true;
    try {
      const d = dadosSubst(s), aprov = ((S.emp || {}).auto21 || {}).aprovarVagas && !ehAdmin();
      const doc = { ...d, prazo: '', status: aprov ? 'pausada' : 'aberta', empresa: S.emp.nome || '', etapasExtra: [], triagem: null, atualizadoEm: agora(), criadoEm: agora(), por: S.me.nome,
        ...(aprov ? { aprovacao: { status: 'pendente', por: S.me.nome, uid: S.user.uid, em: agora(), salario: d.salario, qtd: 1 } } : {}) };
      const r = await sub(S.eid, 'vagas').add(doc);
      log(`Abriu a vaga de ${d.titulo} para substituir ${s.quem || 'um funcionário'} (sugestão do NEXUM RH)`);
      toast(aprov ? 'Vaga criada e enviada para a aprovação do administrador.' : 'Vaga aberta. Ela já está no site de vagas.');
      setTimeout(() => { try { if (!aprov && typeof avisarInteressados === 'function') avisarInteressados({ id: r.id, ...doc }); } catch (e) { eng(e); } }, 500);
    } catch (e) { if (btn) btn.disabled = false; toast(msgErro(e), true); }
  }
  function revisarSubst(s) { if (!ed()) return; const d = dadosSubst(s); PEND_SUB = d.substitui; formVaga({ ...d }); }
  let PEND_SUB = null;
  function telaSugestoes(w) {
    w.innerHTML = '<p class="hint">Carregando o NEXUM RH…</p>';
    ponte().then(d => {
      if (!d) { w.innerHTML = avisoPonte(); return; }
      const l = sugestoesAbertas(d);
      w.innerHTML = `<div class="row" style="margin-bottom:14px"><span class="hint" style="flex:1">Quando o RH registra uma demissão, quando sai um aviso prévio ou quando o fim da experiência de alguém está chegando, a vaga de substituição aparece aqui com o mesmo cargo, loja e salário.</span><button class="btn sec sm" id="ps-at">Atualizar</button></div>
        ${l.length ? `<div class="pr27-g">${l.map(s => `<section class="panel pr27-c"><div class="pr27-h"><span class="pr27-i">${ic('troca', 20)}</span><div style="flex:1"><b>${esc(s.cargo)}</b><div class="hint">${esc([s.loja, s.salario ? real(s.salario) : ''].filter(Boolean).join(' · '))}</div></div><span class="pill ${s.motivo === 'demissao' ? 'bad' : 'warn'}">${s.motivo === 'demissao' ? 'Demissão' : s.motivo === 'aviso' ? 'Aviso prévio' : 'Experiência'}</span></div>
          <p style="margin:10px 0 12px">${esc(MOT[s.motivo] ? MOT[s.motivo](s) : '')}${s.quem ? `. Substitui ${esc(s.quem)}${/\.$/.test(s.quem) ? '' : '.'}` : '.'}</p>
          ${ed() ? `<div class="row end" style="gap:6px"><button class="btn ghost sm" data-psx="${esc(s.id)}">Dispensar</button><button class="btn sec sm" data-psr="${esc(s.id)}">Revisar antes</button><button class="btn sm" data-psa="${esc(s.id)}">${ic('mais', 15)} Abrir a vaga</button></div>` : ''}</section>`).join('')}</div>`
          : `<div class="panel empty"><b>Nenhuma substituição pendente</b>${d.vazio ? 'O NEXUM RH ainda não mandou o resumo. Ele chega quando alguém do RH abre o sistema com a conexão ligada.' : 'Quando houver demissão, aviso prévio ou fim de experiência no NEXUM RH, a sugestão aparece aqui.'}</div>`}
        ${d.em ? `<p class="hint" style="margin-top:10px">Atualizado pelo NEXUM RH em ${fdt(d.em)}.</p>` : ''}`;
      $('#ps-at', w).onclick = () => { P.em = 0; telaSugestoes(w); };
      const ach = id => l.find(x => x.id === id);
      $$('[data-psa]', w).forEach(b => b.onclick = () => abrirSubst(ach(b.dataset.psa), b));
      $$('[data-psr]', w).forEach(b => b.onclick = () => revisarSubst(ach(b.dataset.psr)));
      $$('[data-psx]', w).forEach(b => b.onclick = async () => { const s = ach(b.dataset.psx); try { await gravarEst('dispensadas', s.id, { em: agora(), por: S.me.nome }); log(`Dispensou a sugestão de vaga de ${s.cargo}`); toast('Sugestão dispensada.'); } catch (e) { eng(e); } });
    });
  }

  /* ================= 2) vaga interna e candidatos internos ================= */
  const idRH = v => ('rs_' + (S.eid + '_' + v.id).replace(/[^A-Za-z0-9_-]/g, '')).slice(0, 143);
  if (typeof extraVaga17 === 'function') {
    const _ev = extraVaga17;
    extraVaga17 = function (m) { // eslint-disable-line no-global-assign
      const r = _ev.apply(this, arguments) || {};
      try {
        const c = m && $('#pr27-int', m); if (c) r.interna = !!c.checked;
        if (m && m._pr27sub) r.substitui = m._pr27sub;
      } catch (e) { eng(e); }
      return r;
    };
  }
  { const _fv = formVaga; formVaga = function (v) { // eslint-disable-line no-global-assign
      const r = _fv.apply(this, arguments);
      try {
        const m = $('#modal-root .modal'), st = m && $('#v-st', m);
        if (m && PEND_SUB && !(v && v.id)) { m._pr27sub = PEND_SUB; }
        PEND_SUB = null;
        if (st && !$('#pr27-int', m)) {
          const f = st.closest('.fld');
          f.insertAdjacentHTML('afterend', `<div class="fld full"><label class="row" style="gap:8px;align-items:flex-start;cursor:pointer"><input type="checkbox" id="pr27-int" ${v && v.interna ? 'checked' : ''} style="margin-top:3px"><span><b>Vaga interna</b><span class="hint" style="display:block">${ligado() ? 'Aparece também no Portal do Colaborador do NEXUM RH, para promoção ou transferência. O gestor atual aprova a candidatura antes de ela chegar aqui.' : 'Para aparecer no Portal do Colaborador, conecte o NEXUM RH em Configurações &gt; NEXUM RH.'}</span></span></label></div>`);
        }
        if (m && m._pr27sub && !$('#pr27-sb', m)) { const b = $('.modal-b', m); b && b.insertAdjacentHTML('afterbegin', `<div id="pr27-sb" class="hint" style="border:1px solid var(--line);border-radius:10px;padding:10px 12px;margin-bottom:12px">${ic('troca', 15)} Vaga de substituição sugerida pelo NEXUM RH${m._pr27sub.quem ? ` (substitui ${esc(m._pr27sub.quem)})` : ''}.</div>`); }
      } catch (e) { eng(e); }
      return r;
    }; }
  const SINC = { rodando: false, tm: null, erroMostrado: false };
  function docRH(v) {
    const status = v.interna ? (v.status === 'aberta' ? 'aberta' : v.status === 'pausada' ? 'pausada' : 'fechada') : 'fechada';
    const sal = salNum(v.salario), txtSal = v.salario && !/^\s*R?\$?\s*[\d.,]+\s*$/.test(v.salario) ? `Salário: ${v.salario}` : '';
    const desc = [v.descricao, v.requisitos ? 'Requisitos: ' + v.requisitos : '', txtSal, v.beneficios ? 'Benefícios: ' + v.beneficios : ''].filter(Boolean).join('\n').slice(0, 1900);
    return { id: idRH(v), titulo: String(v.titulo || '').slice(0, 120), depto: String(v.area || '').slice(0, 80), local: [v.loja, v.lojaCidade || v.local].filter(Boolean).join(' · ').slice(0, 160), loja: String(v.loja || '').slice(0, 120),
      salario: Math.round(sal * 100) / 100, desc, interna: true, status, origem: 'recrutamento', rsRef: (S.eid + '/' + v.id).slice(0, 200), contrato: String(v.contrato || '').slice(0, 40), prazo: String(v.prazo || '').slice(0, 10) };
  }
  const assin = d => [d.status, d.titulo, d.depto, d.local, d.loja, d.salario, d.desc, d.contrato, d.prazo].join('|');
  async function sincInternas() {
    if (SINC.rodando || !ed() || !ligado()) return;
    const l = S.d.vagas.filter(v => v.interna || (v.rhInt && v.rhInt.st !== 'fechada'));
    if (!l.length) return;
    SINC.rodando = true;
    try {
      if (!(await supConectar())) return;
      for (const v of l) {
        const d = docRH(v), h = await sha(assin(d));
        if (v.rhInt && v.rhInt.h === h && v.rhInt.tid === S.rh.tid) continue;
        const ms = Date.now(), sig = await sha([S.rh.token, d.id, String(ms), d.status, d.titulo, d.desc, d.local].join('|'));
        try {
          await SUP.db.doc(`tenants/${S.rh.tid}/vagas/${d.id}`).set({ ...d, em: agora(), ms, sig });
          await sub(S.eid, 'vagas').doc(v.id).update({ rhInt: { h, tid: S.rh.tid, st: d.status, em: agora() } });
          if (d.status === 'aberta' && !(v.rhInt && v.rhInt.st === 'aberta')) log(`Publicou a vaga ${v.titulo} como vaga interna no Portal do Colaborador`);
        } catch (e) {
          if (!SINC.erroMostrado) { SINC.erroMostrado = true; toast(e && e.code === 'permission-denied' ? 'A vaga interna ainda não foi para o Portal do Colaborador: falta a NEXUM publicar as regras novas do NEXUM RH.' : 'A vaga interna não foi para o Portal do Colaborador agora. Tento de novo sozinho.', true); }
          eng(e); break;
        }
      }
    } catch (e) { eng(e); } finally { SINC.rodando = false; }
  }
  function agendarSinc() { clearTimeout(SINC.tm); SINC.tm = setTimeout(sincInternas, 1500); }

  const ST_INT = { analise: ['pri', 'Em análise'], entrevista: ['warn', 'Entrevista marcada'], aprovado: ['ok', 'Aprovado'], nao: ['bad', 'Não seguiu'] };
  function meusInternos(d) {
    const pref = ('rs_' + S.eid.replace(/[^A-Za-z0-9_-]/g, '') + '_');
    const porId = {}; S.d.vagas.forEach(v => { porId[idRH(v)] = v; });
    return ((d && d.internos) || []).filter(x => x && String(x.vaga || '').startsWith(pref)).map(x => ({ ...x, v: porId[x.vaga] || null }));
  }
  function telaInternos(w) {
    w.innerHTML = '<p class="hint">Carregando o NEXUM RH…</p>';
    ponte().then(d => {
      if (!d) { w.innerHTML = avisoPonte(); return; }
      const l = meusInternos(d), ap = l.filter(x => x.status === 'aprovada'), pend = l.filter(x => x.status === 'pendente'), andam = est().internos || {};
      const ints = S.d.vagas.filter(v => v.interna && v.status === 'aberta');
      const card = x => { const a = andam[x.sid] || {}, st = ST_INT[a.status], ind = x.tipo === 'indicacao';
        const msg = `Olá, ${primeiro(x.nome)}! Aqui é ${primeiro(S.me.nome)}, do recrutamento da ${S.emp.nome || 'empresa'}. Recebi sua ${ind ? 'indicação' : 'candidatura'} para a vaga de ${(x.v && x.v.titulo) || x.vagaTitulo}. Vamos conversar?`;
        return `<section class="panel pr27-c"><div class="pr27-h"><span class="pr27-i">${ic(ind ? 'sino' : 'pessoa', 20)}</span><div style="flex:1"><b>${esc(x.nome)}</b><div class="hint">${ind ? `Indicado por ${esc(x.indicadoPor || '')}${x.relacao ? ` (${esc(x.relacao)})` : ''}` : esc([x.cargo, x.loja, x.desde ? 'na empresa desde ' + fd(x.desde) : ''].filter(Boolean).join(' · '))}</div></div>${st ? `<span class="pill ${st[0]}">${st[1]}</span>` : '<span class="pill pri">Nova</span>'}</div>
          <p class="hint" style="margin:8px 0 4px">Vaga: <b>${esc((x.v && x.v.titulo) || x.vagaTitulo || '')}</b>${x.aprovadoPor ? `. Aprovado no RH por ${esc(x.aprovadoPor)} em ${fd(x.aprovadoEm)}` : ''}${!ind && x.gestor ? `. Gestor atual: ${esc(x.gestor)}` : ''}.</p>
          ${x.motivo ? `<p style="margin:6px 0;white-space:pre-wrap">${esc(x.motivo)}</p>` : ''}${a.obs ? `<p class="hint" style="margin:6px 0">Sua anotação: ${esc(a.obs)}</p>` : ''}
          <div class="row end" style="gap:6px;margin-top:8px">${x.tel ? `<a class="btn ghost sm" target="_blank" rel="noopener" href="${waLink(x.tel, msg)}">${ic('zap', 15)} WhatsApp</a>` : ''}${x.email ? `<a class="btn ghost sm" href="mailto:${esc(x.email)}">E-mail</a>` : ''}${ed() ? `<button class="btn sm" data-pia="${esc(x.sid)}">Marcar andamento</button>` : ''}</div></section>`; };
      w.innerHTML = `<div class="row" style="margin-bottom:14px"><span class="hint" style="flex:1">Marque "Vaga interna" na janela da vaga e ela aparece no Portal do Colaborador do NEXUM RH. O funcionário se candidata, o gestor atual aprova e a candidatura chega aqui. O andamento que você marca aparece para o funcionário no Portal.</span><button class="btn sec sm" id="pi-at">Atualizar</button></div>
        <div class="kpis" style="margin-bottom:14px"><div class="kpi"><b>${ints.length}</b><span>vagas internas abertas</span></div><div class="kpi"><b>${ap.length}</b><span>aprovadas pelo gestor</span></div><div class="kpi"><b>${pend.length}</b><span>aguardando o gestor</span></div></div>
        ${ap.length ? `<div class="pr27-g">${ap.map(card).join('')}</div>` : `<div class="panel empty"><b>Nenhuma candidatura interna aprovada</b>${ints.length ? 'As vagas internas já estão no Portal do Colaborador. Quando o gestor aprovar uma candidatura no NEXUM RH, ela aparece aqui.' : 'Abra uma vaga e marque "Vaga interna" para ela aparecer no Portal do Colaborador.'}</div>`}
        ${pend.length ? `<section class="panel"><h3 style="margin:0 0 6px">Aguardando o gestor no NEXUM RH</h3><ul class="list">${pend.map(x => `<li><div class="t"><div><b>${esc(x.nome)}</b> · ${esc((x.v && x.v.titulo) || x.vagaTitulo || '')}</div><div>${x.tipo === 'indicacao' ? 'Indicação' : esc([x.cargo, x.loja].filter(Boolean).join(' · '))} · pedido em ${fd(x.em)}</div></div></li>`).join('')}</ul></section>` : ''}
        ${d.em ? `<p class="hint" style="margin-top:10px">Atualizado pelo NEXUM RH em ${fdt(d.em)}.</p>` : ''}`;
      $('#pi-at', w).onclick = () => { P.em = 0; telaInternos(w); };
      $$('[data-pia]', w).forEach(b => b.onclick = () => andamento(ap.find(x => x.sid === b.dataset.pia), () => telaInternos(w)));
    });
  }
  function andamento(x, depois) {
    if (!x) return; const a = (est().internos || {})[x.sid] || {};
    modal(`Andamento de ${x.nome}`, `<div class="fld"><label for="pa-s">Situação</label><select class="inp" id="pa-s">${opts(Object.entries(ST_INT).map(([k, v]) => [k, v[1]]), a.status || 'analise')}</select></div><div class="fld"><label for="pa-o">Recado para o funcionário (aparece no Portal do Colaborador)</label><textarea class="inp" id="pa-o" maxlength="380" placeholder="Ex.: Entrevista na quinta às 10h na Loja Centro.">${esc(a.obs || '')}</textarea></div><p class="hint" style="margin:0">O NEXUM RH grava o andamento no pedido do funcionário, e ele vê em Solicitações no Portal.</p>`,
      { sub: (x.v && x.v.titulo) || x.vagaTitulo || '', size: 'sm', foot: '<button class="btn sec" data-close>Cancelar</button><button class="btn" id="pa-ok">Salvar</button>', onMount: m => $('#pa-ok', m).onclick = async () => {
        const b = $('#pa-ok', m), d = { status: $('#pa-s', m).value, obs: $('#pa-o', m).value.trim().slice(0, 380), em: agora() }; b.disabled = true;
        try {
          await gravarEst('internos', x.sid, { ...d, por: S.me.nome, ...(x.v && x.v.id ? { vagaId: x.v.id } : {}) });
          let foi = false;
          if (ligado() && (await supConectar())) { try { await SUP.db.doc(`tenants/${S.rh.tid}/rsRet/${x.sid}`).set({ id: x.sid, sid: x.sid, token: S.rh.token, status: d.status, obs: d.obs, em: d.em, vaga: String(x.vaga).slice(0, 150) }); foi = true; } catch (e) { eng(e); } }
          log(`Marcou "${ST_INT[d.status][1]}" na candidatura interna de ${x.nome}`); closeModal();
          toast(foi ? 'Andamento salvo. O funcionário vê no Portal.' : 'Andamento salvo aqui. Ainda não chegou ao NEXUM RH: falta a NEXUM publicar as regras novas.', !foi); depois && depois();
        } catch (e) { b.disabled = false; }
      } });
  }

  /* ================= 3) De onde vêm os melhores contratados ================= */
  async function permanencia() {
    const d = await ponte(), base = (d && d.contratados) || [], hj = hojeIso();
    const porRef = {}, porCpf = {}, porNome = {};
    base.forEach(c => { if (c.ref) porRef[c.ref] = c; if (c.c) (porCpf[c.c] = porCpf[c.c] || []).push(c); if (c.n) (porNome[c.n] = porNome[c.n] || []).push(c); });
    const contr = S.d.apps.filter(a => etapaV(a) === 'aprovado' && !a.anonimizado), lin = {};
    for (const a of contr) {
      const o = a.origem || 'Não informado', x = lin[o] || (lin[o] = { o, n: 0, ficou: 0, saiu: 0, exp: 0, sem: 0 }); x.n++;
      const dec = String((a.decisao || {}).em || a.atualizadoEm || a.criadoEm || '').slice(0, 10);
      const perto = l => (l || []).filter(c => !dec || (dias(dec, c.adm) >= -15 && dias(dec, c.adm) <= 150)).sort((p, q) => Math.abs(dias(dec || p.adm, p.adm)) - Math.abs(dias(dec || q.adm, q.adm)))[0];
      const r = a.propostaResp && a.propostaResp.status === 'aceita' ? a.propostaResp : {}, cpf = String(r.cpf || '').replace(/\D/g, '');
      let c = porRef[S.eid + '/' + a.id] || null;
      if (!c && cpf.length === 11) c = perto(porCpf[await hash('cpf:' + cpf)]) || (porCpf[await hash('cpf:' + cpf)] || [])[0] || null;
      if (!c) c = perto(porNome[await hash('nome:' + norm(r.nome || (a.perfil || {}).nome))]);
      if (!c) { x.sem++; continue; }
      const fim = c.desl || hj, t = dias(c.adm, fim);
      if (c.desl && t < 90) x.saiu++; else if (t >= 90) x.ficou++; else x.exp++;
    }
    return { linhas: Object.values(lin), temRH: !!d, erro: P.erro, total: contr.length };
  }
  function relatCanais(el) {
    if ($('#pr27-rel', el)) return;
    el.insertAdjacentHTML('beforeend', `<section class="panel" id="pr27-rel"><h2 style="margin-bottom:6px">${ic('graf', 18)} De onde vêm os melhores contratados</h2><p class="hint" style="margin-top:0">Por canal: quantos contratados passaram dos 90 dias de experiência, com as datas de admissão e saída do NEXUM RH. Mostra onde vale anunciar, e não só de onde vem mais gente.</p><div id="pr27-relb"><p class="hint">Calculando…</p></div></section>`);
    permanencia().then(r => {
      const b = $('#pr27-relb', el); if (!b) return;
      if (!r.total) { b.innerHTML = '<p class="hint" style="margin:0">Ainda não há contratados. O relatório aparece quando houver candidatos aprovados.</p>'; return; }
      const pc = x => (x.ficou + x.saiu) ? Math.round(x.ficou / (x.ficou + x.saiu) * 100) : null;
      const l = r.linhas.sort((a, b) => ((pc(b) ?? -1) - (pc(a) ?? -1)) || (b.ficou - a.ficou) || (b.n - a.n));
      const melhor = l.find(x => pc(x) != null && x.ficou + x.saiu >= 2);
      b.innerHTML = `${!r.temRH ? `<p class="hint" style="background:var(--warn-s);border-radius:10px;padding:8px 12px">${r.erro === 'sem-rh' ? 'Conecte o NEXUM RH em Configurações &gt; NEXUM RH para ver quem passou dos 90 dias.' : r.erro === 'sem-regra' ? 'Os 90 dias aparecem quando a NEXUM publicar as regras novas do NEXUM RH. Por enquanto, só o número de contratados por canal.' : 'Não deu para ler o NEXUM RH agora. Por enquanto, só o número de contratados por canal.'}</p>` : ''}
        ${melhor ? `<p style="margin:0 0 10px"><b>${esc(melhor.o)}</b> é o canal com mais gente que passa da experiência: ${pc(melhor)}% ficaram mais de 90 dias.</p>` : ''}
        <div class="tbl-wrap"><table><thead><tr><th>Canal</th><th class="n">Contratados</th><th class="n">Passaram dos 90 dias</th><th class="n">Saíram antes</th><th class="n">Em experiência</th><th class="n">Não achados no RH</th><th class="n">Permanência</th></tr></thead>
        <tbody>${l.map(x => { const p = pc(x); return `<tr><td><b>${esc(x.o)}</b></td><td class="n">${x.n}</td><td class="n">${r.temRH ? x.ficou : '—'}</td><td class="n">${r.temRH ? x.saiu : '—'}</td><td class="n">${r.temRH ? x.exp : '—'}</td><td class="n">${r.temRH ? x.sem : '—'}</td><td class="n">${p == null ? '<span class="hint">—</span>' : `<span class="pill ${p >= 70 ? 'ok' : p >= 50 ? 'warn' : 'bad'}">${p}%</span>`}</td></tr>`; }).join('')}</tbody></table></div>
        <p class="note">Permanência = quem passou dos 90 dias dividido por quem já terminou a experiência (passou ou saiu antes). "Não achados no RH" são aprovados que não aparecem no cadastro do NEXUM RH com o mesmo CPF ou nome. O NEXUM RH manda só as datas, com o nome e o CPF trocados por um código.</p>`;
    }).catch(e => { eng(e); const b = $('#pr27-relb', el); if (b) b.innerHTML = '<p class="hint">Não deu para calcular agora.</p>'; });
  }

  /* ================= 4) contratação de temporada ================= */
  const campanhas = () => { const g = {}; S.d.vagas.forEach(v => { const t = v.temporada; if (!t || !t.id) return; (g[t.id] = g[t.id] || { id: t.id, nome: t.nome, ate: t.ate, cargo: v.titulo, area: v.area, vagas: [] }).vagas.push(v); }); return Object.values(g).sort((a, b) => String(b.ate).localeCompare(String(a.ate))); };
  const contratadosVaga = v => S.d.apps.filter(a => a.vagaId === v.id && etapaV(a) === 'aprovado').length;
  function talentosTemp(c) {
    const ult = {}, naCamp = new Set(S.d.apps.filter(a => c.vagas.some(v => v.id === a.vagaId)).map(a => a.candUid));
    S.d.apps.forEach(a => { if (a.anonimizado || !a.candUid) return; const x = ult[a.candUid]; if (!x || (a.atualizadoEm || a.criadoEm || '') > (x.atualizadoEm || x.criadoEm || '')) ult[a.candUid] = a; });
    // só quem pediu aviso de vagas da área (LGPD), não foi contratado e ainda não se inscreveu nesta contratação
    return Object.values(ult).filter(a => !naCamp.has(a.candUid) && etapaV(a) !== 'aprovado' && a.perfil && a.perfil.alertas !== false
      && c.area && (a.perfil.interesses || []).some(x => normArea(x) === normArea(c.area)));
  }
  function chamarBanco(c, depois) {
    const l = talentosTemp(c), lojas = c.vagas.filter(v => v.status === 'aberta').map(v => v.loja).filter(Boolean);
    const link = c.vagas.filter(v => v.status === 'aberta').length === 1 ? linkPortal(c.vagas.find(v => v.status === 'aberta').id) : linkPortal(); const linkB = link + '&origem=' + encodeURIComponent('Banco de talentos');
    const txt = a => `Olá, ${primeiro(a.perfil.nome)}! A ${S.emp.nome || 'empresa'} está contratando ${c.cargo} para ${c.nome}${lojas.length ? ` (${lojas.join(', ')})` : ''}. Você pediu aviso de vagas dessa área. Se quiser participar, inscreva-se${c.ate ? ` até ${fd(c.ate)}` : ''}: ${linkB}`;
    if (!l.length) { modal('Chamar o banco de talentos', `<p style="margin:0">Ninguém do banco de talentos pediu aviso de vagas de ${esc(c.area || c.cargo)} ou todos já se inscreveram nesta contratação. Pela LGPD, só avisamos quem pediu aviso da área.</p>`, { size: 'sm', foot: '<button class="btn" data-close>Fechar</button>' }); depois && depois(); return; }
    modal('Chamar o banco de talentos', `<p style="margin-top:0">${plural(l.length, 'pessoa pediu', 'pessoas pediram')} aviso de vagas de <b>${esc(c.area || c.cargo)}</b> e ainda não se inscreveram nesta contratação:</p>
      <ul class="list" style="max-height:300px;overflow:auto">${l.map(a => `<li><div class="t"><div><b>${esc(a.perfil.nome)}</b></div><div>${esc(a.perfil.cidade || '')}${a.perfil.cidade ? ' · ' : ''}última vaga: ${esc(vagaDe(a.vagaId).titulo || a.vagaTitulo || '')}</div></div>${a.perfil.telefone ? `<a class="btn ghost sm" target="_blank" rel="noopener" href="${waLink(a.perfil.telefone, txt(a))}">${ic('zap', 14)} WhatsApp</a>` : ''}</li>`).join('')}</ul>
      <div class="fld" style="margin-top:10px"><label>Mensagem (cada pessoa recebe com o próprio nome)</label><div class="hint" style="white-space:pre-wrap;border:1px solid var(--line);border-radius:10px;padding:10px 12px">${esc(txt(l[0]))}</div></div>`,
      { foot: '<button class="btn sec" data-close>Agora não</button><button class="btn" id="tc-ok">Avisar todos pelo portal</button>', onMount: m => $('#tc-ok', m).onclick = async () => {
        const b = $('#tc-ok', m); b.disabled = true; let n = 0;
        for (const a of l) { try { await sub(S.eid, 'apps').doc(a.id).update({ mensagens: [...(a.mensagens || []), { de: 'rh', t: txt(a), por: S.me.nome, em: agora() }] }); n++; } catch (e) { eng(e); } }
        for (const v of c.vagas) { try { await sub(S.eid, 'vagas').doc(v.id).update({ 'temporada.chamadoEm': agora(), 'temporada.chamados': (v.temporada.chamados || 0) + n }); } catch (e) { eng(e); } }
        log(`Chamou ${n} pessoa(s) do banco de talentos para ${c.nome}`); closeModal(); toast(`${plural(n, 'pessoa avisada', 'pessoas avisadas')} pelo portal.`); depois && depois();
      } });
  }
  function novaTemporada(depois) {
    if (!ed()) return toast('Só o administrador ou o recrutador abre vagas.', true);
    const lojas = (S.d.lojas || []).slice().sort((a, b) => a.nome.localeCompare(b.nome)), ano = new Date().getFullYear(), mes = new Date().getMonth();
    const nomeP = mes >= 9 ? `Fim de ano ${ano}` : `Temporada ${ano}`, ateP = iso(addD(new Date(), 21));
    const linha = (l, i) => `<div class="pr27-lj"><span>${ic('loja', 16)} ${esc(l.nome)}${l.cidade ? ` <span class="hint">${esc(l.cidade)}</span>` : ''}</span><input class="inp" type="number" min="0" max="99" value="0" data-tq="${esc(l.id)}" aria-label="Pessoas para ${esc(l.nome)}"></div>`;
    modal('Contratação de temporada', `<p class="hint" style="margin-top:0">Diga quantas pessoas precisa em cada loja e até quando. O sistema abre uma vaga por loja, chama de uma vez quem combina no banco de talentos e mostra o andamento por loja.</p>
      <div class="grid"><div class="fld"><label for="tp-n">Nome da contratação</label><input class="inp" id="tp-n" value="${esc(nomeP)}"></div><div class="fld"><label for="tp-a">Contratar até</label><input class="inp" type="date" id="tp-a" value="${ateP}"></div>
      <div class="fld"><label for="tp-c">Cargo</label><input class="inp" id="tp-c" list="dl-tpc" placeholder="Ex.: Vendedor(a) de celulares"><datalist id="dl-tpc">${(typeof MODELOS_VAGA !== 'undefined' ? MODELOS_VAGA : []).map(x => `<option value="${esc(x.titulo)}">`).join('')}</datalist></div>
      <div class="fld"><label for="tp-ar">Área (para chamar o banco de talentos)</label><input class="inp" id="tp-ar" list="dl-tpa" placeholder="Ex.: Vendas"><datalist id="dl-tpa">${(typeof AREAS !== 'undefined' ? AREAS : []).map(x => `<option value="${esc(x)}">`).join('')}</datalist></div>
      <div class="fld"><label for="tp-ct">Contrato</label><select class="inp" id="tp-ct">${opts(['Temporário', 'CLT', 'Intermitente', 'Estágio', 'PJ'].map(x => [x, x]), 'Temporário')}</select></div><div class="fld"><label for="tp-s">Salário</label><input class="inp" id="tp-s" placeholder="Ex.: R$ 1.700 + comissão"></div>
      <div class="fld full"><label for="tp-d">Descrição (opcional)</label><textarea class="inp" id="tp-d" style="min-height:70px" placeholder="Se deixar em branco, usamos o texto do modelo do cargo."></textarea></div></div>
      <h3 style="margin:8px 0 8px">Pessoas por loja</h3>${lojas.length ? `<div class="pr27-ljs">${lojas.map(linha).join('')}</div>` : ''}
      <div class="row" style="gap:6px;margin-top:8px"><input class="inp" id="tp-nl" placeholder="${lojas.length ? 'Outra loja (nome)' : 'Nome da loja'}" style="flex:1"><input class="inp" id="tp-nc" placeholder="Cidade / bairro" style="flex:1"><button type="button" class="btn sec sm" id="tp-nb">${ic('mais', 14)} Adicionar loja</button></div><div id="tp-novas" class="pr27-ljs" style="margin-top:6px"></div>
      <label class="row hint" style="gap:8px;margin-top:12px"><input type="checkbox" id="tp-ch" checked> Chamar o banco de talentos logo depois de abrir as vagas</label>`,
      { size: 'lg', foot: '<button class="btn sec" data-close>Cancelar</button><button class="btn" id="tp-ok">Abrir as vagas</button>', onMount: m => {
        const novas = [];
        $('#tp-c', m).onchange = () => { const mv = modeloDe($('#tp-c', m).value); if (mv && !$('#tp-ar', m).value) $('#tp-ar', m).value = mv.area || ''; };
        $('#tp-nb', m).onclick = () => { const n = $('#tp-nl', m).value.trim(); if (n.length < 2) return toast('Escreva o nome da loja.', true); const k = 'n' + novas.length; novas.push({ k, nome: n, cidade: $('#tp-nc', m).value.trim() }); $('#tp-novas', m).insertAdjacentHTML('beforeend', `<div class="pr27-lj"><span>${ic('loja', 16)} ${esc(n)} <span class="hint">nova</span></span><input class="inp" type="number" min="0" max="99" value="1" data-tn="${k}" aria-label="Pessoas para ${esc(n)}"></div>`); $('#tp-nl', m).value = ''; $('#tp-nc', m).value = ''; };
        $('#tp-ok', m).onclick = async () => {
          const nome = $('#tp-n', m).value.trim(), ate = $('#tp-a', m).value, cargo = $('#tp-c', m).value.trim(), area = $('#tp-ar', m).value.trim();
          if (nome.length < 3) return toast('Dê um nome para a contratação.', true); if (cargo.length < 3) return toast('Informe o cargo.', true); if (!ate || ate < hojeIso()) return toast('Escolha até quando precisa contratar.', true);
          const pedidos = [...$$('[data-tq]', m).map(i => ({ l: lojaDe(i.dataset.tq), q: Math.max(0, parseInt(i.value) || 0) })), ...$$('[data-tn]', m).map(i => ({ nova: novas.find(x => x.k === i.dataset.tn), q: Math.max(0, parseInt(i.value) || 0) }))].filter(x => x.q > 0);
          if (!pedidos.length) return toast('Diga quantas pessoas precisa em pelo menos uma loja.', true);
          const b = $('#tp-ok', m); b.disabled = true;
          const mv = modeloDe(cargo) || {}, id = 'tp' + uid(8), aprov = ((S.emp || {}).auto21 || {}).aprovarVagas && !ehAdmin(), criadas = [];
          try {
            for (const p of pedidos) {
              let l = p.l;
              if (p.nova) { const d = { nome: p.nova.nome, cidade: p.nova.cidade, endereco: '', gerente: '', horario: '', telefone: '', criadoEm: agora(), atualizadoEm: agora() }; const r = await sub(S.eid, 'lojas').add(d); l = { id: r.id, ...d }; log(`Cadastrou a loja ${d.nome}`); }
              const doc = { lojaId: l ? l.id : '', loja: l ? l.nome : '', lojaCidade: l ? l.cidade || '' : '', foto: '', titulo: cargo, area: area || mv.area || '', local: (l && l.cidade) || S.emp.cidade || '', modalidade: 'Presencial', contrato: $('#tp-ct', m).value, salario: $('#tp-s', m).value.trim(), qtd: p.q,
                descricao: $('#tp-d', m).value.trim() || mv.descricao || '', requisitos: mv.requisitos || '', beneficios: mv.beneficios || '', prazo: ate, status: aprov ? 'pausada' : 'aberta', empresa: S.emp.nome || '', etapasExtra: [], triagem: null,
                temporada: { id, nome, ate }, atualizadoEm: agora(), criadoEm: agora(), por: S.me.nome, ...(aprov ? { aprovacao: { status: 'pendente', por: S.me.nome, uid: S.user.uid, em: agora(), salario: $('#tp-s', m).value.trim(), qtd: p.q } } : {}) };
              const r = await sub(S.eid, 'vagas').add(doc); criadas.push({ id: r.id, ...doc });
            }
            log(`Abriu a contratação ${nome}: ${criadas.length} vaga(s), ${pedidos.reduce((s, p) => s + p.q, 0)} pessoa(s)`); closeModal();
            toast(aprov ? 'Vagas criadas e enviadas para a aprovação do administrador.' : `${plural(criadas.length, 'vaga aberta', 'vagas abertas')}.`);
            if ($('#tp-ch', m) && $('#tp-ch', m).checked && !aprov) setTimeout(() => chamarBanco({ id, nome, ate, cargo, area: area || mv.area || '', vagas: criadas }, depois), 400); else depois && depois();
          } catch (e) { b.disabled = false; toast(msgErro(e), true); }
        };
      } });
  }
  function telaTemporada(w) {
    const cs = campanhas(), hj = hojeIso();
    w.innerHTML = `<div class="row" style="margin-bottom:14px"><span class="hint" style="flex:1">Fim de ano, Dia das Mães, Black Friday: diga quantas pessoas precisa por loja e até quando. O sistema abre as vagas, chama o banco de talentos e mostra o andamento por loja.</span>${ed() ? `<button class="btn" id="tp-nova">${ic('mais', 15)} Nova contratação de temporada</button>` : ''}</div>
      ${cs.length ? cs.map(c => { const tot = c.vagas.reduce((s, v) => s + (+v.qtd || 1), 0), ok = c.vagas.reduce((s, v) => s + Math.min(contratadosVaga(v), +v.qtd || 1), 0), falta = c.ate ? dias(hj, c.ate) : null, abertas = c.vagas.filter(v => v.status === 'aberta').length, ch = Math.max(0, ...c.vagas.map(v => v.temporada.chamados || 0));
        return `<section class="panel pr27-tc"><div class="pr27-h"><span class="pr27-i">${ic('cal', 20)}</span><div style="flex:1"><b style="font-size:16px">${esc(c.nome)}</b><div class="hint">${esc(c.cargo)}${c.ate ? ` · contratar até ${fd(c.ate)}` : ''}${falta != null ? (falta >= 0 ? ` · faltam ${plural(falta, 'dia')}` : ` · prazo passou há ${plural(-falta, 'dia')}`) : ''}${ch ? ` · ${plural(ch, 'pessoa chamada', 'pessoas chamadas')} do banco` : ''}</div></div><span class="pill ${ok >= tot ? 'ok' : falta != null && falta < 3 ? 'bad' : 'pri'}">${ok} de ${tot} contratados</span></div>
          <div class="pr27-bar" style="margin:10px 0 12px"><i style="width:${tot ? Math.round(ok / tot * 100) : 0}%"></i></div>
          <ul class="list">${c.vagas.slice().sort((a, b) => String(a.loja).localeCompare(String(b.loja))).map(v => { const n = contratadosVaga(v), q = +v.qtd || 1, and = S.d.apps.filter(a => a.vagaId === v.id && !final(a)).length;
            return `<li><div class="t" style="flex:1"><div><b>${esc(v.loja || 'Sem loja definida')}:</b> ${Math.min(n, q)} de ${q} contratado${q === 1 ? '' : 's'}${v.status !== 'aberta' ? ` <span class="pill">${v.status === 'pausada' ? 'Pausada' : 'Fechada'}</span>` : ''}</div><div>${plural(and, 'candidato', 'candidatos')} em andamento</div><div class="pr27-bar sm"><i style="width:${Math.min(100, Math.round(n / q * 100))}%"></i></div></div><button class="btn sec sm" data-tv="${v.id}">Ver candidatos</button></li>`; }).join('')}</ul>
          ${ed() ? `<div class="row end" style="gap:6px;margin-top:10px">${abertas ? `<button class="btn ghost sm" data-tf="${c.id}">${ic('x', 14)} Encerrar as vagas</button><button class="btn sec sm" data-tb="${c.id}">${ic('sino', 14)} Chamar o banco de talentos</button>` : '<span class="hint">Vagas encerradas.</span>'}</div>` : ''}</section>`; }).join('')
      : `<div class="panel empty"><b>Nenhuma contratação de temporada</b>Para o fim de ano, abra uma contratação com o número de pessoas de cada loja e o prazo.${ed() ? '<div style="margin-top:12px"><button class="btn" id="tp-nova2">Nova contratação de temporada</button></div>' : ''}</div>`}`;
    const nv = () => novaTemporada(() => telaTemporada(w)); [$('#tp-nova', w), $('#tp-nova2', w)].forEach(b => b && (b.onclick = nv));
    $$('[data-tv]', w).forEach(b => b.onclick = () => { S.vagaSel = b.dataset.tv; go('cands'); });
    $$('[data-tb]', w).forEach(b => b.onclick = () => chamarBanco(cs.find(c => c.id === b.dataset.tb), () => telaTemporada(w)));
    $$('[data-tf]', w).forEach(b => b.onclick = () => { const c = cs.find(x => x.id === b.dataset.tf); confirmar(`Encerrar as ${plural(c.vagas.filter(v => v.status === 'aberta').length, 'vaga aberta', 'vagas abertas')} de ${esc(c.nome)}? Elas saem do site de vagas.`, async () => { for (const v of c.vagas.filter(x => x.status === 'aberta')) { try { await sub(S.eid, 'vagas').doc(v.id).update({ status: 'fechada', atualizadoEm: agora() }); } catch (e) { eng(e); } } log(`Encerrou as vagas de ${c.nome}`); toast('Vagas encerradas.'); }, 'Encerrar'); });
  }

  /* ================= abas em Vagas, selos na lista, aviso no Painel, relatório ================= */
  const ABAS = { pr27s: ['Sugestões do RH', telaSugestoes], pr27i: ['Internos', telaInternos], pr27t: ['Temporada', telaTemporada] };
  { const _vv = vVagas; vVagas = function (el, aba) { // eslint-disable-line no-global-assign
      const a = aba || S.vgAba || 'vagas';
      if (ABAS[a] && !(typeof ehGerente === 'function' && ehGerente())) {
        const r = _vv.call(this, el, 'vagas'); S.vgAba = a;
        try { abas(el); $$(':scope > .tabs button', el).forEach(b => b.classList.toggle('on', b.dataset.a === a)); const w = $('#vg-b', el); if (w) ABAS[a][1](w); } catch (e) { eng(e); }
        return r;
      }
      const r = _vv.apply(this, arguments); try { abas(el); } catch (e) { eng(e); } return r;
    }; }
  function abas(el) {
    const t = $(':scope > .tabs', el); if (!t || (typeof ehGerente === 'function' && ehGerente())) return;
    Object.entries(ABAS).forEach(([k, [rot]]) => { if ($(`[data-a="${k}"]`, t)) return; const b = document.createElement('button'); b.dataset.a = k; b.textContent = rot; t.appendChild(b); b.onclick = () => vVagas(el, k); });
    if (ligado()) ponte().then(d => { const n = sugestoesAbertas(d).length, ni = meusInternos(d).filter(x => x.status === 'aprovada' && !(est().internos || {})[x.sid]).length;
      const bs = $('[data-a="pr27s"]', t), bi = $('[data-a="pr27i"]', t); if (bs) bs.textContent = `Sugestões do RH${n ? ` (${n})` : ''}`; if (bi) bi.textContent = `Internos${ni ? ` (${ni})` : ''}`; }).catch(eng);
  }
  { const _vl = vVagasLista; vVagasLista = function (el) { // eslint-disable-line no-global-assign
      const r = _vl.apply(this, arguments);
      try {
        $$('[data-vc]', el).forEach(b => { const v = vagaDe(b.dataset.vc), td = b.closest('tr') && b.closest('tr').querySelector('td'); if (!td || !v.id || $('.pr27-sl', td)) return;
          const s = []; if (v.interna) s.push('<span class="pill pri pr27-sl">Interna</span>'); if (v.temporada) s.push(`<span class="pill pr27-sl">${esc(v.temporada.nome)}</span>`); if (v.substitui) s.push('<span class="pill warn pr27-sl">Substituição</span>');
          if (s.length) { const bb = td.querySelector('b'); (bb || td).insertAdjacentHTML('afterend', ' ' + s.join(' ')); } });
        const row = el.querySelector('.row'); if (row && ed() && !$('#pr27-tpb', row)) { const n = $('#vg-n', row); n && n.insertAdjacentHTML('beforebegin', `<button class="btn sec" id="pr27-tpb">${ic('cal', 15)} Temporada</button>`); const tb = $('#pr27-tpb', row); if (tb) tb.onclick = () => { S.vgAba = 'pr27t'; go('vagas'); }; }
      } catch (e) { eng(e); }
      return r;
    }; }
  { const _vp = vPainel; vPainel = function (el) { // eslint-disable-line no-global-assign
      const r = _vp.apply(this, arguments);
      try {
        if (ed() && ligado()) ponte().then(d => {
          if (!d || !el.isConnected || $('#pr27-pn', el)) return; const n = sugestoesAbertas(d).length, ni = meusInternos(d).filter(x => x.status === 'aprovada' && !(est().internos || {})[x.sid]).length; if (!n && !ni) return;
          el.insertAdjacentHTML('afterbegin', `<div class="panel pr27-pn" id="pr27-pn"><span class="pr27-i">${ic('troca', 20)}</span><div style="flex:1">${n ? `<b>${plural(n, 'vaga de substituição sugerida', 'vagas de substituição sugeridas')} pelo NEXUM RH.</b> ` : ''}${ni ? `<b>${plural(ni, 'candidatura interna nova', 'candidaturas internas novas')}</b> aprovada${ni === 1 ? '' : 's'} pelo gestor.` : ''}</div>${n ? '<button class="btn sm" data-pg="pr27s">Ver sugestões</button>' : ''}${ni ? '<button class="btn sec sm" data-pg="pr27i">Ver internos</button>' : ''}</div>`);
          $$('#pr27-pn [data-pg]', el).forEach(b => b.onclick = () => { S.vgAba = b.dataset.pg; go('vagas'); });
        }).catch(eng);
      } catch (e) { eng(e); }
      return r;
    }; }
  { const _vr = vRelat; vRelat = function (el) { // eslint-disable-line no-global-assign
      const r = _vr.apply(this, arguments); try { relatCanais(el); } catch (e) { eng(e); } return r;
    }; }

  /* sincroniza as vagas internas com o NEXUM RH sempre que as vagas mudam */
  let ultVagas = '';
  setInterval(() => { try { if (!S.eid || !S.d || !Array.isArray(S.d.vagas)) return; const k = S.eid + '|' + (S.rh && S.rh.tid) + '|' + S.d.vagas.map(v => v.id + ':' + (v.atualizadoEm || '') + ':' + (v.interna ? 1 : 0) + ':' + v.status + ':' + ((v.rhInt || {}).h || '')).join(','); if (k !== ultVagas) { ultVagas = k; agendarSinc(); } } catch (e) { eng(e); } }, 3000);

  document.head.insertAdjacentHTML('beforeend', `<style>
.pr27-g{display:grid;grid-template-columns:repeat(auto-fill,minmax(320px,1fr));gap:12px}.pr27-c{margin:0}.pr27-h{display:flex;gap:12px;align-items:center}
.pr27-i{width:38px;height:38px;border-radius:10px;background:var(--pri-s);color:var(--pri);display:inline-flex;align-items:center;justify-content:center;flex:none}
.pr27-pn{display:flex;gap:12px;align-items:center;flex-wrap:wrap;border-color:var(--pri);margin-bottom:14px}
.pr27-ljs{display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:8px}.pr27-lj{display:flex;align-items:center;gap:8px;justify-content:space-between;border:1px solid var(--line);border-radius:10px;padding:6px 6px 6px 12px}
.pr27-lj span{display:inline-flex;align-items:center;gap:6px}.pr27-lj .inp{width:76px;text-align:center}
.pr27-bar{height:8px;border-radius:6px;background:var(--line2,#EDF0F6);overflow:hidden}.pr27-bar.sm{height:5px;margin-top:6px;max-width:260px}.pr27-bar i{display:block;height:100%;background:var(--ok);border-radius:6px}
.pr27-tc .list li{align-items:center}
</style>`);
  window.rsPonteRH = { ponte, sincInternas, permanencia, campanhas, talentosTemp, sugestoesAbertas, docRH, idRH };
})();
