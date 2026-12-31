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
  // Sync Profiling why we work Korean subtitle line break even with older cached localStorage edits
  if (content.chaptersIntro && DEFAULT_CONTENT.chaptersIntro && typeof content.chaptersIntro.noteKo === "string") {
    if (
      content.chaptersIntro.noteKo.includes("일하는 마음을 프로파일링") ||
      (content.chaptersIntro.noteKo.includes("일하는 이유와 책임에 대해") && !content.chaptersIntro.noteKo.includes("\n")) ||
      content.chaptersIntro.noteKo.includes("프로파일러란?") ||
      content.chaptersIntro.noteKo.includes("포트폴리오 브랜딩입니다.") ||
      content.chaptersIntro.noteKo.includes("아카이빙 브랜드입니다.") ||
      (content.chaptersIntro.noteKo.includes("프로수집러의") && !content.chaptersIntro.noteKo.includes("김지연"))
    ) {
      content.chaptersIntro.noteKo = DEFAULT_CONTENT.chaptersIntro.noteKo;
    }
  }
  // Sync Proposal 2027 copy even with older cached localStorage edits
  if (content.proposal2027 && DEFAULT_CONTENT.proposal2027 && Array.isArray(content.proposal2027.cards)) {
    const p0 = content.proposal2027.cards[0];
    const dp0 = DEFAULT_CONTENT.proposal2027.cards[0];
    if (p0 && dp0 && typeof p0.titleKo === "string" && (p0.titleKo.includes("반응형 웹페이지 제안") || p0.titleKo.includes("가상의 피부과 건물'\n반응형 Web 제안"))) {
      p0.titleKo = dp0.titleKo;
    }
    const p1 = content.proposal2027.cards[1];
    const dp1 = DEFAULT_CONTENT.proposal2027.cards[1];
    if (p1 && dp1) {
      if (typeof p1.titleKo === "string" && (p1.titleKo.includes("AI로 제작하는") || p1.titleKo.includes("가상의 데이터센터'\nAI SNS 계정 제안"))) {
        p1.titleKo = dp1.titleKo;
      }
      if (Array.isArray(p1.tags) && p1.tags[0] === "#SNS컨텐츠자동화발행") {
        p1.tags[0] = dp1.tags[0];
      }
    }
    const p2 = content.proposal2027.cards[2];
    const dp2 = DEFAULT_CONTENT.proposal2027.cards[2];
    if (!p2 && dp2) {
      content.proposal2027.cards[2] = JSON.parse(JSON.stringify(dp2));
    } else if (p2 && dp2 && typeof p2.titleKo === "string" && p2.titleKo.includes("팀장님들을 위한")) {
      p2.titleKo = dp2.titleKo;
      if (Array.isArray(p2.tags) && p2.tags[1] === "#팀리더십지원") {
        p2.tags[1] = dp2.tags[1];
      }
    }
    content.proposal2027.cards.forEach((card) => {
      if (card && !Array.isArray(card.tags)) card.tags = [];
    });
  }
  // Always use the latest mastered film sequence asset path regardless of older cached localStorage text edits
  if (content.film && DEFAULT_CONTENT.film) {
    content.film.framePathPattern = DEFAULT_CONTENT.film.framePathPattern;
  }
  // Ensure removed Senior copy edits & highlight removal update even if older localStorage edits exist
  if (content.juniorSenior && Array.isArray(content.juniorSenior.rows)) {
    const r1 = content.juniorSenior.rows[1];
    if (r1) {
      if (typeof r1.seniorKo === "string" && (r1.seniorKo.includes("과제 발굴") || r1.seniorKo.includes("문화 개선"))) {
        r1.seniorKo = DEFAULT_CONTENT.juniorSenior.rows[1].seniorKo;
      }
      if (typeof r1.seniorEn === "string" && (r1.seniorEn.includes("uncover new initiatives") || r1.seniorEn.includes("mentorship and culture"))) {
        r1.seniorEn = DEFAULT_CONTENT.juniorSenior.rows[1].seniorEn;
      }
      delete r1.seniorHighlight;
    }
    const r2 = content.juniorSenior.rows[2];
    if (r2) {
      if (typeof r2.seniorKo === "string" && r2.seniorKo.includes("선제적 이슈 발굴")) {
        r2.seniorKo = DEFAULT_CONTENT.juniorSenior.rows[2].seniorKo;
      }
      if (typeof r2.seniorEn === "string" && r2.seniorEn.includes("Spots issues early")) {
        r2.seniorEn = DEFAULT_CONTENT.juniorSenior.rows[2].seniorEn;
      }
    }
  }
  // Sync Self-Profiling cards to latest 8-card deck & updated copy even with older localStorage edits
  if (Array.isArray(content.selfProfiling) && Array.isArray(DEFAULT_CONTENT.selfProfiling)) {
    const hasRemovedCard = content.selfProfiling.some(
      (card) =>
        card &&
        typeof card.title === "string" &&
        (card.title.includes("모든 일을 잘해내야만") || card.title.includes("나와 다른 방식으로 일하는 사람에게서도"))
    );
    if (hasRemovedCard || content.selfProfiling.length !== DEFAULT_CONTENT.selfProfiling.length) {
      content.selfProfiling = structuredClone(DEFAULT_CONTENT.selfProfiling);
    } else {
      const targetCard = content.selfProfiling.find(
        (card) => card && typeof card.title === "string" && card.title.includes("나는 어떤 사람들과 함께")
      );
      const defaultTarget = DEFAULT_CONTENT.selfProfiling.find(
        (card) => card && typeof card.title === "string" && card.title.includes("나는 어떤 사람들과 함께")
      );
      if (targetCard && defaultTarget && typeof targetCard.body === "string" && !targetCard.body.includes("서로의 생각을 나누고")) {
        targetCard.body = defaultTarget.body;
      }
    }
  }

  // DOM References
  const siteHeader = document.getElementById("site-header");
  const runway = document.getElementById("hero-runway");
  const stickyStage = document.getElementById("sticky-stage");
  const heroOrbitCanvas = document.getElementById("hero-orbit-canvas");
  const heroLayer = document.getElementById("hero-layer");
  const heroPlateStage = document.getElementById("hero-plate-stage");
  const heroLogoOverlay = document.getElementById("hero-logo-overlay");
  const folderTabs = Array.from(document.querySelectorAll(".folder-tab"));
  const filmLayer = document.getElementById("film-layer");
  const glassStudioBackdrop = filmLayer ? filmLayer.querySelector(".glass-studio-backdrop") : null;
  const glassDossierStage = document.getElementById("glass-dossier-stage");
  const hero3dStack = document.getElementById("hero-3d-stack");
  const hero3dRest = document.getElementById("hero-3d-rest");
  const heroSpillSheets = Array.from(document.querySelectorAll(".hero-spill-sheet"));
  const dropSpeedLines = document.getElementById("drop-speed-lines");
  const winaidVBlurFe = document.getElementById("winaid-vblur-fe");
  const winaidFallEnv = document.getElementById("winaid-fall-env");
  const winaidFallColumns = document.getElementById("winaid-fall-columns");
  const winaidFallStreaks = document.getElementById("winaid-fall-streaks");
  const winaidFallBokeh = document.getElementById("winaid-fall-bokeh");
  const winaidAirMagWrap = document.getElementById("winaid-air-mag-wrap");
  const winaidAirMag = document.getElementById("winaid-air-mag");
  const winaidLayer = document.getElementById("winaid-layer");
  const winaidStageBox = document.getElementById("winaid-stage-box");
  const winaidCycloramaWall = document.getElementById("winaid-cyclorama-wall");
  const winaidStudioVeil = document.getElementById("winaid-studio-veil");
  const winaidFloorPlane = document.getElementById("winaid-floor-plane");
  const winaidImpactShadow = document.getElementById("winaid-impact-shadow");
  const winaidImpactRipple = document.getElementById("winaid-impact-ripple");
  const winaidFloorMagStage = document.getElementById("winaid-floor-mag-stage");
  const winaidTopMagRig = document.getElementById("winaid-top-mag-rig");
  const winaidTopPhoto = document.getElementById("winaid-top-photo");
  const winaidLensRimAnchor = document.getElementById("winaid-lens-rim-anchor");
  const winaidLensRefractWrap = document.getElementById("winaid-lens-refract-wrap");
  const winaidTopPrismCanvas = document.querySelector(".winaid-lens-aperture .winaid-lens-prism-canvas");
  const winaidSideMagWrap = document.getElementById("winaid-side-mag-wrap");
  const winaidSideMagShadow = document.getElementById("winaid-side-mag-shadow");
  const winaidSideMagBody = document.getElementById("winaid-side-mag-body");
  const winaidSideLensAperture = document.getElementById("winaid-side-lens-aperture");
  const winaidSideLensRefractWrap = document.getElementById("winaid-side-lens-refract-wrap");
  const scrollCue = document.getElementById("scroll-cue");
  const heroScrollArrow = document.getElementById("hero-scroll-arrow");
  const btnHeaderToHero = document.getElementById("btn-header-to-hero");
  const btnHeroToBoard = document.getElementById("btn-hero-to-board");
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
  const futureCardsRunway = document.getElementById("future-cards-runway");
  let whaUnlocked = false;
  let closeWhyHowArchiveFn = null;
  let stopProposalTypingFn = null;
  let stopEndingTypingFn = null;
  const futureCardsLayer = document.getElementById("future-cards-layer");
  const futureCardsTrack = document.getElementById("future-cards-track");
  const futureCardsCue = document.getElementById("future-cards-cue");
  const spToWhaBtn = document.getElementById("sp-to-wha-btn");
  const introSlideEl = document.getElementById("h-intro-slide");
  const introCopyAnchor = document.getElementById("intro-copy-anchor");
  const introCopy = document.getElementById("intro-copy");
  const introHeading = document.getElementById("intro-heading");
  const introNote = document.getElementById("intro-note");
  const hScrollHint = document.getElementById("h-scroll-hint");
  const winaidFloorTypo = document.querySelector(".winaid-floor-typo");
  const profilingRaysSvg = document.getElementById("profiling-rays-svg");
  const wallEvidenceLayer = document.getElementById("wall-evidence-layer");
  const wallSlide = document.getElementById("wall-slide");
  const wallKoLines = Array.from(document.querySelectorAll(".wall-ko-line"));
  const evidenceStageBox = document.getElementById("evidence-stage-box");
  const evidenceStringsSvg = document.getElementById("evidence-strings-svg");
  const eh001Link = document.querySelector(".evidence-hotspot.eh-001");
  const ebPolaroid001 = document.querySelector(".eb-polaroid-001");
  const ebCap001 = document.querySelector(".eb-cap-001");
  const ebPerfVideo = document.getElementById("eb-perf-video");
  const zoomPerfVideo = document.getElementById("zoom-perf-video");
  const zoomInLayer = document.getElementById("zoom-in-layer");

  // Rock-solid silent inline video playback manager for 001 Performance Polaroid (Evidence Board + Zoom-In Match-Cut)
  const perfVideoState = { ebWant: false, zoomWant: false };

  function ensurePerfVideoPlaying(vid) {
    if (!vid) return;
    vid.muted = true;
    vid.defaultMuted = true;
    vid.playsInline = true;
    vid.loop = true;
    if (vid.readyState === 0) {
      try { vid.load(); } catch { }
    }
    if (vid.paused) {
      const p = vid.play();
      if (p && typeof p.catch === "function") p.catch(() => { });
    }
  }

  [
    { el: ebPerfVideo, key: "ebWant" },
    { el: zoomPerfVideo, key: "zoomWant" }
  ].forEach(({ el, key }) => {
    if (!el) return;
    el.muted = true;
    el.defaultMuted = true;
    el.playsInline = true;
    el.loop = true;
    ["loadedmetadata", "loadeddata", "canplay", "canplaythrough", "stalled"].forEach((evt) => {
      el.addEventListener(evt, () => {
        if (perfVideoState[key] && el.paused) ensurePerfVideoPlaying(el);
      });
    });
  });

  const retryVisiblePerfVideos = () => {
    if (perfVideoState.ebWant) ensurePerfVideoPlaying(ebPerfVideo);
    if (perfVideoState.zoomWant) ensurePerfVideoPlaying(zoomPerfVideo);
  };
  window.addEventListener("wheel", retryVisiblePerfVideos, { passive: true });
  window.addEventListener("touchstart", retryVisiblePerfVideos, { passive: true });
  window.addEventListener("pointerdown", retryVisiblePerfVideos, { passive: true });
  const zoomInStageBox = document.getElementById("zoom-in-stage-box");
  const performanceSection = document.getElementById("performance-dashboard");
  const performanceIframe = document.getElementById("performance-dashboard-iframe");
  const seniorSlide = document.getElementById("junior-senior");
  const seniorRedBg = document.getElementById("senior-red-bg");
  const fallingPaperCard = document.getElementById("falling-paper-card");
  const fpKo = document.getElementById("fp-ko");
  const fpEn = document.getElementById("fp-en");
  const backToTopBtn = document.getElementById("back-to-top");
  const lensNextCue = document.getElementById("lens-next-cue");
  const orbitCardNav = document.getElementById("orbit-card-nav");
  const orbitNavPrev = document.getElementById("orbit-nav-prev");
  const orbitNavNext = document.getElementById("orbit-nav-next");
  const orbitNavCounter = document.getElementById("orbit-nav-counter");

  const postEbNav = document.getElementById("post-eb-nav");
  const btnReturnHero = document.getElementById("btn-return-hero");
  const btnReturnBoard = document.getElementById("btn-return-board");
  const btnThemeToggle = document.getElementById("btn-theme-toggle");
  const btnEditToggle = document.getElementById("btn-edit-toggle");
  const btnEditLabel = document.getElementById("btn-edit-label");
  const editorActions = document.getElementById("editor-actions");
  const btnExportConfig = document.getElementById("btn-export-config");
  const btnResetText = document.getElementById("btn-reset-text");
  const toastEl = document.getElementById("toast");
  const magnifierCursor = document.getElementById("magnifier-cursor");

  // Helper: preserve Instrument Serif's authentic connected 'fi' OpenType ligature across ALL serif text
  const SERIF_LIGATURE_SELECTOR =
    ".hero-title-word, .chapters-heading, .chapters-heading .editable-field, .wha-card-title, .wha-title, .chapter-title, .eb-title, .eb-header-title, .wall-en-line, .tab-label, .end-title, .zoom-in-title";

  function renderWithFiLigature(el, text) {
    if (!el || typeof text !== "string") return;
    if (!text.includes("fi") && !text.includes("©")) {
      el.textContent = text;
      return;
    }
    const isHeroWord = el.classList.contains("hero-title-word");
    const ligClass = isHeroWord ? "hero-fi-ligature" : "fi-ligature";
    const parts = text.split(/(fi|©)/g);
    el.textContent = "";
    parts.forEach((part) => {
      if (part === "fi") {
        const span = document.createElement("span");
        span.className = ligClass;
        span.textContent = "fi";
        el.appendChild(span);
      } else if (part === "©") {
        const span = document.createElement("span");
        span.className = "serif-copy";
        span.textContent = "©";
        el.appendChild(span);
      } else if (part) {
        el.appendChild(document.createTextNode(part));
      }
    });
  }

  function renderWithInlineCopy(el, text) {
    if (!el || typeof text !== "string") return;
    if (!text.includes("©")) {
      el.textContent = text;
      return;
    }
    const parts = text.split(/(©)/g);
    el.textContent = "";
    parts.forEach((part) => {
      if (part === "©") {
        const span = document.createElement("span");
        span.className = "inline-copy";
        span.textContent = "©";
        el.appendChild(span);
      } else if (part) {
        el.appendChild(document.createTextNode(part));
      }
    });
  }

  // ------------------------------------------------------------------------
  // 1. Render Editable Content & Sync Chapters
  // ------------------------------------------------------------------------
  function renderContentToDOM() {
    document.title = content.meta.pageTitle;

    document.querySelectorAll(".editable-field[data-path]").forEach((el) => {
      const val = getByPath(content, el.dataset.path);
      if (typeof val === "string") {
        if (el.matches(SERIF_LIGATURE_SELECTOR)) {
          renderWithFiLigature(el, val);
        } else if (val.includes("©")) {
          renderWithInlineCopy(el, val);
        } else {
          el.textContent = val;
        }
      }
    });

    document.querySelectorAll("[data-mirror]").forEach((el) => {
      const val = getByPath(content, el.dataset.mirror);
      if (typeof val === "string") {
        if (el.matches(SERIF_LIGATURE_SELECTOR)) {
          renderWithFiLigature(el, val);
        } else {
          el.textContent = val;
        }
      }
    });

    renderSelfProfiling();
    renderWhyHowArchive();
    renderJuniorSenior();
    renderProposalTags();
    renderChapters();
  }

  function renderProposalTags() {
    if (!content.proposal2027 || !Array.isArray(content.proposal2027.cards)) return;
    document.querySelectorAll(".proposal-chip-row[data-proposal-tags]").forEach((row) => {
      const cardIdx = Number(row.dataset.proposalTags);
      const card = content.proposal2027.cards[cardIdx];
      if (!card) return;
      if (!Array.isArray(card.tags)) card.tags = [];

      row.innerHTML = "";
      card.tags.forEach((tag, tagIdx) => {
        const wrap = document.createElement("span");
        wrap.className = "proposal-chip-wrap";

        const chip = document.createElement("span");
        chip.className = "proposal-chip editable-field";
        chip.dataset.path = `proposal2027.cards.${cardIdx}.tags.${tagIdx}`;
        chip.textContent = typeof tag === "string" ? tag : "";

        const removeBtn = document.createElement("button");
        removeBtn.type = "button";
        removeBtn.className = "proposal-chip-remove";
        removeBtn.setAttribute("aria-label", "해시태그 삭제");
        removeBtn.title = "삭제";
        removeBtn.textContent = "×";
        removeBtn.addEventListener("click", (e) => {
          e.preventDefault();
          e.stopPropagation();
          if (!isEditing) return;
          card.tags.splice(tagIdx, 1);
          persistContent();
          renderProposalTags();
          applyEditableAttributes(isEditing);
        });

        wrap.appendChild(chip);
        wrap.appendChild(removeBtn);
        row.appendChild(wrap);
      });

      const addBtn = document.createElement("button");
      addBtn.type = "button";
      addBtn.className = "proposal-chip-add";
      addBtn.setAttribute("aria-label", "해시태그 추가");
      addBtn.textContent = "+ 태그 추가";
      addBtn.addEventListener("click", (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (!isEditing) return;
        const newIdx = card.tags.length;
        card.tags.push("#새태그");
        persistContent();
        renderProposalTags();
        applyEditableAttributes(isEditing);
        const newChip = row.querySelector(`.proposal-chip[data-path="proposal2027.cards.${cardIdx}.tags.${newIdx}"]`);
        if (newChip) {
          newChip.focus();
          const sel = window.getSelection();
          if (sel) {
            const range = document.createRange();
            range.selectNodeContents(newChip);
            sel.removeAllRanges();
            sel.addRange(range);
          }
        }
      });
      row.appendChild(addBtn);
    });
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
        <article class="js-card js-card-senior" data-senior-row="${idx}">
          <div class="js-senior-glow-stage" aria-hidden="true">
            <span class="js-senior-red-orb orb-a"></span>
            <span class="js-senior-red-orb orb-b"></span>
          </div>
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
          <div class="wha-folder-3d-shell" aria-hidden="true">
            <img src="assets/folder_3d_dark.png?v=f3d1" alt="" class="wha-folder-3d-img is-folder-dark" width="860" height="1160" decoding="async" />
            <img src="assets/folder_3d_light.png?v=f3d1" alt="" class="wha-folder-3d-img is-folder-light" width="860" height="1160" decoding="async" />
          </div>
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

      renderWithFiLigature(article.querySelector(".wha-card-title"), card.title);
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

  // Exact 4x2 order from assets/card_back_8.png
  const CARD_BACK_ORDER = [0, 3, 5, 8, 6, 9, 7, 4];

  function renderSelfProfiling() {
    if (!selfProfilingGrid || !Array.isArray(content.selfProfiling)) return;
    selfProfilingGrid.innerHTML = "";

    const baseItems = content.selfProfiling;
    const baseLen = baseItems.length;
    // 2x card density for full 3D radial turbine wheel with lighter GPU cost
    const totalOrbitCards = baseLen * 2;

    for (let idx = 0; idx < totalOrbitCards; idx++) {
      const contentIdx = idx % baseLen;
      const backId = CARD_BACK_ORDER[contentIdx % CARD_BACK_ORDER.length];
      const item = baseItems[contentIdx];
      const isClone = idx >= baseLen;
      const card = document.createElement("article");
      card.className = "profile-card" + (isClone ? " is-orbit-clone" : "");
      card.dataset.cardIndex = String(idx);
      card.dataset.contentIndex = String(contentIdx);
      card.dataset.rackSide = idx < totalOrbitCards / 2 ? "left" : "right";
      if (isClone) card.setAttribute("aria-hidden", "true");

      const titleAttr = isClone ? `data-mirror="selfProfiling.${contentIdx}.title"` : `data-path="selfProfiling.${contentIdx}.title"`;
      const bodyAttr = isClone ? `data-mirror="selfProfiling.${contentIdx}.body"` : `data-path="selfProfiling.${contentIdx}.body"`;

      card.innerHTML = `
        <div class="profile-card-front">
          <div class="profile-card-copy">
            <h3 class="profile-card-title${isClone ? "" : " editable-field"}" ${titleAttr}></h3>
            <p class="profile-card-body${isClone ? "" : " editable-field"}" ${bodyAttr}></p>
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
        </div>
        <div class="profile-card-back" aria-hidden="true" style="background-image: url('assets/card_backs/back_${backId}.jpg');"></div>
      `;

      card.querySelector(".profile-card-title").textContent = item.title;
      card.querySelector(".profile-card-body").textContent = item.body;
      card.addEventListener("pointerenter", () => {
        if (!isEditing) cardOrbitState.hoveredIdx = idx;
      });
      card.addEventListener("pointerleave", () => {
        if (cardOrbitState.hoveredIdx === idx) cardOrbitState.hoveredIdx = -1;
      });
      card.addEventListener("click", (e) => {
        if (isEditing || cardOrbitState.lastUnfoldProg >= 0.25) return;
        e.stopPropagation();
        launchLeadCardUnfold(contentIdx, 360);
      });
      selfProfilingGrid.appendChild(card);
    }

    // Floating blurred background specimens matching assets/card_back_8.png 4x2 order
    const bgLayer = document.createElement("div");
    bgLayer.className = "cards-bg-objects";
    bgLayer.setAttribute("aria-hidden", "true");
    const floatPresets = [
      { dur: "9.2s", delay: "-0.8s", dx: "7px", dy: "-14px", rot: "2.4deg" },
      { dur: "10.6s", delay: "-3.1s", dx: "-6px", dy: "-11px", rot: "-2.8deg" },
      { dur: "8.8s", delay: "-1.9s", dx: "5px", dy: "-16px", rot: "1.8deg" },
      { dur: "11.4s", delay: "-4.4s", dx: "-8px", dy: "-12px", rot: "-2.2deg" },
      { dur: "10.2s", delay: "-2.5s", dx: "-5px", dy: "-13px", rot: "2.6deg" },
      { dur: "9.5s", delay: "-5.0s", dx: "8px", dy: "-10px", rot: "-1.9deg" },
      { dur: "11.0s", delay: "-1.2s", dx: "-7px", dy: "-15px", rot: "2.1deg" },
      { dur: "9.8s", delay: "-3.7s", dx: "6px", dy: "-12px", rot: "-2.5deg" }
    ];
    CARD_BACK_ORDER.forEach((backId, slotIdx) => {
      const p = floatPresets[slotIdx % floatPresets.length];
      const cell = document.createElement("div");
      cell.className = "cards-bg-obj";
      const img = document.createElement("div");
      img.className = "cards-bg-obj-img";
      img.style.backgroundImage = `url('assets/card_backs/back_${backId}.jpg')`;
      img.style.setProperty("--obj-dur", p.dur);
      img.style.setProperty("--obj-delay", p.delay);
      img.style.setProperty("--obj-dx", p.dx);
      img.style.setProperty("--obj-dy", p.dy);
      img.style.setProperty("--obj-rot", p.rot);
      cell.appendChild(img);
      bgLayer.appendChild(cell);
    });
    selfProfilingGrid.appendChild(bgLayer);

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
  // 1b. Dark / Light Theme Switch Controller (synced with localStorage & iframe)
  // ------------------------------------------------------------------------
  const THEME_STORAGE_KEY = "profiler_theme_v1";
  let currentTheme = "dark";
  let lastThemeZone = "dark";

  function syncThemeToIframe(theme) {
    if (!performanceIframe || !performanceIframe.contentWindow) return;
    try {
      performanceIframe.contentWindow.postMessage({ type: "cnp-parent-theme", theme }, "*");
    } catch {
      // Ignore cross-frame messaging issues before iframe ready
    }
  }

  function applyTheme(theme, persist) {
    currentTheme = theme === "light" ? "light" : "dark";
    document.documentElement.dataset.theme = currentTheme;
    const isLight = currentTheme === "light";

    if (btnThemeToggle) {
      btnThemeToggle.setAttribute("aria-checked", String(isLight));
      btnThemeToggle.setAttribute("aria-label", isLight ? "다크모드 전환" : "라이트모드 전환");
    }
    if (persist) {
      try {
        localStorage.setItem(THEME_STORAGE_KEY, currentTheme);
      } catch {
        // Ignore storage quota issues
      }
    }
    syncThemeToIframe(currentTheme);
  }

  function syncThemeToggleVisibility(panProg = 0) {
    const perf001El = document.getElementById("performance");
    if (!perf001El) return;
    const vh = window.innerHeight || 800;
    const perfRect = perf001El.getBoundingClientRect();
    const isInPerfProfile = perfRect.top <= vh * 0.45 && perfRect.bottom >= vh * 0.35;
    const role003El = document.getElementById("role-expansion");
    const future004El = document.getElementById("future-vision");
    const endingPageEl = document.getElementById("ending-page");
    const isIn003 = Boolean(role003El && role003El.getBoundingClientRect().top <= vh * 0.45 && role003El.getBoundingClientRect().bottom >= vh * 0.35);
    const isIn004 = Boolean(future004El && future004El.getBoundingClientRect().top <= vh * 0.45 && future004El.getBoundingClientRect().bottom >= vh * 0.35);
    const isInThemeToggleZone = isInPerfProfile || isIn003 || isIn004;
    const isInEnding = Boolean(endingPageEl && endingPageEl.getBoundingClientRect().top <= vh * 0.48);
    const inPostEb = !isEditing && perfRect.top <= vh * 0.45;
    const inEvidenceBoard = !isEditing && !inPostEb && panProg >= 0.85 && !stickyStage.classList.contains("is-eb-diving");
    if (siteHeader && isInEnding) {
      siteHeader.classList.remove("is-hidden-vertical");
      siteHeader.classList.remove("is-cards-minimal");
    }
    if (btnThemeToggle) {
      const showToggle = !isEditing && isInThemeToggleZone;
      btnThemeToggle.classList.toggle("is-visible", showToggle);
    }
    const themeZone = isInThemeToggleZone ? "manual" : "dark";
    if (themeZone !== lastThemeZone) {
      lastThemeZone = themeZone;
      if (themeZone === "dark" && currentTheme !== "dark") {
        applyTheme("dark", false);
      }
    }
    if (postEbNav) {
      postEbNav.classList.toggle("is-visible", !isInEnding && (inPostEb || inEvidenceBoard));
      postEbNav.classList.toggle("is-home-only", inEvidenceBoard);
    }
  }

  applyTheme("dark", false);

  if (btnThemeToggle) {
    btnThemeToggle.addEventListener("click", () => {
      applyTheme(currentTheme === "light" ? "dark" : "light", false);
    });
  }

  function goHomeHero() {
    if (isEditing) return;
    cancelOneScrollDrop();
    window.scrollTo({ top: 0, behavior: "instant" });
    targetScrollPx = 0;
    currentScrollPx = 0;
    updateVisuals(0);
  }

  if (btnReturnHero) {
    btnReturnHero.addEventListener("click", goHomeHero);
  }

  const headerHomeLink = document.getElementById("header-home-link");
  if (headerHomeLink) {
    headerHomeLink.addEventListener("click", goHomeHero);
    headerHomeLink.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        goHomeHero();
      }
    });
  }

  if (btnReturnBoard) {
    btnReturnBoard.addEventListener("click", () => {
      cancelOneScrollDrop();
      const targetPx = getEvidenceBoardPx();
      const targetY = Math.round(getRunwayTop() + targetPx);
      window.scrollTo({ top: targetY, behavior: "instant" });
      targetScrollPx = targetPx;
      currentScrollPx = targetPx;
      updateVisuals(targetPx);
    });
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

    const newText = (el.innerText || "").replace(/\r\n/g, "\n").replace(/\n$/, "");
    setByPath(content, path, newText);
    persistContent();

    document.querySelectorAll(`.editable-field[data-path="${path}"]`).forEach((other) => {
      if (other !== el) other.textContent = newText;
    });
    document.querySelectorAll(`[data-mirror="${path}"]`).forEach((mirror) => {
      if (mirror.matches(SERIF_LIGATURE_SELECTOR)) {
        renderWithFiLigature(mirror, newText);
      } else {
        mirror.textContent = newText;
      }
    });

    measureTabFallMetrics();
  }

  function handleEditableKeydown(e) {
    if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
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
    if (isEditing && typeof resetLensTextScramble === "function") {
      resetLensTextScramble(true);
    }
    if (isEditing && typeof resetHeroTitleScramble === "function") {
      resetHeroTitleScramble();
    }
    if (isEditing && typeof stopProposalTypingFn === "function") {
      stopProposalTypingFn(true);
    }
    if (isEditing && typeof stopEndingTypingFn === "function") {
      stopEndingTypingFn(true);
    }
    document.body.classList.toggle("is-editing", isEditing);
    btnEditToggle.setAttribute("aria-pressed", String(isEditing));
    btnEditLabel.textContent = isEditing ? "Done Editing" : "Edit Text";
    editorActions.hidden = !isEditing;
    applyEditableAttributes(isEditing);

    if (isEditing) {
      profilingGeoCache.valid = false;
      const vNow = verticalDist > 0 ? clamp01(window.scrollY / verticalDist) : 0;
      if (window.scrollY > 10 && vNow < 0.78) {
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
      updateVisuals(currentScrollPx);
      syncMagnifierVisibility();
      syncThemeToggleVisibility();
      showToast("편집 모드 활성화 — 텍스트를 클릭해 바로 수정하세요.");
    } else {
      profilingGeoCache.valid = false;
      document.querySelectorAll(SERIF_LIGATURE_SELECTOR).forEach((el) => {
        const p = el.dataset.path || el.dataset.mirror;
        if (!p) return;
        const val = getByPath(content, p);
        if (typeof val === "string") renderWithFiLigature(el, val);
      });
      measureTabFallMetrics();
      updateRunwayLayout();
      updateVisuals(currentScrollPx);
      syncMagnifierVisibility();
      syncThemeToggleVisibility();
      showToast("텍스트 변경사항이 저장되었습니다.");
    }
  }

  btnEditToggle.addEventListener("click", () => setEditMode(!isEditing));

  function scrollToChapterById(chapterId) {
    cancelOneScrollDrop();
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
      e.preventDefault();
      if (isEditing) return;
      e.stopPropagation();
      triggerOneScrollDrop("down");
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
        const chapterId = href.slice(1);
        cancelOneScrollDrop();
        if (
          chapterId === "performance" &&
          !reducedMotion &&
          typeof window.__startEvidenceDive === "function" &&
          window.__startEvidenceDive()
        ) {
          return;
        }
        scrollToChapterById(chapterId);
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
      navigator.clipboard.writeText(fileStr).catch(() => { });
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
      cancelOneScrollDrop();
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  if (heroScrollArrow) {
    heroScrollArrow.addEventListener("click", (e) => {
      e.stopPropagation();
      triggerOneScrollDrop("down");
    });
  }

  if (btnHeaderToHero) {
    btnHeaderToHero.addEventListener("click", (e) => {
      e.stopPropagation();
      if (isEditing) return;
      cancelOneScrollDrop();
      window.scrollTo({ top: 0, behavior: "instant" });
      targetScrollPx = 0;
      currentScrollPx = 0;
      updateVisuals(0);
    });
  }

  if (btnHeroToBoard) {
    btnHeroToBoard.addEventListener("click", (e) => {
      e.stopPropagation();
      if (isEditing) return;
      cancelOneScrollDrop();
      const targetPx = getEvidenceBoardPx();
      const targetY = Math.round(getRunwayTop() + targetPx);
      window.scrollTo({ top: targetY, behavior: "instant" });
      targetScrollPx = targetPx;
      currentScrollPx = targetPx;
      updateVisuals(targetPx);
    });
  }

  if (stickyStage) {
    stickyStage.addEventListener("click", (e) => {
      if (isEditing || dropAnim.active) return;
      if (
        e.target &&
        e.target.closest &&
        e.target.closest("a, button, #editor-dock, #btn-theme-toggle, #hero-board-shortcut, #top-right-controls")
      ) {
        return;
      }
      if (!stickyStage.classList.contains("is-video-active") && window.scrollY <= 4) {
        triggerOneScrollDrop("down");
        return;
      }
      const scrollPx = computeScrollPx();
      const evidenceLandPx = getEvidenceBoardLandPx();
      if (scrollPx > 4 && scrollPx < evidenceLandPx - 28) {
        handleVerticalStepTrigger("down");
      }
    });
  }

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // ------------------------------------------------------------------------
  // 2b. Hero Cosmic Gravitational Orbit Simulation (Tiny Rolling Digit Particles)
  //     Particles orbit an invisible central mass with gravitational attraction,
  //     stay strictly outside the 6-sheet glass file silhouette, and physically
  //     ricochet off the 2mm crystal edges with a rolling jolt & micro contact glint.
  // ------------------------------------------------------------------------
  const heroOrbitSim = (() => {
    if (!heroOrbitCanvas) return { setActive() { }, resize() { } };
    const ctx = heroOrbitCanvas.getContext("2d");
    if (!ctx) return { setActive() { }, resize() { } };

    let vw = window.innerWidth || 1280;
    let vh = window.innerHeight || 800;
    let dpr = Math.min(2, window.devicePixelRatio || 1);
    let active = true;
    let raf = null;
    let lastTime = 0;
    let elapsedTotal = 0;

    // Exact outer silhouette of the 6-sheet glass file stack in 187.83%-tall artboard normalized coords (0..1)
    // Traced 1:1 from .spill-sheet-0..5 & completed 2mm crystal bottom staircase rims
    const GLASS_SILHOUETTE_UV = [
      [0.196, 0.111], // sheet-0 top-left corner
      [0.285, 0.107], // before sheet-0 tab
      [0.293, 0.075], // sheet-0 tab top-left
      [0.449, 0.071], // sheet-0 tab top-right
      [0.457, 0.100], // after sheet-0 tab
      [1.005, 0.080], // top-right edge
      [1.005, 0.798], // sheet-5 bottom-right crystal rim
      [0.382, 0.824], // sheet-5 bottom-left crystal rim
      [0.382, 0.792], // step to sheet-4
      [0.345, 0.794], // sheet-4 bottom-left
      [0.345, 0.758], // step to sheet-3
      [0.308, 0.760], // sheet-3 bottom-left
      [0.308, 0.724], // step to sheet-2
      [0.271, 0.726], // sheet-2 bottom-left
      [0.271, 0.690], // step to sheet-1
      [0.234, 0.692], // sheet-1 bottom-left
      [0.234, 0.656], // step to sheet-0
      [0.196, 0.658]  // sheet-0 bottom-left
    ];

    let glassPoly = [];
    let glassBounds = { minX: 9999, maxX: 0, minY: 9999, maxY: 0 };
    let textRects = [];
    let stageMetrics = { left: 0, top: 0, width: 1280, height: 720 };

    function updateTextColliders() {
      const rects = [];

      // 1. Header text lines ("Jiyeon Kim", "Creative Portfolio", center metadata, right email/copyright) + theme switch
      if (siteHeader) {
        siteHeader.querySelectorAll(".header-line").forEach((line) => {
          const range = document.createRange();
          range.selectNodeContents(line);
          const r = range.getBoundingClientRect();
          if (r.width > 4 && r.height > 4) {
            rects.push({ x0: r.left - 3, y0: r.top - 2, x1: r.right + 3, y1: r.bottom + 2 });
          }
        });
        const themeBtn = document.getElementById("btn-theme-toggle");
        if (themeBtn && themeBtn.classList.contains("is-visible")) {
          const br = themeBtn.getBoundingClientRect();
          if (br.width > 4 && br.height > 4) {
            rects.push({ x0: br.left - 2, y0: br.top - 2, x1: br.right + 2, y1: br.bottom + 2 });
          }
        }
      }

      // 2. Oversized Hero "Profiler ©" title — per-glyph tight ink bounds so particles dip into letter valleys (above r, o, e) and bounce off each letter!
      const titleLockup = document.getElementById("hero-title-lockup");
      if (titleLockup) {
        const wordEl = titleLockup.querySelector(".hero-title-word");
        if (wordEl) {
          const walker = document.createTreeWalker(wordEl, NodeFilter.SHOW_TEXT);
          let node;
          while ((node = walker.nextNode())) {
            const txt = node.nodeValue || "";
            if (!txt.trim()) continue;
            const isFiLig = node.parentElement && node.parentElement.classList.contains("hero-fi-ligature");
            if (isFiLig) {
              const range = document.createRange();
              range.selectNodeContents(node);
              const r = range.getBoundingClientRect();
              if (r.width > 2 && r.height > 4) {
                rects.push({
                  x0: r.left,
                  y0: r.top + r.height * 0.05,
                  x1: r.right,
                  y1: r.bottom - r.height * 0.04
                });
              }
              continue;
            }
            for (let i = 0; i < txt.length; i++) {
              const ch = txt[i];
              if (/\s/.test(ch)) continue;
              const range = document.createRange();
              range.setStart(node, i);
              range.setEnd(node, i + 1);
              const r = range.getBoundingClientRect();
              if (r.width > 2 && r.height > 4) {
                const isTall = /[A-Z0-9bdfhkltfi]/.test(ch);
                const topFrac = isTall ? 0.05 : 0.35;
                rects.push({
                  x0: r.left,
                  y0: r.top + r.height * topFrac,
                  x1: r.right,
                  y1: r.bottom - r.height * 0.04
                });
              }
            }
          }
        }
        const copyEl = titleLockup.querySelector(".hero-title-copy");
        if (copyEl) {
          const r = copyEl.getBoundingClientRect();
          if (r.width > 2 && r.height > 2) {
            rects.push({ x0: r.left - 1, y0: r.top - 1, x1: r.right + 1, y1: r.bottom + 1 });
          }
        }
      }

      // 3. Folder tab words (Q&A, Future Vision, Role Expansion, Proactive, Performance)
      folderTabs.forEach((tab) => {
        const lbl = tab.querySelector(".tab-label");
        if (!lbl) return;
        const r = lbl.getBoundingClientRect();
        if (r.width > 4 && r.height > 4) {
          rects.push({ x0: r.left - 2, y0: r.top - 2, x1: r.right + 2, y1: r.bottom + 2 });
        }
      });

      textRects = rects;
    }

    function isInsideAnyText(x, y, pad) {
      for (let i = 0; i < textRects.length; i++) {
        const b = textRects[i];
        if (x > b.x0 - pad && x < b.x1 + pad && y > b.y0 - pad && y < b.y1 + pad) {
          return true;
        }
      }
      return false;
    }

    function updateGlassCollider() {
      const rect = glassDossierStage ? glassDossierStage.getBoundingClientRect() : null;
      if (rect && rect.width > 20 && rect.height > 20) {
        stageMetrics = { left: rect.left, top: rect.top, width: rect.width, height: rect.height };
      } else {
        const sw = Math.min(vw, vh * 5692 / 3200);
        const sh = sw * 3200 / 5692;
        const st = Math.max(0, Math.min(vh * 0.24, (vh - sh * 1.56) * 0.5));
        stageMetrics = { left: vw - sw, top: st, width: sw, height: sh };
      }
      const tallH = stageMetrics.height * 1.8783;
      let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
      glassPoly = GLASS_SILHOUETTE_UV.map(([u, v]) => {
        const x = stageMetrics.left + u * stageMetrics.width;
        const y = stageMetrics.top + v * tallH;
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
        return { x, y };
      });
      glassBounds = { minX, maxX, minY, maxY };
      updateTextColliders();
    }

    function isInsideGlass(x, y) {
      if (x < glassBounds.minX || x > glassBounds.maxX || y < glassBounds.minY || y > glassBounds.maxY) {
        return false;
      }
      let inside = false;
      const n = glassPoly.length;
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const xi = glassPoly[i].x, yi = glassPoly[i].y;
        const xj = glassPoly[j].x, yj = glassPoly[j].y;
        const intersect = ((yi > y) !== (yj > y)) && (x < ((xj - xi) * (y - yi)) / ((yj - yi) || 1e-6) + xi);
        if (intersect) inside = !inside;
      }
      return inside;
    }

    // Closest point & outward unit normal on the clockwise glass polygon boundary
    function closestGlassEdge(x, y) {
      let bestDistSq = Infinity;
      let bestX = x, bestY = y, bestNx = -1, bestNy = 0;
      const n = glassPoly.length;
      for (let i = 0; i < n; i++) {
        const a = glassPoly[i];
        const b = glassPoly[(i + 1) % n];
        const ex = b.x - a.x;
        const ey = b.y - a.y;
        const lenSq = ex * ex + ey * ey || 1;
        const t = clamp01(((x - a.x) * ex + (y - a.y) * ey) / lenSq);
        const px = a.x + t * ex;
        const py = a.y + t * ey;
        const dx = x - px;
        const dy = y - py;
        const dSq = dx * dx + dy * dy;
        if (dSq < bestDistSq) {
          bestDistSq = dSq;
          bestX = px;
          bestY = py;
          // GLASS_SILHOUETTE_UV is clockwise in screen coords (y-down) -> outward normal is (ey, -ex) normalized
          const len = Math.sqrt(lenSq);
          bestNx = ey / len;
          bestNy = -ex / len;
        }
      }
      return { dist: Math.sqrt(bestDistSq), px: bestX, py: bestY, nx: bestNx, ny: bestNy };
    }

    function getMassCenter() {
      const isPortrait = vh > vw * 1.08;
      let mx, my;
      if (isPortrait) {
        const skyY = Math.max(96, glassBounds.minY * 0.56);
        mx = vw * 0.46 + Math.sin(elapsedTotal * 0.24) * 14 + ptr.cx;
        my = skyY + Math.cos(elapsedTotal * 0.19) * 8 + ptr.cy * 0.6;
      } else {
        // Sit squarely in the open left studio void, cleanly between Header (top) and Profiler (bottom)
        const leftEdge = Math.max(160, glassBounds.minX);
        mx = leftEdge * 0.50 + Math.sin(elapsedTotal * 0.22) * 14 + ptr.cx;
        my = vh * 0.44 + Math.cos(elapsedTotal * 0.17) * 12 + ptr.cy;
      }
      // Keep invisible mass clear of any text box or glass edge so gravity never traps particles against a letter!
      mx = Math.max(64, Math.min(vw - 64, mx));
      my = Math.max(118, Math.min(vh - 180, my));
      return { x: mx, y: my };
    }

    // Subtle damped cursor attraction toward the invisible gravitational center
    const ptr = { tx: 0, ty: 0, cx: 0, cy: 0 };
    window.addEventListener("pointermove", (e) => {
      if (!active) return;
      ptr.tx = ((e.clientX / Math.max(1, vw)) - 0.5) * 24;
      ptr.ty = ((e.clientY / Math.max(1, vh)) - 0.5) * 18;
    }, { passive: true });

    function randomRollingToken(tier) {
      const r = Math.random();
      if (tier === 0) {
        if (r < 0.45) return String(Math.floor(Math.random() * 10));
        if (r < 0.80) return String(Math.floor(Math.random() * 100)).padStart(2, "0");
        return `${Math.floor(Math.random() * 10)}.${Math.floor(Math.random() * 10)}`;
      }
      if (tier === 1) {
        if (r < 0.38) return String(Math.floor(Math.random() * 10));
        if (r < 0.78) return String(Math.floor(Math.random() * 100)).padStart(2, "0");
        return String(Math.floor(Math.random() * 1000)).padStart(3, "0");
      }
      return r < 0.62
        ? String(Math.floor(Math.random() * 10))
        : String(Math.floor(Math.random() * 100)).padStart(2, "0");
    }

    function nextRolledToken(cur, tier) {
      if (Math.random() < 0.55 && /^\d+$/.test(cur)) {
        const len = cur.length;
        const maxVal = Math.pow(10, len);
        const n = (parseInt(cur, 10) + 1) % maxVal;
        return String(n).padStart(len, "0");
      }
      return randomRollingToken(tier);
    }

    const particles = [];
    const impactRipples = [];
    let lastRippleTime = -1;

    function spawnRipple(x, y, isCrimson) {
      if (elapsedTotal - lastRippleTime < 0.11) return; // prevent stacked ring bursts
      lastRippleTime = elapsedTotal;
      if (impactRipples.length >= 6) impactRipples.shift();
      impactRipples.push({ x, y, age: 0, dur: 0.44, isCrimson });
    }

    function spawnParticle(p, initialScatter) {
      const mass = getMassCenter();
      const diag = Math.hypot(vw, vh);
      const minR = Math.max(44, diag * 0.042);
      const maxR = Math.max(220, diag * 0.42);

      // Find a clean, well-spaced spawn point strictly OUTSIDE glass & text boxes
      let sx = mass.x, sy = mass.y, r = minR + 60;
      for (let attempt = 0; attempt < 26; attempt++) {
        let tx, ty;
        if (attempt < 18) {
          const u = initialScatter ? Math.pow(Math.random(), 1.15) : (0.68 + Math.random() * 0.32);
          r = minR + u * (maxR - minR);
          const theta = Math.random() * Math.PI * 2;
          tx = mass.x + Math.cos(theta) * r;
          ty = mass.y + Math.sin(theta) * r * 0.88;
        } else {
          // Broad open-sky fallback across visible viewport
          tx = 24 + Math.random() * Math.max(80, vw - 48);
          ty = 24 + Math.random() * Math.max(80, vh - 48);
          r = Math.hypot(tx - mass.x, ty - mass.y);
        }
        if (tx < 12 || tx > vw - 12 || ty < 12 || ty > vh - 12) continue;
        const edge = closestGlassEdge(tx, ty);
        if (isInsideGlass(tx, ty) || edge.dist < 20 || isInsideAnyText(tx, ty, 20)) continue;
        // Avoid spawning on top of another existing particle
        let crowded = false;
        for (let k = 0; k < particles.length; k++) {
          const o = particles[k];
          if (o === p) continue;
          const ddx = tx - o.x, ddy = ty - o.y;
          if (ddx * ddx + ddy * ddy < 28 * 28) {
            crowded = true;
            break;
          }
        }
        if (!crowded || attempt >= 22) {
          sx = tx;
          sy = ty;
          break;
        }
      }

      const normR = clamp01((r - minR) / Math.max(1, maxR - minR));
      const tier = normR < 0.30 ? 0 : (normR < 0.70 ? 1 : 2);
      const refR = Math.max(96, diag * 0.14);
      const speed = (26 + 34 * (1 - normR * 0.55)) * Math.pow(refR / Math.max(54, r), 0.32);
      const dx = (sx - mass.x) / Math.max(1, r);
      const dy = (sy - mass.y) / Math.max(1, r);
      const radKick = (Math.random() - 0.5) * 12;
      const vx = -dy * speed + dx * radKick;
      const vy = dx * speed + dy * radKick;

      const val = randomRollingToken(tier);
      p.x = sx;
      p.y = sy;
      p.vx = vx;
      p.vy = vy;
      p.targetSpeed = speed;
      p.minR = minR;
      p.maxR = maxR;
      p.size = tier === 0 ? (7.4 + Math.random() * 2.0) : (tier === 1 ? (7.8 + Math.random() * 2.2) : (7.0 + Math.random() * 1.9));
      p.depth = 0.68 + Math.random() * 0.50;
      p.tier = tier;
      p.isCrimson = false; // Monochrome only (#efeeed / #000000)
      p.isDust = true; // Pure grain-like dot particles (no digits)
      p.dotR = 0.7 + Math.pow(Math.random(), 1.8) * 1.9; // 0.7px ~ 2.6px soft monochrome grains
      p.val = val;
      p.nextVal = nextRolledToken(val, tier);
      p.rollInterval = tier === 0 ? (0.45 + Math.random() * 0.65) : (tier === 1 ? (0.95 + Math.random() * 1.45) : (1.6 + Math.random() * 2.2));
      p.rollTimer = Math.random() * p.rollInterval;
      p.rollProg = 0;
      p.rolling = false;
      p.fadeIn = initialScatter ? 1 : 0;
      p.impactFlash = 0;
      p.hitCooldown = 0;
      p.recentHits = 0;
      p.tilt = 0;
      p.tiltVel = 0;
      return p;
    }

    function rebuildParticles() {
      updateGlassCollider();
      const targetCount = vw <= 640 ? 36 : 64;
      particles.length = 0;
      impactRipples.length = 0;
      lastRippleTime = -1;
      for (let i = 0; i < targetCount; i++) {
        particles.push(spawnParticle({}, true));
      }
    }

    function resize() {
      vw = window.innerWidth || 1280;
      vh = window.innerHeight || 800;
      dpr = Math.min(2, window.devicePixelRatio || 1);
      heroOrbitCanvas.width = Math.round(vw * dpr);
      heroOrbitCanvas.height = Math.round(vh * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      rebuildParticles();
      if (reducedMotion) renderFrame(0);
    }

    function renderFrame(dt) {
      elapsedTotal += dt;
      ctx.clearRect(0, 0, vw, vh);

      // Smooth damped cursor pull on invisible gravitational center
      ptr.cx += (ptr.tx - ptr.cx) * Math.min(1, dt * 3.5);
      ptr.cy += (ptr.ty - ptr.cy) * Math.min(1, dt * 3.5);

      const isLight = currentTheme === "light";
      const mass = getMassCenter();
      const diag = Math.hypot(vw, vh);
      const gm = diag * 210; // balanced gravitational pull (keeps wide airy orbits, never collapses into traps)

      // 0. Soft pairwise anti-clumping separation so digits always remain gracefully spaced out!
      if (dt > 0) {
        const minSep = vw <= 640 ? 28 : 36;
        const minSepSq = minSep * minSep;
        const n = particles.length;
        for (let i = 0; i < n; i++) {
          const a = particles[i];
          for (let j = i + 1; j < n; j++) {
            const b = particles[j];
            const dx = b.x - a.x;
            const dy = b.y - a.y;
            const dSq = dx * dx + dy * dy;
            if (dSq > 0.01 && dSq < minSepSq) {
              const d = Math.sqrt(dSq);
              const overlap = (minSep - d) / minSep;
              const push = overlap * 58 * dt;
              const ux = dx / d;
              const uy = dy / d;
              a.vx -= ux * push;
              a.vy -= uy * push;
              b.vx += ux * push;
              b.vy += uy * push;
              // Tiny positional nudge to guarantee zero stacked overlap
              const posNudge = (minSep - d) * 0.14;
              a.x -= ux * posNudge;
              a.y -= uy * posNudge;
              b.x += ux * posNudge;
              b.y += uy * posNudge;
            }
          }
        }
      }

      // 1. Apply hard inverse clip mask around the glass silhouette so ZERO digits ever enter the glass!
      ctx.save();
      if (glassPoly.length >= 3) {
        ctx.beginPath();
        ctx.rect(0, 0, vw, vh);
        ctx.moveTo(glassPoly[0].x, glassPoly[0].y);
        for (let k = 1; k < glassPoly.length; k++) {
          ctx.lineTo(glassPoly[k].x, glassPoly[k].y);
        }
        ctx.closePath();
        ctx.clip("evenodd");
      }

      ctx.textAlign = "center";
      ctx.textBaseline = "middle";

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];

        if (dt > 0) {
          const rx = mass.x - p.x;
          const ry = mass.y - p.y;
          const dist = Math.hypot(rx, ry) || 1;
          const nxM = rx / dist;
          const nyM = ry / dist;

          // Gentle centripetal gravitational attraction + tangential orbital swirl (preserves energy!)
          const softDist = Math.max(92, dist);
          const accel = gm / (softDist * softDist);
          const swirl = 9.0 / Math.max(0.55, dist / (diag * 0.18));
          p.vx += (nxM * accel - nyM * swirl) * dt;
          p.vy += (nyM * accel + nxM * swirl) * dt;

          // Softly regulate speed toward target orbital speed (prevents both runaway slingshots & dead-stop clumps!)
          const spd = Math.hypot(p.vx, p.vy) || 1;
          const desired = Math.max(24, Math.min(92, p.targetSpeed || 48));
          const blendSpd = spd + (desired - spd) * Math.min(1, dt * 1.45);
          p.vx = (p.vx / spd) * blendSpd;
          p.vy = (p.vy / spd) * blendSpd;

          p.x += p.vx * dt;
          p.y += p.vy * dt;
          if (p.fadeIn < 1) p.fadeIn = Math.min(1, p.fadeIn + dt * 1.1);
          if (p.impactFlash > 0) p.impactFlash = Math.max(0, p.impactFlash - dt * 2.8);
          if (p.hitCooldown > 0) p.hitCooldown = Math.max(0, p.hitCooldown - dt);
          if (p.recentHits > 0) p.recentHits = Math.max(0, p.recentHits - dt * 0.9);

          // Spring-damped micro tilt from collision jolt
          if (Math.abs(p.tilt) > 0.001 || Math.abs(p.tiltVel) > 0.001) {
            p.tiltVel += (-p.tilt * 36 - p.tiltVel * 7.2) * dt;
            p.tilt += p.tiltVel * dt;
          }

          // Exact 2-pass rigid-body collision & tangential glancing bounce against glass files + all Hero text!
          const pad = p.isDust ? 4.0 : (p.size * p.depth * 0.72 + 5.0);
          let collided = false;
          for (let pass = 0; pass < 2; pass++) {
            const inside = isInsideGlass(p.x, p.y);
            const nearBox =
              p.x >= glassBounds.minX - pad - 4 &&
              p.x <= glassBounds.maxX + pad + 4 &&
              p.y >= glassBounds.minY - pad - 4 &&
              p.y <= glassBounds.maxY + pad + 4;

            if (inside || nearBox) {
              const edge = closestGlassEdge(p.x, p.y);
              if (inside || edge.dist < pad) {
                collided = true;
                p.x = edge.px + edge.nx * (pad + 1.5);
                p.y = edge.py + edge.ny * (pad + 1.5);

                const vn = p.vx * edge.nx + p.vy * edge.ny;
                if (vn < 0) {
                  const restitution = 0.86;
                  // Add gentle tangential slide along the glass edge so particles glide past instead of trapping
                  const txE = -edge.ny, tyE = edge.nx;
                  const vt = p.vx * txE + p.vy * tyE;
                  const slideBoost = (vt >= 0 ? 1 : -1) * 14;
                  let rvx = p.vx - (1 + restitution) * vn * edge.nx + txE * slideBoost;
                  let rvy = p.vy - (1 + restitution) * vn * edge.ny + tyE * slideBoost;
                  const outSpd = rvx * edge.nx + rvy * edge.ny;
                  if (outSpd < 28) {
                    rvx += edge.nx * (28 - outSpd);
                    rvy += edge.ny * (28 - outSpd);
                  }
                  const scatter = (Math.random() - 0.5) * 0.16;
                  const cs = Math.cos(scatter), sn = Math.sin(scatter);
                  p.vx = rvx * cs - rvy * sn;
                  p.vy = rvx * sn + rvy * cs;

                  if (p.hitCooldown <= 0) {
                    p.impactFlash = 1.0;
                    p.hitCooldown = 0.55;
                    p.recentHits += 1;
                    if (!p.isDust) {
                      p.rolling = true;
                      p.rollProg = 0;
                      p.tiltVel = (Math.random() < 0.5 ? -1 : 1) * (3.8 + Math.random() * 2.8);
                    }
                    if (Math.abs(vn) > 16) {
                      spawnRipple(edge.px, edge.py, p.isCrimson);
                    }
                  }
                } else {
                  p.vx += edge.nx * 26;
                  p.vy += edge.ny * 26;
                }
              }
            }

            // Collide against every Hero text box (Header lines + per-glyph Profiler © + folder tab words)
            for (let t = 0; t < textRects.length; t++) {
              const b = textRects[t];
              if (p.x > b.x0 - pad && p.x < b.x1 + pad && p.y > b.y0 - pad && p.y < b.y1 + pad) {
                collided = true;
                const dL = p.x - (b.x0 - pad);
                const dR = (b.x1 + pad) - p.x;
                const dT = p.y - (b.y0 - pad);
                const dB = (b.y1 + pad) - p.y;
                const m = Math.min(dL, dR, dT, dB);
                let nx = 0, ny = 0, cxT = p.x, cyT = p.y;
                if (m === dT) {
                  ny = -1; cyT = b.y0; p.y = b.y0 - pad - 1.5;
                } else if (m === dB) {
                  ny = 1; cyT = b.y1; p.y = b.y1 + pad + 1.5;
                } else if (m === dL) {
                  nx = -1; cxT = b.x0; p.x = b.x0 - pad - 1.5;
                } else {
                  nx = 1; cxT = b.x1; p.x = b.x1 + pad + 1.5;
                }
                cxT = Math.max(b.x0, Math.min(b.x1, cxT));
                cyT = Math.max(b.y0, Math.min(b.y1, cyT));

                const vn = p.vx * nx + p.vy * ny;
                if (vn < 0) {
                  const restitution = 0.85;
                  // Tangential glide impulse prevents any particle from bouncing repeatedly in a text corner
                  const txE = -ny, tyE = nx;
                  const vt = p.vx * txE + p.vy * tyE;
                  const slideBoost = (vt >= 0 ? 1 : -1) * 16;
                  let rvx = p.vx - (1 + restitution) * vn * nx + txE * slideBoost;
                  let rvy = p.vy - (1 + restitution) * vn * ny + tyE * slideBoost;
                  const outSpd = rvx * nx + rvy * ny;
                  if (outSpd < 26) {
                    rvx += nx * (26 - outSpd);
                    rvy += ny * (26 - outSpd);
                  }
                  const scatter = (Math.random() - 0.5) * 0.16;
                  const cs = Math.cos(scatter), sn = Math.sin(scatter);
                  p.vx = rvx * cs - rvy * sn;
                  p.vy = rvx * sn + rvy * cs;

                  if (p.hitCooldown <= 0) {
                    p.impactFlash = 1.0;
                    p.hitCooldown = 0.55;
                    p.recentHits += 1;
                    if (!p.isDust) {
                      p.rolling = true;
                      p.rollProg = 0;
                      p.tiltVel = (Math.random() < 0.5 ? -1 : 1) * (3.6 + Math.random() * 2.6);
                    }
                    if (Math.abs(vn) > 15) {
                      spawnRipple(cxT, cyT, p.isCrimson);
                    }
                  }
                } else {
                  p.vx += nx * 26;
                  p.vy += ny * 26;
                }
              }
            }
            if (!collided) break;
          }

          // Re-nucleate cleanly in open outer halo if absorbed, drifted off-screen, or wedged in a tight corner
          if (p.recentHits > 2.6 || dist < p.minR || p.x < -120 || p.x > vw + 120 || p.y < -120 || p.y > vh + 120) {
            spawnParticle(p, false);
          }

          // Micro mechanical digit rolling update
          if (!p.isDust) {
            if (p.rolling) {
              p.rollProg += dt / (p.impactFlash > 0.2 ? 0.15 : 0.22);
              if (p.rollProg >= 1) {
                p.val = p.nextVal;
                p.nextVal = nextRolledToken(p.val, p.tier);
                p.rolling = false;
                p.rollProg = 0;
                p.rollTimer = 0;
              }
            } else {
              p.rollTimer += dt;
              if (p.rollTimer >= p.rollInterval) {
                p.rolling = true;
                p.rollProg = 0;
              }
            }
          }
        }

        if (p.x < -28 || p.x > vw + 28 || p.y < -28 || p.y > vh + 28) continue;
        if (isInsideAnyText(p.x, p.y, 1.5)) continue;

        const distNow = Math.hypot(p.x - mass.x, p.y - mass.y);
        const innerFade = smoothstep(p.minR, p.minR + 30, distNow);
        const baseAlpha = Math.min(0.92, ((p.isDust ? 0.42 : 0.54) * p.depth * innerFade * p.fadeIn) + p.impactFlash * 0.36);
        if (baseAlpha < 0.025) continue;

        // Monochrome particles: White #efeeed on Dark / Black #000000 on Light
        const monoA = Math.min(1, baseAlpha * (isLight ? 0.80 : 0.92));
        ctx.fillStyle = isLight
          ? `rgba(0, 0, 0, ${monoA.toFixed(3)})`
          : `rgba(239, 238, 237, ${monoA.toFixed(3)})`;

        if (p.isDust) {
          const rad = Math.max(0.6, (p.dotR || 1.0) * p.depth * (1 + p.impactFlash * 0.45));
          ctx.beginPath();
          ctx.arc(p.x, p.y, rad, 0, Math.PI * 2);
          ctx.fill();
          continue;
        }

        const pxSize = Math.max(6.5, Math.min(11.8, p.size * p.depth * (1 + p.impactFlash * 0.12)));
        ctx.font = `400 ${pxSize.toFixed(1)}px "Pretendard", -apple-system, BlinkMacSystemFont, sans-serif`;

        ctx.save();
        ctx.translate(p.x, p.y);
        if (Math.abs(p.tilt) > 0.005) ctx.rotate(p.tilt);
        if (p.rolling) {
          const ease = 1 - Math.pow(1 - p.rollProg, 3);
          const travel = pxSize * 0.92;
          ctx.globalAlpha = 1 - ease;
          ctx.fillText(p.val, 0, -ease * travel);
          ctx.globalAlpha = ease;
          ctx.fillText(p.nextVal, 0, (1 - ease) * travel);
        } else {
          ctx.fillText(p.val, 0, 0);
        }
        ctx.restore();
      }
      ctx.restore();

      // 2. Render delicate, rate-limited crystalline contact micro-ripples along edges on impact
      for (let i = impactRipples.length - 1; i >= 0; i--) {
        const rp = impactRipples[i];
        if (dt > 0) rp.age += dt;
        const u = rp.age / rp.dur;
        if (u >= 1) {
          impactRipples.splice(i, 1);
          continue;
        }
        const ease = 1 - Math.pow(1 - u, 3);
        const rad = 2.0 + ease * 8.5;
        const alpha = (1 - ease) * 0.34;
        ctx.beginPath();
        ctx.arc(rp.x, rp.y, rad, 0, Math.PI * 2);
        ctx.lineWidth = 0.7;
        ctx.strokeStyle = isLight
          ? `rgba(0, 0, 0, ${(alpha * 0.70).toFixed(3)})`
          : `rgba(239, 238, 237, ${alpha.toFixed(3)})`;
        ctx.stroke();
      }
    }

    function loop(now) {
      if (!active || reducedMotion) {
        raf = null;
        return;
      }
      const dt = lastTime ? Math.min(0.05, (now - lastTime) / 1000) : 0.016;
      lastTime = now;
      renderFrame(dt);
      raf = requestAnimationFrame(loop);
    }

    function setActive(nextActive) {
      if (active === nextActive) return;
      active = nextActive;
      if (active && !reducedMotion) {
        lastTime = performance.now();
        if (raf === null) raf = requestAnimationFrame(loop);
      } else if (raf !== null) {
        cancelAnimationFrame(raf);
        raf = null;
      }
    }

    resize();
    if (!reducedMotion) {
      lastTime = performance.now();
      raf = requestAnimationFrame(loop);
    }

    return { setActive, resize, refreshColliders: updateGlassCollider };
  })();

  // ------------------------------------------------------------------------
  // 3. Fast Gravity Drop Off-Screen for the 5 Editable Tab Words
  //    Order: 0=Q&A, 1=Future Vision, 2=Role Expansion, 3=Proactive, 4=Performance
  //    Triggered immediately on the first scroll down right over the live video!
  // ------------------------------------------------------------------------
  const TAB_FALL_CONFIG = [
    { delay: 0.080, dur: 0.44, driftXRatio: -0.028, rotate: -16.5 }, // Q&A (highest)
    { delay: 0.060, dur: 0.41, driftXRatio: 0.020, rotate: 14.8 }, // Future Vision
    { delay: 0.040, dur: 0.38, driftXRatio: -0.022, rotate: -12.6 }, // Role Expansion
    { delay: 0.020, dur: 0.35, driftXRatio: 0.024, rotate: 17.4 }, // Proactive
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
    if (!glassDossierStage) return;

    heroGlassInteractive = vProg < 0.45 && !isEditing;

    const px = reducedMotion ? 0 : pointerOffset.cx;
    const py = reducedMotion ? 0 : pointerOffset.cy;

    // ----------------------------------------------------------------------
    // BEAT 1 (vProg: 0.000 -> 0.245): Photorealistic 3D Thin-Glass Hover & 6-Sheet Domino Gravity Spill!
    // At rest (vProg <= 0.002): single untouched 3D render tilts subtly with mouse & specular sheen.
    // On scroll (vProg > 0.002): 6 clipped glass sheets break loose sequentially (Sheet 5 Moru -> 4 -> 3 -> 2 -> 1 -> 0)
    // and tumble/pour downward off the bottom edge with real gravity acceleration (g * t^2)!
    // ----------------------------------------------------------------------
    const spillActive = vProg > 0.002;
    if (hero3dStack) {
      hero3dStack.classList.toggle("is-spilling", spillActive);
    }

    if (!spillActive && hero3dRest) {
      const rRotY = reducedMotion ? 0 : (px * 0.75);
      const rRotX = reducedMotion ? 0 : (-py * 0.60);
      hero3dRest.style.transform =
        `rotateX(${rRotX.toFixed(2)}deg) rotateY(${rRotY.toFixed(2)}deg) scale(1.010)`;
      hero3dRest.style.setProperty("--sheen-x", `${(-8 + px * 14).toFixed(1)}%`);
      hero3dRest.style.setProperty("--sheen-y", `${(py * 7).toFixed(1)}%`);
    }

    if (spillActive && heroSpillSheets.length) {
      const spillMaster = clamp01((vProg - 0.002) / 0.228);

      heroSpillSheets.forEach((sheet, idx) => {
        const fromFront = 5 - idx; // 0 for front Moru sheet 5, 5 for back sheet 0
        const delay = fromFront * 0.082;
        const sp = reducedMotion
          ? clamp01(spillMaster * 2.2)
          : clamp01((spillMaster - delay) / 0.56);
        const fall = sp * sp; // quadratic gravity g*t^2

        const dir = idx % 2 === 0 ? -1 : 1;
        const dropY = fall * (128 + (5 - fromFront) * 14); // vh-equivalent % of stage height -> pours cleanly off bottom!
        const driftX = dir * (6.55 + fromFront * 1.10) * Math.pow(sp, 1.25);
        const rotZ = dir * (15 + Math.abs(idx - 2.5) * 2.8) * Math.pow(sp, 1.3);
        const rotX = -10 * Math.pow(sp, 1.15);
        const rotY = dir * 12 * Math.pow(sp, 1.2);
        const scale = 1 + (0.085 - fromFront * 0.012) * sp;
        const opacity = 1 - smoothstep(0.76, 1.0, sp);

        sheet.style.opacity = opacity.toFixed(4);
        sheet.style.transform =
          `perspective(1450px) ` +
          `translate3d(${driftX.toFixed(2)}%, ${dropY.toFixed(2)}%, ${(sp * 42).toFixed(1)}px) ` +
          `rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg) rotateZ(${rotZ.toFixed(2)}deg) ` +
          `scale(${scale.toFixed(4)})`;
      });
    }

    // Subtle vertical gravity speed streaks flash briefly during Whip-Pan & Floor Slam
    if (dropSpeedLines) {
      const whipStreak = Math.sin(clamp01((vProg - 0.032) / 0.165) * Math.PI) * 0.65;
      const slamStreak = Math.sin(clamp01((vProg - 0.355) / 0.095) * Math.PI) * 0.82;
      const streakOp = reducedMotion ? 0 : Math.max(whipStreak, slamStreak);
      dropSpeedLines.style.opacity = streakOp.toFixed(4);
      dropSpeedLines.style.transform = `translate3d(0, ${(-vProg * 155).toFixed(2)}%, 0)`;
    }

    if (glassStudioBackdrop) {
      // Keep Hero backdrop visible during the staggered file spill, then hand off cleanly to fall env
      glassStudioBackdrop.style.opacity = (1 - smoothstep(0.145, 0.225, vProg)).toFixed(4);
    }

    // ----------------------------------------------------------------------
    // WINAID BEAT 2 (vProg: 0.125 -> 0.390): Real Freefall Gravity & 3D Tumble
    // Matches record.mov 4.20s -> 5.05s:
    //   - Vertical studio parallax streaks rush rapidly UPWARD behind the lens
    //   - Camera lens enters tumbling from above right behind the spilled files!
    // ----------------------------------------------------------------------
    const fallEnvIn = smoothstep(0.115, 0.195, vProg);
    const fallEnvOut = 1 - smoothstep(0.365, 0.415, vProg);
    const fallEnvOp = fallEnvIn * fallEnvOut;

    if (winaidFallEnv) {
      winaidFallEnv.style.opacity = fallEnvOp.toFixed(4);
      const fallT = clamp01((vProg - 0.065) / 0.350);
      // Accelerating quadratic upward rush (v = g * t -> displacement ~ t^1.65) sells genuine freefall!
      const accel = reducedMotion ? 0 : Math.pow(fallT, 1.55);
      if (winaidFallColumns) {
        winaidFallColumns.style.transform = `translate3d(0, ${(-accel * 240).toFixed(2)}vh, 0)`;
      }
      if (winaidFallStreaks) {
        winaidFallStreaks.style.transform = `translate3d(0, ${(-accel * 320).toFixed(2)}vh, 0)`;
      }
      if (winaidFallBokeh) {
        winaidFallBokeh.style.transform = `translate3d(0, ${(-accel * 290).toFixed(2)}vh, 0)`;
      }
    }

    // Track single shared vertical shutter motion blur intensity across Beat 2 plunge & Beat 3 floor slam
    let vBlurY = 0;

    if (winaidAirMagWrap && winaidAirMag) {
      const airWindow = clamp01((vProg - 0.095) / 0.295); // 0.095 -> 0.390
      const enterT = reducedMotion ? (vProg > 0.10 ? 1 : 0) : (1 - Math.pow(1 - clamp01((vProg - 0.095) / 0.085), 3));
      const tumbleT = clamp01((vProg - 0.160) / 0.165);   // 0.160 -> 0.325 slow-mo tracking tumble
      const plungeRaw = clamp01((vProg - 0.315) / 0.075); // 0.315 -> 0.390 gravity wins -> plunges out bottom!
      const plungeEase = reducedMotion ? plungeRaw : Math.pow(plungeRaw, 2.35);

      // Enters fast from above (-46cqw -> -7cqw), aligned horizontally with the +10.34cqw floor landing spot!
      const yPos = -46 * (1 - enterT) - 7 + tumbleT * 14 + plungeEase * 58 + py * (0.9 * (1 - plungeEase));
      const xPos = 10.34 + Math.sin(tumbleT * Math.PI) * 1.2 + px * (1.2 * (1 - plungeEase));

      // Real 3D mid-air aerodynamic tumble (just like record.mov f_09 -> f_12: tilted steep -> faces camera -> pitches forward into dive!)
      const rotX = reducedMotion ? 0 : (54 * (1 - enterT) - Math.sin(tumbleT * Math.PI) * 16 + plungeEase * 44);
      const rotY = reducedMotion ? 0 : (-14 * Math.cos(tumbleT * Math.PI) + 8 * plungeEase);
      const rotZ = reducedMotion ? 0 : (-18 * (1 - enterT * 0.5) + tumbleT * 20 - plungeEase * 12);

      // Slightly shrinks as gravity pulls it ahead of the camera downward (1.08 -> 0.96 -> 0.82)
      const airScale = 1.08 - tumbleT * 0.11 - plungeEase * 0.15;

      // Vertical shutter motion blur on rapid entry AND rapid bottom-exit plunge
      const entryVBlur = Math.sin(clamp01((vProg - 0.095) / 0.080) * Math.PI) * 15;
      const plungeVBlur = plungeEase * 24;
      vBlurY = reducedMotion ? 0 : Math.max(entryVBlur, plungeVBlur);

      const showAir = smoothstep(0.090, 0.125, vProg) * (1 - smoothstep(0.372, 0.398, vProg));
      winaidAirMagWrap.style.visibility = showAir > 0.002 ? "visible" : "hidden";
      winaidAirMagWrap.style.opacity = showAir.toFixed(4);
      winaidAirMagWrap.style.transform =
        `translate3d(${xPos.toFixed(2)}cqw, ${yPos.toFixed(2)}cqw, 0) ` +
        `rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg) scale(${airScale.toFixed(4)})`;
      winaidAirMag.style.transform = `rotateZ(${rotZ.toFixed(2)}deg)`;
      winaidAirMag.style.filter = vBlurY > 0.35 ? "url(#winaid-vblur)" : "none";
    }

    // Store Beat 2 vBlur so updateWinaidStage can merge Beat 3 floor-slam vBlur cleanly
    winaidAirVBlur = vBlurY;
  }

  let winaidAirVBlur = 0;

  // ------------------------------------------------------------------------
  // 5. Winaid Beat 3 (Low Eye-Level Floor Slam & 2-Bounce) -> Beat 4 (90° Top-View Crane)
  //    Matches record.mov f_13 (5.20s) -> f_14 (5.40s) -> f_17..f_20 (6.00s..6.60s)
  // ------------------------------------------------------------------------
  const pointerOffset = { tx: 0, ty: 0, cx: 0, cy: 0 };
  let winaidInteractiveActive = false;
  let raysInteractiveActive = false;

  window.addEventListener("pointermove", (e) => {
    if ((!heroGlassInteractive && !winaidInteractiveActive && !raysInteractiveActive) || reducedMotion) return;
    const refEl = (winaidInteractiveActive && winaidStageBox) ? winaidStageBox : stickyStage;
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
    if (!heroGlassInteractive && !winaidInteractiveActive && !raysInteractiveActive) return;
    pointerOffset.tx = 0;
    pointerOffset.ty = 0;
    if (rafId === null) {
      rafId = requestAnimationFrame(tick);
    }
  });

  function updateWinaidStage(p) {
    if (!winaidLayer) return;

    // Beat 3 Floor Cut-In (p: 0.365 -> 0.410): Camera cuts sharply down to Low Eye-Level Studio Floor (horizon at 64%)
    const floorReveal = smoothstep(0.365, 0.410, p);

    // Beat 4 Overhead Camera Crane (p: 0.600 -> 0.895): Smooth 90° arc from Low Eye-Level (78deg) -> Macro Top-View (0deg)
    const craneRaw = clamp01((p - 0.600) / 0.295);
    const craneT = reducedMotion ? (p >= 0.60 ? 1 : 0) : easeInOutCubic(craneRaw);
    const invCrane = 1 - craneT;

    // Camera impact shockwave right on metallic floor slam (p: 0.465 -> 0.520)
    const shakeRaw = clamp01((p - 0.465) / 0.055);
    const impactShakeY = (!reducedMotion && shakeRaw > 0 && shakeRaw < 1)
      ? Math.sin(shakeRaw * Math.PI * 3.0) * 5.2 * (1 - shakeRaw)
      : 0;

    if (winaidStageBox) {
      winaidStageBox.style.transform = Math.abs(impactShakeY) > 0.05
        ? `translate3d(0, ${impactShakeY.toFixed(2)}px, 0)`
        : "none";
    }

    // Minimalist Studio Cyclorama Back Wall (sits cleanly above low 64% horizon, sweeps UP off-screen during 90° crane)
    if (winaidCycloramaWall) {
      const wallY = -120 * craneT;
      const wallOp = floorReveal * (1 - smoothstep(0.20, 0.82, craneT));
      winaidCycloramaWall.style.opacity = wallOp.toFixed(4);
      winaidCycloramaWall.style.transform = `translate3d(0, ${wallY.toFixed(2)}%, 0)`;
    }

    // Subtle drifting volumetric studio haze veil
    if (winaidStudioVeil) {
      const veilX = Math.sin(p * Math.PI * 1.4) * 3.5;
      const veilY = -craneT * 8;
      winaidStudioVeil.style.opacity = (0.85 * floorReveal).toFixed(4);
      winaidStudioVeil.style.transform = `translate3d(${veilX.toFixed(2)}%, ${veilY.toFixed(2)}%, 0)`;
    }

    // Shared Floor Plane & 1C Asymmetric Top-View Lens Coordinates (100% locked across Fall -> Land -> Top-View!)
    const floorRotX = reducedMotion ? 0 : 78 * invCrane;
    const floorY = reducedMotion ? 0 : 14.5 * invCrane;
    const floorScale = reducedMotion ? 1.18 : (0.94 + craneT * 0.30);

    const spx = reducedMotion ? 0 : pointerOffset.cx;
    const spy = reducedMotion ? 0 : pointerOffset.cy;
    const topBlend = smoothstep(0.25, 1.0, craneT);
    const magRotZ = reducedMotion ? 0 : (4 * topBlend + spx * 2.0 * topBlend);
    // Keep lens locked at the exact same floor position (+11.0cqw, +2.5cqw) from floor touchdown through 90° Top-View!
    const magDx = 11.0 + (spx * 3.4 * topBlend);
    const magDy = 2.5 + (spy * 2.2 * topBlend);

    // 3D Obsidian Studio Floor Plane + Left-Aligned "Profiling / Why we work" Typography
    if (winaidFloorPlane) {
      winaidFloorPlane.style.opacity = floorReveal.toFixed(4);
      winaidFloorPlane.style.transform =
        `translate3d(0, ${floorY.toFixed(2)}cqw, 0) rotateX(${floorRotX.toFixed(2)}deg) scale(${floorScale.toFixed(4)})`;
    }

    // Exact screen projection of floor point (50% + magDx, 50% + magDy) in .winaid-stage-box cqw units
    // (Stage aspect 1677/938 -> height = 55.93cqw, transform-origin 56% = 31.32cqw, 50%+2.5cqw - 31.32cqw = -0.85cqw)
    const lensScreenX = 50 + magDx * floorScale;
    const lensScreenY = 31.32 + floorY + (-0.85 + (magDy - 2.5)) * floorScale * Math.cos(floorRotX * Math.PI / 180);
    const sideCraneScale = floorScale / 0.94;

    // ----------------------------------------------------------------------
    // BEAT 3: Terminal-Velocity Floor Slam + Real Metallic 2-Bounce
    // Locked 1:1 to the exact Top-View lens landing coordinate (no horizontal/vertical jump on crane!)
    // ----------------------------------------------------------------------
    let slamVBlur = 0;
    if (winaidSideMagWrap && winaidSideMagBody) {
      const dropRaw = clamp01((p - 0.395) / 0.070); // 0.395 -> 0.465 high-speed slam straight down from above!
      const dropEase = reducedMotion ? dropRaw : Math.pow(dropRaw, 2.35);

      // Authentic 2-bounce damped metallic recoil right after impact (0.465 -> 0.545)
      let bounceY = 0;
      let bounceRot = 0;
      if (!reducedMotion && p > 0.465 && p < 0.545) {
        if (p < 0.510) {
          const b1 = (p - 0.465) / 0.045;
          bounceY = -Math.sin(b1 * Math.PI) * 2.8;
          bounceRot = Math.sin(b1 * Math.PI) * 4.6;
        } else {
          const b2 = (p - 0.510) / 0.035;
          bounceY = -Math.sin(b2 * Math.PI) * 0.85;
          bounceRot = -Math.sin(b2 * Math.PI) * 1.6;
        }
      }

      // Drop from -52cqw high above floor -> 0cqw contact!
      const sideY = -52 * (1 - dropEase) + bounceY;
      const preImpactSpeed = Math.sin(dropRaw * Math.PI);
      const scaleY = reducedMotion ? 1 : (dropRaw < 1 ? (1 + preImpactSpeed * 0.16) : 1);
      const craneTiltRot = -3 * (1 - dropEase) + bounceRot + craneT * 4;

      // Vertical-only shutter blur during terminal-velocity slam, snapping to 0 on contact!
      slamVBlur = (!reducedMotion && p >= 0.392 && p < 0.470)
        ? Math.pow(clamp01((p - 0.392) / 0.068), 1.4) * (1 - smoothstep(0.456, 0.470, p)) * 30
        : 0;

      // Cross-morph smoothly out of Eye-Level side profile into Overhead Top-View lens at exact same (X, Y)
      const sideIn = smoothstep(0.392, 0.412, p);
      const sideOut = 1 - smoothstep(0.14, 0.48, craneT);
      const sideOpacity = sideIn * sideOut;

      winaidSideMagWrap.style.visibility = sideOpacity > 0.002 ? "visible" : "hidden";
      winaidSideMagWrap.style.opacity = sideOpacity.toFixed(4);
      winaidSideMagWrap.style.transform =
        `translate3d(${lensScreenX.toFixed(2)}cqw, ${lensScreenY.toFixed(2)}cqw, 0) translate(-50%, -50%) scale(${sideCraneScale.toFixed(4)})`;
      winaidSideMagBody.style.transform =
        `translate3d(0, ${sideY.toFixed(2)}cqw, 0) rotateZ(${craneTiltRot.toFixed(2)}deg) scaleY(${scaleY.toFixed(4)})`;
      winaidSideMagBody.style.filter = slamVBlur > 0.35 ? "url(#winaid-vblur)" : "none";

      // Synchronized elliptical prism refraction inside the landed side lens (aligned to +11cqw floor text!)
      if (winaidSideLensAperture && winaidSideLensRefractWrap) {
        const contactOn = smoothstep(0.456, 0.486, p);
        winaidSideLensAperture.style.opacity = contactOn.toFixed(4);
        const sideMagX = 1.18 + craneT * 0.06;
        const sideMagY = 0.27 + craneT * 0.62;
        const sideVx = -(42.0 + magDx) * 0.94 * sideMagX;
        const sideVy = -(magDy) * 0.94 * sideMagY;
        winaidSideLensRefractWrap.style.transform =
          `translate3d(${sideVx.toFixed(2)}cqw, ${sideVy.toFixed(2)}cqw, 0) ` +
          `scale(${sideMagX.toFixed(3)}, ${sideMagY.toFixed(3)}) translate(0, -50%)`;
      }

      if (winaidSideMagShadow) {
        const proximity = Math.pow(dropEase, 1.8) * (1 - Math.abs(bounceY) * 0.12);
        const shadowScale = 1.45 - proximity * 0.45;
        winaidSideMagShadow.style.opacity = (proximity * sideOut).toFixed(4);
        winaidSideMagShadow.style.transform = `scale(${shadowScale.toFixed(3)})`;
      }
    }

    // Update shared SVG vertical directional shutter blur filter (0 horizontal, Y vertical!)
    if (winaidVBlurFe) {
      const activeVBlur = Math.max(winaidAirVBlur, slamVBlur);
      winaidVBlurFe.setAttribute("stdDeviation", `0 ${activeVBlur.toFixed(2)}`);
    }

    // ----------------------------------------------------------------------
    // BEAT 4: Overhead Top-View Camera Filter Lens + 1.24x Live Prism Refraction
    // Cross-morphs seamlessly at the exact same floor coordinate!
    // ----------------------------------------------------------------------
    const topMagIn = smoothstep(0.12, 0.44, craneT);

    if (winaidFloorMagStage) {
      winaidFloorMagStage.style.visibility = topMagIn > 0.002 ? "visible" : "hidden";
      winaidFloorMagStage.style.opacity = topMagIn.toFixed(4);
      winaidFloorMagStage.style.transform =
        `translate(calc(-50% + ${magDx.toFixed(2)}cqw), calc(-50% + ${magDy.toFixed(2)}cqw))`;
      winaidFloorMagStage.style.setProperty("--lens-sheen-x", `${(spx * 22 + (p - 0.55) * 48).toFixed(1)}%`);
      winaidFloorMagStage.style.setProperty("--lens-sheen-y", `${(spy * 16).toFixed(1)}%`);
    }

    if (winaidTopMagRig) {
      winaidTopMagRig.style.transform = `rotateZ(${magRotZ.toFixed(2)}deg)`;
    }

    // Real Synchronized 1.24x Optically Magnified & Prism-Refracted Left-Aligned "Profiling / Why we work"
    // Floor text left-middle anchor sits at (8cqw, 50%) = (-42cqw, 0) from floor center
    if (winaidLensRefractWrap) {
      const refractOp = smoothstep(0.26, 0.84, craneT);
      const vx = -42.0 - magDx;
      const vy = -magDy;
      const magPower = 1.24;
      winaidLensRefractWrap.style.opacity = refractOp.toFixed(4);
      winaidLensRefractWrap.style.transform =
        `rotateZ(${(-magRotZ).toFixed(2)}deg) ` +
        `translate3d(${(vx * magPower).toFixed(2)}cqw, ${(vy * magPower).toFixed(2)}cqw, 0) ` +
        `scale(${magPower}) translate(0, -50%)`;
    }

    if (winaidImpactShadow) {
      const landDone = smoothstep(0.455, 0.472, p);
      winaidImpactShadow.style.opacity = (landDone * (1 - craneT * 0.65)).toFixed(4);
    }

    // Crisp expanding optical impact ripple right at metallic floor slam (p: 0.465 -> 0.585)
    if (winaidImpactRipple) {
      const ripRaw = clamp01((p - 0.465) / 0.120);
      const ripOp = (!reducedMotion && ripRaw > 0 && ripRaw < 1) ? Math.sin(ripRaw * Math.PI) * 0.72 : 0;
      winaidImpactRipple.style.opacity = ripOp.toFixed(4);
      winaidImpactRipple.style.transform = `scale(${(0.36 + ripRaw * 1.25).toFixed(3)})`;
    }

    winaidInteractiveActive = p >= 0.72 && !isEditing;
    winaidLayer.classList.toggle("is-interactive", p >= 0.72);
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
    inFutureCards: false,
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
    if (magState.inFutureCards) return true;
    if (!magState.inHorizontal) return false;
    const vw = window.innerWidth || 1280;
    const introEndLeft = (vw - lastHTrackOffset) + (packMetrics.introEndX || vw * 0.36);
    if (introEndLeft <= 12) return true;
    return magState.hasPointer && magState.tx >= introEndLeft - 12;
  }

  function syncMagnifierVisibility() {
    if (!magnifierCursor || !finePointer) return;
    magState.zoneActive = computeMagnifierZoneActive();
    const show = magState.zoneActive && magState.hasPointer && !magState.overDock && !isEditing;
    document.body.classList.toggle("is-magnifier-cursor", magState.zoneActive && !isEditing);
    magnifierCursor.classList.toggle("is-visible", show);
  }

  function animateMagnifier() {
    const dx = magState.tx - magState.cx;
    const dy = magState.ty - magState.cy;
    const targetD = magState.hovering ? LENS_BASE_D * 1.14 : LENS_BASE_D;
    const dd = targetD - magState.lensD;

    magState.cx += dx * 0.48;
    magState.cy += dy * 0.48;
    magState.lensD += dd * 0.28;

    if (magnifierCursor) {
      const lx = magState.cx - MAG_HALF;
      const ly = magState.cy - MAG_HALF;
      magnifierCursor.style.transform = `translate3d(${lx.toFixed(2)}px, ${ly.toFixed(2)}px, 0)`;
    }

    if (Math.abs(dx) > 0.25 || Math.abs(dy) > 0.25 || Math.abs(dd) > 0.3) {
      magState.raf = requestAnimationFrame(animateMagnifier);
    } else {
      magState.cx = magState.tx;
      magState.cy = magState.ty;
      magState.lensD = targetD;
      if (magnifierCursor) {
        magnifierCursor.style.transform = `translate3d(${(magState.cx - MAG_HALF).toFixed(2)}px, ${(magState.cy - MAG_HALF).toFixed(2)}px, 0)`;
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
      magState.overDock = Boolean(target && target.closest && target.closest("#editor-dock, #performance-dashboard"));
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
  let trackDist = 2400;
  let cardsUnfoldDist = 0;
  let horizontalDist = 2400;
  let dropDist = 2600;
  let stringDist = 1600;
  let zoomDist = 0; // 001 Zoom-In match-cut removed (replaced by Performance Profile page)
  let targetScrollPx = 0;
  let currentScrollPx = 0;
  let currentFilmProgress = 0;
  let lastHTrackOffset = 0;

  // Cached layout measurements updated only on load/resize to guarantee ZERO forced reflows during 60fps scroll
  const layoutCache = {
    runwayTop: 0,
    ebW: 1280,
    ebH: 720,
    ziW: 1280,
    ziH: 716,
    perfTop: 999999,
    hlItems: []
  };

  // Precomputed SVG black investigation strings (exact pin-to-pin layout from Evidence_Board-002.png)
  const STRING_SCHEDULE = [
    { start: 0.00, end: 0.16, destPin: "p2a" }, // 001 -> 002 (top)
    { start: 0.09, end: 0.26, destPin: "p3" }, // 001 -> 003
    { start: 0.19, end: 0.37, destPin: "p3" }, // 002 (top) -> 003
    { start: 0.30, end: 0.48, destPin: "p2b" }, // 003 -> 002 (wrist)
    { start: 0.41, end: 0.60, destPin: "p4" }, // 002 (wrist) -> 004
    { start: 0.53, end: 0.72, destPin: "p5" }, // 004 -> 005
    { start: 0.64, end: 0.85, destPin: "p5" }  // 003 -> 005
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

    // Card X in track space; at end of horizontal scroll (hTrackOffset === trackDist),
    // horizontalLayer left edge sits at (vw - trackDist)
    const cardLeftInTrack = cardRect.left - trackRect.left;
    const startLeft = (vw - trackDist) + cardLeftInTrack;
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

  // Measured geometry for the 8 Self-Profiling cards:
  // 1) 3D Orbital Carousel Ring spinning around a center point + hover lift -> sequential 1..8 scroll unfold into 4x2 grid
  // 2) Subsequent flight & tuck into the Self-Profiling 3D folder
  let packMetrics = {
    ready: false,
    folderEl: null,
    folderCenterX: 0,
    orbitFolder: null,
    orbitCenterX: 0,
    introEndX: 460,
    cardsStartX: 0,
    cardsPinOffset: 0,
    whaCenterOffset: 0,
    whaTravelDist: 0,
    wallCenterOffset: 0,
    seniorCenterOffset: 0,
    cardsCenterX: 0,
    cardsCenterY: 0,
    orbitRx: 380,
    orbitRz: 260,
    cards: []
  };

  const cardOrbitState = {
    angle: 0,
    hoveredIdx: -1,
    selectedIdx: -1,
    leadIdx: -1,
    leadLift: 0,
    leadStartTime: 0,
    leadRiseMs: 430,
    hoverLifts: new Array(30).fill(0),
    selectLifts: new Array(30).fill(0),
    raf: null,
    autoUnfoldTimer: null,
    leadUnfoldTimer: null,
    lastTime: 0,
    active: false,
    lastTrackOffset: 0,
    lastUnfoldProg: 1
  };

  function cancelAutoCardUnfold() {
    if (cardOrbitState.autoUnfoldTimer !== null) {
      clearTimeout(cardOrbitState.autoUnfoldTimer);
      cardOrbitState.autoUnfoldTimer = null;
    }
    if (cardOrbitState.leadUnfoldTimer !== null) {
      clearTimeout(cardOrbitState.leadUnfoldTimer);
      cardOrbitState.leadUnfoldTimer = null;
    }
  }

  function pickFrontmostPrimaryCard() {
    const cards = packMetrics.cards || [];
    const total = cards.length || 30;
    let bestIdx = 0;
    let bestCos = -2;
    for (let i = 0; i < cards.length; i++) {
      const c = cards[i];
      if (c.isClone) continue;
      const theta = (c.idx / total) * Math.PI * 2 + cardOrbitState.angle;
      const cosT = Math.cos(theta);
      if (cosT > bestCos) {
        bestCos = cosT;
        bestIdx = c.idx;
      }
    }
    return bestIdx;
  }

  function launchLeadCardUnfold() {
    cancelAutoCardUnfold();
    cardOrbitState.leadIdx = -1;
    cardOrbitState.leadLift = 0;
    handleFutureCardsStep("unfold");
  }

  function scheduleAutoCardUnfold(delayMs) {
    cancelAutoCardUnfold();
    if (isEditing || reducedMotion) return;
    cardOrbitState.leadIdx = -1;
    cardOrbitState.leadLift = 0;
    cardOrbitState.autoUnfoldTimer = setTimeout(() => {
      cardOrbitState.autoUnfoldTimer = null;
      if (isEditing || reducedMotion || dropAnim.active) return;
      if (cardOrbitState.selectedIdx >= 0) return;
      if (cardOrbitState.lastUnfoldProg < 0.08 && cardOrbitState.active) {
        launchLeadCardUnfold(-1, 430);
      }
    }, delayMs || 460);
  }

  function syncOrbitNavUI() {
    if (!orbitCardNav) return;
    orbitCardNav.classList.remove("is-visible");
  }

  function selectOrbitCard() {
    cardOrbitState.selectedIdx = -1;
    syncOrbitNavUI();
  }

  if (lensNextCue) {
    lensNextCue.addEventListener("click", () => {
      if (isEditing) return;
      handleVerticalStepTrigger("down");
    });
  }

  if (futureCardsCue) {
    futureCardsCue.addEventListener("click", () => {
      if (isEditing) return;
      handleFutureCardsStep("down");
    });
  }

  if (spToWhaBtn) {
    spToWhaBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      if (isEditing || !futureCardsRunway || !packMetrics.ready) return;
      const y = window.scrollY;
      const fTop = Math.round(futureCardsRunway.getBoundingClientRect().top + y);
      const legDist = packMetrics.whaTravelDist || Math.round((window.innerWidth || 1280) * 0.8);
      const whaEndY = fTop + legDist * 2;
      triggerFutureCardsScroll("future-to-wha-end", whaEndY, 1400);
    });
  }

  function stepSelectedOrbitCard(dir) {
    if (cardOrbitState.selectedIdx < 0 || !packMetrics.cards.length) return;
    const total = packMetrics.cards.length;
    const nextIdx = (cardOrbitState.selectedIdx + dir + total) % total;
    selectOrbitCard(nextIdx);
  }

  if (orbitNavPrev) {
    orbitNavPrev.addEventListener("click", (e) => {
      e.stopPropagation();
      stepSelectedOrbitCard(-1);
    });
  }
  if (orbitNavNext) {
    orbitNavNext.addEventListener("click", (e) => {
      e.stopPropagation();
      stepSelectedOrbitCard(1);
    });
  }

  // Clicking outside the cards & nav while a card is selected closes the reading focus cleanly
  document.addEventListener("click", (e) => {
    if (cardOrbitState.selectedIdx < 0) return;
    if (e.target && e.target.closest && e.target.closest(".profile-card, #orbit-card-nav")) return;
    selectOrbitCard(-1);
  });

  function stopCardOrbitLoop() {
    cardOrbitState.active = false;
    cancelAutoCardUnfold();
    selectOrbitCard(-1);
    cardOrbitState.leadIdx = -1;
    cardOrbitState.leadLift = 0;
    if (cardOrbitState.raf !== null) {
      cancelAnimationFrame(cardOrbitState.raf);
      cardOrbitState.raf = null;
    }
  }

  function stepCardOrbit(now) {
    if (!cardOrbitState.active || isEditing || reducedMotion || !packMetrics.ready) {
      cardOrbitState.raf = null;
      return;
    }
    const dt = cardOrbitState.lastTime ? Math.min(0.05, (now - cardOrbitState.lastTime) / 1000) : 0.016;
    cardOrbitState.lastTime = now;

    // Clear selection automatically once user scrolls to unfold all 10 cards
    if (cardOrbitState.lastUnfoldProg >= 0.12 && cardOrbitState.selectedIdx >= 0) {
      selectOrbitCard(-1);
    }

    // Crisp time-locked lead-card upward rise right before all 10 cards burst open!
    if (cardOrbitState.leadIdx >= 0 && cardOrbitState.lastUnfoldProg < 0.995) {
      const elapsedLead = Math.max(0, now - cardOrbitState.leadStartTime);
      const rawLead = clamp01(elapsedLead / Math.max(120, cardOrbitState.leadRiseMs));
      cardOrbitState.leadLift = rawLead;
    } else if (cardOrbitState.leadLift > 0) {
      cardOrbitState.leadLift = 0;
      cardOrbitState.leadIdx = -1;
    }

    // Poised, refined radial turbine spin on hover; gently slows as the lead card shoots straight up!
    const baseSpeed = 0.72;
    const leadDamp = 1 - 0.65 * cardOrbitState.leadLift;
    const speedFactor = cardOrbitState.selectedIdx >= 0 ? 0.16 : leadDamp;
    const unfoldDamp = 1 - smoothstep(0.0, 0.35, cardOrbitState.lastUnfoldProg);
    cardOrbitState.angle += baseSpeed * speedFactor * unfoldDamp * dt;

    // Snappy per-card hover lift & click-to-read upright lift springs across all 24 blades
    const total = packMetrics.cards.length || 24;
    if (cardOrbitState.hoverLifts.length < total) {
      cardOrbitState.hoverLifts = new Array(total).fill(0);
      cardOrbitState.selectLifts = new Array(total).fill(0);
    }
    for (let i = 0; i < total; i++) {
      const hoverTarget = (cardOrbitState.hoveredIdx === i && cardOrbitState.selectedIdx !== i && cardOrbitState.lastUnfoldProg < 0.20) ? 1 : 0;
      cardOrbitState.hoverLifts[i] += (hoverTarget - cardOrbitState.hoverLifts[i]) * Math.min(1, dt * 15);
      if (Math.abs(hoverTarget - cardOrbitState.hoverLifts[i]) < 0.002) {
        cardOrbitState.hoverLifts[i] = hoverTarget;
      }

      const selTarget = (cardOrbitState.selectedIdx === i && cardOrbitState.lastUnfoldProg < 0.12) ? 1 : 0;
      cardOrbitState.selectLifts[i] += (selTarget - cardOrbitState.selectLifts[i]) * Math.min(1, dt * 11);
      if (Math.abs(selTarget - cardOrbitState.selectLifts[i]) < 0.002) {
        cardOrbitState.selectLifts[i] = selTarget;
      }
    }

    renderOrbitingCards(cardOrbitState.lastUnfoldProg);
    cardOrbitState.raf = requestAnimationFrame(stepCardOrbit);
  }

  function ensureCardOrbitLoop() {
    if (cardOrbitState.active) return;
    cardOrbitState.active = true;
    cardOrbitState.lastTime = performance.now();
    syncOrbitNavUI();
    if (cardOrbitState.raf === null) {
      cardOrbitState.raf = requestAnimationFrame(stepCardOrbit);
    }
  }

  function wrapAngle180(deg) {
    return ((deg + 180) % 360 + 360) % 360 - 180;
  }

  function renderOrbitingCards(cardUnfoldProg) {
    if (!packMetrics.ready) return;
    const { cardsCenterX, cardsCenterY, orbitRx, orbitRz, cards } = packMetrics;
    const total = cards.length || 30;
    const hasSelected = cardOrbitState.selectedIdx >= 0 && cardUnfoldProg < 0.12;
    const globalLeadEase = (cardOrbitState.leadIdx >= 0 && cardOrbitState.leadLift > 0.001)
      ? (1 - Math.pow(1 - cardOrbitState.leadLift, 3.2))
      : 0;

    cards.forEach((c) => {
      // Orbit-only clones gracefully fade out rapidly as all 10 primary cards burst open
      if (c.isClone) {
        const fadeOut = smoothstep(0.0, 0.24, cardUnfoldProg);
        if (fadeOut >= 0.995) {
          c.el.style.opacity = "0";
          if (c._vis !== "hidden") { c.el.style.visibility = "hidden"; c._vis = "hidden"; }
          if (c._pe !== "none") { c.el.style.pointerEvents = "none"; c._pe = "none"; }
          return;
        }
        if (c._vis !== "visible") { c.el.style.visibility = "visible"; c._vis = "visible"; }

        const theta = (c.idx / total) * Math.PI * 2 + cardOrbitState.angle;
        const sinT = Math.sin(theta);
        const cosT = Math.cos(theta);
        const frontFactor = (cosT + 1) * 0.5;

        const hoverL = cardOrbitState.hoverLifts[c.idx] || 0;
        const selL = cardOrbitState.selectLifts[c.idx] || 0;
        const selEase = 1 - Math.pow(1 - selL, 3);

        const rawOrbitX = cardsCenterX + sinT * orbitRx;
        const rawOrbitY = cardsCenterY + cosT * 12 - hoverL * 38 + globalLeadEase * 22;
        const rawOrbitZ = cosT * orbitRz - 32 + hoverL * 28 - globalLeadEase * 24;
        const rawRotY = wrapAngle180((theta * 180) / Math.PI - 90);
        const rawRotX = 4.5 * (1 - hoverL * 0.35);
        const rawScale = (0.84 + frontFactor * 0.22) * c.orbitBaseScale + hoverL * 0.04;
        const dimOthers = hasSelected && cardOrbitState.selectedIdx !== c.idx
          ? 0.56
          : (1 - globalLeadEase * 0.38);
        const rawOp = Math.min(1, (0.50 + frontFactor * 0.50 + hoverL * 0.25) * dimOthers);

        const readX = cardsCenterX;
        const readY = cardsCenterY - 52;
        const readZ = orbitRz + 185;
        const orbitX = rawOrbitX + (readX - rawOrbitX) * selEase;
        const orbitY = rawOrbitY + (readY - rawOrbitY) * selEase;
        const orbitZ = rawOrbitZ + (readZ - rawOrbitZ) * selEase;
        const orbitRotY = rawRotY * (1 - selEase);
        const orbitRotX = rawRotX * (1 - selEase);
        const orbitScale = (rawScale + (1.16 - rawScale) * selEase) * (1 - fadeOut * 0.24);
        const orbitOp = (rawOp + (1 - rawOp) * selEase) * (1 - fadeOut);

        c.el.style.transform =
          `translate3d(${(orbitX - c.cx).toFixed(2)}px, ${(orbitY - c.cy).toFixed(2)}px, ${orbitZ.toFixed(2)}px) ` +
          `rotateX(${orbitRotX.toFixed(2)}deg) rotateY(${orbitRotY.toFixed(2)}deg) ` +
          `scale(${orbitScale.toFixed(4)})`;
        c.el.style.opacity = orbitOp.toFixed(4);
        const baseZ = Math.round(frontFactor * 80) + 1;
        const nextZ = selL > 0.05
          ? String(210 + Math.round(selL * 30))
          : (hoverL > 0.12 ? String(130 + Math.round(hoverL * 20)) : String(baseZ));
        if (c._z !== nextZ) { c.el.style.zIndex = nextZ; c._z = nextZ; }
        const nextPe = fadeOut < 0.2 ? "auto" : "none";
        if (c._pe !== nextPe) { c.el.style.pointerEvents = nextPe; c._pe = nextPe; }
        const nextHov = hoverL > 0.15 && selL <= 0.05;
        if (c._hov !== nextHov) { c.el.classList.toggle("is-orbit-hovered", nextHov); c._hov = nextHov; }
        const nextSel = selL > 0.15;
        if (c._sel !== nextSel) { c.el.classList.toggle("is-orbit-selected", nextSel); c._sel = nextSel; }
        const isBack = Math.abs(orbitRotY) > 90;
        if (c._back !== isBack) { c.el.classList.toggle("is-back-face", isBack); c._back = isBack; }
        return;
      }

      const isLeadCard = !c.isClone && c.idx === cardOrbitState.leadIdx && globalLeadEase > 0.001;
      const leadEase = isLeadCard ? globalLeadEase : 0;
      const otherLeadDip = (!isLeadCard && globalLeadEase > 0.001) ? globalLeadEase : 0;
      const effUnfoldStart = isLeadCard ? 0.0 : c.unfoldStart;
      const u = clamp01((cardUnfoldProg - effUnfoldStart) / c.unfoldDur);

      if (u >= 0.9995) {
        c.el.style.transform = "none";
        c.el.style.opacity = "1";
        if (c._vis !== "visible") { c.el.style.visibility = "visible"; c._vis = "visible"; }
        if (c._z !== "") { c.el.style.zIndex = ""; c._z = ""; }
        if (c._pe !== "auto") { c.el.style.pointerEvents = "auto"; c._pe = "auto"; }
        if (c._unfold) { c.el.classList.remove("is-unfolding"); c._unfold = false; }
        if (c._hov) { c.el.classList.remove("is-orbit-hovered"); c._hov = false; }
        if (c._sel) { c.el.classList.remove("is-orbit-selected"); c._sel = false; }
        if (c._back) { c.el.classList.remove("is-back-face"); c._back = false; }
        if (!c._flat) { c.el.classList.add("is-flat-card"); c._flat = true; }
        return;
      }

      if (c._vis !== "visible") { c.el.style.visibility = "visible"; c._vis = "visible"; }
      if (c._flat) { c.el.classList.remove("is-flat-card"); c._flat = false; }

      // True 3D Radial Spoke Wheel around central vertical axis
      const theta = (c.idx / total) * Math.PI * 2 + cardOrbitState.angle;
      const sinT = Math.sin(theta);
      const cosT = Math.cos(theta);
      const frontFactor = (cosT + 1) * 0.5;

      const hoverL = cardOrbitState.hoverLifts[c.idx] || 0;
      const selL = cardOrbitState.selectLifts[c.idx] || 0;
      const selEase = 1 - Math.pow(1 - selL, 3);

      const rawOrbitX = cardsCenterX + sinT * orbitRx;
      const rawOrbitY = cardsCenterY + cosT * 12 - hoverL * 38 + otherLeadDip * 22;
      const rawOrbitZ = cosT * orbitRz - 32 + hoverL * 28 - otherLeadDip * 24;
      const rawRotY = wrapAngle180((theta * 180) / Math.PI - 90);
      const rawRotX = 4.5 * (1 - hoverL * 0.35);
      const rawScale = (0.84 + frontFactor * 0.22) * c.orbitBaseScale + hoverL * 0.04;
      const dimOthers = hasSelected && cardOrbitState.selectedIdx !== c.idx
        ? 0.56
        : (1 - otherLeadDip * 0.34);
      const rawOp = Math.min(1, (0.50 + frontFactor * 0.50 + hoverL * 0.25) * dimOthers);

      // When rising as the lead card before unfold (leadEase): shoots unmistakably straight UP above the spinning wheel!
      const vw = window.innerWidth || 1280;
      const readX = cardsCenterX;
      const readY = cardsCenterY - (leadEase > selEase ? (vw <= 640 ? 105 : 176) : 52);
      const readZ = orbitRz + (leadEase > selEase ? 195 : 185);
      const focusEase = Math.max(selEase, leadEase);
      const focusScale = leadEase > selEase ? (vw <= 640 ? 1.08 : 1.12) : 1.16;
      const orbitX = rawOrbitX + (readX - rawOrbitX) * focusEase;
      const orbitY = rawOrbitY + (readY - rawOrbitY) * focusEase;
      const orbitZ = rawOrbitZ + (readZ - rawOrbitZ) * focusEase;
      const orbitRotY = rawRotY * (1 - focusEase);
      const orbitRotX = rawRotX * (1 - focusEase);
      const orbitScale = rawScale + (focusScale - rawScale) * focusEase;
      const orbitOp = rawOp + (1 - rawOp) * focusEase;

      const easePos = 1 - Math.pow(1 - u, 3);
      const easeRot = easeInOutCubic(u);
      const invPos = 1 - easePos;
      const invRot = 1 - easeRot;
      const swingArc = Math.sin(u * Math.PI);

      const tx = (orbitX - c.cx) * invPos;
      const ty = (orbitY - c.cy) * invPos - swingArc * 18;
      const tz = orbitZ * invPos + swingArc * 115;
      const rotY = orbitRotY * invRot;
      const rotX = orbitRotX * invRot;
      const rotZ = (sinT < 0 ? -1 : 1) * swingArc * 2.2;
      const scale = 1 + (orbitScale - 1) * invPos + swingArc * 0.03;
      const op = 1 + (orbitOp - 1) * invPos;

      c.el.style.transform =
        `translate3d(${tx.toFixed(2)}px, ${ty.toFixed(2)}px, ${tz.toFixed(2)}px) ` +
        `rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg) rotateZ(${rotZ.toFixed(2)}deg) ` +
        `scale(${scale.toFixed(4)})`;
      c.el.style.opacity = op.toFixed(4);
      const baseZ = Math.round(frontFactor * 80) + 1;
      const nextZ = focusEase > 0.05
        ? String(210 + Math.round(focusEase * 30))
        : (hoverL > 0.12
          ? String(130 + Math.round(hoverL * 20))
          : (u > 0.005 ? String(100 + c.idx) : String(baseZ)));
      if (c._z !== nextZ) { c.el.style.zIndex = nextZ; c._z = nextZ; }
      if (c._pe !== "auto") { c.el.style.pointerEvents = "auto"; c._pe = "auto"; }
      const nextUnfold = u > 0.01 && u < 0.96;
      if (c._unfold !== nextUnfold) { c.el.classList.toggle("is-unfolding", nextUnfold); c._unfold = nextUnfold; }
      const nextHov = hoverL > 0.15 && selL <= 0.05;
      if (c._hov !== nextHov) { c.el.classList.toggle("is-orbit-hovered", nextHov); c._hov = nextHov; }
      const nextSel = selL > 0.15;
      if (c._sel !== nextSel) { c.el.classList.toggle("is-orbit-selected", nextSel); c._sel = nextSel; }
      const isBack = Math.abs(rotY) > 90;
      if (c._back !== isBack) { c.el.classList.toggle("is-back-face", isBack); c._back = isBack; }
    });
  }

  function measureCardPackMetrics() {
    const vw = window.innerWidth || 1280;

    // 1) Measure #horizontal-track independently (Intro -> Wall)
    let introEndX = vw * 0.36;
    let wallCenterOffset = trackDist;
    if (horizontalTrack) {
      const hTrackRect = horizontalTrack.getBoundingClientRect();
      if (introSlideEl) {
        introEndX = Math.max(120, (introSlideEl.getBoundingClientRect().right - hTrackRect.left) + 32);
      }
      if (horizontalLayer) {
        horizontalLayer.style.setProperty("--cards-start-x", `${Math.round(introEndX)}px`);
      }
      if (wallSlide) {
        const wallRect = wallSlide.getBoundingClientRect();
        const wallCenterX = (wallRect.left - hTrackRect.left) + wallRect.width * 0.5;
        wallCenterOffset = Math.max(0, Math.min(trackDist, wallCenterX + vw * 0.5));
      }
    }
    // Cache Junior->Senior red highlighter elements (driven by vertical panProg now)
    layoutCache.hlItems = jsRows
      ? Array.from(jsRows.querySelectorAll(".js-red-highlight"))
      : [];

    // 2) Measure #future-cards-track (Self-Profiling Cards -> Why -> How -> Archive)
    if (!futureCardsTrack || !selfProfilingGrid || !whaFolders) return;
    const cardEls = Array.from(selfProfilingGrid.querySelectorAll(".profile-card"));
    const folderEl = whaFolders.querySelector(".wha-folder-card");
    if (!cardEls.length || !folderEl) return;

    // Temporarily clear transforms so resting track-space coordinates are 100% exact
    cardEls.forEach((c) => {
      c.style.transform = "none";
      c.style.zIndex = "";
      c.style.removeProperty("--stand");
      c.style.removeProperty("--unfold-glow");
      c.classList.remove("is-unfolding", "is-orbit-hovered", "is-flat-card");
    });
    folderEl.style.transform = "none";

    const trackRect = futureCardsTrack.getBoundingClientRect();
    const cardsStartX = Math.max(0, selfProfilingGrid.getBoundingClientRect().left - trackRect.left);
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

    // Measure exact bounding box of the primary resting cards (excluding grid padding-right & orbit clones)
    const rawRects = cardEls.map((el) => el.getBoundingClientRect());
    let minLeft = Infinity;
    let maxRight = -Infinity;
    let minTop = Infinity;
    let maxBottom = -Infinity;
    rawRects.forEach((r, i) => {
      if (cardEls[i].classList.contains("is-orbit-clone")) return;
      const l = r.left - trackRect.left;
      const ri = r.right - trackRect.left;
      const t = r.top - trackRect.top;
      const b = r.bottom - trackRect.top;
      if (l < minLeft) minLeft = l;
      if (ri > maxRight) maxRight = ri;
      if (t < minTop) minTop = t;
      if (b > maxBottom) maxBottom = b;
    });

    const cardsCenterX = (minLeft + maxRight) * 0.5;
    const cardsCenterY = (minTop + maxBottom) * 0.5;
    const cardsBlockW = Math.max(240, maxRight - minLeft);

    // Pin futureCardsTrack right when the card block centers dead-center in the viewport
    const cardsPinOffset = cardsCenterX + vw * 0.5;

    // Measure exact Why -> How -> Archive center so 1 scroll sweeps cards into Self-Profiling folder & centers WHA!
    const whaSlideEl = document.getElementById("why-how-archive");
    const whaRect = whaSlideEl ? whaSlideEl.getBoundingClientRect() : folderRect;
    const whaCenterX = (whaRect.left - trackRect.left) + whaRect.width * 0.5;
    const whaCenterOffset = Math.max(cardsPinOffset, whaCenterX + vw * 0.5);
    const whaTravelDist = Math.max(Math.round(vw * 0.6), Math.round(whaCenterOffset - cardsPinOffset));

    // 3D Radial Spoke Wheel radii around central vertical hub
    const orbitRx = Math.min(vw * 0.30, cardsBlockW * 0.36);
    const orbitRz = Math.min(vw * 0.22, 255);
    const orbitBaseScale = vw <= 640 ? 1.0 : 1.02;

    const baseCount = (content.selfProfiling && content.selfProfiling.length) || 10;
    const computedCols = selfProfilingGrid
      ? window.getComputedStyle(selfProfilingGrid).gridTemplateColumns.trim().split(/\s+/).filter(Boolean).length
      : 0;
    const cols = computedCols > 0 ? computedCols : (vw <= 640 ? 2 : Math.max(1, Math.ceil(baseCount / 2)));

    const cards = cardEls.map((el, idx) => {
      const isClone = el.classList.contains("is-orbit-clone");
      const r = rawRects[idx];
      const cx = (r.left - trackRect.left) + r.width * 0.5;
      const cy = (r.top - trackRect.top) + r.height * 0.5;
      const row = Math.floor(idx / cols);
      const col = idx % cols;

      const unfoldStep = baseCount > 1 ? (0.14 / (baseCount - 1)) : 0.02;
      const unfoldStart = 0.01 + (idx % baseCount) * unfoldStep;
      const unfoldDur = 0.84;

      const orderFromRight = (cols - 1) - col;
      const start = orderFromRight * 0.092 + row * 0.042;
      const duration = 0.50;
      return {
        el,
        idx,
        isClone,
        row,
        col,
        cx,
        cy,
        orbitBaseScale,
        unfoldStart,
        unfoldDur,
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
      introEndX,
      cardsStartX,
      cardsPinOffset,
      whaCenterOffset,
      whaTravelDist,
      wallCenterOffset,
      seniorCenterOffset: wallCenterOffset,
      cardsCenterX,
      cardsCenterY,
      orbitRx,
      orbitRz,
      cards
    };
  }

  function mapHorizontalScroll(hScroll) {
    if (!packMetrics.ready || cardsUnfoldDist <= 0 || isEditing || reducedMotion) {
      return { hTrackOffset: Math.min(trackDist, hScroll), cardUnfoldProg: 1 };
    }
    const pin = packMetrics.cardsPinOffset;
    if (hScroll <= pin) {
      return { hTrackOffset: hScroll, cardUnfoldProg: 0 };
    }
    if (hScroll < pin + cardsUnfoldDist) {
      return {
        hTrackOffset: pin,
        cardUnfoldProg: clamp01((hScroll - pin) / cardsUnfoldDist)
      };
    }
    return {
      hTrackOffset: Math.min(trackDist, hScroll - cardsUnfoldDist),
      cardUnfoldProg: 1
    };
  }

  function updateCardsIntoFolder(hTrackOffset, cardUnfoldProg, fInView = true) {
    if (!packMetrics.ready) return;
    const vw = window.innerWidth || 1280;
    const { folderEl, folderCenterX, orbitFolder, orbitCenterX, cardsPinOffset, cards } = packMetrics;

    cardOrbitState.lastTrackOffset = hTrackOffset;
    cardOrbitState.lastUnfoldProg = cardUnfoldProg;

    // Auto-reveal Work-Profiling burgundy fill & 3D Coming Soon orbit ring as soon as it scrolls into view
    if (orbitFolder) {
      if (isEditing) {
        orbitFolder.classList.remove("is-scroll-revealed");
      } else {
        const orbitScreenX = (vw - hTrackOffset) + orbitCenterX;
        orbitFolder.classList.toggle("is-scroll-revealed", orbitScreenX <= vw * 0.80);
      }
    }

    // Keep all 8 primary cards upright and hide orbit-only clones while in Edit Text mode or reduced-motion
    if (isEditing || reducedMotion) {
      stopCardOrbitLoop();
      if (selfProfilingGrid) selfProfilingGrid.classList.add("is-cards-unfolded");
      cards.forEach(({ el, isClone }) => {
        if (isClone) {
          el.style.opacity = "0";
          el.style.visibility = "hidden";
          el.style.pointerEvents = "none";
          return;
        }
        el.style.transform = "none";
        el.style.opacity = "1";
        el.style.visibility = "visible";
        el.style.zIndex = "";
        el.style.pointerEvents = "auto";
        el.style.setProperty("--stand", "0");
        el.style.setProperty("--unfold-glow", "0");
        el.classList.remove("is-unfolding", "is-orbit-hovered", "is-orbit-selected", "is-back-face");
        el.classList.add("is-flat-card");
      });
      if (folderEl) {
        folderEl.style.transform = "";
        folderEl.classList.remove("is-receiving", "is-filled");
      }
      return;
    }

    // Phase 1: Sharp-Edged Glass Cards orbiting around central pivot + hover lift -> sequentially unfold
    if (cardUnfoldProg < 0.9995) {
      if (selfProfilingGrid) selfProfilingGrid.classList.toggle("is-cards-unfolded", cardUnfoldProg >= 0.72);
      if (!(cardOrbitState.active && cardUnfoldProg < 0.001)) {
        renderOrbitingCards(cardUnfoldProg);
      }
      // Only run 60fps orbital spin RAF while the cards runway is actually near/on screen!
      if (fInView) {
        ensureCardOrbitLoop();
      } else {
        stopCardOrbitLoop();
      }
      if (folderEl) {
        folderEl.style.transform = "";
        folderEl.classList.remove("is-receiving", "is-filled");
      }
      return;
    }

    stopCardOrbitLoop();

    // Phase 2: All cards unfolded flat -> sweep into the Self-Profiling 3D folder as Why -> How -> Archive enters
    const folderScreenX = (vw - hTrackOffset) + folderCenterX;
    const folderScreenXAtPin = (vw - cardsPinOffset) + folderCenterX;
    const startX = Math.min(vw * 1.06, folderScreenXAtPin - 24);
    const endX = vw * 0.28;
    const packProg = clamp01((startX - folderScreenX) / Math.max(240, startX - endX));
    if (selfProfilingGrid) selfProfilingGrid.classList.toggle("is-cards-unfolded", packProg < 0.55);

    cards.forEach((c) => {
      if (c.isClone) {
        c.el.style.opacity = "0";
        if (c._vis !== "hidden") { c.el.style.visibility = "hidden"; c._vis = "hidden"; }
        if (c._pe !== "none") { c.el.style.pointerEvents = "none"; c._pe = "none"; }
        return;
      }
      if (c._vis !== "visible") { c.el.style.visibility = "visible"; c._vis = "visible"; }
      if (c._z !== "") { c.el.style.zIndex = ""; c._z = ""; }
      if (c._unfold) { c.el.classList.remove("is-unfolding"); c._unfold = false; }
      if (c._hov) { c.el.classList.remove("is-orbit-hovered"); c._hov = false; }
      if (c._sel) { c.el.classList.remove("is-orbit-selected"); c._sel = false; }
      if (c._back) { c.el.classList.remove("is-back-face"); c._back = false; }
      const u = clamp01((packProg - c.start) / c.duration);

      if (u <= 0.0005) {
        c.el.style.transform = "none";
        c.el.style.opacity = "1";
        c.el.style.pointerEvents = "auto";
        c.el.classList.add("is-flat-card");
        return;
      }

      c.el.classList.remove("is-flat-card");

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

  function syncHeroTitleOpticalAlign() {
    if (!glassDossierStage) return;
    const headerLeft = siteHeader ? siteHeader.querySelector(".header-left") : null;
    if (!headerLeft) return;
    const stageRect = glassDossierStage.getBoundingClientRect();
    const headerRect = headerLeft.getBoundingClientRect();
    if (stageRect.width < 10) return;
    // Optical hanging alignment (Option 2):
    // Align Instrument Serif capital 'P' thick vertical stem directly under "Jiyeon Kim"'s 'J'
    // while letting only the thin left serif overhang slightly (~1.75% of stage width at 24.2cqw).
    const serifOverhang = stageRect.width * 0.0156;
    const rawLeftPx = headerRect.left - stageRect.left - serifOverhang;
    const alignedLeftPx = stageRect.left <= headerRect.left
      ? Math.max(-stageRect.left + 8, rawLeftPx)
      : stageRect.width * 0.0365;
    glassDossierStage.style.setProperty("--hero-title-left", `${alignedLeftPx.toFixed(2)}px`);
  }

  function updateRunwayLayout() {
    const vh = window.innerHeight || 800;
    const vw = window.innerWidth || 1280;
    verticalDist = Math.round(vh * (vw <= 640 ? 3.4 : 4.1));
    trackDist = horizontalTrack ? Math.max(vw, horizontalTrack.scrollWidth) : vw;
    cardsUnfoldDist = (isEditing || reducedMotion) ? 0 : Math.round(vh * (vw <= 640 ? 1.35 : 1.75));
    horizontalDist = trackDist;
    dropDist = Math.round(vh * (vw <= 640 ? 1.8 : 2.1));
    stringDist = Math.round(vh * (vw <= 640 ? 0.65 : 0.78));
    zoomDist = 0;
    runway.style.height = `${Math.round(vh + verticalDist + horizontalDist + dropDist + stringDist + zoomDist)}px`;
    syncHeroTitleOpticalAlign();
    measureCardPackMetrics();
    if (futureCardsRunway) {
      const whaTravelDist = packMetrics.whaTravelDist || Math.round(vw * 0.8);
      futureCardsRunway.style.height = `${Math.round(vh + whaTravelDist * 2)}px`;
    }
    measureFallingPaperOrigin();
    profilingGeoCache.valid = false;

    // Refresh zero-reflow scroll cache once after layout settles
    layoutCache.runwayTop = runway ? Math.round(runway.getBoundingClientRect().top + window.scrollY) : 0;
    layoutCache.ebW = (evidenceStageBox && evidenceStageBox.offsetWidth) || Math.min(vw, vh * 5692 / 3200);
    layoutCache.ebH = (evidenceStageBox && evidenceStageBox.offsetHeight) || (layoutCache.ebW * 3200 / 5692);
    layoutCache.ziW = (zoomInStageBox && zoomInStageBox.offsetWidth) || Math.min(vw, vh * 6988 / 3909);
    layoutCache.ziH = (zoomInStageBox && zoomInStageBox.offsetHeight) || (layoutCache.ziW * 3909 / 6988);
    layoutCache.perfTop = performanceSection ? Math.round(performanceSection.getBoundingClientRect().top + window.scrollY) : 999999;
  }

  function computeScrollPx() {
    const maxScroll = verticalDist + horizontalDist + dropDist + stringDist + zoomDist;
    return Math.max(0, Math.min(maxScroll, window.scrollY - layoutCache.runwayTop));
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

  const profilingGeoCache = {
    valid: false,
    stageLeft: 0,
    stageTop: 0,
    lensBaseLeft: 0,
    lensBaseTop: 0,
    lensW: 0,
    lensH: 0,
    rimBaseRight: 0,
    rimBaseTop: 0,
    rimH: 0,
    anchorTrackX: 0,
    anchorTrackY: 0,
    anchorW: 0,
    anchorH: 0,
    headTrackLeft: 0,
    headTrackTop: 0,
    headW: 0,
    headH: 0,
    rayOffsets: []
  };

  function ensureProfilingGeoCache(hTrackOffset, vw, lensStageShift, panY) {
    if (profilingGeoCache.valid) return true;
    const lensEl = winaidTopPhoto || winaidFloorMagStage;
    if (!stickyStage || !lensEl || !introCopyAnchor || !introHeading || !winaidLensRimAnchor) return false;
    const stageRect = stickyStage.getBoundingClientRect();
    const lensRect = lensEl.getBoundingClientRect();
    const rimRect = winaidLensRimAnchor.getBoundingClientRect();
    const anchorRect = introCopyAnchor.getBoundingClientRect();
    const headRect = introHeading.getBoundingClientRect();
    if (lensRect.width <= 10 || anchorRect.width <= 10 || headRect.width <= 10) return false;

    const trackOriginX = vw - hTrackOffset;
    profilingGeoCache.stageLeft = stageRect.left;
    profilingGeoCache.stageTop = stageRect.top;
    profilingGeoCache.lensBaseLeft = lensRect.left + lensStageShift;
    profilingGeoCache.lensBaseTop = lensRect.top;
    profilingGeoCache.lensW = lensRect.width;
    profilingGeoCache.lensH = lensRect.height;
    profilingGeoCache.rimBaseRight = rimRect.right + lensStageShift;
    profilingGeoCache.rimBaseTop = rimRect.top;
    profilingGeoCache.rimH = rimRect.height;
    profilingGeoCache.anchorTrackX = anchorRect.left - trackOriginX;
    profilingGeoCache.anchorTrackY = anchorRect.top + panY;
    profilingGeoCache.anchorW = anchorRect.width;
    profilingGeoCache.anchorH = anchorRect.height;
    profilingGeoCache.headTrackLeft = headRect.left - trackOriginX;
    profilingGeoCache.headTrackTop = headRect.top + panY;
    profilingGeoCache.headW = headRect.width;
    profilingGeoCache.headH = headRect.height;

    const lineEls = introHeading.querySelectorAll(".editable-field");
    profilingGeoCache.rayOffsets = profilingRays
      ? profilingRays.rays.map(({ spec }) => {
        const lineEl = lineEls[spec.lineIdx] || null;
        const gRect = getGlyphRect(lineEl, spec.matcher, spec.charOffset);
        if (gRect) {
          return {
            relX: (gRect.left + gRect.width * spec.fx) - headRect.left,
            relY: (gRect.top + gRect.height * spec.fy) - headRect.top
          };
        }
        return {
          relX: headRect.width * spec.fbX,
          relY: headRect.height * spec.fbY
        };
      })
      : [];
    profilingGeoCache.valid = true;
    return true;
  }

  function updateProfilingRays(hOffset, vw, suckProg, lensStageShift, panY) {
    if (!profilingRays || !profilingRaysSvg || !winaidLensRimAnchor || !introHeading || !stickyStage) return;

    const cardsStartX = packMetrics.introEndX || vw * 0.36;
    if (hOffset <= 8 || !winaidLayer || (suckProg || 0) >= 0.78 || hOffset > cardsStartX * 1.45) {
      if (profilingRaysSvg.style.opacity !== "0") {
        profilingRaysSvg.style.opacity = "0";
      }
      raysInteractiveActive = false;
      return;
    }

    if (!ensureProfilingGeoCache(hOffset, vw, lensStageShift || 0, panY || 0)) {
      profilingRaysSvg.style.opacity = "0";
      raysInteractiveActive = false;
      return;
    }

    const g = profilingGeoCache;
    const shift = lensStageShift || 0;
    const curPanY = panY || 0;
    const ox = (g.rimBaseRight - shift) - g.stageLeft;
    const headLeftAbs = (vw - hOffset) + g.headTrackLeft;
    const headTopAbs = g.headTrackTop - curPanY;
    const headLeft = headLeftAbs - g.stageLeft;
    const headRight = headLeft + g.headW;

    // Fade rays smoothly as intro copy glides inside the camera lens aperture
    const suckFade = 1 - smoothstep(0.32, 0.78, suckProg || 0);

    // Keep tracking continuously alive while "Profiling why we work" is anywhere on screen
    if (headLeft > vw * 0.99 || headRight <= 0 || suckFade <= 0.002) {
      profilingRaysSvg.style.opacity = "0";
      raysInteractiveActive = false;
      return;
    }

    // Shoot radially out as "Profiling why we work" glides in from right (vw*0.96 -> vw*0.56)
    const masterProg = clamp01((vw * 0.96 - headLeft) / Math.max(120, vw * 0.40));
    const exitFade = smoothstep(0, 90, headRight);
    const layerOpacity = clamp01(masterProg * 2.2) * exitFade * suckFade;

    if (layerOpacity <= 0.002) {
      profilingRaysSvg.style.opacity = "0";
      raysInteractiveActive = false;
      return;
    }

    raysInteractiveActive = !isEditing;
    profilingRaysSvg.style.opacity = layerOpacity.toFixed(4);

    const oy = (g.rimBaseTop - g.stageTop) + g.rimH * 0.50;
    profilingRays.originDot.setAttribute("cx", ox.toFixed(2));
    profilingRays.originDot.setAttribute("cy", oy.toFixed(2));
    profilingRays.originDot.style.opacity = smoothstep(0, 14, ox).toFixed(3);

    const headTopRel = headTopAbs - g.stageTop;
    const visLeft = Math.max(0, ox);
    const visGap = headLeft - visLeft;

    profilingRays.rays.forEach(({ spec, line, dotEl, telEl }, idx) => {
      const off = g.rayOffsets[idx];
      const tx = off ? headLeft + off.relX : headLeft + g.headW * spec.fbX;
      const ty = off ? headTopRel + off.relY : headTopRel + g.headH * spec.fbY;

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

  // ------------------------------------------------------------------------
  // Progressive Text Scramble / Decode Reveal inside the Crystal Lens
  // (Dash placeholders -> random glyph scramble -> left-to-right lock-in,
  //  modeled directly after typing.mov 3.4s -> 4.0s)
  // ------------------------------------------------------------------------
  const SCRAMBLE_LATIN_LOWER = "abcdefghijklmnopqrstuvwxyz";
  const SCRAMBLE_LATIN_UPPER = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  const SCRAMBLE_KO_POOL =
    "가나다라마바사아자차카타파하거너더러머버서어저고노도로모보소오조구누두루무부수우주일마음프로파일링답찾기성피구담분길이사";

  let lensScrambleRaf = null;
  let lensScramblePlayed = false;
  let lensScrambleDone = false;
  let lensCueEligible = false;
  let autoLensFocusTimer = null;

  function cancelAutoLensFocus() {
    if (autoLensFocusTimer !== null) {
      clearTimeout(autoLensFocusTimer);
      autoLensFocusTimer = null;
    }
  }

  function scheduleAutoLensFocus(delayMs) {
    cancelAutoLensFocus();
    if (isEditing || reducedMotion) return;
    autoLensFocusTimer = setTimeout(() => {
      autoLensFocusTimer = null;
      if (isEditing || reducedMotion || dropAnim.active) return;
      const scrollPx = computeScrollPx();
      const focusPx = getLensFocusPx();
      if (scrollPx < focusPx - 28 && scrollPx >= verticalDist * 0.70) {
        triggerOneScrollDrop("lens-focus");
      }
    }, delayMs || 150);
  }

  let autoCardsRackTimer = null;

  function cancelAutoCardsRack() {
    if (autoCardsRackTimer !== null) {
      clearTimeout(autoCardsRackTimer);
      autoCardsRackTimer = null;
    }
  }

  function scheduleAutoCardsRack(delayMs) {
    cancelAutoCardsRack();
    if (isEditing || reducedMotion) return;
    if (!packMetrics.ready || cardsUnfoldDist <= 0) return;
    autoCardsRackTimer = setTimeout(() => {
      autoCardsRackTimer = null;
      if (isEditing || reducedMotion || dropAnim.active) return;
      const scrollPx = computeScrollPx();
      const focusPx = getLensFocusPx();
      const rackPx = getCardsRackPx();
      if (scrollPx >= focusPx - 48 && scrollPx < rackPx - 28) {
        triggerOneScrollDrop("cards-rack");
      }
    }, delayMs || 900);
  }

  function getIntroScrambleTargets() {
    const line1El = introHeading ? introHeading.querySelector('[data-path="chaptersIntro.headingLine1"]') : null;
    const line2El = introHeading ? introHeading.querySelector('[data-path="chaptersIntro.headingLine2"]') : null;
    const noteEl = introNote || document.getElementById("intro-note");
    return [
      {
        el: line1El,
        text: String(getByPath(content, "chaptersIntro.headingLine1") || "Profiling"),
        isSerif: true,
        isKorean: false,
        startMs: 0,
        durMs: 360,
        wave: 3
      },
      {
        el: line2El,
        text: String(getByPath(content, "chaptersIntro.headingLine2") || "why we work"),
        isSerif: true,
        isKorean: false,
        startMs: 150,
        durMs: 440,
        wave: 3
      },
      {
        el: noteEl,
        text: String(getByPath(content, "chaptersIntro.noteKo") || "일하는 마음을 프로파일링 하다.").trim(),
        isSerif: false,
        isKorean: true,
        startMs: 340,
        durMs: 580,
        wave: 4
      }
    ].filter((item) => item.el);
  }

  function pickScrambleGlyph(origChar, isKorean) {
    if (/\s/.test(origChar)) return origChar;
    if (isKorean || /[\uAC00-\uD7A3]/.test(origChar)) {
      return SCRAMBLE_KO_POOL[Math.floor(Math.random() * SCRAMBLE_KO_POOL.length)];
    }
    if (/[A-Z]/.test(origChar)) {
      return SCRAMBLE_LATIN_UPPER[Math.floor(Math.random() * SCRAMBLE_LATIN_UPPER.length)];
    }
    if (/[a-z]/.test(origChar)) {
      return SCRAMBLE_LATIN_LOWER[Math.floor(Math.random() * SCRAMBLE_LATIN_LOWER.length)];
    }
    return origChar;
  }

  function renderScrambleLine(item, lockedCount, activeChars) {
    const { el, text, isSerif, isKorean } = item;
    const total = text.length;
    if (lockedCount >= total) {
      if (isSerif) {
        renderWithFiLigature(el, text);
      } else {
        renderWithInlineCopy(el, text);
      }
      return;
    }

    const lockedStr = text.slice(0, lockedCount);
    const activeEnd = Math.min(total, lockedCount + activeChars.length);
    const dashChar = isKorean ? "—" : "–";
    let dashStr = "";
    for (let i = activeEnd; i < total; i++) {
      dashStr += text[i] === "\n" ? "\n" : (/\s/.test(text[i]) ? " " : dashChar);
    }

    el.textContent = "";
    if (lockedStr) {
      if (isSerif && (lockedStr.includes("fi") || lockedStr.includes("©"))) {
        const frag = document.createElement("span");
        renderWithFiLigature(frag, lockedStr);
        while (frag.firstChild) el.appendChild(frag.firstChild);
      } else if (!isSerif && lockedStr.includes("©")) {
        const frag = document.createElement("span");
        renderWithInlineCopy(frag, lockedStr);
        while (frag.firstChild) el.appendChild(frag.firstChild);
      } else {
        el.appendChild(document.createTextNode(lockedStr));
      }
    }
    if (activeChars) {
      const actSpan = document.createElement("span");
      actSpan.className = "scramble-active";
      actSpan.textContent = activeChars;
      el.appendChild(actSpan);
    }
    if (dashStr) {
      const dashSpan = document.createElement("span");
      dashSpan.className = "scramble-dash";
      dashSpan.textContent = dashStr;
      el.appendChild(dashSpan);
    }
  }

  function resetLensTextScramble(rearm) {
    if (lensScrambleRaf) {
      cancelAnimationFrame(lensScrambleRaf);
      lensScrambleRaf = null;
    }
    const items = getIntroScrambleTargets();
    items.forEach((item) => {
      if (item.isSerif) {
        renderWithFiLigature(item.el, item.text);
      } else {
        renderWithInlineCopy(item.el, item.text);
      }
      item.el.style.opacity = "";
    });
    if (introCopyAnchor) introCopyAnchor.style.minWidth = "";
    if (introCopy) {
      introCopy.style.minWidth = "";
      introCopy.classList.remove("is-scrambling");
    }
    if (rearm) {
      lensScramblePlayed = false;
      lensScrambleDone = false;
      lensCueEligible = false;
      if (lensNextCue) lensNextCue.classList.remove("is-visible");
    }
    profilingGeoCache.valid = false;
  }

  function startLensTextScramble() {
    if (isEditing || reducedMotion || lensScramblePlayed) return;
    const items = getIntroScrambleTargets();
    if (!items.length) return;

    lensScramblePlayed = true;
    if (lensScrambleRaf) cancelAnimationFrame(lensScrambleRaf);

    // Lock natural box width briefly so dash placeholders never shift lens dead-center alignment!
    if (introCopyAnchor && introCopy) {
      const natW = Math.ceil(introCopyAnchor.getBoundingClientRect().width);
      if (natW > 40) {
        introCopyAnchor.style.minWidth = `${natW}px`;
        introCopy.style.minWidth = `${natW}px`;
      }
      introCopy.classList.add("is-scrambling");
    }

    const t0 = performance.now();
    const totalMs = Math.max(...items.map((it) => it.startMs + it.durMs)) + 40;
    const TICK_MS = 38;
    let lastTick = -1;

    // Immediately show dash placeholders on start frame (exact typing.mov beat 1!)
    items.forEach((it) => {
      renderScrambleLine(it, 0, "");
      if (it.isKorean) it.el.style.opacity = "0.55";
    });

    function step(now) {
      if (isEditing) {
        resetLensTextScramble(true);
        return;
      }
      const elapsed = now - t0;
      const tickIdx = Math.floor(elapsed / TICK_MS);

      if (tickIdx !== lastTick) {
        lastTick = tickIdx;
        items.forEach((it) => {
          const total = it.text.length;
          if (elapsed < it.startMs) {
            renderScrambleLine(it, 0, "");
            if (it.isKorean) it.el.style.opacity = "0.55";
            return;
          }
          const prog = clamp01((elapsed - it.startMs) / it.durMs);
          if (prog >= 1) {
            renderScrambleLine(it, total, "");
            if (it.isKorean) it.el.style.opacity = "";
            return;
          }
          const lockedCount = Math.floor(prog * total);
          const activeLen = Math.min(it.wave, total - lockedCount);
          let activeStr = "";
          for (let i = 0; i < activeLen; i++) {
            activeStr += pickScrambleGlyph(it.text[lockedCount + i], it.isKorean);
          }
          renderScrambleLine(it, lockedCount, activeStr);
          if (it.isKorean) {
            it.el.style.opacity = (0.55 + prog * 0.45).toFixed(3);
          }
        });
      }

      if (elapsed < totalMs) {
        lensScrambleRaf = requestAnimationFrame(step);
      } else {
        lensScrambleDone = true;
        resetLensTextScramble(false);
        if (lensNextCue && !isEditing && lensCueEligible) {
          lensNextCue.classList.add("is-visible");
        }
      }
    }

    lensScrambleRaf = requestAnimationFrame(step);
  }

  // ------------------------------------------------------------------------
  // 7c. Synchronized Dual-Layer Typewriter Typing Reveal on Hero "Profiler ©"
  //     (Types character-by-character across both front unobstructed layer &
  //      behind-Moru-glass refracted layer with a synced thin editorial caret!)
  // ------------------------------------------------------------------------
  let heroScrambleRaf = null;
  let heroScrambleArmed = false;

  function getHeroScrambleElements() {
    const frontWord = document.querySelector("#hero-title-lockup .hero-title-word");
    const behindWord = document.querySelector("#hero-title-lockup-behind .hero-title-word");
    const copies = Array.from(document.querySelectorAll(".hero-title-lockup .hero-title-copy"));
    const words = [frontWord, behindWord].filter(Boolean);
    const text = String(getByPath(content, "hero.titleWord") || "Profiler");
    return { words, copies, text };
  }

  function renderHeroTypingWord(el, text, typedCount, caretMode) {
    const typedStr = text.slice(0, typedCount);
    el.textContent = "";
    if (typedStr) {
      if (typedStr.includes("fi")) {
        const frag = document.createElement("span");
        frag.className = "hero-title-word";
        renderWithFiLigature(frag, typedStr);
        while (frag.firstChild) el.appendChild(frag.firstChild);
      } else {
        el.appendChild(document.createTextNode(typedStr));
      }
    } else {
      el.appendChild(document.createTextNode("\u200B"));
    }
    if (caretMode && caretMode !== "none") {
      const caret = document.createElement("span");
      caret.className =
        "hero-typing-caret" +
        (caretMode === "blink" ? " is-blinking" : "") +
        (caretMode === "fade" ? " is-fading" : "");
      caret.setAttribute("aria-hidden", "true");
      el.appendChild(caret);
    }
  }

  function resetHeroTitleScramble() {
    if (heroScrambleRaf) {
      cancelAnimationFrame(heroScrambleRaf);
      heroScrambleRaf = null;
    }
    const { words, copies, text } = getHeroScrambleElements();
    words.forEach((el) => {
      el.style.width = "";
      el.style.display = "";
      renderWithFiLigature(el, text);
    });
    copies.forEach((cp) => {
      cp.style.transition = "";
      cp.style.opacity = "";
    });
  }

  function startHeroTitleScramble() {
    if (isEditing || reducedMotion) return;
    const { words, copies, text } = getHeroScrambleElements();
    if (!words.length || !text) return;

    if (heroScrambleRaf) {
      cancelAnimationFrame(heroScrambleRaf);
      heroScrambleRaf = null;
    }

    // Measure full word width before typing so the behind-Moru SVG filter box & © position never shift per keystroke
    words.forEach((el) => {
      el.style.width = "";
      el.style.display = "";
      renderWithFiLigature(el, text);
    });
    const fullW = words[0].getBoundingClientRect().width;
    if (fullW > 0) {
      words.forEach((el) => {
        el.style.display = "inline-block";
        el.style.width = `${fullW.toFixed(2)}px`;
      });
    }

    // Natural editorial keystroke cadence (ms per character)
    const CHAR_RHYTHM = [125, 92, 102, 118, 86, 98, 106, 114];
    const INITIAL_BLINK_MS = 180;
    const thresholds = [];
    let acc = INITIAL_BLINK_MS;
    for (let i = 0; i < text.length; i++) {
      acc += CHAR_RHYTHM[i % CHAR_RHYTHM.length];
      thresholds.push(acc);
    }
    const TYPING_END_MS = acc;
    const CARET_FADE_MS = TYPING_END_MS + 420;
    const COPY_REVEAL_MS = TYPING_END_MS + 460;
    const TOTAL_MS = CARET_FADE_MS + 360;

    const t0 = performance.now();
    let lastCount = -1;
    let lastStage = "";
    let copyRevealed = false;

    // Start with blinking thin caret on empty line across both layers
    words.forEach((el) => renderHeroTypingWord(el, text, 0, "blink"));
    copies.forEach((cp) => {
      cp.style.transition = "none";
      cp.style.opacity = "0";
    });

    function step(now) {
      if (isEditing) {
        resetHeroTitleScramble();
        return;
      }
      const elapsed = now - t0;

      let count = 0;
      while (count < thresholds.length && elapsed >= thresholds[count]) {
        count++;
      }

      let stage = "typing";
      if (elapsed < INITIAL_BLINK_MS) {
        stage = "init-blink";
      } else if (elapsed >= CARET_FADE_MS) {
        stage = "fade";
      } else if (count >= text.length) {
        stage = "done-blink";
      }

      if (count !== lastCount || stage !== lastStage) {
        lastCount = count;
        lastStage = stage;
        const caretMode =
          stage === "init-blink" || stage === "done-blink"
            ? "blink"
            : stage === "fade"
              ? "fade"
              : "solid";
        words.forEach((el) => renderHeroTypingWord(el, text, count, caretMode));
      }

      if (!copyRevealed && elapsed >= COPY_REVEAL_MS) {
        copyRevealed = true;
        copies.forEach((cp) => {
          cp.style.transition = "";
          cp.style.opacity = "1";
        });
      }

      if (elapsed < TOTAL_MS) {
        heroScrambleRaf = requestAnimationFrame(step);
      } else {
        resetHeroTitleScramble();
        heroOrbitSim.refreshColliders();
      }
    }

    heroScrambleRaf = requestAnimationFrame(step);
  }

  function updateZoomMatchCut(zoomProg, vw, vh) {
    if (!evidenceStageBox || !zoomInLayer || !zoomInStageBox) return;

    if (zoomProg <= 0.0005) {
      if (evidenceStageBox.style.transform !== "none") evidenceStageBox.style.transform = "none";
      if (zoomInLayer.style.visibility !== "hidden") {
        zoomInLayer.style.visibility = "hidden";
        zoomInLayer.style.opacity = "0";
      }
      return;
    }

    // Exact centered 16:9 artboard dimensions from resize cache (zero forced reflow per scroll frame!)
    const ebW = layoutCache.ebW;
    const ebH = layoutCache.ebH;
    const ziW = layoutCache.ziW;
    const ziH = layoutCache.ziH;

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

    // #hero-runway horizontal track now goes directly: Intro ("Profiling why we work") -> Junior -> Senior
    const hTrackOffset = hOffset;
    lastHTrackOffset = hTrackOffset;

    // Keep Junior->Senior on unified Dark black / Light white studio background (no burgundy wall crossfade)
    if (seniorRedBg) {
      seniorRedBg.style.opacity = "0";
    }
    if (seniorSlide) {
      seniorSlide.classList.remove("is-red-bg");
    }

    // Beat 1+ (dProg: 0.145 -> 0.920): Vertical pan from wall.png -> Evidence_Board-001.png
    const panProg = clamp01((dProg - 0.145) / (0.920 - 0.145));
    const panY = panProg * vh;

    const cardsStartX = packMetrics.introEndX || vw * 0.36;
    const cardsScreenX = (vw - hTrackOffset) + cardsStartX;

    if (siteHeader) {
      const endingEl = document.getElementById("ending-page");
      const inEnding = Boolean(endingEl && endingEl.getBoundingClientRect().top <= vh * 0.48);
      const hideAllHeader = panProg > 0.01 && !inEnding;
      siteHeader.classList.toggle("is-hidden-vertical", hideAllHeader);
      siteHeader.classList.toggle("is-cards-minimal", false);
    }

    // Keep Top-View Camera Lens following cleanly alongside "Profiling why we work"
    // right up until the Self-Profiling cards begin entering from the right!
    let lensStageShift = 0;
    if (winaidLayer) {
      const followRange = Math.max(140, cardsStartX + vw * 0.14);
      const followProg = clamp01(hTrackOffset / followRange);
      const followShift = followProg * (vw * 0.23);
      const exitShift = Math.max(0, vw * 0.86 - cardsScreenX) * 1.18;
      lensStageShift = Math.min(vw + 60, followShift + exitShift);
      winaidLayer.style.transform = hTrackOffset > 0.5 ? `translate3d(${(-lensStageShift).toFixed(2)}px, 0, 0)` : "none";
      winaidLayer.style.visibility = (currentFilmProgress < 0.04 || lensStageShift >= vw + 40) ? "hidden" : "visible";
      if (hTrackOffset > 10 && lensStageShift >= vw * 0.58) {
        winaidInteractiveActive = false;
      }
    }

    if (horizontalLayer) {
      const x = vw - hTrackOffset;
      horizontalLayer.dataset.panY = panY.toFixed(2);
      horizontalLayer.style.transform = `translate3d(${x.toFixed(2)}px, ${(-panY).toFixed(2)}px, 0)`;
      horizontalLayer.style.visibility = (hOffset <= 1 || panProg >= 0.999) ? "hidden" : "visible";
      horizontalLayer.classList.toggle("is-active", hOffset > 20 && panProg < 0.55);
    }

    // Pull & shrink "Profiling / why we work / 일하는 마음을 프로파일링 하다." cleanly into the exact center of the camera lens!
    const suckStart = Math.max(110, cardsStartX * 0.48);
    const suckEnd = Math.max(suckStart + 180, cardsStartX * 1.04);
    const suckRaw = (isEditing || hTrackOffset <= 8) ? 0 : clamp01((hTrackOffset - suckStart) / (suckEnd - suckStart));
    const suckEase = reducedMotion ? (suckRaw > 0.35 ? 1 : 0) : easeInOutCubic(suckRaw);

    if (introCopy && introCopyAnchor && (winaidTopPhoto || winaidFloorMagStage)) {
      if (suckEase <= 0.0005 || isEditing) {
        introCopy.style.transform = "none";
        introCopy.style.opacity = "1";
      } else if (lensStageShift >= vw + 40) {
        // Lens already exited off-screen left — skip completely!
        introCopy.style.opacity = "0";
      } else if (ensureProfilingGeoCache(hTrackOffset, vw, lensStageShift, panY)) {
        const g = profilingGeoCache;
        const lensLeft = g.lensBaseLeft - lensStageShift;
        const lensCx = lensLeft + g.lensW * 0.5;
        const lensCy = g.lensBaseTop + g.lensH * 0.5;
        const natCx = (vw - hTrackOffset) + g.anchorTrackX + g.anchorW * 0.5;
        const natCy = (g.anchorTrackY - panY) + g.anchorH * 0.5;

        const pullX = (lensCx - natCx) * suckEase;
        const pullY = (lensCy - natCy) * suckEase;
        const desiredScale = vw <= 640 ? 0.48 : 0.55;
        const maxFitScale = Math.min(
          (g.lensW * 0.60) / Math.max(1, g.anchorW),
          (g.lensH * 0.50) / Math.max(1, g.anchorH)
        );
        const targetScale = Math.min(desiredScale, Math.max(0.38, maxFitScale));
        const curScale = 1 - (1 - targetScale) * suckEase;
        const lensExitOp = smoothstep(-g.lensW * 0.6, 20, lensLeft + g.lensW);

        introCopy.style.transform =
          `translate3d(${pullX.toFixed(2)}px, ${pullY.toFixed(2)}px, 0) scale(${curScale.toFixed(4)})`;
        introCopy.style.opacity = lensExitOp.toFixed(4);
      }
    }

    // Trigger typing.mov-style Progressive Text Scramble / Decode Reveal right as copy settles inside the lens!
    if (!isEditing && !reducedMotion && suckRaw >= 0.68 && !lensScramblePlayed) {
      startLensTextScramble();
    } else if (suckRaw < 0.20 && (lensScramblePlayed || lensScrambleRaf)) {
      resetLensTextScramble(true);
    }

    // Show right-center vertical Scroll bar across horizontal-scroll sections and Evidence Board once strings finish
    const inHoriz1 = hOffset > 40 && dProg < 0.03;
    const inEvidenceReady =
      panProg >= 0.98 &&
      stringProg >= 0.98 &&
      zoomProg < 0.05 &&
      (window.scrollY + vh * 0.25) < layoutCache.perfTop &&
      !stickyStage.classList.contains("is-eb-diving");
    const hideCueOnWall = inHoriz1 && hOffset > suckEnd + 24;
    lensCueEligible = inHoriz1 && !hideCueOnWall && suckRaw >= 0.86;
    if (lensNextCue) {
      const lensReady = suckRaw >= 0.86 && (lensScrambleDone || reducedMotion);
      const inHorizRight = inHoriz1 && !hideCueOnWall && (lensReady || lensStageShift >= vw * 0.42);
      lensNextCue.classList.toggle("is-visible", !isEditing && (inHorizRight || inEvidenceReady));
    }
    if (eh001Link) {
      eh001Link.classList.toggle("is-cta-ready", !isEditing && inEvidenceReady);
    }
    if (ebPolaroid001) {
      ebPolaroid001.classList.toggle("is-cta-ready", !isEditing && inEvidenceReady);
    }
    if (ebCap001) {
      ebCap001.classList.toggle("is-cta-ready", !isEditing && inEvidenceReady);
    }

    const autoLensEndPx = getLensFocusPx() + 40;
    const inAutoLensSeq = currentScrollPx >= verticalDist * 0.50 && currentScrollPx < autoLensEndPx;
    document.body.classList.toggle("is-auto-lens-seq", inAutoLensSeq);

    // Gently clear the giant floor letters inside the lens as the tiny micro-focused intro title enters center focus
    let topLensDimmedOp = 0;
    if (winaidLensRefractWrap) {
      const baseOp = parseFloat(winaidLensRefractWrap.style.opacity || "1") || 0;
      topLensDimmedOp = hTrackOffset > 8 ? baseOp * (1 - suckEase * 0.86) : baseOp;
      if (hTrackOffset > 8) {
        winaidLensRefractWrap.style.opacity = topLensDimmedOp.toFixed(4);
      }
    }
    if (winaidTopPrismCanvas) {
      const prismNeeded = currentFilmProgress >= 0.04 && lensStageShift < vw + 40 && topLensDimmedOp > 0.02;
      winaidTopPrismCanvas.style.filter = prismNeeded ? "" : "none";
    }
    if (winaidFloorTypo) {
      winaidFloorTypo.style.opacity = (1 - suckEase * 0.68).toFixed(4);
    }
    if (hScrollHint) {
      const hintOp = 1 - smoothstep(0.0, 0.45, suckRaw);
      hScrollHint.style.opacity = hintOp.toFixed(4);
      hScrollHint.style.transform = hintOp < 0.999 ? `translate3d(${(-14 * (1 - hintOp)).toFixed(1)}px, 0, 0)` : "none";
    }

    // Radiate ultra-thin forensic hairlines from the left camera lens rim onto "Profiling why we work"
    updateProfilingRays(hTrackOffset, vw, suckRaw, lensStageShift, panY);

    // Seamless vertical wall.png -> Evidence_Board-001.png (stay visibility:hidden until vertical pan actually begins!)
    if (wallEvidenceLayer) {
      const wallVisible = panProg > 0.001 && zoomProg < 0.58;
      wallEvidenceLayer.style.visibility = wallVisible ? "visible" : "hidden";
      if (wallVisible) {
        const wallY = vh - panY;
        wallEvidenceLayer.style.transform = `translate3d(0, ${wallY.toFixed(2)}px, 0)`;
      }
      wallEvidenceLayer.classList.toggle("is-active", panProg > 0.20 && zoomProg < 0.40);
    }

    // Draw the 7 black investigation strings sequentially across Evidence Board polaroids (Evidence_Board-002.png)
    updateEvidenceStrings(stringProg);

    // 1. 001 Performance Zoom-In -> 2. Match-Cut into zoom_in_001.png -> 3. Zoom-Out
    updateZoomMatchCut(zoomProg, vw, vh);

    // Play 001 Performance Polaroid monochrome videos reliably whenever Evidence Board / Zoom-In is in view
    if (ebPerfVideo) {
      const ebVidVisible = panProg > 0.15 && zoomProg < 0.66 && !reducedMotion;
      perfVideoState.ebWant = ebVidVisible;
      if (ebVidVisible) {
        ensurePerfVideoPlaying(ebPerfVideo);
      } else if ((panProg < 0.05 || zoomProg > 0.72) && !ebPerfVideo.paused) {
        ebPerfVideo.pause();
      }
    }
    if (zoomPerfVideo) {
      const zoomVidVisible = zoomProg > 0.24 && zoomProg < 0.99 && !reducedMotion;
      perfVideoState.zoomWant = zoomVidVisible;
      if (zoomVidVisible) {
        if (ebPerfVideo && Math.abs((zoomPerfVideo.currentTime || 0) - (ebPerfVideo.currentTime || 0)) > 0.18 && zoomProg < 0.42) {
          try { zoomPerfVideo.currentTime = ebPerfVideo.currentTime; } catch { }
        }
        ensurePerfVideoPlaying(zoomPerfVideo);
      } else if (!zoomPerfVideo.paused) {
        zoomPerfVideo.pause();
      }
    }

    // Reveal all 3 red Korean labels overlapping English as Wall slides in horizontally, then buoyantly float & drift apart
    if (wallKoLines.length) {
      const wallCenterOffset = packMetrics.wallCenterOffset || horizontalDist;
      const wallArrivalProg = wallCenterOffset > suckEnd
        ? clamp01((hTrackOffset - suckEnd) / (wallCenterOffset - suckEnd))
        : 1;
      const wallVisible = hOffset > suckEnd && panProg < 0.95;
      const t = reducedMotion ? (wallVisible ? 1 : 0) : smoothstep(0.18, 0.72, wallArrivalProg);
      if (!wallVisible || wallArrivalProg <= 0.05) {
        wallKoSpreadActive = false;
      } else if (wallArrivalProg >= 0.72) {
        wallKoSpreadActive = true;
      }
      const shouldDrift = wallKoSpreadActive || isEditing || (reducedMotion && wallVisible);
      const shouldFloat = wallVisible && wallKoSpreadActive && !isEditing && !reducedMotion;
      wallKoLines.forEach((line) => {
        line.style.opacity = t.toFixed(4);
        line.classList.toggle("is-drifting", shouldDrift);
        line.classList.toggle("is-floating", shouldFloat);
        line.style.transform = "";
      });
    }

    // Activate Frameless Optical Convex Lens from cards onward, disabling smoothly inside #performance dashboard (zero reflow!)
    const inPerformance = (window.scrollY + vh * 0.85) > layoutCache.perfTop;
    magState.inHorizontal = hOffset > 20 && !inPerformance;
    syncMagnifierVisibility();

    // Trigger slot-machine KPI number roll (4, 473, 15) inside embedded Performance dashboard right as it enters view!
    if (performanceIframe && performanceIframe.contentWindow) {
      if (inPerformance && !kpiSlotRolled) {
        kpiSlotRolled = true;
        performanceIframe.contentWindow.postMessage({ type: "cnp-parent-kpi-roll" }, "*");
      } else if ((window.scrollY + vh) < (layoutCache.perfTop - vh * 0.65) && kpiSlotRolled) {
        kpiSlotRolled = false;
        performanceIframe.contentWindow.postMessage({ type: "cnp-parent-kpi-reset" }, "*");
      }
    }

    // Scroll-driven crimson highlighter sweep on Junior -> Senior as it pans vertically into view
    if (layoutCache.hlItems.length) {
      const hlProg = reducedMotion ? (panProg >= 0.25 ? 1 : 0) : smoothstep(0.18, 0.48, panProg);
      layoutCache.hlItems.forEach((el) => {
        el.style.setProperty("--hl-progress", hlProg.toFixed(4));
      });
    }

    // Keep Senior card #1 ("조직이 더 잘 일할 수 있도록 만드는 사람") anchored in its grid slot (no detach / fall)
    if (paperMetrics.sourceCard) {
      paperMetrics.sourceCard.classList.remove("is-detached");
    }
    if (fallingPaperCard) {
      fallingPaperCard.style.visibility = "hidden";
      fallingPaperCard.style.opacity = "0";
    }
  }

  function updateFutureCardsStage() {
    if (!futureCardsRunway || !futureCardsLayer || !packMetrics.ready) return;
    if (!whaUnlocked || futureCardsRunway.classList.contains("is-collapsed")) return;
    const vw = window.innerWidth || 1280;
    const vh = window.innerHeight || 800;
    const fRect = futureCardsRunway.getBoundingClientRect();
    const legDist = packMetrics.whaTravelDist || Math.round(vw * 0.8);
    const fTotal = legDist * 2;
    const fScroll = Math.max(0, Math.min(fTotal, -fRect.top));
    const fInView = fRect.top < vh && fRect.bottom > 0;
    const fStickyActive = fRect.top <= 12 && fRect.bottom >= vh - 12;

    const span = packMetrics.whaCenterOffset - packMetrics.cardsPinOffset;
    let fTrackOffset;
    if (fScroll <= legDist) {
      // Leg 1: pan LEFT — Why -> How -> Archive exits right while 8 cards fly out of the folder into the 4x2 grid
      const leg1Prog = legDist > 0 ? clamp01(fScroll / legDist) : 0;
      fTrackOffset = packMetrics.whaCenterOffset - leg1Prog * span;
    } else {
      // Leg 2: pan RIGHT — 8 cards sweep back into the Self-Profiling folder as Why -> How -> Archive glides back to center
      const leg2Prog = legDist > 0 ? clamp01((fScroll - legDist) / legDist) : 1;
      fTrackOffset = packMetrics.cardsPinOffset + leg2Prog * span;
    }

    futureCardsLayer.style.transform = `translate3d(${(vw - fTrackOffset).toFixed(2)}px, 0, 0)`;
    futureCardsLayer.classList.toggle("is-active", fInView);
    updateCardsIntoFolder(fTrackOffset, 1, fInView);

    magState.inFutureCards = fStickyActive;
    syncMagnifierVisibility();

    if (futureCardsCue) {
      futureCardsCue.classList.toggle("is-visible", !isEditing && fStickyActive);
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

    // Pause off-screen cosmic hero orbit particle canvas completely once scrolled past Hero (0% GPU/CPU cost!)
    heroOrbitSim.setActive(!videoActive && !document.hidden);

    // Header dark scrim activates as soon as video mode is active
    siteHeader.classList.toggle("is-scrolled", videoActive);

    // Phase A (vProg 0.000 -> 0.450): Winaid Beat 1 Whip-Pan + Beat 2 Mid-Air Center Tracking + Beat 3 Eye-Level Floor Slam
    const filmProgress = clamp01(vProg / 0.880);
    currentFilmProgress = filmProgress;
    updateGlassDossier(filmProgress, vProg);

    // Hide outgoing Hero 3D glass layer cleanly once all 6 files have spilled off the bottom
    if (filmLayer) {
      filmLayer.style.visibility = vProg >= 0.26 ? "hidden" : "visible";
    }

    // Scroll-triggered Text Scramble / Decode Reveal replay whenever returning to the Hero top
    if (vProg > 0.14) {
      heroScrambleArmed = true;
      if (heroScrambleRaf) resetHeroTitleScramble();
    } else if (vProg <= 0.005 && heroScrambleArmed && !isEditing && !reducedMotion) {
      heroScrambleArmed = false;
      startHeroTitleScramble();
    }

    // Subtle progress HUD during Winaid drop & 90° top-view crane orbit
    const showHud = videoActive && vProg < 0.880;
    if (filmHud) {
      filmHud.classList.toggle("is-visible", showHud);
    }
    if (hudFill) {
      hudFill.style.height = `${(filmProgress * 100).toFixed(2)}%`;
    }
    if (hudTime) {
      hudTime.textContent = `${Math.round(filmProgress * 100)}%`;
    }

    // Phase B (vProg 0.285 -> 1.000): Eye-Level Floor Slam -> 90° Top-View Crane Orbit -> Optically Magnified "WHY"
    updateWinaidStage(vProg);

    // Phase C, D, E & F: Horizontal #1 -> Vertical Drop -> Black Strings -> 001 Zoom-In/Match-Cut/Zoom-Out -> Vertical page_001
    updateHorizontalAndDropStages(hOffset, dProg, stringProg, zoomProg);
    // Future Vision (004) Continuation: 3D Orbiting Cards -> Unfold -> Why -> How -> Archive
    updateFutureCardsStage();
    // Show Home button on Junior->Senior / Evidence Board, Home+Board post-EB, and theme toggle ONLY on Performance (001)
    const panProgForNav = clamp01((dProg - 0.145) / (0.920 - 0.145));
    syncThemeToggleVisibility(panProgForNav);
  }

  let rafId = null;
  let kpiSlotRolled = false;
  let wallKoSpreadActive = false;

  // ------------------------------------------------------------------------
  // 6b. One-Scroll Cinematic Stage Controller
  //     Stop 0 (0.000): Hero
  //     Stop 1 (0.568): Eye-Level floor landing (1 downward scroll from Hero)
  //     Stop 2 (0.910): 90° Overhead Top-View prism lens (1 fast downward scroll from floor landing!)
  //     Stop 3 (lensFocusPx): "Profiling why we work" swoops dead-center into lens at 3x size in 1 scroll!
  //     Stop 4 (cardsRackPx): 8 cards orbiting dead-center in 3D radial spoke wheel!
  //     Stop 5 (cardsUnfoldEndPx): All 8 cards cascade open sequentially (1 -> 8) in ONE single scroll!
  //     Stop 6 (whyHowCenterPx): All 8 cards sweep into Self-Profiling folder & center Why -> How -> Archive in 1 scroll!
  // ------------------------------------------------------------------------
  const DROP_LAND_VPROG = 0.568;
  const TOP_VIEW_VPROG = 0.910;
  const dropAnim = {
    active: false,
    mode: "",
    raf: null,
    startTime: 0,
    duration: 1350,
    fromPx: 0,
    toPx: 0,
    fromV: 0,
    toV: DROP_LAND_VPROG,
    cooldownUntil: 0
  };

  function getLensFocusPx() {
    const vw = window.innerWidth || 1280;
    const cardsStartX = packMetrics.introEndX || vw * 0.36;
    const suckStart = Math.max(110, cardsStartX * 0.48);
    const suckEnd = Math.max(suckStart + 180, cardsStartX * 1.04);
    return verticalDist + Math.min(horizontalDist, suckEnd);
  }

  function getCardsRackPx() {
    return getLensFocusPx();
  }

  function getCardsUnfoldEndPx() {
    return getLensFocusPx();
  }

  function getWhyHowCenterPx() {
    return getLensFocusPx();
  }

  function getWallCenterPx() {
    if (!packMetrics.ready || !packMetrics.wallCenterOffset) return verticalDist + horizontalDist;
    return verticalDist + packMetrics.wallCenterOffset;
  }

  function getJuniorSeniorCenterPx() {
    // panProg = 0.50 -> dProg = 0.145 + 0.50 * (0.920 - 0.145) = 0.5325 (Junior -> Senior centered vertically right under Wall arrows!)
    return verticalDist + horizontalDist + Math.round(dropDist * 0.5325);
  }

  function getEvidenceBoardLandPx() {
    // Full vertical pan onto Evidence Board (panProg = 1.0, stringProg = 0 -> 0.5s beat before strings connect!)
    return verticalDist + horizontalDist + dropDist;
  }

  function getEvidenceBoardPx() {
    // Full vertical pan onto Evidence Board + all 7 crisp investigation strings drawn!
    return verticalDist + horizontalDist + dropDist + stringDist;
  }

  function getPerfZoomEndPx() {
    // Full cinematic dolly zoom-in on 001 Performance -> match-cut -> solo showcase!
    return verticalDist + horizontalDist + dropDist + stringDist + zoomDist;
  }

  let autoEvidenceStringsTimer = null;

  function cancelAutoEvidenceStrings() {
    if (autoEvidenceStringsTimer !== null) {
      clearTimeout(autoEvidenceStringsTimer);
      autoEvidenceStringsTimer = null;
    }
  }

  function scheduleAutoEvidenceStrings(delayMs) {
    cancelAutoEvidenceStrings();
    if (isEditing || reducedMotion) return;
    autoEvidenceStringsTimer = setTimeout(() => {
      autoEvidenceStringsTimer = null;
      if (isEditing || reducedMotion || dropAnim.active) return;
      const landPx = getEvidenceBoardLandPx();
      const fullPx = getEvidenceBoardPx();
      if (currentScrollPx >= landPx - 48 && currentScrollPx < fullPx - 24) {
        triggerOneScrollDrop("evidence-strings");
      }
    }, delayMs || 500);
  }

  function evalWinaidDropCurve(t) {
    // Seamless unbroken single-scroll cinema curve from Hero (0.000) -> Floor Slam & Bounce (0.568) -> Automatic 90° Top-View (0.910)!
    // 0.00..0.22: Dramatic staggered 6-sheet glass file spill cascade (0.000 -> 0.215)
    // 0.22..0.38: Mid-air camera lens tracking tumble (0.215 -> 0.355)
    // 0.38..0.52: Fast gravity acceleration & terminal-velocity floor slam (0.355 -> 0.468)
    // 0.52..0.64: Crisp 2-bounce metallic settle on Eye-Level floor (0.468 -> 0.568)
    // 0.64..0.72: Brief dramatic eye-level hold (0.568 -> 0.578)
    // 0.72..1.00: Automatic 90° camera crane directly up into Overhead Top-View (0.578 -> 0.910)!
    if (t <= 0) return 0;
    if (t >= 1) return TOP_VIEW_VPROG;
    if (t < 0.22) {
      const u = t / 0.22;
      return 0.215 * Math.pow(u, 1.15);
    }
    if (t < 0.38) {
      const u = (t - 0.22) / 0.16;
      return 0.215 + 0.140 * u;
    }
    if (t < 0.52) {
      const u = (t - 0.38) / 0.14;
      return 0.355 + 0.113 * Math.pow(u, 1.45);
    }
    if (t < 0.64) {
      const u = (t - 0.52) / 0.12;
      return 0.468 + (DROP_LAND_VPROG - 0.468) * (1 - Math.pow(1 - u, 1.8));
    }
    if (t < 0.72) {
      const u = (t - 0.64) / 0.08;
      return DROP_LAND_VPROG + 0.010 * u;
    }
    const u = (t - 0.72) / 0.28;
    const craneEase = easeInOutCubic(u);
    return (DROP_LAND_VPROG + 0.010) + (TOP_VIEW_VPROG - (DROP_LAND_VPROG + 0.010)) * craneEase;
  }

  function getRunwayTop() {
    return layoutCache.runwayTop;
  }

  function cancelOneScrollDrop() {
    cancelAutoCardUnfold();
    cancelAutoLensFocus();
    cancelAutoCardsRack();
    cancelAutoEvidenceStrings();
    if (dropAnim.raf !== null) {
      cancelAnimationFrame(dropAnim.raf);
      dropAnim.raf = null;
    }
    dropAnim.active = false;
    dropAnim.mode = "";
  }

  function triggerOneScrollDrop(mode) {
    if (isEditing || verticalDist <= 0) return;
    // Normalize legacy "down" / "up" calls
    const resolvedMode = mode === "down" ? "drop" : (mode === "up" ? "back-to-hero" : mode);
    if (dropAnim.active && dropAnim.mode === resolvedMode) return;

    cancelOneScrollDrop();
    if (rafId !== null) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }

    const runwayTop = getRunwayTop();
    const curPx = currentScrollPx;
    const curV = clamp01(curPx / verticalDist);
    const landPx = verticalDist * DROP_LAND_VPROG;
    const topPx = verticalDist * TOP_VIEW_VPROG;
    const focusPx = getLensFocusPx();
    const rackPx = getCardsRackPx();
    const unfoldEndPx = getCardsUnfoldEndPx();
    const whyHowPx = getWhyHowCenterPx();
    const juniorSeniorPx = getJuniorSeniorCenterPx();
    const wallPx = getWallCenterPx();
    const evidenceLandPx = getEvidenceBoardLandPx();
    const evidencePx = getEvidenceBoardPx();
    const perfZoomEndPx = getPerfZoomEndPx();

    let toPx = topPx;
    let toV = TOP_VIEW_VPROG;
    let duration = 2050;
    if (resolvedMode === "drop") {
      toPx = topPx;
      toV = TOP_VIEW_VPROG;
      duration = 2050; // Single seamless scroll: Hero spill -> floor slam & 2-bounce -> automatic 90° Top-View!
    } else if (resolvedMode === "topview") {
      toPx = topPx;
      toV = TOP_VIEW_VPROG;
      duration = 560;
    } else if (resolvedMode === "lens-focus") {
      toPx = focusPx;
      toV = 1;
      duration = 620; // Single silky scroll bringing "Profiling why we work" dead-center into the lens!
    } else if (resolvedMode === "cards-rack") {
      toPx = rackPx;
      toV = 1;
      duration = 640; // Single scroll gliding the 24 orbiting 3D glass cards dead-center!
    } else if (resolvedMode === "cards-unfold") {
      toPx = unfoldEndPx;
      toV = 1;
      duration = 620; // Crisp unified burst opening all 10 cards immediately after the single lead card rises!
    } else if (resolvedMode === "why-how") {
      toPx = whyHowPx;
      toV = 1;
      duration = 920; // Single scroll sweeping all 8 cards into Self-Profiling folder & centering Why -> How -> Archive!
    } else if (resolvedMode === "junior-senior") {
      toPx = juniorSeniorPx;
      toV = 1;
      duration = 820; // Single scroll gliding directly from Why -> How -> Archive into Junior -> Senior!
    } else if (resolvedMode === "wall") {
      toPx = wallPx;
      toV = 1;
      duration = 860; // Single scroll transitioning vertically from Junior -> Senior straight into Wall + all 3 Korean labels!
    } else if (resolvedMode === "evidence-board") {
      toPx = reducedMotion ? evidencePx : evidenceLandPx;
      toV = 1;
      duration = 780; // Single scroll onto clean Evidence Board -> 0.5s beat -> strings connect automatically!
      perfVideoState.ebWant = !reducedMotion;
      if (!reducedMotion) ensurePerfVideoPlaying(ebPerfVideo);
    } else if (resolvedMode === "evidence-strings") {
      toPx = evidencePx;
      toV = 1;
      duration = 2400; // Sequentially connect all 7 investigation strings at a slower, deliberate pace!
    } else if (resolvedMode === "perf-zoom") {
      toPx = perfZoomEndPx;
      toV = 1;
      duration = 1480; // Single scroll cinematic dolly zoom-in on 001 Performance -> match-cut -> solo showcase!
      perfVideoState.zoomWant = !reducedMotion;
      if (!reducedMotion) {
        ensurePerfVideoPlaying(ebPerfVideo);
        ensurePerfVideoPlaying(zoomPerfVideo);
      }
    } else if (resolvedMode === "back-to-evidence") {
      toPx = evidencePx;
      toV = 1;
      duration = 1120; // Single upward scroll reversing dolly zoom cleanly back onto Evidence Board!
    } else if (resolvedMode === "back-to-wall") {
      toPx = wallPx;
      toV = 1;
      duration = 820;
    } else if (resolvedMode === "back-to-junior-senior") {
      toPx = juniorSeniorPx;
      toV = 1;
      duration = 820;
    } else if (resolvedMode === "back-to-why-how") {
      toPx = whyHowPx;
      toV = 1;
      duration = 780;
    } else if (resolvedMode === "back-to-unfolded") {
      toPx = unfoldEndPx;
      toV = 1;
      duration = 820; // Single upward scroll pulling all 8 cards cleanly back out into 4x2 grid!
    } else if (resolvedMode === "back-to-rack") {
      toPx = rackPx;
      toV = 1;
      duration = 760; // Single upward scroll folding all 8 cards smoothly back into the 3D radial wheel!
    } else if (resolvedMode === "back-to-lens-focus") {
      toPx = focusPx;
      toV = 1;
      duration = 600;
    } else if (resolvedMode === "back-to-topview") {
      toPx = topPx;
      toV = TOP_VIEW_VPROG;
      duration = 540;
    } else if (resolvedMode === "back-to-land") {
      toPx = landPx;
      toV = DROP_LAND_VPROG;
      duration = 500;
    } else {
      toPx = 0;
      toV = 0;
      duration = 760;
    }

    dropAnim.active = true;
    dropAnim.mode = resolvedMode;
    dropAnim.startTime = performance.now();
    dropAnim.fromPx = curPx;
    dropAnim.toPx = toPx;
    dropAnim.fromV = curV;
    dropAnim.toV = toV;
    dropAnim.duration = reducedMotion ? 180 : duration;

    const step = (now) => {
      const elapsed = now - dropAnim.startTime;
      const t = clamp01(elapsed / dropAnim.duration);

      let px;
      if (dropAnim.mode === "drop") {
        // Blend smoothly from current progress onto the unified Hero -> Drop -> Auto Top-View curve!
        const curveV = evalWinaidDropCurve(t);
        const v = dropAnim.fromV + (curveV / TOP_VIEW_VPROG) * (TOP_VIEW_VPROG - dropAnim.fromV);
        px = v * verticalDist;
      } else if (dropAnim.mode === "topview" || dropAnim.mode === "lens-focus" || dropAnim.mode === "cards-rack") {
        const easeFast = 1 - Math.pow(1 - t, 3.0);
        px = dropAnim.fromPx + (dropAnim.toPx - dropAnim.fromPx) * easeFast;
      } else if (dropAnim.mode === "cards-unfold") {
        const easeDomino = 0.45 * t + 0.55 * easeInOutCubic(t);
        px = dropAnim.fromPx + (dropAnim.toPx - dropAnim.fromPx) * easeDomino;
      } else if (dropAnim.mode === "perf-zoom" || dropAnim.mode === "back-to-evidence") {
        const easeDolly = 0.55 * t + 0.45 * easeInOutCubic(t);
        px = dropAnim.fromPx + (dropAnim.toPx - dropAnim.fromPx) * easeDolly;
      } else {
        const easeBack = easeInOutCubic(t);
        px = dropAnim.fromPx + (dropAnim.toPx - dropAnim.fromPx) * easeBack;
      }

      targetScrollPx = px;
      currentScrollPx = px;
      window.scrollTo({ top: Math.round(runwayTop + px), behavior: "instant" });
      updateVisuals(currentScrollPx);

      if (t < 1) {
        dropAnim.raf = requestAnimationFrame(step);
      } else {
        const finishedMode = dropAnim.mode;
        dropAnim.active = false;
        dropAnim.mode = "";
        dropAnim.raf = null;
        const guardMs = (finishedMode === "cards-rack" || finishedMode === "cards-unfold" || finishedMode === "why-how" || finishedMode === "junior-senior" || finishedMode === "wall" || finishedMode === "evidence-board" || finishedMode === "evidence-strings" || finishedMode === "perf-zoom" || finishedMode === "back-to-evidence") ? 280 : 240;
        dropAnim.cooldownUntil = performance.now() + guardMs;
        // Right after Top-View finishes, automatically glide "Profiling why we work" into the lens with ZERO extra scroll!
        if (finishedMode === "drop" || finishedMode === "topview") {
          scheduleAutoLensFocus(150);
        }
        // Brief 0.5-second poised 3D spin at cards-rack, then AUTOMATICALLY unfold all 10 cards with ZERO extra scroll!
        if (finishedMode === "cards-rack") {
          scheduleAutoCardUnfold(500);
        }
        // Immediately start connecting all 7 strings on Evidence Board with zero delay
        if (finishedMode === "evidence-board") {
          if (!reducedMotion) ensurePerfVideoPlaying(ebPerfVideo);
          if (!isEditing && !reducedMotion) triggerOneScrollDrop("evidence-strings");
        }
      }
    };

    dropAnim.raf = requestAnimationFrame(step);
  }

  function triggerFutureCardsScroll(mode, toY, duration) {
    if (isEditing) return;
    if (dropAnim.active && dropAnim.mode === mode) return;
    cancelOneScrollDrop();
    if (rafId !== null) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }

    const fromY = window.scrollY;
    const targetY = Math.max(0, Math.round(toY));
    dropAnim.active = true;
    dropAnim.mode = mode;
    dropAnim.startTime = performance.now();
    dropAnim.duration = reducedMotion ? 180 : duration;

    const step = (now) => {
      const t = clamp01((now - dropAnim.startTime) / dropAnim.duration);
      const ease = easeInOutCubic(t);
      const y = fromY + (targetY - fromY) * ease;
      window.scrollTo({ top: Math.round(y), behavior: "instant" });
      updateFutureCardsStage();
      syncThemeToggleVisibility();
      if (t < 1) {
        dropAnim.raf = requestAnimationFrame(step);
      } else {
        dropAnim.active = false;
        dropAnim.mode = "";
        dropAnim.raf = null;
        dropAnim.cooldownUntil = performance.now() + 260;
      }
    };
    dropAnim.raf = requestAnimationFrame(step);
  }

  function handleFutureCardsStep(dir) {
    if (!futureCardsRunway || !packMetrics.ready) return false;
    if (!whaUnlocked || futureCardsRunway.classList.contains("is-collapsed")) return false;
    const prevEl = document.getElementById("proactive");
    const nextEl = document.getElementById("role-expansion");
    const y = window.scrollY;
    const fTop = Math.round(futureCardsRunway.getBoundingClientRect().top + y);
    const prevTop = prevEl ? Math.round(prevEl.getBoundingClientRect().top + y) : Math.max(0, fTop - window.innerHeight);
    const nextTop = nextEl ? Math.round(nextEl.getBoundingClientRect().top + y) : (fTop + futureCardsRunway.offsetHeight);
    const legDist = packMetrics.whaTravelDist || Math.round((window.innerWidth || 1280) * 0.8);
    const selfProfilingY = fTop + legDist;
    const whaEndY = fTop + legDist * 2;
    const fScroll = y - fTop;

    if (dir === "down") {
      if (fScroll >= -28 && fScroll < legDist - 28) {
        triggerFutureCardsScroll("future-to-self-profiling", selfProfilingY, 1250);
        return true;
      }
      if (fScroll >= legDist - 28 && fScroll < legDist * 2 - 28) {
        triggerFutureCardsScroll("future-to-wha-end", whaEndY, 1400);
        return true;
      }
      if (y >= whaEndY - 36 && y < nextTop - 28) {
        if (closeWhyHowArchiveFn) closeWhyHowArchiveFn();
        return true;
      }
    } else if (dir === "up") {
      if (fScroll > legDist + 36 && fScroll <= legDist * 2 + 48) {
        triggerFutureCardsScroll("back-to-future-self-profiling", selfProfilingY, 1250);
        return true;
      }
      if (fScroll > 36 && fScroll <= legDist + 48) {
        triggerFutureCardsScroll("back-to-future-wha-start", fTop, 1300);
        return true;
      }
      if (y >= fTop - 48 && y <= fTop + 36) {
        if (closeWhyHowArchiveFn) closeWhyHowArchiveFn();
        return true;
      }
    }
    return false;
  }

  function handleVerticalStepTrigger(dir) {
    if (verticalDist <= 0) return false;
    if (window.scrollY >= layoutCache.perfTop - 40) {
      return handleFutureCardsStep(dir);
    }
    const rawScrollPx = Math.max(0, (window.scrollY || 0) - layoutCache.runwayTop);
    const scrollPx = computeScrollPx();
    const topPx = verticalDist * TOP_VIEW_VPROG;
    const focusPx = getLensFocusPx();
    const juniorSeniorPx = getJuniorSeniorCenterPx();
    const wallPx = getWallCenterPx();
    const evidenceLandPx = getEvidenceBoardLandPx();
    const evidencePx = getEvidenceBoardPx();
    const perfZoomEndPx = getPerfZoomEndPx();

    if (dir === "down") {
      // 1) Before Top-View -> ONE single scroll drops lens onto floor AND automatically cranes straight into 90° Top-View!
      if (scrollPx < topPx - 28) {
        triggerOneScrollDrop("drop");
        return true;
      }
      // 2) At Top-View -> one single scroll straight into centered "Profiling why we work" inside lens!
      if (scrollPx < focusPx - 28) {
        triggerOneScrollDrop("lens-focus");
        return true;
      }
      // 3) At Lens Focus -> ONE single scroll glides horizontally straight into Wall!
      if (wallPx > focusPx + 60 && scrollPx < wallPx - 28) {
        triggerOneScrollDrop("wall");
        return true;
      }
      // 4) At Wall -> ONE single scroll lands on clean Evidence Board, then connects all 7 strings!
      if (scrollPx < evidenceLandPx - 28) {
        triggerOneScrollDrop("evidence-board");
        return true;
      }
      // 5b) If user scrolls again during the Evidence Board beat, connect all 7 strings right away
      if (scrollPx < evidencePx - 28) {
        triggerOneScrollDrop("evidence-strings");
        return true;
      }
      // 6) At Evidence Board -> always enter 001 Performance via camera dive (block native scroll past Evidence Board)
      const perf001El = document.getElementById("performance");
      const perf001Top = perf001El ? Math.round(perf001El.getBoundingClientRect().top + window.scrollY) : 999999;
      if (!reducedMotion && rawScrollPx >= evidencePx - 36 && window.scrollY < perf001Top - 24) {
        if (typeof window.__triggerEvidenceDiveIfReady === "function") {
          window.__triggerEvidenceDiveIfReady();
        }
        return true;
      }
      if (zoomDist > 0 && rawScrollPx < perfZoomEndPx - 28) {
        triggerOneScrollDrop("perf-zoom");
        return true;
      }
    } else if (dir === "up") {
      if (zoomDist > 0 && rawScrollPx > evidencePx + 36 && rawScrollPx <= perfZoomEndPx + 64) {
        triggerOneScrollDrop("back-to-evidence");
        return true;
      }
      if (rawScrollPx > wallPx + 36 && rawScrollPx <= evidencePx + 56) {
        triggerOneScrollDrop("back-to-wall");
        return true;
      }
      if (wallPx > focusPx + 60 && scrollPx > focusPx + 36 && scrollPx <= wallPx + 48) {
        triggerOneScrollDrop("back-to-lens-focus");
        return true;
      }
      if (scrollPx > 10 && scrollPx <= focusPx + 48) {
        triggerOneScrollDrop("back-to-hero");
        return true;
      }
    }
    return false;
  }

  function tick() {
    if (dropAnim.active) {
      rafId = null;
      return;
    }
    const ease = reducedMotion ? 1 : 0.34;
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
    if (dropAnim.active) return;
    targetScrollPx = computeScrollPx();
    const vTarget = verticalDist > 0 ? clamp01(targetScrollPx / verticalDist) : 0;
    const videoActive = (window.scrollY > 2 || vTarget > 0.001) && (!isEditing || vTarget >= 0.78);
    if (videoActive) stickyStage.classList.add("is-video-active");
    if (rafId === null) {
      rafId = requestAnimationFrame(tick);
    }
  }

  function onResize() {
    if (heroScrambleRaf) resetHeroTitleScramble();
    heroOrbitSim.resize();
    measureTabFallMetrics();
    updateRunwayLayout();
    onScroll();
  }

  // Wheel handler:
  // 1) One downward scroll from Hero -> plays full Winaid magnifying glass drop straight to floor landing!
  // 2) One upward scroll from landed floor -> returns cleanly to Hero!
  // 3) Horizontal trackpad swipes inside Horizontal #1 -> forwarded smoothly.
  window.addEventListener(
    "wheel",
    (e) => {
      if (isEditing) return;

      const now = performance.now();
      // Swallow leftover wheel/trackpad momentum while drop animation or post-landing cooldown is active
      if (dropAnim.active || now < dropAnim.cooldownUntil) {
        e.preventDefault();
        return;
      }

      const absX = Math.abs(e.deltaX);
      const absY = Math.abs(e.deltaY);

      if (absY >= absX && absY > 2 && verticalDist > 0) {
        if (e.deltaY > 0 && handleVerticalStepTrigger("down")) {
          e.preventDefault();
          return;
        }
        if (e.deltaY < 0 && handleVerticalStepTrigger("up")) {
          e.preventDefault();
          return;
        }
      }

      if (absX > absY && absX > 2) {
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

  // Touch swipe support on mobile/tablet: single swipe down on Hero drops magnifying glass to floor
  let touchStartY = null;
  window.addEventListener("touchstart", (e) => {
    if (e.touches && e.touches.length === 1) {
      touchStartY = e.touches[0].clientY;
    }
  }, { passive: true });

  window.addEventListener("touchmove", (e) => {
    if (isEditing || touchStartY === null || !e.touches || e.touches.length !== 1) return;
    if (dropAnim.active || performance.now() < dropAnim.cooldownUntil) {
      e.preventDefault();
      return;
    }
    const dy = touchStartY - e.touches[0].clientY; // positive = swipe up (scroll down)
    if (dy > 24 && handleVerticalStepTrigger("down")) {
      touchStartY = null;
      e.preventDefault();
    } else if (dy < -24 && handleVerticalStepTrigger("up")) {
      touchStartY = null;
      e.preventDefault();
    }
  }, { passive: false });

  // Keyboard support: ArrowLeft/ArrowRight/Escape for selected orbiting card, ArrowDown/Up for stage steps
  window.addEventListener("keydown", (e) => {
    if (isEditing) return;
    const active = document.activeElement;
    if (active && (active.isContentEditable || active.tagName === "INPUT" || active.tagName === "TEXTAREA")) return;
    if (cardOrbitState.selectedIdx >= 0 && cardOrbitState.active && cardOrbitState.lastUnfoldProg < 0.12) {
      if (e.key === "ArrowLeft") {
        e.preventDefault();
        stepSelectedOrbitCard(-1);
        return;
      }
      if (e.key === "ArrowRight") {
        e.preventDefault();
        stepSelectedOrbitCard(1);
        return;
      }
      if (e.key === "Escape") {
        e.preventDefault();
        selectOrbitCard(-1);
        return;
      }
    }
    if ((e.key === "ArrowDown" || e.key === "PageDown" || e.key === " ") && handleVerticalStepTrigger("down")) {
      e.preventDefault();
    } else if ((e.key === "ArrowUp" || e.key === "PageUp") && handleVerticalStepTrigger("up")) {
      e.preventDefault();
    }
  });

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
        updateFutureCardsStage();
      } else if (data.type === "cnp-dashboard-scroll-to" && typeof data.offsetTop === "number") {
        const iframeTop = performanceIframe.getBoundingClientRect().top + window.scrollY;
        const headerHidden = siteHeader && siteHeader.classList.contains("is-hidden-vertical");
        const headerOffset = (siteHeader && !headerHidden) ? siteHeader.offsetHeight + 16 : 20;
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
        syncThemeToIframe(currentTheme);
        if (kpiSlotRolled) {
          performanceIframe.contentWindow.postMessage({ type: "cnp-parent-kpi-roll" }, "*");
        }
      }
    });
  }

  // Re-measure once webfont (Instrument Serif) finishes loading so heights/widths are exact,
  // and fire initial Hero "Profiler ©" Text Scramble / Decode Reveal on top arrival
  let heroTitleRevealed = false;
  function revealHeroTitleOnce() {
    if (heroTitleRevealed) return;
    heroTitleRevealed = true;
    document.documentElement.classList.remove("hero-title-loading");
  }
  if (document.documentElement.classList.contains("hero-title-loading")) {
    setTimeout(revealHeroTitleOnce, 1200);
  }
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => {
      measureTabFallMetrics();
      updateRunwayLayout();
      heroOrbitSim.refreshColliders();
      updateVisuals(currentScrollPx);
      if ((window.scrollY || 0) < 40 && !isEditing && !reducedMotion) {
        startHeroTitleScramble();
      }
      revealHeroTitleOnce();
    });
  } else {
    if ((window.scrollY || 0) < 40 && !isEditing && !reducedMotion) {
      startHeroTitleScramble();
    }
    revealHeroTitleOnce();
  }

  // ------------------------------------------------------------------------
  // 6c. Ending Page — Pro(...)filer© Slot-Machine Word Drop
  // ------------------------------------------------------------------------
  (() => {
    const endingSection = document.getElementById("ending-page");
    const slotViewport = document.getElementById("ending-slot-viewport");
    const slotReel = document.getElementById("ending-slot-reel");
    const finalMeta = document.getElementById("ending-final-meta");
    const finalLineEls = finalMeta ? Array.from(finalMeta.querySelectorAll(".ending-final-line")) : [];
    const closingNoteEl = endingSection.querySelector("#ending-closing-note");
    const endingFilerEl = endingSection.querySelector("#ending-filer-word");
    if (!endingSection || !slotViewport || !slotReel) return;

    const FINAL_LINES = [
      { text: "프로 수집러", charMs: 85 },
      { text: ": 김지연", charMs: 85 },
      { text: "paper.jiyeon@lghnh.com", charMs: 45 }
    ];

    const WORDS = [
      "",
      "fessional",
      "motion",
      "file",
      "ject",
      "active",
      "posal",
      "logue",
      "duct",
      "totype",
      "cess",
      "ven",
      "mise",
      ""
    ];
    const STEP_MS = [320, 280, 250, 230, 220, 210, 210, 210, 220, 230, 260, 320, 520];
    const HOLD_AFTER_MS = [280, 260, 230, 210, 200, 190, 190, 190, 200, 210, 260, 340];
    const HOLD_START_MS = 650;

    // Build reel in forward order (index 0 "" at top -> index 13 "" at bottom)
    // so advancing idx rolls previous words upward out of center and brings
    // upcoming words up from below (3-row slot drum).
    const wordItemEls = new Array(WORDS.length);
    const wordTextEls = new Array(WORDS.length);
    for (let i = 0; i < WORDS.length; i++) {
      const item = document.createElement("span");
      item.className = "ending-slot-item";
      const txt = document.createElement("span");
      txt.className = "ending-slot-text";
      renderWithFiLigature(txt, WORDS[i]);
      item.appendChild(txt);
      slotReel.appendChild(item);
      wordItemEls[i] = item;
      wordTextEls[i] = txt;
    }

    let wordWidths = new Array(WORDS.length).fill(0);
    let currentStep = 0;
    let slotTimer = null;
    let finalTypingTimer = null;
    let closingScrambleRaf = null;
    let hasPlayedInView = false;

    const getClosingNoteText = () =>
      String(getByPath(content, "ending.closingNote") || "믿고 맡겨 주십시오.");

    function syncClosingNotePosition() {
      if (!closingNoteEl || !endingFilerEl || !endingSection) return;
      const secRect = endingSection.getBoundingClientRect();
      const filerRect = endingFilerEl.getBoundingClientRect();
      if (filerRect.width > 0) {
        closingNoteEl.style.left = `${Math.max(0, filerRect.left - secRect.left).toFixed(1)}px`;
      }
    }

    function clearClosingNoteAnim() {
      if (closingScrambleRaf !== null) {
        cancelAnimationFrame(closingScrambleRaf);
        closingScrambleRaf = null;
      }
    }

    function clearFinalTypingTimer() {
      if (finalTypingTimer !== null) {
        clearTimeout(finalTypingTimer);
        finalTypingTimer = null;
      }
    }

    function stopEndingTyping(restoreFull) {
      clearFinalTypingTimer();
      clearClosingNoteAnim();
      finalLineEls.forEach((el, idx) => {
        el.classList.remove("is-typing");
        if (restoreFull && FINAL_LINES[idx]) {
          el.textContent = FINAL_LINES[idx].text;
        }
      });
      if (closingNoteEl) {
        closingNoteEl.classList.remove("is-typing");
        closingNoteEl.style.opacity = "";
        if (restoreFull) {
          syncClosingNotePosition();
          closingNoteEl.classList.add("is-visible");
          closingNoteEl.textContent = getClosingNoteText();
        }
      }
    }
    stopEndingTypingFn = stopEndingTyping;

    function startClosingNoteScramble() {
      if (!closingNoteEl) return;
      clearClosingNoteAnim();
      const fullText = getClosingNoteText();
      const item = {
        el: closingNoteEl,
        text: fullText,
        isSerif: false,
        isKorean: /[\uAC00-\uD7A3]/.test(fullText)
      };
      closingNoteEl.classList.add("is-visible");
      syncClosingNotePosition();
      if (isEditing || reducedMotion || !fullText.length) {
        closingNoteEl.classList.remove("is-typing");
        closingNoteEl.textContent = fullText;
        closingNoteEl.style.opacity = "";
        return;
      }

      const t0 = performance.now();
      const durMs = Math.max(580, Math.min(1400, fullText.length * 68));
      const TICK_MS = 38;
      const wave = 3;
      let lastTick = -1;

      closingNoteEl.classList.add("is-typing");
      renderScrambleLine(item, 0, "");
      closingNoteEl.style.opacity = "0.55";

      const finishClosingScramble = () => {
        closingNoteEl.textContent = fullText;
        closingNoteEl.style.opacity = "";
        closingScrambleRaf = null;
        closingNoteEl.classList.add("is-typing");
      };

      const step = (now) => {
        if (isEditing) {
          stopEndingTyping(true);
          return;
        }
        const elapsed = now - t0;
        const tickIdx = Math.floor(elapsed / TICK_MS);

        if (tickIdx !== lastTick) {
          lastTick = tickIdx;
          const prog = clamp01(elapsed / durMs);
          if (prog >= 1) {
            finishClosingScramble();
            return;
          }
          const lockedCount = Math.floor(prog * fullText.length);
          const activeLen = Math.min(wave, fullText.length - lockedCount);
          let activeStr = "";
          for (let i = 0; i < activeLen; i++) {
            activeStr += pickScrambleGlyph(fullText[lockedCount + i], item.isKorean);
          }
          renderScrambleLine(item, lockedCount, activeStr);
          closingNoteEl.style.opacity = (0.55 + prog * 0.45).toFixed(3);
        }

        if (elapsed < durMs + 40) {
          closingScrambleRaf = requestAnimationFrame(step);
        } else {
          finishClosingScramble();
        }
      };

      closingScrambleRaf = requestAnimationFrame(step);
    }

    function resetFinalTyping() {
      clearFinalTypingTimer();
      clearClosingNoteAnim();
      finalLineEls.forEach((el) => {
        el.classList.remove("is-typing");
        el.textContent = "";
      });
      if (!isEditing && closingNoteEl) {
        closingNoteEl.classList.remove("is-visible", "is-typing");
        closingNoteEl.style.opacity = "";
        closingNoteEl.textContent = "";
      }
    }

    function startFinalTyping() {
      if (!finalLineEls.length) return;
      clearFinalTypingTimer();
      clearClosingNoteAnim();
      if (isEditing) {
        stopEndingTyping(true);
        return;
      }
      if (reducedMotion) {
        finalLineEls.forEach((el, idx) => {
          el.classList.remove("is-typing");
          el.textContent = FINAL_LINES[idx] ? FINAL_LINES[idx].text : "";
        });
        if (closingNoteEl) {
          syncClosingNotePosition();
          closingNoteEl.classList.remove("is-typing");
          closingNoteEl.classList.add("is-visible");
          closingNoteEl.style.opacity = "";
          closingNoteEl.textContent = getClosingNoteText();
        }
        return;
      }
      finalLineEls.forEach((el) => {
        el.classList.remove("is-typing");
        el.textContent = "";
      });
      if (closingNoteEl) {
        closingNoteEl.classList.remove("is-visible", "is-typing");
        closingNoteEl.style.opacity = "";
        closingNoteEl.textContent = "";
      }

      let lineIdx = 0;
      let charPos = 0;
      const typeStep = () => {
        if (isEditing) {
          stopEndingTyping(true);
          return;
        }
        if (lineIdx >= FINAL_LINES.length || !finalLineEls[lineIdx]) {
          const lastEl = finalLineEls[finalLineEls.length - 1];
          finalTypingTimer = setTimeout(() => {
            if (lastEl) lastEl.classList.remove("is-typing");
            finalTypingTimer = null;
            startClosingNoteScramble();
          }, 320);
          return;
        }
        const el = finalLineEls[lineIdx];
        const cfg = FINAL_LINES[lineIdx];
        finalLineEls.forEach((node, i) => node.classList.toggle("is-typing", i === lineIdx));
        charPos += 1;
        el.textContent = cfg.text.slice(0, charPos);
        if (charPos < cfg.text.length) {
          finalTypingTimer = setTimeout(typeStep, cfg.charMs);
        } else {
          lineIdx += 1;
          charPos = 0;
          finalTypingTimer = setTimeout(typeStep, lineIdx < FINAL_LINES.length ? 140 : 0);
        }
      };

      finalTypingTimer = setTimeout(typeStep, 320);
    }

    function measureWords() {
      const vw = window.innerWidth || 1280;
      wordWidths[0] = Math.max(24, Math.min(56, Math.round(vw * 0.036)));
      for (let i = 1; i < WORDS.length - 1; i++) {
        const el = wordTextEls[i];
        const w = Math.max(el.offsetWidth || 0, el.scrollWidth || 0);
        wordWidths[i] = Math.ceil(w) + 6;
      }
      // Final wide blank slot accommodating the 3 right-aligned lines with generous left breathing room
      wordWidths[WORDS.length - 1] = Math.max(210, Math.min(420, Math.round(vw * 0.27)));
      if (wordWidths[currentStep] > 0) {
        slotViewport.style.width = `${wordWidths[currentStep]}px`;
      }
    }

    function applyStep(idx, durationMs, easing) {
      currentStep = idx;
      const transition = durationMs > 0 ? `${durationMs}ms ${easing}` : "none";
      slotViewport.style.transition = durationMs > 0 ? `width ${transition}` : "none";
      slotReel.style.transition = durationMs > 0 ? `transform ${transition}` : "none";
      if (wordWidths[idx] > 0) {
        slotViewport.style.width = `${wordWidths[idx]}px`;
      }
      // Center idx inside 2.75em viewport (1.05em item height => (2.75 - 1.05) / 2 = 0.85em)
      slotReel.style.transform = `translate3d(0, calc(0.85em - ${(idx * 1.05).toFixed(3)}em), 0)`;
      const isStartOrFinal = idx === 0 || idx === WORDS.length - 1;
      for (let i = 0; i < wordItemEls.length; i++) {
        const item = wordItemEls[i];
        if (!item) continue;
        if (isStartOrFinal) {
          item.style.opacity = "0";
          item.style.transform = "scale(0.92)";
        } else {
          const d = Math.abs(i - idx);
          item.style.opacity = d === 0 ? "1" : (d === 1 ? "0.40" : "0.10");
          item.style.transform = d === 0 ? "scale(1)" : (d === 1 ? "scale(0.92)" : "scale(0.88)");
        }
      }
      const isFinal = idx === WORDS.length - 1;
      endingSection.classList.toggle("is-final", isFinal);
      if (isFinal) {
        if (durationMs > 0 || reducedMotion) {
          startFinalTyping();
        }
      } else {
        resetFinalTyping();
      }
    }

    function clearSlotTimer() {
      if (slotTimer !== null) {
        clearTimeout(slotTimer);
        slotTimer = null;
      }
    }

    function resetSlot() {
      clearSlotTimer();
      resetFinalTyping();
      hasPlayedInView = false;
      applyStep(0, 0, "linear");
    }

    function advanceSlot() {
      const nextIdx = currentStep + 1;
      if (nextIdx >= WORDS.length) {
        slotTimer = null;
        return;
      }
      const isLast = nextIdx === WORDS.length - 1;
      const stepIndex = nextIdx - 1;
      const dur = STEP_MS[stepIndex] || 240;
      const easing = isLast ? "cubic-bezier(0.16, 1, 0.3, 1)" : "cubic-bezier(0.22, 0.85, 0.32, 1)";
      applyStep(nextIdx, dur, easing);
      if (!isLast) {
        const hold = HOLD_AFTER_MS[stepIndex] || 220;
        slotTimer = setTimeout(advanceSlot, dur + hold);
      } else {
        slotTimer = null;
      }
    }

    function startSlot() {
      if (hasPlayedInView) return;
      hasPlayedInView = true;
      clearSlotTimer();
      measureWords();
      if (reducedMotion) {
        applyStep(WORDS.length - 1, 0, "linear");
        return;
      }
      applyStep(0, 0, "linear");
      slotTimer = setTimeout(advanceSlot, HOLD_START_MS);
    }

    measureWords();
    applyStep(0, 0, "linear");

    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => {
        measureWords();
        applyStep(currentStep, 0, "linear");
        syncClosingNotePosition();
      });
    }
    slotViewport.addEventListener("transitionend", syncClosingNotePosition);
    window.addEventListener("resize", () => {
      measureWords();
      syncClosingNotePosition();
    });

    if ("IntersectionObserver" in window) {
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting && entry.intersectionRatio >= 0.45) {
              startSlot();
            } else if (!entry.isIntersecting) {
              resetSlot();
            }
          });
        },
        { threshold: [0, 0.45] }
      );
      observer.observe(endingSection);
    } else {
      startSlot();
    }
  })();

  function initProposalCards() {
    const cards = Array.from(document.querySelectorAll(".proposal-folder-card"));
    const proactiveEl = document.getElementById("proactive");
    const syncProposalOrbitRadius = () => {
      cards.forEach((card) => {
        const ow = card.getBoundingClientRect().width;
        if (ow > 0) {
          card.style.setProperty("--orbit-r", `${Math.round(ow * 0.65)}px`);
        }
      });
    };
    cards.forEach((card) => {
      const orbitText = card.dataset.orbitText || "";
      if (orbitText) {
        const orbitStep = (360 / orbitText.length).toFixed(4);
        const ring = document.createElement("div");
        ring.className = "wha-orbit-ring";
        ring.style.setProperty("--orbit-step", `${orbitStep}deg`);
        ring.setAttribute("aria-hidden", "true");
        const spinner = document.createElement("div");
        spinner.className = "wha-orbit-spinner";
        spinner.innerHTML = Array.from(orbitText)
          .map((ch, ci) => `<span class="wha-orbit-char" style="--i: ${ci};">${ch === " " ? "&nbsp;" : ch}</span>`)
          .join("");
        ring.appendChild(spinner);
        // Append directly inside .proposal-folder-card so preserve-3d interleaves behind/in-front of folder plane
        card.appendChild(ring);
      }
      if (card.id === "proposal-card-001" || card.id === "proposal-card-003") {
        card.addEventListener("click", () => {
          if (isEditing) return;
          if (window.matchMedia("(hover: none)").matches) {
            card.classList.toggle("is-touched");
          }
        });
      }
    });
    syncProposalOrbitRadius();
    window.addEventListener("resize", syncProposalOrbitRadius);

    const headerDescEl = proactiveEl ? proactiveEl.querySelector(".proposal-header-desc") : null;
    let proposalTypeTimer = null;
    let proposalTypeDone = false;

    const getProposalHeaderText = () =>
      String(getByPath(content, "proposal2027.headerDesc") || "2027년 책임지고\n진행해보고 싶은\nAI 프로젝트");

    const stopProposalTyping = (restoreFull) => {
      if (proposalTypeTimer) {
        clearTimeout(proposalTypeTimer);
        proposalTypeTimer = null;
      }
      if (!headerDescEl) return;
      headerDescEl.classList.remove("is-typing");
      if (restoreFull) {
        headerDescEl.textContent = getProposalHeaderText();
      }
    };
    stopProposalTypingFn = stopProposalTyping;

    const startProposalTyping = () => {
      if (!headerDescEl || isEditing) return;
      stopProposalTyping(false);
      const fullText = getProposalHeaderText();
      if (reducedMotion) {
        headerDescEl.textContent = fullText;
        return;
      }
      const chars = Array.from(fullText);
      let idx = 0;
      headerDescEl.textContent = "";
      headerDescEl.classList.add("is-typing");

      const step = () => {
        if (isEditing) {
          stopProposalTyping(true);
          return;
        }
        if (idx >= chars.length) {
          proposalTypeTimer = setTimeout(() => {
            headerDescEl.classList.remove("is-typing");
            proposalTypeTimer = null;
          }, 1100);
          return;
        }
        const ch = chars[idx++];
        headerDescEl.textContent = chars.slice(0, idx).join("");
        const delay = ch === "\n" ? 180 : 52;
        proposalTypeTimer = setTimeout(step, delay);
      };
      proposalTypeTimer = setTimeout(step, 140);
    };

    if (proactiveEl && "IntersectionObserver" in window) {
      const proposalObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            cards.forEach((c) => c.classList.toggle("is-in-view", entry.isIntersecting));
            if (entry.isIntersecting) {
              if (!isEditing && !proposalTypeDone) {
                proposalTypeDone = true;
                startProposalTyping();
              }
            } else if (!isEditing) {
              proposalTypeDone = false;
              stopProposalTyping(false);
            }
          });
        },
        { threshold: 0.1 }
      );
      proposalObserver.observe(proactiveEl);
    } else {
      cards.forEach((c) => c.classList.add("is-in-view"));
    }

    const card002 = document.getElementById("proposal-card-002");
    const openCue002 = document.getElementById("proposal-open-cue-002");
    const closeWhaBtn = document.getElementById("wha-close-btn");

    const openWhyHowArchive = () => {
      if (isEditing || !futureCardsRunway || !card002) return;
      if (!whaUnlocked) {
        whaUnlocked = true;
        futureCardsRunway.classList.remove("is-collapsed");
        futureCardsRunway.classList.add("is-opening");
        futureCardsRunway.classList.remove("is-revealed");
        card002.setAttribute("aria-expanded", "true");
        updateRunwayLayout();
        updateFutureCardsStage();
        requestAnimationFrame(() => {
          requestAnimationFrame(() => {
            futureCardsRunway.classList.add("is-revealed");
          });
        });
      }
      const fTop = Math.round(futureCardsRunway.getBoundingClientRect().top + window.scrollY);
      triggerFutureCardsScroll("future-wha-start", fTop, 680);
    };

    let whaClosing = false;
    const closeWhyHowArchive = () => {
      if (!whaUnlocked || whaClosing || !futureCardsRunway || !card002) return;
      whaClosing = true;
      const targetY = proactiveEl
        ? Math.round(proactiveEl.getBoundingClientRect().top + window.scrollY)
        : 0;
      futureCardsRunway.classList.remove("is-revealed");
      triggerFutureCardsScroll("back-to-prev-chapter", targetY, 560);
      setTimeout(() => {
        whaUnlocked = false;
        whaClosing = false;
        futureCardsRunway.classList.add("is-collapsed");
        futureCardsRunway.classList.remove("is-opening", "is-revealed");
        card002.setAttribute("aria-expanded", "false");
        updateRunwayLayout();
        if (proactiveEl) {
          window.scrollTo({
            top: Math.round(proactiveEl.getBoundingClientRect().top + window.scrollY),
            behavior: "instant"
          });
        }
        syncThemeToggleVisibility();
      }, 580);
    };
    closeWhyHowArchiveFn = closeWhyHowArchive;

    if (card002 && futureCardsRunway) {
      card002.addEventListener("click", openWhyHowArchive);
      card002.addEventListener("keydown", (e) => {
        if (isEditing) return;
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          openWhyHowArchive();
        }
      });
    }
    if (openCue002) {
      openCue002.addEventListener("click", openWhyHowArchive);
    }
    if (closeWhaBtn) {
      closeWhaBtn.addEventListener("click", closeWhyHowArchive);
    }
    window.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && whaUnlocked && futureCardsRunway && !isEditing) {
        const fRect = futureCardsRunway.getBoundingClientRect();
        if (fRect.top <= 40 && fRect.bottom >= (window.innerHeight || 800) - 40) {
          closeWhyHowArchive();
        }
      }
    });
  }

  // ------------------------------------------------------------------------
  // 7. Initialize
  // ------------------------------------------------------------------------
  if (seniorSlide) {
    if ("IntersectionObserver" in window) {
      const seniorObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            seniorSlide.classList.toggle("is-in-view", entry.isIntersecting);
          });
        },
        { threshold: 0.08 }
      );
      seniorObserver.observe(seniorSlide);
    } else {
      seniorSlide.classList.add("is-in-view");
    }
  }
  renderContentToDOM();
  initProposalCards();
  measureTabFallMetrics();
  updateRunwayLayout();
  targetScrollPx = computeScrollPx();
  currentScrollPx = targetScrollPx;
  updateVisuals(currentScrollPx);
})();
