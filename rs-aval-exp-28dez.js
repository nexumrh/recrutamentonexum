/* =====================================================================
   NEXUM Recrutamento · Avaliação da experiência que volta do NEXUM RH (28/12/2026)
   Pedido dela (item 5 da lista de 28/12): o gerente avalia o contratado aos 45
   e aos 90 dias no NEXUM RH, e a nota volta para cá para melhorar as próximas
   escolhas. Chega pela ponte que já existe (Recrutamento ligado ao NEXUM RH,
   rsPonte): só a nota de 0 a 10 de cada marco, a recomendação, a decisão do RH
   e um resumo curto dos critérios. Não vem o texto do avaliador, o nome do
   gerente nem dado pessoal.
   Onde aparece:
     - na ficha do candidato aprovado (aba Resumo): "Como foi na experiência";
     - no Perfil de quem deu certo (rs-perfil-sucesso-27dez.js): quem não foi
       efetivado não conta, e o cartão mostra a nota média de quem deu certo;
     - no Ranking da vaga: qual etapa da seleção mais acertou, comparando as
       notas da seleção com as notas da experiência de quem já foi contratado.
       Só mostra o aprendizado: não muda a ordem do ranking nem aprova ninguém.
   Nada é gravado aqui e nada muda nas regras do Firebase do Recrutamento.
   Para voltar: tirar a linha <script src="rs-aval-exp-28dez.js"> do index.html.
   ===================================================================== */
