/**
 * DsA Store // Єдина конфігурація фронтенду (GitHub Pages + Telegram Direct Auth / Cloudflare Workers)
 *
 * - Без Cloudflare Worker працює реальний 1-в-1 вхід через @VEX_dsa_bot (Magic Link),
 *   офіційний Telegram Login Widget та Telegram Mini App (вшиті адміни -> admin, решта -> customer
 *   або роль із `/site_role` у @VEX_dsa_bot).
 * - Коли підключиш Cloudflare Worker (`services/dsa-api/DEPLOY_CLOUDFLARE.md`), просто впиши URL у `apiBaseUrl`.
 */
window.DSA_CONFIG = {
  apiBaseUrl: "",
  telegramBotUsername: "VEX_dsa_bot",
  // Увімкни `true` лише після прив'язки домену `okkumii.github.io` в @BotFather (/setdomain) для @VEX_dsa_bot
  telegramWidgetEnabled: false,
  adminTelegramIds: [7545877842, 7932505356],
  adminUsernames: ["artist_kumii", "kumiinokizunakumii"],
  // Власниця магазину DsA (Даша): ціни ДО/ПІСЛЯ, схвалення націнки, облік і виплати майстрам
  ownerTelegramIds: [],
  ownerUsernames: ["magazindsa"],
  // Опціонально: вшиті ролі співробітників по ID (або видавай динамічно через `/site_role` у @VEX_dsa_bot)
  staffRoles: {
    // "123456789": { role: "owner", staff_title: "Власниця DsA" }
  },
  defaultMarkupPct: 50,
  inventoryModeDefault: "preview",
  orderTelegramHandle: "magazindsa",
  groupUrl: "https://t.me/+-6z7kCOwj_9iZGMy",
  diaryUrl: "https://t.me/vex_dsa_diary",
  instagramUrl: "https://instagram.com/magazindsa2",
  stickerPackUrl: "https://t.me/addstickers/VEX_STICKERS_BW_MANGA_by_videokumiibot",
  mapsUrl: "https://maps.app.goo.gl/UPBz8SkFmiz5KwFD9",
};
