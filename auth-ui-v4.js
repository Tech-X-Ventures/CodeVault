/*
 * Tech-X-Ventures shared login UI (email code + Google + GitHub).
 * Reel-pattern state machine, recreated in each app's own branding:
 *   welcome -> sending -> check your email (6 boxes, resend countdown)
 *   -> checking (boxes morph into a rotating petal ring)
 *   -> error (red borders, clear, refocus) / success seal -> app.
 *
 * Vanilla JS, plain <script> tag, works from file:// (Android WebView)
 * and on github.io. Pure English UI, no emoji.
 *
 * Usage:
 *   var login = TechXAuthUI.create({
 *     auth: auth,                    // TechXAuth instance (or compatible)
 *     theme: "preppilot",            // preppilot | pocket | family | codevault
 *     mode: "auto",                  // auto | light | dark (see below)
 *     appName: "PrepPilot",
 *     logoText: "P",                 // initial/mark shown in the logo square
 *     tagline: "Your AI Study Copilot",
 *     allowGuest: true,
 *     onGoogle: function () {},     // optional: shows Continue with Google
 *     onGitHub: function () {},     // optional: shows Continue with GitHub
 *     onSuccess: function (session) {},
 *     onGuest: function () {}
 *   });
 *   login.open();
 *
 * A phone number is required for every account. The email form
 * validates it before any code is sent, and after Google/GitHub sign-in
 * login.openPhoneGate({ onSubmit, onComplete, onSignOut }) collects
 * it when the account has none saved yet. Guest use needs no phone.
 */
