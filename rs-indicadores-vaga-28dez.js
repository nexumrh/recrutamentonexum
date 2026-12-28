/* =====================================================================
   NEXUM Recrutamento · Indicadores da vaga (28/12/2026, pedido da Wevellen, item 4)
   Em Relatórios, no topo: "Indicadores da vaga", por vaga e no geral.
   - Dias da abertura da vaga até a contratação (1ª contratação e vaga completa,
     quando a vaga tem mais de uma pessoa) e há quanto tempo as abertas esperam.
   - Onde as pessoas saem: em qual etapa foram reprovadas ou desistiram, e quanto
     isso pesa sobre quem chegou naquela etapa.
   - De onde veio quem foi contratado, por canal: Trabalhe conosco, indicação,
     mutirão pelo QR code, banco de talentos, vaga interna, cartaz na loja,
     NEXUM Vagas e anúncios e redes sociais.
   Daqui para frente o sistema grava:
   - saidaEtapa na candidatura (a etapa em que a pessoa estava quando foi reprovada
     ou desistiu). As saídas antigas têm a etapa estimada pelo histórico.
   - origem "Trabalhe conosco" quando o candidato se inscreve pela página da
     empresa e não diz como soube da vaga (rs_candidato.html). Antes ficava vazio:
     as antigas aparecem como "Sem origem".
   - vagaId no andamento do candidato interno (rs-ponte-rh-27dez.js).
   Não precisa colar regra nem servidor: a equipe já pode gravar esses campos.
   Para voltar como era: apague a linha <script src="rs-indicadores-vaga-28dez.js"> do index.html.
   ===================================================================== */
