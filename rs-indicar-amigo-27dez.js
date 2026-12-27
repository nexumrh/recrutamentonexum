/* =====================================================================
   NEXUM Recrutamento: vagas abertas no Portal do Colaborador para indicar um amigo (27/12/2026, pedido da Wevellen)
   Usa a mesma conexão de Configurações > NEXUM RH da vaga interna (rs-ponte-rh-27dez.js).

   - Toda vaga aberta desta empresa aparece no Portal do Colaborador do NEXUM RH, em "Vagas e indicações",
     para os funcionários indicarem um amigo. Na janela da vaga há a opção "Funcionários podem indicar
     amigos pelo Portal" (vem marcada; desmarque para uma vaga que não deve aparecer).
   - Vaga de empresa cliente (seleção terceirizada) não vai para o Portal.
   - A vaga marcada como "Vaga interna" já aparece no Portal pela vaga interna; aqui ela não vai de novo.
   - A indicação chega em Vagas > Internos, com o nome, o WhatsApp e quem indicou. O andamento que o
     recrutador marca volta para o funcionário no Portal. O NEXUM RH marca "contratado" quando o amigo
     é admitido, e calcula o bônus se a empresa ligar o bônus no RH.
   No NEXUM RH a vaga fica em vagas/rs_<empresa>_<vaga>_ind, o mesmo formato e a mesma regra da vaga interna
   (bloco rsPonte da COLAR-TUDO, item 2). Nada novo para colar.
   Para voltar como era: apague a linha <script src="rs-indicar-amigo-27dez.js..."> do index.html.
   As vagas já publicadas continuam no Portal até o RH fechar: antes de apagar a linha, desmarque a opção
   nas vagas (ela fecha no Portal) ou feche as vagas.
   ===================================================================== */
