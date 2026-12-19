(function () {
  "use strict";
  var EP = window.EP, U = EP.util, D = window.EDUPATH_DATA, C = window.EDUPATH_CONFIG;
  var s, id;

  function docInfo(k) { return D.DOCS.filter(function (d) { return d.key === k; })[0]; }

  function render() {
    var ud = EP.ud(), st = EP.statusOf(s), saved = EP.isSaved(s.id);
    var left = s.closes ? U.daysUntil(s.closes) : null;
    var checks = ud.checks[s.id] || [];
    var met = s.eligibility.filter(function (_, i) { return checks[i]; }).length;
    var docsReady = s.documents.filter(function (k) { return ud.docs[k]; }).length;
    var app = ud.apps[s.id] || { status: "notstarted", note: "" };
    var rem = ud.reminders[s.id];
    document.title = s.name + " | EduPath";

    var countdown = "";
    if (st === "open" && left != null) countdown = left <= 0 ? "Closes today" : "Closes in " + U.plural(left, "day");
    else if (st === "upcoming" && s.opens) countdown = "Opens in " + U.plural(U.daysUntil(s.opens), "day");
    else if (st === "closed") countdown = "This window has closed";
    else countdown = "No fixed dates – check provider";

    U.$("#detail").innerHTML =
      '<section class="page-head"><div class="wrap"><div class="crumbs"><a href="index.html">Home</a> / <a href="scholarships.html">Scholarships</a> / ' + U.esc(s.name) + "</div>" +
      "<h1>" + U.esc(s.name) + '</h1><p>' + U.esc(s.provider) + " &nbsp; " + EP.statusPill(s) + "</p></div></section>" +
      '<section class="section-tight"><div class="wrap split"><div class="stack">' +
      EP.sampleNotice() +

      '<div class="card"><h2>Overview</h2><p>' + U.esc(s.summary) + "</p>" +
      '<dl class="kv"><dt>Level</dt><dd>' + U.esc(s.levels.join(", ")) + "</dd><dt>Country</dt><dd>" + U.esc(s.country) + "</dd><dt>Subject area</dt><dd>" + U.esc(s.subject) +
      "</dd><dt>Funding type</dt><dd>" + U.esc(s.fundingType) + "</dd><dt>Funding</dt><dd>" + U.esc(s.amount) + "</dd><dt>Need-based</dt><dd>" + (s.needBased ? "Yes – financial need is considered" : "Not mainly – merit and other criteria") + "</dd></dl></div>" +

      '<div class="card" id="elig"><div style="display:flex;justify-content:space-between;gap:1rem;flex-wrap:wrap;align-items:baseline"><h2 style="margin:0">Check your eligibility</h2><span class="chip chip-teal" id="eligScore">' + met + " of " + s.eligibility.length + " ticked</span></div>" +
      '<p class="muted small" style="margin-top:.4rem">Tick each point you honestly meet. This is a self-check only – the provider decides.</p>' +
      s.eligibility.map(function (e, i) { return '<label class="check"><input type="checkbox" data-elig="' + i + '"' + (checks[i] ? " checked" : "") + "><span>" + U.esc(e) + "</span></label>"; }).join("") +
      '<div class="meter" aria-hidden="true"><span style="width:' + Math.round(met / s.eligibility.length * 100) + '%"></span></div>' +
      '<p class="small" style="margin:.6rem 0 0" id="eligMsg">' + eligMsg(met, s.eligibility.length) + "</p></div>" +

      '<div class="card" id="docs"><div style="display:flex;justify-content:space-between;gap:1rem;flex-wrap:wrap;align-items:baseline"><h2 style="margin:0">Documents you will need</h2><span class="chip chip-teal">' + docsReady + " of " + s.documents.length + " ready</span></div>" +
      '<p class="muted small" style="margin-top:.4rem">Ticks here are shared with “My documents” in your account, so you only prepare each document once. Requirements differ by provider – check the official instructions.</p>' +
      s.documents.map(function (k) { var d = docInfo(k); if (!d) return ""; return '<label class="check"><input type="checkbox" data-doc="' + k + '"' + (ud.docs[k] ? " checked" : "") + "><span>" + U.esc(d.label) + "<small>" + U.esc(d.help) + "</small></span></label>"; }).join("") + "</div>" +

      '<div class="card"><h2>How to apply</h2><p>' + U.esc(s.applyNote) + "</p><ol style='padding-left:1.2rem;margin:0'>" +
      D.STEPS.map(function (x) { return "<li><strong>" + U.esc(x.title) + "</strong> – " + U.esc(x.short) + "</li>"; }).join("") + "</ol>" +
      '<p style="margin:1rem 0 0"><a href="guidance.html?s=' + encodeURIComponent(s.id) + '">Open the full step-by-step guidance →</a></p></div>' +

      '<div class="notice notice-danger"><strong>Do not pay to apply.</strong> ' + U.esc(s.provider) + " does not need you to pay anyone to “secure” this opportunity. Use only the official link: <strong>" + U.esc(U.domainOf(s.officialUrl)) + "</strong>.</div>" +

      '<div><h2>Similar opportunities</h2><div class="grid g2" id="related"></div></div>' +
      '</div>' +

      '<aside class="stack sticky no-print">' +
      '<div class="card"><p style="margin:0 0 .2rem;color:var(--muted);font-size:.85rem">Application window</p><p style="font-size:1.15rem;font-weight:700;color:var(--navy);margin:0">' + U.esc(countdown) + "</p>" +
      '<dl class="kv" style="margin:.7rem 0 0;grid-template-columns:5rem 1fr"><dt>Opens</dt><dd>' + (s.opens ? U.fmtDate(s.opens) : "Varies") + "</dd><dt>Closes</dt><dd>" + (s.closes ? U.fmtDate(s.closes) : "Varies") + "</dd></dl>" +
      '<p class="small muted" style="margin:.7rem 0 0">' + U.esc(s.dateNote || "") + (s.datesVerified ? " (dates verified)" : " (sample dates – confirm)") + "</p></div>" +

      '<div class="card"><a class="btn btn-primary btn-block" href="' + U.esc(s.officialUrl) + '" target="_blank" rel="noopener noreferrer">Apply on official portal ' + EP.icon("ext") + "</a>" +
      '<p class="official" style="margin:.6rem 0 0">' + EP.icon("shield") + " " + U.esc(U.domainOf(s.officialUrl)) + (s.lastVerified ? " · checked " + U.fmtDate(s.lastVerified) : " · official site") + "</p>" +
      '<button class="btn btn-ghost btn-block save-btn" style="margin-top:.8rem" type="button" id="saveBtn" aria-pressed="' + saved + '">' + EP.icon("heart") + (saved ? "Saved" : "Save this scholarship") + "</button></div>" +

      '<div class="card"><h3>' + EP.icon("bell") + " Reminder</h3>" +
      (s.closes && st !== "closed" ? '<div class="field"><label for="remSel">Remind me before it closes</label><select id="remSel"><option value="">No reminder</option>' +
        [3, 7, 14, 21].map(function (n) { return '<option value="' + n + '"' + (rem === n ? " selected" : "") + ">" + n + " days before</option>"; }).join("") + "</select></div>" +
        '<button class="btn btn-ghost btn-block btn-sm" type="button" id="icsBtn">' + EP.icon("cal") + " Add to phone calendar</button>"
        : '<p class="muted small">No closing date to remind you about right now.</p>') + "</div>" +

      '<div class="card"><h3>Track my application</h3><div class="field"><label for="appSel">Status</label><select id="appSel">' +
      EP.APP_STATUS.map(function (a) { return '<option value="' + a[0] + '"' + (app.status === a[0] ? " selected" : "") + ">" + a[1] + "</option>"; }).join("") + "</select></div>" +
      '<div class="field" style="margin:0"><label for="appNote">Note to self</label><textarea id="appNote" rows="2" placeholder="e.g. Form collected from school" style="min-height:70px">' + U.esc(app.note || "") + "</textarea></div></div>" +

      '<div class="card" style="display:flex;gap:.5rem;flex-wrap:wrap"><button class="btn btn-ghost btn-sm" type="button" id="shareBtn">' + EP.icon("share") + ' Share on WhatsApp</button><button class="btn btn-ghost btn-sm" type="button" onclick="window.print()">' + EP.icon("print") + " Print</button></div>" +
      "</aside></div></section>";

    wire(); related();
  }

  function eligMsg(met, n) {
    if (met === 0) return "Start ticking the points you meet.";
    if (met === n) return "You tick every point. Next: prepare your documents and apply on the official site before the closing date.";
    return "You have " + (n - met) + " point" + (n - met === 1 ? "" : "s") + " left. If you cannot meet one, look at other opportunities too.";
  }

  function related() {
    var rel = EP.scholarships().filter(function (x) {
      return x.id !== s.id && (x.category === s.category || x.levels.some(function (l) { return s.levels.indexOf(l) >= 0; }));
    }).slice(0, 2);
    var box = U.$("#related");
    box.innerHTML = rel.map(function (x) { return EP.cardHTML(x); }).join("") || '<p class="muted">No similar opportunities yet.</p>';
    EP.wireSave(box);
  }

  function wire() {
    var root = U.$("#detail");
    root.addEventListener("change", function (e) {
      var t = e.target, ud;
      if (t.hasAttribute("data-elig")) {
        ud = EP.ud(); var arr = ud.checks[s.id] || []; arr[+t.getAttribute("data-elig")] = t.checked; ud.checks[s.id] = arr; EP.saveUD(ud);
        var met = s.eligibility.filter(function (_, i) { return arr[i]; }).length;
        U.$("#eligScore").textContent = met + " of " + s.eligibility.length + " ticked";
        U.$("#elig .meter span").style.width = Math.round(met / s.eligibility.length * 100) + "%";
        U.$("#eligMsg").textContent = eligMsg(met, s.eligibility.length);
      } else if (t.hasAttribute("data-doc")) {
        ud = EP.ud(); ud.docs[t.getAttribute("data-doc")] = t.checked; EP.saveUD(ud);
        var ready = s.documents.filter(function (k) { return ud.docs[k]; }).length;
        U.$("#docs .chip").textContent = ready + " of " + s.documents.length + " ready";
      } else if (t.id === "remSel") {
        EP.setReminder(s.id, t.value);
        EP.ui.toast(t.value ? "Reminder set: " + t.value + " days before closing." : "Reminder removed.", t.value ? "ok" : "info");
        U.$("#saveBtn").setAttribute("aria-pressed", EP.isSaved(s.id)); U.$("#saveBtn").innerHTML = EP.icon("heart") + (EP.isSaved(s.id) ? "Saved" : "Save this scholarship");
      } else if (t.id === "appSel") {
        EP.setApp(s.id, t.value, null); EP.ui.toast("Status updated.", "ok");
        if (t.value !== "notstarted" && !EP.isSaved(s.id)) EP.toggleSave(s.id);
      }
    });
    var note = U.$("#appNote");
    if (note) note.addEventListener("blur", function () { EP.setApp(s.id, null, note.value.trim()); });
    var sb = U.$("#saveBtn");
    sb.addEventListener("click", function () { var on = EP.toggleSave(s.id); sb.setAttribute("aria-pressed", on); sb.innerHTML = EP.icon("heart") + (on ? "Saved" : "Save this scholarship"); });
    var ics = U.$("#icsBtn");
    if (ics) ics.addEventListener("click", function () {
      var days = +(U.$("#remSel").value) || C.defaultReminderDays;
      U.download("edupath-" + s.id + "-deadline.ics", U.makeICS(s, days), "text/calendar");
      EP.ui.toast("Calendar file downloaded. Open it to add the deadline.", "ok");
    });
    U.$("#shareBtn").addEventListener("click", function () {
      var msg = s.name + " – " + s.provider + "\nOfficial site: " + s.officialUrl + "\nMore on EduPath: " + location.href;
      window.open("https://wa.me/?text=" + encodeURIComponent(msg), "_blank", "noopener");
    });
  }

  EP.boot(function () {
    id = U.qs().id;
    s = id ? EP.scholarship(id) : null;
    if (!s) {
      U.$("#detail").innerHTML = '<section class="section"><div class="wrap"><div class="empty"><h2>We could not find that scholarship</h2><p>It may have been removed or the link is incorrect.</p><a class="btn btn-primary" href="scholarships.html">Browse scholarships</a></div></div></section>';
      return;
    }
    render();
  });
})();
