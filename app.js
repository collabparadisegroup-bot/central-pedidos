/* Central de Pedidos Collab Paradise · app (PWA)
   Fala com a mesma Central do Apps Script (doPost -> api), então o login e os dados são os mesmos do computador. */
(function () {
'use strict';

/* ---------- utilidades ---------- */
const $app = document.getElementById('app');
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const dig = s => String(s || '').replace(/\D/g, '');
const fmtCnpj = v => { const d = dig(v).slice(0, 14); return d.replace(/^(\d{2})(\d)/, '$1.$2').replace(/^(\d{2})\.(\d{3})(\d)/, '$1.$2.$3').replace(/\.(\d{3})(\d)/, '.$1/$2').replace(/(\d{4})(\d)/, '$1-$2'); };
const iniciais = n => String(n || '?').trim().split(/\s+/).slice(0, 2).map(x => x[0]).join('').toUpperCase();
const store = {
  get(k) { try { return JSON.parse(localStorage.getItem('cp_' + k)); } catch (e) { return null; } },
  set(k, v) { try { localStorage.setItem('cp_' + k, JSON.stringify(v)); } catch (e) { } },
  del(k) { try { localStorage.removeItem('cp_' + k); } catch (e) { } }
};
function toast(t) { const el = document.getElementById('toast'); el.textContent = t; el.classList.add('on'); clearTimeout(toast._t); toast._t = setTimeout(() => el.classList.remove('on'), 2600); }

/* ---------- conversa com a Central ---------- */
async function api(acao, ...args) {
  let res;
  try {
    // text/plain evita a checagem extra do navegador (CORS) e o Apps Script aceita normalmente
    res = await fetch(window.CENTRAL.api, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ acao, args }), redirect: 'follow' });
  } catch (e) { throw new Error('Sem conexão com a internet. Confira e tente de novo.'); }
  let r;
  try { r = await res.json(); } catch (e) { throw new Error('A Central não respondeu como esperado. Tente de novo em instantes.'); }
  if (!r.ok) {
    if (/sessão expirou|entre de novo/i.test(r.erro || '')) { sair(true); }
    throw new Error(r.erro || 'Erro inesperado.');
  }
  return r.dados;
}

/* ---------- estado ---------- */
let S = store.get('sessao') || null;      // { token, papel, nome, ... }
let D = null;                             // dados da tela (dadosRep / dadosCliente)
let tela = 'login', aba = 'inicio';
let at = {};                              // atendimento em montagem: { cnpj, marcaId, colecaoId, segmentoId }

function salvarSessao(r) {
  const nome = r.papel === 'cliente' ? (r.cliente.fantasia || r.cliente.razao) : r.papel === 'rep' ? r.rep.nome : r.papel === 'backoffice' ? r.bo.nome : 'Master';
  S = { token: r.token, papel: r.papel, nome };
  store.set('sessao', S);
  if (r.papel === 'cliente') D = { cliente: r.cliente, marcas: r.marcas, grupo: r.grupo, reps: r.reps };
}
function sair(expirou) {
  if (S && !expirou) api('sair', S.token).catch(() => { });
  S = null; D = null; MKD = null; mkPode = false; EST = null; estPode = false; estOut = {}; window.PedidosTela.limpar(); store.del('sessao');
  tela = 'login'; render();
  if (expirou) toast('Sua sessão expirou. Entre de novo.');
}

/* ---------- desenho das telas ---------- */
const LOGO = `<svg class="logo" viewBox="0 0 64 64" aria-label="Collab Paradise"><path d="M14 58V22a18 18 0 1 1 18 18h-6" fill="none" stroke="#ad0005" stroke-width="9"/><path d="M24 56V24a8 8 0 1 1 8 8" fill="none" stroke="#141414" stroke-width="6"/><rect x="10" y="54" width="10" height="8" fill="#141414"/></svg>`;
const ICON = {
  inicio: '<svg viewBox="0 0 20 20"><path d="M3 9l7-6 7 6v8H3z" fill="currentColor"/></svg>',
  pedidos: '<svg viewBox="0 0 20 20"><rect x="3" y="3" width="14" height="14" rx="3" fill="none" stroke="currentColor" stroke-width="2"/><path d="M7 8h6M7 12h4" stroke="currentColor" stroke-width="2"/></svg>',
  clientes: '<svg viewBox="0 0 20 20"><circle cx="8" cy="8" r="3" fill="none" stroke="currentColor" stroke-width="2"/><path d="M3 17c1-3 3-4 5-4s4 1 5 4" fill="none" stroke="currentColor" stroke-width="2"/></svg>',
  conta: '<svg viewBox="0 0 20 20"><circle cx="10" cy="7" r="3.5" fill="none" stroke="currentColor" stroke-width="2"/><path d="M3.5 18c1-4 4-5 6.5-5s5.5 1 6.5 5" fill="none" stroke="currentColor" stroke-width="2"/></svg>'
};
function tabbar() {
  const tabs = S.papel === 'cliente' ? ['inicio', 'pedidos', 'conta'] : ['inicio', 'pedidos', 'clientes', 'conta'];
  const nomes = { inicio: S.papel === 'master' ? 'Painel' : 'Início', pedidos: 'Pedidos', clientes: 'Clientes', conta: 'Conta' };
  return `<nav class="tabbar"><div>${tabs.map(t => `<button data-tab="${t}" class="${aba === t ? 'on' : ''}">${ICON[t]}${nomes[t]}</button>`).join('')}</div></nav>`;
}
function topo(titulo, voltar) {
  return `<header class="top">${voltar ? `<button class="back" data-go="${voltar}" aria-label="Voltar">‹</button>` : ''}<h2>${esc(titulo)}</h2>${!voltar && S ? `<button class="av" data-tab="conta" aria-label="Conta">${esc(iniciais(S.nome))}</button>` : ''}</header>`;
}
function render() {
  const f = TELAS[tela] || TELAS.login;
  $app.innerHTML = f();
  window.scrollTo(0, 0);
  olhinhos();
  const pos = POS[tela]; if (pos) pos();
}
/* olhinho nos campos de senha: toca para ver a senha, toca de novo para esconder */
const OLHO = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><circle cx="12" cy="12" r="3" fill="none" stroke="currentColor" stroke-width="2"/></svg>';
const OLHO_X = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><circle cx="12" cy="12" r="3" fill="none" stroke="currentColor" stroke-width="2"/><path d="M4 4l16 16" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
function olhinhos() {
  $app.querySelectorAll('input[type=password]').forEach(inp => {
    const w = document.createElement('div'); w.className = 'pw';
    inp.parentNode.insertBefore(w, inp); w.appendChild(inp);
    const b = document.createElement('button'); b.type = 'button'; b.className = 'olho';
    b.setAttribute('aria-label', 'Mostrar senha'); b.innerHTML = OLHO;
    b.addEventListener('click', ev => {
      ev.stopPropagation();
      const ver = inp.type === 'password';
      inp.type = ver ? 'text' : 'password';
      b.innerHTML = ver ? OLHO_X : OLHO;
      b.setAttribute('aria-label', ver ? 'Esconder senha' : 'Mostrar senha');
    });
    w.appendChild(b);
  });
}

/* ---------- 1. login ---------- */
let loginTipo = store.get('ultimoTipo') || 'cliente', loginMsg = '';
const TELAS = {};
const POS = {};
TELAS.login = () => `
  <main class="main" style="padding-bottom:40px">
    ${LOGO}
    <div class="hello"><h1>Collab Paradise</h1><h1>Pedidos</h1><p>Conectando as melhores marcas com o seu negócio.</p></div>
    ${loginTipo === 'master' ? `
      <div class="card"><b>Acesso master</b>
        <form id="fLogin"><label class="lbl" for="lSenha">Senha master</label><input class="inp" id="lSenha" type="password" autocomplete="current-password" required>
        <div style="height:14px"></div><button class="btn" type="submit">Entrar</button></form>
        <button class="lnk" data-tipo="cliente">← Voltar</button>
      </div>` : `
      <div class="seg" role="tablist"><button data-tipo="cliente" class="${loginTipo === 'cliente' ? 'on' : ''}">Sou cliente</button><button data-tipo="rep" class="${loginTipo === 'rep' ? 'on' : ''}">Sou representante</button></div>
      <form id="fLogin">
        ${loginTipo === 'cliente'
          ? `<label class="lbl" for="lLogin">CNPJ da loja</label><input class="inp" id="lLogin" inputmode="numeric" autocomplete="username" placeholder="00.000.000/0000-00" value="${esc(fmtCnpj(store.get('ultimoCnpj') || ''))}" required>`
          : `<label class="lbl" for="lLogin">E-mail</label><input class="inp" id="lLogin" type="email" inputmode="email" autocomplete="username" placeholder="seu@email.com.br" value="${esc(store.get('ultimoEmail') || '')}" required>`}
        <label class="lbl" for="lSenha">Senha</label><input class="inp" id="lSenha" type="password" autocomplete="current-password" required>
        <div style="display:flex;justify-content:flex-end"><button class="lnk" type="button" id="bEsqueci">Esqueci a senha</button></div>
        <button class="btn" type="submit">Entrar</button>
      </form>
      <p class="mut small" style="text-align:center;margin-top:14px">${loginTipo === 'cliente' ? 'Primeiro acesso? Use os 6 primeiros números do CNPJ como senha e crie a sua.' : 'O backoffice também entra por aqui.'}</p>`}
    ${loginMsg ? `<div class="err">${esc(loginMsg)}</div>` : ''}
    ${loginTipo !== 'master' ? `<div class="card cadloj"><b>Quer revender nossas marcas?</b><p class="mut small">Ainda não é cliente? Cadastre sua loja e a Collab Paradise entra em contato.</p><button class="btn" type="button" data-go="lojista">CADASTRE-SE</button></div>` : ''}
    ${loginTipo !== 'master' ? `<p style="text-align:center;margin-top:28px"><button class="lnk mut" style="color:var(--mut);font-weight:500" data-tipo="master">Acesso master</button></p>` : ''}
  </main>`;
POS.login = () => {
  const l = document.getElementById('lLogin');
  if (l && loginTipo === 'cliente') l.addEventListener('input', () => { l.value = fmtCnpj(l.value); });
  document.getElementById('fLogin').addEventListener('submit', async ev => {
    ev.preventDefault();
    const btn = ev.target.querySelector('button[type=submit]'); btn.disabled = true; btn.textContent = 'Entrando…';
    const senha = document.getElementById('lSenha').value;
    try {
      let r;
      if (loginTipo === 'master') r = await api('loginMaster', senha);
      else if (loginTipo === 'cliente') { store.set('ultimoCnpj', dig(l.value)); r = await api('loginCliente', l.value, senha); }
      else { store.set('ultimoEmail', l.value.trim()); r = await api('loginRep', l.value.trim(), senha); }
      store.set('ultimoTipo', loginTipo === 'master' ? 'cliente' : loginTipo);
      loginMsg = '';
      if (r.trocarSenha) { troca = r; tela = 'troca'; return render(); }
      salvarSessao(r);
      if (r.sugerirTroca) toast('Dica: troque a senha inicial em Conta.');
      aba = 'inicio'; tela = 'home'; render();
    } catch (e) { loginMsg = e.message; render(); }
  });
  const be = document.getElementById('bEsqueci');
  if (be) be.addEventListener('click', () => { esq = { login: l.value, etapa: 1 }; tela = 'esqueci'; render(); });
};

