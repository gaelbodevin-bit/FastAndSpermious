dbg("? models.js charg");

/* ===========================================================
   MODELS - tats du jeu et du joueur
   =========================================================== */

/* =======================
   PLAYER STATE
   ======================= */

class PlayerState {
  constructor() {
    try {
      // ?? ID joueur unique (persistant)
      this.playerId =
        localStorage.getItem("playerId") ||
        (crypto.randomUUID
          ? crypto.randomUUID()
          : "pid_" + Date.now() + "_" + Math.random().toString(36).slice(2));

      localStorage.setItem("playerId", this.playerId);

      // ?? Progression joueur
      this.totalScore = parseInt(
        localStorage.getItem("totalScore") || "0",
        10
      );

      // Points bonus (pubs avec recompense) : comptent pour debloquer les skins,
      // jamais pour le classement
      this.bonusPoints = parseInt(
        localStorage.getItem("bonusPoints") || "0",
        10
      ) || 0;

      this.ownedSkins = JSON.parse(
        localStorage.getItem("ownedSkins") || "[]"
      );

      this.equippedSkin =
        localStorage.getItem("equippedSkin") || "base";

    } catch (e) {
      dbg("? Erreur chargement PlayerState:", e);

      this.playerId = "pid_fallback_" + Date.now();
      this.totalScore = 0;
      this.bonusPoints = 0;
      this.ownedSkins = [];
      this.equippedSkin = "base";
    }
  }

  // ? Sauvegarde locale + Firebase
  save() {
    try {
      localStorage.setItem("playerId",    this.playerId);
      localStorage.setItem("totalScore",  String(this.totalScore));
      localStorage.setItem("bonusPoints", String(this.bonusPoints));
      localStorage.setItem("ownedSkins",  JSON.stringify(this.ownedSkins));
      localStorage.setItem("equippedSkin", this.equippedSkin);
    } catch (e) {
      dbg("? Erreur sauvegarde locale PlayerState:", e);
    }
    // Sync Firebase (uniquement si le joueur est connecte : en invite, tout reste local)
    if (window.authUser && typeof savePlayerData === "function") {
      savePlayerData(this.totalScore, this.ownedSkins, this.bonusPoints)
        .catch(e => dbg("? savePlayerData:", e));
    }
  }

  // ? Sync depuis Firebase au dmarrage
  async syncFromFirebase() {
    try {
      if (typeof loadPlayerData !== "function") return;
      const data = await loadPlayerData();
      if (!data) return;
      // On prend le MAX pour ne pas perdre de points
      if (data.totalScore > this.totalScore) {
        this.totalScore = data.totalScore;
        localStorage.setItem("totalScore", String(this.totalScore));
        dbg("? Score sync Firebase:", this.totalScore);
      }
      if (data.bonusPoints > this.bonusPoints) {
        this.bonusPoints = data.bonusPoints;
        localStorage.setItem("bonusPoints", String(this.bonusPoints));
      }
      // Fusionner les skins
      let changed = false;
      (data.ownedSkins || []).forEach(id => {
        if (!this.ownedSkins.includes(id)) {
          this.ownedSkins.push(id);
          changed = true;
        }
      });
      if (changed) {
        localStorage.setItem("ownedSkins", JSON.stringify(this.ownedSkins));
        dbg("? Skins sync Firebase:", this.ownedSkins);
      }
    } catch (e) {
      dbg("? syncFromFirebase:", e);
    }
  }

  addScore(score) {
    this.totalScore += score;
    this.save();
  }

  addBonus(points) {
    this.bonusPoints += Math.max(0, Math.round(points) || 0);
    this.save();
  }

  // Points utilisables pour debloquer les skins
  skinPoints() {
    return this.totalScore + this.bonusPoints;
  }

  ownSkin(id) {
    if (!this.ownedSkins.includes(id)) {
      this.ownedSkins.push(id);
      this.save();
    }
  }

  equipSkin(id) {
    if (this.ownedSkins.includes(id)) {
      this.equippedSkin = id;
      this.save();
      return true;
    }
    return false;
  }
}

/* =======================
   GAME STATE
   ======================= */

class GameState {
  constructor(canvas, spermImage) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.spermImg = spermImage;

    /* ---------- SPRITE ---------- */
    this.frameW = GAME_CONFIG.FRAME_SIZE;
    this.frameH = GAME_CONFIG.FRAME_SIZE;
    this.frames = GAME_CONFIG.DEFAULT_FRAMES;
    this.frame = 0;

    /* ---------- GAME ---------- */
    this.run = false;
    this.timeLeft = 0;
    this.timer = null;
    this.shakeForce = 0;
    this.lastLevelPlayed = 15;

    /* ---------- SPERM ---------- */
    this.sperm = {
      x: 0,
      y: 0,
      vy: 0,
      dist: 0,
      angle: 0,
      amp: GAME_CONFIG.SPERM_AMPLITUDE
    };