(function () {
  'use strict';
  if (window.__rsIndVaga28 || typeof S === 'undefined' || typeof painelGraficos !== 'function') return;
  window.__rsIndVaga28 = true;
  const eng = e => { try { self.__eng && self.__eng(e); } catch (x) { /* nada */ } };
  const SV = (d, w = 18) => `<svg viewBox="0 0 24 24" width="${w}" height="${w}" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const IC = {
    graf: '<path d="M3 3v18h18"/><path d="M7 15l4-4 3 3 5-6"/>', rel: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    porta: '<path d="M14 3h5a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-5M10 17l5-5-5-5M15 12H3"/>', alvo: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
    pin: '<path d="M12 21s7-6.2 7-12a7 7 0 0 0-14 0c0 5.8 7 12 7 12z"/><circle cx="12" cy="9" r="2.5"/>', baixar: '<path d="M12 4v11M7 10l5 5 5-5M5 20h14"/>',
    vaga: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2"/>', x: '<path d="M18 6 6 18M6 6l12 12"/>'
  };
  const ic = (k, w) => SV(IC[k] || '', w);
  const D = s => String(s || '').slice(0, 10);
  const dias = (a, b) => { const x = pd(D(a)), y = pd(D(b)); return x && y ? Math.round((y - x) / 864e5) : null; };
  const plural = (n, s, p) => `${n} ${n === 1 ? s : (p || s + 's')}`;
  const pct = (a, b) => b ? Math.round(a / b * 100) : 0;
  const media = l => l.length ? Math.round(l.reduce((s, x) => s + x, 0) / l.length) : null;
  const FIM = ['aprovado', 'reprovado', 'desistiu'];

  /* ---------------- gravar daqui para frente: etapa de saída ---------------- */
  // Quando a equipe muda uma candidatura para reprovado ou desistiu, guarda em saidaEtapa a etapa em que ela estava.
  function comSaida(path, data) {
    try {
      if (!data || typeof data !== 'object' || Array.isArray(data) || !('etapa' in data)) return data;
      const m = String(path || '').match(/^empresas\/([^/]+)\/apps\/([^/]+)$/); if (!m || !S.d || !Array.isArray(S.d.apps)) return data;
      const a = S.d.apps.find(x => x.id === m[2]); if (!a) return data;
      const novo = data.etapa;
      if (novo === 'reprovado' || novo === 'desistiu') {
        if ('saidaEtapa' in data) return data;
        const atual = a.etapa === 'desistiu' || a.etapa === 'reprovado' ? '' : (a.etapa || '');
        if (!atual) return data;
        return { ...data, saidaEtapa: atual, saidaEm: new Date().toISOString() };
      }
      if (novo && a.saidaEtapa && !('saidaEtapa' in data)) return { ...data, saidaEtapa: null, saidaEm: null }; // processo reaberto
    } catch (e) { eng(e); }
    return data;
  }
  (function patch() {
    try {
      const fs = window.firebase && firebase.firestore; if (!fs) return;
      const DR = fs.DocumentReference && fs.DocumentReference.prototype, WB = fs.WriteBatch && fs.WriteBatch.prototype, TX = fs.Transaction && fs.Transaction.prototype;
      if (DR && DR.update && !DR.update.__ind28) { const o = DR.update; DR.update = function (d, ...r) { return o.call(this, r.length ? d : comSaida(this.path, d), ...r); }; DR.update.__ind28 = true; }
      [WB, TX].forEach(P => { if (P && P.update && !P.update.__ind28) { const o = P.update; P.update = function (ref, d, ...r) { return o.call(this, ref, r.length ? d : comSaida(ref && ref.path, d), ...r); }; P.update.__ind28 = true; } });
    } catch (e) { eng(e); }
  })();

  /* ---------------- etapa em que a pessoa saiu ---------------- */
  const ORD = ['inscrito', 'triagem', 'teste', 'entrevista', '_extra', 'aprovado'];
  const ROT = { inscrito: 'Inscrição', triagem: 'Triagem', teste: 'Teste', entrevista: 'Entrevista', _extra: 'Outras etapas da vaga', aprovado: 'Depois de aprovado' };
  const chave = k => ORD.includes(k) ? k : (k && !FIM.includes(k) ? '_extra' : 'inscrito');
  const idx = k => ORD.indexOf(chave(k));
  function rotuloK(t) { const n = String(t || '').trim().toLowerCase(); const e = Object.entries(ETAPA).find(([, v]) => String(v).toLowerCase() === n); return e ? e[0] : ''; }
  function saida(a) {
    const ev = etapaV(a); if (ev !== 'reprovado' && ev !== 'desistiu') return null;
    const tipo = ev;
    if (a.saidaEtapa) return { k: chave(a.saidaEtapa), tipo, exata: true };
    if (ev === 'desistiu' && a.etapa && !FIM.includes(a.etapa)) return { k: chave(a.etapa), tipo, exata: true }; // desistiu pelo portal
    const h = (a.historico || []).map(x => String((x && x.t) || '')), hj = h.join(' | ');
    let k = 'inscrito';
    const sobe = n => { if (idx(n) > idx(k)) k = chave(n); };
    if (/Movido para Triagem/i.test(hj) || a.autoElimEm) sobe('triagem');
    if ((a.testes || []).length || /Teste enviado|Movido para Teste/i.test(hj)) sobe('teste');
    if (a.convite || a.agendamento || (S.d.ent || []).some(e => e.appId === a.id) || /Entrevista|Movido para Entrevista/i.test(hj)) sobe('entrevista');
    h.forEach(t => { const m = t.match(/^Movido para (.+)$/); if (m) { const x = rotuloK(m[1]); if (x && !FIM.includes(x)) sobe(x); } });
    if ((a.decisao && a.decisao.resultado === 'aprovado') || a.proposta || a.propostaResp || a.saidaExperiencia || h.some(t => /^Aprovado\b/.test(t))) k = 'aprovado';
    return { k, tipo, exata: false };
  }
  // até onde a pessoa chegou (para a porcentagem de quem sai em cada etapa)
  function chegou(a) { const ev = etapaV(a); if (ev === 'aprovado') return ORD.length; const s = saida(a); return s ? idx(s.k) : idx(a.etapa); }

  /* ---------------- canal de origem ---------------- */
  const REDES = ['instagram', 'facebook', 'whatsapp', 'linkedin', 'indeed', 'infojobs', 'telegram', 'e-mail', 'email', 'tiktok', 'google'];
  const CANAIS = ['Trabalhe conosco', 'Indicação', 'Mutirão (QR code)', 'Banco de talentos', 'Vaga interna', 'Cartaz na loja (QR code)', 'NEXUM Vagas', 'Anúncios e redes sociais', 'Outro', 'Sem origem'];
  function canal(a) {
    if (a.__interno) return { c: 'Vaga interna', d: '' };
    const o = String(a.origem || '').trim(), l = o.toLowerCase();
    if (a.indicacao || /indica/.test(l)) return { c: 'Indicação', d: o };
    if (/mutir/.test(l)) return { c: 'Mutirão (QR code)', d: '' };
    if (/banco de talentos/.test(l)) return { c: 'Banco de talentos', d: '' };
    if (/vaga interna/.test(l)) return { c: 'Vaga interna', d: '' };
    if (l === 'na loja') return { c: 'Cartaz na loja (QR code)', d: '' };
    if (/nexum vagas/.test(l)) return { c: 'NEXUM Vagas', d: '' };
    if (/site da empresa|trabalhe conosco|candidatura r.pida/.test(l)) return { c: 'Trabalhe conosco', d: '' };
    if (REDES.some(r => l === r || l.startsWith(r))) return { c: 'Anúncios e redes sociais', d: o };
    if (!o) return { c: 'Sem origem', d: '' };
    return { c: 'Outro', d: l === 'outro' ? '' : o };
  }

  /* ---------------- candidatos internos (NEXUM RH) ---------------- */
  const INT = { mapa: {}, em: 0, lendo: false };
  function lerInternos() {
    try {
      const pr = window.rsPonteRH; if (!pr || !S.rh || !S.rh.tid || INT.lendo || Date.now() - INT.em < 120e3) return;
      INT.lendo = true;
      pr.ponte().then(d => {
        const porId = {}; S.d.vagas.forEach(v => { try { porId[pr.idRH(v)] = v.id; } catch (e) { /* nada */ } });
        ((d && d.internos) || []).forEach(x => { if (x && x.sid && porId[x.vaga]) INT.mapa[x.sid] = { vagaId: porId[x.vaga], nome: x.nome || '', em: x.em || '' }; });
      }).catch(eng).finally(() => { INT.lendo = false; INT.em = Date.now(); const el = document.getElementById('iv28'); if (el && el.isConnected) desenhar(el); });
    } catch (e) { eng(e); INT.lendo = false; }
  }
  function internosContratados() {
    const est = ((S.d.priv || []).find(p => p.id === '_ponteRH') || {}).internos || {}, l = [];
    Object.entries(est).forEach(([sid, x]) => { if (!x || x.status !== 'aprovado') return; const m = INT.mapa[sid] || {}, vid = x.vagaId || m.vagaId || ''; l.push({ id: 'int_' + sid, __interno: true, vagaId: vid, etapa: 'aprovado', criadoEm: m.em || x.em || '', decisao: { resultado: 'aprovado', em: x.em || '' }, perfil: { nome: m.nome || 'Candidato interno' } }); });
    return l;
  }

  /* ---------------- cálculo ---------------- */
  const F = { vaga: '', per: '365' };
  const dataContr = a => D((a.decisao && a.decisao.em) || a.atualizadoEm || a.criadoEm);
  function calcular() {
    const hoje = iso(), corte = F.per === 'tudo' ? '' : iso(addD(new Date(), -(+F.per || 365)));
    const todas = S.d.vagas.filter(v => !corte || D(v.criadoEm) >= corte || (v.status === 'aberta'));
    const vagas = F.vaga ? S.d.vagas.filter(v => v.id === F.vaga) : todas, ids = new Set(vagas.map(v => v.id));
    const ints = internosContratados(), orfaos = !F.vaga && F.per === 'tudo';
    const apps = [...S.d.apps, ...ints].filter(a => ids.has(a.vagaId) || (orfaos && !S.d.vagas.some(v => v.id === a.vagaId)));
    const contr = apps.filter(a => etapaV(a) === 'aprovado');
    const linhas = vagas.map(v => {
      const l = apps.filter(a => a.vagaId === v.id), c = l.filter(a => etapaV(a) === 'aprovado').sort((x, y) => dataContr(x) < dataContr(y) ? -1 : 1);
      const ab = D(v.criadoEm), qtd = Math.max(1, +v.qtd || 1), d1 = ab && c[0] ? Math.max(0, dias(ab, dataContr(c[0]))) : null;
      const dFull = ab && qtd > 1 && c.length >= qtd ? Math.max(0, dias(ab, dataContr(c[qtd - 1]))) : null;
      const sa = l.map(saida).filter(Boolean), porK = {}; sa.forEach(s => { porK[s.k] = (porK[s.k] || 0) + 1; });
      const ks = Object.entries(porK).sort((x, y) => y[1] - x[1]), topo = ks.filter(x => x[1] === (ks[0] || [])[1]);
      const maior = !ks.length ? '' : topo.length === 1 ? `${ROT[topo[0][0]]} (${topo[0][1]})` : `${topo.sort((x, y) => ORD.indexOf(x[0]) - ORD.indexOf(y[0])).map(x => ROT[x[0]]).join(', ')} (${topo[0][1]} cada)`;
      const can = {}; c.forEach(a => { const k = canal(a).c; can[k] = (can[k] || 0) + 1; });
      return { v, ab, qtd, l, c, d1, dFull, aberta: v.status === 'aberta', esperando: v.status === 'aberta' && ab ? Math.max(0, dias(ab, hoje)) : null, sa, maior, can };
    }).sort((x, y) => (y.ab || '') < (x.ab || '') ? -1 : 1);
    // onde saem
    const sa = apps.map(a => ({ a, s: saida(a) })).filter(x => x.s), est = sa.filter(x => !x.s.exata).length;
    const etapas = ORD.map(k => {
      const sai = sa.filter(x => x.s.k === k), rep = sai.filter(x => x.s.tipo === 'reprovado').length, des = sai.length - rep;
      const che = apps.filter(a => chegou(a) >= ORD.indexOf(k)).length;
      return { k, t: ROT[k], rep, des, n: sai.length, che };
    }).filter(e => e.n || ['inscrito', 'triagem', 'entrevista', 'aprovado'].includes(e.k));
    // canais
    const C = {}; apps.forEach(a => { const x = canal(a), o = C[x.c] || (C[x.c] = { c: x.c, ins: 0, con: 0, d: {}, dias: [] }); o.ins++; if (x.d) o.d[x.d] = (o.d[x.d] || 0) + 1;
      if (etapaV(a) === 'aprovado') { o.con++; const ab = D(vagaDe(a.vagaId).criadoEm); const t = ab ? dias(ab, dataContr(a)) : null; if (t != null && t >= 0) o.dias.push(t); } });
    const canais = Object.values(C).sort((x, y) => y.con - x.con || y.ins - x.ins || CANAIS.indexOf(x.c) - CANAIS.indexOf(y.c));
    const comC = linhas.filter(r => r.d1 != null), abertasSem = linhas.filter(r => r.aberta && !r.c.length);
    return { vagas, apps, contr, linhas, etapas, est, sai: sa.length, rep: sa.filter(x => x.s.tipo === 'reprovado').length, canais,
      dMedia: media(comC.map(r => r.d1)), dMin: comC.length ? Math.min(...comC.map(r => r.d1)) : null, dMax: comC.length ? Math.max(...comC.map(r => r.d1)) : null,
      comC: comC.length, abertasSem, maisAntiga: abertasSem.reduce((m, r) => Math.max(m, r.esperando || 0), 0), semOrigem: (C['Sem origem'] || {}).ins || 0 };
  }

  /* ---------------- tela ---------------- */
  function desenhar(sec) {
    let R; try { R = calcular(); } catch (e) { eng(e); sec.innerHTML = '<p class="hint">Não deu para calcular os indicadores agora.</p>'; return; }
    const vSel = F.vaga && vagaDe(F.vaga), ehUma = !!(vSel && vSel.id), L1 = ehUma ? R.linhas[0] : null;
    const opV = [['', 'Todas as vagas'], ...S.d.vagas.slice().sort((a, b) => (b.criadoEm || '') < (a.criadoEm || '') ? -1 : 1).map(v => [v.id, `${v.titulo}${v.loja ? ' · ' + v.loja : ''}`])];
    const opP = [['90', 'Vagas dos últimos 90 dias'], ['180', 'Vagas dos últimos 6 meses'], ['365', 'Vagas dos últimos 12 meses'], ['tudo', 'Todas as vagas, desde o início']];
    const kpiT = ehUma
      ? (L1 && L1.d1 != null ? `<b>${L1.d1} ${L1.d1 === 1 ? 'dia' : 'dias'}</b><span>da abertura até a 1ª contratação${L1.dFull != null ? `; vaga completa em ${L1.dFull} dias` : ''}</span>` : `<b>—</b><span>${L1 && L1.aberta ? `ninguém contratado ainda; aberta há ${plural(L1.esperando || 0, 'dia')}` : 'ninguém contratado nesta vaga'}</span>`)
      : `<b>${R.dMedia != null ? `${R.dMedia} ${R.dMedia === 1 ? 'dia' : 'dias'}` : '—'}</b><span>${R.dMedia != null ? `em média da abertura até a 1ª contratação${R.comC > 1 ? ` (de ${R.dMin} a ${R.dMax} dias, em ${R.comC} vagas)` : ''}` : 'ainda sem contratação nas vagas do período'}</span>`;
    const kpi2 = ehUma ? `<b>${L1 ? L1.c.length : 0} de ${L1 ? L1.qtd : 1}</b><span>contratados para a vaga</span>` : `<b>${R.comC} de ${R.vagas.length}</b><span>vagas com alguém contratado</span>`;
    const kpi3 = ehUma ? `<b>${L1 ? L1.l.length : 0}</b><span>candidaturas na vaga</span>` : `<b>${R.abertasSem.length}</b><span>${R.abertasSem.length ? `abertas sem contratação; a mais antiga há ${plural(R.maisAntiga, 'dia')}` : 'vagas abertas sem contratação'}</span>`;
    const term = R.sai + R.contr.length;
    const kpi4 = `<b>${pct(R.sai, term)}%</b><span>${term ? `de quem terminou o processo saiu no caminho (${plural(R.rep, 'reprovado')}, ${plural(R.sai - R.rep, 'desistência', 'desistências')})` : 'sem processos encerrados ainda'}</span>`;
    const mx = Math.max(1, ...R.etapas.map(e => e.n)), top = R.etapas.slice().sort((a, b) => b.n - a.n)[0];
    const barEt = e => `<div class="iv28-et"><div class="iv28-l"><span>${esc(e.t)}</span><span class="iv28-n"><b>${e.n}</b>${e.n ? ` <em>${[e.rep ? plural(e.rep, 'reprovado') : '', e.des ? plural(e.des, 'desistiu', 'desistiram') : ''].filter(Boolean).join(', ')}${e.che ? ` · ${pct(e.n, e.che)}% de quem chegou` : ''}</em>` : ''}</span></div><span class="iv28-b">${e.rep ? `<i class="rep" style="width:${e.rep / mx * 100}%"></i>` : ''}${e.des ? `<i class="des" style="width:${e.des / mx * 100}%"></i>` : ''}</span></div>`;
        const linCan = c => { const det = Object.entries(c.d).sort((a, b) => b[1] - a[1]).map(([k, n]) => `${esc(k)} ${n}`).join(', ');
      return `<tr><td><b>${esc(c.c)}</b>${det && c.c !== 'Indicação' ? `<div class="hint">${det}</div>` : ''}${c.c === 'Sem origem' ? '<div class="hint">Inscrições de antes de o sistema gravar a origem</div>' : ''}</td><td class="n">${c.ins}</td><td class="n"><b>${c.con}</b></td><td class="n">${c.ins ? pct(c.con, c.ins) + '%' : ''}</td><td class="n">${c.dias.length ? `${media(c.dias)} d` : '—'}</td></tr>`; };
    const sit = r => r.aberta ? (r.c.length >= r.qtd ? '<span class="pill ok">Completa</span>' : `<span class="pill warn">Aberta há ${plural(r.esperando || 0, 'dia')}</span>`) : `<span class="pill">${esc({ fechada: 'Fechada', pausada: 'Pausada', rascunho: 'Rascunho', pendente: 'Aguardando aprovação' }[r.v.status] || r.v.status || 'Fechada')}</span>`;
    const linVaga = r => `<tr data-iv28v="${esc(r.v.id)}" class="iv28-lv"><td><b>${esc(r.v.titulo)}</b>${r.v.loja ? `<div class="hint">${esc(r.v.loja)}</div>` : ''}</td><td>${r.ab ? fd(r.ab) : '—'}</td><td>${sit(r)}</td><td class="n">${r.d1 != null ? `<b>${r.d1}</b>${r.dFull != null ? `<div class="hint">completa: ${r.dFull}</div>` : ''}` : '—'}</td><td class="n">${r.l.length}</td><td class="n">${r.c.length}${r.qtd > 1 ? ` de ${r.qtd}` : ''}</td><td class="n">${r.sa.length || ''}</td><td>${r.maior ? esc(r.maior) : '—'}</td><td>${Object.entries(r.can).map(([k, n]) => `${esc(k)}${n > 1 ? ` (${n})` : ''}`).join(', ') || '—'}</td><td>${typeof window.abrirVaga21 === 'function' ? `<button class="btn ghost sm" data-iv28f="${esc(r.v.id)}">Funil</button>` : ''}</td></tr>`;
    sec.innerHTML = `<div class="iv28-h"><span class="iv28-i">${ic('graf', 20)}</span><div style="flex:1;min-width:200px"><h2 style="margin:0">Indicadores da vaga</h2><p class="hint" style="margin:2px 0 0">Quanto tempo leva para contratar, em qual etapa as pessoas saem e de onde veio quem foi contratado.</p></div></div>
      <div class="iv28-fl"><select class="inp" id="iv28-v" aria-label="Vaga">${opts(opV, F.vaga)}</select>${ehUma ? '' : `<select class="inp" id="iv28-p" aria-label="Período">${opts(opP, F.per)}</select>`}${ehUma ? '' : '<span class="hint">Vagas abertas sempre entram.</span>'}<span style="flex:1"></span><button class="btn sec sm" id="iv28-csv">${ic('baixar', 15)} Exportar (CSV)</button></div>
      ${ehUma ? `<p class="iv28-f">${ic('vaga', 15)}<span style="flex:1">Mostrando só <b>${esc(vSel.titulo)}</b>${vSel.loja ? ` · ${esc(vSel.loja)}` : ''}, aberta em ${fd(D(vSel.criadoEm))}.</span><button class="btn ghost sm" id="iv28-tod">${ic('x', 14)} Ver todas</button></p>` : ''}
      ${R.vagas.length ? `<div class="kpis iv28-k"><div class="kpi">${kpiT}</div><div class="kpi">${kpi2}</div><div class="kpi">${kpi3}</div><div class="kpi">${kpi4}</div></div>
      <div class="iv28-g">
        <div class="iv28-p"><h3>${ic('porta', 16)} Onde as pessoas saem</h3>${R.sai ? `<p class="hint" style="margin:0 0 6px">${top && top.n ? `A maior parte sai em <b>${esc(top.t)}</b>: ${top.n} de ${R.sai} saídas.` : ''}</p>${R.etapas.map(barEt).join('')}
          <div class="iv28-leg"><span><i class="rep"></i>Reprovados</span><span><i class="des"></i>Desistiram</span></div>${R.est ? `<p class="note" style="margin:8px 0 0">${plural(R.est, 'saída antiga teve', 'saídas antigas tiveram')} a etapa estimada pelo histórico da candidatura. As novas ficam gravadas na hora.</p>` : ''}` : '<p class="hint">Ninguém foi reprovado nem desistiu nas vagas escolhidas.</p>'}</div>
        <div class="iv28-p"><h3>${ic('pin', 16)} De onde veio quem foi contratado</h3>${R.canais.length ? `<div class="tbl-wrap"><table class="iv28-t iv28-c"><thead><tr><th>Canal</th><th class="n">Inscritos</th><th class="n">Contratados</th><th class="n" title="Contratados divididos pelos inscritos do canal">Conversão</th><th class="n" title="Da abertura da vaga até a contratação, em média">Dias</th></tr></thead><tbody>${R.canais.map(linCan).join('')}</tbody></table></div>${R.semOrigem ? `<p class="note" style="margin:8px 0 0">"Sem origem" são inscrições antigas. Daqui para frente quem se inscreve pela página da empresa sem dizer como soube entra como Trabalhe conosco, e os convites do banco de talentos levam a origem no link.</p>` : ''}` : '<p class="hint">Sem candidaturas nas vagas escolhidas.</p>'}</div>
      </div>
      ${ehUma ? '' : `<div class="iv28-p" style="margin-top:14px"><h3>${ic('rel', 16)} Vaga a vaga</h3><p class="hint" style="margin:0 0 6px">Clique numa vaga para ver só os números dela.</p><div class="tbl-wrap"><table class="iv28-t iv28-v"><thead><tr><th>Vaga</th><th>Aberta em</th><th>Situação</th><th class="n" title="Da abertura até a 1ª contratação">Dias até contratar</th><th class="n">Inscritos</th><th class="n">Contratados</th><th class="n">Saíram</th><th>Onde mais saem</th><th>Origem dos contratados</th><th></th></tr></thead><tbody>${R.linhas.map(linVaga).join('')}</tbody></table></div></div>`}`
      : '<div class="panel empty" style="margin:12px 0 0"><b>Nenhuma vaga neste período</b>Escolha um período maior para ver os indicadores.</div>'}`;
    const re = () => desenhar(sec);
    const sv = $('#iv28-v', sec), sp = $('#iv28-p', sec), tod = $('#iv28-tod', sec);
    sv.onchange = () => { F.vaga = sv.value; re(); };
    if (sp) sp.onchange = () => { F.per = sp.value; re(); };
    if (tod) tod.onclick = () => { F.vaga = ''; re(); };
    $$('[data-iv28v]', sec).forEach(tr => tr.onclick = () => { F.vaga = tr.dataset.iv28v; re(); sec.scrollIntoView({ block: 'start', behavior: 'smooth' }); });
    $$('[data-iv28f]', sec).forEach(bt => bt.onclick = e => { e.stopPropagation(); try { window.abrirVaga21(bt.dataset.iv28f, 'funil'); } catch (x) { eng(x); } });
    $('#iv28-csv', sec).onclick = () => exportar(R);
  }
  function exportar(R) {
    const L = [['Vaga', 'Loja', 'Aberta em', 'Situação', 'Pessoas na vaga', 'Dias até a 1ª contratação', 'Dias até completar', 'Inscritos', 'Contratados', 'Reprovados', 'Desistiram', 'Onde mais saem', 'Origem dos contratados']];
    R.linhas.forEach(r => L.push([r.v.titulo, r.v.loja || '', r.ab ? fd(r.ab) : '', r.aberta ? (r.c.length >= r.qtd ? 'Completa' : `Aberta há ${r.esperando || 0} dias`) : (r.v.status || 'fechada'), r.qtd, r.d1 ?? '', r.dFull ?? '', r.l.length, r.c.length,
      r.sa.filter(s => s.tipo === 'reprovado').length, r.sa.filter(s => s.tipo === 'desistiu').length, r.maior || '', Object.entries(r.can).map(([k, n]) => `${k} (${n})`).join(', ')]));
    L.push([]); L.push(['Etapa', 'Reprovados', 'Desistiram', 'Chegaram na etapa']); R.etapas.forEach(e => L.push([e.t, e.rep, e.des, e.che]));
    L.push([]); L.push(['Canal', 'Inscritos', 'Contratados', 'Dias para contratar (média)']); R.canais.forEach(c => L.push([c.c, c.ins, c.con, media(c.dias) ?? '']));
    const csv = '\ufeff' + L.map(r => r.map(x => `"${String(x ?? '').replace(/"/g, '""')}"`).join(';')).join('\n'), u = URL.createObjectURL(new Blob([csv], { type: 'text/csv' })), a = document.createElement('a');
    a.href = u; a.download = `indicadores_vagas_${iso()}.csv`; a.click(); setTimeout(() => URL.revokeObjectURL(u), 1500);
    try { log('Exportou os indicadores das vagas'); } catch (e) { eng(e); }
  }
  function montar(el) {
    if (!el || $('#iv28', el)) return;
    if (F.vaga && !S.d.vagas.some(v => v.id === F.vaga)) F.vaga = '';
    const sec = document.createElement('section'); sec.className = 'panel iv28'; sec.id = 'iv28';
    el.prepend(sec); desenhar(sec); lerInternos();
  }
  { const _pg = painelGraficos; painelGraficos = function (el) { // eslint-disable-line no-global-assign
      const r = _pg.apply(this, arguments); try { montar(el); } catch (e) { eng(e); } return r;
    }; }
  // O resumo de Relatórios (rs-pro-21dez.js) junta o resto em "Mais relatórios". Os indicadores ficam logo abaixo do resumo,
  // e saem do resumo a tabela "Tempo para contratar por vaga" e o "Onde desistem e onde são reprovados", que aqui ficam mais completos.
  function arrumar() {
    if (S.view !== 'relat') return; const el = $('#view'); if (!el) return; const sec = $('#iv28', el); if (!sec) return;
    const rg = $('#p21-rg', el);
    if (rg) {
      if (rg.nextElementSibling !== sec) rg.after(sec);
      $$('section.panel', rg).forEach(x => { const h = $('h3', x); if (h && /^Tempo para contratar por vaga/.test(h.textContent.trim())) x.remove(); });
      $$('h3', rg).forEach(h => { if (!/^Onde desistem e onde são reprovados/.test(h.textContent.trim())) return; let n = h.nextElementSibling; while (n && n.classList.contains('p21-hb')) { const x = n; n = n.nextElementSibling; x.remove(); } h.remove(); });
    } else if (el.firstElementChild !== sec) el.prepend(sec);
  }
  { const _rd = render; render = function () { // eslint-disable-line no-global-assign
      const r = _rd.apply(this, arguments); try { arrumar(); } catch (e) { eng(e); } return r;
    }; }

  document.head.insertAdjacentHTML('beforeend', `<style>
.iv28{margin-bottom:16px}.iv28-h{display:flex;gap:12px;align-items:center}.iv28-fl{display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin-top:12px}.iv28-fl .inp{width:auto;max-width:300px}.iv28-fl .hint{font-size:12.5px}
.iv28-i{width:38px;height:38px;border-radius:10px;background:var(--pri-s);color:var(--pri);display:inline-flex;align-items:center;justify-content:center;flex:none}
.iv28-f{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin:12px 0 0;padding:8px 12px;border-radius:10px;background:var(--pri-s);font-size:13.5px}.iv28-f svg{color:var(--pri)}
.iv28-k{margin:14px 0}.iv28-k .kpi b{font-size:24px}
.iv28-g{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.4fr);gap:14px}@media(max-width:1050px){.iv28-g{grid-template-columns:minmax(0,1fr)}}
.iv28-p{border:1px solid var(--line);border-radius:14px;padding:14px 16px;background:var(--card,#fff)}.iv28-p h3{display:flex;align-items:center;gap:7px;margin:0 0 8px;font-size:16px}.iv28-p h3 svg{color:var(--pri)}
.iv28-et{margin:10px 0}.iv28-l{display:flex;justify-content:space-between;gap:10px;font-size:13.5px;margin-bottom:4px}
.iv28-b{display:flex;height:12px;border-radius:7px;background:#EEF1F7;overflow:hidden}.iv28-b i{display:block;height:100%}
.iv28-n{text-align:right}.iv28-n em{font-style:normal;color:var(--mut);font-size:12px}
i.rep{background:var(--e-reprovado)}i.des{background:var(--e-desistiu)}
.iv28-leg{display:flex;gap:14px;font-size:12px;color:var(--mut);margin-top:8px}.iv28-leg span{display:inline-flex;align-items:center;gap:5px}.iv28-leg i{display:inline-block;width:9px;height:9px;border-radius:3px}
.iv28-t td,.iv28-t th{vertical-align:top}.iv28-t td:first-child b{white-space:nowrap}.iv28-c td:first-child{min-width:150px}.iv28-c th,.iv28-c td{padding-left:9px!important;padding-right:9px!important}.iv28-fl .inp{flex:0 1 260px}.iv28-v td:nth-child(8){min-width:150px}.iv28-v td:nth-child(9){min-width:170px}.iv28-lv{cursor:pointer}.iv28-lv:hover td{background:var(--pri-s)}
@media(max-width:700px){.iv28-fl .inp{max-width:100%;flex:1 1 100%}}
</style>`);
  window.rsIndicadoresVaga = { calcular, saida, canal, comSaida, F };
})();
