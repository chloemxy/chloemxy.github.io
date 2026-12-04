// ---- State & elements ----
const el = (id) => document.getElementById(id);

const homeScreen = el("homeScreen");
const chatScreen = el("chatScreen");
const guidelinesScreen = el("guidelinesScreen");
const calculatorsScreen = el("calculatorsScreen");
const pubmedScreen = el("pubmedScreen");
const medicationsScreen = el("medicationsScreen");
const trialsScreen = el("trialsScreen");
const cmeScreen = el("cmeScreen");
const insightsScreen = el("insightsScreen");
const messagesEl = el("messages");
const chatTitle = el("chatTitle");
const drawer = el("drawer");
const scrim = el("drawerScrim");
const homeInput = el("homeInput");
const chatInput = el("chatInput");
const homeSend = el("homeSend");
const chatSend = el("chatSend");

// ---- Greeting ----
function setGreeting() {
  const h = new Date().getHours();
  const greet =
    h < 5 ? "Still up, Jordan?"
    : h < 12 ? "Good morning, Jordan"
    : h < 17 ? "Good afternoon, Jordan"
    : h < 22 ? "Good evening, Jordan"
    : "Burning the midnight oil, Jordan?";
  el("greetingText").textContent = greet;
}
setGreeting();

// ---- Navigation ----
const allLibraryScreens = [homeScreen, chatScreen, guidelinesScreen, calculatorsScreen, pubmedScreen, medicationsScreen, trialsScreen, cmeScreen, insightsScreen];
function hideAllScreens() {
  allLibraryScreens.forEach((s) => s && s.classList.add("hidden"));
}
function showChat() {
  hideAllScreens();
  chatScreen.classList.remove("hidden");
  setTimeout(() => chatInput.focus(), 60);
}
function showHome() {
  hideAllScreens();
  homeScreen.classList.remove("hidden");
  messagesEl.innerHTML = "";
  chatTitle.textContent = "New consult";
  homeInput.value = "";
}
function showGuidelines() {
  hideAllScreens();
  guidelinesScreen.classList.remove("hidden");
}
function showCalculators() {
  hideAllScreens();
  calculatorsScreen.classList.remove("hidden");
}
function showPubmed() {
  hideAllScreens();
  pubmedScreen.classList.remove("hidden");
}
function showTrials() {
  hideAllScreens();
  trialsScreen.classList.remove("hidden");
}
function showCme() {
  hideAllScreens();
  cmeScreen.classList.remove("hidden");
}
function showMedications() {
  hideAllScreens();
  medicationsScreen.classList.remove("hidden");
}
function showInsights() {
  hideAllScreens();
  insightsScreen.classList.remove("hidden");
}

el("backBtn").addEventListener("click", openDrawer);
el("guidelinesBackBtn")?.addEventListener("click", openDrawer);
el("newChatBtn")?.addEventListener("click", () => {
  showHome();
  homeInput.focus();
});
el("chatNewBtn")?.addEventListener("click", () => {
  showHome();
  homeInput.focus();
});
el("guidelinesNewBtn")?.addEventListener("click", () => {
  showHome();
  homeInput.focus();
});
el("calculatorsBackBtn")?.addEventListener("click", openDrawer);
el("calculatorsNewBtn")?.addEventListener("click", () => {
  showHome();
  homeInput.focus();
});
el("trialsBackBtn")?.addEventListener("click", openDrawer);
el("trialsNewBtn")?.addEventListener("click", () => {
  showHome();
  homeInput.focus();
});
el("pubmedBackBtn")?.addEventListener("click", openDrawer);
el("pubmedNewBtn")?.addEventListener("click", () => {
  showHome();
  homeInput.focus();
});
el("cmeBackBtn")?.addEventListener("click", openDrawer);
el("cmeNewBtn")?.addEventListener("click", () => {
  showHome();
  homeInput.focus();
});
el("medicationsBackBtn")?.addEventListener("click", openDrawer);
el("medicationsNewBtn")?.addEventListener("click", () => {
  showHome();
  homeInput.focus();
});
el("insightsBackBtn")?.addEventListener("click", openDrawer);
el("insightsNewBtn")?.addEventListener("click", () => {
  showHome();
  homeInput.focus();
});

