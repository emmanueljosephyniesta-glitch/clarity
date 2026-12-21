/* Clarity cloud sync: Google sign-in + Firestore, exposed as window.ClarityCloud.
   Classic script (not a module) so it is ready before the app boots; the Firebase SDK
   is loaded on demand with dynamic import(). Data lives under users/{uid}/... */
(function () {
  var V = "10.14.1", B = "https://www.gstatic.com/firebasejs/" + V + "/";
  var cfg = window.CLARITY_FIREBASE || {};
  var configured = !!(cfg.apiKey && cfg.projectId && !/PASTE|YOUR/i.test(cfg.apiKey + cfg.projectId));

  function gate(onClick) {
    var g = document.createElement("div"); g.className = "gate"; g.setAttribute("role", "dialog"); g.setAttribute("aria-label", "Sign in");
    g.innerHTML = '<div class="gate-card"><svg viewBox="0 0 64 64" aria-hidden="true"><use href="#clarity-icon"/></svg>' +
      '<h1>Clarity</h1><p>Sign in to see the same checklist on every device.</p>' +
      '<button class="btn primary" type="button">Continue with Google</button><p class="gate-err" role="alert"></p></div>';
    var btn = g.querySelector("button"), err = g.querySelector(".gate-err");
    btn.addEventListener("click", function () { err.textContent = ""; btn.disabled = true; onClick().catch(function (e) { err.textContent = e && e.message ? e.message : "Sign-in failed."; }).then(function () { btn.disabled = false; }); });
    document.body.appendChild(g); btn.focus();
    return { el: g, error: function (m) { err.textContent = m; } };
  }

  async function start() {
    var mods = await Promise.all([import(B + "firebase-app.js"), import(B + "firebase-auth.js"), import(B + "firebase-firestore.js")]);
    var App = mods[0], A = mods[1], F = mods[2];
    var app = App.initializeApp(cfg), auth = A.getAuth(app), fs;
    try { fs = F.initializeFirestore(app, { localCache: F.persistentLocalCache({ tabManager: F.persistentMultipleTabManager() }) }); }
    catch (e) { fs = F.getFirestore(app); }

    var signIn = async function () {
      var provider = new A.GoogleAuthProvider(); provider.setCustomParameters({ prompt: "select_account" });
      try { await A.signInWithPopup(auth, provider); }
      catch (e) {
        if (e && (e.code === "auth/popup-blocked" || e.code === "auth/operation-not-supported-in-this-environment")) { await A.signInWithRedirect(auth, provider); return; }
        if (e && (e.code === "auth/popup-closed-by-user" || e.code === "auth/cancelled-popup-request")) return;
        if (e && e.code === "auth/unauthorized-domain") throw new Error("This website isn't allowed to sign in yet. Add it under Firebase → Authentication → Settings → Authorized domains.");
        throw e;
      }
    };
    A.getRedirectResult(auth).catch(function () {});

    var user = await new Promise(function (resolve) {
      var g = null, done = false;
      A.onAuthStateChanged(auth, function (u) {
        if (u && !done) { done = true; if (g) g.el.remove(); resolve(u); }
        else if (!u && !done && !g) g = gate(signIn);
      });
    });

    var scope = function (name) { return F.collection(fs, "users", user.uid, name); };

    // One-time starter data: if seed-data.js exists and this account has never been seeded and has no lists,
    // copy the seed in, then record that it happened (settings/seeded) so it never runs again.
    var loadSeed = function () {
      return new Promise(function (resolve) {
        var el = document.createElement("script"); el.src = "seed-data.js";
        el.onload = function () { resolve(window.CLARITY_SEED || null); }; el.onerror = function () { resolve(null); };
        document.head.appendChild(el);
      });
    };
    try {
      var flag = F.doc(fs, "users", user.uid, "settings", "seeded");
      var seen = await F.getDoc(flag);
      if (!seen.exists()) {
        var any = await F.getDocs(F.query(scope("lists"), F.limit(1)));
        var wrote = 0;
        if (any.empty) {
          var seed = await loadSeed();
          if (seed) {
            var ops = [];
            ["lists", "tasks", "log"].forEach(function (name) {
              (Array.isArray(seed[name]) ? seed[name] : []).forEach(function (d) {
                if (!d || typeof d.id !== "string") return;
                var data = JSON.parse(JSON.stringify(d)); delete data.id;
                ops.push([F.doc(scope(name), d.id), data]);
              });
            });
            if (seed.targets) ops.push([F.doc(scope("settings"), "targets"), seed.targets]);
            for (var i = 0; i < ops.length; i += 400) {
              var b = F.writeBatch(fs);
              ops.slice(i, i + 400).forEach(function (o) { b.set(o[0], o[1]); });
              await b.commit();
            }
            wrote = ops.length;
          }
        }
        await F.setDoc(flag, { at: Date.now(), wrote: wrote });
      }
    } catch (e) { console.error("seed skipped", e); }
    var clean = function (d) { return JSON.parse(JSON.stringify(d)); }; // Firestore rejects undefined
    var docApi = function (ref) {
      return {
        set: function (d) { return F.setDoc(ref, clean(d)); },
        delete: function () { return F.deleteDoc(ref); },
        onSnapshot: function (ok, err) { return F.onSnapshot(ref, function (s) { ok({ exists: s.exists(), data: function () { return s.data(); }, metadata: s.metadata }); }, err); },
      };
    };
    var db = { collection: function (name) { var c = scope(name); return { onSnapshot: function (ok, err) { return F.onSnapshot(c, ok, err); }, doc: function (id) { return docApi(F.doc(c, id)); } }; } };
    return { db: db, user: { email: user.email || user.displayName || "your account", uid: user.uid }, signOut: function () { return A.signOut(auth); } };
  }
  window.ClarityCloud = { configured: configured, start: start };
})();
