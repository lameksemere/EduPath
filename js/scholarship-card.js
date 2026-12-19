/* Shared scholarship card + helpers used by Home, Scholarships and the Account dashboard. */
(function () {
  "use strict";
  var EP = window.EP, U = EP.util;

  EP.cardHTML = function (s, opts) {
    opts = opts || {};
    var st = EP.statusOf(s), cls = st;
    if (st === "open" && s.closes && U.daysUntil(s.closes) <= window.EDUPATH_CONFIG.closingSoonDays) cls = "soon";
    var saved = EP.isSaved(s.id);
    var score = opts.score != null ? '<span class="match" title="How well this fits your profile">' + opts.score + "% match</span>" : "";
    var dates = s.opens || s.closes
      ? U.fmtDate(s.opens) + " → " + U.fmtDate(s.closes) + (s.datesVerified ? "" : ' <span class="chip chip-gold" title="Sample date – confirm on the official site">sample</span>')
      : "Varies – check provider";
    var html = '<article class="s-card st-' + cls + '" data-id="' + U.esc(s.id) + '">' +
      '<div class="s-top"><div><h3><a href="scholarship.html?id=' + encodeURIComponent(s.id) + '">' + U.esc(s.name) + '</a></h3><p class="s-prov">' + U.esc(s.provider) + "</p></div>" + EP.statusPill(s) + "</div>" +
      (score ? "<div>" + score + "</div>" : "") +
      '<p class="s-sum">' + U.esc(s.summary) + "</p>" +
      '<dl class="s-meta"><dt>Level</dt><dd>' + U.esc(s.levels.join(", ")) + "</dd><dt>Type</dt><dd>" + U.esc(s.fundingType) + "</dd><dt>Country</dt><dd>" + U.esc(s.country) + "</dd><dt>Window</dt><dd>" + dates + "</dd></dl>" +
      '<div class="s-actions"><a class="btn btn-primary btn-sm" href="scholarship.html?id=' + encodeURIComponent(s.id) + '">View details</a>' +
      '<a class="btn btn-ghost btn-sm" href="' + U.esc(s.officialUrl) + '" target="_blank" rel="noopener noreferrer" title="Opens the official site: ' + U.esc(U.domainOf(s.officialUrl)) + '">Official link ' + EP.icon("ext") + "</a>" +
      '<button class="btn btn-ghost btn-sm save-btn" type="button" data-save="' + U.esc(s.id) + '" aria-pressed="' + saved + '">' + EP.icon("heart") + (saved ? "Saved" : "Save") + "</button>" +
      (opts.compare ? '<label class="cmp"><input type="checkbox" data-cmp="' + U.esc(s.id) + '"' + (opts.compared ? " checked" : "") + "> Compare</label>" : "") +
      "</div></article>";
    return html;
  };

  /* One delegated handler for Save buttons inside a container */
  EP.wireSave = function (root, after) {
    root.addEventListener("click", function (e) {
      var b = e.target.closest("[data-save]"); if (!b) return;
      var on = EP.toggleSave(b.getAttribute("data-save"));
      b.setAttribute("aria-pressed", on); b.innerHTML = EP.icon("heart") + (on ? "Saved" : "Save");
      if (after) after(b.getAttribute("data-save"), on);
    });
  };
})();
