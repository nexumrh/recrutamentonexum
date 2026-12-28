/* =====================================================================
   NEXUM Recrutamento · Perfil de quem deu certo (27/12/2026)
   Pedido dela (item 4 do recrutador): compara o candidato com os contratados
   da mesma função que passaram dos 90 dias de experiência e mostra o quanto
   ele se parece com eles, em 4 pontos:
     - experiência (tempo somado nos empregos do currículo);
     - tempo médio em cada emprego anterior;
     - distância de casa até a loja (a aproximada que o sistema já calcula);
     - notas dos testes (triagem e testes com correção).
   É só apoio para o RH decidir: não aprova nem reprova ninguém e não muda a
   ordem do funil. Não usa idade, sexo, raça, endereço exato, foto nem outro
   dado pessoal. Com menos de 3 contratados para comparar, mostra que ainda
   não há base e não dá porcentagem.
   Quem passou dos 90 dias: pelas datas de admissão e saída do NEXUM RH
   (Recrutamento ligado ao NEXUM RH). Sem elas, conta os aprovados que aceitaram
   a proposta com início há mais de 90 dias e não foram marcados como saída, e
   avisa que é uma estimativa.
   28/12: com a avaliação da experiência do NEXUM RH (rs-aval-exp-28dez.js), quem
   o RH decidiu não efetivar (ou que o avaliador mandou encerrar aos 90 dias) não
   conta como "deu certo", e o cartão mostra a nota média de quem deu certo.
   A OLY só escreve a leitura em palavras a partir dos números (sem nome).
   Nada é gravado e nada muda nas regras do Firebase.
   Para voltar: tirar a linha <script src="rs-perfil-sucesso-27dez.js"> do index.html.
   ===================================================================== */
