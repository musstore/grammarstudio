/**
 * GRAMMAR AROUND US — At Darul Muttaqien
 * 60fps Arc Card Deck Carousel, Shared-Element Modal, Instant-Feedback Quiz + Confetti,
 * Web Speech API Listening Player, Real-Time Progress Tracker & Reference Arcade
 */

(function () {
  "use strict";

  const STORAGE_PROFILES = "grammarStudio_profiles_v1";
  const STORAGE_ACTIVE = "grammarStudio_activeUser_v1";
  const STORAGE_LEADERBOARD = "grammarStudio_leaderboard_v1";

  // =========================================================================
  // APPLICATION STATE
  // =========================================================================
  const state = {
    currentUserKey: null,
    currentView: "home",
    deck: {
      current: 4, // Starts centered on Card 5 of 9 for balanced fan arc
      target: 4,
      velocity: 0,
      isDragging: false,
      dragStartX: 0,
      dragStartVal: 4,
      lastPointerX: 0,
      lastPointerTime: 0,
      pointerMoved: false,
      hoveredIndex: -1,
      wheelSnapTimer: null,
      cardEls: [],
      rafId: null
    },
    modal: {
      openCardIndex: -1
    },
    builder: {
      subjectId: GRAMMAR_DATA.tenseBuilder.subjects[0].id,
      verbId: GRAMMAR_DATA.tenseBuilder.verbs[0].id,
      tenseId: GRAMMAR_DATA.tenseBuilder.tenses[0].id
    },
    quiz: {
      sessionId: "",
      seed: 0,
      readingQuestions: [],
      listeningQuestions: [],
      answers: {}, // { qid: chosenOption } -> locks with instant feedback on click
      submitted: false,
      audioPlaysUsed: 0,
      maxAudioPlays: 3,
      speechRate: 1.0,
      isSpeaking: false
    },
    game: {
      mode: "sorter",
      running: false,
      timeLeft: 45,
      score: 0,
      streak: 0,
      timerId: null,
      currentItem: null,
      deck: [],
      collectiveChoices: []
    }
  };

  // =========================================================================
  // UTILITIES & SEEDED PRNG
  // =========================================================================
  function normalizeName(name) {
    return name.trim().toLowerCase().replace(/\s+/g, " ");
  }

  function hashString(str) {
    let h = 2166136261 >>> 0;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }

  function mulberry32(seed) {
    let a = seed >>> 0;
    return function () {
      a |= 0;
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function seededShuffle(array, rng) {
    const arr = array.slice();
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function formatDateTime(isoString) {
    const d = new Date(isoString);
    return d.toLocaleString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit"
    });
  }

  function clamp(val, min, max) {
    return Math.max(min, Math.min(max, val));
  }

  // =========================================================================
  // LOCALSTORAGE PROFILE ENGINE
  // =========================================================================
  function loadProfiles() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_PROFILES)) || {};
    } catch {
      return {};
    }
  }

  function saveProfiles(profiles) {
    localStorage.setItem(STORAGE_PROFILES, JSON.stringify(profiles));
  }

  function getActiveProfile() {
    if (!state.currentUserKey) return null;
    const profiles = loadProfiles();
    return profiles[state.currentUserKey] || null;
  }

  function updateActiveProfile(mutator) {
    if (!state.currentUserKey) return null;
    const profiles = loadProfiles();
    const profile = profiles[state.currentUserKey];
    if (!profile) return null;
    mutator(profile);
    saveProfiles(profiles);
    return profile;
  }

  function loadLeaderboard() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_LEADERBOARD)) || [];
    } catch {
      return [];
    }
  }

  function saveLeaderboard(list) {
    localStorage.setItem(STORAGE_LEADERBOARD, JSON.stringify(list));
  }

  function getReadCardIds(profile) {
    if (!profile) return [];
    if (!Array.isArray(profile.readCards)) return [];
    return profile.readCards;
  }

  // =========================================================================
  // ENTRY GATE & STUDENT SESSION MANAGEMENT
  // =========================================================================
  function renderRecentProfiles() {
    const profiles = Object.values(loadProfiles()).sort(
      (a, b) => new Date(b.lastLogin || b.createdAt) - new Date(a.lastLogin || a.createdAt)
    );
    const wrap = document.getElementById("recent-profiles-wrap");
    const list = document.getElementById("recent-profiles-list");

    if (!profiles.length) {
      wrap.classList.add("hidden");
      return;
    }

    wrap.classList.remove("hidden");
    list.innerHTML = profiles
      .slice(0, 6)
      .map((p) => {
        const cls = p.studentClass ? `<span class="opacity-65">· ${escapeHtml(p.studentClass)}</span>` : "";
        return `<button type="button" class="recent-chip" data-profile-key="${escapeHtml(p.key)}">
          ${escapeHtml(p.displayName)} ${cls}
        </button>`;
      })
      .join("");

    list.querySelectorAll(".recent-chip").forEach((btn) => {
      btn.addEventListener("click", () => {
        const key = btn.getAttribute("data-profile-key");
        const all = loadProfiles();
        if (all[key]) {
          loginStudent(all[key].displayName, all[key].studentClass || "");
        }
      });
    });
  }

  function openEntryGate() {
    stopSpeech();
    stopGame(false);
    closeCardModal();
    renderRecentProfiles();
    document.getElementById("entry-gate").classList.remove("hidden");
    document.body.classList.add("gate-locked");
    document.getElementById("name-error").textContent = "";
    document.getElementById("student-name-input").value = "";
    document.getElementById("student-class-input").value = "";
    setTimeout(() => document.getElementById("student-name-input").focus(), 90);
  }

  function closeEntryGate() {
    document.getElementById("entry-gate").classList.add("hidden");
    document.body.classList.remove("gate-locked");
  }

  function loginStudent(rawName, rawClass) {
    const cleanName = rawName.trim().replace(/\s+/g, " ");
    const cleanClass = (rawClass || "").trim().replace(/\s+/g, " ");
    const key = normalizeName(cleanName);

    const profiles = loadProfiles();
    const now = new Date().toISOString();

    if (!profiles[key]) {
      profiles[key] = {
        key,
        displayName: cleanName,
        studentClass: cleanClass,
        createdAt: now,
        lastLogin: now,
        readCards: [],
        sessions: [],
        lastQuestionIds: []
      };
    } else {
      profiles[key].displayName = cleanName;
      if (cleanClass) profiles[key].studentClass = cleanClass;
      if (!Array.isArray(profiles[key].readCards)) profiles[key].readCards = [];
      profiles[key].lastLogin = now;
    }

    saveProfiles(profiles);
    localStorage.setItem(STORAGE_ACTIVE, key);
    state.currentUserKey = key;

    closeEntryGate();
    syncUserUI();
    renderArcDeck();
    renderMateriCardsGrid();
    generateQuizSession();
    renderProgressDashboard();
    renderLeaderboard();
  }

  function syncUserUI() {
    const profile = getActiveProfile();
    if (!profile) return;

    const badge = document.getElementById("user-badge");
    badge.classList.remove("hidden");
    badge.classList.add("inline-flex");
    document.getElementById("nav-student-name").textContent = profile.displayName;
    document.getElementById("nav-student-class").textContent = profile.studentClass ? `· ${profile.studentClass}` : "";

    document.getElementById("hero-greeting").textContent = `HI, ${profile.displayName.toUpperCase()}`;
    document.getElementById("lb-current-user").textContent = profile.displayName;

    const readCount = getReadCardIds(profile).length;
    const totalCards = GRAMMAR_DATA.deckCards.length;
    document.getElementById("deck-read-pill").textContent = `${readCount} / ${totalCards} Dibaca`;
  }

  // =========================================================================
  // NAVIGATION & VIEW SWITCHING
  // =========================================================================
  function switchView(viewName) {
    if (state.currentView === "quiz" && viewName !== "quiz") stopSpeech();
    if (state.currentView === "reference" && viewName !== "reference" && state.game.running) stopGame(false);

    state.currentView = viewName;

    document.querySelectorAll(".view").forEach((v) => v.classList.remove("active"));
    const target = document.getElementById(`view-${viewName}`);
    if (target) target.classList.add("active");

    document.querySelectorAll(".nav-pill").forEach((btn) => {
      btn.classList.toggle("active", btn.getAttribute("data-view") === viewName);
    });

    // Close mobile drawer
    const nav = document.getElementById("main-nav");
    const toggle = document.getElementById("mobile-menu-toggle");
    nav.classList.remove("open");
    toggle.setAttribute("aria-expanded", "false");

    if (viewName === "progress") renderProgressDashboard();
    if (viewName === "reference") renderLeaderboard();
    if (viewName === "tenses") renderMateriCardsGrid();

    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  // =========================================================================
  // 60FPS ARC CARD DECK CAROUSEL (DRAG + WHEEL + SNAP + HOVER LIFT)
  // =========================================================================
  function renderArcDeck() {
    const track = document.getElementById("arc-deck-track");
    const dotsWrap = document.getElementById("deck-dots");
    const profile = getActiveProfile();
    const readSet = new Set(getReadCardIds(profile));

    const cards = GRAMMAR_DATA.deckCards;

    track.innerHTML = cards
      .map((card, i) => {
        const isRead = readSet.has(card.id);
        return `
          <article
            class="arc-card arc-card-${card.theme}"
            data-deck-index="${i}"
            data-card-id="${card.id}"
            role="button"
            tabindex="0"
            aria-label="${escapeHtml(card.title)} — ${escapeHtml(card.badge)}"
          >
            <div class="arc-card-top">
              <span class="arc-card-badge">${escapeHtml(card.badge)}</span>
              ${isRead ? `<span class="arc-read-dot" title="Sudah dibaca">✓</span>` : ""}
            </div>

            <div class="arc-card-mid">
              <h2 class="arc-card-title">${escapeHtml(card.title)}</h2>
              <p class="arc-card-desc">${escapeHtml(card.shortDesc)}</p>
            </div>

            <div class="arc-card-bottom">
              <span class="arc-card-num">${String(i + 1).padStart(2, "0")} / ${String(cards.length).padStart(2, "0")}</span>
              <span class="arc-arrow-circle" aria-hidden="true">→</span>
            </div>
          </article>
        `;
      })
      .join("");

    state.deck.cardEls = Array.from(track.querySelectorAll(".arc-card"));

    // Hover & Click bindings on each deck card
    state.deck.cardEls.forEach((el, idx) => {
      el.addEventListener("mouseenter", () => {
        if (!state.deck.isDragging) {
          state.deck.hoveredIndex = idx;
          el.classList.add("is-hovered");
        }
      });
      el.addEventListener("mouseleave", () => {
        if (state.deck.hoveredIndex === idx) state.deck.hoveredIndex = -1;
        el.classList.remove("is-hovered");
      });
      el.addEventListener("click", () => {
        if (state.deck.pointerMoved) return;
        const dist = Math.abs(idx - state.deck.target);
        if (dist > 0.45) {
          // Clicking an off-center card centers it first; clicking centered card opens modal!
          // Actually let's center it AND open modal immediately for snappy UX
          snapDeckTo(idx);
          openCardModal(idx, el);
        } else {
          openCardModal(idx, el);
        }
      });
      el.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          snapDeckTo(idx);
          openCardModal(idx, el);
        }
      });
    });

    // Pagination dots
    dotsWrap.innerHTML = cards
      .map(
        (card, i) => `
          <button
            type="button"
            class="deck-dot ${Math.round(state.deck.target) === i ? "active" : ""}"
            data-dot-index="${i}"
            aria-label="Go to card ${i + 1}: ${escapeHtml(card.title)}"
          ></button>
        `
      )
      .join("");

    dotsWrap.querySelectorAll(".deck-dot").forEach((dot) => {
      dot.addEventListener("click", () => {
        snapDeckTo(Number(dot.getAttribute("data-dot-index")));
      });
    });

    if (!state.deck.rafId) {
      startDeckPhysicsLoop();
    }
  }

  function updateDeckDots() {
    const activeIdx = Math.round(clamp(state.deck.target, 0, GRAMMAR_DATA.deckCards.length - 1));
    document.querySelectorAll(".deck-dot").forEach((dot, idx) => {
      dot.classList.toggle("active", idx === activeIdx);
    });
  }

  function snapDeckTo(index) {
    const maxIdx = GRAMMAR_DATA.deckCards.length - 1;
    state.deck.target = clamp(Math.round(index), 0, maxIdx);
    updateDeckDots();
  }

  function startDeckPhysicsLoop() {
    const STIFFNESS = 0.14;
    const DAMPING = 0.74;

    function tick() {
      const d = state.deck;
      const isMobile = window.innerWidth < 640;
      const spacing = isMobile ? 174 : window.innerWidth < 1024 ? 215 : 244;
      const arcDrop = isMobile ? 16 : 20;
      const arcAngle = isMobile ? 5.2 : 6.4;

      if (!d.isDragging) {
        const force = (d.target - d.current) * STIFFNESS;
        d.velocity = (d.velocity + force) * DAMPING;
        d.current += d.velocity;
        if (Math.abs(d.target - d.current) < 0.001 && Math.abs(d.velocity) < 0.001) {
          d.current = d.target;
          d.velocity = 0;
        }
      }

      d.cardEls.forEach((el, i) => {
        const offset = i - d.current;
        const absOff = Math.abs(offset);

        const x = offset * spacing;
        const baseArcY = offset * offset * arcDrop;
        const baseRotate = offset * arcAngle;
        const baseScale = Math.max(0.84, 1 - absOff * 0.042);
        const opacity = absOff > 3.6 ? Math.max(0, 1 - (absOff - 3.6) * 1.4) : 1;

        const isHovered = d.hoveredIndex === i && !d.isDragging;
        const finalY = isHovered ? baseArcY - 12 : baseArcY;
        const finalRotate = isHovered ? 0 : baseRotate;
        const finalScale = isHovered ? Math.max(baseScale, 1) * 1.03 : baseScale;
        const zIndex = isHovered ? 60 : Math.max(1, 35 - Math.round(absOff * 6));

        el.style.transform = `translate3d(${x.toFixed(2)}px, ${finalY.toFixed(2)}px, 0) rotate(${finalRotate.toFixed(2)}deg) scale(${finalScale.toFixed(3)})`;
        el.style.zIndex = String(zIndex);
        el.style.opacity = opacity.toFixed(2);
        el.style.pointerEvents = opacity < 0.15 ? "none" : "auto";
      });

      d.rafId = requestAnimationFrame(tick);
    }

    state.deck.rafId = requestAnimationFrame(tick);
  }

  function bindDeckGestures() {
    const viewport = document.getElementById("arc-deck-viewport");
    const maxIdx = GRAMMAR_DATA.deckCards.length - 1;

    viewport.addEventListener("pointerdown", (e) => {
      if (e.button !== 0 && e.pointerType === "mouse") return;
      state.deck.isDragging = true;
      state.deck.pointerMoved = false;
      state.deck.hoveredIndex = -1;
      state.deck.dragStartX = e.clientX;
      state.deck.dragStartVal = state.deck.current;
      state.deck.lastPointerX = e.clientX;
      state.deck.lastPointerTime = performance.now();
      state.deck.velocity = 0;
      viewport.classList.add("is-dragging");
      state.deck.cardEls.forEach((c) => c.classList.remove("is-hovered"));
    });

    window.addEventListener("pointermove", (e) => {
      if (!state.deck.isDragging) return;
      const dx = e.clientX - state.deck.dragStartX;
      if (Math.abs(dx) > 8) state.deck.pointerMoved = true;

      const isMobile = window.innerWidth < 640;
      const spacing = isMobile ? 174 : 244;
      let nextVal = state.deck.dragStartVal - dx / spacing;

      // Rubber-band edge resistance
      if (nextVal < 0) nextVal *= 0.35;
      if (nextVal > maxIdx) nextVal = maxIdx + (nextVal - maxIdx) * 0.35;

      const now = performance.now();
      const dt = Math.max(8, now - state.deck.lastPointerTime);
      const instantVel = ((state.deck.lastPointerX - e.clientX) / spacing) / (dt / 16.6);
      state.deck.velocity = instantVel * 0.5;
      state.deck.lastPointerX = e.clientX;
      state.deck.lastPointerTime = now;

      state.deck.current = nextVal;
      state.deck.target = clamp(Math.round(nextVal), 0, maxIdx);
      updateDeckDots();
    });

    function endDrag() {
      if (!state.deck.isDragging) return;
      state.deck.isDragging = false;
      viewport.classList.remove("is-dragging");

      // Velocity-assisted snap to nearest card
      const projected = state.deck.current + state.deck.velocity * 2.2;
      snapDeckTo(projected);
      setTimeout(() => {
        state.deck.pointerMoved = false;
      }, 40);
    }

    window.addEventListener("pointerup", endDrag);
    window.addEventListener("pointercancel", endDrag);

    // Horizontal & Vertical Mouse Wheel Scroll on Deck
    viewport.addEventListener(
      "wheel",
      (e) => {
        const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
        if (Math.abs(delta) < 3) return;
        e.preventDefault();

        state.deck.target = clamp(state.deck.target + delta * 0.0042, 0, maxIdx);
        updateDeckDots();

        clearTimeout(state.deck.wheelSnapTimer);
        state.deck.wheelSnapTimer = setTimeout(() => {
          snapDeckTo(state.deck.target);
        }, 120);
      },
      { passive: false }
    );

    // Keyboard Arrows when Deck is focused
    viewport.addEventListener("keydown", (e) => {
      if (e.key === "ArrowLeft") {
        e.preventDefault();
        snapDeckTo(state.deck.target - 1);
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        snapDeckTo(state.deck.target + 1);
      }
    });

    document.getElementById("deck-prev-btn").addEventListener("click", () => {
      snapDeckTo(state.deck.target - 1);
    });
    document.getElementById("deck-next-btn").addEventListener("click", () => {
      snapDeckTo(state.deck.target + 1);
    });
    document.getElementById("open-center-card-btn").addEventListener("click", () => {
      const idx = clamp(Math.round(state.deck.target), 0, maxIdx);
      openCardModal(idx, state.deck.cardEls[idx]);
    });

    // Category Quick-Jump Pills on Home
    document.querySelectorAll("[data-jump-theme]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const theme = btn.getAttribute("data-jump-theme");
        const firstIdx = GRAMMAR_DATA.deckCards.findIndex((c) => c.theme === theme);
        if (firstIdx !== -1) snapDeckTo(firstIdx);
      });
    });
  }

  // =========================================================================
  // SHARED-ELEMENT SMOOTH EXPAND MATERIAL DETAIL MODAL
  // =========================================================================
  function openCardModal(cardIndex, sourceEl) {
    const cards = GRAMMAR_DATA.deckCards;
    const card = cards[cardIndex];
    if (!card) return;

    state.modal.openCardIndex = cardIndex;

    const modal = document.getElementById("card-modal");
    const sheet = document.getElementById("card-modal-sheet");
    const heroBand = document.getElementById("modal-hero-band");
    const badgeEl = document.getElementById("modal-card-badge");

    heroBand.className = `modal-hero-band theme-${card.theme}`;
    badgeEl.textContent = card.badge;
    badgeEl.className =
      card.theme === "coral"
        ? "px-3.5 py-1 rounded-full text-xs font-bold uppercase tracking-widest bg-black/15 text-ink"
        : "px-3.5 py-1 rounded-full text-xs font-bold uppercase tracking-widest bg-white/20 text-white";

    document.getElementById("modal-card-title").textContent = card.title;
    document.getElementById("modal-card-short").textContent = card.shortDesc;
    document.getElementById("modal-card-formula").textContent = card.formula;
    document.getElementById("modal-card-summary").textContent = card.summary;

    document.getElementById("modal-card-points").innerHTML = card.keyPoints
      .map(
        (pt) => `
          <li class="flex items-start gap-2.5">
            <span class="w-5 h-5 rounded-full bg-ink text-white text-[11px] font-bold inline-flex items-center justify-center shrink-0 mt-0.5">✓</span>
            <span>${escapeHtml(pt)}</span>
          </li>
        `
      )
      .join("");

    // Optional Vocabulary Chips
    const chipsWrap = document.getElementById("modal-chips-wrap");
    if (card.chips && card.chips.length) {
      chipsWrap.classList.remove("hidden");
      document.getElementById("modal-card-chips").innerHTML = card.chips
        .map((ch) => `<span class="px-3 py-1.5 rounded-full bg-cream border border-neutral-300 text-xs font-bold text-ink">${escapeHtml(ch)}</span>`)
        .join("");
    } else {
      chipsWrap.classList.add("hidden");
    }

    // Examples
    document.getElementById("modal-card-examples").innerHTML = card.examples
      .map(
        (ex) => `
          <div class="rounded-xl bg-cream/80 p-3.5 border-l-4 border-cardBlue">
            <p class="font-medium text-ink text-sm">"${escapeHtml(ex.en)}"</p>
            <span class="text-xs text-neutral-500">${escapeHtml(ex.note)}</span>
          </div>
        `
      )
      .join("");

    // Interactive 8 Parts of Speech table inside Card 01
    const posWrap = document.getElementById("modal-pos-interactive");
    if (card.interactiveType === "pos-explorer") {
      posWrap.classList.remove("hidden");
      document.getElementById("modal-pos-list").innerHTML = GRAMMAR_DATA.partsOfSpeech
        .map(
          (p) => `
            <div class="p-3 rounded-xl bg-cream border border-neutral-200">
              <div class="flex items-center justify-between mb-1">
                <strong class="font-heading font-extrabold text-sm text-cardBlue">${p.number}. ${escapeHtml(p.name)}</strong>
                <span class="text-[11px] font-bold text-neutral-500">${escapeHtml(p.examples.slice(0, 3).join(", "))}</span>
              </div>
              <p class="text-xs text-neutral-600">${escapeHtml(p.job)}</p>
            </div>
          `
        )
        .join("");
    } else {
      posWrap.classList.add("hidden");
    }

    updateModalReadButton();

    // Shared-Element FLIP-inspired entrance from source card
    const alreadyOpen = !modal.classList.contains("hidden");
    modal.classList.remove("hidden");
    document.body.classList.add("modal-open");

    if (!alreadyOpen) {
      let startDx = 0;
      let startDy = 24;
      let startScale = 0.88;

      if (sourceEl) {
        const rect = sourceEl.getBoundingClientRect();
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;
        startDx = clamp((cx - window.innerWidth / 2) * 0.35, -180, 180);
        startDy = clamp((cy - window.innerHeight / 2) * 0.35, -120, 120);
        startScale = 0.84;
      }

      sheet.style.transition = "none";
      sheet.style.opacity = "0";
      sheet.style.transform = `translate3d(${startDx}px, ${startDy}px, 0) scale(${startScale})`;
      void sheet.offsetWidth;

      sheet.style.transition = "";
      requestAnimationFrame(() => {
        modal.classList.add("is-open");
        sheet.style.opacity = "1";
        sheet.style.transform = "translate3d(0, 0, 0) scale(1)";
      });
    }
  }

  function closeCardModal() {
    const modal = document.getElementById("card-modal");
    const sheet = document.getElementById("card-modal-sheet");
    if (modal.classList.contains("hidden")) return;

    modal.classList.remove("is-open");
    sheet.style.opacity = "0";
    sheet.style.transform = "translate3d(0, 20px, 0) scale(0.92)";
    document.body.classList.remove("modal-open");

    setTimeout(() => {
      modal.classList.add("hidden");
      state.modal.openCardIndex = -1;
    }, 240);
  }

  function updateModalReadButton() {
    const card = GRAMMAR_DATA.deckCards[state.modal.openCardIndex];
    if (!card) return;
    const profile = getActiveProfile();
    const isRead = getReadCardIds(profile).includes(card.id);
    const btn = document.getElementById("modal-mark-read-btn");

    if (isRead) {
      btn.textContent = "✓ Sudah Dibaca (Klik untuk Batal)";
      btn.className = "px-6 py-3 rounded-full bg-ink text-white font-heading font-bold text-xs uppercase tracking-wider shadow-md hover:scale-105 transition";
    } else {
      btn.textContent = "✓ Tandai Sudah Dibaca";
      btn.className = "px-6 py-3 rounded-full bg-navProgress text-white font-heading font-bold text-xs uppercase tracking-wider shadow-md hover:scale-105 transition";
    }
  }

  function toggleCurrentCardRead() {
    const card = GRAMMAR_DATA.deckCards[state.modal.openCardIndex];
    if (!card) return;

    updateActiveProfile((profile) => {
      if (!Array.isArray(profile.readCards)) profile.readCards = [];
      const idx = profile.readCards.indexOf(card.id);
      if (idx === -1) profile.readCards.push(card.id);
      else profile.readCards.splice(idx, 1);
    });

    updateModalReadButton();
    syncUserUI();
    renderArcDeck();
    renderMateriCardsGrid();
    renderProgressDashboard();
  }

  // =========================================================================
  // TENSES / MATERI VIEW: NOUN-TO-TENSE BUILDER & 9-CARD GALLERY
  // =========================================================================
  function renderTenseBuilder() {
    const { subjects, verbs, tenses } = GRAMMAR_DATA.tenseBuilder;

    const subjWrap = document.getElementById("builder-subjects");
    subjWrap.innerHTML = subjects
      .map(
        (s) => `
          <button type="button" class="choice-pill ${s.id === state.builder.subjectId ? "active" : ""}" data-subject="${s.id}">
            ${escapeHtml(s.label)}
          </button>
        `
      )
      .join("");

    const verbWrap = document.getElementById("builder-verbs");
    verbWrap.innerHTML = verbs
      .map(
        (v) => `
          <button type="button" class="choice-pill ${v.id === state.builder.verbId ? "active" : ""}" data-verb="${v.id}">
            ${escapeHtml(v.label)}
          </button>
        `
      )
      .join("");

    const tenseWrap = document.getElementById("builder-tenses");
    tenseWrap.innerHTML = tenses
      .map(
        (t) => `
          <button type="button" class="choice-pill ${t.id === state.builder.tenseId ? "active" : ""}" data-tense="${t.id}">
            ${escapeHtml(t.name)}
          </button>
        `
      )
      .join("");

    subjWrap.querySelectorAll(".choice-pill").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.builder.subjectId = btn.getAttribute("data-subject");
        renderTenseBuilder();
      });
    });

    verbWrap.querySelectorAll(".choice-pill").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.builder.verbId = btn.getAttribute("data-verb");
        renderTenseBuilder();
      });
    });

    tenseWrap.querySelectorAll(".choice-pill").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.builder.tenseId = btn.getAttribute("data-tense");
        renderTenseBuilder();
      });
    });

    updateTenseStage();
  }

  function updateTenseStage() {
    const { subjects, verbs, tenses } = GRAMMAR_DATA.tenseBuilder;
    const subj = subjects.find((s) => s.id === state.builder.subjectId) || subjects[0];
    const verb = verbs.find((v) => v.id === state.builder.verbId) || verbs[0];
    const tense = tenses.find((t) => t.id === state.builder.tenseId) || tenses[0];

    const isSingular = subj.number === "singular";
    let verbPhrase = "";
    let formula = "";
    let stageBgClass = "bg-cardMaroon text-white";

    if (tense.id === "present") {
      verbPhrase = isSingular ? verb.presentSingular : verb.presentPlural;
      formula = isSingular ? tense.formulaSingular : tense.formulaPlural;
      stageBgClass = "bg-cardMaroon text-white";
    } else if (tense.id === "continuous") {
      verbPhrase = `${isSingular ? "is" : "are"} ${verb.continuous}`;
      formula = isSingular ? tense.formulaSingular : tense.formulaPlural;
      stageBgClass = "bg-cardMaroon text-white";
    } else if (tense.id === "past") {
      verbPhrase = verb.past;
      formula = tense.formulaSingular;
      stageBgClass = "bg-cardBlue text-white";
    } else {
      verbPhrase = `will ${verb.future}`;
      formula = tense.formulaSingular;
      stageBgClass = "bg-cardCoral text-ink";
    }

    const stageCard = document.getElementById("builder-stage-card");
    stageCard.className = `lg:col-span-6 rounded-[22px] p-7 sm:p-9 flex flex-col justify-between gap-6 shadow-xl transition-colors duration-300 ${stageBgClass}`;

    document.getElementById("stage-noun-tag").textContent = subj.nounType.toUpperCase();
    document.getElementById("stage-tense-tag").textContent = tense.name.toUpperCase();
    document.getElementById("stage-sentence").innerHTML = `
      <span class="stage-subject">${escapeHtml(subj.label)}</span>
      <span class="stage-verb">${escapeHtml(verbPhrase)}</span>
      ${escapeHtml(verb.object)} ${escapeHtml(verb.timeMarkers[tense.id])}.
    `;
    document.getElementById("stage-formula").textContent = formula;
    document.getElementById("stage-explanation").textContent = `${subj.note} ${tense.name}: ${tense.usage}`;
  }

  function renderMateriCardsGrid() {
    const grid = document.getElementById("materi-cards-grid");
    const profile = getActiveProfile();
    const readSet = new Set(getReadCardIds(profile));

    grid.innerHTML = GRAMMAR_DATA.deckCards
      .map((card, i) => {
        const isRead = readSet.has(card.id);
        const bgClass =
          card.theme === "blue"
            ? "bg-cardBlue text-white"
            : card.theme === "coral"
            ? "bg-cardCoral text-ink"
            : "bg-cardMaroon text-white";
        const badgeClass =
          card.theme === "coral"
            ? "bg-black/15 text-ink"
            : "bg-white/20 text-white";

        return `
          <article class="materi-grid-card ${bgClass}" data-grid-card="${i}" role="button" tabindex="0">
            <div class="flex items-center justify-between gap-2 mb-4">
              <span class="px-3 py-1 rounded-full text-[10.5px] font-bold uppercase tracking-wider ${badgeClass}">${escapeHtml(card.badge)}</span>
              ${isRead ? `<span class="px-2.5 py-0.5 rounded-full bg-navProgress text-white text-[10px] font-bold">✓ Dibaca</span>` : ""}
            </div>
            <div class="mb-4">
              <h3 class="font-heading font-extrabold text-xl tracking-[-0.02em] mb-1.5">${escapeHtml(card.title)}</h3>
              <p class="text-xs leading-relaxed opacity-85">${escapeHtml(card.shortDesc)}</p>
            </div>
            <div class="flex items-center justify-between text-xs font-heading font-bold">
              <span class="opacity-75">Buka Detail Materi</span>
              <span class="w-8 h-8 rounded-full ${badgeClass} inline-flex items-center justify-center">→</span>
            </div>
          </article>
        `;
      })
      .join("");

    grid.querySelectorAll("[data-grid-card]").forEach((el) => {
      el.addEventListener("click", () => {
        openCardModal(Number(el.getAttribute("data-grid-card")), el);
      });
    });
  }

  // =========================================================================
  // QUIZ ENGINE: INSTANT GREEN/RED FEEDBACK + HIDDEN AUDIO SCRIPT + CONFETTI
  // =========================================================================
  function pickNonRepeating(pool, count, avoidIds, rng) {
    const avoidSet = new Set(avoidIds || []);
    const fresh = seededShuffle(pool.filter((q) => !avoidSet.has(q.id)), rng);
    const seen = seededShuffle(pool.filter((q) => avoidSet.has(q.id)), rng);
    return [...fresh, ...seen].slice(0, count);
  }

  function generateQuizSession() {
    stopSpeech();
    const profile = getActiveProfile();
    const nameKey = profile ? profile.key : "guest";
    const seedStr = `${nameKey}|${Date.now()}|${Math.random()}`;
    const seed = hashString(seedStr);
    const rng = mulberry32(seed);
    const avoidIds = (profile && profile.lastQuestionIds) || [];

    const selectedReading = pickNonRepeating(GRAMMAR_DATA.readingPool, 5, avoidIds, rng).map((q) => ({
      ...q,
      part: "reading",
      shuffledOptions: seededShuffle(q.options, rng)
    }));

    const selectedListening = pickNonRepeating(GRAMMAR_DATA.listeningPool, 5, avoidIds, rng).map((q) => ({
      ...q,
      part: "listening",
      shuffledOptions: seededShuffle(q.options, rng)
    }));

    const shortCode = (nameKey.replace(/[^a-z]/g, "").slice(0, 4) || "STD").toUpperCase();
    const numCode = String((seed % 9000) + 1000);

    state.quiz = {
      sessionId: `ADM-${shortCode}-${numCode}`,
      seed,
      readingQuestions: selectedReading,
      listeningQuestions: selectedListening,
      answers: {},
      submitted: false,
      audioPlaysUsed: 0,
      maxAudioPlays: 3,
      speechRate: state.quiz.speechRate || 1.0,
      isSpeaking: false
    };

    renderQuizUI();
  }

  function renderQuizUI() {
    document.getElementById("quiz-session-id").textContent = state.quiz.sessionId;
    document.getElementById("reading-passage-title").textContent = GRAMMAR_DATA.readingPassage.title;
    document.getElementById("reading-passage-text").textContent = GRAMMAR_DATA.readingPassage.text;

    document.getElementById("quiz-result-banner").classList.add("hidden");
    document.getElementById("unlocked-transcript").classList.add("hidden");
    document.getElementById("transcript-title").textContent = "";
    document.getElementById("transcript-text").textContent = "";
    document.getElementById("quiz-submit-bar").classList.remove("hidden");
    document.getElementById("quiz-validation-msg").textContent =
      "Jawab seluruh 10 soal, lalu klik Selesaikan untuk menyimpan skor & membuka transkrip Listening!";

    updateAudioUI();
    renderQuestionGroup("reading-questions-container", state.quiz.readingQuestions, 1);
    renderQuestionGroup("listening-questions-container", state.quiz.listeningQuestions, 6);
    updateQuizProgress();
  }

  function renderQuestionGroup(containerId, questions, startNumber) {
    const container = document.getElementById(containerId);
    const letters = ["A", "B", "C", "D"];

    container.innerHTML = questions
      .map((q, idx) => {
        const qNum = startNumber + idx;
        const chosen = state.quiz.answers[q.id];
        const isAnswered = Boolean(chosen);
        const isCorrect = isAnswered && chosen === q.answer;

        let cardClass = "quiz-q-card";
        if (isAnswered) cardClass += isCorrect ? " state-correct" : " state-wrong";

        const optionsHtml = q.shuffledOptions
          .map((opt, oIdx) => {
            let optClass = "quiz-opt-btn";
            if (isAnswered) {
              if (opt === q.answer) optClass += " opt-correct";
              else if (opt === chosen && opt !== q.answer) optClass += " opt-wrong";
              else optClass += " opt-dim";
            }
            return `
              <button
                type="button"
                class="${optClass}"
                data-qid="${q.id}"
                data-option="${escapeHtml(opt)}"
                ${isAnswered ? "disabled" : ""}
              >
                <span class="quiz-opt-letter">${letters[oIdx]}</span>
                <span>${escapeHtml(opt)}</span>
              </button>
            `;
          })
          .join("");

        const feedbackBox = isAnswered
          ? `
            <div class="mt-4 p-3.5 rounded-xl text-sm ${
              isCorrect
                ? "bg-navProgress/10 text-navProgress border border-navProgress/30"
                : "bg-navHome/10 text-navHome border border-navHome/30"
            }">
              <strong class="font-heading">${
                isCorrect ? "✓ Tepat sekali!" : `✗ Kurang tepat — Jawaban benar: ${escapeHtml(q.answer)}`
              }</strong>
              <p class="text-ink/85 mt-1 text-xs sm:text-sm">${escapeHtml(q.explanation)}</p>
            </div>
          `
          : "";

        return `
          <article class="${cardClass}" id="card-${q.id}">
            <div class="flex items-center justify-between gap-2 mb-3">
              <span class="font-heading font-extrabold text-xs uppercase tracking-wider text-navQuiz">Soal ${String(qNum).padStart(2, "0")}</span>
              <span class="px-3 py-1 rounded-full bg-cream text-[11px] font-bold text-neutral-600">${escapeHtml(q.category)}</span>
            </div>
            <h3 class="font-heading font-bold text-base sm:text-lg tracking-[-0.015em] text-ink mb-4">${escapeHtml(q.question)}</h3>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">${optionsHtml}</div>
            ${feedbackBox}
          </article>
        `;
      })
      .join("");

    container.querySelectorAll(".quiz-opt-btn:not(:disabled)").forEach((btn) => {
      btn.addEventListener("click", () => {
        const qid = btn.getAttribute("data-qid");
        if (state.quiz.answers[qid]) return;
        state.quiz.answers[qid] = btn.getAttribute("data-option");

        // Re-render only the relevant group for instant green/red feedback + explanation
        const isReading = state.quiz.readingQuestions.some((item) => item.id === qid);
        if (isReading) renderQuestionGroup("reading-questions-container", state.quiz.readingQuestions, 1);
        else renderQuestionGroup("listening-questions-container", state.quiz.listeningQuestions, 6);

        updateQuizProgress();
      });
    });
  }

  function updateQuizProgress() {
    const allQuestions = [...state.quiz.readingQuestions, ...state.quiz.listeningQuestions];
    const answeredCount = Object.keys(state.quiz.answers).length;
    const correctCount = allQuestions.filter((q) => state.quiz.answers[q.id] === q.answer).length;

    document.getElementById("quiz-progress-count").textContent = `${answeredCount} / 10`;
    document.getElementById("quiz-live-score").textContent = `${correctCount} Benar`;
    document.getElementById("quiz-progress-fill").style.width = `${(answeredCount / 10) * 100}%`;

    if (answeredCount === 10 && !state.quiz.submitted) {
      document.getElementById("quiz-validation-msg").textContent =
        "✓ Semua 10 soal sudah terjawab! Klik tombol hijau untuk menyimpan skor & membuka transkrip Listening.";
    }
  }

  function submitQuiz() {
    if (state.quiz.submitted) return;
    const allQuestions = [...state.quiz.readingQuestions, ...state.quiz.listeningQuestions];
    const unanswered = allQuestions.filter((q) => !state.quiz.answers[q.id]);

    if (unanswered.length > 0) {
      document.getElementById("quiz-validation-msg").textContent =
        `Masih ada ${unanswered.length} soal yang belum dijawab. Lengkapi dulu ya!`;
      const firstMissing = document.getElementById(`card-${unanswered[0].id}`);
      if (firstMissing) firstMissing.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }

    stopSpeech();
    state.quiz.submitted = true;

    let readingScore = 0;
    let listeningScore = 0;
    const categoryStats = {
      "Parts of Speech": { correct: 0, total: 0 },
      "Common Nouns": { correct: 0, total: 0 },
      "Proper Nouns": { correct: 0, total: 0 },
      "Collective Nouns": { correct: 0, total: 0 }
    };

    allQuestions.forEach((q) => {
      const isRight = state.quiz.answers[q.id] === q.answer;
      if (q.part === "reading" && isRight) readingScore++;
      if (q.part === "listening" && isRight) listeningScore++;

      if (!categoryStats[q.category]) categoryStats[q.category] = { correct: 0, total: 0 };
      categoryStats[q.category].total++;
      if (isRight) categoryStats[q.category].correct++;
    });

    const totalScore = readingScore + listeningScore;
    const pct = Math.round((totalScore / 10) * 100);
    const status = pct >= 80 ? "Excellent" : pct >= 60 ? "Proficient" : "Needs Practice";

    updateActiveProfile((profile) => {
      profile.sessions.unshift({
        sessionId: state.quiz.sessionId,
        date: new Date().toISOString(),
        totalScore,
        readingScore,
        listeningScore,
        percentage: pct,
        status,
        categoryStats
      });
      profile.lastQuestionIds = allQuestions.map((q) => q.id);
    });

    const profile = getActiveProfile();
    const studentName = profile ? profile.displayName : "Student";

    document.getElementById("quiz-score-headline").textContent = `${totalScore} / 10 (${pct}%)`;
    document.getElementById("quiz-score-message").textContent =
      pct >= 80
        ? `Luar biasa, ${studentName}! Penguasaan tata bahasamu sangat kuat.`
        : pct >= 60
        ? `Bagus sekali, ${studentName}! Cek pembahasan di bawah untuk meningkatkan skor ke 100%.`
        : `Tetap semangat, ${studentName}! Buka kembali kartu materi di Home dan pelajari transkrip Listening yang kini sudah terbuka.`;

    document.getElementById("quiz-reading-score").textContent = `${readingScore} / 5`;
    document.getElementById("quiz-listening-score").textContent = `${listeningScore} / 5`;
    document.getElementById("quiz-result-banner").classList.remove("hidden");
    document.getElementById("quiz-submit-bar").classList.add("hidden");

    // Unlock Listening Transcript after finishing exam
    document.getElementById("transcript-title").textContent = GRAMMAR_DATA.listeningScript.title;
    document.getElementById("transcript-text").textContent = GRAMMAR_DATA.listeningScript.text;
    document.getElementById("unlocked-transcript").classList.remove("hidden");

    updateAudioUI();
    renderProgressDashboard();
    launchConfetti();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  // =========================================================================
  // 60FPS CONFETTI CELEBRATION ON QUIZ COMPLETION
  // =========================================================================
  function launchConfetti() {
    const canvas = document.getElementById("confetti-canvas");
    const ctx = canvas.getContext("2d");
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const palette = ["#4361EE", "#F46A38", "#8E1B3A", "#1E8449", "#E65100", "#7D3C98", "#FACC15"];
    const pieces = Array.from({ length: 130 }, () => ({
      x: Math.random() * canvas.width,
      y: -20 - Math.random() * canvas.height * 0.4,
      w: 7 + Math.random() * 6,
      h: 4 + Math.random() * 5,
      color: palette[Math.floor(Math.random() * palette.length)],
      vx: (Math.random() - 0.5) * 5,
      vy: 2.5 + Math.random() * 4.5,
      angle: Math.random() * Math.PI * 2,
      spin: (Math.random() - 0.5) * 0.22
    }));

    let frames = 0;
    function draw() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      pieces.forEach((p) => {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.08;
        p.angle += p.spin;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.angle);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        ctx.restore();
      });
      frames++;
      if (frames < 170) requestAnimationFrame(draw);
      else ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
    requestAnimationFrame(draw);
  }

  // =========================================================================
  // WEB SPEECH API LISTENING AUDIO PLAYER
  // =========================================================================
  function getBestEnglishVoice() {
    if (!("speechSynthesis" in window)) return null;
    const voices = window.speechSynthesis.getVoices();
    if (!voices || !voices.length) return null;
    return (
      voices.find((v) => /en-GB|en-US/i.test(v.lang) && /natural|google|samantha|aria|jenny|daniel/i.test(v.name)) ||
      voices.find((v) => /^en(-|_)/i.test(v.lang)) ||
      voices[0]
    );
  }

  function updateAudioUI() {
    const playBtn = document.getElementById("audio-play-btn");
    const stopBtn = document.getElementById("audio-stop-btn");
    const icon = document.getElementById("audio-btn-icon");
    const label = document.getElementById("audio-btn-label");
    const counter = document.getElementById("audio-plays-count");
    const wave = document.getElementById("soundwave");
    const statusMsg = document.getElementById("audio-status-msg");

    const limitReached = !state.quiz.submitted && state.quiz.audioPlaysUsed >= state.quiz.maxAudioPlays;

    counter.textContent = state.quiz.submitted
      ? `${state.quiz.audioPlaysUsed} (Unlocked)`
      : `${state.quiz.audioPlaysUsed} / ${state.quiz.maxAudioPlays}`;

    wave.classList.toggle("playing", state.quiz.isSpeaking);
    stopBtn.disabled = !state.quiz.isSpeaking;

    if (state.quiz.isSpeaking) {
      icon.textContent = "❚❚";
      label.textContent = "Playing Audio...";
      playBtn.disabled = true;
      statusMsg.textContent = `Speaking at ${state.quiz.speechRate === 0.85 ? "0.85× Slow" : "1.0× Normal"} speed...`;
    } else if (limitReached) {
      icon.textContent = "✓";
      label.textContent = "3/3 Plays Used";
      playBtn.disabled = true;
      statusMsg.textContent = "Batas 3× putar ujian tercapai. Selesaikan kuis untuk membuka transkrip & putar ulang bebas.";
    } else {
      icon.textContent = state.quiz.audioPlaysUsed > 0 ? "↻" : "▶";
      label.textContent = state.quiz.audioPlaysUsed > 0 ? "Replay Audio" : "Play Audio";
      playBtn.disabled = false;
      statusMsg.textContent =
        state.quiz.audioPlaysUsed > 0
          ? "Siap diputar ulang."
          : "Siap memutar narasi bahasa Inggris.";
    }
  }

  function playListeningAudio() {
    if (!("speechSynthesis" in window)) {
      document.getElementById("audio-status-msg").textContent =
        "Browser ini belum mendukung Web Speech API. Gunakan Chrome, Edge, atau Safari.";
      return;
    }

    if (!state.quiz.submitted && state.quiz.audioPlaysUsed >= state.quiz.maxAudioPlays) {
      updateAudioUI();
      return;
    }

    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(GRAMMAR_DATA.listeningScript.text);
    const voice = getBestEnglishVoice();
    if (voice) utterance.voice = voice;
    utterance.lang = "en-US";
    utterance.rate = state.quiz.speechRate;
    utterance.pitch = 1.0;

    state.quiz.audioPlaysUsed += 1;
    state.quiz.isSpeaking = true;
    updateAudioUI();

    utterance.onend = () => {
      state.quiz.isSpeaking = false;
      updateAudioUI();
    };
    utterance.onerror = () => {
      state.quiz.isSpeaking = false;
      updateAudioUI();
    };

    window.speechSynthesis.speak(utterance);
  }

  function stopSpeech() {
    if ("speechSynthesis" in window) window.speechSynthesis.cancel();
    state.quiz.isSpeaking = false;
    if (document.getElementById("audio-play-btn")) updateAudioUI();
  }

  // =========================================================================
  // PROGRESS DASHBOARD & PRINTABLE WORKSHEET RESULT SLIP
  // =========================================================================
  function renderProgressDashboard() {
    const profile = getActiveProfile();
    if (!profile) return;

    document.getElementById("report-student-name").textContent = profile.displayName;
    document.getElementById("report-student-meta").textContent = [
      profile.studentClass ? `Class: ${profile.studentClass}` : "At Darul Muttaqien Student",
      `Profile Active Since ${formatDateTime(profile.createdAt)}`
    ].join("  ·  ");

    const sessions = profile.sessions || [];
    const readIds = getReadCardIds(profile);
    const totalCards = GRAMMAR_DATA.deckCards.length;
    const totalSessions = sessions.length;

    const avgScore = totalSessions
      ? Math.round(sessions.reduce((sum, s) => sum + s.percentage, 0) / totalSessions)
      : 0;
    const bestScore = totalSessions ? Math.max(...sessions.map((s) => s.totalScore)) : null;

    const readingTotal = sessions.reduce((sum, s) => sum + s.readingScore, 0);
    const listeningTotal = sessions.reduce((sum, s) => sum + s.listeningScore, 0);
    const readingPct = totalSessions ? Math.round((readingTotal / (totalSessions * 5)) * 100) : 0;
    const listeningPct = totalSessions ? Math.round((listeningTotal / (totalSessions * 5)) * 100) : 0;

    document.getElementById("kpi-modules").textContent = `${readIds.length} / ${totalCards}`;
    document.getElementById("kpi-modules-sub").textContent =
      readIds.length === totalCards
        ? "Semua kartu materi selesai dibaca!"
        : `${totalCards - readIds.length} kartu lagi menanti untuk dibaca`;

    document.getElementById("kpi-average").textContent = `${avgScore}%`;
    document.getElementById("kpi-best").textContent =
      bestScore !== null ? `Skor tertinggi: ${bestScore} / 10` : "Belum ada riwayat kuis";
    document.getElementById("kpi-sessions").textContent = String(totalSessions);
    document.getElementById("kpi-split").textContent = `${readingPct}% / ${listeningPct}%`;

    // Deck Cards Checklist Strip
    const checklist = document.getElementById("progress-cards-checklist");
    checklist.innerHTML = GRAMMAR_DATA.deckCards
      .map((card, i) => {
        const done = readIds.includes(card.id);
        return `
          <button
            type="button"
            data-progress-card="${i}"
            class="px-3.5 py-2 rounded-full text-xs font-bold border transition hover:scale-105 ${
              done
                ? "bg-navProgress text-white border-navProgress shadow-sm"
                : "bg-cream text-neutral-600 border-neutral-300 hover:border-ink"
            }"
          >
            ${done ? "✓ " : "○ "}${escapeHtml(card.title)}
          </button>
        `;
      })
      .join("");

    checklist.querySelectorAll("[data-progress-card]").forEach((btn) => {
      btn.addEventListener("click", () => {
        openCardModal(Number(btn.getAttribute("data-progress-card")), btn);
      });
    });

    // Skill bars
    document.getElementById("bar-reading-pct").textContent = `${readingPct}%`;
    document.getElementById("bar-reading-fill").style.width = `${readingPct}%`;
    document.getElementById("bar-listening-pct").textContent = `${listeningPct}%`;
    document.getElementById("bar-listening-fill").style.width = `${listeningPct}%`;

    // Mastery Breakdown across 4 Pillars
    const topics = ["Parts of Speech", "Common Nouns", "Proper Nouns", "Collective Nouns"];
    const agg = {};
    topics.forEach((t) => (agg[t] = { correct: 0, total: 0 }));

    sessions.forEach((s) => {
      if (!s.categoryStats) return;
      topics.forEach((t) => {
        if (s.categoryStats[t]) {
          agg[t].correct += s.categoryStats[t].correct;
          agg[t].total += s.categoryStats[t].total;
        }
      });
    });

    const barColors = ["bg-cardBlue", "bg-cardCoral", "bg-cardMaroon", "bg-navProgress"];
    document.getElementById("mastery-bars").innerHTML = topics
      .map((t, idx) => {
        const { correct, total } = agg[t];
        const pct = total ? Math.round((correct / total) * 100) : 0;
        const labelRight = total ? `${pct}% (${correct}/${total})` : "Belum ada data";
        return `
          <div>
            <div class="flex justify-between text-sm font-semibold mb-1.5">
              <span>${escapeHtml(t)}</span>
              <strong>${labelRight}</strong>
            </div>
            <div class="h-3 rounded-full bg-cream overflow-hidden">
              <div class="h-full rounded-full ${barColors[idx]} transition-all duration-500" style="width:${pct}%"></div>
            </div>
          </div>
        `;
      })
      .join("");

    const fbEl = document.getElementById("personalized-feedback-text");
    if (!totalSessions) {
      fbEl.textContent = `Halo ${profile.displayName}! Selesaikan sesi Quiz pertamamu untuk mendapatkan analisis kekuatan & rekomendasi materi belajar secara otomatis.`;
    } else {
      const scored = topics
        .filter((t) => agg[t].total > 0)
        .map((t) => ({ name: t, pct: Math.round((agg[t].correct / agg[t].total) * 100) }))
        .sort((a, b) => a.pct - b.pct);
      const weakest = scored[0];
      const strongest = scored[scored.length - 1];
      fbEl.textContent = `${profile.displayName} unggul di kategori ${strongest.name} (${strongest.pct}%). ${
        weakest.pct < 85
          ? `Fokus latihan berikutnya: tinjau kembali kartu ${weakest.name} (${weakest.pct}%) dan asah kecepatan di Noun Sorter.`
          : "Konsistensi sangat baik di seluruh kategori tata bahasa!"
      }`;
    }

    // Attempt History Table
    const tbody = document.getElementById("history-table-body");
    if (!totalSessions) {
      tbody.innerHTML = `
        <tr>
          <td colspan="6" class="text-center text-neutral-500 py-8">
            Belum ada riwayat quiz untuk <strong>${escapeHtml(profile.displayName)}</strong>. Buka menu <strong>QUIZ</strong> untuk mulai!
          </td>
        </tr>
      `;
    } else {
      tbody.innerHTML = sessions
        .map((s) => {
          const pill =
            s.percentage >= 80
              ? "bg-navProgress text-white"
              : s.percentage >= 60
              ? "bg-cardCoral text-ink"
              : "bg-navHome text-white";
          return `
            <tr class="hover:bg-cream/60 transition">
              <td class="py-3.5 px-4">${escapeHtml(formatDateTime(s.date))}</td>
              <td class="py-3.5 px-4 font-heading font-bold">${escapeHtml(s.sessionId)}</td>
              <td class="py-3.5 px-4">${s.readingScore} / 5</td>
              <td class="py-3.5 px-4">${s.listeningScore} / 5</td>
              <td class="py-3.5 px-4 font-bold">${s.totalScore} / 10 (${s.percentage}%)</td>
              <td class="py-3.5 px-4"><span class="px-3 py-1 rounded-full text-[11px] font-bold ${pill}">${escapeHtml(s.status)}</span></td>
            </tr>
          `;
        })
        .join("");
    }

    // Populate Printable Worksheet Slip
    document.getElementById("slip-name").textContent = profile.displayName;
    document.getElementById("slip-class").textContent = profile.studentClass || "General English Class";
    document.getElementById("slip-date").textContent = formatDateTime(new Date().toISOString());
    document.getElementById("slip-sessions").textContent = String(totalSessions);
    document.getElementById("slip-avg").textContent = `${avgScore}%`;
    document.getElementById("slip-reading").textContent = `${readingPct}%`;
    document.getElementById("slip-listening").textContent = `${listeningPct}%`;
    document.getElementById("slip-modules").textContent = `${readIds.length} / ${totalCards}`;

    document.getElementById("slip-mastery-body").innerHTML = topics
      .map((t) => {
        const { correct, total } = agg[t];
        const pct = total ? `${Math.round((correct / total) * 100)}%` : "—";
        return `<tr><td>${escapeHtml(t)}</td><td>${correct} / ${total}</td><td>${pct}</td></tr>`;
      })
      .join("");

    document.getElementById("slip-history-body").innerHTML = !sessions.length
      ? `<tr><td colspan="6">No quiz sessions completed yet.</td></tr>`
      : sessions
          .slice(0, 10)
          .map(
            (s) => `
              <tr>
                <td>${escapeHtml(formatDateTime(s.date))}</td>
                <td>${escapeHtml(s.sessionId)}</td>
                <td>${s.readingScore} / 5</td>
                <td>${s.listeningScore} / 5</td>
                <td>${s.totalScore} / 10 (${s.percentage}%)</td>
                <td>${escapeHtml(s.status)}</td>
              </tr>
            `
          )
          .join("");
  }

  // =========================================================================
  // REFERENCE VIEW: CHEAT-SHEET + SENTENCE LAB + 45s NOUN SORTER MINI-GAME
  // =========================================================================
  function renderReferenceCheatSheets() {
    // 1. Sentence Breakdown Lab
    const tokWrap = document.getElementById("ref-sentence-tokens");
    const inspector = document.getElementById("ref-sentence-inspector");

    function showToken(idx) {
      const tok = GRAMMAR_DATA.sentenceBreakdown[idx];
      tokWrap.querySelectorAll(".ref-token-btn").forEach((b, i) => b.classList.toggle("active", i === idx));
      inspector.innerHTML = `
        <span class="block text-[10px] font-heading font-bold uppercase tracking-widest text-navReference mb-1">${escapeHtml(tok.pos)}</span>
        <p class="text-ink"><strong>"${escapeHtml(tok.word)}"</strong> — ${escapeHtml(tok.explanation)}</p>
      `;
    }

    tokWrap.innerHTML = GRAMMAR_DATA.sentenceBreakdown
      .map((tok, i) => `<button type="button" class="ref-token-btn ${i === 0 ? "active" : ""}" data-tok="${i}">${escapeHtml(tok.word)}</button>`)
      .join("");

    tokWrap.querySelectorAll(".ref-token-btn").forEach((btn) => {
      btn.addEventListener("click", () => showToken(Number(btn.getAttribute("data-tok"))));
    });
    showToken(0);

    // 2. 8 Parts of Speech Accordion
    const acc = document.getElementById("ref-pos-accordion");
    acc.innerHTML = GRAMMAR_DATA.partsOfSpeech
      .map(
        (p, idx) => `
          <div class="py-3">
            <button type="button" class="w-full flex items-center justify-between gap-3 text-left group" data-pos-toggle="${idx}">
              <div class="flex items-center gap-3 min-w-0">
                <span class="w-7 h-7 rounded-full bg-navReference/12 text-navReference font-heading font-extrabold text-xs inline-flex items-center justify-center shrink-0">${p.number}</span>
                <div>
                  <strong class="font-heading font-bold text-sm text-ink group-hover:text-navReference transition">${escapeHtml(p.name)}</strong>
                  <span class="text-xs text-neutral-500 block">${escapeHtml(p.job)}</span>
                </div>
              </div>
              <span class="text-xs font-bold text-navReference shrink-0">${escapeHtml(p.examples.slice(0, 2).join(", "))} +</span>
            </button>
            <div class="pos-acc-body ${idx === 0 ? "" : "hidden"} mt-2.5 ml-10 p-3 rounded-xl bg-cream text-xs text-neutral-700 space-y-1">
              <p><strong>Contoh:</strong> "${escapeHtml(p.sampleSentence)}"</p>
              <p><strong>Tips:</strong> ${escapeHtml(p.tip)}</p>
            </div>
          </div>
        `
      )
      .join("");

    acc.querySelectorAll("[data-pos-toggle]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const body = btn.nextElementSibling;
        const wasHidden = body.classList.contains("hidden");
        acc.querySelectorAll(".pos-acc-body").forEach((b) => b.classList.add("hidden"));
        if (wasHidden) body.classList.remove("hidden");
      });
    });
  }

  // 45-Second Mini-Game Engine
  function setGameMode(mode) {
    if (state.game.running) stopGame(false);
    state.game.mode = mode;
    state.game.timeLeft = 45;
    state.game.score = 0;
    state.game.streak = 0;

    document.querySelectorAll(".mode-tab").forEach((t) => {
      t.classList.toggle("active", t.getAttribute("data-mode") === mode);
    });

    document.getElementById("game-overlay").classList.remove("hidden");
    document.getElementById("sorter-play-area").classList.add("hidden");
    document.getElementById("collective-play-area").classList.add("hidden");
    document.getElementById("start-game-btn").querySelector("span").textContent = "Start 45s Challenge";

    if (mode === "sorter") {
      document.getElementById("game-overlay-kicker").textContent = "45-SECOND SPEED BREAK";
      document.getElementById("game-overlay-title").textContent = "Noun Sorter Sprint";
      document.getElementById("game-overlay-desc").innerHTML =
        "Seret kartu, klik tombol bin, atau tekan keyboard <strong>1</strong> (Common), <strong>2</strong> (Proper), <strong>3</strong> (Collective) selama 45 detik!";
    } else {
      document.getElementById("game-overlay-kicker").textContent = "45-SECOND COLLECTIVE MATCH";
      document.getElementById("game-overlay-title").textContent = "Collective Noun Match";
      document.getElementById("game-overlay-desc").innerHTML =
        "Pasangkan collective noun (<em>flock, swarm, crew, regiment</em>) dengan kelompok yang tepat menggunakan klik atau tombol <strong>1–4</strong>!";
    }
    updateGameHUD();
  }

  function updateGameHUD() {
    document.getElementById("game-timer").textContent = `${state.game.timeLeft}s`;
    document.getElementById("game-score").textContent = String(state.game.score);
    document.getElementById("game-streak").textContent = `${state.game.streak}×`;
    document.getElementById("game-timer-bar").style.width = `${(state.game.timeLeft / 45) * 100}%`;
  }

  function startGame() {
    stopGame(false);
    state.game.running = true;
    state.game.timeLeft = 45;
    state.game.score = 0;
    state.game.streak = 0;

    const rng = mulberry32(Date.now());
    state.game.deck =
      state.game.mode === "sorter"
        ? seededShuffle(GRAMMAR_DATA.gameWords, rng)
        : seededShuffle(GRAMMAR_DATA.collectiveMatches, rng);

    document.getElementById("game-overlay").classList.add("hidden");
    document.getElementById("game-feedback").textContent = "";
    document.getElementById("collective-feedback").textContent = "";

    if (state.game.mode === "sorter") {
      document.getElementById("sorter-play-area").classList.remove("hidden");
      document.getElementById("collective-play-area").classList.add("hidden");
    } else {
      document.getElementById("collective-play-area").classList.remove("hidden");
      document.getElementById("sorter-play-area").classList.add("hidden");
    }

    nextGameCard();
    updateGameHUD();

    state.game.timerId = setInterval(() => {
      state.game.timeLeft -= 1;
      updateGameHUD();
      if (state.game.timeLeft <= 0) stopGame(true);
    }, 1000);
  }

  function nextGameCard() {
    if (!state.game.deck.length) {
      const rng = mulberry32(Date.now() + state.game.score);
      state.game.deck =
        state.game.mode === "sorter"
          ? seededShuffle(GRAMMAR_DATA.gameWords, rng)
          : seededShuffle(GRAMMAR_DATA.collectiveMatches, rng);
    }

    state.game.currentItem = state.game.deck.pop();

    if (state.game.mode === "sorter") {
      const card = document.getElementById("active-word-card");
      card.style.animation = "none";
      void card.offsetWidth;
      card.style.animation = "";
      document.getElementById("active-word-text").textContent = state.game.currentItem.word;
    } else {
      const item = state.game.currentItem;
      document.getElementById("collective-prompt-word").textContent = `a ${item.collective} of ...`;
      const rng = mulberry32(Date.now() + state.game.score * 17);
      const choices = seededShuffle([item.match, ...item.distractors], rng);
      state.game.collectiveChoices = choices;

      const wrap = document.getElementById("collective-options");
      wrap.innerHTML = choices
        .map(
          (ch, idx) => `
            <button type="button" class="px-4 py-4 rounded-2xl bg-white border-2 border-neutral-200 hover:border-navReference hover:text-navReference font-heading font-bold text-sm transition" data-choice="${escapeHtml(ch)}">
              ${idx + 1}. ${escapeHtml(ch)}
            </button>
          `
        )
        .join("");

      wrap.querySelectorAll("[data-choice]").forEach((btn) => {
        btn.addEventListener("click", () => handleCollectiveChoice(btn.getAttribute("data-choice")));
      });
    }
  }

  function handleSorterChoice(binType) {
    if (!state.game.running || state.game.mode !== "sorter" || !state.game.currentItem) return;
    const item = state.game.currentItem;
    const fb = document.getElementById("game-feedback");

    if (item.type === binType) {
      state.game.streak += 1;
      const pts = 10 + Math.min(state.game.streak - 1, 5) * 5;
      state.game.score += pts;
      fb.className = "text-center text-sm font-bold min-h-[24px] text-navProgress";
      fb.textContent = `✓ +${pts} pts — "${item.word}" adalah ${item.type.toUpperCase()} (${item.hint})`;
    } else {
      state.game.streak = 0;
      fb.className = "text-center text-sm font-bold min-h-[24px] text-navHome";
      fb.textContent = `✗ "${item.word}" termasuk ${item.type.toUpperCase()} — ${item.hint}`;
    }

    updateGameHUD();
    nextGameCard();
  }

  function handleCollectiveChoice(choice) {
    if (!state.game.running || state.game.mode !== "collective" || !state.game.currentItem) return;
    const item = state.game.currentItem;
    const fb = document.getElementById("collective-feedback");

    if (choice === item.match) {
      state.game.streak += 1;
      const pts = 15 + Math.min(state.game.streak - 1, 5) * 5;
      state.game.score += pts;
      fb.className = "text-center text-sm font-bold min-h-[24px] text-navProgress";
      fb.textContent = `✓ +${pts} pts — a ${item.collective} of ${item.match}!`;
    } else {
      state.game.streak = 0;
      fb.className = "text-center text-sm font-bold min-h-[24px] text-navHome";
      fb.textContent = `✗ Jawaban tepat: a ${item.collective} of ${item.match}.`;
    }

    updateGameHUD();
    nextGameCard();
  }

  function stopGame(completedNaturally) {
    if (state.game.timerId) {
      clearInterval(state.game.timerId);
      state.game.timerId = null;
    }
    state.game.running = false;

    if (completedNaturally) {
      const profile = getActiveProfile();
      const playerName = profile ? profile.displayName : "Student";
      const modeLabel = state.game.mode === "sorter" ? "Noun Sorter" : "Collective Match";

      if (state.game.score > 0) {
        const lb = loadLeaderboard();
        lb.push({
          name: playerName,
          score: state.game.score,
          mode: modeLabel,
          date: new Date().toISOString()
        });
        lb.sort((a, b) => b.score - a.score);
        saveLeaderboard(lb.slice(0, 12));
        renderLeaderboard();
      }

      document.getElementById("sorter-play-area").classList.add("hidden");
      document.getElementById("collective-play-area").classList.add("hidden");
      document.getElementById("game-overlay").classList.remove("hidden");
      document.getElementById("game-overlay-kicker").textContent = "WAKTU HABIS!";
      document.getElementById("game-overlay-title").textContent = `${state.game.score} Poin!`;
      document.getElementById("game-overlay-desc").textContent =
        `Hebat, ${playerName}! Skor ${modeLabel} kamu otomatis tercatat di Leaderboard.`;
      document.getElementById("start-game-btn").querySelector("span").textContent = "Main Lagi (45s)";
    }
  }

  function renderLeaderboard() {
    const lb = loadLeaderboard();
    const wrap = document.getElementById("leaderboard-list");

    if (!lb.length) {
      wrap.innerHTML = `<p class="text-xs text-neutral-500">Belum ada skor. Mainkan sprint 45 detik untuk meraih Peringkat #1!</p>`;
      return;
    }

    wrap.innerHTML = lb
      .slice(0, 8)
      .map(
        (entry, i) => `
          <div class="flex items-center justify-between px-3.5 py-2.5 rounded-xl border ${
            i === 0 ? "bg-cardCoral/15 border-cardCoral" : "bg-cream/60 border-neutral-200"
          } text-xs">
            <div class="flex items-center gap-2.5">
              <span class="font-heading font-extrabold text-navReference">#${i + 1}</span>
              <div>
                <strong class="block text-ink">${escapeHtml(entry.name)}</strong>
                <span class="text-[10px] text-neutral-500">${escapeHtml(entry.mode)}</span>
              </div>
            </div>
            <strong class="font-heading font-extrabold text-sm text-ink">${entry.score} pts</strong>
          </div>
        `
      )
      .join("");
  }

  // =========================================================================
  // GLOBAL EVENT BINDINGS & INIT
  // =========================================================================
  function bindEvents() {
    // Student Login Form
    document.getElementById("login-form").addEventListener("submit", (e) => {
      e.preventDefault();
      const nameVal = document.getElementById("student-name-input").value.trim();
      const classVal = document.getElementById("student-class-input").value.trim();
      const errEl = document.getElementById("name-error");
      if (nameVal.length < 2) {
        errEl.textContent = "Masukkan nama lengkapmu (minimal 2 huruf).";
        document.getElementById("student-name-input").focus();
        return;
      }
      errEl.textContent = "";
      loginStudent(nameVal, classVal);
    });

    document.getElementById("switch-user-btn").addEventListener("click", openEntryGate);

    // Pill Navbar & Quick Links
    document.querySelectorAll(".nav-pill").forEach((btn) => {
      btn.addEventListener("click", () => switchView(btn.getAttribute("data-view")));
    });
    document.querySelectorAll("[data-goto]").forEach((btn) => {
      btn.addEventListener("click", () => switchView(btn.getAttribute("data-goto")));
    });
    document.querySelector("[data-nav='home']").addEventListener("click", (e) => {
      e.preventDefault();
      switchView("home");
    });

    // Mobile Menu Toggle
    const mobileToggle = document.getElementById("mobile-menu-toggle");
    mobileToggle.addEventListener("click", () => {
      const nav = document.getElementById("main-nav");
      const expanded = nav.classList.toggle("open");
      mobileToggle.setAttribute("aria-expanded", String(expanded));
    });

    // Material Detail Modal Controls
    document.getElementById("close-modal-btn").addEventListener("click", closeCardModal);
    document.getElementById("card-modal-backdrop").addEventListener("click", closeCardModal);
    document.getElementById("modal-mark-read-btn").addEventListener("click", toggleCurrentCardRead);

    document.getElementById("modal-prev-card").addEventListener("click", () => {
      const prev = (state.modal.openCardIndex - 1 + GRAMMAR_DATA.deckCards.length) % GRAMMAR_DATA.deckCards.length;
      snapDeckTo(prev);
      openCardModal(prev);
    });

    document.getElementById("modal-next-card").addEventListener("click", () => {
      const next = (state.modal.openCardIndex + 1) % GRAMMAR_DATA.deckCards.length;
      snapDeckTo(next);
      openCardModal(next);
    });

    window.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && state.modal.openCardIndex !== -1) closeCardModal();
    });

    // Quiz Controls
    document.getElementById("new-quiz-btn").addEventListener("click", generateQuizSession);
    document.getElementById("retake-quiz-btn").addEventListener("click", generateQuizSession);
    document.getElementById("submit-quiz-btn").addEventListener("click", submitQuiz);

    // Listening Audio Controls
    document.getElementById("audio-play-btn").addEventListener("click", playListeningAudio);
    document.getElementById("audio-stop-btn").addEventListener("click", stopSpeech);
    document.querySelectorAll(".speed-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.quiz.speechRate = parseFloat(btn.getAttribute("data-rate"));
        document.querySelectorAll(".speed-btn").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        if (state.quiz.isSpeaking) {
          stopSpeech();
          document.getElementById("audio-status-msg").textContent =
            `Kecepatan diubah ke ${state.quiz.speechRate === 0.85 ? "0.85× Slow" : "1.0× Normal"}. Klik Replay Audio.`;
        }
      });
    });

    if ("speechSynthesis" in window) {
      window.speechSynthesis.onvoiceschanged = () => getBestEnglishVoice();
    }

    // Print Official Result Slip
    document.getElementById("print-slip-btn").addEventListener("click", () => {
      renderProgressDashboard();
      window.print();
    });

    // Reference Mini-Game Controls
    document.querySelectorAll(".mode-tab").forEach((tab) => {
      tab.addEventListener("click", () => setGameMode(tab.getAttribute("data-mode")));
    });
    document.getElementById("start-game-btn").addEventListener("click", startGame);

    document.querySelectorAll(".sort-bin-card").forEach((bin) => {
      bin.addEventListener("click", () => handleSorterChoice(bin.getAttribute("data-bin")));
      bin.addEventListener("dragover", (e) => {
        e.preventDefault();
        bin.classList.add("drag-over");
      });
      bin.addEventListener("dragleave", () => bin.classList.remove("drag-over"));
      bin.addEventListener("drop", (e) => {
        e.preventDefault();
        bin.classList.remove("drag-over");
        handleSorterChoice(bin.getAttribute("data-bin"));
      });
    });

    const wordCard = document.getElementById("active-word-card");
    wordCard.addEventListener("dragstart", (e) => {
      e.dataTransfer.setData("text/plain", state.game.currentItem ? state.game.currentItem.word : "");
    });

    // Keyboard shortcuts for Reference Mini-Game
    window.addEventListener("keydown", (e) => {
      if (state.currentView !== "reference" || !state.game.running) return;
      if (state.game.mode === "sorter") {
        if (e.key === "1") handleSorterChoice("common");
        else if (e.key === "2") handleSorterChoice("proper");
        else if (e.key === "3") handleSorterChoice("collective");
      } else if (state.game.mode === "collective") {
        const idx = Number(e.key) - 1;
        if (idx >= 0 && idx < state.game.collectiveChoices.length) {
          handleCollectiveChoice(state.game.collectiveChoices[idx]);
        }
      }
    });

    bindDeckGestures();
  }

  function init() {
    renderTenseBuilder();
    renderReferenceCheatSheets();
    bindEvents();

    const savedKey = localStorage.getItem(STORAGE_ACTIVE);
    const profiles = loadProfiles();

    if (savedKey && profiles[savedKey]) {
      state.currentUserKey = savedKey;
      closeEntryGate();
      syncUserUI();
      renderArcDeck();
      renderMateriCardsGrid();
      generateQuizSession();
      renderProgressDashboard();
      renderLeaderboard();
    } else {
      renderArcDeck();
      openEntryGate();
    }
  }

  document.addEventListener("DOMContentLoaded", init);
})();
