// Shared site behavior, added to every public page by netlify/edge-functions/chat-widget.js.
// Mobile menu: close it after a menu link is tapped, when tapping anywhere outside it,
// or when the page jumps to a new section. (Before, it stayed open and covered the page.)
(function () {
  var menu = document.querySelector("nav ul");
  var burger = document.querySelector(".burger");
  if (!menu || !burger) return;
  function isOpen() { return menu.style.display === "flex" && getComputedStyle(burger).display !== "none"; }
  function close() { if (menu.getAttribute("style")) menu.removeAttribute("style"); }
  menu.addEventListener("click", function (e) { if (e.target.closest("a")) close(); });
  document.addEventListener("click", function (e) {
    if (!isOpen()) return;
    if (menu.contains(e.target) || burger.contains(e.target)) return;
    close();
  });
  window.addEventListener("hashchange", close);
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") close(); });
})();

// Cleaning form: no pickups on Fridays (client request 12/1/2026).
// Drop-off on a Friday is still fine. Applies to any page with #clean-form.
(function () {
  var NOTE = "We don't do pickups on Fridays. Please pick another day.";
  function form() { return document.getElementById("clean-form"); }
  function isFridayPickup(f) {
    if (!f) return false;
    var d = f.querySelector('input[name="appt_date"]');
    var p = f.querySelector('input[name="fulfillment"]:checked');
    if (!d || !d.value || !p || p.value !== "Pickup") return false;
    var parts = d.value.split("-");
    if (parts.length !== 3) return false;
    return new Date(+parts[0], +parts[1] - 1, +parts[2]).getDay() === 5;
  }
  function warn(f) {
    var msg = f.querySelector(".msg");
    if (msg) { msg.className = "msg err"; msg.textContent = NOTE; }
  }
  function check() {
    var f = form();
    if (!isFridayPickup(f)) return;
    var d = f.querySelector('input[name="appt_date"]');
    d.value = "";
    warn(f);
    d.focus();
  }
  document.addEventListener("change", function (e) {
    var f = form();
    if (!f || !f.contains(e.target)) return;
    if (e.target.name === "appt_date" || e.target.name === "fulfillment") check();
  });
  // Safety net: stop the form from sending a Friday pickup.
  document.addEventListener("submit", function (e) {
    var f = form();
    if (!f || e.target !== f || !isFridayPickup(f)) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    warn(f);
  }, true);
})();
