/* ================= CONTROLE DE PEDIDOS =================
 * A backoffice lança aqui os pedidos já validados e digitados no sistema de cada marca.
 * Cada pedido vira uma linha na planilha "Controle de Pedidos - Collab Paradise" no Drive da conta da Collab
 * (criada sozinha no 1º uso; id na propriedade PEDIDOS_PLANILHA).
 * Quem pode: master tudo; backoffice conforme os acessos "pedidos" (ver), "lancar" (lançar/alterar/cancelar) e
 * "relatorios" (painel de totais); representante vê os dele, ou todos se tiver "Vê todos os pedidos",
 * e lança se tiver "Lança pedidos". Nada é apagado: pedido cancelado fica na planilha e sai das somas. */
var PED_COLUNAS_ = ['ID', 'Data do pedido', 'Representante', 'E-mail do representante', 'Cliente', 'CNPJ', 'Marca', 'Coleção', 'Nº do pedido na marca',
  'Peças', 'Valor médio por peça', 'Valor total', 'Previsão de entrega', 'Entregas (detalhe)', 'Situação', 'Observação', 'Lançado por', 'Lançado em', 'Alterado por', 'Alterado em'];
var PED_FORMATOS_ = ['@', 'dd/mm/yyyy', '@', '@', '@', '@', '@', '@', '@', '#,##0', 'R$ #,##0.00', 'R$ #,##0.00', '@', '@', '@', '@', '@', 'dd/mm/yyyy hh:mm', '@', 'dd/mm/yyyy hh:mm'];
var PED_FUSO_ = 'America/Sao_Paulo';

