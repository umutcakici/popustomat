/* Popustomat Faz 2 · Akıllı 43-Zincir Sepet, Kamera EAN, Cihaz-İçi GPS/Haversine,
 * Link Yapıştır İndirim Kontrolü ve Yerel Kelime/Fiyat Alarmı.
 * - GPS koordinatı sunucuya ASLA gönderilmez (0 bayt ağ çıkışı).
 * - Harici CDN veya üçüncü taraf betik yoktur.
 */
(() => {
  "use strict";

  const BASKET_STORAGE_NAME = "popustomat_basket_v1";
  const ALARM_KEY = "popustomat_keyword_alarms_v1";
  const CITY_STORAGE_NAME = "popustomat_city_v1";
  const TRACKING_PREFIXES = ["utm_", "mc_", "aff_", "subid"];
  const TRACKING_EXACT = new Set(["fbclid", "gclid", "yclid", "igshid", "_ga", "ref", "data1"]);

  const I18N = {
    sr: {
      hdr: "Popustomat", back: "Market →",
      foot: "Podaci o cenama: data.gov.rs (SODL) · Lokacije: © OpenStreetMap contributors (ODbL).",
      cmpLink: "Uporedi proizvode →",
      tBasket: "🛒 Korpa", tBarcode: "📷 Barkod", tCheck: "🔎 Popust", tAlarm: "🔔 Alarm",
      gpsBtn: "📍 Prikaži najbliže", cityPh: "— Izaberi grad —",
      locNone: "Lokacija nije izabrana", locGps: "GPS (samo uređaj)", locCity: "Grad: {c}",
      locDenied: "GPS odbijen — izaberi grad",
      locPrivacy: "GPS se obrađuje isključivo na uređaju (0 bajtova ide na server). Cena lanca/formata · zaliha po objektu može da varira.",
      bkH: "Pametna korpa · 43 lanca",
      bkSub: "Dodaj proizvode iz 300 najčešćih artikala i uporedi ukupnu cenu po lancu.",
      bkSearchPh: "Traži mleko, kafu, prašak ili EAN…",
      bkPreset: "Test korpa (12)", bkClear: "Očisti",
      bkItemsH: "Tvoja korpa ({n})", bkEmpty: "Korpa je prazna. Dodaj proizvod iznad ili klikni „Test korpa (12)“.",
      bkRankH: "Poredak 43 lanca",
      bkDisc: "Prvo lanci koji imaju sve artikle. Zatim lanci sa delimičnim pokrivanjem (nedostajući jasno označeni).",
      bkMissing: "nedostaje {n}", bkFull: "svi artikli", bkNearest: "{d} · {f}",
      bcH: "Kamera EAN barkod + najbliži marketi",
      bcSub: "Skeniraj barkod sa rafa ili unesi 8–14 cifara ručno.",
      bcPh: "npr. 8600037000312", bcGo: "Proveri EAN", bcCam: "Otvori kameru",
      bcNoCam: "Ovaj pregledač ne podržava kameru/BarcodeDetector — unesi barkod ručno.",
      bcCamOn: "Usmeri kameru ka EAN barkodu…", bcCamDeny: "Pristup kameri je odbijen — unesi barkod ručno.",
      bcNotFound: "Barkod {e} nije pronađen u trenutnom preseku.", bcNeedDigits: "Unesi 8–14 cifara EAN barkoda.",
      bcFoundMeta: "{n} lanaca · cena lanca/formata, zaliha po objektu može da varira",
      bcSale: "akcija",
      ckH: "Nalepi link → Provera istorije popusta",
      ckSub: "Činjenični pregled prema posmatranoj 30-dnevnoj istoriji (bez optužbi, bez nagađanja).",
      ckPh: "Nalepi link proizvoda (emmezeta.rs, gigatron.rs…) ili naziv", ckGo: "Proveri",
      ckReal: "Potvrđeno sniženje", ckUnv: "Stara cena nije potvrđena", ckInsuf: "Nedovoljno podataka",
      ckNotInDb: "Ovaj link još nije u lokalnoj bazi praćenja — ne nagađamo.",
      ckDays: "Posmatranih dana: {g}", ckRange: "30d raspon: {lo} – {hi}",
      ckReason_en_dusuk_bant: "Trenutna cena je u najnižem posmatranom opsegu.",
      ckReason_gozlenen_dusus: "Trenutna cena je niža od najviše posmatrane u 30 dana.",
      ckReason_daha_dusugu_goruldu: "U poslednjih 30 dana zabeležena je i niža cena.",
      ckReason_oncesi_artis: "Cena je rasla pre sniženja; trenutno nije ispod ranijeg nivoa.",
      ckReason_uzun_sure_sabit: "Cena se nije menjala ≥14 dana; ranija precrtana cena nije viđena.",
      ckReason_belirgin_degisim_yok: "Nema izraženog pada cene u posmatranom periodu.",
      alH: "Alarm za ključnu reč / ciljnu cenu",
      alSub: "Lokalni pregled (čuva se samo na uređaju; automatske poruke još nisu uključene).",
      alWordPh: "Ključna reč (npr. xiaomi, kafa, mleko)", alMaxPh: "Maks RSD",
      alAdd: "Sačuvaj alarm", alDel: "Obriši",
      alEmpty: "Još nema sačuvanih alarma.", alMatchH: "Trenutna poklapanja ({n})",
      alNoMatch: "Nema poklapanja u trenutnom preseku.", alNeedWord: "Unesi bar 2 slova.",
    },
    en: {
      hdr: "Popustomat", back: "Grocery →",
      foot: "Price data: data.gov.rs (SODL) · Branch locations: © OpenStreetMap contributors (ODbL).",
      cmpLink: "Compare products →",
      tBasket: "🛒 Basket", tBarcode: "📷 Barcode", tCheck: "🔎 Discount", tAlarm: "🔔 Alert",
      gpsBtn: "📍 Show nearest", cityPh: "— Choose city —",
      locNone: "No location selected", locGps: "GPS (device only)", locCity: "City: {c}",
      locDenied: "GPS denied — pick a city",
      locPrivacy: "GPS stays strictly on your device (0 bytes sent to server). Chain/format price · branch stock may vary.",
      bkH: "Smart basket · 43 chains",
      bkSub: "Add items from 300 common products and compare total basket cost across chains.",
      bkSearchPh: "Search milk, coffee, detergent or EAN…",
      bkPreset: "Test basket (12)", bkClear: "Clear",
      bkItemsH: "Your basket ({n})", bkEmpty: "Basket is empty. Add items above or tap “Test basket (12)”.",
      bkRankH: "43-chain ranking",
      bkDisc: "Chains with all items appear first; partial matches clearly show missing items.",
      bkMissing: "missing {n}", bkFull: "all items", bkNearest: "{d} · {f}",
      bcH: "Camera EAN barcode + nearest stores",
      bcSub: "Scan a shelf barcode or type 8–14 digits manually.",
      bcPh: "e.g. 8600037000312", bcGo: "Check EAN", bcCam: "Open camera",
      bcNoCam: "This browser lacks camera/BarcodeDetector — enter barcode manually.",
      bcCamOn: "Point camera at an EAN barcode…", bcCamDeny: "Camera permission denied — enter barcode manually.",
      bcNotFound: "Barcode {e} was not found in the current snapshot.", bcNeedDigits: "Enter 8–14 EAN digits.",
      bcFoundMeta: "{n} chains · chain/format price, branch stock may vary",
      bcSale: "promo",
      ckH: "Paste link → Price history check",
      ckSub: "Factual check based on observed 30-day history (no accusations, no guessing).",
      ckPh: "Paste store URL (emmezeta.rs, gigatron.rs…) or product name", ckGo: "Check",
      ckReal: "Confirmed drop", ckUnv: "Old price not verified", ckInsuf: "Insufficient data",
      ckNotInDb: "This link is not in our local tracking index yet — we never guess.",
      ckDays: "Observed days: {g}", ckRange: "30d range: {lo} – {hi}",
      ckReason_en_dusuk_bant: "Current price is in the lowest observed band.",
      ckReason_gozlenen_dusus: "Current price is below the 30-day observed high.",
      ckReason_daha_dusugu_goruldu: "A lower price was observed within the last 30 days.",
      ckReason_oncesi_artis: "Price rose earlier; current level is not below the prior period.",
      ckReason_uzun_sure_sabit: "Price stayed flat for ≥14 days; higher old price was not observed.",
      ckReason_belirgin_degisim_yok: "No notable drop observed in this period.",
      alH: "Keyword / target price alert",
      alSub: "Local preview (stored on-device only; automated channel pushes are not live yet).",
      alWordPh: "Keyword (e.g. xiaomi, coffee, milk)", alMaxPh: "Max RSD",
      alAdd: "Save alert", alDel: "Delete",
      alEmpty: "No saved alerts yet.", alMatchH: "Current matches ({n})",
      alNoMatch: "No matches in the current snapshot.", alNeedWord: "Enter at least 2 characters.",
    },
    tr: {
      hdr: "Popustomat", back: "Market →",
      foot: "Fiyat verisi: data.gov.rs (SODL) · Şube konumları: © OpenStreetMap contributors (ODbL).",
      cmpLink: "Ürünleri karşılaştır →",
      tBasket: "🛒 Sepet", tBarcode: "📷 Barkod", tCheck: "🔎 İndirim", tAlarm: "🔔 Alarm",
      gpsBtn: "📍 Yakınımdakiler", cityPh: "— Şehir seç —",
      locNone: "Konum seçilmedi", locGps: "GPS (yalnız cihazda)", locCity: "Şehir: {c}",
      locDenied: "GPS izni verilmedi — şehir seç",
      locPrivacy: "GPS yalnız cihazında işlenir (sunucuya 0 bayt gider). Zincir/format fiyatı · şube stoğu değişebilir.",
      bkH: "Akıllı sepet · 43 zincir",
      bkSub: "300 ortak üründen ekle ve toplam sepet tutarını tüm zincirlerde kıyasla.",
      bkSearchPh: "Süt, kahve, deterjan veya EAN ara…",
      bkPreset: "Test sepeti (12)", bkClear: "Temizle",
      bkItemsH: "Sepetin ({n})", bkEmpty: "Sepet boş. Yukarıdan ürün ekle veya “Test sepeti (12)”ye bas.",
      bkRankH: "43 zincir sıralaması",
      bkDisc: "Tüm ürünleri olan zincirler üstte; eksikli olanlarda eksik sayısı açıkça yazılır.",
      bkMissing: "{n} eksik", bkFull: "tam sepet", bkNearest: "{d} · {f}",
      bcH: "Kamera EAN barkod + yakın marketler",
      bcSub: "Raftaki barkodu okut veya 8–14 haneyi elle gir.",
      bcPh: "ör. 8600037000312", bcGo: "EAN sorgula", bcCam: "Kamerayı aç",
      bcNoCam: "Bu tarayıcı kamera/BarcodeDetector desteklemiyor — barkodu elle gir.",
      bcCamOn: "Kamerayı EAN barkoda tut…", bcCamDeny: "Kamera izni verilmedi — barkodu elle gir.",
      bcNotFound: "{e} barkodu mevcut kesitte bulunamadı.", bcNeedDigits: "8–14 haneli EAN barkod gir.",
      bcFoundMeta: "{n} zincir · zincir/format fiyatı, şube stoğu değişebilir",
      bcSale: "indirim",
      ckH: "Link yapıştır → İndirim geçmişi kontrolü",
      ckSub: "Gözlenen 30 günlük geçmişe göre olgusal kontrol (suçlama yok, tahmin yok).",
      ckPh: "Ürün linki (emmezeta.rs, gigatron.rs…) veya ürün adı yapıştır", ckGo: "Kontrol et",
      ckReal: "Gerçek düşüş", ckUnv: "Eski fiyat doğrulanmadı", ckInsuf: "Yetersiz veri",
      ckNotInDb: "Bu link henüz takip veritabanında yok — tahmin yürütmüyoruz.",
      ckDays: "Gözlenen gün: {g}", ckRange: "30g aralık: {lo} – {hi}",
      ckReason_en_dusuk_bant: "Güncel fiyat gözlenen en düşük bantta.",
      ckReason_gozlenen_dusus: "Güncel fiyat son 30 günde gözlenen zirvenin altında.",
      ckReason_daha_dusugu_goruldu: "Son 30 günde daha düşük bir fiyat gözlendi.",
      ckReason_oncesi_artis: "Fiyat önce yükselmiş; güncel düzey erken dönemin altında değil.",
      ckReason_uzun_sure_sabit: "Fiyat ≥14 gündür sabit; üstü çizili eski fiyat gözlenmedi.",
      ckReason_belirgin_degisim_yok: "Bu dönemde belirgin bir düşüş gözlenmedi.",
      alH: "Kelime / hedef fiyat alarmı",
      alSub: "Yerel önizleme (yalnız cihazda tutulur; otomatik kanal bildirimi henüz açık değil).",
      alWordPh: "Anahtar kelime (ör. xiaomi, kahve, süt)", alMaxPh: "Maks RSD",
      alAdd: "Alarm kaydet", alDel: "Sil",
      alEmpty: "Henüz kayıtlı alarm yok.", alMatchH: "Anlık eşleşmeler ({n})",
      alNoMatch: "Mevcut kesitte eşleşme yok.", alNeedWord: "En az 2 karakter gir.",
    },
    ru: {
      hdr: "Popustomat", back: "Маркеты →",
      foot: "Данные о ценах: data.gov.rs (SODL) · Локации: © OpenStreetMap contributors (ODbL).",
      cmpLink: "Сравнить товары →",
      tBasket: "🛒 Корзина", tBarcode: "📷 Штрихкод", tCheck: "🔎 Скидка", tAlarm: "🔔 Оповещ.",
      gpsBtn: "📍 Рядом со мной", cityPh: "— Выберите город —",
      locNone: "Локация не выбрана", locGps: "GPS (только устройство)", locCity: "Город: {c}",
      locDenied: "Нет доступа к GPS — выберите город",
      locPrivacy: "GPS обрабатывается только на устройстве (0 байт на сервер). Цена сети/формата · наличие в филиале может отличаться.",
      bkH: "Умная корзина · 43 сети",
      bkSub: "Добавляйте товары из 300 популярных позиций и сравнивайте итог по сетям.",
      bkSearchPh: "Поиск: молоко, кофе, порошок или EAN…",
      bkPreset: "Тест-корзина (12)", bkClear: "Очистить",
      bkItemsH: "Корзина ({n})", bkEmpty: "Корзина пуста. Добавьте товары выше или нажмите «Тест-корзина (12)».",
      bkRankH: "Рейтинг 43 сетей",
      bkDisc: "Сначала сети со всеми товарами, ниже — с неполным совпадением и числом недостающих позиций.",
      bkMissing: "нет {n}", bkFull: "все товары", bkNearest: "{d} · {f}",
      bcH: "Камера EAN штрихкода + ближайшие сети",
      bcSub: "Сканируйте штрихкод с полки или введите 8–14 цифр вручную.",
      bcPh: "напр. 8600037000312", bcGo: "Проверить EAN", bcCam: "Открыть камеру",
      bcNoCam: "Браузер не поддерживает камеру/BarcodeDetector — введите код вручную.",
      bcCamOn: "Наведите камеру на штрихкод EAN…", bcCamDeny: "Доступ к камере отклонён — введите код вручную.",
      bcNotFound: "Штрихкод {e} не найден в текущем срезе.", bcNeedDigits: "Введите 8–14 цифр EAN.",
      bcFoundMeta: "{n} сетей · цена сети/формата, наличие в филиале может отличаться",
      bcSale: "акция",
      ckH: "Вставьте ссылку → Проверка истории скидки",
      ckSub: "Проверка по фактам за 30 дней (без обвинений и догадок).",
      ckPh: "Вставьте ссылку на товар или название", ckGo: "Проверить",
      ckReal: "Подтверждённое снижение", ckUnv: "Старая цена не подтверждена", ckInsuf: "Мало данных",
      ckNotInDb: "Этой ссылки пока нет в базе наблюдения — мы не угадываем.",
      ckDays: "Дней наблюдения: {g}", ckRange: "Диапазон 30д: {lo} – {hi}",
      ckReason_en_dusuk_bant: "Текущая цена в самом низком наблюдаемом диапазоне.",
      ckReason_gozlenen_dusus: "Цена ниже максимума за последние 30 дней.",
      ckReason_daha_dusugu_goruldu: "За последние 30 дней встречалась более низкая цена.",
      ckReason_oncesi_artis: "Цена раньше росла; сейчас не ниже раннего уровня.",
      ckReason_uzun_sure_sabit: "Цена не менялась ≥14 дней; зачёркнутая цена не наблюдалась.",
      ckReason_belirgin_degisim_yok: "Заметного снижения за период не зафиксировано.",
      alH: "Оповещение по слову / целевой цене",
      alSub: "Локальное превью (только на устройстве; автоотправка пока выключена).",
      alWordPh: "Слово (напр. xiaomi, кофе, молоко)", alMaxPh: "Макс RSD",
      alAdd: "Сохранить", alDel: "Удалить",
      alEmpty: "Сохранённых оповещений пока нет.", alMatchH: "Совпадения сейчас ({n})",
      alNoMatch: "Нет совпадений в текущем срезе.", alNeedWord: "Введите хотя бы 2 символа.",
    },
  };

  const state = {
    lang: "sr",
    tab: "basket",
    sepetData: null,
    subeData: null,
    indeksData: null,
    userLoc: null, // { lat, lon, mode: 'gps'|'city', cityName }
    basket: {}, // { ean: qty }
    alarms: [],
    camStream: null,
    camTimer: null,
    nearestCache: {},
  };

  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const t = (k, vars) => {
    let s = (I18N[state.lang] && I18N[state.lang][k]) || I18N.sr[k] || k;
    if (vars) Object.keys(vars).forEach((v) => { s = s.replace("{" + v + "}", String(vars[v])); });
    return s;
  };
  const fmtRsd = (n) => {
    const num = Number(n);
    if (!Number.isFinite(num)) return "—";
    return num.toLocaleString("de-DE", { minimumFractionDigits: num % 1 ? 2 : 0, maximumFractionDigits: 2 }) + " RSD";
  };
  const fmtDist = (km) => {
    if (!Number.isFinite(km)) return "";
    return km < 1 ? Math.round(km * 1000) + " m" : km.toFixed(1).replace(".", ",") + " km";
  };
  const haversineKm = (lat1, lon1, lat2, lon2) => {
    const R = 6371;
    const dLat = ((lat2 - lat1) * Math.PI) / 180;
    const dLon = ((lon2 - lon1) * Math.PI) / 180;
    const a = Math.sin(dLat / 2) ** 2 + Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) * Math.sin(dLon / 2) ** 2;
    return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  };
  const fold = (s) => {
    try { return String(s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d"); }
    catch (_) { return String(s || "").toLowerCase(); }
  };
  const normUrl = (raw) => {
    let s = String(raw || "").trim();
    if (!s) return "";
    if (!/^https?:\/\//i.test(s)) {
      if (s.split("/")[0].includes(".")) s = "https://" + s;
      else return "";
    }
    try {
      const u = new URL(s);
      if (u.protocol !== "http:" && u.protocol !== "https:") return "";
      const host = u.hostname.toLowerCase().replace(/^www\./, "");
      const path = u.pathname.replace(/\/+/g, "/").replace(/\/$/, "");
      const pairs = [];
      u.searchParams.forEach((v, k) => {
        const kl = k.toLowerCase();
        if (!TRACKING_EXACT.has(kl) && !TRACKING_PREFIXES.some((p) => kl.startsWith(p))) pairs.push([k, v]);
      });
      pairs.sort((a, b) => (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0));
      const qs = new URLSearchParams(pairs).toString();
      return "https://" + host + (u.port ? ":" + u.port : "") + path + (qs ? "?" + qs : "");
    } catch (_) { return ""; }
  };

  // Safe localStorage loaders
  const loadBasket = () => {
    try {
      const obj = JSON.parse(localStorage.getItem(BASKET_STORAGE_NAME) || "{}");
      const out = {};
      if (obj && typeof obj === "object" && !Array.isArray(obj)) {
        Object.keys(obj).forEach((k) => {
          const q = Math.floor(Number(obj[k]));
          if (/^\d{8,14}$/.test(k) && q > 0 && q <= 99) out[k] = q;
        });
      }
      return out;
    } catch (_) { return {}; }
  };
  const saveBasket = () => {
    try { localStorage.setItem(BASKET_STORAGE_NAME, JSON.stringify(state.basket)); } catch (_) {}
  };
  const loadAlarms = () => {
    try {
      const arr = JSON.parse(localStorage.getItem(ALARM_KEY) || "[]");
      if (!Array.isArray(arr)) return [];
      return arr.filter((x) => x && typeof x.word === "string" && x.word.trim().length >= 2).map((x) => ({
        word: x.word.trim().slice(0, 80),
        max: Number.isFinite(Number(x.max)) && Number(x.max) > 0 ? Number(x.max) : null,
        ch: ["telegram", "viber", "push"].includes(x.ch) ? x.ch : "telegram",
      })).slice(0, 50);
    } catch (_) { return []; }
  };
  const saveAlarms = () => {
    try { localStorage.setItem(ALARM_KEY, JSON.stringify(state.alarms)); } catch (_) {}
  };

  const computeNearest = () => {
    state.nearestCache = {};
    if (!state.userLoc || !state.subeData || !state.subeData.subeler) return;
    const { lat, lon } = state.userLoc;
    Object.keys(state.subeData.subeler).forEach((zid) => {
      const branches = state.subeData.subeler[zid];
      if (!Array.isArray(branches) || !branches.length) return;
      let bestKm = Infinity, bestFmt = "";
      for (let i = 0; i < branches.length; i++) {
        const b = branches[i];
        const d = haversineKm(lat, lon, b[0], b[1]);
        if (d < bestKm) { bestKm = d; bestFmt = b[2] || ""; }
      }
      if (Number.isFinite(bestKm)) state.nearestCache[zid] = { km: bestKm, fmt: bestFmt };
    });
  };
  const nearestTag = (zid) => {
    const n = state.nearestCache[zid];
    if (!n) return "";
    return t("bkNearest", { d: fmtDist(n.km), f: n.fmt || zid });
  };

  const renderLoc = () => {
    const sel = $("city-sel");
    if (sel && state.subeData) {
      if (!sel.options.length) {
        sel.innerHTML = `<option value="">${esc(t("cityPh"))}</option>` +
          (state.subeData.sehirler || []).map((c) => `<option value="${esc(c.id)}">${esc(c.ad)}</option>`).join("");
      } else {
        sel.options[0].textContent = t("cityPh");
      }
    }
    const st = $("loc-status");
    if (st) {
      if (!state.userLoc) { st.textContent = t("locNone"); st.className = "pill pill-neutral"; }
      else if (state.userLoc.mode === "gps") { st.textContent = t("locGps"); st.className = "pill pill-ok"; }
      else if (state.userLoc.mode === "denied") { st.textContent = t("locDenied"); st.className = "pill pill-warn"; }
      else { st.textContent = t("locCity", { c: state.userLoc.cityName }); st.className = "pill pill-ok"; }
    }
    $("gps-btn").textContent = t("gpsBtn");
    $("loc-privacy").textContent = t("locPrivacy");
  };

  const renderBasketSearch = () => {
    const box = $("bk-results");
    if (!state.sepetData || !box) return;
    const q = fold(($("bk-search").value || "").trim());
    if (!q) { box.innerHTML = ""; return; }
    const hits = state.sepetData.urunler.filter((u) => fold(u.a + " " + u.m + " " + u.e).includes(q)).slice(0, 8);
    box.innerHTML = hits.map((u) => `
      <div class="item-row">
        <div class="item-meta">
          <strong>${esc(u.a)}</strong>
          <small>${esc([u.m, u.q, fmtRsd(u.min) + " – " + fmtRsd(u.max), u.n + "x"].filter(Boolean).join(" · "))}</small>
        </div>
        <button type="button" class="btn btn-acc btn-sm" data-add-ean="${esc(u.e)}">+</button>
      </div>
    `).join("");
    box.querySelectorAll("[data-add-ean]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const e = btn.dataset.addEan;
        state.basket[e] = Math.min(99, (state.basket[e] || 0) + 1);
        saveBasket();
        renderBasket();
      });
    });
  };

  const renderBasket = () => {
    const itemsBox = $("bk-items");
    const rankBox = $("bk-ranking");
    const perfEl = $("bk-perf");
    const eans = Object.keys(state.basket);
    if (!state.sepetData) { $("bk-items-h").textContent = t("bkItemsH", { n: 0 }); return; }
    const byEan = new Map(state.sepetData.urunler.map((u) => [u.e, u]));
    const activeEans = eans.filter((e) => byEan.has(e) && state.basket[e] > 0);
    $("bk-items-h").textContent = t("bkItemsH", { n: activeEans.reduce((a, k) => a + state.basket[k], 0) });
    if (!activeEans.length) {
      itemsBox.innerHTML = `<p class="sub" style="margin:0">${esc(t("bkEmpty"))}</p>`;
      rankBox.innerHTML = "";
      perfEl.textContent = "";
      return;
    }
    itemsBox.innerHTML = activeEans.map((e) => {
      const u = byEan.get(e);
      const q = state.basket[e];
      return `
        <div class="item-row">
          <div class="item-meta">
            <strong>${esc(u.a)}</strong>
            <small>${esc(u.e)} · ${esc(fmtRsd(u.min))} min</small>
          </div>
          <div class="qty-box">
            <button type="button" class="btn btn-ghost btn-sm" data-dec-ean="${esc(e)}">−</button>
            <b>${q}</b>
            <button type="button" class="btn btn-ghost btn-sm" data-inc-ean="${esc(e)}">+</button>
          </div>
        </div>
      `;
    }).join("");
    itemsBox.querySelectorAll("[data-dec-ean]").forEach((b) => {
      b.addEventListener("click", () => {
        const e = b.dataset.decEan;
        if ((state.basket[e] || 0) <= 1) delete state.basket[e];
        else state.basket[e] -= 1;
        saveBasket();
        renderBasket();
      });
    });
    itemsBox.querySelectorAll("[data-inc-ean]").forEach((b) => {
      b.addEventListener("click", () => {
        const e = b.dataset.incEan;
        state.basket[e] = Math.min(99, (state.basket[e] || 0) + 1);
        saveBasket();
        renderBasket();
      });
    });

    // Compute total cost across all 43 chains & measure runtime
    const t0 = performance.now();
    const rows = state.sepetData.zincirler.map((z) => {
      let total = 0, found = 0;
      for (let i = 0; i < activeEans.length; i++) {
        const u = byEan.get(activeEans[i]);
        const offer = u.p[z.id];
        if (offer && offer[0] > 0) {
          total += offer[0] * state.basket[activeEans[i]];
          found += 1;
        }
      }
      return {
        id: z.id,
        ad: z.ad,
        total,
        found,
        missing: activeEans.length - found,
        nearest: state.nearestCache[z.id] || null,
      };
    }).filter((r) => r.found > 0);
    rows.sort((a, b) => {
      if (a.missing !== b.missing) return a.missing - b.missing;
      if (Math.abs(a.total - b.total) > 0.01) return a.total - b.total;
      const da = a.nearest ? a.nearest.km : Infinity;
      const db = b.nearest ? b.nearest.km : Infinity;
      return da - db;
    });
    const ms = performance.now() - t0;
    perfEl.textContent = `${rows.length}/${state.sepetData.zincirler.length} · ${ms.toFixed(1)} ms`;

    const shown = rows.slice(0, 15);
    rankBox.innerHTML = shown.map((r, idx) => {
      const distTxt = nearestTag(r.id);
      const cov = r.missing === 0
        ? `<span class="pill pill-ok">${esc(t("bkFull"))}</span>`
        : `<span class="pill pill-warn">${esc(t("bkMissing", { n: r.missing }))}</span>`;
      return `
        <div class="rank-row${idx === 0 && r.missing === 0 ? " is-best" : ""}">
          <div class="rank-left">
            <strong>#${idx + 1} · ${esc(r.ad)}</strong>
            <small>${cov}${distTxt ? " · " + esc(distTxt) : ""}</small>
          </div>
          <div class="rank-right">
            <b>${esc(fmtRsd(r.total))}</b>
            <small>${r.found}/${activeEans.length}</small>
          </div>
        </div>
      `;
    }).join("");
  };

  // Tab 2: Camera EAN + Nearest Chain Lookup
  const stopCamera = () => {
    if (state.camTimer) { clearInterval(state.camTimer); state.camTimer = null; }
    if (state.camStream) {
      state.camStream.getTracks().forEach((tr) => tr.stop());
      state.camStream = null;
    }
    $("bc-cam-box").hidden = true;
  };
  const lookupEan = async (raw) => {
    const ean = String(raw || "").replace(/\D+/g, "");
    const msg = $("bc-msg");
    const box = $("bc-results");
    if (!/^\d{8,14}$/.test(ean)) {
      msg.textContent = t("bcNeedDigits");
      box.innerHTML = "";
      return;
    }
    $("bc-input").value = ean;
    let offers = null, title = ean, brand = "";
    // 1. Fast path in sepet.json
    if (state.sepetData) {
      const hit = state.sepetData.urunler.find((u) => u.e === ean);
      if (hit) {
        title = hit.a; brand = hit.m;
        const nameMap = new Map(state.sepetData.zincirler.map((z) => [z.id, z.ad]));
        offers = Object.keys(hit.p).map((zid) => ({
          zid, ad: nameMap.get(zid) || zid, fmt: hit.p[zid][2] || "",
          price: hit.p[zid][0], sale: Boolean(hit.p[zid][1]),
        }));
      }
    }
    // 2. Fallback to static shard ./barkod/<prefix>.json (adaptive 7->3 digits matching ihrac.py)
    if (!offers) {
      for (const prefix of [ean.slice(0, 7), ean.slice(0, 6), ean.slice(0, 5), ean.slice(0, 4), ean.slice(0, 3)]) {
        try {
          const resp = await fetch(`./barkod/${prefix}.json`);
          if (!resp.ok) continue;
          const shard = await resp.json();
          if (shard && shard[ean]) {
            const it = shard[ean];
            title = it.a || ean;
            brand = it.m || "";
            offers = (it.t || []).map((o) => ({
              zid: o.z, ad: o.za || o.z, fmt: o.fmt || "",
              price: o.i && o.i > 0 && o.i < o.n ? o.i : o.n,
              sale: Boolean(o.i && o.i > 0 && o.i < o.n),
            }));
            break;
          }
        } catch (_) {}
      }
    }
    if (!offers || !offers.length) {
      msg.textContent = t("bcNotFound", { e: ean });
      box.innerHTML = "";
      return;
    }
    offers.sort((a, b) => a.price - b.price);
    msg.textContent = `${brand ? brand + " · " : ""}${title} — ${t("bcFoundMeta", { n: offers.length })}`;
    box.innerHTML = offers.map((o, i) => {
      const distTxt = nearestTag(o.zid);
      return `
        <div class="rank-row${i === 0 ? " is-best" : ""}">
          <div class="rank-left">
            <strong>#${i + 1} · ${esc(o.ad)}${o.fmt && o.fmt !== o.ad ? " · " + esc(o.fmt) : ""}</strong>
            <small>${o.sale ? `<span class="pill pill-ok">${esc(t("bcSale"))}</span>` : ""}${distTxt ? " " + esc(distTxt) : ""}</small>
          </div>
          <div class="rank-right"><b>${esc(fmtRsd(o.price))}</b></div>
        </div>
      `;
    }).join("");
  };
  const startCamera = async () => {
    const msg = $("bc-msg");
    if (!("BarcodeDetector" in window) || !navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      msg.textContent = t("bcNoCam");
      return;
    }
    try {
      const detector = new window.BarcodeDetector({ formats: ["ean_13", "ean_8", "upc_a", "code_128"] });
      state.camStream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } });
      const video = $("bc-video");
      video.srcObject = state.camStream;
      await video.play();
      $("bc-cam-box").hidden = false;
      msg.textContent = t("bcCamOn");
      state.camTimer = setInterval(async () => {
        try {
          const codes = await detector.detect(video);
          if (codes && codes.length && codes[0].rawValue) {
            stopCamera();
            lookupEan(codes[0].rawValue);
          }
        } catch (_) {}
      }, 350);
    } catch (_) {
      stopCamera();
      msg.textContent = t("bcCamDeny");
    }
  };

  // Tab 3: Paste URL -> Discount history check
  const renderCheck = (raw) => {
    const out = $("ck-out");
    if (!state.indeksData || !out) return;
    const val = String(raw || "").trim();
    if (!val) { out.innerHTML = ""; return; }
    const nu = normUrl(val);
    let hit = null;
    if (nu) {
      hit = state.indeksData.kayitlar.find((k) => k.u === nu);
    } else {
      const q = fold(val);
      hit = state.indeksData.kayitlar.find((k) => fold(k.a + " " + k.id).includes(q));
    }
    if (!hit) {
      out.innerHTML = `<div class="verdict-box neutral"><strong>${esc(t("ckInsuf"))}</strong><p class="sub" style="margin:0">${esc(t("ckNotInDb"))}</p></div>`;
      return;
    }
    const cls = hit.d === "gercek_indirim" ? "ok" : (hit.d === "dogrulanmadi" ? "warn" : "neutral");
    const lbl = hit.d === "gercek_indirim" ? t("ckReal") : (hit.d === "dogrulanmadi" ? t("ckUnv") : t("ckInsuf"));
    const reason = hit.s ? t("ckReason_" + hit.s) : "";
    const rng = (hit.lo != null && hit.hi != null) ? t("ckRange", { lo: fmtRsd(hit.lo), hi: fmtRsd(hit.hi) }) : "";
    out.innerHTML = `
      <div class="verdict-box ${cls}">
        <div><span class="pill pill-${cls === "ok" ? "ok" : (cls === "warn" ? "warn" : "neutral")}">${esc(lbl)}</span></div>
        <strong>${esc(hit.a)}</strong>
        <div class="sub" style="margin:0">${esc(hit.m)} · <b>${esc(fmtRsd(hit.f))}</b>${hit.y ? " · −" + hit.y + "%" : ""}</div>
        <div class="sub" style="margin:0">${esc([t("ckDays", { g: hit.g }), rng].filter(Boolean).join(" · "))}</div>
        ${reason ? `<p style="margin:0;font-size:13px">${esc(reason)}</p>` : ""}
      </div>
    `;
  };

  // Tab 4: Keyword & Target Price Alarms
  const renderAlarms = () => {
    const listBox = $("al-list");
    const matchBox = $("al-matches");
    if (!state.alarms.length) {
      listBox.innerHTML = `<p class="sub" style="margin:0">${esc(t("alEmpty"))}</p>`;
      $("al-match-h").textContent = t("alMatchH", { n: 0 });
      matchBox.innerHTML = "";
      return;
    }
    listBox.innerHTML = state.alarms.map((a, i) => `
      <div class="item-row">
        <div class="item-meta">
          <strong>${esc(a.word)}${a.max ? " · ≤ " + esc(fmtRsd(a.max)) : ""}</strong>
          <small>${esc(a.ch.toUpperCase())}</small>
        </div>
        <button type="button" class="btn btn-ghost btn-sm" data-del-alarm="${i}">${esc(t("alDel"))}</button>
      </div>
    `).join("");
    listBox.querySelectorAll("[data-del-alarm]").forEach((b) => {
      b.addEventListener("click", () => {
        state.alarms.splice(Number(b.dataset.delAlarm), 1);
        saveAlarms();
        renderAlarms();
      });
    });

    const matches = [];
    const pool = [];
    if (state.sepetData) {
      state.sepetData.urunler.forEach((u) => pool.push({ a: u.a, m: "43 Market", f: u.min, src: "market" }));
    }
    if (state.indeksData) {
      state.indeksData.kayitlar.forEach((k) => pool.push({ a: k.a, m: k.m, f: k.f, src: "shop" }));
    }
    state.alarms.forEach((al) => {
      const kw = fold(al.word);
      for (let i = 0; i < pool.length; i++) {
        const it = pool[i];
        if (al.max && it.f > al.max) continue;
        if (fold(it.a).includes(kw)) {
          matches.push(it);
          if (matches.length >= 20) return;
        }
      }
    });
    $("al-match-h").textContent = t("alMatchH", { n: matches.length });
    matchBox.innerHTML = matches.length
      ? matches.map((m) => `
          <div class="item-row">
            <div class="item-meta"><strong>${esc(m.a)}</strong><small>${esc(m.m)}</small></div>
            <b style="font-variant-numeric:tabular-nums;white-space:nowrap">${esc(fmtRsd(m.f))}</b>
          </div>`).join("")
      : `<p class="sub" style="margin:0">${esc(t("alNoMatch"))}</p>`;
  };

  const applyLang = (lang) => {
    state.lang = ["sr", "en", "tr", "ru"].includes(lang) ? lang : "sr";
    document.documentElement.lang = state.lang;
    document.title = `Popustomat — ${t("bkH")}`;
    document.querySelectorAll("[data-lang]").forEach((b) => {
      b.setAttribute("aria-pressed", b.dataset.lang === state.lang ? "true" : "false");
    });
    $("hdr-title").textContent = t("hdr");
    $("back-mkt").textContent = t("back");
    $("tab-basket").textContent = t("tBasket");
    $("tab-barcode").textContent = t("tBarcode");
    $("tab-check").textContent = t("tCheck");
    $("tab-alarm").textContent = t("tAlarm");
    $("bk-h").textContent = t("bkH");
    $("bk-sub").textContent = t("bkSub");
    $("bk-search").placeholder = t("bkSearchPh");
    $("bk-preset").textContent = t("bkPreset");
    $("bk-clear").textContent = t("bkClear");
    $("bk-rank-h").textContent = t("bkRankH");
    $("bk-disc").textContent = t("bkDisc");
    $("bc-h").textContent = t("bcH");
    $("bc-sub").textContent = t("bcSub");
    $("bc-input").placeholder = t("bcPh");
    $("bc-lookup").textContent = t("bcGo");
    $("bc-cam-btn").textContent = t("bcCam");
    $("ck-h").textContent = t("ckH");
    $("ck-sub").textContent = t("ckSub");
    $("ck-input").placeholder = t("ckPh");
    $("ck-go").textContent = t("ckGo");
    $("al-h").textContent = t("alH");
    $("al-sub").textContent = t("alSub");
    $("al-word").placeholder = t("alWordPh");
    $("al-max").placeholder = t("alMaxPh");
    $("al-add").textContent = t("alAdd");
    const fn = $("foot-note");
    if (fn) {
      fn.innerHTML = `${esc(t("foot"))} <a href="../uporedi/index.html">${esc(t("cmpLink"))}</a>`;
    }
    renderLoc();
    renderBasket();
    renderAlarms();
  };

  const switchTab = (tab) => {
    if (tab !== "barcode") stopCamera();
    state.tab = tab;
    document.querySelectorAll("[data-tab]").forEach((b) => {
      b.setAttribute("aria-selected", b.dataset.tab === tab ? "true" : "false");
    });
    ["basket", "barcode", "check", "alarm"].forEach((k) => {
      $("panel-" + k).hidden = k !== tab;
    });
  };

  const bind = () => {
    document.querySelectorAll("[data-lang]").forEach((b) => {
      b.addEventListener("click", () => {
        try { localStorage.setItem("popustomat_dil", b.dataset.lang); } catch (_) {}
        applyLang(b.dataset.lang);
      });
    });
    document.querySelectorAll("[data-tab]").forEach((b) => {
      b.addEventListener("click", () => switchTab(b.dataset.tab));
    });
    $("gps-btn").addEventListener("click", () => {
      if (!navigator.geolocation) {
        state.userLoc = { mode: "denied" };
        renderLoc();
        return;
      }
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          state.userLoc = { lat: pos.coords.latitude, lon: pos.coords.longitude, mode: "gps" };
          computeNearest();
          renderLoc();
          renderBasket();
          if ($("bc-input").value) lookupEan($("bc-input").value);
        },
        () => {
          state.userLoc = { mode: "denied" };
          renderLoc();
        },
        { enableHighAccuracy: false, timeout: 6000, maximumAge: 300000 }
      );
    });
    $("city-sel").addEventListener("change", (e) => {
      const id = e.target.value;
      if (!id || !state.subeData) { state.userLoc = null; state.nearestCache = {}; renderLoc(); renderBasket(); return; }
      const c = (state.subeData.sehirler || []).find((x) => x.id === id);
      if (c) {
        state.userLoc = { lat: c.lat, lon: c.lon, mode: "city", cityName: c.ad };
        try { localStorage.setItem(CITY_STORAGE_NAME, id); } catch (_) {}
        computeNearest();
        renderLoc();
        renderBasket();
        if ($("bc-input").value) lookupEan($("bc-input").value);
      }
    });
    $("bk-search").addEventListener("input", renderBasketSearch);
    $("bk-preset").addEventListener("click", () => {
      if (!state.sepetData) return;
      state.basket = {};
      state.sepetData.urunler.slice(0, 12).forEach((u) => { state.basket[u.e] = 1; });
      saveBasket();
      renderBasket();
    });
    $("bk-clear").addEventListener("click", () => {
      state.basket = {};
      saveBasket();
      renderBasket();
    });
    $("bc-lookup").addEventListener("click", () => lookupEan($("bc-input").value));
    $("bc-input").addEventListener("keydown", (e) => { if (e.key === "Enter") lookupEan($("bc-input").value); });
    $("bc-cam-btn").addEventListener("click", startCamera);
    $("bc-cam-stop").addEventListener("click", stopCamera);
    $("ck-go").addEventListener("click", () => renderCheck($("ck-input").value));
    $("ck-input").addEventListener("keydown", (e) => { if (e.key === "Enter") renderCheck($("ck-input").value); });
    $("al-add").addEventListener("click", () => {
      const w = ($("al-word").value || "").trim();
      if (w.length < 2) { $("al-word").focus(); $("al-word").placeholder = t("alNeedWord"); return; }
      const mx = Number($("al-max").value);
      state.alarms.unshift({
        word: w.slice(0, 80),
        max: Number.isFinite(mx) && mx > 0 ? mx : null,
        ch: $("al-ch").value || "telegram",
      });
      state.alarms = state.alarms.slice(0, 50);
      saveAlarms();
      $("al-word").value = "";
      $("al-max").value = "";
      renderAlarms();
    });
  };

  const init = async () => {
    let savedLang = "sr";
    try { savedLang = localStorage.getItem("popustomat_dil") || "sr"; } catch (_) {}
    state.basket = loadBasket();
    state.alarms = loadAlarms();
    bind();
    applyLang(savedLang);

    const [sepetRes, subeRes, idxRes] = await Promise.allSettled([
      fetch("./sepet.json").then((r) => r.ok ? r.json() : null),
      fetch("./subeler_rs.json").then((r) => r.ok ? r.json() : null),
      fetch("../indirim_kontrol_indeks.json").then((r) => r.ok ? r.json() : null),
    ]);
    state.sepetData = sepetRes.status === "fulfilled" ? sepetRes.value : null;
    state.subeData = subeRes.status === "fulfilled" ? subeRes.value : null;
    state.indeksData = idxRes.status === "fulfilled" ? idxRes.value : null;

    if (state.subeData) {
      let savedCity = "";
      try { savedCity = localStorage.getItem(CITY_STORAGE_NAME) || ""; } catch (_) {}
      renderLoc();
      if (savedCity) {
        const c = (state.subeData.sehirler || []).find((x) => x.id === savedCity);
        if (c) {
          $("city-sel").value = savedCity;
          state.userLoc = { lat: c.lat, lon: c.lon, mode: "city", cityName: c.ad };
          computeNearest();
        }
      }
    }
    if (state.indeksData && $("ck-samples")) {
      const sReal = state.indeksData.kayitlar.find((k) => k.d === "gercek_indirim");
      const sUnv = state.indeksData.kayitlar.find((k) => k.d === "dogrulanmadi");
      [sReal, sUnv].filter(Boolean).forEach((s) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "btn btn-ghost btn-sm";
        btn.textContent = s.m + ": " + s.a.slice(0, 22) + "…";
        btn.addEventListener("click", () => {
          $("ck-input").value = s.u;
          renderCheck(s.u);
        });
        $("ck-samples").appendChild(btn);
      });
    }
    renderLoc();
    renderBasket();
    renderAlarms();
    if (location.hash === "#barcode") switchTab("barcode");
    else if (location.hash === "#check") switchTab("check");
    else if (location.hash === "#alarm") switchTab("alarm");
  };

  init();
})();