// ---- Chat title dropdown ----
const titleBtn = el("chatTitleBtn");
const titleMenu = el("titleMenu");
function openTitleMenu() {
  titleMenu.classList.add("open");
  titleBtn.setAttribute("aria-expanded", "true");
  titleMenu.setAttribute("aria-hidden", "false");
}
function closeTitleMenu() {
  titleMenu.classList.remove("open");
  titleBtn.setAttribute("aria-expanded", "false");
  titleMenu.setAttribute("aria-hidden", "true");
}
titleBtn?.addEventListener("click", (e) => {
  e.stopPropagation();
  if (titleMenu.classList.contains("open")) closeTitleMenu();
  else openTitleMenu();
});
document.addEventListener("click", (e) => {
  if (!titleMenu.classList.contains("open")) return;
  if (!e.target.closest(".topbar-title-wrap")) closeTitleMenu();
});

titleMenu?.addEventListener("click", (e) => {
  const btn = e.target.closest("[data-title-action]");
  if (!btn) return;
  const action = btn.getAttribute("data-title-action");
  closeTitleMenu();
  if (action === "share") {
    flashTitle("Link copied");
    navigator.clipboard?.writeText(window.location.href + "#consult").catch(() => {});
  } else if (action === "rename") {
    const current = chatTitle.textContent;
    const next = window.prompt("Rename consult", current);
    if (next && next.trim()) chatTitle.textContent = truncate(next.trim(), 40);
  } else if (action === "delete") {
    if (window.confirm("Delete this consult? This can't be undone.")) {
      showHome();
    }
  }
});

function flashTitle(text) {
  const original = chatTitle.textContent;
  chatTitle.textContent = text;
  setTimeout(() => { chatTitle.textContent = original; }, 1200);
}

// ---- Drawer ----
function openDrawer() {
  drawer.classList.add("open");
  scrim.classList.add("active");
  drawer.setAttribute("aria-hidden", "false");
}
function closeDrawer() {
  drawer.classList.remove("open");
  scrim.classList.remove("active");
  drawer.setAttribute("aria-hidden", "true");
}
el("menuBtn").addEventListener("click", openDrawer);
el("drawerClose").addEventListener("click", closeDrawer);
scrim.addEventListener("click", closeDrawer);

document.querySelectorAll("[data-action='new-chat']").forEach((b) =>
  b.addEventListener("click", () => {
    closeDrawer();
    showHome();
    homeInput.focus();
  })
);

document.querySelectorAll("[data-chat]").forEach((b) => {
  b.addEventListener("click", () => {
    const title = b.textContent.trim();
    closeDrawer();
    loadFakeChat(title);
  });
});

document.querySelectorAll("[data-tool]").forEach((b) => {
  b.addEventListener("click", () => {
    const tool = b.getAttribute("data-tool");
    closeDrawer();
    if (tool === "guidelines") {
      showGuidelines();
      return;
    }
    if (tool === "calculators") {
      showCalculators();
      return;
    }
    if (tool === "trials") {
      showTrials();
      return;
    }
    if (tool === "pubmed") {
      showPubmed();
      return;
    }
    if (tool === "cme") {
      showCme();
      return;
    }
    if (tool === "medications") {
      showMedications();
      return;
    }
    if (tool === "insights") {
      showInsights();
      return;
    }
    showHome();
    homeInput.focus();
  });
});

// ---- Suggestion chips ----
document.querySelectorAll(".suggestion").forEach((s) => {
  s.addEventListener("click", () => {
    const prompt = s.getAttribute("data-prompt");
    startChat(prompt);
  });
});

// ---- Composer ----
function sendFromHome() {
  const text = homeInput.value.trim();
  if (!text) return;
  startChat(text);
}
function sendFromChat() {
  const text = chatInput.value.trim();
  if (!text) return;
  chatInput.value = "";
  appendUserMessage(text);
  respondTo(text);
}
homeSend.addEventListener("click", sendFromHome);
chatSend.addEventListener("click", sendFromChat);
homeInput.addEventListener("keydown", (e) => { if (e.key === "Enter") sendFromHome(); });
chatInput.addEventListener("keydown", (e) => { if (e.key === "Enter") sendFromChat(); });

// ---- Chat rendering ----
function startChat(prompt) {
  showChat();
  messagesEl.innerHTML = "";
  chatTitle.textContent = truncate(prompt, 32);
  appendUserMessage(prompt);
  respondTo(prompt);
}

function truncate(s, n) { return s.length > n ? s.slice(0, n - 1).trim() + "…" : s; }

