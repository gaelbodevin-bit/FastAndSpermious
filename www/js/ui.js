(typeof dbg === "function" ? dbg : console.log)("?? ui.js charg�");

/* ===========================================================
   UI - Gestion des interfaces utilisateur
   =========================================================== */

/* =======================
   MODAL INFO SKINS
   ======================= */

function initSkinsInfoModal() {
  const modal = document.getElementById("skinsInfoModal");
  const closeBtn = document.getElementById("closeSkinsInfo");
  const checkbox = document.getElementById("dontShowSkinsInfo");

  if (!modal || !closeBtn || !checkbox) return;

  // Si l'utilisateur a choisi de ne plus afficher
  if (localStorage.getItem("hideSkinsInfo") === "true") return;

  modal.classList.remove("hidden");

  closeBtn.onclick = () => {
    if (checkbox.checked) {
      localStorage.setItem("hideSkinsInfo", "true");
    }
    modal.classList.add("hidden");
  };
}

/* =======================
   HELPERS
   ======================= */

function hidePanels() {
  [
    "menu",
    "leaderboard",
    "leaderboardSelect",
    "gameover",
    "shop",
    "legalPanel"
  ].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.style.display = "none";
  });

  hideQuitBtn();
  if (typeof hideGameBackground === "function") hideGameBackground();
}

function showQuitBtn() {
  const btn = document.getElementById("quitBtn");
  if (btn) btn.style.display = "block";
}

function hideQuitBtn() {
  const btn = document.getElementById("quitBtn");
  if (btn) btn.style.display = "none";
}

/* =======================
   LANG
   ======================= */

function applyLang() {
  const map = {
    menuTitle: "menuTitle",
    btn15lbl: "diffEasy",
    btn30lbl: "diffMedium",
    btn60lbl: "diffHard",
    btnLeaderboard: "leaderboard",
    btnShop: "shop",
    replayBtn: "replay",
    goLbBtn: "leaderboard",
    gameoverTitle: "gameOver",
    menuFromGameBtn: "menu",
    shopTitle: "shopTitle",
    shopCloseBtn: "close",
    leaderboardSelectTitle: "leaderboardSelectTitle",
    leaderboardSelectInstruction: "leaderboardSelectInstruction",
    backBtn: "back"
  };

  Object.keys(map).forEach(id => {
    const el = document.getElementById(id);
    if (el) el.innerText = t(map[id]);
  });

  // --- MODAL INFO SKINS ---
  const sTitle = document.getElementById("skinsInfoTitle");
  if (sTitle) sTitle.innerText = t("skinsInfoTitle");

  const sBody = document.getElementById("skinsInfoBody");
  if (sBody) sBody.innerHTML = t("skinsInfoBody"); // innerHTML car <br>

  const sDont = document.getElementById("skinsInfoDontShow");
  if (sDont) sDont.innerText = t("skinsInfoDontShow");

  const sOk = document.getElementById("closeSkinsInfo");
  if (sOk) sOk.innerText = t("skinsInfoOk");
}

/* =======================
   MENU
   ======================= */

function backToMenu() {
  hidePanels();

  const menu = document.getElementById("menu");
  if (menu) menu.style.display = "flex";

  const canvas = document.getElementById("gameCanvas");
  if (canvas) canvas.style.display = "none";

  // ✅ Relancer une boucle de fond au hasard
  // (ne relance rien si une boucle tourne déjà ; ne coupe pas l'intro)
  // Volume "menu" : remonte en fondu après une partie
  window.game?.setMusicLevel("menu");
  window.game?.ensureLoop();

  showQuitBtn();
}

/* =======================
   QUITTER L�APP
   ======================= */

function quitApp() {
  dbg("? Quit app demand�");

  // Cordova / Android
  if (window.cordova && navigator.app && navigator.app.exitApp) {
    navigator.app.exitApp();
    return;
  }

  // Desktop / VM : on ne peut pas fermer une page web -> retour menu
  backToMenu();
}

/* ===========================================================
   LEADERBOARD
   =========================================================== */

function openLeaderboardSelect() {
  // ✅ Ouvrir directement le leaderboard sans passer par la sélection
  if (!window.game) return;
  window.game.state.lastLevelPlayed = window.game.state.lastLevelPlayed || 15;
  openLeaderboard();
}

