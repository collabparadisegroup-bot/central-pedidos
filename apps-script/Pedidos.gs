/* ================= CONTROLE DE PEDIDOS =================
 * A backoffice lança aqui os pedidos já validados e digitados no sistema de cada marca.
 * Cada pedido vira uma linha na planilha "Controle de Pedidos - Collab Paradise" no Drive da conta da Collab
 * (criada sozinha no 1º uso; id na propriedade PEDIDOS_PLANILHA).
 * Quem pode: master tudo; backoffice conforme os acessos "pedidos" (ver), "lancar" (lançar/alterar/cancelar) e
 * "relatorios" (painel de totais); representante vê os dele, ou todos se tiver "Vê todos os pedidos",
 * e lança se tiver "Lança pedidos". Nada é apagado: pedido cancelado fica na planilha e sai das somas.
 * Pedido tirado na Central ou no app é só esboço e NUNCA entra aqui sozinho: só o que já foi validado na fábrica.
 * Metas por coleção: só o master cria e altera. Ficam nas abas "Metas" e "Metas por cliente" da mesma planilha.
 * Cópias dos pedidos (anexos): pasta "Cópias de pedidos - Collab Paradise" no Drive (id em PEDIDOS_PASTA). */
var PED_COLUNAS_ = ['ID', 'Data do pedido', 'Representante', 'E-mail do representante', 'Cliente', 'CNPJ', 'Marca', 'Coleção', 'Nº do pedido na marca',
  'Peças', 'Valor médio por peça', 'Valor total', 'Previsão de entrega', 'Entregas (detalhe)', 'Situação', 'Observação', 'Lançado por', 'Lançado em', 'Alterado por', 'Alterado em', 'Anexos (detalhe)'];
