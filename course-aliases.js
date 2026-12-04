/* Device Configuration: Windows 10 și Windows 11 folosesc ACELAȘI curs video (cel vechi "deviceConfig").
   Se încarcă după data/courses.js. */
(() => {
  const c = window.COURSE_DATA;
  if (!c) return;
  if (c.deviceConfig) {
    if (!c.deviceConfig10) c.deviceConfig10 = c.deviceConfig;
    if (!c.deviceConfig11) c.deviceConfig11 = c.deviceConfig;
  }
})();
