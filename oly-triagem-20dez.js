/* =====================================================================
   Triagem pela OLY (20/12/2026)
   A OLY compara o currículo e as respostas de cada candidato com cada
   requisito da vaga e mostra primeiro os três mais compatíveis, com o
   motivo de cada nota à vista (LGPD, art. 20).
   - Só ordena e sugere: quem aprova, reprova ou chama é o recrutador.
   - Não usa nome, idade, sexo, cor, foto, endereço, estado civil, saúde
     nem filhos. O texto do currículo vai sem e-mail, telefone, documentos
     e datas; currículo em foto não é enviado (a foto da pessoa ficaria junto).
   Para voltar: tirar a linha deste arquivo no index.html.
   ===================================================================== */
(function () {
  if (typeof analisarIA !== 'function' || typeof vCands !== 'function') return;
  const VER = 2, MAX_AUTO = 12;
  const IC = d => `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const ICS = { atende: IC('<path d="M5 12l4 4 10-10"/>'), parcial: IC('<path d="M5 12h14"/>'), nao: IC('<path d="M6 6l12 12M18 6L6 18"/>') };
  const SIT = { atende: 'Atende', parcial: 'Atende em parte', nao: 'Não aparece no currículo' };

  /* requisitos da vaga, um por linha, ponto e vírgula ou ponto final */
  function reqsDaVaga(v) {
    const t = String(v.requisitos || '').replace(/\r/g, '');
    return t.split(/\n|;|\.(?=\s|$)|•/).map(s => s.replace(/^[\s\-–*\d.)]+/, '').trim()).filter(s => s.length > 3).slice(0, 8);
  }
  /* tira do texto do currículo o que não pode pesar na triagem */
  function limparCv(t) {
    return String(t || '')
      .replace(/[\w.+-]+@[\w-]+\.[\w.]+/g, '[e-mail]')
      .replace(/\b\d{3}\.?\d{3}\.?\d{3}-?\d{2}\b/g, '[documento]')
      .replace(/(\+?55\s*)?\(?\d{2}\)?\s*9?\d{4}[-\s]?\d{4}/g, '[telefone]')
      .replace(/\b\d{1,2}[/.-]\d{1,2}[/.-]\d{2,4}\b/g, '[data]')
      .replace(/(estado civil|sexo|g[eê]nero|nacionalidade|naturalidade|religi[aã]o|ra[cç]a|etnia|data de nascimento|nascid[oa] em|nascimento|idade|filhos|endere[cç]o|cep|rg|cpf)\s*[:\-–]\s*[^\n;|]*/gi, '')
      .replace(/\b\d{2}\s*anos de idade\b/gi, '').replace(/\b(tenho|com)\s+\d{2}\s+anos\b(?!\s+(de|em)\s+(experi|trabalh|vend|loja|empresa))/gi, '')
      .replace(/\b(solteir[oa]|casad[oa]|divorciad[oa]|vi[uú]v[oa])\b/gi, '');
  }
  const normSit = s => { s = String(s || '').toLowerCase(); return /^(sim|atende|ok|cumpre)/.test(s) ? 'atende' : /parc|em parte|talvez/.test(s) ? 'parcial' : 'nao'; };
  const compatDe = ia => { if (!ia) return null; if (ia.compat != null) return ia.compat; return ia.aderencia != null ? ia.aderencia * 10 : null; };

  /* nova análise: igual à anterior (resumo, aderência, notas das respostas escritas) e agora requisito por requisito */
  analisarIA = async function (a) {
    if (!iaKey() && !(typeof SUP_IA !== 'undefined' && SUP_IA.servidor)) throw new Error('Configure a chave da IA em Configurações > Inteligência artificial.');
    const v = vagaDe(a.vagaId), p = a.perfil || {}, q = a.triagem && questDe(a.triagem.questId); let cv = '', foto = false;
    if (p.curriculo && p.curriculo.data) { if (/pdf/.test(p.curriculo.tipo || '')) { try { cv = limparCv(await textoPdf(p.curriculo.data)); } catch (e) { cv = ''; } } else if (/^image\//.test(p.curriculo.tipo || '')) foto = true; }
    const escr = [...(a.triagem ? a.triagem.perguntas.filter(x => ['curta', 'longa'].includes(x.tipo) && (a.triagem.respostas || {})[x.id]).map(x => ({ k: 'tri:' + x.id, p: x.texto, r: a.triagem.respostas[x.id] })) : []),
      ...(a.testes || []).filter(t => t.respondidoEm).flatMap(t => t.perguntas.filter(x => ['curta', 'longa'].includes(x.tipo) && (t.respostas || {})[x.id]).map(x => ({ k: `${t.id}:${x.id}`, p: x.texto, r: t.respostas[x.id] })))];
    const obj = q && a.triagem.respostas ? q.perguntas.filter(ehObjetiva).map(x => { const r = a.triagem.respostas[x.id], ops = x.tipo === 'simnao' ? ['Sim', 'Não'] : x.opcoes; return `${x.texto} → ${r == null ? '-' : (Array.isArray(r) ? r : [r]).map(i => ops[i]).join(', ')}`; }).join(' | ') : '-';
    let reqs = reqsDaVaga(v), derivados = false;
    if (!reqs.length) { derivados = true; reqs = String(v.descricao || '').split(/\n|;|\.(?=\s|$)/).map(s => s.trim()).filter(s => s.length > 8).slice(0, 4); }
    const sis = 'Você apoia o RH de uma empresa no Brasil na triagem de candidatos. Avalie apenas a aderência profissional à vaga. Ignore e não comente nome, idade, gênero, estado civil, aparência, foto, cor, religião, origem, endereço, saúde, deficiência, gravidez, filhos, orientação sexual ou opinião política (Lei 9.029/1995 e LGPD). Não invente informações que não estejam no texto. ' +
      'Responda SOMENTE com JSON no formato {"aderencia": número de 0 a 10, "resumo": "até 3 frases", "fortes": ["até 3 itens"], "lacunas": ["até 3 itens"], "perguntar": ["até 3 perguntas para a entrevista"], "requisitos": {"R1": {"situacao": "atende" ou "parcial" ou "nao", "evidencia": "1 frase curta dizendo onde isso aparece no currículo ou nas respostas, ou o que falta"}}, "notas": {"CHAVE": {"nota": número de 0 a 10, "motivo": "1 frase"}}}. ' +
      'Em "requisitos", avalie cada requisito pela chave R1, R2... Use "nao" quando o requisito não aparece. Em "notas", avalie cada resposta escrita pela CHAVE entre colchetes, pela clareza, coerência e adequação à pergunta.';
    const txt = `VAGA: ${v.titulo || a.vagaTitulo}\nÁrea: ${v.area || '-'}\nDescrição: ${v.descricao || '-'}\n\nREQUISITOS PARA AVALIAR:\n${reqs.map((r, i) => `[R${i + 1}] ${r}`).join('\n') || 'nenhum'}\n\nCANDIDATO\nResumo: ${limparCv(p.resumo) || '-'}\nExperiência: ${(p.experiencias || []).map(x => `${x.cargo} em ${x.empresa} (${x.periodo || ''}) ${x.atividades || ''}`).join('; ') || '-'}\nFormação: ${(p.formacao || []).map(x => `${x.curso} (${x.situacao || ''})`).join('; ') || '-'}\nHabilidades: ${(p.habilidades || []).join(', ') || '-'}\nRespostas objetivas da triagem: ${obj}\nCurrículo: ${cv ? cv.slice(0, 6000) : 'não enviado em texto'}\n\nRESPOSTAS ESCRITAS PARA AVALIAR:\n${escr.map(x => `[${x.k}] Pergunta: ${x.p}\nResposta: ${limparCv(x.r)}`).join('\n\n') || 'nenhuma'}`;
    const out = await groq([{ role: 'system', content: sis }, { role: 'user', content: txt }]);
    let j; try { j = JSON.parse((out.match(/\{[\s\S]*\}/) || ['{}'])[0]); } catch (e) { throw new Error('A IA respondeu num formato inesperado. Tente de novo.'); }
    const chaves = new Set(escr.map(x => x.k)), notasIA = {}; Object.entries(j.notas || {}).forEach(([k, x]) => { const kk = k.replace(/[[\]]/g, ''); if (chaves.has(kk) && x) notasIA[kk] = { nota: Math.max(0, Math.min(10, Math.round(+x.nota * 2) / 2 || 0)), motivo: String(x.motivo || '').slice(0, 200) }; });
    const rq = j.requisitos || {}, lr = reqs.map((r, i) => { const x = rq['R' + (i + 1)] || rq['[R' + (i + 1) + ']'] || {}; return { r: r.slice(0, 160), s: normSit(x.situacao), e: String(x.evidencia || '').slice(0, 220) }; });
    const ader = Math.max(0, Math.min(10, Math.round(+j.aderencia || 0)));
    const compat = lr.length ? Math.round(lr.reduce((s, x) => s + (x.s === 'atende' ? 1 : x.s === 'parcial' ? .5 : 0), 0) / lr.length * 100) : ader * 10;
    const ia = { aderencia: ader, resumo: String(j.resumo || '').slice(0, 500), fortes: (j.fortes || []).slice(0, 3).map(String), lacunas: (j.lacunas || []).slice(0, 3).map(String), perguntar: (j.perguntar || []).slice(0, 3).map(String), notas: notasIA,
      reqs: lr, reqsDaDescricao: derivados, compat, v: VER, leuCv: !!cv, cvFoto: foto, em: agora(), por: (S.me && S.me.nome) || 'OLY' };
    await sub(S.eid, 'priv').doc(a.id).set({ ia }, { merge: true }); log(`OLY analisou ${a.perfil.nome} para a vaga`); return ia;
  };

  /* requisitos na ficha do candidato */
  function listaReqs(ia, curta) {
    if (!ia || !ia.reqs || !ia.reqs.length) return '';
    return `<ul class="oly-rq${curta ? ' curta' : ''}">${ia.reqs.map(x => `<li class="s-${x.s}"><span class="oly-ic" title="${SIT[x.s]}">${ICS[x.s]}</span><span><b>${esc(x.r)}</b>${x.e ? `<br><span class="hint">${esc(x.e)}</span>` : ''}</span></li>`).join('')}</ul>`;
  }
  const _pIA = painelIA; painelIA = function (a, pv) {
    const h = _pIA.apply(this, arguments), ia = pv && pv.ia; if (!ia || !ia.reqs || !ia.reqs.length) return h;
    const bloco = `<div class="oly-req-box"><div class="row" style="margin:8px 0 4px"><b style="flex:1">Requisito por requisito</b><span class="pill">${ia.compat}% compatível</span></div>${listaReqs(ia)}${ia.reqsDaDescricao ? '<p class="hint" style="margin:4px 0 0">A vaga não tem requisitos escritos: a OLY usou a descrição.</p>' : ''}${ia.cvFoto ? '<p class="hint" style="margin:4px 0 0">O currículo é uma foto e não foi enviado à OLY, para não usar a imagem da pessoa. Ela usou o perfil e as respostas.</p>' : ''}</div>`;
    return h.replace(/<p class="hint" style="margin:6px 0 0">/, bloco + '$&');
  };

  /* ---------- painel "Triagem pela OLY" no topo dos candidatos da vaga ---------- */
  const kAuto = () => 'rs:oly-auto:' + S.eid, autoOn = () => localStorage.getItem(kAuto()) !== '0';
  const tentados = new Set(); let rodando = false;
  const daVaga = vid => S.d.apps.filter(a => a.vagaId === vid && !final(a) && !a.anonimizado && !a.desistiu);
  function ordenar(vid) {
    return daVaga(vid).map(a => { const ia = privDe(a.id).ia, n = notas(a); return { a, ia, c: compatDe(ia), elim: !!(n.tri && n.tri.elim), novo: !!(ia && ia.v === VER) }; })
      .sort((x, y) => (x.elim - y.elim) || ((y.c ?? -1) - (x.c ?? -1)) || ((y.ia ? y.ia.aderencia : -1) - (x.ia ? x.ia.aderencia : -1)));
  }
  async function analisarLista(lista, botao) {
    if (rodando || !lista.length) return; rodando = true; let k = 0, erro = '';
    for (const a of lista) {
      tentados.add(a.id); k++; const st = $('#oly-st'); if (st) st.textContent = `A OLY está lendo ${k} de ${lista.length}…`; if (botao) botao.disabled = true;
      try { const ia = await analisarIA(a); const p = privDe(a.id); p.ia = ia; if (!S.d.priv.includes(p)) S.d.priv.push(p); } catch (e) { erro = e.message || String(e); break; }
    }
    rodando = false; if (erro) toast('A OLY parou: ' + erro, true); else if (lista.length > 1) toast(`A OLY analisou ${k} candidato${k > 1 ? 's' : ''}.`);
    if (S.view === 'cands') render();
  }
  function cartao(x, i) {
    const ia = x.ia, cego = ocultar(x.a);
    return `<article class="oly-card" data-ok="${x.a.id}"><div class="row" style="gap:10px;align-items:flex-start"><span class="oly-pos">${i + 1}º</span><div style="flex:1;min-width:0"><b class="oly-nome">${esc(nomeVis(x.a))}</b><div class="hint">${esc(ETAPA[etapaV(x.a)] || '')}</div></div><div class="oly-pct"><b>${x.c}%</b><span>compatível</span></div></div>
      <div class="oly-bar"><i style="width:${Math.max(4, x.c)}%"></i></div>
      ${ia.resumo && !cego ? `<p class="oly-res">${esc(ia.resumo.slice(0, 240))}</p>` : ''}
      ${ia.reqs && ia.reqs.length ? `<p class="oly-pq">Por que está aqui</p>${listaReqs(ia, true)}` : `<p class="hint">Análise antiga, sem os requisitos um a um. Use "Atualizar" para ver o motivo de cada nota.</p>`}
      <div class="row" style="gap:6px;margin-top:10px"><button class="btn sec sm" data-oa="${x.a.id}">Abrir a ficha</button></div></article>`;
  }
  function painelTriagem(el) {
    if (!S.vagaSel || !ehEditor() || $('#oly-tri', el)) return;
    const v = vagaDe(S.vagaSel); if (!v || !v.id) return;
    const l = ordenar(S.vagaSel); if (!l.length) return;
    const feitos = l.filter(x => x.c != null && !x.elim), top = feitos.slice(0, 3), resto = l.filter(x => !top.includes(x));
    const semIA = l.filter(x => !x.ia).map(x => x.a), antigos = l.filter(x => x.ia && !x.novo).map(x => x.a), ok = iaOk();
    const sec = document.createElement('section'); sec.className = 'panel oly-tri'; sec.id = 'oly-tri';
    sec.innerHTML = `<div class="row" style="gap:10px;flex-wrap:wrap;align-items:flex-start"><div style="flex:1;min-width:240px"><h2 style="margin:0">Triagem pela OLY · ${esc(v.titulo || '')}</h2><p class="hint" style="margin:2px 0 0">A OLY compara o currículo e as respostas com cada requisito da vaga e mostra primeiro os mais compatíveis.</p></div>
      <div class="row" style="gap:8px;flex-wrap:wrap">${ok && semIA.length ? `<button class="btn sm" id="oly-go">Analisar ${semIA.length} ${semIA.length > 1 ? 'novos' : 'novo'}</button>` : ''}${ok && antigos.length ? `<button class="btn sec sm" id="oly-up">Atualizar ${antigos.length} com os requisitos</button>` : ''}</div></div>
      <p class="hint" id="oly-st" style="margin:8px 0 0">${!ok ? 'A IA não está disponível agora.' : semIA.length ? `${l.length - semIA.length} de ${l.length} analisados.` : `Todos os ${l.length} candidatos em andamento foram analisados.`}</p>
      ${top.length ? `<h3 class="oly-h">Os ${top.length > 1 ? top.length + ' mais compatíveis' : 'mais compatível'}</h3><div class="oly-top">${top.map(cartao).join('')}</div>` : `<p class="hint" style="margin:10px 0 0">Assim que a OLY analisar os currículos, os três mais compatíveis aparecem aqui.</p>`}
      ${resto.length ? `<details class="oly-resto"><summary>Ver os outros ${resto.length}</summary><ol>${resto.map(x => `<li><button class="btn ghost sm" data-oa="${x.a.id}">${esc(nomeVis(x.a))}</button><span class="hint">${x.elim ? '<b style="color:var(--bad)">não atende pergunta eliminatória</b>' : x.c == null ? 'ainda sem análise' : x.c + '% compatível'}</span></li>`).join('')}</ol></details>` : ''}
      <div class="oly-pe"><label class="row hint" style="gap:6px"><input type="checkbox" id="oly-auto" ${autoOn() ? 'checked' : ''}> Analisar sozinha quem se inscrever nesta empresa</label>
      <p class="hint" style="margin:6px 0 0">A OLY só ordena e sugere. Quem chama, aprova ou reprova é você. Ela não usa nome, idade, sexo, cor, foto, endereço, estado civil, saúde nem filhos. O candidato pode pedir que uma pessoa revise a análise (LGPD, art. 20).</p></div>`;
    el.prepend(sec);
    $$('[data-oa]', sec).forEach(b => b.onclick = e => { e.stopPropagation(); abrirCand(b.dataset.oa); });
    $$('.oly-card', sec).forEach(c => c.onclick = () => abrirCand(c.dataset.ok));
    const go = $('#oly-go', sec); if (go) go.onclick = () => analisarLista(semIA, go);
    const up = $('#oly-up', sec); if (up) up.onclick = () => analisarLista(antigos, up);
    $('#oly-auto', sec).onchange = e => { localStorage.setItem(kAuto(), e.target.checked ? '1' : '0'); toast(e.target.checked ? 'A OLY vai analisar sozinha os novos candidatos.' : 'Análise automática desligada. Use o botão Analisar.'); };
    const pend = semIA.filter(a => !tentados.has(a.id)).slice(0, MAX_AUTO);
    if (ok && autoOn() && pend.length && !rodando) setTimeout(() => analisarLista(pend), 400);
  }
  const _vc = vCands; vCands = function (el) { const r = _vc.apply(this, arguments); try { painelTriagem(el); } catch (e) { console.warn(e); } return r; };

  const st = document.createElement('style');
  st.textContent = `.oly-tri{border-left:4px solid var(--pri,#2563EB)}.oly-h{margin:14px 0 8px;font-size:15px}.oly-top{display:grid;grid-template-columns:repeat(auto-fit,minmax(250px,1fr));gap:12px}
  .oly-card{border:1px solid var(--line,#E2E8F0);border-radius:14px;padding:14px;background:var(--card,#fff);cursor:pointer;transition:box-shadow .15s}.oly-card:hover{box-shadow:0 6px 20px rgba(15,23,42,.08)}
  .oly-pos{display:inline-grid;place-items:center;width:34px;height:34px;border-radius:50%;background:var(--pri,#2563EB);color:#fff;font-weight:800;font-size:14px;flex:none}
  .oly-nome{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.oly-pct{text-align:right;line-height:1.1}.oly-pct b{font-size:22px;display:block}.oly-pct span{font-size:11px;color:var(--mut,#64748B)}
  .oly-bar{height:6px;border-radius:6px;background:var(--line2,#EEF2F7);margin:10px 0 8px;overflow:hidden}.oly-bar i{display:block;height:100%;background:linear-gradient(90deg,#2563EB,#16A34A);border-radius:6px}
  .oly-res{margin:0 0 8px;font-size:13.5px;line-height:1.5}.oly-pq{margin:6px 0 4px;font-size:12px;font-weight:700;text-transform:uppercase;letter-spacing:.04em;color:var(--mut,#64748B)}
  .oly-rq{list-style:none;margin:0;padding:0}.oly-rq li{display:flex;gap:8px;align-items:flex-start;padding:5px 0;border-top:1px solid var(--line2,#EEF2F7);font-size:13.5px}.oly-rq li:first-child{border-top:0}
  .oly-rq.curta li .hint{font-size:12px}.oly-ic{flex:none;display:inline-grid;place-items:center;width:22px;height:22px;border-radius:50%}
  .oly-rq .s-atende .oly-ic{background:#DCFCE7;color:#15803D}.oly-rq .s-parcial .oly-ic{background:#FEF3C7;color:#B45309}.oly-rq .s-nao .oly-ic{background:#F1F5F9;color:#64748B}
  .oly-resto{margin-top:12px}.oly-resto summary{cursor:pointer;font-weight:600}.oly-resto ol{margin:8px 0 0;padding-left:22px}.oly-resto li{padding:2px 0}.oly-resto li .hint{margin-left:6px}
  .oly-pe{margin-top:14px;padding-top:10px;border-top:1px solid var(--line2,#EEF2F7)}.oly-req-box{border-top:1px solid var(--line2,#EEF2F7);margin-top:8px;padding-top:4px}
  @media(max-width:640px){.oly-top{grid-template-columns:1fr}}`;
  document.head.appendChild(st);
})();
