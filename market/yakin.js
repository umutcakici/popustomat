/* Popustomat Market · Hyper-local Yakınım (A) + 2 Duraklı Sepet (B) + Ev Listem (C)
 * - Uses existing local data: ./subeler_rs.json (OSM branches) + ./sepet.json (43 chains, 300 common EANs).
 * - Shares popustomat_basket_v1 and popustomat_city_v1 with ./araclar.html.
 * - Zero external network requests, zero innerHTML with dynamic data, zero GPS prompt on load.
 */
(() => {
  "use strict";

  const BASKET_STORAGE_NAME = "popustomat_basket_v1";
  const CITY_STORAGE_NAME = "popustomat_city_v1";
  const LIST_STORAGE_NAME = "popustomat_ev_listem_v1";
  const RADIUS_STORAGE_NAME = "popustomat_radius_v1";
  const WORTH_STORAGE_NAME = "popustomat_worth_v1";
  const LANG_STORAGE_NAME = "popustomat_dil";

  const DEFAULT_BASKET_EANS = [
    "8601500138518", // Imlek jogurt 1.75kg
    "8601500112419", // Imlek pavlaka 400g
    "8600103056250", // Grand Gold 500g
    "8600043039788", // Plazma 400g
    "8602300236022", // Medeno srce 150g
    "3850102230044", // Bajadera 200g
    "8700216750226", // Lenor 1497ml
    "8700216550734", // Fairy 900ml
    "6920354836091", // Colgate 75ml
    "3838824086675", // Schauma 400ml
  ];

  const DEFAULT_LIST_ITEMS = [
    { e: "3850102230044", f: "m", d: false },
    { e: "8700216750226", f: "m", d: false },
    { e: "8600103056250", f: "2w", d: false },
    { e: "8700216550734", f: "m", d: false },
    { e: "8601500138518", f: "w", d: false },
    { e: "8601500112419", f: "w", d: false },
  ];

  const I18N = {
    sr: {
      ariaRoot: "Marketi u blizini",
      tabNear: "U blizini",
      tabBasket: "Korpa",
      tabList: "Moja lista",
      useGps: "Moja lokacija",
      pickCity: "Izaberi grad",
      gpsLabel: "GPS lokacija",
      gpsDenied: "GPS odbijen — izabran grad",
      gpsUnavail: "GPS nije dostupan — izabran grad",
      cityHint: "Bez GPS-a:",
      citySuffix: "centar",
      kmSuffix: "km",
      mSuffix: "m",
      minSuffix: "min",
      heroCount: "{km} km · {n} marketa",
      heroCountOne: "{km} km · {n} market",
      heroSub: "Najveće razlike u cenama peške oko tebe",
      heroNoDeals: "Nema dovoljno zajedničkih cena u krugu od {km} km.",
      chainsHead: "Najbliži lanci",
      chainsMeta: "Vreme hoda",
      clearFilter: "Svi lanci",
      dealsHead: "Danas povoljno u blizini",
      dealsSource: "data.gov.rs",
      dealsEmpty: "Povećaj radijus ili izaberi drugi grad za više ponuda.",
      vs: "umesto",
      until: "do",
      addBasket: "U korpu",
      addedBasket: "Dodato",
      addList: "Na listu",
      showMore: "Prikaži sve ({n})",
      showLess: "Prikaži manje",
      toolsLink: "Kamera, barkod i 43 lanca →",
      chainJump: "{ch} — sve akcije ({n}) ↓",
      // Basket (B)
      bkBest2: "Najbolja ruta · 2 stajanja",
      bkBest1: "Preporučen jedan market",
      bkSavePill: "−{s} ušteda",
      bkSinglePill: "1 stajanje",
      bkMeta2: "{s} RSD manje od najjeftinijeg pojedinačnog marketa ({c}).",
      bkMeta1: "Dodatno stajanje štedi {s} RSD — ispod praga od {t} RSD.",
      bkMetaNoPair: "Nema dva lanca u krugu sa svim artiklima; prikazan je najbolji izbor.",
      bkMetaSingleWins: "Jedan market je već najpovoljniji ili isti za sve artikle.",
      bkRouteBar: "2 stajanja",
      bkWorthTitle: "Prag za dodatni odlazak",
      bkWorthSub: "Ispod praga predlažemo jedan market",
      bkOrderHead: "Preporučeni redosled · 2 stajanja",
      bkItemsCount: "{n} art.",
      bkWalkGap: "Prelaz: {d} · oko {m} min hoda",
      bkSingleTitle: "Dovoljan je jedan market: {c}",
      bkSingleDesc: "Svih {n} artikala za {p} RSD ({d}, ~{m} min hoda).",
      bkSearchPh: "Dodaj proizvod ili EAN u korpu…",
      bkLoadSample: "Primer korpe (10)",
      bkClear: "Očisti",
      bkEmpty: "Korpa je prazna. Dodaj artikle ili učitaj primer od 10 svakodnevnih proizvoda.",
      bkPartial: "Nisu svi artikli dostupni u jednom lancu u krugu od {km} km — prikazano je pokrivanje za sve lance.",
      bkMissing: "nedostaje {n}",
      bkOpenTools: "43 lanca i alati →",
      // Home List (C)
      lsTitle: "Moja lista",
      lsSub: "Bez naloga · na tvom uređaju",
      lsSummarySmall: "Tvoji redovni artikli ove nedelje",
      lsSummaryCount: "{n} artikala povoljnije u blizini",
      lsSummaryDone: "Cela lista je štiklirana",
      lsDiffLabel: "RSD razlika",
      lsSpotTitle: "Povoljnije u blizini",
      lsSpotBody: "{ad} — {chHi}: {hi}. {chLo} ({d}): {lo}{unt}.",
      lsHead: "Redovna kupovina",
      lsHeadMeta: "Štikliraj da ažuriraš",
      lsAddPh: "Dodaj proizvod ili barkod…",
      lsLoadSample: "Učitaj primer (6)",
      lsEmpty: "Lista je prazna. Dodaj redovne proizvode da pratiš razlike oko sebe.",
      lsScanAria: "Skeniraj barkod",
      lsRemoveAria: "Ukloni stavku",
      freqW: "Svake nedelje",
      freq2W: "Na 2 nedelje",
      freqM: "Mesečno",
      note: "Cena lanca/formata · zaliha po objektu može da varira. Lokacija se za sada koristi samo na tvom uređaju. Izvor: data.gov.rs ({dt}) · © OpenStreetMap.",
      loadErr: "Podaci o marketima u blizini trenutno nisu dostupni.",
    },
    en: {
      ariaRoot: "Nearby grocery stores",
      tabNear: "Nearby",
      tabBasket: "Basket",
      tabList: "My list",
      useGps: "My location",
      pickCity: "City",
      gpsLabel: "GPS location",
      gpsDenied: "GPS denied — using city",
      gpsUnavail: "GPS unavailable — using city",
      cityHint: "Without GPS:",
      citySuffix: "center",
      kmSuffix: "km",
      mSuffix: "m",
      minSuffix: "min",
      heroCount: "{km} km · {n} chains",
      heroCountOne: "{km} km · {n} chain",
      heroSub: "Biggest price gaps within walking distance",
      heroNoDeals: "Not enough overlapping prices within {km} km.",
      chainsHead: "Closest chains",
      chainsMeta: "Walking time",
      clearFilter: "All chains",
      dealsHead: "Cheaper nearby today",
      dealsSource: "data.gov.rs",
      dealsEmpty: "Widen radius or pick another city for more deals.",
      vs: "vs",
      until: "until",
      addBasket: "Add",
      addedBasket: "Added",
      addList: "To list",
      showMore: "Show all ({n})",
      showLess: "Show less",
      toolsLink: "Camera, barcode & 43 chains →",
      chainJump: "{ch} — all deals ({n}) ↓",
      bkBest2: "Best 2-stop route",
      bkBest1: "Recommended single store",
      bkSavePill: "−{s} saved",
      bkSinglePill: "1 stop",
      bkMeta2: "{s} RSD less than the cheapest single store ({c}).",
      bkMeta1: "A second stop saves {s} RSD — below your {t} RSD threshold.",
      bkMetaNoPair: "No two chains inside this radius cover every item; showing best match.",
      bkMetaSingleWins: "One store already matches or beats every split across all items.",
      bkRouteBar: "2 stops",
      bkWorthTitle: "Worth walking threshold",
      bkWorthSub: "Below this, stick to one store",
      bkOrderHead: "Suggested route · 2 stops",
      bkItemsCount: "{n} items",
      bkWalkGap: "Walk between: {d} · ~{m} min",
      bkSingleTitle: "One store is enough: {c}",
      bkSingleDesc: "All {n} items for {p} RSD ({d}, ~{m} min walk).",
      bkSearchPh: "Add product or EAN to basket…",
      bkLoadSample: "Sample basket (10)",
      bkClear: "Clear",
      bkEmpty: "Basket is empty. Add items or load a 10-item everyday sample.",
      bkPartial: "No single chain within {km} km carries every item — showing best coverage across chains.",
      bkMissing: "{n} missing",
      bkOpenTools: "43 chains & tools →",
      lsTitle: "My list",
      lsSub: "No account · stored on device",
      lsSummarySmall: "Your regular items this week",
      lsSummaryCount: "{n} items cheaper nearby",
      lsSummaryDone: "All items checked off",
      lsDiffLabel: "RSD gap",
      lsSpotTitle: "Better option nearby",
      lsSpotBody: "{ad} — {chHi}: {hi}. {chLo} ({d}): {lo}{unt}.",
      lsHead: "Regular buys",
      lsHeadMeta: "Check off to update",
      lsAddPh: "Add product or barcode…",
      lsLoadSample: "Load sample (6)",
      lsEmpty: "Your list is empty. Add staples to track nearby price gaps.",
      lsScanAria: "Scan barcode",
      lsRemoveAria: "Remove item",
      freqW: "Weekly",
      freq2W: "Biweekly",
      freqM: "Monthly",
      note: "Chain/format price · branch stock may vary. Location stays on your device for now. Source: data.gov.rs ({dt}) · © OpenStreetMap.",
      loadErr: "Nearby market data is currently unavailable.",
    },
    tr: {
      ariaRoot: "Yakınımdaki marketler",
      tabNear: "Yakınım",
      tabBasket: "Sepetim",
      tabList: "Ev Listem",
      useGps: "Konumum",
      pickCity: "Şehir seç",
      gpsLabel: "GPS konumu",
      gpsDenied: "GPS kapalı — şehir seçildi",
      gpsUnavail: "GPS alınamadı — şehir seçildi",
      cityHint: "GPS yoksa:",
      citySuffix: "merkez",
      kmSuffix: "km",
      mSuffix: "m",
      minSuffix: "dk",
      heroCount: "{km} km içinde {n} market",
      heroCountOne: "{km} km içinde {n} market",
      heroSub: "Yürüyerek gidebileceğin en büyük fiyat farkları",
      heroNoDeals: "{km} km içinde yeterli ortak ürün fiyatı bulunamadı.",
      chainsHead: "En yakın zincirler",
      chainsMeta: "Yürüme süresi",
      clearFilter: "Tüm zincirler",
      dealsHead: "Bugün yakında ucuz",
      dealsSource: "data.gov.rs",
      dealsEmpty: "Daha fazla fırsat için mesafeyi büyüt veya başka şehir seç.",
      vs: "yerine",
      until: "bitiş",
      addBasket: "Sepete",
      addedBasket: "Eklendi",
      addList: "Listeye",
      showMore: "Tümünü gör ({n})",
      showLess: "Daha az göster",
      toolsLink: "Kamera, barkod ve 43 zincir →",
      chainJump: "{ch} — tüm indirimler ({n}) ↓",
      bkBest2: "En kârlı 2 duraklı rota",
      bkBest1: "Önerilen tek market",
      bkSavePill: "−{s} kâr",
      bkSinglePill: "Tek durak",
      bkMeta2: "En ucuz tek marketten ({c}) {s} RSD daha az.",
      bkMeta1: "Ekstra durak kazancı {s} RSD — {t} RSD eşiğinin altında.",
      bkMetaNoPair: "Bu mesafede tüm ürünleri kapsayan iki market yok; en yakın eşleşme gösteriliyor.",
      bkMetaSingleWins: "Tek bir market tüm ürünlerde zaten aynı veya daha ucuz.",
      bkRouteBar: "2 Durak (Rota)",
      bkWorthTitle: "Yürümeye değer eşiği",
      bkWorthSub: "Kazanç eşiği altındaysa tek market öner",
      bkOrderHead: "Önerilen sıra · 2 durak",
      bkItemsCount: "{n} ürün",
      bkWalkGap: "Geçiş: {d} · yaklaşık {m} dk yürüyüş",
      bkSingleTitle: "Tek durak daha mantıklı: {c}",
      bkSingleDesc: "Tüm {n} ürün tek seferde {p} RSD ({d}, ~{m} dk).",
      bkSearchPh: "Sepete ürün veya EAN ekle…",
      bkLoadSample: "Örnek sepet (10)",
      bkClear: "Temizle",
      bkEmpty: "Sepetin boş. Ürün ekle veya 10 günlük üründen oluşan örnek sepeti yükle.",
      bkPartial: "{km} km içinde tüm ürünleri taşıyan tek market yok — genel kapsama gösteriliyor.",
      bkMissing: "{n} eksik",
      bkOpenTools: "43 zincir ve araçlar →",
      lsTitle: "Ev Listem",
      lsSub: "Hesapsız · cihazında saklanır",
      lsSummarySmall: "Bu hafta düzenli ürünlerin",
      lsSummaryCount: "{n} ürün yakında ucuzladı",
      lsSummaryDone: "Tüm liste tamamlandı",
      lsDiffLabel: "RSD fark",
      lsSpotTitle: "Yakında daha iyi seçenek",
      lsSpotBody: "{ad} — {chHi}: {hi}. {d} · {chLo}: {lo}{unt}.",
      lsHead: "Düzenli aldıklarım",
      lsHeadMeta: "İşaretleyince güncellenir",
      lsAddPh: "Ürün adı veya barkod ekle…",
      lsLoadSample: "Örnek liste (6)",
      lsEmpty: "Listen boş. Yakındaki farkları takip etmek için düzenli ürünlerini ekle.",
      lsScanAria: "Barkod okut",
      lsRemoveAria: "Listeden çıkar",
      freqW: "Her hafta",
      freq2W: "2 haftada",
      freqM: "Aylık",
      note: "Zincir/format fiyatı · şube stoğu değişebilir. Konum şimdilik yalnız cihazında kullanılır. Kaynak: data.gov.rs ({dt}) · © OpenStreetMap.",
      loadErr: "Yakın market verisi şu anda yüklenemedi.",
    },
    ru: {
      ariaRoot: "Маркеты рядом",
      tabNear: "Рядом",
      tabBasket: "Корзина",
      tabList: "Мой список",
      useGps: "Моя локация",
      pickCity: "Город",
      gpsLabel: "GPS локация",
      gpsDenied: "GPS закрыт — выбран город",
      gpsUnavail: "GPS недоступен — выбран город",
      cityHint: "Без GPS:",
      citySuffix: "центр",
      kmSuffix: "км",
      mSuffix: "м",
      minSuffix: "мин",
      heroCount: "{km} км · {n} сетей",
      heroCountOne: "{km} км · {n} сеть",
      heroSub: "Крупнейшая разница в ценах в пешей доступности",
      heroNoDeals: "В радиусе {km} км недостаточно общих цен.",
      chainsHead: "Ближайшие сети",
      chainsMeta: "Пешком",
      clearFilter: "Все сети",
      dealsHead: "Выгодно рядом сегодня",
      dealsSource: "data.gov.rs",
      dealsEmpty: "Увеличьте радиус или выберите другой город.",
      vs: "вместо",
      until: "до",
      addBasket: "В корзину",
      addedBasket: "Добавлено",
      addList: "В список",
      showMore: "Показать все ({n})",
      showLess: "Свернуть",
      toolsLink: "Камера, штрихкод и 43 сети →",
      chainJump: "{ch} — все акции ({n}) ↓",
      bkBest2: "Лучший маршрут · 2 остановки",
      bkBest1: "Рекомендуем один магазин",
      bkSavePill: "−{s} выгода",
      bkSinglePill: "1 магазин",
      bkMeta2: "На {s} RSD дешевле лучшего одного магазина ({c}).",
      bkMeta1: "Вторая остановка экономит {s} RSD — ниже порога {t} RSD.",
      bkMetaNoPair: "Нет двух сетей со всеми товарами в этом радиусе; показано лучшее покрытие.",
      bkMetaSingleWins: "Один магазин уже равен или дешевле любого разделения.",
      bkRouteBar: "2 остановки",
      bkWorthTitle: "Порог дополнительной ходьбы",
      bkWorthSub: "Ниже порога — один магазин",
      bkOrderHead: "Маршрут · 2 остановки",
      bkItemsCount: "{n} поз.",
      bkWalkGap: "Переход: {d} · ~{m} мин пешком",
      bkSingleTitle: "Удобнее один магазин: {c}",
      bkSingleDesc: "Все {n} товаров за {p} RSD ({d}, ~{m} мин пешком).",
      bkSearchPh: "Добавить товар или EAN в корзину…",
      bkLoadSample: "Пример корзины (10)",
      bkClear: "Очистить",
      bkEmpty: "Корзина пуста. Добавьте товары или загрузите пример из 10 позиций.",
      bkPartial: "Ни одна сеть в радиусе {km} км не содержит все товары — показано общее покрытие.",
      bkMissing: "нет {n}",
      bkOpenTools: "43 сети и инструменты →",
      lsTitle: "Мой список",
      lsSub: "Без аккаунта · на устройстве",
      lsSummarySmall: "Ваши регулярные товары на этой неделе",
      lsSummaryCount: "{n} товаров дешевле рядом",
      lsSummaryDone: "Весь список отмечен",
      lsDiffLabel: "RSD разница",
      lsSpotTitle: "Дешевле рядом",
      lsSpotBody: "{ad} — {chHi}: {hi}. {chLo} ({d}): {lo}{unt}.",
      lsHead: "Регулярные покупки",
      lsHeadMeta: "Отмечайте для пересчета",
      lsAddPh: "Добавить товар или штрихкод…",
      lsLoadSample: "Пример (6)",
      lsEmpty: "Список пуст. Добавьте регулярные товары для отслеживания цен рядом.",
      lsScanAria: "Сканировать штрихкод",
      lsRemoveAria: "Удалить позицию",
      freqW: "Каждую неделю",
      freq2W: "Раз в 2 недели",
      freqM: "Раз в месяц",
      note: "Цена сети/формата · наличие в филиале может отличаться. Геолокация пока используется только на устройстве. Источник: data.gov.rs ({dt}) · © OpenStreetMap.",
      loadErr: "Данные о ближайших маркетах временно недоступны.",
    },
  };

  const state = {
    lang: "sr",
    tab: "near", // near | basket | list
    radiusKm: 2,
    worthMin: 200,
    cityPanelOpen: false,
    chainFilter: "",
    showAllDeals: false,
    locNote: "",
    userLoc: null, // { lat, lon, mode: 'city'|'gps', cityId, label }
    subeData: null,
    sepetData: null,
    umap: Object.create(null),
    chainNames: Object.create(null),
    nearest: Object.create(null),
    formatNearest: Object.create(null),
    feedSyncSeq: 0,
    basket: {}, // ean -> qty
    evList: [], // [{ e, f, d }]
    basketQuery: "",
    listQuery: "",
    addedFlash: "",
  };

  // Safe DOM builder (no innerHTML with dynamic data)
  const el = (tag, cls, text) => {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text !== undefined && text !== null) node.textContent = String(text);
    return node;
  };

  const svgIcon = (paths, size) => {
    const ns = "http://www.w3.org/2000/svg";
    const s = document.createElementNS(ns, "svg");
    s.setAttribute("width", String(size || 16));
    s.setAttribute("height", String(size || 16));
    s.setAttribute("viewBox", "0 0 24 24");
    s.setAttribute("fill", "none");
    s.setAttribute("stroke", "currentColor");
    s.setAttribute("stroke-width", "2");
    s.setAttribute("stroke-linecap", "round");
    s.setAttribute("stroke-linejoin", "round");
    s.setAttribute("aria-hidden", "true");
    paths.forEach(([tag, attrs]) => {
      const p = document.createElementNS(ns, tag);
      Object.keys(attrs).forEach((k) => p.setAttribute(k, attrs[k]));
      s.appendChild(p);
    });
    return s;
  };

  const ICO_PIN = [["path", { d: "M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" }], ["circle", { cx: "12", cy: "10", r: "3" }]];
  const ICO_SCAN = [["path", { d: "M3 7V5a2 2 0 0 1 2-2h2" }], ["path", { d: "M17 3h2a2 2 0 0 1 2 2v2" }], ["path", { d: "M21 17v2a2 2 0 0 1-2 2h-2" }], ["path", { d: "M7 21H5a2 2 0 0 1-2-2v-2" }], ["path", { d: "M7 12h10" }]];
  const ICO_ARROW = [["path", { d: "M5 12h14" }], ["path", { d: "m12 5 7 7-7 7" }]];

  const getLang = () => {
    const htmlLang = (document.documentElement.getAttribute("lang") || "").toLowerCase();
    if (I18N[htmlLang]) return htmlLang;
    try {
      const ls = (localStorage.getItem(LANG_STORAGE_NAME) || "").toLowerCase();
      if (I18N[ls]) return ls;
    } catch (_) {}
    return "sr";
  };

  const tr = (key, vars) => {
    const pack = I18N[state.lang] || I18N.sr;
    let s = pack[key] !== undefined ? pack[key] : (I18N.sr[key] || key);
    if (vars) {
      Object.keys(vars).forEach((k) => {
        s = s.replaceAll("{" + k + "}", String(vars[k]));
      });
    }
    return s;
  };

  const fmtNum = (n) => Math.round(Number(n) || 0).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  const fmtRsd = (n) => fmtNum(n) + " RSD";

  const fmtDist = (km) => {
    if (km < 1) return Math.max(50, Math.round(km * 100) * 10) + " " + tr("mSuffix");
    return km.toFixed(km < 10 ? 2 : 1).replace(".", ",") + " " + tr("kmSuffix");
  };

  const walkMin = (km) => Math.max(1, Math.round(km * 12));

  const fmtDateShort = (iso) => {
    if (!iso || typeof iso !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) return "";
    const [, m, d] = iso.split("-");
    return `${Number(d)}.${Number(m)}.`;
  };

  const haversine = (la1, lo1, la2, lo2) => {
    const R = 6371.0;
    const rad = Math.PI / 180;
    const p1 = la1 * rad, p2 = la2 * rad;
    const dp = (la2 - la1) * rad, dl = (lo2 - lo1) * rad;
    const a = Math.sin(dp / 2) ** 2 + Math.cos(p1) * Math.cos(p2) * Math.sin(dl / 2) ** 2;
    return 2 * R * Math.asin(Math.min(1, Math.sqrt(a)));
  };

  // Clean noisy uppercase data.gov.rs names without inventing claims
  const cleanName = (u) => {
    const raw = String(u.a || "");
    let s = raw.trim();
    s = s.replace(/"[^"]*"/g, " ");
    s = s.replace(/\bV\d{2,}[A-Za-z0-9\-]*\b/g, " ");
    s = s.replace(/\b\d{5,}\b/g, " ");
    s = s.replace(/\b\d+#/g, " ");
    s = s.replace(/\b1\/1\b/g, " ");
    s = s.replace(/\b(LPP|RDT|PVC|PET|CASA|XXL|VF\d{2,}|NEPO\.BOCA|atlantic brands\.?)\b/gi, " ");
    s = s.replace(/(\d)(gr|g|kg|ml|l)\b/gi, (m, d, unit) => d + " " + unit.toLowerCase().replace("gr", "g"));
    s = s.replace(/\.+$/g, "").replace(/\s+/g, " ").trim();
    const letters = s.replace(/[^A-Za-zČĆĐŠŽčćđšž]/g, "");
    const uppers = s.replace(/[^A-ZČĆĐŠŽ]/g, "");
    if (letters.length > 4 && uppers.length / letters.length > 0.72) {
      s = s.toLocaleLowerCase("sr").replace(/(^|[\s\-\/,])([a-zčćđšž])/g, (m, p1, p2) => p1 + p2.toLocaleUpperCase("sr"));
    } else if (s) {
      s = s.charAt(0).toLocaleUpperCase("sr") + s.slice(1);
    }
    s = s.replace(/(\d+(?:[.,]\d+)?)\s+(G|Kg|Ml|L|Kom)\b/g, (m, n, unit) => n + " " + unit.toLowerCase());
    if (s.length > 44) {
      s = s.slice(0, 44).replace(/\s+\S*$/, "").replace(/[,\-\/]+$/, "").trim() + "…";
    }
    const qty = u.q ? String(u.q).trim() : "";
    const qtyNorm = qty.toLowerCase().replace(",", ".").replace(/\s+/g, "");
    const rawNorm = raw.toLowerCase().replace(",", ".").replace(/\s+/g, "");
    if (qty && !/\d+(?:[.,]\d+)?\s*(?:g|kg|ml|l|kom)\b/i.test(s) && !rawNorm.includes(qtyNorm)) {
      s = s + " " + qty;
    }
    return s;
  };

  const own = (obj, k) => (obj && Object.prototype.hasOwnProperty.call(obj, k)) ? obj[k] : undefined;

  const chainLabel = (id) => {
    const info = own(state.nearest, id);
    if (info && info.matchedFmt) return info.matchedFmt;
    return own(state.chainNames, id) || id;
  };

  const loadStorage = () => {
    try {
      const r = Number(localStorage.getItem(RADIUS_STORAGE_NAME));
      if (r === 1 || r === 2 || r === 5) state.radiusKm = r;
    } catch (_) {}
    try {
      const w = Number(localStorage.getItem(WORTH_STORAGE_NAME));
      if (w === 200 || w === 300) state.worthMin = w;
    } catch (_) {}
    try {
      const b = JSON.parse(localStorage.getItem(BASKET_STORAGE_NAME) || "{}");
      const out = {};
      if (b && typeof b === "object" && !Array.isArray(b)) {
        Object.keys(b).forEach((k) => {
          const q = Math.floor(Number(b[k]));
          if (/^\d{8,14}$/.test(k) && q > 0 && q <= 99) out[k] = q;
        });
      }
      state.basket = out;
    } catch (_) { state.basket = {}; }
    try {
      const l = JSON.parse(localStorage.getItem(LIST_STORAGE_NAME) || "null");
      if (Array.isArray(l)) {
        state.evList = l
          .filter((x) => x && /^\d{8,14}$/.test(String(x.e || "")))
          .slice(0, 60)
          .map((x) => ({
            e: String(x.e),
            f: x.f === "w" || x.f === "2w" || x.f === "m" ? x.f : "m",
            d: Boolean(x.d),
          }));
      } else {
        state.evList = DEFAULT_LIST_ITEMS.map((x) => ({ e: x.e, f: x.f, d: false }));
      }
    } catch (_) {
      state.evList = DEFAULT_LIST_ITEMS.map((x) => ({ e: x.e, f: x.f, d: false }));
    }
  };

  const saveBasket = () => {
    try { localStorage.setItem(BASKET_STORAGE_NAME, JSON.stringify(state.basket)); } catch (_) {}
  };
  const saveList = () => {
    try { localStorage.setItem(LIST_STORAGE_NAME, JSON.stringify(state.evList)); } catch (_) {}
  };
  const saveRadius = () => {
    try { localStorage.setItem(RADIUS_STORAGE_NAME, String(state.radiusKm)); } catch (_) {}
  };
  const saveWorth = () => {
    try { localStorage.setItem(WORTH_STORAGE_NAME, String(state.worthMin)); } catch (_) {}
  };
  const saveCity = (id) => {
    try { localStorage.setItem(CITY_STORAGE_NAME, id); } catch (_) {}
  };

  const normalizeOsmFormat = (chainId, raw) => {
    const s = String(raw || "").trim();
    if (!s) return "";
    if (chainId === "delhaize") {
      if (/\baman\b|аман/i.test(s)) return "";
      if (/mega\s*maxi/i.test(s)) return "Mega Maxi";
      if (/shop\s*(?:&|and)?\s*go|maxi\s*go/i.test(s)) return "Shop and Go";
      if (/profi/i.test(s)) return "Profi";
      if (/maxi|temp/i.test(s)) return "Maxi";
      return "";
    }
    if (chainId === "idea") {
      if (/roda/i.test(s)) return "RODA";
      if (/mercator/i.test(s)) return "MERCATOR";
      return "IDEA";
    }
    if (chainId === "domacatrgovina") {
      if (/city/i.test(s)) return "City";
      return "Aroma";
    }
    if (chainId === "aksa") {
      if (/premium/i.test(s)) return "Aksa Premium";
      return "Aksa";
    }
    if (chainId === "univerexport") {
      const m = s.match(/\b(?:-\s*)?(s|m|l)\b/i);
      if (m) return "UNIVEREXPORT - " + m[1].toUpperCase();
    }
    return "";
  };

  const computeNearest = () => {
    state.nearest = Object.create(null);
    state.formatNearest = Object.create(null);
    if (!state.subeData || !state.userLoc) return;
    const { lat, lon } = state.userLoc;
    const subs = state.subeData.subeler || {};
    Object.keys(subs).forEach((ch) => {
      const pts = subs[ch];
      if (!Array.isArray(pts)) return;
      let best = null;
      const fmtMap = Object.create(null);
      for (let i = 0; i < pts.length; i++) {
        const pt = pts[i];
        if (!Array.isArray(pt) || pt.length < 2) continue;
        const pLat = Number(pt[0]), pLon = Number(pt[1]);
        if (!Number.isFinite(pLat) || !Number.isFinite(pLon)) continue;
        const d = haversine(lat, lon, pLat, pLon);
        const rawFmt = typeof pt[2] === "string" ? pt[2] : "";
        const normFmt = normalizeOsmFormat(ch, rawFmt);
        if (normFmt && (!Number.isFinite(own(fmtMap, normFmt)) || d < own(fmtMap, normFmt))) {
          fmtMap[normFmt] = d;
        }
        if (!best || d < best.d) best = { d, lat: pLat, lon: pLon, format: rawFmt, matchedFmt: normFmt };
      }
      if (best) state.nearest[ch] = best;
      if (Object.keys(fmtMap).length) state.formatNearest[ch] = fmtMap;
    });
  };

  const isAlcoholItem = (u) => /alkohol|vino\b|vodka|liker|pivo\b|rakij|viski|whisky|gin\b|rum\b/i.test((u.k || u.kat || "") + " " + (u.a || u.ad || ""));

  const syncLowerVitrin = () => {
    const api = window.PopustomatMarket;
    if (!api || !api.isReady() || !state.userLoc) return;
    const vitrin = api.getVitrin();
    if (!vitrin || !Array.isArray(vitrin.zincirler)) return;

    const dealMap = Object.create(null);
    vitrin.zincirler.forEach((z) => { dealMap[z.id] = Number(z.indirim) || 0; });

    const allRad = chainsInRadius();
    const activeIds = allRad.filter((ch) => (own(dealMap, ch) || 0) > 0);
    const totalDeals = activeIds.reduce((sum, ch) => sum + (own(dealMap, ch) || 0), 0);

    const distMap = Object.create(null);
    allRad.forEach((ch) => {
      const n = own(state.nearest, ch);
      if (n) distMap[ch] = { d: n.d, fmt: n.matchedFmt || "" };
    });

    const locShort = state.userLoc.mode === "gps"
      ? `${tr("gpsLabel")} · ${state.radiusKm} ${tr("kmSuffix")}`
      : `${state.userLoc.label} · ${state.radiusKm} ${tr("kmSuffix")}`;
    const cityShort = state.userLoc.mode === "gps" ? tr("gpsLabel") : state.userLoc.label;

    if (!activeIds.length) {
      api.applyLocationFeed({
        chainIds: [],
        distMap,
        formatDistMap: state.formatNearest,
        label: locShort,
        cityLabel: cityShort,
        items: [],
        totalDeals: 0,
        bomba: [],
      });
      return;
    }

    const seq = ++state.feedSyncSeq;
    const toFetch = activeIds.slice(0, 8);
    Promise.allSettled(toFetch.map((ch) => api.fetchChainDeals(ch))).then((results) => {
      if (seq !== state.feedSyncSeq) return;
      const seen = Object.create(null);
      const perChain = Object.create(null);
      for (let i = 0; i < results.length; i++) {
        if (results[i].status !== "fulfilled") continue;
        const payload = results[i].value;
        const ogeler = Array.isArray(payload && payload.ogeler) ? payload.ogeler : (Array.isArray(payload) ? payload : []);
        const ch = toFetch[i];
        const fmtDist = own(state.formatNearest, ch) || Object.create(null);
        const nearRec = own(state.nearest, ch);
        const fallbackDist = nearRec ? nearRec.d : 999;
        perChain[ch] = [];
        for (let j = 0; j < ogeler.length; j++) {
          const it = ogeler[j];
          if (!it || !it.ean) continue;
          const fmtStr = String(it.format || "").trim();
          if (/\bonline\b/i.test(fmtStr)) continue;
          const knownFmtKm = own(fmtDist, fmtStr);
          if (Number.isFinite(knownFmtKm) && knownFmtKm > state.radiusKm) continue;
          const key = [it.ean, it.zincir_id || ch, fmtStr, it.fiyat || ""].join("|");
          if (seen[key]) continue;
          seen[key] = true;
          const walkKm = Number.isFinite(knownFmtKm) ? knownFmtKm : fallbackDist;
          perChain[ch].push(Object.assign({}, it, { _walkKm: walkKm }));
        }
      }

      const stemOf = (it) => {
        const words = String(it.ad || "").toLowerCase().replace(/[^a-zčćđšžа-яё0-9]+/gi, " ").trim().split(/\s+/);
        return [String(it.marka || "").toLowerCase(), words.slice(0, 2).join(" ")].join("|");
      };

      const chainBuckets = toFetch
        .filter((ch) => Array.isArray(own(perChain, ch)) && own(perChain, ch).length > 0)
        .map((ch) => {
          const list = own(perChain, ch);
          list.sort((a, b) => {
            const alcA = isAlcoholItem(a) ? 1 : 0;
            const alcB = isAlcoholItem(b) ? 1 : 0;
            if (alcA !== alcB) return alcA - alcB;
            const cmpA = (Number(a.diger_sayi) || 0) >= 2 ? 1 : 0;
            const cmpB = (Number(b.diger_sayi) || 0) >= 2 ? 1 : 0;
            if (cmpA !== cmpB) return cmpB - cmpA;
            const dPct = (Number(b.ind_pct) || 0) - (Number(a.ind_pct) || 0);
            if (Math.abs(dPct) >= 3) return dPct;
            return (Number(b.normal) - Number(b.fiyat)) - (Number(a.normal) - Number(a.fiyat));
          });
          return list;
        });

      const headDiverse = [];
      const restItems = [];
      const stemCounts = Object.create(null);
      let idxCursor = 0;
      let progressed = true;
      while (progressed) {
        progressed = false;
        for (let b = 0; b < chainBuckets.length; b++) {
          const list = chainBuckets[b];
          if (idxCursor < list.length) {
            progressed = true;
            const it = list[idxCursor];
            const st = stemOf(it);
            const sc = own(stemCounts, st) || 0;
            if (headDiverse.length < 36 && !isAlcoholItem(it) && sc < 1) {
              stemCounts[st] = sc + 1;
              headDiverse.push(it);
            } else {
              restItems.push(it);
            }
          }
        }
        idxCursor++;
      }
      const ordered = headDiverse.concat(restItems);

      // Fail-closed local fallback: ONLY include items inside activeIds & selected radius (never leak national/online)
      if (!ordered.length && Array.isArray(vitrin.ilk_indirimler)) {
        const initPool = vitrin.ilk_indirimler.filter((it) => {
          if (!it || !activeIds.includes(it.zincir_id)) return false;
          const fmtStr = String(it.format || "").trim();
          if (/\bonline\b/i.test(fmtStr)) return false;
          const fMap = own(state.formatNearest, it.zincir_id) || Object.create(null);
          const knownKm = own(fMap, fmtStr);
          return !Number.isFinite(knownKm) || knownKm <= state.radiusKm;
        });
        for (let i = 0; i < initPool.length; i++) {
          const it = initPool[i];
          const ch = it.zincir_id || "";
          const fmtStr = String(it.format || "").trim();
          const fMap = own(state.formatNearest, ch) || Object.create(null);
          const knownKm = own(fMap, fmtStr);
          const nRec = own(state.nearest, ch);
          const walkKm = Number.isFinite(knownKm) ? knownKm : (nRec ? nRec.d : 999);
          ordered.push(Object.assign({}, it, { _walkKm: walkKm }));
        }
      }

      const bomba = [];
      const seenEan = Object.create(null);
      const seenBombaChain = Object.create(null);
      for (let m = 0; m < ordered.length && bomba.length < 7; m++) {
        const it = ordered[m];
        if (isAlcoholItem(it) || own(seenEan, it.ean)) continue;
        if ((Number(it.diger_sayi) || 0) < 1 && headDiverse.length > bomba.length) continue;
        if ((own(seenBombaChain, it.zincir_id) || 0) >= 2 && chainBuckets.length >= 4) continue;
        seenEan[it.ean] = true;
        seenBombaChain[it.zincir_id] = (own(seenBombaChain, it.zincir_id) || 0) + 1;
        bomba.push(it);
      }
      for (let m = 0; m < ordered.length && bomba.length < 7; m++) {
        const it = ordered[m];
        if (!own(seenEan, it.ean)) {
          seenEan[it.ean] = true;
          bomba.push(it);
        }
      }

      api.applyLocationFeed({
        chainIds: activeIds,
        distMap,
        formatDistMap: state.formatNearest,
        label: locShort,
        cityLabel: cityShort,
        items: ordered,
        totalDeals,
        bomba,
      });
    });
  };

  const chainsInRadius = () => {
    return Object.keys(state.nearest)
      .filter((ch) => state.nearest[ch].d <= state.radiusKm)
      .sort((a, b) => state.nearest[a].d - state.nearest[b].d);
  };

  const openEanInMain = (ean) => {
    const inp = document.getElementById("search-input");
    const form = document.getElementById("search-form");
    if (!inp || !form) return;
    inp.value = String(ean);
    form.dispatchEvent(new Event("submit", { cancelable: true, bubbles: true }));
    const sec = document.getElementById("search-results-sec");
    if (sec) sec.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const computeNearbyDeals = (inRadChains) => {
    if (!state.sepetData || inRadChains.length < 2) return [];
    const out = [];
    const urunler = state.sepetData.urunler || [];
    for (let i = 0; i < urunler.length; i++) {
      const u = urunler[i];
      const offers = [];
      for (let j = 0; j < inRadChains.length; j++) {
        const ch = inRadChains[j];
        const row = u.p && u.p[ch];
        if (row && Number(row[0]) > 0) {
          offers.push({ ch, price: Number(row[0]), promo: Number(row[1]) === 1, fmt: row[2] || "", end: row[3] || "", d: state.nearest[ch].d });
        }
      }
      if (offers.length < 2) continue;
      offers.sort((a, b) => a.price - b.price || a.d - b.d);
      const lo = offers[0];
      const hi = offers[offers.length - 1];
      const diff = hi.price - lo.price;
      if (diff < 10) continue;
      const pct = Math.round((diff / hi.price) * 100);
      out.push({ u, lo, hi, diff, pct, offers });
    }
    const isAlcohol = (u) => /alkohol|vino\b|vodka|liker|pivo\b|rakij|viski|whisky|gin\b|rum\b/i.test((u.k || "") + " " + (u.a || ""));
    out.sort((a, b) => {
      const alcA = isAlcohol(a.u) ? 1 : 0;
      const alcB = isAlcohol(b.u) ? 1 : 0;
      if (alcA !== alcB) return alcA - alcB;
      return b.diff - a.diff || b.pct - a.pct;
    });
    return out;
  };

  const renderHeader = (root) => {
    const top = el("div", "pmy-top");
    const locBtn = el("button", "pmy-loc-btn");
    locBtn.type = "button";
    locBtn.appendChild(svgIcon(ICO_PIN, 17));
    const locTxt = el("span", "pmy-loc-txt");
    const labelMain = state.userLoc
      ? (state.userLoc.mode === "gps" ? tr("gpsLabel") : state.userLoc.label)
      : tr("pickCity");
    locTxt.appendChild(el("strong", "", labelMain));
    const subStr = state.locNote || (state.userLoc
      ? (state.userLoc.mode === "gps"
        ? `${state.radiusKm} ${tr("kmSuffix")}`
        : `${tr("citySuffix")} · ${state.radiusKm} ${tr("kmSuffix")}`)
      : "");
    if (subStr) locTxt.appendChild(el("small", "", subStr));
    locBtn.appendChild(locTxt);
    locBtn.addEventListener("click", () => {
      state.cityPanelOpen = !state.cityPanelOpen;
      render();
    });

    const gpsBtn = el("button", "pmy-gps-btn");
    gpsBtn.type = "button";
    gpsBtn.appendChild(svgIcon(ICO_PIN, 13));
    gpsBtn.appendChild(el("span", "", tr("useGps")));
    gpsBtn.addEventListener("click", () => {
      if (!navigator.geolocation) {
        state.locNote = tr("gpsUnavail");
        render();
        return;
      }
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          state.userLoc = { lat: pos.coords.latitude, lon: pos.coords.longitude, mode: "gps", label: tr("gpsLabel") };
          state.locNote = "";
          state.chainFilter = "";
          state.cityPanelOpen = false;
          computeNearest();
          render();
          syncLowerVitrin();
        },
        () => {
          state.locNote = tr("gpsDenied");
          state.cityPanelOpen = true;
          render();
        },
        { enableHighAccuracy: false, timeout: 7000, maximumAge: 180000 }
      );
    });

    top.appendChild(locBtn);
    top.appendChild(gpsBtn);
    root.appendChild(top);

    if (state.cityPanelOpen && state.subeData) {
      const bar = el("div", "pmy-city-bar");
      bar.appendChild(el("span", "pmy-city-lbl", tr("cityHint")));
      const sel = el("select", "pmy-city-sel");
      sel.setAttribute("aria-label", tr("pickCity"));
      (state.subeData.sehirler || []).forEach((c) => {
        const opt = document.createElement("option");
        opt.value = c.id;
        opt.textContent = c.ad;
        if (state.userLoc && state.userLoc.cityId === c.id) opt.selected = true;
        sel.appendChild(opt);
      });
      sel.addEventListener("change", () => {
        const c = (state.subeData.sehirler || []).find((x) => x.id === sel.value);
        if (!c) return;
        state.userLoc = { lat: c.lat, lon: c.lon, mode: "city", cityId: c.id, label: c.ad };
        state.locNote = "";
        state.chainFilter = "";
        state.cityPanelOpen = false;
        saveCity(c.id);
        computeNearest();
        render();
        syncLowerVitrin();
      });
      bar.appendChild(sel);
      root.appendChild(bar);
    }

    // Mode tabs (A / B / C)
    const basketCount = Object.keys(state.basket).filter((e) => state.umap[e]).length;
    const listLeft = state.evList.filter((x) => !x.d && state.umap[x.e]).length;
    const tabDefs = [
      ["near", tr("tabNear"), ""],
      ["basket", tr("tabBasket"), basketCount ? String(basketCount) : ""],
      ["list", tr("tabList"), listLeft ? String(listLeft) : ""],
    ];
    const tabs = el("div", "pmy-tabs");
    tabs.setAttribute("role", "tablist");
    tabDefs.forEach(([id, lbl, badge], idx) => {
      const b = el("button", "pmy-tab" + (state.tab === id ? " is-active" : ""));
      b.type = "button";
      b.id = "pmy-tab-" + id;
      b.setAttribute("role", "tab");
      b.setAttribute("aria-selected", String(state.tab === id));
      b.setAttribute("aria-controls", "pmy-panel");
      b.setAttribute("tabindex", state.tab === id ? "0" : "-1");
      b.appendChild(el("span", "", lbl));
      if (badge) b.appendChild(el("span", "pmy-tab-badge", badge));
      b.addEventListener("click", () => {
        state.tab = id;
        render();
      });
      b.addEventListener("keydown", (ev) => {
        if (ev.key !== "ArrowRight" && ev.key !== "ArrowLeft") return;
        ev.preventDefault();
        const dir = ev.key === "ArrowRight" ? 1 : -1;
        const nextIdx = (idx + dir + tabDefs.length) % tabDefs.length;
        state.tab = tabDefs[nextIdx][0];
        render();
        const focusBtn = document.getElementById("pmy-tab-" + state.tab);
        if (focusBtn) focusBtn.focus();
      });
      tabs.appendChild(b);
    });
    root.appendChild(tabs);
  };

  const renderRadiusBar = (root) => {
    const bar = el("div", "pmy-rad-row");
    const grp = el("div", "pmy-rad-grp");
    [1, 2, 5].forEach((km) => {
      const b = el("button", "pmy-rad-btn" + (state.radiusKm === km ? " is-active" : ""), km + " " + tr("kmSuffix"));
      b.type = "button";
      b.addEventListener("click", () => {
        state.radiusKm = km;
        state.chainFilter = "";
        state.showAllDeals = false;
        saveRadius();
        render();
        syncLowerVitrin();
      });
      grp.appendChild(b);
    });
    bar.appendChild(grp);
    const link = el("a", "pmy-tools-link", tr("toolsLink"));
    link.href = "./araclar.html";
    bar.appendChild(link);
    root.appendChild(bar);
  };

  const addToBasket = (ean) => {
    state.basket[ean] = Math.min(99, (state.basket[ean] || 0) + 1);
    saveBasket();
    state.addedFlash = "b:" + ean;
    render();
    setTimeout(() => {
      if (state.addedFlash === "b:" + ean) {
        state.addedFlash = "";
        render();
      }
    }, 900);
  };

  const addToEvList = (ean) => {
    if (!state.evList.some((x) => x.e === ean) && state.evList.length < 60) {
      state.evList.unshift({ e: ean, f: "w", d: false });
      saveList();
    }
    state.addedFlash = "l:" + ean;
    render();
    setTimeout(() => {
      if (state.addedFlash === "l:" + ean) {
        state.addedFlash = "";
        render();
      }
    }, 900);
  };

  const renderNearTab = (root, inRadChains) => {
    renderRadiusBar(root);
    const deals = computeNearbyDeals(inRadChains);
    const filtered = state.chainFilter
      ? deals.filter((x) => x.lo.ch === state.chainFilter)
      : deals;
    const spot = filtered[0] || deals[0] || null;

    // Yellow Hero (Yön A)
    const hero = el("div", "pmy-hero");
    const hTop = el("div", "pmy-hero-top");
    const hLeft = el("div");
    const cntKey = inRadChains.length === 1 ? "heroCountOne" : "heroCount";
    hLeft.appendChild(el("h2", "pmy-hero-title", tr(cntKey, { km: state.radiusKm, n: inRadChains.length })));
    hLeft.appendChild(el("p", "pmy-hero-sub", spot ? tr("heroSub") : tr("heroNoDeals", { km: state.radiusKm })));
    hTop.appendChild(hLeft);
    hero.appendChild(hTop);

    if (spot) {
      const sRow = el("button", "pmy-hero-spot");
      sRow.type = "button";
      const sL = el("div", "pmy-hero-spot-l");
      sL.appendChild(el("strong", "", cleanName(spot.u)));
      const metaParts = [chainLabel(spot.lo.ch), fmtDist(spot.lo.d)];
      metaParts.push(chainLabel(spot.hi.ch) + " " + fmtNum(spot.hi.price));
      sL.appendChild(el("span", "", metaParts.join(" · ")));
      const sR = el("div", "pmy-hero-spot-r");
      sR.appendChild(el("b", "", fmtRsd(spot.lo.price)));
      sR.appendChild(el("em", "", "−" + fmtRsd(spot.diff)));
      sRow.appendChild(sL);
      sRow.appendChild(sR);
      sRow.addEventListener("click", () => openEanInMain(spot.u.e));
      hero.appendChild(sRow);
    }
    root.appendChild(hero);

    // Closest chains horizontal strip
    if (inRadChains.length) {
      const sh = el("div", "pmy-sec-head");
      sh.appendChild(el("h3", "", tr("chainsHead")));
      if (state.chainFilter) {
        const clr = el("button", "pmy-link-btn", tr("clearFilter"));
        clr.type = "button";
        clr.addEventListener("click", () => { state.chainFilter = ""; render(); });
        sh.appendChild(clr);
      } else {
        sh.appendChild(el("span", "", tr("chainsMeta")));
      }
      root.appendChild(sh);

      const strip = el("div", "pmy-strip");
      inRadChains.slice(0, 12).forEach((ch) => {
        const info = state.nearest[ch];
        const pill = el("button", "pmy-ch-pill" + (state.chainFilter === ch ? " is-active" : ""));
        pill.type = "button";
        pill.appendChild(el("strong", "", chainLabel(ch)));
        pill.appendChild(el("span", "", `${fmtDist(info.d)} · ${walkMin(info.d)} ${tr("minSuffix")}`));
        pill.addEventListener("click", () => {
          state.chainFilter = state.chainFilter === ch ? "" : ch;
          state.showAllDeals = false;
          render();
        });
        strip.appendChild(pill);
      });
      root.appendChild(strip);
    }

    // Deals list
    const dh = el("div", "pmy-sec-head");
    dh.appendChild(el("h3", "", tr("dealsHead")));
    dh.appendChild(el("span", "", tr("dealsSource")));
    root.appendChild(dh);

    if (!filtered.length) {
      root.appendChild(el("p", "pmy-empty", tr("dealsEmpty")));
      return;
    }

    if (state.chainFilter) {
      const api = window.PopustomatMarket;
      const info = state.nearest[state.chainFilter];
      const v = api && api.getVitrin();
      const chObj = v && Array.isArray(v.zincirler) && v.zincirler.find((z) => z.id === state.chainFilter);
      const cnt = chObj ? Number(chObj.indirim) || 0 : 0;
      if (api && cnt > 0) {
        const jump = el("button", "pmy-chain-jump", tr("chainJump", {
          ch: info && info.matchedFmt ? info.matchedFmt : chainLabel(state.chainFilter),
          n: fmtNum(cnt),
        }));
        jump.type = "button";
        jump.addEventListener("click", () => {
          api.selectChain(state.chainFilter, info ? info.matchedFmt : "");
          const sec = document.getElementById("grid-sec");
          if (sec) sec.scrollIntoView({ behavior: "smooth", block: "start" });
        });
        root.appendChild(jump);
      }
    }

    const list = el("div", "pmy-list");
    const limit = state.showAllDeals ? Math.min(filtered.length, 24) : 6;
    const shown = filtered.slice(spot && filtered[0] === spot && filtered.length > 6 ? 1 : 0, limit + (spot && filtered[0] === spot && filtered.length > 6 ? 1 : 0));
    shown.forEach((d) => {
      const row = el("div", "pmy-row");
      const left = el("button", "pmy-row-main");
      left.type = "button";
      left.appendChild(el("span", "pmy-row-title", cleanName(d.u)));
      const meta = el("span", "pmy-row-meta");
      meta.appendChild(el("b", "", chainLabel(d.lo.ch)));
      meta.appendChild(document.createTextNode(" · " + fmtDist(d.lo.d)));
      const ds = d.lo.promo ? fmtDateShort(d.lo.end) : "";
      if (ds) meta.appendChild(document.createTextNode(` · ${tr("until")} ${ds}`));
      else meta.appendChild(document.createTextNode(` · ${chainLabel(d.hi.ch)} ${fmtNum(d.hi.price)}`));
      left.appendChild(meta);
      left.addEventListener("click", () => openEanInMain(d.u.e));

      const right = el("div", "pmy-row-right");
      right.appendChild(el("span", "pmy-price-now", fmtRsd(d.lo.price)));
      right.appendChild(el("span", "pmy-price-was", fmtRsd(d.hi.price)));
      const tagText = d.pct >= 35 ? `−${d.pct}%` : `−${fmtNum(d.diff)} RSD`;
      right.appendChild(el("span", "pmy-save-tag", tagText));

      const acts = el("div", "pmy-row-acts");
      const addB = el("button", "pmy-mini-btn", state.addedFlash === "b:" + d.u.e ? "✓" : tr("addBasket"));
      addB.type = "button";
      addB.addEventListener("click", () => addToBasket(d.u.e));
      const addL = el("button", "pmy-mini-btn pmy-mini-ghost", state.addedFlash === "l:" + d.u.e ? "✓" : tr("addList"));
      addL.type = "button";
      addL.addEventListener("click", () => addToEvList(d.u.e));
      acts.appendChild(addB);
      acts.appendChild(addL);

      const topLine = el("div", "pmy-row-top");
      topLine.appendChild(left);
      topLine.appendChild(right);
      row.appendChild(topLine);
      row.appendChild(acts);
      list.appendChild(row);
    });
    root.appendChild(list);

    if (filtered.length > 7) {
      const more = el("button", "pmy-more-btn", state.showAllDeals ? tr("showLess") : tr("showMore", { n: Math.min(filtered.length, 24) }));
      more.type = "button";
      more.addEventListener("click", () => {
        state.showAllDeals = !state.showAllDeals;
        render();
      });
      root.appendChild(more);
    }
  };

  const computeBasketPlan = (inRadChains) => {
    const entries = Object.keys(state.basket)
      .filter((e) => state.umap[e])
      .map((e) => ({ u: state.umap[e], qty: state.basket[e] }));
    if (!entries.length) return { empty: true };
    const totalQty = entries.reduce((a, x) => a + x.qty, 0);

    const allChains = (state.sepetData && state.sepetData.zincirler || []).map((z) => z.id);
    const pool = inRadChains.length ? inRadChains : allChains;

    // Single-store ranking inside pool (full coverage first)
    const singles = pool.map((ch) => {
      let tot = 0, miss = 0;
      entries.forEach(({ u, qty }) => {
        const row = u.p && u.p[ch];
        if (row && Number(row[0]) > 0) tot += Number(row[0]) * qty;
        else miss += 1;
      });
      return { ch, tot, miss, d: state.nearest[ch] ? state.nearest[ch].d : 999 };
    }).sort((a, b) => a.miss - b.miss || a.tot - b.tot || a.d - b.d);

    const fullChains = singles.filter((s) => s.miss === 0);
    const bestSingle = fullChains[0] || null;
    const worstSingle = fullChains.length >= 2 ? fullChains[fullChains.length - 1] : null;
    let bestPair = null;

    // Check union coverage across ALL pool pairs (even when no single chain covers 100%)
    const pairPool = pool.filter((ch) => singles.some((s) => s.ch === ch && s.miss < entries.length));
    for (let i = 0; i < pairPool.length; i++) {
      for (let j = i + 1; j < pairPool.length; j++) {
        const c1 = pairPool[i], c2 = pairPool[j];
        const d1 = state.nearest[c1] ? state.nearest[c1].d : 999;
        const d2 = state.nearest[c2] ? state.nearest[c2].d : 999;
        let tot = 0, covered = true;
        const s1 = [], s2 = [];
        for (let k = 0; k < entries.length; k++) {
          const { u, qty } = entries[k];
          const r1 = u.p && u.p[c1];
          const r2 = u.p && u.p[c2];
          const p1 = r1 && Number(r1[0]) > 0 ? Number(r1[0]) : Infinity;
          const p2 = r2 && Number(r2[0]) > 0 ? Number(r2[0]) : Infinity;
          if (!Number.isFinite(p1) && !Number.isFinite(p2)) { covered = false; break; }
          const pickFirst = p1 < p2 || (p1 === p2 && d1 <= d2);
          if (pickFirst) {
            tot += p1 * qty;
            s1.push({ u, qty, price: p1, other: Number.isFinite(p2) ? p2 : p1, save: Number.isFinite(p2) ? (p2 - p1) * qty : 0 });
          } else {
            tot += p2 * qty;
            s2.push({ u, qty, price: p2, other: Number.isFinite(p1) ? p1 : p2, save: Number.isFinite(p1) ? (p1 - p2) * qty : 0 });
          }
        }
        if (!covered || !s1.length || !s2.length) continue;
        if (!bestPair || tot < bestPair.tot) {
          bestPair = { c1, c2, tot, s1, s2 };
        }
      }
    }

    if (bestPair) {
      const n1 = state.nearest[bestPair.c1];
      const n2 = state.nearest[bestPair.c2];
      const d1 = n1 ? n1.d : 999;
      const d2 = n2 ? n2.d : 999;
      let first = { ch: bestPair.c1, items: bestPair.s1, d: d1, pt: n1 };
      let second = { ch: bestPair.c2, items: bestPair.s2, d: d2, pt: n2 };
      if (d2 < d1) { const tmp = first; first = second; second = tmp; }
      first.sum = first.items.reduce((a, x) => a + x.price * x.qty, 0);
      second.sum = second.items.reduce((a, x) => a + x.price * x.qty, 0);
      const gapKm = (first.pt && second.pt)
        ? haversine(first.pt.lat, first.pt.lon, second.pt.lat, second.pt.lon)
        : Math.abs(second.d - first.d);
      bestPair.stops = [first, second];
      bestPair.gapKm = gapKm;
      bestPair.savingVsSingle = bestSingle ? Math.max(0, bestSingle.tot - bestPair.tot) : 0;
    }

    if (!bestSingle && !bestPair) {
      return { empty: false, entries, totalQty, partial: true, singles: singles.slice(0, 5) };
    }

    return { empty: false, entries, totalQty, partial: false, singles: fullChains, bestSingle, worstSingle, bestPair };
  };

  const renderSearchAdder = (parent, queryVal, onChangeQuery, placeholder, onPick) => {
    const inp = el("input", "pmy-add-inp");
    inp.type = "search";
    inp.value = queryVal;
    inp.placeholder = placeholder;
    inp.setAttribute("aria-label", placeholder);
    const res = el("div", "pmy-ac-list");

    const drawHits = (val) => {
      res.textContent = "";
      const q = val.trim().toLowerCase();
      if (q.length < 2 || !state.sepetData) { res.hidden = true; return; }
      const hits = (state.sepetData.urunler || []).filter((u) => {
        return (u.a || "").toLowerCase().includes(q)
          || (u.m || "").toLowerCase().includes(q)
          || String(u.e || "").includes(q);
      }).slice(0, 6);
      if (!hits.length) { res.hidden = true; return; }
      res.hidden = false;
      hits.forEach((u) => {
        const b = el("button", "pmy-ac-item");
        b.type = "button";
        b.appendChild(el("span", "", cleanName(u)));
        b.appendChild(el("b", "", "+"));
        b.addEventListener("click", () => onPick(u.e));
        res.appendChild(b);
      });
    };

    inp.addEventListener("input", () => {
      onChangeQuery(inp.value);
      drawHits(inp.value);
    });
    parent.appendChild(inp);
    parent.appendChild(res);
    drawHits(queryVal);
  };

  const renderBasketTab = (root, inRadChains) => {
    renderRadiusBar(root);
    const plan = computeBasketPlan(inRadChains);

    if (plan.empty) {
      const box = el("div", "pmy-empty-card");
      box.appendChild(el("p", "", tr("bkEmpty")));
      const btns = el("div", "pmy-btn-row");
      const sample = el("button", "pmy-btn-main", tr("bkLoadSample"));
      sample.type = "button";
      sample.addEventListener("click", () => {
        DEFAULT_BASKET_EANS.forEach((e) => { if (state.umap[e]) state.basket[e] = 1; });
        saveBasket();
        render();
      });
      btns.appendChild(sample);
      box.appendChild(btns);
      root.appendChild(box);
      const addWrap = el("div", "pmy-search-wrap");
      renderSearchAdder(addWrap, state.basketQuery, (v) => { state.basketQuery = v; }, tr("bkSearchPh"), (e) => {
        state.basket[e] = Math.min(99, (state.basket[e] || 0) + 1);
        state.basketQuery = "";
        saveBasket();
        render();
      });
      root.appendChild(addWrap);
      return;
    }

    if (plan.partial) {
      root.appendChild(el("p", "pmy-empty", tr("bkPartial", { km: state.radiusKm })));
      const ul = el("div", "pmy-list");
      plan.singles.forEach((s) => {
        const row = el("div", "pmy-bar-plain");
        row.appendChild(el("strong", "", chainLabel(s.ch)));
        row.appendChild(el("span", "pmy-muted", tr("bkMissing", { n: s.miss })));
        row.appendChild(el("b", "", fmtRsd(s.tot)));
        ul.appendChild(row);
      });
      root.appendChild(ul);
    } else {
      const hasSplit = Boolean(plan.bestPair && (!plan.bestSingle || plan.bestPair.savingVsSingle >= state.worthMin));
      const sumCard = el("div", "pmy-sum-card");
      sumCard.appendChild(el("div", "pmy-sum-lbl", hasSplit ? tr("bkBest2") : tr("bkBest1")));
      const sRow = el("div", "pmy-sum-row");
      const heroVal = hasSplit ? plan.bestPair.tot : plan.bestSingle.tot;
      sRow.appendChild(el("span", "pmy-sum-big", fmtRsd(heroVal)));
      const pillTxt = hasSplit
        ? (plan.bestSingle ? tr("bkSavePill", { s: fmtNum(plan.bestPair.savingVsSingle) }) : tr("bkBest2"))
        : tr("bkSinglePill");
      sRow.appendChild(el("span", "pmy-sum-save", pillTxt));
      sumCard.appendChild(sRow);

      if (hasSplit && plan.bestSingle) {
        sumCard.appendChild(el("p", "pmy-sum-meta", tr("bkMeta2", { s: fmtNum(plan.bestPair.savingVsSingle), c: chainLabel(plan.bestSingle.ch) })));
      } else if (hasSplit && !plan.bestSingle) {
        sumCard.appendChild(el("p", "pmy-sum-meta", tr("bkPartial", { km: state.radiusKm })));
      } else if (plan.bestPair) {
        sumCard.appendChild(el("p", "pmy-sum-meta", tr("bkMeta1", { s: fmtNum(plan.bestPair.savingVsSingle), t: state.worthMin })));
      } else if (plan.singles.length >= 2) {
        sumCard.appendChild(el("p", "pmy-sum-meta", tr("bkMetaSingleWins")));
      } else {
        sumCard.appendChild(el("p", "pmy-sum-meta", tr("bkMetaNoPair")));
      }

      // Comparison bars (dedup by chain id)
      const bars = el("div", "pmy-bars");
      const barRows = [];
      const seenBarIds = new Set();
      if (plan.bestPair) {
        barRows.push({ lbl: tr("bkRouteBar"), val: plan.bestPair.tot, best: hasSplit });
      }
      plan.singles.slice(0, 2).forEach((s) => {
        if (!seenBarIds.has(s.ch)) {
          seenBarIds.add(s.ch);
          barRows.push({ lbl: chainLabel(s.ch), val: s.tot, best: !hasSplit && plan.bestSingle && s.ch === plan.bestSingle.ch });
        }
      });
      if (plan.worstSingle && !seenBarIds.has(plan.worstSingle.ch)) {
        seenBarIds.add(plan.worstSingle.ch);
        barRows.push({ lbl: chainLabel(plan.worstSingle.ch), val: plan.worstSingle.tot, best: false });
      }
      const maxV = Math.max(...barRows.map((r) => r.val), 1);
      barRows.forEach((r) => {
        const br = el("div", "pmy-bar-row" + (r.best ? " is-best" : ""));
        br.appendChild(el("span", "pmy-bar-name", r.lbl));
        const trk = el("div", "pmy-bar-track");
        const fill = el("div", "pmy-bar-fill");
        fill.style.width = Math.max(12, Math.round((r.val / maxV) * 100)) + "%";
        trk.appendChild(fill);
        br.appendChild(trk);
        br.appendChild(el("span", "pmy-bar-val", fmtNum(r.val)));
        bars.appendChild(br);
      });
      sumCard.appendChild(bars);
      root.appendChild(sumCard);

      // Worth-it threshold toggle (only meaningful when both single and pair exist)
      if (plan.bestSingle && plan.bestPair) {
        const worth = el("div", "pmy-worth");
        const wL = el("div");
        wL.appendChild(el("strong", "", tr("bkWorthTitle")));
        wL.appendChild(el("span", "", tr("bkWorthSub")));
        const seg = el("div", "pmy-seg");
        [200, 300].forEach((val) => {
          const b = el("button", state.worthMin === val ? "is-active" : "", val === 300 ? "300+" : "200");
          b.type = "button";
          b.addEventListener("click", () => {
            state.worthMin = val;
            saveWorth();
            render();
          });
          seg.appendChild(b);
        });
        worth.appendChild(wL);
        worth.appendChild(seg);
        root.appendChild(worth);
      }

      if (hasSplit) {
        const route = el("div", "pmy-route");
        route.appendChild(el("h3", "pmy-route-title", tr("bkOrderHead")));
        plan.bestPair.stops.forEach((stop, idx) => {
          const st = el("div", "pmy-stop");
          const rail = el("div", "pmy-rail");
          rail.appendChild(el("span", "pmy-pin", String(idx + 1)));
          if (idx === 0) rail.appendChild(el("div", "pmy-stem"));
          const body = el("div", "pmy-stop-body");
          const sh = el("div", "pmy-stop-head");
          sh.appendChild(el("h4", "", chainLabel(stop.ch)));
          sh.appendChild(el("b", "", fmtRsd(stop.sum)));
          body.appendChild(sh);
          const distStr = stop.d < 999 ? `${fmtDist(stop.d)} (~${walkMin(stop.d)} ${tr("minSuffix")}) · ` : "";
          body.appendChild(el("p", "pmy-stop-sub", distStr + tr("bkItemsCount", { n: stop.items.length })));
          const its = el("div", "pmy-stop-items");
          stop.items.forEach((it) => {
            const ir = el("button", "pmy-it");
            ir.type = "button";
            const lbl = it.qty > 1 ? `${cleanName(it.u)} ×${it.qty}` : cleanName(it.u);
            ir.appendChild(el("span", "", lbl));
            const irR = el("b", "");
            irR.appendChild(document.createTextNode(fmtNum(it.price * it.qty)));
            if (it.save >= 1) irR.appendChild(el("small", "", "−" + fmtNum(it.save)));
            ir.appendChild(irR);
            ir.addEventListener("click", () => openEanInMain(it.u.e));
            its.appendChild(ir);
          });
          body.appendChild(its);
          st.appendChild(rail);
          st.appendChild(body);
          route.appendChild(st);

          if (idx === 0) {
            const gap = el("div", "pmy-walk-gap");
            const gr = el("div", "pmy-rail");
            gr.appendChild(el("div", "pmy-stem pmy-stem-gap"));
            const gp = el("p", "");
            gp.appendChild(svgIcon(ICO_ARROW, 13));
            gp.appendChild(document.createTextNode(" " + tr("bkWalkGap", { d: fmtDist(plan.bestPair.gapKm), m: walkMin(plan.bestPair.gapKm) })));
            gap.appendChild(gr);
            gap.appendChild(gp);
            route.appendChild(gap);
          }
        });
        root.appendChild(route);
      } else {
        const sb = el("div", "pmy-single-box");
        sb.appendChild(el("strong", "", tr("bkSingleTitle", { c: chainLabel(plan.bestSingle.ch) })));
        const dTxt = plan.bestSingle.d < 999 ? fmtDist(plan.bestSingle.d) : "—";
        const mTxt = plan.bestSingle.d < 999 ? walkMin(plan.bestSingle.d) : "—";
        sb.appendChild(el("p", "", tr("bkSingleDesc", { n: plan.totalQty, p: fmtNum(plan.bestSingle.tot), d: dTxt, m: mTxt })));
        root.appendChild(sb);
      }
    }

    const addWrap = el("div", "pmy-search-wrap");
    renderSearchAdder(addWrap, state.basketQuery, (v) => { state.basketQuery = v; }, tr("bkSearchPh"), (e) => {
      state.basket[e] = Math.min(99, (state.basket[e] || 0) + 1);
      state.basketQuery = "";
      saveBasket();
      render();
    });
    const acts = el("div", "pmy-btn-row");
    const clrBtn = el("button", "pmy-btn-sec", tr("bkClear"));
    clrBtn.type = "button";
    clrBtn.addEventListener("click", () => { state.basket = {}; saveBasket(); render(); });
    const openTools = el("a", "pmy-btn-main pmy-btn-link", tr("bkOpenTools"));
    openTools.href = "./araclar.html";
    acts.appendChild(clrBtn);
    acts.appendChild(openTools);
    addWrap.appendChild(acts);
    root.appendChild(addWrap);
  };

  const renderListTab = (root, inRadChains) => {
    const hd = el("div", "pmy-list-head");
    hd.appendChild(el("h2", "", tr("lsTitle")));
    hd.appendChild(el("p", "", tr("lsSub")));
    root.appendChild(hd);

    const rows = state.evList
      .filter((x) => state.umap[x.e])
      .map((x) => {
        const u = state.umap[x.e];
        const offers = [];
        const pool = inRadChains.length >= 2 ? inRadChains : Object.keys(u.p || {});
        pool.forEach((ch) => {
          const r = u.p && u.p[ch];
          if (r && Number(r[0]) > 0) {
            offers.push({ ch, price: Number(r[0]), promo: Number(r[1]) === 1, end: r[3] || "", d: state.nearest[ch] ? state.nearest[ch].d : 999 });
          }
        });
        offers.sort((a, b) => a.price - b.price || a.d - b.d);
        const lo = offers[0] || null;
        const hi = offers.length >= 2 ? offers[offers.length - 1] : null;
        const diff = lo && hi ? Math.max(0, hi.price - lo.price) : 0;
        return { x, u, lo, hi, diff };
      });

    const uncheckedDeals = rows.filter((r) => !r.x.d && r.diff >= 5);
    const totalDiff = uncheckedDeals.reduce((a, r) => a + r.diff, 0);

    const banner = el("div", "pmy-banner");
    const bL = el("div");
    bL.appendChild(el("small", "", tr("lsSummarySmall")));
    bL.appendChild(el("strong", "", uncheckedDeals.length ? tr("lsSummaryCount", { n: uncheckedDeals.length }) : tr("lsSummaryDone")));
    const bR = el("div", "pmy-banner-num");
    bR.appendChild(el("b", "", totalDiff ? "−" + fmtNum(totalDiff) : "0"));
    bR.appendChild(el("span", "", tr("lsDiffLabel")));
    banner.appendChild(bL);
    banner.appendChild(bR);
    root.appendChild(banner);

    const spot = uncheckedDeals.slice().sort((a, b) => b.diff - a.diff)[0];
    if (spot && spot.lo && spot.hi && spot.diff >= 30) {
      const sp = el("div", "pmy-spot");
      sp.appendChild(el("strong", "", tr("lsSpotTitle")));
      const unt = spot.lo.promo && fmtDateShort(spot.lo.end) ? ` (${tr("until")} ${fmtDateShort(spot.lo.end)})` : "";
      sp.appendChild(el("p", "", tr("lsSpotBody", {
        ad: cleanName(spot.u),
        hi: fmtRsd(spot.hi.price),
        chHi: chainLabel(spot.hi.ch),
        chLo: chainLabel(spot.lo.ch),
        d: spot.lo.d < 999 ? fmtDist(spot.lo.d) : "RS",
        lo: fmtRsd(spot.lo.price),
        unt,
      })));
      root.appendChild(sp);
    }

    if (!rows.length) {
      const emp = el("div", "pmy-empty-card");
      emp.appendChild(el("p", "", tr("lsEmpty")));
      const btn = el("button", "pmy-btn-main", tr("lsLoadSample"));
      btn.type = "button";
      btn.addEventListener("click", () => {
        state.evList = DEFAULT_LIST_ITEMS.map((x) => ({ e: x.e, f: x.f, d: false }));
        saveList();
        render();
      });
      emp.appendChild(btn);
      root.appendChild(emp);
    } else {
      const sh = el("div", "pmy-sec-head");
      sh.appendChild(el("h3", "", tr("lsHead")));
      sh.appendChild(el("span", "", tr("lsHeadMeta")));
      root.appendChild(sh);

      const list = el("div", "pmy-list");
      rows.forEach(({ x, u, lo, hi, diff }) => {
        const item = el("div", "pmy-chk-row" + (x.d ? " is-done" : ""));
        const cb = el("input", "pmy-chk");
        cb.type = "checkbox";
        cb.checked = x.d;
        cb.setAttribute("aria-label", cleanName(u));
        cb.addEventListener("change", () => {
          x.d = cb.checked;
          saveList();
          render();
        });
        const mid = el("button", "pmy-chk-mid");
        mid.type = "button";
        const ttl = el("span", "pmy-chk-title");
        ttl.appendChild(document.createTextNode(cleanName(u) + " "));
        const fKey = x.f === "w" ? "freqW" : (x.f === "2w" ? "freq2W" : "freqM");
        ttl.appendChild(el("span", "pmy-freq", tr(fKey)));
        mid.appendChild(ttl);
        if (lo) {
          const sub = el("span", "pmy-chk-sub");
          sub.appendChild(el("b", "", chainLabel(lo.ch)));
          if (lo.d < 999) sub.appendChild(document.createTextNode(" · " + fmtDist(lo.d)));
          if (hi && hi.ch !== lo.ch) sub.appendChild(document.createTextNode(` · ${chainLabel(hi.ch)} ${fmtNum(hi.price)}`));
          mid.appendChild(sub);
        }
        mid.addEventListener("click", () => openEanInMain(u.e));

        const right = el("div", "pmy-chk-r");
        if (lo) right.appendChild(el("b", "", fmtRsd(lo.price)));
        if (diff >= 5) right.appendChild(el("em", "", "−" + fmtNum(diff)));

        const del = el("button", "pmy-del-btn", "×");
        del.type = "button";
        del.setAttribute("aria-label", tr("lsRemoveAria"));
        del.addEventListener("click", () => {
          state.evList = state.evList.filter((it) => it.e !== x.e);
          saveList();
          render();
        });

        item.appendChild(cb);
        item.appendChild(mid);
        item.appendChild(right);
        item.appendChild(del);
        list.appendChild(item);
      });
      root.appendChild(list);
    }

    const addBox = el("div", "pmy-add-row");
    const addWrap = el("div", "pmy-add-grow");
    renderSearchAdder(addWrap, state.listQuery, (v) => { state.listQuery = v; }, tr("lsAddPh"), (e) => {
      if (!state.evList.some((it) => it.e === e) && state.evList.length < 60) state.evList.unshift({ e, f: "w", d: false });
      state.listQuery = "";
      saveList();
      render();
    });
    const scanLink = el("a", "pmy-scan-btn");
    scanLink.href = "./araclar.html#barcode";
    scanLink.setAttribute("aria-label", tr("lsScanAria"));
    scanLink.appendChild(svgIcon(ICO_SCAN, 19));
    addBox.appendChild(addWrap);
    addBox.appendChild(scanLink);
    root.appendChild(addBox);
  };

  const render = () => {
    const root = document.getElementById("pmy-root");
    if (!root) return;
    root.setAttribute("aria-label", tr("ariaRoot"));
    root.textContent = "";
    if (!state.subeData || !state.sepetData) {
      root.appendChild(el("p", "pmy-empty", tr("loadErr")));
      return;
    }

    renderHeader(root);
    const panel = el("div", "pmy-panel");
    panel.id = "pmy-panel";
    panel.setAttribute("role", "tabpanel");
    panel.setAttribute("aria-labelledby", "pmy-tab-" + state.tab);
    const inRadChains = chainsInRadius();
    if (state.tab === "near") renderNearTab(panel, inRadChains);
    else if (state.tab === "basket") renderBasketTab(panel, inRadChains);
    else renderListTab(panel, inRadChains);
    root.appendChild(panel);

    const dt = (state.sepetData.kesit_tarihi || "").slice(0, 10) || "2026-12-22";
    root.appendChild(el("p", "pmy-note", tr("note", { dt })));
  };

  const watchLanguage = () => {
    state.lang = getLang();
    document.querySelectorAll(".lang-btn[data-lang-pick]").forEach((btn) => {
      btn.addEventListener("click", () => {
        setTimeout(() => {
          const next = getLang();
          if (next !== state.lang) { state.lang = next; render(); }
        }, 0);
      });
    });
    if (typeof MutationObserver === "function") {
      const obs = new MutationObserver(() => {
        const next = getLang();
        if (next !== state.lang) { state.lang = next; render(); }
      });
      obs.observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
    }
  };

  const init = async () => {
    const root = document.getElementById("pmy-root");
    if (!root) return;
    loadStorage();
    watchLanguage();

    try {
      const [subeRes, sepetRes] = await Promise.all([
        fetch("./subeler_rs.json").then((r) => r.ok ? r.json() : null),
        fetch("./sepet.json").then((r) => r.ok ? r.json() : null),
      ]);
      state.subeData = subeRes;
      state.sepetData = sepetRes;
    } catch (_) {
      state.subeData = null;
      state.sepetData = null;
    }

    if (!state.subeData || !state.sepetData) {
      render();
      return;
    }

    (state.sepetData.zincirler || []).forEach((z) => { state.chainNames[z.id] = z.ad; });
    (state.sepetData.urunler || []).forEach((u) => { state.umap[u.e] = u; });

    let savedCityId = "";
    try { savedCityId = localStorage.getItem(CITY_STORAGE_NAME) || ""; } catch (_) {}
    const cities = state.subeData.sehirler || [];
    const pick = cities.find((c) => c.id === savedCityId) || cities.find((c) => c.id === "beograd") || cities[0];
    if (pick) {
      state.userLoc = { lat: pick.lat, lon: pick.lon, mode: "city", cityId: pick.id, label: pick.ad };
      computeNearest();
    }
    render();
    window.PopustomatYakinOnReady = syncLowerVitrin;
    window.PopustomatYakinOnLang = () => {
      state.lang = getLang();
      if (state.userLoc && state.userLoc.mode === "gps") state.userLoc.label = tr("gpsLabel");
      render();
      syncLowerVitrin();
    };
    if (window.PopustomatMarket && window.PopustomatMarket.isReady()) {
      syncLowerVitrin();
    }
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
