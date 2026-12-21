/* Amor e Psicanálise — PWA: registro do service worker + convite de instalação */
(function () {
  if ("serviceWorker" in navigator) {
    window.addEventListener("load", function () {
      navigator.serviceWorker.register("/amorepsicanalise/sw.js").catch(function () {});
    });
  }
  var deferredPrompt = null;
  var standalone = window.matchMedia("(display-mode: standalone)").matches || window.navigator.standalone === true;
  var isIOS = /iphone|ipad|ipod/i.test(navigator.userAgent);
  var CHAVE = "ap-pwa-banner-dispensado-em";
  var COOLDOWN = 14 * 24 * 60 * 60 * 1000;
  var mostrado = false;

  function dispensado() {
    try { var t = Number(localStorage.getItem(CHAVE) || 0); return t > 0 && (Date.now() - t) < COOLDOWN; } catch (e) { return false; }
  }
  function registrarDispensa() { try { localStorage.setItem(CHAVE, String(Date.now())); } catch (e) {} }
  function banner() { return document.getElementById("ap-install-banner"); }
  function esconder() { var b = banner(); if (b) b.hidden = true; }
  function mostrar() {
    if (standalone || mostrado || dispensado()) return;
    var b = banner(); if (!b) return;
    if (!deferredPrompt) {
      var sub = document.getElementById("ap-install-sub");
      if (sub) sub.textContent = isIOS ? "Toque em Compartilhar e depois em Adicionar à Tela de Início." : "Toque no menu do navegador (⋮) e escolha Instalar aplicativo.";
      var bi = document.getElementById("ap-btn-instalar");
      if (bi) bi.hidden = true;
    }
    b.hidden = false;
    mostrado = true;
  }

  window.addEventListener("beforeinstallprompt", function (e) {
    e.preventDefault();
    deferredPrompt = e;
    agendar();
  });
  document.addEventListener("click", function (e) {
    if (!e.target) return;
    if (e.target.id === "ap-btn-instalar" && deferredPrompt) {
      deferredPrompt.prompt();
      deferredPrompt.userChoice.then(function (choice) {
        if (choice && choice.outcome === "accepted") { esconder(); }
        else { registrarDispensa(); esconder(); }
        deferredPrompt = null;
      }).catch(function () { deferredPrompt = null; });
    }
    if (e.target.id === "ap-btn-depois") { registrarDispensa(); esconder(); }
  });
  window.addEventListener("appinstalled", esconder);

  // Momento oportuno: 2ª página da visita (engajamento) ou 25s na primeira página
  function agendar() {
    var paginas = 1;
    try {
      paginas = Number(sessionStorage.getItem("ap-paginas") || 0) + 1;
      sessionStorage.setItem("ap-paginas", String(paginas));
    } catch (e) {}
    if (paginas >= 2) setTimeout(mostrar, 4000);
    else setTimeout(mostrar, 25000);
  }
  agendar();
})();
