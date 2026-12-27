/* =====================================================================
   Portal do candidato · pedido sobre meus dados (LGPD) (27/12/2026)
   Pedido da Wevellen ("Pedidos de LGPD"): quando o candidato pede uma cópia
   dos dados ou a exclusão, o pedido entra numa fila com prazo de 15 dias e
   fica registrado do começo ao fim.
   - Em Meu perfil > Conta e privacidade aparece "Pedido sobre meus dados".
     Serve para o que o candidato não faz sozinho: receber o que a empresa
     registrou (avaliações, entrevistas, anotações), apagar isso, corrigir um
     dado ou saber com quem os dados foram compartilhados.
   - O pedido vai para a NEXUM (projeto nexum-30044, coleção lgpdPedidos, com
     o login anônimo que o Portal já usa para a IA). A NEXUM acompanha o prazo
     no Painel do Dono > Pedidos de LGPD e responde no e-mail informado.
   - Só funciona depois de colar a regra (PARTES-27-dez-uso-lgpd-teste-termos,
     item 2). Antes disso, a janela avisa e indica o suporte; "Baixar meus
     dados" e "Excluir minha conta" continuam funcionando como antes.
   Para voltar: tirar a linha <script src="rs-lgpd-cand-27dez.js"> do rs_candidato.html.
   ===================================================================== */
(function () {
  'use strict';
  if (window.__rsLgpd27) return;
  window.__rsLgpd27 = 1;
  const CFG = { apiKey: 'AIzaSyDdcLJdO2qnmiGsR1EsKFu-uJfs4FRNvA4', authDomain: 'nexum-30044.firebaseapp.com', projectId: 'nexum-30044', storageBucket: 'nexum-30044.firebasestorage.app', messagingSenderId: '988792881104', appId: '1:988792881104:web:c0517c2b62b6e9f14603d5' };
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const ICO = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="vertical-align:-3px;margin-right:4px"><path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6z"/><path d="M9 12l2 2 4-4"/></svg>';
  const TIPOS = [
    ['copia', 'Receber a cópia completa, com o que a empresa registrou sobre mim'],
    ['exclusao', 'Apagar o que a empresa registrou sobre mim (avaliações, entrevistas e anotações)'],
    ['correcao', 'Corrigir um dado errado'],
    ['informacao', 'Saber com quem meus dados foram compartilhados'],
    ['revogacao', 'Retirar uma autorização que dei'],
    ['outro', 'Outro pedido sobre meus dados']
  ];
  const ok = f => { try { return f(); } catch (e) { return undefined; } };

  async function app() {
    const ap = firebase.apps.find(a => a.name === 'nexum-suporte') || firebase.initializeApp(CFG, 'nexum-suporte');
    const au = ap.auth(); if (!au.currentUser) await au.signInAnonymously();
    return ap.firestore();
  }
  function abrir() {
    const PP = ok(() => (typeof P !== 'undefined' ? P : null)) || {}, p = PP.perfil || {}, u = PP.user || {};
    const email = String(p.email || u.email || ''), nome = String(p.nome || '');
    const empresa = ok(() => PP.emp && PP.emp.nome) || '';
    modal('Pedido sobre meus dados', `
      <p style="margin-top:0">Pela Lei Geral de Proteção de Dados você pode receber, corrigir ou apagar os seus dados. O que dá para fazer sozinho já está nesta tela: <b>Baixar meus dados</b> e <b>Excluir minha conta</b>. Use este pedido para o resto.</p>
      <div class="fld"><label for="lg27c-t">O que você quer?</label><select class="inp" id="lg27c-t">${TIPOS.map(([v, t]) => `<option value="${v}">${esc(t)}</option>`).join('')}</select></div>
      <div class="fld"><label for="lg27c-x">Explique</label><textarea class="inp" id="lg27c-x" rows="3" maxlength="1000"></textarea></div>
      <div class="fld"><label for="lg27c-n">Seu nome</label><input class="inp" id="lg27c-n" maxlength="120" value="${esc(nome)}"></div>
      <div class="fld"><label for="lg27c-e">E-mail para a resposta</label><input class="inp" id="lg27c-e" type="email" maxlength="160" value="${esc(email)}"></div>
      <p class="note">A resposta chega neste e-mail em até 15 dias.${empresa ? ` O pedido vale para os seus dados na ${esc(empresa)}.` : ''}</p>`, {
      foot: '<button class="btn sec" data-close>Cancelar</button><button class="btn" id="lg27c-ok">Enviar o pedido</button>',
      onMount: m => {
        m.querySelector('#lg27c-ok').onclick = async function () {
          const v = id => m.querySelector(id).value.trim();
          const texto = v('#lg27c-x'), n = v('#lg27c-n'), em = v('#lg27c-e');
          if (texto.length < 5) return toast('Explique o pedido.', true);
          if (n.length < 3) return toast('Escreva seu nome.', true);
          if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em)) return toast('Escreva um e-mail válido para a resposta.', true);
          this.disabled = true;
          try {
            const db = await app(), ref = db.collection('lgpdPedidos').doc(), protocolo = ref.id.slice(0, 8).toUpperCase();
            await ref.set({ id: ref.id, origem: 'recrutamento', tipo: v('#lg27c-t'), nome: n.slice(0, 120), email: em.slice(0, 160), texto: texto.slice(0, 1000),
              eid: String(ok(() => (typeof EID !== 'undefined' ? EID : '')) || '').slice(0, 80), empresaNome: String(empresa).slice(0, 120), status: 'novo', recebidoEm: firebase.firestore.FieldValue.serverTimestamp(), protocolo, idioma: String(document.documentElement.lang || 'pt').slice(0, 5) });
            closeModal();
            modal('Pedido enviado', `<p style="margin-top:0">Recebemos o seu pedido. Protocolo <b>${protocolo}</b>.</p><p>A resposta chega em <b>${esc(em)}</b> em até 15 dias. Guarde o protocolo caso precise falar com o suporte.</p>`, { size: 'sm', foot: '<button class="btn" data-close>Entendi</button>' });
          } catch (e) {
            this.disabled = false;
            toast('Não foi possível enviar o pedido agora. Tente de novo mais tarde ou fale com o suporte informado no sistema.', true);
          }
        };
      }
    });
  }
  function por() {
    document.querySelectorAll('#pf-x').forEach(x => {
      if (x.parentNode.querySelector('[data-lg27c]')) return;
      const b = document.createElement('button');
      b.className = 'btn sec'; b.type = 'button'; b.dataset.lg27c = '1'; b.innerHTML = ICO + 'Pedido sobre meus dados';
      b.onclick = abrir;
      x.parentNode.insertBefore(b, x);
    });
  }
  new MutationObserver(() => ok(por)).observe(document.body, { childList: true, subtree: true });
  ok(por);
  window.rsLgpdCand27 = { abrir };
})();
