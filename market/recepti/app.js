/* Popustomat Kuhinja (/market/recepti/)
 * Two-tab editorial recipe blog: Domaći klasici (38) + Balkan na akciji (6).
 * Syncs with Popustomat Market: popustomat_basket_v1, popustomat_dil, popustomat_kuhinja_theme.
 */
(() => {
  'use strict';

  const DATA_URL = '../recepti.json';
  const I18N_URL = './i18n_4dil.json';
  const BASKET_STORAGE_NAME = 'popustomat_basket_v1';
  const THEME_STORAGE_NAME = 'popustomat_gorunum';
  const LEGACY_THEME_STORAGE_NAME = 'popustomat_kuhinja_theme';
  const LANG_STORAGE_NAME = 'popustomat_dil';
  const SITE_ORIGIN = 'https://popustomat.com/market/recepti/';

  const SUPPORTED_LANGS = ['sr', 'en', 'tr', 'ru'];
  const BRAND_NAME = {
    sr: 'Popustomat Kuhinja',
    en: 'Popustomat Kitchen',
    tr: 'Popustomat Mutfak',
    ru: 'Popustomat Кухня',
  };
  const LOCALE_MAP = { sr: 'sr-RS', en: 'en-US', tr: 'tr-TR', ru: 'ru-RU' };
  const MIN_UNIT = { sr: 'min', en: 'min', tr: 'dk', ru: 'мин' };
  const POR_SHORT = { sr: 'por.', en: 'serv.', tr: 'por.', ru: 'порц.' };
  const UNIT_MAP = {
    sr: { g: 'g', kg: 'kg', ml: 'ml', l: 'l', kom: 'kom', lista: 'lista', 'čena': 'čena', kesica: 'kesica', konzerve: 'konzerve', 'kašike': 'kašike', 'kašičica': 'kašičica', 'kašičice': 'kašičice', 'kašika': 'kašika', 'prstohvat': 'prstohvat', 'puna kašika': 'puna kašika', 'pune kašike': 'pune kašike' },
    en: { g: 'g', kg: 'kg', ml: 'ml', l: 'L', kom: 'pcs', lista: 'leaves', 'čena': 'cloves', kesica: 'pkt', konzerve: 'cans', 'kašike': 'tbsp', 'kašičica': 'tsp', 'kašičice': 'tsp', 'kašika': 'tbsp', 'prstohvat': 'pinch', 'puna kašika': 'heaped tbsp', 'pune kašike': 'heaped tbsp' },
    tr: { g: 'g', kg: 'kg', ml: 'ml', l: 'L', kom: 'adet', lista: 'yaprak', 'čena': 'diş', kesica: 'paket', konzerve: 'kutu', 'kašike': 'yemek kaşığı', 'kašičica': 'çay kaşığı', 'kašičice': 'çay kaşığı', 'kašika': 'yemek kaşığı', 'prstohvat': 'tutam', 'puna kašika': 'tepeleme yk', 'pune kašike': 'tepeleme yk' },
    ru: { g: 'г', kg: 'кг', ml: 'мл', l: 'л', kom: 'шт.', lista: 'лист.', 'čena': 'зубч.', kesica: 'пак.', konzerve: 'банки', 'kašike': 'ст. л.', 'kašičica': 'ч. л.', 'kašičice': 'ч. л.', 'kašika': 'ст. л.', 'prstohvat': 'щепотка', 'puna kašika': 'ст. л. с горкой', 'pune kašike': 'ст. л. с горкой' },
  };

  const IC = {
    back: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 12H5M12 19l-7-7 7-7"/></svg>',
    search: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/></svg>',
    bag: '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 8h12l1 12H5L6 8z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/></svg>',
    print: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9V3h12v6M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="7"/></svg>',
    chev: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>',
  };

  let DATA = null;
  let I18N = null;
  let BY_SLUG = {};
  let TOP5 = [];
  let SPOTLIGHT = [];
  let BALKAN = { lead_slug: '', ticker: [], tarifler: [] };
  let BALKAN_BY_SLUG = {};

  const state = {
    lang: 'sr',
    view: 'home',
    slug: 'sarma',
    filter: 'all',
    sort: 'cheapest',
    query: '',
    showAll: false,
    balkanSlug: 'sinjski-arambasici',
    balkanCountry: 'all',
    balkanSort: 'savings',
    balkanQuery: '',
    portions: null,
    checked: new Set(),
  };

  function langPack() {
    if (!I18N) return { ui: {}, classic: {}, balkan: {}, ticker: [] };
    return I18N[state.lang] || I18N.sr;
  }

  function t(key, vars) {
    const ui = langPack().ui || {};
    const fallbackUi = (I18N && I18N.sr && I18N.sr.ui) || {};
    let val = ui[key] !== undefined ? ui[key] : (fallbackUi[key] !== undefined ? fallbackUi[key] : key);
    if (typeof val === 'string' && vars) {
      Object.entries(vars).forEach(([k, v]) => {
        val = val.replaceAll('{' + k + '}', String(v));
      });
    }
    return val;
  }

  function catLabel(cat) {
    const map = (langPack().ui && langPack().ui.cat) || (I18N && I18N.sr.ui.cat) || {};
    return map[cat] || cat;
  }

  function diffLabel(d) {
    const map = (langPack().ui && langPack().ui.diff) || (I18N && I18N.sr.ui.diff) || {};
    return map[d] || d;
  }

  function countryLabel(c) {
    const map = (langPack().ui && langPack().ui.countries) || (I18N && I18N.sr.ui.countries) || {};
    return map[c] || c;
  }

  function promoCountWord(n) {
    if (n === 1) return t('balkan_promo_cnt_1');
    if (n >= 2 && n <= 4) return t('balkan_promo_cnt_few');
    return t('balkan_promo_cnt_many');
  }

  function fmtRsd(v) {
    return Number(v || 0).toLocaleString(LOCALE_MAP[state.lang] || 'sr-RS', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }) + ' RSD';
  }

  function fmtNum(v) {
    return Number(v || 0).toLocaleString(LOCALE_MAP[state.lang] || 'sr-RS', {
      minimumFractionDigits: 0,
      maximumFractionDigits: 1,
    });
  }

  function fmtDate(iso) {
    const p = String(iso || '').split('-');
    if (p.length !== 3) return iso;
    const d = parseInt(p[2], 10);
    const mi = parseInt(p[1], 10) - 1;
    const y = p[0];
    const months = {
      sr: ['januar', 'februar', 'mart', 'april', 'maj', 'jun', 'jul', 'avgust', 'septembar', 'oktobar', 'novembar', 'decembar'],
      en: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
      tr: ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'],
      ru: ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'],
    }[state.lang] || [];
    const mn = months[mi] || p[1];
    if (state.lang === 'en') return `${mn} ${d}, ${y}`;
    if (state.lang === 'tr') return `${d} ${mn} ${y}`;
    if (state.lang === 'ru') return `${d} ${mn} ${y} г.`;
    return `${d}. ${mn} ${y}.`;
  }

  function locUnitText(txt) {
    if (state.lang === 'sr') return String(txt || '');
    const u = UNIT_MAP[state.lang] || UNIT_MAP.sr;
    let out = String(txt || '');
    const keys = Object.keys(u).sort((a, b) => b.length - a.length);
    keys.forEach((k) => {
      const re = new RegExp(`(^|[\\s0-9.,–-])${k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?=$|[\\s.,)])`, 'gi');
      out = out.replace(re, (_, pre) => pre + u[k]);
    });
    return out;
  }

  function esc(s) {
    return String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  function locClassic(r) {
    if (!r || state.lang === 'sr') return r;
    const tr = (langPack().classic || {})[r.slug];
    if (!tr) return r;
    return {
      ...r,
      naziv: tr.naziv || r.naziv,
      kratak_opis: tr.kratak_opis || r.kratak_opis,
      editorial: { ...(r.editorial || {}), ...(tr.editorial || {}) },
      koraci: tr.koraci || r.koraci,
      savet: tr.savet || r.savet,
      photo: {
        ...r.photo,
        alt: tr.photo_alt || r.photo.alt,
        caption: tr.photo_caption || r.photo.caption,
        prep_caption: tr.prep_caption || r.photo.prep_caption,
      },
      sastojci: (r.sastojci || []).map((s, i) => ({
        ...s,
        naziv: (tr.sastojci_nazivi && tr.sastojci_nazivi[i]) || s.naziv,
      })),
    };
  }

  function locBalkan(r) {
    if (!r || state.lang === 'sr') return r;
    const tr = (langPack().balkan || {})[r.slug];
    if (!tr) return r;
    const locIngs = (r.sastojci || []).map((s, i) => ({
      ...s,
      naziv: (tr.sastojci_nazivi && tr.sastojci_nazivi[i]) || s.naziv,
    }));
    const locLanci = (r.akcija_lanci || []).map((c) => ({
      ...c,
      primeri: (c.primeri_meta && c.primeri_meta.length)
        ? c.primeri_meta.map((m) => `${(locIngs[m.idx] && locIngs[m.idx].naziv) || ''} (-${m.pct}%)`)
        : c.primeri,
    }));
    return {
      ...r,
      naziv: tr.naziv || r.naziv,
      zemlja_label: tr.zemlja_label || r.zemlja_label,
      regija: tr.regija || r.regija,
      kratak_opis: tr.kratak_opis || r.kratak_opis,
      razlika_od_klasika: tr.razlika_od_klasika || r.razlika_od_klasika,
      editorial: { ...(r.editorial || {}), ...(tr.editorial || {}) },
      koraci: tr.koraci || r.koraci,
      savet: tr.savet || r.savet,
      photo: {
        ...r.photo,
        alt: tr.photo_alt || r.photo.alt,
        caption: tr.photo_caption || r.photo.caption,
      },
      sastojci: locIngs,
      akcija_lanci: locLanci,
    };
  }

  function locTicker() {
    const lt = langPack().ticker || [];
    const byKey = Object.fromEntries(lt.map((x) => [x.key, x]));
    return (BALKAN.ticker || []).map((d) => {
      const tr = byKey[d.key];
      return tr ? { ...d, naziv: tr.naziv, dish_note: tr.dish_note } : d;
    });
  }

  // Real Popustomat Market basket (popustomat_basket_v1: { [ean]: qty })
  function safeEan(raw) {
    const s = String(raw || '').trim();
    return /^\d{8,14}$/.test(s) ? s : '';
  }

  function safeQty(raw) {
    const n = Math.floor(Number(raw));
    if (!Number.isFinite(n) || n < 1) return 1;
    return Math.min(99, n);
  }

  function getBasket() {
    try {
      const raw = JSON.parse(localStorage.getItem(BASKET_STORAGE_NAME) || '{}');
      const out = {};
      if (raw && typeof raw === 'object' && !Array.isArray(raw)) {
        Object.keys(raw).forEach((k) => {
          const ean = safeEan(k);
          const q = Math.floor(Number(raw[k]));
          if (ean && Number.isFinite(q) && q >= 1 && q <= 99) out[ean] = q;
        });
      }
      return out;
    } catch (_) {
      return {};
    }
  }

  function saveBasket(obj) {
    try {
      localStorage.setItem(BASKET_STORAGE_NAME, JSON.stringify(obj));
    } catch (_) {}
  }

  function basketTotalCount(basket) {
    return Object.keys(basket).reduce((acc, k) => acc + basket[k], 0);
  }

  function updateBasketBadge() {
    const cnt = basketTotalCount(getBasket());
    document.querySelectorAll('[data-basket-count]').forEach((el) => {
      el.textContent = cnt > 0 ? `(${cnt})` : '';
    });
  }

  function addIngredientsToBasket(recipe, ratio) {
    const basket = getBasket();
    const mult = Number.isFinite(ratio) && ratio > 0 ? ratio : 1;
    let added = 0;
    (recipe.sastojci || []).forEach((s) => {
      const ean = safeEan(s.ean);
      if (!ean) return;
      if (!basket[ean]) {
        const basePacks = safeQty(s.kolicina_u_korpi || 1);
        const scaledPacks = Math.max(1, Math.min(9, Math.ceil(basePacks * mult)));
        basket[ean] = scaledPacks;
        added += 1;
      }
    });
    if (added > 0) {
      saveBasket(basket);
      updateBasketBadge();
      showToast(t('toast_added', { n: added, name: recipe.naziv }));
    } else {
      showToast(t('toast_already', { name: recipe.naziv }));
    }
  }

  function applyTheme(tVal) {
    const valid = ['light', 'dark', 'contrast'].includes(tVal) ? tVal : 'light';
    document.documentElement.setAttribute('data-theme', valid);
    const cs = document.querySelector('meta[name="color-scheme"]');
    if (cs) cs.setAttribute('content', valid === 'dark' ? 'dark' : 'light');
    const mt = document.getElementById('meta-theme-color');
    if (mt) mt.setAttribute('content', valid === 'dark' ? '#111214' : (valid === 'contrast' ? '#FFFFFF' : '#F3F1EB'));
    try {
      localStorage.setItem(THEME_STORAGE_NAME, valid);
      localStorage.setItem('popustomat_daha_net', valid === 'contrast' ? '1' : '0');
      localStorage.removeItem(LEGACY_THEME_STORAGE_NAME);
    } catch (_) {}
    document.querySelectorAll('[data-set-theme]').forEach((btn) => {
      const active = btn.getAttribute('data-set-theme') === valid;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', String(active));
    });
  }

  function syncStaticText() {
    const bName = BRAND_NAME[state.lang] || BRAND_NAME.sr;
    document.documentElement.lang = state.lang;
    const set = (id, text) => {
      const el = document.getElementById(id);
      if (el) el.textContent = text;
    };
    set('skip-link-el', t('skip'));
    set('brand-name-el', bName);
    set('brand-sub-el', t('brand_sub'));
    set('market-link-el', '← ' + t('nav_market'));
    set('basket-label-el', t('nav_basket'));
    set('tab-classic-lbl', t('tab_classic'));
    set('tab-balkan-lbl', t('tab_balkan'));
    if (DATA) {
      set('tab-classic-cnt', String((DATA.tarifler || []).length));
      set('tab-balkan-cnt', String((BALKAN.tarifler || []).length));
    }
    set('footer-credit-el', t('footer_credit'));
    const tl = document.querySelector('[data-set-theme="light"]');
    if (tl) tl.textContent = t('theme_light');
    const td = document.querySelector('[data-set-theme="dark"]');
    if (td) td.textContent = t('theme_dark');
    const tcon = document.querySelector('[data-set-theme="contrast"]');
    if (tcon) tcon.textContent = t('theme_contrast');
    document.querySelectorAll('[data-set-lang]').forEach((btn) => {
      const active = btn.getAttribute('data-set-lang') === state.lang;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', String(active));
    });
    const sel = document.getElementById('lang-select-mobile');
    if (sel) sel.value = state.lang;
  }

  function applyLang(l, rerender) {
    const valid = SUPPORTED_LANGS.includes(l) ? l : 'sr';
    state.lang = valid;
    try { localStorage.setItem(LANG_STORAGE_NAME, valid); } catch (_) {}
    syncStaticText();
    if (rerender && DATA) render();
  }

  function parseRouteFromLocation() {
    const params = new URLSearchParams(location.search || '');
    const hash = (location.hash || '').replace(/^#/, '');
    const qView = params.get('view');
    const qSlug = params.get('slug');
    if (qView === 'balkan-article' && qSlug && BALKAN_BY_SLUG[qSlug]) {
      state.view = 'balkan-article';
      state.balkanSlug = qSlug;
      state.portions = BALKAN_BY_SLUG[qSlug].porcija;
    } else if (qView === 'balkan' || hash === 'balkan') {
      state.view = 'balkan';
    } else if (hash.startsWith('balkan/') && BALKAN_BY_SLUG[hash.slice(7)]) {
      state.view = 'balkan-article';
      state.balkanSlug = hash.slice(7);
      state.portions = BALKAN_BY_SLUG[state.balkanSlug].porcija;
    } else if (qView === 'article' && qSlug && BY_SLUG[qSlug]) {
      state.view = 'article';
      state.slug = qSlug;
      state.portions = BY_SLUG[qSlug].porcija;
    } else if (hash.startsWith('recept/') && BY_SLUG[hash.slice(7)]) {
      state.view = 'article';
      state.slug = hash.slice(7);
      state.portions = BY_SLUG[state.slug].porcija;
    } else {
      state.view = 'home';
    }
  }

  function readInitialRoute() {
    parseRouteFromLocation();
    const params = new URLSearchParams(location.search || '');
    const qLang = (params.get('lang') || '').toLowerCase();
    const savedLang = (() => { try { return (localStorage.getItem(LANG_STORAGE_NAME) || '').toLowerCase(); } catch (_) { return ''; } })();
    applyLang(SUPPORTED_LANGS.includes(qLang) ? qLang : (SUPPORTED_LANGS.includes(savedLang) ? savedLang : 'sr'), false);

    const qTheme = (params.get('theme') || '').toLowerCase();
    const savedTheme = (() => {
      try {
        let m = localStorage.getItem(THEME_STORAGE_NAME) || '';
        const legacy = localStorage.getItem(LEGACY_THEME_STORAGE_NAME) || '';
        if (!m && legacy) {
          m = legacy;
          localStorage.setItem(THEME_STORAGE_NAME, legacy);
          localStorage.removeItem(LEGACY_THEME_STORAGE_NAME);
        }
        if (m === 'dark' || m === 'crna' || m === 'grafit') return 'dark';
        if (m === 'contrast' || localStorage.getItem('popustomat_daha_net') === '1') return 'contrast';
        return m ? 'light' : '';
      } catch (_) { return ''; }
    })();
    applyTheme(qTheme || savedTheme || 'light');
  }

  function pushHash(hashStr) {
    if (history.pushState) {
      const base = location.pathname + location.search;
      if (location.hash !== hashStr) history.pushState(null, '', base + hashStr);
    } else {
      location.hash = hashStr;
    }
  }

  function scrollTopSmooth(instant) {
    const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, behavior: (instant || reduce) ? 'auto' : 'smooth' });
  }

  function openArticle(slug) {
    if (!BY_SLUG[slug]) return;
    state.view = 'article';
    state.slug = slug;
    state.portions = BY_SLUG[slug].porcija;
    state.checked = new Set();
    pushHash('#recept/' + slug);
    render();
    scrollTopSmooth(false);
    const h1 = document.querySelector('h1');
    if (h1) h1.focus({ preventScroll: true });
  }

  function openHome(anchorId) {
    state.view = 'home';
    pushHash('#blog');
    render();
    if (anchorId) {
      const target = document.getElementById(anchorId);
      const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (target) target.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
    } else {
      scrollTopSmooth(true);
    }
  }

  function openBalkan(anchorId) {
    state.view = 'balkan';
    pushHash('#balkan');
    render();
    if (anchorId) {
      const target = document.getElementById(anchorId);
      const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (target) target.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
    } else {
      scrollTopSmooth(true);
    }
  }

  function openBalkanArticle(slug) {
    if (!BALKAN_BY_SLUG[slug]) return;
    state.view = 'balkan-article';
    state.balkanSlug = slug;
    state.portions = BALKAN_BY_SLUG[slug].porcija;
    state.checked = new Set();
    pushHash('#balkan/' + slug);
    render();
    scrollTopSmooth(false);
    const h1 = document.querySelector('h1');
    if (h1) h1.focus({ preventScroll: true });
  }

  function syncTabChrome() {
    const isBalkan = state.view === 'balkan' || state.view === 'balkan-article';
    document.querySelectorAll('[data-section-tab]').forEach((a) => {
      const tab = a.getAttribute('data-section-tab');
      const active = (tab === 'balkan') === isBalkan;
      if (active) a.setAttribute('aria-current', 'page');
      else a.removeAttribute('aria-current');
    });
    const nav = document.getElementById('header-section-nav');
    if (nav) {
      if (isBalkan) {
        nav.innerHTML = `
          <a href="#balkan-specijal" class="nav-link" data-go-balkan data-anchor="balkan-specijal">${esc(t('nav_balkan_lead'))}</a>
          <a href="#tri-sarme" class="nav-link" data-go-balkan data-anchor="tri-sarme">${esc(t('nav_balkan_trio'))}</a>
          <a href="#balkan-recepti" class="nav-link" data-go-balkan data-anchor="balkan-recepti">${esc(t('nav_balkan_all'))}</a>
        `;
        nav.querySelectorAll('[data-go-balkan]').forEach((el) => {
          el.addEventListener('click', (e) => { e.preventDefault(); openBalkan(el.getAttribute('data-anchor') || ''); });
        });
      } else {
        nav.innerHTML = `
          <a href="#prica-nedelje" class="nav-link" data-go-home data-anchor="prica-nedelje">${esc(t('nav_story'))}</a>
          <a href="#najjeftinijih-5" class="nav-link" data-go-home data-anchor="najjeftinijih-5">${esc(t('nav_top5'))}</a>
          <a href="#svi-recepti" class="nav-link" data-go-home data-anchor="svi-recepti">${esc(t('nav_all'))}</a>
        `;
        nav.querySelectorAll('[data-go-home]').forEach((el) => {
          el.addEventListener('click', (e) => { e.preventDefault(); openHome(el.getAttribute('data-anchor') || ''); });
        });
      }
    }
  }

  function getFiltered() {
    const q = state.query.trim().toLowerCase();
    const list = (DATA.tarifler || []).map(locClassic).filter((r) => {
      if (state.filter === 'under500' && !r.do_500_rsd) return false;
      if (state.filter === 'under30' && !r.do_30_min) return false;
      if (state.filter === 'posno' && !r.posno) return false;
      if (state.filter === 'family' && !r.porodicni) return false;
      if (q) {
        const orig = BY_SLUG[r.slug] || r;
        const hay = (r.naziv + ' ' + r.kratak_opis + ' ' + orig.naziv + ' ' + r.sastojci.map((s) => s.naziv).join(' ')).toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
    if (state.sort === 'savings') list.sort((a, b) => b.usteda_max - a.usteda_max);
    else if (state.sort === 'fastest') list.sort((a, b) => a.vreme_min - b.vreme_min);
    else list.sort((a, b) => a.cena_ukupno_min - b.cena_ukupno_min);
    return list;
  }

  let toastTimer;
  function showToast(msg) {
    const el = document.getElementById('toast-live');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 3600);
  }

  function absPhotoUrl(rel) {
    if (!rel) return 'https://popustomat.com/og.png';
    if (/^https?:\/\//i.test(rel)) return rel;
    return SITE_ORIGIN + rel.replace(/^\.?\//, '');
  }

  function updateJsonLd(recipe, isBalkan) {
    const el = document.getElementById('ld-json');
    if (!el) return;
    const bName = BRAND_NAME[state.lang] || BRAND_NAME.sr;
    if (!recipe) {
      el.textContent = JSON.stringify({
        '@context': 'https://schema.org',
        '@type': 'Blog',
        name: bName,
        url: SITE_ORIGIN,
        inLanguage: state.lang,
        description: t('footer_credit'),
      });
      return;
    }
    const imgAbs = absPhotoUrl(recipe.photo && recipe.photo.src);
    const articleUrl = SITE_ORIGIN + (isBalkan ? '#balkan/' : '#recept/') + recipe.slug;
    el.textContent = JSON.stringify({
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: bName, item: SITE_ORIGIN },
            { '@type': 'ListItem', position: 2, name: recipe.naziv, item: articleUrl },
          ],
        },
        {
          '@type': 'Article',
          headline: recipe.editorial.headline,
          image: imgAbs,
          datePublished: DATA.kesit_tarihi,
          author: { '@type': 'Organization', name: recipe.editorial.author },
          inLanguage: state.lang,
        },
        {
          '@type': 'Recipe',
          name: recipe.naziv,
          image: imgAbs,
          description: recipe.kratak_opis,
          inLanguage: state.lang,
          recipeYield: recipe.porcija + ' ' + (POR_SHORT[state.lang] || 'por.'),
          prepTime: 'PT' + recipe.priprema_min + 'M',
          cookTime: 'PT' + recipe.kuvanje_min + 'M',
          totalTime: 'PT' + recipe.vreme_min + 'M',
          recipeIngredient: (recipe.sastojci || []).map((s) => locUnitText(s.kolicina_tekst) + ' ' + s.naziv),
          recipeInstructions: (recipe.koraci || []).map((st) => ({ '@type': 'HowToStep', text: st })),
          nutrition: {
            '@type': 'NutritionInformation',
            calories: recipe.besin_porcija.kcal + ' kcal',
            proteinContent: recipe.besin_porcija.protein_g + ' g',
            carbohydrateContent: recipe.besin_porcija.uh_g + ' g',
            fatContent: recipe.besin_porcija.mast_g + ' g',
          },
        },
      ],
    });
  }

  function getSimilar(recipe) {
    return (DATA.tarifler || [])
      .filter((r) => r.slug !== recipe.slug)
      .sort((a, b) => {
        const sa = ((a.photo && a.photo.own) ? -90 : 0) + (a.kategorija === recipe.kategorija ? -120 : 0) + (a.posno === recipe.posno ? -40 : 0) + Math.abs(a.cena_ukupno_min - recipe.cena_ukupno_min);
        const sb = ((b.photo && b.photo.own) ? -90 : 0) + (b.kategorija === recipe.kategorija ? -120 : 0) + (b.posno === recipe.posno ? -40 : 0) + Math.abs(b.cena_ukupno_min - recipe.cena_ukupno_min);
        return sa - sb;
      })
      .slice(0, 3)
      .map(locClassic);
  }

  function scaleQty(s, ratio) {
    if (ratio === 1) return locUnitText(s.kolicina_tekst);
    const scaled = Math.round(s.kolicina * ratio * 10) / 10;
    const u = UNIT_MAP[state.lang] || UNIT_MAP.sr;
    if (/^\d+\/\d+|^[a-zA-ZčćžšđČĆŽŠĐ]/.test(String(s.kolicina_tekst || '').trim())) {
      return fmtNum(scaled) + ' ' + (u[s.jedinica] || s.jedinica);
    }
    const unit = String(s.kolicina_tekst || '').replace(/^[\d.,\s]+/, '').trim() || s.jedinica;
    return fmtNum(scaled) + ' ' + locUnitText(unit);
  }

  function renderCard(r) {
    const top = (r.najjeftinija_3_lanca || [])[0];
    const minU = MIN_UNIT[state.lang] || 'min';
    return `
      <article class="post-card">
        <div class="post-photo-wrap">
          <img class="post-photo" src="${esc(r.photo.src)}" alt="${esc(r.photo.alt)}" width="960" height="540" loading="lazy" decoding="async">
        </div>
        <div class="post-kicker">
          <span>${esc(catLabel(r.kategorija))}${r.posno ? ' · ' + esc(t('f_posno')) : ''}</span>
          <span class="num">${r.vreme_min} ${esc(minU)}</span>
        </div>
        <h3><a href="#recept/${esc(r.slug)}" class="card-link" data-open-slug="${esc(r.slug)}">${esc(r.naziv)}</a></h3>
        <p class="post-dek">${esc(r.kratak_opis)}</p>
        <div class="post-meta-row">
          <div class="post-meta-top">
            <span class="post-price num">${fmtRsd(r.cena_porcija_min)} <span class="post-per-lbl">${esc(t('per_portion'))}</span></span>
            <span class="post-save-num num">${esc(t('save_short'))} ${fmtRsd(r.usteda_max)}</span>
          </div>
          <span class="post-chain">${esc(t('cheapest_label'))} ${esc(top ? top.naziv : '')}</span>
        </div>
      </article>
    `;
  }

  function renderSpotCard(r) {
    const top = (r.najjeftinija_3_lanca || [])[0];
    const pS = POR_SHORT[state.lang] || 'por.';
    return `
      <article class="spot-card">
        <div class="spot-photo-wrap">
          <img class="spot-photo" src="${esc(r.photo.src)}" alt="${esc(r.photo.alt)}" width="960" height="540" loading="lazy" decoding="async">
        </div>
        <span class="spot-kicker num">${esc(t('save_up_to'))} ${fmtRsd(r.usteda_max)}</span>
        <h3><a href="#recept/${esc(r.slug)}" class="card-link" data-open-slug="${esc(r.slug)}">${esc(r.naziv)}</a></h3>
        <p class="spot-dek">${esc(r.editorial.dek)}</p>
        <div class="spot-foot">
          <span class="spot-price num">${fmtRsd(r.cena_ukupno_min)}</span>
          <span class="spot-chain">${esc(top ? top.naziv : '')} · ${r.porcija} ${esc(pS)}</span>
        </div>
      </article>
    `;
  }

  function renderFilterBar() {
    const filters = [
      ['all', t('f_all')],
      ['under500', t('f_under500')],
      ['under30', t('f_under30')],
      ['posno', t('f_posno')],
      ['family', t('f_family')],
    ];
    return `
      <div class="controls-band">
        <div class="search-wrap">
          <label class="visually-hidden" for="blog-search">${esc(t('search_label'))}</label>
          <span class="search-ico">${IC.search}</span>
          <input id="blog-search" type="search" value="${esc(state.query)}" placeholder="${esc(t('search_placeholder'))}" autocomplete="off">
        </div>
        <div class="filter-row">
          <div class="chips" role="group" aria-label="${esc(t('f_all'))}">
            ${filters.map(([k, lbl]) => `<button type="button" class="chip${state.filter === k ? ' is-active' : ''}" data-filter="${k}" aria-pressed="${state.filter === k}">${esc(lbl)}</button>`).join('')}
          </div>
          <div class="sort-wrap">
            <label for="blog-sort">${esc(t('sort_label'))}</label>
            <select id="blog-sort">
              <option value="cheapest"${state.sort === 'cheapest' ? ' selected' : ''}>${esc(t('sort_cheapest'))}</option>
              <option value="savings"${state.sort === 'savings' ? ' selected' : ''}>${esc(t('sort_savings'))}</option>
              <option value="fastest"${state.sort === 'fastest' ? ' selected' : ''}>${esc(t('sort_fastest'))}</option>
            </select>
          </div>
        </div>
      </div>
    `;
  }

  function renderGridSlice(items) {
    const isUnfiltered = state.filter === 'all' && !state.query.trim();
    const visible = (isUnfiltered && !state.showAll) ? items.slice(0, 12) : items;
    const remaining = items.length - visible.length;
    const cardsHtml = visible.length
      ? visible.map(renderCard).join('')
      : `<div class="empty-note"><p>${esc(t('empty_msg'))}</p><button type="button" class="btn-secondary" data-reset-filter>${esc(t('reset_btn'))}</button></div>`;
    const moreHtml = remaining > 0
      ? `<div class="more-row"><button type="button" class="btn-secondary" data-expand-all>${esc(t('expand_btn', { total: items.length, rem: remaining }))}</button></div>`
      : '';
    return { cardsHtml, moreHtml };
  }

  function renderHome() {
    const lead = locClassic(BY_SLUG['sarma'] || DATA.tarifler[0]);
    const leadTop = (lead.najjeftinija_3_lanca || [])[0] || { naziv: '' };
    const filtered = getFiltered();
    const { cardsHtml, moreHtml } = renderGridSlice(filtered);
    const minU = MIN_UNIT[state.lang] || 'min';
    document.title = t('page_title_home');
    updateJsonLd(null, false);
    const chainInline = state.lang === 'tr'
      ? `<strong>${fmtRsd(lead.cena_ukupno_min)}</strong> · ${esc(leadTop.naziv)}`
      : `<strong>${fmtRsd(lead.cena_ukupno_min)}</strong> ${esc(t('in_chain'))} ${esc(leadTop.naziv)}`;
    return `
      <section id="prica-nedelje" class="hero-band">
        <div class="wrap hero-grid">
          <div>
            <p class="lead-meta">${esc(lead.editorial.issue_label)} · ${esc(t('snapshot_price'))} ${esc(fmtDate(DATA.kesit_tarihi))}</p>
            <h1 id="main-heading" tabindex="-1" class="lead-title">${esc(lead.editorial.headline)}</h1>
            <p class="lead-dek">${esc(lead.editorial.dek)}</p>
            <figure class="lead-figure">
              <a href="#recept/${esc(lead.slug)}" class="lead-photo-link" data-open-slug="${esc(lead.slug)}" aria-label="${esc(lead.naziv)}">
                <img class="lead-photo" src="${esc(lead.photo.src)}" alt="${esc(lead.photo.alt)}" width="1200" height="675" fetchpriority="high" loading="eager" decoding="async">
              </a>
              <figcaption class="lead-caption">${esc(lead.photo.caption)}</figcaption>
            </figure>
            <div class="lead-foot">
              <a href="#recept/${esc(lead.slug)}" class="btn-primary" data-open-slug="${esc(lead.slug)}">${esc(t('read_recipe'))}</a>
              <span class="price-summary-inline num">${chainInline}</span>
              <span class="save-tag num">${esc(t('save_up_to'))} ${fmtRsd(lead.usteda_max)}</span>
            </div>
          </div>
          <aside id="najjeftinijih-5" class="top5-box" aria-labelledby="top5-heading">
            <h2 id="top5-heading">${esc(t('top5_title'))}</h2>
            <p class="top5-sub">${esc(t('top5_sub'))}</p>
            <ol class="top5-list">
              ${TOP5.map((rawR, idx) => {
                const r = locClassic(rawR);
                const thumbSrc = (r.photo && (r.photo.thumb || r.photo.src)) || '';
                return `
                <li>
                  <a href="#recept/${esc(r.slug)}" class="top5-item" data-open-slug="${esc(r.slug)}">
                    <span class="top5-rank num">${idx + 1}</span>
                    <img class="top5-thumb" src="${esc(thumbSrc)}" alt="" width="116" height="116" loading="eager" decoding="async">
                    <span>
                      <span class="top5-name">${esc(r.naziv)}</span>
                      <span class="top5-meta num">${fmtRsd(r.cena_porcija_min)} ${esc(t('per_por_short'))} · ${r.vreme_min} ${esc(minU)}</span>
                    </span>
                    <span class="top5-price num">${fmtRsd(r.cena_ukupno_min)}</span>
                  </a>
                </li>`;
              }).join('')}
            </ol>
          </aside>
        </div>
      </section>

      <section class="spotlight-band" aria-labelledby="spot-heading">
        <div class="wrap">
          <div class="spot-head">
            <h2 id="spot-heading">${esc(t('spot_title'))}</h2>
            <p class="spot-sub">${esc(t('spot_sub'))}</p>
          </div>
          <div class="spot-grid">${SPOTLIGHT.map((r) => renderSpotCard(locClassic(r))).join('')}</div>
        </div>
      </section>

      <div class="wrap">${renderFilterBar()}</div>

      <section id="svi-recepti" class="wrap index-sec" aria-labelledby="all-heading">
        <div class="sec-head">
          <h2 id="all-heading">${esc(t('all_heading'))}</h2>
          <span id="results-count" class="sec-count num">${esc(t('count_of', { n: filtered.length, total: DATA.tarifler.length }))}</span>
        </div>
        <div id="recipes-grid-slot" class="cards-grid">${cardsHtml}</div>
        <div id="recipes-more-slot">${moreHtml}</div>
      </section>
    `;
  }

  function renderCostBox(r, ratio) {
    const scaledTotal = r.cena_ukupno_min * ratio;
    const scaledPor = r.cena_porcija_min;
    return `
      <aside id="cene-43-lanca" class="cost-box" aria-labelledby="cost-heading">
        <h2 id="cost-heading">${esc(t('cost_heading'))}</h2>
        <p class="cost-sub">${esc(t('snapshot_price'))} ${esc(fmtDate(DATA.kesit_tarihi))} · ${esc(t('cost_source'))}</p>
        <div class="cost-main">
          <div>
            <span class="fact-lbl">${esc(t('est_for_dish', { n: state.portions }))}</span>
            <span class="cost-big num">${fmtRsd(scaledTotal)}</span>
          </div>
          <span class="cost-per num">${fmtRsd(scaledPor)} ${esc(t('per_portion'))}</span>
        </div>
        <ul class="chain-list">
          ${(r.najjeftinija_3_lanca || []).map((c, i) => `
            <li class="chain-row${i === 0 ? ' is-best' : ''}">
              <div>
                <span class="chain-name">${i + 1}. ${esc(c.naziv)}</span>
                <span class="chain-note">${c.nedostaje > 0 ? `${c.pokriveno}/${r.toplam_malzeme} ${esc(t('ings_word'))} (${esc(t('missing_word'))} ${c.nedostaje})` : `${c.pokriveno}/${r.toplam_malzeme} ${esc(t('ings_word'))}`}${c.na_akciji ? ' · ' + esc(t('promo_word')) : ''}</span>
              </div>
              <span class="chain-price num">${fmtRsd(c.ukupno_rsd * ratio)}</span>
            </li>
          `).join('')}
        </ul>
        <p class="full-basket-note num">${esc(t('full_basket_classic'))} <strong>${fmtRsd(r.korpa_ukupno_min)}</strong> · ${esc(t('max_diff_chains'))} <strong class="post-save-num">${fmtRsd(r.usteda_max)}</strong>.</p>
        <button type="button" class="btn-primary" data-add-basket="${esc(r.slug)}">${IC.bag} ${esc(t('add_basket_btn'))}</button>
      </aside>
    `;
  }

  function renderFaqBlock(recipe) {
    const faqs = (recipe.editorial && recipe.editorial.faqs) || [];
    if (!faqs.length) return '';
    return `
      <section class="faq-block" aria-labelledby="faq-heading">
        <h2 id="faq-heading">${esc(t('faq_heading'))}</h2>
        ${faqs.map((f, i) => `
          <div class="faq-item">
            <h3>
              <button type="button" class="faq-trigger" data-faq-btn aria-expanded="${i === 0 ? 'true' : 'false'}" aria-controls="faq-panel-${i}">
                <span>${esc(f.q)}</span>
                <span class="faq-chev">${IC.chev}</span>
              </button>
            </h3>
            <div id="faq-panel-${i}" class="faq-panel"${i === 0 ? '' : ' hidden'}>
              <p>${esc(f.a)}</p>
            </div>
          </div>
        `).join('')}
      </section>
    `;
  }

  function portionChoices(base) {
    const b = Math.max(2, Number(base) || 6);
    const half = Math.max(1, Math.round(b / 2));
    const dbl = b * 2;
    return [half, b, dbl].filter((v, i, a) => a.indexOf(v) === i);
  }

  function safeReadMin(r) {
    const raw = Number(r && r.editorial && r.editorial.read_min);
    if (Number.isFinite(raw) && raw > 0) return raw;
    return Math.max(2, Math.round((Number(r && r.vreme_min) || 30) / 20));
  }

  function renderArticle() {
    const r = locClassic(BY_SLUG[state.slug] || BY_SLUG['sarma'] || DATA.tarifler[0]);
    if (!state.portions) state.portions = r.porcija;
    const ratio = state.portions / r.porcija;
    const top = (r.najjeftinija_3_lanca || [])[0];
    const similar = getSimilar(r);
    const minU = MIN_UNIT[state.lang] || 'min';
    const porU = POR_SHORT[state.lang] || 'por.';
    const choices = portionChoices(r.porcija);
    const readMin = safeReadMin(r);
    document.title = r.naziv + ' — ' + (BRAND_NAME[state.lang] || BRAND_NAME.sr);
    updateJsonLd(r, false);
    const captionText = r.photo.caption || t('fallback_caption', { name: r.naziv });
    return `
      <article class="wrap article-wrap">
        <div class="crumb-row">
          <a href="#blog" class="back-btn" data-go-home>${IC.back} ${esc(t('back_classic'))}</a>
          <button type="button" class="btn-secondary print-btn" data-print-recipe>${IC.print} ${esc(t('print_short'))}<span class="print-lbl-long">${esc(t('print_long'))}</span></button>
        </div>
        <div class="article-grid">
          <div>
            <p class="art-kicker">${esc(catLabel(r.kategorija))}${r.posno ? ' · ' + esc(t('f_posno')) : ''} · <span class="num">${r.vreme_min}&nbsp;${esc(minU)}</span> · <span class="num">${state.portions}&nbsp;${esc(porU)}</span> · ${esc(t('read_min', { n: readMin }))}</p>
            <h1 id="main-heading" tabindex="-1" class="article-h1">${esc(r.editorial.headline)}</h1>
            <p class="article-dek">${esc(r.editorial.dek)}</p>
            <div class="byline">
              <span>${esc(t('written_by'))} ${esc(r.editorial.author)}</span>
              <span>${esc(t('snapshot_price'))} ${esc(fmtDate(DATA.kesit_tarihi))} (${esc(t('chains_43'))})</span>
            </div>

            <figure class="article-hero-fig">
              <img class="article-hero-photo" src="${esc(r.photo.src)}" alt="${esc(r.photo.alt)}" width="1200" height="675" fetchpriority="high" loading="eager" decoding="async">
              <figcaption class="photo-caption">${esc(captionText)}</figcaption>
            </figure>

            <div class="live-portion-strip" aria-label="${esc(t('portions'))}">
              <div class="lp-top">
                <div class="lp-seg" role="group" aria-label="${esc(t('portions'))}">
                  ${choices.map((v) => `<button type="button" class="lp-btn num${state.portions === v ? ' is-active' : ''}" data-set-portions="${v}" aria-pressed="${state.portions === v}">${v}&nbsp;${esc(porU)}</button>`).join('')}
                </div>
                <span class="lp-save-pill num">${esc(t('save_short'))} ${fmtRsd(r.usteda_max * ratio)}</span>
              </div>
              <div class="lp-cost-row">
                <div class="lp-cost-main">
                  <strong class="num">${fmtRsd(r.cena_ukupno_min * ratio)}</strong>
                  <span class="lp-cost-sub num">${fmtRsd(r.cena_porcija_min)} ${esc(t('per_portion'))} · ${esc(top ? top.naziv : '')}</span>
                </div>
                <a href="#cene-43-lanca" class="mobile-cost-jump">${esc(t('mobile_jump_43'))}</a>
              </div>
            </div>

            <div class="facts-strip">
              <div><span class="fact-lbl">${esc(t('prep'))}</span><span class="fact-val num">${r.priprema_min} ${esc(minU)}</span></div>
              <div><span class="fact-lbl">${esc(t('cook'))}</span><span class="fact-val num">${r.kuvanje_min} ${esc(minU)}</span></div>
              <div><span class="fact-lbl">${esc(t('portions'))}</span><span class="fact-val num">${state.portions}</span></div>
              <div><span class="fact-lbl">${esc(t('difficulty'))}</span><span class="fact-val">${esc(diffLabel(r.tezina))}</span></div>
            </div>

            <div class="prose">
              <h2>${esc(r.editorial.story_title)}</h2>
              ${(r.editorial.story_paragraphs || []).map((p) => `<p>${esc(p)}</p>`).join('')}
              <p><strong>${esc(t('shopping_tip_lbl'))}</strong> ${esc(r.editorial.shopping_note)}</p>
            </div>

            ${r.photo.prep_src ? `
              <figure class="inline-story-fig">
                <img class="inline-story-photo" src="${esc(r.photo.prep_src)}" alt="${esc(r.photo.prep_alt)}" width="1200" height="675" loading="lazy" decoding="async">
                <figcaption class="photo-caption">${esc(r.photo.prep_caption)}</figcaption>
              </figure>
            ` : ''}

            <div class="ing-head">
              <h2>${esc(t('ing_heading'))}</h2>
              <div class="scaler" role="group" aria-label="${esc(t('portions'))}">
                <span class="scaler-lbl">${esc(t('portions_lbl'))}</span>
                ${choices.map((v) => `<button type="button" class="scale-btn num${state.portions === v ? ' is-active' : ''}" data-set-portions="${v}" aria-pressed="${state.portions === v}">${v}</button>`).join('')}
              </div>
            </div>
            <ul class="ing-list">
              ${(r.sastojci || []).map((s) => `
                <li class="ing-row${state.checked.has(s.id) ? ' is-checked' : ''}">
                  <label for="ing-${esc(s.id)}">
                    <input id="ing-${esc(s.id)}" type="checkbox" data-check-ing="${esc(s.id)}"${state.checked.has(s.id) ? ' checked' : ''}>
                    <span>
                      <span class="ing-title">${esc(s.naziv)} · <span class="num">${esc(scaleQty(s, ratio))}</span></span>
                      <span class="ing-sub">${esc(s.zincir_naziv)}: ${esc(t('pack_word'))} ${esc(locUnitText(s.pakovanje_kolicina_tekst))} · <span class="num">${fmtRsd(s.pakovanje_cena_rsd)}</span>${s.na_akciji ? ' (' + esc(t('promo_word')) + ')' : ''}</span>
                    </span>
                    <span class="ing-cost num">${fmtRsd(s.procenjena_cena_rsd * ratio)}</span>
                  </label>
                </li>
              `).join('')}
            </ul>

            <section class="prose" aria-labelledby="steps-h">
              <h2 id="steps-h">${esc(t('steps_heading'))}</h2>
              <p>${esc(r.editorial.step_lead)}</p>
              <ol class="steps-list">
                ${(r.koraci || []).map((st) => `<li><span>${esc(st)}</span></li>`).join('')}
              </ol>
              <div class="tip-box">
                <strong>${esc(t('kitchen_tip'))}</strong>
                <p>${esc(r.savet)} ${esc(r.editorial.storage_note)}</p>
              </div>
            </section>

            <section class="nutri-sec" aria-labelledby="nutri-h">
              <h2 id="nutri-h">${esc(t('nutri_heading'))}</h2>
              <div class="nutri-grid">
                <div class="nutri-cell"><span class="nutri-val num">${r.besin_porcija.kcal} kcal</span><span class="nutri-lbl">${esc(t('nutri_energy'))}</span></div>
                <div class="nutri-cell"><span class="nutri-val num">${fmtNum(r.besin_porcija.protein_g)} g</span><span class="nutri-lbl">${esc(t('nutri_protein'))}</span></div>
                <div class="nutri-cell"><span class="nutri-val num">${fmtNum(r.besin_porcija.uh_g)} g</span><span class="nutri-lbl">${esc(t('nutri_carbs'))}</span></div>
                <div class="nutri-cell"><span class="nutri-val num">${fmtNum(r.besin_porcija.mast_g)} g</span><span class="nutri-lbl">${esc(t('nutri_fat'))}</span></div>
                <div class="nutri-cell"><span class="nutri-val num">${fmtNum(r.besin_porcija.vlakna_g)} g</span><span class="nutri-lbl">${esc(t('nutri_fiber'))}</span></div>
              </div>
              <p class="nutri-note">${esc(t('nutri_note'))}</p>
            </section>

            ${renderFaqBlock(r)}
          </div>

          ${renderCostBox(r, ratio)}
        </div>

        <section class="related-sec" aria-labelledby="rel-h">
          <h2 id="rel-h">${esc(t('related_classic'))}</h2>
          <div class="cards-grid">${similar.map(renderCard).join('')}</div>
        </section>
      </article>
    `;
  }

  function getBalkanFiltered() {
    const q = state.balkanQuery.trim().toLowerCase();
    const list = (BALKAN.tarifler || []).map(locBalkan).filter((r) => {
      if (state.balkanCountry !== 'all' && r.zemlja !== state.balkanCountry) return false;
      if (q) {
        const orig = BALKAN_BY_SLUG[r.slug] || r;
        const hay = (r.naziv + ' ' + orig.naziv + ' ' + r.zemlja + ' ' + (r.zemlja_label || '') + ' ' + r.regija + ' ' + r.kratak_opis + ' ' + r.sastojci.map((s) => s.naziv + ' ' + s.zincir_naziv).join(' ')).toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
    if (state.balkanSort === 'cheapest') list.sort((a, b) => a.cena_porcija_akcija - b.cena_porcija_akcija);
    else if (state.balkanSort === 'richest') list.sort((a, b) => b.toplam_malzeme - a.toplam_malzeme);
    else list.sort((a, b) => b.usteda_akcija_ukupno - a.usteda_akcija_ukupno);
    return list;
  }

  function renderBalkanCard(r) {
    const minU = MIN_UNIT[state.lang] || 'min';
    return `
      <article class="post-card">
        <div class="post-photo-wrap">
          <img class="post-photo" src="${esc(r.photo.src)}" alt="${esc(r.photo.alt)}" width="1200" height="675" loading="lazy" decoding="async">
        </div>
        <div class="post-kicker">
          <span>${esc(r.zemlja_label || countryLabel(r.zemlja))} · ${r.toplam_malzeme} ${esc(t('ings_word'))}</span>
          <span class="num">${r.vreme_min} ${esc(minU)}</span>
        </div>
        <h3><a href="#balkan/${esc(r.slug)}" class="card-link" data-open-balkan-slug="${esc(r.slug)}">${esc(r.naziv)}</a></h3>
        <p class="post-dek">${esc(r.kratak_opis)}</p>
        <div class="post-meta-row">
          <div class="post-meta-top">
            <span class="post-price num">${fmtRsd(r.cena_porcija_akcija)} <span class="post-per-lbl">${esc(t('per_portion'))}</span></span>
            <span class="post-save-num num">${esc(t('promo_save_short'))} -${fmtRsd(r.usteda_akcija_ukupno)}</span>
          </div>
          <span class="post-chain num">${r.akcija_stavki_broj}/${r.toplam_malzeme} ${esc(t('balkan_on_promo_short'))} · ${esc(r.regija)}</span>
        </div>
      </article>
    `;
  }

  function renderSarmaTrioCard(item) {
    const isClassic = item.type === 'classic';
    const href = isClassic ? `#recept/${esc(item.slug)}` : `#balkan/${esc(item.slug)}`;
    const attr = isClassic ? `data-open-slug="${esc(item.slug)}"` : `data-open-balkan-slug="${esc(item.slug)}"`;
    return `
      <article class="spot-card">
        <div class="spot-photo-wrap">
          <img class="spot-photo" src="${esc(item.src)}" alt="${esc(item.alt)}" width="1200" height="675" loading="lazy" decoding="async">
        </div>
        <span class="${isClassic ? 'spot-kicker-neutral' : 'spot-kicker'}">${esc(item.kicker)}</span>
        <h3><a href="${href}" class="card-link" ${attr}>${esc(item.title)}</a></h3>
        <p class="spot-dek">${esc(item.summary)}</p>
        <div class="spot-foot">
          <span class="spot-price num">${fmtRsd(item.price)}</span>
          <span class="spot-chain num">${esc(item.meta)}</span>
        </div>
      </article>
    `;
  }

  function renderBalkanHome() {
    const lead = locBalkan(BALKAN_BY_SLUG[BALKAN.lead_slug] || BALKAN.tarifler[0]);
    const classicSarma = locClassic(BY_SLUG['sarma']);
    const hrSarma = locBalkan(BALKAN_BY_SLUG['sinjski-arambasici']);
    const trSarma = locBalkan(BALKAN_BY_SLUG['turska-sarma']);
    const trio = [
      {
        type: 'classic',
        slug: 'sarma',
        src: classicSarma.photo.src,
        alt: classicSarma.photo.alt,
        kicker: t('trio_sr_kicker'),
        title: t('trio_sr_title'),
        summary: t('trio_sr_summary'),
        price: classicSarma.cena_ukupno_min,
        meta: fmtRsd(classicSarma.cena_porcija_min) + ' ' + t('per_por_short'),
      },
      {
        type: 'balkan',
        slug: hrSarma.slug,
        src: hrSarma.photo.src,
        alt: hrSarma.photo.alt,
        kicker: `${hrSarma.zemlja_label || countryLabel(hrSarma.zemlja)} · ${hrSarma.toplam_malzeme} ${t('ings_word')} · ${hrSarma.akcija_stavki_broj} ${t('on_promo_lbl').toLowerCase()}`,
        title: t('trio_hr_title'),
        summary: t('trio_hr_summary'),
        price: hrSarma.cena_akcija_ukupno,
        meta: fmtRsd(hrSarma.cena_porcija_akcija) + ' ' + t('per_por_short'),
      },
      {
        type: 'balkan',
        slug: trSarma.slug,
        src: trSarma.photo.src,
        alt: trSarma.photo.alt,
        kicker: `${trSarma.zemlja_label || countryLabel(trSarma.zemlja)} · ${trSarma.toplam_malzeme} ${t('ings_word')} · ${trSarma.akcija_stavki_broj} ${t('on_promo_lbl').toLowerCase()}`,
        title: t('trio_tr_title'),
        summary: t('trio_tr_summary'),
        price: trSarma.cena_akcija_ukupno,
        meta: fmtRsd(trSarma.cena_porcija_akcija) + ' ' + t('per_por_short'),
      },
    ];
    const countries = [
      ['all', t('balkan_all_kitchens')],
      ['Hrvatska', countryLabel('Hrvatska')],
      ['Turska', countryLabel('Turska')],
      ['Makedonija', countryLabel('Makedonija')],
      ['Grčka', countryLabel('Grčka')],
      ['Bugarska', countryLabel('Bugarska')],
      ['Bosna i Hercegovina', countryLabel('Bosna i Hercegovina')],
    ];
    const filtered = getBalkanFiltered();
    const ticker = locTicker();
    document.title = t('page_title_balkan');
    updateJsonLd(null, true);
    return `
      <section id="balkan-specijal" class="hero-band">
        <div class="wrap hero-grid">
          <div>
            <p class="lead-meta">${esc(lead.editorial.issue_label)} · ${esc(t('snapshot_deals'))} ${esc(fmtDate(DATA.kesit_tarihi))}</p>
            <h1 id="main-heading" tabindex="-1" class="lead-title">${esc(lead.editorial.headline)}</h1>
            <p class="lead-dek">${esc(lead.editorial.dek)}</p>
            <figure class="lead-figure">
              <a href="#balkan/${esc(lead.slug)}" class="lead-photo-link" data-open-balkan-slug="${esc(lead.slug)}" aria-label="${esc(lead.naziv)}">
                <img class="lead-photo" src="${esc(lead.photo.src)}" alt="${esc(lead.photo.alt)}" width="1200" height="675" fetchpriority="high" loading="eager" decoding="async">
              </a>
              <figcaption class="lead-caption">${esc(lead.photo.caption)}</figcaption>
            </figure>
            <div class="lead-foot">
              <a href="#balkan/${esc(lead.slug)}" class="btn-primary" data-open-balkan-slug="${esc(lead.slug)}">${esc(t('open_balkan_recipe'))}</a>
              <span class="price-summary-inline num"><strong>${fmtRsd(lead.cena_akcija_ukupno)}</strong> <span class="old-price">${fmtRsd(lead.cena_normal_ukupno)}</span></span>
              <span class="save-tag num">${esc(t('save_promo'))} ${fmtRsd(lead.usteda_akcija_ukupno)}</span>
            </div>
          </div>
          <aside id="nedeljne-akcije" class="top5-box" aria-labelledby="deals-heading">
            <h2 id="deals-heading">${esc(t('balkan_deals_title'))}</h2>
            <p class="top5-sub">${esc(t('balkan_deals_sub'))}</p>
            <ol class="top5-list">
              ${ticker.map((d) => `
                <li>
                  <a href="#balkan/${esc(d.target_slug)}" class="deal-item" data-open-balkan-slug="${esc(d.target_slug)}">
                    <span class="deal-pct num">-${d.popust_pct}%</span>
                    <span>
                      <span class="top5-name">${esc(d.naziv)}</span>
                      <span class="top5-meta">${esc(d.zincir)}${d.akcija_do ? ' · ' + esc(t('until_word')) + ' ' + esc(d.akcija_do) : ''} · ${esc(d.dish_note)}</span>
                    </span>
                    <span class="deal-prices num">
                      <span class="top5-price">${fmtRsd(d.akcija_rsd)}</span>
                      <span class="deal-old">${fmtRsd(d.normal_rsd)}</span>
                    </span>
                  </a>
                </li>
              `).join('')}
            </ol>
          </aside>
        </div>
      </section>

      <section id="tri-sarme" class="spotlight-band" aria-labelledby="trio-heading">
        <div class="wrap">
          <div class="spot-head">
            <h2 id="trio-heading">${esc(t('trio_heading'))}</h2>
            <p class="spot-sub">${esc(t('trio_sub'))}</p>
          </div>
          <div class="spot-grid">${trio.map(renderSarmaTrioCard).join('')}</div>
        </div>
      </section>

      <div class="wrap">
        <div class="controls-band">
          <div class="search-wrap">
            <label class="visually-hidden" for="balkan-search">${esc(t('search_label'))}</label>
            <span class="search-ico">${IC.search}</span>
            <input id="balkan-search" type="search" value="${esc(state.balkanQuery)}" placeholder="${esc(t('balkan_search_ph'))}" autocomplete="off">
          </div>
          <div class="filter-row">
            <div class="chips" role="group" aria-label="${esc(t('balkan_all_kitchens'))}">
              ${countries.map(([k, lbl]) => `<button type="button" class="chip${state.balkanCountry === k ? ' is-active' : ''}" data-balkan-country="${esc(k)}" aria-pressed="${state.balkanCountry === k}">${esc(lbl)}</button>`).join('')}
            </div>
            <div class="sort-wrap">
              <label for="balkan-sort">${esc(t('sort_label'))}</label>
              <select id="balkan-sort">
                <option value="savings"${state.balkanSort === 'savings' ? ' selected' : ''}>${esc(t('balkan_sort_savings'))}</option>
                <option value="cheapest"${state.balkanSort === 'cheapest' ? ' selected' : ''}>${esc(t('balkan_sort_cheapest'))}</option>
                <option value="richest"${state.balkanSort === 'richest' ? ' selected' : ''}>${esc(t('balkan_sort_richest'))}</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      <section id="balkan-recepti" class="wrap index-sec" aria-labelledby="balkan-all-heading">
        <div class="sec-head">
          <h2 id="balkan-all-heading">${esc(t('balkan_grid_heading'))}</h2>
          <span id="balkan-count" class="sec-count num">${esc(t('balkan_count_of', { n: filtered.length, total: BALKAN.tarifler.length }))}</span>
        </div>
        <div id="balkan-grid-slot" class="cards-grid">
          ${filtered.length ? filtered.map(renderBalkanCard).join('') : `<div class="empty-note"><p>${esc(t('balkan_empty_msg'))}</p><button type="button" class="btn-secondary" data-reset-balkan>${esc(t('balkan_reset_btn'))}</button></div>`}
        </div>
      </section>
    `;
  }

  function renderBalkanCostBox(r, ratio) {
    const actTotal = r.cena_akcija_ukupno * ratio;
    const normTotal = r.cena_normal_ukupno * ratio;
    const saveTotal = r.usteda_akcija_ukupno * ratio;
    return `
      <aside id="akcijski-obracun" class="cost-box" aria-labelledby="balkan-cost-heading">
        <h2 id="balkan-cost-heading">${esc(t('balkan_cost_heading'))}</h2>
        <p class="cost-sub">${esc(t('snapshot_deals'))} ${esc(fmtDate(DATA.kesit_tarihi))} · ${esc(t('balkan_cost_sub', { akc: r.akcija_stavki_broj, tot: r.toplam_malzeme }))}</p>
        <div class="cost-main">
          <div>
            <span class="fact-lbl">${esc(t('balkan_with_deals', { n: state.portions }))}</span>
            <span class="cost-big num">${fmtRsd(actTotal)}</span>
            <span class="fact-lbl num">${esc(t('balkan_regular_price'))} <span class="old-price">${fmtRsd(normTotal)}</span></span>
          </div>
          <span class="save-tag num">${esc(t('save_short'))} ${fmtRsd(saveTotal)}</span>
        </div>
        <p class="chain-list-lbl">${esc(t('balkan_chain_savings_lbl'))}</p>
        <ul class="chain-list">
          ${(r.akcija_lanci || []).map((c, i) => `
            <li class="chain-row${i === 0 ? ' is-best' : ''}">
              <div>
                <span class="chain-name">${esc(c.naziv)} (${c.stavki} ${esc(promoCountWord(c.stavki))})</span>
                <span class="chain-note">${esc((c.primeri || []).join(', '))}${c.do ? ' · ' + esc(t('until_word')) + ' ' + esc(c.do) : ''}</span>
              </div>
              <span class="chain-price num">-${fmtRsd(c.usteda_korpa)}</span>
            </li>
          `).join('')}
        </ul>
        <p class="full-basket-note num">${esc(t('balkan_full_basket_pre'))} <strong>${fmtRsd(r.korpa_akcija_ukupno)}</strong> ${esc(t('balkan_instead_of'))} <span class="old-price">${fmtRsd(r.korpa_normal_ukupno)}</span> (${esc(t('balkan_pack_savings'))} <strong class="post-save-num">${fmtRsd(r.usteda_korpa_ukupno)}</strong>).</p>
        <button type="button" class="btn-primary" data-add-balkan-basket="${esc(r.slug)}">${IC.bag} ${esc(t('add_balkan_basket_btn', { n: r.toplam_malzeme }))}</button>
      </aside>
    `;
  }

  function renderBalkanArticle() {
    const r = locBalkan(BALKAN_BY_SLUG[state.balkanSlug] || BALKAN_BY_SLUG[BALKAN.lead_slug] || BALKAN.tarifler[0]);
    if (!state.portions) state.portions = r.porcija;
    const ratio = state.portions / r.porcija;
    const similar = (BALKAN.tarifler || []).filter((x) => x.slug !== r.slug).slice(0, 3).map(locBalkan);
    const minU = MIN_UNIT[state.lang] || 'min';
    const porU = POR_SHORT[state.lang] || 'por.';
    const choices = portionChoices(r.porcija);
    const readMin = safeReadMin(r);
    document.title = `${r.naziv} (${r.zemlja_label || countryLabel(r.zemlja)}) — ${BRAND_NAME[state.lang] || BRAND_NAME.sr}`;
    updateJsonLd(r, true);
    return `
      <article class="wrap article-wrap">
        <div class="crumb-row">
          <a href="#balkan" class="back-btn" data-go-balkan>${IC.back} ${esc(t('back_balkan'))}</a>
          <button type="button" class="btn-secondary print-btn" data-print-recipe>${IC.print} ${esc(t('print_short'))}<span class="print-lbl-long">${esc(t('print_long'))}</span></button>
        </div>
        <div class="article-grid">
          <div>
            <p class="art-kicker">${esc(r.zemlja_label || countryLabel(r.zemlja))} · ${esc(r.regija)} · <span class="num">${r.vreme_min}&nbsp;${esc(minU)}</span> · <span class="num">${state.portions}&nbsp;${esc(porU)}</span> · ${esc(t('read_min', { n: readMin }))}</p>
            <h1 id="main-heading" tabindex="-1" class="article-h1">${esc(r.editorial.headline)}</h1>
            <p class="article-dek">${esc(r.editorial.dek)}</p>
            <div class="byline">
              <span>${esc(t('written_by'))} ${esc(r.editorial.author)}</span>
              <span>${esc(t('snapshot_deals'))} ${esc(fmtDate(DATA.kesit_tarihi))} (${esc(t('chains_43'))})</span>
            </div>

            <figure class="article-hero-fig">
              <img class="article-hero-photo" src="${esc(r.photo.src)}" alt="${esc(r.photo.alt)}" width="1200" height="675" fetchpriority="high" loading="eager" decoding="async">
              <figcaption class="photo-caption">${esc(r.photo.caption)}</figcaption>
            </figure>

            <div class="live-portion-strip" aria-label="${esc(t('portions'))}">
              <div class="lp-top">
                <div class="lp-seg" role="group" aria-label="${esc(t('portions'))}">
                  ${choices.map((v) => `<button type="button" class="lp-btn num${state.portions === v ? ' is-active' : ''}" data-set-portions="${v}" aria-pressed="${state.portions === v}">${v}&nbsp;${esc(porU)}</button>`).join('')}
                </div>
                <span class="lp-save-pill num">${esc(t('save_short'))} ${fmtRsd(r.usteda_akcija_ukupno * ratio)}</span>
              </div>
              <div class="lp-cost-row">
                <div class="lp-cost-main">
                  <strong class="num">${fmtRsd(r.cena_akcija_ukupno * ratio)}</strong>
                  <span class="lp-cost-sub num">${fmtRsd(r.cena_porcija_akcija)} ${esc(t('per_portion'))} · ${r.akcija_stavki_broj}/${r.toplam_malzeme} ${esc(t('on_promo_lbl').toLowerCase())}</span>
                </div>
                <a href="#akcijski-obracun" class="mobile-cost-jump">${esc(t('mobile_jump_deals'))}</a>
              </div>
            </div>

            <div class="facts-strip">
              <div><span class="fact-lbl">${esc(t('prep'))}</span><span class="fact-val num">${r.priprema_min} ${esc(minU)}</span></div>
              <div><span class="fact-lbl">${esc(t('cook'))}</span><span class="fact-val num">${r.kuvanje_min} ${esc(minU)}</span></div>
              <div><span class="fact-lbl">${esc(t('portions'))}</span><span class="fact-val num">${state.portions}</span></div>
              <div><span class="fact-lbl">${esc(t('on_promo_lbl'))}</span><span class="fact-val num">${r.akcija_stavki_broj} / ${r.toplam_malzeme}</span></div>
            </div>

            <div class="compare-box">
              <strong>${esc(t('balkan_compare_title'))}</strong>
              <p>${esc(r.razlika_od_klasika)}</p>
            </div>

            <div class="prose">
              <h2>${esc(r.editorial.story_title)}</h2>
              ${(r.editorial.story_paragraphs || []).map((p) => `<p>${esc(p)}</p>`).join('')}
              <p><strong>${esc(t('shopping_tip_lbl'))}</strong> ${esc(r.editorial.shopping_note)}</p>
            </div>

            <div class="ing-head">
              <h2>${esc(t('balkan_ing_heading'))} (${r.toplam_malzeme})</h2>
              <div class="scaler" role="group" aria-label="${esc(t('portions'))}">
                <span class="scaler-lbl">${esc(t('portions_lbl'))}</span>
                ${choices.map((v) => `<button type="button" class="scale-btn num${state.portions === v ? ' is-active' : ''}" data-set-portions="${v}" aria-pressed="${state.portions === v}">${v}</button>`).join('')}
              </div>
            </div>
            <ul class="ing-list">
              ${(r.sastojci || []).map((s) => `
                <li class="ing-row${state.checked.has(s.id) ? ' is-checked' : ''}">
                  <label for="ing-${esc(s.id)}">
                    <input id="ing-${esc(s.id)}" type="checkbox" data-check-ing="${esc(s.id)}"${state.checked.has(s.id) ? ' checked' : ''}>
                    <span>
                      <span class="ing-title">${esc(s.naziv)} · <span class="num">${esc(scaleQty(s, ratio))}</span></span>
                      <span class="ing-sub">${esc(s.zincir_naziv)}: ${esc(locUnitText(s.pakovanje_kolicina_tekst))} · <strong class="num">${fmtRsd(s.pakovanje_cena_akcija)}</strong>${s.na_akciji ? ` <span class="old-price num">${fmtRsd(s.pakovanje_cena_normal)}</span><span class="akc-pill num">-${s.popust_pct}%${s.akcija_do ? ' · ' + esc(t('until_word')) + ' ' + esc(s.akcija_do) : ''}</span>` : ''}</span>
                    </span>
                    <span class="ing-cost num">${fmtRsd(s.procenjena_akcija_rsd * ratio)}</span>
                  </label>
                </li>
              `).join('')}
            </ul>

            <section class="prose" aria-labelledby="steps-h">
              <h2 id="steps-h">${esc(t('steps_heading'))}</h2>
              <p>${esc(r.editorial.step_lead)}</p>
              <ol class="steps-list">
                ${(r.koraci || []).map((st) => `<li><span>${esc(st)}</span></li>`).join('')}
              </ol>
              <div class="tip-box">
                <strong>${esc(t('kitchen_tip'))}</strong>
                <p>${esc(r.savet)} ${esc(r.editorial.storage_note)}</p>
              </div>
            </section>

            <section class="nutri-sec" aria-labelledby="nutri-h">
              <h2 id="nutri-h">${esc(t('nutri_heading'))}</h2>
              <div class="nutri-grid">
                <div class="nutri-cell"><span class="nutri-val num">${r.besin_porcija.kcal} kcal</span><span class="nutri-lbl">${esc(t('nutri_energy'))}</span></div>
                <div class="nutri-cell"><span class="nutri-val num">${fmtNum(r.besin_porcija.protein_g)} g</span><span class="nutri-lbl">${esc(t('nutri_protein'))}</span></div>
                <div class="nutri-cell"><span class="nutri-val num">${fmtNum(r.besin_porcija.uh_g)} g</span><span class="nutri-lbl">${esc(t('nutri_carbs'))}</span></div>
                <div class="nutri-cell"><span class="nutri-val num">${fmtNum(r.besin_porcija.mast_g)} g</span><span class="nutri-lbl">${esc(t('nutri_fat'))}</span></div>
                <div class="nutri-cell"><span class="nutri-val num">${fmtNum(r.besin_porcija.vlakna_g)} g</span><span class="nutri-lbl">${esc(t('nutri_fiber'))}</span></div>
              </div>
              <p class="nutri-note">${esc(t('nutri_note'))}</p>
            </section>

            ${renderFaqBlock(r)}
          </div>

          ${renderBalkanCostBox(r, ratio)}
        </div>

        <section class="related-sec" aria-labelledby="rel-balkan-h">
          <h2 id="rel-balkan-h">${esc(t('related_balkan'))}</h2>
          <div class="cards-grid">${similar.map(renderBalkanCard).join('')}</div>
        </section>
      </article>
    `;
  }

  function updateBalkanGridOnly() {
    const wrap = document.getElementById('balkan-grid-slot');
    const count = document.getElementById('balkan-count');
    const items = getBalkanFiltered();
    if (count) count.textContent = t('balkan_count_of', { n: items.length, total: BALKAN.tarifler.length });
    if (wrap) {
      wrap.innerHTML = items.length
        ? items.map(renderBalkanCard).join('')
        : `<div class="empty-note"><p>${esc(t('balkan_empty_msg'))}</p><button type="button" class="btn-secondary" data-reset-balkan>${esc(t('balkan_reset_btn'))}</button></div>`;
      wrap.querySelectorAll('[data-open-balkan-slug]').forEach((b) => b.addEventListener('click', (e) => { e.preventDefault(); openBalkanArticle(b.getAttribute('data-open-balkan-slug')); }));
      wrap.querySelectorAll('[data-reset-balkan]').forEach((b) => b.addEventListener('click', () => { state.balkanCountry = 'all'; state.balkanQuery = ''; render(); }));
    }
  }

  function updateGridOnly() {
    const wrap = document.getElementById('recipes-grid-slot');
    const more = document.getElementById('recipes-more-slot');
    const count = document.getElementById('results-count');
    const items = getFiltered();
    const { cardsHtml, moreHtml } = renderGridSlice(items);
    if (count) count.textContent = t('count_of', { n: items.length, total: DATA.tarifler.length });
    if (wrap) {
      wrap.innerHTML = cardsHtml;
      wrap.querySelectorAll('[data-open-slug]').forEach((b) => b.addEventListener('click', (e) => { e.preventDefault(); openArticle(b.getAttribute('data-open-slug')); }));
      wrap.querySelectorAll('[data-reset-filter]').forEach((b) => b.addEventListener('click', () => { state.filter = 'all'; state.query = ''; render(); }));
    }
    if (more) {
      more.innerHTML = moreHtml;
      more.querySelectorAll('[data-expand-all]').forEach((b) => b.addEventListener('click', () => { state.showAll = true; updateGridOnly(); }));
    }
  }

  function bindStaticHandlers() {
    document.querySelectorAll('header [data-go-home]').forEach((el) => {
      el.addEventListener('click', (e) => {
        e.preventDefault();
        openHome(el.getAttribute('data-anchor') || '');
      });
    });
    document.querySelectorAll('[data-section-tab]').forEach((a) => {
      a.addEventListener('click', (e) => {
        e.preventDefault();
        const target = a.getAttribute('data-section-tab');
        if (target === 'balkan') openBalkan();
        else openHome();
      });
    });
    document.querySelectorAll('[data-set-theme]').forEach((btn) => {
      btn.addEventListener('click', () => applyTheme(btn.getAttribute('data-set-theme')));
    });
    document.querySelectorAll('[data-set-lang]').forEach((btn) => {
      btn.addEventListener('click', () => applyLang(btn.getAttribute('data-set-lang'), true));
    });
    const lSel = document.getElementById('lang-select-mobile');
    if (lSel) {
      lSel.addEventListener('change', (e) => applyLang(e.target.value, true));
    }
    window.addEventListener('hashchange', () => {
      if (!DATA) return;
      parseRouteFromLocation();
      render();
    });
    window.addEventListener('popstate', () => {
      if (!DATA) return;
      parseRouteFromLocation();
      render();
    });
    window.addEventListener('storage', (e) => {
      if (e.key === BASKET_STORAGE_NAME) updateBasketBadge();
      else if (e.key === LANG_STORAGE_NAME && e.newValue && SUPPORTED_LANGS.includes(e.newValue)) applyLang(e.newValue, true);
      else if (e.key === THEME_STORAGE_NAME && e.newValue) applyTheme(e.newValue);
    });
  }

  function bindMainHandlers(main) {
    main.querySelectorAll('[data-open-slug]').forEach((el) => {
      el.addEventListener('click', (e) => {
        e.preventDefault();
        openArticle(el.getAttribute('data-open-slug'));
      });
    });
    main.querySelectorAll('[data-open-balkan-slug]').forEach((el) => {
      el.addEventListener('click', (e) => {
        e.preventDefault();
        openBalkanArticle(el.getAttribute('data-open-balkan-slug'));
      });
    });
    main.querySelectorAll('[data-go-home]').forEach((el) => {
      el.addEventListener('click', (e) => {
        e.preventDefault();
        openHome(el.getAttribute('data-anchor') || '');
      });
    });
    main.querySelectorAll('[data-go-balkan]').forEach((el) => {
      el.addEventListener('click', (e) => {
        e.preventDefault();
        openBalkan(el.getAttribute('data-anchor') || '');
      });
    });
    main.querySelectorAll('[data-filter]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.filter = btn.getAttribute('data-filter');
        render();
      });
    });
    main.querySelectorAll('[data-balkan-country]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.balkanCountry = btn.getAttribute('data-balkan-country');
        render();
      });
    });
    main.querySelectorAll('[data-reset-filter]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.filter = 'all';
        state.query = '';
        render();
      });
    });
    main.querySelectorAll('[data-reset-balkan]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.balkanCountry = 'all';
        state.balkanQuery = '';
        render();
      });
    });
    main.querySelectorAll('[data-expand-all]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.showAll = true;
        updateGridOnly();
      });
    });
    const search = main.querySelector('#blog-search');
    if (search) {
      search.addEventListener('input', (e) => {
        state.query = e.target.value;
        updateGridOnly();
      });
    }
    const sort = main.querySelector('#blog-sort');
    if (sort) {
      sort.addEventListener('change', (e) => {
        state.sort = e.target.value;
        updateGridOnly();
      });
    }
    const bSearch = main.querySelector('#balkan-search');
    if (bSearch) {
      bSearch.addEventListener('input', (e) => {
        state.balkanQuery = e.target.value;
        updateBalkanGridOnly();
      });
    }
    const bSort = main.querySelector('#balkan-sort');
    if (bSort) {
      bSort.addEventListener('change', (e) => {
        state.balkanSort = e.target.value;
        updateBalkanGridOnly();
      });
    }
    main.querySelectorAll('[data-add-basket]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const raw = BY_SLUG[btn.getAttribute('data-add-basket')];
        if (!raw) return;
        const r = locClassic(raw);
        const ratio = (state.portions || r.porcija) / r.porcija;
        addIngredientsToBasket(r, ratio);
      });
    });
    main.querySelectorAll('[data-add-balkan-basket]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const raw = BALKAN_BY_SLUG[btn.getAttribute('data-add-balkan-basket')];
        if (!raw) return;
        const r = locBalkan(raw);
        const ratio = (state.portions || r.porcija) / r.porcija;
        addIngredientsToBasket(r, ratio);
      });
    });
    main.querySelectorAll('[data-set-portions]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.portions = parseInt(btn.getAttribute('data-set-portions'), 10);
        render();
      });
    });
    main.querySelectorAll('[data-check-ing]').forEach((inp) => {
      inp.addEventListener('change', () => {
        const id = inp.getAttribute('data-check-ing');
        if (inp.checked) state.checked.add(id);
        else state.checked.delete(id);
        const row = inp.closest('.ing-row');
        if (row) row.classList.toggle('is-checked', inp.checked);
      });
    });
    main.querySelectorAll('[data-print-recipe]').forEach((btn) => {
      btn.addEventListener('click', () => window.print());
    });
    main.querySelectorAll('[data-faq-btn]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const expanded = btn.getAttribute('aria-expanded') === 'true';
        btn.setAttribute('aria-expanded', String(!expanded));
        const panel = document.getElementById(btn.getAttribute('aria-controls'));
        if (panel) panel.hidden = expanded;
      });
    });
    updateBasketBadge();
  }

  function render() {
    const main = document.getElementById('app-main');
    if (!main || !DATA) return;
    syncStaticText();
    syncTabChrome();
    if (state.view === 'article') main.innerHTML = renderArticle();
    else if (state.view === 'balkan') main.innerHTML = renderBalkanHome();
    else if (state.view === 'balkan-article') main.innerHTML = renderBalkanArticle();
    else main.innerHTML = renderHome();
    bindMainHandlers(main);
  }

  function renderLoadError() {
    const main = document.getElementById('app-main');
    if (!main) return;
    main.innerHTML = `
      <div class="wrap loading-wrap">
        <div class="empty-note">
          <h1 id="main-heading" tabindex="-1" class="lead-title">${esc(BRAND_NAME[state.lang] || BRAND_NAME.sr)}</h1>
          <p>${esc(t('load_error'))}</p>
          <button type="button" class="btn-secondary" id="retry-load-btn">${esc(t('retry_btn'))}</button>
        </div>
      </div>
    `;
    const btn = document.getElementById('retry-load-btn');
    if (btn) btn.addEventListener('click', boot);
  }

  async function boot() {
    try {
      const [dataRes, i18nRes] = await Promise.all([
        fetch(DATA_URL, { cache: 'no-cache' }),
        fetch(I18N_URL, { cache: 'no-cache' }),
      ]);
      if (!dataRes.ok || !i18nRes.ok) throw new Error('HTTP error');
      const [dataJson, i18nJson] = await Promise.all([dataRes.json(), i18nRes.json()]);
      DATA = dataJson;
      I18N = i18nJson;
      BY_SLUG = Object.fromEntries((DATA.tarifler || []).map((r) => [r.slug, r]));
      const top5Ids = DATA.haftanin_en_ucuz_5 || DATA.top5 || [];
      TOP5 = top5Ids.map((s) => BY_SLUG[s]).filter(Boolean);
      const spotIds = DATA.spotlight || ['gulas', 'gibanica', 'prebranac'];
      SPOTLIGHT = spotIds.map((s) => BY_SLUG[s]).filter(Boolean);
      BALKAN = DATA.balkan || { lead_slug: '', ticker: [], tarifler: [] };
      BALKAN_BY_SLUG = Object.fromEntries((BALKAN.tarifler || []).map((r) => [r.slug, r]));
      readInitialRoute();
      render();
    } catch (_) {
      renderLoadError();
    }
  }

  bindStaticHandlers();
  updateBasketBadge();
  boot();
})();
