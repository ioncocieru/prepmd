/* PĂRERILE UTILIZATORILOR (pagina de prezentare). Pune doar păreri reale, cu acordul persoanei.
   Fiecare persoană are un bloc: videoul rotund (filmat în Telegram) + mesajul. Ordinea: Cristian, Ionuț, Gleb. */
window.PREP_REVIEWS = {
  videos: [
    { src: "assets/reviews/parere1.mp4", name: "Cristian", note: "Elev clasa 12" },
    { src: "assets/video-ionut.mp4", name: "Ionuț", note: "Elev Prep." },
    { src: "assets/video-gleb.mp4", name: "Gleb", note: "Elev Prep." }
  ],
  quotes: [
    { text: "Am început cu videourile și abia apoi am trecut la întrebări. La examen am recunoscut aproape toate tipurile de întrebări, așa că nu am avut surprize.", name: "Cristian", note: "a susținut examenele Python, Device Configuration and Management (Windows 10), Databases" },
    { text: "Sunt foarte fericit: am dat examenele! M-am pregătit pe Prep. cu videoclipurile și cu întrebările, iar la examen am recunoscut tipurile de întrebări. Mulțumesc!", name: "Ionuț", note: "a susținut examenele Python Next Generation, Device Configuration and Management (Windows 11), Databases" },
    { text: "A fost prima experiență: am susținut primul examen, Databases, foarte simplu și rapid. Urmează să susțin următoarele examene. Mulțumesc!", name: "Gleb", note: "a susținut primul examen, Databases" }
  ]
};
window.addEventListener("load", () => {
  const R = window.PREP_REVIEWS, lay = document.querySelector("#lp-reviews .home-review-layout");
  if (!lay || !R.videos.length) return;
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const list = document.createElement("div");
  list.className = "rv-list";
  list.innerHTML = R.videos.map((v) => {
    const t = R.quotes.find((x) => x.name === v.name) || {};
    const right = t.text
      ? `<blockquote class="home-review-quote"><p>“${esc(t.text)}”</p><cite><b>${esc(v.name)}</b>${t.note ? " · " + esc(t.note) : ""}</cite></blockquote>`
      : `<div class="home-review-quote rv-plain"><p><b>${esc(v.name)}</b> ${esc(t.note || "")}.</p></div>`;
    return `<div class="home-review-layout rv-row"><div class="home-review-video"><video src="${esc(v.src)}" controls playsinline preload="metadata" aria-label="Videoclip: ${esc(v.name)}"></video><div><b>${esc(v.name)}</b><span>${esc(v.note || "")}</span></div></div>${right}</div>`;
  }).join("");
  lay.replaceWith(list);
});