(function () {
  'use strict';
  if (window.__rsIndic27 || typeof S === 'undefined' || typeof formVaga !== 'function') return;
  window.__rsIndic27 = true;
  const eng = e => { try { self.__eng && self.__eng(e); } catch (x) { /* nada */ } };
  const ligado = () => !!(S.rh && S.rh.tid && S.rh.token);
  const ed = () => typeof ehEditor === 'function' && ehEditor();
  const agoraIso = () => (typeof agora === 'function' ? agora() : new Date().toISOString());
  async function sha(s) { const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)); return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join(''); }
  const PR = () => window.rsPonteRH || {};
  // a vaga vai para o Portal para indicação? (padrão: sim)
  const indicavel = v => v && v.indicFunc !== false && !v.clienteId && !v.interna;
  const idInd = v => (PR().idRH ? PR().idRH(v) : ('rs_' + (S.eid + '_' + v.id).replace(/[^A-Za-z0-9_-]/g, '')).slice(0, 143)).slice(0, 141) + '_ind';

  /* ---------- opção na janela da vaga ---------- */
  if (typeof extraVaga17 === 'function') {
    const _ev = extraVaga17;
    extraVaga17 = function (m) { // eslint-disable-line no-global-assign
      const r = _ev.apply(this, arguments) || {};
      try { const c = m && m.querySelector('#ia27-ind'); if (c) r.indicFunc = !!c.checked; } catch (e) { eng(e); }
      return r;
    };
  }
  { const _fv = formVaga; formVaga = function (v) { // eslint-disable-line no-global-assign
    const r = _fv.apply(this, arguments);
    try {
      const m = document.querySelector('#modal-root .modal');
      if (m && !m.querySelector('#ia27-ind')) {
        const ref = m.querySelector('#pr27-int') ? m.querySelector('#pr27-int').closest('.fld') : (m.querySelector('#v-st') ? m.querySelector('#v-st').closest('.fld') : null);
        if (ref) ref.insertAdjacentHTML('afterend', `<div class="fld full"><label class="row" style="gap:8px;align-items:flex-start;cursor:pointer"><input type="checkbox" id="ia27-ind" ${v && v.indicFunc === false ? '' : 'checked'} style="margin-top:3px"><span><b>Funcionários podem indicar amigos pelo Portal</b><span class="hint" style="display:block">${ligado() ? 'Com a vaga aberta, ela aparece no Portal do Colaborador do NEXUM RH para os funcionários indicarem alguém. A indicação chega em Vagas &gt; Internos. Vaga de empresa cliente não aparece.' : 'Para aparecer no Portal do Colaborador, conecte o NEXUM RH em Configurações &gt; NEXUM RH.'}</span></span></label></div>`);
      }
    } catch (e) { eng(e); }
    return r;
  }; }

  /* ---------- publica no NEXUM RH ---------- */
  const SINC = { rodando: false, tm: null, semRegra: false, ult: '' };
  function docInd(v) {
    const base = PR().docRH ? PR().docRH(Object.assign({}, v, { interna: true })) : null;
    if (!base) return null;
    const st = indicavel(v) ? (v.status === 'aberta' ? 'aberta' : v.status === 'pausada' ? 'pausada' : 'fechada') : 'fechada';
    return Object.assign(base, { id: idInd(v), status: st });
  }
  const assin = d => [d.status, d.titulo, d.depto, d.local, d.loja, d.salario, d.desc, d.contrato, d.prazo].join('|');
  async function sincIndic() {
    if (SINC.rodando || !ed() || !ligado() || !S.eid || !S.d || !Array.isArray(S.d.vagas)) return;
    // as que estão no Portal ou deveriam estar
    const l = S.d.vagas.filter(v => (indicavel(v) && v.status === 'aberta') || (v.rhInd && v.rhInd.st !== 'fechada'));
    if (!l.length) return;
    SINC.rodando = true;
    try {
      if (!(typeof supConectar === 'function' && await supConectar())) return;
      // a vaga aberta é pública no site de vagas: guarda só um código do NEXUM RH, não o código da empresa
      const tH = (await sha('nx-rh|' + S.rh.tid)).slice(0, 12);
      for (const v of l) {
        const d = docInd(v); if (!d) continue;
        const h = await sha(assin(d));
        if (v.rhInd && v.rhInd.h === h && v.rhInd.t === tH) continue;
        const ms = Date.now(), sig = await sha([S.rh.token, d.id, String(ms), d.status, d.titulo, d.desc, d.local].join('|'));
        try {
          await SUP.db.doc(`tenants/${S.rh.tid}/vagas/${d.id}`).set({ ...d, em: agoraIso(), ms, sig });
          await sub(S.eid, 'vagas').doc(v.id).update({ rhInd: { h, t: tH, st: d.status, em: agoraIso() } });
          if (d.status === 'aberta' && !(v.rhInd && v.rhInd.st === 'aberta') && typeof log === 'function') log(`Publicou a vaga ${v.titulo} no Portal do Colaborador para indicação de amigos`);
          SINC.semRegra = false;
        } catch (e) { SINC.semRegra = e && e.code === 'permission-denied'; eng(e); break; }
      }
    } catch (e) { eng(e); } finally { SINC.rodando = false; }
  }
  setInterval(() => {
    try {
      if (!S.eid || !S.d || !Array.isArray(S.d.vagas)) return;
      const k = S.eid + '|' + (S.rh && S.rh.tid) + '|' + S.d.vagas.map(v => v.id + ':' + v.status + ':' + (v.interna ? 1 : 0) + ':' + (v.indicFunc === false ? 0 : 1) + ':' + (v.clienteId ? 1 : 0) + ':' + (v.atualizadoEm || '') + ':' + ((v.rhInd || {}).h || '')).join(',');
      if (k !== SINC.ult) { SINC.ult = k; clearTimeout(SINC.tm); SINC.tm = setTimeout(sincIndic, 2500); }
    } catch (e) { eng(e); }
  }, 3000);
  window.rsIndicAmigo27 = { sincIndic, docInd, idInd, indicavel, estado: () => ({ semRegra: SINC.semRegra }) };
})();
