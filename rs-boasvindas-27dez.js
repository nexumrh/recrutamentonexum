/* =====================================================================
   NEXUM Recrutamento · Boas-vindas antes do primeiro dia (27/12/2026)
   Pedido dela (item 7 do portal do candidato): depois de contratado, a pessoa
   recebe no portal um vídeo curto da empresa e um mini-quiz "conheça a empresa"
   (história, regras principais, quem é o gerente). Chega no primeiro dia
   sabendo o básico.
   - Configurações > Boas-vindas (administrador): vídeo (link do YouTube,
     Google Drive, Vimeo ou arquivo), história, regras principais, perguntas do
     quiz (a OLY ajuda a escrever) e a pergunta automática "quem vai ser o seu
     gerente" (pega o gerente da loja da vaga). Documento config/boasvindas.
   - Ficha do contratado (proposta aceita): "Enviar boas-vindas" com 1 clique e
     o resultado (vídeo assistido, acertos do quiz). Pode ir sozinho junto com
     o kit do primeiro dia.
   - Vai para a candidatura (campo boasVindas) e aparece no portal. A resposta
     do candidato volta em confirmacoes.bv27 (campo que ele já podia gravar).
   Vídeo por link funciona já. Vídeo por arquivo fica em empresas/{eid}/midia e
   só funciona depois das regras novas do Recrutamento (pacote PARTES-27-dez-
   reservas-perfil-boasvindas, item 6).
   Para voltar: tirar a linha <script src="rs-boasvindas-27dez.js"> do index.html.
   ===================================================================== */
