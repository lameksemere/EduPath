(function () {
  "use strict";
  var EP = window.EP, U = EP.util, D = window.EDUPATH_DATA;
  var cat = "all", q = "";

  function render() {
    var ud = EP.ud(), all = EP.resources();
    var cats = D.RESOURCE_CATEGORIES.filter(function (c) { return cat === "all" || cat === c.key || cat === "saved" && false; });
    var shown = 0, html = "";
    var term = q.toLowerCase().trim();
    function match(r) {
      if (cat === "saved") return ud.resSaved.indexOf(r.id) >= 0;
      return !term || (r.title + " " + r.desc + " " + U.domainOf(r.url)).toLowerCase().indexOf(term) >= 0;
    }
    if (cat === "saved") {
      var items = all.filter(match); shown = items.length;
      html = items.length ? '<div class="res-cat" style="grid-column:1/-1">' + items.map(item).join("") + "</div>" : "";
    } else {
      cats.forEach(function (c) {
        var items = all.filter(function (r) { return r.category === c.key && match(r); });
        if (!items.length) return;
        shown += items.length;
        html += '<section class="res-cat"><header><h3>' + U.esc(c.label) + "</h3><small>" + U.esc(c.note) + "</small></header>" + items.map(item).join("") + "</section>";
      });
    }
    U.$("#resGrid").innerHTML = html || '<div class="empty" style="grid-column:1/-1"><h3>' + (cat === "saved" ? "No bookmarked resources yet" : "No resources found") + "</h3><p>" + (cat === "saved" ? "Tap “Bookmark” on a resource to keep it here." : "Try a shorter word or choose another category.") + "</p></div>";
    U.$("#resCount").textContent = shown + " free " + (shown === 1 ? "resource" : "resources") + (term ? " match “" + q + "”" : "");
  }

  function item(r) {
    var saved = EP.ud().resSaved.indexOf(r.id) >= 0;
    return '<div class="res-item"><h4>' + U.esc(r.title) + "</h4><p>" + U.esc(r.desc) + "</p>" +
      '<div class="row2"><a class="btn btn-open btn-sm" href="' + U.esc(r.url) + '" target="_blank" rel="noopener noreferrer">Open resource ' + EP.icon("ext") + "</a>" +
      '<button class="btn btn-ghost btn-sm save-btn" type="button" data-res="' + U.esc(r.id) + '" aria-pressed="' + saved + '">' + EP.icon("heart") + (saved ? "Bookmarked" : "Bookmark") + "</button>" +
      '<span class="small muted">' + U.esc(U.domainOf(r.url)) + (r.lastChecked ? " · checked " + U.fmtDate(r.lastChecked) : "") + "</span></div></div>";
  }

  function tabs() {
    var ud = EP.ud();
    var list = [["all", "All"]].concat(D.RESOURCE_CATEGORIES.map(function (c) { return [c.key, c.label]; })).concat([["saved", "Bookmarked (" + ud.resSaved.length + ")"]]);
    U.$("#resTabs").innerHTML = list.map(function (t) { return '<button type="button" role="tab" aria-selected="' + (cat === t[0]) + '" data-cat="' + t[0] + '">' + U.esc(t[1]) + "</button>"; }).join("");
  }

  EP.boot(function () {
    U.$(".ico-wrap").outerHTML = EP.icon("search");
    var qs = U.qs(); if (qs.cat) cat = qs.cat; if (qs.q) { q = qs.q; U.$("#rq").value = q; }
    tabs(); render();
    U.$("#resTabs").addEventListener("click", function (e) {
      var b = e.target.closest("[data-cat]"); if (!b) return; cat = b.getAttribute("data-cat"); tabs(); render();
    });
    U.$("#rq").addEventListener("input", U.debounce(function (e) { q = e.target.value; if (cat === "saved") cat = "all"; tabs(); render(); }, 150));
    U.$("#resGrid").addEventListener("click", function (e) {
      var b = e.target.closest("[data-res]"); if (!b) return;
      var d = EP.ud(), id = b.getAttribute("data-res"), i = d.resSaved.indexOf(id);
      if (i >= 0) d.resSaved.splice(i, 1); else d.resSaved.push(id);
      EP.saveUD(d); EP.ui.toast(i >= 0 ? "Bookmark removed" : "Bookmarked", i >= 0 ? "info" : "ok"); tabs(); render();
    });
  });
})();
