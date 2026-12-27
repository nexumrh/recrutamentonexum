/* =====================================================================
   NEXUM Recrutamento: vídeo de apresentação de 30 segundos (27/12/2026)
   Portal do candidato (rs_candidato.html): em Meu perfil, o candidato grava
   "quem sou eu" em até 30 segundos pelo celular. O vídeo vai junto com cada
   candidatura em andamento nesta empresa (e com as próximas). Ele pode assistir,
   regravar ou apagar quando quiser.
   Recrutamento (index.html): a ficha do candidato mostra o vídeo para o
   recrutador assistir antes de chamar.
   Também mostra no portal "Dia de teste na loja" e "Dinâmica em grupo" no lugar
   de "Entrevista presencial" quando for o caso.
   Dados: as partes do vídeo vão na coleção videos com q = 90 (mesmas regras da
   entrevista gravada: o candidato grava as da própria candidatura, a equipe
   assiste); o perfil guarda só a data, a duração e o tipo do arquivo. Não precisa
   de regra nova no Firebase.
   Para voltar como era: apague a linha <script src="rs-video-apres-27dez.js..."> dos dois arquivos.
   ===================================================================== */
(function () {
  'use strict';
  const Q = 90, PARTE_V = 600000, MAX_S = 30;
  const SV = (d, w = 18) => `<svg viewBox="0 0 24 24" width="${w}" height="${w}" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const IC = { cam: '<path d="M23 7l-7 5 7 5z"/><rect x="1" y="5" width="15" height="14" rx="2"/>', play: '<path d="M7 4l13 8-13 8z"/>', lixo: '<path d="M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14"/>', ok: '<path d="M20 6 9 17l-5-5"/>', rec: '<circle cx="12" cy="12" r="7"/>', pare: '<rect x="6" y="6" width="12" height="12" rx="2"/>' };
  const ic = (k, w) => SV(IC[k] || '', w);
  const fdt2 = s => s ? new Date(s).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }) : '';
  const css = `
.va27{border:1px solid var(--line);border-radius:16px;padding:14px 16px;margin:0 0 14px;background:var(--card,#fff)}
.va27 h3{display:flex;align-items:center;gap:8px;margin:0 0 4px;font-size:16px}
.va27 .a{display:flex;gap:8px;flex-wrap:wrap;margin-top:10px}
.va27 video{width:100%;max-width:360px;border-radius:12px;background:#000;display:block;margin-top:10px}
.va27-g{position:relative;background:#000;border-radius:14px;overflow:hidden;aspect-ratio:3/4;max-height:56vh;margin:0 auto;max-width:420px}
.va27-g video{width:100%;height:100%;object-fit:cover;display:block}
.va27-g .tm{position:absolute;top:10px;left:10px;display:flex;align-items:center;gap:6px;background:rgba(0,0,0,.55);color:#fff;border-radius:999px;padding:4px 10px;font-size:13px;font-variant-numeric:tabular-nums}
.va27-g .tm i{width:9px;height:9px;border-radius:50%;background:#F04438;display:none}.va27-g.gravando .tm i{display:inline-block;animation:va27p 1s infinite}
.va27-g .br{position:absolute;left:0;bottom:0;height:4px;background:#F04438;width:0;transition:width .25s linear}
@keyframes va27p{50%{opacity:.25}}
.va27-d{margin:10px 0 0;padding-left:18px;font-size:13px;color:var(--ink3);line-height:1.6}`;
  if (!document.getElementById('va27-css')) document.head.insertAdjacentHTML('beforeend', `<style id="va27-css">${css}</style>`);

  const b64DeBlob = blob => new Promise((ok, er) => { const r = new FileReader(); r.onload = () => ok(String(r.result).split(',')[1] || ''); r.onerror = er; r.readAsDataURL(blob); });
  const blobDeB64 = (b64, mime) => { const bin = atob(b64), u8 = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i); return new Blob([u8], { type: mime || 'video/webm' }); };

  /* ======================= Recrutamento: ficha ======================= */
  if (typeof S !== 'undefined' && S && S.d && typeof abrirCand === 'function') {
    const carregar = async a => { const mv = (a.perfil || {}).apresVideo || {}; let partes = [];
      if (mv.total) { for (let k = 0; k < mv.total; k++) { const s = await sub(S.eid, 'videos').doc(`${a.id}_q${Q}_p${k}`).get(); if (!s.exists) { partes = []; break; } partes.push(s.data().data); } }
      if (!partes.length) { const s = await sub(S.eid, 'videos').where('appId', '==', a.id).get(), l = s.docs.map(d => d.data()).filter(d => +d.q === Q).sort((x, y) => x.parte - y.parte); if (l.length && l.length === (l[0].total || l.length)) { partes = l.map(d => d.data); mv.mime = mv.mime || l[0].mime; } }
      return partes.length ? URL.createObjectURL(blobDeB64(partes.join(''), mv.mime)) : null; };
    const ficha = (id, aba) => { const m = $('#modal-root .modal'), a = S.d.apps.find(x => x.id === id), body = m && $('#cd-body', m); if (!a || !body || aba !== 'resumo' || $('#va27-f', body)) return;
      const mv = (a.perfil || {}).apresVideo; if (!mv || !mv.em) return; if (typeof ocultar === 'function' && ocultar(a)) return;
      body.insertAdjacentHTML('afterbegin', `<div class="va27" id="va27-f"><h3>${ic('cam', 18)} Vídeo de apresentação <span class="hint" style="font-weight:400;font-size:13px">${mv.dur ? mv.dur + ' segundos · ' : ''}gravado em ${fdt2(mv.em)}</span></h3><p class="hint" style="margin:0">O candidato gravou quem ele é. Vale assistir antes de chamar.</p><div class="a"><button class="btn sm" id="va27-ver">${ic('play', 15)} Assistir</button></div><div id="va27-v"></div></div>`);
      const b = $('#va27-ver', body); b.onclick = async () => { b.disabled = true; b.lastChild.textContent = ' Carregando…'; try { const u = await carregar(a); if (!u) { b.disabled = false; b.lastChild.textContent = ' Procurar de novo'; return toast('O vídeo ainda está chegando. Tente daqui a pouco.', true); }
        $('#va27-v', body).innerHTML = `<video src="${u}" controls playsinline autoplay preload="metadata"></video>`; b.remove(); } catch (er) { b.disabled = false; b.lastChild.textContent = ' Assistir'; toast(msgErro(er), true); } }; };
    { const _ac = abrirCand; abrirCand = function (id, aba) { const r = _ac.apply(this, arguments); try { ficha(id, aba || 'resumo'); } catch (e) { console.warn(e); } return r; }; }
    return;
  }

  /* ======================= Portal do candidato ======================= */
  if (typeof P === 'undefined' || typeof render !== 'function' || typeof EID === 'undefined') return;
  const IDB = (() => { let p = null; const abrir = () => p || (p = new Promise((ok, er) => { try { const r = indexedDB.open('nexum-apres', 1); r.onupgradeneeded = () => r.result.createObjectStore('v'); r.onsuccess = () => ok(r.result); r.onerror = () => er(r.error); } catch (e) { er(e); } }));
    const tx = async (modo, f) => { const db = await abrir(); return new Promise((ok, er) => { const t = db.transaction('v', modo), s = t.objectStore('v'), r = f(s); t.oncomplete = () => ok(r && r.result); t.onerror = () => er(t.error); }); };
    return { get: k => tx('readonly', s => s.get(k)).catch(() => null), set: (k, v) => tx('readwrite', s => s.put(v, k)).catch(() => null), del: k => tx('readwrite', s => s.delete(k)).catch(() => null) }; })();
  const meta = () => (P.perfil || {}).apresVideo || null;
  const final2 = a => { try { return final(etapaC(a)); } catch (e) { return ['aprovado', 'reprovado', 'desistiu'].includes(a.etapa) || a.desistiu; } };

  async function partesLocais() { const m = meta(); if (!m || !P.user) return null; const l = await IDB.get('v:' + P.user.uid); if (l && l.em === m.em && l.b64) return l.b64;
    /* outro aparelho: pega de uma candidatura que já tem o vídeo */
    for (const a of (P.apps || [])) { const am = (a.perfil || {}).apresVideo; if (!am || am.em !== m.em || am.subido !== a.id || !am.total) continue;
      try { const ps = []; for (let k = 0; k < am.total; k++) { const s = await sub(EID, 'videos').doc(`${a.id}_q${Q}_p${k}`).get(); if (!s.exists) throw 0; ps.push(s.data().data); } const b64 = ps.join(''); IDB.set('v:' + P.user.uid, { em: m.em, b64, mime: m.mime }); return b64; } catch (e) { } }
    return null; }

  async function enviarPara(a, b64, m) {
    const total = Math.ceil(b64.length / PARTE_V), ant = ((a.perfil || {}).apresVideo || {}).subido === a.id ? +((a.perfil || {}).apresVideo || {}).total || 0 : 0;
    for (let k = 0; k < total; k++) await sub(EID, 'videos').doc(`${a.id}_q${Q}_p${k}`).set({ appId: a.id, candUid: P.user.uid, q: Q, parte: k, total, mime: m.mime, data: b64.slice(k * PARTE_V, (k + 1) * PARTE_V), em: agora() });
    for (let k = total; k < ant; k++) await sub(EID, 'videos').doc(`${a.id}_q${Q}_p${k}`).delete().catch(() => { });
    const nm = { em: m.em, dur: m.dur, mime: m.mime, total, subido: a.id };
    await sub(EID, 'apps').doc(a.id).update({ 'perfil.apresVideo': nm }); a.perfil = { ...(a.perfil || {}), apresVideo: nm };
  }
  let sincronizando = false;
  async function sincronizar() {
    if (sincronizando || !P.user || !meta()) return; const m = meta(), faltam = (P.apps || []).filter(a => !final2(a) && !(((a.perfil || {}).apresVideo || {}).subido === a.id && a.perfil.apresVideo.em === m.em)); if (!faltam.length) return;
    sincronizando = true; try { const b64 = await partesLocais(); if (!b64) return; for (const a of faltam) { try { await enviarPara(a, b64, m); } catch (e) { console.warn(e); } } } finally { sincronizando = false; }
  }

  async function salvar(blob, dur, mime) {
    const b64 = await b64DeBlob(blob); if (b64.length > PARTE_V * 6) throw new Error('O vídeo ficou grande demais. Grave de novo, um pouco mais curto.');
    const m = { em: agora(), dur, mime };
    await db.doc(`candidatos/${P.user.uid}`).set({ apresVideo: m }, { merge: true }); P.perfil = { ...(P.perfil || {}), apresVideo: m };
    await IDB.set('v:' + P.user.uid, { em: m.em, b64, mime });
    for (const a of (P.apps || []).filter(a => !final2(a))) await enviarPara(a, b64, m);
  }
  async function apagar() {
    for (const a of (P.apps || [])) { const am = (a.perfil || {}).apresVideo; if (!am) continue; if (am.subido === a.id) for (let k = 0; k < (+am.total || 3); k++) await sub(EID, 'videos').doc(`${a.id}_q${Q}_p${k}`).delete().catch(() => { });
      if (!final2(a)) await sub(EID, 'apps').doc(a.id).update({ 'perfil.apresVideo': null }).catch(() => { }); }
    await db.doc(`candidatos/${P.user.uid}`).set({ apresVideo: null }, { merge: true }); P.perfil = { ...(P.perfil || {}), apresVideo: null }; await IDB.del('v:' + P.user.uid);
  }

  function gravar() {
    if (!navigator.mediaDevices || !window.MediaRecorder) return toast('Este navegador não grava vídeo. Abra o portal no Chrome ou no Safari do celular.', true);
    let stream = null, rec = null, pedacos = [], t0 = 0, iv = null, blob = null, dur = 0, mime = '';
    const parar = () => { try { if (rec && rec.state !== 'inactive') rec.stop(); } catch (e) { } clearInterval(iv); };
    const soltar = () => { parar(); if (stream) stream.getTracks().forEach(t => t.stop()); stream = null; };
    modal('Vídeo de apresentação', `<div class="va27-g" id="va27-g"><video id="va27-cam" playsinline muted autoplay></video><div class="tm"><i></i><span id="va27-t">0:${String(MAX_S).padStart(2, '0')}</span></div><div class="br" id="va27-br"></div></div>
      <ul class="va27-d"><li>Diga seu nome, o que você já fez e por que quer trabalhar aqui.</li><li>Fique num lugar com luz de frente e sem barulho.</li><li>Até ${MAX_S} segundos. Pode gravar de novo quantas vezes quiser.</li></ul>`,
      { size: 'sm', foot: '<button class="btn sec" id="va27-c">Cancelar</button><button class="btn" id="va27-b">' + ic('rec', 16) + ' Começar a gravar</button>', onMount: async m => {
        const cam = $('#va27-cam', m), btn = $('#va27-b', m), g = $('#va27-g', m), fechar = () => { soltar(); closeModal(); };
        $('#va27-c', m).onclick = fechar; $$('[data-close]', m).forEach(x => x.onclick = fechar);
        const ligar = async () => { try { stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user', width: { ideal: 480 }, height: { ideal: 640 } }, audio: true }); cam.srcObject = stream; cam.muted = true; cam.controls = false; await cam.play().catch(() => { }); }
          catch (er) { toast('Não deu para abrir a câmera. Permita a câmera e o microfone para este site e tente de novo.', true); fechar(); return false; } return true; };
        if (!await ligar()) return;
        const iniciar = () => { mime = ['video/webm;codecs=vp8,opus', 'video/webm', 'video/mp4'].find(t => MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(t)) || '';
          try { rec = new MediaRecorder(stream, { ...(mime ? { mimeType: mime } : {}), videoBitsPerSecond: 250000, audioBitsPerSecond: 32000 }); } catch (e) { rec = new MediaRecorder(stream); }
          pedacos = []; rec.ondataavailable = e => { if (e.data && e.data.size) pedacos.push(e.data); };
          rec.onstop = () => { dur = Math.min(MAX_S, Math.max(1, Math.round((Date.now() - t0) / 1000))); const tipo = (rec.mimeType || mime || 'video/webm').split(';')[0]; mime = tipo; blob = new Blob(pedacos, { type: tipo }); g.classList.remove('gravando');
            if (stream) stream.getTracks().forEach(t => t.stop()); stream = null; cam.srcObject = null; cam.src = URL.createObjectURL(blob); cam.muted = false; cam.controls = true; cam.play().catch(() => { });
            $('#va27-t', m).textContent = `${dur} s`; btn.innerHTML = `${ic('ok', 16)} Usar este vídeo`; btn.dataset.f = 'usar'; $('#va27-c', m).textContent = 'Gravar de novo'; $('#va27-c', m).onclick = async () => { cam.removeAttribute('src'); cam.load(); btn.dataset.f = ''; btn.innerHTML = `${ic('rec', 16)} Começar a gravar`; $('#va27-c', m).textContent = 'Cancelar'; $('#va27-c', m).onclick = fechar; $('#va27-br', m).style.width = '0'; $('#va27-t', m).textContent = `0:${MAX_S}`; await ligar(); }; };
          rec.start(1000); t0 = Date.now(); g.classList.add('gravando'); btn.dataset.f = 'parar'; btn.innerHTML = `${ic('pare', 16)} Parar`;
          iv = setInterval(() => { const s = (Date.now() - t0) / 1000, r = Math.max(0, MAX_S - s); $('#va27-t', m).textContent = `0:${String(Math.ceil(r)).padStart(2, '0')}`; $('#va27-br', m).style.width = Math.min(100, s / MAX_S * 100) + '%'; if (s >= MAX_S) parar(); }, 250); };
        btn.onclick = async () => { const f = btn.dataset.f;
          if (f === 'parar') return parar();
          if (f === 'usar') { btn.disabled = true; btn.textContent = 'Enviando…'; try { await salvar(blob, dur, mime); closeModal(); toast('Vídeo salvo. Ele vai junto com as suas candidaturas.'); render(); } catch (er) { btn.disabled = false; btn.innerHTML = `${ic('ok', 16)} Usar este vídeo`; toast(msgErro(er), true); } return; }
          iniciar(); };
      } });
  }

  async function assistir(box) { const v = $('#va27-pv', box); if (v) { v.remove(); return; } const b64 = await partesLocais(); if (!b64) return toast('Não achamos o vídeo neste aparelho. Grave de novo, se quiser.', true);
    box.insertAdjacentHTML('beforeend', `<video id="va27-pv" src="${URL.createObjectURL(blobDeB64(b64, (meta() || {}).mime))}" controls playsinline autoplay></video>`); }

  function painel(el) {
    if (P.view !== 'perfil' || !P.user || !el || $('#va27-p', el)) return; const m = meta(), n = (P.apps || []).filter(a => !final2(a) && ((a.perfil || {}).apresVideo || {}).subido === a.id).length;
    const h = `<section class="va27" id="va27-p"><h3>${ic('cam', 18)} Vídeo de apresentação</h3><p class="hint" style="margin:0">${m && m.em ? `Gravado em ${fdt2(m.em)}${m.dur ? `, ${m.dur} segundos` : ''}. ${n ? `Vai junto com ${n === 1 ? 'a sua candidatura' : `as suas ${n} candidaturas`} em andamento.` : 'Vai junto com as próximas candidaturas.'}` : `Grave quem é você em até ${MAX_S} segundos. Quem recruta assiste antes de chamar, e em vagas de atendimento isso conta muito.`}</p>
      <div class="a">${m && m.em ? `<button class="btn sec sm" data-va="ver">${ic('play', 15)} Assistir</button><button class="btn sec sm" data-va="gravar">${ic('cam', 15)} Gravar de novo</button><button class="btn ghost sm" data-va="apagar" style="color:var(--bad)">${ic('lixo', 15)} Apagar</button>` : `<button class="btn sm" data-va="gravar">${ic('cam', 15)} Gravar meu vídeo</button>`}</div></section>`;
    const pri = $('section.panel', el); if (pri) pri.insertAdjacentHTML('afterend', h); else el.insertAdjacentHTML('afterbegin', h);
    const box = $('#va27-p', el);
    $$('[data-va]', box).forEach(b => b.onclick = () => { const f = b.dataset.va; if (f === 'gravar') return gravar(); if (f === 'ver') return assistir(box);
      if (f === 'apagar') { if (typeof confirmar === 'function') confirmar('Apagar o vídeo de apresentação? Ele sai também das suas candidaturas.', async () => { try { await apagar(); toast('Vídeo apagado.'); render(); } catch (er) { toast(msgErro(er), true); } }, 'Apagar', true);
        else (async () => { try { await apagar(); toast('Vídeo apagado.'); render(); } catch (er) { toast(msgErro(er), true); } })(); } });
  }

  /* "Dia de teste na loja" e "Dinâmica em grupo" no lugar de "Entrevista presencial" */
  function rotulos() { (P.ents || []).filter(e => e.diaTeste || e.dinamica).forEach(e => { $$(`[data-ics="${e.id}"]`).forEach(b => { const box = b.closest('.acao') || b.parentElement, t = box && $('b', box); if (t && !t.dataset.va27) { t.dataset.va27 = 1; t.textContent = e.diaTeste ? `Dia de teste na ${e.diaTeste.loja || 'loja'}` : 'Dinâmica em grupo presencial'; } }); }); }

  { const _r = render; render = function () { const r = _r.apply(this, arguments); try { painel($('#view')); rotulos(); sincronizar(); } catch (e) { console.warn(e); } return r; }; }
  new MutationObserver(() => { try { rotulos(); } catch (e) { } }).observe(document.body, { childList: true, subtree: true });
  setInterval(() => { try { sincronizar(); } catch (e) { } }, 20000);
})();
