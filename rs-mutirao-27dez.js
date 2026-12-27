/* =====================================================================
   NEXUM Recrutamento: mutirão de contratação (27/12/2026)
   Para contratar muita gente num dia (fim de ano, inauguração de loja).
   - Menu Mutirão: cria o evento (dia, horário, vagas, mesas), imprime o cartaz
     com o QR code e abre a fila no dia.
   - O candidato aponta a câmera para o QR, se inscreve na hora (candidatura
     rápida) e pega uma senha. No celular ele vê a posição na fila e recebe
     "chegou a sua vez, vá até a mesa 3" (rs-mutirao-cand-27dez.js).
   - Cada entrevistador escolhe a mesa dele e toca em Chamar o próximo. Na mesa
     ele vê o perfil, dá uma nota e decide: Aprovar, Reprovar, Próxima etapa ou
     Decidir depois. O resultado é sempre decidido por quem entrevistou: nada é
     automático. A decisão usa a mesma janela de Aprovar e Reprovar da ficha.
   - Tela do salão: mostra a última senha chamada e a mesa, para uma TV.
   Dados: empresas/{eid}/mutiroes/{id} (público: título, dia, vagas e números da
   fila, sem nomes) e empresas/{eid}/mutiroes/{id}/fila/{uid do candidato}.
   Nota e observação da mesa ficam em priv/{candidatura}.mutirao (só a equipe).
   Precisa das regras do recrutamento com o bloco do mutirão (pacote
   PARTES-27-dez-mutirao, item 6). Sem elas, a tela avisa e não grava.
   Para voltar como era: apague a linha <script src="rs-mutirao-27dez.js..."> do index.html.
   ===================================================================== */
