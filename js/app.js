/* EduPath – shared application core: storage, accounts, utilities, header/footer, toasts, modals, reminders. */
(function () {
  "use strict";
  var C = window.EDUPATH_CONFIG, D = window.EDUPATH_DATA;
  var EP = window.EP = {};

  /* =============== Storage (with in-memory fallback if localStorage is blocked) =============== */
  var mem = {}, canLS = true;
  try { localStorage.setItem("__t", "1"); localStorage.removeItem("__t"); } catch (e) { canLS = false; }
  var S = EP.store = {
    get: function (k, d) {
      try {
        var raw = canLS ? localStorage.getItem(C.storagePrefix + k) : mem[k];
        return raw == null ? d : JSON.parse(raw);
      } catch (e) { return d; }
    },
    set: function (k, v) {
      try {
        var raw = JSON.stringify(v);
        if (canLS) localStorage.setItem(C.storagePrefix + k, raw); else mem[k] = raw;
        return true;
      } catch (e) {
        if (EP.ui && EP.ui.toast) EP.ui.toast("Could not save – browser storage is full or blocked.", "error");
        return false;
      }
    },
    del: function (k) { try { if (canLS) localStorage.removeItem(C.storagePrefix + k); else delete mem[k]; } catch (e) {} },
    keys: function () {
      var out = [];
      if (!canLS) return Object.keys(mem);
      for (var i = 0; i < localStorage.length; i++) {
        var k = localStorage.key(i);
        if (k.indexOf(C.storagePrefix) === 0) out.push(k.slice(C.storagePrefix.length));
      }
      return out;
    }
  };

  /* =============== Utilities =============== */
  var U = EP.util = {
    esc: function (s) {
      return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
        return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
      });
    },
    $: function (sel, root) { return (root || document).querySelector(sel); },
    $$: function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); },
    uid: function (p) { return (p || "id") + "-" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); },
    todayISO: function () { return U.isoDate(new Date()); },
    isoDate: function (d) {
      var m = d.getMonth() + 1, day = d.getDate();
      return d.getFullYear() + "-" + (m < 10 ? "0" : "") + m + "-" + (day < 10 ? "0" : "") + day;
    },
    parseDate: function (iso) { if (!iso) return null; var p = iso.split("-"); return new Date(+p[0], +p[1] - 1, +p[2]); },
    addDays: function (iso, n) { var d = U.parseDate(iso); d.setDate(d.getDate() + n); return U.isoDate(d); },
    daysUntil: function (iso) {
      if (!iso) return null;
      var t = U.parseDate(U.todayISO()), d = U.parseDate(iso);
      return Math.round((d - t) / 86400000);
    },
    fmtDate: function (iso) {
      if (!iso) return "–";
      var d = U.parseDate(iso);
      return d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
    },
    domainOf: function (url) { try { return new URL(url).hostname.replace(/^www\./, ""); } catch (e) { return ""; } },
    debounce: function (fn, ms) { var t; return function () { var a = arguments, c = this; clearTimeout(t); t = setTimeout(function () { fn.apply(c, a); }, ms); }; },
    plural: function (n, one, many) { return n + " " + (n === 1 ? one : (many || one + "s")); },
    qs: function () {
      var o = {}, s = location.search.replace(/^\?/, "");
      if (!s) return o;
      s.split("&").forEach(function (p) { var kv = p.split("="); if (kv[0]) o[decodeURIComponent(kv[0])] = decodeURIComponent((kv[1] || "").replace(/\+/g, " ")); });
      return o;
    },
    download: function (filename, text, mime) {
      var blob = new Blob([text], { type: mime || "text/plain" }), a = document.createElement("a");
      a.href = URL.createObjectURL(blob); a.download = filename;
      document.body.appendChild(a); a.click();
      setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500);
    },
    /* Pure-JS SHA-256 (works on http:// and file:// where crypto.subtle may be unavailable). Demo-grade only. */
    sha256: function (str) {
      function rr(n, x) { return (x >>> n) | (x << (32 - n)); }
      var K = [], H = [], i, j;
      var isP = function (n) { for (var k = 2; k * k <= n; k++) if (n % k === 0) return false; return true; };
      var frac = function (x) { return ((x - Math.floor(x)) * 4294967296) | 0; };
      for (var c = 2, n = 0; n < 64; c++) if (isP(c)) { if (n < 8) H[n] = frac(Math.pow(c, 0.5)); K[n++] = frac(Math.pow(c, 1 / 3)); }
      var bytes = unescape(encodeURIComponent(str)), len = bytes.length, w = [], total = (((len + 8) >> 6) << 4) + 16;
      for (i = 0; i < total; i++) w[i] = 0;
      for (i = 0; i < len; i++) w[i >> 2] |= bytes.charCodeAt(i) << (24 - (i % 4) * 8);
      w[len >> 2] |= 0x80 << (24 - (len % 4) * 8);
      w[(((len + 8) >> 6) << 4) + 15] = len * 8;
      for (j = 0; j < w.length; j += 16) {
        var W = w.slice(j, j + 16), h = H.slice(0), a, b, e;
        for (i = 0; i < 64; i++) {
          if (i >= 16) {
            var w15 = W[i - 15], w2 = W[i - 2];
            W[i] = (W[i - 16] + (rr(7, w15) ^ rr(18, w15) ^ (w15 >>> 3)) + W[i - 7] + (rr(17, w2) ^ rr(19, w2) ^ (w2 >>> 10))) | 0;
          }
          var s1 = rr(6, h[4]) ^ rr(11, h[4]) ^ rr(25, h[4]);
          var ch = (h[4] & h[5]) ^ (~h[4] & h[6]);
          var t1 = (h[7] + s1 + ch + K[i] + (W[i] | 0)) | 0;
          var s0 = rr(2, h[0]) ^ rr(13, h[0]) ^ rr(22, h[0]);
          var mj = (h[0] & h[1]) ^ (h[0] & h[2]) ^ (h[1] & h[2]);
          var t2 = (s0 + mj) | 0;
          h = [(t1 + t2) | 0, h[0], h[1], h[2], (h[3] + t1) | 0, h[4], h[5], h[6]];
        }
        for (i = 0; i < 8; i++) H[i] = (H[i] + h[i]) | 0;
      }
      var out = "";
      for (i = 0; i < 8; i++) for (j = 3; j >= 0; j--) { var b2 = (H[i] >> (j * 8)) & 255; out += (b2 < 16 ? "0" : "") + b2.toString(16); }
      return out;
    },
    /* Calendar file (.ics) for a closing date with an alarm */
    makeICS: function (s, daysBefore) {
      var d = (s.closes || "").replace(/-/g, "");
      var next = U.addDays(s.closes, 1).replace(/-/g, "");
      var now = new Date().toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";
      var esc = function (t) { return String(t).replace(/([,;\\])/g, "\\$1").replace(/\n/g, "\\n"); };
      return ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//EduPath//Deadlines//EN", "BEGIN:VEVENT",
        "UID:" + s.id + "-" + d + "@edupath", "DTSTAMP:" + now, "DTSTART;VALUE=DATE:" + d, "DTEND;VALUE=DATE:" + next,
        "SUMMARY:" + esc("Deadline: " + s.name),
        "DESCRIPTION:" + esc("Confirm the date and apply only on the official site: " + s.officialUrl),
        "BEGIN:VALARM", "ACTION:DISPLAY", "DESCRIPTION:" + esc(s.name + " closes soon"), "TRIGGER:-P" + (daysBefore || 7) + "D", "END:VALARM",
        "END:VEVENT", "END:VCALENDAR"].join("\r\n");
    }
  };

  /* =============== Seeding =============== */
  EP.seed = function (force) {
    if (!force && S.get("seeded")) return;
    var today = U.todayISO();
    var sch = D.SCHOLARSHIPS.map(function (s) {
      var o = JSON.parse(JSON.stringify(s));
      if (o.win) { o.opens = U.addDays(today, o.win[0]); o.closes = U.addDays(today, o.win[1]); } else { o.opens = null; o.closes = null; }
      delete o.win;
      o.datesVerified = false; o.lastVerified = null; o.statusOverride = "";
      return o;
    });
    S.set("scholarships", sch);
    S.set("resources", JSON.parse(JSON.stringify(D.RESOURCES)).map(function (r) { r.lastChecked = null; return r; }));
    S.set("users", D.DEMO_USERS);
    var demo = JSON.parse(JSON.stringify(D.DEMO_LEARNER_DATA));
    demo.apps.ngcdf.updated = today;
    S.set("ud:u-demo", demo);
    if (force) S.del("notified");
    S.set("messages", S.get("messages", []));
    S.set("seeded", { version: C.seedVersion, on: today });
  };

  EP.scholarships = function () { return S.get("scholarships", []); };
  EP.scholarship = function (id) { return EP.scholarships().filter(function (s) { return s.id === id; })[0] || null; };
  EP.resources = function () { return S.get("resources", []); };

  /* =============== Status helpers =============== */
  EP.statusOf = function (s) {
    if (s.statusOverride) return s.statusOverride;
    if (!s.opens && !s.closes) return "rolling";
    var today = U.todayISO();
    if (s.opens && today < s.opens) return "upcoming";
    if (s.closes && today > s.closes) return "closed";
    return "open";
  };
  EP.statusLabel = function (st) { return { open: "Open", upcoming: "Upcoming", closed: "Closed", rolling: "Check provider" }[st] || st; };
  EP.statusPill = function (s) {
    var st = EP.statusOf(s), extra = "";
    if (st === "open" && s.closes) {
      var d = U.daysUntil(s.closes);
      if (d <= C.closingSoonDays) { st = "soon"; extra = d <= 0 ? " – closes today" : " – " + d + (d === 1 ? " day left" : " days left"); }
    }
    var label = st === "soon" ? "Closing soon" + extra : EP.statusLabel(st);
    return '<span class="pill pill-' + st + '">' + U.esc(label) + "</span>";
  };

  /* =============== Accounts =============== */
  EP.users = function () { return S.get("users", []); };
  EP.me = function () {
    var ses = S.get("session"); if (!ses) return null;
    return EP.users().filter(function (u) { return u.id === ses.userId; })[0] || null;
  };
  EP.userKey = function () { var m = EP.me(); return "ud:" + (m ? m.id : "guest"); };
  function blankUD() { return { profile: {}, saved: [], reminders: {}, apps: {}, docs: {}, checks: {}, resSaved: [] }; }
  EP.ud = function () {
    var d = S.get(EP.userKey(), null) || blankUD(), b = blankUD();
    Object.keys(b).forEach(function (k) { if (d[k] == null) d[k] = b[k]; });
    return d;
  };
  EP.saveUD = function (d) { S.set(EP.userKey(), d); document.dispatchEvent(new CustomEvent("ep:change")); };
  EP.hash = function (salt, pw) { return U.sha256(salt + ":" + pw); };

  function mergeGuest(userId) {
    var g = S.get("ud:guest", null); if (!g) return;
    var u = S.get("ud:" + userId, null) || blankUD(), b = blankUD();
    Object.keys(b).forEach(function (k) { if (u[k] == null) u[k] = b[k]; });
    (g.saved || []).forEach(function (id) { if (u.saved.indexOf(id) < 0) u.saved.push(id); });
    (g.resSaved || []).forEach(function (id) { if (u.resSaved.indexOf(id) < 0) u.resSaved.push(id); });
    Object.keys(g.reminders || {}).forEach(function (k) { if (!(k in u.reminders)) u.reminders[k] = g.reminders[k]; });
    Object.keys(g.apps || {}).forEach(function (k) { if (!(k in u.apps)) u.apps[k] = g.apps[k]; });
    Object.keys(g.docs || {}).forEach(function (k) { if (g.docs[k]) u.docs[k] = true; });
    Object.keys(g.checks || {}).forEach(function (k) { if (!(k in u.checks)) u.checks[k] = g.checks[k]; });
    if (!Object.keys(u.profile).length) u.profile = g.profile || {};
    S.set("ud:" + userId, u); S.del("ud:guest");
  }

  EP.login = function (email, pw) {
    email = (email || "").trim().toLowerCase();
    var u = EP.users().filter(function (x) { return x.email === email; })[0];
    if (!u || EP.hash(u.salt, pw) !== u.hash) return { ok: false, error: "Email or password is not correct." };
    S.set("session", { userId: u.id, at: Date.now() });
    mergeGuest(u.id);
    document.dispatchEvent(new CustomEvent("ep:change"));
    return { ok: true, user: u };
  };
  EP.register = function (name, email, pw) {
    name = (name || "").trim(); email = (email || "").trim().toLowerCase();
    if (name.length < 2) return { ok: false, error: "Please enter your name." };
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return { ok: false, error: "Please enter a valid email address." };
    if ((pw || "").length < 6) return { ok: false, error: "Password must have at least 6 characters." };
    var users = EP.users();
    if (users.some(function (x) { return x.email === email; })) return { ok: false, error: "That email is already registered. Try logging in." };
    var salt = U.uid("s"), u = { id: U.uid("u"), name: name, email: email, role: "learner", salt: salt, hash: EP.hash(salt, pw), created: U.todayISO() };
    users.push(u); S.set("users", users);
    S.set("session", { userId: u.id, at: Date.now() });
    mergeGuest(u.id);
    document.dispatchEvent(new CustomEvent("ep:change"));
    return { ok: true, user: u };
  };
  EP.logout = function () { S.del("session"); document.dispatchEvent(new CustomEvent("ep:change")); };

  /* =============== Saved / reminders / tracker =============== */
  EP.isSaved = function (id) { return EP.ud().saved.indexOf(id) >= 0; };
  EP.toggleSave = function (id) {
    var d = EP.ud(), i = d.saved.indexOf(id), on;
    if (i >= 0) { d.saved.splice(i, 1); on = false; } else { d.saved.push(id); on = true; }
    EP.saveUD(d);
    var s = EP.scholarship(id);
    EP.ui.toast(on ? "Saved: " + (s ? s.name : "") : "Removed from saved", on ? "ok" : "info");
    return on;
  };
  EP.setReminder = function (id, days) {
    var d = EP.ud();
    if (days) { d.reminders[id] = +days; if (d.saved.indexOf(id) < 0) d.saved.push(id); } else delete d.reminders[id];
    EP.saveUD(d);
  };
  EP.setApp = function (id, status, note) {
    var d = EP.ud(), cur = d.apps[id] || {};
    d.apps[id] = { status: status != null ? status : (cur.status || "notstarted"), note: note != null ? note : (cur.note || ""), updated: U.todayISO() };
    EP.saveUD(d);
  };
  EP.APP_STATUS = [
    ["notstarted", "Not started"], ["preparing", "Preparing documents"], ["submitted", "Submitted"],
    ["waiting", "Waiting for reply"], ["awarded", "Awarded"], ["declined", "Not successful"]
  ];
  EP.matchScore = function (s, prof) {
    if (!prof || !prof.level) return null;
    var sc = 0, max = 0;
    max += 40; if (s.levels.indexOf(prof.level) >= 0) sc += 40;
    max += 25; if (prof.need === "high" || prof.need === "some") { if (s.needBased) sc += 25; } else sc += 25;
    max += 20; if (!prof.study || prof.study === "either" || (prof.study === "Kenya" && s.country === "Kenya") || (prof.study === "abroad" && s.country !== "Kenya")) sc += 20;
    max += 15; if (!prof.interest || prof.interest === "All subjects" || s.subject === "All subjects" || s.subject === prof.interest) sc += 15;
    return Math.round(sc / max * 100);
  };
  /* Deadlines the user should hear about: reminders due, or saved items closing within the soon window */
  EP.dueAlerts = function () {
    var d = EP.ud(), out = [];
    EP.scholarships().forEach(function (s) {
      if (EP.statusOf(s) !== "open" || !s.closes) return;
      var left = U.daysUntil(s.closes), rem = d.reminders[s.id], saved = d.saved.indexOf(s.id) >= 0;
      var app = d.apps[s.id], doneApp = app && ["submitted", "waiting", "awarded", "declined"].indexOf(app.status) >= 0;
      if (doneApp) return;
      if ((rem != null && left <= rem) || (saved && left <= C.closingSoonDays)) out.push({ s: s, left: left });
    });
    return out.sort(function (a, b) { return a.left - b.left; });
  };

  /* =============== UI: icons, toast, modal, confirm =============== */
  var ICONS = {
    book: '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5v-15Z"/><path d="M4 20.5A2.5 2.5 0 0 0 6.5 23H20v-5"/>',
    cap: '<path d="M2 9l10-5 10 5-10 5L2 9Z"/><path d="M6 11.5V16c0 1.5 3 3 6 3s6-1.5 6-3v-4.5"/><path d="M22 9v6"/>',
    tools: '<path d="M14.5 6.5a4 4 0 0 0-5 5L3 18l3 3 6.5-6.5a4 4 0 0 0 5-5l-2.5 2.5-2.5-.5-.5-2.5L14.5 6.5Z"/>',
    coin: '<circle cx="12" cy="12" r="9"/><path d="M14.5 9a3 3 0 0 0-5 1.5c0 3 5 1.5 5 4.5a3 3 0 0 1-5 1.5M12 6.5v1.5M12 16v1.5"/>',
    heart: '<path d="M12 21s-7.5-4.6-9.5-9.2C1 8.2 3.2 5 6.4 5c2 0 3.5 1.1 4.6 2.6C12.100 6.100 13.600 5 15.600 5c3.200 0 5.400 3.200 3.900 6.800C19.500 16.400 12 21 12 21Z"/>',
    bell: '<path d="M6 9a6 6 0 1 1 12 0c0 6 2.500 7.500 2.500 7.500h-17S6 15 6 9Z"/><path d="M10 20a2 2 0 0 0 4 0"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.500-3.500"/>',
    check: '<path d="m4 12.500 5 5L20 6.500"/>',
    ext: '<path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>',
    menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
    close: '<path d="M6 6l12 12M18 6 6 18"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3.500-6 8-6s8 2 8 6"/>',
    cal: '<rect x="3.500" y="5" width="17" height="16" rx="2"/><path d="M8 3v4M16 3v4M3.500 10h17"/>',
    shield: '<path d="M12 3l8 3v6c0 5-3.500 8-8 9-4.500-1-8-4-8-9V6l8-3Z"/><path d="m9 12 2 2 4-4"/>',
    arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    file: '<path d="M6 3h8l5 5v13H6V3Z"/><path d="M14 3v5h5"/>',
    print: '<path d="M7 9V3h10v6M7 17H4v-7h16v7h-3"/><rect x="7" y="14" width="10" height="7"/>',
    share: '<circle cx="6" cy="12" r="2.500"/><circle cx="18" cy="6" r="2.500"/><circle cx="18" cy="18" r="2.500"/><path d="m8.200 10.800 7.600-3.600M8.200 13.200l7.600 3.600"/>'
  };
  EP.icon = function (n, cls) {
    return '<svg class="ico ' + (cls || "") + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' + (ICONS[n] || "") + "</svg>";
  };

  var ui = EP.ui = {};
  ui.toast = function (msg, type) {
    var host = U.$("#toasts");
    if (!host) { host = document.createElement("div"); host.id = "toasts"; host.setAttribute("aria-live", "polite"); host.setAttribute("role", "status"); document.body.appendChild(host); }
    var t = document.createElement("div");
    t.className = "toast toast-" + (type || "info"); t.textContent = msg;
    host.appendChild(t);
    requestAnimationFrame(function () { t.classList.add("in"); });
    setTimeout(function () { t.classList.remove("in"); setTimeout(function () { t.remove(); }, 300); }, 4200);
  };
  ui.modal = function (opts) {
    var prev = document.activeElement;
    var wrap = document.createElement("div");
    wrap.className = "modal-wrap";
    wrap.innerHTML = '<div class="modal ' + (opts.wide ? "modal-wide" : "") + '" role="dialog" aria-modal="true" aria-labelledby="mTitle">' +
      '<div class="modal-head"><h2 id="mTitle">' + U.esc(opts.title || "") + '</h2><button class="icon-btn" type="button" data-close aria-label="Close">' + EP.icon("close") + '</button></div>' +
      '<div class="modal-body">' + (opts.html || "") + "</div>" + (opts.footer ? '<div class="modal-foot">' + opts.footer + "</div>" : "") + "</div>";
    document.body.appendChild(wrap);
    document.body.classList.add("no-scroll");
    function close() {
      wrap.remove(); document.removeEventListener("keydown", onKey);
      if (!U.$(".modal-wrap")) document.body.classList.remove("no-scroll");
      if (prev && prev.focus) prev.focus();
      if (opts.onClose) opts.onClose();
    }
    function onKey(e) {
      if (e.key === "Escape") close();
      if (e.key === "Tab") {
        var f = U.$$("a[href],button:not([disabled]),input,select,textarea", wrap).filter(function (x) { return x.offsetParent !== null; });
        if (!f.length) return;
        var first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    }
    wrap.addEventListener("click", function (e) { if (e.target === wrap || e.target.closest("[data-close]")) close(); });
    document.addEventListener("keydown", onKey);
    var first = U.$("input,select,textarea,button:not([data-close])", wrap) || U.$("[data-close]", wrap);
    if (first) first.focus();
    if (opts.onOpen) opts.onOpen(wrap, close);
    return { el: wrap, close: close };
  };
  ui.confirm = function (msg, okLabel) {
    return new Promise(function (resolve) {
      var done = false;
      var m = ui.modal({
        title: "Please confirm", html: "<p>" + U.esc(msg) + "</p>",
        footer: '<button class="btn btn-ghost" data-close type="button">Cancel</button><button class="btn btn-danger" id="cfOk" type="button">' + U.esc(okLabel || "Yes, continue") + "</button>",
        onClose: function () { if (!done) resolve(false); }
      });
      U.$("#cfOk", m.el).addEventListener("click", function () { done = true; m.close(); resolve(true); });
    });
  };

  /* =============== Layout: header / footer =============== */
  var NAV = [
    ["home", "index.html", "Home"], ["scholarships", "scholarships.html", "Scholarships"],
    ["guidance", "guidance.html", "Application Guidance"], ["resources", "resources.html", "Resources"], ["about", "about.html", "About"]
  ];
  var LOGO = '<svg class="logo-mark" viewBox="0 0 48 48" aria-hidden="true"><rect width="48" height="48" rx="12" fill="#0B2545"/>' +
    '<path d="M24 9 8.500 17 24 25l15.500-8L24 9Z" fill="#fff"/><path d="M15 21v6.500c0 2.200 4 4.500 9 4.500s9-2.300 9-4.500V21l-9 4.600L15 21Z" fill="#CFE3EC"/>' +
    '<path d="M39.500 17v9" stroke="#E9A23B" stroke-width="2.200" stroke-linecap="round"/><circle cx="39.500" cy="28.500" r="2.200" fill="#E9A23B"/>' +
    '<path d="M7 41c6-6 10 1 16-3s9-7 18-3" stroke="#2BB3A3" stroke-width="2.600" fill="none" stroke-linecap="round"/></svg>';
  EP.logo = LOGO;

  function renderHeader() {
    var host = U.$("#app-header"); if (!host) return;
    var page = document.body.getAttribute("data-page") || "";
    var me = EP.me(), d = EP.ud(), alerts = EP.dueAlerts();
    var nav = NAV.map(function (n) {
      return '<a href="' + n[1] + '"' + (page === n[0] ? ' aria-current="page"' : "") + ">" + n[2] + "</a>";
    }).join("");
    var acct = me
      ? '<div class="acct"><button class="acct-btn" type="button" aria-haspopup="true" aria-expanded="false" id="acctBtn"><span class="avatar">' + U.esc(me.name.charAt(0).toUpperCase()) + '</span><span class="acct-name">' + U.esc(me.name.split(" ")[0]) + '</span></button>' +
        '<div class="menu" id="acctMenu" hidden><a href="account.html">My dashboard</a><a href="account.html#saved">Saved &amp; tracker</a><a href="account.html#documents">My documents</a>' +
        (me.role === "admin" ? '<a href="admin.html">Admin</a>' : "") + '<button type="button" id="logoutBtn">Log out</button></div></div>'
      : '<a class="btn btn-primary btn-sm" href="account.html">Login / Register</a>';
    host.innerHTML =
      '<div class="topbar"><div class="wrap topbar-in"><span>Free for every learner. We never charge to apply.</span><span class="topbar-r">' + U.esc(C.location) + "</span></div></div>" +
      '<header class="site-header"><div class="wrap header-in">' +
      '<a class="brand" href="index.html" aria-label="EduPath home">' + LOGO + '<span class="brand-text"><strong>' + U.esc(C.siteName) + '</strong><small>' + U.esc(C.tagline) + "</small></span></a>" +
      '<nav class="main-nav" id="mainNav" aria-label="Main">' + nav +
      '<div class="nav-extra"><a href="account.html#saved">Saved (' + d.saved.length + ')</a><a href="account.html">' + (me ? "My dashboard" : "Login / Register") + "</a></div></nav>" +
      '<div class="header-tools">' +
      '<a class="tool-btn" href="account.html#saved" aria-label="Saved scholarships: ' + d.saved.length + '">' + EP.icon("heart") + '<span class="badge' + (d.saved.length ? "" : " zero") + '">' + d.saved.length + "</span></a>" +
      '<div class="notif"><button class="tool-btn" id="bellBtn" type="button" aria-haspopup="true" aria-expanded="false" aria-label="Deadline alerts: ' + alerts.length + '">' + EP.icon("bell") + '<span class="badge badge-alert' + (alerts.length ? "" : " zero") + '">' + alerts.length + "</span></button>" +
      '<div class="menu menu-wide" id="bellMenu" hidden>' + bellHTML(alerts) + "</div></div>" +
      acct +
      '<button class="tool-btn menu-toggle" id="navToggle" type="button" aria-expanded="false" aria-controls="mainNav" aria-label="Menu">' + EP.icon("menu") + "</button></div></div></header>";
    wireHeader();
  }
  function bellHTML(alerts) {
    if (!alerts.length) return '<p class="menu-empty">No deadlines to watch right now. Save a scholarship or set a reminder to see alerts here.</p>';
    return '<p class="menu-title">Deadlines to watch</p>' + alerts.slice(0, 5).map(function (a) {
      return '<a class="alert-item" href="scholarship.html?id=' + encodeURIComponent(a.s.id) + '"><strong>' + U.esc(a.s.name) + '</strong><span>' +
        (a.left <= 0 ? "Closes today" : "Closes in " + U.plural(a.left, "day")) + " · " + U.fmtDate(a.s.closes) + "</span></a>";
    }).join("");
  }
  function wireHeader() {
    var t = U.$("#navToggle"), nav = U.$("#mainNav");
    t.addEventListener("click", function () {
      var open = nav.classList.toggle("open");
      t.setAttribute("aria-expanded", open); t.innerHTML = EP.icon(open ? "close" : "menu");
    });
    function pop(btnSel, menuSel) {
      var b = U.$(btnSel), m = U.$(menuSel); if (!b || !m) return;
      b.addEventListener("click", function (e) {
        e.stopPropagation();
        var open = m.hidden; U.$$(".menu").forEach(function (x) { x.hidden = true; }); U.$$("[aria-haspopup]").forEach(function (x) { x.setAttribute("aria-expanded", "false"); });
        m.hidden = !open; b.setAttribute("aria-expanded", open);
      });
    }
    pop("#bellBtn", "#bellMenu"); pop("#acctBtn", "#acctMenu");
    document.addEventListener("click", function (e) { if (!e.target.closest(".menu")) U.$$(".menu").forEach(function (x) { x.hidden = true; }); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") U.$$(".menu").forEach(function (x) { x.hidden = true; }); });
    var lo = U.$("#logoutBtn");
    if (lo) lo.addEventListener("click", function () { EP.logout(); ui.toast("You have been logged out.", "info"); if (/account|admin/.test(location.pathname)) location.href = "index.html"; });
  }

  function renderFooter() {
    var host = U.$("#app-footer"); if (!host) return;
    var c = C.contact, wa = c.whatsapp ? "https://wa.me/" + c.whatsapp : "contact.html";
    host.innerHTML =
      '<footer class="site-footer"><div class="wrap">' +
      '<div class="foot-grid"><div><a class="brand brand-light" href="index.html">' + LOGO + '<span class="brand-text"><strong>' + U.esc(C.siteName) + "</strong><small>" + U.esc(C.tagline) + "</small></span></a>" +
      "<p class=\"foot-note\">Helping learners in Majengo and across Kenya find scholarships, apply with confidence and keep learning for free.</p></div>" +
      '<div><h3>Explore</h3><ul><li><a href="scholarships.html">Scholarships</a></li><li><a href="guidance.html">Application Guidance</a></li><li><a href="resources.html">Resources</a></li><li><a href="account.html">My account</a></li></ul></div>' +
      '<div><h3>EduPath</h3><ul><li><a href="about.html">About</a></li><li><a href="contact.html">Contact</a></li><li><a href="privacy.html">Privacy</a></li><li><a href="terms.html">Terms</a></li></ul></div>' +
      '<div><h3>Follow us</h3><ul><li><a href="' + U.esc(C.social.facebook) + '" target="_blank" rel="noopener noreferrer">Facebook</a></li>' +
      '<li><a href="' + U.esc(wa) + '"' + (c.whatsapp ? ' target="_blank" rel="noopener noreferrer"' : "") + ">WhatsApp</a></li>" +
      '<li><a href="' + U.esc(C.social.instagram) + '" target="_blank" rel="noopener noreferrer">Instagram</a></li></ul></div></div>' +
      '<div class="foot-bottom"><p><a href="about.html">About</a> · <a href="contact.html">Contact</a> · <a href="privacy.html">Privacy</a> · <a href="terms.html">Terms</a></p>' +
      "<p>© " + C.year + " " + U.esc(C.siteName) + ". EduPath shares information only and is not a funder. Always confirm dates and requirements on the official site." +
      (C.creator ? " Created by " + U.esc(C.creator) + "." : "") + "</p></div></div></footer>";
  }

  /* On first load of each day, remind about due deadlines (toast) */
  function dailyReminderToasts() {
    var seen = S.get("notified", {}), today = U.todayISO(), d = EP.ud(), n = 0, changed = false;
    EP.dueAlerts().forEach(function (a) {
      if (d.reminders[a.s.id] == null) return;
      var key = EP.userKey() + ":" + a.s.id;
      if (seen[key] === today || n >= 2) return;
      seen[key] = today; changed = true; n++;
      ui.toast("Reminder: " + a.s.name + (a.left <= 0 ? " closes today." : " closes in " + U.plural(a.left, "day") + "."), "warn");
    });
    if (changed) S.set("notified", seen);
  }

  /* Notice that dates are indicative (used on pages that show dates) */
  EP.sampleNotice = function () {
    return '<div class="notice notice-warn" role="note"><strong>Confirm before you apply.</strong> Dates and amounts shown here are for guidance and some are sample dates. Always check the official site or office for the current details.</div>';
  };

  /* Refresh header when data changes */
  document.addEventListener("ep:change", function () { renderHeader(); });

  /* Boot */
  EP.boot = function (fn) {
    function go() {
      EP.seed(false);
      renderHeader(); renderFooter();
      if (fn) fn();
      dailyReminderToasts();
      if ("serviceWorker" in navigator && /^https?:$/.test(location.protocol)) {
        navigator.serviceWorker.register("sw.js").catch(function () {});
      }
    }
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", go); else go();
  };
})();
