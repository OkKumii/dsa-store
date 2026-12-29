/**
 * D&A Store // Module 18: Clean 1-to-1 Catalog Upgrade (No Bloated Banner Dump, 21+ Unlocked!)
 * - Preserves 100% of original Catalog sidebar, mobile drawer, search, chips & immediate product grid
 * - Enriches product visuals with clean real store imagery & holographic SSR foil on collectible cards
 * - Adds clean unlocked "21+ / Ecchi" shelf alongside standard categories (no dev lock banners)
 */
(() => {
  "use strict";

  const ASSETS = window.DSA_MASTER_ASSETS;
  if (!ASSETS) return;
  const BASE = window.DSA_BASE || "";

  const ECCHI_PRODUCTS = [
    {
      id: "dsa-21-01",
      title: "Килимок 3D Oppai — Колекційна серія",
      category: "ecchi21",
      subcategory: "ecchi21_merch",
      price: 890,
      badge: "21+ · LIMITED",
      holo: true,
      desc: "Ергономічний колекційний килимок із м'якою підтримкою зап'ястя та стійким сублімаційним принтом.",
      rubricIdx: 0,
    },
    {
      id: "dsa-21-02",
      title: "Дакімакура 150×50 см — Двосторонній принт",
      category: "ecchi21",
      subcategory: "ecchi21_merch",
      price: 1450,
      badge: "21+ · SSR",
      holo: true,
      desc: "Щільна тканина 2-Way Tricot (м'яка, не кошлатиться), чіткий двосторонній арт високої деталізації.",
      rubricIdx: 3,
    },
    {
      id: "dsa-21-03",
      title: "Акриловий стенд 21+ — Bunny / Succubus Drop",
      category: "ecchi21",
      subcategory: "ecchi21_merch",
      price: 420,
      badge: "21+",
      holo: false,
      desc: "Товстий 4 мм акрил із двостороннім захисним покриттям та щільною фіксацією у підставці.",
      rubricIdx: 8,
    },
    {
      id: "dsa-21-04",
      title: "Набір стікерів VEX 21+ Ecchi (15 шт., вініл)",
      category: "ecchi21",
      subcategory: "ecchi21_merch",
      price: 220,
      badge: "21+ · АВТОРСЬКЕ",
      holo: true,
      desc: "Вологостійкі вінілові стікери з Ч/Б манга-серії Векс 21+ з алим акцентом.",
      useSticker: true,
    },
  ];

  function injectStyles() {
    if (document.getElementById("dsa-catalog-clean-css")) return;
    const s = document.createElement("style");
    s.id = "dsa-catalog-clean-css";
    s.textContent = `
      .dsa-ecchi-section {
        margin-top: 34px;
        padding-top: 26px;
        border-top: 1px solid var(--border-subtle);
      }
      .dsa-ecchi-grid {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(245px, 1fr));
        gap: 18px;
        margin-top: 16px;
      }
      .dsa-ecchi-card {
        display: flex;
        flex-direction: column;
        border-radius: var(--radius-md);
        overflow: hidden;
      }
      .dsa-ecchi-media {
        position: relative;
        aspect-ratio: 4 / 3;
        background: #0c0c14;
        overflow: hidden;
      }
      .dsa-ecchi-media img {
        width: 100%;
        height: 100%;
        object-fit: cover;
        object-position: center 20%;
        transition: transform 0.35s ease;
      }
      .dsa-ecchi-media.is-sticker img {
        object-fit: contain;
        padding: 14px;
      }
      .dsa-ecchi-card:hover .dsa-ecchi-media img {
        transform: scale(1.04);
      }
      .dsa-ecchi-badge {
        position: absolute;
        top: 10px;
        left: 10px;
        padding: 4px 9px;
        border-radius: 8px;
        background: rgba(12, 12, 20, 0.88);
        border: 1px solid rgba(239, 68, 68, 0.6);
        color: #fff;
        font-family: var(--font-mono);
        font-size: 0.68rem;
        font-weight: 700;
      }
      .dsa-ecchi-body {
        padding: 14px;
        display: flex;
        flex-direction: column;
        gap: 8px;
        flex: 1;
      }
      .dsa-ecchi-body h3 {
        font-family: var(--font-display);
        font-size: 0.96rem;
        font-weight: 800;
        line-height: 1.3;
      }
      .dsa-ecchi-body p {
        font-size: 0.82rem;
        color: var(--text-secondary);
        line-height: 1.45;
        margin: 0;
      }
      .dsa-ecchi-foot {
        margin-top: auto;
        padding-top: 8px;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
      }
      .dsa-ecchi-price {
        font-family: var(--font-display);
        font-size: 1.05rem;
        font-weight: 900;
        color: var(--accent-red);
      }
    `;
    document.head.appendChild(s);
  }

  function enhanceExistingCards() {
    // Attach subtle SSR Holo Foil ONLY to rare TCG / Limited cards without altering text!
    const grid = document.getElementById("products-grid");
    if (!grid) return;
    const apply = () => {
      grid.querySelectorAll(".product-card").forEach((card) => {
        if (card.dataset.dsaHoloChecked === "1") return;
        card.dataset.dsaHoloChecked = "1";
        const txt = (card.textContent || "").toLowerCase();
        if (/(tcg|бустер|ssr|ur|корона|оробор|ліміт|рідкіс)/.test(txt)) {
          card.classList.add("dsa-holo-host");
        }
      });
    };
    apply();
    new MutationObserver(apply).observe(grid, { childList: true });
  }

  function mount21PlusShelf() {
    const main = document.querySelector(".catalog-container");
    if (!main || document.getElementById("dsa-ecchi-shelf")) return;

    const r16 = (ASSETS.rubrics && ASSETS.rubrics["16"] && ASSETS.rubrics["16"].items) || [];
    const p2Statics = (ASSETS.pack_static || []).filter((s) => s.pack === "21PLUS");

    const sec = document.createElement("section");
    sec.id = "dsa-ecchi-shelf";
    sec.className = "dsa-ecchi-section";
    sec.innerHTML = `
      <div class="section-head">
        <div>
          <span class="section-kicker">Колекційна серія · 21+</span>
          <h2 class="section-title">Вітрина 21+ / Ecchi</h2>
        </div>
      </div>
      <div class="dsa-ecchi-grid"></div>
    `;

    const grid = sec.querySelector(".dsa-ecchi-grid");
    ECCHI_PRODUCTS.forEach((p, i) => {
      let imgSrc = "";
      if (p.useSticker && p2Statics.length) {
        imgSrc = `${BASE}${p2Statics[i % p2Statics.length].file}`;
      } else if (r16.length) {
        imgSrc = `${BASE}${r16[(p.rubricIdx || i) % r16.length].file}`;
      }
      const card = document.createElement("article");
      card.className = `dsa-ecchi-card cyber-card ${p.holo ? "dsa-holo-host" : ""}`;
      card.setAttribute("data-tilt", "4");
      card.innerHTML = `
        <div class="dsa-ecchi-media ${p.useSticker ? "is-sticker" : ""}">
          ${imgSrc ? `<img src="${imgSrc}" alt="${p.title}" loading="lazy">` : ""}
          <span class="dsa-ecchi-badge">${p.badge}</span>
        </div>
        <div class="dsa-ecchi-body">
          <h3>${p.title}</h3>
          <p>${p.desc}</p>
          <div class="dsa-ecchi-foot">
            <span class="dsa-ecchi-price">${p.price} ₴</span>
            <a href="https://t.me/magazindsa" target="_blank" rel="noopener" class="btn btn-primary btn-sm">Замовити</a>
          </div>
        </div>
      `;
      grid.appendChild(card);
    });

    main.appendChild(sec);

    // Add clean sidebar jump item for 21+
    const menu = document.querySelector(".sidebar-menu");
    if (menu && !menu.querySelector('[data-jump-ecchi]')) {
      const item = document.createElement("div");
      item.className = "menu-item";
      item.setAttribute("data-jump-ecchi", "1");
      item.innerHTML = `<i class="fas fa-fire menu-icon" style="color: var(--accent-red);"></i><span>Колекція 21+ / Ecchi</span>`;
      item.addEventListener("click", () => {
        sec.scrollIntoView({ behavior: "smooth", block: "start" });
      });
      menu.appendChild(item);
    }
  }

  function boot() {
    if (!document.getElementById("products-grid")) return;
    injectStyles();
    enhanceExistingCards();
    mount21PlusShelf();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot, { once: true });
  } else {
    boot();
  }
})();