var PED_FORMATOS_ = ['@', 'dd/mm/yyyy', '@', '@', '@', '@', '@', '@', '@', '#,##0', 'R$ #,##0.00', 'R$ #,##0.00', '@', '@', '@', '@', '@', 'dd/mm/yyyy hh:mm', '@', 'dd/mm/yyyy hh:mm', '@'];
var PED_METAS_ = ['ID', 'Marca', 'Coleção', 'Meta geral', 'Alterado por', 'Alterado em'];
var PED_METAS_CLI_ = ['ID da meta', 'Marca', 'Coleção', 'CNPJ', 'Cliente', 'Cidade', 'Representante responsável', 'E-mail do representante', 'Meta do cliente'];
var PED_ANEXO_TIPOS_ = { pdf: 'application/pdf', jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', webp: 'image/webp', csv: 'text/csv', xls: 'application/vnd.ms-excel',
  xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' };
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
  if (s.papel === 'master') return { papel: 'master', nome: 'Master', email: '', todos: true, lanca: true, resumo: true, metas: true };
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
  var j = function (v) { try { var l = JSON.parse(String(v || '[]')); return Array.isArray(l) ? l : []; } catch (x) { return []; } }, e = j(r[13]);
  return { linha: linha, id: String(r[0]), data: pedData_(r[1], 'yyyy-MM-dd'), rep: String(r[2]), repEmail: String(r[3]).toLowerCase(), cliente: String(r[4]), cnpj: String(r[5]),
    marca: String(r[6]), colecao: String(r[7]), numero: String(r[8]), pecas: Number(r[9]) || 0, valor: Number(r[11]) || 0, entregas: e,
    cancelado: String(r[14]) === 'Cancelado', obs: String(r[15]), por: String(r[16]), em: pedData_(r[17], 'dd/MM/yyyy HH:mm'), anexos: j(r[20]).map(function (a) { return { id: String(a.id), nome: String(a.nome) }; }) };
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
  var x = pedSessao_(n, token), sh = pedPlanilha_(), l = pedLinhas_(sh), metas = pedMetas_(sh.getParent());
  if (!x.todos) metas = pedMetasRep_(metas, l, x.email);
  if (!x.todos) l = l.filter(function (p) { return p.repEmail === x.email; });
  l.sort(function (a, b) { return a.data === b.data ? b.linha - a.linha : (a.data < b.data ? 1 : -1); });
  l.forEach(function (p) { delete p.linha; });
  var r = { pedidos: l, metas: metas, pode: { lanca: x.lanca, todos: x.todos, resumo: x.resumo, metas: !!x.metas }, eu: x.papel === 'rep' ? x.email : '', hoje: pedData_(new Date(), 'yyyy-MM-dd'),
    planilha: x.papel === 'master' ? sh.getParent().getUrl() : '', reps: [], marcas: [], clientes: [] };
  /* grupo de cada loja que aparece nos pedidos dessa pessoa, para somar redes no ranking de clientes */
  var tem = {}; r.grupos = {}; l.forEach(function (p) { if (p.cnpj) tem[p.cnpj] = true; });
  storePlanilha_().ler('Clientes').forEach(function (c) { var k = pedCnpj_(c['CNPJ']), g = String(c['Grupo'] || '').trim(); if (g && tem[k]) r.grupos[k] = g; });
  r.reps = mktReps_().filter(function (y) { return x.todos || y.email === x.email; }).map(function (y) { return { nome: y.nome, email: y.email }; });
  if (x.lanca) {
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
function pedTxt_(v, max) { return String(v == null ? '' : v).replace(/\s+/g, ' ').trim().replace(/^[=+@\s]+/, '').slice(0, max || 120); }
function pedNum_(v) { return String(v || '').toLowerCase().replace(/[\s.]/g, ''); }   // 12.345 = 12345, mas 1-10 não é 11-0
function pedId_(chave) { return /^P[A-Z0-9]{8,30}$/.test(String(chave || '')) ? String(chave) : 'P' + Utilities.getUuid().replace(/-/g, '').slice(0, 16).toUpperCase(); }
function pedAnexos_(r) { try { var l = JSON.parse(String(r[20] || '[]')); return Array.isArray(l) ? l : []; } catch (e) { return []; } }
/** Confere os dados e monta a linha da planilha. antes = pedido que está sendo alterado (ou null); velha = a linha dele. */
function pedMonta_(x, d, id, antes, velha, todos, reps) {
  var t = pedTxt_, m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(d.data || '')), dt = m ? new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]), 12) : null;
  if (!dt || dt.getMonth() !== Number(m[2]) - 1 || Number(m[1]) < 2020) erroAmigavel_('Informe a data do pedido.');
  var em = x.todos ? t(d.repEmail).toLowerCase() : x.email, rep = reps.filter(function (r) { return r.email === em; })[0];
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
  if (numero && !(antes && antes.cancelado)) {
    var igual = todos.filter(function (p) { return p.id !== id && !p.cancelado && p.numero && pedNum_(p.numero) === pedNum_(numero) && mktNorm_(p.marca) === mktNorm_(marca); })[0];
    if (igual) erroAmigavel_('O pedido nº ' + numero + ' da ' + marca + ' já foi lançado' + (x.todos ? ' (' + igual.cliente + ', ' + igual.rep + ')' : '') + '.');
  }
  var entTxt = ent.map(function (e) { return e.mes.slice(5) + '/' + e.mes.slice(0, 4) + (ent.length > 1 ? ' (' + String(e.pct).replace('.', ',') + '%)' : ''); }).join(' | ');
  var anx = velha ? pedAnexos_(velha) : [], agora = new Date();
  if (Array.isArray(d.anexos)) anx = anx.filter(function (a) { return d.anexos.indexOf(a.id) >= 0; });   // anexo retirado do pedido continua na pasta do Drive
  return [id, dt, rep.nome, rep.email, cliente, pedCnpj_(d.cnpj), marca, colecao, numero, pecas, Math.round(valor / pecas * 100) / 100, valor, entTxt, JSON.stringify(ent),
    antes && antes.cancelado ? 'Cancelado' : 'Lançado', t(d.obs, 500), velha ? velha[16] : x.nome, velha ? velha[17] : agora, antes ? x.nome : '', antes ? agora : '', JSON.stringify(anx)];
}
/** Lança um pedido novo ou altera um existente (d.id). d.chave evita pedido em dobro se a internet cair no meio. */
function salvarPedido_(n, token, d) {
  var x = pedSessao_(n, token); d = d || {};
  if (!x.lanca) erroAmigavel_('Seu acesso não permite lançar pedidos. Fale com o master.');
  var sh = pedPlanilha_(), todos = pedLinhas_(sh), id = pedTxt_(d.id, 40), antes = null;
  if (id) {
    antes = todos.filter(function (p) { return p.id === id; })[0];
    if (!antes || (!x.todos && antes.repEmail !== x.email)) erroAmigavel_('Pedido não encontrado. Atualize a tela.');
  } else {
    id = pedId_(d.chave);
    var ja = todos.filter(function (p) { return p.id === id; })[0];
    if (ja) { if (!x.todos && ja.repEmail !== x.email) erroAmigavel_('Pedido não encontrado. Atualize a tela.'); delete ja.linha; return { pedido: ja, repetido: true }; }
  }
  var velha = antes ? sh.getRange(antes.linha, 1, 1, PED_COLUNAS_.length).getValues()[0] : null;
  var r = pedMonta_(x, d, id, antes, velha, todos, mktReps_());
  pedGravar_(sh, antes ? antes.linha : sh.getLastRow() + 1, [r]);
  var p = pedLer_(r, 0); delete p.linha;
  return { pedido: p };
}
/** Vendas antigas vindas de planilha (até 100 por vez). O que tem problema volta em erros e não para o resto. */
function salvarImportacao_(n, token, lista) {
  var x = pedSessao_(n, token);
  if (!x.lanca) erroAmigavel_('Seu acesso não permite lançar pedidos. Fale com o master.');
  if (!Array.isArray(lista) || !lista.length || lista.length > 100) erroAmigavel_('Envio inválido. Suba a planilha de novo.');
  var sh = pedPlanilha_(), todos = pedLinhas_(sh), reps = mktReps_(), novas = [], ok = [], erros = [];
  var lote = function (id) { return id.replace(/L\d+$/, ''); };
  var ig = function (p) { return [p.data, p.cnpj || mktNorm_(p.cliente), mktNorm_(p.marca), mktNorm_(p.colecao), p.pecas, p.valor.toFixed(2)].join('|'); };
  lista.forEach(function (d) {
    d = d || {};
    try {
      var id = pedId_(d.chave), ja = todos.filter(function (p) { return p.id === id; })[0];
      if (ja) { if (!x.todos && ja.repEmail !== x.email) erroAmigavel_('Pedido não encontrado.'); ok.push(ja); return; }
      var r = pedMonta_(x, d, id, null, null, todos, reps), p = pedLer_(r, 0);
      if (!p.numero && todos.some(function (y) { return !y.cancelado && lote(y.id) !== lote(id) && ig(y) === ig(p); })) erroAmigavel_('Essa venda já estava lançada.');
      novas.push(r); todos.push(p); ok.push(p);
    } catch (e) {
      if (!e.amigavel) throw e;
      erros.push({ chave: String(d.chave || ''), msg: pedTxt_(d.cliente, 60) + ': ' + e.message });
    }
  });
  if (novas.length) pedGravar_(sh, sh.getLastRow() + 1, novas);
  return { pedidos: ok.map(function (p) { delete p.linha; return p; }), erros: erros };
}
function pedGravar_(sh, linha, rs) {
  var falta = linha + rs.length - 1 - sh.getMaxRows();
  if (falta > 0) sh.insertRowsAfter(sh.getMaxRows(), falta + 200);
  if (sh.getMaxColumns() < PED_COLUNAS_.length) sh.insertColumnsAfter(sh.getMaxColumns(), PED_COLUNAS_.length - sh.getMaxColumns());
  sh.getRange(linha, 1, rs.length, PED_COLUNAS_.length).setNumberFormats(rs.map(function () { return PED_FORMATOS_; })).setValues(rs);
}
/** Cancela (sai das somas, continua na planilha) ou reativa um pedido. */
function salvarCancelamento_(n, token, id, cancelar) {
  var x = pedSessao_(n, token);
  if (!x.lanca) erroAmigavel_('Seu acesso não permite cancelar pedidos. Fale com o master.');
  var sh = pedPlanilha_(), todos = pedLinhas_(sh), p = todos.filter(function (y) { return y.id === String(id); })[0];
  if (!p || (!x.todos && p.repEmail !== x.email)) erroAmigavel_('Pedido não encontrado. Atualize a tela.');
  if (!cancelar && p.numero && todos.some(function (y) { return y.id !== p.id && !y.cancelado && pedNum_(y.numero) === pedNum_(p.numero) && mktNorm_(y.marca) === mktNorm_(p.marca); })) erroAmigavel_('Já existe outro pedido ativo com esse número.');
  sh.getRange(p.linha, 15).setValue(cancelar ? 'Cancelado' : 'Lançado');
  sh.getRange(p.linha, 19, 1, 2).setValues([[x.nome, new Date()]]);
  p.cancelado = !!cancelar; delete p.linha;
  return { pedido: p };
}

