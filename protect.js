/* Protecție de conținut: blochează selectarea, copierea și tipărirea textului în platformă.
   Nu poate opri captura de ecran sau instrumentele de dezvoltare ale browserului; descurajează copierea obișnuită.
   Câmpurile de scris (input/textarea/editoare de cod) și contul de administrator sunt exceptate. */
(function () {
  "use strict";
  const style = document.createElement("style");
  style.textContent =
    "html.prot body,html.prot body *{-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}" +
    "html.prot input,html.prot textarea,html.prot [contenteditable=true],html.prot .allow-copy,html.prot .allow-copy *,html.prot .CodeMirror,html.prot .CodeMirror *{-webkit-user-select:text;user-select:text}" +
    "html.prot img{-webkit-user-drag:none;user-drag:none}" +
    "@media print{html.prot body{display:none!important}}";
  document.head.appendChild(style);
  const root = document.documentElement;
  const isAdmin = () => { const b = document.querySelector("#admin-btn"); return !!(b && !b.hidden); };
  const sync = () => root.classList.toggle("prot", !isAdmin());
  sync(); setInterval(sync, 2000);
  const editable = t => !!(t && t.closest && t.closest("input,textarea,[contenteditable='true'],.allow-copy,.CodeMirror"));
  ["copy", "cut", "dragstart", "selectstart", "contextmenu"].forEach(ev =>
    document.addEventListener(ev, e => { if (root.classList.contains("prot") && !editable(e.target)) e.preventDefault(); }, true));
  document.addEventListener("keydown", e => {
    if (!root.classList.contains("prot")) return;
    const k = (e.key || "").toLowerCase();
    if ((e.ctrlKey || e.metaKey) && ["c", "x", "a", "s", "p", "u"].includes(k) && !editable(e.target)) e.preventDefault();
    if ((e.ctrlKey || e.metaKey) && k === "u") e.preventDefault();
    if (e.key === "PrintScreen") { try { navigator.clipboard.writeText(""); } catch (er) {} }
  }, true);
})();
