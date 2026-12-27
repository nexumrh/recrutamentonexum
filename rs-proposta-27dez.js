/* =====================================================================
   NEXUM Recrutamento · Proposta, custo da vaga e primeiro dia (27/12/2026)
   Pedido dela (itens 5, 6, 7 e 8 do recrutador):
   - Pretensão x faixa do cargo: compara o salário que o candidato pediu com a faixa
     de Cargos e salários do NEXUM RH (ou com as faixas cadastradas aqui) e avisa
     na ficha, no cartão e na carta-proposta quando ele está acima da faixa.
     A faixa nunca vai para o candidato (fica só nas telas do recrutador).
   - Custo da contratação: na hora de abrir a vaga, quanto o funcionário custa por mês
     e por ano (salário, FGTS, INSS da empresa quando não é Simples, 13º, férias e 1/3,
     vale-transporte e benefícios), com a mesma conta do NEXUM RH. Aparece também na
     aprovação da vaga. Fica guardado em priv (só a equipe lê; a vaga é pública).
   - Contraproposta: o candidato pede outro salário ou horário pelo portal e o
     recrutador aceita, recusa ou faz uma nova oferta. Cada rodada fica em
     negociacao, na candidatura (o candidato vê as respostas).
   - Kit do primeiro dia: depois do aceite, 1 clique manda data, horário, loja,
     endereço, gerente, o que levar e uniforme ao portal. O endereço continua
     indo só no final, como ela definiu.
   Configurações > Salários e custos: faixas, regime, VT, benefícios e o kit padrão
   (documento config/contratacao; só o administrador grava).
   Para voltar: tirar a linha <script src="rs-proposta-27dez.js"> do index.html.
   ===================================================================== */
