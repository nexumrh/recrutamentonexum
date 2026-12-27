/* =====================================================================
   NEXUM Recrutamento: testes prontos por cargo (27/12/2026)
   Biblioteca de testes já montados para os cargos da loja de celulares:
   vendedor(a) de celular, operador(a) de caixa, técnico(a) de assistência,
   estoquista e gerente de loja. Para cada cargo há uma triagem curta (vai na
   inscrição da vaga) e um teste completo com tempo (enviado depois da triagem).
   O recrutador vê as perguntas, ajusta se quiser e usa: o teste entra em
   Questionários e pode ir direto para a inscrição de uma vaga.
   Aparece em Questionários (botão "Testes por cargo") e na janela Enviar teste.
   Para voltar como era: apague a linha <script src="rs-testes-cargo-27dez.js..."> do index.html.
   ===================================================================== */
(function () {
  'use strict';
  if (typeof S === 'undefined' || typeof render !== 'function' || typeof modal !== 'function' || typeof formQuest !== 'function') return;
  const SV = (d, w = 18) => `<svg viewBox="0 0 24 24" width="${w}" height="${w}" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const IC = {
    livro: '<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M4 19V5M8 7h7M8 11h5"/>',
    vendas: '<rect x="7" y="2.5" width="10" height="19" rx="2.2"/><path d="M11 18.5h2"/>',
    caixa: '<rect x="3" y="6" width="18" height="13" rx="2"/><path d="M3 10h18M7 15h3"/>',
    tecnico: '<path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.6 2.6-2.4-.6-.6-2.4z"/>',
    estoque: '<path d="M3 8l9-5 9 5v8l-9 5-9-5z"/><path d="M3 8l9 5 9-5M12 13v8"/>',
    gerente: '<circle cx="12" cy="7.5" r="3.5"/><path d="M5 21a7 7 0 0 1 14 0"/><path d="M12 14.5l1.2 2.2-1.2 3.3-1.2-3.3z"/>',
    ok: '<path d="M20 6 9 17l-5-5"/>', olho: '<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    editar: '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>', relogio: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'
  };
  const ic = (k, w) => SV(IC[k] || '', w);
  const ed = () => typeof ehEditor === 'function' && ehEditor();

  /* Pergunta: [texto, opções ou null, índice(s) certo(s) ou null, tipo, peso, eliminatória] */
  const P = (texto, opcoes, certa, tipo, peso, elim) => ({ texto, opcoes, certa, tipo, peso, elim });
  const CARGOS = [
    { k: 'vendedor', nome: 'Vendedor(a) de celular', ic: 'vendas', area: 'Vendas', testes: [
      { k: 'vendedor-tri', tipo: 'triagem', titulo: 'Triagem: vendedor(a) de celular', d: 'Disponibilidade, experiência e duas situações de venda. Vai na inscrição.', tempoMin: 0, notaMin: 60, instrucoes: 'Responda com sinceridade. Leva cerca de 3 minutos.', p: [
        P('Você tem disponibilidade para trabalhar aos sábados e em datas de promoção, como Black Friday e Natal?', null, 0, 'simnao', 1, true),
        P('Quanto tempo de experiência você tem com vendas ou atendimento ao público?', ['Nenhuma', 'Menos de 6 meses', 'De 6 meses a 2 anos', 'Mais de 2 anos'], null, 'unica', 1),
        P('O cliente diz que achou o mesmo celular mais barato na internet. O que você faz?', ['Digo que não posso fazer nada', 'Mostro o que ele ganha comprando na loja (garantia, troca, configuração na hora) e vejo com o gerente se há alguma condição', 'Dou desconto por conta própria para não perder a venda', 'Falo mal do site'], 1, 'unica', 2),
        P('Quais destas atitudes ajudam a fechar uma venda?', ['Perguntar como o cliente vai usar o aparelho', 'Oferecer capa e película que combinam com o modelo', 'Apressar o cliente para decidir logo', 'Explicar as formas de pagamento e parcelamento'], [0, 1, 3], 'varias', 2),
        P('Conte uma venda ou um atendimento de que você se orgulha. O que você fez?', null, null, 'longa', 2)] },
      { k: 'vendedor-teste', tipo: 'teste', titulo: 'Teste: vendas de celulares e acessórios', d: '10 perguntas de produto e de venda, com tempo de 12 minutos e nota automática.', tempoMin: 12, notaMin: 70, instrucoes: 'Teste com tempo de 12 minutos. Leia cada pergunta com calma e não feche a janela depois de começar.', p: [
        P('O que significa um celular ter 128 GB?', ['Memória RAM', 'Espaço para guardar fotos, vídeos e aplicativos', 'Tamanho da tela', 'Duração da bateria'], 1, 'unica', 1),
        P('O cliente reclama que o celular dele fica lento com muitos aplicativos abertos. Qual característica do aparelho novo você destaca?', ['Mais memória RAM', 'Tela maior', 'Mais megapixels na câmera', 'Cor diferente'], 0, 'unica', 1),
        P('O que é o IMEI do celular?', ['A senha do Wi-Fi', 'O número que identifica cada aparelho', 'O número do chip', 'A versão do sistema'], 1, 'unica', 1),
        P('Um celular 5G funciona normalmente onde só tem 4G?', null, 0, 'simnao', 1),
        P('O cliente comprou um celular de R$ 1.800. Qual oferta faz mais sentido logo depois de fechar?', ['Outro celular igual', 'Capa, película e um carregador original ou de marca confiável', 'Nada, para não incomodar', 'Um fone de R$ 2.000'], 1, 'unica', 1),
        P('Quais informações você deve passar ao cliente sobre a garantia?', ['O prazo da garantia', 'O que a garantia não cobre, como queda e contato com água', 'Onde levar se der defeito', 'Que a garantia vale para qualquer coisa'], [0, 1, 2], 'varias', 2),
        P('Um celular de R$ 1.500 em 10 vezes sem juros. Quanto fica cada parcela?', ['R$ 150,00', 'R$ 140,00', 'R$ 165,00', 'R$ 105,00'], 0, 'unica', 1),
        P('O cliente quer um celular "com câmera boa para foto de noite". O que você faz primeiro?', ['Mostro o mais caro da loja', 'Pergunto o orçamento e mostro dois ou três modelos com boa câmera noturna, comparando', 'Digo que todos são iguais', 'Peço para ele pesquisar na internet'], 1, 'unica', 1),
        P('Chegaram três clientes ao mesmo tempo e você está sozinho no balcão. O que faz?', ['Atendo um e ignoro os outros', 'Cumprimento todos, aviso que já atendo e sigo a ordem de chegada', 'Peço para voltarem depois', 'Atendo primeiro quem parece que vai gastar mais'], 1, 'unica', 1),
        P('O cliente quer passar os contatos, fotos e o WhatsApp do celular antigo para o novo. Explique em poucas palavras como você ajudaria.', null, null, 'curta', 1)] }] },
    { k: 'caixa', nome: 'Operador(a) de caixa', ic: 'caixa', area: 'Caixa', testes: [
      { k: 'caixa-tri', tipo: 'triagem', titulo: 'Triagem: operador(a) de caixa', d: 'Disponibilidade, experiência com caixa, uma conta de troco e conduta. Vai na inscrição.', tempoMin: 0, notaMin: 60, instrucoes: 'Responda com sinceridade. Leva cerca de 3 minutos. Pode usar a calculadora do celular.', p: [
        P('Você tem disponibilidade para trabalhar aos sábados?', null, 0, 'simnao', 1, true),
        P('Você já trabalhou com caixa, PDV ou recebimento de dinheiro?', ['Nunca', 'Sim, menos de 1 ano', 'Sim, mais de 1 ano'], null, 'unica', 1),
        P('Compra de R$ 37,50 paga com uma nota de R$ 50,00. Quanto é o troco?', ['R$ 12,50', 'R$ 13,50', 'R$ 12,00', 'R$ 22,50'], 0, 'unica', 2),
        P('No fim do dia, o caixa tem R$ 20,00 a menos. O que você faz?', ['Completo com o meu dinheiro e não conto a ninguém', 'Confiro os lançamentos e comprovantes e aviso o responsável', 'Deixo para resolver amanhã', 'Tiro de outro caixa'], 1, 'unica', 2, true),
        P('Conte como você lidaria com um cliente que está com pressa e reclamando da fila.', null, null, 'longa', 1)] },
      { k: 'caixa-teste', tipo: 'teste', titulo: 'Teste: caixa, troco e pagamentos', d: '9 contas e situações reais de caixa, com 12 minutos e nota automática.', tempoMin: 12, notaMin: 70, instrucoes: 'Situações reais do caixa: troco, desconto, parcelas, Pix e fechamento. Pode usar a calculadora do celular. Tempo: 12 minutos.', p: [
        P('Quanto é 10% de desconto em R$ 240,00?', ['R$ 2,40', 'R$ 24,00', 'R$ 20,40', 'R$ 216,00'], 1, 'unica', 1),
        P('Uma capa de R$ 49,90 e uma película de R$ 29,90. O cliente paga com R$ 100,00. Qual o troco?', ['R$ 20,20', 'R$ 21,20', 'R$ 19,80', 'R$ 20,80'], 0, 'unica', 1),
        P('Uma compra de R$ 600,00 em 4 parcelas iguais sem juros. Qual o valor de cada parcela?', ['R$ 150,00', 'R$ 160,00', 'R$ 140,00', 'R$ 120,00'], 0, 'unica', 1),
        P('O cliente diz que fez o Pix, mas o pagamento ainda não apareceu no sistema da loja. O que você faz?', ['Libero a mercadoria só pelo print da tela', 'Aguardo o pagamento cair no extrato ou no sistema da loja antes de liberar', 'Peço para ele fazer outro Pix', 'Cancelo a venda na hora'], 1, 'unica', 2, true),
        P('O cliente pede para não emitir a nota fiscal em troca de desconto. Qual a resposta certa?', ['Aceito para agradar o cliente', 'Explico com educação que a nota sempre é emitida', 'Dou o desconto e emito depois', 'Peço para ele voltar outro dia'], 1, 'unica', 1, true),
        P('No cartão de crédito, o que você confere antes de entregar o comprovante ao cliente?', ['Se o valor e o número de parcelas estão certos', 'Se a transação foi aprovada', 'A cor do cartão', 'Se o cliente tem outro cartão'], [0, 1], 'varias', 1),
        P('Abertura do caixa com R$ 150,00 de troco. Vendas em dinheiro do dia: R$ 1.230,00. Quanto deve ter em dinheiro no fechamento?', ['R$ 1.230,00', 'R$ 1.380,00', 'R$ 1.080,00', 'R$ 1.330,00'], 1, 'unica', 2),
        P('O cliente quer trocar um produto sem o comprovante e fora do prazo. O que você faz?', ['Troco para não ter discussão', 'Explico a política de trocas e chamo o gerente para avaliar', 'Digo que não é problema meu', 'Peço para ele comprar outro'], 1, 'unica', 1),
        P('Um cliente nervoso começa a gritar porque o cartão dele foi recusado três vezes. Como você agiria?', null, null, 'curta', 1)] }] },
    { k: 'tecnico', nome: 'Técnico(a) de assistência', ic: 'tecnico', area: 'Assistência técnica', testes: [
      { k: 'tecnico-tri', tipo: 'triagem', titulo: 'Triagem: técnico(a) de assistência de celular', d: 'Experiência com reparo, serviços que sabe fazer e uma pergunta de procedimento. Vai na inscrição.', tempoMin: 0, notaMin: 60, instrucoes: 'Perguntas sobre a sua experiência com manutenção de celulares. Leva cerca de 3 minutos.', p: [
        P('Quanto tempo de experiência você tem com manutenção de celulares?', ['Nenhuma', 'Menos de 1 ano', 'De 1 a 3 anos', 'Mais de 3 anos'], null, 'unica', 1),
        P('Quais destes serviços você já faz sozinho(a)?', ['Troca de tela', 'Troca de bateria', 'Troca de conector de carga', 'Reparo em placa (microsolda)', 'Atualização e restauração de sistema'], null, 'varias', 1),
        P('Antes de abrir o aparelho do cliente, o que deve ser feito?', ['Anotar com o cliente o estado do aparelho, os defeitos e o que funciona', 'Abrir direto para ganhar tempo', 'Formatar o aparelho', 'Tirar o chip e pronto'], 0, 'unica', 2),
        P('Você tem ferramentas próprias (chaves, espátulas, soprador, estação de solda)?', null, null, 'simnao', 1),
        P('Conte um conserto difícil que você resolveu. Qual era o defeito e o que você fez?', null, null, 'longa', 2)] },
      { k: 'tecnico-teste', tipo: 'teste', titulo: 'Teste: diagnóstico e reparo de celulares', d: '10 perguntas de diagnóstico, segurança e atendimento, com 15 minutos e nota automática.', tempoMin: 15, notaMin: 70, instrucoes: 'Perguntas práticas do dia a dia da assistência. Tempo: 15 minutos.', p: [
        P('O celular não carrega. Qual a primeira coisa a testar?', ['Trocar a placa', 'Testar outro cabo e carregador e limpar o conector', 'Trocar a tela', 'Trocar a bateria direto'], 1, 'unica', 1),
        P('Bateria estufada: qual o procedimento correto?', ['Furar para tirar o ar', 'Retirar com cuidado, sem perfurar, e descartar em local adequado', 'Colocar de volta e fechar', 'Aquecer até voltar ao normal'], 1, 'unica', 1, true),
        P('O aparelho caiu na água. O que nunca se deve fazer?', ['Ligar para testar se funciona', 'Desligar e abrir para secar e limpar', 'Tirar o chip e o cartão de memória', 'Desconectar a bateria'], 0, 'unica', 1),
        P('Tela trocada, mas o toque não responde em uma parte. Qual a causa mais provável?', ['Defeito na peça nova ou flex mal encaixado', 'Sistema desatualizado', 'Chip com defeito', 'Bateria fraca'], 0, 'unica', 1),
        P('O celular liga, mas reinicia sozinho o tempo todo. Quais testes fazem sentido?', ['Testar com outra bateria', 'Ver se o problema continua no modo de segurança', 'Verificar sinais de oxidação na placa', 'Trocar a tela sem testar'], [0, 1, 2], 'varias', 2),
        P('Para que serve a pulseira antiestática?', ['Para não riscar o aparelho', 'Para evitar que a eletricidade do corpo danifique componentes', 'Para segurar o aparelho', 'Não serve para nada'], 1, 'unica', 1),
        P('O cliente pede para você olhar as fotos dele para "conferir se está tudo lá". O certo é:', ['Olhar tudo com calma', 'Pedir que o próprio cliente confira, sem mexer nos dados pessoais dele', 'Copiar as fotos para um pendrive da loja', 'Apagar tudo e restaurar'], 1, 'unica', 1, true),
        P('O orçamento ficou mais caro do que foi passado ao cliente depois de abrir o aparelho. O que fazer?', ['Fazer o serviço e cobrar a diferença na entrega', 'Ligar para o cliente, explicar e só seguir com a autorização dele', 'Fazer de graça a diferença', 'Devolver sem falar nada'], 1, 'unica', 1),
        P('Depois do conserto, o que você testa antes de entregar?', ['Tela e toque', 'Câmeras, áudio e microfone', 'Carga e sinal', 'Só se o aparelho liga'], [0, 1, 2], 'varias', 1),
        P('Explique em poucas palavras como você faria a troca de bateria de um celular com tampa traseira colada.', null, null, 'curta', 1)] }] },
    { k: 'estoque', nome: 'Estoquista', ic: 'estoque', area: 'Estoque', testes: [
      { k: 'estoque-tri', tipo: 'triagem', titulo: 'Triagem: estoquista', d: 'Disponibilidade, experiência com estoque e uma conferência simples. Vai na inscrição.', tempoMin: 0, notaMin: 60, instrucoes: 'Responda com sinceridade. Leva cerca de 3 minutos.', p: [
        P('Você tem disponibilidade para trabalhar aos sábados e em dias de inventário?', null, 0, 'simnao', 1, true),
        P('Você já trabalhou com estoque, recebimento de mercadoria ou almoxarifado?', ['Nunca', 'Sim, menos de 1 ano', 'Sim, mais de 1 ano'], null, 'unica', 1),
        P('A nota fiscal diz 20 capas e chegaram 18. O que você faz?', ['Recebo assim mesmo e não falo nada', 'Anoto a diferença na nota ou no sistema e aviso o responsável antes de assinar', 'Devolvo a caixa inteira sem avisar', 'Escondo as 18 até chegar o resto'], 1, 'unica', 2),
        P('Você sabe usar planilha ou sistema de estoque no computador?', ['Não', 'O básico', 'Sim, uso bem'], null, 'unica', 1),
        P('Conte como você organizaria uma prateleira com muitos modelos de capa diferentes.', null, null, 'longa', 1)] },
      { k: 'estoque-teste', tipo: 'teste', titulo: 'Teste: estoque, recebimento e conferência', d: '9 situações de recebimento, contagem e organização, com 12 minutos e nota automática.', tempoMin: 12, notaMin: 70, instrucoes: 'Situações reais de recebimento, contagem e organização. Pode usar a calculadora do celular. Tempo: 12 minutos.', p: [
        P('Na conferência de celulares, o que você confere em cada aparelho além do modelo?', ['O IMEI ou número de série, comparando com a nota', 'A cor e a memória', 'Se a caixa está lacrada e sem avaria', 'O preço de venda'], [0, 1, 2], 'varias', 2),
        P('O que quer dizer "primeiro que entra, primeiro que sai"?', ['Vender primeiro o que chegou antes', 'Guardar no fundo o que chegou antes', 'Vender primeiro o mais caro', 'Contar primeiro o que é menor'], 0, 'unica', 1),
        P('O sistema mostra 35 películas e na contagem você achou 31. O que faz?', ['Ajusto o sistema para 31 sem avisar', 'Conto de novo, procuro em outros lugares e registro a diferença para o responsável', 'Deixo como está', 'Coloco no sistema 35'], 1, 'unica', 2),
        P('Uma caixa com 12 capas custa R$ 180,00. Qual o custo de cada capa?', ['R$ 15,00', 'R$ 18,00', 'R$ 12,00', 'R$ 16,00'], 0, 'unica', 1),
        P('Chegou um aparelho com a caixa amassada e o lacre rompido. O certo é:', ['Guardar no estoque normalmente', 'Registrar a avaria na hora, fotografar e avisar antes de aceitar', 'Abrir e usar como mostruário', 'Trocar a caixa por outra'], 1, 'unica', 1),
        P('Onde guardar celulares e itens de mais valor?', ['No balcão, perto da entrada', 'Em local trancado e com acesso controlado', 'Em qualquer prateleira', 'No carro do estoquista'], 1, 'unica', 1, true),
        P('Uma prateleira tem 6 fileiras com 14 capas em cada. Quantas capas há na prateleira?', ['84', '74', '90', '20'], 0, 'unica', 1),
        P('O que ajuda a achar rápido um produto no estoque?', ['Etiquetar prateleiras por tipo e modelo', 'Manter o sistema atualizado a cada entrada e saída', 'Guardar onde tiver espaço', 'Separar acessórios por marca e modelo de aparelho'], [0, 1, 3], 'varias', 1),
        P('Explique em poucas palavras como você faria a contagem do estoque de acessórios numa segunda de manhã, antes de a loja abrir.', null, null, 'curta', 1)] }] },
    { k: 'gerente', nome: 'Gerente de loja', ic: 'gerente', area: 'Gestão', testes: [
      { k: 'gerente-tri', tipo: 'triagem', titulo: 'Triagem: gerente de loja', d: 'Experiência com liderança, tamanho da equipe e uma situação de gestão. Vai na inscrição.', tempoMin: 0, notaMin: 60, instrucoes: 'Responda com sinceridade. Leva cerca de 4 minutos.', p: [
        P('Quanto tempo de experiência você tem como gerente, encarregado(a) ou líder de loja?', ['Nenhuma', 'Menos de 1 ano', 'De 1 a 3 anos', 'Mais de 3 anos'], null, 'unica', 1),
        P('Quantas pessoas você já liderou ao mesmo tempo?', ['Nenhuma', 'Até 3', 'De 4 a 10', 'Mais de 10'], null, 'unica', 1),
        P('Você tem disponibilidade para trabalhar aos sábados e em datas de grande movimento?', null, 0, 'simnao', 1, true),
        P('A loja está abaixo da meta na metade do mês. Qual é a primeira coisa que você faz?', ['Cobro a equipe em grupo, em voz alta', 'Olho os números por vendedor e por produto, converso com cada um e monto um plano para o resto do mês', 'Espero o mês acabar para ver', 'Dou desconto em tudo'], 1, 'unica', 2),
        P('Conte uma situação em que você melhorou o resultado de uma loja ou de uma equipe. O que fez e qual foi o resultado?', null, null, 'longa', 2)] },
      { k: 'gerente-teste', tipo: 'teste', titulo: 'Teste: gestão de loja e equipe', d: '10 situações de equipe, números da loja e atendimento, com 15 minutos e nota automática.', tempoMin: 15, notaMin: 70, instrucoes: 'Situações do dia a dia de quem gerencia uma loja de celulares. Pode usar a calculadora. Tempo: 15 minutos.', p: [
        P('A meta do mês é R$ 120.000,00 e no dia 15 a loja vendeu R$ 48.000,00. Quanto falta vender por dia nos 15 dias restantes?', ['R$ 4.800,00', 'R$ 3.200,00', 'R$ 8.000,00', 'R$ 5.000,00'], 0, 'unica', 2),
        P('A loja vendeu R$ 90.000,00 com 300 vendas. Qual foi o tíquete médio?', ['R$ 300,00', 'R$ 30,00', 'R$ 3.000,00', 'R$ 270,00'], 0, 'unica', 1),
        P('Um vendedor bom chega atrasado pela terceira vez no mês. O que você faz?', ['Finjo que não vi porque ele vende bem', 'Converso com ele em particular, entendo o motivo, combino o que muda e registro como a empresa pede', 'Chamo a atenção dele na frente dos clientes', 'Desconto do salário sem conversar'], 1, 'unica', 1),
        P('Dois vendedores discutem por causa de um cliente na frente da loja. Qual a melhor atitude?', ['Deixo resolverem sozinhos', 'Separo a situação na hora, atendo o cliente e converso com os dois depois, em particular', 'Dou o cliente para quem gritou mais', 'Demito os dois na hora'], 1, 'unica', 1),
        P('Quais indicadores ajudam a entender o resultado da loja?', ['Tíquete médio', 'Conversão (quantos que entram compram)', 'Venda de acessórios por aparelho vendido', 'Número de curtidas no Instagram do gerente'], [0, 1, 2], 'varias', 2),
        P('No fechamento, o caixa tem diferença de R$ 150,00. O que você faz primeiro?', ['Cobro do operador de caixa na hora', 'Confiro os lançamentos, comprovantes e sangrias com o operador e registro o que foi encontrado', 'Ignoro, é pouco', 'Coloco o dinheiro do meu bolso'], 1, 'unica', 1, true),
        P('Um cliente quer falar com o gerente porque o aparelho deu defeito com 20 dias de uso. Como você conduz?', ['Digo que a loja não tem nada com isso', 'Escuto, peço desculpas pelo transtorno e explico a garantia e o que a loja pode fazer, resolvendo ou encaminhando', 'Troco por um modelo melhor de graça', 'Peço para ele voltar outro dia'], 1, 'unica', 1),
        P('Qual a melhor forma de montar a escala de um sábado de muito movimento?', ['Todo mundo de folga', 'Mais gente nos horários de pico e intervalos alternados, para o balcão nunca ficar vazio', 'Todo mundo almoça no mesmo horário', 'Só o gerente trabalha'], 1, 'unica', 1),
        P('Como você treina um vendedor novo na primeira semana?', ['Deixo ele aprender sozinho', 'Mostro os produtos e o sistema, ele acompanha um vendedor experiente e eu dou retorno no fim do dia', 'Coloco direto no caixa', 'Mando ler o manual'], 1, 'unica', 1),
        P('Descreva em poucas palavras como você faria uma reunião rápida de 10 minutos com a equipe antes de abrir a loja.', null, null, 'curta', 1)] }] }
  ];

  const montar = t => t.p.map((x, i) => ({ id: 't' + (i + 1), tipo: x.tipo, texto: x.texto, opcoes: ['unica', 'varias'].includes(x.tipo) ? x.opcoes : [],
    corretas: x.certa == null ? [] : (Array.isArray(x.certa) ? x.certa : [x.certa]), peso: x.peso || 1, obrig: true, elim: !!x.elim }));
  const docTeste = (c, t) => ({ titulo: t.titulo, finalidade: 'candidato', area: c.area, instrucoes: t.instrucoes, tempoMin: t.tempoMin || 0, notaMin: t.notaMin || 0, perguntas: montar(t) });
  const jaTem = t => S.d.quest.find(q => q.pronto27 === t.k) || S.d.quest.find(q => q.finalidade !== 'roteiro' && q.titulo === t.titulo);
  const ondeUsa = q => S.d.vagas.filter(v => v.triagem && v.triagem.questId === q.id && v.status !== 'fechada');

  const css = `
.tc27 .tc27-cg{display:flex;gap:8px;flex-wrap:wrap;margin:0 0 14px}
.tc27 .tc27-cg button{display:flex;align-items:center;gap:8px;border:1px solid var(--line);background:var(--card,#fff);border-radius:999px;padding:8px 14px;font:inherit;font-size:14px;cursor:pointer;color:inherit}
.tc27 .tc27-cg button.on{border-color:var(--pri);background:var(--pri-s);color:var(--pri);font-weight:600}
.tc27 .tc27-l{display:grid;gap:12px}
.tc27 .tc27-t{border:1px solid var(--line);border-radius:14px;padding:14px 16px;background:var(--card,#fff)}
.tc27 .tc27-t h4{margin:0 0 2px;font-size:15px}.tc27 .tc27-t p{margin:0 0 8px;font-size:13px;color:var(--ink3)}
.tc27 .tc27-m{display:flex;gap:6px;flex-wrap:wrap;margin:0 0 10px}.tc27 .tc27-m span{display:inline-flex;align-items:center;gap:5px;font-size:12px;border-radius:999px;padding:3px 9px;background:var(--line2);color:var(--ink2)}
.tc27 .tc27-m span.ja{background:#ECFDF3;color:#067647}html[data-tema=escuro] .tc27 .tc27-m span.ja{background:#0B2E1E;color:#75E0A7}
.tc27 .tc27-a{display:flex;gap:8px;flex-wrap:wrap}
.tc27 .tc27-pv{margin:12px 0 0;padding:0;list-style:none;display:grid;gap:8px;border-top:1px solid var(--line);padding-top:12px}
.tc27 .tc27-pv li{font-size:14px}.tc27 .tc27-pv li b{font-weight:600}
.tc27 .tc27-pv .op{display:flex;gap:6px;flex-wrap:wrap;margin-top:4px}.tc27 .tc27-pv .op span{font-size:12px;border:1px solid var(--line);border-radius:8px;padding:2px 8px;color:var(--ink3)}
.tc27 .tc27-pv .op span.c{border-color:#75E0A7;background:#ECFDF3;color:#067647}html[data-tema=escuro] .tc27 .tc27-pv .op span.c{background:#0B2E1E;color:#75E0A7;border-color:#1C6B45}
.tc27 .tc27-pv .tg{font-size:11px;color:var(--ink3);margin-left:6px}`;
  if (!document.getElementById('tc27-css')) document.head.insertAdjacentHTML('beforeend', `<style id="tc27-css">${css}</style>`);

  const meta = (c, t) => { const q = jaTem(t), vs = q ? ondeUsa(q) : [];
    return `<span>${t.tipo === 'triagem' ? 'Para a inscrição da vaga' : 'Para enviar depois da triagem'}</span><span>${t.p.length} perguntas</span>${t.tempoMin ? `<span>${ic('relogio', 13)} ${t.tempoMin} min</span>` : ''}${t.notaMin ? `<span>nota mínima ${t.notaMin}%</span>` : ''}${q ? `<span class="ja">${ic('ok', 13)} Já está nos seus questionários${vs.length ? ` · na vaga ${esc(vs.map(v => v.titulo).join(', '))}` : ''}</span>` : ''}`; };
  const previa = t => `<ol class="tc27-pv">${t.p.map((x, i) => { const certas = x.certa == null ? [] : (Array.isArray(x.certa) ? x.certa : [x.certa]);
    const ops = x.tipo === 'simnao' ? ['Sim', 'Não'] : (x.opcoes || []);
    return `<li><b>${i + 1}.</b> ${esc(x.texto)}${x.elim ? '<span class="tg">eliminatória</span>' : ''}${x.peso > 1 ? `<span class="tg">peso ${x.peso}</span>` : ''}${ops.length ? `<div class="op">${ops.map((o, k) => `<span class="${certas.includes(k) ? 'c' : ''}">${certas.includes(k) ? ic('ok', 11) + ' ' : ''}${esc(o)}</span>`).join('')}</div>` : `<div class="op"><span>${x.tipo === 'longa' ? 'Resposta escrita, você dá a nota' : 'Resposta curta, você dá a nota'}</span></div>`}</li>`; }).join('')}</ol>`;

  function biblioteca(cargo, depois) {
    if (!ed()) return toast('Só quem é recrutador ou administrador usa os testes prontos.', true);
    let atual = CARGOS.find(c => c.k === cargo) || CARGOS[0];
    modal('Testes prontos por cargo', `<div class="tc27"><p class="hint" style="margin-top:0">Escolha o cargo. Cada um tem uma triagem curta, que vai na inscrição da vaga, e um teste completo com tempo, que você envia a quem passou na triagem. As respostas de múltipla escolha são corrigidas sozinhas. Você pode ajustar qualquer pergunta antes de usar.</p>
      <div class="tc27-cg" role="tablist">${CARGOS.map(c => `<button type="button" role="tab" data-cg="${c.k}">${ic(c.ic, 16)}${esc(c.nome)}</button>`).join('')}</div><div class="tc27-l" id="tc27-l"></div></div>`,
      { size: 'lg', sub: 'Vendedor de celular, caixa, técnico, estoque e gerente', foot: '<button class="btn sec" data-close>Fechar</button>', onMount: m => {
        const pinta = () => { $$('[data-cg]', m).forEach(b => { const on = b.dataset.cg === atual.k; b.classList.toggle('on', on); b.setAttribute('aria-selected', on ? 'true' : 'false'); });
          $('#tc27-l', m).innerHTML = atual.testes.map(t => `<div class="tc27-t" data-tk="${t.k}"><h4>${esc(t.titulo)}</h4><p>${esc(t.d)}</p><div class="tc27-m">${meta(atual, t)}</div>
            <div class="tc27-a"><button class="btn sm" data-us="${t.k}">${ic('ok', 15)} ${jaTem(t) ? 'Usar numa vaga' : 'Usar como está'}</button><button class="btn sec sm" data-aj="${t.k}">${ic('editar', 15)} Ajustar antes de usar</button><button class="btn ghost sm" data-pv="${t.k}" aria-expanded="false">${ic('olho', 15)} Ver perguntas</button></div></div>`).join('');
          $$('[data-pv]', m).forEach(b => b.onclick = () => { const card = b.closest('.tc27-t'), t = atual.testes.find(x => x.k === b.dataset.pv), pv = $('.tc27-pv', card);
            if (pv) { pv.remove(); b.setAttribute('aria-expanded', 'false'); b.lastChild.textContent = ' Ver perguntas'; } else { card.insertAdjacentHTML('beforeend', previa(t)); b.setAttribute('aria-expanded', 'true'); b.lastChild.textContent = ' Esconder perguntas'; } });
          $$('[data-aj]', m).forEach(b => b.onclick = () => { const t = atual.testes.find(x => x.k === b.dataset.aj), d = docTeste(atual, t); closeModal(); formQuest({ ...d, id: null, perguntas: d.perguntas.map(x => ({ ...x, id: uid(6) })) }); });
          $$('[data-us]', m).forEach(b => b.onclick = () => usar(atual, atual.testes.find(x => x.k === b.dataset.us), b, depois)); };
        $$('[data-cg]', m).forEach(b => b.onclick = () => { atual = CARGOS.find(c => c.k === b.dataset.cg); pinta(); }); pinta(); } });
  }

  async function usar(c, t, b, depois) {
    let q = jaTem(t);
    if (!q) { b.disabled = true; try { const d = { ...docTeste(c, t), criadoEm: agora(), por: S.me.nome, pronto27: t.k }; const r = await sub(S.eid, 'quest').add(d); q = { id: r.id, ...d }; if (!S.d.quest.some(x => x.id === r.id)) S.d.quest.push(q); log(`Criou o teste pronto ${t.titulo}`); } catch (er) { b.disabled = false; return toast(msgErro(er), true); } }
    if (depois) { closeModal(); return depois(q); }
    onde(q, t);
  }
  /* depois de criar: pôr na inscrição de uma vaga ou só deixar em Questionários */
  function onde(q, t) {
    const vagas = S.d.vagas.filter(v => v.status !== 'fechada');
    const tri = t ? t.tipo === 'triagem' : !q.tempoMin;
    modal('Teste pronto para usar', `<p style="margin-top:0"><b>${esc(q.titulo)}</b> está em Questionários.</p>
      ${tri ? `<p class="hint">Esta é uma triagem curta: o melhor uso é nas perguntas da inscrição. Quem se inscrever já responde, e a nota aparece na lista de candidatos.</p>` : `<p class="hint">Este é um teste completo com tempo: o melhor uso é enviar a quem passou na triagem, pela ficha do candidato (Enviar teste). Também dá para colocar na inscrição.</p>`}
      ${vagas.length ? `<div class="fld"><label for="tc27-v">Colocar nas perguntas da inscrição da vaga</label><select class="inp" id="tc27-v">${opts([['', 'Não colocar em nenhuma vaga agora'], ...vagas.map(v => [v.id, v.titulo + (v.triagem && v.triagem.questId ? ` (hoje usa: ${(questDe(v.triagem.questId) || {}).titulo || 'outras perguntas'})` : '')])], tri ? (vagas.find(v => !v.triagem || !v.triagem.questId) || {}).id || '' : '')}</select></div>` : '<p class="hint">Quando você abrir uma vaga, escolha este teste em "Perguntas da triagem".</p>'}`,
      { size: 'sm', foot: '<button class="btn sec" data-close>Pronto</button>' + (vagas.length ? '<button class="btn" id="tc27-ok">Salvar</button>' : ''), onMount: m => { const okb = $('#tc27-ok', m); if (!okb) return;
        okb.onclick = async () => { const vid = $('#tc27-v', m).value; if (!vid) return closeModal(); const v = vagaDe(vid); okb.disabled = true;
          try { await sub(S.eid, 'vagas').doc(vid).update({ triagem: { questId: q.id, titulo: q.titulo, instrucoes: q.instrucoes || '', perguntas: semGabarito(q.perguntas) }, atualizadoEm: agora() }); log(`Colocou o teste ${q.titulo} na inscrição da vaga ${v.titulo}`); closeModal(); toast(`Pronto. Quem se inscrever em ${v.titulo} responde ao teste.`); }
          catch (er) { okb.disabled = false; toast(msgErro(er), true); } }; } });
  }
  window.testesPorCargo27 = biblioteca;

  /* Enviar teste: atalho para a biblioteca, e abre a biblioteca quando ainda não há questionário */
  if (typeof enviarTeste === 'function') { const _et = enviarTeste; enviarTeste = function (a) {
    if (!S.d.quest.some(q => q.finalidade !== 'roteiro')) return biblioteca(sugerido(a), q => enviarTeste(a));
    const r = _et.apply(this, arguments);
    try { const m = $('#modal-root .modal'), s = m && $('#et-q', m); if (s && !$('#tc27-bt', m)) { s.closest('.fld').insertAdjacentHTML('afterend', `<p class="hint" style="margin:-4px 0 12px"><button type="button" class="btn ghost sm" id="tc27-bt">${ic('livro', 14)} Pegar um teste pronto do cargo</button></p>`); $('#tc27-bt', m).onclick = () => biblioteca(sugerido(a), q => { enviarTeste(a); setTimeout(() => { const s2 = $('#et-q'); if (s2) { s2.value = q.id; s2.dispatchEvent(new Event('change')); } }, 60); }); } } catch (e) { console.warn(e); }
    return r; }; }
  /* cargo sugerido pelo título ou área da vaga do candidato */
  function sugerido(a) { const v = a ? vagaDe(a.vagaId) : {}, t = `${v.titulo || (a && a.vagaTitulo) || ''} ${v.area || ''}`.toLowerCase();
    return /gerent|supervis|lider|líder|encarreg/.test(t) ? 'gerente' : /caixa|operador/.test(t) ? 'caixa' : /t[eé]cnic|assist|manuten|reparo/.test(t) ? 'tecnico' : /estoq|repos|almox|log[ií]st/.test(t) ? 'estoque' : 'vendedor'; }

  function depoisRender() {
    const el = $('#view'); if (!el || !S.me || S.view !== 'quest' || !ed() || $('#tc27-q', el)) return;
    const b = `<button class="btn" id="tc27-q">${ic('livro', 16)} Testes por cargo</button>`, t = $('#n21-tq', el);
    if (t) t.insertAdjacentHTML('beforebegin', b); else el.insertAdjacentHTML('afterbegin', `<div class="row" style="margin-bottom:12px;justify-content:flex-end">${b}</div>`);
    $('#tc27-q', el).onclick = () => biblioteca();
  }
  { const _rd = render; render = function () { const r = _rd.apply(this, arguments); try { depoisRender(); } catch (e) { console.warn(e); } return r; }; }
  setTimeout(() => { try { depoisRender(); } catch (e) { } }, 0);
})();