/* ---------- metas por coleção ---------- */
function pedAba_(ss, nome, cols) {
  var sh = ss.getSheetByName(nome); if (sh) return sh;
  sh = ss.insertSheet(nome, ss.getSheets().length);
  sh.getRange(1, 1, 1, cols.length).setValues([cols]).setFontWeight('bold').setBackground('#141414').setFontColor('#ffffff');
  sh.setFrozenRows(1);
  return sh;
}
/** Metas gravadas, da mais nova para a mais antiga. Não cria nada: planilha sem metas devolve lista vazia. */
function pedMetas_(ss) {
  var a = ss.getSheetByName('Metas'), b = ss.getSheetByName('Metas por cliente'), porId = {}, l = [];
  if (!a) return l;
  a.getDataRange().getValues().slice(1).forEach(function (r) {
    if (!String(r[0])) return;
    var m = { id: String(r[0]), marca: String(r[1]), colecao: String(r[2]), meta: Number(r[3]) || 0, clientes: [] };
    porId[m.id] = m; l.unshift(m);
  });
  if (b) b.getDataRange().getValues().slice(1).forEach(function (r) {
    var m = porId[String(r[0])];
    if (m) m.clientes.push({ cnpj: pedCnpj_(r[3]), nome: String(r[4]), cidade: String(r[5]), rep: String(r[7]).toLowerCase(), meta: Number(r[8]) || 0 });
  });
  return l;
}
/** Representante sem "Vê todos os pedidos": só os clientes dele; a meta é a soma deles.
 *  Venda feita por outro para um cliente dele conta no atendimento (outros), sem mostrar o pedido. */
