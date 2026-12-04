/* ══════════════════════════════════════════════════════════════
   site-footer.js — shared site footer
   ──────────────────────────────────────────────────────────────
   Single source of truth for the Guideline Library footer across
   every prototype. Any update here propagates to every page that
   loads this script.

   Usage on a page:
     <div data-site-footer></div>
     <script src="<path>/shared/site-footer.js"></script>

   Design system tokens (--teal, --navy-deep, --serif, --white, …)
   are expected to be defined on each host page's :root.
   ══════════════════════════════════════════════════════════════ */
(function () {
  'use strict';

  function getBasePath() {
    var script = document.currentScript
      || document.querySelector('script[src*="site-footer.js"]');
    if (!script) return '';
    var src = script.getAttribute('src') || '';
    return src.replace(/shared\/site-footer\.js.*$/, '');
  }
  var BASE = getBasePath();
  var GUIDELINES_HREF = BASE + 'prototypes/guidelines-browse/index.html';

  var CSS = [
    /* Placeholder is display:contents so the injected <footer> participates
       directly in the host page's flex/grid layout — otherwise the
       placeholder is a normal block at its source position, ignoring the
       `order: 6` that landing-page-concept's .lp container expects on
       .lp-footer, which would render the footer mid-page. */
    '[data-site-footer]{display:contents}',
    '.lp-footer{background:var(--bg-brand-navy);padding:clamp(24px,3vw,32px) var(--vp-pad-x) 16px}',
    '.lp-footer .footer-inner{max-width:var(--vp-max);margin:0 auto}',
    '.lp-footer .footer-top{column-count:5;column-gap:clamp(24px,2.6vw,40px);padding-bottom:28px;border-bottom:1px solid rgba(255,255,255,0.07);margin-bottom:16px}',
    '.lp-footer .footer-col{break-inside:avoid;-webkit-column-break-inside:avoid;page-break-inside:avoid;margin-bottom:clamp(24px,2.4vw,32px)}',
    '.lp-footer .footer-col:last-child{margin-bottom:0}',
    '@media (max-width:1100px){.lp-footer .footer-top{column-count:4}}',
    '@media (max-width:880px){.lp-footer .footer-top{column-count:3}}',
    '@media (max-width:640px){.lp-footer .footer-top{column-count:2;column-gap:28px}}',
    '.lp-footer .footer-col-title{font-size:12px;font-weight:700;text-transform:uppercase;letter-spacing:.09em;color:rgba(255,255,255,0.45);margin-bottom:8px}',
    '.lp-footer .footer-links{display:flex;flex-direction:column;gap:6px}',
    '.lp-footer .footer-link{font-size:14px;color:rgba(255,255,255,0.55);text-decoration:none;transition:color .12s}',
    '.lp-footer .footer-link:hover{color:rgba(255,255,255,0.9)}',
    '.lp-footer .footer-cta-row{display:flex;align-items:center;gap:16px;padding:16px 0 0;flex-wrap:wrap}',
    '.lp-footer .footer-cta-btn{background:var(--teal);color:var(--white);font-size:16px;font-weight:700;padding:12px 24px;border-radius:10px;text-decoration:none;transition:background .15s;white-space:nowrap}',
    '.lp-footer .footer-cta-btn:hover{background:var(--teal-hov)}',
    '.lp-footer .footer-cta-note{font-size:12px;color:rgba(255,255,255,0.4)}',
    '.lp-footer .footer-bottom{display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:12px;margin-top:20px;padding-top:16px;border-top:1px solid rgba(255,255,255,0.07)}',
    '.lp-footer .footer-bottom-brand{display:inline-flex;align-items:center;gap:10px;text-decoration:none}',
    '.lp-footer .footer-brand-logo{display:flex;align-items:center;gap:8px;text-decoration:none}',
    '.lp-footer .footer-brand-logo-mark{width:26px;height:26px;display:flex;align-items:center;justify-content:center;flex-shrink:0;position:relative;transition:transform .3s cubic-bezier(.4,0,.2,1)}',
    '.lp-footer .footer-brand-logo-mark svg{position:relative;z-index:1}',
    '.lp-footer .footer-brand-logo-text{font-family:var(--serif);font-size:18px;font-weight:600;color:var(--white);letter-spacing:-.01em}',
    '.lp-footer .footer-copyright{display:inline-flex;align-items:center;gap:6px;margin-left:8px;font-family:var(--sans);font-size:13px;font-weight:400;color:rgba(255,255,255,0.55)}',
    '.lp-footer .footer-copyright svg{display:block;flex-shrink:0}',
    '.lp-footer .footer-social-row{display:flex;align-items:center;gap:10px;margin-left:auto}',
    '.lp-footer .footer-social-btn{width:36px;height:36px;border-radius:9999px;background:rgba(255,255,255,0.08);color:rgba(255,255,255,0.85);display:inline-flex;align-items:center;justify-content:center;text-decoration:none;transition:background .15s,color .15s,transform .15s}',
    '.lp-footer .footer-social-btn:hover{background:rgba(255,255,255,0.18);color:var(--white);transform:translateY(-1px)}'
  ].join('');

  var BRAND_LOGO_SVG = '<svg width="26" height="27" viewBox="0 0 37 39" fill="none" xmlns="http://www.w3.org/2000/svg"><circle cx="18.5" cy="19.5" r="14" fill="none" stroke="#006778" stroke-width="6"/></svg>';

  function buildHTML() {
    return ''
      + '<footer class="lp-footer">'
      +   '<div class="footer-inner">'
      +     '<div class="footer-top">'
      +       '<div class="footer-col">'
      +         '<div class="footer-col-title">Shop</div>'
      +         '<div class="footer-links">'
      +           '<a href="#" class="footer-link">Pocket Guides</a>'
      +           '<a href="#" class="footer-link">Premium Plans</a>'
      +         '</div>'
      +       '</div>'
      +       '<div class="footer-col">'
      +         '<div class="footer-col-title">Library</div>'
      +         '<div class="footer-links">'
      +           '<a href="' + GUIDELINES_HREF + '" class="footer-link">Guidelines</a>'
      +           '<a href="#" class="footer-link">Quizzes &amp; CME</a>'
      +           '<a href="#" class="footer-link">Calculators</a>'
      +           '<a href="#" class="footer-link">Medications</a>'
      +           '<a href="#" class="footer-link">USPSTF</a>'
      +           '<a href="#" class="footer-link">PubMed</a>'
      +           '<a href="#" class="footer-link">Clinical Trials</a>'
      +         '</div>'
      +       '</div>'
      +       '<div class="footer-col">'
      +         '<div class="footer-col-title">More</div>'
      +         '<div class="footer-links">'
      +           '<a href="#" class="footer-link">InSights Hub</a>'
      +           '<a href="#" class="footer-link">Alerts</a>'
      +         '</div>'
      +       '</div>'
      +       '<div class="footer-col">'
      +         '<div class="footer-col-title">About</div>'
      +         '<div class="footer-links">'
      +           '<a href="#" class="footer-link">About Guideline Library</a>'
      +           '<a href="#" class="footer-link">Contact Us</a>'
      +           '<a href="#" class="footer-link">Careers</a>'
      +           '<a href="#" class="footer-link">Frequently Asked Questions</a>'
      +           '<a href="#" class="footer-link">Privacy &amp; Terms</a>'
      +         '</div>'
      +       '</div>'
      +       '<div class="footer-col">'
      +         '<div class="footer-col-title">Solutions</div>'
      +         '<div class="footer-links">'
      +           '<a href="#" class="footer-link">Providers &amp; Institutions</a>'
      +           '<a href="#" class="footer-link">Content Licensing</a>'
      +           '<a href="#" class="footer-link">Medical Societies</a>'
      +           '<a href="#" class="footer-link">HCP Engagement Programs</a>'
      +           '<a href="#" class="footer-link">Payers</a>'
      +           '<a href="#" class="footer-link">Pharma</a>'
      +           '<a href="#" class="footer-link">Computable Guidelines</a>'
      +         '</div>'
      +       '</div>'
      +     '</div>'
      +     '<div class="footer-cta-row">'
      +       '<a href="#" class="footer-cta-btn">Create Account — it\'s free</a>'
      +       '<span class="footer-cta-note">No credit card required · HIPAA-compliant</span>'
      +     '</div>'
      +     '<div class="footer-bottom">'
      +       '<a href="#" class="footer-brand-logo footer-bottom-brand">'
      +         '<div class="footer-brand-logo-mark">' + BRAND_LOGO_SVG + '</div>'
      +         '<span class="footer-brand-logo-text">Guideline Library</span>'
      +         '<span class="footer-copyright" aria-label="Copyright 2026">'
      +           '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M14.83 14.83a4 4 0 1 1 0-5.66"/></svg>'
      +           '<span>2026</span>'
      +         '</span>'
      +       '</a>'
      +       '<div class="footer-social-row">'
      +         '<a href="#top" class="footer-social-btn" aria-label="Back to top">'
      +           '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 19V5"/><path d="m5 12 7-7 7 7"/></svg>'
      +         '</a>'
      +         '<a href="#" class="footer-social-btn" aria-label="LinkedIn">'
      +           '<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M19 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2zM8.34 17H5.67V9.5h2.67V17zm-1.33-8.5a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3zM18.34 17h-2.67v-3.67c0-1.04-.46-1.83-1.5-1.83-.82 0-1.34.56-1.5 1.1-.06.19-.07.46-.07.73V17H9.93V9.5h2.67v1.05c.35-.55.97-1.33 2.4-1.33 1.76 0 3.34 1.16 3.34 3.65V17z"/></svg>'
      +         '</a>'
      +         '<a href="#" class="footer-social-btn" aria-label="X (Twitter)">'
      +           '<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>'
      +         '</a>'
      +         '<a href="#" class="footer-social-btn" aria-label="Facebook">'
      +           '<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M22 12c0-5.52-4.48-10-10-10S2 6.48 2 12c0 4.99 3.66 9.13 8.44 9.88V14.9h-2.54V12h2.54V9.8c0-2.5 1.49-3.89 3.77-3.89 1.09 0 2.24.2 2.24.2v2.46h-1.26c-1.24 0-1.63.77-1.63 1.56V12h2.77l-.44 2.9h-2.33v6.98C18.34 21.13 22 16.99 22 12z"/></svg>'
      +         '</a>'
      +         '<a href="#" class="footer-social-btn" aria-label="YouTube">'
      +           '<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/></svg>'
      +         '</a>'
      +       '</div>'
      +     '</div>'
      +   '</div>'
      + '</footer>';
  }

  function injectStyle() {
    if (document.getElementById('site-footer-style')) return;
    var style = document.createElement('style');
    style.id = 'site-footer-style';
    style.textContent = CSS;
    document.head.appendChild(style);
  }

  function mountAll() {
    injectStyle();
    var hosts = document.querySelectorAll('[data-site-footer]:not([data-site-footer-mounted])');
    hosts.forEach(function (host) {
      host.innerHTML = buildHTML();
      host.setAttribute('data-site-footer-mounted', 'true');
    });
  }

  /* Mount immediately when the script runs, then again on
     DOMContentLoaded for placeholders added later. */
  mountAll();
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mountAll);
  }

  window.SiteFooter = { mount: mountAll };
})();
