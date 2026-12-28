/* =====================================================================
   NEXUM Recrutamento: resposta gentil para quem não passou (28/12/2026)
   Pedido dela (item 3 da lista do recrutador, "Faz todas"):
   - Quem é reprovado (ou fica de fora quando a vaga fecha) recebe uma
     mensagem educada, com um motivo geral, e o convite para outras vagas
     abertas que combinem com ele. Nunca vai o motivo interno, a nota ou
     o que a equipe escreveu.
   - Na janela de Reprovar o recrutador escolhe o modelo (o sistema já
     sugere um pelo motivo interno), marca as vagas do convite e pode
     mudar o texto antes de enviar. "Personalizar com a OLY" continua.
   - Configurações > Mensagens padrão > Retorno para quem não passou:
     modelos da empresa, modelo padrão, convite ligado ou não e o envio
     automático quando a vaga fecha (desligado de fábrica). Fica no campo
     retornoGentil do documento da empresa (só o administrador grava).
   - Nada sai sozinho para o candidato. A exceção é o que o recrutador
     liga: o envio automático quando a vaga fecha (vale só para vagas
     fechadas depois de ligar) e o retorno automático da pergunta
     eliminatória, que já existia e agora usa estes modelos.
   - O reprovado pode se candidatar de novo só a outras vagas (regra
     UMA_POR_VEZ): o convite nunca leva a mesma vaga nem uma vaga a que
     ele já se candidatou.
   O portal do candidato mostra as vagas do convite (rs-retorno-gentil-cand-28dez.js).
   Para voltar como era: apague a linha <script src="rs-retorno-gentil-28dez.js..."> do index.html.
   ===================================================================== */
