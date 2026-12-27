/* =====================================================================
   Portal do candidato: fila do mutirão de contratação (27/12/2026)
   O QR code do cartaz abre rs_candidato.html?e=<empresa>&mut=<mutirão>.
   - Inscrição na hora (nome, WhatsApp, cidade e a vaga), sem senha: usa a
     mesma candidatura rápida do portal. Quem já tem conta só escolhe a vaga.
   - Depois pega a senha e vê a posição na fila e quanto falta, mais ou menos.
     Pode esperar fora da sala: a tela se atualiza sozinha.
   - Quando chamam: a tela fica cheia com "Chegou a sua vez, vá até a mesa 3",
     o celular toca e vibra (se a pessoa tocou em Ativar o aviso).
   - Depois da conversa, o resultado aparece na mesma tela.
   Funciona sem os avisos do celular: basta deixar esta página aberta.
   Dados: empresas/{eid}/mutiroes/{id} e .../fila/{uid}. Regras no pacote
   PARTES-27-dez-mutirao (item 6).
   Para voltar como era: apague a linha <script src="rs-mutirao-cand-27dez.js..."> do rs_candidato.html.
   ===================================================================== */
(function () {
  'use strict';
  if (typeof P === 'undefined' || typeof render !== 'function' || typeof EID === 'undefined' || !EID) return;
  const LS = (k, v) => { try { if (v === undefined) return localStorage.getItem(k); if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) { return null; } };
  const CH = 'rs:mut27:' + EID, ORIGEM_M = 'Mutirão de contratação';
  const daURL = (new URLSearchParams(location.search).get('mut') || '').replace(/[^A-Za-z0-9_-]/g, '').slice(0, 40);
  const SV = (d, w = 20) => `<svg viewBox="0 0 24 24" width="${w}" height="${w}" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const IC = { grupo: '<circle cx="9" cy="8" r="3.2"/><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6"/><circle cx="17.5" cy="9" r="2.5"/><path d="M15.5 14.2c3 .2 5.5 2.6 5.5 5.8"/>',
    sino: '<path d="M6 8a6 6 0 1 1 12 0c0 7 3 8 3 8H3s3-1 3-8"/><path d="M10 20a2 2 0 0 0 4 0"/>', relogio: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    ok: '<path d="M20 6 9 17l-5-5"/>', seta: '<path d="M5 12h14M13 6l6 6-6 6"/>', local: '<path d="M12 21s-7-6.5-7-12a7 7 0 0 1 14 0c0 5.5-7 12-7 12z"/><circle cx="12" cy="9" r="2.5"/>' };
  const ic = (k, w) => SV(IC[k] || '', w);
  const M = { mid: daURL || LS(CH) || '', m: null, mErro: '', f: null, fOk: false, uid: null, unM: null, unF: null, aviso: false, visto: null, loop: null, lock: null, enviando: false };
  window.MUT27C = M;
  if (daURL) { P.view = 'mutirao'; LS(CH, daURL); }

  const css = `
.mc27{max-width:560px;margin:0 auto}
.mc27-hero{border-radius:18px;padding:18px 18px 16px;background:var(--nav,#14203D);color:#fff;margin-bottom:14px}
.mc27-hero h1{color:#fff;margin:0 0 6px;font-size:22px;display:flex;gap:8px;align-items:center}.mc27-hero p{margin:0;color:#C9D2E8}
.mc27-vg{display:flex;flex-wrap:wrap;gap:6px;margin-top:10px}.mc27-vg span{border:1px solid rgba(255,255,255,.35);border-radius:999px;padding:3px 10px;font-size:13px;color:#fff}
.mc27-card{border:1px solid var(--line);border-radius:16px;background:var(--sf,#fff);padding:16px;margin-bottom:12px}
.mc27-sen{text-align:center;padding:10px 0 4px}.mc27-sen .r{display:block;font-size:14px;color:var(--mut);font-weight:600}
.mc27-sen .s{display:block;font-size:76px;font-weight:900;line-height:1;color:var(--pri)}
.mc27-pos{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:12px 0}.mc27-pos div{border-radius:12px;background:var(--pri-s);padding:10px;text-align:center}
.mc27-pos b{display:block;font-size:26px;line-height:1.1}.mc27-pos span{font-size:13px;color:var(--mut)}
.mc27-dica{display:flex;gap:10px;align-items:flex-start;border-radius:12px;background:var(--line2);padding:10px 12px;font-size:14px;margin:8px 0}
.mc27-dica.ok{background:var(--ok-s)}.mc27-dica.warn{background:var(--warn-s)}
.mc27 .btn.lg{width:100%;justify-content:center;font-size:17px;min-height:52px}
.mc27-vez{position:fixed;inset:0;z-index:9000;background:#0F8A5F;color:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:24px;gap:10px}
.mc27-vez h2{color:#fff;font-size:30px;margin:0}.mc27-vez .m{font-size:64px;font-weight:900;line-height:1;color:#FFD84D}.mc27-vez .s{font-size:20px;opacity:.9}
.mc27-vez .btn{background:#fff!important;color:#0F5E42!important;border:0!important;font-size:18px;padding:14px 28px;margin-top:14px;min-width:180px;font-weight:800}
.mc27-vez.pulsa .m{animation:mc27p 1s ease infinite}@keyframes mc27p{50%{transform:scale(1.1)}}
.mc27-res{border-radius:16px;padding:16px;margin-bottom:12px;background:var(--ok-s)}.mc27-res.bad{background:var(--line2)}.mc27-res h2{margin:0 0 6px}`;
  if (!document.getElementById('mc27-css')) document.head.insertAdjacentHTML('beforeend', `<style id="mc27-css">${css}</style>`);

  /* ---------- dados ---------- */
  const refM = () => db.doc(`empresas/${EID}/mutiroes/${M.mid}`);
  const refF = () => db.doc(`empresas/${EID}/mutiroes/${M.mid}/fila/${M.uid}`);
  function ouvir() {
    if (!M.mid || typeof db === 'undefined' || !db) return;
    if (!M.unM) M.unM = refM().onSnapshot(s => { M.m = s.exists ? { id: s.id, ...s.data() } : null; M.mErro = s.exists ? '' : 'nao'; if (!M.m && !daURL) LS(CH, null); pintar(); }, e => { M.mErro = msgErro(e); pintar(); });
    const u = P.user ? P.user.uid : null;
    if (u !== M.uid) { if (M.unF) M.unF(); M.unF = null; M.f = null; M.fOk = false; M.uid = u;
      if (u) M.unF = refF().onSnapshot(s => { M.f = s.exists ? { id: s.id, ...s.data() } : null; M.fOk = true; alertas(); pintar(); }, () => { M.fOk = true; pintar(); }); }
  }
  setInterval(() => { try { ouvir(); } catch (e) { } }, 800);
  let _p; function pintar() { clearTimeout(_p); _p = setTimeout(() => { if (P.view === 'mutirao' || P.view === 'minhas') rerender(); }, 40); }
  const appMeu = () => M.f && (P.apps || []).find(a => a.id === M.f.appId);
  const vagasAbertas = () => (M.m && M.m.vagas || []).filter(v => (P.vagas || []).some(x => x.id === v.id));
  const posicao = () => { if (!M.f || !M.m) return 0; const e = M.m.esperando || []; return e.includes(M.f.num) ? e.filter(n => n < M.f.num).length + 1 : 0; };
  const espera = pos => { const mm = M.m || {}, min = mm.minMedio || mm.minPorPessoa || 10, mesas = Math.max(1, mm.mesasAtivas || mm.mesas || 1); return Math.max(min, Math.ceil(pos / mesas) * min); };

  /* ---------- aviso de vez (som, vibração e aviso do sistema) ---------- */
  let ac = null;
  function bip() { try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); [[660, 0], [880, .25], [660, .5], [880, .75]].forEach(([f, t]) => { const o = ac.createOscillator(), g = ac.createGain(); o.frequency.value = f; o.connect(g); g.connect(ac.destination); g.gain.setValueAtTime(.0001, ac.currentTime + t); g.gain.exponentialRampToValueAtTime(.5, ac.currentTime + t + .02); g.gain.exponentialRampToValueAtTime(.0001, ac.currentTime + t + .22); o.start(ac.currentTime + t); o.stop(ac.currentTime + t + .24); }); } catch (e) { } }
  async function telaAcesa() { try { if (M.aviso && 'wakeLock' in navigator && !M.lock && document.visibilityState === 'visible') { M.lock = await navigator.wakeLock.request('screen'); M.lock.addEventListener('release', () => { M.lock = null; }); } } catch (e) { M.lock = null; } }
  document.addEventListener('visibilitychange', () => { telaAcesa(); });
  async function ativarAviso() {
    M.aviso = true; LS('rs:mut27:aviso', '1'); bip(); try { navigator.vibrate && navigator.vibrate(150); } catch (e) { }
    try { if ('Notification' in window && Notification.permission === 'default') await Notification.requestPermission(); } catch (e) { }
    telaAcesa(); toast('Aviso ligado. Deixe esta tela aberta.'); pintar();
  }
  async function avisoSistema(t, c) {
    try { if (!('Notification' in window) || Notification.permission !== 'granted' || document.visibilityState === 'visible') return;
      const reg = navigator.serviceWorker && await navigator.serviceWorker.getRegistration(); const o = { body: c, tag: 'mut27', renotify: true, requireInteraction: true, vibrate: [400, 200, 400] };
      if (reg && reg.showNotification) await reg.showNotification(t, o); else new Notification(t, o); } catch (e) { }
  }
  function alertas() {
    const f = M.f, chamado = f && f.status === 'chamado', chave = chamado ? `${f.mesa}|${f.chamadoEm}` : null;
    if (!chamado || M.visto === chave) { if (M.loop) { clearInterval(M.loop); M.loop = null; } if (!chamado) document.title = M.titulo0 || document.title; return; }
    if (M.loop && M.loopChave === chave) return; if (M.loop) clearInterval(M.loop);
    M.titulo0 = M.titulo0 || document.title; M.loopChave = chave;
    const toque = () => { bip(); try { navigator.vibrate && navigator.vibrate([500, 200, 500, 200, 900]); } catch (e) { } document.title = `Sua vez: mesa ${f.mesa}`; };
    toque(); avisoSistema('Chegou a sua vez', `Vá até a mesa ${f.mesa}. Senha ${f.num}.`); M.loop = setInterval(toque, 15000);
  }
  async function estouIndo() {
    const f = M.f; if (!f) return; M.visto = `${f.mesa}|${f.chamadoEm}`; alertas(); pintar();
    refF().update({ vistoEm: new Date().toISOString() }).catch(() => {});
  }

  /* ---------- pegar a senha ---------- */
  async function esperar(cond, ms = 6000) { const t0 = Date.now(); while (!cond() && Date.now() - t0 < ms) await new Promise(r => setTimeout(r, 100)); return cond(); }
  async function pegarSenha(el) {
    if (M.enviando) return; const m = M.m; if (!m || m.status !== 'aberto') return toast('A fila não está aberta agora.', true);
    const vs = vagasAbertas(), vid = vs.length === 1 ? vs[0].id : (($('#mc-v', el) || {}).value || ''), v = vs.find(x => x.id === vid);
    if (!v) return toast('Escolha a vaga.', true);
    const pedeDados = !P.user || !perfilOk(P.perfil); let dados = null;
    if (pedeDados) {
      const nome = $('#mc-n', el).value.trim().replace(/\s+/g, ' '), fone = $('#mc-t', el).value.replace(/\D/g, ''), cid = $('#mc-c', el).value.trim(), xp = $('#mc-x', el).value.trim();
      if (nome.split(' ').length < 2) return toast('Informe seu nome completo.', true); if (fone.length < 10) return toast('Informe o WhatsApp com DDD.', true); if (!cid) return toast('Informe sua cidade.', true);
      if (!$('#mc-l', el).checked) return toast('Autorize o uso dos dados para pegar a senha.', true);
      dados = { nome, telefone: fone, cidade: cid, resumo: xp || (P.perfil && P.perfil.resumo) || '' };
    }
    M.enviando = true; const b = $('#mc-ok', el); if (b) { b.disabled = true; b.textContent = 'Pegando a sua senha...'; }
    const falha = (t) => { M.enviando = false; if (b) { b.disabled = false; b.textContent = 'Pegar minha senha'; } if (t) toast(t, true); };
    try {
      if (!P.user) { P.rapidaDados = { ...dados, rapida: true };
        try { await auth.signInAnonymously(); } catch (er) { if (er && er.code === 'auth/operation-not-allowed') { falha(); P.rapidaDados = null; return telaAuth(() => { P.view = 'mutirao'; render(); }); } throw er; }
        await esperar(() => P.user && P.perfil); }
      if (!P.user) return falha('Não foi possível entrar. Tente de novo.');
      M.uid = null; ouvir(); await esperar(() => M.fOk, 4000); if (M.f) { M.enviando = false; P.rapidaDados = null; return pintar(); }
      if (dados) { const perfil = { ...(P.perfil || {}), ...dados }; await db.doc(`candidatos/${P.user.uid}`).set(dados, { merge: true }); P.perfil = perfil; }
      const minhas = docs(await sub(EID, 'apps').where('candUid', '==', P.user.uid).get());
      let a = minhas.find(x => x.vagaId === v.id);
      if (a && final(etapaC(a))) return falha(`Você já participou da seleção para ${v.titulo} e ela terminou. Escolha outra vaga do mutirão.`);
      if (!a) {
        const outra = minhas.find(x => !final(etapaC(x)) && x.vagaId !== v.id);
        if (typeof UMA_POR_VEZ !== 'undefined' && UMA_POR_VEZ && outra && !ehAnonimo()) return falha(`Você já está na seleção para ${outra.vagaTitulo}. Aqui você participa de uma seleção por vez: para entrar na fila, desista dela em Minhas candidaturas.`);
        if (outra && (m.vagaIds || []).includes(outra.vagaId)) a = outra;
      }
      if (!a) { const pub = { ...(P.perfil || {}) }; delete pub.lgpd; delete pub.criadoEm; delete pub.rapida; Object.keys(pub).forEach(k => pub[k] === undefined && delete pub[k]);
        const nova = { vagaId: v.id, vagaTitulo: v.titulo, candUid: P.user.uid, perfil: pub, etapa: 'inscrito', criadoEm: agora(), atualizadoEm: agora(), origem: ORIGEM_M, rapida: true, testes: [], mensagens: [], confirmacoes: {}, triagem: null, historico: [{ t: `Inscrição no ${m.titulo || 'mutirão'}`, em: agora() }] };
        await sub(EID, 'apps').doc(`${v.id}_${P.user.uid}`).set(nova); a = { id: `${v.id}_${P.user.uid}`, ...nova }; }
      await db.runTransaction(async tx => { const r = refM(), d = (await tx.get(r)).data() || {}; if (d.status !== 'aberto') throw Object.assign(new Error('A fila acabou de fechar.'), { code: 'fechada' });
        const num = (d.emitidos || 0) + 1; tx.update(r, { emitidos: num, esperando: [...(d.esperando || []), num] });
        tx.set(refF(), { appId: a.id, candUid: P.user.uid, vagaId: a.vagaId, num, status: 'aguardando', criadoEm: agora() }); });
      LS(CH, M.mid); M.enviando = false; P.rapidaDados = null; P.view = 'mutirao'; pintar(); toast('Pronto! Você está na fila.');
    } catch (er) { falha(er && er.code === 'fechada' ? er.message : er && er.code === 'permission-denied' ? 'Não foi possível pegar a senha agora. Avise a recepção do evento.' : msgErro(er)); }
  }
  function sairFila() {
    confirmar('Sair da fila? Você perde a sua senha. A candidatura continua em Minhas candidaturas.', async () => {
      try { await db.runTransaction(async tx => { const r = refM(), d = (await tx.get(r)).data() || {}, f = (await tx.get(refF())).data() || {}; if (f.status !== 'aguardando') throw Object.assign(new Error('Você já foi chamado(a). Vá até a mesa.'), { code: 'x' });
        tx.update(r, { esperando: (d.esperando || []).filter(n => n !== f.num) }); tx.update(refF(), { status: 'saiu', saiuEm: agora() }); }); toast('Você saiu da fila.'); }
      catch (er) { toast(er.code === 'x' ? er.message : msgErro(er), true); } }, 'Sair da fila', true);
  }

  /* ---------- tela ---------- */
  const diaTxt = m => { try { return new Date(m.data + 'T12:00').toLocaleDateString(window.RSI18N && RSI18N.lang === 'es' ? 'es' : 'pt-BR', { weekday: 'long', day: '2-digit', month: '2-digit' }); } catch (e) { return m.data; } };
  function vMut(el) {
    ouvir(); const m = M.m;
    if (!M.mid) { P.view = 'vagas'; return render(); }
    if (!m) { el.innerHTML = M.mErro ? `<div class="panel empty"><b>Mutirão não encontrado</b>Confira o QR code ou o link recebido. <div style="margin-top:12px"><button class="btn" data-mcv>Ver as vagas</button></div></div>` : '<div class="panel empty"><b>Carregando...</b></div>'; const b = $('[data-mcv]', el); if (b) b.onclick = () => go('vagas'); return; }
    const f = M.f, vs = vagasAbertas();
    const hero = `<section class="mc27-hero"><h1>${ic('grupo', 22)} ${esc(m.titulo || 'Mutirão de contratação')}</h1><p>${esc(P.emp.nome || '')} · ${esc(diaTxt(m))}, das ${esc(m.ini)} às ${esc(m.fim)}</p>${m.local ? `<p style="margin-top:4px">${ic('local', 15)} ${esc(m.local)}</p>` : ''}<div class="mc27-vg">${(m.vagas || []).map(v => `<span>${esc(v.titulo)}</span>`).join('')}</div></section>`;
    let corpo = '';
    if (!f) {
      if (m.status === 'encerrado') corpo = `<div class="mc27-card"><b>O mutirão já terminou.</b><p class="hint" style="margin:6px 0 0">Veja as outras vagas da empresa.</p><button class="btn lg" data-mcv style="margin-top:12px">Ver as vagas</button></div>`;
      else if (m.status !== 'aberto') corpo = `<div class="mc27-card"><div class="mc27-dica">${ic('relogio')}<span>${m.status === 'pausado' ? 'As inscrições estão pausadas neste momento. Tente de novo daqui a pouco.' : `A fila abre ${m.data === iso() ? 'hoje' : `no dia ${esc(fd(m.data))}`}, às ${esc(m.ini)}. Volte por este mesmo QR code.`}</span></div></div>`;
      else if (!vs.length) corpo = `<div class="mc27-card"><b>As vagas deste mutirão já foram preenchidas.</b><button class="btn lg" data-mcv style="margin-top:12px">Ver as vagas</button></div>`;
      else { const pede = !P.user || !perfilOk(P.perfil), p = P.perfil || {};
        corpo = `<div class="mc27-card"><h2 style="margin:0 0 4px;font-size:18px">Pegue a sua senha</h2><p class="hint" style="margin:0 0 12px">Leva 1 minuto. Depois é só esperar: esta tela avisa quando for a sua vez.</p>
          ${vs.length > 1 ? `<div class="fld"><label for="mc-v">Vaga</label><select class="inp" id="mc-v">${opts([['', 'Escolha a vaga'], ...vs.map(v => [v.id, v.titulo])], '')}</select></div>` : `<p style="margin:0 0 10px">Vaga: <b>${esc(vs[0].titulo)}</b></p>`}
          ${pede ? `<div class="fld"><label for="mc-n">Nome completo</label><input class="inp" id="mc-n" autocomplete="name" value="${esc(p.nome || '')}"></div><div class="fld"><label for="mc-t">WhatsApp</label><input class="inp" id="mc-t" type="tel" placeholder="(45) 99999-9999" autocomplete="tel" value="${esc(p.telefone || '')}"></div>
            <div class="fld"><label for="mc-c">Cidade</label><input class="inp" id="mc-c" value="${esc(p.cidade || '')}"></div><div class="fld"><label for="mc-x">Sua experiência, em poucas palavras (opcional)</label><textarea class="inp" id="mc-x" style="min-height:64px" maxlength="600">${esc(p.resumo || '')}</textarea></div>
            <label class="row hint" style="gap:8px;align-items:flex-start;margin-bottom:12px"><input type="checkbox" id="mc-l" style="margin-top:4px"> <span>Autorizo ${esc(P.emp.nome || 'a empresa')} a usar meus dados neste processo seletivo, conforme a LGPD. <a href="privacidade.html" target="_blank" rel="noopener">Política de Privacidade</a></span></label>`
            : `<p class="hint" style="margin:0 0 12px">Você vai entrar na fila como <b data-i18n-no>${esc(p.nome || '')}</b>.</p>`}
          <button class="btn lg" id="mc-ok">Pegar minha senha</button>${!P.user ? '<p class="hint" style="margin:10px 0 0;text-align:center">Já tem conta? <button type="button" class="lg-link" data-mce style="background:none;border:0;color:var(--pri);font:inherit;text-decoration:underline;cursor:pointer;padding:0">Entrar</button></p>' : ''}</div>`; }
    } else {
      const a = appMeu(), pos = posicao();
      if (f.status === 'aguardando' && m.status === 'encerrado') corpo = `<div class="mc27-card"><div class="mc27-sen"><span class="r">Sua senha</span><span class="s">${f.num}</span></div><div class="mc27-dica warn">${ic('relogio')}<span>O mutirão terminou antes de chegar a sua vez. Sua candidatura continua valendo: a empresa fala com você por Minhas candidaturas.</span></div></div>`;
      else if (f.status === 'aguardando') corpo = `<div class="mc27-card"><div class="mc27-sen"><span class="r">Sua senha</span><span class="s">${f.num}</span></div>
          <div class="mc27-pos"><div><b>${pos ? `${pos}º` : '-'}</b><span>na fila</span></div><div><b>${pos ? `${espera(pos)} min` : '-'}</b><span>mais ou menos</span></div></div>
          <div class="mc27-dica">${ic('seta')}<span>Pode esperar fora da sala. Deixe esta tela aberta: ela se atualiza sozinha e avisa quando for a sua vez.</span></div>
          ${M.aviso ? `<div class="mc27-dica ok">${ic('sino')}<span>Aviso ligado: o celular toca e vibra quando chamarem você. Não feche esta página.</span></div>` : `<button class="btn lg" id="mc-av">${ic('sino', 18)} Ativar o aviso com som</button>`}
          ${m.msgEspera ? `<div class="mc27-dica" style="margin-top:10px"><span>${esc(m.msgEspera)}</span></div>` : ''}
          <div class="row" style="justify-content:center;margin-top:12px"><button class="btn ghost sm" id="mc-sai" style="color:var(--bad)">Sair da fila</button></div></div>`;
      else if (f.status === 'chamado') { const visto = M.visto === `${f.mesa}|${f.chamadoEm}`;
        corpo = `<div class="mc27-card"><div class="mc27-sen"><span class="r">Sua senha ${f.num}</span><span class="s" style="color:var(--ok)">Mesa ${f.mesa}</span></div><div class="mc27-dica ok">${ic('seta')}<span>Chegou a sua vez. Vá até a mesa ${f.mesa}.</span></div></div>
          ${visto ? '' : `<div class="mc27-vez pulsa" role="alertdialog" aria-label="Chegou a sua vez"><h2>Chegou a sua vez!</h2><span class="s">Senha ${f.num}</span><span class="m">Mesa ${f.mesa}</span><span class="s">Vá até a mesa ${f.mesa}.</span><button class="btn" id="mc-vou">Estou indo</button></div>`}`; }
      else if (f.status === 'atendimento') corpo = `<div class="mc27-card"><div class="mc27-sen"><span class="r">Sua senha ${f.num}</span><span class="s" style="font-size:48px">Mesa ${f.mesa}</span></div><div class="mc27-dica ok">${ic('ok')}<span>Você está sendo atendido(a) agora. Boa conversa!</span></div></div>`;
      else if (f.status === 'ausente') corpo = `<div class="mc27-card"><div class="mc27-sen"><span class="r">Sua senha</span><span class="s">${f.num}</span></div><div class="mc27-dica warn">${ic('relogio')}<span>Chamamos a sua senha na mesa ${f.mesa || ''} e você não estava. Procure a recepção do evento: a equipe pode chamar você de novo.</span></div></div>`;
      else if (f.status === 'saiu') corpo = `<div class="mc27-card"><b>Você saiu da fila.</b><p class="hint" style="margin:6px 0 0">Sua candidatura continua em Minhas candidaturas.</p><button class="btn lg" data-mcm style="margin-top:12px">Minhas candidaturas</button></div>`;
      else { const et = a ? etapaC(a) : '', dec = a && a.decisao, ult = a && (a.mensagens || []).filter(x => x.de === 'rh').slice(-1)[0];
        if (dec && ['aprovado', 'reprovado'].includes(et)) corpo = `<div class="mc27-res ${et === 'aprovado' ? '' : 'bad'}"><h2>${et === 'aprovado' ? 'Você foi aprovado(a)!' : 'Resultado do processo'}</h2><p style="margin:0;white-space:pre-wrap" data-i18n-no>${esc(dec.msg || '')}</p></div>`;
        else if (a && ['entrevista', 'teste'].includes(et) && f.resultado === 'proxima') corpo = `<div class="mc27-res"><h2>Você passou para a próxima etapa!</h2>${ult ? `<p style="margin:0;white-space:pre-wrap" data-i18n-no>${esc(ult.t)}</p>` : ''}</div>`;
        else corpo = `<div class="mc27-card"><div class="mc27-dica ok">${ic('ok')}<span>Atendimento concluído. O resultado sai hoje: ele aparece nesta tela e em Minhas candidaturas.</span></div></div>`;
        corpo += '<button class="btn lg sec" data-mcm>Minhas candidaturas</button>'; }
    }
    el.innerHTML = `<div class="mc27">${hero}${corpo}</div>`;
    $$('[data-mcv]', el).forEach(b => b.onclick = () => go('vagas')); $$('[data-mcm]', el).forEach(b => b.onclick = () => go('minhas'));
    const ok = $('#mc-ok', el); if (ok) ok.onclick = () => pegarSenha(el);
    const en = $('[data-mce]', el); if (en) en.onclick = () => telaAuth(() => { P.view = 'mutirao'; render(); }, 'in');
    const av = $('#mc-av', el); if (av) av.onclick = ativarAviso;
    const sa = $('#mc-sai', el); if (sa) sa.onclick = sairFila;
    const vou = $('#mc-vou', el); if (vou) vou.onclick = estouIndo;
  }
  /* aviso em Minhas candidaturas para voltar à senha */
  function banner(el) {
    if (!M.mid || !M.m || !M.f || !['aguardando', 'chamado', 'atendimento'].includes(M.f.status) || M.m.status === 'encerrado' && M.f.status === 'aguardando' || $('#mc27-b', el)) return;
    const pos = posicao(), t = M.f.status === 'chamado' ? `Chegou a sua vez: vá até a mesa ${M.f.mesa}.` : M.f.status === 'atendimento' ? `Você está na mesa ${M.f.mesa}.` : `Você está na fila com a senha ${M.f.num}${pos ? ` (${pos}º)` : ''}.`;
    el.insertAdjacentHTML('afterbegin', `<div class="acao" id="mc27-b"><div style="flex:1"><b>${esc(M.m.titulo || 'Mutirão de contratação')}</b><div class="hint">${esc(t)}</div></div><button class="btn" data-mcs>Ver minha senha</button></div>`);
    $('[data-mcs]', el).onclick = () => go('mutirao');
  }
  { const _r = render; render = function () {
      if (P.view === 'mutirao') { try { menu(); if (typeof botaoDuvidas === 'function') botaoDuvidas(); const mn = $('#menu'); if (mn && !$('[data-v="mutirao"]', mn)) { mn.insertAdjacentHTML('afterbegin', '<button class="on" data-v="mutirao">Minha senha</button>'); $$('#menu button', mn).forEach(b => { if (b.dataset.v !== 'mutirao') b.classList.remove('on'); }); $('[data-v="mutirao"]', mn).onclick = () => go('mutirao'); } vMut($('#view')); } catch (e) { console.warn(e); } return; }
      const r = _r.apply(this, arguments); try { ouvir(); const mn = $('#menu'); if (mn && M.f && ['aguardando', 'chamado', 'atendimento'].includes(M.f.status) && !$('[data-v="mutirao"]', mn)) { mn.insertAdjacentHTML('afterbegin', '<button data-v="mutirao">Minha senha</button>'); $('[data-v="mutirao"]', mn).onclick = () => go('mutirao'); } if (P.view === 'minhas') banner($('#view')); } catch (e) { console.warn(e); } return r; }; }

  ((o) => (window.RSI18N && RSI18N.add) ? RSI18N.add(o) : (window.RSI18N_FILA = window.RSI18N_FILA || []).push(o))({
    '{} · {}, das {} às {}': '{} · {}, de {} a {}', 'Minha senha': 'Mi turno', 'Mutirão de contratação': 'Jornada de contratación', 'Pegue a sua senha': 'Toma tu turno',
    'Leva 1 minuto. Depois é só esperar: esta tela avisa quando for a sua vez.': 'Toma 1 minuto. Después solo espera: esta pantalla avisa cuando sea tu turno.',
    'Vaga': 'Vacante', 'Vaga:': 'Vacante:', 'Escolha a vaga': 'Elige la vacante', 'Nome completo': 'Nombre completo', 'Cidade': 'Ciudad',
    'Sua experiência, em poucas palavras (opcional)': 'Tu experiencia, en pocas palabras (opcional)',
    'Autorizo {} a usar meus dados neste processo seletivo, conforme a LGPD.': 'Autorizo a {} a usar mis datos en este proceso de selección, según la LGPD.',
    'Política de Privacidade': 'Política de Privacidad', 'Pegar minha senha': 'Tomar mi turno', 'Pegando a sua senha...': 'Tomando tu turno...',
    'Já tem conta?': '¿Ya tienes cuenta?', 'Entrar': 'Entrar', 'Você vai entrar na fila como': 'Vas a entrar en la fila como',
    'Sua senha': 'Tu turno', 'Sua senha {}': 'Tu turno {}', 'na fila': 'en la fila', 'mais ou menos': 'más o menos',
    'Pode esperar fora da sala. Deixe esta tela aberta: ela se atualiza sozinha e avisa quando for a sua vez.': 'Puedes esperar fuera de la sala. Deja esta pantalla abierta: se actualiza sola y avisa cuando sea tu turno.',
    'Ativar o aviso com som': 'Activar el aviso con sonido', 'Aviso ligado: o celular toca e vibra quando chamarem você. Não feche esta página.': 'Aviso activado: el celular suena y vibra cuando te llamen. No cierres esta página.',
    'Sair da fila': 'Salir de la fila', 'Chegou a sua vez!': '¡Llegó tu turno!', 'Senha {}': 'Turno {}', 'Mesa {}': 'Mesa {}', 'Vá até a mesa {}.': 'Ve a la mesa {}.',
    'Chegou a sua vez. Vá até a mesa {}.': 'Llegó tu turno. Ve a la mesa {}.', 'Estou indo': 'Ya voy',
    'Você está sendo atendido(a) agora. Boa conversa!': 'Te están atendiendo ahora. ¡Buena conversación!',
    'Chamamos a sua senha na mesa {} e você não estava. Procure a recepção do evento: a equipe pode chamar você de novo.': 'Llamamos tu turno en la mesa {} y no estabas. Busca la recepción del evento: el equipo puede llamarte de nuevo.',
    'Você saiu da fila.': 'Saliste de la fila.', 'Sua candidatura continua em Minhas candidaturas.': 'Tu postulación sigue en Mis postulaciones.',
    'Minhas candidaturas': 'Mis postulaciones', 'Você foi aprovado(a)!': '¡Fuiste aprobado(a)!', 'Resultado do processo': 'Resultado del proceso',
    'Você passou para a próxima etapa!': '¡Pasaste a la siguiente etapa!',
    'Atendimento concluído. O resultado sai hoje: ele aparece nesta tela e em Minhas candidaturas.': 'Atención concluida. El resultado sale hoy: aparece en esta pantalla y en Mis postulaciones.',
    'O mutirão já terminou.': 'La jornada ya terminó.', 'Veja as outras vagas da empresa.': 'Mira las otras vacantes de la empresa.', 'Ver as vagas': 'Ver las vacantes',
    'As vagas deste mutirão já foram preenchidas.': 'Las vacantes de esta jornada ya se llenaron.',
    'As inscrições estão pausadas neste momento. Tente de novo daqui a pouco.': 'Las inscripciones están en pausa en este momento. Intenta de nuevo en un rato.',
    'A fila abre hoje, às {}. Volte por este mesmo QR code.': 'La fila abre hoy, a las {}. Vuelve por este mismo código QR.',
    'A fila abre no dia {}, às {}. Volte por este mesmo QR code.': 'La fila abre el día {}, a las {}. Vuelve por este mismo código QR.',
    'O mutirão terminou antes de chegar a sua vez. Sua candidatura continua valendo: a empresa fala com você por Minhas candidaturas.': 'La jornada terminó antes de llegar tu turno. Tu postulación sigue valiendo: la empresa habla contigo por Mis postulaciones.',
    'Mutirão não encontrado': 'Jornada no encontrada', 'Confira o QR code ou o link recebido.': 'Revisa el código QR o el enlace recibido.', 'Carregando...': 'Cargando...',
    'Ver minha senha': 'Ver mi turno', 'Você está na fila com a senha {}.': 'Estás en la fila con el turno {}.', 'Você está na fila com a senha {} ({}).': 'Estás en la fila con el turno {} ({}).',
    'Chegou a sua vez: vá até a mesa {}.': 'Llegó tu turno: ve a la mesa {}.', 'Você está na mesa {}.': 'Estás en la mesa {}.',
    'Pronto! Você está na fila.': '¡Listo! Estás en la fila.', 'Aviso ligado. Deixe esta tela aberta.': 'Aviso activado. Deja esta pantalla abierta.',
    'Sair da fila? Você perde a sua senha. A candidatura continua em Minhas candidaturas.': '¿Salir de la fila? Pierdes tu turno. La postulación sigue en Mis postulaciones.',
    'Você saiu da fila.': 'Saliste de la fila.', 'Informe seu nome completo.': 'Escribe tu nombre completo.', 'Informe o WhatsApp com DDD.': 'Escribe el WhatsApp con el código de área.',
    'Informe sua cidade.': 'Escribe tu ciudad.', 'Autorize o uso dos dados para pegar a senha.': 'Autoriza el uso de los datos para tomar el turno.', 'Escolha a vaga.': 'Elige la vacante.',
    'A fila não está aberta agora.': 'La fila no está abierta ahora.', 'A fila acabou de fechar.': 'La fila acaba de cerrar.', 'Não foi possível pegar a senha agora. Avise a recepção do evento.': 'No fue posible tomar el turno ahora. Avisa a la recepción del evento.'
  });
})();