(function () {
  'use strict';
  if (window.__rsBV27 || typeof S === 'undefined' || typeof vConfig !== 'function' || typeof modal !== 'function' || typeof sub !== 'function') return;
  window.__rsBV27 = true;

  const E = v => esc(v == null ? '' : v);
  const svg = (d, s = 16) => `<svg viewBox="0 0 24 24" width="${s}" height="${s}" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const IC = {
    play: '<circle cx="12" cy="12" r="9"/><path d="m10 8 6 4-6 4Z"/>',
    quiz: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.5 2.5 0 1 1 3.5 2.3c-.7.3-1 .9-1 1.7M12 17h.01"/>',
    envio: '<path d="M22 2 11 13M22 2l-7 20-4-9-9-4Z"/>',
    ia: '<path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M5.6 18.4l2.1-2.1M16.3 7.7l2.1-2.1"/><circle cx="12" cy="12" r="3"/>',
    mais: '<path d="M12 5v14M5 12h14"/>',
    lixo: '<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>',
    ok: '<circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/>',
    up: '<path d="M12 16V4M7 9l5-5 5 5M4 20h16"/>'
  };
  const ic = (k, s) => svg(IC[k] || '', s);
  const ed = () => typeof ehEditor === 'function' && ehEditor();
  const adm = () => typeof ehAdmin === 'function' && ehAdmin();
  const nomeA = a => (typeof nomeVis === 'function' ? nomeVis(a) : '') || ((a || {}).perfil || {}).nome || 'Candidato';
  const appDe = id => S.d.apps.find(x => x.id === id);
  const admitido = a => a && !a.anonimizado && ((a.propostaResp && a.propostaResp.status === 'aceita') || a.etapa === 'contratado');
  const MAXQ = 8, MAX_VIDEO = 20 * 1024 * 1024, PARTE = 650000;

  /* ================= configuração ================= */
  const C = { cfg: null };
  window.rsBoasVindas27 = C;
  { const _as = assinar; assinar = function () { const r = _as.apply(this, arguments); try { S.subs.push(sub(S.eid, 'config').doc('boasvindas').onSnapshot(s => { C.cfg = s.data() || {}; }, () => { C.cfg = {}; })); } catch (e) { console.warn(e); } return r; }; }
  const cfg = () => C.cfg || {};
  const pronto = c => !!(c && (c.video && (c.video.url || c.video.id) || (c.quiz || []).length || c.historia));

  /* ---------- link do vídeo ---------- */
  function tipoLink(u) {
    u = String(u || '').trim(); if (!/^https:\/\//i.test(u)) return null;
    let m = u.match(/(?:youtube\.com\/(?:watch\?(?:.*&)?v=|shorts\/|embed\/)|youtu\.be\/)([\w-]{6,15})/i); if (m) return { tipo: 'youtube', id: m[1], url: u };
    m = u.match(/vimeo\.com\/(?:video\/)?(\d{5,12})/i); if (m) return { tipo: 'vimeo', id: m[1], url: u };
    m = u.match(/drive\.google\.com\/(?:file\/d\/|open\?id=)([\w-]{10,})/i); if (m) return { tipo: 'drive', id: m[1], url: u };
    if (/\.(mp4|webm|mov|m4v)(\?|$)/i.test(u)) return { tipo: 'mp4', url: u };
    return null;
  }
  C.tipoLink = tipoLink;

  /* ---------- arquivo de vídeo em partes (empresas/{eid}/midia) ---------- */
  const lerB64 = f => new Promise((ok, err) => { const r = new FileReader(); r.onload = () => ok(String(r.result).split(',')[1] || ''); r.onerror = () => err(new Error('Não foi possível ler o arquivo.')); r.readAsDataURL(f); });
  async function subirVideo(f, prog) {
    if (!/^video\//.test(f.type)) throw new Error('Escolha um arquivo de vídeo (MP4, WEBM ou MOV).');
    if (f.size > MAX_VIDEO) throw new Error('O vídeo passa de 20 MB. Grave um vídeo mais curto (até 1 minuto) ou use um link do YouTube.');
    const b = await lerB64(f), total = Math.ceil(b.length / PARTE), id = 'bv_' + Date.now().toString(36);
    for (let i = 0; i < total; i++) { await sub(S.eid, 'midia').doc(`${id}_p${i}`).set({ tipo: 'boasvindas', parte: i, total, mime: f.type, data: b.slice(i * PARTE, (i + 1) * PARTE), em: agora(), por: S.me.nome }); if (prog) prog(i + 1, total); }
    return { tipo: 'arquivo', id, partes: total, mime: f.type, nome: String(f.name || '').slice(0, 80), tam: f.size };
  }
  async function apagarVideo(v) { if (!v || v.tipo !== 'arquivo' || !v.id) return; for (let i = 0; i < (v.partes || 0); i++) await sub(S.eid, 'midia').doc(`${v.id}_p${i}`).delete().catch(() => { }); }
  async function urlArquivo(v) { const partes = []; for (let i = 0; i < v.partes; i++) { const s = await sub(S.eid, 'midia').doc(`${v.id}_p${i}`).get(); if (!s.exists) throw new Error('Parte do vídeo não encontrada.'); partes.push(s.data().data); }
    const bin = atob(partes.join('')), u8 = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i); return URL.createObjectURL(new Blob([u8], { type: v.mime || 'video/mp4' })); }
  function playerHtml(v) {
    if (!v) return ''; const t = v.tipo === 'link' ? tipoLink(v.url) : null;
    if (t && t.tipo === 'youtube') return `<iframe src="https://www.youtube-nocookie.com/embed/${E(t.id)}?rel=0" allow="encrypted-media; picture-in-picture; fullscreen" allowfullscreen title="Vídeo de boas-vindas"></iframe>`;
    if (t && t.tipo === 'vimeo') return `<iframe src="https://player.vimeo.com/video/${E(t.id)}" allow="fullscreen; picture-in-picture" allowfullscreen title="Vídeo de boas-vindas"></iframe>`;
    if (t && t.tipo === 'drive') return `<iframe src="https://drive.google.com/file/d/${E(t.id)}/preview" allow="autoplay" allowfullscreen title="Vídeo de boas-vindas"></iframe>`;
    if (t && t.tipo === 'mp4') return `<video src="${E(t.url)}" controls playsinline preload="metadata"></video>`;
    if (v.tipo === 'arquivo') return `<video controls playsinline data-bv27-arq="1"></video>`;
    return '';
  }

  /* ---------- Configurações > Boas-vindas ---------- */
  const abaBV = el => { const t = $('.tabs', el); if (!t || !adm() || $('[data-a=bv27]', t)) return; const bt = document.createElement('button'); bt.dataset.a = 'bv27'; bt.textContent = 'Boas-vindas'; const ref = $('[data-a=custos]', t) || $('[data-a=rh]', t); ref ? ref.after(bt) : t.appendChild(bt); bt.onclick = () => vConfig(el, 'bv27'); };
  { const _cf = vConfig; vConfig = function (el, aba) {
      if ((aba || S.cfgAba) === 'bv27' && adm()) { const r = _cf.call(this, el, 'emp'); S.cfgAba = 'bv27'; try { abaBV(el); $$('.tabs button[data-a]', el).forEach(b => b.classList.toggle('on', b.dataset.a === 'bv27')); const w = $('#cf-b', el); if (w) cfgBV(w); } catch (e) { console.warn(e); } return r; }
      const r = _cf.apply(this, arguments); try { abaBV(el); } catch (e) { console.warn(e); } return r; }; }

  function linhaQ(q, i) {
    const ops = (q.ops || []).concat(['', '', '']).slice(0, 3);
    return `<div class="bv27-q" data-q="${i}"><div class="row" style="gap:8px;align-items:center"><b class="bv27-qn">${i + 1}</b><input class="inp" data-k="p" maxlength="200" placeholder="Pergunta. Ex.: Em que ano a empresa abriu a primeira loja?" value="${E(q.p || '')}" style="flex:1"><button type="button" class="btn ghost sm" data-rq="${i}" aria-label="Tirar pergunta ${i + 1}">${ic('lixo', 15)}</button></div>
      <div class="bv27-ops">${ops.map((o, j) => `<label class="row" style="gap:8px"><input type="radio" name="bv27c${i}" value="${j}" ${(+q.c || 0) === j ? 'checked' : ''} aria-label="Resposta certa"><input class="inp" data-o="${j}" maxlength="120" placeholder="${j === 0 ? 'Opção (marque a certa à esquerda)' : 'Opção'}" value="${E(o)}"></label>`).join('')}</div></div>`;
  }
  /* com as perguntas ainda em branco (para o rascunho) */
  function lerQsTodas(w) { return $$('.bv27-q', w).map(d => ({ p: $('[data-k=p]', d).value, ops: $$('[data-o]', d).map(x => x.value), c: +(($('input[type=radio]:checked', d) || {}).value || 0) })); }
  function lerQs(w) { return $$('.bv27-q', w).map(d => ({ p: $('[data-k=p]', d).value.trim(), ops: $$('[data-o]', d).map(x => x.value.trim()), c: +(($('input[type=radio]:checked', d) || {}).value || 0) })).filter(q => q.p); }
  function cfgBV(w) {
    /* rascunho: se a tela redesenhar enquanto a pessoa digita (outra mudança no banco), nada do que foi escrito se perde */
    const c = cfg(), v = c.video || {}, R = C.rasc && C.rasc.eid === S.eid ? C.rasc : null;
    let qs = R ? R.qs : (c.quiz || []).slice(0, MAXQ), novoVideo = R ? R.arq : null;
    const tipoI = R ? R.tipo : (v.tipo === 'arquivo' ? 'arquivo' : 'link'), urlI = R ? R.u : (v.tipo === 'link' ? v.url : '');
    const val = (k, padrao) => R ? R[k] : padrao;
    const desenha = () => {
      w.innerHTML = `<section class="panel"><h2 style="margin-bottom:4px">Boas-vindas antes do primeiro dia</h2><p class="hint" style="margin-top:0">Depois que a pessoa aceita a proposta, ela recebe no portal um vídeo curto da empresa e um mini-quiz "conheça a empresa". Chega no primeiro dia sabendo o básico.</p>
        <div class="grid"><div class="fld full"><label>Vídeo da empresa (até 1 minuto é o ideal)</label><div class="row" style="gap:14px;flex-wrap:wrap;margin-bottom:6px"><label class="row hint" style="gap:6px"><input type="radio" name="bv27vt" value="link" ${tipoI !== 'arquivo' ? 'checked' : ''}> Link do YouTube, Google Drive ou Vimeo</label><label class="row hint" style="gap:6px"><input type="radio" name="bv27vt" value="arquivo" ${tipoI === 'arquivo' ? 'checked' : ''}> Arquivo do celular ou computador</label></div>
          <div id="bv27-vl" ${tipoI === 'arquivo' ? 'hidden' : ''}><input class="inp" id="bv27-u" placeholder="https://youtu.be/..." value="${E(urlI)}"><span class="hint">No YouTube, o vídeo pode ficar como "Não listado": só quem tem o link vê.</span></div>
          <div id="bv27-va" ${tipoI === 'arquivo' ? '' : 'hidden'}>${v.tipo === 'arquivo' ? `<p class="hint" style="margin:0 0 6px">${ic('ok', 14)} Vídeo guardado: ${E(v.nome || 'vídeo')} (${Math.round((v.tam || 0) / 1048576 * 10) / 10} MB).</p>` : ''}<input type="file" class="inp" id="bv27-f" accept="video/*"><span class="hint">MP4, WEBM ou MOV de até 20 MB. O arquivo só pode ser guardado depois que a NEXUM publicar as regras novas do Recrutamento; enquanto isso, use um link.</span><div id="bv27-fp" class="hint">${novoVideo ? E(`${novoVideo.name}: escolha o arquivo de novo se ele não for guardado ao salvar.`) : ''}</div></div>
          <div id="bv27-pv" class="bv27-pl" ${tipoLink(urlI) && tipoI === 'link' ? '' : 'hidden'}>${tipoLink(urlI) && tipoI === 'link' ? playerHtml({ tipo: 'link', url: urlI }) : ''}</div></div>
          <div class="fld full"><label for="bv27-m">Recado de boas-vindas</label><textarea class="inp" id="bv27-m" maxlength="600" placeholder="Ex.: Que bom ter você com a gente! Assista ao vídeo e faça o quiz antes do primeiro dia.">${E(val('m', c.msg || ''))}</textarea></div>
          <div class="fld full"><label for="bv27-h">Nossa história</label><textarea class="inp" id="bv27-h" maxlength="1500" placeholder="Quando a empresa começou, quantas lojas tem, o que vende, o que a deixa diferente.">${E(val('h', c.historia || ''))}</textarea></div>
          <div class="fld full"><label for="bv27-r">Regras principais (uma por linha)</label><textarea class="inp" id="bv27-r" maxlength="1500" placeholder="Chegar 10 minutos antes do horário\nUniforme completo todos os dias\nCelular pessoal guardado durante o atendimento">${E(val('r', (c.regras || []).join('\n')))}</textarea></div></div></section>
        <section class="panel"><div class="row" style="gap:8px;align-items:center;flex-wrap:wrap"><h2 style="flex:1;margin:0">Mini-quiz "conheça a empresa"</h2><button type="button" class="btn sec sm" id="bv27-ia">${ic('ia', 15)} Criar perguntas com a OLY</button><button type="button" class="btn ghost sm" id="bv27-add">${ic('mais', 15)} Pergunta</button></div>
          <p class="hint">Até ${MAXQ} perguntas de 3 opções; marque a certa. Depois de responder, a pessoa vê o que acertou e a resposta certa de cada uma.</p>
          <div id="bv27-qs">${qs.map(linhaQ).join('') || '<p class="hint" id="bv27-q0">Nenhuma pergunta ainda.</p>'}</div>
          <label class="row" style="gap:8px;margin-top:10px;align-items:flex-start"><input type="checkbox" id="bv27-g" ${val('g', c.gerenteQ !== false) ? 'checked' : ''} style="margin-top:3px"><span style="flex:1">Incluir "Quem vai ser o seu gerente?" com o gerente da loja da vaga (as outras opções são gerentes das outras lojas)</span></label>
          <label class="row" style="gap:8px;margin-top:6px"><input type="checkbox" id="bv27-a" ${val('a', !!c.auto) ? 'checked' : ''}> Enviar sozinho junto com o kit do primeiro dia</label></section>
        <div class="row end" style="gap:8px"><button class="btn" id="bv27-s">Salvar</button></div>`;
      const tipo = () => ($('input[name=bv27vt]:checked', w) || {}).value || 'link';
      $$('input[name=bv27vt]', w).forEach(r => r.onchange = () => { $('#bv27-vl', w).hidden = tipo() !== 'link'; $('#bv27-va', w).hidden = tipo() !== 'arquivo'; });
      $('#bv27-u', w).onchange = () => { const t = tipoLink($('#bv27-u', w).value), pv = $('#bv27-pv', w); pv.innerHTML = t ? playerHtml({ tipo: 'link', url: t.url }) : ''; pv.hidden = !t; if ($('#bv27-u', w).value.trim() && !t) toast('Use um link https do YouTube, Google Drive, Vimeo ou de um arquivo MP4.', true); };
      const guardaR = () => { try { C.rasc = { eid: S.eid, tipo: tipo(), u: $('#bv27-u', w).value, m: $('#bv27-m', w).value, h: $('#bv27-h', w).value, r: $('#bv27-r', w).value, g: $('#bv27-g', w).checked, a: $('#bv27-a', w).checked, qs: lerQsTodas(w), arq: novoVideo }; } catch (e) { } };
      w.oninput = guardaR; w.onchange = guardaR;
      $('#bv27-f', w).onchange = e => { novoVideo = e.target.files[0] || null; guardaR(); $('#bv27-fp', w).textContent = novoVideo ? `${novoVideo.name} (${Math.round(novoVideo.size / 1048576 * 10) / 10} MB): vai ser guardado ao salvar.` : ''; };
      const guardaQs = () => { qs = lerQs(w); };
      $('#bv27-add', w).onclick = () => { guardaQs(); if (qs.length >= MAXQ) return toast(`No máximo ${MAXQ} perguntas.`, true); qs.push({ p: '', ops: ['', '', ''], c: 0 }); redesenhaQs(); };
      const redesenhaQs = () => { guardaR2(); $('#bv27-qs', w).innerHTML = qs.map(linhaQ).join('') || '<p class="hint">Nenhuma pergunta ainda.</p>'; $$('[data-rq]', w).forEach(b => b.onclick = () => { guardaQs(); qs = $$('.bv27-q', w).map((d, i) => i === +b.dataset.rq ? null : qs[i]).filter(Boolean); redesenhaQs(); }); };
      const guardaR2 = () => { if (C.rasc) C.rasc.qs = qs; };
      redesenhaQs();
      $('#bv27-ia', w).onclick = async e => {
        const h = $('#bv27-h', w).value.trim(), rg = $('#bv27-r', w).value.trim(); if (!h && !rg) return toast('Escreva a história ou as regras primeiro: a OLY cria as perguntas a partir delas.', true);
        if (!window.RSL || typeof RSL.chat !== 'function') return toast('A OLY não está disponível agora.', true);
        const b = e.currentTarget; b.disabled = true; b.textContent = 'A OLY está escrevendo…';
        try { const t = await RSL.chat([{ role: 'system', content: 'Você escreve um mini-quiz de boas-vindas para um novo funcionário, em português do Brasil, simples, sem emojis. Use só o que está no texto. Faça de 3 a 5 perguntas de múltipla escolha com 3 opções curtas e só uma certa. Responda em JSON: {"perguntas":[{"p":"pergunta","ops":["a","b","c"],"c":0}]} onde c é o índice da certa.' }, { role: 'user', content: `Empresa: ${S.emp.nome || ''}\nHistória: ${h}\nRegras principais:\n${rg}` }], { maxTok: 1200 });
          const j = RSL.lerJson(t), l = (j.perguntas || []).filter(q => q && q.p && Array.isArray(q.ops) && q.ops.length >= 2).slice(0, 5).map(q => ({ p: String(q.p).slice(0, 200), ops: q.ops.slice(0, 3).map(x => String(x).slice(0, 120)), c: Math.max(0, Math.min(2, +q.c || 0)) }));
          if (!l.length) throw new Error('A OLY não conseguiu criar perguntas com esse texto. Escreva um pouco mais sobre a empresa.');
          guardaQs(); qs = qs.concat(l).slice(0, MAXQ); redesenhaQs(); toast('Perguntas criadas. Confira as respostas certas antes de salvar.');
        } catch (er) { toast(er.message || 'A OLY não respondeu agora.', true); }
        b.disabled = false; b.innerHTML = `${ic('ia', 15)} Criar perguntas com a OLY`; };
      $('#bv27-s', w).onclick = async e => {
        const b = e.currentTarget; guardaQs();
        const ruim = qs.find(q => q.ops.filter(Boolean).length < 2 || !q.ops[q.c]); if (ruim) return toast(`Na pergunta "${ruim.p.slice(0, 40)}", preencha pelo menos 2 opções e marque a certa.`, true);
        let video = c.video || null; const t = tipo();
        if (t === 'link') { const u = $('#bv27-u', w).value.trim(); if (u && !tipoLink(u)) return toast('O link do vídeo não é do YouTube, Google Drive, Vimeo nem de um arquivo MP4.', true); video = u ? { tipo: 'link', url: u } : null; }
        b.disabled = true;
        try {
          if (t === 'arquivo' && novoVideo) { const fp = $('#bv27-fp', w); video = await subirVideo(novoVideo, (i, n) => { fp.textContent = `Guardando o vídeo: ${Math.round(i / n * 100)}%`; }); if (c.video && c.video.tipo === 'arquivo' && c.video.id !== video.id) await apagarVideo(c.video); }
          else if (t === 'arquivo' && !(c.video && c.video.tipo === 'arquivo')) video = null;
          if (t === 'link' && c.video && c.video.tipo === 'arquivo') await apagarVideo(c.video);
          const d = { video, msg: $('#bv27-m', w).value.trim().slice(0, 600), historia: $('#bv27-h', w).value.trim().slice(0, 1500), regras: $('#bv27-r', w).value.split('\n').map(x => x.trim()).filter(Boolean).slice(0, 12), quiz: qs.map(q => ({ p: q.p, ops: q.ops.filter(Boolean), c: q.ops.filter(Boolean).indexOf(q.ops[q.c]) })),
            gerenteQ: $('#bv27-g', w).checked, auto: $('#bv27-a', w).checked, atualizadoEm: agora(), por: S.me.nome };
          await sub(S.eid, 'config').doc('boasvindas').set(JSON.parse(JSON.stringify(d))); C.cfg = d; log('Atualizou as boas-vindas do primeiro dia'); toast('Boas-vindas salvas.'); novoVideo = null; C.rasc = null; desenha();
        } catch (er) { b.disabled = false; toast(er && er.code === 'permission-denied' && t === 'arquivo' ? 'O vídeo por arquivo só pode ser guardado depois que a NEXUM publicar as regras novas do Recrutamento. Use um link por enquanto.' : msgErro(er), true); }
      };
    };
    desenha();
  }

  /* ================= enviar ao contratado ================= */
  function misturar(ops, certa, semente) { const l = ops.map((o, i) => ({ o, ok: i === certa })); let s = 0; for (const ch of semente) s = (s * 31 + ch.charCodeAt(0)) >>> 0;
    for (let i = l.length - 1; i > 0; i--) { s = (s * 1103515245 + 12345) >>> 0; const j = s % (i + 1); [l[i], l[j]] = [l[j], l[i]]; } return { ops: l.map(x => x.o), c: l.findIndex(x => x.ok) }; }
  function montar(a) {
    const c = cfg(), v = vagaDe(a.vagaId) || {}, lj = v.lojaId && typeof lojaDe === 'function' ? lojaDe(v.lojaId) : null, k = a.kit || {};
    const gerente = String(k.gerente || (lj && lj.gerente) || '').trim(), quiz = (c.quiz || []).filter(q => q.p && (q.ops || []).length >= 2).map(q => ({ p: q.p, ops: q.ops.slice(0, 3), c: Math.max(0, +q.c || 0) }));
    if (c.gerenteQ !== false && gerente) {
      const outros = [...new Set([...(S.d.lojas || []).map(l => String(l.gerente || '').trim()), ...(S.d.users || []).filter(u => u.role === 'gerente').map(u => String(u.nome || '').trim())])].filter(n => n && n.toLowerCase() !== gerente.toLowerCase()).slice(0, 2);
      if (outros.length >= 2) quiz.push({ p: `Quem vai ser o seu gerente${lj ? ` na ${lj.nome}` : ''}?`, ops: [gerente, ...outros], c: 0, gerente: true });
    }
    const qz = quiz.slice(0, MAXQ + 1).map((q, i) => { const m = misturar(q.ops, q.c, a.id + i); return { p: q.p, ops: m.ops, c: m.c }; });
    return { empresa: S.emp.nome || '', logo: S.emp.logo || '', cargo: (a.proposta || {}).cargo || v.titulo || a.vagaTitulo || '', loja: (lj && lj.nome) || k.loja || '', gerente, msg: c.msg || '', historia: c.historia || '', regras: (c.regras || []).slice(0, 12),
      video: c.video ? (c.video.tipo === 'arquivo' ? { tipo: 'arquivo', id: c.video.id, partes: c.video.partes, mime: c.video.mime } : { tipo: 'link', url: c.video.url }) : null, quiz: qz, enviadoEm: agora(), por: S.me.nome, v: 1 };
  }
  async function enviar(a, silencioso) {
    if (!ed()) return false; const c = cfg();
    if (!pronto(c)) { if (!silencioso) modal('Falta preparar as boas-vindas', `<p style="margin-top:0">Cadastre o vídeo, a história ou as perguntas do quiz em Configurações &gt; Boas-vindas. Fazendo uma vez, vale para todos os contratados.</p>`, { size: 'sm', foot: `<button class="btn sec" data-close>Fechar</button>${adm() ? '<button class="btn" id="bv27-cf">Abrir Configurações</button>' : ''}`, onMount: m => { const b = $('#bv27-cf', m); if (b) b.onclick = () => { closeModal(); S.cfgAba = 'bv27'; go('config'); }; } }); return false; }
    const bv = montar(a), nome = primeiro(nomeA(a));
    const t = `${nome}, preparamos as suas boas-vindas${bv.empresa ? ` à ${bv.empresa}` : ''}: ${[bv.video ? 'um vídeo curto' : '', bv.quiz.length ? `um mini-quiz de ${bv.quiz.length} pergunta${bv.quiz.length > 1 ? 's' : ''}` : '', !bv.video && !bv.quiz.length ? 'a nossa história e as regras principais' : ''].filter(Boolean).join(' e ')}. Está aqui no portal, em Minhas candidaturas. Faça antes do primeiro dia.`;
    await sub(S.eid, 'apps').doc(a.id).update(JSON.parse(JSON.stringify({ boasVindas: bv, atualizadoEm: agora(), mensagens: [...(a.mensagens || []), { de: 'rh', t, por: S.me.nome, em: agora() }], historico: [...(a.historico || []), { t: a.boasVindas ? 'Boas-vindas reenviadas' : 'Boas-vindas enviadas (vídeo e mini-quiz)', em: agora(), por: S.me.nome }] })));
    log(`Enviou as boas-vindas para ${nomeA(a)}`); return true;
  }
  C.enviar = enviar; C.montar = montar;

  /* resultado do candidato: confirmacoes.bv27 */
  const resp = a => { const r = (a.confirmacoes || {}).bv27; return r && typeof r === 'object' ? r : null; };
  function statusTxt(a) { const b = a.boasVindas, r = resp(a); if (!b) return '';
    return [`Enviadas em ${fdt(b.enviadoEm)}`, b.video ? (r && r.videoEm ? `vídeo assistido em ${fd(r.videoEm)}` : 'vídeo ainda não assistido') : '', b.quiz && b.quiz.length ? (r && r.em ? `quiz: acertou ${r.acertos} de ${r.total}` : 'quiz ainda não respondido') : ''].filter(Boolean).join(' · '); }

  /* ================= ficha ================= */
  if (typeof ligarFicha3 === 'function') { const _lf = ligarFicha3; ligarFicha3 = function (m, a) { const r = _lf.apply(this, arguments); try { naFicha(m, a); } catch (e) { console.warn(e); } return r; }; }
  function naFicha(m, a) {
    const body = $('#cd-body', m), aba = (($('.tabs button.on[data-ca]', m) || {}).dataset || {}).ca || 'resumo'; if (!body || aba !== 'resumo' || $('#bv27p', m)) return;
    if (!a.boasVindas && !(ed() && admitido(a))) return;
    const b = a.boasVindas, r = resp(a);
    const h = `<div class="bv27p${b ? ' on' : ''}" id="bv27p"><div class="bv27-hd">${ic('play', 18)}<div><b>${b ? 'Boas-vindas enviadas' : 'Boas-vindas antes do primeiro dia'}</b><span>${b ? E(statusTxt(a)) : 'Vídeo da empresa e mini-quiz "conheça a empresa" no portal, com 1 clique.'}</span></div></div>
      ${r && r.em && b && b.quiz ? `<ul class="bv27-rq">${b.quiz.map((q, i) => { const x = (r.resp || [])[i]; return `<li class="${x === q.c ? 'ok' : 'bad'}">${E(q.p)} <span>${x === q.c ? 'acertou' : x == null ? 'sem resposta' : 'errou'}</span></li>`; }).join('')}</ul>` : ''}
      ${ed() && admitido(a) ? `<div class="row" style="gap:8px;margin-top:10px;flex-wrap:wrap"><button type="button" class="btn ${b ? 'sec' : ''} sm" id="bv27e">${ic('envio', 15)} ${b ? 'Reenviar boas-vindas' : 'Enviar boas-vindas'}</button>${adm() ? '<button type="button" class="btn ghost sm" id="bv27c">Editar vídeo e quiz</button>' : ''}</div>` : ''}</div>`;
    const kit = $('#kt27p', m); if (kit) kit.insertAdjacentHTML('afterend', h); else body.insertAdjacentHTML('afterbegin', h);
    const be = $('#bv27e', m); if (be) be.onclick = async () => { be.disabled = true; try { if (await enviar(appDe(a.id) || a)) { toast('Boas-vindas enviadas ao portal.'); closeModal(); setTimeout(() => abrirCand(a.id), 300); } else be.disabled = false; } catch (er) { be.disabled = false; toast(msgErro(er), true); } };
    const bc = $('#bv27c', m); if (bc) bc.onclick = () => { closeModal(); S.cfgAba = 'bv27'; go('config'); };
  }

  /* ================= painel: lembrete ================= */
  if (typeof proximosPassos17 === 'function') { const _pp = proximosPassos17; proximosPassos17 = function () { const it = _pp.apply(this, arguments) || [];
    try { if (ed() && pronto(cfg())) S.d.apps.filter(a => admitido(a) && !a.boasVindas && a.proposta && a.proposta.inicio && a.proposta.inicio >= iso()).slice(0, 2)
      .forEach(a => it.push({ ic: 'doc', t: `Mandar as boas-vindas para ${nomeA(a)}`, s: `Começa em ${fd(a.proposta.inicio)}. Vídeo da empresa e mini-quiz vão para o portal com 1 clique.`, b: 'Enviar', f: async () => { try { if (await enviar(a)) toast('Boas-vindas enviadas ao portal.'); } catch (er) { toast(msgErro(er), true); } } })); } catch (e) { console.warn(e); }
    return it; }; }

  /* ================= junto com o kit do primeiro dia (opção) ================= */
  const feitos = new Set();
  setInterval(() => { try { const c = cfg(); if (!c.auto || !pronto(c) || !ed() || !S.me) return;
    S.d.apps.forEach(a => { const k = a.kit; if (!k || a.boasVindas || feitos.has(a.id) || k.por !== S.me.nome || !k.enviadoEm || Date.now() - Date.parse(k.enviadoEm) > 3 * 60e3) return; feitos.add(a.id);
      enviar(a, true).then(ok => ok && toast(`Boas-vindas enviadas junto com o kit para ${primeiro(nomeA(a))}.`)).catch(e => console.warn(e)); }); } catch (e) { } }, 4000);

  /* cartões do funil */
  let tmr = null;
  new MutationObserver(() => { clearTimeout(tmr); tmr = setTimeout(() => { try { $$('.kcard[data-ab], .p21-cd[data-ca21]').forEach(cd => { if (cd.querySelector('.bv27-k')) return; const a = appDe(cd.dataset.ab || cd.dataset.ca21); if (!a || !a.boasVindas) return; const r = resp(a);
      cd.insertAdjacentHTML('beforeend', `<span class="pill ${r && r.em ? 'ok' : ''} bv27-k" style="margin-top:4px">${r && r.em ? `Quiz: ${r.acertos} de ${r.total}` : 'Boas-vindas enviadas'}</span>`); }); } catch (e) { } }, 150); }).observe(document.body, { childList: true, subtree: true });

  const st = document.createElement('style');
  st.textContent = `.bv27p{border:1px solid #D8DEEC;background:#FAFBFE;border-radius:12px;padding:12px 14px;margin:0 0 14px}.bv27p.on{border-color:#BFE3D2;background:#F3FBF7}
.bv27-hd{display:flex;gap:10px;align-items:flex-start}.bv27-hd>svg{flex:none;margin-top:2px;color:#3354C7}.bv27p.on .bv27-hd>svg{color:#0F7A52}.bv27-hd b{display:block;font-size:14.5px}.bv27-hd span{display:block;font-size:13px;color:#5B6478;margin-top:2px}
.bv27-rq{list-style:none;margin:10px 0 0;padding:0;display:grid;gap:4px;font-size:13px}.bv27-rq li span{font-weight:600;margin-left:6px}.bv27-rq li.ok span{color:#0F7A52}.bv27-rq li.bad span{color:#B3261E}
.bv27-q{border:1px solid #E2E6EF;border-radius:10px;padding:10px 12px;margin:0 0 10px;background:#fff}.bv27-qn{width:24px;height:24px;border-radius:50%;background:#EEF2FF;color:#3354C7;display:inline-flex;align-items:center;justify-content:center;font-size:12.5px;flex:none}
.bv27-ops{display:grid;gap:6px;margin:8px 0 0 32px}.bv27-ops .inp{flex:1}
.bv27-pl{margin-top:10px;max-width:520px}.bv27-pl iframe,.bv27-pl video{width:100%;aspect-ratio:16/9;border:0;border-radius:10px;background:#0B1020}`;
  document.head.appendChild(st);
})();
