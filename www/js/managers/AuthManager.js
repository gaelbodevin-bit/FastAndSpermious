/* ===========================================================
   AUTH MANAGER — Connexion Google obligatoire + statut Premium
   -----------------------------------------------------------
   - Web (navigateur)  : signInWithPopup(GoogleAuthProvider)
   - Cordova (Android) : plugin maison fasGoogleSignIn (Credential Manager) → credential
   - Le jeu reste bloqué (overlay) tant que non connecté.
   - Premium stocké dans Firebase : /users/{uid}/premium
   =========================================================== */

(function () {
  const log = (...a) => (typeof dbg === "function" ? dbg(...a) : console.log(...a));

  // ID client Web OAuth (Firebase → Auth → Google → ID client Web)
  const WEB_CLIENT_ID =
    "791766983410-auisv28tqpmqk0qfrl6rftth5pdlou2t.apps.googleusercontent.com";

  window.authUser  = null;   // user Firebase connecté
  window.isPremium = false;  // flag premium

  /* -------------------------------------------------------
     CONNEXION GOOGLE
  ------------------------------------------------------- */
  async function signInWithGoogle() {
    if (typeof firebase === "undefined" || !firebase.auth) {
      return { ok: false, err: "Firebase indisponible" };
    }
    const auth = firebase.auth();

    try {
      let result;

      if (window.cordova && window.fasGoogleSignIn) {
        // --- Android natif ---
        // Musique continue pendant la fenêtre de choix du compte Google
        if (window.keepMusicForOverlay) window.keepMusicForOverlay();
        const gp = await window.fasGoogleSignIn.signIn({ webClientId: WEB_CLIENT_ID });
        const credential = firebase.auth.GoogleAuthProvider.credential(gp.idToken);
        result = await auth.signInWithCredential(credential);
      } else {
        // --- Navigateur (dev) ---
        const provider = new firebase.auth.GoogleAuthProvider();
        result = await auth.signInWithPopup(provider);
      }

      window.authUser = result.user;
      log("✓ Connecté Google :", result.user.displayName);

      try { localStorage.setItem("googleLinked", "1"); } catch (e) {}

      ensureDefaultPseudo(result.user);

      updateAuthUI();        // connecté tout de suite
      refreshPurchases();    // Premium + skins achetés en arrière-plan (ne bloque pas)
      if (typeof window.onPlayerSignedIn === "function") window.onPlayerSignedIn();   // fusion de la progression jouée en invité

      return { ok: true, user: result.user };
    } catch (e) {
      const code = (e && e.code) || "";
      const canceled = code === "CANCELED" || code === "auth/popup-closed-by-user" || code === "auth/cancelled-popup-request";
      log("❌ Sign-in Google :", code, (e && e.message) || e);
      return { ok: false, canceled, err: (e && e.message) || String(e) };
    }
  }

  async function signOutGoogle() {
    try { localStorage.removeItem("googleLinked"); } catch (e) {}
    try {
      if (window.cordova && window.fasGoogleSignIn) {
        await window.fasGoogleSignIn.signOut().catch(() => {});
      }
      await firebase.auth().signOut();
    } catch (e) {
      log("⚠️ signOut :", e.message);
    }
    window.authUser  = null;
    window.isPremium = false;
    window._syncedUid = null;
    updateAuthUI();
  }

  // Pseudo du classement : "Prénom N." par défaut (jamais le nom complet),
  // conservé si le joueur en a déjà choisi un.
  function ensureDefaultPseudo(user) {
    try {
      const cur = (typeof sanitizePlayerName === "function") ? sanitizePlayerName(localStorage.getItem("playerName") || "") : "";
      // Ancien comportement : le nom Google complet était enregistré tel quel → on le raccourcit
      const full = user && user.displayName ? user.displayName.trim() : "";
      if (!cur || (full && cur === full && full.indexOf(" ") > 0)) {
        const p = (typeof defaultPseudoFrom === "function") ? defaultPseudoFrom(full) : "";
        if (p) localStorage.setItem("playerName", p);
      }
    } catch (e) {}
  }

  /* -------------------------------------------------------
     PREMIUM
  ------------------------------------------------------- */
  // Restaure Premium + skins achetés sans bloquer l'interface
  function refreshPurchases() {
    const p = (typeof restorePremium === "function")
      ? restorePremium()
      : checkPremium().then((v) => { window.isPremium = v; updateAuthUI(); return v; });
    return Promise.resolve(p).catch(() => false);
  }

  async function checkPremium() {
    try {
      const uid = window.authUser?.uid;
      if (!uid || !window.firebaseDB) return false;
      const snap = await window.firebaseDB.ref(`users/${uid}/premium`).once("value");
      return snap.val() === true;
    } catch (e) {
      log("⚠️ checkPremium :", e.message);
      return false;
    }
  }

  // NB : le premium n'est plus écrit côté client (non sécurisé).
  //      C'est la Cloud Function verifyPurchase qui l'active après
  //      vérification du reçu Play. setPremium ne sert qu'au mode dev.
  async function setPremiumDev() {
    const uid = window.authUser?.uid;
    if (!uid || !window.firebaseDB) return false;
    await window.firebaseDB.ref(`users/${uid}/premium`).set(true);
    window.isPremium = true;
    updateAuthUI();
    return true;
  }

  /* -------------------------------------------------------
     ACHAT PREMIUM — via Cloud Function (vérif serveur)
  ------------------------------------------------------- */
  async function buyPremium() {
    if (!window.authUser) {
      await signInWithGoogle();
      if (!window.authUser) return;
    }

    // Google Play Billing (Android)
    if (window.cordova && window.CdvPurchase) {
      try {
        await purchasePremiumViaPlay();   // défini dans PurchaseManager.js
      } catch (e) {
        log("❌ Achat annulé :", e);
      }
      return;
    }

    // Fallback dev (navigateur) — pas de Play Billing hors app
    if (confirm("Activer Premium (mode dev) ?")) {
      await setPremiumDev();
      log("✓ Premium activé (dev)");
    }
  }

  /* -------------------------------------------------------
     UI (bouton premium + label utilisateur dans le menu)
  ------------------------------------------------------- */
  function updateAuthUI() {
    const premiumBtn = document.getElementById("btnPremium");
    if (premiumBtn) {
      // Une fois Premium, le bouton disparaît (le statut est visible dans le profil)
      premiumBtn.style.display = (window.authUser && !window.isPremium) ? "block" : "none";
      premiumBtn.innerText = window.isPremium ? t("premiumActive") : t("premiumBtn");
      premiumBtn.disabled  = window.isPremium;
    }
    const userLabel = document.getElementById("userLabel");
    if (userLabel) {
      if (window.authUser) {
        const name = (typeof getPlayerPseudo === "function") ? getPlayerPseudo() : (window.authUser.displayName || "");
        userLabel.innerHTML =
          `<span class="user-name">${escapeHtml(name)}</span>` +
          `<button class="profile-btn" onclick="openProfile()" aria-label="Profil">👤</button>`;
      } else {
        // Invité : connexion facultative + accès au profil (fond, infos légales, choix pub)
        userLabel.innerHTML =
          `<button class="login-btn-menu" onclick="handleLoginGoogle()">${t("loginGoogle")}</button>` +
          `<button class="profile-btn" onclick="openProfile()" aria-label="Profil">👤</button>`;
      }
    }
  }

  /* -------------------------------------------------------
     INIT — appelé par game.js après init Firebase
  ------------------------------------------------------- */
  async function initAuth() {
    if (typeof firebase === "undefined" || !firebase.auth) {
      log("❌ initAuth : Firebase auth indisponible");
      return;
    }
    const auth = firebase.auth();

    // Session restaurée : Firebase relit la session sauvegardée de façon
    // ASYNCHRONE au lancement (auth.currentUser est encore vide ici).
    // On écoute donc l'état d'authentification pour reconnecter le joueur
    // dès que la session est relue, sans bloquer l'arrivée au menu.
    const applyUser = (u, how) => {
      if (!u || u.isAnonymous) return;
      if (window.authUser && window.authUser.uid === u.uid) return;
      window.authUser = u;
      try { localStorage.setItem("googleLinked", "1"); } catch (e) {}
      ensureDefaultPseudo(u);
      updateAuthUI();
      refreshPurchases();    // en arrière-plan
      if (typeof window.onPlayerSignedIn === "function") window.onPlayerSignedIn();
      log("✓ Session Google restaurée (" + how + ") :", u.displayName);
    };

    applyUser(auth.currentUser, "immédiate");

    let firstState = true;
    auth.onAuthStateChanged((u) => {
      const wasFirst = firstState;
      firstState = false;
      if (u) { applyUser(u, "Firebase"); return; }
      // Aucune session Firebase relue alors que le joueur s'était connecté :
      // reconnexion Google silencieuse (sans fenêtre de choix de compte).
      if (wasFirst && localStorage.getItem("googleLinked") === "1") silentLogin(auth);
    });

    // Pas de blocage : le jeu est jouable en invité ; la connexion est proposée
    // pour le classement, les achats et la sauvegarde en ligne.
    updateAuthUI();
  }

  // Reconnexion silencieuse via le compte Google déjà autorisé sur l'appareil
  async function silentLogin(auth) {
    const gp = window.cordova && window.fasGoogleSignIn;
    if (!gp || window.authUser) return;
    try {
      const res = await gp.silentSignIn({ webClientId: WEB_CLIENT_ID });
      if (!res || !res.idToken || window.authUser) return;
      const cred = firebase.auth.GoogleAuthProvider.credential(res.idToken);
      const r = await auth.signInWithCredential(cred);
      if (r && r.user && !window.authUser) {
        window.authUser = r.user;
        ensureDefaultPseudo(r.user);
        updateAuthUI();
        refreshPurchases();
        if (typeof window.onPlayerSignedIn === "function") window.onPlayerSignedIn();
      }
      log("✓ Reconnexion Google silencieuse");
    } catch (e) {
      // Le joueur a refusé la reconnexion : on ne la repropose pas à chaque lancement
      if (e && e.code === "CANCELED") { try { localStorage.removeItem("googleLinked"); } catch (_) {} }
      log("ℹ️ Reconnexion silencieuse impossible :", (e && e.message) || e);
    }
  }

  /* -------------------------------------------------------
     POPUP "Connexion requise pour jouer"
  ------------------------------------------------------- */
  function showLoginRequired(afterLogin) {
    window._pendingAfterLogin = (typeof afterLogin === "function") ? afterLogin : null;

    let modal = document.getElementById("loginRequiredModal");
    if (!modal) {
      modal = document.createElement("div");
      modal.id = "loginRequiredModal";
      modal.className = "modal";
      document.body.appendChild(modal);
    }
    modal.innerHTML = `
      <div class="modal-content login-required">
        <h2>${t("loginRequiredTitle")}</h2>
        <p>${t("loginRequiredText")}</p>
        <button class="google-btn" onclick="handleLoginGoogle()">
          <span>${t("loginGoogle")}</span>
        </button>
        <button class="menu-btn ghost" onclick="closeLoginRequired()">${t("close") || "Fermer"}</button>
      </div>`;
    modal.style.display = "flex";
  }

  function closeLoginRequired() {
    const m = document.getElementById("loginRequiredModal");
    if (m) m.style.display = "none";
    window._pendingAfterLogin = null;
  }

  /* -------------------------------------------------------
     Handler bouton "Se connecter" (menu)
  ------------------------------------------------------- */
  // Toast visible (diagnostic + UX connexion)
  function showAuthToast(msg, isError) {
    // Pas de bulle de confirmation (verte) : l'écran montre déjà le résultat.
    // Seuls les messages d'erreur sont affichés.
    if (!isError) return;
    let el = document.getElementById("authToast");
    if (!el) {
      el = document.createElement("div");
      el.id = "authToast";
      el.style.cssText = "position:fixed;left:50%;bottom:24px;transform:translateX(-50%);"
        + "max-width:90%;padding:12px 18px;border-radius:12px;z-index:99999;"
        + "font-family:sans-serif;font-size:14px;font-weight:600;color:#fff;"
        + "box-shadow:0 8px 24px rgba(0,0,0,.5);text-align:center;word-break:break-word;";
      document.body.appendChild(el);
    }
    el.style.background = isError ? "#B3123A" : "#0E7C5A";
    el.textContent = msg;
    el.style.display = "block";
    clearTimeout(window._authToastT);
    window._authToastT = setTimeout(() => { el.style.display = "none"; }, isError ? 9000 : 3500);
  }
  window.showAuthToast = showAuthToast;

  async function handleLoginGoogle() {
    showAuthToast("Connexion en cours\u2026");
    const hasPlugin = !window.cordova || !!window.fasGoogleSignIn;
    const r = await signInWithGoogle();
    // Le sélecteur de compte Google met l'app en pause → on relance la musique au retour
    if (window.game && typeof window.game.resumeMusic === "function") window.game.resumeMusic();
    // Fin de la fenêtre Google : on revient au comportement normal (pause si l'app passe en fond)
    setTimeout(() => { window._keepMusicOverlay = false; }, 1500);
    if (r && r.ok) {
      showAuthToast("Connect\u00e9 : " + (r.user.displayName || r.user.email || ""));
      closeLoginRequired();
      updateAuthUI();
      // Reprendre l'action qui attendait la connexion (ex: lancer un niveau)
      if (typeof window._pendingAfterLogin === "function") {
        const cb = window._pendingAfterLogin;
        window._pendingAfterLogin = null;
        cb();
      }
    } else if (r && r.canceled) {
      // Fenêtre fermée par le joueur : pas de message d'erreur
      log("ℹ️ Connexion annulée par le joueur");
    } else {
      const code = (r && r.err) ? r.err : "inconnu";
      showAuthToast("\u00c9chec connexion" + (hasPlugin ? "" : " [module de connexion absent]") + " : " + code, true);
    }
    return r;
  }

  /* -------------------------------------------------------
     EXPORT GLOBAL
  ------------------------------------------------------- */
  window.signInWithGoogle = signInWithGoogle;
  window.handleLoginGoogle = handleLoginGoogle;
  window.showLoginRequired = showLoginRequired;
  window.closeLoginRequired = closeLoginRequired;
  window.signOutGoogle    = signOutGoogle;
  window.checkPremium     = checkPremium;
  window.setPremiumDev    = setPremiumDev;
  window.buyPremium       = buyPremium;
  window.initAuth         = initAuth;
  window.updateAuthUI     = updateAuthUI;

  log("✓ AuthManager.js chargé");
})();