/* ---------- 1b. primeiro acesso (troca obrigatória) ---------- */
let troca = null, trocaMsg = '';
TELAS.troca = () => `
  ${topo('Primeiro acesso', 'login')}
  <main class="main">
    <p>Olá, <b>${esc(troca.nome)}</b>. Crie sua senha e informe um e-mail para recuperar o acesso quando precisar.</p>
    <form id="fTroca">
      <label class="lbl" for="tEmail">E-mail para recuperação</label><input class="inp" id="tEmail" type="email" inputmode="email" value="${esc(troca.email || '')}" required>
      <label class="lbl" for="tTel">Telefone / WhatsApp (com DDD)</label><input class="inp" id="tTel" inputmode="tel" value="${esc(troca.tel || '')}">
      <label class="lbl" for="tSenha">Nova senha</label><input class="inp" id="tSenha" type="password" autocomplete="new-password" required>
      <p style="font-size:13px;color:#666;margin:8px 0 0">Confira se o e-mail está certo: é para ele que mandamos o código se você esquecer a senha.</p>
      <div style="height:16px"></div>
      <button class="btn" type="submit">Salvar e entrar</button>
    </form>
    ${trocaMsg ? `<div class="err">${esc(trocaMsg)}</div>` : ''}
  </main>`;
POS.troca = () => document.getElementById('fTroca').addEventListener('submit', async ev => {
  ev.preventDefault();
  const v = id => document.getElementById(id).value.trim();
  const btn = ev.target.querySelector('button'); btn.disabled = true;
  troca.email = v('tEmail'); troca.tel = v('tTel');
  try {
    const r = await api('definirSenha', troca.tokenTroca, { email: v('tEmail'), tel: v('tTel'), senha: document.getElementById('tSenha').value });
    troca = null; trocaMsg = '';
    salvarSessao(r); aba = 'inicio'; tela = 'home'; render(); toast('Senha criada. Bem-vindo!');
  } catch (e) { trocaMsg = e.message; render(); }
});

/* ---------- 1c. esqueci a senha ---------- */
let esq = { login: '', etapa: 1 }, esqMsg = '';
TELAS.esqueci = () => `
  ${topo('Esqueci a senha', 'login')}
  <main class="main">
    <form id="fEsq">
      <label class="lbl" for="eLogin">CNPJ ou e-mail de acesso</label><input class="inp" id="eLogin" value="${esc(esq.login)}" required ${esq.etapa === 2 ? 'readonly' : ''}>
      ${esq.etapa === 2 ? `<label class="lbl" for="eCod">Código que chegou no e-mail</label><input class="inp" id="eCod" inputmode="numeric" autocomplete="one-time-code" required>
        <label class="lbl" for="eSenha">Nova senha</label><input class="inp" id="eSenha" type="password" autocomplete="new-password" required>` : ''}
      <div style="height:16px"></div>
      <button class="btn" type="submit">${esq.etapa === 1 ? 'Enviar código' : 'Salvar nova senha'}</button>
    </form>
    ${esqMsg ? `<div class="${esq.etapa === 2 && esq.enviado ? 'ok' : 'err'}">${esc(esqMsg)}</div>` : ''}
  </main>`;
POS.esqueci = () => document.getElementById('fEsq').addEventListener('submit', async ev => {
  ev.preventDefault();
  const btn = ev.target.querySelector('button'); btn.disabled = true;
  try {
    if (esq.etapa === 1) {
      esq.login = document.getElementById('eLogin').value.trim();
      const r = await api('esqueciSenha', esq.login);
      esq.etapa = 2; esq.enviado = true; esqMsg = 'Enviamos um código para ' + ((r && (r.email || r.para)) || 'o seu e-mail de recuperação') + '.';
      return render();
    }
    const r = await api('recuperarSenha', esq.login, document.getElementById('eCod').value.trim(), document.getElementById('eSenha').value);
    esq = { login: '', etapa: 1 }; esqMsg = '';
    salvarSessao(r); aba = 'inicio'; tela = 'home'; render(); toast('Senha trocada.');
  } catch (e) { esq.enviado = false; esqMsg = e.message; render(); }
});

/* ---------- 2. início ---------- */
async function carregar() {
  if (S.papel === 'cliente') D = await api('dadosCliente', S.token);
  else if (S.papel === 'master') D = await api('dadosMaster', S.token);
  else {
    const r = await Promise.all([api('dadosRep', S.token), api('marketingAcesso', S.token).catch(() => ({ pode: false }))]);
    D = r[0]; mkPode = !!r[1].pode;
    // backoffice com o acesso "estoques" vê o botão (a Central diz se pode)
    if (S.papel === 'backoffice') api('statusEstoques', S.token).then(st => { estPode = true; EST = st; if (tela === 'home' && aba === 'inicio') render(); }).catch(() => { estPode = false; });
  }
}
TELAS.home = () => {
  if (!D) { carregar().then(render).catch(e => { $app.innerHTML = topo('Início') + `<main class="main"><div class="err">${esc(e.message)}</div><div style="height:12px"></div><button class="btn sec" id="bTenta">Tentar de novo</button></main>`; document.getElementById('bTenta').onclick = render; }); return topo('Olá, ' + (S.nome || '').split(' ')[0]) + '<div class="spin"></div>' + tabbar(); }
  const corpo = { inicio: inicio, pedidos: pedidos, clientes: clientes, conta: conta }[aba] || inicio;
  return corpo() + tabbar();
};
function inicio() {
  if (S.papel === 'master') return topo('Painel master') + `<main class="main">
    <div class="list">${['Clientes', 'Representantes', 'Marcas e coleções', 'Grupos de lojas', 'Atender cliente', 'Aprovações', 'Estoques', 'Backoffice', 'Senhas e bloqueios', 'Marketing', 'Pedidos e metas'].map(x => `<button class="item" data-mp="${x}"><span class="t"><b>${x}</b></span><span class="arr">›</span></button>`).join('')}</div>
    <p class="mut small" style="margin-top:12px">Em construção: cada área abre igual à do computador.</p></main>`;
  if (S.papel === 'cliente') {
    const ms = (D.marcas || []);
    return topo('Olá, ' + (S.nome || '')) + `<main class="main">
      ${repSelect()}
      <div class="sec-t"><b>Suas marcas</b><span class="mut small">${esc(D.cliente.cidade || '')}</span></div>
      ${ms.length ? `<div class="brands">${ms.map(m => `<button class="brand" data-marca="${esc(m.id)}">${esc(m.nome)}<small>${esc(m.segmento ? m.segmento.nome : (m.tipo === 'Link' ? 'abre o portal ↗' : 'liberada'))}</small></button>`).join('')}</div>`
        : `<div class="empty">Nenhuma marca liberada ainda. Fale com o seu representante.</div>`}
      ${(D.grupo || []).length > 1 ? `<div class="sec-t"><b>Lojas do grupo</b><span class="mut small">${D.grupo.length} lojas</span></div><div class="list">${D.grupo.map(l => `<div class="item"><span class="t"><b>${esc(l.fantasia || l.razao)}</b><span class="s">${esc(fmtCnpj(l.cnpj))} · ${esc(l.cidade || '')}</span></span></div>`).join('')}</div>` : ''}
    </main>`;
  }
  return topo('Olá, ' + (S.nome || '').split(' ')[0]) + `<main class="main">
    <button class="btn" data-go="novo">+ Novo atendimento</button>
    ${mkPode ? `<div style="height:10px"></div><button class="btn sec" data-go="mkt">Marketing · lojistas interessados</button>` : ''}
    ${estPode ? `<div style="height:10px"></div><button class="btn sec" data-go="est">Estoques · atualizar catálogos</button>` : ''}
    <div class="sec-t"><b>Continuar de onde parou</b><span class="mut small">salvo sozinho</span></div>
    <div class="empty small">Os pedidos em andamento vão aparecer aqui.</div>
    ${D.podeAprovarCad && D.pendentes ? `<div class="card" style="border-color:var(--red)"><b>${D.pendentes} cadastro(s) para aprovar</b></div>` : ''}
  </main>`;
}
/* controle de vendas já validadas na fábrica (pedidos.js, o mesmo arquivo da Central do computador) */
function pedidos() { return topo(S.papel === 'cliente' ? 'Pedidos' : 'Pedidos e metas') + (S.papel === 'cliente' ? '' : '<main class="main" id="pedBox"></main>') + (S.papel !== 'cliente' ? '' : `<main class="main"><div class="empty">Histórico de pedidos: em construção.</div></main>`); }
function clientes() {
  const cs = (D && D.clientes) || [];
  return topo('Clientes') + `<main class="main"><button class="btn sec" data-novocli="1">+ Cadastrar cliente</button><div style="height:12px"></div><div class="search"><input class="inp" id="cBusca" placeholder="Buscar por nome, CNPJ ou cidade"></div><div style="height:10px"></div>
    <div class="list" id="cLista">${listaClientes(cs, '')}</div></main>`;
}
function listaClientes(cs, q) {
  const t = q.toLowerCase(), d = dig(q);
  const f = cs.filter(c => !q || (c.fantasia + ' ' + c.razao + ' ' + c.cidade).toLowerCase().includes(t) || (d && dig(c.cnpj).includes(d))).slice(0, 60);
  return f.length ? f.map(c => `<button class="item${at.cnpj === c.cnpj ? ' sel' : ''}" data-cli="${esc(c.cnpj)}"><span class="sq">${esc(iniciais(c.fantasia || c.razao))}</span><span class="t"><b>${esc(c.fantasia || c.razao)}</b><span class="s">${esc(fmtCnpj(c.cnpj))} · ${esc(c.cidade || '')}</span></span>${c.pendente ? '<span class="chip w">em aprovação</span>' : ''}</button>`).join('')
    : `<div class="empty small">Nenhum cliente encontrado.</div>`;
}
function conta() {
  return topo('Conta') + `<main class="main">
    <div class="card"><b>${esc(S.nome)}</b><div class="mut small">${{ cliente: 'Cliente', rep: 'Representante', backoffice: 'Backoffice', master: 'Master' }[S.papel]}</div></div>
    <div style="height:14px"></div>
    ${S.papel !== 'master' ? `<button class="btn sec" data-go="senha">Trocar senha</button><div style="height:10px"></div>` : ''}
    <button class="btn sec" id="bSair">Sair</button>
    <p class="mut small" style="text-align:center;margin-top:18px">Versão ${esc(window.CENTRAL.versao)}</p>
  </main>`;
}
POS.home = () => {
  const pb = document.getElementById('pedBox'); if (pb) window.PedidosTela.abrir(pb, { api, token: S.token, toast });
  const b = document.getElementById('bSair'); if (b) b.onclick = () => sair(false);
  const cr = document.getElementById('cRep'); if (cr) cr.onchange = () => store.set('repCli', cr.value);
  const cb = document.getElementById('cBusca');
  if (cb) cb.addEventListener('input', () => { document.getElementById('cLista').innerHTML = listaClientes(D.clientes || [], cb.value); });
};