function pedPlanilha_() {
  var p = PropertiesService.getScriptProperties(), id = p.getProperty('PEDIDOS_PLANILHA');
  if (id) return SpreadsheetApp.openById(id).getSheetByName('Pedidos');   // se falhar, dá erro: nunca cria outra vazia por cima
  var lock = LockService.getScriptLock(), minha = !lock.hasLock();
  if (minha) lock.waitLock(30000);
  try {
    id = p.getProperty('PEDIDOS_PLANILHA');
    if (id) return SpreadsheetApp.openById(id).getSheetByName('Pedidos');
    var ss = SpreadsheetApp.create('Controle de Pedidos - Collab Paradise');
    ss.setSpreadsheetTimeZone(PED_FUSO_);
    var sh = ss.getSheets()[0]; sh.setName('Pedidos');
    sh.getRange(1, 1, 1, PED_COLUNAS_.length).setValues([PED_COLUNAS_]).setFontWeight('bold').setBackground('#141414').setFontColor('#ffffff');
    sh.setFrozenRows(1);
    p.setProperty('PEDIDOS_PLANILHA', ss.getId());
    return sh;
  } finally { if (minha) lock.releaseLock(); }
}
function pedSessao_(n, token) {
  var s = n.sessaoAtiva(token), em = String(s.email || '').toLowerCase();
  if (s.papel === 'master') return { papel: 'master', nome: 'Master', email: '', todos: true, lanca: true, resumo: true };
  if (s.papel === 'backoffice') {
    var a = n.acessosToken(token), tem = function (x) { return a.indexOf(x) >= 0; };
    if (!tem('pedidos') && !tem('lancar') && !tem('relatorios')) erroAmigavel_('Seu acesso não permite ver o controle de pedidos. Fale com o master.');
    return { papel: s.papel, nome: pedNome_('Backoffice', em), email: em, todos: true, lanca: tem('lancar'), resumo: tem('relatorios') };
  }
  var r = storePlanilha_().ler('Representantes').filter(function (x) { return String(x['E-mail'] || '').trim().toLowerCase() === em; })[0] || {};
  return { papel: 'rep', nome: String(r['Nome'] || em), email: em, todos: mktSimNao_(r['Vê todos os pedidos']), lanca: mktSimNao_(r['Lança pedidos']), resumo: true };
}
function pedNome_(aba, email) {
  var r = storePlanilha_().ler(aba).filter(function (x) { return String(x['E-mail'] || '').trim().toLowerCase() === email; })[0];
  return r ? String(r['Nome'] || email).trim() : email;
}
function pedData_(v, f) { return v instanceof Date ? Utilities.formatDate(v, PED_FUSO_, f) : String(v || ''); }
function pedLer_(r, linha) {
  var e = []; try { e = JSON.parse(String(r[13] || '[]')); } catch (x) { e = []; }
  return { linha: linha, id: String(r[0]), data: pedData_(r[1], 'yyyy-MM-dd'), rep: String(r[2]), repEmail: String(r[3]).toLowerCase(), cliente: String(r[4]), cnpj: String(r[5]),
    marca: String(r[6]), colecao: String(r[7]), numero: String(r[8]), pecas: Number(r[9]) || 0, valor: Number(r[11]) || 0, entregas: e,
    cancelado: String(r[14]) === 'Cancelado', obs: String(r[15]), por: String(r[16]), em: pedData_(r[17], 'dd/MM/yyyy HH:mm') };
}
function pedLinhas_(sh) {
  var v = sh.getDataRange().getValues(), l = [];
  for (var i = 1; i < v.length; i++) if (String(v[i][0])) l.push(pedLer_(v[i], i + 1));
  return l;
}
function pedidosAcesso_(n, token) {
  try { var x = pedSessao_(n, token); return { pode: true, lanca: x.lanca, todos: x.todos }; } catch (e) { return { pode: false }; }
}
function dadosPedidos_(n, token) {
  var x = pedSessao_(n, token), sh = pedPlanilha_(), l = pedLinhas_(sh);
  if (!x.todos) l = l.filter(function (p) { return p.repEmail === x.email; });
  l.sort(function (a, b) { return a.data === b.data ? b.linha - a.linha : (a.data < b.data ? 1 : -1); });
  l.forEach(function (p) { delete p.linha; });
  var r = { pedidos: l, pode: { lanca: x.lanca, todos: x.todos, resumo: x.resumo }, eu: x.papel === 'rep' ? x.email : '', hoje: pedData_(new Date(), 'yyyy-MM-dd'),
    planilha: x.papel === 'master' ? sh.getParent().getUrl() : '', reps: [], marcas: [], clientes: [] };
  if (x.lanca) {
    r.reps = mktReps_().filter(function (y) { return x.todos || y.email === x.email; }).map(function (y) { return { nome: y.nome, email: y.email }; });
    r.marcas = pedMarcas_();
    r.clientes = storePlanilha_().ler('Clientes').filter(function (c) { return String(c['CNPJ'] || '').trim(); }).map(function (c) {
      return { nome: String(c['Nome fantasia'] || c['Razão social'] || '').trim(), razao: String(c['Razão social'] || '').trim(), cnpj: pedCnpj_(c['CNPJ']), cidade: String(c['Cidade'] || '').trim() };
    }).sort(function (a, b) { return a.nome.localeCompare(b.nome, 'pt-BR'); });
  }
  return r;
}
function pedCnpj_(v) { var d = String(v || '').replace(/\D/g, ''); while (d && d.length < 14) d = '0' + d; return d; }
/** Marcas da Central com as coleções, mais as marcas da Collab que ainda não têm catálogo. */
function pedMarcas_() {
  var st = storePlanilha_(), cols = st.ler('Coleções');
  var l = st.ler('Marcas').filter(function (m) { return String(m['Nome'] || '').trim(); }).map(function (m) {
    var id = String(m['ID']).trim();
    return { nome: String(m['Nome']).trim(), colecoes: cols.filter(function (c) { return String(c['Marca ID']).trim() === id; }).map(function (c) { return String(c['Nome']).trim(); }).filter(function (c, i, a) { return c && a.indexOf(c) === i; }) };
  });
  MKT_MARCAS_.forEach(function (m) { if (!l.some(function (y) { return mktNorm_(y.nome) === mktNorm_(m); })) l.push({ nome: m, colecoes: [] }); });
  return l.sort(function (a, b) { return a.nome.localeCompare(b.nome, 'pt-BR'); });
}
/** Lança um pedido novo ou altera um existente (d.id). d.chave evita pedido em dobro se a internet cair no meio. */
function salvarPedido_(n, token, d) {
  var x = pedSessao_(n, token); d = d || {};
  if (!x.lanca) erroAmigavel_('Seu acesso não permite lançar pedidos. Fale com o master.');
  var t = function (v, max) { return String(v == null ? '' : v).replace(/\s+/g, ' ').trim().replace(/^[=+@]+/, '').slice(0, max || 120); };
  var sh = pedPlanilha_(), todos = pedLinhas_(sh), id = t(d.id, 40), antes = null;
  if (id) {
    antes = todos.filter(function (p) { return p.id === id; })[0];
    if (!antes || (!x.todos && antes.repEmail !== x.email)) erroAmigavel_('Pedido não encontrado. Atualize a tela.');
  } else {
    id = /^P[A-Z0-9]{8,30}$/.test(String(d.chave || '')) ? String(d.chave) : 'P' + Utilities.getUuid().replace(/-/g, '').slice(0, 16).toUpperCase();
    var ja = todos.filter(function (p) { return p.id === id; })[0];
    if (ja) { delete ja.linha; return { pedido: ja, repetido: true }; }
  }
  var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(d.data || '')), dt = m ? new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]), 12) : null;
  if (!dt || dt.getMonth() !== Number(m[2]) - 1 || Number(m[1]) < 2020) erroAmigavel_('Informe a data do pedido.');
  var em = x.todos ? t(d.repEmail).toLowerCase() : x.email, rep = mktReps_().filter(function (r) { return r.email === em; })[0];
  if (!rep && antes && antes.repEmail === em) rep = { nome: antes.rep, email: em };   // representante que saiu: o pedido antigo continua dele
  if (!rep) erroAmigavel_('Escolha o representante que fez a venda.');
  var cliente = t(d.cliente), marca = t(d.marca, 60), colecao = t(d.colecao, 80), numero = t(d.numero, 40);
  if (!cliente) erroAmigavel_('Informe o cliente.');
  if (!marca) erroAmigavel_('Escolha a marca.');
  if (!colecao) erroAmigavel_('Informe a coleção.');
  var pecas = Number(d.pecas), valor = Math.round(Number(d.valor) * 100) / 100;
  if (!(pecas > 0) || pecas !== Math.floor(pecas) || pecas > 1e7) erroAmigavel_('Informe a quantidade de peças.');
  if (!(valor > 0) || valor > 1e10) erroAmigavel_('Informe o valor total do pedido.');
  var ent = (Array.isArray(d.entregas) ? d.entregas : []).map(function (e) { return { mes: String(e.mes || ''), pct: Math.round(Number(e.pct) * 100) / 100 }; });
  if (!ent.length || ent.length > 12 || ent.some(function (e) { return !/^20\d{2}-(0[1-9]|1[0-2])$/.test(e.mes); })) erroAmigavel_('Informe a previsão de entrega.');
  if (ent.some(function (e, i) { return ent.some(function (f, j) { return j > i && f.mes === e.mes; }); })) erroAmigavel_('Tem mês de entrega repetido.');
  if (ent.some(function (e) { return !(e.pct > 0); }) || Math.abs(ent.reduce(function (s, e) { return s + e.pct; }, 0) - 100) > 0.05) erroAmigavel_('A soma das entregas precisa dar 100%.');
  ent.sort(function (a, b) { return a.mes < b.mes ? -1 : 1; });
  if (numero) {
    var igual = todos.filter(function (p) { return p.id !== id && !p.cancelado && p.numero && mktNorm_(p.numero) === mktNorm_(numero) && mktNorm_(p.marca) === mktNorm_(marca); })[0];
    if (igual) erroAmigavel_('O pedido nº ' + numero + ' da ' + marca + ' já foi lançado' + (x.todos ? ' (' + igual.cliente + ', ' + igual.rep + ')' : '') + '.');
  }
  var entTxt = ent.map(function (e) { return e.mes.slice(5) + '/' + e.mes.slice(0, 4) + (ent.length > 1 ? ' (' + String(e.pct).replace('.', ',') + '%)' : ''); }).join(' | ');
  var agora = new Date(), velha = antes ? sh.getRange(antes.linha, 1, 1, PED_COLUNAS_.length).getValues()[0] : null;
  var r = [id, dt, rep.nome, rep.email, cliente, pedCnpj_(d.cnpj), marca, colecao, numero, pecas, Math.round(valor / pecas * 100) / 100, valor, entTxt, JSON.stringify(ent),
    antes && antes.cancelado ? 'Cancelado' : 'Lançado', t(d.obs, 500), velha ? velha[16] : x.nome, velha ? velha[17] : agora, antes ? x.nome : '', antes ? agora : ''];
  pedGravar_(sh, antes ? antes.linha : sh.getLastRow() + 1, r);
  var p = pedLer_(r, 0); delete p.linha;
  return { pedido: p };
}
function pedGravar_(sh, linha, r) {
  if (linha > sh.getMaxRows()) sh.insertRowsAfter(sh.getMaxRows(), 200);
  sh.getRange(linha, 1, 1, r.length).setNumberFormats([PED_FORMATOS_]).setValues([r]);
}
/** Cancela (sai das somas, continua na planilha) ou reativa um pedido. */
function salvarCancelamento_(n, token, id, cancelar) {
  var x = pedSessao_(n, token);
  if (!x.lanca) erroAmigavel_('Seu acesso não permite cancelar pedidos. Fale com o master.');
  var sh = pedPlanilha_(), todos = pedLinhas_(sh), p = todos.filter(function (y) { return y.id === String(id); })[0];
  if (!p || (!x.todos && p.repEmail !== x.email)) erroAmigavel_('Pedido não encontrado. Atualize a tela.');
  if (!cancelar && p.numero && todos.some(function (y) { return y.id !== p.id && !y.cancelado && mktNorm_(y.numero) === mktNorm_(p.numero) && mktNorm_(y.marca) === mktNorm_(p.marca); })) erroAmigavel_('Já existe outro pedido ativo com esse número.');
  sh.getRange(p.linha, 15).setValue(cancelar ? 'Cancelado' : 'Lançado');
  sh.getRange(p.linha, 19, 1, 2).setValues([[x.nome, new Date()]]);
  p.cancelado = !!cancelar; delete p.linha;
  return { pedido: p };
}
ACOES_SERVIDOR_.pedidosAcesso = pedidosAcesso_;
ACOES_SERVIDOR_.dadosPedidos = dadosPedidos_;
ACOES_SERVIDOR_.salvarPedido = salvarPedido_;
ACOES_SERVIDOR_.salvarCancelamento = salvarCancelamento_;
