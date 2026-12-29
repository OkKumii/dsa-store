/**
 * D&A Store // Module 13: Theme-Matched Atmospheric Backdrop (Silent & Non-Intrusive)
 * - No dev "22 Фони" button clogging the store header!
 * - Subtly applies the matching 21:9 atmosphere backdrop from Рефы/фоны атмосфера/
 *   underneath the page background, automatically harmonizing with Obsidian / Washi / Neo-Manga.
 */
(() => {
  "use strict";

  const ASSETS = window.DSA_MASTER_ASSETS;
  const BGS = ASSETS && ASSETS.bgs_22;
  if (!BGS || !BGS.length) return;
  const BASE = window.DSA_BASE || "";

  function pickBackdrop(theme) {
    const find = (needle) => BGS.find((b) => b.id.toLowerCase().includes(needle));
    if (theme === "washi") {
      return find("sumie_watercolor_v1") || find("manga_bw_v1") || BGS[0];
    }
    if (theme === "neomanga") {
      return find("manga_bw_v2") || find("punk_nana_v1") || BGS[0];
    }
    return find("neon_cyberpunk_v1") || find("gothic_darkfantasy_v1") || BGS[0];
  }

  function ensureLayer() {
    let layer = document.getElementById("dsa-atmo-layer");
    if (!layer) {
      layer = document.createElement("div");
      layer.id = "dsa-atmo-layer";
      layer.setAttribute("aria-hidden", "true");
      layer.style.cssText = [
        "position:fixed",
        "inset:0",
        "z-index:-2",
        "pointer-events:none",
        "background-size:cover",
        "background-position:center",
        "transition:opacity 0.45s ease, background-image 0.45s ease",
      ].join(";");
      document.body.prepend(layer);
    }
    return layer;
  }

  function sync() {
    const theme = document.documentElement.dataset.theme || "obsidian";
    const bg = pickBackdrop(theme);
    const layer = ensureLayer();
    if (!bg) return;
    layer.style.backgroundImage = `url("${BASE}${bg.file}")`;
    layer.style.opacity = document.body.classList.contains("fx-clean")
      ? "0"
      : theme === "washi"
      ? "0.10"
      : "0.14";
  }

  function boot() {
    sync();
    window.addEventListener("dsa:theme-change", sync);
    document.querySelectorAll("[data-fx-toggle]").forEach((b) => {
      b.addEventListener("click", () => setTimeout(sync, 20));
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot, { once: true });
  } else {
    boot();
  }
})();