function appendUserMessage(text) {
  const div = document.createElement("div");
  div.className = "msg user";
  div.textContent = text;
  messagesEl.appendChild(div);
  scrollToBottom();
}

function appendAssistantSkeleton() {
  const wrap = document.createElement("div");
  wrap.className = "msg assistant";
  wrap.innerHTML = `
    <div class="msg-row">
      <div class="msg-body"><div class="typing"><span></span><span></span><span></span></div></div>
    </div>
    <div class="msg-actions">
      <button class="msg-action" title="Copy" aria-label="Copy">
        <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V5a2 2 0 0 1 2-2h10"/></svg>
      </button>
      <button class="msg-action" title="Good response" aria-label="Good response">
        <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M7 22V10m0 0l5-8 1 1-1 7h6a2 2 0 0 1 2 2l-2 8a2 2 0 0 1-2 2H7z"/></svg>
      </button>
      <button class="msg-action" title="Bad response" aria-label="Bad response">
        <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M17 2v12m0 0l-5 8-1-1 1-7H6a2 2 0 0 1-2-2l2-8a2 2 0 0 1 2-2h9z"/></svg>
      </button>
      <button class="msg-action" title="Regenerate" aria-label="Regenerate">
        <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M3 12a9 9 0 1 0 3-6.7"/><path d="M3 4v5h5"/></svg>
      </button>
    </div>
  `;
  messagesEl.appendChild(wrap);
  scrollToBottom();
  return wrap;
}

function scrollToBottom() {
  messagesEl.scrollTop = messagesEl.scrollHeight;
}

// Click-to-copy on assistant messages
messagesEl.addEventListener("click", (e) => {
  const btn = e.target.closest(".msg-action");
  if (!btn) return;
  const title = btn.getAttribute("title");
  if (title === "Copy") {
    const body = btn.closest(".msg").querySelector(".msg-body");
    navigator.clipboard?.writeText(body.innerText).catch(() => {});
    flash(btn);
  } else if (title === "Regenerate") {
    const msg = btn.closest(".msg");
    const body = msg.querySelector(".msg-body");
    body.innerHTML = '<div class="typing"><span></span><span></span><span></span></div>';
    msg.classList.remove("done");
    // Find preceding user message
    const prev = msg.previousElementSibling;
    const prompt = prev && prev.classList.contains("user") ? prev.textContent : "";
    streamInto(body, composeReply(prompt), msg);
  }
});

function flash(btn) {
  btn.style.background = "var(--accent-soft)";
  btn.style.color = "var(--accent-ink)";
  setTimeout(() => { btn.style.background = ""; btn.style.color = ""; }, 500);
}

// ---- Fake response generation ----
function respondTo(prompt) {
  const wrap = appendAssistantSkeleton();
  const body = wrap.querySelector(".msg-body");
  // simulate a slight thinking delay before streaming
  setTimeout(() => {
    streamInto(body, composeReply(prompt), wrap);
  }, 450 + Math.random() * 300);
}

