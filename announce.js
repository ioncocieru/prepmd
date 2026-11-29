/* MESAJ DE NOUTĂȚI la intrarea în cont (ca fereastra pentru numărul de telefon).
   - arată o singură dată pe cont (pe dispozitiv), după ce utilizatorul și-a completat profilul
   - ce e nou: laburi noi + interfață mai comodă
   - recomandări personalizate: Windows 11 pentru cei care nu îl au și alte examene, în funcție de ce are fiecare
   Pentru un mesaj nou, schimbă NEWS_ID: toți îl vor vedea din nou. */
(() => {
  "use strict";
  const NEWS_ID = "2026-11-29";
  const esc = (t) => String(t ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const keyOf = () => `prep-news-${NEWS_ID}-${typeof currentUserId === "string" && currentUserId ? currentUserId : "anon"}`;
  const seen = () => { try { return localStorage.getItem(keyOf()) === "1"; } catch { return false; } };
  const markSeen = () => { try { localStorage.setItem(keyOf(), "1"); } catch {} };

  const CATALOG = {
    pythonNextGen: { name: "Python Next Generation", why: "Laburi și întrebări în stilul examenului actual.", ask: "Python Next Generation" },
    python: { name: "Python", why: "Variabile, structuri de control, funcții și module.", ask: "Python (+ Python Next Generation)" },
    databases: { name: "Databases", why: "Baze de date relaționale: DDL, DML, extragere de date.", ask: "Databases" },
    deviceConfig10: { name: "Device Configuration · Windows 10", why: "Instalarea, configurarea și depanarea Windows 10, cu curs video.", ask: "Device Configuration and Management (Windows 10)" },
    deviceConfig11: { name: "Device Configuration · Windows 11", why: "Curs teoretic scris și videouri pentru Windows 11.", ask: "Device Configuration and Management (Windows 11)" },
    networking: { name: "Networking", why: "Rețele, echipamente, protocoale și depanare.", ask: "Networking" },
    html5: { name: "HTML5 Application Development", why: "HTML, CSS, JavaScript și interfețe de aplicații.", ask: "HTML5 Application Development" }
  };

  /* ce ii recomandam, in ordine, in functie de ce are deja */
  function suggestions(has) {
    const own = (k) => has.includes(k);
    const hasPy = own("python") || own("pythonNextGen"), hasDev = own("deviceConfig10") || own("deviceConfig11");
    const out = [];
    const add = (k) => { if (!own(k) && !out.includes(k)) out.push(k); };
    if (own("python") && !own("pythonNextGen")) add("pythonNextGen");
    if (own("pythonNextGen") && !own("python")) add("python");
    if (!hasDev) add("deviceConfig10");
    if (hasPy || hasDev) { add("databases"); add("networking"); add("html5"); }
    else { add("python"); add("databases"); add("networking"); add("html5"); }
    return out.slice(0, 3);
  }

  function tgLink(label) {
    const mail = typeof currentUserEmail === "string" ? currentUserEmail.trim() : "";
    const text = `Salut! Vreau acces la: ${label}.` + (mail ? `\nContul meu: ${mail}` : "");
    return "https://t.me/prepadm?text=" + encodeURIComponent(text);
  }

  const svg = (p) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
  const IC = {
    labs: svg('<rect x="3" y="4.5" width="18" height="15" rx="2.5"/><path d="m8 10 3 2.5L8 15M13 15h3.5"/>'),
    ui: svg('<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>')
  };
  const accentOf = (k) => { try { return getExam(k).accent || "#2f6bed"; } catch { return "#2f6bed"; } };
  const iconOf = (k) => { try { return EXAM_ICONS[k] || ""; } catch { return ""; } };
  const dateLabel = () => new Date().toLocaleDateString("ro-RO", { day: "numeric", month: "long", year: "numeric" });

  function build() {
    const has = Array.isArray(allowedExams) ? allowedExams : [];
    const needs11 = !has.includes("deviceConfig11");
    const list = suggestions(has);
    const win11 = needs11 ? `<section class="nw-win">
        <img src="assets/exam-badges/win11.svg" alt="" width="48" height="48">
        <div><b>Windows 11 este acum disponibil</b><p>${has.includes("deviceConfig10") ? "Ai deja Windows 10. Windows 11 e un examen separat și se activează separat: curs teoretic scris și videouri." : "Device Configuration and Management, acum și pentru Windows 11: curs teoretic scris și videouri."}</p></div>
        <a class="nw-btn" href="${esc(tgLink(CATALOG.deviceConfig11.ask))}" target="_blank" rel="noopener noreferrer">Cere acces</a>
      </section>` : "";
    const rows = list.map((k) => {
      const c = CATALOG[k];
      return `<li><span class="nw-ex" style="--c:${esc(accentOf(k))}">${iconOf(k)}</span><div><b>${esc(c.name)}</b><span>${esc(c.why)}</span></div><a class="nw-link" href="${esc(tgLink(c.ask))}" target="_blank" rel="noopener noreferrer">Cere acces<i aria-hidden="true">→</i></a></li>`;
    }).join("");
    return `<div class="nw-top"><img src="assets/logo.png" alt="Prep."><time>${esc(dateLabel())}</time></div>
      <div class="nw-body">
        <h1 id="news-title">Noutăți pe Prep.</h1>
        <p class="nw-lead">Am adăugat multe laburi noi și am făcut platforma mai comodă.</p>
        <ul class="nw-news">
          <li><span class="nw-ic">${IC.labs}</span><div><b>Laburi noi, în română și engleză</b><p>Multe laburi la Python Next Generation. Cele vechi au rămas și le poți face acum în ambele limbi.</p></div></li>
          <li><span class="nw-ic">${IC.ui}</span><div><b>Interfață mai comodă</b><p>Laburile se deschid pe tot ecranul, ca într-un editor de cod. Progresul la întrebări și la laburi e separat, iar tu alegi capitolele și câte întrebări și câte laburi vrei.</p></div></li>
        </ul>
        ${win11}
        ${list.length ? `<h2 class="nw-sub">Ți-ar mai putea folosi</h2><ul class="nw-rows">${rows}</ul>` : ""}
        <button type="button" class="btn btn-primary btn-block nw-ok">Am înțeles</button>
        ${needs11 || list.length ? `<p class="nw-note">„Cere acces” deschide Telegram cu mesajul deja scris.</p>` : ""}
      </div>`;
  }

  function show() {
    if (seen() || !Array.isArray(allowedExams) || !allowedExams.length) return;
    if (document.querySelector("dialog[open]")) return;
    let d = document.getElementById("screen-news");
    if (!d) {
      d = document.createElement("dialog");
      d.id = "screen-news"; d.className = "news-modal"; d.setAttribute("aria-labelledby", "news-title");
      d.addEventListener("click", (e) => { if (e.target.closest(".nw-ok")) d.close(); });
      d.addEventListener("close", markSeen);
      document.body.appendChild(d);
    }
    d.innerHTML = build();
    d.showModal();
    d.querySelector(".nw-ok").focus({ preventScroll: true });
  }

  function schedule() {
    const phone = document.getElementById("screen-phone");
    /* cat timp se cere profilul (nume, telefon), mesajul asteapta */
    if (phone && phone.open) { phone.addEventListener("close", () => setTimeout(show, 500), { once: true }); return; }
    setTimeout(show, 700);
  }
  const _enter = enterApp;
  enterApp = async function () {
    const r = await _enter.apply(this, arguments);
    try { schedule(); } catch (e) { /* mesajul e opțional */ }
    return r;
  };
})();
