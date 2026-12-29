/**
 * =============================================================================
 * DsA Store // Module 16: Tactile Micro-Sound Synth & Mobile Haptics
 * - Pure Web Audio API synthesis (3 theme sound profiles, zero external files)
 * - Mobile haptics via guarded navigator.vibrate
 * - .btn-3d-tactile spring press feedback + header [data-sound-toggle]
 * - Muted by default, zero-warning lazy AudioContext, file:// & http:// safe
 * =============================================================================
 */

(() => {
  "use strict";

  const BASE = window.DSA_BASE || "";
  const STORAGE_KEY = "dsa_sound_enabled";
  const STYLE_ID = "dsa-sound-haptics-css";
  const COOLDOWN_MS = 32;

  const TAP_SELECTOR =
    ".btn-3d-tactile, .btn, .icon-action-btn, .mobile-nav-item, .mini-stat-pill, [data-sound-tap]";
  const SOFT_CARD_SELECTOR = ".cyber-card, .portal-banner";

  let soundEnabled = readStoredEnabled();
  let audioCtx = null;
  let noiseBuffer = null;
  let lastSoundTime = 0;
  let bootComplete = false;
  let userHasInteracted = false;
  const activePressed = new Set();

  window.DSA_SOUND_ENABLED = soundEnabled;

  function nowMs() {
    return typeof performance !== "undefined" && typeof performance.now === "function"
      ? performance.now()
      : Date.now();
  }

  function readStoredEnabled() {
    try {
      return window.localStorage.getItem(STORAGE_KEY) === "1";
    } catch (_) {
      return false;
    }
  }

  function writeStoredEnabled(enabled) {
    try {
      window.localStorage.setItem(STORAGE_KEY, enabled ? "1" : "0");
    } catch (_) {
      // Ignore storage restrictions in private browsing / sandboxed file:// views
    }
  }

  function getTheme() {
    const t = document.documentElement?.dataset?.theme || "obsidian";
    if (t === "washi" || t === "neomanga") return t;
    return "obsidian";
  }

  function isReducedMotion() {
    try {
      return Boolean(
        window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches
      );
    } catch (_) {
      return false;
    }
  }

  function isTouchOrCoarse() {
    try {
      return Boolean(
        (window.matchMedia && window.matchMedia("(pointer: coarse)").matches) ||
          (typeof navigator !== "undefined" && navigator.maxTouchPoints > 0) ||
          "ontouchstart" in window
      );
    } catch (_) {
      return false;
    }
  }

  function injectStyles() {
    if (document.getElementById(STYLE_ID)) return;
    const head = document.head || document.documentElement;
    if (!head) return;

    const style = document.createElement("style");
    style.id = STYLE_ID;
    style.textContent = `
/* DsA Tactile 3D Press & Sound Toggle (Module 16) */
.btn-3d-tactile {
  --dsa-lip-color: rgba(239, 68, 68, 0.45);
  transform-style: preserve-3d;
  transition:
    transform 0.28s cubic-bezier(0.34, 1.56, 0.64, 1),
    box-shadow 0.2s ease,
    border-color 0.2s ease;
  box-shadow:
    0 4px 0 var(--dsa-lip-color),
    0 10px 22px -6px rgba(0, 0, 0, 0.55);
}

.btn-3d-tactile.is-pressed,
.btn-3d-tactile:active {
  transform: translateY(2px) scale(0.975);
  box-shadow:
    0 1px 0 var(--dsa-lip-color),
    0 4px 10px -4px rgba(0, 0, 0, 0.48);
}

html[data-theme="washi"] .btn-3d-tactile {
  --dsa-lip-color: #141418;
  border: 2px solid #141418;
  box-shadow:
    0 3px 0 #141418,
    3px 3px 0 #141418;
}

html[data-theme="washi"] .btn-3d-tactile.is-pressed,
html[data-theme="washi"] .btn-3d-tactile:active {
  transform: translateY(2px) scale(0.975);
  box-shadow:
    0 1px 0 #141418,
    1px 1px 0 #141418;
}

html[data-theme="neomanga"] .btn-3d-tactile {
  --dsa-lip-color: #d91e36;
  box-shadow: 3px 3px 0 #d91e36;
}

html[data-theme="neomanga"] .btn-3d-tactile.is-pressed,
html[data-theme="neomanga"] .btn-3d-tactile:active {
  transform: translateY(2px) scale(0.975);
  box-shadow: 1px 1px 0 #d91e36;
}

/* Header Sound Toggle Button (reuses .icon-action-btn geometry) */
[data-sound-toggle] {
  font-size: 1rem;
  line-height: 1;
  user-select: none;
  -webkit-user-select: none;
}

[data-sound-toggle].is-sound-on {
  color: var(--accent-cyan, #00f2fe);
  border-color: var(--accent-cyan, #00f2fe);
  box-shadow: 0 0 14px -4px rgba(0, 242, 254, 0.45);
}

html[data-theme="washi"] [data-sound-toggle].is-sound-on {
  background: #fffdf8;
  color: #141418;
  border: 2px solid #d91e36;
  box-shadow: 2px 2px 0 #d91e36;
}

html[data-theme="neomanga"] [data-sound-toggle].is-sound-on {
  color: #f8f9fc;
  border: 2px solid #d91e36;
  box-shadow: 2px 2px 0 #d91e36;
}

@media (max-width: 900px) {
  [data-sound-toggle] {
    font-size: 0.92rem;
  }
}

/* fx-clean & Reduced Motion Safety */
body.fx-clean .btn-3d-tactile {
  transform-style: flat;
  transition: transform 0.12s ease, box-shadow 0.12s ease;
  box-shadow: 0 2px 0 var(--dsa-lip-color);
}

body.fx-clean .btn-3d-tactile.is-pressed,
body.fx-clean .btn-3d-tactile:active {
  transform: translateY(1px);
  box-shadow: 0 1px 0 var(--dsa-lip-color);
}

body.fx-clean [data-sound-toggle].is-sound-on {
  box-shadow: none;
}

@media (prefers-reduced-motion: reduce) {
  .btn-3d-tactile {
    transform-style: flat;
    transition: transform 0.08s ease, box-shadow 0.08s ease;
  }
  .btn-3d-tactile.is-pressed,
  .btn-3d-tactile:active {
    transform: translateY(1px);
  }
}
`;
    head.appendChild(style);
  }

  function ensureAudioContext(allowCreate) {
    if (audioCtx) {
      if (audioCtx.state === "suspended" && allowCreate) {
        try {
          audioCtx.resume().catch(() => {});
        } catch (_) {
          // Ignore resume failures
        }
      }
      return audioCtx;
    }

    if (!allowCreate) return null;

    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (typeof Ctx !== "function") return null;

    try {
      audioCtx = new Ctx();
      if (audioCtx.state === "suspended") {
        audioCtx.resume().catch(() => {});
      }
      return audioCtx;
    } catch (_) {
      audioCtx = null;
      return null;
    }
  }

  function getNoiseBuffer(ctx) {
    if (!ctx) return null;
    if (noiseBuffer && noiseBuffer.sampleRate === ctx.sampleRate) {
      return noiseBuffer;
    }
    try {
      const length = Math.max(1, Math.floor(ctx.sampleRate * 0.08));
      const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < length; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      noiseBuffer = buffer;
      return noiseBuffer;
    } catch (_) {
      return null;
    }
  }

  function scheduleTone(ctx, opts) {
    const startAt = ctx.currentTime + (opts.delay || 0);
    const dur = Math.max(0.012, opts.duration || 0.035);
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = opts.type || "sine";
    osc.frequency.setValueAtTime(Math.max(40, opts.freqStart || 440), startAt);
    if (opts.freqEnd && opts.freqEnd !== opts.freqStart) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, opts.freqEnd), startAt + dur);
    }

    const peak = Math.max(0.001, opts.gain || 0.04);
    gain.gain.setValueAtTime(0.0001, startAt);
    gain.gain.linearRampToValueAtTime(peak, startAt + Math.min(0.005, dur * 0.25));
    gain.gain.exponentialRampToValueAtTime(0.0001, startAt + dur);

    let tail = gain;
    if (opts.filterType) {
      const filter = ctx.createBiquadFilter();
      filter.type = opts.filterType;
      filter.frequency.setValueAtTime(opts.filterFreq || 1200, startAt);
      if (opts.filterQ) {
        filter.Q.setValueAtTime(opts.filterQ, startAt);
      }
      osc.connect(filter);
      filter.connect(gain);
    } else {
      osc.connect(gain);
    }

    tail.connect(ctx.destination);
    osc.start(startAt);
    osc.stop(startAt + dur + 0.012);
  }

  function scheduleNoise(ctx, opts) {
    const buf = getNoiseBuffer(ctx);
    if (!buf) return;

    const startAt = ctx.currentTime + (opts.delay || 0);
    const dur = Math.max(0.01, Math.min(0.075, opts.duration || 0.025));
    const src = ctx.createBufferSource();
    src.buffer = buf;

    const filter = ctx.createBiquadFilter();
    filter.type = opts.filterType || "bandpass";
    filter.frequency.setValueAtTime(opts.filterFreq || 1450, startAt);
    filter.Q.setValueAtTime(opts.filterQ || 1.8, startAt);

    const gain = ctx.createGain();
    const peak = Math.max(0.001, opts.gain || 0.05);
    gain.gain.setValueAtTime(0.0001, startAt);
    gain.gain.linearRampToValueAtTime(peak, startAt + 0.003);
    gain.gain.exponentialRampToValueAtTime(0.0001, startAt + dur);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);

    src.start(startAt);
    src.stop(startAt + dur + 0.005);
  }

  function playObsidian(ctx, mode) {
    if (mode === "soft") {
      scheduleTone(ctx, {
        type: "sine",
        freqStart: 520,
        freqEnd: 640,
        duration: 0.026,
        gain: 0.025,
      });
      return;
    }

    if (mode === "confirm") {
      scheduleTone(ctx, {
        type: "triangle",
        freqStart: 660,
        freqEnd: 740,
        duration: 0.035,
        gain: 0.048,
        filterType: "highpass",
        filterFreq: 300,
      });
      scheduleTone(ctx, {
        type: "sine",
        freqStart: 990,
        freqEnd: 1120,
        delay: 0.038,
        duration: 0.055,
        gain: 0.045,
      });
      return;
    }

    // tap: dual-osc Cyber-Blip
    scheduleTone(ctx, {
      type: "triangle",
      freqStart: 780,
      freqEnd: 1240,
      duration: 0.042,
      gain: 0.042,
      filterType: "highpass",
      filterFreq: 320,
    });
    scheduleTone(ctx, {
      type: "sine",
      freqStart: 780,
      freqEnd: 1240,
      duration: 0.042,
      gain: 0.028,
      filterType: "highpass",
      filterFreq: 320,
    });
  }

  function playWashi(ctx, mode) {
    if (mode === "soft") {
      scheduleNoise(ctx, {
        filterType: "bandpass",
        filterFreq: 1250,
        filterQ: 1.5,
        duration: 0.024,
        gain: 0.03,
      });
      return;
    }

    if (mode === "confirm") {
      // Double wood-block tap + gentle brush texture
      scheduleTone(ctx, {
        type: "sine",
        freqStart: 240,
        freqEnd: 170,
        duration: 0.042,
        gain: 0.055,
      });
      scheduleNoise(ctx, {
        filterType: "bandpass",
        filterFreq: 1400,
        filterQ: 1.8,
        duration: 0.024,
        gain: 0.038,
      });
      scheduleTone(ctx, {
        type: "sine",
        freqStart: 320,
        freqEnd: 230,
        delay: 0.042,
        duration: 0.048,
        gain: 0.055,
      });
      return;
    }

    // tap: Paper / Sumi-e brush tap
    scheduleNoise(ctx, {
      filterType: "bandpass",
      filterFreq: 1450,
      filterQ: 1.8,
      duration: 0.032,
      gain: 0.07,
    });
    scheduleTone(ctx, {
      type: "sine",
      freqStart: 195,
      freqEnd: 108,
      duration: 0.048,
      gain: 0.055,
    });
  }

  function playNeomanga(ctx, mode) {
    if (mode === "soft") {
      scheduleTone(ctx, {
        type: "triangle",
        freqStart: 920,
        freqEnd: 480,
        duration: 0.018,
        gain: 0.022,
        filterType: "lowpass",
        filterFreq: 2400,
      });
      return;
    }

    if (mode === "confirm") {
      scheduleTone(ctx, {
        type: "triangle",
        freqStart: 880,
        freqEnd: 940,
        duration: 0.028,
        gain: 0.045,
        filterType: "lowpass",
        filterFreq: 3000,
      });
      scheduleTone(ctx, {
        type: "triangle",
        freqStart: 1320,
        freqEnd: 1360,
        delay: 0.032,
        duration: 0.045,
        gain: 0.045,
        filterType: "lowpass",
        filterFreq: 3200,
      });
      return;
    }

    // tap: Comic Snap / Ink Click
    scheduleTone(ctx, {
      type: "square",
      freqStart: 1250,
      freqEnd: 310,
      duration: 0.026,
      gain: 0.045,
      filterType: "lowpass",
      filterFreq: 2600,
    });
    scheduleNoise(ctx, {
      filterType: "bandpass",
      filterFreq: 2400,
      filterQ: 1.4,
      duration: 0.018,
      gain: 0.042,
    });
  }

  function normalizeKind(kind) {
    if (kind === "hover" || kind === "soft") return "soft";
    if (kind === "confirm" || kind === "toggle") return "confirm";
    return "tap";
  }

  function play(kind = "tap", options = {}) {
    if (!soundEnabled && !options.force) return false;
    if (!userHasInteracted && !options.fromGesture) return false;

    const now = nowMs();
    if (!options.force && now - lastSoundTime < COOLDOWN_MS) {
      return false;
    }

    const ctx = ensureAudioContext(Boolean(options.fromGesture || options.force));
    if (!ctx) return false;

    lastSoundTime = now;
    const mode = normalizeKind(kind);
    const theme = getTheme();

    try {
      if (theme === "washi") {
        playWashi(ctx, mode);
      } else if (theme === "neomanga") {
        playNeomanga(ctx, mode);
      } else {
        playObsidian(ctx, mode);
      }
      return true;
    } catch (_) {
      return false;
    }
  }

  function vibrate(pattern = 10) {
    if (isReducedMotion() || !isTouchOrCoarse()) return false;
    if (typeof navigator === "undefined" || typeof navigator.vibrate !== "function") {
      return false;
    }
    if (navigator.userActivation && !navigator.userActivation.hasBeenActive) {
      return false;
    }
    try {
      return Boolean(navigator.vibrate(pattern));
    } catch (_) {
      return false;
    }
  }

  function updateToggleUI() {
    const buttons = document.querySelectorAll("[data-sound-toggle]");
    buttons.forEach((btn) => {
      btn.textContent = soundEnabled ? "🔊" : "🔇";
      btn.classList.toggle("is-sound-on", soundEnabled);
      btn.setAttribute("aria-pressed", soundEnabled ? "true" : "false");
      const label = soundEnabled
        ? "Звук інтерфейсу DsA: увімк (натисніть, щоб вимкнути)"
        : "Звук інтерфейсу DsA: вимк (натисніть, щоб увімкнути)";
      btn.setAttribute("title", label);
      btn.setAttribute("aria-label", label);
    });
  }

  function setEnabled(nextState, options = {}) {
    const enabled = Boolean(nextState);
    const changed = enabled !== soundEnabled;
    soundEnabled = enabled;
    window.DSA_SOUND_ENABLED = soundEnabled;
    writeStoredEnabled(soundEnabled);
    updateToggleUI();

    if (options.fromGesture) {
      userHasInteracted = true;
      if (soundEnabled) {
        play("confirm", { force: true, fromGesture: true });
        vibrate([10, 22, 12]);
      } else {
        vibrate(10);
      }
    }

    if (changed || options.emit) {
      window.dispatchEvent(
        new CustomEvent("dsa:sound-change", {
          detail: { enabled: soundEnabled, source: "16-sound-haptics" },
        })
      );
    }

    return soundEnabled;
  }

  function toggle(options = {}) {
    return setEnabled(!soundEnabled, options);
  }

  function mountHeaderToggle() {
    const headerActions = document.querySelector(".site-header .header-actions, .header-actions");
    if (!headerActions) return;

    const existing = headerActions.querySelector("[data-sound-toggle]");
    if (existing) {
      if (!existing.dataset.dsaSoundWired) {
        existing.dataset.dsaSoundWired = "1";
        existing.addEventListener("click", () => {
          toggle({ fromGesture: true, emit: true });
        });
      }
      updateToggleUI();
      return;
    }

    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "icon-action-btn";
    btn.setAttribute("data-sound-toggle", "");
    btn.dataset.dsaSoundWired = "1";

    btn.addEventListener("click", () => {
      toggle({ fromGesture: true, emit: true });
    });

    const authSlot = headerActions.querySelector("[data-auth-slot]");
    if (authSlot && authSlot.parentNode === headerActions) {
      headerActions.insertBefore(btn, authSlot);
    } else {
      headerActions.appendChild(btn);
    }

    updateToggleUI();
  }

  function clearPressed(target) {
    if (target) {
      target.classList.remove("is-pressed");
      activePressed.delete(target);
      return;
    }
    activePressed.forEach((el) => el.classList.remove("is-pressed"));
    activePressed.clear();
  }

  function isInteractiveCard(card) {
    if (!card) return false;
    if (card.matches("a, button, [data-tilt], [role='button']")) return true;
    return Boolean(card.closest("a, button"));
  }

  function bindDelegatedListeners() {
    if (document.documentElement.dataset.dsaSoundDelegated === "1") return;
    document.documentElement.dataset.dsaSoundDelegated = "1";

    document.addEventListener(
      "pointerdown",
      (e) => {
        if (e.button !== undefined && e.button !== 0 && e.pointerType === "mouse") return;
        userHasInteracted = true;

        const target = e.target;
        if (!(target instanceof Element)) return;

        // Sound toggle handles its own confirm/off feedback on click
        if (target.closest("[data-sound-toggle]")) return;

        const tactileEl = target.closest(".btn-3d-tactile");
        if (tactileEl) {
          tactileEl.classList.add("is-pressed");
          activePressed.add(tactileEl);
          tactileEl.addEventListener(
            "pointerleave",
            () => clearPressed(tactileEl),
            { once: true, passive: true }
          );
        }

        const tapEl = target.closest(TAP_SELECTOR);
        if (tapEl) {
          vibrate(10);
          play("tap", { fromGesture: true });
          return;
        }

        const cardEl = target.closest(SOFT_CARD_SELECTOR);
        if (cardEl && isInteractiveCard(cardEl)) {
          play("soft", { fromGesture: true });
        }
      },
      { passive: true }
    );

    window.addEventListener("pointerup", () => clearPressed(), { passive: true });
    window.addEventListener("pointercancel", () => clearPressed(), { passive: true });
    window.addEventListener("blur", () => clearPressed(), { passive: true });
  }

  function bindCustomEvents() {
    if (document.documentElement.dataset.dsaSoundEvents === "1") return;
    document.documentElement.dataset.dsaSoundEvents = "1";

    window.addEventListener("dsa:sound-change", (e) => {
      if (e?.detail?.source === "16-sound-haptics") return;
      if (typeof e?.detail?.enabled === "boolean") {
        soundEnabled = e.detail.enabled;
        window.DSA_SOUND_ENABLED = soundEnabled;
        writeStoredEnabled(soundEnabled);
        updateToggleUI();
      }
    });

    window.addEventListener("dsa:theme-change", (e) => {
      updateToggleUI();
      if (!bootComplete || !userHasInteracted || e?.detail?.silent) return;
      play("confirm", { fromGesture: true });
    });

    window.addEventListener("dsa:banners-shuffle", () => {
      if (!bootComplete) return;
      vibrate([10, 22, 12]);
      if (userHasInteracted) play("confirm", { fromGesture: true });
    });

    window.addEventListener("dsa:bg-change", () => {
      if (!bootComplete || !userHasInteracted) return;
      vibrate(10);
      play("confirm", { fromGesture: true });
    });

    window.addEventListener("dsa:age-change", () => {
      if (!bootComplete || !userHasInteracted) return;
      vibrate(10);
      play("confirm", { fromGesture: true });
    });

    window.addEventListener("dsa:vex-react", () => {
      if (!bootComplete || !userHasInteracted) return;
      vibrate(10);
      play("soft", { fromGesture: true });
    });
  }

  function exposeApi() {
    window.DSA_SOUND = {
      base: BASE,
      play: (kind) => play(kind, { fromGesture: userHasInteracted }),
      vibrate,
      isEnabled: () => soundEnabled,
      setEnabled: (val) => setEnabled(val, { fromGesture: userHasInteracted, emit: true }),
      toggle: () => toggle({ fromGesture: userHasInteracted, emit: true }),
    };
  }

  function init() {
    injectStyles();
    mountHeaderToggle();
    bindDelegatedListeners();
    bindCustomEvents();
    exposeApi();
    // Defer bootComplete one micro-tick so synchronous init events don't trigger sounds on page load
    setTimeout(() => {
      bootComplete = true;
    }, 0);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init, { once: true });
  } else {
    init();
  }
})();
