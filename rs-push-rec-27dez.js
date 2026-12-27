/* =====================================================================
   Recrutamento: avisos no celular do candidato (27/12/2026)
   Quando alguém da equipe, nesta tela, muda a etapa de uma candidatura, manda
   um teste ou marca (ou remarca) uma entrevista, este arquivo pede ao servidor
   do NEXUM para avisar o candidato no celular. Só vale para mudanças feitas
   aqui (as que ainda estão sendo gravadas por este navegador), então duas abas
   abertas não mandam o aviso duas vezes. O servidor confere tudo no banco e
   monta o texto; esta tela não manda texto nenhum.
   Precisa do servidor nexumrh com as rotas /api/rs/push (pacote COLAR-TUDO v18,
   item 1) e do segredo RS_SERVICE_ACCOUNT. Sem isso, nada muda nesta tela.
   Para voltar como era: apague a linha <script src="rs-push-rec-27dez.js..."> do index.html.
   ===================================================================== */
(function () {
  'use strict';
  if (typeof S === 'undefined' || typeof sub !== 'function') return;
  const SRV = 'https://nexumrh.wevellenerrera21.workers.dev/api/rs/push/aviso';
  let eidAtual = null, des = [], antes = new Map(), entAntes = new Map(), prontoA = false, prontoE = false;
  const recente = new Map(); // appId -> hora do último aviso de teste ou entrevista (a mudança de etapa que vem junto não avisa de novo)
  const pendentes = new Map(); // appId -> timer do aviso de etapa (espera para ver se veio junto um teste ou uma entrevista)
  const naoTeste = a => (a.testes || []).filter(t => t && !t.respondidoEm).length;
  const etapaDe = a => a.desistiu && !['aprovado', 'reprovado'].includes(a.etapa) ? 'desistiu' : a.etapa;
  async function avisar(dados) {
    try {
      const u = (typeof auth !== 'undefined' && auth.currentUser) || null; if (!u) return;
      const r = await fetch(SRV, { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + await u.getIdToken() }, body: JSON.stringify({ eid: eidAtual, ...dados }) });
      if (!r.ok && r.status !== 404) console.info('aviso ao candidato:', r.status);
    } catch (e) { /* sem internet ou servidor sem as rotas: a tela segue igual */ }
  }
  function etapaDepois(appId) {
    if (Date.now() - (recente.get(appId) || 0) < 8000) return;
    clearTimeout(pendentes.get(appId));
    pendentes.set(appId, setTimeout(() => { pendentes.delete(appId); avisar({ appId, tipo: 'etapa' }); }, 2500));
  }
  const cancelarEtapa = appId => { clearTimeout(pendentes.get(appId)); pendentes.delete(appId); recente.set(appId, Date.now()); };
  function ouvirApps(q) {
    const mudou = prontoA ? q.docChanges() : [];
    for (const c of mudou) {
      const id = c.doc.id, a = c.doc.data() || {}, ant = antes.get(id);
      if (c.type === 'removed' || !c.doc.metadata.hasPendingWrites || !a.candUid || a.anonimizado) continue;
      if (ant) {
        if (naoTeste(a) > naoTeste(ant)) { cancelarEtapa(id); avisar({ appId: id, tipo: 'teste' }); a.__teste = 1; }
        const e0 = etapaDe(ant), e1 = etapaDe(a);
        if (e1 && e1 !== e0 && e1 !== 'inscrito' && e1 !== 'desistiu' && !a.__teste) etapaDepois(id);
      }
    }
    antes = new Map(q.docs.map(d => [d.id, d.data() || {}])); prontoA = true;
  }
  function ouvirEnts(q) {
    const mudou = prontoE ? q.docChanges() : [];
    for (const c of mudou) {
      const e = c.doc.data() || {}, ant = entAntes.get(c.doc.id);
      if (c.type === 'removed' || !c.doc.metadata.hasPendingWrites || e.status !== 'agendada' || !e.appId || !e.candUid) continue;
      if (!ant || ant.status !== 'agendada' || ant.inicio !== e.inicio) { cancelarEtapa(e.appId); avisar({ appId: e.appId, tipo: 'entrevista', entId: c.doc.id }); }
    }
    entAntes = new Map(q.docs.map(d => [d.id, d.data() || {}])); prontoE = true;
  }
  function ligar() {
    des.forEach(f => { try { f(); } catch (e) { } }); des = []; antes = new Map(); entAntes = new Map(); prontoA = prontoE = false;
    if (!eidAtual) return;
    try {
      des.push(sub(eidAtual, 'apps').onSnapshot(ouvirApps, () => { }));
      des.push(sub(eidAtual, 'entrevistas').onSnapshot(ouvirEnts, () => { }));
    } catch (e) { }
  }
  setInterval(() => { const e = S.user && S.me ? S.eid : null; if (e !== eidAtual) { eidAtual = e; ligar(); } }, 1500);
})();