function pedMetasRep_(metas, pedidos, email) {
  return metas.map(function (m) {
    var cs = m.clientes.filter(function (c) { return c.rep === email; }).map(function (c) {
      var o = pedidos.filter(function (p) { return !p.cancelado && p.repEmail !== email && mktNorm_(p.marca) === mktNorm_(m.marca) && mktNorm_(p.colecao) === mktNorm_(m.colecao) && (p.cnpj && c.cnpj ? p.cnpj === c.cnpj : mktNorm_(p.cliente) === mktNorm_(c.nome)); });
      c.outros = { ped: o.length, valor: o.reduce(function (s, p) { return s + p.valor; }, 0) };
      return c;
    });
    return { id: m.id, marca: m.marca, colecao: m.colecao, meta: cs.reduce(function (s, c) { return s + c.meta; }, 0), clientes: cs };
  }).filter(function (m) { return m.clientes.length; });
}
function salvarMeta_(n, token, d) {
  var x = pedSessao_(n, token), t = pedTxt_; d = d || {};
  if (!x.metas) erroAmigavel_('Só o master pode lançar ou alterar metas.');
  var ss = pedPlanilha_().getParent(), metas = pedMetas_(ss), id = t(d.id, 40), antes = null;
  if (id) { antes = metas.filter(function (m) { return m.id === id; })[0]; if (!antes) erroAmigavel_('Meta não encontrada. Atualize a tela.'); }
  else { id = pedId_(d.chave); antes = metas.filter(function (m) { return m.id === id; })[0] || null; }
  var marca = t(d.marca, 60), colecao = t(d.colecao, 80), meta = Math.round(Number(d.meta) * 100) / 100;
  if (!marca) erroAmigavel_('Escolha a marca.');
  if (!colecao) erroAmigavel_('Informe a coleção.');
  if (!(meta > 0) || meta > 1e10) erroAmigavel_('Informe a meta geral da coleção.');
  if (metas.some(function (m) { return m.id !== id && mktNorm_(m.marca) === mktNorm_(marca) && mktNorm_(m.colecao) === mktNorm_(colecao); })) erroAmigavel_('A coleção ' + colecao + ' da ' + marca + ' já tem meta. Edite a que existe.');
  var nomes = {}, visto = {}; mktReps_().forEach(function (r) { nomes[r.email] = r.nome; });
  var cs = (Array.isArray(d.clientes) ? d.clientes : []).map(function (c) {
    var o = { cnpj: pedCnpj_(c.cnpj), nome: t(c.nome), cidade: t(c.cidade, 80), rep: t(c.rep).toLowerCase(), meta: Math.round((Number(c.meta) || 0) * 100) / 100 };
    if (o.cnpj.length !== 14 || !o.nome || visto[o.cnpj]) erroAmigavel_('Confira os clientes da meta: ' + (o.nome || o.cnpj || 'sem nome') + '.');
    visto[o.cnpj] = true;
    if (!(o.meta >= 0) || o.meta > 1e10) erroAmigavel_('Confira a meta de ' + o.nome + '.');
    if (!nomes[o.rep] && !(antes && antes.clientes.some(function (a) { return a.rep === o.rep; }))) erroAmigavel_('Escolha o representante responsável de ' + o.nome + '.');
    return o;
  });
  if (!cs.length) erroAmigavel_('Marque pelo menos um cliente.');
  /* primeiro os clientes, depois a meta: se parar no meio, basta salvar de novo */
  var b = pedAba_(ss, 'Metas por cliente', PED_METAS_CLI_), vb = b.getDataRange().getValues().slice(1), velhas = vb.length;
  vb = vb.filter(function (r) { return String(r[0]) && String(r[0]) !== id; }).map(function (r) { return r.slice(0, 9); }).concat(cs.map(function (c) { return [id, marca, colecao, c.cnpj, c.nome, c.cidade, nomes[c.rep] || c.rep, c.rep, c.meta]; }));
  var mais = vb.length + 1 - b.getMaxRows(); if (mais > 0) b.insertRowsAfter(b.getMaxRows(), mais + 200);
  b.getRange(2, 1, vb.length, 9).setNumberFormats(vb.map(function () { return ['@', '@', '@', '@', '@', '@', '@', '@', 'R$ #,##0.00']; })).setValues(vb);
  if (velhas > vb.length) b.getRange(vb.length + 2, 1, velhas - vb.length, 9).clearContent();
  var a = pedAba_(ss, 'Metas', PED_METAS_), va = a.getDataRange().getValues(), li = 0;
  for (var i = 1; i < va.length; i++) if (String(va[i][0]) === id) li = i + 1;
  if (!li) li = a.getLastRow() + 1;
  if (li > a.getMaxRows()) a.insertRowsAfter(a.getMaxRows(), 50);
  a.getRange(li, 1, 1, 6).setNumberFormats([['@', '@', '@', 'R$ #,##0.00', '@', 'dd/mm/yyyy hh:mm']]).setValues([[id, marca, colecao, meta, x.nome, new Date()]]);
  return { meta: { id: id, marca: marca, colecao: colecao, meta: meta, clientes: cs } };
}