/* ---------- 3. novo atendimento (representante) ---------- */
TELAS.novo = () => {
  const cli = (D.clientes || []).find(c => c.cnpj === at.cnpj);
  const ms = (D.marcas || []);
  const m = ms.find(x => x.id === at.marcaId);
  const fx = segFixa(cli, m); if (fx && !at.segmentoId) at.segmentoId = fx.id;
  return topo('Novo atendimento', 'home') + `<main class="main">
    <span class="lbl" style="margin-top:0">1. Cliente <span class="small">(sem cliente vira orçamento)</span></span>
    ${cli ? `<div class="card" style="display:flex;align-items:center;gap:10px"><span class="t" style="flex:1"><b>${esc(cli.fantasia || cli.razao)}</b><div class="mut small">${esc(fmtCnpj(cli.cnpj))} · ${esc(cli.cidade || '')}</div></span><button class="lnk" data-editcli="${esc(cli.cnpj)}" style="margin-right:12px">Editar</button><button class="lnk" data-go="escolherCli">Trocar</button></div>`
      : `<button class="btn sec" data-go="escolherCli">Escolher cliente</button>`}
    <span class="lbl">2. Marca</span>
    <div class="brands">${ms.map(x => `<button class="brand${at.marcaId === x.id ? ' on' : ''}${x.liberadaRep ? '' : ' off'}" data-pick="${esc(x.id)}">${esc(x.nome)}<small>${x.tipo === 'Link' ? 'abre o portal ↗' : x.liberadaRep ? (cli && cli.lib && !cli.lib[x.id] ? 'vai p/ aprovação' : 'liberada') : 'vai p/ aprovação'}</small></button>`).join('')}</div>
    ${m && segFixa(cli, m) && (m.segmentos || []).length > 1 ? `<span class="lbl">Segmentação</span><div class="brands">${m.segmentos.map(s => { const cad = s.id === segFixa(cli, m).id;
        return `<button class="brand${at.segmentoId === s.id ? ' on' : ''}" data-seg="${esc(s.id)}" style="min-height:62px;font-size:17px">${esc(s.nome)}<small${cad ? ' style="color:#1f7a3a;font-weight:700"' : ''}>${cad ? '✓ cadastrada do cliente' : 'vai p/ aprovação'}</small></button>`; }).join('')}</div>
      ${at.segmentoId && at.segmentoId !== segFixa(cli, m).id ? `<div class="card" style="border-color:var(--warn);margin-top:10px"><b>Segmentação diferente da cadastrada</b><div class="mut small">O pedido vai para aprovação.</div></div>` : ''}`
      : m && segFixa(cli, m) ? `<span class="lbl">Segmentação</span><div class="card" style="padding:12px 14px"><b>${esc(segFixa(cli, m).nome)}</b> <span class="mut small">· cadastrada do cliente</span></div>`
      : m && (m.segmentos || []).length > 1 ? `<label class="lbl" for="nSeg">Segmentação</label><select class="inp" id="nSeg">${m.segmentos.map(s => `<option value="${esc(s.id)}"${at.segmentoId === s.id ? ' selected' : ''}>${esc(s.nome)}</option>`).join('')}</select>` : ''}
    ${m && (m.colecoes || []).length ? `<span class="lbl">3. Pedido</span><div class="list">${m.colecoes.map(c => `<button class="item" data-col="${esc(c.id)}"><span class="t"><b>${esc(c.nome)}</b><span class="s">${esc(c.tipo || '')}${c.categoria ? ' · ' + esc(c.categoria) : ''}</span></span><span class="arr">›</span></button>`).join('')}</div>` : ''}
  </main>`;
};
/* cliente já liberado na marca: a segmentação é a do cadastro e não pode ser trocada no atendimento */
function segFixa(cli, m) {
  if (!cli || !m || !cli.lib || !Object.prototype.hasOwnProperty.call(cli.lib, m.id)) return null;
  const sid = cli.lib[m.id]; if (!sid) return null;
  return (m.segmentos || []).find(s => s.id === sid) || { id: sid, nome: (cli.libNome && cli.libNome[m.id]) || sid };
}
POS.novo = () => {
  const cli = (D.clientes || []).find(c => c.cnpj === at.cnpj), m = (D.marcas || []).find(x => x.id === at.marcaId), f = segFixa(cli, m);
  if (f && !at.segmentoId) at.segmentoId = f.id; const s = document.getElementById('nSeg'); if (s) { at.segmentoId = at.segmentoId || s.value; s.onchange = () => { at.segmentoId = s.value; }; } };
TELAS.escolherCli = () => topo('Escolher cliente', 'novo') + `<main class="main"><button class="btn sec" data-novocli="1">+ Cadastrar cliente</button><div style="height:12px"></div><div class="search"><input class="inp" id="cBusca" placeholder="Buscar por nome, CNPJ ou cidade" autofocus></div><div style="height:10px"></div><div class="list" id="cLista">${listaClientes(D.clientes || [], '')}</div></main>`;
POS.escolherCli = POS.home;
async function abrirColecao(colId) {
  const m = (D.marcas || []).find(x => x.id === at.marcaId);
  if (!m) return;
  if (m.tipo === 'Link' && m.link) { window.open(m.link, '_blank', 'noopener'); return; }
  at.colecaoId = colId;
  const seg = at.segmentoId || (m.segmentos && m.segmentos[0] && m.segmentos[0].id) || '';
  carregando('Abrindo o catálogo…');
  try {
    if (at.cnpj) {
      const r = await api('iniciarAtendimento', S.token, m.id, at.cnpj, seg, colId);
      const cli = (D.clientes || []).find(c => c.cnpj === at.cnpj) || {};
      const irmas = cli.grupo ? (D.clientes || []).filter(c => c.grupo && c.grupo === cli.grupo) : [cli];
      await abrirCatalogo({ modo: 'pedido', origem: S.papel, rep: S.papel === 'rep' && D.rep ? D.rep : null, cliente: r.cliente, marca: r.marca, segmento: r.segmento, colecao: r.colecao,
        aprovacao: r.precisaAprovacao, aprovacaoMotivo: r.motivo || '', grupo: lojasCtx(irmas, r.marca.id, m.segmentos || []) });
    } else {
      const r = await api('iniciarOrcamento', S.token, m.id, seg, colId);
      await abrirCatalogo({ modo: 'orcamento', origem: S.papel, rep: S.papel === 'rep' && D.rep ? D.rep : null, cliente: null, marca: r.marca, segmento: r.segmento, colecao: r.colecao,
        aprovacao: !!r.precisaAprovacao, aprovacaoMotivo: r.motivo || '' });
    }
  } catch (e) { render(); toast(e.message); }
}

/* ---------- catálogos: os mesmos da Central, abertos dentro do app ----------
   A página do catálogo vem da Central (ação "pagina") e roda aqui com uma "ponte" no lugar do google.script.run.
   Assim regras, grades, PDF, Excel e envio por e-mail são exatamente os da Central, e atualizar um catálogo lá atualiza aqui. */
const CATALOGOS = { 'hurley-pe': { link: 'https://b2b.surfco.com.br/' } };
function lojasCtx(lojas, marcaId, segs) {
  return (lojas || []).map(c => { const lib = !!(c.lib && Object.prototype.hasOwnProperty.call(c.lib, marcaId)); const sid = lib ? c.lib[marcaId] : ''; const s = (segs || []).find(x => x.id === sid);
    return { cnpj: c.cnpj, razao: c.razao, fantasia: c.fantasia, liberada: lib, segId: sid, segNome: s ? s.nome : ((c.libNome && c.libNome[marcaId]) || '') }; });
}
function carregando(t) { $app.innerHTML = `<div class="boot"><div class="spin"></div><p>${esc(t)}</p></div>`; }
async function abrirCatalogo(ctx, reabrir) {
  const nb = /new\s*balance/i.test((ctx.marca && ctx.marca.nome) || '');
  if (ctx.colecao && !ctx.colecao.catalogo && ctx.colecao.tipo === 'Pronta entrega' && nb) ctx.colecao = Object.assign({}, ctx.colecao, { catalogo: 'nb-pe' });
  if (ctx.colecao && !ctx.colecao.catalogo && /meia/i.test(ctx.colecao.nome || '') && nb) ctx.colecao = Object.assign({}, ctx.colecao, { catalogo: 'nb-meias' });
  const id = ctx.colecao && ctx.colecao.catalogo;
  if (!id) { render(); toast('O catálogo desta coleção ainda não foi montado na Central.'); return; }
  if (CATALOGOS[id] && CATALOGOS[id].link) { render(); window.open(CATALOGOS[id].link, '_blank', 'noopener'); return; }
  try {
    sessionStorage.setItem('cp_sess', JSON.stringify({ token: S.token, papel: S.papel, nome: S.nome }));
    localStorage.setItem('cp_atend', JSON.stringify(Object.assign({ t: Date.now() }, ctx)));
    if (id === 'oakley-portal') sessionStorage.setItem('cp_material', JSON.stringify({ t: Date.now(), marca: ctx.marca.nome, link: ctx.marca.link || '' }));
    sessionStorage.setItem('cp_app_volta', JSON.stringify({ tela: S.papel === 'cliente' ? 'home' : 'novo', at: { cnpj: at.cnpj, marcaId: at.marcaId, segmentoId: at.segmentoId } }));
    sessionStorage.setItem('cp_app_cat', JSON.stringify(ctx));   // para reabrir o mesmo catálogo se a tela for atualizada
  } catch (e) { }
  const html = await api('pagina', id);
  const volta = location.href.split('#')[0] + '#voltar';
  const ponte = `<script>(${ponteCentral.toString()})(${JSON.stringify(window.CENTRAL.api)}, ${reabrir ? 'true' : 'false'});<\/script>`;
  let pag = String(html).split('%%BASE%%').join(volta);
  pag = /<head[^>]*>/i.test(pag) ? pag.replace(/<head[^>]*>/i, m => m + ponte) : ponte + pag;
  history[reabrir ? 'replaceState' : 'pushState']({ cat: id }, '', location.href.split('#')[0] + '#catalogo');
  document.open(); document.write(pag); document.close();
}
/* roda dentro da página do catálogo: faz google.script.run.withSuccessHandler(f).algo(args) virar chamada à Central */
function ponteCentral(URL_API, REABRIR) {
  function chamar(fn, args, ok, falha) {
    var corpo = fn === 'api' ? { acao: args[0], args: args[1] || [] } : { acao: fn, args: args };
    fetch(URL_API, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(corpo) })
      .then(function (r) { return r.json(); })
      .then(function (r) { if (fn === 'api') return ok && ok(r); ok && ok(r && r.ok && Object.prototype.hasOwnProperty.call(r, 'dados') ? r.dados : r); })
      .catch(function (e) { falha ? falha(e) : console.error(e); });
  }
  function corredor(ok, falha) {
    return new Proxy({}, { get: function (_, nome) {
      if (nome === 'withSuccessHandler') return function (f) { return corredor(f, falha); };
      if (nome === 'withFailureHandler') return function (f) { return corredor(ok, f); };
      if (nome === 'withUserObject') return function () { return corredor(ok, falha); };
      return function () { chamar(String(nome), Array.prototype.slice.call(arguments), ok, falha); };
    } });
  }
  window.google = { script: { run: corredor(null, null), host: { close: function () { }, setHeight: function () { } } } };
  window.addEventListener('popstate', function () { location.reload(); });
  /* lembra o e-mail de cada CNPJ neste aparelho e preenche sozinho em "Clientes do atendimento".
     Quando a tela é atualizada (puxar para baixo), confirma a janela sozinho e o pedido segue de onde estava. */
  var EK = 'cp_app_emails';
  function dig(v) { return String(v || '').replace(/\D/g, ''); }
  function lidos() { try { return JSON.parse(localStorage.getItem(EK) || '{}') || {}; } catch (e) { return {}; } }
  function emailOk(v) { return /^[^\s@;,]+@[^\s@;,]+\.[^\s@;,]+$/.test(v); }
  function linhas() { return Array.prototype.slice.call(document.querySelectorAll('#cliRows > *')).map(function (r) { return { cn: r.querySelector('.cn'), rz: r.querySelector('.rz'), em: r.querySelector('.em') }; }).filter(function (l) { return l.cn && l.em; }); }
  document.addEventListener('click', function (e) {
    if (!(e.target && e.target.closest && e.target.closest('#cliOk'))) return;
    var m = lidos(), mudou = false;
    linhas().forEach(function (l) { var c = dig(l.cn.value), v = l.em.value.trim().toLowerCase(); if (c.length === 14 && emailOk(v) && m[c] !== v) { m[c] = v; mudou = true; } });
    if (mudou) try { localStorage.setItem(EK, JSON.stringify(m)); } catch (x) { }
  }, true);
  var auto = !!REABRIR, tentativas = 0;
  function ver(ov) {
    if (!ov.classList.contains('on')) return;
    var m = lidos(), todas = linhas(), cheio = todas.length > 0;
    todas.forEach(function (l) {
      var c = dig(l.cn.value);
      if (!l.em.value.trim() && m[c]) l.em.value = m[c];
      if (!emailOk(l.em.value.trim()) || (l.rz && !l.rz.value.trim())) cheio = false;
    });
    if (auto && cheio) { auto = false; setTimeout(function () { var b = document.getElementById('cliOk'); if (b && ov.classList.contains('on')) b.click(); }, 150); }
  }
  var espera = setInterval(function () {
    var ov = document.getElementById('ovCli');
    if (ov) { clearInterval(espera); new MutationObserver(function () { ver(ov); }).observe(ov, { attributes: true, attributeFilter: ['class'] }); ver(ov); }
    else if (++tentativas > 100) clearInterval(espera);
  }, 200);
  if (auto) setTimeout(function () { auto = false; }, 30000);
}
TELAS.catalogo = () => topo((at.ctx && at.ctx.marca ? at.ctx.marca.nome : 'Catálogo') + (at.ctx && at.ctx.colecao ? ' · ' + at.ctx.colecao.nome : ''), S.papel === 'cliente' ? 'home' : 'novo') + `<main class="main">
  ${at.ctx && at.ctx.motivo ? `<div class="card" style="border-color:var(--warn)"><b>Vai para aprovação</b><div class="mut small">${esc(at.ctx.motivo)}</div></div><div style="height:12px"></div>` : ''}
  <div class="empty">O catálogo novo para o celular está em construção.</div></main>`;

