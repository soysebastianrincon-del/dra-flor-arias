/* Dra. Flor Arias — menú, cookies + Analytics con consentimiento, animaciones */
(function () {
  "use strict";
  var d = document, h = d.documentElement;
  var CFG = window.SITIO || {};
  var GA_ID = CFG.ga || ""; // se pega el ID G-XXXXXXX en build.py → GA_ID
  var CLAVE = "dfa_cookies_v1";

  /* menú */
  var hamb = d.querySelector(".hamb"), menu = d.getElementById("menu");
  if (hamb && menu) {
    hamb.addEventListener("click", function () {
      var ab = menu.classList.toggle("abierto");
      hamb.setAttribute("aria-expanded", ab ? "true" : "false");
    });
    d.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && menu.classList.contains("abierto")) { menu.classList.remove("abierto"); hamb.setAttribute("aria-expanded", "false"); hamb.focus(); }
    });
  }
  var cab = d.querySelector(".cab");
  var onScroll = function () { if (cab) cab.classList.toggle("con-scroll", window.scrollY > 8); };
  window.addEventListener("scroll", onScroll, { passive: true }); onScroll();

  /* cookies */
  function leer() { try { return localStorage.getItem(CLAVE); } catch (e) { return null; } }
  function guardar(v) { try { localStorage.setItem(CLAVE, v); } catch (e) {} }
  var gaCargado = false;
  function cargarGA() {
    if (gaCargado || !GA_ID) return;
    gaCargado = true;
    var s = d.createElement("script"); s.async = true;
    s.src = "https://www.googletagmanager.com/gtag/js?id=" + encodeURIComponent(GA_ID);
    d.head.appendChild(s);
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag("js", new Date());
    window.gtag("config", GA_ID, { anonymize_ip: true });
  }
  function evento(nombre, datos) { if (gaCargado && window.gtag) window.gtag("event", nombre, datos || {}); }
  var aviso = d.getElementById("cookies");
  function mostrarAviso() { if (aviso) { aviso.classList.add("ver"); var b = aviso.querySelector("button"); if (b) b.focus({ preventScroll: true }); } }
  if (aviso) {
    aviso.addEventListener("click", function (e) {
      var b = e.target.closest("button[data-c]"); if (!b) return;
      var v = b.getAttribute("data-c"); guardar(v); aviso.classList.remove("ver");
      if (v === "si") cargarGA();
    });
  }
  var elec = leer();
  if (elec === "si") cargarGA(); else if (!elec) mostrarAviso();
  d.querySelectorAll("[data-config-cookies]").forEach(function (b) { b.addEventListener("click", mostrarAviso); });

  /* eventos: clics a WhatsApp, teléfono y mapa (sin datos personales) */
  d.addEventListener("click", function (e) {
    var a = e.target.closest("a"); if (!a) return;
    var href = a.getAttribute("href") || "";
    if (href.indexOf("wa.me/") > -1) evento("click_whatsapp", { ubicacion: a.getAttribute("data-ubic") || "enlace", pagina: location.pathname });
    else if (href.indexOf("tel:") === 0) evento("click_telefono", { pagina: location.pathname });
    else if (href.indexOf("maps.app") > -1) evento("click_mapa", { pagina: location.pathname });
  });

  /* animaciones */
  var reducir = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  function animar() {
    if (!window.gsap || reducir) { d.querySelectorAll("[data-rev]").forEach(function (el) { el.style.opacity = 1; el.style.transform = "none"; }); return; }
    var gsap = window.gsap; if (window.ScrollTrigger) gsap.registerPlugin(window.ScrollTrigger);
    gsap.utils.toArray("[data-rev]").forEach(function (el) {
      gsap.to(el, { opacity: 1, y: 0, duration: .7, ease: "power3.out", scrollTrigger: { trigger: el, start: "top 88%", once: true } });
    });
    /* efecto protagonista: la máscara pentagonal del logo se abre con el scroll */
    var ABIERTO = "polygon(50% -45%, 150% 25%, 125% 150%, -25% 150%, -50% 25%)";
    gsap.utils.toArray("[data-penta-abre]").forEach(function (el) {
      var enHero = !!el.closest(".hero");
      gsap.to(el, { clipPath: ABIERTO, ease: "none", scrollTrigger: { trigger: el, start: enHero ? "top top+=90" : "top 70%", end: enHero ? "bottom top+=90" : "bottom 35%", scrub: .6 } });
      var img = el.querySelector("img");
      if (img) gsap.fromTo(img, { scale: 1.08 }, { scale: 1, ease: "none", scrollTrigger: { trigger: el, start: "top 80%", end: "bottom 30%", scrub: .6 } });
    });
  }
  if (d.readyState === "complete") animar(); else window.addEventListener("load", animar);
})();
