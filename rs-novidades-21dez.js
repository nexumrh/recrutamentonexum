/* =====================================================================
   NEXUM Recrutamento: novidades das partes 2 e 3 (21/12/2026)
   - Página de vagas da empresa: link, QR code e arte para Instagram e WhatsApp.
   - Testes rápidos prontos para a inscrição, com nota automática.
   - Avisos automáticos também nas etapas extras (Triagem, Teste e Entrevista já tinham).
   - Lembrete de entrevista um dia antes e uma hora antes, pelo portal (desde 28/12 o servidor manda sozinho).
   - Vaga montada pela OLY: descrição, requisitos e perguntas da triagem.
   - Entrevista em grupo: vários candidatos na mesma sala, nota de cada um.
   - Referências por formulário: link curto para o ex-chefe responder.
   - Aprovação da vaga pelo administrador antes de publicar.
   - Painel de indicação para o funcionário acompanhar quem indicou.
   - Configurações > Automação liga e desliga cada uma.
   Para voltar como era: apague a linha <script src="rs-novidades-21dez.js..."> do index.html.
   ===================================================================== */
(function () {
  'use strict';
  if (typeof S === 'undefined' || typeof render !== 'function' || typeof modal !== 'function') return;
  const SV = (d, w = 18) => `<svg viewBox="0 0 24 24" width="${w}" height="${w}" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const IC = { pagina: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18M8 13h8M8 16h5"/>', ia: '<path d="M12 3l1.8 4.7L18.5 9l-4.7 1.8L12 15.5l-1.8-4.7L5.5 9l4.7-1.3z"/>', grupo: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><path d="M16 4.5a3.5 3.5 0 0 1 0 7M18 14.5a6.5 6.5 0 0 1 3.5 5.5"/>', ok: '<path d="M20 6 9 17l-5-5"/>', link: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>', teste: '<path d="M9 4h6"/><rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 11l2 2 4-4"/>' };
  const ic = (k, w) => SV(IC[k] || '', w);
  const ed = () => typeof ehEditor === 'function' && ehEditor();
  const adm = () => typeof ehAdmin === 'function' && ehAdmin();
  const plural = (n, s, p) => `${n} ${n === 1 ? s : (p || s + 's')}`;
  const tok = () => uid(24);
  const AUTO_PADRAO = { avisoEtapa: true, lembretes: true, aprovarVagas: false };
  const auto = () => ({ ...AUTO_PADRAO, ...((S.emp || {}).auto21 || {}) });
  const css = `
.n21-box{border:1px solid var(--line);border-radius:12px;padding:16px;background:var(--card,#fff)}
.n21-qr{display:grid;grid-template-columns:auto 1fr;gap:18px;align-items:center}
.n21-qr img{width:150px;height:150px;border:1px solid var(--line);border-radius:10px;background:#fff}
.n21-lk{display:flex;gap:8px;align-items:center;background:var(--line2);border-radius:8px;padding:8px 10px;font-size:13px;word-break:break-all;margin:8px 0}
.n21-tpl{display:grid;gap:10px}
.n21-tpl label{display:grid;grid-template-columns:auto 1fr;gap:12px;align-items:flex-start;border:1px solid var(--line);border-radius:12px;padding:12px 14px;cursor:pointer}
.n21-tpl label:has(input:checked){border-color:var(--pri);background:var(--pri-s)}
.n21-tpl b{display:block;font-weight:600}.n21-tpl span{font-size:13px;color:var(--ink3)}
.n21-sw{display:grid;grid-template-columns:1fr auto;gap:14px;align-items:center;padding:14px 0;border-top:1px solid var(--line)}
.n21-sw:first-of-type{border-top:0}.n21-sw b{display:block;font-weight:600}.n21-sw span{font-size:13px;color:var(--ink3)}
.n21-tg{position:relative;width:44px;height:24px}.n21-tg input{position:absolute;opacity:0;inset:0;margin:0;cursor:pointer;z-index:1}
.n21-tg i{position:absolute;inset:0;border-radius:999px;background:#D0D5DD;transition:background .15s}.n21-tg i:after{content:"";position:absolute;left:3px;top:3px;width:18px;height:18px;border-radius:50%;background:#fff;transition:transform .15s;box-shadow:0 1px 2px rgba(0,0,0,.2)}
.n21-tg input:checked+i{background:var(--pri)}.n21-tg input:checked+i:after{transform:translateX(20px)}.n21-tg input:focus-visible+i{outline:2px solid var(--pri);outline-offset:2px}
.n21-ap{display:flex;gap:10px;align-items:center;flex-wrap:wrap;border:1px solid #FEDF89;background:#FFFAEB;color:#93370D;border-radius:12px;padding:10px 14px;margin:0 0 14px;font-size:14px}
html[data-tema=escuro] .n21-ap{background:#33270E;border-color:#5C4310;color:#FEC84B}
.n21-ap b{flex:1;min-width:200px}
.n21-gc{display:flex;gap:8px;align-items:center;margin-bottom:12px}.n21-gc select{flex:1}
@media (max-width:600px){.n21-qr{grid-template-columns:1fr;justify-items:center}}`;
  if (!document.getElementById('n21-css')) document.head.insertAdjacentHTML('beforeend', `<style id="n21-css">${css}</style>`);

  /* ================= Página de vagas da empresa ================= */
  async function paginaVagas() {
    const link = linkPortal(''), abertas = S.d.vagas.filter(v => v.status === 'aberta');
    let qr = ''; try { qr = await qrDataURL(link); } catch (e) { }
    const txt = `Estamos contratando na ${S.emp.nome || 'nossa empresa'}! ${abertas.length ? `Vagas abertas: ${abertas.slice(0, 6).map(v => v.titulo).join(', ')}. ` : ''}Veja as vagas e se inscreva pelo celular: ${link}`;
    modal('Página de vagas da empresa', `<div class="n21-box n21-qr">${qr ? `<img src="${qr}" alt="QR code da página de vagas">` : ''}<div><b style="font-size:15px">${esc(S.emp.nome || '')}</b><p class="hint" style="margin:4px 0 0">${plural(abertas.length, 'vaga aberta', 'vagas abertas')}. A página mostra todas as vagas abertas da empresa, com a logo, as fotos e os depoimentos da Página de carreiras.</p>
        <div class="n21-lk">${ic('link', 15)}<span id="pv-lk">${esc(link)}</span></div><div class="row" style="gap:8px;flex-wrap:wrap"><button class="btn sec sm" id="pv-cp">Copiar link</button><a class="btn sec sm" href="${esc(link)}" target="_blank" rel="noopener">Abrir a página</a><a class="btn sec sm" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(txt)}">Mandar no WhatsApp</a></div></div></div>
      <h3 style="margin:18px 0 6px">Arte para Instagram e status do WhatsApp</h3><p class="hint" style="margin:0 0 10px">Imagem com a logo, as vagas abertas e o QR code. Baixe e poste no feed, nos stories ou no status.</p>
      <div class="row" style="gap:8px;flex-wrap:wrap"><button class="btn sm" data-arte="feed">Baixar para o feed (quadrada)</button><button class="btn sec sm" data-arte="story">Baixar para stories e status</button><a class="btn ghost sm" id="pv-car" href="#">Mudar logo, fotos e textos</a></div>
      <details style="margin-top:14px"><summary style="cursor:pointer;font-weight:600">Texto para a legenda</summary><textarea class="inp" id="pv-tx" style="margin-top:8px;min-height:90px">${esc(txt)}</textarea></details>`,
      { size: 'lg', sub: 'Um link só com todas as vagas abertas, para divulgar', onMount: m => {
        $('#pv-cp', m).onclick = async () => { try { await navigator.clipboard.writeText(link); toast('Link copiado.'); } catch (e) { toast(link); } };
        $('#pv-car', m).onclick = e => { e.preventDefault(); closeModal(); S.cfgAba = 'car'; go('config'); };
        $$('[data-arte]', m).forEach(b => b.onclick = () => arte(b.dataset.arte, abertas, qr)); } });
  }
  async function arte(tipo, vagas, qr) {
    const W = 1080, H = tipo === 'story' ? 1920 : 1080, c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'), cor = S.emp.cor || '#1A5CFF';
    const img = src => new Promise(ok => { if (!src) return ok(null); const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = src; });
    x.fillStyle = '#0B1530'; x.fillRect(0, 0, W, H); x.fillStyle = cor; x.fillRect(0, 0, W, 18);
    const lg = await img(S.emp.logo); let y = 110; if (lg) { const h = 110, w = lg.width * h / lg.height; x.fillStyle = '#fff'; x.beginPath(); x.roundRect(70, y - 20, Math.min(w, 400) + 40, h + 40, 18); x.fill(); x.drawImage(lg, 90, y, Math.min(w, 400), h); y += 190; }
    x.fillStyle = '#fff'; x.font = '700 76px Inter, Arial, sans-serif'; x.fillText('Estamos', 70, y); y += 90; x.fillStyle = cor === '#0B1530' ? '#4C82FF' : cor; x.fillText('contratando', 70, y); y += 70;
    x.fillStyle = '#AEB8CC'; x.font = '500 38px Inter, Arial, sans-serif'; x.fillText(String(S.emp.nome || '').slice(0, 40), 70, y); y += 60;
    const lim = tipo === 'story' ? 8 : 4; x.font = '600 40px Inter, Arial, sans-serif';
    vagas.slice(0, lim).forEach(v => { x.fillStyle = 'rgba(255,255,255,.08)'; x.beginPath(); x.roundRect(70, y, W - 140, 86, 16); x.fill(); x.fillStyle = '#fff'; x.fillText(String(v.titulo).slice(0, 34), 100, y + 54); y += 104; });
    if (vagas.length > lim) { x.fillStyle = '#AEB8CC'; x.font = '500 34px Inter, Arial, sans-serif'; x.fillText(`e mais ${vagas.length - lim}`, 70, y + 30); }
    const q = await img(qr); if (q) { const s = tipo === 'story' ? 300 : 230, qx = W - s - 70, qy = H - s - 90; x.fillStyle = '#fff'; x.beginPath(); x.roundRect(qx - 16, qy - 16, s + 32, s + 32, 20); x.fill(); x.drawImage(q, qx, qy, s, s); x.fillStyle = '#AEB8CC'; x.font = '500 30px Inter, Arial, sans-serif'; x.fillText('Aponte a câmera e se inscreva', 70, H - 110); }
    const a = document.createElement('a'); a.href = c.toDataURL('image/png'); a.download = `vagas-${tipo}.png`; a.click(); toast('Arte baixada.');
  }

  /* ================= Testes rápidos prontos ================= */
  const TESTES = [
    { k: 'vendas', t: 'Teste rápido: vendas e atendimento', area: 'Vendas', d: '5 situações de loja, com nota automática', p: [
      ['Um cliente diz que o celular está caro. O que você faz primeiro?', ['Dou desconto na hora', 'Pergunto como ele vai usar o aparelho e mostro o que vale o preço', 'Digo que o preço é o mesmo em todo lugar'], 1],
      ['O cliente está indeciso entre dois modelos. Qual a melhor atitude?', ['Escolher pelo cliente o mais caro', 'Comparar os dois pelo que ele mais usa e ajudar a decidir', 'Pedir para ele voltar outro dia'], 1],
      ['Chegaram três clientes ao mesmo tempo e você está sozinho. O que faz?', ['Atendo um e ignoro os outros', 'Cumprimento todos, aviso que já atendo e sigo a ordem de chegada', 'Peço para todos esperarem lá fora'], 1],
      ['Depois de fechar a venda, o que aumenta a chance de o cliente voltar?', ['Oferecer película, capa e explicar a garantia', 'Encerrar rápido para atender o próximo', 'Não falar mais nada'], 0],
      ['Um cliente volta irritado porque o aparelho deu defeito. O que você faz?', ['Discuto para provar que não é culpa da loja', 'Escuto, peço desculpas pelo transtorno e explico a garantia e a assistência', 'Mando ele procurar o fabricante'], 1]] },
    { k: 'caixa', t: 'Teste rápido: caixa e troco', area: 'Caixa', d: '5 contas e situações de caixa, com nota automática', p: [
      ['Compra de R$ 37,50 paga com uma nota de R$ 50. Quanto é o troco?', ['R$ 12,50', 'R$ 13,50', 'R$ 12,00'], 0],
      ['Quanto é 10% de desconto em R$ 240,00?', ['R$ 2,40', 'R$ 24,00', 'R$ 20,40'], 1],
      ['Uma compra de R$ 600 em 4 parcelas iguais sem juros. Qual o valor de cada parcela?', ['R$ 150,00', 'R$ 160,00', 'R$ 140,00'], 0],
      ['No fim do dia, o caixa tem R$ 20 a menos. O que você faz?', ['Completo com o meu dinheiro e não conto', 'Confiro os lançamentos e aviso o responsável', 'Deixo para o dia seguinte'], 1],
      ['O cliente pede para não emitir a nota fiscal. Qual a resposta certa?', ['Aceito para agradar o cliente', 'Explico que a nota sempre é emitida', 'Dou desconto em troca'], 1]] },
    { k: 'tecnico', t: 'Teste rápido: assistência técnica de celular', area: 'Assistência técnica', d: '4 perguntas técnicas, com nota automática', p: [
      ['O celular não carrega. Qual a primeira coisa a testar?', ['Trocar a placa', 'Testar outro cabo e carregador e limpar o conector', 'Trocar a tela'], 1],
      ['Antes de abrir o aparelho do cliente, o que deve ser feito?', ['Anotar o estado do aparelho e o defeito com o cliente', 'Abrir direto para ganhar tempo', 'Formatar o aparelho'], 0],
      ['Bateria estufada: qual o procedimento correto?', ['Furar para tirar o ar', 'Retirar com cuidado e descartar em local adequado', 'Colocar de volta e fechar'], 1],
      ['O aparelho molhou. O que nunca se deve fazer?', ['Ligar para testar', 'Desligar e secar', 'Tirar o chip'], 0]] },
    { k: 'disponibilidade', t: 'Perguntas rápidas: disponibilidade e pretensão', area: '', d: 'Sábados, horário e pretensão salarial (aparecem no Comparar)', p: [
      ['Tem disponibilidade para trabalhar aos sábados?', null, null, 'simnao'], ['Qual turno você prefere?', ['Manhã', 'Tarde', 'Integral', 'Tanto faz'], null], ['Qual a sua pretensão salarial?', null, null, 'curta']] }
  ];
  function testesProntos(aoCriar) {
    if (!ed()) return toast('Só quem é recrutador ou administrador cria testes.', true);
    modal('Testes rápidos prontos', `<p class="hint" style="margin-top:0">Escolha um teste. Ele entra em Questionários e pode ser usado nas perguntas da inscrição de qualquer vaga. As respostas de múltipla escolha são corrigidas sozinhas.</p><div class="n21-tpl">${TESTES.map((t, i) => `<label><input type="radio" name="n21t" value="${i}" ${i ? '' : 'checked'}><div><b>${esc(t.t)}</b><span>${esc(t.d)}</span></div></label>`).join('')}</div>`,
      { sub: 'Prontos para usar, com gabarito', foot: '<button class="btn sec" data-close>Cancelar</button><button class="btn" id="n21-tok">Criar o teste</button>', onMount: m => $('#n21-tok', m).onclick = async () => {
        const t = TESTES[+$('[name=n21t]:checked', m).value], perguntas = t.p.map(([texto, op, certa, tipo], i) => ({ id: 'q' + (i + 1), texto, tipo: tipo || (op ? 'unica' : 'curta'), ...(op ? { opcoes: op } : {}), ...(certa != null ? { corretas: [certa], peso: 1 } : {}), obrig: true }));
        try { const r = await sub(S.eid, 'quest').add({ titulo: t.t, finalidade: 'triagem', area: t.area, instrucoes: 'Responda com calma. Leva menos de 3 minutos.', perguntas, criadoEm: agora(), por: S.me.nome, pronto21: t.k }); log(`Criou o teste pronto ${t.t}`); closeModal(); toast('Teste criado. Escolha nas perguntas da inscrição da vaga.'); aoCriar && aoCriar(r.id, t.t); } catch (er) { toast(msgErro(er), true); } } });
  }

  /* ================= Vaga montada pela OLY e testes no formulário da vaga ================= */
  async function olyVaga(m) {
    const t = $('#v-t', m).value.trim(); if (t.length < 3) return toast('Escreva o cargo no título da vaga.', true);
    const b = $('#n21-oly', m); b.disabled = true; b.innerHTML = `${ic('ia', 15)} A OLY está escrevendo…`;
    const loja = (($('#v-lj', m) || {}).selectedOptions || [])[0], lojaT = loja ? loja.textContent : '', sal = $('#v-s', m).value.trim();
    const sis = 'Você é a OLY, assistente de recrutamento de lojas de varejo no Brasil (principalmente lojas de celulares e acessórios). Escreva em português do Brasil, simples e direto. Nunca peça idade, sexo, estado civil, foto, religião, raça, saúde ou outro dado que discrimine (Lei 9.029/1995). Responda SOMENTE JSON no formato {"area":"uma de: Vendas, Caixa, Estoque e logística, Assistência técnica, Financeiro e crédito, Administrativo, Gerência, Limpeza e serviços gerais, Entregas","descricao":"4 a 6 linhas com as atividades, em tópicos com hífen","requisitos":"3 a 5 linhas em tópicos com hífen","beneficios":"uma linha, itens separados por vírgula","perguntas":[{"texto":"pergunta","tipo":"simnao|unica|curta","opcoes":["só para unica"],"certa":0}]}. Faça 4 perguntas de triagem: disponibilidade, experiência na função e 2 situações práticas de múltipla escolha com a resposta certa em "certa" (índice começando em 0).';
    try { const r = await groq([{ role: 'system', content: sis }, { role: 'user', content: `Cargo: ${t}\nLoja: ${lojaT || 'não informada'}\nCidade: ${$('#v-l', m).value || S.emp.cidade || ''}\nSalário: ${sal || 'não informado'}\nEmpresa: ${S.emp.nome || ''}` }]);
      const txt = typeof r === 'string' ? r : (r && (r.content || r.texto)) || JSON.stringify(r || {}), j = typeof r === 'object' && r && r.descricao ? r : JSON.parse(String(txt).replace(/^[^{]*/, '').replace(/[^}]*$/, ''));
      if (j.descricao) $('#v-d', m).value = j.descricao; if (j.requisitos) $('#v-r', m).value = j.requisitos; if (j.beneficios && !$('#v-b', m).value.trim()) $('#v-b', m).value = j.beneficios; if (j.area && !$('#v-a', m).value.trim()) $('#v-a', m).value = j.area;
      const ps = (j.perguntas || []).slice(0, 6).map((p, i) => ({ id: 'q' + (i + 1), texto: String(p.texto || '').slice(0, 300), tipo: ['simnao', 'unica', 'curta'].includes(p.tipo) ? p.tipo : 'curta', ...(p.tipo === 'unica' && Array.isArray(p.opcoes) ? { opcoes: p.opcoes.slice(0, 5).map(String) } : {}), ...(p.tipo === 'unica' && Array.isArray(p.opcoes) && p.certa != null && +p.certa < p.opcoes.length ? { corretas: [+p.certa], peso: 1 } : {}), obrig: true })).filter(p => p.texto);
      if (ps.length) { const q = await sub(S.eid, 'quest').add({ titulo: `Triagem: ${t}`, finalidade: 'triagem', area: j.area || '', instrucoes: 'Responda com calma. Leva menos de 3 minutos.', perguntas: ps, criadoEm: agora(), por: S.me.nome, oly21: true });
        const sel = $('#v-tq', m); if (sel) { sel.insertAdjacentHTML('beforeend', `<option value="${q.id}">Triagem: ${esc(t)}</option>`); setTimeout(() => { sel.value = q.id; }, 400); } }
      toast(`A OLY escreveu a vaga${ps.length ? ` e ${ps.length} perguntas da triagem` : ''}. Revise antes de salvar.`); log(`Montou a vaga ${t} com a OLY`);
    } catch (er) { toast('A OLY não conseguiu escrever agora. Tente de novo em instantes.', true); }
    b.disabled = false; b.innerHTML = `${ic('ia', 15)} Escrever com a OLY`;
  }
  { const _fv = formVaga; formVaga = function (v) { const r = _fv.apply(this, arguments); try { posFormVaga(v); } catch (e) { console.warn(e); } return r; }; }
  function posFormVaga(v) {
    const m = $('#modal-root .modal'); if (!m || !$('#v-t', m)) return;
    const lb = $('label[for="v-t"]', m); if (lb && !$('#n21-oly', m)) { lb.style.display = 'flex'; lb.style.alignItems = 'center'; lb.insertAdjacentHTML('beforeend', `<button type="button" class="btn ghost sm" id="n21-oly" style="margin-left:auto">${ic('ia', 15)} Escrever com a OLY</button>`); $('#n21-oly', m).onclick = e => { e.preventDefault(); olyVaga(m); }; }
    const tq = $('#v-tq', m); if (tq && !$('#n21-tp', m)) { tq.insertAdjacentHTML('afterend', `<button type="button" class="btn ghost sm" id="n21-tp" style="margin-top:6px">${ic('teste', 15)} Usar um teste rápido pronto</button>`); $('#n21-tp', m).onclick = () => { const salvo = guardarForm(m); testesProntos((id, t) => setTimeout(() => { formVaga(v && v.id ? v : null); setTimeout(() => { const m2 = $('#modal-root .modal'); if (m2) { restaurarForm(m2, salvo); const s = $('#v-tq', m2); if (s) s.value = id; } }, 200); }, 300)); }; }
    /* aprovação da vaga: quem não é administrador cria a vaga pausada, à espera da aprovação */
    if (auto().aprovarVagas && !adm() && !(v && v.id && v.aprovacao && v.aprovacao.status === 'aprovada')) {
      const st = $('#v-st', m); if (st) { const o = $('option[value="aberta"]', st); if (o) { o.textContent = 'Aberta: vai para a aprovação do administrador'; } }
      const ok = $('#v-ok', m); if (ok) { ok.textContent = 'Enviar para aprovação'; ok.addEventListener('click', () => { const s2 = $('#v-st', m); const queria = s2 && s2.value === 'aberta'; if (queria) { s2.value = 'pausada'; PEND.push({ titulo: $('#v-t', m).value.trim(), em: Date.now(), id: v && v.id, sal: $('#v-s', m).value.trim(), qtd: $('#v-q', m).value }); } }, true); }
      $('.modal-b', m).insertAdjacentHTML('afterbegin', `<div class="n21-ap"><b>A vaga só vai para o site depois que o administrador aprovar o salário e o número de vagas.</b></div>`);
    }
  }
  const guardarForm = m => Object.fromEntries($$('input,select,textarea', m).filter(i => i.id).map(i => [i.id, i.value]));
  const restaurarForm = (m, s) => Object.entries(s || {}).forEach(([k, v]) => { const i = $('#' + CSS.escape(k), m); if (i && i.type !== 'file') i.value = v; });
  const PEND = [];
  function marcarPendentes() {
    for (let i = PEND.length - 1; i >= 0; i--) { const p = PEND[i]; if (Date.now() - p.em > 60000) { PEND.splice(i, 1); continue; }
      const v = p.id ? S.d.vagas.find(x => x.id === p.id) : S.d.vagas.filter(x => x.titulo === p.titulo && x.por === S.me.nome && !x.aprovacao).sort((a, b) => String(b.criadoEm).localeCompare(String(a.criadoEm)))[0];
      if (!v) continue; PEND.splice(i, 1);
      sub(S.eid, 'vagas').doc(v.id).update({ status: 'pausada', aprovacao: { status: 'pendente', por: S.me.nome, uid: S.user.uid, em: agora(), salario: v.salario || '', qtd: v.qtd || 1 } }).then(() => { log(`Mandou a vaga ${v.titulo} para aprovação`); toast('Vaga enviada para a aprovação do administrador.'); }).catch(er => toast(msgErro(er), true)); }
  }
  function aprovarVaga(v) {
    const a = v.aprovacao || {};
    modal('Aprovar vaga', `<p style="margin-top:0"><b>${esc(v.titulo)}</b>${v.loja ? ` · ${esc(v.loja)}` : ''}</p><div class="grid"><div class="fld"><label for="ap-s">Salário</label><input class="inp" id="ap-s" value="${esc(v.salario || '')}"></div><div class="fld"><label for="ap-q">Número de vagas</label><input class="inp" type="number" min="1" id="ap-q" value="${v.qtd || 1}"></div><div class="fld full"><label for="ap-m">Motivo, se for devolver</label><input class="inp" id="ap-m" placeholder="Ex.: salário acima do combinado para a loja"></div></div><p class="hint">Pedida por ${esc(a.por || v.por || '')} em ${fdt(a.em || v.criadoEm)}. Ao aprovar, a vaga vai para o site e para o NEXUM Vagas.</p>`,
      { sub: 'O salário e o número de vagas podem ser ajustados antes de aprovar', foot: '<button class="btn sec" data-close>Cancelar</button><button class="btn bad" id="ap-n">Devolver</button><button class="btn ok" id="ap-ok">Aprovar e publicar</button>', onMount: m => {
        $('#ap-ok', m).onclick = async () => { try { const d = { status: 'aberta', salario: $('#ap-s', m).value.trim(), qtd: Math.max(1, parseInt($('#ap-q', m).value) || 1), aprovacao: { ...a, status: 'aprovada', aprovadoPor: S.me.nome, aprovadoEm: agora() }, atualizadoEm: agora() }; await sub(S.eid, 'vagas').doc(v.id).update(d); log(`Aprovou a vaga ${v.titulo}`); closeModal(); toast('Vaga aprovada e publicada.'); if (typeof avisarInteressados === 'function') setTimeout(() => avisarInteressados({ ...v, ...d }), 500); } catch (er) { toast(msgErro(er), true); } };
        $('#ap-n', m).onclick = async () => { const mo = $('#ap-m', m).value.trim(); if (!mo) return toast('Escreva o motivo para devolver.', true); try { await sub(S.eid, 'vagas').doc(v.id).update({ aprovacao: { ...a, status: 'devolvida', motivo: mo, devolvidoPor: S.me.nome, devolvidoEm: agora() }, atualizadoEm: agora() }); log(`Devolveu a vaga ${v.titulo}: ${mo}`); closeModal(); toast('Vaga devolvida com o motivo.'); } catch (er) { toast(msgErro(er), true); } }; } });
  }
  window.aprovarVaga21 = id => { const v = S.d.vagas.find(x => x.id === id); if (v) aprovarVaga(v); };
  const pendentesAprov = () => S.d.vagas.filter(v => v.aprovacao && v.aprovacao.status === 'pendente');

  /* ================= Avisos automáticos por etapa e lembretes ================= */
  const AVISO = {
    triagem: 'Olá, {nome}! Boa notícia: seu perfil passou para a próxima etapa da vaga de {vaga}. Fique de olho aqui no portal.',
    teste: 'Olá, {nome}! Você avançou na vaga de {vaga}. A próxima etapa é um teste, que aparece aqui no portal.',
    entrevista: 'Olá, {nome}! Você avançou para a entrevista da vaga de {vaga}. Em breve combinamos o horário por aqui.',
    _extra: 'Olá, {nome}! Você avançou na vaga de {vaga}. A próxima etapa é: {etapa}.'
  };
  const ult = {}; let iniciou = false;
  const txtAviso = (a, k) => (AVISO[k] || AVISO._extra).replace('{nome}', primeiro(a.perfil.nome)).replace('{vaga}', vagaDe(a.vagaId).titulo || a.vagaTitulo || '').replace('{etapa}', ETAPA[k] || k);
  /* Triagem, Teste e Entrevista já têm aviso no sistema (Configurações > Mensagens). Aqui só as etapas extras. */
  const avisoLigado = () => typeof avisoEtapaCfg === 'function' ? avisoEtapaCfg().ativo !== false : auto().avisoEtapa;
  function vigiarEtapas() {
    const on = avisoLigado();
    S.d.apps.forEach(a => { const k = a.etapa, antes = ult[a.id]; ult[a.id] = k; if (!iniciou || !on || antes === undefined || antes === k || final(a) || a.anonimizado || k === 'inscrito' || (typeof AVISO_ETAPA_PADRAO === 'object' && AVISO_ETAPA_PADRAO[k])) return;
      const h = (a.historico || []).slice(-1)[0] || {}; if (h.por !== S.me.nome || Date.now() - new Date(h.em).getTime() > 120000) return;
      setTimeout(() => avisar(a.id, k), 2500); });
    iniciou = true;
  }
  async function avisar(id, k) {
    try { await db.runTransaction(async tx => { const ref = sub(S.eid, 'apps').doc(id), sn = await tx.get(ref); if (!sn.exists) return; const a = { id, ...sn.data() };
      if (a.etapa !== k || (a.avisos21 || {})[k]) return; const rec = (a.mensagens || []).some(m => m.de === 'rh' && Date.now() - new Date(m.em).getTime() < 180000); if (rec) { tx.update(ref, { [`avisos21.${k}`]: agora() }); return; }
      tx.update(ref, { mensagens: [...(a.mensagens || []), { de: 'rh', t: txtAviso(a, k), por: 'Aviso automático', em: agora(), auto: true }], [`avisos21.${k}`]: agora() }); }); } catch (e) { console.warn(e); }
  }
  /* 28/12: o servidor nexumrh manda os lembretes sozinho (portal, celular e e-mail), mesmo com o sistema fechado,
     e grava a hora em plataforma/publico.rsLembServ (banco do NEXUM RH). Com o servidor funcionando, esta tela não manda.
     Sem o servidor (segredo RS_SERVICE_ACCOUNT ainda não colado), a tela segue mandando como antes. As marcas lemb1 e
     lemb24 (e lemb1Ini/lemb24Ini, o horário a que o lembrete se refere) são as mesmas: o lembrete nunca sai duas vezes. */
  const SERV = { em: 0, lido: 0 };
  async function servidorAtivo() {
    if (Date.now() - SERV.lido > 20 * 60000) {
      SERV.lido = Date.now();
      try { const k = typeof SUP_FB_CFG !== 'undefined' ? SUP_FB_CFG.apiKey : ''; if (k) { const r = await fetch(`https://firestore.googleapis.com/v1/projects/nexum-30044/databases/(default)/documents/plataforma/publico?key=${k}&mask.fieldPaths=rsLembServ`); if (r.ok) { const f = (await r.json()).fields || {}; SERV.em = Date.parse((f.rsLembServ || {}).stringValue || '') || 0; } } } catch (e) { }
    }
    return Date.now() - SERV.em < 3 * 3600000;
  }
  window.rsLembServidor21 = servidorAtivo;
  const enviado = (e, k) => !!e[k] && (!e[k + 'Ini'] || e[k + 'Ini'] === e.inicio);
  async function lembretes() {
    if (!auto().lembretes || !S.eid || !S.me || S.me.role === 'gerente') return;
    if (await servidorAtivo()) return; const ag = Date.now();
    for (const e of S.d.ent.filter(x => x.status === 'agendada' && x.appId && x.inicio)) {
      const dt = new Date(e.inicio).getTime() - ag, criado = ag - new Date(e.criadoEm || 0).getTime(), k = dt > 0 && dt <= 75 * 60000 && !enviado(e, 'lemb1') ? 'lemb1' : dt > 2 * 3600000 && dt <= 26 * 3600000 && !enviado(e, 'lemb24') && !enviado(e, 'lemb1') && criado > 3 * 3600000 ? 'lemb24' : null; if (!k) continue;
      try { await db.runTransaction(async tx => { const er = sub(S.eid, 'entrevistas').doc(e.id), es = await tx.get(er); if (!es.exists || enviado(es.data(), k) || es.data().status !== 'agendada') return; const ar = sub(S.eid, 'apps').doc(e.appId), as = await tx.get(ar); if (!as.exists) return; const a = as.data();
        const quando = new Date(e.inicio), hm = quando.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }), dia = k === 'lemb1' ? 'daqui a pouco' : (quando.toDateString() === new Date(ag + 86400000).toDateString() ? 'amanhã' : `em ${quando.toLocaleDateString('pt-BR', { weekday: 'long', day: '2-digit', month: '2-digit' })}`);
        const onde = e.tipo === 'video' ? (e.linkMeet ? 'pelo link do Google Meet que está no portal' : 'por vídeo, aqui no portal: entre pelo botão da entrevista') : e.tipo === 'presencial' ? `presencial${e.local ? `, em ${e.local}` : ''}` : 'por telefone';
        const t = `Lembrete: sua entrevista para ${e.vagaTitulo || a.vagaTitulo} é ${dia}, às ${hm}, ${onde}. ${k === 'lemb1' ? 'Até já!' : 'Se não puder ir, avise por aqui.'}`;
        tx.update(er, { [k]: agora(), [k + 'Ini']: e.inicio }); tx.update(ar, { mensagens: [...(a.mensagens || []), { de: 'rh', t, por: 'Lembrete automático', em: agora(), auto: true }] }); }); } catch (er) { console.warn(er); }
    }
  }
  setInterval(() => { try { lembretes(); } catch (e) { } }, 5 * 60000); setTimeout(() => { try { lembretes(); } catch (e) { } }, 15000);

  /* ================= Entrevista em grupo ================= */
  function entrevistaGrupo(vid) {
    const vagas = S.d.vagas.filter(v => v.status !== 'fechada'); if (!vagas.length) return toast('Abra uma vaga primeiro.', true);
    const us = S.d.users.filter(u => u.ativo !== false && u.role !== 'gerente'), rot = S.d.quest.filter(q => q.finalidade === 'roteiro');
    modal('Entrevista em grupo', `<p class="hint" style="margin-top:0">Até 3 candidatos na mesma sala de vídeo com o entrevistador (no máximo 4 pessoas). Na sala, você dá nota a cada candidato separado.</p>
      <div class="grid"><div class="fld full"><label for="eg-v">Vaga</label><select class="inp" id="eg-v">${opts(vagas.map(v => [v.id, v.titulo + (v.loja ? ' · ' + v.loja : '')]), vid || S.vagaSel || vagas[0].id)}</select></div>
      <div class="fld"><label for="eg-d">Dia</label><input class="inp" type="date" id="eg-d" min="${iso()}" value="${iso(addD(new Date(), 1))}"></div><div class="fld"><label for="eg-h">Hora</label><input class="inp" type="time" id="eg-h" value="10:00"></div>
      <div class="fld"><label for="eg-du">Duração</label><select class="inp" id="eg-du">${opts([[30, '30 min'], [45, '45 min'], [60, '1 hora'], [90, '1h30']], 45)}</select></div><div class="fld"><label for="eg-r">Roteiro (opcional)</label><select class="inp" id="eg-r">${opts([['', 'Sem roteiro'], ...rot.map(q => [q.id, q.titulo])], '')}</select></div>
      <div class="fld full"><span class="lbl">Entrevistador</span><select class="inp" id="eg-u">${opts(us.map(u => [u.id, u.nome]), S.user.uid)}</select></div></div>
      <h3 style="margin:14px 0 8px">Candidatos (escolha 2 ou 3)</h3><div id="eg-c"></div>`,
      { size: 'lg', sub: 'Dinâmica com vários candidatos ao mesmo tempo', foot: '<button class="btn sec" data-close>Cancelar</button><button class="btn" id="eg-ok">Marcar a entrevista em grupo</button>', onMount: m => {
        const lista = () => { const l = S.d.apps.filter(a => a.vagaId === $('#eg-v', m).value && !final(a) && !a.anonimizado); $('#eg-c', m).innerHTML = l.length ? `<ul class="list">${l.map(a => `<li><label class="row" style="gap:10px;flex:1;cursor:pointer"><input type="checkbox" data-eg="${a.id}"><span class="av" style="--h:${hueNome(a.perfil.nome)}" aria-hidden="true">${esc(iniciaisN(a.perfil.nome))}</span><span class="t"><span style="display:block;font-weight:600">${esc(a.perfil.nome)}</span><span class="hint">${esc(ETAPA[etapaV(a)] || '')}${a.perfil.cidade ? ' · ' + esc(a.perfil.cidade) : ''}</span></span></label></li>`).join('')}</ul>` : '<p class="hint">Ninguém em andamento nesta vaga.</p>';
          $$('[data-eg]', m).forEach(i => i.onchange = () => { if ($$('[data-eg]:checked', m).length > 3) { i.checked = false; toast('No máximo 3 candidatos.', true); } }); };
        $('#eg-v', m).onchange = lista; lista();
        $('#eg-ok', m).onclick = async () => { const sel = $$('[data-eg]:checked', m).map(i => S.d.apps.find(a => a.id === i.dataset.eg)).filter(Boolean); if (sel.length < 2) return toast('Escolha 2 ou 3 candidatos.', true);
          const d = $('#eg-d', m).value, h = $('#eg-h', m).value; if (!d || !h) return toast('Informe dia e hora.', true); const ini = new Date(`${d}T${h}:00`); if (ini < new Date()) return toast('Escolha um horário no futuro.', true);
          const v = vagaDe($('#eg-v', m).value), sala = uid(14), gid = uid(10), ent = $('#eg-u', m).value, du = +$('#eg-du', m).value, b = $('#eg-ok', m); b.disabled = true;
          try { const ids = []; for (const a of sel) { const r = await sub(S.eid, 'entrevistas').add({ appId: a.id, candUid: a.candUid, vagaId: a.vagaId, candNome: a.perfil.nome, vagaTitulo: v.titulo, inicio: ini.toISOString(), duracao: du, tipo: 'video', local: '', entrevistadores: [ent], roteiroId: $('#eg-r', m).value, status: 'agendada', salaId: sala, grupoId: gid, grupo: sel.map(x => ({ appId: x.id, nome: primeiro(x.perfil.nome) })), criadoEm: agora(), atualizadoEm: agora(), por: S.me.nome }); ids.push(r.id); }
            await sub(S.eid, 'salas').doc(sala).set({ candUid: sel[0].candUid, candUids: sel.map(a => a.candUid), entId: ids[0], grupoId: gid, criadoEm: agora() });
            for (const a of sel) { const t = `Olá, ${primeiro(a.perfil.nome)}! Sua entrevista para ${v.titulo} será em grupo, com outros candidatos, em ${fdt(ini.toISOString())}, por vídeo aqui no portal. Confirme pelo portal.`;
              await sub(S.eid, 'apps').doc(a.id).update({ etapa: 'entrevista', etapaRot: '', atualizadoEm: agora(), mensagens: [...(a.mensagens || []), { de: 'rh', t, por: S.me.nome, em: agora() }], historico: [...(a.historico || []), { t: `Entrevista em grupo marcada para ${fdt(ini.toISOString())}`, em: agora(), por: S.me.nome }] }); }
            log(`Marcou entrevista em grupo de ${v.titulo} com ${sel.length} candidatos`); closeModal(); toast('Entrevista em grupo marcada. Cada candidato vê no portal.'); } catch (er) { b.disabled = false; toast(msgErro(er), true); } }; } });
  }
  window.entrevistaGrupo21 = entrevistaGrupo;

  /* ================= Referências por formulário ================= */
  const linkRef = t => { const u = new URL('referencia.html', location.href); u.search = ''; u.hash = ''; u.searchParams.set('t', t); return u.href; };
  let REFS = [], unRefs = null;
  function ouvirRefs() { if (unRefs || !S.eid || !ed()) return; try { unRefs = db.collection('refForm').where('eid', '==', S.eid).onSnapshot(q => { REFS = q.docs.map(d => ({ id: d.id, ...d.data() })); importarRefs(); }, () => { }); } catch (e) { } }
  async function importarRefs() {
    for (const f of REFS.filter(x => x.respondidoEm && !x.importado)) { const pv = privDe(f.appId), ch = pv.referencias || {}; if (ch[f.idx] && ch[f.idx].form === f.id) continue;
      try { await sub(S.eid, 'priv').doc(f.appId).set({ referencias: { ...ch, [f.idx]: { resp: (f.resp || []).slice(0, 5), recontrataria: (f.resp || [])[3] || '', por: `${f.refNome || 'Referência'} (formulário)`, em: f.respondidoEm, form: f.id } } }, { merge: true }); await db.collection('refForm').doc(f.id).update({ importado: agora() }); } catch (e) { console.warn(e); } }
  }
  async function mandarFormRef(a, i) {
    const r = (a.perfil.referencias || [])[i]; if (!r) return; let f = REFS.find(x => x.appId === a.id && x.idx === i && !x.respondidoEm);
    try { if (!f) { const t = tok(); await db.collection('refForm').doc(t).set({ eid: S.eid, appId: a.id, idx: i, empresa: S.emp.nome || '', candNome: a.perfil.nome, refNome: r.nome || '', perguntas: PERG_REF, criadoEm: agora(), por: S.me.nome, respondidoEm: null }); f = { id: t }; log(`Gerou formulário de referência de ${a.perfil.nome} para ${r.nome}`); } } catch (er) { return toast(msgErro(er), true); }
    const link = linkRef(f.id), msg = `Olá, ${primeiro(r.nome)}! Aqui é do RH da ${S.emp.nome || ''}. ${primeiro(a.perfil.nome)} indicou você como referência profissional. Pode responder 5 perguntas rápidas? Leva 1 minuto: ${link}`;
    modal(`Formulário de referência: ${r.nome}`, `<p class="hint" style="margin-top:0">${esc(primeiro(a.perfil.nome))} informou esta referência no portal. Mande o link pelo WhatsApp. Quando a pessoa responder, as respostas aparecem sozinhas na aba Referências.</p><div class="n21-lk">${ic('link', 15)}<span>${esc(link)}</span></div><textarea class="inp" id="rf-m" style="min-height:96px">${esc(msg)}</textarea>`,
      { sub: 'O RH manda; nada é enviado sem o seu clique', foot: `<button class="btn sec" data-close>Fechar</button><button class="btn sec" id="rf-c">Copiar</button>${r.telefone ? `<a class="btn" id="rf-w" target="_blank" rel="noopener">Abrir no WhatsApp</a>` : ''}`, onMount: m => {
        const w = $('#rf-w', m), tx = $('#rf-m', m), up = () => { if (w) w.href = waLink(r.telefone, tx.value); }; tx.oninput = up; up();
        $('#rf-c', m).onclick = async () => { try { await navigator.clipboard.writeText(tx.value); toast('Mensagem copiada.'); } catch (e) { } }; } });
  }

  /* ================= Painel de indicação do funcionário ================= */
  const linkIndP = t => { const u = new URL('indicacao.html', location.href); u.search = ''; u.hash = ''; u.searchParams.set('t', t); return u.href; };
  const SIT = a => { const e = etapaV(a); return e === 'aprovado' ? 'Contratado' : e === 'reprovado' ? 'Não seguiu desta vez' : e === 'desistiu' ? 'Desistiu' : e === 'entrevista' ? 'Chamado para entrevista' : e === 'inscrito' ? 'Inscrição recebida' : 'Em seleção'; };
  function dadosPainel(x) { const l = S.d.apps.filter(a => a.indicacao && a.indicacao.cod === x.id && !a.anonimizado).sort((a, b) => String(b.criadoEm).localeCompare(String(a.criadoEm))).slice(0, 40);
    return { eid: S.eid, cod: x.id, empresa: S.emp.nome || '', nome: x.nome || '', link: typeof linkInd === 'function' ? linkInd(x.id) : linkPortal(''), bonus: num(S.emp.bonusIndicacao) || 0, bonusDias: S.emp.bonusDias || 90,
      indicados: l.map(a => ({ nome: `${primeiro(a.perfil.nome)} ${String((a.perfil.nome || '').split(' ').slice(-1)[0] || '').charAt(0)}.`.trim(), vaga: vagaDe(a.vagaId).titulo || a.vagaTitulo || '', situacao: SIT(a), em: a.criadoEm || '' })), atualizadoEm: agora() }; }
  let ultSync = 0;
  async function syncPaineis(forcar) { if (!ed() || (!forcar && Date.now() - ultSync < 60000)) return; ultSync = Date.now();
    for (const x of S.d.ind.filter(i => i.painel21)) { try { const d = dadosPainel(x), ref = db.collection('indPainel').doc(x.painel21), at = JSON.stringify(d.indicados) + d.nome + d.link; if (x._p21 === at) continue; x._p21 = at; await ref.set(d); } catch (e) { console.warn(e); } } }
  async function painelInd(x) {
    let t = x.painel21; try { if (!t) { t = tok(); await sub(S.eid, 'indicadores').doc(x.id).set({ painel21: t }, { merge: true }); } await db.collection('indPainel').doc(t).set(dadosPainel(x)); } catch (er) { return toast(msgErro(er), true); }
    const link = linkIndP(t), msg = `Olá, ${primeiro(x.nome)}! Este é o seu painel de indicação da ${S.emp.nome || ''}: lá está o seu link para indicar amigos às vagas e você acompanha se cada um foi chamado. ${link}`;
    modal(`Painel de indicação: ${x.nome}`, `<p class="hint" style="margin-top:0">O funcionário abre pelo celular, pega o link pessoal para indicar e vê em que pé está cada pessoa que indicou (inscrição recebida, em seleção, chamado para entrevista, contratado). Mostra só o primeiro nome de quem foi indicado.</p><div class="n21-lk">${ic('link', 15)}<span>${esc(link)}</span></div><textarea class="inp" id="ip-m" style="min-height:90px">${esc(msg)}</textarea>`,
      { sub: 'Para o funcionário acompanhar quem indicou', foot: `<button class="btn sec" data-close>Fechar</button><button class="btn sec" id="ip-c">Copiar</button>${x.telefone ? '<a class="btn" id="ip-w" target="_blank" rel="noopener">Abrir no WhatsApp</a>' : ''}`, onMount: m => {
        const w = $('#ip-w', m), tx = $('#ip-m', m), up = () => { if (w) w.href = waLink(x.telefone, tx.value); }; tx.oninput = up; up();
        $('#ip-c', m).onclick = async () => { try { await navigator.clipboard.writeText(tx.value); toast('Mensagem copiada.'); } catch (e) { } }; } });
  }

  /* ================= Configurações > Automação ================= */
  function cfgAuto(w) {
    const a = { ...auto(), avisoEtapa: avisoLigado() }, sw = (k, t, d) => `<div class="n21-sw"><div><b>${t}</b><span>${d}</span></div><label class="n21-tg"><input type="checkbox" data-au="${k}" ${a[k] ? 'checked' : ''} aria-label="${esc(t)}"><i></i></label></div>`;
    w.innerHTML = `<section class="panel"><h2 style="margin:0 0 4px">Automação</h2><p class="hint" style="margin:0 0 8px">O que o sistema faz sozinho. Os avisos vão para o portal do candidato, sem custo.</p>
      ${sw('avisoEtapa', 'Avisar o candidato quando mudar de etapa', 'Quando você move alguém para Triagem, Teste, Entrevista ou uma etapa extra, o candidato recebe uma mensagem no portal. Os textos ficam em Configurações > Mensagens. Não repete se você já mandou mensagem naquela hora.')}
      ${sw('lembretes', 'Lembrete de entrevista um dia antes e uma hora antes', 'Vai para o portal do candidato, para o celular (se ele ligou os avisos) e por e-mail. Uma hora antes, cada entrevistador também recebe um e-mail. <span data-lsv>Conferindo o envio automático...</span>')}
      ${sw('aprovarVagas', 'Vagas novas precisam da aprovação do administrador', 'Quem é recrutador cria a vaga e ela só vai para o site depois que o administrador aprova o salário e o número de vagas.')}</section>`;
    servidorAtivo().then(on => { const x = $('[data-lsv]', w); if (x) x.textContent = on ? 'O servidor manda sozinho, na hora certa, mesmo com o sistema fechado.' : 'Por enquanto, sai enquanto alguém do RH estiver com o sistema aberto. Quando o servidor estiver configurado, passa a sair sozinho.'; }).catch(() => { });
    $$('[data-au]', w).forEach(i => i.onchange = async () => { const k = i.dataset.au; try { if (k === 'avisoEtapa') { await emp(S.eid).update({ 'avisoEtapa.ativo': i.checked }); S.emp.avisoEtapa = { ...(S.emp.avisoEtapa || {}), ativo: i.checked }; } else { await emp(S.eid).update({ [`auto21.${k}`]: i.checked }); S.emp.auto21 = { ...(S.emp.auto21 || {}), [k]: i.checked }; } toast('Salvo.'); } catch (er) { i.checked = !i.checked; toast(msgErro(er), true); } });
  }

  /* ================= onde cada novidade aparece ================= */
  function depois() {
    const el = $('#view'); if (!el || !S.me) return;
    try { vigiarEtapas(); marcarPendentes(); ouvirRefs(); syncPaineis(); } catch (e) { console.warn(e); }
    if (S.view === 'vagas' && ed() && !$('#n21-pv', el)) { const alvo = $$('button', el).find(b => /Link de todas as vagas/.test(b.textContent)); const h = `<button class="btn sec" id="n21-pv">${ic('pagina', 16)} Página de vagas</button>`; if (alvo) alvo.insertAdjacentHTML('beforebegin', h); else el.insertAdjacentHTML('afterbegin', `<div class="row" style="margin-bottom:12px;justify-content:flex-end">${h}</div>`); $('#n21-pv', el).onclick = paginaVagas; }
    if (S.view === 'vagas' && adm()) { const p = pendentesAprov(); if (p.length && !$('#n21-apv', el)) el.insertAdjacentHTML('afterbegin', `<div class="n21-ap" id="n21-apv"><b>${p.length === 1 ? `A vaga ${esc(p[0].titulo)} espera a sua aprovação` : `${p.length} vagas esperam a sua aprovação`}</b>${p.slice(0, 3).map(v => `<button class="btn sm" data-apv="${v.id}">Aprovar ${esc(p.length > 1 ? v.titulo : '')}</button>`).join('')}</div>`); }
    if (S.view === 'vagas') $$('tr', el).forEach(tr => { const b = $('[data-vc]', tr); if (!b) return; const v = vagaDe(b.dataset.vc); if (v.aprovacao && v.aprovacao.status !== 'aprovada' && !$('.n21-pl', tr)) { const td = tr.cells[1]; if (td) td.insertAdjacentHTML('beforeend', `<div class="n21-pl"><span class="pill ${v.aprovacao.status === 'devolvida' ? 'bad' : 'warn'}" title="${esc(v.aprovacao.motivo || '')}">${v.aprovacao.status === 'devolvida' ? 'Devolvida' : 'Aguardando aprovação'}</span></div>`); } });
    if (S.view === 'painel' && adm()) { const p = pendentesAprov(); if (p.length && !$('#n21-app', el)) el.insertAdjacentHTML('afterbegin', `<div class="n21-ap" id="n21-app"><b>${p.length === 1 ? `A vaga ${esc(p[0].titulo)}, pedida por ${esc(p[0].aprovacao.por || '')}, espera a sua aprovação` : `${p.length} vagas esperam a sua aprovação`}</b><button class="btn sm" data-apv="${p[0].id}">Ver e aprovar</button></div>`); }
    if (S.view === 'painel' && !adm()) { const d = S.d.vagas.filter(v => v.aprovacao && v.aprovacao.status === 'devolvida' && v.aprovacao.uid === S.user.uid); if (d.length && !$('#n21-dv', el)) el.insertAdjacentHTML('afterbegin', `<div class="n21-ap" id="n21-dv"><b>${d.map(v => `A vaga ${esc(v.titulo)} voltou: ${esc(v.aprovacao.motivo || '')}`).join('. ')}</b></div>`); }
    $$('[data-apv]', el).forEach(b => b.onclick = () => aprovarVaga(vagaDe(b.dataset.apv)));
    if (S.view === 'quest' && ed() && !$('#n21-tq', el)) { el.insertAdjacentHTML('afterbegin', `<div class="row" style="margin-bottom:12px;justify-content:flex-end"><button class="btn sec" id="n21-tq">${ic('teste', 16)} Testes rápidos prontos</button></div>`); $('#n21-tq', el).onclick = () => testesProntos(() => { }); }
    if (S.view === 'ent' && ed() && !$('#n21-eg', el)) { const de = $('#de-b', el); const h = `<button class="btn sec" id="n21-eg">${ic('grupo', 16)} Entrevista em grupo</button>`; if (de) de.insertAdjacentHTML('beforebegin', h); else el.insertAdjacentHTML('afterbegin', `<div class="row" style="margin-bottom:12px;justify-content:flex-end">${h}</div>`); $('#n21-eg', el).onclick = () => entrevistaGrupo(); }
    if (S.view === 'ind' && ed()) $$('tr', el).forEach(tr => { const b = $('[data-il],[data-ix]', tr); const cod = b ? (b.dataset.il || b.dataset.ix) : (tr.textContent.match(/\b[A-HJ-NP-Z2-9]{6}\b/) || [])[0]; const x = cod && S.d.ind.find(i => i.id === cod); if (!x || $('[data-ipn]', tr)) return; const td = tr.cells[tr.cells.length - 1]; if (td) td.insertAdjacentHTML('beforeend', `<button class="btn ghost sm" data-ipn="${x.id}">Painel do funcionário</button>`); });
    $$('[data-ipn]', el).forEach(b => b.onclick = () => painelInd(S.d.ind.find(i => i.id === b.dataset.ipn)));
    if (S.view === 'config' && adm()) { const t = $('.tabs', el); if (t && !$('[data-a21="auto"]', t)) { t.insertAdjacentHTML('beforeend', `<button data-a21="auto" class="${S.cfgAba === 'auto' ? 'on' : ''}">Automação</button>`); $('[data-a21="auto"]', t).onclick = () => { S.cfgAba = 'auto'; render(); }; }
      if (S.cfgAba === 'auto') { const w = $('#cf-b', el); if (w && !$('[data-au]', w)) { $$('.tabs button', el).forEach(b => b.classList.toggle('on', b.dataset.a21 === 'auto')); cfgAuto(w); } } }
  }
  { const _rd = render; render = function () { const r = _rd.apply(this, arguments); try { depois(); } catch (e) { console.warn(e); } return r; }; }
  /* vConfig recebe 'auto' como aba e desenha a de Empresa por baixo; trocamos o conteúdo depois */
  /* ficha do candidato: referências por formulário e parecer do gestor */
  if (typeof abrirCand === 'function') { const _ac = abrirCand; abrirCand = function (id, aba) { const r = _ac.apply(this, arguments); try { fichaExtras(id, aba || 'resumo'); } catch (e) { console.warn(e); } return r; }; }
  function fichaExtras(id, aba) {
    const m = $('#modal-root .modal'), a = S.d.apps.find(x => x.id === id); if (!m || !a) return; const body = $('#cd-body', m); if (!body) return;
    if (aba === 'ref' && ed()) { $$('.panel', body).forEach((p, i) => { const f = REFS.find(x => x.appId === id && x.idx === i), row = $$('.row', p).pop(); if (!row || $('[data-rfm]', row)) return;
      row.insertAdjacentHTML('beforeend', `<button class="btn sec sm" data-rfm="${i}">${f && !f.respondidoEm ? 'Mandar o formulário de novo' : 'Mandar formulário'}</button>${f && !f.respondidoEm ? '<span class="hint">Formulário enviado, sem resposta ainda</span>' : ''}`); });
      $$('[data-rfm]', body).forEach(b => b.onclick = () => mandarFormRef(a, +b.dataset.rfm)); }
    const g = privDe(id).gerente; if (aba === 'resumo' && g && !$('#n21-gp', body)) body.insertAdjacentHTML('afterbegin', `<div class="panel" id="n21-gp" style="padding:12px 14px"><b>Opinião do gestor da loja: ${esc({ sim: 'Quer contratar', talvez: 'Talvez', nao: 'Não serve' }[g.voto] || g.voto || '')}</b>${g.obs ? `<p style="margin:4px 0 0">${esc(g.obs)}</p>` : ''}<p class="hint" style="margin:4px 0 0">${esc(g.por || '')} · ${fdt(g.em)}</p></div>`);
  }
  /* a vaga em janela ganha os botões Entrevista em grupo e Aprovar */
  const obs = new MutationObserver(() => { const w = $('.p21-ov .p21-wa'); if (!w || $('[data-eg21]', w)) return; const vid = typeof window.vagaAberta21 === 'function' ? window.vagaAberta21() : null, v = vid ? S.d.vagas.find(x => x.id === vid) : null;
    if (ed()) w.insertAdjacentHTML('afterbegin', `<button class="btn sec sm" data-eg21="1">${ic('grupo', 15)} Entrevista em grupo</button>`); const b = $('[data-eg21]', w); if (b) b.onclick = () => entrevistaGrupo(v && v.id);
    if (v && v.aprovacao && v.aprovacao.status === 'pendente' && adm()) { w.insertAdjacentHTML('afterbegin', `<button class="btn ok sm" data-apv21="1">Aprovar vaga</button>`); $('[data-apv21]', w).onclick = () => aprovarVaga(v); } });
  obs.observe(document.body, { childList: true, subtree: true });
  setTimeout(() => { try { render(); } catch (e) { } }, 0);
})();
