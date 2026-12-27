/* =====================================================================
   NEXUM Recrutamento: visual de grande empresa, perto do que era antes (23/12/2026)
   - Volta o jeito de antes das funções novas de 21/12: menu com o item aberto
     em azul, cartões arredondados com sombra leve, títulos maiores e a letra
     Figtree. Todas as funções novas continuam (janelas, funil, sala, grupo).
   - Janela "Liberar horários" organizada em blocos (Quando, Como, Quem
     entrevista) com os horários que vão sair, sem rolar dentro da janela.
   - Janela de novidades: mostra uma vez o que chegou (várias empresas, vagas da
     NEXUM, horários e sala) e fica no botão "Novidades" do topo.
   Para voltar como era: apague a linha <script src="rs-grande-empresa-23dez.js..."> do index.html.
   Só o visual antigo de 21/12: abra com ?visual=21 no fim do endereço.
   ===================================================================== */
(function () {
  'use strict';
  if (typeof S === 'undefined' || typeof render !== 'function' || typeof modal !== 'function') return;
  const ATIVO = !/[?&]visual=21\b/.test(location.search);
  const SV = (d, w = 18) => `<svg viewBox="0 0 24 24" width="${w}" height="${w}" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const IC = {
    cal: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>', relogio: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    pessoas: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><path d="M16 4.5a3.5 3.5 0 0 1 0 7M18 14.5a6.5 6.5 0 0 1 3.5 5.5"/>',
    video: '<rect x="2.5" y="6" width="13" height="12" rx="2"/><path d="M15.5 10.5 21 7.5v9l-5.5-3"/>', predio: '<path d="M4 21V5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v16"/><path d="M16 9h2a2 2 0 0 1 2 2v10"/><path d="M8 7h4M8 11h4M8 15h4M3 21h18"/>',
    vaga: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>', estrela: '<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/>',
    lista: '<path d="M9 6h11M9 12h11M9 18h11"/><circle cx="4.5" cy="6" r="1"/><circle cx="4.5" cy="12" r="1"/><circle cx="4.5" cy="18" r="1"/>',
    presente: '<rect x="3" y="8" width="18" height="13" rx="2"/><path d="M12 8v13M3 12h18M12 8S10.5 3 8 3.5 7 8 12 8zM12 8s1.5-5 4-4.5S17 8 12 8z"/>', ok: '<path d="M20 6 9 17l-5-5"/>'
  };
  const ic = (k, w) => SV(IC[k] || '', w);

  /* ---------------- visual perto do de antes ---------------- */
  const css = `
html body.pro21{--r:16px;--rs:10px;--paper:#F4F5F9;--bg:#F4F5F9;--sh20:0 1px 2px rgba(16,24,40,.04),0 4px 14px rgba(16,24,40,.05);
  --f-txt:'Figtree',ui-sans-serif,system-ui,-apple-system,'Segoe UI',sans-serif;--f-disp:'Figtree',ui-sans-serif,system-ui,-apple-system,'Segoe UI',sans-serif;font-size:14.5px}
html[data-tema=escuro] body.pro21{--paper:#0B1224;--bg:#0B1224}
html body.pro21 .side{background:#0A1733!important;padding:18px 12px 14px!important}
html body.pro21 .side .nav button{font-size:14.5px!important;min-height:44px;padding:10px 12px!important;border-radius:12px!important;color:#C3CDE6!important}
html body.pro21 .side .nav button:hover{background:rgba(255,255,255,.07)!important;color:#fff!important}
html body.pro21 .side .nav button.on{background:#1A5CFF!important;color:#fff!important;box-shadow:0 6px 18px rgba(26,92,255,.35)!important}
html body.pro21 .side .nav button.on svg{color:#fff!important}
html body.pro21 .top{padding:20px 32px 0!important}
@media (min-width:901px){html body.pro21 .app{grid-template-columns:248px 1fr!important}html body.pro21.m20-curto .app{grid-template-columns:76px 1fr!important}html body.pro21 #view{padding:22px 32px 60px!important}}
html body.pro21 .top h1{font-size:26px!important;font-weight:700!important;letter-spacing:-.02em}
html body.pro21 #t-sub{font-size:14px!important}
html body.pro21 .panel{border-radius:16px!important;box-shadow:var(--sh20)!important;padding:20px 22px}
html body.pro21 .panel h2{font-size:17px;font-weight:700}
html body.pro21 .btn{border-radius:10px!important;min-height:38px;font-weight:600}
html body.pro21 .btn.sm{min-height:32px;border-radius:9px!important}
html body.pro21 .inp{border-radius:10px;min-height:40px}
html body.pro21 .tbl-wrap{border-radius:16px!important}
html body.pro21 .k20 button{border-radius:16px;padding:16px 18px}html body.pro21 .k20 b{font-size:28px;font-weight:700}
html body.pro21 .kcol{border-radius:14px!important}html body.pro21 .kcard{border-radius:12px!important}
html body.pro21 .modal{border-radius:16px!important}
html body.pro21 .modal-h h3,html body.pro21 .modal-h h2{font-size:18px!important;font-weight:700!important}
@media (max-width:900px){html body.pro21 .top{padding:14px 16px 0!important}}
`;
  const cssSempre = `
.h23 .modal-b{max-height:none!important;overflow:visible!important}
.h23-g{display:grid;grid-template-columns:1.15fr 1fr;gap:16px}
.h23-s{border:1px solid var(--line);border-radius:12px;padding:14px 16px;background:var(--card,#fff)}
.h23-s+.h23-s{margin-top:12px}
.h23-s h4{display:flex;align-items:center;gap:8px;margin:0 0 10px;font-size:14px;font-weight:700;color:var(--ink)}
.h23-s h4 svg{color:var(--pri)}
.h23-s .fld{margin:0}.h23-r{display:grid;gap:10px}.h23-r3{grid-template-columns:1.3fr 1fr 1fr}.h23-r2{grid-template-columns:1fr 1fr}.h23-r3c{grid-template-columns:1fr 1fr 1fr}
.h23-s .fld.full,.h23-s .ag17x{grid-column:1/-1}
.h23-s .ag17x>.grid{grid-template-columns:1fr 1fr!important}
.h23-s .ag17x .hint{margin:6px 0 0;font-size:12.5px}
.h23-ent{display:flex;flex-wrap:wrap;gap:8px}
.h23-ent label{display:inline-flex!important;align-items:center;gap:8px;border:1px solid var(--line);border-radius:999px;padding:6px 12px;font-size:13.5px;color:var(--ink2)!important;cursor:pointer;background:var(--card,#fff)}
.h23-ent label:has(input:checked){border-color:var(--pri);background:var(--pri-s,#EEF3FF);color:var(--pri)!important;font-weight:600}
.h23-pv{display:flex;flex-wrap:wrap;gap:6px;margin-top:4px}
.h23-pv span{font-size:12.5px;font-weight:600;border-radius:8px;padding:4px 8px;background:var(--pri-s,#EEF3FF);color:var(--pri,#1A5CFF)}
.h23-pvt{font-size:13px;color:var(--ink3);margin:0 0 6px}.h23-pvt b{color:var(--ink)}
@media (max-width:900px){.h23-g{grid-template-columns:1fr}.h23-r3c{grid-template-columns:1fr 1fr}.h23-r3{grid-template-columns:1fr 1fr}.h23-r3>:first-child{grid-column:1/-1}}
.n23-b{display:inline-flex;align-items:center;gap:6px;height:38px;padding:0 12px;border:1px solid var(--line);border-radius:10px;background:var(--card,#fff);color:var(--ink2);font:inherit;font-size:13.5px;font-weight:600;cursor:pointer;position:relative}
.n23-b:hover{border-color:var(--pri);color:var(--pri)}.n23-b i{position:absolute;top:-4px;right:-4px;width:9px;height:9px;border-radius:50%;background:#F04438;border:2px solid var(--paper,#fff)}
.n23-l{display:grid;gap:10px}
.n23-i{display:grid;grid-template-columns:44px 1fr auto;gap:14px;align-items:center;padding:14px 16px;border:1px solid var(--line);border-radius:14px;background:var(--card,#fff)}
.n23-i .ic{width:44px;height:44px;border-radius:12px;display:grid;place-items:center;background:var(--pri-s,#EEF3FF);color:var(--pri,#1A5CFF)}
.n23-i b{display:block;font-weight:700;font-size:14.5px}.n23-i p{margin:3px 0 0;font-size:13.5px;line-height:1.5;color:var(--ink3)}
.n23-hd{display:flex;align-items:center;gap:14px;padding:16px 18px;border-radius:14px;margin:0 0 14px;background:linear-gradient(120deg,#0A1733,#1A3A8F);color:#fff}
.n23-hd b{display:block;font-size:16px}.n23-hd span{font-size:13.5px;color:#C3CDE6}
@media (max-width:600px){.n23-i{grid-template-columns:40px 1fr}.n23-i .btn{grid-column:2;justify-self:start}.n23-b span{display:none}}
`;
  document.head.insertAdjacentHTML('beforeend', `${ATIVO ? '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Figtree:wght@400;500;600;700&display=swap">' : ''}<style id="g23-css">${ATIVO ? css : ''}${cssSempre}</style>`);

  /* ---------------- Liberar horários em blocos ---------------- */
  function organizarHorarios() {
    const m = $('#modal-root .modal'); if (!m || !$('#hl-d', m) || m.classList.contains('h23')) return;
    const fld = id => { const e = $(id, m); return e ? e.closest('.fld') : null; };
    const b = $('.modal-b', m), d = fld('#hl-d'), i = fld('#hl-i'), f = fld('#hl-f'), du = fld('#hl-du'), iv = fld('#hl-iv'), t = fld('#hl-t'), l = fld('#hl-l'), x = $('#hl17-x', m), pv = $('#hl-p', m);
    const us = $('[data-u]', m), ent = us ? us.closest('.fld') : null;
    if (!b || !d || !i || !f || !du || !iv || !t || !l || !pv) return;
    m.classList.add('lg', 'h23');
    const g = document.createElement('div'); g.className = 'h23-g';
    g.innerHTML = `<div><section class="h23-s"><h4>${ic('cal', 17)} Quando</h4><div class="h23-r h23-r3" data-q></div></section>
      <section class="h23-s"><h4>${ic('relogio', 17)} Como vai ser</h4><div class="h23-r h23-r3c" data-c></div></section></div>
      <div><section class="h23-s"><h4>${ic('pessoas', 17)} Quem entrevista</h4><div class="h23-r" data-p></div></section>
      <section class="h23-s"><h4>${ic('ok', 17)} Horários que vão ser liberados</h4><div data-v></div></section></div>`;
    const q = $('[data-q]', g), c = $('[data-c]', g), p = $('[data-p]', g), v = $('[data-v]', g);
    [d, i, f].forEach(e => q.appendChild(e)); [du, iv, t].forEach(e => c.appendChild(e)); l.classList.add('full'); c.appendChild(l);
    const mw = x && $('#hl17-mw', x); if (mw) { mw.classList.add('full'); c.appendChild(mw); }
    if (ent) { const lb = $('label', ent); if (lb) lb.textContent = 'Entrevistadores'; const r = $('.row', ent); if (r) r.className = 'h23-ent'; p.appendChild(ent); }
    if (x) { p.appendChild(x); }
    const out = document.createElement('div'); out.className = 'h23-pv'; pv.style.display = 'none'; v.appendChild(pv); v.appendChild(out);
    b.innerHTML = ''; b.appendChild(g);
    const tipo = $('#hl-t', m), atual = () => {
      l.style.display = tipo.value === 'presencial' ? '' : 'none';
      const s = pv.textContent || '', mt = s.match(/^(\d+) horário\(s\): (.*)$/), dia = $('#hl-d', m).value;
      const diaTxt = dia ? new Date(dia + 'T12:00').toLocaleDateString('pt-BR', { weekday: 'long', day: '2-digit', month: 'long' }) : '';
      out.innerHTML = mt ? `<p class="h23-pvt" style="width:100%"><b>${mt[1]} horário(s)</b> ${diaTxt ? `em ${esc(diaTxt)}` : ''}. O candidato escolhe um pelo portal.</p>${mt[2].split(', ').map(h => `<span>${esc(h)}</span>`).join('')}` : `<p class="h23-pvt">${esc(s || 'Nenhum horário nesse período.')}</p>`;
    };
    $$('input,select', m).forEach(e => e.addEventListener('input', () => setTimeout(atual, 0))); atual();
    const ok = $('#hl-ok', m); if (ok) { const n = () => { const mt = (pv.textContent || '').match(/^(\d+)/); ok.textContent = mt ? `Liberar ${mt[1]} horário(s)` : 'Liberar'; }; $$('input,select', m).forEach(e => e.addEventListener('input', () => setTimeout(n, 0))); n(); }
  }
  { const _lh = liberarHorarios; liberarHorarios = function () { const r = _lh.apply(this, arguments); try { organizarHorarios(); } catch (e) { console.warn(e); } return r; }; }

  /* ---------------- janela de novidades ---------------- */
  const ehDono = () => !!(S.user && String(S.user.email || '').toLowerCase() === 'wevellenerrera21@gmail.com');
  const NOV = () => [
    ehEditor() && { k: 'cv27', ic: 'lista', t: 'Ler currículo com IA', p: 'Arraste o PDF ou a foto do currículo que chegou pelo WhatsApp ou por e-mail. A OLY preenche os dados, mostra as vagas que combinam e o convite sai com o perfil já preenchido.', b: 'Ler um currículo', f: () => window.RS27 && window.RS27.lerCurriculoIA() },
    ehEditor() && { k: 'rp27', ic: 'pessoas', t: 'Aviso de candidato repetido', p: 'Na ficha e no cartão aparece quando a mesma pessoa já participou antes, mesmo com outro cadastro: a vaga, o mês, até onde chegou e a nota.', b: '', f: null },
    ehEditor() && { k: 'dc27', ic: 'lista', t: 'Conferência dos documentos da admissão', p: 'Quando o candidato manda os documentos, a OLY confere se a foto está legível, se o CPF é válido, se o nome bate com a ficha e se a CNH está no prazo. Você olha só os que têm problema.', b: '', f: null },
    { k: 'au27', ic: 'video', t: 'Candidatura pelo currículo e por áudio', p: 'No portal do candidato, a pessoa manda a foto ou o PDF do currículo e a IA preenche o perfil, ou responde as perguntas falando. As respostas faladas aparecem marcadas na ficha.', b: '', f: null },
    ehEditor() && { k: 'tc27', ic: 'lista', t: 'Testes prontos por cargo', p: 'Triagem curta e teste completo para vendedor de celular, caixa, técnico de assistência, estoque e gerente. Você vê as perguntas, ajusta se quiser e usa na inscrição da vaga ou envia ao candidato.', b: 'Ver os testes', f: () => window.testesPorCargo27 && window.testesPorCargo27() },
    ehEditor() && { k: 'dt27', ic: 'vaga', t: 'Dia de teste na loja', p: 'O candidato passa algumas horas na loja e o gerente avalia pelo celular, em Minha loja, com um checklist de 1 toque: atendimento, postura, pontualidade e conhecimento de produto. A nota vai para a ficha.', b: 'Marcar um dia de teste', f: () => window.diaTeste27 && window.diaTeste27() },
    { k: 'tm27', ic: 'pessoas', t: 'Avaliação rápida da entrevista em grupo', p: 'Cada candidato num cartão com notas de 1 toque (comunicação, postura e vendas) e observação. No fim, o ranking da turma. Também dá para marcar dinâmica presencial com até 12 candidatos.', b: 'Avaliar uma turma', f: () => window.turmas27 && window.turmas27() },
    { k: 'va27', ic: 'video', t: 'Vídeo de apresentação do candidato', p: 'O candidato grava quem ele é em até 30 segundos no portal. O vídeo aparece na ficha para você assistir antes de chamar.', b: '', f: null },
    { k: 'rot', ic: 'lista', t: 'Roteiro de perguntas na entrevista', p: 'As perguntas da vaga abrem ao lado do candidato, na entrevista presencial e dentro da chamada de vídeo, com anotação e nota de 1 a 5 em cada pergunta. Tudo fica na ficha do candidato. Vaga sem roteiro: a OLY monta.', b: 'Ver entrevistas', f: () => go('ent') },
    ehAdmin() && { k: 'emp', ic: 'predio', t: 'Várias empresas na mesma conta', p: 'Faça o recrutamento de cada empresa separado: vagas, candidatos, equipe e ligação com o NEXUM RH próprios. Troque pelo seletor embaixo da logo.', b: 'Ver empresas', f: () => window.empresasRS23 && window.empresasRS23.janela() },
    ehDono() && { k: 'vgnx', ic: 'vaga', t: 'Vagas da própria NEXUM', p: 'Adicione vagas da NEXUM RH, da NexumCell e do DATACON e divulgue o link do Trabalhe conosco, com QR code e WhatsApp.', b: 'Abrir vagas da NEXUM', f: () => window.abrirVagasNexum23 && window.abrirVagasNexum23() },
    ehEditor() && { k: 'hor', ic: 'cal', t: 'Liberar horários mais simples', p: 'A janela agora mostra em blocos quando, como e quem entrevista, e os horários que vão sair antes de liberar.', b: 'Liberar horários', f: () => { go('ent'); setTimeout(() => liberarHorarios(), 150); } },
    { k: 'sala', ic: 'video', t: 'Sala de entrevista melhorada', p: 'Tempo previsto da entrevista na tela, aviso quando passa do horário, dicas antes de entrar e a marca da empresa no topo.', b: '', f: null }
  ].filter(Boolean);
  function novidades() {
    const l = NOV(), m = modal('Novidades no Recrutamento', `<div class="n23-hd">${ic('presente', 26)}<div><b>O que chegou nos últimos dias</b><span>Tudo o que já existia continua no mesmo lugar.</span></div></div>
      <div class="n23-l">${l.map(n => `<div class="n23-i"><div class="ic">${ic(n.ic, 22)}</div><div><b>${esc(n.t)}</b><p>${esc(n.p)}</p></div>${n.b ? `<button class="btn sec sm" data-n23="${n.k}">${esc(n.b)}</button>` : ''}</div>`).join('')}</div>`,
      { size: 'lg', foot: '<button class="btn" data-close>Entendi</button>' });
    $$('[data-n23]', m).forEach(b => b.onclick = () => { const n = l.find(x => x.k === b.dataset.n23); closeModal(); if (n && n.f) n.f(); });
    try { localStorage.setItem('rs:nov27c:' + S.user.uid, '1'); } catch (e) { self.__eng && __eng(e); }
    const nb = $('#n23-b i'); if (nb) nb.remove();
  }
  window.novidadesRS23 = novidades;
  function botao() {
    if (!S.me || $('#n23-b')) return; const bs = $$('.t20-ac > .t20-b').filter(x => !x.classList.contains('t20-k')), sino = bs[0] || null; const host = sino ? sino.parentElement : $('.top'); if (!host) return;
    let visto = false; try { visto = !!localStorage.getItem('rs:nov27c:' + S.user.uid); } catch (e) { }
    const b = document.createElement('button'); b.type = 'button'; b.className = 'n23-b'; b.id = 'n23-b'; b.title = 'Novidades'; b.setAttribute('aria-label', 'Novidades');
    b.innerHTML = `${ic('presente', 17)}<span>Novidades</span>${visto ? '' : '<i aria-hidden="true"></i>'}`; b.onclick = novidades;
    sino ? host.insertBefore(b, sino) : host.appendChild(b);
  }
  function talvezMostrar() {
    try { if (!S.user || localStorage.getItem('rs:nov27c:' + S.user.uid)) return; } catch (e) { return; }
    let n = 0; const t = setInterval(() => { if (++n > 30) return clearInterval(t); if ($('#modal-root .ov') || $('.sala') || $('.rt27v') || $('#rs-lic')) return; clearInterval(t); novidades(); }, 1000);
  }
  let jaViu = '';
  { const _r = render; render = function () { const r = _r.apply(this, arguments); try { botao(); if (S.user && jaViu !== S.user.uid) { jaViu = S.user.uid; setTimeout(talvezMostrar, 3500); } } catch (e) { console.warn(e); } return r; }; }
})();