function openLeaderboard() {
  if (!window.game) return;

  hidePanels();

  const canvas = document.getElementById("gameCanvas");
  if (canvas) canvas.style.display = "none";

  document.getElementById("leaderboard").style.display = "block";
  loadLeaderboardForLevel(window.game.state.lastLevelPlayed);
}

function switchLeaderboard(level) {
  if (!window.game) return;
  window.game.state.lastLevelPlayed = level;
  openLeaderboard();
}

function loadLeaderboardForLevel(level) {
  if (!window.game) return;

  const title = document.getElementById("lbTitle");
  if (title) title.innerText = `${t("leaderboardTitle")} ${level}s`;

  const scoresDiv = document.getElementById("scores");
  scoresDiv.innerText = t("loading");

  const myUid = window.authUser ? window.authUser.uid : null;
  const playerTotal = window.game?.playerState?.totalScore || 0;

  // ✅ Score total du joueur (+ sa place au classement total s'il est connecté)
  const myScoreDiv = document.getElementById("myScore");
  if (myScoreDiv) {
    myScoreDiv.innerHTML = `
      <div class="my-score-card">
        <div class="msc-label">${escapeHtml(t("myTotalScore"))}</div>
        <div class="msc-row">
          <span class="msc-value">${playerTotal.toLocaleString()}</span>
          <span id="totalRankValue" class="msc-rank"></span>
        </div>
      </div>
    `;
  }

  const totalP = (myUid && window.game.leaderboardManager.loadTotalLeaderboard)
    ? window.game.leaderboardManager.loadTotalLeaderboard()
    : Promise.resolve([]);

  totalP.then((totalList) => {
    const rankEl = document.getElementById("totalRankValue");
    if (!rankEl || !totalList || !totalList.length || !myUid) return;
    const rank = totalList.findIndex((s) => s.uid === myUid) + 1;
    if (rank > 0) rankEl.innerText = "#" + rank + " / " + totalList.length;
  });

  window.game.leaderboardManager.loadTopScores(level).then((list) => {
    if (!list || list.length === 0) {
      scoresDiv.innerHTML = `<p>${escapeHtml(t("lbEmpty"))}</p>`;
    } else {
      scoresDiv.innerHTML = list
        .map((s, i) => {
          const isMe = myUid && s.uid === myUid;
          const style = isMe ? "color:#ff4ca3; font-weight:bold;" : "";
          return `<p style="${style}">${i + 1}. ${escapeHtml(s.name || "?")} - ${Number(s.score) || 0}</p>`;
        })
        .join("");
    }

    // ✅ Position dans le classement total
    totalP.then((totalList) => {
      if (!totalList || !totalList.length || !myUid) return;
      const rank = totalList.findIndex((s) => s.uid === myUid) + 1;
      if (rank > 0) {
        scoresDiv.innerHTML += `
          <div style="border-top:1px solid rgba(255,76,163,0.3); margin-top:16px; padding-top:14px; color:#ff74c5; text-align:center; font-size:15px;">
            ${escapeHtml(tf("lbTotalRank", { rank, count: totalList.length }))}<br>
            <span style="color:#fff; font-size:18px; font-weight:bold;">${playerTotal.toLocaleString()} pts</span>
          </div>`;
      }
    });
  });
}

function closeLeaderboard() {
  backToMenu();
}

/* ===========================================================
   SHOP
   =========================================================== */

function openShop() {
  hidePanels();

  const canvas = document.getElementById("gameCanvas");
  if (canvas) canvas.style.display = "none";

  document.getElementById("shop").style.display = "block";

  refreshShopUI();

  // ?? Affiche la notification UNIQUEMENT � l'ouverture de la boutique
  initSkinsInfoModal();
}

function closeShop() {
  backToMenu();
}

function equipSkin(id) {
  if (!window.game) return;
  if (window.game.skinManager.equipSkin(id)) {
    window.game.updateCurrentSkin();
    refreshShopUI();
  }
}

// ? D�bloquer un skin
function unlockSkin(id) {
  if (!window.game) return;
  const result = window.game.skinManager.unlockSkin(id);
  if (result.ok) {
    dbg("? Skin d�bloqu�:", id);
    refreshShopUI();
  } else {
    dbg("? unlockSkin:", result.err);
  }
}

