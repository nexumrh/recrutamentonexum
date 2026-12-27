/* =====================================================================
   NEXUM Recrutamento: dia de teste na loja (27/12/2026)
   O recrutador marca algumas horas do candidato na loja, com o gerente que vai
   avaliar. O gerente abre "Minha loja" pelo celular, toca em Avaliar e preenche
   um checklist de 1 toque (atendimento, postura, pontualidade, conhecimento de
   produto e o que mais o recrutador escolher), escreve o que observou e diz se
   contrataria. A nota de 0 a 10 vai para a ficha do candidato.
   Dados: a marcação é uma entrevista presencial com o campo diaTeste;
   a avaliação fica em priv/{candidatura}.diaTeste[idDaMarcacao] (só a equipe lê).
   Não precisa de regra nova no Firebase.
   Para voltar como era: apague a linha <script src="rs-dia-teste-27dez.js..."> do index.html.
   ===================================================================== */
(function () {
  'use strict';
  if (typeof S === 'undefined' || typeof render !== 'function' || typeof modal !== 'function') return;
  const SV = (d, w = 18) => `<svg viewBox="0 0 24 24" width="${w}" height="${w}" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const IC = {
    loja: '<path d="M3 9l1.5-5h15L21 9"/><path d="M4 9v11h16V9"/><path d="M3 9a3 3 0 0 0 6 0 3 3 0 0 0 6 0 3 3 0 0 0 6 0"/><path d="M10 20v-5h4v5"/>',
    check: '<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 8l1.5 1.5L12 7M8 14l1.5 1.5L12 13M14 8.5h3M14 14.5h3"/>',
    ok: '<path d="M20 6 9 17l-5-5"/>', relogio: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>', x: '<path d="M18 6 6 18M6 6l12 12"/>'
  };
  const ic = (k, w) => SV(IC[k] || '', w);
  const ed = () => typeof ehEditor === 'function' && ehEditor();
  const ger = () => typeof ehGerente === 'function' && ehGerente();
  const virg = n => (Math.round(n * 10) / 10).toFixed(1).replace('.', ',');

  const ITENS_PADRAO = ['Atendimento ao cliente', 'Postura e apresentação', 'Pontualidade', 'Conhecimento de produto'];
  const ITENS_EXTRA = ['Iniciativa', 'Trabalho em equipe', 'Organização', 'Vontade de aprender', 'Uso do sistema e do caixa'];
  const ESCALA = [[1, 'Fraco'], [2, 'Abaixo'], [3, 'Bom'], [4, 'Muito bom'], [5, 'Ótimo']];
  const CHEGADA = [['hora', 'Chegou no horário', 5], ['ate15', 'Atrasou até 15 min', 3], ['mais15', 'Atrasou mais de 15 min', 1], ['faltou', 'Não veio', 0]];
  const REC = { sim: ['ok', 'Contrataria'], talvez: ['warn', 'Talvez'], nao: ['bad', 'Não contrataria'] };
  const ehPont = t => /pontual/i.test(t);

  const css = `
.dt27-p{border:1px solid var(--line);border-radius:14px;padding:12px 14px;margin:0 0 12px;background:var(--card,#fff)}
.dt27-p h4{display:flex;align-items:center;gap:8px;margin:0 0 6px;font-size:15px}
.dt27-n{display:inline-flex;align-items:baseline;gap:3px;font-weight:700;font-size:22px;color:var(--pri)}.dt27-n small{font-size:12px;color:var(--ink3);font-weight:500}
.dt27-it{display:flex;gap:6px;flex-wrap:wrap;margin:6px 0}.dt27-it span{font-size:12px;border-radius:999px;padding:3px 9px;background:var(--line2)}
.dt27-ck{display:grid;gap:14px}
.dt27-ck .q b{display:block;font-weight:600;margin-bottom:6px}
.dt27-es{display:grid;grid-template-columns:repeat(5,1fr);gap:6px}
.dt27-es button,.dt27-ch button,.dt27-rc button{border:1px solid var(--line);background:var(--card,#fff);color:inherit;border-radius:12px;padding:10px 4px;font:inherit;font-size:13px;cursor:pointer;min-height:52px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;line-height:1.15}
.dt27-es button b{font-size:18px;font-weight:700}
.dt27-es button.on,.dt27-ch button.on{border-color:var(--pri);background:var(--pri);color:#fff}
.dt27-ch{display:grid;grid-template-columns:repeat(4,1fr);gap:6px}
.dt27-rc{display:grid;grid-template-columns:repeat(3,1fr);gap:6px}
.dt27-rc button.on.ok{background:#067647;border-color:#067647;color:#fff}.dt27-rc button.on.warn{background:#B54708;border-color:#B54708;color:#fff}.dt27-rc button.on.bad{background:#B42318;border-color:#B42318;color:#fff}
.dt27-tt{display:flex;align-items:center;gap:12px;border-radius:12px;background:var(--pri-s);padding:10px 14px}
.dt27-tt span{flex:1;font-size:13px;color:var(--ink2)}
.dt27-ex{display:flex;gap:6px 14px;flex-wrap:wrap}
.dt27-ex label{display:flex;align-items:center;gap:6px;font-size:14px}
.dt27-pill{display:inline-flex;align-items:center;gap:4px;font-size:12px;border-radius:999px;padding:2px 8px;background:#EEF4FF;color:#3538CD;margin-left:6px;vertical-align:middle}
html[data-tema=escuro] .dt27-pill{background:#1F235B;color:#A4BCFD}
.dt27-gl{display:grid;gap:10px}
.dt27-gc{display:flex;gap:10px;align-items:center;border:1px solid var(--line);border-radius:12px;padding:10px 12px}
.dt27-gc .t{flex:1;min-width:0}.dt27-gc .t b{display:block}.dt27-gc .t span{font-size:13px;color:var(--ink3)}
@media (max-width:600px){.dt27-ch{grid-template-columns:repeat(2,1fr)}.dt27-es button span{font-size:11px}}`;
  if (!document.getElementById('dt27-css')) document.head.insertAdjacentHTML('beforeend', `<style id="dt27-css">${css}</style>`);

  const marcacoes = appId => S.d.ent.filter(e => e.diaTeste && e.appId === appId && e.status !== 'cancelada').sort((a, b) => String(b.inicio).localeCompare(String(a.inicio)));
  const avDe = e => ((privDe(e.appId).diaTeste || {})[e.id]) || null;
  const meusTestes = () => S.d.ent.filter(e => e.diaTeste && e.status !== 'cancelada' && (e.diaTeste.gerenteUid === S.user.uid || (e.entrevistadores || []).includes(S.user.uid)));
  const hhmm = d => `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;

  /* ================= marcar o dia de teste (recrutador) ================= */
  function marcar(a0) {
    if (!ed()) return toast('Só quem é recrutador ou administrador marca o dia de teste.', true);
    const cands = S.d.apps.filter(a => !final(a) && !a.anonimizado), lojas = (S.d.lojas || []).slice().sort((a, b) => String(a.nome).localeCompare(String(b.nome)));
    if (!a0 && !cands.length) return toast('Nenhum candidato em andamento.', true);
    const us = S.d.users.filter(u => u.ativo !== false), gerentes = us.filter(u => u.role === 'gerente');
    const a1 = a0 || cands[0], v1 = vagaDe(a1.vagaId), lj1 = (typeof lojaDe === 'function' && v1.lojaId && lojaDe(v1.lojaId)) || null;
    const gPad = l => { const n = String((l && l.nome) || v1.loja || '').toLowerCase(); return (gerentes.find(u => n && String(u.loja || '').toLowerCase() && (n.includes(String(u.loja).toLowerCase()) || String(u.loja).toLowerCase().includes(n))) || gerentes[0] || us.find(u => u.id === S.user.uid) || {}).id || ''; };
    modal('Dia de teste na loja', `<div class="dt27-tt">${ic('loja', 20)}<span>O candidato passa algumas horas na loja e o gerente avalia pelo celular, em Minha loja, com um checklist de 1 toque. A nota vai para a ficha.</span></div>
      <div class="grid" style="margin-top:12px">${a0 ? `<div class="fld full"><span class="lbl">Candidato</span><p style="margin:4px 0 0"><b>${esc(a0.perfil.nome)}</b> · ${esc(v1.titulo || a0.vagaTitulo || '')}</p></div>` : `<div class="fld full"><label for="dt-a">Candidato</label><select class="inp" id="dt-a">${opts(cands.map(a => [a.id, `${a.perfil.nome} · ${vagaDe(a.vagaId).titulo || a.vagaTitulo || ''}`]), a1.id)}</select></div>`}
        <div class="fld full"><label for="dt-l">Loja</label>${lojas.length ? `<select class="inp" id="dt-l">${opts(lojas.map(l => [l.id, l.nome]), (lj1 || lojas[0]).id)}</select>` : `<input class="inp" id="dt-lt" placeholder="Nome da loja" value="${esc(v1.loja || '')}">`}</div>
        <div class="fld"><label for="dt-d">Dia</label><input class="inp" type="date" id="dt-d" min="${iso()}" value="${iso(addD(new Date(), 1))}"></div>
        <div class="fld"><label for="dt-hi">Das</label><input class="inp" type="time" id="dt-hi" value="09:00"></div><div class="fld"><label for="dt-hf">Até</label><input class="inp" type="time" id="dt-hf" value="12:00"></div>
        <div class="fld full"><label for="dt-g">Quem avalia</label><select class="inp" id="dt-g">${opts(us.map(u => [u.id, `${u.nome}${u.role === 'gerente' ? ` (gerente${u.loja ? ', ' + u.loja : ''})` : ''}`]), gPad(lj1))}</select><span class="hint">A avaliação aparece em Minha loja para o gerente. Se ele não tiver acesso, cadastre em Equipe com o papel Gerente.</span></div>
        <div class="fld full"><span class="lbl">O que o gerente avalia</span><div class="dt27-ex">${ITENS_PADRAO.map(t => `<label><input type="checkbox" data-it value="${esc(t)}" checked> ${esc(t)}</label>`).join('')}${ITENS_EXTRA.map(t => `<label><input type="checkbox" data-it value="${esc(t)}"> ${esc(t)}</label>`).join('')}</div>
          <input class="inp" id="dt-ix" style="margin-top:8px" placeholder="Outro item (opcional), por exemplo: abordagem na porta da loja" maxlength="60"></div>
        <div class="fld full"><label for="dt-m">Mensagem ao candidato (vai para o portal)</label><textarea class="inp" id="dt-m" style="min-height:150px"></textarea>
          <label class="row hint" style="gap:6px;margin-top:6px" id="dt-ew"><input type="checkbox" id="dt-e"> Colocar o endereço da loja na mensagem</label><span class="hint">O endereço só vai se você marcar.</span></div></div>`,
      { size: 'lg', sub: 'O gerente avalia o candidato trabalhando', foot: '<button class="btn sec" data-close>Cancelar</button><button class="btn" id="dt-ok">Marcar o dia de teste</button>', onMount: m => {
        const app = () => a0 || S.d.apps.find(a => a.id === $('#dt-a', m).value), loja = () => { const s = $('#dt-l', m); return s ? lojas.find(l => l.id === s.value) : { id: '', nome: $('#dt-lt', m).value.trim() }; };
        let editado = false; const tx = $('#dt-m', m); tx.oninput = () => { editado = true; };
        const msgPad = () => { const a = app(), v = vagaDe(a.vagaId), l = loja() || {}, d = $('#dt-d', m).value, ini = d ? new Date(`${d}T${$('#dt-hi', m).value || '09:00'}:00`) : null, gu = us.find(u => u.id === $('#dt-g', m).value);
          return `Olá, ${primeiro(a.perfil.nome)}! Você foi chamado(a) para um dia de teste na ${l.nome || 'loja'}, para a vaga de ${v.titulo || a.vagaTitulo || ''}.\n\nQuando: ${ini ? ini.toLocaleDateString('pt-BR', { weekday: 'long', day: '2-digit', month: '2-digit' }) : ''}, das ${$('#dt-hi', m).value} às ${$('#dt-hf', m).value}.${gu ? `\nQuem vai acompanhar você: ${primeiro(gu.nome)}.` : ''}${$('#dt-e', m).checked && l.endereco ? `\nEndereço: ${l.endereco}` : ''}\n\nVenha com roupa discreta e um documento com foto. Você vai acompanhar o dia a dia da loja e atender clientes com a equipe. Confirme por aqui, por favor.`; };
        const up = () => { const l = loja(); $('#dt-ew', m).style.display = l && l.endereco ? '' : 'none'; if (!editado) tx.value = msgPad(); };
        ['#dt-a', '#dt-l', '#dt-d', '#dt-hi', '#dt-hf', '#dt-g', '#dt-e', '#dt-lt'].forEach(s => { const e = $(s, m); if (e) e.addEventListener(e.tagName === 'INPUT' && e.type === 'text' ? 'input' : 'change', () => { if (s === '#dt-e' || s === '#dt-l') editado = false; if (s === '#dt-l') { const g = $('#dt-g', m), n = gPad(loja()); if (n) g.value = n; } up(); }); }); up();
        $('#dt-ok', m).onclick = async () => {
          const a = app(), v = vagaDe(a.vagaId), l = loja() || {}, d = $('#dt-d', m).value, hi = $('#dt-hi', m).value, hf = $('#dt-hf', m).value, gu = us.find(u => u.id === $('#dt-g', m).value);
          if (!l.nome) return toast('Informe a loja.', true); if (!d || !hi || !hf) return toast('Informe o dia e o horário.', true);
          const ini = new Date(`${d}T${hi}:00`), fim = new Date(`${d}T${hf}:00`); if (ini < new Date()) return toast('Escolha um horário no futuro.', true); if (fim <= ini) return toast('O horário final precisa ser depois do inicial.', true);
          const itens = $$('[data-it]:checked', m).map(i => i.value), extra = $('#dt-ix', m).value.trim(); if (extra) itens.push(extra.slice(0, 60)); if (!itens.length) return toast('Escolha pelo menos um item para o gerente avaliar.', true);
          const t = tx.value.trim(); if (t.length < 10) return toast('Escreva a mensagem ao candidato.', true); const b = $('#dt-ok', m); b.disabled = true;
          try {
            const dur = Math.round((fim - ini) / 60000);
            const r = await sub(S.eid, 'entrevistas').add({ appId: a.id, candUid: a.candUid, vagaId: a.vagaId, candNome: a.perfil.nome, vagaTitulo: v.titulo || a.vagaTitulo || '', inicio: ini.toISOString(), duracao: dur, tipo: 'presencial', local: $('#dt-e', m).checked && l.endereco ? `${l.nome} - ${l.endereco}` : l.nome, entrevistadores: gu ? [gu.id] : [], status: 'agendada',
              diaTeste: { lojaId: l.id || '', loja: l.nome, gerenteUid: gu ? gu.id : '', gerenteNome: gu ? gu.nome : '', itens, fim: fim.toISOString() }, criadoEm: agora(), atualizadoEm: agora(), por: S.me.nome });
            const upd = { mensagens: [...(a.mensagens || []), { de: 'rh', t, por: S.me.nome, em: agora() }], historico: [...(a.historico || []), { t: `Dia de teste na ${l.nome} marcado para ${fdt(ini.toISOString())}${gu ? `, avaliação de ${gu.nome}` : ''}`, em: agora(), por: S.me.nome }], atualizadoEm: agora() };
            if (['inscrito', 'triagem', 'teste'].includes(a.etapa)) { upd.etapa = 'entrevista'; upd.etapaRot = ''; }
            if ($('#dt-e', m).checked && l.endereco) upd.enderecoEnviado = { em: agora(), por: S.me.nome, loja: l.nome };
            await sub(S.eid, 'apps').doc(a.id).update(upd);
            log(`Marcou dia de teste na ${l.nome} para ${a.perfil.nome}`); closeModal();
            const w = typeof waLink === 'function' && waLink(a.perfil.telefone, t);
            modal('Dia de teste marcado', `<p style="margin-top:0">${esc(primeiro(a.perfil.nome))} já vê a mensagem no portal.${gu ? ` ${esc(primeiro(gu.nome))} avalia em Minha loja, pelo celular.` : ''}</p>${w ? '<p class="hint">Quer avisar também pelo WhatsApp?</p>' : ''}`, { size: 'sm', foot: `<button class="btn sec" data-close>Fechar</button>${w ? `<a class="btn" href="${w}" target="_blank" rel="noopener">Avisar no WhatsApp</a>` : ''}` });
            void r;
          } catch (er) { b.disabled = false; toast(msgErro(er), true); } };
      } });
  }
  window.diaTeste27 = marcar;

  /* ================= checklist do gerente (1 toque) ================= */
  function avaliar(e) {
    const a = S.d.apps.find(x => x.id === e.appId); if (!a) return toast('Candidatura não encontrada.', true);
    const dt = e.diaTeste || {}, itens = (dt.itens && dt.itens.length ? dt.itens : ITENS_PADRAO), ant = avDe(e) || {};
    const st = { notas: { ...(ant.notas || {}) }, chegada: ant.chegada || '', rec: ant.rec || '', obs: ant.obs || '' };
    const ini = new Date(e.inicio), fim = dt.fim ? new Date(dt.fim) : new Date(ini.getTime() + (e.duracao || 180) * 60000);
    modal(`Dia de teste: ${a.perfil.nome}`, `<p class="hint" style="margin-top:0">${esc(e.vagaTitulo || vagaDe(e.vagaId).titulo || '')} · ${esc(dt.loja || '')} · ${fd(e.inicio)}, das ${hhmm(ini)} às ${hhmm(fim)}</p>
      <div class="dt27-ck">
        <div class="q"><b>Como chegou?</b><div class="dt27-ch">${CHEGADA.map(([k, t]) => `<button type="button" data-ch="${k}">${esc(t)}</button>`).join('')}</div></div>
        <div id="dt27-its">${itens.map((t, i) => `<div class="q" data-qi="${i}" style="margin-bottom:14px"><b>${esc(t)}</b><div class="dt27-es" role="radiogroup" aria-label="${esc(t)}">${ESCALA.map(([n, r]) => `<button type="button" role="radio" data-i="${i}" data-n="${n}" aria-checked="false"><b>${n}</b><span>${r}</span></button>`).join('')}</div></div>`).join('')}</div>
        <div class="q"><label for="dt27-o" style="display:block;font-weight:600;margin-bottom:6px">O que você observou</label><textarea class="inp" id="dt27-o" placeholder="Ex.: abordou os clientes sozinho, explicou bem a garantia, ficou no celular no fim da manhã.">${esc(st.obs)}</textarea></div>
        <div class="q"><b>Você contrataria?</b><div class="dt27-rc">${Object.entries(REC).map(([k, [c, t]]) => `<button type="button" class="${c}" data-rc="${k}">${esc(t)}</button>`).join('')}</div></div>
        <div class="dt27-tt"><span>Nota do dia de teste (de 0 a 10)</span><span class="dt27-n" id="dt27-nf">—</span></div></div>`,
      { size: 'lg', foot: '<button class="btn sec" data-close>Fechar</button><button class="btn" id="dt27-ok">Enviar a avaliação ao RH</button>', onMount: m => {
        const nota = () => { const vs = itens.map((t, i) => st.notas[i]).filter(x => x > 0); return st.chegada === 'faltou' ? 0 : vs.length ? vs.reduce((s, x) => s + x, 0) / vs.length * 2 : null; };
        const pinta = () => { $$('[data-ch]', m).forEach(b => b.classList.toggle('on', b.dataset.ch === st.chegada)); const falta = st.chegada === 'faltou';
          $('#dt27-its', m).style.opacity = falta ? '.45' : ''; $('#dt27-its', m).style.pointerEvents = falta ? 'none' : '';
          $$('[data-n]', m).forEach(b => { const on = +st.notas[b.dataset.i] === +b.dataset.n; b.classList.toggle('on', on); b.setAttribute('aria-checked', on ? 'true' : 'false'); });
          $$('[data-rc]', m).forEach(b => b.classList.toggle('on', b.dataset.rc === st.rec)); const n = nota(); $('#dt27-nf', m).innerHTML = n == null ? '—' : `${virg(n)}<small>/10</small>`; };
        $$('[data-ch]', m).forEach(b => b.onclick = () => { st.chegada = b.dataset.ch; const p = itens.findIndex(ehPont), c = CHEGADA.find(x => x[0] === st.chegada); if (p >= 0 && c && c[2]) st.notas[p] = c[2]; pinta(); });
        $$('[data-n]', m).forEach(b => b.onclick = () => { st.notas[b.dataset.i] = +b.dataset.n; pinta(); });
        $$('[data-rc]', m).forEach(b => b.onclick = () => { st.rec = b.dataset.rc; pinta(); }); pinta();
        $('#dt27-ok', m).onclick = async () => {
          st.obs = $('#dt27-o', m).value.trim(); const falta = st.chegada === 'faltou';
          if (!st.chegada) return toast('Marque como o candidato chegou.', true);
          if (!falta && itens.some((t, i) => !st.notas[i])) return toast('Dê uma nota para cada item.', true);
          if (!falta && !st.rec) return toast('Diga se você contrataria.', true);
          const n = nota(), d = { itens: itens.map((t, i) => ({ t, n: falta ? 0 : st.notas[i] || 0 })), notas: falta ? {} : st.notas, chegada: st.chegada, rec: falta ? 'nao' : st.rec, obs: st.obs.slice(0, 1500), nota: Math.round((n || 0) * 10) / 10, loja: dt.loja || '', por: S.me.nome, porUid: S.user.uid, em: agora() };
          const b = $('#dt27-ok', m); b.disabled = true;
          try {
            await sub(S.eid, 'priv').doc(e.appId).set({ diaTeste: { [e.id]: d } }, { merge: true });
            await sub(S.eid, 'entrevistas').doc(e.id).update({ status: falta ? 'falta' : 'realizada', avaliadoEm: agora(), atualizadoEm: agora() });
            const txt = falta ? `Não veio ao dia de teste na ${dt.loja || 'loja'}` : `Dia de teste na ${dt.loja || 'loja'}: nota ${virg(d.nota)} (${REC[d.rec][1]})`;
            await sub(S.eid, 'apps').doc(e.appId).update({ historico: [...(a.historico || []), { t: txt, em: agora(), por: S.me.nome }], atualizadoEm: agora() });
            log(`Avaliou o dia de teste de ${a.perfil.nome}`); closeModal(); toast('Avaliação enviada. O RH vê na ficha do candidato.');
          } catch (er) { b.disabled = false; toast(msgErro(er), true); } };
      } });
  }
  window.avaliarDiaTeste27 = id => { const e = S.d.ent.find(x => x.id === id); if (e) avaliar(e); };

  /* ================= resumo na ficha ================= */
  function painelFicha(a) {
    const l = marcacoes(a.id); if (!l.length) return '';
    return l.map(e => { const av = avDe(e), dt = e.diaTeste || {};
      if (!av) return `<div class="dt27-p" data-dt27="${e.id}"><h4>${ic('loja', 17)} Dia de teste na ${esc(dt.loja || 'loja')}</h4><p class="hint" style="margin:0">${fdt(e.inicio)}${dt.gerenteNome ? ` · avaliação de ${esc(dt.gerenteNome)}` : ''} · ${new Date(e.inicio) > new Date() ? 'ainda vai acontecer' : 'aguardando a avaliação'}</p>${ed() || dt.gerenteUid === S.user.uid ? `<div class="row" style="gap:6px;margin-top:8px"><button class="btn sec sm" data-dtav="${e.id}">${ic('check', 14)} Preencher o checklist</button></div>` : ''}</div>`;
      if (av.chegada === 'faltou') return `<div class="dt27-p" data-dt27="${e.id}"><h4>${ic('loja', 17)} Dia de teste na ${esc(dt.loja || 'loja')} <span class="pill bad">Não veio</span></h4><p class="hint" style="margin:0">${fd(e.inicio)} · registrado por ${esc(av.por || '')}</p>${av.obs ? `<p style="margin:6px 0 0">${esc(av.obs)}</p>` : ''}</div>`;
      const ch = CHEGADA.find(x => x[0] === av.chegada);
      return `<div class="dt27-p" data-dt27="${e.id}"><h4>${ic('loja', 17)} Dia de teste na ${esc(dt.loja || 'loja')} <span class="sp" style="flex:1"></span><span class="dt27-n">${virg(av.nota)}<small>/10</small></span></h4>
        <div class="row" style="gap:6px;flex-wrap:wrap"><span class="pill ${REC[av.rec] ? REC[av.rec][0] : ''}">${esc(REC[av.rec] ? REC[av.rec][1] : '')}</span>${ch ? `<span class="pill">${esc(ch[1])}</span>` : ''}</div>
        <div class="dt27-it">${(av.itens || []).map(x => `<span>${esc(x.t)}: <b>${x.n}</b>/5</span>`).join('')}</div>${av.obs ? `<p style="margin:4px 0 0;white-space:pre-wrap">${esc(av.obs)}</p>` : ''}<p class="hint" style="margin:6px 0 0">${esc(av.por || '')} · ${fdt(av.em)}</p></div>`; }).join('');
  }
  function fichaDT(id, aba) {
    const m = $('#modal-root .modal'), a = S.d.apps.find(x => x.id === id); if (!m || !a) return; const body = $('#cd-body', m);
    if (body && ['resumo', 'ent', 'aval'].includes(aba) && !$('#dt27-fp', body)) { const h = painelFicha(a); if (h) { body.insertAdjacentHTML('afterbegin', `<div id="dt27-fp">${h}</div>`); $$('[data-dtav]', body).forEach(b => b.onclick = () => avaliar(S.d.ent.find(x => x.id === b.dataset.dtav))); } }
    const f = $('.modal-f', m); if (f && ed() && !final(a) && !$('#dt27-fb', m)) { const html = `<button class="btn sec" id="dt27-fb">${ic('loja', 16)} Dia de teste na loja</button>`, menu = $('.p21-menu', f);
      if (menu) menu.insertAdjacentHTML('beforeend', html); else f.insertAdjacentHTML('afterbegin', html); $('#dt27-fb', m).onclick = () => marcar(a); }
  }
  if (typeof abrirCand === 'function') { const _ac = abrirCand; abrirCand = function (id, aba) { const r = _ac.apply(this, arguments); try { fichaDT(id, aba || 'resumo'); } catch (e) { console.warn(e); } return r; }; }

  /* ================= Minha loja (gerente) ================= */
  function painelGerente(el) {
    if ($('#dt27-g', el)) return; const hoje0 = new Date(); hoje0.setHours(0, 0, 0, 0);
    const l = meusTestes().filter(e => !avDe(e) && new Date(e.inicio) >= addD(hoje0, -7)).sort((a, b) => a.inicio.localeCompare(b.inicio));
    const feitos = meusTestes().filter(e => avDe(e)).sort((a, b) => String(avDe(b).em).localeCompare(String(avDe(a).em))).slice(0, 4);
    if (!l.length && !feitos.length) return;
    const card = e => { const av = avDe(e), ini = new Date(e.inicio), hoje = iso(ini) === iso(); return `<div class="dt27-gc"><span class="av" style="--h:${hueNome(e.candNome)}" aria-hidden="true">${esc(iniciaisN(e.candNome))}</span><div class="t"><b>${esc(e.candNome || '')}</b><span>${esc(e.vagaTitulo || '')} · ${hoje ? 'hoje' : fd(e.inicio)}, ${hhmm(ini)}${e.diaTeste && e.diaTeste.fim ? ` às ${hhmm(new Date(e.diaTeste.fim))}` : ''}</span></div>${av ? `<span class="pill ${av.chegada === 'faltou' ? 'bad' : 'ok'}">${av.chegada === 'faltou' ? 'Não veio' : `Nota ${virg(av.nota)}`}</span><button class="btn ghost sm" data-dtg="${e.id}">Ver</button>` : `<button class="btn sm" data-dtg="${e.id}">${ic('check', 14)} Avaliar</button>`}</div>`; };
    const h = `<section class="panel" id="dt27-g"><h2 style="margin-bottom:4px;display:flex;align-items:center;gap:8px">${ic('loja', 20)} Dia de teste na loja</h2><p class="hint" style="margin:0 0 10px">Avalie quem veio passar algumas horas na loja. É rápido: um toque em cada item.</p>
      <div class="dt27-gl">${l.map(card).join('') || '<p class="hint" style="margin:0">Nenhum dia de teste para avaliar agora.</p>'}</div>${feitos.length ? `<h3 style="margin:14px 0 8px;font-size:14px">Já avaliados</h3><div class="dt27-gl">${feitos.map(card).join('')}</div>` : ''}</section>`;
    const hero = $('.gl-hero', el); if (hero) hero.insertAdjacentHTML('afterend', h); else el.insertAdjacentHTML('afterbegin', h);
    $$('[data-dtg]', el).forEach(b => b.onclick = () => avaliar(S.d.ent.find(x => x.id === b.dataset.dtg)));
  }
  if (typeof vGerente === 'function') { const _vg = vGerente; vGerente = function (el) { const r = _vg.apply(this, arguments); try { painelGerente(el); } catch (e) { console.warn(e); } return r; }; }

  /* ================= Entrevistas: marca o dia de teste e abre o checklist ================= */
  function entExtras(el) {
    if (!el || S.view !== 'ent') return;
    if (ed() && !$('#dt27-eb', el)) { const ref = $('#n21-eg', el) || $('#de-b', el); const h = `<button class="btn sec" id="dt27-eb">${ic('loja', 16)} Dia de teste na loja</button>`; if (ref) ref.insertAdjacentHTML('beforebegin', h); else el.insertAdjacentHTML('afterbegin', `<div class="row" style="margin-bottom:12px;justify-content:flex-end">${h}</div>`); $('#dt27-eb', el).onclick = () => marcar(); }
    S.d.ent.filter(e => e.diaTeste).forEach(e => { $$(`[data-av="${e.id}"],[data-rot="${e.id}"]`, el).forEach(b => { const li = b.closest('li,tr,.card,.ev'); if (!li || li.dataset.dt27) return; li.dataset.dt27 = '1';
      const t = $('.t > div, b', li); if (t) t.insertAdjacentHTML('beforeend', `<span class="dt27-pill">${ic('loja', 12)} Dia de teste</span>`);
      const rot = $(`[data-rot="${e.id}"]`, li); if (rot) rot.style.display = 'none';
      const av = $(`[data-av="${e.id}"]`, li); if (av) { const n = av.cloneNode(true); n.removeAttribute('data-av'); n.dataset.dtav = e.id; n.textContent = avDe(e) ? 'Ver checklist' : 'Checklist'; av.replaceWith(n); n.onclick = ev => { ev.stopPropagation(); avaliar(e); }; } }); });
  }
  if (typeof vEnt === 'function') { const _ve = vEnt; vEnt = function (el) { const r = _ve.apply(this, arguments); try { entExtras(el); } catch (e) { console.warn(e); } return r; }; }
  { const _rd = render; render = function () { const r = _rd.apply(this, arguments); try { if (S.view === 'ent') entExtras($('#view')); } catch (e) { console.warn(e); } return r; }; }
  setTimeout(() => { try { if (S.me) render(); } catch (e) { } }, 0);
})();