function composeReply(prompt) {
  const p = (prompt || "").toLowerCase();

  if (/big sur|weekend|trip|travel/.test(p)) {
    return [
      "Happy to help plan a Big Sur weekend. Here's a loose 2-night itinerary that balances scenery with some downtime:",
      "**Friday** — Drive in late afternoon. Stop at Bixby Bridge for golden hour, grab dinner at Big Sur Roadhouse, and settle in.",
      "**Saturday** — Start at Pfeiffer Beach (the purple sand is worth the narrow road). Lunch at Nepenthe for the view. Afternoon hike at Andrew Molera, then a low-key evening.",
      "**Sunday** — McWay Falls overlook on your way out, brunch at Big Sur Bakery, and home by late afternoon.",
      "Want me to suggest lodging options at a few price points, or tighten this around specific dates?"
    ].join("\n\n");
  }
  if (/resume|bullet|impact/.test(p)) {
    return [
      "Send me the bullet and I'll rewrite it. A few questions while you find it:",
      "- What role and level is this for?\n- Was there a measurable outcome (numbers, time saved, scope)?\n- Did you lead the work or contribute to it?",
      "If you just want a quick upgrade, I'll tighten the verb, front-load the impact, and cut filler. Paste it when ready."
    ].join("\n\n");
  }
  if (/closure|explain|10/.test(p)) {
    return [
      "Okay, imagine you pack a lunchbox for school. Inside the box are your sandwich and a note from your mom.",
      "A **closure** is like the lunchbox — it's a little function that remembers the stuff that was around when it was made, even after it leaves the kitchen.",
      "So when you open it at school, the note is still there, even though the kitchen is far away. The function \"closed over\" that note and brought it with it.",
      "Want a tiny code example to go with that?"
    ].join("\n\n");
  }
  if (/birthday|mom|message|card/.test(p)) {
    return [
      "Here are three options, from warm-and-short to a bit more reflective:",
      "1. Happy birthday, Mom. Thank you for always showing up for me — I hope today feels as kind to you as you've been to everyone around you.",
      "2. Mom, another year of you is something to celebrate. I hope today is slow, good coffee, and whatever else makes you happy.",
      "3. Happy birthday. I think about how much of who I am is because of you, and I'm grateful for it all the time — not just today.",
      "Want me to adjust the tone (funnier, less sentimental, shorter for a text)?"
    ].join("\n\n");
  }
  if (/hello|hi|hey/.test(p) && p.length < 20) {
    return "Hey! What are you working on?";
  }
  if (/code|python|javascript|bug/.test(p)) {
    return [
      "Sure — share the code and what you're seeing vs. what you expect.",
      "If it's a stack trace, paste the full thing; if it's behavior, a minimal example helps me narrow it down fast."
    ].join("\n\n");
  }

  // Generic fallback
  return [
    "Got it. Before I dive in, a quick check so I give you something useful:",
    "- What's the context (who is this for, how long, what format)?\n- Anything I should avoid or emphasize?",
    "If you'd rather I just take a first pass and iterate, say the word and I'll go."
  ].join("\n\n");
}

// Stream tokens into a message body, with a blinking caret
function streamInto(body, text, wrap) {
  body.innerHTML = "";
  const caret = document.createElement("span");
  caret.className = "caret";
  body.appendChild(caret);

  const tokens = tokenize(text);
  let i = 0;

  function tick() {
    if (i >= tokens.length) {
      caret.remove();
      body.innerHTML = renderMarkdown(text);
      if (wrap) wrap.classList.add("done");
      scrollToBottom();
      return;
    }
    const chunk = tokens[i++];
    caret.insertAdjacentText("beforebegin", chunk);
    scrollToBottom();
    const delay = /[.!?]\s/.test(chunk) ? 70 : /,\s/.test(chunk) ? 40 : 14 + Math.random() * 18;
    setTimeout(tick, delay);
  }
  tick();
}

function tokenize(text) {
  // chunk on word boundaries for a natural streaming feel
  return text.match(/\S+\s*|\s+/g) || [];
}

// Tiny markdown renderer — supports **bold**, bullet lines, paragraphs, numbered lists
function renderMarkdown(text) {
  const escape = (s) => s.replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c]));
  const paragraphs = text.split(/\n{2,}/);
  return paragraphs.map((para) => {
    const lines = para.split("\n");
    const bulletLines = lines.filter((l) => /^\s*-\s+/.test(l));
    const numberedLines = lines.filter((l) => /^\s*\d+\.\s+/.test(l));

    if (bulletLines.length === lines.length && lines.length > 0) {
      return "<ul>" + lines.map((l) => "<li>" + inline(escape(l.replace(/^\s*-\s+/, ""))) + "</li>").join("") + "</ul>";
    }
    if (numberedLines.length === lines.length && lines.length > 0) {
      return "<ol>" + lines.map((l) => "<li>" + inline(escape(l.replace(/^\s*\d+\.\s+/, ""))) + "</li>").join("") + "</ol>";
    }
    return "<p>" + inline(escape(para)).replace(/\n/g, "<br>") + "</p>";
  }).join("");
  function inline(s) { return s.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>"); }
}

// ---- Guidelines search ----
const guidelinesSearch = el("guidelinesSearch");
const guidelineEmpty = el("guidelineEmpty");
guidelinesSearch?.addEventListener("input", () => {
  const q = guidelinesSearch.value.trim().toLowerCase();
  const cards = document.querySelectorAll("#guidelineList .guideline-card");
  let visible = 0;
  cards.forEach((card) => {
    const hay = card.innerText.toLowerCase();
    const match = !q || hay.includes(q);
    card.style.display = match ? "" : "none";
    if (match) visible++;
  });
  guidelineEmpty.hidden = visible !== 0;
});

