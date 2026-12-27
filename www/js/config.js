dbg("? config.js chargé");

/* ===========================================================
   CONFIG - Langues, Constantes, Configuration
   =========================================================== */

/* =======================
   LANGUES
   ======================= */

const LANG = {
  fr: {
    menuTitle: "Fast and Spermious",
    play15: "Niveau 15s",
    play30: "Niveau 30s",
    play60: "Niveau 60s",
    leaderboard: "Classement",
    shop: "Boutique",
    send: "Envoyer",
    distance: "Distance : ",
    gameOver: "Fin du niveau",
    menu: "Menu",
    leaderboardTitle: "Classement niveau",
    close: "Fermer",
    shopTitle: "Boutique de skins",
    shopTotalScore: "Score total :",
    shopOwned: "Déjà débloqué",
    shopEquip: "Équiper",
    shopEquipped: "Équipé",
    shopComingSoon: "Disponible prochainement",
    shopBuy: "Acheter",
    shopPurchased: "Acheté",
    purchaseSkinOk: "Skin débloqué !",
    purchaseError: "Achat impossible, réessaie plus tard",
    purchaseAppOnly: "Achat disponible uniquement dans l'app",
    purchasePending: "Paiement reçu : déblocage en attente, relance l'app dans un instant",
    shopUnlockAt: "Débloqué dès {score} points",
    leaderboardSelectTitle: "Classement par niveaux",
    leaderboardSelectInstruction: "Choisissez un niveau.",
    back: "Retour",

    // MODAL INFO SKINS
    skinsInfoTitle: "🔓 Débloquer des skins",
    skinsInfoBody:
      "Les skins se débloquent en atteignant certains scores ou via des achats.",
    skinsInfoDontShow: "Ne plus afficher",
    skinsInfoOk: "Compris",
    shopUnlock: "Débloquer",
    shopUnlockedAt: "Débloqué à {score} pts",
    shopPremium: "Premium",
        newRecord: "NOUVEAU RECORD !",
    premiumBtn: "Passer Premium",
    premiumActive: "Premium actif",
    myTotalScore: "Mon score total",
    profileTitle: "Mon profil",
    profileConnected: "Connecté avec Google",
    profileStatus: "Statut",
    profileFree: "Standard",
    profilePremiumOn: "Premium actif",
    profileLogout: "Déconnexion",
    profileLegal: "Informations légales",
    profileBg: "Fond de jeu",
    profileDelete: "Supprimer mon compte",
    deleteTitle: "Supprimer ton compte ?",
    deleteText: "Ton pseudo, tes scores, ta place au classement, ta progression et tes achats (Premium, skins) seront définitivement effacés. Cette action est irréversible.",
    deleteConfirm: "Supprimer définitivement",
    deleteCancel: "Annuler",
    deleting: "Suppression…",
    deleteDone: "Ton compte a été supprimé",
    deleteError: "Suppression impossible, réessaie plus tard",
    bgTitle: "Fond de jeu",
    bgNebula: "Nébuleuse",
    bgVoid: "Vortex",
    bgFire: "Feu",
    bgClouds: "Nuage",
    bgLiquid: "Liquide néon",
    legalTitle: "Informations légales",
    legalMentions: "Mentions légales",
    legalPrivacy: "Confidentialité (RGPD)",
    legalTerms: "Conditions d'utilisation",
    legalPurchases: "Achats intégrés",
    legalBack: "Retour",
    diffEasy: "Facile",
    diffMedium: "Moyen",
    diffHard: "Intense",
    adTitle: "Une petite pub...",
    adSpace: "Espace publicitaire",
    adSkip: "Fermer",
    loginTitle: "Connecte-toi pour jouer",
    loginGoogle: "Se connecter avec Google",
    loginRequiredTitle: "Connexion requise",
    loginRequiredText: "Connecte-toi avec Google pour acheter, sauvegarder ta progression et apparaître au classement.",
    loginRankTitle: "Entre au classement",
    loginRankText: "Connecte-toi avec Google pour enregistrer ton score, apparaître au classement et retrouver ta progression sur tous tes appareils.",
    later: "Plus tard",
    replay: "Rejouer",
    goBestNew: "Nouveau record perso !",
    goBest: "Ton record : {score}",
    goRank: "{rank}e place du classement",
    goRankFirst: "1re place du classement !",
    goOutTop: "Hors top 10 (10e : {score})",
    goGuest: "Connecte-toi pour enregistrer ton score",
    goLogin: "Se connecter et enregistrer",
    goSaving: "Enregistrement du score…",
    goSaveError: "Score non enregistré (réseau)",
    loading: "Chargement…",
    lbEmpty: "Aucun score pour ce niveau.",
    lbTotalRank: "Classement total : {rank}e / {count}",
    hudScore: "Score :",
    guest: "Invité",
    guestSub: "Ta progression est enregistrée sur ce téléphone",
    profilePseudo: "Modifier mon pseudo",
    pseudoTitle: "Ton pseudo",
    pseudoHint: "Visible par tous dans le classement (20 caractères max).",
    pseudoSave: "Enregistrer",
    pseudoInvalid: "Pseudo invalide",
    adChoices: "Mes choix publicitaires",
    shakeHint: "Secoue ton téléphone !",
    shakeTip: "Secoue ton téléphone pour avancer !",
    bonusWatch: "Voir une pub : +{score} pts",
    bonusPremium: "Bonus Premium : +{score} pts",
    bonusDone: "+{score} points bonus pour tes skins !",
    bonusFail: "Bonus non obtenu : pub interrompue ou indisponible",
    shopBonus: "dont {score} bonus"
  },

  en: {
    menuTitle: "Fast and Spermious",
    play15: "15s Mode",
    play30: "30s Mode",
    play60: "60s Mode",
    leaderboard: "Leaderboard",
    shop: "Shop",
    send: "Send",
    distance: "Distance: ",
    gameOver: "End of level",
    menu: "Menu",
    leaderboardTitle: "Leaderboard",
    close: "Close",
    shopTitle: "Skin Shop",
    shopTotalScore: "Total score:",
    shopOwned: "Already unlocked",
    shopEquip: "Equip",
    shopEquipped: "Equipped",
    shopComingSoon: "Coming soon",
    shopBuy: "Buy",
    shopPurchased: "Purchased",
    purchaseSkinOk: "Skin unlocked!",
    purchaseError: "Purchase failed, please try again later",
    purchaseAppOnly: "Purchases are only available in the app",
    purchasePending: "Payment received: unlock pending, restart the app in a moment",
    shopUnlockAt: "Unlocked at {score} points",
    leaderboardSelectTitle: "Leaderboard by level",
    leaderboardSelectInstruction: "Choose a level.",
    back: "Back",

    // MODAL INFO SKINS
    skinsInfoTitle: "🔓 Unlock skins",
    skinsInfoBody:
      "Skins unlock by reaching certain scores or through purchases.",
    skinsInfoDontShow: "Don't show again",
    skinsInfoOk: "Got it",
    shopUnlock: "Unlock",
    shopUnlockedAt: "Unlocked at {score} pts",
    shopPremium: "Premium",
        newRecord: "NEW RECORD!",
    premiumBtn: "Go Premium",
    premiumActive: "Premium active",
    myTotalScore: "My total score",
    profileTitle: "My profile",
    profileConnected: "Signed in with Google",
    profileStatus: "Status",
    profileFree: "Standard",
    profilePremiumOn: "Premium active",
    profileLogout: "Sign out",
    profileLegal: "Legal information",
    profileBg: "Game background",
    profileDelete: "Delete my account",
    deleteTitle: "Delete your account?",
    deleteText: "Your name, scores, leaderboard ranking, progress and purchases (Premium, skins) will be permanently erased. This cannot be undone.",
    deleteConfirm: "Delete permanently",
    deleteCancel: "Cancel",
    deleting: "Deleting…",
    deleteDone: "Your account has been deleted",
    deleteError: "Deletion failed, please try again later",
    bgTitle: "Game background",
    bgNebula: "Nebula",
    bgVoid: "Vortex",
    bgFire: "Fire",
    bgClouds: "Clouds",
    bgLiquid: "Neon liquid",
    legalTitle: "Legal information",
    legalMentions: "Legal notice",
    legalPrivacy: "Privacy (GDPR)",
    legalTerms: "Terms of use",
    legalPurchases: "In-app purchases",
    legalBack: "Back",
    diffEasy: "Easy",
    diffMedium: "Medium",
    diffHard: "Intense",
    adTitle: "A short ad...",
    adSpace: "Ad space",
    adSkip: "Close",
    loginTitle: "Sign in to play",
    loginGoogle: "Sign in with Google",
    loginRequiredTitle: "Sign-in required",
    loginRequiredText: "Sign in with Google to make purchases, save your progress and appear on the leaderboard.",
    loginRankTitle: "Join the leaderboard",
    loginRankText: "Sign in with Google to save your score, appear on the leaderboard and keep your progress on all your devices.",
    later: "Later",
    replay: "Play again",
    goBestNew: "New personal best!",
    goBest: "Your best: {score}",
    goRank: "Rank #{rank} on the leaderboard",
    goRankFirst: "#1 on the leaderboard!",
    goOutTop: "Outside the top 10 (10th: {score})",
    goGuest: "Sign in to save your score",
    goLogin: "Sign in and save",
    goSaving: "Saving your score…",
    goSaveError: "Score not saved (network)",
    loading: "Loading…",
    lbEmpty: "No scores for this mode yet.",
    lbTotalRank: "Overall rank: #{rank} / {count}",
    hudScore: "Score:",
    guest: "Guest",
    guestSub: "Your progress is saved on this phone",
    profilePseudo: "Change my nickname",
    pseudoTitle: "Your nickname",
    pseudoHint: "Shown to everyone on the leaderboard (20 characters max).",
    pseudoSave: "Save",
    pseudoInvalid: "Invalid nickname",
    adChoices: "My ad choices",
    shakeHint: "Shake your phone!",
    shakeTip: "Shake your phone to move forward!",
    bonusWatch: "Watch an ad: +{score} pts",
    bonusPremium: "Premium bonus: +{score} pts",
    bonusDone: "+{score} bonus points for your skins!",
    bonusFail: "No bonus: ad closed early or unavailable",
    shopBonus: "including {score} bonus"
  },

  es: {
    menuTitle: "Fast and Spermious",
    play15: "Nivel 15s",
    play30: "Nivel 30s",
    play60: "Nivel 60s",
    leaderboard: "Clasificación",
    shop: "Tienda",
    send: "Enviar",
    distance: "Distancia: ",
    gameOver: "Fin del nivel",
    menu: "Menú",
    leaderboardTitle: "Clasificación nivel",
    close: "Cerrar",
    shopTitle: "Tienda de skins",
    shopTotalScore: "Puntuación total:",
    shopOwned: "Ya desbloqueado",
    shopEquip: "Equipar",
    shopEquipped: "Equipado",
    shopComingSoon: "Próximamente",
    shopBuy: "Comprar",
    shopPurchased: "Comprado",
    purchaseSkinOk: "¡Skin desbloqueado!",
    purchaseError: "Compra imposible, inténtalo más tarde",
    purchaseAppOnly: "Compras disponibles solo en la app",
    purchasePending: "Pago recibido: desbloqueo pendiente, reinicia la app en un momento",
    shopUnlockAt: "Se desbloquea con {score} puntos",
    leaderboardSelectTitle: "Clasificación por niveles",
    leaderboardSelectInstruction: "Elige un nivel.",
    back: "Volver",

    // MODAL INFO SKINS
    skinsInfoTitle: "🔓 Desbloquear skins",
    skinsInfoBody:
      "Las skins se desbloquean al alcanzar ciertas puntuaciones o mediante compras.",
    skinsInfoDontShow: "No volver a mostrar",
    skinsInfoOk: "Entendido",
    shopUnlock: "Desbloquear",
    shopUnlockedAt: "Desbloqueado con {score} pts",
    shopPremium: "Premium",
        newRecord: "¡NUEVO RÉCORD!",
    premiumBtn: "Ser Premium",
    premiumActive: "Premium activo",
    myTotalScore: "Mi puntuación total",
    profileTitle: "Mi perfil",
    profileConnected: "Conectado con Google",
    profileStatus: "Estado",
    profileFree: "Estándar",
    profilePremiumOn: "Premium activo",
    profileLogout: "Cerrar sesión",
    profileLegal: "Información legal",
    profileBg: "Fondo de juego",
    profileDelete: "Eliminar mi cuenta",
    deleteTitle: "¿Eliminar tu cuenta?",
    deleteText: "Tu nombre, puntuaciones, posición en la clasificación, progreso y compras (Premium, skins) se borrarán definitivamente. Esta acción es irreversible.",
    deleteConfirm: "Eliminar definitivamente",
    deleteCancel: "Cancelar",
    deleting: "Eliminando…",
    deleteDone: "Tu cuenta ha sido eliminada",
    deleteError: "No se pudo eliminar, inténtalo más tarde",
    bgTitle: "Fondo de juego",
    bgNebula: "Nebulosa",
    bgVoid: "Vórtice",
    bgFire: "Fuego",
    bgClouds: "Nubes",
    bgLiquid: "Líquido neón",
    legalTitle: "Información legal",
    legalMentions: "Aviso legal",
    legalPrivacy: "Privacidad (RGPD)",
    legalTerms: "Condiciones de uso",
    legalPurchases: "Compras integradas",
    legalBack: "Volver",
    diffEasy: "Fácil",
    diffMedium: "Medio",
    diffHard: "Intenso",
    adTitle: "Un pequeño anuncio...",
    adSpace: "Espacio publicitario",
    adSkip: "Cerrar",
    loginTitle: "Inicia sesión para jugar",
    loginGoogle: "Iniciar sesión con Google",
    loginRequiredTitle: "Inicio de sesión requerido",
    loginRequiredText: "Inicia sesión con Google para comprar, guardar tu progreso y aparecer en la clasificación.",
    loginRankTitle: "Entra en la clasificación",
    loginRankText: "Inicia sesión con Google para guardar tu puntuación, aparecer en la clasificación y conservar tu progreso en todos tus dispositivos.",
    later: "Más tarde",
    replay: "Jugar otra vez",
    goBestNew: "¡Nuevo récord personal!",
    goBest: "Tu récord: {score}",
    goRank: "Puesto {rank} de la clasificación",
    goRankFirst: "¡Puesto 1 de la clasificación!",
    goOutTop: "Fuera del top 10 (10.º: {score})",
    goGuest: "Inicia sesión para guardar tu puntuación",
    goLogin: "Iniciar sesión y guardar",
    goSaving: "Guardando la puntuación…",
    goSaveError: "Puntuación no guardada (red)",
    loading: "Cargando…",
    lbEmpty: "Todavía no hay puntuaciones en este modo.",
    lbTotalRank: "Clasificación total: {rank}.º / {count}",
    hudScore: "Puntos:",
    guest: "Invitado",
    guestSub: "Tu progreso se guarda en este teléfono",
    profilePseudo: "Cambiar mi apodo",
    pseudoTitle: "Tu apodo",
    pseudoHint: "Visible para todos en la clasificación (20 caracteres máx.).",
    pseudoSave: "Guardar",
    pseudoInvalid: "Apodo no válido",
    adChoices: "Mis opciones de anuncios",
    shakeHint: "¡Agita tu teléfono!",
    shakeTip: "¡Agita tu teléfono para avanzar!",
    bonusWatch: "Ver un anuncio: +{score} pts",
    bonusPremium: "Bono Premium: +{score} pts",
    bonusDone: "¡+{score} puntos extra para tus skins!",
    bonusFail: "Sin bono: anuncio interrumpido o no disponible",
    shopBonus: "incluye {score} extra"
  }
};