(function () {
  'use strict';
  if (typeof S === 'undefined' || typeof abrirCand !== 'function' || typeof sub !== 'function') return;

  const E = v => esc(v == null ? '' : v);
  const svg = (d, s = 16) => `<svg viewBox="0 0 24 24" width="${s}" height="${s}" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const IC = {
    moeda: '<circle cx="12" cy="12" r="9"/><path d="M15 9.5c-.5-1-1.6-1.5-3-1.5-1.7 0-3 .8-3 2s1.2 1.7 3 2 3 .9 3 2.1-1.3 1.9-3 1.9c-1.4 0-2.6-.6-3-1.6M12 6.5v1.5M12 16v1.5"/>',
    alerta: '<path d="M12 3 2 21h20L12 3Z"/><path d="M12 10v5M12 18h.01"/>',
    ok: '<circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/>',
    troca: '<path d="M7 7h11l-3-3M17 17H6l3 3"/>',
    mala: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M3 13h18"/>',
    calc: '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8 7h8M8 11h2M12 11h2M16 11h0M8 15h2M12 15h2M8 18h2M12 18h4"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>',
    envio: '<path d="M22 2 11 13M22 2l-7 20-4-9-9-4Z"/>'
  };
  const ic = (k, s) => svg(IC[k] || '', s);
  const reais = v => (+v || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  const ed = () => typeof ehEditor === 'function' && ehEditor();
  const adm = () => typeof ehAdmin === 'function' && ehAdmin();
  const nomeA = a => (typeof nomeVis === 'function' ? nomeVis(a) : '') || (a.perfil || {}).nome || 'Candidato';
  const norm = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/\((a|o|as|os)\)/g, '').replace(/[^a-z0-9]+/g, ' ').replace(/\s+/g, ' ').trim();
  /* dinheiro escrito de qualquer jeito: "R$ 1.900,00", "1900", "2 mil", "2,5 mil", "entre 2000 e 2500" */
  function valores(t) {
    const s = String(t == null ? '' : t).toLowerCase(), r = [], re = /(\d{1,3}(?:[.\s]\d{3})+|\d+)(?:,(\d{1,2}))?\s*(mil\b|k\b)?/g; let m;
    while ((m = re.exec(s))) { let v = +(m[1].replace(/[.\s]/g, '') + (m[2] ? '.' + m[2] : '')); if (m[3]) v *= 1000; if (v >= 300 && v <= 200000) r.push(Math.round(v * 100) / 100); }
    return r;
  }
  const valor = t => typeof t === 'number' ? t : (valores(t)[0] || 0);
  /* número com vírgula: "10,50", "1.900,00", "1900.5" */
  const dec = t => { const x = String(t == null ? '' : t).trim().replace(/\s|R\$/g, ''); if (!x) return 0; return +(x.includes(',') ? x.replace(/\./g, '').replace(',', '.') : x) || 0; };
  const pctTxt = x => (Math.round(x * 10) / 10).toLocaleString('pt-BR') + '%';

  /* ================= fontes: faixas e parâmetros de custo ================= */
  const F = { cfg: null, rh: null, rhEstado: '', rhEm: 0, rhCarregando: null };
  window.RS27 = F;
  { const _as = assinar; assinar = function () { const r = _as.apply(this, arguments); try { F.rh = null; F.rhEm = 0; F.rhEstado = ''; S.subs.push(sub(S.eid, 'config').doc('contratacao').onSnapshot(s => { F.cfg = s.data() || {}; }, () => { F.cfg = {}; })); } catch (e) { console.warn(e); } return r; }; }
  /* NEXUM RH: o RH grava um resumo de Cargos e salários em tenants/{tid}/recPub/{chave}; só abre com as regras do pacote v18 (item 2) */
  async function carregarRH(forcar) {
    const c = S.rh || {}; if (!c.tid || !c.token) { F.rh = null; F.rhEstado = 'sem'; return null; }
    if (!forcar && F.rhEm && Date.now() - F.rhEm < 10 * 60000) return F.rh;
    if (F.rhCarregando) return F.rhCarregando;
    F.rhCarregando = (async () => {
      try { if (!(await supConectar())) { F.rhEstado = 'erro'; return null; }
        const s = await SUP.db.doc(`tenants/${c.tid}/recPub/${c.token}`).get(); F.rhEm = Date.now();
        if (!s.exists) { F.rh = null; F.rhEstado = 'vazio'; return null; }
        F.rh = s.data() || null; F.rhEstado = 'ok'; return F.rh; }
      catch (e) { F.rhEm = Date.now(); F.rh = null; F.rhEstado = e && e.code === 'permission-denied' ? 'regras' : 'erro'; return null; }
      finally { F.rhCarregando = null; } })();
    return F.rhCarregando;
  }
  F.carregarRH = carregarRH;
  function fontes() {
    const lo = F.cfg || {}, rh = F.rh && F.rhEstado === 'ok' ? F.rh : null;
    const rhF = rh && Array.isArray(rh.cargos) ? rh.cargos.filter(x => x && x.cargo && +x.min > 0).map(x => ({ cargo: x.cargo, min: +x.min, med: +x.med || 0, max: +x.max || 0, origem: 'rh' })) : [];
    const loF = (lo.faixas || []).filter(x => x && x.cargo && +x.min > 0 && !rhF.some(y => norm(y.cargo) === norm(x.cargo))).map(x => ({ cargo: x.cargo, min: +x.min, med: +x.med || 0, max: +x.max || 0, origem: 'local' }));
    const regime = (rh && rh.regime) || lo.regime || 'simples';
    const bens = rh && Array.isArray(rh.beneficios) && rh.beneficios.length ? rh.beneficios.map(b => ({ ...b, origem: 'rh' })) : (lo.beneficios || []);
    return { faixas: [...rhF, ...loF], regime: regime === 'normal' ? 'normal' : 'simples', regimeRH: !!(rh && rh.regime), vtPct: rh && rh.vtPct != null ? +rh.vtPct : (lo.vtPct != null ? +lo.vtPct : 6), vtDia: +lo.vtDia || 0, dias: +lo.dias || 22, beneficios: bens, rh, kit: lo.kit || {} };
  }
  F.fontes = fontes;
  function faixaDe(cargo) {
    const fx = fontes().faixas, t = norm(cargo); if (!t) return null;
    let f = fx.find(x => norm(x.cargo) === t); if (f) return f;
    const cont = fx.filter(x => { const c = norm(x.cargo); return c && (` ${t} `.includes(` ${c} `) || ` ${c} `.includes(` ${t} `)); }).sort((a, b) => norm(b.cargo).length - norm(a.cargo).length);
    if (cont[0]) return cont[0];
    const t1 = t.split(' ')[0]; return t1.length >= 4 ? fx.find(x => norm(x.cargo).split(' ')[0].replace(/a$/, '') === t1.replace(/a$/, '')) || null : null;
  }
  F.faixaDe = faixaDe;
  const cargoDaApp = a => { const v = vagaDe(a.vagaId) || {}, cv = privDe('cv_' + a.vagaId) || {}; return cv.cargo || (a.proposta && a.proposta.cargo) || v.titulo || a.vagaTitulo || ''; };

  /* ================= pretensão ================= */
  const RE_PRET = /pretens|salari|quanto .*(ganhar|receber)|remunera/;
  function respostaDe(q, v) {
    if (v == null || v === '') return null; if (Array.isArray(v)) return v.map(i => (q.opcoes || [])[i]).filter(Boolean).join(', ');
    if (q.tipo === 'unica' && (q.opcoes || [])[v] != null) return q.opcoes[v]; return String(v);
  }
  function pretensao(a) {
    const p = a.perfil || {}; let txt = p.pretensao ? String(p.pretensao) : '';
    if (!txt) { const blocos = [a.triagem, ...(a.testes || [])].filter(Boolean);
      for (const b of blocos) { const q = (b.perguntas || []).find(x => RE_PRET.test(norm(x.texto))); if (!q) continue; const r = respostaDe(q, (b.respostas || {})[q.id]); if (r && valores(r).length) { txt = r; break; } } }
    if (!txt) return null; const vs = valores(txt); if (!vs.length) return { texto: txt, min: 0, max: 0 };
    return { texto: txt, min: Math.min(...vs), max: Math.max(...vs) };
  }
  F.pretensao = pretensao;
  function compara(pt, fx) {
    if (!pt || !pt.min || !fx) return null;
    if (fx.max && pt.min > fx.max) return { st: 'acima', dif: pt.min - fx.max };
    if (pt.max < fx.min) return { st: 'abaixo', dif: fx.min - pt.max };
    return { st: 'dentro', dif: 0 };
  }
  const faixaTxt = fx => fx.max ? `${reais(fx.min)} a ${reais(fx.max)}` : `a partir de ${reais(fx.min)}`;
  const origemTxt = fx => fx.origem === 'rh' ? 'Cargos e salários do NEXUM RH' : 'faixas do Recrutamento';
  function boxPretensao(a) {
    const pt = pretensao(a); if (!pt) return '';
    const fx = faixaDe(cargoDaApp(a)), c = compara(pt, fx), valTxt = pt.min ? (pt.max > pt.min ? `${reais(pt.min)} a ${reais(pt.max)}` : reais(pt.min)) : E(pt.texto);
    const cls = !c ? 'neu' : c.st === 'acima' ? 'bad' : c.st === 'dentro' ? 'ok' : 'neu';
    let msg;
    if (!pt.min) msg = `O candidato escreveu "${E(pt.texto)}". Não deu para ler um valor.`;
    else if (!fx) msg = `Sem faixa salarial para ${E(cargoDaApp(a) || 'este cargo')}. ${adm() ? 'Cadastre em Configurações &gt; Salários e custos' : 'O administrador cadastra em Configurações &gt; Salários e custos'} ou em Cargos e salários do NEXUM RH para comparar.`;
    else if (c.st === 'acima') msg = `<b>${reais(c.dif)} acima do máximo da faixa</b> de ${E(fx.cargo)} (${faixaTxt(fx)}). Converse sobre o salário antes de mandar a proposta.`;
    else if (c.st === 'abaixo') msg = `Abaixo da faixa de ${E(fx.cargo)} (${faixaTxt(fx)}). A proposta pode seguir a faixa.`;
    else msg = `Dentro da faixa de ${E(fx.cargo)} (${faixaTxt(fx)}).`;
    return `<div class="pf27 ${cls}" id="pf27">${ic(cls === 'bad' ? 'alerta' : cls === 'ok' ? 'ok' : 'moeda', 18)}<div><b>Pretensão salarial: ${valTxt}</b><span>${msg}</span>${fx ? `<small>Faixa das ${origemTxt(fx)}. O candidato não vê a faixa.</small>` : ''}</div></div>`;
  }
  F.boxPretensao = boxPretensao;

  /* ================= custo da contratação (mesma conta do NEXUM RH) ================= */
  function custo(o) {
    const sal = +o.sal || 0, enc = o.regime === 'normal' ? 0.278 : 0, dias = +o.dias || 22, vtPct = Math.max(0, Math.min(6, o.vtPct == null ? 6 : +o.vtPct));
    /* fatores do NEXUM RH: salário + FGTS + 13º, férias e 1/3 = 1,289952; fora do Simples, + 0,3320432 (INSS da empresa, RAT e terceiros) */
    const folha = sal * (1 + 0.08 + enc), prov = sal * (1.289952 + (enc ? 0.3320432 : 0)) - folha, vtBruto = (+o.vtDia || 0) * dias, vt = Math.max(0, vtBruto - Math.min(vtBruto, sal * vtPct / 100));
    let benDia = 0, benFixo = 0;
    (o.bens || []).forEach(b => { const bruto = b.porDia ? (+b.valor || 0) * dias : (+b.valor || 0), d = b.descTipo === 'perc' ? bruto * (+b.desc || 0) / 100 : Math.min(bruto, +b.desc || 0), liq = Math.max(0, bruto - d); if (b.porDia) benDia += liq; else benFixo += liq; });
    const mesFolha = folha, mes = folha + prov + vt + benDia + benFixo, ano = (folha + prov) * 12 + (vt + benDia) * 11 + benFixo * 12;
    const r2 = x => Math.round(x * 100) / 100;
    return { sal: r2(sal), fgts: r2(sal * 0.08), inss: r2(sal * enc), prov: r2(prov), vt: r2(vt), ben: r2(benDia + benFixo), folha: r2(mesFolha), mes: r2(mes), ano: r2(ano), enc };
  }
  F.custo = custo;
  function blocoCustoHTML(c, qtd, regime) {
    const q = Math.max(1, +qtd || 1);
    return `<div class="cv27-n"><div><span>Por mês</span><b>${reais(c.mes)}</b><small>média, com 13º, férias e 1/3</small></div><div><span>Por ano</span><b>${reais(c.ano)}</b><small>12 meses de salário, 13º e férias</small></div><div><span>Na folha do mês</span><b>${reais(c.folha)}</b><small>salário${c.inss ? ', INSS da empresa' : ''} e FGTS</small></div></div>
      <table class="cv27-t"><tbody><tr><td>Salário</td><td>${reais(c.sal)}</td></tr><tr><td>FGTS (8%)</td><td>${reais(c.fgts)}</td></tr>${c.inss ? `<tr><td>INSS da empresa, RAT e terceiros (27,8%)</td><td>${reais(c.inss)}</td></tr>` : ''}<tr><td>13º, férias e 1/3 (reserva por mês, com encargos)</td><td>${reais(c.prov)}</td></tr><tr><td>Vale-transporte (parte da empresa)</td><td>${reais(c.vt)}</td></tr><tr><td>Benefícios (parte da empresa)</td><td>${reais(c.ben)}</td></tr></tbody></table>
      ${q > 1 ? `<p class="cv27-q">${q} vagas: <b>${reais(c.mes * q)}</b> por mês e <b>${reais(c.ano * q)}</b> por ano.</p>` : ''}
      <p class="hint cv27-h">${regime === 'normal' ? 'Lucro Presumido ou Real: entra o INSS da empresa, RAT e terceiros.' : 'Simples Nacional: o INSS da empresa já está no DAS e não entra aqui.'} Vale-transporte e benefícios por dia contam 11 meses (sem as férias). Comissões e horas extras não entram.</p>`;
  }
  F.blocoCustoHTML = blocoCustoHTML;

  /* ---------- formulário da vaga ---------- */
  const PEND = [];
  function lerFormCusto(m) {
    const ck = $$('[data-cvb]', m).filter(i => i.checked).map(i => +i.dataset.cvb), f = fontes();
    return { cargo: ($('#cv27-c', m) || {}).value || '', sal: valor(($('#cv27-s', m) || {}).value), vtDia: dec(($('#cv27-vt', m) || {}).value),
      dias: +($('#cv27-d', m) || {}).value || 22, bens: ck.map(i => f.beneficios[i]).filter(Boolean), regime: f.regime, vtPct: f.vtPct };
  }
  function montarCustoVaga(m, v) {
    if (!m || $('#cv27', m) || !$('#v-s', m)) return; const f = fontes(), salv = v && v.id ? privDe('cv_' + v.id) : {};
    const grid = $('.modal-b .grid', m); if (!grid) return;
    const sec = document.createElement('section'); sec.className = 'cv27'; sec.id = 'cv27';
    const benSel = (salv.beneficios || []).map(b => norm(b.nome));
    sec.innerHTML = `<div class="cv27-hd">${ic('calc', 18)}<b>Custo da contratação</b><span class="hint">Só a equipe vê. Ajuda a aprovar a vaga sabendo o valor.</span></div>
      <div class="grid cv27-g"><div class="fld"><label for="cv27-c">Cargo da faixa salarial</label><select class="inp" id="cv27-c"><option value="">Sem faixa</option>${f.faixas.map(x => `<option value="${E(x.cargo)}">${E(x.cargo)} (${faixaTxt(x)})</option>`).join('')}</select></div>
      <div class="fld"><label for="cv27-s">Salário base do cálculo (R$)</label><input class="inp" id="cv27-s" inputmode="decimal" placeholder="Ex.: 1.900"></div>
      <div class="fld"><label for="cv27-vt">Vale-transporte por dia (R$)</label><input class="inp" id="cv27-vt" inputmode="decimal" value="${salv.vtDia != null ? String(salv.vtDia).replace('.', ',') : f.vtDia ? String(f.vtDia).replace('.', ',') : ''}" placeholder="0 se não usa"></div>
      <div class="fld"><label for="cv27-d">Dias de trabalho no mês</label><select class="inp" id="cv27-d">${opts([['22', '22 dias (5 por semana)'], ['26', '26 dias (6 por semana)'], ['15', '15 dias (escala 12x36)']], String(salv.dias || f.dias || 22))}</select></div>
      ${f.beneficios.length ? `<div class="fld full"><span class="lbl" style="display:block;margin-bottom:6px">Benefícios que a vaga terá</span><div class="cv27-b">${f.beneficios.map((b, i) => `<label><input type="checkbox" data-cvb="${i}" ${benSel.includes(norm(b.nome)) ? 'checked' : ''}> ${E(b.nome)} <span class="hint">${reais(b.valor)}${b.porDia ? ' por dia' : ' por mês'}</span></label>`).join('')}</div></div>` : `<div class="fld full"><p class="hint" style="margin:0">${adm() ? 'Cadastre os benefícios com valor em Configurações &gt; Salários e custos para somar aqui.' : 'Os benefícios com valor são cadastrados pelo administrador em Configurações &gt; Salários e custos.'}</p></div>`}</div>
      <div id="cv27-fx"></div><div id="cv27-r"></div>`;
    const nota = $('.modal-b .note', m); if (nota) nota.before(sec); else grid.after(sec);
    const cs = $('#cv27-c', sec), ss = $('#cv27-s', sec); let salEditado = !!salv.salario;
    const tituloAt = () => ($('#v-t', m) || {}).value || '';
    const cargoIni = salv.cargo || (faixaDe(tituloAt()) || {}).cargo || ''; if (cargoIni) cs.value = cargoIni;
    if (salv.salario) ss.value = String(salv.salario).replace('.', ',');
    const atualiza = () => {
      if (!salEditado) { const sv = valor(($('#v-s', m) || {}).value); const fx = faixaDe(cs.value); ss.value = sv ? String(sv).replace('.', ',') : fx ? String(fx.med || fx.min).replace('.', ',') : ''; }
      const d = lerFormCusto(m), fx = faixaDe(d.cargo), c = custo(d), q = +($('#v-q', m) || {}).value || 1;
      const fxb = $('#cv27-fx', sec);
      fxb.innerHTML = fx && d.sal ? (fx.max && d.sal > fx.max ? `<p class="cv27-a bad">${ic('alerta', 16)} O salário está acima do máximo da faixa de ${E(fx.cargo)} (${faixaTxt(fx)}).</p>` : d.sal < fx.min ? `<p class="cv27-a bad">${ic('alerta', 16)} O salário está abaixo do mínimo da faixa de ${E(fx.cargo)} (${faixaTxt(fx)}).</p>` : `<p class="cv27-a ok">${ic('ok', 16)} Dentro da faixa de ${E(fx.cargo)} (${faixaTxt(fx)}).</p>`) : '';
      $('#cv27-r', sec).innerHTML = d.sal ? blocoCustoHTML(c, q, d.regime) : '<p class="hint" style="margin:6px 0 0">Informe o salário da vaga para ver o custo.</p>';
    };
    ss.addEventListener('input', () => { salEditado = !!ss.value.trim(); atualiza(); });
    ['#v-s', '#v-q', '#v-t'].forEach(s => { const i = $(s, m); if (i) i.addEventListener('input', () => { if (s === '#v-t' && !cs.dataset.mexeu) { const fx = faixaDe(tituloAt()); if (fx) cs.value = fx.cargo; } atualiza(); }); });
    cs.addEventListener('change', () => { cs.dataset.mexeu = 1; atualiza(); }); sec.addEventListener('input', atualiza); sec.addEventListener('change', atualiza);
    atualiza();
    if (!F.rhEm && S.rh && S.rh.tid) carregarRH().then(() => { if (!document.body.contains(sec)) return; const f2 = fontes(); if (f2.faixas.length !== f.faixas.length || f2.beneficios.length !== f.beneficios.length) { sec.remove(); montarCustoVaga(m, v); } });
    const ok = $('#v-ok', m); if (ok) ok.addEventListener('click', () => {
      const d = lerFormCusto(m); if (!d.sal) return; const c = custo(d), q = +($('#v-q', m) || {}).value || 1;
      const reg = { tipo: 'custoVaga', cargo: d.cargo, salario: d.sal, vtDia: d.vtDia, dias: d.dias, beneficios: d.bens.map(b => ({ nome: b.nome, valor: +b.valor || 0, porDia: !!b.porDia, desc: +b.desc || 0, descTipo: b.descTipo || '' })), regime: d.regime, mes: c.mes, ano: c.ano, folha: c.folha, qtd: q, em: agora(), por: (S.me && S.me.nome) || '' };
      if (v && v.id) gravarCusto(v.id, reg); else PEND.push({ titulo: tituloAt().trim(), em: Date.now(), reg });
    }, true);
  }
  function gravarCusto(vid, reg) { sub(S.eid, 'priv').doc('cv_' + vid).set({ ...reg, vagaId: vid }).catch(e => console.warn('[custo da vaga]', e)); }
  setInterval(() => {
    for (let i = PEND.length - 1; i >= 0; i--) { const p = PEND[i]; if (Date.now() - p.em > 90000) { PEND.splice(i, 1); continue; }
      const v = (S.d.vagas || []).filter(x => x.titulo === p.titulo && x.por === (S.me && S.me.nome) && !privDe('cv_' + x.id).tipo && Date.parse(x.criadoEm || 0) >= p.em - 5000).sort((a, b) => String(b.criadoEm).localeCompare(String(a.criadoEm)))[0];
      if (v) { PEND.splice(i, 1); gravarCusto(v.id, p.reg); } }
  }, 1200);
  { const _fv = formVaga; formVaga = function (v) { const r = _fv.apply(this, arguments); try { setTimeout(() => montarCustoVaga($('#modal-root .modal'), v), 0); } catch (e) { console.warn(e); } return r; }; }

  /* ---------- aprovação da vaga: mostra o custo ---------- */
  function custoAprovacao(m) {
    if ($('#cv27ap', m)) return; const tt = ($('.modal-h h3', m) || {}).textContent || ''; if (tt !== 'Aprovar vaga' || !$('#ap-s', m)) return;
    const nome = (($('.modal-b p b', m) || {}).textContent || '').trim(), v = (S.d.vagas || []).filter(x => x.titulo === nome).sort((a, b) => ((b.aprovacao && b.aprovacao.status === 'pendente') ? 1 : 0) - ((a.aprovacao && a.aprovacao.status === 'pendente') ? 1 : 0))[0];
    const cv = v ? privDe('cv_' + v.id) : {}, f = fontes(); const box = document.createElement('div'); box.id = 'cv27ap'; box.className = 'cv27 cv27-ap';
    const grid = $('.modal-b .grid', m); if (!grid) return; grid.after(box);
    const at = () => { const sal = valor($('#ap-s', m).value) || +cv.salario || 0, q = +$('#ap-q', m).value || 1, fx = faixaDe(cv.cargo || (v && v.titulo) || '');
      const c = custo({ sal, vtDia: +cv.vtDia || 0, dias: +cv.dias || f.dias, bens: cv.beneficios || [], regime: f.regime, vtPct: f.vtPct });
      box.innerHTML = `<div class="cv27-hd">${ic('calc', 18)}<b>Custo da contratação</b></div>${fx && sal ? `<p class="cv27-a ${fx.max && sal > fx.max || sal < fx.min ? 'bad' : 'ok'}">${ic(fx.max && sal > fx.max || sal < fx.min ? 'alerta' : 'ok', 16)} Faixa de ${E(fx.cargo)}: ${faixaTxt(fx)}.</p>` : ''}${sal ? blocoCustoHTML(c, q, f.regime) : '<p class="hint">Sem salário para calcular.</p>'}`; };
    $('#ap-s', m).addEventListener('input', at); $('#ap-q', m).addEventListener('input', at); at();
  }

  /* ================= contraproposta (lado do recrutador) ================= */
  const novaValidade = pr => { const min = iso(addD(new Date(), 3)); return pr.validade && pr.validade > min ? pr.validade : min; };
  async function upd(a, dados, h) {
    await sub(S.eid, 'apps').doc(a.id).update({ ...dados, atualizadoEm: agora(), ...(h ? { historico: [...(a.historico || []), { t: h, em: agora(), por: S.me.nome }] } : {}) });
    if (h) log(`${h}: ${(a.perfil || {}).nome || ''}`);
  }
  const reabrir = (a, aba) => { closeModal(); setTimeout(() => abrirCand(a.id, aba || 'resumo'), 250); };
  function linhaPedido(r, pr) {
    const it = [];
    if (r.salario) { const d = +r.salario - (+pr.salario || 0); it.push(`<li><span>Salário</span><b>${reais(r.salario)}</b><em>proposta ${reais(pr.salario)}${d ? ` · ${d > 0 ? '+' : ''}${reais(d)} (${d > 0 ? '+' : ''}${pctTxt(d / (+pr.salario || 1) * 100)})` : ''}</em></li>`); }
    if (r.horario) it.push(`<li><span>Horário</span><b>${E(r.horario)}</b><em>proposta: ${E(pr.horario || 'não informado')}</em></li>`);
    if (r.msg) it.push(`<li><span>Mensagem</span><b style="font-weight:500">"${E(r.msg)}"</b></li>`);
    return `<ul class="ct27-l">${it.join('')}</ul>`;
  }
  function historicoNeg(a) {
    const l = a.negociacao || []; if (!l.length) return '';
    const R = { aceito: ['ok', 'Pedido aceito'], recusado: ['bad', 'Pedido recusado'], nova: ['warn', 'Nova oferta enviada'] };
    return `<details class="ct27-h"><summary>Negociação (${l.length} rodada${l.length > 1 ? 's' : ''})</summary><ol>${l.map(n => { const p = n.pedido || {}, x = R[n.resposta] || ['', n.resposta]; return `<li><span class="pill ${x[0]}">${x[1]}</span> ${fdt(n.em)} por ${E(n.por || '')}<div class="hint">Pedido: ${[p.salario ? reais(p.salario) : '', p.horario ? E(p.horario) : ''].filter(Boolean).join(' · ') || '—'}${n.oferta ? ` · oferta: ${n.oferta.salario ? reais(n.oferta.salario) : ''}${n.oferta.horario ? ' · ' + E(n.oferta.horario) : ''}` : ''}${n.msg ? ` · "${E(n.msg)}"` : ''}</div></li>`; }).join('')}</ol></details>`;
  }
  function painelContra(m, a) {
    const body = $('#cd-body', m), pr = a.proposta || {}, r = a.propostaResp || {}; if (!body || $('#ct27', m)) return;
    const fx = faixaDe(pr.cargo || cargoDaApp(a)), f = fontes(), dif = r.salario ? +r.salario - (+pr.salario || 0) : 0;
    const extra = dif > 0 ? custo({ sal: +r.salario, regime: f.regime }).mes - custo({ sal: +pr.salario, regime: f.regime }).mes : 0;
    const faixaL = fx && r.salario ? (fx.max && r.salario > fx.max ? `<p class="cv27-a bad">${ic('alerta', 16)} O salário pedido fica ${reais(r.salario - fx.max)} acima do máximo da faixa de ${E(fx.cargo)} (${faixaTxt(fx)}).</p>` : r.salario < fx.min ? `<p class="cv27-a neu">${ic('info', 16)} O salário pedido fica abaixo da faixa de ${E(fx.cargo)} (${faixaTxt(fx)}).</p>` : `<p class="cv27-a ok">${ic('ok', 16)} O salário pedido está dentro da faixa de ${E(fx.cargo)} (${faixaTxt(fx)}).</p>`) : '';
    const html = `<div class="panel ct27" id="ct27"><div class="ct27-hd">${ic('troca', 18)}<b>${E(primeiro(nomeA(a)))} pediu um ajuste na proposta</b><span class="pill warn">Aguardando você</span></div><p class="hint" style="margin:2px 0 8px">Pedido feito em ${fdt(r.em)}. A proposta fica parada até você responder.</p>
      ${linhaPedido(r, pr)}${faixaL}${extra > 0 ? `<p class="hint" style="margin:4px 0 0">Aceitar aumenta o custo da contratação em cerca de ${reais(extra)} por mês, com encargos, 13º e férias.</p>` : ''}
      ${ed() ? `<div class="row" style="gap:8px;margin-top:12px;flex-wrap:wrap"><button class="btn ok" id="ct27-a">Aceitar o pedido</button><button class="btn sec" id="ct27-n">Fazer nova oferta</button><button class="btn ghost" id="ct27-r" style="color:var(--bad)">Recusar o pedido</button></div>` : ''}${historicoNeg(a)}</div>`;
    const prim = body.firstElementChild; if (prim && /Carta-proposta/.test(prim.textContent || '')) prim.insertAdjacentHTML('afterend', html); else body.insertAdjacentHTML('afterbegin', html);
    const ba = $('#ct27-a', m); if (ba) ba.onclick = () => aceitarPedido(a);
    const br = $('#ct27-r', m); if (br) br.onclick = () => recusarPedido(a);
    const bn = $('#ct27-n', m); if (bn) bn.onclick = () => novaOferta(a);
  }
  function aceitarPedido(a) {
    const pr = a.proposta || {}, r = a.propostaResp || {}, nv = { ...pr, salario: +r.salario || pr.salario, horario: r.horario || pr.horario || '', validade: novaValidade(pr), enviadaEm: agora(), por: S.me.nome, rodada: (+pr.rodada || 1) + 1 };
    confirmar(`A proposta de <b>${E(nomeA(a))}</b> passa a ter salário de <b>${reais(nv.salario)}</b>${r.horario ? ` e horário <b>${E(nv.horario)}</b>` : ''}. Ela volta ao portal para ${E(primeiro(nomeA(a)))} confirmar o aceite até ${fd(nv.validade)}.`, async () => {
      const t = `Olá, ${primeiro(nomeA(a))}! Aceitamos o seu pedido: ${[r.salario ? `salário de ${reais(nv.salario)}` : '', r.horario ? `horário ${nv.horario}` : ''].filter(Boolean).join(' e ')}. A proposta foi atualizada aqui no portal. Confirme o aceite até ${fd(nv.validade)}.`;
      try { await upd(a, { proposta: nv, propostaResp: null, negociacao: [...(a.negociacao || []), { pedido: r, resposta: 'aceito', em: agora(), por: S.me.nome }], mensagens: [...(a.mensagens || []), { de: 'rh', t, por: S.me.nome, em: agora() }] }, 'Pedido de ajuste da proposta aceito'); toast('Pedido aceito. A proposta atualizada foi para o portal.'); reabrir(a); } catch (er) { toast(msgErro(er), true); }
    }, 'Aceitar o pedido');
  }
  function recusarPedido(a) {
    const pr = a.proposta || {}, r = a.propostaResp || {}, val = novaValidade(pr);
    modal('Recusar o pedido de ajuste', `<p class="hint" style="margin-top:0">A proposta original continua valendo. O candidato ainda pode aceitar ou recusar até a data abaixo.</p><div class="fld"><label for="ct27-m">Mensagem ao candidato</label><textarea class="inp" id="ct27-m" style="min-height:110px">${E(`Olá, ${primeiro(nomeA(a))}. Agradecemos o retorno. Neste momento não conseguimos mudar ${r.salario && r.horario ? 'o salário e o horário' : r.salario ? 'o salário' : 'o horário'} da proposta. Ela continua valendo do jeito que foi enviada e você pode aceitar até ${fd(val)}.`)}</textarea></div>`,
      { foot: '<button class="btn sec" data-close>Cancelar</button><button class="btn bad" id="ct27-ok">Recusar o pedido</button>', onMount: mm => $('#ct27-ok', mm).onclick = async () => { const t = $('#ct27-m', mm).value.trim(); if (!t) return toast('Escreva a mensagem.', true);
        try { await upd(a, { proposta: { ...pr, validade: val }, propostaResp: null, negociacao: [...(a.negociacao || []), { pedido: r, resposta: 'recusado', msg: t.slice(0, 600), em: agora(), por: S.me.nome }], mensagens: [...(a.mensagens || []), { de: 'rh', t, por: S.me.nome, em: agora() }] }, 'Pedido de ajuste da proposta recusado'); toast('Resposta enviada. A proposta original continua valendo.'); reabrir(a); } catch (er) { toast(msgErro(er), true); } } });
  }
  function novaOferta(a) {
    const pr = a.proposta || {}, r = a.propostaResp || {};
    closeModal(); setTimeout(() => {
      enviarProposta({ ...a, proposta: { ...pr, salario: pr.salario, horario: pr.horario || '', validade: novaValidade(pr) } });
      const m = $('#modal-root .modal'); if (!m || !$('#pp-ok', m)) return;
      const t = $('.modal-h h3', m); if (t) t.textContent = `Nova oferta · ${nomeA(a)}`;
      $('.modal-b', m).insertAdjacentHTML('afterbegin', `<div class="ct27 ct27-in">${ic('troca', 16)}<div><b>O que ${E(primeiro(nomeA(a)))} pediu</b>${linhaPedido(r, pr)}</div></div>`);
      const ok = $('#pp-ok', m); ok.textContent = 'Enviar nova oferta';
      ok.addEventListener('click', () => { const sal = dec($('#pp-s', m).value); if (!$('#pp-c', m).value.trim() || !sal || !$('#pp-i', m).value) return;
        const of = { salario: sal, horario: $('#pp-h', m).value.trim() }, ent = { pedido: r, resposta: 'nova', oferta: of, em: agora(), por: S.me.nome };
        setTimeout(async () => { if ($('#pp-ok')) return; try { const x = S.d.apps.find(y => y.id === a.id) || a; await sub(S.eid, 'apps').doc(a.id).update({ negociacao: [...(x.negociacao || a.negociacao || []), ent], historico: [...(x.historico || []), { t: 'Nova oferta enviada depois do pedido de ajuste', em: agora(), por: S.me.nome }] }); } catch (e) { console.warn(e); } }, 1800); }, true);
    }, 250);
  }
  { const _pp = painelProposta; painelProposta = async function (m, a) {
      const r = a && a.propostaResp;
      if (r && r.status === 'contraproposta') { const x = await _pp.call(this, m, { ...a, propostaResp: null }); try { painelContra(m, a); } catch (e) { console.warn(e); } return x; }
      const x = await _pp.apply(this, arguments);
      try { const body = $('#cd-body', m); if (body && a && a.proposta && (a.negociacao || []).length && !$('.ct27-h', body)) { const prim = body.firstElementChild; if (prim) prim.insertAdjacentHTML('beforeend', historicoNeg(a)); } } catch (e) { console.warn(e); }
      return x; }; }

  /* ---------- carta-proposta: faixa, pretensão e custo enquanto digita ---------- */
  { const _ep = enviarProposta; enviarProposta = function (a) { const r = _ep.apply(this, arguments); try { setTimeout(() => avisosProposta($('#modal-root .modal'), a), 0); } catch (e) { console.warn(e); } return r; }; }
  function avisosProposta(m, a) {
    if (!m || !$('#pp-s', m) || $('#pp27', m)) return; const grid = $('.modal-b .grid', m); if (!grid) return;
    const box = document.createElement('div'); box.id = 'pp27'; box.className = 'pp27'; grid.after(box);
    const at = () => { const sal = dec($('#pp-s', m).value), cargo = $('#pp-c', m).value, fx = faixaDe(cargo) || faixaDe(cargoDaApp(a)), pt = pretensao(a), f = fontes(), l = [];
      if (fx && sal) l.push(fx.max && sal > fx.max ? ['bad', 'alerta', `O salário está acima do máximo da faixa de ${E(fx.cargo)} (${faixaTxt(fx)}).`] : sal < fx.min ? ['bad', 'alerta', `O salário está abaixo do mínimo da faixa de ${E(fx.cargo)} (${faixaTxt(fx)}).`] : ['ok', 'ok', `Dentro da faixa de ${E(fx.cargo)} (${faixaTxt(fx)}).`]);
      if (pt && pt.min) { const c = compara(pt, fx); if (c && c.st === 'acima') l.push(['bad', 'alerta', `A pretensão do candidato (${reais(pt.min)}) está ${reais(c.dif)} acima do máximo da faixa.`]);
        if (sal && pt.min > sal) l.push(['neu', 'info', `O candidato pediu ${reais(pt.min)}. A proposta fica ${reais(pt.min - sal)} abaixo, e ele pode pedir um ajuste pelo portal.`]);
        else if (sal) l.push(['ok', 'ok', `A proposta atende a pretensão do candidato (${reais(pt.min)}).`]); }
      if (sal) l.push(['neu', 'calc', `Custo para a empresa: ${reais(custo({ sal, regime: f.regime }).mes)} por mês, com encargos, 13º e férias (sem vale-transporte e benefícios).`]);
      box.innerHTML = l.map(([c, i, t]) => `<p class="cv27-a ${c}">${ic(i, 16)} ${t}</p>`).join('') + (l.length ? '<p class="hint" style="margin:2px 0 0">Estes avisos ficam só na sua tela. A faixa não vai para o candidato.</p>' : ''); };
    ['#pp-s', '#pp-c'].forEach(s => $(s, m).addEventListener('input', at)); at();
    if (!F.rhEm && S.rh && S.rh.tid) carregarRH().then(() => { if (document.body.contains(box)) at(); });
  }

  /* ================= kit do primeiro dia ================= */
  const LEVAR_PADRAO = ['Documento com foto (RG ou CNH)', 'Carteira de Trabalho Digital aberta no celular', 'Os documentos originais que você mandou por foto'];
  const horaDe = t => { const m = String(t || '').match(/(\d{1,2})\s*(?:h|:)\s*(\d{2})?/i); if (!m) return ''; const h = +m[1], mi = +(m[2] || 0); return h < 24 && mi < 60 ? `${String(h).padStart(2, '0')}:${String(mi).padStart(2, '0')}` : ''; };
  const admitido = a => (a.propostaResp && a.propostaResp.status === 'aceita') || a.etapa === 'contratado' || (typeof etapaV === 'function' && etapaV(a) === 'contratado');
  function kitPadrao(a) {
    const pr = a.proposta || {}, v = vagaDe(a.vagaId) || {}, lj = v.lojaId && typeof lojaDe === 'function' ? lojaDe(v.lojaId) : null, k = fontes().kit || {}, ant = a.kit || {};
    const tam = a.preAdmissao && a.preAdmissao.uniforme ? ` Tamanho que você informou: ${a.preAdmissao.uniforme}.` : '';
    return { data: ant.data || pr.inicio || '', hora: ant.hora || horaDe(pr.horario) || k.hora || '', loja: ant.loja || (lj ? lj.nome : '') || '', endereco: ant.endereco || (lj ? lj.endereco : '') || '', cidade: ant.cidade || (lj ? lj.cidade : '') || S.emp.cidade || '',
      gerente: ant.gerente || (lj ? lj.gerente : '') || '', levar: ant.levar || (k.levar && k.levar.length ? k.levar : LEVAR_PADRAO), uniforme: ant.uniforme || ((k.uniforme || 'A empresa entrega o uniforme no primeiro dia.') + tam), obs: ant.obs != null ? ant.obs : (k.obs || ''), cargo: pr.cargo || v.titulo || a.vagaTitulo || '' };
  }
  const diaTxt = d => d ? new Date(d + 'T12:00').toLocaleDateString('pt-BR', { weekday: 'long', day: '2-digit', month: '2-digit', year: 'numeric' }) : '';
  async function enviarKit(a, k) {
    const nome = primeiro(nomeA(a)), t = `Olá, ${nome}! Seja bem-vindo(a) à equipe${S.emp.nome ? ` da ${S.emp.nome}` : ''}. Este é o seu kit do primeiro dia:\n\nData: ${diaTxt(k.data)}\nHorário: chegue às ${k.hora}\n${k.loja ? `Local: ${k.loja}\n` : ''}Endereço: ${k.endereco}${k.cidade ? `, ${k.cidade}` : ''}\n${k.gerente ? `Procure: ${k.gerente}\n` : ''}\nO que levar:\n${k.levar.map(x => '- ' + x).join('\n')}\n\nUniforme: ${k.uniforme}${k.obs ? `\n\n${k.obs}` : ''}\n\nAqui no portal, em Meu primeiro dia, você abre o mapa e põe o horário na agenda do celular.`;
    const kit = { data: k.data, hora: k.hora, loja: k.loja, endereco: k.endereco, cidade: k.cidade, gerente: k.gerente, levar: k.levar.slice(0, 12), uniforme: k.uniforme, obs: k.obs, cargo: k.cargo, enviadoEm: agora(), por: S.me.nome };
    await upd(a, { kit, enderecoEnviado: { em: agora(), por: S.me.nome, loja: k.loja || 'primeiro dia' }, mensagens: [...(a.mensagens || []), { de: 'rh', t, por: S.me.nome, em: agora() }] }, a.kit ? 'Kit do primeiro dia reenviado' : 'Kit do primeiro dia enviado');
  }
  function faltaKit(k) { return [['data', 'a data'], ['hora', 'o horário'], ['endereco', 'o endereço']].filter(([c]) => !String(k[c] || '').trim()); }
  async function kitUmClique(a) {
    const k = kitPadrao(a), falta = faltaKit(k); if (falta.length) return formKit(a, k, falta.map(x => x[0]));
    try { await enviarKit(a, k); toast(`Kit do primeiro dia enviado a ${primeiro(nomeA(a))}: ${fd(k.data)} às ${k.hora}.`); reabrir(a); } catch (er) { toast(msgErro(er), true); }
  }
  function formKit(a, k, faltam = []) {
    const cls = c => faltam.includes(c) ? ' kit27-falta' : '';
    modal(`Kit do primeiro dia · ${nomeA(a)}`, `${faltam.length ? `<p class="cv27-a bad">${ic('alerta', 16)} Falta ${faltam.map(c => ({ data: 'a data', hora: 'o horário', endereco: 'o endereço' })[c]).join(' e ')} para enviar o kit.</p>` : ''}<div class="grid">
      <div class="fld${cls('data')}"><label for="kt-d">Data</label><input class="inp" type="date" id="kt-d" value="${E(k.data)}"></div><div class="fld${cls('hora')}"><label for="kt-h">Chegar às</label><input class="inp" type="time" id="kt-h" value="${E(k.hora)}"></div>
      <div class="fld"><label for="kt-l">Loja ou local</label><input class="inp" id="kt-l" value="${E(k.loja)}"></div><div class="fld"><label for="kt-g">Procurar por</label><input class="inp" id="kt-g" value="${E(k.gerente)}" placeholder="Nome do gerente"></div>
      <div class="fld full${cls('endereco')}"><label for="kt-e">Endereço</label><input class="inp" id="kt-e" value="${E(k.endereco)}" placeholder="Rua, número, ponto de referência"></div><div class="fld"><label for="kt-c">Cidade</label><input class="inp" id="kt-c" value="${E(k.cidade)}"></div>
      <div class="fld full"><label for="kt-v">O que levar (um por linha)</label><textarea class="inp" id="kt-v" style="min-height:80px">${E(k.levar.join('\n'))}</textarea></div>
      <div class="fld full"><label for="kt-u">Uniforme</label><input class="inp" id="kt-u" value="${E(k.uniforme)}"></div><div class="fld full"><label for="kt-o">Observação (opcional)</label><input class="inp" id="kt-o" value="${E(k.obs)}" placeholder="Ex.: o almoço é por conta da loja no primeiro dia"></div></div>
      ${adm() ? '<label class="row hint" style="gap:8px;margin-top:4px"><input type="checkbox" id="kt-p"> Usar o que levar, o uniforme e a observação como padrão nos próximos kits</label>' : ''}<p class="hint">O endereço vai só agora, no kit, depois do aceite da proposta.</p>`,
      { size: 'lg', foot: `<button class="btn sec" data-close>Cancelar</button><button class="btn" id="kt-ok">${ic('envio', 16)} Enviar kit</button>`, onMount: m => $('#kt-ok', m).onclick = async () => {
        const n = { ...k, data: $('#kt-d', m).value, hora: $('#kt-h', m).value, loja: $('#kt-l', m).value.trim(), gerente: $('#kt-g', m).value.trim(), endereco: $('#kt-e', m).value.trim(), cidade: $('#kt-c', m).value.trim(), levar: $('#kt-v', m).value.split('\n').map(x => x.trim()).filter(Boolean), uniforme: $('#kt-u', m).value.trim(), obs: $('#kt-o', m).value.trim() };
        const f = faltaKit(n); if (f.length) return toast(`Informe ${f.map(x => x[1]).join(', ')}.`, true);
        try { await enviarKit(a, n); if ($('#kt-p', m) && $('#kt-p', m).checked) await sub(S.eid, 'config').doc('contratacao').set({ kit: { ...(fontes().kit || {}), levar: n.levar, uniforme: n.uniforme.replace(/ Tamanho que você informou:.*$/, ''), obs: n.obs } }, { merge: true }); toast('Kit do primeiro dia enviado ao portal.'); reabrir(a); } catch (er) { toast(msgErro(er), true); } } });
  }
  F.kitUmClique = kitUmClique; F.formKit = formKit; F.kitPadrao = kitPadrao;

  /* ================= ficha: pretensão, kit e pedido de ajuste ================= */
  { const _lf = ligarFicha3; ligarFicha3 = function (m, a, pv) { const r = _lf.apply(this, arguments); try { fichaExtras(m, a); } catch (e) { console.warn(e); } return r; }; }
  function fichaExtras(m, a) {
    const b = $('.modal-b', m); if (!b) return;
    const pbox = boxPretensao(a);
    if (pbox && !$('#pf27', m)) { const rep = $('#cand-rep', m); if (rep) rep.insertAdjacentHTML('afterend', pbox); else b.insertAdjacentHTML('afterbegin', pbox); }
    const body = $('#cd-body', m), abaAt = (($('.tabs button.on[data-ca]', m) || {}).dataset || {}).ca || 'resumo';
    if (body && abaAt === 'resumo' && !$('#kt27p', m) && (a.kit || (ed() && admitido(a)))) {
      const k = a.kit;
      body.insertAdjacentHTML('afterbegin', `<div class="panel kt27p${k ? ' on' : ''}" id="kt27p"><div class="kt27-hd">${ic('mala', 18)}<div><b>${k ? `Kit do primeiro dia enviado em ${fdt(k.enviadoEm)}` : 'Kit do primeiro dia'}</b><span>${k ? `${E(diaTxt(k.data))}, às ${E(k.hora)}${k.loja ? ` · ${E(k.loja)}` : ''}${k.gerente ? ` · procurar ${E(k.gerente)}` : ''}` : `Data, horário, endereço da loja, quem procurar, o que levar e o uniforme vão para o portal com 1 clique.`}</span></div></div>${ed() && admitido(a) ? `<div class="row" style="gap:8px;margin-top:10px;flex-wrap:wrap"><button type="button" class="btn ${k ? 'sec' : ''}" id="kt27">${ic('envio', 16)} ${k ? 'Reenviar kit' : 'Enviar kit do primeiro dia'}</button><button type="button" class="btn ghost" id="kt27e">Ajustar antes de enviar</button></div>` : ''}</div>`);
      const b1 = $('#kt27', m); if (b1) b1.onclick = () => kitUmClique(a); const b2 = $('#kt27e', m); if (b2) b2.onclick = () => formKit(a, kitPadrao(a));
    }
    if (S.rh && S.rh.tid && !F.rhEm) carregarRH().then(() => { if (!document.body.contains(m)) return; const o = $('#pf27', m); if (o) { const n = boxPretensao(a); if (n) o.outerHTML = n; } else if (boxPretensao(a)) { const rep = $('#cand-rep', m); const h = boxPretensao(a); if (rep) rep.insertAdjacentHTML('afterend', h); else b.insertAdjacentHTML('afterbegin', h); } });
  }

  /* ---------- painel: pedidos de ajuste esperando ---------- */
  if (typeof proximosPassos17 === 'function') { const _pp17 = proximosPassos17; proximosPassos17 = function () { const it = _pp17.apply(this, arguments) || [];
    try { S.d.apps.filter(a => a.propostaResp && a.propostaResp.status === 'contraproposta').slice(0, 3).reverse().forEach(a => it.unshift({ ic: 'doc', cor: 'o', t: `${nomeA(a)} pediu um ajuste na proposta`, s: 'Aceite, recuse ou faça uma nova oferta. A proposta fica parada até você responder.', b: 'Ver pedido', f: () => abrirCand(a.id) }));
      S.d.apps.filter(a => admitido(a) && !a.kit && a.proposta && a.proposta.inicio && a.proposta.inicio >= iso() && diffD(new Date(), pd(a.proposta.inicio)) <= 7).slice(0, 2).forEach(a => it.push({ ic: 'doc', t: `Mandar o kit do primeiro dia para ${nomeA(a)}`, s: `Começa em ${fd(a.proposta.inicio)}. Data, horário, endereço e o que levar vão com 1 clique.`, b: 'Enviar kit', f: () => kitUmClique(a) })); } catch (e) { console.warn(e); }
    return it; }; }

  /* ---------- cartões do funil: avisos curtos ---------- */
  let tmr = null;
  function cartoes() {
    $$('.kcard[data-ab]').forEach(c => { const a = S.d.apps.find(x => x.id === c.dataset.ab); if (!a) return;
      $$('.pill', c).forEach(p => { if (p.textContent === 'Proposta contraproposta') { p.textContent = 'Pediu ajuste na proposta'; p.className = 'pill warn'; } });
      if (c.querySelector('.pf27-k')) return; const et = typeof etapaV === 'function' ? etapaV(a) : a.etapa; if (!['entrevista', 'aprovado', 'teste'].includes(et) && !String(et).startsWith('x_')) return;
      const pt = pretensao(a), cp = compara(pt, faixaDe(cargoDaApp(a))); if (cp && cp.st === 'acima') c.insertAdjacentHTML('beforeend', `<span class="pill bad pf27-k" style="margin-top:4px">Pretensão acima da faixa</span>`);
      if (a.kit) c.insertAdjacentHTML('beforeend', `<span class="pill ok pf27-k" style="margin-top:4px">Kit do primeiro dia enviado</span>`); });
  }
  new MutationObserver(() => { clearTimeout(tmr); tmr = setTimeout(() => { try { cartoes(); const m = $('#modal-root .modal'); if (m) custoAprovacao(m); } catch (e) { console.warn(e); } }, 120); }).observe(document.body, { childList: true, subtree: true });

  /* ================= Configurações > Salários e custos ================= */
  const abaCustos = el => { const t = $('.tabs', el); if (!t || !adm() || $('[data-a=custos]', t)) return; const bt = document.createElement('button'); bt.dataset.a = 'custos'; bt.textContent = 'Salários e custos'; const ref = $('[data-a=rh]', t); ref ? ref.after(bt) : t.appendChild(bt); bt.onclick = () => vConfig(el, 'custos'); };
  { const _cf = vConfig; vConfig = function (el, aba) {
      if ((aba || S.cfgAba) === 'custos' && adm()) { const r = _cf.call(this, el, 'emp'); S.cfgAba = 'custos'; try { abaCustos(el); $$('.tabs button[data-a]', el).forEach(b => b.classList.toggle('on', b.dataset.a === 'custos')); const w = $('#cf-b', el); if (w) cfgCustos(w); } catch (e) { console.warn(e); } return r; }
      const r = _cf.apply(this, arguments); try { abaCustos(el); } catch (e) { console.warn(e); } return r; }; }
  function cfgCustos(w, semRecarga) {
    const c = F.cfg || {}, f = fontes(), rhC = S.rh && S.rh.tid;
    const estado = !rhC ? 'O NEXUM RH não está conectado (Configurações &gt; NEXUM RH). Use as faixas cadastradas abaixo.'
      : F.rhEstado === 'ok' ? `Conectado ao NEXUM RH: ${(f.rh.cargos || []).length} faixa(s) de Cargos e salários${f.rh.atualizadoEm ? `, atualizadas em ${fdt(f.rh.atualizadoEm)}` : ''}. O regime tributário, o desconto do vale-transporte e os benefícios também vêm de lá.`
      : F.rhEstado === 'regras' ? 'As faixas do NEXUM RH aparecem aqui depois que a atualização do banco do NEXUM RH for publicada. Enquanto isso, use as faixas abaixo.'
      : F.rhEstado === 'vazio' ? 'O NEXUM RH ainda não mandou as faixas. Elas chegam sozinhas na próxima vez que alguém do RH (administrador ou RH) entrar no NEXUM RH.'
      : F.rhEstado === 'erro' ? 'Não deu para ler as faixas do NEXUM RH agora. Tente de novo mais tarde.' : 'Lendo as faixas do NEXUM RH…';
    const k = c.kit || {}, fx = c.faixas || [], bens = c.beneficios || [];
    w.innerHTML = `<section class="panel"><h2 style="margin-bottom:6px">Faixas salariais por cargo</h2><p class="hint" style="margin-top:0">Usadas para comparar a pretensão do candidato, conferir a carta-proposta e calcular o custo da vaga. O candidato não vê as faixas.</p><p class="cv27-a ${rhC && F.rhEstado === 'ok' ? 'ok' : 'neu'}">${ic(rhC && F.rhEstado === 'ok' ? 'ok' : 'info', 16)} ${estado}</p>
      ${f.rh && (f.rh.cargos || []).length ? `<div class="tbl-wrap"><table><thead><tr><th>Cargo (NEXUM RH)</th><th class="n">Mínimo</th><th class="n">Médio</th><th class="n">Máximo</th></tr></thead><tbody>${f.rh.cargos.map(x => `<tr><td>${E(x.cargo)}</td><td class="n">${reais(x.min)}</td><td class="n">${reais(x.med)}</td><td class="n">${x.max ? reais(x.max) : '—'}</td></tr>`).join('')}</tbody></table></div><p class="hint">Para mudar estas faixas, use Financeiro &gt; Cargos e salários no NEXUM RH.</p>` : ''}
      <h3 style="margin:14px 0 6px;font-size:15px">Faixas cadastradas no Recrutamento${f.rh && (f.rh.cargos || []).length ? ' (valem para cargos que não estão no NEXUM RH)' : ''}</h3>
      <div class="tbl-wrap"><table class="cfx27"><thead><tr><th>Cargo</th><th class="n">Mínimo (R$)</th><th class="n">Médio (R$)</th><th class="n">Máximo (R$)</th><th></th></tr></thead><tbody id="cfx27-b">${(fx.length ? fx : [{}]).map(linhaFx).join('')}</tbody></table></div><div class="row" style="margin-top:8px"><button class="btn ghost sm" id="cfx27-n">Adicionar cargo</button></div></section>
      <section class="panel"><h2 style="margin-bottom:6px">Custo da contratação</h2><p class="hint" style="margin-top:0">A mesma conta do NEXUM RH: salário, FGTS, INSS da empresa (fora do Simples), 13º, férias e 1/3, vale-transporte e benefícios.</p><div class="grid">
        <div class="fld"><label for="cc27-r">Regime tributário</label><select class="inp" id="cc27-r" ${f.regimeRH ? 'disabled' : ''}>${opts([['simples', 'Simples Nacional (anexos I a III)'], ['normal', 'Lucro Presumido ou Real']], f.regime)}</select>${f.regimeRH ? '<span class="hint">Vem do NEXUM RH.</span>' : ''}</div>
        <div class="fld"><label for="cc27-vt">Vale-transporte padrão por dia (R$)</label><input class="inp" id="cc27-vt" inputmode="decimal" value="${c.vtDia ? String(c.vtDia).replace('.', ',') : ''}" placeholder="Ex.: 10,50"></div>
        <div class="fld"><label for="cc27-d">Dias de trabalho no mês</label><select class="inp" id="cc27-d">${opts([['22', '22 dias (5 por semana)'], ['26', '26 dias (6 por semana)'], ['15', '15 dias (escala 12x36)']], String(c.dias || 22))}</select></div>
        <div class="fld"><label for="cc27-p">Desconto do vale-transporte (% do salário)</label><input class="inp" id="cc27-p" type="number" min="0" max="6" value="${c.vtPct != null ? c.vtPct : 6}" ${f.rh && f.rh.vtPct != null ? 'disabled' : ''}></div></div>
        <h3 style="margin:10px 0 6px;font-size:15px">Benefícios com valor</h3>${f.rh && (f.rh.beneficios || []).length ? `<p class="hint" style="margin-top:0">Os benefícios vêm do NEXUM RH: ${f.rh.beneficios.map(b => E(b.nome)).join(', ')}.</p>` : `<div class="tbl-wrap"><table><thead><tr><th>Benefício</th><th class="n">Valor (R$)</th><th>Cobrança</th><th class="n">Desconto do funcionário (R$)</th><th></th></tr></thead><tbody id="cb27-b">${(bens.length ? bens : [{}]).map(linhaBen).join('')}</tbody></table></div><div class="row" style="margin-top:8px"><button class="btn ghost sm" id="cb27-n">Adicionar benefício</button></div>`}</section>
      <section class="panel"><h2 style="margin-bottom:6px">Kit do primeiro dia (padrão)</h2><p class="hint" style="margin-top:0">Vai com 1 clique para quem aceitou a proposta. A data vem da proposta, e o endereço e o gerente vêm do cadastro da loja.</p><div class="grid">
        <div class="fld"><label for="ck27-h">Horário de chegada quando a proposta não diz</label><input class="inp" type="time" id="ck27-h" value="${E(k.hora || '')}"></div>
        <div class="fld full"><label for="ck27-v">O que levar (um por linha)</label><textarea class="inp" id="ck27-v" style="min-height:80px">${E((k.levar && k.levar.length ? k.levar : LEVAR_PADRAO).join('\n'))}</textarea></div>
        <div class="fld full"><label for="ck27-u">Uniforme</label><input class="inp" id="ck27-u" value="${E(k.uniforme || 'A empresa entrega o uniforme no primeiro dia.')}"></div><div class="fld full"><label for="ck27-o">Observação</label><input class="inp" id="ck27-o" value="${E(k.obs || '')}" placeholder="Ex.: chegue 10 minutos antes"></div></div>
        <div class="row end"><button class="btn" id="cc27-ok">Salvar</button></div></section>`;
    const nf = $('#cfx27-n', w); if (nf) nf.onclick = () => $('#cfx27-b', w).insertAdjacentHTML('beforeend', linhaFx({}));
    const nb = $('#cb27-n', w); if (nb) nb.onclick = () => $('#cb27-b', w).insertAdjacentHTML('beforeend', linhaBen({}));
    w.addEventListener('click', e => { const x = e.target.closest('[data-del27]'); if (x) x.closest('tr').remove(); });
    $('#cc27-ok', w).onclick = async () => {
      const faixas = $$('#cfx27-b tr', w).map(tr => ({ cargo: $('[data-k=cargo]', tr).value.trim(), min: valor($('[data-k=min]', tr).value), med: valor($('[data-k=med]', tr).value), max: valor($('[data-k=max]', tr).value) })).filter(x => x.cargo || x.min);
      const errado = faixas.find(x => !x.cargo || !x.min || (x.max && x.max < x.min)); if (errado) return toast(!errado.cargo || !errado.min ? 'Cada faixa precisa do cargo e do mínimo.' : `Na faixa de ${errado.cargo}, o máximo está menor que o mínimo.`, true);
      faixas.forEach(x => { if (!x.med) x.med = x.max ? Math.round((x.min + x.max) / 2 * 100) / 100 : x.min; });
      const d = { faixas: faixas.slice(0, 200), regime: $('#cc27-r', w).value, vtDia: dec($('#cc27-vt', w).value), dias: +$('#cc27-d', w).value || 22, vtPct: Math.max(0, Math.min(6, +$('#cc27-p', w).value || 0)),
        kit: { hora: $('#ck27-h', w).value, levar: $('#ck27-v', w).value.split('\n').map(x => x.trim()).filter(Boolean).slice(0, 12), uniforme: $('#ck27-u', w).value.trim(), obs: $('#ck27-o', w).value.trim() }, atualizadoEm: agora(), por: S.me.nome };
      if ($('#cb27-b', w)) d.beneficios = $$('#cb27-b tr', w).map(tr => ({ nome: $('[data-k=nome]', tr).value.trim(), valor: dec($('[data-k=valor]', tr).value), porDia: $('[data-k=tipo]', tr).value === 'dia', desc: dec($('[data-k=desc]', tr).value), descTipo: '' })).filter(b => b.nome && b.valor).slice(0, 30);
      try { await sub(S.eid, 'config').doc('contratacao').set(d, { merge: true }); F.cfg = { ...(F.cfg || {}), ...d }; log('Atualizou salários, custos e o kit do primeiro dia'); toast('Salvo.'); } catch (er) { toast(msgErro(er), true); }
    };
    if (rhC && !semRecarga && (!F.rhEm || (F.rhEstado !== 'ok' && Date.now() - F.rhEm > 15000))) carregarRH(true).then(() => { if (document.body.contains(w) && S.cfgAba === 'custos') cfgCustos(w, true); });
  }
  function linhaFx(x) { const v = n => n ? String(n).replace('.', ',') : ''; return `<tr><td><input class="inp" data-k="cargo" value="${E(x.cargo || '')}" placeholder="Ex.: Vendedor" aria-label="Cargo"></td><td><input class="inp" data-k="min" inputmode="decimal" value="${v(x.min)}" aria-label="Mínimo"></td><td><input class="inp" data-k="med" inputmode="decimal" value="${v(x.med)}" aria-label="Médio"></td><td><input class="inp" data-k="max" inputmode="decimal" value="${v(x.max)}" aria-label="Máximo"></td><td><button type="button" class="btn ghost sm" data-del27 aria-label="Remover">Remover</button></td></tr>`; }
  function linhaBen(b) { const v = n => n ? String(n).replace('.', ',') : ''; return `<tr><td><input class="inp" data-k="nome" value="${E(b.nome || '')}" placeholder="Ex.: Vale-refeição" aria-label="Benefício"></td><td><input class="inp" data-k="valor" inputmode="decimal" value="${v(b.valor)}" aria-label="Valor"></td><td><select class="inp" data-k="tipo" aria-label="Cobrança">${opts([['mes', 'Por mês'], ['dia', 'Por dia trabalhado']], b.porDia ? 'dia' : 'mes')}</select></td><td><input class="inp" data-k="desc" inputmode="decimal" value="${v(b.desc)}" aria-label="Desconto"></td><td><button type="button" class="btn ghost sm" data-del27 aria-label="Remover">Remover</button></td></tr>`; }

  /* ================= estilos ================= */
  const st = document.createElement('style');
  st.textContent = `
.pf27{display:flex;gap:10px;align-items:flex-start;border:1px solid var(--line);border-radius:12px;padding:11px 13px;margin:0 0 12px;background:#F7F9FD}
.pf27>svg{flex:none;margin-top:2px;color:#5C6580}.pf27 b{display:block;font-weight:650}.pf27 span{display:block;font-size:13.5px;line-height:1.5;margin-top:2px}.pf27 span b{display:inline}.pf27 small{display:block;font-size:12px;color:var(--mut,#5C6580);margin-top:4px}
.pf27.bad{border-color:#F1B3B3;background:#FFF5F5}.pf27.bad>svg{color:#C0392B}.pf27.ok{border-color:#B7E2CB;background:#F2FBF6}.pf27.ok>svg{color:#12A06E}
.cv27{border:1px solid var(--line);border-radius:14px;padding:14px 16px;margin:14px 0 6px;background:#FBFCFE}
.cv27-hd{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:10px}.cv27-hd b{font-size:15px}.cv27-hd .hint{flex-basis:100%;margin:0}
.cv27-g{margin-bottom:6px}.cv27-b{display:flex;flex-wrap:wrap;gap:8px 16px}.cv27-b label{display:inline-flex;align-items:center;gap:6px;font-size:14px}
.cv27-n{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;margin:8px 0 10px}.cv27-n>div{background:#fff;border:1px solid var(--line);border-radius:12px;padding:10px 12px}
.cv27-n span{display:block;font-size:12px;font-weight:650;letter-spacing:.04em;text-transform:uppercase;color:#5C6580}.cv27-n b{display:block;font-size:19px;margin:2px 0;color:#0A1733}.cv27-n small{display:block;font-size:12px;color:#5C6580;line-height:1.35}
.cv27-t{width:100%;border-collapse:collapse;font-size:13.5px}.cv27-t td{padding:5px 2px;border-top:1px solid var(--line2,#EEF1F6)}.cv27-t td:last-child{text-align:right;white-space:nowrap;font-variant-numeric:tabular-nums}
.cv27-q{margin:8px 0 0;font-size:14px}.cv27-h{margin:8px 0 0;font-size:12.5px}
.cv27-a{display:flex;gap:8px;align-items:flex-start;margin:6px 0;font-size:13.5px;line-height:1.45;padding:8px 10px;border-radius:10px;background:#F4F6FA}.cv27-a svg{flex:none;margin-top:1px}
.cv27-a.bad{background:#FFF3F3;color:#8E2A20}.cv27-a.ok{background:#EFF9F3;color:#0E6B4A}.cv27-a.neu{background:#F1F5FF;color:#20345F}
.pp27{margin:6px 0 2px}
.ct27{border-color:#F3C98B!important;background:#FFFAF2}.ct27-hd{display:flex;align-items:center;gap:8px;flex-wrap:wrap}.ct27-hd b{flex:1;min-width:200px}
.ct27-l{list-style:none;margin:6px 0;padding:0}.ct27-l li{display:grid;grid-template-columns:110px 1fr;gap:2px 10px;padding:6px 0;border-top:1px solid #F6E4C6}.ct27-l li span{font-size:12.5px;color:#5C6580;font-weight:600}.ct27-l li em{grid-column:2;font-style:normal;font-size:12.5px;color:#5C6580}
.ct27-h{margin-top:10px;font-size:13.5px}.ct27-h summary{cursor:pointer;font-weight:600}.ct27-h ol{margin:6px 0 0;padding-left:18px}.ct27-h li{margin:6px 0}
.ct27-in{display:flex;gap:8px;border:1px solid #F3C98B;border-radius:12px;padding:10px 12px;margin-bottom:12px}.ct27-in svg{flex:none;margin-top:2px}
.kt27p{border-color:#BFD3FF!important;background:#F5F8FF}.kt27p.on{border-color:#B7E2CB!important;background:#F2FBF6}.kt27-hd{display:flex;gap:10px;align-items:flex-start}.kt27-hd svg{flex:none;margin-top:2px;color:#1A5CFF}.kt27-hd b{display:block}.kt27-hd span{display:block;font-size:13.5px;color:#5C6580;margin-top:2px}
.kit27-falta label{color:#B3261E}.kit27-falta .inp{border-color:#E5A3A3;background:#FFF8F8}
.cfx27 .inp{min-width:90px}
@media (max-width:640px){.cv27-n{grid-template-columns:1fr}.ct27-l li{grid-template-columns:1fr}.ct27-l li em{grid-column:1}}`;
  document.head.appendChild(st);
})();
