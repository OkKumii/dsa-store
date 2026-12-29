window.__DSA_3D_TILT_V2__ = true;
/**
 * =============================================================================
 * D&A Store // Module 08: 3D Perspective Spring Tilt, Specular Glare & Gyro FX
 * - Critically-damped 60fps on-demand spring physics (RAF stops when settled)
 * - Zero-conflict handoff with dsa-fx.js (preserves --mx/--my spotlight)
 * - Theme-aware specular glare (obsidian / washi / neomanga)
 * - Coarse-pointer IntersectionObserver-scoped DeviceOrientation gyro parallax
 * - Full respect for body.fx-clean, prefers-reduced-motion, and 390px viewports
 * =============================================================================
 */
(() => {
  "use strict";

  const TARGET_SELECTOR = [
    ".cyber-card",
    ".portal-banner",
    ".product-card",
    ".gateway-card",
    ".ws-service-card",
    ".info-card",
    ".blog-post-card",
  ].join(", ");

  const STYLE_ID = "dsa-3d-tilt-css";
  const STIFFNESS = 0.16;
  const DAMPING = 0.72;
  const LERP_FACTOR = 0.22;
  const MAX_GYRO_DEG = 3.5;
  const MAX_GYRO_CARDS = 6;
  const GYRO_CLAMP_DEG = 25;
  const SETTLE_EPS = 0.01;

  const cardStates = new WeakMap();
  const trackedElements = new Set();
  const activeCards = new Set();
  const visibleGyroCards = new Set();

  let rafId = 0;
  let lastFrameTime = 0;
  let gyroEnabled = false;
  let gyroBound = false;
  let baseBeta = null;
  let baseGamma = null;
  let intersectionObserver = null;
  let domObserver = null;
  let bodyClassObserver = null;

  const reducedMotionMql = window.matchMedia
    ? window.matchMedia("(prefers-reduced-motion: reduce)")
    : null;
  const finePointerMql = window.matchMedia
    ? window.matchMedia("(pointer: fine)")
    : null;
  const coarsePointerMql = window.matchMedia
    ? window.matchMedia("(pointer: coarse)")
    : null;

  function clamp(val, min, max) {
    return val < min ? min : val > max ? max : val;
  }

  function isMotionDisabled() {
    const clean = Boolean(document.body && document.body.classList.contains("fx-clean"));
    const reduced = Boolean(reducedMotionMql && reducedMotionMql.matches);
    return clean || reduced;
  }

  function isCompactViewport() {
    return window.innerWidth <= 480;
  }

  function resolveMaxDeg(el) {
    const rawAttr = el.getAttribute("data-tilt");
    const cachedAttr = el.dataset.tiltDeg;
    const parsed = parseFloat(rawAttr !== null ? rawAttr : cachedAttr);
    if (Number.isFinite(parsed) && parsed > 0) {
      return parsed;
    }
    if (el.classList.contains("product-card") || el.classList.contains("portal-banner")) {
      return 5;
    }
    if (
      el.classList.contains("blog-post-card") ||
      el.classList.contains("gateway-card") ||
      el.classList.contains("ws-service-card") ||
      el.classList.contains("info-card")
    ) {
      return 4;
    }
    return 4.5;
  }

  function injectStyles() {
    if (document.getElementById(STYLE_ID) || !document.head) return;

    const style = document.createElement("style");
    style.id = STYLE_ID;
    style.textContent = `
.dsa-tilt-ready {
  --gx: 50%;
  --gy: 50%;
  --tilt-x: 0;
  --tilt-y: 0;
  --tilt-lift: 0px;
  --glare-op: 0;
  --tilt-persp: 900px;
  transform-style: preserve-3d;
  transition: border-color 0.26s ease, box-shadow 0.26s ease;
}

@supports (overflow: clip) {
  .dsa-tilt-ready {
    overflow: clip;
  }
}

.dsa-tilt-ready.dsa-tilt-active,
.dsa-tilt-ready.dsa-tilt-active:hover {
  transform: perspective(var(--tilt-persp))
    rotateX(calc(var(--tilt-x) * 1deg))
    rotateY(calc(var(--tilt-y) * 1deg))
    translate3d(0, var(--tilt-lift, 0px), 0);
  will-change: transform;
}

.dsa-tilt-ready.dsa-tilt-active h3,
.dsa-tilt-ready.dsa-tilt-active .banner-icon,
.dsa-tilt-ready.dsa-tilt-active .banner-pill,
.dsa-tilt-ready.dsa-tilt-active .banner-cta,
.dsa-tilt-ready.dsa-tilt-active .svc-icon,
.dsa-tilt-ready.dsa-tilt-active .svc-tags,
.dsa-tilt-ready.dsa-tilt-active .pill-mini,
.dsa-tilt-ready.dsa-tilt-active .gw-visual,
.dsa-tilt-ready.dsa-tilt-active .card-img-wrapper .photo-count-pill {
  translate: calc(var(--tilt-y) * 0.45px) calc(var(--tilt-x) * -0.45px) 18px;
}

.dsa-tilt-ready[data-dsa-tilt] > .dsa-tilt-glare {
  position: absolute;
  inset: 0;
  pointer-events: none;
  z-index: 3;
  border-radius: inherit;
  opacity: var(--glare-op, 0);
  mix-blend-mode: screen;
  background-image:
    radial-gradient(
      360px circle at var(--gx) var(--gy),
      rgba(255, 255, 255, 0.22) 0%,
      color-mix(in srgb, var(--card-accent, #ef4444) 18%, transparent) 38%,
      transparent 70%
    ),
    linear-gradient(
      calc(115deg + var(--tilt-y) * 4deg),
      transparent 36%,
      rgba(255, 255, 255, 0.09) 50%,
      transparent 64%
    );
}

:root[data-theme="washi"] .dsa-tilt-ready[data-dsa-tilt] > .dsa-tilt-glare {
  mix-blend-mode: soft-light;
  background-image:
    radial-gradient(
      340px circle at var(--gx) var(--gy),
      rgba(255, 250, 238, 0.42) 0%,
      rgba(217, 30, 54, 0.14) 42%,
      transparent 72%
    ),
    linear-gradient(
      calc(115deg + var(--tilt-y) * 4deg),
      transparent 36%,
      rgba(255, 250, 238, 0.22) 50%,
      transparent 64%
    );
}

:root[data-theme="neomanga"] .dsa-tilt-ready[data-dsa-tilt] > .dsa-tilt-glare {
  mix-blend-mode: screen;
  background-image:
    radial-gradient(
      350px circle at var(--gx) var(--gy),
      rgba(255, 255, 255, 0.26) 0%,
      rgba(217, 30, 54, 0.16) 40%,
      transparent 70%
    ),
    linear-gradient(
      calc(115deg + var(--tilt-y) * 4deg),
      transparent 38%,
      rgba(255, 255, 255, 0.11) 50%,
      transparent 62%
    );
}

@media (max-width: 480px) {
  .dsa-tilt-ready.dsa-tilt-active,
  .dsa-tilt-ready.dsa-tilt-active:hover {
    --tilt-lift: 0px;
  }
}

body.fx-clean .dsa-tilt-ready,
body.fx-clean .dsa-tilt-ready.dsa-tilt-active,
body.fx-clean .dsa-tilt-ready.dsa-tilt-active:hover {
  transform: none !important;
  will-change: auto !important;
}

body.fx-clean .dsa-tilt-ready.dsa-tilt-active h3,
body.fx-clean .dsa-tilt-ready.dsa-tilt-active .banner-icon,
body.fx-clean .dsa-tilt-ready.dsa-tilt-active .banner-pill,
body.fx-clean .dsa-tilt-ready.dsa-tilt-active .banner-cta,
body.fx-clean .dsa-tilt-ready.dsa-tilt-active .svc-icon,
body.fx-clean .dsa-tilt-ready.dsa-tilt-active .svc-tags,
body.fx-clean .dsa-tilt-ready.dsa-tilt-active .pill-mini,
body.fx-clean .dsa-tilt-ready.dsa-tilt-active .gw-visual,
body.fx-clean .dsa-tilt-ready.dsa-tilt-active .card-img-wrapper .photo-count-pill {
  translate: none !important;
}

body.fx-clean .dsa-tilt-ready[data-dsa-tilt] > .dsa-tilt-glare {
  opacity: 0 !important;
}

@media (prefers-reduced-motion: reduce) {
  .dsa-tilt-ready,
  .dsa-tilt-ready.dsa-tilt-active,
  .dsa-tilt-ready.dsa-tilt-active:hover {
    transform: none !important;
    will-change: auto !important;
  }
  .dsa-tilt-ready.dsa-tilt-active h3,
  .dsa-tilt-ready.dsa-tilt-active .banner-icon,
  .dsa-tilt-ready.dsa-tilt-active .banner-pill,
  .dsa-tilt-ready.dsa-tilt-active .banner-cta,
  .dsa-tilt-ready.dsa-tilt-active .svc-icon,
  .dsa-tilt-ready.dsa-tilt-active .svc-tags,
  .dsa-tilt-ready.dsa-tilt-active .pill-mini,
  .dsa-tilt-ready.dsa-tilt-active .gw-visual,
  .dsa-tilt-ready.dsa-tilt-active .card-img-wrapper .photo-count-pill {
    translate: none !important;
  }
  .dsa-tilt-ready[data-dsa-tilt] > .dsa-tilt-glare {
    opacity: 0 !important;
  }
}
`;
    document.head.appendChild(style);
  }

  function applyVars(state) {
    const { style } = state.el;
    style.setProperty("--tilt-x", state.rx.toFixed(3));
    style.setProperty("--tilt-y", state.ry.toFixed(3));
    style.setProperty("--tilt-lift", `${state.lift.toFixed(2)}px`);
    style.setProperty("--gx", `${state.gx.toFixed(2)}%`);
    style.setProperty("--gy", `${state.gy.toFixed(2)}%`);
    style.setProperty("--glare-op", state.op.toFixed(3));
  }

  function clearVars(state) {
    const { style } = state.el;
    style.removeProperty("--tilt-x");
    style.removeProperty("--tilt-y");
    style.removeProperty("--tilt-lift");
    style.removeProperty("--gx");
    style.removeProperty("--gy");
    style.removeProperty("--glare-op");
    state.el.classList.remove("dsa-tilt-active");
  }

  function ensureLoop() {
    if (rafId || isMotionDisabled() || document.hidden) return;
    lastFrameTime = performance.now();
    rafId = requestAnimationFrame(tick);
  }

  function tick(now) {
    if (isMotionDisabled() || document.hidden) {
      rafId = 0;
      return;
    }

    const dtRatio = clamp((now - lastFrameTime) / 16.6667, 0.4, 2);
    lastFrameTime = now;
    const lerpStep = 1 - Math.pow(1 - LERP_FACTOR, dtRatio);

    activeCards.forEach((el) => {
      if (!el.isConnected) {
        activeCards.delete(el);
        visibleGyroCards.delete(el);
        trackedElements.delete(el);
        return;
      }

      const s = cardStates.get(el);
      if (!s) {
        activeCards.delete(el);
        return;
      }

      const ax = (s.targetRx - s.rx) * STIFFNESS * dtRatio;
      const ay = (s.targetRy - s.ry) * STIFFNESS * dtRatio;
      const damp = Math.pow(DAMPING, dtRatio);

      s.vx = (s.vx + ax) * damp;
      s.vy = (s.vy + ay) * damp;
      s.rx += s.vx * dtRatio;
      s.ry += s.vy * dtRatio;

      s.gx += (s.targetGx - s.gx) * lerpStep;
      s.gy += (s.targetGy - s.gy) * lerpStep;
      s.op += (s.targetOp - s.op) * lerpStep;
      s.lift += (s.targetLift - s.lift) * lerpStep;

      const settled =
        !s.isHovered &&
        !s.isGyroActive &&
        Math.abs(s.targetRx - s.rx) < SETTLE_EPS &&
        Math.abs(s.targetRy - s.ry) < SETTLE_EPS &&
        Math.abs(s.vx) < SETTLE_EPS &&
        Math.abs(s.vy) < SETTLE_EPS &&
        Math.abs(s.targetOp - s.op) < SETTLE_EPS &&
        Math.abs(s.targetLift - s.lift) < SETTLE_EPS;

      if (settled) {
        s.rx = 0;
        s.ry = 0;
        s.vx = 0;
        s.vy = 0;
        s.gx = 50;
        s.gy = 50;
        s.op = 0;
        s.lift = 0;
        clearVars(s);
        activeCards.delete(el);
      } else {
        el.classList.add("dsa-tilt-active");
        applyVars(s);
      }
    });

    if (activeCards.size > 0) {
      rafId = requestAnimationFrame(tick);
    } else {
      rafId = 0;
    }
  }

  function resetCardTargets(state) {
    state.isHovered = false;
    state.isGyroActive = false;
    state.targetRx = 0;
    state.targetRy = 0;
    state.targetGx = 50;
    state.targetGy = 50;
    state.targetOp = 0;
    state.targetLift = 0;
    if (!isMotionDisabled()) {
      activeCards.add(state.el);
      ensureLoop();
    }
  }

  function updatePointerTargets(state, clientX, clientY) {
    const rect = state.el.getBoundingClientRect();
    if (!rect.width || !rect.height) return;

    const x = clamp(clientX - rect.left, 0, rect.width);
    const y = clamp(clientY - rect.top, 0, rect.height);
    const px = (x / rect.width - 0.5) * 2;
    const py = (y / rect.height - 0.5) * 2;

    const compact = isCompactViewport();
    const cap = compact ? Math.min(state.maxDeg, 3.5) : state.maxDeg;

    state.isHovered = true;
    state.isGyroActive = false;
    state.targetRx = -py * cap;
    state.targetRy = px * cap;
    state.targetGx = (x / rect.width) * 100;
    state.targetGy = (y / rect.height) * 100;
    state.targetOp = 1;
    state.targetLift = compact ? 0 : -4;

    activeCards.add(state.el);
    ensureLoop();
  }

  function registerCard(el) {
    if (!el || el.nodeType !== 1 || el.getAttribute("data-dsa-tilt") === "1") return;

    const maxDeg = resolveMaxDeg(el);
    el.dataset.tiltDeg = String(maxDeg);
    if (el.hasAttribute("data-tilt")) {
      el.removeAttribute("data-tilt");
    }
    el.style.transform = "";
    el.setAttribute("data-dsa-tilt", "1");
    el.classList.add("dsa-tilt-ready");

    if (window.getComputedStyle(el).position === "static") {
      el.style.position = "relative";
    }

    if (!el.querySelector(":scope > .dsa-tilt-glare")) {
      const glare = document.createElement("span");
      glare.className = "dsa-tilt-glare";
      glare.setAttribute("aria-hidden", "true");
      el.appendChild(glare);
    }

    const state = {
      el,
      maxDeg,
      isHovered: false,
      isGyroActive: false,
      rx: 0,
      ry: 0,
      vx: 0,
      vy: 0,
      gx: 50,
      gy: 50,
      op: 0,
      lift: 0,
      targetRx: 0,
      targetRy: 0,
      targetGx: 50,
      targetGy: 50,
      targetOp: 0,
      targetLift: 0,
    };

    cardStates.set(el, state);
    trackedElements.add(el);

    const canFineHover = Boolean(finePointerMql && finePointerMql.matches);
    const isCoarseOnly = Boolean(coarsePointerMql && coarsePointerMql.matches) && !canFineHover;

    if (!isCoarseOnly) {
      el.addEventListener(
        "pointerenter",
        (e) => {
          if (e.pointerType === "touch" || isMotionDisabled()) return;
          updatePointerTargets(state, e.clientX, e.clientY);
        },
        { passive: true }
      );

      el.addEventListener(
        "pointermove",
        (e) => {
          if (e.pointerType === "touch" || isMotionDisabled()) return;
          updatePointerTargets(state, e.clientX, e.clientY);
        },
        { passive: true }
      );

      const handleLeave = (e) => {
        if (e.pointerType === "touch") return;
        resetCardTargets(state);
      };

      el.addEventListener("pointerleave", handleLeave, { passive: true });
      el.addEventListener("pointercancel", handleLeave, { passive: true });
    }

    if (intersectionObserver) {
      intersectionObserver.observe(el);
    }
  }

  function scanTree(root) {
    if (!root || root.nodeType !== 1) return;
    if (root.matches && root.matches(TARGET_SELECTOR)) {
      registerCard(root);
    }
    const found = root.querySelectorAll ? root.querySelectorAll(TARGET_SELECTOR) : null;
    if (found && found.length) {
      for (let i = 0; i < found.length; i++) {
        registerCard(found[i]);
      }
    }
  }

  function resetAll() {
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = 0;
    }
    activeCards.clear();
    trackedElements.forEach((el) => {
      if (!el.isConnected) {
        trackedElements.delete(el);
        visibleGyroCards.delete(el);
        return;
      }
      const s = cardStates.get(el);
      if (!s) return;
      s.isHovered = false;
      s.isGyroActive = false;
      s.rx = 0;
      s.ry = 0;
      s.vx = 0;
      s.vy = 0;
      s.gx = 50;
      s.gy = 50;
      s.op = 0;
      s.lift = 0;
      s.targetRx = 0;
      s.targetRy = 0;
      s.targetGx = 50;
      s.targetGy = 50;
      s.targetOp = 0;
      s.targetLift = 0;
      clearVars(s);
    });
  }

  function handleDeviceOrientation(e) {
    if (!gyroEnabled || isMotionDisabled() || document.hidden) return;
    if (e.beta === null || e.gamma === null) return;

    if (baseBeta === null || baseGamma === null) {
      baseBeta = e.beta;
      baseGamma = e.gamma;
    }

    const dBeta = clamp(e.beta - baseBeta, -GYRO_CLAMP_DEG, GYRO_CLAMP_DEG);
    const dGamma = clamp(e.gamma - baseGamma, -GYRO_CLAMP_DEG, GYRO_CLAMP_DEG);
    const nx = dGamma / GYRO_CLAMP_DEG;
    const ny = dBeta / GYRO_CLAMP_DEG;

    let count = 0;
    visibleGyroCards.forEach((el) => {
      if (!el.isConnected) {
        visibleGyroCards.delete(el);
        return;
      }
      const s = cardStates.get(el);
      if (!s || s.isHovered) return;

      if (count < MAX_GYRO_CARDS) {
        count++;
        s.isGyroActive = true;
        s.targetRx = -ny * MAX_GYRO_DEG;
        s.targetRy = nx * MAX_GYRO_DEG;
        s.targetGx = 50 + nx * 15;
        s.targetGy = 50 + ny * 15;
        s.targetOp = 0.45;
        s.targetLift = 0;
        activeCards.add(el);
      } else if (s.isGyroActive) {
        resetCardTargets(s);
      }
    });

    if (count > 0) {
      ensureLoop();
    }
  }

  function bindGyroListener() {
    if (gyroBound) return;
    gyroBound = true;
    gyroEnabled = true;
    baseBeta = null;
    baseGamma = null;
    window.addEventListener("deviceorientation", handleDeviceOrientation, { passive: true });
  }

  async function enableGyro() {
    if (typeof window.DeviceOrientationEvent === "undefined") {
      return false;
    }
    try {
      if (typeof window.DeviceOrientationEvent.requestPermission === "function") {
        const res = await window.DeviceOrientationEvent.requestPermission();
        if (res !== "granted") return false;
      }
      bindGyroListener();
      return true;
    } catch (_err) {
      return false;
    }
  }

  function initGyro() {
    const isCoarse = Boolean(coarsePointerMql && coarsePointerMql.matches);
    const isFine = Boolean(finePointerMql && finePointerMql.matches);
    if (!isCoarse || isFine) return;
    if (typeof window.DeviceOrientationEvent === "undefined") return;

    if ("IntersectionObserver" in window) {
      intersectionObserver = new IntersectionObserver(
        (entries) => {
          for (let i = 0; i < entries.length; i++) {
            const entry = entries[i];
            const el = entry.target;
            if (entry.isIntersecting) {
              visibleGyroCards.add(el);
            } else {
              visibleGyroCards.delete(el);
              const s = cardStates.get(el);
              if (s && s.isGyroActive) {
                resetCardTargets(s);
              }
            }
          }
        },
        { threshold: 0.15 }
      );

      trackedElements.forEach((el) => intersectionObserver.observe(el));
    }

    // Never auto-prompt iOS 13+ requestPermission on load; bind directly only where allowed.
    if (typeof window.DeviceOrientationEvent.requestPermission !== "function") {
      bindGyroListener();
    }
  }

  function setupObservers() {
    if ("MutationObserver" in window && document.body) {
      domObserver = new MutationObserver((mutations) => {
        for (let i = 0; i < mutations.length; i++) {
          const added = mutations[i].addedNodes;
          for (let j = 0; j < added.length; j++) {
            const node = added[j];
            if (node.nodeType === 1) {
              scanTree(node);
            }
          }
        }
      });
      domObserver.observe(document.body, { childList: true, subtree: true });

      bodyClassObserver = new MutationObserver(() => {
        if (isMotionDisabled()) {
          resetAll();
        }
      });
      bodyClassObserver.observe(document.body, {
        attributes: true,
        attributeFilter: ["class"],
      });
    }

    if (reducedMotionMql) {
      const onMotionChange = () => {
        if (isMotionDisabled()) {
          resetAll();
        }
      };
      if (typeof reducedMotionMql.addEventListener === "function") {
        reducedMotionMql.addEventListener("change", onMotionChange);
      } else if (typeof reducedMotionMql.addListener === "function") {
        reducedMotionMql.addListener(onMotionChange);
      }
    }

    document.addEventListener("visibilitychange", () => {
      if (document.hidden) {
        resetAll();
      }
    });

    window.addEventListener("dsa:theme-change", () => {
      // Glare layers adapt via CSS :root[data-theme]; clear stale frame state on theme swap.
      if (isMotionDisabled()) {
        resetAll();
      }
    });

    window.addEventListener("pagehide", resetAll);
  }

  function refresh() {
    if (!document.body) return;
    scanTree(document.body);
  }

  function init() {
    injectStyles();
    initGyro();
    refresh();
    setupObservers();
    if (isMotionDisabled()) {
      resetAll();
    }
  }

  window.DSA_TILT_FX = {
    refresh,
    resetAll,
    enableGyro,
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init, { once: true });
  } else {
    init();
  }
})();