/* ---------- cliente: coleção e representante ---------- */
let cliMarca = null;
TELAS.cliColecao = () => topo(cliMarca.nome, 'home') + `<main class="main">
  ${repSelect()}
  <span class="lbl">Qual pedido?</span>
  <div class="list">${(cliMarca.colecoes || []).map(c => `<button class="item" data-ccol="${esc(c.id)}"><span class="t"><b>${esc(c.nome)}</b><span class="s">${esc(c.tipo || '')}${c.categoria ? ' · ' + esc(c.categoria) : ''}</span></span><span class="arr">›</span></button>`).join('')}</div></main>`;
POS.cliColecao = () => { const s = document.getElementById('cRep'); if (s) s.onchange = () => store.set('repCli', s.value); };
function repSelect() {
  const reps = (D && D.reps) || []; if (!reps.length) return '';
  const atual = store.get('repCli') || '';
  return `<label class="lbl" for="cRep" style="margin-top:0">Representante responsável</label><select class="inp" id="cRep"><option value="">Selecione…</option>${reps.map(r => `<option value="${esc(r.email)}"${atual === r.email ? ' selected' : ''}>${esc(r.nome)}</option>`).join('')}</select>`;
}
async function abrirCliente(m, col) {
  const email = store.get('repCli') || '';
  const rp = ((D && D.reps) || []).find(r => r.email === email);
  if (!rp) { cliMarca = m; tela = 'cliColecao'; render(); toast('Escolha o representante responsável.'); return; }
  carregando('Abrindo o catálogo…');
  try {
    await abrirCatalogo({ modo: 'pedido', origem: 'cliente', rep: { nome: rp.nome, email: rp.email }, cliente: { cnpj: D.cliente.cnpj, razao: D.cliente.razao, fantasia: D.cliente.fantasia },
      marca: { id: m.id, nome: m.nome, link: m.link || '' }, segmento: m.segmento, colecao: col, aprovacao: false, grupo: lojasCtx(D.grupo, m.id, []) });
  } catch (e) { render(); toast(e.message); }
}

/* ---------- cadastro do cliente pelo representante (completo, como o do master) ---------- */
const EXTRA = [['endereco', 'Endereço'], ['numero', 'Número'], ['complemento', 'Complemento'], ['bairro', 'Bairro'], ['cep', 'CEP'], ['uf', 'UF'], ['ie', 'Inscrição estadual (preencher à mão)'], ['telefone', 'Telefone'], ['emailEmp', 'E-mail da empresa'], ['situacaoRF', 'Situação cadastral (Receita)'], ['socios', 'Sócios']];
let cf = null; // { orig, volta, d: {cnpj,razao,fantasia,cidade,grupo,extra,lib}, pend, msg, busca }
function abrirCliForm(c, volta) {
  cf = { orig: c ? c.cnpj : null, volta: volta || tela, pend: c && c.libPend || {}, msg: '', busca: '',
    d: { cnpj: c ? c.cnpj : '', razao: c ? c.razao : '', fantasia: c ? c.fantasia : '', cidade: c ? c.cidade : '', grupo: c ? (c.grupo || '') : '',
      extra: Object.assign({}, c && c.extra || {}), lib: Object.assign({}, c ? c.lib : {}) } };
  if (c) Object.keys(cf.pend).forEach(k => { if (!(k in cf.d.lib)) cf.d.lib[k] = cf.pend[k].seg || ''; });
  if (!c && at.marcaId) cf.d.lib[at.marcaId] = '';
  tela = 'cliForm'; render();
}
function lerForm() {
  if (!cf) return; const v = id => { const e = document.getElementById(id); return e ? e.value.trim() : ''; };
  Object.assign(cf.d, { cnpj: cf.orig || v('fCnpj'), razao: v('fRazao'), fantasia: v('fFant'), cidade: v('fCid'), grupo: v('fGrupo') });
  EXTRA.forEach(([k]) => { cf.d.extra[k] = v('fx_' + k); });
  const lib = {}; document.querySelectorAll('[data-libm]').forEach(r => { const cb = r.querySelector('input'), sel = r.querySelector('select'); if (cb.checked) lib[r.dataset.libm] = sel ? sel.value : ''; });
  cf.d.lib = lib;
}
TELAS.cliForm = () => {
  const d = cf.d, ms = D.marcas || [], grupos = [...new Set((D.clientes || []).map(x => x.grupo).filter(Boolean))];
  const direto = D.cadastraDireto || D.podeAprovarCad;
  const campo = (id, t, val, extra) => `<label class="lbl" for="${id}">${t}</label><input class="inp" id="${id}" value="${esc(val)}"${extra || ''}>`;
  return topo(cf.orig ? 'Editar cliente' : 'Cadastrar cliente', cf.volta) + `<main class="main">
    <p class="mut small" style="margin:0 0 4px">${direto ? (cf.orig ? 'As mudanças valem na hora.' : 'O cliente já entra cadastrado e liberado nas marcas marcadas.') : 'O cadastro fica sujeito a aprovação. Você já pode atender o cliente.'}</p>
    <label class="lbl" for="fCnpj">CNPJ</label>
    <div style="display:flex;gap:8px"><input class="inp" id="fCnpj" inputmode="numeric" placeholder="00.000.000/0000-00" value="${esc(fmtCnpj(d.cnpj))}" style="flex:1;min-width:0"${cf.orig ? ' readonly style="flex:1;min-width:0;background:#f1efeb"' : ''}>${cf.orig ? '' : '<button class="btn sec" id="bBusca" type="button" style="width:auto;flex:none;padding:0 14px">Buscar</button>'}</div>
    ${cf.busca ? `<div class="mut small" style="margin-top:6px">${cf.busca}</div>` : ''}
    ${campo('fRazao', 'Razão social', d.razao)}${campo('fFant', 'Nome fantasia', d.fantasia)}${campo('fCid', 'Cidade / UF', d.cidade)}
    ${campo('fGrupo', 'Grupo / rede (opcional)', d.grupo, ' list="dlG"')}<datalist id="dlG">${grupos.map(g => `<option value="${esc(g)}">`).join('')}</datalist>
    <details class="card" style="margin-top:14px"${cf.orig ? '' : ' open'}><summary style="font-weight:700;cursor:pointer">Endereço, contato e sócios</summary>
      ${EXTRA.map(([k, t]) => k === 'socios' ? `<label class="lbl" for="fx_${k}">${t}</label><textarea class="inp" id="fx_${k}" rows="3">${esc(d.extra[k] || '')}</textarea>` : campo('fx_' + k, t, d.extra[k] || '', k === 'situacaoRF' ? ' readonly' : '')).join('')}
    </details>
    <span class="lbl" style="margin-top:18px">Marcas liberadas</span>
    <div class="list">${ms.map(m => { const on = Object.prototype.hasOwnProperty.call(d.lib, m.id), segs = (m.segmentos || []);
      return `<div class="item libr" data-libm="${esc(m.id)}" style="flex-wrap:wrap;gap:8px"><label style="display:flex;align-items:center;gap:10px;flex:1;min-width:140px;font-weight:700"><input type="checkbox" style="width:20px;height:20px;accent-color:var(--red)"${on ? ' checked' : ''}> ${esc(m.nome)}${cf.pend[m.id] ? ' <span class="chip w">em aprovação</span>' : ''}</label>
        ${segs.length ? `<select class="inp" style="width:auto;min-width:150px;padding:9px 10px"${on ? '' : ' disabled'}><option value="">Segmentação…</option>${segs.map(sg => `<option value="${esc(sg.id)}"${d.lib[m.id] === sg.id ? ' selected' : ''}>${esc(sg.nome)}</option>`).join('')}</select>` : '<span class="mut small">sem segmentação</span>'}</div>`; }).join('')}</div>
    ${cf.msg ? `<div class="err">${esc(cf.msg)}</div>` : ''}
    <div style="height:16px"></div><button class="btn" id="bSalvaCli">${cf.orig ? 'Salvar cliente' : 'Cadastrar cliente'}</button>
    <div style="height:24px"></div></main>`;
};
POS.cliForm = () => {
  const c = document.getElementById('fCnpj');
  if (c && !cf.orig) c.addEventListener('input', () => { c.value = fmtCnpj(c.value); if (dig(c.value).length === 14 && !document.getElementById('fRazao').value) buscarCnpj(); });
  const bb = document.getElementById('bBusca'); if (bb) bb.onclick = buscarCnpj;
  document.querySelectorAll('[data-libm]').forEach(r => { const cb = r.querySelector('input'), sel = r.querySelector('select'); if (sel) cb.onchange = () => { sel.disabled = !cb.checked; if (cb.checked && !sel.value) sel.focus(); }; });
  document.getElementById('bSalvaCli').onclick = salvarCliForm;
};
async function salvarCliForm() {
  lerForm();
  const falta = (D.marcas || []).find(m => Object.prototype.hasOwnProperty.call(cf.d.lib, m.id) && (m.segmentos || []).length && !cf.d.lib[m.id]);
  if (falta) { cf.msg = 'Escolha a segmentação de ' + falta.nome + '.'; return render(); }
  const b = document.getElementById('bSalvaCli'); b.disabled = true; b.textContent = 'Salvando…';
  try {
    const r = await api(cf.orig ? 'editarClienteRep' : 'cadastrarClienteRep', S.token, cf.d);
    D = await api('dadosRep', S.token);
    const novo = !cf.orig, volta = cf.volta; cf = null;
    at.cnpj = r.cliente.cnpj; at.segmentoId = '';
    tela = novo || volta === 'novo' ? 'novo' : volta; render();
    toast(novo ? (r.aprovado ? 'Cliente cadastrado' : 'Cliente cadastrado. Aguardando aprovação.') : (r.aprovado || !r.pedidos ? 'Cliente salvo' : 'Cliente salvo. Mudança de marca aguardando aprovação.'));
  } catch (e) { cf.msg = e.message; render(); }
}
function lerCnpj(fonte, j) {
  const titulo = s => String(s || '').toLowerCase().replace(/(^|[\s\/-])(\S)/g, (m, a, b) => a + b.toUpperCase()).replace(/\b(De|Da|Do|Das|Dos|E)\b/g, w => w.toLowerCase());
  const cep = v => { const d = dig(v); return d.length === 8 ? d.slice(0, 5) + '-' + d.slice(5) : v || ''; };
  if (fonte === 'cnpja') { const a = j.address || {}, co = j.company || {};
    return { razao: co.name || '', fantasia: j.alias || '', cidade: a.city ? titulo(a.city) + (a.state ? '/' + a.state : '') : '',
      extra: { endereco: a.street || '', numero: a.number || '', complemento: a.details || '', bairro: a.district || '', cep: cep(a.zip), uf: a.state || '',
        telefone: (j.phones || []).map(p => '(' + p.area + ') ' + p.number).join(' / '), emailEmp: ((j.emails || [])[0] || {}).address || '', situacaoRF: (j.status || {}).text || '',
        socios: (co.members || []).map(m => ((m.person || {}).name || '') + (m.role && m.role.text ? ' (' + m.role.text + ')' : '')).filter(Boolean).join('\n') } }; }
  return { razao: j.razao_social || '', fantasia: j.nome_fantasia || '', cidade: j.municipio ? titulo(j.municipio) + (j.uf ? '/' + j.uf : '') : '',
    extra: { endereco: [j.descricao_tipo_de_logradouro, j.logradouro].filter(Boolean).join(' '), numero: j.numero || '', complemento: j.complemento || '', bairro: j.bairro || '', cep: cep(j.cep), uf: j.uf || '',
      telefone: [j.ddd_telefone_1, j.ddd_telefone_2].filter(Boolean).map(t => { const d = dig(t); return d.length >= 10 ? '(' + d.slice(0, 2) + ') ' + d.slice(2) : t; }).join(' / '), emailEmp: j.email || '', situacaoRF: j.descricao_situacao_cadastral || '',
      socios: (j.qsa || []).map(x => (x.nome_socio || '') + (x.qualificacao_socio ? ' (' + x.qualificacao_socio + ')' : '')).filter(Boolean).join('\n') } };
}
async function buscarCnpj() {
  lerForm(); const d = dig(cf.d.cnpj);
  if (d.length !== 14) { cf.busca = 'Digite os 14 números do CNPJ.'; return render(); }
  cf.busca = 'Consultando a Receita Federal…'; render();
  try {
    let r;
    try { r = await api('consultarCnpj', S.token, d); }
    catch (e) {
      if (!/CONSULTA_NO_NAVEGADOR/.test(e.message)) throw e;
      for (const [f, u] of [['cnpja', 'https://open.cnpja.com/office/' + d], ['brasilapi', 'https://brasilapi.com.br/api/cnpj/v1/' + d]]) {
        try { const x = await fetch(u, { headers: { Accept: 'application/json' } }); if (x.status === 404) throw Object.assign(new Error('CNPJ não encontrado na Receita Federal.'), { fim: true }); if (x.ok) { r = { fonte: f, dados: await x.json() }; break; } } catch (z) { if (z.fim) throw z; }
      }
      if (!r) throw new Error('A consulta de CNPJ não respondeu. Preencha à mão.');
    }
    const x = lerCnpj(r.fonte, r.dados);
    if (x.razao) cf.d.razao = x.razao.toUpperCase(); if (x.fantasia || !cf.d.fantasia) cf.d.fantasia = x.fantasia || x.razao; if (x.cidade) cf.d.cidade = x.cidade;
    const ie = cf.d.extra.ie; Object.entries(x.extra).forEach(([k, v]) => { if (v) cf.d.extra[k] = v; }); cf.d.extra.ie = ie;
    const sit = (x.extra.situacaoRF || '').toLowerCase();
    cf.busca = sit && !/ativ/.test(sit) ? `<b style="color:#8a0004">Atenção: situação na Receita "${esc(x.extra.situacaoRF)}".</b> Confira antes de cadastrar.` : 'Dados preenchidos pela Receita Federal. Confira e preencha a inscrição estadual.';
  } catch (e) { cf.busca = `<span style="color:#8a0004">${esc(e.message)}</span>`; }
  render();
}

