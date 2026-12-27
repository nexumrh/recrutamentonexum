/* =====================================================================
   NEXUM Recrutamento · Portal do candidato: pedir ajuste na proposta e
   Meu primeiro dia (27/12/2026)
   - Contraproposta: na carta-proposta, além de Aceitar e Recusar, o botão
     "Pedir ajuste" manda ao RH o salário ou o horário que a pessoa precisa.
     Até 2 pedidos por proposta. Ela vê a resposta do RH (aceito, recusado ou
     nova oferta) e pode desistir do pedido enquanto espera.
     Grava só propostaResp e mensagens (campos que o candidato já podia gravar).
   - Meu primeiro dia: quando o RH manda o kit, aparece no topo da candidatura
     com a data, o horário, a loja, o endereço, quem procurar, o que levar e o
     uniforme, um botão de mapa e outro para pôr na agenda do celular.
   A faixa salarial do cargo nunca aparece aqui.
   Para voltar: tirar a linha <script src="rs-proposta-cand-27dez.js"> do rs_candidato.html.
   ===================================================================== */
(function () {
  'use strict';
  if (typeof P === 'undefined' || typeof blocoProposta !== 'function') return;
  const E = v => esc(v == null ? '' : v);
  const svg = (d, s = 18) => `<svg viewBox="0 0 24 24" width="${s}" height="${s}" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const IC = {
    cal: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18"/>',
    rel: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    pin: '<path d="M12 21s-7-6.1-7-11a7 7 0 0 1 14 0c0 4.9-7 11-7 11Z"/><circle cx="12" cy="10" r="2.5"/>',
    pessoa: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
    mala: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>',
    camisa: '<path d="M8 3 3 6l2 4 2-1v12h10V9l2 1 2-4-5-3a4 4 0 0 1-8 0Z"/>',
    troca: '<path d="M7 7h11l-3-3M17 17H6l3 3"/>',
    mapa: '<path d="m9 4-6 2v14l6-2 6 2 6-2V4l-6 2-6-2ZM9 4v14M15 6v14"/>',
    ok: '<path d="m5 12 4 4 10-10"/>'
  };
  const ic = (k, s) => svg(IC[k] || '', s);
  const reais = v => (+v || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  const dec = t => { const x = String(t == null ? '' : t).trim().replace(/\s|R\$/g, ''); if (!x) return 0; return +(x.includes(',') ? x.replace(/\./g, '').replace(',', '.') : x) || 0; };
  const diaTxt = d => { if (!d) return ''; const es = window.RSI18N && window.RSI18N.lang === 'es'; const t = new Date(d + 'T12:00').toLocaleDateString(es ? 'es' : 'pt-BR', { weekday: 'long', day: 'numeric', month: 'long' }); return t.charAt(0).toUpperCase() + t.slice(1); };
  const MAX_PEDIDOS = 2;
  const pedidos = a => (a.negociacao || []).length;
  const podePedir = a => { const pr = a.proposta || {}; return pedidos(a) < MAX_PEDIDOS && (!pr.validade || pr.validade >= iso()); };

  /* ---------- Meu primeiro dia ---------- */
  const mapaUrl = k => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent([k.endereco, k.cidade].filter(Boolean).join(', '))}`;
  function inicioKit(k) { const [h, m] = String(k.hora || '08:00').split(':').map(Number); const d = new Date(k.data + 'T12:00'); d.setHours(h || 8, m || 0, 0, 0); return d; }
  function detalhesKit(k) { return [`Endereço: ${[k.endereco, k.cidade].filter(Boolean).join(', ')}`, k.gerente ? `Procure: ${k.gerente}` : '', `O que levar: ${(k.levar || []).join('; ')}`, k.uniforme ? `Uniforme: ${k.uniforme}` : '', k.obs || ''].filter(Boolean).join('\n'); }
  const tituloKit = (a, k) => `Primeiro dia${k.loja ? ` na ${k.loja}` : ''}${k.cargo ? ` (${k.cargo})` : ''}`;
  function googleAgenda(a, k) {
    const ini = inicioKit(k), fim = new Date(ini.getTime() + 60 * 60000), u = d => d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
    return `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(tituloKit(a, k))}&dates=${u(ini)}/${u(fim)}&details=${encodeURIComponent(detalhesKit(k))}&location=${encodeURIComponent([k.endereco, k.cidade].filter(Boolean).join(', '))}`;
  }
  function baixarAgenda(a, k) {
    const ini = inicioKit(k), fim = new Date(ini.getTime() + 60 * 60000), u = d => d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, ''), e = s => String(s || '').replace(/[,;\\]/g, m => '\\' + m).replace(/\n/g, '\\n');
    const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//NEXUM//Recrutamento//PT', 'BEGIN:VEVENT', `UID:${uid(12)}@nexum`, `DTSTAMP:${u(new Date())}`, `DTSTART:${u(ini)}`, `DTEND:${u(fim)}`, `SUMMARY:${e(tituloKit(a, k))}`, `LOCATION:${e([k.endereco, k.cidade].filter(Boolean).join(', '))}`, `DESCRIPTION:${e(detalhesKit(k))}`,
      'BEGIN:VALARM', 'TRIGGER:-PT12H', 'ACTION:DISPLAY', `DESCRIPTION:${e(tituloKit(a, k))} amanhã`, 'END:VALARM', 'BEGIN:VALARM', 'TRIGGER:-PT1H', 'ACTION:DISPLAY', `DESCRIPTION:${e(tituloKit(a, k))}`, 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
    const url = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' })), l = document.createElement('a'); l.href = url; l.download = 'primeiro-dia.ics'; document.body.appendChild(l); l.click(); l.remove(); setTimeout(() => URL.revokeObjectURL(url), 1500);
  }
  function cardPrimeiroDia(a) {
    const k = a.kit; if (!k || !k.data) return ''; const passou = k.data < iso();
    return `<section class="pd27${passou ? ' pd27-ant' : ''}" aria-label="Meu primeiro dia"><div class="pd27-hd"><span class="pd27-i">${ic('mala', 20)}</span><div><b>Meu primeiro dia</b><span>${passou ? 'Já passou. Guarde as informações, se precisar.' : 'Tudo o que você precisa para chegar bem.'}</span></div></div>
      <div class="pd27-dt"><div>${ic('cal')}<span><small>Data</small><b data-i18n-no>${E(diaTxt(k.data))}</b></span></div><div>${ic('rel')}<span><small>Chegue às</small><b>${E(k.hora)}</b></span></div></div>
      <ul class="pd27-l"><li>${ic('pin')}<span><small>${E(k.loja || 'Local')}</small><b>${E(k.endereco)}${k.cidade ? `, ${E(k.cidade)}` : ''}</b></span></li>${k.gerente ? `<li>${ic('pessoa')}<span><small>Procure por</small><b>${E(k.gerente)}</b></span></li>` : ''}
        <li>${ic('mala')}<span><small>O que levar</small>${(k.levar || []).length ? `<ul>${k.levar.map(x => `<li>${E(x)}</li>`).join('')}</ul>` : '<b>Nada especial</b>'}</span></li>${k.uniforme ? `<li>${ic('camisa')}<span><small>Uniforme</small><b style="font-weight:500">${E(k.uniforme)}</b></span></li>` : ''}</ul>
      ${k.obs ? `<p class="pd27-o">${E(k.obs)}</p>` : ''}
      <div class="pd27-b"><a class="btn" href="${E(mapaUrl(k))}" target="_blank" rel="noopener">${ic('mapa')} Abrir no mapa</a>${passou ? '' : `<button type="button" class="btn sec" data-pd27="${E(a.id)}">${ic('cal')} Pôr na agenda do celular</button><a class="btn ghost" href="${E(googleAgenda(a, k))}" target="_blank" rel="noopener">Google Agenda</a>`}</div></section>`;
  }

  /* ---------- pedido de ajuste ---------- */
  function avisoNeg(a) {
    const l = a.negociacao || [], n = l[l.length - 1]; if (!n || a.propostaResp) return '';
    const t = n.resposta === 'aceito' ? ['ok', 'A empresa aceitou o seu pedido', 'A proposta abaixo já está com o ajuste. Confira e confirme o aceite.']
      : n.resposta === 'nova' ? ['', 'A empresa fez uma nova oferta', 'Confira os valores da proposta abaixo e responda.']
      : ['', 'A empresa não conseguiu atender ao seu pedido', 'A proposta continua valendo do jeito que foi enviada.'];
    return `<div class="pd27-n ${t[0]}">${ic(t[0] === 'ok' ? 'ok' : 'troca')}<div><b>${t[1]}</b><span>${t[2]}</span>${n.msg ? `<span class="pd27-q">"${E(n.msg)}"</span>` : ''}</div></div>`;
  }
  function aguardando(a) {
    const r = a.propostaResp || {};
    return `<div class="pd27-n warn">${ic('troca')}<div><b>Você pediu um ajuste em ${fd(String(r.em || '').slice(0, 10))}</b><span>${[r.salario ? `Salário de ${reais(r.salario)}` : '', r.horario ? `horário: ${E(r.horario)}` : ''].filter(Boolean).join(' · ')}</span><span>A empresa vai responder aqui no portal. Enquanto isso, a proposta fica guardada.</span><button type="button" class="btn ghost sm" data-cpx27="${E(a.id)}" style="margin-top:8px">Desistir do pedido</button></div></div>`;
  }
  { const _bp = blocoProposta; blocoProposta = function (a) {
      let h = '';
      try {
        const pr = a && a.proposta, r = a && a.propostaResp;
        if (pr && r && r.status === 'contraproposta') {
          h = _bp.call(this, { ...a, propostaResp: null });
          h = h.replace(/<div class="row"><button class="btn ok" data-pa="[^"]*">[\s\S]*?<\/button><button class="btn sec" data-pr="[^"]*">[\s\S]*?<\/button><\/div>/, aguardando(a));
        } else {
          h = _bp.apply(this, arguments);
          if (pr && !r) { h = h.replace(/(<button class="btn sec" data-pr="[^"]*">[\s\S]*?<\/button>)/, podePedir(a) ? `$1<button type="button" class="btn ghost" data-cp27="${E(a.id)}">${ic('troca', 16)} Pedir ajuste</button>` : '$1');
            const av = avisoNeg(a); if (av) h = h.replace(/(<b>Carta-proposta de trabalho<\/b>)/, `$1${av}`); }
        }
        if (a && a.kit) h = cardPrimeiroDia(a) + h;
      } catch (e) { console.warn(e); if (!h) h = _bp.apply(this, arguments); }
      return h; }; }

  function pedirAjuste(a) {
    const pr = a.proposta || {}, resta = MAX_PEDIDOS - pedidos(a);
    modal('Pedir ajuste na proposta', `<p class="hint" style="margin-top:0">Diga o que você precisa. A empresa pode aceitar, recusar ou fazer uma nova oferta, e a proposta fica guardada enquanto isso.${resta < MAX_PEDIDOS ? ` <span>Você ainda pode fazer ${resta} pedido${resta > 1 ? 's' : ''} nesta proposta.</span>` : ''}</p>
      <div class="fld"><label for="cp27-s">Salário que você gostaria (R$ por mês)</label><input class="inp" id="cp27-s" inputmode="decimal" placeholder="Proposta atual: ${E(reais(pr.salario))}"></div>
      <div class="fld"><label for="cp27-h">Horário que você precisa</label><input class="inp" id="cp27-h" maxlength="160" placeholder="Ex.: entrar às 9h por causa da faculdade"></div>
      <div class="fld"><label for="cp27-m">Explique o motivo (opcional)</label><textarea class="inp" id="cp27-m" maxlength="400" style="min-height:80px" placeholder="Ex.: hoje recebo R$ 2.300 no emprego atual"></textarea></div>
      <p class="hint">Preencha o salário, o horário ou os dois.</p>`,
      { foot: '<button class="btn sec" data-close>Cancelar</button><button class="btn" id="cp27-ok">Enviar pedido</button>', onMount: m => $('#cp27-ok', m).onclick = async ev => {
        const sal = dec($('#cp27-s', m).value), hor = $('#cp27-h', m).value.trim().slice(0, 160), msg = $('#cp27-m', m).value.trim().slice(0, 400);
        if (!sal && !hor) return toast('Informe o salário ou o horário que você precisa.', true);
        if (sal && (sal < 100 || sal > 200000)) return toast('Confira o valor do salário.', true);
        const t = `Pedi um ajuste na proposta: ${[sal ? `salário de ${reais(sal)}` : '', hor ? `horário: ${hor}` : ''].filter(Boolean).join('; ')}.${msg ? ` ${msg}` : ''}`;
        ev.currentTarget.disabled = true;
        try { await sub(EID, 'apps').doc(a.id).update({ propostaResp: { status: 'contraproposta', salario: sal || null, horario: hor, msg, em: agora() }, mensagens: [...(a.mensagens || []), { de: 'cand', t, em: agora() }] }); closeModal(); toast('Pedido enviado. A resposta da empresa aparece aqui no portal.'); }
        catch (er) { ev.currentTarget.disabled = false; toast(msgErro(er), true); } } });
  }
  async function desistir(a) {
    if (typeof nxConfirm === 'function' ? !(await nxConfirm('Desistir do pedido de ajuste? A proposta volta como foi enviada e você pode aceitar ou recusar.')) : !confirm('Desistir do pedido de ajuste?')) return;
    try { await sub(EID, 'apps').doc(a.id).update({ propostaResp: null, mensagens: [...(a.mensagens || []), { de: 'cand', t: 'Desisti do pedido de ajuste. Vou responder à proposta como foi enviada.', em: agora() }] }); toast('Pedido cancelado.'); } catch (er) { toast(msgErro(er), true); }
  }
  document.addEventListener('click', e => {
    const t = e.target.closest && e.target.closest('[data-cp27],[data-cpx27],[data-pd27]'); if (!t) return;
    const id = t.dataset.cp27 || t.dataset.cpx27 || t.dataset.pd27, a = (P.apps || []).find(x => x.id === id); if (!a) return;
    if (t.dataset.cp27) pedirAjuste(a); else if (t.dataset.cpx27) desistir(a); else if (a.kit) baixarAgenda(a, a.kit);
  });

  /* ---------- espanhol (Portal do candidato com o botão de idioma) ---------- */
  (window.RSI18N_FILA = window.RSI18N_FILA || []).push({
    'Meu primeiro dia': 'Mi primer día', 'Tudo o que você precisa para chegar bem.': 'Todo lo que necesitas para llegar bien.', 'Já passou. Guarde as informações, se precisar.': 'Ya pasó. Guarda la información, si la necesitas.',
    'Data': 'Fecha', 'Chegue às': 'Llega a las', 'Local': 'Lugar', 'Procure por': 'Pregunta por', 'O que levar': 'Qué llevar', 'Nada especial': 'Nada especial', 'Uniforme': 'Uniforme',
    'Abrir no mapa': 'Abrir en el mapa', 'Pôr na agenda do celular': 'Agregar a la agenda del celular', 'Google Agenda': 'Google Calendar', 'Pedir ajuste': 'Pedir un ajuste',
    'A empresa aceitou o seu pedido': 'La empresa aceptó tu pedido', 'A proposta abaixo já está com o ajuste. Confira e confirme o aceite.': 'La propuesta de abajo ya tiene el ajuste. Revísala y confirma que la aceptas.',
    'A empresa fez uma nova oferta': 'La empresa hizo una nueva oferta', 'Confira os valores da proposta abaixo e responda.': 'Revisa los valores de la propuesta de abajo y responde.',
    'A empresa não conseguiu atender ao seu pedido': 'La empresa no pudo atender tu pedido', 'A proposta continua valendo do jeito que foi enviada.': 'La propuesta sigue válida tal como fue enviada.',
    'Você pediu um ajuste em {}': 'Pediste un ajuste el {}', 'Salário de {} · horário: {}': 'Salario de {} · horario: {}', 'Salário de {}': 'Salario de {}', 'horário: {}': 'horario: {}',
    'A empresa vai responder aqui no portal. Enquanto isso, a proposta fica guardada.': 'La empresa responderá aquí en el portal. Mientras tanto, la propuesta queda guardada.', 'Desistir do pedido': 'Cancelar el pedido',
    'Pedir ajuste na proposta': 'Pedir un ajuste en la propuesta', 'Diga o que você precisa. A empresa pode aceitar, recusar ou fazer uma nova oferta, e a proposta fica guardada enquanto isso.': 'Di lo que necesitas. La empresa puede aceptar, rechazar o hacer una nueva oferta, y la propuesta queda guardada mientras tanto.',
    'Você ainda pode fazer {} pedido nesta proposta.': 'Todavía puedes hacer {} pedido en esta propuesta.', 'Você ainda pode fazer {} pedidos nesta proposta.': 'Todavía puedes hacer {} pedidos en esta propuesta.',
    'Salário que você gostaria (R$ por mês)': 'Salario que te gustaría (R$ por mes)', 'Proposta atual: {}': 'Propuesta actual: {}', 'Horário que você precisa': 'Horario que necesitas', 'Ex.: entrar às 9h por causa da faculdade': 'Ej.: entrar a las 9 por la facultad',
    'Explique o motivo (opcional)': 'Explica el motivo (opcional)', 'Ex.: hoje recebo R$ 2.300 no emprego atual': 'Ej.: hoy gano R$ 2.300 en mi trabajo actual', 'Preencha o salário, o horário ou os dois.': 'Completa el salario, el horario o los dos.', 'Enviar pedido': 'Enviar pedido',
    'Informe o salário ou o horário que você precisa.': 'Indica el salario o el horario que necesitas.', 'Confira o valor do salário.': 'Revisa el valor del salario.', 'Pedido enviado. A resposta da empresa aparece aqui no portal.': 'Pedido enviado. La respuesta de la empresa aparecerá aquí en el portal.',
    'Pedido cancelado.': 'Pedido cancelado.', 'Desistir do pedido de ajuste? A proposta volta como foi enviada e você pode aceitar ou recusar.': '¿Cancelar el pedido de ajuste? La propuesta vuelve a como fue enviada y puedes aceptarla o rechazarla.'
  });

  const st = document.createElement('style');
  st.textContent = `
.pd27{border:1px solid #BFD3FF;background:linear-gradient(180deg,#F3F7FF,#fff);border-radius:16px;padding:16px;margin:12px 0}
.pd27-ant{opacity:.85}.pd27-hd{display:flex;gap:12px;align-items:center}.pd27 .pd27-hd .pd27-i{width:40px;height:40px;border-radius:12px;background:#1A5CFF;color:#fff;display:flex!important;align-items:center;justify-content:center;flex:none;margin:0;padding:0}.pd27 .pd27-hd .pd27-i svg{width:20px;height:20px;stroke:#fff;color:#fff;display:block}
.pd27-hd b{display:block;font-size:17px}.pd27-hd span{display:block;font-size:13.5px;color:var(--mut,#5C6580)}
.pd27-dt{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:14px 0 10px}.pd27-dt>div{display:flex;gap:10px;align-items:center;background:#fff;border:1px solid var(--line,#E1E5EE);border-radius:12px;padding:10px 12px}
.pd27-dt svg,.pd27-l>li>svg{flex:none;color:#1A5CFF}.pd27 small{display:block;font-size:12px;color:var(--mut,#5C6580);font-weight:600}.pd27-dt b{font-size:15.5px}
.pd27-l{list-style:none;margin:0;padding:0}.pd27-l>li{display:flex;gap:10px;align-items:flex-start;padding:8px 2px;border-top:1px solid var(--line2,#EEF1F6)}.pd27-l>li>svg{margin-top:2px}.pd27-l b{font-weight:600}
.pd27-l ul{margin:2px 0 0;padding-left:18px}.pd27-l ul li{margin:2px 0}.pd27-o{margin:8px 0 0;font-size:14px;background:#fff;border-radius:10px;padding:8px 10px;border:1px dashed var(--line,#E1E5EE)}
.pd27-b{display:flex;flex-wrap:wrap;gap:8px;margin-top:12px}.pd27-b .btn{display:inline-flex;align-items:center;gap:8px}
.pd27-n{display:flex;gap:10px;align-items:flex-start;border-radius:12px;padding:10px 12px;margin:8px 0;background:#F1F5FF}.pd27-n>svg{flex:none;margin-top:2px}.pd27-n b{display:block}.pd27-n span{display:block;font-size:14px;margin-top:2px}
.pd27-n.ok{background:#EAF7F0}.pd27-n.warn{background:#FFF6E8}.pd27-q{font-style:italic}
[data-cp27]{display:inline-flex;align-items:center;gap:6px}
@media (max-width:520px){.pd27-dt{grid-template-columns:1fr}.pd27-b .btn{flex:1 1 100%;justify-content:center}}`;
  document.head.appendChild(st);
})();
