(function () {
  "use strict";
  var EP = window.EP, U = EP.util, C = window.EDUPATH_CONFIG;
  EP.boot(function () {
    var c = C.contact, r = [];
    if (c.email) r.push("<li>Email: <a href=\"mailto:" + U.esc(c.email) + "\">" + U.esc(c.email) + "</a></li>");
    if (c.whatsapp) r.push('<li>WhatsApp: <a href="https://wa.me/' + U.esc(c.whatsapp) + '" target="_blank" rel="noopener noreferrer">Chat with us</a></li>');
    if (c.phone) r.push("<li>Phone: " + U.esc(c.phone) + "</li>");
    r.push("<li>Location: " + U.esc(C.location) + "</li>");
    r.push('<li>Facebook: <a href="' + U.esc(C.social.facebook) + '" target="_blank" rel="noopener noreferrer">Visit page</a></li>');
    r.push('<li>Instagram: <a href="' + U.esc(C.social.instagram) + '" target="_blank" rel="noopener noreferrer">Visit page</a></li>');
    U.$("#reach").innerHTML = r.join("");

    var me = EP.me();
    if (me) { U.$("#cName").value = me.name; U.$("#cEmail").value = me.email; }
    U.$("#cform").addEventListener("submit", function (e) {
      e.preventDefault();
      var name = U.$("#cName").value.trim(), msg = U.$("#cMsg").value.trim(), ok = true;
      U.$("#eName").textContent = name ? "" : "Please enter your name."; if (!name) ok = false;
      U.$("#eMsg").textContent = msg.length >= 5 ? "" : "Please write your message."; if (msg.length < 5) ok = false;
      if (!ok) return;
      var list = EP.store.get("messages", []);
      list.unshift({ id: U.uid("m"), name: name, contact: U.$("#cEmail").value.trim(), topic: U.$("#cTopic").value, message: msg, date: new Date().toISOString(), read: false });
      EP.store.set("messages", list);
      U.$("#cform").hidden = true; U.$("#sent").hidden = false; U.$("#cform").reset();
    });
    U.$("#again").addEventListener("click", function () { U.$("#cform").hidden = false; U.$("#sent").hidden = true; });
  });
})();
