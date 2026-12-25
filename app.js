/**
 * Pro-filer (027) — Hero Falling Typography, Editable Content & Scroll-Controlled Film
 */
(() => {
  "use strict";

  const STORAGE_KEY = "jiyeon_profiler_portfolio_content_v2";
  const DEFAULT_CONTENT = structuredClone(window.PORTFOLIO_CONTENT);

  // Merge saved user edits (if any) over default content.js
  function loadContent() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return structuredClone(DEFAULT_CONTENT);
      const saved = JSON.parse(raw);
      return deepMerge(structuredClone(DEFAULT_CONTENT), saved);
    } catch {
      return structuredClone(DEFAULT_CONTENT);
    }
  }

  function deepMerge(target, source) {
    if (!source || typeof source !== "object") return target;
    for (const key of Object.keys(source)) {
      if (
        source[key] &&
        typeof source[key] === "object" &&
        !Array.isArray(source[key]) &&
        target[key] &&
        typeof target[key] === "object"
      ) {
        deepMerge(target[key], source[key]);
      } else {
        target[key] = source[key];
      }
    }
    return target;
  }

  function getByPath(obj, path) {
    return path.split(".").reduce((acc, part) => (acc != null ? acc[part] : undefined), obj);
  }

  function setByPath(obj, path, value) {
    const parts = path.split(".");
    let cur = obj;
    for (let i = 0; i < parts.length - 1; i++) {
      if (cur[parts[i]] == null) cur[parts[i]] = {};
      cur = cur[parts[i]];
    }
    cur[parts[parts.length - 1]] = value;
  }

  let content = loadContent();
  // Always use the latest mastered film sequence asset path regardless of older cached localStorage text edits
  if (content.film && DEFAULT_CONTENT.film) {
    content.film.framePathPattern = DEFAULT_CONTENT.film.framePathPattern;
  }

  // DOM References
  const siteHeader = document.getElementById("site-header");
  const runway = document.getElementById("hero-runway");
  const stickyStage = document.getElementById("sticky-stage");
  const heroLayer = document.getElementById("hero-layer");
  const heroPlateStage = document.getElementById("hero-plate-stage");
  const heroLogoOverlay = document.getElementById("hero-logo-overlay");
  const folderTabs = Array.from(document.querySelectorAll(".folder-tab"));
  const filmLayer = document.getElementById("film-layer");
  const glassStudioBackdrop = filmLayer ? filmLayer.querySelector(".glass-studio-backdrop") : null;
  const glassDossierStage = document.getElementById("glass-dossier-stage");
  const glassStack3d = document.getElementById("glass-stack-3d");
  const glassSheets = Array.from(document.querySelectorAll(".glass-sheet"));
  const glassCordSvg = document.getElementById("glass-cord-svg");
  const glassCordPath = document.getElementById("glass-cord-path");
  const dropSpeedLines = document.getElementById("drop-speed-lines");
  const charmImpactFloor = document.getElementById("charm-impact-floor");
  const charmImpactShadow = document.getElementById("charm-impact-shadow");
  const charmImpactRing = document.getElementById("charm-impact-ring");
  const glassCharmWrap = document.getElementById("glass-charm-wrap");
  const glassBridgePane = document.getElementById("glass-bridge-pane");
  const crimeLayer = document.getElementById("crime-layer");
  const crimeStageBox = document.getElementById("crime-stage-box");
  const crimeCycloramaWall = document.getElementById("crime-cyclorama-wall");
  const crimeFloorPlane = document.getElementById("crime-floor-plane");
  const crimeMarkerWrap = document.getElementById("crime-marker-wrap");
  const crimeImpactRipple = document.getElementById("crime-impact-ripple");
  const crimeCharmStage = document.getElementById("crime-charm-stage");
  const crimeCharmMain = document.getElementById("crime-charm-main");
  const crimeGlassShardTl = document.getElementById("crime-glass-shard-tl");
  const crimeGlassShardBr = document.getElementById("crime-glass-shard-br");
  const crimeTape1 = document.getElementById("crime-tape-1");
  const crimeTape2 = document.getElementById("crime-tape-2");
  const trackBox1 = document.getElementById("track-box-1");
  const trackBox2 = document.getElementById("track-box-2");
  const trackCoords1 = document.getElementById("track-coords-1");
  const trackCoords2 = document.getElementById("track-coords-2");
  const scrollCue = document.getElementById("scroll-cue");
  const heroScrollArrow = document.getElementById("hero-scroll-arrow");
  const filmHud = document.getElementById("film-hud");
  const hudFill = document.getElementById("hud-fill");
  const hudTime = document.getElementById("hud-time");
  const preloadBar = document.getElementById("preload-bar");
  const preloadFill = document.getElementById("preload-fill");
  const selfProfilingGrid = document.getElementById("self-profiling-grid");
  const whaFolders = document.getElementById("wha-folders");
  const jsRows = document.getElementById("js-rows");
  const chaptersList = document.getElementById("chapters-list");
  const horizontalLayer = document.getElementById("horizontal-layer");
  const horizontalTrack = document.getElementById("horizontal-track");
  const introHeading = document.getElementById("intro-heading");
  const introNote = document.getElementById("intro-note");
  const profilingRaysSvg = document.getElementById("profiling-rays-svg");
  const horizontalHud = document.getElementById("horizontal-hud");
  const hHudFill = document.getElementById("h-hud-fill");
  const wallEvidenceLayer = document.getElementById("wall-evidence-layer");
  const wallKoLines = Array.from(document.querySelectorAll(".wall-ko-line"));
  const evidenceStageBox = document.getElementById("evidence-stage-box");
  const evidenceStringsSvg = document.getElementById("evidence-strings-svg");
  const zoomInLayer = document.getElementById("zoom-in-layer");
  const zoomInStageBox = document.getElementById("zoom-in-stage-box");
  const performanceSection = document.getElementById("performance");
  const performanceIframe = document.getElementById("performance-dashboard-iframe");
  const seniorSlide = document.getElementById("junior-senior");
  const seniorRedBg = document.getElementById("senior-red-bg");
  const fallingPaperCard = document.getElementById("falling-paper-card");
  const fpKo = document.getElementById("fp-ko");
  const fpEn = document.getElementById("fp-en");
  const backToTopBtn = document.getElementById("back-to-top");

  const btnEditToggle = document.getElementById("btn-edit-toggle");
  const btnEditLabel = document.getElementById("btn-edit-label");
  const editorActions = document.getElementById("editor-actions");
  const btnExportConfig = document.getElementById("btn-export-config");
  const btnResetText = document.getElementById("btn-reset-text");
  const toastEl = document.getElementById("toast");
  const magnifierCursor = document.getElementById("magnifier-cursor");

  // ------------------------------------------------------------------------
  // 1. Render Editable Content & Sync Chapters
  // ------------------------------------------------------------------------
  function renderContentToDOM() {
    document.title = content.meta.pageTitle;

    document.querySelectorAll(".editable-field[data-path]").forEach((el) => {
      const val = getByPath(content, el.dataset.path);
      if (typeof val === "string") {
        el.textContent = val;
      }
    });

    document.querySelectorAll("[data-mirror]").forEach((el) => {
      const val = getByPath(content, el.dataset.mirror);
      if (typeof val === "string") {
        el.textContent = val;
      }
    });

    renderSelfProfiling();
    renderWhyHowArchive();
    renderJuniorSenior();
    renderChapters();
  }

  function renderJuniorSenior() {
    if (!jsRows || !content.juniorSenior || !Array.isArray(content.juniorSenior.rows)) return;
    jsRows.innerHTML = "";

    content.juniorSenior.rows.forEach((row, idx) => {
      const wrap = document.createElement("div");
      wrap.className = "js-row";

      wrap.innerHTML = `
        <div class="js-cat editable-field" data-path="juniorSenior.rows.${idx}.category"></div>
        <article class="js-card js-card-junior">
          <p class="js-card-ko editable-field" data-path="juniorSenior.rows.${idx}.juniorKo"></p>
          <p class="js-card-en editable-field" data-path="juniorSenior.rows.${idx}.juniorEn"></p>
        </article>
        <div class="js-arrow-cell" aria-hidden="true">
          <svg class="js-arrow-svg" viewBox="0 0 180 56" fill="none" xmlns="http://www.w3.org/2000/svg">
            <line x1="2" y1="28" x2="178" y2="28" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" />
            <path d="M 150 3 C 150 17 163 28 178 28" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" />
            <path d="M 150 53 C 150 39 163 28 178 28" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" />
          </svg>
        </div>
        <article class="js-card js-card-senior">
          <p class="js-card-ko editable-field" data-path="juniorSenior.rows.${idx}.seniorKo"></p>
          <p class="js-card-en editable-field" data-path="juniorSenior.rows.${idx}.seniorEn"></p>
        </article>
      `;

      wrap.querySelector(".js-cat").textContent = row.category;
      wrap.querySelector(".js-card-junior .js-card-ko").textContent = row.juniorKo;
      wrap.querySelector(".js-card-junior .js-card-en").textContent = row.juniorEn;

      const seniorKoEl = wrap.querySelector(".js-card-senior .js-card-ko");
      if (row.seniorHighlight && row.seniorKo.includes(row.seniorHighlight)) {
        const parts = row.seniorKo.split(row.seniorHighlight);
        seniorKoEl.textContent = "";
        seniorKoEl.appendChild(document.createTextNode(parts[0]));
        const mark = document.createElement("span");
        mark.className = "js-red-highlight";
        mark.textContent = row.seniorHighlight;
        seniorKoEl.appendChild(mark);
        if (parts[1]) {
          seniorKoEl.appendChild(document.createTextNode(parts[1]));
        }
      } else {
        seniorKoEl.textContent = row.seniorKo;
      }

      wrap.querySelector(".js-card-senior .js-card-en").textContent = row.seniorEn;
      jsRows.appendChild(wrap);
    });

    if (isEditing) {
      applyEditableAttributes(true);
    }
  }

  function renderWhyHowArchive() {
    if (!whaFolders || !content.whyHowArchive || !Array.isArray(content.whyHowArchive.cards)) return;
    whaFolders.innerHTML = "";

    content.whyHowArchive.cards.forEach((card, idx) => {
      const hasHover = Boolean(card.hoverState);
      const article = document.createElement("article");
      article.className =
        "wha-folder-card" +
        (card.accent === "burgundy" ? " is-burgundy" : "") +
        (hasHover ? " has-hover-reveal" : "");
      if (hasHover) {
        article.tabIndex = 0;
      }

      const hoverMarkup = hasHover
        ? `
          <div class="wha-card-face wha-card-hover" aria-hidden="true">
            <span class="wha-hover-index editable-field" data-path="whyHowArchive.cards.${idx}.hoverState.index"></span>
            <p class="wha-card-ko wha-hover-ko editable-field" data-path="whyHowArchive.cards.${idx}.hoverState.koLines"></p>
            <p class="wha-card-en wha-hover-en editable-field" data-path="whyHowArchive.cards.${idx}.hoverState.enLines"></p>
          </div>
        `
        : "";

      const orbitChars = "Coming Soon · Coming Soon · Coming Soon · ";
      const orbitStep = (360 / orbitChars.length).toFixed(4);
      const orbitMarkup = hasHover
        ? `
          <div class="wha-orbit-ring" style="--orbit-step: ${orbitStep}deg;" aria-hidden="true">
            <div class="wha-orbit-spinner">
              ${Array.from(orbitChars)
                .map((ch, ci) => `<span class="wha-orbit-char" style="--i: ${ci};">${ch === " " ? "&nbsp;" : ch}</span>`)
                .join("")}
            </div>
          </div>
        `
        : "";

      article.innerHTML = `
        <div class="wha-folder-plane">
          <svg class="wha-folder-outline" viewBox="0 0 280 410" preserveAspectRatio="none" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
            <path
              class="wha-folder-shape"
              d="M 1 32 L 16 4 Q 18 1 22 1 L 106 1 Q 110 1 112 5 L 122 29 Q 123.5 32 127 32 L 273 32 Q 279 32 279 38 L 279 403 Q 279 409 273 409 L 7 409 Q 1 409 1 403 Z"
              stroke="currentColor"
              stroke-width="1.15"
              vector-effect="non-scaling-stroke"
            />
          </svg>
          <h3 class="wha-card-title editable-field" data-path="whyHowArchive.cards.${idx}.title"></h3>
          <div class="wha-card-body-stack">
            <div class="wha-card-face wha-card-default">
              <svg class="wha-card-arrow" viewBox="0 0 46 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
                <line x1="1" y1="12" x2="44.5" y2="12" stroke="currentColor" stroke-width="1.25" stroke-linecap="round" />
                <path d="M 33 2 C 33 7.8 38.2 12 44.5 12" stroke="currentColor" stroke-width="1.25" stroke-linecap="round" />
                <path d="M 33 22 C 33 16.2 38.2 12 44.5 12" stroke="currentColor" stroke-width="1.25" stroke-linecap="round" />
              </svg>
              <p class="wha-card-ko editable-field" data-path="whyHowArchive.cards.${idx}.koLines"></p>
              <p class="wha-card-en editable-field" data-path="whyHowArchive.cards.${idx}.enLines"></p>
            </div>
            ${hoverMarkup}
          </div>
        </div>
        ${orbitMarkup}
      `;

      article.querySelector(".wha-card-title").textContent = card.title;
      article.querySelector(".wha-card-default .wha-card-ko").textContent = card.koLines;
      article.querySelector(".wha-card-default .wha-card-en").textContent = card.enLines;

      if (hasHover) {
        article.querySelector(".wha-hover-index").textContent = card.hoverState.index;
        article.querySelector(".wha-hover-ko").textContent = card.hoverState.koLines;
        article.querySelector(".wha-hover-en").textContent = card.hoverState.enLines;

        // Touch tap toggle support on mobile/tablet
        article.addEventListener("click", () => {
          if (isEditing) return;
          if (window.matchMedia("(hover: none)").matches) {
            article.classList.toggle("is-touched");
          }
        });
      }

      whaFolders.appendChild(article);
    });

    if (isEditing) {
      applyEditableAttributes(true);
    }
  }

  function renderSelfProfiling() {
    if (!selfProfilingGrid || !Array.isArray(content.selfProfiling)) return;
    selfProfilingGrid.innerHTML = "";

    content.selfProfiling.forEach((item, idx) => {
      const card = document.createElement("article");
      card.className = "profile-card";

      card.innerHTML = `
        <div class="profile-card-copy">
          <h3 class="profile-card-title editable-field" data-path="selfProfiling.${idx}.title"></h3>
          <p class="profile-card-body editable-field" data-path="selfProfiling.${idx}.body"></p>
        </div>
        <img
          src="${item.avatar}"
          alt=""
          class="profile-card-avatar"
          width="240"
          height="240"
          loading="lazy"
          decoding="async"
          aria-hidden="true"
        />
      `;

      card.querySelector(".profile-card-title").textContent = item.title;
      card.querySelector(".profile-card-body").textContent = item.body;
      selfProfilingGrid.appendChild(card);
    });

    if (isEditing) {
      applyEditableAttributes(true);
    }
  }

  function renderChapters() {
    if (!chaptersList) return;
    chaptersList.innerHTML = "";

    content.chapters.forEach((chapter, idx) => {
      const matchingTab = content.hero.tabs.find((t) => t.id === chapter.tabId);
      const tabIndex = content.hero.tabs.findIndex((t) => t.id === chapter.tabId);
      const titleText = matchingTab ? matchingTab.label : chapter.id;

      const article = document.createElement("article");
      article.className = "chapter-card";
      article.id = chapter.id;

      article.innerHTML = `
        <div class="chapter-top-meta">
          <span class="chapter-num">${chapter.index}</span>
          <span class="chapter-file-tag">FILE ${chapter.index}</span>
        </div>
        <h3 class="chapter-title editable-field" data-path="hero.tabs.${tabIndex}.label"></h3>
        <div class="chapter-body">
          <p class="chapter-subtitle editable-field" data-path="chapters.${idx}.subtitleKo"></p>
          <p class="chapter-summary editable-field" data-path="chapters.${idx}.summary"></p>
        </div>
      `;

      article.querySelector(".chapter-title").textContent = titleText;
      article.querySelector(".chapter-subtitle").textContent = chapter.subtitleKo;
      article.querySelector(".chapter-summary").textContent = chapter.summary;

      chaptersList.appendChild(article);
    });

    if (isEditing) {
      applyEditableAttributes(true);
    }
  }

  // ------------------------------------------------------------------------
  // 2. Live Text Edit Mode (5 Tab Words & Header editable anytime)
  // ------------------------------------------------------------------------
  let isEditing = false;
  let toastTimer = null;

  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add("is-open");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("is-open"), 2400);
  }

  function persistContent() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(content));
    } catch {
      // Ignore storage quota issues
    }
  }

  function handleEditableInput(e) {
    const el = e.currentTarget;
    const path = el.dataset.path;
    if (!path) return;

    const newText = el.textContent.replace(/\r?\n/g, " ");
    setByPath(content, path, newText);
    persistContent();

    document.querySelectorAll(`.editable-field[data-path="${path}"]`).forEach((other) => {
      if (other !== el) other.textContent = newText;
    });
    document.querySelectorAll(`[data-mirror="${path}"]`).forEach((mirror) => {
      mirror.textContent = newText;
    });

    measureTabFallMetrics();
  }

  function handleEditableKeydown(e) {
    if (e.key === "Enter") {
      e.preventDefault();
      e.currentTarget.blur();
    }
  }

  function applyEditableAttributes(enable) {
    document.querySelectorAll(".editable-field[data-path]").forEach((el) => {
      el.contentEditable = enable ? "true" : "false";
      el.spellcheck = false;
      el.removeEventListener("input", handleEditableInput);
      el.removeEventListener("keydown", handleEditableKeydown);
      if (enable) {
        el.addEventListener("input", handleEditableInput);
        el.addEventListener("keydown", handleEditableKeydown);
      }
    });
  }

  function setEditMode(nextState) {
    isEditing = nextState;
    document.body.classList.toggle("is-editing", isEditing);
    btnEditToggle.setAttribute("aria-pressed", String(isEditing));
    btnEditLabel.textContent = isEditing ? "Done Editing" : "Edit Text";
    editorActions.hidden = !isEditing;
    applyEditableAttributes(isEditing);

    if (isEditing) {
      const vNow = verticalDist > 0 ? clamp01(window.scrollY / verticalDist) : 0;
      if (window.scrollY > 10 && vNow < 0.78) {
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
      updateVisuals(currentScrollPx);
      syncMagnifierVisibility();
      showToast("편집 모드 활성화 — 텍스트를 클릭해 바로 수정하세요.");
    } else {
      measureTabFallMetrics();
      updateRunwayLayout();
      updateVisuals(currentScrollPx);
      syncMagnifierVisibility();
      showToast("텍스트 변경사항이 저장되었습니다.");
    }
  }

  btnEditToggle.addEventListener("click", () => setEditMode(!isEditing));

  function scrollToChapterById(chapterId) {
    const targetCard = document.getElementById(chapterId);
    if (targetCard) {
      targetCard.scrollIntoView({ behavior: "smooth", block: "start" });
      return;
    }
    if (chapterId === "performance" && runway) {
      const runwayTop = runway.getBoundingClientRect().top + window.scrollY;
      const targetY = runwayTop + verticalDist + horizontalDist + dropDist + stringDist + zoomDist;
      window.scrollTo({ top: Math.round(targetY), behavior: "smooth" });
    }
  }

  folderTabs.forEach((tab) => {
    tab.addEventListener("click", (e) => {
      if (isEditing) {
        e.preventDefault();
        return;
      }
      const href = tab.getAttribute("href") || "";
      if (href.startsWith("#")) {
        e.preventDefault();
        scrollToChapterById(href.slice(1));
      }
    });
  });

  document.querySelectorAll(".evidence-hotspot").forEach((link) => {
    link.addEventListener("click", (e) => {
      if (isEditing) {
        e.preventDefault();
        return;
      }
      const href = link.getAttribute("href") || "";
      if (href.startsWith("#")) {
        e.preventDefault();
        scrollToChapterById(href.slice(1));
      }
    });
  });

  btnExportConfig.addEventListener("click", () => {
    const fileStr =
      "/**\n" +
      " * 편집 가능한 포트폴리오 텍스트 설정 (Editable Content Config)\n" +
      " */\n" +
      "window.PORTFOLIO_CONTENT = " +
      JSON.stringify(content, null, 2) +
      ";\n";

    const blob = new Blob([fileStr], { type: "application/javascript;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "content.js";
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(fileStr).catch(() => {});
    }
    showToast("수정된 content.js 파일을 다운로드했습니다.");
  });

  btnResetText.addEventListener("click", () => {
    localStorage.removeItem(STORAGE_KEY);
    content = structuredClone(DEFAULT_CONTENT);
    renderContentToDOM();
    measureTabFallMetrics();
    updateRunwayLayout();
    updateVisuals(currentScrollPx);
    showToast("모든 텍스트가 원본으로 복원되었습니다.");
  });

  window.addEventListener("keydown", (e) => {
    if (e.key.toLowerCase() === "e" && !e.metaKey && !e.ctrlKey && !e.altKey) {
      const active = document.activeElement;
      if (active && (active.isContentEditable || active.tagName === "INPUT" || active.tagName === "TEXTAREA")) {
        return;
      }
      setEditMode(!isEditing);
    } else if (e.key === "Escape" && isEditing) {
      setEditMode(false);
    }
  });

  if (backToTopBtn) {
    backToTopBtn.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  if (heroScrollArrow) {
    heroScrollArrow.addEventListener("click", () => {
      window.scrollTo({ top: Math.round(window.innerHeight * 0.42), behavior: "smooth" });
    });
  }

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // ------------------------------------------------------------------------
  // 3. Fast Gravity Drop Off-Screen for the 5 Editable Tab Words
  //    Order: 0=Q&A, 1=Future Vision, 2=Role Expansion, 3=Proactive, 4=Performance
  //    Triggered immediately on the first scroll down right over the live video!
  // ------------------------------------------------------------------------
  const TAB_FALL_CONFIG = [
    { delay: 0.080, dur: 0.44, driftXRatio: -0.028, rotate: -16.5 }, // Q&A (highest)
    { delay: 0.060, dur: 0.41, driftXRatio:  0.020, rotate:  14.8 }, // Future Vision
    { delay: 0.040, dur: 0.38, driftXRatio: -0.022, rotate: -12.6 }, // Role Expansion
    { delay: 0.020, dur: 0.35, driftXRatio:  0.024, rotate:  17.4 }, // Proactive
    { delay: 0.000, dur: 0.32, driftXRatio: -0.016, rotate: -11.8 }  // Performance (lowest -> drops first)
  ];

  function measureTabFallMetrics() {
    if (!stickyStage || !heroPlateStage) return;

    const stageRect = stickyStage.getBoundingClientRect();
    const plateRect = heroPlateStage.getBoundingClientRect();
    const exitClearance = Math.max(100, stageRect.height * 0.16);

    folderTabs.forEach((tab, idx) => {
      const cfg = TAB_FALL_CONFIG[idx] || TAB_FALL_CONFIG[0];
      const restTopInStage = (plateRect.top - stageRect.top) + tab.offsetTop;
      const dropY = Math.max(240, (stageRect.height - restTopInStage) + tab.offsetHeight + exitClearance);
      const driftX = plateRect.width * cfg.driftXRatio;

      tab.style.setProperty("--fall-x", `${driftX.toFixed(1)}px`);
      tab.style.setProperty("--fall-y", `${dropY.toFixed(1)}px`);
      tab.style.setProperty("--fall-rot", `${reducedMotion ? 0 : cfg.rotate}deg`);
      tab.style.setProperty("--fall-delay", `${reducedMotion ? 0 : cfg.delay}s`);
      tab.style.setProperty("--fall-dur", `${reducedMotion ? 0.2 : cfg.dur}s`);
    });
  }

  // ------------------------------------------------------------------------
  // 4. Interactive 3D Translucent Burgundy-Tinted Frosted Glass Dossier Engine
  //    Cord snap -> 3D layered glass fan-out -> Silver charm bridge to Crime Scene
  // ------------------------------------------------------------------------
  if (preloadBar) {
    preloadBar.classList.add("is-done");
  }

  let heroGlassInteractive = true;

  function updateGlassDossier(u, vProg) {
    if (!glassDossierStage || !glassSheets.length) return;

    heroGlassInteractive = vProg < 0.42 && !isEditing;

    const px = reducedMotion ? 0 : pointerOffset.cx;
    const py = reducedMotion ? 0 : pointerOffset.cy;

    // ----------------------------------------------------------------------
    // WINAID BEAT 1 (vProg: 0.000 -> 0.145): Vertical Whip-Pan Rush Down
    // Elastic cord snaps & whips left; 6 frosted burgundy glass folders fan briefly
    // then accelerate violently UPWARD with vertical motion blur as camera tracks down!
    // ----------------------------------------------------------------------
    if (glassCordPath && glassCordSvg) {
      const cordT = smoothstep(0.0, 0.115, vProg);
      const whip = cordT * cordT;
      const x0 = 316 - whip * 300;
      const y0 = 86 + cordT * 95;
      const c1x = 314 - cordT * 480;
      const c1y = 310 - Math.sin(cordT * Math.PI) * 125;
      const c2x = 310 - cordT * 330;
      const c2y = 610 + cordT * 75;
      const x1 = 308 - whip * 145;
      const y1 = 905 + cordT * 45;
      glassCordPath.setAttribute(
        "d",
        `M ${x0.toFixed(1)} ${y0.toFixed(1)} C ${c1x.toFixed(1)} ${c1y.toFixed(1)}, ${c2x.toFixed(1)} ${c2y.toFixed(1)}, ${x1.toFixed(1)} ${y1.toFixed(1)}`
      );
      glassCordSvg.style.opacity = (1 - smoothstep(0.065, 0.125, vProg)).toFixed(4);
    }

    const fanT = reducedMotion ? (vProg > 0.02 ? 1 : 0) : easeInOutCubic(clamp01((vProg - 0.008) / 0.125));
    const whipRaw = clamp01((vProg - 0.025) / 0.145);
    const whipUp = reducedMotion ? whipRaw : Math.pow(whipRaw, 2.05);

    const mouseRotY = px * (3.2 * (1 - whipUp));
    const mouseRotX = -py * (2.2 * (1 - whipUp));

    if (glassStack3d) {
      const stackShiftX = (-3.0 * fanT).toFixed(2);
      const stackShiftY = (-1.8 * fanT - 118 * whipUp).toFixed(2);
      const whipBlur = reducedMotion ? 0 : Math.sin(whipRaw * Math.PI) * 12;
      glassStack3d.style.transform = `translate3d(${stackShiftX}cqw, ${stackShiftY}cqw, 0)`;
      glassStack3d.style.filter = whipBlur > 0.12 ? `blur(${whipBlur.toFixed(1)}px)` : "none";
    }

    glassSheets.forEach((sheet, idx) => {
      const rel = idx - 2.5;
      const restZ = idx * 8;
      const restX = px * (idx * 0.16);
      const restY = py * (idx * 0.12);

      const fanX = (rel * 5.2 + idx * 0.8) * fanT;
      const fanY = (rel * -2.2 - 2.0) * fanT - idx * 5.5 * whipUp;
      const fanZ = rel * 48 * fanT - whipUp * 85;
      const rotY = (-18 - idx * 1.9) * fanT + mouseRotY * (0.65 + idx * 0.12);
      const rotX = (7 + idx * 1.0) * fanT + mouseRotX * (0.65 + idx * 0.12);
      const rotZ = (-3.8 + rel * 1.6) * fanT;

      const sheetOpacity = 1 - smoothstep(0.55, 0.98, whipRaw);
      sheet.style.opacity = sheetOpacity.toFixed(4);
      sheet.style.transform =
        `translate3d(${(restX + fanX).toFixed(2)}cqw, ${(restY + fanY).toFixed(2)}cqw, ${(restZ + fanZ).toFixed(1)}px) ` +
        `rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg) rotateZ(${rotZ.toFixed(2)}deg)`;

      const sheenX = -12 + vProg * 95 + idx * 4.5 + px * 11;
      const sheenY = py * 7 - fanT * 6;
      sheet.style.setProperty("--sheen-x", `${sheenX.toFixed(1)}%`);
      sheet.style.setProperty("--sheen-y", `${sheenY.toFixed(1)}%`);
    });

    // Vertical gravity speed streaks briefly flash during Whip-Pan (0.04 -> 0.20) & Floor Slam (0.31 -> 0.38)
    if (dropSpeedLines) {
      const whipStreak = Math.sin(clamp01((vProg - 0.035) / 0.165) * Math.PI) * 0.72;
      const slamStreak = Math.sin(clamp01((vProg - 0.305) / 0.085) * Math.PI) * 0.86;
      const streakOp = reducedMotion ? 0 : Math.max(whipStreak, slamStreak);
      dropSpeedLines.style.opacity = streakOp.toFixed(4);
      dropSpeedLines.style.transform = `translate3d(0, ${(-vProg * 145).toFixed(2)}%, 0)`;
    }

    if (glassStudioBackdrop) {
      // Fade out Hero studio backdrop cleanly as Eye-Level Cyclorama & Obsidian Floor emerge underneath (0.270 -> 0.335)
      glassStudioBackdrop.style.opacity = (1 - smoothstep(0.270, 0.335, vProg)).toFixed(4);
    }

    if (charmImpactFloor) {
      charmImpactFloor.style.opacity = "0";
    }
    if (glassBridgePane) {
      glassBridgePane.style.opacity = "0";
    }

    // ----------------------------------------------------------------------
    // WINAID BEAT 2 (vProg: 0.08 -> 0.305): Mid-Air Center Tracking Slow-Mo Beat (drop_1 & drop_2)
    // WINAID BEAT 3 (vProg: 0.305 -> 0.385): Eye-Level Floor Slam + Vertical Impact Motion Blur (drop_3)
    // Exact 1:1 handoff to #crime-charm-stage on the 3D obsidian floor plane right at impact (0.375)!
    // ----------------------------------------------------------------------
    if (glassCharmWrap) {
      // Glide from Hero rest (22.35%, 83.84%) -> Mid-Air Center Tracking (50.0%, 49.0%), scale 1.0 -> 2.55x
      const centerT = reducedMotion ? (vProg > 0.06 ? 1 : 0) : easeInOutCubic(clamp01((vProg - 0.03) / 0.18));
      // Mid-air slow float & horizontal landing spin (0.16 -> 0.305)
      const hoverT = clamp01((vProg - 0.16) / 0.145);
      // High-speed Eye-Level Floor Slam (0.305 -> 0.380): accelerates down onto the low floor horizon (rotateX 0 -> 76deg)
      const slamRaw = clamp01((vProg - 0.305) / 0.075);
      const slamEase = reducedMotion ? slamRaw : Math.pow(slamRaw, 2.25);

      const xPos = 27.65 * centerT + px * (0.9 * (1 - centerT));
      const yMidAir = -19.6 * centerT + Math.sin(hoverT * Math.PI) * -1.4;
      // Floor plane sits at eye-level (+14cqw downward offset from stage center) during impact!
      const ySlamDrop = 14.0 * slamEase;
      const yPos = yMidAir + ySlamDrop + py * (0.7 * (1 - centerT));

      // Front-on during entire Beat 1 & Beat 2 (rotX = 0deg), then pitches rapidly flat onto floor during Slam (0 -> 76deg)!
      const rotX = reducedMotion ? 0 : 76 * slamEase;
      // Mid-air float spin (drop_1 -> drop_2): +16deg -> -3deg horizontal attitude
      const rotZ = reducedMotion ? -3 : (16 * Math.sin(centerT * Math.PI * 0.65) * (1 - hoverT * 0.85) - 3 * centerT);
      // Scales up to exact 2.55x (= 39.0 / 15.285 matching .crime-charm-stage in Top-View!)
      const charmScale = 1 + 1.55 * centerT - 0.14 * slamEase;

      // Subtle mid-air shimmer + Winaid's crisp vertical impact motion blur right as it slams onto floor (drop_3!)
      const whipBlur = Math.sin(clamp01((vProg - 0.04) / 0.14) * Math.PI) * 1.4;
      const slamBlur = Math.sin(clamp01((vProg - 0.31) / 0.08) * Math.PI) * 5.2;
      const blurPx = reducedMotion ? 0 : Math.max(whipBlur, slamBlur);

      // Clean handoff right at floor impact (0.365 -> 0.382) onto #crime-charm-stage living directly on #crime-floor-plane!
      const charmOpacity = 1 - smoothstep(0.365, 0.382, vProg);

      glassCharmWrap.style.opacity = charmOpacity.toFixed(4);
      glassCharmWrap.style.filter = blurPx > 0.08 ? `blur(${blurPx.toFixed(2)}px)` : "none";
      glassCharmWrap.style.setProperty("--charm-sheen-x", `${(-14 + vProg * 110 + px * 18).toFixed(1)}%`);
      glassCharmWrap.style.setProperty("--charm-sheen-y", `${(py * 14).toFixed(1)}%`);
      glassCharmWrap.style.transform =
        `perspective(1150px) translate3d(${xPos.toFixed(2)}cqw, ${yPos.toFixed(2)}cqw, 0) ` +
        `rotateX(${rotX.toFixed(2)}deg) rotateZ(${rotZ.toFixed(2)}deg) scale(${charmScale.toFixed(4)})`;
    }
  }

  // ------------------------------------------------------------------------
  // 5. Crime Scene Police Line & Forensic Image Tracking Controller
  // ------------------------------------------------------------------------
  const pointerOffset = { tx: 0, ty: 0, cx: 0, cy: 0 };
  let crimeInteractiveActive = false;
  let raysInteractiveActive = false;

  window.addEventListener("pointermove", (e) => {
    if ((!heroGlassInteractive && !crimeInteractiveActive && !raysInteractiveActive) || reducedMotion) return;
    const refEl = (crimeInteractiveActive && crimeStageBox) ? crimeStageBox : stickyStage;
    if (!refEl) return;
    const rect = refEl.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2; // -1..1
    const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2; // -1..1
    pointerOffset.tx = Math.max(-1, Math.min(1, nx));
    pointerOffset.ty = Math.max(-1, Math.min(1, ny));
    if (rafId === null) {
      rafId = requestAnimationFrame(tick);
    }
  }, { passive: true });

  document.addEventListener("pointerleave", () => {
    if (!heroGlassInteractive && !crimeInteractiveActive && !raysInteractiveActive) return;
    pointerOffset.tx = 0;
    pointerOffset.ty = 0;
    if (rafId === null) {
      rafId = requestAnimationFrame(tick);
    }
  });

  function updateTrackBox(boxEl, coordsEl, lockT, searchDx, searchDy, pointerScale) {
    if (!boxEl || !coordsEl) return;

    const baseX = Number(boxEl.dataset.baseX) || 0;
    const baseY = Number(boxEl.dataset.baseY) || 0;

    if (lockT <= 0.001) {
      boxEl.style.opacity = "0";
      boxEl.classList.remove("is-locked");
      return;
    }

    // Smooth ease-out lock-on curve: starts slightly wide & offset, then snaps tightly onto target
    const easeLock = 1 - Math.pow(1 - lockT, 3);
    const inv = 1 - easeLock;

    const liveDx = reducedMotion ? 0 : pointerOffset.cx * pointerScale * easeLock;
    const liveDy = reducedMotion ? 0 : pointerOffset.cy * pointerScale * 0.8 * easeLock;

    const scale = 1 + inv * 0.16;
    const offsetX = inv * searchDx + liveDx;
    const offsetY = inv * searchDy + liveDy;

    boxEl.style.opacity = Math.min(1, lockT * 1.45).toFixed(4);
    boxEl.style.transform = `translate3d(${offsetX.toFixed(2)}px, ${offsetY.toFixed(2)}px, 0) scale(${scale.toFixed(4)})`;
    boxEl.classList.toggle("is-locked", lockT >= 0.88);

    // Live converging coordinate telemetry: ticks into exact target (469/397 & 376/326) + subtle live cursor tracking
    const displayX = Math.round(baseX + inv * searchDx * 2.2 + liveDx * 1.4);
    const displayY = Math.round(baseY + inv * searchDy * 2.2 + liveDy * 1.4);
    coordsEl.textContent = `x : ${displayX}  y : ${displayY}`;
  }

  function updateCrimeScene(p) {
    if (!crimeLayer) return;

    // ----------------------------------------------------------------------
    // WINAID BEAT 3 (p: 0.285 -> 0.465): Eye-Level Floor Horizon Arrival + Impact Bounce + Still Hold (drop_3 -> drop_4)
    // WINAID BEAT 4 (p: 0.465 -> 0.665): Smooth 90° Overhead Camera Crane Orbit -> True Top-View (drop_5 -> drop_7)
    // ----------------------------------------------------------------------
    const worldReveal = smoothstep(0.280, 0.345, p);
    crimeLayer.style.opacity = worldReveal.toFixed(4);

    // Continuous 90° Top-View Overhead Crane Orbit (0 = Eye-Level Floor Horizon 76deg, 1 = Direct Top-Down 0deg!)
    const craneRaw = clamp01((p - 0.465) / 0.200);
    const craneT = reducedMotion ? (p >= 0.48 ? 1 : 0) : easeInOutCubic(craneRaw);
    const invCrane = 1 - craneT;

    // Subtle mechanical camera micro-thump right at floor impact (p: 0.370 -> 0.415)
    const shakeRaw = clamp01((p - 0.370) / 0.045);
    const impactShakeY = (!reducedMotion && shakeRaw > 0 && shakeRaw < 1)
      ? Math.sin(shakeRaw * Math.PI * 2.5) * 3.5 * (1 - shakeRaw)
      : 0;

    if (crimeStageBox) {
      crimeStageBox.style.transform = Math.abs(impactShakeY) > 0.05
        ? `translate3d(0, ${impactShakeY.toFixed(2)}px, 0)`
        : "none";
    }

    // Studio Cyclorama Back Wall sweeps smoothly UP off-screen as camera cranes overhead into Top-View
    if (crimeCycloramaWall) {
      const wallY = -115 * craneT;
      const wallOp = 1 - smoothstep(0.25, 0.88, craneT);
      crimeCycloramaWall.style.opacity = wallOp.toFixed(4);
      crimeCycloramaWall.style.transform = `translate3d(0, ${wallY.toFixed(2)}%, 0)`;
    }

    // 3D Obsidian Glass Floor Plane + Giant PRO-FILER Typography + Landed Silver Chrome-Glass Charm
    // Unfolds continuously from Eye-Level (rotateX 76deg, low horizon +14cqw) -> True Top-Down (rotateX 0deg, 0cqw)!
    if (crimeFloorPlane) {
      const floorRotX = reducedMotion ? 0 : 76 * invCrane;
      const floorY = reducedMotion ? 0 : 14.0 * invCrane;
      const floorScale = reducedMotion ? 1 : (0.94 + craneT * 0.06);
      crimeFloorPlane.style.transform = invCrane > 0.001
        ? `translate3d(0, ${floorY.toFixed(2)}cqw, 0) rotateX(${floorRotX.toFixed(2)}deg) scale(${floorScale.toFixed(4)})`
        : "none";
    }

    // Counter-tilt Evidence Marker "2" gently so it stands tall at Eye-Level horizon and settles cleanly in Top-View
    if (crimeMarkerWrap) {
      const markerTilt = reducedMotion ? 0 : -52 * invCrane;
      crimeMarkerWrap.style.transform = invCrane > 0.001
        ? `rotateX(${markerTilt.toFixed(2)}deg)`
        : "none";
    }

    // Floor-landed Silver Chrome-Glass Charm handoff at impact (p: 0.365 -> 0.382) + crisp damped bounce (0.375 -> 0.435)
    if (crimeCharmStage) {
      const landIn = smoothstep(0.365, 0.382, p);
      crimeCharmStage.style.opacity = landIn.toFixed(4);
      const spx = reducedMotion ? 0 : pointerOffset.cx;
      const spy = reducedMotion ? 0 : pointerOffset.cy;
      crimeCharmStage.style.setProperty("--charm-sheen-x", `${(spx * 22 + (p - 0.45) * 44).toFixed(1)}%`);
      crimeCharmStage.style.setProperty("--charm-sheen-y", `${(spy * 16).toFixed(1)}%`);
    }

    if (crimeCharmMain) {
      const bounceRaw = clamp01((p - 0.375) / 0.060);
      const bounceZ = (!reducedMotion && bounceRaw > 0 && bounceRaw < 1)
        ? Math.sin(bounceRaw * Math.PI) * 34 * (1 - bounceRaw * 0.35)
        : 0;
      const impactBlur = (!reducedMotion && bounceRaw > 0 && bounceRaw < 0.45)
        ? (1 - bounceRaw / 0.45) * 2.8
        : 0;
      crimeCharmMain.style.filter = impactBlur > 0.08 ? `blur(${impactBlur.toFixed(2)}px)` : "none";
      crimeCharmMain.style.transform = `translateZ(${(6 + bounceZ).toFixed(1)}px) rotateZ(-3deg)`;
    }

    // Expanding frosted burgundy impact ripple right across the obsidian floor on landing!
    if (crimeImpactRipple) {
      const ripRaw = clamp01((p - 0.372) / 0.115);
      const ripOp = (!reducedMotion && ripRaw > 0 && ripRaw < 1) ? Math.sin(ripRaw * Math.PI) * 0.78 : 0;
      crimeImpactRipple.style.opacity = ripOp.toFixed(4);
      crimeImpactRipple.style.transform = `scale(${(0.36 + ripRaw * 1.25).toFixed(3)})`;
    }

    // Floating Frosted Burgundy Glass Depth Shards glide in right as 90° Top-View settles (0.62 -> 0.76)
    const shardIn = smoothstep(0.62, 0.76, p);
    const spx = reducedMotion ? 0 : pointerOffset.cx;
    const spy = reducedMotion ? 0 : pointerOffset.cy;
    if (crimeGlassShardTl) {
      const tx = -28 * (1 - shardIn) + spx * 10;
      const ty = -18 * (1 - shardIn) + spy * 8;
      crimeGlassShardTl.style.opacity = (0.72 * shardIn).toFixed(4);
      crimeGlassShardTl.style.transform = `translate3d(${tx.toFixed(2)}px, ${ty.toFixed(2)}px, 0) rotate(-11deg)`;
    }
    if (crimeGlassShardBr) {
      const tx = 28 * (1 - shardIn) - spx * 12;
      const ty = 16 * (1 - shardIn) - spy * 9;
      crimeGlassShardBr.style.opacity = (0.62 * shardIn).toFixed(4);
      crimeGlassShardBr.style.transform = `translate3d(${tx.toFixed(2)}px, ${ty.toFixed(2)}px, 0) rotate(9deg)`;
    }

    // 2. Translucent Frosted Burgundy Glass Police Line Ribbon #1 (extends softly across Profiling why we work)
    const tape1 = smoothstep(0.655, 0.765, p);
    const tape1Op = clamp01(Math.pow(tape1, 0.75)).toFixed(4);
    if (crimeTape1) {
      crimeTape1.style.opacity = tape1Op;
      if (reducedMotion || tape1 >= 0.999) {
        const tailMask = "linear-gradient(to right, #000 0%, #000 66%, rgba(0,0,0,0.42) 84%, transparent 99%)";
        crimeTape1.style.maskImage = tailMask;
        crimeTape1.style.webkitMaskImage = tailMask;
      } else if (tape1 <= 0.001) {
        crimeTape1.style.maskImage = "none";
        crimeTape1.style.webkitMaskImage = "none";
      } else {
        const solid1 = (tape1 * 102 - 28).toFixed(2);
        const fade1 = (tape1 * 102).toFixed(2);
        const mask1 = `linear-gradient(to right, #000 ${solid1}%, transparent ${fade1}%)`;
        crimeTape1.style.maskImage = mask1;
        crimeTape1.style.webkitMaskImage = mask1;
      }
    }

    // 3. Translucent Frosted Burgundy Glass Police Line Ribbon #2 (sweeps diagonally across foreground)
    const tape2 = smoothstep(0.750, 0.850, p);
    if (crimeTape2) {
      crimeTape2.style.opacity = clamp01(Math.pow(tape2, 0.75)).toFixed(4);
      if (reducedMotion || tape2 <= 0.001 || tape2 >= 0.999) {
        const soft2 = "linear-gradient(to right, transparent 0%, #000 10%, #000 84%, transparent 100%)";
        crimeTape2.style.maskImage = tape2 >= 0.999 ? soft2 : "none";
        crimeTape2.style.webkitMaskImage = tape2 >= 0.999 ? soft2 : "none";
      } else {
        const solid2 = (tape2 * 115 - 32).toFixed(2);
        const fade2 = (tape2 * 115 + 2).toFixed(2);
        const mask2 = `linear-gradient(to right, #000 ${solid2}%, transparent ${fade2}%)`;
        crimeTape2.style.maskImage = mask2;
        crimeTape2.style.webkitMaskImage = mask2;
      }
    }

    // 4. Frosted Crystal Glass Forensic Image Tracking HUD locks onto Top-Down LG Medallion & 8-Point Star (p: 0.840 -> 0.955)
    const lock1 = clamp01((p - 0.840) / 0.080); // Face of the Future
    const lock2 = clamp01((p - 0.870) / 0.080); // Enneagram

    crimeInteractiveActive = p >= 0.62 && !isEditing;
    crimeLayer.classList.toggle("is-interactive", p >= 0.62);

    updateTrackBox(trackBox1, trackCoords1, lock1, -24, -18, 5.5);
    updateTrackBox(trackBox2, trackCoords2, lock2,  22, -16, 4.2);
  }

  // ------------------------------------------------------------------------
  // 5b. Physical Convex Lens Cursor (SVG <feDisplacementMap> Snell's Law Refraction)
  //     Active from Self-Profiling cards onward on fine-pointer desktop devices
  // ------------------------------------------------------------------------
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  const convexLensFilter = document.getElementById("convex-lens-filter");
  const convexLensMap = document.getElementById("convex-lens-map");
  const convexLensDisp = document.getElementById("convex-lens-disp");
  const MAG_HALF = 55;     // half of 110px frameless convex lens cursor
  const LENS_BASE_D = 110; // full frameless glass diameter matching .magnifier-lens-glass

  function syncConvexFilterBounds() {
    if (!convexLensFilter || !stickyStage) return;
    const w = stickyStage.offsetWidth || window.innerWidth || 1280;
    const h = stickyStage.offsetHeight || window.innerHeight || 800;
    convexLensFilter.setAttribute("width", String(w));
    convexLensFilter.setAttribute("height", String(h));
  }

  const magState = {
    inHorizontal: false,
    zoneActive: false,
    hasPointer: false,
    overDock: false,
    hovering: false,
    tx: -300,
    ty: -300,
    cx: -300,
    cy: -300,
    lensD: LENS_BASE_D,
    raf: null
  };

  function computeMagnifierZoneActive() {
    if (!selfProfilingGrid || !magState.inHorizontal) return false;
    const gridLeft = selfProfilingGrid.getBoundingClientRect().left;
    // Active once Profiling why we work title is passed (gridLeft <= 12) OR cursor enters the cards region
    if (gridLeft <= 12) return true;
    return magState.hasPointer && magState.tx >= gridLeft - 12;
  }

  function updateConvexFilterPosition() {
    if (!convexLensMap) return;
    const d = magState.lensD;
    const r = d * 0.5;
    convexLensMap.setAttribute("x", (magState.cx - r).toFixed(1));
    convexLensMap.setAttribute("y", (magState.cy - r).toFixed(1));
    convexLensMap.setAttribute("width", d.toFixed(1));
    convexLensMap.setAttribute("height", d.toFixed(1));
    if (convexLensDisp) {
      const dispScale = magState.hovering ? 54 : 46;
      convexLensDisp.setAttribute("scale", String(dispScale));
    }
  }

  function syncMagnifierVisibility() {
    if (!magnifierCursor || !finePointer) return;
    magState.zoneActive = computeMagnifierZoneActive();
    const show = magState.zoneActive && magState.hasPointer && !magState.overDock && !isEditing;
    document.body.classList.toggle("is-magnifier-cursor", magState.zoneActive && !isEditing);
    magnifierCursor.classList.toggle("is-visible", show);
    if (stickyStage) {
      stickyStage.classList.toggle("has-convex-lens", show && !reducedMotion);
    }
    if (show) {
      updateConvexFilterPosition();
    } else if (convexLensMap) {
      convexLensMap.setAttribute("x", "-300");
      convexLensMap.setAttribute("y", "-300");
    }
  }

  function animateMagnifier() {
    const dx = magState.tx - magState.cx;
    const dy = magState.ty - magState.cy;
    const targetD = magState.hovering ? LENS_BASE_D * 1.14 : LENS_BASE_D;
    const dd = targetD - magState.lensD;

    magState.cx += dx * 0.42;
    magState.cy += dy * 0.42;
    magState.lensD += dd * 0.25;

    if (magnifierCursor) {
      const lx = magState.cx - MAG_HALF;
      const ly = magState.cy - MAG_HALF;
      magnifierCursor.style.transform = `translate3d(${lx.toFixed(2)}px, ${ly.toFixed(2)}px, 0)`;
    }

    if (magState.zoneActive && magState.hasPointer && !magState.overDock && !isEditing && !reducedMotion) {
      updateConvexFilterPosition();
    }

    if (Math.abs(dx) > 0.15 || Math.abs(dy) > 0.15 || Math.abs(dd) > 0.2) {
      magState.raf = requestAnimationFrame(animateMagnifier);
    } else {
      magState.cx = magState.tx;
      magState.cy = magState.ty;
      magState.lensD = targetD;
      if (magnifierCursor) {
        magnifierCursor.style.transform = `translate3d(${(magState.cx - MAG_HALF).toFixed(2)}px, ${(magState.cy - MAG_HALF).toFixed(2)}px, 0)`;
      }
      if (magState.zoneActive && magState.hasPointer && !magState.overDock && !isEditing && !reducedMotion) {
        updateConvexFilterPosition();
      }
      magState.raf = null;
    }
  }

  if (finePointer && magnifierCursor) {
    syncConvexFilterBounds();
    window.addEventListener("pointermove", (e) => {
      if (!magState.hasPointer) {
        magState.cx = e.clientX;
        magState.cy = e.clientY;
      }
      magState.hasPointer = true;
      magState.tx = e.clientX;
      magState.ty = e.clientY;

      const target = e.target;
      magState.overDock = Boolean(target && target.closest && target.closest("#editor-dock, #performance"));
      const hoveringInteractive = Boolean(
        target &&
          target.closest &&
          target.closest("a, button, .wha-folder-card.has-hover-reveal, .profile-card, .chapter-card, .js-card")
      );
      magState.hovering = hoveringInteractive;
      magnifierCursor.classList.toggle("is-hovering", hoveringInteractive);
      syncMagnifierVisibility();

      if (magState.raf === null) {
        magState.raf = requestAnimationFrame(animateMagnifier);
      }
    }, { passive: true });

    document.addEventListener("pointerleave", () => {
      magState.hasPointer = false;
      syncMagnifierVisibility();
    });
  }

  // ------------------------------------------------------------------------
  // 6. Unified Sequence: Vertical (Hero->Film->Crime) -> Horizontal #1 (Cards->Senior)
  //    -> Vertical Paper Drop (wall.png -> Evidence_Board-001.png)
  //    -> Evidence Board Black String Connections (Evidence_Board-002.png)
  //    -> 1. 001 Performance Zoom-In -> 2. zoom_in_001.png Match-Cut -> 3. Zoom-Out
  // ------------------------------------------------------------------------
  let verticalDist = 3600;
  let horizontalDist = 2400;
  let dropDist = 2600;
  let stringDist = 1600;
  let zoomDist = 3200;
  let targetScrollPx = 0;
  let currentScrollPx = 0;
  let currentFilmProgress = 0;

  // Precomputed SVG black investigation strings (exact pin-to-pin layout from Evidence_Board-002.png)
  const STRING_SCHEDULE = [
    { start: 0.00, end: 0.16, destPin: "p2a" }, // 001 -> 002 (top)
    { start: 0.09, end: 0.26, destPin: "p3"  }, // 001 -> 003
    { start: 0.19, end: 0.37, destPin: "p3"  }, // 002 (top) -> 003
    { start: 0.30, end: 0.48, destPin: "p2b" }, // 003 -> 002 (wrist)
    { start: 0.41, end: 0.60, destPin: "p4"  }, // 002 (wrist) -> 004
    { start: 0.53, end: 0.72, destPin: "p5"  }, // 004 -> 005
    { start: 0.64, end: 0.85, destPin: "p5"  }  // 003 -> 005
  ];

  const evidenceStrings = (() => {
    if (!evidenceStringsSvg) return { segs: [], pinRings: new Map() };
    const mainLines = Array.from(evidenceStringsSvg.querySelectorAll(".eb-string-line"));
    const shadowLines = Array.from(evidenceStringsSvg.querySelectorAll(".eb-string-shadow"));
    const segs = mainLines.map((line, i) => {
      const shadow = shadowLines[i] || null;
      const x1 = parseFloat(line.getAttribute("x1") || "0");
      const y1 = parseFloat(line.getAttribute("y1") || "0");
      const x2 = parseFloat(line.getAttribute("x2") || "0");
      const y2 = parseFloat(line.getAttribute("y2") || "0");
      const len = Math.hypot(x2 - x1, y2 - y1) + 2;

      line.style.strokeDasharray = `${len.toFixed(2)}`;
      line.style.strokeDashoffset = `${len.toFixed(2)}`;
      line.style.opacity = "0";
      if (shadow) {
        shadow.style.strokeDasharray = `${len.toFixed(2)}`;
        shadow.style.strokeDashoffset = `${len.toFixed(2)}`;
        shadow.style.opacity = "0";
      }

      const sched = STRING_SCHEDULE[i] || { start: 0, end: 1, destPin: "" };
      return { line, shadow, len, start: sched.start, end: sched.end, destPin: sched.destPin };
    });

    const pinRings = new Map();
    evidenceStringsSvg.querySelectorAll(".eb-pin-ring").forEach((ring) => {
      pinRings.set(ring.dataset.pin, ring);
    });
    return { segs, pinRings };
  })();

  function updateEvidenceStrings(stringProg) {
    if (!evidenceStrings.segs.length) return;

    const pinPulse = new Map();
    // Subtle pulse at origin pin p1 right as the very first string shoots out
    if (stringProg > 0.01 && stringProg < 0.14) {
      const p1t = clamp01((stringProg - 0.01) / 0.13);
      pinPulse.set("p1", Math.sin(p1t * Math.PI));
    }

    evidenceStrings.segs.forEach((seg) => {
      const raw = clamp01((stringProg - seg.start) / Math.max(0.01, seg.end - seg.start));
      // Ease-out cubic so each string pulls cleanly from pin A and snaps taut onto pin B
      const eased = reducedMotion ? (raw > 0 ? 1 : 0) : 1 - Math.pow(1 - raw, 3);
      const offset = seg.len * (1 - eased);
      const visible = raw > 0.001 ? "1" : "0";

      seg.line.style.strokeDashoffset = offset.toFixed(2);
      seg.line.style.opacity = visible;
      if (seg.shadow) {
        seg.shadow.style.strokeDashoffset = offset.toFixed(2);
        seg.shadow.style.opacity = visible;
      }

      // Crisp arrival ring pulse when the thread locks onto its destination pin
      if (!reducedMotion && seg.destPin && stringProg >= seg.end - 0.03 && stringProg <= seg.end + 0.11) {
        const pt = clamp01((stringProg - (seg.end - 0.03)) / 0.14);
        const pulse = Math.sin(pt * Math.PI);
        const prev = pinPulse.get(seg.destPin) || 0;
        if (pulse > prev) pinPulse.set(seg.destPin, pulse);
      }
    });

    evidenceStrings.pinRings.forEach((ring, key) => {
      const p = pinPulse.get(key) || 0;
      if (p <= 0.005) {
        ring.style.opacity = "0";
        ring.style.transform = "scale(0.8)";
      } else {
        ring.style.opacity = (p * 0.72).toFixed(3);
        ring.style.transform = `scale(${(0.85 + p * 1.15).toFixed(3)})`;
      }
    });
  }

  // Measured resting position of Senior Card #1 ("조직이 더 잘 일할 수 있도록 만드는 사람")
  let paperMetrics = {
    ready: false,
    sourceCard: null,
    startLeft: 0,
    startTop: 0,
    width: 420,
    height: 150
  };

  function measureFallingPaperOrigin() {
    if (!jsRows || !horizontalTrack || !stickyStage) return;
    const sourceCard = jsRows.querySelector(".js-row:first-child .js-card-senior");
    if (!sourceCard) return;

    const vw = window.innerWidth || 1280;
    const stageRect = stickyStage.getBoundingClientRect();
    const trackRect = horizontalTrack.getBoundingClientRect();
    const cardRect = sourceCard.getBoundingClientRect();

    // Card X in track space; at end of horizontal scroll (hOffset === horizontalDist),
    // horizontalLayer left edge sits at (vw - horizontalDist)
    const cardLeftInTrack = cardRect.left - trackRect.left;
    const startLeft = (vw - horizontalDist) + cardLeftInTrack;
    const startTop = (cardRect.top - trackRect.top) + (trackRect.top - stageRect.top) + (horizontalLayer ? parseFloat(horizontalLayer.dataset.panY || "0") : 0);

    paperMetrics = {
      ready: true,
      sourceCard,
      startLeft,
      startTop,
      width: cardRect.width,
      height: cardRect.height
    };

    if (fpKo && fpEn && content.juniorSenior && content.juniorSenior.rows[0]) {
      fpKo.textContent = content.juniorSenior.rows[0].seniorKo;
      fpEn.textContent = content.juniorSenior.rows[0].seniorEn;
    }
  }

  // Measured geometry for the 8 Self-Profiling cards flying into the Self-Profiling folder
  let packMetrics = {
    ready: false,
    folderEl: null,
    folderCenterX: 0,
    orbitFolder: null,
    orbitCenterX: 0,
    cardsStartX: 460,
    cards: []
  };

  function measureCardPackMetrics() {
    if (!horizontalTrack || !selfProfilingGrid || !whaFolders) return;
    const cardEls = Array.from(selfProfilingGrid.querySelectorAll(".profile-card"));
    const folderEl = whaFolders.querySelector(".wha-folder-card");
    if (!cardEls.length || !folderEl) return;

    // Temporarily clear transforms so resting track-space coordinates are 100% exact
    cardEls.forEach((c) => { c.style.transform = "none"; });
    folderEl.style.transform = "none";

    const trackRect = horizontalTrack.getBoundingClientRect();
    const cardsStartX = Math.max(120, selfProfilingGrid.getBoundingClientRect().left - trackRect.left);
    if (horizontalLayer) {
      horizontalLayer.style.setProperty("--cards-start-x", `${Math.round(cardsStartX)}px`);
    }
    const folderRect = folderEl.getBoundingClientRect();
    const folderCenterX = (folderRect.left - trackRect.left) + folderRect.width * 0.5;
    const folderCenterY = (folderRect.top - trackRect.top) + folderRect.height * 0.56;

    // Keep 3D orbital ring radius proportional to the Work-Profiling folder width at every screen size
    const orbitFolder = whaFolders.querySelector(".wha-folder-card.has-hover-reveal");
    let orbitCenterX = 0;
    if (orbitFolder) {
      const orbitRect = orbitFolder.getBoundingClientRect();
      const ow = orbitRect.width || folderRect.width;
      orbitCenterX = (orbitRect.left - trackRect.left) + ow * 0.5;
      orbitFolder.style.setProperty("--orbit-r", `${Math.round(ow * 0.67)}px`);
    }

    const cards = cardEls.map((el, idx) => {
      const r = el.getBoundingClientRect();
      const cx = (r.left - trackRect.left) + r.width * 0.5;
      const cy = (r.top - trackRect.top) + r.height * 0.5;
      const row = Math.floor(idx / 4); // 0 = top row, 1 = bottom row
      const col = idx % 4;             // 0..3 left to right
      // Rightmost columns (closest to the folder) enter first in a smooth staggered sweep
      const orderFromRight = 3 - col;  // 0 for col 3, 3 for col 0
      const start = orderFromRight * 0.115 + row * 0.045;
      const duration = 0.52;
      return {
        el,
        row,
        col,
        dx: folderCenterX - cx,
        dy: folderCenterY - cy,
        start,
        duration
      };
    });

    packMetrics = {
      ready: true,
      folderEl,
      folderCenterX,
      orbitFolder,
      orbitCenterX,
      cardsStartX,
      cards
    };
  }

  function updateCardsIntoFolder(hOffset) {
    if (!packMetrics.ready) return;
    const vw = window.innerWidth || 1280;
    const { folderEl, folderCenterX, orbitFolder, orbitCenterX, cards } = packMetrics;

    // Auto-reveal Work-Profiling burgundy fill & 3D Coming Soon orbit ring as soon as it scrolls into view
    if (orbitFolder) {
      if (isEditing) {
        orbitFolder.classList.remove("is-scroll-revealed");
      } else {
        const orbitScreenX = (vw - hOffset) + orbitCenterX;
        orbitFolder.classList.toggle("is-scroll-revealed", orbitScreenX <= vw * 0.80);
      }
    }

    // Keep all 8 cards upright and stationary while in Edit Text mode
    if (isEditing || reducedMotion) {
      cards.forEach(({ el }) => {
        el.style.transform = "none";
        el.style.opacity = "1";
        el.style.pointerEvents = "auto";
      });
      if (folderEl) {
        folderEl.style.transform = "";
        folderEl.classList.remove("is-receiving", "is-filled");
      }
      return;
    }

    // Current viewport X position of the Self-Profiling folder center
    const folderScreenX = (vw - hOffset) + folderCenterX;
    // Start sweeping cards in as the Self-Profiling folder enters from the right edge,
    // finish cleanly right as Why -> How -> Archive centers on screen
    const startX = vw * 1.06;
    const endX = vw * 0.28;
    const packProg = clamp01((startX - folderScreenX) / Math.max(240, startX - endX));

    cards.forEach((c) => {
      const u = clamp01((packProg - c.start) / c.duration);

      if (u <= 0.0005) {
        c.el.style.transform = "none";
        c.el.style.opacity = "1";
        c.el.style.pointerEvents = "auto";
        return;
      }

      if (u >= 0.999) {
        c.el.style.transform = `translate3d(${c.dx.toFixed(1)}px, ${c.dy.toFixed(1)}px, 0) scale(0.36)`;
        c.el.style.opacity = "0";
        c.el.style.pointerEvents = "none";
        return;
      }

      // Smooth cubic ease-in-out flight with gentle organic arc into the folder opening
      const easeFlight = u < 0.5
        ? 4 * u * u * u
        : 1 - Math.pow(-2 * u + 2, 3) / 2;
      const easeShrink = u * u;
      const arcLift = Math.sin(u * Math.PI) * (c.row === 0 ? -38 : 26);

      const tx = c.dx * easeFlight;
      const ty = c.dy * easeFlight + arcLift;
      const scale = 1 - easeShrink * 0.64;
      const rot = Math.sin(u * Math.PI) * (c.row === 0 ? 7.5 : -7.5) + easeFlight * (c.col - 1.5) * 2.2;
      const opacity = 1 - smoothstep(0.68, 0.98, u);

      c.el.style.transform = `translate3d(${tx.toFixed(2)}px, ${ty.toFixed(2)}px, 0) rotate(${rot.toFixed(2)}deg) scale(${scale.toFixed(4)})`;
      c.el.style.opacity = opacity.toFixed(4);
      c.el.style.pointerEvents = u > 0.15 ? "none" : "auto";
    });

    // Subtle breathing glow while catching cards, then translucent grey fill once all 8 cards are packed inside
    if (folderEl) {
      const receiving = packProg > 0.08 && packProg < 0.90;
      const filled = packProg >= 0.90;
      folderEl.classList.toggle("is-receiving", receiving);
      folderEl.classList.toggle("is-filled", filled);
      if (receiving) {
        const pulse = Math.sin(packProg * Math.PI) * 0.032;
        folderEl.style.transform = `scale(${(1 + pulse).toFixed(4)})`;
      } else {
        folderEl.style.transform = "";
      }
    }
  }

  function clamp01(v) {
    return Math.max(0, Math.min(1, v));
  }

  function smoothstep(edge0, edge1, x) {
    const t = clamp01((x - edge0) / (edge1 - edge0));
    return t * t * (3 - 2 * t);
  }

  function updateRunwayLayout() {
    const vh = window.innerHeight || 800;
    const vw = window.innerWidth || 1280;
    verticalDist = Math.round(vh * (vw <= 640 ? 4.3 : 5.2));
    horizontalDist = horizontalTrack ? Math.max(vw, horizontalTrack.scrollWidth) : vw;
    dropDist = Math.round(vh * (vw <= 640 ? 3.2 : 3.9));
    stringDist = Math.round(vh * (vw <= 640 ? 0.65 : 0.78));
    zoomDist = Math.round(vh * (vw <= 640 ? 3.2 : 3.8));
    runway.style.height = `${Math.round(vh + verticalDist + horizontalDist + dropDist + stringDist + zoomDist)}px`;
    measureCardPackMetrics();
    measureFallingPaperOrigin();
  }

  function computeScrollPx() {
    const rect = runway.getBoundingClientRect();
    const maxScroll = verticalDist + horizontalDist + dropDist + stringDist + zoomDist;
    return Math.max(0, Math.min(maxScroll, -rect.top));
  }

  function formatTime(seconds) {
    const s = Math.max(0, seconds);
    const mins = Math.floor(s / 60);
    const secs = (s % 60).toFixed(1).padStart(4, "0");
    return `${String(mins).padStart(2, "0")}:${secs}`;
  }

  function easeInOutCubic(t) {
    return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  }

  // Measure exact live glyph bounding box of a character inside an element via DOM Range (preserves plain Edit Text DOM)
  function getGlyphRect(el, matcher, charOffsetInMatch) {
    if (!el || !el.firstChild || el.firstChild.nodeType !== Node.TEXT_NODE) return null;
    const textNode = el.firstChild;
    const txt = textNode.nodeValue || "";
    const m = matcher.exec(txt);
    if (!m) return null;
    const idx = m.index + (charOffsetInMatch || 0);
    if (idx < 0 || idx >= txt.length) return null;
    const range = document.createRange();
    range.setStart(textNode, idx);
    range.setEnd(textNode, idx + 1);
    const rect = range.getBoundingClientRect();
    range.detach && range.detach();
    return rect && rect.width > 0 ? rect : null;
  }

  // Build 4 razor-thin radial hairlines from left tracking box (#track-box-2) -> exact glyphs:
  // Profiling 'P', Profiling 'g', we 'w', work 'o'
  const profilingRays = (() => {
    if (!profilingRaysSvg) return null;
    const SVG_NS = "http://www.w3.org/2000/svg";
    const specs = [
      // 1. Profiling -> 'P'
      { lineIdx: 0, matcher: /P/i, charOffset: 0, fx: 0.14, fy: 0.24, fbX: 0.04, fbY: 0.14, stagger: 0.12, tel: null },
      // 2. Profiling -> 'g'
      { lineIdx: 0, matcher: /g(?=\s*$)|g/i, charOffset: 0, fx: 0.72, fy: 0.38, fbX: 0.76, fbY: 0.24, stagger: 0.04, tel: { gapFrac: 0.50, dy: -11, zBase: 0.18, zSpan: 0.74 } },
      // 3. we -> 'w'
      { lineIdx: 1, matcher: /\bwe\b/i, charOffset: 0, fx: 0.44, fy: 0.58, fbX: 0.42, fbY: 0.74, stagger: 0.00, tel: null },
      // 4. work -> 'o'
      { lineIdx: 1, matcher: /\bwork\b/i, charOffset: 1, fx: 0.54, fy: 0.66, fbX: 0.82, fbY: 0.78, stagger: 0.10, tel: { gapFrac: 0.52, dy: 15, zBase: 0.24, zSpan: 0.68 } }
    ];

    const rays = specs.map((spec) => {
      const line = document.createElementNS(SVG_NS, "line");
      line.setAttribute("class", "p-ray-line");
      profilingRaysSvg.appendChild(line);

      const dotEl = document.createElementNS(SVG_NS, "circle");
      dotEl.setAttribute("class", "p-ray-dot");
      dotEl.setAttribute("r", "1.15");
      dotEl.style.opacity = "0";
      profilingRaysSvg.appendChild(dotEl);

      let telEl = null;
      if (spec.tel) {
        telEl = document.createElementNS(SVG_NS, "text");
        telEl.setAttribute("class", "p-ray-telemetry");
        telEl.setAttribute("text-anchor", "middle");
        telEl.style.opacity = "0";
        profilingRaysSvg.appendChild(telEl);
      }
      return { spec, line, dotEl, telEl };
    });

    const originDot = document.createElementNS(SVG_NS, "circle");
    originDot.setAttribute("class", "p-ray-origin");
    originDot.setAttribute("r", "1.7");
    profilingRaysSvg.appendChild(originDot);

    return { rays, originDot };
  })();

  function updateProfilingRays(hOffset, vw) {
    if (!profilingRays || !profilingRaysSvg || !trackBox2 || !introHeading || !stickyStage) return;

    if (hOffset <= 8 || !crimeLayer) {
      profilingRaysSvg.style.opacity = "0";
      raysInteractiveActive = false;
      return;
    }

    const stageRect = stickyStage.getBoundingClientRect();
    const boxRect = trackBox2.getBoundingClientRect();
    const headRect = introHeading.getBoundingClientRect();

    const ox = boxRect.right - stageRect.left;
    const headLeft = headRect.left - stageRect.left;
    const headRight = headRect.right - stageRect.left;

    // Keep tracking continuously alive while "Profiling why we work" is anywhere on screen
    // (never cut off when the left square box exits off-screen; only fade once the heading itself exits left)
    if (headLeft > vw * 0.99 || headRight <= 0) {
      profilingRaysSvg.style.opacity = "0";
      raysInteractiveActive = false;
      return;
    }

    // Shoot radially out as "Profiling why we work" glides in from right (vw*0.96 -> vw*0.56)
    const masterProg = clamp01((vw * 0.96 - headLeft) / Math.max(120, vw * 0.40));
    const exitFade = smoothstep(0, 90, headRight);
    const layerOpacity = clamp01(masterProg * 2.2) * exitFade;

    if (layerOpacity <= 0.002) {
      profilingRaysSvg.style.opacity = "0";
      raysInteractiveActive = false;
      return;
    }

    raysInteractiveActive = !isEditing;
    profilingRaysSvg.style.opacity = layerOpacity.toFixed(4);

    const oy = (boxRect.top - stageRect.top) + boxRect.height * 0.50;
    profilingRays.originDot.setAttribute("cx", ox.toFixed(2));
    profilingRays.originDot.setAttribute("cy", oy.toFixed(2));
    profilingRays.originDot.style.opacity = smoothstep(0, 14, ox).toFixed(3);

    const lineEls = introHeading.querySelectorAll(".editable-field");
    const visLeft = Math.max(0, ox);
    const visGap = headLeft - visLeft;

    profilingRays.rays.forEach(({ spec, line, dotEl, telEl }) => {
      const lineEl = lineEls[spec.lineIdx] || null;
      const gRect = getGlyphRect(lineEl, spec.matcher, spec.charOffset);
      const tx = gRect
        ? (gRect.left - stageRect.left) + gRect.width * spec.fx
        : (headRect.left - stageRect.left) + headRect.width * spec.fbX;
      const ty = gRect
        ? (gRect.top - stageRect.top) + gRect.height * spec.fy
        : (headRect.top - stageRect.top) + headRect.height * spec.fbY;

      const raw = clamp01((masterProg - spec.stagger) / Math.max(0.20, 0.74 - spec.stagger * 0.4));
      const u = reducedMotion ? (raw > 0 ? 1 : 0) : (1 - Math.pow(1 - raw, 3));

      const ex = ox + (tx - ox) * u;
      const ey = oy + (ty - oy) * u;

      line.setAttribute("x1", ox.toFixed(2));
      line.setAttribute("y1", oy.toFixed(2));
      line.setAttribute("x2", ex.toFixed(2));
      line.setAttribute("y2", ey.toFixed(2));
      line.style.opacity = (u > 0.005 && ex > -4) ? "1" : "0";

      dotEl.setAttribute("cx", tx.toFixed(2));
      dotEl.setAttribute("cy", ty.toFixed(2));
      dotEl.style.opacity = (smoothstep(0.84, 1.0, u) * smoothstep(-4, 14, tx)).toFixed(3);

      if (telEl && spec.tel) {
        const visRaySpan = ex - visLeft;
        if (u <= 0.08 || visRaySpan < 110) {
          telEl.style.opacity = "0";
        } else {
          // Anchor x/y/z readout cleanly inside the visible gap, and continue riding smoothly along the ray as text scrolls left
          let desiredX;
          if (visGap >= 150) {
            desiredX = visLeft + visGap * spec.tel.gapFrac;
          } else {
            desiredX = Math.max(82, Math.min(ex - 26, visLeft + visRaySpan * 0.46));
          }
          const tOnRay = clamp01((desiredX - ox) / Math.max(1, ex - ox));
          const lx = ox + (ex - ox) * tOnRay;
          const ly = oy + (ey - oy) * tOnRay + spec.tel.dy;
          const liveX = Math.round(ex + pointerOffset.cx * 6);
          const liveY = Math.round(ey + pointerOffset.cy * 5);
          const liveZ = Math.max(
            0.01,
            spec.tel.zBase + u * spec.tel.zSpan + pointerOffset.cx * 0.09 + Math.sin(hOffset * 0.014 + spec.fbY * 5) * 0.04
          );
          telEl.setAttribute("x", lx.toFixed(2));
          telEl.setAttribute("y", ly.toFixed(2));
          telEl.textContent = `x : ${liveX}  y : ${liveY}  z : ${liveZ.toFixed(2)}`;
          telEl.style.opacity = (smoothstep(0.08, 0.34, u) * smoothstep(110, 165, visRaySpan)).toFixed(3);
        }
      }
    });
  }

  function updateZoomMatchCut(zoomProg, vw, vh) {
    if (!evidenceStageBox || !zoomInLayer || !zoomInStageBox) return;

    // Exact centered 16:9 artboard dimensions for both Evidence_Board-002 and zoom_in_001
    const ebW = evidenceStageBox.offsetWidth || Math.min(vw, vh * 5692 / 3200);
    const ebH = evidenceStageBox.offsetHeight || (ebW * 3200 / 5692);
    const ziW = zoomInStageBox.offsetWidth || Math.min(vw, vh * 6988 / 3909);
    const ziH = zoomInStageBox.offsetHeight || (ziW * 3909 / 6988);

    // Measured 001 Performance polaroid offsets from each artboard's center (50%, 50%)
    const ebRelX = (0.19188 - 0.5) * ebW;
    const ebRelY = (0.33130 - 0.5) * ebH;
    const ziRelX = (0.13230 - 0.5) * ziW;
    const ziRelY = (0.48913 - 0.5) * ziH;

    // Slight downward center offset (+2.5% vh) so "001 Performance" header clears the top nav cleanly
    const offX = 0;
    const offY = vh * 0.025;

    // Deep dramatic zoom-in on 001 Performance, with exact pixel-locked polaroid scale match onto #1a1a1a stage
    const peakEbScale = vw <= 640 ? 2.85 : 2.65;
    const peakZiScale = (ebW * 0.11469 * peakEbScale) / Math.max(1, ziW * 0.13165);

    // 1. Scroll Zoom-In (0.00 -> 0.36): Evidence_Board-002 zooms into 001 Performance polaroid
    const inRaw = clamp01(zoomProg / 0.36);
    const inEase = reducedMotion ? inRaw : easeInOutCubic(inRaw);

    // 2. Match-Cut Transition (0.34 -> 0.56): Pixel-locked dissolve from Evidence Board into zoom_in_001.png
    const cutRaw = clamp01((zoomProg - 0.34) / 0.22);
    const cutOpacity = smoothstep(0.0, 1.0, cutRaw);
    const breath = reducedMotion ? 1 : (1 + Math.sin(cutRaw * Math.PI) * 0.032);

    // 3. Scroll Zoom-Out (0.56 -> 0.94): Pulls smoothly back from 001 Performance to full zoom_in_001.png (scale 1.0)
    const outRaw = clamp01((zoomProg - 0.56) / 0.38);
    const outEase = reducedMotion ? outRaw : easeInOutCubic(outRaw);

    if (inRaw <= 0.0005) {
      evidenceStageBox.style.transform = "none";
    } else {
      const sEb = (1 + (peakEbScale - 1) * inEase) * breath;
      const txEb = (offX - ebRelX * sEb) * inEase;
      const tyEb = (offY - ebRelY * sEb) * inEase;
      evidenceStageBox.style.transform = `translate3d(${txEb.toFixed(2)}px, ${tyEb.toFixed(2)}px, 0) scale(${sEb.toFixed(4)})`;
    }

    if (cutRaw <= 0.001) {
      zoomInLayer.style.visibility = "hidden";
      zoomInLayer.style.opacity = "0";
      return;
    }

    zoomInLayer.style.visibility = "visible";
    zoomInLayer.style.opacity = cutOpacity.toFixed(4);

    const invOut = 1 - outEase;
    const sZi = (1 + (peakZiScale - 1) * invOut) * (outRaw <= 0.001 ? breath : 1);
    const txZi = (offX - ziRelX * sZi) * invOut;
    const tyZi = (offY - ziRelY * sZi) * invOut;
    zoomInStageBox.style.transform = `translate3d(${txZi.toFixed(2)}px, ${tyZi.toFixed(2)}px, 0) scale(${sZi.toFixed(4)})`;
  }

  function updateHorizontalAndDropStages(hOffset, dProg, stringProg, zoomProg) {
    const vw = window.innerWidth || 1280;
    const vh = window.innerHeight || 800;

    // Beat 0 (dProg: 0.000 -> 0.145): Smoothly crossfade Junior->Senior background into red_paper.png right before paper drops
    const redBgOpacity = smoothstep(0.000, 0.140, dProg);
    if (seniorRedBg) {
      seniorRedBg.style.opacity = redBgOpacity.toFixed(4);
    }
    if (seniorSlide) {
      seniorSlide.classList.toggle("is-red-bg", redBgOpacity > 0.35);
    }

    // Beat 1+ (dProg: 0.145 -> 0.920): Vertical pan from red_paper Junior/Senior -> wall.png -> Evidence_Board-001.png
    const panProg = clamp01((dProg - 0.145) / (0.920 - 0.145));
    const panY = panProg * (vh * 2);

    // Keep Crime Scene & Forensic Image Tracking following cleanly alongside "Profiling why we work"
    // right up until the Self-Profiling cards begin entering from the right!
    if (crimeLayer) {
      const cardsStartX = packMetrics.cardsStartX || vw * 0.36;
      const cardsScreenX = (vw - hOffset) + cardsStartX;
      const followRange = Math.max(140, cardsStartX + vw * 0.14);
      const followProg = clamp01(hOffset / followRange);
      const followShift = followProg * (vw * 0.23);
      const exitShift = Math.max(0, vw * 0.86 - cardsScreenX) * 1.18;
      const crimeShift = Math.min(vw + 60, followShift + exitShift);
      crimeLayer.style.transform = hOffset > 0.5 ? `translate3d(${(-crimeShift).toFixed(2)}px, 0, 0)` : "none";
      crimeLayer.style.visibility = crimeShift >= vw + 40 ? "hidden" : "visible";
      if (hOffset > 10 && crimeShift >= vw * 0.58) {
        crimeInteractiveActive = false;
      }
    }

    if (horizontalLayer) {
      const x = vw - hOffset;
      horizontalLayer.dataset.panY = panY.toFixed(2);
      horizontalLayer.style.transform = `translate3d(${x.toFixed(2)}px, ${(-panY).toFixed(2)}px, 0)`;
      horizontalLayer.classList.toggle("is-active", hOffset > 20 && panProg < 0.55);
    }

    // Radiate ultra-thin forensic hairlines from the left tracking box onto "Profiling why we work"
    updateProfilingRays(hOffset, vw);

    // Seamless vertical wall.png -> Evidence_Board-001.png
    if (wallEvidenceLayer) {
      const wallY = vh - panY;
      wallEvidenceLayer.style.transform = `translate3d(0, ${wallY.toFixed(2)}px, 0)`;
      wallEvidenceLayer.style.visibility = zoomProg >= 0.58 ? "hidden" : "visible";
      wallEvidenceLayer.classList.toggle("is-active", panProg > 0.20 && zoomProg < 0.40);
    }

    // Draw the 7 black investigation strings sequentially across Evidence Board polaroids (Evidence_Board-002.png)
    updateEvidenceStrings(stringProg);

    // 1. 001 Performance Zoom-In -> 2. Match-Cut into zoom_in_001.png -> 3. Zoom-Out
    updateZoomMatchCut(zoomProg, vw, vh);

    // Staggered #90adc1 Korean typography reveal on wall.png (matches wall_002.png)
    if (wallKoLines.length) {
      const revealRanges = [
        [0.36, 0.46], // 지기구조 전문가
        [0.43, 0.53], // 브랜드 & 그래픽 디자이너
        [0.50, 0.60]  // AI 전문 디자이너로의 도약
      ];
      wallKoLines.forEach((line, idx) => {
        const [s, e] = revealRanges[idx] || [0.36, 0.48];
        const t = reducedMotion ? (dProg >= s ? 1 : 0) : smoothstep(s, e, dProg);
        const liftY = (1 - t) * 12;
        line.style.opacity = t.toFixed(4);
        line.style.transform = `translate(-50%, -50%) translateY(${liftY.toFixed(2)}px)`;
      });
    }

    // Horizontal progress bar visible during Horizontal #1 (and hides during vertical page_001 scroll)
    const hProg = horizontalDist > 0 ? clamp01(hOffset / horizontalDist) : 0;
    const inHoriz1 = hOffset > 40 && dProg < 0.03;
    if (horizontalHud) {
      horizontalHud.classList.toggle("is-visible", inHoriz1);
    }
    if (hHudFill) {
      hHudFill.style.width = `${(hProg * 100).toFixed(2)}%`;
    }

    // Activate Frameless Optical Convex Lens from cards onward, disabling smoothly inside #performance dashboard
    const inPerformance = performanceSection ? performanceSection.getBoundingClientRect().top < vh * 0.85 : false;
    magState.inHorizontal = hOffset > 20 && !inPerformance;
    syncMagnifierVisibility();

    // Animate the 8 Self-Profiling cards arcing & tucking into the Self-Profiling folder
    updateCardsIntoFolder(hOffset);

    // Scroll-driven crimson highlighter sweep under "문화 개선으로 조직 성장 기여"
    // Completes 100% by the time Junior -> Senior centers on screen (right before red_paper & paper detach!)
    if (jsRows) {
      const hlEls = jsRows.querySelectorAll(".js-red-highlight");
      hlEls.forEach((el) => {
        if (reducedMotion || dProg > 0) {
          el.style.setProperty("--hl-progress", "1");
          return;
        }
        const rect = el.getBoundingClientRect();
        const centerX = rect.left + rect.width * 0.5;
        const hlProg = smoothstep(vw * 0.96, vw * 0.70, centerX);
        el.style.setProperty("--hl-progress", hlProg.toFixed(4));
      });
    }

    // Detached Falling Paper Card ("조직이 더 잘 일할 수 있도록 만드는 사람")
    // Starts detaching right after red_paper.png completes (dProg: 0.145 -> 0.880), flutters past wall.png -> exits bottom
    if (paperMetrics.ready && fallingPaperCard && paperMetrics.sourceCard) {
      const fallT = clamp01((dProg - 0.145) / (0.880 - 0.145));

      if (fallT <= 0.001 || isEditing) {
        paperMetrics.sourceCard.classList.remove("is-detached");
        fallingPaperCard.style.visibility = "hidden";
        fallingPaperCard.style.opacity = "0";
      } else {
        paperMetrics.sourceCard.classList.add("is-detached");

        const startLeft = paperMetrics.startLeft;
        const startTop = paperMetrics.startTop;
        const cardW = paperMetrics.width;
        const cardH = paperMetrics.height;

        fallingPaperCard.style.width = `${cardW.toFixed(1)}px`;
        fallingPaperCard.style.minHeight = `${cardH.toFixed(1)}px`;

        if (fallT >= 0.999) {
          fallingPaperCard.style.visibility = "hidden";
          fallingPaperCard.style.opacity = "0";
        } else {
          fallingPaperCard.style.visibility = "visible";

          // Drift smoothly toward center of wall.png (aligned with the 3 downward arrows) with leaf-flutter sway
          const centerLeft = (vw - cardW) * 0.5;
          const driftX = smoothstep(0.05, 0.58, fallT);
          const swayAmp = reducedMotion ? 0 : Math.min(76, vw * 0.058);
          const swayX = Math.sin(fallT * Math.PI * 2.35) * swayAmp * Math.sin(fallT * Math.PI);
          const curX = startLeft + (centerLeft - startLeft) * driftX + swayX;

          // Natural paper drop curve: slow peel (0..0.22), steady float across wall.png (0.22..0.66), final plunge off bottom (0.66..1.0)
          const endY = vh + cardH + 110;
          const midY = vh * 0.44 - cardH * 0.5;
          let curY;
          if (fallT < 0.22) {
            const t1 = fallT / 0.22;
            curY = startTop + (midY - startTop) * 0.36 * (t1 * t1);
          } else if (fallT < 0.66) {
            const t2 = (fallT - 0.22) / 0.44;
            const yStart2 = startTop + (midY - startTop) * 0.36;
            const yEnd2 = vh * 0.62;
            curY = yStart2 + (yEnd2 - yStart2) * t2;
          } else {
            const t3 = (fallT - 0.66) / 0.34;
            const yStart3 = vh * 0.62;
            curY = yStart3 + (endY - yStart3) * (t3 * t3);
          }

          // Realistic 3D fluttering paper tilt & tumble
          const peelTilt = reducedMotion ? 0 : smoothstep(0, 0.16, fallT) * -7.5;
          const flutterZ = reducedMotion ? 0 : Math.sin(fallT * Math.PI * 2.35) * 13 * Math.sin(fallT * Math.PI);
          const flutterX = reducedMotion ? 0 : Math.sin(fallT * Math.PI * 1.9) * 22 * Math.sin(fallT * Math.PI);
          const flutterY = reducedMotion ? 0 : Math.cos(fallT * Math.PI * 2.1) * 15 * Math.sin(fallT * Math.PI);
          const scale = 1 - smoothstep(0.15, 0.85, fallT) * 0.08;
          const opacity = 1 - smoothstep(0.80, 0.98, fallT);

          fallingPaperCard.style.opacity = opacity.toFixed(4);
          fallingPaperCard.style.transform =
            `translate3d(${curX.toFixed(2)}px, ${curY.toFixed(2)}px, 0) ` +
            `rotateX(${flutterX.toFixed(2)}deg) rotateY(${flutterY.toFixed(2)}deg) rotateZ(${(peelTilt + flutterZ).toFixed(2)}deg) ` +
            `scale(${scale.toFixed(4)})`;
        }
      }
    }
  }

  function updateVisuals(scrollPx) {
    const vProg = verticalDist > 0 ? clamp01(scrollPx / verticalDist) : 0;
    const hOffset = Math.max(0, Math.min(horizontalDist, scrollPx - verticalDist));
    const dProg = dropDist > 0 ? clamp01((scrollPx - verticalDist - horizontalDist) / dropDist) : 0;
    const stringProg = stringDist > 0 ? clamp01((scrollPx - verticalDist - horizontalDist - dropDist) / stringDist) : 0;
    const zoomProg = zoomDist > 0 ? clamp01((scrollPx - verticalDist - horizontalDist - dropDist - stringDist) / zoomDist) : 0;

    // Instant one-scroll switch: as soon as user scrolls down even once (scrollY > 2px),
    // hide hero still image & logo immediately, reveal active film, and drop the 5 words fast off-screen!
    const videoActive = (window.scrollY > 2 || vProg > 0.001) && (!isEditing || vProg >= 0.78);
    stickyStage.classList.toggle("is-video-active", videoActive);

    // Scroll cue disappears immediately on first scroll
    if (scrollCue) scrollCue.style.opacity = videoActive ? "0" : "0.72";

    // Header dark scrim activates as soon as video mode is active
    siteHeader.classList.toggle("is-scrolled", videoActive);

    // Phase A (vProg 0.000 -> 0.400): Winaid Beat 1 Whip-Pan + Beat 2 Mid-Air Center Tracking + Beat 3 Eye-Level Floor Slam
    const filmProgress = clamp01(vProg / 0.665);
    currentFilmProgress = filmProgress;
    updateGlassDossier(filmProgress, vProg);

    // Hide outgoing Hero 3D glass layer cleanly once Crime Scene takes over at floor impact (vProg >= 0.41)
    if (filmLayer) {
      filmLayer.style.visibility = vProg >= 0.41 ? "hidden" : "visible";
    }

    // Subtle progress HUD during Winaid drop & 90° top-view crane orbit
    const showHud = videoActive && vProg < 0.665;
    if (filmHud) {
      filmHud.classList.toggle("is-visible", showHud);
    }
    if (hudFill) {
      hudFill.style.height = `${(filmProgress * 100).toFixed(2)}%`;
    }
    if (hudTime) {
      hudTime.textContent = `${Math.round(filmProgress * 100)}%`;
    }

    // Phase B (vProg 0.280 -> 0.960): Eye-Level Floor Slam -> 90° Top-View Crane Orbit -> Glass-Noir Crime Scene
    updateCrimeScene(vProg);

    // Phase C, D, E & F: Horizontal #1 -> Vertical Drop -> Black Strings -> 001 Zoom-In/Match-Cut/Zoom-Out -> Vertical page_001
    updateHorizontalAndDropStages(hOffset, dProg, stringProg, zoomProg);
  }

  let rafId = null;

  function tick() {
    const ease = reducedMotion ? 1 : 0.20;
    const diff = targetScrollPx - currentScrollPx;
    const pdx = pointerOffset.tx - pointerOffset.cx;
    const pdy = pointerOffset.ty - pointerOffset.cy;

    const needsScroll = Math.abs(diff) > 0.25;
    const needsPointer = Math.abs(pdx) > 0.002 || Math.abs(pdy) > 0.002;

    if (needsScroll || needsPointer) {
      currentScrollPx = needsScroll ? currentScrollPx + diff * ease : targetScrollPx;
      pointerOffset.cx = needsPointer ? pointerOffset.cx + pdx * 0.14 : pointerOffset.tx;
      pointerOffset.cy = needsPointer ? pointerOffset.cy + pdy * 0.14 : pointerOffset.ty;
      updateVisuals(currentScrollPx);
      rafId = requestAnimationFrame(tick);
    } else {
      currentScrollPx = targetScrollPx;
      pointerOffset.cx = pointerOffset.tx;
      pointerOffset.cy = pointerOffset.ty;
      updateVisuals(currentScrollPx);
      rafId = null;
    }
  }

  function onScroll() {
    targetScrollPx = computeScrollPx();
    const vTarget = verticalDist > 0 ? clamp01(targetScrollPx / verticalDist) : 0;
    const videoActive = (window.scrollY > 2 || vTarget > 0.001) && (!isEditing || vTarget >= 0.78);
    stickyStage.classList.toggle("is-video-active", videoActive);
    if (rafId === null) {
      rafId = requestAnimationFrame(tick);
    }
  }

  function onResize() {
    measureTabFallMetrics();
    updateRunwayLayout();
    syncConvexFilterBounds();
    onScroll();
  }

  // Forward horizontal trackpad swipes ONLY while inside Horizontal #1 (Profiling why we work -> Junior/Senior)
  window.addEventListener(
    "wheel",
    (e) => {
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY) && Math.abs(e.deltaX) > 2) {
        const y = window.scrollY;
        const inZone1 = y >= verticalDist - 40 && y <= verticalDist + horizontalDist + 20;
        if (inZone1) {
          e.preventDefault();
          window.scrollBy(0, e.deltaX);
        }
      }
    },
    { passive: false }
  );

  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onResize, { passive: true });

  // Auto-resize Performance Dashboard iframe (zero double scroll) & sync modal viewport / anchor jumps
  if (performanceIframe) {
    const syncIframeViewport = () => {
      if (!performanceIframe.contentWindow) return;
      const rect = performanceIframe.getBoundingClientRect();
      performanceIframe.contentWindow.postMessage(
        {
          type: "cnp-parent-viewport",
          top: Math.max(0, -rect.top),
          height: window.innerHeight || 800
        },
        "*"
      );
    };

    window.addEventListener("message", (e) => {
      if (e.source !== performanceIframe.contentWindow) return;
      const data = e.data;
      if (!data || typeof data !== "object") return;

      if (data.type === "cnp-dashboard-resize" && typeof data.height === "number" && data.height > 100) {
        performanceIframe.style.height = `${Math.ceil(data.height)}px`;
      } else if (data.type === "cnp-dashboard-scroll-to" && typeof data.offsetTop === "number") {
        const iframeTop = performanceIframe.getBoundingClientRect().top + window.scrollY;
        const headerOffset = siteHeader ? siteHeader.offsetHeight + 16 : 84;
        window.scrollTo({
          top: Math.max(0, Math.round(iframeTop + data.offsetTop - headerOffset)),
          behavior: "smooth"
        });
      } else if (data.type === "cnp-dashboard-modal-open") {
        syncIframeViewport();
      }
    });

    performanceIframe.addEventListener("load", () => {
      if (performanceIframe.contentWindow) {
        performanceIframe.contentWindow.postMessage({ type: "cnp-dashboard-ping" }, "*");
      }
    });
  }

  // Re-measure once webfont (Instrument Serif) finishes loading so heights/widths are exact
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => {
      measureTabFallMetrics();
      updateRunwayLayout();
      updateVisuals(currentScrollPx);
    });
  }

  // ------------------------------------------------------------------------
  // 7. Initialize
  // ------------------------------------------------------------------------
  renderContentToDOM();
  measureTabFallMetrics();
  updateRunwayLayout();
  targetScrollPx = computeScrollPx();
  currentScrollPx = targetScrollPx;
  updateVisuals(currentScrollPx);
})();
