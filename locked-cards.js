/* Dashboard: examenele necumpărate apar în același rând, cu cheie, până la achiziție. */
(() => {
  const prev = window.renderDashboard;
  if (typeof prev !== "function") return;
  const LOCK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="4.5" y="10.5" width="15" height="10" rx="2.5"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5"/></svg>';
  const MOD = { python: "python", pythonNextGen: "python", databases: "databases", deviceConfig10: "deviceConfig", deviceConfig11: "deviceConfig", networking: "networking", html5: "html5" };
  const GROUP = { python: ["python", "pythonNextGen"], deviceConfig: ["deviceConfig10", "deviceConfig11"] };
  const price = () => { const c = Object.assign({ single: 49.96 }, window.PREP_PAY || {}); return c.single.toFixed(2).replace(".", ",") + " €"; };
  const tg = (name) => "https://t.me/prepadm?text=" + encodeURIComponent(`Bună! Am deja o parte din acest modul și vreau să obțin: ${name}.\nEmailul contului meu: ${typeof currentUserEmail === "string" ? currentUserEmail : ""}`);

  window.renderDashboard = function () {
    const r = prev.apply(this, arguments);
    try {
      const grid = document.getElementById("exam-grid");
      if (!grid || grid.querySelector(".noaccess") || !allowedExams.length) return r;
      const missing = EXAM_ORDER.filter(k => !allowedExams.includes(k) && getExam(k));
      if (!missing.length) return r;
      const head = document.createElement("h3");
      head.className = "locked-head"; head.textContent = "Disponibile pentru achiziție";
      grid.appendChild(head);
      missing.forEach(k => {
        const ex = getExam(k), mod = MOD[k];
        const partial = (GROUP[mod] || []).some(x => allowedExams.includes(x));
        const card = document.createElement("div");
        card.className = "exam-card is-locked"; card.style.setProperty("--accent", ex.accent);
        const win = /^deviceConfig(10|11)$/.exec(k);
        card.innerHTML = `
          <div class="exam-card-head"><div class="exam-card-icon${win ? " win-icon" : ""}">${EXAM_ICONS[k] || ""}${win ? `<span class="win-tag win-${win[1]}">Win ${win[1]}</span>` : ""}</div><span class="lock-ic" aria-hidden="true">${LOCK}</span></div>
          <h3>${ex.name}</h3><p>${ex.description}</p>
          <div class="exam-card-meta"><span>${ex.CHAPTERS.length} capitole</span><span>${ex.QUESTIONS.filter(q => q.type !== "lab").length} întrebări</span></div>
          <div class="exam-card-actions">${partial
            ? `<a class="exam-card-cta exam-card-cta-alt" href="${tg(ex.name)}" target="_blank" rel="noopener noreferrer">Cere accesul pe Telegram</a>`
            : `<button type="button" class="exam-card-cta" data-unlock="${mod}">Deblochează · de la ${price()}</button>`}</div>`;
        grid.appendChild(card);
      });
    } catch (e) { console.warn("locked-cards", e); }
    return r;
  };
})();
