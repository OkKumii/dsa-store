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
    if (post.banner2kKey && ASSETS.banners_2k && ASSETS.banners_2k[post.banner2kKey]) {
      return resolve(ASSETS.banners_2k[post.banner2kKey]);
    }
    const r = ASSETS.rubrics && ASSETS.rubrics[post.rubricCode];
    if (r && r.items && r.items.length) return resolve(r.items[0].file);
    return resolve((ASSETS.banners_2k && ASSETS.banners_2k.blog_vex_diary) || "vex_pose_front.png");
  }

  function stickerForPost(post) {
    const ui = ASSETS.ui_stickers || {};
    const statics = ASSETS.pack_static || [];
    const byStem = (stem) => {
      const h = statics.find((s) => s.stem === stem);
      return h ? resolve(h.file) : "";
    };
    const code = String(post.rubricCode || "");
    if (code === "01") return resolve(ui.blog_svizhi || ui.blog_stylus) || byStem("06_VEX_ZATSYNY");
    if (code === "02") return resolve(ui.craft_aerograf || ui.craft_mayster) || byStem("08_VEX_KRAFTYMO");
    if (code === "04") return resolve(ui.blog_strim || ui.blog_laptop) || byStem("26_VEX_ROK_N_ROL");
    if (code === "05") return resolve(ui.blog_novyny || ui.blog_ideya) || byStem("09_VEX_KHMM");
    if (code === "06") return resolve(ui.nri_talant || ui.nri_d20_bakh) || byStem("03_VEX_KRYT_D20");
    if (code === "09") return resolve(ui.mgr_do_pislya || ui.craft_kastom) || byStem("13_VEX_BAZA");
    if (code === "15") return resolve(ui.mgr_limitka || ui.mgr_zamovlyay) || byStem("02_VEX_VOHON");
    if (code === "16") return byStem("06_VEX_OY_ZAYSHOV") || byStem("04_VEX_HARYACHE");
    return resolve(ui.blog_stylus || ui.blog_laptop) || byStem("27_VEX_ZAPYSALA");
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

    // Live animated VEX Blogger on PC, crisp transparent WebP on Telegram/mobile WebView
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
        vexSlot.innerHTML = `<img src="${resolve(diaryStatic.file)}" alt="Векс — редакторка блогу" style="width:100%;height:100%;object-fit:contain;">`;
      } else if (diaryAnim) {
        const posterAttr = diaryStatic ? ` poster="${resolve(diaryStatic.file)}"` : "";
        vexSlot.innerHTML = `<video src="${resolve(diaryAnim.file)}"${posterAttr} autoplay loop muted playsinline preload="none" aria-label="Векс веде щоденник"></video>`;
      }
    }

    const blogData = window.DSA_VEX_BLOG_DATA || {};
    const posts = typeof blogData.getPosts === "function" ? blogData.getPosts() : (blogData.posts || []);
    const events = typeof blogData.getEvents === "function" ? blogData.getEvents() : (blogData.events || []);

    const cats = [
      { id: "all", label: "Усі дописи", codes: null },
      { id: "anime", label: "Аніме & Холівар", codes: ["01", "05"] },
      { id: "craft", label: "Майстерня & Ціни", codes: ["02", "09"] },
      { id: "music", label: "Музика", codes: ["04"] },
      { id: "nri", label: "НРІ & Івенти", codes: ["06"] },
      { id: "drops", label: "Дропи мерчу", codes: ["15"] },
      { id: "ecchi", label: "Колекція 21+", codes: ["16"] },
    ];
    let activeCat = "all";

    function openPost(post) {
      if (!modal || !bmContent) return;
      bmImg.src = coverForPost(post);
      const p = post.passport || {};
      const cleanRubric = (post.rubricTitle || "").replace(/^\d+\.\s*/, "");
      const stickerSrc = stickerForPost(post);
      const rawBlocks = Array.isArray(post.bodyBlocks) ? post.bodyBlocks : [];
      const leadBlock = rawBlocks[0] ? `<p class="vex-post-lead">${rawBlocks[0]}</p>` : "";
      const restBlocks = rawBlocks.slice(1).map((b) => `<p class="vex-post-para">${b}</p>`).join("");

      const voiceArr = Array.isArray(post.voiceScript14s) ? post.voiceScript14s : [];
      const voiceHtml = voiceArr.length
        ? `<div class="blog-voice-card">
            <strong><i class="fas fa-microphone-lines"></i> Голосове від Векс у каналі (0:14)</strong>
            <div class="vex-voice-lines">
              ${voiceArr
                .map(
                  (seg) =>
                    `<div class="vex-voice-row"><span class="vex-voice-sec">${seg.sec || ""}</span><span>«${seg.line || ""}»</span></div>`
                )
                .join("")}
            </div>
          </div>`
        : "";

      const rawHref = (post.cta && (post.cta.href || post.cta.url)) || "https://t.me/VEX_dsa_bot";
      const isExternal = /^https?:\/\//i.test(rawHref);
      const ctaHref = isExternal ? rawHref : resolve(rawHref);
      const ctaLabel = (post.cta && post.cta.label) || "Написати Векс у Telegram";
      const footerLinksHtml = Array.isArray(post.footerLinks) && post.footerLinks.length
        ? `<div class="vex-post-footer-links">
            ${post.footerLinks
              .map((lnk) => `<a href="${lnk.href}" target="_blank" rel="noopener"><i class="fab fa-telegram-plane"></i> ${lnk.label}</a>`)
              .join("")}
          </div>`
        : "";

      bmContent.innerHTML = `
        <div class="vex-post-author-bar">
          ${stickerSrc ? `<img src="${stickerSrc}" alt="Векс-блогерка" class="vex-post-author-sticker">` : ""}
          <div class="vex-post-author-meta">
            <span class="section-kicker">${cleanRubric} · ${post.publishedLabel || "Щоденник Векс"}</span>
            <div class="vex-post-author-line"><strong>ВЕКС</strong> · Редакторка &amp; Блогерка @vex_dsa_diary</div>
          </div>
        </div>
        <h2 class="vex-post-modal-title">${post.title}</h2>
        ${leadBlock}
        ${restBlocks}
        ${p.infopovid ? `<div class="blog-passport-box"><strong>📌 Інфопривід:</strong> ${p.infopovid}${p.targetAudience ? `<br><strong>🎯 Для кого:</strong> ${p.targetAudience}` : ""}</div>` : ""}
        ${voiceHtml}
        <div class="vex-post-cta-bar">
          <a href="${ctaHref}" ${isExternal ? 'target="_blank" rel="noopener"' : ""} class="btn btn-primary">${ctaLabel} <i class="fas fa-arrow-right"></i></a>
          <a href="../catalog/index.html" class="btn btn-secondary">Увесь каталог</a>
        </div>
        ${footerLinksHtml}
      `;
      modal.classList.add("is-open");
    }

    if (bmClose) bmClose.addEventListener("click", () => modal.classList.remove("is-open"));
    if (modal) modal.addEventListener("click", (e) => { if (e.target === modal) modal.classList.remove("is-open"); });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && modal && modal.classList.contains("is-open")) {
        modal.classList.remove("is-open");
      }
    });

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

      const activeDef = cats.find((c) => c.id === activeCat) || cats[0];
      const list = !activeDef.codes ? posts : posts.filter((p) => activeDef.codes.includes(p.rubricCode));
      grid.innerHTML = "";
      if (!list.length) {
        const emptyImg = resolve((ASSETS.ui_stickers || {}).empty_frame_pusto || "");
        grid.innerHTML = `<div class="blog-empty-box">${emptyImg ? `<img src="${emptyImg}" alt="Тут пусто">` : ""}<p>У цій рубриці поки порожньо — Векс вже готує новий допис!</p></div>`;
        return;
      }
      list.forEach((post) => {
        const card = document.createElement("article");
        card.className = "blog-article-card cyber-card";
        card.setAttribute("data-tilt", "3");
        const cleanRubric = (post.rubricTitle || "").replace(/^\d+\.\s*/, "");
        const excerpt = (post.bodyBlocks && post.bodyBlocks[0]) || "";
        const stickerSrc = stickerForPost(post);
        const hasVoice = Array.isArray(post.voiceScript14s) && post.voiceScript14s.length > 0;
        card.innerHTML = `
          <div class="blog-card-media">
            <img src="${coverForPost(post)}" alt="${post.title}" loading="lazy">
            <span class="blog-card-tag">${cleanRubric}</span>
            ${stickerSrc ? `<img src="${stickerSrc}" alt="" class="blog-card-vex-sticker" loading="lazy" aria-hidden="true">` : ""}
          </div>
          <div class="blog-card-body">
            <div class="blog-card-meta-row">
              <span class="blog-card-meta"><i class="fas fa-pen-nib"></i> Векс · ${post.publishedLabel || "Щоденник"}</span>
              ${hasVoice ? `<span class="blog-voice-pill"><i class="fas fa-microphone"></i> 0:14</span>` : ""}
            </div>
            <h3>${post.title}</h3>
            <p>${excerpt}</p>
            <div class="blog-card-foot">
              <span>${(post.cta && post.cta.label) || "Читати допис"}</span>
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