(function () {
  'use strict';
  if (window.__rsRG28 || typeof S === 'undefined' || typeof decidir !== 'function' || typeof modal !== 'function' || typeof sub !== 'function') return;
  window.__rsRG28 = true;
  const E = v => esc(v == null ? '' : v);

  /* ---------- modelos ---------- */
  const MODELOS = {
    perfil: ['Seguimos com outro perfil', 'Olá, {nome}. Obrigado pelo seu tempo e pelo interesse na vaga de {vaga}. Depois de conhecer todos os candidatos, seguimos com um perfil mais próximo do que a vaga pede neste momento. Isso não apaga o que você mostrou no processo, e seus dados continuam no nosso banco de talentos.'],
    preenchida: ['Vaga preenchida', 'Olá, {nome}. Obrigado por participar do processo seletivo para {vaga}. As vagas desta seleção já foram preenchidas, por isso não vamos seguir com a sua candidatura desta vez. Gostamos de conhecer você, e seus dados continuam no nosso banco de talentos.'],
    horario: ['Horário ou disponibilidade', 'Olá, {nome}. Obrigado pelo interesse na vaga de {vaga}. Desta vez não vamos seguir, porque o horário e a disponibilidade da vaga não combinaram com o que você nos contou. Pode ser que outra vaga combine melhor com a sua rotina.'],
    experiencia: ['Mais experiência na função', 'Olá, {nome}. Obrigado por se candidatar para {vaga}. Para esta vaga, seguimos com pessoas com mais experiência na função. Continue se desenvolvendo: seus dados ficam no nosso banco de talentos e vamos lembrar de você.'],
    ausencia: ['Não foi possível conversar', 'Olá, {nome}. Sentimos a sua falta na entrevista para {vaga} e, como a seleção precisou seguir, não vamos continuar com a sua candidatura desta vez. Se aconteceu algum imprevisto, tudo bem: você pode se candidatar a outras vagas quando quiser.'],
    requisito: ['Requisito da vaga', 'Olá, {nome}. Obrigado pelo interesse na vaga de {vaga}. Pelas suas respostas, um dos requisitos da vaga não combina com o que você precisa agora, por isso não vamos seguir desta vez. Isso não impede você de participar de outras seleções.'],
    encerrada: ['Vaga encerrada', 'Olá, {nome}. Obrigado por se candidatar para {vaga}. O processo desta vaga foi encerrado e não vamos seguir com novas etapas. Agradecemos o seu interesse, e seus dados continuam no nosso banco de talentos.']
  };
  /* motivo interno -> modelo sugerido ('' = o padrão da empresa) */
  const POR_MOTIVO = { 'Experiência insuficiente para a vaga': 'experiencia', 'Disponibilidade de horário': 'horario', 'Vaga preenchida por outro candidato': 'preenchida', 'Não compareceu à entrevista': 'ausencia', 'Não atende requisito eliminatório': 'requisito' };

  const cfg = () => { const c = (S.emp && S.emp.retornoGentil) || {}; return { padrao: c.padrao || 'perfil', fechada: c.fechada || 'encerrada', convidar: c.convidar !== false, auto: !!c.auto, autoDesde: c.autoDesde || '', assinatura: c.assinatura !== false, modelos: c.modelos || {} }; };
  /* lista final: os prontos (com o texto que a empresa mudou) e os que a empresa criou */
  function lista(c = cfg()) {
    const out = Object.entries(MODELOS).map(([id, [nome, texto]]) => { const o = c.modelos[id] || {}; return { id, nome: o.nome || nome, texto: o.texto || texto, pronto: true, mudado: !!(o.nome || o.texto) }; });
    Object.entries(c.modelos).filter(([id, o]) => !MODELOS[id] && o && o.texto).forEach(([id, o]) => out.push({ id, nome: o.nome || 'Modelo da empresa', texto: o.texto, pronto: false }));
    return out;
  }
  const modelo = (id, c) => { const l = lista(c); return l.find(x => x.id === id) || l.find(x => x.id === (c || cfg()).padrao) || l[0]; };
  const sugerido = motivo => { const k = POR_MOTIVO[motivo]; return k && modelo(k) && modelo(k).id === k ? k : cfg().padrao; };
  const assinatura = () => `Equipe de recrutamento${S.emp && S.emp.nome ? ` · ${S.emp.nome}` : ''}`;
  /* LGPD: quando o texto fala do banco de talentos, diz por quanto tempo os dados ficam (Configurações > Empresa) */
  const guarda = t => t.replace(/banco de talentos(?! por \d)/i, `banco de talentos por ${(S.emp && S.emp.retencaoMeses) || 12} meses`);
  const preencher = (t, a, vaga) => guarda(String(t || '').replace(/\{(\w+)\}/g, (x, k) => ({ nome: primeiro(a.perfil && a.perfil.nome), vaga: vaga || '', empresa: (S.emp && S.emp.nome) || 'nossa empresa' })[k] ?? ''));

  /* ---------- vagas que combinam ---------- */
  const norm = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
  const PAL_FRACA = new Set(['de', 'da', 'do', 'e', 'a', 'o', 'em', 'para', 'com', 'temporario', 'temporaria', 'vaga', 'loja']);
  const palavras = s => norm(s).replace(/\(.*?\)/g, ' ').split(/[^a-z0-9]+/).filter(w => w.length > 2 && !PAL_FRACA.has(w));
  function combinam(a, max = 3) {
    const atual = vagaDe(a.vagaId), p = a.perfil || {}, cid = norm(p.cidade), hoje = iso();
    const ja = new Set((S.d.apps || []).filter(x => x.candUid && x.candUid === a.candUid).map(x => x.vagaId));
    const base = new Set([...palavras(atual.titulo || a.vagaTitulo), ...(p.habilidades || []).flatMap(palavras), ...(p.experiencias || []).flatMap(x => palavras(x && x.cargo))]);
    return (S.d.vagas || []).filter(v => v.id !== a.vagaId && v.status === 'aberta' && !ja.has(v.id) && (!v.prazo || v.prazo >= hoje)).map(v => {
      let s = 0; if (atual.area && v.area && norm(atual.area) === norm(v.area)) s += 3;
      const vc = [v.local, v.lojaCidade].map(norm).filter(Boolean); if (cid && vc.some(x => x.includes(cid) || cid.includes(x))) s += 2; if (/remoto/i.test(v.modalidade || '')) s += 1;
      s += Math.min(2, palavras(v.titulo).filter(w => base.has(w)).length);
      if (cid && vc.length && !vc.some(x => x.includes(cid) || cid.includes(x)) && !/remoto/i.test(v.modalidade || '')) s -= 1;
      return { v, s };
    }).filter(x => x.s >= 2).sort((x, y) => y.s - x.s || String(y.v.criadoEm || '').localeCompare(String(x.v.criadoEm || ''))).slice(0, max).map(x => x.v);
  }
  const lugar = v => v.lojaCidade || v.local || '';
  function blocoConvite(vs) {
    if (!vs.length) return `Quando abrirmos novas vagas, você pode se candidatar pelo nosso portal: ${linkPortal()}`;
    return `Temos outras vagas abertas que podem combinar com você:\n${vs.map(v => `• ${v.titulo}${lugar(v) ? ` (${lugar(v)})` : ''}: ${linkPortal(v.id)}`).join('\n')}\nVocê pode se candidatar direto pelo link.`;
  }
  /* texto final: modelo + convite + assinatura (o convite entra antes da assinatura) */
  function montar(base, vs, convidar) {
    let t = String(base || '').trim(); const sig = '\n\nEquipe de recrutamento'; let fim = '';
    const i = t.lastIndexOf(sig); if (i >= 0) { fim = t.slice(i); t = t.slice(0, i); } else if (cfg().assinatura) fim = `\n\n${assinatura()}`;
    return `${t}${convidar ? `\n\n${blocoConvite(vs)}` : ''}${fim}`.slice(0, 1500);
  }
  /* para os envios sem janela (lote, fim da vaga, pergunta eliminatória) */
  function textoPronto(a, idModelo, convidar = cfg().convidar) {
    const vaga = vagaDe(a.vagaId).titulo || a.vagaTitulo, m = modelo(idModelo), vs = convidar ? combinam(a) : [];
    return { t: montar(preencher(m.texto, a, vaga), vs, convidar), modelo: m.id, convites: vs.map(v => v.id) };
  }
  window.rsRetornoGentil = { lista, modelo, combinam, textoPronto, sugerido, autoFechadas: () => autoFechadas() };

  /* ---------- janela de Reprovar ---------- */
  function janela(a) {
    const vaga = vagaDe(a.vagaId).titulo || a.vagaTitulo, c = cfg(), vs = combinam(a), mot0 = MOTIVOS_REPROV[0];
    let mudouTexto = false, mudouModelo = false;
    modal(`Reprovar ${a.perfil.nome}`, `<div class="grid"><div class="fld"><label for="dc-mt">Motivo (interno)</label><select class="inp" id="dc-mt">${opts(MOTIVOS_REPROV.map(x => [x, x]), mot0)}</select><span class="hint">Só a equipe vê. Nunca vai para o candidato.</span></div>
      <div class="fld"><label for="rg-mod">Modelo da mensagem</label><select class="inp" id="rg-mod">${opts(lista().map(x => [x.id, x.nome]), sugerido(mot0))}</select><span class="hint">Motivo geral e educado. Trocar o modelo refaz o texto.</span></div></div>
      <div class="fld rg-cv"><label class="row" style="gap:8px;font-weight:600"><input type="checkbox" id="rg-cv" ${c.convidar ? 'checked' : ''}> Convidar para outras vagas abertas</label>
        ${vs.length ? `<div class="rg-vs">${vs.map(v => `<label class="row" style="gap:8px"><input type="checkbox" data-rgv="${E(v.id)}" checked><span>${E(v.titulo)}${lugar(v) ? ` <span class="hint">· ${E(lugar(v))}</span>` : ''}</span></label>`).join('')}</div>` : '<p class="hint" style="margin:4px 0 0 26px">Nenhuma vaga aberta combina agora. O convite leva o link do portal para as próximas vagas.</p>'}</div>
      <div class="fld"><label for="dc-m">Mensagem ao candidato</label><textarea class="inp" id="dc-m" style="min-height:190px"></textarea></div>
      <div class="row" style="margin-top:-4px;gap:8px;align-items:center">${typeof rs36Retorno === 'function' ? '<button type="button" class="btn sec sm" id="rg-ia">Personalizar com a OLY</button>' : ''}<button type="button" class="btn ghost sm" id="rg-rf">Refazer pelo modelo</button></div>
      <p class="hint">A mensagem aparece no portal do candidato${(() => { try { const k = avisoCanais(); return k.email !== false || k.whats !== false ? ' e sai também por e-mail e WhatsApp, como está em Configurações' : ''; } catch (e) { return ''; } })()}. O reprovado pode se candidatar a outras vagas, não a esta.</p>`,
      { size: 'lg', foot: '<button class="btn sec" data-close>Cancelar</button><button class="btn bad" id="dc-ok">Reprovar e enviar</button>', onMount: m => {
        const ta = $('#dc-m', m), sel = $('#rg-mod', m), mt = $('#dc-mt', m), cv = $('#rg-cv', m);
        const escolhidas = () => cv.checked ? vs.filter(v => { const x = m.querySelector(`[data-rgv="${CSS.escape(v.id)}"]`); return x && x.checked; }) : [];
        const refazer = () => { ta.value = montar(preencher(modelo(sel.value).texto, a, vaga), escolhidas(), cv.checked); mudouTexto = false; };
        /* muda só o pedaço do convite, sem perder o que a pessoa escreveu */
        const trocarConvite = () => {
          if (!mudouTexto) return refazer(); let t = ta.value; const ini = t.search(/\n\n(Temos outras vagas abertas|Quando abrirmos novas vagas)/);
          if (ini >= 0) { const resto = t.slice(ini + 2), fimC = resto.search(/\n\nEquipe de recrutamento/); t = t.slice(0, ini) + (fimC >= 0 ? resto.slice(fimC) : ''); }
          ta.value = montar(t, escolhidas(), cv.checked);
        };
        refazer();
        ta.addEventListener('input', () => { mudouTexto = true; });
        sel.onchange = () => { mudouModelo = true; refazer(); };
        mt.onchange = () => { if (!mudouModelo) { sel.value = sugerido(mt.value); if (!mudouTexto) refazer(); } };
        cv.onchange = trocarConvite; $$('[data-rgv]', m).forEach(x => x.onchange = trocarConvite);
        $('#rg-rf', m).onclick = refazer;
        const ia = $('#rg-ia', m); if (ia) ia.onclick = async () => {
          /* a OLY usa os mesmos ids (#dc-m, #dc-mt, #rs36-ia) */
          ia.id = 'rs36-ia'; try { await rs36Retorno(a, m); } finally { ia.id = 'rg-ia'; ia.disabled = false; ia.textContent = 'Personalizar com a OLY'; }
          mudouTexto = true; ta.value = montar(ta.value, escolhidas(), cv.checked);
        };
        $('#dc-ok', m).onclick = async () => {
          const t = ta.value.trim(), motivo = mt.value, bt = $('#dc-ok', m); if (t.length < 20) return toast('Escreva a mensagem para o candidato.', true);
          bt.disabled = true; const conv = escolhidas().filter(v => t.includes(linkPortal(v.id))).map(v => v.id);
          try {
            await sub(S.eid, 'apps').doc(a.id).update({ etapa: 'reprovado', decisao: { resultado: 'reprovado', msg: t, em: agora(), por: S.me.nome, modelo: sel.value, convites: conv }, atualizadoEm: agora(), mensagens: [...(a.mensagens || []), { de: 'rh', t, por: S.me.nome, em: agora() }], historico: [...(a.historico || []), { t: `Reprovado${motivo ? ` (${motivo})` : ''}`, em: agora(), por: S.me.nome }] });
            if (motivo) await sub(S.eid, 'priv').doc(a.id).set({ motivo }, { merge: true });
            log(`Reprovou ${a.perfil.nome} para ${vaga}${conv.length ? ` e convidou para ${conv.length} outra(s) vaga(s)` : ''}`);
            const w = waLink(a.perfil.telefone, t);
            modal('Candidato reprovado', `<p style="margin:0">A mensagem já está no portal do candidato${conv.length ? `, com o convite para ${conv.length === 1 ? 'outra vaga' : `${conv.length} outras vagas`}` : ''}.${w ? ' Quer avisar também pelo WhatsApp?' : ''}</p>`, { size: 'sm', foot: `<button class="btn sec" data-close>Fechar</button>${w ? `<a class="btn" href="${w}" target="_blank" rel="noopener">Enviar no WhatsApp</a>` : ''}` });
          } catch (er) { bt.disabled = false; toast(msgErro(er), true); }
        };
      } });
  }
  { const _dc = decidir; decidir = function (a, res) { if (res === 'reprovado' && a && a.perfil && ehEditor()) return janela(a); return _dc.apply(this, arguments); }; }

  /* ---------- envio em grupo (sem janela) ---------- */
  function linhaReprovado(a, idModelo, por, hist) {
    const x = textoPronto(a, idModelo);
    return [x, { etapa: 'reprovado', decisao: { resultado: 'reprovado', msg: x.t, em: agora(), por, modelo: x.modelo, convites: x.convites }, atualizadoEm: agora(), mensagens: [...(a.mensagens || []), { de: 'rh', t: x.t, por, em: agora() }], historico: [...(a.historico || []), { t: hist, em: agora(), por: por === 'Retorno automático' ? 'Sistema' : por }] }];
  }
  async function encerrarAbertos(v, abertos, por, hist) {
    for (let i = 0; i < abertos.length; i += 400) {
      const b = db.batch(); abertos.slice(i, i + 400).forEach(a => b.update(sub(S.eid, 'apps').doc(a.id), linhaReprovado(a, cfg().fechada, por, hist)[1])); await b.commit();
    }
  }
  /* Retorno em lote: usa o modelo de vaga fechada e o texto que já foi enviado no WhatsApp */
  retornoLote = function (v) {
    const sem = S.d.apps.filter(a => a.vagaId === v.id && etapaV(a) === 'reprovado' && !a.retornoEm), abertos = S.d.apps.filter(a => a.vagaId === v.id && !final(a)), fm = modelo(cfg().fechada);
    const txtWA = a => (a.decisao && a.decisao.msg) || textoPronto(a, cfg().padrao).t;
    modal(`Retorno aos não aprovados · ${v.titulo}`, `${abertos.length && v.status === 'fechada' ? `<div class="panel" style="padding:12px 14px;border-color:var(--warn)"><p style="margin:0 0 8px">A vaga está fechada e ${abertos.length} candidato(s) continuam em andamento. Eles recebem o modelo "${E(fm.nome)}"${cfg().convidar ? ' com o convite para outras vagas que combinem' : ''}.</p><button class="btn bad sm" id="rl-enc">Encerrar todos como não aprovados</button></div>` : ''}
      ${sem.length ? `<p class="hint" style="margin-top:0">${sem.length} pessoa(s) ainda sem retorno pelo WhatsApp. A mensagem já está no portal de cada uma; o WhatsApp é opcional.</p><ul class="list">${sem.map(a => `<li><div class="t"><div><b>${E(a.perfil.nome)}</b></div><div>${E(tel(a.perfil.telefone))}</div></div>${a.perfil.telefone ? `<a class="btn sec sm" data-wl="${a.id}" href="${waLink(a.perfil.telefone, txtWA(a))}" target="_blank" rel="noopener">WhatsApp</a>` : ''}<button class="btn ghost sm" data-ok="${a.id}">Marcar avisado</button></li>`).join('')}</ul>` : '<p class="hint">Todos os não aprovados desta vaga já receberam retorno.</p>'}`,
      { size: 'lg', onMount: m => {
        const marcar = async id => { await sub(S.eid, 'apps').doc(id).update({ retornoEm: agora() }); const li = $(`[data-ok="${id}"]`, m); if (li) li.closest('li').remove(); };
        $$('[data-wl]', m).forEach(x => x.addEventListener('click', () => setTimeout(() => marcar(x.dataset.wl), 300))); $$('[data-ok]', m).forEach(x => x.onclick = () => marcar(x.dataset.ok));
        const enc = $('#rl-enc', m); if (enc) enc.onclick = () => confirmar(`Encerrar ${abertos.length} candidatura(s) como não aprovadas e enviar a mensagem "${E(fm.nome)}" pelo portal?`, async () => {
          try { await encerrarAbertos(v, abertos, S.me.nome, 'Reprovado no encerramento da vaga'); log(`Encerrou ${abertos.length} candidatura(s) da vaga ${v.titulo}`); toast('Candidaturas encerradas e retorno enviado pelo portal.'); setTimeout(() => retornoLote(vagaDe(v.id)), 400); }
          catch (er) { toast(msgErro(er), true); } }, 'Encerrar', true); } });
  };

  /* pergunta eliminatória: mesma regra de antes, agora com o modelo "Requisito da vaga" e o convite */
  if (typeof rs35AutoElim === 'function' && typeof rs35Cfg === 'function') rs35AutoElim = async function () {
    const c = rs35Cfg(); if (!c.autoElim || !c.desde || !ehEditor()) return 0; let n = 0;
    const l = S.d.apps.filter(a => ['inscrito', 'triagem'].includes(a.etapa) && !a.decisao && !a.anonimizado && !a.autoElimEm && (a.criadoEm || '') >= c.desde);
    for (const a of l.slice(0, 20)) {
      let tri = null; try { tri = notas(a).tri; } catch (e) { self.__eng && __eng(e); } if (!tri || !tri.elim) continue;
      const [, d] = linhaReprovado(a, sugerido('Não atende requisito eliminatório'), 'Retorno automático', 'Reprovado automaticamente: não atende uma pergunta eliminatória');
      try { await sub(S.eid, 'apps').doc(a.id).update({ ...d, autoElimEm: agora() }); await sub(S.eid, 'priv').doc(a.id).set({ motivo: 'Não atende requisito eliminatório' }, { merge: true }); n++; } catch (er) { console.warn('autoElim', er); }
    }
    if (n) { log(`Retorno automático para ${n} candidato(s) que não atendem pergunta eliminatória`); toast(`${n} candidato(s) que não atendem uma pergunta eliminatória receberam o retorno automático.`); }
    return n;
  };

  /* ---------- envio automático quando a vaga fecha (só se ligado) ---------- */
  const AU = { rodando: false };
  async function autoFechadas() {
    const c = cfg(); if (AU.rodando || !c.auto || !c.autoDesde || !S.me || !S.eid || !ehEditor() || !S.d || !S.d.apps) return;
    const vs = (S.d.vagas || []).filter(v => v.status === 'fechada' && !v.retornoAutoEm && String(v.fechadaEm || v.atualizadoEm || '') >= c.autoDesde && S.d.apps.some(a => a.vagaId === v.id && !final(a) && !a.anonimizado));
    if (!vs.length) return; AU.rodando = true; let tot = 0;
    try {
      for (const v of vs.slice(0, 5)) {
        const ref = sub(S.eid, 'vagas').doc(v.id); let minha = false;
        /* trava na vaga: se dois recrutadores estiverem com o sistema aberto, só um envia */
        await db.runTransaction(async tx => { const s = await tx.get(ref), d = s.data() || {}; if (d.retornoAutoEm || d.status !== 'fechada') return; tx.update(ref, { retornoAutoEm: agora() }); minha = true; });
        if (!minha) continue;
        const abertos = S.d.apps.filter(a => a.vagaId === v.id && !final(a) && !a.anonimizado);
        await encerrarAbertos(v, abertos, 'Retorno automático', 'Retorno automático: a vaga foi fechada'); tot += abertos.length;
        log(`Retorno automático para ${abertos.length} candidato(s) da vaga ${v.titulo}, que foi fechada`);
      }
      if (tot) toast(`${tot} candidato(s) de vagas fechadas receberam o retorno automático.`);
    } catch (e) { console.warn('retorno automático', e); } finally { AU.rodando = false; }
  }
  setInterval(autoFechadas, 90000); setTimeout(autoFechadas, 9000);

  /* ---------- Configurações > Mensagens padrão ---------- */
  const R = { rasc: null };
  function cfgRG(w) {
    const old = $('#cm-reprovado', w); if (old) { const f = old.closest('.fld') || old; f.style.display = 'none'; const pv = f.nextElementSibling; if (pv && pv.classList.contains('mp20')) pv.style.display = 'none'; }
    if ($('#rg-cfg', w)) return; const c0 = cfg(), D = R.rasc && R.rasc.eid === S.eid ? R.rasc : null;
    const st = D ? D.st : { padrao: c0.padrao, fechada: c0.fechada, convidar: c0.convidar, auto: c0.auto, assinatura: c0.assinatura, mods: lista(c0).map(x => ({ id: x.id, nome: x.nome, texto: x.texto, pronto: x.pronto })) };
    const box = document.createElement('section'); box.className = 'panel'; box.id = 'rg-cfg'; box.style.marginTop = '14px';
    const salvaRasc = () => { R.rasc = { eid: S.eid, st }; };
    const desenha = () => {
      const op = st.mods.map(x => [x.id, x.nome]);
      box.innerHTML = `<h2 style="margin-bottom:4px">Retorno para quem não passou</h2><p class="hint" style="margin-top:0">Mensagem educada, com um motivo geral, para quem é reprovado ou fica de fora quando a vaga fecha. O motivo interno, as notas e o que a equipe escreveu nunca vão para o candidato. Use {nome}, {vaga} e {empresa}. Quando o texto fala do banco de talentos, o prazo de guarda (Configurações > Empresa) entra sozinho.</p>
        <div class="grid"><div class="fld"><label for="rg-pd">Modelo padrão da empresa</label><select class="inp" id="rg-pd">${opts(op, st.padrao)}</select><span class="hint">Usado quando o motivo interno não sugere outro.</span></div>
        <div class="fld"><label for="rg-fc">Para quem estava em andamento quando a vaga fechou</label><select class="inp" id="rg-fc">${opts(op, st.fechada)}</select></div></div>
        <label class="row" style="gap:8px;margin:4px 0"><input type="checkbox" id="rg-c-cv" ${st.convidar ? 'checked' : ''}> Convidar para outras vagas abertas que combinem com a pessoa</label><p class="hint" style="margin:0 0 8px 26px">Pela área da vaga, pela cidade e pela experiência. Nunca convida para a mesma vaga.</p>
        <label class="row" style="gap:8px;margin:4px 0"><input type="checkbox" id="rg-c-as" ${st.assinatura ? 'checked' : ''}> Assinar como "${E(assinatura())}"</label>
        <div class="rg-auto"><label class="row" style="gap:8px;font-weight:600"><input type="checkbox" id="rg-c-au" ${st.auto ? 'checked' : ''}> Enviar sozinho quando a vaga for fechada</label><p class="hint" style="margin:4px 0 0 26px">Quem ainda estiver em andamento na vaga recebe o retorno com o modelo acima. Vale só para vagas fechadas depois de ligar. ${c0.auto && c0.autoDesde ? `Ligado em ${fdt(c0.autoDesde)}.` : 'Desligado: nada sai sem você mandar.'}</p></div>
        <h3 style="margin:16px 0 6px">Modelos</h3>${st.mods.map((x, i) => `<div class="rg-m" data-rgm="${i}"><div class="row" style="gap:8px;align-items:center"><input class="inp" data-k="nome" maxlength="60" value="${E(x.nome)}" aria-label="Nome do modelo" style="flex:1">${x.pronto ? `<button type="button" class="btn ghost sm" data-rgr="${i}">Voltar ao texto original</button>` : `<button type="button" class="btn ghost sm" data-rgx="${i}">Tirar</button>`}</div><textarea class="inp" data-k="texto" maxlength="1000" aria-label="Texto do modelo ${E(x.nome)}">${E(x.texto)}</textarea></div>`).join('')}
        <div class="row end" style="margin-top:10px"><button type="button" class="btn sec" id="rg-novo">Novo modelo</button><button type="button" class="btn sec" id="rg-ver">Ver exemplo</button><button type="button" class="btn" id="rg-salvar">Salvar retorno</button></div>`;
      const ler = () => { st.padrao = $('#rg-pd', box).value; st.fechada = $('#rg-fc', box).value; st.convidar = $('#rg-c-cv', box).checked; st.auto = $('#rg-c-au', box).checked; st.assinatura = $('#rg-c-as', box).checked; $$('[data-rgm]', box).forEach(d => { const x = st.mods[+d.dataset.rgm]; x.nome = $('[data-k=nome]', d).value; x.texto = $('[data-k=texto]', d).value; }); salvaRasc(); };
      box.oninput = ler; box.onchange = ler;
      $$('[data-rgr]', box).forEach(b => b.onclick = () => { ler(); const x = st.mods[+b.dataset.rgr]; [x.nome, x.texto] = MODELOS[x.id]; salvaRasc(); desenha(); });
      $$('[data-rgx]', box).forEach(b => b.onclick = () => { ler(); const x = st.mods.splice(+b.dataset.rgx, 1)[0]; if (st.padrao === x.id) st.padrao = 'perfil'; if (st.fechada === x.id) st.fechada = 'encerrada'; salvaRasc(); desenha(); });
      $('#rg-novo', box).onclick = () => { ler(); st.mods.push({ id: 'c' + uid(6), nome: 'Modelo da empresa', texto: 'Olá, {nome}. Obrigado por participar do processo seletivo para {vaga}. ', pronto: false }); salvaRasc(); desenha(); const ul = $$('[data-rgm]', box).pop(); if (ul) $('[data-k=texto]', ul).focus(); };
      $('#rg-ver', box).onclick = () => { ler(); const x = st.mods.find(y => y.id === st.padrao) || st.mods[0], fake = { perfil: { nome: 'Maria Souza' } };
        const t = `${preencher(x.texto, fake, 'Vendedor(a)')}${st.convidar ? `\n\nTemos outras vagas abertas que podem combinar com você:\n• Operador(a) de caixa (Foz do Iguaçu): ${linkPortal('exemplo')}\nVocê pode se candidatar direto pelo link.` : ''}${st.assinatura ? `\n\n${assinatura()}` : ''}`;
        modal('Exemplo do retorno', `<p class="hint" style="margin-top:0">Assim chega para o candidato (nome e vaga de exemplo).</p><div class="panel" style="white-space:pre-wrap;padding:12px 14px">${E(t)}</div>`, { size: 'sm' }); };
      $('#rg-salvar', box).onclick = async () => { ler(); const bt = $('#rg-salvar', box);
        if (st.mods.some(x => x.texto.trim().length < 20)) return toast('Cada modelo precisa de um texto de pelo menos 20 letras.', true);
        const modelos = {}; st.mods.forEach(x => { if (x.pronto) { const [n, t] = MODELOS[x.id]; const o = {}; if (x.nome.trim() && x.nome.trim() !== n) o.nome = x.nome.trim().slice(0, 60); if (x.texto.trim() !== t) o.texto = x.texto.trim().slice(0, 1000); if (Object.keys(o).length) modelos[x.id] = o; } else modelos[x.id] = { nome: (x.nome.trim() || 'Modelo da empresa').slice(0, 60), texto: x.texto.trim().slice(0, 1000) }; });
        const ant = cfg(), novo = { padrao: st.padrao, fechada: st.fechada, convidar: st.convidar, auto: st.auto, assinatura: st.assinatura, autoDesde: st.auto ? (ant.auto && ant.autoDesde ? ant.autoDesde : agora()) : '', modelos };
        /* a mensagem padrão antiga de reprovação passa a ser o modelo padrão (outras telas usam ela) */
        const padraoTxt = (st.mods.find(x => x.id === st.padrao) || st.mods[0]).texto.trim().replace(/\{empresa\}/g, S.emp.nome || 'nossa empresa');
        bt.disabled = true;
        try { await emp(S.eid).update({ retornoGentil: novo, 'msgs.reprovado': padraoTxt }); const h = $('#cm-reprovado', w); if (h) h.value = padraoTxt; R.rasc = null; log(`Atualizou o retorno para quem não passou${novo.auto && !ant.auto ? ' e ligou o envio automático quando a vaga fecha' : !novo.auto && ant.auto ? ' e desligou o envio automático' : ''}`); toast('Retorno salvo.'); }
        catch (er) { toast(msgErro(er), true); } bt.disabled = false; };
    };
    desenha(); const ref = $('.panel', w); if (ref) ref.after(box); else w.appendChild(box);
  }
  { const _cf = vConfig; vConfig = function (el, aba) { const r = _cf.apply(this, arguments); try { if ((aba || S.cfgAba) === 'msg' && ehAdmin()) { const w = $('#cf-b', el); if (w) cfgRG(w); } } catch (e) { console.warn(e); } return r; }; }

  const css = document.createElement('style');
  css.textContent = `.rg-cv{border:1px solid var(--line);border-radius:10px;padding:10px 12px}.rg-vs{display:grid;gap:6px;margin:8px 0 0 26px}.rg-auto{border:1px solid var(--line);border-radius:10px;padding:10px 12px;margin:10px 0}.rg-m{border-top:1px solid var(--line);padding:10px 0}.rg-m textarea{margin-top:6px;min-height:84px}`;
  document.head.appendChild(css);
})();