// ---- Calculators search ----
const calculatorsSearch = el("calculatorsSearch");
const calculatorEmpty = el("calculatorEmpty");
calculatorsSearch?.addEventListener("input", () => {
  const q = calculatorsSearch.value.trim().toLowerCase();
  const cards = document.querySelectorAll("#calculatorList .calculator-card");
  let visible = 0;
  cards.forEach((card) => {
    const hay = card.innerText.toLowerCase();
    const match = !q || hay.includes(q);
    card.style.display = match ? "" : "none";
    if (match) visible++;
  });
  calculatorEmpty.hidden = visible !== 0;
});

// ---- PubMed search ----
const pubmedSearch = el("pubmedSearch");
const pubmedEmpty = el("pubmedEmpty");
pubmedSearch?.addEventListener("input", () => {
  const q = pubmedSearch.value.trim().toLowerCase();
  const cards = document.querySelectorAll("#pubmedList .pubmed-card");
  let visible = 0;
  cards.forEach((card) => {
    const hay = card.innerText.toLowerCase();
    const match = !q || hay.includes(q);
    card.style.display = match ? "" : "none";
    if (match) visible++;
  });
  pubmedEmpty.hidden = visible !== 0;
});

// ---- Trials search ----
const trialsSearch = el("trialsSearch");
const trialEmpty = el("trialEmpty");
trialsSearch?.addEventListener("input", () => {
  const q = trialsSearch.value.trim().toLowerCase();
  const cards = document.querySelectorAll("#trialList .trial-card");
  let visible = 0;
  cards.forEach((card) => {
    const hay = card.innerText.toLowerCase();
    const match = !q || hay.includes(q);
    card.style.display = match ? "" : "none";
    if (match) visible++;
  });
  trialEmpty.hidden = visible !== 0;
});

// ---- Medications search ----
const medicationsSearch = el("medicationsSearch");
const medicationEmpty = el("medicationEmpty");
medicationsSearch?.addEventListener("input", () => {
  const q = medicationsSearch.value.trim().toLowerCase();
  const cards = document.querySelectorAll("#medicationList .medication-card");
  let visible = 0;
  cards.forEach((card) => {
    const hay = card.innerText.toLowerCase();
    const match = !q || hay.includes(q);
    card.style.display = match ? "" : "none";
    if (match) visible++;
  });
  medicationEmpty.hidden = visible !== 0;
});

// ---- CME search ----
const cmeSearch = el("cmeSearch");
const cmeEmpty = el("cmeEmpty");
cmeSearch?.addEventListener("input", () => {
  const q = cmeSearch.value.trim().toLowerCase();
  const cards = document.querySelectorAll("#cmeList .cme-card");
  let visible = 0;
  cards.forEach((card) => {
    const hay = card.innerText.toLowerCase();
    const match = !q || hay.includes(q);
    card.style.display = match ? "" : "none";
    if (match) visible++;
  });
  cmeEmpty.hidden = visible !== 0;
});