function refreshShopUI() {
  if (!window.game) return;

  const statsEl = document.getElementById("shopStats");
  const listEl = document.getElementById("shopList");

  if (!statsEl || !listEl) return;

  const ps = window.game.playerState;
  statsEl.innerText =
    `${t("shopTotalScore")} ${ps.skinPoints().toLocaleString()}` +
    (ps.bonusPoints ? ` (${tf("shopBonus", { score: ps.bonusPoints.toLocaleString() })})` : "");

  const skins = window.game.skinManager.getAvailableSkins();
  let html = "";

  skins.forEach(skin => {
    const name =
      skin[`name_${currentLang}`] ||
      skin.name_fr ||
      skin.name_en ||
      skin.id;

    let status = "";
    let button = "";
    let requirement = "";

    if (!skin.owned && skin.type === "score") {
      status = "";
      requirement = `<div class="skin-requirement">${t("shopUnlockAt").replace("{score}", skin.requiredScore.toLocaleString())}</div>`;
      if (skin.canUnlock) {
        button = `<button onclick="unlockSkin('${skin.id}')" style="background:#27ae60">${t('shopUnlock')}</button>`;
      }
    } else if (skin.owned && skin.type === "score" && skin.requiredScore > 0) {
      status = "";
      requirement = `<div class="skin-requirement" style="color:#2ecc71">${t("shopUnlockedAt").replace("{score}", skin.requiredScore.toLocaleString())}</div>`;
      button = skin.equipped
        ? `<button disabled>${t("shopEquipped")}</button>`
        : `<button onclick="equipSkin('${skin.id}')">${t("shopEquip")}</button>`;
    } else if (!skin.owned && skin.type === "paid") {
      // Prix Google Play localisé si dispo, sinon prix de skins.json
      status = "";
      const playPrice = (typeof getProductPrice === "function")
        ? getProductPrice((window.SKIN_PRODUCT_PREFIX || "skin_") + skin.id) : null;
      const price = playPrice || (skin.price ? skin.price.toFixed(2).replace(".", ",") + " €" : "");
      requirement = `<div class="skin-requirement" style="color:#c39bd3">${price}</div>`;
      button = `<button onclick="buySkin('${skin.id}')" style="background:#8e44ad">${t("shopBuy")}</button>`;
    } else {
      status = "";
      requirement = skin.type === "paid" ? `<div class="skin-requirement" style="color:#2ecc71">${t("shopPurchased")}</div>` : "";
      button = skin.equipped
        ? `<button disabled>${t("shopEquipped")}</button>`
        : `<button onclick="equipSkin('${skin.id}')">${t("shopEquip")}</button>`;
    }
    html += `
      <div class="shop-item">
        ${skin.preview ? `<img src="${skin.preview}" class="skin-preview" onclick="openSkinPreview('${skin.id}')" style="cursor:pointer;">` : ""}
        <div class="shop-text">
          <strong>${name}</strong>
          ${requirement}
          <div>${status}</div>
          ${button}
        </div>
      </div>
    `;
  });

  listEl.innerHTML = html;
}

/* ===========================================================
   NOUVEAU RECORD
   =========================================================== */

function showNewRecord() {
  let el = document.getElementById("newRecordBanner");
  if (!el) {
    el = document.createElement("div");
    el.id = "newRecordBanner";
    el.style.cssText = `
      position: fixed;
      top: 50%;
      left: 50%;
      transform: translate(-50%, -50%) scale(0);
      background: linear-gradient(135deg, #ff4ca3, #c44dff);
      color: #fff;
      font-size: 28px;
      font-weight: 900;
      padding: 20px 40px;
      border-radius: 20px;
      z-index: 99999;
      text-align: center;
      box-shadow: 0 0 40px rgba(255,76,163,0.8);
      letter-spacing: 2px;
      pointer-events: none;
    `;
    document.body.appendChild(el);
  }

  el.innerHTML = t("newRecord") || "NOUVEAU RECORD !";

  // Animation entrée
  el.style.transition = "transform 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275), opacity 0.4s";
  el.style.opacity = "1";
  el.style.transform = "translate(-50%, -50%) scale(1)";

  // Vibration
  navigator.vibrate?.([100, 50, 100, 50, 200]);

  // Sortie après 2.5s
  setTimeout(() => {
    el.style.transform = "translate(-50%, -50%) scale(0)";
    el.style.opacity = "0";
  }, 2500);
}

/* ===========================================================
   SKIN PREVIEW MODAL
   =========================================================== */

