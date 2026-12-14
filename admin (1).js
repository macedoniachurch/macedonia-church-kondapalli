/* =============================================================
   MACEDONIA CHURCH - ADMIN PAGE SCRIPT
   You do not need to edit this file.
   ============================================================= */
(function () {
  "use strict";
  var C = window.CHURCH || {};
  var cfg = window.FIREBASE_CONFIG;
  function $(s) { return document.querySelector(s); }
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  function getPath(o, p) { return p.split(".").reduce(function (a, k) { return a == null ? "" : a[k]; }, o); }
  function setPath(o, p, v) {
    var ks = p.split("."), last = ks.pop();
    var t = ks.reduce(function (a, k) { if (typeof a[k] !== "object" || a[k] === null) { a[k] = {}; } return a[k]; }, o);
    t[last] = v;
  }
  function ytId(v) {
    v = String(v || "").trim();
    var m = v.match(/(?:youtu\.be\/|v=|embed\/|shorts\/|live\/)([A-Za-z0-9_-]{11})/);
    if (m) { return m[1]; }
    return /^[A-Za-z0-9_-]{11}$/.test(v) ? v : "";
  }
  function isUrl(u) { return /^https?:\/\/\S+$/i.test(u || ""); }

  /* ---------- what each tab edits ---------- */
  var T_EN = "(English)", T_TE = "(తెలుగు)";
  var TABS = {
    announcements: {
      label: "Announcements", add: "+ Add announcement",
      blank: function () { return { text: { en: "", te: "" }, until: "", link: "" }; },
      name: function (i) { var t = (i.text && (i.text.en || i.text.te)) || "New announcement"; return t.length > 60 ? t.slice(0, 60) + "…" : t; },
      hint: "Short notices shown at the top of the Home page (maximum 3 are shown). Set “Show until” so it disappears by itself. Do not write personal or private details; the website is public.",
      fields: [
        ["text.en", "Message " + T_EN, "area"], ["text.te", "Message " + T_TE, "area"],
        ["until", "Show until (last day, optional)", "date"], ["link", "Link (optional, https://...)", "url"]
      ]
    },
    events: {
      label: "Events", add: "+ Add event", blank: function () { return { title: { en: "", te: "" }, date: "", endDate: "", time: { en: "", te: "" }, venue: { en: "", te: "" }, description: { en: "", te: "" }, image: "" }; },
      name: function (i) { return (i.title && i.title.en) || "New event"; },
      hint: "Events disappear from the website automatically after their date. The Year Plan page is built from this list too.",
      fields: [
        ["title.en", "Event name " + T_EN, "text"], ["title.te", "Event name " + T_TE, "text"],
        ["date", "Date (first day)", "date"], ["endDate", "Last day (only if more than one day)", "date"],
        ["time.en", "Time " + T_EN + " e.g. 10:00 AM", "text"], ["time.te", "Time " + T_TE, "text"],
        ["venue.en", "Place " + T_EN, "text"], ["venue.te", "Place " + T_TE, "text"],
        ["description.en", "Details " + T_EN + " (optional)", "area"], ["description.te", "Details " + T_TE + " (optional)", "area"]
      ]
    },
    sermons: {
      label: "Sermons", add: "+ Add sermon", order: true,
      blank: function () { return { id: "", title: { en: "", te: "" }, date: "" }; },
      name: function (i) { return (i.title && i.title.en) || (i.id ? "Sermon " + i.id : "New sermon"); },
      hint: "Paste the YouTube link of the sermon. Newest sermon should be at the top (use the ↑ ↓ buttons).",
      fields: [
        ["id", "YouTube link", "yt"], ["date", "Date (optional)", "date"],
        ["title.en", "Title " + T_EN + " (optional)", "text"], ["title.te", "Title " + T_TE + " (optional)", "text"]
      ]
    },
    albums: {
      label: "Photo Albums", add: "+ Add album", order: true,
      blank: function () { return { title: { en: "", te: "" }, date: "", url: "", cover: "" }; },
      name: function (i) { return (i.title && i.title.en) || "New album"; },
      hint: "Paste the Google Photos album link. In Google Photos the album must be shared as “Anyone with the link”.",
      fields: [
        ["title.en", "Album name " + T_EN, "text"], ["title.te", "Album name " + T_TE, "text"],
        ["url", "Album link (https://...)", "url"], ["date", "Date (optional)", "date"]
      ]
    },
    pages: {
      label: "Pages", add: "+ Add new page", order: true, append: true,
      blank: function () { return { id: "p" + Date.now().toString(36), title: { en: "", te: "" }, text: { en: "", te: "" }, image: "", menu: true }; },
      name: function (i) { return (i.title && (i.title.en || i.title.te)) || "New page"; },
      hint: "Make new pages (e.g. About Us, Our Beliefs, Prayer). A page appears in the website menu if “Show in menu” is ticked. After Save, the page link is shown under the page. Do not write private or personal details; the website is public.",
      extra: function (i) {
        var base = location.href.replace(/admin\.html.*$/, "") + "page.html?id=" + i.id;
        return '<p class="hint" style="margin:.8rem 0 0">Page link (after Save): <a href="' + esc(base) + '" target="_blank" rel="noopener">' + esc(base) + "</a></p>";
      },
      fields: [
        ["title.en", "Page title " + T_EN + " e.g. About Us", "text"], ["title.te", "Page title " + T_TE, "text"],
        ["text.en", "Page text " + T_EN + " (Enter = new paragraph)", "area"], ["text.te", "Page text " + T_TE, "area"],
        ["image", "Photo link (optional, https://...)", "url"], ["menu", "Show in menu", "check"]
      ]
    },
    home: {
      label: "Home Page", single: true,
      hint: "The top heading line, the welcome message and the Bible verse on the Home page. Leave Telugu empty to show English.",
      fields: [
        ["tagline.en", "Top line under church name " + T_EN, "area"], ["tagline.te", "Top line under church name " + T_TE, "area"],
        ["welcome.en", "Welcome heading " + T_EN, "area"], ["welcome.te", "Welcome heading " + T_TE, "area"],
        ["welcomeText.en", "Welcome message " + T_EN, "area"], ["welcomeText.te", "Welcome message " + T_TE, "area"],
        ["verse.text.en", "Bible verse " + T_EN, "area"], ["verse.text.te", "Bible verse " + T_TE, "area"],
        ["verse.ref.en", "Verse reference " + T_EN + " e.g. John 3:16", "text"], ["verse.ref.te", "Verse reference " + T_TE, "text"]
      ]
    },
    homeSections: {
      label: "Home Sections", add: "+ Add section", order: true, append: true,
      blank: function () { return { title: { en: "", te: "" }, text: { en: "", te: "" } }; },
      name: function (i) { return (i.title && (i.title.en || i.title.te)) || "New section"; },
      hint: "Extra sections shown on the Home page, in this order. Examples: Our Vision, Our Mission, Our Beliefs. Press Enter for a new paragraph. Do not write private or personal details; the website is public.",
      fields: [
        ["title.en", "Heading " + T_EN + " e.g. Our Vision", "text"], ["title.te", "Heading " + T_TE, "text"],
        ["text.en", "Text " + T_EN, "area"], ["text.te", "Text " + T_TE, "area"]
      ]
    },
    ministries: {
      label: "Ministries", add: "+ Add ministry", order: true, append: true,
      blank: function () { return { en: "", te: "" }; },
      name: function (i) { return i.en || i.te || "New ministry"; },
      hint: "The list “Our Ministries” on the Home page.",
      fields: [["en", "Name " + T_EN, "text"], ["te", "Name " + T_TE, "text"]]
    },
    services: {
      label: "Service Times", add: "+ Add service", order: true,
      blank: function () { return { name: { en: "", te: "" }, day: { en: "Every Sunday", te: "ప్రతి ఆదివారం" }, time: { en: "", te: "" } }; },
      name: function (i) { return (i.name && i.name.en) || "New service"; },
      hint: "These appear on the Home page, Contact page and the footer.",
      fields: [
        ["name.en", "Service name " + T_EN, "text"], ["name.te", "Service name " + T_TE, "text"],
        ["day.en", "Day " + T_EN, "text"], ["day.te", "Day " + T_TE, "text"],
        ["time.en", "Time " + T_EN, "text"], ["time.te", "Time " + T_TE, "text"]
      ]
    },
    contact: {
      label: "Contact & Live", single: true,
      hint: "Address, phone and the Watch Live link.",
      fields: [
        ["contact.address.en", "Address " + T_EN, "area"], ["contact.address.te", "Address " + T_TE, "area"],
        ["contact.pastor", "Pastor name", "text"], ["contact.mobile", "Mobile number", "text"],
        ["contact.email", "Email (optional)", "text"],
        ["liveUrl", "Watch Live link (https://...)", "url"], ["channelUrl", "YouTube channel / more sermons link", "url"]
      ]
    }
  };

  var data = null, current = "announcements", dirty = false;
  var db = null, auth = null;

  function defaults() {
    return {
      announcements: clone(C.announcements || []), events: clone(C.events || []), sermons: clone(C.sermons || []), albums: clone(C.albums || []),
      services: clone(C.services || []), contact: clone(C.contact || {}), pages: clone(C.pages || []),
      tagline: clone(C.tagline || {}), welcome: clone(C.welcome || {}), welcomeText: clone(C.welcomeText || {}),
      verse: clone(C.verse || {}), ministries: clone(C.ministries || []), homeSections: clone(C.homeSections || []),
      liveUrl: C.liveUrl || "", channelUrl: C.channelUrl || ""
    };
  }
  function status(msg, kind) { var s = $("#status"); s.textContent = msg || ""; s.className = kind || ""; }
  function markDirty() { dirty = true; status("Unsaved changes", ""); }

  /* ---------- drawing the page ---------- */
  function fieldHtml(f, value, attrs) {
    var path = f[0], label = f[1], type = f[2], v = value;
    if (type === "yt") { v = value ? "https://youtu.be/" + value : ""; }
    var common = ' data-path="' + esc(path) + '"' + attrs;
    var input;
    if (type === "check") {
      return '<label class="fld" style="flex-direction:row;align-items:center;gap:.6rem"><input type="checkbox" style="width:auto;min-height:0"' + common + ' data-type="check"' + (value !== false ? " checked" : "") + "><span>" + esc(label) + "</span></label>";
    }
    if (type === "area") { input = "<textarea" + common + ' rows="3">' + esc(v) + "</textarea>"; }
    else {
      var t = type === "date" ? "date" : (type === "url" || type === "yt") ? "url" : "text";
      input = '<input type="' + t + '"' + common + ' data-type="' + type + '" value="' + esc(v) + '"' + (t === "url" ? ' inputmode="url" placeholder="https://"' : "") + ">";
    }
    return '<label class="fld"><span>' + esc(label) + "</span>" + input + "</label>";
  }
  function isPast(ev) {
    var d = ev.endDate || ev.date; if (!d) { return false; }
    var p = d.split("-"), t = new Date(); t.setHours(0, 0, 0, 0);
    return new Date(+p[0], +p[1] - 1, +p[2]) < t;
  }
  function renderTabs() {
    $("#tabs").innerHTML = Object.keys(TABS).map(function (k) {
      return '<button class="tab" role="tab" type="button" data-tab="' + k + '" aria-selected="' + (k === current) + '">' + TABS[k].label + "</button>";
    }).join("");
  }
  function renderPanel() {
    var T = TABS[current], html = '<p class="hint">' + esc(T.hint) + "</p>";
    if (T.single) {
      html += '<div class="item"><div class="fields">' + T.fields.map(function (f) { return fieldHtml(f, getPath(data, f[0]), ' data-list="_single"'); }).join("") + "</div></div>";
    } else {
      var list = data[current];
      html += '<p><button class="btn btn--navy" type="button" data-act="add">' + esc(T.add) + "</button>" +
        (current === "events" ? ' <button class="small-btn" type="button" data-act="clean">Remove finished events</button>' : "") + "</p>";
      if (!list.length) { html += '<div class="empty">Nothing here yet. Tap “' + esc(T.add) + '”.</div>'; }
      html += list.map(function (item, i) {
        return '<div class="item"><div class="item-head"><h3>' + esc(T.name(item)) +
          (current === "events" && isPast(item) ? '<span class="badge">Finished</span>' : "") + "</h3>" +
          '<div class="item-tools">' +
          (T.order ? '<button class="small-btn" type="button" data-act="up" data-i="' + i + '" aria-label="Move up">↑</button><button class="small-btn" type="button" data-act="down" data-i="' + i + '" aria-label="Move down">↓</button>' : "") +
          '<button class="small-btn danger" type="button" data-act="del" data-i="' + i + '">Delete</button></div></div>' +
          '<div class="fields">' + T.fields.map(function (f) { return fieldHtml(f, getPath(item, f[0]), ' data-list="' + current + '" data-i="' + i + '"'); }).join("") + "</div>" + (T.extra ? T.extra(item) : "") + "</div>";
      }).join("");
    }
    $("#panel").innerHTML = html;
  }
  function renderAll() { renderTabs(); renderPanel(); }

  /* ---------- events from the page ---------- */
  document.addEventListener("input", function (e) {
    var el = e.target; if (!el.matches || !el.matches("[data-path]")) { return; }
    var path = el.getAttribute("data-path"), list = el.getAttribute("data-list"), type = el.getAttribute("data-type");
    var target = list === "_single" ? data : data[list][+el.getAttribute("data-i")];
    var val = el.value;
    if (type === "check") { val = el.checked; }
    if (type === "yt") { val = ytId(val); el.setCustomValidity(val || !el.value ? "" : "Not a YouTube link"); }
    setPath(target, path, val);
    markDirty();
  });
  document.addEventListener("change", function (e) {
    var el = e.target;
    if (el.matches && el.matches('[data-type="yt"]')) {
      var id = ytId(el.value); el.value = id ? "https://youtu.be/" + id : el.value;
      if (!id && el.value) { status("That is not a YouTube link. Please paste the full link.", "err"); }
    }
  });
  document.addEventListener("click", function (e) {
    var b = e.target.closest("button"); if (!b) { return; }
    var tab = b.getAttribute("data-tab"), act = b.getAttribute("data-act"), i = +b.getAttribute("data-i");
    if (tab) { current = tab; renderAll(); return; }
    if (!act) { return; }
    var list = data[current];
    if (act === "add") {
      if (TABS[current].append) { list.push(TABS[current].blank()); markDirty(); renderPanel(); window.scrollTo({ top: document.body.scrollHeight, behavior: "smooth" }); }
      else { list.unshift(TABS[current].blank()); markDirty(); renderPanel(); window.scrollTo({ top: 0, behavior: "smooth" }); }
    }
    else if (act === "del") {
      if (b.getAttribute("data-sure") !== "1") {
        b.setAttribute("data-sure", "1"); b.textContent = "Tap again to delete";
        setTimeout(function () { b.removeAttribute("data-sure"); b.textContent = "Delete"; }, 3000); return;
      }
      list.splice(i, 1); markDirty(); renderPanel();
    }
    else if (act === "up" && i > 0) { list.splice(i - 1, 0, list.splice(i, 1)[0]); markDirty(); renderPanel(); }
    else if (act === "down" && i < list.length - 1) { list.splice(i + 1, 0, list.splice(i, 1)[0]); markDirty(); renderPanel(); }
    else if (act === "clean") {
      var before = list.length; data.events = list.filter(function (x) { return !isPast(x); });
      markDirty(); renderPanel(); status((before - data.events.length) + " finished event(s) removed. Press Save.", "");
    }
  });
  window.addEventListener("beforeunload", function (e) { if (dirty) { e.preventDefault(); e.returnValue = ""; } });

  /* ---------- check and save ---------- */
  function validate() {
    var i, x;
    for (i = 0; i < data.announcements.length; i++) {
      x = data.announcements[i];
      if (!x.text.en && !x.text.te) { return "Announcements: an announcement has no message."; }
      if (x.link && !isUrl(x.link)) { return "Announcements: the link must start with https://"; }
    }
    for (i = 0; i < data.events.length; i++) {
      x = data.events[i];
      if (!x.title.en && !x.title.te) { return "Events: an event has no name."; }
      if (!/^\d{4}-\d{2}-\d{2}$/.test(x.date || "")) { return "Events: “" + (x.title.en || x.title.te) + "” needs a date."; }
      if (x.endDate && x.endDate < x.date) { return "Events: “" + (x.title.en || x.title.te) + "” last day is before the first day."; }
    }
    for (i = 0; i < data.sermons.length; i++) { if (!ytId(data.sermons[i].id)) { return "Sermons: item " + (i + 1) + " needs a valid YouTube link."; } }
    for (i = 0; i < data.albums.length; i++) {
      x = data.albums[i];
      if (!x.title.en && !x.title.te) { return "Albums: an album has no name."; }
      if (!isUrl(x.url)) { return "Albums: “" + (x.title.en || x.title.te) + "” needs a link starting with https://"; }
    }
    for (i = 0; i < data.services.length; i++) { if (!data.services[i].name.en && !data.services[i].name.te) { return "Service Times: a service has no name."; } }
    for (i = 0; i < data.ministries.length; i++) { if (!data.ministries[i].en && !data.ministries[i].te) { return "Ministries: a ministry has no name."; } }
    for (i = 0; i < data.homeSections.length; i++) {
      x = data.homeSections[i];
      if (!x.title.en && !x.title.te && !x.text.en && !x.text.te) { return "Home Sections: a section is empty. Fill it or delete it."; }
    }
    for (i = 0; i < data.pages.length; i++) {
      x = data.pages[i];
      if (!x.title.en && !x.title.te) { return "Pages: a page has no title."; }
      if (x.image && !isUrl(x.image)) { return "Pages: the photo link must start with https://"; }
    }
    if (data.liveUrl && !isUrl(data.liveUrl)) { return "Watch Live link must start with https://"; }
    if (data.channelUrl && !isUrl(data.channelUrl)) { return "YouTube channel link must start with https://"; }
    return "";
  }
  function save() {
    var problem = validate();
    if (problem) { status(problem, "err"); return; }
    var out = clone(data);
    out.events.sort(function (a, b) { return a.date < b.date ? -1 : a.date > b.date ? 1 : 0; });
    out.events.forEach(function (e) { if (!e.endDate) { delete e.endDate; } });
    out.albums.forEach(function (a) { if (!a.cover) { delete a.cover; } });
    out.pages.forEach(function (p) { if (!p.image) { delete p.image; } });
    out.announcements.forEach(function (a) { if (!a.until) { delete a.until; } if (!a.link) { delete a.link; } });
    var btn = $("#save"); btn.disabled = true; status("Saving…", "");
    db.collection("site").doc("content").set({ json: JSON.stringify(out), updatedAt: firebase.firestore.FieldValue.serverTimestamp() })
      .then(function () { dirty = false; data = out; status("Saved ✔ The website is updated.", "ok"); renderPanel(); })
      .catch(function (err) {
        status(err && err.code === "permission-denied"
          ? "This Google account is not allowed to save. Sign in with the admin account."
          : "Could not save. Check your internet and try again.", "err");
      })
      .then(function () { btn.disabled = false; });
  }

  /* ---------- sign in ---------- */
  function showLogin(msg) { $("#login-view").hidden = false; $("#app-view").hidden = true; $("#login-msg").textContent = msg || ""; }
  function boot() {
    if (!cfg || !cfg.projectId || /YOUR_/.test(String(cfg.apiKey) + String(cfg.projectId)) || typeof firebase === "undefined") {
      showLogin(); $("#setup-note").hidden = false; $("#signin").disabled = true; return;
    }
    firebase.initializeApp(cfg);
    auth = firebase.auth(); db = firebase.firestore();
    $("#signin").addEventListener("click", function () {
      auth.signInWithPopup(new firebase.auth.GoogleAuthProvider()).catch(function (err) {
        $("#login-msg").textContent = err && err.code === "auth/unauthorized-domain"
          ? "This website address is not added in Firebase → Authentication → Settings → Authorized domains."
          : "Sign-in did not complete. Please try again.";
      });
    });
    $("#signout").addEventListener("click", function () { auth.signOut(); });
    $("#save").addEventListener("click", save);
    auth.onAuthStateChanged(function (user) {
      if (!user) { showLogin(); return; }
      $("#login-view").hidden = true; $("#app-view").hidden = false; $("#who").textContent = user.email;
      status("Loading…", "");
      db.collection("site").doc("content").get().then(function (snap) {
        var d = defaults();
        if (snap.exists && snap.data().json) { try { Object.assign(d, JSON.parse(snap.data().json)); } catch (e) {} }
        d.contact = d.contact || {};
        d.announcements = d.announcements || [];
        d.pages = d.pages || [];
        d.ministries = d.ministries || []; d.homeSections = d.homeSections || [];
        ["tagline", "welcome", "welcomeText"].forEach(function (k) { d[k] = d[k] || { en: "", te: "" }; });
        d.verse = d.verse || { text: { en: "", te: "" }, ref: { en: "", te: "" } };
        d.verse.text = d.verse.text || { en: "", te: "" }; d.verse.ref = d.verse.ref || { en: "", te: "" };
        data = d; dirty = false; status("", ""); renderAll();
      }).catch(function () { data = defaults(); status("Could not load saved data; showing the original content.", "err"); renderAll(); });
    });
  }
  boot();
})();
