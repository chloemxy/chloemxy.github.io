(function () {
  const VARIANTS = [
    { id: 'desktop-unauth', label: 'Unauthenticated Website Nav' },
    { id: 'desktop-auth', label: 'Authenticated Website Nav' },
  ];

  const STORAGE_KEY = 'nav-prototype-variant';
  const picker = document.getElementById('picker');
  const toggle = document.getElementById('pickerToggle');
  const menu = document.getElementById('pickerMenu');
  const labelEl = document.getElementById('pickerLabel');
  const items = menu.querySelectorAll('.picker-item');
  const sections = document.querySelectorAll('.variant');

  function setVariant(id) {
    const variant = VARIANTS.find((v) => v.id === id) || VARIANTS[0];
    sections.forEach((s) => {
      s.hidden = s.dataset.variant !== variant.id;
    });
    items.forEach((btn) => {
      const active = btn.dataset.variant === variant.id;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-checked', String(active));
    });
    labelEl.textContent = variant.label;
    try {
      localStorage.setItem(STORAGE_KEY, variant.id);
    } catch (_) {}
    closeAllMobileNavs();
  }

  function closeAllMobileNavs() {
    document.querySelectorAll('.site-header.open').forEach((h) => h.classList.remove('open'));
    document.querySelectorAll('.hamburger[aria-expanded="true"]').forEach((b) =>
      b.setAttribute('aria-expanded', 'false')
    );
    document.body.classList.remove('menu-open');
  }

  toggle.addEventListener('click', (e) => {
    e.stopPropagation();
    const open = picker.classList.toggle('open');
    toggle.setAttribute('aria-expanded', String(open));
    menu.setAttribute('aria-hidden', String(!open));
  });

  items.forEach((btn) => {
    btn.addEventListener('click', () => {
      setVariant(btn.dataset.variant);
      picker.classList.remove('open');
      toggle.setAttribute('aria-expanded', 'false');
      menu.setAttribute('aria-hidden', 'true');
    });
  });

  document.addEventListener('click', (e) => {
    if (!picker.contains(e.target)) {
      picker.classList.remove('open');
      toggle.setAttribute('aria-expanded', 'false');
      menu.setAttribute('aria-hidden', 'true');
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      picker.classList.remove('open');
      toggle.setAttribute('aria-expanded', 'false');
      menu.setAttribute('aria-hidden', 'true');
    }
  });

  // Hamburger toggles per-variant mobile nav
  document.querySelectorAll('.hamburger').forEach((btn) => {
    btn.addEventListener('click', () => {
      const header = btn.closest('.site-header');
      const open = header.classList.toggle('open');
      btn.setAttribute('aria-expanded', String(open));
      btn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
      const anyOpen = !!document.querySelector('.site-header.open');
      document.body.classList.toggle('menu-open', anyOpen);
    });
  });

  // Resources (and any has-caret) dropdown toggle
  function closeAllDropdowns(except) {
    document.querySelectorAll('.nav-dropdown').forEach((d) => {
      if (d === except) return;
      d.setAttribute('hidden', '');
    });
    document.querySelectorAll('.nav-link.has-caret').forEach((b) => {
      const dd = b.parentElement.querySelector('.nav-dropdown');
      if (dd === except) return;
      b.setAttribute('aria-expanded', 'false');
    });
  }

  document.querySelectorAll('.nav-link.has-caret').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const dropdown = btn.parentElement.querySelector('.nav-dropdown');
      if (!dropdown) return;
      const isHidden = dropdown.hasAttribute('hidden');
      closeAllDropdowns(isHidden ? dropdown : null);
      if (isHidden) {
        dropdown.removeAttribute('hidden');
        btn.setAttribute('aria-expanded', 'true');
      } else {
        dropdown.setAttribute('hidden', '');
        btn.setAttribute('aria-expanded', 'false');
      }
    });
  });

  document.addEventListener('click', (e) => {
    if (!e.target.closest('.nav-item')) closeAllDropdowns(null);
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeAllDropdowns(null);
  });

  // ---------- Resource pages (content ported from mobile-ai prototype) ----------
  const RESOURCE_PAGES = {
    guidelines: {
      title: 'Guidelines (placeholder)',
      items: [
        {
          title: 'Systemic Therapy in Men with Metastatic Castration-Resistant Prostate Cancer',
          org: 'American Society of Clinical Oncology',
          date: 'Published: Jan 20, 2026',
          tags: [
            { label: 'Free Pocket Guide', free: true },
            { label: 'Summary' },
            { label: 'Patient Guide' },
            { label: 'Quiz' },
          ],
        },
        {
          title: 'Adult Sinusitis',
          org: 'American Academy of Otolaryngology - Head and Neck Surgery Foundation',
          date: 'Published: Jul 31, 2025',
          tags: [{ label: 'Pocket Guide' }, { label: 'Patient Guide' }, { label: 'Quiz' }],
        },
        {
          title: 'Diagnosis and Management of Adults with Community-Acquired Pneumonia',
          org: 'American Thoracic Society',
          date: 'Published: Jul 18, 2025',
          tags: [{ label: 'Pocket Guide' }, { label: 'Summary' }, { label: 'Patient Guide' }, { label: 'Quiz' }],
        },
        {
          title: 'Screening, Treatment, and Management of Lupus Nephritis',
          org: 'American College of Rheumatology',
          date: 'Published: May 7, 2025',
          tags: [{ label: 'Pocket Guide' }, { label: 'Summary' }, { label: 'Patient Guide' }, { label: 'Quiz' }],
        },
        {
          title: 'Treatment of Opioid Use Disorder',
          org: 'American Society of Addiction Medicine',
          date: 'Published: Mar 20, 2020',
          tags: [{ label: 'Free Pocket Guide', free: true }, { label: 'Patient Guide' }, { label: 'Quiz' }],
        },
      ],
    },
    calculators: {
      title: 'Calculators (placeholder)',
      items: [
        {
          title: 'ATA 2026 Sonographic Classification and Assessment of Thyroid Nodules (ATA SCAN)',
          desc: [
            'Algorithm for evaluation and management of patients with thyroid nodules based upon sonographic pattern',
            'This application serves as a companion tool to the ATA 2026 Guidelines for the Management of Patients with…',
          ],
        },
        {
          title: 'Berlin Questionnaire',
          desc: 'Self-administered questionnaire used to identify patients at risk of having obstructive sleep apnea (OSA).',
        },
        {
          title: 'NAFCS Score',
          desc: 'Estimates the likelihood that a patient with hypertriglyceridemia has familial chylomicronemia syndrome (FCS).',
        },
        {
          title: 'Cardiac Risk Index (Goldman Criteria)',
          desc: 'Assesses risk of perioperative cardiac complications in heart surgery patients.',
        },
        {
          title: 'Gupta Perioperative Risk for Myocardial Infarction or Cardiac Arrest (MICA)',
          desc: 'Estimates the risk of myocardial infarction or cardiac arrest (MICA) within 30 days after noncardiac surgery.',
        },
        {
          title: 'Center for Epidemiological Studies Depression Scale for Children (CES-DC)',
          desc: 'Self-report questionnaire for young people between the ages of 6 and 17 useful for tracking depressive symptoms over time.',
        },
        {
          title: 'Physician Global Assessment (PGA)',
          desc: 'Assessment of overall treatment response to intervention(s).',
        },
        {
          title: 'Malnutrition Universal Screening Tool (MUST)',
          desc: 'Identifies patients who are malnourished or at risk of malnutrition.',
        },
        {
          title: 'Fried Frailty Phenotype',
          desc: 'Clinical tool used to identify frailty in older adults.',
        },
        {
          title: 'STOP-BANG Score for Obstructive Sleep Apnea',
          desc: 'Concise and easy-to-use questionnaire for OSA screening in surgical patients.',
        },
      ],
    },
    medications: {
      title: 'Medications (placeholder)',
      items: [
        { title: 'CHLORHEXIDINE GLUCONATE (Bactoshield CHG)', otc: true },
        { title: 'Salicylic acid (Quick Action)', otc: true },
        { title: 'chlorhexidine gluconate and isopropyl alcohol (ChloraPrep One-Step)', otc: true },
        { title: 'POVIDONE-IODINE (Lights Povindone Iodine Scrub)', otc: true },
        { title: 'Sacubitril and Valsartan (ENTRESTO)' },
        { title: 'trametinib (Mekinist)' },
        { title: 'Sodium Fluoride (Anticavity Rinse)', otc: true },
        { title: 'fluticasone propionate (FLOVENT DISKUS)' },
        { title: 'omeprazole (QUALITY CHOICE OMEPRAZOLE)', otc: true },
        { title: 'ALUMINUM CHLOROHYDRATE (Roll On Anti-Perspirant (Alcohol Free))', otc: true },
        { title: 'eculizumab-aeeb (BKEMV)' },
        { title: 'nitisinone (ORFADIN)' },
      ],
    },
    pubmed: {
      title: 'PubMed (placeholder)',
      items: [
        {
          title: 'Efficacy and Safety of Sleeve Gastrectomy with Jejunoileal Bypass Compared with Conventional Sleeve Gastrectomy: Results from a Cohort Study.',
          cite: 'Bruno Bindi; Rodrigo Moises de Almeida Leite; Danilo de Marchi; Daniela Gomes Fernandes; Vitoria Gunjij; Bruno Zilberstein | J Laparoendosc Adv Surg Tech A 2026 Apr 27;():10926429261433462.',
        },
        {
          title: 'Simultaneous In-Depth Single-Cell Proteomic and Metabolomic Analysis.',
          cite: 'Qun Fang; Yi Huang; Xiao Liang; Fang-Hua Lu; Jian-Zhang Pan; Li-Ye Tao; Ya-Li Wang; Yu Wang; Jie Wu; Yi Yang | Anal Chem 2026 Apr 27;():.',
        },
        {
          title: 'A novel psychrophilic yeast species, sp. nov., isolated from Ward Hunt Lake in the extreme High Arctic.',
          cite: 'Catherine Girard; Masaharu Tsuji; Masaki Uchida; Warwick F Vincent | Int J Syst Evol Microbiol 2026 Apr ;76(4):.',
        },
        {
          title: 'Integration Analysis of Bayesian and Machine Learning for Heterogeneity, Biomarkers, and Optimal Combination Regimens of Pucotenlimab in Solid Tumors.',
          cite: 'Changqing Gao; Yonghui Hao; Yingge He; Shuning He; Liqi Li; Ke Peng; Shiyan Zhang | Cancer Med 2026 May ;15(5):e71893.',
        },
        {
          title: 'Designing a Glycerol Oxidation Electrocatalyst through Active Site Identification and Optimisation in CoO.',
          cite: 'Lin Fu; Shuo Geng; Jun Ma; Qin Yin | Inorg Chem 2026 Apr 27;():.',
        },
        {
          title: 'bifidoAnnotator: fine-grained annotation of bifidobacterial glycoside hydrolases for human milk glycan utilization.',
          cite: 'Daniel R Mende; Nicholas Pucci | Microb Genom 2026 Apr ;12(4):.',
        },
        {
          title: 'Biomedical CoCrMo/HA Composite Prepared by 3D Printing.',
          cite: 'Akihiko Chiba; Tadashi Fujieda; Qianying Guo; Jinzhi Ren; Hao Wang; Shaohua Wang; Shengli Zhu | ACS Biomater Sci Eng 2026 Apr 27;():.',
        },
      ],
    },
    trials: {
      title: 'Clinical Trials (placeholder)',
      items: [
        {
          title: 'A Study Evaluating the Safety, Pharmacokinetics and Early Efficacy of AVA6000 in Solid Tumours',
          status: 'recruiting',
          statusLabel: 'Recruiting',
          phase: 'Phase 1',
          enrollment: '158 estimated participants',
          updated: 'February 3, 2026',
          tags: ['Salivary Gland Tumor'],
        },
        {
          title: 'The Effects of Pregnancy Classes and Contributing Factors to Postpartum Depression',
          status: 'unknown',
          statusLabel: 'Status not reported',
          enrollment: '400 estimated participants',
          updated: 'April 22, 2019',
          tags: ['Postpartum Depression'],
        },
        {
          title: 'Resiliency in U.S. Air Force Personnel',
          status: 'terminated',
          statusLabel: 'Terminated',
          phase: 'Not Applicable',
          enrollment: '46 estimated participants',
          updated: 'August 26, 2025',
          tags: ['Stress'],
        },
        {
          title: 'Diastolic Hyperemia Free Index for Assessment of Moderate Coronary Stenoses',
          status: 'completed',
          statusLabel: 'Completed',
          enrollment: '88 estimated participants',
          updated: 'January 12, 2025',
          tags: ['Coronary Artery Disease'],
        },
        {
          title: 'PET / MR With PSMA for Diagnosis and Staging of Hepatocellular Carcinoma',
          status: 'unknown',
          statusLabel: 'Status not reported',
          phase: 'Not Applicable',
          enrollment: '100 estimated participants',
          updated: 'October 13, 2022',
          tags: ['Carcinoma', 'Hepatocellular'],
        },
      ],
    },
    cme: {
      title: 'CME Quizzes (placeholder)',
      items: [
        {
          title: 'Immunotherapy in Advanced SCAC: Translating Emerging Evidence into Community Practice',
          credits: '1 Credit Hours',
          expires: 'Expires: Apr 15, 2027',
        },
        {
          title: 'Redefining FL Treatment with Bispecific Antibodies',
          credits: '1 Credit Hours',
          expires: 'Expires: Apr 14, 2027',
        },
        {
          title: 'Expanding the DLBCL Toolbox with Bispecific Antibodies',
          credits: '1 Credit Hours',
          expires: 'Expires: Apr 14, 2027',
        },
        {
          title: "She Started an Oxybate, but Didn't Stay on It: Managing Expectations and Adherence",
          credits: '0.25 Credit Hours',
          expires: 'Expires: Apr 10, 2027',
        },
        {
          title: 'More Than You Think: The Hidden Burden of Severe Hypoglycemia in T1D',
          credits: '2 Credit Hours',
          expires: 'Expires: Apr 14, 2027',
        },
        {
          title: 'PANP25: Chronic Spontaneous Urticaria: What You Need to Know: An Online Activity',
          credits: '0.5 Credit Hours',
          expires: 'Expires: Apr 13, 2027',
        },
        {
          title: 'Exploring the Therapeutic Potential of Emerging Therapies in Pulmonary Fibrosis',
          credits: '1.25 Credit Hours',
          expires: 'Expires: Apr 10, 2027',
        },
        {
          title: 'Optimizing Comprehensive Molecular Profiling in Advanced NSCLC: A Full Circle Learning Experience to Close the Testing-to-Treatment Gap',
          credits: '2 Credit Hours',
          expires: 'Expires: Mar 31, 2027',
        },
      ],
    },
  };

  function escapeHTML(s) {
    return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  function buildCard(slug, item) {
    const card = document.createElement('article');
    card.className = 'resource-card resource-card--' + slug;
    let html = '';
    if (slug === 'guidelines') {
      html = `
        <h3 class="resource-card__title">${escapeHTML(item.title)}</h3>
        <p class="resource-card__meta">${escapeHTML(item.org)}</p>
        <p class="resource-card__meta">${escapeHTML(item.date)}</p>
        <div class="resource-tags">
          ${item.tags.map((t) => `<span class="resource-tag${t.free ? ' resource-tag--free' : ''}">${escapeHTML(t.label)}</span>`).join('')}
        </div>
      `;
    } else if (slug === 'calculators') {
      const descs = Array.isArray(item.desc) ? item.desc : [item.desc];
      html = `
        <h3 class="resource-card__title">${escapeHTML(item.title)}</h3>
        ${descs.map((d) => `<p class="resource-card__desc">${escapeHTML(d)}</p>`).join('')}
      `;
    } else if (slug === 'medications') {
      html = `
        <div class="resource-card__head">
          <h3 class="resource-card__title">${escapeHTML(item.title)}</h3>
          ${item.otc ? '<span class="resource-tag resource-tag--otc">OTC</span>' : ''}
        </div>
      `;
    } else if (slug === 'pubmed') {
      html = `
        <h3 class="resource-card__title">${escapeHTML(item.title)}</h3>
        <p class="resource-card__cite">${escapeHTML(item.cite)}</p>
      `;
    } else if (slug === 'trials') {
      html = `
        <div class="resource-card__head">
          <h3 class="resource-card__title">${escapeHTML(item.title)}</h3>
          <span class="resource-status resource-status--${escapeHTML(item.status)}">${escapeHTML(item.statusLabel)}</span>
        </div>
        ${item.phase ? `<p class="resource-card__meta"><strong>Phase:</strong> ${escapeHTML(item.phase)}</p>` : ''}
        <p class="resource-card__meta"><strong>Enrollment:</strong> ${escapeHTML(item.enrollment)}</p>
        <p class="resource-card__meta"><strong>Last Updated:</strong> ${escapeHTML(item.updated)}</p>
        <div class="resource-tags">
          ${item.tags.map((t) => `<span class="resource-tag">${escapeHTML(t)}</span>`).join('')}
        </div>
      `;
    } else if (slug === 'cme') {
      html = `
        <div class="resource-card__head">
          <h3 class="resource-card__title">${escapeHTML(item.title)}</h3>
          <span class="resource-tag resource-tag--cme">CME</span>
        </div>
        <p class="resource-card__meta">${escapeHTML(item.credits)}</p>
        <p class="resource-card__meta">${escapeHTML(item.expires)}</p>
      `;
    }
    card.innerHTML = html;
    return card;
  }

  function renderResourcePage(slug, hostEl) {
    const page = RESOURCE_PAGES[slug];
    if (!page) return;
    if (hostEl.dataset.slug === slug) return;

    hostEl.dataset.slug = slug;
    hostEl.innerHTML = '';

    const searchLabel = page.title.replace(/\s*\(placeholder\)\s*$/i, '').toLowerCase();
    const header = document.createElement('div');
    header.className = 'resource-header';
    header.innerHTML = `
      <h1 class="resource-title">${escapeHTML(page.title)}</h1>
      <div class="resource-search">
        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/></svg>
        <input type="search" placeholder="Search ${escapeHTML(searchLabel)}" autocomplete="off" />
      </div>
    `;
    hostEl.appendChild(header);

    const list = document.createElement('div');
    list.className = 'resource-list';
    page.items.forEach((item) => list.appendChild(buildCard(slug, item)));
    hostEl.appendChild(list);

    const empty = document.createElement('p');
    empty.className = 'resource-empty';
    empty.hidden = true;
    empty.textContent = 'No matches.';
    hostEl.appendChild(empty);

    const input = header.querySelector('input');
    input.addEventListener('input', () => {
      const q = input.value.trim().toLowerCase();
      let visible = 0;
      list.querySelectorAll('.resource-card').forEach((card) => {
        const match = !q || card.innerText.toLowerCase().includes(q);
        card.hidden = !match;
        if (match) visible++;
      });
      empty.hidden = visible > 0;
    });
  }

  function applyRoute() {
    const slug = (location.hash || '').replace(/^#/, '');
    const isResource = !!RESOURCE_PAGES[slug];
    document.querySelectorAll('.variant').forEach((variantEl) => {
      variantEl.querySelectorAll('.page-stub').forEach((el) => {
        el.hidden = isResource;
      });
      variantEl.querySelectorAll('[data-resource-host]').forEach((el) => {
        el.hidden = !isResource;
        if (isResource) renderResourcePage(slug, el);
      });
    });
  }

  // Close menus when navigating to a resource page so the new content is visible
  document.addEventListener('click', (e) => {
    const link = e.target.closest('a[href^="#"]');
    if (!link) return;
    const slug = link.getAttribute('href').replace(/^#/, '');
    if (!RESOURCE_PAGES[slug]) return;
    closeAllMobileNavs();
    closeAllDropdowns(null);
  });

  window.addEventListener('hashchange', () => {
    applyRoute();
    window.scrollTo({ top: 0 });
  });

  // Initialize
  let initial = VARIANTS[0].id;
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved && VARIANTS.some((v) => v.id === saved)) initial = saved;
  } catch (_) {}
  setVariant(initial);
  applyRoute();
})();
