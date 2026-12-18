/* mod_Z_18.js */
// 18/12/2026: "🔞 +18": jogos que saíram CORTADOS no Switch (versão para todas as idades) e têm a versão +18 completa no PC.
// Pedido dele: escolher um para o mod que devolve as cenas no Switch. Dados: VNDB (dados/_jogos18_18_12/fazer.py -> jogos18.json).
// Os que também estão na Estante ganham o campo j18 (filtro "🔞 Tem versão +18" no mod_L) e o botão "Ver na estante".
// Votos 😍 Quero / 🤔 Talvez / 👎 Não: ficam no aparelho e vão sozinhos pelo ntfy (ler com _site_jogos18\ler_escolha.py).
(function () {
  "use strict";
  if (typeof DATA === "undefined") return;
  var TOPICO = "jogos18-68b2f71a45c86dde";
  var KV = KEY + "-Z-voto", KF = KEY + "-Z-filtro";
  function ler(k, p) { try { var v = JSON.parse(localStorage.getItem(k) || "null"); return v == null ? p : v; } catch (e) { return p; } }
  function gravar(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return {"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"}[c]; }); }
  function norm(s) { return String(s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]/g, ""); }
  var voto = ler(KV, {});
  var f = Object.assign({liga: ["fit1"], q: "", o: "votos"}, ler(KF, {}));
  var PESADO = ["violência sexual", "traição (NTR)", "incesto", "tortura", "violência forte", "hipnose", "controle da mente", "escravidão sexual", "corrupção de personagem"];
  var CHIPS = [["fit1", "⭐ Combina com você"], ["fit2", "🌟 Combina muito"], ["est", "📚 Já na Estante"], ["en", "💬 Switch com inglês"], ["facil", "🟢 Mod fácil"],
    ["enof", "✅ +18 oficial em inglês"], ["semav", "🚫 Sem avisos pesados"], ["semresp", "❔ Sem resposta"], ["quero", "😍 Só os que eu quero"]];
  var DIF = {facil: ["🟢", "Mod fácil", "#1f9d55"], medio: ["🟡", "Mod: não sei", "#c98a00"], dificil: ["🔴", "Mod difícil", "#c0392b"]};
  var FIT = ["", "⭐", "🌟"];
  var VOTO = {q: "😍", t: "🤔", n: "👎"};
  var dados = null, carregando = null;
  function carregar() {
    if (dados) return Promise.resolve(dados);
    if (!carregando) carregando = fetch("jogos18.json?d=" + new Date().toISOString().slice(0, 10)).then(function (r) {
      if (!r.ok) throw new Error("HTTP " + r.status); return r.json();
    }).then(function (d) { dados = d; d.jogos.forEach(function (j) { j.k = norm(j.nome); }); return d; }, function (e) { carregando = null; throw e; });
    return carregando;
  }

  var css = document.createElement("style");
  css.textContent = [
    "#z-dlg { padding: 0; border: 0; border-radius: 16px; width: min(860px, calc(100vw - 24px)); max-width: none; height: calc(100dvh - 24px); max-height: calc(100dvh - 24px);",
    "  background: var(--bg); color: var(--ink); box-shadow: 0 20px 60px rgba(0,0,0,.35); overflow: hidden; display: flex; flex-direction: column; box-sizing: border-box; }",
    "#z-dlg:not([open]) { display: none; }",
    "@media (max-width: 699px) { #z-dlg { width: 100vw; height: 100dvh; max-height: 100dvh; border-radius: 0; margin: 0; } }",
    ".z-chips { flex-wrap: wrap; overflow: visible; }",
    ".z-fit { position: absolute; left: 6px; top: 6px; z-index: 2; min-width: 28px; height: 28px; border-radius: 14px; display: grid; place-items: center; font-size: 15px; background: rgba(255,255,255,.92); }",
    ".z-vt { position: absolute; right: 6px; top: 6px; z-index: 2; width: 30px; height: 30px; border-radius: 50%; display: grid; place-items: center; font-size: 17px; background: rgba(255,255,255,.92); }",
    ".z-tags { display: flex; flex-wrap: wrap; gap: 5px; } .z-tags span { font-size: 13px; background: var(--surface); border: 1px solid var(--line); border-radius: 999px; padding: 2px 9px; }",
    ".z-av { margin: 0; font-size: 14px; color: #b23b3b; font-weight: 600; }",
    ".z-votos { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; } .z-votos .btn { min-height: 48px; font-size: 16px; justify-content: center; }",
    ".z-votos .btn[aria-pressed=\"true\"] { background: var(--accent); color: var(--accent-ink); border-color: var(--accent); }",
    ".card-z.z-nao { opacity: .45; }",
    ".z-env { position: sticky; bottom: 0; justify-self: end; min-height: 46px; font-weight: 700; box-shadow: 0 4px 14px rgba(0,0,0,.25); }"
  ].join("\n");
  document.head.appendChild(css);

  var dlg = document.createElement("dialog");
  dlg.id = "z-dlg"; dlg.setAttribute("aria-labelledby", "z-tit");
  dlg.innerHTML = '<div class="y-cab"><div class="y-topo"><h2 id="z-tit">🔞 Jogos +18 para tirar a censura</h2><button type="button" class="y-x" data-z-fecha aria-label="Fechar">✕</button></div>' +
    '<p class="y-info" id="z-info">Carregando…</p>' +
    '<input class="y-busca" id="z-busca" type="search" placeholder="Buscar jogo (ex.: Fate, Aokana)" autocomplete="off">' +
    '<div class="y-chips z-chips" id="z-chips" role="group" aria-label="Filtros"></div>' +
    '<div class="y-linha2"><select id="z-ord" aria-label="Ordem"><option value="votos">🔥 Mais famosos</option><option value="nota">⭐ Maior nota</option><option value="ano">📅 Mais novos</option><option value="horas">⏳ Mais longos</option></select><span class="y-conta" id="z-conta"></span></div></div>' +
    '<div class="y-corpo" id="z-corpo"></div>';
  document.body.appendChild(dlg);
  var corpo = dlg.querySelector("#z-corpo");

  function liga(c) { return f.liga.indexOf(c) >= 0; }
  function passa(j) {
    if (liga("fit1") && j.fit < 1) return false;
    if (liga("fit2") && j.fit < 2) return false;
    if (liga("est") && !j.g) return false;
    if (liga("en") && !j.swen) return false;
    if (liga("facil") && j.dif !== "facil") return false;
    if (liga("enof") && j.fonte !== "oficial") return false;
    if (liga("semav") && j.av.some(function (a) { return PESADO.indexOf(a) >= 0; })) return false;
    if (liga("semresp") && voto[j.id]) return false;
    if (liga("quero") && voto[j.id] !== "q") return false;
    var q = norm(f.q); if (q && j.k.indexOf(q) < 0) return false;
    return true;
  }
  function filtrados() {
    var o = f.o;
    return dados.jogos.filter(passa).sort(function (a, b) { return o === "ano" ? (+b.ano || 0) - (+a.ano || 0) : (b[o] || 0) - (a[o] || 0); });
  }
  function muda(j) {
    if (j.gen.indexOf("🔞 Foco nas cenas") >= 0) return "O jogo gira em torno das cenas íntimas, então o Switch cortou bastante coisa.";
    if (j.gen.indexOf("🔞 Poucas cenas") >= 0) return "Tem poucas cenas íntimas; o corte no Switch é pequeno e a história fica igual.";
    return "No Switch a cena íntima corta direto para o dia seguinte; no PC a cena existe, com imagens próprias.";
  }
  function desenhar() {
    if (!dados) return;
    dlg.querySelector("#z-chips").innerHTML = CHIPS.map(function (c) { return '<button type="button" class="btn" data-z-c="' + c[0] + '" aria-pressed="' + liga(c[0]) + '">' + esc(c[1]) + "</button>"; }).join("");
    dlg.querySelector("#z-ord").value = f.o;
    var lista = filtrados(), vs = Object.keys(voto).map(function (k) { return voto[k]; });
    dlg.querySelector("#z-conta").textContent = lista.length + " de " + dados.jogos.length + " · 😍 " + vs.filter(function (x) { return x === "q"; }).length + " · 🤔 " + vs.filter(function (x) { return x === "t"; }).length + " · 👎 " + vs.filter(function (x) { return x === "n"; }).length;
    var h = lista.length ? '<div class="y-grade">' + lista.map(function (j) {
      var d = DIF[j.dif] || DIF.medio, v = voto[j.id];
      return '<button type="button" class="y-card card-z' + (v === "n" ? " z-nao" : "") + '" data-z-ver="' + esc(j.id) + '"><span class="y-capa" style="--yc:' + d[2] + '"><img alt="" loading="lazy" src="' + esc(j.img) + '">' +
        (j.fit ? '<span class="z-fit">' + FIT[j.fit] + "</span>" : "") + (v ? '<span class="z-vt">' + VOTO[v] + "</span>" : "") + "</span>" +
        '<span class="y-nome">' + esc(j.nome) + '</span><span class="y-plat">⭐ ' + j.nota + " · " + d[0] + " " + esc(d[1].replace("Mod: ", "").replace("Mod ", "")) + "</span></button>";
    }).join("") + "</div>" : '<p class="y-vazio">Nenhum jogo com esses filtros.</p>';
    h += '<button type="button" class="btn z-env" data-z-enviar>📤 Enviar pra mim</button>';
    corpo.innerHTML = h;
  }
  var fichaN = null, rolagem = 0;
  function desenharFicha() {
    var j = dados.jogos.filter(function (x) { return x.id === fichaN; })[0]; if (!j) { fichaN = null; desenhar(); return; }
    var d = DIF[j.dif] || DIF.medio, v = voto[j.id];
    corpo.innerHTML = '<button type="button" class="btn y-volta" data-z-volta>← Voltar à lista</button>' +
      '<article class="y-ficha" style="--yc:' + d[2] + '"><span class="y-capa y-capa-g"><img alt="" src="' + esc(j.img) + '"></span>' +
      '<div class="y-fi"><h3>' + esc(j.nome) + "</h3>" +
      '<p class="y-de">📅 ' + esc(j.ano || "?") + " · ⭐ " + j.nota + " · ⏳ " + (j.horas ? "~" + j.horas + " h" : "?") + "</p>" +
      (j.fit ? '<span class="y-sit" style="--yc:#e0447c">' + (j.fit === 2 ? "🌟 Combina muito com você" : "⭐ Combina com você") + "</span>" : '<span class="y-sit" style="--yc:#7a7f8c">Não é bem o seu estilo</span>') +
      '<div class="z-tags">' + j.gen.map(function (g) { return "<span>" + esc(g) + "</span>"; }).join("") + "</div></div></article>" +
      '<section class="y-desc"><h4>🔁 O que muda</h4><p>' + esc(muda(j)) + "</p></section>" +
      '<section class="y-desc"><h4>🎮 Switch</h4><p>Idiomas: ' + esc(j.sw.join(", ") || "?") + "</p></section>" +
      '<section class="y-desc"><h4>🔞 Versão completa</h4><p>' + esc(j.ftx) + "</p></section>" +
      '<section class="y-desc"><h4>🛠️ Mod</h4><p>' + d[0] + " " + esc(j.dtx) + "</p></section>" +
      (j.av.length ? '<p class="z-av">⚠️ Tem: ' + esc(j.av.join(", ")) + "</p>" : "") +
      '<div class="z-votos">' + ["q", "t", "n"].map(function (k) { return '<button type="button" class="btn" data-z-v="' + k + '" aria-pressed="' + (v === k) + '">' + VOTO[k] + " " + {q: "Quero", t: "Talvez", n: "Não"}[k] + "</button>"; }).join("") + "</div>" +
      (j.g ? '<div class="y-bts"><button type="button" class="btn" data-z-ficha="' + esc(j.g) + '">📚 Ver na estante</button></div>' : '<p class="y-de">Só saiu no Switch do Japão: não está na Estante.</p>');
    corpo.scrollTop = 0;
  }
  var te = null;
  function enviar(auto) {
    clearTimeout(te);
    te = setTimeout(function () {
      fetch("https://ntfy.sh/" + TOPICO, {method: "POST", body: JSON.stringify({r: voto, quando: new Date().toISOString(), de: "estante"})}).then(function () {
        if (!auto) alert("✅ Enviado! O Claude já pode ler suas escolhas.");
      }, function () { if (!auto) alert("❌ Não deu para enviar agora (sem internet?). Tente de novo."); });
    }, auto ? 2500 : 0);
  }
  function abrir() {
    if (!dlg.open) dlg.showModal();
    dlg.querySelector("#z-busca").value = f.q || "";
    carregar().then(function (d) {
      var n = d.jogos.filter(function (j) { return j.g; }).length;
      dlg.querySelector("#z-info").textContent = "Saíram cortados no Switch (a cena íntima pula para depois) e têm a versão +18 completa no PC. " + d.jogos.length + " jogos; " + n + " também estão na Estante. Fora: heroínas com cara de criança, otome, robô gigante.";
      if (fichaN) desenharFicha(); else desenhar();
    }, function () { dlg.querySelector("#z-info").textContent = "Não deu para carregar a lista (sem internet?). Tente de novo."; });
  }
  function salvarF() { gravar(KF, {liga: f.liga, q: f.q, o: f.o}); }
  dlg.addEventListener("click", function (e) {
    if (e.target === dlg) { dlg.close(); return; }
    var t = e.target.closest ? e.target.closest("button") : null; if (!t) return;
    if (t.hasAttribute("data-z-fecha")) { dlg.close(); return; }
    if (t.hasAttribute("data-z-c")) { var c = t.getAttribute("data-z-c"), i = f.liga.indexOf(c); if (i >= 0) f.liga.splice(i, 1); else f.liga.push(c); salvarF(); desenhar(); return; }
    if (t.hasAttribute("data-z-ver")) { rolagem = corpo.scrollTop; fichaN = t.getAttribute("data-z-ver"); desenharFicha(); return; }
    if (t.hasAttribute("data-z-volta")) { fichaN = null; desenhar(); corpo.scrollTop = rolagem; return; }
    if (t.hasAttribute("data-z-v")) { var k = t.getAttribute("data-z-v"); if (voto[fichaN] === k) delete voto[fichaN]; else voto[fichaN] = k; gravar(KV, voto); desenharFicha(); enviar(true); return; }
    if (t.hasAttribute("data-z-enviar")) { enviar(false); return; }
    if (t.hasAttribute("data-z-ficha")) { var id = t.getAttribute("data-z-ficha"); dlg.close(); if (typeof abrirFicha === "function") abrirFicha(id); return; }
  });
  dlg.addEventListener("close", function () { fichaN = null; });
  dlg.addEventListener("change", function (e) { if (e.target.id === "z-ord") { f.o = e.target.value; salvarF(); desenhar(); } });
  var bt = null;
  dlg.addEventListener("input", function (e) {
    if (e.target.id !== "z-busca") return;
    clearTimeout(bt); var v = e.target.value; bt = setTimeout(function () { f.q = v; salvarF(); fichaN = null; desenhar(); }, 250);
  });
  (function () {
    var caixa = document.getElementById("p-pac"); if (!caixa || document.getElementById("z-abrir")) return;
    var b = document.createElement("button");
    b.type = "button"; b.className = "btn"; b.id = "z-abrir"; b.textContent = "🔞 +18";
    b.setAttribute("aria-haspopup", "dialog"); b.title = "Jogos cortados no Switch que têm versão +18 completa no PC";
    b.addEventListener("click", abrir);
    var ha = document.getElementById("y-abrir");
    if (ha && ha.parentNode === caixa) ha.insertAdjacentElement("afterend", b); else caixa.appendChild(b);
  })();
  window.Z_abrir = abrir;
})();

