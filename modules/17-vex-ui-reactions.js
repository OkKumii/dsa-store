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

  function staticUrl(stem) {
    const hit = (ASSETS.pack_static || []).find((a) => a.stem === stem);
    return hit ? `${BASE}${hit.file}` : "";
  }

  function isLiteMedia() {
    const ua = navigator.userAgent || "";
    return Boolean(
      window.DSA_TG_WEBVIEW ||
      document.documentElement.classList.contains("is-tg-webview") ||
      /iPhone|iPad|iPod|Telegram|AyuGram|;\s*wv\)/i.test(ua) ||
      (window.matchMedia?.("(pointer: coarse)").matches && window.innerWidth <= 900)
    );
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
      .dsa-manga-easter-egg video,
      .dsa-manga-easter-egg img {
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
        width: clamp(164px, 24vh, 256px);
        height: clamp(164px, 24vh, 256px);
        max-width: 78%;
        margin: 0 auto 8px;
        object-fit: contain;
        filter: drop-shadow(0 10px 20px rgba(0, 0, 0, 0.22));
      }
      .empty-cart-message.has-vex-sticker {
        padding: 8px 16px 14px;
      }
      .empty-cart-message.has-vex-sticker > i.fa-shopping-bag {
        display: none;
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
      .dsa-story-toast video,
      .dsa-story-toast img {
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
    const lite = isLiteMedia();
    const src = lite ? staticUrl(stem) : animUrl(stem);
    if (!src) return;
    if (!toastEl) {
      toastEl = document.createElement("div");
      toastEl.className = "dsa-story-toast";
      toastEl.innerHTML = lite
        ? `<img alt=""><span></span>`
        : `<video autoplay loop muted playsinline></video><span></span>`;
      document.body.appendChild(toastEl);
    }
    const media = toastEl.querySelector(lite ? "img" : "video");
    if (media && media.getAttribute("src") !== src) media.src = src;
    if (!lite && media && typeof media.play === "function") media.play().catch(() => {});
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
          const lite = isLiteMedia();
          const mediaHtml = lite
            ? `<img src="${staticUrl("05_VEX_MANGY_NEMA")}" alt="">`
            : `<video src="${animUrl("05_VEX_MANGY_NEMA")}" autoplay loop muted playsinline></video>`;
          box = document.createElement("div");
          box.className = "dsa-manga-easter-egg";
          box.innerHTML = `
            ${mediaHtml}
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
      const lite = isLiteMedia();
      const src = lite ? staticUrl("14_VEX_CHEKAYU") : animUrl("14_VEX_CHEKAYU");
      if (!src) return;
      let el;
      if (lite) {
        el = document.createElement("img");
        el.alt = "";
      } else {
        el = document.createElement("video");
        el.autoplay = true;
        el.loop = true;
        el.muted = true;
        el.playsInline = true;
      }
      el.className = "dsa-empty-cart-vex";
      el.src = src;
      empty.classList.add("has-vex-sticker");
      empty.prepend(el);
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
