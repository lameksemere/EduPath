(function () {
  "use strict";
  var EP = window.EP, U = EP.util, D = window.EDUPATH_DATA, S = EP.store;
  var TABS = [["overview", "Overview"], ["sch", "Scholarships"], ["res", "Resources"], ["msg", "Messages"], ["tools", "Tools"]];
  var tab = "overview";

  function gate() {
    var me = EP.me();
    if (!me) { U.$("#admin").innerHTML = '<div class="empty"><h2>Admin login needed</h2><p>Please log in with an administrator account.</p><a class="btn btn-primary" href="account.html?next=admin">Go to login</a></div>'; return false; }
    if (me.role !== "admin") { U.$("#admin").innerHTML = '<div class="empty"><h2>Admins only</h2><p>Your account does not have permission to manage the site.</p><a class="btn btn-primary" href="account.html">Back to my account</a></div>'; return false; }
    return true;
  }

  function shell() {
    var unread = S.get("messages", []).filter(function (m) { return !m.read; }).length;
    U.$("#admin").innerHTML = '<div class="tabs" id="atabs" role="tablist">' + TABS.map(function (t) {
      return '<button type="button" role="tab" data-t="' + t[0] + '" aria-selected="' + (tab === t[0]) + '">' + t[1] + (t[0] === "msg" && unread ? " (" + unread + ")" : "") + "</button>";
    }).join("") + '</div><div id="apane"></div>';
    U.$("#atabs").addEventListener("click", function (e) { var b = e.target.closest("[data-t]"); if (b) { tab = b.getAttribute("data-t"); show(); } });
  }
  function show() { shell(); ({ overview: pOverview, sch: pSch, res: pRes, msg: pMsg, tools: pTools })[tab](); }

  function pOverview() {
    var sch = EP.scholarships(), res = EP.resources(), msgs = S.get("messages", []);
    var unv = sch.filter(function (s) { return !s.lastVerified; }).length, sample = sch.filter(function (s) { return (s.opens || s.closes) && !s.datesVerified; }).length;
    var st = { open: 0, upcoming: 0, closed: 0, rolling: 0 }; sch.forEach(function (s) { st[EP.statusOf(s)]++; });
    U.$("#apane").innerHTML = '<div class="grid g4" style="margin-bottom:1.2rem">' +
      '<div class="card stat"><b>' + sch.length + "</b><span>Scholarships</span></div>" + '<div class="card stat"><b>' + res.length + "</b><span>Resources</span></div>" +
      '<div class="card stat"><b>' + EP.users().length + "</b><span>Accounts on this device</span></div>" + '<div class="card stat"><b>' + msgs.filter(function (m) { return !m.read; }).length + "</b><span>Unread messages</span></div></div>" +
      '<div class="grid g2"><div class="card"><h3>Status of listings</h3><p>Open: <strong>' + st.open + "</strong> · Upcoming: <strong>" + st.upcoming + "</strong> · Closed: <strong>" + st.closed + "</strong> · Ongoing/check: <strong>" + st.rolling + "</strong></p></div>" +
      '<div class="card"><h3>Accuracy to-do</h3><ul class="tick list-clean small"><li><strong>' + unv + "</strong> listing" + (unv === 1 ? "" : "s") + " with an unchecked official link.</li><li><strong>" + sample + "</strong> listing" + (sample === 1 ? "" : "s") + " still using sample dates.</li><li>Open each link, confirm the dates, then tick “verified” on the listing.</li></ul></div></div>";
  }

  /* ---------- Scholarships ---------- */
  function pSch() {
    var list = EP.scholarships();
    U.$("#apane").innerHTML = '<div style="display:flex;justify-content:space-between;gap:1rem;margin-bottom:1rem;flex-wrap:wrap"><h2 style="margin:0">Scholarships</h2><button class="btn btn-primary btn-sm" id="addS" type="button">+ Add scholarship</button></div>' +
      '<div class="table-wrap"><table><thead><tr><th>Name</th><th>Status</th><th>Window</th><th>Checked</th><th></th></tr></thead><tbody>' + list.map(function (s) {
        return "<tr><td><strong>" + U.esc(s.name) + "</strong><br><span class=\"small muted\">" + U.esc(s.provider) + "</span></td><td>" + EP.statusPill(s) + "</td><td>" + (s.opens ? U.fmtDate(s.opens) : "–") + " → " + (s.closes ? U.fmtDate(s.closes) : "–") + (s.datesVerified ? "" : ' <span class="chip chip-gold">sample</span>') + "</td><td>" + (s.lastVerified ? U.fmtDate(s.lastVerified) : '<span class="muted">not yet</span>') + "</td>" +
          '<td style="white-space:nowrap"><button class="btn btn-ghost btn-sm" data-e="' + s.id + '" type="button">Edit</button> <button class="btn btn-ghost btn-sm" data-d="' + s.id + '" type="button">Delete</button></td></tr>';
      }).join("") + "</tbody></table></div>";
    U.$("#addS").addEventListener("click", function () { schForm(null); });
    U.$("#apane").onclick = function (e) {
      var ed = e.target.closest("[data-e]"), dl = e.target.closest("[data-d]");
      if (ed) schForm(EP.scholarship(ed.getAttribute("data-e")));
      if (dl) EP.ui.confirm("Delete this scholarship from the site?", "Delete").then(function (ok) { if (ok) { S.set("scholarships", EP.scholarships().filter(function (s) { return s.id !== dl.getAttribute("data-d"); })); EP.ui.toast("Deleted.", "info"); pSch(); } });
    };
  }

  function schForm(s) {
    var n = !s; s = s || { levels: [], eligibility: [], documents: [], country: "Kenya", category: "secondary", subject: "All subjects", fundingType: "Scholarship", datesVerified: false, statusOverride: "" };
    var chk = function (name, val, on, label) { return '<label class="check" style="margin:0"><input type="checkbox" name="' + name + '" value="' + U.esc(val) + '"' + (on ? " checked" : "") + "><span>" + U.esc(label) + "</span></label>"; };
    var opt = function (arr, cur) { return arr.map(function (a) { var v = Array.isArray(a) ? a[0] : a, t = Array.isArray(a) ? a[1] : a; return '<option value="' + U.esc(v) + '"' + (cur === v ? " selected" : "") + ">" + U.esc(t) + "</option>"; }).join(""); };
    var html = '<form id="sf" novalidate>' +
      '<div class="field"><label for="fName">Name *</label><input id="fName" type="text" value="' + U.esc(s.name || "") + '"></div>' +
      '<div class="field"><label for="fProv">Provider *</label><input id="fProv" type="text" value="' + U.esc(s.provider || "") + '"></div>' +
      '<div class="row"><div class="field"><label for="fCountry">Country</label><input id="fCountry" type="text" value="' + U.esc(s.country) + '"></div>' +
      '<div class="field"><label for="fCat">Home page category</label><select id="fCat">' + opt(D.CATEGORIES.map(function (c) { return [c.key, c.label]; }), s.category) + "</select></div></div>" +
      '<div class="row"><div class="field"><label for="fSub">Subject area</label><select id="fSub">' + opt(D.SUBJECTS, s.subject) + '</select></div><div class="field"><label for="fType">Funding type</label><select id="fType">' + opt(D.FUNDING_TYPES, s.fundingType) + "</select></div></div>" +
      '<div class="field"><label>Levels</label><div class="grid g2" style="gap:.4rem">' + D.LEVELS.map(function (l) { return chk("lvl", l, s.levels.indexOf(l) >= 0, l); }).join("") + "</div></div>" +
      '<div class="field"><label for="fSum">Summary</label><textarea id="fSum" style="min-height:80px">' + U.esc(s.summary || "") + "</textarea></div>" +
      '<div class="field"><label for="fAmt">Funding amount / coverage (say “confirm with provider” if unsure)</label><input id="fAmt" type="text" value="' + U.esc(s.amount || "") + '"></div>' +
      '<div class="field"><label for="fElig">Eligibility (one point per line)</label><textarea id="fElig">' + U.esc((s.eligibility || []).join("\n")) + "</textarea></div>" +
      '<div class="field"><label>Documents needed</label><div class="grid g2" style="gap:.4rem">' + D.DOCS.map(function (d) { return chk("doc", d.key, (s.documents || []).indexOf(d.key) >= 0, d.label); }).join("") + "</div></div>" +
      '<div class="field"><label for="fApply">How to apply (short note)</label><textarea id="fApply" style="min-height:70px">' + U.esc(s.applyNote || "") + "</textarea></div>" +
      '<div class="row"><div class="field"><label for="fOpen">Opens</label><input id="fOpen" type="date" value="' + U.esc(s.opens || "") + '"></div><div class="field"><label for="fClose">Closes</label><input id="fClose" type="date" value="' + U.esc(s.closes || "") + '"></div></div>' +
      '<div class="field"><label for="fDN">Date note</label><input id="fDN" type="text" value="' + U.esc(s.dateNote || "") + '"></div>' +
      '<div class="field"><label for="fOv">Status override (leave on Automatic to use the dates)</label><select id="fOv">' + opt([["", "Automatic (from dates)"], ["open", "Open"], ["upcoming", "Upcoming"], ["closed", "Closed"], ["rolling", "Check provider"]], s.statusOverride || "") + "</select></div>" +
      '<div class="field"><label for="fUrl">Official website * (https://…)</label><input id="fUrl" type="url" value="' + U.esc(s.officialUrl || "") + '"></div>' +
      chk("flag", "dv", s.datesVerified, "I confirmed these dates on the official site") +
      '<div style="height:.4rem"></div>' + chk("flag", "lv", false, "I opened the official link today and it is correct" + (s.lastVerified ? " (last: " + U.fmtDate(s.lastVerified) + ")" : "")) +
      '<div style="height:.4rem"></div>' + chk("flag", "ft", s.featured, "Show on the home page as featured") + '<div style="height:.4rem"></div>' + chk("flag", "nb", s.needBased, "Need-based") +
      '<div class="err" id="sfErr" role="alert" style="margin-top:.6rem"></div></form>';
    var m = EP.ui.modal({ title: n ? "Add scholarship" : "Edit scholarship", html: html, wide: true, footer: '<button class="btn btn-ghost" data-close type="button">Cancel</button><button class="btn btn-primary" id="sfSave" type="button">Save</button>' });
    U.$("#sfSave", m.el).addEventListener("click", function () {
      var g = function (id) { return U.$("#" + id, m.el).value.trim(); }, err = U.$("#sfErr", m.el);
      var checked = function (name) { return U.$$('input[name="' + name + '"]:checked', m.el).map(function (x) { return x.value; }); };
      var url = g("fUrl"), flags = checked("flag");
      if (!g("fName") || !g("fProv")) { err.textContent = "Name and provider are required."; return; }
      if (!/^https?:\/\/[^\s.]+\.[^\s]+$/i.test(url)) { err.textContent = "Enter a full website address starting with https://"; return; }
      if (g("fOpen") && g("fClose") && g("fClose") < g("fOpen")) { err.textContent = "The closing date must be after the opening date."; return; }
      var levels = checked("lvl"); if (!levels.length) { err.textContent = "Choose at least one level."; return; }
      var elig = g("fElig").split("\n").map(function (x) { return x.trim(); }).filter(Boolean); if (!elig.length) { err.textContent = "Add at least one eligibility point."; return; }
      var o = Object.assign({}, s, {
        id: s.id || (g("fName").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40) || U.uid("s")),
        name: g("fName"), provider: g("fProv"), country: g("fCountry") || "Kenya", category: g("fCat"), subject: g("fSub"), fundingType: g("fType"), levels: levels,
        summary: g("fSum"), amount: g("fAmt") || "Confirm with provider.", eligibility: elig, documents: checked("doc"), applyNote: g("fApply"),
        opens: g("fOpen") || null, closes: g("fClose") || null, dateNote: g("fDN"), statusOverride: g("fOv"), officialUrl: url,
        datesVerified: flags.indexOf("dv") >= 0, featured: flags.indexOf("ft") >= 0, needBased: flags.indexOf("nb") >= 0,
        lastVerified: flags.indexOf("lv") >= 0 ? U.todayISO() : (s.lastVerified || null), tags: s.tags || []
      });
      var list = EP.scholarships();
      if (n) { if (list.some(function (x) { return x.id === o.id; })) o.id = o.id + "-" + Math.random().toString(36).slice(2, 5); list.push(o); }
      else list = list.map(function (x) { return x.id === o.id ? o : x; });
      S.set("scholarships", list); m.close(); EP.ui.toast(n ? "Scholarship added." : "Changes saved.", "ok"); pSch();
    });
  }

  /* ---------- Resources ---------- */
  function pRes() {
    var list = EP.resources();
    U.$("#apane").innerHTML = '<div style="display:flex;justify-content:space-between;gap:1rem;margin-bottom:1rem;flex-wrap:wrap"><h2 style="margin:0">Resources</h2><button class="btn btn-primary btn-sm" id="addR" type="button">+ Add resource</button></div>' +
      '<div class="table-wrap"><table><thead><tr><th>Title</th><th>Category</th><th>Link</th><th>Checked</th><th></th></tr></thead><tbody>' + list.map(function (r) {
        var c = D.RESOURCE_CATEGORIES.filter(function (x) { return x.key === r.category; })[0];
        return "<tr><td><strong>" + U.esc(r.title) + "</strong></td><td>" + U.esc(c ? c.label : r.category) + '</td><td><a href="' + U.esc(r.url) + '" target="_blank" rel="noopener noreferrer">' + U.esc(U.domainOf(r.url)) + "</a></td><td>" + (r.lastChecked ? U.fmtDate(r.lastChecked) : '<span class="muted">not yet</span>') + "</td>" +
          '<td style="white-space:nowrap"><button class="btn btn-ghost btn-sm" data-e="' + r.id + '" type="button">Edit</button> <button class="btn btn-ghost btn-sm" data-d="' + r.id + '" type="button">Delete</button></td></tr>';
      }).join("") + "</tbody></table></div>";
    U.$("#addR").addEventListener("click", function () { resForm(null); });
    U.$("#apane").onclick = function (e) {
      var ed = e.target.closest("[data-e]"), dl = e.target.closest("[data-d]");
      if (ed) resForm(EP.resources().filter(function (r) { return r.id === ed.getAttribute("data-e"); })[0]);
      if (dl) EP.ui.confirm("Delete this resource?", "Delete").then(function (ok) { if (ok) { S.set("resources", EP.resources().filter(function (r) { return r.id !== dl.getAttribute("data-d"); })); pRes(); } });
    };
  }
  function resForm(r) {
    var n = !r; r = r || { category: "study" };
    var m = EP.ui.modal({
      title: n ? "Add resource" : "Edit resource",
      html: '<form id="rf" novalidate><div class="field"><label for="rTitle">Title *</label><input id="rTitle" type="text" value="' + U.esc(r.title || "") + '"></div>' +
        '<div class="field"><label for="rCat">Category</label><select id="rCat">' + D.RESOURCE_CATEGORIES.map(function (c) { return '<option value="' + c.key + '"' + (r.category === c.key ? " selected" : "") + ">" + U.esc(c.label) + "</option>"; }).join("") + "</select></div>" +
        '<div class="field"><label for="rUrl">Link * (https://…)</label><input id="rUrl" type="url" value="' + U.esc(r.url || "") + '"></div>' +
        '<div class="field"><label for="rDesc">Short description</label><textarea id="rDesc" style="min-height:80px">' + U.esc(r.desc || "") + "</textarea></div>" +
        '<label class="check"><input type="checkbox" id="rChk"><span>I opened this link today and it works' + (r.lastChecked ? " (last: " + U.fmtDate(r.lastChecked) + ")" : "") + '</span></label><div class="err" id="rErr" role="alert"></div></form>',
      footer: '<button class="btn btn-ghost" data-close type="button">Cancel</button><button class="btn btn-primary" id="rSave" type="button">Save</button>'
    });
    U.$("#rSave", m.el).addEventListener("click", function () {
      var title = U.$("#rTitle", m.el).value.trim(), url = U.$("#rUrl", m.el).value.trim();
      if (!title) { U.$("#rErr", m.el).textContent = "Title is required."; return; }
      if (!/^https?:\/\/[^\s.]+\.[^\s]+$/i.test(url)) { U.$("#rErr", m.el).textContent = "Enter a full link starting with https://"; return; }
      var o = Object.assign({}, r, { id: r.id || U.uid("r"), title: title, category: U.$("#rCat", m.el).value, url: url, desc: U.$("#rDesc", m.el).value.trim(), lastChecked: U.$("#rChk", m.el).checked ? U.todayISO() : (r.lastChecked || null) });
      var list = EP.resources(); if (n) list.push(o); else list = list.map(function (x) { return x.id === o.id ? o : x; });
      S.set("resources", list); m.close(); EP.ui.toast("Saved.", "ok"); pRes();
    });
  }

  /* ---------- Messages ---------- */
  function pMsg() {
    var list = S.get("messages", []);
    U.$("#apane").innerHTML = '<h2>Messages</h2>' + (list.length ? list.map(function (m) {
      return '<div class="card" style="margin-bottom:.8rem;' + (m.read ? "" : "border-left:5px solid var(--gold)") + '"><div style="display:flex;justify-content:space-between;gap:1rem;flex-wrap:wrap"><strong>' + U.esc(m.name) + '</strong><span class="small muted">' + new Date(m.date).toLocaleString("en-GB") + "</span></div>" +
        '<p class="small muted" style="margin:.2rem 0">' + U.esc(m.topic) + (m.contact ? " · " + U.esc(m.contact) : "") + "</p><p style=\"margin:.4rem 0 .7rem;white-space:pre-wrap\">" + U.esc(m.message) + "</p>" +
        '<button class="btn btn-ghost btn-sm" data-r="' + m.id + '" type="button">' + (m.read ? "Mark unread" : "Mark read") + '</button> <button class="btn btn-ghost btn-sm" data-x="' + m.id + '" type="button">Delete</button></div>';
    }).join("") : '<div class="empty"><h3>No messages yet</h3><p>Messages from the contact form appear here.</p></div>');
    U.$("#apane").onclick = function (e) {
      var r = e.target.closest("[data-r]"), x = e.target.closest("[data-x]"), l = S.get("messages", []);
      if (r) { l.forEach(function (m) { if (m.id === r.getAttribute("data-r")) m.read = !m.read; }); S.set("messages", l); show(); }
      if (x) { S.set("messages", l.filter(function (m) { return m.id !== x.getAttribute("data-x"); })); show(); }
    };
  }

  /* ---------- Tools ---------- */
  function pTools() {
    U.$("#apane").innerHTML = '<div class="grid g2">' +
      '<div class="card"><h3>Back up site content</h3><p class="small muted">Download all scholarships and resources as a file. Use it as a backup, or to move your edits to another computer.</p><button class="btn btn-primary" id="bk" type="button">Download backup</button></div>' +
      '<div class="card"><h3>Restore from backup</h3><p class="small muted">Replaces scholarships and resources with the file\'s contents.</p><label class="sr" for="rs">Choose file</label><input id="rs" type="file" accept="application/json,.json"></div>' +
      '<div class="card"><h3>Reset to demo data</h3><p class="small muted">Restores the starter scholarships, resources and demo accounts. Sample dates are recalculated from today. Saved learner data is kept.</p><button class="btn btn-ghost" id="rst" type="button">Reset demo data</button></div>' +
      '<div class="card"><h3>Move dates to today</h3><p class="small muted">If the demo has been open for a while, shift all sample dates so the statuses look fresh again for a presentation.</p><button class="btn btn-ghost" id="shift" type="button">Refresh sample dates</button></div></div>';
    U.$("#bk").addEventListener("click", function () { U.download("edupath-content-" + U.todayISO() + ".json", JSON.stringify({ app: "edupath-content", version: 1, scholarships: EP.scholarships(), resources: EP.resources() }, null, 2), "application/json"); });
    U.$("#rs").addEventListener("change", function (e) {
      var f = e.target.files[0]; if (!f) return; var rd = new FileReader();
      rd.onload = function () {
        try {
          var o = JSON.parse(rd.result); if (o.app !== "edupath-content" || !Array.isArray(o.scholarships) || !Array.isArray(o.resources)) throw 0;
          EP.ui.confirm("Replace all scholarships and resources with this backup?", "Restore").then(function (ok) { if (ok) { S.set("scholarships", o.scholarships); S.set("resources", o.resources); EP.ui.toast("Restored.", "ok"); show(); } });
        } catch (err) { EP.ui.toast("That is not a valid EduPath content backup.", "error"); }
      };
      rd.readAsText(f);
    });
    U.$("#rst").addEventListener("click", function () {
      EP.ui.confirm("Reset scholarships, resources and demo accounts to the starter data?", "Reset").then(function (ok) {
        if (!ok) return;
        var session = S.get("session"), users = EP.users();
        EP.seed(true);
        /* keep registered learners and the admin's login */
        var demoIds = D.DEMO_USERS.map(function (u) { return u.id; });
        var extra = users.filter(function (u) { return demoIds.indexOf(u.id) < 0; }); S.set("users", D.DEMO_USERS.concat(extra));
        if (session) S.set("session", session);
        EP.ui.toast("Demo data restored.", "ok"); show();
      });
    });
    U.$("#shift").addEventListener("click", function () {
      var today = U.todayISO(), base = {};
      D.SCHOLARSHIPS.forEach(function (x) { base[x.id] = x.win; });
      var list = EP.scholarships().map(function (x) {
        if (!x.datesVerified && base[x.id]) { x.opens = U.addDays(today, base[x.id][0]); x.closes = U.addDays(today, base[x.id][1]); }
        return x;
      });
      S.set("scholarships", list); EP.ui.toast("Sample dates refreshed. Verified dates were left alone.", "ok"); show();
    });
  }

  EP.boot(function () { if (gate()) show(); });
})();
