/* ==========================================================================
   BidEyes — Editorial Interaction & Product Demonstration Controller
   script.js
   ========================================================================== */
'use strict';

const qs  = (sel, ctx = document) => ctx.querySelector(sel);
const qsa = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];
const prefersReducedMotion = () =>
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ── 1. Sticky Nav Border on Scroll ─────────────────────────────────────── */
(function initNav() {
  const nav = qs('#nav');
  if (!nav) return;

  let ticking = false;
  const update = () => {
    nav.classList.toggle('scrolled', window.scrollY > 12);
    ticking = false;
  };

  window.addEventListener('scroll', () => {
    if (!ticking) {
      requestAnimationFrame(update);
      ticking = true;
    }
  }, { passive: true });

  update();
})();

/* ── 2. Mobile Navigation Drawer ────────────────────────────────────────── */
(function initHamburger() {
  const nav  = qs('#nav');
  const btn  = qs('#hamburger');
  const menu = qs('#mobile-menu');
  if (!btn || !menu) return;

  function setOpen(open) {
    btn.classList.toggle('open', open);
    menu.classList.toggle('open', open);
    btn.setAttribute('aria-expanded', String(open));
    document.body.style.overflow = open ? 'hidden' : '';
  }

  btn.addEventListener('click', (e) => {
    e.stopPropagation();
    setOpen(!btn.classList.contains('open'));
  });

  qsa('a, button', menu).forEach(el =>
    el.addEventListener('click', () => setOpen(false))
  );

  document.addEventListener('click', (e) => {
    if (!menu.classList.contains('open')) return;
    if (nav && !nav.contains(e.target) && !menu.contains(e.target)) {
      setOpen(false);
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && menu.classList.contains('open')) setOpen(false);
  });
})();

/* ── 3. Subtle Hero Document Layer Scroll Depth ─────────────────────────── */
(function initInspectionParallax() {
  const stage = qs('.inspection-stage');
  if (!stage || prefersReducedMotion()) return;

  let ticking = false;
  const update = () => {
    const rect = stage.getBoundingClientRect();
    const vh = window.innerHeight || 800;
    const progress = Math.max(-1, Math.min(1, (rect.top - vh * 0.2) / vh));
    const shift = Math.round(progress * 18 * 10) / 10;
    stage.style.setProperty('--scroll-shift', `${shift}px`);
    ticking = false;
  };

  window.addEventListener('scroll', () => {
    if (!ticking) {
      requestAnimationFrame(update);
      ticking = true;
    }
  }, { passive: true });

  update();
})();

/* ── 4. IntersectionObserver Scroll Reveals ─────────────────────────────── */
(function initReveal() {
  const els = qsa('.reveal');
  if (!els.length) return;

  if (prefersReducedMotion()) {
    els.forEach(el => el.classList.add('in-view'));
    return;
  }

  const revealVisible = () => {
    const vh = window.innerHeight || 900;
    els.forEach(el => {
      if (el.classList.contains('in-view')) return;
      const r = el.getBoundingClientRect();
      if (r.top < vh * 1.05 && r.bottom > -40) {
        el.classList.add('in-view');
      }
    });
  };

  const io = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.classList.add('in-view');
        io.unobserve(e.target);
      }
    });
  }, { threshold: 0.05, rootMargin: '0px 0px -24px 0px' });

  els.forEach(el => io.observe(el));
  window.addEventListener('hashchange', () => setTimeout(revealVisible, 60));
  window.addEventListener('load', revealVisible);
  revealVisible();
})();