(function () {
  'use strict';
  if (typeof S === 'undefined' || typeof render !== 'function' || typeof modal !== 'function' || typeof sub !== 'function') return;
  const SV = (d, w = 18) => `<svg viewBox="0 0 24 24" width="${w}" height="${w}" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const IC = {
    grupo: '<circle cx="9" cy="8" r="3.2"/><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6"/><circle cx="17.5" cy="9" r="2.5"/><path d="M15.5 14.2c3 .2 5.5 2.6 5.5 5.8"/>',
    qr: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><path d="M14 14h3v3h-3zM20 14v.01M14 20h.01M17 17h3v4h-3"/>',
    tv: '<rect x="3" y="5" width="18" height="12" rx="2"/><path d="M8 21h8M12 17v4"/>',
    chamar: '<path d="M3 11v2a1 1 0 0 0 1 1h2l5 4V6L6 10H4a1 1 0 0 0-1 1z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/>',
    ok: '<path d="M20 6 9 17l-5-5"/>', x: '<path d="M18 6 6 18M6 6l12 12"/>', seta: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    relogio: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>', link: '<path d="M10 14a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-1 1"/><path d="M14 10a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l1-1"/>',
    play: '<path d="M7 4v16l13-8z"/>', pausa: '<path d="M8 5v14M16 5v14"/>', fim: '<rect x="5" y="5" width="14" height="14" rx="2"/>', ficha: '<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 8h8M8 12h8M8 16h5"/>',
    mesa: '<path d="M3 10h18M5 10v9M19 10v9M8 6h8"/>', volta: '<path d="M9 14 4 9l5-5"/><path d="M4 9h10a6 6 0 0 1 0 12h-3"/>'
  };
  const ic = (k, w) => SV(IC[k] || '', w);
  const ed = () => typeof ehEditor === 'function' && ehEditor();
  const ger = () => typeof ehGerente === 'function' && ehGerente();
  const LS = (k, v) => { try { if (v === undefined) return localStorage.getItem(k); if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) { return null; } };
  const ST = { preparando: ['', 'Em preparação'], aberto: ['ok', 'Fila aberta'], pausado: ['warn', 'Inscrições pausadas'], encerrado: ['', 'Encerrado'] };
  const RES = { aprovado: ['ok', 'Aprovado'], reprovado: ['bad', 'Reprovado'], proxima: ['pri', 'Próxima etapa'], pendente: ['warn', 'Sem resultado ainda'] };
  const ORIGEM = 'Mutirão de contratação';

  const css = `
.mt27-top{display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin-bottom:14px}.mt27-top p{flex:1;min-width:240px;margin:0}
.mt27-ls{display:grid;gap:12px;grid-template-columns:repeat(auto-fill,minmax(300px,1fr))}
.mt27-ev{border:1px solid var(--line);border-radius:14px;padding:14px 16px;background:var(--sf,#fff);display:flex;flex-direction:column;gap:8px;cursor:pointer}
.mt27-ev:hover{border-color:var(--pri)}.mt27-ev h3{margin:0;font-size:16px;display:flex;gap:8px;align-items:center}.mt27-ev .hint{margin:0}
.mt27-nums{display:grid;grid-template-columns:repeat(auto-fit,minmax(110px,1fr));gap:8px;margin:0 0 14px}
.mt27-nums div{border:1px solid var(--line);border-radius:12px;padding:10px 12px;background:var(--sf,#fff)}.mt27-nums b{display:block;font-size:22px;line-height:1.1}.mt27-nums span{font-size:12.5px;color:var(--mut)}
.mt27-nums .warn b{color:var(--warn)}
.mt27-g{display:grid;grid-template-columns:minmax(0,1.25fr) minmax(0,1fr);gap:14px;align-items:start}
@media(max-width:980px){.mt27-g{grid-template-columns:1fr}}
.mt27-mesa{border:2px solid var(--pri);border-radius:16px;padding:16px;background:var(--sf,#fff)}
.mt27-mesa h2{margin:0;font-size:17px;display:flex;align-items:center;gap:8px}
.mt27-mh{display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-bottom:12px}.mt27-mh .sp{flex:1}
.mt27-mh select{width:auto;min-width:120px}
.mt27-big{display:flex;flex-direction:column;align-items:center;gap:10px;padding:18px 8px;text-align:center}
.mt27-big .btn{font-size:17px;padding:14px 22px;min-height:54px}
.mt27-sen{display:inline-flex;align-items:center;justify-content:center;min-width:64px;height:48px;border-radius:12px;background:var(--pri);color:#fff;font-weight:800;font-size:24px;padding:0 12px}
.mt27-cand{display:flex;gap:12px;align-items:flex-start;margin:4px 0 10px}.mt27-cand .t{flex:1;min-width:0}.mt27-cand .t b{font-size:17px;display:block}
.mt27-cand .t span{display:block;color:var(--mut);font-size:13.5px}
.mt27-pf{font-size:14px;border-top:1px solid var(--line);padding-top:10px;margin-top:4px}.mt27-pf p{margin:0 0 6px}.mt27-pf ul{margin:0 0 6px;padding-left:18px}
.mt27-nt{display:grid;grid-template-columns:repeat(5,1fr);gap:6px;margin:6px 0 8px}
.mt27-nt button{border:1px solid var(--line);background:var(--sf,#fff);color:inherit;border-radius:10px;padding:8px 2px;font:inherit;font-size:12px;cursor:pointer;display:flex;flex-direction:column;align-items:center;line-height:1.15;min-height:48px;justify-content:center}
.mt27-nt button b{font-size:17px}.mt27-nt button.on{background:var(--pri);border-color:var(--pri);color:#fff}
.mt27-res{display:grid;grid-template-columns:repeat(2,1fr);gap:8px;margin-top:10px}.mt27-res .btn{justify-content:center;min-height:46px}
.mt27-aviso{display:flex;gap:10px;align-items:center;border-radius:12px;background:var(--warn-s);color:inherit;padding:10px 12px;margin:0 0 12px;font-size:14px}
.mt27-aviso.pri{background:var(--pri-s)}
.mt27-fl{list-style:none;margin:0;padding:0;display:grid;gap:6px}
.mt27-fl li{display:flex;gap:10px;align-items:center;border:1px solid var(--line);border-radius:12px;padding:8px 10px;background:var(--sf,#fff)}
.mt27-fl li .n{min-width:40px;height:34px;border-radius:9px;background:var(--line2);display:inline-flex;align-items:center;justify-content:center;font-weight:800}
.mt27-fl li .t{flex:1;min-width:0}.mt27-fl li .t b{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.mt27-fl li .t span{font-size:12.5px;color:var(--mut)}
.mt27-tabs{display:flex;gap:6px;flex-wrap:wrap;margin:0 0 10px}.mt27-tabs button{border:1px solid var(--line);background:var(--sf,#fff);border-radius:999px;padding:6px 12px;font:inherit;font-size:13px;font-weight:600;cursor:pointer;color:inherit}
.mt27-tabs button.on{background:var(--pri);border-color:var(--pri);color:#fff}
.mt27-ex{display:flex;gap:6px 14px;flex-wrap:wrap}.mt27-ex label{display:flex;gap:6px;align-items:center;font-size:14px}
#mt27-tv{position:fixed;inset:0;z-index:9000;background:#0E1A33;color:#fff;display:flex;flex-direction:column;font-family:inherit}
#mt27-tv .hd{display:flex;align-items:center;gap:14px;padding:18px 28px;border-bottom:1px solid rgba(255,255,255,.12)}#mt27-tv .hd b{font-size:22px}#mt27-tv .hd .sp{flex:1}
#mt27-tv .hd button{background:rgba(255,255,255,.12);color:#fff;border:0;border-radius:10px;padding:10px 14px;font:inherit;cursor:pointer}
#mt27-tv .cp{flex:1;display:grid;grid-template-columns:2fr 1fr;gap:0}
#mt27-tv .ag{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;text-align:center;padding:20px}
#mt27-tv .ag .r{font-size:clamp(20px,3vw,34px);color:#A9B8D9;font-weight:600}
#mt27-tv .ag .s{font-size:clamp(90px,16vw,220px);font-weight:900;line-height:1}
#mt27-tv .ag .m{font-size:clamp(40px,6vw,88px);font-weight:800;color:#FFD84D}
#mt27-tv .ag.novo .s{animation:mt27p 1s ease 3}
@keyframes mt27p{50%{transform:scale(1.08)}}
#mt27-tv .lt{border-left:1px solid rgba(255,255,255,.12);padding:24px;display:flex;flex-direction:column;gap:12px}
#mt27-tv .lt h3{margin:0;color:#A9B8D9;font-size:18px}#mt27-tv .lt ol{list-style:none;margin:0;padding:0;display:grid;gap:10px}
#mt27-tv .lt li{display:flex;justify-content:space-between;font-size:28px;font-weight:700;background:rgba(255,255,255,.06);border-radius:12px;padding:12px 16px}
#mt27-tv .rod{display:flex;align-items:center;gap:20px;padding:16px 28px;border-top:1px solid rgba(255,255,255,.12);font-size:20px}
#mt27-tv .rod img{width:110px;height:110px;background:#fff;border-radius:10px;padding:6px}#mt27-tv .rod .sp{flex:1}
@media (max-width:800px){#mt27-tv .cp{grid-template-columns:1fr}#mt27-tv .lt{border-left:0;border-top:1px solid rgba(255,255,255,.12)}}`;
  if (!document.getElementById('mt27-css')) document.head.insertAdjacentHTML('beforeend', `<style id="mt27-css">${css}</style>`);

  /* ================= dados ================= */
  const MT = { eid: null, un: null, lista: [], erro: '', sel: null, unF: null, fila: [], filaDe: null, aba: 'fila', tv: null, feitos: new Set() };
  window.MT27 = MT;
  const ref = id => sub(S.eid, 'mutiroes').doc(id);
  const ev = id => MT.lista.find(m => m.id === id) || null;
  const appDe = f => S.d.apps.find(a => a.id === f.appId) || null;
  const nomeDe = f => { const a = appDe(f); return a && a.perfil ? a.perfil.nome : 'Candidato'; };
  const porNum = (x, y) => (x.num || 0) - (y.num || 0);
  const linkMut = m => { const u = new URL(linkPortal()); u.searchParams.set('mut', m.id); return u.href; };
  const hojeDe = m => m.data === iso();
  const minDe = (a, b) => Math.max(0, Math.round((new Date(b || Date.now()) - new Date(a)) / 60000));
  function ouvir() {
    if (!S.eid || !S.me) return;
    if (MT.eid !== S.eid) { if (MT.un) MT.un(); if (MT.unF) MT.unF(); MT.unF = null; MT.filaDe = null; MT.fila = []; MT.eid = S.eid; MT.lista = []; MT.erro = '';
      MT.un = sub(S.eid, 'mutiroes').onSnapshot(s => { MT.lista = docs(s); MT.erro = ''; atualizar(); }, e => { MT.erro = msgErro(e); atualizar(); }); }
    if (MT.sel && MT.filaDe !== MT.sel) { if (MT.unF) MT.unF(); MT.fila = []; MT.filaDe = MT.sel;
      MT.unF = ref(MT.sel).collection('fila').onSnapshot(s => { MT.fila = docs(s); fecharSozinho(); atualizar(); }, e => { MT.erroF = msgErro(e); atualizar(); }); }
  }
  setInterval(() => { try { ouvir(); if (MT.sel && MT.fila.length) fecharSozinho(); } catch (e) { } }, 1500);
  let _at; function atualizar() { clearTimeout(_at); _at = setTimeout(() => { try { if (MT.tv) pintarTV(); if (S.view === 'mutirao') rerender(); else if (S.view === 'loja') rerender(); } catch (e) { console.warn(e); } }, 60); }

  /* Quando a candidatura do candidato da mesa ganha um resultado (pela janela de
     Aprovar/Reprovar daqui ou pela ficha), a senha dele fica como concluída. */
  function fecharSozinho() {
    const m = ev(MT.sel); if (!m) return;
    MT.fila.forEach(f => { if (!['chamado', 'atendimento', 'concluido'].includes(f.status) || (f.resultado && f.resultado !== 'pendente')) return;
      const a = appDe(f); if (!a || !final(a) || etapaV(a) === 'desistiu') return; const r = etapaV(a), k = f.id + r; if (MT.feitos.has(k)) return; MT.feitos.add(k);
      ref(m.id).collection('fila').doc(f.id).update({ status: 'concluido', resultado: r, fimEm: f.fimEm || agora(), decididoPor: (a.decisao && a.decisao.por) || S.me.nome }).catch(e => MT.feitos.delete(k)); });
  }
  { const _rd = render; render = function () { try { fecharSozinho(); } catch (e) { } return _rd.apply(this, arguments); }; }

  /* ================= criar e editar ================= */
  function formMutirao(m0) {
    if (!ed()) return toast('Só quem é recrutador ou administrador cria o mutirão.', true);
    const vagas = S.d.vagas.filter(v => v.status === 'aberta' || (m0 && (m0.vagaIds || []).includes(v.id))).sort((a, b) => String(a.titulo).localeCompare(String(b.titulo)));
    if (!vagas.length) return toast('Abra pelo menos uma vaga antes de criar o mutirão.', true);
    const m = m0 || { titulo: 'Mutirão de contratação', data: iso(addD(new Date(), 3)), ini: '09:00', fim: '17:00', mesas: 3, minPorPessoa: 10, vagaIds: vagas.map(v => v.id) };
    modal(m0 ? 'Editar o mutirão' : 'Novo mutirão de contratação', `<div class="mt27-aviso pri">${ic('grupo', 20)}<span>Num dia só, o candidato se inscreve pelo QR code do cartaz, pega uma senha e espera ser chamado pelo celular. Cada entrevistador chama o próximo pela tela e dá o resultado na hora.</span></div>
      <div class="grid"><div class="fld full"><label for="mt-t">Nome do evento</label><input class="inp" id="mt-t" maxlength="80" value="${esc(m.titulo || '')}"></div>
        <div class="fld"><label for="mt-d">Dia</label><input class="inp" type="date" id="mt-d" value="${esc(m.data || '')}"></div>
        <div class="fld"><label for="mt-i">Das</label><input class="inp" type="time" id="mt-i" value="${esc(m.ini || '09:00')}"></div><div class="fld"><label for="mt-f">Até</label><input class="inp" type="time" id="mt-f" value="${esc(m.fim || '17:00')}"></div>
        <div class="fld"><label for="mt-ms">Quantas mesas de entrevista</label><input class="inp" type="number" id="mt-ms" min="1" max="30" value="${m.mesas || 3}"></div>
        <div class="fld"><label for="mt-mn">Minutos por candidato (mais ou menos)</label><input class="inp" type="number" id="mt-mn" min="2" max="90" value="${m.minPorPessoa || 10}"><span class="hint">Serve para mostrar ao candidato quanto falta. Depois o sistema usa o tempo real das mesas.</span></div>
        <div class="fld full"><span class="lbl">Vagas do mutirão</span><div class="mt27-ex">${vagas.map(v => `<label><input type="checkbox" data-mv value="${esc(v.id)}" ${(m.vagaIds || []).includes(v.id) ? 'checked' : ''}> ${esc(v.titulo)}${v.loja ? ` <span class="hint">(${esc(v.loja)})</span>` : ''}</label>`).join('')}</div><span class="hint">Só vagas abertas recebem inscrição.</span></div>
        <div class="fld full"><label for="mt-l">Local do evento (opcional)</label><input class="inp" id="mt-l" maxlength="160" value="${esc(m.local || '')}" placeholder="Ex.: Auditório do Shopping JK, 2º piso"><span class="hint">Se preencher, o local vai no cartaz e na tela do candidato. Deixe em branco para não mostrar o endereço.</span></div>
        <div class="fld full"><label for="mt-me">Recado para quem está esperando (opcional)</label><textarea class="inp" id="mt-me" maxlength="400" placeholder="Ex.: Traga um documento com foto. Tem água e café na recepção.">${esc(m.msgEspera || '')}</textarea></div></div>`,
      { size: 'lg', foot: `<button class="btn sec" data-close>Cancelar</button><button class="btn" id="mt-ok">${m0 ? 'Salvar' : 'Criar o mutirão'}</button>`, onMount: el => {
        $('#mt-ok', el).onclick = async () => {
          const t = $('#mt-t', el).value.trim(), d = $('#mt-d', el).value, ini = $('#mt-i', el).value, fim = $('#mt-f', el).value, ids = $$('[data-mv]:checked', el).map(i => i.value);
          if (t.length < 3) return toast('Dê um nome ao evento.', true); if (!d) return toast('Escolha o dia.', true); if (!m0 && d < iso()) return toast('Escolha hoje ou um dia que ainda vem.', true);
          if (!ini || !fim || fim <= ini) return toast('Confira o horário: o fim precisa ser depois do início.', true); if (!ids.length) return toast('Escolha pelo menos uma vaga.', true);
          const dados = { titulo: t.slice(0, 80), data: d, ini, fim, mesas: Math.min(30, Math.max(1, +$('#mt-ms', el).value || 1)), minPorPessoa: Math.min(90, Math.max(2, +$('#mt-mn', el).value || 10)),
            vagaIds: ids, vagas: ids.map(id => ({ id, titulo: vagaDe(id).titulo || '' })), local: $('#mt-l', el).value.trim().slice(0, 160), msgEspera: $('#mt-me', el).value.trim().slice(0, 400), atualizadoEm: agora() };
          const b = $('#mt-ok', el); b.disabled = true;
          try {
            if (m0) await ref(m0.id).update(dados);
            else { const id = uid(10); await ref(id).set({ ...dados, empresa: S.emp.nome || '', status: 'preparando', emitidos: 0, esperando: [], chamadas: [], criadoEm: agora(), por: S.me.nome }); MT.sel = id; }
            log(`${m0 ? 'Editou' : 'Criou'} o mutirão ${t}`); closeModal(); toast(m0 ? 'Mutirão salvo.' : 'Mutirão criado. Imprima o cartaz e, no dia, abra a fila.'); go('mutirao');
          } catch (er) { b.disabled = false; toast(er && er.code === 'permission-denied' ? 'O Firebase recusou: falta colar as regras do recrutamento com o mutirão (item 6 do pacote).' : msgErro(er), true); } };
      } });
  }

  /* ================= cartaz com QR ================= */
  async function cartaz(m) {
    let qr; try { qr = await qrDataURL(linkMut(m)); } catch (e) { return toast('Não foi possível gerar o QR code. Verifique a internet.', true); }
    const car = S.emp.carreira || {}, cor = car.cor || '#14203D', w = window.open('', '_blank'); if (!w) return toast('Permita janelas novas (pop-ups) para abrir o cartaz.', true);
    const dia = new Date(m.data + 'T12:00').toLocaleDateString('pt-BR', { weekday: 'long', day: '2-digit', month: 'long' });
    const vg = (m.vagas || []).map(v => v.titulo).filter(Boolean);
    w.document.write(`<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><title>Cartaz · ${esc(m.titulo)}</title><style>@page{size:A4;margin:0}*{box-sizing:border-box}body{margin:0;font-family:Arial,Helvetica,sans-serif;color:#14203D}
      .a4{width:210mm;height:297mm;padding:16mm 16mm 12mm;display:flex;flex-direction:column;align-items:center;text-align:center;border-top:16mm solid ${esc(cor)}}
      .logo{max-height:24mm;max-width:80mm;margin-bottom:4mm}.emp{font-size:15pt;font-weight:700;color:#5F6B85;margin-bottom:6mm}
      .chamada{font-size:40pt;font-weight:900;line-height:1.02;margin:0 0 5mm;letter-spacing:-.01em}.chamada span{background:linear-gradient(transparent 58%,#FFD84D 58%)}
      .quando{font-size:17pt;font-weight:700;margin:0 0 2mm}.onde{font-size:13pt;color:#3A4560;margin:0 0 4mm}
      .vagas{display:flex;flex-wrap:wrap;justify-content:center;gap:3mm;margin:2mm 0 6mm}.vagas span{border:.6mm solid ${esc(cor)};border-radius:20mm;padding:2mm 5mm;font-size:13pt;font-weight:700}
      .qr{width:80mm;height:80mm;image-rendering:pixelated;border:3mm solid ${esc(cor)};border-radius:6mm;padding:3mm}
      .passos{display:flex;gap:5mm;margin-top:7mm;width:100%}.passos div{flex:1;border-radius:4mm;background:#F2F4F8;padding:4mm 3mm;font-size:12pt;font-weight:700}.passos b{display:block;font-size:22pt;color:${esc(cor)}}
      .url{font-size:9pt;color:#5F6B85;margin-top:auto;word-break:break-all}.no-print{position:fixed;top:10px;right:10px;padding:10px 16px;font-size:14px}@media print{.no-print{display:none}}</style></head>
      <body><button class="no-print" onclick="window.print()">Imprimir</button><div class="a4">${S.emp.logo ? `<img class="logo" src="${esc(S.emp.logo)}" alt="">` : ''}<div class="emp">${esc(S.emp.nome || '')}</div>
      <h1 class="chamada"><span>${esc(m.titulo || 'Mutirão de contratação')}</span></h1><p class="quando">${esc(dia)}, das ${esc(m.ini)} às ${esc(m.fim)}</p>${m.local ? `<p class="onde">${esc(m.local)}</p>` : ''}
      <div class="vagas">${vg.map(t => `<span>${esc(t)}</span>`).join('')}</div><img class="qr" src="${qr}" alt="QR code do mutirão">
      <div class="passos"><div><b>1</b>Aponte a câmera do celular para o QR code</div><div><b>2</b>Faça a inscrição em 1 minuto</div><div><b>3</b>Pegue a senha e espere: o celular avisa a sua vez</div></div>
      <div class="url">${esc(linkMut(m))}</div></div></body></html>`);
    w.document.close();
  }

  /* ================= estado do evento ================= */
  async function mudarStatus(m, st) {
    const fazer = async () => { try { await ref(m.id).update({ status: st, [st === 'aberto' ? 'abertoEm' : st === 'encerrado' ? 'encerradoEm' : 'pausadoEm']: agora(), atualizadoEm: agora() }); log(`Mutirão ${m.titulo}: ${ST[st][1].toLowerCase()}`); toast(st === 'aberto' ? 'Fila aberta: o QR code já aceita inscrições.' : st === 'pausado' ? 'Inscrições pausadas. As mesas continuam chamando quem já tem senha.' : 'Mutirão encerrado.'); } catch (er) { toast(msgErro(er), true); } };
    if (st === 'encerrado') { const n = MT.fila.filter(f => f.status === 'aguardando').length, sr = MT.fila.filter(f => f.status === 'concluido' && f.resultado === 'pendente').length, at = MT.fila.filter(f => ['chamado', 'atendimento'].includes(f.status)).length;
      return confirmar(`${n ? `<b>${n}</b> pessoa(s) ainda esperam na fila. Elas verão que o mutirão terminou e que a candidatura continua valendo.<br><br>` : ''}${at ? `<b>${at}</b> pessoa(s) ainda estão nas mesas.<br><br>` : ''}${sr ? `<b>${sr}</b> pessoa(s) foram atendidas e estão sem resultado. Ninguém recebe resultado automático: decida em "Sem resultado".<br><br>` : ''}Encerrar o mutirão? O QR code para de aceitar inscrições.`, fazer, 'Encerrar', true); }
    fazer();
  }

  /* ================= chamar o próximo ================= */
  function ritmo(m) {
    const fe = MT.fila.filter(f => f.inicioEm && f.fimEm), med = fe.length >= 2 ? fe.reduce((s, f) => s + minDe(f.inicioEm, f.fimEm), 0) / fe.length : m.minPorPessoa || 10;
    const lim = Date.now() - 30 * 60000, ms = new Set(MT.fila.filter(f => f.chamadoEm && new Date(f.chamadoEm).getTime() > lim && f.mesa).map(f => f.mesa));
    return { minMedio: Math.min(60, Math.max(2, Math.round(med))), mesasAtivas: Math.max(1, ms.size || 1) };
  }
  const daMesa = mesa => MT.fila.find(f => f.mesa === mesa && ['chamado', 'atendimento'].includes(f.status));
  async function chamar(m, mesa, vf, f0) {
    if (!mesa) return toast('Escolha a sua mesa.', true); const oc = daMesa(mesa); if (oc && (!f0 || oc.id !== f0.id)) return toast(`A mesa ${mesa} já está com alguém. Termine o atendimento antes.`, true);
    const cands = f0 ? [f0] : MT.fila.filter(f => f.status === 'aguardando' && (!vf || f.vagaId === vf)).sort(porNum);
    if (!cands.length) return toast(vf ? 'Ninguém desta vaga esperando agora.' : 'Ninguém esperando na fila agora.', true);
    for (const f of cands.slice(0, 5)) {
      try {
        const rt = ritmo(m);
        await db.runTransaction(async tx => { const r = ref(m.id), fr = r.collection('fila').doc(f.id), sm = await tx.get(r), sf = await tx.get(fr), d = sm.data() || {}, fd = sf.data();
          if (!fd || (!f0 && fd.status !== 'aguardando') || (f0 && !['aguardando', 'ausente', 'chamado'].includes(fd.status))) throw Object.assign(new Error('ja'), { code: 'ja' });
          tx.update(r, { esperando: (d.esperando || []).filter(x => x !== fd.num), chamadas: [...(d.chamadas || []), { num: fd.num, mesa, em: agora() }].slice(-12), minMedio: rt.minMedio, mesasAtivas: rt.mesasAtivas, atualizadoEm: agora() });
          tx.update(fr, { status: 'chamado', mesa, chamadoEm: agora(), chamadoPor: S.me.nome, chamadoUid: S.user.uid, vezes: (fd.vezes || 0) + 1 }); });
        return true;
      } catch (er) { if (er && er.code === 'ja') continue; toast(msgErro(er), true); return false; }
    }
    toast('Outra mesa chamou essas pessoas antes. Toque de novo.', true); return false;
  }
  async function marcar(m, f, dados, hist) {
    try { await ref(m.id).collection('fila').doc(f.id).update(dados);
      const a = appDe(f); if (hist && a) await sub(S.eid, 'apps').doc(a.id).update({ historico: [...(a.historico || []), { t: hist, em: agora(), por: S.me.nome }], atualizadoEm: agora() });
    } catch (er) { toast(msgErro(er), true); }
  }
  async function voltarFila(m, f) {
    try { await db.runTransaction(async tx => { const r = ref(m.id), fr = r.collection('fila').doc(f.id), d = (await tx.get(r)).data() || {}, fd = (await tx.get(fr)).data() || {};
      const esp = [...new Set([...(d.esperando || []).filter(x => x !== fd.num), fd.num])].sort((x, y) => x - y);
      tx.update(r, { esperando: esp, atualizadoEm: agora() }); tx.update(fr, { status: 'aguardando', mesa: null, voltouEm: agora() }); });
      toast(`Senha ${f.num} voltou para a fila, na ordem do número.`); } catch (er) { toast(msgErro(er), true); }
  }

  /* ================= resultado (decidido por quem entrevistou) ================= */
  async function salvarNota(f, st) {
    if (!st.nota && !st.obs) return; const a = appDe(f); if (!a) return;
    await sub(S.eid, 'priv').doc(a.id).set({ mutirao: { mid: MT.sel, titulo: (ev(MT.sel) || {}).titulo || '', nota: st.nota || 0, obs: (st.obs || '').slice(0, 1500), mesa: f.mesa || 0, por: S.me.nome, porUid: S.user.uid, em: agora() } }, { merge: true });
  }
  function proximaEtapa(m, f) {
    const a = appDe(f); if (!a) return toast('Candidatura não encontrada.', true); const v = vagaDe(a.vagaId);
    modal(`Próxima etapa: ${a.perfil.nome}`, `<div class="grid"><div class="fld full"><label for="mp-e">Para qual etapa</label><select class="inp" id="mp-e">${opts([['entrevista', 'Entrevista (segunda conversa)'], ['teste', 'Teste']], 'entrevista')}</select></div>
      <div class="fld full"><label for="mp-m">Mensagem ao candidato (vai para o portal)</label><textarea class="inp" id="mp-m" style="min-height:110px">${esc(`Olá, ${primeiro(a.perfil.nome)}! Você passou para a próxima etapa da vaga de ${v.titulo || a.vagaTitulo}. Em breve mandamos os próximos passos por aqui.`)}</textarea></div></div>
      ${typeof window.diaTeste27 === 'function' ? '<p class="hint" style="margin:0">Quer marcar um dia de teste na loja? Use o botão Dia de teste na loja, logo abaixo.</p>' : ''}`,
      { foot: `${typeof window.diaTeste27 === 'function' ? '<button class="btn sec" id="mp-dt" style="margin-right:auto">Dia de teste na loja</button>' : ''}<button class="btn sec" data-close>Cancelar</button><button class="btn" id="mp-ok">Passar para a próxima etapa</button>`, onMount: el => {
        const dt = $('#mp-dt', el); if (dt) dt.onclick = async () => { closeModal(); await marcar(m, f, { status: 'concluido', resultado: 'proxima', fimEm: f.fimEm || agora(), decididoPor: S.me.nome }, `Mutirão ${m.titulo}: passou para o dia de teste`); window.diaTeste27(a); };
        $('#mp-ok', el).onclick = async () => { const t = $('#mp-m', el).value.trim(), et = $('#mp-e', el).value; if (t.length < 5) return toast('Escreva a mensagem ao candidato.', true); const b = $('#mp-ok', el); b.disabled = true;
          try { await sub(S.eid, 'apps').doc(a.id).update({ etapa: et, etapaRot: '', atualizadoEm: agora(), mensagens: [...(a.mensagens || []), { de: 'rh', t, por: S.me.nome, em: agora() }], historico: [...(a.historico || []), { t: `Mutirão ${m.titulo}: passou para ${ETAPA[et] || et}`, em: agora(), por: S.me.nome }] });
            await ref(m.id).collection('fila').doc(f.id).update({ status: 'concluido', resultado: 'proxima', fimEm: f.fimEm || agora(), decididoPor: S.me.nome });
            log(`Mutirão: passou ${a.perfil.nome} para ${ETAPA[et] || et}`); closeModal(); toast('Pronto. O candidato já vê no celular.'); } catch (er) { b.disabled = false; toast(msgErro(er), true); } };
      } });
  }
  function decidirAgora(m, f, res) {
    const a = appDe(f); if (!a) return toast('Candidatura não encontrada.', true);
    if (final(a)) return toast('Esta candidatura já tem resultado.', true);
    if (res === 'proxima') return proximaEtapa(m, f);
    if (typeof decidir === 'function') decidir(a, res);
  }

  /* ================= tela ================= */
  function vLista(el) {
    const l = MT.lista.slice().sort((a, b) => String(b.data).localeCompare(String(a.data)) || String(b.criadoEm).localeCompare(String(a.criadoEm)));
    el.innerHTML = `<div class="mt27-top"><p class="hint">Para contratar muita gente num dia: o candidato se inscreve pelo QR code do cartaz, pega uma senha e espera ser chamado pelo celular. As mesas chamam o próximo pela tela e o resultado sai no mesmo dia.</p>${ed() ? `<button class="btn" id="mt-n">${ic('grupo', 16)} Novo mutirão</button>` : ''}</div>
      ${MT.erro && !l.length ? `<div class="panel empty"><b>Não foi possível abrir os mutirões</b>${/permiss|insufficient/i.test(MT.erro) ? 'O Firebase recusou: falta colar as regras do recrutamento com o mutirão (item 6 do pacote).' : esc(MT.erro)}</div>`
        : l.length ? `<div class="mt27-ls">${l.map(m => { const s = ST[m.status] || ST.preparando; return `<article class="mt27-ev" data-mt="${esc(m.id)}" tabindex="0"><h3>${ic('grupo', 18)} ${esc(m.titulo)}</h3>
          <p class="hint">${fd(m.data)}${hojeDe(m) ? ' (hoje)' : ''}, das ${esc(m.ini)} às ${esc(m.fim)} · ${m.mesas || 1} mesa(s)</p><div class="row" style="gap:6px;flex-wrap:wrap"><span class="pill ${s[0]}">${s[1]}</span><span class="pill">${m.emitidos || 0} senha(s)</span><span class="pill">${(m.esperando || []).length} na fila</span></div>
          <p class="hint">${esc((m.vagas || []).map(v => v.titulo).join(' · '))}</p></article>`; }).join('')}</div>`
        : `<div class="panel empty"><b>Nenhum mutirão ainda</b>${ed() ? 'Crie o primeiro: escolha o dia, as vagas e quantas mesas de entrevista vai ter.' : 'Quando o recrutador criar um mutirão, ele aparece aqui.'}</div>`}`;
    const n = $('#mt-n', el); if (n) n.onclick = () => formMutirao();
    $$('[data-mt]', el).forEach(c => { const abre = () => { MT.sel = c.dataset.mt; MT.aba = 'fila'; ouvir(); render(); }; c.onclick = abre; c.onkeydown = e => { if (e.key === 'Enter') abre(); }; });
  }

  function cartaoCand(f, st) {
    const a = appDe(f), p = (a && a.perfil) || {}, v = vagaDe(f.vagaId), x = (p.experiencias || []).slice(0, 3);
    return `<div class="mt27-cand"><span class="mt27-sen" aria-label="Senha ${f.num}">${f.num}</span><div class="t"><b>${esc(p.nome || 'Candidato')}</b><span>${esc(v.titulo || (a && a.vagaTitulo) || '')}${p.cidade ? ` · ${esc(p.cidade)}` : ''}${p.telefone ? ` · ${esc(p.telefone)}` : ''}</span></div>${a ? `<button class="btn ghost sm" data-mtf="${esc(a.id)}">${ic('ficha', 14)} Ficha completa</button>` : ''}</div>
      <div class="mt27-pf">${p.resumo ? `<p>${esc(String(p.resumo).slice(0, 400))}</p>` : ''}${x.length ? `<ul>${x.map(e => `<li><b>${esc(e.cargo || '')}</b>${e.empresa ? `, ${esc(e.empresa)}` : ''}${e.periodo ? ` <span class="hint">(${esc(e.periodo)})</span>` : ''}</li>`).join('')}</ul>` : ''}${!p.resumo && !x.length ? '<p class="hint">O candidato fez a inscrição rápida e não contou a experiência. Pergunte na conversa.</p>' : ''}
      ${a && a.apresVideo ? '' : ''}</div>
      ${st ? `<div style="margin-top:8px"><b style="font-size:14px">Sua nota para a conversa</b><div class="mt27-nt" role="radiogroup" aria-label="Nota">${[[1, 'Fraco'], [2, 'Abaixo'], [3, 'Bom'], [4, 'Muito bom'], [5, 'Ótimo']].map(([n, t]) => `<button type="button" role="radio" data-mtn="${n}" class="${st.nota === n ? 'on' : ''}" aria-checked="${st.nota === n}"><b>${n}</b>${t}</button>`).join('')}</div>
        <textarea class="inp" id="mt-obs" maxlength="1500" placeholder="O que você observou (só a equipe vê)" style="min-height:70px">${esc(st.obs || '')}</textarea></div>` : ''}`;
  }

  function vEvento(el, m) {
    const meuN = +LS('rs:mt27:mesa:' + m.id) || 0, vf = LS('rs:mt27:vf:' + m.id) || '', s = ST[m.status] || ST.preparando;
    const fl = MT.fila, esp = fl.filter(f => f.status === 'aguardando').sort(porNum), nas = fl.filter(f => ['chamado', 'atendimento'].includes(f.status)).sort((x, y) => (x.mesa || 0) - (y.mesa || 0));
    const conc = fl.filter(f => f.status === 'concluido'), semRes = conc.filter(f => f.resultado === 'pendente'), aus = fl.filter(f => f.status === 'ausente');
    const cont = k => conc.filter(f => f.resultado === k).length, cur = meuN ? daMesa(meuN) : null, rt = ritmo(m);
    MT.st = MT.st && MT.st.fid === (cur && cur.id) ? MT.st : { fid: cur && cur.id, nota: 0, obs: '' };
    if (cur && !MT.st.carregado) { const pv = (privDe(cur.appId).mutirao) || null; if (pv && pv.mid === m.id) { MT.st.nota = pv.nota || 0; MT.st.obs = pv.obs || ''; } MT.st.carregado = true; }
    const tabs = [['fila', `Na fila (${esp.length})`], ['mesas', `Nas mesas (${nas.length})`], ['sem', `Sem resultado (${semRes.length})`], ['feitos', `Atendidos (${conc.length})`], ['aus', `Não apareceram (${aus.length})`]];
    const li = (f, extra) => { const a = appDe(f); return `<li><span class="n">${f.num}</span><div class="t"><b>${esc(nomeDe(f))}</b><span>${esc(vagaDe(f.vagaId).titulo || (a && a.vagaTitulo) || '')}${extra ? ` · ${extra}` : ''}</span></div>`; };
    const lista = { fila: esp.map(f => li(f, `esperando há ${minDe(f.criadoEm)} min`) + `${meuN && !cur ? `<button class="btn sm sec" data-mtc="${esc(f.id)}">Chamar este</button>` : ''}</li>`),
      mesas: nas.map(f => li(f, `mesa ${f.mesa} · ${f.status === 'chamado' ? `chamado há ${minDe(f.chamadoEm)} min${f.vistoEm ? ', viu o aviso' : ''}` : `em conversa há ${minDe(f.inicioEm)} min`}${f.chamadoPor ? ` · ${esc(f.chamadoPor)}` : ''}`) + '</li>'),
      sem: semRes.map(f => li(f, `mesa ${f.mesa || '-'}${f.porNome ? ` · ${esc(f.porNome)}` : ''}`) + `<button class="btn sm ok" data-mtr="${esc(f.id)}|aprovado">Aprovar</button><button class="btn sm bad" data-mtr="${esc(f.id)}|reprovado">Reprovar</button><button class="btn sm sec" data-mtr="${esc(f.id)}|proxima">Próxima etapa</button></li>`),
      feitos: conc.sort((x, y) => String(y.fimEm).localeCompare(String(x.fimEm))).map(f => { const r = RES[f.resultado] || RES.pendente; return li(f, `mesa ${f.mesa || '-'}`) + `<span class="pill ${r[0]}">${r[1]}</span>${appDe(f) ? `<button class="btn ghost sm" data-mtf="${esc(f.appId)}">Ficha</button>` : ''}</li>`; }),
      aus: aus.map(f => li(f, `chamado ${f.vezes || 1} vez(es)`) + `${meuN && !cur ? `<button class="btn sm sec" data-mtc2="${esc(f.id)}">Chamar de novo</button>` : ''}<button class="btn sm ghost" data-mtv="${esc(f.id)}">${ic('volta', 14)} Voltar para a fila</button></li>`) }[MT.aba] || [];
    const vagasM = (m.vagas || []).filter(v => v.id);
    let mesaH;
    if (!meuN) mesaH = `<div class="mt27-big"><p style="margin:0">Escolha a sua mesa para chamar candidatos.</p><select class="inp" id="mt-mesa0" style="max-width:220px">${opts([['', 'Escolha a mesa'], ...Array.from({ length: m.mesas || 1 }, (x, i) => [String(i + 1), `Mesa ${i + 1}`])], '')}</select></div>`;
    else if (!cur) mesaH = `<div class="mt27-big">${m.status === 'encerrado' ? '<p class="hint" style="margin:0">O mutirão foi encerrado.</p>' : esp.length ? `<p style="margin:0"><b>${esp.filter(f => !vf || f.vagaId === vf).length}</b> esperando${vf ? ' nesta vaga' : ''}. Próxima senha: <b>${(esp.find(f => !vf || f.vagaId === vf) || {}).num || '-'}</b></p><button class="btn" id="mt-prox">${ic('chamar', 20)} Chamar o próximo</button>` : '<p class="hint" style="margin:0">Ninguém esperando agora. Quando alguém pegar a senha, aparece aqui.</p>'}</div>`;
    else if (cur.status === 'chamado') mesaH = `${cartaoCand(cur)}<div class="mt27-aviso">${ic('relogio', 18)}<span>Chamado há ${minDe(cur.chamadoEm)} min${cur.vistoEm ? '. Ele viu o aviso no celular.' : '. O celular dele está tocando.'}</span></div>
      <div class="mt27-res"><button class="btn" id="mt-cheg">${ic('ok', 16)} Chegou: começar a conversa</button><button class="btn sec" id="mt-dnv">${ic('chamar', 16)} Chamar de novo</button><button class="btn ghost" id="mt-aus">Não apareceu</button><button class="btn ghost" id="mt-dev">${ic('volta', 16)} Devolver à fila</button></div>`;
    else mesaH = `${cartaoCand(cur, MT.st)}<div class="mt27-res"><button class="btn ok" data-mtd="aprovado">${ic('ok', 16)} Aprovar</button><button class="btn bad" data-mtd="reprovado">${ic('x', 16)} Reprovar</button><button class="btn sec" data-mtd="proxima">${ic('seta', 16)} Próxima etapa</button><button class="btn ghost" data-mtd="pendente">Decidir depois</button></div>
      <p class="hint" style="margin:8px 0 0">Aprovar e Reprovar abrem a mesma mensagem da ficha. O candidato vê o resultado no celular na hora.</p>`;
    el.innerHTML = `<div class="mt27-top"><button class="btn ghost sm" id="mt-vol">Todos os mutirões</button><div style="flex:1;min-width:220px"><h2 style="margin:0;font-size:19px">${esc(m.titulo)} <span class="pill ${s[0]}" style="vertical-align:middle">${s[1]}</span></h2><p class="hint" style="margin:2px 0 0">${fd(m.data)}${hojeDe(m) ? ' (hoje)' : ''}, das ${esc(m.ini)} às ${esc(m.fim)}${m.local ? ` · ${esc(m.local)}` : ''}</p></div>
        <button class="btn sec sm" id="mt-car">${ic('qr', 15)} Cartaz com QR code</button><button class="btn sec sm" id="mt-lk">${ic('link', 15)} Link</button><button class="btn sec sm" id="mt-tv">${ic('tv', 15)} Tela do salão</button>
        ${ed() ? `${m.status !== 'aberto' && m.status !== 'encerrado' ? `<button class="btn sm" id="mt-ab">${ic('play', 15)} Abrir a fila</button>` : ''}${m.status === 'aberto' ? `<button class="btn sec sm" id="mt-pa">${ic('pausa', 15)} Pausar inscrições</button>` : ''}${m.status === 'encerrado' ? `<button class="btn sec sm" id="mt-ab">${ic('play', 15)} Reabrir</button>` : `<button class="btn ghost sm" id="mt-en">${ic('fim', 15)} Encerrar</button>`}<button class="btn ghost sm" id="mt-ed">Editar</button>` : ''}</div>
      ${m.status === 'preparando' ? `<div class="mt27-aviso pri">${ic('qr', 18)}<span>Imprima o cartaz e, no dia, toque em <b>Abrir a fila</b>. Antes disso, quem ler o QR code vê o dia e o horário, mas ainda não pega senha.</span></div>` : ''}
      ${m.status === 'pausado' ? `<div class="mt27-aviso">${ic('pausa', 18)}<span>Inscrições pausadas: ninguém novo pega senha. As mesas continuam chamando quem já está na fila.</span></div>` : ''}
      ${MT.erroF && !fl.length ? `<div class="mt27-aviso">${ic('x', 18)}<span>Não foi possível ler a fila: ${/permiss|insufficient/i.test(MT.erroF) ? 'falta colar as regras do recrutamento com o mutirão (item 6 do pacote).' : esc(MT.erroF)}</span></div>` : ''}
      <div class="mt27-nums"><div><b>${m.emitidos || 0}</b><span>senhas</span></div><div><b>${esp.length}</b><span>na fila${esp.length ? ` · uns ${Math.ceil(esp.length / rt.mesasAtivas) * rt.minMedio} min` : ''}</span></div><div><b>${nas.length}</b><span>nas mesas</span></div><div><b>${conc.length}</b><span>atendidos</span></div><div><b>${cont('aprovado')}</b><span>aprovados</span></div><div><b>${cont('reprovado')}</b><span>reprovados</span></div><div><b>${cont('proxima')}</b><span>próxima etapa</span></div><div class="${semRes.length ? 'warn' : ''}"><b>${semRes.length}</b><span>sem resultado</span></div></div>
      <div class="mt27-g"><section class="mt27-mesa" aria-label="Minha mesa"><div class="mt27-mh"><h2>${ic('mesa', 19)} ${meuN ? `Mesa ${meuN}` : 'Minha mesa'}</h2><span class="sp"></span>${meuN ? `<select class="inp" id="mt-mesa" aria-label="Trocar de mesa">${opts(Array.from({ length: m.mesas || 1 }, (x, i) => [String(i + 1), `Mesa ${i + 1}`]), String(meuN))}</select>${vagasM.length > 1 ? `<select class="inp" id="mt-vf" aria-label="Vaga que esta mesa atende">${opts([['', 'Todas as vagas'], ...vagasM.map(v => [v.id, v.titulo])], vf)}</select>` : ''}` : ''}</div>${mesaH}</section>
        <section class="panel" style="margin:0"><div class="mt27-tabs" role="tablist">${tabs.map(([k, t]) => `<button role="tab" data-mta="${k}" class="${MT.aba === k ? 'on' : ''}" aria-selected="${MT.aba === k}">${t}</button>`).join('')}</div>
          ${lista.length ? `<ul class="mt27-fl">${lista.join('')}</ul>` : `<p class="hint" style="margin:6px 0">${{ fila: 'Ninguém esperando.', mesas: 'Nenhuma mesa atendendo agora.', sem: 'Todo mundo que foi atendido já tem resultado.', feitos: 'Ninguém atendido ainda.', aus: 'Ninguém faltou à chamada.' }[MT.aba]}</p>`}</section></div>`;

    $('#mt-vol', el).onclick = () => { MT.sel = null; render(); };
    $('#mt-car', el).onclick = () => cartaz(m);
    $('#mt-lk', el).onclick = () => { modal('Link do mutirão', `<input class="inp" readonly value="${esc(linkMut(m))}" onclick="this.select()"><p class="hint">É o mesmo endereço do QR code do cartaz. Dá para mandar no WhatsApp ou pôr nas redes sociais.</p>`, { size: 'sm', foot: '<button class="btn" id="lk-c">Copiar</button>', onMount: x => $('#lk-c', x).onclick = () => { navigator.clipboard && navigator.clipboard.writeText(linkMut(m)); toast('Link copiado.'); closeModal(); } }); };
    $('#mt-tv', el).onclick = () => abrirTV(m);
    const b = (id, f) => { const x = $(id, el); if (x) x.onclick = f; };
    b('#mt-ab', () => mudarStatus(m, 'aberto')); b('#mt-pa', () => mudarStatus(m, 'pausado')); b('#mt-en', () => mudarStatus(m, 'encerrado')); b('#mt-ed', () => formMutirao(m));
    const m0 = $('#mt-mesa0', el); if (m0) m0.onchange = () => { if (m0.value) { LS('rs:mt27:mesa:' + m.id, m0.value); render(); } };
    const ms = $('#mt-mesa', el); if (ms) ms.onchange = () => { if (cur) { toast('Termine o atendimento antes de trocar de mesa.', true); ms.value = String(meuN); return; } LS('rs:mt27:mesa:' + m.id, ms.value); render(); };
    const vs = $('#mt-vf', el); if (vs) vs.onchange = () => { LS('rs:mt27:vf:' + m.id, vs.value || null); render(); };
    b('#mt-prox', async () => { $('#mt-prox', el).disabled = true; await chamar(m, meuN, vf); });
    $$('[data-mta]', el).forEach(x => x.onclick = () => { MT.aba = x.dataset.mta; render(); });
    $$('[data-mtf]', el).forEach(x => x.onclick = () => abrirCand(x.dataset.mtf));
    $$('[data-mtc],[data-mtc2]', el).forEach(x => x.onclick = () => { const f = MT.fila.find(y => y.id === (x.dataset.mtc || x.dataset.mtc2)); if (f) chamar(m, meuN, '', f); });
    $$('[data-mtv]', el).forEach(x => x.onclick = () => { const f = MT.fila.find(y => y.id === x.dataset.mtv); if (f) voltarFila(m, f); });
    $$('[data-mtr]', el).forEach(x => x.onclick = () => { const [fid, r] = x.dataset.mtr.split('|'), f = MT.fila.find(y => y.id === fid); if (f) decidirAgora(m, f, r); });
    if (cur) {
      b('#mt-cheg', () => marcar(m, cur, { status: 'atendimento', inicioEm: agora(), porNome: S.me.nome }, `Mutirão ${m.titulo}: conversa na mesa ${meuN} com ${S.me.nome}`));
      b('#mt-dnv', () => chamar(m, meuN, '', cur));
      b('#mt-aus', () => confirmar(`Marcar a senha ${cur.num} como "não apareceu"? Ela fica na lista Não apareceram e você pode chamar de novo depois.`, () => marcar(m, cur, { status: 'ausente', ausenteEm: agora() }), 'Não apareceu'));
      b('#mt-dev', () => voltarFila(m, cur));
      $$('[data-mtn]', el).forEach(x => x.onclick = () => { MT.st.nota = +x.dataset.mtn; $$('[data-mtn]', el).forEach(y => { const on = y === x; y.classList.toggle('on', on); y.setAttribute('aria-checked', on); }); });
      const ob = $('#mt-obs', el); if (ob) ob.oninput = () => { MT.st.obs = ob.value; };
      $$('[data-mtd]', el).forEach(x => x.onclick = async () => { const r = x.dataset.mtd; try { await salvarNota(cur, MT.st); } catch (er) { return toast(msgErro(er), true); }
        if (r === 'pendente') { await marcar(m, cur, { status: 'concluido', resultado: 'pendente', fimEm: agora() }, `Mutirão ${m.titulo}: atendido na mesa ${meuN}, resultado para depois`); MT.st = null; return toast('Fica em "Sem resultado". Decida ainda hoje.'); }
        await ref(m.id).collection('fila').doc(cur.id).update({ fimEm: cur.fimEm || agora() }).catch(() => {}); decidirAgora(m, cur, r); });
    }
  }
  function vMutirao(el) {
    ouvir(); const m = MT.sel && ev(MT.sel);
    if (MT.sel && !m && MT.lista.length) MT.sel = null;
    if (m) return vEvento(el, m); vLista(el);
  }

  /* ================= tela do salão (TV) ================= */
  let audio = null;
  function bip() { try { audio = audio || new (window.AudioContext || window.webkitAudioContext)(); [[660, 0], [880, .22]].forEach(([f, t]) => { const o = audio.createOscillator(), g = audio.createGain(); o.frequency.value = f; o.connect(g); g.connect(audio.destination); g.gain.setValueAtTime(.0001, audio.currentTime + t); g.gain.exponentialRampToValueAtTime(.4, audio.currentTime + t + .02); g.gain.exponentialRampToValueAtTime(.0001, audio.currentTime + t + .2); o.start(audio.currentTime + t); o.stop(audio.currentTime + t + .22); }); } catch (e) { } }
  function falar(c) { try { if (!window.speechSynthesis) return; const u = new SpeechSynthesisUtterance(`Senha ${c.num}, mesa ${c.mesa}`); u.lang = 'pt-BR'; speechSynthesis.cancel(); speechSynthesis.speak(u); } catch (e) { } }
  async function abrirTV(m) {
    bip(); let qr = ''; try { qr = await qrDataURL(linkMut(m)); } catch (e) { }
    MT.tv = { mid: m.id, qr, ult: null, som: true }; const d = document.createElement('div'); d.id = 'mt27-tv'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-label', 'Tela do salão'); document.body.appendChild(d);
    try { if (d.requestFullscreen) d.requestFullscreen().catch(() => {}); } catch (e) { }
    pintarTV(true);
  }
  function fecharTV() { const d = $('#mt27-tv'); if (d) d.remove(); MT.tv = null; try { if (document.fullscreenElement) document.exitFullscreen(); } catch (e) { } }
  function pintarTV(primeira) {
    const d = $('#mt27-tv'), m = MT.tv && ev(MT.tv.mid); if (!d || !m) return;
    const ch = (m.chamadas || []).slice().reverse(), c = ch[0], chave = c ? c.num + '|' + c.mesa + '|' + c.em : '', novo = !primeira && chave && chave !== MT.tv.ult; MT.tv.ult = chave;
    d.innerHTML = `<div class="hd"><b>${esc(m.titulo)}</b><span>${esc(S.emp.nome || '')}</span><span class="sp"></span><button id="tv-s">${MT.tv.som ? 'Som ligado' : 'Som desligado'}</button><button id="tv-x">Fechar</button></div>
      <div class="cp"><div class="ag ${novo ? 'novo' : ''}" aria-live="assertive">${c ? `<span class="r">Senha</span><span class="s">${c.num}</span><span class="m">Mesa ${c.mesa}</span>` : '<span class="r">Aguardando a primeira chamada</span>'}</div>
        <div class="lt"><h3>Últimas chamadas</h3><ol>${ch.slice(1, 7).map(x => `<li><span>Senha ${x.num}</span><span>Mesa ${x.mesa}</span></li>`).join('') || '<li style="font-size:18px;font-weight:500"><span>Nenhuma ainda</span></li>'}</ol></div></div>
      <div class="rod">${MT.tv.qr && m.status === 'aberto' ? `<img src="${MT.tv.qr}" alt="QR code do mutirão">` : ''}<div><b>${(m.esperando || []).length} na fila</b><br><span style="color:#A9B8D9">${m.status === 'aberto' ? 'Ainda não pegou a senha? Aponte a câmera do celular para o QR code.' : m.status === 'encerrado' ? 'Inscrições encerradas.' : 'Inscrições fechadas no momento.'}</span></div><span class="sp"></span><span style="color:#A9B8D9">Pode esperar fora da sala: o celular avisa a sua vez.</span></div>`;
    $('#tv-x', d).onclick = fecharTV; $('#tv-s', d).onclick = () => { MT.tv.som = !MT.tv.som; pintarTV(true); };
    if (novo && MT.tv.som) { bip(); setTimeout(() => falar(c), 500); }
  }
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && MT.tv) fecharTV(); });

  /* ================= Minha loja (gerente) e menu ================= */
  function cartaoGerente(el) {
    if ($('#mt27-gl', el)) return; const l = MT.lista.filter(m => hojeDe(m) && m.status !== 'encerrado'); if (!l.length) return;
    const h = `<section class="panel" id="mt27-gl"><h2 style="margin-bottom:4px;display:flex;align-items:center;gap:8px">${ic('grupo', 20)} Mutirão de hoje</h2><p class="hint" style="margin:0 0 10px">Abra a sua mesa para chamar os candidatos da fila.</p>
      <div class="mt27-fl" style="display:grid;gap:8px">${l.map(m => `<div class="row" style="gap:10px;border:1px solid var(--line);border-radius:12px;padding:10px 12px"><div style="flex:1"><b>${esc(m.titulo)}</b><div class="hint">das ${esc(m.ini)} às ${esc(m.fim)} · ${(m.esperando || []).length} na fila</div></div><button class="btn sm" data-mtg="${esc(m.id)}">Abrir minha mesa</button></div>`).join('')}</div></section>`;
    const hero = $('.gl-hero', el); if (hero) hero.insertAdjacentHTML('afterend', h); else el.insertAdjacentHTML('afterbegin', h);
    $$('[data-mtg]', el).forEach(b => b.onclick = () => { MT.sel = b.dataset.mtg; go('mutirao'); });
  }
  if (typeof vGerente === 'function') { const _vg = vGerente; vGerente = function (el) { const r = _vg.apply(this, arguments); try { ouvir(); cartaoGerente(el); } catch (e) { console.warn(e); } return r; }; }
  try { if (!NAV.some(n => n[0] === 'mutirao')) { const i = NAV.findIndex(n => n[0] === 'ent'); NAV.splice(i > -1 ? i + 1 : NAV.length, 0, ['mutirao', 'Mutirão']); } ICONES.mutirao = ICO(IC.grupo); SUBT.mutirao = 'Contrate muita gente num dia: cartaz com QR code, senha e fila no celular do candidato e resultado no mesmo dia.'; } catch (e) { }
  { const _rd = render; render = function () { if (S.view === 'mutirao') { const el = $('#view'); if (!el) return; $('#t-view').textContent = 'Mutirão de contratação'; const sb = $('#t-sub'); if (sb) sb.textContent = SUBT.mutirao; try { vMutirao(el); } catch (e) { console.warn(e); el.innerHTML = '<div class="panel empty">Não foi possível abrir esta tela.</div>'; } return; } return _rd.apply(this, arguments); }; }
  setTimeout(() => { try { if (S.me && document.querySelector('.side .nav') && !document.querySelector('.side .nav button[data-v="mutirao"]') && typeof shell === 'function' && !ger()) shell(); } catch (e) { } }, 0);
  window.mutirao27 = { abrir: id => { MT.sel = id || null; go('mutirao'); }, novo: () => formMutirao() };
})();
