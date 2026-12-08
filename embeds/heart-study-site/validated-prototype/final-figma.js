/* The final key screens (Figma "Final key screens · Design system", 8 Dec 2026),
   laid over the validated prototype: each screen's HTML passes through here
   after timeline.js has had it. Points only, never the price version. */
(function () {
  var prev = window.ptScreen || function (id, h) { return h; };

  var css = document.createElement('style');
  css.textContent = [
    /* the voicemail line wraps on the phone's width, as in Figma */
    '#pt#pt .pr .j-cop .j-cop__alt, #pt#pt .j-cop__alt { white-space: normal !important; }',
    '.j-bt { grid-template-columns: minmax(0, 1fr); }',
    /* on the error screen the study group card sits in a box (07, 20) */
    '#pt .j-bt .j-tm { grid-template-columns: minmax(0, 1fr); margin-left: -8px; margin-right: -8px; border: 1px solid var(--line, #E5E5EA); border-radius: 14px; padding: 0 8px 8px; }',
    '#pt .j-bt .j-tm .j-co--help { border-top: 0 !important; }',
    '#pt .j-co--help div em { white-space: normal !important; }',
    /* contact cards: Message without the chat icon, so each line fits on one row (Chloe, 8 Dec 2026) */
    '#pt .j-co--help .j-co__msg svg { display: none !important; }',
    /* readings tiles: the unit smaller than the value with a space before
       it, and air between icon, value and label (Chloe, 8 Dec 2026) */
    '#pt .j-wk__v > span { row-gap: 3px !important; }',
    '#pt .j-wk__v > span b small { font-size: 8px !important; font-weight: 400 !important; color: var(--ink-2) !important; margin-left: 3px !important; }',
    '#pt .j-wk__v > span em .fg-dot { margin-right: 4px !important; }',
    /* Vitals tiles: name on top, value, time, status (Figma 21, 20c) */
    '#pt .fg-db__k { display: block; grid-column: 1 / -1; font-style: normal; font-size: 10px; font-weight: 600; color: var(--ink); margin-bottom: 2px; }',
    '#pt .fg-db__st { display: flex; align-items: center; gap: 4px; grid-column: 1 / -1; text-decoration: none; font-size: 9px; color: #1E7A3C; margin-top: 4px; }',
    '#pt .fg-db__st--bad { color: #C62828; font-weight: 600; cursor: pointer; }',
    '#pt .fg-db__st--bad s { width: 6px; height: 6px; border-radius: 50%; background: #C62828; flex: none; }',
    '#pt#pt .j-db.fg-bad-tile { background: #FDECEC !important; box-shadow: inset 0 0 0 1px #F2B8B5 !important; }',
    '#pt .fg-dbs .j-db__ic { top: 26px !important; }',
    '#pt#pt#pt .j-dbs > .j-db > :last-child { margin-top: auto !important; } #pt#pt#pt .j-dbs > .j-db > i:last-child { padding-top: 6px !important; }',
    '#pt#pt#pt .j-lsec > .fg-ref { padding-bottom: 10px !important; }',
    '#pt .fg-dbs .fg-db__k { white-space: normal !important; font-size: 9.5px !important; line-height: 1.25 !important; }',
    '#pt .fg-dbs .j-db--ecg .j-db__ic { top: 36px !important; }',
    '#pt#pt#pt .j-dbs > .j-db > i { white-space: normal !important; overflow: visible !important; }',
    '#pt#pt .fg-dbs .j-db > i, #pt#pt .fg-dbs .fg-db__st { overflow: visible !important; text-overflow: clip !important; }',
    '#pt#pt .fg-dbs .j-db > i, #pt .fg-dbs .fg-db__st { white-space: normal !important; font-size: 8px !important; line-height: 1.3 !important; }',
    '#pt .fg-vsub { margin: 2px 0 10px; }',
    /* blood pressure: the status pill, the threshold, the week's average */
    '#pt .fg-pill { display: inline-flex; align-items: center; gap: 4px; padding: 2px 8px; border-radius: 99px; background: #E3F4E8; color: #1E7A3C; font-size: 9.5px; font-weight: 600; white-space: nowrap; }',
    '#pt .fg-pill s { width: 5px; height: 5px; border-radius: 50%; background: currentColor; }',
    '#pt .fg-pill.is-warn { background: #FDF0DC; color: #9A5B0B; }',
    '#pt .fg-bpok { margin: 10px 0 4px; padding: 10px 12px; border-radius: 10px; background: var(--lavender-soft, #E6F4F1); text-align: center; display: grid; gap: 6px; }',
    '#pt .fg-bpok p { margin: 0; display: flex; align-items: center; justify-content: center; gap: 6px; font-size: 9.5px; color: var(--ink-2); }',
    '#pt .fg-bpok em { font-style: normal; white-space: nowrap; }',
    '#pt#pt .j-rn2__c { flex-wrap: wrap !important; overflow: visible !important; row-gap: 5px !important; }',
    '#pt .fg-bpok b { color: var(--ink); }',
    '#pt .fg-band { margin: 10px 0 2px; }',
    '#pt .fg-band__bar { position: relative; display: grid; grid-template-columns: 55fr 25fr 20fr; gap: 2px; height: 5px; }',
    '#pt .fg-band__bar i { border-radius: 3px; }',
    '#pt .fg-band__bar i:nth-child(1) { background: #2E9E55; } #pt .fg-band__bar i:nth-child(2) { background: #E39A2D; } #pt .fg-band__bar i:nth-child(3) { background: #D23F3F; }',
    '#pt .fg-band__bar b { position: absolute; top: 50%; width: 10px; height: 10px; margin: -5px 0 0 -5px; border-radius: 50%; background: #fff; box-shadow: 0 0 0 2px var(--ink); }',
    '#pt .fg-band__k { display: grid; grid-template-columns: 55fr 25fr 20fr; margin: 4px 0 0; font-size: 8px; color: var(--ink-2); text-align: center; }',
    '#pt .fg-band__t { margin: 4px 0 0; font-size: 9px; color: var(--ink-2); }',
    '#pt .fg-seg { display: grid; grid-template-columns: repeat(3, 1fr); padding: 2px; margin: 10px 0 6px; border-radius: 99px; background: #F1F0EE; font-size: 9px; text-align: center; }',
    '#pt .fg-seg span { padding: 4px 0; border-radius: 99px; color: var(--ink-2); cursor: pointer; }',
    '#pt .fg-seg span.is-on { background: #fff; color: var(--purple, #0F766E); font-weight: 600; }',
    '#pt .fg-tag { display: block; width: max-content; margin-top: 2px; padding: 1px 6px; border-radius: 99px; background: var(--lavender-soft, #E6F4F1); color: var(--purple, #0F766E); font-size: 8px; }',
    '#pt .fg-trhd { margin-bottom: 4px; }',
    /* Help, Settings and Refer */
    '#pt .fg-acc__b { display: none; } #pt .is-open + .fg-acc__b { display: block; }',
    '#pt .fg-acc { display: flex; align-items: center; gap: 8px; padding: 8px 0; cursor: pointer; }',
    '#pt .fg-acc > b { flex: 1; color: var(--ink); } #pt .fg-acc.is-open > b { color: var(--purple); }',
    '#pt .fg-acc .j-chev, #pt .fg-trow .j-chev { margin-left: auto; flex: none; }',
    '#pt .fg-acc.is-open > .j-chev.is-down, #pt .fg-refer.is-open .j-chev.is-down { transform: rotate(-90deg); }',
    '#pt .fg-acc--ref { margin: 4px -10px 0; padding: 8px 10px; border-radius: 10px; background: var(--lavender-soft); align-items: flex-start; }',
    '#pt .fg-acc--ref > i svg { width: 16px; height: 16px; display: block; }',
    '#pt .fg-acc--ref > span { flex: 1; display: flex; flex-direction: column; gap: 1px; } #pt .fg-acc--ref b { color: var(--ink); } #pt .fg-acc--ref em { font-style: normal; color: var(--ink-2); }',
    '#pt .fg-acc--ref.is-open { border-radius: 10px 10px 0 0; }',
    '#pt .fg-acc__b { padding: 0 0 8px; }',
    '#pt .fg-sub { margin: 8px 0 2px; color: var(--ink-2); font-weight: 600 !important; }',
    '#pt .fg-selr { display: flex; align-items: center; justify-content: space-between; padding: 5px 0; color: var(--ink); }',
    '#pt .fg-sel { font: inherit; font-size: 10px; padding: 3px 6px; border: 1px solid var(--line); border-radius: 7px; background: #fff; color: var(--ink); }',
    '#pt .fg-trow { display: flex; align-items: center; padding: 7px 0; cursor: pointer; } #pt .fg-trow b { color: var(--ink); }',
    '#pt .fg-hsearch { margin-bottom: 8px; }',
    '#pt .fg-reach { margin-top: 10px; padding-top: 8px; border-top: 1px solid var(--line); }',
    '#pt .fg-reach .j-co { margin: 0 0 6px !important; }',
    '#pt .fg-call { display: flex; gap: 8px; align-items: flex-start; margin: 4px 0 6px; } #pt .fg-call i svg { width: 15px; height: 15px; fill: var(--purple); display: block; }',
    '#pt .fg-call span { display: flex; flex-direction: column; gap: 1px; } #pt .fg-call b { color: var(--ink); font-weight: 400 !important; } #pt .fg-call em { font-style: normal; color: var(--ink-2); }',
    '#pt .fg-unwell { margin: 4px 0 0; color: var(--ink-2); }',
    '#pt .fg-rf__k { margin: 8px 0 4px; padding-bottom: 5px; border-bottom: 1px dashed var(--line); } #pt#pt .fg-rf__k { font-size: 12px !important; font-weight: 600 !important; color: var(--ink); }',
    '#pt .fg-rf .fg-pr { align-items: start; } #pt .fg-rf .fg-pr i { padding-top: 1px; }',
    '#pt .fg-acc--ref + .fg-acc__b { margin: 0 -10px; padding: 0 10px 10px; border-radius: 0 0 10px 10px; background: var(--lavender-soft); }',
    '#pt .fg-acc--ref + .fg-acc__b .fg-rf__k { margin-top: 2px; border-top: 1px solid rgba(0,0,0,.06); padding-top: 8px; border-bottom: 0; }',
    '#pt .fg-mail { display: flex; align-items: center; gap: 6px; margin: 8px 0 0; padding: 4px 4px 4px 10px; border: 1px solid var(--line); border-radius: 9px; background: #fff; }',
    '#pt .fg-mail input { flex: 1; min-width: 0; border: 0; outline: 0; font: inherit; font-size: 10px; background: transparent; color: var(--ink); }',
    '#pt .fg-mail button { border: 0; border-radius: 7px; padding: 4px 10px; font: inherit; font-size: 10px; font-weight: 600; background: var(--purple); color: #fff; cursor: pointer; }',
    '#pt .fg-mail button:disabled { background: transparent; color: #A1A1A6; cursor: default; }',
    '#pt .fg-rf__h { margin: 4px 0 0; color: var(--ink-2); }',
    '#pt .fg-sent { display: flex; gap: 8px; align-items: flex-start; margin: 8px 0 0; } #pt .fg-sent[hidden] { display: none; }',
    '#pt .fg-sent i svg { width: 16px; height: 16px; fill: none; stroke: var(--purple); stroke-width: 1.8; display: block; }',
    '#pt .fg-sent span { display: flex; flex-direction: column; gap: 2px; } #pt .fg-sent b { color: var(--ink); } #pt .fg-sent u { text-decoration: none; } #pt .fg-sent em { font-style: normal; color: var(--ink-2); }',
    '#pt .fg-sent a { color: var(--purple); font-weight: 600; cursor: pointer; margin-top: 3px; }',
    '#pt .fg-rf--today { margin: -8px 0 6px; padding: 2px 9px 10px; border-radius: 0 0 10px 10px; background: var(--lavender-soft); }',
    '#pt .fg-refer.is-open { margin-bottom: 0 !important; border-bottom-left-radius: 0 !important; border-bottom-right-radius: 0 !important; }',
    /* Impact and the example report */
    '#pt .fg-ps__s--rule { margin: 3px 0 4px; padding: 0; height: 0; }',
    '#pt .fg-pr[role="button"] { cursor: pointer; }',
    '#pt .fg-pr s { display: inline-flex; align-items: center; gap: 6px; }',
    '#pt .fg-pr.is-locked s { font-weight: 400 !important; color: var(--ink-2); }',
    '#pt .fg-lock { display: flex; } #pt .fg-lock svg { width: 14px; height: 14px; fill: #8E8E93; }',
    '#pt .fg-lock svg * { fill: #8E8E93 !important; }',
    '#pt .fg-ex-scr .u-nav b { white-space: nowrap; }',
    '#pt .fg-ex-scr .u-nav { align-items: center; }',
    '#pt .fg-exchip { flex: none; white-space: nowrap; margin-left: auto; padding: 2px 8px; border-radius: 99px; background: var(--lavender-soft); color: var(--purple) !important; font-weight: 600 !important; }',
    '#pt .fg-exr__t { margin: 2px 0 10px; } #pt#pt .fg-exr__t { font-size: 12px !important; font-weight: 600 !important; color: var(--ink); }',
    '#pt .fg-exr__f { margin: 0 0 10px; } #pt .fg-exr__f b { display: block; margin-bottom: 2px; color: var(--ink); } #pt .fg-exr__f p { margin: 0; color: var(--ink-2); }',
    /* Community and Study team */
    '#pt .fg-mod { color: var(--purple) !important; font-weight: 600 !important; }',
    '#pt .fg-teamchip { margin-left: auto; white-space: nowrap; flex: none; display: inline-flex !important; align-items: center; gap: 3px; padding: 3px 7px; border-radius: 99px; background: #F0F0F2; color: var(--ink) !important; cursor: pointer; }',
    '#pt .fg-teamchip svg { width: 11px; height: 11px; fill: none; stroke: currentColor; stroke-width: 1.8; }',
    '#pt .fg-adv { display: flex; gap: 8px; align-items: flex-start; margin: 0 0 10px; padding: 8px 10px; border-radius: 10px; background: var(--lavender-soft); color: var(--ink-2); }',
    '#pt .fg-adv i svg { width: 13px; height: 13px; fill: none; stroke: var(--purple); stroke-width: 1.8; display: block; margin-top: 1px; }',
    '#pt .fg-adv u { color: var(--purple); cursor: pointer; }',
    '#pt#pt .fg-ans { background: #E3F4E6 !important; color: #2E7D32 !important; padding: 1px 8px !important; border-radius: 99px !important; }',
    '#pt .fg-tm__k { margin: 6px 0 6px; } #pt#pt .fg-tm__k { font-size: 12px !important; font-weight: 600 !important; color: var(--ink); }',
    '#pt#pt .fg-team-scr .j-co { margin: 0 0 4px !important; }',
    '#pt#pt .fg-team-scr .fg-tm__k { margin: 8px 0 2px !important; }',
    '#pt#pt .fg-msg--fill { background: var(--purple) !important; color: #fff !important; border-color: var(--purple) !important; }',
    '#pt#pt .fg-msg--fill svg { stroke: #fff !important; }',
    '#pt .fg-tm__r .j-chev { margin-left: auto; }',
    /* Rewards: the filled points card, Days completed, More */
    '#pt .fg-pc { margin: 0 0 2px; padding: 12px 12px 10px; border-radius: 12px; background: var(--purple); color: #fff; cursor: pointer; }',
    '#pt .fg-pc--pg { cursor: default; }',
    '#pt .fg-pc__k { display: flex; justify-content: space-between; align-items: center; margin: 0 0 2px; font-size: 9px; font-weight: 600; }',
    '#pt .fg-pc .j-chev { stroke: #fff; }',
    '#pt .fg-pc__n { display: flex; align-items: baseline; gap: 6px; margin: 0 0 8px; }',
    '#pt#pt .fg-pc__n b { font-family: "Sharp Sans Display No.2", "Plus Jakarta Sans", sans-serif !important; font-size: 26px !important; font-weight: 600 !important; line-height: 1 !important; }',
    '#pt .fg-pc__n em { font-style: normal; font-size: 8.5px; opacity: .9; }',
    '#pt .fg-pc__bar { display: grid; grid-template-columns: repeat(4, 1fr) 12px; gap: 4px; align-items: center; }',
    '#pt .fg-pc__bar > span { height: 4px; border-radius: 2px; background: rgba(255,255,255,.3); overflow: hidden; }',
    '#pt .fg-pc__bar > span i { display: block; height: 100%; background: #fff; border-radius: 2px; }',
    '#pt .fg-pc__bar s { display: flex; justify-content: center; }',
    '#pt .fg-pc__bar s svg { width: 9px; height: 14px; display: block; overflow: visible; }',
    '#pt .fg-pc__bar s svg rect:first-child { fill: none !important; stroke: #fff !important; stroke-width: 2.4; }',
    '#pt .fg-pc__bar s svg .j-pts__cam { fill: #fff !important; stroke: none !important; }',
    '#pt .fg-pc__l { display: grid; grid-template-columns: repeat(4, 1fr) 12px; gap: 4px; margin-top: 4px; }',
    '#pt .fg-pc__l span { display: flex; flex-direction: column; align-items: center; font-size: 7.5px; line-height: 1.3; }',
    '#pt .fg-pc__l b { font-weight: 500; } #pt .fg-pc__l em { font-style: normal; opacity: .85; }',
    '#pt#pt .fg-pc__l b, #pt#pt .fg-pc__f, #pt#pt .fg-pc__n em { font-weight: 400 !important; }',
    '#pt .fg-pc__f { margin: 8px 0 0; font-size: 8.5px; line-height: 1.45; }',
    '#pt .fg-dc { display: flex; align-items: center; gap: 8px; margin: 0 0 2px; padding: 9px 10px; border-radius: 10px; background: var(--lavender-soft); border: 1px solid var(--lavender); cursor: pointer; font-size: 9.5px; color: var(--ink); }',
    '#pt .fg-dc span { flex: 1; } #pt .fg-dc i svg { width: 14px; height: 14px; display: block; }',
    '#pt#pt .fg-more { margin-top: 6px !important; }',
    /* Days completed, Impact and Refer share one icon column and one text column (Chloe, 8 Dec 2026) */
    '#pt#pt#pt .fg-ref { border: 1px solid var(--lavender); }',
    '#pt .fg-dc > i, #pt .fg-ref > i, #pt#pt#pt .fg-more .j-lrow > i { flex: none; width: 16px; display: flex; justify-content: center; margin: 0 !important; }',
    '#pt .fg-dc > i svg { width: 16px !important; height: 16px !important; }',
    '#pt#pt#pt .fg-more .j-lrow { gap: 8px !important; padding-left: 11px !important; padding-right: 11px !important; }',
    '#pt#pt#pt .fg-more .j-lrow > i svg { width: 16px !important; height: 16px !important; }',
    '#pt#pt .fg-more__k, #pt#pt .fg-ps__k, #pt#pt .fg-dd__h { font-size: 12px !important; font-weight: 600 !important; line-height: 1.25 !important; }',
    '#pt .fg-more__k { margin: 0 0 4px; font-size: 13px; font-weight: 600; color: var(--ink); }',
    '#pt#pt .fg-ref { display: flex; align-items: flex-start; gap: 8px; margin: 4px 0 0 !important; padding: 10px !important; border-radius: 10px; background: var(--lavender-soft); cursor: pointer; }',
    '#pt .fg-ref > i svg { width: 16px; height: 16px; display: block; } #pt .fg-ref > .j-chev { margin-top: 3px; }',
    '#pt .fg-ref span { flex: 1; display: flex; flex-direction: column; gap: 2px; }',
    '#pt .fg-ref b { font-size: 9.5px; font-weight: 600; color: var(--ink); } #pt .fg-ref em { font-style: normal; font-size: 8.5px; line-height: 1.4; color: var(--ink-2); }',
    /* Days completed */
    '#pt .fg-dc__sub { color: var(--purple) !important; font-weight: 600; margin: -4px 0 8px; }',
    '#pt .fg-cal__m { display: flex; gap: 3px; margin: 0 0 10px; flex-wrap: nowrap; overflow-x: auto; scrollbar-width: none; overscroll-behavior-x: contain; } #pt .fg-cal__m::-webkit-scrollbar { display: none; } #pt .fg-cal__m span { flex: none; }',
    '#pt .fg-cal__m span { white-space: nowrap; padding: 2px 6px; border-radius: 99px; background: #F0F0F2; font-size: 8.5px; color: var(--ink-2); cursor: pointer; }',
    '#pt .fg-cal__m span.is-on { background: var(--lavender-soft); color: var(--purple); font-weight: 600; }',
    '#pt .fg-cal__h { display: flex; align-items: center; gap: 10px; margin: 0 0 6px; }',
    '#pt .fg-cal__h b { flex: 1; font-size: 9px; font-weight: 600; color: var(--ink); }',
    '#pt .fg-cal__h span { cursor: pointer; padding: 2px; } #pt .fg-cal__h span.is-off { opacity: .3; pointer-events: none; }',
    '#pt .fg-cal__dw, #pt .fg-cal__g { display: grid; grid-template-columns: repeat(7, 1fr); gap: 4px; margin: 0 0 4px; }',
    '#pt .fg-cal__g[hidden] { display: none; }',
    '#pt .fg-cal__dw span { text-align: center; font-size: 7.5px; color: var(--ink-2); }',
    '#pt .fg-cal__g b { display: flex; flex-direction: column; align-items: center; justify-content: center; height: 30px; border-radius: 7px; font-weight: 400; cursor: pointer; }',
    '#pt .fg-cal__g b u { text-decoration: none; font-size: 9px; font-weight: 600; color: var(--ink); }',
    '#pt .fg-cal__g b s { text-decoration: none; display: none; font-size: 7.5px; color: var(--ink-2); }',
    '#pt .fg-cal[data-m="all"] b s[data-k="all"], #pt .fg-cal[data-m="bp"] b s[data-k="bp"], #pt .fg-cal[data-m="wt"] b s[data-k="wt"], #pt .fg-cal[data-m="hr"] b s[data-k="hr"] { display: block; }',
    '#pt .fg-cal__g b.is-done { background: var(--lavender-soft); }',
    '#pt .fg-cal__g b.is-pick { background: var(--purple); } #pt .fg-cal__g b.is-pick u, #pt .fg-cal__g b.is-pick s { color: #fff; }',
    '#pt .fg-cal__g b.is-next { cursor: default; } #pt .fg-cal__g b.is-next u { color: #A1A1A6; font-weight: 400; }',
    '#pt .fg-cal__g b.is-now:not(.is-pick) { box-shadow: inset 0 0 0 1.5px var(--purple); }',
    '#pt .fg-cal__note { margin: 6px 0 0; font-size: 8.5px; line-height: 1.45; color: var(--ink-2); }',
    '#pt .fg-dd { margin-top: 14px; }',
    '#pt .fg-dd__h { margin: 0 0 4px; padding-bottom: 6px; border-bottom: 1px dashed var(--line); font-size: 13px; font-weight: 600; color: var(--ink); }',
    '#pt .fg-dd__r { display: flex; justify-content: space-between; margin: 0; padding: 5px 0; font-size: 9.5px; color: var(--ink); }',
    '#pt .fg-dd__r b { font-weight: 600; }',
    /* Your points */
    '#pt .fg-deal { margin: 0 0 14px; padding: 9px 12px 10px; border-radius: 12px; background: var(--lavender-soft); border: 1px solid var(--lavender); }',
    '#pt .fg-deal b { display: block; font-size: 9.5px; font-weight: 600; color: var(--ink); margin-bottom: 3px; }',
    '#pt .fg-deal p { margin: 0; font-size: 8.5px; line-height: 1.45; color: var(--ink-2); }',
    '#pt .fg-ps { margin: 0 0 14px; }',
    '#pt .fg-ps__k { margin: 0; font-size: 13px; font-weight: 600; color: var(--ink); }',
    '#pt .fg-ps__s { margin: 1px 0 4px; padding-bottom: 6px; border-bottom: 1px dashed var(--line); font-size: 8.5px; color: var(--ink-2); }',
    '#pt .fg-ps__f { margin: 6px 0 0; font-size: 8.5px; color: var(--ink-2); }',
    '#pt .fg-pr { display: grid; grid-template-columns: 18px minmax(0, 1fr) auto; gap: 8px; align-items: center; padding: 5px 0; }',
    '#pt#pt .fg-pr i svg.j-tier__ph { margin: 0 !important; width: 10px !important; height: 16px !important; } #pt#pt .fg-pr i svg.j-tier__ph rect:first-child { fill: var(--purple) !important; stroke: none !important; } #pt#pt .fg-pr i svg.j-tier__ph .j-pts__cam { fill: #fff !important; }',
    '#pt .fg-pr i { display: flex; justify-content: center; align-items: center; width: 18px; } #pt .fg-pr i svg, #pt .fg-pr i img { width: 16px; height: 16px; display: block; }',
    '#pt .fg-pr span { display: flex; flex-direction: column; gap: 1px; } #pt .fg-pr b { font-size: 9.5px; font-weight: 600; color: var(--ink); } #pt .fg-pr em { font-style: normal; font-size: 8.5px; color: var(--ink-2); }',
    '#pt .fg-pr s { text-decoration: none; font-size: 9.5px; font-weight: 600; color: var(--ink); }',
    '#pt .fg-pts__tot { display: flex; justify-content: space-between; margin: 0; padding: 8px 0 4px; border-top: 1px solid var(--line); font-size: 9.5px; font-weight: 600; color: var(--ink); }',
    /* month report: the summary and Share with your doctor */
    '#pt .fg-sum { margin: 10px 0 8px; padding: 10px 12px; border-radius: 10px; background: var(--lavender-soft, #E6F4F1); }',
    '#pt .fg-sum b { display: block; font-size: 10.5px; font-weight: 600; color: var(--ink); margin-bottom: 3px; }',
    '#pt .fg-sum p { margin: 0; font-size: 9.5px; line-height: 1.45; color: var(--ink-2); }',
    '#pt .fg-share { margin: 0 0 10px; text-align: center; }',
    '#pt .fg-share__b { display: flex; justify-content: center; width: 100%; box-sizing: border-box; }',
    '#pt .fg-share p { margin: 4px 0 0; font-size: 8.5px; color: var(--ink-2); }',
    '#pt .j-rps .fg-db__st { margin-top: 2px; }',
    '#pt#pt .j-rps__t > em { white-space: normal !important; overflow: visible !important; text-overflow: clip !important; }',
    /* Day 85: the impact line, and the month 3 banner over the readings */
    '#pt .fg-impact { display: flex; align-items: center; gap: 10px; margin: 12px 0 4px; padding-left: 6px; font-size: 10px; color: var(--ink-2); }',
    '#pt .fg-impact i { width: 16px; height: 16px; flex: none; display: grid; }',
    '#pt .fg-impact svg { width: 16px; height: 16px; fill: var(--ink-2); }',
    '#pt .fg-m3 { display: flex; align-items: center; gap: 8px; margin-left: -8px !important; margin-right: -8px !important; padding: 8px 10px; border-radius: 12px 12px 0 0; background: var(--lavender-soft, #E6F4F1); }',
    '#pt .fg-m3 + .j-wk { border-top-left-radius: 0 !important; border-top-right-radius: 0 !important; margin-top: 0 !important; }',
    '#pt .fg-m3 span { flex: 1; min-width: 0; }',
    '#pt .fg-m3 b { display: block; font-size: 10.5px; font-weight: 600; color: var(--purple, #0F766E); }',
    '#pt .fg-m3 em { display: block; font-style: normal; font-size: 9.5px; color: var(--ink-2); }',
    '#pt .fg-m3 s { text-decoration: none; font-size: 9.5px; font-weight: 600; color: var(--purple, #0F766E); white-space: nowrap; cursor: pointer; }',
    '#pt .fg-m3 u { text-decoration: none; margin-left: 3px; }',
    '#pt .fg-db__st--bad .j-chev, #pt .fg-m3 .j-chev { stroke: currentColor; width: 8px; height: 8px; margin-left: 2px; }',
    '#pt .fg-refer u .j-chev { display: block; width: 10px; height: 10px; }',
    '#pt#pt .fg-m3 s, #pt#pt .fg-m3 s u { font-size: 9px !important; }',
    '#pt#pt .fg-m3 b { white-space: nowrap; }',
    /* the renewal card's outline, as in Figma */
    '#pt .j-rnw { border: 1px solid #E8A33D !important; border-radius: 14px; }',
    /* Roadmap folds: week 1 closes to its line, the others open on a tap */
    '#pt .j-st.fg-fold { cursor: pointer; }',
    '#pt .j-st.fg-fold:not(.is-open) .j-st__note, #pt .j-st.fg-wk1:not(.is-open) .j-st__tasks { display: none !important; }',
    '#pt .j-st.fg-fold.is-open .j-chev.is-down { transform: rotate(-90deg); }',
    /* roadmap rows: a narrower icon column and padding, so the task name
       and its minutes never run into each other */
    '#pt .j-st__tasks > span { grid-template-columns: 20px minmax(0, 1fr) auto !important; column-gap: 4px !important; padding-left: 5px !important; }',
    '#pt .j-st__tasks > span:not(.is-tap) { padding-right: 5px !important; }',
    '#pt .j-st__tasks > span > b { white-space: nowrap; }',
    /* week 1, closed: a plain row, as in Figma 13b */
    '#pt .j-st.fg-wk1:not(.is-open) { background: none !important; box-shadow: none !important; }',
    /* weeks 2 to 4, open: the same box as week 1 */
    '#pt .j-st.fg-wk24.is-open { background: #FAFAF9; border-radius: 12px; padding: 10px 16px 12px; margin: 4px -16px; box-shadow: inset 0 0 0 1px #A8DDD3; }',
    '#pt .j-st.fg-wk24 .j-st__tasks span { background: var(--white); }',
    /* the step count under the bar, where the title was */
    '.j-step__t.fg-count { font-weight: 600 !important; color: var(--ink) !important; }'
  ].join('\n');
  document.head.appendChild(css);

  function edit(html, fn) {
    var t = document.createElement('template');
    t.innerHTML = html;
    fn(t.content);
    return t.innerHTML;
  }
  function el(h) { var t = document.createElement('template'); t.innerHTML = h.trim(); return t.content.firstChild; }

  /* 02 First month preview: one sentence for the time, what you wear apart
     from what you do, and the bracelet worn every day */
  function preview(c) {
    var chart = c.querySelector('.j-efc');
    var spot = chart && (chart.closest('.j-spot') || chart);
    var hd = c.querySelector('.u-body > .j-hd');
    if (hd && !c.querySelector('.fg-time')) hd.insertAdjacentElement('afterend', el('<p class="j-sub fg-time">Week 1 takes about 40 minutes in total. After that, about 20 minutes a week.</p>'));
    if (spot) spot.remove();
    var list = c.querySelector('.j-crs--rcpt'), k = c.querySelector('p.j-helps__k');
    if (!list || !k) return;
    var rows = [].slice.call(list.querySelectorAll('.j-cr'));
    var wear = el('<div class="j-crs j-crs--rcpt fg-wearlist"></div>');
    rows.forEach(function (r) {
      var name = r.querySelector('.j-cr__t b');
      if (!name || !/^(Patch|Bracelet)$/.test(name.textContent.trim())) return;
      if (name.textContent.trim() === 'Bracelet') {
        var em = r.querySelector('em');
        if (em) { em.textContent = 'Every day'; em.classList.add('fg-every'); }
      }
      wear.appendChild(r);
    });
    var tip = c.querySelector('.j-efn__tip');
    if (tip) {
      var info = tip.querySelector('.j-info');
      if (info) info.remove();
      var b = tip.querySelector('b');
      if (b) b.textContent = 'Keep the study phone by your bed at night so your data can sync.';
      tip.classList.add('fg-tip');
      wear.appendChild(tip);
    }
    k.insertAdjacentElement('beforebegin', el('<p class="j-helps__k fg-wear">What you’ll wear</p>'));
    k.insertAdjacentElement('beforebegin', wear);
  }

  /* 03 Setup overview: the study group card, as in Help */
  function overview(c) {
    var dr = c.querySelector('.u-thumb .j-co--help');
    if (!dr || /Dana/.test(dr.textContent)) return;
    var alt = dr.nextElementSibling && dr.nextElementSibling.classList.contains('j-cop') ? dr.nextElementSibling : null;
    var w = document.createElement('div');
    w.innerHTML = groupCard();
    if (alt) alt.remove();
    var kids = [].slice.call(w.children);
    kids.forEach(function (k) { dr.parentNode.insertBefore(k, dr); });
    dr.remove();
  }

  /* 04–07: what to do is the large title, the step count sits under the bar */
  function step(c) {
    var nav = c.querySelector('.u-nav b'), t = c.querySelector('.j-step__t');
    if (!nav || !t || !/^Step \d of 6$/.test(nav.textContent.trim())) return;
    var what = t.textContent.trim(), count = nav.textContent.trim();
    nav.textContent = what;
    nav.classList.add('fg-steptitle');
    t.textContent = count;
    t.classList.remove('u-lead');
    t.classList.add('fg-count');
  }

  /* 09–12 Today: one blood pressure a day, so the second one goes; on the
     renewal day, Impact is a line, not a task, and the month 3 banner links
     to the earlier reports */
  var IMPACT = '<svg viewBox="0 -960 960 960" aria-hidden="true"><path d="M640-440 474-602q-31-30-52.5-66.5T400-748q0-55 38.5-93.5T532-880q32 0 60 13.5t48 36.5q20-23 48-36.5t60-13.5q55 0 93.5 38.5T880-748q0 43-21 79.5T807-602L640-440Zm0-112 109-107q19-19 35-40.5t16-48.5q0-22-15-37t-37-15q-14 0-26.5 5.5T700-778l-60 72-60-72q-9-11-21.5-16.5T532-800q-22 0-37 15t-15 37q0 27 16 48.5t35 40.5l109 107ZM280-220l278 76 238-74q-5-9-14.5-15.5T760-240H558q-27 0-43-2t-33-8l-93-31 22-78 81 27q17 5 40 8t68 4q0-11-6.5-21T578-354l-234-86h-64v220ZM40-80v-440h304q7 0 14 1.5t13 3.5l235 87q33 12 53.5 42t20.5 66h80q50 0 85 33t35 87v40L560-60l-280-78v58H40Zm80-80h80v-280h-80v280Z"/></svg>';
  function today(c) {
    [].forEach.call(c.querySelectorAll('.j-ck'), function (r) {
      var b = r.querySelector('b');
      if (b && /^Second blood pressure/.test(b.textContent.trim())) r.remove();
    });
    /* completed rows show the value only, no time (Figma 09) */
    [].forEach.call(c.querySelectorAll('.j-ck.is-done em'), function (e) { e.textContent = e.textContent.replace(/,\s*\d{1,2}:\d\d\s?[AP]M$/, ''); });
    /* parts the notes point at */
    var h = c.querySelector('p.fg-h'); if (h && /Today/.test(h.textContent)) h.classList.add('fg-tasks');
    [].forEach.call(c.querySelectorAll('.fg-chip'), function (p) { if (/ to [A-Z]/.test(p.textContent)) p.classList.add('fg-pts'); });
    var q = c.querySelector('.j-tvc .j-ch__t b'); if (q) q.classList.add('fg-qotd');
    if (!c.querySelector('.j-rnw') || c.querySelector('.fg-impact')) return;
    var list = c.querySelector('.j-cks--ring');
    if (list) list.insertAdjacentElement('afterend', el('<p class="fg-impact"><i>' + IMPACT + '</i>Your impact report opens in 5 days.</p>'));
    var wk = c.querySelector('.j-wk');
    if (wk) wk.insertAdjacentElement('beforebegin', el('<div class="fg-m3"><span><b>Month 3 report</b><em>Ready in 5 days, from your own readings</em></span>' +
      '<s role="button" data-tap="view:15D">See months 1 and 2<u aria-hidden="true"><svg class="j-chev" viewBox="0 0 10 10" aria-hidden="true"><path d="M3.6 1.8 6.8 5 3.6 8.2"></path></svg></u></s></div>'));
  }

  /* 13 Roadmap: every stage with more to it folds, with a ⌄; weeks 2 to 4
     open on what carries on after week 1 (13b) */
  var CHEV = '<svg class="j-chev is-down" viewBox="0 0 10 10" aria-hidden="true"><path d="M3.6 1.8 6.8 5 3.6 8.2"></path></svg>';
  function roadmap(c) {
    var st = [].slice.call(c.querySelectorAll('.j-road2 > .j-st'));
    var dc = c.querySelector('.j-day'); if (dc) dc.classList.add('fg-day');
    var wk1 = st.filter(function (s) { return s.classList.contains('is-now'); })[0];
    var tasks = wk1 && wk1.querySelector('.j-st__tasks');
    function fold(s, open, own) {
      s.classList.add('fg-fold');
      if (!own) s.classList.add('is-fold');
      if (open) s.classList.add('is-open');
      s.setAttribute('data-tap', 'toggle');
      s.setAttribute('role', 'button');
      var m = s.querySelector('.j-st__m');
      if (m && !m.querySelector('.j-chev')) m.innerHTML = CHEV;
    }
    st.forEach(function (s) {
      var name = (s.querySelector('.j-st__t b') || {}).textContent || '';
      if (s === wk1) { fold(s, true, true); s.classList.add('fg-wk1'); }
      if (s === wk1) [].forEach.call(s.querySelectorAll('.j-st__tasks em'), function (e) { if (/day 7/.test(e.textContent)) e.classList.add('fg-patchrow'); });
      else if (name === 'Weeks 2 to 4' && tasks && !s.querySelector('.j-st__tasks')) {
        var box = tasks.cloneNode(true);
        [].forEach.call(box.querySelectorAll('span'), function (sp) {
          var b = sp.querySelector(':scope > b');
          if (b && /^(Patch|Your heart rhythm)/.test(b.textContent)) sp.remove();
        });
        s.appendChild(el('<p class="j-st__note">Every week, days 8 to 28</p>'));
        s.appendChild(box);
        fold(s, false);
        s.classList.add('fg-wk24');
      }
      else if (name === 'Your report' && !s.querySelector('.j-st__tasks')) {
        s.appendChild(el('<div class="j-st__tasks"><span><b>Your month 1 report</b><i></i><em>About 3 minutes to read</em></span></div>'));
        fold(s, false);
      }
    });
  }

  /* 21 Vitals: each tile named, with a green dot when in range; the ECG
     says where it comes from; a day-by-day history row. 20c: on day 2,
     while the bracelet isn't syncing, the heart-rate tile turns red */
  function day() { var s = document.querySelector('.pp-time__stop[aria-current]'); return s ? +s.getAttribute('data-k') : -1; }
  function vitals(c) {
    var dbs = c.querySelector('.j-dbs');
    if (!dbs || dbs.classList.contains('fg-dbs')) return;
    dbs.classList.add('fg-dbs');
    var hd = c.querySelector('.u-body > .j-hd');
    if (hd) hd.insertAdjacentElement('afterend', el('<p class="j-sub fg-vsub">Showing all 90 days. Tap a tile to see its history.</p>'));
    var NAME = { 'Blood pressure': 'Blood pressure', 'Weight': 'Weight', 'Resting HR': 'Heart rate' };
    var warn = day() === 1 && !window.ptSyncFixed;
    [].forEach.call(dbs.querySelectorAll('.j-db'), function (t) {
      var lab = t.getAttribute('aria-label') || '', b = t.querySelector('b'), i = t.querySelector('i');
      var name = NAME[lab] || (/^Heart rhythm/.test(lab) ? 'Heart rhythm (ECG)' : '');
      if (name) t.insertBefore(el('<em class="fg-db__k">' + name + '</em>'), t.firstChild);
      var v = b ? b.firstChild && b.firstChild.nodeType === 3 ? b.firstChild.textContent.trim() : '' : '';
      var bp = /^(\d+)\/(\d+)$/.exec(v), ok = false;
      if (lab === 'Blood pressure' && bp) ok = +bp[1] < 120 && +bp[2] < 80;
      if (lab === 'Resting HR' && /^\d+$/.test(v)) ok = +v >= 50 && +v <= 100;
      if (lab === 'Resting HR' && warn) {
        t.classList.add('fg-bad-tile');
        if (b && b.firstChild && b.firstChild.nodeType === 3) b.firstChild.textContent = '—';
        if (i) i.textContent = 'Last synced 8 hours ago';
        t.appendChild(el('<u class="fg-db__st fg-db__st--bad" role="button" data-tap="view:ts-1"><s></s>Not syncing · Fix it <svg class="j-chev" viewBox="0 0 10 10" aria-hidden="true"><path d="M3.6 1.8 6.8 5 3.6 8.2"></path></svg></u>'));
        return;
      }
      if (ok) t.appendChild(el('<u class="fg-db__st fg-db__ok"><s class="fg-dot" aria-hidden="true"></s>Normal</u>'));
      if (/^Heart rhythm/.test(lab) && i) i.textContent = i.textContent.replace(/^Ready on day (\d+)$/, 'From your patch, ready on day $1');
    });
    var rl = c.querySelector('.j-rcpt__l');
    if (rl && !rl.querySelector('.fg-hist')) rl.insertBefore(el('<div class="j-rcpt__r fg-hist" role="button" data-tap="view:res.v2-3-streak-full"><span>Day-by-day history</span><b>See any day</b></div>'), rl.firstChild);
  }

  /* where a blood pressure sits: Normal below 120/80, Slightly high to
     129/80, High above */
  function bpBand(s, d) { return s < 120 && d < 80 ? 'Normal' : s < 130 && d < 80 ? 'Slightly high' : 'High'; }

  /* 15 Blood pressure · Done: a Normal pill with the threshold and this
     week's average, in place of the change since yesterday; chips without
     emoji */
  function bpDone(c) {
    var g = c.querySelector('.j-gauge__v'), yd = c.querySelector('.j-yd');
    if (!g || !yd) return;
    var n = [].map.call(g.querySelectorAll('p b'), function (b) { return +b.textContent; });
    var band = bpBand(n[0], n[1]);
    var l = c.querySelector('.j-rd__l'); if (l) l.textContent = 'Recorded, your 6th this week.';
    yd.replaceWith(el('<div class="fg-bpok"><p><span class="fg-pill' + (band === 'Normal' ? '' : ' is-warn') + '"><s></s>' + band + '</span><em>Normal is below 120/80</em></p>' +
      '<p class="fg-bpok__avg">Your average this week: <b>120/78</b></p></div>'));
    [].forEach.call(c.querySelectorAll('.j-rn2__chip > i'), function (i) { i.remove(); });
  }

  /* 22 Vitals · Blood pressure: the top bar with Help; the latest reading
     on a Normal / Slightly high / High bar; Week, Month, 3 months; what you
     were doing beside a reading */
  function bpTrend(c) {
    var top = c.querySelector('.j-trv__top');
    if (!top || c.querySelector('.fg-band')) return;
    var v = (top.querySelector('.j-trv__n') || {}).textContent || '', m = /(\d+)\s*\/\s*(\d+)/.exec(v);
    if (!m) return;
    var s = +m[1], d = +m[2], band = bpBand(s, d);
    var vs = top.querySelector('.j-trv__vs');
    if (vs) vs.replaceWith(el('<span class="fg-pill' + (band === 'Normal' ? '' : ' is-warn') + '"><s></s>' + band + '</span>'));
    /* the marker: Normal fills the first half of the bar (to 120), Slightly
       high to 130, High the rest (to 150) */
    var pos = Math.max(2, Math.min(98, s < 120 ? (s - 90) / 30 * 55 : s < 130 ? 55 + (s - 120) / 10 * 25 : 80 + (s - 130) / 20 * 20));
    var rng = c.querySelector('.j-trv__rng');
    var bar = el('<div class="fg-band"><div class="fg-band__bar"><i></i><i></i><i></i><b style="left:' + pos.toFixed(1) + '%"></b></div>' +
      '<p class="fg-band__k"><span>Normal</span><span>Slightly high</span><span>High</span></p>' +
      '<p class="fg-band__t">Normal is below 120/80. ' + (band === 'Normal' ? 'Yours is within it.' : 'Yours is just above it.') + '</p></div>');
    if (rng) rng.replaceWith(bar); else top.after(bar);
    var ch = c.querySelector('.j-trv__ch');
    if (ch) ch.before(el('<div class="fg-seg" role="tablist"><span class="is-on" role="tab" onclick="this.parentNode.querySelectorAll(\'span\').forEach(function(x){x.classList.toggle(\'is-on\',x===this)},this)">Week</span>' +
      '<span role="tab" onclick="this.parentNode.querySelectorAll(\'span\').forEach(function(x){x.classList.toggle(\'is-on\',x===this)},this)">Month</span>' +
      '<span role="tab" onclick="this.parentNode.querySelectorAll(\'span\').forEach(function(x){x.classList.toggle(\'is-on\',x===this)},this)">3 months</span></div>'));
    var TAGS = ['Stressed', 'Had coffee', '', 'Just moved'];
    [].forEach.call(c.querySelectorAll('.j-raw tbody tr'), function (tr, k) {
      var td = tr.querySelector('td'); if (td && TAGS[k]) td.appendChild(el('<span class="fg-tag">' + TAGS[k] + '</span>'));
    });
  }

  /* every reading history (tr-*) gets the top bar with Help (Figma 02 top
     bar, 22) */
  function trHead(c) {
    var nav = c.querySelector('.u-body > .j-trv__nav'), un = c.querySelector('.u-body > .u-nav');
    if (!nav || !un || c.querySelector('.fg-trhd')) return;
    var hd = el('<div class="j-hd fg-trhd"></div>');
    nav.before(hd); hd.appendChild(nav); hd.appendChild(un);
    nav.classList.add('j-back');
    var acts = nav.querySelector('.j-trv__acts'); if (acts) acts.remove();
    un.appendChild(el('<span class="j-help" data-tap="sheet:help3">Help</span>'));
  }

  /* 23 Month report: a written summary first, Share with your doctor, the
     four measures as averages with their usual range and a green dot when
     normal, and What we collected at the bottom */
  var KEEP = ['Blood pressure', 'Weight', 'Resting heart rate', 'Highest heart rate'];
  function report(c) {
    var rps = c.querySelector('.j-rps'), rpad = c.querySelector('.j-rpad');
    if (!rps || !rpad || c.querySelector('.fg-sum')) return;
    var val = {};
    [].forEach.call(rps.querySelectorAll('.j-rps__t'), function (t) {
      var k = (t.querySelector('em') || {}).textContent || '', b = t.querySelector('b'), i = t.querySelector('i');
      if (KEEP.indexOf(k) < 0) { t.remove(); return; }
      var v = b && b.firstChild && b.firstChild.nodeType === 3 ? b.firstChild.textContent.trim() : '';
      val[k] = v;
      t.querySelector('em').textContent = k + ' · average';
      if (i) i.textContent = 'Usual range ' + i.textContent.trim();
      var bp = /^(\d+)\/(\d+)$/.exec(v), ok = false;
      if (k === 'Blood pressure' && bp) ok = +bp[1] < 120 && +bp[2] < 80;
      if (k === 'Resting heart rate' && /^\d+$/.test(v)) ok = +v >= 50 && +v <= 100;
      if (ok) t.appendChild(el('<u class="fg-db__st fg-db__ok"><s class="fg-dot" aria-hidden="true"></s>Normal</u>'));
    });
    [].forEach.call(c.querySelectorAll('.j-rpm'), function (m) {
      var k = (m.querySelector('.j-rpm__h b') || {}).textContent || '';
      if (KEEP.indexOf(k) < 0) m.remove();
    });
    var felt = c.querySelector('.j-rpq2'); if (felt) felt.remove();
    var who = c.querySelector('.j-rpwho');
    var tip = who && who.nextElementSibling && who.nextElementSibling.classList.contains('j-spot__tip') ? who.nextElementSibling : who;
    var m = (c.querySelector('.u-nav b') || {}).textContent || '', n = (/Month (\d+)/.exec(m) || [])[1] || '1';
    var wt = parseFloat(val['Weight']) || 0, bpOk = /^(\d+)\/(\d+)$/.exec(val['Blood pressure'] || '');
    var sum = el('<div class="fg-sum"><b>Your ' + (n === '1' ? 'first' : n === '2' ? 'second' : 'third') + ' month</b><p>You finished the month without missing a day. Your blood pressure averaged ' + (val['Blood pressure'] || '') +
      (bpOk && +bpOk[1] < 120 && +bpOk[2] < 80 ? ', which is in the normal range,' : ',') + ' and your weight held steady at about ' + Math.round(wt) + ' lb. Your resting heart rate averaged ' + (val['Resting heart rate'] || '') + ' bpm.' +
      (n === '3' ? '' : ' Next month’s report will show how these change over time.') + '</p></div>');
    var share = el('<div class="fg-share"><span class="u-btn u-btn--ghost fg-share__b" role="button" data-tap="sheet:rp.share">Share with your doctor</span><p>You choose exactly who gets it. Print or send to MyChart.</p></div>');
    if (tip) { tip.after(sum); sum.after(share); }
    var k = c.querySelector('.j-rpk'), ft = c.querySelector('.j-rpft');
    if (k && ft) { ft.before(k); ft.before(rpad); }
    var sh = c.querySelector('.j-rpsh'); if (sh) { var st = sh.nextElementSibling; sh.remove(); }
    var ico = c.querySelector('.j-rp__sh'); if (ico) ico.remove();
  }

  /* 24–26 Rewards, points only (no earnings, no cash bonus) */
  var CHEVR = '<svg class="j-chev" viewBox="0 0 10 10" aria-hidden="true"><path d="M3.6 1.8 6.8 5 3.6 8.2"></path></svg>';
  var TIER = [[500, 'Bronze', 'The scale is yours.'], [1000, 'Silver', 'The blood pressure cuff is yours.'], [1500, 'Gold', 'The bracelet is yours.'], [2000, 'Platinum', 'The phone is yours.']];
  function n2(v) { return Number(v).toLocaleString('en-US'); }
  function nextT(p) { for (var i = 0; i < TIER.length; i++) if (p < TIER[i][0]) return TIER[i]; return null; }
  function ptsCard(c, pts, big) {
    var nx = nextT(pts), bar = c.querySelector('.j-tier'), phone = bar && bar.querySelector('.j-tier__bar > svg');
    var segs = TIER.map(function (t, k) { var lo = k ? TIER[k - 1][0] : 0, w = Math.max(0, Math.min(1, (pts - lo) / (t[0] - lo))); return '<span><i style="width:' + Math.round(w * 100) + '%"></i></span>'; }).join('');
    var labels = TIER.map(function (t) { return '<span><b>' + t[1] + '</b><em>' + n2(t[0]) + '</em></span>'; }).join('');
    return '<div class="fg-pc__n"><b>' + n2(pts) + '</b><em>' + (big ? 'points earned · ' + (nx ? n2(nx[0] - pts) + ' more for ' + nx[1] : 'Platinum reached') : (nx ? n2(nx[0] - pts) + ' to ' + nx[1] : 'The phone is yours')) + '</em></div>' +
      '<div class="fg-pc__bar">' + segs + (phone ? '<s>' + phone.outerHTML + '</s>' : '') + '</div><div class="fg-pc__l">' + labels + '</div>';
  }
  function dayOf(c) {
    var t = (c.querySelector('.j-day') || {}).textContent || '', m = /Day (\d+)/.exec(t) || [], l = /(\d+) days? left/.exec(t);
    if (m[1]) return +m[1];
    if (l) return 90 - +l[1];
    var s = document.querySelector('.pp-time__stop[aria-current]'), d = s && /Day (\d+)/.exec(s.textContent);
    return d ? +d[1] : 1;
  }
  function hub(c) {
    var p = c.querySelector('.j-lib__pts');
    if (!p || c.querySelector('.fg-pc')) return;
    var pts = parseInt(((p.querySelector('b') || {}).textContent || '0').replace(/,/g, ''), 10) || 0;
    var day = dayOf(c);
    var card = el('<div class="fg-pc" role="button" data-tap="view:res.16A"><p class="fg-pc__k">Your points' + CHEVR + '</p>' + ptsCard(c, pts, true) +
      '<p class="fg-pc__f">Reach Platinum (2,000 points) to keep your study phone. Missing a day won’t drop your tier.</p></div>');
    var done = Math.min(day, 90);
    var dc = el('<div class="fg-dc" role="button" data-tap="view:res.v2-3-streak-full"><i>' + (typeof mFlame !== 'undefined' ? mFlame : '') + '</i><span>Days completed · ' + done + ' of 90</span>' + CHEVR + '</div>');
    var imp = c.querySelector('.j-lrow[data-name="Impact"]');
    if (!imp) imp = el('<div class="j-lrow is-soon" data-name="Impact" aria-disabled="true"><i>' + (typeof mImpact !== 'undefined' ? mImpact : '') + '</i><span>Impact</span><b>In ' + (90 - day) + ' day' + (90 - day === 1 ? '' : 's') + '</b></div>');
    var more = el('<section class="j-lsec fg-more"><p class="fg-more__k">More</p></section>');
    more.appendChild(imp);
    more.appendChild(el('<div class="fg-ref" role="button" data-tap="view:res.v2-4-share-study"><i>' + (typeof mRefer !== 'undefined' ? mRefer : '') + '</i><span><b>Refer a friend</b><em>Know someone with a heart condition? Send them the study page.</em></span>' + CHEVR + '</div>'));
    var strip = c.querySelector('.j-lib__strip');
    p.before(card); card.after(dc); dc.after(more);
    p.remove(); if (strip) strip.remove();
    [].forEach.call(c.querySelectorAll('.j-lsec:not(.fg-more)'), function (s) { s.remove(); });
  }
  function readOn(d) {
    if (d === 15) return ['117/76', '197.0 lb', '69 bpm', 117, 197.0, 69];
    var s = 114 + (d * 7) % 9, di = 73 + (d * 5) % 6, w = (197.6 - d * 0.03 + ((d * 3) % 5) / 10), h = 64 + (d * 11) % 8;
    return [s + '/' + di, w.toFixed(1) + ' lb', h + ' bpm', s, w.toFixed(1), h];
  }
  function wkLbl(pg) { var a = pg * 3 + 1, b = Math.min(13, pg * 3 + 3); return a === b ? 'Week ' + a + ' of 13' : 'Weeks ' + a + '–' + b + ' of 13'; }
  window.fgDcPick = function (b) {
    var root = b.closest('.fg-cal'); if (!root) return;
    if (b.hasAttribute('data-m')) {
      [].forEach.call(root.querySelectorAll('.fg-cal__m span'), function (x) { x.classList.toggle('is-on', x === b); });
      root.setAttribute('data-m', b.getAttribute('data-m'));
      return;
    }
    if (b.hasAttribute('data-pg')) {
      var pg = +root.getAttribute('data-pg') + +b.getAttribute('data-pg'), max = +root.getAttribute('data-max');
      if (pg < 0 || pg > max) return;
      root.setAttribute('data-pg', pg);
      [].forEach.call(root.querySelectorAll('.fg-cal__g'), function (g, i) { g.hidden = i !== pg; });
      root.querySelector('.fg-cal__wk').textContent = wkLbl(pg);
      root.querySelector('.fg-cal__p').classList.toggle('is-off', pg === 0);
      root.querySelector('.fg-cal__n').classList.toggle('is-off', pg === max);
      return;
    }
    var d = +b.getAttribute('data-d'), today = +root.getAttribute('data-today');
    if (!d || d > today) return;
    [].forEach.call(root.querySelectorAll('.fg-cal__g b[data-d]'), function (x) { x.classList.toggle('is-pick', x === b); });
    var r = readOn(d), box = root.parentNode.querySelector('.fg-dd');
    box.querySelector('.fg-dd__h').textContent = 'Day ' + d + (d === today ? ' · Today' : '');
    var v = box.querySelectorAll('.fg-dd__r b');
    v[0].textContent = r[0]; v[1].textContent = r[1]; v[2].textContent = r[2];
  };
  function streak(c) {
    var sk = c.querySelector('.j-sk');
    if (!sk || c.querySelector('.fg-cal')) return;
    var day = Math.min(90, dayOf(c));
    var nav = c.querySelector('.u-nav b'); if (nav) nav.textContent = 'Days completed';
    var dl = c.querySelector('.u-nav .j-day');
    if (dl) dl.remove();
    var sub = el('<p class="j-sub fg-dc__sub">' + day + ' of ' + day + ' days · ' + day + '-day streak</p>');
    var pg = Math.floor((day - 1) / 21), max = 4, pages = '';
    for (var p = 0; p <= max; p++) {
      var cells = '';
      for (var d = p * 21 + 1; d <= p * 21 + 21; d++) {
        if (d > 90) { if ((d - 1) % 7 === 0) break; cells += '<i></i>'; continue; }
        var r = readOn(d), st = d < day ? ' is-done' : d === day ? ' is-done is-now is-pick' : ' is-next';
        cells += '<b data-d="' + d + '" class="' + st.trim() + '" onclick="fgDcPick(this)"><u>' + d + '</u>' + (d <= day ? '<s data-k="all">✓</s><s data-k="bp">' + r[3] + '</s><s data-k="wt">' + r[4] + '</s><s data-k="hr">' + r[5] + '</s>' : '') + '</b>';
      }
      pages += '<div class="fg-cal__g"' + (p === pg ? '' : ' hidden') + '>' + cells + '</div>';
    }
    var t = readOn(day);
    var cal = el('<div class="fg-cal" data-m="bp" data-pg="' + pg + '" data-max="' + max + '" data-today="' + day + '">' +
      '<p class="fg-cal__m"><span data-m="all" onclick="fgDcPick(this)">All</span><span class="is-on" data-m="bp" onclick="fgDcPick(this)">Blood pressure</span><span data-m="wt" onclick="fgDcPick(this)">Weight</span><span data-m="hr" onclick="fgDcPick(this)">Heart rate</span></p>' +
      '<p class="fg-cal__h"><b class="fg-cal__wk">' + wkLbl(pg) + '</b><span class="fg-cal__p' + (pg === 0 ? ' is-off' : '') + '" data-pg="-1" onclick="fgDcPick(this)" role="button" aria-label="Earlier weeks"><svg class="j-chev" viewBox="0 0 10 10" aria-hidden="true" style="transform:rotate(180deg)"><path d="M3.6 1.8 6.8 5 3.6 8.2"></path></svg></span><span class="fg-cal__n' + (pg === max ? ' is-off' : '') + '" data-pg="1" onclick="fgDcPick(this)" role="button" aria-label="Later weeks">' + CHEVR + '</span></p>' +
      '<p class="fg-cal__dw"><span>S</span><span>M</span><span>T</span><span>W</span><span>T</span><span>F</span><span>S</span></p>' + pages +
      '<p class="fg-cal__note">Missed a day? Your streak starts again, but you keep your points and tier.</p></div>');
    var dd = el('<div class="fg-dd"><p class="fg-dd__h">Day ' + day + ' · Today</p><p class="fg-dd__r"><span>Blood pressure</span><b>' + t[0] + '</b></p><p class="fg-dd__r"><span>Weight</span><b>' + t[1] + '</b></p><p class="fg-dd__r"><span>Resting heart rate</span><b>' + t[2] + '</b></p></div>');
    sk.before(sub); sub.after(cal); cal.after(dd);
    var n = dd; while (n.nextElementSibling) n.nextElementSibling.remove();
    sk.remove();
  }
  function points(c) {
    var top = c.querySelector('.j-pts__top');
    if (!top || c.querySelector('.fg-pc')) return;
    var box = top.closest('.j-pts'), pts = parseInt(top.querySelector('b').textContent.replace(/,/g, ''), 10) || 0;
    var rows = [].slice.call(c.querySelectorAll('.j-pts__r'));
    var head = el('<div class="fg-pc fg-pc--pg"><p class="fg-pc__k">Your points</p>' + ptsCard(box, pts, true) + '<p class="fg-pc__f">Reach Platinum (2,000 points) to keep your study phone. Missing a day won’t drop your tier.</p></div>');
    var deal = el('<div class="fg-deal"><b>How to reach Platinum</b><p>Finish about 80% of your tasks over the 90 days. The phone unlocks for you when the study ends, and your points never go down.</p></div>');
    var gIco = [typeof cWeight !== 'undefined' ? cWeight : '', typeof cBp !== 'undefined' ? cBp : '', typeof cBand !== 'undefined' ? cBand : '', (box.querySelector('.j-tier__bar > svg') || {}).outerHTML || ''];
    function row(ic, t, s, v) { return '<div class="fg-pr"><i>' + ic + '</i><span><b>' + t + '</b><em>' + s + '</em></span><s>' + v + '</s></div>'; }
    function sec(k, s, body, foot, cl) { return '<section class="fg-ps' + (cl ? ' ' + cl : '') + '"><p class="fg-ps__k">' + k + '</p><p class="fg-ps__s">' + s + '</p>' + body + (foot ? '<p class="fg-ps__f">' + foot + '</p>' : '') + '</section>'; }
    var get = TIER.map(function (t, k) { return row(gIco[k], t[1], t[2], n2(t[0])); }).join('');
    var earned = '', soon = '', ico = {}, qn = 0;
    rows.forEach(function (r) {
      var t = (r.querySelector('b') || {}).textContent || '', e = (r.querySelector('em') || {}).textContent || '', v = (r.querySelector('s') || {}).textContent || '', ic = (r.querySelector('i') || {}).innerHTML || '';
      ico[t] = ic;
      if (r.classList.contains('is-soon')) { soon += row(ic, t, e, v); return; }
      if (['Setup', 'Days of data', 'Questionnaires'].indexOf(t) < 0) return;
      var m = /(\d+)/.exec(e) || [];
      if (t === 'Setup') e = 'You finished setup on Day 1.';
      else if (t === 'Days of data') e = m[1] + ' day' + (m[1] === '1' ? '' : 's') + ' so far, 10 points each.';
      else if (t === 'Questionnaires') { qn = 1; e = m[1] + ' answered, 20 points each.'; }
      earned += row(ic, t, e, v);
    });
    var pend = row(ico['Questionnaires'] || '', 'Questionnaires', 'Each one you answer adds 20 points.', '+20');
    var all = el('<div class="fg-pts">' +
      sec('What you can get', 'Each tier adds a device to keep.', get, 'Miss too many tasks and you can try again at your next renewal.', 'fg-ps--get') +
      sec('What’s yours', 'These points are already yours.', earned) +
      sec('Pending', 'These add points once you finish them.', pend, '', 'fg-ps--pend') +
      (soon ? sec('Coming up', 'These add points on the day of each check-in.', soon) : '') +
      '<p class="fg-pts__tot"><span>Total so far</span><b>' + n2(pts) + '</b></p></div>');
    box.before(head); head.after(deal); deal.after(all);
    var n = all; while (n.nextElementSibling) n.nextElementSibling.remove();
    box.remove();
  }

  /* 27 Community: a not-medical-advice note that links to the study team,
     "Answered by the study group", replies as words, a Study team chip in
     place of View all */
  var CHAT = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4.5 4h15A1.5 1.5 0 0 1 21 5.5v10a1.5 1.5 0 0 1-1.5 1.5H10l-4.6 3.6c-.4.3-.9 0-.9-.4V17h0A1.5 1.5 0 0 1 3 15.5v-10A1.5 1.5 0 0 1 4.5 4z"/></svg>';
  var INFO = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 11v5"/><circle cx="12" cy="7.8" r=".6"/></svg>';
  function community(c) {
    var tabs = c.querySelector('.j-cm__tabs');
    if (!tabs || c.querySelector('.fg-adv')) return;
    var mod = c.querySelector('.u-nav > span:last-child'); if (mod) mod.classList.add('fg-mod');
    var inf = c.querySelector('.u-nav .j-info'); if (inf) inf.remove();
    var all = tabs.querySelector('b');
    if (all) all.replaceWith(el('<b class="fg-teamchip" role="button" data-tap="view:fg-team">' + CHAT + 'Study team</b>'));
    tabs.after(el('<p class="fg-adv"><i aria-hidden="true">' + INFO + '</i><span>Participants share their experience, not medical advice. For health questions, <u role="button" data-tap="view:fg-team">message the study cardiologist</u>.</span></p>'));
    [].forEach.call(c.querySelectorAll('.j-post__f'), function (f) {
      [].forEach.call(f.children, function (s) {
        var t = s.textContent.trim();
        if (/^💬\s*\d+/.test(t)) s.textContent = t.replace(/^💬\s*(\d+)/, '$1 replies');
        if (s.classList.contains('j-post__team')) { s.textContent = 'Answered by the study group'; s.classList.add('fg-ans'); }
      });
    });
  }
  /* 27b Study team: who to reach, then support */
  function teamScreen() {
    if (typeof UI2 === 'undefined' || typeof scr2 !== 'function' || typeof groupCard !== 'function') return;
    var cut = function (h) { return h.replace(/<div class="j-cop">[\s\S]*$/, ''); };
    var dr = cut(drCard()).replace('<div class="j-co j-co--help">', '<div class="j-co j-co--help fg-dr">').replace('<em>Study cardiologist</em>', '<em>Dr. Maya Okafor</em><em>Health questions</em>').replace('<b>Dr. Maya Okafor</b>', '<b>Study cardiologist</b>');
    var grp = cut(groupCard()).replace('j-co__msg"', 'j-co__msg fg-msg--fill"');
    UI2['fg-team'] = scr2('<div class="u-back" data-tap="view:v2-3-community">‹ Community</div>' + nav('Study team') +
      '<p class="fg-tm__k">Reach a person</p>' + grp + dr +
      '<p class="fg-tm__k">Support</p>' +
      '<div class="j-lrow fg-tm__r" data-tap="sheet:help3"><i>' + (typeof mHelp !== 'undefined' ? mHelp : '') + '</i><span>Common questions</span>' + CHEVR + '</div>' +
      '<div class="j-lrow fg-tm__r" data-tap="view:ts-1"><i>' + (typeof cBand !== 'undefined' ? cBand : '') + '</i><span>Bracelet not syncing</span>' + CHEVR + '</div>', 'community', 'fg-team-scr');
  }
  try { teamScreen(); } catch (e) {}

  /* 30 Impact: four receipt sections, icon rows, locked rows for the whole
     study, and the example on its own screen (30c) */
  var EYE = '<svg viewBox="0 0 24 24" class="u-g" aria-hidden="true"><path d="M2 12s3.6-6.5 10-6.5S22 12 22 12s-3.6 6.5-10 6.5S2 12 2 12z" fill="#23635E"/><circle cx="12" cy="12" r="3.2" fill="#fff"/></svg>';
  function g(n) { return { cPatch: typeof cPatch !== 'undefined' ? cPatch : '', cBp: typeof cBp !== 'undefined' ? cBp : '', cQ: typeof cQ !== 'undefined' ? cQ : '', cReport: typeof cReport !== 'undefined' ? cReport : '', lockG: typeof lockG !== 'undefined' ? lockG : '' }[n] || ''; }
  function irow(ic, t, s, v, tap, cls) {
    return '<div class="fg-pr' + (cls ? ' ' + cls : '') + '"' + (tap ? ' role="button" data-tap="' + tap + '"' : '') + '><i>' + ic + '</i><span><b>' + t + '</b>' + (s ? '<em>' + s + '</em>' : '') + '</span><s>' + v + (tap ? CHEVR : '') + '</s></div>';
  }
  function isec(k, s, body, cl) { return '<section class="fg-ps' + (cl ? ' ' + cl : '') + '"><p class="fg-ps__k">' + k + '</p>' + (s ? '<p class="fg-ps__s">' + s + '</p>' : '<p class="fg-ps__s fg-ps__s--rule"></p>') + body + '</section>'; }
  function impact(c) {
    var card = c.querySelector('.j-imp__card');
    if (!card || c.querySelector('.fg-imp')) return;
    var st = {};
    [].forEach.call(c.querySelectorAll('.j-sts > span'), function (s) { st[(s.querySelector('em') || {}).textContent] = (s.querySelector('b') || {}).textContent; });
    var rep = c.querySelector('.u-rows .u-row i'), when = rep ? rep.textContent.trim() : 'Tomorrow';
    var lock = '<em class="fg-lock">' + g('lockG') + '</em>';
    var box = el('<div class="fg-imp">' +
      isec('Your 90 days', '', irow(g('cPatch'), 'Patch hours', '', st['patch hours'] || '168') + irow(g('cBp'), 'Blood pressure readings', '', st['blood pressure readings'] || '90') + irow(g('cQ'), 'Questionnaires', '', st['questionnaires'] || '39'), 'fg-imp--days') +
      isec('Your report', '', irow(g('cReport'), 'Your cycle 1 report', 'Your own results, from your own readings.', when, /ready/i.test(when) ? 'view:15D' : 'toast:Your cycle 1 report is ready ' + when.toLowerCase()), 'fg-imp--rep') +
      isec('When the study ends', 'You’ll get these once every participant is done.', irow(lock, 'How many people took part', 'Where they live and their ages.', 'At the end', '', 'is-locked') + irow(lock, 'What the study found', 'The answers, in plain words.', 'At the end', '', 'is-locked'), 'fg-imp--end') +
      isec('See an example', '', irow(EYE, 'What the final report looks like', 'An example. It is not your results.', '', 'view:fg-example'), 'fg-imp--ex') +
      '</div>');
    var hd = c.querySelector('.j-hd');
    hd.after(box);
    var n = box; while (n.nextElementSibling) n.nextElementSibling.remove();
  }
  function exampleScreen() {
    if (typeof UI2 === 'undefined' || typeof scr2 !== 'function') return;
    UI2['fg-example'] = scr2('<div class="u-back" data-tap="view:res.v2-4-impact">‹ Impact</div>' + nav('The final report') +
      '<div class="fg-exr"><p class="fg-exr__t">A finished heart study, 2022 to 2024</p>' +
      '<div class="fg-exr__f"><b>What it set out to answer</b><p>Whether a patch, a bracelet and a few minutes of readings a day can spot heart rhythm changes early.</p></div>' +
      '<div class="fg-exr__f"><b>Who took part</b><p>860 people across Massachusetts, aged 28 to 84, a little over half of them women.</p></div>' +
      '<div class="fg-exr__f"><b>What it found</b><p>Night readings were the most accurate. Night data was cleaner than daytime data, so patch weeks mattered most.</p></div></div>', 1, 'fg-ex-scr');
  }
  try { exampleScreen(); } catch (e) {}

  /* 31 Help: topics that open their own panel, questions that expand in
     place, and who to reach at the foot. 32 Settings: rows that expand in
     place, Display and accessibility, Refer a friend, the study group at
     the foot. 30b Refer on Today opens an email field in place */
  function V(n) { return { gCallF: typeof gCallF !== 'undefined' ? gCallF : '', mHelp: typeof mHelp !== 'undefined' ? mHelp : '', mSettings: typeof mSettings !== 'undefined' ? mSettings : '', gRefer: typeof gRefer !== 'undefined' ? gRefer : '', cBand: typeof cBand !== 'undefined' ? cBand : '', gCal: typeof gCal !== 'undefined' ? gCal : '', mMedal: typeof mMedal !== 'undefined' ? mMedal : '' }[n] || ''; }
  var CHEVD = '<svg class="j-chev is-down" viewBox="0 0 10 10" aria-hidden="true"><path d="M3.6 1.8 6.8 5 3.6 8.2"></path></svg>';
  function cutCo(h) { return h.replace(/<div class="j-cop">[\s\S]*$/, ''); }
  function grpCo() { return cutCo(groupCard()).replace('j-co__msg"', 'j-co__msg fg-msg--fill"'); }
  function drCo() { return cutCo(drCard()).replace('<em>Study cardiologist</em>', '<em>Dr. Maya Okafor</em><em>Health questions</em>').replace('<b>Dr. Maya Okafor</b>', '<b>Study cardiologist</b>'); }
  function reach() {
    return '<div class="fg-reach"><p class="j-helps__k">Still stuck? Reach a person</p>' + grpCo() + drCo() +
      '<div class="fg-call"><i>' + V('gCallF') + '</i><span><b>Call from your own phone</b><em>The study phone can’t call. Dial (617) 555-0142 and leave a voicemail.</em></span></div>' +
      '<p class="fg-unwell">Feeling unwell? Call your doctor or 911. The study group can’t give medical advice.</p></div>';
  }
  var TOPICS = {
    dev: ['Devices', [
      ['Bracelet', [['bracelet sync phone', 'My bracelet isn’t syncing', '<p>Keep your phone within about 30 feet, with the app open, for a minute.</p>', '<span class="j-st__a" data-tap="view:ts-1">Try the 3 quick steps</span>']]],
      ['Patch', [['patch light green', 'My patch light isn’t green', '<p>Press its button until the light turns green. Still not green after a minute? Message the study group.</p>'],
        ['patch itchy itch skin', 'My patch feels itchy', '<p>Some itching is common. Press the edges down. If the skin turns red, message the study group.</p>']]],
      ['Blood pressure cuff', [['blood pressure cuff reading failed error', 'My blood pressure reading failed', '<p>Check the cuff is snug on your bare upper arm. Sit still and quiet, then try again.</p>']]],
      ['Scale', [['scale sync weight', 'My scale isn’t syncing', '<p>Step on barefoot with the phone nearby, and wait until the number stops flashing.</p>']]]]],
    read: ['Readings', [['Daily readings', [['miss missed day reading streak', 'What if I miss a day?', '<p>Nothing you have already sent is lost. Pick up again the next day.</p>']]]]],
    pay: ['Payments', [['Check-ins', [['paid payment money', 'When do I get paid?', '<p>After patch week and after each check-in, on days 30, 60 and 90.</p>']]],
      ['Points', [['points tier lose', 'Can I lose points or a tier?', '<p>No. Your points never go down, so you can’t lose a tier.</p>', '<span class="j-st__a" data-tap="view:res.16A">See your points</span>']]]]],
    priv: ['Privacy and data', [['Your data', [['data privacy share who', 'Who can see my data?', '<p>Only the study team, for this study.</p>']]]]]
  };
  function topicSheet(k, openQ) {
    var t = TOPICS[k];
    return sheet('<p class="j-sh__k"><span class="j-sh__bk" data-tap="sheetback" role="button" aria-label="Back">' + (typeof chev === 'function' ? chev() : '') + '</span>' + t[0] + '</p><div class="fg-hscroll">' +
      t[1].map(function (gp) {
        return '<p class="j-helps__k">' + gp[0] + '</p><div class="j-helps j-faqs">' + gp[1].map(function (q) {
          var h = faq(q[0], q[1], q[2], q[3] || '');
          return q[1] === openQ || (t[1].length === 1 && gp[1].length === 1) ? h.replace('j-fix j-faq', 'j-fix j-faq is-open') : h;
        }).join('') + '</div>';
      }).join('') + (openQ ? '<p class="j-helps__k">From Community</p><div class="j-lcm__t j-hs2__th" data-tap="view:v2-3-community"><span><b>Anyone else itchy under the patch?</b><em>Quiet Heron · 12 replies</em></span>' + CHEVR + '</div>' : '') +
      '</div>' + reach());
  }
  function acc(title, body, cls) {
    return '<div class="fg-acc' + (cls ? ' ' + cls : '') + '" data-tap="toggle" role="button"><b>' + title + '</b>' + CHEVD + '</div><div class="fg-acc__b">' + body + '</div>';
  }
  function tgl(t, s, on) { return '<div class="j-tgl' + (on ? ' is-open' : '') + '" data-tap="toggle" role="switch" aria-checked="' + !!on + '"><span><b>' + t + '</b>' + (s ? '<em>' + s + '</em>' : '') + '</span><i aria-hidden="true"></i></div>'; }
  function sel(label, opts) { return '<label class="fg-selr"><span>' + label + '</span><select class="fg-sel">' + opts.map(function (o) { return '<option>' + o + '</option>'; }).join('') + '</select></label>'; }
  function referBody() {
    function r(ic, t, s) { return '<div class="fg-pr"><i>' + ic + '</i><span><b>' + t + '</b><em>' + s + '</em></span><s></s></div>'; }
    return '<div class="fg-rf"><div class="fg-rf__form"><p class="fg-rf__k">What your friend will read</p>' +
      r(V('cBand'), 'What they’d do', 'Wear a bracelet, take a blood pressure and weight reading each day, and answer short questionnaires.') +
      r(V('gCal'), 'How long it lasts', '90 days, with check-ins at day 30, 60 and 90.') +
      r(V('mMedal'), 'What they’d get', 'Payment for each check-in, and devices to keep as they earn points.') +
      mailRow() + '</div>' + sentRow() + '</div>';
  }
  function mailRow() { return '<p class="fg-mail"><input type="email" placeholder="Friend’s email address" aria-label="Friend’s email address" oninput="fgRef(this)" onkeydown="if(event.key===\'Enter\')fgRef(this,1)"><button type="button" disabled onclick="fgRef(this,1)">Send</button></p>'; }
  function sentRow() { return '<div class="fg-sent" hidden><i>' + '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="m8 12.3 2.7 2.7L16.2 9.5"/></svg>' + '</i><span><b>Sent to <u></u></b><em>Your friend can read about the study and decide for themselves.</em><a role="button" onclick="fgRef(this,2)">Send to someone else</a></span></div>'; }
  window.fgRef = function (x, act) {
    var box = x.closest('.fg-rf'); if (!box) return;
    var inp = box.querySelector('input'), btn = box.querySelector('.fg-mail button'), ok = /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(inp.value.trim());
    if (act === 2) { inp.value = ''; btn.disabled = true; box.querySelector('.fg-sent').hidden = true; box.querySelector('.fg-rf__form').hidden = false; inp.focus(); return; }
    btn.disabled = !ok;
    if (act === 1 && ok) { box.querySelector('.fg-sent u').textContent = inp.value.trim(); box.querySelector('.fg-rf__form').hidden = true; box.querySelector('.fg-sent').hidden = false; }
  };
  function sheets() {
    if (typeof UI2X === 'undefined' || typeof sheet !== 'function' || typeof faq !== 'function') return;
    UI2X.help3 = sheet('<p class="j-sh__k">' + V('mHelp') + 'Help</p><div class="fg-hscroll">' +
      '<div class="j-hs2 fg-hsearch" role="search" aria-label="Search help">' + (typeof gSearchH !== 'undefined' ? gSearchH : '') + '<em>Search help</em></div>' +
      '<p class="j-helps__k">Browse by topic</p>' +
      [['dev', 'Devices'], ['read', 'Readings'], ['pay', 'Payments'], ['priv', 'Privacy and data']].map(function (t) { return '<div class="fg-trow" role="button" data-tap="swap:fg.h.' + t[0] + '"><b>' + t[1] + '</b>' + CHEVR + '</div>'; }).join('') +
      '</div>' + reach());
    Object.keys(TOPICS).forEach(function (k) { UI2X['fg.h.' + k] = topicSheet(k); });
    /* Day 6 keeps the interview's itchy-patch task: Help opens on Devices
       with the itchy answer open and the Community thread under it */
    UI2X.help6 = topicSheet('dev', 'My patch feels itchy');
    var rem = (typeof setTime === 'function' ? setTime('bp', 'BP and weight', '20:00') : '') +
      '<p class="fg-sub">Questionnaires</p>' + (typeof setDays === 'function' ? setDays('q-days', 'Questionnaire days') : '') + (typeof setTime === 'function' ? setTime('q-time', 'Questionnaire time', '08:00') : '') +
      '<p class="fg-sub">Check-ins and follow-ups</p>' + tgl('Check-ins', 'Mostly in week one', true) + tgl('Remind me again', 'An hour later if a task is still open', true);
    UI2X.settings3 = sheet('<p class="j-sh__k">' + V('mSettings') + 'Settings</p><div class="fg-hscroll">' +
      acc('Reminders', rem) +
      acc('Notifications', tgl('On this phone', '', true) + tgl('By email', '', false)) +
      acc('Quiet hours', (typeof setTime === 'function' ? setTime('sleep-from', 'Silent from', '22:00') + setTime('sleep-to', 'Until', '07:00') : '')) +
      acc('Display and accessibility', sel('Text size', ['Default', 'Large', 'Largest']) + sel('Dark mode', ['Match phone', 'On', 'Off']) + sel('Language', ['English', 'Español']) + tgl('App reads screens aloud', '', false)) +
      '<div class="fg-acc fg-acc--ref" data-tap="toggle" role="button"><i>' + V('gRefer') + '</i><span><b>Know someone with a heart condition?</b><em>Send them the study page by email</em></span>' + CHEVD + '</div><div class="fg-acc__b">' + referBody() + '</div>' +
      '</div><div class="fg-reach"><p class="j-helps__k">Thinking of leaving the study?</p>' + grpCo() + '</div>');
  }
  try { sheets(); } catch (e) { if (window.console) console.warn('final-figma sheets', e); }
  /* 30b: Refer on Today opens the email field in place */
  function referToday(c) {
    var r = c.querySelector('.fg-refer');
    if (!r || r.nextElementSibling && r.nextElementSibling.classList.contains('fg-acc__b')) return;
    r.setAttribute('data-tap', 'toggle');
    var u = r.querySelector('u'); if (u) u.innerHTML = CHEVD;
    var b = el('<div class="fg-acc__b fg-rf--today"><div class="fg-rf"><div class="fg-rf__form">' + mailRow() + '<p class="fg-rf__h">They’ll get the study page and decide for themselves.</p></div>' + sentRow() + '</div></div>');
    r.after(b);
  }
  function exChip(c) {
    var nv = c.querySelector('.u-nav'); if (!nv || nv.querySelector('.fg-exchip')) return;
    var sp = nv.querySelector(':scope > span:last-child'); if (sp && !sp.textContent.trim()) sp.remove();
    nv.appendChild(el('<span class="fg-exchip">Example</span>'));
  }

  window.ptScreen = function (id, html) {
    html = prev(id, html);
    if (typeof html !== 'string') return html;
    var base = String(id).replace(/@\d+$/, '');
    if (base === '2A') html = edit(html, preview);
    if (base === '1B') html = edit(html, overview);
    if (html.indexOf('j-step__t') >= 0) html = edit(html, step);
    if (html.indexOf('j-cks--ring') >= 0) html = edit(html, today);
    if (html.indexOf('j-road2') >= 0) html = edit(html, roadmap);
    if (html.indexOf('j-dbs') >= 0) html = edit(html, vitals);
    if (html.indexOf('j-yd__ts') >= 0) html = edit(html, bpDone);
    if (html.indexOf('j-rpad') >= 0) html = edit(html, report);
    if (html.indexOf('j-lib__pts') >= 0) html = edit(html, hub);
    if (html.indexOf('j-sk__n') >= 0) html = edit(html, streak);
    if (html.indexOf('j-pts__top') >= 0) html = edit(html, points);
    if (html.indexOf('j-cm__tabs') >= 0) html = edit(html, community);
    if (html.indexOf('j-imp__card') >= 0) html = edit(html, impact);
    if (html.indexOf('fg-ex-scr') >= 0) html = edit(html, exChip);
    if (html.indexOf('fg-refer') >= 0) html = edit(html, referToday);
    if (/^tr-/.test(base)) html = edit(html, trHead);
    if (base === 'tr-bp') html = edit(html, bpTrend);
    return html;
  };
})();