/* ---------- trocar senha ---------- */
let senhaMsg = '';
TELAS.senha = () => topo('Trocar senha', 'home') + `<main class="main"><form id="fSenha">
  <label class="lbl" for="sA">Senha atual</label><input class="inp" id="sA" type="password" autocomplete="current-password" required>
  <label class="lbl" for="sN">Nova senha</label><input class="inp" id="sN" type="password" autocomplete="new-password" required>
  <div style="height:16px"></div><button class="btn" type="submit">Salvar</button></form>${senhaMsg ? `<div class="err">${esc(senhaMsg)}</div>` : ''}</main>`;
POS.senha = () => document.getElementById('fSenha').addEventListener('submit', async ev => {
  ev.preventDefault();
  try { await api('trocarSenha', S.token, document.getElementById('sA').value, document.getElementById('sN').value); senhaMsg = ''; aba = 'conta'; tela = 'home'; render(); toast('Senha trocada.'); }
  catch (e) { senhaMsg = e.message; render(); }
});

/* ---------- senhas e bloqueios (master) ---------- */
let sb = { tipo: 'cliente', q: '', sel: null, msg: '', ok: '', conf: '' };
function sbLista() {
  if (sb.tipo === 'cliente') return (D.clientes || []).map(c => ({ id: c.cnpj, nome: c.fantasia || c.razao, sub: fmtCnpj(c.cnpj) + (c.cidade ? ' · ' + c.cidade : ''), login: dig(c.cnpj), ativo: c.ativo, o: c }));
  const l = sb.tipo === 'rep' ? (D.reps || []) : (D.backoffice || []);
  return l.map(r => ({ id: r.email, nome: r.nome || r.email, sub: r.email, login: r.email, ativo: r.ativo, o: r }));
}
function sbSit(x) {
  const v = ((D && D.senhas) || {})[sb.tipo + ':' + String(x.login).toLowerCase()];
  if (v === 'pessoal') return { t: 'senha própria', c: 'g' };
  if (v === 'provisória') return { t: 'senha provisória', c: 'w' };
  if (sb.tipo === 'cliente') return { t: 'senha inicial (' + x.login.slice(0, 6) + ')', c: 'w' };
  if (sb.tipo === 'rep') return x.o.temSenha ? { t: 'senha definida pelo master', c: 'w' } : { t: 'senha padrão (@collab)', c: 'w' };
  return x.o.temSenha ? { t: 'senha definida pelo master', c: 'w' } : { t: 'sem senha', c: 'r' };
}
function sbFiltro(q) {
  const t = q.toLowerCase(), d = dig(q);
  const f = sbLista().filter(x => !q || (x.nome + ' ' + x.sub).toLowerCase().includes(t) || (d && dig(x.id).includes(d))).slice(0, 80);
  return f.length ? f.map(x => { const s = sbSit(x); return `<button class="item" data-sbsel="${esc(x.id)}"><span class="t"><b>${esc(x.nome)}</b><span class="s">${esc(x.sub)}</span></span>${x.ativo ? `<span class="chip ${s.c}">${esc(s.t.split(' (')[0])}</span>` : '<span class="chip r">bloqueado</span>'}<span class="arr">›</span></button>`; }).join('')
    : `<div class="empty small">Ninguém encontrado.</div>`;
}
TELAS.senhas = () => {
  if (!D || !D.senhas) { carregar().then(render).catch(e => toast(e.message)); return topo('Senhas e bloqueios', 'home') + '<div class="spin"></div>'; }
  const tps = [['cliente', 'Clientes'], ['rep', 'Representantes'], ['backoffice', 'Backoffice']];
  return topo('Senhas e bloqueios', 'home') + `<main class="main">
    <div class="seg" style="grid-template-columns:1fr 1fr 1fr">${tps.map(([k, n]) => `<button data-sbtipo="${k}" class="${sb.tipo === k ? 'on' : ''}">${n}</button>`).join('')}</div>
    <div style="height:10px"></div><div class="search"><input class="inp" id="sbBusca" placeholder="${sb.tipo === 'cliente' ? 'Buscar por nome, CNPJ ou cidade' : 'Buscar por nome ou e-mail'}" value="${esc(sb.q)}"></div><div style="height:10px"></div>
    <div class="list" id="sbLista">${sbFiltro(sb.q)}</div>
    <p class="mut small" style="margin-top:12px">Toque em uma pessoa para redefinir a senha ou bloquear o acesso.</p></main>`;
};
POS.senhas = () => { const i = document.getElementById('sbBusca'); if (i) i.addEventListener('input', () => { sb.q = i.value; document.getElementById('sbLista').innerHTML = sbFiltro(i.value); }); };
TELAS.senhaDet = () => {
  const x = sbLista().find(y => y.id === sb.sel);
  if (!x) return topo('Senhas e bloqueios', 'senhas') + `<main class="main"><div class="empty">Não encontrado.</div></main>`;
  const s = sbSit(x), cf = sb.conf;
  const conf = (k, txt, txtConf, cls) => `<button class="btn${cls ? ' ' + cls : ''}" data-sbacao="${k}">${cf === k ? txtConf : txt}</button>`;
  let senha = '';
  if (sb.tipo === 'cliente') senha = conf('redef', 'Redefinir senha', 'Confirmar: voltar para a senha inicial') + `<p class="mut small" style="margin-top:8px">O cliente volta a entrar com os 6 primeiros números do CNPJ (${esc(x.login.slice(0, 6))}) e cria uma senha nova no próximo acesso.</p>`;
  else {
    if (sb.tipo === 'rep') senha = conf('padrao', 'Voltar para a senha padrão (@collab)', 'Confirmar: voltar para @collab') + '<div style="height:14px"></div>';
    senha += `<form id="fSbNova"><label class="lbl" for="sbNova">Ou definir uma senha provisória</label><input class="inp" id="sbNova" type="password" autocomplete="new-password" minlength="6" placeholder="mínimo 6 caracteres" required>
      <div style="height:10px"></div><button class="btn sec">Salvar senha provisória</button></form><p class="mut small" style="margin-top:8px">Passe a senha para a pessoa. ${sb.tipo === 'rep' ? 'Trocar depois é opcional.' : 'Ela entra com essa senha.'}</p>`;
  }
  return topo(x.nome, 'senhas') + `<main class="main">
    <div class="card"><b>${esc(x.nome)}</b><div class="mut small">${esc(x.sub)}</div>
      <div style="margin-top:10px;display:flex;gap:6px;flex-wrap:wrap"><span class="chip ${s.c}">${esc(s.t)}</span>${x.ativo ? '<span class="chip g">acesso liberado</span>' : '<span class="chip r">acesso bloqueado</span>'}</div></div>
    ${sb.ok ? `<div class="ok">${esc(sb.ok)}</div>` : ''}${sb.msg ? `<div class="err">${esc(sb.msg)}</div>` : ''}
    <span class="lbl" style="margin-top:18px">Senha</span>${senha}
    <span class="lbl" style="margin-top:22px">Acesso</span>
    ${x.ativo ? conf('bloq', 'Bloquear acesso', 'Confirmar: bloquear agora', 'sec') + '<p class="mut small" style="margin-top:8px">A pessoa sai na hora e não consegue entrar até você desbloquear.</p>'
      : conf('desbloq', 'Desbloquear acesso', 'Confirmar: desbloquear') + '<p class="mut small" style="margin-top:8px">A pessoa volta a entrar com a senha que já tinha.</p>'}
  </main>`;
};
POS.senhaDet = () => { const f = document.getElementById('fSbNova'); if (f) f.addEventListener('submit', ev => { ev.preventDefault(); sbAcao('nova', document.getElementById('sbNova').value); }); };
async function sbAcao(k, nova) {
  const x = sbLista().find(y => y.id === sb.sel); if (!x) return;
  if (k !== 'nova' && sb.conf !== k) { sb.conf = k; sb.msg = ''; sb.ok = ''; return render(); }
  sb.conf = ''; sb.msg = ''; sb.ok = '';
  document.querySelectorAll('#app button').forEach(b => { b.disabled = true; });
  try {
    if (k === 'redef') { const r = await api('redefinirSenhaCliente', S.token, x.o.cnpj); sb.ok = 'Senha redefinida. O cliente entra com ' + r.padrao + ' e cria uma nova.'; }
    else if (k === 'padrao') { await api('salvarRep', S.token, Object.assign({}, x.o, { limparSenha: true }), x.o.email); sb.ok = 'Pronto. O representante entra com @collab.'; }
    else if (k === 'nova') {
      if (String(nova || '').length < 6) throw new Error('A senha precisa ter pelo menos 6 caracteres.');
      await api(sb.tipo === 'rep' ? 'salvarRep' : 'salvarBackoffice', S.token, Object.assign({}, x.o, { senha: nova }), x.o.email); sb.ok = 'Senha provisória salva. Passe para a pessoa.';
    } else if (k === 'bloq' || k === 'desbloq') {
      const at2 = Object.assign({}, x.o, { ativo: k === 'desbloq' });
      if (sb.tipo === 'cliente') await api('salvarCliente', S.token, at2, x.o.cnpj);
      else await api(sb.tipo === 'rep' ? 'salvarRep' : 'salvarBackoffice', S.token, at2, x.o.email);
      sb.ok = k === 'bloq' ? 'Acesso bloqueado.' : 'Acesso desbloqueado.';
    }
    D = await api('dadosMaster', S.token);
  } catch (e) { sb.msg = e.message; }
  render();
}

