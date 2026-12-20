/* =====================================================================
   Admissão digital: lado do recrutador (20/12/2026)
   - Na ficha do aprovado: a ficha de admissão, cada documento com a foto,
     "Conferido" ou "Pedir de novo" com o motivo (o candidato vê no portal).
   - Painel: as admissões em andamento e o que falta em cada uma.
   - Envio ao NEXUM RH: a ficha e agora também os documentos, cada um com
     o nome. Quando o candidato termina tudo, vai sozinho (se a integração
     automática estiver ligada).
   Documentos são dados pessoais: só a empresa contratante vê.
   Para voltar: tirar a linha deste arquivo no index.html.
   ===================================================================== */
(function () {
  if (typeof painelProposta !== 'function' || typeof enviarRH !== 'function') return;
  const IC = (d, t = 16) => `<svg viewBox="0 0 24 24" width="${t}" height="${t}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const I = { ok: IC('<path d="M5 12l4 4 10-10"/>'), x: IC('<path d="M6 6l12 12M18 6L6 18"/>'), rel: IC('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'), doc: IC('<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/>'), env: IC('<path d="M4 12h12"/><path d="M12 6l6 6-6 6"/><path d="M20 4v16"/>') };
  const opcional = t => /filhos|reservista|se tiver|opcional/i.test(t);
  const lista = a => ((a.proposta && a.proposta.docs) || (typeof DOCS_ADM !== 'undefined' ? DOCS_ADM : [])).slice(0, 20);
  /* situação de cada documento: falta, recebido, conferido ou pedido de novo */
  function sitDoc(a, k, d) {
    const conf = (a.docsConf || {})[k], rec = (a.docsRecusa || {})[k], env = d ? d.em : ((a.preAdmissao || {}).docs || {})[k] || null, tem = !!d || (a.docsRecebidos || []).includes(k);
    if (!tem) return ((a.preAdmissao || {}).naoSeAplica || {})[k] ? 'na' : 'falta';
    if (rec && (!env || env <= rec.em)) return 'refazer';
    if (conf && (!env || env <= conf.em)) return 'ok';
    return 'recebido';
  }
  function resumoAdm(a) {
    const l = lista(a), r = a.propostaResp || {}, f = a.preAdmissao || {};
    const s = l.map((_, k) => sitDoc(a, k, null)), rec = s.filter(x => x !== 'falta').length, conf = s.filter(x => x === 'ok' || x === 'na').length, refazer = s.filter(x => x === 'refazer').length;
    const etapa = !a.proposta ? 'sem-proposta' : r.status === 'recusada' ? 'recusada' : r.status !== 'aceita' ? 'aceite' : !f.em ? 'ficha' : s.some((x, k) => x === 'falta' && !opcional(l[k])) || refazer ? 'docs' : !(a.enviadoRH && a.enviadoRH.docsEm) ? 'pronta' : 'enviada';
    return { l, s, rec, conf, refazer, etapa, total: l.length };
  }
  const ROT = { 'sem-proposta': 'Falta mandar a carta-proposta', recusada: 'Proposta recusada', aceite: 'Esperando o aceite da proposta', ficha: 'Esperando a ficha de admissão', docs: 'Esperando documentos', pronta: 'Pronta para o NEXUM RH', enviada: 'Enviada ao NEXUM RH' };

  async function blocoAdmissao(m, a) {
    const body = $('#cd-body', m); if (!body || $('#adm-dig', m) || !a.propostaResp || a.propostaResp.status !== 'aceita') return;
    let dl = []; try { dl = docs(await sub(S.eid, 'docsAdm').where('appId', '==', a.id).get()); } catch (e) { self.__eng && __eng(e); }
    const porK = Object.fromEntries(dl.map(d => [d.item, d])), R = resumoAdm(a), f = a.preAdmissao || {}, ed = ehEditor();
    /* tira os botões de download antigos: agora cada documento aparece abaixo, com a foto */
    const p0 = body.firstElementChild; if (p0) { p0.querySelectorAll('a[download]').forEach(x => { const r = x.closest('.row'); if (r) r.remove(); }); p0.querySelectorAll('p.hint').forEach(p => { if (/documentos recebidos|Nenhum documento enviado/.test(p.textContent)) p.remove(); }); }
    const ficha = f.em ? `<span class="pill ok">Ficha recebida em ${fd(String(f.em).slice(0, 10))}</span>` : '<span class="pill warn">Ficha ainda não preenchida</span>';
    const linhas = R.l.map((t, k) => { const d = porK[k], s = sitDoc(a, k, d), rc = (a.docsRecusa || {})[k];
      const mini = d && /^data:image\//.test(d.data || '') ? `<img class="ad-mini" src="${d.data}" alt="Foto: ${esc(t)}" data-adv="${k}">` : d ? `<span class="ad-mini ad-pdf" data-adv="${k}">${I.doc}<b>PDF</b></span>` : `<span class="ad-mini ad-vazio">${I.rel}</span>`;
      const pill = s === 'na' ? '<span class="pill">Não se aplica (informado pelo candidato)</span>' : s === 'ok' ? '<span class="pill ok">Conferido</span>' : s === 'refazer' ? '<span class="pill bad">Pedido de novo</span>' : s === 'recebido' ? '<span class="pill pri">Para conferir</span>' : '<span class="pill">Não enviado</span>';
      return `<li class="ad-li">${mini}<div class="t" style="flex:1;min-width:0"><div><b>${esc(t)}</b> ${pill}</div><div class="hint">${d ? `Enviado em ${fdt(d.em)}` : s === 'na' ? 'O candidato informou que não tem' : opcional(t) ? 'Só se o candidato tiver' : 'O candidato ainda não mandou'}${s === 'refazer' && rc ? ` · motivo: ${esc(rc.motivo)}` : ''}</div></div>
        ${ed && d ? `<div class="row" style="gap:6px;flex-wrap:nowrap">${s !== 'ok' ? `<button class="btn sec sm" data-adok="${k}">Conferido</button>` : ''}${s !== 'refazer' ? `<button class="btn ghost sm" data-adno="${k}">Pedir de novo</button>` : ''}<a class="btn ghost sm" href="${d.data}" download="${esc(d.nome || 'documento')}" aria-label="Baixar ${esc(t)}">Baixar</a></div>` : ''}</li>`; }).join('');
    const env = a.enviadoRH, temRH = S.rh && S.rh.tid && S.rh.token;
    const rh = env && env.docsEm ? `<p class="hint" style="margin:0">Enviada ao NEXUM RH em ${fdt(env.docsEm)} com a ficha e ${env.docs || 0} documento${env.docs === 1 ? '' : 's'}.</p>` : env ? `<p class="hint" style="margin:0">Dados da proposta já enviados ao NEXUM RH em ${fdt(env.em)}. Os documentos vão quando você enviar de novo.</p>` : '';
    const sec = document.createElement('section'); sec.id = 'adm-dig'; sec.className = 'panel ad-box';
    sec.innerHTML = `<div class="row" style="gap:10px;flex-wrap:wrap"><b style="flex:1;font-size:15px">Admissão digital</b><span class="pill ${R.etapa === 'enviada' || R.etapa === 'pronta' ? 'ok' : 'warn'}">${ROT[R.etapa]}</span></div>
      <div class="ad-prog"><div><b>${f.em ? 1 : 0}/1</b><span>ficha</span></div><div><b>${R.rec}/${R.total}</b><span>documentos</span></div><div><b>${R.conf}/${R.total}</b><span>conferidos</span></div></div>
      <div class="row" style="gap:8px;margin:2px 0 8px">${ficha}${R.refazer ? `<span class="pill bad">${R.refazer} para refazer</span>` : ''}</div>
      <ul class="ad-l">${linhas}</ul>
      <div class="row" style="gap:8px;flex-wrap:wrap;margin-top:10px">${rh}<span class="sp" style="flex:1"></span>${ed ? `<button class="btn ${R.etapa === 'pronta' ? '' : 'sec'} sm" id="ad-rh">${I.env} ${env && env.docsEm ? 'Enviar de novo ao NEXUM RH' : 'Enviar ao NEXUM RH'}</button>` : ''}</div>
      ${ed && !temRH ? '<p class="hint" style="margin:6px 0 0">O NEXUM RH ainda não está conectado (Configurações > NEXUM RH). Sem a conexão, o botão baixa um arquivo com os dados.</p>' : ''}
      <p class="hint" style="margin:8px 0 0">Os documentos são dados pessoais do candidato: só a equipe desta empresa vê, e eles vão para o NEXUM RH da empresa contratante.</p>`;
    const p1 = body.firstElementChild; if (p1 && p1.nextSibling) body.insertBefore(sec, p1.nextSibling); else body.appendChild(sec);
    $$('[data-adv]', sec).forEach(x => x.onclick = () => { const d = porK[+x.dataset.adv]; if (!d) return; modal(R.l[+x.dataset.adv] || 'Documento', /^data:image\//.test(d.data) ? `<img src="${d.data}" alt="${esc(R.l[+x.dataset.adv] || 'Documento')}" style="width:100%;border-radius:10px">` : `<iframe src="${d.data}" title="Documento" style="width:100%;height:70vh;border:0"></iframe>`, { size: 'lg' }); });
    $$('[data-adok]', sec).forEach(b => b.onclick = async () => { const k = +b.dataset.adok; b.disabled = true;
      try { await sub(S.eid, 'apps').doc(a.id).update({ [`docsConf.${k}`]: { em: agora(), por: S.me.nome }, historico: [...(a.historico || []), { t: `Documento conferido: ${R.l[k]}`, em: agora(), por: S.me.nome }] }); a.docsConf = { ...(a.docsConf || {}), [k]: { em: agora(), por: S.me.nome } }; log(`Conferiu o documento ${R.l[k]} de ${a.perfil.nome}`); redesenhar(m, a); } catch (e) { b.disabled = false; toast(msgErro(e), true); } });
    $$('[data-adno]', sec).forEach(b => b.onclick = () => pedirDeNovo(m, a, +b.dataset.adno, R.l[+b.dataset.adno]));
    const brh = $('#ad-rh', sec); if (brh) brh.onclick = async () => { brh.disabled = true; brh.textContent = 'Enviando…'; const ok = await enviarRH(a, true); const n = S.d.apps.find(x => x.id === a.id) || a; redesenhar(m, n); if (!ok) brh.disabled = false; };
  }
  function redesenhar(m, a) { const s = $('#adm-dig', m); if (s) s.remove(); const n = S.d.apps.find(x => x.id === a.id); blocoAdmissao(m, n ? { ...n, docsConf: { ...(n.docsConf || {}), ...(a.docsConf || {}) }, docsRecusa: { ...(n.docsRecusa || {}), ...(a.docsRecusa || {}) } } : a); }
  function pedirDeNovo(m, a, k, titulo) {
    const motivos = ['A foto está escura ou tremida', 'A foto cortou parte do documento', 'Falta o verso', 'O documento está vencido', 'Não é o documento pedido'];
    modal(`Pedir de novo: ${titulo}`, `<p class="hint" style="margin-top:0">O candidato vê o motivo no portal e manda uma nova foto.</p><div class="fld"><label for="ad-m">Motivo</label><select class="inp" id="ad-m">${motivos.map(x => `<option>${x}</option>`).join('')}<option value="">Outro (escrever)</option></select></div><div class="fld"><label for="ad-o">Observação (opcional)</label><input class="inp" id="ad-o" maxlength="160"></div>`,
      { size: 'sm', foot: '<button class="btn sec" data-close>Cancelar</button><button class="btn" id="ad-ok">Pedir de novo</button>', onMount: mm => $('#ad-ok', mm).onclick = async ev => {
        const motivo = [$('#ad-m', mm).value, $('#ad-o', mm).value.trim()].filter(Boolean).join('. ').slice(0, 200); if (!motivo) return toast('Escreva o motivo.', true); ev.currentTarget.disabled = true;
        const r = { motivo, em: agora(), por: S.me.nome };
        try { await sub(S.eid, 'apps').doc(a.id).update({ [`docsRecusa.${k}`]: r, mensagens: [...(a.mensagens || []), { de: 'rh', t: `Precisamos de uma nova foto de: ${titulo}. Motivo: ${motivo}. Envie pelo portal, em Admissão digital.`, por: S.me.nome, em: agora() }], historico: [...(a.historico || []), { t: `Pediu de novo: ${titulo}`, em: agora(), por: S.me.nome }] });
          a.docsRecusa = { ...(a.docsRecusa || {}), [k]: r }; log(`Pediu de novo o documento ${titulo} de ${a.perfil.nome}`); closeModal(); toast('Pedido enviado ao candidato.'); setTimeout(() => abrirCand(a.id), 120); } catch (e) { ev.currentTarget.disabled = false; toast(msgErro(e), true); } } });
  }
  const _pp = painelProposta; painelProposta = async function (m, a) { const r = await _pp.apply(this, arguments); try { await blocoAdmissao(m, a); } catch (e) { console.warn(e); } return r; };

  /* ---------- documentos para o NEXUM RH ---------- */
  async function enviarDocsRH(a, manual) {
    const c = S.rh || {}; if (!c.tid || !c.token || !(await supConectar())) return false;
    let dl = []; try { dl = docs(await sub(S.eid, 'docsAdm').where('appId', '==', a.id).get()); } catch (e) { return false; }
    const id = (S.eid + '_' + a.id).replace(/[^A-Za-z0-9_-]/g, '').slice(0, 140), l = lista(a); let n = 0;
    try {
      for (const d of dl) { if (sitDoc(a, d.item, d) === 'refazer') continue; const k = +d.item;
        await SUP.db.doc(`tenants/${c.tid}/admRecDocs/${id}_${k}`).set({ id: `${id}_${k}`, admRecId: id, token: c.token, item: k, titulo: String(l[k] || 'Documento').slice(0, 120), nome: String(d.nome || 'documento').slice(0, 120), tipo: String(d.tipo || '').slice(0, 60), data: d.data, em: d.em || agora() }); n++; }
      await sub(S.eid, 'apps').doc(a.id).update({ 'enviadoRH.docs': n, 'enviadoRH.docsEm': agora() });
      if (manual) toast(n ? `Pronto! A ficha e ${n} documento${n > 1 ? 's' : ''} chegaram ao NEXUM RH, em Admissão.` : 'Pronto! A ficha chegou ao NEXUM RH. Ainda não há documentos.'); return true;
    } catch (e) { console.warn('[RS→RH docs]', e); if (manual) toast(e && e.code === 'permission-denied' ? 'A ficha foi, mas os documentos não: o NEXUM RH ainda não tem a regra nova para receber documentos.' : 'A ficha foi, mas os documentos não: ' + msgErro(e), true); return false; }
  }
  const _env = enviarRH; enviarRH = async function (a, manual) {
    const ok = await _env.call(this, a, manual), atual = S.d.apps.find(x => x.id === a.id) || a;
    if (!ok && !atual.enviadoRH) return false;
    if (!ok && manual) toast('O NEXUM RH já abriu esta admissão: mandando só os documentos.');
    const ok2 = await enviarDocsRH(atual, manual); return ok || ok2;
  };
  /* quando o candidato termina tudo, a admissão vai sozinha (se a integração automática estiver ligada) */
  const feitos = new Set();
  const _auto = autoRH; autoRH = function () {
    _auto.apply(this, arguments);
    try { if (!ehEditor() || !S.rh || !S.rh.auto || !S.rh.tid || !S.rh.token) return;
      S.d.apps.forEach(a => { if (etapaV(a) !== 'aprovado' || feitos.has(a.id) || !a.enviadoRH) return; const R = resumoAdm(a), f = a.preAdmissao || {};
        if (f.concluidaEm && R.etapa === 'pronta' && (!a.enviadoRH.docsEm || a.enviadoRH.docsEm < f.concluidaEm)) { feitos.add(a.id); enviarRH(a, false).then(ok => { if (ok) log(`Enviou automaticamente a admissão digital de ${a.perfil.nome} ao NEXUM RH`); }); } });
    } catch (e) { console.warn(e); }
  };

  /* ---------- Painel: admissões digitais em andamento ---------- */
  function painelAdms(el) {
    if (!ehEditor() || $('#ad-pn', el)) return; const l = S.d.apps.filter(a => etapaV(a) === 'aprovado' && a.proposta && !a.anonimizado).map(a => ({ a, R: resumoAdm(a) })).filter(x => x.R.etapa !== 'enviada' || (x.a.enviadoRH && x.a.enviadoRH.docsEm > new Date(Date.now() - 7 * 864e5).toISOString()));
    if (!l.length) return; const ord = ['pronta', 'docs', 'ficha', 'aceite', 'recusada', 'enviada', 'sem-proposta']; l.sort((x, y) => ord.indexOf(x.R.etapa) - ord.indexOf(y.R.etapa));
    const sec = document.createElement('section'); sec.className = 'panel'; sec.id = 'ad-pn';
    sec.innerHTML = `<div class="panel-head" style="margin-bottom:8px"><h2 style="flex:1;margin:0">Admissões digitais</h2><span class="pill">${l.length}</span></div><ul class="list">${l.map(({ a, R }) => `<li><div class="t" style="flex:1"><div><b>${esc(a.perfil.nome)}</b> · ${esc(a.proposta.cargo || '')}</div><div>${ROT[R.etapa]}${a.propostaResp && a.propostaResp.status === 'aceita' ? ` · ficha ${(a.preAdmissao || {}).em ? 'ok' : 'pendente'} · ${R.rec} de ${R.total} documentos${R.conf ? ` (${R.conf} conferidos)` : ''}${R.refazer ? ` · ${R.refazer} para refazer` : ''}` : ''}${a.proposta.inicio ? ` · início ${fd(a.proposta.inicio)}` : ''}</div></div><button class="btn ${R.etapa === 'pronta' || R.s.includes('recebido') ? '' : 'sec'} sm" data-adp="${a.id}">${R.etapa === 'pronta' ? 'Enviar ao RH' : R.s.includes('recebido') ? 'Conferir' : 'Abrir'}</button></li>`).join('')}</ul>`;
    const k = el.querySelector('.kpis'); if (k) k.insertAdjacentElement('afterend', sec); else el.prepend(sec);
    $$('[data-adp]', sec).forEach(b => b.onclick = () => abrirCand(b.dataset.adp));
  }
  if (typeof vPainel === 'function') { const _vp = vPainel; vPainel = function (el) { const r = _vp.apply(this, arguments); try { painelAdms(el); } catch (e) { console.warn(e); } return r; }; }

  const st = document.createElement('style');
  st.textContent = `.ad-box{border-left:4px solid var(--ok,#16A34A);padding:14px 16px}.ad-prog{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin:10px 0}.ad-prog div{background:var(--line2,#F1F5F9);border-radius:10px;padding:8px 10px;text-align:center}.ad-prog b{display:block;font-size:18px}.ad-prog span{font-size:12px;color:var(--mut,#64748B)}
  .ad-l{list-style:none;margin:0;padding:0}.ad-li{display:flex;gap:10px;align-items:center;padding:8px 0;border-top:1px solid var(--line2,#EEF2F7)}.ad-mini{width:52px;height:52px;border-radius:8px;object-fit:cover;flex:none;cursor:pointer;border:1px solid var(--line,#E2E8F0);display:inline-grid;place-items:center;background:#F8FAFC;color:var(--mut,#64748B)}
  .ad-pdf{font-size:10px;line-height:1}.ad-pdf b{display:block}.ad-vazio{cursor:default;border-style:dashed}@media(max-width:640px){.ad-li{flex-wrap:wrap}.ad-li .row{width:100%;padding-left:62px}}`;
  document.head.appendChild(st);
})();
