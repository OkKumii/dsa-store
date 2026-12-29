/**
 * D&A Store // Module 12: Clean Editorial Banner Engine
 * - Applies crisp 2K & rubric artwork ONLY as cleanly framed, readable backgrounds
 * - Directional readability scrims guarantee >=10:1 foreground typography clarity
 * - ZERO debug tags ("2K · figures"), ZERO swap buttons cluttering storefront cards
 */
(() => {
  "use strict";

  const ASSETS = window.DSA_MASTER_ASSETS;
  if (!ASSETS) return;
  const BASE = window.DSA_BASE || "";

  function getBannerUrl(key2k, rubricCode, idx = 0) {
    if (key2k && ASSETS.banners_2k && ASSETS.banners_2k[key2k]) {
      return `${BASE}${ASSETS.banners_2k[key2k]}`;
    }
    const r = ASSETS.rubrics && ASSETS.rubrics[rubricCode];
    if (r && r.items && r.items.length) {
      return `${BASE}${r.items[idx % r.items.length].file}`;
    }
    return "";
  }

  function injectStyles() {
    if (document.getElementById("dsa-editorial-banners-css")) return;
    const s = document.createElement("style");
    s.id = "dsa-editorial-banners-css";
    s.textContent = `
      /* Clean Two-Plane Editorial Framing for Home Portal Banners */
      .portal-banner.has-editorial-art {
        position: relative;
        overflow: hidden;
        background-color: #0b0c14;
      }
      .portal-banner .dsa-banner-art-layer {
        position: absolute !important;
        inset: 0 !important;
        z-index: 0 !important;
        pointer-events: none;
        overflow: hidden;
      }
      .portal-banner .dsa-banner-art-layer img {
        width: 100%;
        height: 100%;
        object-fit: cover;
        object-position: 78% 18%;
        opacity: 0.52;
        transition: transform 0.45s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.3s ease;
      }
      .portal-banner:hover .dsa-banner-art-layer img {
        transform: scale(1.05);
        opacity: 0.68;
      }
      /* Deep directional scrim protects text on left/bottom while letting art breathe cleanly on top-right */
      .portal-banner .dsa-banner-art-layer::after {
        content: "";
        position: absolute;
        inset: 0;
        background:
          linear-gradient(108deg, rgba(7, 8, 14, 0.96) 0%, rgba(7, 8, 14, 0.84) 48%, rgba(7, 8, 14, 0.32) 100%),
          linear-gradient(180deg, rgba(7, 8, 14, 0.12) 0%, rgba(7, 8, 14, 0.92) 100%);
      }
      .portal-banner.has-editorial-art > :not(.dsa-banner-art-layer):not(.dsa-3d-glare):not(.dsa-holo-foil) {
        position: relative;
        z-index: 2;
      }
      .portal-banner.has-editorial-art h3 {
        color: #f8f9fc !important;
        text-shadow: 0 2px 12px rgba(0, 0, 0, 0.85);
      }
      .portal-banner.has-editorial-art p {
        color: #d6dbe9 !important;
        text-shadow: 0 1px 8px rgba(0, 0, 0, 0.75);
      }
      .portal-banner.has-editorial-art .banner-cta {
        color: #ffffff !important;
      }
      .portal-banner.has-editorial-art .banner-index {
        color: rgba(255, 255, 255, 0.62) !important;
      }
    `;
    document.head.appendChild(s);
  }

  function applyPortalArt() {
    const map = [
      { sel: ".portal-banner.banner-figures", key2k: "cat_figures", rubric: "03", pos: "76% 18%" },
      { sel: ".portal-banner.banner-cards", key2k: "cat_tcg_cards_clean", rubric: "07", pos: "78% 16%" },
      { sel: ".portal-banner.banner-handmade", key2k: "cat_handmade_crown", rubric: "02", pos: "75% 18%" },
      { sel: ".portal-banner.banner-cosplay", key2k: "cat_cosplay_1", rubric: "11", pos: "78% 20%" },
      { sel: ".portal-banner.banner-pins", key2k: "cat_pins_merch", rubric: "15", pos: "78% 18%" },
      { sel: ".portal-banner.banner-dice", key2k: "cat_dice_nri", rubric: "06", pos: "75% 18%" },
    ];

    map.forEach((m) => {
      const card = document.querySelector(m.sel);
      if (!card || card.querySelector(".dsa-banner-art-layer")) return;
      const url = getBannerUrl(m.key2k, m.rubric);
      if (!url) return;

      card.classList.add("has-editorial-art");
      const wrap = document.createElement("div");
      wrap.className = "dsa-banner-art-layer";
      wrap.setAttribute("aria-hidden", "true");
      const img = document.createElement("img");
      img.src = url;
      img.alt = "";
      img.loading = "lazy";
      img.style.objectPosition = m.pos;
      wrap.appendChild(img);
      card.prepend(wrap);
    });
  }

  window.DSA_BANNER_POOL = { getBannerUrl };

  function boot() {
    injectStyles();
    applyPortalArt();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot, { once: true });
  } else {
    boot();
  }
})();