/* ---------- cadastre-se (lojista interessado, sem login) ---------- */
const MKT_MARCAS = ['Oakley', 'New Balance', 'Fila', 'Kipling', 'The North Face', 'Fjällräven', 'OUS', 'Approve', 'Hurley', 'Rusty', 'Hang Loose'];
const MKT_UFS = ['AC', 'AL', 'AP', 'AM', 'BA', 'CE', 'DF', 'ES', 'GO', 'MA', 'MT', 'MS', 'MG', 'PA', 'PB', 'PR', 'PE', 'PI', 'RJ', 'RN', 'RS', 'RO', 'RR', 'SC', 'SP', 'SE', 'TO'];
const fmtTel = v => { const d = dig(v).slice(0, 11); if (d.length < 3) return d; if (d.length < 7) return '(' + d.slice(0, 2) + ') ' + d.slice(2); if (d.length < 11) return '(' + d.slice(0, 2) + ') ' + d.slice(2, 6) + '-' + d.slice(6); return '(' + d.slice(0, 2) + ') ' + d.slice(2, 7) + '-' + d.slice(7); };
let lj = { ok: false, msg: '' };
TELAS.lojista = () => topo('Cadastre-se', 'login') + (lj.ok ? `<main class="main" style="text-align:center">
    <div class="okbig">✓</div><h2 style="margin:6px 0">Cadastro enviado!</h2>
    <p class="mut">Obrigado. Em breve a equipe da Collab Paradise entra em contato com a sua loja.</p>
    <div style="height:16px"></div><button class="btn" data-go="login">Voltar para o início</button></main>` : `<main class="main">
    <p class="mut" style="margin-top:0">Preencha os dados da sua loja e escolha as marcas que interessam. A Collab Paradise entra em contato.</p>
    <form id="fLoj">
      <label class="lbl" for="ljLoja">Nome da loja <i class="obr">*</i></label><input class="inp" id="ljLoja" maxlength="120" autocomplete="organization" required>
      <label class="lbl" for="ljComprador">Nome do comprador <i class="obr">*</i></label><input class="inp" id="ljComprador" maxlength="80" autocomplete="name" required>
      <label class="lbl" for="ljCidade">Cidade <i class="obr">*</i></label><input class="inp" id="ljCidade" maxlength="80" autocomplete="address-level2" required>
      <label class="lbl" for="ljUf">Estado <i class="obr">*</i></label><select class="inp" id="ljUf" required><option value="">Escolha</option>${MKT_UFS.map(u => `<option>${u}</option>`).join('')}</select>
      <label class="lbl" for="ljTel">Telefone / WhatsApp <i class="obr">*</i></label><input class="inp" id="ljTel" inputmode="tel" autocomplete="tel" placeholder="(00) 00000-0000" required>
      <label class="lbl" for="ljInsta">Instagram da loja <i class="obr">*</i></label><input class="inp" id="ljInsta" placeholder="@sualoja" maxlength="60" autocapitalize="off" required>
      <span class="lbl">Marcas de interesse <i class="obr">*</i> <span class="mut" style="text-transform:none;font-weight:500">(pode marcar várias)</span></span>
      <div class="mkmarcas">${MKT_MARCAS.map(m => `<label class="mkm"><input type="checkbox" value="${esc(m)}"><span>${esc(m)}</span></label>`).join('')}</div>
      <input id="ljSite" tabindex="-1" autocomplete="off" aria-hidden="true" style="position:absolute;left:-9999px;width:1px;height:1px">
      <p class="mut small" style="margin:14px 0 0"><i class="obr">*</i> Campos obrigatórios</p>
      <div style="height:12px"></div><button class="btn" type="submit">Enviar cadastro</button>
    </form>
    ${lj.msg ? `<div class="err">${esc(lj.msg)}</div>` : ''}
  </main>`);
POS.lojista = () => {
  const f = document.getElementById('fLoj'); if (!f) return;
  const v = lj.d || {};
  ['Loja', 'Comprador', 'Cidade', 'Uf', 'Tel', 'Insta'].forEach(k => { const el = document.getElementById('lj' + k); if (v[k]) el.value = v[k]; });
  (v.marcas || []).forEach(m => { const c = f.querySelector(`.mkm input[value="${m}"]`); if (c) c.checked = true; });
  const t = document.getElementById('ljTel'); t.addEventListener('input', () => { t.value = fmtTel(t.value); });
  f.addEventListener('submit', async ev => {
    ev.preventDefault();
    const g = k => document.getElementById('lj' + k).value;
    const marcas = [...f.querySelectorAll('.mkm input:checked')].map(x => x.value);
    lj.d = { Loja: g('Loja'), Comprador: g('Comprador'), Cidade: g('Cidade'), Uf: g('Uf'), Tel: g('Tel'), Insta: g('Insta'), marcas };
    const falta = !g('Loja').trim() ? 'Informe o nome da loja.' : !g('Comprador').trim() ? 'Informe o nome do comprador.' : !g('Cidade').trim() ? 'Informe a cidade.' : !g('Uf') ? 'Escolha o estado.' : dig(g('Tel')).length < 10 ? 'Informe o telefone com DDD.' : !g('Insta').replace(/[@\s]/g, '') ? 'Informe o Instagram da loja.' : !marcas.length ? 'Escolha pelo menos uma marca de interesse.' : '';
    if (falta) { lj.msg = falta; return render(); }
    const btn = f.querySelector('button[type=submit]'); btn.disabled = true; btn.textContent = 'Enviando…';
    try {
      await api('cadastrarLojista', { loja: g('Loja'), comprador: g('Comprador'), cidade: g('Cidade'), uf: g('Uf'), tel: g('Tel'), insta: g('Insta'), site: g('Site'), marcas });
      lj = { ok: true, msg: '' };
    } catch (e) { lj.msg = e.message; }
    render();
  });
};