// ---- Fake chat loader (from drawer) ----
function loadFakeChat(title) {
  showChat();
  chatTitle.textContent = truncate(title, 32);
  messagesEl.innerHTML = "";

  const canned = {
    "New-onset AFib in 78yo, anticoagulation": [
      { from: "user", text: "78yo with new-onset AFib, CHA2DS2-VASc 4, eGFR 48. Anticoagulation choice?" },
      { from: "assistant", text: [
        "For a CHA2DS2-VASc of 4, anticoagulation is clearly indicated (annual stroke risk ~4%).",
        "**DOAC over warfarin** for most patients in this setting — lower intracranial bleeding risk and no INR monitoring.",
        "At eGFR 48:\n- **Apixaban** 5 mg BID — reasonable first choice; reduce to 2.5 mg BID if ≥2 of: age ≥80, weight ≤60 kg, Cr ≥1.5.\n- **Rivaroxaban** 15 mg daily at this CrCl range (instead of 20 mg).\n- **Dabigatran** 110–150 mg BID; avoid if GI bleed risk is elevated.",
        "Before starting: confirm no mechanical valve or moderate-to-severe mitral stenosis (warfarin only), check for active bleeding, and document shared decision-making. Want me to pull the 2023 AHA/ACC/HRS AFib guideline summary?"
      ].join("\n\n") }
    ],
    "DKA insulin drip transition to SC": [
      { from: "user", text: "When and how do I transition a DKA patient from IV insulin drip to subcutaneous?" },
      { from: "assistant", text: [
        "Transition when **all** of the following are met:",
        "- Anion gap closed (≤12)\n- Bicarbonate ≥15 and venous pH ≥7.3\n- Patient tolerating PO\n- Glucose trending stable on the drip",
        "**How to transition:**\n1. Give the first dose of **long-acting insulin** (glargine or detemir) **1–2 hours before** stopping the drip — this overlap prevents rebound ketosis.\n2. Add short-acting insulin with meals if eating.\n3. Total daily dose: typically 0.5–0.8 units/kg/day, split ~50% basal / 50% bolus. In insulin-naive patients start lower (0.4–0.5 u/kg/day).",
        "Stopping the drip without the overlap is the most common cause of DKA recurrence in the first 12 hours post-transition."
      ].join("\n\n") }
    ],
    "DOAC reversal before urgent surgery": [
      { from: "user", text: "Patient on apixaban needs urgent surgery in 6 hours. Reversal options?" },
      { from: "assistant", text: [
        "Depends on urgency, last dose timing, and renal function. Key questions first:",
        "- When was the last apixaban dose?\n- CrCl?\n- Is there active bleeding, or is this purely pre-op risk reduction?",
        "**Options:**\n- If surgery can wait ≥24–48h and CrCl is normal, hold the drug — levels drop substantially.\n- **Andexanet alfa** is the targeted reversal agent for apixaban/rivaroxaban (FDA-approved for life-threatening or uncontrolled bleeding). Dosing depends on dose and timing of last apixaban.\n- **4-factor PCC** (50 u/kg) is a reasonable alternative if andexanet is unavailable or cost-prohibitive; less evidence but widely used.",
        "Also check a coag panel and consider anti-Xa (DOAC-calibrated) if available to confirm residual effect. Send type & screen either way."
      ].join("\n\n") }
    ],
    "Pediatric febrile seizure workup": [
      { from: "user", text: "2yo with first febrile seizure, now back to baseline. What workup is actually needed?" },
      { from: "assistant", text: [
        "For a **simple febrile seizure** (generalized, <15 min, one episode in 24h, neurologically intact child aged 6mo–5yr):",
        "- **No** routine labs, neuroimaging, or EEG are indicated per AAP.\n- Workup should target the **source of fever**, not the seizure.\n- **Lumbar puncture** is not routine; consider it if there are meningeal signs, the child is under 12 months with incomplete Hib/pneumococcal vaccination, or pretreated with antibiotics.",
        "Counsel the family: ~30% recurrence risk, small (~1–2%) increase in lifetime epilepsy risk over baseline, and reassurance that simple febrile seizures do not cause brain injury.",
        "If the event was **complex** (focal, >15 min, or recurrent within 24h), broaden the workup — imaging, EEG, and closer neuro follow-up are reasonable."
      ].join("\n\n") }
    ],
    "GLP-1 vs SGLT2 in T2DM with CKD": [
      { from: "user", text: "T2DM patient with eGFR 42 and albuminuria. GLP-1 or SGLT2 first?" },
      { from: "assistant", text: [
        "Both are guideline-preferred add-ons in T2DM with CKD, but they do different things:",
        "- **SGLT2 inhibitor** (empagliflozin, dapagliflozin) — strongest evidence for **slowing CKD progression** and reducing HF hospitalization. Preferred if albuminuria is present and eGFR ≥20. Start even if A1c is at goal.\n- **GLP-1 agonist** (semaglutide, dulaglutide) — preferred if the driver is **ASCVD risk reduction or weight loss**, or if the patient cannot tolerate SGLT2. Safe across the CKD spectrum.",
        "For this patient (eGFR 42, albuminuric), **SGLT2 first** is the more evidence-aligned pick. Many patients ultimately benefit from **both** — the effects are complementary and the KDIGO 2022 guideline supports combination use.",
        "Watch for: volume depletion and euglycemic DKA with SGLT2; GI tolerance and any personal/family history of MTC or MEN2 with GLP-1."
      ].join("\n\n") }
    ]
  };

  const msgs = canned[title] || [
    { from: "user", text: title },
    { from: "assistant", text: composeReply(title) }
  ];

  for (const m of msgs) {
    if (m.from === "user") {
      appendUserMessage(m.text);
    } else {
      const wrap = appendAssistantSkeleton();
      const body = wrap.querySelector(".msg-body");
      // render immediately, no streaming for history
      body.innerHTML = renderMarkdown(m.text);
      wrap.classList.add("done");
    }
  }
  scrollToBottom();
}
