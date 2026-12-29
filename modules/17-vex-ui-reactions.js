/**
 * D&A Store // Module 17: Contextual Animated VEX UI Storytelling (No Intrusive Corner FAB!)
 * - Integrates transparent animated VEX stickers naturally into real store interactions:
 *   1) Typing "манга" / "манґа" / "комікс" in catalog search -> animated 05_VEX_MANGY_NEMA.webm
 *   2) Empty cart drawer -> animated 14_VEX_CHEKAYU.webm
 *   3) Add-to-cart / custom submit toast -> sleek compact animated 02_VEX_VOHON / 10_VEX_DYAKUYU
 */
(() => {
  "use strict";

  const ASSETS = window.DSA_MASTER_ASSETS;
  if (!ASSETS) return;
  const BASE = window.DSA_BASE || "";

  function animUrl(stem) {
    const hit = (ASSETS.pack_anim || []).find((a) => a.stem === stem);
    return hit ? `${BASE}${hit.file}` : "";
  }

  function injectStyles() {
    if (document.getElementById("dsa-vex-story-css")) return;
    const s = document.createElement("style");
    s.id = "dsa-vex-story-css";
    s.textContent = `
      .dsa-manga-easter-egg {
        display: flex;
        align-items: center;
        gap: 16px;
        margin: 12px 0 18px;
        padding: 14px 18px;
        border-radius: 16px;
        background: var(--bg-surface, #13131e);
        border: 1.5px solid var(--accent-red, #ef4444);
        box-shadow: 0 12px 30px rgba(0, 0, 0, 0.35);
      }
      .dsa-manga-easter-egg video {
        width: 96px;
        height: 96px;
        object-fit: contain;
        flex-shrink: 0;
      }
      .dsa-manga-easter-egg strong {
        display: block;
        font-family: var(--font-display);
        font-size: 1rem;
        margin-bottom: 4px;
      }
      .dsa-manga-easter-egg p {
        margin: 0;
        font-size: 0.88rem;
        color: var(--text-secondary);
      }
      .dsa-empty-cart-vex {
        display: block;
        width: 124px;
        height: 124px;
        margin: 0 auto 10px;
        object-fit: contain;
      }
      .dsa-story-toast {
        position: fixed;
        right: 20px;
        bottom: 24px;
        z-index: 980;
        display: flex;
        align-items: center;
        gap: 12px;
        max-width: min(340px, calc(100vw - 32px));
        padding: 10px 14px 10px 10px;
        border-radius: 16px;
        background: var(--bg-glass, rgba(14,14,22,0.95));
        backdrop-filter: blur(14px);
        border: 1.5px solid var(--accent-red, #ef4444);
        color: var(--text-primary, #f8f9fc);
        box-shadow: 0 16px 36px rgba(0,0,0,0.45);
        transform: translateY(20px);
        opacity: 0;
        pointer-events: none;
        transition: opacity 0.24s ease, transform 0.24s cubic-bezier(0.22, 1, 0.36, 1);
      }
      .dsa-story-toast.is-open {
        opacity: 1;
        transform: translateY(0);
      }
      .dsa-story-toast video {
        width: 62px;
        height: 62px;
        object-fit: contain;
        flex-shrink: 0;
      }
      .dsa-story-toast span {
        font-size: 0.84rem;
        font-weight: 600;
        line-height: 1.35;
      }
      @media (max-width: 900px) {
        .dsa-story-toast { bottom: 78px; right: 14px; }
      }
    `;
    document.head.appendChild(s);
  }

  let toastEl = null;
  let toastTimer = null;

  function showStoryToast(stem, text) {
    const src = animUrl(stem);
    if (!src) return;
    if (!toastEl) {
      toastEl = document.createElement("div");
      toastEl.className = "dsa-story-toast";
      toastEl.innerHTML = `<video autoplay loop muted playsinline></video><span></span>`;
      document.body.appendChild(toastEl);
    }
    const v = toastEl.querySelector("video");
    if (v.getAttribute("src") !== src) v.src = src;
    v.play().catch(() => {});
    toastEl.querySelector("span").textContent = text;
    toastEl.classList.add("is-open");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("is-open"), 3200);
  }

  function wireMangaSearchEasterEgg() {
    const input = document.getElementById("search-input");
    const grid = document.getElementById("products-grid");
    if (!input || !grid) return;

    let box = null;
    const check = () => {
      const q = (input.value || "").trim().toLowerCase();
      const hit = /(манг|манґ|комікс|комикс|manga)/.test(q);
      if (hit) {
        if (!box) {
          box = document.createElement("div");
          box.className = "dsa-manga-easter-egg";
          box.innerHTML = `
            <video src="${animUrl("05_VEX_MANGY_NEMA")}" autoplay loop muted playsinline></video>
            <div>
              <strong>Манґи й книжок немає — зате є жирний аніме-мерч!</strong>
              <p>У D&amp;A спеціалізуємося на японських фігурках, картках TCG, авторському хендмейді, косплеї та НРІ.</p>
            </div>
          `;
          grid.parentElement.insertBefore(box, grid);
        }
        box.style.display = "flex";
      } else if (box) {
        box.style.display = "none";
      }
    };
    input.addEventListener("input", check);
  }

  function wireEmptyCartAnimation() {
    const cartItems = document.getElementById("cart-items");
    if (!cartItems) return;
    const inject = () => {
      const empty = cartItems.querySelector(".empty-cart-message");
      if (!empty || empty.querySelector(".dsa-empty-cart-vex")) return;
      const src = animUrl("14_VEX_CHEKAYU");
      if (!src) return;
      const v = document.createElement("video");
      v.className = "dsa-empty-cart-vex";
      v.src = src;
      v.autoplay = true;
      v.loop = true;
      v.muted = true;
      v.playsInline = true;
      empty.prepend(v);
    };
    inject();
    new MutationObserver(inject).observe(cartItems, { childList: true, subtree: true });
  }

  function wireActionReactions() {
    document.addEventListener("click", (e) => {
      if (e.target.closest?.("[data-add-id], .add-to-cart-btn, .qv-add-btn")) {
        showStoryToast("02_VEX_VOHON", "Додано до кошика! Векс схвалює вибір.");
      }
    });
    window.addEventListener("dsa:vex-react", (e) => {
      const d = e.detail || {};
      if (d.text) showStoryToast(d.stem || "10_VEX_DYAKUYU", d.text);
    });
  }

  function boot() {
    injectStyles();
    wireMangaSearchEasterEgg();
    wireEmptyCartAnimation();
    wireActionReactions();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot, { once: true });
  } else {
    boot();
  }
})();