/* ---------- Marketing: lojistas que se cadastraram (master e quem ele liberar) ---------- */
let MKD = null, mkPode = false, mkf = { q: '', marca: '', sit: '', resp: '', ver: 'meus' };
const mkVerMeus = () => MKD.eu && (!MKD.distribui || mkf.ver === 'meus');
const mkNorm = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]/g, '');
const mkFalta = c => c.marcas.some(m => !(c.resp || {})[m]);
const mkRepDe = e => (MKD.reps || []).find(r => r.email === e);
const mkNomeRep = e => e === MKD.eu ? 'você' : ((mkRepDe(e) || {}).nome || e);
function mkWaRep(c, m) {
  const r = mkRepDe(c.resp[m]) || { nome: '' };
  return 'https://wa.me/?text=' + encodeURIComponent('Olá' + (r.nome ? ', ' + r.nome.split(' ')[0] : '') + '! Novo lead ' + m + ' para você entrar em contato:\n' + c.loja + (c.comprador ? ' (comprador: ' + c.comprador + ')' : '') + '\n' + c.cidade + '/' + c.uf + '\nTelefone/WhatsApp: ' + c.tel + '\nInstagram: ' + c.insta);
}
function mkSelResp(c, m) {
  const n = mkNorm(m), reps = MKD.reps || [], v = c.resp[m] || '';
  const at = reps.filter(r => r.marcas.includes('*') || r.marcas.some(x => { const k = mkNorm(x); return k === n || (k.length > 2 && (k.includes(n) || n.includes(k))); })), ou = reps.filter(r => !at.includes(r));
  const op = r => `<option value="${esc(r.email)}"${r.email === v ? ' selected' : ''}>${esc(r.nome || r.email)}</option>`;
  return `<select class="inp mkresp${v ? '' : ' falta'}" data-mkl="${c.linha}" data-mkm="${esc(m)}" aria-label="Responsável ${esc(m)}"><option value="">Escolher representante</option>${at.length ? `<optgroup label="Atendem ${esc(m)}">${at.map(op).join('')}</optgroup>` : ''}${ou.length ? `<optgroup label="Outros representantes">${ou.map(op).join('')}</optgroup>` : ''}</select>`;
}
const mkPm = (c, m) => (c.pm || {})[m];
const mkItens = c => c.marcas.filter(m => mkPm(c, m));
function mkCampos(c, m) {
  const p = mkPm(c, m); if (!p) return '';
  return `<div class="mkf"><select class="inp mkav${p.aval ? ' av-' + mkNorm(p.aval) : ''}" data-mkav="${c.linha}" data-mkb="${esc(m)}" aria-label="Avaliação da loja ${esc(m)}"><option value="">Avaliar a loja</option>${(MKD.avaliacoes || []).map(a => `<option${a === p.aval ? ' selected' : ''}>${esc(a)}</option>`).join('')}</select><select class="inp mksit sit-${mkNorm(p.situacao)}" data-mksit="${c.linha}" data-mkb="${esc(m)}" aria-label="Situação ${esc(m)}">${MKD.situacoes.map(s => `<option${s === p.situacao ? ' selected' : ''}>${esc(s)}</option>`).join('')}</select></div><input class="inp mkobs" data-mkobs="${c.linha}" data-mkb="${esc(m)}" value="${esc(p.obs)}" placeholder="anotação de ${esc(m)}" aria-label="Observação ${esc(m)}">`;
}
function mkMarcasCel(c) {
  return c.marcas.map(m => `<div class="mkmb${mkPm(c, m) ? '' : ' so'}"><div class="mkmr"><span class="chip">${esc(m)}</span>${MKD.distribui ? mkSelResp(c, m) + (c.resp[m] ? `<a class="mkwa" href="${mkWaRep(c, m)}" target="_blank" rel="noopener">Avisar no WhatsApp</a>` : '') : `<span class="mut small">${c.resp[m] ? esc(mkNomeRep(c.resp[m])) : 'sem responsável'}</span>`}</div>${mkCampos(c, m)}</div>`).join('');
}
async function mkResp(linha, marca, email) {
  const c = MKD && MKD.cadastros.find(x => x.linha === linha); if (!c) return;
  try { const r = await api('salvarResponsavel', S.token, linha, marca, email); c.resp = r.resp; toast(!email ? 'Responsável retirado' : r.avisado ? 'Salvo. ' + mkNomeRep(email) + ' recebeu um e-mail com o lead.' : 'Salvo'); }
  catch (e) { toast(e.message); }
  render();
}
const mkWa = t => { let d = dig(t); if (d.length === 10 || d.length === 11) d = '55' + d; return 'https://wa.me/' + d; };
function mkFiltrados() {
  const q = mkf.q.toLowerCase();
  return MKD.cadastros.filter(c => (!mkVerMeus() || Object.values(c.resp || {}).includes(MKD.eu)) && (!q || (c.loja + ' ' + (c.comprador || '') + ' ' + c.cidade + ' ' + c.uf + ' ' + c.insta + ' ' + c.tel).toLowerCase().includes(q)) && (!mkf.marca || c.marcas.includes(mkf.marca)) && (!mkf.sit || mkItens(c).some(m => (!mkf.marca || m === mkf.marca) && mkPm(c, m).situacao === mkf.sit)) && (!mkf.resp || (mkf.resp === '-' ? mkFalta(c) : Object.values(c.resp || {}).includes(mkf.resp))));
}
function mkLista() {
  const el = document.getElementById('mkLista'), n = document.getElementById('mkN');
  if (n) n.textContent = mkFiltrados().length + ' de ' + MKD.cadastros.length;
  if (el) el.innerHTML = mkCards();
}
function mkCards() {
  const f = mkFiltrados();
  return f.length ? f.map(c => `<div class="card mkc">
      <div class="mkh"><b>${esc(c.loja)}</b><span class="mut small">${esc(c.data)}</span></div>
      <div class="mut small">${c.comprador ? 'Comprador: ' + esc(c.comprador) + ' · ' : ''}${esc(c.cidade)}/${esc(c.uf)}</div>
      <div class="mkct"><a href="${mkWa(c.tel)}" target="_blank" rel="noopener">WhatsApp ${esc(c.tel)}</a><a href="https://instagram.com/${encodeURIComponent(c.insta.replace(/^@/, ''))}" target="_blank" rel="noopener">${esc(c.insta)}</a></div>
      <div class="mkms">${mkMarcasCel(c)}</div>
    </div>`).join('') : `<div class="empty">${MKD.cadastros.length ? 'Nenhum cadastro com esses filtros.' : 'Nenhum lojista se cadastrou ainda.'}</div>`;
}
TELAS.mkt = () => {
  if (!MKD) {
    api('dadosMarketing', S.token).then(r => { MKD = r; if (tela === 'mkt') render(); }).catch(e => { toast(e.message); tela = 'home'; render(); });
    return topo('Marketing', 'home') + '<div class="spin"></div>';
  }
  const L = MKD.cadastros, cont = s => L.reduce((n, c) => n + mkItens(c).filter(m => mkPm(c, m).situacao === s).length, 0);
  const sel = (id, opts, v, todos) => `<select class="inp" id="${id}"><option value="">${todos}</option>${opts.map(o => { const [val, txt] = Array.isArray(o) ? o : [o, o]; return `<option value="${esc(val)}"${val === v ? ' selected' : ''}>${esc(txt)}</option>`; }).join('')}</select>`;
  const falta = L.filter(mkFalta).length;
  let lib = '';
  if (MKD.master) {
    const pessoas = ((D && D.reps) || []).filter(r => r.ativo !== false).map(r => ({ e: r.email, n: r.nome, t: 'Representante' }))
      .concat(((D && D.backoffice) || []).filter(r => r.ativo !== false).map(r => ({ e: r.email, n: r.nome, t: 'Backoffice' })));
    lib = `<div class="sec-t"><b>Quem mais pode ver e distribuir</b></div><p class="mut small" style="margin-top:0">Marque quem você libera. A pessoa vê todos os cadastros e escolhe os responsáveis. O representante escolhido vê os leads dele mesmo sem estar marcado aqui.</p>
      ${pessoas.length ? `<div class="list">${pessoas.map(p => `<label class="item"><input type="checkbox" data-mke="${esc(p.e)}"${MKD.liberados.includes(p.e) ? ' checked' : ''}><span class="t"><b>${esc(p.n || p.e)}</b><span class="s">${p.t} · ${esc(p.e)}</span></span></label>`).join('')}</div>
      <div style="height:10px"></div><button class="btn" data-mklib="1">Salvar liberações</button>` : `<div class="empty small">Nenhum representante ou backoffice cadastrado.</div>`}
      ${MKD.planilha ? `<p style="text-align:center;margin-top:16px"><a href="${esc(MKD.planilha)}" target="_blank" rel="noopener">Abrir a planilha no Google Drive ↗</a></p>` : ''}`;
  }
  return topo('Marketing', 'home') + `<main class="main">
    ${MKD.eu && MKD.distribui ? `<div class="seg" style="margin-bottom:10px"><button data-mkver="meus" class="${mkf.ver === 'meus' ? 'on' : ''}">Meus leads</button><button data-mkver="geral" class="${mkf.ver === 'geral' ? 'on' : ''}">Geral</button></div>` : ''}
    <p class="mut small" style="margin-top:0">${MKD.distribui ? 'Em cada marca, escolha o representante que vai entrar em contato: ele recebe um e-mail na hora. Avaliação, situação e anotação são de cada marca.' : 'Lojistas que a Collab passou para você entrar em contato. Avalie e atualize as marcas que estão com você.'}</p>
    <div class="mkkpi"><div><b>${L.length}</b><small>${MKD.distribui ? 'cadastros' : 'leads seus'}</small></div>${MKD.distribui ? `<div class="${falta ? 'alerta' : ''}"><b>${falta}</b><small>falta responsável</small></div>` : ''}${MKD.situacoes.map(s => `<div><b>${cont(s)}</b><small>${esc(s)}</small></div>`).join('')}</div>
    <div class="search"><input class="inp" id="mkBusca" placeholder="Buscar loja, comprador, cidade, Instagram ou telefone" value="${esc(mkf.q)}"></div>
    <div class="mkf" style="margin:8px 0 4px">${sel('mkMarca', MKD.marcas, mkf.marca, 'Todas as marcas')}${sel('mkSit', MKD.situacoes, mkf.sit, 'Todas as situações')}</div>
    ${MKD.distribui ? `<div style="margin-bottom:4px">${sel('mkResp', [['-', 'Falta responsável']].concat((MKD.reps || []).map(r => [r.email, r.nome || r.email])), mkf.resp, 'Todos os responsáveis')}</div>` : ''}
    <div style="display:flex;justify-content:space-between;align-items:center;margin:6px 0 8px"><span class="mut small" id="mkN">${mkFiltrados().length} de ${L.length}</span><button class="lnk" data-mkatual="1">Atualizar</button></div>
    <div id="mkLista">${mkCards()}</div>
    ${lib}
  </main>`;
};
POS.mkt = () => { const i = document.getElementById('mkBusca'); if (i) i.addEventListener('input', () => { mkf.q = i.value; mkLista(); }); };
async function mkSalvar(linha, m, mud) {
  const c = MKD && MKD.cadastros.find(x => x.linha === linha), p = c && mkPm(c, m); if (!p) return;
  const sit = mud.situacao || p.situacao, obs = mud.obs != null ? mud.obs : p.obs, av = mud.aval != null ? mud.aval : (p.aval || '');
  try { await api('salvarMarketing', S.token, linha, m, sit, obs, av); Object.assign(p, { situacao: sit, obs, aval: av }); toast('Salvo · ' + m); if (mud.situacao || mud.aval != null) render(); }
  catch (e) { toast(e.message); render(); }
}
async function mkLiberar() {
  try { const r = await api('liberarMarketing', S.token, [...document.querySelectorAll('[data-mke]:checked')].map(x => x.dataset.mke)); MKD.liberados = r.liberados; toast('Liberações salvas'); }
  catch (e) { toast(e.message); }
}
$app.addEventListener('change', ev => {
  const t = ev.target;
  if (t.dataset.mkav) mkSalvar(+t.dataset.mkav, t.dataset.mkb, { aval: t.value });
  else if (t.dataset.mksit) mkSalvar(+t.dataset.mksit, t.dataset.mkb, { situacao: t.value });
  else if (t.dataset.mkobs) mkSalvar(+t.dataset.mkobs, t.dataset.mkb, { obs: t.value });
  else if (t.id === 'mkMarca') { mkf.marca = t.value; mkLista(); }
  else if (t.id === 'mkSit') { mkf.sit = t.value; mkLista(); }
  else if (t.id === 'mkResp') { mkf.resp = t.value; mkLista(); }
  else if (t.dataset.mkl) mkResp(+t.dataset.mkl, t.dataset.mkm, t.value);
});