function openSkinPreview(skinId) {
  if (!window.game) return;
  const skin = window.game.skinManager.skins.find(s => s.id === skinId);
  if (!skin) return;

  const name = skin[`name_${currentLang}`] || skin.name_fr || skin.id;

  let modal = document.getElementById("skinPreviewModal");
  if (!modal) {
    modal = document.createElement("div");
    modal.id = "skinPreviewModal";
    modal.className = "skin-preview-modal";
    modal.innerHTML = `
      <div class="skin-preview-content">
        <img id="skinPreviewImg" src="" alt="">
        <div id="skinPreviewName"></div>
        <button class="menu-btn" id="skinPreviewClose" onclick="closeSkinPreview()"></button>
      </div>
    `;
    modal.addEventListener("click", (e) => {
      if (e.target === modal) closeSkinPreview();
    });
    document.body.appendChild(modal);
  }

  document.getElementById("skinPreviewImg").src = skin.preview || skin.img || "";
  document.getElementById("skinPreviewName").innerText = name;
  const closeBtn = document.getElementById("skinPreviewClose");
  if (closeBtn) closeBtn.innerText = t("close");
  modal.style.display = "flex";
}

function closeSkinPreview() {
  const modal = document.getElementById("skinPreviewModal");
  if (modal) modal.style.display = "none";
}

/* ===========================================================
   GAME OVER
   =========================================================== */

// info : { score, level, best, isPersonalBest, guest, saved, error, rank, top10Score }
function showGameOver(info) {
  if (typeof info !== "object" || info === null) info = { score: Number(info) || 0 };
  window._lastGameOver = info;
  hidePanels();

  // ? Cacher le canvas de jeu (z-index 40 cachait le panel gameover z-index 20)
  const canvas = document.getElementById("gameCanvas");
  if (canvas) canvas.style.display = "none";

  const stats = document.getElementById("finalStats");
  if (stats) stats.innerText = t("distance") + (info.score || 0);

  // Record perso
  const bestEl = document.getElementById("goBest");
  if (bestEl) {
    const isNew = !!info.isPersonalBest && info.score > 0;
    bestEl.innerText = isNew ? t("goBestNew") : (info.best ? tf("goBest", { score: info.best }) : "");
    bestEl.classList.toggle("is-new", isNew);
    // Score quasi nul : le joueur n'a sans doute pas compris qu'il faut secouer
    if ((info.score || 0) < GAME_CONFIG.SHAKE_TIP_SCORE) {
      bestEl.innerText = t("shakeTip");
      bestEl.classList.add("is-new");
    }
  }

  // Place au classement / invitation à se connecter
  const rankEl = document.getElementById("goRank");
  const loginBtn = document.getElementById("goLoginBtn");
  let rankTxt = "";
  let isTop = false;
  if (info.guest) {
    rankTxt = t("goGuest");
  } else if (info.error) {
    rankTxt = t("goSaveError");
  } else if (info.rank) {
    rankTxt = info.rank === 1 ? t("goRankFirst") : tf("goRank", { rank: info.rank });
    isTop = true;
  } else if (info.top10Score) {
    rankTxt = tf("goOutTop", { score: info.top10Score });
  }
  if (rankEl) {
    rankEl.innerText = rankTxt;
    rankEl.classList.toggle("is-top", isTop);
  }
  if (loginBtn) {
    loginBtn.innerText = t("goLogin");
    loginBtn.style.display = info.guest ? "block" : "none";
  }

  refreshBonusBtn();
  applyLang();
  document.getElementById("gameover").style.display = "flex";
}

/* Points bonus : le joueur peut doubler les points de sa partie pour ses skins en
   regardant une pub (sans pub s'il est Premium). Une seule fois par partie ;
   le classement n'est jamais modifié. */
function refreshBonusBtn() {
  const btn = document.getElementById("goBonusBtn");
  const line = document.getElementById("goBonus");
  const info = window._lastGameOver;
  if (!btn || !line || !info) return;
  const pts = Number(info.score) || 0;
  line.innerText = info.bonusClaimed ? tf("bonusDone", { score: pts }) : (info.bonusFailed ? t("bonusFail") : "");
  line.classList.toggle("is-new", !!info.bonusClaimed);
  const ready = window.isPremium || (typeof isRewardedReady === "function" && isRewardedReady());
  btn.innerText = tf(window.isPremium ? "bonusPremium" : "bonusWatch", { score: pts });
  btn.style.display = (pts > 0 && !info.bonusClaimed && ready) ? "block" : "none";
}

