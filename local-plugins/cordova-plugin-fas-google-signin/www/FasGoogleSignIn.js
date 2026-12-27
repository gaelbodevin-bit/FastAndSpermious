/* Connexion Google (Android Credential Manager)
   - signIn({ webClientId })       : fenetre de choix du compte
   - silentSignIn({ webClientId }) : reconnexion avec un compte deja autorise
   - signOut()                     : oublie le compte sur cet appareil
   Reponse : { idToken, email, displayName }
   Erreur  : { code: "CANCELED" | "NO_ACCOUNT" | "ERROR", message } */
var exec = require("cordova/exec");

function call(action, args) {
  return new Promise(function (resolve, reject) {
    exec(resolve, reject, "FasGoogleSignIn", action, args || []);
  });
}

module.exports = {
  signIn: function (opts) { return call("signIn", [opts.webClientId]); },
  silentSignIn: function (opts) { return call("silentSignIn", [opts.webClientId]); },
  signOut: function () { return call("signOut"); }
};
