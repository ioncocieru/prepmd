/* Limită de dispozitive per cont: maxim 2. Al 3-lea dispozitiv care se autentifică îl deconectează pe cel mai vechi.
   Administratorii sunt exceptați. Dacă funcția SQL nu e instalată, aplicația funcționează normal (fără limită). */
(function () {
  "use strict";
  const KEY = "prep-device-id";
  function deviceId() {
    try {
      let v = localStorage.getItem(KEY);
      if (!v || v.length < 8) {
        v = (window.crypto && crypto.randomUUID) ? crypto.randomUUID() : (Date.now().toString(36) + Math.random().toString(36).slice(2, 12));
        localStorage.setItem(KEY, v);
      }
      return v;
    } catch (e) { return window.__prepDev || (window.__prepDev = "mem-" + Date.now().toString(36) + Math.random().toString(36).slice(2, 10)); }
  }
  function label() {
    const ua = navigator.userAgent || "";
    const os = /Windows/i.test(ua) ? "Windows" : /Android/i.test(ua) ? "Android" : /iPhone|iPad|iPod/i.test(ua) ? "iOS" : /Mac OS X|Macintosh/i.test(ua) ? "macOS" : /Linux/i.test(ua) ? "Linux" : "Necunoscut";
    const br = /Edg\//.test(ua) ? "Edge" : /OPR\//.test(ua) ? "Opera" : /Firefox\//.test(ua) ? "Firefox" : /Chrome\//.test(ua) ? "Chrome" : /Safari\//.test(ua) ? "Safari" : "Browser";
    return os + " · " + br;
  }
  let timer = null;
  function stop() { if (timer) { clearInterval(timer); timer = null; } }
  function toast(msg) {
    const d = document.createElement("div");
    d.setAttribute("role", "alert");
    d.style.cssText = "position:fixed;left:50%;top:18px;transform:translateX(-50%);z-index:99999;max-width:min(92vw,520px);padding:14px 18px;border-radius:12px;background:#10213f;color:#fff;font:600 14px/1.5 system-ui,sans-serif;box-shadow:0 12px 40px rgba(0,0,0,.35);border:1px solid rgba(255,255,255,.18)";
    d.textContent = msg;
    document.body.appendChild(d);
    setTimeout(() => d.remove(), 12000);
  }
  function kicked() {
    stop();
    try { allowedExams = []; } catch (e) {}
    try { showScreen("screen-login"); } catch (e) {}
    sb.auth.signOut({ scope: "local" }).catch(() => {});
    toast("Ai fost deconectat: contul a fost deschis pe alt dispozitiv. Un cont poate fi folosit pe cel mult 2 dispozitive.");
  }
  async function ping() {
    if (document.hidden) return;
    try {
      const { data, error } = await sb.rpc("prep_device_ping", { p_device: deviceId() });
      if (error || !data) return;
      if (data.ok === false && data.reason === "evicted") kicked();
      else if (data.ok === false && data.reason === "auth") stop();
    } catch (e) { /* offline: reîncercăm la următorul ciclu */ }
  }
  async function register() {
    try {
      const { data, error } = await sb.rpc("prep_device_register", { p_device: deviceId(), p_label: label() });
      if (error || !data || data.ok !== true) return;
      if (data.admin) return;
      stop();
      timer = setInterval(ping, 60000);
      document.addEventListener("visibilitychange", () => { if (!document.hidden) ping(); });
    } catch (e) {}
  }
  if (typeof enterApp === "function") {
    const original = enterApp;
    enterApp = async function () {
      const r = await original.apply(this, arguments);
      register();
      return r;
    };
  }
})();