/* ── 5. Interactive Product Demonstration Workbench ─────────────────────── */
(function initWorkbench() {
  const root = qs('#wb-demo');
  if (!root) return;

  const FINDINGS = {
    'f01': {
      id: '#01',
      severity: 'P1 · BEFORE PRICING',
      category: 'Bid Risk · Price',
      title: 'Temporary power: $150,000 appears twice with conflicting wording',
      docs: ['manual-div00', 'manual-div26'],
      excerpts: [
        {
          doc: 'Project Manual · §002226.01 item 17.a',
          page: 'p. 206',
          quote: '"Include an amount of One Hundred Fifty Thousand ($150,000) for power usage costs. Any unused portion of these funds will be credited to the Owner."'
        },
        {
          doc: 'Project Manual · §002226.01 3.02.D.3.a.2)',
          page: 'p. 218',
          quote: '"Include an allowance of $150,000 in this Contractor\'s bid for temporary power"'
        }
      ],
      sourceSummary: 'Project Manual p. 206 (§002226.01 item 17.a) and p. 218 (3.02.D.3.a.2)',
      issue: 'The package states $150,000 for temporary power in two locations with different wording. Item 17.b also states the Owner pays power usage costs, while 3.02.D.3.a.2 ends without defining what the allowance covers.',
      impact: 'If both are one allowance and you carry it twice, you are $150,000 high. If they are two allowances and you carry it once, you are $150,000 low.',
      action: 'Issue RFI before pricing to confirm whether these are one allowance or two separate allowances and whether Contractor or Owner pays power usage.',
      rfi: 'Section 002226.01 item 17.a requires $150,000 for power usage costs while item 17.b states Owner pays power usage, and 3.02.D.3.a.2) requires a $150,000 temporary-power allowance. Please confirm (1) whether these are one allowance or two, (2) what 3.02.D.3.a.2) covers, and (3) who pays power usage costs.'
    },
    'f02': {
      id: '#02',
      severity: 'P1 · COMPLIANCE',
      category: 'Contradiction · Div 01 vs Div 26',
      title: 'Shutdown notice conflicts: 48 hours in Electrical vs 72 hours in Division 01',
      docs: ['manual-div01', 'manual-div26'],
      excerpts: [
        {
          doc: 'Division 01 · General Requirements',
          page: 'Div 01',
          quote: '"Coordinate all utility and service interruptions with Owner minimum 72 hours in advance of scheduled shutdown."'
        },
        {
          doc: 'Division 26 · Electrical Scope',
          page: 'Div 26',
          quote: '"Provide 48-hour advance written notice prior to any electrical power shutdown or tie-in work."'
        }
      ],
      sourceSummary: 'Division 01 General Requirements vs Division 26 Electrical Scope',
      issue: 'Two sections specify incompatible advance-notice windows for electrical shutdowns on an occupied school campus.',
      impact: 'Planning tie-ins and off-hours labor around a 48-hour window can violate Division 01 schedule rules and trigger rejected shutdown requests.',
      action: 'Carry the stricter 72-hour coordination requirement in schedule assumptions and submit RFI to reconcile.',
      rfi: 'Division 01 requires 72 hours advance notice for utility shutdowns whereas Division 26 specifies 48 hours. Please confirm which notice period governs Electrical work.'
    },
    'f03': {
      id: '#03',
      severity: 'P1 · ADDENDA DELTA',
      category: 'Scope Gap · Addendum 1',
      title: 'Theatre lighting removed in Addendum 1, but fixture package stays in scope list',
      docs: ['addendum-1', 'manual-div26'],
      excerpts: [
        {
          doc: 'Addendum 1 · Section B',
          page: 'Addendum 1',
          quote: '"Removed theatre lighting reference from Electric scope."'
        },
        {
          doc: 'Project Manual · §002226.01 Scope Item 25',
          page: 'Base Manual',
          quote: '"Scope list item 25: 26 5010 Theatrical Fixture Package — 26 5020 Theatrical Lighting Distribution and Control remains in specification index."'
        }
      ],
      sourceSummary: 'Addendum 1 Section B vs §002226.01 scope list item 25 & spec index',
      issue: 'Addendum 1 removed the theatre lighting reference from Electric scope, yet base scope item 25 and spec sections 26 5010 / 26 5020 were never deleted.',
      impact: 'Carrying theatrical fixtures and dimming distribution unnecessarily inflates bid pricing; omitting them without written clarification risks scope dispute.',
      action: 'Issue RFI before pricing to confirm formal exclusion of 26 5010 and 26 5020 from BP 03B.',
      rfi: 'Addendum 1, Section B states "Removed theatre lighting reference from Electric scope." However, §002226.01 item 25 still lists 26 5010 and 26 5020 remains in the spec index. Please confirm whether 26 5010 and 26 5020 are excluded from Electrical (BP 03B).'
    },
    'f04': {
      id: 'F-07',
      severity: 'P1 · VERIFY',
      category: 'Contradiction · Drawing vs Spec',
      title: 'Panel schedule and specification disagree on main breaker rating (400A vs 600A)',
      docs: ['drawing-e301', 'manual-div26'],
      excerpts: [
        {
          doc: 'Electrical Drawings · Sheet E-301',
          page: 'Sheet E-301',
          quote: '"PANEL SCHEDULE — MAIN BREAKER: 400 A"'
        },
        {
          doc: 'Project Manual · Spec 26 24 16, Part 2',
          page: 'Spec 26 24 16',
          quote: '"Main circuit breaker: 600 A frame, 100 percent rated"'
        }
      ],
      sourceSummary: 'Sheet E-301 panel schedule vs Spec 26 24 16 Part 2',
      issue: 'Panel schedule calls out a 400A main breaker while the panelboard specification requires a 600A frame, 100%-rated main circuit breaker.',
      impact: 'Substantial switchgear cost difference and potential lead-time shift between a 400A standard breaker and a 600A 100%-rated frame.',
      action: 'Searched full package for other references (none found). Request engineer confirmation or carry the 600A 100%-rated assembly.',
      rfi: 'Sheet E-301 panel schedule specifies "MAIN BREAKER: 400 A", whereas Spec 26 24 16 Part 2 specifies "600 A frame, 100 percent rated". Please confirm the required main breaker rating and frame size.',
      schematicHtml: `
        <div class="cad-sheet" style="padding:12px; border-color:#2D3440; background:#F8FAFC;">
          <div style="display:flex; justify-content:space-between; font-family:var(--font-mono); font-size:0.62rem; color:#475569; margin-bottom:6px;">
            <span>CAD SCHEMATIC &middot; SHEET E-301 vs SPEC 26 24 16</span>
            <span style="color:#C2410C; font-weight:600;">AMPACITY CONFLICT</span>
          </div>
          <svg viewBox="0 0 460 112" fill="none" style="width:100%; height:auto; display:block;">
            <path d="M0 28H460 M0 56H460 M0 84H460 M115 0V112 M230 0V112 M345 0V112" stroke="#E2E8F0" stroke-width="0.75"/>
            <rect x="18" y="18" width="170" height="76" fill="#FFFFFF" stroke="#1E3A5F" stroke-width="1.4"/>
            <text x="28" y="36" fill="#1E3A5F" font-family="JetBrains Mono, monospace" font-size="8.5" font-weight="600">SHEET E-301 · SCHEDULE</text>
            <rect x="28" y="46" width="150" height="34" fill="#FFF7ED" stroke="#FF6600" stroke-dasharray="3 2"/>
            <text x="36" y="61" fill="#0A0A0A" font-family="JetBrains Mono, monospace" font-size="9" font-weight="700">MAIN BREAKER: 400 A</text>
            <text x="36" y="74" fill="#64748B" font-family="JetBrains Mono, monospace" font-size="7.5">MDP-1 Feeder &middot; 480V/277V</text>
            <path d="M188 56 H272" stroke="#FF6600" stroke-width="1.6" stroke-dasharray="4 3"/>
            <circle cx="230" cy="56" r="11" fill="#FF6600"/>
            <text x="230" y="59.5" text-anchor="middle" fill="#FFFFFF" font-family="JetBrains Mono, monospace" font-size="8" font-weight="700">!=</text>
            <rect x="272" y="18" width="170" height="76" fill="#0A0A0A" stroke="#FF6600" stroke-width="1.4"/>
            <text x="282" y="36" fill="#A19E95" font-family="JetBrains Mono, monospace" font-size="8.5" font-weight="600">SPEC 26 24 16 · PART 2</text>
            <rect x="282" y="46" width="150" height="34" fill="#1A1A18" stroke="#FF6600"/>
            <text x="290" y="61" fill="#FAF9F6" font-family="JetBrains Mono, monospace" font-size="9" font-weight="700">600 A FRAME · 100%</text>
            <text x="290" y="74" fill="#FF8533" font-family="JetBrains Mono, monospace" font-size="7.5">Switchgear frame mismatch</text>
          </svg>
        </div>
      `
    }
  };

  const tabs = qsa('.wb-tab', root);
  const docItems = qsa('.wb-doc', root);
  const viewerBarDoc = qs('#wb-viewer-doc', root);
  const excerptsWrap = qs('#wb-excerpts', root);
  const badgesWrap   = qs('#wb-badges', root);
  const titleEl      = qs('#wb-detail-title', root);
  const sourceEl     = qs('#wb-source', root);
  const issueEl      = qs('#wb-issue', root);
  const impactEl     = qs('#wb-impact', root);
  const actionEl     = qs('#wb-action', root);
  const rfiEl        = qs('#wb-rfi', root);
  const copyBtn      = qs('#wb-copy-rfi', root);

  function renderFinding(key) {
    const f = FINDINGS[key];
    if (!f) return;

    tabs.forEach(t => {
      const active = t.dataset.finding === key;
      t.classList.toggle('is-active', active);
      t.setAttribute('aria-selected', String(active));
    });

    docItems.forEach(d => {
      d.classList.toggle('is-active', f.docs.includes(d.dataset.doc));
    });

    if (viewerBarDoc) {
      viewerBarDoc.textContent = `${f.id} · Cross-document evidence comparison`;
    }

    if (excerptsWrap) {
      const schematic = f.schematicHtml || '';
      const quotesHtml = f.excerpts.map((ex, idx) => `
        ${idx > 0 ? '<div class="wb-connector-line">Cross-referenced against</div>' : ''}
        <div class="wb-excerpt-box">
          <div class="wb-excerpt-box__cite">
            <span>${ex.doc}</span>
            <span>${ex.page}</span>
          </div>
          <div class="wb-excerpt-box__quote">${ex.quote}</div>
        </div>
      `).join('');
      excerptsWrap.innerHTML = schematic + quotesHtml;
    }

    if (badgesWrap) {
      badgesWrap.innerHTML = `
        <span class="wb-pill wb-pill--p1">${f.severity}</span>
        <span class="wb-pill wb-pill--cat">${f.category}</span>
      `;
    }

    if (titleEl)  titleEl.textContent  = f.title;
    if (sourceEl) sourceEl.textContent = f.sourceSummary;
    if (issueEl)  issueEl.textContent  = f.issue;
    if (impactEl) impactEl.textContent = f.impact;
    if (actionEl) actionEl.textContent = f.action;
    if (rfiEl)    rfiEl.textContent    = f.rfi;
  }

  tabs.forEach(tab => {
    tab.addEventListener('click', () => renderFinding(tab.dataset.finding));
  });

  if (copyBtn && rfiEl) {
    let resetTimer = null;
    copyBtn.addEventListener('click', () => {
      const text = rfiEl.textContent.trim();
      if (!text) return;
      const done = () => {
        copyBtn.textContent = 'Copied \u2713';
        clearTimeout(resetTimer);
        resetTimer = setTimeout(() => {
          copyBtn.textContent = 'Copy RFI';
        }, 1800);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(done).catch(done);
      } else {
        done();
      }
    });
  }

  renderFinding('f01');
})();