/* ---------- cópia do pedido (anexos) ---------- */
function pedPasta_() {
  var p = PropertiesService.getScriptProperties(), id = p.getProperty('PEDIDOS_PASTA');
  if (id) return DriveApp.getFolderById(id);
  var f = DriveApp.createFolder('Cópias de pedidos - Collab Paradise');
  p.setProperty('PEDIDOS_PASTA', f.getId());
  return f;
}
function pedAcha_(x, sh, id) {
  var p = pedLinhas_(sh).filter(function (y) { return y.id === String(id); })[0];
  if (!p || (!x.todos && p.repEmail !== x.email)) erroAmigavel_('Pedido não encontrado. Atualize a tela.');
  return p;
}
/** Recebe o arquivo em partes (base64). Na última, junta tudo, grava na pasta e liga ao pedido. */
function enviarAnexo_(n, token, pedidoId, nome, i, total, b64) {
  var x = pedSessao_(n, token);
  if (!x.lanca) erroAmigavel_('Seu acesso não permite anexar arquivos.');
  nome = String(nome || '').replace(/[\\\/:*?"<>|]+/g, ' ').replace(/\s+/g, ' ').trim(); if (nome.length > 120) nome = nome.slice(0, 100) + nome.slice(nome.lastIndexOf('.')).slice(0, 6);
  var ext = (/\.([a-z]+)$/i.exec(nome) || ['', ''])[1].toLowerCase(), mime = PED_ANEXO_TIPOS_[ext];
  if (!mime) erroAmigavel_('Esse tipo de arquivo não é aceito. Use PDF, foto ou planilha.');
  i = Number(i) || 0; total = Number(total) || 1;
  if (total < 1 || total > 8 || i < 0 || i >= total || typeof b64 !== 'string' || !b64 || b64.length > 3000008) erroAmigavel_('Envio inválido. Tente de novo.');
  var lock = LockService.getScriptLock(); lock.waitLock(30000);   // a pasta e a linha do pedido não podem ser mexidas por dois ao mesmo tempo
  try {
    var sh = pedPlanilha_(), p = pedAcha_(x, sh, pedidoId), pasta = pedPasta_();
    if (total > 1) {
      var tmp = subpasta_(pasta, 'Envios em andamento'), it;
      var pre = 'envio-' + Utilities.base64EncodeWebSafe(Utilities.computeDigest(Utilities.DigestAlgorithm.MD5, token + '|' + p.id + '|' + nome, Utilities.Charset.UTF_8)).replace(/\W/g, '').slice(0, 16) + '.parte-';
      if (i === 0) { it = tmp.getFiles(); while (it.hasNext()) { var v = it.next(); if (v.getName().indexOf(pre) === 0) v.setTrashed(true); } }
      tmp.createFile(pre + ('00' + i).slice(-3), b64, 'text/plain');
      if (i < total - 1) return { ok: true, recebido: i + 1 };
      var partes = {}, nomes = []; it = tmp.getFiles();
      while (it.hasNext()) { var f = it.next(); if (f.getName().indexOf(pre) === 0) { if (!partes[f.getName()]) nomes.push(f.getName()); partes[f.getName()] = f; } }
      nomes.sort();
      b64 = nomes.map(function (k) { return partes[k].getBlob().getDataAsString(); }).join('');
      nomes.forEach(function (k) { partes[k].setTrashed(true); });
      if (nomes.length !== total) erroAmigavel_('O envio chegou incompleto. Tente de novo.');
    }
    var bytes = Utilities.base64Decode(b64);
    if (!bytes.length) erroAmigavel_('O arquivo chegou vazio. Tente de novo.');
    if (bytes.length > 15 * 1048576) erroAmigavel_('O arquivo passa de 15 MB.');
    var anx = pedAnexos_(sh.getRange(p.linha, 1, 1, PED_COLUNAS_.length).getValues()[0]);
    var ja = anx.filter(function (a) { return a.nome === nome && a.t === bytes.length; })[0];   // a resposta se perdeu e o app mandou de novo
    if (!ja) {
      if (anx.length >= 5) erroAmigavel_('Cada pedido aceita até 5 arquivos.');
      var arq = pasta.createFile(Utilities.newBlob(bytes, mime, (p.marca + ' ' + p.colecao + ' - ' + p.cliente + ' - ').replace(/[\\\/:*?"<>|]+/g, ' ') + nome));
      ja = { id: arq.getId(), nome: nome, t: bytes.length }; anx.push(ja);
      sh.getRange(p.linha, 21).setNumberFormat('@').setValue(JSON.stringify(anx));
      SpreadsheetApp.flush();
    }
    p.anexos = anx.map(function (a) { return { id: a.id, nome: a.nome }; }); delete p.linha;
    return { id: ja.id, pedido: p };
  } finally { lock.releaseLock(); }
}
function abrirAnexo_(n, token, pedidoId, anexoId) {
  var x = pedSessao_(n, token), p = pedAcha_(x, pedPlanilha_(), pedidoId), a = p.anexos.filter(function (y) { return y.id === String(anexoId); })[0];
  if (!a) erroAmigavel_('Arquivo não encontrado nesse pedido.');
  var f; try { f = DriveApp.getFileById(a.id); } catch (e) { erroAmigavel_('Esse arquivo não está mais no Drive.'); }
  return { nome: a.nome, tipo: PED_ANEXO_TIPOS_[a.nome.split('.').pop().toLowerCase()] || 'application/octet-stream', b64: Utilities.base64Encode(f.getBlob().getBytes()) };
}
ACOES_SERVIDOR_.pedidosAcesso = pedidosAcesso_;
ACOES_SERVIDOR_.dadosPedidos = dadosPedidos_;
ACOES_SERVIDOR_.salvarPedido = salvarPedido_;
ACOES_SERVIDOR_.salvarCancelamento = salvarCancelamento_;
ACOES_SERVIDOR_.salvarImportacao = salvarImportacao_;
ACOES_SERVIDOR_.salvarMeta = salvarMeta_;
ACOES_SERVIDOR_.enviarAnexo = enviarAnexo_;
ACOES_SERVIDOR_.abrirAnexo = abrirAnexo_;
