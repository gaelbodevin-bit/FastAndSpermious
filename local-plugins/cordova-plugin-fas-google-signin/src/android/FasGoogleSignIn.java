package com.bluecell.signin;

import android.app.Activity;
import android.os.CancellationSignal;
import android.util.Log;

import androidx.core.content.ContextCompat;
import androidx.credentials.ClearCredentialStateRequest;
import androidx.credentials.Credential;
import androidx.credentials.CredentialManager;
import androidx.credentials.CredentialManagerCallback;
import androidx.credentials.CredentialOption;
import androidx.credentials.CustomCredential;
import androidx.credentials.GetCredentialRequest;
import androidx.credentials.GetCredentialResponse;
import androidx.credentials.exceptions.ClearCredentialException;
import androidx.credentials.exceptions.GetCredentialCancellationException;
import androidx.credentials.exceptions.GetCredentialException;
import androidx.credentials.exceptions.NoCredentialException;

import com.google.android.libraries.identity.googleid.GetGoogleIdOption;
import com.google.android.libraries.identity.googleid.GetSignInWithGoogleOption;
import com.google.android.libraries.identity.googleid.GoogleIdTokenCredential;

import org.apache.cordova.CallbackContext;
import org.apache.cordova.CordovaPlugin;
import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

/** Connexion Google via Credential Manager : renvoie un jeton d'identite pour Firebase Auth. */
public class FasGoogleSignIn extends CordovaPlugin {

    private static final String TAG = "FasGoogleSignIn";

    @Override
    public boolean execute(String action, JSONArray args, final CallbackContext cb) throws JSONException {
        if ("signIn".equals(action)) {
            final String clientId = args.getString(0);
            // Bouton "Se connecter avec Google" : fenetre de choix du compte.
            // Si le telephone ne la propose pas, on retente avec la liste des comptes.
            request(new GetSignInWithGoogleOption.Builder(clientId).build(),
                    accountList(clientId, false), cb);
            return true;
        }
        if ("silentSignIn".equals(action)) {
            request(accountList(args.getString(0), true), null, cb);
            return true;
        }
        if ("signOut".equals(action)) {
            signOut(cb);
            return true;
        }
        return false;
    }

    private static CredentialOption accountList(String clientId, boolean alreadyAuthorized) {
        return new GetGoogleIdOption.Builder()
                .setServerClientId(clientId)
                .setFilterByAuthorizedAccounts(alreadyAuthorized)
                .setAutoSelectEnabled(alreadyAuthorized)
                .build();
    }

    private void request(final CredentialOption option, final CredentialOption fallback, final CallbackContext cb) {
        final Activity activity = cordova.getActivity();
        activity.runOnUiThread(new Runnable() {
            @Override
            public void run() {
                try {
                    GetCredentialRequest req = new GetCredentialRequest.Builder()
                            .addCredentialOption(option)
                            .build();
                    CredentialManager.create(activity).getCredentialAsync(
                            activity, req, new CancellationSignal(), ContextCompat.getMainExecutor(activity),
                            new CredentialManagerCallback<GetCredentialResponse, GetCredentialException>() {
                                @Override
                                public void onResult(GetCredentialResponse response) {
                                    deliver(response.getCredential(), cb);
                                }

                                @Override
                                public void onError(GetCredentialException e) {
                                    if (e instanceof GetCredentialCancellationException) {
                                        fail(cb, "CANCELED", e);
                                    } else if (fallback != null) {
                                        Log.w(TAG, "Nouvel essai avec la liste des comptes : " + e.getMessage());
                                        request(fallback, null, cb);
                                    } else {
                                        fail(cb, e instanceof NoCredentialException ? "NO_ACCOUNT" : "ERROR", e);
                                    }
                                }
                            });
                } catch (Exception e) {
                    fail(cb, "ERROR", e);
                }
            }
        });
    }

    private void deliver(Credential credential, CallbackContext cb) {
        try {
            if (!(credential instanceof CustomCredential)) {
                throw new IllegalStateException("Type de compte inattendu : " + credential.getType());
            }
            GoogleIdTokenCredential google = GoogleIdTokenCredential.createFrom(credential.getData());
            JSONObject out = new JSONObject();
            out.put("idToken", google.getIdToken());
            out.put("email", google.getId());
            out.put("displayName", google.getDisplayName());
            cb.success(out);
        } catch (Exception e) {
            fail(cb, "ERROR", e);
        }
    }

    private void signOut(final CallbackContext cb) {
        final Activity activity = cordova.getActivity();
        activity.runOnUiThread(new Runnable() {
            @Override
            public void run() {
                try {
                    CredentialManager.create(activity).clearCredentialStateAsync(
                            new ClearCredentialStateRequest(), new CancellationSignal(),
                            ContextCompat.getMainExecutor(activity),
                            new CredentialManagerCallback<Void, ClearCredentialException>() {
                                @Override
                                public void onResult(Void unused) {
                                    cb.success();
                                }

                                @Override
                                public void onError(ClearCredentialException e) {
                                    fail(cb, "ERROR", e);
                                }
                            });
                } catch (Exception e) {
                    fail(cb, "ERROR", e);
                }
            }
        });
    }

    private static void fail(CallbackContext cb, String code, Exception e) {
        Log.w(TAG, code + " : " + e.getMessage(), e);
        JSONObject out = new JSONObject();
        try {
            out.put("code", code);
            out.put("message", e.getMessage() == null ? e.getClass().getSimpleName() : e.getMessage());
        } catch (JSONException ignored) {
        }
        cb.error(out);
    }
}
