/**
 * D&A Store // Module 21: Audited VEX Blog Posts, Anime-Radar & Kyiv Event Calendar Dataset
 * Pure declarative dataset + reactive helpers (zero fetch(), file:// & http:// safe).
 * Exposes window.DSA_VEX_BLOG_DATA and dispatches 'dsa:vex-blog-ready'.
 */
(() => {
  "use strict";

  const getBase = () => (typeof window.DSA_BASE === "string" ? window.DSA_BASE : "");
  const getAssets = () => window.DSA_MASTER_ASSETS || {};
  const getConfig = () => window.DSA_CONFIG || {};

  const resolveUrl = (relPath) => {
    if (!relPath || typeof relPath !== "string") return "";
    if (/^(https?:|data:|blob:|mailto:|tg:|\/)/i.test(relPath)) return relPath;
    return `${getBase()}${relPath}`;
  };

  const isAgeUnlocked = () => window.DSA_AGE_UNLOCKED !== false;

  const getCurrentTheme = () => {
    const t = document.documentElement && document.documentElement.dataset
      ? document.documentElement.dataset.theme
      : "";
    if (t === "washi" || t === "neomanga" || t === "obsidian") return t;
    return "obsidian";
  };

  const state = {
    shuffleSeed: 0,
    activeTheme: getCurrentTheme(),
    ageUnlocked: isAgeUnlocked(),
  };

  const buildPosts = () => {
    const BASE = getBase();
    const cfg = getConfig();
    const botUrl = `https://t.me/${cfg.telegramBotUsername || "VEX_dsa_bot"}`;
    const diaryUrl = cfg.diaryUrl || "https://t.me/vex_dsa_diary";
    const groupUrl = cfg.groupUrl || "https://t.me/+-6z7kCOwj_9iZGMy";

    return [
      {
        id: "post-01-dbs-audit",
        rubricCode: "01",
        rubricTitle: "01. Аніме-розбір сезону",
        badge: "FEATURED AUDIT",
        passportBadge: "R01 // КУРАТОР",
        nsfw: false,
        publishedLabel: "Сьогодні · 19:00",
        title: "Dragon Ball Super: повернення Galactic Patrol та що реально варто брати на полицю",
        mobileTitle: "Dragon Ball Super: розбір & полиця",
        stickerTag: "sfw_text",
        preferredStickerId: 413,
        banner2kKey: "cat_figures",
        stampKey: "shinsaku",
        passport: {
          infopovid: "Анонс арки Galactic Patrol та ренесанс колекційних серій Dragon Ball Super",
          sourceType: "Офіційний трейлер + каталог Bandai / Banpresto",
          verifiedDate: "2026-12-28",
          targetAudience: "Колекціонери фігурок, олдскул-фанати шьонену",
        },
        bodyBlocks: [
          "Галактичний патруль повертається в центр сюжету — і разом із ним оживає попит на динамічні фігурки лінійок Grandista та S.H.Figuarts без роздутих «ресел-легенд».",
          "У майстерні DsA ми перевірили свіжі релізи: де реально читається скульпт аури, а де краще взяти кастомну акрилову підставку з ручним градієнтом замість крихкого заводського пластику.",
          "Жодної води й «водички про всесвіт»: тільки живі факти, чесний прайс і один зрозумілий шлях до добірки.",
        ],
        audit: {
          zeroAiCliches: true,
          zeroTruncatedEn: true,
          merchScore: {
            craft: 9,
            demand: 10,
            margin: 8,
            total: 27,
            verdict: "S-Tier реліз для вітрини D&A",
          },
          beforeAfterDiff: {
            beforeLabel: "БУЛО (чернетка з AI-кліше)",
            beforeIssues: [
              "AI-штамп: «Пориньте у неймовірний світ епічних битв...»",
              "Обрізаний EN-токен: «Limit Break...» без перекладу та контексту",
              "3 конкуруючі CTA одночасно (купи, підпишись, замов кастом)",
              "Сирі невідформатовані URL-рядки у тілі поста",
            ],
            beforeText:
              "Пориньте у світ Dragon Ball Super Limit Break... Неймовірна новина для всіх фанатів! Заходьте на https://t.me/vex_dsa_diary та купуйте фігурки https://t.me/VEX_dsa_bot і пишіть у чат https://t.me/+-6z7kCOwj_9iZGMy прямо зараз!!!",
            afterLabel: "СТАЛО (редактура Кумі & Векс)",
            afterFixes: [
              "Конкретний інфопривід: Galactic Patrol + оцінка скульпту",
              "Чиста українська мова без кальки й обірваних англіцизмів",
              "Рівно 1 цільовий CTA на каталог фігурок D&A",
              "Акуратні гіперпосилання у підвалі поста",
            ],
            afterText:
              "Галактичний патруль повертається — разом із новими скульптами Grandista. Ми перевірили якість лиття й підготували добірку для полиці без оверпрайсу.",
          },
        },
        cta: {
          label: "Дивитись фігурки D&A",
          href: `${BASE}catalog/index.html?cat=figures`,
          type: "internal",
        },
        footerLinks: [
          { label: "@VEX_dsa_bot", href: botUrl },
          { label: "Щоденник Векс", href: diaryUrl },
          { label: "Чат DsA", href: groupUrl },
        ],
        voiceScript14s: [
          {
            sec: "0-4s",
            cue: "Sharp synth hit + camera snap",
            line: "Галактичний патруль у ділі, а отже час розчистити полицю під свіжий Дрегон Бол.",
          },
          {
            sec: "4-9s",
            cue: "Bass drop + 360° figure turntable",
            line: "Без AI-води: ми порівняли скульпт, покрас і відібрали лише те, що виглядає дорого наживо.",
          },
          {
            sec: "9-14s",
            cue: "Hanko stamp slam + CTA chime",
            line: "Забирай свою фігурку в каталозі D&A — посилання вже чекає під постом.",
          },
        ],
      },
      {
        id: "post-02-oni-mask",
        rubricCode: "02",
        rubricTitle: "02. Крафт-гайд із майстерні",
        badge: "WORKSHOP LOG",
        passportBadge: "R02 // КРАФТ",
        nsfw: false,
        publishedLabel: "Вчора · 17:30",
        title: "Маска Оні: як ми збираємо броню з EVA-foam, 3D-ікол та акрилової патини",
        mobileTitle: "Маска Оні: крафт із майстерні",
        stickerTag: "sfw_text",
        preferredStickerId: 407,
        banner2kKey: "workshop_oni_mask",
        stampKey: "koubou",
        passport: {
          infopovid: "Розбір 4 етапів виробництва кастомної маски Оні у київській майстерні D&A",
          sourceType: "Власний виробничий лог майстерні DsA",
          verifiedDate: "2026-12-27",
          targetAudience: "Косплеєри, поціновувачі ручного декору та інтер'єрного крафту",
        },
        bodyBlocks: [
          "Базу виводимо з високощільної EVA-foam 5 мм із термоформуванням під посадку обличчя, щоб маска не тиснула навіть після 6 годин на фестивалі.",
          "Ікла й роги друкуємо фотополімерною смолою з армуванням, шліфуємо до 1200-го зерна й задуваємо аерографом у три шари: графіт, ханко-червоний і сухий пензель «старої бронзи».",
          "Фінал — матовий поліуретановий лак і м'яка замшева підкладка всередині. Можна носити на зйомки або вішати на стіну як арт-об'єкт.",
        ],
        audit: {
          zeroAiCliches: true,
          zeroTruncatedEn: true,
          merchScore: {
            craft: 10,
            demand: 9,
            margin: 9,
            total: 28,
            verdict: "Флагман ручної майстерні D&A",
          },
        },
        cta: {
          label: "Замовити кастом-маску",
          href: `${BASE}workshop/index.html#custom-order`,
          type: "internal",
        },
        footerLinks: [
          { label: "@VEX_dsa_bot", href: botUrl },
          { label: "Щоденник Векс", href: diaryUrl },
          { label: "Чат DsA", href: groupUrl },
        ],
        voiceScript14s: [
          {
            sec: "0-4s",
            cue: "Airbrush hiss + heatgun crackle",
            line: "Бачиш цю текстуру сколів на Оні? Це не фільтр — це три шари патини вручну.",
          },
          {
            sec: "4-9s",
            cue: "UV resin curing hum",
            line: "EVA-основа плюс фотополімерні роги: легка на обличчі, але міцна, як броня.",
          },
          {
            sec: "9-14s",
            cue: "Brush tap + workshop bell",
            line: "Оформлюй свій колір і розпис у майстерні D&A — зробимо під твої мірки.",
          },
        ],
      },
      {
        id: "post-04-music-vault",
        rubricCode: "04",
        rubricTitle: "04. Музичний дроп / Сейф Векс",
        badge: "NIGHT VAULT",
        passportBadge: "R04 // СЕЙФ",
        nsfw: false,
        publishedLabel: "2 дні тому · 23:15",
        title: "Сейф Векс: нічний синтвейв із аніме-опенінгів та NFC-брелоки-касети",
        mobileTitle: "Сейф Векс: синт & NFC-касети",
        stickerTag: "sfw_text",
        preferredStickerId: 412,
        banner2kKey: "cat_pins_merch",
        stampKey: "ninki",
        passport: {
          infopovid: "Добірка 6 нічних треків для крафту та міні-тираж акрилових касет із NFC-міткою",
          sourceType: "Кураторський плейлист Векс + тест мерчу DsA",
          verifiedDate: "2026-12-26",
          targetAudience: "Нічні крафтери, меломани, фанати кіберпанк-естетики",
        },
        bodyBlocks: [
          "Коли у майстерні лишається тільки фіолетова УФ-лампа і запах акрилу, Векс дістає касети з японським city-pop, темним синтвейвом і кібер-остами 90-х.",
          "Цього тижня до музичного сейфу додали мікро-дроп пінів та брелоків у вигляді прозорих касет: торкаєшся смартфоном — і одразу відкривається секретний плейлист тижня.",
        ],
        audit: {
          zeroAiCliches: true,
          zeroTruncatedEn: true,
          merchScore: {
            craft: 8,
            demand: 9,
            margin: 9,
            total: 26,
            verdict: "Топовий імпульсний мерч до 450 грн",
          },
        },
        cta: {
          label: "Піни та брелоки DsA",
          href: `${BASE}catalog/index.html?sub=merch_pins`,
          type: "internal",
        },
        footerLinks: [
          { label: "@VEX_dsa_bot", href: botUrl },
          { label: "Щоденник Векс", href: diaryUrl },
          { label: "Чат DsA", href: groupUrl },
        ],
        voiceScript14s: [
          {
            sec: "0-4s",
            cue: "Analog cassette click + warm synth pad",
            line: "Північ на годиннику — відкриваємо музичний сейф Векс на повну гучність.",
          },
          {
            sec: "4-9s",
            cue: "Cyberpunk arpeggio + NFC beep",
            line: "Приклади телефон до нашого касетного брелока і лови живий аніме-синт у навушники.",
          },
          {
            sec: "9-14s",
            cue: "Tape stop + soft glow",
            line: "Тираж обмежений, забирай свій у розділі пінів та аксесуарів D&A.",
          },
        ],
      },
      {
        id: "post-05-holywar-poll",
        rubricCode: "05",
        rubricTitle: "05. Холівар тижня — Poll",
        badge: "COMMUNITY POLL",
        passportBadge: "R05 // ХОЛІВАР",
        nsfw: false,
        publishedLabel: "3 дні тому · 20:00",
        title: "Холівар тижня: олдскульні субтитри чи якісний UA-дубляж + фізична полиця проти цифри?",
        mobileTitle: "Холівар: саби vs UA-дубляж",
        stickerTag: "sfw_text",
        preferredStickerId: 411,
        banner2kKey: "blog_vex_diary",
        stampKey: "ninki",
        passport: {
          infopovid: "Щотижнева дискусія спільноти DsA про формат перегляду аніме та колекціонування",
          sourceType: "Опитування підписників чату DsA",
          verifiedDate: "2026-12-25",
          targetAudience: "Уся спільнота D&A, глядачі UA-озвучок, колекціонери",
        },
        bodyBlocks: [
          "З одного боку — голос японських сейю та звичні субтитри, з іншого — наші студії, які зараз тягнуть інтонації й жарти так, що передивляєшся серії двічі.",
          "Так само і з мерчем: хтось збирає артбуки в папках на диску, а хтось хоче тримати в руках важкий дайс, значок чи том манґи. Голосуй нижче й захищай свою сторону в чаті!",
        ],
        pollOptions: [
          { id: "sub-shelf", label: "Тільки оригінал + саби і жива полиця", votes: 142 },
          { id: "ua-dub-merch", label: "Топлю за UA-дубляж та авторський хендмейд", votes: 189 },
          { id: "hybrid-both", label: "Беру найкраще з обох світів без снобізму", votes: 96 },
        ],
        audit: {
          zeroAiCliches: true,
          zeroTruncatedEn: true,
          merchScore: {
            craft: 7,
            demand: 10,
            margin: 8,
            total: 25,
            verdict: "Максимальне залучення у коментарях",
          },
        },
        cta: {
          label: "Сперечатися в чаті DsA",
          href: groupUrl,
          type: "external",
        },
        footerLinks: [
          { label: "@VEX_dsa_bot", href: botUrl },
          { label: "Щоденник Векс", href: diaryUrl },
          { label: "Чат DsA", href: groupUrl },
        ],
        voiceScript14s: [
          {
            sec: "0-4s",
            cue: "Lightning crack + duel bell",
            line: "Час чесного бою в коментарях: оригінал із сабами чи свіжий український дубляж?",
          },
          {
            sec: "4-9s",
            cue: "Crowd murmur + dice rattle",
            line: "Векс бере попкорн, а ти тисни кнопку в опитуванні — перевіримо, кого в чаті більше.",
          },
          {
            sec: "9-14s",
            cue: "Punchy bass hit",
            line: "Залітай у чат DsA й аргументуй свою позицію без спойлерів!",
          },
        ],
      },
      {
        id: "post-06-nri-kumii",
        rubricCode: "06",
        rubricTitle: "06. Анонс НРІ-партій / Івент-афіша",
        badge: "TTRPG KYIV",
        passportBadge: "R06 // НРІ-АФІША",
        nsfw: false,
        publishedLabel: "4 дні тому · 18:10",
        title: "Офлайн НРІ One-Shot у Києві з Кумі: «Неоновий Шінджюку» + литі смоляні дайси",
        mobileTitle: "НРІ-партія з Кумі у Києві",
        stickerTag: "sfw_text",
        preferredStickerId: 416,
        banner2kKey: "cat_dice_nri",
        stampKey: "gentei",
        passport: {
          infopovid: "Набір за стіл на авторський ваншот від @artist_kumii у форматі кіберпанк-містики",
          sourceType: "Організаторський анонс клубу-майстерні D&A",
          verifiedDate: "2026-12-24",
          targetAudience: "Гравці D&D / Cyberpunk Red, новачки та майстри столів",
        },
        bodyBlocks: [
          "Збираємо 6 сміливців на 4-годинну сесію у Києві: дощові дахи корпорацій, прокляті сервери, живі мініатюри з нашого 3D-принтера та настільна мапа з підсвіткою.",
          "Кожен гравець тестує свіжі ручнолиті набори d20 зі скляними гранями та червоним глітером із майстерні DsA. Порог входу дружній — прегени й куби вже на столі.",
        ],
        audit: {
          zeroAiCliches: true,
          zeroTruncatedEn: true,
          merchScore: {
            craft: 9,
            demand: 9,
            margin: 9,
            total: 27,
            verdict: "Висока конверсія в набори дайсів і ширми",
          },
        },
        cta: {
          label: "Обрати дайси для НРІ",
          href: `${BASE}catalog/index.html?sub=merch_dice`,
          type: "internal",
        },
        footerLinks: [
          { label: "@VEX_dsa_bot", href: botUrl },
          { label: "Щоденник Векс", href: diaryUrl },
          { label: "Чат DsA", href: groupUrl },
        ],
        voiceScript14s: [
          {
            sec: "0-4s",
            cue: "D20 dice roll on wooden table",
            line: "Критична одиниця чи двадцятка? Перевіримо вже цієї суботи на живому НРІ-столі з Кумі.",
          },
          {
            sec: "4-9s",
            cue: "Rain ambience + neon hum",
            line: "Кіберпанк-ваншот у Києві, авторські мініатюри та наші смоляні дайси в дії.",
          },
          {
            sec: "9-14s",
            cue: "Critical hit chime",
            line: "Вільних місць усього шість — хапай свій набір кубів у каталозі D&A.",
          },
        ],
      },
      {
        id: "post-09-price-guide",
        rubricCode: "09",
        rubricTitle: "09. Прайс-гід хендмейду",
        badge: "TRANSPARENT MATH",
        passportBadge: "R09 // ПРАЙС-ГІД",
        nsfw: false,
        publishedLabel: "5 днів тому · 16:00",
        title: "Скільки реально коштує хендмейд: розкладаємо матеріали, години друку й чесну націнку",
        mobileTitle: "Прайс-гід: чесна ціна крафту",
        stickerTag: "sfw_text",
        preferredStickerId: 407,
        banner2kKey: "workshop_custom_crafts",
        stampKey: "koubou",
        passport: {
          infopovid: "Відкрита калькуляція собівартості кастомної фігурки та прикраси без прихованих доплат",
          sourceType: "Фінансова модель майстерні DsA",
          verifiedDate: "2026-12-23",
          targetAudience: "Клієнти індивідуальних замовлень, крафтери, партнери",
        },
        bodyBlocks: [
          "Чому авторська мініатюра чи маска не коштує як штамповка з мас-маркету? Показуємо без туману: 8–14 годин фотополімерного або FDM-друку, видалення підтримок без сколів, ґрунт, тришаровий розпис пензлем та УФ-фініш.",
          "У D&A майстер отримує чесну оплату за кожну годину ручної роботи, а фіксована прозора націнка магазину тримає пакування, гарантію цілісності й сервіс.",
        ],
        audit: {
          zeroAiCliches: true,
          zeroTruncatedEn: true,
          merchScore: {
            craft: 10,
            demand: 8,
            margin: 9,
            total: 27,
            verdict: "Знімає 90% заперечень щодо ціни кастому",
          },
        },
        cta: {
          label: "Розрахувати свій кастом",
          href: `${BASE}workshop/index.html`,
          type: "internal",
        },
        footerLinks: [
          { label: "@VEX_dsa_bot", href: botUrl },
          { label: "Щоденник Векс", href: diaryUrl },
          { label: "Чат DsA", href: groupUrl },
        ],
        voiceScript14s: [
          {
            sec: "0-4s",
            cue: "Mechanical caliper click",
            line: "Жодних цін «зі стелі» — показуємо чесну математику кожного замовлення у майстерні D&A.",
          },
          {
            sec: "4-9s",
            cue: "3D printer stepper motor rhythm",
            line: "Смола, шліфування, годинний розпис пензлем і бронебійна коробка до твоїх дверей.",
          },
          {
            sec: "9-14s",
            cue: "Warm chord + stamp",
            line: "Заглянь у майстерню D&A і збери прозорий прорахунок під свою ідею.",
          },
        ],
      },
      {
        id: "post-15-spring-drop",
        rubricCode: "15",
        rubricTitle: "15. Нова колекція / Дроп товару",
        badge: "FRESH DROP",
        passportBadge: "R15 // ДРОП",
        nsfw: false,
        publishedLabel: "6 днів тому · 14:20",
        title: "Весняний дроп мерчу DsA: подвійні акрилові стенди, голографічні картки та емаль-піни",
        mobileTitle: "Дроп DsA: стенди, карти, піни",
        stickerTag: "sfw_text",
        preferredStickerId: 412,
        banner2kKey: "cat_acrylic_merch",
        stampKey: "shinsaku",
        passport: {
          infopovid: "Поповнення вітрини новими партіями акрилового мерчу й лімітованих голо-карток",
          sourceType: "Складський облік D&A Store",
          verifiedDate: "2026-12-22",
          targetAudience: "Постійні покупці, мисливці за дропами, поціновувачі стендів",
        },
        bodyBlocks: [
          "Новий заїзд акрилу з двостороннім УФ-друком і захисною плівкою: кольори не вицвітають під настільною лампою, а фігурка Векс на підставці чітко тримає паз без люфту.",
          "Плюс у коробках доїхали голографічні колекційні картки та важкі металеві піни з подвійною застібкою-метеликом — не загубляться навіть на рюкзаку в метро.",
        ],
        audit: {
          zeroAiCliches: true,
          zeroTruncatedEn: true,
          merchScore: {
            craft: 9,
            demand: 10,
            margin: 9,
            total: 28,
            verdict: "Локомотив продажів тижня",
          },
        },
        cta: {
          label: "Відкрити каталог дропу",
          href: `${BASE}catalog/index.html`,
          type: "internal",
        },
        footerLinks: [
          { label: "@VEX_dsa_bot", href: botUrl },
          { label: "Щоденник Векс", href: diaryUrl },
          { label: "Чат DsA", href: groupUrl },
        ],
        voiceScript14s: [
          {
            sec: "0-4s",
            cue: "Cardboard slice + sparkle swoosh",
            line: "Свіжа коробка щойно на полицях D&A — акрилові стенди, піни й голографічний блиск.",
          },
          {
            sec: "4-9s",
            cue: "Acrylic snap + metallic clink",
            line: "Щільний друк без зсувів, міцні застібки на пінах і нуль крихкого пластику.",
          },
          {
            sec: "9-14s",
            cue: "Fast glitch chime",
            line: "Увесь дроп уже в каталозі — встигни забрати першим.",
          },
        ],
      },
      {
        id: "post-16-ecchi-21plus",
        rubricCode: "16",
        rubricTitle: "16. 21+ Ecchi колекція",
        badge: "21+ UNLOCKED",
        passportBadge: "R16 // 21+ VAULT",
        nsfw: true,
        publishedLabel: "Сьогодні · 23:45",
        title: "21+ Сейф Векс: колекційні дакімакури, артбуки без цензури та гострі стікери",
        mobileTitle: "21+ Сейф: дакімакури & стікери",
        stickerTag: "nsfw_text",
        preferredStickerId: 442,
        banner2kKey: "cat_cosplay_2",
        stampKey: "gentei",
        passport: {
          infopovid: "Відкритий огляд 21+ колекційного сегменту та прозорих стікерів Векс (розблоковано за замовчуванням)",
          sourceType: "Модерована 21+ колекція D&A Store",
          verifiedDate: "2026-12-29",
          targetAudience: "Дорослі колекціонери 21+, учасники закритих дропів",
        },
        bodyBlocks: [
          "У D&A режим 21+ відкритий одразу, без зайвих квестів: показуємо чесні прев'ю тканинних наволочок Peach Skin / 2-Way Tricot для дакімакур, лімітованих артбуків і фансервіс-фігурок.",
          "Окремий хіт цього тижня — 114 відібраних та промодерованих 21+ стікерів Векс із живими українськими підписами для Telegram. Можна одразу переглянути або приховати одним перемикачем у шапці.",
        ],
        audit: {
          zeroAiCliches: true,
          zeroTruncatedEn: true,
          merchScore: {
            craft: 9,
            demand: 10,
            margin: 10,
            total: 29,
            verdict: "Найвища маржинальність і повторні замовлення",
          },
        },
        cta: {
          label: "Відкрити 21+ стікерпак",
          href: `${BASE}stickers/index.html?bucket=nsfw_text`,
          type: "internal",
        },
        footerLinks: [
          { label: "@VEX_dsa_bot", href: botUrl },
          { label: "Щоденник Векс", href: diaryUrl },
          { label: "Чат DsA", href: groupUrl },
        ],
        voiceScript14s: [
          {
            sec: "0-4s",
            cue: "Velvet snap + low neon bass",
            line: "Північ уже близько, тож 21+ сейф Векс відкрито без жодних заморочок.",
          },
          {
            sec: "4-9s",
            cue: "Silk rustle + camera shutter",
            line: "Тканинні дакімакури, сміливі артбуки й понад сотня гарячих стікерів українською.",
          },
          {
            sec: "9-14s",
            cue: "Wink chime + soft synth fade",
            line: "Заглядай у 21+ колекцію D&A та додавай пак до свого телеграму.",
          },
        ],
      },
    ];
  };

  const buildAnimeRadar = () => {
    const BASE = getBase();
    return [
      {
        id: "radar-dandadan",
        titleUa: "Дандадан",
        titleJp: "ダンダダン (Dandadan)",
        mobileTitle: "Дандадан // FanVoxUA",
        seasonTag: "ОНҐОЇНГ · TOP HYPE",
        filterTags: ["ongoing", "dub_ua", "top_merch"],
        studiosUa: ["FanVoxUA", "Amanogawa"],
        dubScore: "9.6 / 10",
        format: "TV · 12+ серій",
        weekdayUa: "Щочетверга",
        synopsisUa:
          "Шалена містика, НЛО та скажений темп анімації Science SARU. Український дубляж ідеально витягує комедійні перепалки Момо й Окаруна.",
        merchTieIn: {
          label: "Неонові піни та акрилові чарми",
          href: `${BASE}catalog/index.html?sub=merch_pins`,
          rubricCode: "15",
        },
        banner2kKey: "cat_pins_merch",
      },
      {
        id: "radar-frieren",
        titleUa: "Проводжальниця Фрірен",
        titleJp: "葬送のフリーレン (Sousou no Frieren)",
        mobileTitle: "Фрірен // DniproFilm",
        seasonTag: "ЗОЛОТА КЛАСИКА · UA DUB",
        filterTags: ["dub_ua", "top_merch"],
        studiosUa: ["DniproFilm", "UA Dub"],
        dubScore: "9.8 / 10",
        format: "TV · 28 серій",
        weekdayUa: "Вихідні марафони",
        synopsisUa:
          "Тиха магія часу, спогади про загін героїв та бездоганний саундтрек. Повільний темп, який хочеться втілити в ювелірному крафті на полицю.",
        merchTieIn: {
          label: "Підвіски-посохи та ручний крафт",
          href: `${BASE}catalog/index.html?cat=handmade`,
          rubricCode: "02",
        },
        banner2kKey: "cat_handmade_crown",
      },
      {
        id: "radar-solo-leveling",
        titleUa: "Підняття рівня наодинці",
        titleJp: "俺だけレベルアップな件 (Solo Leveling: Arise)",
        mobileTitle: "Solo Leveling // Clan UA",
        seasonTag: "ЕКШН-ХІТ · СЕЗОН",
        filterTags: ["ongoing", "dub_ua", "top_merch"],
        studiosUa: ["Clan UA", "Cikava Ideya"],
        dubScore: "9.4 / 10",
        format: "TV · Арка Arise",
        weekdayUa: "Щосуботи",
        synopsisUa:
          "Тіньова армія Сон Джін-Ву, контрастне фіолетове світло й рейди данжів — те, що найкраще виглядає у темному скульпті та важкому металі.",
        merchTieIn: {
          label: "Темні фігурки та металеві дайси",
          href: `${BASE}catalog/index.html?cat=figures`,
          rubricCode: "01",
        },
        banner2kKey: "cat_figures",
      },
      {
        id: "radar-apothecary",
        titleUa: "Монолог травниці",
        titleJp: "薬屋のひとりごと (Kusuriya no Hitorigoto)",
        mobileTitle: "Монолог травниці // InariDub",
        seasonTag: "ІНТЕЛЕКТ-ХІТ · DUB",
        filterTags: ["ongoing", "dub_ua"],
        studiosUa: ["InariDub"],
        dubScore: "9.5 / 10",
        format: "TV · Детектив",
        weekdayUa: "Щоп'ятниці",
        synopsisUa:
          "Палацові інтриги, отрути й харизма Маомао. Чистий захват для поціновувачів паперової естетики ваші, емалі та затишних чайних аксесуарів.",
        merchTieIn: {
          label: "Ваші-закладки, піни та чайний крафт",
          href: `${BASE}catalog/index.html?cat=handmade`,
          rubricCode: "09",
        },
        banner2kKey: "workshop_custom_crafts",
      },
    ];
  };

  const buildKyivEvents = () => {
    const BASE = getBase();
    const cfg = getConfig();
    const diaryUrl = cfg.diaryUrl || "https://t.me/vex_dsa_diary";

    return [
      {
        id: "evt-kyiv-fancon-market",
        title: "FanCon / Kyiv Anime Market Weekend",
        mobileTitle: "FanCon Kyiv Market",
        dateIso: "2027-01-16",
        dateLabel: "16–17 Січня",
        timeLabel: "11:00 – 20:00",
        districtVenue: "ВДНГ, Павільйон 4 · стенд D&A + фотозона Векс",
        category: "festival",
        eventFilterType: "fest",
        priceLabel: "Вхід за квитком фесту",
        spotsLeft: 42,
        isPast: false,
        nsfw: false,
        rubricCode: "06",
        banner2kKey: "events_festival",
        ctaHref: `${BASE}catalog/index.html`,
      },
      {
        id: "evt-kyiv-nri-shinjuku",
        title: "НРІ One-Shot: «Неоновий Шінджюку» з Кумі",
        mobileTitle: "НРІ з Кумі: Неоновий Шінджюку",
        dateIso: "2027-01-23",
        dateLabel: "23 Січня",
        timeLabel: "15:00 – 19:30",
        districtVenue: "Поділ · клуб-майстерня DsA",
        category: "ttrpg",
        eventFilterType: "nri",
        priceLabel: "450 грн (дайси у подарунок)",
        spotsLeft: 6,
        isPast: false,
        nsfw: false,
        rubricCode: "06",
        banner2kKey: "cat_dice_nri",
        ctaHref: `${BASE}catalog/index.html?sub=merch_dice`,
      },
      {
        id: "evt-kyiv-oni-workshop",
        title: "Майстер-клас: Розпис маски Оні та везеринг",
        mobileTitle: "МК: Розпис маски Оні",
        dateIso: "2027-01-30",
        dateLabel: "30 Січня",
        timeLabel: "14:00 – 18:00",
        districtVenue: "Київ · Майстерня D&A (матеріали включені)",
        category: "workshop",
        eventFilterType: "craft",
        priceLabel: "790 грн",
        spotsLeft: 8,
        isPast: false,
        nsfw: false,
        rubricCode: "02",
        banner2kKey: "workshop_oni_mask",
        ctaHref: `${BASE}workshop/index.html#custom-order`,
      },
      {
        id: "evt-kyiv-cosplay-swap",
        title: "D&A Cosplay & Photo-Meet + TCG Swap",
        mobileTitle: "Cosplay Photo-Meet + TCG Swap",
        dateIso: "2027-02-06",
        dateLabel: "6 Лютого",
        timeLabel: "13:00 – 17:30",
        districtVenue: "Золоті Ворота / Парк Шевченка",
        category: "market",
        eventFilterType: "fest",
        priceLabel: "Вільний вхід",
        spotsLeft: 24,
        isPast: false,
        nsfw: false,
        rubricCode: "06",
        banner2kKey: "cat_cosplay_1",
        ctaHref: `${BASE}catalog/index.html?cat=tcg`,
      },
      {
        id: "evt-kyiv-synth-gacha",
        title: "Нічний Сейф Векс: Synthwave & Gacha-лотерея",
        mobileTitle: "Нічний Сейф & Gacha",
        dateIso: "2027-02-13",
        dateLabel: "13 Лютого",
        timeLabel: "21:00 – 01:00",
        districtVenue: "Почайна + прямий стрім у @vex_dsa_diary",
        category: "festival",
        eventFilterType: "fest",
        priceLabel: "300 грн / 1 Gacha-спін",
        spotsLeft: 18,
        isPast: false,
        nsfw: false,
        rubricCode: "04",
        banner2kKey: "blog_vex_diary",
        ctaHref: diaryUrl,
      },
      {
        id: "evt-kyiv-21plus-showcase",
        title: "Закритий 21+ Art & Sticker Showcase",
        mobileTitle: "21+ Art & Sticker Showcase",
        dateIso: "2027-02-20",
        dateLabel: "20 Лютого",
        timeLabel: "20:00 – 23:30",
        districtVenue: "Київ · Вечірній камерний формат D&A",
        category: "workshop",
        eventFilterType: "craft",
        priceLabel: "500 грн (пак 21+ стікерів)",
        spotsLeft: 12,
        isPast: false,
        nsfw: true,
        rubricCode: "16",
        banner2kKey: "cat_cosplay_2",
        ctaHref: `${BASE}stickers/index.html?bucket=nsfw_text`,
      },
    ];
  };

  const posts = buildPosts();
  const animeRadar = buildAnimeRadar();
  const kyivEvents = buildKyivEvents();

  const pickRubricItem = (rubricCode, shuffleSeed, fallbackKey) => {
    const assets = getAssets();
    const ageOk = isAgeUnlocked();
    const rubrics = assets.rubrics || {};
    const group = rubrics[rubricCode];
    const seed = Number.isFinite(Number(shuffleSeed)) ? Number(shuffleSeed) : state.shuffleSeed;

    if (group && Array.isArray(group.items) && group.items.length > 0) {
      const pool = ageOk ? group.items : group.items.filter((item) => !item.nsfw);
      if (pool.length > 0) {
        const idx = Math.abs(seed) % pool.length;
        const picked = pool[idx];
        return {
          url: resolveUrl(picked.file),
          item: picked,
          rubricTitle: group.title || "",
          source: "rubric_406",
        };
      }
    }

    const banners2k = assets.banners_2k || {};
    const key = fallbackKey && banners2k[fallbackKey] ? fallbackKey : "blog_vex_diary";
    const file = banners2k[key] || "assets/banners_2k/blog_vex_diary.webp";
    return {
      url: resolveUrl(file),
      item: null,
      rubricTitle: "",
      source: "banner_2k",
    };
  };

  const getBannerForPost = (postOrCode, shuffleSeed) => {
    const post =
      typeof postOrCode === "string"
        ? posts.find((p) => p.id === postOrCode || p.rubricCode === postOrCode) || {
            rubricCode: postOrCode,
            banner2kKey: "blog_vex_diary",
          }
        : postOrCode || { rubricCode: "01", banner2kKey: "blog_vex_diary" };

    if (post.nsfw && !isAgeUnlocked()) {
      const banners2k = (getAssets().banners_2k) || {};
      const safeFile = banners2k.blog_vex_diary || "assets/banners_2k/blog_vex_diary.webp";
      return {
        url: resolveUrl(safeFile),
        item: null,
        locked: true,
        source: "age_locked_fallback",
      };
    }

    const postIdx = Math.max(0, posts.indexOf(post));
    const effectiveSeed =
      (Number.isFinite(Number(shuffleSeed)) ? Number(shuffleSeed) : state.shuffleSeed) + postIdx * 3;
    const res = pickRubricItem(post.rubricCode, effectiveSeed, post.banner2kKey);
    res.locked = false;
    return res;
  };

  const getBannerForRadar = (radarOrId, shuffleSeed) => {
    const item =
      typeof radarOrId === "string"
        ? animeRadar.find((r) => r.id === radarOrId) || animeRadar[0]
        : radarOrId || animeRadar[0];
    const code = (item && item.merchTieIn && item.merchTieIn.rubricCode) || "01";
    const idx = Math.max(0, animeRadar.indexOf(item));
    const seed = (Number.isFinite(Number(shuffleSeed)) ? Number(shuffleSeed) : state.shuffleSeed) + idx * 5;
    return pickRubricItem(code, seed, item.banner2kKey);
  };

  const getBannerForEvent = (eventOrId, shuffleSeed) => {
    const ev =
      typeof eventOrId === "string"
        ? kyivEvents.find((e) => e.id === eventOrId) || kyivEvents[0]
        : eventOrId || kyivEvents[0];

    if (ev && ev.nsfw && !isAgeUnlocked()) {
      return {
        url: resolveUrl("assets/banners_2k/events_festival.webp"),
        item: null,
        locked: true,
        source: "age_locked_fallback",
      };
    }
    const idx = Math.max(0, kyivEvents.indexOf(ev));
    const seed = (Number.isFinite(Number(shuffleSeed)) ? Number(shuffleSeed) : state.shuffleSeed) + idx * 7;
    return pickRubricItem(ev.rubricCode || "06", seed, ev.banner2kKey || "events_festival");
  };

  const getThemeStamp = (themeOverride, stampName) => {
    const theme = themeOverride || getCurrentTheme();
    const variant = theme === "washi" || theme === "neomanga" ? "ink" : "white";
    const allowed = ["shinsaku", "gentei", "ninki", "koubou", "manga", "mise", "ryuu", "katana"];
    const baseKey = allowed.includes(stampName) ? stampName : "shinsaku";
    const brandKey = `stamp_${baseKey}_${variant}`;
    const brand = getAssets().brand || {};
    const file = brand[brandKey] || `assets/brand/${brandKey}.webp`;
    return resolveUrl(file);
  };

  const getStickerForPost = (postOrId) => {
    const post =
      typeof postOrId === "string"
        ? posts.find((p) => p.id === postOrId) || posts[0]
        : postOrId || posts[0];

    const assets = getAssets();
    const moderated = Array.isArray(assets.moderated_stickers) ? assets.moderated_stickers : [];
    const animList = Array.isArray(assets.pack_anim) ? assets.pack_anim : [];
    const unlocked = isAgeUnlocked();

    const wantNsfw = Boolean(post.nsfw) && unlocked;
    const targetBucket = wantNsfw ? "nsfw_text" : "sfw_text";

    let sticker =
      moderated.find((s) => s.id === post.preferredStickerId && (unlocked || !s.nsfw)) ||
      moderated.find((s) => s.bucket === targetBucket) ||
      moderated.find((s) => unlocked || !s.nsfw) ||
      null;

    const wantPack = wantNsfw ? "21PLUS" : "SFW";
    const anim =
      animList.find((a) => a.pack === wantPack) ||
      animList.find((a) => unlocked || a.pack !== "21PLUS") ||
      null;

    return {
      sticker,
      anim,
      url: sticker ? resolveUrl(sticker.file) : resolveUrl("vex_pose_front.png"),
      animUrl: anim ? resolveUrl(anim.file) : "",
    };
  };

  const getVoiceTimeline = (postId) => {
    const post = posts.find((p) => p.id === postId) || posts[0];
    return Array.isArray(post.voiceScript14s) ? post.voiceScript14s.slice() : [];
  };

  const getVisiblePosts = () => {
    const unlocked = isAgeUnlocked();
    return unlocked ? posts.slice() : posts.filter((p) => !p.nsfw);
  };

  const getVisibleEvents = (filterType) => {
    const unlocked = isAgeUnlocked();
    const list = unlocked ? kyivEvents.slice() : kyivEvents.filter((e) => !e.nsfw);
    if (!filterType || filterType === "all") return list;
    return list.filter((e) => e.eventFilterType === filterType || e.category === filterType);
  };

  const getFilteredRadar = (filterTag) => {
    if (!filterTag || filterTag === "all") return animeRadar.slice();
    return animeRadar.filter(
      (r) => Array.isArray(r.filterTags) && r.filterTags.includes(filterTag)
    );
  };

  const triggerVexReaction = (type, text, stickerObj) => {
    const detail = {
      type: type || "blog",
      text: text || "Векс зацінила вибір!",
      sticker: stickerObj || "",
    };
    window.dispatchEvent(new CustomEvent("dsa:vex-react", { detail }));
    return detail;
  };

  const helpers = {
    getBase,
    resolveUrl,
    isAgeUnlocked,
    getCurrentTheme,
    getShuffleSeed: () => state.shuffleSeed,
    getBannerForPost,
    getBannerForRadar,
    getBannerForEvent,
    getThemeStamp,
    getStickerForPost,
    getVoiceTimeline,
    getVisiblePosts,
    getVisibleEvents,
    getFilteredRadar,
    triggerVexReaction,
  };

  const syncGlobal = (emitReady) => {
    state.activeTheme = getCurrentTheme();
    state.ageUnlocked = isAgeUnlocked();

    window.DSA_VEX_BLOG_DATA = {
      version: "1.0.0",
      auditedAt: "2026-12-29",
      posts,
      animeRadar,
      kyivEvents,
      helpers,
      get visiblePosts() {
        return getVisiblePosts();
      },
      get visibleEvents() {
        return getVisibleEvents("all");
      },
    };

    if (emitReady) {
      window.dispatchEvent(
        new CustomEvent("dsa:vex-blog-ready", {
          detail: {
            postsCount: posts.length,
            visiblePostsCount: getVisiblePosts().length,
            radarCount: animeRadar.length,
            eventsCount: getVisibleEvents("all").length,
          },
        })
      );
    }
  };

  syncGlobal(true);

  if (!window.__DSA_VEX_BLOG_LISTENERS_BOUND__) {
    window.__DSA_VEX_BLOG_LISTENERS_BOUND__ = true;

    window.addEventListener("dsa:age-change", (e) => {
      if (e && e.detail && typeof e.detail.unlocked === "boolean") {
        state.ageUnlocked = e.detail.unlocked;
      } else {
        state.ageUnlocked = isAgeUnlocked();
      }
      syncGlobal(false);
      window.dispatchEvent(
        new CustomEvent("dsa:vex-blog-updated", {
          detail: { reason: "age-change", unlocked: state.ageUnlocked },
        })
      );
    });

    window.addEventListener("dsa:theme-change", (e) => {
      state.activeTheme =
        e && e.detail && e.detail.theme ? e.detail.theme : getCurrentTheme();
      syncGlobal(false);
      window.dispatchEvent(
        new CustomEvent("dsa:vex-blog-updated", {
          detail: { reason: "theme-change", theme: state.activeTheme },
        })
      );
    });

    window.addEventListener("dsa:banners-shuffle", () => {
      state.shuffleSeed = (state.shuffleSeed + 1) % 100000;
      syncGlobal(false);
      window.dispatchEvent(
        new CustomEvent("dsa:vex-blog-updated", {
          detail: { reason: "banners-shuffle", shuffleSeed: state.shuffleSeed },
        })
      );
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => syncGlobal(true), { once: true });
  }
})();
