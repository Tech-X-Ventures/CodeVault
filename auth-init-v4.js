/* Tech-X-Ventures account sign-in for CodeVault.
   One account works in PrepPilot, Pocket, Family Health, CodeVault
   and DevDeck. Sign in with Google, with GitHub (login only; no
   repository access), or with a 6-digit code sent to your email.
   Signing in is optional: guest mode keeps every feature and all
   existing data on this device exactly as before, and needs no
   phone number. An account does: a phone number is required,
   checked before an email code is sent and collected after
   Google or GitHub sign-in when the account has none saved yet. */
(function () {
  "use strict";
  // Session-only guest: sign-in shows first on every fresh open; guest choice lasts only this session.
  var GUEST_KEY = "techx.guest.codevault.session";
  try { localStorage.removeItem("techx.guest.codevault.v2"); localStorage.removeItem("techx.guest.codevault"); } catch (e) {}
  var CODEVAULT_URL = "https://tech-x-ventures.github.io/CodeVault/";
  var auth = TechXAuth.create({
    projectUrl: "https://bsszivjcccknkutkeoau.supabase.co",
    publishableKey: "sb_publishable_nai9TbGZrLz_az-K4Xc2bA_h_FGR1Oh"
  });

  var statusEl = document.getElementById("techxAccountStatus");
  var buttonEl = document.getElementById("techxAccountBtn");
  var currentSession = null;

  function render(session) {
    currentSession = session || null;
    var user = (currentSession && currentSession.user) || {};
    var email = user.email || null;
    // Name alone still identifies the account if a provider
    // returns no email address.
    var label = user.name && email
      ? user.name + " (" + email + ")"
      : user.name || email;
    if (statusEl) {
      statusEl.textContent = statusEl.getAttribute("data-account-short")
        ? (label || "Guest")
        : label
        ? "Signed in as " + label
        : "You are using CodeVault as a guest. Your data stays on this device.";
    }
    if (buttonEl) {
      buttonEl.textContent = user.id ? "Sign out" : "Sign in";
      buttonEl.title = label
        ? "Signed in as " + label
        : "Sign in with your Tech-X-Ventures account";
    }
  }

  // Remember whose profile details are saved on this device, so a
  // different account signing in later never inherits or uploads
  // the previous account's name or phone. A Google/GitHub profile name
  // replaces the saved name; a phone saved for someone else is
  // dropped rather than carried into the new account.
  function rememberProfile(session) {
    var user = (session && session.user) || {};
    if (!user.id) return;
    try {
      var previous = localStorage.getItem("techx.profile.owner");
      // A number just typed into the email form belongs to the
      // account signing in with that email, even on a shared
      // device where a different account was used before.
      var phoneEmail = (localStorage.getItem("techx.profile.phoneEmail") || "")
        .toLowerCase();
      var enteredForThisAccount = !!phoneEmail && !!user.email &&
        phoneEmail === String(user.email).toLowerCase();
      localStorage.removeItem("techx.profile.phoneEmail");
      if (previous && previous !== user.id && !enteredForThisAccount) {
        localStorage.removeItem("techx.profile.phone");
        if (!user.name) localStorage.removeItem("techx.profile.name");
      }
      if (user.name) localStorage.setItem("techx.profile.name", user.name);
      localStorage.setItem("techx.profile.owner", user.id);
    } catch (e) {}
  }

  function startAccountSync(session) {
    rememberProfile(session);
    auth.syncProfile("codevault"); // account profile, fire-and-forget
    auth.startDataSync("codevault"); // app data sync, isolation-guarded
  }

  // Phone gate: a signed-in account enters the workspace and starts
  // syncing only once a valid phone number is saved for it. After
  // Google/GitHub sign-in (or a returning session from before the number
  // was required) with no number saved, the phone step blocks the
  // app until the number is saved; signing out returns to guest
  // mode, which needs no phone number. An account that already has
  // a number saved sees no extra step.
  var phoneGatePendingFor = null;
  var enteredFor = null;

  function signOutToGuest() {
    phoneGatePendingFor = null;
    enteredFor = null;
    auth.signOut().then(function () {
      // Sign-in page shows again after sign out.
      try { sessionStorage.removeItem(GUEST_KEY); } catch (e) {}
      render(null);
      login.open(); // sign-in page shows again after sign out
    });
  }

  function enterWorkspace(session) {
    var user = (session && session.user) || {};
    if (!user.id) { render(session); return; }
    rememberProfile(session);
    render(session);
    if (enteredFor === user.id || phoneGatePendingFor === user.id) return;
    phoneGatePendingFor = user.id;
    auth.ensurePhoneRequirement(function (submitPhone) {
      return new Promise(function (resolve) {
        login.openPhoneGate({
          onSubmit: submitPhone,
          onComplete: function () { resolve(true); },
          onSignOut: function () { resolve(false); }
        });
      });
    }, "codevault").then(function (hasPhone) {
      if (phoneGatePendingFor === user.id) phoneGatePendingFor = null;
      if (!hasPhone) { signOutToGuest(); return; }
      enteredFor = user.id;
      try { sessionStorage.removeItem(GUEST_KEY); } catch (e) {}
      startAccountSync(session);
    });
  }

  var login = TechXAuthUI.create({
    auth: auth,
    theme: "codevault",
    mode: "auto",
    appName: "CodeVault",
    logoText: "</>",
    tagline: "Developer Snippet Vault",
    allowGuest: true,
    onGoogle: function () {
      if (!auth.signInWithGoogle) return false;
      auth.signInWithGoogle(CODEVAULT_URL);
      return true;
    },
    onGitHub: function () {
      if (!auth.signInWithGitHub) return false;
      auth.signInWithGitHub(CODEVAULT_URL);
      return true;
    },
    onSuccess: function (session) {
      // The email form already required and saved the phone number;
      // enterWorkspace still checks before syncing.
      enterWorkspace(session);
    },
    onGuest: function () {
      try { sessionStorage.setItem(GUEST_KEY, "1"); } catch (e) {}
      render(null);
    }
  });

  if (buttonEl) {
    buttonEl.addEventListener("click", function () {
      if (currentSession) {
        signOutToGuest();
      } else {
        login.open();
      }
    });
  }

  auth.onAuthChange(function (session) { render(session); });

  function stripOAuthHash() {
    try {
      history.replaceState(null, "",
        location.pathname + location.search);
    } catch (e) {}
  }

  // Never lock anyone out: a stored session (even one due for
  // refresh) or a previous guest choice goes straight into the app.
  function normalStart() {
    var stored = null;
    try { stored = auth.getSession(); } catch (e) {}
    var guest = false;
    try { guest = !!sessionStorage.getItem(GUEST_KEY); } catch (e) {}
    render(stored);
    if (!stored && !guest) login.open();
    document.body.classList.remove('techx-booting'); var _b=document.getElementById('techx-boot'); if(_b)_b.remove(); // techxBootDone: reveal only after auth decision
    auth.getValidSession().then(function (session) {
      if (session) enterWorkspace(session);
    });
  }

  // Returning from Google or GitHub sign-in: consume the session from the URL
  // hash before deciding whether to show the login screen, so the
  // login screen never flashes over a completed sign-in. A new
  // account starts fresh: startDataSync's isolation guard clears a
  // previous account's CodeVault data instead of uploading it, and
  // only this account's own saved snippets are restored.
  var hash = "";
  try { hash = location.hash || ""; } catch (e) {}
  var isOAuthReturn = /(?:^#|&)access_token=/.test(hash) ||
    /(?:^#|&)error(?:_description)?=/.test(hash);
  if (isOAuthReturn && auth.consumeOAuthReturn) {
    auth.consumeOAuthReturn().then(function (result) {
      stripOAuthHash();
      if (result && result.session) {
        if (result.session.user && result.session.user.id) {
          // Phone gate first: no workspace or sync until the
          // account has a phone number saved.
          enterWorkspace(result.session);
        } else {
          // Session arrived but account details could not be read:
          // refresh once to fill them in before the phone check.
          auth.refreshSession().then(function (session) {
            enterWorkspace(session);
          }, function () {
            render(result.session);
          });
        }
        return;
      }
      render(null);
      var provider = result && result.intent === "github-login"
        ? "GitHub" : result && result.intent === "google-login"
        ? "Google" : "Sign-in";
      login.open(
        provider + (provider === "Sign-in" ? " did" : " sign-in did") +
        " not complete. Please try again, " +
        "or sign in with the 6-digit code we email you.");
    }, function () {
      stripOAuthHash();
      render(null);
      login.open(
        "Sign-in did not complete. Please try again, " +
        "or sign in with the 6-digit code we email you.");
    });
  } else {
    normalStart();
  }
})();