(function () {
  'use strict';
  if (window.__rsAvalExp28 || typeof S === 'undefined') return;
  window.__rsAvalExp28 = true;

  const E = v => esc(v == null ? '' : v);
  const svg = (d, s = 16) => `<svg viewBox="0 0 24 24" width="${s}" height="${s}" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const IC = {
    check: '<path d="M9 11l3 3 8-8"/><path d="M20 12v6a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h9"/>',
    luz: '<path d="M9 18h6M10 22h4"/><path d="M12 2a7 7 0 0 0-4 12.7c.6.5 1 1.3 1 2.1V17h6v-.2c0-.8.4-1.6 1-2.1A7 7 0 0 0 12 2z"/>'
  };
  const num = v => String(Math.round(v * 10) / 10).replace('.', ',');
  const PS = () => window.rsPerfilSucesso27 || null;
  const REC = { efetivar: 'efetivar', prorrogar: 'prorrogar', acompanhar: 'efetivar com acompanhamento', encerrar: 'não continuar' };
  const DEC = { efetivar: 'efetivou', prorrogar: 'prorrogou a experiência', encerrar: 'decidiu não efetivar' };
  const cor = n => n >= 7 ? 'ok' : n >= 5 ? 'warn' : 'bad';
  const sit = n => n >= 7 ? 'compensa continuar' : n >= 5 ? 'atenção' : 'não compensa continuar';
  const aprovado = a => a && !a.anonimizado && (etapaV(a) === 'aprovado' || (a.decisao && a.decisao.resultado === 'aprovado'));

  async function ler(forcar) {
    const p = PS(); if (!p || !S.rh || !S.rh.tid) return false;
    try { await p.lerRH(forcar); } catch (e) { return false; }
    return !!p.estado().rh;
  }
  const dados = id => { const p = PS(); if (!p) return null; return (p.mapa() || {})[id] || null; };

  /* ================= ficha do candidato aprovado ================= */
  function fichaHtml(a) {
    const c = dados(a.id); if (!c) return '';
    const av = (c.av || []).slice().sort((x, y) => +x.m - +y.m), dias = c.dias;
    const linhas = av.map(x => `<li><span class="ae28-m">${+x.m} dias</span><span class="pill ${cor(+x.n)}">${num(+x.n)} de 10</span><span class="ae28-t">${E(sit(+x.n))}${x.r ? ` · ${x.f === 'g' ? 'gerente' : 'RH'} recomendou ${E(REC[x.r] || x.r)}` : ''}${x.d ? ` · o RH ${E(DEC[x.d] || x.d)}` : ''}${x.s ? `<small>${E(x.s)}</small>` : ''}</span></li>`).join('');
    const sem = c.desl ? `Saiu da empresa em ${new Date(c.desl + 'T12:00').toLocaleDateString('pt-BR')}${dias != null ? ` (${dias} dias de casa)` : ''}, sem avaliação da experiência registrada.`
      : dias != null && dias < 45 ? `Está com ${dias} dias de casa. A nota aparece aqui quando o gerente responder a avaliação dos 45 dias no NEXUM RH.`
      : 'O NEXUM RH ainda não tem a avaliação da experiência desta pessoa. Quando o gerente responder, a nota aparece aqui.';
    return `<div class="ae28" id="ae28"><div class="ae28-hd">${svg(IC.check, 18)}<div><b>Como foi na experiência</b><span>Avaliação do NEXUM RH aos 45 e 90 dias${c.desl ? '' : dias != null ? ` · ${dias} dias de casa` : ''}.</span></div></div>
      ${linhas ? `<ul class="ae28-l">${linhas}</ul>` : `<p class="ae28-v">${E(sem)}</p>`}${linhas && c.desl ? `<p class="ae28-v">Saiu da empresa em ${new Date(c.desl + 'T12:00').toLocaleDateString('pt-BR')}.</p>` : ''}</div>`;
  }
  function naFicha(m, a) {
    const body = $('#cd-body', m), aba = (($('.tabs button.on[data-ca]', m) || {}).dataset || {}).ca || 'resumo';
    if (!body || aba !== 'resumo' || !aprovado(a)) return;
    const por = () => {
      if (!document.body.contains(m)) return; const h = fichaHtml(a), o = $('#ae28', m);
      if (!h) { if (o) o.remove(); return; }
      if (o) { o.outerHTML = h; return; }
      const ps = $('#ps27', m), ref = ps || $('.grid', body);
      ref ? ref.insertAdjacentHTML('beforebegin', h) : body.insertAdjacentHTML('beforeend', h);
    };
    por();
    if (S.rh && S.rh.tid) ler(false).then(por).catch(() => { });
  }
  if (typeof ligarFicha3 === 'function') { const _lf = ligarFicha3; ligarFicha3 = function (m, a) { const r = _lf.apply(this, arguments); try { naFicha(m, a); } catch (e) { console.warn(e); } return r; }; } // eslint-disable-line no-global-assign

  /* ================= o que a experiência ensina sobre a seleção ================= */
  function correl(par) {
    const n = par.length; if (n < 3) return null;
    const mx = par.reduce((s, p) => s + p[0], 0) / n, my = par.reduce((s, p) => s + p[1], 0) / n;
    let sxy = 0, sx = 0, sy = 0; par.forEach(([x, y]) => { sxy += (x - mx) * (y - my); sx += (x - mx) ** 2; sy += (y - my) ** 2; });
    return sx > 0 && sy > 0 ? sxy / Math.sqrt(sx * sy) : null;
  }
  function aprendizado() {
    const p = PS(); if (!p || typeof pontuar !== 'function') return null;
    const base = S.d.apps.filter(aprovado).map(a => ({ a, n: p.notaExp(a.id) })).filter(x => x.n != null);
    const comp = {};
    base.forEach(({ a, n }) => { let r = null; try { r = pontuar(a); } catch (e) { return; } (r.comp || []).forEach(([nome, v]) => { if (v == null || !isFinite(v)) return; (comp[nome] = comp[nome] || []).push([+v, n]); }); });
    const etapas = Object.keys(comp).map(nome => {
      const par = comp[nome], r = par.length >= 4 ? correl(par) : null;
      const alto = par.filter(x => x[0] >= 70).map(x => x[1]), baixo = par.filter(x => x[0] < 70).map(x => x[1]);
      const med = l => l.length ? l.reduce((s, x) => s + x, 0) / l.length : null;
      return { nome, n: par.length, r, alto: med(alto), nAlto: alto.length, baixo: med(baixo), nBaixo: baixo.length };
    }).filter(x => x.r != null).sort((x, y) => y.r - x.r);
    const media = base.length ? base.reduce((s, x) => s + x.n, 0) / base.length : null;
    return { total: base.length, media, etapas, melhor: etapas.find(x => x.r >= 0.25) || null, pior: etapas.slice().reverse().find(x => x.r <= -0.1) || null };
  }
  window.rsAvalExp28 = { aprendizado, ler, fichaHtml };
  function aprendizadoHtml() {
    const r = aprendizado(); if (!r) return '';
    if (r.total < 4) return `<div class="ae28-ap" id="ae28-ap">${svg(IC.luz, 16)}<span><b>A OLY aprende com a experiência.</b> Quando 4 contratados tiverem a avaliação dos 45 ou 90 dias no NEXUM RH (hoje ${r.total === 0 ? 'nenhum' : r.total}), ela mostra aqui qual etapa da seleção mais acerta.</span></div>`;
    let t = `<b>O que a experiência ensinou</b> (${r.total} contratados avaliados, nota média ${num(r.media)} de 10): `;
    if (r.melhor) {
      const m = r.melhor;
      t += `quem foi bem em <b>${E(m.nome)}</b> teve as melhores notas no trabalho`;
      if (m.alto != null && m.baixo != null && m.nAlto >= 2 && m.nBaixo >= 2) t += ` (${num(m.alto)} contra ${num(m.baixo)} de quem teve nota mais baixa nessa etapa)`;
      t += '. Vale olhar com atenção essa nota nos candidatos abaixo.';
      if (r.pior && r.pior.nome !== m.nome) t += ` Já a etapa ${E(r.pior.nome)} não mostrou relação com o desempenho até agora.`;
    } else t += 'nenhuma etapa da seleção acertou mais que as outras até agora. Com mais contratados avaliados, a leitura fica mais clara.';
    return `<div class="ae28-ap" id="ae28-ap">${svg(IC.luz, 16)}<span>${t} Só apoio: a ordem do ranking não muda.</span></div>`;
  }
  function noRanking(el) {
    const sec = $('#rk-p', el); if (!sec || $('#ae28-ap', sec) || !S.rh || !S.rh.tid) return;
    const por = () => { if (!document.body.contains(sec)) return; const h = aprendizadoHtml(), o = $('#ae28-ap', sec); if (!h) return; if (o) o.outerHTML = h; else { const ol = $('.rk-l', sec); ol ? ol.insertAdjacentHTML('beforebegin', h) : sec.insertAdjacentHTML('beforeend', h); } };
    ler(false).then(ok => { if (ok) por(); }).catch(() => { });
  }
  if (typeof vCands === 'function') { const _vc = vCands; vCands = function (el) { const r = _vc.apply(this, arguments); try { noRanking(el); } catch (e) { console.warn(e); } return r; }; } // eslint-disable-line no-global-assign

  const st = document.createElement('style');
  st.textContent = `.ae28{border:1px solid #D3E6DC;background:#F7FCF9;border-radius:12px;padding:12px 14px;margin:0 0 14px}.ae28-hd{display:flex;gap:10px;align-items:flex-start}.ae28-hd>svg{flex:none;margin-top:2px;color:#0F7A52}.ae28-hd b{display:block;font-size:14.5px}.ae28-hd span{display:block;font-size:13px;color:#5B6478;margin-top:2px}
.ae28-l{list-style:none;margin:10px 0 0;padding:0;display:grid;gap:8px}.ae28-l li{display:grid;grid-template-columns:70px 92px 1fr;gap:10px;align-items:start;font-size:13px}.ae28-m{font-weight:700;padding-top:3px}.ae28-l .pill{justify-self:start}.ae28-t{padding-top:3px}.ae28-t small{display:block;color:#5B6478;font-size:12.5px;margin-top:2px}.ae28-v{font-size:13px;color:#5B6478;margin:8px 0 0}
.ae28-ap{display:flex;gap:8px;align-items:flex-start;background:#F4F6FC;border-radius:10px;padding:9px 12px;margin:8px 0 4px;font-size:13px;color:#3A4256}.ae28-ap svg{flex:none;margin-top:2px;color:#3354C7}
@media (max-width:640px){.ae28-l li{grid-template-columns:1fr}}`;
  document.head.appendChild(st);
})();
