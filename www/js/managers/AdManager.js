/* ===========================================================
   AD MANAGER — Pub entre deux manches + pub avec récompense
   -----------------------------------------------------------
   v1.1.7 :
     - Consentement RGPD (formulaire Google UMP, plugin
       cordova-plugin-consent) AVANT tout chargement de pub ;
       "Mes choix publicitaires" dans le profil pour changer d'avis.
     - Fréquence limitée : au plus une pub toutes les
       GAME_CONFIG.AD_EVERY_ROUNDS manches ET AD_MIN_GAP_MS.
   -----------------------------------------------------------
   Plugin : admob-plus-cordova 2.x
     - événements PAR ANNONCE : ad.on("dismiss"), ad.on("showfail")
       (→ document "admob.ad.dismiss" / "admob.ad.showfail")
   Principes :
     - onDone() est TOUJOURS appelé, exactement une fois → le jeu
       n'est JAMAIS bloqué.
     - L'annonce est préchargée. Fin de manche :
         • annonce prête  → affichage, reprise à sa fermeture ;
         • pas prête      → on enchaîne IMMÉDIATEMENT.
     - Filets de sécurité si la fermeture n'est pas captée :
         • événement Android "resume" (la pub est une activité
           séparée : l'app revient au premier plan à sa fermeture) ;
         • délai maximum armé AVANT l'affichage.
   =========================================================== */

