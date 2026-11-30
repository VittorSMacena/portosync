
(function () {
  "use strict";

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  // ---------- armazenamento seguro ----------
  function load(key, fallback) {
    try { var v = localStorage.getItem(key); return v === null ? fallback : v; } catch (e) { return fallback; }
  }
  function save(key, value) { try { localStorage.setItem(key, value); } catch (e) { /* ignora */ } }

  var lang = load("ps_lang", "pt");
  var dict = window.PS_I18N || { pt: {}, en: {} };
  function t(key) { return (dict[lang] && dict[lang][key]) || (dict.pt && dict.pt[key]) || key; }

  function applyLang() {
    document.documentElement.lang = lang === "en" ? "en" : "pt-BR";
    $$("[data-i18n]").forEach(function (el) { el.textContent = t(el.getAttribute("data-i18n")); });
    $$("*").forEach(function (el) {
      Array.prototype.slice.call(el.attributes).forEach(function (a) {
        if (a.name.indexOf("data-i18n-") === 0) {
          var attr = a.name.replace("data-i18n-", "");
          if (attr === "title") { document.title = t(a.value); }
          else { el.setAttribute(attr, t(a.value)); }
        }
      });
    });
    var b = $("#btn-lang");
    if (b) {
      b.textContent = lang === "en" ? "PT" : "EN";
      b.setAttribute("aria-pressed", lang === "en" ? "true" : "false");
      b.setAttribute("aria-label", lang === "en" ? "Mudar idioma para português" : "Switch language to English");
    }
    if (window.PS_onLang) { window.PS_onLang(); }
  }
  var btnLang = $("#btn-lang");
  if (btnLang) {
    btnLang.addEventListener("click", function () {
      lang = lang === "pt" ? "en" : "pt";
      save("ps_lang", lang);
      applyLang();
    });
  }

  var btnHc = $("#btn-contrast");
  function setContrast(on) {
    document.body.classList.toggle("hc", on);
    if (btnHc) { btnHc.setAttribute("aria-pressed", on ? "true" : "false"); }
    save("ps_hc", on ? "1" : "0");
  }
  setContrast(load("ps_hc", "0") === "1");
  if (btnHc) { btnHc.addEventListener("click", function () { setContrast(!document.body.classList.contains("hc")); }); }

  var current = (location.pathname.split("/").pop() || "index.html");
  $$(".main-nav a").forEach(function (a) {
    var on = a.getAttribute("href") === current;
    a.classList.toggle("active", on);
    if (on) { a.setAttribute("aria-current", "page"); } else { a.removeAttribute("aria-current"); }
  });
  var navToggle = $("#nav-toggle"), menu = $("#menu");
  if (navToggle && menu) {
    navToggle.addEventListener("click", function () {
      var open = menu.classList.toggle("open");
      navToggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
    $$("a", menu).forEach(function (a) { a.addEventListener("click", function () { menu.classList.remove("open"); navToggle.setAttribute("aria-expanded", "false"); }); });
  }

  var header = $(".site-header"), backTop = $("#back-top");
  function onScroll() {
    var y = window.pageYOffset || document.documentElement.scrollTop;
    if (header) { header.classList.toggle("scrolled", y > 10); }
    if (backTop) { backTop.classList.toggle("show", y > 400); }
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();
  if (backTop) { backTop.addEventListener("click", function () { window.scrollTo({ top: 0, behavior: "smooth" }); }); }

  var reveals = $$(".reveal");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add("visible"); io.unobserve(e.target); }
      });
    }, { threshold: 0.15 });
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add("visible"); });
  }

  $$("[data-count]").forEach(function (el) {
    var target = parseInt(el.getAttribute("data-count"), 10), n = 0;
    var step = Math.max(1, Math.round(target / 40));
    var timer = setInterval(function () {
      n = Math.min(target, n + step);
      el.textContent = n;
      if (n >= target) { clearInterval(timer); }
    }, 25);
  });

  var carousel = $("#carousel");
  if (carousel) {
    var track = $("#carousel-track"), slides = $$(".carousel-slide", carousel);
    var dotsBox = $("#carousel-dots"), idx = 0, timerC = null;
    slides.forEach(function (s, i) {
      var d = document.createElement("button");
      d.type = "button";
      d.setAttribute("aria-label", "Slide " + (i + 1));
      d.addEventListener("click", function () { go(i); restart(); });
      dotsBox.appendChild(d);
    });
    var dots = $$("button", dotsBox);
    function go(i) {
      idx = (i + slides.length) % slides.length;
      track.style.transform = "translateX(-" + (idx * 100) + "%)";
      dots.forEach(function (d, k) {
        d.classList.toggle("active", k === idx);
        if (k === idx) { d.setAttribute("aria-current", "true"); } else { d.removeAttribute("aria-current"); }
      });
    }
    function restart() { clearInterval(timerC); timerC = setInterval(function () { go(idx + 1); }, 5000); }
    $(".carousel-btn.prev", carousel).addEventListener("click", function () { go(idx - 1); restart(); });
    $(".carousel-btn.next", carousel).addEventListener("click", function () { go(idx + 1); restart(); });
    carousel.addEventListener("keydown", function (e) {
      if (e.key === "ArrowLeft") { go(idx - 1); restart(); }
      if (e.key === "ArrowRight") { go(idx + 1); restart(); }
    });

    var x0 = null;
    carousel.addEventListener("touchstart", function (e) { x0 = e.touches[0].clientX; }, { passive: true });
    carousel.addEventListener("touchend", function (e) {
      if (x0 === null) { return; }
      var dx = e.changedTouches[0].clientX - x0;
      if (Math.abs(dx) > 40) { go(idx + (dx < 0 ? 1 : -1)); restart(); }
      x0 = null;
    });
    carousel.addEventListener("mouseenter", function () { clearInterval(timerC); });
    carousel.addEventListener("mouseleave", restart);
    go(0); restart();
  }

  var gallery = $("#gallery");
  if (gallery) {
    var items = $$(".gallery-item", gallery);
    $$(".filter-btn[data-filter]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var f = btn.getAttribute("data-filter");
        $$(".filter-btn[data-filter]").forEach(function (b) {
          var on = b === btn;
          b.classList.toggle("active", on);
          b.setAttribute("aria-pressed", on ? "true" : "false");
        });
        items.forEach(function (it) {
          it.classList.toggle("hidden", f !== "todas" && it.getAttribute("data-cat") !== f);
        });
      });
    });
    var lb = $("#lightbox"), lbImg = $("#lightbox-img"), lbCap = $("#lightbox-cap"), lastFocus = null;
    function openLb(it) {
      lastFocus = document.activeElement;
      lbImg.src = $("img", it).getAttribute("src");
      lbImg.alt = $("figcaption", it).textContent;
      lbCap.textContent = $("figcaption", it).textContent;
      lb.classList.add("open");
      $("#lightbox-close").focus();
    }
    function closeLb() { lb.classList.remove("open"); if (lastFocus) { lastFocus.focus(); } }
    items.forEach(function (it) {
      it.addEventListener("click", function () { openLb(it); });
      it.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openLb(it); } });
    });
    $("#lightbox-close").addEventListener("click", closeLb);
    lb.addEventListener("click", function (e) { if (e.target === lb) { closeLb(); } });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && lb.classList.contains("open")) { closeLb(); } });
  }

  var cart = [];
  try { cart = JSON.parse(load("ps_cart", "[]")) || []; } catch (e) { cart = []; }
  var MAX_CART = 5;

  function pad(n) { return (n < 10 ? "0" : "") + n; }
  function isoDate(d) { return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()); }
  function fmtDate(iso) {
    var p = iso.split("-"), d = new Date(+p[0], +p[1] - 1, +p[2]);
    return d.toLocaleDateString(lang === "en" ? "en-US" : "pt-BR", { weekday: "short", day: "2-digit", month: "2-digit" });
  }

  function updateCount() {
    var c1 = $("#cart-count"), c2 = $("#cart-count-2");
    if (c1) {
      c1.textContent = cart.length;
      c1.classList.remove("bump"); void c1.offsetWidth; c1.classList.add("bump");
    }
    if (c2) { c2.textContent = cart.length; }
  }
  function persist() { save("ps_cart", JSON.stringify(cart)); updateCount(); }

  function inCart(date, time) { return cart.some(function (c) { return c.date === date && c.time === time; }); }

  var selectedDay = null, msgTimer = null;
  function flash(key, isError) {
    var el = isError ? $("#form-error") : $("#form-msg");
    if (!el) { return; }
    el.textContent = t(key);
    if (!isError) { el.classList.add("show"); clearTimeout(msgTimer); msgTimer = setTimeout(function () { el.classList.remove("show"); }, 3000); }
  }

  function renderCart() {
    var ul = $("#cart-items"), empty = $("#cart-empty");
    if (!ul) { return; }
    ul.innerHTML = "";
    cart.forEach(function (c, i) {
      var li = document.createElement("li");
      var span = document.createElement("span");
      span.textContent = fmtDate(c.date) + " – " + c.time;
      var rm = document.createElement("button");
      rm.type = "button"; rm.className = "btn outline small";
      rm.textContent = t("rm");
      rm.setAttribute("aria-label", t("rm") + " " + fmtDate(c.date) + " " + c.time);
      rm.addEventListener("click", function () { cart.splice(i, 1); persist(); renderCart(); renderSlots(); flash("c_removed"); });
      li.appendChild(span); li.appendChild(rm); ul.appendChild(li);
    });
    empty.style.display = cart.length ? "none" : "block";
  }

  function renderDays() {
    var box = $("#day-tabs");
    if (!box) { return; }
    box.innerHTML = "";
    var today = new Date();
    for (var i = 0; i < 6; i++) {
      var d = new Date(today.getFullYear(), today.getMonth(), today.getDate() + i);
      var iso = isoDate(d);
      if (!selectedDay) { selectedDay = iso; }
      var b = document.createElement("button");
      b.type = "button"; b.className = "filter-btn" + (iso === selectedDay ? " active" : "");
      b.setAttribute("aria-pressed", iso === selectedDay ? "true" : "false");
      b.textContent = t("wd" + d.getDay()) + " " + pad(d.getDate()) + "/" + pad(d.getMonth() + 1);
      b.setAttribute("data-iso", iso);
      b.addEventListener("click", function () { selectedDay = this.getAttribute("data-iso"); renderDays(); renderSlots(); });
      box.appendChild(b);
    }
  }

  function renderSlots() {
    var box = $("#slots");
    if (!box) { return; }
    box.innerHTML = "";
    for (var h = 6; h <= 19; h++) {
      var time = pad(h) + ":00";
      var seed = (selectedDay.replace(/-/g, "") * 1 + h * 7) % 5;     // lotacao simulada
      var full = seed === 0;
      var b = document.createElement("button");
      b.type = "button";
      b.className = "slot" + (inCart(selectedDay, time) ? " selected" : "");
      b.disabled = full;
      b.setAttribute("aria-pressed", inCart(selectedDay, time) ? "true" : "false");
      b.innerHTML = "<strong>" + time + "</strong><span>" + (full ? t("full") : t("slot_in")) + "</span>";
      b.querySelector("span").style.fontSize = ".78rem";
      (function (tm, btn) {
        btn.addEventListener("click", function () { toggleSlot(selectedDay, tm); });
      })(time, b);
      box.appendChild(b);
    }
  }

  function toggleSlot(date, time) {
    var f = $("#form-error"); if (f) { f.textContent = ""; }
    if (inCart(date, time)) {
      cart = cart.filter(function (c) { return !(c.date === date && c.time === time); });
      flash("c_removed");
    } else {
      if (cart.length >= MAX_CART) { flash("c_max", true); return; }
      cart.push({ date: date, time: time });
      flash("c_added");
    }
    persist(); renderCart(); renderSlots();
  }

  var form = $("#booking-form");
  if (form) {
    $("#cart-clear").addEventListener("click", function () { cart = []; persist(); renderCart(); renderSlots(); });
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var plate = $("#plate").value.toUpperCase().replace(/[^A-Z0-9]/g, "");
      $("#plate").value = plate;
      if (!cart.length) { flash("e_empty", true); return; }
      if (!/^[A-Z]{3}[0-9][A-Z0-9][0-9]{2}$/.test(plate)) { flash("e_plate", true); $("#plate").focus(); return; }
      if ($("#driver").value.trim().length < 3) { flash("e_driver", true); $("#driver").focus(); return; }
      $("#form-error").textContent = "";
      var code = "PS-" + Date.now().toString(36).toUpperCase().slice(-6);
      var msg = $("#form-msg");
      msg.textContent = t("c_ok") + " " + code;
      msg.classList.add("show");
      cart = []; persist(); renderCart(); renderSlots();
      form.reset();
    });
  }

  var cf = $("#contact-form");
  if (cf) {
    cf.addEventListener("submit", function (e) {
      e.preventDefault();
      var err = $("#ct-error"), ok = $("#ct-msg");
      ok.classList.remove("show");
      if ($("#c-name").value.trim().length < 2) { err.textContent = t("ct_e_name"); $("#c-name").focus(); return; }
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test($("#c-mail").value)) { err.textContent = t("ct_e_mail"); $("#c-mail").focus(); return; }
      if ($("#c-msg").value.trim().length < 3) { err.textContent = t("ct_e_msg"); $("#c-msg").focus(); return; }
      err.textContent = "";
      ok.textContent = t("ct_ok"); ok.classList.add("show");
      cf.reset();
    });
  }

  var flowBox = $("#flow");
  var zonesP = [
    { id: 0, n: 2, wait: 8, limit: 15, key: "entrada" },
    { id: 1, n: 5, wait: 104, limit: 120, key: "espera" },
    { id: 2, n: 3, wait: 62, limit: 90, key: "descarga" },
    { id: 3, n: 1, wait: 9, limit: 20, key: "saida" }
  ];
  var alertsP = [{ zone: 1, time: "08:35", min: 126, open: true }];
  function nowStr() { var d = new Date(); return pad(d.getHours()) + ":" + pad(d.getMinutes()) + ":" + pad(d.getSeconds()); }
  function zoneState(z) { var r = z.wait / z.limit; return r >= 1 ? "bad" : (r >= 0.75 ? "warn" : "ok"); }

  function renderFlow() {
    if (!flowBox) { return; }
    flowBox.innerHTML = "";
    zonesP.forEach(function (z) {
      var st = zoneState(z);
      var a = document.createElement("article");
      a.className = "card zone-card " + z.key + " state-" + st;     // classe muda conforme o estado
      a.innerHTML = "<span class='tag'>" + t("st_" + st) + "</span><h3>" + t("zn" + z.id) + "</h3>" +
        "<p class='limit'>" + z.n + " <small>" + t("veh") + "</small></p>" +
        "<p>" + t("avgw") + ": <strong>" + z.wait + " min</strong> / " + t("lim") + " " + z.limit + " min</p>" +
        "<div class='meter' aria-hidden='true'><span style='width:" + Math.min(100, Math.round(z.wait / z.limit * 100)) + "%'></span></div>";
      flowBox.appendChild(a);
    });
    $("#flow-time").textContent = nowStr();
  }
  function renderAlerts() {
    var ul = $("#al-list"); if (!ul) { return; }
    ul.innerHTML = "";
    var open = 0;
    alertsP.forEach(function (al, i) {
      if (al.open) { open++; }
      var li = document.createElement("li");
      li.className = al.open ? "alto" : "baixo resolved";
      li.innerHTML = "<span class='badge'>" + (al.open ? t("al_new") : t("al_done")) + "</span> <span class='badge'>" + al.time + "</span><br>" +
        t("zn" + al.zone) + " " + t("al_msg") + " (" + al.min + " min) ";
      if (al.open) {
        var b = document.createElement("button");
        b.type = "button"; b.className = "btn outline small"; b.textContent = t("al_res");
        b.addEventListener("click", function () { al.open = false; renderAlerts(); });
        li.appendChild(b);
      }
      ul.appendChild(li);
    });
    $("#al-count").textContent = open;
    $("#al-empty").style.display = open ? "none" : "block";
  }
  function tickFlow() {
    zonesP.forEach(function (z) {
      var drift = Math.round((Math.random() - 0.45) * z.limit * 0.12);
      z.wait = Math.max(3, Math.min(Math.round(z.limit * 1.3), z.wait + drift));
      z.n = Math.max(0, Math.min(9, z.n + (Math.random() < 0.33 ? 1 : (Math.random() < 0.4 ? -1 : 0))));
      if (z.wait >= z.limit && !alertsP.some(function (a) { return a.open && a.zone === z.id; })) {
        alertsP.unshift({ zone: z.id, time: nowStr().slice(0, 5), min: z.wait, open: true });
      }
    });
    renderFlow(); renderAlerts();
  }
  var HIST = [
    ["2026-11-24", "08:05", "ABC1D23", "Joao Paulo Santos", 0, 0], ["2026-11-24", "08:20", "ABC1D23", "Joao Paulo Santos", 1, 1],
    ["2026-11-24", "09:10", "ABC1D23", "Joao Paulo Santos", 2, 2], ["2026-11-24", "10:30", "ABC1D23", "Joao Paulo Santos", 3, 3],
    ["2026-11-24", "09:35", "DEF2G34", "Carlos Eduardo Lima", 0, 0], ["2026-11-24", "09:50", "DEF2G34", "Carlos Eduardo Lima", 1, 1],
    ["2026-11-24", "12:10", "DEF2G34", "Carlos Eduardo Lima", 3, 3], ["2026-11-25", "07:50", "GHI3J45", "Marcos Antonio Silva", 0, 0],
    ["2026-11-25", "08:05", "GHI3J45", "Marcos Antonio Silva", 1, 1], ["2026-11-25", "10:05", "JKL4M56", "Ricardo Almeida", 0, 0]
  ];
  function renderHist() {
    var body = $("#hist-body"); if (!body) { return; }
    var p = $("#f-plate").value.toUpperCase().replace(/[^A-Z0-9]/g, ""), z = $("#f-zone").value, d = $("#f-date").value;
    body.innerHTML = "";
    var n = 0;
    HIST.forEach(function (r) {
      if (p && r[2].indexOf(p) === -1) { return; }
      if (z !== "" && String(r[4]) !== z) { return; }
      if (d && r[0] < d) { return; }
      n++;
      var tr = document.createElement("tr");
      var dp = r[0].split("-");
      [dp[2] + "/" + dp[1] + "/" + dp[0], r[1], r[2], r[3], t("zn" + r[4]), t("mv" + r[5])].forEach(function (c) {
        var td = document.createElement("td"); td.textContent = c; tr.appendChild(td);
      });
      body.appendChild(tr);
    });
    $("#hist-empty").hidden = n > 0;
  }
  function initPanel() {
    var sel = $("#f-zone"); if (!sel) { return; }
    var keep = sel.value;
    sel.innerHTML = "<option value=''>" + t("h_allz") + "</option>";
    for (var i = 0; i < 4; i++) { sel.innerHTML += "<option value='" + i + "'>" + t("zn" + i) + "</option>"; }
    sel.value = keep;
  }
  if (flowBox) {
    initPanel(); renderFlow(); renderAlerts(); renderHist();
    ["f-plate", "f-zone", "f-date"].forEach(function (id) { $("#" + id).addEventListener("input", renderHist); });
    setInterval(tickFlow, 4000);
  }

  function updateBreakpoint() {
    var w = window.innerWidth;
    var name = w >= 1024 ? "desktop" : (w >= 600 ? "tablet" : "mobile");
    ["mobile", "tablet", "desktop"].forEach(function (n) {
      var li = $("#bp-" + n);
      if (li) { li.classList.toggle("current", n === name); }
    });
    var out = $("#bp-width");
    if (out) { out.textContent = w + "px (" + name + ")"; }
  }
  window.addEventListener("resize", updateBreakpoint);
  updateBreakpoint();

  window.PS_onLang = function () {
    if (form) { renderDays(); renderSlots(); renderCart(); }
    if (flowBox) { initPanel(); renderFlow(); renderAlerts(); renderHist(); }
  };
  if (form) { renderDays(); renderSlots(); renderCart(); }
  applyLang();
  updateCount();
  var cc = $("#cart-count"); if (cc) { cc.classList.remove("bump"); }
})();
