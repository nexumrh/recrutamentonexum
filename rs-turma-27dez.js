/* =====================================================================
   NEXUM Recrutamento: avaliação rápida da entrevista em grupo (27/12/2026)
   Na entrevista em grupo (por vídeo ou dinâmica presencial na loja), cada
   candidato aparece num cartão com notas de 1 toque (comunicação, postura e
   vendas, e outros critérios se quiser) e um campo de observação. Salva sozinho.
   No fim, o botão Ranking mostra a turma em ordem de nota.
   Também marca dinâmica em grupo presencial com até 12 candidatos.
   Dados: priv/{candidatura}.turma[grupoId][uidDeQuemAvaliou] = { n, obs, media, por, em }
   (só a equipe lê); os critérios ficam em turmaCrit nas entrevistas do grupo.
   Não precisa de regra nova no Firebase.
   Para voltar como era: apague a linha <script src="rs-turma-27dez.js..."> do index.html.
   ===================================================================== */
(function () {
  'use strict';
  if (typeof S === 'undefined' || typeof render !== 'function' || typeof modal !== 'function') return;
  const SV = (d, w = 18) => `<svg viewBox="0 0 24 24" width="${w}" height="${w}" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const IC = {
    grupo: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><path d="M16 4.5a3.5 3.5 0 0 1 0 7M18 14.5a6.5 6.5 0 0 1 3.5 5.5"/>',
    rank: '<path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0z"/><path d="M17 5h3v2a3 3 0 0 1-3 3M7 5H4v2a3 3 0 0 0 3 3"/>',
    cartoes: '<rect x="3" y="4" width="8" height="7" rx="1.5"/><rect x="13" y="4" width="8" height="7" rx="1.5"/><rect x="3" y="13" width="8" height="7" rx="1.5"/><rect x="13" y="13" width="8" height="7" rx="1.5"/>',
    x: '<path d="M18 6 6 18M6 6l12 12"/>', mais: '<path d="M12 5v14M5 12h14"/>', ok: '<path d="M20 6 9 17l-5-5"/>', imp: '<path d="M6 9V3h12v6"/><rect x="3" y="9" width="18" height="8" rx="2"/><path d="M6 14h12v7H6z"/>'
  };
  const ic = (k, w) => SV(IC[k] || '', w);
  const ed = () => typeof ehEditor === 'function' && ehEditor();
  const equipe = () => !!(S.me && S.me.role);
  const virg = n => n == null ? '—' : (Math.round(n * 10) / 10).toFixed(1).replace('.', ',');
  const CRIT_PADRAO = ['Comunicação', 'Postura', 'Vendas'];
  const CRIT_SUG = ['Trabalho em equipe', 'Iniciativa', 'Liderança', 'Simpatia', 'Argumentação'];

  const css = `
.tm27-ov{position:fixed;inset:0;z-index:2147483000;background:var(--bg,#F3F5FA);display:flex;flex-direction:column;color:var(--ink,#14203D)}
html[data-tema=escuro] .tm27-ov{background:#0E1424;color:#E6EAF5}
.tm27-hd{display:flex;align-items:center;gap:10px;padding:12px 16px;border-bottom:1px solid var(--line);background:var(--card,#fff);flex-wrap:wrap}
.tm27-hd .t{flex:1;min-width:180px}.tm27-hd .t b{display:block;font-size:16px}.tm27-hd .t span{font-size:13px;color:var(--ink3)}
.tm27-sw{display:flex;border:1px solid var(--line);border-radius:10px;overflow:hidden}.tm27-sw button{border:0;background:transparent;color:inherit;font:inherit;font-size:14px;padding:8px 12px;display:flex;align-items:center;gap:6px;cursor:pointer}.tm27-sw button.on{background:var(--pri);color:#fff}
.tm27-bd{flex:1;overflow:auto;padding:16px}
.tm27-cr{display:flex;gap:6px;flex-wrap:wrap;align-items:center;margin:0 0 14px;font-size:13px}.tm27-cr .c{display:inline-flex;align-items:center;gap:4px;border:1px solid var(--line);border-radius:999px;padding:4px 6px 4px 10px;background:var(--card,#fff)}
.tm27-cr .c button{border:0;background:transparent;color:var(--ink3);cursor:pointer;padding:0 2px;display:flex}
.tm27-g{display:grid;grid-template-columns:repeat(auto-fill,minmax(290px,1fr));gap:12px}
.tm27-c{border:1px solid var(--line);border-radius:16px;background:var(--card,#fff);padding:14px;display:flex;flex-direction:column;gap:10px}
.tm27-c .h{display:flex;align-items:center;gap:10px}.tm27-c .h .t{flex:1;min-width:0}.tm27-c .h .t b{display:block}.tm27-c .h .t span{font-size:12px;color:var(--ink3)}
.tm27-c .md{font-weight:700;font-size:20px;color:var(--pri);min-width:40px;text-align:right}
.tm27-k b{display:block;font-size:13px;font-weight:600;margin-bottom:4px}
.tm27-k .es{display:grid;grid-template-columns:repeat(5,1fr);gap:5px}
.tm27-k .es button{border:1px solid var(--line);border-radius:10px;background:var(--card,#fff);color:inherit;font:inherit;font-weight:700;font-size:16px;min-height:44px;cursor:pointer}
.tm27-k .es button.on{background:var(--pri);border-color:var(--pri);color:#fff}
.tm27-c textarea{min-height:58px;font-size:14px}
.tm27-sv{font-size:12px;color:var(--ink3);min-height:16px}
.tm27-rk{display:grid;gap:8px;max-width:860px;margin:0 auto}
.tm27-rr{display:grid;grid-template-columns:44px 1fr auto;gap:12px;align-items:center;border:1px solid var(--line);border-radius:14px;background:var(--card,#fff);padding:12px 14px}
.tm27-rr .p{width:36px;height:36px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-weight:700;background:var(--line2)}
.tm27-rr.r1 .p{background:#FEF0C7;color:#93370D}.tm27-rr.r2 .p{background:#EAECF0;color:#344054}.tm27-rr.r3 .p{background:#F9DBAF;color:#7E2410}
.tm27-rr .t b{display:block}.tm27-rr .t span{font-size:12px;color:var(--ink3)}.tm27-rr .t p{margin:4px 0 0;font-size:13px}
.tm27-rr .n{text-align:right}.tm27-rr .n b{display:block;font-size:22px;color:var(--pri)}.tm27-rr .n span{font-size:12px;color:var(--ink3)}
.tm27-pf{border:1px solid var(--line);border-radius:14px;padding:12px 14px;margin:0 0 12px}
@media print{body>*:not(.tm27-ov){display:none!important}.tm27-ov{position:static}.tm27-hd .tm27-sw,.tm27-hd button{display:none!important}}`;
  if (!document.getElementById('tm27-css')) document.head.insertAdjacentHTML('beforeend', `<style id="tm27-css">${css}</style>`);

  const entsDo = gid => S.d.ent.filter(e => e.grupoId === gid && e.status !== 'cancelada');
  const turmas = () => { const g = {}; S.d.ent.filter(e => e.grupoId && e.status !== 'cancelada').forEach(e => { (g[e.grupoId] = g[e.grupoId] || []).push(e); }); return Object.entries(g).map(([gid, l]) => ({ gid, l, inicio: l[0].inicio, vaga: l[0].vagaTitulo || '' })).sort((a, b) => String(b.inicio).localeCompare(String(a.inicio))); };
  const critDe = gid => { const e = entsDo(gid).find(x => Array.isArray(x.turmaCrit) && x.turmaCrit.length); return e ? e.turmaCrit : CRIT_PADRAO; };
  const avsDe = (appId, gid) => ((privDe(appId).turma || {})[gid]) || {};
  const mediaDe = (n, crit) => { const v = crit.map(c => +n[c]).filter(x => x > 0); return v.length ? v.reduce((s, x) => s + x, 0) / v.length : null; };
  function resultado(gid) {
    const crit = critDe(gid);
    return entsDo(gid).map(e => { const avs = Object.values(avsDe(e.appId, gid)), ms = avs.map(a => mediaDe(a.n || {}, crit)).filter(x => x != null);
      const porCrit = Object.fromEntries(crit.map(c => { const v = avs.map(a => +((a.n || {})[c])).filter(x => x > 0); return [c, v.length ? v.reduce((s, x) => s + x, 0) / v.length : null]; }));
      return { e, media: ms.length ? ms.reduce((s, x) => s + x, 0) / ms.length : null, porCrit, avs }; })
      .sort((a, b) => (b.media ?? -1) - (a.media ?? -1) || String(a.e.candNome).localeCompare(String(b.e.candNome)));
  }
  window.rankingTurma27 = resultado;

  /* ================= quadro da turma ================= */
  let unsub = null;
  function quadro(gid, modo = 'cartoes') {
    const l = entsDo(gid); if (!l.length) return toast('Turma não encontrada.', true);
    fechar(); const ov = document.createElement('div'); ov.className = 'tm27-ov'; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true'); ov.setAttribute('aria-label', 'Avaliação da turma'); document.body.appendChild(ov);
    const e0 = l[0], quando = `${new Date(e0.inicio).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' })} às ${fhm(e0.inicio)}`;
    const pend = {}; let estado = modo;
    const salvar = (appId, campo, valor) => { const k = appId; pend[k] = pend[k] || {}; if (campo === 'obs') pend[k].obs = valor; else pend[k][campo] = valor; const sv = $(`[data-sv="${appId}"]`, ov); if (sv) sv.textContent = 'Salvando…';
      clearTimeout(pend[k]._t); pend[k]._t = setTimeout(async () => { const ant = avsDe(appId, gid)[S.user.uid] || {}, n = { ...(ant.n || {}) }; Object.entries(pend[k]).forEach(([c, v]) => { if (c !== 'obs' && c !== '_t') n[c] = v; });
        const d = { n, obs: pend[k].obs != null ? String(pend[k].obs).slice(0, 800) : (ant.obs || ''), media: mediaDe(n, critDe(gid)), por: S.me.nome, em: agora() }; delete pend[k];
        try { await sub(S.eid, 'priv').doc(appId).set({ turma: { [gid]: { [S.user.uid]: d } } }, { merge: true }); const p = S.d.priv.find(x => x.id === appId); if (p) { p.turma = p.turma || {}; p.turma[gid] = { ...(p.turma[gid] || {}), [S.user.uid]: d }; } else S.d.priv.push({ id: appId, turma: { [gid]: { [S.user.uid]: d } } });
          const s2 = $(`[data-sv="${appId}"]`, ov); if (s2) s2.textContent = 'Salvo'; const md = $(`[data-md="${appId}"]`, ov); if (md) md.textContent = virg(d.media); }
        catch (er) { const s2 = $(`[data-sv="${appId}"]`, ov); if (s2) s2.textContent = 'Não salvou'; toast(msgErro(er), true); } }, 500); };
    const desenha = () => {
      const crit = critDe(gid), ls = entsDo(gid), r = resultado(gid);
      ov.innerHTML = `<div class="tm27-hd"><span class="av" style="--h:210" aria-hidden="true">${ic('grupo', 18)}</span><div class="t"><b>Entrevista em grupo · ${esc(e0.vagaTitulo || '')}</b><span>${ls.length} candidatos · ${quando} · ${e0.tipo === 'video' ? 'por vídeo' : esc(e0.local || 'presencial')}</span></div>
        <div class="tm27-sw" role="tablist"><button type="button" data-md27="cartoes" class="${estado === 'cartoes' ? 'on' : ''}">${ic('cartoes', 16)} Notas</button><button type="button" data-md27="rank" class="${estado === 'rank' ? 'on' : ''}">${ic('rank', 16)} Ranking</button></div>
        ${estado === 'rank' ? `<button class="btn sec sm" id="tm27-pr">${ic('imp', 15)} Imprimir</button>` : ''}<button class="btn ghost sm" id="tm27-x" aria-label="Fechar">${ic('x', 18)} Fechar</button></div><div class="tm27-bd">${estado === 'rank' ? rank(r, crit) : cartoes(ls, crit)}</div>`;
      $('#tm27-x', ov).onclick = fechar; $$('[data-md27]', ov).forEach(b => b.onclick = () => { estado = b.dataset.md27; desenha(); });
      const pr = $('#tm27-pr', ov); if (pr) pr.onclick = () => window.print();
      $$('[data-ab27]', ov).forEach(b => b.onclick = () => { fechar(); abrirCand(b.dataset.ab27); });
      if (estado !== 'cartoes') return;
      $$('[data-nt]', ov).forEach(b => b.onclick = () => { const [appId, c] = b.dataset.nt.split('|'), v = +b.dataset.v, grupo = b.parentElement, ja = b.classList.contains('on');
        $$('button', grupo).forEach(x => { x.classList.remove('on'); x.setAttribute('aria-checked', 'false'); }); if (!ja) { b.classList.add('on'); b.setAttribute('aria-checked', 'true'); } salvar(appId, c, ja ? 0 : v); });
      $$('[data-ob]', ov).forEach(t => t.oninput = () => salvar(t.dataset.ob, 'obs', t.value));
      $$('[data-cx]', ov).forEach(b => b.onclick = () => criterios(gid, crit.filter(c => c !== b.dataset.cx)).then(desenha));
      const ad = $('#tm27-ad', ov); if (ad) ad.onchange = async () => { const v = ad.value === '__outro' ? ((await nxPrompt('Nome do critério:', '')) || '').trim().slice(0, 30) : ad.value; ad.value = ''; if (v && !crit.includes(v)) { await criterios(gid, [...crit, v]); desenha(); } };
    };
    const cartoes = (ls, crit) => `<div class="tm27-cr"><span class="hint">Critérios:</span>${crit.map(c => `<span class="c">${esc(c)}${crit.length > 1 ? `<button type="button" data-cx="${esc(c)}" aria-label="Tirar ${esc(c)}">${ic('x', 13)}</button>` : ''}</span>`).join('')}${crit.length < 6 ? `<select class="inp" id="tm27-ad" style="width:auto;padding:4px 8px;font-size:13px" aria-label="Acrescentar critério"><option value="">+ critério</option>${CRIT_SUG.filter(c => !crit.includes(c)).map(c => `<option>${esc(c)}</option>`).join('')}<option value="__outro">Outro…</option></select>` : ''}<span class="hint" style="margin-left:auto">Toque de novo na nota para tirar. Salva sozinho.</span></div>
      <div class="tm27-g">${ls.map(e => { const a = S.d.apps.find(x => x.id === e.appId) || { perfil: {} }, meu = avsDe(e.appId, gid)[S.user.uid] || {}, n = meu.n || {}, nome = (typeof nomeVis === 'function' && a.id ? nomeVis(a) : e.candNome) || e.candNome;
        return `<div class="tm27-c"><div class="h"><span class="av" style="--h:${hueNome(nome)}" aria-hidden="true">${esc(iniciaisN(nome))}</span><div class="t"><b>${esc(nome)}</b><span>${esc(a.perfil.cidade || '')}${a.id ? ` · <button type="button" class="btn ghost sm" style="padding:0 4px;min-height:0" data-ab27="${a.id}">Ficha</button>` : ''}</span></div><span class="md" data-md="${e.appId}" title="Sua média">${virg(mediaDe(n, crit))}</span></div>
          ${crit.map(c => `<div class="tm27-k"><b>${esc(c)}</b><div class="es" role="radiogroup" aria-label="${esc(c)} de ${esc(nome)}">${[1, 2, 3, 4, 5].map(v => `<button type="button" role="radio" aria-checked="${+n[c] === v}" class="${+n[c] === v ? 'on' : ''}" data-nt="${e.appId}|${esc(c)}" data-v="${v}">${v}</button>`).join('')}</div></div>`).join('')}
          <textarea class="inp" data-ob="${e.appId}" placeholder="Observação: o que chamou a atenção" aria-label="Observação sobre ${esc(nome)}">${esc(meu.obs || '')}</textarea><div class="tm27-sv" data-sv="${e.appId}" aria-live="polite"></div></div>`; }).join('')}</div>`;
    const rank = (r, crit) => { const com = r.filter(x => x.media != null);
      return `<div class="tm27-rk">${!com.length ? '<div class="panel empty"><b>Ninguém foi avaliado ainda</b>Dê as notas em Notas e o ranking aparece aqui.</div>' : ''}${r.map((x, i) => { const a = S.d.apps.find(y => y.id === x.e.appId) || { perfil: {} }, nome = (typeof nomeVis === 'function' && a.id ? nomeVis(a) : x.e.candNome) || x.e.candNome, pos = x.media != null ? com.indexOf(x) + 1 : null, obs = x.avs.map(v => v.obs).filter(Boolean);
        return `<div class="tm27-rr ${pos && pos <= 3 ? 'r' + pos : ''}"><span class="p">${pos ? pos + 'º' : '—'}</span><div class="t"><b>${esc(nome)}</b><span>${crit.map(c => `${esc(c)} ${virg(x.porCrit[c])}`).join(' · ')}${x.avs.length > 1 ? ` · ${x.avs.length} avaliadores` : ''}</span>${obs.length ? `<p>${esc(obs.join(' / ')).slice(0, 300)}</p>` : ''}</div><div class="n"><b>${virg(x.media)}</b><span>de 5</span>${a.id ? `<div><button type="button" class="btn ghost sm" data-ab27="${a.id}">Ficha</button></div>` : ''}</div></div>`; }).join('')}</div>`; };
    desenha();
    const onKey = ev => { if (ev.key === 'Escape' && document.body.contains(ov)) fechar(); }; document.addEventListener('keydown', onKey); ov._k = onKey;
  }
  function fechar() { const o = $('.tm27-ov'); if (o) { if (o._k) document.removeEventListener('keydown', o._k); o.remove(); } if (unsub) { unsub(); unsub = null; } }
  async function criterios(gid, lista) { try { for (const e of entsDo(gid)) { await sub(S.eid, 'entrevistas').doc(e.id).update({ turmaCrit: lista }); e.turmaCrit = lista; } } catch (er) { toast(msgErro(er), true); } }
  window.quadroTurma27 = quadro;

  /* ================= escolher a turma ================= */
  function escolher() {
    const l = turmas();
    modal('Avaliação rápida da turma', `<p class="hint" style="margin-top:0">Notas de 1 toque para cada candidato da entrevista em grupo e, no fim, o ranking da turma.</p>${l.length ? `<ul class="list">${l.slice(0, 20).map(t => { const n = t.l.filter(e => Object.keys(avsDe(e.appId, t.gid)).length).length; return `<li><span class="av" style="--h:210" aria-hidden="true">${ic('grupo', 16)}</span><div class="t"><div><b>${esc(t.vaga)}</b> · ${t.l.length} candidatos</div><div>${fdt(t.inicio)} · ${t.l[0].tipo === 'video' ? 'por vídeo' : esc(t.l[0].local || 'presencial')}${n ? ` · ${n} avaliado(s)` : ''}</div></div><button class="btn sm" data-tg="${t.gid}">Avaliar</button><button class="btn ghost sm" data-tr="${t.gid}">Ranking</button></li>`; }).join('')}</ul>` : '<div class="panel empty"><b>Nenhuma entrevista em grupo ainda</b>Marque uma por vídeo (até 3 candidatos) ou uma dinâmica presencial na loja (até 12).</div>'}`,
      { size: 'lg', foot: `<button class="btn sec" data-close>Fechar</button>${ed() ? `<button class="btn" id="tm27-nv">${ic('mais', 15)} Dinâmica em grupo na loja</button>` : ''}`, onMount: m => {
        $$('[data-tg]', m).forEach(b => b.onclick = () => { closeModal(); quadro(b.dataset.tg); }); $$('[data-tr]', m).forEach(b => b.onclick = () => { closeModal(); quadro(b.dataset.tr, 'rank'); });
        const nv = $('#tm27-nv', m); if (nv) nv.onclick = () => dinamica(); } });
  }
  window.turmas27 = escolher;

  /* ================= dinâmica presencial (até 12 candidatos) ================= */
  function dinamica(vid) {
    if (!ed()) return; const vagas = S.d.vagas.filter(v => v.status !== 'fechada'); if (!vagas.length) return toast('Abra uma vaga primeiro.', true);
    const us = S.d.users.filter(u => u.ativo !== false), lojas = (S.d.lojas || []).slice().sort((a, b) => String(a.nome).localeCompare(String(b.nome)));
    modal('Dinâmica em grupo na loja', `<p class="hint" style="margin-top:0">Vários candidatos ao mesmo tempo, presencialmente. Durante a dinâmica você dá as notas de 1 toque em cada um e vê o ranking no fim.</p>
      <div class="grid"><div class="fld full"><label for="dn-v">Vaga</label><select class="inp" id="dn-v">${opts(vagas.map(v => [v.id, v.titulo + (v.loja ? ' · ' + v.loja : '')]), vid || S.vagaSel || vagas[0].id)}</select></div>
      <div class="fld"><label for="dn-d">Dia</label><input class="inp" type="date" id="dn-d" min="${iso()}" value="${iso(addD(new Date(), 1))}"></div><div class="fld"><label for="dn-h">Hora</label><input class="inp" type="time" id="dn-h" value="09:00"></div>
      <div class="fld"><label for="dn-du">Duração</label><select class="inp" id="dn-du">${opts([[60, '1 hora'], [90, '1h30'], [120, '2 horas'], [180, '3 horas']], 90)}</select></div>
      <div class="fld"><label for="dn-l">Onde</label>${lojas.length ? `<select class="inp" id="dn-l">${opts(lojas.map(l => [l.id, l.nome]), lojas[0].id)}</select>` : '<input class="inp" id="dn-lt" placeholder="Nome da loja ou do local">'}</div>
      <div class="fld full"><span class="lbl">Quem conduz</span><select class="inp" id="dn-u">${opts(us.map(u => [u.id, u.nome]), S.user.uid)}</select></div>
      <div class="fld full"><span class="lbl">Critérios das notas</span><div class="row" style="gap:6px 14px">${[...CRIT_PADRAO, ...CRIT_SUG].map((c, i) => `<label class="row hint" style="gap:5px"><input type="checkbox" data-dc value="${esc(c)}" ${i < 3 ? 'checked' : ''}> ${esc(c)}</label>`).join('')}</div></div></div>
      <h3 style="margin:14px 0 8px">Candidatos (de 2 a 12)</h3><div id="dn-c"></div>
      <label class="row hint" style="gap:6px;margin-top:10px" id="dn-ew"><input type="checkbox" id="dn-e"> Colocar o endereço do local na mensagem aos candidatos (só vai se você marcar)</label>`,
      { size: 'lg', foot: '<button class="btn sec" data-close>Cancelar</button><button class="btn" id="dn-ok">Marcar a dinâmica</button>', onMount: m => {
        const loja = () => { const s = $('#dn-l', m); return s ? lojas.find(l => l.id === s.value) : { nome: $('#dn-lt', m).value.trim() }; };
        const ew = () => { const l = loja(); $('#dn-ew', m).style.display = l && l.endereco ? '' : 'none'; }; const sl = $('#dn-l', m); if (sl) sl.onchange = ew; ew();
        const lista = () => { const l = S.d.apps.filter(a => a.vagaId === $('#dn-v', m).value && !final(a) && !a.anonimizado); $('#dn-c', m).innerHTML = l.length ? `<ul class="list">${l.map(a => `<li><label class="row" style="gap:10px;flex:1;cursor:pointer"><input type="checkbox" data-dn="${a.id}"><span class="av" style="--h:${hueNome(a.perfil.nome)}" aria-hidden="true">${esc(iniciaisN(a.perfil.nome))}</span><span class="t"><span style="display:block;font-weight:600">${esc(a.perfil.nome)}</span><span class="hint">${esc(ETAPA[etapaV(a)] || '')}${a.perfil.cidade ? ' · ' + esc(a.perfil.cidade) : ''}</span></span></label></li>`).join('')}</ul>` : '<p class="hint">Ninguém em andamento nesta vaga.</p>';
          $$('[data-dn]', m).forEach(i => i.onchange = () => { if ($$('[data-dn]:checked', m).length > 12) { i.checked = false; toast('No máximo 12 candidatos.', true); } }); };
        $('#dn-v', m).onchange = lista; lista();
        $('#dn-ok', m).onclick = async () => {
          const sel = $$('[data-dn]:checked', m).map(i => S.d.apps.find(a => a.id === i.dataset.dn)).filter(Boolean); if (sel.length < 2) return toast('Escolha pelo menos 2 candidatos.', true);
          const d = $('#dn-d', m).value, h = $('#dn-h', m).value; if (!d || !h) return toast('Informe dia e hora.', true); const ini = new Date(`${d}T${h}:00`); if (ini < new Date()) return toast('Escolha um horário no futuro.', true);
          const l = loja() || {}; if (!l.nome) return toast('Informe o local.', true); const crit = $$('[data-dc]:checked', m).map(i => i.value).slice(0, 6); if (!crit.length) return toast('Escolha pelo menos um critério.', true);
          const v = vagaDe($('#dn-v', m).value), gid = uid(10), ent = $('#dn-u', m).value, du = +$('#dn-du', m).value, end = $('#dn-e', m).checked && l.endereco, b = $('#dn-ok', m); b.disabled = true;
          try { for (const a of sel) await sub(S.eid, 'entrevistas').add({ appId: a.id, candUid: a.candUid, vagaId: a.vagaId, candNome: a.perfil.nome, vagaTitulo: v.titulo, inicio: ini.toISOString(), duracao: du, tipo: 'presencial', local: end ? `${l.nome} - ${l.endereco}` : l.nome, entrevistadores: [ent], roteiroId: '', status: 'agendada', grupoId: gid, grupo: sel.map(x => ({ appId: x.id, nome: primeiro(x.perfil.nome) })), turmaCrit: crit, dinamica: true, criadoEm: agora(), atualizadoEm: agora(), por: S.me.nome });
            for (const a of sel) { const t = `Olá, ${primeiro(a.perfil.nome)}! Você foi chamado(a) para uma dinâmica em grupo para a vaga de ${v.titulo}, presencial, na ${l.nome}, em ${fdt(ini.toISOString())}. Leva cerca de ${du >= 120 ? du / 60 + ' horas' : du === 90 ? '1 hora e meia' : '1 hora'}.${end ? `\nEndereço: ${l.endereco}` : ''}\nChegue uns 10 minutos antes e traga um documento com foto. Confirme pelo portal, por favor.`;
              const u = { mensagens: [...(a.mensagens || []), { de: 'rh', t, por: S.me.nome, em: agora() }], historico: [...(a.historico || []), { t: `Dinâmica em grupo na ${l.nome} marcada para ${fdt(ini.toISOString())}`, em: agora(), por: S.me.nome }], atualizadoEm: agora() };
              if (['inscrito', 'triagem', 'teste'].includes(a.etapa)) { u.etapa = 'entrevista'; u.etapaRot = ''; } if (end) u.enderecoEnviado = { em: agora(), por: S.me.nome, loja: l.nome };
              await sub(S.eid, 'apps').doc(a.id).update(u); }
            log(`Marcou dinâmica em grupo de ${v.titulo} com ${sel.length} candidatos`); closeModal(); toast('Dinâmica marcada. Cada candidato vê no portal.'); }
          catch (er) { b.disabled = false; toast(msgErro(er), true); } };
      } });
  }
  window.dinamica27 = dinamica;

  /* ================= ficha: posição na turma ================= */
  function fichaTurma(id, aba) {
    const m = $('#modal-root .modal'), body = m && $('#cd-body', m); if (!body || !['resumo', 'ent', 'aval'].includes(aba) || $('#tm27-fp', body)) return;
    const pv = privDe(id).turma || {}, h = Object.keys(pv).map(gid => { const r = resultado(gid), com = r.filter(x => x.media != null), x = r.find(y => y.e.appId === id); if (!x || x.media == null) return '';
      const obs = x.avs.map(v => v.obs).filter(Boolean); return `<div class="tm27-pf"><div class="row" style="gap:8px"><b style="flex:1;display:flex;align-items:center;gap:8px">${ic('grupo', 16)} Entrevista em grupo · ${esc(x.e.vagaTitulo || '')}</b><span class="pill ok">${com.indexOf(x) + 1}º de ${r.length}</span><b style="color:var(--pri);font-size:18px">${virg(x.media)}</b></div><p class="hint" style="margin:4px 0 0">${Object.entries(x.porCrit).map(([c, v]) => `${esc(c)} ${virg(v)}`).join(' · ')} · ${fd(x.e.inicio)}</p>${obs.length ? `<p style="margin:6px 0 0">${esc(obs.join(' / '))}</p>` : ''}<button type="button" class="btn ghost sm" style="margin-top:6px" data-trk="${gid}">Ver o ranking da turma</button></div>`; }).join('');
    if (h) { body.insertAdjacentHTML('afterbegin', `<div id="tm27-fp">${h}</div>`); $$('[data-trk]', body).forEach(b => b.onclick = () => { closeModal(); quadro(b.dataset.trk, 'rank'); }); }
  }
  if (typeof abrirCand === 'function') { const _ac = abrirCand; abrirCand = function (id, aba) { const r = _ac.apply(this, arguments); try { fichaTurma(id, aba || 'resumo'); } catch (e) { console.warn(e); } return r; }; }

  /* ================= Entrevistas e sala de vídeo ================= */
  function entExtras(el) {
    if (!el || S.view !== 'ent' || !equipe()) return;
    if (!$('#tm27-eb', el)) { const ref = $('#n21-eg', el) || $('#de-b', el); const h = `<button class="btn sec" id="tm27-eb">${ic('rank', 16)} Avaliação da turma</button>`; if (ref) ref.insertAdjacentHTML('afterend', h); else el.insertAdjacentHTML('afterbegin', `<div class="row" style="margin-bottom:12px;justify-content:flex-end">${h}</div>`); $('#tm27-eb', el).onclick = escolher; }
    const vistos = new Set(); S.d.ent.filter(e => e.grupoId).forEach(e => { $$(`[data-av="${e.id}"],[data-ab="${e.appId}"]`, el).forEach(b => { const li = b.closest('li,tr'); if (!li || li.dataset.tm27 || !li.innerHTML.includes(e.id)) return; li.dataset.tm27 = '1';
      const x = document.createElement('button'); x.className = 'btn sec sm'; x.dataset.tm = e.grupoId; x.innerHTML = `${ic('grupo', 14)} Notas da turma`; x.onclick = ev => { ev.stopPropagation(); quadro(e.grupoId); }; b.before(x); vistos.add(e.grupoId); }); });
  }
  if (typeof vEnt === 'function') { const _ve = vEnt; vEnt = function (el) { const r = _ve.apply(this, arguments); try { entExtras(el); } catch (e) { console.warn(e); } return r; }; }
  { const _rd = render; render = function () { const r = _rd.apply(this, arguments); try { if (S.view === 'ent') entExtras($('#view')); } catch (e) { console.warn(e); } return r; }; }
  /* na sala de vídeo em grupo: botão para abrir o quadro por cima */
  new MutationObserver(() => { const bar = $('.sl-gsel'); if (!bar || $('[data-tm27s]', bar)) return; const sel = $('.sl-gs', bar), e = sel && S.d.ent.find(x => x.id === sel.value); if (!e || !e.grupoId) return;
    bar.insertAdjacentHTML('beforeend', `<button type="button" class="btn sec sm" data-tm27s="1" style="white-space:nowrap">${ic('rank', 14)} Notas rápidas</button>`); $('[data-tm27s]', bar).onclick = () => quadro(e.grupoId); }).observe(document.body, { childList: true, subtree: true });
  setTimeout(() => { try { if (S.me && S.view === 'ent') render(); } catch (e) { } }, 0);
})();
