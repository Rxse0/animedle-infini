(() => {
  "use strict";
  const preferenceKey = "animedle-audience-v1";
  const analyticsEnabled = !!document.querySelector('meta[name="animedle-analytics"][content="enabled"]');
  const lifetime = 180 * 24 * 60 * 60 * 1000;
  const siteRoot = new URL(".", document.currentScript.src);
  const pages = new Set(["index", "personnages", "wordle", "anime-mystery", "face-reveal",
    "quiz-battle", "imposteur-anime", "anime-petit-bac", "classement", "cgu", "confidentialite"]);
  let panel, opener;
  let counted = false;

  function readChoice() {
    try {
      const choice = JSON.parse(localStorage.getItem(preferenceKey));
      if (typeof choice?.allowed === "boolean" && choice.expires > Date.now()) return choice.allowed;
    } catch { /* Navigation privée ou préférence illisible. */ }
    return null;
  }

  function recordView() {
    const name = location.pathname.split("/").pop() || "index.html";
    const page = name.replace(/\.html$/, "");
    if (!analyticsEnabled || counted || !pages.has(page) || !/^https?:$/.test(location.protocol)) return;
    counted = true;
    fetch(new URL("api/pageview", siteRoot), {
      method: "POST",
      credentials: "omit",
      referrerPolicy: "no-referrer",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ page }),
      keepalive: true
    }).catch(() => { /* Un échec du compteur ne doit pas interrompre le jeu. */ });
  }

  function choose(allowed) {
    try {
      localStorage.setItem(preferenceKey, JSON.stringify({ allowed, expires: Date.now() + lifetime }));
    } catch { /* Le choix reste valable pour cette page. */ }
    if (allowed) recordView();
    closePanel();
  }

  function closePanel() {
    if (!panel) return;
    panel.remove();
    panel = null;
    if (opener) opener.focus({ preventScroll: true });
    opener = null;
  }

  function showPanel(trigger) {
    closePanel();
    opener = trigger;
    panel = document.createElement("section");
    panel.className = "privacy-panel";
    panel.setAttribute("aria-labelledby", "privacy-panel-title");
    panel.innerHTML = '<div><h2 id="privacy-panel-title">Mesure d’audience</h2><p>Autorises-tu AnimeDle à compter les pages que tu consultes ? Le compteur additionne les vues de chaque page, sans identifiant. Tu peux jouer dans les deux cas.</p><a class="privacy-more">Lire la politique de confidentialité</a></div><div class="privacy-actions"><button type="button" class="privacy-button" data-allow="no">Refuser</button><button type="button" class="privacy-button" data-allow="yes">Accepter</button></div>';
    if (!analyticsEnabled) {
      panel.querySelector("h2").textContent = "Confidentialité";
      panel.querySelector("p").textContent = "La mesure d’audience est désactivée sur cette version du site. Dans Vidéo mystère, tu choisis pour chaque bande-annonce de charger le lecteur YouTube.";
      const done = document.createElement("button");
      done.type = "button";
      done.className = "privacy-button";
      done.textContent = "Fermer";
      done.addEventListener("click", closePanel);
      panel.querySelector(".privacy-actions").replaceChildren(done);
    }
    panel.querySelector(".privacy-more").href = new URL("confidentialite.html", siteRoot);
    const choice = readChoice();
    for (const button of panel.querySelectorAll("[data-allow]")) {
      const allowed = button.dataset.allow === "yes";
      if (choice !== null) button.setAttribute("aria-pressed", String(allowed === choice));
      button.addEventListener("click", () => choose(allowed));
    }
    if (trigger) {
      trigger.closest("nav, footer, section")?.after(panel);
      if (!panel.isConnected) trigger.after(panel);
      panel.querySelector("button").focus();
    } else {
      document.body.prepend(panel);
    }
  }

  document.querySelectorAll("[data-privacy-settings]").forEach(button => {
    button.addEventListener("click", () => showPanel(button));
  });
  const choice = readChoice();
  if (choice === null && analyticsEnabled) showPanel(null);
  else if (choice) recordView();

  window.addEventListener("storage", event => {
    if (!analyticsEnabled) return;
    if (event.key !== preferenceKey && event.key !== null) return;
    const updated = readChoice();
    if (updated === null) showPanel(null);
    else {
      closePanel();
      if (updated) recordView();
    }
  });

  // Effacer uniquement les sauvegardes de jeu, en conservant le choix de confidentialité.
  const erase = document.getElementById("privacy-erase");
  if (erase) {
    erase.addEventListener("click", () => {
      const result = document.getElementById("privacy-erase-result");
      try {
        const keys = Object.keys(localStorage).filter(key => key.startsWith("animedle-") && key !== preferenceKey);
        for (const key of keys) localStorage.removeItem(key);
        result.textContent = "Les sauvegardes AnimeDle de ce navigateur ont été effacées.";
      } catch {
        result.textContent = "Le navigateur bloque l’accès au stockage. Tu peux effacer les données du site dans ses paramètres.";
      }
      result.focus();
      erase.closest("details").open = false;
    });
  }
})();
