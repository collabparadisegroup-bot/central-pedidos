/* ===== Controle de pedidos: lançar, acompanhar por representante e prever entregas =====
   O MESMO arquivo é usado no app do celular (index.html) e na Central do computador (colado no App.html).
   Uso: PedidosTela.abrir(elemento, { api, token, toast }) */
window.PedidosTela = (function () {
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
.ped .p-fil .p-bus{grid-column:1/-1}.ped .p-i{text-overflow:ellipsis}.ped .p-fil select.p-i{padding:0 6px 0 10px}
.ped .p-frel>:nth-child(2),.ped .p-fdash>:nth-child(2){order:1;grid-column:1/-1}.ped .p-fdash>:first-child:nth-last-child(2){grid-column:1/-1}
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
.ped .p-rt{margin-bottom:12px}.ped .p-sc{overflow-x:auto}.ped .p-rt table{width:100%;border-collapse:collapse;font-size:13px}
.ped .p-rt th{text-align:right;font-size:12px;color:#555;padding:6px 10px;border-bottom:1px solid #d5d1ca;white-space:nowrap}.ped .p-rt td{padding:8px 10px;border-bottom:1px solid #efece6;text-align:right;white-space:nowrap}
.ped .p-rt th.t,.ped .p-rt td.t{text-align:left}.ped .p-rt th:first-child,.ped .p-rt td:first-child{padding-left:0}
.ped .p-base{background:#f6f5f3;border-radius:10px;padding:12px}.ped .p-cre{display:flex;align-items:center;gap:8px}.ped .p-form .p-cre span{margin:0;white-space:nowrap}
.ped .p-ml.p-mlh{display:none;font-size:12.5px;font-weight:700;color:#444;border-top:0;padding-bottom:4px}
.ped [data-vazio]{border-color:#e0a34a;background:#fffaf2}.ped .p-mc>.p-l:first-child{display:grid;grid-template-columns:1fr 1fr}.ped .p-mc .p-tag{justify-self:start}
.ped .p-imp{margin-bottom:12px}.ped .p-imp>p{margin:0 0 12px}.ped .p-imp>.p-b{margin:0 8px 12px 0}.ped .p-add{position:relative;display:inline-block}
.ped .p-de{display:grid;grid-template-columns:1fr 1.4fr;gap:10px;align-items:center;padding:7px 0}.ped .p-de em{color:#ad0005;font-style:normal}.ped .p-de>span{overflow-wrap:anywhere}.ped .p-de .p-i+.p-i{margin-top:6px}
.ped .p-kpi .al{border-color:#e0a34a;background:#fffaf2}
.ped .p-dash,.ped .p-co{display:grid;gap:12px;grid-template-columns:minmax(0,1fr)}.ped .p-co{display:contents}.ped .p-dash h3{margin:0}.ped .p-dash .p-card>.p-m{margin:2px 0 8px}
.ped .p-bul{position:relative;display:block;height:12px;border-radius:4px;background:#eceae5;margin:6px 0 4px}.ped .p-bul i{display:block;height:100%;background:#ad0005;border-radius:4px}.ped .p-bul i.ok{background:#1f7a3a}
.ped .p-bul u{position:absolute;top:-3px;bottom:-3px;width:3px;background:#141414;border-radius:2px;margin-left:-3px}
.ped .p-tg{display:flex;gap:6px;flex-wrap:wrap;margin:8px 0}.ped .p-tg .p-b{padding:7px 11px;font-size:13px}.ped .p-tg .p-b.on{background:#141414;border-color:#141414;color:#fff}
.ped .p-leg{display:flex;gap:14px;flex-wrap:wrap;align-items:center}.ped .p-leg i{display:inline-block;width:14px;height:10px;border-radius:3px;background:#ad0005;margin-right:5px}.ped .p-leg i.ok{background:#1f7a3a}.ped .p-leg i.m{width:3px;height:14px;background:#141414;vertical-align:-2px}
.ped .p-mx{width:100%;border-collapse:separate;border-spacing:2px;font-size:13.5px}.ped .p-mx th{font-size:12px;color:#444;padding:6px 10px;text-align:center;white-space:nowrap}.ped .p-mx td{padding:9px 10px;text-align:center;border-radius:5px;white-space:nowrap}.ped .p-mx .t{text-align:left;font-weight:700;position:sticky;left:0;background:#fff}.ped .p-mx td small{display:block;color:inherit;font-size:11.5px}
.ped .p-rk{align-items:center}.ped .p-rk .p-i{width:auto;max-width:190px}.ped .p-rks{display:grid;gap:20px}.ped .p-rks>div{min-width:0}.ped .p-rks h4.p-mt{margin-top:24px}.ped .p-rks h4{margin:4px 0;font-size:14px}
.ped .p-rko{display:grid;grid-template-columns:34px minmax(0,1fr)}.ped .p-pos{color:#6b6b6b}
.ped .p-reu label{display:flex;align-items:center;gap:8px}
.ped.p-apr{position:fixed;inset:0;z-index:90;background:#fff;color:#141414;display:flex;flex-direction:column;outline:0;font-size:clamp(14px,1.45vw,26px)}
.ped .p-sld{flex:1;overflow:auto;padding:4vmin 5vw 2vmin;border-top:10px solid #ad0005}.ped .p-sld h2{font:800 2.5em/1.05 "Barlow Condensed",sans-serif;margin:0 0 .15em}.ped .p-sld>.p-m{margin:0 0 1.2em;font-size:1em}.ped .p-sld .p-m,.ped .p-sld small{font-size:.85em}
.ped .p-sld.capa{background:#ad0005;color:#fff;display:grid;align-content:center;border:0}.ped .p-capa h2{font-size:4em;margin:.1em 0 .3em}.ped .p-capa p{margin:.2em 0;font-size:1.3em}.ped .p-capa small{font-size:1.2em;font-weight:700}
.ped .p-sld .p-kpi{gap:1em;margin-bottom:1.6em}.ped .p-sld .p-kpi div{background:#f6f5f3;border:0;padding:.9em 1.1em}.ped .p-sld .p-kpi b{font-size:2.1em}
.ped .p-sb{display:grid;gap:1.1em}.ped .p-sb .p-bul{height:1em}.ped .p-sld .p-bul i.cz{background:#8a8780}.ped .p-sld .p-mx{font-size:1em}.ped .p-sld .p-mx th{font-size:.9em}
.ped .p-pe{display:flex;gap:8px;align-items:center;padding:10px 5vw calc(10px + env(safe-area-inset-bottom,0px));border-top:1px solid #e3e1dc}.ped .p-pe span{flex:1;text-align:center}.ped .p-pe .p-b{min-width:48px}
.ped .p-up{color:#1f7a3a}.ped .p-dn{color:#9a4a00}
.ped .p-t i.ok{background:#1f7a3a}
.ped .p-nav{display:flex;overflow-x:auto;border-bottom:1px solid #e3e1dc;margin-bottom:14px}
.ped .p-nav button{flex:1 0 auto;white-space:nowrap;border:0;background:none;padding:10px 6px;font-weight:700;color:#6b6b6b;border-bottom:3px solid transparent;cursor:pointer;font-size:15px}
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
@container (max-width:335px){.ped .p-nav button{font-size:13.5px;padding:10px 4px}.ped .p-fil select.p-i{font-size:14px}}
@container (min-width:640px){
.ped .p-nav{gap:4px}.ped .p-nav button{flex:none;padding:10px 12px}.ped .p-frel>:nth-child(n),.ped .p-fdash>:nth-child(n){order:0;grid-column:auto}.ped .p-fil.p-frel,.ped .p-fil.p-fdash{grid-template-columns:repeat(3,1fr)}
.ped .p-ml{grid-template-columns:1.6fr 1.2fr .9fr}.ped .p-ml label{grid-column:auto}.ped .p-ml.p-mlh{display:grid}.ped .p-mc>.p-l:first-child{grid-template-columns:1.4fr 1fr 110px}.ped .p-mc .p-tag{justify-self:end}.ped .p-lote{grid-template-columns:1fr 1fr}.ped .p-base .p-lote{grid-template-columns:1.4fr 1fr auto}.ped .p-sit button{flex:0 1 auto;font-size:14px;padding:9px 14px}
.ped .p-kpi{grid-template-columns:repeat(4,1fr)}.ped .p-form{grid-template-columns:1fr 1fr}.ped .p-form .p-w{grid-column:1/-1}
.ped .p-fil{grid-template-columns:repeat(4,1fr)}}
@container (min-width:900px){
.ped .p-rks{grid-template-columns:3fr 2fr;gap:36px}
.ped .p-sb.dois{grid-template-columns:1fr 1fr;grid-template-rows:repeat(var(--n),auto);grid-auto-flow:column;column-gap:3em}
.ped .p-dash{grid-template-columns:minmax(0,1fr) minmax(0,1fr);align-items:start}.ped .p-co{display:grid}.ped .p-co>*{order:0!important}.ped .p-dash>.p-w{grid-column:1/-1}.ped .p-fil.p-fdash{grid-template-columns:repeat(3,1fr)}
.ped .p-map{display:grid;grid-template-columns:1fr 1fr;column-gap:28px;align-items:start}.ped .p-pan.p-dois{grid-template-columns:1fr 1fr}
.ped .p-fil.p-frel{grid-template-columns:repeat(3,1fr)}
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
  let IM = null, lido = 0;
  let rl = { marca: '', col: '', per: '' };
  let ds = { marca: '', col: '', rep: '', base: '', cl: 'falta', cr: 'mais', tc: false, tr: false, tm: false, per: '7', an: '', gr: 'grupo' };
  let aba = '', MA = '', MF = null, mq = '', mf = { q: '', rep: '', sit: '' };
  let fil = { q: '', per: '', rep: '', marca: '', col: '', can: false };

  function abrir(box, opts) {
    if (!document.getElementById('pedCss')) { const s = document.createElement('style'); s.id = 'pedCss'; s.textContent = CSS; document.head.appendChild(s); }
    if (T !== opts.token) { D = null; F = null; MF = null; IM = null; MA = ''; aba = ''; ds = { marca: '', col: '', rep: '', base: '', cl: 'falta', cr: 'mais', tc: false, tr: false, tm: false, per: '7', an: '', gr: 'grupo' }; rl = { marca: '', col: '', per: '' }; msg = ''; T = opts.token; fil = { q: '', per: '', rep: '', marca: '', col: '', can: false }; }
    B = document.createElement('div'); B.className = 'ped'; O = opts;
    box.innerHTML = ''; box.appendChild(B);
    B.addEventListener('click', clique); B.addEventListener('input', digita); B.addEventListener('change', muda);
    B.addEventListener('submit', ev => { ev.preventDefault(); if (MF) salvarMeta(); else salvar(); });
    if (D && (F || MF || IM || Date.now() - lido < 60000)) desenha(); else carregar(); /* dado velho é buscado de novo; o que está sendo digitado fica */
  }
  async function carregar() {
    const eu = T; B.innerHTML = '<div class="p-vz">Carregando os pedidos…</div>';
    try { const r = await O.api('dadosPedidos', T); if (eu !== T) return; D = r; lido = Date.now(); desenha(); }
    catch (e) { if (eu === T) B.innerHTML = '<div class="p-err">' + esc(e.message) + '</div><p><button class="p-b" type="button" data-p="recarrega">Tentar de novo</button></p>'; }
  }
  function desenha() {
    if (F) { B.innerHTML = form(); return media(); }
    if (IM) { B.innerHTML = telaImp(); return; }
    if (MF) { B.innerHTML = formMeta(); return somaMeta(); }
    if (!aba) aba = D.pode.resumo ? 'dash' : 'ped';
    B.innerHTML = `<div class="p-nav">${D.pode.resumo ? `<button type="button" data-p="aba" data-v="dash" class="${aba === 'dash' ? 'on' : ''}">Dashboard</button>` : ''}<button type="button" data-p="aba" data-v="ped" class="${aba === 'ped' ? 'on' : ''}">Pedidos</button><button type="button" data-p="aba" data-v="met" class="${aba === 'met' ? 'on' : ''}">Metas</button>${D.pode.resumo ? `<button type="button" data-p="aba" data-v="rel" class="${aba === 'rel' ? 'on' : ''}">Relatórios</button>` : ''}</div>` + (aba === 'dash' ? dash() : aba === 'rel' ? relTela() : aba === 'met' ? (MA ? metaDet() : metaLista()) : painel());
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
    return `<div class="p-top">${D.pode.lanca ? '<button class="p-b pri" type="button" data-p="novo">+ Lançar pedido</button>' : ''}${D.pode.metas ? '<button class="p-b pri" type="button" data-p="mnova">+ Lançar meta da coleção</button>' : ''}${D.pode.lanca ? '<button class="p-b" type="button" data-p="imp">Subir planilha</button>' : ''}<button class="p-b" type="button" data-p="recarrega">Atualizar</button>${D.planilha ? `<a class="p-b" href="${esc(D.planilha)}" target="_blank" rel="noopener">Abrir planilha ↗</a>` : ''}</div>
      <div class="p-fil"><input class="p-i p-bus" data-f="q" placeholder="Buscar cliente, CNPJ ou nº do pedido" aria-label="Buscar" value="${esc(fil.q)}">
      ${sel('per', fil.per, 'Todo o período', [['mes', 'Este mês'], ['ant', 'Mês passado']].concat(anos.map(a => [a, 'Ano de ' + a])))}
      ${D.pode.todos ? sel('rep', fil.rep, 'Representantes', reps) : ''}${sel('marca', fil.marca, 'Todas as marcas', unicos(p => p.marca).map(m => [m, m]))}${sel('col', fil.col, 'Todas as coleções', cols.map(m => [m, m]))}</div>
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
    const ps = D.pedidos.filter(p => !p.cancelado && cn(p.marca) === cn(m.marca) && cn(p.colecao) === cn(m.colecao)), usados = new Set(); let extra = 0;
    const cli = m.clientes.map(c => {
      const l = ps.filter(p => !usados.has(p.id) && (p.cnpj && c.cnpj ? p.cnpj === c.cnpj : cn(p.cliente) === cn(c.nome))); l.forEach(p => usados.add(p.id));
      const o = c.outros || { ped: 0, valor: 0 }, v = l.reduce((s, p) => s + p.valor, 0) + o.valor, q = l.length + o.ped; extra += o.valor;
      return Object.assign({}, c, { val: v, ped: q, sit: !q ? 'falta' : c.meta > 0 && v >= c.meta ? 'bateu' : 'atend' });
    });
    const fora = ps.filter(p => !usados.has(p.id)), val = ps.reduce((s, p) => s + p.valor, 0) + extra, g = new Map();
    cli.forEach(c => { const x = g.get(c.rep) || { k: c.rep, n: nomeRep(c.rep), meta: 0, val: 0, cli: 0, at: 0 }; x.meta += c.meta; x.val += c.val; x.cli++; if (c.ped) x.at++; g.set(c.rep, x); });
    return { cli, fora, val, at: cli.filter(c => c.ped).length, reps: [...g.values()].sort((a, b) => b.meta - a.meta) };
  }
  const prog = (v, m) => `<span class="p-t"><i class="${m > 0 && v >= m ? 'ok' : ''}" style="width:${Math.min(100, m > 0 ? v / m * 100 : 0).toFixed(1)}%"></i></span>`;
  function metaLista() {
    return `<div class="p-top">${D.pode.metas ? '<button class="p-b pri" type="button" data-p="mnova">+ Lançar meta da coleção</button>' : ''}<button class="p-b" type="button" data-p="recarrega">Atualizar</button></div>`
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
      ${l.length ? l.map(x => `<div class="p-mc"><div class="p-l"><span><b style="white-space:normal">${esc(x.nome)}</b><br><span class="p-m">${esc(x.cidade)}</span></span><span class="p-resp"><span class="p-m">Representante</span><br><b style="white-space:normal">${esc(nomeRep(x.rep))}</b></span><span class="p-tag ${x.sit}">${SIT[x.sit]}</span></div>${prog(x.val, x.meta)}<div class="p-l p-m"><span>${din0(x.val)} de ${din0(x.meta)}</span><span>${pc(x.val, x.meta)}%</span></div></div>`).join('') : '<div class="p-vz">Nenhum cliente nesse filtro.</div>'}`;
  }
  function abreMeta(m) {
    msg = ''; mq = '';
    MF = { id: m ? m.id : '', chave: chave(), marca: m ? m.marca : '', colecao: m ? m.colecao : '', meta: m ? din(m.meta).slice(3) : '', base: '', cresc: '10', info: '', cli: {} };
    D.clientes.forEach(c => { MF.cli[c.cnpj] = { nome: c.nome, cidade: c.cidade, rep: '', meta: '', on: !m }; });
    if (m) m.clientes.forEach(c => { MF.cli[c.cnpj] = { nome: c.nome, cidade: c.cidade, rep: c.rep, meta: c.meta ? din(c.meta).slice(3) : '', on: true }; });
    desenha(); window.scrollTo(0, 0);
  }
  const mVis = () => Object.keys(MF.cli).filter(k => !mq || nor(MF.cli[k].nome + ' ' + MF.cli[k].cidade + ' ' + k).includes(nor(mq)));
  const opRep = v => '<option value="">Representante</option>' + D.reps.map(r => `<option value="${esc(r.email)}"${r.email === v ? ' selected' : ''}>${esc(r.nome)}</option>`).join('');
  const mLinhas = () => mVis().map(k => { const c = MF.cli[k]; return `<div class="p-ml${c.on ? '' : ' off'}"><label><input type="checkbox" data-mc="on" data-k="${k}"${c.on ? ' checked' : ''}> <span><b>${esc(c.nome)}</b><br><span class="p-m">${esc(c.cidade)}${c.antes != null ? (c.cidade ? ' · ' : '') + (c.antes ? 'comprou ' + din0(c.antes) : 'não comprou') : ''}</span></span></label><select class="p-i" data-mc="rep" data-k="${k}"${c.on && !c.rep ? ' data-vazio="1"' : ''} aria-label="Responsável por ${esc(c.nome)}"${c.on ? '' : ' disabled'}>${opRep(c.rep)}</select><input class="p-i" data-mc="meta" data-k="${k}" inputmode="decimal" placeholder="Meta R$" aria-label="Meta de ${esc(c.nome)}" value="${esc(c.meta)}"${c.on ? '' : ' disabled'}></div>`; }).join('') || '<div class="p-vz">Nenhum cliente encontrado.</div>';
  function formMeta() {
    const marcas = D.marcas.map(m => m.nome), cols = (D.marcas.find(m => m.nome === MF.marca) || { colecoes: [] }).colecoes;
    return `<div class="p-top"><button class="p-b" type="button" data-p="mvolta">‹ Voltar</button><h3 style="margin:0">${MF.id ? 'Editar meta' : 'Lançar meta da coleção'}</h3></div>
      <form class="p-form p-card" novalidate>
      <label><span>Marca <em>*</em></span><select class="p-i" data-m="marca"><option value="">Escolha</option>${marcas.map(m => `<option${m === MF.marca ? ' selected' : ''}>${esc(m)}</option>`).join('')}</select></label>
      <label><span>Coleção <em>*</em></span><input class="p-i" data-m="colecao" list="metCol" autocomplete="off" placeholder="Escolha ou digite" value="${esc(MF.colecao)}"><datalist id="metCol">${cols.map(c => `<option value="${esc(c)}">`).join('')}</datalist></label>
      <label><span>Meta geral da coleção (R$) <em>*</em></span><input class="p-i" data-m="meta" inputmode="decimal" placeholder="0,00" value="${esc(MF.meta)}"></label>
      <div><span class="p-rot">Soma das metas dos clientes</span><div class="p-med" data-r="msoma"></div></div>
      ${MF.id || !D.pedidos.length ? '' : `<div class="p-w p-base"><span class="p-rot">Começar pela venda de uma coleção anterior</span><div class="p-lote"><select class="p-i" data-m="base" aria-label="Coleção base"><option value="">Escolha a coleção base</option>${bases().map(([k, p]) => `<option value="${esc(k)}"${k === MF.base ? ' selected' : ''}>${esc(p.marca + ' · ' + p.colecao)}</option>`).join('')}</select><label class="p-cre"><span>Crescimento %</span><input class="p-i" data-m="cresc" inputmode="decimal" value="${esc(MF.cresc)}"></label><button class="p-b" type="button" data-p="aplica">Preencher metas</button></div>${MF.info ? `<p class="p-m" style="margin:0">${esc(MF.info)}</p>` : ''}</div>`}
      <div class="p-w"><span class="p-rot">Clientes, responsável e meta de cada um</span><p class="p-m" style="margin:0 0 8px">Todos os clientes cadastrados já entram. Desmarque quem não faz parte desta coleção.</p>
      <div class="p-lote"><input class="p-i" data-f="mb" placeholder="Buscar cliente ou cidade" aria-label="Buscar cliente" value="${esc(mq)}"><select class="p-i" data-f="mlote" aria-label="Mesmo responsável para os clientes da lista">${opRep('').replace('Representante', 'Mesmo responsável para os clientes da lista')}</select></div>
      <div class="p-ml p-mlh"><span>Cliente</span><span>Representante responsável</span><span>Meta do cliente (R$)</span></div><div data-r="mlin">${mLinhas()}</div></div>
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

  /* ---------- dashboard ----------
     Meta x realizado conta a venda para o responsável do cliente. Participação conta quem fez a venda. */
  function anterior(marca, col, lista) {   /* FW27 -> FW26, S1'27 -> S1'26, Inverno 2027 -> Inverno 2026 */
    const m = /^(.*?)(20\d{2}|\d{2})(\D*)$/.exec(col); if (!m) return '';
    const a = String(Number(m[2]) - 1).padStart(m[2].length, '0'), c = lista.find(x => cn(x) === cn(m[1] + a + m[3])); return c || '';
  }
  const bul = (n, v, m, extra, at) => {
    const mx = Math.max(v, m, 1), dentro = `<span class="p-l"><span class="p-n"><strong>${esc(n)}</strong></span><b>${m > 0 ? pc(v, m) + '%' : 'sem meta'}</b></span><span class="p-bul"><i class="${m > 0 && v >= m ? 'ok' : ''}" style="width:${(v / mx * 100).toFixed(1)}%"></i>${m > 0 ? `<u style="left:${(m / mx * 100).toFixed(1)}%"></u>` : ''}</span><span class="p-m">${din0(v)}${m > 0 ? ` de ${din0(m)} · ${v >= m ? 'passou ' + din0(v - m) : 'falta ' + din0(m - v)}` : ''}${extra ? ' · ' + extra : ''}</span>`;
    const t = esc(n + ': ' + din0(v) + (m > 0 ? ' de ' + din0(m) : ''));
    return at ? `<button type="button" class="p-bar" title="${t}" ${at}>${dentro}</button>` : `<div class="p-bar" title="${t}">${dentro}</div>`;
  };
  const tog = (k, l) => `<div class="p-tg">${l.map(([v, t]) => `<button type="button" class="p-b${ds[k] === v ? ' on' : ''}" aria-pressed="${ds[k] === v}" data-p="dset" data-t="${k}" data-v="${v}">${t}</button>`).join('')}</div>`;
  const maisB = (k, n) => n > 8 ? `<button class="p-b lig" type="button" data-p="dset" data-t="${k}" data-v="${ds[k] ? '' : '1'}">${ds[k] ? 'Mostrar menos' : 'Mostrar todos (' + n + ')'}</button>` : '';
  function conta() {
    const vs = D.pedidos.filter(p => !p.cancelado), todos = D.pode.todos, ord = (a, b) => a.localeCompare(b, 'pt-BR');
    const mc = new Map(); vs.concat(D.metas).forEach(x => { if (!mc.has(cn(x.marca))) mc.set(cn(x.marca), x.marca); });
    const cols = m => { const o = new Map(); vs.concat(D.metas).forEach(x => { if (cn(x.marca) === cn(m) && !o.has(cn(x.colecao))) o.set(cn(x.colecao), x.colecao); }); return [...o.values()].sort(ord); };
    const reps = new Map(); vs.forEach(p => reps.set(p.repEmail, p.rep)); D.metas.forEach(m => m.clientes.forEach(c => { if (!reps.has(c.rep)) reps.set(c.rep, nomeRep(c.rep)); }));
    const noFil = x => (!ds.marca || cn(x.marca) === cn(ds.marca)) && (!ds.col || cn(x.colecao) === cn(ds.col));
    /* cada meta do filtro, já cruzada com as vendas */
    const ms = D.metas.filter(noFil).map(m => { const c = calcula(m), cl = c.cli.filter(x => !ds.rep || x.rep === ds.rep); return { m, cl, reps: c.reps.filter(x => !ds.rep || x.k === ds.rep), meta: ds.rep ? cl.reduce((s, x) => s + x.meta, 0) : m.meta, val: ds.rep ? cl.reduce((s, x) => s + x.val, 0) : c.val }; }).filter(x => !ds.rep || x.cl.length);
    const soma = (l, k) => l.reduce((s, x) => s + x[k], 0), meta = soma(ms, 'meta'), val = soma(ms, 'val'), venda = vs.filter(p => noFil(p) && (!ds.rep || p.repEmail === ds.rep)), vt = soma(venda, 'valor');
    const junta = (l, k, n) => { const o = new Map(); l.forEach(x => { const g = o.get(k(x)) || { k: k(x), n: n(x), meta: 0, val: 0, at: 0, q: 0, cid: x.cidade }; g.meta += x.meta; g.val += x.val; g.at += x.at || 0; g.q += x.q || 0; o.set(k(x), g); }); return [...o.values()]; };
    const cli = junta([].concat(...ms.map(x => x.cl.map(c => Object.assign({}, c, { at: c.ped ? 1 : 0, q: 1 })))), c => c.cnpj || cn(c.nome), c => c.nome), aten = cli.filter(c => c.at).length;
    const clientes = q => cli.filter(c => q === 'bateu' ? c.meta > 0 && c.val >= c.meta : q === 'falta' ? c.val < c.meta : c.val > 0).sort((a, b) => q === 'falta' ? (b.meta - b.val) - (a.meta - a.val) : b.val - a.val);
    return { vs, todos, mc, cols, reps, noFil, ms, meta, val, venda, vt, cli, aten, clientes,
      marcas: junta(ms.map(x => ({ k: cn(x.m.marca), n: x.m.marca, meta: x.meta, val: x.val })), x => x.k, x => x.n).sort((a, b) => b.meta - a.meta),
      colecoes: ms.map(x => ({ n: x.m.marca + ' · ' + x.m.colecao, val: x.val, meta: x.meta, at: x.cl.filter(c => c.ped).length, q: x.cl.length })).sort((a, b) => b.meta - a.meta),
      mreps: junta([].concat(...ms.map(x => x.reps.map(g => ({ k: g.k, n: g.n, meta: g.meta, val: g.val })))), x => x.k, x => x.n).sort((a, b) => b.val / (b.meta || 1) - a.val / (a.meta || 1)),
      maiores: maiores(noAno(venda)), mrep: todos ? rank(noAno(venda), p => p.repEmail || cn(p.rep), p => p.rep) : [], rmarcas: rank(noAno(venda), p => cn(p.marca), p => p.marca),
      cresce: cresce(vs, cols, [...mc.values()]), fatia: todos ? fatia(vs, cols, [...mc.values()].sort(ord), reps) : null };
  }
  const PERS = { 7: 'Semanal (últimos 7 dias)', 15: 'Quinzenal (últimos 15 dias)', 30: 'Mensal (últimos 30 dias)', ant: 'Mês passado fechado' };
  function dash() {
    const X = conta(), { vs, todos, mc, cols, reps, ms, meta, val, venda, vt, cli, aten } = X, ord = (a, b) => a.localeCompare(b, 'pt-BR'), soma = (l, k) => l.reduce((s, x) => s + x[k], 0);
    let h = `<div class="p-fil p-fdash">${sel('dmarca', ds.marca, 'Todas as marcas', [...mc.values()].sort(ord).map(m => [m, m]))}<select class="p-i" data-f="dcol" aria-label="Coleção"${ds.marca ? '' : ' disabled'}><option value="">${ds.marca ? 'Todas as coleções' : 'Coleção: escolha a marca'}</option>${(ds.marca ? cols(ds.marca) : []).map(c => `<option${c === ds.col ? ' selected' : ''}>${esc(c)}</option>`).join('')}</select>${todos ? sel('drep', ds.rep, 'Representantes', [...reps].sort((a, b) => ord(a[1], b[1]))) : ''}</div>`;
    if (!vs.length && !D.metas.length) return h + '<div class="p-vz">O dashboard aparece aqui quando os primeiros pedidos ou metas forem lançados.</div>';
    h += `<div class="p-top p-reu"><label class="p-m">Reunião <select class="p-i" data-f="dper" aria-label="Período da reunião">${Object.keys(PERS).map(k => `<option value="${k}"${ds.per === k ? ' selected' : ''}>${PERS[k]}</option>`).join('')}</select></label><button class="p-b pri" type="button" data-p="apres">Apresentar</button><button class="p-b" type="button" data-p="aprespdf">Baixar em PDF</button></div>`;
    h += `<div class="p-kpi"><div><b>${meta ? din0(meta) : 'Sem meta'}</b><small>meta</small></div><div><b>${din0(meta ? val : vt)}</b><small>${meta ? `realizado (${pc(val, meta)}% da meta)` : 'venda total'}</small></div><div><b>${meta ? din0(Math.abs(meta - val)) : '–'}</b><small>${val >= meta && meta ? 'acima da meta' : 'falta para a meta'}</small></div><div><b>${meta ? aten + ' de ' + cli.length : num(new Set(venda.map(p => p.cnpj || cn(p.cliente))).size)}</b><small>clientes atendidos</small></div></div>`;
    /* venda de coleção sem meta não entra no % para não inflar o resultado */
    const semM = venda.filter(p => !D.metas.some(m => cn(m.marca) === cn(p.marca) && cn(m.colecao) === cn(p.colecao))), vs0 = soma(semM, 'valor');
    if (meta && vs0) h += `<p class="p-m" style="margin:0 0 12px">Mais ${din0(vs0)} vendidos em coleções sem meta lançada, que não entram nesse percentual.</p>`;
    h += '<div class="p-dash">';
    const leg = '<div class="p-m p-leg"><span><i></i>realizado</span><span><i class="ok"></i>bateu a meta</span><span><i class="m"></i>meta</span></div>', cart = (t, x, w, o) => `<section class="p-card${w ? ' p-w' : ''}"${o ? ` style="order:${o}"` : ''}><h3>${t}</h3>${x}</section>`;
    let e = '', d = '';
    if (!ms.length) h += cart('Meta x realizado', '<p class="p-m">Nenhuma meta lançada nesse filtro.</p>', 1);
    else {
      if (!ds.marca) e += cart('Meta x realizado por marca', leg + X.marcas.map(g => bul(g.n, g.val, g.meta, '', `data-p="dset" data-t="marca" data-v="${esc(g.n)}"`)).join(''), 0, 1);
      d += cart('Meta x realizado por coleção', leg + X.colecoes.map(x => bul(x.n, x.val, x.meta, x.at + ' de ' + x.q + ' clientes')).join(''), 0, 2);
      if (todos) e += cart('Meta por representante', '<p class="p-m">Venda dos clientes pelos quais cada um é responsável.</p>' + X.mreps.map(g => bul(g.n, g.val, g.meta, '', `data-p="dset" data-t="rep" data-v="${ds.rep === g.k ? '' : esc(g.k)}"`)).join(''), 0, 3);
      const lc = X.clientes(ds.cl);
      d += cart('Cliente: meta x realizado', tog('cl', [['falta', 'Falta mais'], ['vendeu', 'Comprou mais'], ['bateu', 'Bateu a meta']]) + (lc.slice(0, ds.tc ? 999 : 8).map(c => bul(c.n, c.val, c.meta, '')).join('') || '<p class="p-m">Nenhum cliente aqui.</p>') + maisB('tc', lc.length), 0, 4);
    }
    const g = X.cresce, lg = g.lista(ds.cr);
    e += cart('Clientes que mais cresceram', (ds.col && g.op.length ? `<label class="p-m">Comparar com <select class="p-i" data-f="dbase" aria-label="Comparar com a coleção"><option value="">Escolha a coleção</option>${g.op.map(c => `<option${c === g.b ? ' selected' : ''}>${esc(c)}</option>`).join('')}</select></label>` : '')
      + (g.pares.length ? `<p class="p-m">${esc(g.txt)}</p>` + tog('cr', [['mais', 'Cresceram'], ['menos', 'Caíram'], ['novo', 'Novos']]) + (lg.slice(0, ds.tr ? 999 : 8).map(x => `<div class="p-bar"><span class="p-l"><strong>${esc(x.n)}</strong><b class="${x.a >= x.b ? 'p-up' : 'p-dn'}">${difT(x)}</b></span><span class="p-l p-m"><span>${difD(x)}</span><span>${difP(x)}</span></span></div>`).join('') || '<p class="p-m">Nenhum cliente aqui.</p>') + maisB('tr', lg.length)
      : '<p class="p-m">Para comparar, é preciso ter as vendas da coleção passada (ex.: FW26 para comparar com FW27). Suba o histórico em Pedidos, Subir planilha.</p>'), 0, 5);
    const mx = X.maiores, tm = mx.reduce((s, x) => s + x.val, 0), rm = X.rmarcas, tg = D.grupos && Object.keys(D.grupos).length, de = todos ? 'da Collab' : 'das suas vendas', anos = unicos(p => p.data.slice(0, 4)).reverse();
    if (venda.length) h += `<section class="p-card p-w"><div class="p-l p-rk"><h3>Maiores clientes e marcas</h3>${sel('dano', ds.an, 'Todo o período', anos.map(a => [a, 'Pedidos de ' + a]))}</div><p class="p-m">Valor vendido ${todos ? 'pela Collab' : 'por você'}, somando todas as marcas e coleções do filtro.</p><div class="p-rks"><div><h4>Clientes</h4>${tg ? tog('gr', [['grupo', 'Por grupo'], ['loja', 'Por loja']]) : ''}${mx.slice(0, ds.tm ? 999 : 10).map((x, i) => rkH(x, i, mx[0].val, tm, de, x.m.map(y => esc(y.n) + ' ' + din0(y.val)).join(' · '))).join('') || '<p class="p-m">Nenhuma venda nesse ano.</p>'}${mx.length > 10 ? `<button class="p-b lig" type="button" data-p="dset" data-t="tm" data-v="${ds.tm ? '' : '1'}">${ds.tm ? 'Mostrar menos' : 'Mostrar todos (' + mx.length + ')'}</button>` : ''}</div>
      <div><h4>Marcas</h4>${rm.map((x, i) => rkH(x, i, rm[0].val, tm, de, num(x.cl.size) + (x.cl.size === 1 ? ' cliente' : ' clientes') + ' · ' + num(x.pec) + ' peças<br>Maior cliente: <b>' + esc(topo1(x).n) + '</b> ' + din0(topo1(x).val))).join('')}${X.mrep.length ? '<h4 class="p-mt">Maior cliente de cada representante</h4>' + X.mrep.map(x => { const c = topo1(x); return `<div class="p-bar"><span class="p-l"><strong>${esc(x.n)}</strong><b>${din0(c.val)}</b></span><span class="p-m">${esc(c.n)} · ${pc1(c.val, x.val)} das vendas desse representante</span></div>`; }).join('') : ''}</div></div></section>`;
    h += `<div class="p-co">${e}</div>${d ? `<div class="p-co">${d}</div>` : ''}`;
    if (todos) { const f = X.fatia, cel = c => `<td style="background:rgba(173,0,5,${(c.q * 0.85).toFixed(2)});color:${c.q > 0.55 ? '#fff' : '#141414'}">${c.v ? `<b>${Math.round(c.q * 100)}%</b><small>${din0(c.v)}</small>` : '–'}</td>`;
      h += cart('Representante x Collab', `<p class="p-m">Quanto cada um vendeu dentro do total da Collab${ds.marca ? ', na marca e em cada coleção' : ', no geral e em cada marca. Escolha uma marca no filtro para abrir por coleção'}.</p><div class="p-sc"><table class="p-mx"><thead><tr><th class="t">Representante</th>${f.cs.map(c => `<th>${esc(c.n)}</th>`).join('')}</tr></thead><tbody>${f.rs.map(x => `<tr><td class="t">${esc(x.n)}</td>${x.c.map(cel).join('')}</tr>`).join('')}<tr><td class="t">Total Collab</td>${f.cs.map(c => `<td><b>${din0(c.t)}</b></td>`).join('')}</tr></tbody></table></div>`, 1, 6); }
    return h + '</div>';
  }
  /* cliente nesta coleção x a mesma coleção do ano anterior */
  const difT = x => (x.a >= x.b ? '▲ +' : '▼ −') + din0(Math.abs(x.a - x.b)), difD = x => x.b ? 'de ' + din0(x.b) + ' para ' + din0(x.a) : 'primeira compra: ' + din0(x.a);
  const difP = x => !x.b ? 'novo' : !x.a ? 'ainda não comprou' : (x.a >= x.b ? '+' : '−') + Math.abs(Math.round((x.a / x.b - 1) * 100)) + '%';
  /* ranking por valor vendido: cliente (ou grupo de lojas) com as marcas que compra, e marcas */
  const noAno = l => l.filter(p => !ds.an || p.data.slice(0, 4) === ds.an);
  function rank(l, k, n) {
    const o = new Map(); l.forEach(p => { const c = k(p), g = o.get(c) || { n: n(p), val: 0, pec: 0, cl: new Set(), lj: [] }; g.val += p.valor; g.pec += p.pecas; g.cl.add(p.cnpj || cn(p.cliente)); g.lj.push(p); o.set(c, g); });
    return [...o.values()].sort((a, b) => b.val - a.val);
  }
  function maiores(l) {
    const g = p => ds.gr === 'grupo' && D.grupos && D.grupos[p.cnpj] || '';
    return rank(l, p => g(p) ? 'g' + cn(g(p)) : p.cnpj || cn(p.cliente), p => g(p) || p.cliente).map(x => Object.assign(x, { n: x.cl.size > 1 ? x.n + ' (' + x.cl.size + ' lojas)' : x.lj[0].cliente, m: rank(x.lj, p => cn(p.marca), p => p.marca) }));
  }
  const topo1 = x => maiores(x.lj)[0];
  const rkH = (x, i, mx, t, de, tx) => `<div class="p-bar p-rko"><b class="p-pos">${i + 1}º</b><div><span class="p-l"><strong>${esc(x.n)}</strong><b>${din0(x.val)}</b></span><span class="p-t"><i style="width:${(x.val / mx * 100).toFixed(1)}%"></i></span><span class="p-m">${pc1(x.val, t)} ${de} · ${tx}</span></div></div>`;
  const pc1 = (a, b) => (b ? a / b * 100 : 0).toLocaleString('pt-BR', { maximumFractionDigits: 1 }) + '%';
  function cresce(vs, cols, marcas) {
    const pares = []; let op = [], bs = '';
    if (ds.col) { op = cols(ds.marca).filter(c => c !== ds.col); bs = op.includes(ds.base) ? ds.base : anterior(ds.marca, ds.col, op); if (bs) pares.push([ds.marca, ds.col, bs]); }
    else marcas.filter(m => !ds.marca || cn(m) === cn(ds.marca)).forEach(m => { const l = cols(m), q = l.map(c => [m, c, anterior(m, c, l)]).filter(x => x[2]); q.forEach(x => { if (!q.some(y => y[2] === x[1])) pares.push(x); }); });
    const g = new Map(), pega = p => { const k = p.cnpj || cn(p.cliente), o = g.get(k) || { n: p.cliente, a: 0, b: 0 }; g.set(k, o); return o; };
    pares.forEach(([m, c, b]) => vs.forEach(p => { if (cn(p.marca) !== cn(m) || (ds.rep && p.repEmail !== ds.rep)) return; if (cn(p.colecao) === cn(c)) pega(p).a += p.valor; else if (cn(p.colecao) === cn(b)) pega(p).b += p.valor; }));
    return { pares, op, b: bs, txt: pares.slice(0, 4).map(x => x[0] + ': ' + x[1] + ' contra ' + x[2]).join(' · ') + (pares.length > 4 ? ' e mais ' + (pares.length - 4) : ''),
      lista: q => [...g.values()].filter(x => q === 'novo' ? !x.b : q === 'mais' ? x.b && x.a > x.b : x.a < x.b).sort((x, y) => q === 'menos' ? (x.a - x.b) - (y.a - y.b) : (y.a - y.b) - (x.a - x.b)) };
  }
  /* quanto cada representante vendeu dentro do total da Collab */
  function fatia(vs, cols, marcas, reps) {
    const cs = [['Geral', () => true]].concat(ds.marca ? [[ds.marca, p => cn(p.marca) === cn(ds.marca)]].concat(cols(ds.marca).filter(c => !ds.col || c === ds.col).map(c => [c, p => cn(p.marca) === cn(ds.marca) && cn(p.colecao) === cn(c)])) : marcas.map(m => [m, p => cn(p.marca) === cn(m)])).map(([n, f]) => { const l = vs.filter(f), o = new Map(); l.forEach(p => o.set(p.repEmail, (o.get(p.repEmail) || 0) + p.valor)); return { n, o, t: l.reduce((s, p) => s + p.valor, 0) }; }).filter((c, i) => !i || c.t);
    return { cs, rs: [...reps].filter(x => !ds.rep || x[0] === ds.rep).sort((a, b) => (cs[0].o.get(b[0]) || 0) - (cs[0].o.get(a[0]) || 0)).map(x => ({ n: x[1], c: cs.map(c => { const v = c.o.get(x[0]) || 0; return { v, q: c.t ? v / c.t : 0 }; }) })) };
  }

  /* ---------- apresentação: os mesmos slides vão para a tela cheia e para o PDF ---------- */
  function slides() {
    const X = conta(), S = [], soma = l => l.reduce((s, p) => s + p.valor, 0), dia = (d, n) => new Date(Date.parse(d + 'T12:00:00Z') + n * 864e5).toISOString().slice(0, 10), h = D.hoje;
    let i1, f1, i0, f0; if (ds.per === 'ant') { f1 = dia(h.slice(0, 8) + '01', -1); i1 = f1.slice(0, 8) + '01'; f0 = dia(i1, -1); i0 = f0.slice(0, 8) + '01'; } else { const n = Number(ds.per); f1 = h; i1 = dia(h, 1 - n); f0 = dia(i1, -1); i0 = dia(i1, -n); }
    const per = dataF(i1) + ' a ' + dataF(f1), no = (a, b) => X.venda.filter(p => p.data >= a && p.data <= b), P = no(i1, f1), A = no(i0, f0), vp = soma(P), va = soma(A);
    const barM = g => ({ n: g.n, v: g.meta > 0 ? pc(g.val, g.meta) + '%' : 'sem meta', p: g.val / Math.max(g.val, g.meta, 1), m: g.meta > 0 ? g.meta / Math.max(g.val, g.meta) : 0, ok: g.meta > 0 && g.val >= g.meta, x: din0(g.val) + (g.meta > 0 ? ' de ' + din0(g.meta) : '') });
    const barV = l => { const mx = Math.max(1, ...l.map(g => g.val)), t = l.reduce((s, g) => s + g.val, 0) || 1; return l.map(g => ({ n: g.n, v: din0(g.val), p: g.val / mx, x: num(g.ped) + (g.ped === 1 ? ' pedido' : ' pedidos') + ' · ' + Math.round(g.val / t * 100) + '% do período' })); };
    const poe = (t, s, b) => { for (let i = 0; i < b.length; i += 10) S.push({ t: t + (i ? ' (continuação)' : ''), s, b: b.slice(i, i + 10) }); };
    const filtro = [ds.marca || 'Todas as marcas', ds.col, ds.rep ? nomeRep(ds.rep) : ''].filter(Boolean).join(' · ');
    S.push({ capa: 1, t: 'Resultado de vendas', s: filtro, x: 'Reunião ' + { 7: 'semanal', 15: 'quinzenal', 30: 'mensal', ant: 'mensal' }[ds.per] + ' · ' + per });
    if (X.meta) S.push({ t: X.val >= X.meta ? 'Meta batida: ' + pc(X.val, X.meta) + '%' : 'Já fizemos ' + pc(X.val, X.meta) + '% da meta', s: filtro, k: [[din0(X.meta), 'meta'], [din0(X.val), 'realizado'], [din0(Math.abs(X.meta - X.val)), X.val >= X.meta ? 'acima da meta' : 'falta para a meta'], [X.aten + ' de ' + X.cli.length, 'clientes atendidos']], b: [Object.assign(barM({ n: 'Meta x realizado', val: X.val, meta: X.meta }))] });
    const cmp = va ? (vp >= va ? '+' : '−') + Math.abs(Math.round((vp / va - 1) * 100)) + '%' : '–';
    S.push({ t: P.length ? 'No período, vendemos ' + din0(vp) : 'Nenhuma venda lançada no período', s: per + ' · comparado com ' + dataF(i0) + ' a ' + dataF(f0) + (va ? ' (' + din0(va) + ')' : ' (sem vendas)'), k: [[din0(vp), 'vendido no período'], [cmp, 'contra o período anterior'], [num(P.length), 'pedidos'], [num(P.reduce((s, p) => s + p.pecas, 0)), 'peças']], b: barV(agrupa(P, X.todos && !ds.rep ? 'repEmail' : 'marca', X.todos && !ds.rep ? 'rep' : 'marca')).slice(0, 6) });
    if (X.marcas.length > 1) poe('Meta x realizado por marca', filtro, X.marcas.map(barM));
    if (X.colecoes.length) poe('Meta x realizado por coleção', filtro, X.colecoes.map(barM));
    if (X.todos && X.mreps.length) poe('Meta por representante', 'Venda dos clientes pelos quais cada um é responsável', X.mreps.map(barM));
    if (X.fatia && X.fatia.rs.length) { const f = X.fatia, q = f.cs.map((c, i) => i).filter(i => i), pg = []; for (let i = 0; i < Math.max(1, q.length); i += 6) pg.push([0].concat(q.slice(i, i + 6)));
      pg.forEach((ix, n) => { for (let j = 0; j < f.rs.length; j += 9) S.push({ t: 'Representante x Collab' + (n || j ? ' (continuação)' : ''), s: 'Quanto cada um vendeu dentro do total da Collab', tab: { h: ix.map(i => f.cs[i].n), l: f.rs.slice(j, j + 9).map(r => [r.n, ix.map(i => r.c[i])]), t: ix.map(i => din0(f.cs[i].t)) } }); }); }
    const fa = X.clientes('falta').slice(0, 10), up = X.cresce.lista('mais').slice(0, 10), dn = X.cresce.lista('menos').slice(0, 10);
    const barD = l => { const mx = Math.max(1, ...l.map(x => Math.abs(x.a - x.b))); return l.map(x => ({ n: x.n, v: difT(x).slice(2), p: Math.abs(x.a - x.b) / mx, ok: x.a >= x.b, cz: x.a < x.b, x: difD(x) + ' · ' + difP(x) })); };
    const mxs = X.maiores, tt = mxs.reduce((s, x) => s + x.val, 0), sp = filtro + (ds.an ? ' · pedidos de ' + ds.an : '') + ' · valor vendido', dn_ = X.todos ? ' da Collab' : ' das suas vendas';
    const barR = (l, tx) => l.slice(0, 10).map((x, i) => ({ n: (i + 1) + 'º ' + x.n, v: din0(x.val), p: x.val / l[0].val, x: pc1(x.val, tt) + dn_ + ' · ' + tx(x) }));
    if (mxs.length) S.push({ t: ds.rep || !X.todos ? 'Maiores clientes' : 'Maiores clientes da Collab', s: sp, b: barR(mxs, x => x.m.map(y => y.n + ' ' + din0(y.val)).join(' · ')) });
    if (X.rmarcas.length > 1) S.push({ t: 'Marcas que mais vendem', s: sp, b: barR(X.rmarcas, x => num(x.cl.size) + (x.cl.size === 1 ? ' cliente' : ' clientes') + ' · maior: ' + topo1(x).n) });
    if (fa.length) S.push({ t: 'Onde está o que falta para a meta', s: 'Clientes com a maior diferença entre meta e realizado', b: fa.map(barM) });
    if (up.length) S.push({ t: 'Clientes que mais cresceram', s: X.cresce.txt, b: barD(up) });
    if (dn.length) S.push({ t: 'Clientes que caíram ou ainda não compraram', s: X.cresce.txt, b: barD(dn) });
    return S;
  }
  function slideHtml(s) {
    if (s.capa) return `<div class="p-capa"><small>Collab Paradise</small><h2>${esc(s.t)}</h2><p>${esc(s.s)}</p><p>${esc(s.x)}</p></div>`;
    return `<h2>${esc(s.t)}</h2><p class="p-m">${esc(s.s)}</p>${s.k ? `<div class="p-kpi">${s.k.map(k => `<div><b>${esc(k[0])}</b><small>${esc(k[1])}</small></div>`).join('')}</div>` : ''}${s.b ? `<div class="p-sb${s.b.length > 5 ? ' dois' : ''}" style="--n:${Math.ceil(s.b.length / 2)}">${s.b.map(b => `<div><span class="p-l"><strong>${esc(b.n)}</strong><b>${esc(b.v)}</b></span><span class="p-bul"><i class="${b.ok ? 'ok' : b.cz ? 'cz' : ''}" style="width:${(b.p * 100).toFixed(1)}%"></i>${b.m ? `<u style="left:${(b.m * 100).toFixed(1)}%"></u>` : ''}</span><span class="p-m">${esc(b.x)}</span></div>`).join('')}</div>` : ''}
      ${s.tab ? `<div class="p-sc"><table class="p-mx"><thead><tr><th class="t">Representante</th>${s.tab.h.map(c => `<th>${esc(c)}</th>`).join('')}</tr></thead><tbody>${s.tab.l.map(([n, c]) => `<tr><td class="t">${esc(n)}</td>${c.map(x => `<td style="background:rgba(173,0,5,${(x.q * 0.85).toFixed(2)});color:${x.q > 0.55 ? '#fff' : '#141414'}">${x.v ? `<b>${Math.round(x.q * 100)}%</b><small>${din0(x.v)}</small>` : '–'}</td>`).join('')}</tr>`).join('')}<tr><td class="t">Total Collab</td>${s.tab.t.map(x => `<td><b>${esc(x)}</b></td>`).join('')}</tr></tbody></table></div>` : ''}`;
  }
  const nomeApr = () => 'apresentacao-' + nor([ds.marca || 'todas-as-marcas', ds.col, ds.rep ? nomeRep(ds.rep) : ''].filter(Boolean).join('-')).replace(/[^a-z0-9]+/g, '-').replace(/-$/, '') + '-' + D.hoje + '.pdf';
  /* fica fora da caixa da tela, para ocupar o monitor inteiro */
  function fora(cls) { const w = document.createElement('div'); w.className = 'ped p-fora ' + cls; document.body.appendChild(w); return w; }
  function apresenta() {
    const S = slides(), w = fora('p-apr'); let i = 0; w.setAttribute('role', 'dialog'); w.setAttribute('aria-label', 'Apresentação'); w.tabIndex = -1;
    const vai = n => { i = Math.max(0, Math.min(S.length - 1, n)); w.innerHTML = `<div class="p-sld${S[i].capa ? ' capa' : ''}">${slideHtml(S[i])}</div><div class="p-pe"><button class="p-b" data-x="fim" type="button">Sair</button><button class="p-b" data-x="pdf" type="button">PDF</button><span class="p-m">${i + 1} de ${S.length}</span><button class="p-b" data-x="ant" type="button" aria-label="Slide anterior"${i ? '' : ' disabled'}>‹</button><button class="p-b pri" data-x="prox" type="button" aria-label="Próximo slide"${i < S.length - 1 ? '' : ' disabled'}>›</button></div>`; w.focus(); };
    const tecla = e => { if (!w.isConnected) return document.removeEventListener('keydown', tecla); if (['ArrowRight', 'PageDown', ' '].includes(e.key)) { e.preventDefault(); vai(i + 1); } else if (['ArrowLeft', 'PageUp'].includes(e.key)) { e.preventDefault(); vai(i - 1); } else if (e.key === 'Escape') fim(); };
    const fim = () => { document.removeEventListener('keydown', tecla); w.remove(); if (document.fullscreenElement) document.exitFullscreen().catch(() => { }); };
    w.addEventListener('click', e => { const b = e.target.closest('[data-x]'); if (!b) return; const x = b.dataset.x; if (x === 'fim') fim(); else if (x === 'pdf') entrega({ slides: S }, 'pdf', nomeApr()); else vai(i + (x === 'prox' ? 1 : -1)); });
    document.addEventListener('keydown', tecla); vai(0);
    try { const p = w.requestFullscreen && w.requestFullscreen(); if (p) p.catch(() => { }); } catch (e) { }
  }

  /* ---------- relatórios: os mesmos quadros vão para a tela, o Excel e o PDF ---------- */
  const PER = { '': 'Todo o período', mes: 'Este mês', ant: 'Mês passado' };
  function rel() {
    const g = fil; fil = Object.assign({}, fil, { per: rl.per }); const dentro = D.pedidos.filter(p => !p.cancelado && noPeriodo(p.data)); fil = g;
    const ps = dentro.filter(p => (!rl.marca || p.marca === rl.marca) && (!rl.col || cn(p.colecao) === cn(rl.col)));
    const tot = ps.reduce((s, p) => s + p.valor, 0), pec = ps.reduce((s, p) => s + p.pecas, 0), pct = (a, b) => b > 0 ? a / b : 0;
    /* a meta vale para a coleção inteira, então só entra quando o relatório pega todo o período */
    const ms = rl.per ? [] : D.metas.filter(m => (!rl.marca || cn(m.marca) === cn(rl.marca)) && (!rl.col || cn(m.colecao) === cn(rl.col)));
    const um = rl.marca && rl.col && ms.length === 1 ? ms[0] : null, cm = um ? calcula(um) : null, T_ = [];
    const cx = new Map(), chC = (a, b) => cn(a) + '|' + cn(b);
    ps.forEach(p => { const k = chC(p.marca, p.colecao), x = cx.get(k) || { m: p.marca, c: p.colecao, n: 0, pec: 0, val: 0, meta: 0 }; x.n++; x.pec += p.pecas; x.val += p.valor; cx.set(k, x); });
    ms.forEach(m => { const k = chC(m.marca, m.colecao), x = cx.get(k) || { m: m.marca, c: m.colecao, n: 0, pec: 0, val: 0 }; x.meta = m.meta; cx.set(k, x); });
    const col = [...cx.values()].sort((a, b) => a.m.localeCompare(b.m, 'pt-BR') || a.c.localeCompare(b.c, 'pt-BR'));
    T_.push({ nome: 'Coleções e metas', cols: [['Marca', 't', 16], ['Coleção', 't', 18], ['Pedidos', 'n', 9], ['Peças', 'n', 9], ['Vendido', 'd', 15], ['Meta', 'd', 15], ['Falta para a meta', 'd', 16], ['% da meta', 'p', 10]], lin: col.map(x => [x.m, x.c, x.n, x.pec, x.val, x.meta || '', x.meta ? Math.max(0, x.meta - x.val) : '', x.meta ? pct(x.val, x.meta) : '']) });
    T_.push({ nome: 'Vendas por representante', cols: [['Representante', 't', 26], ['Pedidos', 'n', 9], ['Peças', 'n', 9], ['Vendido', 'd', 15], ['Valor por peça', 'd', 14], ['% do total', 'p', 10]], lin: agrupa(ps, 'repEmail', 'rep').map(x => [x.n, x.ped, x.pec, x.val, x.val / x.pec, pct(x.val, tot)]) });
    const mv = agrupa(ps, 'marca', 'marca'), rv = {}; agrupa(dentro, 'repEmail', 'rep').forEach(x => { rv[x.k] = x.val; });
    T_.push({ nome: 'Representatividade na marca', nota: 'Quanto cada representante pesa na venda da marca, e quanto a marca pesa em tudo o que ele vendeu.', cols: [['Marca', 't', 16], ['Representante', 't', 26], ['Pedidos', 'n', 9], ['Peças', 'n', 9], ['Vendido', 'd', 15], ['% da venda da marca', 'p', 18], ['% da venda do representante', 'p', 23]], lin: [].concat(...mv.map(m => agrupa(ps.filter(p => p.marca === m.k), 'repEmail', 'rep').map(x => [m.k, x.n, x.ped, x.pec, x.val, pct(x.val, m.val), pct(x.val, rv[x.k])]))) });
    if (cm) T_.push({ nome: 'Meta por representante', nota: 'Vendas dos clientes sob responsabilidade de cada representante na meta.', cols: [['Responsável', 't', 26], ['Meta', 'd', 15], ['Vendido', 'd', 15], ['Falta', 'd', 15], ['% da meta', 'p', 10], ['Clientes', 'n', 9], ['Atendidos', 'n', 10], ['Falta atender', 'n', 12]], lin: cm.reps.map(x => [x.n, x.meta, x.val, Math.max(0, x.meta - x.val), pct(x.val, x.meta), x.cli, x.at, x.cli - x.at]) });
    const cc = new Map();
    if (cm) cm.cli.forEach(c => cc.set(c.cnpj || cn(c.nome), { n: c.nome, d: c.cnpj, cid: c.cidade, r: [nomeRep(c.rep)], ped: 0, pec: 0, val: 0, meta: c.meta, na: true }));
    ps.forEach(p => {
      let k = p.cnpj || cn(p.cliente); if (!cc.has(k) && !p.cnpj) { const y = [...cc.entries()].find(e => cn(e[1].n) === k); if (y) k = y[0]; }
      const x = cc.get(k) || { n: p.cliente, d: p.cnpj, cid: (D.clientes.find(c => c.cnpj === p.cnpj) || {}).cidade || '', r: [], ped: 0, pec: 0, val: 0, meta: 0 };
      if (!x.na && !x.r.includes(p.rep)) x.r.push(p.rep); x.ped++; x.pec += p.pecas; x.val += p.valor; cc.set(k, x);
    });
    const cl = [...cc.values()].sort((a, b) => b.val - a.val || a.n.localeCompare(b.n, 'pt-BR'));
    T_.push({ nome: 'Clientes', cols: [['Cliente', 't', 28], ['CNPJ', 't', 19], ['Cidade', 't', 16], [cm ? 'Responsável' : 'Representante', 't', 20], ['Pedidos', 'n', 8], ['Peças', 'n', 8], ['Vendido', 'd', 14]].concat(cm ? [['Meta', 'd', 14], ['% da meta', 'p', 10], ['Situação', 't', 13]] : []),
      lin: cl.map(x => [x.n, cnpjF(x.d), x.cid, x.r.join(', '), x.ped, x.pec, x.val].concat(cm ? [x.meta || '', x.meta ? pct(x.val, x.meta) : '', !x.na ? 'Fora da meta' : !x.ped ? SIT.falta : x.meta && x.val >= x.meta ? SIT.bateu : SIT.atend] : [])) });
    T_.push({ nome: 'Previsão de entrega', cols: [['Mês', 't', 12], ['Peças', 'n', 10], ['Valor', 'd', 15], ['% do total', 'p', 10]], lin: porMes(ps).map(x => [x.n, Math.round(x.pec), x.val, pct(x.val, tot)]) });
    T_.push({ nome: 'Pedidos', cols: [['Data', 'x', 10], ['Nº', 't', 10], ['Cliente', 't', 26], ['Representante', 't', 20], ['Marca', 't', 14], ['Coleção', 't', 14], ['Peças', 'n', 8], ['Valor por peça', 'd', 13], ['Valor total', 'd', 14], ['Entrega', 't', 20]], lin: ps.map(p => [p.data, p.numero, p.cliente, p.rep, p.marca, p.colecao, p.pecas, p.valor / p.pecas, p.valor, p.entregas.map(e => mesF(e.mes) + (p.entregas.length > 1 ? ' ' + num(e.pct) + '%' : '')).join(', ')]) });
    const k = [['Vendido', tot, 'd'], ['Pedidos', ps.length, 'n'], ['Peças', pec, 'n'], ['Valor médio por peça', pec ? tot / pec : 0, 'd']];
    if (cm) k.push(['Meta da coleção', um.meta, 'd'], ['Falta para a meta', Math.max(0, um.meta - cm.val), 'd'], ['% da meta', pct(cm.val, um.meta), 'p'], ['Clientes atendidos', cm.at + ' de ' + cm.cli.length, 't']);
    return { tit: 'Relatório de vendas · ' + (rl.marca || 'Todas as marcas') + ' · ' + (rl.col || 'Todas as coleções'), sub: (PER[rl.per] || 'Ano de ' + rl.per) + ' · gerado em ' + dataF(D.hoje), k, t: T_, vazio: !ps.length && !ms.length };
  }
  const fmtC = (v, t) => v === '' || v == null ? '' : t === 'x' ? dataF(v) : t === 'd' ? din(v) : t === 'n' ? num(v) : t === 'p' ? (v * 100).toLocaleString('pt-BR', { maximumFractionDigits: 1 }) + '%' : String(v);
  function relTela() {
    const R = rel(), marcas = [...new Set(D.pedidos.map(p => p.marca).concat(D.metas.map(m => m.marca)))].sort((a, b) => a.localeCompare(b, 'pt-BR'));
    const cols = [...new Set(D.pedidos.filter(p => p.marca === rl.marca).map(p => p.colecao).concat(D.metas.filter(m => m.marca === rl.marca).map(m => m.colecao)))].sort((a, b) => a.localeCompare(b, 'pt-BR'));
    const anos = unicos(p => p.data.slice(0, 4)).reverse();
    return `<div class="p-fil p-frel">${sel('rmarca', rl.marca, 'Todas as marcas', marcas.map(m => [m, m]))}${sel('rcol', rl.col, rl.marca ? 'Todas as coleções' : 'Coleção: escolha a marca', cols.map(m => [m, m]))}${sel('rper', rl.per, 'Todo o período', [['mes', 'Este mês'], ['ant', 'Mês passado']].concat(anos.map(a => [a, 'Ano de ' + a])))}</div>
      ${R.vazio ? '<div class="p-vz">Nenhuma venda com esses filtros.</div>' : `<div class="p-top"><button class="p-b pri" type="button" data-p="xlsx">Baixar em Excel</button><button class="p-b pri" type="button" data-p="pdf">Baixar em PDF</button>${D.pode.metas && rl.marca && rl.col ? '<button class="p-b" type="button" data-p="mbase">Criar meta da próxima coleção</button>' : ''}</div>
      <div class="p-kpi">${R.k.map(([n, v, t]) => `<div><b>${t === 'd' && Math.abs(v) >= 1000 ? din0(v) : fmtC(v, t)}</b><small>${esc(n)}</small></div>`).join('')}</div>
      ${R.t.filter(t => t.nome !== 'Pedidos').map(t => `<div class="p-card p-rt"><h3>${esc(t.nome)}</h3>${t.nota ? `<p class="p-m" style="margin:0 0 6px">${esc(t.nota)}</p>` : ''}<div class="p-sc"><table><thead><tr>${t.cols.map(c => `<th class="${c[1]}">${esc(c[0])}</th>`).join('')}</tr></thead><tbody>${t.lin.slice(0, 30).map(l => `<tr>${l.map((v, i) => `<td class="${t.cols[i][1]}">${esc(fmtC(v, t.cols[i][1]))}</td>`).join('')}</tr>`).join('')}</tbody></table></div>${t.lin.length > 30 ? `<p class="p-m">Mostrando 30 de ${num(t.lin.length)}. O arquivo traz todos.</p>` : ''}</div>`).join('')}<p class="p-m">O arquivo também traz a lista completa de pedidos.</p>`}`;
  }
  async function baixa(tipo) {
    const R = rel();
    return entrega(R, tipo, 'relatorio-' + nor([rl.marca || 'todas-as-marcas', rl.col, rl.per].filter(Boolean).join('-')).replace(/[^a-z0-9]+/g, '-').replace(/-$/, '') + '-' + D.hoje + '.' + tipo);
  }
  async function entrega(R, tipo, nome) {
    const pdf = tipo === 'pdf', mime = pdf ? 'application/pdf' : 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
    try {
      const b = new Blob([pdf ? fazPdf(R) : fazXlsx(R)], { type: mime });
      if (O.salvar) { await O.salvar(nome, b); return; }
      /* iPhone com o app instalado não baixa por link: abre o compartilhar (salvar em Arquivos, WhatsApp, e-mail) */
      const f = window.File ? new File([b], nome, { type: mime }) : null;
      if (navigator.standalone && f && navigator.canShare && navigator.canShare({ files: [f] })) { await navigator.share({ files: [f] }); return; }
      const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = nome; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 60000);
    } catch (e) { if (!e || e.name !== 'AbortError') O.toast('Não foi possível gerar o arquivo. Tente de novo.'); }
  }
  /* Excel (.xlsx) sem biblioteca: planilhas em XML dentro de um zip sem compressão */
  function fazXlsx(R) {
    const X = s => esc(String(s).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '')), L = i => { let s = ''; for (i++; i; i = Math.floor((i - 1) / 26)) s = String.fromCharCode(65 + (i - 1) % 26) + s; return s; };
    const cel = (v, t, l, c, st) => { const ref = L(c) + l; if (v === '' || v == null) return ''; if (t === 'x') return `<c r="${ref}" s="6"><v>${Math.round(Date.UTC(+v.slice(0, 4), v.slice(5, 7) - 1, +v.slice(8, 10)) / 864e5) + 25569}</v></c>`; return typeof v === 'number' ? `<c r="${ref}" s="${st != null ? st : { n: 2, d: 3, p: 4, t: 0 }[t]}"><v>${v}</v></c>` : `<c r="${ref}" s="${st || 0}" t="inlineStr"><is><t xml:space="preserve">${X(v)}</t></is></c>`; };
    const NS = 'xmlns="http:/' + '/schemas.openxmlformats.org/spreadsheetml/2006/main"', H = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>', B0 = 'http:/' + '/schemas.openxmlformats.org/';
    const folhas = (R.k ? [{ n: 'Resumo', x: `${H}<worksheet ${NS}><cols><col min="1" max="1" width="30" customWidth="1"/><col min="2" max="2" width="22" customWidth="1"/></cols><sheetData><row r="1">${cel(R.tit, 't', 1, 0, 5)}</row><row r="2">${cel(R.sub, 't', 2, 0)}</row>${R.k.map(([n, v, t], i) => `<row r="${i + 4}">${cel(n, 't', i + 4, 0)}${cel(v, t, i + 4, 1)}</row>`).join('')}</sheetData></worksheet>` }] : [])
      .concat(R.t.map(t => { const fim = L(t.cols.length - 1) + (t.lin.length + 1); return { n: t.nome, ref: `$A$1:$${L(t.cols.length - 1)}$${t.lin.length + 1}`, x: `${H}<worksheet ${NS}><sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews><cols>${t.cols.map((c, i) => `<col min="${i + 1}" max="${i + 1}" width="${c[2] + 3}" customWidth="1"/>`).join('')}</cols><sheetData><row r="1">${t.cols.map((c, i) => cel(c[0], 't', 1, i, 1)).join('')}</row>${t.lin.map((l, j) => `<row r="${j + 2}">${l.map((v, i) => cel(v, t.cols[i][1], j + 2, i)).join('')}</row>`).join('')}</sheetData><autoFilter ref="A1:${fim}"/></worksheet>` }; }));
    const arq = [['[Content_Types].xml', `${H}<Types xmlns="${B0}package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>${folhas.map((f, i) => `<Override PartName="/xl/worksheets/sheet${i + 1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`).join('')}</Types>`],
      ['_rels/.rels', `${H}<Relationships xmlns="${B0}package/2006/relationships"><Relationship Id="rId1" Type="${B0}officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>`],
      ['xl/workbook.xml', `${H}<workbook ${NS} xmlns:r="${B0}officeDocument/2006/relationships"><sheets>${folhas.map((f, i) => `<sheet name="${X(f.n)}" sheetId="${i + 1}" r:id="rId${i + 1}"/>`).join('')}</sheets><definedNames>${folhas.map((f, i) => f.ref ? `<definedName name="_xlnm._FilterDatabase" localSheetId="${i}" hidden="1">'${X(f.n)}'!${f.ref}</definedName>` : '').join('')}</definedNames></workbook>`],
      ['xl/_rels/workbook.xml.rels', `${H}<Relationships xmlns="${B0}package/2006/relationships">${folhas.map((f, i) => `<Relationship Id="rId${i + 1}" Type="${B0}officeDocument/2006/relationships/worksheet" Target="worksheets/sheet${i + 1}.xml"/>`).join('')}<Relationship Id="rId99" Type="${B0}officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>`],
      ['xl/styles.xml', `${H}<styleSheet ${NS}><numFmts count="2"><numFmt numFmtId="164" formatCode="&quot;R$&quot;\\ #,##0.00"/><numFmt numFmtId="165" formatCode="0.0%"/></numFmts><fonts count="3"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><color rgb="FFFFFFFF"/><name val="Calibri"/></font><font><b/><sz val="14"/><color rgb="FFAD0005"/><name val="Calibri"/></font></fonts><fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FF141414"/></patternFill></fill></fills><borders count="1"><border/></borders><cellStyleXfs count="1"><xf/></cellStyleXfs><cellXfs count="7"><xf/><xf fontId="1" fillId="2" applyFont="1" applyFill="1"/><xf numFmtId="3" applyNumberFormat="1"/><xf numFmtId="164" applyNumberFormat="1"/><xf numFmtId="165" applyNumberFormat="1"/><xf fontId="2" applyFont="1"/><xf numFmtId="14" applyNumberFormat="1"/></cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>`]].concat(folhas.map((f, i) => [`xl/worksheets/sheet${i + 1}.xml`, f.x]));
    const tb = []; for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; tb[n] = c >>> 0; }
    const u = n => [n & 255, n >>> 8 & 255], w = n => u(n & 65535).concat(u(n >>> 16)), enc = new TextEncoder(), pt = [], dir = []; let pos = 0;
    arq.forEach(([n, x]) => {
      const nb = enc.encode(n), d = enc.encode(x); let c = 0xFFFFFFFF; for (let i = 0; i < d.length; i++) c = tb[(c ^ d[i]) & 255] ^ (c >>> 8); c = (c ^ 0xFFFFFFFF) >>> 0;
      const h = [].concat(u(20), u(2048), u(0), u(0), u(33), w(c), w(d.length), w(d.length), u(nb.length), u(0));
      pt.push(new Uint8Array([80, 75, 3, 4].concat(h)), nb, d); dir.push(new Uint8Array([80, 75, 1, 2].concat(u(20), h, u(0), u(0), u(0), w(0), w(pos))), nb); pos += 30 + nb.length + d.length;
    });
    const td = dir.reduce((s, x) => s + x.length, 0), all = pt.concat(dir, [new Uint8Array([80, 75, 5, 6].concat(u(0), u(0), u(arq.length), u(arq.length), w(td), w(pos), u(0)))]), out = new Uint8Array(all.reduce((s, x) => s + x.length, 0)); let o = 0;
    all.forEach(x => { out.set(x, o); o += x.length; }); return out;
  }
  /* PDF sem biblioteca: A4 deitado, tabelas com cabeçalho repetido em cada página */
  function fazPdf(R) {
    const W = 842, HT = R.slides ? 474 : 595, M = 32, pg = [], cv = document.createElement('canvas').getContext('2d'), ESP = { '–': 150, '—': 151, '‘': 145, '’': 146, '“': 147, '”': 148, '•': 149, '…': 133, '−': 45, '€': 128 };
    const larg = (t, z, b) => { cv.font = (b ? 'bold ' : '') + '100px Helvetica, Arial, "Liberation Sans", sans-serif'; return cv.measureText(t).width * z / 100; };
    const limpa = t => [...String(t).replace(/[\u00a0\u202f]/g, ' ')].map(c => ESP[c] ? String.fromCharCode(ESP[c]) : c.charCodeAt(0) > 255 || c.length > 1 ? '?' : c).join('').replace(/([\\()])/g, '\\$1');
    let c = [], y = 0;
    const nova = () => { c = []; pg.push(c); y = HT - M; }, ret = (x, yy, w, h, cor) => c.push(`${cor} rg ${x.toFixed(1)} ${yy.toFixed(1)} ${w.toFixed(1)} ${h.toFixed(1)} re f`);
    const txt = (t, x, yy, z, b, cor) => c.push(`BT ${cor || '0.08 0.08 0.08'} rg /F${b ? 2 : 1} ${z} Tf ${x.toFixed(1)} ${yy.toFixed(1)} Td (${limpa(t)}) Tj ET`);
    const cabe = (t, w, z, b) => { t = String(t); if (larg(t, z, b) <= w) return t; while (t && larg(t + '…', z, b) > w) t = t.slice(0, -1); return t + '…'; };
    if (R.slides) R.slides.forEach(s => {
      nova(); const CZ = '0.4 0.4 0.4', V = '0.68 0 0.02', L = W - 2 * M;
      if (s.capa) { ret(0, 0, W, HT, V); txt('Collab Paradise', 60, 300, 16, true, '1 1 1'); txt(cabe(s.t, W - 120, 44, true), 60, 245, 44, true, '1 1 1'); txt(cabe(s.s, W - 120, 18), 60, 205, 18, false, '1 1 1'); txt(cabe(s.x, W - 120, 18), 60, 180, 18, false, '1 1 1'); return; }
      ret(0, HT - 8, W, 8, V); txt(cabe(s.t, L, 26, true), M, HT - 46, 26, true); txt(cabe(s.s, L, 11), M, HT - 64, 11, false, CZ); y = HT - 82;
      if (s.k) { const kw = L / 4; s.k.forEach((k, i) => { const x = M + i * kw; ret(x, y - 62, kw - 10, 62, '0.96 0.96 0.95'); txt(cabe(k[0], kw - 30, 22, true), x + 10, y - 30, 22, true); txt(k[1], x + 10, y - 48, 10.5, false, CZ); }); y -= 82; }
      if (s.b) { const dois = s.b.length > 5, n = dois ? Math.ceil(s.b.length / 2) : s.b.length, w = dois ? (L - 30) / 2 : L, ha = Math.min(70, (y - 34) / Math.max(n, 1));
        s.b.forEach((b, i) => { const x = M + (dois && i >= n ? w + 30 : 0), yy = y - (dois ? i % n : i) * ha, vl = larg(b.v, 13, true); txt(cabe(b.n, w - vl - 12, 13, true), x, yy - 13, 13, true); txt(b.v, x + w - vl, yy - 13, 13, true); ret(x, yy - 31, w, 12, '0.92 0.92 0.9'); if (b.p > 0) ret(x, yy - 31, Math.max(1, w * b.p), 12, b.ok ? '0.12 0.48 0.23' : b.cz ? '0.54 0.53 0.5' : V); if (b.m) ret(x + w * b.m - 2.5, yy - 34, 2.5, 18, '0.08 0.08 0.08'); txt(cabe(b.x, w, 10), x, yy - 44, 10, false, CZ); }); }
      if (s.tab) { const nc = s.tab.h.length, w0 = 170, w = (L - w0) / nc, ha = Math.min(40, (y - 30) / (s.tab.l.length + 2)), meio = (t, i, yy, z, b, cor) => { t = cabe(t, w - 8, z, b); txt(t, M + w0 + i * w + (w - larg(t, z, b)) / 2, yy, z, b, cor); };
        s.tab.h.forEach((h, i) => meio(h, i, y - ha / 2 - 4, 11, true, CZ)); y -= ha;
        s.tab.l.forEach(([n, cs]) => { txt(cabe(n, w0 - 8, 12, true), M, y - ha / 2 - 4, 12, true); cs.forEach((q, i) => { const m = q.q * 0.85, f = v => (1 - m * (1 - v)).toFixed(3); ret(M + w0 + i * w + 1, y - ha + 1, w - 2, ha - 2, f(0.68) + ' ' + f(0) + ' ' + f(0.02)); const cor = q.q > 0.55 ? '1 1 1' : '0.08 0.08 0.08'; if (q.v) { meio(Math.round(q.q * 100) + '%', i, y - ha / 2 + 1, 12, true, cor); meio(din0(q.v), i, y - ha / 2 - 11, 9, false, cor); } else meio('–', i, y - ha / 2 - 4, 11, false, cor); }); y -= ha; });
        txt('Total Collab', M, y - ha / 2 - 4, 12, true); s.tab.t.forEach((v, i) => meio(v, i, y - ha / 2 - 4, 11, true)); }
    }); else {
    nova(); txt(R.tit, M, y - 16, 18, true, '0.68 0 0.02'); txt('Collab Paradise · ' + R.sub, M, y - 32, 10, false, '0.4 0.4 0.4'); y -= 48;
    const kw = (W - 2 * M) / 4;
    R.k.forEach(([n, v, t], i) => { const x = M + (i % 4) * kw, yy = y - Math.floor(i / 4) * 46; ret(x, yy - 40, kw - 8, 40, '0.96 0.96 0.95'); txt(fmtC(v, t), x + 8, yy - 18, 14, true); txt(n, x + 8, yy - 32, 8.5, false, '0.4 0.4 0.4'); });
    y -= Math.ceil(R.k.length / 4) * 46 + 12;
    R.t.forEach(t => {
      const s = t.cols.reduce((a, x) => a + x[2], 0), min = (W - 2 * M) / Math.max(s, 96), ws = t.cols.map(x => x[2] * min), tw = ws.reduce((a, b) => a + b, 0);
      const cab = () => { ret(M, y - 16, tw, 16, '0.08 0.08 0.08'); let x = M; t.cols.forEach((k, i) => { const v = cabe(k[0], ws[i] - 8, 8, true); txt(v, 'tx'.includes(k[1]) ? x + 4 : x + ws[i] - 4 - larg(v, 8, true), y - 11, 8, true, '1 1 1'); x += ws[i]; }); y -= 16; };
      if (y < M + 90) nova();
      txt(t.nome, M, y - 12, 12, true); y -= 18; if (t.nota) { txt(t.nota, M, y - 8, 8.5, false, '0.4 0.4 0.4'); y -= 14; }
      cab();
      t.lin.forEach((l, j) => {
        if (y < M + 26) { nova(); txt(t.nome + ' (continuação)', M, y - 12, 12, true); y -= 18; cab(); }
        if (j % 2) ret(M, y - 14, tw, 14, '0.96 0.96 0.95');
        let x = M; l.forEach((v, i) => { const k = t.cols[i][1], z = cabe(fmtC(v, k), ws[i] - 8, 8); if (z) txt(z, 'tx'.includes(k) ? x + 4 : x + ws[i] - 4 - larg(z, 8), y - 10, 8); x += ws[i]; }); y -= 14;
      });
      if (!t.lin.length) { txt('Sem registros.', M + 4, y - 10, 8); y -= 14; }
      y -= 16;
    });
    }
    pg.forEach((q, i) => { if (R.slides && !i) return; c = q; const n = 'Página ' + (i + 1) + ' de ' + pg.length; txt(n, W - M - larg(n, 8), 16, 8, false, '0.4 0.4 0.4'); });
    const ob = ['<</Type/Catalog/Pages 2 0 R>>', `<</Type/Pages/Count ${pg.length}/Kids[${pg.map((_, i) => 5 + i * 2 + ' 0 R').join(' ')}]>>`, '<</Type/Font/Subtype/Type1/BaseFont/Helvetica/Encoding/WinAnsiEncoding>>', '<</Type/Font/Subtype/Type1/BaseFont/Helvetica-Bold/Encoding/WinAnsiEncoding>>'];
    pg.forEach((q, i) => { const t = q.join('\n'); ob.push(`<</Type/Page/Parent 2 0 R/MediaBox[0 0 ${W} ${HT}]/Resources<</Font<</F1 3 0 R/F2 4 0 R>>>>/Contents ${6 + i * 2} 0 R>>`, `<</Length ${t.length}>>\nstream\n${t}\nendstream`); });
    let d = '%PDF-1.4\n'; const of = ob.map((o, i) => { const p = d.length; d += `${i + 1} 0 obj\n${o}\nendobj\n`; return p; }), xr = d.length;
    d += `xref\n0 ${ob.length + 1}\n0000000000 65535 f \n${of.map(p => String(p).padStart(10, '0') + ' 00000 n \n').join('')}trailer\n<</Size ${ob.length + 1}/Root 1 0 R>>\nstartxref\n${xr}\n%%EOF`;
    return Uint8Array.from(d, x => x.charCodeAt(0));
  }
  /* meta nova a partir do que cada cliente comprou numa coleção anterior */
  const bases = () => [...new Map(D.pedidos.filter(p => !p.cancelado && (!MF.marca || p.marca === MF.marca)).map(p => [cn(p.marca) + '|' + cn(p.colecao), p])).entries()].sort((a, b) => (a[1].marca + a[1].colecao).localeCompare(b[1].marca + b[1].colecao, 'pt-BR'));
  function aplicaBase() {
    const b = bases().find(x => x[0] === MF.base), g = String(MF.cresc).trim() === '' ? 0 : lerNum(MF.cresc) * (/^\s*-/.test(MF.cresc) ? -1 : 1);
    if (!b) { msg = 'Escolha a coleção que serve de base.'; return desenha(); }
    if (!(g > -100 && g < 1000)) { msg = 'Confira o crescimento.'; return desenha(); }
    const { marca, colecao } = b[1], ant = D.metas.find(m => cn(m.marca) === cn(marca) && cn(m.colecao) === cn(colecao));
    const ps = D.pedidos.filter(p => !p.cancelado && cn(p.marca) === cn(marca) && cn(p.colecao) === cn(colecao)), us = new Set(); let tot = 0;
    msg = ''; MF.marca = marca;
    Object.keys(MF.cli).forEach(k => {
      const c = MF.cli[k], l = ps.filter(p => !us.has(p.id) && (p.cnpj ? p.cnpj === k : cn(p.cliente) === cn(c.nome))), a = ant && ant.clientes.find(x => x.cnpj === k); l.forEach(p => us.add(p.id));
      const v = l.reduce((s, p) => s + p.valor, 0), m = v ? Math.max(100, Math.round(v * (1 + g / 100) / 100) * 100) : 0;
      c.antes = v; c.meta = m ? din(m).slice(3) : ''; c.rep = (a && a.rep) || (l[0] && l[0].repEmail) || c.rep; tot += m;
    });
    MF.meta = din(tot).slice(3); const fora = ps.filter(p => !us.has(p.id)).length;
    MF.info = `Metas preenchidas com a venda de ${marca} ${colecao}${g ? (g > 0 ? ' mais ' : ' menos ') + num(Math.abs(g)) + '%' : ''}, arredondadas de 100 em 100 reais. Quem não comprou ficou sem valor para você definir.${fora ? ' ' + fora + ' pedido(s) de clientes sem cadastro ficaram de fora.' : ''}`;
    desenha();
  }

  /* ---------- subir planilha com vendas antigas ----------
     O arquivo é lido no aparelho da pessoa. Nada é lançado antes da conferência. */
  const CAMPOS = [
    ['rep', 'Representante', 1, ['representante', 'vendedor', 'rep', 'nome do representante', 'nome representante']],
    ['cliente', 'Cliente', 1, ['cliente', 'nome fantasia', 'fantasia', 'loja', 'razao social', 'nome do cliente', 'nome cliente']],
    ['cnpj', 'CNPJ', 0, ['cnpj', 'cnpj do cliente', 'cnpj cliente', 'cpf cnpj', 'cnpj cpf']],
    ['marca', 'Marca', 1, ['marca', 'grife']],
    ['colecao', 'Coleção', 1, ['colecao', 'temporada', 'estacao']],
    ['pecas', 'Quantidade de peças', 1, ['pecas', 'quantidade de pecas', 'quantidade', 'qtd', 'qtde', 'qtd pecas', 'qtde pecas', 'total de pecas', 'pares']],
    ['valor', 'Valor total', 1, ['valor total', 'valor', 'total', 'valor do pedido', 'valor total do pedido', 'valor liquido', 'vlr total', 'total liquido']],
    ['entrega', 'Mês de entrega', 1, ['mes de entrega', 'entrega', 'previsao de entrega', 'data de entrega', 'data entrega', 'previsao', 'mes entrega', 'prev entrega']],
    ['data', 'Data do pedido', 1, ['data do pedido', 'data', 'data pedido', 'emissao', 'data de emissao', 'data emissao', 'dt pedido']],
    ['numero', 'Nº do pedido', 0, ['n do pedido', 'numero do pedido', 'numero', 'pedido', 'no pedido', 'n pedido', 'num pedido', 'numero pedido', 'cod pedido']],
    ['obs', 'Observação', 0, ['observacao', 'obs', 'observacoes']]];
  const FIXO = ['rep', 'marca', 'colecao', 'entrega', 'data'];
  const chH = t => nor(t).replace(/[º°ª]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
  async function lerXlsx(buf) {
    const v = new DataView(buf), u8 = new Uint8Array(buf), dec = new TextDecoder(); let e = buf.byteLength - 22;
    while (e >= 0 && v.getUint32(e, true) !== 0x06054b50) e--;
    if (e < 0) throw new Error('O arquivo não abriu. Salve no Excel como .xlsx e tente de novo.');
    const ar = {}; let o = v.getUint32(e + 16, true);
    for (let i = v.getUint16(e + 10, true); i > 0; i--) {
      const n = v.getUint16(o + 28, true); ar[dec.decode(u8.subarray(o + 46, o + 46 + n))] = [v.getUint16(o + 10, true), v.getUint32(o + 20, true), v.getUint32(o + 42, true)];
      o += 46 + n + v.getUint16(o + 30, true) + v.getUint16(o + 32, true);
    }
    const abre = async n => {
      const x = ar[n]; if (!x) return null; const st = x[2] + 30 + v.getUint16(x[2] + 26, true) + v.getUint16(x[2] + 28, true); let d = u8.subarray(st, st + x[1]);
      if (x[0] === 8) { if (!window.DecompressionStream) throw new Error('Este navegador é antigo para ler Excel. Atualize ou salve a planilha como CSV.'); d = new Uint8Array(await new Response(new Blob([d]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer()); }
      return new DOMParser().parseFromString(dec.decode(d), 'application/xml');
    };
    const tg = (d, n) => d ? [...d.getElementsByTagNameNS('*', n)] : [], tx = d => tg(d, 't').filter(t => t.parentNode.localName !== 'rPh').map(t => t.textContent).join('');
    const wb = await abre('xl/workbook.xml'), rl_ = {}; tg(await abre('xl/_rels/workbook.xml.rels'), 'Relationship').forEach(x => { rl_[x.getAttribute('Id')] = x.getAttribute('Target'); });
    const ss = tg(await abre('xl/sharedStrings.xml'), 'si').map(tx), out = [];
    for (const f of tg(wb, 'sheet')) {
      if (/hidden/i.test(f.getAttribute('state') || '')) continue;
      const id = [...f.attributes].find(a => a.localName === 'id' && a.name !== 'sheetId'), al = id && rl_[id.value]; if (!al) continue;
      const d = await abre(al[0] === '/' ? al.slice(1) : 'xl/' + al), lin = [];
      tg(d, 'row').forEach((rw, ri) => {
        const l = [], nr = Number(rw.getAttribute('r')) || ri + 1;
        [...rw.children].filter(c => c.localName === 'c').forEach((c, ci) => {
          const m = /^[A-Z]+/.exec(c.getAttribute('r') || ''), k = m ? [...m[0]].reduce((a, x) => a * 26 + x.charCodeAt(0) - 64, 0) - 1 : ci, t = c.getAttribute('t'), vv = tg(c, 'v')[0], w = vv ? vv.textContent : '';
          l[k] = t === 's' ? ss[+w] || '' : t === 'inlineStr' ? tx(c) : t === 'e' ? '' : t === 'str' || t === 'b' ? w : w === '' ? '' : Number(w);
        });
        lin.push({ n: nr, c: Array.from(l, x => x == null ? '' : x) });
      });
      out.push({ nome: f.getAttribute('name'), lin });
    }
    return out;
  }
  function lerCsv(buf) {
    let t; try { t = new TextDecoder('utf-8', { fatal: true }).decode(buf); } catch (e) { t = new TextDecoder('windows-1252').decode(buf); }
    t = t.replace(/^\ufeff/, ''); const l1 = t.split('\n')[0], sp = [';', '\t', ','].sort((a, b) => l1.split(b).length - l1.split(a).length)[0], lin = []; let l = [], c = '', q = false, n = 1;
    for (let i = 0; i <= t.length; i++) {
      const x = t[i];
      if (q) { if (x === '"') { if (t[i + 1] === '"') { c += '"'; i++; } else q = false; } else if (x === undefined) { q = false; i--; } else c += x; } else if (x === '"' && !c) q = true;
      else if (x === sp) { l.push(c); c = ''; } else if (x === '\n' || x === undefined) { l.push(c.replace(/\r$/, '')); lin.push({ n: n++, c: l }); l = []; c = ''; } else c += x;
    }
    return [{ nome: 'CSV', lin }];
  }
  /* datas: número do Excel, 15/03/2027 ou 2027-03-15 */
  const iso = (a, m, d) => { a = +a; m = +m; d = +d; if (a < 100) a += 2000; const x = new Date(Date.UTC(a, m - 1, d)); return a >= 2020 && a < 2100 && x.getUTCMonth() === m - 1 && x.getUTCDate() === d ? x.toISOString().slice(0, 10) : ''; };
  function lerData(v) {
    if (typeof v === 'number' || /^\d{5}(\.\d+)?$/.test(String(v).trim())) { const x = new Date(Math.floor(Number(v) - 25569) * 864e5); return v > 43830 && v < 73000 ? x.toISOString().slice(0, 10) : ''; }
    const t = String(v).trim(); let m = /^(\d{4})-(\d{1,2})-(\d{1,2})/.exec(t); if (m) return iso(m[1], m[2], m[3]);
    m = /^(\d{1,2})[\/.\-](\d{1,2})[\/.\-](\d{2}|\d{4})\b/.exec(t); return m ? iso(m[3], m[2], m[1]) : '';
  }
  function lerMes(v) {
    const d = lerData(v); if (d) return d.slice(0, 7); const t = nor(v).trim(); let m = /^(\d{1,2})[\/.\- ](\d{2}|\d{4})$/.exec(t), k = m ? +m[1] : 0;
    if (!m) { const y = /^(\d{4})-(\d{1,2})$/.exec(t); if (y) { m = [0, 0, y[1]]; k = +y[2]; } }
    if (!m) { m = /^([a-z]{3,9})\.?[\/.\- ]*(?:de )?(\d{2}|\d{4})$/.exec(t); if (m) k = MESL.findIndex((x, i) => nor(x) === m[1] || MES[i] === m[1]) + 1; }
    return m && k >= 1 && k <= 12 ? iso(m[2], k, 1).slice(0, 7) : '';
  }
  /* "mar/27", "mar/27 50%, abr/27 50%" ou "mar/27, abr/27" (divide igual) */
  function lerEnt(v) {
    if (typeof v === 'number') { const m = lerMes(v); return m ? [{ mes: m, pct: 100 }] : null; }
    const l = String(v).split(/[,;|]|\s+e\s+/).map(x => x.trim()).filter(Boolean).map((x, i, a) => { const p = /\(?\s*(\d+(?:[.,]\d+)?)\s*%\s*\)?/.exec(x); return { mes: lerMes(x.replace(p ? p[0] : '', '').trim()), pct: p ? lerNum(p[1]) : null }; });
    if (!l.length || l.length > 12 || l.some(x => !x.mes) || new Set(l.map(x => x.mes)).size !== l.length) return null;
    if (l.every(x => x.pct == null)) { const q = Math.floor(10000 / l.length) / 100; l.forEach((x, i) => { x.pct = i ? q : Math.round((100 - q * (l.length - 1)) * 100) / 100; }); }
    return l.some(x => !(x.pct > 0)) || Math.abs(l.reduce((s, x) => s + x.pct, 0) - 100) > 0.05 ? null : l;
  }
  const nInt = v => typeof v === 'number' ? v : lerNum(v), negat = v => typeof v === 'string' && /^\s*(-|\()/.test(v);
  function cabecalho(f) {
    let b = { q: -1, i: 0 };
    f.lin.slice(0, 25).forEach((l, i) => { const q = CAMPOS.filter(c => l.c.some(x => c[3].includes(chH(x)))).length; if (q > b.q) b = { q, i }; });
    return b;
  }
  function usaFolha(k) {
    const f = IM.fol[k]; IM.k = k; const h = cabecalho(f), cab = (f.lin[h.i] || { c: [] }).c; IM.h = h.i; IM.cab = cab; IM.map = {}; IM.fixo = {}; IM.dep = {}; IM.ok = false; const us = new Set();
    CAMPOS.forEach(c => { for (const a of c[3]) { const i = cab.findIndex((x, j) => !us.has(j) && chH(x) === a); if (i >= 0) { IM.map[c[0]] = String(i); us.add(i); break; } } if (IM.map[c[0]] == null) IM.map[c[0]] = ''; });
    const t = nor(IM.nome + ' ' + f.nome).replace(/[^a-z0-9]+/g, ' '); const m = D.marcas.find(x => (' ' + t + ' ').includes(' ' + nor(x.nome).replace(/[^a-z0-9]+/g, ' ') + ' '));
    if (!IM.map.marca && m) { IM.map.marca = '='; IM.fixo.marca = m.nome; }
  }
  async function abreArq(f) {
    msg = ''; if (!f) return;
    try {
      if (f.size > 20 * 1048576) throw new Error('A planilha passa de 20 MB.');
      if (!/\.(xlsx|xlsm|csv|txt)$/i.test(f.name)) throw new Error(/\.xls$/i.test(f.name) ? 'Esse é o formato antigo do Excel (.xls). Abra e salve como .xlsx.' : 'Escolha uma planilha Excel (.xlsx) ou CSV.');
      const b = await f.arrayBuffer(), fol = (/\.(csv|txt)$/i.test(f.name) ? lerCsv(b) : await lerXlsx(b)).filter(x => x.lin.length);
      if (!fol.length) throw new Error('A planilha está vazia.');
      IM = { nome: f.name, fol, soma: true, seed: chave() }; let k = 0, q = -1; fol.forEach((x, i) => { const c = cabecalho(x).q; if (c > q) { q = c; k = i; } }); usaFolha(k);
    } catch (e) { IM = { nome: '' }; msg = e.message || 'Não foi possível ler a planilha.'; }
    desenha();
  }
  const acha = (l, v, f) => { const n = cn(v); if (!n) return null; const e = l.filter(x => cn(f(x)) === n); if (e.length === 1) return e[0]; const p = l.filter(x => cn(f(x)).startsWith(n) || n.startsWith(cn(f(x)))); return n.length > 2 && p.length === 1 ? p[0] : null; };
  function confere() {
    const f = IM.fol[IM.k], R = { ok: [], ruim: [], ja: [], semCad: new Set(), dep: { rep: new Map(), marca: new Map() }, rep: 0 };
    const pega = (l, c) => IM.map[c] === '=' ? IM.fixo[c] || '' : IM.map[c] === '' ? '' : l.c[+IM.map[c]] == null ? '' : l.c[+IM.map[c]], tx = v => String(v).replace(/\s+/g, ' ').trim();
    let ls = [];
    f.lin.slice(IM.h + 1).forEach(l => {
      if (!l.c.some(x => tx(x))) return;
      const er = [], o = { n: l.n }, rv = tx(pega(l, 'rep')), mv = tx(pega(l, 'marca')), cv = tx(pega(l, 'cliente'));
      let cj = dig(pega(l, 'cnpj')); if (cj && cj.length < 14 && cj.length > 10) cj = cj.padStart(14, '0');
      if (!rv && !cv && !cj && /^(sub)?totais?|^total/.test(nor(l.c.map(tx).find(Boolean)))) return;
      const pr = (t, v, lst, fn) => { if (!v) return null; const d = IM.dep[t + ':' + cn(v)], a = d ? lst.find(x => (t === 'rep' ? x.email : x.nome) === d) : acha(lst, v, fn); if (!a || d) R.dep[t].set(cn(v), { v, d: d || '' }); return a; };
      const rp = D.reps.find(x => x.email === nor(rv)) || pr('rep', rv, D.reps, x => x.nome); if (rp) { o.repEmail = rp.email; o.rep = rp.nome; } else er.push(rv ? 'representante "' + rv + '" não encontrado' : 'sem representante');
      const mm = pr('marca', mv, D.marcas, x => x.nome); if (mm) o.marca = mm.nome; else er.push(mv ? 'marca "' + mv + '" não encontrada' : 'sem marca');
      if (cj && cj.length !== 14) er.push('CNPJ incompleto');
      const pn = cv ? D.clientes.filter(x => cn(x.nome) === cn(cv) || (x.razao && cn(x.razao) === cn(cv))) : [], cl = cj ? D.clientes.find(x => x.cnpj === cj) : pn.length === 1 ? pn[0] : null;
      o.cliente = cl ? cl.nome : cv; o.cnpj = cl ? cl.cnpj : cj; o.novo = !cl; if (!o.cliente) er.push(cj.length === 14 ? 'CNPJ ' + cj.replace(/(..)(...)(...)(....)(..)/, '$1.$2.$3/$4-$5') + ' não está no cadastro de clientes' : cj ? 'sem cliente' : 'sem CNPJ');
      o.colecao = tx(pega(l, 'colecao')); if (!o.colecao) er.push('sem coleção'); else if (mm) { const c = mm.colecoes.find(x => cn(x) === cn(o.colecao)); if (c) o.colecao = c; }
      const pv = pega(l, 'pecas'), vv = pega(l, 'valor'); o.pecas = nInt(pv); o.valor = Math.round(nInt(vv) * 100) / 100;
      if (!(o.pecas > 0) || o.pecas % 1 || negat(pv)) er.push('quantidade de peças inválida'); if (!(o.valor > 0) || negat(vv)) er.push('valor inválido');
      const ev = pega(l, 'entrega'); o.entregas = lerEnt(ev); if (!o.entregas) er.push(tx(ev) ? 'mês de entrega "' + tx(ev) + '" não entendido' : 'sem mês de entrega');
      const dv = pega(l, 'data'); o.data = tx(dv) ? lerData(dv) : ''; if (!o.data) er.push(tx(dv) ? 'data "' + tx(dv) + '" não entendida' : 'sem data do pedido');
      o.numero = tx(pega(l, 'numero')).slice(0, 40); o.obs = tx(pega(l, 'obs')).slice(0, 500);
      if (er.length) R.ruim.push({ n: l.n, c: o.cliente, er }); else ls.push(o);
    });
    /* o mesmo número repetido na planilha costuma ser um pedido aberto em várias linhas */
    const kn = o => o.numero ? cn(o.marca) + '|' + String(o.numero).toLowerCase().replace(/[\s.]/g, '') : '', gr = new Map(); ls.forEach(o => { const k = kn(o); if (k) gr.set(k, (gr.get(k) || []).concat(o)); });
    const nRuim = new Set(); 
    gr.forEach(g => {
      if (g.length < 2) return; R.rep += g.length;
      const a = g[0]; if (!IM.soma || g.some(x => x.cliente !== a.cliente || x.cnpj !== a.cnpj || x.repEmail !== a.repEmail || cn(x.colecao) !== cn(a.colecao))) { g.forEach(x => { nRuim.add(x); R.ruim.push({ n: x.n, c: x.cliente, er: ['nº ' + x.numero + ' repetido' + (IM.soma ? ' com cliente, representante ou coleção diferente' : '')] }); }); return; }
      const v = g.reduce((s, x) => s + x.valor, 0), em = {}; g.forEach(x => x.entregas.forEach(e => { em[e.mes] = (em[e.mes] || 0) + x.valor * e.pct / 100; }));
      const ms = Object.keys(em).sort(); let rs = 100; const en = ms.map((m, i) => { const p = i === ms.length - 1 ? Math.round(rs * 100) / 100 : Math.round(em[m] / v * 10000) / 100; rs -= p; return { mes: m, pct: p }; }).filter(e => e.pct > 0);
      a.pecas = g.reduce((s, x) => s + x.pecas, 0); a.valor = Math.round(v * 100) / 100; a.entregas = en; g.slice(1).forEach(x => nRuim.add(x));
    });
    ls = ls.filter(o => !nRuim.has(o));
    const at = D.pedidos.filter(p => !p.cancelado), nums = new Set(at.map(kn).filter(Boolean)), ig = p => [p.data, p.cnpj || cn(p.cliente), cn(p.marca), cn(p.colecao), p.pecas, p.valor.toFixed(2)].join('|'), igs = new Set(at.map(ig));
    ls.forEach(o => { if (kn(o) ? nums.has(kn(o)) : igs.has(ig(o))) R.ja.push(o); else { if (o.novo) R.semCad.add(o.cliente); o.chave = IM.seed + 'L' + o.n; R.ok.push(o); } });
    R.ruim.sort((a, b) => a.n - b.n); return R;
  }
  function telaImp() {
    const topo = `<div class="p-top"><button class="p-b" type="button" data-p="ivolta">‹ Voltar</button><h3 style="margin:0">Subir planilha de vendas</h3></div>`, erro = msg ? `<div class="p-err" role="alert" style="margin-bottom:12px">${esc(msg)}</div>` : '';
    if (!IM.fol) return topo + erro + `<div class="p-card p-imp"><h3>Escolha a planilha</h3><p class="p-m">Uma linha por pedido, em Excel (.xlsx) ou CSV. Basta o CNPJ: o nome do cliente vem do cadastro. Você confere tudo antes de lançar.</p><label class="p-b pri p-add">Escolher planilha<input type="file" data-f="iarq" accept=".xlsx,.xlsm,.csv"></label><button class="p-b" type="button" data-p="modelo">Baixar planilha modelo</button><p class="p-m" style="margin-bottom:0">Pode usar a planilha que você já tem. Se as colunas tiverem outros nomes, você indica qual é qual na próxima tela.</p></div>`;
    const R = confere(), falta = CAMPOS.filter(c => c[2] && (IM.map[c[0]] === '' || (IM.map[c[0]] === '=' && !IM.fixo[c[0]]))), tot = R.ok.reduce((s, o) => s + o.valor, 0); IM.r = R;
    const semCli = c => c[0] === 'cliente' && IM.map.cnpj !== '', ft = falta.filter(c => !semCli(c));
    const fx = c => c === 'rep' ? `<select class="p-i" data-fx="rep" aria-label="Representante de todas as linhas"><option value="">Escolha</option>${D.reps.map(x => `<option value="${esc(x.email)}"${IM.fixo.rep === x.email ? ' selected' : ''}>${esc(x.nome)}</option>`).join('')}</select>` : c === 'marca' ? `<select class="p-i" data-fx="marca" aria-label="Marca de todas as linhas"><option value="">Escolha</option>${D.marcas.map(x => `<option${IM.fixo.marca === x.nome ? ' selected' : ''}>${esc(x.nome)}</option>`).join('')}</select>` : `<input class="p-i" data-fx="${c}" value="${esc(IM.fixo[c] || '')}" placeholder="${{ colecao: 'Ex.: FW27', entrega: 'Ex.: 03/2027', data: 'Ex.: 15/11/2026' }[c]}" aria-label="Valor para todas as linhas">`;
    const depara = (t, tit, l) => R.dep[t].size ? `<div class="p-card p-imp"><h3>${tit}</h3><p class="p-m">Diga quem é quem. Vale para todas as linhas.</p>${[...R.dep[t]].map(([k, x]) => `<div class="p-de"><span><b>${esc(x.v)}</b></span><select class="p-i" data-dep="${t}:${esc(k)}" aria-label="${esc(x.v)} é"${x.d ? '' : ' data-vazio="1"'}><option value="">Escolha</option>${l.map(([a, b]) => `<option value="${esc(a)}"${a === x.d ? ' selected' : ''}>${esc(b)}</option>`).join('')}</select></div>`).join('')}</div>` : '';
    const soma = (k, l) => { const m = new Map(); l.forEach(o => { const g = m.get(o[k]) || { n: o[k], ped: 0, pec: 0, val: 0 }; g.ped++; g.pec += o.pecas; g.val += o.valor; m.set(o[k], g); }); return [...m.values()].sort((a, b) => b.val - a.val); };
    return topo + erro + `<div class="p-card p-imp"><h3>1. Confira as colunas</h3><p class="p-m">${esc(IM.nome)}</p>${IM.fol.length > 1 ? `<label class="p-de"><span>Aba da planilha</span><select class="p-i" data-f="ifol">${IM.fol.map((f, i) => `<option value="${i}"${i === IM.k ? ' selected' : ''}>${esc(f.nome)}</option>`).join('')}</select></label>` : ''}
      <div class="p-map">${CAMPOS.map(c => `<div class="p-de"><span>${c[1]}${c[2] && !semCli(c) ? ' <em>*</em>' : ''}</span><div><select class="p-i" data-map="${c[0]}" aria-label="Coluna de ${c[1]}"${ft.includes(c) ? ' data-vazio="1"' : ''}><option value="">${semCli(c) ? 'Puxar do cadastro pelo CNPJ' : c[2] ? 'Escolha a coluna' : 'Não tem'}</option>${FIXO.includes(c[0]) ? `<option value="="${IM.map[c[0]] === '=' ? ' selected' : ''}>Igual para todas as linhas</option>` : ''}${IM.cab.map((h, i) => String(h).trim() ? `<option value="${i}"${IM.map[c[0]] === String(i) ? ' selected' : ''}>${esc(h)}</option>` : '').join('')}</select>${IM.map[c[0]] === '=' ? fx(c[0]) : ''}</div></div>`).join('')}</div></div>
      ${ft.length ? `<div class="p-vz">Falta indicar: <b>${ft.map(c => c[1]).join(', ')}</b>.</div>` : depara('rep', '2. Representantes que não reconheci', D.reps.map(x => [x.email, x.nome])) + depara('marca', 'Marcas que não reconheci', D.marcas.map(x => [x.nome, x.nome])) + `<h3>Conferência</h3>
      <div class="p-kpi"><div><b>${num(R.ok.length)}</b><small>pedidos prontos</small></div><div><b>${din0(tot)}</b><small>valor a lançar</small></div><div${R.ruim.length ? ' class="al"' : ''}><b>${num(R.ruim.length)}</b><small>linhas com problema</small></div><div><b>${num(R.ja.length)}</b><small>já estavam lançados</small></div></div>
      ${R.rep ? `<label class="p-m" style="display:block;margin-bottom:12px"><input type="checkbox" data-f="isoma"${IM.soma ? ' checked' : ''}> Somar as linhas que têm o mesmo número de pedido (${num(R.rep)} linhas)</label>` : ''}
      ${R.ok.length ? `<div class="p-pan p-dois"><div class="p-card"><h3>Por marca</h3>${barras(soma('marca', R.ok))}</div><div class="p-card"><h3>Por representante</h3>${barras(soma('rep', R.ok))}</div></div>` : ''}
      ${R.semCad.size ? `<div class="p-card p-imp"><h3>Clientes sem cadastro na Central (${R.semCad.size})</h3><p class="p-m" style="margin-bottom:0">As vendas entram com o nome que está na planilha: ${esc([...R.semCad].slice(0, 12).join(', '))}${R.semCad.size > 12 ? ' e mais ' + (R.semCad.size - 12) : ''}.</p></div>` : ''}
      ${R.ruim.length ? `<div class="p-card p-imp"><h3>Linhas com problema (não serão lançadas)</h3>${R.ruim.slice(0, 50).map(x => `<div class="p-bar"><b>Linha ${x.n}</b>${x.c ? ' · ' + esc(x.c) : ''}<div class="p-m">${esc(x.er.join('; '))}</div></div>`).join('')}${R.ruim.length > 50 ? `<p class="p-m">E mais ${R.ruim.length - 50}.</p>` : ''}</div>` : ''}`}
      <div class="p-top"><button class="p-b pri" type="button" data-p="ilanca"${ocupado || ft.length || !R.ok.length ? ' disabled' : ''}>${ocupado ? 'Lançando ' + num(IM.feito || 0) + ' de ' + num(IM.total) + '…' : 'Lançar ' + num(R.ok.length) + (R.ok.length === 1 ? ' pedido' : ' pedidos')}</button><button class="p-b" type="button" data-p="itroca"${ocupado ? ' disabled' : ''}>Trocar planilha</button></div>`;
  }
  async function lanca() {
    if (ocupado) return; const l = IM.r.ok, eu = T; ocupado = true; msg = ''; IM.total = l.length; IM.feito = 0; let ok = 0; const er = []; desenha();
    try {
      for (let i = 0; i < l.length; i += 100) {
        const r = await O.api('salvarImportacao', T, l.slice(i, i + 100).map(o => ({ chave: o.chave, data: o.data, repEmail: o.repEmail, cliente: o.cliente, cnpj: o.cnpj, marca: o.marca, colecao: o.colecao, numero: o.numero, pecas: o.pecas, valor: o.valor, entregas: o.entregas, obs: o.obs })));
        if (eu !== T) return; r.pedidos.forEach(guarda); ok += r.pedidos.length; r.erros.forEach(e => er.push(e)); IM.feito = Math.min(l.length, i + 100);
        const b = B.querySelector('[data-p=ilanca]'); if (b) b.textContent = 'Lançando ' + num(IM.feito) + ' de ' + num(l.length) + '…';
      }
      if (er.length) msg = ok + ' pedidos lançados. ' + er.length + ' não entraram: ' + er.slice(0, 5).map(e => e.msg).join(' '); else { IM = null; aba = 'ped'; }
      O.toast(num(ok) + (ok === 1 ? ' pedido lançado' : ' pedidos lançados'));
    } catch (e) { msg = 'Parou no meio: ' + num(ok) + ' já entraram. ' + e.message + ' Toque em Lançar para continuar, sem repetir os que entraram.'; }
    finally { ocupado = false; if (eu === T) { desenha(); window.scrollTo(0, 0); } }
  }
  function modelo() {
    const cols = [['Data do pedido', 'x', 14], ['Nº do pedido', 't', 12], ['Representante', 't', 24], ['CNPJ', 't', 20], ['Marca', 't', 16], ['Coleção', 't', 16], ['Quantidade de peças', 'n', 18], ['Valor total', 'd', 16], ['Mês de entrega', 't', 24], ['Observação', 't', 28]];
    return entrega({ t: [{ nome: 'Pedidos', cols, lin: [] }, { nome: 'Exemplo', cols, lin: [['2026-11-15', '12345', 'Nome do representante', '00.000.000/0000-00', 'Kipling', 'SS27', 120, 42600, '03/2027', ''], ['2026-11-20', '12346', 'Nome do representante', '00.000.000/0000-00', 'New Balance', "S1'27", 80, 21500, '03/2027 50%, 04/2027 50%', 'Entrega dividida']] }] }, 'xlsx', 'modelo-vendas.xlsx');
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
    const p = D.pedidos.find(x => x.id === id), w = fora(''), o = document.createElement('div'); o.className = 'p-ov';
    o.innerHTML = `<div class="p-card" role="dialog" aria-label="Cópia do pedido"><div class="p-l"><h3>${esc(p.cliente)}${p.numero ? ' · nº ' + esc(p.numero) : ''}</h3><button class="p-b" type="button" data-x="1">Fechar</button></div>${p.anexos.map(a => `<button class="p-b p-arq" type="button" data-a="${esc(a.id)}">${CLIPE}<span>${esc(a.nome)}</span></button>`).join('')}<div data-r="arq"></div></div>`;
    o.addEventListener('click', async ev => {
      ev.stopPropagation();
      if (ev.target === o || ev.target.closest('[data-x]')) return w.remove();
      const b = ev.target.closest('[data-a]'); if (!b) return;
      const el = o.querySelector('[data-r=arq]'); el.innerHTML = '<p class="p-m">Abrindo…</p>';
      try {
        const r = await O.api('abrirAnexo', T, p.id, b.dataset.a), u = URL.createObjectURL(new Blob([Uint8Array.from(atob(r.b64), c => c.charCodeAt(0))], { type: r.tipo }));
        el.innerHTML = (r.tipo.indexOf('image/') === 0 ? `<img src="${u}" alt="Cópia do pedido">` : '') + (O.demo ? '<p class="p-m">No sistema, aqui aparece o botão para abrir ou baixar o arquivo.</p>' : `<a class="p-b pri" href="${u}" target="_blank" download="${esc(r.nome)}">Baixar arquivo</a>`);
      } catch (e) { el.innerHTML = '<div class="p-err">' + esc(e.message) + '</div>'; }
    });
    w.appendChild(o);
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
    if (a === 'apres') return apresenta();
    if (a === 'aprespdf') return entrega({ slides: slides() }, 'pdf', nomeApr());
    if (a === 'dset') { ds[b.dataset.t] = v; if (b.dataset.t === 'marca') { ds.col = ''; ds.base = ''; } const y = window.scrollY; desenha(); return window.scrollTo(0, y); }
    if (a === 'recarrega') { D = null; F = null; return carregar(); }
    if (a === 'aba') { aba = v; MA = ''; return desenha(); }
    if (a === 'imp' || a === 'itroca') { IM = { nome: '' }; msg = ''; desenha(); return window.scrollTo(0, 0); }
    if (a === 'ivolta') { if (ocupado) return; IM = null; msg = ''; return desenha(); }
    if (a === 'ilanca') return lanca();
    if (a === 'modelo') return modelo();
    if (a === 'mnova') { aba = 'met'; return abreMeta(null); }
    if (a === 'mbase') { abreMeta(null); MF.marca = rl.marca; MF.base = cn(rl.marca) + '|' + cn(rl.col); aba = 'met'; return aplicaBase(); }
    if (a === 'aplica') return aplicaBase();
    if (a === 'xlsx' || a === 'pdf') return baixa(a);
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
    if (t.f === 'iarq') return abreArq(ev.target.files[0]);
    if (IM && (t.map || t.fx || t.dep || t.f === 'ifol' || t.f === 'isoma')) {
      if (ocupado) return; const v = ev.target.value;
      if (t.map) IM.map[t.map] = v; else if (t.fx) IM.fixo[t.fx] = v; else if (t.dep) { if (v) IM.dep[t.dep] = v; else delete IM.dep[t.dep]; } else if (t.f === 'ifol') usaFolha(Number(v)); else IM.soma = ev.target.checked;
      const y = window.scrollY; desenha(); return window.scrollTo(0, y);
    }
    if (t.f === 'arq') return anexa(ev.target.files);
    if (t.f === 'can') { fil.can = ev.target.checked; return refaz(); }
    if (t.f === 'dmarca') { ds.marca = ev.target.value; ds.col = ''; ds.base = ''; return desenha(); }
    if (t.f === 'dcol') { ds.col = ev.target.value; ds.base = ''; return desenha(); }
    if (t.f === 'drep') { ds.rep = ev.target.value; return desenha(); }
    if (t.f === 'dano') { const y = window.scrollY; ds.an = ev.target.value; desenha(); return window.scrollTo(0, y); }
    if (t.f === 'dper') { ds.per = ev.target.value; return; }
    if (t.f === 'dbase') { const y = window.scrollY; ds.base = ev.target.value; desenha(); return window.scrollTo(0, y); }
    if (t.f === 'rmarca') { rl.marca = ev.target.value; rl.col = ''; return desenha(); }
    if (t.f === 'rcol') { rl.col = ev.target.value; return desenha(); }
    if (t.f === 'rper') { rl.per = ev.target.value; return desenha(); }
    if (t.f === 'mlote') { if (ev.target.value) mVis().forEach(k => { if (MF.cli[k].on) MF.cli[k].rep = ev.target.value; }); B.querySelector('[data-r=mlin]').innerHTML = mLinhas(); return; }
    if (t.f === 'mq' || t.f === 'mb') return;
    if (t.m === 'marca') {
      MF.marca = ev.target.value;
      /* responsável já definido na meta mais recente da mesma marca vem preenchido */
      const u = MF.id ? null : D.metas.find(m => cn(m.marca) === cn(MF.marca)); if (u) u.clientes.forEach(c => { const x = MF.cli[c.cnpj]; if (x && !x.rep) x.rep = c.rep; });
      if (MF.base && !bases().some(x => x[0] === MF.base)) MF.base = ''; return desenha(); }
    if (t.mc === 'rep') { MF.cli[t.k].rep = ev.target.value; ev.target.toggleAttribute('data-vazio', !ev.target.value); return; }
    if (t.mc === 'on') { MF.cli[t.k].on = ev.target.checked; B.querySelector('[data-r=mlin]').innerHTML = mLinhas(); return somaMeta(); }
    if (t.f && t.f !== 'q') { fil[t.f] = ev.target.value; if (t.f === 'marca') fil.col = ''; lim = 60; return desenha(); }
    if (t.c === 'marca') { const c = (D.marcas.find(m => m.nome === F.marca) || { colecoes: [] }).colecoes; B.querySelector('#pedCol').innerHTML = c.map(x => `<option value="${esc(x)}">`).join(''); }
    if (t.c === 'valor') { const n = lerNum(F.valor); if (n > 0) { F.valor = din(n).slice(3); ev.target.value = F.valor; } }
    if (t.c === 'pecas') { const n = lerNum(F.pecas); if (n > 0) { F.pecas = num(n); ev.target.value = F.pecas; } }
  }
  return { abrir: abrir, limpar() { document.querySelectorAll('.p-fora').forEach(x => x.remove()); D = null; F = null; MF = null; IM = null; T = ''; } };
})();
