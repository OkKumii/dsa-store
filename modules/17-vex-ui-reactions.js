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
        width: clamp(168px, 24vh, 256px);
        height: clamp(168px, 24vh, 256px);
        max-width: 78%;
        margin: 0 auto 8px;
        object-fit: contain;
        cursor: pointer;
        filter: drop-shadow(0 10px 20px rgba(0, 0, 0, 0.22));
        transition: transform 0.22s ease;
      }
      .dsa-empty-cart-vex:hover {
        transform: scale(1.04);
      }
      .dsa-empty-role-tag {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 6px;
        padding: 4px 11px;
        border-radius: 999px;
        background: var(--accent-red-soft, rgba(239, 68, 68, 0.12));
        border: 1px solid var(--border-crimson, rgba(239, 68, 68, 0.36));
        font-family: var(--font-mono);
        font-size: 0.7rem;
        font-weight: 700;
        letter-spacing: 0.05em;
        color: var(--accent-red, #ef4444);
        margin: 0 auto 8px;
      }
      .dsa-empty-role-tag i,
      .dsa-empty-role-tag svg {
        font-size: 0.78rem !important;
        width: auto !important;
        height: auto !important;
        margin: 0 !important;
        display: inline-block !important;
        opacity: 1 !important;
        color: inherit !important;
      }
      .empty-cart-message.has-vex-sticker {
        padding: 8px 16px 14px;
      }
      .empty-cart-message.has-vex-sticker > i.fa-shopping-bag {
        display: none;
      }
      /* Empty search / empty favorites / empty cabinet state stickers */
      .dsa-empty-state-vex {
        display: block;
        width: clamp(168px, 22vw, 218px);
        height: clamp(168px, 22vw, 218px);
        margin: 0 auto 10px;
        object-fit: contain;
        cursor: pointer;
        filter: drop-shadow(0 10px 18px rgba(0, 0, 0, 0.24));
        transition: transform 0.22s ease;
      }
      .dsa-empty-state-vex:hover {
        transform: scale(1.05);
      }
      .empty-results.has-vex-sticker > i,
      .empty-box.has-vex-sticker > i {
        display: none;
      }
      .empty-box .dsa-empty-state-vex {
        width: 156px;
        height: 156px;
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

  function uiUrl(key) {
    const f = ASSETS.ui_stickers && ASSETS.ui_stickers[key];
    return f ? `${BASE}${f}` : "";
  }

  function showStoryToast(stem, text, uiKey = "") {
    const lite = isLiteMedia();
    const customUi = uiKey ? uiUrl(uiKey) : "";
    const useImg = lite || Boolean(customUi);
    const src = customUi || (lite ? staticUrl(stem) : animUrl(stem));
    if (!src) return;
    if (!toastEl) {
      toastEl = document.createElement("div");
      toastEl.className = "dsa-story-toast";
      document.body.appendChild(toastEl);
    }
    toastEl.innerHTML = useImg
      ? `<img src="${src}" alt=""><span></span>`
      : `<video src="${src}" autoplay loop muted playsinline></video><span></span>`;
    if (!useImg) {
      const v = toastEl.querySelector("video");
      if (v) v.play().catch(() => {});
    }
    toastEl.querySelector("span").textContent = text;
    toastEl.classList.add("is-open");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("is-open"), 3400);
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

    const cartModes = [
      { type: "anim", stem: "14_VEX_CHEKAYU", quote: "Твій кошик порожній. Векс чекає — обери щось круте в каталозі!" },
      { type: "ui", key: "empty_basket_porozhno", quote: "Порожньо! Перевернула весь кошик — залітай на полиці DsA!" },
      { type: "ui", key: "empty_basket_doday", quote: "Додай щось! Фігурки, картки TCG або авторський хендмейд вже чекають." },
      { type: "ui", key: "empty_cart_porozhno", quote: "Візок пустий — натисни на мене ще раз або гайда обирати мерч!" },
      { type: "ui", key: "empty_cart_de_tovary", quote: "Де товари?! Обери щось на полицях або замов кастом у майстерні!" },
    ];
    let modeIdx = 0;

    const inject = () => {
      const empty = cartItems.querySelector(".empty-cart-message");
      if (!empty || empty.querySelector(".dsa-empty-cart-vex")) return;
      const lite = isLiteMedia();

      const renderMode = (idx) => {
        const m = cartModes[idx % cartModes.length];
        const prev = empty.querySelector(".dsa-empty-cart-vex");
        if (prev) prev.remove();
        let el;
        const src = m.type === "ui" ? uiUrl(m.key) : (lite ? staticUrl(m.stem) : animUrl(m.stem));
        if (!src) return;
        if (m.type === "ui" || lite) {
          el = document.createElement("img");
          el.alt = "Векс — кошик порожній";
        } else {
          el = document.createElement("video");
          el.autoplay = true;
          el.loop = true;
          el.muted = true;
          el.playsInline = true;
          el.poster = staticUrl(m.stem);
        }
        el.className = "dsa-empty-cart-vex";
        el.title = "Натисни на Векс для іншої емоції!";
        el.src = src;
        el.addEventListener("click", () => {
          modeIdx = (modeIdx + 1) % cartModes.length;
          renderMode(modeIdx);
        });
        empty.prepend(el);
        const p = empty.querySelector("p");
        if (p) p.textContent = m.quote;
      };

      empty.classList.add("has-vex-sticker");
      if (!empty.querySelector(".dsa-empty-role-tag")) {
        const tag = document.createElement("div");
        tag.className = "dsa-empty-role-tag";
        tag.innerHTML = `<i class="fas fa-headset"></i> Векс // Менеджерка полиць`;
        const p = empty.querySelector("p");
        if (p) empty.insertBefore(tag, p);
      }
      renderMode(modeIdx);
    };
    inject();
    new MutationObserver(inject).observe(cartItems, { childList: true, subtree: true });
  }

  function wireEmptySearchStickers() {
    const grid = document.getElementById("products-grid");
    if (!grid) return;
    const searchPool = [
      { key: "empty_search_binoculars", quote: "Векс шукала з біноклем — за цим запитом порожньо! Спробуй інший запит або замов кастом." },
      { key: "empty_search_loupe", quote: "Заглянула з лупою — нічого не знайшлось! Скинь фільтри або напиши нам у @magazindsa." },
      { key: "empty_frame_pusto", quote: "Тут пусто! Але наші майстри можуть скрафтити річ під твій улюблений тайтл." },
    ];
    let sIdx = 0;

    const decorate = () => {
      const box = grid.querySelector(".empty-results");
      if (!box || box.querySelector(".dsa-empty-state-vex")) return;
      const p = box.querySelector("p");
      const isFav = p && /Обраному|❤️/i.test(p.textContent || "");
      const img = document.createElement("img");
      img.className = "dsa-empty-state-vex";
      if (isFav) {
        img.src = uiUrl("empty_fav_obrane") || uiUrl("empty_frame_pusto");
        img.alt = "Векс — Обране порожнє";
      } else {
        const pick = searchPool[sIdx % searchPool.length];
        img.src = uiUrl(pick.key) || uiUrl("empty_frame_pusto");
        img.alt = "Векс — нічого не знайдено";
        img.title = "Натисни на Векс!";
        if (p) p.textContent = pick.quote;
        img.addEventListener("click", () => {
          sIdx = (sIdx + 1) % searchPool.length;
          const next = searchPool[sIdx];
          img.src = uiUrl(next.key);
          if (p) p.textContent = next.quote;
        });
      }
      if (!img.src) return;
      box.classList.add("has-vex-sticker");
      const tag = document.createElement("div");
      tag.className = "dsa-empty-role-tag";
      tag.innerHTML = isFav
        ? `<i class="fas fa-heart"></i> Векс // Твоє Обране`
        : `<i class="fas fa-headset"></i> Векс // Менеджерка пошуку`;
      box.prepend(tag);
      box.prepend(img);
    };
    decorate();
    new MutationObserver(decorate).observe(grid, { childList: true, subtree: true });
  }

  function wireCabinetEmptyBoxes() {
    const main = document.getElementById("cabinet-main");
    if (!main) return;
    const decorate = () => {
      main.querySelectorAll(".empty-box").forEach((box) => {
        if (box.querySelector(".dsa-empty-state-vex")) return;
        const txt = (box.textContent || "").toLowerCase();
        let key = "empty_bag_pusto";
        if (/обран|сердеч|улюблен/.test(txt)) key = "empty_fav_obrane";
        else if (/замовлен|історі/.test(txt)) key = "empty_folder_pusto";
        else if (/цін|до\/після|поданих|фото|студі/.test(txt)) key = "mgr_do_pislya";
        else if (/черз|немає|порожн/.test(txt)) key = "empty_frame_pusto";
        const src = uiUrl(key);
        if (!src) return;
        const img = document.createElement("img");
        img.className = "dsa-empty-state-vex";
        img.src = src;
        img.alt = "Векс — тут поки порожньо";
        img.loading = "lazy";
        box.classList.add("has-vex-sticker");
        box.prepend(img);
      });
    };
    decorate();
    new MutationObserver(decorate).observe(main, { childList: true, subtree: true });
  }

  function wireActionReactions() {
    document.addEventListener("click", (e) => {
      if (e.target.closest?.("[data-add-id], .add-to-cart-btn, .qv-add-btn")) {
        showStoryToast("02_VEX_VOHON", "Додано до кошика! Менеджерка Векс схвалює вибір.");
      } else if (e.target.closest?.("#btn-checkout")) {
        showStoryToast("10_VEX_DYAKUYU", "НП вже їде! Передаємо замовлення в @magazindsa.", "mgr_np_yide");
      } else if (e.target.closest?.(".fav-btn, [data-fav-id]")) {
        showStoryToast("15_VEX_KHOCHU", "Збережено в Обране! Не загубиться.", "empty_fav_obrane");
      }
    });
    window.addEventListener("dsa:vex-react", (e) => {
      const d = e.detail || {};
      if (d.text) showStoryToast(d.stem || "10_VEX_DYAKUYU", d.text, d.uiKey || "");
    });
  }

  function boot() {
    injectStyles();
    wireMangaSearchEasterEgg();
    wireEmptyCartAnimation();
    wireEmptySearchStickers();
    wireCabinetEmptyBoxes();
    wireActionReactions();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot, { once: true });
  } else {
    boot();
  }
})();