(function (global) {
  "use strict";

  var ENVELOPE_SVG =
    '<svg viewBox="0 0 64 64" aria-hidden="true">' +
    '<rect x="4" y="14" width="56" height="38" rx="6" fill="none" ' +
    'stroke="currentColor" stroke-width="4"/>' +
    '<path d="M6 18 L32 38 L58 18" fill="none" stroke="currentColor" ' +
    'stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>' +
    '<circle cx="50" cy="44" r="9" fill="currentColor"/>' +
    '<path d="M46 44 l3 3 l5 -6" fill="none" stroke="#fff" stroke-width="2.6" ' +
    'stroke-linecap="round" stroke-linejoin="round"/></svg>';

  // Monochrome "G" mark: one currentColor path so the button blends
  // with each app's own palette (CodeVault stays black and white).
  var GOOGLE_SVG =
    '<svg viewBox="0 0 48 48" aria-hidden="true"><path fill="currentColor" d="' +
    'M43.611 20.083H42V20H24v8h11.303c-1.649 4.657-6.08 8-11.303 8-6.627 0-12-5.373-12-12s5.373-12 12-12c3.059 0 5.842 1.154 7.961 3.039l5.657-5.657C34.046 6.053 29.268 4 24 4 12.955 4 4 12.955 4 24s8.955 20 20 20 20-8.955 20-20c0-1.341-.138-2.65-.389-3.917z' +
    '"/></svg>';

  // Monochrome GitHub mark: currentColor only, so the button
  // blends with each app's own palette (CodeVault stays black
  // and white). Login only; no repository access is requested.
  var GITHUB_SVG =
    '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="' +
    'M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 ' +
    '0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7' +
    'c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998' +
    '.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22' +
    '-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405' +
    ' 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22' +
    ' 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286' +
    ' 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12' +
    '"/></svg>';

  var SEAL_SVG =
    '<svg viewBox="0 0 120 120" aria-hidden="true">' +
    '<circle class="txa-seal-edge" cx="60" cy="60" r="52"/>' +
    '<circle class="txa-seal-disc" cx="60" cy="60" r="46"/>' +
    '<path class="txa-seal-check" d="M40 62 L54 76 L82 46"/></svg>';

  function el(html) {
    var wrap = document.createElement("div");
    wrap.innerHTML = html;
    return wrap.firstElementChild;
  }

  // Same rule as auth-v4.js: an Indian 10-digit mobile number, with
  // or without +91, normalised to +91 followed by the 10 digits.
  function normalizePhone(phone) {
    var raw = String(phone == null ? "" : phone).trim();
    if (!raw || !/^\(?\+?[\d\s\-()]+$/.test(raw)) return null;
    var digits = raw.replace(/\D/g, "");
    if (raw.indexOf("+") !== -1) {
      if (digits.length !== 12 || digits.indexOf("91") !== 0) return null;
      digits = digits.slice(2);
    } else if (digits.length === 12 && digits.indexOf("91") === 0) {
      digits = digits.slice(2);
    } else if (digits.length === 11 && digits.charAt(0) === "0") {
      digits = digits.slice(1);
    }
    if (!/^[6-9]\d{9}$/.test(digits)) return null;
    return "+91" + digits;
  }

  // Required-field check shared by the email form and the phone
  // gate. Returns { ok, phone, error } with a plain-English error.
  function validatePhone(phone) {
    if (!String(phone == null ? "" : phone).trim()) {
      return { ok: false, phone: null,
               error: "Please enter your phone number." };
    }
    var normalized = normalizePhone(phone);
    if (!normalized) {
      return { ok: false, phone: null,
               error: "Enter a valid 10-digit Indian mobile number, " +
                      "with or without +91." };
    }
    return { ok: true, phone: normalized, error: "" };
  }

  function escapeHtml(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;")
      .replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  function create(config) {
    if (!config || !config.auth) {
      throw new Error("TechXAuthUI.create needs { auth, theme, appName, ... }");
    }
    var auth = config.auth;
    var theme = config.theme || "preppilot";
    var appName = config.appName || "Tech-X-Ventures";
    var logoText = config.logoText || appName.charAt(0);
    var tagline = config.tagline || "";
    var allowGuest = config.allowGuest !== false;
    var onGoogle = typeof config.onGoogle === "function"
      ? config.onGoogle : null;
    var onGitHub = typeof config.onGitHub === "function"
      ? config.onGitHub : null;
    var socialText = onGoogle && onGitHub
      ? " Or continue with Google or GitHub."
      : onGoogle ? " Or continue with Google."
      : onGitHub ? " Or continue with GitHub." : "";
    var onSuccess = config.onSuccess || function () {};
    var onGuest = config.onGuest || function () {};
    var reducedMotion = typeof global.matchMedia === "function" &&
      global.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // Mode blending: "auto" follows the app itself — CodeVault's
    // body.dark class, a data-theme/class on <html>, then the system
    // scheme for the apps that follow it (PrepPilot, Family Health).
    // Pocket has no dark mode, so it always stays light.
    var modeOption = config.mode || "auto";
    var SYSTEM_DARK_THEMES = { preppilot: true, family: true };

    function resolveMode() {
      if (theme === "pocket") return "light";
      if (modeOption === "light" || modeOption === "dark") return modeOption;
      var body = document.body;
      var html = document.documentElement;
      if ((body && body.classList.contains("dark")) ||
          html.classList.contains("dark") ||
          html.getAttribute("data-theme") === "dark" ||
          html.getAttribute("data-mode") === "dark") return "dark";
      if (SYSTEM_DARK_THEMES[theme] &&
          typeof global.matchMedia === "function" &&
          global.matchMedia("(prefers-color-scheme: dark)").matches) {
        return "dark";
      }
      return "light";
    }

    function applyMode() {
      root.setAttribute("data-mode", resolveMode());
    }

    var state = "welcome"; // welcome|sending|code|checking|error|success|phone
    var phoneGate = null; // { onSubmit, onComplete, onSignOut }
    var email = "";
    var session = null;
    var resendTimer = null;
    var resendLeft = 0;
    var errorTimer = null;
    var destroyed = false;

    var root = el(
      '<div class="txa" data-theme="' + escapeHtml(theme) + '" data-mode="light" data-state="welcome" ' +
      'role="dialog" aria-modal="true" aria-label="Sign in to ' + escapeHtml(appName) + '" hidden>' +
        '<div class="txa-card">' +
          // Welcome view
          '<section class="txa-view txa-view-welcome">' +
            '<div class="txa-wordmark"><span class="txa-logo" aria-hidden="true"><img src="icon-192.png?v=logo2" alt=""></span><span>' + escapeHtml(appName) + '</span></div>' +
            (tagline ? '<p class="txa-promise">' + escapeHtml(tagline) + '</p>' : '') +
            '<h1 class="txa-title">Log in</h1>' +
            '<p class="txa-subtitle">' +
              
              'Sign in with your Tech-X-Ventures account. ' +
              'We will email you a 6-digit code &mdash; no password needed.' +
              socialText +
              ' A phone number is required for your account.</p>' +
            '<form class="txa-email-form" novalidate>' +
              '<div class="txa-field">' +
                '<input type="text" class="txa-name" placeholder=" " ' +
                'autocomplete="name" autocapitalize="words" ' +
                'spellcheck="false" aria-label="Your name" aria-required="true">' +
                '<label>Your name</label>' +
              '</div>' +
              '<div class="txa-field">' +
                '<input type="tel" class="txa-phone" placeholder=" " ' +
                'autocomplete="off" inputmode="tel" ' +
                'spellcheck="false" aria-label="Phone number" aria-required="true">' +
                '<label>Phone number</label>' +
              '</div>' +
              '<div class="txa-field">' +
                '<input type="email" class="txa-email" placeholder=" " ' +
                'autocomplete="email" inputmode="email" autocapitalize="none" ' +
                'spellcheck="false" aria-label="Email address" aria-required="true">' +
                '<label>Email address</label>' +
              '</div>' +
              '<button type="submit" class="txa-btn txa-continue">Continue</button>' +
              '<p class="txa-form-error" role="alert"></p>' +
            '</form>' +
            ((onGoogle || onGitHub)
              ? '<div class="txa-divider" aria-hidden="true"><span>or</span></div>' +
                (onGoogle
                  ? '<button type="button" class="txa-google-btn">' + GOOGLE_SVG +
                    '<span>Continue with Google</span></button>'
                  : "") +
                (onGitHub
                  ? '<button type="button" class="txa-github-btn">' + GITHUB_SVG +
                    '<span>Continue with GitHub</span></button>'
                  : "")
              : "") +
            (allowGuest
              ? '<button type="button" class="txa-link-btn txa-guest">Continue as guest</button>'
              : "") +
          '</section>' +
          // Phone view: shown after Google/GitHub sign-in when the account
          // has no phone number saved yet. It blocks the workspace
          // until a valid number is saved; signing out is the only
          // way past it without one.
          '<section class="txa-view txa-view-phone" hidden>' +
            '<div class="txa-wordmark"><span class="txa-logo" aria-hidden="true"><img src="icon-192.png?v=logo2" alt=""></span><span>' + escapeHtml(appName) + '</span></div>' +
            '<p class="txa-promise">' + (tagline ? escapeHtml(tagline) : '') + '</p>' +
            '<h1 class="txa-title">Add your phone number</h1>' +
            '<p class="txa-subtitle">A phone number is required for your ' +
              'Tech-X-Ventures account. Enter your 10-digit mobile number ' +
              'to continue to ' + escapeHtml(appName) + '.</p>' +
            '<form class="txa-phone-form" novalidate>' +
              '<div class="txa-field">' +
                '<input type="tel" class="txa-gate-phone" placeholder=" " ' +
                'autocomplete="off" inputmode="tel" ' +
                'spellcheck="false" aria-label="Phone number" aria-required="true">' +
                '<label>Phone number</label>' +
              '</div>' +
              '<button type="submit" class="txa-btn txa-phone-continue">Continue</button>' +
              '<p class="txa-form-error txa-phone-error" role="alert"></p>' +
            '</form>' +
            '<button type="button" class="txa-link-btn txa-phone-signout">Sign out</button>' +
          '</section>' +
          // Code view (code / checking / error / success share the stage)
          '<section class="txa-view txa-view-code" hidden>' +
            '<button type="button" class="txa-back">&larr; Back</button>' +
            '<div style="clear:both"></div>' +
            '<div class="txa-envelope">' + ENVELOPE_SVG + '</div>' +
            '<div class="txa-seal" hidden>' + SEAL_SVG + '</div>' +
            '<h1 class="txa-title txa-code-title">Check your email</h1>' +
            '<p class="txa-subtitle txa-code-subtitle"></p>' +
            '<div class="txa-boxes"><div class="txa-ring"></div></div>' +
            '<div class="txa-spinner" aria-hidden="true"></div>' +
            '<div class="txa-resend"></div>' +
            '<button type="button" class="txa-btn txa-done" hidden>Continue to ' +
              escapeHtml(appName) + '</button>' +
          '</section>' +
          '<p class="txa-visually-hidden txa-live" aria-live="polite"></p>' +
        '</div>' +
      '</div>'
    );

    var welcomeView = root.querySelector(".txa-view-welcome");
    var phoneView = root.querySelector(".txa-view-phone");
    var codeView = root.querySelector(".txa-view-code");
    var emailForm = root.querySelector(".txa-email-form");
    var nameInput = root.querySelector(".txa-name");
    var phoneInput = root.querySelector(".txa-phone");
    var emailInput = root.querySelector(".txa-email");
    var continueBtn = root.querySelector(".txa-continue");
    var formError = root.querySelector(".txa-form-error");
    var phoneForm = root.querySelector(".txa-phone-form");
    var gatePhoneInput = root.querySelector(".txa-gate-phone");
    var phoneContinueBtn = root.querySelector(".txa-phone-continue");
    var phoneError = root.querySelector(".txa-phone-error");
    var phoneSignOutBtn = root.querySelector(".txa-phone-signout");
    var guestBtn = root.querySelector(".txa-guest");
    var googleBtn = root.querySelector(".txa-google-btn");
    var githubBtn = root.querySelector(".txa-github-btn");
    var backBtn = root.querySelector(".txa-back");
    var envelope = root.querySelector(".txa-envelope");
    var seal = root.querySelector(".txa-seal");
    var codeTitle = root.querySelector(".txa-code-title");
    var codeSubtitle = root.querySelector(".txa-code-subtitle");
    var ring = root.querySelector(".txa-ring");
    var resendBox = root.querySelector(".txa-resend");
    var doneBtn = root.querySelector(".txa-done");
    var live = root.querySelector(".txa-live");

    var boxes = [];
    for (var i = 0; i < 6; i++) {
      var box = el(
        '<div class="txa-box" style="--i:' + i + '">' +
          '<span class="txa-box-digit" aria-hidden="true"></span>' +
          '<input type="text" inputmode="numeric" pattern="[0-9]*" ' +
          'autocomplete="' + (i === 0 ? "one-time-code" : "off") + '" ' +
          'maxlength="1" aria-label="Digit ' + (i + 1) + ' of 6">' +
        '</div>'
      );
      ring.appendChild(box);
      boxes.push({
        root: box,
        input: box.querySelector("input"),
        digit: box.querySelector(".txa-box-digit")
      });
    }

    // Name and phone are both required at sign-in (phone made
    // mandatory by Prateek, 26 Dec 2026). Privacy fix (30 Dec 2026):
    // the phone field always opens empty and the number is never
    // saved in local storage or prefilled, so opening an app while
    // signed out can never reveal it. Only the name is remembered.
    var NAME_KEY = "techx.profile.name";
    try {
      if (global.localStorage) {
        global.localStorage.removeItem("techx.profile.phone");
        global.localStorage.removeItem("techx.profile.phoneEmail");
      }
    } catch (e) {}
    var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    function profileStore(key, value) {
      try {
        if (!global.localStorage) return null;
        if (value === undefined) return global.localStorage.getItem(key);
        if (value) global.localStorage.setItem(key, value);
        else global.localStorage.removeItem(key);
      } catch (e) { /* storage blocked: fields still work this session */ }
      return null;
    }

    function prefillProfile() {
      var savedName = profileStore(NAME_KEY);
      if (savedName && !nameInput.value) nameInput.value = savedName;
      // Always empty on open, even if an older version or the
      // browser put a number there.
      phoneInput.value = "";
      gatePhoneInput.value = "";
      try {
        if (global.localStorage) {
          global.localStorage.removeItem("techx.profile.phone");
          global.localStorage.removeItem("techx.profile.phoneEmail");
        }
      } catch (e) {}
    }

    function announce(msg) { live.textContent = msg; }

    function setState(next) {
      state = next;
      root.setAttribute("data-state", next);
    }

    function resetProviderButtons() {
      [[googleBtn, "Continue with Google"],
       [githubBtn, "Continue with GitHub"]].forEach(function (pair) {
        if (!pair[0]) return;
        pair[0].disabled = false;
        var label = pair[0].querySelector("span");
        if (label) label.textContent = pair[1];
      });
    }

    function showWelcome() {
      stopResend();
      clearCode();
      setState("welcome");
      codeView.hidden = true;
      phoneView.hidden = true;
      welcomeView.hidden = false;
      continueBtn.disabled = false;
      continueBtn.textContent = "Continue";
      resetProviderButtons();
    }

    function showPhone() {
      gatePhoneInput.value = "";
      stopResend();
      setState("phone");
      welcomeView.hidden = true;
      codeView.hidden = true;
      phoneView.hidden = false;
      phoneContinueBtn.disabled = false;
      phoneContinueBtn.textContent = "Continue";
      phoneError.textContent = "";
      gatePhoneInput.removeAttribute("aria-invalid");
      announce("Add your phone number to continue.");
      setTimeout(function () { gatePhoneInput.focus(); }, 50);
    }

    function showCode(animateEnvelope) {
      welcomeView.hidden = true;
      phoneView.hidden = true;
      codeView.hidden = false;
      seal.hidden = true;
      envelope.hidden = false;
      doneBtn.hidden = true;
      backBtn.hidden = false;
      codeTitle.textContent = "Check your email";
      codeSubtitle.className = "txa-subtitle txa-code-subtitle";
      codeSubtitle.innerHTML =
        "Enter the code sent to <strong>" + escapeHtml(email) + "</strong>";
      setState("code");
      if (animateEnvelope && !reducedMotion) {
        envelope.classList.remove("txa-envelope-in");
        void envelope.offsetWidth; // restart animation
        envelope.classList.add("txa-envelope-in");
      }
      startResendCountdown();
      focusBox(0);
    }

    function focusBox(index) {
      boxes.forEach(function (b, j) {
        b.root.classList.toggle("txa-box-active", j === index);
      });
      if (boxes[index]) {
        try { boxes[index].input.focus({ preventScroll: true }); }
        catch (e) { boxes[index].input.focus(); }
      }
    }

    function setDigit(index, digit) {
      var b = boxes[index];
      b.input.value = digit;
      b.digit.textContent = digit;
      if (digit && !reducedMotion) {
        b.digit.classList.remove("txa-roll");
        void b.digit.offsetWidth;
        b.digit.classList.add("txa-roll");
      }
    }

    function clearCode() {
      boxes.forEach(function (b, j) { setDigit(j, ""); });
    }

    function currentCode() {
      return boxes.map(function (b) { return b.input.value; }).join("");
    }

    function startResendCountdown() {
      stopResend();
      resendLeft = 30;
      renderResend();
      resendTimer = setInterval(function () {
        resendLeft -= 1;
        if (resendLeft <= 0) stopResend();
        renderResend();
      }, 1000);
    }

    function stopResend() {
      if (resendTimer) { clearInterval(resendTimer); resendTimer = null; }
    }

    function renderResend() {
      if (state !== "code" && state !== "error") { resendBox.innerHTML = ""; return; }
      if (resendLeft > 0) {
        resendBox.textContent = "Resend code in " + resendLeft + "s";
      } else {
        resendBox.innerHTML = 'Didn\'t get it? <button type="button" ' +
          'class="txa-resend-btn">Resend code</button>';
        resendBox.querySelector(".txa-resend-btn")
          .addEventListener("click", resend);
      }
    }

    function resend() {
      resendBox.textContent = "Sending a new code...";
      auth.sendOtp(email).then(function () {
        announce("A new code was sent to " + email + ".");
        clearCode();
        startResendCountdown();
        focusBox(0);
      }, function (err) {
        announce(err.message || "Could not resend the code.");
        resendLeft = 0;
        renderResend();
      });
    }

    function submitCode() {
      var code = currentCode();
      if (code.length !== 6 || state === "checking") return;
      setState("checking");
      codeTitle.textContent = "Checking your code";
      codeSubtitle.className = "txa-subtitle txa-code-subtitle";
      codeSubtitle.textContent = "";
      resendBox.innerHTML = "";
      backBtn.hidden = true;
      announce("Checking your code.");
      boxes.forEach(function (b) { b.input.blur(); });

      auth.verifyOtp(email, code).then(function (result) {
        session = result;
        showSuccess();
      }, function (err) {
        showError(err);
      });
    }

    function showError(err) {
      setState("error");
      backBtn.hidden = false;
      codeTitle.textContent = "Let's try again";
      codeSubtitle.className = "txa-subtitle txa-code-subtitle txa-is-error";
      var msg = (err && err.code === "expired_code")
        ? "That code has expired."
        : (err && err.code === "rate_limited")
          ? "Too many attempts. Please wait a little."
          : (err && err.code === "network")
            ? "Could not reach the server. Check your connection."
            : "That code isn't right.";
      codeSubtitle.textContent = msg;
      announce(msg);
      renderResend();
      // Hold the red boxes briefly (digits visible), then clear + refocus.
      if (errorTimer) clearTimeout(errorTimer);
      errorTimer = setTimeout(function () {
        if (destroyed || state !== "error") return;
        clearCode();
        setState("code");
        codeTitle.textContent = "Check your email";
        codeSubtitle.className = "txa-subtitle txa-code-subtitle";
        codeSubtitle.innerHTML =
          "Enter the code sent to <strong>" + escapeHtml(email) + "</strong>";
        renderResend();
        focusBox(0);
      }, reducedMotion ? 400 : 1100);
    }

    function showSuccess() {
      stopResend();
      setState("success");
      envelope.hidden = true;
      seal.hidden = false;
      if (!reducedMotion) {
        seal.classList.remove("txa-seal-in");
        void seal.offsetWidth;
        seal.classList.add("txa-seal-in");
      }
      codeTitle.textContent = "You're verified";
      codeSubtitle.className = "txa-subtitle txa-code-subtitle";
      codeSubtitle.textContent = "Your email is confirmed.";
      resendBox.innerHTML = "";
      doneBtn.hidden = false;
      announce("You're verified. Your email is confirmed.");
      doneBtn.focus();
    }

    // ---- events ----
    emailForm.addEventListener("submit", function (e) {
      e.preventDefault();
      if (state === "sending") return;
      var name = nameInput.value.trim().replace(/\s+/g, " ");
      var phone = phoneInput.value.trim();
      email = emailInput.value.trim().toLowerCase();
      formError.textContent = "";
      nameInput.removeAttribute("aria-invalid");
      phoneInput.removeAttribute("aria-invalid");
      emailInput.removeAttribute("aria-invalid");
      if (!name) {
        formError.textContent = "Please enter your name.";
        nameInput.setAttribute("aria-invalid", "true");
        announce(formError.textContent);
        nameInput.focus();
        return;
      }
      // Phone is required and checked before any code is sent.
      var phoneCheck = validatePhone(phone);
      if (!phoneCheck.ok) {
        formError.textContent = phoneCheck.error;
        phoneInput.setAttribute("aria-invalid", "true");
        announce(formError.textContent);
        phoneInput.focus();
        return;
      }
      phone = phoneCheck.phone;
      if (!EMAIL_RE.test(email)) {
        formError.textContent = "That email address doesn't look valid.";
        emailInput.setAttribute("aria-invalid", "true");
        announce(formError.textContent);
        emailInput.focus();
        return;
      }
      profileStore(NAME_KEY, name);
      // Hold the typed number only in memory for this email until
      // sign-in completes; clear the visible field immediately.
      if (auth.rememberPendingPhone) auth.rememberPendingPhone(phone, email);
      phoneInput.value = "";
      setState("sending");
      continueBtn.disabled = true;
      continueBtn.textContent = "Sending code...";
      auth.sendOtp(email).then(function () {
        clearCode();
        showCode(true);
        announce("Code sent to " + email + ".");
      }, function (err) {
        setState("welcome");
        continueBtn.disabled = false;
        continueBtn.textContent = "Continue";
        formError.textContent = (err && err.message) ||
          "Could not send the code. Please try again.";
        announce(formError.textContent);
      });
    });

    function bindProviderButton(btn, handler, providerName) {
      if (!btn || !handler) return;
      btn.addEventListener("click", function () {
        if (btn.disabled) return;
        // Block both providers while one redirect is starting.
        if (googleBtn) googleBtn.disabled = true;
        if (githubBtn) githubBtn.disabled = true;
        var label = btn.querySelector("span");
        if (label) label.textContent = "Opening " + providerName + "...";
        announce("Opening " + providerName + " sign-in.");
        try {
          if (handler() === false) throw new Error("unavailable");
        } catch (e) {
          resetProviderButtons();
          formError.textContent =
            providerName + " sign-in is not available right now. " +
            "Sign in with the 6-digit code we email you.";
          announce(formError.textContent);
        }
      });
    }
    bindProviderButton(googleBtn, onGoogle, "Google");
    bindProviderButton(githubBtn, onGitHub, "GitHub");

    if (guestBtn) {
      guestBtn.addEventListener("click", function () {
        close();
        onGuest();
      });
    }

    phoneForm.addEventListener("submit", function (e) {
      e.preventDefault();
      if (state !== "phone" || phoneContinueBtn.disabled) return;
      var check = validatePhone(gatePhoneInput.value);
      phoneError.textContent = "";
      gatePhoneInput.removeAttribute("aria-invalid");
      if (!check.ok) {
        phoneError.textContent = check.error;
        gatePhoneInput.setAttribute("aria-invalid", "true");
        announce(check.error);
        gatePhoneInput.focus();
        return;
      }
      phoneContinueBtn.disabled = true;
      phoneContinueBtn.textContent = "Saving...";
      var gate = phoneGate || {};
      var saving = gate.onSubmit
        ? gate.onSubmit(check.phone)
        : Promise.resolve(true);
      Promise.resolve(saving).then(function (saved) {
        if (saved !== true) throw new Error("not saved");
        gatePhoneInput.value = "";
        phoneGate = null;
        close();
        if (gate.onComplete) gate.onComplete(check.phone);
      }, function () {
        phoneContinueBtn.disabled = false;
        phoneContinueBtn.textContent = "Continue";
        phoneError.textContent =
          "Could not save your phone number. Please try again.";
        announce(phoneError.textContent);
        gatePhoneInput.focus();
      });
    });

    phoneSignOutBtn.addEventListener("click", function () {
      var gate = phoneGate || {};
      phoneGate = null;
      close();
      if (gate.onSignOut) gate.onSignOut();
    });

    backBtn.addEventListener("click", showWelcome);

    doneBtn.addEventListener("click", function () {
      close();
      onSuccess(session);
    });

    boxes.forEach(function (b, index) {
      b.input.addEventListener("focus", function () {
        boxes.forEach(function (other, j) {
          other.root.classList.toggle("txa-box-active", j === index);
        });
        b.input.select();
      });
      b.input.addEventListener("input", function () {
        if (state !== "code") return;
        var digit = b.input.value.replace(/\D/g, "").slice(-1);
        setDigit(index, digit);
        if (digit && index < 5) focusBox(index + 1);
        if (currentCode().length === 6) submitCode();
      });
      b.input.addEventListener("keydown", function (e) {
        if (e.key === "Backspace") {
          e.preventDefault();
          if (b.input.value) {
            setDigit(index, "");
            focusBox(index);
          } else if (index > 0) {
            setDigit(index - 1, "");
            focusBox(index - 1);
          }
        } else if (e.key === "ArrowLeft" && index > 0) {
          focusBox(index - 1);
        } else if (e.key === "ArrowRight" && index < 5) {
          focusBox(index + 1);
        }
      });
      b.input.addEventListener("paste", function (e) {
        e.preventDefault();
        if (state !== "code") return;
        var text = "";
        if (e.clipboardData) text = e.clipboardData.getData("text") || "";
        var digits = text.replace(/\D/g, "").slice(0, 6);
        if (!digits) return;
        clearCode();
        digits.split("").forEach(function (d, j) { setDigit(j, d); });
        if (digits.length === 6) submitCode();
        else focusBox(digits.length);
      });
    });

    applyMode();
    var modeObserver = null;
    if (typeof MutationObserver !== "undefined" && document.body) {
      modeObserver = new MutationObserver(applyMode);
      modeObserver.observe(document.body, { attributes: true, attributeFilter: ["class"] });
      modeObserver.observe(document.documentElement,
        { attributes: true, attributeFilter: ["class", "data-theme", "data-mode"] });
    }
    var schemeQuery = null;
    if (typeof global.matchMedia === "function") {
      schemeQuery = global.matchMedia("(prefers-color-scheme: dark)");
      if (schemeQuery.addEventListener) schemeQuery.addEventListener("change", applyMode);
    }

    function setMode(mode) {
      modeOption = mode || "auto";
      applyMode();
    }

    // Collect the required phone number after Google/GitHub sign-in.
    // onSubmit(normalisedPhone) must resolve true only once the
    // number is saved to the account; onComplete runs after that,
    // onSignOut if the user leaves instead of adding a number.
    function openPhoneGate(handlers) {
      applyMode();
      phoneGate = handlers || {};
      if (root.parentNode !== document.body) document.body.appendChild(root);
      root.hidden = false;
      showPhone();
    }

    function open(errorMessage) {
      phoneGate = null;
      applyMode();
      if (root.parentNode !== document.body) document.body.appendChild(root);
      root.hidden = false;
      prefillProfile();
      showWelcome();
      formError.textContent = errorMessage || "";
      if (errorMessage) announce(errorMessage);
      setTimeout(function () {
        (nameInput.value ? emailInput : nameInput).focus();
      }, 50);
    }

    function close() {
      stopResend();
      if (errorTimer) clearTimeout(errorTimer);
      root.hidden = true;
    }

    function destroy() {
      destroyed = true;
      if (modeObserver) modeObserver.disconnect();
      if (schemeQuery && schemeQuery.removeEventListener) {
        schemeQuery.removeEventListener("change", applyMode);
      }
      close();
      if (root.parentNode) root.parentNode.removeChild(root);
    }

    return {
      open: open, openPhoneGate: openPhoneGate,
      close: close, destroy: destroy, element: root,
      setMode: setMode,
      getMode: function () { return root.getAttribute("data-mode"); }
    };
  }

  global.TechXAuthUI = { create: create,
                         normalizePhone: normalizePhone,
                         validatePhone: validatePhone };
})(typeof window !== "undefined" ? window : this);