function claimBonus() {
  const info = window._lastGameOver;
  if (!info || info.bonusClaimed || info.bonusPending || !window.game) return;
  const finish = (earned) => {
    info.bonusPending = false;
    info.bonusFailed = !earned;
    if (earned) {
      info.bonusClaimed = true;
      window.game.playerState.addBonus(info.score);
      refreshShopUI();
    }
    window.game.resumeMusic();
    refreshBonusBtn();
  };
  if (window.isPremium) { finish(true); return; }
  if (typeof showRewarded !== "function") return;
  info.bonusPending = true;
  showRewarded(finish);
}

// Une pub devient disponible alors que l'écran de fin est déjà affiché
document.addEventListener("rewardedready", () => {
  if (_isShown(document.getElementById("gameover"))) refreshBonusBtn();
});

// Invité : connexion depuis l'écran de fin, puis enregistrement de la partie qu'il vient de jouer
async function loginFromGameOver() {
  if (typeof handleLoginGoogle !== "function") return;
  const r = await handleLoginGoogle();
  if (!r || !r.ok || !window.game) return;
  const info = window._lastGameOver || {};
  const rankEl = document.getElementById("goRank");
  if (rankEl) rankEl.innerText = t("goSaving");
  const loginBtn = document.getElementById("goLoginBtn");
  if (loginBtn) loginBtn.style.display = "none";
  // La fusion de la progression envoie aussi les records perso joués en invité
  if (typeof window.onPlayerSignedIn === "function") await window.onPlayerSignedIn();
  const res = await window.game.leaderboardManager.saveScore(getPlayerPseudo(), info.score || 0, info.level || 15);
  showGameOver(Object.assign({}, info, {
    guest: false,
    error: !(res && res.ok),
    rank: res && res.rank,
    top10Score: res && res.top10Score,
    best: Math.max(info.best || 0, (res && res.best) || 0),
  }));
}

/* ===========================================================
   BOUTON RETOUR ANDROID
   - ferme d'abord la fenêtre ouverte,
   - abandonne une partie en cours,
   - revient au menu depuis un écran,
   - quitte l'appli depuis le menu.
   =========================================================== */
function _isShown(el) {
  if (!el) return false;
  if (el.classList && el.classList.contains("hidden")) return false;
  return getComputedStyle(el).display !== "none";
}

function onBackButton(e) {
  if (e && typeof e.preventDefault === "function") e.preventDefault();

  // Intro ou pub de démonstration : on ne fait rien
  if (document.getElementById("studio-intro")) return;
  if (_isShown(document.getElementById("adOverlay"))) return;

  // 1) Fenêtres (de la plus "haute" à la plus basse)
  const modals = [
    ["deleteModal",        () => window.closeDeleteAccount && closeDeleteAccount()],
    ["pseudoModal",        () => window.closePseudo && closePseudo()],
    ["bgModal",            () => window.closeBgSelector && closeBgSelector()],
    ["skinPreviewModal",   () => closeSkinPreview()],
    ["skinsInfoModal",     () => document.getElementById("skinsInfoModal").classList.add("hidden")],
    ["loginRequiredModal", () => window.closeLoginRequired && closeLoginRequired()],
    ["profileModal",       () => window.closeProfile && closeProfile()],
  ];
  for (const [id, close] of modals) {
    if (_isShown(document.getElementById(id))) { close(); return; }
  }

  // 2) Partie en cours (ou compte à rebours) : abandon sans score
  if (window.game && typeof window.game.isPlaying === "function" && window.game.isPlaying()) {
    window.game.abort();
    return;
  }

  // 3) Écrans : retour au menu
  const panels = ["legalPanel", "leaderboard", "leaderboardSelect", "gameover", "shop"];
  if (panels.some((id) => _isShown(document.getElementById(id)))) {
    if (_isShown(document.getElementById("legalPanel")) && window.closeLegal) closeLegal();
    else backToMenu();
    return;
  }

  // 4) Menu : quitter l'appli
  if (navigator.app && typeof navigator.app.exitApp === "function") navigator.app.exitApp();
}

document.addEventListener("deviceready", () => {
  document.addEventListener("backbutton", onBackButton, false);
}, false);

/* =======================
   INIT
   ======================= */

window.addEventListener("load", () => {
  applyLang();
  console.log("? UI READY");
});