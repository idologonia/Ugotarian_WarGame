// ============================================================================
// МОДУЛЬ: КОНФІГУРАЦІЯ ТА КАТАЛОГИ
// Усі числові параметри, які не визначені специфікацією автора, позначені
// як ЗАГЛУШКА (placeholder: true) і перелічені в CONFIG.unresolved.
// ============================================================================
const CONFIG = {
  gameTitle: 'Yugotaria: Civil War',
  stage: 4,
  saveFormat: 'yugotaria-civil-war-save',
  saveVersion: 8,
  hexMeters: 250,
  map: { width: 80, height: 60 },
  startHour: 6,          // ЗАГЛУШКА: година початку кампанії
  hoursPerDay: 24,

  rules: {
    controlOnEnter: false,         // етап 1: контроль при вході (вимкнено рішенням автора)
    controlByHolding: true,        // рішення автора: гекс переходить, якщо фракція утримала його до кінця години
    settlementControlByCenter: true, // ЗАГЛУШКА: контроль населеного пункту = контроль його центрального гекса
    settlementAutoCapture: true,   // рішення автора: коли центр села переходить — решта невідстоюваних гексів села переходить разом з ним
    roadCaptureMaxHexes: 11,       // рішення автора: разом із селом береться дорога до нього — не далі цієї кількості гексів від центру
    roadCaptureBuffer: 1,          // рішення автора: ширина смуги обабіч дороги (у гексах), яка теж переходить
    carryOverMP: false,            // невитрачені очки руху не переносяться на наступну годину
    blockForeignHexes: true,       // до етапу 2 (бій) не можна входити в гекс із чужими підрозділами
    stackLimit: null               // ЗАГЛУШКА: ліміт підрозділів у гексі не визначено (null = без ліміту)
  },

  // Типи місцевості (id = індекс)
  terrain: [
    { key: 'sea',         name: 'Море',                    color: '#9fb6bf' },
    { key: 'plain',       name: 'Рівнина',                 color: '#dcd6b8' },
    { key: 'forest',      name: 'Ліс',                     color: '#9fb08a' },
    { key: 'denseForest', name: 'Густий ліс',              color: '#7d9270' },
    { key: 'mountains',   name: 'Гори',                    color: '#b8a78c' },
    { key: 'swamp',       name: 'Болото',                  color: '#a9b5a0' },
    { key: 'coast',       name: 'Узбережжя',               color: '#e3dcc0' },
    { key: 'village',     name: 'Сільська забудова',       color: '#cbb89a' },
    { key: 'city',        name: 'Місто (щільна забудова)', color: '#b9a99a' },
    { key: 'industrial',  name: 'Промислова зона',         color: '#a9a39c' },
    { key: 'farmland',    name: 'Сільгоспугіддя',          color: '#e2d9a8' }
  ],

  // Витрати руху на 1 гекс (250 м). null = непрохідно.
  // Пішки — значення з п.8 специфікації; позначені * — ЗАГЛУШКИ (не задані автором).
  moveCost: {
    foot: {
      sea: null, plain: 1, forest: 2, denseForest: 3, mountains: 3 /* * */, swamp: 3,
      coast: 1 /* * */, village: 2, city: 3, industrial: 2 /* * */, farmland: 1 /* * */,
      roadDirt: 0.75, roadAsphalt: 0.5
    },
    // Колісна техніка (УАЗ, КамАЗ) — усі значення ЗАГЛУШКИ
    wheeled: {
      sea: null, plain: 1, forest: 4, denseForest: null, mountains: null, swamp: null,
      coast: 1.3, village: 1.5, city: 2, industrial: 1.5, farmland: 1.3,
      roadDirt: 0.6, roadAsphalt: 0.4
    },
    // Гусенична техніка (МТ-ЛБ) — усі значення ЗАГЛУШКИ
    // Цивільні легковики й буси — швидкі на дорогах, погано в полі (ЗАГЛУШКИ)
    car: {
      sea: null, plain: 1.6, forest: 6, denseForest: null, mountains: null, swamp: null,
      coast: 1.8, village: 1.2, city: 1.4, industrial: 1.3, farmland: 2,
      roadDirt: 0.7, roadAsphalt: 0.35
    },
    tracked: {
      sea: null, plain: 0.8, forest: 2.5, denseForest: null, mountains: 4, swamp: 2,
      coast: 0.9, village: 1.5, city: 2, industrial: 1.5, farmland: 0.9,
      roadDirt: 0.6, roadAsphalt: 0.5
    }
  },
  moveClassNames: { foot: 'Пішки', wheeled: 'Колісна техніка', tracked: 'Гусенична техніка', car: 'Цивільна техніка' },

  // Категорії боєприпасів
  ammo: {
    // kg — маса одиниці з упаковкою (для вантажів)
    '545':   { name: '5,45×39 мм', kg: 0.012 },
    '762s':  { name: '7,62×39 мм', kg: 0.018 },
    '762r':  { name: '7,62×54R мм', kg: 0.025 },
    'pg7':   { name: 'Постріли ПГ-7', kg: 3 },
    'atd':   { name: 'Одноразові ПТ гранатомети', kg: 3 },
    'm81':   { name: 'Міни 81 мм', kg: 4.5 },
    '918':   { name: '9×18 мм', kg: 0.011 },
    'g30':   { name: 'Постріли ВОГ-17 (30 мм)', kg: 0.45 },
    '127':   { name: '12,7×108 мм', kg: 0.14 },
    '122':   { name: 'Снаряди 122 мм (Д-30)', kg: 21.76 }
  },

  // Озброєння (НАЛАШТУВАННЯ, значення наближені до реальних для 1999 р.)
  // range — ефективна дальність, м; accuracy — 0..100; fp — ефективність проти піхоти;
  // at — ефективність проти броні/техніки; supp — здатність придушувати;
  // ammoPerHour — витрата на одиницю зброї за годину бою
  // при нормальній інтенсивності; basicLoad — стартовий носимий боєкомплект.
  weapons: {
    'АКМ':      { ammo: '762s', role: 'Автомат',            range: 400,  accuracy: 45, fp: 10, at: 0,   supp: 1,   ammoPerHour: 90,  basicLoad: 300, spec: 'Проти піхоти' },
    'АК-74':    { ammo: '545',  role: 'Автомат',            range: 500,  accuracy: 50, fp: 10, at: 0,   supp: 1,   ammoPerHour: 90,  basicLoad: 300, spec: 'Проти піхоти' },
    'АКС-74У':  { ammo: '545',  role: 'Укорочений автомат', range: 250,  accuracy: 35, fp: 8,  at: 0,   supp: 1,   ammoPerHour: 90,  basicLoad: 240, spec: 'Самооборона, ближній бій' },
    'РПК':      { ammo: '762s', role: 'Ручний кулемет',     range: 800,  accuracy: 45, fp: 18, at: 0,   supp: 1.6, ammoPerHour: 200, basicLoad: 600, spec: 'Проти піхоти' },
    'ПКМ':      { ammo: '762r', role: 'Єдиний кулемет',     range: 1000, accuracy: 50, fp: 40, at: 2,   supp: 2.5, ammoPerHour: 250, basicLoad: 600, mountable: true, spec: 'Проти піхоти, легкої техніки' },
    'ПКТ':      { ammo: '762r', role: 'Танковий кулемет',   range: 1000, accuracy: 55, fp: 30, at: 2,   supp: 2.5, ammoPerHour: 250, basicLoad: 2000, holder: false, spec: 'Бортове озброєння МТ-ЛБ' },
    // Рішення автора (запит гравця): РПГ-7 вже й так не atOnly — можна стріляти по будь-кому
    // (фугасна граната ПГ-7В діє і по живій силі), просто fp помітно нижчий за спеціалізовану
    // осколкову зброю (АГС-17 fp 90, міномет fp 170) — саме цю різницю й описує spec нижче.
    'РПГ-7':    { ammo: 'pg7',  role: 'Гранатомет',         range: 500,  accuracy: 40, fp: 25, at: 100, supp: 1.5, ammoPerHour: 2,   basicLoad: 4,   spec: 'Головне — проти техніки та укриттів; по живій силі діє, але фугас слабший за осколкову зброю' },
    'Одноразовий ПТГ': { ammo: 'atd', role: 'Одноразовий протитанковий гранатомет', range: 250, accuracy: 40, fp: 15, at: 90, supp: 1.5, ammoPerHour: 1, basicLoad: 1, holder: false, atOnly: true, disposable: true, spec: 'Проти техніки' },
    'Снайперська гвинтівка': { ammo: '762r', role: 'Снайперська гвинтівка', range: 800, accuracy: 75, fp: 12, at: 0, supp: 1.5, ammoPerHour: 15, basicLoad: 100, spec: 'Точкові цілі' },
    'Пістолет': { ammo: '918',  role: 'Пістолет',           range: 50,   accuracy: 30, fp: 3,  at: 0,   supp: 0.5, ammoPerHour: 16,  basicLoad: 16,  spec: 'Самооборона (не дістає до сусіднього гекса)' },
    'АГС-17':   { ammo: 'g30', role: 'Автоматичний гранатомет', range: 1250, accuracy: 35, fp: 90, at: 4, supp: 2.6, ammoPerHour: 60, basicLoad: 180, holder: false, deploy: true, indirect: true, mountable: true, spec: 'Навісний вогонь з розгорнутої позиції' },
    'НСВ «Утьос»': { ammo: '127', role: 'Великокаліберний кулемет', range: 1000, accuracy: 50, fp: 40, at: 14, supp: 3, ammoPerHour: 200, basicLoad: 400, holder: false, deploy: true, mountable: true, spec: 'Дальній вогонь, пробиває легку техніку' },
    // Рішення автора: 3500 м (14 гексів) давало міномету дальність, що майже вдвічі
    // перевищувала дальність спостереження будь-якого підрозділа (3-5 гекс) — урізано до
    // 2500 м (10 гекс), ближче до практичної дальності 81-мм міномета в полі й ближче до
    // решти навісної зброї за шкалою (АГС-17 — 5 гекс, тут міномет лишається вдвічі дальшим).
    'Міномет 81 мм': { ammo: 'm81', role: 'Міномет',        range: 2500, accuracy: 35, fp: 170, at: 15,  supp: 1.8, ammoPerHour: 15,  basicLoad: 40, holder: false, deploy: true,  spec: 'Навісний вогонь без прямої видимості', indirect: true },
    // Гаубиця Д-30 (122 мм) — рідкісний важкий засіб (рішення автора: рідкісність тримаємо
    // гейм-дизайном — у соц. влади лише 1 штатна, решта фракцій лише через ПВК, а не формуванням
    // через набір). Запит гравця: збільшено убій і дальність (20 гекс — ще далі за попередні
    // 14; fp і at також вище) — ЦІНА за це: розрахунок сам майже не рухається (unitTypes.arty_team
    // нижче, mp=3 — лише «перекотити руками» на крок), серйозно пересувати гармату можна лише
    // тягачем (veh_ural, посадка — звичайний генеричний Transport.board).
    'Д-30':     { ammo: '122', role: 'Гаубиця 122 мм',      range: 5000, accuracy: 30, fp: 330, at: 45,  supp: 3.4, ammoPerHour: 6,   basicLoad: 20, holder: false, deploy: true, indirect: true, spec: 'Важка навісна вогнева підтримка, рідкісний ресурс — буксирується тягачем' }
  },

  // Каталог підрозділів (п.6). mp — очки руху за годину.
  // Пішки: 4 км/год = 16 гексів по 250 м (рішення автора).
  // Техніка: mp — ЗАГЛУШКИ.
  unitTypes: {
    eng_squad:   { name: 'Інженерне відділення',   short: 'Інж.',   personnel: 6,  move: 'foot', mp: 16, symbol: 'eng',    size: '•' },
    ags_team:    { name: 'Розрахунок АГС-17',       short: 'АГС',    personnel: 3,  move: 'foot', mp: 12, symbol: 'ags',    size: 'ø' },
    hmg_team:    { name: 'Розрахунок «Утьос»',      short: 'Утьос',  personnel: 3,  move: 'foot', mp: 12, symbol: 'hmg',    size: 'ø' },
    civ_pickup:  { name: 'Пікап',                   short: 'Пікап',  personnel: 2,  move: 'wheeled', mp: 40, symbol: 'wheeled', size: '', civil: true, mountable: true,
                   vehicle: { model: 'Пікап', crew: 2, passengers: 3, fuelMax: 70, fuelPerHour: 8, armor: 'wheeled' } },
    civ_car:     { name: 'Легковик',                short: 'Легк.',  personnel: 1,  move: 'car', mp: 45, symbol: 'wheeled', size: '', civil: true,
                   vehicle: { model: 'Легковик', crew: 1, passengers: 4, fuelMax: 45, fuelPerHour: 6, armor: 'wheeled' } },
    civ_van:     { name: 'Бусик',                   short: 'Бус',    personnel: 1,  move: 'car', mp: 38, symbol: 'wheeled', size: '', civil: true,
                   vehicle: { model: 'Бусик', crew: 1, passengers: 10, fuelMax: 70, fuelPerHour: 9, armor: 'wheeled' } },
    // Екіпаж, що покинув техніку (або щойно сформований для трофейної) — піший підрозділ без
    // штатної зброї відділення; фактичну чисельність (1-2 особи) підрозділ отримує при
    // створенні, personnel тут — лише типове значення-заглушка.
    crew:        { name: 'Екіпаж (піші)',           short: 'Екіп.',  personnel: 2,  move: 'foot', mp: 16, symbol: 'crew',   size: '•' },
    inf_squad:   { name: 'Піхотне відділення',     short: 'Відд.',  personnel: 5,  move: 'foot', mp: 16, symbol: 'inf',    size: '•' },
    inf_platoon: { name: 'Піхотний взвод',         short: 'Взв.',   personnel: 20, move: 'foot', mp: 16, symbol: 'inf',    size: '•••' },
    mg_team:     { name: 'Кулеметна група',        short: 'Кул.',   personnel: 3,  move: 'foot', mp: 16, symbol: 'mg',     size: 'ø' },
    at_team:     { name: 'Група гранатометників',  short: 'Гран.',  personnel: 3,  move: 'foot', mp: 16, symbol: 'at',     size: 'ø' },
    recon:       { name: 'Розвідувальна група',    short: 'Розв.',  personnel: 4,  move: 'foot', mp: 16, symbol: 'recon',  size: 'ø' },
    mortar:      { name: 'Мінометний розрахунок 81 мм', short: 'Мін.', personnel: 4, move: 'foot', mp: 16, symbol: 'mortar', size: 'ø' },
    medevac:     { name: 'Евакуаційна медична група', short: 'Мед.', personnel: 3, move: 'foot', mp: 16, symbol: 'med',    size: 'ø' },
    // Рішення автора (запит гравця): піша логістична група, що носить боєприпаси від
    // польового складу до передових підрозділів, не чекаючи на машину — повільніше й менше
    // за раз, але не прив’язано до дороги чи наявності вільної техніки.
    supply_team: { name: 'Група підносу боєприпасів', short: 'Підніс.', personnel: 4, move: 'foot', mp: 16, symbol: 'sup', size: 'ø' },
    // Гаубичний розрахунок Д-30 — рідкісний важкий засіб (НЕ в CONFIG.recruitment.types,
    // формується лише у стартовому складі соц. влади або замовляється через меню ПВК).
    // Запит гравця: «її возити треба» — гармату НЕ носять на плечах, як міномет; mp=3 — це
    // лише «перекотити руками» на крок у крайньому разі. Серйозне перевезення — лише в
    // тягачі (veh_ural нижче), звичайною посадкою Transport.board (він генеричний для будь-
    // якого піхотного підрозділу й будь-якої машини з вільними місцями).
    arty_team:   { name: 'Гаубичний розрахунок (Д-30)', short: 'Д-30',  personnel: 6,  move: 'foot', mp: 3,  symbol: 'arty',   size: 'ø' },
    veh_mtlb:    { name: 'МТ-ЛБ (екіпаж)',         short: 'МТ-ЛБ',  personnel: 2,  move: 'tracked', mp: 42, symbol: 'tracked', size: '',
                   vehicle: { model: 'МТ-ЛБ', crew: 2, passengers: 10, fuelMax: 450, fuelPerHour: 40, armor: 'armored' } },
    veh_uaz:     { name: 'УАЗ (екіпаж)',           short: 'УАЗ',    personnel: 1,  move: 'wheeled', mp: 40, symbol: 'wheeled', size: '', mountable: true,
                   vehicle: { model: 'УАЗ', crew: 1, passengers: 4, fuelMax: 78, fuelPerHour: 10, armor: 'wheeled' } },
    veh_kamaz:   { name: 'КамАЗ (екіпаж)',         short: 'КамАЗ',  personnel: 1,  move: 'wheeled', mp: 36, symbol: 'wheeled', size: '',
                   vehicle: { model: 'КамАЗ', crew: 1, passengers: 20, fuelMax: 250, fuelPerHour: 25, armor: 'wheeled' } },
    // Тягач для важкої артилерії (запит гравця: «треба додати авто, яке возить арту») —
    // окрема виділена машина під Д-30 (бере весь розрахунок, 6 осіб, і ще трохи резерву).
    // Посадка розрахунку в будь-яку машину з вільними місцями й так уже можлива (генерична
    // Transport.board), але це — штатний спосіб, і соц. влада має його з початку поруч зі своєю Д-30.
    veh_ural:    { name: 'Урал-4320 (тягач, екіпаж)', short: 'Урал',  personnel: 2,  move: 'wheeled', mp: 34, symbol: 'wheeled', size: '',
                   vehicle: { model: 'Урал-4320 (тягач)', crew: 2, passengers: 8, fuelMax: 300, fuelPerHour: 28, armor: 'wheeled' } },
    // РЕР (радіоелектронна розвідка) — запит гравця: окремий підрозділ, не пасивна здатність
    // штабу. Самооборонна зброя лише, нормально формується (CONFIG.recruitment нижче).
    ew_team:     { name: 'Станція РЕР',            short: 'РЕР',    personnel: 4,  move: 'foot', mp: 14, symbol: 'ew',     size: 'ø' }
  },

  // ------------------------------------------- ТРАНСПОРТ (рішення автора)
  transport: {
    boardShare: 0.25,          // посадка або висадка займає 25% години (і машині, і пасажирам)
    passengerFireMult: 0.5,    // пасажири стріляють з машини з половинною ефективністю (водії не стріляють)
    destroyedKilledShare: 0.5  // знищена машина: кожен усередині — «200» або «300»; частка загиблих — ЗАГЛУШКА
  },
  // Пальне на годину руху з повною витратою очок руху: fuelPerHour у каталозі техніки (рішення автора)

  // ---------------------------------------- ТРОФЕЇ (ідея автора, числа — ЗАГЛУШКИ)
  // Загиблі лишають у гексі особисту зброю й частку набоїв; holder: false у зброї —
  // групова або додаткова зброя (міномет, ПКТ, одноразові ПТГ), не «особиста».
  loot: {
    actionShare: 0.25,          // збір трофеїв займає 25% години
    extraWeaponsPerPerson: 1,   // кожен боєздатний може нести 1 додаткову одиницю зброї
    vehicleCargo: { veh_kamaz: 60, veh_uaz: 10, veh_mtlb: 20 }   // місткість вантажу техніки (од. зброї)
  },

  // ------------------------------- ІНЖЕНЕРИ, ТЕХНІКА (блок А, ЗАГЛУШКИ)
  // Укриття від вогню — три різні джерела (рішення автора):
  //  - забудова (місто/село/промзона): готове, частина cover-таблиці нижче — копати нічого не треба;
  //  - окопи: піхота й інженери самі «обладнують позиції» (стояння в обороні, u.fort) — лише в
  //    полі й лісі (trenchTerrain), не в горах (копати скалу нічим) і не в забудові (там своя cover);
  //  - бліндаж: інженерний проєкт (той-таки map.shelter, що й раніше, лише переназваний і
  //    посилений) — якщо під ним стоїть польовий склад, той склад і стійкіший до втрати запасів
  //    при захопленні, і захоплюється не вмить (captureHours/exposedLossShare — 07d_logistics.js).
  engineering: {
    bridge:   { name: 'Понтонний міст',       hours: 3, eng: 20 },
    shelter:  { name: 'Бліндаж',              hours: 4, eng: 10, max: 2, cover: 0.2, captureHours: 2, exposedLossShare: 0.3 },
    trenchTerrain: ['plain', 'farmland', 'forest', 'denseForest', 'swamp', 'coast'],   // де можна копати окопи (не гори, не забудова, не море)
    mineAp:   { name: 'Мінне поле (протипіхотні, ПМН-2)', hours: 1.5, goods: 'mineAp', n: 6, max: 18 },
    mineAt:   { name: 'Мінне поле (протитанкові, ТМ-62М)', hours: 1.5, goods: 'mineAt', n: 4, max: 12 },
    clearMines: { name: 'Розмінування', hours: 1, cleared: 6 },
    repair:   { name: 'Ремонт об’єкта',       hours: 1, parts: 2, amount: 25 },        // за годину
    demolish: { name: 'Підрив мосту',          hours: 1, eng: 8 },
    restore:  { name: 'Відновлення техніки',  hours: 4, parts: 10, condition: 30 },
    rebuild:  { name: 'Відбудова населеного пункту', hours: 1, eng: 3, amount: 4 },     // за годину, на всі категорії пошкоджень разом
    // Запит гравця: «розгортання штабу польового треба ускорити» — було 3 год/15 інж. майна,
    // стало вдвічі швидше й дешевше.
    cp:       { name: 'Командний пункт',      hours: 1.5, eng: 8 },   // лише в гексі з бліндажем (map.shelter > 0)
    // Єгоза (запит гравця): спіральне/пласке загородження з колючого дроту (АКЛ) — не інженерний
    // «проєкт» у черзі (на відміну від мосту/бліндажа), а швидка дія на місці (як збір трофеїв),
    // тому СТАВИТЬ і піхота, і інженери (07f_field.js wireReason/layWireField, перевіряє тип
    // підрозділу сама, не через canEngineer). Ефект: дає захисту в гексі (cover, як бліндаж —
    // будь-кому, хто там стоїть, незалежно від власника) і забирає частину ОР у ворога, що
    // заходить у гекс (своїм — безкоштовно, 07i_mines.js checkTrigger).
    wire:     { name: 'Єгоза (спіраль АКЛ)', eng: 3, max: 3, cover: 0.08, enemyMpPenalty: 6, actionShare: 0.5 },
    // Блокпост (запит гравця: «фронт прив’язаний до доріг»): лише в гексі з дорогою. Чужа
    // колона на ньому зупиняється й втрачає enemyMpPenalty ОР; свій підрозділ у гексі блокпоста —
    // пост: бачить далі (+observeBonus) і має +cover укриття. Захоплюється/знищується як об’єкт.
    checkpoint: { name: 'Блокпост', hours: 2, eng: 6, enemyMpPenalty: 8, observeBonus: 2, cover: 0.1 }
  },
  // Мінні поля (07i_mines.js): закладає інженер (engineering.mineAp/mineAt — hours/goods/n/max).
  // Хто наступає на гекс із чужими мінами (свої міни не чіпають) отримує удар по піхоті (АП)
  // і/або по техніці (ПТ); частина мін поля детонує й витрачається, решта лишається на наступний раз.
  mines: {
    apCasualtyPerMine: 2.2,     // «сира» шкода піхоті на 1 міну, що спрацювала (через Combat.inflict)
    atDamagePerMine: 55,        // % пошкодження техніки на 1 міну, що спрацювала (0% стану = знищено)
    triggerShare: 0.4           // частка мін поля, що детонує за один прохід (мінімум 1, якщо поле не порожнє)
  },
  // Залишення техніки екіпажем (07b_transport.js): можна покинути цілу (не лише знищену) машину,
  // щоб урятувати екіпаж пішим — технічка лишається в гексі як трофей (Field.leaveVehicle),
  // будь-хто (свої чи противник) може сформувати для неї новий екіпаж (Field.takeVehicle).
  abandon: { share: 0.25 },      // займає 25% години машині, як посадка/висадка
  deployShare: 0.25,             // розгортання групової зброї займає 25% години
  heightRangeBonus: 0.25,        // з гір навісний вогонь і великокаліберні кулемети дістають на 25% далі
  requisition: {
    civ_pickup: { money: 250, support: 3 }, civ_car: { money: 150, support: 2 }, civ_van: { money: 250, support: 3 },
    perPeople: 300               // в пункті одна цивільна машина на 300 мешканців
  },
  mount: { share: 0.25, allowed: ['ПКМ', 'НСВ «Утьос»', 'АГС-17'] },

  // ------------------------- НАБІР, ПІДПІЛЛЯ, ЧОРНИЙ РИНОК (блок Б, ЗАГЛУШКИ)
  recruitment: {
    types: ['inf_squad', 'inf_platoon', 'mg_team', 'at_team', 'recon', 'mortar', 'eng_squad', 'ags_team', 'hmg_team', 'medevac', 'supply_team', 'ew_team'],
    moneyPerPerson: 25,          // спорядження й утримання новобранця
    trainingHours: { inf_squad: 4, inf_platoon: 6, mg_team: 4, at_team: 4, recon: 6, mortar: 6, eng_squad: 6, ags_team: 6, hmg_team: 6, medevac: 4, supply_team: 4, ew_team: 8 },
    rifles: ['АК-74', 'АКМ', 'АКС-74У'],   // взаємозамінні автомати при формуванні
    startMorale: 60
  },
  // Запит гравця: майстерню можна «перелаштувати» на інший вид продукції (Recruit.setWorkshopRecipe,
  // хто обирає recipes нижче — застосовується щогодинним виробництвом у 07d_logistics.js
  // замість фіксованого facilities.workshop.out) і покращити (Recruit.upgradeWorkshop) за гроші —
  // покращена дає вищий вихід (outputMult) і швидший ремонт техніки поруч.
  workshop: {
    name: 'Підпільна майстерня', money: 600, supportAbove: 50, exposedBelow: 30, cost: 60,
    repairPerHour: 5,
    recipes: {
      rifle_ammo:  { label: 'Набої 7,62×39',               out: { ammo: { '762s': 300 } } },
      mortar_ammo: { label: 'Саморобні міни 81 мм',        out: { ammo: { m81: 2 } } },
      parts:       { label: 'Запчастини',                  out: { goods: { parts: 1 } } },
      mines:       { label: 'Протипіхотні міни (ПМН-2)',   out: { goods: { mineAp: 1 } } }
    },
    upgrade: { money: 500, repairPerHourBonus: 5, outputMult: 1.6 }
  },
  blackMarket: {
    deliveryHours: 6,
    items: {
      'АКМ': { kind: 'weapons', n: 1, price: 300 }, 'РПК': { kind: 'weapons', n: 1, price: 600 }, 'ПКМ': { kind: 'weapons', n: 1, price: 1500 },
      'РПГ-7': { kind: 'weapons', n: 1, price: 1200 }, 'Снайперська гвинтівка': { kind: 'weapons', n: 1, price: 1400 },
      'НСВ «Утьос»': { kind: 'weapons', n: 1, price: 3000 }, 'АГС-17': { kind: 'weapons', n: 1, price: 4000 }, 'Міномет 81 мм': { kind: 'weapons', n: 1, price: 3500 },
      '762s': { kind: 'ammo', n: 1000, price: 400 }, '545': { kind: 'ammo', n: 1000, price: 350 }, '762r': { kind: 'ammo', n: 1000, price: 600 },
      'pg7': { kind: 'ammo', n: 10, price: 800 }, 'atd': { kind: 'ammo', n: 5, price: 900 }, 'm81': { kind: 'ammo', n: 10, price: 700 },
      'g30': { kind: 'ammo', n: 50, price: 500 }, '127': { kind: 'ammo', n: 200, price: 500 },
      'med': { kind: 'goods', n: 10, price: 300 }, 'fuel': { kind: 'goods', n: 500, price: 400 }, 'parts': { kind: 'goods', n: 10, price: 300 }, 'eng': { kind: 'goods', n: 10, price: 300 },
      'mineAp': { kind: 'goods', n: 12, price: 400 }, 'mineAt': { kind: 'goods', n: 6, price: 900 },
      'bino': { kind: 'goods', n: 2, price: 350 }
    }
  },
  // Запит гравця: «соціалісти НЕ мають підпілля — забираємо майстерню й чорний ринок, даємо
  // офіційні запити на РФ». Соц. влада (f===0) не має доступу до workshop/blackMarket
  // (07g_recruit.js workshopReason/buyReason), натомість — формальний канал постачання від
  // патрона (07h_foreign.js officialRequest): просимо партію за гроші, патрон СХВАЛЮЄ чи
  // ВІДМОВЛЯЄ (детермінований кидок, шанс залежить від стосунків Foreign.geo), без гарантії
  // на відміну від чорного ринку.
  officialSupply: {
    deliveryHours: 10, cooldownHours: 10,
    acceptChanceAt0: 25, acceptChanceAt100: 90,
    items: {
      'АКМ': { kind: 'weapons', n: 1, price: 280 }, 'ПКМ': { kind: 'weapons', n: 1, price: 1300 },
      'РПГ-7': { kind: 'weapons', n: 1, price: 1000 }, 'Снайперська гвинтівка': { kind: 'weapons', n: 1, price: 1200 },
      'НСВ «Утьос»': { kind: 'weapons', n: 1, price: 2600 }, 'АГС-17': { kind: 'weapons', n: 1, price: 3200 }, 'Міномет 81 мм': { kind: 'weapons', n: 1, price: 2800 },
      '762s': { kind: 'ammo', n: 1000, price: 350 }, '122': { kind: 'ammo', n: 20, price: 2500 }, 'g30': { kind: 'ammo', n: 50, price: 450 },
      'fuel': { kind: 'goods', n: 500, price: 350 }, 'parts': { kind: 'goods', n: 10, price: 280 }, 'eng': { kind: 'goods', n: 10, price: 280 },
      'mineAp': { kind: 'goods', n: 12, price: 350 }, 'mineAt': { kind: 'goods', n: 6, price: 800 }
    }
  },

  // Продаж у РФ (запит гравця: «у соц. влади немає торгівлі з РФ»). Соц. влада вивозить через
  // свій прикордонний перехід «Росія» нафту, пальне й продукцію заводів. Товар береться з її
  // об’єктів (склади, НПЗ, нафтовий термінал), пов’язаних своєю територією з переходом; гроші
  // надходять, коли партія перетне кордон (deliveryHours). Втратили перехід раніше — партія
  // пропала. Ціна залежить від стосунків із патроном (×priceAt0 … ×priceAt100). ЗАГЛУШКИ цін.
  russiaTrade: {
    deliveryHours: 3, cooldownHours: 2, maxBatches: 20,
    priceAt0: 0.7, priceAt100: 1.1, geoPerSale: 1,
    items: {
      crude: { kind: 'goods', n: 1000, price: 120 }, fuel: { kind: 'goods', n: 500, price: 220 },
      '545': { kind: 'ammo', n: 1000, price: 200 }, '762s': { kind: 'ammo', n: 1000, price: 220 }, '762r': { kind: 'ammo', n: 1000, price: 350 },
      'pg7': { kind: 'ammo', n: 10, price: 450 }, 'm81': { kind: 'ammo', n: 10, price: 400 }, 'g30': { kind: 'ammo', n: 50, price: 280 }, '127': { kind: 'ammo', n: 200, price: 280 },
      'АК-74': { kind: 'weapons', n: 1, price: 150 }, 'АКМ': { kind: 'weapons', n: 1, price: 160 },
      'parts': { kind: 'goods', n: 10, price: 160 }
    }
  },

  // Цивільні колони й біженці (07l_civil.js). ЗАГЛУШКИ.
  civil: {
    minColumn: 25,            // менше — люди розходяться самі, колони не видно
    peoplePerCar: 4,
    speed: 8,                 // «очок руху» колони за годину (дорога — 1 за гекс)
    corridorEvacShare: 0.03,  // евакуація під коридором: 3% населення за годину
    directK: 0.15, indirectK: 0.3,      // загиблих цивільних на 1 бал вогню по гексу з колоною
    supportHit: 3, supportHitCorridor: 6,
    repHit: 4, repHitCorridor: 10
  },

  // Рішення (фокуси) фракцій — 07k_decisions.js. ЗАГЛУШКИ: ціни (грн), тривалість (год), пороги.
  decisions: {
    contact:     { money: 300,  hours: 4 },
    jointHQ:     { money: 800,  hours: 8,  socShare: 0.45, geoPenalty: 10, fireBonus: 0.1 },
    unitedFront: { money: 1500, hours: 12, allianceHours: 24, volunteers: 2 },
    amnesty:     { money: 500,  hours: 6,  killed: 20 },
    russianArmy: { money: 3000, hours: 10, geo: 70, units: ['inf_platoon', 'inf_platoon', 'veh_mtlb', 'arty_team', 'veh_ural'] },
    mobilization:{ hours: 6, below: 20, manpower: 30 },
    natoAir:     { money: 1000, hours: 8,  geo: 55 },
    westMission: { money: 1200, hours: 12, geo: 75 },
    diasporaMob: { money: 600,  hours: 6,  support: 55, halfHours: 24, cooldown: 48 }
  },

  // Аеропорт і повітряна розвідка ДП (запит гравця). ЗАГЛУШКИ чисел.
  air: {
    airportName: 'Аеропорт «НАТО»',
    airportDeliveryMult: 0.5,          // ПВК і чорний ринок ДП — удвічі швидше, поки аеропорт працює
    uav: {
      name: 'БПЛА RQ-1 Predator',
      airframes: 3,                    // скільки апаратів передано (у Боснії 1995 втратили 2 з 5)
      cooldownHours: 3, rangeHex: 90, radius: 6,     // дальність — уся карта (Predator — сотні км)
      hiddenIn: ['denseForest'],       // під густим лісом камера не бачить
      lossBase: 4, lossPerAA: 10, lossMax: 45   // % втрати за виліт; +за кожен ворожий «Утьос» у районі
    }
  },

  // ---------------------------------------- ГЕОПОЛІТИКА, ПВК, ДОБРОВОЛЬЦІ (рішення автора)
  // Два незалежні канали зовнішньої підтримки, обидва йдуть лише через свій прикордонний
  // перехід «з-за кордону» (map.borderEntry — обирається при генерації сценарію; Scenario.
  // pickBorderEntries), який можна відрізати ворогом (контроль гекса/territory-мережа):
  //  1. ПВК — купується за гроші в будь-який момент (у фазі своєї фракції), ціна й кулдаун
  //     залежать від стосунків із патроном (geo[f], 0..100). Професіонали, але видима
  //     присутність найманців б’є по підтримці penaltyGroup в усіх своїх пунктах.
  //  2. Добровольці — НЕ купуються: або приходять самі хвилею після звільнення населеного
  //     пункту (onLiberate, безкоштовно), або гравець намагається «закликати» їх сам
  //     (callVolunteers) — чим гірші стосунки з діаспорою/патроном, тим довший кулдаун і
  //     вища ціна організації переправи. Без професійного вишколу, але без політичної ціни.
  geopolitics: {
    min: 0, max: 100, startRelation: [50, 50, 50],   // стосунки з патроном для СВ/ДП/НП
    events: {
      liberate: 6,   // звільнили (взяли центр пункту, що був під ворогом) — патрон підбадьорений
      pmcUsed: 2      // найм ПВК — патрон задоволений, що ви його клієнт
    },
    // Рішення автора (запит гравця): замість одного фіксованого «взводу» заклик ПВК тепер
    // відкриває меню замовлення — кожен патрон пропонує свій набір items (ключ → тип
    // підрозділу, назва, множник ціни від базової pmc.money). У «Вагнера» (соц. влада) набір
    // багатший — додається МТ-ЛБ, саме як у реальних поставок цієї ПВК.
    // Рішення автора (запит гравця: «добровольці — це не ПВК, ПВК — окрема движуха»): держава-
    // спонсор (з нею — «стосунки», офіційні запити, інвестиції) і добровольці — окремо від ПВК.
    // ПВК (patrons нижче) — лише найманці за гроші; добровольці приходять від своєї спільноти.
    sponsors: {
      0: { name: 'Росія',               volunteers: 'Російські добровольці' },
      1: { name: 'Країни НАТО',         volunteers: 'Західні добровольці' },
      2: { name: 'Закордонна діаспора', volunteers: 'Добровольці діаспори' }
    },
    patrons: {
      0: { name: 'ПВК «Вагнер»', penaltyGroup: 'yug', ammo: null, entryName: 'Прикордонний перехід «Росія»',
           items: {
             platoon: { unitType: 'inf_platoon', label: 'Піхотний взвод', priceMult: 1 },
             mtlb:    { unitType: 'veh_mtlb',    label: 'МТ-ЛБ з екіпажем', priceMult: 0.65 },
             mg:      { unitType: 'mg_team',     label: 'Кулеметний розрахунок', priceMult: 0.4 },
             ags:     { unitType: 'ags_team',    label: 'Гранатометний розрахунок (АГС-17)', priceMult: 0.5 },
             arty:    { unitType: 'arty_team',   label: 'Гаубичний розрахунок (Д-30)', priceMult: 1.8 },
             // Тягач окремим пунктом (запит гравця): гармату без нього возити практично
             // неможливо (arty_team.mp=3) — замовляється як звичайна машина.
             tow:     { unitType: 'veh_ural',    label: 'Тягач «Урал-4320» для гаубиці', priceMult: 0.55 }
           } },
      1: { name: 'ПВК «Атлантик Шилд»', penaltyGroup: 'rus', ammo: { key: '762s', n: 1500 }, entryName: 'Аеродром «НАТО»',
           items: {
             platoon: { unitType: 'inf_platoon', label: 'Піхотний взвод', priceMult: 1 },
             mg:      { unitType: 'mg_team',     label: 'Кулеметний розрахунок', priceMult: 0.4 },
             ags:     { unitType: 'ags_team',    label: 'Гранатометний розрахунок (АГС-17)', priceMult: 0.5 },
             arty:    { unitType: 'arty_team',   label: 'Гаубичний розрахунок (Д-30)', priceMult: 1.8 },
             tow:     { unitType: 'veh_ural',    label: 'Тягач «Урал-4320» для гаубиці', priceMult: 0.55 }
           } },
      2: { name: 'Легіон «Вовк»', penaltyGroup: 'cauc', ammo: null, entryName: 'Гірський перевал',
           items: {
             platoon: { unitType: 'inf_platoon', label: 'Піхотний взвод', priceMult: 1 },
             mg:      { unitType: 'mg_team',     label: 'Кулеметний розрахунок', priceMult: 0.4 },
             ags:     { unitType: 'ags_team',    label: 'Гранатометний розрахунок (АГС-17)', priceMult: 0.5 },
             arty:    { unitType: 'arty_team',   label: 'Гаубичний розрахунок (Д-30)', priceMult: 1.8 },
             tow:     { unitType: 'veh_ural',    label: 'Тягач «Урал-4320» для гаубиці', priceMult: 0.55 }
           } }
    },
    pmc: {
      money: 2500,            // дешевше за колишніх «добровольців за гроші» (було 4000)
      priceAt0: 1.4, priceAt100: 0.7,     // множник ціни залежно від стосунків (0 = погані, 100 = чудові)
      cooldownHours: 36,
      deliveryHours: 8,        // бізнес, не дипломатія — швидше за добровольців
      unitType: 'inf_platoon',
      experience: 2,           // «Загартований» — професіонали
      morale: 75,
      supportPenalty: 4        // −4 підтримки penaltyGroup у кожному своєму пункті за прибуття
    },
    volunteers: {
      unitType: 'inf_platoon',
      experience: 0,           // «Недосвідчений» — цивільні ентузіасти без вишколу
      morale: 70,
      deliveryHours: 14,       // довше: добираються самостійно, нелегально
      liberationSupport: 6,    // «хвиля підтримки»: +6 підтримки у щойно звільненому пункті
      callCooldownAt0: 36, callCooldownAt100: 8,   // спроба закликати: раз на 8–36 год за стосунками (зменшено на запит гравця)
      callMoneyAt0: 1500, callMoneyAt100: 0,       // за поганих стосунків — платити за організацію переправи
      // Запит гравця: «добровольці — не ПВК, довго прибувають»: автоматична хвиля при звільненні
      // села тепер АСИМЕТРИЧНА — переможець (узяв село) отримує небагато (фаворити не спішать,
      // вони й так перемагають), переможений (втратив) — більше і ШВИДШЕ (бачать, що їхній
      // фаворит «не вивозить», і реагують різкіше). 07h_foreign.js captureWave.
      captureWave: { winMin: 1, winMax: 3, loseMin: 2, loseMax: 4, loseDeliveryMult: 0.5 }
    },
    // Запит гравця: «повстанці можуть просити іноземні інвестиції» — третій, окремий канал
    // (на відміну від ПВК і добровольців, дає ГРОШІ, не підрозділи чи товар), лише для
    // повстанців (f===1/2 — соц. влада й так має держбюджет і офіційні запити officialSupply).
    // Патрон може відмовити (детермінований hash2-кидок, шанс залежить від стосунків geo[f]),
    // сума теж залежить від стосунків (07h_foreign.js investReason/requestInvestment).
    investment: {
      cooldownHours: 24, deliveryHours: 6,
      acceptChanceAt0: 20, acceptChanceAt100: 75,
      amountAt0: 800, amountAt100: 2500
    }
  },

  // -------------------------------------- ПОЛОНЕНІ: УТРИМАННЯ, ПРАЦЯ, ДОПИТ (запит гравця)
  // «Полонені - допрацьовуємо»: обрано утримання/табори, примусову працю й допит (07e_politics.js
  // hourPrisoners/setLabor/interrogate). Партія полонених — запис у state.prisoners (той самий
  // масив, що й для обміну полоненими), з новими опціональними полями labor/interrogated.
  pow: {
    upkeepPerHour: 0.4,       // грн/полонений/год — утримання (їжа, охорона); знімається щогодини
    escapeChance: 8,          // % шанс втечі ЗА ГОДИНУ для партії, якщо утримання не сплачено (гроші <0)
    escapeShare: 0.2,         // частка партії, що тоді втікає назад до своїх (повертає manpower походженню)
    laborIncomePerHour: 0.9,  // грн/полонений/год доходу з примусової праці (> upkeep — чистий прибуток)
    laborSupportPenalty: 0.1, // −підтримка в усіх своїх пунктах за кожних 10 «трудармійців» за годину (етична ціна)
    interrogateMoney: 200,    // разова вартість допиту партії (раз на партію)
    interrogateIntelHours: 24 // скільки годин дані з допиту лишаються «свіжими» в панелі
  },

  // ---------------------------------------- РЕР: РАДІОЕЛЕКТРОННА РОЗВІДКА (запит гравця)
  // «...дорозвідку можна буде проводити... пінгувати переміщення людей, але треба щоб це
  // було ГРАМОТНО, а не як єбейша перевага». Вибір гравця: окремий підрозділ (ew_team,
  // unitTypes нижче, нормально формується через набір — не PMC-ексклюзив), «лише натяк на
  // рух, не позицію». Балансується ЧОТИРЬОХ незалежними обмеженнями (06_intel.js, блок ew):
  //  1. ціль має РУХАТИСЯ чи СТРІЛЯТИ цієї години (u.movedTurn/u.firedTurn) — мовчазний/
  //     нерухомий ворог для РЕР «невидимий», як і в житті;
  //  2. один підрозділ РЕР виявляє НЕ ВСІХ активних у радіусі, а лише ОДНУ (найближчу) ціль
  //     за раз — не «відкриває мапу»;
  //  3. кулдаун між вдалими пеленгами одного підрозділу (cooldownHours) — не щогодини;
  //  4. позиція — завжди ПРИБЛИЗНА (той самий fuzz, що й звукова контрбатарейна розвідка,
  //     Intel.soundFuzzIdx), тип і чисельність підрозділу НЕ розкриваються цим піном
  //     (якщо раніше вже впізнано іншим способом — старе впізнання не стирається).
  //  5. РЕР активний лише коли підрозділ поставлено в стійку «розвідка» (u.stance==='observe') —
  //     гравець свідомо «включає» пеленгування, а не воно працює завжди фоном;
  //  6. похибка позиції росте З ДИСТАНЦІЄЮ (чим далі ціль — тим неточніший пін): лінійно від
  //     minErrorShare (поруч) до maxErrorShare (на межі дальності range), той самий механізм
  //     фуzz-у, що й звукова контрбатарейна розвідка (Intel.soundFuzzIdx), лише з перемінним share.
  ew: {
    range: 7000,            // дальність «пеленгування» — суттєво далі звичайної видимості/слуху
    cooldownHours: 5,       // підрозділ РЕР «відпочиває» між вдалими пеленгами (раз на кілька годин)
    minErrorShare: 0.12,    // похибка позиції біля самого підрозділу РЕР
    maxErrorShare: 0.65     // похибка позиції на межі дальності range
  },

  // -------------------------------------- ШПИГУНИ / ДИВЕРСІЇ (запит гравця)
  // Доступно всім фракціям — заслати агентуру у ворожий (не союзний, не свій) населений
  // пункт, щоб зашкодити тамтешнім об’єктам противника (той самий ефект, що й стихійний
  // «саботаж» від невдоволеного населення, лише за гроші гравця й за наказом). Рішення
  // автора щодо балансу (запит гравця: «найкращі у демократів і націоналістів за розвідку»):
  // соц. влада має штатну розвідку держбезпеки, але демократи й націоналісти — підпільний
  // досвід повстанців, тому в них суттєво вищий шанс успіху й нижчий кулдаун.
  espionage: {
    money: 600,
    // Запит гравця: «диверсії проводимо частіше» — кулдауни вдвічі менші, ніж були.
    cooldownHours: [30, 18, 18],      // СВ / ДП / НП
    baseChance: 45,                    // % успіху за замовчуванням (соц. влада)
    factionBonus: [0, 20, 20],         // ДП/НП — +20 до шансу успіху
    caughtSupportLoss: 6               // провал: −підтримка ініціатора серед населення пункту (розкрита диверсія)
  },

  // ---------------------------------------- ОРГАНІЗАЦІЯ (рішення автора)
  organization: {
    squadSize: 5,              // виділене відділення
    platoonMin: 15,            // від 15 осіб за штатом об’єднаний підрозділ стає взводом
    actionShare: 0.25,         // реорганізація займає 25% години (ЗАГЛУШКА)
    splittable: ['inf_platoon'],
    mergeable: ['inf_squad', 'inf_platoon', 'mg_team', 'at_team', 'recon', 'eng_squad', 'supply_team']
  },

  // ------------------------------------------- ЛОГІСТИКА (етап 3, ЗАГЛУШКИ)
  goods: {
    fuel:  { name: 'Пальне',          unit: 'л',     kg: 0.85 },
    crude: { name: 'Сира нафта',      unit: 'л',     kg: 0.9 },
    med:   { name: 'Медичні запаси',  unit: 'компл.', kg: 5 },
    parts: { name: 'Запчастини',      unit: 'компл.', kg: 10 },
    eng:   { name: 'Інженерне майно', unit: 'компл.', kg: 25 },
    mineAp: { name: 'Міни ПМН-2 (протипіхотні)',  unit: 'шт.', kg: 0.4 },
    mineAt: { name: 'Міни ТМ-62М (протитанкові)', unit: 'шт.', kg: 9.5 },
    bino:  { name: 'Бінокль', unit: 'компл.', kg: 0.6 }
  },
  weaponKg: 4,                 // маса одиниці стрілецької зброї у вантажі
  logistics: {
    // Радіус постачання рахується не гексами, а «вартістю»: дорога дешева, бездоріжжя дороге.
    // Бюджет 9 => дорогою ≈15 гекс. (3,75 км), полем ≈6 гекс. (1,5 км), лісом/бездоріжжям ще менше.
    supplyBudget: 8,
    supplyCost: { road: 0.6, offroad: 2.2, forest: 3.2, denseForest: 4.5, swamp: 4.5, mountains: 4.5 },
    resupplyShare: 0.5,        // за годину автопостачання поповнює до 50% боєкомплекту кожного калібру
    replacementsPerHour: 2,    // поповнення людьми за годину на підрозділ (з резерву фракції)
    mixShare: 0.3,             // «змішаний» вантаж бере не більше 30% кожного запасу складу
    actionShare: 0.25,         // ручні дії постачання займають 25% години
    vehicleCargoKg: { veh_kamaz: 8000, veh_mtlb: 2000, veh_uaz: 600, civ_pickup: 800, civ_car: 300, civ_van: 1500 },
    // Рішення автора (запит гравця): «піший вантаж» — скільки кг інженерного майна/БК може
    // нести на собі піший підрозділ без машини (носять на плечах, тому менше й повільніше за
    // машину). Дозволяє інженерам брати своє майно самостійно і логістичній групі носити
    // боєприпаси на передову без конвою.
    footCargoKg: { eng_squad: 150, supply_team: 400 },
    fieldDepotKg: 30000        // місткість польового складу
  },
  // Запит гравця: «вразливі конвої постачання» — тилова передача запасів (підприємство →
  // склад мережі, 07d_logistics.js endOfHour, розділ 4) більше не телепортується миттєво в
  // той самий гекс-крок: вантаж їде КОНВОЄМ кілька годин (швидкість/відстань) і весь цей час
  // може потрапити в засідку — ризик росте, чим ближче до маршруту (джерело/середина/ціль)
  // опиняється ворожий підрозділ. Засідка — детермінований hash2-кидок (не Math.random()),
  // забирає частку вантажу конвою; доставка не скасовується, решта їде далі.
  convoy: {
    speedHexPerHour: 8,      // умовна швидкість конвою дорогою (гекс/год)
    minHours: 1,
    dangerRadius: 4,         // ворог ближче цього до маршруту — є ризик засідки цієї години
    ambushChanceAtZero: 35,  // % ризику за годину, якщо ворог прямо біля маршруту (0 гекс)
    ambushChanceAtEdge: 5,   // % ризику на межі dangerRadius
    lossShare: 0.5           // частка вантажу конвою, втрачена за одну засідку
  },
  medical: {
    untreatedDeathPerHour: 0.04,   // частка поранених без допомоги, що помирає за годину
    stabilizedDeathPerHour: 0.005, // поруч евакуаційна група
    hospitalDeathPerHour: 0.005,
    hospitalRecoverPerHour: 0.04,  // повертаються до строю (у резерв фракції)
    medPerPatientHour: 0.2,        // медзапасів на пацієнта за годину
    medevacCapacity: 6             // евакгрупа несе до 6 поранених
  },
  facilities: {
    depot:       { name: 'Склад',                    short: 'СКЛ', capacityKg: 200000 },
    fieldDepot:  { name: 'Польовий склад',           short: 'ПС',  capacityKg: 30000 },
    hospital:    { name: 'Польовий шпиталь',         short: 'ШП',  beds: 40 },
    ammo_plant:  { name: 'Завод боєприпасів',        short: 'ЗБ',  cost: 250, out: { ammo: { '545': 1500, '762s': 1200, '762r': 800, 'pg7': 6, 'm81': 12, 'g30': 60, '127': 100 } } },
    arms_plant:  { name: 'Завод стрілецької зброї',  short: 'ЗЗ',  cost: 150, out: { weapons: { 'АК-74': 2, 'АКМ': 1 } } },
    repair_base: { name: 'Ремонтна база',            short: 'РБ',  cost: 60,  out: { goods: { parts: 3 } }, repairPerHour: 10, partsPerRepair: 1 },
    refinery:    { name: 'Нафтопереробний завод',    short: 'НПЗ', cost: 120, crudeIn: 1200, fuelOut: 900 },
    motorpool:   { name: 'Військовий автопарк',      short: 'АП' },
    workshop:    { name: 'Підпільна майстерня',      short: 'ПМ', cost: 60, out: { ammo: { '762s': 300, 'm81': 2 }, goods: { parts: 1 } }, repairPerHour: 5 },
    oil_field:   { name: 'Нафтове родовище',         short: 'НР',  cost: 50,  out: { goods: { crude: 1500 } } },
    // Командний пункт (запит гравця: «Після вириття бліндажа — там можна розгорнути командний
    // пункт! Ми це так і не реалізували») — розгортається лише в гексі з уже готовим бліндажем
    // (map.shelter > 0), моделюється як звичайний Logistics-об’єкт (тому автоматично успадковує
    // ту саму вразливість до захоплення/знищення, що й інші об’єкти — 07d_logistics.js).
    // Ефект: підрозділи фракції в радіусі moraleRadius відновлюють мораль швидше (05_engine.js).
    cp:          { name: 'Командний пункт',          short: 'КП',  moraleRadius: 3, moraleBonus: 2 },
    // Аеропорт ДП (запит гравця) — смуга на 3 гекси, вантажні рейси й база БПЛА (07j_air.js)
    airport:     { name: 'Аеропорт',                 short: 'АЕР' },
    checkpoint:  { name: 'Блокпост',                 short: 'БП' }
  },
  economy: {
    startMoney: [6000, 2500, 2500],
    startManpower: [60, 40, 40],
    income: { city: 900, village: 120 },          // за годину від підконтрольного населеного пункту
    manpowerPerHour: { city: 1, village: 0.3 },  // мобілізаційний ресурс за годину
    recruitCost: 10,                             // гроші за кожного новобранця (спорядження, утримання)
    capturedDamage: 30,                          // захоплене підприємство втрачає 30% стану
    capturedOfflineHours: 3                      // і стоїть 3 години
  },

  // ------------------------------------------ НАСЕЛЕННЯ (етап 4, ЗАГЛУШКИ)
  population: {
    groups: { yug: 'Юготари', rus: 'Росіяни', cauc: 'Кавказькі народи' },
    // склад населення тестового сценарію за індексом населеного пункту (0 — Місто А)
    settlements: [
      { pop: 62000, mix: { yug: 0.70, rus: 0.22, cauc: 0.08 } },
      { pop: 1800,  mix: { yug: 0.82, rus: 0.15, cauc: 0.03 } },
      { pop: 1400,  mix: { yug: 0.95, rus: 0.03, cauc: 0.02 } },
      { pop: 1600,  mix: { yug: 0.35, rus: 0.60, cauc: 0.05 } },
      { pop: 1200,  mix: { yug: 0.30, rus: 0.10, cauc: 0.60 } },
      { pop: 1100,  mix: { yug: 0.85, rus: 0.10, cauc: 0.05 } }
    ],
    // базова підтримка груп: [соц. влада, дем. повстанці, нац. повстанці], 0–100
    baseSupport: { yug: [40, 35, 45], rus: [60, 25, 5], cauc: [35, 40, 10] },
    driftToBase: 0.02,             // щогодини підтримка повертається до базової на 2% різниці
    orderGain: 0.3,                // спокійна година під контролем фракції: +0,3
    civK: { city: 0.04, village: 0.018, industrial: 0.02 },  // цивільних уражено на 1 бал вогню в забудові (піднято — один обстріл мав давати відчутні втрати)
    indirectCivMult: 4,            // міни в забудові небезпечніші для цивільних
    civKilledShare: 0.35,
    supportPerCiv: 40,             // втрата підтримки стрільця = цивільні × 40 / √населення
    damagePerFire: 0.07,           // руйнування житла на 1 бал вогню (% на гекс забудови; піднято — один наліт мав лишати видимий слід)
    refugeesCombat: 0.005,         // година боїв у пункті: 0,5% населення тікає
    refugeesDamage: 0.002,         // житло зруйноване >50%: ще 0,2%/год
    hardshipSupport: 0.3,          // зруйнована інфраструктура б’є по підтримці контролюючої сторони
    repairPerHour: 0.5,            // відновлення інфраструктури під спокійним контролем, %/год
    incomeBase: 0.4, incomePerSupport: 1.2,   // множник доходу = 0,4 + 1,2 × підтримка
    protestBelow: 30, strikeBelow: 18,
    sabotageOwnBelow: 30, sabotageOtherAbove: 50, sabotagePerHour: 0.15,
    informersAbove: 60,            // з такою підтримкою мешканці доносять про ворога в пункті
    // Запит гравця: «партизанський опір» — поки пункт тримається тими самими умовами, що й
    // стихійний саботаж (підтримка контролера нижче sabotageOwnBelow, іншої фракції вище
    // sabotageOtherAbove), росте накопичувач s.resistance (0..100) — довше під «небажаним»
    // контролем = вищий опір. Опір прискорює саботаж (sabotageBoost) і, за порогом spawnAt,
    // виливається у партизанський підрозділ на користь найпідтримуванішої іншої фракції
    // (07e_politics.js hourPopulation/spawnPartisans) — без участі гравця, це не ополчення.
    resistance: {
      rate: 1.2, decay: 2.5,            // накопичення/згасання опору за годину
      sabotageBoost: 2.5,               // саботаж швидший до ×(1+2.5) при опорі 100
      spawnAt: 70, spawnCost: 35, spawnCooldownHours: 48,
      unitType: 'inf_squad'
    },
    aid: { money: 300, support: 4 },
    militia: { supportAbove: 55, money: 400, size: 6, minGroupPop: 150, tension: 2, homeRadius: 3, farRadius: 12,
               homeMoraleMult: 0.7, farMoraleMult: 1.3, homeRecover: 2 },   // національні ополчення: удома стійкіші, далеко — ні
    captureRefugees: 0.03, captureMoneyLoss: 0.15,
    // Рішення автора (запит гравця): пропаганда — дешевший за гум. допомогу спосіб підняти
    // підтримку в пункті, особливо вигідний одразу після того, як ворог там обстріляв
    // цивільних (Politics.onCombat уже веде s.lastCivBy) — «ворог убиває цивільних» підсилює
    // ефект і трохи підриває підтримку звинуваченої фракції там само.
    propaganda: { money: 250, support: 3, cooldownHours: 12, outrageMult: 2.2, outrageWindowHours: 12, outrageEnemyLoss: 0.5 }
  },
  diplomacy: {
    proposalTTL: 24,               // годин на відповідь
    ceasefireHours: 12, corridorHours: 6, intelHours: 24, supplyHours: 24,
    breakReputation: 20, breakSupport: 5, keepReputationPerDay: 2
  },
  campaign: { days: 3 },            // тривалість тестової кампанії, діб

  // ---------------------------------------------------------- БІЙ (етап 2)
  // Усі значення — НАЛАШТУВАННЯ, підібрані серією тестових боїв.
  // Стандартні правила варгеймів (07m_tactics.js). Очки руху — частка повної години підрозділу.
  tactics: {
    // Зона контролю: вхід у гекс поруч із видимим бойовим підрозділом противника дорожчий.
    // Розвідгрупа просочується; наказ «Відступ» надбавки не платить.
    zoc: { extraShare: 0.25, exempt: ['recon'], noZoc: ['medevac', 'supply_team', 'ew_team', 'arty_team', 'mortar', 'crew'] },
    // Перехресний вогонь: свій підрозділ тримає ціль під прямим вогнем з іншого боку
    flank: { minAngle: 120, maxDist: 2, fire: 1.2, fortFactor: 0.5 },
    // Притиснутий вогнем: не штурмує, не прикриває фланг; на початку своєї фази має половину ОР
    pinned: { at: 60, mpShare: 0.5 },
    // Реактивний вогонь: наказ «Оборона» раз на годину б’є по ворогу, що маневрує поруч
    reaction: { maxDist: 2, minAmmo: 0.3, attacker: 0.5, defender: 0.3 },
    // Ближній штурм: сусідній гекс, шквальний вогонь; оборона відходить — штурмова група займає гекс
    assault: {
      types: ['inf_squad', 'inf_platoon', 'mg_team', 'at_team', 'eng_squad', 'recon', 'veh_mtlb'],
      minMorale: 40, minFit: 3, attacker: 1.35, defender: 1.2,
      shock: 8,             // додаткова втрата моралі оборони, що програла ближній бій
      yieldMorale: 50,      // оборона відходить із нижчою мораллю…
      yieldOdds: 3          // …або коли боєздатних у штурмовій групі втричі більше
    },
    // Поза зоною постачання (годин поспіль; перші 8 — на носимих запасах): вогонь, утрата моралі за годину
    isolation: [
      { hours: 8,  fire: 0.9, morale: 0 },
      { hours: 16, fire: 0.8, morale: 1 },
      { hours: 24, fire: 0.7, morale: 2 }
    ]
  },

  combat: {
    casualtyK: 0.08,           // осіб уражено на 1 бал ефективного вогню (до укриття); підвищено вдвічі за рішенням автора
    suppressionK: 0.9,         // придушення на 1 бал вогню
    killedShare: 0.3,          // частка загиблих серед уражених (решта — поранені)
    rangeFalloff: 0.5,         // на граничній дальності ефективність ×(1 − 0,5)
    attackMinMp: 0.5,          // для атаки потрібно щонайменше 50% очок руху години
    intensity: {
      low:      { name: 'Стримана',      ammo: 0.5, effect: 0.6 },
      normal:   { name: 'Нормальна',     ammo: 1,   effect: 1 },
      high:     { name: 'Шквальна',      ammo: 2,   effect: 1.4 },
      // На придушення: дешевий, слабколетальний вогонь. Дозволяє (07_combat.js, resolveTarget/
      // previewAttack) бити ПРЯМОЮ зброєю по гексу без підтвердженого живого противника —
      // по застарілій позначці або просто по «ймовірній» позиції, не лише по виявленому
      // ворогу (на відміну від звичайної атаки, яка вимагає видиму ціль для прямого вогню).
      suppress: { name: 'На придушення', ammo: 0.5, effect: 0.5 }
    },
    experienceFire:   [0.75, 0.9, 1, 1.1, 1.2],   // вплив досвіду на вогонь
    experienceMorale: [1.25, 1, 0.9, 0.8, 0.7],   // множник втрати моралі
    xpForLevel: [0, 3, 8, 16, 30],                // бойовий досвід для рівнів
    // Укриття: частка, на яку зменшуються втрати
    cover: { sea: 0, plain: 0, forest: 0.3, denseForest: 0.45, mountains: 0.4, swamp: 0.1, coast: 0.05, village: 0.35, city: 0.5, industrial: 0.45, farmland: 0.05 },
    fortCoverPerLevel: 0.1,    // підготовлена оборона: +10% укриття за рівень
    fortMax: 3,                // рівні: 1 година в обороні = +1 рівень
    ambushAttacker: 1.25,      // засідка: атакуючий не був виявлений ціллю
    ambushDefender: 0.5,       // ціль, захоплена зненацька, відповідає слабше
    // Рішення автора (запит гравця «засідка не працює»): ПІДГОТОВЛЕНА засідка (наказ «Засідка»)
    // — окремо від випадкової атаки невидимим противником. Засідник стріляє шквальним вогнем
    // з укриття (без штрафу за маневр), бонус до першого вогню вищий, а ціль відповідає ледь-ледь.
    // Усі свої підрозділи в засідці, що дістають до цілі, стріляють разом (вогневий мішок).
    ambushPositionAttacker: 1.6,
    ambushPositionDefender: 0.4,
    // Рішення автора: приводимо гру до стандарту жанру варгеймів — бойовий результат більше
    // не суто детермінований. Кожна сторона в бою отримує окремий «кидок» ефективності вогню
    // в межах ±combatRoll.band (детермінований хеш від seed карти, номера юніта, цілі й години —
    // той самий бій на тому самому збереженні завжди дає той самий результат, Math.random()
    // так і не використовується). Кидок показується гравцю прямо в звіті бою («кидок ×…»).
    combatRoll: { enabled: true, band: 0.15 },  // ±15% до ефективності вогню кожної сторони
    // Техніка
    exposure: { soft: 1, wheeled: 0.7, armored: 0.15 },     // наскільки екіпаж уразливий для стрілецької зброї
    vehicleDamageAT: 1.2,      // пошкодження стану машини на 1 бал протитанкового вогню
    vehicleDamageSmall: { soft: 0, wheeled: 0.35, armored: 0.01 },
    // Міномети
    indirectFreshnessPerHour: 0.25,  // точність по застарілих даних падає на 25% за годину (мін. 25%)
    // Вогонь по площі (гекс без відомого противника): лише навісна зброя (міномет, АГС)
    areaFire: {
      observed: 0.6,   // гекс під спостереженням своїх — коригування вогню, але ціль не видно
      blind: 0.35      // гекс поза спостереженням — стрільба «по квадрату» без коригування
    },
    indirectCoverFactor: 0.5,        // природне укриття проти мін діє наполовину
    // Пристрілка: навісна зброя, що б’є по тій самій цілі годину за годиною без перерви, коригує вогонь.
    // 1-й виклик поспіль — пристрілка (гірше), 2-й — норма, 3-й і далі — вогонь пристріляний (краще).
    zeroing: { first: 0.75, second: 1, third: 1.3 },
    // Контрбатарейне виявлення: після кількох влучань поспіль з тієї самої позиції постраждала
    // сторона вираховує напрямок (звук пострілу) і приблизну дистанцію (час підльоту снаряда) —
    // напрямок точний, дистанція — з похибкою.
    counterBattery: { hitsForDetect: 2, distanceErrorShare: 0.3 },
    // Щільність у гексі під навісним вогнем: що більше людей, то більше уражених
    // (множник = √(люди / densityBase), у межах [densityMin; densityMax]); ділиться між підрозділами пропорційно складу
    indirectDensity: { base: 6, min: 0.7, max: 2 },
    indirectFortFactor: 1.5,         // обладнані позиції проти мін діють у 1,5 раза сильніше
    // Мораль
    moraleLossPerPct: 0.8,     // −0,8 моралі за кожен 1% втраченого боєздатного складу
    moraleSuppressionDiv: 8,   // −1 за кожні 8 одиниць придушення
    moraleAmbushed: 6,
    moraleWin: 3,              // атакуючий завдав більше втрат, ніж отримав
    // Рішення автора (за відгуком гравця: відступ за моралі 44 — це ще «нормальний» бій, не
    // крах — знижено порогу, щоб підрозділи трималися довше і відступали лише за дійсно
    // низької моралі): 40 → 25 (і пропорційно disperseBelow/surrenderBelow нижче).
    retreatBelow: 25,          // відступ (базове значення для «регулярних» військ, Досвідчений)
    // Рішення автора (запит гравця): вимушений відступ — РІВНО один гекс назад, не марш у
    // тил; findRetreatHex більше не шукає шляху по бюджету МР, лише серед сусідніх гексів.
    retreatMpShare: 0.125,     // вартість самого кроку відступу (списується з ОР підрозділу)
    retreatWeights: { threat: 10, threatCap: 10, friend: 3, ownControl: 4, road: 3, danger: 25 },  // вибір напрямку відступу (віддалення від ворога рахується до 10 гексів)
    disperseBelow: 12,         // розсіювання (базове значення для «регулярних»)
    surrenderBelow: 6,         // можлива капітуляція (базове значення для «регулярних»)
    // Рішення автора: стійкість залежить від досвіду (CONFIG.experience, той самий індекс
    // 0..4). Множник застосовується до retreatBelow/disperseBelow/surrenderBelow: новобранці
    // («ополченці», Недосвідчений) ламаються вже за середньої моралі, регулярні війська —
    // за низької, ветерани й еліта — лише за дуже низької.
    experienceResolve: [1.4, 1.0, 0.8, 0.55, 0.4],
    surroundedPenalty: 10,
    moraleRecoverPerHour: 3,   // без бою й контакту
    suppressionDecayPerHour: 35,
    disperseShare: 0.4,        // частка боєздатних, що відстає при розсіюванні
    stragglerReturnShare: 0.35,// повертається за годину без контакту з ворогом
    stragglerLostShare: 0.2,   // зникає безвісти за годину, якщо поруч ворог
    // Рішення автора (запит гравця): непоховані тіла своїх загиблих у гексі щогодини тиснуть
    // на мораль підрозділів, що там стоять — всі знають, що поруч лежать загиблі. Знімається
    // дією «Забрати загиблих» (Loot.recoverDead), яка очищує Loot.cacheAt(...).dead[faction].
    deadMoraleLoss: 3,
    // ---------------------------------- ІМЕННІ ВЕТЕРАНИ (запит гравця: «За іменних ветеранів +»)
    // Підрозділ, що в бою завдав ворогу відчутних утрат і сам вижив, має шанс «отримати»
    // іменного героя — почесне ім’я й постійний бонус (мораль, бойова ефективність). Герой
    // лишається з підрозділом і переживає відступ/розсіювання — втрачається лише якщо сам
    // підрозділ остаточно вибуває з кампанії (знищення, повне розсіювання до нуля боєздатних;
    // cleanup() у 07_combat.js, де і стирається — просто тим, що об’єкт підрозділу зникає).
    heroes: {
      minCas: 4,          // «визначний бій»: не менш як стільки уражень ворога за один бій
      chance: 10,         // % шанс геройства за визначний бій (детермінований hash2, не Math.random)
      moraleBonus: 10,    // постійний бонус до базової й поточної моралі
      fireMult: 1.12,     // +12% бойова ефективність вогню підрозділу назавжди
      names: {
        0: ['Петро Гнатюк', 'Сергій Бондар', 'Олексій Мороз', 'Віктор Климчук'],
        1: ['Андрій Шевчук', 'Тарас Левицький', 'Богдан Орел', 'Назар Кравчук'],
        2: ['Руслан Абдуллаєв', 'Заур Хасієв', 'Ахмед Байраков', 'Іслам Царнаєв']
      }
    }
  },

  // ---------------------------------------------------- РОЗВІДКА (етап 2)
  detection: {
    baseRange: { foot: 3, recon: 5, vehicle: 2 },   // гекси (3 = 750 м)
    observeBonus: 1,           // наказ «Розвідка» (спостереження)
    mountainObserverBonus: 1,  // спостерігач у горах
    // Рішення автора (запит гравця): «розвідників треба ставити в укритті» — прихований
    // спостережний пункт. Розвідка в стійці «Розвідка», що простояла в гексі з природним
    // укриттям (ліс/забудова/гори — concealment>0 нижче) без руху цієї години, бачить далі.
    coverObserverBonus: 1,
    // «Бінокль» — спорядження (Field.issueBinoculars, CONFIG.goods.bino), додає дальність
    // будь-якій розвідці, що його отримала (незалежно від стійки чи укриття).
    binocularsBonus: 1,
    concealment: { sea: 0, plain: 0, forest: 1, denseForest: 2, mountains: 1, swamp: 0, coast: 0, village: 1, city: 2, industrial: 1, farmland: 0 },
    vehicleConcealment: -1,    // техніку помітити легше
    stanceConcealment: 1,      // у розвідці або в обладнаній обороні
    firedConcealment: -1,      // підрозділ, що вів вогонь цієї години
    blocksLOS: ['forest', 'denseForest', 'city', 'village', 'industrial', 'mountains'],
    night: { from: 22, to: 5, penalty: 2 },  // з 22:00 до 05:59 дальність −2
    identifyRange: 2,          // тип підрозділу визначається з 2 гексів
    strengthRange: 1,          // чисельність — у безпосередньому контакті
    confidenceLossPerHour: 15  // упевненість у застарілій позначці
  },

  factions: [
    { id: 0, key: 'soc', name: 'Соціалістична влада',     short: 'Соц. влада',     color: '#a4433a', light: '#e7c3bd' },
    { id: 1, key: 'dem', name: 'Демократичні повстанці',  short: 'Дем. повстанці', color: '#3b5f8f', light: '#c2d0e2' },
    { id: 2, key: 'nat', name: 'Націоналістичні повстанці', short: 'Нац. повстанці', color: '#a87d22', light: '#ead9b0' }
  ],

  experience: ['Недосвідчений', 'Досвідчений', 'Загартований', 'Ветеран', 'Еліта'],

  moraleBands: [
    { min: 80, name: 'Висока' },
    { min: 60, name: 'Стійка' },
    { min: 40, name: 'Похитнута' },
    { min: 20, name: 'Низька' },
    { min: 1,  name: 'Близька до паніки' },
    { min: 0,  name: 'Втрата організованості' }
  ],

  // Перелік невирішених параметрів — показується в грі (меню «Параметри»)
  unresolved: [
    'Витрати руху пішки для гір, узбережжя, промзони та сільгоспугідь (зараз 3 / 1 / 2 / 1).',
    'Очки руху й таблиці витрат для техніки (УАЗ 40, КамАЗ 36, МТ-ЛБ 42 ОР/год — свідомо занижено проти реалістичної швидкості заради темпу гри).',
    'Чи може МТ-ЛБ долати річки вплав (зараз — ні, лише мостами).',
    'Контроль населеного пункту (зараз — за центральним гексом).',
    'Ліміт підрозділів в одному гексі (зараз — без ліміту).',
    'Година початку кампанії (зараз 06:00).',
    'Стартова мораль, досвід, арсенали фракцій тестового сценарію.',
    'Бойові характеристики зброї, укриття, виявлення та мораль — підібрані Claude, наближено до реальних (можна змінити).',
    'Вогонь по площі навісною зброєю: точність 60% під спостереженням / 35% наосліп (поставив Claude).',
    'Швидкість руху дорогами (зараз швидко для тестів; автор зменшить до релізу).',
    'Знищена техніка не залишає уламків і не може бути захоплена.',
    'Частка загиблих серед тих, хто був у знищеній машині (зараз 50/50), і час реорганізації (25% години).',
    'Відомий стан контролю території поки однаковий для всіх фракцій.',
    'Логістика, медицина й економіка: вартість постачання дорогою/полем, темпи поповнення, смертність поранених, ліжка шпиталю, виробництво заводів, доходи — числа поставив Claude (можна змінити).',
    'Населення, підтримка, дипломатія, події та цілі перемоги тестового сценарію — числа поставив Claude (можна змінити).',
    'Модель радіостанцій, дальність зв’язку та штаби — ще не реалізовано.',
    'Назви міст, областей і фракцій (зараз — тимчасові позначки).'
  ]
};

const TERRAIN_ID = {};
CONFIG.terrain.forEach((t, i) => { TERRAIN_ID[t.key] = i; });

function moraleBand(m) {
  for (const b of CONFIG.moraleBands) if (m >= b.min) return b.name;
  return CONFIG.moraleBands[CONFIG.moraleBands.length - 1].name;
}
