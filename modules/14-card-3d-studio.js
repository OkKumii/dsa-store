/**
 * =============================================================================
 * DsA Store // Module 14: Interactive 3D Metallic Business Card Studio (12 Skins)
 * - Upgrades existing .card-3d-wrap (#card-3d-scene) on about/index.html in place
 * - Exposes window.DSA_MOUNT_3D_CARD(container, opts) + [data-card-3d-mount] auto-mount
 * - Full 360° pointer drag + inertia + metallic Z-edge thickness + holo foil sheen
 * - 12 NB3 double-sided card skins from window.DSA_MASTER_ASSETS.cards_12
 * - Harmonized across obsidian / washi / neomanga themes, fx-clean & 390px mobile
 * =============================================================================
 */
(() => {
  "use strict";

  const STYLE_ID = "dsa-card3d-studio-css";

  const THEME_SKIN_MAP = {
    obsidian: "05_Neon_Cyberpunk",
    washi: "04_Sumie_Watercolor",
    neomanga: "02_Manga_BW",
  };

  const instances = new Set();
  let lastObservedTheme = null;
  let themeObserverBound = false;

  const getBase = () => (typeof window.DSA_BASE === "string" ? window.DSA_BASE : "");

  const assetUrl = (relPath) => {
    if (!relPath) return "";
    if (/^(https?:|data:|blob:|\/)/i.test(relPath)) return relPath;
    const base = getBase();
    if (base && relPath.startsWith(base)) return relPath;
    return base + relPath;
  };

  const getSkins = () => {
    const list = window.DSA_MASTER_ASSETS?.cards_12;
    return Array.isArray(list) ? list : [];
  };

  const getCurrentTheme = () => {
    const t = document.documentElement?.dataset?.theme || "obsidian";
    return THEME_SKIN_MAP[t] ? t : "obsidian";
  };

  const isFxClean = () =>
    Boolean(
      document.body?.classList.contains("fx-clean") ||
        window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
    );

  const parseSkinMeta = (skin) => {
    if (!skin) return { num: "00", name: "Original" };
    const raw = String(skin.label || skin.id || "").replace(/_/g, " ").trim();
    const match = raw.match(/^(\d{2})\s+(.+)$/);
    if (match) return { num: match[1], name: match[2] };
    return { num: "★", name: raw || "Card" };
  };

  function injectStyles() {
    if (document.getElementById(STYLE_ID)) return;
    const style = document.createElement("style");
    style.id = STYLE_ID;
    style.textContent = `
/* === DsA 3D Metallic Business Card Studio (Module 14) === */
.dsa-studio-wrap {
  width: 100%;
  max-width: 580px;
  min-width: 0;
  margin-inline: auto;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
}

.dsa-studio-wrap.is-compact {
  max-width: 400px;
  gap: 10px;
}

.dsa-studio-scene {
  position: relative;
  width: 100%;
  max-width: 560px;
  aspect-ratio: 1171 / 689;
  perspective: 1320px;
  cursor: grab;
  touch-action: none;
  user-select: none;
  -webkit-user-select: none;
  outline: none;
  --sx: 50%;
  --sy: 50%;
  --tilt-angle: 128deg;
  --sheen-op: 0;
  --edge-glint: 0.45;
}

.dsa-studio-scene:focus-visible {
  box-shadow: 0 0 0 3px var(--accent-cyan, #00f2fe);
  border-radius: var(--radius-lg, 22px);
}

.dsa-studio-scene.is-dragging {
  cursor: grabbing;
}

.dsa-studio-scene .card-3d-inner {
  position: relative;
  width: 100%;
  height: 100%;
  transform-style: preserve-3d;
  will-change: transform;
}

/* Physical 3D metallic edge slices */
.card-3d-edge-layer {
  position: absolute;
  inset: 0;
  border-radius: var(--radius-lg, 22px);
  pointer-events: none;
  background: linear-gradient(
    var(--tilt-angle, 128deg),
    rgba(28, 30, 42, 0.96) 0%,
    rgba(130, 140, 168, 0.95) 24%,
    rgba(24, 26, 36, 0.98) 48%,
    rgba(239, 68, 68, 0.72) 68%,
    rgba(180, 190, 215, 0.92) 86%,
    rgba(20, 22, 30, 0.98) 100%
  );
  border: 1px solid rgba(255, 255, 255, 0.24);
  box-shadow: inset 0 0 0 1px rgba(0, 0, 0, 0.55);
}

.dsa-studio-scene .card-3d-face {
  position: absolute;
  inset: 0;
  border-radius: var(--radius-lg, 22px);
  overflow: hidden;
  backface-visibility: hidden;
  -webkit-backface-visibility: hidden;
  border: 1px solid var(--border-crimson, rgba(239, 68, 68, 0.52));
  box-shadow:
    0 22px 48px rgba(0, 0, 0, 0.65),
    0 0 28px -10px var(--accent-red-glow, rgba(239, 68, 68, 0.45));
}

.dsa-studio-wrap .dsa-p20-card-pill {
  display: none !important;
}

.dsa-studio-scene .card-3d-front {
  transform: translateZ(4px);
  background: #0c0c14;
}

.dsa-studio-scene .card-3d-back {
  transform: rotateY(180deg) translateZ(4px);
  background: #0b0b12;
}

.dsa-studio-scene.has-back-art .card-3d-back {
  padding: 0;
  display: block;
}

.dsa-studio-scene .card-photo {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
  pointer-events: none;
  transition: opacity 0.22s ease;
}

.dsa-studio-scene.is-swapping .card-photo {
  opacity: 0.72;
}

/* Holographic metallic foil sheen + edge specular glint */
.card-holo-sheen {
  position: absolute;
  inset: 0;
  pointer-events: none;
  z-index: 2;
  opacity: var(--sheen-op, 0);
  transition: opacity 0.24s ease;
  mix-blend-mode: color-dodge;
  background:
    radial-gradient(
      circle 220px at var(--sx, 50%) var(--sy, 50%),
      rgba(255, 255, 255, 0.42) 0%,
      rgba(0, 242, 254, 0.24) 32%,
      rgba(239, 68, 68, 0.2) 60%,
      transparent 78%
    ),
    repeating-linear-gradient(
      var(--tilt-angle, 128deg),
      rgba(255, 255, 255, 0.04) 0px,
      rgba(0, 242, 254, 0.14) 14px,
      rgba(255, 42, 85, 0.14) 28px,
      rgba(255, 255, 255, 0.04) 42px
    );
}

.card-edge-glint {
  position: absolute;
  inset: 0;
  border-radius: inherit;
  pointer-events: none;
  z-index: 3;
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.34),
    inset 0 -1px 0 rgba(255, 255, 255, 0.12),
    inset 0 0 18px rgba(0, 242, 254, 0.1);
}

/* Corner hint pill on front */
.card-studio-hint {
  position: absolute;
  right: 10px;
  bottom: 10px;
  z-index: 4;
  padding: 4px 9px;
  border-radius: var(--radius-pill, 999px);
  background: rgba(6, 7, 13, 0.78);
  backdrop-filter: blur(8px);
  -webkit-backdrop-filter: blur(8px);
  border: 1px solid rgba(255, 255, 255, 0.2);
  color: #f8f9fc;
  font-family: var(--font-mono, monospace);
  font-size: 0.64rem;
  font-weight: 700;
  letter-spacing: 0.04em;
  display: inline-flex;
  align-items: center;
  gap: 5px;
  pointer-events: none;
}

/* Back-face floating contacts toggle & drawer */
.card-back-quickbar {
  position: absolute;
  inset: 0;
  z-index: 4;
  pointer-events: none;
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
}

.card-back-toggle-btn {
  position: absolute;
  right: 10px;
  bottom: 10px;
  z-index: 6;
  pointer-events: auto;
  appearance: none;
  border: 1px solid rgba(255, 255, 255, 0.28);
  background: rgba(8, 9, 16, 0.84);
  backdrop-filter: blur(10px);
  -webkit-backdrop-filter: blur(10px);
  color: #f8f9fc;
  font-family: var(--font-mono, monospace);
  font-size: 0.68rem;
  font-weight: 700;
  padding: 6px 11px;
  border-radius: var(--radius-pill, 999px);
  display: inline-flex;
  align-items: center;
  gap: 6px;
  cursor: pointer;
  transition: transform 0.18s ease, border-color 0.18s ease, background 0.18s ease;
}

.card-back-toggle-btn:hover {
  transform: translateY(-1px);
  border-color: var(--accent-cyan, #00f2fe);
}

.card-back-drawer {
  pointer-events: auto;
  width: 100%;
  height: 100%;
  padding: 16px 18px 44px;
  background: linear-gradient(155deg, rgba(11, 12, 20, 0.94), rgba(6, 7, 13, 0.97));
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  opacity: 0;
  transform: translateY(10px);
  visibility: hidden;
  transition: opacity 0.22s ease, transform 0.22s ease, visibility 0.22s ease;
  overflow-y: auto;
}

.card-back-quickbar.is-open .card-back-drawer,
.dsa-studio-scene:not(.has-back-art) .card-back-drawer {
  opacity: 1;
  transform: translateY(0);
  visibility: visible;
}

.dsa-studio-scene:not(.has-back-art) .card-back-toggle-btn {
  display: none;
}

/* Studio Toolbar */
.card-studio-toolbar {
  width: 100%;
  max-width: 460px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 8px;
}

.card-studio-actions {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  flex-wrap: wrap;
}

.card-skin-active {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 5px 10px;
  border-radius: var(--radius-pill, 999px);
  background: var(--bg-surface, #13131e);
  border: 1px solid var(--border-strong, rgba(255, 255, 255, 0.18));
  color: var(--text-primary, #f8f9fc);
  font-family: var(--font-mono, monospace);
  font-size: 0.72rem;
  font-weight: 700;
  max-width: 100%;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.card-skin-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: var(--accent-red, #ef4444);
  box-shadow: 0 0 8px var(--accent-red-glow, rgba(239, 68, 68, 0.5));
  flex-shrink: 0;
}

.card-tool-btn {
  appearance: none;
  border: 1px solid var(--border-strong, rgba(255, 255, 255, 0.18));
  background: var(--bg-surface, #13131e);
  color: var(--text-secondary, #c2c6d9);
  border-radius: var(--radius-pill, 999px);
  padding: 6px 11px;
  min-height: 34px;
  font-family: var(--font-mono, monospace);
  font-size: 0.72rem;
  font-weight: 700;
  display: inline-flex;
  align-items: center;
  gap: 5px;
  cursor: pointer;
  transition: border-color 0.2s ease, color 0.2s ease, background 0.2s ease, transform 0.2s ease;
}

.card-tool-btn:hover {
  border-color: var(--accent-cyan, #00f2fe);
  color: var(--text-primary, #f8f9fc);
}

.card-tool-btn.is-active {
  background: var(--accent-red-soft, rgba(239, 68, 68, 0.16));
  border-color: var(--accent-red, #ef4444);
  color: var(--text-primary, #f8f9fc);
}

/* 12-Skin Strip */
.card-skin-strip {
  width: 100%;
  max-width: 460px;
  min-width: 0;
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 7px;
}

.dsa-studio-wrap.is-compact .card-skin-strip {
  display: flex;
  overflow-x: auto;
  scroll-snap-type: x proximity;
  -webkit-overflow-scrolling: touch;
  padding: 2px 2px 8px;
  scrollbar-width: thin;
}

.card-skin-pill {
  appearance: none;
  min-width: 0;
  min-height: 44px;
  padding: 4px;
  border-radius: var(--radius-sm, 10px);
  border: 1px solid var(--border-subtle, rgba(255, 255, 255, 0.12));
  background: var(--bg-surface, #13131e);
  color: var(--text-secondary, #c2c6d9);
  display: flex;
  flex-direction: column;
  align-items: stretch;
  gap: 4px;
  cursor: pointer;
  text-align: left;
  transition: transform 0.18s ease, border-color 0.18s ease, box-shadow 0.18s ease, color 0.18s ease;
}

.dsa-studio-wrap.is-compact .card-skin-pill {
  flex: 0 0 102px;
  scroll-snap-align: start;
}

.card-skin-pill:hover {
  transform: translateY(-2px);
  border-color: var(--accent-cyan, #00f2fe);
  color: var(--text-primary, #f8f9fc);
}

.card-skin-pill.is-active {
  border-color: var(--accent-red, #ef4444);
  background: var(--accent-red-soft, rgba(239, 68, 68, 0.15));
  color: var(--text-primary, #f8f9fc);
  box-shadow: 0 0 16px -4px var(--accent-red-glow, rgba(239, 68, 68, 0.5));
}

.card-skin-thumb {
  width: 100%;
  aspect-ratio: 16 / 9;
  border-radius: 6px;
  overflow: hidden;
  background: #08080e;
}

.card-skin-thumb img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.card-skin-name {
  font-family: var(--font-mono, monospace);
  font-size: 0.63rem;
  font-weight: 700;
  line-height: 1.15;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  padding-inline: 2px;
}

/* === Theme: Washi Sumi-e === */
html[data-theme="washi"] .card-3d-edge-layer {
  background: linear-gradient(
    var(--tilt-angle, 128deg),
    #4d3b27 0%,
    #d6bc93 26%,
    #241c14 52%,
    #d91e36 74%,
    #e5cfab 90%,
    #2e2418 100%
  );
  border-color: rgba(20, 20, 24, 0.55);
}

html[data-theme="washi"] .dsa-studio-scene .card-3d-face {
  border: 2px solid #141418;
  box-shadow:
    0 18px 38px rgba(20, 20, 24, 0.22),
    0 0 0 1px rgba(217, 30, 54, 0.24);
}

html[data-theme="washi"] .card-holo-sheen {
  mix-blend-mode: overlay;
  background:
    radial-gradient(
      circle 220px at var(--sx, 50%) var(--sy, 50%),
      rgba(255, 248, 224, 0.55) 0%,
      rgba(217, 30, 54, 0.22) 38%,
      rgba(196, 154, 72, 0.22) 64%,
      transparent 80%
    );
}

html[data-theme="washi"] .card-skin-active,
html[data-theme="washi"] .card-tool-btn,
html[data-theme="washi"] .card-skin-pill {
  background: #f4efe6;
  border-color: rgba(20, 20, 24, 0.28);
  color: #141418;
}

html[data-theme="washi"] .card-tool-btn.is-active,
html[data-theme="washi"] .card-skin-pill.is-active {
  background: rgba(217, 30, 54, 0.12);
  border-color: #d91e36;
  color: #141418;
  box-shadow: 0 3px 0 #141418;
}

html[data-theme="washi"] .card-skin-dot {
  background: #d91e36;
}

/* === Theme: Neo-Manga Mix === */
html[data-theme="neomanga"] .card-3d-edge-layer {
  background: linear-gradient(
    var(--tilt-angle, 128deg),
    #141418 0%,
    #f1f5f9 25%,
    #141418 50%,
    #d91e36 75%,
    #ffffff 92%,
    #141418 100%
  );
  border-color: #141418;
}

html[data-theme="neomanga"] .dsa-studio-scene .card-3d-face {
  border: 2px solid #d91e36;
  box-shadow:
    6px 6px 0 #d91e36,
    0 18px 38px rgba(0, 0, 0, 0.52);
}

html[data-theme="neomanga"] .card-skin-pill.is-active,
html[data-theme="neomanga"] .card-tool-btn.is-active {
  border-color: #d91e36;
  box-shadow: 3px 3px 0 #d91e36;
}

/* === Clean FX / Reduced Motion === */
body.fx-clean .card-holo-sheen,
body.fx-clean .card-edge-glint {
  opacity: 0 !important;
  display: none !important;
}

body.fx-clean .dsa-studio-scene .card-3d-face {
  box-shadow: 0 10px 24px rgba(0, 0, 0, 0.35);
}

@media (prefers-reduced-motion: reduce) {
  .card-holo-sheen {
    display: none !important;
  }
}

/* === Mobile 390px Responsive Safety === */
@media (max-width: 640px) {
  .dsa-studio-scene {
    min-height: 210px;
  }
  .card-skin-strip {
    display: flex;
    overflow-x: auto;
    scroll-snap-type: x proximity;
    -webkit-overflow-scrolling: touch;
    padding: 2px 2px 8px;
    scrollbar-width: thin;
  }
  .card-skin-pill {
    flex: 0 0 102px;
    scroll-snap-align: start;
  }
  .card-studio-toolbar {
    gap: 6px;
  }
  .card-back-drawer {
    padding: 12px 14px 40px;
  }
}
`;
    document.head.appendChild(style);
  }

  function buildMarkup(opts = {}) {
    const compact = Boolean(opts.compact);
    const wrap = document.createElement("div");
    wrap.className = "card-3d-wrap dsa-studio-wrap" + (compact ? " is-compact" : "");

    wrap.innerHTML = `
      <div class="card-3d-scene dsa-studio-scene" title="Потягни для 360° або натисни, щоб перевернути">
        <div class="card-3d-inner">
          <div class="card-3d-face card-3d-front">
            <img src="" alt="Лицьова сторона візитки D&amp;A" class="card-photo" data-card-front>
          </div>
          <div class="card-3d-face card-3d-back">
            <div class="card-back-head">
              <img src="${assetUrl("vex_logo_stylized.png")}" alt="DsA" class="card-back-logo">
              <div>
                <strong>D&amp;A STORE &amp; WORKSHOP</strong>
                <span>Аніме Магазин-Майстерня · Київ</span>
              </div>
            </div>
            <div class="card-back-links">
              <a href="https://maps.app.goo.gl/UPBz8SkFmiz5KwFD9" target="_blank" rel="noopener"><i class="fas fa-location-dot"></i> «Даринок», вул. Я. Гніздовського, 1а</a>
              <a href="https://t.me/magazindsa" target="_blank" rel="noopener"><i class="fab fa-telegram-plane"></i> Замовлення: @magazindsa</a>
              <a href="https://t.me/VEX_dsa_bot" target="_blank" rel="noopener"><i class="fas fa-robot"></i> Цифровий гід: @VEX_dsa_bot</a>
              <a href="https://t.me/+-6z7kCOwj_9iZGMy" target="_blank" rel="noopener"><i class="fas fa-users"></i> Чат спільноти DsA</a>
              <a href="https://instagram.com/magazindsa2" target="_blank" rel="noopener"><i class="fab fa-instagram"></i> Instagram: @magazindsa2</a>
            </div>
          </div>
        </div>
      </div>
      <button type="button" class="btn btn-cyber btn-sm card-flip-btn">
        <i class="fas fa-rotate"></i> <span class="card-flip-label">Перевернути 3D-візитку</span>
      </button>
    `;
    return wrap;
  }

  function enhanceCardDOM(wrap, opts = {}) {
    const scene = wrap.querySelector("#card-3d-scene, .card-3d-scene");
    const inner = wrap.querySelector("#card-3d-inner, .card-3d-inner");
    const frontFace = wrap.querySelector(".card-3d-front");
    const backFace = wrap.querySelector(".card-3d-back");
    if (!scene || !inner || !frontFace || !backFace) return null;

    wrap.classList.add("dsa-studio-wrap");
    if (opts.compact) wrap.classList.add("is-compact");
    wrap.querySelectorAll(".dsa-p20-card-pill").forEach((el) => el.remove());
    scene.classList.add("dsa-studio-scene");
    scene.setAttribute("tabindex", "0");
    scene.setAttribute("role", "region");
    scene.setAttribute("aria-label", "Інтерактивна 3D-візитка D&A Store");

    // 1. Physical Z-thickness metallic slices
    if (!inner.querySelector(".card-3d-edge-layer")) {
      const depths = [-2.8, -1.4, 0, 1.4, 2.8];
      const frag = document.createDocumentFragment();
      depths.forEach((z) => {
        const slice = document.createElement("div");
        slice.className = "card-3d-edge-layer";
        slice.setAttribute("aria-hidden", "true");
        slice.style.transform = `translateZ(${z}px)`;
        frag.appendChild(slice);
      });
      inner.insertBefore(frag, frontFace);
    }

    // 2. Front face img + holo sheen + edge glint + drag hint
    let frontImg = frontFace.querySelector("img[data-card-front], img.card-photo");
    if (!frontImg) {
      frontImg = document.createElement("img");
      frontImg.className = "card-photo";
      frontImg.alt = "Лицьова сторона візитки D&A";
      frontFace.prepend(frontImg);
    }
    frontImg.setAttribute("data-card-front", "");
    const fallbackFrontSrc = frontImg.getAttribute("src") || assetUrl("logo_business_card_dsa.jpg");

    if (!frontFace.querySelector(".card-holo-sheen")) {
      const sheen = document.createElement("div");
      sheen.className = "card-holo-sheen";
      sheen.setAttribute("aria-hidden", "true");
      frontFace.appendChild(sheen);
    }
    if (!frontFace.querySelector(".card-edge-glint")) {
      const glint = document.createElement("div");
      glint.className = "card-edge-glint";
      glint.setAttribute("aria-hidden", "true");
      frontFace.appendChild(glint);
    }
    if (!frontFace.querySelector(".card-studio-hint")) {
      const hint = document.createElement("span");
      hint.className = "card-studio-hint";
      hint.setAttribute("aria-hidden", "true");
      hint.innerHTML = `<i class="fas fa-cube"></i> 360° DRAG · TAP`;
      frontFace.appendChild(hint);
    }

    // 3. Back face artwork + frosted quickbar preserving clickable links
    let backImg = backFace.querySelector("img[data-card-back]");
    if (!backImg) {
      // Wrap existing back HTML content inside a slide-up drawer so 2-sided art shines unobstructed
      const quickbar = document.createElement("div");
      quickbar.className = "card-back-quickbar";

      const drawer = document.createElement("div");
      drawer.className = "card-back-drawer";
      while (backFace.firstChild) {
        drawer.appendChild(backFace.firstChild);
      }

      const toggleBtn = document.createElement("button");
      toggleBtn.type = "button";
      toggleBtn.className = "card-back-toggle-btn";
      toggleBtn.setAttribute("data-card-action", "toggle-links");
      toggleBtn.setAttribute("aria-expanded", "false");
      toggleBtn.innerHTML = `<i class="fas fa-address-card"></i> <span>Контакти</span>`;

      quickbar.appendChild(drawer);
      quickbar.appendChild(toggleBtn);

      backImg = document.createElement("img");
      backImg.className = "card-photo card-photo-back";
      backImg.alt = "Зворотна сторона візитки D&A";
      backImg.setAttribute("data-card-back", "");

      backFace.appendChild(backImg);
      backFace.appendChild(quickbar);
    }

    if (!backFace.querySelector(".card-holo-sheen")) {
      const sheenBack = document.createElement("div");
      sheenBack.className = "card-holo-sheen";
      sheenBack.setAttribute("aria-hidden", "true");
      backFace.appendChild(sheenBack);
    }
    if (!backFace.querySelector(".card-edge-glint")) {
      const glintBack = document.createElement("div");
      glintBack.className = "card-edge-glint";
      glintBack.setAttribute("aria-hidden", "true");
      backFace.appendChild(glintBack);
    }

    // 4. Toolbar (reuse existing #flip-card-btn if present)
    let flipBtn = wrap.querySelector("#flip-card-btn, .card-flip-btn");
    let flipLabel = wrap.querySelector("#flip-card-label, .card-flip-label");
    let toolbar = wrap.querySelector(".card-studio-toolbar");

    if (!toolbar) {
      toolbar = document.createElement("div");
      toolbar.className = "card-studio-toolbar";

      const leftGroup = document.createElement("div");
      leftGroup.className = "card-studio-actions";

      if (flipBtn) {
        flipBtn.classList.add("card-flip-btn");
        leftGroup.appendChild(flipBtn);
      } else {
        flipBtn = document.createElement("button");
        flipBtn.type = "button";
        flipBtn.className = "btn btn-cyber btn-sm card-flip-btn";
        flipBtn.innerHTML = `<i class="fas fa-rotate"></i> <span class="card-flip-label">Перевернути 3D-візитку</span>`;
        leftGroup.appendChild(flipBtn);
      }
      if (!flipLabel) {
        flipLabel = flipBtn.querySelector("span") || flipBtn;
      }

      const spinBtn = document.createElement("button");
      spinBtn.type = "button";
      spinBtn.className = "card-tool-btn card-spin-btn";
      spinBtn.setAttribute("data-card-action", "toggle-spin");
      spinBtn.title = "Авто-обертання 360°";
      spinBtn.innerHTML = `<i class="fas fa-sync-alt"></i> <span>360°</span>`;

      const resetBtn = document.createElement("button");
      resetBtn.type = "button";
      resetBtn.className = "card-tool-btn card-reset-btn";
      resetBtn.setAttribute("data-card-action", "reset");
      resetBtn.title = "Скинути кут огляду";
      resetBtn.innerHTML = `<i class="fas fa-crosshairs"></i>`;

      if (!opts.compact) {
        leftGroup.appendChild(spinBtn);
      }
      leftGroup.appendChild(resetBtn);

      const skinBadge = document.createElement("div");
      skinBadge.className = "card-skin-active";
      skinBadge.innerHTML = `<span class="card-skin-dot" aria-hidden="true"></span><span class="card-skin-active-text">Original</span>`;

      toolbar.appendChild(leftGroup);
      if (!opts.compact) {
        toolbar.appendChild(skinBadge);
      }

      wrap.appendChild(toolbar);
    }

    // 5. 12-Skin Selector Strip
    const skins = getSkins();
    let strip = wrap.querySelector(".card-skin-strip");
    if (!strip && opts.showStrip !== false && skins.length > 0) {
      strip = document.createElement("div");
      strip.className = "card-skin-strip";
      strip.setAttribute("role", "listbox");
      strip.setAttribute("aria-label", "12 стилів 3D-візитки D&A");

      const frag = document.createDocumentFragment();
      skins.forEach((skin) => {
        const meta = parseSkinMeta(skin);
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "card-skin-pill";
        btn.setAttribute("role", "option");
        btn.setAttribute("aria-selected", "false");
        btn.dataset.skinId = skin.id;
        btn.title = `${meta.num} ${meta.name}`;
        btn.innerHTML = `
          <span class="card-skin-thumb">
            <img src="${assetUrl(skin.front)}" alt="${meta.name}" loading="lazy">
          </span>
          <span class="card-skin-name">${meta.num} ${meta.name}</span>
        `;
        frag.appendChild(btn);
      });
      strip.appendChild(frag);
      wrap.appendChild(strip);
    }

    return {
      wrap,
      scene,
      inner,
      frontImg,
      backImg,
      fallbackFrontSrc,
      flipBtn,
      flipLabel,
      spinBtn: wrap.querySelector(".card-spin-btn"),
      skinBadgeText: wrap.querySelector(".card-skin-active-text"),
      quickbar: wrap.querySelector(".card-back-quickbar"),
      toggleLinksBtn: wrap.querySelector(".card-back-toggle-btn"),
      strip,
      skins,
    };
  }

  function mount3DCard(containerOrSelector, opts = {}) {
    injectStyles();

    const container =
      typeof containerOrSelector === "string"
        ? document.querySelector(containerOrSelector)
        : containerOrSelector;
    if (!container) return null;

    // Prevent double-mount on the same wrap
    if (container.dataset.dsaStudioMounted === "1") {
      for (const inst of instances) {
        if (inst.wrap === container || inst.host === container) return inst;
      }
    }

    let wrap = container;
    if (!container.matches(".card-3d-wrap") && !container.querySelector(".card-3d-scene")) {
      wrap = buildMarkup(opts);
      container.innerHTML = "";
      container.appendChild(wrap);
    }

    const dom = enhanceCardDOM(wrap, opts);
    if (!dom) return null;

    wrap.dataset.dsaStudioMounted = "1";
    container.dataset.dsaStudioMounted = "1";

    const {
      scene,
      inner,
      frontImg,
      backImg,
      fallbackFrontSrc,
      flipLabel,
      spinBtn,
      skinBadgeText,
      quickbar,
      toggleLinksBtn,
      strip,
      skins,
    } = dom;

    // Physics & interactive state
    let rotX = 0;
    let rotY = 0;
    let velX = 0;
    let velY = 0;
    let isDragging = false;
    let isAutoSpin = false;
    let isAnimatingFlip = false;
    let activePointerId = null;
    let startX = 0;
    let startY = 0;
    let lastPX = 0;
    let lastPY = 0;
    let lastTime = 0;
    let maxTravel = 0;
    let justDraggedUntil = 0;
    let justHandledTapUntil = 0;
    let rafId = 0;
    let flipTimerId = 0;
    let currentSkinId = null;
    const autoThemeSync = opts.autoThemeSync !== false;

    const updateSheenVars = (sxPct, syPct, op) => {
      if (isFxClean()) {
        scene.style.setProperty("--sheen-op", "0");
        return;
      }
      const angle = (rotY * 1.35 + rotX * 2.1 + 128) % 360;
      scene.style.setProperty("--sx", `${Math.max(0, Math.min(100, sxPct)).toFixed(1)}%`);
      scene.style.setProperty("--sy", `${Math.max(0, Math.min(100, syPct)).toFixed(1)}%`);
      scene.style.setProperty("--tilt-angle", `${angle.toFixed(1)}deg`);
      scene.style.setProperty("--sheen-op", String(op));
    };

    const syncFaceUI = () => {
      const normY = ((rotY % 360) + 360) % 360;
      const isFlipped = normY > 90 && normY < 270;
      scene.classList.toggle("is-flipped", isFlipped);
      if (flipLabel) {
        flipLabel.textContent = isFlipped
          ? "Повернути лицьову сторону"
          : "Перевернути 3D-візитку";
      }
    };

    const renderTransform = (withTransition) => {
      if (withTransition) {
        inner.style.transition = isFxClean()
          ? "transform 0.28s ease"
          : "transform 0.72s cubic-bezier(0.22, 0.9, 0.28, 1)";
      } else {
        inner.style.transition = "none";
      }
      inner.style.transform = `rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg)`;
      syncFaceUI();
    };

    const stopMotion = () => {
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
      if (isAutoSpin) {
        isAutoSpin = false;
        spinBtn?.classList.remove("is-active");
      }
    };

    const normalizeRestAngle = () => {
      if (isDragging || isAutoSpin || rafId) return;
      const norm = ((rotY % 360) + 360) % 360;
      const snapped = norm > 90 && norm < 270 ? 180 : 0;
      if (Math.abs(rotY - snapped) > 0.1) {
        rotY = snapped;
        renderTransform(false);
      }
    };

    const snapToNearestFace = () => {
      rotX = 0;
      rotY = Math.round(rotY / 180) * 180;
      isAnimatingFlip = true;
      renderTransform(true);
      updateSheenVars(50, 50, 0);
      clearTimeout(flipTimerId);
      flipTimerId = setTimeout(() => {
        isAnimatingFlip = false;
        normalizeRestAngle();
      }, 760);
    };

    const toggleFlip = () => {
      stopMotion();
      clearTimeout(flipTimerId);
      isAnimatingFlip = true;
      const norm = ((rotY % 360) + 360) % 360;
      const onBack = norm > 90 && norm < 270;
      const baseTurn = Math.round((rotY - (onBack ? 180 : 0)) / 360) * 360;
      rotX = 0;
      rotY = onBack ? baseTurn : baseTurn + 180;
      renderTransform(true);
      updateSheenVars(onBack ? 24 : 76, 38, isFxClean() ? 0 : 0.65);
      window.dispatchEvent(
        new CustomEvent("dsa:vex-react", {
          detail: { type: "card-flip", onBack: !onBack, skinId: currentSkinId },
        })
      );
      flipTimerId = setTimeout(() => {
        isAnimatingFlip = false;
        normalizeRestAngle();
        updateSheenVars(50, 50, 0);
      }, 760);
    };

    const reset = () => {
      stopMotion();
      clearTimeout(flipTimerId);
      isAnimatingFlip = true;
      rotX = 0;
      rotY = 0;
      renderTransform(true);
      updateSheenVars(50, 50, 0);
      flipTimerId = setTimeout(() => {
        isAnimatingFlip = false;
      }, 760);
    };

    const runAutoSpin = () => {
      if (!isAutoSpin) return;
      if (!document.hidden && !isFxClean()) {
        rotY += 0.62;
        rotX = Math.sin(rotY * (Math.PI / 180)) * 7;
        renderTransform(false);
        const sx = 50 + Math.sin(rotY * 0.04) * 38;
        const sy = 50 - rotX * 2;
        updateSheenVars(sx, sy, 0.56);
      }
      rafId = requestAnimationFrame(runAutoSpin);
    };

    const toggleSpin = () => {
      if (isFxClean()) {
        toggleFlip();
        return;
      }
      if (isAutoSpin) {
        stopMotion();
        snapToNearestFace();
      } else {
        clearTimeout(flipTimerId);
        isAnimatingFlip = false;
        isAutoSpin = true;
        spinBtn?.classList.add("is-active");
        rafId = requestAnimationFrame(runAutoSpin);
      }
    };

    const startInertia = () => {
      const step = () => {
        velY *= 0.92;
        velX *= 0.88;
        rotY += velY;
        rotX = Math.max(-24, Math.min(24, rotX * 0.94 + velX));
        renderTransform(false);

        const sx = 50 + Math.sin(rotY * 0.04) * 40;
        const sy = 50 - rotX * 1.8;
        updateSheenVars(sx, sy, 0.66);

        if (Math.abs(velY) < 0.08 && Math.abs(velX) < 0.08) {
          rafId = 0;
          snapToNearestFace();
          return;
        }
        rafId = requestAnimationFrame(step);
      };
      rafId = requestAnimationFrame(step);
    };

    const setSkin = (skinId, emitReact = false) => {
      if (!skins.length) {
        scene.classList.remove("has-back-art");
        frontImg.src = fallbackFrontSrc;
        if (skinBadgeText) skinBadgeText.textContent = "Original";
        return;
      }

      const found = skins.find((s) => s.id === skinId) || skins[0];
      currentSkinId = found.id;
      const meta = parseSkinMeta(found);

      scene.classList.add("is-swapping", "has-back-art");
      frontImg.src = assetUrl(found.front);
      frontImg.alt = `Лицьова сторона візитки D&A — ${meta.name}`;
      if (backImg) {
        backImg.src = assetUrl(found.back);
        backImg.alt = `Зворотна сторона візитки D&A — ${meta.name}`;
      }
      setTimeout(() => scene.classList.remove("is-swapping"), 180);

      if (skinBadgeText) {
        skinBadgeText.textContent = `${meta.num} · ${meta.name}`;
      }

      if (strip) {
        const pills = strip.querySelectorAll(".card-skin-pill");
        pills.forEach((pill) => {
          const active = pill.dataset.skinId === found.id;
          pill.classList.toggle("is-active", active);
          pill.setAttribute("aria-selected", active ? "true" : "false");
          if (active && emitReact) {
            pill.scrollIntoView({ behavior: "smooth", inline: "nearest", block: "nearest" });
          }
        });
      }

      if (emitReact) {
        window.dispatchEvent(
          new CustomEvent("dsa:vex-react", {
            detail: {
              type: "card-skin",
              skinId: found.id,
              text: `Скін візитки: ${meta.num} ${meta.name}!`,
            },
          })
        );
      }
    };

    const applyTheme = (themeName) => {
      if (!autoThemeSync || !skins.length) return;
      const targetId = THEME_SKIN_MAP[themeName] || THEME_SKIN_MAP.obsidian;
      if (targetId && targetId !== currentSkinId) {
        setSkin(targetId, false);
      }
    };

    const toggleLinksDrawer = () => {
      if (!quickbar) return;
      const isOpen = quickbar.classList.toggle("is-open");
      if (toggleLinksBtn) {
        toggleLinksBtn.setAttribute("aria-expanded", isOpen ? "true" : "false");
        toggleLinksBtn.innerHTML = isOpen
          ? `<i class="fas fa-xmark"></i> <span>Сховати</span>`
          : `<i class="fas fa-address-card"></i> <span>Контакти</span>`;
      }
    };

    // === Pointer Physics Events ===
    scene.addEventListener("pointerdown", (e) => {
      if (e.pointerType === "mouse" && e.button !== 0) return;
      if (e.target.closest("a, button, [data-card-action]")) return;

      stopMotion();
      clearTimeout(flipTimerId);
      isAnimatingFlip = false;
      activePointerId = e.pointerId;
      try {
        scene.setPointerCapture(e.pointerId);
      } catch (_) {}

      isDragging = true;
      scene.classList.add("is-dragging");
      startX = lastPX = e.clientX;
      startY = lastPY = e.clientY;
      lastTime = performance.now();
      maxTravel = 0;
      velX = 0;
      velY = 0;
      renderTransform(false);
    });

    scene.addEventListener("pointermove", (e) => {
      const rect = scene.getBoundingClientRect();
      const sxPct = rect.width ? ((e.clientX - rect.left) / rect.width) * 100 : 50;
      const syPct = rect.height ? ((e.clientY - rect.top) / rect.height) * 100 : 50;

      if (!isDragging) {
        if (e.pointerType !== "touch" && !isAnimatingFlip && !isAutoSpin && !isFxClean()) {
          const px = (sxPct / 100 - 0.5) * 2;
          const py = (syPct / 100 - 0.5) * 2;
          const baseY = scene.classList.contains("is-flipped") ? 180 : 0;
          rotX = -py * 6.5;
          rotY = baseY + px * 8.5;
          inner.style.transition = "transform 0.16s ease-out";
          inner.style.transform = `rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg)`;
          updateSheenVars(sxPct, syPct, 0.62);
        }
        return;
      }

      if (e.pointerId !== activePointerId) return;
      const dx = e.clientX - lastPX;
      const dy = e.clientY - lastPY;
      const now = performance.now();
      const dt = Math.max(8, now - lastTime);

      maxTravel = Math.max(maxTravel, Math.hypot(e.clientX - startX, e.clientY - startY));
      rotY += dx * 0.45;
      rotX = Math.max(-24, Math.min(24, rotX - dy * 0.35));

      const instVY = dx * 0.45 * (16 / dt);
      const instVX = -dy * 0.35 * (16 / dt);
      velY = velY * 0.42 + instVY * 0.58;
      velX = velX * 0.42 + instVX * 0.58;

      lastPX = e.clientX;
      lastPY = e.clientY;
      lastTime = now;

      updateSheenVars(sxPct, syPct, 0.8);
      renderTransform(false);
    });

    const handlePointerEnd = (e) => {
      if (!isDragging || e.pointerId !== activePointerId) return;
      isDragging = false;
      scene.classList.remove("is-dragging");
      try {
        scene.releasePointerCapture(e.pointerId);
      } catch (_) {}
      activePointerId = null;

      if (maxTravel < 6) {
        justHandledTapUntil = performance.now() + 280;
        toggleFlip();
        return;
      }

      justDraggedUntil = performance.now() + 280;
      if (isFxClean() || (Math.abs(velY) < 0.14 && Math.abs(velX) < 0.14)) {
        snapToNearestFace();
      } else {
        startInertia();
      }
    };

    scene.addEventListener("pointerup", handlePointerEnd);
    scene.addEventListener("pointercancel", handlePointerEnd);

    scene.addEventListener("pointerleave", () => {
      if (isDragging || isAnimatingFlip || isAutoSpin) return;
      rotX = 0;
      rotY = scene.classList.contains("is-flipped") ? 180 : 0;
      inner.style.transition = "transform 0.42s cubic-bezier(0.22, 0.9, 0.28, 1)";
      inner.style.transform = `rotateX(0deg) rotateY(${rotY}deg)`;
      updateSheenVars(50, 50, 0);
    });

    // Capture-phase click guard on wrap prevents legacy inline click handlers from double-flipping
    wrap.addEventListener(
      "click",
      (e) => {
        const flipTrigger = e.target.closest("#flip-card-btn, .card-flip-btn");
        if (flipTrigger && wrap.contains(flipTrigger)) {
          e.stopPropagation();
          toggleFlip();
          return;
        }

        const actionBtn = e.target.closest("[data-card-action]");
        if (actionBtn && wrap.contains(actionBtn)) {
          e.stopPropagation();
          const action = actionBtn.dataset.cardAction;
          if (action === "toggle-links") toggleLinksDrawer();
          else if (action === "toggle-spin") toggleSpin();
          else if (action === "reset") reset();
          return;
        }

        const skinBtn = e.target.closest(".card-skin-pill");
        if (skinBtn && wrap.contains(skinBtn)) {
          e.stopPropagation();
          setSkin(skinBtn.dataset.skinId, true);
          return;
        }

        const clickedScene = e.target.closest(".card-3d-scene");
        if (clickedScene && wrap.contains(clickedScene)) {
          if (e.target.closest("a, button")) return;
          e.stopPropagation();
          const now = performance.now();
          if (now > justDraggedUntil && now > justHandledTapUntil) {
            toggleFlip();
          }
        }
      },
      true
    );

    // Keyboard accessibility
    scene.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        toggleFlip();
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        stopMotion();
        rotY -= 25;
        renderTransform(true);
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        stopMotion();
        rotY += 25;
        renderTransform(true);
      }
    });

    strip?.addEventListener("keydown", (e) => {
      if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
      const pills = Array.from(strip.querySelectorAll(".card-skin-pill"));
      const idx = pills.indexOf(document.activeElement);
      if (idx < 0) return;
      e.preventDefault();
      const next = e.key === "ArrowRight" ? (idx + 1) % pills.length : (idx - 1 + pills.length) % pills.length;
      pills[next].focus();
      setSkin(pills[next].dataset.skinId, true);
    });

    // Initial skin setup
    const initialSkin =
      (opts.skinId && skins.some((s) => s.id === opts.skinId) && opts.skinId) ||
      THEME_SKIN_MAP[getCurrentTheme()] ||
      skins[0]?.id;
    setSkin(initialSkin, false);
    renderTransform(false);

    const controller = {
      host: container,
      wrap,
      flip: toggleFlip,
      toggleFlip,
      setSkin: (id) => setSkin(id, true),
      applyTheme,
      reset,
      toggleSpin,
      destroy: () => {
        stopMotion();
        clearTimeout(flipTimerId);
        instances.delete(controller);
      },
    };

    instances.add(controller);
    return controller;
  }

  function syncThemeAcrossInstances(themeName) {
    const resolved = THEME_SKIN_MAP[themeName] ? themeName : getCurrentTheme();
    if (resolved === lastObservedTheme) return;
    lastObservedTheme = resolved;
    instances.forEach((inst) => inst.applyTheme(resolved));
  }

  function bindGlobalListeners() {
    if (themeObserverBound) return;
    themeObserverBound = true;
    lastObservedTheme = getCurrentTheme();

    window.addEventListener("dsa:theme-change", (e) => {
      syncThemeAcrossInstances(e?.detail?.theme || getCurrentTheme());
    });

    if (typeof MutationObserver === "function" && document.documentElement) {
      const obs = new MutationObserver(() => {
        syncThemeAcrossInstances(getCurrentTheme());
      });
      obs.observe(document.documentElement, {
        attributes: true,
        attributeFilter: ["data-theme"],
      });
    }
  }

  function initAll() {
    bindGlobalListeners();

    // 1. Upgrade existing About-page 3D business card in place
    document.querySelectorAll(".card-3d-wrap").forEach((wrap) => {
      if (wrap.dataset.dsaStudioMounted === "1") return;
      mount3DCard(wrap, {
        compact: wrap.dataset.compact === "true",
        skinId: wrap.dataset.defaultSkin || wrap.dataset.skinId || undefined,
        showStrip: wrap.dataset.showStrip !== "false",
        autoThemeSync: wrap.dataset.autoThemeSync !== "false",
      });
    });

    // 2. Auto-mount any declarative widget slots (e.g. on index.html)
    document.querySelectorAll("[data-card-3d-mount]").forEach((el) => {
      if (el.dataset.dsaStudioMounted === "1") return;
      mount3DCard(el, {
        compact: el.dataset.compact === "true",
        skinId: el.dataset.skinId || undefined,
        showStrip: el.dataset.showStrip !== "false",
        autoThemeSync: el.dataset.autoThemeSync !== "false",
      });
    });
  }

  window.DSA_MOUNT_3D_CARD = mount3DCard;
  window.DSA_CARD_3D_STUDIO = {
    mount: mount3DCard,
    THEME_SKIN_MAP,
    getSkins,
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initAll);
  } else {
    initAll();
  }
})();
