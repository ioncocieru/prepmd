/* Plata cu cardul prin Creem. `enabled: false` = site-ul funcționează ca înainte (plată prin Telegram).
   Pune `enabled: true` abia după ce ai urmat ghidul Creem și funcțiile din Supabase sunt publicate. */
window.PREP_PAY = {
  enabled: false,      // true = plata cu cardul pornită pentru toți vizitatorii
  single: 49.96,      // EUR, un examen
  bundle: 124.92,     // EUR, pachetul complet (toate cele 7 examene)
  singleLei: 999,
  bundleLei: 2500,
  oldSingle: 100,     // prețuri tăiate afișate pe site
  oldBundle: 300
};

/* Mod de test: doar în browserul tău, fără să afecteze vizitatorii. În consolă (F12): localStorage.setItem("prep-pay-test","1") și reîncarcă; oprești cu localStorage.removeItem("prep-pay-test"). */
try{if(localStorage.getItem("prep-pay-test")==="1")window.PREP_PAY.enabled=true}catch(e){}
try{document.documentElement.classList.toggle("pay-on",!!window.PREP_PAY.enabled)}catch(e){}
