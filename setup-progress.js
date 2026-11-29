/* =====================================================================
   SETUP TEST: progres + filtrul „din ce exersezi”
   - arata cate intrebari (si laburi) ai parcurs, pe examen si pe capitol
   - filtru: Toate / Nevazute / Gresite / Nevazute + gresite
   - nimic nu porneste de aici: testul incepe doar din „Incepe testul”,
     dupa ce alegi capitolele, numarul de intrebari (si de laburi) si modul
   - Python Next Generation foloseste acelasi setup: doua slidere (intrebari / laburi)
   Se incarca dupa progress.js. „Gresite” = raspunse gresit la ultima incercare.
   ===================================================================== */
(() => {
  "use strict";
  const MODES = {
    all:   { label: "Toate",              short: "toate" },
    new:   { label: "Nevăzute",           short: "nevăzute" },
    wrong: { label: "Greșite",            short: "greșite" },
    open:  { label: "Nevăzute + greșite", short: "nevăzute sau greșite" }
  };
  const esc = (t) => String(t ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const plural = (n, one, many) => n === 1 ? `1 ${one}` : (n === 0 || (n % 100 >= 1 && n % 100 <= 19)) ? `${n} ${many}` : `${n} de ${many}`;
  const $id = (i) => document.getElementById(i);

  const key = () => state.currentExamKey;
  const isNG = () => key() === "pythonNextGen";
  const lang = () => (window.PrepLab && window.PrepLab.lang()) || "ro";
  const answers = (k) => (window.PrepQuestions && window.PrepQuestions.map(k)) || {};
  const statusOf = (map, q) => map[q.id] === undefined ? "new" : map[q.id] === 1 ? "right" : "wrong";
  const matches = (mode, st) => mode === "all" || (mode === "new" && st === "new") || (mode === "wrong" && st === "wrong") || (mode === "open" && st !== "right");
  const inLang = (q) => !q.labSet || q.lang === lang();

  /* toate exercitiile examenului curent (la Next Generation: doar laburile din limba aleasa) */
  function basePool() {
    const exam = getExam(key());
    return exam ? exam.QUESTIONS.filter(inLang) : [];
  }
  function tally(list) {
    const map = answers(key()), t = { total: list.length, right: 0, wrong: 0, new: 0 };
    list.forEach((q) => { t[statusOf(map, q)]++; });
    t.seen = t.right + t.wrong;
    return t;
  }

  /* ---------- exercitiile din capitolele alese, dupa filtru si limba ---------- */
  const _qfc = questionsForChapters;
  questionsForChapters = function (exam, ids) {
    const base = _qfc(exam, ids).filter(inLang), mode = state.poolMode || "all";
    if (mode === "all") return base;
    const map = answers(state.currentExamKey);
    return base.filter((q) => matches(mode, statusOf(map, q)));
  };
  window.PrepPool = { status: (k, q) => statusOf(answers(k), q), tally, refresh: () => refresh() };

  /* ---------- randuri pe capitol ---------- */
  const _rcl = renderChapterList;
  renderChapterList = function () {
    _rcl();
    const exam = getExam(key());
    if (!exam) return;
    const map = answers(key()), mode = state.poolMode || "all";
    document.querySelectorAll("#chapter-list .chapter-item").forEach((row) => {
      const id = row.querySelector("input")?.dataset.chapter, ch = exam.CHAPTERS.find((c) => c.id === id);
      if (!ch) return;
      const list = exam.QUESTIONS.filter((q) => q.chapter === id && inLang(q));
      const seen = list.filter((q) => map[q.id] !== undefined).length, wrong = list.filter((q) => map[q.id] === 0).length;
      const avail = list.filter((q) => matches(mode, statusOf(map, q))).length;
      const info = row.querySelector(".chapter-info");
      const pct = list.length ? Math.round(seen / list.length * 100) : 0;
      const labs = list.filter((q) => q.type === "lab"), qs = list.filter((q) => q.type !== "lab"), sn = (a) => a.filter((q) => map[q.id] !== undefined).length;
      const txt = labs.length && qs.length ? `${sn(qs)} / ${qs.length} întrebări · ${sn(labs)} / ${labs.length} laburi` : `${seen} / ${list.length} parcurse`;
      info.innerHTML = `<strong>${esc(ch.name)}</strong><span>${txt}${wrong ? ` · ${wrong} greșite` : ""}</span><i class="sp-mini" aria-hidden="true"><b style="width:${pct}%"></b></i>`;
      row.querySelector(".chapter-count").textContent = mode === "all" ? list.length : avail;
      row.classList.toggle("disabled", avail === 0);
      const input = row.querySelector("input");
      input.disabled = avail === 0;
      if (ch.objectives) row.title = ch.objectives.join("\n");
    });
  };

  /* ---------- slidere ---------- */
  function setRange(range, n, min) {
    range.min = Math.min(min, n);
    range.max = Math.max(n, 1);
    if (Number(range.value) > n) range.value = n;
    if (Number(range.value) < Number(range.min)) range.value = range.min;
    range.disabled = n === 0;
    return Number(range.value);
  }
  function nextGenBounds() {
    const pool = questionsForChapters(getExam(key()), state.selectedChapters);
    const nq = pool.filter((q) => q.type !== "lab").length, nl = pool.length - nq;
    const mode = state.poolMode || "all", tag = mode === "all" ? "" : ` (${MODES[mode].short})`;
    const qr = $id("question-count-range"), lr = $id("ng-lab-range");
    if (!qr || !lr) return;
    const qv = setRange(qr, nq, 0), lv = setRange(lr, nl, 0);
    $id("question-count-value").textContent = qv;
    $id("ng-lab-value").textContent = lv;
    $id("count-hint").textContent = nq ? `Disponibile: ${plural(nq, "întrebare", "întrebări")}${tag}.` : `Nu sunt întrebări${tag} în capitolele selectate.`;
    const nt = pool.filter((q) => q.type === "lab").reduce((n, q) => n + ngLabTasks(q), 0);
    $id("ng-lab-hint").textContent = nl ? `Disponibile: ${plural(nl, "lab", "laburi")}${nt > nl ? " (" + nt + " sarcini)" : ""}${tag}.` : `Nu sunt laburi${tag} în capitolele selectate.`;
    const btn = $id("start-quiz-btn"), warn = $id("setup-warning");
    const none = qv + lv === 0;
    btn.disabled = none;
    btn.textContent = mode === "all" ? "Începe testul" : `Începe testul · ${MODES[mode].short}`;
    warn.hidden = !none;
    warn.textContent = nq + nl === 0 ? "Selectează cel puțin un capitol cu exerciții disponibile." : "Alege cel puțin o întrebare sau un lab.";
  }
  const _ucb = updateCountRangeBounds;
  updateCountRangeBounds = function () {
    if (isNG()) { nextGenBounds(); return; }
    _ucb();
    const range = $id("question-count-range"), avail = Number(range.max) || 0;
    const mode = state.poolMode || "all", n = questionsForChapters(getExam(key()), state.selectedChapters).length;
    range.disabled = false;
    range.min = Math.min(5, Math.max(avail, 1));
    if (n > 0 && Number(range.value) < Number(range.min)) range.value = range.min;
    $id("question-count-value").textContent = range.value;
    const hint = $id("count-hint");
    if (mode !== "all") hint.textContent = n > 0 ? `Sunt ${plural(n, "întrebare", "întrebări")} (${MODES[mode].short}) în capitolele selectate.` : `Nu ai întrebări (${MODES[mode].short}) în capitolele selectate.`;
    const btn = $id("start-quiz-btn");
    btn.textContent = mode === "all" ? "Începe testul" : `Începe testul · ${MODES[mode].short}`;
    const warn = $id("setup-warning");
    if (n === 0) warn.textContent = mode === "all" ? "Selectează cel puțin un capitol cu întrebări disponibile." : "Nicio întrebare în această selecție. Alege alt filtru sau alte capitole.";
  };
  /* chiar si cand ratam o actualizare, sliderele raman in limite */
  document.addEventListener("input", (e) => { if (e.target && e.target.id === "question-count-range" && isNG()) nextGenBounds(); });

  /* ---------- cardul de progres ---------- */
  function card() {
    let el = $id("sp-progress");
    if (!el) {
      el = document.createElement("section");
      el.id = "sp-progress"; el.className = "sp-card";
      el.addEventListener("click", (e) => {
        const seg = e.target.closest("[data-sp-mode]");
        if (seg && !seg.disabled) setMode(seg.dataset.spMode);
      });
    }
    const layout = document.querySelector("#screen-setup .setup-layout");
    if (layout && layout.firstElementChild !== el) layout.prepend(el);
    return el;
  }
  function block(title, x) {
    const w = (n) => x.total ? (n / x.total * 100).toFixed(2) : 0;
    return `<div class="sp-block"><div class="sp-line"><strong>${title}</strong><span><b>${x.seen}</b> / ${x.total}</span></div>
      <div class="sp-bar" role="img" aria-label="${x.right} corecte, ${x.wrong} greșite, ${x.new} nevăzute"><i class="ok" style="width:${w(x.right)}%"></i><i class="bad" style="width:${w(x.wrong)}%"></i></div>
      <ul class="sp-legend"><li class="ok">${x.right} corecte</li><li class="bad">${x.wrong} greșite</li><li class="new">${x.new} nevăzute</li></ul></div>`;
  }
  function refresh() {
    const scr = $id("screen-setup");
    if (!scr || !getExam(key())) return;
    const el = card(), pool = basePool(), mode = state.poolMode || "all";
    const labsList = pool.filter((q) => q.type === "lab"), qList = pool.filter((q) => q.type !== "lab");
    const all = tally(pool);
    const counts = { all: all.total, new: all.new, wrong: all.wrong, open: all.new + all.wrong };
    const seg = Object.entries(MODES).map(([m, v]) => `<button type="button" role="radio" aria-checked="${mode === m}" class="sp-seg${mode === m ? " is-on" : ""}" data-sp-mode="${m}" ${counts[m] === 0 && m !== "all" ? "disabled" : ""}>${v.label}<b>${counts[m]}</b></button>`).join("");
    const blocks = labsList.length && qList.length ? block("Întrebări", tally(qList)) + block("Laburi", tally(labsList)) : block(labsList.length ? "Laburi" : "Întrebări", all);
    el.innerHTML = `<h2 class="sp-title">Progresul tău</h2><div class="sp-blocks">${blocks}</div>
      <div class="sp-pool"><span id="sp-pool-label">Exersezi din</span><div role="radiogroup" aria-labelledby="sp-pool-label" class="sp-segs">${seg}</div></div>`;
  }

  function setMode(m) {
    state.poolMode = m;
    renderChapterList(); updateCountRangeBounds(); refresh();
  }

  /* ---------- la deschiderea ecranului de setup ---------- */
  const _open = openSetup;
  openSetup = function (examKey) {
    const exam = getExam(examKey);
    if (exam) {
      const map = answers(examKey), lg = lang();
      const list = exam.QUESTIONS.filter((q) => !q.labSet || q.lang === lg);
      const seen = list.filter((q) => map[q.id] !== undefined).length, unseen = list.length - seen;
      state.poolMode = seen > 0 && unseen > 0 ? "new" : "all";
    }
    _open(examKey);
    if (!getExam(examKey) || !allowedExams.includes(examKey)) return;
    renderChapterList(); updateCountRangeBounds();
    refresh();
  };
  window.addEventListener("prep-progress", () => { if ($id("screen-setup")?.classList.contains("active")) { renderChapterList(); updateCountRangeBounds(); refresh(); } });
})();
