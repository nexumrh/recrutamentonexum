/* =====================================================================
   Leitura pela IA (27/12/2026): peça comum do recrutador e do Portal do candidato.
   - Lê currículo em PDF ou foto e devolve os dados do perfil (nome, contato, cidade,
     resumo, experiências, formação e habilidades). Só o que está escrito.
   - Grava a resposta falada (microfone do celular ou do computador) e transcreve.
   - Lê a foto de um documento da admissão e diz se está legível e o que aparece.
   Tudo passa pelo servidor NEXUM (as chaves da IA ficam lá), com o login anônimo do
   projeto nexum-30044, igual à OLY. Nada daqui grava no banco: quem usa decide.
   O que a IA não deve devolver (LGPD): idade, nascimento, estado civil, sexo, cor,
   religião, saúde, filhos, aparência, endereço completo e números de documentos
   do currículo. O áudio não fica guardado: só o texto que a pessoa confere.
   Para voltar: tirar a linha deste arquivo (e as dos módulos rs-ia-*) do HTML.
   ===================================================================== */
(function () {
  if (window.RSL) return;
  const CFG = { apiKey: 'AIzaSyDdcLJdO2qnmiGsR1EsKFu-uJfs4FRNvA4', authDomain: 'nexum-30044.firebaseapp.com', projectId: 'nexum-30044', storageBucket: 'nexum-30044.firebasestorage.app', messagingSenderId: '988792881104', appId: '1:988792881104:web:c0517c2b62b6e9f14603d5' };
  const URL_IA = 'https://nexumrh.wevellenerrera21.workers.dev';
  const M_TEXTO = ['openai/gpt-oss-120b', 'openai/gpt-oss-20b'], M_VISAO = ['qwen/qwen3.8-27b', 'meta-llama/llama-4-scout-17b-16e-instruct'], M_AUDIO = ['whisper-large-v3-turbo', 'whisper-large-v3'];
  const IC = (d, t = 16) => `<svg viewBox="0 0 24 24" width="${t}" height="${t}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="vertical-align:-3px;flex:none">${d}</svg>`;
  const I = {
    mic: IC('<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>'),
    stop: IC('<rect x="6" y="6" width="12" height="12" rx="2"/>'),
    doc: IC('<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h4"/>'),
    sub: IC('<path d="M12 16V4M7 9l5-5 5 5"/><path d="M5 20h14"/>'),
    ok: IC('<path d="M5 12l4 4 10-10"/>'),
    alerta: IC('<path d="M12 3 2 20h20z"/><path d="M12 10v4M12 17h.01"/>'),
    ia: IC('<path d="M12 3l1.8 4.7L18.5 9.5l-4.7 1.8L12 16l-1.8-4.7L5.5 9.5l4.7-1.8z"/><path d="M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z"/>'),
    x: IC('<path d="M6 6l12 12M18 6L6 18"/>'),
    user: IC('<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>'),
    rel: IC('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>')
  };
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

  /* ---------- login anônimo no projeto da NEXUM, só para falar com o servidor ---------- */
  async function token() {
    try { const ap = firebase.apps.find(a => a.name === 'nexum-suporte') || firebase.initializeApp(CFG, 'nexum-suporte'); const au = ap.auth(); if (!au.currentUser) await au.signInAnonymously(); return await au.currentUser.getIdToken(); } catch (e) { return ''; }
  }
  async function enviar(rota, o) {
    const t = await token(); const h = Object.assign({}, o.headers || {}); if (t) h.Authorization = 'Bearer ' + t;
    return fetch(URL_IA + rota, Object.assign({}, o, { headers: h }));
  }
  const erroIA = st => st === 429 ? 'A IA atingiu o limite de uso agora. Tente de novo em alguns minutos.' : st === 413 ? 'O arquivo é grande demais para a IA. Use uma foto menor ou um PDF com menos páginas.' : st === -1 ? 'Sem conexão com a IA. Verifique a internet.' : `A IA não respondeu agora${st ? ` (erro ${st})` : ''}. Tente de novo em instantes.`;
  async function chat(messages, { visao = false, maxTok = 1800 } = {}) {
    let ult = 0;
    for (const md of visao ? M_VISAO : M_TEXTO) for (const js of [true, false]) {
      try {
        const r = await enviar('/ia/groq', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ model: md, temperature: 0.1, max_tokens: maxTok, messages, ...(js ? { response_format: { type: 'json_object' } } : {}) }) });
        if (r.ok) { const j = await r.json(); const t = String(((j.choices || [])[0] || {}).message ? j.choices[0].message.content || '' : '').trim(); if (t) return t; }
        ult = r.status; if (r.status === 429 || r.status === 413 || r.status === 401) throw new Error(erroIA(r.status)); if (r.status !== 400) break;
      } catch (e) { if (/IA|arquivo/.test(e.message || '')) throw e; ult = -1; break; }
    }
    throw new Error(erroIA(ult));
  }
  function lerJson(t) {
    t = String(t || '').replace(/<think>[\s\S]*?<\/think>/gi, '').replace(/```(?:json)?/gi, '');
    const i = t.indexOf('{'), f = t.lastIndexOf('}'); if (i < 0 || f <= i) throw new Error('A IA respondeu num formato inesperado. Tente de novo.');
    try { return JSON.parse(t.slice(i, f + 1)); } catch (e) { throw new Error('A IA respondeu num formato inesperado. Tente de novo.'); }
  }

  /* ---------- arquivos: foto reduzida, texto do PDF ou páginas do PDF em foto ---------- */
  const lerUrl = f => new Promise((ok, err) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = () => err(new Error('Não foi possível abrir o arquivo.')); r.readAsDataURL(f); });
  const carregarImg = u => new Promise((ok, err) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => err(new Error('Não foi possível abrir a imagem. Envie em JPG, PNG ou PDF.')); i.src = u; });
  async function reduzir(dataUrl, lado = 1600, q = 0.82) {
    const im = await carregarImg(dataUrl), k = Math.min(1, lado / Math.max(im.width, im.height)), c = document.createElement('canvas');
    c.width = Math.max(1, Math.round(im.width * k)); c.height = Math.max(1, Math.round(im.height * k)); const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(im, 0, 0, c.width, c.height);
    return c.toDataURL('image/jpeg', q);
  }
  let _pdf = null;
  async function pdfjs() {
    if (_pdf) return _pdf; if (window.pdfjsLib) { _pdf = window.pdfjsLib; return _pdf; }
    await new Promise((ok, err) => { const s = document.createElement('script'); s.src = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js'; s.onload = ok; s.onerror = () => err(new Error('Não foi possível abrir o leitor de PDF. Verifique a internet.')); document.head.appendChild(s); });
    _pdf = window.pdfjsLib; _pdf.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js'; return _pdf;
  }
  const bytesDe = dataUrl => { const bin = atob(dataUrl.split(',')[1] || ''), u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i); return u; };
  /* devolve { texto } quando o PDF tem texto, ou { imagens } com as primeiras páginas em foto (PDF escaneado) */
  async function lerPdf(dataUrl, paginasFoto = 2) {
    const lib = await pdfjs(), d = await lib.getDocument({ data: bytesDe(dataUrl) }).promise; let t = '';
    for (let p = 1; p <= Math.min(d.numPages, 4); p++) t += (await (await d.getPage(p)).getTextContent()).items.map(x => x.str).join(' ') + '\n';
    if (t.replace(/\s+/g, '').length >= 150) return { texto: t.slice(0, 9000), paginas: d.numPages };
    const imagens = [];
    for (let p = 1; p <= Math.min(d.numPages, paginasFoto); p++) { const pg = await d.getPage(p), v0 = pg.getViewport({ scale: 1 }), v = pg.getViewport({ scale: Math.min(2.2, 1500 / Math.max(v0.width, v0.height)) }), c = document.createElement('canvas'); c.width = v.width; c.height = v.height; const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); await pg.render({ canvasContext: g, viewport: v }).promise; imagens.push(c.toDataURL('image/jpeg', 0.8)); }
    return { imagens, paginas: d.numPages };
  }
  /* arquivo escolhido: { conteudo: {texto}|{imagens}, anexo: {nome,tipo,data} para guardar no perfil } */
  async function prepararArquivo(f, maxAnexo = 700000) {
    if (!f) throw new Error('Escolha um arquivo.');
    const pdf = /pdf/i.test(f.type) || /\.pdf$/i.test(f.name || ''), img = /^image\//.test(f.type) || /\.(jpe?g|png|webp|heic|heif)$/i.test(f.name || '');
    if (!pdf && !img) throw new Error('Envie o currículo em PDF ou em foto (JPG ou PNG).');
    if (f.size > 15 * 1024 * 1024) throw new Error('Arquivo grande demais (máximo de 15 MB).');
    const u = await lerUrl(f);
    if (img) { const g = await reduzir(u, 1600, 0.82), anexo = g.length <= maxAnexo ? { nome: String(f.name || 'curriculo').replace(/\.\w+$/, '') + '.jpg', tipo: 'image/jpeg', data: g } : null; return { conteudo: { imagens: [g] }, anexo }; }
    const c = await lerPdf(u); return { conteudo: c, anexo: u.length <= maxAnexo ? { nome: f.name || 'curriculo.pdf', tipo: 'application/pdf', data: u } : null };
  }

  /* ---------- currículo -> perfil ---------- */
  const SENS = /(estado civil|sexo|g[eê]nero|nacionalidade|naturalidade|religi[aã]o|ra[cç]a|etnia|data de nascimento|nascid[oa] em|nascimento|idade|filhos|cpf|rg|cnh|pis|endere[cç]o|cep)\s*[:\-–]\s*[^\n;|]*/gi;
  function limpar(s, max) {
    return String(s || '').replace(SENS, '').replace(/\b\d{3}\.?\d{3}\.?\d{3}-?\d{2}\b/g, '').replace(/\b\d{2}\s*anos de idade\b/gi, '').replace(/\b(solteir[oa]|casad[oa]|divorciad[oa]|vi[uú]v[oa])\b/gi, '').replace(/\s{2,}/g, ' ').trim().slice(0, max);
  }
  const SIT = s => /curs|andamento|incomplet/i.test(s || '') ? 'Cursando' : /tranc/i.test(s || '') ? 'Trancado' : 'Concluído';
  function normalizarPerfil(j) {
    j = j || {}; const s = (x, m) => limpar(x, m);
    const tel = String(j.telefone || '').replace(/\D/g, '').replace(/^55(?=\d{10,11}$)/, '').slice(0, 11);
    const email = String(j.email || '').trim().toLowerCase(); const hab = [...(Array.isArray(j.habilidades) ? j.habilidades : []), ...(Array.isArray(j.idiomas) ? j.idiomas : [])].map(x => s(x, 60)).filter(Boolean);
    return {
      nome: s(j.nome, 120).replace(/[^A-Za-zÀ-ÿ' .-]/g, '').replace(/\s+/g, ' ').trim(),
      telefone: tel.length >= 10 ? tel : '', email: /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) ? email.slice(0, 120) : '',
      cidade: s(j.cidade, 80), cargo: s(j.cargo, 80), resumo: s(j.resumo, 1200),
      experiencias: (Array.isArray(j.experiencias) ? j.experiencias : []).map(x => ({ cargo: s(x && x.cargo, 80), empresa: s(x && x.empresa, 80), periodo: s(x && x.periodo, 40), atividades: s(x && x.atividades, 300) })).filter(x => x.cargo || x.empresa).slice(0, 8),
      formacao: (Array.isArray(j.formacao) ? j.formacao : []).map(x => ({ curso: s(x && x.curso, 100), instituicao: s(x && x.instituicao, 100), situacao: SIT(x && x.situacao) })).filter(x => x.curso).slice(0, 6),
      habilidades: [...new Set(hab)].slice(0, 15), legivel: j.legivel !== false
    };
  }
  const SCHEMA = '{"nome":"nome completo","telefone":"WhatsApp só com números e DDD","email":"","cidade":"Cidade/UF","cargo":"cargo ou área que a pessoa procura, se aparecer","resumo":"até 4 frases na primeira pessoa (eu), só com o que aparece","experiencias":[{"cargo":"","empresa":"","periodo":"ex.: 2023 a 2025","atividades":"1 frase"}],"formacao":[{"curso":"","instituicao":"","situacao":"Concluído ou Cursando ou Trancado"}],"habilidades":["até 12 itens curtos"],"idiomas":["ex.: Espanhol intermediário"],"legivel":true}';
  const REGRAS = 'Use só o que está escrito; não invente nada e deixe vazio o que não aparece. Não devolva nem comente CPF, RG, CNH, PIS, data de nascimento, idade, estado civil, sexo, gênero, cor, religião, saúde, deficiência, filhos, aparência ou foto, nem endereço completo (só a cidade). Escreva em português do Brasil.';
  async function lerCurriculo(f) {
    const prep = await prepararArquivo(f), c = prep.conteudo;
    const sis = `Você lê currículos para preencher o cadastro de um candidato a emprego no Brasil. ${REGRAS} Se a imagem não for um currículo ou estiver ilegível, devolva "legivel": false. Responda SOMENTE com JSON no formato ${SCHEMA}.`;
    const msgs = c.texto ? [{ role: 'system', content: sis }, { role: 'user', content: 'Texto do currículo:\n' + c.texto }]
      : [{ role: 'system', content: sis }, { role: 'user', content: [{ type: 'text', text: 'Leia o currículo da imagem e preencha o JSON.' }, ...c.imagens.map(u => ({ type: 'image_url', image_url: { url: u } }))] }];
    const p = normalizarPerfil(lerJson(await chat(msgs, { visao: !c.texto })));
    if (!p.legivel || (!p.nome && !p.experiencias.length && !p.resumo)) throw new Error('A IA não conseguiu ler este currículo. Tente uma foto mais nítida, de frente e com boa luz, ou o PDF.');
    return { perfil: p, anexo: prep.anexo };
  }
  async function perfilDeFala(texto) {
    const sis = `Uma pessoa contou, falando, a própria história profissional para se candidatar a uma vaga. O texto veio de uma transcrição automática e pode ter erros. Organize em um perfil de candidato, corrigindo só o português, na primeira pessoa. ${REGRAS} Responda SOMENTE com JSON no formato ${SCHEMA}.`;
    return normalizarPerfil(lerJson(await chat([{ role: 'system', content: sis }, { role: 'user', content: String(texto || '').slice(0, 4000) }])));
  }
  /* vagas abertas que combinam com o perfil: [{id, nota 0-10, motivo}] (sugestão; quem decide é o recrutador) */
  async function vagasQueCombinam(perfil, vagas) {
    const vs = (vagas || []).slice(0, 25).map((v, i) => `[V${i + 1}] ${v.titulo}${v.area ? ` (área ${v.area})` : ''}${v.loja ? `, ${v.loja}` : ''}. ${String(v.requisitos || v.descricao || '').replace(/\s+/g, ' ').slice(0, 280)}`);
    if (!vs.length) return [];
    const p = perfil || {}, txt = `PERFIL\nCargo procurado: ${p.cargo || '-'}\nResumo: ${p.resumo || '-'}\nExperiência: ${(p.experiencias || []).map(x => `${x.cargo} em ${x.empresa} (${x.periodo || ''}) ${x.atividades || ''}`).join('; ') || '-'}\nFormação: ${(p.formacao || []).map(x => `${x.curso} (${x.situacao || ''})`).join('; ') || '-'}\nHabilidades: ${(p.habilidades || []).join(', ') || '-'}\n\nVAGAS ABERTAS\n${vs.join('\n')}`;
    const sis = 'Você ajuda o RH a ver em quais vagas abertas um candidato se encaixa pela experiência profissional. Ignore nome, idade, gênero, aparência, endereço e qualquer dado pessoal. Dê uma nota de 0 a 10 para cada vaga e um motivo curto e concreto. Responda SOMENTE com JSON: {"vagas":[{"v":"V1","nota":0,"motivo":"1 frase"}]}.';
    const j = lerJson(await chat([{ role: 'system', content: sis }, { role: 'user', content: txt }], { maxTok: 1200 }));
    return (j.vagas || []).map(x => { const i = parseInt(String(x.v || '').replace(/\D/g, ''), 10) - 1, v = vagas[i]; return v ? { id: v.id, nota: Math.max(0, Math.min(10, Math.round(+x.nota || 0))), motivo: String(x.motivo || '').slice(0, 200) } : null; }).filter(Boolean).sort((a, b) => b.nota - a.nota);
  }

  /* ---------- documento da admissão: o que a foto mostra (não guarda os números) ---------- */
  async function lerDocumento(doc, titulo) {
    let imgs = [];
    if (/^data:image\//.test(doc.data || '')) imgs = [await reduzir(doc.data, 1700, 0.85)];
    else if (/^data:application\/pdf/.test(doc.data || '') || /pdf/.test(doc.tipo || '')) { const c = await lerPdf(doc.data, 2); imgs = c.imagens || []; if (c.texto) return lerDocumentoTexto(c.texto, titulo); }
    if (!imgs.length) throw new Error('Formato de documento que a IA não lê.');
    const sis = `Você confere a foto de um documento enviado por um candidato na admissão, no Brasil. O documento pedido é: "${titulo}". Diga se a foto está legível (dá para ler nome e números sem esforço, sem cortes, sem reflexo forte e sem borrão) e copie o que aparece. Não invente: deixe vazio o que não dá para ler. Responda SOMENTE com JSON: {"legivel":true,"motivo":"se não estiver legível, o problema em poucas palavras (escura, tremida, cortada, reflexo, pequena)","tipo":"rg ou cnh ou ctps ou comprovante ou certidao ou outro","nome":"nome completo da pessoa titular como está escrito","cpf":"só números, se aparecer","validade":"AAAA-MM-DD, validade da CNH se for CNH","data":"AAAA-MM-DD, data de emissão ou vencimento do comprovante, se aparecer","verso_faltando":false}.`;
    return lerJson(await chat([{ role: 'system', content: sis }, { role: 'user', content: [{ type: 'text', text: 'Confira o documento da imagem.' }, ...imgs.map(u => ({ type: 'image_url', image_url: { url: u } }))] }], { visao: true, maxTok: 700 }));
  }
  async function lerDocumentoTexto(texto, titulo) {
    const sis = `Você confere um documento em PDF enviado por um candidato na admissão, no Brasil. O documento pedido é: "${titulo}". O PDF tem texto, então está legível. Copie o que aparece, sem inventar. Responda SOMENTE com JSON: {"legivel":true,"motivo":"","tipo":"rg ou cnh ou ctps ou comprovante ou certidao ou outro","nome":"nome completo da pessoa titular","cpf":"só números, se aparecer","validade":"AAAA-MM-DD, validade da CNH se for CNH","data":"AAAA-MM-DD, data de emissão ou vencimento do comprovante","verso_faltando":false}.`;
    return lerJson(await chat([{ role: 'system', content: sis }, { role: 'user', content: String(texto).slice(0, 6000) }], { maxTok: 600 }));
  }

  /* ---------- conferências locais ---------- */
  function cpfValido(c) {
    c = String(c || '').replace(/\D/g, ''); if (c.length !== 11 || /^(\d)\1{10}$/.test(c)) return false;
    const dv = n => { let s = 0; for (let i = 0; i < n; i++) s += +c[i] * (n + 1 - i); const r = (s * 10) % 11; return r === 10 ? 0 : r; };
    return dv(9) === +c[9] && dv(10) === +c[10];
  }
  const norm = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z\s]/g, ' ').replace(/\s+/g, ' ').trim();
  const LIGA = new Set(['da', 'de', 'do', 'das', 'dos', 'e']);
  /* 'sim' (mesmo nome), 'parcial' (primeiro nome igual e parte do resto) ou 'nao' */
  function nomesBatem(a, b) {
    const x = norm(a).split(' ').filter(w => w && !LIGA.has(w)), y = norm(b).split(' ').filter(w => w && !LIGA.has(w));
    if (!x.length || !y.length) return 'nao'; if (x.join(' ') === y.join(' ')) return 'sim';
    const [cur, lon] = x.length <= y.length ? [x, y] : [y, x], tem = w => lon.some(z => z === w || (w.length === 1 && z[0] === w));
    const comum = cur.filter(tem).length;
    if (x[0] === y[0] && x[x.length - 1] === y[y.length - 1] && comum === cur.length) return 'sim';
    if (x[0] === y[0] && comum / cur.length >= 0.5) return 'parcial';
    return 'nao';
  }

  /* ---------- microfone: grava, transcreve e devolve o texto ---------- */
  function tipoAudio() {
    const op = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/ogg;codecs=opus', 'audio/aac'];
    for (const t of op) try { if (window.MediaRecorder && MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(t)) return t; } catch (e) { }
    return '';
  }
  const podeGravar = () => !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia && window.MediaRecorder);
  /* janela própria por cima de tudo (não troca a janela aberta da página) */
  function gravar({ titulo = 'Gravando sua resposta', dica = 'Fale com calma, como se estivesse conversando. Quando terminar, toque em Parar.', max = 120 } = {}) {
    return new Promise(async res => {
      const ov = document.createElement('div'); ov.className = 'rsl-ov'; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true'); ov.setAttribute('aria-label', titulo);
      ov.innerHTML = `<div class="rsl-rec"><div class="rsl-rec-h"><span class="rsl-dot" aria-hidden="true"></span><b>${esc(titulo)}</b></div><div class="rsl-tempo" aria-live="off">0:00</div><div class="rsl-barra" aria-hidden="true"><i></i></div><p class="rsl-dica">${esc(dica)}</p><p class="rsl-err" role="alert" hidden></p><div class="rsl-acoes"><button type="button" class="btn sec" data-r="x">Cancelar</button><button type="button" class="btn" data-r="ok" disabled>${I.stop} Parar e usar</button></div><p class="rsl-pv">O áudio é usado só para virar texto e não fica guardado.</p></div>`;
      document.body.appendChild(ov);
      let rec = null, stream = null, partes = [], t0 = 0, tm = null, fim = false, cancelou = false;
      const fechar = v => { if (fim) return; fim = true; clearInterval(tm); document.removeEventListener('keydown', tecla, true); try { stream && stream.getTracks().forEach(x => x.stop()); } catch (e) { } ov.remove(); res(v); };
      const tecla = e => { if (e.key === 'Escape') { e.stopPropagation(); e.preventDefault(); cancelou = true; if (rec && rec.state !== 'inactive') rec.stop(); else fechar(null); } };
      document.addEventListener('keydown', tecla, true);
      const erro = t => { const p = ov.querySelector('.rsl-err'); p.hidden = false; p.textContent = t; ov.querySelector('[data-r="ok"]').disabled = true; ov.querySelector('.rsl-dot').classList.add('off'); };
      ov.querySelector('[data-r="x"]').onclick = () => { cancelou = true; if (rec && rec.state !== 'inactive') rec.stop(); else fechar(null); };
      ov.querySelector('[data-r="ok"]').onclick = () => { if (rec && rec.state !== 'inactive') rec.stop(); };
      if (!podeGravar()) return erro('Este navegador não grava áudio. Atualize o navegador ou escreva a resposta.');
      try { stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } }); }
      catch (e) { return erro(e && e.name === 'NotAllowedError' ? 'O microfone está bloqueado. Libere o microfone para este site nas configurações do navegador e tente de novo.' : 'Não encontramos um microfone. Confira se o celular ou o computador tem microfone ou escreva a resposta.'); }
      if (fim) { try { stream.getTracks().forEach(x => x.stop()); } catch (e) { } return; }
      const tipo = tipoAudio(); try { rec = new MediaRecorder(stream, tipo ? { mimeType: tipo, audioBitsPerSecond: 32000 } : undefined); } catch (e) { rec = new MediaRecorder(stream); }
      rec.ondataavailable = e => { if (e.data && e.data.size) partes.push(e.data); };
      rec.onstop = () => { const seg = (Date.now() - t0) / 1000, mime = (rec.mimeType || tipo || 'audio/webm').split(';')[0], blob = new Blob(partes, { type: mime });
        if (cancelou) return fechar(null); if (seg < 1 || blob.size < 800) return fechar({ curto: true }); fechar({ blob, mime, seg }); };
      rec.start(1000); t0 = Date.now(); ov.querySelector('[data-r="ok"]').disabled = false; ov.querySelector('[data-r="ok"]').focus();
      tm = setInterval(() => { const s = Math.floor((Date.now() - t0) / 1000); ov.querySelector('.rsl-tempo').textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; ov.querySelector('.rsl-barra i').style.width = Math.min(100, s / max * 100) + '%'; if (s >= max && rec.state !== 'inactive') rec.stop(); }, 250);
    });
  }
  const extDe = m => /mp4|aac|m4a/.test(m) ? 'm4a' : /ogg/.test(m) ? 'ogg' : /wav/.test(m) ? 'wav' : 'webm';
  async function transcrever(blob, mime) {
    let ult = 0;
    for (const md of M_AUDIO) {
      const fd = new FormData(); fd.append('file', blob, 'resposta.' + extDe(mime || blob.type)); fd.append('model', md); fd.append('response_format', 'json'); fd.append('temperature', '0');
      try { const r = await enviar('/ia/transcrever', { method: 'POST', body: fd }); if (r.ok) { const j = await r.json().catch(() => ({})); return String(j.text || '').replace(/\s+/g, ' ').trim(); } ult = r.status; if (r.status === 429 || r.status === 413) break; } catch (e) { ult = -1; break; }
    }
    throw new Error(ult === 429 ? erroIA(429) : 'Não conseguimos transformar o áudio em texto agora. Tente de novo ou escreva a resposta.');
  }
  function aguarde(txt) {
    const ov = document.createElement('div'); ov.className = 'rsl-ov'; ov.setAttribute('role', 'status'); ov.innerHTML = `<div class="rsl-rec rsl-ag"><span class="rsl-spin" aria-hidden="true"></span><b>${esc(txt)}</b></div>`;
    document.body.appendChild(ov); return () => ov.remove();
  }
  /* grava e põe o texto no campo (no fim do que já estava escrito) */
  async function falarNoCampo(campo, o = {}) {
    const g = await gravar(o); if (!g) return null;
    const av = t => (typeof toast === 'function' ? toast(t, true) : alert(t));
    if (g.curto) { av('A gravação ficou curta demais. Toque no microfone e fale de novo.'); return null; }
    const sai = aguarde('Transformando sua fala em texto…');
    try { const t = await transcrever(g.blob, g.mime); sai(); if (!t) { av('Não conseguimos ouvir nada na gravação. Fale mais perto do microfone.'); return null; }
      if (campo) { const max = +campo.getAttribute('maxlength') || 3000, antes = campo.value.trim(); campo.value = (antes ? antes + ' ' : '') + t; campo.value = campo.value.slice(0, max); campo.dataset.aud = '1'; campo.dispatchEvent(new Event('input', { bubbles: true })); campo.focus(); }
      return t;
    } catch (e) { sai(); av(e.message); return null; }
  }
  function botaoFalar(campo, rot = 'Responder falando') {
    if (!campo || campo.dataset.rslMic || !podeGravar()) return null; campo.dataset.rslMic = '1';
    const b = document.createElement('button'); b.type = 'button'; b.className = 'btn ghost sm rsl-mic'; b.innerHTML = `${I.mic} ${esc(rot)}`; b.setAttribute('aria-label', `${rot}: gravar a resposta com o microfone`);
    b.onclick = () => falarNoCampo(campo, { titulo: 'Gravando sua resposta' });
    const wrap = document.createElement('div'); wrap.className = 'rsl-mic-w'; wrap.appendChild(b); const hint = document.createElement('span'); hint.className = 'hint'; hint.textContent = 'A IA escreve o que você falar. Confira antes de enviar.'; wrap.appendChild(hint);
    campo.insertAdjacentElement('afterend', wrap); return b;
  }

  /* ---------- área de soltar arquivo ---------- */
  function zonaArquivo(el, aoEscolher, { texto = 'Arraste aqui o PDF ou a foto do currículo', sub = 'ou toque para escolher no celular ou no computador' } = {}) {
    el.classList.add('rsl-zona'); el.tabIndex = 0; el.setAttribute('role', 'button'); el.setAttribute('aria-label', texto + ', ' + sub);
    el.innerHTML = `${I.sub.replace('width="16" height="16"', 'width="30" height="30"')}<b>${esc(texto)}</b><span>${esc(sub)}</span><input type="file" accept="application/pdf,image/*" hidden>`;
    const inp = el.querySelector('input'); el.onclick = e => { if (e.target !== inp) inp.click(); }; el.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); inp.click(); } };
    inp.onchange = () => { const f = inp.files[0]; inp.value = ''; if (f) aoEscolher(f); };
    el.ondragover = e => { e.preventDefault(); el.classList.add('on'); }; el.ondragleave = () => el.classList.remove('on');
    el.ondrop = e => { e.preventDefault(); el.classList.remove('on'); const f = e.dataTransfer && e.dataTransfer.files[0]; if (f) aoEscolher(f); };
  }

  const st = document.createElement('style');
  st.textContent = `.rsl-ov{position:fixed;inset:0;z-index:10050;background:rgba(10,20,45,.55);display:grid;place-items:center;padding:16px}
  .rsl-rec{background:#fff;color:#14203D;border-radius:18px;max-width:380px;width:100%;padding:20px 20px 14px;box-shadow:0 20px 60px rgba(0,0,0,.3);text-align:center}
  .rsl-rec-h{display:flex;gap:10px;align-items:center;justify-content:center;font-size:16px}.rsl-dot{width:12px;height:12px;border-radius:50%;background:#DC2626;animation:rslp 1.2s infinite}.rsl-dot.off{background:#94A3B8;animation:none}
  @keyframes rslp{0%,100%{opacity:1}50%{opacity:.3}}.rsl-tempo{font-size:38px;font-weight:700;margin:10px 0 6px;font-variant-numeric:tabular-nums}.rsl-barra{height:6px;background:#EEF2F7;border-radius:99px;overflow:hidden}.rsl-barra i{display:block;height:100%;width:0;background:#1557E0;transition:width .25s}
  .rsl-dica{font-size:13px;color:#475569;margin:12px 0 4px}.rsl-err{font-size:13px;color:#B91C1C;background:#FEF2F2;border-radius:10px;padding:8px 10px;margin:10px 0 0}.rsl-acoes{display:flex;gap:8px;justify-content:center;margin-top:14px;flex-wrap:wrap}.rsl-pv{font-size:11.5px;color:#64748B;margin:10px 0 0}
  .rsl-ag{display:flex;gap:12px;align-items:center;justify-content:center;padding:22px}.rsl-spin{width:22px;height:22px;border:3px solid #DBE4F3;border-top-color:#1557E0;border-radius:50%;animation:rslg .8s linear infinite}@keyframes rslg{to{transform:rotate(360deg)}}
  .rsl-mic-w{display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin:6px 0 2px}.rsl-mic-w .hint{font-size:12px}.rsl-mic{gap:6px}
  .rsl-zona{border:2px dashed var(--line,#CBD5E1);border-radius:16px;padding:26px 16px;display:flex;flex-direction:column;align-items:center;gap:6px;text-align:center;cursor:pointer;color:var(--mut,#64748B);background:var(--line2,#F8FAFC);transition:border-color .15s,background .15s}
  .rsl-zona b{color:var(--txt,#14203D);font-size:15px}.rsl-zona span{font-size:13px}.rsl-zona.on,.rsl-zona:hover,.rsl-zona:focus-visible{border-color:var(--pri,#1557E0);background:var(--pri-s,#EEF4FF);outline:none}.rsl-zona svg{color:var(--pri,#1557E0)}
  @media (prefers-color-scheme:dark){.rsl-rec{background:#0F1A33;color:#E8EEFA}.rsl-dica{color:#AFC0DD}.rsl-barra{background:#1E2B4A}}`;
  document.head.appendChild(st);

  window.RSL = { I, esc, chat, lerJson, prepararArquivo, lerCurriculo, perfilDeFala, vagasQueCombinam, lerDocumento, cpfValido, nomesBatem, norm, gravar, transcrever, falarNoCampo, botaoFalar, podeGravar, aguarde, zonaArquivo, reduzir };
})();
