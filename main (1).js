/* =============================================================
   MACEDONIA CHURCH - SITE SCRIPT
   You normally do NOT need to edit this file.
   Everyday changes are made in data/content.js
   ============================================================= */
(function () {
  "use strict";
  var C = window.CHURCH;
  if (!C) { return; }

  /* ---------- small helpers ---------- */
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  /* Bilingual text: writes both languages, CSS shows the chosen one. */
  function L(o) {
    if (o == null) { return ""; }
    if (typeof o === "string") { return esc(o); }
    var en = o.en || "", te = o.te || o.en || "";
    if (!en && !te) { return ""; }
    return '<span data-l="en">' + esc(en) + '</span><span data-l="te">' + esc(te) + "</span>";
  }
  function has(o) { return o && (o.en || o.te); }
  function $(sel) { return document.querySelector(sel); }
  function parseDate(s) {
    var p = String(s).split("-");
    return new Date(+p[0], +p[1] - 1, +p[2]);
  }
  function fmt(date, opts) {
    var out = "";
    ["en", "te"].forEach(function (lg) {
      var txt;
      try { txt = new Intl.DateTimeFormat(lg === "te" ? "te-IN" : "en-IN", opts).format(date); }
      catch (e) { txt = date.toDateString(); }
      out += '<span data-l="' + lg + '">' + esc(txt) + "</span>";
    });
    return out;
  }
  function telHref(n) { return "tel:+91" + String(n).replace(/\D/g, ""); }

  /* ---------- language ---------- */
  var lang = "en";
  try {
    var q = new URLSearchParams(location.search).get("lang");
    lang = (q === "te" || q === "en") ? q : (localStorage.getItem("church-lang") || "en");
  } catch (e) {}
  function setLang(l) {
    lang = l;
    document.documentElement.setAttribute("data-lang", l);
    document.documentElement.lang = l;
    try { localStorage.setItem("church-lang", l); } catch (e) {}
    var b = $(".lang-btn");
    if (b) {
      b.textContent = l === "en" ? "తెలుగు" : "English";
      b.setAttribute("aria-label", l === "en" ? "Switch to Telugu" : "Switch to English");
    }
  }
  setLang(lang);

  /* ---------- logo (falls back to a golden cross) ---------- */
  var CROSS = '<svg viewBox="0 0 64 64" role="img" aria-label="Cross"><rect width="64" height="64" rx="32" fill="#0B1F3F"/><path d="M28 12h8v14h14v8H36v20h-8V34H14v-8h14z" fill="#C9A24B"/></svg>';
  function logoHtml() { return '<img src="' + esc(C.logo) + '" alt="" width="44" height="44">'; }

  /* ---------- header ---------- */
  var page = document.body.getAttribute("data-page");
  var pageId = "";
  try { pageId = (new URLSearchParams(location.search).get("id") || "").replace(/[^A-Za-z0-9_-]/g, ""); } catch (e) {}
  function navLinks() {
    var items = C.nav.slice();
    (C.pages || []).forEach(function (p) {
      if (p && p.id && p.menu !== false && has(p.title)) { items.push({ id: "page-" + p.id, href: "page.html?id=" + p.id, label: p.title }); }
    });
    var cur = page === "page" ? "page-" + pageId : page;
    return items.map(function (n) {
      return '<a href="' + esc(n.href) + '"' + (n.id === cur ? ' aria-current="page"' : "") + ">" + L(n.label) + "</a>";
    }).join("");
  }
  var navHtml = navLinks();

  var header = document.getElementById("site-header");
  if (header) {
    header.className = "site-header";
    header.innerHTML =
      '<div class="container header-inner">' +
        '<a class="brand" href="index.html" aria-label="Home">' + logoHtml() + '<span class="brand-name">' + L(C.name) + "</span></a>" +
        '<div class="header-actions">' +
          '<a class="btn btn--gold header-live" href="' + esc(C.liveUrl) + '" target="_blank" rel="noopener"><span class="live-dot"></span><span class="live-text">' +
            '<span data-l="en">Watch Live</span><span data-l="te">లైవ్ చూడండి</span></span></a>' +
          '<button class="lang-btn" type="button"></button>' +
          '<button class="menu-btn" type="button" aria-expanded="false" aria-controls="main-nav" aria-label="Menu"><span></span></button>' +
        "</div>" +
        '<nav class="nav" id="main-nav" aria-label="Main">' + navHtml + "</nav>" +
      "</div>";
    var img = header.querySelector(".brand img");
    if (img) { img.addEventListener("error", function () { img.outerHTML = CROSS; }); }
    header.querySelector(".lang-btn").addEventListener("click", function () { setLang(lang === "en" ? "te" : "en"); });
    var menuBtn = header.querySelector(".menu-btn"), nav = header.querySelector(".nav");
    menuBtn.addEventListener("click", function () {
      var open = nav.classList.toggle("open");
      menuBtn.setAttribute("aria-expanded", open);
    });
    nav.addEventListener("click", function (e) { if (e.target.tagName === "A") { nav.classList.remove("open"); menuBtn.setAttribute("aria-expanded", "false"); } });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") { nav.classList.remove("open"); menuBtn.setAttribute("aria-expanded", "false"); } });
    setLang(lang);
  }

  /* ---------- footer ---------- */
  function buildFooter() {
  var footer = document.getElementById("site-footer");
  if (footer) {
    footer.className = "site-footer";
    var ct = C.contact;
    footer.innerHTML =
      '<div class="container"><div class="footer-grid">' +
        "<div><h3>" + L(C.name) + "</h3><p>" + L(C.tagline) + "</p></div>" +
        '<div><h3><span data-l="en">Service Times</span><span data-l="te">ఆరాధన సమయాలు</span></h3><ul>' +
          C.services.map(function (s) { return "<li><strong>" + L(s.name) + "</strong><br>" + L(s.day) + ", " + L(s.time) + "</li>"; }).join("") +
        "</ul></div>" +
        '<div><h3><span data-l="en">Visit &amp; Contact</span><span data-l="te">సంప్రదింపు</span></h3>' +
          "<p>" + L(ct.address) + "</p>" +
          (ct.mobile ? '<p><a href="' + telHref(ct.mobile) + '">' + esc(ct.mobile) + "</a></p>" : "") +
        "</div>" +
      "</div>" +
      '<p class="copyright">© ' + new Date().getFullYear() + " " + L(C.name) + "</p></div>";
    setLang(lang);
  }
  }

  /* ---------- hero background photo (optional) ---------- */
  var hero = $(".hero");
  if (hero && C.heroImage) { hero.style.setProperty("--hero-img", 'url("' + C.heroImage + '")'); }

  /* ---------- Watch Live links anywhere on the page ---------- */
  function setLive() {
    Array.prototype.forEach.call(document.querySelectorAll("[data-live],.header-live"), function (a) {
      a.href = C.liveUrl; a.target = "_blank"; a.rel = "noopener";
    });
  }

  /* ---------- renderers ---------- */
  function mount(id, html) { var el = document.getElementById(id); if (el) { el.innerHTML = html; } return el; }

  function renderServices() {
    mount("services", C.services.map(function (s) {
      return '<article class="card service-card"><h3>' + L(s.name) + '</h3><p class="day">' + L(s.day) + '</p><p class="time">' + L(s.time) + "</p></article>";
    }).join(""));
  }

  function renderMinistries() {
    mount("ministries", C.ministries.map(function (m) { return "<li>" + L(m) + "</li>"; }).join(""));
  }

  function renderVerse() {
    mount("verse", "<blockquote>“" + L(C.verse.text) + "”<cite>" + L(C.verse.ref) + "</cite></blockquote>");
  }

  function dateLine(ev, d) {
    if (!ev.endDate) { return fmt(d, { weekday: "long", day: "numeric", month: "long", year: "numeric" }); }
    var e = parseDate(ev.endDate);
    if (d.getMonth() === e.getMonth() && d.getFullYear() === e.getFullYear()) {
      return fmt(d, { day: "numeric" }) + " – " + fmt(e, { day: "numeric", month: "long", year: "numeric" });
    }
    return fmt(d, { day: "numeric", month: "long" }) + " – " + fmt(e, { day: "numeric", month: "long", year: "numeric" });
  }
  function lastDay(ev) { return parseDate(ev.endDate || ev.date); }

  function eventHtml(ev, past) {
    var d = parseDate(ev.date);
    return '<article class="event' + (past ? " past" : "") + '">' +
      '<div class="date-badge"><span class="d">' + (ev.endDate ? fmt(d, { day: "numeric" }) + "–" + fmt(parseDate(ev.endDate), { day: "numeric" }) : fmt(d, { day: "numeric" })) + '</span><span class="m">' + fmt(d, { month: "short" }) + '</span><span class="y">' + d.getFullYear() + "</span></div>" +
      '<div class="event-body"><h3>' + L(ev.title) + "</h3>" +
        '<ul class="event-meta">' +
          "<li>📅 " + dateLine(ev, d) + "</li>" +
          (has(ev.time) ? "<li>🕙 " + L(ev.time) + "</li>" : "") +
          (has(ev.venue) ? "<li>📍 " + L(ev.venue) + "</li>" : "") +
        "</ul>" +
        (has(ev.description) ? '<p style="margin-top:.6rem">' + L(ev.description) + "</p>" : "") +
        (ev.image ? '<img src="' + esc(ev.image) + '" alt="" loading="lazy" onerror="this.remove()">' : "") +
      "</div></article>";
  }
  function splitEvents() {
    var t = new Date(); t.setHours(0, 0, 0, 0);
    var all = C.events.slice().sort(function (a, b) { return parseDate(a.date) - parseDate(b.date); });
    return {
      upcoming: all.filter(function (e) { return lastDay(e) >= t; }),
      past: all.filter(function (e) { return lastDay(e) < t; }).reverse()
    };
  }
  var NO_EVENTS = '<div class="empty"><span data-l="en">No upcoming events right now. Please check back soon.</span><span data-l="te">ప్రస్తుతం రాబోయే కార్యక్రమాలు లేవు. దయచేసి మళ్లీ చూడండి.</span></div>';

  function renderEvents() {
    var s = splitEvents();
    mount("events-upcoming", s.upcoming.length ? s.upcoming.map(function (e) { return eventHtml(e, false); }).join("") : NO_EVENTS);
    if (document.getElementById("events-past")) {
      mount("events-past", s.past.map(function (e) { return eventHtml(e, true); }).join(""));
      var box = document.getElementById("past-section");
      if (box && !s.past.length) { box.hidden = true; }
    }
    if (document.getElementById("home-events")) {
      mount("home-events", s.upcoming.length ? s.upcoming.slice(0, 3).map(function (e) { return eventHtml(e, false); }).join("") : NO_EVENTS);
    }
  }

  function renderSermons() {
    var el = document.getElementById("sermons");
    if (!el) { return; }
    el.innerHTML = C.sermons.map(function (s, i) {
      var info = "";
      if (has(s.title) || s.date) {
        info = '<div class="sermon-info">' + (has(s.title) ? "<h3>" + L(s.title) + "</h3>" : "") +
          (s.date ? '<p class="date">' + fmt(parseDate(s.date), { day: "numeric", month: "long", year: "numeric" }) + "</p>" : "") + "</div>";
      }
      return '<article class="card sermon-card">' +
        '<button class="video" type="button" data-id="' + esc(s.id) + '" style="background-image:url(https://i.ytimg.com/vi/' + esc(s.id) + '/hqdefault.jpg)">' +
          '<span class="play"></span><span class="sr-only">Play sermon ' + (i + 1) + "</span></button>" + info +
        '<p style="margin:.8rem 0 0"><a href="https://youtu.be/' + esc(s.id) + '" target="_blank" rel="noopener"><span data-l="en">Open on YouTube</span><span data-l="te">YouTubeలో తెరవండి</span></a></p>' +
      "</article>";
    }).join("");
    el.addEventListener("click", function (e) {
      var b = e.target.closest(".video");
      if (!b) { return; }
      var f = document.createElement("iframe");
      f.src = "https://www.youtube-nocookie.com/embed/" + encodeURIComponent(b.getAttribute("data-id")) + "?autoplay=1&rel=0";
      f.title = "Sermon video";
      f.allow = "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture";
      f.allowFullscreen = true;
      b.innerHTML = ""; b.appendChild(f); b.style.cursor = "default";
    });
    var more = document.getElementById("more-sermons");
    if (more && C.channelUrl) { more.href = C.channelUrl; }
  }

  /* The Year Plan shows the current year. If no event exists in the current year,
     it shows the next year that has events (or the latest year that has events). */
  function pickPlanYear() {
    var cur = new Date().getFullYear(), years = {};
    C.events.forEach(function (e) { var y = parseInt(String(e.date).slice(0, 4), 10); if (y) { years[y] = true; } });
    var list = Object.keys(years).map(Number).sort();
    if (years[cur]) { return cur; }
    var later = list.filter(function (y) { return y > cur; });
    if (later.length) { return later[0]; }
    return list.length ? list[list.length - 1] : (C.yearPlan.year || cur);
  }

  function renderYearPlan() {
    var host = document.getElementById("year-plan");
    if (!host) { return; }
    var planYear = pickPlanYear();
    var yEl = document.getElementById("plan-year");
    if (yEl) { yEl.textContent = planYear; }
    var html = "";
    var imgs = (C.yearPlan.images || []).map(function (src) {
      return '<a href="' + esc(src) + '" target="_blank" rel="noopener"><img src="' + esc(src) + '" alt="Church Year Plan ' + planYear + '" loading="lazy" onerror="this.parentNode.remove()"></a>';
    }).join("");
    if (imgs) { html += '<div class="plan-images">' + imgs + "</div>"; }
    var byMonth = {};
    function addItem(m, item) { (byMonth[m] = byMonth[m] || []).push(item); }
    C.events.forEach(function (e) {
      var d = parseDate(e.date);
      if (d.getFullYear() !== planYear) { return; }
      var day = e.endDate ? d.getDate() + "–" + parseDate(e.endDate).getDate() : d.getDate();
      var t = e.title;
      if (has(e.description)) {
        t = { en: t.en + " (" + e.description.en + ")", te: (t.te || t.en) + " (" + (e.description.te || e.description.en) + ")" };
      }
      addItem(d.getMonth() + 1, { day: day, sort: d.getDate(), text: t });
    });
    (C.yearPlan.months || []).forEach(function (m) {
      (m.items || []).forEach(function (i) { addItem(m.month, { day: i.day, sort: parseInt(i.day, 10) || 0, text: i.text }); });
    });
    var months = Object.keys(byMonth).map(function (k) {
      return { month: +k, items: byMonth[k].sort(function (a, b) { return a.sort - b.sort; }) };
    }).sort(function (a, b) { return a.month - b.month; });
    if (months.length) {
      html += '<div class="grid">' + months.map(function (m) {
        var d = new Date(planYear, m.month - 1, 1);
        return '<article class="card month-card"><h3>' + fmt(d, { month: "long" }) + "</h3><ul>" +
          m.items.map(function (it) {
            return "<li>" + (it.day ? '<span class="day">' + it.day + "</span>" : "") + "<span>" + L(it.text) + "</span></li>";
          }).join("") + "</ul></article>";
      }).join("") + "</div>";
    }
    host.innerHTML = html;
  }

  function renderContact() {
    var ct = C.contact;
    var items = "";
    items += '<li><span class="ico">📍</span><div class="val"><span class="lab"><span data-l="en">Address</span><span data-l="te">చిరునామా</span></span>' + L(ct.address) + "</div></li>";
    if (ct.pastor) {
      items += '<li><span class="ico">✝</span><div class="val"><span class="lab">' + L(ct.pastorLabel) + "</span>" + esc(ct.pastor) + "</div></li>";
    }
    if (ct.mobile) {
      items += '<li><span class="ico">📞</span><div class="val"><span class="lab"><span data-l="en">Mobile</span><span data-l="te">మొబైల్</span></span><a href="' + telHref(ct.mobile) + '">' + esc(ct.mobile) + "</a></div></li>";
    }
    if (ct.email) {
      items += '<li><span class="ico">✉</span><div class="val"><span class="lab">Email</span><a href="mailto:' + esc(ct.email) + '">' + esc(ct.email) + "</a></div></li>";
    }
    mount("contact-list", items);
    var map = document.getElementById("map");
    if (map) { map.src = "https://maps.google.com/maps?q=" + ct.mapLat + "," + ct.mapLng + "&z=17&output=embed"; }
    var dir = document.getElementById("directions");
    if (dir) { dir.href = "https://www.google.com/maps/search/?api=1&query=" + ct.mapLat + "," + ct.mapLng; }
    var call = document.getElementById("call-btn");
    if (call && ct.mobile) { call.href = telHref(ct.mobile); } else if (call) { call.hidden = true; }
  }

  function renderGallery() {
    var sec = document.getElementById("gallery-section");
    if (!sec) { return; }
    if (!C.gallery || !C.gallery.length) { sec.hidden = true; return; }
    mount("gallery", C.gallery.map(function (g) {
      return '<img src="' + esc(g.src) + '" alt="' + esc((g.alt && g.alt.en) || "") + '" loading="lazy" onerror="this.remove()">';
    }).join(""));
  }

  function renderAlbums() {
    var sec = document.getElementById("albums-section");
    if (!sec) { return; }
    var list = (C.albums || []).filter(function (a) { return a && a.url; });
    if (!list.length) { sec.hidden = true; return; }
    mount("albums", list.map(function (a) {
      var cover = a.cover ? '<img src="' + esc(a.cover) + '" alt="" loading="lazy" onerror="this.remove()" style="width:100%;aspect-ratio:4/3;object-fit:cover;border-radius:10px;margin-bottom:.8rem">' : "";
      return '<article class="card">' + cover + "<h3>" + L(a.title) + "</h3>" +
        (a.date ? '<p class="muted" style="margin:0 0 .8rem">' + fmt(parseDate(a.date), { day: "numeric", month: "long", year: "numeric" }) + "</p>" : "") +
        '<a class="btn btn--navy" href="' + esc(a.url) + '" target="_blank" rel="noopener"><span data-l="en">View Photos</span><span data-l="te">ఫోటోలు చూడండి</span></a></article>';
    }).join(""));
  }

  /* ---------- content saved from the Admin page (optional) ----------
     If firebase-config.js is filled in, the latest events, sermons, albums,
     service times and contact details are read from Firebase (free).
     If anything fails, the website simply uses data/content.js. */
  function loadScript(src) {
    return new Promise(function (resolve) {
      var s = document.createElement("script");
      s.src = src; s.onload = function () { resolve(true); }; s.onerror = function () { resolve(false); };
      document.head.appendChild(s);
    });
  }
  function safeUrl(u) { return /^https?:\/\//i.test(u || "") ? u : ""; }
  function loadRemote() {
    return loadScript("firebase-config.js").then(function () {
      var cfg = window.FIREBASE_CONFIG;
      if (!cfg || !cfg.projectId || !cfg.apiKey || /YOUR_/.test(cfg.apiKey + cfg.projectId)) { return null; }
      var url = "https://firestore.googleapis.com/v1/projects/" + encodeURIComponent(cfg.projectId) +
        "/databases/(default)/documents/site/content?key=" + encodeURIComponent(cfg.apiKey);
      var ctl = ("AbortController" in window) ? new AbortController() : null;
      var timer = setTimeout(function () { if (ctl) { ctl.abort(); } }, 4000);
      return fetch(url, ctl ? { signal: ctl.signal } : undefined)
        .then(function (r) { return r.ok ? r.json() : null; })
        .then(function (d) {
          clearTimeout(timer);
          try { return d && d.fields && d.fields.json ? JSON.parse(d.fields.json.stringValue) : null; } catch (e) { return null; }
        })
        .catch(function () { return null; });
    });
  }
  function mergeRemote(r) {
    ["events", "sermons", "services"].forEach(function (k) { if (Array.isArray(r[k])) { C[k] = r[k]; } });
    if (Array.isArray(r.announcements)) { C.announcements = r.announcements; }
    function bi(o) { return o && typeof o === "object" && (typeof o.en === "string" || typeof o.te === "string") ? { en: String(o.en || ""), te: String(o.te || "") } : null; }
    ["tagline", "welcome", "welcomeText"].forEach(function (k) { var v = bi(r[k]); if (v && (v.en || v.te)) { C[k] = v; } });
    if (r.verse && typeof r.verse === "object") {
      var vt = bi(r.verse.text), vr = bi(r.verse.ref);
      if (vt && (vt.en || vt.te)) { C.verse = { text: vt, ref: vr || { en: "", te: "" } }; }
    }
    if (Array.isArray(r.ministries)) { C.ministries = r.ministries.map(bi).filter(function (m) { return m && (m.en || m.te); }); }
    if (Array.isArray(r.pages)) {
      C.pages = r.pages.map(function (x) {
        var id = x && typeof x.id === "string" ? x.id.replace(/[^A-Za-z0-9_-]/g, "") : "";
        return id ? { id: id, title: bi(x.title) || { en: "", te: "" }, text: bi(x.text) || { en: "", te: "" }, image: safeUrl(x.image), menu: x.menu !== false } : null;
      }).filter(Boolean);
    }
    if (Array.isArray(r.homeSections)) {
      C.homeSections = r.homeSections.map(function (x) { return x ? { title: bi(x.title) || { en: "", te: "" }, text: bi(x.text) || { en: "", te: "" } } : null; }).filter(Boolean);
    }
    if (Array.isArray(r.albums)) { C.albums = r.albums.filter(function (a) { return a && safeUrl(a.url); }); }
    if (r.contact && typeof r.contact === "object") { C.contact = Object.assign({}, C.contact, r.contact); }
    if (safeUrl(r.liveUrl)) { C.liveUrl = r.liveUrl; }
    if (safeUrl(r.channelUrl)) { C.channelUrl = r.channelUrl; }
  }

  function renderAnnouncements() {
    var el = document.getElementById("announcements");
    if (!el) { return; }
    var t = new Date(); t.setHours(0, 0, 0, 0);
    var list = (C.announcements || []).filter(function (a) {
      if (!a || !has(a.text)) { return false; }
      return !a.until || parseDate(a.until) >= t;
    }).slice(0, 3);
    el.innerHTML = list.map(function (a) {
      return '<div class="announce"><div class="container announce-in">' +
        '<span class="announce-tag"><span data-l="en">Announcement</span><span data-l="te">ప్రకటన</span></span>' +
        "<p>" + L(a.text) + "</p>" +
        (safeUrl(a.link) ? '<a href="' + esc(a.link) + '" target="_blank" rel="noopener"><span data-l="en">More</span><span data-l="te">మరిన్ని వివరాలు</span></a>' : "") +
        "</div></div>";
    }).join("");
  }

  /* Home page text + extra sections (Vision, Mission, ...) */
  function paras(o) {
    var out = "";
    ["en", "te"].forEach(function (lg) {
      var t = (o && (o[lg] || (lg === "te" ? o.en : ""))) || "";
      var ps = String(t).split(/\n+/).filter(function (x) { return x.trim(); });
      if (ps.length) { out += '<div data-l="' + lg + '">' + ps.map(function (p) { return "<p>" + esc(p) + "</p>"; }).join("") + "</div>"; }
    });
    return out;
  }
  function renderHome() {
    var t = document.getElementById("hero-tagline");
    if (t) { t.innerHTML = L(C.tagline); }
    var w = document.getElementById("welcome-title");
    if (w) { w.innerHTML = L(C.welcome); }
    var wt = document.getElementById("welcome-text");
    if (wt) { wt.innerHTML = L(C.welcomeText); }
    var host = document.getElementById("home-sections");
    if (!host) { return; }
    var list = (C.homeSections || []).filter(function (x) { return x && (has(x.title) || has(x.text)); });
    host.innerHTML = list.map(function (x, i) {
      return '<section class="section' + (i % 2 === 0 ? "" : " section--white") + '" id="section-' + (i + 1) + '"><div class="container"><div class="section-head">' +
        (has(x.title) ? "<h2>" + L(x.title) + "</h2>" : "") + '<div class="divider"></div></div>' +
        '<div class="home-text">' + paras(x.text) + "</div></div></section>";
    }).join("");
  }

  function renderNav() {
    var nv = document.getElementById("main-nav");
    if (nv) { nv.innerHTML = navLinks(); }
  }
  /* Extra pages made in Admin → Pages (page.html?id=...) */
  function renderPage() {
    var body = document.getElementById("page-body");
    if (!body) { return; }
    var p = null;
    (C.pages || []).forEach(function (x) { if (x && x.id === pageId) { p = x; } });
    var t = document.getElementById("page-title");
    if (!p) {
      t.innerHTML = '<span data-l="en">Page not found</span><span data-l="te">పేజీ కనబడలేదు</span>';
      body.innerHTML = '<p><a class="btn btn--navy" href="index.html"><span data-l="en">Go to Home</span><span data-l="te">హోమ్‌కి వెళ్ళండి</span></a></p>';
      return;
    }
    t.innerHTML = L(p.title);
    document.title = ((p.title.en || p.title.te) + " | Macedonia Church Kondapalli");
    body.innerHTML = (safeUrl(p.image) ? '<img src="' + esc(p.image) + '" alt="" loading="lazy" onerror="this.remove()" style="width:100%;max-height:26rem;object-fit:cover;border-radius:12px;margin-bottom:1.4rem">' : "") + paras(p.text);
  }

  function renderAll() {
    renderNav(); renderPage();
    buildFooter(); setLive(); renderAnnouncements(); renderHome();
    renderServices(); renderMinistries(); renderVerse(); renderEvents();
    renderSermons(); renderYearPlan(); renderContact(); renderGallery(); renderAlbums();
    setLang(lang);
  }
  loadRemote().then(function (r) {
    if (r) { try { mergeRemote(r); } catch (e) {} }
    try { renderAll(); } catch (e) { if (window.console) { console.error(e); } }
  });
})();
