(function () {
  "use strict";
  var EP = window.EP, U = EP.util, D = window.EDUPATH_DATA;
  var state = { q: "", country: "", level: "", subject: "", type: "", status: "", cat: "", sort: "deadline", saved: "" };
  var cmp = [];

  function opts(sel, label, arr) {
    sel.innerHTML = '<option value="">' + label + "</option>" + arr.map(function (a) { return '<option value="' + U.esc(a) + '">' + U.esc(a) + "</option>"; }).join("");
  }

  function applyFilters(list, prof) {
    var q = state.q.toLowerCase().trim();
    var out = list.filter(function (s) {
      if (state.country && s.country !== state.country) return false;
      if (state.level && s.levels.indexOf(state.level) < 0) return false;
      if (state.subject && s.subject !== state.subject && s.subject !== "All subjects") return false;
      if (state.type && s.fundingType !== state.type) return false;
      if (state.cat && s.category !== state.cat) return false;
      if (state.status) {
        var st = EP.statusOf(s);
        if (state.status === "soon") { if (!(st === "open" && s.closes && U.daysUntil(s.closes) <= window.EDUPATH_CONFIG.closingSoonDays)) return false; }
        else if (st !== state.status) return false;
      }
      if (state.saved && !EP.isSaved(s.id)) return false;
      if (q) {
        var hay = [s.name, s.provider, s.summary, s.country, s.levels.join(" "), s.fundingType, s.subject, (s.tags || []).join(" ")].join(" ").toLowerCase();
        var words = q.split(/\s+/);
        if (!words.every(function (w) { return hay.indexOf(w) >= 0; })) return false;
      }
      return true;
    });
    var rank = { open: 0, upcoming: 1, rolling: 2, closed: 3 };
    out.sort(function (a, b) {
      if (state.sort === "name") return a.name.localeCompare(b.name);
      if (state.sort === "status") return rank[EP.statusOf(a)] - rank[EP.statusOf(b)] || a.name.localeCompare(b.name);
      if (state.sort === "match" && prof) return (EP.matchScore(b, prof) || 0) - (EP.matchScore(a, prof) || 0);
      /* deadline: open (soonest close) → upcoming (soonest open) → rolling → closed */
      var ra = rank[EP.statusOf(a)], rb = rank[EP.statusOf(b)];
      if (ra !== rb) return ra - rb;
      var da = EP.statusOf(a) === "upcoming" ? a.opens : a.closes, db = EP.statusOf(b) === "upcoming" ? b.opens : b.closes;
      return (da || "9999").localeCompare(db || "9999");
    });
    return out;
  }

  function syncURL() {
    var p = [];
    Object.keys(state).forEach(function (k) { if (state[k] && !(k === "sort" && state[k] === "deadline")) p.push(k + "=" + encodeURIComponent(state[k])); });
    try { history.replaceState(null, "", location.pathname + (p.length ? "?" + p.join("&") : "")); } catch (e) {}
  }

  function render() {
    var ud = EP.ud(), prof = ud.profile && ud.profile.level ? ud.profile : null;
    var list = applyFilters(EP.scholarships(), prof);
    var box = U.$("#list");
    U.$("#count").textContent = list.length ? U.plural(list.length, "opportunity", "opportunities") + " found" : "No results";
    U.$("#profileHint").textContent = prof ? "Matching uses your profile: " + prof.level + (prof.interest ? ", " + prof.interest : "") + "." : "Tip: tap “Match me” to see how well each opportunity fits you.";
    if (!list.length) {
      box.innerHTML = '<div class="empty" style="grid-column:1/-1"><h3>No scholarships match those filters</h3><p>Try removing a filter or searching a shorter word such as “bursary”.</p><button class="btn btn-primary" type="button" id="emptyClear">Clear filters</button></div>';
      U.$("#emptyClear").addEventListener("click", clearAll);
    } else {
      box.innerHTML = list.map(function (s) {
        return EP.cardHTML(s, { compare: true, compared: cmp.indexOf(s.id) >= 0, score: prof ? EP.matchScore(s, prof) : null });
      }).join("");
    }
    syncURL(); renderCmp();
  }

  function renderCmp() {
    var bar = U.$("#cmpBar");
    bar.classList.toggle("show", cmp.length > 0);
    U.$("#cmpText").textContent = cmp.length + " selected" + (cmp.length < 2 ? " – pick at least 2 to compare (max 3)" : "");
    U.$("#cmpGo").disabled = cmp.length < 2;
  }

  function compareModal() {
    var items = cmp.map(EP.scholarship).filter(Boolean);
    var rows = [
      ["Provider", function (s) { return U.esc(s.provider); }],
      ["Status", function (s) { return EP.statusPill(s); }],
      ["Level", function (s) { return U.esc(s.levels.join(", ")); }],
      ["Country", function (s) { return U.esc(s.country); }],
      ["Type", function (s) { return U.esc(s.fundingType); }],
      ["Opens", function (s) { return s.opens ? U.fmtDate(s.opens) : "Varies"; }],
      ["Closes", function (s) { return s.closes ? U.fmtDate(s.closes) : "Varies"; }],
      ["Need-based", function (s) { return s.needBased ? "Yes" : "Not mainly"; }],
      ["Funding", function (s) { return U.esc(s.amount); }],
      ["Eligibility", function (s) { return "<ul style='margin:0;padding-left:1.1rem'>" + s.eligibility.map(function (e) { return "<li>" + U.esc(e) + "</li>"; }).join("") + "</ul>"; }],
      ["Documents", function (s) { return s.documents.map(function (k) { var d = D.DOCS.filter(function (x) { return x.key === k; })[0]; return d ? U.esc(d.label) : ""; }).join("<br>"); }],
      ["Official site", function (s) { return '<a href="' + U.esc(s.officialUrl) + '" target="_blank" rel="noopener noreferrer">' + U.esc(U.domainOf(s.officialUrl)) + "</a>"; }]
    ];
    var html = '<div class="table-wrap"><table><thead><tr><th></th>' + items.map(function (s) { return '<th><a href="scholarship.html?id=' + encodeURIComponent(s.id) + '">' + U.esc(s.name) + "</a></th>"; }).join("") + "</tr></thead><tbody>" +
      rows.map(function (r) { return "<tr><th scope='row'>" + r[0] + "</th>" + items.map(function (s) { return "<td>" + r[1](s) + "</td>"; }).join("") + "</tr>"; }).join("") + "</tbody></table></div>" + EP.sampleNotice().replace('class="notice', 'style="margin-top:1rem" class="notice');
    EP.ui.modal({ title: "Compare funding", html: html, wide: true });
  }

  function profileModal() {
    var p = EP.ud().profile || {};
    var m = EP.ui.modal({
      title: "Match me",
      html: '<p class="muted small">Tell us a little so we can show how well each opportunity fits. Saved on this device only.</p>' +
        '<form id="pf"><div class="field"><label for="pLevel">I am (or will be) in</label><select id="pLevel" required><option value="">Choose…</option>' +
        D.LEVELS.map(function (l) { return '<option' + (p.level === l ? " selected" : "") + ">" + l + "</option>"; }).join("") + "</select></div>" +
        '<div class="field"><label for="pInt">Subject interest</label><select id="pInt">' + D.SUBJECTS.map(function (l) { return '<option' + (p.interest === l ? " selected" : "") + ">" + l + "</option>"; }).join("") + "</select></div>" +
        '<div class="field"><label for="pNeed">Do you need financial support?</label><select id="pNeed"><option value="high"' + (p.need === "high" ? " selected" : "") + '>Yes, a lot</option><option value="some"' + (p.need === "some" ? " selected" : "") + '>Some</option><option value="none"' + (p.need === "none" ? " selected" : "") + '>Not mainly</option></select></div>' +
        '<div class="field"><label for="pStudy">Where do you want to study?</label><select id="pStudy"><option value="Kenya"' + (p.study === "Kenya" ? " selected" : "") + '>In Kenya</option><option value="abroad"' + (p.study === "abroad" ? " selected" : "") + '>Abroad</option><option value="either"' + (p.study === "either" || !p.study ? " selected" : "") + ">Either</option></select></div></form>",
      footer: '<button class="btn btn-ghost" data-close type="button">Cancel</button><button class="btn btn-primary" id="pfSave" type="button">Show my matches</button>'
    });
    U.$("#pfSave", m.el).addEventListener("click", function () {
      var lvl = U.$("#pLevel", m.el).value;
      if (!lvl) { EP.ui.toast("Please choose your level.", "warn"); return; }
      var d = EP.ud(); d.profile = Object.assign(d.profile || {}, { level: lvl, interest: U.$("#pInt", m.el).value, need: U.$("#pNeed", m.el).value, study: U.$("#pStudy", m.el).value });
      EP.saveUD(d); state.sort = "match"; U.$("#sort").value = "match"; m.close(); render();
      EP.ui.toast("Sorted by best match.", "ok");
    });
  }

  function clearAll() {
    state = { q: "", country: "", level: "", subject: "", type: "", status: "", cat: "", sort: "deadline", saved: "" };
    U.$("#q").value = ""; ["Country", "Level", "Subject", "Type", "Status"].forEach(function (k) { U.$("#f" + k).value = ""; });
    U.$("#sort").value = "deadline"; U.$("#notice").innerHTML = ""; render();
  }

  EP.boot(function () {
    var all = EP.scholarships();
    var countries = []; all.forEach(function (s) { if (countries.indexOf(s.country) < 0) countries.push(s.country); });
    opts(U.$("#fCountry"), "Country", countries.sort());
    opts(U.$("#fLevel"), "Education level", D.LEVELS);
    opts(U.$("#fSubject"), "Subject area", D.SUBJECTS.filter(function (x) { return x !== "All subjects"; }));
    opts(U.$("#fType"), "Funding type", D.FUNDING_TYPES);
    U.$("#fStatus").innerHTML = '<option value="">Status</option><option value="open">Open</option><option value="soon">Closing soon</option><option value="upcoming">Upcoming</option><option value="rolling">Check provider</option><option value="closed">Closed</option>';
    U.$("#notice").innerHTML = EP.sampleNotice();
    U.$(".ico-wrap").outerHTML = EP.icon("search");

    var qs = U.qs();
    Object.keys(state).forEach(function (k) { if (qs[k]) state[k] = qs[k]; });
    U.$("#q").value = state.q;
    [["Country", "country"], ["Level", "level"], ["Subject", "subject"], ["Type", "type"], ["Status", "status"]].forEach(function (p) { U.$("#f" + p[0]).value = state[p[1]]; });
    U.$("#sort").value = state.sort;
    if (state.cat) {
      var c = D.CATEGORIES.filter(function (x) { return x.key === state.cat; })[0];
      if (c) U.$("#notice").insertAdjacentHTML("afterbegin", '<div class="notice notice-info">Showing: <strong>' + U.esc(c.label) + '</strong> · <a href="scholarships.html">show all</a></div>');
    }
    if (state.saved) U.$("#notice").insertAdjacentHTML("afterbegin", '<div class="notice notice-info">Showing your saved scholarships · <a href="scholarships.html">show all</a></div>');

    var go = U.debounce(function () { state.q = U.$("#q").value; render(); }, 200);
    U.$("#q").addEventListener("input", go);
    U.$("#searchForm").addEventListener("submit", function (e) { e.preventDefault(); state.q = U.$("#q").value; render(); });
    [["Country", "country"], ["Level", "level"], ["Subject", "subject"], ["Type", "type"], ["Status", "status"]].forEach(function (p) {
      U.$("#f" + p[0]).addEventListener("change", function (e) { state[p[1]] = e.target.value; render(); });
    });
    U.$("#sort").addEventListener("change", function (e) {
      if (e.target.value === "match" && !(EP.ud().profile && EP.ud().profile.level)) { e.target.value = state.sort; profileModal(); return; }
      state.sort = e.target.value; render();
    });
    U.$("#clearBtn").addEventListener("click", clearAll);
    U.$("#matchBtn").addEventListener("click", profileModal);
    U.$("#filterToggle").addEventListener("click", function (e) {
      var f = U.$("#filters"), open = f.classList.toggle("open"); e.currentTarget.setAttribute("aria-expanded", open);
    });

    var list = U.$("#list");
    EP.wireSave(list, function () { if (state.saved) render(); });
    list.addEventListener("change", function (e) {
      var c = e.target.closest("[data-cmp]"); if (!c) return;
      var id = c.getAttribute("data-cmp"), i = cmp.indexOf(id);
      if (c.checked) { if (cmp.length >= 3) { c.checked = false; EP.ui.toast("You can compare up to 3 at a time.", "warn"); return; } cmp.push(id); }
      else if (i >= 0) cmp.splice(i, 1);
      renderCmp();
    });
    U.$("#cmpClear").addEventListener("click", function () { cmp = []; render(); });
    U.$("#cmpGo").addEventListener("click", compareModal);
    render();
  });
})();