    this.resize();
  }

  /* =======================
     RESIZE
     ======================= */

  resize() {
    // Dessin a la resolution reelle de l'ecran (net), coordonnees en pixels CSS
    const dpr = Math.min(window.devicePixelRatio || 1, GAME_CONFIG.MAX_PIXEL_RATIO || 3);
    this.W = window.innerWidth;
    this.H = window.innerHeight;
    this.canvas.width = Math.round(this.W * dpr);
    this.canvas.height = Math.round(this.H * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    this.ctx.imageSmoothingEnabled = true;
    this.ctx.imageSmoothingQuality = "high";

    if (!this.run) {
      this.sperm.x = this.W / 2;
      this.sperm.y = this.H * 0.75;
    }
  }

  /* =======================
     RESET / START
     ======================= */

  reset(duration) {
    this.lastLevelPlayed = duration;

    this.sperm.x = this.W / 2;
    this.sperm.y = this.H * 0.75;
    this.sperm.vy = 0;
    this.sperm.dist = 0;
    this.sperm.angle = 0;
    this.sperm.amp = GAME_CONFIG.SPERM_AMPLITUDE;

    this.shakeForce = 0;
    this._shakeHold = 0;
    this._shakeVal = 0;

    this.timeLeft = duration;
    this.run = true;

    if (this.timer) clearInterval(this.timer);
    this.timer = setInterval(() => {
      this.timeLeft--;
      if (this.timeLeft <= 0) {
        // ? Nettoyer le timer AVANT d'appeler stop()
        clearInterval(this.timer);
        this.timer = null;
        if (window.game) window.game.stop();
      }
    }, 1000);
  }

  stop() {
    this.run = false;
    if (this.timer) clearInterval(this.timer);
  }

  /* =======================
     UPDATE (PHYSIQUE + SCORE)
     ======================= */

  update(dt) {
    if (!this.run) return;

    // Pas de temps en "images a 60 Hz" : la physique ne depend plus de la frequence
    // de l'ecran (60, 90 ou 120 Hz). Plafonne pour eviter un saut apres une pause.
    const step = (typeof dt === "number" && dt > 0) ? dt : 1 / 60;
    const f = Math.min(step * 60, 3);

    const halfH = this.frameH / 2;

    /* ---------- SHAKE / VITESSE ---------- */
    // Une secousse captee "tient" 1/60 s : meme effet quelle que soit la frequence d'affichage
    if (this.shakeForce > 0) {
      this._shakeVal = Math.min(this.shakeForce / GAME_CONFIG.SHAKE_DIVISOR, GAME_CONFIG.MAX_SPEED);
      this._shakeHold = 1;
      this.shakeForce = 0;
    }
    if (this._shakeHold > 0) {
      this.sperm.vy = Math.max(this.sperm.vy, this._shakeVal);
      this._shakeHold -= f;
    } else {
      this.sperm.vy *= Math.pow(GAME_CONFIG.VELOCITY_DAMPING, f);
    }

    /* ---------- SCORE (INDEPENDANT DE L'ECRAN) ---------- */
    if (this.sperm.vy > 0) {
      this.sperm.dist += this.sperm.vy * f;
    }

    /* ---------- MOUVEMENT VERTICAL VISUEL ---------- */
    // La hauteur a l'ecran montre la progression vers le score maximum du mode :
    // en bas au depart, tout en haut seulement pour une partie parfaite.
    const maxDist = GAME_CONFIG.MAX_SPEED * 60 * (this.lastLevelPlayed || 15);
    const startY = this.H * 0.75;
    const topY = halfH;
    this.sperm.y = startY - Math.min(1, this.sperm.dist / maxDist) * (startY - topY);

    /* ---------- ONDULATION HORIZONTALE ---------- */
    this.sperm.angle += GAME_CONFIG.SPERM_WAVE_SPEED * f;
    this.sperm.amp *= Math.pow(0.995, f); // micro amortissement continu

    this.sperm.x =
      this.W / 2 + Math.sin(this.sperm.angle) * this.sperm.amp;

    /* ---------- ANIMATION SPRITE ---------- */
    this.frame =
      (this.frame + GAME_CONFIG.FRAME_ANIMATION_SPEED * f) %
      Math.max(this.frames, 1);
  }

  /* =======================
     SPRITE SETTINGS
     ======================= */

  updateSpriteProperties(frameW, frameH, frames) {
    this.frameW = frameW || GAME_CONFIG.FRAME_SIZE;
    this.frameH = frameH || GAME_CONFIG.FRAME_SIZE;
    this.frames = frames || GAME_CONFIG.DEFAULT_FRAMES;
  }

  getFinalScore() {
    const caps = GAME_CONFIG.SCORE_CAPS || {};
    const cap = caps[this.lastLevelPlayed] || Infinity;
    return Math.min(Math.round(this.sperm.dist), cap);
  }
}