/* ── 6. Hero 3-State Auto-Cycling Inspection Engine ──────────────────────── */
(function initHeroEngine() {
  const root = qs('#hero-engine');
  if (!root) return;

  const pills = qsa('.engine-pill', root);
  const panels = qsa('.engine-panel', root);
  const statusEl = qs('#engine-status-text', root);
  const STATUS_LABELS = {
    '0': '01 \u00B7 INGESTING BID PACKAGE & E-SHEETS',
    '1': '02 \u00B7 CROSS-REFERENCING DRAWINGS \u00D7 SPECS',
    '2': '03 \u00B7 4 P1 FINDINGS VERIFIED \u00B7 CITATION LOCKED'
  };

  let activeIdx = 0;
  let paused = false;
  let manualLocked = false;
  let timer = null;

  function showStage(idx) {
    activeIdx = idx;
    const key = String(idx);
    pills.forEach(p => {
      const active = p.dataset.stage === key;
      p.classList.toggle('is-active', active);
      p.setAttribute('aria-selected', String(active));
    });
    panels.forEach(panel => {
      panel.classList.toggle('is-active', panel.dataset.stage === key);
    });
    if (statusEl && STATUS_LABELS[key]) {
      statusEl.textContent = STATUS_LABELS[key];
    }
  }

  pills.forEach((pill, i) => {
    pill.addEventListener('click', () => {
      manualLocked = true;
      if (timer) clearInterval(timer);
      showStage(i);
    });
  });

  root.addEventListener('mouseenter', () => { paused = true; });
  root.addEventListener('mouseleave', () => { paused = false; });

  showStage(0);

  if (!prefersReducedMotion()) {
    timer = setInterval(() => {
      if (!paused && !manualLocked) {
        showStage((activeIdx + 1) % panels.length);
      }
    }, 4200);
  }
})();

