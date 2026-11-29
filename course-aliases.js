/* Windows 10 = curs video (acelasi continut ca vechiul "deviceConfig").
   Windows 11 = teorie scrisa (lectiile din device-lessons.js), fara videoclipuri.
   Se incarca dupa data/courses.js. */
(() => {
  const c = window.COURSE_DATA;
  if (!c) return;
  if (c.deviceConfig && !c.deviceConfig10) c.deviceConfig10 = c.deviceConfig;
})();
