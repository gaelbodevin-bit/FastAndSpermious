dbg("✓ LeaderboardManager chargé");

/* ===========================================================
   LEADERBOARD MANAGER
   - Une ligne par joueur et par mode : leaderboards/{level}/{uid}
     = son MEILLEUR score (les règles Firebase n'autorisent chaque
     joueur à écrire que sa propre ligne, avec un score plafonné).
   - Classement total : leaderboard_total/{uid}
   - Les anciennes entrées (clés "push" d'avant la v1.1.7) restent
     lisibles : elles sont dédoublonnées par joueur à l'affichage.
   =========================================================== */

class LeaderboardManager {
  constructor() {
    if (!window.firebaseDB || !firebase.auth) {
      dbg("⚠️ Firebase non prêt dans LeaderboardManager");
      return;
    }

    this.db   = window.firebaseDB;
    this.auth = firebase.auth();
  }

  /* -------------------------------------------------------
     Utilitaires
  ------------------------------------------------------- */
  _level(level) {
    const lvl = Number(level);
    if (![15, 30, 60].includes(lvl)) throw new Error("Niveau invalide : " + level);
    return lvl;
  }

  _cap(lvl) {
    const caps = (GAME_CONFIG && GAME_CONFIG.SCORE_CAPS) || {};
    return caps[lvl] || Infinity;
  }

  _name(playerName) {
    const n = (typeof sanitizePlayerName === "function") ? sanitizePlayerName(playerName) : String(playerName || "").slice(0, 20);
    return n || "Anonyme";
  }

  _timestamp() {
    try {
      if (firebase.database && firebase.database.ServerValue) return firebase.database.ServerValue.TIMESTAMP;
    } catch (e) {}
    return Date.now();
  }

  // Liste brute -> meilleur score par joueur, trié du plus haut au plus bas
  _dedupe(raw) {
    const best = {};
    Object.entries(raw || {}).forEach(([key, v]) => {
      if (!v) return;
      const uid = v.uid || key;
      const score = Number(v.score || 0);
      if (!best[uid] || score > best[uid].score) {
        best[uid] = { uid, name: String(v.name || "?"), score, ts: v.ts || 0 };
      }
    });
    return Object.values(best).sort((a, b) => b.score - a.score);
  }

  /* -------------------------------------------------------
     SAVE SCORE : enregistre le score s'il bat le record du joueur.
     Retour : { ok, saved, best, rank (1-10 ou null), top10Score, newRecord }
  ------------------------------------------------------- */
  async saveScore(playerName, score, level) {
    try {
      const lvl = this._level(level);
      const user = this.auth.currentUser;
      if (!user) throw new Error("Utilisateur non authentifié");

      const value = Math.max(0, Math.min(Math.round(Number(score) || 0), this._cap(lvl)));
      const name  = this._name(playerName);

      // Classement actuel (top 10 dédoublonné) + record du joueur
      const [topSnap, mineSnap] = await Promise.all([
        this.db.ref(`leaderboards/${lvl}`).orderByChild("score").limitToLast(30).once("value"),
        this.db.ref(`leaderboards/${lvl}/${user.uid}`).once("value"),
      ]);
      const others = this._dedupe(topSnap.val()).filter((e) => e.uid !== user.uid);
      const prev = mineSnap.exists() ? Number((mineSnap.val() || {}).score || 0) : -1;

      const best = Math.max(prev, value);
      const top1 = others.length ? others[0].score : 0;
      const rankOf = (s) => {
        const r = others.filter((e) => e.score > s).length + 1;
        return r <= 10 ? r : null;
      };
      const top10Score = others.length >= 10 ? others[9].score : null;

      if (value <= prev) {
        return { ok: true, saved: false, best, rank: rankOf(best), top10Score, newRecord: false };
      }

      await this.db.ref(`leaderboards/${lvl}/${user.uid}`).set({
        name,
        score: value,
        uid:   user.uid,
        ts:    this._timestamp(),
      });

      dbg("✓ Score enregistré :", lvl, value);
      return { ok: true, saved: true, best: value, rank: rankOf(value), top10Score, newRecord: value > top1 };

    } catch (err) {
      dbg("❌ saveScore :", err);
      return { ok: false, err: (err && err.message) || String(err) };
    }
  }

  /* -------------------------------------------------------
     À la connexion : envoie les records perso joués en invité
     (meilleur score local par mode) s'ils battent ceux du compte.
  ------------------------------------------------------- */
  async syncLocalBests(playerName) {
    for (const lvl of [15, 30, 60]) {
      let local = 0;
      try { local = parseInt(localStorage.getItem("best_" + lvl) || "0", 10) || 0; } catch (e) {}
      if (local > 0) await this.saveScore(playerName, local, lvl);
    }
  }

  /* -------------------------------------------------------
     Changement de pseudo : met à jour les lignes du joueur
  ------------------------------------------------------- */
  async renamePlayer(playerName) {
    const user = this.auth && this.auth.currentUser;
    if (!user) return;
    const name = this._name(playerName);
    const paths = [15, 30, 60].map((l) => `leaderboards/${l}/${user.uid}`).concat([`leaderboard_total/${user.uid}`]);
    await Promise.all(paths.map(async (path) => {
      try {
        const snap = await this.db.ref(path).once("value");
        if (snap.exists()) await this.db.ref(path + "/name").set(name);
      } catch (e) {
        dbg("⚠️ renamePlayer :", path, e && e.message);
      }
    }));
  }

  /* -------------------------------------------------------
     LOAD TOP SCORES : meilleurs joueurs du mode
  ------------------------------------------------------- */
  async loadTopScores(level, limit = 10) {
    try {
      const lvl = this._level(level);
      const snap = await this.db
        .ref(`leaderboards/${lvl}`)
        .orderByChild("score")
        .limitToLast(Math.max(limit * 3, 30))
        .once("value");
      return this._dedupe(snap.val()).slice(0, limit);
    } catch (err) {
      dbg("Erreur loadTopScores :", err);
      return [];
    }
  }

  /* -------------------------------------------------------
     SAVE TOTAL SCORE : score cumulé du joueur
  ------------------------------------------------------- */
  async saveTotalScore(playerName, totalScore) {
    try {
      const user = this.auth.currentUser;
      if (!user) return;

      await this.db.ref(`leaderboard_total/${user.uid}`).set({
        name:  this._name(playerName),
        score: Math.max(0, Math.round(Number(totalScore) || 0)),
        ts:    this._timestamp(),
      });
      dbg("Total score sauvegardé :", totalScore);
    } catch (err) {
      dbg("Erreur saveTotalScore :", err);
    }
  }

  /* -------------------------------------------------------
     LOAD TOTAL LEADERBOARD
  ------------------------------------------------------- */
  async loadTotalLeaderboard(limit = 100) {
    try {
      const snap = await this.db
        .ref("leaderboard_total")
        .orderByChild("score")
        .limitToLast(limit)
        .once("value");
      return this._dedupe(snap.val());
    } catch (err) {
      dbg("Erreur loadTotalLeaderboard :", err);
      return [];
    }
  }
}
