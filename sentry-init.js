/* Popustomat hafif Sentry EU hata izleme yukleyicisi (Tracing %10, Session Replay KESINLIKLE KAPALI, PII kapali).
 * DSN koda/Git'e gomulmez: window.__POP_SENTRY_DSN__ veya <meta name="sentry-dsn" content="..."> enjeksiyonuyla okunur.
 * DSN yoksa 0 ag istegi yapilir ve hicbir hata firlatilmaz.
 */
(function (global) {
  "use strict";
  var HOSTS = ["popustomat.com", "www.popustomat.com", "6259mzds4r-cmyk.github.io"];
  var SDK_URL = "https://browser.sentry-cdn.com/9.12.0/bundle.tracing.min.js";
  var MAX_SCRUB_DEPTH = 10;
  var SENSITIVE_EXACT_NORM = {
    "accesstoken": true,
    "refreshtoken": true,
    "idtoken": true,
    "authtoken": true,
    "auth": true,
    "token": true,
    "csrftoken": true,
    "csrf": true,
    "apikey": true,
    "xapikey": true,
    "authorization": true,
    "proxyauthorization": true,
    "cookie": true,
    "cookies": true,
    "setcookie": true,
    "secret": true,
    "clientsecret": true,
    "email": true,
    "username": true,
    "password": true,
    "passwd": true,
    "pwd": true,
    "phone": true,
    "tel": true,
    "referer": true,
    "referrer": true,
    "ipaddress": true,
    "clientip": true,
    "xforwardedfor": true,
    "cfconnectingip": true,
    "trueclientip": true,
    "xrealip": true,
    "sessionid": true,
    "sid": true,
    "urlquery": true,
    "urlfragment": true,
    "httpquery": true,
    "httpfragment": true,
    "querystring": true
  };
  var SENSITIVE_NORM_RE = /(accesstoken|refreshtoken|idtoken|authtoken|apikey|authorization|setcookie|cookies?|secret|email|referrer?|password|passwd|xforwardedfor|cfconnectingip|trueclientip|xrealip|ipaddress)/;
  var SENSITIVE_WORD_RE = /(^|[^a-z0-9])(auth|token|phone|tel|sid)([^a-z0-9]|$)/i;
  var INLINE_KV_KEYS = "access[_-]?token|refresh[_-]?token|id[_-]?token|auth[_-]?token|api[_-]?key|client[_-]?secret|authorization|set[_-]?cookie|cookies?|secret|e[_-]?mail|referr?er|token|url[._-]?query|url[._-]?fragment|http[._-]?query|http[._-]?fragment|query[_-]?string";
  var INLINE_ESC_JSON_KV_RE = new RegExp('\\\\"\\b(' + INLINE_KV_KEYS + ')\\b\\\\"(\\s*:\\s*)\\\\"(?:\\\\\\\\.|(?!\\\\")[\\s\\S])*?\\\\"', "gi");
  var INLINE_KV_RE = new RegExp('(["\']?)\\b(' + INLINE_KV_KEYS + ')\\b\\1(\\s*[:=]\\s*)(?:"(?:\\\\.|[^"\\\\])*"|\'(?:\\\\.|[^\'\\\\])*\'|[^\\s,&;\'"}\\]\\)]+)', "gi");
  var INLINE_BEARER_RE = /\b(Bearer|Basic)\s+[A-Za-z0-9._~+\/=-]+/gi;
  var INLINE_EMAIL_RE = /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g;
  var INLINE_MONGO_RE = /mongodb(?:\+srv)?:\/\/[^\s"'<>)\]]+/gi;
  var INLINE_SENTRY_TOK_RE = /\bsntry[su]_[A-Za-z0-9_-]+/g;
  var INLINE_ATLAS_KEY_RE = /\bal-[A-Za-z0-9_-]{8,}/g;
  var INLINE_DSN_RE = /https?:\/\/[a-f0-9]{8,}@[a-z0-9.-]*sentry\.io\/\d+/gi;
  var INLINE_HTTP_URL_RE = /https?:\/\/[^\s"'<>)\]]+/gi;
  var INLINE_REL_URL_RE = /(^|[\s"'(=])((?:\/|\.\.?\/)[^\s"'<>)\]]*?)[?#][^\s"'<>)\]]*/g;
  var INLINE_HOST_URL_RE = /((?:[A-Za-z0-9-]+\.)+[A-Za-z]{2,}(?:\/[^\s"'<>)\]]*)?)[?#][^\s"'<>)\]]*/g;
  var INLINE_QUERY_PATH_RE = /([A-Za-z0-9._~\/-]+)\?(?:[^\s"'<>)\]]*?=[^\s"'<>)\]]*|[^\s"'<>)\]]*#[^\s"'<>)\]]*)/g;
  var INLINE_FRAG_PATH_RE = /([A-Za-z0-9._~\/-]+\/[A-Za-z0-9._~\/-]*)#[^\s"'<>)\]]*/g;

  var config = {
    enabled: false,
    environment: "production",
    tracesSampleRate: 0.1,
    replaysSessionSampleRate: 0,
    replaysOnErrorSampleRate: 0,
    sendDefaultPii: false,
    sdkUrl: SDK_URL
  };
  var scriptLoading = false;
  global.popSentryConfig = config;

  function normalizeKey(k) {
    return String(k || "").toLowerCase().replace(/[^a-z0-9]/g, "");
  }

  function isSensitiveKey(k) {
    var raw = String(k || "");
    var nk = normalizeKey(raw);
    if (!nk) return false;
    if (SENSITIVE_EXACT_NORM[nk]) return true;
    if (SENSITIVE_NORM_RE.test(nk)) return true;
    return SENSITIVE_WORD_RE.test(raw);
  }

  function stripQueryAndHash(rawUrl) {
    var qIdx = rawUrl.indexOf("?");
    var hIdx = rawUrl.indexOf("#");
    var cut = rawUrl.length;
    if (qIdx >= 0 && qIdx < cut) cut = qIdx;
    if (hIdx >= 0 && hIdx < cut) cut = hIdx;
    return rawUrl.slice(0, cut);
  }

  function cleanUrl(rawUrl) {
    if (!rawUrl || typeof rawUrl !== "string") return rawUrl;
    var trimmed = rawUrl.trim();
    if (/^(https?:)?\/\//i.test(trimmed)) {
      try {
        var u = new URL(trimmed, "https://popustomat.com");
        u.username = "";
        u.password = "";
        u.search = "";
        u.hash = "";
        return u.toString();
      } catch (_) {
        return stripQueryAndHash(trimmed);
      }
    }
    return stripQueryAndHash(trimmed);
  }

  function scrubText(rawText) {
    if (!rawText || typeof rawText !== "string") return rawText;
    var out = rawText;
    out = out.replace(INLINE_MONGO_RE, "[URI_REDACTED]");
    out = out.replace(INLINE_DSN_RE, "[DSN_REDACTED]");
    out = out.replace(INLINE_SENTRY_TOK_RE, "[REDACTED]");
    out = out.replace(INLINE_ATLAS_KEY_RE, "[REDACTED]");
    out = out.replace(INLINE_HTTP_URL_RE, function (m) {
      return cleanUrl(m);
    });
    out = out.replace(INLINE_REL_URL_RE, function (_, lead, pathPart) {
      return lead + pathPart;
    });
    out = out.replace(INLINE_HOST_URL_RE, function (_, hostPart) {
      return hostPart;
    });
    out = out.replace(INLINE_QUERY_PATH_RE, function (_, pathPart) {
      return pathPart;
    });
    out = out.replace(INLINE_FRAG_PATH_RE, function (_, pathPart) {
      return pathPart;
    });
    out = out.replace(INLINE_ESC_JSON_KV_RE, function (_, key, sep) {
      return '\\"' + key + '\\"' + sep + '\\"[REDACTED]\\"';
    });
    out = out.replace(INLINE_KV_RE, function (_, q, key, sep) {
      var rq = q || "";
      var val = rq ? (rq + "[REDACTED]" + rq) : "[REDACTED]";
      return rq + key + rq + sep + val;
    });
    out = out.replace(INLINE_BEARER_RE, "$1 [REDACTED]");
    out = out.replace(INLINE_EMAIL_RE, "[REDACTED_EMAIL]");
    return out;
  }

  function cleanUrlOrText(raw, forceStripUrl) {
    if (!raw || typeof raw !== "string") return raw;
    if (forceStripUrl && /^\S+$/.test(raw.trim())) {
      return scrubText(cleanUrl(raw));
    }
    if (forceStripUrl) {
      var replaced = raw.replace(/\S+/g, function (tok) {
        if (/^(https?:)?\/\//i.test(tok) || tok.indexOf("?") >= 0 || tok.indexOf("#") >= 0) {
          return cleanUrl(tok);
        }
        return tok;
      });
      return scrubText(replaced);
    }
    return scrubText(raw);
  }

  function isPlainObject(val) {
    if (!val || typeof val !== "object" || Array.isArray(val)) return false;
    var tag = Object.prototype.toString.call(val);
    return tag === "[object Object]";
  }

  function scrubValue(val, depth, seen) {
    if (val === null || val === undefined) return val;
    if (typeof val === "string") return scrubText(val);
    if (typeof val !== "object") return val;
    if (depth > MAX_SCRUB_DEPTH) return undefined;
    if (seen.indexOf(val) >= 0) return "[CIRCULAR]";
    seen.push(val);
    var res;
    if (Array.isArray(val)) {
      res = [];
      for (var i = 0; i < val.length; i++) {
        res.push(scrubValue(val[i], depth + 1, seen));
      }
      seen.pop();
      return res;
    }
    if (!isPlainObject(val)) {
      seen.pop();
      return undefined;
    }
    res = {};
    var keys = Object.keys(val);
    for (var j = 0; j < keys.length; j++) {
      var k = keys[j];
      if (isSensitiveKey(k)) continue;
      var cleaned = scrubValue(val[k], depth + 1, seen);
      if (cleaned !== undefined) {
        res[k] = cleaned;
      }
    }
    seen.pop();
    return res;
  }

  function scrubEvent(event) {
    if (!event || typeof event !== "object") return event;
    var seen = [];
    var cleaned = scrubValue(event, 0, seen);
    if (!cleaned || typeof cleaned !== "object") return event;

    if (event.user && typeof event.user === "object") {
      if (cleaned.user && typeof cleaned.user === "object") {
        delete cleaned.user.ip_address;
        delete cleaned.user.email;
        delete cleaned.user.username;
      }
    }
    if (cleaned.request && typeof cleaned.request === "object") {
      if (typeof event.request.url === "string") {
        cleaned.request.url = scrubText(cleanUrl(event.request.url));
      }
      delete cleaned.request.cookies;
      delete cleaned.request.data;
      delete cleaned.request.query_string;
      if (event.request.headers && typeof event.request.headers === "object") {
        var hdrOut = {};
        var hKeys = Object.keys(event.request.headers);
        for (var i = 0; i < hKeys.length; i++) {
          var hk = hKeys[i];
          if (!isSensitiveKey(hk)) {
            hdrOut[hk] = typeof event.request.headers[hk] === "string"
              ? scrubText(event.request.headers[hk])
              : scrubValue(event.request.headers[hk], 1, []);
          }
        }
        cleaned.request.headers = hdrOut;
      }
    }
    if (typeof cleaned.transaction === "string") {
      cleaned.transaction = cleanUrlOrText(event.transaction, true);
    }
    if (Array.isArray(cleaned.breadcrumbs) && Array.isArray(event.breadcrumbs)) {
      for (var b = 0; b < cleaned.breadcrumbs.length; b++) {
        var bc = cleaned.breadcrumbs[b];
        var origBc = event.breadcrumbs[b];
        if (!bc || typeof bc !== "object") continue;
        if (origBc && typeof origBc.message === "string") {
          bc.message = cleanUrlOrText(origBc.message, true);
        }
        if (bc.data && typeof bc.data === "object" && origBc && origBc.data && typeof origBc.data === "object") {
          if (typeof origBc.data.url === "string") bc.data.url = scrubText(cleanUrl(origBc.data.url));
          if (typeof origBc.data.from === "string") bc.data.from = scrubText(cleanUrl(origBc.data.from));
          if (typeof origBc.data.to === "string") bc.data.to = scrubText(cleanUrl(origBc.data.to));
        }
      }
    }
    if (Array.isArray(cleaned.spans) && Array.isArray(event.spans)) {
      for (var s = 0; s < cleaned.spans.length; s++) {
        var sp = cleaned.spans[s];
        var origSp = event.spans[s];
        if (!sp || typeof sp !== "object") continue;
        if (origSp && typeof origSp.description === "string") {
          sp.description = cleanUrlOrText(origSp.description, true);
        }
      }
    }
    return cleaned;
  }

  function readDsn(overrideDsn) {
    if (typeof overrideDsn === "string" && overrideDsn.trim()) return overrideDsn.trim();
    if (typeof global.__POP_SENTRY_DSN__ === "string" && global.__POP_SENTRY_DSN__.trim()) {
      return global.__POP_SENTRY_DSN__.trim();
    }
    if (global.document && typeof global.document.querySelector === "function") {
      var meta = global.document.querySelector('meta[name="sentry-dsn"]');
      var content = meta && typeof meta.getAttribute === "function" ? meta.getAttribute("content") : "";
      if (content && String(content).trim()) return String(content).trim();
    }
    return "";
  }

  function isAllowedHost() {
    var host = String((global.location && global.location.hostname) || "").toLowerCase();
    return HOSTS.indexOf(host) >= 0;
  }

  function isValidDsn(dsn) {
    return /^https:\/\/[a-f0-9]+@[^/\s]+\/\d+$/i.test(String(dsn || "").trim());
  }

  function buildInitOptions(dsn) {
    var integrations = [];
    if (global.Sentry && typeof global.Sentry.browserTracingIntegration === "function") {
      integrations.push(global.Sentry.browserTracingIntegration());
    }
    return {
      dsn: dsn,
      environment: config.environment,
      tracesSampleRate: 0.1,
      replaysSessionSampleRate: 0,
      replaysOnErrorSampleRate: 0,
      sendDefaultPii: false,
      integrations: integrations,
      beforeSend: scrubEvent,
      beforeSendTransaction: scrubEvent
    };
  }

  function initSentry(overrideDsn, forceHost) {
    try {
      var dsn = readDsn(overrideDsn);
      if (!dsn || !isValidDsn(dsn)) return false;
      if (!forceHost && !isAllowedHost()) return false;
      if (config.enabled) return true;
      if (scriptLoading) return false;

      var start = function () {
        try {
          if (!global.Sentry || typeof global.Sentry.init !== "function") {
            config.enabled = false;
            return false;
          }
          global.Sentry.init(buildInitOptions(dsn));
          config.enabled = true;
          return true;
        } catch (_) {
          config.enabled = false;
          return false;
        }
      };

      if (global.Sentry && typeof global.Sentry.init === "function") {
        return start();
      }
      if (!global.document || typeof global.document.createElement !== "function") {
        config.enabled = false;
        return false;
      }
      var s = global.document.createElement("script");
      s.src = SDK_URL;
      s.async = true;
      s.crossOrigin = "anonymous";
      scriptLoading = true;
      s.onload = function () {
        scriptLoading = false;
        start();
      };
      s.onerror = function () {
        scriptLoading = false;
        config.enabled = false;
      };
      var head = global.document.head || (global.document.getElementsByTagName("script")[0] && global.document.getElementsByTagName("script")[0].parentNode);
      if (head && typeof head.appendChild === "function") {
        head.appendChild(s);
        return true;
      }
      scriptLoading = false;
      config.enabled = false;
      return false;
    } catch (_) {
      scriptLoading = false;
      config.enabled = false;
      return false;
    }
  }

  global.popSentryScrub = scrubEvent;
  global.popSentryBuildOptions = buildInitOptions;
  global.popSentryInit = initSentry;

  initSentry();
})(typeof window !== "undefined" ? window : globalThis);
