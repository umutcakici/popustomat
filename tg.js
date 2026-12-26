/* Popustomat · Telegram Mini App köprüsü (miniapp.py'den üretilir). Telegram dışında hiçbir şey yapmaz. */
(function () {
  var BOT = "Popustomat_bot";
  var ss = null;
  try { ss = window.sessionStorage; } catch (e) {}
  function hashParams() {
    var h = (location.hash || "").slice(1);
    if (h.indexOf("tgWebApp") < 0) return null;
    var o = {};
    h.split("&").forEach(function (p) {
      var i = p.indexOf("=");
      if (i < 0) return;
      try { o[decodeURIComponent(p.slice(0, i))] = decodeURIComponent(p.slice(i + 1)); } catch (e) {}
    });
    return (o.tgWebAppData || o.tgWebAppPlatform || o.tgWebAppVersion) ? o : null;
  }
  var ip = hashParams();
  if (ip && ss) {
    try {
      ss.setItem("__telegram__initParams", JSON.stringify(ip));  /* resmi betik sayfa değişince buradan okur */
      ss.setItem("popustomat_tg", "1");
    } catch (e) {}
  }
  var tg = !!ip;
  try { tg = tg || (ss && ss.getItem("popustomat_tg") === "1"); } catch (e) {}
  window.POP_TG = !!tg;
  if (!tg) return;
  var root = document.documentElement;
  root.classList.add("tg");

  /* startapp → ürün sayfası (sorgu parametresi oturumda da çalışır; hash yoksa da initDataUnsafe yedektir) */
  /* Telegram startapp değerini ?tgWebAppStartParam= ve initData start_param olarak verir (hash de yedek okunur) */
  var kok = /^\/(?:[A-Za-z0-9_-]+\/)*(?:index\.html)?$/.test(location.pathname) ? location.pathname.replace(/index\.html$/, "") : "";
  function urunYolu(deger) {
    var m = /^([a-z]{2})_([A-Za-z0-9_-]{1,61})$/.exec(String(deger || ""));
    return (m && kok) ? (location.origin + kok + "p/" + m[1] + "/" + m[2] + ".html?k=tg_app") : "";
  }
  var sp = "";
  try { sp = new URLSearchParams(location.search).get("tgWebAppStartParam") || ""; } catch (e) {}
  if (!sp && ip) {
    sp = ip.tgWebAppStartParam || "";
    if (!sp && ip.tgWebAppData) { try { sp = new URLSearchParams(ip.tgWebAppData).get("start_param") || ""; } catch (e) {} }
  }
  var hedef = urunYolu(sp);
  if (hedef) {
    location.replace(hedef);
    return;
  }

  /* Telegram kendi tema renkleriyle Popustomat sarı-siyah temasını ezmez (DESIGN.md §1). */

  var st = document.createElement("style");
  st.textContent = "html.tg .tabbar{padding-bottom:calc(6px + max(env(safe-area-inset-bottom),var(--tg-safe-area-inset-bottom,0px)))}"
    + "html.tg.tg-mb #buy-btn,html.tg.tg-bb .cta-sec,html.tg.tg-bb header .back{display:none}";
  (document.head || root).appendChild(st);

  var ETK = {
    ru: ["Поделиться", "Купить в магазине"], sr: ["Podeli", "Kupi u prodavnici"], hr: ["Podijeli", "Kupi u trgovini"],
    bs: ["Podijeli", "Kupi u prodavnici"], me: ["Podijeli", "Kupi u prodavnici"], sl: ["Deli", "Kupi v trgovini"],
    mk: ["Сподели", "Купи во продавница"], tr: ["Paylaş", "Mağazada al"], en: ["Share", "Buy in store"]
  };
  function etk(i) {
    var l = (root.getAttribute("lang") || "ru").toLowerCase().split("-")[0];
    return (ETK[l] || ETK.en)[i];
  }
  function iz(ad, ek) { try { if (window.popTrack) window.popTrack(ad, ek || {}); } catch (e) {} }

  function kur() {
    var W = window.Telegram && window.Telegram.WebApp;
    if (!W) return;
    var ver = function (v) { try { return W.isVersionAtLeast(v); } catch (e) { return false; } };
    try { W.ready(); W.expand(); } catch (e) {}
    function renkler() {
      var c = getComputedStyle(root).getPropertyValue("--bg").trim();
      if (/^#[0-9a-fA-F]{6}$/.test(c)) {
        try { if (ver("6.1")) W.setBackgroundColor(c); } catch (e) {}
        try { if (ver("6.9")) W.setHeaderColor(c); } catch (e) {}  /* #RRGGBB başlık rengi 6.9+ */
        try { if (ver("7.10")) W.setBottomBarColor(c); } catch (e) {}
      }
    }
    window.popTgSyncTheme = renkler;
    function titre(tur, tip) {
      if (!ver("6.1") || !W.HapticFeedback) return;
      try {
        if (tur === "select") W.HapticFeedback.selectionChanged();
        else if (tur === "notify") W.HapticFeedback.notificationOccurred(tip || "success");
        else W.HapticFeedback.impactOccurred(tip || "light");
      } catch (e) {}
    }
    window.popTgHaptic = titre;
    renkler();
    try { W.onEvent("themeChanged", renkler); } catch (e) {}

    /* dış linkler Telegram'ın tarayıcısında, t.me linkleri Telegram'ın kendisinde açılır */
    document.addEventListener("click", function (e) {
      var a = e.target && e.target.closest ? e.target.closest("a[href]") : null;
      if (!a || e.defaultPrevented) return;
      var u;
      try { u = new URL(a.href, location.href); } catch (x) { return; }
      if (u.origin === location.origin || !/^https?:$/.test(u.protocol)) return;
      e.preventDefault();
      if (u.hostname === "t.me") { try { W.openTelegramLink(u.href); } catch (x) { location.href = u.href; } }
      else { try { W.openLink(u.href); } catch (x) { location.href = u.href; } }
    });

    var PAGE = window.POP_PAGE;
    var wh = (!PAGE) ? urunYolu(W.initDataUnsafe && W.initDataUnsafe.start_param) : "";
    if (wh) {
      location.replace(wh);
      return;
    }
    /* yerel alt düğmeler sayfa değişiminde kalabilir: önce hepsini kapat, yalnız ürün sayfası yeniden açar */
    try { W.MainButton.hide(); } catch (e) {}
    try { if (W.SecondaryButton) W.SecondaryButton.hide(); } catch (e) {}
    if (PAGE) {
      /* ürün sayfası: Telegram geri düğmesi */
      if (ver("6.1")) {
        W.BackButton.show();
        root.classList.add("tg-bb");  /* sayfadaki ‹ yerine Telegram'ın geri düğmesi */
        W.BackButton.onClick(function () {
          try { W.MainButton.hide(); if (W.SecondaryButton) W.SecondaryButton.hide(); } catch (e) {}  /* ana sayfaya taşınmasın */
          var geldi = false;
          try { geldi = document.referrer && new URL(document.referrer).origin === location.origin && history.length > 1; } catch (e) {}
          if (geldi) history.back();
          else location.href = "../../#" + (PAGE.ulke || "ru");
        });
      }
      var buy = document.getElementById("buy-btn");
      if (buy && !PAGE.bitti && buy.href) {
        W.MainButton.setParams({ text: etk(1), color: "#ffd400", text_color: "#111111", is_visible: true, is_active: true });
        root.classList.add("tg-mb");
        W.MainButton.onClick(function () {
          titre("impact", "medium");
          try { buy.dispatchEvent(new Event("click")); } catch (e) {}  /* sayaç + analitik; gezinme yok */
          try { W.openLink(buy.href); } catch (e) { location.href = buy.href; }
        });
      }
      if (ver("7.10") && W.SecondaryButton) {
        W.SecondaryButton.setParams({ text: "📤 " + etk(0), is_visible: true, position: "bottom" });
        W.SecondaryButton.onClick(function () {
          titre("impact", "light");
          var kim = String(location.pathname.split("/").pop() || "").replace(/\.html$/, "");
          var ulke = PAGE.ulke || "ru";
          var link = (BOT && kim && (ulke + "_" + kim).length <= 64)
            ? "https://t.me/" + BOT + "?startapp=" + ulke + "_" + kim
            : location.origin + location.pathname;
          var baslik = (document.querySelector("h1") || {}).textContent || "Popustomat";
          var fiyat = (document.querySelector(".price b") || {}).textContent || "";
          var metin = baslik.trim().slice(0, 120) + (fiyat ? " — " + fiyat.trim() : "");
          iz("share", { yuzey: "tg_app", urun_id: PAGE.id || "", ulke: ulke });
          var pay = "https://t.me/share/url?url=" + encodeURIComponent(link) + "&text=" + encodeURIComponent(metin);
          try { W.openTelegramLink(pay); } catch (e) { location.href = pay; }
        });
      }
    } else {
      try { if (ver("6.1")) W.BackButton.hide(); } catch (e) {}
    }
    /* ana ekrana ekle (Bot API 8.0+); vitrindeki "Uygulama" sekmesi bunu çağırır */
    window.popTgHome = function () {
      if (!ver("8.0") || !W.addToHomeScreen) return false;
      try { W.addToHomeScreen(); iz("pwa_install", { yuzey: "tg_app" }); return true; } catch (e) { return false; }
    };
  }
  var s = document.createElement("script");
  s.src = "https://telegram.org/js/telegram-web-app.js";
  s.async = true;
  s.onload = function () {  /* POP_PAGE sayfa sonunda tanımlanır: DOM hazır olunca kur */
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", kur);
    else kur();
  };
  (document.head || root).appendChild(s);
})();