/* ---------- Estoques: enviar a planilha/PDF e atualizar o catálogo (master e backoffice com "estoques") ---------- */
let EST = null, estPode = false, estOut = {}, estBusy = '';
const PARTE_ENVIO = 3000000;
const lerB64 = f => new Promise((ok, fail) => { const r = new FileReader(); r.onload = () => ok(String(r.result).split(',')[1] || ''); r.onerror = () => fail(new Error('Não foi possível ler o arquivo ' + f.name + '.')); r.readAsDataURL(f); });
function estCarregar() {
  api('statusEstoques', S.token).then(r => { EST = r; if (tela === 'est') render(); }).catch(e => { toast(e.message); tela = 'home'; render(); });
}
function estCard(c) {
  const o = estOut[c.id] || '', ocupado = estBusy === c.id;
  return `<div class="card est">
    <b>${esc(c.nome)}</b>
    <div class="mut small">${esc(c.instrucao)}</div>
    <div class="mut small">Última atualização: <b>${esc(c.atualizado || '—')}</b></div>
    <div class="estarq">${c.arquivos.length ? c.arquivos.map(a => `<span class="chip">${esc(a)}</span>`).join(' ') : `<span class="mut small">${c.pdf ? 'Nenhum PDF novo.' : 'Nenhuma planilha nova.'}</span>`}</div>
    ${c.erro ? `<div class="err">${esc(c.erro)}</div>` : ''}
    <input type="file" hidden id="arq_${esc(c.id)}" data-estarq="${esc(c.id)}" accept="${c.pdf ? '.pdf,application/pdf' : '.xlsx,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'}"${c.pdf ? '' : ' multiple'}>
    <div class="estbt"><button class="btn sec" data-estenv="${esc(c.id)}"${estBusy ? ' disabled' : ''}>${ocupado ? 'Enviando…' : 'Enviar arquivo'}</button>
    ${c.pdf || c.tnf ? '' : `<button class="btn" data-estprev="${esc(c.id)}"${c.arquivos.length && !estBusy ? '' : ' disabled'}>Gerar prévia</button>`}</div>
    ${c.pdf || c.tnf ? `<p class="mut small" style="margin:8px 0 0">Depois de enviar, a leitura do ${c.pdf ? 'PDF' : 'arquivo'} e a prévia são feitas na Central do computador (aba Estoques), porque usam o computador para ler as fotos.</p>` : ''}
    <div id="estout_${esc(c.id)}">${o}</div>
  </div>`;
}
TELAS.est = () => {
  if (!EST) { estCarregar(); return topo('Estoques', 'home') + '<div class="spin"></div>'; }
  return topo('Estoques', 'home') + `<main class="main">
    <p class="mut small" style="margin-top:0">Toque em <b>Enviar arquivo</b> no catálogo e escolha a planilha nova (ou o PDF da Kipling). Depois toque em <b>Gerar prévia</b>, confira o resumo e confirme.</p>
    <a class="btn sec" href="guia-estoques.pdf" target="_blank" rel="noopener" style="text-decoration:none;margin-bottom:12px">Como atualizar (PDF) ↗</a>
    ${EST.map(estCard).join('')}
    <p style="text-align:center"><button class="lnk" data-estatual="1">Atualizar a lista</button></p>
  </main>`;
};
function estMostra(id, html) { estOut[id] = html; const el = document.getElementById('estout_' + id); if (el) el.innerHTML = html; }
async function estEnviar(id, files) {
  estBusy = id; render();
  try {
    for (let k = 0; k < files.length; k++) {
      const f = files[k];
      if (f.size > 80 * 1024 * 1024) throw new Error('O arquivo ' + f.name + ' é grande demais (máximo 80 MB).');
      estMostra(id, `<div class="mut small">Lendo ${esc(f.name)}…</div>`);
      const b64 = await lerB64(f), total = Math.max(1, Math.ceil(b64.length / PARTE_ENVIO));
      for (let i = 0; i < total; i++) {
        estMostra(id, `<div class="mut small">Enviando ${esc(f.name)}${files.length > 1 ? ' (' + (k + 1) + ' de ' + files.length + ')' : ''}… ${Math.round(i / total * 100)}%</div>`);
        await api('enviarEstoque', S.token, id, f.name, i, total, b64.substr(i * PARTE_ENVIO, PARTE_ENVIO));
      }
    }
    estOut[id] = `<div class="ok">${files.length > 1 ? files.length + ' arquivos enviados.' : 'Arquivo enviado.'}</div>`;
    toast('Enviado');
    EST = await api('statusEstoques', S.token);
  } catch (e) { estOut[id] = `<div class="err">${esc(e.message)}</div>`; }
  estBusy = '';
  if (tela === 'est') render();
}
async function estPrevia(id) {
  estBusy = id; estOut[id] = '<div class="mut small">Lendo as planilhas e as fotos… pode levar até um minuto.</div>'; render();
  try {
    const r = await api('previaEstoque', S.token, id);
    estOut[id] = `<div class="ok"><b>Prévia</b> · estoque de <b>${esc(r.gerado || '—')}</b>${r.geradoAntes ? ' (antes: ' + esc(r.geradoAntes) + ')' : ''}<br>
      ${(r.partes || []).map(p => `${esc(p.nome)}: <b>${p.modelos}</b> modelos, <b>${p.cores}</b> cores, <b>${Number(p.pecas || 0).toLocaleString('pt-BR')}</b> peças`).join('<br>')}
      ${r.coresComEstoque != null ? `Cores com pronta entrega: <b>${r.coresComEstoque}</b> · ${Number(r.unidades || 0).toLocaleString('pt-BR')} un.` : ''}
      ${r.novos != null ? `<br>Modelos novos: <b>${r.novos}</b> · que saíram: <b>${r.sairam}</b>` : ''}${r.semFoto ? `<br>Linhas sem foto: <b>${r.semFoto}</b>` : ''}
      <br><span class="small">Planilhas: ${(r.arquivos || []).map(esc).join(', ')}</span></div>
      ${(r.avisos || []).length ? `<div class="err">${r.avisos.map(esc).join('<br>')}${r.totalAvisos > r.avisos.length ? '<br>… e mais ' + (r.totalAvisos - r.avisos.length) : ''}</div>` : ''}
      <div style="height:10px"></div><button class="btn" data-estconf="${esc(id)}">Confirmar e atualizar o catálogo</button>
      <div style="height:8px"></div><button class="btn sec" data-estcanc="${esc(id)}">Cancelar</button>`;
  } catch (e) { estOut[id] = `<div class="err">${esc(e.message)}</div>`; }
  estBusy = ''; if (tela === 'est') render();
}
async function estConfirmar(id) {
  estBusy = id; render();
  try { await api('confirmarEstoque', S.token, id); estOut[id] = '<div class="ok">Catálogo atualizado.</div>'; toast('Catálogo atualizado'); EST = await api('statusEstoques', S.token); }
  catch (e) { estOut[id] = (estOut[id] || '') + `<div class="err">${esc(e.message)}</div>`; }
  estBusy = ''; if (tela === 'est') render();
}
$app.addEventListener('change', ev => {
  const t = ev.target;
  if (t.dataset.estarq && t.files.length) estEnviar(t.dataset.estarq, [...t.files]);
});

/* ---------- cliques ---------- */
$app.addEventListener('click', ev => {
  const b = ev.target.closest('button'); if (!b) return;
  if (b.dataset.novocli) return abrirCliForm(null, tela === 'escolherCli' ? 'escolherCli' : 'home');
  if (b.dataset.editcli) return abrirCliForm((D.clientes || []).find(c => c.cnpj === b.dataset.editcli), tela);
  if (b.dataset.mp) { if (b.dataset.mp === 'Senhas e bloqueios') { sb.sel = null; tela = 'senhas'; return render(); } if (b.dataset.mp === 'Pedidos e metas') { aba = 'pedidos'; tela = 'home'; return render(); } if (b.dataset.mp === 'Marketing') { MKD = null; tela = 'mkt'; return render(); } if (b.dataset.mp === 'Estoques') { EST = null; estOut = {}; tela = 'est'; return render(); } return toast('Essa área ainda está em construção no app. Use no computador.'); }
  if (b.dataset.sbtipo) { sb.tipo = b.dataset.sbtipo; sb.q = ''; return render(); }
  if (b.dataset.sbsel) { sb.sel = b.dataset.sbsel; sb.msg = ''; sb.ok = ''; sb.conf = ''; tela = 'senhaDet'; return render(); }
  if (b.dataset.sbacao) return sbAcao(b.dataset.sbacao);
  if (b.dataset.tipo) { loginTipo = b.dataset.tipo; loginMsg = ''; return render(); }
  if (b.dataset.tab) { aba = b.dataset.tab; tela = 'home'; return render(); }
  if (b.dataset.estenv) { const i = document.getElementById('arq_' + b.dataset.estenv); if (i) { i.value = ''; i.click(); } return; }
  if (b.dataset.estprev) return estPrevia(b.dataset.estprev);
  if (b.dataset.estconf) return estConfirmar(b.dataset.estconf);
  if (b.dataset.estcanc) { estMostra(b.dataset.estcanc, ''); return; }
  if (b.dataset.estatual) { EST = null; estOut = {}; return render(); }
  if (b.dataset.mkver) { mkf.ver = b.dataset.mkver; return render(); }
  if (b.dataset.mklib) return mkLiberar();
  if (b.dataset.mkatual) { MKD = null; return render(); }
  if (b.dataset.go && /^#cadastr/i.test(location.hash)) history.replaceState(null, '', location.href.split('#')[0]);
  if (b.dataset.go) { if (b.dataset.go === 'login') { troca = null; trocaMsg = ''; esqMsg = ''; } if (b.dataset.go === 'lojista') lj = { ok: false, msg: '' }; if (b.dataset.go === 'mkt') MKD = null; if (b.dataset.go === 'est') { EST = null; estOut = {}; } if (b.dataset.go === 'home') at = {}; tela = b.dataset.go; return render(); }
  if (b.dataset.cli) { at.cnpj = b.dataset.cli; at.segmentoId = '';if (tela === 'escolherCli' || tela === 'home') { tela = 'novo'; return render(); } }
  if (b.dataset.seg) { at.segmentoId = b.dataset.seg; return render(); }
  if (b.dataset.pick) { at.marcaId = b.dataset.pick; at.segmentoId = ''; return render(); }
  if (b.dataset.col) return abrirColecao(b.dataset.col);
  if (b.dataset.marca) { // cliente escolhe a marca
    const m = (D.marcas || []).find(x => x.id === b.dataset.marca);
    if (!m) return;
    if (m.tipo === 'Link' && m.link) { window.open(m.link, '_blank', 'noopener'); return; }
    const cols = m.colecoes || [];
    if (cols.length === 1) return abrirCliente(m, cols[0]);
    cliMarca = m; tela = 'cliColecao'; return render();
  }
  if (b.dataset.ccol) { const c = (cliMarca.colecoes || []).find(x => x.id === b.dataset.ccol); if (c) abrirCliente(cliMarca, c); }
});

/* ---------- início ---------- */
if ('serviceWorker' in navigator && location.protocol === 'https:') {
  navigator.serviceWorker.register('sw.js').then(reg => {
    reg.update();
    reg.addEventListener('updatefound', () => { const w = reg.installing; w && w.addEventListener('statechange', () => { if (w.state === 'activated' && navigator.serviceWorker.controller) location.reload(); }); });
  }).catch(() => { });
}
tela = S ? 'home' : 'login';
let reabrirCat = null;
if (S && /#(voltar|catalogo)$/.test(location.hash)) {   // voltou do catálogo, ou atualizou a tela dentro dele
  try { const v = JSON.parse(sessionStorage.getItem('cp_app_volta') || 'null'); if (v) { at = v.at || {}; tela = v.tela || 'home'; } } catch (e) { }
  if (/#catalogo$/.test(location.hash)) { try { reabrirCat = JSON.parse(sessionStorage.getItem('cp_app_cat') || 'null'); } catch (e) { } }
  if (!reabrirCat) history.replaceState(null, '', location.href.split('#')[0]);
}
if (/^#cadastr(e-se|o)$/i.test(location.hash)) {   // link direto do botão CADASTRE-SE (site institucional, Instagram...)
  lj = { ok: false, msg: '' }; tela = 'lojista'; render();   // o #cadastre-se fica na barra até sair do formulário (se o app se atualizar e recarregar, reabre o formulário)
}
else if (reabrirCat) {   // atualizou a tela dentro do catálogo: abre o mesmo catálogo de novo, o pedido volta do rascunho salvo
  carregando('Abrindo o catálogo…');
  abrirCatalogo(reabrirCat, true).catch(() => { history.replaceState(null, '', location.href.split('#')[0]); toast('Não foi possível reabrir o catálogo. Abra de novo pela coleção.'); render(); });
}
else if (tela !== 'home' && tela !== 'login' && S) { carregar().then(render).catch(() => { tela = 'home'; render(); }); carregando('Carregando…'); }
else render();
})();
