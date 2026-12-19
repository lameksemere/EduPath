(function () {
  "use strict";
  var EP = window.EP, U = EP.util, D = window.EDUPATH_DATA;
  var cur = null; /* current scholarship or null */
  var CORE_DOCS = ["id", "results", "admission", "need", "reco"];
  var GENERAL_ELIG = [
    "I meet the academic requirement",
    "I meet the financial background requirement",
    "I meet the nationality / residency requirement",
    "The application is still open"
  ];

  function docInfo(k) { return D.DOCS.filter(function (d) { return d.key === k; })[0]; }
  function eligItems() { return cur ? cur.eligibility.concat(["The application is still open"]) : GENERAL_ELIG; }
  function eligKey() { return cur ? cur.id : "general"; }

  function renderSteps() {
    U.$("#steps").innerHTML = D.STEPS.map(function (x, i) {
      var extra = "";
      if (x.n === 1) extra = '<p><a class="btn btn-primary btn-sm" href="scholarships.html">Search scholarships</a></p>';
      if (x.n === 4 && cur) extra = '<p><a class="btn btn-primary btn-sm" href="' + U.esc(cur.officialUrl) + '" target="_blank" rel="noopener noreferrer">Official portal for ' + U.esc(cur.name) + " " + EP.icon("ext") + "</a></p>" + (cur.applyNote ? '<p class="small muted">' + U.esc(cur.applyNote) + "</p>" : "");
      return '<details class="acc"' + (i === 0 ? " open" : "") + '><summary><span class="num">' + x.n + "</span><span>" + U.esc(x.title) + "<small>" + U.esc(x.short) + "</small></span></summary>" +
        '<div class="acc-body"><p>' + U.esc(x.body) + '</p><ul class="tick list-clean">' + x.tips.map(function (t) { return "<li>" + U.esc(t) + "</li>"; }).join("") + "</ul>" + extra + "</div></details>";
    }).join("");
  }

  function renderDocs() {
    var ud = EP.ud(), keys = cur ? cur.documents : CORE_DOCS;
    U.$("#docList").innerHTML = keys.map(function (k) {
      var d = docInfo(k); if (!d) return "";
      return '<label class="check"><input type="checkbox" data-doc="' + k + '"' + (ud.docs[k] ? " checked" : "") + "><span>" + U.esc(d.label) + "<small>" + U.esc(d.help) + "</small></span></label>";
    }).join("");
  }

  function renderElig() {
    var ud = EP.ud(), arr = ud.checks[eligKey()] || [];
    U.$("#eligList").innerHTML = eligItems().map(function (t, i) {
      return '<label class="check"><input type="checkbox" data-elig="' + i + '"' + (arr[i] ? " checked" : "") + "><span>" + U.esc(t) + "</span></label>";
    }).join("");
  }

  function renderDeadline() {
    var box = U.$("#deadlineCard");
    if (!cur) {
      box.innerHTML = "<h3>Application deadline</h3><p class=\"small\" style=\"margin:0\">Pick a scholarship above to see when it opens and closes, or <a href=\"scholarships.html?status=open\">see what is open now</a>.</p>";
      return;
    }
    var st = EP.statusOf(cur);
    box.innerHTML = "<h3>Application deadline</h3><dl class=\"kv\" style=\"grid-template-columns:5rem 1fr\"><dt>Opens</dt><dd>" + (cur.opens ? U.fmtDate(cur.opens) : "Varies") +
      "</dd><dt>Closes</dt><dd>" + (cur.closes ? U.fmtDate(cur.closes) : "Varies") + "</dd><dt>Status</dt><dd>" + EP.statusPill(cur) + "</dd></dl>" +
      '<p class="small" style="margin:.7rem 0 0">' + (cur.datesVerified ? "Dates verified." : "Sample dates – confirm on the official site.") + "</p>" +
      (st === "closed" ? '<p class="small"><strong>This window has closed.</strong> Look for the next intake or similar opportunities.</p>' : "");
  }

  function renderApply() {
    U.$("#applyWrap").innerHTML = cur
      ? '<a class="btn btn-primary" style="min-width:min(100%,320px)" href="' + U.esc(cur.officialUrl) + '" target="_blank" rel="noopener noreferrer">Apply on official portal ' + EP.icon("ext") + '</a><p class="small muted" style="margin:.6rem 0 0">Opens ' + U.esc(U.domainOf(cur.officialUrl)) + ' in a new tab. <a href="scholarship.html?id=' + encodeURIComponent(cur.id) + '">See full details</a></p>'
      : '<a class="btn btn-primary" style="min-width:min(100%,320px)" href="scholarships.html">Choose a scholarship to apply for</a>';
  }

  function renderReady() {
    var ud = EP.ud(), keys = cur ? cur.documents : CORE_DOCS, items = eligItems(), arr = ud.checks[eligKey()] || [];
    var d = keys.filter(function (k) { return ud.docs[k]; }).length;
    var e = items.filter(function (_, i) { return arr[i]; }).length;
    var total = keys.length + items.length, pct = Math.round((d + e) / total * 100);
    U.$("#readyBar").style.width = pct + "%";
    U.$("#readyTxt").textContent = pct + "% ready – " + d + " of " + keys.length + " documents, " + e + " of " + items.length + " eligibility points";
  }

  function renderAll() { renderSteps(); renderDocs(); renderElig(); renderDeadline(); renderApply(); renderReady(); }

  EP.boot(function () {
    var sel = U.$("#pick");
    sel.innerHTML = '<option value="">General guidance</option>' + EP.scholarships().map(function (s) { return '<option value="' + U.esc(s.id) + '">' + U.esc(s.name) + "</option>"; }).join("");
    var q = U.qs().s;
    if (q && EP.scholarship(q)) { sel.value = q; cur = EP.scholarship(q); }
    sel.addEventListener("change", function () {
      cur = sel.value ? EP.scholarship(sel.value) : null;
      try { history.replaceState(null, "", location.pathname + (cur ? "?s=" + encodeURIComponent(cur.id) : "")); } catch (e) {}
      renderAll();
    });
    var root = U.$("#main");
    root.addEventListener("change", function (e) {
      var t = e.target, ud = EP.ud();
      if (t.hasAttribute("data-doc")) { ud.docs[t.getAttribute("data-doc")] = t.checked; EP.saveUD(ud); renderReady(); }
      else if (t.hasAttribute("data-elig")) {
        var arr = ud.checks[eligKey()] || []; arr[+t.getAttribute("data-elig")] = t.checked; ud.checks[eligKey()] = arr; EP.saveUD(ud); renderReady();
      }
    });
    U.$("#faq").innerHTML = D.FAQ.map(function (f) { return '<details class="acc"><summary>' + U.esc(f.q) + '</summary><div class="acc-body"><p>' + U.esc(f.a) + "</p></div></details>"; }).join("");
    renderAll();
    if (location.hash === "#safety") { var sf = U.$("#safety"); if (sf) sf.scrollIntoView(); }
  });
})();