/* =======================
   LANG HELPERS
   ======================= */

// Détecter la langue du navigateur du téléphone

function detectDeviceLanguage() {
  const deviceLang = navigator.language || navigator.userLanguage;
  const langCode = deviceLang.split('-')[0].toLowerCase();
  
  // Langues supportées : fr, en, es
  const supportedLangs = ['fr', 'en', 'es'];
  
  if (supportedLangs.includes(langCode)) {
    dbg("Langue détectée1:", langCode);
    return langCode;
  }
  
  // Langue par défaut si non supportée : anglais
  return "en";
}

// Langue choisie par le joueur (conservée entre deux lancements), sinon celle du téléphone
let currentLang = (function () {
  try {
    const saved = localStorage.getItem("lang");
    if (saved && ["fr", "en", "es"].includes(saved)) return saved;
  } catch (e) {}
  return detectDeviceLanguage();
})();


function t(key) {
  if (LANG[currentLang] && key in LANG[currentLang]) {
    return LANG[currentLang][key];
  }
  if (LANG.fr && key in LANG.fr) {
    return LANG.fr[key];
  }
  return key;
}

// Texte traduit avec variables : tf("goBest", { score: 1200 })
function tf(key, vars) {
  let s = t(key);
  Object.keys(vars || {}).forEach((k) => { s = s.split("{" + k + "}").join(String(vars[k])); });
  return s;
}