(function () {
  'use strict';
  if (window.__rsPerfil27 || typeof S === 'undefined' || typeof abrirCand !== 'function' || typeof notas !== 'function') return;
  window.__rsPerfil27 = true;

  const E = v => esc(v == null ? '' : v);
  const svg = (d, s = 16) => `<svg viewBox="0 0 24 24" width="${s}" height="${s}" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const IC = {
    alvo: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
    ia: '<path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M5.6 18.4l2.1-2.1M16.3 7.7l2.1-2.1"/><circle cx="12" cy="12" r="3"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>'
  };
  const ic = (k, s) => svg(IC[k] || '', s);
  const appDe = id => S.d.apps.find(x => x.id === id);
  const hojeIso = () => new Date().toISOString().slice(0, 10);
  const diasEntre = (a, b) => Math.round((new Date(String(b).slice(0, 10) + 'T12:00') - new Date(String(a).slice(0, 10) + 'T12:00')) / 864e5);
  const norm = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();

  /* ================= função (cargo) ================= */
  const GENERO = /\((a|o|as|os|es)\)/g;
  function cargoDe(a) { const v = vagaDe(a.vagaId) || {}; return String(v.cargo || v.titulo || a.vagaTitulo || '').trim(); }
  function chave(t) { return norm(String(t).replace(GENERO, '').replace(/\s[-–|].*$/, '').replace(/\b(loja|unidade|filial)\b.*$/i, '')).replace(/\b(de|da|do|das|dos|e|em)\b/g, ' ').replace(/\s+/g, ' ').trim(); }
  const raiz = t => (chave(t).split(' ')[0] || '').replace(/(as|os|es|a|o)$/, '');

  /* ================= medidas ================= */
  const MES = { jan: 1, fev: 2, mar: 3, abr: 4, mai: 5, jun: 6, jul: 7, ago: 8, set: 9, out: 10, nov: 11, dez: 12 };
  /* meses de um período escrito de qualquer jeito: "2023 a 2025", "03/2021 - atual", "jan 2022 a mar 2024", "1 ano e 3 meses" */
  function mesesDe(t) {
    const s = norm(t); if (!s) return null;
    const an = s.match(/(\d+)\s*anos?/), me = s.match(/(\d+)\s*m[e]s(es)?/);
    if ((an || me) && !/\b(19|20)\d{2}\b/.test(s)) { const m = (an ? +an[1] * 12 : 0) + (me ? +me[1] : 0); return m > 0 && m < 600 ? m : null; }
    const pts = []; const re = /(?:\b(\d{1,2})\s*(?:\/|\s)\s*|\b(jan|fev|mar|abr|mai|jun|jul|ago|set|out|nov|dez)[a-z]*\s*(?:de\s*)?)?\b((?:19|20)\d{2})\b/g; let m;
    while ((m = re.exec(s))) { const mm = m[1] ? +m[1] : m[2] ? MES[m[2]] : null; pts.push({ y: +m[3], m: mm && mm >= 1 && mm <= 12 ? mm : null }); }
    const atual = /\b(atual|atualmente|hoje|presente|momento|ate agora|sem saida|trabalho ate)\b/.test(s), d = new Date();
    if (pts.length === 1 && atual) pts.push({ y: d.getFullYear(), m: d.getMonth() + 1 });
    if (pts.length < 2) return null;
    const a = pts[0], b = pts[pts.length - 1];
    let meses = (b.y - a.y) * 12 + ((b.m || (a.m ? a.m : 12)) - (a.m || 1));
    if (!a.m && !b.m) meses = b.y === a.y ? 6 : (b.y - a.y) * 12;
    return meses >= 0 && meses < 600 ? Math.max(1, meses) : null;
  }
  function medidas(a) {
    const p = a.perfil || {}, ex = (p.experiencias || []).map(x => mesesDe(x.periodo)).filter(x => x != null);
    let n = {}; try { n = notas(a) || {}; } catch (e) { }
    const ts = [...(n.tri && n.tri.pct != null ? [n.tri.pct] : []), ...(n.testes || []).map(t => t.pct).filter(x => x != null)];
    const d = (privDe(a.id) || {}).dist;
    return {
      exp: ex.length ? ex.reduce((s, x) => s + x, 0) : ((p.experiencias || []).length ? null : 0),
      tempo: ex.length ? ex.reduce((s, x) => s + x, 0) / ex.length : null,
      dist: d && d.km != null ? +d.km : null,
      nota: ts.length ? ts.reduce((s, x) => s + x, 0) / ts.length : null
    };
  }
  /* sentido: para experiência, tempo e nota, ficar acima de quem deu certo não pesa contra; para a distância, morar mais perto não pesa contra */
  const MED = [
    { k: 'exp', t: 'Experiência', esc: 24, bom: 'alto', fmt: m => tempoTxt(m) },
    { k: 'tempo', t: 'Tempo médio em cada emprego', esc: 12, bom: 'alto', fmt: m => tempoTxt(m) },
    { k: 'dist', t: 'Distância até a loja', esc: 6, bom: 'baixo', fmt: km => km < 1 ? 'menos de 1 km' : `${String(km < 10 ? Math.round(km * 10) / 10 : Math.round(km)).replace('.', ',')} km` },
    { k: 'nota', t: 'Notas dos testes', esc: 25, bom: 'alto', fmt: x => `${Math.round(x)}%` }
  ];
  function tempoTxt(m) { m = Math.round(m); if (m <= 0) return 'nenhuma'; const a = Math.floor(m / 12), r = m % 12; return [a ? `${a} ano${a > 1 ? 's' : ''}` : '', r ? `${r} ${r > 1 ? 'meses' : 'mês'}` : ''].filter(Boolean).join(' e '); }
  const quart = (l, q) => { const s = l.slice().sort((x, y) => x - y), p = (s.length - 1) * q, b = Math.floor(p); return s[b] + ((s[b + 1] ?? s[b]) - s[b]) * (p - b); };

  /* ================= quem deu certo ================= */
  const PS = { em: 0, mapa: {}, rh: false, erro: '', lendo: null };
  async function hashP(s) { if (!s || !(window.crypto && crypto.subtle)) return ''; const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('nexum-ponte|' + s)); return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('').slice(0, 32); }
  async function lerRH(forcar) {
    if (!window.rsPonteRH || !S.rh || !S.rh.tid) { PS.rh = false; PS.erro = 'sem-rh'; return; }
    if (!forcar && Date.now() - PS.em < 10 * 60e3) return; if (PS.lendo) return PS.lendo;
    PS.lendo = (async () => {
      try {
        const d = await window.rsPonteRH.ponte(); if (!d) { PS.rh = false; PS.erro = 'falhou'; return; }
        const base = d.contratados || [], porRef = {}, porCpf = {}, porNome = {}, m = {};
        base.forEach(c => { if (c.ref) porRef[c.ref] = c; if (c.c) (porCpf[c.c] = porCpf[c.c] || []).push(c); if (c.n) (porNome[c.n] = porNome[c.n] || []).push(c); });
        for (const a of S.d.apps.filter(x => (etapaV(x) === 'aprovado' || x.decisao && x.decisao.resultado === 'aprovado') && !x.anonimizado)) {
          const r = a.propostaResp && a.propostaResp.status === 'aceita' ? a.propostaResp : {}, cpf = String(r.cpf || '').replace(/\D/g, '');
          let c = porRef[S.eid + '/' + a.id] || null;
          if (!c && cpf.length === 11) c = (porCpf[await hashP('cpf:' + cpf)] || [])[0] || null;
          if (!c) { const l = porNome[await hashP('nome:' + norm(r.nome || (a.perfil || {}).nome))] || [], dec = String((a.decisao || {}).em || '').slice(0, 10); c = l.find(x => !dec || (diasEntre(dec, x.adm) >= -15 && diasEntre(dec, x.adm) <= 150)) || null; }
          if (c && c.adm) m[a.id] = { adm: c.adm, desl: c.desl || '', dias: diasEntre(c.adm, c.desl || hojeIso()), av: Array.isArray(c.av) ? c.av : [] };
        }
        PS.mapa = m; PS.rh = true; PS.erro = '';
      } catch (e) { PS.rh = false; PS.erro = 'falhou'; }
      PS.em = Date.now(); PS.lendo = null;
    })();
    return PS.lendo;
  }
  /* avaliação dos 90 dias do NEXUM RH: decisão do RH vale mais que a recomendação do avaliador */
  function aval90(c) { return ((c && c.av) || []).filter(x => +x.m >= 90).sort((x, y) => String(y.em).localeCompare(String(x.em)))[0] || null; }
  function naoEfetivado(c) { const v = aval90(c); if (!v) return false; return v.d ? v.d === 'encerrar' : v.r === 'encerrar'; }
  function notaExp(id) { const c = PS.mapa[id]; if (!c || !c.av || !c.av.length) return null; const v = aval90(c) || c.av.slice().sort((x, y) => +y.m - +x.m)[0]; return v && v.n != null ? +v.n : null; }
  /* 'ficou' = passou dos 90 dias; 'saiu' = saiu antes; 'exp' = ainda em experiência; null = não dá para saber */
  function situacao(a) {
    if (PS.rh) { const c = PS.mapa[a.id]; if (!c) return null; if (c.desl && c.dias < 90) return 'saiu'; if (naoEfetivado(c)) return 'saiu'; return c.dias >= 90 ? 'ficou' : 'exp'; }
    if (a.saidaExperiencia || a.etapa === 'desistiu' || a.desistiu || etapaV(a) !== 'aprovado') return 'saiu';
    const ini = (a.proposta || {}).inicio; if (!(a.propostaResp && a.propostaResp.status === 'aceita') || !ini) return null;
    return diasEntre(ini, hojeIso()) >= 90 ? 'ficou' : 'exp';
  }
  function grupo(a) {
    const cg = cargoDe(a), k = chave(cg), rz = raiz(cg);
    const todos = S.d.apps.filter(x => x.id !== a.id && !x.anonimizado && (etapaV(x) === 'aprovado' || (x.decisao && x.decisao.resultado === 'aprovado')));
    let mesmo = todos.filter(x => chave(cargoDe(x)) === k), nome = cg;
    if (mesmo.filter(x => situacao(x) === 'ficou').length < 3 && rz.length >= 4) { const l = todos.filter(x => raiz(cargoDe(x)) === rz); if (l.length > mesmo.length) { mesmo = l; nome = rz.charAt(0).toUpperCase() + rz.slice(1); } }
    const ok = mesmo.filter(x => situacao(x) === 'ficou');
    return { nome, ok, saiu: mesmo.filter(x => situacao(x) === 'saiu').length, exp: mesmo.filter(x => situacao(x) === 'exp').length };
  }
  function comparar(a) {
    const g = grupo(a), eu = medidas(a), base = g.ok.map(medidas), itens = [];
    MED.forEach(f => {
      const vals = base.map(b => b[f.k]).filter(x => x != null && isFinite(x)); const x = eu[f.k];
      if (vals.length < 3 || x == null) { itens.push({ f, x, vals, sem: true }); return; }
      const lo = vals.length >= 5 ? quart(vals, 0.25) : Math.min(...vals), hi = vals.length >= 5 ? quart(vals, 0.75) : Math.max(...vals);
      let pct = 100, lado = 'dentro';
      if (x < lo) { lado = 'abaixo'; if (f.bom === 'alto') pct = 100 * Math.exp(-(lo - x) / f.esc); }
      else if (x > hi) { lado = 'acima'; if (f.bom === 'baixo') pct = 100 * Math.exp(-(x - hi) / f.esc); }
      itens.push({ f, x, lo, hi, pct: Math.round(pct), lado, n: vals.length });
    });
    const us = itens.filter(i => !i.sem), geral = g.ok.length >= 3 && us.length >= 2 ? Math.round(us.reduce((s, i) => s + i.pct, 0) / us.length) : null;
    return { g, itens, geral, rh: PS.rh };
  }
  window.rsPerfilSucesso27 = { comparar, medidas, mesesDe, grupo, lerRH, situacao, notaExp, mapa: () => PS.mapa, estado: () => ({ rh: PS.rh, erro: PS.erro, em: PS.em }) };

  /* ================= tela ================= */
  const faixa = (i) => { const f = i.f; return Math.abs(i.hi - i.lo) < 0.01 || f.fmt(i.lo) === f.fmt(i.hi) ? f.fmt(i.lo) : `${f.fmt(i.lo)} a ${f.fmt(i.hi)}`; };
  const cor = p => p >= 75 ? 'ok' : p >= 50 ? 'warn' : 'bad';
  function painelHtml(a) {
    const r = comparar(a), g = r.g, n = g.ok.length;
    const base = r.rh ? 'datas de admissão e saída do NEXUM RH' : 'estimativa: aprovados que aceitaram a proposta com início há mais de 90 dias e não foram marcados como saída. Ligue o NEXUM RH para usar as datas reais';
    if (n < 3) return `<div class="ps27" id="ps27"><div class="ps27-hd">${ic('alvo', 18)}<div><b>Perfil de quem deu certo</b><span>Ainda há poucos contratados de ${E(g.nome)} que passaram dos 90 dias para comparar (${n === 0 ? 'nenhum' : n}). A comparação aparece a partir de 3.</span></div></div><p class="ps27-n">${ic('info', 13)} Base: ${E(base)}.</p></div>`;
    const linhas = r.itens.map(i => i.sem
      ? `<li class="sem"><span class="t">${E(i.f.t)}</span><span class="v">${i.x == null ? 'sem dado deste candidato' : 'poucos dados de quem deu certo'}</span></li>`
      : `<li><span class="t">${E(i.f.t)}</span><span class="b"><i class="${cor(i.pct)}" style="width:${Math.max(4, i.pct)}%"></i></span><span class="v"><b>${E(i.f.fmt(i.x))}</b> · quem deu certo: ${E(faixa(i))}${i.lado === 'acima' && i.f.bom === 'alto' ? ' (acima)' : i.lado === 'abaixo' && i.f.bom === 'baixo' ? ' (mais perto)' : ''}</span></li>`).join('');
    return `<div class="ps27" id="ps27"><div class="ps27-hd">${ic('alvo', 18)}<div><b>Perfil de quem deu certo${r.geral != null ? `: <span class="ps27-pc ${cor(r.geral)}">parece ${r.geral}%</span>` : ''}</b><span>Comparado com ${n} contratado${n > 1 ? 's' : ''} de ${E(g.nome)} que passaram dos 90 dias${g.saiu ? ` (${g.saiu} saíram antes ou não foram efetivados e não entram na conta)` : ''}.${(() => { const l = g.ok.map(x => notaExp(x.id)).filter(x => x != null); return l.length ? ` Nota média deles na avaliação da experiência: ${String(Math.round(l.reduce((s, x) => s + x, 0) / l.length * 10) / 10).replace('.', ',')} de 10 (${l.length} avaliado${l.length > 1 ? 's' : ''}).` : ''; })()}${n < 6 ? ' Base pequena: use só como referência.' : ''}${r.geral == null ? ' Faltam dados deste candidato para dar uma porcentagem.' : ''}</span></div></div>
      <ul class="ps27-l">${linhas}</ul>
      <p class="ps27-n">${ic('info', 13)} Só apoio para a sua decisão: não aprova nem reprova ninguém. Usa só experiência, tempo nos empregos, distância aproximada e notas dos testes; não usa idade, sexo, raça, endereço nem outro dado pessoal. Base: ${E(base)}.</p>
      ${r.geral != null ? `<div class="row" style="gap:8px;margin-top:8px"><button type="button" class="btn ghost sm" id="ps27-ia">${ic('ia', 15)} Leitura da OLY</button></div><div id="ps27-iat"></div>` : ''}</div>`;
  }
  async function leituraOLY(a, alvo, b) {
    if (!window.RSL || typeof RSL.chat !== 'function') { alvo.innerHTML = '<p class="hint">A OLY não está disponível nesta tela.</p>'; return; }
    const r = comparar(a); b.disabled = true; alvo.innerHTML = '<p class="hint">A OLY está lendo os números…</p>';
    const dados = r.itens.filter(i => !i.sem).map(i => `${i.f.t}: candidato ${i.f.fmt(i.x)}; quem deu certo ${faixa(i)}; semelhança ${i.pct}%`).join('\n');
    try {
      const t = await RSL.chat([{ role: 'system', content: 'Você é a OLY, assistente de recrutamento. Escreva em português do Brasil, simples, sem emojis, em no máximo 3 frases curtas. Explique para o recrutador em que o candidato se parece e em que difere de quem passou da experiência naquela função. Não recomende aprovar nem reprovar e não fale de idade, sexo, raça ou endereço. Responda em JSON: {"texto": "..."}.' },
        { role: 'user', content: `Função: ${r.g.nome}. Contratados que passaram dos 90 dias: ${r.g.ok.length}. Semelhança geral: ${r.geral}%.\n${dados}` }], { maxTok: 400 });
      let x = ''; try { x = RSL.lerJson(t).texto || ''; } catch (e) { x = t; }
      alvo.innerHTML = `<p class="ps27-ia">${E(String(x).replace(/<[^>]+>/g, '').slice(0, 600))}</p>`;
    } catch (er) { alvo.innerHTML = `<p class="hint">${E(er.message || 'A OLY não respondeu agora.')}</p>`; b.disabled = false; }
  }
  const mostrar = a => !a.anonimizado && !(typeof ocultar === 'function' && ocultar(a)) && ['inscrito', 'triagem', 'teste', 'entrevista', 'aprovado'].concat(Object.keys(ETAPA).filter(k => k.startsWith('x_'))).includes(etapaV(a));
  if (typeof ligarFicha3 === 'function') { const _lf = ligarFicha3; ligarFicha3 = function (m, a) { const r = _lf.apply(this, arguments); try { naFicha(m, a); } catch (e) { console.warn(e); } return r; }; }
  function naFicha(m, a) {
    const body = $('#cd-body', m), aba = (($('.tabs button.on[data-ca]', m) || {}).dataset || {}).ca || 'resumo'; if (!body || aba !== 'resumo' || $('#ps27', m) || !mostrar(a)) return;
    const por = () => { const h = painelHtml(a), o = $('#ps27', m); if (o) o.outerHTML = h; else { const ref = $('.grid', body); ref ? ref.insertAdjacentHTML('beforebegin', h) : body.insertAdjacentHTML('beforeend', h); }
      const b = $('#ps27-ia', m); if (b) b.onclick = () => leituraOLY(a, $('#ps27-iat', m), b); };
    por();
    if (S.rh && S.rh.tid && Date.now() - PS.em > 10 * 60e3) lerRH().then(() => { if (document.body.contains(m) && $('#ps27', m)) por(); });
  }

  /* cartões do funil: "parece 78%" nas etapas antes da decisão, só com 3 ou mais para comparar */
  const CACHE = new Map();
  function cartoes() {
    $$('.kcard[data-ab], .p21-cd[data-ca21]').forEach(c => { if (c.querySelector('.ps27-c')) return; const a = appDe(c.dataset.ab || c.dataset.ca21); if (!a || final(a) || !mostrar(a)) return;
      const k = a.id + '|' + (a.atualizadoEm || '') + '|' + PS.em; let r = CACHE.get(k); if (!r) { r = comparar(a); CACHE.set(k, r); if (CACHE.size > 600) CACHE.clear(); }
      if (r.geral == null) return;
      c.insertAdjacentHTML('beforeend', `<span class="pill ${cor(r.geral)} ps27-c" style="margin-top:4px" title="O quanto se parece com quem passou dos 90 dias em ${E(r.g.nome)} (${r.g.ok.length} contratados). Só apoio.">${ic('alvo', 12)} parece ${r.geral}%</span>`); });
  }
  let tmr = null;
  new MutationObserver(() => { clearTimeout(tmr); tmr = setTimeout(() => { try { cartoes(); } catch (e) { console.warn(e); } }, 150); }).observe(document.body, { childList: true, subtree: true });
  setTimeout(() => { if (S.eid && S.rh && S.rh.tid) lerRH().then(() => { $$('.ps27-c').forEach(x => x.remove()); cartoes(); }).catch(() => { }); }, 6000);

  const st = document.createElement('style');
  st.textContent = `.ps27{border:1px solid #D8DEEC;background:#FAFBFE;border-radius:12px;padding:12px 14px;margin:0 0 14px}.ps27-hd{display:flex;gap:10px;align-items:flex-start}.ps27-hd>svg{flex:none;margin-top:2px;color:#3354C7}.ps27-hd b{display:block;font-size:14.5px}.ps27-hd span{display:block;font-size:13px;color:#5B6478;margin-top:2px}
.ps27-pc{display:inline!important;font-size:14.5px!important;margin:0!important;font-weight:700}.ps27-pc.ok{color:#0F7A52!important}.ps27-pc.warn{color:#A65F00!important}.ps27-pc.bad{color:#B3261E!important}
.ps27-l{list-style:none;margin:10px 0 0;padding:0;display:grid;gap:8px}.ps27-l li{display:grid;grid-template-columns:190px 120px 1fr;gap:10px;align-items:center;font-size:13px}.ps27-l li.sem{grid-template-columns:190px 1fr;color:#8A93A6}
.ps27-l .b{height:8px;border-radius:5px;background:#E7EBF3;overflow:hidden}.ps27-l .b i{display:block;height:100%;border-radius:5px;background:#0F8A5F}.ps27-l .b i.warn{background:#D98A1C}.ps27-l .b i.bad{background:#D0364F}
.ps27-n{font-size:12px;color:#6B7489;margin:10px 0 0;display:flex;gap:6px;align-items:flex-start}.ps27-n svg{flex:none;margin-top:2px}.ps27-ia{background:#EEF2FF;border-radius:10px;padding:8px 12px;margin:8px 0 0;font-size:13.5px}
@media (max-width:640px){.ps27-l li{grid-template-columns:1fr}}
.ps27-c{display:inline-flex;align-items:center;gap:4px}`;
  document.head.appendChild(st);
})();
