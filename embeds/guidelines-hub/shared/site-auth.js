/* ══════════════════════════════════════════════════════════════
   site-auth.js — shared login + signup modals
   ──────────────────────────────────────────────────────────────
   Single source of truth for the Log In and Create Account modals
   across every prototype that mounts the shared site nav. Auto-
   loaded by shared/site-nav.js, so any page using <div data-site-nav>
   gets these modals for free.

   What it does:
     • Injects <style> with login + signup modal CSS
     • Injects modal HTML (login overlay + panel, signup overlay + 2-step
       modal) into <body>
     • Wires .nav-login clicks → open login modal
     • Wires .signup-trigger clicks → open signup modal at requested step
       (data-signup-step="2" jumps straight to the email form)
     • Close button, overlay backdrop click, and Escape all close
     • Login form submit navigates to <base>chat.html

   Idempotent / non-clobbering:
     • Bails out entirely if #login-panel already exists. The landing
       page (landing-page-concept.html) defines its own inline modals
       and handlers; this script must not collide with those.

   Design system tokens (--teal, --teal-hov, --serif, --sans, --cream,
   --n900, --white) are expected on each host page's :root. Falls back
   to literal hex values where it can.
   ══════════════════════════════════════════════════════════════ */
(function () {
  'use strict';

  /* Skip if the landing page (or any host) has already defined a
     login modal. Its own IIFE handlers are authoritative there. */
  if (document.getElementById('login-panel')) return;

  /* Derive base path from this script's own URL so chat.html and any
     other relative links resolve correctly regardless of how deeply
     nested the host page is. Script lives at <root>/shared/site-auth.js
     → BASE is <root>/. */
  function getBasePath() {
    var script = document.currentScript
      || document.querySelector('script[src*="site-auth.js"]');
    if (!script) return '';
    var src = script.getAttribute('src') || '';
    return src.replace(/shared\/site-auth\.js.*$/, '');
  }
  var BASE = getBasePath();
  var CHAT_HREF = BASE + 'chat.html';

  /* ── Shared G-logo SVG (used in both modals) ── */
  var G_LOGO_SVG =
    '<svg width="36.7" height="38.3" viewBox="0 0 37 39" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">'
    + '<circle cx="18.5" cy="19.5" r="14" fill="none" stroke="#006778" stroke-width="6"/>'
    + '</svg>';
  var G_LOGO_SMALL_SVG =
    '<svg width="20" height="21" viewBox="0 0 37 39" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">'
    + '<circle cx="18.5" cy="19.5" r="14" fill="none" stroke="#006778" stroke-width="6"/>'
    + '</svg>';

  var CSS = [
    /* ─── Login modal ─── */
    '.login-overlay{position:fixed;inset:0;background:rgba(15,23,42,0.45);backdrop-filter:blur(5px);-webkit-backdrop-filter:blur(5px);opacity:0;pointer-events:none;transition:opacity .25s ease;z-index:1000}',
    '.login-overlay.open{opacity:1;pointer-events:auto}',
    '.login-panel{position:fixed;top:50%;left:50%;width:651px;max-width:calc(100% - 48px);max-height:calc(100vh - 48px);background:var(--white,#fff);border-radius:16px;box-shadow:0 3px 10px rgba(0,0,0,0.25);z-index:1001;overflow-y:auto;display:flex;flex-direction:column;color:#101828;opacity:0;pointer-events:none;transform:translate(-50%,calc(-50% + 16px)) scale(.97);transition:transform .28s cubic-bezier(.4,0,.2,1),opacity .28s ease}',
    '.login-panel.open{opacity:1;pointer-events:auto;transform:translate(-50%,-50%) scale(1)}',
    '.login-panel-inner{flex:1;display:flex;flex-direction:column;padding:40px}',
    '.login-close{position:absolute;top:16px;right:16px;width:32px;height:32px;border:none;background:transparent;border-radius:8px;cursor:pointer;color:#6a6864;display:flex;align-items:center;justify-content:center;transition:background .12s,color .12s}',
    '.login-close:hover{background:var(--cream,#FAF9F5);color:#101828}',
    '.login-close svg{display:block}',
    '.login-logo{margin-bottom:24px;display:flex;align-items:center;gap:8px}',
    '.login-logo-text{font-family:var(--serif,"Source Serif 4",Georgia,serif);font-size:20px;font-weight:600;letter-spacing:-.01em;color:var(--n900,#141413)}',
    '.login-heading{font-family:var(--serif,"Source Serif 4",Georgia,serif);font-size:26px;font-weight:600;line-height:1;color:#000;margin-bottom:12px}',
    '.login-subhead{font-family:var(--sans,"Inter",sans-serif);font-size:14px;line-height:18px;color:#101828;margin-bottom:28px}',
    '.login-field{display:flex;flex-direction:column;gap:6px;margin-bottom:16px}',
    '.login-label{font-family:var(--sans,"Inter",sans-serif);font-size:14px;font-weight:500;color:#101828}',
    '.login-input{height:37px;padding:8px 12px;border:1px solid #f2efe9;border-radius:6px;background:#faf9f5;font-family:var(--sans,"Inter",sans-serif);font-size:14px;color:#101828;outline:none;transition:border-color .12s,box-shadow .12s;width:100%}',
    '.login-input:focus{border-color:var(--teal,#006778);box-shadow:0 0 0 3px rgba(0,103,120,.1)}',
    '.login-input::placeholder{color:#8898A8}',
    '.login-forgot{display:block;text-align:right;font-family:var(--sans,"Inter",sans-serif);font-size:13px;font-weight:500;color:#044d60;text-decoration:none;margin-top:-8px;margin-bottom:24px}',
    '.login-forgot:hover{text-decoration:underline}',
    '.login-btn{display:flex;align-items:center;justify-content:center;width:100%;padding:10px 20px;background:#006778;color:#fff;border:none;border-radius:6px;font-family:var(--sans,"Inter",sans-serif);font-size:14px;font-weight:600;line-height:1;cursor:pointer;transition:background .12s;margin-bottom:20px}',
    '.login-btn:hover{background:var(--teal-hov,#005566)}',
    '.login-divider{display:flex;align-items:center;gap:12px;margin-bottom:16px}',
    '.login-divider-line{flex:1;height:1px;background:#f2efe9}',
    '.login-divider-text{font-family:var(--sans,"Inter",sans-serif);font-size:12px;color:#6a6864;white-space:nowrap}',
    '.login-sso{display:flex;align-items:center;justify-content:center;gap:8px;width:100%;padding:10px 20px;background:var(--white,#fff);border:1px solid #f2efe9;border-radius:6px;font-family:var(--sans,"Inter",sans-serif);font-size:14px;font-weight:600;color:#101828;cursor:pointer;transition:background .12s,border-color .12s;text-decoration:none}',
    '.login-sso:hover{background:var(--cream,#FAF9F5);border-color:#d0d5dd}',
    '.login-signup{margin-top:auto;padding-top:28px;text-align:center;font-family:var(--sans,"Inter",sans-serif);font-size:14px;color:#6a6864}',
    '.login-signup a{color:#006778;font-weight:600;text-decoration:none}',
    '.login-signup a:hover{text-decoration:underline}',

    /* ─── Signup modal ─── */
    '.signup-overlay{position:fixed;inset:0;background:rgba(15,23,42,0.45);backdrop-filter:blur(5px);-webkit-backdrop-filter:blur(5px);opacity:0;pointer-events:none;transition:opacity .25s ease;z-index:1000;display:flex;align-items:center;justify-content:center;padding:24px}',
    '.signup-overlay.open{opacity:1;pointer-events:auto}',
    '.signup-modal{background:var(--white,#fff);border-radius:16px;width:651px;max-width:100%;max-height:calc(100vh - 48px);overflow-y:auto;box-shadow:0 3px 10px rgba(0,0,0,0.25);position:relative;padding:40px;transform:translateY(16px) scale(.97);transition:transform .28s cubic-bezier(.4,0,.2,1),opacity .28s ease;opacity:0;color:#101828;font-family:var(--sans,"Inter",sans-serif)}',
    '.signup-overlay.open .signup-modal{transform:translateY(0) scale(1);opacity:1}',
    '.signup-close{position:absolute;top:14px;right:14px;width:32px;height:32px;border:none;background:transparent;cursor:pointer;border-radius:8px;color:#6a6864;display:flex;align-items:center;justify-content:center;transition:background .12s,color .12s}',
    '.signup-close:hover{background:var(--cream,#FAF9F5);color:#101828}',
    '.signup-close svg{display:block}',
    '.signup-step{display:none;flex-direction:column;gap:24px;width:100%}',
    '.signup-modal[data-step="1"] .signup-step-1{display:flex}',
    '.signup-modal[data-step="2"] .signup-step-2{display:flex}',
    '.signup-step-1 .signup-h2,.signup-step-2 .signup-h2{font-family:var(--serif,"Source Serif 4",Georgia,serif);font-size:26px;font-weight:600;line-height:1;color:#000}',
    '.signup-pitch-intro{font-size:14px;line-height:18px;color:#101828;margin-top:-8px}',
    '.signup-pitch-intro a{color:#044d60;text-decoration:underline}',
    '.signup-benefit{font-size:14px;line-height:18px;color:#101828}',
    '.signup-benefit-h{display:block;font-size:16px;font-weight:500;line-height:18px;margin-bottom:4px;color:#101828}',
    '.signup-logo-mark{width:36.7px;height:38.3px;display:flex;align-items:center;justify-content:center}',
    '.signup-step-2-head{display:flex;flex-direction:column;gap:16px}',
    '.signup-step-2-tagline{font-size:14px;line-height:18px;color:#101828}',
    '.signup-field{display:flex;flex-direction:column;gap:6px;width:100%}',
    '.signup-label{font-family:var(--sans,"Inter",sans-serif);font-size:14px;font-weight:500;color:#101828}',
    '.signup-input{height:37px;padding:8px 12px;border:1px solid #f2efe9;border-radius:6px;background:#faf9f5;font-family:var(--sans,"Inter",sans-serif);font-size:14px;color:#101828;outline:none;transition:border-color .12s,box-shadow .12s;width:100%}',
    '.signup-input:focus{border-color:var(--teal,#006778);box-shadow:0 0 0 3px rgba(0,103,120,.1)}',
    '.signup-input::placeholder{color:#8898A8}',
    '.signup-cta{width:100%;padding:10px 20px;background:#006778;color:#fff;border:none;border-radius:6px;font-family:var(--sans,"Inter",sans-serif);font-size:14px;font-weight:600;line-height:1;cursor:pointer;transition:background .12s}',
    '.signup-cta:hover{background:var(--teal-hov,#005566)}'
  ].join('');

  function injectStyle() {
    if (document.getElementById('site-auth-style')) return;
    var style = document.createElement('style');
    style.id = 'site-auth-style';
    style.textContent = CSS;
    document.head.appendChild(style);
  }

  function buildLoginHTML() {
    return ''
      + '<div class="login-overlay" id="login-overlay"></div>'
      + '<div class="login-panel" id="login-panel" role="dialog" aria-label="Log in">'
      +   '<button class="login-close" id="login-close" type="button" aria-label="Close">'
      +     '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>'
      +   '</button>'
      +   '<form class="login-panel-inner" id="login-form" action="' + CHAT_HREF + '" method="get" novalidate>'
      +     '<div class="login-logo">' + G_LOGO_SMALL_SVG + '<span class="login-logo-text">Guideline Library</span></div>'
      +     '<div class="login-heading">Welcome back</div>'
      +     '<div class="login-subhead">Log in to access your guidelines, tools, and CME credits.</div>'
      +     '<div class="login-field">'
      +       '<label class="login-label" for="login-email">Email address</label>'
      +       '<input class="login-input" id="login-email" type="email" placeholder="you@hospital.org" autocomplete="email" />'
      +     '</div>'
      +     '<div class="login-field">'
      +       '<label class="login-label" for="login-password">Password</label>'
      +       '<input class="login-input" id="login-password" type="password" placeholder="••••••••" autocomplete="current-password" />'
      +     '</div>'
      +     '<a href="#" class="login-forgot">Forgot password?</a>'
      +     '<button type="submit" class="login-btn" id="login-submit">Log In</button>'
      +     '<div class="login-divider">'
      +       '<div class="login-divider-line"></div>'
      +       '<span class="login-divider-text">or continue with</span>'
      +       '<div class="login-divider-line"></div>'
      +     '</div>'
      +     '<a href="#" class="login-sso">'
      +       '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 7V5a4 4 0 0 0-8 0v2"/></svg>'
      +       'Sign in with SSO'
      +     '</a>'
      +     '<div class="login-signup">'
      +       'Don\'t have an account? <a href="#" class="signup-trigger" data-signup-step="2">Create one free</a>'
      +     '</div>'
      +   '</form>'
      + '</div>';
  }

  function buildSignupHTML() {
    return ''
      + '<div class="signup-overlay" id="signup-overlay">'
      +   '<div class="signup-modal" id="signup-modal" data-step="1" role="dialog" aria-label="Create account">'
      +     '<button class="signup-close" id="signup-close" type="button" aria-label="Close">'
      +       '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>'
      +     '</button>'
      +     '<div class="signup-step signup-step-1">'
      +       '<h2 class="signup-h2">Keep the conversation going.</h2>'
      +       '<p class="signup-pitch-intro">'
      +         'You have reached the weekly question limit without an account.<br>'
      +         '<a href="#" id="signup-create-link">Create an account</a> or <a href="#" id="signup-signin-link">sign in</a> to pick up where you left off.'
      +       '</p>'
      +       '<p class="signup-benefit"><span class="signup-benefit-h">Resume any conversation</span>Your full thread, saved and searchable across every device.</p>'
      +       '<p class="signup-benefit"><span class="signup-benefit-h">Turn your questions into CME credits</span>With an account, your AI conversations count towards your CME.</p>'
      +       '<p class="signup-benefit"><span class="signup-benefit-h">Never miss an updated Guideline</span>Keep track of the guidelines you care about with alerts straight to your inbox.</p>'
      +       '<button class="signup-cta" id="signup-step-next" type="button">Sign up for free</button>'
      +     '</div>'
      +     '<div class="signup-step signup-step-2">'
      +       '<div class="signup-step-2-head">'
      +         '<div class="signup-logo-mark" aria-hidden="true">' + G_LOGO_SVG + '</div>'
      +         '<div>'
      +           '<h2 class="signup-h2">Join Guideline Library</h2>'
      +           '<p class="signup-step-2-tagline" style="margin-top:8px;">Clinical answers you can trust.</p>'
      +         '</div>'
      +       '</div>'
      +       '<div class="signup-field">'
      +         '<label class="signup-label" for="signup-email-input">Email</label>'
      +         '<input class="signup-input" id="signup-email-input" type="email" autocomplete="email" />'
      +       '</div>'
      +       '<button class="signup-cta" id="signup-step-continue" type="button">Continue</button>'
      +     '</div>'
      +   '</div>'
      + '</div>';
  }

  function injectModals() {
    if (document.getElementById('login-panel')) return;
    var holder = document.createElement('div');
    holder.setAttribute('data-site-auth-mount', '');
    holder.innerHTML = buildLoginHTML() + buildSignupHTML();
    /* Append to <body> so the fixed-position modals escape any scrolling
       parent and overlay the full viewport. */
    document.body.appendChild(holder);
  }

  function wireEvents() {
    var loginPanel   = document.getElementById('login-panel');
    var loginOverlay = document.getElementById('login-overlay');
    var loginClose   = document.getElementById('login-close');
    var signupOverlay = document.getElementById('signup-overlay');
    var signupModal   = document.getElementById('signup-modal');
    var signupClose   = document.getElementById('signup-close');
    var signupNext    = document.getElementById('signup-step-next');
    var signupContinue = document.getElementById('signup-step-continue');
    var createLink    = document.getElementById('signup-create-link');
    var signinLink    = document.getElementById('signup-signin-link');

    function openLogin() {
      if (!loginPanel || !loginOverlay) return;
      loginPanel.classList.add('open');
      loginOverlay.classList.add('open');
    }
    function closeLogin() {
      if (!loginPanel || !loginOverlay) return;
      loginPanel.classList.remove('open');
      loginOverlay.classList.remove('open');
    }
    function setSignupStep(n) {
      if (signupModal) signupModal.setAttribute('data-step', String(n));
    }
    function openSignup(step) {
      if (!signupOverlay) return;
      setSignupStep(step || 1);
      signupOverlay.classList.add('open');
    }
    function closeSignup() {
      if (!signupOverlay) return;
      signupOverlay.classList.remove('open');
    }
    function anyOpen() {
      return (loginPanel && loginPanel.classList.contains('open'))
        || (signupOverlay && signupOverlay.classList.contains('open'));
    }

    /* Delegated handlers so triggers added later in the DOM (or by other
       shared scripts) still work. */
    document.addEventListener('click', function (e) {
      var loginBtn = e.target.closest('.nav-login');
      if (loginBtn) {
        e.preventDefault();
        /* If the click came from inside the signup modal's "sign in" link,
           close signup first so the transition reads as one motion. */
        if (signupOverlay && signupOverlay.classList.contains('open')) {
          closeSignup();
        }
        openLogin();
        return;
      }
      var signupBtn = e.target.closest('.signup-trigger');
      if (signupBtn) {
        e.preventDefault();
        /* If trigger lives inside the login panel (the "Create one free"
           link), close login first. */
        if (signupBtn.closest('#login-panel')) closeLogin();
        var requested = parseInt(signupBtn.getAttribute('data-signup-step'), 10) || 1;
        openSignup(requested);
        return;
      }
    });

    if (loginClose)  loginClose.addEventListener('click', closeLogin);
    if (loginOverlay) loginOverlay.addEventListener('click', closeLogin);
    if (signupClose) signupClose.addEventListener('click', closeSignup);
    /* Click backdrop = close, but not clicks on the modal itself. */
    if (signupOverlay) {
      signupOverlay.addEventListener('click', function (e) {
        if (e.target === signupOverlay) closeSignup();
      });
    }

    /* Step 1 internals — "Sign up for free" + "Create an account" link
       both advance to step 2. */
    if (signupNext) {
      signupNext.addEventListener('click', function (e) { e.preventDefault(); setSignupStep(2); });
    }
    if (createLink) {
      createLink.addEventListener('click', function (e) { e.preventDefault(); setSignupStep(2); });
    }
    /* Step 1 "sign in" link → switch from signup to login modal. */
    if (signinLink) {
      signinLink.addEventListener('click', function (e) {
        e.preventDefault();
        closeSignup();
        openLogin();
      });
    }
    /* Step 2 "Continue" — placeholder behaviour: close the modal. */
    if (signupContinue) {
      signupContinue.addEventListener('click', function (e) { e.preventDefault(); closeSignup(); });
    }

    /* Esc closes whichever modal is open. */
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && anyOpen()) {
        closeLogin();
        closeSignup();
      }
    });
  }

  function init() {
    injectStyle();
    injectModals();
    wireEvents();
  }

  /* Run as soon as <body> exists. The script is loaded from <head> by
     site-nav.js, so on a fresh parse there may be no body yet. */
  if (document.body) {
    init();
  } else if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  /* Expose for manual remount if a host page replaces body content. */
  window.SiteAuth = { mount: init };
})();
