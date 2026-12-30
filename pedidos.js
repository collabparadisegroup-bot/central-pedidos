/* ===== Controle de pedidos: lançar, acompanhar por representante e prever entregas =====
   O MESMO arquivo é usado no app do celular (index.html) e na Central do computador (colado no App.html).
   Uso: PedidosTela.abrir(elemento, { api, token, toast }) */
const PedidosTela = (function () {
  'use strict';
  const CSS = `
.ped{container-type:inline-size;font-size:14px}
.ped *{box-sizing:border-box}
.ped h3{font-size:20px;margin:0 0 8px}
.ped .p-top{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-bottom:12px}
.ped .p-b{border:1px solid #d5d1ca;background:#fff;color:#141414;border-radius:9px;padding:10px 14px;font-weight:600;cursor:pointer;text-decoration:none;font-size:14px;width:auto}
.ped .p-b.pri{background:#ad0005;border-color:#ad0005;color:#fff}
.ped .p-b.lig{border-color:transparent;background:none;color:#ad0005;padding:8px 6px}
.ped .p-b:disabled{opacity:.55}
.ped .p-kpi{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:12px}
.ped .p-kpi div{background:#fff;border:1px solid #e3e1dc;border-radius:12px;padding:10px 14px}
.ped .p-kpi b{display:block;font:800 24px/1.1 "Barlow Condensed",sans-serif;white-space:nowrap}
.ped .p-kpi small,.ped .p-m{color:#6b6b6b;font-size:12.5px}
.ped .p-fil{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:12px}
.ped .p-fil .p-bus{grid-column:1/-1}
.ped .p-i{width:100%;border:1px solid #cfcfcf;border-radius:9px;padding:10px 11px;background:#fff;color:#141414;font-size:16px;min-width:0;height:44px}
.ped .p-i:focus{outline:2px solid #ad0005;outline-offset:0}
.ped .p-pan{display:grid;gap:12px;margin-bottom:14px}
.ped .p-card{background:#fff;border:1px solid #e3e1dc;border-radius:12px;padding:14px}
.ped .p-bar{display:block;width:100%;text-align:left;border:0;background:none;padding:8px 0;border-top:1px solid #efece6;color:inherit;font-size:14px}
.ped button.p-bar{cursor:pointer}
.ped .p-bar:first-of-type{border-top:0}
.ped .p-bar.on .p-n{color:#ad0005}
.ped .p-l{display:flex;justify-content:space-between;gap:10px}
.ped .p-l b{white-space:nowrap}
.ped .p-t{display:block;height:7px;border-radius:9px;background:#efece6;margin:5px 0 3px;overflow:hidden}
.ped .p-t i{display:block;height:100%;background:#ad0005;border-radius:9px}
.ped .p-h{display:none}
.ped .p-row{background:#fff;border:1px solid #e3e1dc;border-radius:12px;padding:12px 14px;margin-bottom:8px;display:grid;grid-template-columns:1fr 1fr;gap:8px 12px}
.ped .p-row>div{min-width:0;overflow-wrap:anywhere}
.ped .p-row>div[data-l]::before{content:attr(data-l);display:block;color:#6b6b6b;font-size:11.5px}
.ped .p-row .p-cli{grid-column:1/-1}
.ped .p-row .p-ac{grid-column:1/-1}
.ped .p-row.can{opacity:.6}.ped .p-row.can .p-val{text-decoration:line-through}
.ped .p-tag{display:inline-block;background:#fbe4e5;color:#8a0004;border-radius:99px;font-size:11.5px;font-weight:700;padding:2px 8px}
.ped .p-form{display:grid;gap:12px;max-width:820px}
.ped .p-form label>span,.ped .p-rot{display:block;font-size:12.5px;font-weight:700;color:#444;margin-bottom:5px}
.ped .p-form em{color:#ad0005;font-style:normal}
.ped .p-ent{display:grid;grid-template-columns:1.3fr 1fr .9fr 40px;gap:8px;margin-bottom:8px;align-items:center}
.ped .p-ent.uni{grid-template-columns:1.3fr 1fr}
.ped .p-med{background:#f3f2ef;border-radius:9px;padding:11px;min-height:44px;font-weight:700}
.ped .p-seg{display:flex;gap:6px;margin-bottom:10px}
.ped .p-seg button{flex:1;max-width:220px}.ped .p-seg button.on{background:#141414;border-color:#141414;color:#fff}
.ped .p-err{background:#fde8e8;color:#8a0004;border-radius:9px;padding:11px 13px;font-weight:600}
.ped .p-vz{background:#fff;border:1px dashed #ccc;border-radius:12px;padding:26px;text-align:center;color:#6b6b6b}
.ped .p-clip{width:18px;height:18px;flex:none;vertical-align:-4px}
.ped .p-arq{display:flex;align-items:center;gap:8px;border:1px solid #e3e1dc;border-radius:9px;padding:4px 6px 4px 11px;margin-bottom:8px;background:#faf9f7;text-align:left}
.ped .p-arq span{flex:1;overflow-wrap:anywhere}.ped button.p-arq{width:100%;padding:11px}
.ped .p-form label.p-add{display:inline-flex;align-items:center;gap:7px;margin-right:10px;border-style:dashed}.ped .p-add input{position:absolute;opacity:0;width:1px;height:1px}
.ped .p-add:focus-within{outline:2px solid #ad0005}
.ped .p-ov{position:fixed;inset:0;background:rgba(0,0,0,.5);z-index:60;display:grid;place-items:center;padding:16px}
.ped .p-ov>div{width:100%;max-width:560px;max-height:86vh;overflow:auto}.ped .p-ov .p-l{align-items:center;margin-bottom:12px}.ped .p-ov img{max-width:100%;border-radius:8px;margin-top:6px}
.ped .p-t i.ok{background:#1f7a3a}
.ped .p-nav{display:flex;gap:4px;border-bottom:1px solid #e3e1dc;margin-bottom:14px}
.ped .p-nav button{border:0;background:none;padding:10px 12px;font-weight:700;color:#6b6b6b;border-bottom:3px solid transparent;cursor:pointer;font-size:15px}
.ped .p-nav button.on{color:#141414;border-color:#ad0005}
.ped .p-met{text-align:left;cursor:pointer;color:inherit;font:inherit;width:100%}.ped .p-met h3{font:800 26px/1.1 "Barlow Condensed",sans-serif}
.ped .p-sit{flex-wrap:wrap}.ped .p-sit button{flex:1 1 44%;max-width:none;padding:9px 8px;font-size:13px}
.ped .p-mc{background:#fff;border:1px solid #e3e1dc;border-radius:12px;padding:12px 14px;margin-bottom:8px}
.ped .p-tag.falta{background:#fff3e6;color:#9a4a00}.ped .p-tag.atend{background:#eceae5;color:#333}.ped .p-tag.bateu{background:#e4f4e8;color:#1f7a3a}
.ped .p-tag{white-space:nowrap;align-self:flex-start}
.ped .p-lote{display:grid;gap:8px;margin-bottom:8px}
.ped .p-ml{display:grid;grid-template-columns:1fr 1fr;gap:8px;padding:10px 0;border-top:1px solid #efece6;align-items:center}
.ped .p-ml label{grid-column:1/-1;display:flex;gap:9px;align-items:center}.ped .p-ml label>span{margin:0;font-size:14px;font-weight:400;color:#141414}
.ped .p-ml input[type=checkbox]{width:18px;height:18px;accent-color:#ad0005;flex:none}.ped .p-ml.off{opacity:.55}
@container (min-width:640px){
.ped .p-ml{grid-template-columns:1.6fr 1.2fr .9fr}.ped .p-ml label{grid-column:auto}.ped .p-lote{grid-template-columns:1fr 1fr}.ped .p-sit button{flex:0 1 auto;font-size:14px;padding:9px 14px}
.ped .p-kpi{grid-template-columns:repeat(4,1fr)}.ped .p-form{grid-template-columns:1fr 1fr}.ped .p-form .p-w{grid-column:1/-1}
.ped .p-fil{grid-template-columns:repeat(4,1fr)}}
@container (min-width:900px){
.ped .p-i{font-size:14px;height:42px}.ped .p-kpi b{font-size:30px}
.ped .p-pan{grid-template-columns:repeat(3,1fr);align-items:start}
.ped .p-fil{grid-template-columns:1.6fr repeat(4,1fr)}.ped .p-fil .p-bus{grid-column:auto}
.ped .p-h,.ped .p-row{display:grid;grid-template-columns:78px 1.6fr 1.1fr 1.2fr 60px 86px 112px 1fr 116px;gap:10px;align-items:center}
.ped .p-h{padding:8px 14px;font-size:11.5px;font-weight:700;color:#555}
.ped .p-row{border-radius:0;margin:0;border-bottom-width:0;padding:10px 14px}.ped .p-row:last-of-type{border-bottom-width:1px}
.ped .p-row>div[data-l]::before{display:none}.ped .p-row .p-cli,.ped .p-row .p-ac{grid-column:auto}
.ped .p-num{text-align:right}.ped .p-row .p-ac{text-align:right}.ped .p-row .p-ac{white-space:nowrap}.ped .p-row .p-ac .p-b{padding:7px 10px;font-size:12.5px}}
`;
  const MES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
  const MESL = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'];
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const nor = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const dig = s => String(s || '').replace(/\D/g, '');
  const cnpjF = v => { const d = dig(v); return d.length === 14 ? d.slice(0, 2) + '.' + d.slice(2, 5) + '.' + d.slice(5, 8) + '/' + d.slice(8, 12) + '-' + d.slice(12) : d; };
  const num = n => Number(n || 0).toLocaleString('pt-BR');
  const din = n => 'R$ ' + Number(n || 0).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const din0 = n => 'R$ ' + Math.round(n || 0).toLocaleString('pt-BR');
  const dataF = d => d.slice(8, 10) + '/' + d.slice(5, 7) + '/' + d.slice(2, 4);
  const mesF = m => MES[Number(m.slice(5)) - 1] + '/' + m.slice(2, 4);
  /* "12.345,67", "12345.67" e "12.345" viram número */
  function lerNum(t) {
    let s = String(t || '').replace(/[^\d.,]/g, '');
    if (s.includes(',')) s = s.replace(/\./g, '').replace(',', '.');
    else if (/^\d{1,3}(\.\d{3})+$/.test(s)) s = s.replace(/\./g, '');
    return s === '' ? NaN : Number(s);
  }
  let B = null, O = null, T = '', D = null, F = null, msg = '', conf = false, ocupado = false, lim = 60;
  let aba = 'ped', MA = '', MF = null, mq = '', mf = { q: '', rep: '', sit: '' };
  let fil = { q: '', per: '', rep: '', marca: '', col: '', can: false };

  function abrir(box, opts) {
    if (!document.getElementById('pedCss')) { const s = document.createElement('style'); s.id = 'pedCss'; s.textContent = CSS; document.head.appendChild(s); }
    if (T !== opts.token) { D = null; F = null; MF = null; MA = ''; aba = 'ped'; msg = ''; T = opts.token; fil = { q: '', per: '', rep: '', marca: '', col: '', can: false }; }
    B = document.createElement('div'); B.className = 'ped'; O = opts;
    box.innerHTML = ''; box.appendChild(B);
    B.addEventListener('click', clique); B.addEventListener('input', digita); B.addEventListener('change', muda);
    B.addEventListener('submit', ev => { ev.preventDefault(); if (MF) salvarMeta(); else salvar(); });
    if (D) desenha(); else carregar();
  }
  async function carregar() {
    const eu = T; B.innerHTML = '<div class="p-vz">Carregando os pedidos…</div>';
    try { const r = await O.api('dadosPedidos', T); if (eu !== T) return; D = r; desenha(); }
    catch (e) { if (eu === T) B.innerHTML = '<div class="p-err">' + esc(e.message) + '</div><p><button class="p-b" type="button" data-p="recarrega">Tentar de novo</button></p>'; }
  }
  function desenha() {
    if (F) { B.innerHTML = form(); return media(); }
    if (MF) { B.innerHTML = formMeta(); return somaMeta(); }
    B.innerHTML = `<div class="p-nav"><button type="button" data-p="aba" data-v="ped" class="${aba === 'ped' ? 'on' : ''}">Pedidos</button><button type="button" data-p="aba" data-v="met" class="${aba === 'met' ? 'on' : ''}">Metas das coleções</button></div>` + (aba === 'met' ? (MA ? metaDet() : metaLista()) : painel());
  }

  /* ---------- acompanhar ---------- */
  function noPeriodo(d) {
    if (!fil.per) return true;
    const h = D.hoje, y = Number(h.slice(0, 4)), m = Number(h.slice(5, 7));
    if (fil.per === 'mes') return d.slice(0, 7) === h.slice(0, 7);
    if (fil.per === 'ant') return d.slice(0, 7) === (m === 1 ? (y - 1) + '-12' : y + '-' + String(m - 1).padStart(2, '0'));
    return d.slice(0, 4) === fil.per;
  }
  const filtra = semRep => D.pedidos.filter(p => (fil.can || !p.cancelado) && noPeriodo(p.data) && (semRep || !fil.rep || p.repEmail === fil.rep) && (!fil.marca || p.marca === fil.marca) && (!fil.col || p.colecao === fil.col)
    && (!fil.q || nor([p.cliente, p.cnpj, cnpjF(p.cnpj), p.numero, p.rep, p.marca, p.colecao].join(' ')).includes(nor(fil.q))));
  function agrupa(l, k, nome) {
    const o = new Map();
    l.forEach(p => { const c = p[k], g = o.get(c) || { k: c, n: p[nome], ped: 0, pec: 0, val: 0 }; g.ped++; g.pec += p.pecas; g.val += p.valor; o.set(c, g); });
    return [...o.values()].sort((a, b) => b.val - a.val);
  }
  function barras(g, tipo) {
    const mx = Math.max(1, ...g.map(x => x.val)), tot = g.reduce((s, x) => s + x.val, 0) || 1;
    return g.map(x => {
      const dentro = `<span class="p-l"><span class="p-n"><strong>${esc(x.n)}</strong></span><b>${din0(x.val)}</b></span><span class="p-t"><i style="width:${Math.max(1, x.val / mx * 100).toFixed(1)}%"></i></span><span class="p-m">${x.ped != null ? num(x.ped) + (x.ped === 1 ? ' pedido' : ' pedidos') + ' · ' : ''}${num(Math.round(x.pec))} peças · ${Math.round(x.val / tot * 100)}%</span>`;
      return tipo ? `<button type="button" class="p-bar${fil[tipo] === x.k ? ' on' : ''}" data-p="fil" data-t="${tipo}" data-v="${esc(x.k)}">${dentro}</button>` : `<div class="p-bar">${dentro}</div>`;
    }).join('') || '<div class="p-m">Nenhum pedido.</div>';
  }
  function porMes(l) {
    const o = {};
    l.forEach(p => p.entregas.forEach(e => { const g = o[e.mes] || (o[e.mes] = { k: e.mes, n: mesF(e.mes), pec: 0, val: 0 }); g.val += p.valor * e.pct / 100; g.pec += p.pecas * e.pct / 100; }));
    return Object.keys(o).sort().map(k => o[k]);
  }
  const sel = (id, v, todos, ops) => `<select class="p-i" data-f="${id}" aria-label="${todos}"><option value="">${todos}</option>${ops.map(([a, b]) => `<option value="${esc(a)}"${a === v ? ' selected' : ''}>${esc(b)}</option>`).join('')}</select>`;
  const unicos = f => [...new Set(D.pedidos.map(f))].filter(Boolean).sort((a, b) => a.localeCompare(b, 'pt-BR'));
  function painel() {
    const anos = unicos(p => p.data.slice(0, 4)).reverse(), reps = [...new Map(D.pedidos.map(p => [p.repEmail, p.rep])).entries()].sort((a, b) => a[1].localeCompare(b[1], 'pt-BR'));
    const cols = [...new Set(D.pedidos.filter(p => !fil.marca || p.marca === fil.marca).map(p => p.colecao))].sort((a, b) => a.localeCompare(b, 'pt-BR'));
    return `<div class="p-top">${D.pode.lanca ? '<button class="p-b pri" type="button" data-p="novo">+ Lançar pedido</button>' : ''}<button class="p-b" type="button" data-p="recarrega">Atualizar</button>${D.planilha ? `<a class="p-b" href="${esc(D.planilha)}" target="_blank" rel="noopener">Abrir planilha ↗</a>` : ''}</div>
      <div class="p-fil"><input class="p-i p-bus" data-f="q" placeholder="Buscar cliente, CNPJ ou nº do pedido" aria-label="Buscar" value="${esc(fil.q)}">
      ${sel('per', fil.per, 'Todo o período', [['mes', 'Este mês'], ['ant', 'Mês passado']].concat(anos.map(a => [a, 'Ano de ' + a])))}
      ${D.pode.todos ? sel('rep', fil.rep, 'Todos os representantes', reps) : ''}${sel('marca', fil.marca, 'Todas as marcas', unicos(p => p.marca).map(m => [m, m]))}${sel('col', fil.col, 'Todas as coleções', cols.map(m => [m, m]))}</div>
      <div data-r="1">${resultado()}</div>`;
  }
  function resultado() {
    const l = filtra(), v = l.filter(p => !p.cancelado), val = v.reduce((s, p) => s + p.valor, 0), pec = v.reduce((s, p) => s + p.pecas, 0);
    let h = '';
    if (D.pode.resumo) {
      h += `<div class="p-kpi"><div><b>${din0(val)}</b><small>valor vendido</small></div><div><b>${num(v.length)}</b><small>pedidos</small></div><div><b>${num(pec)}</b><small>peças</small></div><div><b>${din(pec ? val / pec : 0)}</b><small>valor médio por peça</small></div></div>`;
      if (D.pedidos.length) h += `<div class="p-pan">${D.pode.todos ? `<div class="p-card"><h3>Vendas por representante</h3>${barras(agrupa(filtra(true).filter(p => !p.cancelado), 'repEmail', 'rep'), 'rep')}</div>` : ''}<div class="p-card"><h3>Vendas por marca</h3>${barras(agrupa(v, 'marca', 'marca'))}</div><div class="p-card"><h3>Previsão de entrega</h3>${barras(porMes(v))}</div></div>`;
    }
    const temCan = D.pedidos.some(p => p.cancelado);
    h += `<div class="p-l" style="align-items:center;margin-bottom:8px"><h3 style="margin:0">Pedidos <span class="p-m">${num(l.length)} de ${num(D.pedidos.filter(p => fil.can || !p.cancelado).length)}</span></h3>${temCan ? `<label class="p-m"><input type="checkbox" data-f="can"${fil.can ? ' checked' : ''}> mostrar cancelados</label>` : ''}</div>`;
    if (!l.length) return h + `<div class="p-vz">${D.pedidos.length ? 'Nenhum pedido com esses filtros.' : D.pode.lanca ? 'Nenhum pedido lançado ainda. Toque em <b>+ Lançar pedido</b> para começar.' : 'Nenhum pedido lançado ainda.'}</div>`;
    return h + '<div class="p-h"><span>Data</span><span>Cliente</span><span>Representante</span><span>Marca e coleção</span><span class="p-num">Peças</span><span class="p-num">Valor/peça</span><span class="p-num">Valor total</span><span>Entrega</span><span></span></div>'
      + l.slice(0, lim).map(linha).join('') + (l.length > lim ? '<p style="text-align:center"><button class="p-b" type="button" data-p="mais">Mostrar mais</button></p>' : '');
  }
  function linha(p) {
    return `<div class="p-row${p.cancelado ? ' can' : ''}"><div data-l="Data">${dataF(p.data)}</div><div class="p-cli"><b>${esc(p.cliente)}</b>${p.cancelado ? ' <span class="p-tag">Cancelado</span>' : ''}<div class="p-m">${esc([cnpjF(p.cnpj), p.numero ? 'nº ' + p.numero : ''].filter(Boolean).join(' · '))}</div>${p.obs ? `<div class="p-m">${esc(p.obs)}</div>` : ''}</div>
      <div data-l="Representante">${esc(p.rep)}</div><div data-l="Marca e coleção"><b>${esc(p.marca)}</b><div class="p-m">${esc(p.colecao)}</div></div><div class="p-num" data-l="Peças">${num(p.pecas)}</div><div class="p-num" data-l="Valor por peça">${din(p.valor / p.pecas)}</div><div class="p-num p-val" data-l="Valor total"><b>${din(p.valor)}</b></div>
      <div data-l="Entrega">${p.entregas.map(e => mesF(e.mes) + (p.entregas.length > 1 ? ' <span class="p-m">' + num(e.pct) + '%</span>' : '')).join('<br>')}</div><div class="p-ac">${(p.anexos || []).length ? `<button class="p-b p-ver" type="button" data-p="arqs" data-v="${esc(p.id)}" title="Ver a cópia do pedido" aria-label="Ver a cópia do pedido de ${esc(p.cliente)}">${CLIPE}${p.anexos.length > 1 ? p.anexos.length : ''}</button> ` : ''}${D.pode.lanca ? `<button class="p-b" type="button" data-p="edita" data-v="${esc(p.id)}">Editar</button>` : ''}</div></div>`;
  }

  /* ---------- metas da coleção ----------
     A venda entra na meta quando é da mesma marca e coleção. O cliente é achado pelo CNPJ (ou pelo nome, sem CNPJ)
     e conta para o representante responsável por ele na meta. */
  const cn = s => nor(s).replace(/[^a-z0-9]/g, '');
  const pc = (a, b) => b > 0 ? Math.round(a / b * 100) : 0;
  const nomeRep = e => (D.reps.find(r => r.email === e) || D.pedidos.map(p => ({ email: p.repEmail, nome: p.rep })).find(r => r.email === e) || { nome: e || 'Sem responsável' }).nome;
  function calcula(m) {
    const ps = D.pedidos.filter(p => !p.cancelado && cn(p.marca) === cn(m.marca) && cn(p.colecao) === cn(m.colecao)), usados = new Set();
    const cli = m.clientes.map(c => {
      const l = ps.filter(p => !usados.has(p.id) && (p.cnpj && c.cnpj ? p.cnpj === c.cnpj : cn(p.cliente) === cn(c.nome))); l.forEach(p => usados.add(p.id));
      const v = l.reduce((s, p) => s + p.valor, 0);
      return Object.assign({}, c, { val: v, ped: l.length, sit: !l.length ? 'falta' : c.meta > 0 && v >= c.meta ? 'bateu' : 'atend' });
    });
    const fora = ps.filter(p => !usados.has(p.id)), val = ps.reduce((s, p) => s + p.valor, 0), g = new Map();
    cli.forEach(c => { const x = g.get(c.rep) || { k: c.rep, n: nomeRep(c.rep), meta: 0, val: 0, cli: 0, at: 0 }; x.meta += c.meta; x.val += c.val; x.cli++; if (c.ped) x.at++; g.set(c.rep, x); });
    return { cli, fora, val, at: cli.filter(c => c.ped).length, reps: [...g.values()].sort((a, b) => b.meta - a.meta) };
  }
  const prog = (v, m) => `<span class="p-t"><i class="${m > 0 && v >= m ? 'ok' : ''}" style="width:${Math.min(100, m > 0 ? v / m * 100 : 0).toFixed(1)}%"></i></span>`;
  function metaLista() {
    return `<div class="p-top">${D.pode.metas ? '<button class="p-b pri" type="button" data-p="mnova">+ Nova meta de coleção</button>' : ''}<button class="p-b" type="button" data-p="recarrega">Atualizar</button></div>`
      + (D.metas.length ? `<div class="p-pan">${D.metas.map(m => { const c = calcula(m); return `<button type="button" class="p-card p-met" data-p="mabre" data-v="${esc(m.id)}"><span class="p-m">${esc(m.marca)}</span><h3>${esc(m.colecao)}</h3><span class="p-l"><b>${din0(c.val)}</b><b>${pc(c.val, m.meta)}%</b></span>${prog(c.val, m.meta)}<span class="p-m">meta de ${din0(m.meta)}<br>${c.at} de ${c.cli.length} clientes atendidos</span></button>`; }).join('')}</div>` : '<div class="p-vz">Nenhuma meta cadastrada ainda.</div>');
  }
  const SIT = { falta: 'Falta atender', atend: 'Atendido', bateu: 'Bateu a meta' };
  function metaDet() {
    const m = D.metas.find(x => x.id === MA); if (!m) { MA = ''; return metaLista(); }
    const c = calcula(m), dif = m.meta - c.val;
    return `<div class="p-top"><button class="p-b" type="button" data-p="mfecha">‹ Todas as metas</button><h3 style="margin:0;flex:1">${esc(m.marca)} · ${esc(m.colecao)}</h3>${D.pode.metas ? `<button class="p-b" type="button" data-p="medita" data-v="${esc(m.id)}">Editar meta</button>` : ''}</div>
      <div class="p-kpi"><div><b>${din0(m.meta)}</b><small>meta da coleção</small></div><div><b>${din0(c.val)}</b><small>vendido (${pc(c.val, m.meta)}% da meta)</small></div><div><b>${din0(Math.abs(dif))}</b><small>${dif > 0 ? 'falta vender' : 'acima da meta'}</small></div><div><b>${c.at} de ${c.cli.length}</b><small>clientes atendidos</small></div></div>
      <div class="p-card" style="margin-bottom:14px"><h3>Atendimento por representante</h3>${c.reps.map(x => `<button type="button" class="p-bar${mf.rep === x.k ? ' on' : ''}" data-p="mrep" data-v="${esc(x.k)}"><span class="p-l"><span class="p-n"><strong>${esc(x.n)}</strong></span><b>${pc(x.val, x.meta)}%</b></span>${prog(x.val, x.meta)}<span class="p-m">${din0(x.val)} de ${din0(x.meta)} · atendeu ${x.at} de ${x.cli} clientes${x.cli - x.at ? ` · <strong style="color:#b45309">falta ${x.cli - x.at}</strong>` : ''}</span></button>`).join('')}</div>
      <div data-r="mcli">${metaCli(c)}</div>
      ${c.fora.length ? `<div class="p-card" style="margin-top:14px"><h3>Vendas de clientes fora da meta</h3><p class="p-m" style="margin:0 0 6px">Entram no total da coleção, mas o cliente não está na lista da meta.</p>${c.fora.map(p => `<div class="p-bar"><span class="p-l"><span>${esc(p.cliente)} <span class="p-m">${esc(p.rep)}</span></span><b>${din0(p.valor)}</b></span></div>`).join('')}</div>` : ''}`;
  }
  function metaCli(c) {
    const base = c.cli.filter(x => (!mf.rep || x.rep === mf.rep) && (!mf.q || nor([x.nome, x.cnpj, cnpjF(x.cnpj), x.cidade].join(' ')).includes(nor(mf.q)))), l = base.filter(x => !mf.sit || (mf.sit === 'atend' ? x.ped : x.sit === mf.sit));
    const n = s => base.filter(x => s === 'atend' ? x.ped : x.sit === s).length;
    return `<div class="p-seg p-sit">${[['', 'Todos', base.length], ['falta', 'Falta atender', n('falta')], ['atend', 'Atendidos', n('atend')], ['bateu', 'Bateram a meta', n('bateu')]].map(([k, t, q]) => `<button type="button" class="p-b${mf.sit === k ? ' on' : ''}" data-p="msit" data-v="${k}">${t} (${q})</button>`).join('')}</div>
      <div class="p-fil" style="grid-template-columns:1fr"><input class="p-i" data-f="mq" placeholder="Buscar cliente, CNPJ ou cidade" aria-label="Buscar cliente" value="${esc(mf.q)}"></div>
      ${l.length ? l.map(x => `<div class="p-mc"><div class="p-l"><span><b style="white-space:normal">${esc(x.nome)}</b><br><span class="p-m">${esc([x.cidade, nomeRep(x.rep)].filter(Boolean).join(' · '))}</span></span><span class="p-tag ${x.sit}">${SIT[x.sit]}</span></div>${prog(x.val, x.meta)}<div class="p-l p-m"><span>${din0(x.val)} de ${din0(x.meta)}</span><span>${pc(x.val, x.meta)}%</span></div></div>`).join('') : '<div class="p-vz">Nenhum cliente nesse filtro.</div>'}`;
  }
  function abreMeta(m) {
    msg = ''; mq = '';
    MF = { id: m ? m.id : '', chave: chave(), marca: m ? m.marca : '', colecao: m ? m.colecao : '', meta: m ? din(m.meta).slice(3) : '', cli: {} };
    D.clientes.forEach(c => { MF.cli[c.cnpj] = { nome: c.nome, cidade: c.cidade, rep: '', meta: '', on: !m }; });
    if (m) m.clientes.forEach(c => { MF.cli[c.cnpj] = { nome: c.nome, cidade: c.cidade, rep: c.rep, meta: c.meta ? din(c.meta).slice(3) : '', on: true }; });
    desenha(); window.scrollTo(0, 0);
  }
  const mVis = () => Object.keys(MF.cli).filter(k => !mq || nor(MF.cli[k].nome + ' ' + MF.cli[k].cidade + ' ' + k).includes(nor(mq)));
  const opRep = v => '<option value="">Responsável</option>' + D.reps.map(r => `<option value="${esc(r.email)}"${r.email === v ? ' selected' : ''}>${esc(r.nome)}</option>`).join('');
  const mLinhas = () => mVis().map(k => { const c = MF.cli[k]; return `<div class="p-ml${c.on ? '' : ' off'}"><label><input type="checkbox" data-mc="on" data-k="${k}"${c.on ? ' checked' : ''}> <span><b>${esc(c.nome)}</b><br><span class="p-m">${esc(c.cidade)}</span></span></label><select class="p-i" data-mc="rep" data-k="${k}" aria-label="Responsável por ${esc(c.nome)}"${c.on ? '' : ' disabled'}>${opRep(c.rep)}</select><input class="p-i" data-mc="meta" data-k="${k}" inputmode="decimal" placeholder="Meta R$" aria-label="Meta de ${esc(c.nome)}" value="${esc(c.meta)}"${c.on ? '' : ' disabled'}></div>`; }).join('') || '<div class="p-vz">Nenhum cliente encontrado.</div>';
  function formMeta() {
    const marcas = D.marcas.map(m => m.nome), cols = (D.marcas.find(m => m.nome === MF.marca) || { colecoes: [] }).colecoes;
    return `<div class="p-top"><button class="p-b" type="button" data-p="mvolta">‹ Voltar</button><h3 style="margin:0">${MF.id ? 'Editar meta' : 'Nova meta de coleção'}</h3></div>
      <form class="p-form p-card" novalidate>
      <label><span>Marca <em>*</em></span><select class="p-i" data-m="marca"><option value="">Escolha</option>${marcas.map(m => `<option${m === MF.marca ? ' selected' : ''}>${esc(m)}</option>`).join('')}</select></label>
      <label><span>Coleção <em>*</em></span><input class="p-i" data-m="colecao" list="metCol" autocomplete="off" placeholder="Escolha ou digite" value="${esc(MF.colecao)}"><datalist id="metCol">${cols.map(c => `<option value="${esc(c)}">`).join('')}</datalist></label>
      <label><span>Meta geral da coleção (R$) <em>*</em></span><input class="p-i" data-m="meta" inputmode="decimal" placeholder="0,00" value="${esc(MF.meta)}"></label>
      <div><span class="p-rot">Soma das metas dos clientes</span><div class="p-med" data-r="msoma"></div></div>
      <div class="p-w"><span class="p-rot">Clientes, responsável e meta de cada um</span><p class="p-m" style="margin:0 0 8px">Todos os clientes cadastrados já entram. Desmarque quem não faz parte desta coleção.</p>
      <div class="p-lote"><input class="p-i" data-f="mb" placeholder="Buscar cliente ou cidade" aria-label="Buscar cliente" value="${esc(mq)}"><select class="p-i" data-f="mlote" aria-label="Mesmo responsável para os clientes da lista">${opRep('').replace('Responsável', 'Mesmo responsável para os clientes da lista')}</select></div>
      <div data-r="mlin">${mLinhas()}</div></div>
      ${msg ? `<div class="p-err p-w" role="alert">${esc(msg)}</div>` : ''}
      <div class="p-w p-top" style="margin:0"><button class="p-b pri" type="submit"${ocupado ? ' disabled' : ''}>${ocupado ? 'Salvando…' : 'Salvar meta'}</button></div></form>`;
  }
  function somaMeta() {
    const el = B.querySelector('[data-r=msoma]'); if (!el) return;
    const l = Object.values(MF.cli).filter(c => c.on), t = l.reduce((s, c) => s + (lerNum(c.meta) || 0), 0), g = lerNum(MF.meta) || 0, d = g - t;
    el.innerHTML = din(t) + ` <span class="p-m">${l.length} clientes${g ? Math.abs(d) < 0.01 ? ' · fechou com a meta geral' : d > 0 ? ' · falta distribuir ' + din0(d) : ' · passou ' + din0(-d) : ''}</span>`;
  }
  async function salvarMeta() {
    const l = Object.keys(MF.cli).filter(k => MF.cli[k].on).map(k => ({ cnpj: k, nome: MF.cli[k].nome, cidade: MF.cli[k].cidade, rep: MF.cli[k].rep, meta: lerNum(MF.cli[k].meta) || 0 }));
    const sr = l.filter(c => !c.rep).length;
    msg = !MF.marca ? 'Escolha a marca.' : !MF.colecao.trim() ? 'Informe a coleção.' : !(lerNum(MF.meta) > 0) ? 'Informe a meta geral da coleção.' : !l.length ? 'Marque pelo menos um cliente.' : sr ? 'Escolha o responsável de ' + sr + (sr === 1 ? ' cliente.' : ' clientes.')
      : D.metas.some(m => m.id !== MF.id && cn(m.marca) === cn(MF.marca) && cn(m.colecao) === cn(MF.colecao)) ? 'Essa coleção já tem meta. Edite a que existe.' : '';
    if (msg || ocupado) return desenha();
    ocupado = true; const eu = T; desenha();
    try {
      const r = await O.api('salvarMeta', T, { id: MF.id, chave: MF.chave, marca: MF.marca, colecao: MF.colecao.trim(), meta: lerNum(MF.meta), clientes: l }); if (eu !== T) return;
      const i = D.metas.findIndex(m => m.id === r.meta.id); if (i >= 0) D.metas[i] = r.meta; else D.metas.unshift(r.meta);
      MF = null; MA = r.meta.id; O.toast('Meta salva');
    } catch (e) { msg = e.message; } finally { ocupado = false; if (eu === T) desenha(); }
  }

  /* ---------- anexos: cópia do pedido ---------- */
  const CLIPE = '<svg class="p-clip" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 11.5l-8.2 8.2a5.2 5.2 0 0 1-7.4-7.4l8.6-8.6a3.5 3.5 0 0 1 5 5l-8.6 8.5a1.7 1.7 0 0 1-2.5-2.4l7.8-7.8" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const PARTE = 3000000, MAXARQ = 5, MAXMB = 15, TIPOS = /\.(pdf|jpe?g|png|webp|xlsx?|csv)$/i;
  const lerB64 = f => new Promise((ok, no) => { const l = new FileReader(); l.onload = () => ok(String(l.result).split(',')[1] || ''); l.onerror = () => no(new Error('Não foi possível ler o arquivo ' + f.name + '.')); l.readAsDataURL(f); });
  function anexa(fs) {
    msg = '';
    [...fs].forEach(f => {
      if (!TIPOS.test(f.name)) msg = 'O arquivo ' + f.name + ' não é aceito. Use PDF, foto ou Excel.';
      else if (f.size > MAXMB * 1048576) msg = 'O arquivo ' + f.name + ' passa de ' + MAXMB + ' MB.';
      else if (F.anexos.length >= MAXARQ) msg = 'Cada pedido aceita até ' + MAXARQ + ' arquivos.';
      else F.anexos.push({ nome: f.name, file: f });
    });
    desenha();
  }
  /* os arquivos sobem em partes depois que o pedido foi gravado; se cair no meio, o pedido fica salvo e o arquivo continua na tela */
  async function sobe(p) {
    for (const a of F.anexos.filter(x => x.file)) {
      const b = await lerB64(a.file), n = Math.max(1, Math.ceil(b.length / PARTE)); let x;
      for (let i = 0; i < n; i++) x = await O.api('enviarAnexo', T, p.id, a.nome, i, n, b.substr(i * PARTE, PARTE));
      a.id = x.id; delete a.file; p.anexos = x.pedido.anexos;
    }
    return p;
  }
  async function verAnexos(id) {
    const p = D.pedidos.find(x => x.id === id), o = document.createElement('div'); o.className = 'p-ov';
    o.innerHTML = `<div class="p-card" role="dialog" aria-label="Cópia do pedido"><div class="p-l"><h3>${esc(p.cliente)}${p.numero ? ' · nº ' + esc(p.numero) : ''}</h3><button class="p-b" type="button" data-x="1">Fechar</button></div>${p.anexos.map(a => `<button class="p-b p-arq" type="button" data-a="${esc(a.id)}">${CLIPE}<span>${esc(a.nome)}</span></button>`).join('')}<div data-r="arq"></div></div>`;
    o.addEventListener('click', async ev => {
      ev.stopPropagation();
      if (ev.target === o || ev.target.closest('[data-x]')) return o.remove();
      const b = ev.target.closest('[data-a]'); if (!b) return;
      const el = o.querySelector('[data-r=arq]'); el.innerHTML = '<p class="p-m">Abrindo…</p>';
      try {
        const r = await O.api('abrirAnexo', T, p.id, b.dataset.a), u = URL.createObjectURL(new Blob([Uint8Array.from(atob(r.b64), c => c.charCodeAt(0))], { type: r.tipo }));
        el.innerHTML = (/^image\//.test(r.tipo) ? `<img src="${u}" alt="Cópia do pedido">` : '') + (O.demo ? '<p class="p-m">No sistema, aqui aparece o botão para abrir ou baixar o arquivo.</p>' : `<a class="p-b pri" href="${u}" target="_blank" download="${esc(r.nome)}">Baixar arquivo</a>`);
      } catch (e) { el.innerHTML = '<div class="p-err">' + esc(e.message) + '</div>'; }
    });
    B.appendChild(o);
  }

  /* ---------- lançar / editar ---------- */
  const chave = () => 'P' + Date.now().toString(36).toUpperCase() + Math.random().toString(36).slice(2, 10).toUpperCase().padEnd(8, '0');
  function abreForm(p) {
    msg = ''; conf = false;
    F = p ? { id: p.id, data: p.data, repEmail: p.repEmail, repNome: p.rep, cliente: p.cliente, cnpj: p.cnpj, marca: p.marca, colecao: p.colecao, numero: p.numero, pecas: num(p.pecas), valor: din(p.valor).slice(3), obs: p.obs, cancelado: p.cancelado, anexos: (p.anexos || []).slice(), div: p.entregas.length > 1, ent: p.entregas.map(e => ({ mes: e.mes.slice(5), ano: e.mes.slice(0, 4), pct: String(e.pct).replace('.', ',') })) }
      : { id: '', chave: chave(), data: D.hoje, repEmail: D.pode.todos ? '' : D.eu, cliente: '', cnpj: '', marca: '', colecao: '', numero: '', pecas: '', valor: '', obs: '', anexos: [], div: false, ent: [{ mes: '', ano: '', pct: '100' }] };
    desenha(); window.scrollTo(0, 0);
  }
  function form() {
    const reps = D.reps.slice(); if (F.repEmail && !reps.some(r => r.email === F.repEmail)) reps.push({ email: F.repEmail, nome: F.repNome || F.repEmail });
    const marcas = D.marcas.map(m => m.nome); if (F.marca && !marcas.includes(F.marca)) marcas.push(F.marca);
    const ops = (l, v, t) => `<option value="">${t}</option>` + l.map(([a, b]) => `<option value="${esc(a)}"${a === v ? ' selected' : ''}>${esc(b)}</option>`).join('');
    const a0 = Number(D.hoje.slice(0, 4)), anos = []; for (let a = a0 - 1; a <= a0 + 3; a++) anos.push(String(a));
    F.ent.forEach(e => { if (e.ano && !anos.includes(e.ano)) anos.push(e.ano); });
    const ent = (F.div ? F.ent : F.ent.slice(0, 1)).map((e, i) => `<div class="p-ent${F.div ? '' : ' uni'}"><select class="p-i" data-e="mes" data-i="${i}" aria-label="Mês da entrega">${ops(MESL.map((m, k) => [String(k + 1).padStart(2, '0'), m]), e.mes, 'Mês')}</select><select class="p-i" data-e="ano" data-i="${i}" aria-label="Ano da entrega">${ops(anos.map(a => [a, a]), e.ano, 'Ano')}</select>${F.div ? `<input class="p-i" data-e="pct" data-i="${i}" inputmode="decimal" value="${esc(e.pct)}" placeholder="%" aria-label="Porcentagem"><button class="p-b lig" type="button" data-p="tira" data-v="${i}" aria-label="Tirar este mês"${F.ent.length > 2 ? '' : ' disabled'}>✕</button>` : ''}</div>`).join('');
    const cols = (D.marcas.find(m => m.nome === F.marca) || { colecoes: [] }).colecoes;
    return `<div class="p-top"><button class="p-b" type="button" data-p="volta">‹ Voltar</button><h3 style="margin:0">${F.id ? 'Editar pedido' : 'Lançar pedido'}</h3>${F.cancelado ? '<span class="p-tag">Cancelado</span>' : ''}</div>
      <form class="p-form p-card" novalidate>
      <label><span>Representante que fez a venda <em>*</em></span><select class="p-i" data-c="repEmail"${D.pode.todos ? '' : ' disabled'}>${ops(reps.map(r => [r.email, r.nome || r.email]), F.repEmail, 'Escolha')}</select></label>
      <label><span>Data do pedido <em>*</em></span><input class="p-i" type="date" data-c="data" value="${esc(F.data)}"></label>
      <label class="p-w"><span>Cliente <em>*</em></span><input class="p-i" data-c="cliente" list="pedCli" autocomplete="off" placeholder="Digite o nome, o CNPJ ou a cidade" value="${esc(F.cliente)}"><datalist id="pedCli"></datalist><small class="p-m" data-r="cnpj">${F.cnpj ? 'CNPJ ' + cnpjF(F.cnpj) : ''}</small></label>
      <label><span>Marca <em>*</em></span><select class="p-i" data-c="marca">${ops(marcas.map(m => [m, m]), F.marca, 'Escolha')}</select></label>
      <label><span>Coleção <em>*</em></span><input class="p-i" data-c="colecao" list="pedCol" autocomplete="off" placeholder="Escolha ou digite" value="${esc(F.colecao)}"><datalist id="pedCol">${cols.map(c => `<option value="${esc(c)}">`).join('')}</datalist></label>
      <label><span>Quantidade de peças <em>*</em></span><input class="p-i" data-c="pecas" inputmode="numeric" value="${esc(F.pecas)}"></label>
      <label><span>Valor total do pedido (R$) <em>*</em></span><input class="p-i" data-c="valor" inputmode="decimal" placeholder="0,00" value="${esc(F.valor)}"></label>
      <div><span class="p-rot">Valor por peça (calculado sozinho)</span><div class="p-med" data-r="med">—</div></div>
      <label><span>Nº do pedido no sistema da marca</span><input class="p-i" data-c="numero" maxlength="40" value="${esc(F.numero)}"></label>
      <div class="p-w"><span class="p-rot">Previsão de entrega <em>*</em></span><div class="p-seg"><button type="button" class="p-b${F.div ? '' : ' on'}" data-p="div" data-v="">Entrega única</button><button type="button" class="p-b${F.div ? ' on' : ''}" data-p="div" data-v="1">Dividida por mês</button></div>${ent}${F.div ? '<div class="p-l" style="align-items:center"><button class="p-b" type="button" data-p="maismes">+ Mês</button><span data-r="soma" class="p-m"></span></div>' : ''}</div>
      <div class="p-w"><span class="p-rot">Cópia do pedido</span>${F.anexos.map((a, i) => `<div class="p-arq">${CLIPE}<span>${esc(a.nome)}</span><button class="p-b lig" type="button" data-p="tiraarq" data-v="${i}" aria-label="Tirar ${esc(a.nome)}">✕</button></div>`).join('')}${F.anexos.length < MAXARQ ? `<label class="p-b p-add">${CLIPE}Anexar arquivo<input type="file" data-f="arq" multiple accept=".pdf,.jpg,.jpeg,.png,.webp,.xls,.xlsx,.csv"></label>` : ''}<small class="p-m">PDF, foto ou Excel, até ${MAXMB} MB cada.</small></div>
      <label class="p-w"><span>Observação</span><input class="p-i" data-c="obs" maxlength="500" value="${esc(F.obs)}"></label>
      ${msg ? `<div class="p-err p-w" role="alert">${esc(msg)}</div>` : ''}
      <div class="p-w p-top" style="margin:0"><button class="p-b pri" type="submit"${ocupado ? ' disabled' : ''}>${ocupado ? 'Salvando…' : F.id ? 'Salvar alterações' : 'Lançar pedido'}</button>${F.id ? `<button class="p-b lig" type="button" data-p="cancela"${ocupado ? ' disabled' : ''}>${F.cancelado ? 'Reativar pedido' : conf ? 'Confirmar: cancelar este pedido' : 'Cancelar pedido'}</button>` : ''}</div></form>`;
  }
  function media() {
    const m = B.querySelector('[data-r=med]'), s = B.querySelector('[data-r=soma]'), p = lerNum(F.pecas), v = lerNum(F.valor);
    if (m) m.textContent = p > 0 && v > 0 ? din(v / p) : '—';
    if (s) { const t = F.ent.reduce((a, e) => a + (lerNum(e.pct) || 0), 0); s.textContent = 'Soma: ' + num(Math.round(t * 100) / 100) + '%' + (Math.abs(t - 100) > 0.05 ? ' (precisa dar 100%)' : ''); }
  }
  const rotCli = c => c.nome + ' · ' + cnpjF(c.cnpj) + (c.cidade ? ' · ' + c.cidade : '');
  function clientes(q) {
    const t = nor(q), d = dig(q), el = B.querySelector('#pedCli');
    const c = D.clientes.find(x => rotCli(x) === q);
    if (c) { F.cliente = c.nome; F.cnpj = c.cnpj; const i = B.querySelector('[data-c=cliente]'); i.value = c.nome; el.innerHTML = ''; }
    else {
      F.cnpj = '';
      el.innerHTML = t.length < 2 ? '' : D.clientes.filter(x => nor(x.nome + ' ' + x.razao + ' ' + x.cidade).includes(t) || (d.length > 2 && x.cnpj.includes(d))).slice(0, 25).map(x => `<option value="${esc(rotCli(x))}">`).join('');
    }
    B.querySelector('[data-r=cnpj]').textContent = F.cnpj ? 'CNPJ ' + cnpjF(F.cnpj) : F.cliente ? 'Escolha na lista para vincular o CNPJ, ou siga só com o nome.' : '';
  }
  function falta() {
    if (!F.repEmail) return 'Escolha o representante que fez a venda.';
    if (!F.data) return 'Informe a data do pedido.';
    if (!F.cliente.trim()) return 'Informe o cliente.';
    if (!F.marca) return 'Escolha a marca.';
    if (!F.colecao.trim()) return 'Informe a coleção.';
    const p = lerNum(F.pecas); if (!(p > 0) || p % 1) return 'Informe a quantidade de peças.';
    if (!(lerNum(F.valor) > 0)) return 'Informe o valor total do pedido.';
    const e = F.div ? F.ent : F.ent.slice(0, 1);
    if (e.some(x => !x.mes || !x.ano)) return 'Informe o mês e o ano da previsão de entrega.';
    if (F.div && Math.abs(e.reduce((a, x) => a + (lerNum(x.pct) || 0), 0) - 100) > 0.05) return 'A soma das entregas precisa dar 100%.';
    return '';
  }
  function guarda(p) { const i = D.pedidos.findIndex(x => x.id === p.id); if (i >= 0) D.pedidos[i] = p; else D.pedidos.unshift(p); D.pedidos.sort((a, b) => a.data < b.data ? 1 : a.data > b.data ? -1 : 0); }
  async function envia(fn, ok) {
    if (ocupado) return; ocupado = true; msg = ''; const eu = T; desenha();
    try { const r = await fn(); if (eu !== T) return; guarda(r.pedido); F = null; O.toast(ok); }
    catch (e) { msg = e.message; }
    finally { ocupado = false; conf = false; if (eu === T) desenha(); }
  }
  function salvar() {
    msg = falta(); if (msg) return desenha();
    const e = F.div ? F.ent.map(x => ({ mes: x.ano + '-' + x.mes, pct: lerNum(x.pct) })) : [{ mes: F.ent[0].ano + '-' + F.ent[0].mes, pct: 100 }];
    const d = { id: F.id, chave: F.chave, data: F.data, repEmail: F.repEmail, cliente: F.cliente, cnpj: F.cnpj, marca: F.marca, colecao: F.colecao, numero: F.numero, pecas: lerNum(F.pecas), valor: lerNum(F.valor), entregas: e, obs: F.obs, anexos: F.anexos.filter(a => a.id).map(a => a.id) };
    const novo = !F.id;
    envia(async () => { const r = await O.api('salvarPedido', T, d); guarda(r.pedido); F.id = r.pedido.id; try { await sobe(r.pedido); } catch (x) { throw new Error('O pedido foi salvo, mas o arquivo não subiu: ' + x.message + ' Toque em Salvar para tentar de novo.'); } return r; }, !novo ? 'Pedido alterado' : 'Pedido lançado');
  }

  /* ---------- eventos ---------- */
  function clique(ev) {
    const b = ev.target.closest('[data-p]'); if (!b || b.disabled) return; ev.stopPropagation();
    const a = b.dataset.p, v = b.dataset.v;
    if (a === 'recarrega') { D = null; F = null; return carregar(); }
    if (a === 'aba') { aba = v; MA = ''; return desenha(); }
    if (a === 'mnova') return abreMeta(null);
    if (a === 'medita') return abreMeta(D.metas.find(m => m.id === v));
    if (a === 'mabre') { MA = v; mf = { q: '', rep: '', sit: '' }; desenha(); return window.scrollTo(0, 0); }
    if (a === 'mfecha') { MA = ''; return desenha(); }
    if (a === 'mvolta') { MF = null; msg = ''; return desenha(); }
    if (a === 'mrep') { mf.rep = mf.rep === v ? '' : v; return desenha(); }
    if (a === 'msit') { mf.sit = v; return desenha(); }
    if (a === 'novo') return abreForm(null);
    if (a === 'arqs') return verAnexos(v);
    if (a === 'tiraarq') { F.anexos.splice(Number(v), 1); return desenha(); }
    if (a === 'edita') return abreForm(D.pedidos.find(p => p.id === v));
    if (a === 'volta') { F = null; return desenha(); }
    if (a === 'mais') { lim += 60; return refaz(); }
    if (a === 'fil') { fil[b.dataset.t] = fil[b.dataset.t] === v ? '' : v; return desenha(); }
    if (a === 'div') { F.div = !!v; if (F.div && F.ent.length < 2) { F.ent[0].pct = '50'; F.ent.push({ mes: '', ano: F.ent[0].ano, pct: '50' }); } return desenha(); }
    if (a === 'maismes') { if (F.ent.length < 12) F.ent.push({ mes: '', ano: F.ent[F.ent.length - 1].ano, pct: '' }); return desenha(); }
    if (a === 'tira') { F.ent.splice(Number(v), 1); return desenha(); }
    if (a === 'cancela') { if (!F.cancelado && !conf) { conf = true; return desenha(); } const c = !F.cancelado, id = F.id; return envia(() => O.api('salvarCancelamento', T, id, c), c ? 'Pedido cancelado' : 'Pedido reativado'); }
  }
  function refaz() { const r = B.querySelector('[data-r="1"]'); if (r) r.innerHTML = resultado(); }
  function digita(ev) {
    if (msg) { msg = ''; const e = B.querySelector('.p-err'); if (e) e.remove(); }
    const t = ev.target.dataset, v = ev.target.value;
    if (t.f === 'q') { fil.q = v; lim = 60; return refaz(); }
    if (t.f === 'mq') { mf.q = v; const n = B.querySelector('[data-r=mcli]'); n.innerHTML = metaCli(calcula(D.metas.find(m => m.id === MA))); const i = n.querySelector('input'); i.focus(); return i.setSelectionRange(v.length, v.length); }
    if (t.f === 'mb') { mq = v; B.querySelector('[data-r=mlin]').innerHTML = mLinhas(); return; }
    if (t.m) { MF[t.m] = v; return somaMeta(); }
    if (t.mc === 'meta') { MF.cli[t.k].meta = v; return somaMeta(); }
    if (t.e) { F.ent[Number(t.i)][t.e] = v; return media(); }
    if (!t.c) return;
    F[t.c] = v;
    if (t.c === 'cliente') clientes(v);
    if (t.c === 'pecas' || t.c === 'valor') media();
  }
  function muda(ev) {
    ev.stopPropagation();
    const t = ev.target.dataset;
    if (t.f === 'arq') return anexa(ev.target.files);
    if (t.f === 'can') { fil.can = ev.target.checked; return refaz(); }
    if (t.f === 'mlote') { if (ev.target.value) mVis().forEach(k => { if (MF.cli[k].on) MF.cli[k].rep = ev.target.value; }); B.querySelector('[data-r=mlin]').innerHTML = mLinhas(); return; }
    if (t.f === 'mq' || t.f === 'mb') return;
    if (t.m === 'marca') { MF.marca = ev.target.value; return desenha(); }
    if (t.mc === 'rep') { MF.cli[t.k].rep = ev.target.value; return; }
    if (t.mc === 'on') { MF.cli[t.k].on = ev.target.checked; B.querySelector('[data-r=mlin]').innerHTML = mLinhas(); return somaMeta(); }
    if (t.f && t.f !== 'q') { fil[t.f] = ev.target.value; if (t.f === 'marca') fil.col = ''; lim = 60; return desenha(); }
    if (t.c === 'marca') { const c = (D.marcas.find(m => m.nome === F.marca) || { colecoes: [] }).colecoes; B.querySelector('#pedCol').innerHTML = c.map(x => `<option value="${esc(x)}">`).join(''); }
    if (t.c === 'valor') { const n = lerNum(F.valor); if (n > 0) { F.valor = din(n).slice(3); ev.target.value = F.valor; } }
    if (t.c === 'pecas') { const n = lerNum(F.pecas); if (n > 0) { F.pecas = num(n); ev.target.value = F.pecas; } }
  }
  return { abrir: abrir, limpar() { D = null; F = null; T = ''; } };
})();
