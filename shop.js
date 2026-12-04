/* Alegerea modulelor și plata: card (Creem) sau Telegram. Prețurile se calculează automat. */
(() => {
  const MODS = [
    { key: "python", name: "Python", sub: "include Python Next Generation", keys: ["python", "pythonNextGen"], icon: "python", badge: "2 examene la prețul unuia" },
    { key: "databases", name: "Databases", sub: "baze de date relaționale", keys: ["databases"], icon: "databases" },
    { key: "networking", name: "Networking", sub: "rețele și protocoale", keys: ["networking"], icon: "networking" },
    { key: "deviceConfig", name: "Device Configuration and Management", sub: "Windows 10 și Windows 11", keys: ["deviceConfig10", "deviceConfig11"], icon: "deviceConfig10", badge: "2 examene la prețul unuia" },
    { key: "html5", name: "HTML5 Application Development", sub: "HTML5, CSS, JavaScript", keys: ["html5"], icon: "html5" }
  ];
  const storageKey = "prep-pending-selection-v1";
  let chosen = new Set();
  const cfg = () => Object.assign({ single: 49.96, bundle: 124.92, singleLei: 999, bundleLei: 2500 }, window.PREP_PAY || {});
  const eur = v => v.toFixed(2).replace(".", ",") + " €";
  const lei = v => "≈ " + v.toLocaleString("ro-RO") + " lei";
  const owned = () => (typeof allowedExams !== "undefined" ? allowedExams : []);
  const state = m => { const o = owned(), n = m.keys.filter(k => o.includes(k)).length; return n === m.keys.length ? "owned" : n ? "partial" : "free"; };
  const email = () => (typeof currentUserEmail === "string" ? currentUserEmail.trim() : "");
  const free = () => MODS.filter(m => state(m) === "free");
  const sel = () => MODS.filter(m => chosen.has(m.key) && state(m) === "free");

  /* Totalul: 1 examen = preț simplu, 2 = dublu, 3 sau mai multe = pachetul complet (toate cele 7 examene) */
  function calc(n) {
    const c = cfg();
    if (!n) return { eur: 0, lei: 0, bundle: false };
    if (n >= 3) return { eur: c.bundle, lei: c.bundleLei, bundle: true };
    return { eur: c.single * n, lei: c.singleLei * n, bundle: false };
  }
  const tgText = () => {
    const names = sel().map(m => m.name).join(", ");
    return `Bună! Doresc acces la: ${names || "un examen"}.\nEmailul contului meu: ${email()}`;
  };
  const tgUrl = t => "https://t.me/prepadm?text=" + encodeURIComponent(t);

  /* ilustrații proprii pentru fiecare examen (SVG, fără fișiere externe) */
  const ART = {
    python: ["#e6edfb", "#1e3fae", '<path d="M18 22l12 10-12 10"/><path d="M34 43h14"/>'],
    databases: ["#ece8fa", "#4a2fb0", '<ellipse cx="32" cy="20" rx="14" ry="5"/><path d="M18 20v24c0 2.8 6.3 5 14 5s14-2.2 14-5V20"/><path d="M18 32c0 2.8 6.3 5 14 5s14-2.2 14-5"/>'],
    networking: ["#e0f3ef", "#0b6b60", '<path d="M32 20L19 43M32 20l13 23M22 45h20"/><circle cx="32" cy="19" r="4.5" fill="#0b6b60"/><circle cx="18" cy="45" r="4.5" fill="#0b6b60"/><circle cx="46" cy="45" r="4.5" fill="#0b6b60"/>'],
    deviceConfig: ["#e1f0f9", "#0a5a85", '<rect x="12" y="16" width="40" height="26" rx="2"/><path d="M32 42v7M23 49h18"/><path d="M32 16v26M12 29h40"/>'],
    html5: ["#fbeadf", "#a8480f", '<rect x="11" y="16" width="42" height="32" rx="2"/><path d="M11 25h42"/><path d="M26 32l-6 5 6 5M38 32l6 5-6 5"/>']
  };
  const art = (k, size) => {
    const a = ART[k] || ART.python;
    return `<svg class="sh-art" viewBox="0 0 64 64" width="${size || 52}" height="${size || 52}" aria-hidden="true"><rect width="64" height="64" rx="14" fill="${a[0]}"/><g fill="none" stroke="${a[1]}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">${a[2]}</g></svg>`;
  };
  window.prepExamArt = art;
  const LOCK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="4.5" y="10.5" width="15" height="10" rx="2.5"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5"/></svg>';
  const CHECK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="m5.5 12.5 4.2 4.2L18.5 8"/></svg>';
  const VISA = '<svg viewBox="0 0 48 30" role="img" aria-label="Visa"><rect width="48" height="30" rx="4" fill="#fff" stroke="#d9dde5"/><text x="24" y="20.5" text-anchor="middle" font-family="Arial,sans-serif" font-style="italic" font-weight="800" font-size="15" fill="#1a1f71">VISA</text></svg>';
  const MC = '<svg viewBox="0 0 48 30" role="img" aria-label="Mastercard"><rect width="48" height="30" rx="4" fill="#fff" stroke="#d9dde5"/><circle cx="19" cy="15" r="8" fill="#eb001b"/><circle cx="29" cy="15" r="8" fill="#f79e1b"/><path d="M24 8.9a8 8 0 0 1 0 12.2 8 8 0 0 1 0-12.2z" fill="#ff5f00"/></svg>';
  const fan = () => ["python", "databases", "networking", "deviceConfig", "html5"].map(k => `<span class="sh-fan-i">${art(k, 44)}</span>`).join("");

  const markup = () => `
    <ol class="sh-steps" aria-label="Pașii comenzii"><li class="is-on"><b>1</b><span>Alegi examenele</span></li><li><b>2</b><span>Plătești<span class="cardonly"> cu cardul</span></span></li><li><b>3</b><span>Acces automat</span></li></ol>
    <div class="sh-layout">
      <div class="sh-left">
        <button type="button" class="sh-bundle" data-bundle>
          <span class="sh-fan">${fan()}</span>
          <span class="sh-bundle-tx"><em>Recomandat pentru nota 10</em><strong>Pachet complet · 7 examene</strong><span class="sh-bundle-why">În loc de ~3 necesare. Economisești ≈ 500 lei și poți schimba modulul oricând (nu-ți place Python? treci pe HTML5).</span><span class="sh-bundle-pr"><b class="sh-b-eur"></b><s class="sh-b-old"></s><small class="sh-b-lei"></small></span></span>
          <span class="sh-bundle-cta"><span class="sh-cta-off">Alege pachetul</span><span class="sh-cta-on">✓ Pachet ales · apasă pentru a anula</span></span>
        </button>
        <p class="sh-or">sau alege examenele separat</p>
        <div class="sh-grid">${MODS.map(m => `
          <button type="button" class="sh-card" data-mod="${m.key}" style="--accent:${(ART[m.key] || ART.python)[1]}">
            ${art(m.key)}
            <span class="sh-tx"><strong>${m.name}</strong><small>${m.sub}</small>${m.badge ? `<em>${m.badge}</em>` : ""}</span>
            <span class="sh-pr"><s>100 €</s><b class="sh-one"></b></span>
            <span class="sh-st"></span>
          </button>`).join("")}
        </div>
      </div>
      <aside class="sh-side">
        <h4>Comanda ta</h4>
        <ul class="sh-lines"></ul>
        <div class="sh-reco" hidden></div>
        <div class="sh-total"><span class="sh-count">Alege cel puțin un examen</span><b class="sh-sum">0,00 €</b><span class="sh-lei"></span></div>
        <label class="sh-consent cardonly"><input type="checkbox" class="sh-ok"><span>Sunt de acord cu <a href="termeni-si-conditii.html" target="_blank">Termenii</a> și cer activarea imediată a accesului digital. Știu că după plată nu se mai acordă rambursare.</span></label>
        <button type="button" class="sh-pay" disabled><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4.5" y="10.5" width="15" height="10" rx="2.5"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5"/></svg><span class="sh-pay-t">Plătește cu cardul</span></button>
        <p class="sh-err" role="alert" hidden></p>
        <div class="sh-cards cardonly">${VISA}${MC}<span>Plată securizată prin Creem</span></div>
        <ul class="sh-trust"><li>Accesul se activează automat, în câteva secunde</li><li class="cardonly">Datele cardului nu trec prin Prep.</li><li class="cardonly">Fără rambursare după activarea accesului</li><li>Totalul se calculează singur, într-o singură plată</li></ul>
        <p class="sh-help">Plata cash este posibilă doar în Bălți. Ai o problemă? Scrie-ne pe Telegram: <a class="sh-tg" href="https://t.me/prepadm" target="_blank" rel="noopener noreferrer">@prepadm</a></p>
      </aside>
    </div>`;

  const modal = document.createElement("dialog");
  modal.className = "sh-dialog"; modal.setAttribute("aria-label", "Alegerea examenelor");
  modal.innerHTML = '<button class="sh-close" type="button" aria-label="Închide">×</button><div class="sh-root"></div>';
  document.body.append(modal);
  const roots = () => [...document.querySelectorAll(".sh-root")];

  function paint() {
    const c = cfg(), on = typeof window.prepPayEnabled === "function" && window.prepPayEnabled();
    const s = sel(), n = s.length, t = calc(n), fr = free().length;
    roots().forEach(root => {
      root.querySelectorAll(".sh-card").forEach(b => {
        const m = MODS.find(x => x.key === b.dataset.mod), st = state(m), on2 = (chosen.has(m.key) || t.bundle && st === "free") && st === "free";
        b.classList.toggle("on", on2); b.classList.toggle("owned", st === "owned"); b.classList.toggle("partial", st === "partial");
        b.disabled = st === "owned";
        b.querySelector(".sh-one").textContent = eur(c.single);
        b.querySelector(".sh-pr").hidden = st !== "free";
        b.querySelector(".sh-st").innerHTML = st === "owned" ? '<i class="sh-tag ok">Ai acces</i>' : st === "partial" ? '<i class="sh-tag">Scrie-ne</i>' : `<span class="sh-chk">${on2 ? CHECK : ""}</span>`;
      });
      const bb = root.querySelector(".sh-bundle");
      bb.hidden = fr < 3; bb.classList.toggle("on", t.bundle);
      root.querySelector(".sh-b-eur").textContent = eur(c.bundle);
      root.querySelector(".sh-b-old").textContent = (c.oldBundle || 300) + " €";
      root.querySelector(".sh-b-lei").textContent = lei(c.bundleLei);
      root.querySelector(".sh-or").hidden = fr < 3;
      const lines = root.querySelector(".sh-lines");
      lines.innerHTML = !n ? '<li class="sh-empty">Niciun examen ales încă.</li>'
        : t.bundle ? `<li><span>Pachet complet · 7 examene</span><b>${eur(c.bundle)}</b></li><li class="sh-save"><span>Trei examene separat ar costa</span><s>${eur(c.single * 3)}</s></li>${n > 3 ? '' : ''}`
        : s.map(m => `<li><span>${m.name}</span><b>${eur(c.single)}</b></li>`).join("");
      root.querySelector(".sh-count").textContent = !n ? "Alege cel puțin un examen" : (t.bundle ? "Pachet complet aplicat automat" : `${n} ${n === 1 ? "examen" : "examene"} · o singură plată`);
      root.querySelector(".sh-sum").textContent = eur(t.eur);
      root.querySelector(".sh-lei").textContent = n ? `${lei(t.lei)}` : "";
      const pay = root.querySelector(".sh-pay");
      const ok = root.querySelector(".sh-ok"); pay.disabled = !n || (on && ok && !ok.checked);
      root.querySelector(".sh-pay-t").textContent = on ? (n ? `Plătește ${eur(t.eur)} cu cardul` : "Plătește cu cardul") : "Continuă pe Telegram";
      const reco = root.querySelector(".sh-reco");
      if (n && n < 3 && fr >= 3) {
        reco.hidden = false;
        reco.innerHTML = `<b>Pachetul complet: 7 examene, nu doar 3.</b> Economisești ≈ 500 lei (${eur(c.bundle)} în loc de ${lei(c.singleLei * 3)}). Poți schimba modulul oricând.<button type="button" class="sh-all">Treci la pachetul complet</button>`;
      } else reco.hidden = true;
      root.querySelector(".sh-err").hidden = true;
    });
  }
  function mount(root) {
    if (root.dataset.mounted) return;
    root.dataset.mounted = "1"; root.innerHTML = markup();
    root.addEventListener("click", async e => {
      const card = e.target.closest(".sh-card");
      if (card && !card.disabled && !card.classList.contains("partial")) { const k = card.dataset.mod; if (calc(sel().length).bundle) chosen = new Set([k]); else chosen.has(k) ? chosen.delete(k) : chosen.add(k); paint(); return; }
      if (card && card.classList.contains("partial")) { window.open(tgUrl(`Bună! Am deja o parte din acest examen și vreau să obțin restul: ${card.querySelector("strong").textContent}.\nEmailul contului meu: ${email()}`), "_blank", "noopener,noreferrer"); return; }
      if (e.target.closest("[data-bundle]") && calc(sel().length).bundle) { chosen = new Set(); paint(); return; }   /* a doua apăsare pe pachet îl deselectează */
      if (e.target.closest(".sh-all,[data-bundle]")) { chosen = new Set(free().map(m => m.key)); paint(); return; }
      if (e.target.closest(".sh-ok")) { paint(); return; }
      const pay = e.target.closest(".sh-pay");
      if (!pay) return;
      const on = typeof window.prepPayEnabled === "function" && window.prepPayEnabled();
      if (!on) { window.open(tgUrl(tgText()), "_blank", "noopener,noreferrer"); return; }
      const err = root.querySelector(".sh-err"); err.hidden = true;
      pay.disabled = true; const label = pay.textContent; pay.textContent = "Se pregătește plata…";
      try { await window.prepPayStart(sel().map(m => m.key)); }
      catch (ex) { err.textContent = ex.message; err.hidden = false; pay.disabled = false; pay.textContent = label; }
    });
    paint();
  }
  mount(modal.querySelector(".sh-root"));
  function open() { paint(); if (!modal.open) modal.showModal(); }
  modal.querySelector(".sh-close").onclick = () => modal.close();
  modal.addEventListener("click", e => { if (e.target === modal) modal.close(); });
  window.prepShopOpen = key => { if (key) chosen = new Set([key]); open(); };

  /* butoane din site: "Alege modulul", "Alege pachetul", cardurile blocate */
  const save = () => { try { localStorage.setItem(storageKey, JSON.stringify({ chosen: [...chosen] })); } catch (_) {} };
  const take = () => { try { const v = JSON.parse(localStorage.getItem(storageKey) || "null"); if (!v) return false; chosen = new Set((v.chosen || []).filter(k => MODS.some(m => m.key === k))); localStorage.removeItem(storageKey); return true; } catch (_) { return false; } };
  document.addEventListener("click", e => {
    const t = e.target.closest("[data-open-shop],[data-pick-exam],[data-open-bundle],[data-unlock]");
    if (!t) return;
    e.preventDefault();
    if (t.hasAttribute("data-open-bundle")) chosen = new Set(MODS.map(m => m.key));
    else if (t.dataset.pickExam && MODS.some(m => m.key === t.dataset.pickExam)) chosen = new Set([t.dataset.pickExam]);
    else if (t.dataset.unlock && MODS.some(m => m.key === t.dataset.unlock)) chosen = new Set([t.dataset.unlock]);
    if (t.closest("#screen-landing")) { save(); document.querySelector('[data-go-login="register"]').click(); return; }
    open();
  });

  /* după autentificare: panoul din pagina fără acces sau fereastra cu selecția salvată */
  let scheduled = false;
  function reconcile() {
    scheduled = false;
    const dash = document.getElementById("screen-dashboard");
    if (!dash || !dash.classList.contains("active")) return;
    const inline = document.getElementById("noaccess-shop");
    if (inline && !inline.dataset.mounted) { take(); inline.classList.add("sh-root", "sh-inline"); mount(inline); }
    else if (!inline) {
      let pending = false; try { pending = !!localStorage.getItem(storageKey); } catch (_) {}
      if (pending && !document.querySelector("dialog[open]")) { take(); open(); }
    }
  }
  const obs = new MutationObserver(() => { if (!scheduled) { scheduled = true; setTimeout(reconcile, 200); } });
  obs.observe(document.getElementById("screen-dashboard"), { attributes: true, childList: true, subtree: true });
  document.addEventListener("close", () => setTimeout(reconcile, 100), true);
  setTimeout(reconcile, 300);
})();