/* ── 7. Interactive 4-Tab Pipeline Tour ─────────────────────────────────── */
(function initPipelineTour() {
  const root = qs('#pipeline-tour');
  if (!root) return;

  const tabs = qsa('.tour-tab', root);
  const panes = qsa('.tour-pane', root);
  const fill = qs('#tour-progress-fill', root);

  function selectTour(idx) {
    const key = String(idx);
    tabs.forEach(t => {
      const active = t.dataset.tour === key;
      t.classList.toggle('is-active', active);
      t.setAttribute('aria-selected', String(active));
    });
    panes.forEach(p => {
      p.classList.toggle('is-active', p.dataset.tour === key);
    });
    if (fill) {
      fill.style.width = `${Math.min(100, Math.max(25, Number(idx) * 25))}%`;
    }
  }

  tabs.forEach(tab => {
    tab.addEventListener('click', () => selectTour(tab.dataset.tour));
  });

  selectTour('1');
})();

/* ── 8. Smooth Scroll for In-Page Anchors ───────────────────────────────── */
(function initSmoothScroll() {
  const NAV_H = 76;
  qsa('a[href^="#"]').forEach(a => {
    a.addEventListener('click', e => {
      const id = a.getAttribute('href');
      if (!id || id === '#') return;
      const target = qs(id);
      if (!target) return;
      e.preventDefault();
      window.scrollTo({
        top: target.getBoundingClientRect().top + window.scrollY - NAV_H,
        behavior: prefersReducedMotion() ? 'auto' : 'smooth'
      });
    });
  });
})();
