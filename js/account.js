(function () {
  "use strict";
  var EP = window.EP, U = EP.util, D = window.EDUPATH_DATA, C = window.EDUPATH_CONFIG;
  var TABS = [["overview", "Overview"], ["saved", "Saved & tracker"], ["reminders", "Reminders"], ["documents", "My documents"], ["profile", "Profile"], ["data", "My data"]];
  var tab = "overview";

  /* ---------------- Logged-out view ---------------- */
  function authView() {
    var demo = C.demoMode
      ? '<div class="demo-box"><strong>Demo accounts (for presentation)</strong><br>Learner: <code>learner@edupath.demo</code> / <code>Learner#2026</code><br>Admin: <code>admin@edupath.demo</code> / <code>Admin#2026</code>' +
        '<div style="margin-top:.5rem;display:flex;gap:.5rem;flex-wrap:wrap"><button class="btn btn-ghost btn-sm" type="button" data-fill="learner">Fill learner</button><button class="btn btn-ghost btn-sm" type="button" data-fill="admin">Fill admin</button></div></div>' : "";
    var guest = EP.ud();
    U.$("#acct").innerHTML = '<div class="split"><div class="card auth-box" style="margin:0;max-width:none">' +
      '<div class="tabs" role="tablist"><button type="button" role="tab" aria-selected="true" data-mode="login">Login</button><button type="button" role="tab" aria-selected="false" data-mode="register">Register</button></div>' +
      '<form id="authForm" novalidate><div class="field" id="nameField" hidden><label for="aName">Your name</label><input id="aName" type="text" autocomplete="name"></div>' +
      '<div class="field"><label for="aEmail">Email</label><input id="aEmail" type="email" autocomplete="email" inputmode="email"></div>' +
      '<div class="field"><label for="aPass">Password</label><input id="aPass" type="password" autocomplete="current-password"><div class="hint" id="passHint">At least 6 characters.</div></div>' +
      '<div class="err" id="authErr" role="alert" style="margin-bottom:.8rem"></div>' +
      '<button class="btn btn-primary btn-block" type="submit" id="authBtn">Login</button></form>' + demo + "</div>" +
      '<aside class="stack"><div class="card"><h3>Why create a free profile?</h3><ul class="tick list-clean small"><li>Keep saved scholarships and reminders private on shared computers.</li><li>Track each application from “preparing” to “awarded”.</li><li>Tick off your documents once and reuse them everywhere.</li></ul></div>' +
      '<div class="card"><h3>Prefer not to sign in?</h3><p class="small">You can browse and save as a guest. You currently have <strong>' + U.plural(guest.saved.length, "saved scholarship") + '</strong> as a guest – they will move into your profile when you log in.</p><a class="btn btn-ghost btn-block" href="scholarships.html">Continue as guest</a></div></aside></div>';

    var mode = "login", form = U.$("#authForm");
    U.$$("[data-mode]").forEach(function (b) {
      b.addEventListener("click", function () {
        mode = b.getAttribute("data-mode");
        U.$$("[data-mode]").forEach(function (x) { x.setAttribute("aria-selected", x === b); });
        U.$("#nameField").hidden = mode !== "register";
        U.$("#authBtn").textContent = mode === "register" ? "Create my profile" : "Login";
        U.$("#aPass").setAttribute("autocomplete", mode === "register" ? "new-password" : "current-password");
        U.$("#authErr").textContent = "";
      });
    });
    U.$$("[data-fill]").forEach(function (b) {
      b.addEventListener("click", function () {
        var a = b.getAttribute("data-fill") === "admin";
        U.$("#aEmail").value = a ? "admin@edupath.demo" : "learner@edupath.demo"; U.$("#aPass").value = a ? "Admin#2026" : "Learner#2026";
      });
    });
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var r = mode === "login" ? EP.login(U.$("#aEmail").value, U.$("#aPass").value) : EP.register(U.$("#aName").value, U.$("#aEmail").value, U.$("#aPass").value);
      if (!r.ok) { U.$("#authErr").textContent = r.error; return; }
      EP.ui.toast("Welcome, " + r.user.name.split(" ")[0] + "!", "ok");
      if (r.user.role === "admin" && U.qs().next === "admin") { location.href = "admin.html"; return; }
      location.hash = ""; render();
    });
  }

  /* ---------------- Logged-in dashboard ---------------- */
  function dash() {
    var me = EP.me();
    U.$("#acctTitle").textContent = "Hello, " + me.name.split(" ")[0];
    U.$("#acctSub").textContent = "Your private space on this device: saved scholarships, reminders, documents and notes.";
    var h = (location.hash || "").replace("#", ""); if (TABS.some(function (t) { return t[0] === h; })) tab = h;
    U.$("#acct").innerHTML = '<div class="tabs" role="tablist" id="tabs">' + TABS.map(function (t) { return '<button type="button" role="tab" data-tab="' + t[0] + '" aria-selected="' + (tab === t[0]) + '">' + t[1] + "</button>"; }).join("") + '</div><div id="pane"></div>';
    U.$("#tabs").addEventListener("click", function (e) {
      var b = e.target.closest("[data-tab]"); if (!b) return; tab = b.getAttribute("data-tab"); history.replaceState(null, "", "#" + tab); dash();
    });
    ({ overview: pOverview, saved: pSaved, reminders: pReminders, documents: pDocs, profile: pProfile, data: pData })[tab]();
  }

  function docPct(ud) { var n = D.DOCS.length, d = D.DOCS.filter(function (x) { return ud.docs[x.key]; }).length; return { d: d, n: n, pct: Math.round(d / n * 100) }; }

  function pOverview() {
    var ud = EP.ud(), dp = docPct(ud), alerts = EP.dueAlerts();
    var inProg = Object.keys(ud.apps).filter(function (k) { return ["preparing", "submitted", "waiting"].indexOf(ud.apps[k].status) >= 0; }).length;
    var saved = ud.saved.map(EP.scholarship).filter(Boolean);
    U.$("#pane").innerHTML = '<div class="grid g4" style="margin-bottom:1.2rem">' +
      stat(saved.length, "Saved") + stat(Object.keys(ud.reminders).length, "Reminders") + stat(dp.pct + "%", "Documents ready") + stat(inProg, "Applications in progress") + "</div>" +
      '<div class="split"><div><h2>Deadlines to watch</h2>' +
      (alerts.length ? alerts.map(function (a) {
        return '<a class="deadline ' + (a.left <= 7 ? "soon" : "") + '" href="scholarship.html?id=' + encodeURIComponent(a.s.id) + '"><div class="date"><b>' + Math.max(a.left, 0) + "</b><span>days</span></div><div><strong>" + U.esc(a.s.name) + "</strong><small>Closes " + U.fmtDate(a.s.closes) + (a.s.datesVerified ? "" : " (sample date)") + "</small></div></a>";
      }).join("") : '<div class="empty"><h3>Nothing urgent</h3><p>Save a scholarship or set a reminder and its deadline shows here.</p><a class="btn btn-primary" href="scholarships.html?status=open">See what is open</a></div>') +
      '</div><aside class="stack"><div class="card"><h3>Next steps</h3><ul class="tick list-clean small">' +
      (!ud.profile.level ? '<li><a href="#profile" data-go="profile">Add your profile</a> so we can match scholarships to you.</li>' : "") +
      (dp.pct < 100 ? '<li><a href="#documents" data-go="documents">Prepare your documents</a> – ' + dp.d + " of " + dp.n + " ready.</li>" : "<li>Your documents are ready. Nice work.</li>") +
      '<li><a href="guidance.html">Read the application guidance</a>.</li><li><a href="resources.html">Study with free resources</a> while you wait.</li></ul></div></aside></div>';
    U.$("#pane").addEventListener("click", function (e) { var g = e.target.closest("[data-go]"); if (g) { e.preventDefault(); tab = g.getAttribute("data-go"); history.replaceState(null, "", "#" + tab); dash(); } });
  }
  function stat(v, l) { return '<div class="card stat"><b>' + v + "</b><span>" + l + "</span></div>"; }

  function pSaved() {
    var ud = EP.ud(), list = ud.saved.map(EP.scholarship).filter(Boolean);
    if (!list.length) { U.$("#pane").innerHTML = '<div class="empty"><h3>No saved scholarships yet</h3><p>Tap the heart or “Save” on any scholarship to keep it here.</p><a class="btn btn-primary" href="scholarships.html">Browse scholarships</a></div>'; return; }
    U.$("#pane").innerHTML = '<div class="table-wrap"><table><thead><tr><th>Scholarship</th><th>Closes</th><th>Application status</th><th>Note</th><th></th></tr></thead><tbody>' + list.map(function (s) {
      var a = ud.apps[s.id] || { status: "notstarted", note: "" };
      return "<tr><td><a href=\"scholarship.html?id=" + encodeURIComponent(s.id) + '"><strong>' + U.esc(s.name) + "</strong></a><br>" + EP.statusPill(s) + "</td><td>" + (s.closes ? U.fmtDate(s.closes) : "Varies") + "</td>" +
        '<td><label class="sr" for="st-' + s.id + '">Status</label><select id="st-' + s.id + '" data-st="' + s.id + '">' + EP.APP_STATUS.map(function (o) { return '<option value="' + o[0] + '"' + (a.status === o[0] ? " selected" : "") + ">" + o[1] + "</option>"; }).join("") + "</select></td>" +
        '<td><label class="sr" for="nt-' + s.id + '">Note</label><input id="nt-' + s.id + '" type="text" data-nt="' + s.id + '" value="' + U.esc(a.note || "") + '" placeholder="Add a note"></td>' +
        '<td><button class="btn btn-ghost btn-sm" type="button" data-rm="' + s.id + '">Remove</button></td></tr>';
    }).join("") + "</tbody></table></div>";
    var pane = U.$("#pane");
    pane.onchange = function (e) { var t = e.target; if (t.hasAttribute("data-st")) { EP.setApp(t.getAttribute("data-st"), t.value, null); EP.ui.toast("Status updated.", "ok"); } };
    pane.addEventListener("focusout", function (e) { var t = e.target; if (t.hasAttribute && t.hasAttribute("data-nt")) EP.setApp(t.getAttribute("data-nt"), null, t.value.trim()); });
    pane.onclick = function (e) { var b = e.target.closest("[data-rm]"); if (b) { EP.toggleSave(b.getAttribute("data-rm")); pSaved(); } };
  }

  function pReminders() {
    var ud = EP.ud(), ids = Object.keys(ud.reminders), list = ids.map(EP.scholarship).filter(Boolean);
    var html = '<p class="muted">Reminders show in the bell icon and as a message when you open EduPath near the deadline. Because they live on this device, also add important deadlines to your phone calendar.</p>';
    if (!list.length) html += '<div class="empty"><h3>No reminders set</h3><p>Open a scholarship and choose “Remind me before it closes”.</p><a class="btn btn-primary" href="scholarships.html?status=open">Find scholarships that are open</a></div>';
    else html += list.map(function (s) {
      var left = s.closes ? U.daysUntil(s.closes) : null, days = ud.reminders[s.id];
      return '<div class="card" style="margin-bottom:.8rem;display:flex;gap:1rem;justify-content:space-between;align-items:center;flex-wrap:wrap"><div><strong><a href="scholarship.html?id=' + encodeURIComponent(s.id) + '">' + U.esc(s.name) + "</a></strong><br><span class=\"small muted\">" +
        (s.closes ? "Closes " + U.fmtDate(s.closes) + (left >= 0 ? " (" + U.plural(left, "day") + " left)" : " (closed)") : "No fixed date") + "</span></div>" +
        '<div style="display:flex;gap:.5rem;align-items:center;flex-wrap:wrap"><label class="sr" for="rd-' + s.id + '">Remind me</label><select id="rd-' + s.id + '" data-rd="' + s.id + '" style="width:auto">' +
        [3, 7, 14, 21].map(function (n) { return '<option value="' + n + '"' + (days === n ? " selected" : "") + ">" + n + " days before</option>"; }).join("") + "</select>" +
        (s.closes ? '<button class="btn btn-ghost btn-sm" type="button" data-ics="' + s.id + '">' + EP.icon("cal") + " Calendar</button>" : "") + '<button class="btn btn-ghost btn-sm" type="button" data-rr="' + s.id + '">Remove</button></div></div>';
    }).join("");
    U.$("#pane").innerHTML = html;
    var pane = U.$("#pane");
    pane.onchange = function (e) { var t = e.target; if (t.hasAttribute("data-rd")) { EP.setReminder(t.getAttribute("data-rd"), t.value); EP.ui.toast("Reminder updated.", "ok"); } };
    pane.onclick = function (e) {
      var r = e.target.closest("[data-rr]"), c = e.target.closest("[data-ics]");
      if (r) { EP.setReminder(r.getAttribute("data-rr"), ""); pReminders(); }
      if (c) { var s = EP.scholarship(c.getAttribute("data-ics")); U.download("edupath-" + s.id + "-deadline.ics", U.makeICS(s, EP.ud().reminders[s.id] || C.defaultReminderDays), "text/calendar"); }
    };
  }

  function pDocs() {
    var ud = EP.ud(), dp = docPct(ud);
    U.$("#pane").innerHTML = '<div class="split"><div><p class="muted">Tick each document once you have it ready (and scanned or photographed). These ticks are used on every scholarship page.</p>' +
      D.DOCS.map(function (d) { return '<label class="check"><input type="checkbox" data-doc="' + d.key + '"' + (ud.docs[d.key] ? " checked" : "") + "><span>" + U.esc(d.label) + "<small>" + U.esc(d.help) + "</small></span></label>"; }).join("") +
      '</div><aside class="card sticky"><h3>Readiness</h3><div class="meter"><span id="dpBar" style="width:' + dp.pct + '%"></span></div><p class="small" id="dpTxt" style="margin:.5rem 0 0">' + dp.d + " of " + dp.n + " documents ready (" + dp.pct + "%)</p>" +
      '<p class="small muted">Tip: store photos of your documents in one folder on your phone, named clearly (for example “results-2025”).</p></aside></div>';
    U.$("#pane").onchange = function (e) {
      var t = e.target; if (!t.hasAttribute("data-doc")) return;
      var d = EP.ud(); d.docs[t.getAttribute("data-doc")] = t.checked; EP.saveUD(d);
      var p = docPct(d); U.$("#dpBar").style.width = p.pct + "%"; U.$("#dpTxt").textContent = p.d + " of " + p.n + " documents ready (" + p.pct + "%)";
    };
  }

  function pProfile() {
    var me = EP.me(), p = EP.ud().profile || {};
    var sel = function (id, label, items, cur) { return '<div class="field"><label for="' + id + '">' + label + '</label><select id="' + id + '">' + items.map(function (i) { var v = Array.isArray(i) ? i[0] : i, t = Array.isArray(i) ? i[1] : i; return '<option value="' + U.esc(v) + '"' + (cur === v ? " selected" : "") + ">" + U.esc(t) + "</option>"; }).join("") + "</select></div>"; };
    U.$("#pane").innerHTML = '<div class="grid g2"><form class="card" id="pf" novalidate><h3>About you</h3>' +
      '<div class="field"><label for="pfName">Name</label><input id="pfName" type="text" value="' + U.esc(me.name) + '"></div>' +
      '<div class="field"><label>Email</label><input type="email" value="' + U.esc(me.email) + '" disabled></div>' +
      sel("pfLevel", "Education level", [["", "Choose…"]].concat(D.LEVELS), p.level || "") + sel("pfInt", "Subject interest", D.SUBJECTS, p.interest || "All subjects") +
      sel("pfNeed", "Financial support needed", [["high", "A lot"], ["some", "Some"], ["none", "Not mainly"]], p.need || "high") +
      sel("pfStudy", "Where do you want to study?", [["Kenya", "In Kenya"], ["abroad", "Abroad"], ["either", "Either"]], p.study || "either") +
      '<div class="field"><label for="pfCounty">County</label><input id="pfCounty" type="text" value="' + U.esc(p.county || "Mombasa") + '"></div>' +
      '<button class="btn btn-primary" type="submit">Save profile</button></form>' +
      '<form class="card" id="pw" novalidate><h3>Change password</h3><div class="field"><label for="pwOld">Current password</label><input id="pwOld" type="password" autocomplete="current-password"></div>' +
      '<div class="field"><label for="pwNew">New password</label><input id="pwNew" type="password" autocomplete="new-password"><div class="hint">At least 6 characters.</div></div><div class="err" id="pwErr"></div><button class="btn btn-ghost" type="submit">Update password</button></form></div>';
    U.$("#pf").addEventListener("submit", function (e) {
      e.preventDefault();
      var nm = U.$("#pfName").value.trim(); if (nm.length < 2) { EP.ui.toast("Please enter your name.", "warn"); return; }
      var users = EP.users(); users.forEach(function (u) { if (u.id === me.id) u.name = nm; }); EP.store.set("users", users);
      var d = EP.ud(); d.profile = { level: U.$("#pfLevel").value, interest: U.$("#pfInt").value, need: U.$("#pfNeed").value, study: U.$("#pfStudy").value, county: U.$("#pfCounty").value.trim() };
      EP.saveUD(d); EP.ui.toast("Profile saved.", "ok"); dash();
    });
    U.$("#pw").addEventListener("submit", function (e) {
      e.preventDefault();
      if (EP.hash(me.salt, U.$("#pwOld").value) !== me.hash) { U.$("#pwErr").textContent = "Current password is not correct."; return; }
      var np = U.$("#pwNew").value; if (np.length < 6) { U.$("#pwErr").textContent = "New password must have at least 6 characters."; return; }
      var users = EP.users(); users.forEach(function (u) { if (u.id === me.id) u.hash = EP.hash(u.salt, np); }); EP.store.set("users", users);
      U.$("#pwErr").textContent = ""; U.$("#pw").reset(); EP.ui.toast("Password updated.", "ok");
    });
  }

  function pData() {
    var me = EP.me();
    U.$("#pane").innerHTML = '<div class="grid g2"><div class="card"><h3>Export my data</h3><p class="small muted">Download a file with your saved scholarships, reminders, documents and notes. Keep it safe, or use it to move to another device.</p><button class="btn btn-primary" type="button" id="exp">Export my data</button></div>' +
      '<div class="card"><h3>Import data</h3><p class="small muted">Choose a file you exported earlier. It replaces the data in this profile.</p><label class="sr" for="imp">Choose file</label><input id="imp" type="file" accept="application/json,.json"></div>' +
      '<div class="card"><h3>Clear my saved data</h3><p class="small muted">Removes saved scholarships, reminders, notes, documents ticks and profile answers from this profile. Your login stays.</p><button class="btn btn-ghost" type="button" id="clr">Clear my data</button></div>' +
      '<div class="card"><h3>Delete my account</h3><p class="small muted">Removes this profile and its data from this browser.</p><button class="btn btn-danger" type="button" id="del"' + (me.role === "admin" ? " disabled title=\"The admin account cannot be deleted here\"" : "") + ">Delete my account</button></div></div>";
    U.$("#exp").addEventListener("click", function () {
      var out = { app: "edupath", version: 1, exportedAt: new Date().toISOString(), user: { name: me.name, email: me.email }, data: EP.ud() };
      U.download("edupath-my-data-" + U.todayISO() + ".json", JSON.stringify(out, null, 2), "application/json");
    });
    U.$("#imp").addEventListener("change", function (e) {
      var f = e.target.files[0]; if (!f) return;
      var rd = new FileReader();
      rd.onload = function () {
        try {
          var o = JSON.parse(rd.result);
          if (!o || o.app !== "edupath" || !o.data || typeof o.data !== "object") throw new Error("bad");
          var clean = { profile: o.data.profile || {}, saved: Array.isArray(o.data.saved) ? o.data.saved.filter(function (x) { return typeof x === "string"; }) : [], reminders: o.data.reminders || {}, apps: o.data.apps || {}, docs: o.data.docs || {}, checks: o.data.checks || {}, resSaved: Array.isArray(o.data.resSaved) ? o.data.resSaved : [] };
          EP.ui.confirm("Replace the data in this profile with the imported file?", "Yes, import").then(function (ok) { if (ok) { EP.saveUD(clean); EP.ui.toast("Data imported.", "ok"); dash(); } });
        } catch (err) { EP.ui.toast("That file is not a valid EduPath export.", "error"); }
      };
      rd.readAsText(f);
    });
    U.$("#clr").addEventListener("click", function () { EP.ui.confirm("Clear all saved data in this profile?", "Yes, clear").then(function (ok) { if (ok) { EP.store.del(EP.userKey()); document.dispatchEvent(new CustomEvent("ep:change")); EP.ui.toast("Data cleared.", "info"); dash(); } }); });
    U.$("#del").addEventListener("click", function () {
      EP.ui.confirm("Delete your account and its data from this browser? This cannot be undone.", "Yes, delete").then(function (ok) {
        if (!ok) return;
        EP.store.del(EP.userKey()); EP.store.set("users", EP.users().filter(function (u) { return u.id !== me.id; })); EP.logout(); location.href = "index.html";
      });
    });
  }

  function render() { if (EP.me()) dash(); else { U.$("#acctTitle").textContent = "My account"; authView(); } }
  EP.boot(function () { render(); window.addEventListener("hashchange", function () { if (EP.me()) dash(); }); });
})();
