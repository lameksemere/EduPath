(function () {
  "use strict";
  var EP = window.EP, U = EP.util, D = window.EDUPATH_DATA;

  EP.boot(function () {
    var all = EP.scholarships();

    /* hero facts (honest counts from the data) */
    var open = all.filter(function (s) { return EP.statusOf(s) === "open"; }).length;
    var res = EP.resources().length;
    U.$("#heroFacts").innerHTML =
      "<div><strong>" + all.length + "</strong>opportunities listed</div>" +
      "<div><strong>" + open + "</strong>open right now</div>" +
      "<div><strong>" + res + "</strong>free resources</div>";

    /* categories */
    U.$("#cats").innerHTML = D.CATEGORIES.map(function (c) {
      var n = all.filter(function (s) { return s.category === c.key; }).length;
      return '<a class="cat" href="scholarships.html?cat=' + c.key + '"><span class="cat-ico">' + EP.icon(c.icon) + "</span><strong>" + U.esc(c.label) +
        '</strong><span class="n">' + U.esc(c.blurb) + " · " + n + "</span></a>";
    }).join("");

    /* featured */
    var feat = all.filter(function (s) { return s.featured; }).slice(0, 3);
    var box = U.$("#featured");
    box.innerHTML = feat.map(function (s) { return EP.cardHTML(s); }).join("");
    EP.wireSave(box);

    /* deadlines: open ones closing soonest, then upcoming opens */
    var items = [];
    all.forEach(function (s) {
      var st = EP.statusOf(s);
      if (st === "open" && s.closes) items.push({ s: s, kind: "close", date: s.closes, left: U.daysUntil(s.closes) });
      else if (st === "upcoming" && s.opens) items.push({ s: s, kind: "open", date: s.opens, left: U.daysUntil(s.opens) });
    });
    items.sort(function (a, b) { return a.left - b.left; });
    items = items.slice(0, 5);
    U.$("#deadlines").innerHTML = items.length ? items.map(function (it) {
      var d = U.parseDate(it.date), cls = it.kind === "open" ? "up" : (it.left <= window.EDUPATH_CONFIG.closingSoonDays ? "soon" : "");
      var when = it.left <= 0 ? "today" : "in " + U.plural(it.left, "day");
      return '<a class="deadline ' + cls + '" href="scholarship.html?id=' + encodeURIComponent(it.s.id) + '"><div class="date"><b>' + d.getDate() + "</b><span>" +
        d.toLocaleDateString("en-GB", { month: "short" }) + "</span></div><div><strong>" + U.esc(it.s.name) + "</strong><small>" +
        (it.kind === "open" ? "Opens " : "Closes ") + when + " · " + U.fmtDate(it.date) + (it.s.datesVerified ? "" : " (sample date)") + "</small></div></a>";
    }).join("") : '<div class="empty"><h3>No dates to show yet</h3><p>Check back soon or browse all scholarships.</p></div>';

    /* aside: reminders / account prompt */
    var me = EP.me(), ud = EP.ud(), n = Object.keys(ud.reminders).length;
    U.$("#homeAside").innerHTML =
      "<h3>" + EP.icon("bell") + " Never miss a deadline</h3>" +
      "<p class=\"muted\">Set a reminder on any scholarship. We show an alert here and in the bell icon when a deadline is close, and you can add it to your phone calendar.</p>" +
      (me ? '<p><strong>' + U.plural(n, "reminder") + "</strong> set on this device.</p><a class=\"btn btn-primary btn-block\" href=\"account.html#reminders\">Manage reminders</a>"
          : '<p class="small muted">Create a free profile to keep your saved scholarships and reminders private, even on a shared computer.</p><a class="btn btn-primary btn-block" href="account.html">Login / Register</a>');

    /* hero search keeps the user on the same flow */
    U.$("#heroSearch").addEventListener("submit", function (e) {
      var q = U.$("#heroQ").value.trim();
      if (!q) { e.preventDefault(); location.href = "scholarships.html"; }
    });
  });
})();
