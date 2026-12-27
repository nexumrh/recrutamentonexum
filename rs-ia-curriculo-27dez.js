/* =====================================================================
   Recrutador (27/12/2026): currículo lido pela IA e aviso de candidato repetido.
   1. Ler currículo com IA (Candidatos e Banco de talentos): arrasta o PDF ou a foto
      que chegou pelo WhatsApp ou e-mail, a OLY preenche os dados e sugere as vagas
      que combinam. O convite sai com o perfil já preenchido: os dados vão dentro do
      próprio link (depois do #, que não passa por servidor nenhum) e só entram no
      sistema quando a pessoa abre, confere e aceita se candidatar (consentimento).
      Nada desta leitura é gravado no banco antes disso.
   2. Aviso de candidato repetido: na ficha e no cartão, mostra quando a mesma pessoa
      já participou antes (mesmo cadastro, ou outro cadastro com o mesmo WhatsApp,
      e-mail ou CPF, ou o mesmo nome na mesma cidade), com vaga, mês, até onde chegou
      e a nota. Só a equipe de RH (administrador e recrutador) vê.
   Precisa de rs-ia-leitura-27dez.js antes. Para voltar: tirar a linha deste arquivo.
   ===================================================================== */
(function () {
  if (!window.RSL || typeof abrirCand !== 'function' || typeof S === 'undefined') return;
  const L = window.RSL, I = L.I;
  const MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
  const mesAno = s => { const d = new Date(s || ''); return isNaN(d) ? '' : `${MESES[d.getMonth()]} de ${d.getFullYear()}`; };
  const ORDEM = ['inscrito', 'triagem', 'teste', 'entrevista'];
  const fone = t => { const d = String(t || '').replace(/\D/g, '').replace(/^55(?=\d{10,11}$)/, ''); return d.length >= 10 ? d.slice(0, 2) + d.slice(-8) : ''; };
  const mail = e => String(e || '').trim().toLowerCase();
  const cpfDe = a => String(((a.propostaResp || {}).cpf) || '').replace(/\D/g, '');
  const nomeChave = n => { const w = L.norm(n).split(' ').filter(x => x && !['da', 'de', 'do', 'das', 'dos', 'e'].includes(x)); return w.length >= 2 ? w.join(' ') : ''; };
  const cidadeChave = c => L.norm(String(c || '').split(/[\/,-]/)[0]);
  const apps = () => (S.d.apps || []).filter(a => !a.anonimizado);

  /* ---------- quem já participou antes ---------- */
  function comparar(p, cand, x) {
    const q = x.perfil || {};
    if (cand && x.candUid && x.candUid === cand) return 'mesmo cadastro';
    const c1 = p.cpf || '', c2 = cpfDe(x); if (c1 && c2 && c1 === c2) return 'outro cadastro com o mesmo CPF';
    const f1 = fone(p.telefone), f2 = fone(q.telefone); if (f1 && f1 === f2) return 'outro cadastro com o mesmo WhatsApp';
    const e1 = mail(p.email), e2 = mail(q.email); if (e1 && e1 === e2) return 'outro cadastro com o mesmo e-mail';
    const n1 = nomeChave(p.nome), n2 = nomeChave(q.nome); if (n1 && n1 === n2 && cidadeChave(p.cidade) && cidadeChave(p.cidade) === cidadeChave(q.cidade)) return 'pode ser a mesma pessoa: mesmo nome e mesma cidade';
    return '';
  }
  function repetidos(perfil, { candUid = '', excluir = '', cpf = '' } = {}) {
    const p = { ...(perfil || {}), cpf: String(cpf || '').replace(/\D/g, '') };
    return apps().filter(x => x.id !== excluir).map(x => ({ a: x, motivo: comparar(p, candUid, x) })).filter(x => x.motivo)
      .sort((x, y) => (y.a.criadoEm || '').localeCompare(x.a.criadoEm || ''));
  }
  const repetidosDoApp = a => repetidos(a.perfil, { candUid: a.candUid, excluir: a.id, cpf: cpfDe(a) });
  function ateOnde(a) {
    const ev = etapaV(a);
    if (ev === 'aprovado') return a.enviadoRH || a.exportadoEm ? 'foi aprovado e seguiu para a admissão' : 'foi aprovado';
    let k = 0; const sobe = e => { const i = ORDEM.indexOf(e); if (i > k) k = i; };
    sobe(a.etapa); (a.historico || []).forEach(h => { const m = /Movido para (\w+)/i.exec(h.t || ''); if (m) { const e = Object.keys(ETAPA).find(z => ETAPA[z].toLowerCase() === m[1].toLowerCase()); if (e) sobe(e); } if (/entrevista/i.test(h.t || '')) sobe('entrevista'); if (/teste/i.test(h.t || '')) sobe('teste'); });
    if ((a.testes || []).length) sobe('teste'); if (a.convite || (S.d.ent || []).some(e => e.appId === a.id)) sobe('entrevista');
    const nome = ETAPA[ORDEM[k]].toLowerCase(), art = ORDEM[k] === 'inscrito' ? 'na inscrição' : `na ${nome}`;
    return ev === 'reprovado' ? `parou ${art}` : ev === 'desistiu' ? `desistiu ${art}` : `está ${art}`;
  }
  function notaDe(a) {
    try { const n = notas(a), pv = privDe(a.id);
      if (n.ent) return `nota ${String(n.ent).replace('.', ',')} de 5 na entrevista`;
      if (pv.nota) return `nota geral ${pv.nota} de 5`;
      if (n.tri && n.tri.pct != null) return `triagem ${n.tri.pct}%`;
      if (pv.ia && (pv.ia.compat != null || pv.ia.aderencia != null)) return `OLY ${pv.ia.compat != null ? pv.ia.compat + '%' : pv.ia.aderencia + '/10'}`;
    } catch (e) { }
    return '';
  }
  function linhaHist(x, botao = true) {
    const a = x.a, v = vagaDe(a.vagaId), pv = privDe(a.id), partes = [mesAno(a.criadoEm), v.titulo || a.vagaTitulo || 'vaga', ateOnde(a), notaDe(a)].filter(Boolean);
    const mt = pv.motivo || (a.decisao || {}).motivo, mot = mt && etapaV(a) === 'reprovado' ? `<br><span class="hint">Motivo registrado: ${esc(mt)}</span>` : '';
    return `<li><div class="t" style="flex:1;min-width:0"><div><b>${esc(partes.slice(0, 1).join(''))}</b>${partes.length > 1 ? ' · ' + esc(partes.slice(1).join(' · ')) : ''}</div><div class="hint">${esc(x.motivo === 'mesmo cadastro' ? 'Mesmo cadastro' : x.motivo.charAt(0).toUpperCase() + x.motivo.slice(1))}${a.perfil && a.perfil.nome ? ` · cadastro: ${esc(a.perfil.nome)}` : ''}</div>${mot}</div>${botao ? `<button class="btn ghost sm" data-rp-ab="${a.id}">Abrir ficha</button>` : ''}</li>`;
  }
  function blocoRepetidos(l, titulo) {
    if (!l.length) return '';
    const outro = l.some(x => x.motivo !== 'mesmo cadastro');
    return `<section class="rp27" aria-label="Já participou antes"><div class="rp27-h">${I.rel}<b>${esc(titulo || (outro ? 'Esta pessoa pode ter outro cadastro' : 'Esta pessoa já participou antes'))}</b><span class="pill">${l.length}</span></div><ul class="list">${l.slice(0, 6).map(x => linhaHist(x)).join('')}</ul>${l.length > 6 ? `<p class="hint" style="margin:4px 0 0">E mais ${l.length - 6} participação(ões).</p>` : ''}<p class="hint" style="margin:6px 0 0">Só a equipe de RH vê este aviso. Confira antes de concluir que é a mesma pessoa.</p></section>`;
  }
  const ligarAbrir = el => el.querySelectorAll('[data-rp-ab]').forEach(b => b.onclick = () => { closeModal(); setTimeout(() => abrirCand(b.dataset.rpAb), 60); });

  /* ficha do candidato: o aviso antigo (#cand-rep, só dizia a etapa) vira o novo, com até onde chegou e a nota.
     Fica no topo da ficha, em qualquer aba, e só para o administrador e o recrutador (nunca na triagem às cegas). */
  const _ac = abrirCand; abrirCand = function (id, aba) {
    const r = _ac.apply(this, arguments);
    try { const m = document.querySelector('#modal-root .modal'), b = m && m.querySelector('.modal-b'), a = S.d.apps.find(x => x.id === id);
      if (b && a) { const old = b.querySelector('#cand-rep'); if (old && !old.classList.contains('rp27')) old.remove();
        if (ehEditor() && !b.querySelector('.rp27') && !(typeof ocultar === 'function' && ocultar(a))) { const h = blocoRepetidos(repetidosDoApp(a)); if (h) { b.insertAdjacentHTML('afterbegin', h.replace('<section class="rp27"', '<section id="cand-rep" class="rp27"')); ligarAbrir(b); } } }
    } catch (e) { console.warn(e); }
    return r;
  };
  /* aba Respostas: marca as respostas que o candidato falou (transcritas pela IA) */
  { const _ac2 = abrirCand; abrirCand = function (id, aba) { const r = _ac2.apply(this, arguments);
    try { if (aba === 'resp') { const a = S.d.apps.find(x => x.id === id), m = document.querySelector('#modal-root #cd-body'); if (a && m) {
      const marca = (pref, ids) => (ids || []).forEach(q => { const i = m.querySelector(`[data-nota="${pref}:${q}"]`), lb = i && i.closest('label'); if (lb && !lb.previousElementSibling?.classList?.contains('rp27-aud')) lb.insertAdjacentHTML('beforebegin', `<span class="pill rp27-aud" title="O candidato gravou a resposta e a IA transcreveu. Ele conferiu o texto antes de enviar.">${I.mic} Respondida falando</span> `); });
      if (a.triagem && a.triagem.respostas) marca('tri', a.triagem.respostas._audio); (a.testes || []).forEach(t => t.respostas && marca(t.id, t.respostas._audio)); } } } catch (e) { console.warn(e); }
    return r; }; }
  /* cartões do quadro de candidatos */
  if (typeof vCands === 'function') { const _vc = vCands; vCands = function (el) { const r = _vc.apply(this, arguments);
    try { botaoLer(el.querySelector('.row')); zonaPagina(el);
      if (ehEditor()) el.querySelectorAll('.kcard[data-ab]').forEach(c => { const a = S.d.apps.find(x => x.id === c.dataset.ab); if (!a || c.querySelector('.rp27-pl') || (typeof ocultar === 'function' && ocultar(a))) return; const l = repetidosDoApp(a); if (!l.length) return; const outro = l.some(x => x.motivo !== 'mesmo cadastro'); c.insertAdjacentHTML('beforeend', `<span class="pill ${outro ? 'warn' : ''} rp27-pl" title="${esc(outro ? 'Pode ter outro cadastro: abra a ficha para ver o histórico' : 'Já participou de outro processo: abra a ficha para ver')}">${outro ? 'Possível cadastro repetido' : 'Já participou antes'}</span>`); });
    } catch (e) { console.warn(e); } return r; }; }
  if (typeof vBanco === 'function') { const _vb = vBanco; vBanco = function (el) { const r = _vb.apply(this, arguments);
    try { botaoLer(el.querySelector('.row')); zonaPagina(el);
      if (ehEditor()) el.querySelectorAll('[data-ab]').forEach(b => { const a = S.d.apps.find(x => x.id === b.dataset.ab), td = b.closest('tr') && b.closest('tr').querySelector('td'); if (!a || !td || td.querySelector('.rp27-pl')) return; const l = repetidosDoApp(a).filter(x => x.motivo !== 'mesmo cadastro'); if (l.length) td.insertAdjacentHTML('beforeend', '<div><span class="pill warn rp27-pl">Possível cadastro repetido</span></div>'); });
    } catch (e) { console.warn(e); } return r; }; }

  /* ---------- 1. Ler currículo com IA ---------- */
  function botaoLer(row) {
    if (!row || !ehEditor() || row.querySelector('.rp27-ler')) return;
    const b = document.createElement('button'); b.type = 'button'; b.className = 'btn sm rp27-ler'; b.innerHTML = `${I.ia} Ler currículo com IA`; b.title = 'Arraste o PDF ou a foto do currículo que chegou pelo WhatsApp ou por e-mail';
    b.onclick = () => lerCurriculoIA(); row.prepend(b);
  }
  /* soltar um arquivo em qualquer lugar da tela de Candidatos ou do Banco abre a leitura */
  function zonaPagina(el) {
    if (!ehEditor() || el.dataset.rp27z) return; el.dataset.rp27z = '1';
    el.addEventListener('dragover', e => { if (e.dataTransfer && [...(e.dataTransfer.types || [])].includes('Files')) { e.preventDefault(); el.classList.add('rp27-solta'); } });
    el.addEventListener('dragleave', e => { if (e.target === el) el.classList.remove('rp27-solta'); });
    el.addEventListener('drop', e => { el.classList.remove('rp27-solta'); const f = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0]; if (!f) return; e.preventDefault(); lerCurriculoIA(f); });
  }
  function lerCurriculoIA(arquivo) {
    if (!ehEditor()) return toast('Só o administrador e o recrutador leem currículos.', true);
    modal('Ler currículo com IA', `<p class="hint" style="margin-top:0">Recebeu um currículo pelo WhatsApp ou por e-mail? A OLY lê, preenche os dados e mostra as vagas que combinam. Você confere e manda o convite com o perfil já preenchido.</p><div id="rp27-z"></div><p class="hint" style="margin:10px 0 0">A leitura não guarda nada no sistema. A pessoa só entra no processo quando abre o convite, confere os dados e aceita se candidatar.</p>`,
      { size: 'lg', onMount: m => { L.zonaArquivo(m.querySelector('#rp27-z'), f => ler(f)); if (arquivo) ler(arquivo); } });
  }
  async function ler(f) {
    const m = document.querySelector('#modal-root .modal'); if (!m) return; const b = m.querySelector('.modal-b');
    b.innerHTML = `<div class="rp27-lendo"><span class="rsl-spin" aria-hidden="true"></span><div><b>A OLY está lendo o currículo</b><div class="hint">${esc(f.name || 'arquivo')} · leva alguns segundos</div></div></div>`;
    try { const { perfil } = await L.lerCurriculo(f); log('Leu um currículo com a IA'); formulario(perfil, f.name || 'currículo'); }
    catch (e) { b.innerHTML = `<p class="aviso" role="alert" style="margin-top:0">${esc(e.message)}</p><div id="rp27-z"></div>`; L.zonaArquivo(b.querySelector('#rp27-z'), x => ler(x)); }
  }
  const linhaEx = (x, i) => `<div class="perg rp27-ex" data-ex="${i}"><div class="grid"><div class="fld"><label>Cargo</label><input class="inp" data-k="cargo" value="${esc(x.cargo || '')}" maxlength="80"></div><div class="fld"><label>Empresa</label><input class="inp" data-k="empresa" value="${esc(x.empresa || '')}" maxlength="80"></div><div class="fld"><label>Período</label><input class="inp" data-k="periodo" value="${esc(x.periodo || '')}" maxlength="40"></div><div class="fld full"><label>O que fazia</label><input class="inp" data-k="atividades" value="${esc(x.atividades || '')}" maxlength="300"></div></div><button type="button" class="btn ghost sm" data-rx="${i}" style="color:var(--bad)">Remover</button></div>`;
  const linhaFo = (x, i) => `<div class="perg rp27-fo" data-fo="${i}"><div class="grid"><div class="fld"><label>Curso</label><input class="inp" data-k="curso" value="${esc(x.curso || '')}" maxlength="100"></div><div class="fld"><label>Instituição</label><input class="inp" data-k="instituicao" value="${esc(x.instituicao || '')}" maxlength="100"></div><div class="fld"><label>Situação</label><select class="inp" data-k="situacao">${opts(['Concluído', 'Cursando', 'Trancado'].map(s => [s, s]), x.situacao || 'Concluído')}</select></div></div><button type="button" class="btn ghost sm" data-rf="${i}" style="color:var(--bad)">Remover</button></div>`;
  function formulario(p, nomeArq) {
    const abertas = S.d.vagas.filter(v => v.status === 'aberta'), ex = (p.experiencias || []).map(x => ({ ...x })), fo = (p.formacao || []).map(x => ({ ...x }));
    const m = modal('Currículo lido pela OLY', `<p class="hint" style="margin-top:0">${I.ok} Lido de <b>${esc(nomeArq)}</b>. Confira e corrija o que precisar: a IA pode errar.</p>
      <div id="rp27-rep"></div>
      <div class="grid"><div class="fld"><label for="rp-n">Nome completo</label><input class="inp" id="rp-n" value="${esc(p.nome)}" maxlength="120"></div><div class="fld"><label for="rp-t">WhatsApp</label><input class="inp" id="rp-t" type="tel" value="${esc(tel(p.telefone))}" maxlength="20"></div>
      <div class="fld"><label for="rp-e">E-mail</label><input class="inp" id="rp-e" type="email" value="${esc(p.email)}" maxlength="120"></div><div class="fld"><label for="rp-c">Cidade</label><input class="inp" id="rp-c" value="${esc(p.cidade)}" maxlength="80"></div>
      <div class="fld full"><label for="rp-g">Cargo ou área que procura</label><input class="inp" id="rp-g" value="${esc(p.cargo)}" maxlength="80"></div>
      <div class="fld full"><label for="rp-r">Resumo</label><textarea class="inp" id="rp-r" maxlength="1200">${esc(p.resumo)}</textarea></div>
      <div class="fld full"><label for="rp-h">Habilidades (separe por vírgula)</label><input class="inp" id="rp-h" value="${esc((p.habilidades || []).join(', '))}"></div></div>
      <details class="rp27-det" open><summary>Experiência (${ex.length}) e formação (${fo.length})</summary><div id="rp-ex"></div><button type="button" class="btn sec sm" id="rp-ax">Adicionar experiência</button><div id="rp-fo" style="margin-top:12px"></div><button type="button" class="btn sec sm" id="rp-af">Adicionar formação</button></details>
      <h3 style="margin:16px 0 6px">Vagas que combinam</h3><div id="rp27-vg"><div class="rp27-lendo sm"><span class="rsl-spin" aria-hidden="true"></span><span class="hint">A OLY está comparando com as ${abertas.length} vaga(s) aberta(s)…</span></div></div>
      <div class="fld" style="margin-top:12px"><label for="rp-msg">Mensagem do convite</label><textarea class="inp" id="rp-msg" style="min-height:96px" maxlength="900"></textarea><p class="hint" style="margin:4px 0 0">O link vai com o perfil já preenchido. Os dados ficam dentro do próprio link e só entram no sistema quando a pessoa confere e se candidata. O arquivo do currículo não vai junto: ela anexa no perfil, se quiser.</p></div>`,
      { size: 'lg', foot: '<button class="btn sec" data-close>Cancelar</button><button class="btn sec" id="rp-cp">Copiar convite</button><button class="btn sec" id="rp-em" hidden>Enviar por e-mail</button><button class="btn" id="rp-wa">Enviar no WhatsApp</button>', onMount: mm => {
        const ler = () => { mm.querySelectorAll('[data-ex]').forEach(b => b.querySelectorAll('[data-k]').forEach(i => ex[+b.dataset.ex][i.dataset.k] = i.value.trim())); mm.querySelectorAll('[data-fo]').forEach(b => b.querySelectorAll('[data-k]').forEach(i => fo[+b.dataset.fo][i.dataset.k] = i.value.trim())); };
        const des = () => { mm.querySelector('#rp-ex').innerHTML = ex.map(linhaEx).join(''); mm.querySelector('#rp-fo').innerHTML = fo.map(linhaFo).join(''); mm.querySelectorAll('[data-rx]').forEach(b => b.onclick = () => { ler(); ex.splice(+b.dataset.rx, 1); des(); }); mm.querySelectorAll('[data-rf]').forEach(b => b.onclick = () => { ler(); fo.splice(+b.dataset.rf, 1); des(); }); };
        mm.querySelector('#rp-ax').onclick = () => { ler(); ex.push({}); des(); }; mm.querySelector('#rp-af').onclick = () => { ler(); fo.push({ situacao: 'Concluído' }); des(); }; des();
        const atual = () => { ler(); return { nome: mm.querySelector('#rp-n').value.trim(), telefone: mm.querySelector('#rp-t').value.replace(/\D/g, ''), email: mm.querySelector('#rp-e').value.trim(), cidade: mm.querySelector('#rp-c').value.trim(), cargo: mm.querySelector('#rp-g').value.trim(), resumo: mm.querySelector('#rp-r').value.trim(), habilidades: mm.querySelector('#rp-h').value.split(',').map(x => x.trim()).filter(Boolean).slice(0, 15), experiencias: ex.filter(x => x.cargo || x.empresa), formacao: fo.filter(x => x.curso) }; };
        /* aviso de repetido, com o que a IA leu */
        const rep = () => { const box = mm.querySelector('#rp27-rep'), l = repetidos(atual()); box.innerHTML = blocoRepetidos(l, l.some(x => x.motivo !== 'mesmo cadastro') ? 'Esta pessoa já participou antes' : ''); ligarAbrir(box); };
        rep(); ['#rp-n', '#rp-t', '#rp-e', '#rp-c'].forEach(s => mm.querySelector(s).addEventListener('change', rep));
        /* vagas sugeridas */
        let vagaSel = abertas[0] ? abertas[0].id : '';
        const msgPadrao = () => { const v = vagaDe(vagaSel), n = primeiro(mm.querySelector('#rp-n').value.trim()); return `Olá${n ? ', ' + n : ''}! Aqui é do RH da ${S.emp.nome || 'empresa'}. Recebemos o seu currículo${v.titulo ? ` e achamos que você combina com a vaga de ${v.titulo}` : ''}. Já deixamos o seu cadastro preenchido com os dados do currículo: é só abrir o link, conferir e enviar a candidatura.`; };
        let msgEditada = false; const msgEl = mm.querySelector('#rp-msg'); msgEl.value = msgPadrao(); msgEl.oninput = () => { msgEditada = true; };
        mm.querySelector('#rp-n').addEventListener('change', () => { if (!msgEditada) msgEl.value = msgPadrao(); });
        const pintaVagas = (lista, aviso) => { const box = mm.querySelector('#rp27-vg');
          if (!abertas.length) { box.innerHTML = '<p class="hint">Não há vaga aberta agora. Abra uma vaga para mandar o convite.</p>'; return; }
          const ord = lista.length ? [...lista.map(x => ({ v: vagaDe(x.id), ...x })), ...abertas.filter(v => !lista.some(x => x.id === v.id)).map(v => ({ v, id: v.id, nota: null, motivo: '' }))] : abertas.map(v => ({ v, id: v.id, nota: null, motivo: '' }));
          vagaSel = ord[0].id; if (!msgEditada) msgEl.value = msgPadrao();
          box.innerHTML = `${aviso ? `<p class="hint" style="margin:0 0 6px">${esc(aviso)}</p>` : ''}<div class="rp27-vgl" role="radiogroup" aria-label="Vaga do convite">${ord.slice(0, 8).map((x, i) => `<label class="rp27-vgi"><input type="radio" name="rp-vg" value="${x.id}" ${i === 0 ? 'checked' : ''}><span style="flex:1;min-width:0"><b>${esc(x.v.titulo || '')}</b>${x.v.loja ? ` · <span class="hint">${esc(x.v.loja)}</span>` : ''}${x.motivo ? `<br><span class="hint">${esc(x.motivo)}</span>` : ''}</span>${x.nota != null ? `<span class="pill ${x.nota >= 7 ? 'ok' : x.nota >= 5 ? 'warn' : ''}">${x.nota}/10</span>` : ''}</label>`).join('')}</div>`;
          box.querySelectorAll('[name="rp-vg"]').forEach(r => r.onchange = () => { vagaSel = r.value; if (!msgEditada) msgEl.value = msgPadrao(); });
        };
        if (abertas.length) L.vagasQueCombinam(atual(), abertas).then(l => pintaVagas(l, l.length ? 'Sugestão da OLY pela experiência. Quem decide é você.' : '')).catch(() => pintaVagas([], 'A OLY não conseguiu comparar agora. Escolha a vaga.')); else pintaVagas([]);
        /* convite */
        const montar = async () => { const p2 = atual(), v = vagaDe(vagaSel); if (!v.id) { toast('Escolha a vaga do convite.', true); return null; } if (p2.nome.split(/\s+/).length < 2) { toast('Confira o nome completo.', true); return null; }
          const link = linkCanal(v, 'Currículo enviado ao RH') + '#cv=' + await pacote(p2); return { p2, v, link, texto: `${msgEl.value.trim()}\n\n${link}` }; };
        const registrar = (c, como) => log(`Convidou ${primeiro(c.p2.nome)} para a vaga ${c.v.titulo} pelo currículo lido com a IA (${como})`);
        const wa = mm.querySelector('#rp-wa'), em = mm.querySelector('#rp-em'), cp = mm.querySelector('#rp-cp');
        const ajusta = () => { const t = mm.querySelector('#rp-t').value.replace(/\D/g, ''), e = mm.querySelector('#rp-e').value.trim(); wa.disabled = t.length < 10; wa.title = t.length < 10 ? 'Sem WhatsApp: use Copiar convite ou e-mail' : ''; em.hidden = !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e); };
        ajusta(); mm.querySelector('#rp-t').addEventListener('input', ajusta); mm.querySelector('#rp-e').addEventListener('input', ajusta);
        wa.onclick = async () => { const w = window.open('', '_blank'); const c = await montar(); if (!c) { if (w) w.close(); return; } const u = waLink(c.p2.telefone, c.texto); if (w) w.location.href = u; else location.href = u; registrar(c, 'WhatsApp'); toast('Convite aberto no WhatsApp.'); };
        em.onclick = async () => { const c = await montar(); if (!c) return; const u = `mailto:${encodeURIComponent(c.p2.email)}?subject=${encodeURIComponent(`Convite para a vaga de ${c.v.titulo}`)}&body=${encodeURIComponent(c.texto)}`; if (u.length > 1900) { await copiar(c.texto); toast('O convite ficou grande para abrir no e-mail: copiamos o texto. Cole na mensagem.'); } else location.href = u; registrar(c, 'e-mail'); };
        cp.onclick = async () => { const c = await montar(); if (!c) return; if (await copiar(c.texto)) { toast('Convite copiado. Cole no WhatsApp, no e-mail ou onde quiser.'); registrar(c, 'copiado'); } else modal('Copie o convite', `<textarea class="inp" style="min-height:200px" readonly>${esc(c.texto)}</textarea>`, { size: 'lg' }); };
      } });
    return m;
  }
  async function copiar(t) { try { await navigator.clipboard.writeText(t); return true; } catch (e) { return false; } }
  /* perfil dentro do link: JSON compactado (deflate) em base64url; sem compactação no navegador antigo */
  const b64 = u8 => { let s = ''; for (let i = 0; i < u8.length; i += 0x8000) s += String.fromCharCode.apply(null, u8.subarray(i, i + 0x8000)); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
  async function pacote(p) {
    const cort = (s, n) => String(s || '').slice(0, n);
    let o = { n: cort(p.nome, 120), t: cort(p.telefone, 13), e: cort(p.email, 120), c: cort(p.cidade, 80), g: cort(p.cargo, 80), r: cort(p.resumo, 1200), h: (p.habilidades || []).slice(0, 15).map(x => cort(x, 60)),
      x: (p.experiencias || []).slice(0, 8).map(x => [cort(x.cargo, 80), cort(x.empresa, 80), cort(x.periodo, 40), cort(x.atividades, 300)]), f: (p.formacao || []).slice(0, 6).map(x => [cort(x.curso, 100), cort(x.instituicao, 100), cort(x.situacao, 12)]), v: 1 };
    const cod = async obj => { const bytes = new TextEncoder().encode(JSON.stringify(obj)); if (typeof CompressionStream === 'function') { try { const s = new Blob([bytes]).stream().pipeThrough(new CompressionStream('deflate-raw')); return 'z' + b64(new Uint8Array(await new Response(s).arrayBuffer())); } catch (e) { } } return 'j' + b64(bytes); };
    let s = await cod(o); if (s.length > 3500) { o = { ...o, x: o.x.map(x => [x[0], x[1], x[2], cort(x[3], 80)]), r: cort(o.r, 500) }; s = await cod(o); }
    return s;
  }

  const st = document.createElement('style');
  st.textContent = `.rp27{border:1px solid var(--warn,#D97706);background:var(--warn-s,#FFF7E6);border-radius:12px;padding:12px 14px;margin:0 0 14px}.rp27-h{display:flex;gap:8px;align-items:center;margin-bottom:6px}.rp27-h b{flex:1}.rp27 .list li{padding:8px 0}
  .rp27-pl{margin-top:6px;display:inline-block;white-space:normal}.rp27-ler{gap:6px}.rp27-solta{outline:3px dashed var(--pri,#1557E0);outline-offset:6px;border-radius:12px}
  .rp27-lendo{display:flex;gap:12px;align-items:center;padding:22px 6px}.rp27-lendo.sm{padding:8px 2px}.rp27-det summary{cursor:pointer;font-weight:600;margin:6px 0 10px}.rp27-ex,.rp27-fo{margin-bottom:8px}
  .rp27-vgl{display:flex;flex-direction:column;gap:6px}.rp27-vgi{display:flex;gap:10px;align-items:flex-start;border:1px solid var(--line,#E2E8F0);border-radius:10px;padding:9px 12px;cursor:pointer}.rp27-vgi:has(input:checked){border-color:var(--pri,#1557E0);background:var(--pri-s,#EEF4FF)}.rp27-vgi input{margin-top:3px}.rp27-aud{display:inline-flex;gap:4px;align-items:center;margin:0 0 6px}`;
  document.head.appendChild(st);
  window.RS27 = { repetidos, repetidosDoApp, ateOnde, pacote, lerCurriculoIA };
})();
