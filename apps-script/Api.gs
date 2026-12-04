/**
 * Porta de dados do app da Central (celular e computador).
 * O app (pedidos.collabparadise.com.br) chama POST no /exec com um texto JSON: { acao: '...', args: [...] }.
 * Usa as mesmas regras da Central (função api), então login, senhas, liberações e cadastros são os mesmos.
 * Não muda nada na Central que já funciona no navegador: só acrescenta esta entrada.
 */
var ACOES_APP_DIRETAS_ = {
  dadosCatalogo: function (a) { return dadosCatalogo(a[0], a[1], a[2]); },
  fotoCatalogo: function (a) { return fotoCatalogo(a[0], a[1], a[2]); },
  modeloCatalogo: function (a) { return modeloCatalogo(a[0], a[1], a[2], a[3]); },
  enviarEmail: function (a) { return enviarEmail(a[0], a[1]); },
  // página do catálogo (a mesma da Central), para o app abrir com os dados da sessão dele
  pagina: function (a) {
    var id = String(a[0] || ''), pag = PAGINAS_[id];
    if (!pag) return { ok: false, erro: 'Catálogo desconhecido.' };
    return HtmlService.createHtmlOutputFromFile(pag.arquivo).getContent().split('%%CAT%%').join(id);
  }
};

function doPost(e) {
  var r;
  try {
    var q = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    var acao = String(q.acao || ''), args = Array.isArray(q.args) ? q.args : [];
    if (acao === 'versao') r = { ok: true, dados: { servidor: 'central', hora: new Date().toISOString() } };
    else if (ACOES_APP_DIRETAS_[acao]) {
      var d = ACOES_APP_DIRETAS_[acao](args);
      r = d && d.ok === false ? d : { ok: true, dados: d };
    } else r = api(acao, args);
  } catch (x) {
    console.error(x);
    r = { ok: false, erro: 'Não foi possível falar com a Central. Tente de novo.' };
  }
  return ContentService.createTextOutput(JSON.stringify(r)).setMimeType(ContentService.MimeType.JSON);
}
