/**
 * Pro-filer (027) — Scroll-Controlled Film & Editable Hero Controller
 */
(() => {
  "use strict";

  const STORAGE_KEY = "jiyeon_profiler_portfolio_content_v1";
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
  const heroLayer = document.getElementById("hero-layer");
  const filmLayer = document.getElementById("film-layer");
  const filmEndCaption = document.getElementById("film-end-caption");
  const scrollCue = document.getElementById("scroll-cue");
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

    // Re-bind editable mode if currently editing
    if (isEditing) {
      applyEditableAttributes(true);
    }
  }

  // ------------------------------------------------------------------------
  // 2. Live Text Edit Mode (Any text on the hero image editable anytime)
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

    // Sync any duplicate elements bound to the same path (e.g., folder tab <-> chapter heading)
    document.querySelectorAll(`.editable-field[data-path="${path}"]`).forEach((other) => {
      if (other !== el) other.textContent = newText;
    });
    document.querySelectorAll(`[data-mirror="${path}"]`).forEach((mirror) => {
      mirror.textContent = newText;
    });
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
      // Scroll back to top if user is deep in the film so they can edit hero text right away
      if (window.scrollY > 120 && window.scrollY < runway.offsetHeight - window.innerHeight) {
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
      showToast("편집 모드 활성화 — 텍스트를 클릭해 바로 수정하세요.");
    } else {
      showToast("텍스트 변경사항이 저장되었습니다.");
    }
  }

  btnEditToggle.addEventListener("click", () => setEditMode(!isEditing));

  // Prevent anchor navigation on folder tabs while in edit mode
  document.querySelectorAll(".folder-tab").forEach((tab) => {
    tab.addEventListener("click", (e) => {
      if (isEditing) {
        e.preventDefault();
      }
    });
  });

  // Export updated content.js file so edits can be permanently committed to codebase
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
    showToast("모든 텍스트가 원본으로 복원되었습니다.");
  });

  // Keyboard shortcut 'E' (when not typing inside an editable field)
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

  // ------------------------------------------------------------------------
  // 3. Scroll-Controlled Image Sequence Engine (hero_film_002.mp4 -> 162 WebP)
  // ------------------------------------------------------------------------
  const FRAME_COUNT = content.film.frameCount || 162;
  const FPS = content.film.fps || 24;
  const DURATION = (FRAME_COUNT - 1) / FPS;
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const frames = new Array(FRAME_COUNT);
  let loadedCount = 0;
  let lastDrawnFrame = -1;

  function frameUrl(idxZeroBased) {
    const num = String(idxZeroBased + 1).padStart(4, "0");
    return content.film.framePathPattern.replace("{index}", num);
  }

  function loadSingleFrame(index) {
    if (frames[index]) return;
    const img = new Image();
    img.decoding = "async";
    img.src = frameUrl(index);
    img.onload = () => {
      loadedCount++;
      const pct = Math.min((loadedCount / FRAME_COUNT) * 100, 100);
      preloadFill.style.width = `${pct.toFixed(1)}%`;
      if (loadedCount >= FRAME_COUNT) {
        preloadBar.classList.add("is-done");
      }
      // Draw immediately if this frame is currently displayed or it's frame 0
      if (index === 0 && lastDrawnFrame === -1) {
        drawFrame(0);
      } else if (index === Math.round(currentFilmProgress * (FRAME_COUNT - 1))) {
        drawFrame(index, true);
      }
    };
    frames[index] = img;
  }

  // Smart two-tier preloader:
  // Tier A: load keyframe skeleton (every 6th frame + first 18 frames) immediately so fast scrubbing always has a crisp nearby frame
  // Tier B: fill in all remaining frames smoothly
  function preloadAllFrames() {
    const priority = [];
    const rest = [];

    for (let i = 0; i < FRAME_COUNT; i++) {
      if (i < 18 || i % 6 === 0 || i === FRAME_COUNT - 1) {
        priority.push(i);
      } else {
        rest.push(i);
      }
    }

    priority.forEach(loadSingleFrame);

    // Load remaining frames in gentle batches so we don't starve fonts/hero image
    let cursor = 0;
    const BATCH = 12;
    function pump() {
      const end = Math.min(cursor + BATCH, rest.length);
      for (let i = cursor; i < end; i++) {
        loadSingleFrame(rest[i]);
      }
      cursor = end;
      if (cursor < rest.length) {
        setTimeout(pump, 45);
      }
    }
    setTimeout(pump, 120);
  }

  function findNearestLoadedFrame(targetIndex) {
    const exact = frames[targetIndex];
    if (exact && exact.complete && exact.naturalWidth > 0) return exact;

    // Fallback to nearest loaded frame so scrubbing NEVER flashes blank
    for (let offset = 1; offset < 24; offset++) {
      const prev = frames[targetIndex - offset];
      if (prev && prev.complete && prev.naturalWidth > 0) return prev;
      const next = frames[targetIndex + offset];
      if (next && next.complete && next.naturalWidth > 0) return next;
    }
    return null;
  }

  function drawFrame(index, force = false) {
    const clamped = Math.max(0, Math.min(FRAME_COUNT - 1, index));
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
  // 4. Scroll Choreography & Inertial Smoothing Loop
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
    // Phase 1 (0.00 -> 0.11): Seamless crossfade from hero_page_001.png into Film Frame 0
    const heroFade = 1 - smoothstep(0.012, 0.105, p);
    const heroLift = smoothstep(0.0, 0.11, p) * -18;
    heroLayer.style.opacity = heroFade.toFixed(4);
    heroLayer.style.transform = `translate3d(0, ${heroLift.toFixed(2)}px, 0)`;
    heroLayer.style.pointerEvents = heroFade > 0.15 ? "auto" : "none";

    // Film layer fades in slightly early so there's zero dark dip during handoff
    const filmReveal = smoothstep(0.005, 0.085, p);
    filmLayer.style.opacity = filmReveal.toFixed(4);

    // Scroll cue disappears right as scrolling starts
    const cueOpacity = (1 - smoothstep(0.0, 0.035, p)) * 0.72;
    scrollCue.style.opacity = cueOpacity.toFixed(3);

    // Header dark scrim activates once hero begins transitioning
    siteHeader.classList.toggle("is-scrolled", p > 0.04);

    // Phase 2 (0.04 -> 0.93): Scrub hero_film_002.mp4 frames 0 -> 161
    const filmProgress = clamp01((p - 0.04) / (0.93 - 0.04));
    currentFilmProgress = filmProgress;
    const frameIndex = Math.round(filmProgress * (FRAME_COUNT - 1));
    drawFrame(frameIndex);

    // Film progress HUD visible while inside the film playback range
    const showHud = p > 0.05 && p < 0.995;
    filmHud.classList.toggle("is-visible", showHud);
    hudFill.style.height = `${(filmProgress * 100).toFixed(2)}%`;
    hudTime.textContent = `${formatTime(filmProgress * DURATION)} / ${formatTime(DURATION)}`;

    // Phase 3 (0.87 -> 0.97): Editorial caption appears as charm settles on matte charcoal
    const endReveal = smoothstep(0.87, 0.96, p);
    filmEndCaption.style.opacity = endReveal.toFixed(4);
    filmEndCaption.style.transform = `translate(-50%, ${((1 - endReveal) * 18).toFixed(2)}px)`;
    filmEndCaption.classList.toggle("is-visible", endReveal > 0.4);
  }

  let rafId = null;

  function tick() {
    const ease = reducedMotion ? 1 : 0.13;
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

  function onScrollOrResize() {
    targetProgress = computeRunwayProgress();
    if (rafId === null) {
      rafId = requestAnimationFrame(tick);
    }
  }

  window.addEventListener("scroll", onScrollOrResize, { passive: true });
  window.addEventListener("resize", onScrollOrResize, { passive: true });

  // ------------------------------------------------------------------------
  // 5. Initialize
  // ------------------------------------------------------------------------
  renderContentToDOM();
  preloadAllFrames();
  targetProgress = computeRunwayProgress();
  currentProgress = targetProgress;
  updateVisuals(currentProgress);
})();