// Échappe un texte avant de l'insérer dans du HTML (pseudos du classement, etc.)
function escapeHtml(s) {
  return String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[c]);
}

// Pseudo affichable au classement : 1 à 20 caractères, sans < > " ' & ni caractères de contrôle
function sanitizePlayerName(raw) {
  let s = String(raw == null ? "" : raw)
    .replace(/[\u0000-\u001f\u007f<>"'&]/g, "")
    .replace(/\s+/g, " ")
    .trim();
  const max = (typeof GAME_CONFIG !== "undefined" && GAME_CONFIG.NAME_MAX) || 20;
  if (s.length > max) s = s.slice(0, max).trim();
  return s;
}

// Pseudo par défaut à partir du nom Google : "Prénom N." (évite d'afficher le nom complet)
function defaultPseudoFrom(displayName) {
  const parts = String(displayName || "").trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return "";
  const first = parts[0];
  const last = parts.length > 1 ? " " + parts[parts.length - 1].charAt(0).toUpperCase() + "." : "";
  return sanitizePlayerName(first + last);
}

// Pseudo courant du joueur
function getPlayerPseudo() {
  let n = "";
  try { n = localStorage.getItem("playerName") || ""; } catch (e) {}
  n = sanitizePlayerName(n);
  if (!n && window.authUser) n = defaultPseudoFrom(window.authUser.displayName);
  return n || "Anonyme";
}

function setLang(lang) {
  if (!LANG[lang]) return;
  currentLang = lang;
  localStorage.setItem("lang", lang);

  if (typeof applyLang === "function") applyLang();
  if (typeof refreshShopUI === "function") refreshShopUI();
  if (typeof updateAuthUI === "function") updateAuthUI();
}

/* =======================
   GAME CONSTANTS
   ======================= */

const GAME_CONFIG = {
  // Numéro affiché en bas à droite du menu
  VERSION: "1.1.9",
  // Clé de reset des skins locaux (données de test). À changer UNIQUEMENT pour
  // forcer ce reset : la modifier efface les skins enregistrés sur les téléphones.
  DATA_VERSION: "2026.05.17",

  // Sprite
  FRAME_SIZE: 256,
  DEFAULT_FRAMES: 6,
  SPRITE_SCALE: 0.6,
  MAX_PIXEL_RATIO: 3,       // netteté du personnage et du score (écrans haute résolution)
  BG_PIXEL_RATIO: 2,        // netteté du fond (réduite automatiquement si le téléphone rame)

  // Physique
  SHAKE_THRESHOLD: 3,       // Seuil bas pour détecter les vrais mouvements
  VELOCITY_DAMPING: 0.88,   // Amortissement (par pas de 1/60 s)

  // Score équitable : indépendant de la taille de l'écran et de sa fréquence (60/90/120 Hz).
  // Vitesse exprimée en "unités par pas de 1/60 s" sur un écran de référence.
  SHAKE_DIVISOR: 20,        // force de secousse -> vitesse
  MAX_SPEED: 2.5,           // vitesse max (=> 150 pts/s au maximum)
  // Plafonds acceptés par le serveur (règles Firebase) : MAX_SPEED x 60 x durée, +10 %
  SCORE_CAPS: { 15: 2500, 30: 5000, 60: 10000 },

  // Publicité : au plus une pub toutes les AD_EVERY_ROUNDS manches ET AD_MIN_GAP_MS
  AD_EVERY_ROUNDS: 3,
  AD_MIN_GAP_MS: 90000,

  // Consigne "Secoue ton téléphone" : rappelée en partie si le score n'avance pas
  SHAKE_REMIND_MS: 2500,    // délai sans progrès avant le rappel
  SHAKE_TIP_SCORE: 30,      // en dessous, l'écran de fin rappelle comment jouer

  // Pseudo du classement
  NAME_MAX: 20,

  // Mouvement
  SPERM_AMPLITUDE: 30,
  SPERM_WAVE_SPEED: 0.04,

  // Animation
  FRAME_ANIMATION_SPEED: 0.08
};