/* =====================================================================
   Conferência dos documentos da admissão pela IA (27/12/2026), lado do recrutador.
   Quando o candidato manda os documentos, a OLY confere cada um:
   - se a foto está legível;
   - se o CPF que aparece é válido e é o mesmo do aceite da proposta;
   - se o nome bate com o do aceite (ou do perfil);
   - se a CNH está no prazo (e se o comprovante de residência é recente).
   Na Admissão digital da ficha, os documentos sem problema ficam juntos numa linha
   ("Marcar como conferidos") e só os que têm problema aparecem para olhar.
   Grava só o resultado (com problema ou não e o motivo) em priv/{candidatura}.docsIA:
   o nome e os números lidos não ficam guardados. Quem marca "Conferido" é sempre uma pessoa.
   Precisa de rs-ia-leitura-27dez.js e adm-digital-rec-20dez.js antes.
   Para voltar: tirar a linha deste arquivo.
   ===================================================================== */
(function () {
  if (!window.RSL || typeof painelProposta !== 'function' || typeof S === 'undefined') return;
  const L = window.RSL, I = L.I, VER = 1;
  const lista = a => ((a.proposta && a.proposta.docs) || (typeof DOCS_ADM !== 'undefined' ? DOCS_ADM : [])).slice(0, 20);
  const hojeIso = () => new Date().toISOString().slice(0, 10), mais = n => new Date(Date.now() + n * 864e5).toISOString().slice(0, 10);
  const dBR = s => /^\d{4}-\d{2}-\d{2}$/.test(s || '') ? s.split('-').reverse().join('/') : s;
  const esperado = t => /RG|CNH|com foto/i.test(t) ? ['rg', 'cnh'] : /Carteira de Trabalho|CTPS/i.test(t) ? ['ctps'] : /resid[eê]ncia/i.test(t) ? ['comprovante'] : /Certid/i.test(t) ? ['certidao'] : null;
  const NOME_TIPO = { rg: 'RG', cnh: 'CNH', ctps: 'Carteira de Trabalho', comprovante: 'comprovante de residência', certidao: 'certidão' };

  /* resultado da leitura -> problemas (vermelho) e pontos para conferir (amarelo) */
  function avaliar(res, a, titulo) {
    const pb = [], av = [], tipo = String(res.tipo || '').toLowerCase(), esp = esperado(titulo), r = a.propostaResp || {};
    if (res.legivel === false) pb.push(`Foto difícil de ler${res.motivo ? ': ' + String(res.motivo).slice(0, 80) : ''}`);
    if (esp && res.legivel !== false && (!tipo || tipo === 'outro' || !esp.includes(tipo))) pb.push(`Não parece ser o documento pedido${tipo && NOME_TIPO[tipo] ? ` (a foto parece ser ${NOME_TIPO[tipo]})` : ''}`);
    if (res.verso_faltando === true) av.push('Parece faltar o verso');
    const cpfDoc = String(res.cpf || '').replace(/\D/g, ''), cpfForm = String(r.cpf || '').replace(/\D/g, '');
    if (cpfDoc.length === 11) { if (!L.cpfValido(cpfDoc)) pb.push('O CPF que aparece no documento não é válido (pode ser a foto que não deu para ler bem)'); else if (L.cpfValido(cpfForm) && cpfDoc !== cpfForm) pb.push('O CPF do documento é diferente do CPF informado no aceite da proposta'); }
    const nomeForm = r.nome || (a.perfil || {}).nome || '', nomeDoc = String(res.nome || '').trim();
    if (nomeDoc && nomeForm && !/filhos/i.test(titulo)) { const b = L.nomesBatem(nomeDoc, nomeForm);
      if (tipo === 'comprovante') { if (b === 'nao') av.push('Está no nome de outra pessoa (pode ser de um familiar: confira)'); }
      else if (b === 'nao') pb.push('O nome do documento não bate com o da ficha');
      else if (b === 'parcial') av.push('O nome está um pouco diferente do da ficha (confira o sobrenome)'); }
    if (tipo === 'cnh') { const v = String(res.validade || ''); if (/^\d{4}-\d{2}-\d{2}$/.test(v)) { if (v < hojeIso()) pb.push(`CNH vencida em ${dBR(v)}`); else if (v < mais(30)) av.push(`A CNH vence em ${dBR(v)}`); } else if (res.legivel !== false) av.push('Não deu para ler a validade da CNH'); }
    if (tipo === 'comprovante' && /^\d{4}-\d{2}-\d{2}$/.test(res.data || '') && res.data < mais(-90)) av.push(`O comprovante é de ${dBR(res.data)}: tem mais de 90 dias`);
    return { ok: !pb.length && !av.length, problemas: pb.slice(0, 5), avisos: av.slice(0, 5), tipo: NOME_TIPO[tipo] ? tipo : 'outro' };
  }
  const resultados = a => (typeof privDe === 'function' ? privDe(a.id).docsIA : null) || {};
  const atual = (res, d) => !!(res && res.v === VER && res.envEm === d.em && !res.falhou);
  const mostravel = (res, d) => !!(res && res.v === VER && res.envEm === d.em);
  const rodando = new Set();
  async function conferir(a, dl, aoAndar) {
    if (!ehEditor()) return {}; const l = lista(a), out = { ...resultados(a) }; let mudou = false;
    for (const d of dl) { const k = +d.item, chave = a.id + ':' + k + ':' + d.em; if (atual(out[k], d) || rodando.has(chave)) continue; rodando.add(chave);
      try { aoAndar && aoAndar(l[k]); const res = await L.lerDocumento(d, l[k] || 'Documento'); out[k] = { ...avaliar(res, a, l[k] || ''), envEm: d.em, em: agora(), v: VER }; mudou = true; }
      catch (e) { out[k] = { ok: false, problemas: [], avisos: [], falhou: String(e.message || 'A IA não conseguiu ler').slice(0, 160), envEm: d.em, em: agora(), v: VER }; mudou = true; }
      finally { rodando.delete(chave); } }
    /* só grava o que a OLY conseguiu ler; a falha aparece na tela e tenta de novo na próxima vez */
    const salvar = Object.fromEntries(Object.entries(out).filter(([, x]) => x && !x.falhou));
    if (mudou && Object.keys(salvar).length) { try { await sub(S.eid, 'priv').doc(a.id).set({ docsIA: salvar, atualizadoEm: agora() }, { merge: true }); const p = S.d.priv.find(x => x.id === a.id); if (p) p.docsIA = salvar; else S.d.priv.push({ id: a.id, docsIA: salvar }); } catch (e) { console.warn('[docsIA]', e); } }
    return out;
  }

  /* ---------- Admissão digital da ficha ---------- */
  async function ajustar(m, a) {
    const sec = m.querySelector('#adm-dig'); if (!sec || sec.dataset.adx) return; sec.dataset.adx = '1';
    let dl = []; try { dl = docs(await sub(S.eid, 'docsAdm').where('appId', '==', a.id).get()); } catch (e) { return; }
    const porK = Object.fromEntries(dl.map(d => [+d.item, d])), l = lista(a);
    const conf = k => (a.docsConf || {})[k] && (!porK[k] || porK[k].em <= a.docsConf[k].em), recusado = k => (a.docsRecusa || {})[k] && (!porK[k] || porK[k].em <= a.docsRecusa[k].em);
    const box = document.createElement('div'); box.className = 'adx-box'; const ul = sec.querySelector('.ad-l'); if (!ul) return; ul.before(box);
    const r = a.propostaResp || {}, cpfF = String(r.cpf || '').replace(/\D/g, '');
    const pintar = res => {
      const itens = sec.querySelectorAll('.ad-li'), okK = [], olhar = [];
      itens.forEach((li, k) => { li.querySelectorAll('.adx-ia').forEach(x => x.remove()); li.hidden = false; const d = porK[k], x = res[k]; if (!d || !x || !mostravel(x, d)) return;
        const t = li.querySelector('.t'); if (!t) return;
        if (x.falhou) t.insertAdjacentHTML('beforeend', `<div class="adx-ia adx-warn">${I.alerta} A OLY não conseguiu conferir: ${esc(x.falhou)}</div>`);
        else if (x.ok) { t.insertAdjacentHTML('beforeend', `<div class="adx-ia adx-ok">${I.ok} Sem problema na conferência da OLY</div>`); if (!conf(k) && !recusado(k)) { okK.push(k); li.hidden = !box.dataset.todos; } }
        else { t.insertAdjacentHTML('beforeend', `<div class="adx-ia">${x.problemas.map(p => `<span class="adx-p bad">${I.alerta} ${esc(p)}</span>`).join('')}${x.avisos.map(p => `<span class="adx-p warn">${I.alerta} ${esc(p)}</span>`).join('')}</div>`); if (!conf(k)) olhar.push(k); } });
      const nOk = Object.keys(res).filter(k => porK[k] && atual(res[k], porK[k]) && res[k].ok).length;
      box.innerHTML = `<div class="adx-h">${I.ia}<b>Conferência da OLY</b><span class="hint">${nOk} sem problema${olhar.length ? ` · <b class="adx-n">${olhar.length} para olhar</b>` : ''}</span></div>
        ${cpfF && !L.cpfValido(cpfF) ? `<p class="adx-p bad" style="margin:6px 0 0">${I.alerta} O CPF informado no aceite da proposta não é válido. Peça para o candidato conferir.</p>` : ''}
        ${okK.length ? `<div class="adx-oks"><span>${okK.length} documento${okK.length > 1 ? 's' : ''} sem problema: ${okK.map(k => esc(l[k] || '')).join(', ')}</span><div class="row" style="gap:6px">${ehEditor() ? `<button type="button" class="btn sm" data-adx-conf>Marcar como conferido${okK.length > 1 ? 's' : ''}</button>` : ''}<button type="button" class="btn ghost sm" data-adx-ver>${box.dataset.todos ? 'Esconder' : 'Ver'}</button></div></div>` : ''}
        <p class="hint" style="margin:6px 0 0">A OLY confere legibilidade, CPF, nome e prazo da CNH. É uma ajuda: confira os documentos com problema antes de pedir de novo.</p>`;
      const bv = box.querySelector('[data-adx-ver]'); if (bv) bv.onclick = () => { box.dataset.todos = box.dataset.todos ? '' : '1'; pintar(res); };
      const bc = box.querySelector('[data-adx-conf]'); if (bc) bc.onclick = async () => { bc.disabled = true; const em = agora(), por = `${S.me.nome} (conferência da OLY)`, upd = {}; okK.forEach(k => { upd[`docsConf.${k}`] = { em, por }; });
        try { await sub(S.eid, 'apps').doc(a.id).update({ ...upd, historico: [...(a.historico || []), { t: `Documentos conferidos com a ajuda da OLY: ${okK.map(k => l[k]).join(', ')}`, em, por: S.me.nome }] }); log(`Conferiu ${okK.length} documento(s) de ${a.perfil.nome} com a ajuda da OLY`); toast('Documentos marcados como conferidos.'); setTimeout(() => abrirCand(a.id), 120); }
        catch (e) { bc.disabled = false; toast(msgErro(e), true); } };
    };
    const res0 = resultados(a), falta = dl.filter(d => !atual(res0[+d.item], d));
    pintar(res0);
    if (falta.length && ehEditor()) {
      const st = document.createElement('p'); st.className = 'hint adx-st'; st.setAttribute('role', 'status'); box.appendChild(st);
      const res = await conferir(a, falta, t => { st.innerHTML = `<span class="rsl-spin sm" aria-hidden="true"></span> A OLY está conferindo: ${esc(t || 'documento')}…`; });
      if (document.body.contains(sec)) pintar(res);
    }
  }
  const _pp = painelProposta; painelProposta = async function (m, a) { const r = await _pp.apply(this, arguments); try { await ajustar(m, a); } catch (e) { console.warn(e); } return r; };

  /* ---------- Painel: quantos documentos para olhar em cada admissão ---------- */
  const tentados = new Set();
  if (typeof vPainel === 'function') { const _vp = vPainel; vPainel = function (el) { const r = _vp.apply(this, arguments);
    try { const pn = el.querySelector('#ad-pn'); if (!pn || !ehEditor()) return r;
      pn.querySelectorAll('[data-adp]').forEach(b => { const a = S.d.apps.find(x => x.id === b.dataset.adp); if (!a) return; const res = resultados(a), n = Object.entries(res).filter(([k, x]) => x && !x.ok && !x.falhou && !((a.docsConf || {})[k] && a.docsConf[k].em >= x.envEm)).length;
        const t = b.closest('li') && b.closest('li').querySelector('.t > div:last-child'); if (t && n && !t.querySelector('.adx-n')) t.insertAdjacentHTML('beforeend', ` · <b class="adx-n">${n} para olhar pela OLY</b>`); });
      /* confere em segundo plano até 2 admissões com documentos novos (uma vez por sessão) */
      const pend = S.d.apps.filter(a => a.propostaResp && a.propostaResp.status === 'aceita' && !a.anonimizado && (a.docsRecebidos || []).length && !tentados.has(a.id) && (a.docsRecebidos || []).some(k => !resultados(a)[k])).slice(0, 2);
      pend.forEach(a => { tentados.add(a.id); sub(S.eid, 'docsAdm').where('appId', '==', a.id).get().then(q => conferir(a, docs(q).filter(d => !atual(resultados(a)[+d.item], d)))).catch(() => {}); });
    } catch (e) { console.warn(e); } return r; }; }

  const st = document.createElement('style');
  st.textContent = `.adx-box{border:1px solid var(--line,#E2E8F0);border-radius:12px;padding:10px 12px;margin:4px 0 8px;background:var(--line2,#F8FAFC)}.adx-h{display:flex;gap:8px;align-items:center;flex-wrap:wrap}.adx-h b{margin-right:4px}.adx-n{color:var(--bad,#B91C1C)}
  .adx-oks{display:flex;gap:10px;align-items:center;flex-wrap:wrap;justify-content:space-between;margin-top:8px;padding:8px 10px;border-radius:10px;background:var(--ok-s,#ECFDF3);color:var(--ok,#15803D);font-size:13px}
  .adx-ia{display:flex;flex-direction:column;gap:3px;margin-top:4px;font-size:12.5px}.adx-ok{color:var(--ok,#15803D);display:block}.adx-warn{color:#B45309;display:block}.adx-p{display:inline-flex;gap:6px;align-items:flex-start}.adx-p.bad{color:var(--bad,#B91C1C)}.adx-p.warn{color:#B45309}
  .ad-li[hidden]{display:none!important}.adx-st{display:flex;gap:8px;align-items:center;margin:6px 0 0}.rsl-spin.sm{width:14px;height:14px;border-width:2px;display:inline-block}`;
  document.head.appendChild(st);
  window.RS27D = { avaliar, conferir };
})();