(function () {
  const log = (...a) => (typeof dbg === "function" ? dbg(...a) : console.log(...a));

  // Bloc d'annonces interstitiel (AdMob)
  const INTERSTITIAL_ID = "ca-app-pub-1631547194835241/8222945184";
  // Bloc "avec récompense" (choisi par le joueur : points bonus)
  const REWARDED_ID = "ca-app-pub-1631547194835241/9962373935";
  const SAFETY_MS = 45000;   // délai maximum d'une pub affichée

  let _ad            = null;  // InterstitialAd réutilisée
  let _started       = false; // admob.start() appelé
  let _loaded        = false; // une annonce est prête
  let _loading       = false; // chargement en cours
  let _currentDone   = null;  // reprise de la manche en cours
  let _safetyTimer   = null;
  let _resumeHandler = null;

  // Fréquence : pas de pub avant 3 manches / 90 s après le lancement
  let _roundsSinceAd = 0;
  let _lastAdTs      = Date.now();

  // Consentement (UMP)
  let _consentPromise = null;
  let _canRequestAds  = true;
  window.adPrivacyOptionsRequired = false;

  function cfg(key, def) {
    return (typeof GAME_CONFIG !== "undefined" && GAME_CONFIG[key] != null) ? GAME_CONFIG[key] : def;
  }

  // Attend la fin de l'intro du studio (le formulaire ne doit pas la couvrir), 15 s max
  function afterIntro() {
    return new Promise((resolve) => {
      const t0 = Date.now();
      const check = () => {
        if (!document.getElementById("studio-intro") || Date.now() - t0 > 15000) resolve();
        else setTimeout(check, 400);
      };
      check();
    });
  }

  async function refreshPrivacyStatus(c) {
    try { _canRequestAds = await c.canRequestAds(); } catch (e) { _canRequestAds = true; }
    try {
      const st = await c.privacyOptionsRequirementStatus();
      const REQUIRED = (c.PrivacyOptionsRequirementStatus && c.PrivacyOptionsRequirementStatus.Required) || 1;
      window.adPrivacyOptionsRequired = (st === REQUIRED);
    } catch (e) {}
  }

  // Recueille le consentement une seule fois par lancement (formulaire affiché
  // seulement si Google l'exige : Europe, Royaume-Uni, Suisse…)
  function gatherConsent() {
    if (_consentPromise) return _consentPromise;
    _consentPromise = (async () => {
      const c = window.consent;
      if (!c || typeof c.requestInfoUpdate !== "function") return true;   // plugin absent (navigateur)
      await afterIntro();
      try {
        await c.requestInfoUpdate();
        await c.loadAndShowIfRequired();
      } catch (e) {
        log("⚠️ Consentement pub :", e && (e.message || e));
      }
      await refreshPrivacyStatus(c);
      log("🛡️ Consentement pub — pubs autorisées :", _canRequestAds);
      return _canRequestAds;
    })();
    return _consentPromise;
  }

  // Profil → "Mes choix publicitaires"
  async function showAdPrivacyOptions() {
    const c = window.consent;
    if (!c || typeof c.showPrivacyOptionsForm !== "function") return;
    try { await c.showPrivacyOptionsForm(); } catch (e) { log("⚠️ Choix pub :", e && (e.message || e)); }
    await refreshPrivacyStatus(c);
    if (_canRequestAds) { preload(); preloadRewarded(); }
  }
  window.showAdPrivacyOptions = showAdPrivacyOptions;

  async function startAdmob(admob) {
    if (_started) return;
    if (typeof admob.start === "function") await admob.start();
    _started = true;
  }

  // Crée l'annonce une seule fois et branche SES événements (API du plugin)
  function getAd(admob) {
    if (_ad) return _ad;
    _ad = new admob.InterstitialAd({ adUnitId: INTERSTITIAL_ID });
    if (typeof _ad.on === "function") {
      _ad.on("dismiss",  () => finishAd("dismiss"));
      _ad.on("showfail", () => finishAd("showfail"));
    }
    return _ad;
  }

  // Termine l'affichage d'une pub (une seule fois) puis prépare la suivante
  function finishAd(reason) {
    if (_safetyTimer)   { clearTimeout(_safetyTimer); _safetyTimer = null; }
    if (_resumeHandler) { document.removeEventListener("resume", _resumeHandler, false); _resumeHandler = null; }
    _loaded = false;
    const d = _currentDone;
    _currentDone = null;
    if (typeof d === "function") {
      log("📺 Pub terminée :", reason);
      d();
    }
    setTimeout(preload, 1000);
  }

  // Précharge une annonce en arrière-plan (non bloquant)
  async function preload() {
    const admob = window.admob;
    if (!admob || !admob.InterstitialAd) return;
    if (_loaded || _loading || _currentDone) return;
    _loading = true;
    try {
      // Pas de pub sans consentement valable (RGPD)
      if (!(await gatherConsent())) { _loading = false; return; }
      await startAdmob(admob);
      await getAd(admob).load();
      _loaded = true;
      log("📺 Pub préchargée");
    } catch (e) {
      _loaded = false;
      log("⚠️ Préchargement pub indisponible :", e && (e.message || e));
    } finally {
      _loading = false;
    }
  }

  /* -------------------------------------------------------
     API PUBLIQUE : showInterstitial(onDone)
     onDone() est TOUJOURS appelé, exactement une fois.
  ------------------------------------------------------- */
  async function showInterstitial(onDone) {
    const base = typeof onDone === "function" ? onDone : () => {};
    let called = false;
    const done = () => { if (called) return; called = true; base(); };

    // Premium → pas de pub
    if (window.isPremium) { done(); return; }

    // Fréquence limitée : au plus 1 pub toutes les N manches ET X secondes
    _roundsSinceAd++;
    if (_roundsSinceAd < cfg("AD_EVERY_ROUNDS", 3) || Date.now() - _lastAdTs < cfg("AD_MIN_GAP_MS", 90000)) {
      done();
      return;
    }

    const admob = window.admob;

    // Navigateur (dev) — overlay "fausse pub" 5 s
    if (!admob || !admob.InterstitialAd) {
      _roundsSinceAd = 0;
      _lastAdTs = Date.now();
      showWebAd(done);
      return;
    }

    // Aucune annonce prête → on n'attend PAS
    if (!_loaded) { done(); preload(); return; }

    // Annonce prête → affichage
    _roundsSinceAd = 0;
    _lastAdTs = Date.now();
    _currentDone = done;
    _safetyTimer = setTimeout(() => finishAd("délai max"), SAFETY_MS);
    try {
      await getAd(admob).show();
      // Filet : à la fermeture de la pub, Android ramène l'app au premier plan
      if (_currentDone === done) {
        _resumeHandler = () => setTimeout(() => finishAd("resume"), 400);
        document.addEventListener("resume", _resumeHandler, false);
      }
    } catch (e) {
      log("⚠️ Affichage pub :", e && (e.message || e));
      finishAd("erreur affichage");
    }
  }

  /* -------------------------------------------------------
     PUB AVEC RÉCOMPENSE (toujours choisie par le joueur)
     - isRewardedReady()      : une pub est prête (ou navigateur de dev)
     - showRewarded(callback) : callback(true) si la pub a été vue
       jusqu'à la récompense, sinon callback(false). Toujours appelé,
       exactement une fois.
     - événement document "rewardedready" quand une pub devient prête
  ------------------------------------------------------- */
  const REWARDED_SAFETY_MS = 120000;
  let _rw = null, _rwLoaded = false, _rwLoading = false;
  let _rwDone = null, _rwEarned = false, _rwTimer = null;

  function hasRewarded() { return !!(window.admob && window.admob.RewardedAd); }

  function finishRewarded(reason) {
    if (!_rwDone) return;
    clearTimeout(_rwTimer);
    _rwTimer = null;
    const cb = _rwDone;
    const earned = _rwEarned;
    _rwDone = null;
    _rwEarned = false;
    log("🎁 Pub récompensée terminée :", reason, "| gagnée :", earned);
    // Pas de pub imposée juste après une pub choisie
    _roundsSinceAd = 0;
    _lastAdTs = Date.now();
    cb(earned);
    setTimeout(preloadRewarded, 1000);
  }

  function getRewarded(admob) {
    if (_rw) return _rw;
    _rw = new admob.RewardedAd({ adUnitId: REWARDED_ID });
    _rw.on("reward", () => { _rwEarned = true; });
    // Court délai : l'événement "reward" peut arriver juste après la fermeture
    _rw.on("dismiss", () => setTimeout(() => finishRewarded("dismiss"), 400));
    _rw.on("showfail", () => finishRewarded("showfail"));
    return _rw;
  }

  async function preloadRewarded() {
    if (!hasRewarded() || window.isPremium) return;
    if (_rwLoaded || _rwLoading || _rwDone) return;
    _rwLoading = true;
    try {
      if (!(await gatherConsent())) return;
      await startAdmob(window.admob);
      await getRewarded(window.admob).load();
      _rwLoaded = true;
      log("🎁 Pub récompensée prête");
      document.dispatchEvent(new Event("rewardedready"));
    } catch (e) {
      log("⚠️ Pub récompensée indisponible :", e && (e.message || e));
    } finally {
      _rwLoading = false;
    }
  }

  function isRewardedReady() {
    if (!hasRewarded()) return !window.cordova;   // navigateur (dev) : pub de démonstration
    if (!_rwLoaded) preloadRewarded();
    return _rwLoaded;
  }

  async function showRewarded(callback) {
    const cb = typeof callback === "function" ? callback : () => {};
    if (_rwDone) return;                          // déjà en cours d'affichage
    if (!hasRewarded()) {
      if (window.cordova) { cb(false); return; }
      showWebAd(() => cb(true));
      return;
    }
    if (!_rwLoaded) { cb(false); preloadRewarded(); return; }
    _rwLoaded = false;
    _rwEarned = false;
    _rwDone = cb;
    _rwTimer = setTimeout(() => finishRewarded("délai max"), REWARDED_SAFETY_MS);
    try {
      await getRewarded(window.admob).show();
    } catch (e) {
      log("⚠️ Affichage pub récompensée :", e && (e.message || e));
      finishRewarded("erreur affichage");
    }
  }

  window.isRewardedReady = isRewardedReady;
  window.showRewarded    = showRewarded;

  /* -------------------------------------------------------
     FALLBACK WEB : overlay 5 secondes
  ------------------------------------------------------- */
  function showWebAd(done) {
    let ov = document.getElementById("adOverlay");
    if (!ov) {
      ov = document.createElement("div");
      ov.id = "adOverlay";
      ov.innerHTML = `
        <div class="ad-title">${t("adTitle")}</div>
        <div class="ad-placeholder">${t("adSpace") || "Publicité"}</div>
        <div class="ad-counter"></div>
        <button class="ad-skip"></button>`;
      document.body.appendChild(ov);
    }

    const counter = ov.querySelector(".ad-counter");
    const skipBtn = ov.querySelector(".ad-skip");
    ov.querySelector(".ad-title").innerText = t("adTitle");

    ov.style.display = "flex";

    let secs = 5;
    counter.innerText = secs;
    skipBtn.innerText = t("adSkip");
    skipBtn.disabled  = true;

    const iv = setInterval(() => {
      secs--;
      counter.innerText = Math.max(secs, 0);
      if (secs <= 0) {
        clearInterval(iv);
        skipBtn.disabled  = false;
        counter.innerText = "";
      }
    }, 1000);

    skipBtn.onclick = () => {
      clearInterval(iv);
      ov.style.display = "none";
      done();
    };
  }

  // Préchargement dès que Cordova est prêt (+ si deviceready est déjà passé)
  document.addEventListener("deviceready", () => { preload(); preloadRewarded(); }, false);
  if (window.admob) { preload(); preloadRewarded(); }

  window.showInterstitial = showInterstitial;
  log("✓ AdManager.js chargé");
})();
