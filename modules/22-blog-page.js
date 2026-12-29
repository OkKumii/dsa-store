/**
 * D&A Store // Module 22: Clean Storefront Blog & VEX Diary Controller
 * - Customer-facing editorial feed backed by window.DSA_VEX_BLOG_DATA + real rubric banners
 * - Clean article reader modal with Passport info + companion 14s VEX voice note
 * - Upcoming Kyiv Events & TTRPG sessions calendar (ZERO developer/audit clutter!)
 */
(() => {
  "use strict";

  const ASSETS = window.DSA_MASTER_ASSETS || {};
  const BASE = window.DSA_BASE || "../";

  function resolve(p) {
    if (!p) return "";
    if (/^(https?:|\/|\.\.\/)/.test(p)) return p;
    return `${BASE}${p}`;
  }

  function coverForPost(post) {
    const r = ASSETS.rubrics && ASSETS.rubrics[post.rubricCode];
    if (r && r.items && r.items.length) return resolve(r.items[0].file);
    if (post.banner2kKey && ASSETS.banners_2k && ASSETS.banners_2k[post.banner2kKey]) {
      return resolve(ASSETS.banners_2k[post.banner2kKey]);
    }
    return resolve((ASSETS.banners_2k && ASSETS.banners_2k.blog_vex_diary) || "vex_pose_front.png");
  }

  function boot() {
    const grid = document.getElementById("blog-posts-grid");
    const filters = document.getElementById("blog-filters");
    const evGrid = document.getElementById("blog-events-grid");
    const modal = document.getElementById("blog-modal");
    const bmImg = document.getElementById("bm-img");
    const bmContent = document.getElementById("bm-content");
    const bmClose = document.getElementById("bm-close");
    if (!grid) return;

    // Live animated VEX on PC, crisp transparent WebP on Telegram/mobile WebView
    const vexSlot = document.getElementById("blog-hero-vex");
    const diaryAnim = (ASSETS.pack_anim || []).find((a) => a.stem === "27_VEX_ZAPYSALA") || (ASSETS.pack_anim || [])[0];
    const diaryStatic = (ASSETS.pack_static || []).find((a) => a.stem === "27_VEX_ZAPYSALA") || (ASSETS.pack_static || [])[0];
    const ua = navigator.userAgent || "";
    const lite = Boolean(
      window.DSA_TG_WEBVIEW ||
      document.documentElement.classList.contains("is-tg-webview") ||
      /iPhone|iPad|iPod|Telegram|AyuGram|;\s*wv\)/i.test(ua) ||
      (window.matchMedia?.("(pointer: coarse)").matches && window.innerWidth <= 900)
    );
    if (vexSlot) {
      if (lite && diaryStatic) {
        vexSlot.innerHTML = `<img src="${resolve(diaryStatic.file)}" alt="Векс веде щоденник" style="width:100%;height:100%;object-fit:contain;">`;
      } else if (diaryAnim) {
        const posterAttr = diaryStatic ? ` poster="${resolve(diaryStatic.file)}"` : "";
        vexSlot.innerHTML = `<video src="${resolve(diaryAnim.file)}"${posterAttr} autoplay loop muted playsinline preload="none" aria-label="Векс веде щоденник"></video>`;
      }
    }

    const blogData = window.DSA_VEX_BLOG_DATA || {};
    const posts = typeof blogData.getPosts === "function" ? blogData.getPosts() : (blogData.posts || []);
    const events = typeof blogData.getEvents === "function" ? blogData.getEvents() : (blogData.events || []);

    const cats = [
      { id: "all", label: "Усі дописи" },
      { id: "01", label: "Аніме-розбір" },
      { id: "02", label: "Майстерня" },
      { id: "06", label: "НРІ & Івенти" },
      { id: "15", label: "Дропи мерчу" },
      { id: "16", label: "Колекція 21+" },
    ];
    let activeCat = "all";

    function openPost(post) {
      if (!modal || !bmContent) return;
      bmImg.src = coverForPost(post);
      const p = post.passport || {};
      const blocks = (post.bodyBlocks || []).map((b) => `<p>${b}</p>`).join("");
      const voiceText = post.voiceScript
        ? (Array.isArray(post.voiceScript.segments)
            ? post.voiceScript.segments.map((s) => `${s.time || ""} ${s.line || s.text || ""}`).join(" ")
            : (post.voiceScript.fullText || post.voiceScript.hook || ""))
        : "";
      const ctaUrl = (post.cta && post.cta.url) || "https://t.me/VEX_dsa_bot";
      const ctaLabel = (post.cta && post.cta.label) || "Написати Векс у Telegram";

      bmContent.innerHTML = `
        <span class="section-kicker">${(post.rubricTitle || "").replace(/^\d+\.\s*/, "")} · ${post.publishedLabel || ""}</span>
        <h2 style="font-family:var(--font-display);font-size:1.35rem;line-height:1.25;">${post.title}</h2>
        ${p.infopovid ? `<div class="blog-passport-box"><strong>Деталі:</strong> ${p.infopovid}${p.sourceType ? `<br><strong>Джерело:</strong> ${p.sourceType}` : ""}</div>` : ""}
        ${blocks}
        ${voiceText ? `<div class="blog-voice-card"><strong><i class="fas fa-microphone"></i> Голосове від Векс у каналі (0:14)</strong>${voiceText}</div>` : ""}
        <div style="display:flex;gap:10px;flex-wrap:wrap;padding-top:6px;">
          <a href="${ctaUrl}" target="_blank" rel="noopener" class="btn btn-primary">${ctaLabel}</a>
          <a href="../catalog/index.html" class="btn btn-secondary">Перейти у каталог</a>
        </div>
      `;
      modal.classList.add("is-open");
    }

    if (bmClose) bmClose.addEventListener("click", () => modal.classList.remove("is-open"));
    if (modal) modal.addEventListener("click", (e) => { if (e.target === modal) modal.classList.remove("is-open"); });

    function renderPosts() {
      filters.innerHTML = cats
        .map((c) => `<button type="button" class="blog-chip ${c.id === activeCat ? "is-active" : ""}" data-cat="${c.id}">${c.label}</button>`)
        .join("");
      filters.querySelectorAll("[data-cat]").forEach((b) => {
        b.addEventListener("click", () => {
          activeCat = b.dataset.cat;
          renderPosts();
        });
      });

      const list = activeCat === "all" ? posts : posts.filter((p) => p.rubricCode === activeCat);
      grid.innerHTML = "";
      list.forEach((post) => {
        const card = document.createElement("article");
        card.className = "blog-article-card cyber-card";
        card.setAttribute("data-tilt", "3");
        const cleanRubric = (post.rubricTitle || "").replace(/^\d+\.\s*/, "");
        const excerpt = (post.bodyBlocks && post.bodyBlocks[0]) || "";
        card.innerHTML = `
          <div class="blog-card-media">
            <img src="${coverForPost(post)}" alt="${post.title}" loading="lazy">
            <span class="blog-card-tag">${cleanRubric}</span>
          </div>
          <div class="blog-card-body">
            <span class="blog-card-meta">${post.publishedLabel || "Щоденник Векс"}</span>
            <h3>${post.title}</h3>
            <p>${excerpt}</p>
            <div class="blog-card-foot">
              <span>Читати допис</span>
              <i class="fas fa-arrow-right"></i>
            </div>
          </div>
        `;
        card.addEventListener("click", () => openPost(post));
        grid.appendChild(card);
      });
    }

    function renderEvents() {
      if (!evGrid) return;
      const b2k = ASSETS.banners_2k || {};
      const fallbackImgs = [b2k.events_festival, b2k.cat_dice_nri, b2k.workshop_oni_mask];
      evGrid.innerHTML = "";
      events.slice(0, 6).forEach((ev, i) => {
        const img = ev.bannerFile ? resolve(ev.bannerFile) : resolve(fallbackImgs[i % fallbackImgs.length]);
        const card = document.createElement("article");
        card.className = "event-card cyber-card";
        card.setAttribute("data-tilt", "3");
        card.innerHTML = `
          <div class="event-photo">${img ? `<img src="${img}" alt="${ev.title || ""}" loading="lazy">` : ""}</div>
          <div class="event-body">
            <span class="event-meta">${ev.dateLabel || ev.date || "Незабаром"} · ${ev.location || "Київ, Даринок"}</span>
            <h3>${ev.title || "Подія D&A"}</h3>
            <p>${ev.summary || ev.description || ""}</p>
          </div>
        `;
        evGrid.appendChild(card);
      });
    }

    renderPosts();
    renderEvents();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot, { once: true });
  } else {
    boot();
  }
})();
