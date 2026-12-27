/* =====================================================================
   NEXUM Recrutamento · Reservas da vaga (27/12/2026)
   Pedido dela (item 3 do recrutador):
   - Quando você aprova alguém, a janela de aprovação já traz os 2 candidatos
     seguintes da vaga (os de melhor nota) marcados como reserva. Dá para trocar.
   - Se o aprovado desistir antes de começar, recusar a proposta ou sair na
     experiência, 1 clique chama o primeiro reserva: ele vira aprovado, recebe a
     mensagem no portal e segue para a carta-proposta, sem refazer o processo.
   - O reserva só é chamado quando o RH clica. Ninguém é aprovado sozinho.
   - A saída na experiência vem das datas do NEXUM RH (Recrutamento ligado ao
     NEXUM RH); sem elas, o RH marca na ficha do aprovado.
   - "Encerrar todos como não aprovados" (Retorno aos não aprovados) não
     encerra os reservas.
   Dados: priv/rv_<idDaVaga> {vagaId, reservas:[idDaCandidatura], tratados, hist}
   (só a equipe lê). Nada muda nas regras do Firebase.
   Para voltar: tirar a linha <script src="rs-reservas-27dez.js"> do index.html.
   ===================================================================== */
(function () {
  'use strict';
  if (window.__rsRes27 || typeof S === 'undefined' || typeof decidir !== 'function' || typeof modal !== 'function' || typeof sub !== 'function') return;
  window.__rsRes27 = true;

  const E = v => esc(v == null ? '' : v);
  const svg = (d, s = 16) => `<svg viewBox="0 0 24 24" width="${s}" height="${s}" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const IC = {
    fila: '<path d="M8 6h13M8 12h13M8 18h13"/><path d="M3 6h.01M3 12h.01M3 18h.01"/>',
    chamar: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M19 8v6M22 11h-6"/>',
    alerta: '<path d="M12 3 2 21h20L12 3Z"/><path d="M12 10v5M12 18h.01"/>',
    ok: '<circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/>',
    x: '<path d="M18 6 6 18M6 6l12 12"/>'
  };
  const ic = (k, s) => svg(IC[k] || '', s);
  const ed = () => typeof ehEditor === 'function' && ehEditor();
  const nomeA = a => (typeof nomeVis === 'function' ? nomeVis(a) : '') || ((a || {}).perfil || {}).nome || 'Candidato';
  const appDe = id => S.d.apps.find(x => x.id === id);
  const MAX = 3;
  const hojeIso = () => new Date().toISOString().slice(0, 10);
  const diasEntre = (a, b) => Math.round((new Date(String(b).slice(0, 10) + 'T12:00') - new Date(String(a).slice(0, 10) + 'T12:00')) / 864e5);
  const norm = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();

  /* ================= dados ================= */
  const docId = vid => 'rv_' + vid;
  const rvDe = vid => (S.d.priv || []).find(p => p.id === docId(vid)) || {};
  const vivo = a => a && !a.anonimizado && !final(a);
  const reservasDe = vid => (rvDe(vid).reservas || []).map(appDe).filter(vivo);
  const posReserva = a => { if (!a) return 0; const l = reservasDe(a.vagaId); const i = l.findIndex(x => x.id === a.id); return i + 1; };
  async function gravarRv(vid, d) { await sub(S.eid, 'priv').doc(docId(vid)).set(JSON.parse(JSON.stringify({ vagaId: vid, ...d, atualizadoEm: agora(), por: S.me.nome })), { merge: true }); }

  /* nota para ordenar quem vem depois do aprovado: etapa mais avançada, entrevista, testes e triagem */
  const ORD = { entrevista: 4, teste: 3, triagem: 2, inscrito: 1 };
  function pontos(a) {
    let n = {}; try { n = notas(a) || {}; } catch (e) { }
    const tes = (n.testes || []).map(t => t.pct).filter(x => x != null), tri = n.tri && n.tri.pct != null ? n.tri.pct : null;
    const et = etapaV(a), ord = ORD[et] || (String(et).startsWith('x_') ? 3.5 : 1);
    return { ord, ent: n.ent != null ? +n.ent : null, tes: tes.length ? tes.reduce((s, x) => s + x, 0) / tes.length : null, tri };
  }
  function ranking(vid, excluir) {
    return S.d.apps.filter(a => a.vagaId === vid && vivo(a) && !(excluir || []).includes(a.id))
      .map(a => ({ a, p: pontos(a) }))
      .sort((x, y) => y.p.ord - x.p.ord || (y.p.ent ?? -1) - (x.p.ent ?? -1) || (y.p.tes ?? -1) - (x.p.tes ?? -1) || (y.p.tri ?? -1) - (x.p.tri ?? -1) || String(x.a.criadoEm).localeCompare(String(y.a.criadoEm)));
  }
  const resumoNota = p => [p.ent != null ? `entrevista ${String(p.ent).replace('.', ',')}` : '', p.tes != null ? `testes ${Math.round(p.tes)}%` : '', p.tri != null ? `triagem ${p.tri}%` : ''].filter(Boolean).join(' · ');

  /* ================= saída na experiência (datas do NEXUM RH) ================= */
  const SAI = { em: 0, mapa: {}, lendo: null };
  async function hashP(s) { if (!s || !(window.crypto && crypto.subtle)) return ''; const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('nexum-ponte|' + s)); return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('').slice(0, 32); }
  async function lerSaidas(forcar) {
    if (!window.rsPonteRH || !S.rh || !S.rh.tid) return SAI.mapa;
    if (!forcar && Date.now() - SAI.em < 10 * 60e3) return SAI.mapa;
    if (SAI.lendo) return SAI.lendo;
    SAI.lendo = (async () => {
      try {
        const d = await window.rsPonteRH.ponte(), base = (d && d.contratados) || [], porRef = {}, porCpf = {}, porNome = {}, m = {};
        base.forEach(c => { if (c.ref) porRef[c.ref] = c; if (c.c) (porCpf[c.c] = porCpf[c.c] || []).push(c); if (c.n) (porNome[c.n] = porNome[c.n] || []).push(c); });
        const vids = new Set((S.d.priv || []).filter(p => String(p.id).startsWith('rv_')).map(p => p.vagaId));
        for (const a of S.d.apps.filter(x => etapaV(x) === 'aprovado' && !x.anonimizado && vids.has(x.vagaId))) {
          const r = a.propostaResp && a.propostaResp.status === 'aceita' ? a.propostaResp : {}, cpf = String(r.cpf || '').replace(/\D/g, '');
          let c = porRef[S.eid + '/' + a.id] || null;
          if (!c && cpf.length === 11) c = (porCpf[await hashP('cpf:' + cpf)] || [])[0] || null;
          if (!c) { const nm = norm(r.nome || (a.perfil || {}).nome); const l = porNome[await hashP('nome:' + nm)] || []; const dec = String((a.decisao || {}).em || '').slice(0, 10); c = l.find(x => !dec || (diasEntre(dec, x.adm) >= -15 && diasEntre(dec, x.adm) <= 150)) || null; }
          if (c && c.adm) m[a.id] = { adm: c.adm, desl: c.desl || '', dias: diasEntre(c.adm, c.desl || hojeIso()) };
        }
        SAI.mapa = m;
      } catch (e) { console.warn(e); }
      SAI.em = Date.now(); SAI.lendo = null; return SAI.mapa;
    })();
    return SAI.lendo;
  }

  /* aprovados desta vaga que precisam ser repostos */
  function problemaDe(a) {
    if (!a || a.anonimizado) return null;
    const rv = rvDe(a.vagaId), tr = (rv.tratados || {})[a.id]; if (tr) return null;
    if (etapaV(a) !== 'aprovado' && !(a.etapa === 'desistiu' && a.decisao && a.decisao.resultado === 'aprovado')) return null;
    if (a.propostaResp && a.propostaResp.status === 'recusada') return { motivo: 'recusou', t: 'recusou a proposta' };
    if (a.etapa === 'desistiu' || a.desistiu) return { motivo: 'desistiu', t: 'desistiu antes de começar' };
    if (a.saidaExperiencia) return { motivo: 'saiu', t: 'saiu na experiência' };
    const s = SAI.mapa[a.id]; if (s && s.desl && s.dias < 90) return { motivo: 'saiu', t: `saiu na experiência (${s.dias} dias, pelo NEXUM RH)` };
    return null;
  }
  const pendentes = () => S.d.apps.filter(a => problemaDe(a) && reservasDe(a.vagaId).length);

  /* ================= marcar reservas ================= */
  function blocoEscolha(vid, aprovId, marcados, pref) {
    const lista = ranking(vid, [aprovId]).slice(0, 12);
    if (!lista.length) return '';
    const sel = new Set(marcados && marcados.length ? marcados : lista.slice(0, 2).map(x => x.a.id));
    return `<ul class="list rv27-l">${lista.map((x, i) => `<li><label class="row" style="gap:10px;flex:1;cursor:pointer"><input type="checkbox" data-rv27="${E(x.a.id)}" ${sel.has(x.a.id) ? 'checked' : ''}><span class="t"><span style="display:block;font-weight:600">${E(nomeA(x.a))}</span><span class="hint">${E(ETAPA[etapaV(x.a)] || '')}${resumoNota(x.p) ? ' · ' + E(resumoNota(x.p)) : ''}</span></span></label>${i < 2 && !marcados ? '<span class="pill pri">sugerido</span>' : ''}</li>`).join('')}</ul>${pref || ''}`;
  }
  const lidos = (m) => $$('[data-rv27]', m).filter(c => c.checked).map(c => c.dataset.rv27);
  const ordenar = (vid, ids, aprovId) => ranking(vid, [aprovId]).map(x => x.a.id).filter(id => ids.includes(id));
  function textoAviso(a, v) { return `Olá, ${primeiro(nomeA(a))}! Você foi muito bem no processo para ${v.titulo || a.vagaTitulo || 'a vaga'}. A vaga foi preenchida agora, mas você ficou na nossa lista de reserva: se surgir a oportunidade, chamamos você por aqui.`; }
  async function salvarReservas(vid, ids, avisar) {
    const v = vagaDe(vid), ant = rvDe(vid).reservas || [];
    await gravarRv(vid, { reservas: ids.slice(0, MAX), hist: [...(rvDe(vid).hist || []), { t: ids.length ? `Reservas: ${ids.map(id => nomeA(appDe(id))).join(', ')}` : 'Reservas tiradas', em: agora(), por: S.me.nome }].slice(-40) });
    if (avisar) for (const id of ids.filter(x => !ant.includes(x))) { const a = appDe(id); if (!a) continue; const t = textoAviso(a, v);
      try { await sub(S.eid, 'apps').doc(a.id).update({ mensagens: [...(a.mensagens || []), { de: 'rh', t, por: S.me.nome, em: agora() }], atualizadoEm: agora() }); } catch (e) { console.warn(e); } }
    log(ids.length ? `Marcou ${ids.length} reserva(s) na vaga ${v.titulo || ''}` : `Tirou as reservas da vaga ${v.titulo || ''}`);
  }
  function escolherReservas(vid, aprovId) {
    const v = vagaDe(vid), atuais = reservasDe(vid).map(a => a.id), corpo = blocoEscolha(vid, aprovId, atuais.length ? atuais : null);
    if (!corpo) return toast('Esta vaga não tem outros candidatos em andamento para ficar de reserva.', true);
    modal(`Reservas · ${v.titulo || ''}`, `<p class="hint" style="margin-top:0">Marque até ${MAX}. A ordem segue a etapa e as notas: o 1º reserva é o primeiro chamado se o aprovado desistir antes de começar ou sair na experiência.</p>${corpo}
      <label class="row hint" style="gap:8px;margin-top:10px"><input type="checkbox" id="rv27-av"> Avisar no portal que ficaram na lista de reserva</label>`,
      { foot: `<button class="btn sec" data-close>Cancelar</button><button class="btn" id="rv27-ok">${ic('fila')} Salvar reservas</button>`, onMount: m => {
        $('#rv27-ok', m).onclick = async () => { const ids = lidos(m); if (ids.length > MAX) return toast(`Marque no máximo ${MAX}.`, true);
          try { await salvarReservas(vid, ordenar(vid, ids, aprovId), $('#rv27-av', m).checked); closeModal(); toast(ids.length ? 'Reservas salvas.' : 'Reservas tiradas.'); } catch (er) { toast(msgErro(er), true); } }; } });
  }

  /* depois de aprovar: os 2 seguintes já vêm marcados na janela "Candidato aprovado" */
  let ultAprov = null;
  { const _dc = decidir; decidir = function (a, res) { if (res === 'aprovado' && a) ultAprov = { id: a.id, vid: a.vagaId, em: Date.now() }; return _dc.apply(this, arguments); }; }
  function noAprovado(m) {
    if (!ultAprov || Date.now() - ultAprov.em > 10 * 60e3 || !ed() || $('#rv27-ap', m)) return;
    const h = $('.modal-h h3', m); if (!h || h.textContent !== 'Candidato aprovado') return;
    const { id, vid } = ultAprov, atuais = reservasDe(vid).map(a => a.id).filter(x => x !== id), corpo = blocoEscolha(vid, id, atuais.length ? atuais : null); ultAprov = null;
    if (!corpo) return;
    $('.modal-b', m).insertAdjacentHTML('beforeend', `<div class="rv27-box" id="rv27-ap"><div class="rv27-hd">${ic('fila', 18)}<div><b>Reservas desta vaga</b><span>Se o aprovado desistir antes de começar ou sair na experiência, você chama o 1º reserva com 1 clique, sem refazer o processo.</span></div></div>${corpo}
      <label class="row hint" style="gap:8px;margin-top:8px"><input type="checkbox" id="rv27-av"> Avisar no portal que ficaram na lista de reserva</label><div class="row" style="margin-top:10px;gap:8px"><button class="btn sm" id="rv27-s">${ic('fila', 15)} Marcar como reserva</button><span class="hint" id="rv27-st"></span></div></div>`);
    $('#rv27-s', m).onclick = async e => { const ids = lidos(m), b = e.currentTarget; if (ids.length > MAX) return toast(`Marque no máximo ${MAX}.`, true); b.disabled = true;
      try { await salvarReservas(vid, ordenar(vid, ids, id), $('#rv27-av', m).checked); $('#rv27-st', m).textContent = ids.length ? `${ids.length === 1 ? '1 reserva salva' : ids.length + ' reservas salvas'}.` : 'Nenhuma reserva.'; b.textContent = 'Salvo'; } catch (er) { b.disabled = false; toast(msgErro(er), true); } };
  }

  /* ================= chamar o reserva ================= */
  const MOT = { desistiu: 'Desistiu antes de começar', recusou: 'Recusou a proposta', saiu: 'Saiu na experiência' };
  function textoChamada(r, v) {
    const lj = typeof lojaDe === 'function' ? lojaDe(v.lojaId) : null;
    const base = typeof msg === 'function' ? msg('aprovado', { nome: primeiro(nomeA(r)), vaga: v.titulo || r.vagaTitulo }) : `Parabéns, ${primeiro(nomeA(r))}! Você foi aprovado(a) para ${v.titulo || r.vagaTitulo}.`;
    return `${base}\n\nVocê estava na nossa lista de reserva e a vaga abriu de novo. Não precisa refazer nenhuma etapa.${lj && lj.endereco ? `\n\nOnde você vai trabalhar: ${lj.nome}\nEndereço: ${lj.endereco}${lj.horario ? `\nQuando ir: ${lj.horario}` : ''}${lj.gerente ? `\nProcure: ${lj.gerente}` : ''}\nLeve um documento com foto.` : ''}`;
  }
  function chamarReserva(aprov, motivoSug) {
    if (!ed()) return; const vid = aprov.vagaId, v = vagaDe(vid), l = reservasDe(vid);
    if (!l.length) return modal('Sem reserva nesta vaga', `<p style="margin-top:0">${E(nomeA(aprov))} não tem reserva marcada. Marque reservas entre os candidatos ainda em andamento.</p>`, { size: 'sm', foot: `<button class="btn sec" data-close>Fechar</button>${ranking(vid, [aprov.id]).length ? '<button class="btn" id="rv27-esc">Escolher reservas</button>' : ''}`, onMount: m => { const b = $('#rv27-esc', m); if (b) b.onclick = () => { closeModal(); setTimeout(() => escolherReservas(vid, aprov.id), 200); }; } });
    const r = l[0], pr = problemaDe(aprov), mot = motivoSug || (pr && pr.motivo) || '';
    const lj = typeof lojaDe === 'function' ? lojaDe(v.lojaId) : null;
    modal(`Chamar ${nomeA(r)}`, `<p style="margin-top:0"><b>${E(nomeA(r))}</b> é o 1º reserva de <b>${E(v.titulo || aprov.vagaTitulo || '')}</b>. Vai entrar no lugar de <b>${E(nomeA(aprov))}</b> sem refazer o processo: passa para Aprovado e recebe a mensagem abaixo no portal.</p>
      <div class="fld"><label for="rv27-m">O que aconteceu com ${E(primeiro(nomeA(aprov)))}</label><select class="inp" id="rv27-m">${Object.entries(MOT).map(([k, t]) => `<option value="${k}" ${k === mot ? 'selected' : ''}>${t}</option>`).join('')}</select></div>
      <div class="fld"><label for="rv27-t">Mensagem para ${E(primeiro(nomeA(r)))}</label><textarea class="inp" id="rv27-t" style="min-height:150px">${E(textoChamada(r, v))}</textarea></div>
      ${l.length > 1 ? `<p class="hint">Depois dele, ${E(nomeA(l[1]))} passa a ser o 1º reserva.</p>` : '<p class="hint">Depois dele a vaga fica sem reserva.</p>'}${!lj || !lj.endereco ? '<p class="hint">A vaga não tem loja com endereço: o endereço vai depois, no kit do primeiro dia.</p>' : ''}`,
      { foot: `<button class="btn sec" data-close>Cancelar</button><button class="btn ok" id="rv27-go">${ic('chamar')} Chamar ${E(primeiro(nomeA(r)))}</button>`, onMount: m => $('#rv27-go', m).onclick = async e => {
        const b = e.currentTarget, t = $('#rv27-t', m).value.trim(), motivo = $('#rv27-m', m).value; if (!t) return toast('Escreva a mensagem.', true); b.disabled = true;
        try {
          const ag = agora(), r2 = appDe(r.id) || r, a2 = appDe(aprov.id) || aprov, endOk = lj && lj.endereco && t.includes(lj.endereco);
          const bt = db.batch();
          bt.update(sub(S.eid, 'apps').doc(r2.id), { etapa: 'aprovado', decisao: { resultado: 'aprovado', msg: t, em: ag, por: S.me.nome, reserva: { no: a2.id, motivo } }, atualizadoEm: ag,
            mensagens: [...(r2.mensagens || []), { de: 'rh', t, por: S.me.nome, em: ag }], historico: [...(r2.historico || []), { t: `Aprovado: chamado da lista de reserva no lugar de ${nomeA(a2)}`, em: ag, por: S.me.nome }],
            ...(endOk ? { enderecoEnviado: { em: ag, por: S.me.nome, loja: lj.nome } } : {}) });
          const hA = { t: `${MOT[motivo]} (${S.me.nome} chamou o reserva ${nomeA(r2)})`, em: ag, por: S.me.nome };
          if (motivo === 'saiu') bt.update(sub(S.eid, 'apps').doc(a2.id), { saidaExperiencia: a2.saidaExperiencia || { em: ag, por: S.me.nome }, historico: [...(a2.historico || []), hA], atualizadoEm: ag });
          else bt.update(sub(S.eid, 'apps').doc(a2.id), { etapa: 'desistiu', desistiu: true, historico: [...(a2.historico || []), hA], atualizadoEm: ag });
          const rv = rvDe(vid);
          bt.set(sub(S.eid, 'priv').doc(docId(vid)), JSON.parse(JSON.stringify({ vagaId: vid, reservas: (rv.reservas || []).filter(x => x !== r2.id), tratados: { ...(rv.tratados || {}), [a2.id]: { motivo, reserva: r2.id, em: ag, por: S.me.nome } },
            hist: [...(rv.hist || []), { t: `${nomeA(r2)} chamado no lugar de ${nomeA(a2)} (${MOT[motivo].toLowerCase()})`, em: ag, por: S.me.nome }].slice(-40), atualizadoEm: ag, por: S.me.nome })), { merge: true });
          await bt.commit();
          log(`Chamou o reserva ${nomeA(r2)} no lugar de ${nomeA(a2)} na vaga ${v.titulo || ''}`);
          if (S.rh && S.rh.auto && S.rh.tid && typeof enviarRH === 'function') { S.rhFeitos && S.rhFeitos.add(r2.id); setTimeout(() => { const a3 = appDe(r2.id); if (a3) enviarRH(a3, false).then(ok => ok && toast('Admissão aberta no NEXUM RH automaticamente.')); }, 900); }
          const w = typeof waLink === 'function' ? waLink((r2.perfil || {}).telefone, t) : '';
          modal('Reserva chamado', `<p style="margin:0">${E(nomeA(r2))} agora está aprovado e a mensagem já está no portal. O próximo passo é a carta-proposta.${w ? ' Quer avisar também pelo WhatsApp?' : ''}</p>`, { size: 'sm', foot: `<button class="btn sec" data-close>Fechar</button>${w ? `<a class="btn sec" href="${w}" target="_blank" rel="noopener">Enviar no WhatsApp</a>` : ''}<button class="btn" id="rv27-fc">Abrir a ficha</button>`, onMount: m2 => $('#rv27-fc', m2).onclick = () => { closeModal(); setTimeout(() => abrirCand(r2.id), 200); } });
        } catch (er) { b.disabled = false; toast(msgErro(er), true); } } });
  }
  async function tirarReserva(a) {
    const vid = a.vagaId, rv = rvDe(vid);
    try { await gravarRv(vid, { reservas: (rv.reservas || []).filter(x => x !== a.id), hist: [...(rv.hist || []), { t: `${nomeA(a)} saiu da lista de reserva`, em: agora(), por: S.me.nome }].slice(-40) }); toast('Tirado da lista de reserva.'); }
    catch (er) { toast(msgErro(er), true); }
  }
  window.rsReservas27 = { reservasDe, posReserva, chamarReserva, escolherReservas, problemaDe, pendentes, ranking, lerSaidas };

  /* ================= ficha ================= */
  if (typeof ligarFicha3 === 'function') { const _lf = ligarFicha3; ligarFicha3 = function (m, a) { const r = _lf.apply(this, arguments); try { naFicha(m, a); } catch (e) { console.warn(e); } return r; }; }
  function naFicha(m, a) {
    const mb = $('.modal-b', m); if (!mb || $('#rv27f', m) || a.anonimizado) return;
    /* fica no alto da ficha, em todas as abas (acima do que os outros quadros põem no Perfil) */
    const body = { insertAdjacentHTML: (pos, h) => { const rep = $('#cand-rep', m); if (rep) rep.insertAdjacentHTML('afterend', h); else mb.insertAdjacentHTML('afterbegin', h); } };
    const pos = posReserva(a), et = etapaV(a);
    if (pos) {
      const v = vagaDe(a.vagaId), aps = S.d.apps.filter(x => x.vagaId === a.vagaId && x.id !== a.id && (etapaV(x) === 'aprovado' || problemaDe(x)));
      body.insertAdjacentHTML('afterbegin', `<div class="rv27-box" id="rv27f"><div class="rv27-hd">${ic('fila', 18)}<div><b>${pos}º reserva da vaga ${E(v.titulo || a.vagaTitulo || '')}</b><span>${aps.length ? `Entra se ${E(aps.map(nomeA).join(' ou '))} desistir antes de começar ou sair na experiência.` : 'Entra se o aprovado desistir antes de começar ou sair na experiência.'}</span></div></div>${ed() ? `<div class="row" style="gap:8px;margin-top:10px;flex-wrap:wrap">${pos === 1 && aps.length ? `<button type="button" class="btn sm" id="rv27-ch">${ic('chamar', 15)} Chamar agora</button>` : ''}<button type="button" class="btn ghost sm" id="rv27-tr">Tirar da reserva</button></div>` : ''}</div>`);
      const bc = $('#rv27-ch', m); if (bc) bc.onclick = () => { const alvo = aps.find(problemaDe) || aps[0]; closeModal(); setTimeout(() => chamarReserva(alvo), 200); };
      const bt = $('#rv27-tr', m); if (bt) bt.onclick = async () => { await tirarReserva(a); closeModal(); setTimeout(() => abrirCand(a.id), 300); };
      return;
    }
    if (et !== 'aprovado' && !(a.etapa === 'desistiu' && a.decisao && a.decisao.resultado === 'aprovado')) return;
    const l = reservasDe(a.vagaId), pr = problemaDe(a), tr = (rvDe(a.vagaId).tratados || {})[a.id];
    if (tr) { const r = appDe(tr.reserva); body.insertAdjacentHTML('afterbegin', `<div class="rv27-box" id="rv27f"><div class="rv27-hd">${ic('ok', 18)}<div><b>${E(MOT[tr.motivo] || 'Substituído')}: o reserva foi chamado</b><span>${r ? `${E(nomeA(r))} entrou no lugar em ${fd(tr.em)}, por ${E(tr.por || '')}.` : `Em ${fd(tr.em)}.`}</span></div></div></div>`); return; }
    if (!l.length && !ed()) return;
    body.insertAdjacentHTML('afterbegin', `<div class="rv27-box${pr ? ' bad' : ''}" id="rv27f"><div class="rv27-hd">${ic(pr ? 'alerta' : 'fila', 18)}<div><b>${pr ? `${E(primeiro(nomeA(a)))} ${E(pr.t)}` : 'Reservas desta vaga'}</b><span>${l.length ? l.map((r, i) => `${i + 1}º ${E(nomeA(r))}`).join(' · ') : 'Nenhuma reserva marcada.'}</span></div></div>${ed() ? `<div class="row" style="gap:8px;margin-top:10px;flex-wrap:wrap">${l.length ? `<button type="button" class="btn sm ${pr ? '' : 'sec'}" id="rv27-ch">${ic('chamar', 15)} ${pr ? `Chamar ${E(primeiro(nomeA(l[0])))}` : 'Desistiu ou saiu? Chamar o 1º reserva'}</button>` : ''}<button type="button" class="btn ghost sm" id="rv27-es">${l.length ? 'Trocar reservas' : 'Escolher reservas'}</button></div>` : ''}</div>`);
    const bc = $('#rv27-ch', m); if (bc) bc.onclick = () => { closeModal(); setTimeout(() => chamarReserva(a, pr && pr.motivo), 200); };
    const be = $('#rv27-es', m); if (be) be.onclick = () => { closeModal(); setTimeout(() => escolherReservas(a.vagaId, a.id), 200); };
  }

  /* ================= painel: aprovado que desistiu, recusou ou saiu ================= */
  if (typeof proximosPassos17 === 'function') { const _pp = proximosPassos17; proximosPassos17 = function () { const it = _pp.apply(this, arguments) || [];
    try { if (ed()) pendentes().slice(0, 3).reverse().forEach(a => { const pr = problemaDe(a), r = reservasDe(a.vagaId)[0];
      it.unshift({ ic: 'check', cor: 'o', t: `${nomeA(a)} ${pr.t}`, s: `${r ? `${nomeA(r)} é o 1º reserva de ${vagaDe(a.vagaId).titulo || a.vagaTitulo || 'a vaga'}. ` : ''}Chame com 1 clique, sem refazer o processo.`, b: 'Chamar reserva', f: () => chamarReserva(a, pr.motivo) }); }); } catch (e) { console.warn(e); }
    return it; }; }

  /* ================= "Encerrar todos" não encerra os reservas ================= */
  if (typeof retornoLote === 'function') { const _rl = retornoLote; retornoLote = function (v) {
    const res = new Set(reservasDe(v.id).map(a => a.id)); if (!res.size) return _rl.apply(this, arguments);
    const orig = S.d.apps; let r;
    try { S.d.apps = orig.filter(a => !res.has(a.id)); r = _rl.apply(this, arguments); } finally { S.d.apps = orig; }
    try { const m = $('#modal-root .modal'); if (m && !$('#rv27-rl', m)) $('.modal-b', m).insertAdjacentHTML('afterbegin', `<p class="hint" id="rv27-rl" style="margin-top:0">${ic('fila', 14)} ${res.size === 1 ? '1 candidato está' : res.size + ' candidatos estão'} na lista de reserva e não entra${res.size === 1 ? '' : 'm'} no encerramento.</p>`); } catch (e) { }
    return r; }; }

  /* ================= cartões e janela da vaga ================= */
  function cartoes() {
    $$('.kcard[data-ab], .p21-cd[data-ca21]').forEach(c => { if (c.querySelector('.rv27-p')) return; const a = appDe(c.dataset.ab || c.dataset.ca21); if (!a) return;
      const pos = posReserva(a), pr = !pos && ed() && problemaDe(a) && reservasDe(a.vagaId).length;
      if (pos) (c.querySelector('.ch') || c).insertAdjacentHTML(c.querySelector('.ch') ? 'beforeend' : 'beforeend', `<span class="pill pri rv27-p" style="margin-top:4px">${ic('fila', 12)} ${pos}º reserva</span>`);
      else if (pr) c.insertAdjacentHTML('beforeend', `<span class="pill bad rv27-p" style="margin-top:4px">${E(problemaDe(a).t)}</span>`); });
    const w = $('.p21-w'); if (w && !$('#rv27-vb', w) && window.vagaAberta21) { const vid = window.vagaAberta21(); const l = vid ? reservasDe(vid) : [];
      const wb = $('.p21-wb', w); if (wb && (l.length || (ed() && S.d.apps.some(a => a.vagaId === vid && etapaV(a) === 'aprovado')))) {
        const pend = S.d.apps.filter(a => a.vagaId === vid && problemaDe(a));
        wb.insertAdjacentHTML('afterbegin', `<div class="rv27-vb${pend.length && l.length ? ' bad' : ''}" id="rv27-vb">${ic('fila', 16)}<span><b>Reservas:</b> ${l.length ? l.map((r, i) => `${i + 1}º ${E(nomeA(r))}`).join(' · ') : 'nenhuma marcada'}${pend.length && l.length ? ` · <b>${E(primeiro(nomeA(pend[0])))} ${E(problemaDe(pend[0]).t)}</b>` : ''}</span>${ed() ? `${pend.length && l.length ? `<button class="btn sm" id="rv27-vc">${ic('chamar', 14)} Chamar ${E(primeiro(nomeA(l[0])))}</button>` : ''}<button class="btn ghost sm" id="rv27-ve">${l.length ? 'Trocar' : 'Escolher reservas'}</button>` : ''}</div>`);
        const bc = $('#rv27-vc', w); if (bc) bc.onclick = () => chamarReserva(pend[0]);
        const be = $('#rv27-ve', w); if (be) be.onclick = () => escolherReservas(vid, (S.d.apps.find(a => a.vagaId === vid && etapaV(a) === 'aprovado') || {}).id);
      } }
    const m = $('#modal-root .modal'); if (m) noAprovado(m);
  }
  let tmr = null;
  new MutationObserver(() => { clearTimeout(tmr); tmr = setTimeout(() => { try { cartoes(); } catch (e) { console.warn(e); } }, 120); }).observe(document.body, { childList: true, subtree: true });
  /* saídas pelo NEXUM RH: lê ao entrar e a cada 10 minutos, só se houver reservas */
  const temReservas = () => (S.d.priv || []).some(p => String(p.id).startsWith('rv_') && (p.reservas || []).length);
  setInterval(() => { if (S.eid && temReservas()) lerSaidas().catch(() => { }); }, 60e3);
  setTimeout(() => { if (S.eid && temReservas()) lerSaidas().catch(() => { }); }, 8000);

  const st = document.createElement('style');
  st.textContent = `.rv27-box{border:1px solid #C9D6F5;background:#F5F8FF;border-radius:12px;padding:12px 14px;margin:0 0 14px}.rv27-box.bad{border-color:#F3B2B2;background:#FFF6F6}
.rv27-hd{display:flex;gap:10px;align-items:flex-start}.rv27-hd>svg{flex:none;margin-top:2px;color:#3354C7}.rv27-box.bad .rv27-hd>svg{color:#B3261E}.rv27-hd b{display:block;font-size:14.5px}.rv27-hd span{display:block;font-size:13px;color:#5B6478;margin-top:2px}
.rv27-l{margin:10px 0 0}.rv27-l li{padding:8px 10px}
.rv27-vb{display:flex;align-items:center;gap:10px;flex-wrap:wrap;border:1px solid #C9D6F5;background:#F5F8FF;border-radius:10px;padding:8px 12px;margin:0 0 12px;font-size:13.5px}.rv27-vb>svg{color:#3354C7}.rv27-vb span{flex:1;min-width:200px}.rv27-vb.bad{border-color:#F3B2B2;background:#FFF6F6}
.rv27-p{display:inline-flex;align-items:center;gap:4px}`;
  document.head.appendChild(st);
})();
