/**
 * =============================================================================
 * DsA Store // Module 25: Performance Guard, Video Observer & QA Self-Check
 * - Viewport-aware IntersectionObserver for VP9 Alpha WebM videos (60 FPS budget)
 * - Tab visibilitychange & body.fx-clean / prefers-reduced-motion video throttle
 * - Below-the-fold lazy loading + async decoding for 406 banners & 1,590 stickers
 * - Capture-phase single-shot media error guard with 3-theme chroma fallbacks
 * - Dynamic DOM MutationObserver (coalesced via rAF) + custom event re-scan
 * - Zero-layout-shift QA diagnostics API: window.DSA_QA_REPORT(options)
 * =============================================================================
 */
(() => {
  "use strict";

  const MODULE_ID = "25-perf-qa-guard";
  const BASE = window.DSA_BASE || "";

  // Register module in global registry
  window.DSA_LOADED_MODULES = window.DSA_LOADED_MODULES || [];
  if (!window.DSA_LOADED_MODULES.includes(MODULE_ID)) {
    window.DSA_LOADED_MODULES.push(MODULE_ID);
  }

  const VIDEO_SELECTOR =
    "video[data-dsa-video], .sticker-video, .pack-anim-video, main video, .portal-banner video, video";
  const CRITICAL_IMG_SELECTOR =
    ".site-header img, .hero img, [data-hero-banner], [data-hero-banner] img, img.brand-logo";

  const observedVideos = new Set();
  const brokenImageUrls = new Set();
  const brokenVideos = new WeakSet();
  let brokenVideoCount = 0;

  let videoObserver = null;
  let domObserver = null;
  let bodyClassObserver = null;
  let scanRafId = 0;
  let toastTimer = 0;

  const reducedMotionQuery = window.matchMedia
    ? window.matchMedia("(prefers-reduced-motion: reduce)")
    : null;

  function getBase() {
    return window.DSA_BASE || BASE || "";
  }

  function resolveAsset(path) {
    if (!path || typeof path !== "string") return "";
    if (/^(https?:|data:|blob:|\/)/i.test(path)) return path;
    const b = getBase();
    if (b && path.startsWith(b)) return path;
    return b + path;
  }

  function getTheme() {
    return (document.documentElement && document.documentElement.dataset.theme) || "obsidian";
  }

  function isFxClean() {
    return Boolean(document.body && document.body.classList.contains("fx-clean"));
  }

  function isReducedMotion() {
    return Boolean(reducedMotionQuery && reducedMotionQuery.matches);
  }

  function getFallbackSources(theme) {
    const assets = window.DSA_MASTER_ASSETS || {};
    const brand = assets.brand || {};
    const banners2k = assets.banners_2k || {};
    const activeTheme = theme || getTheme();

    const primaryRel =
      activeTheme === "washi"
        ? brand.logo_emblem_ink || banners2k.mascot_white_2k || brand.logo_da_crimson
        : brand.logo_emblem_dark || brand.logo_da_crimson || brand.logo_emblem_ink;

    return {
      primary: resolveAsset(primaryRel || "vex_logo_stylized.png"),
      secondary: resolveAsset("vex_logo_stylized.png"),
    };
  }

  function injectGuardStyles() {
    if (document.getElementById("dsa-perf-guard-styles")) return;
    const head = document.head || document.documentElement;
    if (!head) return;

    const style = document.createElement("style");
    style.id = "dsa-perf-guard-styles";
    style.textContent = [
      "img.dsa-img-fallback{object-fit:contain!important;opacity:.85;transition:opacity .2s ease;}",
      "img.dsa-img-broken-hidden{opacity:.2!important;border:1px dashed rgba(217,30,54,.35);background:rgba(20,20,28,.18);}",
      "video.dsa-video-fallback{object-fit:contain;background-position:center;background-repeat:no-repeat;background-size:contain;}",
    ].join("");
    head.appendChild(style);
  }

  // ---------------------------------------------------------------------------
  // 1. Video IntersectionObserver & 60 FPS Budget Guard
  // ---------------------------------------------------------------------------
  function isInteractiveVideo(video) {
    if (!video) return false;
    return Boolean(
      video.controls ||
        video.dataset.dsaInteractive === "1" ||
        video.dataset.dsaUserActive === "1" ||
        video.closest('.dsa-modal, [role="dialog"]')
    );
  }

  function shouldAllowPlay(video) {
    if (!video || !video.isConnected) return false;
    if (document.hidden) return false;
    if (video.dataset.dsaVideoError === "1") return false;
    if (video.dataset.dsaUserPaused === "1") return false;
    if (videoObserver && video.dataset.dsaInView !== "1") return false;

    // Pause ambient looping videos under fx-clean or reduced motion unless hovered/clicked
    if ((isFxClean() || isReducedMotion()) && !isInteractiveVideo(video)) {
      return false;
    }
    return true;
  }

  function safePlay(video) {
    if (!video || !video.paused || !shouldAllowPlay(video)) return;
    try {
      const playPromise = video.play();
      if (playPromise && typeof playPromise.catch === "function") {
        playPromise.catch(() => {});
      }
    } catch (_) {
      // Ignore autoplay restriction rejections silently
    }
  }

  function safePause(video) {
    if (!video || video.paused) return;
    try {
      video.pause();
    } catch (_) {
      // Ignore pause errors on uninitialized nodes
    }
  }

  function syncObservedVideos() {
    observedVideos.forEach((video) => {
      if (!video.isConnected) {
        if (videoObserver) videoObserver.unobserve(video);
        observedVideos.delete(video);
        return;
      }
      if (shouldAllowPlay(video)) {
        safePlay(video);
      } else {
        safePause(video);
      }
    });
  }

  function initVideoObserver() {
    if (!("IntersectionObserver" in window)) return;
    videoObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const video = entry.target;
          if (!video) return;
          if (entry.isIntersecting) {
            video.dataset.dsaInView = "1";
            safePlay(video);
          } else {
            delete video.dataset.dsaInView;
            safePause(video);
          }
        });
      },
      { rootMargin: "120px 0px", threshold: 0.05 }
    );
  }

  function attachVideo(video) {
    if (!video || video.tagName !== "VIDEO") return;
    if (!observedVideos.has(video)) {
      observedVideos.add(video);
      if (videoObserver) {
        videoObserver.observe(video);
      } else {
        video.dataset.dsaInView = "1";
      }
    }
    if (!videoObserver && shouldAllowPlay(video)) {
      safePlay(video);
    }
  }

  // Track explicit user pause / hover previews cleanly via event delegation
  function initVideoInteractionDelegates() {
    document.addEventListener(
      "pointerenter",
      (e) => {
        const video = e.target && e.target.closest ? e.target.closest("video") : null;
        if (!video) return;
        video.dataset.dsaUserActive = "1";
        if (video.dataset.dsaInView === "1" || !videoObserver) {
          safePlay(video);
        }
      },
      true
    );

    document.addEventListener(
      "pointerleave",
      (e) => {
        const video = e.target && e.target.closest ? e.target.closest("video") : null;
        if (!video || !video.dataset.dsaUserActive) return;
        delete video.dataset.dsaUserActive;
        if ((isFxClean() || isReducedMotion()) && !video.controls) {
          safePause(video);
        }
      },
      true
    );

    document.addEventListener(
      "click",
      (e) => {
        const video = e.target && e.target.closest ? e.target.closest("video") : null;
        if (!video || video.controls) return;
        if (video.paused) {
          delete video.dataset.dsaUserPaused;
          video.dataset.dsaUserActive = "1";
          safePlay(video);
        } else if (isFxClean() || isReducedMotion()) {
          video.dataset.dsaUserPaused = "1";
          delete video.dataset.dsaUserActive;
          safePause(video);
        }
      },
      false
    );
  }

  // ---------------------------------------------------------------------------
  // 2. Below-the-Fold Lazy Loading & Single-Shot Media Error Guard
  // ---------------------------------------------------------------------------
  function isCriticalOrAboveFold(img) {
    if (!img) return true;
    try {
      if (img.matches(CRITICAL_IMG_SELECTOR)) return true;
      const rect = img.getBoundingClientRect();
      const foldThreshold = (window.innerHeight || 800) * 1.15;
      if ((rect.width > 0 || rect.height > 0) && rect.top < foldThreshold) {
        return true;
      }
    } catch (_) {
      return false;
    }
    return false;
  }

  function applyLazyImageGuards(root) {
    const scope = root && root.querySelectorAll ? root : document;
    const imgs = scope.querySelectorAll("img:not([loading])");
    for (let i = 0; i < imgs.length; i++) {
      const img = imgs[i];
      if (!img) continue;
      if (img.getAttribute("decoding") !== "sync") {
        img.decoding = "async";
      }
      img.loading = isCriticalOrAboveFold(img) ? "eager" : "lazy";
    }
  }

  function applyVideoErrorFallback(video) {
    if (!video || video.tagName !== "VIDEO") return;
    video.dataset.dsaVideoError = "1";
    if (!brokenVideos.has(video)) {
      brokenVideos.add(video);
      brokenVideoCount += 1;
    }
    safePause(video);
    video.classList.add("dsa-video-fallback");

    const posterFallback = video.dataset.posterFallback || video.getAttribute("poster");
    if (posterFallback) {
      const resolvedPoster = resolveAsset(posterFallback);
      video.poster = resolvedPoster;
      video.style.backgroundImage = `url("${resolvedPoster.replace(/"/g, '\\"')}")`;
    } else {
      const fallback = getFallbackSources().primary;
      if (fallback) {
        video.poster = fallback;
        video.style.backgroundImage = `url("${fallback.replace(/"/g, '\\"')}")`;
      }
    }
  }

  function onMediaError(event) {
    const el = event && event.target;
    if (!el || el.nodeType !== 1) return;

    if (el.tagName === "IMG") {
      const currentAttempt = el.dataset.dsaFallbackApplied || "";
      const brokenSrc = el.currentSrc || el.getAttribute("src") || "";

      if (!currentAttempt) {
        if (brokenSrc) brokenImageUrls.add(brokenSrc);
        el.dataset.dsaFallbackApplied = "1";
        el.dataset.dsaBrokenSrc = brokenSrc;
        el.classList.add("dsa-img-fallback");

        const { primary, secondary } = getFallbackSources();
        if (primary && brokenSrc !== primary) {
          el.src = primary;
          return;
        }
        if (secondary && brokenSrc !== secondary) {
          el.dataset.dsaFallbackApplied = "2";
          el.src = secondary;
          return;
        }
      }

      if (currentAttempt === "1") {
        const { secondary } = getFallbackSources();
        el.dataset.dsaFallbackApplied = "2";
        if (secondary && brokenSrc !== secondary) {
          el.src = secondary;
          return;
        }
      }

      if (currentAttempt !== "3") {
        el.dataset.dsaFallbackApplied = "3";
        el.classList.add("dsa-img-broken-hidden");
        // Empty 1x1 transparent SVG prevents native broken-image glyph while keeping box geometry
        el.src = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='1' height='1'/%3E";
      }
      return;
    }

    if (el.tagName === "VIDEO") {
      applyVideoErrorFallback(el);
      return;
    }

    if (el.tagName === "SOURCE" && el.parentElement && el.parentElement.tagName === "VIDEO") {
      const hasNextSource = Boolean(
        el.nextElementSibling && el.nextElementSibling.tagName === "SOURCE"
      );
      if (!hasNextSource) {
        applyVideoErrorFallback(el.parentElement);
      }
    }
  }

  function refreshFallbackThemeAssets(theme) {
    const { primary } = getFallbackSources(theme);
    if (!primary) return;
    const fallbacks = document.querySelectorAll('img.dsa-img-fallback[data-dsa-fallback-applied="1"]');
    for (let i = 0; i < fallbacks.length; i++) {
      const img = fallbacks[i];
      if (img && img.src !== primary) {
        img.src = primary;
      }
    }
  }

  // ---------------------------------------------------------------------------
  // 3. DOM Scan & Debounced MutationObserver
  // ---------------------------------------------------------------------------
  function scanDocumentMedia() {
    scanRafId = 0;
    if (!document.body) return;

    applyLazyImageGuards(document);

    const videos = document.querySelectorAll(VIDEO_SELECTOR);
    for (let i = 0; i < videos.length; i++) {
      attachVideo(videos[i]);
    }

    // Prune removed videos so observedVideos remains accurate
    observedVideos.forEach((video) => {
      if (!video.isConnected) {
        if (videoObserver) videoObserver.unobserve(video);
        observedVideos.delete(video);
      }
    });
  }

  function scheduleScan() {
    if (scanRafId) return;
    scanRafId = window.requestAnimationFrame
      ? window.requestAnimationFrame(scanDocumentMedia)
      : window.setTimeout(scanDocumentMedia, 16);
  }

  function initObservers() {
    if (!document.body || !("MutationObserver" in window)) return;

    domObserver = new MutationObserver((mutations) => {
      for (let i = 0; i < mutations.length; i++) {
        if (mutations[i].addedNodes && mutations[i].addedNodes.length > 0) {
          scheduleScan();
          break;
        }
      }
    });
    domObserver.observe(document.body, { childList: true, subtree: true });

    bodyClassObserver = new MutationObserver(() => {
      syncObservedVideos();
    });
    bodyClassObserver.observe(document.body, {
      attributes: true,
      attributeFilter: ["class"],
    });
  }

  // ---------------------------------------------------------------------------
  // 4. QA Self-Check API: window.DSA_QA_REPORT(options)
  // ---------------------------------------------------------------------------
  function collectLoadedModules() {
    const mods = new Set(Array.isArray(window.DSA_LOADED_MODULES) ? window.DSA_LOADED_MODULES : []);
    const scripts = document.querySelectorAll("script[src]");
    for (let i = 0; i < scripts.length; i++) {
      const src = scripts[i].getAttribute("src") || "";
      const match = src.match(/(?:^|\/)modules\/([^/?#]+?)(?:\.js)?(?:[?#]|$)/i);
      if (match && match[1]) {
        mods.add(match[1]);
      }
    }
    return Array.from(mods).sort();
  }

  function computeManifestAssetTotal(stats) {
    if (!stats || typeof stats !== "object") return 0;
    const keys = [
      "brand_chroma",
      "banners_2k",
      "banners_406",
      "bgs_22",
      "cards_12",
      "pack_anim",
      "pack_static",
      "moderated_transparent",
    ];
    let sum = 0;
    for (let i = 0; i < keys.length; i++) {
      const val = Number(stats[keys[i]]);
      if (Number.isFinite(val)) sum += val;
    }
    return sum;
  }

  function showQaToast(report) {
    const toast = document.getElementById("dsa-toast");
    if (!toast) return;
    const parts = [
      `QA [${report.theme}]`,
      `Mods:${report.loadedModules.length}`,
      `Err:${report.brokenImages}img/${report.brokenVideos}vid`,
      `Overflow:${report.horizontalOverflow}px`,
      `Vid:${report.activeVideos}/${report.totalVideos}`,
    ];
    toast.textContent = parts.join(" · ");
    toast.classList.add("show");
    if (toastTimer) window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      toast.classList.remove("show");
    }, 3600);
  }

  window.DSA_QA_REPORT = function dsaQaReport(options = {}) {
    const opts = options && typeof options === "object" ? options : {};
    const docEl = document.documentElement;
    const allVideos = Array.from(document.querySelectorAll("video"));
    const activeVideos = allVideos.filter((v) => !v.paused && !v.ended).length;
    const manifestStats =
      (window.DSA_MASTER_ASSETS && window.DSA_MASTER_ASSETS.stats) || null;
    const brokenList = Array.from(brokenImageUrls);
    const horizontalOverflow = docEl
      ? Math.max(0, Math.round(docEl.scrollWidth - window.innerWidth))
      : 0;

    const report = {
      page: window.location ? window.location.pathname : "",
      theme: getTheme(),
      ageUnlocked: window.DSA_AGE_UNLOCKED !== false,
      fxClean: isFxClean(),
      loadedModules: collectLoadedModules(),
      brokenImages: brokenList.length,
      brokenImageUrls: brokenList,
      brokenVideos: brokenVideoCount,
      horizontalOverflow,
      activeVideos,
      totalVideos: allVideos.length,
      totalAssetsInManifest: computeManifestAssetTotal(manifestStats),
      manifestStats,
    };

    if (opts.log !== false && typeof console !== "undefined" && console.info) {
      console.info("[DSA QA]", report);
    }

    let isQaParam = false;
    try {
      isQaParam = new URLSearchParams(window.location.search).get("qa") === "1";
    } catch (_) {
      isQaParam = false;
    }

    if (opts.toast === true || (opts.toast !== false && isQaParam)) {
      showQaToast(report);
    }

    return report;
  };

  // ---------------------------------------------------------------------------
  // 5. Bootstrap & Event Wiring
  // ---------------------------------------------------------------------------
  // Attach capture-phase error listener immediately so early media errors are caught
  document.addEventListener("error", onMediaError, true);

  function init() {
    injectGuardStyles();
    initVideoObserver();
    initVideoInteractionDelegates();
    initObservers();
    scanDocumentMedia();

    document.addEventListener("visibilitychange", syncObservedVideos);

    if (reducedMotionQuery && typeof reducedMotionQuery.addEventListener === "function") {
      reducedMotionQuery.addEventListener("change", syncObservedVideos);
    }

    window.addEventListener("dsa:theme-change", (e) => {
      const nextTheme = e && e.detail && e.detail.theme ? e.detail.theme : getTheme();
      refreshFallbackThemeAssets(nextTheme);
    });

    window.addEventListener("dsa:age-change", scheduleScan);
    window.addEventListener("dsa:banners-shuffle", scheduleScan);
    window.addEventListener("dsa:bg-change", scheduleScan);

    // Optional automatic QA check if ?qa=1 is present in URL
    try {
      if (new URLSearchParams(window.location.search).get("qa") === "1") {
        const triggerQa = () => {
          window.setTimeout(() => {
            window.DSA_QA_REPORT({ log: true, toast: true });
          }, 450);
        };
        if (document.readyState === "complete") {
          triggerQa();
        } else {
          window.addEventListener("load", triggerQa, { once: true });
        }
      }
    } catch (_) {
      // Ignore URLSearchParams errors in restricted environments
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init, { once: true });
  } else {
    init();
  }
})();
