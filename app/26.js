/* mod_E_espaco.js — 💾 Espaço no Switch (26/11/2026, noite)
   Mostra o espaço REAL do cartão, lido no Switch (dados/espaco.json, embutido pelo montar_app.py no lugar de E_ESPACO),
   quanto somam os jogos marcados pra instalar que ainda não estão no Switch e quanto falta tirar pra manter a folga.
   Os tamanhos com gr:1 nos dados foram medidos de verdade (jogo + update + DLC); os outros vêm da eShop (só o jogo base). */
(function () {
  "use strict";
  var E = {"quando": "26/11/2026 19:17", "total": 230.2, "livre": 199.0, "folga": 30, "inst": [{"id": "c01002af021c28", "n": "Nova Hearts", "gb": 2.62}, {"id": "c01002c802640e", "n": "Dark Quest Remastered", "gb": 0.49}, {"id": "hades", "n": "Hades", "gb": 5.76}, {"id": "botw", "n": "The Legend of Zelda Breath of the Wild", "gb": 15.7}, {"id": "ddk1", "n": "Darkest Dungeon", "gb": 5.34}, {"id": "c0100b6800b5c8", "n": "Graveyard Keeper", "gb": 0.86}], "instGB": 30.8};
  if (!E || typeof DATA === "undefined") return;
  var FOLGA = E.folga || 30;

  var css = [
    "#e-dlg { width: min(640px, 100vw); max-height: 92dvh; padding: 0; border: 1px solid var(--line); border-radius: 14px; background: var(--bg); color: var(--ink); }",
    "#e-dlg::backdrop { background: rgba(0,0,0,.45); }",
    "@media (max-width: 699px) { #e-dlg { width: 100vw; height: 100dvh; max-height: 100dvh; max-width: 100vw; border-radius: 0; margin: 0; } }",
    "#e-dlg[open] { display: flex; flex-direction: column; overflow: hidden; }",
    ".e-corpo { flex: 1 1 auto; min-height: 0; overflow-y: auto; overscroll-behavior: contain; }",
    ".e-cab { flex: none; display: flex; align-items: center; justify-content: space-between; gap: 8px; padding: 12px 16px; background: var(--bg); border-bottom: 1px solid var(--line); }",
    ".e-cab h2 { margin: 0; font-size: 19px; }",
    ".e-corpo { padding: 12px 16px 24px; display: grid; gap: 14px; }",
    ".e-quando { margin: 0; color: var(--muted); font-size: 13px; }",
    ".e-trilho { height: 14px; border-radius: 999px; background: var(--surface); border: 1px solid var(--line); overflow: hidden; display: flex; }",
    ".e-trilho span { display: block; height: 100%; }",
    ".e-oc { background: var(--accent); } .e-nv { background: var(--warn); } .e-fg { background: repeating-linear-gradient(45deg, var(--line) 0 4px, transparent 4px 8px); }",
    ".e-leg { display: flex; flex-wrap: wrap; gap: 4px 14px; margin: 6px 0 0; font-size: 13px; color: var(--muted); }",
    ".e-leg i { display: inline-block; width: 10px; height: 10px; border-radius: 3px; margin-right: 5px; vertical-align: -1px; }",
    ".e-num { margin: 0; display: grid; grid-template-columns: 1fr auto; gap: 6px 12px; font-size: 15px; }",
    ".e-num dt { color: var(--ink); } .e-num dd { margin: 0; font-weight: 700; text-align: right; white-space: nowrap; }",
    ".e-veredito { margin: 0; padding: 12px 14px; border-radius: 12px; font-weight: 600; line-height: 1.4; }",
    ".e-veredito.ok { background: var(--pt-bg); color: var(--pt); } .e-veredito.nao { background: var(--veto-bg); color: var(--veto); }",
    ".e-sub { margin: 4px 0 0; font-size: 16px; }",
    ".e-lista { list-style: none; margin: 0; padding: 0; display: grid; gap: 6px; }",
    ".e-lista li { display: grid; grid-template-columns: 1fr auto auto auto; align-items: center; gap: 8px; padding: 6px 0; border-bottom: 1px solid var(--line); }",
    ".e-lista .e-n { min-width: 0; overflow-wrap: anywhere; }",
    ".e-lista .e-g { font-weight: 700; white-space: nowrap; }",
    ".e-lista .e-g small { font-weight: 400; color: var(--muted); }",
    ".e-lista button { font: inherit; font-size: 13px; min-height: 36px; padding: 0 10px; border-radius: 999px; border: 1px solid var(--line); background: var(--surface); color: var(--ink); cursor: pointer; }",
    ".e-lista li.e-tirado { opacity: .45; }",
    ".e-nota { margin: 0; font-size: 13px; color: var(--muted); line-height: 1.45; }",
    ".e-abrir { white-space: nowrap; }"
  ].join("\n");
  var st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);

  function n1(x) { return (Math.round(x * 10) / 10).toLocaleString("pt-BR", {maximumFractionDigits: 1}); }
  function gb(x) { return n1(x) + " GB"; }
  function escE(s) { return String(s).replace(/[&<>"]/g, function (c) { return {"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;"}[c]; }); }
  function mapa() { var m = new Map(); DATA.forEach(function (g) { m.set(g.id, g); }); return m; }
  var instIds = new Set((E.inst || []).map(function (x) { return x.id; }).filter(Boolean));
  var tirados = new Set();   // desmarcados nesta tela (continuam na lista, apagadinhos, pra desfazer)

  function calcular() {
    var M = mapa(), falta = [];
    state.sel.forEach(function (id) {
      var g = M.get(id);
      if (g && g.g != null && g.s !== "veto" && g.s !== "espera" && !instIds.has(id)) falta.push(g);
    });
    tirados.forEach(function (id) { var g = M.get(id); if (g && !state.sel.has(id) && falta.indexOf(g) < 0) falta.push(g); });
    falta.sort(function (a, b) { return b.g - a.g; });
    var soma = 0; falta.forEach(function (g) { if (state.sel.has(g.id)) soma += g.g; });
    return {falta: falta, soma: soma, livreDepois: E.livre - soma, sobra: E.livre - soma - FOLGA};
  }

  var dlg = document.createElement("dialog");
  dlg.id = "e-dlg"; dlg.setAttribute("aria-labelledby", "e-tit");
  dlg.innerHTML = '<div class="e-cab"><h2 id="e-tit">💾 Espaço no Switch</h2><button type="button" class="p-x" data-e-fechar aria-label="Fechar">✕</button></div><div class="e-corpo"></div>';
  document.body.appendChild(dlg);
  var corpo = dlg.querySelector(".e-corpo");

  function render() {
    var r = calcular(), T = E.total, ocup = T - E.livre;
    var pOc = Math.min(100, ocup / T * 100), pNv = Math.max(0, Math.min(100 - pOc, r.soma / T * 100)), pFg = Math.max(0, Math.min(100 - pOc - pNv, FOLGA / T * 100));
    var h = '<p class="e-quando">Lido no Switch em ' + escE(E.quando) + ".</p>";
    h += '<div><div class="e-trilho" role="img" aria-label="Cartão: ' + gb(ocup) + " ocupados, " + gb(r.soma) + " dos marcados que faltam, " + gb(FOLGA) + ' de folga">' +
      '<span class="e-oc" style="width:' + pOc + '%"></span><span class="e-nv" style="width:' + pNv + '%"></span><span class="e-fg" style="width:' + pFg + '%"></span></div>' +
      '<p class="e-leg"><span><i class="e-oc"></i>Já ocupado</span><span><i class="e-nv"></i>Marcados que faltam</span><span><i class="e-fg"></i>Folga</span></p></div>';
    h += '<dl class="e-num">' +
      "<dt>Cartão (o que o Switch mostra)</dt><dd>" + gb(T) + "</dd>" +
      "<dt>Livre agora</dt><dd>" + gb(E.livre) + "</dd>" +
      "<dt>Jogos no Switch</dt><dd>" + (E.inst || []).length + " · " + gb(E.instGB || 0) + "</dd>" +
      "<dt>Marcados pra instalar que ainda faltam</dt><dd>" + r.falta.filter(function (g) { return state.sel.has(g.id); }).length + " · " + gb(r.soma) + "</dd>" +
      "<dt>Folga pra deixar livre</dt><dd>" + gb(FOLGA) + "</dd></dl>";
    h += r.sobra >= 0
      ? '<p class="e-veredito ok">✅ Cabem todos. Depois de instalar, o cartão fica com ' + gb(r.livreDepois) + " livres (" + gb(r.sobra) + " além da folga).</p>"
      : '<p class="e-veredito nao">⚠️ Pra caber deixando ' + gb(FOLGA) + " livres, tire uns <strong>" + gb(-r.sobra) + "</strong> dos marcados." +
        (r.livreDepois >= 0 ? " (Caber, cabe: sobrariam só " + gb(r.livreDepois) + ".)" : " Do jeito que está, passa " + gb(-r.livreDepois) + " do cartão.") + "</p>";
    h += '<h3 class="e-sub">Marcados que faltam, do maior pro menor</h3><ul class="e-lista">';
    if (!r.falta.length) h += '<li><span class="e-n">Nenhum: tudo o que você marcou já está no Switch.</span></li>';
    r.falta.forEach(function (g) {
      var fora = !state.sel.has(g.id);
      h += '<li' + (fora ? ' class="e-tirado"' : "") + '><span class="e-n">' + escE(g.n) + '</span><span class="e-g">' + gb(g.g) + (g.gr ? " <small>✓</small>" : " <small>≈</small>") + "</span>" +
        '<button type="button" data-e-ver="' + escE(g.id) + '">Ver</button>' +
        '<button type="button" data-e-tirar="' + escE(g.id) + '">' + (fora ? "Voltar" : "Tirar") + "</button></li>";
    });
    h += "</ul>";
    if ((E.inst || []).length) {
      h += '<details><summary class="e-sub">No Switch agora (' + E.inst.length + ")</summary><ul class=\"e-lista\">";
      E.inst.slice().sort(function (a, b) { return b.gb - a.gb; }).forEach(function (x) {
        h += '<li><span class="e-n">' + escE(x.n) + '</span><span class="e-g">' + gb(x.gb) + "</span><span></span>" +
          (x.id ? '<button type="button" data-e-ver="' + escE(x.id) + '">Ver</button>' : "<span></span>") + "</li>";
      });
      h += "</ul></details>";
    }
    h += '<p class="e-nota">✓ = tamanho medido no Switch (jogo + update + DLC). ≈ = tamanho da eShop, só o jogo base: o update costuma somar um pouco. ' +
      "A folga de " + FOLGA + " GB é pro sistema, updates e capturas não lotarem o cartão. O espaço livre é o do dia da medida: pra atualizar, é só pedir pra ler o Switch de novo. " +
      '"Tirar" desmarca o "quero instalar" (a estrela ☆ continua).</p>';
    corpo.innerHTML = h;
  }

  function abrir() { render(); if (!dlg.open) dlg.showModal(); }
  dlg.addEventListener("click", function (e) {
    var t = e.target;
    if (t === dlg || t.closest("[data-e-fechar]")) { dlg.close(); return; }
    var v = t.closest("[data-e-ver]"); if (v && typeof abrirFicha === "function") { abrirFicha(v.dataset.eVer); return; }
    var x = t.closest("[data-e-tirar]");
    if (x) {
      var id = x.dataset.eTirar;
      if (state.sel.has(id)) { state.sel.delete(id); tirados.add(id); } else state.sel.add(id);
      try { save(); } catch (er) {}
      try { if (typeof renderMeter === "function") renderMeter(); } catch (er) {}
      var y = corpo.scrollTop; render(); corpo.scrollTop = y;
    }
  });
  dlg.addEventListener("close", function () { tirados.clear(); var b = document.getElementById("e-abrir"); if (b) try { b.focus({preventScroll: true}); } catch (er) {} });
  document.addEventListener("estante-catalogo", function () { if (dlg.open) render(); });

  function botao() {
    if (document.getElementById("e-abrir")) return;
    var caixa = document.getElementById("p-pac");
    if (!caixa) return;
    var b = document.createElement("button");
    b.type = "button"; b.className = "btn e-abrir"; b.id = "e-abrir"; b.textContent = "💾 Espaço no Switch";
    b.setAttribute("aria-haspopup", "dialog");
    b.addEventListener("click", abrir);
    caixa.insertBefore(b, caixa.firstChild);
  }
  botao();
  window.E_abrir = abrir;
  window.E_calcular = calcular;
})();

