/**
 * D&A Store // Module 11: Clean 3D Depth Parallax Hero & Live Animated VEX Storytelling
 * - Strictly preserves 1-to-1 release copy & clean composition (ZERO tech tags or mood-button clutter!)
 * - Live transparent 720p VP9 WebM VEX reacts organically to hovering CTA buttons and clicks
 * - Subtle multi-layer 3D parallax (Hero 2K workshop backdrop + foreground animated VEX)
 */
(() => {
  "use strict";

  const ASSETS = window.DSA_MASTER_ASSETS;
  if (!ASSETS) return;
  const BASE = window.DSA_BASE || "";

  const STORY_STATES = [
    {
      stem: "01_VEX_PRYVIT",
      quote: "«Йоу! Залітай у каталог або тисни на мене — підкажу, де найжирніший мерч DsA!»",
    },
    {
      stem: "02_VEX_VOHON",
      quote: "«Свіжі японські фігурки й рідкісні бустери вже чекають на полицях на Даринку!»",
    },
    {
      stem: "08_VEX_KRAFTYMO",
      quote: "«Не знайшов потрібної речі? Наші майстри зроблять кастом під твій тайтл!»",
    },
    {
      stem: "03_VEX_KRYT_D20",
      quote: "«Любиш НРІ? Заглядай на партії з Кумі та обирай поліедричні дайси у каталозі!»",
    },
    {
      stem: "06_VEX_ZATSYNY",
      quote: "«Усі фігурки — оригінал із Японії, а крихкі посилки пакуємо бронебійно для НП!»",
    },
    {
      stem: "04_VEX_KAVY",
      quote: "«Забігай до нас на Даринок щодня з 10:00 до 20:00 — підберемо ідеальний подарунок!»",
    },
  ];

  const HOVER_TRIGGERS = [
    {
      sel: '.hero-cta-row a[href*="catalog"]',
      stem: "17_VEX_POHNALY",
      quote: "«Погнали в каталог! Фігурки, картки TCG, хендмейд і косплей в одному місці!»",
    },
    {
      sel: '.hero-cta-row a[href*="workshop"]',
      stem: "08_VEX_KRAFTYMO",
      quote: "«У майстерні D&A розписуємо одяг, робимо маски Оні, корони та 3D-крафт!»",
    },
    {
      sel: '.hero-cta-row a[href*="cabinet"]',
      stem: "13_VEX_BAZA",
      quote: "«Вхід через Telegram за секунду — без паролів, одразу видно замовлення та обране!»",
    },
  ];

  function findAnim(stem) {
    const list = ASSETS.pack_anim || [];
    const hit = list.find((a) => a.stem === stem) || list[0];
    return hit ? `${BASE}${hit.file}` : "";
  }

  function findStatic(stem) {
    const list = ASSETS.pack_static || [];
    const hit = list.find((a) => a.stem === stem) || list[0];
    return hit ? `${BASE}${hit.file}` : "";
  }

  function isWebViewOrLiteMedia() {
    const ua = navigator.userAgent || "";
    const tg = Boolean(window.DSA_TG_WEBVIEW || document.documentElement.classList.contains("is-tg-webview"));
    const ios = /iPhone|iPad|iPod/i.test(ua);
    const mobileCoarse = Boolean(window.matchMedia?.("(pointer: coarse)").matches && window.innerWidth <= 900);
    return tg || ios || mobileCoarse;
  }

  function injectStyles() {
    if (document.getElementById("dsa-hero-3d-clean-css")) return;
    const s = document.createElement("style");
    s.id = "dsa-hero-3d-clean-css";
    s.textContent = `
      #hero {
        position: relative;
      }
      .dsa-hero-photo-backdrop {
        position: absolute;
        inset: 0;
        z-index: 0;
        pointer-events: none;
        overflow: hidden;
      }
      .dsa-hero-photo-backdrop img {
        width: 106%;
        height: 106%;
        margin: -3%;
        object-fit: cover;
        object-position: center 22%;
        opacity: 0.24;
        filter: saturate(1.08);
        transform: translate(var(--hpx, 0px), var(--hpy, 0px));
        transition: transform 0.35s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.35s ease;
      }
      .dsa-hero-photo-backdrop::after {
        content: "";
        position: absolute;
        inset: 0;
        background:
          linear-gradient(92deg, rgba(6, 6, 11, 0.94) 0%, rgba(6, 6, 11, 0.78) 54%, rgba(6, 6, 11, 0.45) 100%),
          linear-gradient(180deg, rgba(6, 6, 11, 0.25) 0%, rgba(6, 6, 11, 0.92) 100%);
      }
      html[data-theme="washi"] .dsa-hero-photo-backdrop img {
        opacity: 0.14;
      }
      html[data-theme="washi"] .dsa-hero-photo-backdrop::after {
        background:
          linear-gradient(92deg, rgba(244, 239, 230, 0.96) 0%, rgba(244, 239, 230, 0.85) 56%, rgba(244, 239, 230, 0.62) 100%),
          linear-gradient(180deg, rgba(244, 239, 230, 0.3) 0%, rgba(244, 239, 230, 0.95) 100%);
      }
      body.fx-clean .dsa-hero-photo-backdrop img {
        transform: none !important;
      }
    `;
    document.head.appendChild(s);
  }

  function boot() {
    const hero = document.getElementById("hero");
    const stage = document.getElementById("vex-stage");
    if (!hero || !stage) return;

    injectStyles();

    // 1. Subtle 2K Workshop depth backdrop behind Hero
    const heroBgFile = ASSETS.banners_2k && ASSETS.banners_2k.hero_neon_workshop;
    if (heroBgFile && !hero.querySelector(".dsa-hero-photo-backdrop")) {
      const bgWrap = document.createElement("div");
      bgWrap.className = "dsa-hero-photo-backdrop";
      bgWrap.setAttribute("aria-hidden", "true");
      const img = document.createElement("img");
      img.src = `${BASE}${heroBgFile}`;
      img.alt = "";
      img.loading = "lazy";
      bgWrap.appendChild(img);
      hero.prepend(bgWrap);
    }

    // 2. Interactive VEX: VP9 Alpha WebM on Desktop PC; crisp transparent WebP poses on Telegram/Android WebView & iOS (zero GPU crash!)
    const showcase = stage.querySelector(".mascot-stage-showcase");
    const oldImg = showcase && showcase.querySelector("img.hero-mascot-img, img.dsa-vex-static-img");
    const quoteText = document.getElementById("vex-quote-text");
    const quoteBtn = document.getElementById("vex-quote-btn");
    if (!showcase) return;

    let storyIdx = 0;
    const lite = isWebViewOrLiteMedia();
    let mediaEl;

    if (lite) {
      mediaEl = oldImg || document.createElement("img");
      mediaEl.className = "dsa-vex-static-img";
      mediaEl.alt = "Маскот Векс — D&A Store";
      mediaEl.loading = "eager";
      mediaEl.decoding = "sync";
      const initSrc = findStatic(STORY_STATES[0].stem);
      if (initSrc && mediaEl.getAttribute("src") !== initSrc) mediaEl.src = initSrc;
      if (!oldImg) showcase.appendChild(mediaEl);
    } else {
      const video = document.createElement("video");
      video.className = "dsa-vex-live-video";
      video.autoplay = true;
      video.loop = true;
      video.muted = true;
      video.playsInline = true;
      video.preload = "metadata";
      video.poster = findStatic(STORY_STATES[0].stem);
      video.setAttribute("aria-label", "Маскот Векс — D&A Store");
      video.src = findAnim(STORY_STATES[0].stem);
      if (oldImg) oldImg.replaceWith(video);
      else showcase.appendChild(video);
      mediaEl = video;
    }

    function setStory(stem, quote) {
      const src = lite ? findStatic(stem) : findAnim(stem);
      if (src && mediaEl.getAttribute("src") !== src) {
        mediaEl.classList.add("is-switching");
        setTimeout(() => {
          if (!lite) mediaEl.poster = findStatic(stem);
          mediaEl.src = src;
          if (!lite && typeof mediaEl.play === "function") mediaEl.play().catch(() => {});
          mediaEl.classList.remove("is-switching");
        }, 110);
      }
      if (quoteText && quote) {
        quoteText.textContent = quote;
      }
    }

    function nextStory() {
      storyIdx = (storyIdx + 1) % STORY_STATES.length;
      setStory(STORY_STATES[storyIdx].stem, STORY_STATES[storyIdx].quote);
    }

    mediaEl.addEventListener("click", nextStory);
    if (quoteBtn) {
      quoteBtn.addEventListener("click", (e) => {
        e.stopImmediatePropagation();
        nextStory();
      }, true);
    }

    // 3. Organic CTA hover storytelling (desktop pointer)
    if (!lite) {
      HOVER_TRIGGERS.forEach((tr) => {
        const el = document.querySelector(tr.sel);
        if (!el) return;
        el.addEventListener("mouseenter", () => setStory(tr.stem, tr.quote));
      });
    }

    // 4. Subtle mouse parallax on Hero backdrop (desktop only)
    if (!lite && !window.matchMedia?.("(pointer: coarse)").matches) {
      hero.addEventListener("pointermove", (e) => {
        if (document.body.classList.contains("fx-clean")) return;
        const r = hero.getBoundingClientRect();
        const nx = (e.clientX - r.left) / r.width - 0.5;
        const ny = (e.clientY - r.top) / r.height - 0.5;
        hero.style.setProperty("--hpx", `${(-nx * 16).toFixed(1)}px`);
        hero.style.setProperty("--hpy", `${(-ny * 10).toFixed(1)}px`);
      }, { passive: true });
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot, { once: true });
  } else {
    boot();
  }
})();
