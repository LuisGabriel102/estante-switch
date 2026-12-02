/* mod_Y_ports.js */
// 02/12/2026: "🔧 Ports": jogos que ganharam PORT feito por fã para o Switch (pedido dele depois do port do Deadpool;
// ele quer Project Zomboid e LonaRPG). Dados: ports.py -> ports.json (lista StarkillerVv/switch-ports-daily, 2x por dia).
// Filtros: situação (dá pra jogar / no começo / em produção), plataforma de origem, busca e "★ Só os que eu quero".
// "📝 Quero que ganhe port": a lista de desejos dele; avisa quando um desejo aparece na lista de ports.
// Jogo que também está na Estante: botão "Ver na estante" abre a ficha de lá.
(function () {
  "use strict";
  if (typeof DATA === "undefined") return;
  var KQ = KEY + "-Y-quero", KD = KEY + "-Y-desejos", KF = KEY + "-Y-filtro";
  function ler(k, p) { try { var v = JSON.parse(localStorage.getItem(k) || "null"); return v == null ? p : v; } catch (e) { return p; } }
  function gravar(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return {"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"}[c]; }); }
  function norm(s) { return String(s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]/g, ""); }
  var quero = new Set(ler(KQ, []));
  var desejos = ler(KD, null); if (!Array.isArray(desejos)) { desejos = ["LonaRPG", "Project Zomboid"]; gravar(KD, desejos); }
  var f = Object.assign({s: "", p: "", q: "", so: false}, ler(KF, {}));
  var SIT = {jogavel: ["✅", "Dá pra jogar", "#1f9d55"], comeco: ["🟡", "No começo", "#c98a00"], andamento: ["🔧", "Em produção (ainda não dá pra jogar)", "#7a7f8c"]};
  var ORDEM = {jogavel: 0, comeco: 1, andamento: 2};
  var dados = null, carregando = null;
  function carregar() {
    if (dados) return Promise.resolve(dados);
    if (!carregando) carregando = fetch("ports.json?d=" + new Date().toISOString().slice(0, 10)).then(function (r) {
      if (!r.ok) throw new Error("HTTP " + r.status); return r.json();
    }).then(function (d) { dados = d; d.jogos.forEach(function (j) { j.k = norm(j.n); }); return d; }, function (e) { carregando = null; throw e; });
    return carregando;
  }
  // os jogos da Estante pelo nome (para o "Ver na estante")
  var porNome = null;
  function mapaEstante() {
    if (porNome) return porNome;
    porNome = new Map();
    DATA.forEach(function (g) { var k = norm(g.n); if (k && !porNome.has(k)) porNome.set(k, g.id); });
    return porNome;
  }
  (window.CAT_AO_CRESCER || []).push(function () { porNome = null; if (dlg && dlg.open && dados) redesenhar(); });

  // ---------- estilo ----------
  var css = document.createElement("style");
  css.textContent = [
    "#y-dlg { padding: 0; border: 0; border-radius: 16px; width: min(860px, calc(100vw - 24px)); max-width: none; height: calc(100dvh - 24px); max-height: calc(100dvh - 24px);",
    "  background: var(--bg); color: var(--ink); box-shadow: 0 20px 60px rgba(0,0,0,.35); overflow: hidden; display: flex; flex-direction: column; box-sizing: border-box; }",
    "#y-dlg:not([open]) { display: none; }",
    "@media (max-width: 699px) { #y-dlg { width: 100vw; height: 100dvh; max-height: 100dvh; border-radius: 0; margin: 0; } }",
    ".y-cab { flex: none; background: var(--surface); border-bottom: 1px solid var(--line); padding: max(10px, env(safe-area-inset-top)) 16px 10px; display: grid; gap: 10px; }",
    ".y-topo { display: flex; align-items: center; gap: 12px; } .y-topo h2 { flex: 1; font-size: 21px; margin: 0; line-height: 1.2; }",
    ".y-x { flex: none; width: 44px; height: 44px; border-radius: 50%; border: 1px solid var(--line); background: var(--surface); color: var(--ink); font-size: 18px; cursor: pointer; }",
    ".y-info { margin: 0; font-size: 14px; color: var(--muted); line-height: 1.45; }",
    ".y-busca { width: 100%; box-sizing: border-box; min-height: 44px; padding: 8px 12px; border-radius: 12px; border: 1px solid var(--line); background: var(--bg); color: var(--ink); font: inherit; font-size: 16px; }",
    ".y-chips { display: flex; gap: 6px; overflow-x: auto; scrollbar-width: none; } .y-chips::-webkit-scrollbar { display: none; }",
    ".y-chips .btn { flex: none; min-height: 40px; border-radius: 999px; font-size: 14px; white-space: nowrap; }",
    ".y-chips .btn[aria-pressed=\"true\"] { background: var(--accent); color: var(--accent-ink); border-color: var(--accent); }",
    ".y-linha2 { display: flex; gap: 8px; align-items: center; flex-wrap: wrap; } .y-linha2 select { min-height: 40px; border-radius: 10px; border: 1px solid var(--line); background: var(--bg); color: var(--ink); font: inherit; font-size: 15px; padding: 4px 8px; max-width: 60%; }",
    ".y-corpo { flex: 1; min-height: 0; overflow-y: auto; overscroll-behavior: contain; padding: 12px 16px calc(24px + env(safe-area-inset-bottom)); display: grid; gap: 10px; align-content: start; }",
    ".y-conta { margin: 0; font-size: 14px; color: var(--muted); }",
    ".y-des { background: var(--surface); border: 1px solid var(--line); border-radius: 14px; padding: 12px; display: grid; gap: 8px; }",
    ".y-des h3 { margin: 0; font-size: 17px; } .y-des p { margin: 0; font-size: 14px; color: var(--muted); }",
    ".y-dl { display: flex; align-items: center; gap: 8px; min-height: 40px; border-bottom: 1px solid var(--line); font-size: 15px; } .y-dl:last-of-type { border-bottom: 0; }",
    ".y-dl b { flex: 1; min-width: 0; } .y-dl .y-ok { color: #1f9d55; font-weight: 700; font-size: 14px; } .y-dl .y-nao { color: var(--muted); font-size: 14px; }",
    ".y-dl button { flex: none; width: 36px; height: 36px; border-radius: 50%; border: 1px solid var(--line); background: none; color: var(--ink); cursor: pointer; }",
    ".y-add { display: flex; gap: 8px; } .y-add input { flex: 1; min-width: 0; min-height: 42px; padding: 6px 10px; border-radius: 10px; border: 1px solid var(--line); background: var(--bg); color: var(--ink); font: inherit; font-size: 16px; }",
    ".y-j { background: var(--surface); border: 1px solid var(--line); border-left: 6px solid var(--yc); border-radius: 14px; padding: 12px; display: grid; gap: 6px; content-visibility: auto; contain-intrinsic-size: auto 150px; }",
    ".y-j h4 { margin: 0; font-size: 17px; line-height: 1.25; } .y-j .y-de { margin: 0; font-size: 14px; color: var(--muted); }",
    ".y-sit { justify-self: start; font-size: 13px; font-weight: 700; padding: 3px 10px; border-radius: 999px; background: color-mix(in srgb, var(--yc) 18%, transparent); color: var(--ink); border: 1px solid var(--yc); }",
    ".y-x2 { margin: 0; font-size: 14px; color: #b25e00; font-weight: 600; }",
    ".y-bts { display: flex; gap: 8px; flex-wrap: wrap; } .y-bts .btn, .y-bts a.btn { min-height: 42px; font-size: 14px; text-decoration: none; display: inline-flex; align-items: center; }",
    ".y-bts .y-q[aria-pressed=\"true\"] { background: #ffd23f; color: #1a1a1a; border-color: #ffd23f; }",
    ".y-vazio { color: var(--muted); font-size: 15px; }",
    // 02/12: grade de capas e ficha do port
    ".y-grade { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 14px 10px; }",
    "@media (min-width: 700px) { .y-grade { grid-template-columns: repeat(auto-fill, minmax(150px, 1fr)); } }",
    ".y-card { display: grid; gap: 4px; align-content: start; padding: 0; border: 0; background: none; color: var(--ink); text-align: left; font: inherit; cursor: pointer; min-width: 0; }",
    ".y-capa { position: relative; display: block; aspect-ratio: 3 / 4; border-radius: 10px; overflow: hidden; background: var(--surface); border: 1px solid var(--line); }",
    ".y-capa img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; z-index: 1; }",
    ".y-ini { position: absolute; inset: 0; display: grid; place-items: center; font-size: 28px; font-weight: 800; color: var(--muted); }",
    ".y-pt { position: absolute; left: 6px; top: 6px; z-index: 2; width: 28px; height: 28px; border-radius: 50%; display: grid; place-items: center; font-size: 14px; background: rgba(255,255,255,.92); box-shadow: 0 0 0 2px var(--yc); }",
    ".y-qq { position: absolute; right: 6px; top: 6px; z-index: 2; width: 28px; height: 28px; border-radius: 50%; display: grid; place-items: center; background: #ffd23f; color: #1a1a1a; font-size: 16px; }",
    ".y-nome { font-size: 13.5px; font-weight: 700; line-height: 1.25; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }",
    ".y-plat { font-size: 12px; color: var(--muted); }",
    ".y-card:hover .y-capa, .y-card:focus-visible .y-capa { outline: 3px solid var(--accent); }",
    ".y-volta { justify-self: start; min-height: 44px; }",
    ".y-ficha { display: grid; grid-template-columns: minmax(110px, 38%) 1fr; gap: 14px; align-items: start; }",
    ".y-capa-g { border-left: 5px solid var(--yc); }",
    ".y-fi { display: grid; gap: 6px; } .y-fi h3 { margin: 0; font-size: 21px; line-height: 1.2; }",
    ".y-desc { background: var(--surface); border: 1px solid var(--line); border-radius: 14px; padding: 12px; display: grid; gap: 6px; }",
    ".y-desc h4 { margin: 0; font-size: 13px; text-transform: uppercase; letter-spacing: .05em; color: var(--muted); } .y-desc p { margin: 0; line-height: 1.55; font-size: 15px; } .y-desc small { color: var(--muted); }"
  ].join("\n");
  document.head.appendChild(css);

  // ---------- tela ----------
  var dlg = document.createElement("dialog");
  dlg.id = "y-dlg"; dlg.setAttribute("aria-labelledby", "y-tit");
  dlg.innerHTML = '<div class="y-cab"><div class="y-topo"><h2 id="y-tit">🔧 Jogos com port para o Switch</h2><button type="button" class="y-x" data-y-fecha aria-label="Fechar">✕</button></div>' +
    '<p class="y-info" id="y-info">Carregando…</p>' +
    '<input class="y-busca" id="y-busca" type="search" placeholder="Buscar jogo (ex.: Deadpool, Zomboid)" autocomplete="off">' +
    '<div class="y-chips" id="y-chips" role="group" aria-label="Situação do port"></div>' +
    '<div class="y-linha2"><select id="y-plat" aria-label="Plataforma de origem"></select><button type="button" class="btn" id="y-so" aria-pressed="false">★ Só os que eu quero</button></div></div>' +
    '<div class="y-corpo" id="y-corpo"></div>';
  document.body.appendChild(dlg);
  var corpo = dlg.querySelector("#y-corpo");

  function dataBR(d) { if (!d) return ""; var p = d.split("-"); return p.length === 3 ? p[2] + "/" + p[1] + "/" + p[0] : d; }
  function temPort(nome) {
    var k = norm(nome); if (!k || !dados) return null;
    return dados.jogos.find(function (j) { return j.k === k || (k.length >= 5 && (j.k.indexOf(k) === 0 || k.indexOf(j.k) === 0 && j.k.length >= 5)); }) || null;
  }
  function filtrados() {
    var q = norm(f.q);
    return dados.jogos.filter(function (j) {
      if (f.s && j.s !== f.s) return false;
      if (f.p && j.p !== f.p) return false;
      if (f.so && !quero.has(j.n)) return false;
      if (q && j.k.indexOf(q) < 0) return false;
      return true;
    }).sort(function (a, b) {
      return (quero.has(b.n) - quero.has(a.n)) || (ORDEM[a.s] - ORDEM[b.s]) || (b.d || "").localeCompare(a.d || "") || a.n.localeCompare(b.n);
    });
  }
  function desenharFiltros() {
    var cont = {}; dados.jogos.forEach(function (j) { cont[j.s] = (cont[j.s] || 0) + 1; });
    dlg.querySelector("#y-chips").innerHTML = [["", "Todos", dados.jogos.length]].concat(Object.keys(SIT).map(function (s) { return [s, SIT[s][0] + " " + SIT[s][1].split(" (")[0], cont[s] || 0]; }))
      .map(function (x) { return '<button type="button" class="btn" data-y-s="' + x[0] + '" aria-pressed="' + (f.s === x[0]) + '">' + esc(x[1]) + " " + x[2] + "</button>"; }).join("");
    var pc = {}; dados.jogos.forEach(function (j) { pc[j.p] = (pc[j.p] || 0) + 1; });
    var ps = Object.keys(pc).sort(function (a, b) { return pc[b] - pc[a] || a.localeCompare(b); });
    dlg.querySelector("#y-plat").innerHTML = '<option value="">Veio de: qualquer plataforma</option>' + ps.map(function (p) { return '<option value="' + esc(p) + '"' + (f.p === p ? " selected" : "") + ">" + esc(p) + " (" + pc[p] + ")</option>"; }).join("");
    dlg.querySelector("#y-so").setAttribute("aria-pressed", f.so);
    dlg.querySelector("#y-so").textContent = "★ Só os que eu quero (" + quero.size + ")";
  }
  function desenhar() {
    if (!dados) return;
    desenharFiltros();
    var est = mapaEstante(), lista = filtrados();
    var h = '<section class="y-des" aria-labelledby="y-des-t"><h3 id="y-des-t">📝 Quero que ganhe port</h3><p>Escreva o nome de um jogo. Quando ele aparecer na lista de ports, aparece ✅ aqui.</p>' +
      desejos.map(function (d, i) { var j = temPort(d); return '<div class="y-dl"><b>' + esc(d) + "</b>" + (j ? '<span class="y-ok">✅ Tem port: ' + esc(SIT[j.s][1].split(" (")[0].toLowerCase()) + "</span>" : '<span class="y-nao">Ainda não tem</span>') +
        '<button type="button" data-y-tira="' + i + '" aria-label="Tirar ' + esc(d) + ' da lista">✕</button></div>'; }).join("") +
      '<form class="y-add" id="y-add"><input id="y-novo" type="text" placeholder="Nome do jogo" autocomplete="off" aria-label="Jogo que eu quero que ganhe port"><button type="submit" class="btn">Adicionar</button></form></section>';
    h += '<p class="y-conta">' + lista.length + (lista.length === 1 ? " jogo" : " jogos") + " · toque na capa para ver o jogo</p>";
    // 02/12 (pedido dele): grade de capas como os outros jogos da Estante; tocar abre a ficha do port
    h += lista.length ? '<div class="y-grade">' + lista.map(function (j) {
      var st = SIT[j.s] || SIT.comeco, q = quero.has(j.n);
      return '<button type="button" class="y-card" data-y-ver="' + esc(j.n) + '"><span class="y-capa">' + capaHTML(j, 300) +
        '<span class="y-pt" style="--yc:' + st[2] + '" title="' + esc(st[1]) + '">' + st[0] + "</span>" + (q ? '<span class="y-qq" aria-label="Quero">★</span>' : "") + "</span>" +
        '<span class="y-nome">' + esc(j.n) + '</span><span class="y-plat">' + esc(j.p) + "</span></button>";
    }).join("") + "</div>" : '<p class="y-vazio">Nenhum jogo com esses filtros.</p>';
    corpo.innerHTML = h;
  }
  // capa: caixa do jogo (LaunchBox); sem caixa, uma foto do jogo; sem nada, as iniciais
  function capaHTML(j, w) {
    if (j.c) return '<img alt="" loading="lazy" referrerpolicy="no-referrer" class="' + (j.cf ? "cf" : "") + '" src="https://wsrv.nl/?url=images.launchbox-app.com/' + encodeURIComponent(j.c) + "&w=" + w + '&output=webp" onerror="this.remove()">' +
      '<span class="y-ini">' + esc(j.n.replace(/[^A-Za-z0-9 ]/g, "").split(" ").filter(Boolean).slice(0, 2).map(function (p) { return p[0]; }).join("")) + "</span>";
    return '<span class="y-ini">' + esc(j.n.replace(/[^A-Za-z0-9 ]/g, "").split(" ").filter(Boolean).slice(0, 2).map(function (p) { return p[0]; }).join("")) + "</span>";
  }
  // ficha de um port (dentro da mesma tela): capa grande, descrição em português e os botões
  var fichaN = null, rolagem = 0;
  function desenharFicha() {
    var j = dados.jogos.find(function (x) { return x.n === fichaN; }); if (!j) { fichaN = null; desenhar(); return; }
    var st = SIT[j.s] || SIT.comeco, id = mapaEstante().get(j.k), q = quero.has(j.n);
    corpo.innerHTML = '<button type="button" class="btn y-volta" data-y-volta>← Voltar à lista</button>' +
      '<article class="y-ficha" style="--yc:' + st[2] + '"><span class="y-capa y-capa-g">' + capaHTML(j, 600) + "</span>" +
      '<div class="y-fi"><h3>' + esc(j.n) + "</h3>" +
      '<p class="y-de">' + esc([j.p, j.a].filter(Boolean).join(" · ")) + "</p>" +
      '<span class="y-sit">' + st[0] + " " + esc(st[1]) + "</span>" +
      '<p class="y-de">' + esc(j.t) + (j.v ? " · versão " + esc(j.v) : "") + (j.d ? " · " + esc(dataBR(j.d)) : "") + "</p></div></article>" +
      (j.x ? '<p class="y-x2">⚠️ ' + esc(j.x) + "</p>" : "") +
      (j.ds ? '<section class="y-desc"><h4>O que é</h4><p>' + esc(j.ds) + '</p><small>Descrição traduzida automaticamente.</small></section>' : "") +
      '<p class="y-de">Port feito por fã: precisa do Switch desbloqueado e dos arquivos do jogo original. Como instalar: na página do projeto.</p>' +
      '<div class="y-bts"><button type="button" class="btn y-q" data-y-q="' + esc(j.n) + '" aria-pressed="' + q + '">' + (q ? "★ Quero" : "☆ Quero") + "</button>" +
      (id ? '<button type="button" class="btn" data-y-ficha="' + esc(id) + '">Ver na estante</button>' : "") +
      '<a class="btn" href="' + esc(j.u) + '" target="_blank" rel="noopener">Página do projeto ↗</a></div>';
    corpo.scrollTop = 0;
  }
  function redesenhar() { if (fichaN) desenharFicha(); else desenhar(); }
  function abrir() {
    if (!dlg.open) dlg.showModal();
    dlg.querySelector("#y-busca").value = f.q || "";
    carregar().then(function (d) {
      dlg.querySelector("#y-info").textContent = "Feitos por fãs, de graça. Precisam do Switch desbloqueado e dos arquivos do jogo original (você copia do seu jogo). " + d.jogos.length + " jogos · lista de " + dataBR(d.atual) + ".";
      desenhar();
    }, function () { dlg.querySelector("#y-info").textContent = "Não deu para carregar a lista (sem internet?). Tente de novo."; });
  }
  function salvarF() { gravar(KF, {s: f.s, p: f.p, q: f.q, so: f.so}); }
  dlg.addEventListener("click", function (e) {
    var t = e.target.closest ? e.target.closest("button") : null;
    if (e.target === dlg) { dlg.close(); return; }
    if (!t) return;
    if (t.hasAttribute("data-y-fecha")) { dlg.close(); return; }
    if (t.hasAttribute("data-y-s")) { f.s = t.getAttribute("data-y-s"); salvarF(); desenhar(); return; }
    if (t.id === "y-so") { f.so = !f.so; salvarF(); desenhar(); return; }
    if (t.hasAttribute("data-y-ver")) { rolagem = corpo.scrollTop; fichaN = t.getAttribute("data-y-ver"); desenharFicha(); return; }
    if (t.hasAttribute("data-y-volta")) { fichaN = null; desenhar(); corpo.scrollTop = rolagem; return; }
    if (t.hasAttribute("data-y-q")) { var n = t.getAttribute("data-y-q"); if (quero.has(n)) quero.delete(n); else quero.add(n); gravar(KQ, Array.from(quero)); redesenhar(); return; }
    if (t.hasAttribute("data-y-tira")) { desejos.splice(+t.getAttribute("data-y-tira"), 1); gravar(KD, desejos); desenhar(); return; }
    if (t.hasAttribute("data-y-ficha")) { var id = t.getAttribute("data-y-ficha"); dlg.close(); if (typeof abrirFicha === "function") abrirFicha(id); return; }
  });
  dlg.addEventListener("submit", function (e) {
    if (e.target.id !== "y-add") return;
    e.preventDefault();
    var v = dlg.querySelector("#y-novo").value.trim().slice(0, 80);
    if (v && desejos.indexOf(v) < 0) { desejos.push(v); gravar(KD, desejos); }
    desenhar();
  });
  dlg.addEventListener("close", function () { fichaN = null; });
  dlg.addEventListener("change", function (e) { if (e.target.id === "y-plat") { f.p = e.target.value; salvarF(); desenhar(); } });
  var bt = null;
  dlg.addEventListener("input", function (e) {
    if (e.target.id !== "y-busca") return;
    clearTimeout(bt); var v = e.target.value; bt = setTimeout(function () { f.q = v; salvarF(); desenhar(); }, 250);
  });

  // ---------- botão no topo, junto dos outros ----------
  (function () {
    var caixa = document.getElementById("p-pac"); if (!caixa || document.getElementById("y-abrir")) return;
    var b = document.createElement("button");
    b.type = "button"; b.className = "btn y-abrir"; b.id = "y-abrir"; b.textContent = "🔧 Ports";
    b.setAttribute("aria-haspopup", "dialog"); b.title = "Jogos que ganharam port feito por fã para o Switch";
    b.addEventListener("click", abrir);
    var ha = document.getElementById("k-abrir") || document.getElementById("t-abrir");
    if (ha && ha.parentNode === caixa) ha.insertAdjacentElement("afterend", b); else caixa.appendChild(b);
  })();
  window.Y_abrir = abrir;
})();

