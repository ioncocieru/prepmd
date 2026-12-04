/* Pornește plata: funcția Supabase `creem-checkout` calculează totalul pe server
   și întoarce linkul de plată Creem. Nu există chei secrete în acest fișier. */
(() => {
  window.prepPayEnabled = () => !!(window.PREP_PAY && window.PREP_PAY.enabled);
  window.prepPayStart = async function (modules) {
    const sess = (await sb.auth.getSession()).data?.session;
    if (!sess) throw new Error("Sesiunea a expirat. Intră din nou în cont.");
    const res = await fetch(SUPABASE_URL + "/functions/v1/creem-checkout", {
      method: "POST",
      headers: { "Content-Type": "application/json", apikey: SUPABASE_ANON_KEY, Authorization: "Bearer " + sess.access_token },
      body: JSON.stringify({ modules })
    });
    let j = {}; try { j = await res.json(); } catch (_) {}
    if (!res.ok || !j.url) {
      const msg = { already_owned: "Ai deja accesul la modulele alese.", bad_request: "Selecția nu este validă." }[j.error];
      throw new Error(msg || "Nu am putut porni plata. Încearcă din nou sau scrie-ne pe Telegram.");
    }
    window.location.href = j.url;
  };
})();
