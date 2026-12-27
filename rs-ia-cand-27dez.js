/* =====================================================================
   Portal do candidato (27/12/2026): currículo lido pela IA e candidatura por áudio.
   1. Candidatura pelo currículo: na vaga, "Candidatar com meu currículo". A pessoa
      manda a foto ou o PDF, a IA preenche o perfil e ela só confere e envia.
      Também em Meu perfil: "Preencher com o currículo" e "Contar falando".
   2. Convite do RH com o perfil preenchido: o link do convite traz os dados do
      currículo depois do # (não passa por servidor). Ao abrir, a pessoa confere,
      salva e se candidata. Nada é gravado antes de ela salvar.
   3. Candidatura por áudio: embaixo de cada pergunta escrita (inscrição, candidatura
      rápida e testes) e do "Fale sobre você", o botão "Responder falando" grava,
      a IA transcreve e a pessoa confere o texto. O áudio não fica guardado. As
      respostas faladas vão marcadas para o RH (respostas._audio).
   Precisa de rs-ia-leitura-27dez.js antes. Para voltar: tirar a linha deste arquivo.
   ===================================================================== */
(function () {
  if (!window.RSL || typeof editarPerfil !== 'function' || typeof P === 'undefined') return;
  const L = window.RSL, I = L.I;

  /* ---------- convite do RH: perfil dentro do link (#cv=...) ---------- */
  const deB64 = s => { s = s.replace(/-/g, '+').replace(/_/g, '/'); while (s.length % 4) s += '='; const b = atob(s), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u; };
  async function lerConvite() {
    const m = /[#&]cv=([zj][A-Za-z0-9_-]{10,12000})/.exec(location.hash || ''); if (!m) return null;
    try { history.replaceState(null, '', location.pathname + location.search); } catch (e) { }
    try { let bytes = deB64(m[1].slice(1));
      if (m[1][0] === 'z') { if (typeof DecompressionStream !== 'function') return null; bytes = new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer()); }
      const o = JSON.parse(new TextDecoder().decode(bytes)), s = (x, n) => String(x || '').slice(0, n);
      const p = { nome: s(o.n, 120), telefone: s(o.t, 13).replace(/\D/g, ''), email: s(o.e, 120), cidade: s(o.c, 80), resumo: s(o.r, 1200), habilidades: (Array.isArray(o.h) ? o.h : []).slice(0, 15).map(x => s(x, 60)).filter(Boolean),
        experiencias: (Array.isArray(o.x) ? o.x : []).slice(0, 8).map(x => ({ cargo: s(x[0], 80), empresa: s(x[1], 80), periodo: s(x[2], 40), atividades: s(x[3], 300) })).filter(x => x.cargo || x.empresa),
        formacao: (Array.isArray(o.f) ? o.f : []).slice(0, 6).map(x => ({ curso: s(x[0], 100), instituicao: s(x[1], 100), situacao: ['Concluído', 'Cursando', 'Trancado'].includes(x[2]) ? x[2] : 'Concluído' })).filter(x => x.curso) };
      return p.nome || p.resumo || p.experiencias.length ? p : null;
    } catch (e) { return null; }
  }
  let CONV = null;
  lerConvite().then(p => { if (!p) return; CONV = p; const { email, ...resto } = p; if (!P.user) { P.rapidaDados = { ...resto }; P.novoNome = p.nome; } try { render(); } catch (e) { } });

  /* ---------- mesclar o que a IA leu com o perfil (não apaga o que a pessoa já escreveu) ---------- */
  function mesclar(base, ia) {
    const b = JSON.parse(JSON.stringify(base || {})), chave = x => L.norm((x.cargo || x.curso || '') + ' ' + (x.empresa || x.instituicao || ''));
    ['nome', 'telefone', 'cidade', 'resumo'].forEach(k => { if (!String(b[k] || '').trim() && ia[k]) b[k] = ia[k]; });
    if (!b.email && ia.email && !(P.user && P.user.email)) b.email = ia.email;
    const junta = (a, n) => { const v = new Set((a || []).map(chave)); return [...(a || []), ...(n || []).filter(x => !v.has(chave(x)))]; };
    b.experiencias = junta(b.experiencias, ia.experiencias).slice(0, 10); b.formacao = junta(b.formacao, ia.formacao).slice(0, 8);
    b.habilidades = [...new Set([...(b.habilidades || []), ...(ia.habilidades || [])])].slice(0, 20);
    return b;
  }
  /* o que está digitado agora na janela Meu perfil (para não perder ao reabrir) */
  function lerJanela(m) {
    const p = JSON.parse(JSON.stringify(P.perfil || {})); if (!m || !m.querySelector('#pf-ok')) return p;
    const v = s => { const e = m.querySelector(s); return e ? e.value.trim() : ''; };
    p.nome = v('#pf-n') || p.nome || ''; p.telefone = v('#pf-t').replace(/\D/g, '') || p.telefone || ''; p.cidade = v('#pf-c') || p.cidade || ''; p.link = v('#pf-l') || p.link || ''; p.resumo = v('#pf-r');
    p.habilidades = v('#pf-h').split(',').map(x => x.trim()).filter(Boolean);
    p.experiencias = [...m.querySelectorAll('[data-ex]')].map(b => { const o = {}; b.querySelectorAll('[data-k]').forEach(i => o[i.dataset.k] = i.value.trim()); return o; }).filter(x => x.cargo || x.empresa);
    p.formacao = [...m.querySelectorAll('[data-fo]')].map(b => { const o = {}; b.querySelectorAll('[data-k]').forEach(i => o[i.dataset.k] = i.value.trim()); return o; }).filter(x => x.curso);
    const ar = [...m.querySelectorAll('[data-ar]')]; if (ar.length) p.interesses = ar.filter(i => i.checked).map(i => i.dataset.ar);
    const al = m.querySelector('#pf-al'); if (al) p.alertas = al.checked; return p;
  }
  /* reabre Meu perfil já preenchido; se a pessoa cancelar, o perfil volta a ser o de antes */
  let REAL = null, TEMP = null, ULT = { depois: null, aviso: '' };
  function reabrir(p2, depois, aviso) {
    if (!TEMP) REAL = P.perfil; TEMP = p2; P.perfil = p2; editarPerfil(depois, aviso);
    const root = document.querySelector('#modal-root'); if (!root) return;
    const ob = new MutationObserver(() => { if (root.querySelector('#pf-ok')) return; ob.disconnect(); if (P.perfil === TEMP) P.perfil = REAL; TEMP = null; REAL = null; });
    setTimeout(() => ob.observe(root, { childList: true, subtree: true }), 0);
  }
  async function lerEPreencher(f, depois, aviso, m) {
    const base = lerJanela(m), sai = L.aguarde('A IA está lendo o seu currículo…');
    try { const { perfil, anexo } = await L.lerCurriculo(f); sai(); const p2 = mesclar(base, perfil); if (anexo) p2.curriculo = anexo;
      reabrir(p2, depois, aviso || 'A IA preencheu o seu perfil com o currículo. Confira, corrija o que precisar e salve.'); }
    catch (e) { sai(); toast(e.message, true); }
  }
  async function contarFalando(depois, m) {
    const base = lerJanela(m); const g = await L.gravar({ titulo: 'Conte sobre você', dica: 'Fale onde trabalhou, quanto tempo, o que fazia, seus estudos e o que sabe fazer. Pode falar do seu jeito.', max: 180 });
    if (!g) return; if (g.curto) return toast('A gravação ficou curta demais. Tente de novo e fale um pouco mais.', true);
    const sai = L.aguarde('A IA está montando o seu perfil…');
    try { const t = await L.transcrever(g.blob, g.mime); if (!t || t.length < 20) { sai(); return toast('Não conseguimos entender a gravação. Fale mais perto do microfone.', true); }
      const ia = await L.perfilDeFala(t); sai(); reabrir(mesclar(base, ia), depois, 'A IA montou o seu perfil com o que você falou. Confira, corrija o que precisar e salve.'); }
    catch (e) { sai(); toast(e.message, true); }
  }

  /* Meu perfil: caixa "Preencher com a IA" no topo da janela */
  const _ep = editarPerfil; editarPerfil = function (depois, aviso) {
    ULT = { depois, aviso }; const r = _ep.apply(this, arguments);
    try { const m = document.querySelector('#modal-root .modal'), b = m && m.querySelector('.modal-b'); if (b && m.querySelector('#pf-ok') && !b.querySelector('.cv27-box')) {
      const box = document.createElement('div'); box.className = 'cv27-box';
      box.innerHTML = `<div class="cv27-t">${I.ia}<div><b>Preencher com a IA</b><span class="hint">Mande o seu currículo ou conte falando. A IA preenche e você confere antes de salvar.</span></div></div><div class="row" style="gap:8px;margin-top:8px"><button type="button" class="btn sec sm" id="cv27-arq">${I.doc} Mandar currículo (PDF ou foto)</button>${L.podeGravar() ? `<button type="button" class="btn sec sm" id="cv27-fala">${I.mic} Contar falando</button>` : ''}<input type="file" id="cv27-in" accept="application/pdf,image/*" hidden></div>`;
      const av = b.querySelector('.aviso'); if (av) av.after(box); else b.prepend(box);
      const inp = box.querySelector('#cv27-in'); box.querySelector('#cv27-arq').onclick = () => inp.click();
      inp.onchange = () => { const f = inp.files[0]; inp.value = ''; if (f) lerEPreencher(f, ULT.depois, null, m); };
      const fb = box.querySelector('#cv27-fala'); if (fb) fb.onclick = () => contarFalando(ULT.depois, m);
    } } catch (e) { console.warn(e); }
    return r;
  };

  /* ---------- candidatura pelo currículo, a partir da vaga ---------- */
  function candidatarComCv(v) {
    if (!P.user) return telaAuth(() => candidatarComCv(v));
    if ((P.apps || []).some(a => a.vagaId === v.id)) return go('minhas');
    const depois = () => candidatar(v), aviso = 'Confira os dados que a IA preencheu com o seu currículo e salve. Depois é só enviar a candidatura.';
    modal(`Candidatar com meu currículo: ${v.titulo}`, `<p class="hint" style="margin-top:0">Mande a foto ou o PDF do seu currículo. A IA preenche o seu perfil e você só confere e envia.</p><div id="cv27-z"></div>
      ${L.podeGravar() ? `<div class="cv27-ou"><span>Não tem currículo?</span><button type="button" class="btn sec sm" id="cv27-f">${I.mic} Contar falando</button></div>` : ''}<p class="hint" style="margin:10px 0 0">A IA lê o currículo só para preencher o perfil. Nada é enviado à empresa antes de você conferir e enviar a candidatura.</p>`,
      { size: 'lg', onMount: m => { L.zonaArquivo(m.querySelector('#cv27-z'), f => lerEPreencher(f, depois, aviso, null), { texto: 'Mande o PDF ou a foto do seu currículo', sub: 'toque para escolher ou tirar uma foto' }); const f = m.querySelector('#cv27-f'); if (f) f.onclick = () => contarFalando(depois, null); } });
  }
  function convite(v) {
    if (!CONV) return candidatar(v);
    if (!P.user) { const { email, ...resto } = CONV; P.rapidaDados = { ...resto }; P.novoNome = CONV.nome; telaAuth(() => convite(v)); setTimeout(() => { const n = document.querySelector('#c-n'), e = document.querySelector('#c-e'); if (n && !n.value) n.value = CONV.nome || ''; if (e && !e.value) e.value = CONV.email || ''; }, 60); return; }
    if ((P.apps || []).some(a => a.vagaId === v.id)) return go('minhas');
    const p2 = mesclar(P.perfil, CONV); reabrir(p2, () => { CONV = null; candidatar(v); }, `${P.emp.nome || 'A empresa'} preencheu o seu perfil com o currículo que você mandou. Confira, corrija o que precisar e salve. Depois é só enviar a candidatura.`);
  }
  if (typeof vVaga === 'function') { const _vv = vVaga; vVaga = function (el) { const r = _vv.apply(this, arguments);
    try { const v = (P.vagas || []).find(x => x.id === P.vaga) || {}, bi = el.querySelector('#vv-i');
      if (bi && v.id && !el.querySelector('#cv27-i')) { bi.insertAdjacentHTML('afterend', `<button class="btn sec" id="cv27-i">${I.doc} Candidatar com meu currículo</button>`); el.querySelector('#cv27-i').onclick = () => candidatarComCv(v); }
      if (bi && CONV && v.id && !el.querySelector('.cv27-conv')) { const nm = String(CONV.nome || '').split(' ')[0];
        const ban = document.createElement('div'); ban.className = 'aviso cv27-conv'; ban.innerHTML = `<div style="display:flex;gap:10px;align-items:flex-start">${I.user}<div style="flex:1"><b>${nm ? esc(nm) + ', o' : 'O'} seu cadastro já está preenchido</b><div class="hint" style="margin-top:2px">${esc(P.emp.nome || 'A empresa')} recebeu o seu currículo e convidou você para esta vaga. Confira os dados e envie a candidatura.</div></div></div><div class="row" style="margin-top:10px;gap:8px"><button class="btn" id="cv27-cv">Conferir e me candidatar</button></div>`;
        const alvo = el.querySelector('.panel, section, article') || el.firstElementChild; if (alvo) alvo.before(ban); else el.prepend(ban); ban.querySelector('#cv27-cv').onclick = () => convite(v); bi.onclick = () => convite(v); }
    } catch (e) { console.warn(e); } return r; }; }

  /* ---------- candidatura por áudio ---------- */
  const SEL = 'fieldset.perg textarea, fieldset.perg input.inp:not([type]), fieldset.perg input.inp[type="text"], #pf-r, #rp-x, #cv36-t';
  function micros(root) {
    if (!L.podeGravar()) return;
    root.querySelectorAll(SEL).forEach(c => { if (c.dataset.rslMic || c.closest('.rsl-ov') || c.readOnly) return; const rot = /^(pf-r|rp-x|cv36-t)$/.test(c.id) ? 'Falar em vez de escrever' : 'Responder falando'; L.botaoFalar(c, rot); });
    const m = root.querySelector('.modal'); if (m && root.querySelector('fieldset.perg textarea, fieldset.perg input.inp') && !m.querySelector('.cv27-aud') && /Candidatura|candidatura/.test((m.querySelector('.modal-h h3') || {}).textContent || '')) {
      const b = m.querySelector('.modal-b'); if (b) b.insertAdjacentHTML('afterbegin', `<p class="cv27-aud">${I.mic}<span>Prefere falar? Toque em <b>Responder falando</b> embaixo das perguntas escritas. A IA escreve o que você disser e você confere antes de enviar.</span></p>`); }
  }
  const root = document.querySelector('#modal-root'); if (root) new MutationObserver(() => micros(root)).observe(root, { childList: true, subtree: true });
  /* marca, nas respostas, as que foram faladas (o RH vê "Respondida falando") */
  if (typeof lerRespostas === 'function') { const _lr = lerRespostas; lerRespostas = function (qs, rt, pref = 'p') { const out = _lr.apply(this, arguments);
    try { const au = (qs || []).filter((q, i) => ['curta', 'longa'].includes(q.tipo) && out.r[q.id] != null && rt && rt.querySelector && (rt.querySelector(`[name="${pref}${i}"]`) || {}).dataset && rt.querySelector(`[name="${pref}${i}"]`).dataset.aud === '1').map(q => q.id); if (au.length) out.r._audio = au; } catch (e) { }
    return out; }; }

  /* candidatura rápida: preencher pelo currículo */
  new MutationObserver(() => { const m = document.querySelector('#modal-root .modal'); if (!m || !m.querySelector('#rp-x') || m.querySelector('#cv27-rp')) return;
    const n = m.querySelector('#rp-n'); if (!n) return; const fld = n.closest('.fld') || n;
    fld.insertAdjacentHTML('beforebegin', `<div class="cv27-box" id="cv27-rp"><div class="cv27-t">${I.ia}<div><b>Tem currículo?</b><span class="hint">Mande a foto ou o PDF e a IA preenche estes campos para você.</span></div></div><div class="row" style="margin-top:8px"><button type="button" class="btn sec sm" id="cv27-rpb">${I.doc} Preencher pelo currículo</button><input type="file" id="cv27-rpi" accept="application/pdf,image/*" hidden></div></div>`);
    const inp = m.querySelector('#cv27-rpi'); m.querySelector('#cv27-rpb').onclick = () => inp.click();
    inp.onchange = async () => { const f = inp.files[0]; inp.value = ''; if (!f) return; const sai = L.aguarde('A IA está lendo o seu currículo…');
      try { const { perfil: p } = await L.lerCurriculo(f); sai(); const set = (s, v) => { const e = m.querySelector(s); if (e && !e.value.trim() && v) { e.value = v; e.dispatchEvent(new Event('input', { bubbles: true })); } };
        set('#rp-n', p.nome); set('#rp-t', typeof tel === 'function' ? tel(p.telefone) : p.telefone); set('#rp-c', p.cidade);
        const xp = [p.resumo, ...p.experiencias.slice(0, 3).map(x => `${x.cargo}${x.empresa ? ' na ' + x.empresa : ''}${x.periodo ? ' (' + x.periodo + ')' : ''}`)].filter(Boolean).join('. ').slice(0, 600); set('#rp-x', xp);
        toast('Pronto! Confira os campos que a IA preencheu.'); } catch (e) { sai(); toast(e.message, true); } };
  }).observe(document.querySelector('#modal-root') || document.body, { childList: true, subtree: true });

  const st = document.createElement('style');
  st.textContent = `.cv27-box{border:1px solid var(--line,#E2E8F0);background:var(--pri-s,#EEF4FF);border-radius:14px;padding:12px 14px;margin:0 0 14px}.cv27-t{display:flex;gap:10px;align-items:flex-start}.cv27-t svg{color:var(--pri,#1557E0);margin-top:2px}.cv27-t b{display:block}
  .cv27-ou{display:flex;gap:10px;align-items:center;justify-content:center;flex-wrap:wrap;margin-top:12px}.cv27-ou span{color:var(--mut,#64748B);font-size:14px}.cv27-aud{display:flex;gap:8px;align-items:flex-start;background:var(--pri-s,#EEF4FF);border-radius:12px;padding:10px 12px;margin:0 0 12px;font-size:13.5px}.cv27-aud svg{color:var(--pri,#1557E0);margin-top:2px}
  #cv27-i{gap:6px}.cv27-conv{margin:0 0 14px}`;
  document.head.appendChild(st);
  window.RS27C = { mesclar, lerConvite, candidatarComCv };
})();
