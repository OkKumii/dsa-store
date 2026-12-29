/**
 * D&A Store // Module 19: Clean 1-to-1 Workshop Upgrade
 * - Preserves 100% original Workshop release text & layout
 * - Adds crisp top-framed 2K imagery above a SOLID high-contrast card body (zero text overlap!)
 * - Brings the Hero manga-sheet frame to life with transparent 720p animated 08_VEX_KRAFTYMO.webm
 */
(() => {
  "use strict";

  const ASSETS = window.DSA_MASTER_ASSETS;
  if (!ASSETS) return;
  const BASE = window.DSA_BASE || "";

  function findAnim(stem) {
    const hit = (ASSETS.pack_anim || []).find((a) => a.stem === stem);
    return hit ? `${BASE}${hit.file}` : "";
  }

  function injectStyles() {
    if (document.getElementById("dsa-workshop-clean-css")) return;
    const s = document.createElement("style");
    s.id = "dsa-workshop-clean-css";
    s.textContent = `
      .ws-manga-sheet .dsa-ws-vex-video {
        width: min(280px, 100%);
        height: min(280px, 70vw);
        object-fit: contain;
        margin: 0 auto;
        display: block;
        filter: drop-shadow(0 14px 24px rgba(0, 0, 0, 0.42));
      }
      /* Crisp split-plane framing: photo on top, clean readable text panel below */
      .ws-service-card.has-ws-photo {
        padding-top: 0 !important;
        overflow: hidden;
      }
      .ws-svc-photo-frame {
        margin: 0 -22px 16px;
        aspect-ratio: 16 / 9;
        overflow: hidden;
        position: relative;
        background: #0c0d14;
        border-bottom: 1px solid var(--border-subtle);
      }
      .ws-svc-photo-frame img {
        width: 100%;
        height: 100%;
        object-fit: cover;
        object-position: center 18%;
        transition: transform 0.4s cubic-bezier(0.22, 1, 0.36, 1);
      }
      .ws-service-card:hover .ws-svc-photo-frame img {
        transform: scale(1.05);
      }
      .ws-svc-photo-frame::after {
        content: "";
        position: absolute;
        inset: auto 0 0 0;
        height: 36%;
        background: linear-gradient(180deg, transparent, rgba(10, 10, 18, 0.72));
        pointer-events: none;
      }
      /* Animated / Interactive VEX Crafter Companion in Custom Order Section */
      .ws-vex-crafter-card {
        display: flex;
        align-items: center;
        gap: 14px;
        margin-top: 18px;
        padding: 14px 16px;
        border-radius: 16px;
        background: var(--bg-surface, rgba(19, 19, 30, 0.85));
        border: 1.5px solid var(--border-crimson, rgba(239, 68, 68, 0.42));
      }
      .ws-vex-crafter-card img {
        width: 112px;
        height: 112px;
        object-fit: contain;
        flex-shrink: 0;
        filter: drop-shadow(0 8px 16px rgba(0, 0, 0, 0.3));
        transition: transform 0.22s ease, opacity 0.18s ease;
      }
      .ws-vex-crafter-card img.is-swap {
        opacity: 0.35;
        transform: scale(0.92);
      }
      .ws-vex-crafter-role {
        font-family: var(--font-mono);
        font-size: 0.68rem;
        font-weight: 700;
        color: var(--accent-red, #ef4444);
        letter-spacing: 0.06em;
        text-transform: uppercase;
      }
      .ws-vex-crafter-copy strong {
        display: block;
        font-family: var(--font-display);
        font-size: 0.98rem;
        margin: 2px 0 4px;
      }
      .ws-vex-crafter-copy p {
        margin: 0;
        font-size: 0.84rem;
        color: var(--text-secondary);
        line-height: 1.42;
      }
    `;
    document.head.appendChild(s);
  }

  function boot() {
    const hero = document.querySelector(".ws-hero");
    if (!hero) return;
    injectStyles();

    // 1. Live animated VEX crafting on PC, crisp transparent WebP on Telegram/mobile WebView
    const oldVex = document.querySelector(".ws-manga-sheet img.ws-vex-img");
    const craftSrc = findAnim("08_VEX_KRAFTYMO");
    const craftStaticHit = (ASSETS.pack_static || []).find((a) => a.stem === "08_VEX_KRAFTYMO");
    const craftStatic = craftStaticHit ? `${BASE}${craftStaticHit.file}` : "";
    const ua = navigator.userAgent || "";
    const lite = Boolean(
      window.DSA_TG_WEBVIEW ||
      document.documentElement.classList.contains("is-tg-webview") ||
      /iPhone|iPad|iPod|Telegram|AyuGram|;\s*wv\)/i.test(ua) ||
      (window.matchMedia?.("(pointer: coarse)").matches && window.innerWidth <= 900)
    );
    if (oldVex) {
      if (lite) {
        if (craftStatic) oldVex.src = craftStatic;
        oldVex.classList.add("dsa-ws-vex-video");
      } else if (craftSrc) {
        const v = document.createElement("video");
        v.className = "dsa-ws-vex-video";
        v.src = craftSrc;
        if (craftStatic) v.poster = craftStatic;
        v.autoplay = true;
        v.loop = true;
        v.muted = true;
        v.playsInline = true;
        v.preload = "none";
        v.setAttribute("aria-label", "Векс у майстерні D&A");
        oldVex.replaceWith(v);
      }
    }

    // 2. Clean textless top-framed artwork on the 4 original service cards (ZERO debug badges or cropped text!)
    const b2k = ASSETS.banners_2k || {};
    const r02 = (ASSETS.rubrics && ASSETS.rubrics["02"] && ASSETS.rubrics["02"].items) || [];
    const r11 = (ASSETS.rubrics && ASSETS.rubrics["11"] && ASSETS.rubrics["11"].items) || [];
    const servicePhotos = [
      { sel: ".ws-service-card.svc-paint", file: (r11[0] && r11[0].file) || b2k.workshop_custom_crafts },
      { sel: ".ws-service-card.svc-cosplay", file: b2k.workshop_oni_mask },
      { sel: ".ws-service-card.svc-3d", file: (r02[0] && r02[0].file) || b2k.cat_handmade_crown },
      { sel: ".ws-service-card.svc-box", file: b2k.cat_pins_merch },
    ];
    servicePhotos.forEach((sp) => {
      const card = document.querySelector(sp.sel);
      if (!card || !sp.file || card.querySelector(".ws-svc-photo-frame")) return;
      card.classList.add("has-ws-photo");
      const frame = document.createElement("div");
      frame.className = "ws-svc-photo-frame";
      frame.innerHTML = `<img src="${BASE}${sp.file}" alt="" loading="lazy">`;
      card.prepend(frame);
    });

    // 3. Living VEX Crafter companion reactive to #ws-service selection
    const formInfo = document.querySelector(".ws-form-info");
    const svcSelect = document.getElementById("ws-service");
    const ui = ASSETS.ui_stickers || {};
    if (formInfo && svcSelect && !formInfo.querySelector(".ws-vex-crafter-card")) {
      const craftReactions = [
        { match: /розпис/i, key: "craft_farbuy", title: "Фарбуємо навічно!", text: "Працюємо стійким текстильним акрилом із термозакріпленням — худі та джинсовка переживуть десятки прань." },
        { match: /косплей|маска|корона/i, key: "craft_aerograf", title: "Аерограф і EVA-foam готові!", text: "Підгонимо посадку під твоє обличчя, додамо патину й матовий лак — витримає весь фест без тиску." },
        { match: /3d|мініатюр/i, key: "craft_druk", title: "Фотополімерний 3D-друк SLA/DLP", text: "Надрукуємо фігурку або мініатюру для НРІ у 8K-деталізації, зашліфуємо та за бажанням зробимо ручний покрас." },
        { match: /бокс|акрил/i, key: "mgr_pakuyu", title: "Зберемо ідеальний подарунок!", text: "Підберемо фігурку, картки, піни й авторський декор під улюблений фендом + бронебійне пакування НП." },
        { match: /.*/, key: "craft_kastom", title: "Нестандартний кастом? Обожнюю!", text: "Опиши ідею або скинь референси — Кумі й команда майстерні розкладуть усе по матеріалах і строках." },
      ];
      const pick = (val) => craftReactions.find((r) => r.match.test(val || "")) || craftReactions[0];
      const initR = pick(svcSelect.value);
      const card = document.createElement("div");
      card.className = "ws-vex-crafter-card";
      card.innerHTML = `
        <img src="${ui[initR.key] ? `${BASE}${ui[initR.key]}` : ""}" alt="Векс-Крафтерка" loading="lazy">
        <div class="ws-vex-crafter-copy">
          <span class="ws-vex-crafter-role"><i class="fas fa-hammer"></i> Векс // Крафтерка майстерні</span>
          <strong>${initR.title}</strong>
          <p>${initR.text}</p>
        </div>
      `;
      formInfo.appendChild(card);

      const imgEl = card.querySelector("img");
      const titleEl = card.querySelector("strong");
      const textEl = card.querySelector("p");
      svcSelect.addEventListener("change", () => {
        const next = pick(svcSelect.value);
        const src = ui[next.key] ? `${BASE}${ui[next.key]}` : "";
        if (src && imgEl) {
          imgEl.classList.add("is-swap");
          setTimeout(() => {
            imgEl.src = src;
            imgEl.classList.remove("is-swap");
          }, 120);
        }
        if (titleEl) titleEl.textContent = next.title;
        if (textEl) textEl.textContent = next.text;
      });
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot, { once: true });
  } else {
    boot();
  }
})();
