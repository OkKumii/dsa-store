/* ==========================================================================
   D&A Store - Catalog Interactive Script (Multi-select, Tags Search & Dice)
   ========================================================================== */

document.addEventListener("DOMContentLoaded", () => {
    // 1. Unified Database of products with tags for enhanced searching
    const products = [
        // -------------------------------------------------------------
        // I. ВЛАСНА МАЙСТЕРНЯ (3D-ДРУК, АМІГУРУМІ, КРАФТ, СОЛОДОЩІ)
        // -------------------------------------------------------------
        {
            id: 1,
            title: 'Готична гостроверха корона "Dark Thorn"',
            category: 'handmade',
            subcategory: 'handmade_jewelry',
            price: 780,
            image: '',
            description: 'Авторська готична тіара, виготовлена на фотополімерному 3D-принтері. Глибокий чорний матовий фініш, легка та міцна конструкція для косплею і вечірок.',
            tags: ['корона', 'готика', '3d друк', 'косплей', 'dark fantasy', 'чорний', 'аксесуар', 'майстерня', 'тіара', 'ручна робота']
        },
        {
            id: 2,
            title: 'Корона-ореол "Gothic Halo & Roses"',
            category: 'handmade',
            subcategory: 'handmade_jewelry',
            price: 1250,
            image: '',
            description: 'Розкішна корона-ореол (Halo Crown) з довгими чорними променями, оксамитовими трояндами та філігранними акцентами. Ідеальна для фотосесій та сцени.',
            tags: ['halo crown', 'ореол', 'троянди', 'фотосесія', 'готика', 'крафт', 'майстерня', 'ручна робота', 'корона']
        },
        {
            id: 3,
            title: 'В\'язаний Бафомет "Lilith Horns" (Амігурумі)',
            category: 'handmade',
            subcategory: 'handmade_toys',
            price: 420,
            image: '',
            description: 'Ексклюзивний м\'який Бафомет ручної роботи. Зв\'язаний з чорно-червоної пряжі з вишитою пентаграмою на лобі, виразними рогами та хвостиком.',
            tags: ['бафомет', 'амігурумі', 'іграшка', 'демон', 'готика', 'ручна робота', 'плюш', 'майстерня', 'брелок']
        },
        {
            id: 4,
            title: 'В\'язаний мікро-Ктулху "Deep Sea"',
            category: 'handmade',
            subcategory: 'handmade_toys',
            price: 360,
            image: '',
            description: 'Ніжний та моторошний водночас володар безодні ручної в\'язки. Бірюзова пряжа, виразні оченята та гнучкі щупальця. Оснащений карабіном.',
            tags: ['ктулху', 'амігурумі', 'брелок', 'лавкрафт', 'зелений', 'бірюзовий', 'щупальця', 'майстерня', 'ручна робота']
        },
        {
            id: 5,
            title: 'В\'язаний гелловінський гарбузик "Jack"',
            category: 'handmade',
            subcategory: 'handmade_toys',
            price: 180,
            image: '',
            description: 'Теплий затишний осінній гарбузик ручної роботи з м\'якої гіпоалергенної пряжі. Чудовий сувенір до Гелловіну та атмосферного декору полички.',
            tags: ['гарбуз', 'хелловін', 'осінь', 'декор', 'амігуруми', 'помаранчевий', 'майстерня', 'ручна робота', 'іграшка']
        },
        {
            id: 6,
            title: 'Торбинка-косметичка "Punk Skulls"',
            category: 'handmade',
            subcategory: 'handmade_bags',
            price: 340,
            image: '',
            description: 'Містка торбинка з авторської цупкої панк-тканини з черепами. Надійна металева блискавка та підкладка. Зручно для дайсів, косметики та дрібниць.',
            tags: ['панк', 'черепи', 'косметичка', 'сумка', 'чорний', 'текстиль', 'крафт', 'майстерня', 'аксесуар']
        },
        {
            id: 7,
            title: 'Сумка з намистин "Midnight Onyx"',
            category: 'handmade',
            subcategory: 'handmade_bags',
            price: 820,
            image: '',
            description: 'Каркасна сумочка ручної роботи, сплетена з міцних глянцевих чорних намистин з ефектом огранювання оніксу. Металевий надійний замочок.',
            tags: ['сумка', 'намистини', 'чорний', 'онікс', 'готика', 'авторська робота', 'ручна робота', 'майстерня']
        },
        {
            id: 8,
            title: 'Епоксидний брелок "Cat Paw Glitter"',
            category: 'handmade',
            subcategory: 'handmade_candles',
            price: 160,
            image: '',
            description: 'Об\'ємний авторський брелок «лапка котика» з прозорої ювелірної епоксидної смоли з переливчастим рожевим та срібним глітером.',
            tags: ['лапка', 'котик', 'епоксидна смола', 'смола', 'глітер', 'рожевий', 'брелок', 'майстерня', 'хендмейд']
        },
        {
            id: 9,
            title: 'Мініатюра дракона "Emerald Whelp" (3D-друк & Розпис)',
            category: 'handmade',
            subcategory: 'handmade_dice',
            price: 480,
            image: '',
            description: 'Колекційна фентезі-мініатюра молодого дракона. Надрукована високою точністю на фотополімерному принтері та вручну розписана смарагдово-золотим акрилом.',
            tags: ['дракон', 'мініатюра', 'dnd', 'днд', 'розпис', '3d друк', 'смола', 'смарагдовий', 'майстерня', 'ручна робота']
        },
        {
            id: 10,
            title: 'Арт-печиво "Твоє передбачення: Stitch"',
            category: 'merch',
            subcategory: 'merch_tea',
            price: 65,
            image: '',
            description: 'Хрустке розписне печиво ручної роботи з їстівним арт-принтом Стіча. Всередині на вас чекає захований свиток із персональним магічним передбаченням!',
            tags: ['печиво', 'передбачення', 'стіч', 'смаколик', 'подарунок', 'солодощі', 'майстерня']
        },
        {
            id: 11,
            title: 'Крафтовий чай "Ельфійський жасмин" (Баночка)',
            category: 'merch',
            subcategory: 'merch_tea',
            price: 110,
            image: '',
            description: 'Добірний крупнолистовий зелений чай з сушеними пуп\'янками білого жасмину в герметичній скляній баночці. Свіжий квітковий настій для затишних вечорів.',
            tags: ['чай', 'зелений', 'жасмин', 'крафт', 'напій', 'баночка', 'майстерня', 'подарунок']
        },
        {
            id: 12,
            title: 'Лоток для дайсів "Dragon\'s Lair" (Dice Tray)',
            category: 'merch',
            subcategory: 'merch_dice',
            price: 290,
            image: '',
            description: 'Шестикутний розбірний лоток для кидання кубиків з якісної екошкіри та м\'якого чорного оксамитового дна на сталевих кутових кнопках.',
            tags: ['дайс трей', 'лоток', 'кубики', 'dnd', 'днд', 'шкіра', 'настільні ігри', 'dice tray']
        },

        // -------------------------------------------------------------
        // II. АЛЬТЕРНАТИВНА & ГОТИЧНА БІЖУТЕРІЯ (ФІКСОВАНІ ЦІНИ 140-190 ГРН)
        // -------------------------------------------------------------
        {
            id: 13,
            title: 'Перстень "Ouroboros Serpent"',
            category: 'cosplay',
            subcategory: 'cosplay_accessories',
            price: 150,
            image: '',
            description: 'Вічна змія, що кусає власний хвіст. Деталізований ювелірний сплав із чорнінням луски. Зручний безрозмірний регульований обідок.',
            tags: ['перстень', 'кільце', 'змія', 'уроборос', 'готика', 'чорнений', 'регульований', 'біжутерія', 'магазин']
        },
        {
            id: 14,
            title: 'Готичне кільце "Black Spider Crystal"',
            category: 'cosplay',
            subcategory: 'cosplay_accessories',
            price: 150,
            image: '',
            description: 'Містичний павук із гранчастим темно-оніксовим кристалом на спинці. Створює яскравий темний акцент на пальцях.',
            tags: ['кільце', 'павук', 'кристал', 'готика', 'чорний', 'перстень', 'магазин', 'біжутерія']
        },
        {
            id: 15,
            title: 'Фаланговий перстень "Skeleton Claw"',
            category: 'cosplay',
            subcategory: 'cosplay_accessories',
            price: 180,
            image: '',
            description: 'Повнорозмірний рухомий шарнірний кіготь скелета на весь палець. Згинається синхронно з рухами кисті. Культова річ у панк та готичному стилі.',
            tags: ['фалангове кільце', 'кіготь', 'скелет', 'шарнір', 'панк', 'готика', 'перстень', 'кільце']
        },
        {
            id: 16,
            title: 'Кафф на вухо "Elven Vine"',
            category: 'cosplay',
            subcategory: 'cosplay_accessories',
            price: 140,
            image: '',
            description: 'Витончена срібляста ельфійська лоза, що огортає вушну раковину. Фіксується застібкою-кліпсою без необхідності проколу вуха.',
            tags: ['кафф', 'ельф', 'лоза', 'вухо', 'без проколу', 'срібний', 'сережки', 'косплей']
        },
        {
            id: 17,
            title: 'Кафф "Shadow Dragon"',
            category: 'cosplay',
            subcategory: 'cosplay_accessories',
            price: 160,
            image: '',
            description: 'Чорний матовий дракон з розправленими крилами, що тримається за вушко. Кріплення кліпсою без проколу. Стильний унісекс аксесуар.',
            tags: ['кафф', 'дракон', 'чорний', 'готика', 'крила', 'альт', 'без проколу', 'сережки']
        },
        {
            id: 18,
            title: 'Сережки "Gothic Cross & Chains"',
            category: 'cosplay',
            subcategory: 'cosplay_accessories',
            price: 150,
            image: '',
            description: 'Асиметричні сережки з довгими підвісними тоненькими сталевими ланцюжками та полірованими хрестами у гранж/готичній естетиці.',
            tags: ['сережки', 'хрест', 'ланцюжки', 'асиметрія', 'панк', 'готика', 'прикраси']
        },
        {
            id: 19,
            title: 'Металева шпилька канзаші "Moon Butterfly"',
            category: 'handmade',
            subcategory: 'handmade_jewelry',
            price: 210,
            image: '',
            description: 'Традиційна японська металева шпилька для фіксації зачіски, оздоблена ажурним метеликом, перламутровими намистинами та дзвониками.',
            tags: ['шпилька', 'заколка', 'канзаші', 'волосся', 'метелик', 'срібло', 'японія', 'прикраса']
        },
        {
            id: 20,
            title: 'Чорний оксамитовий чокер "Lace Cross"',
            category: 'cosplay',
            subcategory: 'cosplay_accessories',
            price: 190,
            image: '',
            description: 'Готична прикраса на шию з чорного мережива з металевою підвіскою-хрестом. Регульована довжина.',
            tags: ['чокер', 'прикраса', 'хрест', 'мереживо', 'готика', 'аксесуар', 'чорний']
        },

        // -------------------------------------------------------------
        // III. D&D ТА НАСТІЛЬНІ КУБИКИ (НАБОРИ D20 ПО 350 ГРН)
        // -------------------------------------------------------------
        {
            id: 21,
            title: 'Набір d20 кубиків "Emerald & Gold" (7 шт + мішечок)',
            category: 'merch',
            subcategory: 'merch_dice',
            price: 350,
            image: '',
            description: 'Преміальний набір із 7 поліедричних кубиків (d4–d20) з глибоким смарагдовим мармуровим відливом та золотими цифрами. У комплекті чорний оксамитовий мішечок з золотим драконом.',
            tags: ['кубики', 'дайси', 'dnd', 'днд', 'd20', 'смарагд', 'золото', 'мішечок', 'настільні ігри', 'rpg']
        },
        {
            id: 22,
            title: 'Набір d20 кубиків "Abyssal Purple" (7 шт + мішечок)',
            category: 'merch',
            subcategory: 'merch_dice',
            price: 350,
            image: '',
            description: 'Комплект із 7 кубиків з переливом фіолетового та чорного перламутру. Золочені контрастні цифри та захисний оксамитовий мішечок з вишивкою.',
            tags: ['кубики', 'дайси', 'dnd', 'днд', 'd20', 'фіолетовий', 'перламутр', 'настілки', 'мішечок', 'rpg']
        },
        {
            id: 23,
            title: 'Набір d20 кубиків "Blood Ruby Crystal" (7 шт + мішечок)',
            category: 'merch',
            subcategory: 'merch_dice',
            price: 350,
            image: '',
            description: 'Напівпрозорі насичено-рубінові гральні кубики з внутрішнім мерехтінням глітеру та чіткими білими гранями. Фірмовий мішечок у комплекті.',
            tags: ['кубики', 'дайси', 'dnd', 'днд', 'd20', 'рубін', 'червоний', 'кристал', 'мішечок', 'настільні ігри']
        },
        {
            id: 24,
            title: 'Крафтовий набір кубиків "Gothic Blood" (DnD Dice Set)',
            category: 'handmade',
            subcategory: 'handmade_dice',
            price: 650,
            image: '',
            description: 'Ексклюзивні кубики ручної роботи з епоксидної смоли з реалістичною імітацією крапель крові всередині та готичними срібними цифрами.',
            tags: ['кубики', 'dice', 'dnd', 'днд', 'настільні ігри', 'епоксидна смола', 'кров', 'готика', 'ручна робота', 'rpg', 'майстерня']
        },

        // -------------------------------------------------------------
        // IV. ЕМАЛЬОВАНІ МЕТАЛЕВІ ПІНИ (СТЕНД ПО 200 ГРН)
        // -------------------------------------------------------------
        {
            id: 25,
            title: 'Емальований пін "Dungeon Meshi - Marcille"',
            category: 'merch',
            subcategory: 'merch_pins',
            price: 200,
            image: '',
            description: 'Високоякісний металевий значок з твердої гарячої емалі. Забавний та культовий вираз обличчя ельфійки Марсіль. Подвійне надійне кріплення.',
            tags: ['пін', 'значок', 'емаль', 'dungeon meshi', 'підземелля смакоти', 'марсіль', 'ельфійка', 'аніме', 'металевий значок']
        },
        {
            id: 26,
            title: 'Емальований пін "Dungeon Meshi - Senshi"',
            category: 'merch',
            subcategory: 'merch_pins',
            price: 200,
            image: '',
            description: 'Деталізований емалевий пін безстрашного кулінара-гнома Сенші з його вірним казаном. Стійкі кольори, полірований метал.',
            tags: ['пін', 'значок', 'dungeon meshi', 'підземелля смакоти', 'сенші', 'гном', 'кулінарія', 'емаль']
        },
        {
            id: 27,
            title: 'Емальований пін "Witch Hat Atelier - Coco"',
            category: 'merch',
            subcategory: 'merch_pins',
            price: 200,
            image: '',
            description: 'Ніжний значок юної чарівниці Коко в її гостроверхому капелюсі. Золотистий контур, насичена бірюзова та біла емаль.',
            tags: ['пін', 'значок', 'witch hat atelier', 'ательє чаклунських капелюхів', 'коко', 'магія', 'капелюх', 'емаль']
        },
        {
            id: 28,
            title: 'Емальований пін "Chainsaw Man - Reze Bomb"',
            category: 'merch',
            subcategory: 'merch_pins',
            price: 200,
            image: '',
            description: 'Чорний метал та виразна емаль із загадковим поглядом дівчини-бомби Резе. Преміальне виконання для рюкзаків, худі та курток.',
            tags: ['пін', 'значок', 'chainsaw man', 'людина бензопила', 'резе', 'бомба', 'емаль', 'аніме']
        },
        {
            id: 29,
            title: 'Емальований пін "Jujutsu Kaisen - Sukuna"',
            category: 'merch',
            subcategory: 'merch_pins',
            price: 200,
            image: '',
            description: 'Металевий пін із зухвалою посмішкою Короля Проклять Рьомена Сукуни. Чорні та багряні акценти емалі, міцні фіксатори.',
            tags: ['пін', 'значок', 'jujutsu kaisen', 'магічна битва', 'сукуна', 'прокляття', 'ітадорі', 'емаль']
        },

        // -------------------------------------------------------------
        // V. TCG, БУСТЕРИ ТА КОЛЕКЦІЙНІ КАРТКИ
        // -------------------------------------------------------------
        {
            id: 30,
            title: 'Бустер колекційних карток "Sousou no Frieren"',
            category: 'merch',
            subcategory: 'merch_cards',
            price: 90,
            image: '',
            description: 'Оригінальний фольгований запечатаний пак з 5 картками за мотивами «Проводжальниці Фрірен». Шанс випадіння рідкісних голографічних артів!',
            tags: ['картки', 'карти', 'бустер', 'frieren', 'фрірен', 'tcg', 'колекціонування', 'фольга']
        },
        {
            id: 31,
            title: 'Бустер колекційних карток "One Piece Dressrosa"',
            category: 'merch',
            subcategory: 'merch_cards',
            price: 100,
            image: '',
            description: 'Запечатаний пак офіційної серії One Piece Dressrosa Arc. Яскраві металізовані картки Луффі, Зоро, Дофламінго та команди.',
            tags: ['картки', 'карти', 'бустер', 'one piece', 'ван піс', 'луффі', 'dressrosa', 'tcg']
        },
        {
            id: 32,
            title: 'Бустер колекційних карток "Demon Slayer"',
            category: 'merch',
            subcategory: 'merch_cards',
            price: 90,
            image: '',
            description: 'Колекційний пак карт із головними винищувачами демонів та стовпами Хашіра. Висока якість поліграфії з тисненням.',
            tags: ['картки', 'карти', 'бустер', 'demon slayer', 'клинок розтинає демонів', 'танджіро', 'незуко']
        },
        {
            id: 33,
            title: 'Сингл-картка "SSR Jujutsu Kaisen - Gojo Satoru"',
            category: 'merch',
            subcategory: 'merch_cards',
            price: 160,
            image: '',
            description: 'Рідкісна колекційна карта високого рангу SSR з переливчастим голографічним покриттям. Поставляється у жорсткому прозорому протекторі (топлоадері).',
            tags: ['картка', 'сингл', 'ssr', 'gojo satoru', 'годжо', 'магічна битва', 'голографія', 'топлоадер']
        },
        {
            id: 34,
            title: 'Бокс Lomo-карток "Spy x Family" (30 шт)',
            category: 'merch',
            subcategory: 'merch_cards',
            price: 280,
            image: '',
            description: 'Подарункова металева або щільна коробочка з 30 повноколірними матовими картками сім\'ї Форджер: Аня, Лойд, Йор та Бонд.',
            tags: ['lomo картки', 'карти', 'spy x family', 'сім\'я шпигуна', 'аня', 'бокс', 'набір карток', 'подарунок']
        },
        {
            id: 35,
            title: 'Бокс Lomo-карток "The Untamed / Mo Dao Zu Shi"',
            category: 'merch',
            subcategory: 'merch_cards',
            price: 280,
            image: '',
            description: 'Колекційний набір з 30 вишуканих художніх карток у тематичному фірмовому боксі за мотивами новели та дорами «Засновник темного шляху».',
            tags: ['lomo картки', 'карти', 'mo dao zu shi', 'засновник темного шляху', 'вей усянь', 'лань ванцзі', 'бокс']
        },

        // -------------------------------------------------------------
        // VI. СТІКЕРИ, ПОСТЕРИ ТА ДЕКОР
        // -------------------------------------------------------------
        {
            id: 36,
            title: 'Стікерпак вініловий "Jujutsu Kaisen Set" (25 шт)',
            category: 'merch',
            subcategory: 'merch_pins',
            price: 85,
            image: '',
            description: 'Набір водостійких контурних вінілових наклейок з персонажами Магічної битви. Стійкі до стирання та вологи, ідеальні для ноутбуків і телефонів.',
            tags: ['стікери', 'наліпки', 'вініл', 'jujutsu kaisen', 'магічна битва', 'стікерпак', 'водостійкі']
        },
        {
            id: 37,
            title: 'Стікерпак вініловий "Attack on Titan" (25 шт)',
            category: 'merch',
            subcategory: 'merch_pins',
            price: 85,
            image: '',
            description: '25 цупких водостійких наклейок з гербами Розвідкорпусу, титанами, Ереном та Леві. Не залишають слідів клею.',
            tags: ['стікери', 'наліпки', 'атака титанів', 'attack on titan', 'розвідкорпус', 'леві', 'вініл']
        },
        {
            id: 38,
            title: 'Арт-борд на підрамнику "Sukuna Malevolent Shrine"',
            category: 'merch',
            subcategory: 'merch_posters',
            price: 750,
            image: '',
            description: 'Велике настінне художнє полотно на дерев\'яному підрамнику (40х60 см). Галерейний друк високої чіткості із зображенням Храму Зла Сукуни.',
            tags: ['арт борд', 'картина', 'полотно', 'постер', 'сукуна', 'jujutsu kaisen', 'інтер\'єр', 'підрамник']
        },
        {
            id: 39,
            title: 'Ігровий килимок (Playmat) "Berserk Eclipse"',
            category: 'merch',
            subcategory: 'merch_posters',
            price: 620,
            image: '',
            description: 'Широкоформатний стільниковий килимок для миші та клавіатури (80х35 см). Щільний прошитий край, нековзна основа з натуральної гуми та культовий арт Берсерка.',
            tags: ['килимок для миші', 'playmat', 'berserk', 'берсерк', 'гатс', 'геймінг', 'стіл', 'коврик']
        },

        // -------------------------------------------------------------
        // VII. АНІМЕ-ФІГУРКИ (РЕАЛЬНІ ПОЛИЧНІ ЦІНИ 850 - 1500 ГРН)
        // -------------------------------------------------------------
        {
            id: 40,
            title: 'Колекційна фігурка "Rem Summer Ver. (Re:Zero)"',
            category: 'figures',
            subcategory: 'figures_anime',
            price: 1500,
            image: '',
            description: 'Оригінальна колекційна комплітка покоївки Рем у літньому образі від Sega/Bandai. Висота 21 см, фірмова упаковка з прозорим вітринним віконцем.',
            tags: ['фігурка', 'рем', 'rem', 're zero', 'покоївка', 'оригінал', 'колекція', 'японія', 'фігурки']
        },
        {
            id: 41,
            title: 'Фігурка Noodle Stopper "Tomioka Giyu - Demon Slayer"',
            category: 'figures',
            subcategory: 'figures_anime',
            price: 1150,
            image: '',
            description: 'Деталізована фігурка Стовпа Води Томіоки Гію серії Noodle Stopper від FuRyu. Пристосована для розміщення на чашці або краю книжкової полички.',
            tags: ['фігурка', 'noodle stopper', 'tomioka giyu', 'томіока', 'demon slayer', 'клинок', 'фігурки']
        },
        {
            id: 42,
            title: 'Фігурка "Hatsune Miku Winter Cosplay"',
            category: 'figures',
            subcategory: 'figures_anime',
            price: 1350,
            image: '',
            description: 'Оригінальна фігурка Хацуне Міку в затишному зимовому вбранні з напівпрозорими градієнтними хвостиками та стилізованою підставкою-сніжинкою.',
            tags: ['фігурка', 'хацуне міку', 'miku', 'вокалоїд', 'vocaloid', 'зима', 'подарунок', 'фігурки']
        },
        {
            id: 43,
            title: 'Набір чибі-фігурок "Demon Slayer" (5 шт)',
            category: 'figures',
            subcategory: 'figures_chibi',
            price: 850,
            image: '',
            description: 'Комплект із 5 мініатюрних деталізованих фігурок Танджіро, Незуко, Зеніцу, Іноске та Томіоки Гію на індивідуальних круглих підставках.',
            tags: ['фігурки', 'чибі', 'demon slayer', 'клинок розтинає демонів', 'танджіро', 'незуко', 'іноске', 'набір']
        },

        // -------------------------------------------------------------
        // VIII. ОФІЦІЙНИЙ МЕРЧ МАСКОТА ВЕКС (VEX)
        // -------------------------------------------------------------
        {
            id: 44,
            title: 'Худі "Vex - Cyber Goth" (Оверсайз)',
            category: 'cosplay',
            subcategory: 'cosplay_clothes',
            price: 1200,
            image: '',
            description: 'Чорне цупке худі оверсайз з великим капюшоном та червоно-білим фірмовим принтом нашого маскота Векс. Преміальна тринитка з начосом.',
            tags: ['худі', 'одяг', 'векс', 'vex', 'маскот', 'готика', 'панк-рок', 'чорний оверсайз', 'кофта']
        },
        {
            id: 45,
            title: 'Акриловий стенд "Vex - Mascot Unleashed"',
            category: 'merch',
            subcategory: 'merch_stands',
            price: 320,
            image: '',
            description: 'Лімітований акриловий стенд офіційного панк-рок маскота Векс. Деталізований ультрафіолетовий друк з червоним неоновим контуром.',
            tags: ['акриловий стенд', 'векс', 'vex', 'маскот', 'готика', 'стенд', 'колекціонування']
        }
    ];

    // Runtime catalog array (demo placeholders + live D1 products when Cloudflare Worker API is active)
    let allProducts = [...products];
    let cart = JSON.parse(localStorage.getItem("dsa_cart") || "[]");
    let selectedSubcategories = [];
    let activeBroadCategory = "";
    let showFavoritesOnly = false;
    let searchQuery = "";
    let currentSort = "default";

    // DOM Elements
    const productsGrid = document.getElementById("products-grid");
    const resultsCounter = document.getElementById("results-counter");
    const searchInput = document.getElementById("search-input");
    const sortSelect = document.getElementById("sort-select");
    const cartToggleBtn = document.getElementById("cart-toggle");
    const mobileCartTrigger = document.getElementById("mobile-cart-trigger");
    const cartCloseBtn = document.getElementById("cart-close");
    const cartDrawer = document.getElementById("cart-drawer");
    const cartOverlay = document.getElementById("cart-overlay");
    const cartItemsContainer = document.getElementById("cart-items");
    const cartTotalEl = document.getElementById("cart-total");
    const clientNameInput = document.getElementById("client-name");
    const deliveryMethodSelect = document.getElementById("delivery-method");
    const deliveryDetailsInput = document.getElementById("delivery-details");
    const checkoutBtn = document.getElementById("btn-checkout");
    const toast = document.getElementById("toast");

    const catalogSidebar = document.getElementById("catalog-sidebar");
    const sidebarToggleBtn = document.getElementById("sidebar-toggle");
    const floatingSidebarBtn = document.getElementById("floating-sidebar-btn");
    const floatingSidebarIcon = document.getElementById("floating-sidebar-icon");
    const floatingFilterCount = document.getElementById("floating-filter-count");
    const sidebarCloseBtn = document.getElementById("sidebar-close");
    const sidebarApplyBtn = document.getElementById("sidebar-apply-btn");
    const sidebarApplyCount = document.getElementById("sidebar-apply-count");
    const sidebarResetBtn = document.getElementById("sidebar-reset-btn");
    const sidebarOverlay = document.getElementById("sidebar-overlay");
    const activeFilterLabel = document.getElementById("active-filter-label");
    const catalogLayout = document.getElementById("catalog-layout");
    const categoryHeaders = document.querySelectorAll(".category-header");
    const subMenuItems = document.querySelectorAll(".sub-menu-item");
    const allProductsMenuItem = document.querySelector(".menu-item[data-category='all']");
    const quickChips = document.querySelectorAll("[data-chip]");

    const qvModal = document.getElementById("qv-modal");
    const qvBackdrop = document.getElementById("qv-backdrop");
    const qvClose = document.getElementById("qv-close");
    const qvBody = document.getElementById("qv-body");
    const inventoryBanner = document.getElementById("inventory-banner");
    const catalogModeTag = document.getElementById("catalog-mode-tag");

    function showToast(msg) {
        if (!toast) return;
        toast.textContent = msg;
        toast.classList.add("show");
        setTimeout(() => toast.classList.remove("show"), 2300);
    }

    function escapeHtml(s) {
        return window.DSA_AUTH ? window.DSA_AUTH.escapeHtml(s) : String(s || "");
    }

    function getCategoryBadge(p) {
        if (p.is_verified) return "✅ В наявності";
        if (p.category === "handmade") return "🔨 Майстерня";
        if (p.subcategory && p.subcategory.includes("dice")) return "🎲 НРІ Дайси";
        if (p.subcategory === "merch_pins") return "📌 Піни / Стікери";
        if (p.subcategory === "merch_cards") return "🃏 Картки TCG";
        if (p.subcategory === "merch_tea") return "🍵 Чай / Печиво";
        if (p.subcategory === "merch_stands") return "💎 Акрил / Стенд";
        if (p.category === "figures") return "🗾 Фігурка";
        if (p.category === "cosplay") return "🖤 Готика / Альт";
        return "⭐ Мерч";
    }

    // Apply URL deep links (?cat=figures, ?sub=merch_cards, #cart)
    function applyUrlFilters() {
        const params = new URLSearchParams(window.location.search);
        const catParam = params.get("cat");
        const subParam = params.get("sub");
        if (subParam) {
            selectedSubcategories = [subParam];
            activeBroadCategory = "";
            setActiveChip(`sub:${subParam}`);
        } else if (catParam) {
            activeBroadCategory = catParam;
            selectedSubcategories = [];
            setActiveChip(`cat:${catParam}`);
        }
        if (window.location.hash === "#cart") {
            // Clean hash so refreshing NEVER pops the cart back open
            try {
                history.replaceState(null, "", window.location.pathname + window.location.search);
            } catch {}
            // Never jump an empty cart into the user's face!
            if (cart.length > 0) {
                setTimeout(() => {
                    prefillCheckoutFromAuth();
                    cartDrawer?.classList.add("open");
                    cartDrawer?.setAttribute("aria-hidden", "false");
                }, 120);
            }
        }
    }

    function setActiveChip(chipKey) {
        quickChips.forEach((c) => c.classList.toggle("is-active", c.getAttribute("data-chip") === chipKey));
    }

    function prefillCheckoutFromAuth() {
        const u = window.DSA_AUTH?.getUser();
        if (!u) return;
        if (clientNameInput && !clientNameInput.value.trim()) {
            clientNameInput.value = u.username ? `${u.first_name} (@${u.username})` : u.first_name;
        }
        if (deliveryDetailsInput && !deliveryDetailsInput.value.trim()) {
            const loc = [u.city, u.nova_poshta].filter(Boolean).join(", ");
            if (loc) deliveryDetailsInput.value = loc;
        }
    }

    async function loadLiveCatalogIfAvailable() {
        // 1. Live Cloudflare Worker API (when configured)
        if (window.DSA_AUTH?.isLiveApiConfigured()) {
            try {
                const data = await window.DSA_AUTH.apiFetch("/api/catalog");
                if (data.inventory_mode === "live") {
                    if (inventoryBanner) inventoryBanner.style.display = "none";
                    if (catalogModeTag) catalogModeTag.textContent = "LIVE";
                }
                if (Array.isArray(data.products) && data.products.length > 0) {
                    allProducts = data.inventory_mode === "live" ? data.products : [...data.products, ...products];
                    renderProducts();
                }
                return;
            } catch (e) {
                console.warn("[Catalog] Live API fallback to static placeholders:", e.message);
            }
        }
        // 2. Local Two-Key Approved Products (strictly public-projected: 1 retail price + approved gallery!)
        if (window.DSA_ENGINE) {
            try {
                const localInvMode = localStorage.getItem("dsa_demo_inv_mode") || "preview";
                if (localInvMode === "live") {
                    if (inventoryBanner) inventoryBanner.style.display = "none";
                    if (catalogModeTag) catalogModeTag.textContent = "LIVE";
                }
                const approvedLocal = await window.DSA_ENGINE.getPublicPublishedProducts();
                if (Array.isArray(approvedLocal) && approvedLocal.length > 0) {
                    allProducts = localInvMode === "live" ? approvedLocal : [...approvedLocal, ...products];
                    renderProducts();
                }
            } catch (e) {
                console.warn("[Catalog] Local approved catalog skipped:", e.message);
            }
        }
    }

    function renderProducts() {
        productsGrid.innerHTML = "";

        const query = searchQuery.toLowerCase().trim();
        let filtered = allProducts.filter((p) => {
            if (showFavoritesOnly && !window.DSA_AUTH?.isFavorite(p.id)) return false;
            const matchesSub = selectedSubcategories.length === 0 || selectedSubcategories.includes(p.subcategory);
            const matchesBroad = !activeBroadCategory || p.category === activeBroadCategory;
            const tagsArr = Array.isArray(p.tags) ? p.tags : [];
            const matchesSearch =
                query === "" ||
                p.title.toLowerCase().includes(query) ||
                (p.description || "").toLowerCase().includes(query) ||
                tagsArr.some((t) => String(t).toLowerCase().includes(query));
            return matchesSub && matchesBroad && matchesSearch;
        });

        if (currentSort === "price-asc") filtered.sort((a, b) => a.price - b.price);
        else if (currentSort === "price-desc") filtered.sort((a, b) => b.price - a.price);

        if (resultsCounter) {
            resultsCounter.textContent = `${filtered.length} позицій`;
        }
        if (sidebarApplyCount) {
            sidebarApplyCount.textContent = String(filtered.length);
        }

        if (filtered.length === 0) {
            productsGrid.innerHTML = `
                <div class="empty-results">
                    <i class="fas fa-search-minus"></i>
                    <p>${showFavoritesOnly ? "У тебе поки немає збережених товарів в Обраному. Натисни ❤️ на будь-якій картці!" : "Товарів не знайдено. Спробуй інший запит або скинь фільтри."}</p>
                </div>
            `;
            return;
        }

        function getCategoryVisual(p) {
            if (p.category === "figures") return { cls: "cat-figures", icon: "fa-chess-queen" };
            if (p.subcategory === "merch_cards") return { cls: "cat-cards", icon: "fa-clone" };
            if (p.category === "handmade") return { cls: "cat-handmade", icon: "fa-wand-magic-sparkles" };
            if (p.category === "cosplay") return { cls: "cat-cosplay", icon: "fa-gem" };
            if (p.subcategory === "merch_pins") return { cls: "cat-pins", icon: "fa-certificate" };
            if (p.subcategory && p.subcategory.includes("dice")) return { cls: "cat-dice", icon: "fa-dice-d20" };
            if (p.subcategory === "merch_tea") return { cls: "cat-tea", icon: "fa-mug-hot" };
            return { cls: "cat-merch", icon: "fa-star" };
        }

        filtered.forEach((p) => {
            const vis = getCategoryVisual(p);
            const card = document.createElement("article");
            card.className = `product-card cyber-card ${vis.cls}`;
            const catBadge = getCategoryBadge(p);
            const isFav = Boolean(window.DSA_AUTH?.isFavorite(p.id));

            const gallery = Array.isArray(p.images) && p.images.length ? p.images : p.image ? [p.image] : [];
            const coverSrc = gallery[0] || "";
            const fitClass = p.photo_fit === "contain" ? "fit-contain" : "";
            const multiPill = gallery.length > 1 ? `<span class="photo-count-pill">📷 ${gallery.length}</span>` : "";

            const imgHtml = coverSrc
                ? `<div class="card-img-wrapper" data-qv-id="${p.id}">
                     <img src="${escapeHtml(coverSrc)}" alt="${escapeHtml(p.title)}" class="product-img ${fitClass}" loading="lazy">
                     <span class="product-cat-badge">${catBadge}</span>
                     ${multiPill}
                     <button type="button" class="fav-toggle-btn ${isFav ? "is-fav" : ""}" data-fav-id="${p.id}" aria-label="В обране">
                       <i class="${isFav ? "fas" : "far"} fa-heart"></i>
                     </button>
                   </div>`
                : `<div class="card-img-wrapper no-image-placeholder" data-qv-id="${p.id}">
                     <div class="placeholder-content">
                       <div class="placeholder-emblem"><i class="fas ${vis.icon}"></i></div>
                       <div class="placeholder-text-glitch">ПРИКЛАД // ФОТО СКОРО</div>
                       <div class="placeholder-subtext">${escapeHtml(p.title)}</div>
                     </div>
                     <span class="product-cat-badge">${catBadge}</span>
                     <button type="button" class="fav-toggle-btn ${isFav ? "is-fav" : ""}" data-fav-id="${p.id}" aria-label="В обране">
                       <i class="${isFav ? "fas" : "far"} fa-heart"></i>
                     </button>
                   </div>`;

            card.innerHTML = `
                ${imgHtml}
                <div class="product-info">
                    <h3 class="product-title" data-qv-id="${p.id}">${escapeHtml(p.title)}</h3>
                    <p class="product-desc">${escapeHtml(p.description)}</p>
                    <div class="product-price-row">
                        <span class="product-price">${p.price} грн</span>
                        <button type="button" class="btn-add-to-cart" data-add-id="${p.id}">
                            <i class="fas fa-shopping-bag"></i> <span>В кошик</span>
                        </button>
                    </div>
                </div>
            `;
            productsGrid.appendChild(card);
        });
    }

    // Delegated clicks inside Products Grid (Quick View, Favorites, Add to Cart)
    productsGrid.addEventListener("click", async (e) => {
        const favBtn = e.target.closest("[data-fav-id]");
        if (favBtn) {
            e.stopPropagation();
            const id = favBtn.getAttribute("data-fav-id");
            const prod = allProducts.find((x) => String(x.id) === String(id));
            if (prod && window.DSA_AUTH) {
                const nowFav = await window.DSA_AUTH.toggleFavorite(prod);
                showToast(nowFav ? "❤️ Додано в обране!" : "Прибрано з обраного");
                renderProducts();
            }
            return;
        }

        const addBtn = e.target.closest("[data-add-id]");
        if (addBtn) {
            e.stopPropagation();
            addToCart(addBtn.getAttribute("data-add-id"));
            return;
        }

        const qvTrigger = e.target.closest("[data-qv-id]");
        if (qvTrigger) {
            const id = qvTrigger.getAttribute("data-qv-id");
            const prod = allProducts.find((x) => String(x.id) === String(id));
            if (prod) openQuickView(prod);
        }
    });

    function openQuickView(p, startIdx = 0) {
        if (!qvModal || !qvBody) return;
        const isFav = Boolean(window.DSA_AUTH?.isFavorite(p.id));
        const tagsHtml = (p.tags || []).slice(0, 8).map((t) => `<span>#${escapeHtml(t)}</span>`).join("");
        const gallery = Array.isArray(p.images) && p.images.length ? p.images : p.image ? [p.image] : [];
        let activeIdx = Math.max(0, Math.min(startIdx, Math.max(0, gallery.length - 1)));

        const galleryHtml = gallery.length
            ? `
              <div class="qv-gallery">
                <div class="qv-stage">
                  <img src="${escapeHtml(gallery[activeIdx])}" alt="${escapeHtml(p.title)}" id="qv-main-img">
                  ${
                    gallery.length > 1
                      ? `
                        <button type="button" class="qv-nav-btn qv-nav-prev" id="qv-prev" aria-label="Попереднє фото"><i class="fas fa-chevron-left"></i></button>
                        <button type="button" class="qv-nav-btn qv-nav-next" id="qv-next" aria-label="Наступне фото"><i class="fas fa-chevron-right"></i></button>
                        <span class="qv-counter" id="qv-counter">${activeIdx + 1} / ${gallery.length}</span>
                      `
                      : ""
                  }
                </div>
                ${
                  gallery.length > 1
                    ? `<div class="qv-thumbs">${gallery
                        .map(
                          (src, i) => `
                          <button type="button" class="qv-thumb-btn ${i === activeIdx ? "is-active" : ""}" data-qv-thumb="${i}">
                            <img src="${escapeHtml(src)}" alt="">
                          </button>
                        `
                        )
                        .join("")}</div>`
                    : ""
                }
              </div>
            `
            : "";

        qvBody.innerHTML = `
            ${galleryHtml}
            <div class="qv-meta">
                <span class="role-badge ${p.is_verified ? "role-customer" : "role-master"}">${getCategoryBadge(p)}</span>
                ${p.author_name ? `<span class="role-badge role-manager">🛠️ ${escapeHtml(p.author_name)}</span>` : ""}
            </div>
            <h2 class="qv-title" id="qv-title">${escapeHtml(p.title)}</h2>
            <p class="qv-desc">${escapeHtml(p.description || "Опис уточнюється у майстерні DsA.")}</p>
            ${tagsHtml ? `<div class="qv-tags">${tagsHtml}</div>` : ""}
            <div class="qv-footer">
                <span class="qv-price">${p.price} грн</span>
                <div class="qv-actions">
                    <button type="button" class="btn btn-secondary btn-sm" id="qv-fav-btn">
                        <i class="${isFav ? "fas" : "far"} fa-heart"></i> ${isFav ? "В обраному" : "Обране"}
                    </button>
                    <button type="button" class="btn btn-primary btn-sm" id="qv-add-btn">
                        <i class="fas fa-shopping-bag"></i> У кошик
                    </button>
                </div>
            </div>
        `;
        qvModal.classList.add("open");
        qvModal.setAttribute("aria-hidden", "false");

        if (gallery.length > 1) {
            const setPhoto = (idx) => {
                activeIdx = (idx + gallery.length) % gallery.length;
                const mainImg = document.getElementById("qv-main-img");
                const counter = document.getElementById("qv-counter");
                if (mainImg) mainImg.src = gallery[activeIdx];
                if (counter) counter.textContent = `${activeIdx + 1} / ${gallery.length}`;
                qvBody.querySelectorAll("[data-qv-thumb]").forEach((t, i) => t.classList.toggle("is-active", i === activeIdx));
            };
            document.getElementById("qv-prev")?.addEventListener("click", () => setPhoto(activeIdx - 1));
            document.getElementById("qv-next")?.addEventListener("click", () => setPhoto(activeIdx + 1));
            qvBody.querySelectorAll("[data-qv-thumb]").forEach((btn) => {
                btn.addEventListener("click", () => setPhoto(Number(btn.getAttribute("data-qv-thumb"))));
            });
        }

        document.getElementById("qv-add-btn")?.addEventListener("click", () => {
            addToCart(p.id);
            closeQuickView();
        });
        document.getElementById("qv-fav-btn")?.addEventListener("click", async () => {
            if (window.DSA_AUTH) {
                const nowFav = await window.DSA_AUTH.toggleFavorite(p);
                showToast(nowFav ? "❤️ Додано в обране!" : "Прибрано з обраного");
                openQuickView(p, activeIdx);
                renderProducts();
            }
        });
    }

    function closeQuickView() {
        qvModal?.classList.remove("open");
        qvModal?.setAttribute("aria-hidden", "true");
    }

    qvClose?.addEventListener("click", closeQuickView);
    qvBackdrop?.addEventListener("click", closeQuickView);

    // Cart Management
    function saveCart() {
        localStorage.setItem("dsa_cart", JSON.stringify(cart));
        window.DSA_AUTH?.syncCartBadges();
    }

    function addToCart(id) {
        const product = allProducts.find((p) => String(p.id) === String(id));
        if (!product) return;
        const existing = cart.find((item) => String(item.id) === String(id));
        if (existing) existing.quantity += 1;
        else cart.push({ id: product.id, title: product.title, price: product.price, image: product.image || "", quantity: 1 });
        saveCart();
        updateCartUI();
        showToast("Товар додано до кошика!");
    }

    function changeQuantity(id, delta) {
        const item = cart.find((x) => String(x.id) === String(id));
        if (!item) return;
        item.quantity += delta;
        if (item.quantity <= 0) {
            cart = cart.filter((x) => String(x.id) !== String(id));
        }
        saveCart();
        updateCartUI();
    }

    function updateCartUI() {
        window.DSA_AUTH?.syncCartBadges();
        cartItemsContainer.innerHTML = "";

        if (cart.length === 0) {
            cartItemsContainer.innerHTML = `
                <div class="empty-cart-message">
                    <i class="fas fa-shopping-bag"></i>
                    <p style="margin-bottom: 14px;">Твій кошик порожній. Обери щось круте в каталозі!</p>
                    <button type="button" class="btn btn-cyber btn-sm" id="empty-cart-browse-btn">
                        <i class="fas fa-store"></i> Повернутися до товарів
                    </button>
                </div>
            `;
            document.getElementById("empty-cart-browse-btn")?.addEventListener("click", closeCart);
            cartTotalEl.textContent = "0 грн";
            checkoutBtn.disabled = true;
            return;
        }

        checkoutBtn.disabled = false;
        let totalPrice = 0;
        cart.forEach((item) => {
            totalPrice += item.price * item.quantity;
            const itemImg = item.image || "../vex_logo_stylized.png";
            const row = document.createElement("div");
            row.className = "cart-item-row";
            row.innerHTML = `
                <img src="${escapeHtml(itemImg)}" alt="" class="cart-item-img">
                <div class="cart-item-info">
                    <div class="cart-item-title">${escapeHtml(item.title)}</div>
                    <div class="cart-item-price">${item.price} грн × ${item.quantity}</div>
                </div>
                <div class="cart-item-controls">
                    <button type="button" class="qty-btn" data-qty-id="${item.id}" data-delta="-1">−</button>
                    <span class="qty-val">${item.quantity}</span>
                    <button type="button" class="qty-btn" data-qty-id="${item.id}" data-delta="1">+</button>
                    <button type="button" class="remove-item-btn" data-rm-id="${item.id}" aria-label="Видалити">
                        <i class="fas fa-trash-alt"></i>
                    </button>
                </div>
            `;
            cartItemsContainer.appendChild(row);
        });
        cartTotalEl.textContent = `${totalPrice} грн`;
    }

    cartItemsContainer.addEventListener("click", (e) => {
        const qBtn = e.target.closest("[data-qty-id]");
        if (qBtn) {
            changeQuantity(qBtn.getAttribute("data-qty-id"), Number(qBtn.getAttribute("data-delta")));
            return;
        }
        const rBtn = e.target.closest("[data-rm-id]");
        if (rBtn) {
            const id = rBtn.getAttribute("data-rm-id");
            cart = cart.filter((x) => String(x.id) !== String(id));
            saveCart();
            updateCartUI();
        }
    });

    const openCart = () => {
        prefillCheckoutFromAuth();
        cartDrawer.classList.add("open");
        cartDrawer.setAttribute("aria-hidden", "false");
    };
    const closeCart = () => {
        cartDrawer.classList.remove("open");
        cartDrawer.setAttribute("aria-hidden", "true");
    };

    cartToggleBtn?.addEventListener("click", openCart);
    mobileCartTrigger?.addEventListener("click", openCart);
    cartCloseBtn?.addEventListener("click", closeCart);
    cartOverlay?.addEventListener("click", closeCart);

    // Sidebar controls (PC collapse + Mobile left-edge pull-tab + touch swipe!)
    const floatingTabLabel = floatingSidebarBtn?.querySelector(".floating-tab-label");
    const syncFloatingIcon = (isOpen) => {
        if (floatingSidebarIcon) {
            floatingSidebarIcon.className = isOpen ? "fas fa-chevron-left" : "fas fa-sliders";
        }
        if (floatingTabLabel) {
            floatingTabLabel.textContent = isOpen ? "СХОВАТИ" : "ГРУПИ";
        }
    };

    const openSidebarMobile = () => {
        catalogSidebar.classList.add("open");
        sidebarOverlay.classList.add("show");
        syncFloatingIcon(true);
    };

    const closeSidebarAny = () => {
        if (window.innerWidth <= 900) {
            catalogSidebar.classList.remove("open");
            sidebarOverlay.classList.remove("show");
            syncFloatingIcon(false);
        } else {
            catalogLayout.classList.add("sidebar-hidden");
        }
    };

    const toggleSidebarAny = () => {
        if (window.innerWidth <= 900) {
            const open = catalogSidebar.classList.toggle("open");
            sidebarOverlay.classList.toggle("show", open);
            syncFloatingIcon(open);
        } else {
            catalogLayout.classList.toggle("sidebar-hidden");
        }
    };

    sidebarToggleBtn?.addEventListener("click", toggleSidebarAny);
    floatingSidebarBtn?.addEventListener("click", toggleSidebarAny);
    sidebarCloseBtn?.addEventListener("click", closeSidebarAny);
    sidebarApplyBtn?.addEventListener("click", closeSidebarAny);
    sidebarResetBtn?.addEventListener("click", () => {
        selectedSubcategories = [];
        activeBroadCategory = "";
        showFavoritesOnly = false;
        setActiveChip("all");
        updateCheckboxUI();
        renderProducts();
    });
    sidebarOverlay?.addEventListener("click", closeSidebarAny);

    // Swipe right from left screen edge to open category drawer, swipe left on open drawer to close
    let touchStartX = 0;
    let touchStartY = 0;
    document.addEventListener("touchstart", (e) => {
        const t = e.touches[0];
        if (!t) return;
        touchStartX = t.clientX;
        touchStartY = t.clientY;
    }, { passive: true });

    document.addEventListener("touchend", (e) => {
        if (window.innerWidth > 900) return;
        const t = e.changedTouches[0];
        if (!t) return;
        const dx = t.clientX - touchStartX;
        const dy = Math.abs(t.clientY - touchStartY);
        if (dy > 70) return;
        if (touchStartX < 34 && dx > 60 && !catalogSidebar.classList.contains("open") && !cartDrawer.classList.contains("open")) {
            openSidebarMobile();
        } else if (dx < -60 && catalogSidebar.classList.contains("open")) {
            closeSidebarAny();
        }
    }, { passive: true });

    function updateCheckboxUI() {
        subMenuItems.forEach((item) => {
            const subcat = item.getAttribute("data-subcategory");
            const cb = item.querySelector(".checkbox-icon");
            const active = selectedSubcategories.includes(subcat);
            item.classList.toggle("active", active);
            if (cb) cb.className = active ? "fas fa-check-square checkbox-icon" : "far fa-square checkbox-icon";
        });

        allProductsMenuItem?.classList.toggle("active", selectedSubcategories.length === 0 && !activeBroadCategory && !showFavoritesOnly);
        let activeCount = selectedSubcategories.length + (activeBroadCategory ? 1 : 0) + (showFavoritesOnly ? 1 : 0);
        if (floatingFilterCount) {
            floatingFilterCount.textContent = String(activeCount);
            floatingFilterCount.classList.toggle("is-empty", activeCount === 0);
        }
        const broadLabels = {
            figures: "Фігурки",
            handmade: "Хендмейд",
            merch: "Мерч",
            cosplay: "Біжутерія & Одяг",
        };
        if (showFavoritesOnly) activeFilterLabel.textContent = "Обране";
        else if (activeBroadCategory) activeFilterLabel.textContent = broadLabels[activeBroadCategory] || activeBroadCategory;
        else if (selectedSubcategories.length === 0) activeFilterLabel.textContent = "Всі";
        else activeFilterLabel.textContent = `Обрано (${selectedSubcategories.length})`;
    }

    allProductsMenuItem?.addEventListener("click", () => {
        selectedSubcategories = [];
        activeBroadCategory = "";
        showFavoritesOnly = false;
        setActiveChip("all");
        updateCheckboxUI();
        renderProducts();
        if (window.innerWidth <= 900) closeSidebarAny();
    });

    categoryHeaders.forEach((header) => {
        header.addEventListener("click", () => header.parentElement.classList.toggle("open"));
    });

    subMenuItems.forEach((item) => {
        item.addEventListener("click", (e) => {
            e.stopPropagation();
            const sub = item.getAttribute("data-subcategory");
            activeBroadCategory = "";
            showFavoritesOnly = false;
            if (selectedSubcategories.includes(sub)) {
                selectedSubcategories = selectedSubcategories.filter((s) => s !== sub);
            } else {
                selectedSubcategories.push(sub);
            }
            setActiveChip(selectedSubcategories.length === 0 ? "all" : `sub:${sub}`);
            updateCheckboxUI();
            renderProducts();
        });
    });

    // Quick Chips Bar
    quickChips.forEach((chip) => {
        chip.addEventListener("click", () => {
            const key = chip.getAttribute("data-chip");
            setActiveChip(key);
            showFavoritesOnly = false;
            selectedSubcategories = [];
            activeBroadCategory = "";

            if (key === "favorites") {
                showFavoritesOnly = true;
            } else if (key.startsWith("cat:")) {
                activeBroadCategory = key.slice(4);
            } else if (key.startsWith("sub:")) {
                selectedSubcategories = [key.slice(4)];
            }
            updateCheckboxUI();
            renderProducts();
        });
    });

    searchInput?.addEventListener("input", (e) => {
        searchQuery = e.target.value;
        renderProducts();
    });

    sortSelect?.addEventListener("change", (e) => {
        currentSort = e.target.value;
        renderProducts();
    });

    // Checkout: Saves to Cloudflare D1 if logged in + Opens pre-filled Telegram order
    checkoutBtn?.addEventListener("click", async () => {
        if (cart.length === 0) return;
        const clientName = (clientNameInput?.value || "").trim() || window.DSA_AUTH?.getUser()?.first_name || "Клієнт";
        const deliveryMethod = deliveryMethodSelect?.value || "nova_poshta";
        const deliveryDetails = (deliveryDetailsInput?.value || "").trim();
        const deliveryLabelMap = {
            nova_poshta: "Нова Пошта по Україні",
            darynok_pickup: "Самовивіз — Київ, «Даринок» (м. Лісова)",
            festival: "Видача на найближчому фестивалі",
        };
        const totalPrice = cart.reduce((sum, it) => sum + it.price * it.quantity, 0);

        let orderCode = `LOCAL-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;

        // Save order to Cloudflare D1 if authenticated against live API
        if (window.DSA_AUTH?.isLiveApiConfigured() && window.DSA_AUTH?.getToken()) {
            try {
                checkoutBtn.disabled = true;
                const res = await window.DSA_AUTH.apiFetch("/api/orders", {
                    method: "POST",
                    body: JSON.stringify({
                        customer_name: clientName,
                        delivery_method: deliveryMethod,
                        delivery_details: deliveryDetails,
                        items: cart,
                    }),
                });
                if (res.order_code) orderCode = res.order_code;
            } catch (err) {
                console.warn("[Checkout] API order save error:", err.message);
            } finally {
                checkoutBtn.disabled = false;
            }
        } else {
            // Save local order history for preview/guest UX
            const localOrders = JSON.parse(localStorage.getItem("dsa_local_orders") || "[]");
            localOrders.unshift({
                order_code: orderCode,
                customer_name: clientName,
                delivery_method: deliveryMethod,
                delivery_details: deliveryDetails,
                items: [...cart],
                total_uah: totalPrice,
                status: "new",
                created_at: Math.floor(Date.now() / 1000),
            });
            localStorage.setItem("dsa_local_orders", JSON.stringify(localOrders.slice(0, 20)));
        }

        let messageText = `👋 Вітаю! Замовлення ${orderCode} із Магазину-майстерні DsA:\n\n`;
        messageText += `👤 Замовник: ${clientName}\n`;
        messageText += `📦 Отримання: ${deliveryLabelMap[deliveryMethod] || deliveryMethod}`;
        if (deliveryDetails) messageText += ` (${deliveryDetails})`;
        messageText += `\n-------------------------------\n`;
        cart.forEach((item, idx) => {
            messageText += `${idx + 1}. ${item.title} — ${item.quantity} шт. × ${item.price} грн = ${item.price * item.quantity} грн\n`;
        });
        messageText += `-------------------------------\n`;
        messageText += `💰 Сума: ${totalPrice} грн\n\nПідтвердіть, будь ласка, актуальну наявність!`;

        const handle = window.DSA_CONFIG?.orderTelegramHandle || "magazindsa";
        window.open(`https://t.me/${handle}?text=${encodeURIComponent(messageText)}`, "_blank", "noopener");

        cart = [];
        saveCart();
        updateCartUI();
        closeCart();
        showToast(`Замовлення ${orderCode} сформовано! Відкрито Telegram.`);
    });

    // Init
    applyUrlFilters();
    updateCheckboxUI();
    renderProducts();
    updateCartUI();
    prefillCheckoutFromAuth();
    loadLiveCatalogIfAvailable();
    window.addEventListener("dsa:auth-changed", prefillCheckoutFromAuth);
});
