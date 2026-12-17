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

  // DOM References
  const siteHeader = document.getElementById("site-header");
  const runway = document.getElementById("hero-runway");
  const stickyStage = document.getElementById("sticky-stage");
  const heroLayer = document.getElementById("hero-layer");
  const heroBgCurtain = document.getElementById("hero-bg-curtain");
  const heroPlateStage = document.getElementById("hero-plate-stage");
  const heroPlateImg = document.getElementById("hero-plate-img");
  const heroLogoOverlay = document.getElementById("hero-logo-overlay");
  const folderTabs = Array.from(document.querySelectorAll(".folder-tab"));
  const filmLayer = document.getElementById("film-layer");
  const filmEndCaption = document.getElementById("film-end-caption");
  const scrollCue = document.getElementById("scroll-cue");
  const heroScrollArrow = document.getElementById("hero-scroll-arrow");
  const filmHud = document.getElementById("film-hud");
  const hudFill = document.getElementById("hud-fill");
  const hudTime = document.getElementById("hud-time");
  const preloadBar = document.getElementById("preload-bar");
  const preloadFill = document.getElementById("preload-fill");
  const canvas = document.getElementById("film-canvas");
  const ctx = canvas.getContext("2d", { alpha: false });
  const chaptersList = document.getElementById("chapters-list");
  const backToTopBtn = document.getElementById("back-to-top");

  const btnEditToggle = document.getElementById("btn-edit-toggle");
  const btnEditLabel = document.getElementById("btn-edit-label");
  const editorActions = document.getElementById("editor-actions");
  const btnExportConfig = document.getElementById("btn-export-config");
  const btnResetText = document.getElementById("btn-reset-text");
  const toastEl = document.getElementById("toast");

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

    renderChapters();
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
        <span class="chapter-num">${chapter.index}</span>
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
      if (window.scrollY > 10 && window.scrollY < runway.offsetHeight - window.innerHeight) {
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
      updateVisuals(currentProgress);
      showToast("편집 모드 활성화 — 5개 탭 단어와 텍스트를 클릭해 바로 수정하세요.");
    } else {
      measureTabFallMetrics();
      updateVisuals(currentProgress);
      showToast("텍스트 변경사항이 저장되었습니다.");
    }
  }

  btnEditToggle.addEventListener("click", () => setEditMode(!isEditing));

  folderTabs.forEach((tab) => {
    tab.addEventListener("click", (e) => {
      if (isEditing) {
        e.preventDefault();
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
    updateVisuals(currentProgress);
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
    { delay: 0.095, dur: 0.54, driftXRatio: -0.032, rotate: -19.5 }, // Q&A (highest)
    { delay: 0.070, dur: 0.50, driftXRatio:  0.022, rotate:  16.8 }, // Future Vision
    { delay: 0.045, dur: 0.46, driftXRatio: -0.026, rotate: -14.2 }, // Role Expansion
    { delay: 0.022, dur: 0.42, driftXRatio:  0.028, rotate:  21.4 }, // Proactive
    { delay: 0.000, dur: 0.38, driftXRatio: -0.018, rotate: -13.6 }  // Performance (lowest -> drops first)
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
  // 4. Scroll-Controlled Image Sequence Engine (hero_film_002.mp4 active frames)
  //    Starts at frame 51 (exact moment the cord snaps & folder unfolds!)
  // ------------------------------------------------------------------------
  const START_FRAME = Math.max(1, content.film.startFrame || 51);
  const END_FRAME = content.film.frameCount || 162;
  const ACTIVE_COUNT = Math.max(1, END_FRAME - START_FRAME + 1);
  const FPS = content.film.fps || 24;
  const DURATION = (ACTIVE_COUNT - 1) / FPS;

  const frames = new Array(ACTIVE_COUNT);
  let loadedCount = 0;
  let lastDrawnFrame = -1;

  function frameUrl(activeIdx) {
    const fileNum = START_FRAME + activeIdx;
    const num = String(fileNum).padStart(4, "0");
    return content.film.framePathPattern.replace("{index}", num);
  }

  function loadSingleFrame(index) {
    if (frames[index]) return;
    const img = new Image();
    img.decoding = "async";
    img.src = frameUrl(index);
    img.onload = () => {
      loadedCount++;
      const pct = Math.min((loadedCount / ACTIVE_COUNT) * 100, 100);
      preloadFill.style.width = `${pct.toFixed(1)}%`;
      if (loadedCount >= ACTIVE_COUNT) {
        preloadBar.classList.add("is-done");
      }
      if (index === 0 && lastDrawnFrame === -1) {
        drawFrame(0);
      } else if (index === Math.round(currentFilmProgress * (ACTIVE_COUNT - 1))) {
        drawFrame(index, true);
      }
    };
    frames[index] = img;
  }

  function preloadAllFrames() {
    const priority = [];
    const rest = [];

    for (let i = 0; i < ACTIVE_COUNT; i++) {
      if (i < 24 || i % 4 === 0 || i === ACTIVE_COUNT - 1) {
        priority.push(i);
      } else {
        rest.push(i);
      }
    }

    priority.forEach(loadSingleFrame);

    let cursor = 0;
    const BATCH = 14;
    function pump() {
      const end = Math.min(cursor + BATCH, rest.length);
      for (let i = cursor; i < end; i++) {
        loadSingleFrame(rest[i]);
      }
      cursor = end;
      if (cursor < rest.length) {
        setTimeout(pump, 35);
      }
    }
    setTimeout(pump, 90);
  }

  function findNearestLoadedFrame(targetIndex) {
    const exact = frames[targetIndex];
    if (exact && exact.complete && exact.naturalWidth > 0) return exact;

    for (let offset = 1; offset < 24; offset++) {
      const prev = frames[targetIndex - offset];
      if (prev && prev.complete && prev.naturalWidth > 0) return prev;
      const next = frames[targetIndex + offset];
      if (next && next.complete && next.naturalWidth > 0) return next;
    }
    return null;
  }

  function drawFrame(index, force = false) {
    const clamped = Math.max(0, Math.min(ACTIVE_COUNT - 1, index));
    if (!force && clamped === lastDrawnFrame) return;

    const img = findNearestLoadedFrame(clamped);
    if (!img) return;

    if (canvas.width !== img.naturalWidth || canvas.height !== img.naturalHeight) {
      canvas.width = img.naturalWidth;
      canvas.height = img.naturalHeight;
    }
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    lastDrawnFrame = clamped;
  }

  // ------------------------------------------------------------------------
  // 5. Scroll Choreography & Inertial Smoothing Loop
  // ------------------------------------------------------------------------
  let targetProgress = 0;
  let currentProgress = 0;
  let currentFilmProgress = 0;

  function clamp01(v) {
    return Math.max(0, Math.min(1, v));
  }

  function smoothstep(edge0, edge1, x) {
    const t = clamp01((x - edge0) / (edge1 - edge0));
    return t * t * (3 - 2 * t);
  }

  function computeRunwayProgress() {
    const rect = runway.getBoundingClientRect();
    const scrollable = runway.offsetHeight - window.innerHeight;
    if (scrollable <= 0) return 0;
    return clamp01(-rect.top / scrollable);
  }

  function formatTime(seconds) {
    const s = Math.max(0, seconds);
    const mins = Math.floor(s / 60);
    const secs = (s % 60).toFixed(1).padStart(4, "0");
    return `${String(mins).padStart(2, "0")}:${secs}`;
  }

  function updateVisuals(p) {
    // Instant one-scroll switch: as soon as user scrolls down even once (scrollY > 2px),
    // hide hero still image & logo immediately, reveal active film, and drop the 5 words fast off-screen!
    const videoActive = !isEditing && (window.scrollY > 2 || p > 0.001);
    stickyStage.classList.toggle("is-video-active", videoActive);

    // Scroll cue disappears immediately on first scroll
    if (scrollCue) scrollCue.style.opacity = videoActive ? "0" : "0.72";

    // Header dark scrim activates as soon as video mode is active
    siteHeader.classList.toggle("is-scrolled", videoActive);

    // Scrub active action frames (frame_0051 -> frame_0162) immediately from p = 0.000 -> 0.940
    const filmProgress = clamp01(p / 0.940);
    currentFilmProgress = filmProgress;
    const frameIndex = Math.round(filmProgress * (ACTIVE_COUNT - 1));
    drawFrame(frameIndex);

    // Film progress HUD appears right away on first scroll
    const showHud = videoActive && p < 0.995;
    filmHud.classList.toggle("is-visible", showHud);
    hudFill.style.height = `${(filmProgress * 100).toFixed(2)}%`;
    hudTime.textContent = `${formatTime(filmProgress * DURATION)} / ${formatTime(DURATION)}`;

    // Editorial caption appears as charm settles on matte charcoal
    const endReveal = smoothstep(0.88, 0.965, p);
    filmEndCaption.style.opacity = endReveal.toFixed(4);
    filmEndCaption.style.transform = `translate(-50%, ${((1 - endReveal) * 18).toFixed(2)}px)`;
    filmEndCaption.classList.toggle("is-visible", endReveal > 0.4);
  }

  let rafId = null;

  function tick() {
    const ease = reducedMotion ? 1 : 0.22;
    const diff = targetProgress - currentProgress;

    if (Math.abs(diff) > 0.00015) {
      currentProgress += diff * ease;
      updateVisuals(currentProgress);
      rafId = requestAnimationFrame(tick);
    } else {
      currentProgress = targetProgress;
      updateVisuals(currentProgress);
      rafId = null;
    }
  }

  function onScroll() {
    targetProgress = computeRunwayProgress();
    const videoActive = !isEditing && (window.scrollY > 2 || targetProgress > 0.001);
    stickyStage.classList.toggle("is-video-active", videoActive);
    if (rafId === null) {
      rafId = requestAnimationFrame(tick);
    }
  }

  function onResize() {
    measureTabFallMetrics();
    onScroll();
  }

  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onResize, { passive: true });

  // Re-measure once webfont (Instrument Serif) finishes loading so heights are exact
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => {
      measureTabFallMetrics();
      updateVisuals(currentProgress);
    });
  }

  // ------------------------------------------------------------------------
  // 6. Initialize
  // ------------------------------------------------------------------------
  renderContentToDOM();
  preloadAllFrames();
  measureTabFallMetrics();
  targetProgress = computeRunwayProgress();
  currentProgress = targetProgress;
  updateVisuals(currentProgress);
})();
