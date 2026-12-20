/* =====================================================================
   Admissão digital: lado do candidato (20/12/2026)
   Depois de aceitar a proposta, o candidato faz a admissão pelo celular
   em 3 passos: 1) seus dados, 2) documentos por foto (câmera ou arquivo),
   3) conferir e enviar. Vê o que o RH conferiu e o que pediu de novo.
   Grava só nos mesmos lugares de antes (preAdmissao, docsRecebidos,
   mensagens e docsAdm), para não depender de regra nova no Firebase.
   Também põe as janelas acima da barra de baixo do celular (antes ela cobria os botões).
   Para voltar: tirar a linha deste arquivo no rs_candidato.html.
   ===================================================================== */
(function () {
  if (typeof blocoProposta !== 'function' || typeof FICHA_CAMPOS === 'undefined') return;
  const IC = (d, t = 18) => `<svg viewBox="0 0 24 24" width="${t}" height="${t}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const I = { ok: IC('<path d="M5 12l4 4 10-10"/>'), cam: IC('<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>'), arq: IC('<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/>'), alerta: IC('<path d="M12 4l9 16H3z"/><path d="M12 10v4M12 17h.01"/>'), rel: IC('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'), seta: IC('<path d="M9 6l6 6-6 6"/>'), luz: IC('<path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 0 0-3.5 10.9V16h7v-2.1A6 6 0 0 0 12 3z"/>') };
  const DOCS_PADRAO = ['Documento com foto (RG ou CNH)', 'Carteira de Trabalho Digital (tela do app)', 'Comprovante de residência', 'Certidão de nascimento ou casamento', 'Certidão dos filhos menores de 14 anos'];
  const OBRIG_FICHA = ['rg', 'nascimento', 'mae', 'endereco', 'cidade'];
  const lista = a => ((a.proposta && a.proposta.docs) || DOCS_PADRAO).slice(0, 20);
  const opcional = t => /filhos|reservista|se tiver|opcional/i.test(t);
  function sit(a, k) {
    const f = a.preAdmissao || {}, env = (f.docs || {})[k], tem = (a.docsRecebidos || []).includes(k) || !!env, conf = (a.docsConf || {})[k], rec = (a.docsRecusa || {})[k];
    if (!tem) return (f.naoSeAplica || {})[k] ? 'na' : 'falta';
    if (rec && (!env || env <= rec.em)) return 'refazer';
    if (conf && (!env || env <= conf.em)) return 'ok';
    return 'enviado';
  }
  function estado(a) {
    const l = lista(a), f = a.preAdmissao || {}, s = l.map((t, k) => sit(a, k));
    const fichaOk = OBRIG_FICHA.every(k => f[k]), faltam = s.filter((x, k) => x === 'falta' && !opcional(l[k])).length, refazer = s.filter(x => x === 'refazer').length;
    const feitos = (fichaOk ? 1 : 0) + s.filter(x => x !== 'falta' && x !== 'refazer').length, total = 1 + l.length;
    return { l, f, s, fichaOk, faltam, refazer, pct: Math.round(feitos / total * 100), pronto: fichaOk && !faltam && !refazer, enviado: !!f.concluidaEm };
  }
  const ROT = { falta: 'Falta enviar', na: 'Não se aplica', enviado: 'Enviado, o RH vai conferir', ok: 'Conferido pelo RH', refazer: 'Mande de novo' };

  /* cartão no lugar da lista antiga de documentos */
  const _bp = blocoProposta; blocoProposta = function (a) {
    const h = _bp.apply(this, arguments); if (!h || !a.propostaResp || a.propostaResp.status !== 'aceita') return h;
    const i = h.indexOf('<p style="margin:0 0 8px"><b>Aceita em'); if (i < 0) return h;
    const E = estado(a);
    const card = `<p style="margin:0 0 10px"><b>Proposta aceita em ${fd(a.propostaResp.em)}.</b></p><div class="adc-card"><div class="row" style="gap:10px;align-items:center"><span class="adc-ic">${E.enviado && !E.refazer ? I.ok : I.arq}</span><div style="flex:1"><b>Admissão digital</b><div class="hint">${E.enviado && !E.refazer ? `Enviada ao RH em ${fd(String(E.f.concluidaEm).slice(0, 10))}. O RH confere e avisa se precisar de algo.` : E.refazer ? `O RH pediu ${E.refazer} documento${E.refazer > 1 ? 's' : ''} de novo.` : 'Seus dados e documentos pelo celular, sem ir à loja. Leva uns 10 minutos.'}</div></div><b class="adc-pct">${E.pct}%</b></div>
      <div class="adc-bar"><i style="width:${E.pct}%"></i></div>
      <ol class="adc-pas"><li class="${E.fichaOk ? 'ok' : ''}">${E.fichaOk ? I.ok : '1'} <span>Seus dados</span></li><li class="${!E.faltam && !E.refazer ? 'ok' : E.refazer ? 'bad' : ''}">${!E.faltam && !E.refazer ? I.ok : '2'} <span>Documentos ${E.s.filter(x => x !== 'falta').length}/${E.l.length}</span></li><li class="${E.enviado && !E.refazer ? 'ok' : ''}">${E.enviado && !E.refazer ? I.ok : '3'} <span>Enviar</span></li></ol>
      <button class="btn ${E.enviado && !E.refazer ? 'sec' : 'ok'}" data-adc="${a.id}" style="width:100%;justify-content:center">${E.enviado && !E.refazer ? 'Ver a minha admissão' : E.pct ? 'Continuar a admissão' : 'Começar a admissão'}</button></div>`;
    return h.slice(0, i) + card + '</div>';
  };

  /* passo a passo */
  function abrir(aid, passo) {
    const a = P.apps.find(x => x.id === aid); if (!a) return; const E = estado(a);
    if (passo == null) passo = !E.fichaOk ? 1 : (E.faltam || E.refazer || !E.enviado) && !E.pronto ? 2 : 3;
    const topo = `<ol class="adc-step">${['Seus dados', 'Documentos', 'Enviar'].map((t, i) => `<li class="${i + 1 === passo ? 'at' : i + 1 < passo ? 'ok' : ''}"><button type="button" data-adp="${i + 1}"><b>${(i === 0 && E.fichaOk) || (i === 1 && !E.faltam && !E.refazer) || (i === 2 && E.enviado && !E.refazer) ? I.ok : i + 1}</b><span>${t}</span></button></li>`).join('')}</ol>`;
    let corpo = '', pe = '';
    if (passo === 1) {
      const f = E.f, campo = ([k, t, tp, mx]) => `<div class="fld"><label for="adc-${k}">${t}${OBRIG_FICHA.includes(k) ? ' <span class="adc-o">obrigatório</span>' : ''}</label>${Array.isArray(tp) ? `<select class="inp" id="adc-${k}"><option value="">Escolha</option>${tp.map(o => `<option${f[k] === o ? ' selected' : ''}>${esc(o)}</option>`).join('')}</select>` : `<input class="inp" id="adc-${k}" type="${tp === 'date' ? 'date' : 'text'}" ${tp === 'tel' ? 'inputmode="tel"' : k === 'cep' ? 'inputmode="numeric"' : ''} maxlength="${mx}" value="${esc(f[k] || '')}">`}</div>`;
      corpo = `<p class="hint" style="margin-top:0">Os dados vão direto para o RH da empresa e servem só para o seu registro.</p><div class="adc-grid">${FICHA_CAMPOS.map(campo).join('')}</div>`;
      pe = '<button class="btn sec" data-close>Depois</button><button class="btn ok" id="adc-s1">Salvar e ir para os documentos</button>';
    } else if (passo === 2) {
      corpo = `<div class="adc-dica">${I.luz}<span>Fotografe o documento de frente, em lugar claro, sem cortar as bordas. Se tiver verso, mande as duas partes na mesma foto ou em PDF.</span></div>
        <ul class="adc-docs">${E.l.map((t, k) => { const s = E.s[k], rc = (a.docsRecusa || {})[k];
          return `<li class="s-${s}"><div class="adc-dt"><span class="adc-si">${s === 'ok' || s === 'enviado' || s === 'na' ? I.ok : s === 'refazer' ? I.alerta : I.rel}</span><div style="flex:1;min-width:0"><b>${esc(t)}</b>${opcional(t) ? ' <span class="hint">(se tiver)</span>' : ''}<div class="adc-st">${ROT[s]}${s === 'refazer' && rc ? `: ${esc(rc.motivo)}` : ''}</div></div></div>
          ${s === 'ok' ? '' : `<div class="row adc-bt"><label class="btn ${s === 'falta' || s === 'refazer' ? 'ok' : 'sec'} sm">${I.cam} ${s === 'falta' ? 'Tirar foto' : 'Tirar de novo'}<input type="file" accept="image/*" capture="environment" data-adcf="${a.id}|${k}" hidden></label><label class="btn ghost sm">${I.arq} Escolher arquivo<input type="file" accept="image/*,application/pdf" data-adcf="${a.id}|${k}" hidden></label>${opcional(t) && s === 'falta' ? `<button class="btn ghost sm" data-adna="${k}">Não se aplica</button>` : ''}</div>`}</li>`; }).join('')}</ul>`;
      pe = `<button class="btn sec" data-adp="1">Voltar</button><button class="btn ok" data-adp="3">${E.pronto ? 'Conferir e enviar' : 'Ver o que falta'}</button>`;
    } else {
      const f = E.f, linha = (r, v) => v ? `<div><span class="hint">${r}</span><span>${esc(v)}</span></div>` : '';
      const pend = [...(!E.fichaOk ? ['Preencher os dados obrigatórios (RG, nascimento, nome da mãe, endereço e cidade)'] : []), ...E.l.filter((t, k) => E.s[k] === 'falta' && !opcional(t)).map(t => 'Enviar: ' + t), ...E.l.filter((t, k) => E.s[k] === 'refazer').map(t => 'Mandar de novo: ' + t)];
      corpo = `${pend.length ? `<div class="adc-falta"><b>Falta pouco</b><ul>${pend.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>` : E.enviado ? `<div class="adc-pronto">${I.ok}<span>Admissão enviada ao RH em ${fdt(E.f.concluidaEm)}. Se o RH precisar de algo, aparece aqui e em Mensagens.</span></div>` : `<div class="adc-pronto">${I.ok}<span>Tudo pronto. Confira e envie.</span></div>`}
        <h4 class="adc-h">Seus dados</h4><div class="adc-res">${linha('Nome', a.propostaResp.nome)}${linha('CPF', a.propostaResp.cpf)}${linha('PIX ou conta', a.propostaResp.pix)}${FICHA_CAMPOS.map(([k, t]) => linha(t, f[k])).join('')}</div>
        <h4 class="adc-h">Documentos</h4><ul class="adc-mini">${E.l.map((t, k) => `<li class="s-${E.s[k]}">${E.s[k] === 'falta' ? I.rel : E.s[k] === 'refazer' ? I.alerta : I.ok}<span>${esc(t)} <span class="hint">· ${ROT[E.s[k]]}</span></span></li>`).join('')}</ul>
        ${!E.enviado || E.refazer ? `<label class="row hint" style="gap:8px;align-items:flex-start;margin-top:12px;flex-wrap:nowrap"><input type="checkbox" id="adc-lg" style="margin-top:4px"> <span>Confirmo que os dados e documentos são meus e autorizo o uso deles para a minha admissão (LGPD, art. 7º, II e V).</span></label>` : ''}`;
      pe = `<button class="btn sec" data-adp="2">Voltar</button>${!E.enviado || E.refazer ? `<button class="btn ok" id="adc-env" ${E.pronto ? '' : 'disabled'}>Enviar para a admissão</button>` : '<button class="btn" data-close>Fechar</button>'}`;
    }
    const m = modal('Admissão digital', topo + corpo, { size: 'lg', foot: pe, onMount: m => ligar(m, a, passo) });
    m.classList.add('adc-modal');
  }
  function ligar(m, a, passo) {
    $$('[data-adp]', m).forEach(b => b.onclick = () => { if (passo === 1 && +b.dataset.adp !== 1 && !salvarFicha(m, a, true)) return; abrir(a.id, +b.dataset.adp); });
    if (passo === 1) {
      const cep = $('#adc-cep', m); if (cep) cep.onblur = async () => { const c = cep.value.replace(/\D/g, ''); if (c.length !== 8 || $('#adc-endereco', m).value) return; try { const r = await (await fetch(`https://viacep.com.br/ws/${c}/json/`)).json(); if (!r.erro) { $('#adc-endereco', m).value = [r.logradouro, r.bairro].filter(Boolean).join(', ') + ', nº '; $('#adc-cidade', m).value = `${r.localidade}/${r.uf}`; $('#adc-endereco', m).focus(); } } catch (e) { self.__eng && __eng(e); } };
      $('#adc-s1', m).onclick = async ev => { const ok = await salvarFicha(m, a, false, ev.currentTarget); if (ok) abrir(a.id, 2); };
    }
    if (passo === 2) {
      $$('[data-adcf]', m).forEach(i => i.onchange = () => enviarDoc(i, m));
      $$('[data-adna]', m).forEach(b => b.onclick = async () => { const k = +b.dataset.adna; b.disabled = true; try { await sub(EID, 'apps').doc(a.id).update({ [`preAdmissao.naoSeAplica.${k}`]: true }); local(a.id, x => { x.preAdmissao = { ...(x.preAdmissao || {}), naoSeAplica: { ...((x.preAdmissao || {}).naoSeAplica || {}), [k]: true } }; }); abrir(a.id, 2); } catch (e) { b.disabled = false; toast(msgErro(e), true); } });
    }
    if (passo === 3) { const b = $('#adc-env', m); if (b) b.onclick = async () => { if (!$('#adc-lg', m).checked) return toast('Marque a confirmação para enviar.', true); b.disabled = true;
      try { const em = agora(); await sub(EID, 'apps').doc(a.id).update({ 'preAdmissao.concluidaEm': em, mensagens: [...(a.mensagens || []), { de: 'cand', t: 'Terminei a admissão digital: dados e documentos enviados.', em }] });
        local(a.id, x => { x.preAdmissao = { ...(x.preAdmissao || {}), concluidaEm: em }; }); toast('Admissão enviada ao RH. Obrigado!'); abrir(a.id, 3); } catch (e) { b.disabled = false; toast(msgErro(e), true); } }; }
  }
  function local(aid, f) { const x = P.apps.find(y => y.id === aid); if (x) f(x); }
  async function salvarFicha(m, a, silencioso, btn) {
    const d = {}; FICHA_CAMPOS.forEach(([k, , , mx]) => { const el = $(`#adc-${k}`, m); const v = el ? el.value.trim().slice(0, mx) : ''; if (v) d[k] = v; });
    const falta = OBRIG_FICHA.filter(k => !d[k]); const antes = a.preAdmissao || {}, igual = FICHA_CAMPOS.every(([k]) => (antes[k] || '') === (d[k] || ''));
    if (silencioso && igual) return true;
    if (falta.length && !silencioso) { falta.forEach(k => { const el = $(`#adc-${k}`, m); if (el) el.classList.add('err'); }); toast('Preencha RG, nascimento, nome da mãe, endereço e cidade.', true); return false; }
    if (btn) btn.disabled = true;
    try { const upd = { mensagens: [...(a.mensagens || []), ...(antes.em ? [] : [{ de: 'cand', t: 'Preenchi a ficha de admissão.', em: agora() }])] };
      FICHA_CAMPOS.forEach(([k]) => { upd['preAdmissao.' + k] = d[k] || ''; }); upd['preAdmissao.em'] = agora();
      await sub(EID, 'apps').doc(a.id).update(upd); local(a.id, x => { x.preAdmissao = { ...(x.preAdmissao || {}), ...d, em: upd['preAdmissao.em'] }; }); if (!silencioso) toast('Dados salvos.'); return true;
    } catch (e) { if (btn) btn.disabled = false; toast(msgErro(e), true); return false; }
  }
  async function enviarDoc(i, m) {
    if (!i.files || !i.files[0]) return; const [aid, kk] = i.dataset.adcf.split('|'), k = +kk, a = P.apps.find(x => x.id === aid); if (!a) return;
    const li = i.closest('li'); if (li) li.classList.add('enviando'); const st = li && li.querySelector('.adc-st'); if (st) st.textContent = 'Enviando…';
    try { const f = await lerArquivo(i.files[0]), em = agora();
      await sub(EID, 'docsAdm').doc(`${aid}_${k}`).set({ appId: aid, candUid: P.user.uid, item: k, nome: f.nome, tipo: f.tipo, data: f.data, em });
      const rec = [...new Set([...(a.docsRecebidos || []), k])];
      await sub(EID, 'apps').doc(aid).update({ docsRecebidos: rec, [`preAdmissao.docs.${k}`]: em });
      local(aid, x => { x.docsRecebidos = rec; x.preAdmissao = { ...(x.preAdmissao || {}), docs: { ...((x.preAdmissao || {}).docs || {}), [k]: em } }; });
      toast('Documento enviado.'); abrir(aid, 2);
    } catch (e) { if (li) li.classList.remove('enviando'); if (st) st.textContent = 'Não foi: ' + (e.message || msgErro(e)); toast(e.message || msgErro(e), true); }
  }
  document.addEventListener('click', e => { const t = e.target.closest && e.target.closest('[data-adc]'); if (!t) return; abrir(t.dataset.adc); });
  /* link direto do e-mail ou WhatsApp: ?admissao=1 abre a admissão de quem tem proposta aceita */
  try { if (/[?&]admissao=1/.test(location.search)) { const t = setInterval(() => { if (!P.user || !(P.apps || []).length) return; clearInterval(t); const a = P.apps.find(x => x.propostaResp && x.propostaResp.status === 'aceita'); if (a) abrir(a.id); }, 600); setTimeout(() => clearInterval(t), 30000); } } catch (e) { self.__eng && __eng(e); }

  const st = document.createElement('style');
  st.textContent = `.adc-card{border:1px solid var(--line,#E2E8F0);background:#fff;border-radius:14px;padding:14px;margin-top:4px}.adc-ic{display:inline-grid;place-items:center;width:40px;height:40px;border-radius:12px;background:#E0F2FE;color:#0369A1;flex:none}.adc-pct{font-size:20px}
  .adc-bar{height:8px;background:#EEF2F7;border-radius:8px;margin:12px 0;overflow:hidden}.adc-bar i{display:block;height:100%;background:linear-gradient(90deg,#2563EB,#16A34A);border-radius:8px}
  .adc-pas{list-style:none;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;margin:0 0 12px;padding:0}.adc-pas li{min-width:0;display:flex;flex-direction:column;align-items:center;text-align:center;gap:2px;font-size:12px;color:var(--mut,#64748B);background:#F8FAFC;border-radius:10px;padding:7px 8px}.adc-pas li.ok{color:#15803D;background:#F0FDF4}.adc-pas li.bad{color:#B91C1C;background:#FEF2F2}
  .adc-step{list-style:none;display:flex;gap:6px;margin:0 0 14px;padding:0}.adc-step li{flex:1}.adc-step button{width:100%;display:flex;align-items:center;gap:8px;border:0;background:#F1F5F9;border-radius:12px;padding:8px 10px;font:inherit;cursor:pointer;color:var(--mut,#64748B)}
  .adc-step b{display:inline-grid;place-items:center;width:24px;height:24px;border-radius:50%;background:#fff;font-size:12px;flex:none}.adc-step .at button{background:var(--pri,#2563EB);color:#fff}.adc-step .at b{color:var(--pri,#2563EB)}.adc-step .ok b{background:#DCFCE7;color:#15803D}
  .adc-grid{display:grid;grid-template-columns:1fr 1fr;gap:0 14px}.adc-o{font-size:11px;color:#B45309;font-weight:600}.adc-dica svg,.adc-ic svg,.adc-si svg{flex:none}.adc-dica{display:flex;gap:10px;align-items:flex-start;background:#FFFBEB;border:1px solid #FDE68A;border-radius:12px;padding:10px 12px;margin-bottom:10px;font-size:13.5px;color:#92400E}
  .adc-docs{list-style:none;margin:0;padding:0}.adc-docs li{border:1px solid var(--line,#E2E8F0);border-radius:12px;padding:10px 12px;margin-bottom:8px}.adc-docs li.s-refazer{border-color:#FCA5A5;background:#FEF2F2}.adc-docs li.s-ok,.adc-docs li.s-enviado,.adc-docs li.s-na{background:#F8FAFC}.adc-docs li.enviando{opacity:.6}
  .adc-dt{display:flex;gap:10px;align-items:flex-start}.adc-si{display:inline-grid;place-items:center;width:30px;height:30px;border-radius:50%;flex:none;background:#F1F5F9;color:#64748B}.s-ok .adc-si,.s-enviado .adc-si,.s-na .adc-si{background:#DCFCE7;color:#15803D}.s-refazer .adc-si{background:#FEE2E2;color:#B91C1C}
  .adc-st{font-size:12.5px;color:var(--mut,#64748B)}.s-refazer .adc-st{color:#B91C1C;font-weight:600}.adc-bt{gap:6px;margin-top:8px;padding-left:40px;flex-wrap:wrap}.adc-bt label{cursor:pointer;display:inline-flex;align-items:center;gap:6px}
  .adc-falta{background:#FFFBEB;border:1px solid #FDE68A;border-radius:12px;padding:10px 14px}.adc-falta ul{margin:6px 0 0;padding-left:18px}.adc-pronto{display:flex;gap:10px;align-items:center;background:#F0FDF4;border:1px solid #BBF7D0;color:#166534;border-radius:12px;padding:10px 14px}
  .adc-h{margin:14px 0 6px}.adc-res{display:grid;grid-template-columns:1fr 1fr;gap:6px 14px}.adc-res div{display:flex;flex-direction:column;font-size:13.5px}.adc-mini{list-style:none;margin:0;padding:0}.adc-mini li{display:grid;grid-template-columns:20px 1fr;align-items:start;gap:6px;padding:4px 0;font-size:13.5px}.adc-mini .s-refazer{color:#B91C1C}.adc-mini .s-falta{color:#64748B}
  #modal-root .ov{z-index:60}#toasts,#toasts .toast{pointer-events:none}
  @media(max-width:640px){.adc-grid,.adc-res{grid-template-columns:1fr}.adc-step span{font-size:12px}.adc-bt{padding-left:0}.adc-modal{max-width:100vw}}`;
  document.head.appendChild(st);
})();
