/* Device Configuration: Windows 10 si Windows 11 sunt doua examene separate.
   - iconite proprii (logo Windows desenat in stilul celorlalte iconite) in dashboard si in panoul de admin
   - insigna mica "Win 10" / "Win 11" pe coltul iconitei, dupa modelul insignei Next Generation. */
(() => {
  const open = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">';
  const ICONS = {
    deviceConfig10: open + '<path d="M3 5.6 10.5 4.5V11H3Z"/><path d="M12 4.3 21 3v8h-9Z"/><path d="M3 13h7.5v6.5L3 18.4Z"/><path d="M12 13h9v8l-9-1.3Z"/></svg>',
    deviceConfig11: open + '<rect x="3.5" y="3.5" width="7.6" height="7.6" rx="1"/><rect x="12.9" y="3.5" width="7.6" height="7.6" rx="1"/><rect x="3.5" y="12.9" width="7.6" height="7.6" rx="1"/><rect x="12.9" y="12.9" width="7.6" height="7.6" rx="1"/></svg>'
  };
  try { if (typeof EXAM_ICONS === 'object') Object.assign(EXAM_ICONS, ICONS); } catch (e) {}
  window.PREP_WIN_ICONS = ICONS;

  const tag = () => document.querySelectorAll('#exam-grid .exam-card [data-exam]').forEach((b) => {
    const m = /^deviceConfig(10|11)$/.exec(b.dataset.exam || ''); if (!m) return;
    const icon = b.closest('.exam-card').querySelector('.exam-card-icon');
    if (!icon || icon.querySelector('.win-tag')) return;
    icon.classList.add('win-icon');
    icon.insertAdjacentHTML('beforeend', `<span class="win-tag win-${m[1]}" aria-label="Windows ${m[1]}">Win ${m[1]}</span>`);
  });
  const prev = window.renderDashboard;
  if (typeof prev === 'function') window.renderDashboard = function () { const r = prev.apply(this, arguments); tag(); return r; };
  tag();
})();
