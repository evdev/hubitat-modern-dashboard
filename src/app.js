(() => {
  "use strict";

  const ROOMS_EL = document.getElementById("rooms");
  const SEARCH_EL = document.getElementById("search");
  const STATUS_EL = document.getElementById("status");
  const ALL_ON_BTN = document.getElementById("all-on");
  const ALL_OFF_BTN = document.getElementById("all-off");
  const ALL_ON_TRACK = document.getElementById("all-on-track");
  const ALL_OFF_TRACK = document.getElementById("all-off-track");
  const ALL_ON_RESTORE_BTN = document.getElementById("all-on-restore");
  const ALL_OFF_SAVE_BTN = document.getElementById("all-off-save");
  const CENTRAL_TSTAT_BTN = document.getElementById("tstat-central-btn");
  const CENTRAL_MUSIC_BTN = document.getElementById("music-central-btn");
  const CENTRAL_BLINDS_BTN = document.getElementById("blinds-central-btn");
  const CENTRAL_FAN_BTN = document.getElementById("fan-central-btn");
  const EXPAND_ALL_BTN = document.getElementById("expand-all");
  const REORDER_DONE_BTN = document.getElementById("reorder-done");
  const REORDER_CANCEL_BTN = document.getElementById("reorder-cancel");
  const OVERFLOW_BTN = document.getElementById("topbar-overflow-btn");
  const OVERFLOW_MENU = document.getElementById("topbar-overflow-menu");
  const MENU_REORDER_BTN = document.getElementById("menu-reorder");
  const MENU_ADD_TILE = document.getElementById("menu-add-tile");
  const MENU_ADD_EMBED_BTN = document.getElementById("menu-add-embed");
  const MENU_ADD_TIME_BTN = document.getElementById("menu-add-time");
  const MENU_ADD_NOTIF_BTN = document.getElementById("menu-add-notif");
  const MENU_ADD_HTML_BTN = document.getElementById("menu-add-html");
  const MENU_HAPTICS_EL = document.getElementById("menu-haptics");
  const MENU_NOTIF_SOUND_EL = document.getElementById("menu-notif-sound");
  const MENU_ALERTS_ARM_EL = document.getElementById("menu-alerts-arm");
  const MENU_ALERTS_ARM_WRAP = document.getElementById("menu-alerts-arm-wrap");
  const MENU_TABS_EL = document.getElementById("menu-tabs");
  const MENU_DRAWER_EL = document.getElementById("menu-drawer");
  const MENU_THEME_SEGMENT = document.getElementById("menu-theme-segment");
  const MENU_CAMERAS_LAYOUT = document.getElementById("menu-cameras-layout");
  const MENU_CAMERAS_COLS_SEGMENT = document.getElementById("menu-cameras-cols");
  const MENU_SENSORS_ORG = document.getElementById("menu-sensors-org");
  const MENU_SENSORS_FLAT_EL = document.getElementById("menu-sensors-flat");
  const MENU_OPEN_LOCAL_BTN = document.getElementById("menu-open-local");
  const MENU_OPEN_CLOUD_BTN = document.getElementById("menu-open-cloud");
  const MENU_LOCAL_URL_EL = document.getElementById("menu-local-url");
  const MENU_INSTALL_WRAP = document.getElementById("menu-install-wrap");
  const MENU_INSTALL_BTN = document.getElementById("menu-install");
  const HAPTICS_STORAGE_KEY = "mld_haptics";
  const NOTIF_SOUND_STORAGE_KEY = "mld_notif_sound";
  const NOTIF_SNOOZE_STORAGE_KEY = "mld_notif_snooze";
  const THEME_STORAGE_KEY = "mld_theme";
  const TABS_STORAGE_KEY = "mld_tabs";
  const DRAWER_STORAGE_KEY = "mld_drawer";
  const CAMERAS_COLS_STORAGE_KEY = "mld_cameras_cols";
  const SENSORS_FLAT_STORAGE_KEY = "mld_sensors_flat";
  const FAVORITE_SIZES_STORAGE_KEY = "mld_favorite_sizes";
  const LOCAL_URL_STORAGE_KEY = "mld_localUrl";
  const CLOUD_URL_STORAGE_KEY = "mld_cloudUrl";
  const PREFER_CLOUD_STORAGE_KEY = "mld_preferCloud";
  const DASH_SESSION_STORAGE_KEY = "mld_dashSession";
  const DASH_SESSION_EXPIRES_KEY = "mld_dashSessionExpiresAt";
  const DASH_SESSION_MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000;
  const THEME_OPTIONS = ["dark", "light", "auto"];
  const APP_EL = document.getElementById("app");
  const REORDER_DRAG_THRESHOLD = 8;
  const DASHBOARD_TITLE_EL = document.getElementById("dashboard-title");
  const CURRENT_CATEGORY_TITLE_EL = document.getElementById("current-category-title");

  const POLL_DEFAULT = 5000;
  const POLL_WS_FALLBACK = 45000;

  function loadHapticsPref() {
    try {
      const raw = localStorage.getItem(HAPTICS_STORAGE_KEY);
      if (raw === "0") return false;
      if (raw === "1") return true;
    } catch {}
    return true;
  }

  function saveHapticsPref(on) {
    try { localStorage.setItem(HAPTICS_STORAGE_KEY, on ? "1" : "0"); } catch {}
  }

  function loadNotifSoundPref() {
    try {
      const raw = localStorage.getItem(NOTIF_SOUND_STORAGE_KEY);
      if (raw === "1") return true;
      if (raw === "0") return false;
    } catch {}
    return false;
  }

  function saveNotifSoundPref(on) {
    try { localStorage.setItem(NOTIF_SOUND_STORAGE_KEY, on ? "1" : "0"); } catch {}
  }

  function loadNotifSnoozeMap() {
    try {
      const raw = localStorage.getItem(NOTIF_SNOOZE_STORAGE_KEY);
      if (!raw) return {};
      const parsed = JSON.parse(raw);
      return (parsed && typeof parsed === "object" && !Array.isArray(parsed)) ? parsed : {};
    } catch { return {}; }
  }

  function saveNotifSnoozeMap(map) {
    try { localStorage.setItem(NOTIF_SNOOZE_STORAGE_KEY, JSON.stringify(map || {})); } catch {}
  }

  function loadThemePref() {
    try {
      const raw = localStorage.getItem(THEME_STORAGE_KEY);
      if (THEME_OPTIONS.includes(raw)) return raw;
    } catch {}
    return "auto";
  }

  function saveThemePref(theme) {
    try { localStorage.setItem(THEME_STORAGE_KEY, theme); } catch {}
  }

  function loadTabsPref() {
    try {
      const raw = localStorage.getItem(TABS_STORAGE_KEY);
      if (raw === "0") return false;
      if (raw === "1") return true;
    } catch {}
    return true;
  }

  function saveTabsPref(on) {
    try { localStorage.setItem(TABS_STORAGE_KEY, on ? "1" : "0"); } catch {}
  }

  function loadDrawerPref() {
    try {
      const raw = localStorage.getItem(DRAWER_STORAGE_KEY);
      if (raw === "0") return false;
      if (raw === "1") return true;
    } catch {}
    return false;
  }

  function saveDrawerPref(on) {
    try { localStorage.setItem(DRAWER_STORAGE_KEY, on ? "1" : "0"); } catch {}
  }

  function loadCamerasColsPref() {
    try {
      const n = Number(localStorage.getItem(CAMERAS_COLS_STORAGE_KEY));
      if (n === 2 || n === 3) return n;
    } catch {}
    return 1;
  }

  function saveCamerasColsPref(cols) {
    try { localStorage.setItem(CAMERAS_COLS_STORAGE_KEY, String(cols)); } catch {}
  }

  function loadSensorsFlatPref() {
    try {
      const raw = localStorage.getItem(SENSORS_FLAT_STORAGE_KEY);
      if (raw === "1") return true;
      if (raw === "0") return false;
    } catch {}
    return false;
  }

  function saveSensorsFlatPref(on) {
    try { localStorage.setItem(SENSORS_FLAT_STORAGE_KEY, on ? "1" : "0"); } catch {}
  }

  const FAVORITE_SIZE_PRESET_SET = new Set(["full", "square", "wide", "tall", "large", "portrait", "standard", "compact", "viewport"]);
  const EMBED_SIZE_PRESET_SET = new Set(["compact", "standard", "wide", "square", "portrait", "full", "tall", "large", "viewport"]);
  const TIME_SIZE_PRESET_SET = new Set(["compact", "standard", "square", "wide", "tall", "large"]);
  const TIME_STYLE_SET = new Set(["time", "time_seconds", "time_date"]);
  const TIME_STYLE_LABELS = {
    time: "Just the time",
    time_seconds: "Time with seconds",
    time_date: "Time with date",
  };
  const MAX_EMBED_CARDS = 12;
  const MAX_TIME_CARDS = 12;
  const MAX_NOTIFICATION_CARDS = 12;
  const NOTIFICATION_SIZE_PRESET_SET = new Set(["compact", "standard", "square", "wide", "tall", "large", "full", "viewport"]);
  const MAX_EMBED_TITLE = 80;
  const MAX_EMBED_URL = 4096;

  function validateHttpsEmbedUrl(raw) {
    if (raw == null) return null;
    const s = String(raw).trim();
    if (!s || s.length > MAX_EMBED_URL) return null;
    if (/[\u0000-\u001F\u007F]/.test(s)) return null;
    if (s.startsWith("//")) return null;
    let u;
    try { u = new URL(s); } catch { return null; }
    if (u.protocol !== "https:") return null;
    if (!u.hostname) return null;
    return s;
  }

  function hostnameFromHttpsUrl(url) {
    try { return new URL(url).hostname || ""; } catch { return ""; }
  }

  function normalizeEmbedTitle(raw, url) {
    let t = raw == null ? "" : String(raw).replace(/[\u0000-\u001F\u007F]/g, " ").trim();
    if (t.length > MAX_EMBED_TITLE) t = t.slice(0, MAX_EMBED_TITLE).trim();
    if (t) return t;
    return hostnameFromHttpsUrl(url) || "Embed";
  }

  function normalizeHtmlTileTitle(raw, fallback) {
    let t = raw == null ? "" : String(raw).replace(/[\u0000-\u001F\u007F]/g, " ").trim();
    if (t.length > MAX_EMBED_TITLE) t = t.slice(0, MAX_EMBED_TITLE).trim();
    if (t) return t;
    const fb = fallback == null ? "" : String(fallback).trim();
    return fb || "HTML";
  }

  // Mutate in place — never reassign. Exported `let` bindings are snapshotted onto
  // __MLD at load; reassignment desyncs part1 closures from post2/post3 chunks.
  function replaceMap(map, next) {
    for (const k of Object.keys(map)) delete map[k];
    if (!next || typeof next !== "object") return;
    for (const k of Object.keys(next)) map[k] = next[k];
  }

  function applyHtmlTitleOverridesFromConfig(source, liveTitlesById = null) {
    const next = {};
    if (source && typeof source === "object") {
      for (const k of Object.keys(source)) {
        const override = normalizeHtmlTileTitle(source[k], k.split(":").slice(1).join(":"));
        if (!override) continue;
        if (liveTitlesById) {
          const live = liveTitlesById[k] ?? liveTitlesById[htmlFavoriteKey(k)];
          if (live && override === live) continue;
        }
        next[k] = override;
      }
    }
    replaceMap(htmlTileTitleOverrides, next);
  }

  function htmlTitleOverridesForLayout(layout = favoritesLayout, overrides = htmlTileTitleOverrides) {
    const out = {};
    for (const key of layout || []) {
      if (!key.startsWith("h:")) continue;
      const id = key.slice(2);
      const title = overrides[id];
      if (title) out[id] = title;
    }
    return out;
  }

  function parseEmbedInput(raw) {
    const text = String(raw || "").trim();
    if (!text) return { ok: false, error: "Enter an HTTPS embed URL or iframe code" };
    if (/<script[\s>]/i.test(text) && !/<iframe[\s>]/i.test(text)) {
      return { ok: false, error: "Script embeds are not supported — paste an iframe embed URL instead" };
    }
    let candidate = text;
    if (/<iframe[\s>]/i.test(text)) {
      try {
        const doc = new DOMParser().parseFromString(text, "text/html");
        const iframe = doc.querySelector("iframe[src]");
        if (!iframe) return { ok: false, error: "Could not find an iframe src in the pasted code" };
        candidate = String(iframe.getAttribute("src") || "").trim();
      } catch {
        return { ok: false, error: "Could not parse iframe code" };
      }
    }
    const url = validateHttpsEmbedUrl(candidate);
    if (!url) return { ok: false, error: "URL must be an absolute https:// link" };
    return { ok: true, url };
  }

  function isSameOriginEmbedUrl(url) {
    try {
      return new URL(url, location.href).origin === location.origin;
    } catch {
      return false;
    }
  }

  function deviceFavoriteKey(id) { return "d:" + Number(id); }
  function embedFavoriteKey(id) {
    const s = String(id || "");
    return "e:" + (s.startsWith("e_") ? s.slice(2) : s);
  }
  function timeFavoriteKey(id) {
    const s = String(id || "");
    return "t:" + (s.startsWith("t_") ? s.slice(2) : s);
  }
  function notificationFavoriteKey(id) {
    const s = String(id || "");
    return "n:" + (s.startsWith("n_") ? s.slice(2) : s);
  }
  function htmlFavoriteKey(id) {
    return "h:" + String(id || "");
  }
  function parseHtmlTileId(raw) {
    const id = String(raw || "").trim();
    const colon = id.indexOf(":");
    if (colon <= 0) return null;
    const deviceId = id.slice(0, colon);
    const attribute = id.slice(colon + 1);
    if (!/^\d+$/.test(deviceId) || !/^[A-Za-z0-9_.-]+$/.test(attribute)) return null;
    return { id: deviceId + ":" + attribute, deviceId: Number(deviceId), attribute };
  }
  function normalizeTimeStyle(raw) {
    const s = String(raw || "").trim();
    return TIME_STYLE_SET.has(s) ? s : "time";
  }
  function normalizeTimeSize(raw) {
    const s = String(raw || "").trim();
    return TIME_SIZE_PRESET_SET.has(s) ? s : "square";
  }
  function normalizeNotificationSize(raw) {
    const s = String(raw || "").trim();
    return NOTIFICATION_SIZE_PRESET_SET.has(s) ? s : "tall";
  }
  const HTML_ZOOM_PRESETS = [50, 75, 100, 125, 150];
  function normalizeHtmlZoom(raw) {
    const n = Number(raw);
    return HTML_ZOOM_PRESETS.includes(n) ? n : 100;
  }
  function favoriteEntryKey(entry) {
    if (!entry) return "";
    if (entry.type === "embed") return embedFavoriteKey(entry.card?.id);
    if (entry.type === "time") return timeFavoriteKey(entry.card?.id);
    if (entry.type === "notifications") return notificationFavoriteKey(entry.card?.id);
    if (entry.type === "html") return htmlFavoriteKey(entry.tile?.id);
    if (entry.dev?.i == null) return "";
    return deviceFavoriteKey(entry.dev.i);
  }

  function normalizeFavoritesLayout(layout, deviceIds, cards, timeCardsList, notificationCardsList, htmlTilesList) {
    const validDevices = new Set((deviceIds || []).map(Number));
    const validEmbeds = new Set((cards || []).map((c) => String(c.id)));
    const validTimes = new Set((timeCardsList || []).map((c) => String(c.id)));
    const validNotifs = new Set((notificationCardsList || []).map((c) => String(c.id)));
    const validHtml = new Set((htmlTilesList || []).map((tile) => String(tile.id)));
    const out = [];
    const seen = new Set();
    for (const raw of layout || []) {
      const s = String(raw || "").trim();
      let key = null;
      if (s.startsWith("d:") && /^\d+$/.test(s.slice(2))) key = s;
      else if (s.startsWith("e:")) {
        let rest = s.slice(2);
        if (rest.startsWith("e_")) rest = rest.slice(2);
        if (/^[A-Za-z0-9_-]+$/.test(rest)) key = "e:" + rest;
      } else if (s.startsWith("e_") && /^e_[A-Za-z0-9_-]+$/.test(s)) {
        key = "e:" + s.slice(2);
      } else if (s.startsWith("t:")) {
        let rest = s.slice(2);
        if (rest.startsWith("t_")) rest = rest.slice(2);
        if (/^[A-Za-z0-9_-]+$/.test(rest)) key = "t:" + rest;
      } else if (s.startsWith("t_") && /^t_[A-Za-z0-9_-]+$/.test(s)) {
        key = "t:" + s.slice(2);
      } else if (s.startsWith("n:")) {
        let rest = s.slice(2);
        if (rest.startsWith("n_")) rest = rest.slice(2);
        if (/^[A-Za-z0-9_-]+$/.test(rest)) key = "n:" + rest;
      } else if (s.startsWith("n_") && /^n_[A-Za-z0-9_-]+$/.test(s)) {
        key = "n:" + s.slice(2);
      } else if (s.startsWith("h:")) {
        const parsed = parseHtmlTileId(s.slice(2));
        if (parsed) key = htmlFavoriteKey(parsed.id);
      }
      if (!key || seen.has(key)) continue;
      if (key.startsWith("d:") && !validDevices.has(Number(key.slice(2)))) continue;
      if (key.startsWith("e:") && !validEmbeds.has("e_" + key.slice(2))) continue;
      if (key.startsWith("t:") && !validTimes.has("t_" + key.slice(2))) continue;
      if (key.startsWith("n:") && !validNotifs.has("n_" + key.slice(2))) continue;
      if (key.startsWith("h:") && !validHtml.has(key.slice(2))) continue;
      seen.add(key);
      out.push(key);
    }
    for (const id of deviceIds || []) {
      const key = deviceFavoriteKey(id);
      if (!seen.has(key)) { seen.add(key); out.push(key); }
    }
    for (const card of cards || []) {
      const key = embedFavoriteKey(card.id);
      if (!seen.has(key)) { seen.add(key); out.push(key); }
    }
    for (const card of timeCardsList || []) {
      const key = timeFavoriteKey(card.id);
      if (!seen.has(key)) { seen.add(key); out.push(key); }
    }
    for (const card of notificationCardsList || []) {
      const key = notificationFavoriteKey(card.id);
      if (!seen.has(key)) { seen.add(key); out.push(key); }
    }
    return out;
  }

  function syncEmbedStateToMld() {
    const m = globalThis.__MLD;
    if (!m) return;
    m.embedCards = embedCards;
    m.timeCards = timeCards;
    m.notificationCards = notificationCards;
    m.htmlTiles = htmlTiles;
    m.htmlTileTitleOverrides = htmlTileTitleOverrides;
    m.favoritesLayout = favoritesLayout;
    m.embedEditorOpen = embedEditorOpen;
    m.timeEditorOpen = timeEditorOpen;
    m.htmlTitleEditorOpen = htmlTitleEditorOpen;
  }

  function mapTimeCardsFromConfig(list) {
    if (!Array.isArray(list)) return null;
    return list.map((c) => ({
      id: String(c.id || ""),
      style: normalizeTimeStyle(c.style),
      size: normalizeTimeSize(c.size),
    })).filter((c) => c.id.startsWith("t_"));
  }

  function mapNotificationCardsFromConfig(list) {
    if (!Array.isArray(list)) return null;
    return list.map((c) => ({
      id: String(c.id || ""),
      size: normalizeNotificationSize(c.size),
    })).filter((c) => c.id.startsWith("n_"));
  }

  function applyHtmlCatalogFromData(d) {
    if (!Array.isArray(d?.htmlTiles)) return false;
    const hasHtmlSizes = !!(d.config?.htmlSizes && typeof d.config.htmlSizes === "object")
      || !!(d.htmlSizes && typeof d.htmlSizes === "object");
    const htmlSizes = d.config?.htmlSizes && typeof d.config.htmlSizes === "object"
      ? d.config.htmlSizes
      : (d.htmlSizes && typeof d.htmlSizes === "object" ? d.htmlSizes : {});
    const hasHtmlZooms = !!(d.config?.htmlZooms && typeof d.config.htmlZooms === "object")
      || !!(d.htmlZooms && typeof d.htmlZooms === "object");
    const htmlZooms = d.config?.htmlZooms && typeof d.config.htmlZooms === "object"
      ? d.config.htmlZooms
      : (d.htmlZooms && typeof d.htmlZooms === "object" ? d.htmlZooms : {});
    const hasHtmlTitles = Object.prototype.hasOwnProperty.call(d.config || {}, "htmlTitles")
      || Object.prototype.hasOwnProperty.call(d, "htmlTitles");
    const htmlTitles = d.config?.htmlTitles && typeof d.config.htmlTitles === "object"
      ? d.config.htmlTitles
      : (d.htmlTitles && typeof d.htmlTitles === "object" ? d.htmlTitles : {});
    const liveTitlesById = {};
    const hubDisplayById = {};
    for (const raw of d.htmlTiles) {
      if (!raw || typeof raw !== "object") continue;
      const candidateId = raw.id != null
        ? raw.id
        : String(raw.deviceId == null ? "" : raw.deviceId) + ":" + String(raw.attribute || "");
      const parsed = parseHtmlTileId(candidateId);
      if (!parsed) continue;
      // liveTitle is the hub/device default; title may already include an override from the hub.
      const liveTitle = normalizeHtmlTileTitle(
        raw.liveTitle != null ? raw.liveTitle : (raw.name ?? parsed.attribute),
        parsed.attribute
      );
      const hubDisplay = normalizeHtmlTileTitle(raw.title ?? liveTitle, parsed.attribute);
      liveTitlesById[parsed.id] = liveTitle;
      hubDisplayById[parsed.id] = hubDisplay;
    }
    if (hasHtmlTitles) {
      applyHtmlTitleOverridesFromConfig(htmlTitles, liveTitlesById);
    } else {
      // /data historically omitted config.htmlTitles — infer overrides from hub title vs live.
      for (const id of Object.keys(hubDisplayById)) {
        const live = liveTitlesById[id];
        const hubDisplay = hubDisplayById[id];
        if (hubDisplay && live && hubDisplay !== live) htmlTileTitleOverrides[id] = hubDisplay;
      }
    }
    const nextTiles = [];
    const seen = new Set();
    for (const raw of d.htmlTiles) {
      if (!raw || typeof raw !== "object") continue;
      const candidateId = raw.id != null
        ? raw.id
        : String(raw.deviceId == null ? "" : raw.deviceId) + ":" + String(raw.attribute || "");
      const parsed = parseHtmlTileId(candidateId);
      if (!parsed || seen.has(parsed.id)) continue;
      seen.add(parsed.id);
      const configuredSize = htmlSizes[parsed.id] ?? htmlSizes[htmlFavoriteKey(parsed.id)];
      const sizeCandidate = configuredSize ?? (hasHtmlSizes ? "tall" : raw.size);
      const configuredZoom = htmlZooms[parsed.id] ?? htmlZooms[htmlFavoriteKey(parsed.id)];
      const zoomCandidate = configuredZoom ?? (hasHtmlZooms ? 100 : raw.zoom);
      const liveTitle = liveTitlesById[parsed.id]
        ?? normalizeHtmlTileTitle(parsed.attribute, parsed.attribute);
      const configuredOverride = htmlTileTitleOverrides[parsed.id]
        ?? htmlTileTitleOverrides[htmlFavoriteKey(parsed.id)];
      const hubDisplay = hubDisplayById[parsed.id] ?? liveTitle;
      const tile = {
        id: parsed.id,
        deviceId: parsed.deviceId,
        attribute: parsed.attribute,
        liveTitle,
        title: normalizeHtmlTileTitle(configuredOverride ?? hubDisplay ?? liveTitle, parsed.attribute),
        size: EMBED_SIZE_PRESET_SET.has(String(sizeCandidate)) ? String(sizeCandidate) : "tall",
        zoom: normalizeHtmlZoom(zoomCandidate),
      };
      if (Object.prototype.hasOwnProperty.call(raw, "html")) {
        tile.html = raw.html == null ? "" : String(raw.html);
      } else {
        const prev = htmlTiles.find((candidate) => candidate.id === parsed.id);
        if (prev && Object.prototype.hasOwnProperty.call(prev, "html")) tile.html = prev.html;
      }
      if (raw.error != null && String(raw.error).trim()) tile.error = String(raw.error).trim();
      if (raw.roomsCss != null && String(raw.roomsCss).trim()) tile.roomsCss = String(raw.roomsCss);
      if (raw.alignCss != null && String(raw.alignCss).trim()) tile.alignCss = String(raw.alignCss);
      nextTiles.push(tile);
    }
    const incomingLayout = Array.isArray(d.config?.favoritesLayout)
      ? d.config.favoritesLayout
      : favoritesLayout;
    const nextDeviceIds = Array.isArray(d.config?.favorites)
      ? d.config.favorites.map(Number)
      : favorites;
    const nextLayout = normalizeFavoritesLayout(
      incomingLayout,
      nextDeviceIds,
      embedCards,
      timeCards,
      notificationCards,
      nextTiles
    );
    const favoredIdsBefore = new Set(favoritesLayout.filter((key) => key.startsWith("h:")).map((key) => key.slice(2)));
    const favoredIdsAfter = new Set(nextLayout.filter((key) => key.startsWith("h:")).map((key) => key.slice(2)));
    const signature = (tiles, ids, layout) => JSON.stringify({
      layout: layout.filter((key) => key.startsWith("h:")),
      tiles: tiles.filter((tile) => ids.has(tile.id)).map((tile) => [
        tile.id, tile.title, tile.size, tile.zoom, tile.html, tile.error, tile.roomsCss, tile.alignCss,
      ]),
    });
    const prevSig = signature(htmlTiles, favoredIdsBefore, favoritesLayout);
    const nextSig = signature(nextTiles, favoredIdsAfter, nextLayout);
    replaceList(htmlTiles, nextTiles);
    replaceList(favoritesLayout, nextLayout);
    syncEmbedStateToMld();
    return prevSig !== nextSig;
  }

  function applyEmbedConfigFromData(d, { allowDuringReorder = false } = {}) {
    if (!d?.config) return false;
    const editorOpen = embedEditorOpen || timeEditorOpen || htmlTitleEditorOpen
      || !!globalThis.__MLD?.embedEditorOpen
      || !!globalThis.__MLD?.timeEditorOpen
      || !!globalThis.__MLD?.htmlTitleEditorOpen;
    if (!allowDuringReorder && (postCall("isFavoritesReorderActive") || editorOpen)) return false;
    const nextCards = Array.isArray(d.config.embedCards)
      ? d.config.embedCards.map((c) => ({
          id: String(c.id || ""),
          title: normalizeEmbedTitle(c.title, c.url),
          url: validateHttpsEmbedUrl(c.url) || "",
          size: EMBED_SIZE_PRESET_SET.has(String(c.size)) ? String(c.size) : "tall",
        })).filter((c) => c.id.startsWith("e_") && c.url)
      : embedCards.slice();
    const mappedTimes = mapTimeCardsFromConfig(d.config.timeCards);
    const nextTimeCards = mappedTimes != null ? mappedTimes : timeCards.slice();
    const mappedNotifs = mapNotificationCardsFromConfig(d.config.notificationCards);
    const nextNotificationCards = mappedNotifs != null ? mappedNotifs : notificationCards.slice();
    const nextLayout = normalizeFavoritesLayout(
      Array.isArray(d.config.favoritesLayout) ? d.config.favoritesLayout : favoritesLayout,
      favorites,
      nextCards,
      nextTimeCards,
      nextNotificationCards,
      htmlTiles
    );
    const prevSig = favoritesLayout.join(",")
      + "|" + embedCards.map((c) => c.id + ":" + c.size + ":" + c.url).join("|")
      + "|" + timeCards.map((c) => c.id + ":" + c.style + ":" + c.size).join("|")
      + "|" + notificationCards.map((c) => c.id + ":" + c.size).join("|");
    replaceList(embedCards, nextCards);
    replaceList(timeCards, nextTimeCards);
    replaceList(notificationCards, nextNotificationCards);
    replaceList(favoritesLayout, nextLayout);
    syncEmbedStateToMld();
    const nextSig = favoritesLayout.join(",")
      + "|" + embedCards.map((c) => c.id + ":" + c.size + ":" + c.url).join("|")
      + "|" + timeCards.map((c) => c.id + ":" + c.style + ":" + c.size).join("|")
      + "|" + notificationCards.map((c) => c.id + ":" + c.size).join("|");
    return prevSig !== nextSig;
  }

  function loadFavoriteSizesCache() {
    try {
      const raw = localStorage.getItem(FAVORITE_SIZES_STORAGE_KEY);
      if (!raw) return {};
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== "object") return {};
      const out = {};
      for (const k of Object.keys(parsed)) {
        const id = Number(k);
        const size = String(parsed[k]);
        if (Number.isFinite(id) && FAVORITE_SIZE_PRESET_SET.has(size)) out[id] = size;
      }
      return out;
    } catch {}
    return {};
  }

  function saveFavoriteSizesCache(sizes) {
    try {
      if (!sizes || !Object.keys(sizes).length) {
        localStorage.removeItem(FAVORITE_SIZES_STORAGE_KEY);
        return;
      }
      const out = {};
      for (const k of Object.keys(sizes)) out[String(k)] = sizes[k];
      localStorage.setItem(FAVORITE_SIZES_STORAGE_KEY, JSON.stringify(out));
    } catch {}
  }

  function primeFavoriteSizesFromConfig(favoriteIds, sizesObj) {
    if (!sizesObj || typeof sizesObj !== "object" || !Array.isArray(favoriteIds)) return;
    const favSet = new Set(favoriteIds.map(Number));
    for (const k of Object.keys(sizesObj)) {
      const id = Number(k);
      const size = String(sizesObj[k]);
      if (favSet.has(id) && FAVORITE_SIZE_PRESET_SET.has(size)) favoriteSizes[id] = size;
    }
  }

  let cfg = { pollIntervalMs: POLL_DEFAULT, useWebSocket: false, theme: loadThemePref(), dashboardName: "mDash", defaultTab: "lights", roomOrder: null, navOrder: null, cameraOrder: null, thermostatOrder: null, enableHaptics: loadHapticsPref(), enableNotifSound: loadNotifSoundPref(), enableTabs: loadTabsPref(), enableDrawer: loadDrawerPref(), camerasCols: loadCamerasColsPref(), sensorsFlat: loadSensorsFlatPref(), localUrl: "", cloudUrl: "" };

  let localModeBannerEl = null;
  let localBannerDismissed = false;

  // state
  let rooms = [];            // [{id,name}]
  let roomMap = new Map();   // id -> name
  let devices = [];          // [{i,n,r,d,ct,s,l,k}]
  let devicesByRoom = new Map(); // roomId -> [device]
  let outletsByRoom = new Map(); // roomId -> [outlet]
  let devMap = new Map();    // id -> {el, data}
  let outletMap = new Map(); // id -> {el, data} (outlet tiles in rooms)
  let favDevMap = new Map(); // id -> {el, data} (favorites popup tiles)
  let roomEls = new Map();   // roomId -> {card, body, meta}
  let lastDataSig = "";
  let pollTimer = null;
  let ws = null;
  let wsConnected = false;
  let wsRetry = 0;
  let wsReconnectTimer = null;
  let pageWasHidden = false;
  let reorderMode = false;
  let reorderBusy = false;
  let reorderSnapshot = null;
  let reorderDraftOrder = null;
  let navReorderSnapshot = null;
  let navReorderDraftOrder = null;
  let navReorderDrawerRelocated = false;
  let tstatReorderActive = false;
  let tstatReorderSnapshot = null;
  let tstatReorderDraftOrder = null;
  const tstatReorderEls = new Map();
  const navEls = new Map(); // navKey -> { wrap, btn, handle }

  let colorPopup = null;
  let colorSession = null;
  const levelOptimistic = new Map(); // device id -> { level, until, timer }
  const switchOptimistic = new Map(); // device id -> { s, l?, until, timer }
  const lockOptimistic = new Map(); // lock id -> { lk, st, until, timer }
  const garageOptimistic = new Map(); // garage id -> { st, until, timer }
  const shadeOptimistic = new Map(); // shade id -> { st?, pos?, until, timer }
  const fanOptimistic = new Map(); // fan id -> { s?, sp?, until, timer }
  const valveOptimistic = new Map(); // valve id -> { st?, until, timer }
  const musicOptimistic = new Map(); // music id -> { st, v?, until, timer }
  const setpointOptimistic = new Map(); // tstat id -> { hsp?, csp?, until, timer }

  let rgbWheelCache = null;

  // ---- thermostat ----
  let thermostats = [];          // [{i,n,r,tm,os,hsp,csp,temp,u,hasFm,fm,hasFs,fs,supM,supFM,fsLev,hasCm,hasCfs,cfs,hasVp,vp,vpLev}]
  let tempSensors = [];          // [{i,n,r,temp,u}]
  let thermoByRoom = new Map();  // roomId -> [thermostat]
  let sensorByRoom = new Map();  // roomId -> [temp sensor or multi-sensor with temperature]
  let climateEls = new Map();    // roomId -> { el, iconEl, tempEl, controllable }
  let tstatPopup = null;
  let tstatSession = null;       // { rid, anchor, ids:[], unit, edit:"heat"|"cool" }
  const tstatDeviceModeLock = new Map(); // id -> { until, mode }
  const tstatFanModeLock = new Map(); // id -> { until, mode }
  const tstatVaneLock = new Map(); // id -> { until, position }
  const tstatEcoLock = new Map(); // id -> { until, mode, prevEco }

  let musicMasterPopup = null;
  let fanMasterPopup = null;
  let shadeMasterPopup = null;
  let fanMasterSession = null;   // { ids: number[], allIds: number[] }
  let shadeMasterSession = null;
  let fanMasterTargetMenu = null;
  let fanMasterTargetMenuCleanup = null;
  let fanMasterTargetMenuAnchor = null;
  let shadeMasterTargetMenu = null;
  let shadeMasterTargetMenuCleanup = null;
  let shadeMasterTargetMenuAnchor = null;
  const fanMasterTargetState = { menu: null, anchor: null, cleanup: null };
  const shadeMasterTargetState = { menu: null, anchor: null, cleanup: null };
  const MUSIC_VOL_STEP = 5;

  let hubModes = [];
  let currentHubMode = "";
  let scenes = [];
  let locks = [];
  let garageDoors = [];
  let windowShades = [];
  let ceilingFans = [];           // [{i,n,r,s,sp,supSp,hasSw}]
  let valves = [];
  let outlets = [];              // [{i,n,r,s}] outlet devices from companion app
  let music = [];
  let cameras = [];
  let favorites = [];
  let favoriteSizes = loadFavoriteSizesCache(); // id -> preset string (only non-default entries kept)
  let favoritesReorderSnapshotSizes = null;
  let embedCards = []; // [{id,title,url,size}]
  let timeCards = []; // [{id,style,size}]
  let notificationCards = []; // [{id,size}]
  let htmlTiles = []; // [{id,deviceId,attribute,title,liveTitle?,size,html?,error?,roomsCss?,alignCss?}]
  let htmlTileTitleOverrides = {}; // id -> user-renamed display title (not live hub titles)
  let favoritesReorderSnapshotHtmlTitles = null;
  let favoritesLayout = []; // ["d:123","e:abc","t:xyz","n:abc","h:123:attribute",...]
  let favoritesReorderSnapshotLayout = null;
  let favoritesReorderSnapshotEmbeds = null;
  let favoritesReorderSnapshotTimes = null;
  let favoritesReorderSnapshotNotifs = null;
  let favoritesReorderSnapshotHtml = null;
  let embedEditorOpen = false;
  let timeEditorOpen = false;
  let htmlTitleEditorOpen = false;
  let embedExpandState = null; // { cardEl, placeholder, restoreFocus }
  let favEmbedObserver = null;
  let favHtmlObserver = null;
  const htmlTileIframes = new Map(); // tile id -> iframe
  let timeTickTimer = null;
  let favoritesPersistEl = null; // stable Favorites panel (iframes never moved)
  let snapshots = {};
  let roomGestureLockCount = 0;
  let hubModeLockUntil = 0;
  let hubModeLockTimer = null;
  let hsmStatus = "";
  let hsmAlert = "";
  let hsmAlertDesc = "";
  let hsmLockTimer = null;
  let hubNotifications = [];
  let hubTileNotifications = [];
  let notificationDeviceIds = new Set();
  let tileNotificationDeviceIds = new Set();
  let notifPopup = null;
  let notifShowingId = null;
  let notifAckInFlight = false;
  let notifTileAckIds = new Set();
  let notifSnoozeTimer = null;
  let notifLastSoundId = null;
  let notifAudioCtx = null;
  let notifFetchInFlight = null;
  let notifFetchQueued = false;
  let notifTileFetchInFlight = null;
  let notifTileFetchQueued = false;
  let notifWsFetchTimer = null;
  let notifTileWsFetchTimer = null;
  let triggersEnabled = false;
  let alertsArmed = false;
  let alertsArmSwitchId = null;
  let triggerSourceIds = new Set();
  let hubTriggerActions = [];
  let triggerFetchInFlight = null;
  let triggerFetchQueued = false;
  let triggerWsFetchTimer = null;
  let triggerAckInFlight = false;
  let activeCameraOverlayId = null;
  let activeCameraOverlayCamId = null;
  let cameraOverlayPopup = null;
  let cameraOverlayDismissTimer = null;
  let cameraOverlayFocusRestore = null;
  let playedTriggerToneIds = new Map(); // id -> expiresAt
  let alertToneStop = null;
  let hsmEnabled = false;
  let hsmPinRequired = false;
  let thermostatsPopupEnabled = false;
  let outletsSeparateTab = false;
  let hubModePopupEnabled = true;
  let scenesPopupEnabled = true;
  let roomClimateEnabled = true;
  let schedulerEnabled = true;
  let synagogueAvailable = false;
  let unlockPinEnabled = false;
  let unlockPinRequired = false;
  let hsmLockUntil = 0;
  let pinPadPopup = null;
  let pinPadState = null;
  let gatePopup = null;
  let gateState = null;
  let dashSession = "";
  let dashSessionExpiresAt = 0;
  let dashboardPasswordRequired = false;
  let dashSessionActivityBound = false;
  let ensureDashboardAccessTask = null;
  let confirmPopup = null;
  let confirmPending = null;
  let quickPopup = null;
  let quickPopupOpenType = null;

  function syncQuickPopupRef(el) {
    quickPopup = el;
    if (globalThis.__MLD) globalThis.__MLD.quickPopup = el;
  }

  // ---------- tab mode (inline tabs instead of popups) ----------
  const TAB_CATEGORIES = new Set(["favorites", "sensors", "thermostats", "music", "cameras", "blinds", "fans", "outlets", "scheduling", "synagogue"]);
  const TAB_LABELS = { lights: "Lights", favorites: "Favorites", sensors: "Sensors", thermostats: "Thermostats", music: "Music", cameras: "Cameras", blinds: "Blinds", fans: "Fans", outlets: "Outlets", scheduling: "Scheduler", synagogue: "Synagogue" };
  let tabMode = cfg.enableTabs;
  let activeTab = "lights";
  let defaultTabApplied = false;
  let tabViewEl = null;
  const QUICK_LIGHTS_BTN = document.getElementById("quick-lights");
  let favTstatModeMenu = null;
  let favTstatModeMenuCleanup = null;
  let favTstatModeMenuId = null;
  let favTstatModeMenuAnchor = null;
  let centralTstatTargetMenu = null;
  let centralTstatTargetMenuCleanup = null;
  let centralTstatTargetMenuAnchor = null;
  let favTstatMap = new Map(); // tstat id -> { el, card, spEl, stateEl, stateTxt, modeLabel, modeBtn, minus, plus }
  let favPopupSig = "";
  let tstatsPopupMap = new Map();
  let tstatsPopupSig = "";

  const optimisticSettle = new Map(); // id -> { gen, timer, pollTimer, inflight }
  const OPTIMISTIC_FAIL_CMDS = new Set([
    "on", "off", "setLevel", "lock", "unlock", "open", "close", "setPosition", "stop",
    "setSpeed", "play", "pause", "setVolume", "mute", "unmute",
    "setHeat", "setCool", "setMode", "modeAuto", "modeHeat", "modeCool", "off",
    "setFanMode", "setComfortMode", "setComfortFanSpeed", "setVanePosition",
    "setEcoMode",
  ]);

  function optimisticNumsClose(a, b, tol) {
    const na = Number(a);
    const nb = Number(b);
    if (!Number.isFinite(na) || !Number.isFinite(nb)) return false;
    return Math.abs(na - nb) <= (tol == null ? 0 : tol);
  }

  function deviceReportsSlow(id) {
    const n = Number(id);
    const lists = [devices, outlets, thermostats, locks, garageDoors, windowShades, ceilingFans, valves, music];
    for (const list of lists) {
      if (!list) continue;
      const hit = list.find((d) => d && Number(d.i) === n);
      if (hit) return !!hit.poll;
    }
    return false;
  }

  function hasOptimisticHold(id) {
    if (switchOptimistic.has(id) || levelOptimistic.has(id) || lockOptimistic.has(id)) return true;
    if (garageOptimistic.has(id) || shadeOptimistic.has(id) || fanOptimistic.has(id)) return true;
    if (valveOptimistic.has(id) || musicOptimistic.has(id) || setpointOptimistic.has(id)) return true;
    if (tstatDeviceModeLock.has(id) || tstatFanModeLock.has(id) || tstatVaneLock.has(id) || tstatEcoLock.has(id)) return true;
    return !!(tstatSession?.modeLockUntil > Date.now() && tstatSession.ids?.includes(id));
  }

  function optimisticHoldMaps() {
    return [
      switchOptimistic, levelOptimistic, lockOptimistic, garageOptimistic, shadeOptimistic,
      fanOptimistic, valveOptimistic, musicOptimistic, setpointOptimistic,
      tstatDeviceModeLock, tstatFanModeLock, tstatVaneLock, tstatEcoLock,
    ];
  }

  function armOptimisticSettle(id, ms) {
    let slot = optimisticSettle.get(id);
    if (!slot) {
      slot = { gen: 0, timer: null, pollTimer: null, inflight: null };
      optimisticSettle.set(id, slot);
    }
    slot.gen += 1;
    const gen = slot.gen;
    if (slot.timer) clearTimeout(slot.timer);
    if (slot.pollTimer) clearTimeout(slot.pollTimer);
    slot.timer = setTimeout(() => {
      slot.timer = null;
      postCall("settleOptimisticDevice", id, gen);
    }, ms);
    if (deviceReportsSlow(id)) {
      slot.pollTimer = setTimeout(() => {
        slot.pollTimer = null;
        if (optimisticSettle.get(id)?.gen !== gen) return;
        if (!hasOptimisticHold(id)) return;
        postCall("kickDevicePoll", id);
      }, 1000);
    }
  }

  function releaseOptimisticHold(id) {
    if (hasOptimisticHold(id)) return;
    const slot = optimisticSettle.get(id);
    if (!slot) return;
    slot.gen += 1;
    if (slot.timer) clearTimeout(slot.timer);
    if (slot.pollTimer) clearTimeout(slot.pollTimer);
    slot.timer = null;
    slot.pollTimer = null;
  }

  function noteOptimisticExpiry(id, opt) {
    if (!opt || opt.checking) return;
    opt.checking = true;
    opt.until = Date.now() + 20000;
    postCall("settleOptimisticDevice", id);
  }

  function captureOptimistic(id) {
    const session = (tstatSession?.modeLockUntil > Date.now() && tstatSession.ids?.includes(id))
      ? { mode: tstatSession.lockedMode }
      : null;
    const snap = {
      sw: switchOptimistic.get(id) ? { ...switchOptimistic.get(id) } : null,
      lv: levelOptimistic.get(id) ? { ...levelOptimistic.get(id) } : null,
      lock: lockOptimistic.get(id) ? { ...lockOptimistic.get(id) } : null,
      garage: garageOptimistic.get(id) ? { ...garageOptimistic.get(id) } : null,
      shade: shadeOptimistic.get(id) ? { ...shadeOptimistic.get(id) } : null,
      fan: fanOptimistic.get(id) ? { ...fanOptimistic.get(id) } : null,
      valve: valveOptimistic.get(id) ? { ...valveOptimistic.get(id) } : null,
      music: musicOptimistic.get(id) ? { ...musicOptimistic.get(id) } : null,
      sp: setpointOptimistic.get(id) ? { ...setpointOptimistic.get(id) } : null,
      mode: tstatDeviceModeLock.get(id) ? { ...tstatDeviceModeLock.get(id) } : null,
      fanMode: tstatFanModeLock.get(id) ? { ...tstatFanModeLock.get(id) } : null,
      vane: tstatVaneLock.get(id) ? { ...tstatVaneLock.get(id) } : null,
      eco: tstatEcoLock.get(id) ? { ...tstatEcoLock.get(id) } : null,
      session,
    };
    if (!snap.sw && !snap.lv && !snap.lock && !snap.garage && !snap.shade && !snap.fan && !snap.valve && !snap.music && !snap.sp && !snap.mode && !snap.fanMode && !snap.vane && !snap.session) {
      return null;
    }
    return snap;
  }

  function restoreOptimisticSnapshot(id, snap) {
    if (!snap) return;
    if (snap.sw || snap.lv) {
      const dev = devices.find((d) => d.i === id) || outlets.find((d) => d.i === id);
      if (dev) {
        const prevS = snap.sw && snap.sw.prevS !== undefined ? snap.sw.prevS : snap.lv?.prevS;
        const prevL = snap.sw && snap.sw.prevL !== undefined ? snap.sw.prevL : snap.lv?.prevL;
        if (prevS !== undefined) dev.s = prevS;
        if (prevL !== undefined) dev.l = prevL;
      }
    }
    if (snap.lock) {
      const lock = locks.find((l) => l.i === id);
      if (lock) {
        if (snap.lock.prevLk !== undefined) lock.lk = snap.lock.prevLk;
        if (snap.lock.prevSt !== undefined) lock.st = snap.lock.prevSt;
      }
    }
    if (snap.garage) {
      const door = garageDoors.find((g) => g.i === id);
      if (door && snap.garage.prevSt !== undefined) door.st = snap.garage.prevSt;
    }
    if (snap.shade) {
      const shade = windowShades.find((s) => s.i === id);
      if (shade) {
        if (snap.shade.prevSt !== undefined) shade.st = snap.shade.prevSt;
        if (snap.shade.prevPos !== undefined) shade.pos = snap.shade.prevPos;
      }
    }
    if (snap.fan) {
      const fan = ceilingFans.find((f) => f.i === id);
      if (fan) {
        if (snap.fan.prevS !== undefined) fan.s = snap.fan.prevS;
        if (snap.fan.prevSp !== undefined) fan.sp = snap.fan.prevSp;
      }
    }
    if (snap.valve) {
      const valve = valves.find((v) => v.i === id);
      if (valve && snap.valve.prevSt !== undefined) valve.st = snap.valve.prevSt;
    }
    if (snap.music) {
      const dev = music.find((m) => m.i === id);
      if (dev) {
        if (snap.music.prevSt !== undefined) dev.st = snap.music.prevSt;
        if (snap.music.prevV !== undefined) dev.v = snap.music.prevV;
      }
    }
    if (snap.sp) {
      const t = thermostats.find((x) => x.i === id);
      if (t) {
        if (snap.sp.prevHsp !== undefined) t.hsp = snap.sp.prevHsp;
        if (snap.sp.prevCsp !== undefined) t.csp = snap.sp.prevCsp;
      }
    }
    const t = thermostats.find((x) => x.i === id);
    if (t && snap.mode) {
      if (snap.mode.prevTm !== undefined) t.tm = snap.mode.prevTm;
      if (snap.mode.prevOs !== undefined) t.os = snap.mode.prevOs;
    }
    if (t && snap.fanMode) {
      if (snap.fanMode.prevFm !== undefined) t.fm = snap.fanMode.prevFm;
      if (snap.fanMode.prevCfs !== undefined) t.cfs = snap.fanMode.prevCfs;
      if (snap.fanMode.prevOs !== undefined) t.os = snap.fanMode.prevOs;
    }
    if (t && snap.vane && snap.vane.prevVp !== undefined) t.vp = snap.vane.prevVp;
    if (t && snap.eco && snap.eco.prevEco !== undefined) t.eco = snap.eco.prevEco;
  }

  function dropOptimisticHolds(id, snap) {
    if (!snap || snap.sw) switchOptimistic.delete(id);
    if (!snap || snap.lv) levelOptimistic.delete(id);
    if (!snap || snap.lock) lockOptimistic.delete(id);
    if (!snap || snap.garage) garageOptimistic.delete(id);
    if (!snap || snap.shade) shadeOptimistic.delete(id);
    if (!snap || snap.fan) fanOptimistic.delete(id);
    if (!snap || snap.valve) valveOptimistic.delete(id);
    if (!snap || snap.music) musicOptimistic.delete(id);
    if (!snap || snap.sp) setpointOptimistic.delete(id);
    if (!snap || snap.mode) tstatDeviceModeLock.delete(id);
    if (!snap || snap.fanMode) tstatFanModeLock.delete(id);
    if (!snap || snap.vane) tstatVaneLock.delete(id);
    if (!snap || snap.eco) tstatEcoLock.delete(id);
    if (snap && (snap.mode || snap.session) && tstatSession?.ids?.includes(id)) tstatSession.modeLockUntil = 0;
  }

  function abandonOptimistic(id) {
    const snap = captureOptimistic(id);
    if (!snap) {
      releaseOptimisticHold(id);
      return;
    }
    restoreOptimisticSnapshot(id, snap);
    dropOptimisticHolds(id, null);
    if (tstatSession?.ids?.includes(id)) tstatSession.modeLockUntil = 0;
    const slot = optimisticSettle.get(id);
    if (slot) {
      slot.gen += 1;
      if (slot.timer) clearTimeout(slot.timer);
      if (slot.pollTimer) clearTimeout(slot.pollTimer);
      slot.timer = null;
      slot.pollTimer = null;
    }
    postCall("repaintOptimisticViews", id);
  }

  function setLevelOptimistic(id, level) {
    const prev = levelOptimistic.get(id);
    const sw = switchOptimistic.get(id);
    const dev = devices.find((d) => d.i === id);
    levelOptimistic.set(id, {
      level,
      until: Date.now() + LEVEL_OPTIMISTIC_MS,
      prevL: prev ? prev.prevL : (sw && sw.prevL !== undefined ? sw.prevL : dev?.l),
      prevS: prev ? prev.prevS : (sw && sw.prevS !== undefined ? sw.prevS : dev?.s),
    });
    armOptimisticSettle(id, LEVEL_OPTIMISTIC_MS);
  }

  function setSwitchOptimistic(id, s, l) {
    const prev = switchOptimistic.get(id);
    const dev = devices.find((d) => d.i === id) || outlets.find((d) => d.i === id);
    const entry = {
      s,
      until: Date.now() + LEVEL_OPTIMISTIC_MS,
      prevS: prev ? prev.prevS : dev?.s,
      prevL: prev ? prev.prevL : (dev && "l" in dev ? dev.l : undefined),
    };
    if (l !== undefined) entry.l = l;
    if (dev) {
      dev.s = s;
      if (l !== undefined && "l" in dev) dev.l = l;
    }
    switchOptimistic.set(id, entry);
    armOptimisticSettle(id, LEVEL_OPTIMISTIC_MS);
  }

  function clearSwitchOptimistic(id) {
    switchOptimistic.delete(id);
    releaseOptimisticHold(id);
  }

  function clearLevelOptimistic(id) {
    levelOptimistic.delete(id);
    releaseOptimisticHold(id);
  }

  function reapplySwitchOptimistic() {
    for (const [id, opt] of switchOptimistic) {
      const dev = devices.find((d) => d.i === id) || outlets.find((d) => d.i === id);
      if (!dev) {
        if (Date.now() >= opt.until) noteOptimisticExpiry(id, opt);
        continue;
      }
      const sMatch = !!dev.s === !!opt.s;
      const lMatch = opt.l === undefined || (opt.l === null && opt.s === 1) || dev.l === opt.l;
      if (sMatch && lMatch) {
        clearSwitchOptimistic(id);
        continue;
      }
      if (Date.now() >= opt.until) noteOptimisticExpiry(id, opt);
      dev.s = opt.s;
      if (opt.l !== undefined && "l" in dev) dev.l = opt.l;
    }
  }

  function effectiveSwitch(dev) {
    const opt = switchOptimistic.get(dev.i);
    if (opt && (opt.checking || Date.now() < opt.until)) return !!opt.s;
    return !!dev.s;
  }

  function effectiveLevel(dev) {
    const swOpt = switchOptimistic.get(dev.i);
    if (swOpt && (swOpt.checking || Date.now() < swOpt.until) && swOpt.l === null) return null;
    const opt = levelOptimistic.get(dev.i);
    if (opt && (opt.checking || Date.now() < opt.until)) return opt.level;
    return dev.l;
  }

  function setLockOptimistic(id, lk, st) {
    const prev = lockOptimistic.get(id);
    const lock = locks.find((l) => l.i === id);
    lockOptimistic.set(id, {
      lk,
      st,
      until: Date.now() + LOCK_OPTIMISTIC_MS,
      prevLk: prev ? prev.prevLk : lock?.lk,
      prevSt: prev ? prev.prevSt : lock?.st,
    });
    if (lock) {
      lock.lk = lk;
      lock.st = st;
    }
    armOptimisticSettle(id, LOCK_OPTIMISTIC_MS);
  }

  function clearLockOptimistic(id) {
    lockOptimistic.delete(id);
    releaseOptimisticHold(id);
  }

  function lockOptimisticSatisfied(opt, lock) {
    if (!opt || !lock) return false;
    if (!!lock.lk !== !!opt.lk) return false;
    const want = String(opt.st || "").toLowerCase();
    const got = String(lock.st || "").toLowerCase();
    if (want === "locking") return got === "locked";
    if (want === "unlocking") return got === "unlocked";
    return want === got;
  }

  function reapplyLockOptimistic() {
    for (const [id, opt] of lockOptimistic) {
      const lock = locks.find((l) => l.i === id);
      if (!lock) {
        if (Date.now() >= opt.until) noteOptimisticExpiry(id, opt);
        continue;
      }
      if (lockOptimisticSatisfied(opt, lock)) {
        clearLockOptimistic(id);
        continue;
      }
      if (Date.now() >= opt.until) noteOptimisticExpiry(id, opt);
      lock.lk = opt.lk;
      lock.st = opt.st;
    }
  }

  function effectiveLockState(lock) {
    const opt = lockOptimistic.get(lock.i);
    if (opt && (opt.checking || Date.now() < opt.until) && opt.st != null) return opt.st;
    return lock.st || "";
  }

  function effectiveLock(lock) {
    const st = String(effectiveLockState(lock) || "").toLowerCase();
    if (st === "locking" || st === "locked") return true;
    if (st === "unlocking" || st === "unlocked") return false;
    const opt = lockOptimistic.get(lock.i);
    if (opt && Date.now() < opt.until) return !!opt.lk;
    return !!lock.lk;
  }

  function lockIsMoving(lock) {
    const st = String(effectiveLockState(lock) || "").toLowerCase();
    return st === "locking" || st === "unlocking";
  }

  function lockStatusLabel(lock) {
    const st = String(effectiveLockState(lock) || "").toLowerCase();
    if (st === "locking") return "Locking…";
    if (st === "unlocking") return "Unlocking…";
    if (st === "jammed") return "Jammed";
    if (st === "unknown") return "Unknown";
    if (st === "unavailable") return "Unavailable";
    return effectiveLock(lock) ? "Locked" : "Unlocked";
  }

  function setGarageOptimistic(id, patch) {
    const prev = garageOptimistic.get(id);
    const door = garageDoors.find((g) => g.i === id);
    const entry = {
      st: patch.st != null ? patch.st : prev?.st,
      until: Date.now() + GARAGE_OPTIMISTIC_MS,
      prevSt: prev ? prev.prevSt : door?.st,
    };
    if (door && patch.st != null) door.st = patch.st;
    garageOptimistic.set(id, entry);
    armOptimisticSettle(id, GARAGE_OPTIMISTIC_MS);
  }

  function clearGarageOptimistic(id) {
    garageOptimistic.delete(id);
    releaseOptimisticHold(id);
  }

  function garageOptimisticSatisfied(opt, door) {
    if (!opt || !door || opt.st == null) return false;
    const want = String(opt.st);
    const got = String(door.st || "");
    // Opening/closing is still travel. Only the settled end releases the hold.
    if (want === "opening") return got === "open";
    if (want === "closing") return got === "closed";
    return want === got;
  }

  function reapplyGarageOptimistic() {
    for (const [id, opt] of garageOptimistic) {
      const door = garageDoors.find((g) => g.i === id);
      if (!door) {
        if (Date.now() >= opt.until) noteOptimisticExpiry(id, opt);
        continue;
      }
      if (garageOptimisticSatisfied(opt, door)) {
        clearGarageOptimistic(id);
        continue;
      }
      if (Date.now() >= opt.until) noteOptimisticExpiry(id, opt);
      if (opt.st != null) door.st = opt.st;
    }
  }

  function effectiveGarageState(door) {
    const opt = garageOptimistic.get(door.i);
    if (opt && (opt.checking || Date.now() < opt.until) && opt.st != null) return opt.st;
    return door.st || "unknown";
  }

  function garageIsOpen(door) {
    const st = effectiveGarageState(door);
    return st === "open" || st === "opening";
  }

  function garageIsMoving(door) {
    const st = effectiveGarageState(door);
    return st === "opening" || st === "closing";
  }

  function garageStatusLabel(door) {
    const st = effectiveGarageState(door);
    if (st === "opening") return "Opening…";
    if (st === "closing") return "Closing…";
    if (st === "open") return "Open";
    if (st === "closed") return "Closed";
    if (st === "unknown" || st === "unavailable") return st.charAt(0).toUpperCase() + st.slice(1);
    return st || "—";
  }

  function setShadeOptimistic(id, patch) {
    const prev = shadeOptimistic.get(id);
    const shade = windowShades.find((s) => s.i === id);
    const entry = {
      st: patch.st != null ? patch.st : prev?.st,
      pos: patch.pos != null ? patch.pos : prev?.pos,
      until: Date.now() + LEVEL_OPTIMISTIC_MS,
      prevSt: prev ? prev.prevSt : shade?.st,
      prevPos: prev ? prev.prevPos : shade?.pos,
    };
    if (shade) {
      if (patch.st != null) shade.st = patch.st;
      if (patch.pos != null) shade.pos = patch.pos;
    }
    shadeOptimistic.set(id, entry);
    armOptimisticSettle(id, LEVEL_OPTIMISTIC_MS);
  }

  function clearShadeOptimistic(id) {
    shadeOptimistic.delete(id);
    releaseOptimisticHold(id);
  }

  function shadeOptimisticSatisfied(opt, shade) {
    if (!opt || !shade) return false;
    if (opt.st != null) {
      const want = String(opt.st);
      const got = String(shade.st || "");
      if (want !== got) {
        // Hub often reports the settled state while we still hold opening/closing.
        if (!(want === "opening" && got === "open") && !(want === "closing" && got === "closed")) {
          return false;
        }
      }
    }
    if (opt.pos != null && shade.pos !== opt.pos) return false;
    return true;
  }

  function reapplyShadeOptimistic() {
    for (const [id, opt] of shadeOptimistic) {
      const shade = windowShades.find((s) => s.i === id);
      if (!shade) {
        if (Date.now() >= opt.until) noteOptimisticExpiry(id, opt);
        continue;
      }
      if (shadeOptimisticSatisfied(opt, shade)) {
        clearShadeOptimistic(id);
        continue;
      }
      if (Date.now() >= opt.until) noteOptimisticExpiry(id, opt);
      if (opt.st != null) shade.st = opt.st;
      if (opt.pos != null) shade.pos = opt.pos;
    }
  }

  function effectiveShadeState(shade) {
    const opt = shadeOptimistic.get(shade.i);
    if (opt && (opt.checking || Date.now() < opt.until) && opt.st != null) return opt.st;
    return shade.st || "unknown";
  }

  function effectiveShadePosition(shade) {
    const opt = shadeOptimistic.get(shade.i);
    if (opt && (opt.checking || Date.now() < opt.until) && opt.pos != null) return opt.pos;
    return shade.pos;
  }

  function applyShadeWsEvent(shade, name, value) {
    if (!shade) return false;
    const opt = shadeOptimistic.get(shade.i);
    if (opt && opt.until > Date.now()) return true;
    if (name === "windowShade" || name === "windowBlind") {
      shade.st = String(value || "");
    } else if (name === "position" || name === "level") {
      const pos = Math.round(Number(value));
      if (!isNaN(pos)) {
        shade.pos = pos;
        if (pos <= 0) shade.st = "closed";
        else if (pos >= 99) shade.st = "open";
        else shade.st = "partially open";
      }
    } else if (name === "switch") {
      const sw = String(value || "");
      if (sw === "on") shade.st = "open";
      else if (sw === "off") shade.st = "closed";
    } else return false;
    return true;
  }

  function refreshShadeViews() {
    if (postCall("currentCategory") === "blinds") postCall("refreshBlindsPopup");
    else if (postCall("currentCategory") === "favorites") postCall("refreshFavoritesPopup");
    if (shadeMasterPopup?.classList.contains("open")) postCall("updateShadeMasterBody");
  }

  function shadeIsMoving(shade) {
    const st = effectiveShadeState(shade);
    return st === "opening" || st === "closing";
  }

  function shadeHasPosition(shade) {
    return !!shade?.hasPos;
  }

  function shadeHasStop(shade) {
    return !!shade?.hasStop;
  }

  function shadeStatusLabel(shade) {
    const st = effectiveShadeState(shade);
    const pos = effectiveShadePosition(shade);
    const posText = shadeHasPosition(shade) && pos != null ? pos + "%" : null;
    if (st === "opening") return "Opening…";
    if (st === "closing") return "Closing…";
    if (st === "open") return posText ? posText + " · Open" : "Open";
    if (st === "closed") return posText ? posText + " · Closed" : "Closed";
    if (st === "partially open") return posText ? posText + " · Partially open" : "Partially open";
    if (st === "unknown" || st === "unavailable") return st.charAt(0).toUpperCase() + st.slice(1);
    return posText || st || "—";
  }

  function setFanOptimistic(id, patch) {
    const prev = fanOptimistic.get(id);
    const fan = ceilingFans.find((f) => f.i === id);
    const entry = {
      s: patch.s != null ? (patch.s ? 1 : 0) : prev?.s,
      sp: patch.sp != null ? patch.sp : prev?.sp,
      until: Date.now() + LEVEL_OPTIMISTIC_MS,
      prevS: prev ? prev.prevS : fan?.s,
      prevSp: prev ? prev.prevSp : fan?.sp,
    };
    if (fan) {
      if (patch.s != null) fan.s = patch.s ? 1 : 0;
      if (patch.sp != null) fan.sp = patch.sp;
    }
    fanOptimistic.set(id, entry);
    armOptimisticSettle(id, LEVEL_OPTIMISTIC_MS);
  }

  function clearFanOptimistic(id) {
    fanOptimistic.delete(id);
    releaseOptimisticHold(id);
  }

  function reapplyFanOptimistic() {
    for (const [id, opt] of fanOptimistic) {
      const fan = ceilingFans.find((f) => f.i === id);
      if (!fan) {
        if (Date.now() >= opt.until) noteOptimisticExpiry(id, opt);
        continue;
      }
      let matched = true;
      if (opt.s != null && !!fan.s !== !!opt.s) matched = false;
      if (opt.sp != null && String(fan.sp || "").toLowerCase() !== String(opt.sp).toLowerCase()) matched = false;
      if (matched) {
        clearFanOptimistic(id);
        continue;
      }
      if (Date.now() >= opt.until) noteOptimisticExpiry(id, opt);
      if (opt.s != null) fan.s = opt.s ? 1 : 0;
      if (opt.sp != null) fan.sp = opt.sp;
    }
  }

  function effectiveFanOn(fan) {
    const opt = fanOptimistic.get(fan.i);
    if (opt && (opt.checking || Date.now() < opt.until) && opt.s != null) return !!opt.s;
    return !!fan.s;
  }

  function effectiveFanSpeed(fan) {
    const opt = fanOptimistic.get(fan.i);
    if (opt && (opt.checking || Date.now() < opt.until) && opt.sp != null) return opt.sp;
    return fan.sp;
  }

  function ceilingFanSpeedLabel(sp) {
    const key = String(sp || "").trim().toLowerCase();
    if (!key) return "—";
    if (CEILING_FAN_SPEED_LABELS[key]) return CEILING_FAN_SPEED_LABELS[key];
    return key.replace(/(^|[-_\s])([a-z])/g, (_, a, b) => (a === "-" ? "-" : " ") + b.toUpperCase()).replace(/^ /, "");
  }

  function ceilingFanSpeeds(fan) {
    const list = parseList(fan?.supSp).map((s) => String(s).toLowerCase());
    const filtered = list.filter((s) => s && s !== "off" && s !== "on" && s !== "auto");
    if (filtered.length) {
      // Misparsed dim-level maps (e.g. 25,50,75) are not valid FanControl speeds.
      // Keep small numeric lists (1–6 DC fans). Anything >10 is almost certainly levels.
      const allNumeric = filtered.every((s) => /^\d+(\.\d+)?$/.test(s));
      const max = allNumeric ? Math.max(...filtered.map(Number)) : 0;
      if (allNumeric && max > 10) return CEILING_FAN_SPEED_ORDER.slice(0, 3);
      return filtered.slice().sort((a, b) => {
        const ia = CEILING_FAN_SPEED_ORDER.indexOf(a);
        const ib = CEILING_FAN_SPEED_ORDER.indexOf(b);
        if (ia >= 0 && ib >= 0) return ia - ib;
        if (ia >= 0) return -1;
        if (ib >= 0) return 1;
        return a.localeCompare(b, undefined, { numeric: true });
      });
    }
    return CEILING_FAN_SPEED_ORDER.slice(0, 3); // low, medium, high
  }

  function ceilingFanSupportsSpeed(fan, speed) {
    const sp = String(speed || "").toLowerCase();
    if (!sp || sp === "off") return true;
    return ceilingFanSpeeds(fan).includes(sp);
  }

  function sortCeilingFanSpeedTokens(speeds) {
    return speeds.slice().sort((a, b) => {
      const ia = CEILING_FAN_SPEED_ORDER.indexOf(a);
      const ib = CEILING_FAN_SPEED_ORDER.indexOf(b);
      if (ia >= 0 && ib >= 0) return ia - ib;
      if (ia >= 0) return -1;
      if (ib >= 0) return 1;
      return a.localeCompare(b, undefined, { numeric: true });
    });
  }

  function intersectionCeilingFanSpeeds(fans) {
    if (!fans.length) return [];
    let common = new Set(ceilingFanSpeeds(fans[0]).map((s) => String(s).toLowerCase()));
    for (let i = 1; i < fans.length; i++) {
      const supported = new Set(ceilingFanSpeeds(fans[i]).map((s) => String(s).toLowerCase()));
      common = new Set([...common].filter((s) => supported.has(s)));
      if (!common.size) break;
    }
    return sortCeilingFanSpeedTokens([...common]);
  }

  function unionCeilingFanSpeeds(fans) {
    const seen = new Set();
    const out = [];
    for (const fan of fans) {
      for (const sp of ceilingFanSpeeds(fan)) {
        const key = String(sp).toLowerCase();
        if (!seen.has(key)) {
          seen.add(key);
          out.push(key);
        }
      }
    }
    return sortCeilingFanSpeedTokens(out);
  }

  function allHouseCeilingFanSpeeds() {
    return unionCeilingFanSpeeds(ceilingFans);
  }

  function averageShadePosition(shades) {
    const list = shades || windowShades;
    const positioned = list.filter((s) => shadeHasPosition(s));
    if (!positioned.length) return 50;
    let sum = 0;
    for (const shade of positioned) {
      const pos = effectiveShadePosition(shade);
      sum += pos != null ? pos : 0;
    }
    return Math.round(sum / positioned.length);
  }

  const NAMED_FAN_SPIN_SEC = {
    low: 2.4,
    "medium-low": 2,
    medium: 1.6,
    "medium-high": 1.2,
    high: 0.9,
  };

  function fanSpinDuration(fan, speedKey) {
    const key = String(speedKey || "").toLowerCase();
    if (NAMED_FAN_SPIN_SEC[key] != null) return NAMED_FAN_SPIN_SEC[key];
    const speeds = ceilingFanSpeeds(fan);
    const idx = speeds.indexOf(key);
    const i = idx >= 0 ? idx : 0;
    const n = speeds.length;
    if (n <= 1) return 1.6;
    const slow = 2.4;
    const fast = 0.9;
    return slow - (i / (n - 1)) * (slow - fast);
  }

  function syncFanBladeSpin(powerEl, fan, on, speedKey) {
    const blades = powerEl && powerEl.querySelector(".fan-blades");
    if (!blades) return;
    if (!on) {
      blades.style.removeProperty("animation-duration");
      return;
    }
    blades.style.animationDuration = fanSpinDuration(fan, speedKey) + "s";
  }

  function fanStatusLabel(fan) {
    if (!effectiveFanOn(fan)) return "Off";
    return ceilingFanSpeedLabel(effectiveFanSpeed(fan));
  }

  function setValveOptimistic(id, patch) {
    const prev = valveOptimistic.get(id);
    const valve = valves.find((v) => v.i === id);
    const entry = {
      st: patch.st != null ? patch.st : prev?.st,
      until: Date.now() + LEVEL_OPTIMISTIC_MS,
      prevSt: prev ? prev.prevSt : valve?.st,
    };
    if (valve && patch.st != null) valve.st = patch.st;
    valveOptimistic.set(id, entry);
    armOptimisticSettle(id, LEVEL_OPTIMISTIC_MS);
  }

  function clearValveOptimistic(id) {
    valveOptimistic.delete(id);
    releaseOptimisticHold(id);
  }

  function reapplyValveOptimistic() {
    for (const [id, opt] of valveOptimistic) {
      const valve = valves.find((v) => v.i === id);
      if (!valve) {
        if (Date.now() >= opt.until) noteOptimisticExpiry(id, opt);
        continue;
      }
      if (opt.st != null && valve.st === opt.st) {
        clearValveOptimistic(id);
        continue;
      }
      if (Date.now() >= opt.until) noteOptimisticExpiry(id, opt);
      if (opt.st != null) valve.st = opt.st;
    }
  }

  function effectiveValveState(valve) {
    const opt = valveOptimistic.get(valve.i);
    if (opt && (opt.checking || Date.now() < opt.until) && opt.st != null) return opt.st;
    return valve.st || "unknown";
  }

  function valveIsMoving(valve) {
    const st = effectiveValveState(valve);
    return st === "opening" || st === "closing";
  }

  function normalizeValveForCard(valve) {
    const st = effectiveValveState(valve);
    return { i: valve.i, n: valve.n, r: valve.r, t: "valve", v: st, a: st === "open" ? 1 : 0, ex: [], _ref: valve };
  }

  function isMusicPlaying(st) {
    return st === "playing" || st === "transitioning" || st === "running";
  }

  function musicControls(dev) {
    const f = dev.f == null ? 127 : Number(dev.f);
    return {
      play: !!(f & 1),
      pause: !!(f & 2),
      stop: !!(f & 4),
      prev: !!(f & 8),
      next: !!(f & 16),
      volume: !!(f & 32),
      mute: !!(f & 64),
    };
  }

  function musicHasControls(dev) {
    const ctrl = musicControls(dev);
    return !!(ctrl.play || ctrl.pause || ctrl.stop || ctrl.prev || ctrl.next || ctrl.volume);
  }

  function effectiveMusicStatus(dev) {
    const opt = musicOptimistic.get(dev.i);
    if (opt && (opt.checking || Date.now() < opt.until) && opt.st != null) return opt.st;
    return dev.st || "idle";
  }

  function effectiveMusicVolume(dev) {
    const opt = musicOptimistic.get(dev.i);
    if (opt && (opt.checking || Date.now() < opt.until) && opt.v != null) return opt.v;
    return dev.v == null ? null : dev.v;
  }

  function musicStatusLabel(dev) {
    const st = effectiveMusicStatus(dev);
    if (st === "playing") return "Playing";
    if (st === "transitioning") return "Transitioning";
    if (st === "paused") return "Paused";
    if (st === "stopped") return "Stopped";
    return "Idle";
  }

  function setMusicOptimistic(id, patch) {
    const prev = musicOptimistic.get(id);
    const dev = music.find((m) => m.i === id);
    const entry = {
      st: patch.st ?? null,
      v: patch.v ?? null,
      until: Date.now() + LEVEL_OPTIMISTIC_MS,
      prevSt: prev ? prev.prevSt : dev?.st,
      prevV: prev ? prev.prevV : dev?.v,
    };
    if (dev) {
      if (patch.st != null) dev.st = patch.st;
      if (patch.v != null) dev.v = patch.v;
    }
    musicOptimistic.set(id, entry);
    armOptimisticSettle(id, LEVEL_OPTIMISTIC_MS);
  }

  function clearMusicOptimistic(id) {
    musicOptimistic.delete(id);
    releaseOptimisticHold(id);
  }

  function reapplyMusicOptimistic() {
    for (const [id, opt] of musicOptimistic) {
      const dev = music.find((m) => m.i === id);
      if (!dev) {
        if (Date.now() >= opt.until) noteOptimisticExpiry(id, opt);
        continue;
      }
      const stMatch = opt.st == null || dev.st === opt.st;
      const vMatch = opt.v == null || dev.v === opt.v;
      if (stMatch && vMatch) {
        clearMusicOptimistic(id);
        continue;
      }
      if (Date.now() >= opt.until) noteOptimisticExpiry(id, opt);
      if (opt.st != null) dev.st = opt.st;
      if (opt.v != null) dev.v = opt.v;
    }
  }


  function setSetpointOptimistic(id, patch) {
    const prev = setpointOptimistic.get(id);
    const t = thermostats.find((x) => x.i === id);
    const entry = {
      hsp: patch.hsp ?? null,
      csp: patch.csp ?? null,
      until: Date.now() + LEVEL_OPTIMISTIC_MS,
      prevHsp: prev ? prev.prevHsp : t?.hsp,
      prevCsp: prev ? prev.prevCsp : t?.csp,
    };
    if (t) {
      if (patch.hsp != null) t.hsp = patch.hsp;
      if (patch.csp != null) t.csp = patch.csp;
    }
    setpointOptimistic.set(id, entry);
    armOptimisticSettle(id, LEVEL_OPTIMISTIC_MS);
  }

  function clearSetpointOptimistic(id) {
    setpointOptimistic.delete(id);
    releaseOptimisticHold(id);
  }

  function reapplySetpointOptimistic() {
    for (const [id, opt] of setpointOptimistic) {
      const t = thermostats.find((x) => x.i === id);
      if (!t) {
        if (Date.now() >= opt.until) noteOptimisticExpiry(id, opt);
        continue;
      }
      const hspMatch = opt.hsp == null || t.hsp === opt.hsp;
      const cspMatch = opt.csp == null || t.csp === opt.csp;
      if (hspMatch && cspMatch) {
        clearSetpointOptimistic(id);
        continue;
      }
      if (Date.now() >= opt.until) noteOptimisticExpiry(id, opt);
      if (opt.hsp != null) t.hsp = opt.hsp;
      if (opt.csp != null) t.csp = opt.csp;
    }
  }

  function applyTstatSetpoints(t, { hsp, csp }) {
    const opt = setpointOptimistic.get(t.i);
    if (hsp != null && (!opt || Date.now() >= opt.until || opt.hsp == null)) {
      t.hsp = Number(hsp);
    }
    if (csp != null && (!opt || Date.now() >= opt.until || opt.csp == null)) {
      t.csp = Number(csp);
    }
    if (opt && Date.now() < opt.until) {
      if (opt.hsp != null) t.hsp = opt.hsp;
      if (opt.csp != null) t.csp = opt.csp;
      const hspOk = opt.hsp == null || (hsp != null && Number(hsp) === opt.hsp);
      const cspOk = opt.csp == null || (csp != null && Number(csp) === opt.csp);
      if (hspOk && cspOk) clearSetpointOptimistic(t.i);
    }
  }

  function drawRgbWheel(canvas) {
    const ctx = canvas.getContext("2d");
    if (rgbWheelCache) {
      ctx.drawImage(rgbWheelCache, 0, 0);
      return;
    }
    const size = canvas.width;
    const cx = size / 2;
    const cy = size / 2;
    const radius = size / 2;
    const off = document.createElement("canvas");
    off.width = size;
    off.height = size;
    const offCtx = off.getContext("2d");
    const img = offCtx.createImageData(size, size);
    const data = img.data;
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const dx = x + 0.5 - cx;
        const dy = y + 0.5 - cy;
        const dist = Math.sqrt(dx * dx + dy * dy);
        const idx = (y * size + x) * 4;
        if (dist > radius) {
          data[idx + 3] = 0;
          continue;
        }
        const { h, s } = posToHs(cx, cy, x + 0.5, y + 0.5, radius);
        const [r, g, b] = hsToRgb(h, s);
        data[idx] = r;
        data[idx + 1] = g;
        data[idx + 2] = b;
        data[idx + 3] = 255;
      }
    }
    offCtx.putImageData(img, 0, 0);
    rgbWheelCache = off;
    ctx.drawImage(off, 0, 0);
  }

  const activeSlideGestures = [];

  function cancelAllSlideGestures() {
    while (activeSlideGestures.length) activeSlideGestures[0]();
  }

  function appendPopup(el) {
    document.documentElement.appendChild(el);
  }

  function bindPopupDismiss(overlay, panel, closeBtn, onClose) {
    overlay.addEventListener("click", (e) => {
      if (e.target === overlay) onClose();
    });
    if (panel) panel.addEventListener("click", (e) => e.stopPropagation());
    if (closeBtn) {
      closeBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        onClose();
      });
    }
  }

  function supportedModes(t) {
    if (t?.supM == null) return TSTAT_DEFAULT_MODES;
    return parseList(t.supM);
  }

  // All-thermostats bulk control: drivers may omit supportedThermostatModes, but we
  // still need mode buttons so the user can pick heat/cool before setpoints work.
  function tstatControlModes(t) {
    const modes = supportedModes(t);
    if (modes.length || !t?._central) return modes;
    return TSTAT_DEFAULT_MODES;
  }

  function supportedFanModes(t) {
    // Match Hubitat dashboards: no supportedThermostatFanModes → no fan controls.
    // null/undefined/"" all mean no supported fan modes.
    if (t?.supFM == null) return [];
    return parseList(t.supFM);
  }

  function deviceHasFanSpeed(t) {
    return !!(t?.hasFs || parseList(t?.fsLev).length);
  }

  function supportedFanSpeeds(t) {
    const list = parseList(t?.fsLev);
    if (list.length) return list;
    return deviceHasFanSpeed(t) ? FAN_SPEED_OPTS.map((o) => o.key) : [];
  }

  function showFanSpeedControls(t) {
    return String(t?.fm || "").toLowerCase() === "on" && deviceHasFanSpeed(t);
  }

  function deviceHasComfortFan(t) {
    if (t?.hasCfs) return true;
    const list = supportedFanModes(t);
    return list.some((k) => !STANDARD_FAN_MODE_KEYS.includes(String(k).toLowerCase()));
  }

  function deviceHasVane(t) {
    return !!(t?.hasVp || parseList(t?.vpLev).length);
  }

  function comfortFanSpeeds(t) {
    const list = supportedFanModes(t);
    if (list.length) return list;
    return deviceHasComfortFan(t) ? COMFORT_FAN_SPEED_OPTS.map((o) => o.key) : [];
  }

  function supportedVanePositions(t) {
    const list = parseList(t?.vpLev);
    if (list.length) return list;
    return deviceHasVane(t) ? VANE_POSITION_OPTS.map((o) => o.key) : [];
  }

  function tstatChoiceLabel(opts, key) {
    const k = String(key || "").toLowerCase();
    const hit = opts.find((o) => o.key === k);
    if (hit) return hit.label;
    if (!k) return "—";
    return k.charAt(0).toUpperCase() + k.slice(1);
  }

  function comfortFanValue(t) {
    return String(t?.cfs || t?.fm || "").toLowerCase();
  }

  function fanModeActive(fm) {
    const m = String(fm || "").toLowerCase();
    return m === "on" || m === "circulate";
  }

  function tstatSectionLabel(text) {
    const el = ce("div", "tstat-section-label");
    el.textContent = text;
    return el;
  }

  // icon color: mode-driven (off=gray, heat=red, cool=blue, fan=white),
  // with auto falling back to operating state, and fan-on overriding to white
  function tstatStateClass(t) {
    const os = String(t?.os || "").toLowerCase();
    const tm = String(t?.tm || "").toLowerCase();
    const fmOn = !!(t?.hasFm && fanModeActive(t.fm));
    if (postCall("tstatEcoOn", t) && tm !== "off") return "state-eco";
    if (tm === "heat" || tm === "emergency heat") return "state-heat";
    if (tm === "cool" || tm === "dry") return "state-cool";
    if (tm === "fan") return "state-fan";
    if (tm === "auto") {
      if (os === "heating" || os === "pending heat") return "state-heat";
      if (os === "cooling" || os === "pending cool") return "state-cool";
      if (fmOn || os === "fan" || os === "fan only") return "state-fan";
      return "state-off";
    }
    if (fmOn) return "state-fan"; // fan-only while "off"
    return "state-off";
  }

  function formatRoomTemp(device) {
    const reading = sensorTemperatureReading(device);
    if (!reading) return "—";
    return Math.round(reading.temp) + tstatTempSuffix(reading.u);
  }

  function roomClimateInfo(rid) {
    const key = normalizeRoomId(rid);
    const thermos = thermoByRoom.get(key);
    if (thermos?.length) return { device: thermos[0], controllable: true };
    const sensors = sensorByRoom.get(key);
    if (sensors?.length) return { device: sensors[0], controllable: false };
    return null;
  }

  function roomHasClimate(rid) {
    const key = normalizeRoomId(rid);
    return thermoByRoom.has(key) || sensorByRoom.has(key);
  }

  // pick the most "active" thermostat in a room for the icon color
  function roomTstatState(rid) {
    const list = thermoByRoom.get(normalizeRoomId(rid)) || [];
    const rank = { "state-heat": 4, "state-cool": 3, "state-eco": 2, "state-fan": 1, "state-off": 0 };
    let best = "state-off";
    for (const t of list) {
      const cls = tstatStateClass(t);
      if (rank[cls] > rank[best]) best = cls;
    }
    return best;
  }

  function isFavorite(id) {
    return favorites.includes(Number(id));
  }

  function syncFavButton(btn, id) {
    if (!btn) return;
    const on = isFavorite(id);
    btn.classList.toggle("active", on);
    btn.setAttribute("aria-pressed", on ? "true" : "false");
    btn.setAttribute("aria-label", on ? "Remove from favorites" : "Add to favorites");
  }

  function isFavoriteableDeviceId(id) {
    const numId = Number(id);
    if (!Number.isFinite(numId) || numId < 0) return false;
    return devices.some((d) => d.i === numId)
      || outlets.some((o) => o.i === numId)
      || thermostats.some((t) => t.i === numId)
      || tempSensors.some((t) => t.i === numId)
      || sensors.some((s) => s.i === numId)
      || music.some((m) => m.i === numId)
      || locks.some((l) => l.i === numId)
      || garageDoors.some((g) => g.i === numId)
      || windowShades.some((s) => s.i === numId)
      || ceilingFans.some((f) => f.i === numId)
      || valves.some((v) => v.i === numId);
  }

  function centralThermostatsSorted() {
    return thermostats.slice().sort((a, b) => {
      const labelA = postCall("roomLabel", a.r) || String(a.r ?? "");
      const labelB = postCall("roomLabel", b.r) || String(b.r ?? "");
      const ra = labelA.localeCompare(labelB);
      if (ra !== 0) return ra;
      return String(a.n || "").localeCompare(String(b.n || ""), undefined, { sensitivity: "base", numeric: true });
    });
  }

  function buildCentralTstat(selectedThermostats, unitHint) {
    const first = selectedThermostats[0];
    const union = (arr) => [...new Set(arr.flat())];
    return {
      i: -1, n: "All Thermostats", r: null,
      tm: "", os: "", hsp: null, csp: null, temp: null, u: first?.u ?? unitHint,
      hasFm: selectedThermostats.some((t) => t.hasFm), fm: "",
      hasFs: selectedThermostats.some(deviceHasFanSpeed), fs: "",
      fsLev: union(selectedThermostats.map(supportedFanSpeeds)).join(","),
      supM: union(selectedThermostats.map(supportedModes)).join(","),
      supFM: union(selectedThermostats.map(supportedFanModes)).join(","),
      hasCm: selectedThermostats.some((t) => t.hasCm),
      hasCfs: selectedThermostats.some(deviceHasComfortFan), cfs: "",
      hasVp: selectedThermostats.some(deviceHasVane), vp: "",
      vpLev: union(selectedThermostats.map(supportedVanePositions)).join(","),
      _central: true,
    };
  }

  function postCall(name, ...args) {
    const fn = globalThis.__MLD?.[name];
    if (typeof fn === "function") return fn(...args);
  }


  // ---------- Dashboard session + API (bootstrap) ----------

  function loadDashSession() {
    try {
      dashSession = localStorage.getItem(DASH_SESSION_STORAGE_KEY) || "";
      dashSessionExpiresAt = Number(localStorage.getItem(DASH_SESSION_EXPIRES_KEY)) || 0;
    } catch {
      dashSession = "";
      dashSessionExpiresAt = 0;
    }
    publishMld({ dashSession: dashSession, dashSessionExpiresAt: dashSessionExpiresAt });
  }

  function saveDashSession(session, expiresAt) {
    dashSession = String(session || "");
    const exp = Number(expiresAt);
    dashSessionExpiresAt = Number.isFinite(exp) && exp > 0 ? exp : 0;
    try {
      if (dashSession) {
        localStorage.setItem(DASH_SESSION_STORAGE_KEY, dashSession);
        localStorage.setItem(DASH_SESSION_EXPIRES_KEY, String(dashSessionExpiresAt));
      } else {
        localStorage.removeItem(DASH_SESSION_STORAGE_KEY);
        localStorage.removeItem(DASH_SESSION_EXPIRES_KEY);
      }
    } catch {}
    publishMld({ dashSession: dashSession, dashSessionExpiresAt: dashSessionExpiresAt });
  }

  function clearDashSession() {
    saveDashSession("", 0);
  }

  function isDashSessionFresh() {
    return !!dashSession && dashSessionExpiresAt > Date.now();
  }

  let dashSessionRenewInFlight = null;
  let dashSessionLastRenewAt = 0;
  const DASH_SESSION_RENEW_MIN_INTERVAL_MS = 60 * 60 * 1000; // at most hourly

  async function renewDashSessionFromServer(force) {
    if (!dashSession || !isDashSessionFresh()) return false;
    const now = Date.now();
    if (!force && now - dashSessionLastRenewAt < DASH_SESSION_RENEW_MIN_INTERVAL_MS) return true;
    if (dashSessionRenewInFlight) return dashSessionRenewInFlight;
    dashSessionRenewInFlight = (async () => {
      try {
        const r = await fetchWithTimeout(withToken("auth/renew"), {
          cache: "no-store",
          headers: { Accept: "application/json" },
        });
        if (r.status === 401) {
          clearDashSession();
          return false;
        }
        if (!r.ok) return false;
        const data = await r.json();
        if (data?.required === false) {
          postCall("syncDashboardAuthState", false);
          return false;
        }
        applyDashSessionFromResponse(data);
        dashSessionLastRenewAt = Date.now();
        return isDashSessionFresh();
      } catch {
        return false;
      } finally {
        dashSessionRenewInFlight = null;
      }
    })();
    return dashSessionRenewInFlight;
  }

  function slideDashSessionExpiry() {
    if (!dashSession) return;
    // Server is authoritative — ask it to slide the 7-day window (throttled).
    renewDashSessionFromServer(false);
  }

  function applyDashSessionFromResponse(data) {
    if (!data) return;
    const session = data.session || data.dashSession;
    if (!session) return;
    const expiresAt = data.expiresAt ?? data.dashSessionExpiresAt;
    saveDashSession(session, expiresAt);
  }

  function isDashboardGateOpen() {
    return !!document.querySelector(".dash-gate-popup.open");
  }

  function setupDashSessionActivityRenewal() {
    if (dashSessionActivityBound) return;
    dashSessionActivityBound = true;
    const renew = () => {
      if (!isDashSessionFresh()) return;
      slideDashSessionExpiry();
    };
    document.addEventListener("pointerdown", () => {
      renew();
      postCall("unlockNotifAudio");
    }, { passive: true });
    document.addEventListener("keydown", renew);
    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState === "visible") renewDashSessionFromServer(true);
    });
  }


  // ---------- API (OAuth: access_token required on every request, especially cloud) ----------
  const ACCESS_TOKEN = (() => {
    try { return new URLSearchParams(location.search).get("access_token") || ""; }
    catch { return ""; }
  })();

  function withToken(path) {
    if (!dashSession) loadDashSession();
    const parts = [];
    if (ACCESS_TOKEN) parts.push("access_token=" + encodeURIComponent(ACCESS_TOKEN));
    if (dashSession && isDashSessionFresh()) {
      parts.push("dash_session=" + encodeURIComponent(dashSession));
    }
    if (!parts.length) return path;
    const sep = path.indexOf("?") >= 0 ? "&" : "?";
    return path + sep + parts.join("&");
  }

  // Service worker script URL must stay stable (OAuth token only — never dash_session).
  function withOAuthToken(path) {
    if (!ACCESS_TOKEN) return path;
    const sep = path.indexOf("?") >= 0 ? "&" : "?";
    return path + sep + "access_token=" + encodeURIComponent(ACCESS_TOKEN);
  }

  function registerServiceWorkerForPwa() {
    if (location.protocol !== "https:" || !("serviceWorker" in navigator)) return;
    // Register from the first JS chunk so Chrome sees a controlling SW before install checks.
    navigator.serviceWorker.register(withOAuthToken("sw.js"), { scope: "./" }).catch((err) => {
      console.warn("mDash: service worker registration failed (PWA install may not work)", err);
    });
  }
  registerServiceWorkerForPwa();

  // Shared by reference across script chunks. Do not reassign this object.
  const installState = { evt: null, dismissed: false, installed: false };
  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault();
    if (installState.installed) return;
    installState.evt = e;
    installState.dismissed = false;
    postCall("updateInstallMenuUI");
  });
  window.addEventListener("appinstalled", () => {
    installState.evt = null;
    installState.installed = true;
    installState.dismissed = false;
    postCall("updateInstallMenuUI");
  });

  async function fetchWithTimeout(url, opts = {}, ms = 15000) {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), ms);
    try {
      return await fetch(url, { ...opts, signal: ctrl.signal });
    } finally {
      clearTimeout(timer);
    }
  }

  async function getJson(url, authPass, timeoutMs) {
    const pass = authPass || 0;
    const ms = timeoutMs || 15000;
    let r;
    try {
      r = await fetchWithTimeout(withToken(url), { cache: "no-store", headers: { "Accept": "application/json" } }, ms);
    } catch (e) {
      if (e?.name === "AbortError") {
        const err = new Error("timed out");
        err.code = "timeout";
        throw err;
      }
      const err = new Error(e?.message || "network error");
      err.code = "network";
      throw err;
    }
    if (r.status === 401) {
      if (await continueAfterDashboard401(pass)) return getJson(url, pass + 1, ms);
      const err = new Error("auth required");
      err.code = "auth_required";
      throw err;
    }
    if (!r.ok) {
      const err = new Error("HTTP " + r.status);
      err.status = r.status;
      throw err;
    }
    let data;
    try {
      data = await r.json();
    } catch {
      const err = new Error("invalid JSON (response may exceed Hubitat Cloud ~128 KB limit)");
      err.code = "bad_json";
      throw err;
    }
    applyDashSessionFromResponse(data);
    return data;
  }

  async function fetchData() {
    const fetchSeq = postCall("beginDataFetch");
    const d = await getJson("data");
    if (d && fetchSeq != null) d.__fetchSeq = fetchSeq;
    if (postCall("isCurrentDataFetch", d) === false) return d;
    if (d && typeof d.dashboardPasswordRequired === "boolean") {
      postCall("syncDashboardAuthState", !!d.dashboardPasswordRequired);
    }
    applyHtmlCatalogFromData(d);
    if (d && d.config) {
      if (d.config.pollIntervalMs) cfg.pollIntervalMs = d.config.pollIntervalMs;
      if (typeof d.config.useWebSocket === "boolean") cfg.useWebSocket = d.config.useWebSocket;
      if (d.config.dashboardName != null) postCall("applyDashboardName", d.config.dashboardName);
      if (d.config.defaultTab != null) {
        const s = String(d.config.defaultTab || "").trim();
        cfg.defaultTab = (s === "lights" || TAB_CATEGORIES.has(s)) ? s : "lights";
      }
      if (!reorderMode && Array.isArray(d.config.roomOrder)) {
        cfg.roomOrder = d.config.roomOrder.length ? d.config.roomOrder : null;
      }
      if (!reorderMode && Array.isArray(d.config.navOrder)) {
        cfg.navOrder = d.config.navOrder.length ? d.config.navOrder : null;
        postCall("applyNavOrder", postCall("getDisplayNavOrder"));
      }
      if (!reorderMode && Array.isArray(d.config.cameraOrder)) {
        cfg.cameraOrder = d.config.cameraOrder.length ? d.config.cameraOrder : null;
      }
      if (!reorderMode && Array.isArray(d.config.thermostatOrder)) {
        cfg.thermostatOrder = d.config.thermostatOrder.length ? d.config.thermostatOrder : null;
      }
      if (d.config.localUrl != null) cfg.localUrl = String(d.config.localUrl || "");
      if (d.config.cloudUrl != null) cfg.cloudUrl = String(d.config.cloudUrl || "");
      if (Array.isArray(d.config.favorites) && d.config.favoriteSizes) {
        primeFavoriteSizesFromConfig(d.config.favorites, d.config.favoriteSizes);
      }
      applyEmbedConfigFromData(d, { allowDuringReorder: true });
    }
    if (globalThis.__MLD) {
      const schedHook = globalThis.__MLD["applySchedules" + "FromData"];
      if (typeof schedHook === "function") schedHook(d);
    }
    postCall("applyRenameNameHolds", d);
    return d;
  }

  // True when the caller should send the request again. A rejected session
  // reloads once, then asks for the password. The command itself must not flash
  // "auth required" — the password dialog is the recovery.
  async function continueAfterDashboard401(pass) {
    const n = pass || 0;
    if (n >= 2) return false;
    if (n === 0) {
      loadDashSession();
      if (isDashSessionFresh()) return true;
    }
    clearDashSession();
    await postCall("ensureDashboardAccess");
    return isDashSessionFresh();
  }

  async function sendCmd(id, cmd, val, pin, authPass) {
    const holdGen = OPTIMISTIC_FAIL_CMDS.has(cmd) ? optimisticSettle.get(id)?.gen : undefined;
    const dropHold = () => {
      if (holdGen == null) return;
      if (optimisticSettle.get(id)?.gen !== holdGen) return;
      abandonOptimistic(id);
    };
    let url = "cmd?id=" + id + "&c=" + encodeURIComponent(cmd);
    if (val != null) url += "&v=" + encodeURIComponent(val);
    if (pin != null && pin !== "") url += "&pin=" + encodeURIComponent(pin);
    try {
      const r = await fetch(withToken(url), { cache: "no-store" });
      if (r.status === 401) {
        if (await continueAfterDashboard401(authPass)) return sendCmd(id, cmd, val, pin, (authPass || 0) + 1);
        dropHold();
        return { ok: false, status: 401, error: "auth required" };
      }
      if (!r.ok) {
        let msg = "Command failed";
        try {
          const body = await r.json();
          if (body?.error) msg = String(body.error);
        } catch {}
        if (msg === "wrong pin") postCall("flash", "Wrong PIN. Try again.", true, true);
        else if (r.status !== 403) postCall("flash", msg, true);
        dropHold();
        return { ok: false, status: r.status, error: msg };
      }
      return { ok: true };
    } catch (e) {
      postCall("flash", "Command failed", true);
      dropHold();
      return { ok: false };
    }
  }

  async function sendCmdBatch(commands) {
    if (!commands.length) return { ok: true, failed: 0 };
    if (commands.length === 1) {
      const c = commands[0];
      const result = await sendCmd(c.id, c.cmd, c.val);
      return { ok: result.ok, failed: result.ok ? 0 : 1, total: 1 };
    }
    try {
      const body = {
        commands: commands.map((c) => ({
          id: c.id,
          c: c.cmd,
          v: c.val == null ? null : c.val,
        })),
      };
      const r = await fetch(withToken("cmd/batch"), {
        method: "POST",
        cache: "no-store",
        headers: { "Content-Type": "application/json", "Accept": "application/json" },
        body: JSON.stringify(body),
      });
      let data = null;
      try { data = await r.json(); } catch {}
      if (!r.ok || !data) {
        postCall("flash", "Command failed", true);
        return { ok: false, failed: commands.length, total: commands.length };
      }
      if (data.failed > 0) {
        postCall("flash", data.failed + " of " + data.total + " command(s) failed", true);
      }
      return data;
    } catch (e) {
      postCall("flash", "Command failed", true);
      return { ok: false, failed: commands.length, total: commands.length };
    }
  }

  function publishMld(patch) {
    const m = globalThis.__MLD;
    if (m) Object.assign(m, patch);
  }


  // Sensors (other-sensor pickers): [{i,n,r,t,v,a,ex:[{k,v,u?}]}]
  let sensors = [];
  const sensorCardMap = new Map(); // id -> { el, heroEl, pillEl, pillTxt, dot, footEl, batteryEl, favBtn, t, i }
  const sensorRoomEls = new Map(); // roomId -> { card, body, meta }
  const favSensorMap = new Map(); // id -> sensor card rec (favorites popup)
  const favMusicMap = new Map(); // id -> music row rec (favorites popup)
  const favLockMap = new Map(); // id -> lock row rec (favorites popup)
  const favGarageMap = new Map(); // id -> garage row rec (favorites popup)
  const favShadeMap = new Map(); // id -> shade tile rec (favorites popup)
  const favFanMap = new Map(); // id -> fan tile rec (favorites popup)
  const fansPopupMap = new Map(); // id -> fan tile rec (fans popup/tab)
  let fansPopupSig = "";
  const shadePopupMap = new Map(); // id -> shade tile rec (blinds popup/tab)
  let blindsPopupSig = "";
  let sensorsPopupSig = "";
  const sensorTypeFilter = new Set(); // empty = show all types
  let sensorFilterOpen = false;
  let sensorFilterChipsEl = null;
  let sensorFilterBtnEl = null;
  let sensorFilterEmptyEl = null;

  // Mutate exported arrays/maps in place so part1 closures stay in sync after the JS split.
  function replaceList(list, next) {
    list.length = 0;
    const items = Array.isArray(next) ? next : [];
    if (items.length) list.push(...items);
  }

  function repopulateThermoByRoom() {
    thermoByRoom.clear();
    for (const t of thermostats) {
      const rid = normalizeRoomId(t.r);
      if (!thermoByRoom.has(rid)) thermoByRoom.set(rid, []);
      thermoByRoom.get(rid).push(t);
    }
  }

  function repopulateSensorByRoom() {
    sensorByRoom.clear();
    for (const [rid, list] of climateSensorsByRoom(tempSensors, sensors)) {
      sensorByRoom.set(rid, list);
    }
  }

  function syncRoomMap() {
    roomMap.clear();
    for (const r of rooms) roomMap.set(r.id, r.name);
  }

  function renameableDevice(id) {
    const nid = Number(id);
    for (const list of [devices, outlets, windowShades, ceilingFans, thermostats, music, sensors, tempSensors, valves]) {
      const hit = list?.find?.((d) => Number(d.i) === nid);
      if (hit) return hit;
    }
    return null;
  }

  function showRenamed(dev) {
    const full = dev.n || "";
    const id = String(dev.i);
    document.querySelectorAll(`[data-id="${id}"], [data-tstat-id="${id}"]`).forEach((root) => {
      root.dataset.name = full.toLowerCase();
      const nameEl = root.querySelector(".tile-name, .quick-fav-name, .music-name, .sensor-card-name, .quick-fav-tstat-name");
      if (!nameEl) return;
      const strip = !!root.closest("#rooms") || (!!root.closest(".sensor-room, .quick-body-sensors") && !root.closest(".quick-fav-grid"));
      const rid = normalizeRoomId(dev.r);
      const shown = strip && rid !== -1 ? (stripRoomPrefix(full, roomMap.get(rid)) || full) : full;
      nameEl.textContent = shown;
      if (full && shown !== full) nameEl.title = full;
      else nameEl.removeAttribute("title");
    });
  }

  // ---------- render ----------
  // __MLD_SPLIT_CORE__

  function ensureColorPopup() {
    if (colorPopup) return colorPopup;
    colorPopup = ce("div", "ct-popup");
    colorPopup.hidden = true;
    colorPopup.setAttribute("role", "dialog");
    colorPopup.setAttribute("aria-modal", "true");
    colorPopup.setAttribute("aria-label", "Light settings");
    const panel = ce("div", "ct-panel");
    const head = ce("div", "ct-head");
    const leading = ce("div", "ct-head-leading");
    const title = ce("div", "ct-title");
    const value = ce("div", "ct-value");
    const closeBtn = ce("button", "ct-close");
    closeBtn.type = "button";
    closeBtn.setAttribute("aria-label", "Close light settings");
    closeBtn.textContent = "×";
    leading.appendChild(title);
    leading.appendChild(value);
    head.appendChild(leading);
    head.appendChild(closeBtn);

    const tabs = ce("div", "ct-tabs");
    const tabCt = ce("button", "ct-tab");
    tabCt.type = "button";
    tabCt.textContent = "White";
    tabCt.dataset.tab = "ct";
    const tabRgb = ce("button", "ct-tab");
    tabRgb.type = "button";
    tabRgb.textContent = "RGB";
    tabRgb.dataset.tab = "rgb";
    tabs.appendChild(tabCt);
    tabs.appendChild(tabRgb);
    const tabLevel = ce("button", "ct-tab");
    tabLevel.type = "button";
    tabLevel.textContent = "Brightness";
    tabLevel.dataset.tab = "level";
    tabs.appendChild(tabLevel);

    const paneCt = ce("div", "ct-pane ct-pane-ct");
    const track = ce("div", "ct-track");
    const thumb = ce("div", "ct-thumb");
    track.appendChild(thumb);
    paneCt.appendChild(track);
    const ctPresets = ce("div", "ct-presets");
    for (const k of CT_PRESETS) {
      const btn = ce("button", "ct-preset");
      btn.type = "button";
      btn.dataset.k = String(k);
      btn.setAttribute("aria-label", k + " Kelvin");
      btn.style.background = kelvinSwatchColor(k);
      const label = ce("span", "ct-preset-k");
      label.textContent = String(k);
      btn.appendChild(label);
      ctPresets.appendChild(btn);
    }
    paneCt.appendChild(ctPresets);

    const paneRgb = ce("div", "ct-pane ct-pane-rgb");
    const wheelWrap = ce("div", "rgb-wheel-wrap");
    const canvas = ce("canvas", "rgb-wheel");
    canvas.width = RGB_WHEEL_SIZE;
    canvas.height = RGB_WHEEL_SIZE;
    const cursor = ce("div", "rgb-cursor");
    wheelWrap.appendChild(canvas);
    wheelWrap.appendChild(cursor);
    const presets = ce("div", "rgb-presets");
    for (const p of RGB_PRESETS) {
      const sw = ce("button", "rgb-swatch");
      sw.type = "button";
      sw.setAttribute("aria-label", p.label);
      sw.style.background = hsToHex(p.h, p.s);
      sw.dataset.h = String(p.h);
      sw.dataset.s = String(p.s);
      presets.appendChild(sw);
    }
    paneRgb.appendChild(wheelWrap);
    paneRgb.appendChild(presets);

    const paneLevel = ce("div", "ct-pane ct-pane-level");
    const levelTrack = ce("div", "level-track");
    const levelInner = ce("div", "level-track-inner");
    const levelDim = ce("div", "level-dim");
    const levelThumb = ce("div", "level-thumb");
    levelInner.appendChild(levelDim);
    levelTrack.appendChild(levelInner);
    levelTrack.appendChild(levelThumb);
    paneLevel.appendChild(levelTrack);
    const levelPresets = ce("div", "level-presets");
    for (const pct of LEVEL_PRESETS) {
      const btn = ce("button", "level-preset");
      btn.type = "button";
      btn.dataset.l = String(pct);
      btn.setAttribute("aria-label", pct + " percent brightness");
      const label = ce("span", "level-preset-pct");
      label.textContent = pct + "%";
      btn.appendChild(label);
      levelPresets.appendChild(btn);
    }
    paneLevel.appendChild(levelPresets);

    panel.appendChild(head);
    panel.appendChild(tabs);
    panel.appendChild(paneCt);
    panel.appendChild(paneRgb);
    panel.appendChild(paneLevel);
    colorPopup.appendChild(panel);
    appendPopup(colorPopup);

    colorPopup._titleEl = title;
    colorPopup._valueEl = value;
    colorPopup._tabsEl = tabs;
    colorPopup._tabCt = tabCt;
    colorPopup._tabRgb = tabRgb;
    colorPopup._tabLevel = tabLevel;
    colorPopup._paneCt = paneCt;
    colorPopup._paneRgb = paneRgb;
    colorPopup._paneLevel = paneLevel;
    colorPopup._trackEl = track;
    colorPopup._thumbEl = thumb;
    colorPopup._levelTrackEl = levelTrack;
    colorPopup._levelDimEl = levelDim;
    colorPopup._levelThumbEl = levelThumb;
    colorPopup._wheelCanvas = canvas;
    colorPopup._wheelCursor = cursor;
    colorPopup._presetsEl = presets;

    drawRgbWheel(canvas);
    attachCtTrackDrag(track);
    attachCtPresets(ctPresets);
    attachLevelTrackDrag(levelTrack);
    attachLevelPresets(levelPresets);
    attachRgbWheel(canvas, cursor);
    attachRgbPresets(presets);

    tabCt.addEventListener("click", (e) => { e.stopPropagation(); setColorTab("ct"); });
    tabRgb.addEventListener("click", (e) => { e.stopPropagation(); setColorTab("rgb"); });
    tabLevel.addEventListener("click", (e) => { e.stopPropagation(); setColorTab("level"); });

    bindPopupDismiss(colorPopup, panel, closeBtn, () => closeColorPopup(true));
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && colorSession) closeColorPopup(false);
    });

    return colorPopup;
  }

  function setColorTab(tab) {
    if (!colorSession) return;
    colorSession.tab = tab;
    updateColorPopupUI();
  }

  function updateColorPopupUI() {
    if (!colorSession) return;
    const popup = ensureColorPopup();
    const sess = colorSession;
    const tabCount = (sess.hasCt ? 1 : 0) + (sess.hasRgb ? 1 : 0) + (sess.hasLevel ? 1 : 0);
    popup._tabsEl.hidden = tabCount < 2;
    popup._tabCt.hidden = !sess.hasCt;
    popup._tabRgb.hidden = !sess.hasRgb;
    popup._tabLevel.hidden = !sess.hasLevel;
    popup._tabCt.classList.toggle("active", sess.tab === "ct");
    popup._tabRgb.classList.toggle("active", sess.tab === "rgb");
    popup._tabLevel.classList.toggle("active", sess.tab === "level");
    popup._paneCt.hidden = sess.tab !== "ct";
    popup._paneRgb.hidden = sess.tab !== "rgb";
    popup._paneLevel.hidden = sess.tab !== "level";
    const name = sess.name || "Light";
    popup._titleEl.textContent = name;
    popup.setAttribute("aria-label", "Light settings — " + name);
    if (sess.tab === "ct") setCtVisual(sess.k);
    else if (sess.tab === "rgb") setRgbVisual(sess.h, sess.s);
    else setLevelVisual(sess.level);
  }

  function tileRecsFor(id) {
    const out = [];
    const roomRec = devMap.get(id);
    if (roomRec) out.push(roomRec);
    const favRec = favDevMap.get(id);
    if (favRec) out.push(favRec);
    return out;
  }

  function applyLevelChange(id, level) {
    setLevelVisual(level);
    for (const rec of tileRecsFor(id)) {
      rec.data.l = level;
      rec.data.s = level > 0 ? 1 : 0;
      rec.levelEl.textContent = formatFootText(rec.data, rec.isDim);
    }
  }

  function applyCtChange(id, k) {
    setCtVisual(k);
    for (const rec of tileRecsFor(id)) {
      rec.data.k = k;
      rec.levelEl.textContent = formatFootText(rec.data, rec.isDim);
    }
  }

  function applyRgbChange(id, h, s) {
    setRgbVisual(h, s);
    for (const rec of tileRecsFor(id)) {
      rec.data.h = h;
      rec.data.sat = s;
      rec.levelEl.textContent = formatFootText(rec.data, rec.isDim);
    }
  }

  function attachCtPresets(presetsEl) {
    presetsEl.addEventListener("click", (e) => {
      const btn = e.target.closest(".ct-preset");
      if (!btn || !colorSession) return;
      e.stopPropagation();
      const k = Number(btn.dataset.k);
      colorSession.k = k;
      colorSession.changed = true;
      applyCtChange(colorSession.id, k);
      sendCmd(colorSession.id, "setCT", k);
      ensureLightOn(colorSession.id);
    });
  }

  function attachLevelPresets(presetsEl) {
    presetsEl.addEventListener("click", (e) => {
      const btn = e.target.closest(".level-preset");
      if (!btn || !colorSession) return;
      e.stopPropagation();
      const level = Number(btn.dataset.l);
      colorSession.level = level;
      colorSession.changed = true;
      applyLevelChange(colorSession.id, level);
      setLevelOptimistic(colorSession.id, level);
      sendCmd(colorSession.id, "setLevel", level);
    });
  }

  function trackPctFromEvent(track, e) {
    const rect = track.getBoundingClientRect();
    const style = getComputedStyle(track);
    const thumbSize = parseFloat(style.getPropertyValue("--thumb-size"));
    const overhang = parseFloat(style.getPropertyValue("--thumb-overhang"));
    const size = Number.isFinite(thumbSize) && thumbSize > 0 ? thumbSize : 34;
    const hang = Number.isFinite(overhang) && overhang >= 0 ? overhang : 6;
    const inset = size / 2 - hang;
    const x = (e.clientX != null ? e.clientX : 0) - rect.left - inset;
    const travel = rect.width - 2 * inset;
    let pct = travel > 0 ? Math.round((x / travel) * 100) : 0;
    if (pct < 0) pct = 0;
    if (pct > 100) pct = 100;
    return pct;
  }

  function levelFromTrackEvent(track, e) {
    return trackPctFromEvent(track, e);
  }

  function updateLevelTrackVisual(track, thumbEl, dimEl, level) {
    const l = Math.max(0, Math.min(100, Math.round(level)));
    track.style.setProperty("--level", String(l));
    return l;
  }

  function bindLevelTrackDrag(track, opts) {
    const { canAdjust, levelFromEvent, onAdjust, onCommit, throttleMs = 0 } = opts;
    let lastCommit = 0;

    function adjust(e) {
      if (!canAdjust()) return;
      const level = levelFromEvent(e);
      onAdjust(level);
      if (onCommit && throttleMs > 0) {
        const now = Date.now();
        if (now - lastCommit > throttleMs) {
          lastCommit = now;
          onCommit(level);
        }
      }
      e.preventDefault();
    }

    function stop(e) {
      track.removeEventListener("pointermove", adjust);
      track.removeEventListener("pointerup", stop);
      track.removeEventListener("pointercancel", stop);
      try { if (e?.pointerId != null) track.releasePointerCapture(e.pointerId); } catch {}
      if (canAdjust() && onCommit) onCommit(levelFromEvent(e));
    }

    function start(e) {
      if (!canAdjust()) return;
      if (e.button != null && e.button !== 0) return;
      lastCommit = 0;
      adjust(e);
      try { track.setPointerCapture(e.pointerId); } catch {}
      track.addEventListener("pointermove", adjust);
      track.addEventListener("pointerup", stop);
      track.addEventListener("pointercancel", stop);
    }

    track.addEventListener("pointerdown", start);
  }

  function makeLevelTrackSlider({ value = 100, min = 1, max = 100, onChange }) {
    const track = ce("div", "level-track");
    const inner = ce("div", "level-track-inner");
    const dim = ce("div", "level-dim");
    const thumb = ce("div", "level-thumb");
    inner.appendChild(dim);
    track.appendChild(inner);
    track.appendChild(thumb);

    function clampLevel(level) {
      return Math.max(min, Math.min(max, Math.round(level)));
    }

    function setLevel(level) {
      const l = clampLevel(level);
      updateLevelTrackVisual(track, thumb, dim, l);
      return l;
    }

    setLevel(value);

    bindLevelTrackDrag(track, {
      canAdjust: () => true,
      levelFromEvent: (e) => clampLevel(levelFromTrackEvent(track, e)),
      onAdjust: (level) => { onChange(setLevel(level)); },
    });

    return { el: track, setValue: setLevel };
  }

  function updateCtTrackVisual(thumbEl, k) {
    const clamped = Math.max(CT_K_MIN, Math.min(CT_K_MAX, Math.round(k)));
    const pct = ((clamped - CT_K_MIN) / (CT_K_MAX - CT_K_MIN)) * 100;
    if (thumbEl) thumbEl.style.setProperty("--pct", String(pct));
    return clamped;
  }

  function bindCtTrackDrag(track, opts) {
    const { canAdjust, kFromEvent, onAdjust, onCommit, throttleMs = 0 } = opts;
    let lastCommit = 0;

    function adjust(e) {
      if (!canAdjust()) return;
      const k = kFromEvent(e);
      onAdjust(k);
      if (onCommit && throttleMs > 0) {
        const now = Date.now();
        if (now - lastCommit > throttleMs) {
          lastCommit = now;
          onCommit(k);
        }
      }
      e.preventDefault();
    }

    function stop(e) {
      track.removeEventListener("pointermove", adjust);
      track.removeEventListener("pointerup", stop);
      track.removeEventListener("pointercancel", stop);
      try { if (e?.pointerId != null) track.releasePointerCapture(e.pointerId); } catch {}
      if (canAdjust() && onCommit) onCommit(kFromEvent(e));
    }

    function start(e) {
      if (!canAdjust()) return;
      if (e.button != null && e.button !== 0) return;
      lastCommit = 0;
      adjust(e);
      try { track.setPointerCapture(e.pointerId); } catch {}
      track.addEventListener("pointermove", adjust);
      track.addEventListener("pointerup", stop);
      track.addEventListener("pointercancel", stop);
    }

    track.addEventListener("pointerdown", start);
  }

  function makeCtTrackSlider({ value = CT_K_DEFAULT, onChange }) {
    const track = ce("div", "ct-track");
    const thumb = ce("div", "ct-thumb");
    track.appendChild(thumb);

    function setK(k) {
      const clamped = updateCtTrackVisual(thumb, k);
      return clamped;
    }

    setK(value);

    bindCtTrackDrag(track, {
      canAdjust: () => true,
      kFromEvent: (e) => kFromEvent(track, e),
      onAdjust: (k) => { onChange(setK(k)); },
    });

    return { el: track, setValue: setK };
  }

  function attachLevelTrackDrag(track) {
    bindLevelTrackDrag(track, {
      canAdjust: () => colorSession && colorSession.tab === "level",
      levelFromEvent: (e) => levelFromTrackEvent(track, e),
      onAdjust: (level) => {
        colorSession.level = level;
        colorSession.changed = true;
        applyLevelChange(colorSession.id, level);
      },
      onCommit: (level) => {
        setLevelOptimistic(colorSession.id, level);
        sendCmd(colorSession.id, "setLevel", level);
      },
      throttleMs: 300,
    });
  }

  function attachRgbPresets(presetsEl) {
    presetsEl.addEventListener("click", (e) => {
      const sw = e.target.closest(".rgb-swatch");
      if (!sw || !colorSession) return;
      e.stopPropagation();
      const h = Number(sw.dataset.h);
      const s = Number(sw.dataset.s);
      colorSession.h = h;
      colorSession.s = s;
      colorSession.changed = true;
      applyRgbChange(colorSession.id, h, s);
      sendCmd(colorSession.id, "setColor", h + "," + s);
      ensureLightOn(colorSession.id);
    });
  }

  function attachRgbWheel(canvas, cursor) {
    let lastCommit = 0;
    const radius = RGB_WHEEL_SIZE / 2;

    function pick(e) {
      if (!colorSession || colorSession.tab !== "rgb") return;
      const rect = canvas.getBoundingClientRect();
      const scale = canvas.width / rect.width;
      const x = (e.clientX - rect.left) * scale;
      const y = (e.clientY - rect.top) * scale;
      const { h, s } = posToHs(radius, radius, x, y, radius - 2);
      colorSession.h = h;
      colorSession.s = s;
      colorSession.changed = true;
      applyRgbChange(colorSession.id, h, s);
      const now = Date.now();
      if (now - lastCommit > 300) {
        lastCommit = now;
        sendCmd(colorSession.id, "setColor", h + "," + s);
        ensureLightOn(colorSession.id);
      }
      e.preventDefault();
    }

    function stop(e) {
      canvas.removeEventListener("pointermove", pick);
      canvas.removeEventListener("pointerup", stop);
      canvas.removeEventListener("pointercancel", stop);
      try { if (e?.pointerId != null) canvas.releasePointerCapture(e.pointerId); } catch {}
      if (colorSession && colorSession.tab === "rgb") {
        sendCmd(colorSession.id, "setColor", colorSession.h + "," + colorSession.s);
      }
    }

    function start(e) {
      if (!colorSession || colorSession.tab !== "rgb") return;
      if (e.button != null && e.button !== 0) return;
      lastCommit = 0;
      pick(e);
      try { canvas.setPointerCapture(e.pointerId); } catch {}
      canvas.addEventListener("pointermove", pick);
      canvas.addEventListener("pointerup", stop);
      canvas.addEventListener("pointercancel", stop);
    }

    canvas.addEventListener("pointerdown", start);
  }

  function ensureLightOn(id) {
    const dev = devices.find((d) => d.i === id);
    if (dev && !effectiveSwitch(dev)) {
      setSwitchOptimistic(id, 1);
      postCall("updateStates");
    }
  }

  function attachCtTrackDrag(track) {
    bindCtTrackDrag(track, {
      canAdjust: () => colorSession && colorSession.tab === "ct",
      kFromEvent: (e) => kFromEvent(track, e),
      onAdjust: (k) => {
        colorSession.k = k;
        colorSession.changed = true;
        applyCtChange(colorSession.id, k);
      },
      onCommit: (k) => {
        sendCmd(colorSession.id, "setCT", k);
        ensureLightOn(colorSession.id);
      },
      throttleMs: 300,
    });
  }

  function kToPct(k) {
    return ((k - CT_K_MIN) / (CT_K_MAX - CT_K_MIN)) * 100;
  }

  function pctToK(pct) {
    const k = Math.round(CT_K_MIN + (pct / 100) * (CT_K_MAX - CT_K_MIN));
    return Math.max(CT_K_MIN, Math.min(CT_K_MAX, k));
  }

  function kFromEvent(track, e) {
    return pctToK(trackPctFromEvent(track, e));
  }

  function setCtVisual(k) {
    const popup = ensureColorPopup();
    const pct = kToPct(k);
    popup._valueEl.textContent = k + "K";
    popup._thumbEl.style.setProperty("--pct", String(pct));
    popup.querySelectorAll(".ct-preset").forEach((btn) => {
      btn.classList.toggle("active", Number(btn.dataset.k) === k);
    });
  }

  function setRgbVisual(h, s) {
    const popup = ensureColorPopup();
    popup._valueEl.textContent = hsToHex(h, s);
    const radius = RGB_WHEEL_SIZE / 2;
    const angle = (h / 100) * Math.PI * 2;
    const dist = (s / 100) * (radius - 8);
    const x = radius + Math.sin(angle) * dist;
    const y = radius - Math.cos(angle) * dist;
    popup._wheelCursor.style.left = x + "px";
    popup._wheelCursor.style.top = y + "px";
    popup._wheelCursor.style.background = hsToHex(h, s);
  }

  function setLevelVisual(level) {
    const popup = ensureColorPopup();
    const l = Math.max(0, Math.min(100, Math.round(level)));
    popup._valueEl.textContent = l + "%";
    updateLevelTrackVisual(popup._levelTrackEl, popup._levelThumbEl, popup._levelDimEl, l);
    popup.querySelectorAll(".level-preset").forEach((btn) => {
      btn.classList.toggle("active", Number(btn.dataset.l) === l);
    });
  }

  function openColorPopup(id, anchorEl, dev, displayName, opts) {
    cancelAllSlideGestures();
    closeColorPopup(false);
    const name = dev.n || displayName || "Light";
    const hasCt = !!dev.ct;
    const hasRgb = !!dev.rgb;
    const hasLevel = !!dev.d;
    let tab = "level";
    const forcedTab = opts && opts.defaultTab;
    if (forcedTab === "level" || forcedTab === "ct" || forcedTab === "rgb") {
      tab = forcedTab;
    } else if (hasCt || hasRgb) {
      tab = "ct";
      if (hasRgb && !hasCt) tab = "rgb";
      else if (hasCt && hasRgb) {
        const cm = String(dev.cm || "").toUpperCase();
        tab = cm === "RGB" ? "rgb" : "ct";
      }
    }
    const k = dev.k != null ? Math.max(CT_K_MIN, Math.min(CT_K_MAX, Math.round(dev.k))) : CT_K_DEFAULT;
    const h = dev.h != null ? Math.max(0, Math.min(100, Math.round(dev.h))) : 0;
    const s = dev.sat != null ? Math.max(0, Math.min(100, Math.round(dev.sat))) : 100;
    const rawLevel = effectiveLevel(dev) ?? dev.l ?? 0;
    const level = Math.max(0, Math.min(100, Math.round(rawLevel)));
    colorSession = { id, anchorEl, name, tab, hasCt, hasRgb, hasLevel, k, h, s, level, changed: false };
    const popup = ensureColorPopup();
    popup.removeAttribute("hidden");
    popup.classList.add("open");
    publishMld({ colorSession: colorSession, colorPopup: popup });
    updateColorPopupUI();
    if (tab !== "level") ensureLightOn(id);
  }

  function closeColorPopup(commit) {
    if (!colorSession) return;
    const { id, tab, k, h, s, level, changed } = colorSession;
    if (commit && changed) {
      const rec = devMap.get(id);
      if (tab === "ct") {
        sendCmd(id, "setCT", k);
        if (rec) { rec.data.k = k; rec.data.s = 1; postCall("updateStates"); }
      } else if (tab === "rgb") {
        sendCmd(id, "setColor", h + "," + s);
        if (rec) { rec.data.h = h; rec.data.sat = s; rec.data.s = 1; postCall("updateStates"); }
      } else if (tab === "level") {
        setLevelOptimistic(id, level);
        sendCmd(id, "setLevel", level);
        if (rec) {
          rec.data.l = level;
          rec.data.s = level > 0 ? 1 : 0;
          postCall("updateStates");
        }
      }
      postCall("reconcileDevice", id);
    }
    if (colorPopup) {
      colorPopup.setAttribute("hidden", "");
      colorPopup.classList.remove("open");
    }
    colorSession = null;
    publishMld({ colorSession: null, colorPopup: colorPopup });
  }

  function closeCtPopup(commit) { closeColorPopup(commit); }

  // =================== thermostat ===================

  function deviceIdSet(ids) {
    return new Set((ids || []).map((id) => String(id)));
  }

  function allDeviceIdsSelected(allIds, selectedIds) {
    const selected = deviceIdSet(selectedIds);
    return allIds.length > 0 && allIds.every((id) => selected.has(String(id)));
  }

  function selectAllControlLabel(allSelected) {
    return allSelected ? "Deselect all" : "Select all";
  }

  // Keep the id values from the device list so later === checks still match.
  function keepListedIds(selectedIds, allIds) {
    const wanted = deviceIdSet(selectedIds);
    return allIds.filter((id) => wanted.has(String(id)));
  }

  function applyCentralTstatSelection(selectedIds) {
    if (!tstatSession?.central && !tstatSession?.roomGroup) return;
    const allIds = tstatSession.allIds || thermostats.map((t) => t.i);
    const ids = keepListedIds(selectedIds, allIds);
    tstatSession.ids = ids;
    if (tstatSession.central) {
      const selected = ids.map((id) => thermostats.find((t) => t.i === id)).filter(Boolean);
      tstatSession.centralTstat = buildCentralTstat(selected, tstatSession.unit);
    }
    updateTstatHeadExtras();
    renderTstatDial();
    renderTstatControls();
    syncCentralTstatTargetMenu();
  }

  function tstatTargetPickerEnabled() {
    return !!(tstatSession?.central || tstatSession?.roomGroup);
  }

  function updateCentralTstatTargetButton() {
    const btn = tstatPopup?._targetBtn;
    if (!btn) return;
    if (!tstatTargetPickerEnabled()) {
      btn.hidden = true;
      return;
    }
    btn.hidden = false;
    const labelEl = btn.querySelector(".tstat-target-btn-label");
    const allCount = (tstatSession.allIds || []).length;
    const selCount = tstatSession.ids.length;
    let label;
    if (selCount === 0) label = "No thermostats selected";
    else if (selCount === allCount) {
      label = tstatSession.roomGroup
        ? ("All in room (" + allCount + ")")
        : ("All thermostats (" + allCount + ")");
    } else if (selCount === 1) {
      const t = thermostats.find((x) => x.i === tstatSession.ids[0]);
      label = t?.n || "1 thermostat";
    } else label = selCount + " of " + allCount + " thermostats";
    if (labelEl) labelEl.textContent = label;
    btn.setAttribute("aria-label", "Choose thermostats to control: " + label);
  }

  function updateTstatHeadExtras() {
    updateCentralTstatTargetButton();
    const favBtn = tstatPopup?._favBtn;
    if (!favBtn || !tstatSession?.ids?.length) return;
    if (tstatSession.ids.length !== 1 || !isFavoriteableDeviceId(tstatSession.ids[0])) {
      favBtn.hidden = true;
      return;
    }
    favBtn.hidden = false;
    syncFavButton(favBtn, tstatSession.ids[0]);
  }

  function updateTstatFavButton() {
    updateTstatHeadExtras();
  }

  function ensureTstatPopup() {
    if (tstatPopup) return tstatPopup;
    tstatPopup = ce("div", "tstat-popup");
    tstatPopup.hidden = true;
    tstatPopup.setAttribute("role", "dialog");
    tstatPopup.setAttribute("aria-modal", "true");
    tstatPopup.setAttribute("aria-label", "Thermostat");

    const panel = ce("div", "tstat-panel");
    const head = ce("div", "tstat-head");
    const leading = ce("div", "tstat-head-leading");
    const title = ce("div", "tstat-title");
    const targetBtn = ce("button", "tstat-target-btn");
    targetBtn.type = "button";
    targetBtn.hidden = true;
    targetBtn.setAttribute("aria-haspopup", "listbox");
    targetBtn.setAttribute("aria-expanded", "false");
    const targetLabel = ce("span", "tstat-target-btn-label");
    const targetCaret = ce("span", "tstat-target-btn-caret");
    targetCaret.setAttribute("aria-hidden", "true");
    targetCaret.textContent = "▾";
    targetBtn.appendChild(targetLabel);
    targetBtn.appendChild(targetCaret);
    targetBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      hapticTap();
      if (centralTstatTargetMenu) closeCentralTstatTargetMenu();
      else openCentralTstatTargetMenu(targetBtn);
    });
    const favBtn = ce("button", "tstat-fav");
    favBtn.type = "button";
    favBtn.innerHTML = FAVORITES_SVG;
    favBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      if (tstatSession?.ids?.length !== 1) return;
      const id = tstatSession.ids[0];
      if (id == null || !isFavoriteableDeviceId(id)) return;
      hapticTap();
      postCall("toggleFavorite", id);
    });
    const closeBtn = ce("button", "tstat-close");
    closeBtn.type = "button";
    closeBtn.setAttribute("aria-label", "Close thermostat");
    closeBtn.textContent = "×";
    leading.appendChild(title);
    leading.appendChild(targetBtn);
    leading.appendChild(favBtn);
    head.appendChild(leading); head.appendChild(closeBtn);

    const dialWrap = ce("div", "tstat-dial-wrap");
    const svg = svgEl("svg", { viewBox: `0 0 ${TSTAT_DIAL_SIZE} ${TSTAT_DIAL_SIZE}`, class: "tstat-dial" });
    const cx = TSTAT_DIAL_SIZE / 2, cy = TSTAT_DIAL_SIZE / 2;
    // static track
    svg.appendChild(svgEl("path", { class: "tstat-track", d: describeArc(cx, cy, TSTAT_DIAL_R, TSTAT_ANGLE_MIN, TSTAT_ANGLE_MAX) }));
    // tick marks
    const ticks = svgEl("g", { class: "tstat-ticks" });
    const unit = "F";
    const { min, max } = tstatRange(unit);
    for (let v = min; v <= max; v += 1) {
      const major = (v % 5 === 0);
      const a = valToAngle(v, unit);
      const inner = polar(cx, cy, TSTAT_DIAL_R - (major ? 14 : 8), a);
      const outer = polar(cx, cy, TSTAT_DIAL_R - 2, a);
      ticks.appendChild(svgEl("line", {
        x1: inner.x.toFixed(2), y1: inner.y.toFixed(2),
        x2: outer.x.toFixed(2), y2: outer.y.toFixed(2),
        class: major ? "tstat-tick major" : "tstat-tick"
      }));
    }
    svg.appendChild(ticks);
    const heatArc = svgEl("path", { class: "tstat-arc heat" });
    const coolArc = svgEl("path", { class: "tstat-arc cool" });
    svg.appendChild(heatArc); svg.appendChild(coolArc);
    const heatKnob = svgEl("circle", { class: "tstat-knob heat", r: 11 });
    const coolKnob = svgEl("circle", { class: "tstat-knob cool", r: 11 });
    svg.appendChild(heatKnob); svg.appendChild(coolKnob);

    const center = ce("div", "tstat-center");
    const curBlock = ce("div", "tstat-readout");
    const curLbl = ce("div", "tstat-readout-label");
    curLbl.textContent = "Currently:";
    const tempEl = ce("div", "tstat-temp");
    curBlock.appendChild(curLbl);
    curBlock.appendChild(tempEl);
    const spBlock = ce("div", "tstat-readout");
    const spLbl = ce("div", "tstat-readout-label");
    spLbl.textContent = "Setpoint:";
    const ecoBadge = ce("span", "tstat-eco-badge");
    ecoBadge.textContent = "Eco";
    ecoBadge.hidden = true;
    const spEl = ce("div", "tstat-sp");
    spBlock.appendChild(ecoBadge);
    spBlock.appendChild(spLbl);
    spBlock.appendChild(spEl);
    center.appendChild(curBlock);
    center.appendChild(spBlock);

    function dialStepPos(angleDeg) {
      const cx = TSTAT_DIAL_SIZE / 2, cy = TSTAT_DIAL_SIZE / 2;
      const outerR = TSTAT_DIAL_R + 30;
      const p = polar(cx, cy, outerR, angleDeg);
      const downNudge = 14;
      return {
        left: ((p.x / TSTAT_DIAL_SIZE) * 100).toFixed(2) + "%",
        top: (((p.y + downNudge) / TSTAT_DIAL_SIZE) * 100).toFixed(2) + "%",
      };
    }

    const minusBtn = ce("button", "tstat-step-btn tstat-step-minus");
    minusBtn.type = "button";
    minusBtn.textContent = "−";
    minusBtn.setAttribute("aria-label", "Decrease setpoint by 1 degree");
    const minusPos = dialStepPos(-132);
    minusBtn.style.left = minusPos.left;
    minusBtn.style.top = minusPos.top;
    let stepBusy = false;
    function onStep(delta, e) {
      e.stopPropagation();
      e.preventDefault();
      if (stepBusy) return;
      stepBusy = true;
      adjustTstatSetpoint(delta);
      setTimeout(() => { stepBusy = false; }, 300);
    }
    minusBtn.addEventListener("click", (e) => onStep(-1, e));
    minusBtn.addEventListener("pointerup", (e) => {
      if (e.pointerType === "mouse") return;
      onStep(-1, e);
    });

    const plusBtn = ce("button", "tstat-step-btn tstat-step-plus");
    plusBtn.type = "button";
    plusBtn.textContent = "+";
    plusBtn.setAttribute("aria-label", "Increase setpoint by 1 degree");
    const plusPos = dialStepPos(132);
    plusBtn.style.left = plusPos.left;
    plusBtn.style.top = plusPos.top;
    plusBtn.addEventListener("click", (e) => onStep(1, e));
    plusBtn.addEventListener("pointerup", (e) => {
      if (e.pointerType === "mouse") return;
      onStep(1, e);
    });

    dialWrap.appendChild(svg);
    dialWrap.appendChild(minusBtn);
    dialWrap.appendChild(plusBtn);
    dialWrap.appendChild(center);
    attachTstatDialDrag(svg);

    const chips = ce("div", "tstat-chips");
    const heatChip = ce("button", "tstat-chip heat"); heatChip.type = "button"; heatChip.textContent = "Heat";
    heatChip.addEventListener("click", (e) => { e.stopPropagation(); if (tstatSession) { tstatSession.edit = "heat"; renderTstatDial(); } });
    const coolChip = ce("button", "tstat-chip cool"); coolChip.type = "button"; coolChip.textContent = "Cool";
    coolChip.addEventListener("click", (e) => { e.stopPropagation(); if (tstatSession) { tstatSession.edit = "cool"; renderTstatDial(); } });
    chips.appendChild(heatChip); chips.appendChild(coolChip);

    const modeSection = ce("div", "tstat-section");
    modeSection.appendChild(tstatSectionLabel("Thermostat mode"));
    const modes = ce("div", "tstat-modes");
    modeSection.appendChild(modes);

    const ecoSection = ce("div", "tstat-section");
    ecoSection.style.display = "none";
    ecoSection.appendChild(tstatSectionLabel("Eco"));
    const ecoModes = ce("div", "tstat-modes");
    const ecoBtn = ce("button", "tstat-mode");
    ecoBtn.type = "button";
    ecoBtn.textContent = "Eco";
    ecoBtn.setAttribute("aria-pressed", "false");
    ecoBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      e.preventDefault();
      const current = activeTstat();
      if (!current || tstatSession?.ids?.length !== 1) return;
      setEcoMode(!tstatEcoOn(current));
    });
    ecoModes.appendChild(ecoBtn);
    ecoSection.appendChild(ecoModes);

    const fanModeSection = ce("div", "tstat-section");
    fanModeSection.appendChild(tstatSectionLabel("Fan mode"));
    const fanModes = ce("div", "tstat-modes");
    const fanModeBtns = {};
    for (const fm of FAN_MODE_OPTS) {
      const b = ce("button", "tstat-mode");
      b.type = "button";
      b.textContent = fm.label;
      b.dataset.fanKey = fm.key;
      b.setAttribute("aria-label", fm.aria);
      b.addEventListener("click", (e) => { e.stopPropagation(); e.preventDefault(); setFanMode(fm.key); });
      fanModes.appendChild(b);
      fanModeBtns[fm.key] = b;
    }
    fanModeSection.appendChild(fanModes);

    const fanSpeedSection = ce("div", "tstat-section");
    fanSpeedSection.appendChild(tstatSectionLabel("Fan speed"));
    const fanSpeeds = ce("div", "tstat-modes");
    const fanSpeedBtns = {};
    for (const lv of FAN_SPEED_OPTS) {
      const b = ce("button", "tstat-mode");
      b.type = "button";
      b.textContent = lv.label;
      b.dataset.speedKey = lv.key;
      b.setAttribute("aria-label", lv.aria);
      b.addEventListener("click", (e) => { e.stopPropagation(); e.preventDefault(); setFanSpeed(lv.key); });
      fanSpeeds.appendChild(b);
      fanSpeedBtns[lv.key] = b;
    }
    fanSpeedSection.appendChild(fanSpeeds);

    const comfortFanSection = ce("div", "tstat-section");
    comfortFanSection.style.display = "none";
    comfortFanSection.appendChild(tstatSectionLabel("Fan speed"));
    const comfortFans = ce("div", "tstat-modes");
    comfortFanSection.appendChild(comfortFans);

    const vaneSection = ce("div", "tstat-section");
    vaneSection.style.display = "none";
    vaneSection.appendChild(tstatSectionLabel("Vane position"));
    const vanes = ce("div", "tstat-modes");
    vaneSection.appendChild(vanes);

    panel.appendChild(head);
    panel.appendChild(dialWrap);
    panel.appendChild(chips);
    panel.appendChild(modeSection);
    panel.appendChild(ecoSection);
    panel.appendChild(fanModeSection);
    panel.appendChild(fanSpeedSection);
    panel.appendChild(comfortFanSection);
    panel.appendChild(vaneSection);
    tstatPopup.appendChild(panel);
    appendPopup(tstatPopup);

    bindPopupDismiss(tstatPopup, panel, closeBtn, closeTstatPopup);
    document.addEventListener("keydown", (e) => {
      if (e.key !== "Escape" || !tstatSession) return;
      if (centralTstatTargetMenu) { closeCentralTstatTargetMenu(); return; }
      closeTstatPopup();
    });

    tstatPopup._panel = panel;
    tstatPopup._title = title;
    tstatPopup._targetBtn = targetBtn;
    tstatPopup._favBtn = favBtn;
    tstatPopup._svg = svg;
    tstatPopup._heatArc = heatArc;
    tstatPopup._coolArc = coolArc;
    tstatPopup._heatKnob = heatKnob;
    tstatPopup._coolKnob = coolKnob;
    tstatPopup._tempEl = tempEl;
    tstatPopup._spEl = spEl;
    tstatPopup._spLbl = spLbl;
    tstatPopup._ecoBadge = ecoBadge;
    tstatPopup._minusBtn = minusBtn;
    tstatPopup._plusBtn = plusBtn;
    tstatPopup._chips = chips;
    tstatPopup._heatChip = heatChip;
    tstatPopup._coolChip = coolChip;
    tstatPopup._modeSection = modeSection;
    tstatPopup._modes = modes;
    tstatPopup._modeBtns = {};
    tstatPopup._ecoSection = ecoSection;
    tstatPopup._ecoBtn = ecoBtn;
    tstatPopup._fanModeSection = fanModeSection;
    tstatPopup._fanModes = fanModes;
    tstatPopup._fanModeBtns = fanModeBtns;
    tstatPopup._fanSpeedSection = fanSpeedSection;
    tstatPopup._fanSpeeds = fanSpeeds;
    tstatPopup._fanSpeedBtns = fanSpeedBtns;
    tstatPopup._comfortFanSection = comfortFanSection;
    tstatPopup._comfortFans = comfortFans;
    tstatPopup._vaneSection = vaneSection;
    tstatPopup._vanes = vanes;
    publishMld({ tstatPopup: tstatPopup });
    return tstatPopup;
  }

  function activeTstat() {
    if (!tstatSession) return null;
    // Mode/fan caps always come from one real device when exactly one is selected.
    if (tstatSession.ids?.length === 1) {
      return thermostats.find((x) => x.i === tstatSession.ids[0]) || null;
    }
    if (tstatSession.central) return tstatSession.centralTstat;
    if (!tstatSession.ids?.length) return null;
    return thermostats.find((x) => x.i === tstatSession.ids[0]) || null;
  }

  function tstatSetpointTarget(t) {
    if (!t || !tstatSession) return null;
    const tm = String(t.tm || "").toLowerCase();
    if (tstatSession?.central && !tm) return null;
    if (tm === "off" || tstatFanOnlyMode(tm)) return null;
    return (tstatSession.edit === "cool" && tm === "auto") || tm === "cool" || tstatDryMode(tm) ? "cool" : "heat";
  }

  async function commitTstatSetpoint(ids, target, val, { haptic = true } = {}) {
    const live = tstatSetpointIds(ids);
    if (!live.length) return false;
    const patch = target === "heat" ? { hsp: val } : { csp: val };
    const cmd = target === "heat" ? "setHeat" : "setCool";
    for (const id of live) setSetpointOptimistic(id, patch);
    if (haptic) hapticTap();
    renderTstatDial();
    updateClimateWidgets();
    refreshOpenTstatQuickPopups();
    const results = await Promise.all(live.map((id) => sendCmd(id, cmd, val)));
    if (results.some((r) => !r?.ok)) {
      renderTstatDial();
      updateClimateWidgets();
      refreshOpenTstatQuickPopups();
      for (const id of live) reconcileTstat(id);
      return false;
    }
    for (const id of live) reconcileTstat(id);
    return true;
  }

  function adjustTstatSetpoint(delta) {
    if (!tstatSession?.ids?.length) return;
    if (tstatSessionEcoHold()) return;
    const t = activeTstat();
    if (!t) return;
    const target = tstatSetpointTarget(t);
    if (!target) return;
    const unit = tstatSession.unit;
    const field = target === "heat" ? "hsp" : "csp";
    const cur = Number(t[field]);
    const base = Number.isFinite(cur) ? cur : (target === "heat" ? 70 : 74);
    const val = clampSetpoint(base + delta, unit);
    if (tstatSession.central) t[field] = val;
    commitTstatSetpoint(tstatSession.ids, target, val);
  }

  function renderTstatDial() {
    if (!tstatSession) return;
    const popup = ensureTstatPopup();
    const t = activeTstat();
    if (!t) return;
    const unit = tstatSession.unit;
    const cx = TSTAT_DIAL_SIZE / 2, cy = TSTAT_DIAL_SIZE / 2;
    const tm = String(t.tm || "").toLowerCase();
    const deg = tstatTempSuffix(unit);
    const tempVal = t.temp != null ? Math.round(Number(t.temp)) : null;

    popup._tempEl.textContent = tempVal != null ? (tempVal + deg) : "—";
    if (tstatTargetPickerEnabled() && tstatSession.ids?.length !== 1) {
      popup._title.textContent = (tstatSession.ids?.length || 0) + " thermostats";
    } else {
      popup._title.textContent = t.n || "Thermostat";
    }

    const ecoSingle = tstatSession?.ids?.length === 1 && tstatEcoOn(t) && tm !== "off";
    const ecoHold = tstatSessionEcoHold() && tm !== "off" && !tstatFanOnlyMode(tm);
    const { heat: ecoHeat, cool: ecoCool } = tstatEcoPoints(t);

    const showHeat = ecoSingle
      ? ecoHeat != null
      : (tm === "heat" || tm === "auto" || tm === "emergency heat");
    const showCool = ecoSingle
      ? ecoCool != null
      : (tm === "cool" || tm === "auto" || tstatDryMode(tm));
    const editHeat = !ecoSingle && (tm === "heat" || tm === "emergency heat"
      || (tm === "auto" && tstatSession.edit !== "cool"));

    const hsp = ecoSingle ? ecoHeat : (t.hsp != null ? Number(t.hsp) : null);
    const csp = ecoSingle ? ecoCool : (t.csp != null ? Number(t.csp) : null);

    // heat arc
    if (showHeat && hsp != null) {
      popup._heatArc.setAttribute("d", describeArc(cx, cy, TSTAT_DIAL_R, TSTAT_ANGLE_MIN, valToAngle(hsp, unit)));
      const kp = polar(cx, cy, TSTAT_DIAL_R, valToAngle(hsp, unit));
      popup._heatKnob.setAttribute("cx", kp.x.toFixed(2));
      popup._heatKnob.setAttribute("cy", kp.y.toFixed(2));
      popup._heatKnob.setAttribute("data-active", (!ecoSingle && editHeat) ? "1" : "0");
    } else {
      popup._heatArc.setAttribute("d", "");
      popup._heatKnob.setAttribute("cx", -100);
    }
    // cool arc
    if (showCool && csp != null) {
      popup._coolArc.setAttribute("d", describeArc(cx, cy, TSTAT_DIAL_R, TSTAT_ANGLE_MIN, valToAngle(csp, unit)));
      const kp = polar(cx, cy, TSTAT_DIAL_R, valToAngle(csp, unit));
      popup._coolKnob.setAttribute("cx", kp.x.toFixed(2));
      popup._coolKnob.setAttribute("cy", kp.y.toFixed(2));
      popup._coolKnob.setAttribute("data-active", (!ecoSingle && !editHeat) ? "1" : "0");
    } else {
      popup._coolArc.setAttribute("d", "");
      popup._coolKnob.setAttribute("cx", -100);
    }

    // setpoint readout
    let spText;
    if (ecoSingle) spText = tstatEcoRangeLabel(t) === "Eco" ? "Eco" : tstatEcoRangeLabel(t) + deg;
    else if (ecoHold) spText = "Eco";
    else if (tm === "off") spText = "Off";
    else if (tstatFanOnlyMode(tm)) spText = "Fan";
    else if (tm === "heat" || tm === "emergency heat") spText = hsp != null ? hsp + deg : "—";
    else if (tm === "cool" || tstatDryMode(tm)) spText = csp != null ? csp + deg : "—";
    else if (tm === "auto") spText = (editHeat ? hsp : csp) != null ? (editHeat ? hsp : csp) + deg : "—";
    else spText = "—";
    popup._spEl.textContent = spText;
    if (popup._spLbl) popup._spLbl.textContent = ecoSingle ? "Eco range:" : "Setpoint:";
    if (popup._ecoBadge) popup._ecoBadge.hidden = !(ecoSingle || ecoHold);

    // chips only in auto, and not while Eco is holding the range
    popup._chips.style.display = (tm === "auto" && !ecoSingle && !ecoHold) ? "" : "none";
    popup._heatChip.classList.toggle("active", editHeat);
    popup._coolChip.classList.toggle("active", !editHeat);

    // disabled look when off or none selected for bulk
    const noneSelected = !!(tstatTargetPickerEnabled() && !tstatSession.ids?.length);
    popup._svg.classList.toggle("disabled", tm === "off" || tstatFanOnlyMode(tm) || noneSelected);
    popup._svg.classList.toggle("eco-hold", ecoHold);
    // Several thermostats in one room still share this dial's setpoint.
    // All-thermostats has no setpoint until a shared mode is chosen.
    // Eco holds its own range, so the normal dial stays put.
    const noMode = !!(tstatSession?.central && !tm);
    const canAdjust = tm !== "off" && !tstatFanOnlyMode(tm) && !noMode && !noneSelected && !ecoHold;
    const stepLabel = ecoHold ? "Setpoint locked while Eco is on" : null;
    if (popup._minusBtn) {
      popup._minusBtn.disabled = !canAdjust;
      popup._minusBtn.setAttribute("aria-label", stepLabel || "Decrease setpoint by 1 degree");
    }
    if (popup._plusBtn) {
      popup._plusBtn.disabled = !canAdjust;
      popup._plusBtn.setAttribute("aria-label", stepLabel || "Increase setpoint by 1 degree");
    }
  }

  function renderTstatModeButtons(popup, supported, tm, noneSelected, ecoHolding) {
    const modes = popup._modes;
    modes.replaceChildren();
    popup._modeBtns = {};
    for (const key of supported) {
      const k = String(key).toLowerCase();
      const b = ce("button", "tstat-mode");
      if (k === "off") b.classList.add("off");
      b.type = "button";
      b.dataset.modeKey = k;
      if (k === "off") {
        b.setAttribute("aria-label", "Turn thermostat off");
        b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v9"/><path d="M7.5 5.5a7 7 0 1 0 9 0"/></svg>';
        b.addEventListener("click", (e) => { e.stopPropagation(); e.preventDefault(); setTstatMode("off", "off"); });
      } else {
        const def = TSTAT_MODE_DEFS.find((m) => m.key === k);
        const { cmd } = modeCmdForKey(k);
        const label = def ? def.label : tstatModeDisplayLabel(k);
        b.textContent = label;
        b.setAttribute("aria-label", "Set thermostat to " + label);
        b.addEventListener("click", (e) => { e.stopPropagation(); e.preventDefault(); setTstatMode(cmd, k); });
      }
      b.classList.toggle("active", !ecoHolding && tm === k);
      b.disabled = noneSelected;
      modes.appendChild(b);
      popup._modeBtns[k] = b;
    }
  }

  function renderTstatChoiceRow(container, keys, lookupOpts, active, noneSelected, onPick) {
    container.replaceChildren();
    const btns = {};
    for (const key of keys) {
      const k = String(key).toLowerCase();
      const def = lookupOpts.find((o) => o.key === k);
      const label = def ? def.label : tstatChoiceLabel(lookupOpts, k);
      const b = ce("button", "tstat-mode");
      b.type = "button";
      b.textContent = label;
      b.dataset.choiceKey = k;
      b.setAttribute("aria-label", def ? def.aria : ("Set " + label));
      b.classList.toggle("active", active === k);
      b.disabled = noneSelected;
      b.addEventListener("click", (e) => { e.stopPropagation(); e.preventDefault(); onPick(k); });
      container.appendChild(b);
      btns[k] = b;
    }
    return btns;
  }

  function renderTstatControls() {
    if (!tstatSession) return;
    const popup = ensureTstatPopup();
    const t = activeTstat();
    if (!t) return;
    const noneSelected = !!(tstatTargetPickerEnabled() && !tstatSession.ids?.length);
    // Room groups with multiple targets: setpoints only — caps come from one device.
    // All-thermostats bulk: show union mode/fan controls even when many are selected.
    const roomMultiTarget = !!(tstatSession?.roomGroup && tstatSession.ids?.length !== 1);
    if (roomMultiTarget) {
      popup._modeSection.style.display = "none";
      popup._ecoSection.style.display = "none";
      popup._fanModeSection.style.display = "none";
      popup._fanSpeedSection.style.display = "none";
      popup._comfortFanSection.style.display = "none";
      popup._vaneSection.style.display = "none";
      return;
    }
    const supM = tstatControlModes(t);
    const tm = String(t.tm || "").toLowerCase();
    const singleDevice = tstatSession.ids?.length === 1 && !tstatSession.central && !tstatSession.roomGroup;
    const ecoHolding = !!(singleDevice && tstatEcoOn(t) && tm !== "off");
    renderTstatModeButtons(popup, supM, tm, noneSelected, ecoHolding);
    popup._modeSection.style.display = supM.length ? "" : "none";
    const showEco = !!(singleDevice && tstatHasEco(t));
    popup._ecoSection.style.display = showEco ? "" : "none";
      if (showEco && popup._ecoBtn) {
      const on = tstatEcoOn(t) && tm !== "off";
      popup._ecoBtn.classList.toggle("active", on);
      popup._ecoBtn.disabled = noneSelected;
      popup._ecoBtn.setAttribute("aria-pressed", on ? "true" : "false");
      popup._ecoBtn.setAttribute("aria-label", on ? "Turn Eco off" : "Turn Eco on");
    }

    const useComfortFan = deviceHasComfortFan(t);
    if (useComfortFan) {
      popup._fanModeSection.style.display = "none";
      popup._fanSpeedSection.style.display = "none";
      const speeds = comfortFanSpeeds(t);
      renderTstatChoiceRow(popup._comfortFans, speeds, COMFORT_FAN_SPEED_OPTS, comfortFanValue(t), noneSelected, setComfortFanSpeed);
      popup._comfortFanSection.style.display = speeds.length ? "" : "none";
    } else {
      popup._comfortFanSection.style.display = "none";
      if (t.hasFm) {
        const supported = supportedFanModes(t);
        const fmVal = String(t.fm || "").toLowerCase();
        let fanCount = 0;
        for (const [key, btn] of Object.entries(popup._fanModeBtns)) {
          const show = supported.includes(key);
          btn.hidden = !show;
          if (show) fanCount++;
          btn.classList.toggle("active", fmVal === key);
          btn.disabled = noneSelected;
        }
        popup._fanModeSection.style.display = fanCount ? "" : "none";
      } else {
        popup._fanModeSection.style.display = "none";
      }

      if (showFanSpeedControls(t)) {
        const levels = supportedFanSpeeds(t);
        const fsVal = String(t.fs || "").toLowerCase();
        let speedCount = 0;
        for (const [key, btn] of Object.entries(popup._fanSpeedBtns)) {
          const show = levels.includes(key);
          btn.hidden = !show;
          if (show) speedCount++;
          btn.classList.toggle("active", fsVal === key);
          btn.disabled = noneSelected;
        }
        popup._fanSpeedSection.style.display = speedCount ? "" : "none";
      } else {
        popup._fanSpeedSection.style.display = "none";
      }
    }

    if (deviceHasVane(t)) {
      const positions = supportedVanePositions(t);
      renderTstatChoiceRow(popup._vanes, positions, VANE_POSITION_OPTS, String(t.vp || "").toLowerCase(), noneSelected, setVanePosition);
      popup._vaneSection.style.display = positions.length ? "" : "none";
    } else {
      popup._vaneSection.style.display = "none";
    }
  }

  function attachTstatDialDrag(svg) {
    let dragging = false;
    let lastCommit = 0;

    function angleFromEvent(e) {
      const rect = svg.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const px = e.clientX != null ? e.clientX : 0;
      const py = e.clientY != null ? e.clientY : 0;
      let a = Math.atan2(px - cx, cy - py) * 180 / Math.PI; // 0 at top, clockwise
      // normalize to [-180,180]; clamp to dial range
      if (a < TSTAT_ANGLE_MIN) a = TSTAT_ANGLE_MIN;
      if (a > TSTAT_ANGLE_MAX) a = TSTAT_ANGLE_MAX;
      return a;
    }

    function apply(e) {
      const t = activeTstat();
      if (!t || !tstatSession || !tstatSession.ids?.length) return;
      if (tstatSessionEcoHold()) return;
      const unit = tstatSession.unit;
      const tm = String(t.tm || "").toLowerCase();
      if (tm === "off") return;
      const val = angleToVal(angleFromEvent(e), unit);
      const editing = (tstatSession.edit === "cool" && tm === "auto") || tm === "cool" ? "cool" : "heat";
      const patch = editing === "heat" ? { hsp: clampSetpoint(val, unit) } : { csp: clampSetpoint(val, unit) };
      const live = tstatSetpointIds(tstatSession.ids);
      if (!live.length) return;
      if (tstatSession.central || !tstatEcoOn(t)) {
        if (editing === "heat") t.hsp = patch.hsp;
        else t.csp = patch.csp;
      }
      for (const id of live) setSetpointOptimistic(id, patch);
      renderTstatDial();
      const now = Date.now();
      if (now - lastCommit > 300) {
        lastCommit = now;
        const cmd = editing === "heat" ? "setHeat" : "setCool";
        const sendVal = editing === "heat" ? patch.hsp : patch.csp;
        for (const id of live) sendCmd(id, cmd, sendVal);
      }
      e.preventDefault();
    }

    function end() {
      dragging = false;
      svg.classList.remove("dragging");
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", end);
      window.removeEventListener("pointercancel", end);
      const t = activeTstat();
      if (t && tstatSession) {
        const tm = String(t.tm || "").toLowerCase();
        if (tm !== "off") {
          const editing = (tstatSession.edit === "cool" && tm === "auto") || tm === "cool" ? "cool" : "heat";
          const val = editing === "heat" ? t.hsp : t.csp;
          commitTstatSetpoint(tstatSession.ids, editing, val, { haptic: false });
        }
      }
    }
    function move(e) { if (dragging) apply(e); }
    function start(e) {
      const t = activeTstat();
      if (!t || !tstatSession || !tstatSession.ids?.length) return;
      if (String(t.tm || "").toLowerCase() === "off") return;
      if (tstatSessionEcoHold()) return;
      if (tstatSession?.central && !String(t.tm || "")) return;
      if (e.button != null && e.button !== 0) return;
      dragging = true;
      svg.classList.add("dragging");
      lastCommit = 0;
      apply(e);
      try { svg.setPointerCapture(e.pointerId); } catch {}
      window.addEventListener("pointermove", move, { passive: false });
      window.addEventListener("pointerup", end, { passive: false });
      window.addEventListener("pointercancel", end, { passive: false });
    }
    svg.addEventListener("pointerdown", start);
  }

  function tstatModeLocked(id) {
    const devLock = tstatDeviceModeLock.get(Number(id));
    if (devLock && (devLock.checking || devLock.until > Date.now())) return true;
    return !!(tstatSession?.modeLockUntil > Date.now() && tstatSession.ids?.includes(Number(id)));
  }

  function tstatFanModeLocked(id) {
    const devLock = tstatFanModeLock.get(Number(id));
    return !!(devLock && (devLock.checking || devLock.until > Date.now()));
  }

  function reapplyTstatDeviceModeLocks() {
    const now = Date.now();
    for (const [id, lock] of tstatDeviceModeLock) {
      const t = thermostats.find(x => x.i === id);
      if (t && String(t.tm || "").toLowerCase() === String(lock.mode || "").toLowerCase()) {
        tstatDeviceModeLock.delete(id);
        releaseOptimisticHold(id);
        continue;
      }
      if (lock.until <= now) noteOptimisticExpiry(id, lock);
      if (t) t.tm = lock.mode;
    }
  }

  function reapplyTstatFanModeLocks() {
    const now = Date.now();
    for (const [id, lock] of tstatFanModeLock) {
      const t = thermostats.find(x => x.i === id);
      if (t && String(t.fm || "").toLowerCase() === String(lock.mode || "").toLowerCase()) {
        tstatFanModeLock.delete(id);
        releaseOptimisticHold(id);
        continue;
      }
      if (lock.until <= now) noteOptimisticExpiry(id, lock);
      if (t) {
        t.fm = lock.mode;
        if (t.hasCfs) t.cfs = lock.mode;
      }
    }
  }

  function tstatVaneLocked(id) {
    const devLock = tstatVaneLock.get(Number(id));
    return !!(devLock && (devLock.checking || devLock.until > Date.now()));
  }

  function reapplyTstatVaneLocks() {
    const now = Date.now();
    for (const [id, lock] of tstatVaneLock) {
      const t = thermostats.find(x => x.i === id);
      if (t && String(t.vp || "").toLowerCase() === String(lock.position || "").toLowerCase()) {
        tstatVaneLock.delete(id);
        releaseOptimisticHold(id);
        continue;
      }
      if (lock.until <= now) noteOptimisticExpiry(id, lock);
      if (t) t.vp = lock.position;
    }
  }

  function normalizeTstatModeKey(tm) {
    return String(tm || "").toLowerCase().replace(/[\s_-]+/g, "");
  }

  // Fan / dry / dehumidify: circulate air or moisture, not a heat/cool setpoint.
  function tstatAuxMode(tm) {
    const m = normalizeTstatModeKey(tm);
    return m === "fan" || m === "fanonly" || m === "dry" || m === "drymode"
      || m === "dehumidify" || m === "dehumidification";
  }

  function tstatFanOnlyMode(tm) {
    const m = normalizeTstatModeKey(tm);
    return m === "fan" || m === "fanonly";
  }

  function tstatDryMode(tm) {
    const m = normalizeTstatModeKey(tm);
    return m === "dry" || m === "drymode" || m === "dehumidify" || m === "dehumidification";
  }

  function tstatModeClassName(tm) {
    const key = String(tm || "off").toLowerCase().trim().replace(/[\s_]+/g, "-") || "off";
    return "mode-" + key;
  }

  // Accent class from mode family so fan_only / dry / dehumidify all get green.
  function tstatCardModeClass(t) {
    const tm = String(t?.tm || "").toLowerCase();
    if (tstatEcoOn(t) && tm !== "off") return "mode-eco";
    if (tstatAuxMode(tm)) return "mode-fan";
    if (tm === "emergency heat" || tm === "emergencyheat") return "mode-heat";
    return tstatModeClassName(tm);
  }

  function tstatStateElClass(info, tone) {
    return "quick-fav-tstat-state"
      + (info.active ? " is-active" : "")
      + (tone === "fan" ? " tone-fan" : "");
  }

  function tstatModeDisplayLabel(tm) {
    const m = normalizeTstatModeKey(tm);
    if (m === "heat" || m === "emergencyheat") return "Heat";
    if (m === "cool") return "Cool";
    if (m === "auto") return "Auto";
    if (m === "off") return "Off";
    if (m === "dry" || m === "drymode") return "Dry";
    if (m === "fan" || m === "fanonly") return "Fan";
    if (m === "dehumidify" || m === "dehumidification") return "Dehumidify";
    return tm || "—";
  }

  function tstatModeButtonLabel(t) {
    const tm = String(t?.tm || "").toLowerCase();
    if (tstatEcoOn(t) && tm !== "off") return "Eco";
    return tstatModeDisplayLabel(t?.tm);
  }

  // Nest Eco is an overlay. Anything other than OFF means the Eco range is the hold.
  function tstatHasEco(t) {
    return !!(t && (t.hasEco === 1 || t.hasEco === true));
  }

  function tstatEcoOn(t) {
    if (!tstatHasEco(t)) return false;
    const m = String(t.eco || "").trim().toUpperCase().replace(/[\s-]+/g, "_");
    return m !== "" && m !== "OFF" && m !== "NULL";
  }

  function tstatEcoPoints(t) {
    const heatN = Number(t?.ehsp);
    const coolN = Number(t?.ecsp);
    return {
      heat: Number.isFinite(heatN) ? Math.round(heatN) : null,
      cool: Number.isFinite(coolN) ? Math.round(coolN) : null,
    };
  }

  function tstatEcoRangeLabel(t) {
    const { heat, cool } = tstatEcoPoints(t);
    if (heat != null && cool != null) return heat + "–" + cool;
    if (heat != null) return String(heat);
    if (cool != null) return String(cool);
    return "Eco";
  }

  function tstatSelectedDevices() {
    return (tstatSession?.ids || [])
      .map((id) => thermostats.find((x) => x.i === id))
      .filter(Boolean);
  }

  // Lock the shared dial only when every selected thermostat is holding Eco.
  function tstatSessionEcoHold() {
    const list = tstatSelectedDevices();
    return list.length > 0 && list.every(tstatEcoOn);
  }

  function tstatSetpointIds(ids) {
    return (ids || []).filter((id) => {
      const dev = thermostats.find((x) => x.i === id);
      return dev && !tstatEcoOn(dev);
    });
  }

  function tstatEcoLocked(id) {
    const devLock = tstatEcoLock.get(Number(id));
    return !!(devLock && (devLock.checking || devLock.until > Date.now()));
  }

  function reapplyTstatEcoLocks() {
    const now = Date.now();
    for (const [id, lock] of tstatEcoLock) {
      const t = thermostats.find((x) => x.i === id);
      const got = String(t?.eco || "").trim().toUpperCase();
      const want = String(lock.mode || "").trim().toUpperCase();
      if (t && got === want) {
        tstatEcoLock.delete(id);
        releaseOptimisticHold(id);
        continue;
      }
      if (lock.until <= now) noteOptimisticExpiry(id, lock);
      if (t) t.eco = lock.mode;
    }
  }

  function applyTstatEcoOptimistic(id, mode) {
    const t = thermostats.find((x) => x.i === id);
    if (!t || !tstatHasEco(t)) return;
    const prev = tstatEcoLock.get(id);
    const prevEco = prev ? prev.prevEco : t.eco;
    t.eco = mode;
    tstatEcoLock.set(id, { until: Date.now() + 4000, mode, prevEco });
    armOptimisticSettle(id, 4000);
  }

  // Some Nest models reject Eco while Off. Heat, cool, or auto has to be set first.
  function tstatEcoResumeMode(t) {
    const modes = supportedModes(t).map((m) => String(m).toLowerCase());
    if (modes.includes("auto")) return "auto";
    if (modes.includes("heat")) return "heat";
    if (modes.includes("cool")) return "cool";
    return null;
  }

  function commitEcoMode(id, on) {
    const t = thermostats.find((x) => x.i === id);
    if (!tstatHasEco(t)) return false;
    const mode = on ? "MANUAL_ECO" : "OFF";
    const tm = String(t.tm || "").toLowerCase();
    const resume = on && tm === "off" ? tstatEcoResumeMode(t) : null;
    const ecoSame = String(t.eco || "") === mode;
    if (ecoSame && !resume) return false;
    if (resume) {
      applyTstatModeOptimistic([id], resume);
      const live = thermostats.find((x) => x.i === id);
      if (live) live.os = "idle";
    }
    if (!ecoSame) applyTstatEcoOptimistic(id, mode);
    updateClimateWidgets();
    refreshOpenTstatQuickPopups();
    const cmds = [];
    if (resume) {
      const { cmd, key } = modeCmdForKey(resume);
      if (t.hasCm && (cmd === "setMode" || cmd === "setComfortMode")) cmds.push({ id, cmd: "setComfortMode", val: key });
      else if (cmd === "setMode") cmds.push({ id, cmd, val: key });
      else cmds.push({ id, cmd });
    }
    if (!ecoSame) cmds.push({ id, cmd: "setEcoMode", val: mode });
    if (cmds.length === 1) sendCmd(cmds[0].id, cmds[0].cmd, cmds[0].val);
    else if (cmds.length > 1) sendCmdBatch(cmds);
    reconcileTstat(id);
    return true;
  }

  function setEcoMode(on) {
    if (!tstatSession || tstatSession.ids?.length !== 1) return;
    const id = tstatSession.ids[0];
    const t = thermostats.find((x) => x.i === id);
    if (!tstatHasEco(t)) return;
    const mode = on ? "MANUAL_ECO" : "OFF";
    const tm = String(t.tm || "").toLowerCase();
    const resume = on && tm === "off" ? tstatEcoResumeMode(t) : null;
    if (String(t.eco || "") === mode && !resume) return;
    hapticTap();
    commitEcoMode(id, on);
  }

  let tstatModeLabelRo = null;

  function fitTstatModeLabel(btn) {
    const label = btn && btn.querySelector(".quick-fav-ctl-mode-label");
    if (!label) return;
    label.style.fontSize = "";
    if (!btn.clientWidth) return;
    const caret = btn.querySelector(".quick-fav-ctl-mode-caret");
    const cs = getComputedStyle(btn);
    let avail = btn.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
    if (caret) avail -= caret.offsetWidth + (parseFloat(cs.columnGap || cs.gap) || 0);
    if (avail < 8) return;
    const textW = () => {
      const r = document.createRange();
      r.selectNodeContents(label);
      return r.getBoundingClientRect().width;
    };
    let px = 13;
    while (px > 8 && textW() > avail) {
      px -= 0.5;
      label.style.fontSize = px + "px";
    }
  }

  function scheduleFitTstatModeLabel(btn) {
    requestAnimationFrame(() => fitTstatModeLabel(btn));
    if (typeof ResizeObserver === "undefined") return;
    if (!tstatModeLabelRo) {
      tstatModeLabelRo = new ResizeObserver((entries) => {
        for (const e of entries) {
          if (!e.target.isConnected) tstatModeLabelRo.unobserve(e.target);
          else fitTstatModeLabel(e.target);
        }
      });
    }
    tstatModeLabelRo.observe(btn);
  }

  // Compact favorites: ring accent from operating state (mode off → muted).
  function favoriteTstatCompactStateClass(t) {
    const tm = String(t?.tm || "").toLowerCase();
    if (tm === "off") return "state-off";
    if (tstatAuxMode(tm)) return "state-fan";
    const os = String(t?.os || "").toLowerCase();
    if (os === "heating" || os === "pending heat") return "state-heat";
    if (os === "cooling" || os === "pending cool") return "state-cool";
    if (os === "fan" || os === "fan only" || os === "fan_only") return "state-fan";
    if (t?.hasFm && fanModeActive(t.fm)) return "state-fan";
    return "state-off";
  }

  function syncFavoriteTstatCompactState(card, t) {
    const next = favoriteTstatCompactStateClass(t);
    for (const cls of ["state-heat", "state-cool", "state-fan", "state-off"]) {
      card.classList.toggle(cls, cls === next);
    }
  }

  function openFavoriteTstatPopup(t, anchor) {
    hapticTap();
    openTstatPopupForDevice(t.i, anchor || null);
  }

  // Compact favorites: whole-tile tap opens the thermostat popup.
  function attachTstatTap(card, t) {
    const TAP_MOVE = 10;
    const TAP_MAX_MS = 500;
    let downX = 0, downY = 0, downT = 0, active = false;

    card.addEventListener("pointerdown", (e) => {
      if (e.button != null && e.button !== 0) return;
      if (!card.classList.contains("fav-size-compact")) return;
      if (e.target.closest(".quick-fav-tstat-controls")) return;
      if (e.target.closest(".quick-fav-ctl")) return;
      active = true;
      downX = e.clientX; downY = e.clientY; downT = Date.now();
    }, { passive: true });

    card.addEventListener("pointerup", (e) => {
      if (!active) return;
      active = false;
      if (!card.classList.contains("fav-size-compact")) return;
      if (e.target.closest(".quick-fav-tstat-controls")) return;
      if (e.target.closest(".quick-fav-ctl")) return;
      const dx = Math.abs(e.clientX - downX);
      const dy = Math.abs(e.clientY - downY);
      if (dx > TAP_MOVE || dy > TAP_MOVE) return;
      if (Date.now() - downT > TAP_MAX_MS) return;
      openFavoriteTstatPopup(t, card);
    }, { passive: true });

    card.addEventListener("pointercancel", () => { active = false; }, { passive: true });
  }

  function makeFavoriteTstatCompactDial(currentTemp) {
    const dial = ce("div", "quick-fav-tstat-dial");
    const svg = svgEl("svg", {
      viewBox: "0 0 48 48",
      class: "quick-fav-tstat-ring",
      "aria-hidden": "true",
    });
    svg.appendChild(svgEl("circle", {
      class: "quick-fav-tstat-ring-track",
      cx: "24", cy: "24", r: "20",
      fill: "none",
    }));
    dial.appendChild(svg);
    const temp = ce("span", "quick-fav-tstat-dial-temp");
    temp.textContent = currentTemp;
    dial.appendChild(temp);
    return { dial, temp };
  }

  function favoriteTstatTarget(t) {
    const tm = String(t?.tm || "").toLowerCase();
    if (tm === "off" || tstatFanOnlyMode(tm)) return null;
    if (tm === "cool" || tstatDryMode(tm)) return "cool";
    if (tm === "heat" || tm === "emergency heat" || tm === "emergencyheat") return "heat";
    if (tm === "auto") {
      const os = String(t?.os || "").toLowerCase();
      if (os === "cooling" || os === "pending cool") return "cool";
      return "heat";
    }
    return "heat";
  }

  function favoriteTstatTone(t) {
    const tm = String(t?.tm || "").toLowerCase();
    if (tm === "off") return "off";
    if (tstatAuxMode(tm)) return "fan";
    return favoriteTstatTarget(t) || "off";
  }

  function favoriteTstatTemps(t) {
    const unit = normalizeTstatUnit(t.u);
    const deg = "°" + unit;
    const current = t.temp != null ? Math.round(t.temp) + deg : "—";
    const tm = String(t?.tm || "").toLowerCase();
    const tone = favoriteTstatTone(t);
    if (tstatEcoOn(t) && tm !== "off") {
      const value = tstatEcoRangeLabel(t);
      return { current, setpoint: value, value, unit: "", tone: "eco", eco: true };
    }
    if (tm === "off") return { current, setpoint: "Off", value: "Off", unit: "", tone: "off" };
    if (tstatFanOnlyMode(tm)) return { current, setpoint: "Fan", value: "Fan", unit: "", tone };
    const target = favoriteTstatTarget(t);
    if (!target) return { current, setpoint: "—", value: "—", unit: "", tone };
    const sp = target === "heat" ? t.hsp : t.csp;
    if (sp == null) return { current, setpoint: "—", value: "—", unit: "", tone };
    const value = String(Math.round(Number(sp)));
    return { current, setpoint: value + deg, value, unit: deg, tone };
  }

  function paintTstatSetpoint(el, temps) {
    const label = !temps.unit && (temps.tone === "off" || temps.tone === "fan" || temps.eco);
    el.className = "quick-fav-tstat-sp " + temps.tone + (label ? " is-label" : "") + (temps.eco ? " eco" : "");
    el.replaceChildren();
    el.appendChild(document.createTextNode(temps.value));
    if (temps.unit) {
      const unitEl = ce("span", "quick-fav-tstat-unit");
      unitEl.textContent = temps.unit;
      el.appendChild(unitEl);
    }
  }

  function favoriteTstatState(t) {
    const unit = normalizeTstatUnit(t.u);
    const deg = "°" + unit;
    const tm = String(t?.tm || "").toLowerCase();
    const os = String(t?.os || "").toLowerCase();
    const now = t.temp != null ? Math.round(t.temp) + deg : "—";
    let prefix = "Now ";
    let active = false;
    if (tm === "off") prefix = "Off · now ";
    else if (tstatAuxMode(tm)) {
      prefix = tstatModeDisplayLabel(tm) + " · now ";
      active = true;
    } else if (os === "heating" || os === "pending heat") { prefix = "Heating · now "; active = true; }
    else if (os === "cooling" || os === "pending cool") { prefix = "Cooling · now "; active = true; }
    else if (os === "fan" || os === "fan only" || os === "fan_only") { prefix = "Fan · now "; active = true; }
    if (tstatEcoOn(t) && tm !== "off") {
      prefix = prefix === "Now " ? "Eco · now " : ("Eco · " + prefix);
    }
    return { prefix, now, active, label: prefix + now };
  }

  function paintTstatStateTxt(el, info) {
    el.replaceChildren();
    el.appendChild(document.createTextNode(info.prefix));
    const nowEl = ce("span", "quick-fav-tstat-now");
    nowEl.textContent = info.now;
    el.appendChild(nowEl);
  }

  function modeCmdForKey(key) {
    const k = String(key).toLowerCase();
    const def = TSTAT_MODE_DEFS.find(m => m.key === k);
    if (def) return { cmd: def.cmd, key: k };
    if (k === "off") return { cmd: "off", key: k };
    return { cmd: "setMode", key: k };
  }

  function applyTstatModeOptimistic(ids, key) {
    for (const id of ids) {
      const t = thermostats.find(x => x.i === id);
      if (!t) continue;
      const prev = tstatDeviceModeLock.get(id);
      const prevTm = prev ? prev.prevTm : t.tm;
      const prevOs = prev ? prev.prevOs : t.os;
      t.tm = key;
      if (key === "heat") t.os = "heating";
      else if (key === "cool" || tstatDryMode(key)) t.os = "cooling";
      else if (key === "off") t.os = "idle";
      else if (key === "auto") t.os = "idle";
      else if (tstatFanOnlyMode(key)) t.os = "fan";
      tstatDeviceModeLock.set(id, { until: Date.now() + 4000, mode: key, prevTm, prevOs });
      armOptimisticSettle(id, 4000);
    }
    refreshOpenTstatQuickPopups();
  }

  function applyTstatFanModeOptimistic(ids, fm) {
    const key = String(fm || "").toLowerCase();
    for (const id of ids) {
      const t = thermostats.find(x => x.i === id);
      if (!t || !(t.hasFm || deviceHasComfortFan(t))) continue;
      const prev = tstatFanModeLock.get(id);
      const prevFm = prev ? prev.prevFm : t.fm;
      const prevCfs = prev ? prev.prevCfs : t.cfs;
      const prevOs = prev ? prev.prevOs : t.os;
      t.fm = key;
      if (t.hasCfs) t.cfs = key;
      const tm = String(t.tm || "").toLowerCase();
      if (tm === "off") {
        if (key === "on" || key === "circulate") t.os = "fan";
        else if (key === "auto") t.os = "idle";
      }
      tstatFanModeLock.set(id, { until: Date.now() + LEVEL_OPTIMISTIC_MS, mode: key, prevFm, prevCfs, prevOs });
      armOptimisticSettle(id, LEVEL_OPTIMISTIC_MS);
    }
    refreshOpenTstatQuickPopups();
  }

  function sendTstatModeCmd(id, cmd, key) {
    const t = thermostats.find((x) => x.i === id);
    if (t?.hasCm && (cmd === "setMode" || cmd === "setComfortMode")) {
      return sendCmd(id, "setComfortMode", key);
    }
    if (cmd === "setMode") return sendCmd(id, cmd, key);
    return sendCmd(id, cmd);
  }

  function adjustFavoriteTstat(id, delta) {
    const t = thermostats.find(x => x.i === id);
    if (!t || tstatEcoOn(t)) return;
    const target = favoriteTstatTarget(t);
    if (!target) return;
    const unit = normalizeTstatUnit(t.u);
    const field = target === "heat" ? "hsp" : "csp";
    const cur = Number(t[field]);
    const base = Number.isFinite(cur) ? cur : (target === "heat" ? 70 : 74);
    const val = clampSetpoint(base + delta, unit);
    commitTstatSetpoint([id], target, val);
  }

  function refreshOpenTstatQuickPopups() {
    postCall("refreshFavoritesPopup");
    postCall("refreshThermostatsPopup");
  }

  function closeFavoriteTstatModeMenu() {
    if (favTstatModeMenuCleanup) {
      favTstatModeMenuCleanup();
      favTstatModeMenuCleanup = null;
    }
    if (favTstatModeMenu) {
      favTstatModeMenu.remove();
      favTstatModeMenu = null;
    }
    favTstatModeMenuId = null;
    favTstatModeMenuAnchor = null;
  }

  function repositionFavoriteTstatModeMenu() {
    const menu = favTstatModeMenu;
    if (!menu) return;
    let anchorBtn = favTstatModeMenuAnchor;
    if (!anchorBtn?.isConnected && favTstatModeMenuId != null) {
      anchorBtn = favTstatMap.get(favTstatModeMenuId)?.modeBtn
        || tstatsPopupMap.get(favTstatModeMenuId)?.modeBtn || null;
      favTstatModeMenuAnchor = anchorBtn;
    }
    if (!anchorBtn) return;
    const rect = anchorBtn.getBoundingClientRect();
    const menuW = menu.offsetWidth;
    const menuH = menu.offsetHeight;
    let top = rect.top - menuH - 6;
    if (top < 8) top = rect.bottom + 6;
    let left = rect.left + rect.width / 2 - menuW / 2;
    left = Math.max(8, Math.min(left, window.innerWidth - menuW - 8));
    menu.style.top = top + "px";
    menu.style.left = left + "px";
  }

  function syncFavoriteTstatModeMenu(t) {
    if (!favTstatModeMenu) return;
    const current = String(t?.tm || "").toLowerCase();
    const ecoOn = tstatEcoOn(t) && current !== "off";
    for (const b of favTstatModeMenu.querySelectorAll(".quick-fav-mode-opt")) {
      const key = b.dataset.modeKey;
      const active = key === "eco" ? ecoOn : (!ecoOn && key === current);
      b.classList.toggle("active", active);
      if (active) b.setAttribute("aria-selected", "true");
      else b.removeAttribute("aria-selected");
    }
  }

  function applyFavoriteTstatMode(id, key) {
    const t = thermostats.find((x) => x.i === id);
    if (!t) return;
    const current = String(t.tm || "").toLowerCase();
    const ecoOn = tstatEcoOn(t) && current !== "off";
    if (key === current && !ecoOn) {
      closeFavoriteTstatModeMenu();
      return;
    }
    const { cmd } = modeCmdForKey(key);
    hapticTap();
    closeFavoriteTstatModeMenu();
    if (ecoOn) commitEcoMode(id, false);
    if (key === current) return;
    applyTstatModeOptimistic([id], key);
    if (tstatSession?.ids?.includes(id)) {
      tstatSession.modeLockUntil = Date.now() + 4000;
      tstatSession.lockedMode = key;
      renderTstatDial();
      renderTstatControls();
    }
    updateClimateWidgets();
    sendTstatModeCmd(id, cmd, key);
    reconcileTstat(id);
  }

  function openFavoriteTstatModeMenu(anchorBtn, tstatId) {
    closeFavoriteTstatModeMenu();
    const t = thermostats.find(x => x.i === tstatId);
    if (!t) return;
    const modes = supportedModes(t);
    if (!modes.length) return;

    const menu = ce("div", "quick-fav-mode-menu");
    menu.setAttribute("role", "listbox");
    const current = String(t.tm || "").toLowerCase();
    const ecoOn = tstatEcoOn(t) && current !== "off";

    if (tstatHasEco(t)) {
      const ecoBtn = ce("button", "tstat-mode quick-fav-mode-opt");
      ecoBtn.type = "button";
      ecoBtn.setAttribute("role", "option");
      ecoBtn.dataset.modeKey = "eco";
      ecoBtn.textContent = "Eco";
      ecoBtn.setAttribute("aria-label", "Eco");
      if (ecoOn) {
        ecoBtn.classList.add("active");
        ecoBtn.setAttribute("aria-selected", "true");
      }
      ecoBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        const live = thermostats.find((x) => x.i === tstatId);
        const liveTm = String(live?.tm || "").toLowerCase();
        if (!live || (tstatEcoOn(live) && liveTm !== "off")) {
          closeFavoriteTstatModeMenu();
          return;
        }
        hapticTap();
        closeFavoriteTstatModeMenu();
        commitEcoMode(tstatId, true);
      });
      menu.appendChild(ecoBtn);
    }

    for (const m of modes) {
      const key = String(m).toLowerCase();
      const b = ce("button", "tstat-mode quick-fav-mode-opt");
      if (key === "off") b.classList.add("off");
      b.type = "button";
      b.setAttribute("role", "option");
      b.dataset.modeKey = key;
      b.textContent = tstatModeDisplayLabel(key);
      if (!ecoOn && key === current) {
        b.classList.add("active");
        b.setAttribute("aria-selected", "true");
      }
      b.addEventListener("click", (e) => {
        e.stopPropagation();
        applyFavoriteTstatMode(tstatId, key);
      });
      menu.appendChild(b);
    }

    document.body.appendChild(menu);
    favTstatModeMenu = menu;
    favTstatModeMenuId = tstatId;
    favTstatModeMenuAnchor = anchorBtn;

    repositionFavoriteTstatModeMenu();

    anchorBtn.setAttribute("aria-expanded", "true");

    const onOutside = (e) => {
      if (menu.contains(e.target) || anchorBtn.contains(e.target)) return;
      closeFavoriteTstatModeMenu();
    };
    const onKey = (e) => {
      if (e.key === "Escape") closeFavoriteTstatModeMenu();
    };
    setTimeout(() => {
      document.addEventListener("click", onOutside);
      document.addEventListener("keydown", onKey);
    }, 0);

    favTstatModeMenuCleanup = () => {
      document.removeEventListener("click", onOutside);
      document.removeEventListener("keydown", onKey);
      anchorBtn.setAttribute("aria-expanded", "false");
      favTstatModeMenuAnchor = null;
    };
  }

  function closeCentralTstatTargetMenu() {
    if (centralTstatTargetMenuCleanup) {
      centralTstatTargetMenuCleanup();
      centralTstatTargetMenuCleanup = null;
    }
    if (centralTstatTargetMenu) {
      centralTstatTargetMenu.remove();
      centralTstatTargetMenu = null;
    }
    centralTstatTargetMenuAnchor = null;
  }

  function repositionCentralTstatTargetMenu() {
    const menu = centralTstatTargetMenu;
    const anchorBtn = centralTstatTargetMenuAnchor;
    if (!menu || !anchorBtn?.isConnected) return;
    const rect = anchorBtn.getBoundingClientRect();
    const menuW = menu.offsetWidth;
    const menuH = menu.offsetHeight;
    let top = rect.bottom + 6;
    if (top + menuH > window.innerHeight - 8) top = rect.top - menuH - 6;
    let left = rect.left;
    left = Math.max(8, Math.min(left, window.innerWidth - menuW - 8));
    menu.style.top = top + "px";
    menu.style.left = left + "px";
  }

  function syncCentralTstatTargetMenu() {
    if (!centralTstatTargetMenu || !tstatTargetPickerEnabled()) return;
    const allIds = tstatSession.allIds || [];
    const selectedSet = deviceIdSet(tstatSession.ids);
    const allSelected = allDeviceIdsSelected(allIds, tstatSession.ids);
    const selectAllBtn = centralTstatTargetMenu.querySelector(".tstat-target-all");
    if (selectAllBtn) {
      const selectAllName = selectAllBtn.querySelector(".tstat-target-name");
      const label = selectAllControlLabel(allSelected);
      if (selectAllName) selectAllName.textContent = label;
      selectAllBtn.setAttribute("aria-label", label);
      selectAllBtn.classList.toggle("active", allSelected);
      selectAllBtn.setAttribute("aria-selected", allSelected ? "true" : "false");
    }
    for (const b of centralTstatTargetMenu.querySelectorAll(".tstat-target-opt:not(.tstat-target-all)")) {
      const on = selectedSet.has(String(b.dataset.tstatId));
      b.classList.toggle("active", on);
      if (on) b.setAttribute("aria-selected", "true");
      else b.removeAttribute("aria-selected");
    }
  }

  function openCentralTstatTargetMenu(anchorBtn) {
    closeCentralTstatTargetMenu();
    if (!tstatTargetPickerEnabled()) return;

    const menu = ce("div", "tstat-target-menu");
    menu.setAttribute("role", "listbox");
    menu.setAttribute("aria-multiselectable", "true");

    const allIds = tstatSession.allIds || thermostats.map((t) => t.i);
    const selectedSet = deviceIdSet(tstatSession.ids);
    const allSelected = allDeviceIdsSelected(allIds, tstatSession.ids);

    const selectAllBtn = ce("button", "tstat-target-opt tstat-target-all");
    selectAllBtn.type = "button";
    selectAllBtn.setAttribute("role", "option");
    const selectAllCheck = ce("span", "tstat-target-check");
    const selectAllInfo = ce("span", "tstat-target-info");
    const selectAllName = ce("span", "tstat-target-name");
    const selectAllLabel = selectAllControlLabel(allSelected);
    selectAllName.textContent = selectAllLabel;
    selectAllBtn.setAttribute("aria-label", selectAllLabel);
    selectAllInfo.appendChild(selectAllName);
    selectAllBtn.appendChild(selectAllCheck);
    selectAllBtn.appendChild(selectAllInfo);
    if (allSelected) {
      selectAllBtn.classList.add("active");
      selectAllBtn.setAttribute("aria-selected", "true");
    }
    selectAllBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      hapticTap();
      const liveIds = tstatSession.allIds || allIds;
      const currentlyAll = allDeviceIdsSelected(liveIds, tstatSession.ids);
      applyCentralTstatSelection(currentlyAll ? [] : liveIds.slice());
    });
    menu.appendChild(selectAllBtn);

    const pool = tstatSession.roomGroup
      ? allIds.map((id) => thermostats.find((t) => t.i === id)).filter(Boolean)
      : centralThermostatsSorted();
    for (const t of pool) {
      const b = ce("button", "tstat-target-opt");
      b.type = "button";
      b.setAttribute("role", "option");
      b.dataset.tstatId = String(t.i);
      const check = ce("span", "tstat-target-check");
      const info = ce("span", "tstat-target-info");
      const name = ce("span", "tstat-target-name");
      name.textContent = t.n || ("Thermostat " + t.i);
      const room = ce("span", "tstat-target-room");
      room.textContent = postCall("roomLabel", t.r) || String(t.r ?? "");
      info.appendChild(name);
      info.appendChild(room);
      b.appendChild(check);
      b.appendChild(info);
      if (selectedSet.has(String(t.i))) {
        b.classList.add("active");
        b.setAttribute("aria-selected", "true");
      }
      b.addEventListener("click", (e) => {
        e.stopPropagation();
        hapticTap();
        const next = deviceIdSet(tstatSession.ids);
        const key = String(t.i);
        if (next.has(key)) next.delete(key);
        else next.add(key);
        applyCentralTstatSelection([...next]);
      });
      menu.appendChild(b);
    }

    document.body.appendChild(menu);
    centralTstatTargetMenu = menu;
    centralTstatTargetMenuAnchor = anchorBtn;
    repositionCentralTstatTargetMenu();
    anchorBtn.setAttribute("aria-expanded", "true");

    const onOutside = (e) => {
      if (menu.contains(e.target) || anchorBtn.contains(e.target)) return;
      closeCentralTstatTargetMenu();
    };
    const onKey = (e) => {
      if (e.key === "Escape") closeCentralTstatTargetMenu();
    };
    setTimeout(() => {
      document.addEventListener("click", onOutside);
      document.addEventListener("keydown", onKey);
    }, 0);

    centralTstatTargetMenuCleanup = () => {
      document.removeEventListener("click", onOutside);
      document.removeEventListener("keydown", onKey);
      anchorBtn.setAttribute("aria-expanded", "false");
      centralTstatTargetMenuAnchor = null;
    };
  }

  function setTstatMode(cmd, key) {
    if (!tstatSession || !tstatSession.ids?.length) return;
    const ids = tstatSession.ids;
    applyTstatModeOptimistic(ids, key);
    if (tstatSession.central) {
      const ct = tstatSession.centralTstat;
      ct.tm = key;
      if (ct.hsp == null) {
        const ref = thermostats.find(x => x.hsp != null);
        ct.hsp = ref ? Number(ref.hsp) : 70;
      }
      if (ct.csp == null) {
        const ref = thermostats.find(x => x.csp != null);
        ct.csp = ref ? Number(ref.csp) : 74;
      }
      tstatSession.edit = (key === "cool" || tstatDryMode(key)) ? "cool" : "heat";
    }
    tstatSession.modeLockUntil = Date.now() + 4000;
    tstatSession.lockedMode = key;
    renderTstatDial(); renderTstatControls(); updateClimateWidgets();
    for (const id of ids) sendTstatModeCmd(id, cmd, key);
    for (const id of ids) reconcileTstat(id);
  }

  function setFanMode(fm) {
    if (!tstatSession || !tstatSession.ids?.length) return;
    const ids = tstatSession.ids;
    applyTstatFanModeOptimistic(ids, fm);
    if (fm === "on") {
      for (const id of ids) {
        const t = thermostats.find((x) => x.i === id);
        if (!t?.hasFm) continue;
        if (!t.fs && deviceHasFanSpeed(t)) {
          const levels = supportedFanSpeeds(t);
          t.fs = levels.includes("medium") ? "medium" : levels[0] || "medium";
        }
      }
    }
    renderTstatControls(); updateClimateWidgets();
    for (const id of ids) sendCmd(id, "setFanMode", fm);
    if (tstatSession.central) tstatSession.centralTstat.fm = fm;
    if (fm === "on") {
      for (const id of ids) {
        const t = thermostats.find((x) => x.i === id);
        if (t?.fs) sendCmd(id, "setFanSpeed", t.fs);
      }
    }
    for (const id of ids) reconcileTstat(id);
  }

  function setFanSpeed(lv) {
    if (!tstatSession || !tstatSession.ids?.length) return;
    const ids = tstatSession.ids;
    for (const id of ids) for (const t of thermostats) if (t.i === id && deviceHasFanSpeed(t)) t.fs = lv;
    renderTstatControls();
    if (tstatSession.central) tstatSession.centralTstat.fs = lv;
    for (const id of ids) sendCmd(id, "setFanSpeed", lv);
  }

  function setComfortFanSpeed(lv) {
    if (!tstatSession || !tstatSession.ids?.length) return;
    const ids = tstatSession.ids.filter((id) => {
      const t = thermostats.find((x) => x.i === id);
      return t && deviceHasComfortFan(t);
    });
    if (!ids.length) return;
    applyTstatFanModeOptimistic(ids, lv);
    renderTstatControls();
    if (tstatSession.central) {
      tstatSession.centralTstat.cfs = lv;
      tstatSession.centralTstat.fm = lv;
    }
    for (const id of ids) {
      const t = thermostats.find((x) => x.i === id);
      sendCmd(id, t?.hasCfs ? "setComfortFanSpeed" : "setFanMode", lv);
    }
    for (const id of ids) reconcileTstat(id);
  }

  function setVanePosition(pos) {
    if (!tstatSession || !tstatSession.ids?.length) return;
    const ids = tstatSession.ids.filter((id) => {
      const t = thermostats.find((x) => x.i === id);
      return t && deviceHasVane(t);
    });
    if (!ids.length) return;
    for (const id of ids) {
      const t = thermostats.find((x) => x.i === id);
      if (!t) continue;
      const prev = tstatVaneLock.get(id);
      const prevVp = prev ? prev.prevVp : t.vp;
      t.vp = pos;
      tstatVaneLock.set(id, { until: Date.now() + LEVEL_OPTIMISTIC_MS, position: pos, prevVp });
      armOptimisticSettle(id, LEVEL_OPTIMISTIC_MS);
    }
    renderTstatControls();
    if (tstatSession.central) tstatSession.centralTstat.vp = pos;
    for (const id of ids) sendCmd(id, "setVanePosition", pos);
    for (const id of ids) reconcileTstat(id);
  }

  function positionTstatPopup(anchorEl) {
    const popup = ensureTstatPopup();
    const panel = popup._panel;
    // Centered on screen; size is handled by CSS (responsive).
    panel.style.width = "";
    panel.style.left = "";
    panel.style.top = "";
  }

  function openCentralTstatPopup() {
    cancelAllSlideGestures();
    closeTstatPopup();
    if (colorSession) closeColorPopup(false);
    closeMusicMasterPopup();
    closeFanMasterPopup();
    closeShadeMasterPopup();
    if (!thermostats.length) return;
    const ids = thermostats.map((t) => t.i);
    const first = thermostats[0];
    tstatSession = {
      rid: null,
      anchorEl: CENTRAL_TSTAT_BTN,
      ids: ids.slice(),
      allIds: ids.slice(),
      unit: normalizeTstatUnit(first?.u),
      edit: "heat",
      central: true,
      centralTstat: buildCentralTstat(thermostats, normalizeTstatUnit(first?.u)),
    };
    const popup = ensureTstatPopup();
    renderTstatDial();
    renderTstatControls();
    updateTstatHeadExtras();
    positionTstatPopup(CENTRAL_TSTAT_BTN);
    popup.removeAttribute("hidden");
    popup.classList.add("open");
    publishMld({ tstatSession: tstatSession, tstatPopup: popup });
  }

  function openTstatPopup(rid, anchorEl) {
    cancelAllSlideGestures();
    closeTstatPopup();
    if (colorSession) closeColorPopup(false);
    closeMusicMasterPopup();
    closeFanMasterPopup();
    closeShadeMasterPopup();
    const roomKey = normalizeRoomId(rid);
    const list = thermoByRoom.get(roomKey) || [];
    if (!list.length) return;
    if (list.length === 1) {
      openTstatPopupForDevice(list[0].i, anchorEl);
      return;
    }
    const ids = list.map((x) => x.i);
    // Start on one device so mode/fan caps are always that unit's own list.
    // Target picker can switch among roommates (or select several for setpoints).
    tstatSession = {
      rid: roomKey,
      anchorEl,
      ids: [list[0].i],
      allIds: ids.slice(),
      unit: normalizeTstatUnit(list[0].u),
      edit: "heat",
      roomGroup: true,
    };
    const popup = ensureTstatPopup();
    renderTstatDial();
    renderTstatControls();
    updateTstatHeadExtras();
    positionTstatPopup(anchorEl);
    popup.removeAttribute("hidden");
    popup.classList.add("open");
    publishMld({ tstatSession: tstatSession, tstatPopup: popup });
  }

  function openTstatPopupForDevice(tstatId, anchorEl) {
    cancelAllSlideGestures();
    closeTstatPopup();
    if (colorSession) closeColorPopup(false);
    closeMusicMasterPopup();
    closeFanMasterPopup();
    closeShadeMasterPopup();
    const t = thermostats.find((x) => x.i === tstatId);
    if (!t) return;
    tstatSession = {
      rid: normalizeRoomId(t.r),
      anchorEl,
      ids: [t.i],
      unit: normalizeTstatUnit(t.u),
      edit: "heat",
    };
    const popup = ensureTstatPopup();
    renderTstatDial();
    renderTstatControls();
    updateTstatFavButton();
    positionTstatPopup(anchorEl);
    popup.removeAttribute("hidden");
    popup.classList.add("open");
    publishMld({ tstatSession: tstatSession, tstatPopup: popup });
  }

  function closeTstatPopup() {
    closeCentralTstatTargetMenu();
    if (tstatPopup) {
      tstatPopup.setAttribute("hidden", "");
      tstatPopup.classList.remove("open");
    }
    tstatSession = null;
    publishMld({ tstatSession: null, tstatPopup: tstatPopup });
  }

  function ensureMusicMasterPopup() {
    if (musicMasterPopup) return musicMasterPopup;
    const popup = ce("div", "music-master-popup");
    popup.hidden = true;
    popup.setAttribute("role", "dialog");
    popup.setAttribute("aria-modal", "true");
    popup.setAttribute("aria-label", "All music");

    const panel = ce("div", "music-master-panel");
    const head = ce("div", "music-master-head");
    const title = ce("div", "music-master-title");
    title.textContent = "All music";
    const closeBtn = ce("button", "music-master-close");
    closeBtn.type = "button";
    closeBtn.setAttribute("aria-label", "Close");
    closeBtn.textContent = "\u00d7";
    head.appendChild(title);
    head.appendChild(closeBtn);

    const body = ce("div", "music-master-body");
    panel.appendChild(head);
    panel.appendChild(body);
    popup.appendChild(panel);
    appendPopup(popup);

    bindPopupDismiss(popup, panel, closeBtn, closeMusicMasterPopup);
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && popup.classList.contains("open")) closeMusicMasterPopup();
    });

    popup._body = body;
    musicMasterPopup = popup;
    return popup;
  }

  function renderMusicMasterBody() {
    const popup = ensureMusicMasterPopup();
    const body = popup._body;
    body.innerHTML = "";
    const any = (cap) => music.some((d) => musicControls(d)[cap]);
    const canPlay = any("play");
    const canPause = any("pause");
    const canStop = any("stop");
    const canVolume = any("volume");

    const transport = ce("div", "music-master-transport");
    const playBtn = ce("button", "music-btn music-btn-primary");
    playBtn.type = "button";
    playBtn.setAttribute("aria-label", "Play all");
    playBtn.innerHTML = MUSIC_PLAY_SVG;
    playBtn.disabled = !canPlay;
    playBtn.addEventListener("click", () => postCall("broadcastMusic", "play"));
    const pauseBtn = ce("button", "music-btn music-btn-primary");
    pauseBtn.type = "button";
    pauseBtn.setAttribute("aria-label", "Pause all");
    pauseBtn.innerHTML = MUSIC_PAUSE_SVG;
    pauseBtn.disabled = !canPause;
    pauseBtn.addEventListener("click", () => postCall("broadcastMusic", "pause"));
    const stopBtn = ce("button", "music-btn");
    stopBtn.type = "button";
    stopBtn.setAttribute("aria-label", "Stop all");
    stopBtn.innerHTML = MUSIC_STOP_SVG;
    stopBtn.disabled = !canStop;
    stopBtn.addEventListener("click", () => postCall("broadcastMusic", "stop"));
    transport.appendChild(playBtn);
    transport.appendChild(pauseBtn);
    transport.appendChild(stopBtn);
    body.appendChild(transport);

    const volRow = ce("div", "music-master-volume");
    const volLabel = ce("span", "music-master-volume-label");
    volLabel.textContent = "Volume";
    const volDown = ce("button", "music-btn music-master-vol-btn");
    volDown.type = "button";
    volDown.setAttribute("aria-label", "Volume down for all");
    volDown.textContent = "\u2212";
    volDown.disabled = !canVolume;
    volDown.addEventListener("click", () => postCall("broadcastMusicVolume", -MUSIC_VOL_STEP));
    const volUp = ce("button", "music-btn music-master-vol-btn");
    volUp.type = "button";
    volUp.setAttribute("aria-label", "Volume up for all");
    volUp.textContent = "+";
    volUp.disabled = !canVolume;
    volUp.addEventListener("click", () => postCall("broadcastMusicVolume", MUSIC_VOL_STEP));
    volRow.appendChild(volLabel);
    volRow.appendChild(volDown);
    volRow.appendChild(volUp);
    body.appendChild(volRow);
  }

  function openMusicMasterPopup() {
    cancelAllSlideGestures();
    closeTstatPopup();
    if (colorSession) closeColorPopup(false);
    closeFanMasterPopup();
    closeShadeMasterPopup();
    postCall("closeQuickPopup");
    if (!music.length) return;
    renderMusicMasterBody();
    const popup = ensureMusicMasterPopup();
    popup.removeAttribute("hidden");
    popup.classList.add("open");
    publishMld({ musicMasterPopup: popup });
  }

  function closeMusicMasterPopup() {
    if (!musicMasterPopup) return;
    musicMasterPopup.setAttribute("hidden", "");
    musicMasterPopup.classList.remove("open");
    publishMld({ musicMasterPopup: null });
  }

  function closeMasterTargetMenu(state) {
    if (state.cleanup) {
      state.cleanup();
      state.cleanup = null;
    }
    if (state.menu) {
      state.menu.remove();
      state.menu = null;
    }
    state.anchor = null;
  }

  function repositionMasterTargetMenu(state) {
    const menu = state.menu;
    const anchorBtn = state.anchor;
    if (!menu || !anchorBtn?.isConnected) return;
    const rect = anchorBtn.getBoundingClientRect();
    const menuW = menu.offsetWidth;
    const menuH = menu.offsetHeight;
    let top = rect.bottom + 6;
    if (top + menuH > window.innerHeight - 8) top = rect.top - menuH - 6;
    let left = rect.left;
    left = Math.max(8, Math.min(left, window.innerWidth - menuW - 8));
    menu.style.top = top + "px";
    menu.style.left = left + "px";
  }

  function updateMasterTargetButton(btn, session, labels, getDeviceName) {
    if (!btn) return;
    if (!session) {
      btn.hidden = true;
      return;
    }
    btn.hidden = false;
    const labelEl = btn.querySelector(".tstat-target-btn-label");
    const allCount = (session.allIds || []).length;
    const selCount = session.ids.length;
    let label;
    if (selCount === 0) label = "No " + labels.unit + " selected";
    else if (selCount === allCount) label = labels.all + " (" + allCount + ")";
    else if (selCount === 1) label = getDeviceName(session.ids[0]) || ("1 " + labels.one);
    else label = selCount + " of " + allCount + " " + labels.unit;
    if (labelEl) labelEl.textContent = label;
    btn.setAttribute("aria-label", "Choose " + labels.unit + " to control: " + label);
  }

  function syncMasterTargetMenu(state, session, datasetKey) {
    if (!state.menu || !session) return;
    const allIds = session.allIds || [];
    const selectedSet = deviceIdSet(session.ids);
    const allSelected = allDeviceIdsSelected(allIds, session.ids);
    const selectAllBtn = state.menu.querySelector(".tstat-target-all");
    if (selectAllBtn) {
      const selectAllName = selectAllBtn.querySelector(".tstat-target-name");
      const label = selectAllControlLabel(allSelected);
      if (selectAllName) selectAllName.textContent = label;
      selectAllBtn.setAttribute("aria-label", label);
      selectAllBtn.classList.toggle("active", allSelected);
      selectAllBtn.setAttribute("aria-selected", allSelected ? "true" : "false");
    }
    for (const b of state.menu.querySelectorAll(".tstat-target-opt:not(.tstat-target-all)")) {
      const on = selectedSet.has(String(b.dataset[datasetKey]));
      b.classList.toggle("active", on);
      if (on) b.setAttribute("aria-selected", "true");
      else b.removeAttribute("aria-selected");
    }
  }

  function openMasterTargetMenu(state, anchorBtn, config) {
    closeMasterTargetMenu(state);
    const session = config.getSession();
    if (!session) return;

    const menu = ce("div", "tstat-target-menu");
    menu.setAttribute("role", "listbox");
    menu.setAttribute("aria-multiselectable", "true");

    const allIds = session.allIds || [];
    const selectedSet = deviceIdSet(session.ids);
    const allSelected = allDeviceIdsSelected(allIds, session.ids);

    const selectAllBtn = ce("button", "tstat-target-opt tstat-target-all");
    selectAllBtn.type = "button";
    selectAllBtn.setAttribute("role", "option");
    const selectAllCheck = ce("span", "tstat-target-check");
    const selectAllInfo = ce("span", "tstat-target-info");
    const selectAllName = ce("span", "tstat-target-name");
    const selectAllLabel = selectAllControlLabel(allSelected);
    selectAllName.textContent = selectAllLabel;
    selectAllBtn.setAttribute("aria-label", selectAllLabel);
    selectAllInfo.appendChild(selectAllName);
    selectAllBtn.appendChild(selectAllCheck);
    selectAllBtn.appendChild(selectAllInfo);
    if (allSelected) {
      selectAllBtn.classList.add("active");
      selectAllBtn.setAttribute("aria-selected", "true");
    }
    selectAllBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      hapticTap();
      const live = config.getSession();
      const liveIds = live?.allIds || allIds;
      const currentlyAll = allDeviceIdsSelected(liveIds, live?.ids || []);
      config.onApply(currentlyAll ? [] : liveIds.slice());
    });
    menu.appendChild(selectAllBtn);

    for (const dev of config.getPool()) {
      const b = ce("button", "tstat-target-opt");
      b.type = "button";
      b.setAttribute("role", "option");
      b.dataset[config.datasetKey] = String(dev.i);
      const check = ce("span", "tstat-target-check");
      const info = ce("span", "tstat-target-info");
      const name = ce("span", "tstat-target-name");
      name.textContent = dev.n || (config.deviceFallback + " " + dev.i);
      const room = ce("span", "tstat-target-room");
      room.textContent = postCall("roomLabel", dev.r) || String(dev.r ?? "");
      info.appendChild(name);
      info.appendChild(room);
      b.appendChild(check);
      b.appendChild(info);
      if (selectedSet.has(String(dev.i))) {
        b.classList.add("active");
        b.setAttribute("aria-selected", "true");
      }
      b.addEventListener("click", (e) => {
        e.stopPropagation();
        hapticTap();
        const live = config.getSession();
        const next = deviceIdSet(live?.ids || []);
        const key = String(dev.i);
        if (next.has(key)) next.delete(key);
        else next.add(key);
        config.onApply([...next]);
      });
      menu.appendChild(b);
    }

    document.body.appendChild(menu);
    state.menu = menu;
    state.anchor = anchorBtn;
    repositionMasterTargetMenu(state);
    anchorBtn.setAttribute("aria-expanded", "true");

    const onOutside = (e) => {
      if (menu.contains(e.target) || anchorBtn.contains(e.target)) return;
      if (config.onCloseMenu) config.onCloseMenu();
      else closeMasterTargetMenu(state);
    };
    const onKey = (e) => {
      if (e.key === "Escape") {
        if (config.onCloseMenu) config.onCloseMenu();
        else closeMasterTargetMenu(state);
      }
    };
    setTimeout(() => {
      document.addEventListener("click", onOutside);
      document.addEventListener("keydown", onKey);
    }, 0);

    state.cleanup = () => {
      document.removeEventListener("click", onOutside);
      document.removeEventListener("keydown", onKey);
      anchorBtn.setAttribute("aria-expanded", "false");
      state.anchor = null;
    };
  }

  function closeFanMasterTargetMenu() {
    closeMasterTargetMenu(fanMasterTargetState);
    fanMasterTargetMenu = null;
    fanMasterTargetMenuAnchor = null;
    fanMasterTargetMenuCleanup = null;
  }

  function closeShadeMasterTargetMenu() {
    closeMasterTargetMenu(shadeMasterTargetState);
    shadeMasterTargetMenu = null;
    shadeMasterTargetMenuAnchor = null;
    shadeMasterTargetMenuCleanup = null;
  }

  function applyFanMasterSelection(selectedIds) {
    if (!fanMasterSession) return;
    const allIds = fanMasterSession.allIds || ceilingFans.map((f) => f.i);
    fanMasterSession.ids = keepListedIds(selectedIds, allIds);
    publishMld({ fanMasterSession });
    updateFanMasterHead();
    renderFanMasterBody();
    syncMasterTargetMenu(fanMasterTargetState, fanMasterSession, "fanId");
  }

  function applyShadeMasterSelection(selectedIds) {
    if (!shadeMasterSession) return;
    const allIds = shadeMasterSession.allIds || windowShades.map((s) => s.i);
    shadeMasterSession.ids = keepListedIds(selectedIds, allIds);
    publishMld({ shadeMasterSession });
    updateShadeMasterHead();
    renderShadeMasterBody();
    syncMasterTargetMenu(shadeMasterTargetState, shadeMasterSession, "shadeId");
  }

  function updateFanMasterHead() {
    const popup = fanMasterPopup;
    if (!popup) return;
    updateMasterTargetButton(
      popup._targetBtn,
      fanMasterSession,
      { all: "All fans", unit: "fans", one: "fan" },
      (id) => ceilingFans.find((f) => f.i === id)?.n
    );
    const favBtn = popup._favBtn;
    if (!favBtn) return;
    if (!fanMasterSession?.ids?.length || fanMasterSession.ids.length !== 1 || !isFavoriteableDeviceId(fanMasterSession.ids[0])) {
      favBtn.hidden = true;
      return;
    }
    favBtn.hidden = false;
    syncFavButton(favBtn, fanMasterSession.ids[0]);
  }

  function updateShadeMasterHead() {
    const popup = shadeMasterPopup;
    if (!popup) return;
    updateMasterTargetButton(
      popup._targetBtn,
      shadeMasterSession,
      { all: "All blinds", unit: "blinds", one: "blind" },
      (id) => windowShades.find((s) => s.i === id)?.n
    );
    const favBtn = popup._favBtn;
    if (!favBtn) return;
    if (!shadeMasterSession?.ids?.length || shadeMasterSession.ids.length !== 1 || !isFavoriteableDeviceId(shadeMasterSession.ids[0])) {
      favBtn.hidden = true;
      return;
    }
    favBtn.hidden = false;
    syncFavButton(favBtn, shadeMasterSession.ids[0]);
  }

  function openFanMasterTargetMenu(anchorBtn) {
    closeFanMasterTargetMenu();
    if (!fanMasterSession) return;
    openMasterTargetMenu(fanMasterTargetState, anchorBtn, {
      getSession: () => fanMasterSession,
      onApply: applyFanMasterSelection,
      getPool: () => postCall("sortByRoomThenFullName", ceilingFans) || ceilingFans.slice(),
      datasetKey: "fanId",
      deviceFallback: "Fan",
      onCloseMenu: closeFanMasterTargetMenu,
    });
    fanMasterTargetMenu = fanMasterTargetState.menu;
    fanMasterTargetMenuAnchor = fanMasterTargetState.anchor;
    fanMasterTargetMenuCleanup = fanMasterTargetState.cleanup;
  }

  function openShadeMasterTargetMenu(anchorBtn) {
    closeShadeMasterTargetMenu();
    if (!shadeMasterSession) return;
    openMasterTargetMenu(shadeMasterTargetState, anchorBtn, {
      getSession: () => shadeMasterSession,
      onApply: applyShadeMasterSelection,
      getPool: () => postCall("sortByRoomThenFullName", windowShades) || windowShades.slice(),
      datasetKey: "shadeId",
      deviceFallback: "Shade",
      onCloseMenu: closeShadeMasterTargetMenu,
    });
    shadeMasterTargetMenu = shadeMasterTargetState.menu;
    shadeMasterTargetMenuAnchor = shadeMasterTargetState.anchor;
    shadeMasterTargetMenuCleanup = shadeMasterTargetState.cleanup;
  }

  function ensureFanMasterPopup() {
    if (fanMasterPopup) return fanMasterPopup;
    const popup = ce("div", "fan-master-popup");
    popup.hidden = true;
    popup.setAttribute("role", "dialog");
    popup.setAttribute("aria-modal", "true");
    popup.setAttribute("aria-label", "All fans");

    const panel = ce("div", "fan-master-panel");
    const head = ce("div", "fan-master-head");
    const leading = ce("div", "fan-master-head-leading");
    const title = ce("div", "fan-master-title");
    title.textContent = "All fans";
    const targetBtn = ce("button", "tstat-target-btn");
    targetBtn.type = "button";
    targetBtn.setAttribute("aria-haspopup", "listbox");
    targetBtn.setAttribute("aria-expanded", "false");
    const targetLabel = ce("span", "tstat-target-btn-label");
    const targetCaret = ce("span", "tstat-target-btn-caret");
    targetCaret.setAttribute("aria-hidden", "true");
    targetCaret.textContent = "\u25be";
    targetBtn.appendChild(targetLabel);
    targetBtn.appendChild(targetCaret);
    targetBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      hapticTap();
      if (fanMasterTargetMenu) closeFanMasterTargetMenu();
      else openFanMasterTargetMenu(targetBtn);
    });
    const favBtn = ce("button", "tstat-fav");
    favBtn.type = "button";
    favBtn.hidden = true;
    favBtn.innerHTML = FAVORITES_SVG;
    favBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      if (fanMasterSession?.ids?.length !== 1) return;
      const id = fanMasterSession.ids[0];
      if (id == null || !isFavoriteableDeviceId(id)) return;
      hapticTap();
      postCall("toggleFavorite", id);
    });
    const closeBtn = ce("button", "fan-master-close");
    closeBtn.type = "button";
    closeBtn.setAttribute("aria-label", "Close");
    closeBtn.textContent = "\u00d7";
    leading.appendChild(title);
    leading.appendChild(targetBtn);
    leading.appendChild(favBtn);
    head.appendChild(leading);
    head.appendChild(closeBtn);

    const body = ce("div", "fan-master-body");
    panel.appendChild(head);
    panel.appendChild(body);
    popup.appendChild(panel);
    appendPopup(popup);

    bindPopupDismiss(popup, panel, closeBtn, closeFanMasterPopup);
    document.addEventListener("keydown", (e) => {
      if (e.key !== "Escape" || !popup.classList.contains("open")) return;
      if (fanMasterTargetMenu) { closeFanMasterTargetMenu(); return; }
      closeFanMasterPopup();
    });

    popup._body = body;
    popup._title = title;
    popup._targetBtn = targetBtn;
    popup._favBtn = favBtn;
    fanMasterPopup = popup;
    return popup;
  }

  function renderFanMasterBody() {
    const popup = ensureFanMasterPopup();
    const body = popup._body;
    body.innerHTML = "";
    const selectedIds = new Set(fanMasterSession?.ids || []);
    const selectedFans = ceilingFans.filter((f) => selectedIds.has(f.i));
    const noneSelected = !selectedFans.length;
    const anyOn = !noneSelected && selectedFans.some((f) => effectiveFanOn(f));

    const controls = ce("div", "fan-controls fan-master-controls" + (anyOn ? " is-on" : ""));
    const power = ce("button", "fan-power");
    power.type = "button";
    power.innerHTML = FAN_BTN_SVG;
    power.disabled = noneSelected;
    power.setAttribute("aria-label", anyOn ? "Turn all fans off" : "Turn all fans on");
    power.setAttribute("aria-pressed", anyOn ? "true" : "false");
    power.addEventListener("click", () => postCall("broadcastFanPower"));
    if (selectedFans.length) {
      const ref = selectedFans[0];
      syncFanBladeSpin(power, ref, anyOn, effectiveFanSpeed(ref));
    }
    controls.appendChild(power);
    body.appendChild(controls);

    const speeds = intersectionCeilingFanSpeeds(selectedFans);
    if (speeds.length) {
      const row = ce("div", "fan-master-speeds");

      for (const sp of speeds) {
        const btn = ce("button", "fan-master-speed-btn");
        btn.type = "button";
        btn.textContent = ceilingFanSpeedLabel(sp);
        btn.disabled = noneSelected;
        btn.addEventListener("click", () => postCall("broadcastFanSpeed", sp));
        row.appendChild(btn);
      }
      body.appendChild(row);
    }
  }

  function openFanMasterPopup() {
    cancelAllSlideGestures();
    closeTstatPopup();
    if (colorSession) closeColorPopup(false);
    closeMusicMasterPopup();
    closeShadeMasterPopup();
    postCall("closeQuickPopup");
    if (!ceilingFans.length) return;
    const ids = ceilingFans.map((f) => f.i);
    fanMasterSession = { ids: ids.slice(), allIds: ids.slice() };
    publishMld({ fanMasterSession });
    renderFanMasterBody();
    updateFanMasterHead();
    const popup = ensureFanMasterPopup();
    popup.removeAttribute("hidden");
    popup.classList.add("open");
    publishMld({ fanMasterPopup: popup });
  }

  function closeFanMasterPopup() {
    closeFanMasterTargetMenu();
    if (!fanMasterPopup) return;
    fanMasterPopup.setAttribute("hidden", "");
    fanMasterPopup.classList.remove("open");
    fanMasterSession = null;
    publishMld({ fanMasterPopup: null, fanMasterSession: null });
  }

  function ensureShadeMasterPopup() {
    if (shadeMasterPopup) return shadeMasterPopup;
    const popup = ce("div", "shade-master-popup");
    popup.hidden = true;
    popup.setAttribute("role", "dialog");
    popup.setAttribute("aria-modal", "true");
    popup.setAttribute("aria-label", "All blinds");

    const panel = ce("div", "shade-master-panel");
    const head = ce("div", "shade-master-head");
    const leading = ce("div", "shade-master-head-leading");
    const title = ce("div", "shade-master-title");
    title.textContent = "All blinds";
    const targetBtn = ce("button", "tstat-target-btn");
    targetBtn.type = "button";
    targetBtn.setAttribute("aria-haspopup", "listbox");
    targetBtn.setAttribute("aria-expanded", "false");
    const targetLabel = ce("span", "tstat-target-btn-label");
    const targetCaret = ce("span", "tstat-target-btn-caret");
    targetCaret.setAttribute("aria-hidden", "true");
    targetCaret.textContent = "\u25be";
    targetBtn.appendChild(targetLabel);
    targetBtn.appendChild(targetCaret);
    targetBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      hapticTap();
      if (shadeMasterTargetMenu) closeShadeMasterTargetMenu();
      else openShadeMasterTargetMenu(targetBtn);
    });
    const favBtn = ce("button", "tstat-fav");
    favBtn.type = "button";
    favBtn.hidden = true;
    favBtn.innerHTML = FAVORITES_SVG;
    favBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      if (shadeMasterSession?.ids?.length !== 1) return;
      const id = shadeMasterSession.ids[0];
      if (id == null || !isFavoriteableDeviceId(id)) return;
      hapticTap();
      postCall("toggleFavorite", id);
    });
    const closeBtn = ce("button", "shade-master-close");
    closeBtn.type = "button";
    closeBtn.setAttribute("aria-label", "Close");
    closeBtn.textContent = "\u00d7";
    leading.appendChild(title);
    leading.appendChild(targetBtn);
    leading.appendChild(favBtn);
    head.appendChild(leading);
    head.appendChild(closeBtn);

    const body = ce("div", "shade-master-body");
    panel.appendChild(head);
    panel.appendChild(body);
    popup.appendChild(panel);
    appendPopup(popup);

    bindPopupDismiss(popup, panel, closeBtn, closeShadeMasterPopup);
    document.addEventListener("keydown", (e) => {
      if (e.key !== "Escape" || !popup.classList.contains("open")) return;
      if (shadeMasterTargetMenu) { closeShadeMasterTargetMenu(); return; }
      closeShadeMasterPopup();
    });

    popup._body = body;
    popup._title = title;
    popup._targetBtn = targetBtn;
    popup._favBtn = favBtn;
    shadeMasterPopup = popup;
    return popup;
  }

  function renderShadeMasterBody() {
    const popup = ensureShadeMasterPopup();
    const body = popup._body;
    body.innerHTML = "";
    const selectedIds = new Set(shadeMasterSession?.ids || []);
    const selectedShades = windowShades.filter((s) => selectedIds.has(s.i));
    const noneSelected = !selectedShades.length;

    const actions = ce("div", "shade-master-actions");
    const openBtn = ce("button", "quick-lock-btn shade-btn");
    openBtn.type = "button";
    openBtn.innerHTML = SHADE_OPEN_SVG + '<span class="quick-lock-btn-label">Open</span>';
    openBtn.disabled = noneSelected;
    openBtn.addEventListener("click", () => postCall("broadcastShadeCmd", "open"));
    const closeBtn = ce("button", "quick-lock-btn shade-btn");
    closeBtn.type = "button";
    closeBtn.innerHTML = SHADE_CLOSE_SVG + '<span class="quick-lock-btn-label">Close</span>';
    closeBtn.disabled = noneSelected;
    closeBtn.addEventListener("click", () => postCall("broadcastShadeCmd", "close"));
    actions.appendChild(openBtn);
    let stopBtn = null;
    if (selectedShades.some((s) => shadeHasStop(s))) {
      stopBtn = ce("button", "quick-lock-btn shade-btn shade-stop-btn");
      stopBtn.type = "button";
      stopBtn.innerHTML = SHADE_STOP_SVG + '<span class="quick-lock-btn-label">Stop</span>';
      stopBtn.disabled = noneSelected;
      stopBtn.addEventListener("click", () => postCall("broadcastShadeCmd", "stop"));
      actions.appendChild(stopBtn);
    }
    actions.appendChild(closeBtn);
    body.appendChild(actions);
    popup._openBtn = openBtn;
    popup._closeBtn = closeBtn;
    popup._stopBtn = stopBtn;

    const positioned = selectedShades.filter((s) => shadeHasPosition(s));
    if (positioned.length) {
      const sliderWrap = ce("div", "shade-master-slider-wrap");
      const levelLabel = ce("span", "shade-level-label");
      const pos = averageShadePosition(positioned);
      levelLabel.textContent = pos + "%";
      const slider = ce("div", "slider shade-slider");
      const inner = ce("div", "slider-inner");
      inner.appendChild(ce("div", "slider-fill"));
      slider.appendChild(inner);
      slider.appendChild(ce("div", "slider-thumb"));
      if (noneSelected) slider.classList.add("disabled");
      postCall("setSliderLevel", slider, pos);
      sliderWrap.appendChild(levelLabel);
      sliderWrap.appendChild(slider);
      body.appendChild(sliderWrap);
      popup._sliderWrap = sliderWrap;
      popup._levelLabel = levelLabel;
      popup._slider = slider;
      if (!noneSelected) {
        postCall("attachBulkShadeDrag", sliderWrap, slider, (lvl) => { levelLabel.textContent = lvl + "%"; });
      }
    } else {
      popup._sliderWrap = null;
      popup._levelLabel = null;
      popup._slider = null;
    }
    updateShadeMasterBody();
  }

  function updateShadeMasterBody() {
    const popup = shadeMasterPopup;
    if (!popup || popup.hidden) return;
    const selectedIds = new Set(shadeMasterSession?.ids || []);
    const selectedShades = windowShades.filter((s) => selectedIds.has(s.i));
    const noneSelected = !selectedShades.length;
    const allOpen = !noneSelected && selectedShades.every((s) => {
      const st = effectiveShadeState(s);
      return st === "open" || st === "opening";
    });
    const allClosed = !noneSelected && selectedShades.every((s) => {
      const st = effectiveShadeState(s);
      return st === "closed" || st === "closing";
    });
    const anyMoving = !noneSelected && selectedShades.some((s) => shadeIsMoving(s));

    if (popup._openBtn) {
      popup._openBtn.classList.toggle("active", allOpen);
      popup._openBtn.classList.toggle("moving", anyMoving && allOpen);
      // Keep buttons clickable so Open/Close stay responsive (can reverse direction).
      popup._openBtn.disabled = noneSelected;
    }
    if (popup._closeBtn) {
      popup._closeBtn.classList.toggle("active", allClosed);
      popup._closeBtn.classList.toggle("moving", anyMoving && allClosed);
      popup._closeBtn.disabled = noneSelected;
    }
    if (popup._stopBtn) {
      popup._stopBtn.classList.toggle("active", anyMoving);
      popup._stopBtn.disabled = noneSelected;
    }

    const positioned = selectedShades.filter((s) => shadeHasPosition(s));
    if (popup._slider && popup._levelLabel && positioned.length && !popup._slider.classList.contains("dragging")) {
      const pos = averageShadePosition(positioned);
      postCall("setSliderLevel", popup._slider, pos);
      popup._levelLabel.textContent = pos + "%";
    }
  }

  function openShadeMasterPopup() {
    cancelAllSlideGestures();
    closeTstatPopup();
    if (colorSession) closeColorPopup(false);
    closeMusicMasterPopup();
    closeFanMasterPopup();
    postCall("closeQuickPopup");
    if (!windowShades.length) return;
    const ids = windowShades.map((s) => s.i);
    shadeMasterSession = { ids: ids.slice(), allIds: ids.slice() };
    publishMld({ shadeMasterSession });
    const popup = ensureShadeMasterPopup();
    popup.removeAttribute("hidden");
    popup.classList.add("open");
    publishMld({ shadeMasterPopup: popup });
    renderShadeMasterBody();
    updateShadeMasterHead();
  }

  function closeShadeMasterPopup() {
    closeShadeMasterTargetMenu();
    if (!shadeMasterPopup) return;
    shadeMasterPopup.setAttribute("hidden", "");
    shadeMasterPopup.classList.remove("open");
    shadeMasterSession = null;
    publishMld({ shadeMasterPopup: null, shadeMasterSession: null });
  }

  function reconcileTstat(id) {
    setTimeout(() => postCall("refreshDevice", id), 600);
    setTimeout(() => postCall("refreshDevice", id), 1800);
  }

  function updateClimateWidgets() {
    for (const [rid, rec] of climateEls) {
      const info = roomClimateInfo(rid);
      if (!info) continue;
      rec.tempEl.textContent = formatRoomTemp(info.device);
      if (rec.iconEl) {
        rec.iconEl.classList.remove("state-off", "state-heat", "state-cool", "state-fan", "state-eco");
        if (info.controllable) {
          const cls = roomTstatState(rid);
          rec.iconEl.classList.add(cls);
          rec.el.setAttribute("aria-label", "Thermostat — " + cls.replace("state-", "") + ", " + formatRoomTemp(info.device));
        }
      }
    }
    if (tstatSession) {
      renderTstatDial();
      renderTstatControls();
    }
    postCall("updateRoomMeta");
  }

  function setStatus(msg, isErr) {
    if (!msg) { STATUS_EL.hidden = true; STATUS_EL.textContent = ""; return; }
    STATUS_EL.hidden = false;
    STATUS_EL.textContent = msg;
    STATUS_EL.classList.toggle("error", !!isErr);
  }
  function flash(msg, isErr, front) {
    setStatus(msg, isErr);
    STATUS_EL.classList.toggle("status-front", !!front);
    clearTimeout(flash._t);
    flash._t = setTimeout(() => {
      setStatus("");
      STATUS_EL.classList.remove("status-front");
    }, 2200);
  }

  function hapticTap(pattern) {
    if (!cfg.enableHaptics) return;
    if (!window.isSecureContext) return;
    const vibrate = navigator.vibrate;
    if (typeof vibrate !== "function") return;
    try {
      vibrate.call(navigator, pattern || 15);
    } catch {}
  }

  function effectiveTheme(theme) {
    const pref = THEME_OPTIONS.includes(theme) ? theme : "auto";
    if (pref === "auto") {
      try {
        return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
      } catch {
        return "dark";
      }
    }
    return pref;
  }

  function updateThemeSegmentUI(theme) {
    if (!MENU_THEME_SEGMENT) return;
    for (const btn of MENU_THEME_SEGMENT.querySelectorAll(".topbar-overflow-seg")) {
      const selected = btn.dataset.theme === theme;
      btn.setAttribute("aria-checked", selected ? "true" : "false");
    }
  }

  function updateCamerasColsSegmentUI(cols) {
    if (!MENU_CAMERAS_COLS_SEGMENT) return;
    const key = String(cols);
    for (const btn of MENU_CAMERAS_COLS_SEGMENT.querySelectorAll(".topbar-overflow-seg")) {
      const selected = btn.dataset.cols === key;
      btn.setAttribute("aria-checked", selected ? "true" : "false");
    }
  }

  function updateCamerasLayoutMenuVisibility() {
    if (!MENU_CAMERAS_LAYOUT) return;
    MENU_CAMERAS_LAYOUT.hidden = !(tabMode && activeTab === "cameras");
  }

  function updateSensorsOrgMenuVisibility() {
    if (!MENU_SENSORS_ORG) return;
    MENU_SENSORS_ORG.hidden = !(tabMode && activeTab === "sensors");
  }

  function updateAddEmbedMenuVisibility() {
    const show = !!(tabMode && activeTab === "favorites");
    if (MENU_ADD_TILE) MENU_ADD_TILE.hidden = !show;
    else if (MENU_ADD_EMBED_BTN) MENU_ADD_EMBED_BTN.hidden = !show;
  }

  function updateReorderMenuLabel() {
    if (!MENU_REORDER_BTN) return;
    const onFavorites =
      (tabMode && activeTab === "favorites") || quickPopupOpenType === "favorites";
    MENU_REORDER_BTN.textContent = onFavorites ? "Reorder/Resize" : "Reorder";
  }

  function applyCamerasCols(cols) {
    const n = cols === 2 || cols === 3 ? cols : 1;
    cfg.camerasCols = n;
    saveCamerasColsPref(n);
    updateCamerasColsSegmentUI(n);
    const grid = tabViewEl?.querySelector(".cameras-grid");
    if (grid) grid.dataset.cols = String(n);
  }

  function applyTheme(theme) {
    cfg.theme = THEME_OPTIONS.includes(theme) ? theme : "auto";
    const effective = effectiveTheme(cfg.theme);
    document.documentElement.setAttribute("data-theme", effective);
    document.documentElement.style.colorScheme = effective;
    const meta = qs('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", effective === "light" ? "#eef1f7" : "#0b0d12");
    updateThemeSegmentUI(cfg.theme);
    postCall("refreshHtmlTileIframes");
  }

  function applyDashboardName(name) {
    const title = String(name || "").trim() || "mDash";
    cfg.dashboardName = title;
    if (DASHBOARD_TITLE_EL) DASHBOARD_TITLE_EL.textContent = title;
    document.title = title;
  }

  // ---------- local / cloud mode switching ----------
  function isCloudOrigin() {
    return location.hostname === "cloud.hubitat.com" || location.protocol === "https:";
  }

  function isLocalOrigin() {
    return location.protocol === "http:" && location.hostname !== "cloud.hubitat.com";
  }

  function isAndroid() {
    try {
      if (navigator.userAgentData?.platform === "Android") return true;
    } catch {}
    return /Android/i.test(navigator.userAgent || "");
  }

  function isStandaloneDisplay() {
    try {
      return window.matchMedia("(display-mode: standalone)").matches ||
        window.matchMedia("(display-mode: fullscreen)").matches;
    } catch {
      return false;
    }
  }

  function isIOS() {
    const ua = navigator.userAgent || "";
    if (/iPhone|iPad|iPod/.test(ua)) return true;
    try {
      return navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1;
    } catch {
      return false;
    }
  }

  function isInstalledApp() {
    if (isStandaloneDisplay()) return true;
    try { return window.navigator.standalone === true; } catch { return false; }
  }

  function installMenuMode() {
    if (installState.installed || isInstalledApp() || !window.isSecureContext) return "";
    if (installState.evt) return "native";
    if (installState.dismissed) return "manual";
    if (isIOS()) return "ios";
    return "";
  }

  function installHelpText() {
    const ua = navigator.userAgent || "";
    if (!isIOS()) {
      return "Open your browser menu, then tap Install app or Add to Home screen.";
    }
    if (/FBAN|FBAV|Instagram|Line\//.test(ua)) {
      return "Open this page in Safari first.\n\nThen tap Share, tap Add to Home Screen, keep Open as Web App on, and tap Add.";
    }
    let text = "Tap Share (or the ••• button, then Share).\nScroll and tap Add to Home Screen. On some versions it is under View More.\nKeep Open as Web App on, then tap Add.";
    if (/CriOS|FxiOS|EdgiOS/.test(ua)) {
      text += "\n\nIf Add to Home Screen is missing, open this page in Safari.";
    }
    return text;
  }

  function updateInstallMenuUI() {
    if (!MENU_INSTALL_WRAP) return;
    MENU_INSTALL_WRAP.hidden = !installMenuMode();
  }

  async function onInstallMenuClick() {
    postCall("closeTopbarOverflowMenu");
    const mode = installMenuMode();
    if (mode === "native" && installState.evt) {
      const evt = installState.evt;
      installState.evt = null;
      updateInstallMenuUI();
      try {
        await evt.prompt();
        const choice = await evt.userChoice;
        if (choice && choice.outcome === "accepted") installState.installed = true;
        else installState.dismissed = true;
      } catch {
        installState.dismissed = true;
      }
      updateInstallMenuUI();
      return;
    }
    if (mode === "ios" || mode === "manual") {
      postCall("confirmAction", {
        message: installHelpText(),
        confirmLabel: "OK",
        infoOnly: true,
      });
    }
  }

  if (MENU_INSTALL_BTN) {
    MENU_INSTALL_BTN.addEventListener("click", () => { void onInstallMenuClick(); });
  }

  function initAndroidLocalImmersive() {
    if (!isLocalOrigin() || !isAndroid() || isStandaloneDisplay()) return;

    document.documentElement.classList.add("android-browser-local");

    function isModalOpen() {
      try {
        if (document.fullscreenElement) return true;
      } catch {}
      return !!document.querySelector(
        ".quick-popup.open, .ct-popup.open, .tstat-popup.open, .music-master-popup.open, .confirm-popup.open, .pin-pad-popup.open, .dash-gate-popup.open, .camera-overlay-popup.open"
      );
    }

    function nudgeScroll() {
      if (isModalOpen()) return;
      if (window.scrollY <= 1) {
        try { window.scrollTo(0, 1); } catch {}
      }
    }

    nudgeScroll();
    requestAnimationFrame(nudgeScroll);
    setTimeout(nudgeScroll, 50);
    setTimeout(nudgeScroll, 300);

    let nudgeTimer = null;
    window.addEventListener("scroll", () => {
      if (window.scrollY > 1) return;
      if (nudgeTimer) return;
      nudgeTimer = setTimeout(() => {
        nudgeTimer = null;
        nudgeScroll();
      }, 120);
    }, { passive: true });

    window.addEventListener("orientationchange", () => {
      setTimeout(nudgeScroll, 200);
    }, { passive: true });
  }

  function loadStoredLocalUrl() {
    try { return localStorage.getItem(LOCAL_URL_STORAGE_KEY) || ""; } catch { return ""; }
  }

  function saveStoredLocalUrl(url) {
    try {
      const v = String(url || "").trim();
      if (v) localStorage.setItem(LOCAL_URL_STORAGE_KEY, v);
      else localStorage.removeItem(LOCAL_URL_STORAGE_KEY);
    } catch {}
  }

  function loadStoredCloudUrl() {
    try { return localStorage.getItem(CLOUD_URL_STORAGE_KEY) || ""; } catch { return ""; }
  }

  function saveStoredCloudUrl(url) {
    try {
      const v = String(url || "").trim();
      if (v) localStorage.setItem(CLOUD_URL_STORAGE_KEY, v);
      else localStorage.removeItem(CLOUD_URL_STORAGE_KEY);
    } catch {}
  }

  function preferCloudMode() {
    try { return localStorage.getItem(PREFER_CLOUD_STORAGE_KEY) === "1"; } catch { return false; }
  }

  function setPreferCloudMode(on) {
    try {
      if (on) localStorage.setItem(PREFER_CLOUD_STORAGE_KEY, "1");
      else localStorage.removeItem(PREFER_CLOUD_STORAGE_KEY);
    } catch {}
  }

  function consumePreferCloudParam() {
    try {
      const params = new URLSearchParams(location.search);
      if (params.get("mld_prefer_cloud") !== "1") return;
      setPreferCloudMode(true);
      params.delete("mld_prefer_cloud");
      const qs = params.toString();
      history.replaceState(null, "", location.pathname + (qs ? "?" + qs : "") + location.hash);
    } catch {}
  }

  function refreshLocalUrlFromConfig() {
    if (cfg.localUrl) {
      saveStoredLocalUrl(cfg.localUrl);
      if (MENU_LOCAL_URL_EL && document.activeElement !== MENU_LOCAL_URL_EL) {
        MENU_LOCAL_URL_EL.value = cfg.localUrl;
      }
    }
    if (cfg.cloudUrl) saveStoredCloudUrl(cfg.cloudUrl);
  }

  function navigateToLocal(url) {
    const target = String(url || loadStoredLocalUrl() || "").trim();
    if (!target) return false;
    setPreferCloudMode(false);
    location.replace(target);
    return true;
  }

  function navigateToCloud() {
    let target = String(cfg.cloudUrl || loadStoredCloudUrl() || "").trim();
    if (!target) return false;
    setPreferCloudMode(true);
    const sep = target.includes("?") ? "&" : "?";
    target = target + sep + "mld_prefer_cloud=1";
    location.replace(target);
    return true;
  }

  function updateLocalModeMenuUI() {
    const localUrl = loadStoredLocalUrl() || cfg.localUrl || "";
    const onCloud = isCloudOrigin();
    const onLocal = isLocalOrigin();
    if (MENU_OPEN_LOCAL_BTN) {
      MENU_OPEN_LOCAL_BTN.hidden = !(onCloud && !!localUrl);
    }
    if (MENU_OPEN_CLOUD_BTN) {
      MENU_OPEN_CLOUD_BTN.hidden = !(onLocal && !!cfg.cloudUrl);
    }
    if (MENU_LOCAL_URL_EL && document.activeElement !== MENU_LOCAL_URL_EL) {
      MENU_LOCAL_URL_EL.value = localUrl;
    }
    updateInstallMenuUI();
  }

  function hideLocalModeBanner() {
    if (localModeBannerEl) {
      localModeBannerEl.remove();
      localModeBannerEl = null;
    }
  }

  function isPrivateLanHostname(hostname) {
    const host = String(hostname || "").toLowerCase().replace(/^\[|\]$/g, "");
    if (host.endsWith(".local")) return true;
    if (host === "::1" || host.startsWith("fc") || host.startsWith("fd") || host.startsWith("fe8") || host.startsWith("fe9") || host.startsWith("fea") || host.startsWith("feb")) {
      return true;
    }
    const octets = host.split(".").map(Number);
    if (octets.length !== 4 || octets.some((n) => !Number.isInteger(n) || n < 0 || n > 255)) return false;
    return octets[0] === 10 ||
      (octets[0] === 172 && octets[1] >= 16 && octets[1] <= 31) ||
      (octets[0] === 192 && octets[1] === 168) ||
      (octets[0] === 169 && octets[1] === 254);
  }

  function buildLocalProbeUrl(localUrl) {
    try {
      const src = new URL(localUrl);
      if (src.protocol !== "http:" || !isPrivateLanHostname(src.hostname)) return "";
      const probePath = src.pathname.replace(/\/dashboard\/?$/, "/lan-probe");
      if (probePath === src.pathname) return "";
      const token = src.searchParams.get("access_token");
      if (!token) return "";
      const u = new URL(src.origin + probePath);
      u.searchParams.set("access_token", token);
      u.searchParams.set("mld_lan_probe", crypto.randomUUID());
      return u.href;
    } catch {
      return "";
    }
  }

  async function probeLocalHubReachable(localUrl, timeoutMs = 30000) {
    const probeUrl = buildLocalProbeUrl(localUrl);
    if (!probeUrl) return false;
    const nonce = new URL(probeUrl).searchParams.get("mld_lan_probe");
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const response = await fetch(probeUrl, {
        cache: "no-store",
        credentials: "omit",
        signal: controller.signal,
        targetAddressSpace: "local",
      });
      if (!response.ok) return false;
      return (await response.text()).trim() === nonce;
    } catch {
      return false;
    } finally {
      clearTimeout(timer);
    }
  }

  let localModeProbeStarted = false;

  function maybeStartLocalModeProbe() {
    if (localModeProbeStarted || localBannerDismissed || !isCloudOrigin() || !isAndroid()) return;
    if (preferCloudMode()) return;
    const localUrl = loadStoredLocalUrl();
    if (!localUrl) return;
    localModeProbeStarted = true;
    probeLocalHubReachable(localUrl).then((reachable) => {
      if (reachable && loadStoredLocalUrl() === localUrl) showLocalModeBanner(localUrl);
    });
  }

  function showLocalModeBanner(verifiedLocalUrl) {
    if (localModeBannerEl || localBannerDismissed || !isCloudOrigin() || !isAndroid()) return;
    const localUrl = String(verifiedLocalUrl || "").trim();
    if (!localUrl) return;

    const banner = document.createElement("div");
    banner.className = "local-mode-banner";
    banner.setAttribute("role", "region");
    banner.setAttribute("aria-label", "Switch to local mode");

    const text = document.createElement("span");
    text.className = "local-mode-banner-text";
    text.textContent = "Local hub reachable — switch to faster mode?";

    const switchBtn = document.createElement("button");
    switchBtn.type = "button";
    switchBtn.className = "ghost-btn local-mode-banner-switch";
    switchBtn.textContent = "Switch";

    const dismissBtn = document.createElement("button");
    dismissBtn.type = "button";
    dismissBtn.className = "ghost-btn icon-btn local-mode-banner-dismiss";
    dismissBtn.setAttribute("aria-label", "Dismiss");
    dismissBtn.textContent = "\u00d7";

    switchBtn.addEventListener("click", () => navigateToLocal(localUrl));
    dismissBtn.addEventListener("click", () => {
      localBannerDismissed = true;
      hideLocalModeBanner();
    });

    banner.appendChild(text);
    banner.appendChild(switchBtn);
    banner.appendChild(dismissBtn);

    if (APP_EL && ROOMS_EL) APP_EL.insertBefore(banner, ROOMS_EL);
    else if (APP_EL) APP_EL.appendChild(banner);
    localModeBannerEl = banner;
  }

  // Returns true when navigating away (caller should stop init).
  function applyLocalModeStrategy() {
    consumePreferCloudParam();
    refreshLocalUrlFromConfig();

    if (isLocalOrigin()) {
      updateLocalModeMenuUI();
      return false;
    }

    if (!isCloudOrigin()) {
      updateLocalModeMenuUI();
      return false;
    }

    if (preferCloudMode()) {
      updateLocalModeMenuUI();
      return false;
    }

    const localUrl = loadStoredLocalUrl();
    if (!localUrl) {
      updateLocalModeMenuUI();
      return false;
    }

    if (isAndroid()) maybeStartLocalModeProbe();

    updateLocalModeMenuUI();
    return false;
  }

  function rebuildDevicesByRoom() {
    devicesByRoom.clear();
    for (const dev of devices) {
      const rid = normalizeRoomId(dev.r);
      if (!devicesByRoom.has(rid)) devicesByRoom.set(rid, []);
      devicesByRoom.get(rid).push(dev);
    }
  }

  function rebuildOutletsByRoom() {
    outletsByRoom.clear();
    for (const out of outlets) {
      const rid = normalizeRoomId(out.r);
      if (!outletsByRoom.has(rid)) outletsByRoom.set(rid, []);
      outletsByRoom.get(rid).push(out);
    }
  }

  function applyTstatSessionModeLock() {
    if (tstatSession?.modeLockUntil > Date.now() && tstatSession.lockedMode) {
      for (const t of thermostats) {
        if (!tstatSession.ids.includes(t.i)) continue;
        t.tm = tstatSession.lockedMode;
      }
    }
  }

  function emptyState(html) {
    ROOMS_EL.innerHTML = html;
    roomEls.clear(); devMap.clear();
  }

  function loadingState() {
    emptyState('<div class="loading"><div class="spinner"></div>Loading lights…</div>');
  }

  function noDevicesState() {
    emptyState(
      '<div class="empty">' +
      '<h2>No devices configured</h2>' +
      'Open the Modern Dashboard app on your hub and select your lights, outlets, or thermostats.' +
      '</div>'
    );
  }

  function sortRoomsByOrder(allRooms, order) {
    const list = Array.isArray(allRooms) ? allRooms : [];
    if (!order?.length) {
      return list.slice().sort((a, b) =>
        String(a.name || "").localeCompare(String(b.name || ""), undefined, { sensitivity: "base" })
      );
    }
    const byId = new Map(list.map(r => [r.id, r]));
    const sorted = [];
    const seen = new Set();
    for (const rawId of order) {
      const id = normalizeRoomId(rawId);
      if (id === -1) continue;
      if (byId.has(id)) {
        sorted.push(byId.get(id));
        seen.add(id);
      }
    }
    const newcomers = list.filter(r => !seen.has(r.id)).sort((a, b) =>
      String(a.name || "").localeCompare(String(b.name || ""), undefined, { sensitivity: "base" })
    );
    sorted.push(...newcomers);
    return sorted;
  }

  function sortCamerasByOrder(allCams, order) {
    const list = Array.isArray(allCams) ? allCams : [];
    if (!order?.length) return list.slice();
    const byId = new Map(list.map(c => [Number(c.i), c]));
    const sorted = [];
    const seen = new Set();
    for (const rawId of order) {
      const id = Number(rawId);
      if (byId.has(id)) {
        sorted.push(byId.get(id));
        seen.add(id);
      }
    }
    for (const c of list) {
      if (!seen.has(Number(c.i))) sorted.push(c);
    }
    return sorted;
  }

  function ensureRoomsFromDevices() {
    if (rooms.length) return;
    const byId = new Map();
    const addRef = (item) => {
      const id = normalizeRoomId(item?.r);
      if (id === -1) return;
      if (!byId.has(id)) byId.set(id, { id, name: "Room " + id });
    };
    for (const dev of devices) addRef(dev);
    for (const out of outlets) addRef(out);
    for (const t of thermostats) addRef(t);
    for (const s of tempSensors) addRef(s);
    for (const s of sensors) addRef(s);
    for (const lk of locks) addRef(lk);
    if (!byId.size) return;
    replaceList(rooms, [...byId.values()].sort((a, b) => a.id - b.id));
    syncRoomMap();
  }

  function contentRoomIds() {
    const ids = new Set();
    for (const rid of devicesByRoom.keys()) ids.add(rid);
    if (outletsInLightsRooms()) {
      for (const rid of outletsByRoom.keys()) ids.add(rid);
    }
    for (const rid of thermoByRoom.keys()) ids.add(rid);
    for (const rid of sensorByRoom.keys()) ids.add(rid);
    return ids;
  }

  function outletsInLightsRooms() {
    return !outletsSeparateTab;
  }

  function roomShowsClimate(rid) {
    return roomClimateEnabled !== false && roomHasClimate(rid);
  }

  function getDisplayRoomIds(groups, hasContent) {
    const knownIds = new Set(rooms.map(r => r.id));
    const allIds = new Set(knownIds);
    for (const id of contentRoomIds()) allIds.add(id);
    const hasUnassigned = groups.has(-1) || (outletsInLightsRooms() && outletsByRoom.has(-1)) || roomShowsClimate(-1);
    let order;
    if (cfg.roomOrder?.length) {
      order = cfg.roomOrder.map(normalizeRoomId).filter(id => {
        if (id === -1) return hasUnassigned;
        return allIds.has(id);
      });
      const inOrder = new Set(order.filter(id => id !== -1));
      const newcomers = [...allIds].filter(id => !inOrder.has(id));
      if (newcomers.length) {
        newcomers.sort((a, b) => {
          const an = roomMap.get(a) || "";
          const bn = roomMap.get(b) || "";
          return String(an).localeCompare(String(bn), undefined, { sensitivity: "base" }) || (a - b);
        });
        const uIdx = order.indexOf(-1);
        if (uIdx >= 0) order = order.slice(0, uIdx).concat(newcomers, order.slice(uIdx));
        else order = order.concat(newcomers);
      }
      if (hasUnassigned && !order.includes(-1)) order.push(-1);
    } else {
      order = rooms.map(r => r.id);
      for (const id of allIds) {
        if (id !== -1 && !order.includes(id)) order.push(id);
      }
      if (hasUnassigned && !order.includes(-1)) order.push(-1);
    }
    return order.filter(rid => hasContent(rid));
  }

  function getDefaultNavOrder() {
    return ["lights", ...QUICK_NAV.map(n => n.popup)];
  }

  function getDisplayNavOrder() {
    const defaults = getDefaultNavOrder();
    if (!cfg.navOrder?.length) return defaults.slice();
    const known = new Set(defaults);
    const order = cfg.navOrder.filter(k => known.has(k));
    for (const key of defaults) {
      if (!order.includes(key)) order.push(key);
    }
    return order;
  }

  function applyNavOrder(order) {
    const nav = document.querySelector(".quick-nav");
    if (!nav) return;
    for (const key of order) {
      const rec = navEls.get(key);
      if (rec?.wrap) nav.appendChild(rec.wrap);
    }
  }

  // Tip + quick-nav scroll fade (in core so post/post2 stay under cloud MQTT limit)
  function updateQuickNavScrollFade() {
    const nav = document.querySelector(".quick-nav");
    if (!nav || nav.hidden || cfg.enableDrawer) {
      if (nav) {
        nav.classList.remove("has-overflow-start", "has-overflow-end");
      }
      return;
    }
    const max = nav.scrollWidth - nav.clientWidth;
    const hasOverflow = max > 4;
    const atStart = nav.scrollLeft <= 2;
    const atEnd = nav.scrollLeft >= max - 2;
    nav.classList.toggle("has-overflow-start", hasOverflow && !atStart);
    nav.classList.toggle("has-overflow-end", hasOverflow && !atEnd);
  }

  function setupQuickNavScrollFade() {
    const nav = document.querySelector(".quick-nav");
    if (!nav || nav.dataset.scrollFadeBound) return;
    nav.dataset.scrollFadeBound = "1";
    nav.addEventListener("scroll", updateQuickNavScrollFade, { passive: true });
    window.addEventListener("resize", () => {
      updateQuickNavScrollFade();
      document.querySelectorAll(".quick-fav-ctl-mode").forEach(fitTstatModeLabel);
    });
    updateQuickNavScrollFade();
  }

  function setupIconTipAffordances() {
    const roots = [
      document.querySelector(".quick-nav"),
      document.querySelector(".topbar-actions"),
    ].filter(Boolean);
    for (const root of roots) {
      for (const btn of root.querySelectorAll(".ghost-btn.icon-btn")) postCall("applyTip", btn);
    }
    postCall("applyTip", document.getElementById("drawer-toggle"));
    postCall("applyTip", ALL_OFF_BTN, "Tap to turn off · Hold & slide to save home state");
    postCall("applyTip", ALL_ON_BTN, "Tap to turn on · Hold & slide to restore home state");

    const tipRoot = APP_EL || document;
    if (tipRoot.dataset?.tipBound || tipRoot === document && document.documentElement.dataset.tipBound) return;
    if (tipRoot.dataset) tipRoot.dataset.tipBound = "1";
    else document.documentElement.dataset.tipBound = "1";

    let tipEl = null;
    let tipTimer = null;
    let tipBtn = null;
    let hideTimer = null;

    function ensureTipEl() {
      if (tipEl) return tipEl;
      tipEl = document.createElement("div");
      tipEl.className = "mld-tip";
      tipEl.setAttribute("role", "tooltip");
      tipEl.hidden = true;
      document.body.appendChild(tipEl);
      return tipEl;
    }

    function placeTip(btn) {
      const tip = btn.getAttribute("data-tip");
      if (!tip) return;
      if (hideTimer) { clearTimeout(hideTimer); hideTimer = null; }
      const el = ensureTipEl();
      el.textContent = tip;
      el.hidden = false;
      const r = btn.getBoundingClientRect();
      const pad = 8;
      const tw = el.offsetWidth || 0;
      const th = el.offsetHeight || 0;
      let left = r.left + r.width / 2 - tw / 2;
      left = Math.max(pad, Math.min(left, window.innerWidth - tw - pad));
      let top = r.top - th - 6;
      if (top < pad) top = r.bottom + 6;
      el.style.left = Math.round(left) + "px";
      el.style.top = Math.round(top) + "px";
      requestAnimationFrame(() => el.classList.add("is-visible"));
    }

    function hideTip() {
      if (tipTimer) { clearTimeout(tipTimer); tipTimer = null; }
      if (hideTimer) { clearTimeout(hideTimer); hideTimer = null; }
      tipBtn = null;
      if (!tipEl) return;
      tipEl.classList.remove("is-visible");
      hideTimer = setTimeout(() => {
        if (tipEl && !tipEl.classList.contains("is-visible")) tipEl.hidden = true;
      }, 160);
    }

    if (globalThis.__MLD) globalThis.__MLD._tipHide = hideTip;

    function showTipFor(btn, delay) {
      hideTip();
      tipBtn = btn;
      const run = () => { if (tipBtn === btn) placeTip(btn); };
      if (delay) tipTimer = setTimeout(run, delay);
      else run();
    }

    const tipSelector = "button[data-tip]";
    const isSlideTipBtn = (btn) => btn.matches(".topbar-off-btn, .topbar-on-btn, .btn-off, .btn-on");

    tipRoot.addEventListener("pointerover", (e) => {
      const btn = e.target.closest?.(tipSelector);
      if (!btn || e.pointerType === "touch") return;
      if (btn.closest("#app-drawer")) return;
      if (tipBtn === btn && tipEl && !tipEl.hidden) return;
      showTipFor(btn, 0);
    }, true);
    tipRoot.addEventListener("pointerout", (e) => {
      if (e.pointerType === "touch") return;
      const btn = e.target.closest?.(tipSelector);
      if (!btn || tipBtn !== btn) return;
      const related = e.relatedTarget?.closest?.(tipSelector);
      if (related === btn) return;
      hideTip();
    }, true);
    tipRoot.addEventListener("focusin", (e) => {
      const btn = e.target.closest?.(tipSelector);
      if (!btn || btn.closest("#app-drawer")) return;
      showTipFor(btn, 0);
    });
    tipRoot.addEventListener("focusout", (e) => {
      const btn = e.target.closest?.(tipSelector);
      if (!btn || tipBtn !== btn) return;
      const related = e.relatedTarget?.closest?.(tipSelector);
      if (related === btn) return;
      hideTip();
    });
    tipRoot.addEventListener("pointerdown", (e) => {
      const btn = e.target.closest?.(tipSelector);
      if (!btn) return;
      if (btn.closest("#app-drawer")) return;
      // Mouse: clear tip so it doesn't sit over a slide gesture.
      if (e.pointerType === "mouse") { hideTip(); return; }
      // Touch: show slide tips immediately; icon tips after a short hold.
      showTipFor(btn, isSlideTipBtn(btn) ? 0 : 420);
    }, true);
    tipRoot.addEventListener("pointerup", hideTip, true);
    tipRoot.addEventListener("pointercancel", hideTip, true);
    tipRoot.addEventListener("scroll", hideTip, true);
  }

  async function saveRoomOrder(order) {
    if (!order?.length) {
      flash("No rooms to save", true);
      return false;
    }
    const headers = { "Accept": "application/json" };
    const paths = ["room-order", "settings/room-order"];
    let lastMsg = "Could not save room order";
    for (const path of paths) {
      try {
        let r = await fetch(withToken(path), {
          method: "POST",
          cache: "no-store",
          headers: { ...headers, "Content-Type": "application/json" },
          body: JSON.stringify({ order }),
        });
        if (r.ok) return true;
        try {
          const body = await r.json();
          if (body?.error) lastMsg = String(body.error);
        } catch {}
        if (r.status === 404) continue;
        r = await fetch(withToken(path + "?order=" + encodeURIComponent(order.join(","))), {
          method: "GET",
          cache: "no-store",
          headers,
        });
        if (r.ok) return true;
        try {
          const body = await r.json();
          if (body?.error) lastMsg = String(body.error);
        } catch {}
      } catch {}
    }
    flash(lastMsg === "Could not save room order"
      ? "Could not save room order — update the hub app code and try again"
      : lastMsg, true);
    return false;
  }

  // Keep order persistence in core so mld-app-post.js retains File Manager headroom.
  async function saveDeviceIdOrder(order, noun, paths, emptyMsg) {
    if (!order?.length) {
      flash(emptyMsg || ("No " + noun + " to save"), true);
      return false;
    }
    const headers = { "Accept": "application/json" };
    const fail = "Could not save " + noun + " order";
    let lastMsg = fail;
    for (const path of paths) {
      try {
        let r = await fetch(withToken(path), {
          method: "POST",
          cache: "no-store",
          headers: { ...headers, "Content-Type": "application/json" },
          body: JSON.stringify({ order }),
        });
        if (r.ok) return true;
        try {
          const body = await r.json();
          if (body?.error) lastMsg = String(body.error);
        } catch {}
        if (r.status === 404) continue;
        r = await fetch(withToken(path + "?order=" + encodeURIComponent(order.join(","))), {
          method: "GET",
          cache: "no-store",
          headers,
        });
        if (r.ok) return true;
        try {
          const body = await r.json();
          if (body?.error) lastMsg = String(body.error);
        } catch {}
      } catch {}
    }
    flash(lastMsg === fail ? (fail + " — update the hub app code and try again") : lastMsg, true);
    return false;
  }

  async function saveCameraOrder(order) {
    return saveDeviceIdOrder(order, "camera", ["camera-order", "settings/camera-order"], "No cameras to save");
  }

  async function saveThermostatOrder(order) {
    return saveDeviceIdOrder(order, "thermostat", ["thermostat-order", "settings/thermostat-order"], "No thermostats to save");
  }

  function isTstatReorderActive() {
    return tstatReorderActive;
  }

  function sortThermostatsByOrder(list, order) {
    const items = Array.isArray(list) ? list.slice() : [];
    const fallback = () => postCall("sortByRoomThenFullName", items) || items;
    if (!order?.length) return fallback();
    const byId = new Map(items.map((t) => [Number(t.i), t]));
    const sorted = [];
    const seen = new Set();
    for (const rawId of order) {
      const id = Number(rawId);
      const t = byId.get(id);
      if (!t) continue;
      sorted.push(t);
      seen.add(id);
    }
    const rest = items.filter((t) => !seen.has(Number(t.i)));
    const restSorted = postCall("sortByRoomThenFullName", rest);
    sorted.push(...(Array.isArray(restSorted) ? restSorted : rest));
    return sorted;
  }

  function tstatReorderGrid() {
    return postCall("currentBody")?.querySelector?.(".quick-fav-grid") || null;
  }

  function currentTstatOrderFromDom() {
    const grid = tstatReorderGrid();
    if (!grid) return thermostats.map((t) => Number(t.i));
    return Array.from(grid.querySelectorAll(".quick-fav-tstat"))
      .map((el) => Number(el.dataset.tstatId))
      .filter((id) => Number.isFinite(id));
  }

  function updateTstatDraftOrderFromDom() {
    tstatReorderDraftOrder = currentTstatOrderFromDom();
  }

  function clearTstatReorderEls() {
    tstatReorderEls.clear();
  }

  function registerTstatReorderControls(id, moveUp, moveDown) {
    tstatReorderEls.set(Number(id), { moveUp, moveDown });
  }

  function updateTstatMoveButtons() {
    if (!tstatReorderActive) return;
    const grid = tstatReorderGrid();
    if (!grid) return;
    const cards = Array.from(grid.querySelectorAll(".quick-fav-tstat"));
    cards.forEach((card, i) => {
      const rec = tstatReorderEls.get(Number(card.dataset.tstatId));
      if (!rec?.moveUp || !rec?.moveDown) return;
      rec.moveUp.disabled = i === 0;
      rec.moveDown.disabled = i === cards.length - 1;
    });
  }

  function moveTstat(id, delta) {
    const grid = tstatReorderGrid();
    if (!grid) return;
    const cards = Array.from(grid.querySelectorAll(".quick-fav-tstat"));
    const idx = cards.findIndex((c) => Number(c.dataset.tstatId) === Number(id));
    if (idx < 0) return;
    const newIdx = idx + delta;
    if (newIdx < 0 || newIdx >= cards.length) return;
    const card = cards[idx];
    const sibling = cards[newIdx];
    if (delta < 0) grid.insertBefore(card, sibling);
    else grid.insertBefore(sibling, card);
    updateTstatDraftOrderFromDom();
    updateTstatMoveButtons();
    hapticTap();
  }

  function attachTstatReorder(card, handle) {
    let active = false;
    let dragging = false;
    let startX = 0;
    let startY = 0;
    let floatOffsetY = 0;
    let placeholder = null;

    function visibleCards() {
      const el = tstatReorderGrid();
      if (!el) return [];
      return Array.from(el.querySelectorAll(".quick-fav-tstat:not(.tstat-dragging)"));
    }

    function movePlaceholderForY(y) {
      if (!placeholder) return;
      const el = tstatReorderGrid();
      if (!el) return;
      const cards = visibleCards();
      let insertBefore = null;
      for (const item of cards) {
        const rect = item.getBoundingClientRect();
        if (y < rect.top + rect.height / 2) {
          insertBefore = item;
          break;
        }
      }
      if (insertBefore) el.insertBefore(placeholder, insertBefore);
      else el.appendChild(placeholder);
    }

    function positionFloat(clientY) {
      card.style.top = (clientY - floatOffsetY) + "px";
    }

    function beginDrag(e) {
      dragging = true;
      reorderBusy = true;
      const rect = card.getBoundingClientRect();
      floatOffsetY = e.clientY - rect.top;
      placeholder = ce("div", "tstat-drag-placeholder");
      placeholder.style.height = rect.height + "px";
      card.parentNode.insertBefore(placeholder, card);
      card.classList.add("tstat-dragging");
      card.style.width = rect.width + "px";
      card.style.left = rect.left + "px";
      card.style.top = rect.top + "px";
      positionFloat(e.clientY);
      movePlaceholderForY(e.clientY);
    }

    function commitDrag() {
      const el = tstatReorderGrid();
      if (placeholder?.parentNode && el) {
        el.insertBefore(card, placeholder);
        placeholder.remove();
      }
      card.classList.remove("tstat-dragging");
      card.style.width = "";
      card.style.left = "";
      card.style.top = "";
      placeholder = null;
      updateTstatDraftOrderFromDom();
      updateTstatMoveButtons();
    }

    function onMove(e) {
      if (!active) return;
      if (!dragging) {
        const dx = e.clientX - startX;
        const dy = e.clientY - startY;
        if (Math.hypot(dx, dy) < REORDER_DRAG_THRESHOLD) return;
        beginDrag(e);
      }
      positionFloat(e.clientY);
      movePlaceholderForY(e.clientY);
    }

    function onUp() {
      if (!active) return;
      if (dragging) commitDrag();
      active = false;
      dragging = false;
      reorderBusy = false;
    }

    postCall("bindReorderPointer", handle, () => tstatReorderActive, (e) => {
      active = true;
      startX = e.clientX;
      startY = e.clientY;
    }, onMove, onUp);
  }

  function enterTstatReorderMode() {
    if (thermostats.length < 2) {
      flash("Need at least two thermostats to reorder");
      return;
    }
    tstatReorderSnapshot = cfg.thermostatOrder?.length ? cfg.thermostatOrder.map(Number) : null;
    tstatReorderDraftOrder = null;
    tstatReorderEls.clear();
    postCall("stopPolling");
    reorderMode = true;
    tstatReorderActive = true;
    APP_EL?.classList.add("reorder-mode", "reorder-mode-thermostats");
    postCall("closeTopbarOverflowMenu");
    if (SEARCH_EL) {
      SEARCH_EL.value = "";
      postCall("applySearch");
    }
    if (REORDER_DONE_BTN) REORDER_DONE_BTN.hidden = false;
    if (REORDER_CANCEL_BTN) REORDER_CANCEL_BTN.hidden = false;
    postCall("renderThermostatsPopup");
    updateTstatMoveButtons();
  }

  function exitTstatReorderMode(resumePoll) {
    tstatReorderActive = false;
    tstatReorderDraftOrder = null;
    tstatReorderSnapshot = null;
    tstatReorderEls.clear();
    reorderMode = false;
    reorderBusy = false;
    APP_EL?.classList.remove("reorder-mode", "reorder-mode-thermostats");
    if (REORDER_DONE_BTN) REORDER_DONE_BTN.hidden = true;
    if (REORDER_CANCEL_BTN) REORDER_CANCEL_BTN.hidden = true;
    if (resumePoll) {
      postCall("startPolling");
      postCall("refresh");
    } else {
      postCall("renderThermostatsPopup");
    }
  }

  async function finishTstatReorderMode() {
    const order = tstatReorderDraftOrder ?? currentTstatOrderFromDom();
    const saved = await saveThermostatOrder(order);
    if (!saved) return false;
    cfg.thermostatOrder = order.length ? order.slice() : null;
    lastDataSig = "";
    exitTstatReorderMode(true);
    flash("Order saved");
    return true;
  }

  function cancelTstatReorderMode() {
    cfg.thermostatOrder = tstatReorderSnapshot?.length ? tstatReorderSnapshot.slice() : null;
    lastDataSig = "";
    exitTstatReorderMode(false);
  }

  // ---------- HTML attribute favorite tiles (core; keeps post.js under File Manager size limits) ----------
  function applyHtmlTileZoomToCard(card, zoom) {
    if (!card) return;
    const z = normalizeHtmlZoom(zoom);
    card.dataset.htmlZoom = String(z);
    card.style.setProperty("--html-zoom", String(z / 100));
  }

  function htmlTileThemeTokens(tile) {
    const rootStyles = getComputedStyle(document.documentElement);
    return {
      font: rootStyles.getPropertyValue("--font-sans").trim() || "system-ui, sans-serif",
      color: rootStyles.getPropertyValue("--text").trim() || "#f5f7fb",
      colorScheme: document.documentElement.getAttribute("data-theme") === "light" ? "light" : "dark",
      roomsCss: tile?.roomsCss || "",
      alignCss: tile?.alignCss || "",
      zoom: normalizeHtmlZoom(tile?.zoom),
    };
  }

  function sanitizeHtmlTileMarkup(raw) {
    const doc = new DOMParser().parseFromString(String(raw || ""), "text/html");
    for (const node of doc.querySelectorAll("script,meta[http-equiv]")) {
      if (node.tagName === "SCRIPT" || String(node.getAttribute("http-equiv") || "").toLowerCase() === "refresh") {
        node.remove();
      }
    }
    for (const el of doc.querySelectorAll("*")) {
      for (const attr of Array.from(el.attributes)) {
        const name = attr.name.toLowerCase();
        const compactValue = String(attr.value || "").replace(/[\u0000-\u0020]+/g, "").toLowerCase();
        if (name.startsWith("on") || name === "srcdoc" || compactValue.includes("javascript:")) {
          el.removeAttribute(attr.name);
        }
      }
    }
    for (const style of doc.querySelectorAll("style")) {
      style.textContent = String(style.textContent || "").replace(/javascript\s*:/gi, "");
    }
    return doc;
  }

  function htmlTileStubUrlFromDoc(doc) {
    if (!doc?.body) return "";
    const frames = Array.from(doc.body.querySelectorAll("iframe[src]"));
    if (frames.length !== 1) return "";
    const frame = frames[0];
    for (const child of Array.from(doc.body.children)) {
      if (child !== frame && child.tagName !== "STYLE") return "";
    }
    const copy = doc.body.cloneNode(true);
    copy.querySelector("iframe[src]")?.remove();
    for (const style of copy.querySelectorAll("style")) style.remove();
    if (String(copy.textContent || "").trim()) return "";
    const src = String(frame.getAttribute("src") || "").trim();
    try {
      const url = new URL(src);
      return url.protocol === "http:" || url.protocol === "https:" ? url.href : "";
    } catch {
      return "";
    }
  }

  function htmlTileSrcdocFromDoc(doc, tokens) {
    const cleanCss = (value) => String(value || "").replace(/<\/style/gi, "<\\/style");
    const cleanCssValue = (value, fallback) => {
      const cleaned = String(value || "").replace(/[;{}<>]/g, "").trim();
      return cleaned || fallback;
    };
    const style = doc.createElement("style");
    style.setAttribute("data-mld-theme-bridge", "");
    const zoomPct = normalizeHtmlZoom(tokens?.zoom);
    style.textContent =
      ":root{color-scheme:" + cleanCssValue(tokens?.colorScheme, "dark") + ";}" +
      "html{zoom:" + (zoomPct / 100) + ";}" +
      "html,body{margin:0;padding:0;background:transparent;color:" + cleanCssValue(tokens?.color, "#f5f7fb") +
      ";font-family:" + cleanCssValue(tokens?.font, "system-ui, sans-serif") + ";}" +
      cleanCss(tokens?.roomsCss) + "\n" + cleanCss(tokens?.alignCss);
    doc.head.appendChild(style);
    return "<!doctype html>\n" + doc.documentElement.outerHTML;
  }

  // One DOMParser pass: sanitize, then either stub URL or inline srcdoc.
  function prepareHtmlTileFrame(raw, tokens) {
    const doc = sanitizeHtmlTileMarkup(raw);
    const stubUrl = htmlTileStubUrlFromDoc(doc);
    if (stubUrl) return { kind: "stub", stubUrl };
    return { kind: "inline", srcdoc: htmlTileSrcdocFromDoc(doc, tokens) };
  }

  function configureHtmlTileIframe(iframe, tile, unavailableEl) {
    if (!iframe || !tile) return;
    const card = iframe.closest(".fav-html-card");
    if (card) applyHtmlTileZoomToCard(card, tile.zoom);
    const raw = tile.html == null ? "" : String(tile.html);
    iframe.dataset.html = raw;
    iframe.dataset.htmlTileId = tile.id;
    delete iframe.dataset.htmlMode;
    iframe.removeAttribute("srcdoc");
    iframe.src = "about:blank";
    const showUnavailable = (message) => {
      iframe.dataset.htmlMode = "unavailable";
      iframe.hidden = true;
      if (unavailableEl) {
        unavailableEl.hidden = false;
        unavailableEl.textContent = message;
      }
    };
    if (tile.error) {
      showUnavailable(tile.error === "too_large"
        ? "This HTML value is too large to display in the dashboard."
        : String(tile.error));
    } else if (!raw.trim()) {
      showUnavailable("No HTML is currently available for this source.");
    } else {
      const prepared = prepareHtmlTileFrame(raw, htmlTileThemeTokens(tile));
      if (prepared.kind === "stub" && !isLocalOrigin()) {
        const mixed = location.protocol === "https:" && new URL(prepared.stubUrl).protocol === "http:";
        showUnavailable(mixed
          ? "This local HTTP content is unavailable over a secure cloud connection."
          : "This HTML iframe source is available only from the local dashboard.");
      } else {
        iframe.hidden = false;
        if (unavailableEl) unavailableEl.hidden = true;
        if (prepared.kind === "stub") {
          iframe.dataset.htmlMode = "stub";
          iframe.setAttribute("sandbox", "allow-scripts allow-same-origin allow-forms allow-popups allow-popups-to-escape-sandbox");
          iframe.src = prepared.stubUrl;
        } else {
          iframe.dataset.htmlMode = "inline";
          iframe.setAttribute("sandbox", "");
          iframe.srcdoc = prepared.srcdoc;
        }
      }
    }
    htmlTileIframes.set(tile.id, iframe);
  }

  function ensureHtmlTileLoaded(card) {
    if (!card || card.dataset.htmlLoaded === "1") return;
    const id = card.dataset.htmlTileId;
    const iframe = card.querySelector(".fav-html-iframe");
    const unavailable = card.querySelector(".fav-html-unavailable");
    const tile = htmlTiles.find((candidate) => candidate.id === id);
    if (!iframe || !tile) return;
    card.dataset.htmlLoaded = "1";
    configureHtmlTileIframe(iframe, tile, unavailable);
  }

  function observeFavHtmlCard(card) {
    if (!card) return;
    if (!("IntersectionObserver" in window)) {
      ensureHtmlTileLoaded(card);
      return;
    }
    if (!favHtmlObserver) {
      favHtmlObserver = new IntersectionObserver((entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) ensureHtmlTileLoaded(entry.target);
        }
      }, { root: null, rootMargin: "80px", threshold: 0.05 });
    }
    favHtmlObserver.observe(card);
  }

  function refreshHtmlTileIframes() {
    for (const [id, iframe] of htmlTileIframes) {
      if (!iframe?.isConnected) {
        htmlTileIframes.delete(id);
        continue;
      }
      if (iframe.dataset.htmlMode !== "inline") continue;
      const tile = htmlTiles.find((candidate) => candidate.id === id);
      if (!tile) continue;
      iframe.dataset.html = tile.html == null ? "" : String(tile.html);
      const prepared = prepareHtmlTileFrame(iframe.dataset.html, htmlTileThemeTokens(tile));
      if (prepared.kind === "inline") iframe.srcdoc = prepared.srcdoc;
      else configureHtmlTileIframe(iframe, tile, iframe.parentElement?.querySelector(".fav-html-unavailable"));
    }
  }

  function applyHtmlTileLiveAttr(deviceId, attr, value) {
    const parsedDeviceId = Number(deviceId);
    const attribute = String(attr || "");
    const tile = htmlTiles.find((candidate) =>
      Number(candidate.deviceId) === parsedDeviceId && candidate.attribute === attribute
    );
    if (!tile) return false;
    tile.html = value == null ? "" : String(value);
    delete tile.error;
    const iframe = htmlTileIframes.get(tile.id);
    // Not mounted yet (lazy): state is updated; paint happens when the card intersects.
    if (iframe?.isConnected) {
      const card = iframe.closest(".fav-html-card");
      if (card && card.dataset.htmlLoaded !== "1") return true;
      configureHtmlTileIframe(iframe, tile, iframe.parentElement?.querySelector(".fav-html-unavailable"));
      if (card) card.dataset.htmlLoaded = "1";
    }
    return true;
  }


  function currentNavOrderFromDom() {
    const nav = document.querySelector(".quick-nav");
    if (!nav) return [];
    return Array.from(nav.querySelectorAll(".nav-reorder-item"))
      .map(el => el.dataset.navKey)
      .filter(Boolean);
  }

  function updateNavDraftOrderFromDom() {
    navReorderDraftOrder = currentNavOrderFromDom();
  }

  function effectivePollInterval() {
    const base = Math.max(2000, cfg.pollIntervalMs || POLL_DEFAULT);
    if (cfg.useWebSocket && wsConnected) return Math.max(base, POLL_WS_FALLBACK);
    return base;
  }

  function stopPolling() { if (pollTimer) { clearInterval(pollTimer); pollTimer = null; } }

  function inTabView() {
    return tabMode && activeTab !== "lights";
  }

  function updateTabActiveStates() {
    if (QUICK_LIGHTS_BTN) QUICK_LIGHTS_BTN.classList.toggle("is-tab-active", tabMode && activeTab === "lights");
    for (const { popup } of QUICK_NAV) {
      if (!TAB_CATEGORIES.has(popup)) continue;
      const btn = document.getElementById("quick-" + popup);
      if (btn) btn.classList.toggle("is-tab-active", tabMode && activeTab === popup);
    }
  }

  function normalizeDefaultTabId(id) {
    const s = String(id || "").trim();
    if (s === "lights" || TAB_CATEGORIES.has(s)) return s;
    return "lights";
  }

  function syncCamerasViewClass(on) {
    APP_EL?.classList.toggle("cameras-view", !!on);
  }

  // __MLD_SPLIT__

  function showAllNavForReorder() {
    const nav = document.querySelector(".quick-nav");
    let anyVisible = false;
    for (const [key, rec] of navEls) {
      const show = key === "lights" ? tabMode : quickNavPopupHasContent(key);
      if (rec.wrap) rec.wrap.hidden = !show;
      if (rec.btn) rec.btn.hidden = !show;
      if (show) anyVisible = true;
    }
    if (nav) nav.hidden = !anyVisible;
  }

  function cleanupNavDragState() {
    const nav = document.querySelector(".quick-nav");
    if (!nav) return;
    nav.querySelectorAll(".nav-drag-placeholder").forEach((el) => el.remove());
    for (const [, rec] of navEls) {
      if (!rec?.wrap) continue;
      rec.wrap.classList.remove("nav-dragging");
      rec.wrap.style.width = "";
      rec.wrap.style.left = "";
      rec.wrap.style.top = "";
    }
  }

  async function saveNavOrder(order) {
    if (!order?.length) {
      flash("No icons to save", true);
      return false;
    }
    const headers = { "Accept": "application/json" };
    const paths = ["nav-order", "settings/nav-order"];
    let lastMsg = "Could not save icon order";
    for (const path of paths) {
      try {
        let r = await fetch(withToken(path), {
          method: "POST",
          cache: "no-store",
          headers: { ...headers, "Content-Type": "application/json" },
          body: JSON.stringify({ order }),
        });
        if (r.ok) return true;
        try {
          const body = await r.json();
          if (body?.error) lastMsg = String(body.error);
        } catch {}
        if (r.status === 404) continue;
        r = await fetch(withToken(path + "?order=" + encodeURIComponent(order.join(","))), {
          method: "GET",
          cache: "no-store",
          headers,
        });
        if (r.ok) return true;
        try {
          const body = await r.json();
          if (body?.error) lastMsg = String(body.error);
        } catch {}
      } catch {}
    }
    flash(lastMsg === "Could not save icon order"
      ? "Could not save icon order — update the hub app code and try again"
      : lastMsg, true);
    return false;
  }

  async function postJson(path, body, authPass) {
    try {
      const r = await fetch(withToken(path), {
        method: "POST",
        cache: "no-store",
        headers: { "Content-Type": "application/json", "Accept": "application/json" },
        body: JSON.stringify(body),
      });
      if (r.status === 401) {
        if (await continueAfterDashboard401(authPass)) return postJson(path, body, (authPass || 0) + 1);
        return { ok: false, status: 401, error: "auth required" };
      }
      if (!r.ok) {
        let msg = "Request failed";
        try {
          const j = await r.json();
          if (j?.error) msg = String(j.error);
        } catch {}
        flash(msg, true);
        return { ok: false, status: r.status };
      }
      let data = {};
      try { data = await r.json(); } catch {}
      applyDashSessionFromResponse(data);
      return { ok: true, data };
    } catch {
      flash("Request failed", true);
      return { ok: false };
    }
  }

  async function postJsonSilent(path, body, authPass) {
    try {
      const r = await fetch(withToken(path), {
        method: "POST",
        cache: "no-store",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify(body),
      });
      if (r.status === 401 && await continueAfterDashboard401(authPass)) {
        return postJsonSilent(path, body, (authPass || 0) + 1);
      }
      let data = {};
      try { data = await r.json(); } catch {}
      applyDashSessionFromResponse(data);
      return { ok: r.ok, status: r.status, data, error: data?.error };
    } catch {
      return { ok: false, error: "Request failed" };
    }
  }

  async function setHsmApi(mode, pin, padApi) {
    const modeDef = [...HSM_INTRUSION_MODES, ...HSM_MONITORING_MODES].find((m) => m.cmd === mode);
    const prevStatus = hsmStatus;
    const prevAlert = hsmAlert;
    const prevAlertDesc = hsmAlertDesc;

    // Optimistic UI before the hub round-trip (cloud especially).
    if (mode === "cancelAlerts") {
      hsmAlert = "";
      hsmAlertDesc = "";
      setHsmLock();
      if (currentCategory() === "security") renderSecurityPopup();
    } else if (modeDef?.status) {
      // armAll only changes allDisarmed → disarmed; don't clobber armed* intrusion state.
      if (mode === "armAll") {
        if (String(hsmStatus || "").toLowerCase() === "alldisarmed") hsmStatus = modeDef.status;
      } else {
        hsmStatus = modeDef.status;
      }
      setHsmLock();
      if (currentCategory() === "security") renderSecurityPopup();
    }

    let result = await postJsonSilent("hsm", { mode, pin });
    if (!result.ok) {
      hsmStatus = prevStatus;
      hsmAlert = prevAlert;
      hsmAlertDesc = prevAlertDesc;
      clearHsmLock();
      if (currentCategory() === "security") renderSecurityPopup();
      if (result.status === 403 || result.error === "wrong pin") {
        padApi?.shake();
        flash("Wrong PIN. Try again.", true, true);
        return false;
      }
      if (result.status === 401) {
        padApi?.close();
        return false;
      }
      if (result.error) flash(String(result.error), true);
      else flash("Could not change security status", true);
      padApi?.close();
      return false;
    }
    padApi?.close();
    // Hub often still reports the previous arm state in the command response.
    // Keep optimistic target unless the returned status already reflects this command.
    if (result.data?.status && hsmStatusSatisfiesCommand(mode, result.data.status)) {
      hsmStatus = result.data.status;
    }
    if (result.data?.alert !== undefined) hsmAlert = result.data.alert || "";
    if (result.data?.alertDesc !== undefined) hsmAlertDesc = result.data.alertDesc || "";
    if (currentCategory() === "security") renderSecurityPopup();
    return true;
  }

  async function setHubModeApi(mode) {
    // Silent POST first — Hubitat often rejects JSON POST while GET still works;
    // postJson would flash a false error before the fallback succeeds.
    let result = await postJsonSilent("hub-mode", { mode });
    if (result.ok) return true;
    if (result.status === 401) return false;
    try {
      const r = await fetch(withToken("hub-mode?mode=" + encodeURIComponent(mode)), {
        method: "GET", cache: "no-store", headers: { "Accept": "application/json" },
      });
      if (r.ok) return true;
      let msg = "Could not set hub mode";
      try { const j = await r.json(); if (j?.error) msg = String(j.error); } catch {}
      flash(msg, true);
    } catch {
      flash("Could not set hub mode", true);
    }
    return false;
  }

  async function activateSceneApi(id) {
    let result = await postJson("scene/activate", { id });
    if (result.ok) return true;
    if (result.status === 401) return false;
    try {
      const r = await fetch(withToken("scene/activate?id=" + encodeURIComponent(id)), {
        method: "GET", cache: "no-store", headers: { "Accept": "application/json" },
      });
      if (r.ok) return true;
      let msg = "Could not activate scene";
      try { const j = await r.json(); if (j?.error) msg = String(j.error); } catch {}
      flash(msg, true);
    } catch {
      flash("Could not activate scene", true);
    }
    return false;
  }

  async function bulkLightsApi(cmd, scope, roomId) {
    const body = { cmd, scope };
    if (scope === "room") body.roomId = roomId;
    let result = await postJson("lights/bulk", body);
    if (result.ok) return true;
    if (result.status === 401) return false;
    try {
      let url = "lights/bulk?cmd=" + encodeURIComponent(cmd) + "&scope=" + encodeURIComponent(scope);
      if (scope === "room") url += "&roomId=" + encodeURIComponent(roomId);
      const r = await fetch(withToken(url), {
        method: "GET", cache: "no-store", headers: { "Accept": "application/json" },
      });
      if (r.ok) return true;
      let msg = "Could not control lights";
      try { const j = await r.json(); if (j?.error) msg = String(j.error); } catch {}
      flash(msg, true);
    } catch {
      flash("Could not control lights", true);
    }
    return false;
  }

  async function snapshotSaveApi(scope, roomId) {
    const body = { scope };
    if (scope === "room") body.roomId = roomId;
    let result = await postJson("snapshot/save", body);
    if (result.ok) return true;
    if (result.status === 401) return false;
    try {
      let url = "snapshot/save?scope=" + encodeURIComponent(scope);
      if (scope === "room") url += "&roomId=" + encodeURIComponent(roomId);
      const r = await fetch(withToken(url), {
        method: "GET", cache: "no-store", headers: { "Accept": "application/json" },
      });
      if (r.ok) return true;
      let msg = "Could not save state";
      try { const j = await r.json(); if (j?.error) msg = String(j.error); } catch {}
      flash(msg, true);
    } catch {
      flash("Could not save state", true);
    }
    return false;
  }

  async function snapshotRestoreApi(scope, roomId) {
    const body = { scope };
    if (scope === "room") body.roomId = roomId;
    let result = await postJson("snapshot/restore", body);
    if (result.ok) return true;
    if (result.status === 401) return false;
    try {
      let url = "snapshot/restore?scope=" + encodeURIComponent(scope);
      if (scope === "room") url += "&roomId=" + encodeURIComponent(roomId);
      const r = await fetch(withToken(url), {
        method: "GET", cache: "no-store", headers: { "Accept": "application/json" },
      });
      if (r.ok) return true;
      let msg = "Could not restore state";
      try { const j = await r.json(); if (j?.error) msg = String(j.error); } catch {}
      flash(msg, true);
    } catch {
      flash("Could not restore state", true);
    }
    return false;
  }

  async function saveFavorites(ids, sizes) {
    const paths = ["favorites"];
    let lastMsg = "Could not save favorites";
    const payload = { ids };
    if (sizes) payload.sizes = sizes;
    for (const path of paths) {
      try {
        let r = await fetch(withToken(path), {
          method: "POST",
          cache: "no-store",
          headers: { "Content-Type": "application/json", "Accept": "application/json" },
          body: JSON.stringify(payload),
        });
        if (r.ok) {
          // Adopt server-normalized sizes / layout if provided.
          try {
            const body = await r.json();
            if (body?.sizes && typeof body.sizes === "object") {
              favoriteSizes = {};
              for (const k of Object.keys(body.sizes)) favoriteSizes[Number(k)] = String(body.sizes[k]);
              saveFavoriteSizesCache(favoriteSizes);
            }
            if (Array.isArray(body?.favoritesLayout) || Array.isArray(body?.embedCards) || Array.isArray(body?.timeCards) || Array.isArray(body?.notificationCards)) {
              applyEmbedConfigFromData({ config: body }, { allowDuringReorder: true });
            }
          } catch {}
          return true;
        }
        try {
          const body = await r.json();
          if (body?.error) lastMsg = String(body.error);
        } catch {}
        if (r.status === 404) continue;
        r = await fetch(withToken(path + "?ids=" + encodeURIComponent(ids.join(","))), {
          method: "GET", cache: "no-store", headers: { "Accept": "application/json" },
        });
        if (r.ok) return true;
        try {
          const body = await r.json();
          if (body?.error) lastMsg = String(body.error);
        } catch {}
      } catch {}
    }
    flash(lastMsg, true);
    return false;
  }

  function hubModeLocked() {
    return hubModeLockUntil > Date.now();
  }

  function clearHubModeLock() {
    if (hubModeLockTimer) {
      clearTimeout(hubModeLockTimer);
      hubModeLockTimer = null;
    }
    hubModeLockUntil = 0;
  }

  function setHubModeLock() {
    clearHubModeLock();
    hubModeLockUntil = Date.now() + LEVEL_OPTIMISTIC_MS;
    hubModeLockTimer = setTimeout(() => {
      hubModeLockTimer = null;
      hubModeLockUntil = 0;
      if (currentCategory() === "hub-mode") renderHubModePopup();
    }, LEVEL_OPTIMISTIC_MS);
  }

  function hsmLocked() {
    return hsmLockUntil > Date.now();
  }

  function hsmStatusSatisfiesCommand(mode, status) {
    const s = String(status || "").toLowerCase();
    switch (mode) {
      case "disarm": return s === "disarmed";
      case "disarmAll": return s === "alldisarmed";
      case "armAway": return s === "armedaway" || s === "armingaway";
      case "armHome": return s === "armedhome" || s === "arminghome";
      case "armNight": return s === "armednight" || s === "armingnight";
      case "armAll": return s !== "alldisarmed";
      default: return false;
    }
  }

  function clearHsmLock() {
    if (hsmLockTimer) {
      clearTimeout(hsmLockTimer);
      hsmLockTimer = null;
    }
    hsmLockUntil = 0;
  }

  function setHsmLock() {
    clearHsmLock();
    hsmLockUntil = Date.now() + LEVEL_OPTIMISTIC_MS;
    hsmLockTimer = setTimeout(() => {
      hsmLockTimer = null;
      hsmLockUntil = 0;
      refresh().then(() => {
        if (currentCategory() === "security") renderSecurityPopup();
      }).catch(() => {
        if (currentCategory() === "security") renderSecurityPopup();
      });
    }, LEVEL_OPTIMISTIC_MS);
  }

  function roomLabel(rid) {
    if (rid == null || rid === -1) return "Unassigned";
    return roomMap.get(rid) || "Room";
  }

  function compareByRoomThenFullName(a, b) {
    const ra = roomLabel(a.r).localeCompare(roomLabel(b.r), undefined, { sensitivity: "base" });
    if (ra !== 0) return ra;
    return String(a.n || "").localeCompare(String(b.n || ""), undefined, { sensitivity: "base", numeric: true });
  }

  function sortByRoomThenFullName(devs) {
    return devs.slice().sort(compareByRoomThenFullName);
  }

  function snapshotRoomKey(roomKey) {
    return "room:" + roomKey;
  }

  function snapshotHouseKey() {
    return "house";
  }

  function setRoomGestureLock(on) {
    if (on) {
      roomGestureLockCount++;
      APP_EL?.classList.add("room-gesture-lock");
    } else {
      roomGestureLockCount = Math.max(0, roomGestureLockCount - 1);
      if (roomGestureLockCount === 0) APP_EL?.classList.remove("room-gesture-lock");
    }
  }

  const SLIDE_HOLD_MS = 400;
  const SLIDE_FALLBACK_COMMIT_PX = 86;
  const SLIDE_MIN_COMMIT_PX = 52;
  const SLIDE_TAP_MOVE = 10;
  const TIP_ROOM_OFF = "Tap to turn off · Hold & slide to save";
  const TIP_ROOM_ON = "Tap to turn on · Hold & slide to restore";

  function applyTip(btn, text) {
    if (!btn) return;
    const tip = text || btn.getAttribute("title") || btn.getAttribute("aria-label") || "";
    if (!tip) return;
    btn.setAttribute("data-tip", tip);
    // Avoid native + custom tip stacking; keep aria-label for a11y.
    btn.removeAttribute("title");
  }

  // Clears floating tips when a slide-to-save/restore reveal starts.
  // setupIconTipAffordances installs the real hide fn on __MLD._tipHide.
  function tipCtlHide() {
    const hide = globalThis.__MLD && globalThis.__MLD._tipHide;
    if (typeof hide === "function") hide();
  }

  function attachRoomSlideAction(track, primaryBtn, actionBtn, opts) {
    const { direction, onTap, onCommit, canCommit, clickFallback } = opts;
    let pointerId = null;
    let downX = 0;
    let downY = 0;
    let downT = 0;
    let holdTimer = null;
    let holdActive = false;
    let holdBlocked = false;
    let sliding = false;
    let slidePx = 0;
    let slideMaxPx = SLIDE_FALLBACK_COMMIT_PX;
    let gestureHandled = false;
    let suppressClick = false;
    let gestureRegistered = false;

    track.addEventListener("contextmenu", (e) => e.preventDefault());
    track.addEventListener("selectstart", (e) => e.preventDefault());
    track.addEventListener("lostpointercapture", (e) => {
      if (e.pointerId === pointerId) reset();
    });

    function actionWidth() {
      const rectW = actionBtn?.getBoundingClientRect?.().width || 0;
      const styleW = actionBtn ? parseFloat(getComputedStyle(actionBtn).maxWidth) || 0 : 0;
      return Math.max(rectW, styleW, SLIDE_FALLBACK_COMMIT_PX);
    }

    function setupSlideMetrics() {
      const primaryRect = primaryBtn.getBoundingClientRect();
      const actionStyle = actionBtn ? getComputedStyle(actionBtn) : null;
      const actionW = actionWidth();
      const thumbW = parseFloat(getComputedStyle(track).getPropertyValue("--slide-thumb-size")) || 28;
      const margin = actionStyle
        ? (direction === "left" ? parseFloat(actionStyle.marginRight) || 0 : parseFloat(actionStyle.marginLeft) || 0)
        : 0;
      const primaryW = primaryRect.width || 64;
      const start = direction === "left"
        ? actionW + margin + Math.max(0, (primaryW - thumbW) / 2)
        : Math.max(0, (primaryW - thumbW) / 2);
      slideMaxPx = Math.max(SLIDE_MIN_COMMIT_PX, Math.round((primaryW / 2) + margin + (actionW / 2)));
      track.style.setProperty("--slide-thumb-left", Math.round(start) + "px");
      applySlide();
    }

    function commitDistance() {
      return slideMaxPx || SLIDE_FALLBACK_COMMIT_PX;
    }

    function applySlide() {
      const signed = direction === "left" ? -slidePx : slidePx;
      track.style.setProperty("--slide-thumb-x", signed + "px");
      track.style.setProperty("--slide-progress", Math.min(1, slidePx / commitDistance()).toFixed(3));
    }

    function reset() {
      if (holdTimer) {
        clearTimeout(holdTimer);
        holdTimer = null;
      }
      holdActive = false;
      holdBlocked = false;
      sliding = false;
      slidePx = 0;
      slideMaxPx = SLIDE_FALLBACK_COMMIT_PX;
      suppressClick = false;
      track.style.removeProperty("--slide-thumb-x");
      track.style.removeProperty("--slide-thumb-left");
      track.style.removeProperty("--slide-progress");
      track.classList.remove("slide-confirm-active", "slide-confirm-revealed", "slide-confirm-target", "room-slide-active", "room-slide-revealed", "room-slide-target");
      setRoomGestureLock(false);
      try { track.releasePointerCapture(pointerId); } catch {}
      try { primaryBtn.releasePointerCapture(pointerId); } catch {}
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
      pointerId = null;
      if (gestureRegistered) {
        gestureRegistered = false;
        const idx = activeSlideGestures.indexOf(reset);
        if (idx >= 0) activeSlideGestures.splice(idx, 1);
      }
    }

    function onMove(e) {
      if (e.pointerId !== pointerId) return;
      const dx = e.clientX - downX;
      const dy = e.clientY - downY;
      if (!holdActive) {
        if (Math.abs(dx) > SLIDE_TAP_MOVE || Math.abs(dy) > SLIDE_TAP_MOVE) {
          if (holdTimer) {
            clearTimeout(holdTimer);
            holdTimer = null;
          }
        }
        return;
      }
      if (!sliding) {
        if (Math.abs(dy) > Math.abs(dx) * 1.6 && Math.abs(dy) > 28) {
          reset();
          return;
        }
        sliding = true;
      }
      e.preventDefault();
      const maxSlide = commitDistance();
      if (direction === "left") {
        slidePx = Math.min(maxSlide, Math.max(0, -dx));
      } else {
        slidePx = Math.min(maxSlide, Math.max(0, dx));
      }
      applySlide();
      const atTarget = slidePx >= maxSlide;
      track.classList.toggle("slide-confirm-target", atTarget);
      track.classList.toggle("room-slide-target", atTarget);
    }

    function onUp(e) {
      if (e.pointerId !== pointerId) return;
      const elapsed = Date.now() - downT;
      const dx = Math.abs(e.clientX - downX);
      const dy = Math.abs(e.clientY - downY);

      if (holdBlocked) {
        reset();
        return;
      }

      if (!holdActive && elapsed <= SLIDE_HOLD_MS + 80 && dx <= SLIDE_TAP_MOVE && dy <= SLIDE_TAP_MOVE) {
        reset();
        if (clickFallback) return;
        gestureHandled = true;
        setTimeout(() => { gestureHandled = false; }, 0);
        onTap();
        return;
      }

      if (holdActive && slidePx >= commitDistance() && (!canCommit || canCommit())) {
        suppressClick = true;
        gestureHandled = true;
        setTimeout(() => { gestureHandled = false; suppressClick = false; }, 0);
        reset();
        onCommit();
        return;
      }

      if (holdActive && slidePx > 0 && canCommit && !canCommit()) {
        flash("No saved state", true);
      }
      if (holdActive) {
        suppressClick = true;
        gestureHandled = true;
        setTimeout(() => { gestureHandled = false; suppressClick = false; }, 0);
      }
      reset();
    }

    primaryBtn.addEventListener("pointerdown", (e) => {
      if (reorderMode) return;
      if (e.button != null && e.button !== 0) return;
      if (pointerId != null) reset();
      if (!clickFallback) e.preventDefault();
      e.stopPropagation();
      pointerId = e.pointerId;
      downX = e.clientX;
      downY = e.clientY;
      downT = Date.now();
      holdActive = false;
      holdBlocked = false;
      sliding = false;
      slidePx = 0;
      gestureHandled = false;
      suppressClick = false;
      if (!gestureRegistered) {
        gestureRegistered = true;
        activeSlideGestures.push(reset);
      }
      try { track.setPointerCapture(pointerId); } catch {
        try { primaryBtn.setPointerCapture(pointerId); } catch {}
      }
      holdTimer = setTimeout(() => {
        holdTimer = null;
        if (pointerId == null) return;
        if (canCommit && !canCommit()) {
          holdBlocked = true;
          flash("No saved state", true);
          return;
        }
        holdActive = true;
        suppressClick = true;
        tipCtlHide();
        track.classList.add("slide-confirm-active", "slide-confirm-revealed", "room-slide-active", "room-slide-revealed");
        setupSlideMetrics();
        setRoomGestureLock(true);
        hapticTap();
      }, SLIDE_HOLD_MS);
      window.addEventListener("pointermove", onMove, { passive: false });
      window.addEventListener("pointerup", onUp);
      window.addEventListener("pointercancel", onUp);
    });

    primaryBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      if (suppressClick || gestureHandled) {
        e.preventDefault();
        return;
      }
      if (clickFallback) onTap();
    });

    if (actionBtn) {
      actionBtn.addEventListener("pointerdown", (e) => e.preventDefault());
    }
  }

  function updateRoomSnapshotUi() {
    for (const [rid, rec] of roomEls) {
      const has = !!snapshots[snapshotRoomKey(rid)];
      rec.card.classList.toggle("room-has-snapshot", has);
      rec.card.classList.toggle("room-no-snapshot", !has);
      if (rec.restoreBtn) {
        rec.restoreBtn.disabled = !has;
        rec.restoreBtn.setAttribute("aria-disabled", has ? "false" : "true");
      }
    }
    const hasHouse = !!snapshots[snapshotHouseKey()];
    if (ALL_ON_TRACK) {
      ALL_ON_TRACK.classList.toggle("house-has-snapshot", hasHouse);
      ALL_ON_TRACK.classList.toggle("house-no-snapshot", !hasHouse);
    }
    if (ALL_ON_RESTORE_BTN) {
      ALL_ON_RESTORE_BTN.disabled = !hasHouse;
      ALL_ON_RESTORE_BTN.setAttribute("aria-disabled", hasHouse ? "false" : "true");
    }
  }

  function getFavoriteEntries() {
    const deviceById = new Map();
    for (const id of favorites) {
      // Prefer fan over light when the same device is in both pickers.
      const fan = ceilingFans.find(x => x.i === id);
      if (fan) { deviceById.set(id, { type: "fan", dev: fan }); continue; }
      const dev = devices.find(d => d.i === id);
      if (dev) { deviceById.set(id, { type: "light", dev }); continue; }
      const outlet = outlets.find(o => o.i === id);
      if (outlet) { deviceById.set(id, { type: "outlet", dev: outlet }); continue; }
      const t = thermostats.find(x => x.i === id);
      if (t) { deviceById.set(id, { type: "thermostat", dev: t }); continue; }
      const valve = valves.find(x => x.i === id);
      if (valve) { deviceById.set(id, { type: "sensor", dev: normalizeValveForCard(valve) }); continue; }
      const mp = music.find(x => x.i === id);
      if (mp) {
        if (musicHasControls(mp)) deviceById.set(id, { type: "music", dev: mp });
        continue;
      }
      const lk = locks.find(x => x.i === id);
      if (lk) { deviceById.set(id, { type: "lock", dev: lk }); continue; }
      const garage = garageDoors.find(x => x.i === id);
      if (garage) { deviceById.set(id, { type: "garage", dev: garage }); continue; }
      const shade = windowShades.find(x => x.i === id);
      if (shade) { deviceById.set(id, { type: "shade", dev: shade }); continue; }
      const ts = tempSensors.find(x => x.i === id);
      const sen = sensors.find(x => x.i === id);
      const sensorDev = buildMergedSensorCard(ts, sen);
      if (sensorDev) { deviceById.set(id, { type: "sensor", dev: sensorDev }); continue; }
    }
    const embedById = new Map((Array.isArray(embedCards) ? embedCards : []).map((c) => [c.id, c]));
    const timeById = new Map((Array.isArray(timeCards) ? timeCards : []).map((c) => [c.id, c]));
    const notifById = new Map((Array.isArray(notificationCards) ? notificationCards : []).map((c) => [c.id, c]));
    const htmlById = new Map((Array.isArray(htmlTiles) ? htmlTiles : []).map((tile) => [tile.id, tile]));
    const layout = normalizeFavoritesLayout(
      Array.isArray(favoritesLayout) ? favoritesLayout : [],
      favorites,
      Array.isArray(embedCards) ? embedCards : [],
      Array.isArray(timeCards) ? timeCards : [],
      Array.isArray(notificationCards) ? notificationCards : [],
      Array.isArray(htmlTiles) ? htmlTiles : []
    );
    const out = [];
    const seen = new Set();
    for (const key of layout) {
      if (seen.has(key)) continue;
      if (key.startsWith("d:")) {
        const entry = deviceById.get(Number(key.slice(2)));
        if (!entry) continue;
        seen.add(key);
        out.push(entry);
      } else if (key.startsWith("e:")) {
        const card = embedById.get("e_" + key.slice(2));
        if (!card) continue;
        seen.add(key);
        out.push({ type: "embed", card });
      } else if (key.startsWith("t:")) {
        const card = timeById.get("t_" + key.slice(2));
        if (!card) continue;
        seen.add(key);
        out.push({ type: "time", card });
      } else if (key.startsWith("n:")) {
        const card = notifById.get("n_" + key.slice(2));
        if (!card) continue;
        seen.add(key);
        out.push({ type: "notifications", card });
      } else if (key.startsWith("h:")) {
        const tile = htmlById.get(key.slice(2));
        if (!tile) continue;
        seen.add(key);
        out.push({ type: "html", tile });
      }
    }
    for (const [id, entry] of deviceById) {
      const key = deviceFavoriteKey(id);
      if (!seen.has(key)) out.push(entry);
    }
    for (const card of Array.isArray(embedCards) ? embedCards : []) {
      const key = embedFavoriteKey(card.id);
      if (!seen.has(key)) out.push({ type: "embed", card });
    }
    for (const card of Array.isArray(timeCards) ? timeCards : []) {
      const key = timeFavoriteKey(card.id);
      if (!seen.has(key)) out.push({ type: "time", card });
    }
    for (const card of Array.isArray(notificationCards) ? notificationCards : []) {
      const key = notificationFavoriteKey(card.id);
      if (!seen.has(key)) out.push({ type: "notifications", card });
    }
    return out;
  }

  function updateAllFavButtons() {
    for (const [, rec] of devMap) syncFavButton(rec.el.querySelector(".tile-fav"), rec.data.i);
    for (const [, rec] of outletMap) syncFavButton(rec.el.querySelector(".tile-fav"), rec.data.i);
    for (const [, rec] of favDevMap) syncFavButton(rec.el.querySelector(".tile-fav"), rec.data.i);
    for (const [, rec] of sensorCardMap) syncFavButton(rec.favBtn, rec.i);
    for (const [, rec] of favSensorMap) syncFavButton(rec.favBtn, rec.i);
    for (const [, rec] of favMusicMap) syncFavButton(rec.favBtn, rec.i);
    for (const [, rec] of favLockMap) syncFavButton(rec.favBtn, rec.i);
    for (const [, rec] of favGarageMap) syncFavButton(rec.favBtn, rec.i);
    for (const [, rec] of favShadeMap) syncFavButton(rec.favBtn, rec.i);
    for (const [, rec] of favFanMap) syncFavButton(rec.favBtn, rec.i);
    updateTstatFavButton();
    if (fanMasterPopup?.classList.contains("open")) postCall("updateFanMasterHead");
    if (shadeMasterPopup?.classList.contains("open")) postCall("updateShadeMasterHead");
  }

  function attachFavButton(btn, id) {
    btn.innerHTML = FAVORITES_SVG;
    syncFavButton(btn, id);
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      hapticTap();
      toggleFavorite(id);
    });
  }

  async function toggleFavorite(id) {
    if (postCall("isFavoritesReorderActive")) {
      flash("Finish reordering favorites first", true);
      return;
    }
    const numId = Number(id);
    if (!isFavoriteableDeviceId(numId)) return;
    const idx = favorites.indexOf(numId);
    const wasFav = idx >= 0;
    const prevSizes = { ...favoriteSizes };
    if (wasFav) favorites.splice(idx, 1);
    else favorites.push(numId);
    if (wasFav) delete favoriteSizes[numId];
    saveFavoriteSizesCache(favoriteSizes);
    updateAllFavButtons();
    updateQuickNavVisibility();
    if (currentCategory() === "favorites") renderFavoritesPopup();
    else if (quickPopupOpenType === "locks") renderLocksPopup();
    else if (quickPopupOpenType === "music") renderMusicPopup();
    else if (quickPopupOpenType === "blinds") refreshBlindsPopup();
    else if (quickPopupOpenType === "fans") refreshFansPopup();
    const ok = await saveFavorites(favorites, normalizedFavoriteSizes(favorites));
    if (!ok) {
      if (wasFav) favorites.push(numId);
      else favorites.splice(favorites.indexOf(numId), 1);
      favoriteSizes = prevSizes;
      saveFavoriteSizesCache(favoriteSizes);
      updateAllFavButtons();
      updateQuickNavVisibility();
      if (currentCategory() === "favorites") renderFavoritesPopup();
      else if (quickPopupOpenType === "locks") renderLocksPopup();
      else if (quickPopupOpenType === "music") renderMusicPopup();
      else if (quickPopupOpenType === "blinds") refreshBlindsPopup();
      else if (quickPopupOpenType === "fans") refreshFansPopup();
    }
  }

  function currentRoomOrderFromDom() {
    return Array.from(ROOMS_EL.querySelectorAll(".room:not(.hidden)"))
      .map(el => Number(el.dataset.roomId));
  }

  function updateDraftOrderFromDom() {
    reorderDraftOrder = currentRoomOrderFromDom();
  }

  function updateMoveButtons() {
    if (!reorderMode) return;
    const cards = Array.from(ROOMS_EL.querySelectorAll(".room:not(.hidden)"));
    cards.forEach((card, i) => {
      const rec = roomEls.get(Number(card.dataset.roomId));
      if (!rec?.moveUp || !rec?.moveDown) return;
      rec.moveUp.disabled = i === 0;
      rec.moveDown.disabled = i === cards.length - 1;
    });
  }

  function moveRoom(rid, delta) {
    const cards = Array.from(ROOMS_EL.querySelectorAll(".room:not(.hidden)"));
    const idx = cards.findIndex(c => Number(c.dataset.roomId) === rid);
    if (idx < 0) return;
    const newIdx = idx + delta;
    if (newIdx < 0 || newIdx >= cards.length) return;
    const card = cards[idx];
    const sibling = cards[newIdx];
    if (delta < 0) ROOMS_EL.insertBefore(card, sibling);
    else ROOMS_EL.insertBefore(sibling, card);
    updateDraftOrderFromDom();
    updateMoveButtons();
    hapticTap();
  }

  function enterReorderMode() {
    if (renameMode) exitRenameMode();
    if (tabMode && activeTab === "cameras" && cameras.length) {
      if (!isLocalOrigin()) {
        flash("Camera reorder requires the local dashboard URL", true);
        return;
      }
      postCall("enterCameraReorderMode");
      return;
    }
    if (tabMode && activeTab === "favorites") {
      postCall("enterFavoritesReorderMode");
      return;
    }
    if (postCall("currentCategory") === "thermostats" || (tabMode && activeTab === "thermostats")) {
      postCall("enterTstatReorderMode");
      return;
    }
    reorderSnapshot = cfg.roomOrder?.length ? cfg.roomOrder.slice() : null;
    reorderDraftOrder = currentRoomOrderFromDom();
    navReorderSnapshot = cfg.navOrder?.length ? cfg.navOrder.slice() : null;
    navReorderDraftOrder = currentNavOrderFromDom();
    for (const [, rec] of roomEls) rec.card.classList.remove("collapsed");
    updateExpandAllBtn();
    stopPolling();
    reorderMode = true;
    APP_EL?.classList.toggle("reorder-mode", true);
    closeTopbarOverflowMenu();
    relocateNavForReorder();
    showAllNavForReorder();
    if (SEARCH_EL) {
      SEARCH_EL.value = "";
      applySearch();
    }
    if (REORDER_DONE_BTN) REORDER_DONE_BTN.hidden = false;
    if (REORDER_CANCEL_BTN) REORDER_CANCEL_BTN.hidden = false;
    updateMoveButtons();
  }

  function exitReorderMode(resumePoll) {
    reorderMode = false;
    reorderBusy = false;
    reorderDraftOrder = null;
    reorderSnapshot = null;
    navReorderDraftOrder = null;
    navReorderSnapshot = null;
    APP_EL?.classList.toggle("reorder-mode", false);
    restoreNavAfterReorder();
    cleanupNavDragState();
    if (REORDER_DONE_BTN) REORDER_DONE_BTN.hidden = true;
    if (REORDER_CANCEL_BTN) REORDER_CANCEL_BTN.hidden = true;
    updateQuickNavVisibility();
    if (resumePoll) {
      startPolling();
      refresh();
    } else {
      applySearch();
    }
  }

  async function finishReorderMode() {
    if (postCall("isCameraReorderActive")) {
      await postCall("finishCameraReorderMode");
      return;
    }
    if (postCall("isFavoritesReorderActive")) {
      await postCall("finishFavoritesReorderMode");
      return;
    }
    if (postCall("isTstatReorderActive")) {
      await postCall("finishTstatReorderMode");
      return;
    }
    const order = reorderDraftOrder ?? currentRoomOrderFromDom();
    const navOrder = navReorderDraftOrder ?? currentNavOrderFromDom();
    const [roomsSaved, navSaved] = await Promise.all([
      saveRoomOrder(order),
      saveNavOrder(navOrder),
    ]);
    if (!roomsSaved || !navSaved) return;
    cfg.roomOrder = order.length ? order.slice() : null;
    cfg.navOrder = navOrder.length ? navOrder.slice() : null;
    lastDataSig = "";
    exitReorderMode(true);
    flash("Order saved");
  }

  function cancelReorderMode() {
    if (postCall("isCameraReorderActive")) {
      postCall("cancelCameraReorderMode");
      return;
    }
    if (postCall("isFavoritesReorderActive")) {
      postCall("cancelFavoritesReorderMode");
      return;
    }
    if (postCall("isTstatReorderActive")) {
      postCall("cancelTstatReorderMode");
      return;
    }
    cfg.roomOrder = reorderSnapshot ? reorderSnapshot.slice() : null;
    cfg.navOrder = navReorderSnapshot ? navReorderSnapshot.slice() : null;
    lastDataSig = "";
    exitReorderMode(false);
    postCall("applyNavOrder", postCall("getDisplayNavOrder"));
    buildDom();
  }

  let renameMode = false;
  let dataFetchSeq = 0;
  let renameNameFloor = 0;
  const heldDeviceNames = new Map();
  const heldRoomNames = new Map();
  let renameDialogEl = null;
  function cleanRename(raw) {
    return String(raw ?? "").replace(/[\u0000-\u001F\u007F]/g, " ").trim();
  }

  function beginDataFetch() {
    return ++dataFetchSeq;
  }

  function isCurrentDataFetch(d) {
    if (!d || d.__fetchSeq == null) return true;
    return d.__fetchSeq === dataFetchSeq;
  }

  function markRenameNamesFresh() {
    renameNameFloor = dataFetchSeq;
  }

  function holdDeviceName(id, name) {
    heldDeviceNames.set(Number(id), name == null ? "" : String(name));
    markRenameNamesFresh();
  }

  function holdRoomName(id, name) {
    heldRoomNames.set(normalizeRoomId(id), String(name));
    markRenameNamesFresh();
  }

  function applyRenameNameHolds(d) {
    if (!d || d.__fetchSeq == null) return;
    if (d.__fetchSeq > renameNameFloor) {
      heldDeviceNames.clear();
      heldRoomNames.clear();
      return;
    }
    for (const room of d.rooms || []) {
      const id = normalizeRoomId(room.id);
      if (heldRoomNames.has(id)) room.name = heldRoomNames.get(id);
    }
    for (const key of ["devices", "outlets", "windowShades", "ceilingFans", "thermostats", "music", "sensors", "tempSensors", "valves"]) {
      for (const dev of d[key] || []) {
        if (heldDeviceNames.has(Number(dev.i))) dev.n = heldDeviceNames.get(Number(dev.i));
      }
    }
  }

  function tileDisplayName(dev, el) {
    const full = dev?.n || ("Device " + (dev?.i ?? ""));
    if (!el?.closest?.("#rooms")) return full;
    const rid = normalizeRoomId(dev?.r);
    return (dev?.n && rid !== -1 ? stripRoomPrefix(dev.n, roomMap.get(rid)) : null) || full;
  }

  function syncVisibleRoomNames() {
    document.querySelectorAll(".room[data-room-id]").forEach((card) => {
      const id = normalizeRoomId(card.dataset.roomId);
      if (id === -1) return;
      const name = roomMap.get(id) || "Room";
      card.dataset.roomName = String(name).toLowerCase();
      const nameEl = card.querySelector(".room-name");
      if (nameEl && nameEl.textContent !== name) nameEl.textContent = name;
    });
  }

  function renameSurface() {
    if (reorderMode) return null;
    const key = (quickPopupOpenType && quickPopupOpenType !== "lights")
      ? quickPopupOpenType
      : ((tabMode && activeTab) || "lights");
    return "lights,favorites,blinds,fans,sensors,thermostats,music".split(",").includes(key) ? key : null;
  }

  function isRenameMode() {
    return renameMode;
  }

  function updateRenameMenuVisibility() {
    const btn = document.getElementById("menu-rename");
    if (!btn) return;
    btn.hidden = renameSurface() == null;
  }

  function refreshDeviceTiles(id) {
    const nid = Number(id);
    for (const rec of [devMap.get(nid), outletMap.get(nid), favDevMap.get(nid)]) {
      if (rec?.data) syncTileState(rec, rec.data);
    }
  }

  function applyDeviceLabel(id, name) {
    const nid = Number(id);
    const next = name == null ? "" : String(name);
    holdDeviceName(nid, next);
    for (const list of [devices, outlets, windowShades, ceilingFans, thermostats, music, sensors, tempSensors, valves]) {
      for (const dev of list || []) if (Number(dev.i) === nid) dev.n = next;
    }
    for (const rec of [devMap.get(nid), outletMap.get(nid), favDevMap.get(nid)]) {
      if (rec?.data) rec.data.n = next;
    }
    refreshDeviceTiles(nid);
  }

  function applyRoomName(id, name) {
    const nid = normalizeRoomId(id);
    const next = String(name);
    holdRoomName(nid, next);
    const room = rooms.find((r) => normalizeRoomId(r.id) === nid);
    if (room) room.name = next;
    roomMap.set(nid, next);
    syncVisibleRoomNames();
    for (const dev of devices) if (normalizeRoomId(dev.r) === nid) refreshDeviceTiles(dev.i);
    for (const dev of outlets) if (normalizeRoomId(dev.r) === nid) refreshDeviceTiles(dev.i);
    for (const dev of sensors.concat(tempSensors, valves)) if (normalizeRoomId(dev.r) === nid) showRenamed(dev);
    applySearch();
  }

  function closeRenameDialog() {
    if (renameDialogEl) renameDialogEl.remove();
    renameDialogEl = null;
  }

  function setRenameDialog(el) {
    renameDialogEl = el;
  }

  function setRenameMode(on) {
    renameMode = !!on;
  }

  function exitRenameMode() {
    if (!renameMode) return;
    renameMode = false;
    APP_EL?.classList.remove("rename-mode");
    closeRenameDialog();
    if (REORDER_DONE_BTN && !reorderMode) {
      REORDER_DONE_BTN.hidden = true;
      REORDER_DONE_BTN.textContent = "Done";
      REORDER_DONE_BTN.setAttribute("aria-label", "Save order");
      REORDER_DONE_BTN.title = "Save order";
    }
  }

  let topbarOverflowDismiss = null;

  function closeTopbarOverflowMenu() {
    if (!OVERFLOW_MENU || !OVERFLOW_BTN) return;
    OVERFLOW_MENU.hidden = true;
    OVERFLOW_BTN.setAttribute("aria-expanded", "false");
    if (topbarOverflowDismiss) {
      document.removeEventListener("click", topbarOverflowDismiss.onClick);
      document.removeEventListener("keydown", topbarOverflowDismiss.onKey);
      topbarOverflowDismiss = null;
    }
  }

  function openTopbarOverflowMenu() {
    if (!OVERFLOW_MENU || !OVERFLOW_BTN || reorderMode || renameMode) return;
    updateLocalModeMenuUI();
    updateCamerasLayoutMenuVisibility();
    updateSensorsOrgMenuVisibility();
    updateAddEmbedMenuVisibility();
    updateReorderMenuLabel();
    updateRenameMenuVisibility();
    OVERFLOW_MENU.hidden = false;
    OVERFLOW_BTN.setAttribute("aria-expanded", "true");
    const onClick = (e) => {
      if (OVERFLOW_MENU.contains(e.target) || OVERFLOW_BTN.contains(e.target)) return;
      closeTopbarOverflowMenu();
    };
    const onKey = (e) => {
      if (e.key === "Escape") closeTopbarOverflowMenu();
    };
    topbarOverflowDismiss = { onClick, onKey };
    setTimeout(() => {
      document.addEventListener("click", onClick);
      document.addEventListener("keydown", onKey);
    }, 0);
  }

  function toggleTopbarOverflowMenu() {
    if (!OVERFLOW_MENU) return;
    if (OVERFLOW_MENU.hidden) openTopbarOverflowMenu();
    else closeTopbarOverflowMenu();
  }

  // iOS Safari: skip setPointerCapture (it fires pointercancel) and lock touchmove.
  function bindReorderPointer(handle, enabled, onDown, onMove, onUp) {
    handle.addEventListener("pointerdown", (e) => {
      if (!enabled()) return;
      if (e.button != null && e.button !== 0) return;
      e.stopPropagation();
      if (e.pointerType !== "touch") e.preventDefault();
      const pointerId = e.pointerId;
      const ua = navigator.userAgent || "";
      const ios = /iP(ad|hone|od)/.test(ua)
        || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
      if (!ios) {
        try { handle.setPointerCapture(pointerId); } catch {}
      }
      document.body.classList.add("reorder-dragging");
      const pass = { passive: false };
      function preventTouch(ev) { ev.preventDefault(); }
      function move(ev) {
        if (ev.pointerId !== pointerId) return;
        ev.preventDefault();
        onMove(ev);
      }
      let ended = false;
      function stop(ev) {
        if (ended) return;
        if (ev && ev.pointerId != null && ev.pointerId !== pointerId) return;
        ended = true;
        window.removeEventListener("pointermove", move);
        window.removeEventListener("pointerup", stop);
        window.removeEventListener("pointercancel", stop);
        window.removeEventListener("touchmove", preventTouch);
        document.body.classList.remove("reorder-dragging");
        try { handle.releasePointerCapture(pointerId); } catch {}
        onUp(ev);
      }
      window.addEventListener("pointermove", move, pass);
      window.addEventListener("pointerup", stop, pass);
      window.addEventListener("pointercancel", stop, pass);
      window.addEventListener("touchmove", preventTouch, pass);
      onDown(e, stop);
    });
  }

  function attachRoomReorder(card, handle) {
    let active = false;
    let dragging = false;
    let startX = 0;
    let startY = 0;
    let floatOffsetY = 0;
    let placeholder = null;

    function visibleRooms() {
      return Array.from(ROOMS_EL.querySelectorAll(".room:not(.hidden):not(.room-dragging)"));
    }

    function movePlaceholderForY(y) {
      if (!placeholder) return;
      const roomCards = visibleRooms();
      let insertBefore = null;
      for (const roomCard of roomCards) {
        const rect = roomCard.getBoundingClientRect();
        if (y < rect.top + rect.height / 2) {
          insertBefore = roomCard;
          break;
        }
      }
      if (insertBefore) ROOMS_EL.insertBefore(placeholder, insertBefore);
      else ROOMS_EL.appendChild(placeholder);
    }

    function positionFloat(clientY) {
      card.style.top = (clientY - floatOffsetY) + "px";
    }

    function beginDrag(e) {
      dragging = true;
      reorderBusy = true;
      const rect = card.getBoundingClientRect();
      floatOffsetY = e.clientY - rect.top;
      placeholder = ce("div", "room-drag-placeholder");
      placeholder.style.height = rect.height + "px";
      card.parentNode.insertBefore(placeholder, card);
      card.classList.add("room-dragging");
      card.style.width = rect.width + "px";
      card.style.left = rect.left + "px";
      card.style.top = rect.top + "px";
      positionFloat(e.clientY);
      movePlaceholderForY(e.clientY);
    }

    function commitDrag() {
      if (placeholder?.parentNode) {
        ROOMS_EL.insertBefore(card, placeholder);
        placeholder.remove();
      }
      card.classList.remove("room-dragging");
      card.style.width = "";
      card.style.left = "";
      card.style.top = "";
      placeholder = null;
      updateDraftOrderFromDom();
      updateMoveButtons();
    }

    function onMove(e) {
      if (!active) return;
      if (!dragging) {
        const dx = e.clientX - startX;
        const dy = e.clientY - startY;
        if (Math.hypot(dx, dy) < REORDER_DRAG_THRESHOLD) return;
        beginDrag(e);
      }
      positionFloat(e.clientY);
      movePlaceholderForY(e.clientY);
    }

    function onUp() {
      if (!active) return;
      if (dragging) commitDrag();
      active = false;
      dragging = false;
      reorderBusy = false;
    }

    bindReorderPointer(handle, () => reorderMode, (e) => {
      active = true;
      startX = e.clientX;
      startY = e.clientY;
    }, onMove, onUp);
  }

  function attachNavReorder(wrap, handle) {
    let active = false;
    let dragging = false;
    let startX = 0;
    let startY = 0;
    let floatOffsetX = 0;
    let placeholder = null;
    const nav = () => document.querySelector(".quick-nav");

    function visibleItems() {
      const el = nav();
      if (!el) return [];
      return Array.from(el.querySelectorAll(".nav-reorder-item:not(.nav-dragging)"));
    }

    function movePlaceholderForX(x) {
      if (!placeholder) return;
      const el = nav();
      if (!el) return;
      const items = visibleItems();
      let insertBefore = null;
      for (const item of items) {
        const rect = item.getBoundingClientRect();
        if (x < rect.left + rect.width / 2) {
          insertBefore = item;
          break;
        }
      }
      if (insertBefore) {
        const stack = insertBefore.closest(".fav-reorder-compact-stack");
        if (stack?.parentNode === el) el.insertBefore(placeholder, stack);
        else insertBefore.parentNode.insertBefore(placeholder, insertBefore);
      } else {
        el.appendChild(placeholder);
      }
    }

    function positionFloat(clientX) {
      wrap.style.left = (clientX - floatOffsetX) + "px";
    }

    function beginDrag(e) {
      dragging = true;
      reorderBusy = true;
      const rect = wrap.getBoundingClientRect();
      floatOffsetX = e.clientX - rect.left;
      placeholder = ce("div", "nav-drag-placeholder");
      placeholder.style.width = rect.width + "px";
      placeholder.style.height = rect.height + "px";
      wrap.parentNode.insertBefore(placeholder, wrap);
      wrap.classList.add("nav-dragging");
      wrap.style.width = rect.width + "px";
      wrap.style.left = rect.left + "px";
      wrap.style.top = rect.top + "px";
      positionFloat(e.clientX);
      movePlaceholderForX(e.clientX);
    }

    function commitDrag() {
      const el = nav();
      if (placeholder?.parentNode && el) el.insertBefore(wrap, placeholder);
      placeholder?.remove();
      wrap.classList.remove("nav-dragging");
      wrap.style.width = "";
      wrap.style.left = "";
      wrap.style.top = "";
      placeholder = null;
      updateNavDraftOrderFromDom();
    }

    function onMove(e) {
      if (!active) return;
      if (!dragging) {
        const dx = e.clientX - startX;
        const dy = e.clientY - startY;
        if (Math.hypot(dx, dy) < REORDER_DRAG_THRESHOLD) return;
        beginDrag(e);
      }
      positionFloat(e.clientX);
      movePlaceholderForX(e.clientX);
    }

    function onUp() {
      if (!active) return;
      try {
        if (dragging) commitDrag();
      } finally {
        if (placeholder?.parentNode) {
          placeholder.remove();
          placeholder = null;
        }
        if (wrap.classList.contains("nav-dragging")) {
          wrap.classList.remove("nav-dragging");
          wrap.style.width = "";
          wrap.style.left = "";
          wrap.style.top = "";
        }
        active = false;
        dragging = false;
        reorderBusy = false;
      }
    }

    bindReorderPointer(handle, () => reorderMode, (e) => {
      active = true;
      startX = e.clientX;
      startY = e.clientY;
    }, onMove, onUp);
  }

  function setupNavReorderItems() {
    const nav = document.querySelector(".quick-nav");
    if (!nav || nav.dataset.reorderReady) return;
    nav.dataset.reorderReady = "1";
    const entries = [{ key: "lights", btn: QUICK_LIGHTS_BTN }];
    for (const { id, popup } of QUICK_NAV) entries.push({ key: popup, btn: document.getElementById(id) });
    for (const { key, btn } of entries) {
      if (!btn) continue;
      btn.dataset.navKey = key;
      const wrap = ce("div", "nav-reorder-item");
      wrap.dataset.navKey = key;
      nav.insertBefore(wrap, btn);
      wrap.appendChild(btn);
      const handle = ce("button", "nav-drag-handle");
      handle.type = "button";
      handle.setAttribute("aria-label", "Drag to reorder");
      handle.innerHTML = DRAG_HANDLE_SVG;
      wrap.appendChild(handle);
      attachNavReorder(wrap, handle);
      navEls.set(key, { wrap, btn, handle });
    }
  }

  function relocateNavForReorder() {
    if (!cfg.enableDrawer || navReorderDrawerRelocated) return;
    const d = resolveDrawerDom();
    const nav = document.querySelector(".quick-nav");
    if (!d || !nav || nav.parentElement === d.topbar) return;
    if (drawerOpen || drawerClosing) closeDrawer();
    d.topbar.appendChild(nav);
    navReorderDrawerRelocated = true;
  }

  function restoreNavAfterReorder() {
    if (!navReorderDrawerRelocated) return;
    const d = resolveDrawerDom();
    const nav = document.querySelector(".quick-nav");
    if (d && nav) d.navSlot.appendChild(nav);
    navReorderDrawerRelocated = false;
  }

  function captureUiScroll() {
    const snap = { y: window.scrollY || document.documentElement.scrollTop || 0 };
    const panel = document.querySelector(".quick-popup.open .quick-panel");
    if (panel) snap.panelY = panel.scrollTop;
    const scrollBody = (tabMode && activeTab !== "lights" && tabViewEl)
      ? tabViewEl
      : document.querySelector(".quick-popup.open .quick-body");
    const list = scrollBody && scrollBody.querySelector(".quick-list");
    if (list) snap.listY = list.scrollTop;
    return snap;
  }

  function restoreUiScroll(snap) {
    if (!snap) return;
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        const scrollBody = (tabMode && activeTab !== "lights" && tabViewEl)
          ? tabViewEl
          : document.querySelector(".quick-popup.open .quick-body");
        const list = scrollBody && scrollBody.querySelector(".quick-list");
        if (snap.listY != null && list) list.scrollTop = snap.listY;
        const panel = document.querySelector(".quick-popup.open .quick-panel");
        if (snap.panelY != null && panel) panel.scrollTop = snap.panelY;
        if (snap.y > 0) window.scrollTo(0, snap.y);
      });
    });
  }

  function render(d) {
    if (!isCurrentDataFetch(d)) return;
    replaceList(hubModes, d.hubModes);
    if (!hubModeLocked()) currentHubMode = d.currentHubMode || "";
    if (!hsmLocked()) {
      hsmStatus = d.hsmStatus || "";
      hsmAlert = d.hsmAlert || "";
      hsmAlertDesc = d.hsmAlertDesc || "";
    }
    hsmEnabled = !!d.hsmEnabled;
    hsmPinRequired = !!d.hsmPinRequired;
    thermostatsPopupEnabled = d.thermostatsPopupEnabled !== false;
    outletsSeparateTab = !!d.outletsSeparateTab;
    hubModePopupEnabled = d.hubModePopupEnabled !== false;
    scenesPopupEnabled = d.scenesPopupEnabled !== false;
    roomClimateEnabled = d.roomClimateEnabled !== false;
    schedulerEnabled = d.schedulerEnabled !== false;
    synagogueAvailable = d.synagogueAvailable === true;
    if (d.triggersEnabled != null) triggersEnabled = !!d.triggersEnabled;
    if (d.alertsArmed != null) applyAlertsArmed(!!d.alertsArmed);
    if (d.alertsArmSwitchId != null) {
      const n = Number(d.alertsArmSwitchId);
      alertsArmSwitchId = Number.isFinite(n) ? n : null;
    }
    if (Array.isArray(d.triggerSourceIds)) {
      triggerSourceIds = new Set(
        d.triggerSourceIds.map((x) => Number(x)).filter((n) => Number.isFinite(n))
      );
    }
    unlockPinEnabled = !!d.unlockPinEnabled;
    unlockPinRequired = !!d.unlockPinRequired;
    postCall("applyNotificationsFromData", d);
    void postCall("fetchTriggerActions");
    replaceList(scenes, d.scenes);
    replaceList(locks, d.locks);
    replaceList(garageDoors, d.garageDoors);
    replaceList(windowShades, d.windowShades);
    replaceList(ceilingFans, d.ceilingFans);
    if (!Array.isArray(valves)) valves = [];
    replaceList(valves, Array.isArray(d.valves) ? d.valves : []);
    replaceList(music, (Array.isArray(d.music) ? d.music : []).filter(musicHasControls));
    replaceList(cameras, sortCamerasByOrder(Array.isArray(d.cameras) ? d.cameras : [], cfg.cameraOrder));
    if (Array.isArray(d.config?.favorites) && !postCall("isFavoritesReorderActive") && !embedEditorOpen && !globalThis.__MLD?.embedEditorOpen) {
      replaceList(favorites, d.config.favorites.map(Number));
      const favSet = new Set(favorites);
      for (const k of Object.keys(favoriteSizes)) {
        if (!favSet.has(Number(k))) delete favoriteSizes[Number(k)];
      }
    }
    const htmlCfgChanged = applyHtmlCatalogFromData(d);
    const embedCfgChanged = applyEmbedConfigFromData(d);
    syncEmbedStateToMld();
    reapplyLockOptimistic();
    reapplyGarageOptimistic();
    reapplyShadeOptimistic();
    reapplyFanOptimistic();
    try { reapplyValveOptimistic(); } catch {}
    reapplyMusicOptimistic();
    reapplySetpointOptimistic();

    replaceList(rooms, sortRoomsByOrder(d.rooms || [], cfg.roomOrder));
    syncRoomMap();
    replaceList(devices, d.devices);
    replaceList(outlets, d.outlets);
    replaceList(thermostats, d.thermostats);
    replaceList(tempSensors, d.tempSensors);
    replaceList(sensors, d.sensors);
    const favSizesChanged = applyFavoriteSizesFromConfig(d);
    snapshots = d.snapshots && typeof d.snapshots === "object" ? d.snapshots : {};
    rebuildDevicesByRoom();
    rebuildOutletsByRoom();
    reapplySwitchOptimistic();
    reapplyTstatDeviceModeLocks();
    reapplyTstatFanModeLocks();
    reapplyTstatVaneLocks();
    reapplyTstatEcoLocks();
    applyTstatSessionModeLock();

    repopulateThermoByRoom();
    repopulateSensorByRoom();
    ensureRoomsFromDevices();
    updateQuickNavVisibility();

    if (!devices.length && !outlets.length && !thermostats.length && !tempSensors.length) { noDevicesState(); return; }

    const groups = new Map();
    for (const dev of devices) {
      const rid = normalizeRoomId(dev.r);
      if (!groups.has(rid)) groups.set(rid, []);
      groups.get(rid).push(dev);
    }
    const hasContent = (rid) => (groups.get(normalizeRoomId(rid))?.length || roomShowsClimate(rid));
    const displayOrder = getDisplayRoomIds(groups, hasContent);

    const sig = displayOrder.join(",") + "|" + devices.map(x => x.i).join(",")
      + "|" + outlets.map(x => x.i).join(",") + "|" + (outletsSeparateTab ? 1 : 0)
      + "|" + thermostats.map(x => x.i).join(",") + "|" + tempSensors.map(x => x.i).join(",")
      + "|" + (roomClimateEnabled ? 1 : 0);
    const fullRerender = sig !== lastDataSig;
    lastDataSig = sig;

    const scrollSnap = captureUiScroll();
    if (fullRerender && !reorderMode) buildDom();
    updateRoomSnapshotUi();
    updateStates();
    syncVisibleRoomNames();
    updateClimateWidgets();
    applySearch();
    refreshQuickPopupIfOpen();
    if ((favSizesChanged || embedCfgChanged || htmlCfgChanged) && currentCategory() === "favorites") renderFavoritesPopup();
    restoreUiScroll(scrollSnap);
  }

  function buildDom() {
    ROOMS_EL.innerHTML = "";
    roomEls.clear(); devMap.clear(); outletMap.clear(); climateEls.clear();

    // group devices by room id (null/undefined -> -1 Unassigned)
    const groups = new Map();
    for (const dev of devices) {
      const rid = normalizeRoomId(dev.r);
      if (!groups.has(rid)) groups.set(rid, []);
      groups.get(rid).push(dev);
    }
    const outletGroups = new Map();
    if (outletsInLightsRooms()) {
      for (const out of outlets) {
        const rid = normalizeRoomId(out.r);
        if (!outletGroups.has(rid)) outletGroups.set(rid, []);
        outletGroups.get(rid).push(out);
      }
    }

    // a room is shown if it has lights, outlets (when in rooms), thermostats, or temp sensors
    const hasContent = (rid) => {
      const key = normalizeRoomId(rid);
      const hasOutlets = outletsInLightsRooms() && (outletGroups.get(key)?.length || 0) > 0;
      return (groups.get(key)?.length || hasOutlets || roomShowsClimate(key));
    };

    const orderedIds = getDisplayRoomIds(groups, hasContent);

    for (const rid of orderedIds) {
      const roomKey = normalizeRoomId(rid);
      const name = roomKey === -1 ? "Unassigned" : (roomMap.get(roomKey) || "Room");
      const devs = sortDevicesInRoom(groups.get(roomKey) || [], name);
      const roomOutlets = outletsInLightsRooms()
        ? sortDevicesInRoom(outletGroups.get(roomKey) || [], name)
        : [];

      const card = ce("section", "room");
      card.dataset.roomId = roomKey;
      card.dataset.roomName = String(name).toLowerCase();

      const head = ce("div", "room-head");
      const dragHandle = ce("button", "room-drag-handle");
      dragHandle.type = "button";
      dragHandle.setAttribute("aria-label", "Drag to reorder");
      dragHandle.innerHTML = DRAG_HANDLE_SVG;
      head.appendChild(dragHandle);

      const title = ce("div", "room-title");
      const nameEl = ce("div", "room-name"); nameEl.textContent = name;
      const meta = ce("div", "room-meta");
      title.appendChild(nameEl); title.appendChild(meta);
      head.appendChild(title);

      const moveBtns = ce("div", "room-move-btns");
      const moveUp = ce("button", "room-move-btn");
      moveUp.type = "button";
      moveUp.setAttribute("aria-label", "Move room up");
      moveUp.innerHTML = MOVE_UP_SVG;
      moveUp.addEventListener("click", (e) => { e.stopPropagation(); moveRoom(roomKey, -1); });
      const moveDown = ce("button", "room-move-btn");
      moveDown.type = "button";
      moveDown.setAttribute("aria-label", "Move room down");
      moveDown.innerHTML = MOVE_DOWN_SVG;
      moveDown.addEventListener("click", (e) => { e.stopPropagation(); moveRoom(roomKey, 1); });
      moveBtns.appendChild(moveUp); moveBtns.appendChild(moveDown);
      head.appendChild(moveBtns);

      // climate widget (thermostat or temp sensor) — left of Off button
      const climate = roomClimateEnabled ? roomClimateInfo(roomKey) : null;
      if (climate) {
        const el = ce(climate.controllable ? "button" : "div",
          "room-climate" + (climate.controllable ? " room-climate-control" : " room-climate-sensor"));
        if (climate.controllable) el.type = "button";
        let iconEl = null;
        if (climate.controllable) {
          iconEl = ce("span", "room-tstat-icon state-off");
          iconEl.innerHTML = TSTAT_SVG;
          el.appendChild(iconEl);
        }
        const tempEl = ce("span", "room-tstat-temp");
        tempEl.textContent = formatRoomTemp(climate.device);
        el.appendChild(tempEl);
        if (climate.controllable) {
          el.addEventListener("click", (e) => {
            e.stopPropagation();
            if (colorSession) closeColorPopup(true);
            if (quickPopup?.classList.contains("open")) closeQuickPopup();
            openTstatPopup(roomKey, el);
          });
        }
        head.appendChild(el);
        climateEls.set(roomKey, { el, iconEl, tempEl, controllable: climate.controllable });
      }

      let offTrack = null;
      let onTrack = null;
      let saveBtn = null;
      let restoreBtn = null;
      if (devs.length > 0) {
        const toggle = ce("div", "room-toggle");

        offTrack = ce("div", "slide-confirm-track room-slide-track room-slide-off");
        saveBtn = ce("button", "slide-confirm-action room-snap-action room-snap-save");
        saveBtn.type = "button";
        saveBtn.textContent = "Save Current State";
        saveBtn.setAttribute("aria-label", "Save current state");
        saveBtn.tabIndex = -1;
        const offBtn = ce("button", "btn-off");
        offBtn.type = "button";
        offBtn.textContent = "Off";
        applyTip(offBtn, TIP_ROOM_OFF);
        offTrack.appendChild(saveBtn);
        offTrack.appendChild(offBtn);
        offTrack.appendChild(ce("span", "slide-confirm-thumb"));

        onTrack = ce("div", "slide-confirm-track room-slide-track room-slide-on");
        const onBtn = ce("button", "btn-on");
        onBtn.type = "button";
        onBtn.textContent = "On";
        applyTip(onBtn, TIP_ROOM_ON);
        restoreBtn = ce("button", "slide-confirm-action room-snap-action room-snap-restore");
        restoreBtn.type = "button";
        restoreBtn.textContent = "Restore Saved State";
        restoreBtn.setAttribute("aria-label", "Restore saved state");
        restoreBtn.tabIndex = -1;
        restoreBtn.disabled = true;
        restoreBtn.setAttribute("aria-disabled", "true");
        onTrack.appendChild(onBtn);
        onTrack.appendChild(restoreBtn);
        onTrack.appendChild(ce("span", "slide-confirm-thumb"));

        toggle.appendChild(offTrack);
        toggle.appendChild(onTrack);
        head.appendChild(toggle);

        attachRoomSlideAction(offTrack, offBtn, saveBtn, {
          direction: "left",
          onTap: () => roomAll(roomKey, "off"),
          onCommit: () => {
            snapshotSaveApi("room", roomKey).then((ok) => {
              if (!ok) return;
              const snapDevs = devicesByRoom.get(roomKey) || [];
              snapshots[snapshotRoomKey(roomKey)] = { ts: Date.now(), count: snapDevs.length };
              updateRoomSnapshotUi();
              flash(roomLabel(roomKey) + " saved");
            });
          },
          canCommit: () => true,
        });

        attachRoomSlideAction(onTrack, onBtn, restoreBtn, {
          direction: "right",
          onTap: () => roomAll(roomKey, "on"),
          onCommit: () => {
            snapshotRestoreApi("room", roomKey).then((ok) => {
              if (ok) flash("Restoring " + roomLabel(roomKey) + "…");
            });
          },
          canCommit: () => !!snapshots[snapshotRoomKey(roomKey)],
        });
      }

      const col = ce("button", "room-collapse"); col.type = "button"; col.setAttribute("aria-label", "Collapse room");
      col.innerHTML = '<svg viewBox="0 0 24 24"><path d="m6 9 6 6 6-6"/></svg>';
      col.addEventListener("click", (e) => {
        e.stopPropagation();
        card.classList.toggle("collapsed");
        persistCollapsed();
        updateExpandAllBtn();
      });
      head.appendChild(col);

      const body = ce("div", "room-body");

      card.appendChild(head); card.appendChild(body);
      ROOMS_EL.appendChild(card);

      attachRoomReorder(card, dragHandle);
      roomEls.set(roomKey, { card, body, meta, moveUp, moveDown, offTrack, onTrack, saveBtn, restoreBtn });

      for (const dev of devs) body.appendChild(makeTile(dev));
      for (const out of roomOutlets) body.appendChild(makeOutletTile(out));
    }

    restoreCollapsed();
    updateRoomMeta();
    updateRoomSnapshotUi();
    updateClimateWidgets();
    updateMoveButtons();
  }

  function makeTile(dev, context) {
    const inFavorites = context === "favorites";
    const isDim = !!dev.d;
    const tile = ce("section", "tile " + (isDim ? "dimmer" : "switch"));
    tile.dataset.id = dev.i;
    tile.dataset.name = String(dev.n || "").toLowerCase();

    const fullName = dev.n || ("Device " + dev.i);
    const roomName = dev.r != null && dev.r !== -1 ? roomMap.get(dev.r) : null;
    const displayName = inFavorites ? fullName : ((dev.n ? stripRoomPrefix(dev.n, roomName) : null) || fullName);

    const head = ce("div", "tile-head");
    const name = ce("div", "tile-name");
    name.textContent = displayName;
    if (dev.n && displayName !== dev.n) name.title = dev.n;
    const bulb = ce("button", "tile-bulb");
    bulb.type = "button";
    bulb.setAttribute("aria-label", "Toggle " + displayName);
    bulb.setAttribute("aria-pressed", dev.s ? "true" : "false");
    head.appendChild(name); head.appendChild(bulb);
    tile.appendChild(head);

    attachBulbTap(bulb, dev);
    if (isDim) attachColorNameClick(name, dev, displayName);

    if (isDim) {
      const slider = ce("div", "slider");
      const inner = ce("div", "slider-inner");
      inner.appendChild(ce("div", "slider-dim"));
      slider.appendChild(inner);
      const thumb = ce("div", "slider-thumb");
      slider.appendChild(thumb);
      tile.appendChild(slider);
      attachDrag(tile, slider);
    }

    const fav = ce("button", "tile-fav");
    fav.type = "button";
    attachFavButton(fav, dev.i);

    const foot = ce("div", "tile-foot");
    const state = ce("span", "tile-state"); state.textContent = dev.s ? "On" : "Off";
    const level = ce("span", "tile-level");
    level.textContent = formatFootText(dev, isDim);
    const footStart = ce("div", "tile-foot-start");
    footStart.appendChild(fav);
    footStart.appendChild(state);
    foot.appendChild(footStart);
    foot.appendChild(level);
    tile.appendChild(foot);

    attachSwitchTap(tile, dev.i);

    const rec = { el: tile, data: dev, isDim, levelEl: level, stateEl: state, sliderEl: isDim ? qs(".slider", tile) : null };
    if (inFavorites) favDevMap.set(dev.i, rec);
    else devMap.set(dev.i, rec);
    return tile;
  }

  function makeOutletTile(outlet, context) {
    const inFavorites = context === "favorites";
    const inOutletsTab = context === "outlets";
    const tile = ce("section", "tile switch outlet" + (inOutletsTab ? " outlet-tab-card" : ""));
    tile.dataset.id = outlet.i;
    tile.dataset.name = String(outlet.n || "").toLowerCase();

    const fullName = outlet.n || ("Outlet " + outlet.i);
    const roomName = outlet.r != null && outlet.r !== -1 ? roomMap.get(outlet.r) : null;
    const truncate = !inFavorites && !inOutletsTab;
    const displayName = truncate
      ? ((outlet.n ? stripRoomPrefix(outlet.n, roomName) : null) || fullName)
      : fullName;

    const socket = ce("button", "tile-socket" + (inOutletsTab ? " outlet-tab-socket" : ""));
    socket.type = "button";
    socket.setAttribute("aria-label", "Toggle " + displayName);
    socket.setAttribute("aria-pressed", outlet.s ? "true" : "false");
    const face = ce("span", "tile-socket-face");
    face.appendChild(ce("span", "tile-socket-slot tile-socket-slot-l"));
    face.appendChild(ce("span", "tile-socket-slot tile-socket-slot-r"));
    face.appendChild(ce("span", "tile-socket-ground"));
    socket.appendChild(face);
    attachOutletSocketTap(socket, outlet.i);

    const fav = ce("button", "tile-fav");
    fav.type = "button";
    attachFavButton(fav, outlet.i);

    const state = ce("span", "tile-state");
    state.textContent = outlet.s ? "On" : "Off";
    const level = ce("span", "tile-level");
    level.textContent = "Outlet";
    const name = ce("div", "tile-name" + (inOutletsTab ? " outlet-tab-name" : ""));
    name.textContent = displayName;
    if (outlet.n && displayName !== outlet.n) name.title = outlet.n;

    if (inOutletsTab) {
      const visual = ce("div", "outlet-tab-visual");
      visual.appendChild(socket);
      const status = ce("div", "outlet-tab-status");
      status.appendChild(state);
      const foot = ce("div", "outlet-tab-foot");
      foot.appendChild(level);
      foot.appendChild(name);
      tile.appendChild(fav);
      tile.appendChild(visual);
      tile.appendChild(status);
      tile.appendChild(foot);
    } else {
      const head = ce("div", "tile-head");
      head.appendChild(name);
      head.appendChild(socket);
      tile.appendChild(head);
      const foot = ce("div", "tile-foot");
      const footStart = ce("div", "tile-foot-start");
      footStart.appendChild(fav);
      footStart.appendChild(state);
      foot.appendChild(footStart);
      foot.appendChild(level);
      tile.appendChild(foot);
    }

    attachSwitchTap(tile, outlet.i);

    const rec = { el: tile, data: outlet, isDim: false, isOutlet: true, levelEl: level, stateEl: state, sliderEl: null };
    if (inFavorites) favDevMap.set(outlet.i, rec);
    else outletMap.set(outlet.i, rec);
    return tile;
  }

  function attachOutletSocketTap(socket, id) {
    socket.addEventListener("click", (e) => {
      e.stopPropagation();
      toggleOutlet(id);
    });
  }

  // Tap detector for switch tiles: ignores scrolls, long-presses, and taps on the name.
  function attachSwitchTap(tile, id) {
    const TAP_MOVE = 10;
    const TAP_MAX_MS = 500;
    let downX = 0, downY = 0, downT = 0, active = false;
    const isOutlet = tile.classList.contains("outlet");
    const isDimmer = tile.classList.contains("dimmer");

    tile.addEventListener("pointerdown", (e) => {
      if (e.button != null && e.button !== 0) return;
      if (e.target.closest(".tile-bulb")) return;
      if (e.target.closest(".tile-socket")) return;
      if (e.target.closest(".tile-fav")) return;
      active = true;
      downX = e.clientX; downY = e.clientY; downT = Date.now();
    }, { passive: true });

    tile.addEventListener("pointerup", (e) => {
      if (!active) return;
      active = false;
      if (e.target.closest(".tile-bulb")) return;
      if (e.target.closest(".tile-socket")) return;
      if (e.target.closest(".tile-name")) return;
      if (e.target.closest(".tile-fav")) return;
      const dx = Math.abs(e.clientX - downX);
      const dy = Math.abs(e.clientY - downY);
      if (dx > TAP_MOVE || dy > TAP_MOVE) return;
      if (Date.now() - downT > TAP_MAX_MS) return;
      if (isDimmer) {
        if (!tile.classList.contains("fav-size-compact")) return;
        if (colorSession && colorSession.id !== id) closeColorPopup(true);
        if (tstatSession) closeTstatPopup();
        toggleDimmer(id);
        return;
      }
      if (isOutlet) toggleOutlet(id);
      else toggleSwitch(id);
    }, { passive: true });

    tile.addEventListener("pointercancel", () => { active = false; }, { passive: true });
  }

  function attachBulbTap(bulb, dev) {
    const id = dev.i;
    const isDim = !!dev.d;
    bulb.addEventListener("click", (e) => {
      e.stopPropagation();
      if (colorSession && colorSession.id !== id) closeColorPopup(true);
      if (tstatSession) closeTstatPopup();
      if (isDim) toggleDimmer(id); else toggleSwitch(id);
    });
  }

  function attachColorNameClick(nameEl, dev, displayName) {
    const id = dev.i;
    const label = displayName || dev.n || "light";
    nameEl.classList.add("color-capable");
    nameEl.setAttribute("role", "button");
    nameEl.setAttribute("tabindex", "0");
    nameEl.setAttribute("aria-label", (dev.ct || dev.rgb ? "Light settings" : "Brightness") + " — " + label);

    function open(e) {
      e.stopPropagation();
      if (tstatSession) closeTstatPopup();
      if (colorSession && colorSession.id !== id) closeColorPopup(true);
      const rec = devMap.get(id) || favDevMap.get(id);
      const tile = nameEl.closest(".tile");
      const compactFav = tile?.classList.contains("fav-size-compact");
      const popupOpts = compactFav ? { defaultTab: "level" } : null;
      openColorPopup(id, nameEl, rec?.data || dev, label, popupOpts);
    }

    nameEl.addEventListener("click", open);
    nameEl.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); open(e); }
    });
  }

  function clampLevel(level) {
    const n = Number(level);
    if (isNaN(n)) return 0;
    return Math.max(0, Math.min(100, Math.round(n)));
  }

  function setSliderLevel(slider, level) {
    slider.style.setProperty("--level", clampLevel(level));
  }

  function syncTileState(rec, dev) {
    if (!rec) return;
    rec.data = dev;
    const on = effectiveSwitch(dev);
    rec.el.classList.toggle("on", on);
    rec.el.classList.toggle("off", !on);
    rec.stateEl.textContent = on ? "On" : "Off";
    const bulb = qs(".tile-bulb", rec.el);
    if (bulb) {
      bulb.setAttribute("aria-pressed", on ? "true" : "false");
      const display = tileDisplayName(dev, rec.el);
      bulb.setAttribute("aria-label", "Toggle " + display);
    }
    const socket = qs(".tile-socket", rec.el);
    if (socket) {
      socket.setAttribute("aria-pressed", on ? "true" : "false");
      const display = tileDisplayName(dev, rec.el);
      socket.setAttribute("aria-label", "Toggle " + display);
    }
    const nameEl = qs(".tile-name", rec.el);
    if (nameEl) {
      nameEl.classList.toggle("color-capable", rec.isDim);
      const display = tileDisplayName(dev, rec.el);
      if (nameEl.textContent !== display) nameEl.textContent = display;
      if (dev.n && display !== dev.n) nameEl.title = dev.n;
      else nameEl.removeAttribute("title");
      rec.el.dataset.name = String(dev.n || "").toLowerCase();
    }
    if (rec.isOutlet) {
      rec.levelEl.textContent = outletsSeparateTab ? roomLabel(dev.r) : "Outlet";
    } else {
      rec.levelEl.textContent = formatFootText(
        rec.isDim ? { ...dev, l: effectiveLevel(dev) } : dev,
        rec.isDim
      );
    }
    if (rec.isDim) {
      const displayL = effectiveLevel(dev);
      if (!rec.el.classList.contains("dragging") && displayL != null) {
        setSliderLevel(rec.sliderEl, displayL);
      }
    }
    syncFavButton(rec.el.querySelector(".tile-fav"), dev.i);
  }

  function updateStates() {
    for (const dev of devices) {
      syncTileState(devMap.get(dev.i), dev);
      syncTileState(favDevMap.get(dev.i), dev);
    }
    for (const out of outlets) {
      syncTileState(outletMap.get(out.i), out);
      syncTileState(favDevMap.get(out.i), out);
    }
    updateRoomMeta();
  }

  function updateRoomMeta() {
    for (const [rid, rec] of roomEls) {
      const devs = devicesByRoom.get(rid) || [];
      const roomOutlets = outletsInLightsRooms() ? (outletsByRoom.get(rid) || []) : [];
      const onCount = devs.filter((d) => effectiveSwitch(d)).length;
      const total = devs.length;
      const outletOn = roomOutlets.filter((o) => effectiveSwitch(o)).length;
      const outletTotal = roomOutlets.length;
      const hasClimate = roomShowsClimate(rid);
      let text;
      if (total > 0) {
        text = onCount ? onCount + " of " + total + " on" : (total + " light" + (total === 1 ? "" : "s"));
        if (outletsInLightsRooms() && outletTotal > 0) {
          text += " · " + outletTotal + " outlet" + (outletTotal === 1 ? "" : "s");
          if (outletOn) text += " (" + outletOn + " on)";
        }
      } else if (outletsInLightsRooms() && outletTotal > 0) {
        text = outletOn
          ? outletOn + " of " + outletTotal + " outlet" + (outletTotal === 1 ? "" : "s") + " on"
          : (outletTotal + " outlet" + (outletTotal === 1 ? "" : "s"));
      } else if (hasClimate && thermoByRoom.has(rid)) {
        const t = (thermoByRoom.get(rid) || [])[0];
        const tm = String(t?.tm || "").toLowerCase();
        text = (tstatEcoOn(t) && tm !== "off") ? "Eco" : tstatModeDisplayLabel(tm || "off");
      } else if (hasClimate && sensorByRoom.has(rid)) {
        text = (sensorByRoom.get(rid)[0]?.n) || "Temperature";
      } else {
        text = "";
      }
      rec.meta.textContent = text;
      let state = "mixed";
      if (total > 0) {
        if (onCount === 0) state = "all-off";
        else if (onCount === total) state = "all-on";
      } else if (outletsInLightsRooms() && outletTotal > 0 || hasClimate) {
        state = "all-off";
      }
      rec.card.classList.remove("room-all-on", "room-all-off", "room-mixed", "room-on");
      rec.card.classList.add("room-" + state);
    }
  }

  // ---------- dimmer drag ----------
  function attachDrag(tile, slider) {
    const id = Number(tile.dataset.id);
    const levelEl = qs(".tile-level", tile);
    const INTENT = 8;
    const TAP_MOVE = 10;
    let dragging = false;
    let aborted = false;
    let startX = 0, startY = 0;
    let lastCommit = 0;
    let pendingLevel = null;
    let downLevel = null;

    function pctFromEvent(e) {
      return trackPctFromEvent(slider, e);
    }
    function setVisual(p) {
      const level = clampLevel(p);
      setSliderLevel(slider, level);
      if (levelEl) levelEl.textContent = level + "%";
    }
    function commitLevel(p) {
      setVisual(p);
      setLevelOptimistic(id, p);
      sendCmd(id, "setLevel", p);
      const dev = devices.find((d) => d.i === id);
      if (dev) {
        dev.s = p > 0 ? 1 : 0;
        dev.l = p;
        updateStates();
      }
    }
    function cleanup() {
      dragging = false;
      aborted = false;
      slider.classList.remove("dragging");
      tile.classList.remove("dragging");
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", end);
      window.removeEventListener("pointercancel", end);
    }
    function start(e) {
      if (e.button != null && e.button !== 0) return;
      dragging = false;
      aborted = false;
      startX = e.clientX; startY = e.clientY;
      downLevel = pctFromEvent(e);
      pendingLevel = downLevel;
      window.addEventListener("pointermove", move, { passive: false });
      window.addEventListener("pointerup", end, { passive: false });
      window.addEventListener("pointercancel", end, { passive: false });
    }
    function move(e) {
      if (aborted) return;
      const dx = e.clientX - startX;
      const dy = e.clientY - startY;
      if (!dragging) {
        if (Math.abs(dx) < INTENT && Math.abs(dy) < INTENT) return;
        if (Math.abs(dy) > Math.abs(dx)) {
          aborted = true;
          cleanup();
          return;
        }
        dragging = true;
        slider.classList.add("dragging");
        tile.classList.add("dragging");
      }
      e.preventDefault();
      const p = pctFromEvent(e);
      setVisual(p);
      pendingLevel = p;
      const now = Date.now();
      if (now - lastCommit > 350) {
        lastCommit = now;
        setLevelOptimistic(id, p);
        sendCmd(id, "setLevel", p);
      }
    }
    function end(e) {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", end);
      window.removeEventListener("pointercancel", end);
      if (aborted) { cleanup(); return; }
      if (dragging) {
        const p = pendingLevel == null ? 0 : pendingLevel;
        slider.classList.remove("dragging");
        tile.classList.remove("dragging");
        dragging = false;
        commitLevel(p);
        return;
      }
      // tap-to-jump: only if finger barely moved
      if (e && e.clientX != null) {
        const dx = Math.abs(e.clientX - startX);
        const dy = Math.abs(e.clientY - startY);
        if (dx <= TAP_MOVE && dy <= TAP_MOVE) commitLevel(downLevel);
      }
      cleanup();
    }
    slider.addEventListener("pointerdown", start);
  }

  function attachShadeDrag(tile, slider, shadeId, onLevelChange) {
    const INTENT = 8;
    const TAP_MOVE = 10;
    let dragging = false;
    let aborted = false;
    let startX = 0, startY = 0;
    let lastCommit = 0;
    let pendingLevel = null;
    let downLevel = null;

    function pctFromEvent(e) {
      return trackPctFromEvent(slider, e);
    }
    function setVisual(p) {
      const level = clampLevel(p);
      setSliderLevel(slider, level);
      if (onLevelChange) onLevelChange(level);
    }
    function commitLevel(p) {
      setVisual(p);
      sendShadeCmd(shadeId, "setPosition", p);
    }
    function cleanup() {
      dragging = false;
      aborted = false;
      slider.classList.remove("dragging");
      tile.classList.remove("dragging");
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", end);
      window.removeEventListener("pointercancel", end);
    }
    function start(e) {
      if (e.button != null && e.button !== 0) return;
      dragging = false;
      aborted = false;
      startX = e.clientX; startY = e.clientY;
      downLevel = pctFromEvent(e);
      pendingLevel = downLevel;
      window.addEventListener("pointermove", move, { passive: false });
      window.addEventListener("pointerup", end, { passive: false });
      window.addEventListener("pointercancel", end, { passive: false });
    }
    function move(e) {
      if (aborted) return;
      const dx = e.clientX - startX;
      const dy = e.clientY - startY;
      if (!dragging) {
        if (Math.abs(dx) < INTENT && Math.abs(dy) < INTENT) return;
        if (Math.abs(dy) > Math.abs(dx)) {
          aborted = true;
          cleanup();
          return;
        }
        dragging = true;
        slider.classList.add("dragging");
        tile.classList.add("dragging");
      }
      e.preventDefault();
      const p = pctFromEvent(e);
      setVisual(p);
      pendingLevel = p;
      const now = Date.now();
      if (now - lastCommit > 350) {
        lastCommit = now;
        sendShadeCmd(shadeId, "setPosition", p);
      }
    }
    function end(e) {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", end);
      window.removeEventListener("pointercancel", end);
      if (aborted) { cleanup(); return; }
      if (dragging) {
        const p = pendingLevel == null ? 0 : pendingLevel;
        slider.classList.remove("dragging");
        tile.classList.remove("dragging");
        dragging = false;
        commitLevel(p);
        return;
      }
      if (e && e.clientX != null) {
        const dx = Math.abs(e.clientX - startX);
        const dy = Math.abs(e.clientY - startY);
        if (dx <= TAP_MOVE && dy <= TAP_MOVE) commitLevel(downLevel);
      }
      cleanup();
    }
    slider.addEventListener("pointerdown", start);
  }

  function attachBulkShadeDrag(tile, slider, onLevelChange) {
    const INTENT = 8;
    const TAP_MOVE = 10;
    let dragging = false;
    let aborted = false;
    let startX = 0, startY = 0;
    let lastCommit = 0;
    let pendingLevel = null;
    let downLevel = null;

    function pctFromEvent(e) {
      return trackPctFromEvent(slider, e);
    }
    function setVisual(p) {
      const level = clampLevel(p);
      setSliderLevel(slider, level);
      if (onLevelChange) onLevelChange(level);
    }
    function commitLevel(p) {
      setVisual(p);
      broadcastShadeCmd("setPosition", p);
    }
    function cleanup() {
      dragging = false;
      aborted = false;
      slider.classList.remove("dragging");
      tile.classList.remove("dragging");
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", end);
      window.removeEventListener("pointercancel", end);
    }
    function start(e) {
      if (e.button != null && e.button !== 0) return;
      dragging = false;
      aborted = false;
      startX = e.clientX; startY = e.clientY;
      downLevel = pctFromEvent(e);
      pendingLevel = downLevel;
      window.addEventListener("pointermove", move, { passive: false });
      window.addEventListener("pointerup", end, { passive: false });
      window.addEventListener("pointercancel", end, { passive: false });
    }
    function move(e) {
      if (aborted) return;
      const dx = e.clientX - startX;
      const dy = e.clientY - startY;
      if (!dragging) {
        if (Math.abs(dx) < INTENT && Math.abs(dy) < INTENT) return;
        if (Math.abs(dy) > Math.abs(dx)) {
          aborted = true;
          cleanup();
          return;
        }
        dragging = true;
        slider.classList.add("dragging");
        tile.classList.add("dragging");
      }
      e.preventDefault();
      const p = pctFromEvent(e);
      setVisual(p);
      pendingLevel = p;
      const now = Date.now();
      if (now - lastCommit > 350) {
        lastCommit = now;
        broadcastShadeCmd("setPosition", p, { quiet: true, skipMasterUpdate: true });
      }
    }
    function end(e) {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", end);
      window.removeEventListener("pointercancel", end);
      if (aborted) { cleanup(); return; }
      if (dragging) {
        const p = pendingLevel == null ? 0 : pendingLevel;
        slider.classList.remove("dragging");
        tile.classList.remove("dragging");
        dragging = false;
        commitLevel(p);
        return;
      }
      if (e && e.clientX != null) {
        const dx = Math.abs(e.clientX - startX);
        const dy = Math.abs(e.clientY - startY);
        if (dx <= TAP_MOVE && dy <= TAP_MOVE) commitLevel(downLevel);
      }
      cleanup();
    }
    slider.addEventListener("pointerdown", start);
  }

  // ---------- commands ----------
  // Diagnostic shown when the user enables haptics, so we can tell exactly why
  // the device isn't buzzing (secure context, API presence, or call acceptance).
  function testHaptics() {
    const secure = window.isSecureContext;
    const vibrate = navigator.vibrate;
    const hasApi = typeof vibrate === "function";
    let accepted = false;
    if (secure && hasApi) {
      try { accepted = !!vibrate.call(navigator, [60, 40, 60]); } catch {}
    }
    const parts = [];
    parts.push(secure ? "HTTPS ok" : "no HTTPS (local URL?)");
    parts.push(hasApi ? "API ok" : "no vibrate API");
    if (secure && hasApi) parts.push(accepted ? "call ok" : "call rejected");
    flash("Haptics: " + parts.join(" · "), !accepted);
  }

  function toggleSwitch(id) {
    hapticTap();
    const dev = devices.find((d) => d.i === id);
    if (!dev) return;
    const on = effectiveSwitch(dev);
    const next = on ? "off" : "on";
    setSwitchOptimistic(id, next === "on" ? 1 : 0);
    updateStates();
    sendCmd(id, next).then((r) => {
      if (!r?.ok) refreshDevice(id);
    });
  }

  function toggleOutlet(id) {
    hapticTap();
    const out = outlets.find((d) => d.i === id);
    if (!out) return;
    const on = effectiveSwitch(out);
    const next = on ? "off" : "on";
    setSwitchOptimistic(id, next === "on" ? 1 : 0);
    updateStates();
    sendCmd(id, next).then((r) => {
      if (!r?.ok) refresh();
    });
  }

  function toggleDimmer(id) {
    hapticTap();
    const dev = devices.find((d) => d.i === id);
    if (!dev) return;
    if (effectiveSwitch(dev)) {
      setSwitchOptimistic(id, 0, 0);
      setLevelOptimistic(id, 0);
      updateStates();
      sendCmd(id, "off").then((r) => {
        if (!r?.ok) refreshDevice(id);
      });
    } else {
      setSwitchOptimistic(id, 1, null);
      updateStates();
      sendCmd(id, "on").then((r) => {
        if (!r?.ok) refreshDevice(id);
      });
      reconcileDevice(id);
    }
  }

  // After turning a dimmer on, learn the level the light restored to.
  // Locally the eventsocket pushes it instantly; remotely we poll the device.
  function reconcileDevice(id) {
    setTimeout(() => refreshDevice(id), 500);
    setTimeout(() => refreshDevice(id), 1500); // retry once in case the hub is slow
  }

  let commandMissToastAt = 0;

  function flashCommandMiss() {
    const now = Date.now();
    if (now - commandMissToastAt < 2000) return;
    commandMissToastAt = now;
    flash("Command did not execute. Check the connectivity of the device.", true);
  }

  function kickDevicePoll(id) {
    void getJson("device?id=" + id + "&refresh=1").catch(() => {});
  }

  function reopenOptimisticHold(id) {
    const until = Date.now();
    for (const map of optimisticHoldMaps()) {
      const opt = map.get(id);
      if (!opt) continue;
      opt.checking = false;
      opt.until = until;
    }
    if (tstatSession?.ids?.includes(id) && tstatSession.modeLockUntil) tstatSession.modeLockUntil = until;
  }

  function extendOptimisticHold(id) {
    const until = Date.now() + 20000;
    for (const map of optimisticHoldMaps()) {
      const opt = map.get(id);
      if (!opt) continue;
      opt.until = until;
      opt.checking = true;
    }
    if (tstatSession?.ids?.includes(id) && tstatSession.modeLockUntil) tstatSession.modeLockUntil = until;
  }

  function judgeOptimisticHold(id, snap) {
    let progress = false;
    let miss = false;
    const mark = (result) => {
      if (result === "progress") progress = true;
      else if (result === "miss") miss = true;
    };
    if (snap.sw) {
      const dev = devices.find((d) => d.i === id) || outlets.find((d) => d.i === id);
      if (!dev || !!dev.s !== !!snap.sw.s) mark("miss");
      else if (snap.sw.l != null && !optimisticNumsClose(dev.l, snap.sw.l, 2)) mark("miss");
    }
    if (snap.lv) {
      const dev = devices.find((d) => d.i === id);
      if (!dev || !optimisticNumsClose(dev.l, snap.lv.level, 2)) mark("miss");
    }
    if (snap.lock) {
      const lock = locks.find((l) => l.i === id);
      if (!lock) mark("miss");
      else {
        const want = String(snap.lock.st || "").toLowerCase();
        const got = String(lock.st || "").toLowerCase();
        if ((want === "locking" && got === "locking") || (want === "unlocking" && got === "unlocking")) mark("progress");
        else mark(lockOptimisticSatisfied(snap.lock, lock) ? "ok" : "miss");
      }
    }
    if (snap.garage) {
      const door = garageDoors.find((g) => g.i === id);
      if (!door) mark("miss");
      else {
        const want = String(snap.garage.st || "");
        const got = String(door.st || "");
        if ((want === "opening" || want === "open") && got === "opening") mark("progress");
        else if ((want === "closing" || want === "closed") && got === "closing") mark("progress");
        else mark(garageOptimisticSatisfied(snap.garage, door) ? "ok" : "miss");
      }
    }
    if (snap.shade) {
      const shade = windowShades.find((s) => s.i === id);
      if (!shade) mark("miss");
      else {
        const want = snap.shade.st != null ? String(snap.shade.st) : "";
        const got = String(shade.st || "");
        if (got === "opening" && (want === "opening" || want === "open" || snap.shade.pos != null)) mark("progress");
        else if (got === "closing" && (want === "closing" || want === "closed" || snap.shade.pos != null)) mark("progress");
        else {
          let ok = !want || want === got || (want === "opening" && got === "open") || (want === "closing" && got === "closed");
          if (ok && snap.shade.pos != null && !optimisticNumsClose(shade.pos, snap.shade.pos, 2)) ok = false;
          if (!ok) mark("miss");
        }
      }
    }
    if (snap.fan) {
      const fan = ceilingFans.find((f) => f.i === id);
      if (!fan) mark("miss");
      else if (snap.fan.s != null && !!fan.s !== !!snap.fan.s) mark("miss");
      else if (snap.fan.sp != null && String(fan.sp || "").toLowerCase() !== String(snap.fan.sp).toLowerCase()) mark("miss");
    }
    if (snap.valve) {
      const valve = valves.find((v) => v.i === id);
      if (!valve) mark("miss");
      else {
        const want = String(snap.valve.st || "");
        const got = String(valve.st || "");
        if ((want === "open" || want === "opening") && got === "opening") mark("progress");
        else if ((want === "closed" || want === "closing") && got === "closing") mark("progress");
        else if (got !== want) mark("miss");
      }
    }
    if (snap.music) {
      const dev = music.find((m) => m.i === id);
      if (!dev) mark("miss");
      else if (snap.music.st != null && dev.st !== snap.music.st) mark("miss");
      else if (snap.music.v != null && !optimisticNumsClose(dev.v, snap.music.v, 2)) mark("miss");
    }
    if (snap.sp) {
      const t = thermostats.find((x) => x.i === id);
      if (!t) mark("miss");
      else if (snap.sp.hsp != null && Number(t.hsp) !== Number(snap.sp.hsp)) mark("miss");
      else if (snap.sp.csp != null && Number(t.csp) !== Number(snap.sp.csp)) mark("miss");
    }
    if (snap.mode || snap.session) {
      const t = thermostats.find((x) => x.i === id);
      const want = String((snap.mode && snap.mode.mode) || snap.session?.mode || "").toLowerCase();
      if (!t || String(t.tm || "").toLowerCase() !== want) mark("miss");
    }
    if (snap.fanMode) {
      const t = thermostats.find((x) => x.i === id);
      const want = String(snap.fanMode.mode || "").toLowerCase();
      if (!t || String(t.fm || "").toLowerCase() !== want) mark("miss");
      else if (t.hasCfs && String(t.cfs || "").toLowerCase() !== want) mark("miss");
    }
    if (snap.vane) {
      const t = thermostats.find((x) => x.i === id);
      if (!t || String(t.vp || "").toLowerCase() !== String(snap.vane.position || "").toLowerCase()) mark("miss");
    }
    if (snap.eco) {
      const t = thermostats.find((x) => x.i === id);
      const want = String(snap.eco.mode || "").trim().toUpperCase();
      const got = String(t?.eco || "").trim().toUpperCase();
      if (!t || got !== want) mark("miss");
    }
    if (miss) return "miss";
    if (progress) return "progress";
    return "ok";
  }

  function finishTravelOptimistic(id, snap) {
    if (snap.lock) {
      const cur = locks.find((l) => l.i === id);
      if (cur && (String(cur.st) === "locking" || String(cur.st) === "unlocking")) {
        cur.lk = snap.lock.lk ? 1 : 0;
        cur.st = snap.lock.lk ? "locked" : "unlocked";
      }
    }
    if (snap.garage) {
      const cur = garageDoors.find((g) => g.i === id);
      if (cur && (cur.st === "opening" || cur.st === "closing")) {
        cur.st = cur.st === "opening" ? "open" : "closed";
      }
    }
  }

  function repaintOptimisticViews(id) {
    updateStates();
    const n = Number(id);
    let cat = "";
    try { cat = currentCategory(); } catch { cat = ""; }
    if (locks.some((l) => l.i === n) || garageDoors.some((g) => g.i === n)) {
      if (cat === "locks") renderLocksPopup();
      else if (cat === "favorites") postCall("refreshFavoritesPopup");
    }
    if (windowShades.some((s) => s.i === n)) {
      refreshShadeViews();
      if (shadeMasterPopup?.classList.contains("open")) postCall("updateShadeMasterBody");
    }
    if (ceilingFans.some((f) => f.i === n)) {
      const fan = ceilingFans.find((f) => f.i === n);
      if (fan) updateFanTile(fan);
      if (cat === "fans") postCall("refreshFansPopup");
      else if (cat === "favorites") postCall("refreshFavoritesPopup");
    }
    if (valves.some((v) => v.i === n)) {
      if (cat === "sensors") postCall("refreshSensorsPopup");
      else if (cat === "favorites") postCall("refreshFavoritesPopup");
    }
    if (music.some((m) => m.i === n)) {
      if (cat === "music") postCall("renderMusicPopup");
      else if (cat === "favorites") postCall("refreshFavoritesPopup");
    }
    if (thermostats.some((t) => t.i === n)) {
      postCall("renderTstatDial");
      updateClimateWidgets();
      postCall("refreshOpenTstatQuickPopups");
    }
  }

  async function settleOptimisticDevice(id, gen) {
    const slot = optimisticSettle.get(id);
    if (!slot) return;
    const expect = gen == null ? slot.gen : gen;
    if (slot.gen !== expect) return;
    if (slot.inflight) return slot.inflight;
    const job = runSettleOptimistic(id, expect);
    slot.inflight = job;
    try {
      await job;
    } finally {
      if (slot.inflight === job) slot.inflight = null;
    }
  }

  async function runSettleOptimistic(id, expect) {
    const snap = captureOptimistic(id);
    if (!snap) return;
    extendOptimisticHold(id);
    let data = null;
    try {
      data = await refreshDevice(id, {
        refresh: deviceReportsSlow(id) ? false : undefined,
        forceHub: true,
      });
    } catch (e) {
      if (e?.code === "auth_required") {
        reopenOptimisticHold(id);
        return;
      }
      data = null;
    }
    if (optimisticSettle.get(id)?.gen !== expect) return;
    if (!data) {
      restoreOptimisticSnapshot(id, snap);
      dropOptimisticHolds(id, snap);
      repaintOptimisticViews(id);
      flashCommandMiss();
      return;
    }
    const result = judgeOptimisticHold(id, snap);
    if (result === "progress") finishTravelOptimistic(id, snap);
    dropOptimisticHolds(id, snap);
    repaintOptimisticViews(id);
    if (result === "miss") flashCommandMiss();
  }

  async function refreshDevice(id, opts) {
    const skipRefresh = !!(opts && opts.refresh === false);
    const forceHub = !!(opts && opts.forceHub);
    try {
      const d = await getJson("device?id=" + id + (skipRefresh ? "&refresh=0" : ""));
      if (!d || d.i == null) return null;
      const numId = Number(d.i);

      const shade = windowShades.find(x => x.i === numId);
      if (shade && (d.st != null || d.pos != null)) {
        if (d.st != null) shade.st = d.st;
        if (d.pos != null) shade.pos = d.pos;
        const opt = shadeOptimistic.get(numId);
        if (!forceHub && opt && shadeOptimisticSatisfied(opt, shade)) clearShadeOptimistic(numId);
        refreshShadeViews();
      }

      const rec = devMap.get(numId) || favDevMap.get(numId);
      if (rec && !rec.isOutlet) {
        const dev = devices.find((x) => x.i === numId);
        if (dev) {
          if (d.s != null) dev.s = d.s ? 1 : 0;
          if (rec.isDim && d.l != null) dev.l = d.l;
          if (rec.data.ct && d.k != null) dev.k = d.k;
          if (rec.data.rgb && d.h != null) dev.h = d.h;
          if (rec.data.rgb && d.sat != null) dev.sat = d.sat;
        }
        const opt = switchOptimistic.get(numId);
        if (!forceHub && opt && !!dev?.s === !!opt.s) clearSwitchOptimistic(numId);
        updateStates();
        return d;
      }
      const out = outlets.find((x) => x.i === numId);
      if (out && d.s != null) {
        out.s = d.s ? 1 : 0;
        const opt = switchOptimistic.get(numId);
        if (!forceHub && opt && !!out.s === !!opt.s) clearSwitchOptimistic(numId);
        updateStates();
        return d;
      }
      const bare = devices.find((x) => x.i === numId);
      if (bare && (d.s != null || d.l != null)) {
        if (d.s != null) bare.s = d.s ? 1 : 0;
        if (d.l != null) bare.l = d.l;
      }
      // thermostat reconcile
      const t = thermostats.find(x => x.i === Number(d.i));
      if (t) {
        const modeLocked = !forceHub && tstatModeLocked(t.i);
        if (d.tm != null && !modeLocked) t.tm = d.tm;
        if (d.os != null && !modeLocked) t.os = d.os;
        if (forceHub) {
          if (d.hsp != null) t.hsp = Number(d.hsp);
          if (d.csp != null) t.csp = Number(d.csp);
        } else {
          applyTstatSetpoints(t, { hsp: d.hsp, csp: d.csp });
        }
        if (d.temp != null) t.temp = Number(d.temp);
        if (d.hasFm != null) t.hasFm = d.hasFm;
        if (d.fm != null && (forceHub || !tstatFanModeLocked(t.i))) {
          t.fm = d.fm;
          if (t.hasCfs) t.cfs = d.fm;
        }
        if (d.hasFs != null) t.hasFs = d.hasFs;
        if (d.fs != null) t.fs = d.fs;
        if (d.hasCm != null) t.hasCm = d.hasCm;
        if (d.hasCfs != null) t.hasCfs = d.hasCfs;
        if (d.cfs != null && (forceHub || !tstatFanModeLocked(t.i))) {
          t.cfs = d.cfs;
          t.fm = d.cfs;
        }
        if (d.hasVp != null) t.hasVp = d.hasVp;
        if (d.vp != null && (forceHub || !tstatVaneLocked(t.i))) t.vp = d.vp;
        if (d.vpLev != null) t.vpLev = d.vpLev;
        if (d.hasEco != null) t.hasEco = d.hasEco;
        if (Object.prototype.hasOwnProperty.call(d, "eco") && (forceHub || !tstatEcoLocked(t.i))) t.eco = d.eco;
        if (d.ehsp != null) t.ehsp = Number(d.ehsp);
        if (d.ecsp != null) t.ecsp = Number(d.ecsp);
        updateClimateWidgets();
        updateRoomMeta();
        refreshOpenTstatQuickPopups();
        return d;
      }
      const s = tempSensors.find(x => x.i === Number(d.i));
      const sen = sensors.find(x => x.i === Number(d.i));
      const lock = locks.find(x => x.i === Number(d.i));
      const garage = garageDoors.find(x => x.i === Number(d.i));
      const fan = ceilingFans.find(x => x.i === Number(d.i));
      const valve = valves.find(x => x.i === Number(d.i));
      const mp = music.find(x => x.i === Number(d.i));
      const hasControlRole = !!(lock || garage || shade || fan || valve || mp);
      if (s && sen && !hasControlRole) {
        syncDualSensorSources(s, sen, d);
        updateClimateWidgets();
        updateRoomMeta();
        refreshSensorViews();
        return d;
      }
      if (s && !sen && !hasControlRole) {
        applyTempSensorPayload(s, d);
        updateClimateWidgets();
        updateRoomMeta();
        refreshSensorViews();
        return d;
      }
      if (sen && !hasControlRole) {
        applySensorPayload(sen, d);
        refreshSensorViews();
        return d;
      }
      if (lock) {
        if (d.lk != null) lock.lk = d.lk ? 1 : 0;
        if (d.st != null) lock.st = d.st;
        const opt = lockOptimistic.get(Number(d.i));
        if (!forceHub && opt && lockOptimisticSatisfied(opt, lock)) clearLockOptimistic(Number(d.i));
        if (currentCategory() === "locks") renderLocksPopup();
        else if (currentCategory() === "favorites") postCall("refreshFavoritesPopup");
        return d;
      }
      if (garage) {
        if (d.st != null) garage.st = d.st;
        const opt = garageOptimistic.get(Number(d.i));
        if (!forceHub && opt && garageOptimisticSatisfied(opt, garage)) clearGarageOptimistic(Number(d.i));
        if (currentCategory() === "locks") renderLocksPopup();
        else if (currentCategory() === "favorites") postCall("refreshFavoritesPopup");
        return d;
      }
      if (shade && (d.st != null || d.pos != null)) return d;
      if (fan) {
        if (d.s != null) fan.s = d.s ? 1 : 0;
        if (d.sp != null) fan.sp = d.sp;
        const opt = fanOptimistic.get(Number(d.i));
        if (!forceHub && opt) {
          let matched = true;
          if (opt.s != null && !!fan.s !== !!opt.s) matched = false;
          if (opt.sp != null && String(fan.sp || "").toLowerCase() !== String(opt.sp).toLowerCase()) matched = false;
          if (matched) clearFanOptimistic(Number(d.i));
        }
        updateFanTile(fan);
        if (currentCategory() === "favorites") postCall("refreshFavoritesPopup");
        return d;
      }
      if (valve) {
        if (d.st != null) valve.st = d.st;
        const opt = valveOptimistic.get(Number(d.i));
        if (!forceHub && opt?.st != null && valve.st === opt.st) clearValveOptimistic(Number(d.i));
        if (currentCategory() === "sensors") refreshSensorsPopup();
        else if (currentCategory() === "favorites") postCall("refreshFavoritesPopup");
        return d;
      }
      if (mp) {
        if (d.st != null) mp.st = d.st;
        if (d.v != null) mp.v = d.v;
        if (d.tr != null) mp.tr = d.tr;
        if (d.m != null) mp.m = d.m;
        if (d.f != null) mp.f = d.f;
        const mopt = musicOptimistic.get(Number(d.i));
        if (!forceHub && mopt && (mopt.st == null || mp.st === mopt.st) && (mopt.v == null || mp.v === mopt.v)) {
          clearMusicOptimistic(Number(d.i));
        }
        if (currentCategory() === "music") renderMusicPopup();
        else if (currentCategory() === "favorites") postCall("refreshFavoritesPopup");
        return d;
      }
      return d;
    } catch (e) {
      if (e?.code === "auth_required") throw e;
      return null;
    }
  }

  function reconcileLock(id) {
    setTimeout(() => refreshDevice(id), 7000);
  }

  function reconcileShade(id) {
    setTimeout(() => refreshDevice(id), 700);
    setTimeout(() => refreshDevice(id), 2200);
  }

  function reconcileFan(id) {
    setTimeout(() => refreshDevice(id), 700);
    setTimeout(() => refreshDevice(id), 2200);
  }

  function reconcileMusic(id) {
    setTimeout(() => refreshDevice(id), 700);
    setTimeout(() => refreshDevice(id), 2200);
  }

  async function sendMusicCmd(id, cmd, val) {
    const dev = music.find(m => m.i === id);
    if (!dev) return;
    const ctrl = musicControls(dev);
    if (cmd === "play" && !ctrl.play) return;
    if (cmd === "pause" && !ctrl.pause) return;
    if (cmd === "stop" && !ctrl.stop) return;
    if (cmd === "previousTrack" && !ctrl.prev) return;
    if (cmd === "nextTrack" && !ctrl.next) return;
    if (cmd === "setVolume" && !ctrl.volume) return;
    if ((cmd === "mute" || cmd === "unmute") && !ctrl.mute) return;
    hapticTap();
    let patch = {};
    if (cmd === "play") patch = { st: "playing" };
    else if (cmd === "pause") patch = { st: "paused" };
    else if (cmd === "stop") patch = { st: "stopped" };
    else if (cmd === "setVolume") patch = { v: Math.max(0, Math.min(100, Number(val))) };
    if (patch.st != null || patch.v != null) {
      setMusicOptimistic(id, patch);
      if (currentCategory() === "music") renderMusicPopup();
      else if (currentCategory() === "favorites") postCall("refreshFavoritesPopup");
    }
    const result = await sendCmd(id, cmd, val);
    if (!result.ok) {
      reconcileMusic(id);
      if (currentCategory() === "music") renderMusicPopup();
      else if (currentCategory() === "favorites") postCall("refreshFavoritesPopup");
    } else {
      reconcileMusic(id);
    }
  }

  function broadcastMusic(cmd) {
    if (!music.length) return;
    hapticTap();
    for (const dev of music) {
      const ctrl = musicControls(dev);
      if (cmd === "play" && !ctrl.play) continue;
      if (cmd === "pause" && !ctrl.pause) continue;
      if (cmd === "stop" && !ctrl.stop) continue;
      sendMusicCmd(dev.i, cmd);
    }
  }

  async function broadcastMusicVolume(delta) {
    const capable = music.filter((d) => musicControls(d).volume);
    if (!capable.length) return;
    hapticTap();
    for (const dev of capable) {
      const base = effectiveMusicVolume(dev) ?? 0;
      const next = Math.max(0, Math.min(100, base + delta));
      setMusicOptimistic(dev.i, { v: next });
      sendCmd(dev.i, "setVolume", next).then((result) => {
        if (!result.ok) reconcileMusic(dev.i);
        else reconcileMusic(dev.i);
        if (currentCategory() === "music") renderMusicPopup();
        else if (currentCategory() === "favorites") postCall("refreshFavoritesPopup");
      });
    }
    if (currentCategory() === "music") renderMusicPopup();
    else if (currentCategory() === "favorites") postCall("refreshFavoritesPopup");
  }

  function reconcileGarage(id) {
    setTimeout(() => refreshDevice(id), 700);
    setTimeout(() => refreshDevice(id), 2200);
    setTimeout(() => refreshDevice(id), 8000);
    setTimeout(() => refreshDevice(id), 14000);
  }

  async function sendGarageCmd(id, cmd, pin) {
    const door = garageDoors.find((g) => g.i === id);
    if (!door) return { ok: false };
    hapticTap();
    const patch = cmd === "open" ? { st: "opening" } : cmd === "close" ? { st: "closing" } : null;
    if (patch) {
      setGarageOptimistic(id, patch);
      if (currentCategory() === "locks") renderLocksPopup();
      else if (currentCategory() === "favorites") postCall("refreshFavoritesPopup");
    }
    const result = await sendCmd(id, cmd, null, pin);
    if (!result.ok) {
      reconcileGarage(id);
      if (currentCategory() === "locks") renderLocksPopup();
      else if (currentCategory() === "favorites") postCall("refreshFavoritesPopup");
    } else {
      reconcileGarage(id);
    }
    return result;
  }

  async function sendLockCmd(id, cmd, pin) {
    const lock = locks.find(l => l.i === id);
    if (!lock) return { ok: false };
    const lk = cmd === "lock" ? 1 : 0;
    const st = cmd === "lock" ? "locking" : "unlocking";
    hapticTap();
    setLockOptimistic(id, lk, st);
    if (currentCategory() === "locks") renderLocksPopup();
    else if (currentCategory() === "favorites") postCall("refreshFavoritesPopup");
    const result = await sendCmd(id, cmd, null, pin);
    if (!result.ok) {
      reconcileLock(id);
      if (currentCategory() === "locks") renderLocksPopup();
      else if (currentCategory() === "favorites") postCall("refreshFavoritesPopup");
    } else {
      reconcileLock(id);
    }
    return result;
  }

  async function sendShadeCmd(id, cmd, val, opts) {
    const quiet = opts?.quiet;
    const skipOptimistic = opts?.skipOptimistic;
    const shade = windowShades.find(s => s.i === id);
    if (!shade) return { ok: false };
    if (!quiet) hapticTap();
    if (!skipOptimistic) {
      let patch = {};
      if (cmd === "open") patch = { st: "opening" };
      else if (cmd === "close") patch = { st: "closing" };
      else if (cmd === "setPosition") patch = { pos: Math.max(0, Math.min(100, Number(val))) };
      if (patch.st != null || patch.pos != null) {
        setShadeOptimistic(id, patch);
        if (!quiet) {
          if (currentCategory() === "blinds") refreshBlindsPopup();
          else if (currentCategory() === "favorites") postCall("refreshFavoritesPopup");
        }
      }
    }
    const result = await sendCmd(id, cmd, val);
    if (!result.ok) {
      reconcileShade(id);
      if (!quiet) {
        if (currentCategory() === "blinds") refreshBlindsPopup();
        else if (currentCategory() === "favorites") postCall("refreshFavoritesPopup");
      }
      if (shadeMasterPopup?.classList.contains("open")) postCall("updateShadeMasterBody");
    } else {
      reconcileShade(id);
    }
    return result;
  }

  async function sendFanCmd(id, cmd, val) {
    const fan = ceilingFans.find((f) => f.i === id);
    if (!fan) return { ok: false };
    hapticTap();
    let patch = null;
    if (cmd === "on") patch = { s: 1 };
    else if (cmd === "off") patch = { s: 0, sp: "off" };
    else if (cmd === "setSpeed") {
      const sp = String(val || "").trim();
      const spLower = sp.toLowerCase();
      patch = { sp: spLower, s: spLower === "off" ? 0 : 1 };
    }
    if (patch) {
      setFanOptimistic(id, patch);
      updateFanTile(fan);
      if (currentCategory() === "favorites") postCall("refreshFavoritesPopup");
    }
    const result = await sendCmd(id, cmd, val);
    if (!result.ok) {
      reconcileFan(id);
      updateFanTile(fan);
      if (currentCategory() === "favorites") postCall("refreshFavoritesPopup");
    } else {
      reconcileFan(id);
    }
    return result;
  }

  function fanMasterTargetIds() {
    if (!fanMasterSession) return [];
    return fanMasterSession.ids || [];
  }

  function shadeMasterTargetIds() {
    if (!shadeMasterSession) return [];
    return shadeMasterSession.ids || [];
  }

  function broadcastFanPower() {
    const ids = fanMasterTargetIds();
    if (!ids.length) return;
    const fans = ids.map((id) => ceilingFans.find((f) => f.i === id)).filter(Boolean);
    if (!fans.length) return;
    const anyOn = fans.some((f) => effectiveFanOn(f));
    const cmd = anyOn ? "off" : "on";
    for (const fan of fans) sendFanCmd(fan.i, cmd);
    if (currentCategory() === "fans") refreshFansPopup();
    else if (currentCategory() === "favorites") postCall("refreshFavoritesPopup");
    if (fanMasterPopup?.classList.contains("open")) postCall("renderFanMasterBody");
  }

  function broadcastFanSpeed(speed) {
    const ids = fanMasterTargetIds();
    if (!ids.length) return;
    const sp = String(speed || "").toLowerCase();
    for (const id of ids) {
      const fan = ceilingFans.find((f) => f.i === id);
      if (!fan) continue;
      if (sp === "off") sendFanCmd(fan.i, "off");
      else if (ceilingFanSupportsSpeed(fan, sp)) sendFanCmd(fan.i, "setSpeed", sp);
    }
    if (currentCategory() === "fans") refreshFansPopup();
    else if (currentCategory() === "favorites") postCall("refreshFavoritesPopup");
    if (fanMasterPopup?.classList.contains("open")) postCall("renderFanMasterBody");
  }

  function broadcastShadeCmd(cmd, val, opts) {
    const ids = shadeMasterTargetIds();
    if (!ids.length) return;
    const quiet = opts?.quiet;
    const skipMasterUpdate = opts?.skipMasterUpdate;
    if (!quiet) hapticTap();

    const shades = [];
    for (const id of ids) {
      const shade = windowShades.find((s) => s.i === id);
      if (!shade) continue;
      if (cmd === "setPosition" && !shadeHasPosition(shade)) continue;
      if (cmd === "stop" && !shadeHasStop(shade)) continue;
      shades.push(shade);
    }
    if (!shades.length) return;

    // Bulk Open/Close jump to the settled end-state so the master popup gets
    // immediate active/slider feedback (individual tiles still use opening/closing).
    for (const shade of shades) {
      let patch = {};
      if (cmd === "open") patch = { st: "open", pos: shadeHasPosition(shade) ? 100 : undefined };
      else if (cmd === "close") patch = { st: "closed", pos: shadeHasPosition(shade) ? 0 : undefined };
      else if (cmd === "setPosition") patch = { pos: Math.max(0, Math.min(100, Number(val))) };
      if (patch.st != null || patch.pos != null) setShadeOptimistic(shade.i, patch);
    }

    for (const shade of shades) {
      sendShadeCmd(shade.i, cmd, val, { quiet: true, skipOptimistic: true });
    }

    if (!skipMasterUpdate && shadeMasterPopup?.classList.contains("open")) {
      postCall("updateShadeMasterBody");
    }
    if (!quiet) {
      if (currentCategory() === "blinds") refreshBlindsPopup();
      else if (currentCategory() === "favorites") postCall("refreshFavoritesPopup");
    }
  }

  function applySwitchCmdOptimistic(dev, cmd) {
    const id = dev.i;
    if (cmd === "on") {
      setSwitchOptimistic(id, 1, dev.d ? null : undefined);
    } else {
      setSwitchOptimistic(id, 0, dev.d ? 0 : undefined);
      if (dev.d) setLevelOptimistic(id, 0);
    }
  }

  function roomAll(rid, cmd) {
    hapticTap();
    const devs = devicesByRoom.get(rid) || [];
    if (!devs.length) return;
    const hasDimmer = devs.some(d => d.d);
    const ids = devs.map((d) => d.i);
    for (const dev of devs) applySwitchCmdOptimistic(dev, cmd);
    updateStates();
    void bulkLightsApi(cmd, "room", rid).then((ok) => {
      if (ok) return;
      for (const id of ids) abandonOptimistic(id);
    });
    if (cmd === "on" && hasDimmer) setTimeout(refresh, 900); // reconcile restored levels
  }

  function allLights(cmd) {
    if (!devices.length) return;
    const hasDimmer = devices.some(d => d.d);
    const ids = devices.map((d) => d.i);
    for (const dev of devices) applySwitchCmdOptimistic(dev, cmd);
    updateStates();
    void bulkLightsApi(cmd, "house").then((ok) => {
      if (ok) return;
      for (const id of ids) abandonOptimistic(id);
    });
    if (cmd === "on" && hasDimmer) setTimeout(refresh, 900);
  }

  function ensureQuickPopup() {
    if (quickPopup) {
      syncQuickPopupRef(quickPopup);
      return quickPopup;
    }
    const el = ce("div", "quick-popup");
    syncQuickPopupRef(el);
    el.hidden = true;
    el.setAttribute("role", "dialog");
    el.setAttribute("aria-modal", "true");
    const panel = ce("div", "quick-panel");
    const head = ce("div", "quick-head");
    const title = ce("h2", "quick-title");
    const close = ce("button", "quick-close");
    close.type = "button";
    close.setAttribute("aria-label", "Close");
    close.textContent = "\u00d7";
    const body = ce("div", "quick-body");
    head.appendChild(title);
    head.appendChild(close);
    panel.appendChild(head);
    panel.appendChild(body);
    el.appendChild(panel);
    appendPopup(el);

    bindPopupDismiss(el, panel, close, closeQuickPopup);
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && el.classList.contains("open")) closeQuickPopup();
    });

    el._title = title;
    el._body = body;
    return el;
  }

  const WIDE_POPUP_TYPES = new Set(["favorites", "sensors", "thermostats", "blinds", "fans", "outlets", "scheduling", "synagogue"]);
  const HUB_MODE_POPUP_TYPE = "hub-mode";

  function syncQuickPopupWidth(popup, type) {
    popup.classList.toggle("quick-popup-wide", WIDE_POPUP_TYPES.has(type) && !inTabView());
    popup.classList.toggle("quick-popup-hub-mode", type === HUB_MODE_POPUP_TYPE);
  }

  function syncQuickPopupWidthForOpen(popup) {
    const type = inTabView() ? activeTab : quickPopupOpenType;
    if (type) syncQuickPopupWidth(popup, type);
  }

  function updateFavoriteGarageRow(door) {
    const rec = favGarageMap.get(door.i);
    if (!rec) return;
    rec.meta.textContent = roomLabel(door.r) + " · " + garageStatusLabel(door);
    const isOpen = garageIsOpen(door);
    rec.closeBtn.classList.toggle("active", !isOpen);
    rec.openBtn.classList.toggle("active", isOpen);
  }

  function makeGarageRow(door, context) {
    const inFav = context === "favorites";
    const row = ce("div", "quick-lock-row");
    row.dataset.name = String(door.n || "").toLowerCase();
    const head = ce("div", "quick-fav-row-head");
    const info = ce("div", "quick-lock-info");
    const name = ce("span", "quick-fav-name");
    name.textContent = door.n || ("Garage " + door.i);
    const meta = ce("span", "quick-fav-meta");
    meta.textContent = roomLabel(door.r) + " · " + garageStatusLabel(door);
    info.appendChild(name);
    info.appendChild(meta);
    head.appendChild(info);
    const fav = ce("button", "tile-fav");
    fav.type = "button";
    attachFavButton(fav, door.i);
    head.appendChild(fav);
    row.appendChild(head);

    const actions = ce("div", "quick-lock-actions");
    const closeBtn = ce("button", "quick-lock-btn");
    closeBtn.type = "button";
    closeBtn.innerHTML = SHADE_CLOSE_SVG + '<span class="quick-lock-btn-label">Close</span>';
    const openBtn = ce("button", "quick-lock-btn");
    openBtn.type = "button";
    openBtn.innerHTML = SHADE_OPEN_SVG + '<span class="quick-lock-btn-label">Open</span>';
    const isOpen = garageIsOpen(door);
    if (!isOpen) closeBtn.classList.add("active");
    else openBtn.classList.add("active");
    closeBtn.addEventListener("click", () => {
      // Resolve current door — favorites rows outlive replaceList()/poll object identity.
      const cur = garageDoors.find((g) => g.i === door.i) || door;
      const st = effectiveGarageState(cur);
      // Allow reverse while opening; only skip if already closed/closing.
      if (st === "closed" || st === "closing") return;
      sendGarageCmd(door.i, "close");
    });
    openBtn.addEventListener("click", () => {
      const cur = garageDoors.find((g) => g.i === door.i) || door;
      const st = effectiveGarageState(cur);
      // Allow reverse while closing; only skip if already open/opening.
      if (st === "open" || st === "opening") return;
      if (unlockPinRequired) promptGarageOpenPin(door.i, door.n);
      else sendGarageCmd(door.i, "open");
    });
    actions.appendChild(closeBtn);
    actions.appendChild(openBtn);
    row.appendChild(actions);

    if (inFav) {
      favGarageMap.set(door.i, { el: row, meta, closeBtn, openBtn, favBtn: fav, i: door.i });
    }
    return row;
  }

  function lockFavoriteMetaText(lock, row) {
    const compact = row?.classList.contains("fav-size-compact")
      || resolveFavoriteSize({ type: "lock", dev: lock }) === "compact";
    if (compact) return lockStatusLabel(lock);
    return roomLabel(lock.r) + " · " + lockStatusLabel(lock);
  }

  function toggleLockFavorite(lock) {
    const cur = locks.find((l) => l.i === lock.i) || lock;
    if (lockIsMoving(cur)) return;
    if (effectiveLock(cur)) {
      if (unlockPinRequired) promptUnlockPin(cur.i, cur.n);
      else sendLockCmd(cur.i, "unlock");
    } else {
      sendLockCmd(cur.i, "lock");
    }
  }

  // Compact favorites: whole-tile tap toggles lock/unlock (ignores scroll / fav star).
  function attachLockTap(row, lock) {
    const TAP_MOVE = 10;
    const TAP_MAX_MS = 500;
    let downX = 0, downY = 0, downT = 0, active = false;

    row.addEventListener("pointerdown", (e) => {
      if (e.button != null && e.button !== 0) return;
      if (!row.classList.contains("fav-size-compact")) return;
      if (e.target.closest(".tile-fav")) return;
      if (e.target.closest(".quick-lock-btn")) return;
      active = true;
      downX = e.clientX; downY = e.clientY; downT = Date.now();
    }, { passive: true });

    row.addEventListener("pointerup", (e) => {
      if (!active) return;
      active = false;
      if (!row.classList.contains("fav-size-compact")) return;
      if (e.target.closest(".tile-fav")) return;
      if (e.target.closest(".quick-lock-btn")) return;
      const dx = Math.abs(e.clientX - downX);
      const dy = Math.abs(e.clientY - downY);
      if (dx > TAP_MOVE || dy > TAP_MOVE) return;
      if (Date.now() - downT > TAP_MAX_MS) return;
      toggleLockFavorite(lock);
    }, { passive: true });

    row.addEventListener("pointercancel", () => { active = false; }, { passive: true });
  }

  function makeLockRow(lock, context) {
    const inFav = context === "favorites";
    const row = ce("div", "quick-lock-row");
    row.dataset.name = String(lock.n || "").toLowerCase();
    const head = ce("div", "quick-fav-row-head");
    const info = ce("div", "quick-lock-info");
    const name = ce("span", "quick-fav-name");
    name.textContent = lock.n || ("Lock " + lock.i);
    const meta = ce("span", "quick-fav-meta");
    meta.textContent = inFav
      ? lockFavoriteMetaText(lock)
      : (roomLabel(lock.r) + " · " + lockStatusLabel(lock));
    info.appendChild(name);
    info.appendChild(meta);
    head.appendChild(info);
    const fav = ce("button", "tile-fav");
    fav.type = "button";
    attachFavButton(fav, lock.i);
    head.appendChild(fav);
    row.appendChild(head);

    let art = null;
    if (inFav) {
      art = ce("div", "quick-lock-art");
      art.innerHTML = effectiveLock(lock) ? LOCK_CLOSED_SVG : LOCK_OPEN_SVG;
      art.setAttribute("aria-hidden", "true");
      row.appendChild(art);
    }

    const actions = ce("div", "quick-lock-actions");
    const lockBtn = ce("button", "quick-lock-btn");
    lockBtn.type = "button";
    lockBtn.innerHTML = LOCK_BTN_SVG + '<span class="quick-lock-btn-label">Lock</span>';
    const unlockBtn = ce("button", "quick-lock-btn");
    unlockBtn.type = "button";
    unlockBtn.innerHTML = UNLOCK_BTN_SVG + '<span class="quick-lock-btn-label">Unlock</span>';
    const isLocked = effectiveLock(lock);
    if (isLocked) lockBtn.classList.add("active");
    else unlockBtn.classList.add("active");
    lockBtn.addEventListener("click", () => {
      const cur = locks.find((l) => l.i === lock.i) || lock;
      if (lockIsMoving(cur) || effectiveLock(cur)) return;
      sendLockCmd(cur.i, "lock");
    });
    unlockBtn.addEventListener("click", () => {
      const cur = locks.find((l) => l.i === lock.i) || lock;
      if (lockIsMoving(cur) || !effectiveLock(cur)) return;
      if (unlockPinRequired) promptUnlockPin(cur.i, cur.n);
      else sendLockCmd(cur.i, "unlock");
    });
    actions.appendChild(lockBtn);
    actions.appendChild(unlockBtn);
    row.appendChild(actions);

    if (inFav) {
      const locked = effectiveLock(lock);
      row.classList.toggle("is-locked", locked);
      row.classList.toggle("is-unlocked", !locked);
      row.setAttribute("aria-pressed", locked ? "true" : "false");
      attachLockTap(row, lock);
      favLockMap.set(lock.i, { el: row, meta, art, lockBtn, unlockBtn, favBtn: fav });
    }
    return row;
  }

  function updateFavoriteLockRow(lock) {
    const rec = favLockMap.get(lock.i);
    if (!rec) return;
    rec.meta.textContent = lockFavoriteMetaText(lock, rec.el);
    const isLocked = effectiveLock(lock);
    rec.el.classList.toggle("is-locked", isLocked);
    rec.el.classList.toggle("is-unlocked", !isLocked);
    rec.el.setAttribute("aria-pressed", isLocked ? "true" : "false");
    if (rec.art) rec.art.innerHTML = isLocked ? LOCK_CLOSED_SVG : LOCK_OPEN_SVG;
    rec.lockBtn.classList.toggle("active", isLocked);
    rec.unlockBtn.classList.toggle("active", !isLocked);
  }

  function renderLocksPopup() {
    const popup = ensureQuickPopup();
    syncQuickPopupWidthForOpen(popup);
    const body = popup._body;
    body.className = "quick-body quick-body-locks";
    body.innerHTML = "";
    if (!locks.length && !garageDoors.length) {
      body.textContent = "No locks or garage doors selected — add them in the Hubitat app settings";
      return;
    }
    if (unlockPinEnabled && !unlockPinRequired) {
      const hint = ce("p", "quick-lock-pin-hint");
      hint.textContent = "Set unlock PIN in Hubitat app settings";
      body.appendChild(hint);
    }
    const entries = [];
    for (const lock of locks) entries.push({ kind: "lock", dev: lock });
    for (const door of garageDoors) entries.push({ kind: "garage", dev: door });
    entries.sort((a, b) => compareByRoomThenFullName(a.dev, b.dev));
    const list = ce("div", "quick-list");
    for (const entry of entries) {
      if (entry.kind === "lock") list.appendChild(makeLockRow(entry.dev, "popup"));
      else list.appendChild(makeGarageRow(entry.dev, "popup"));
    }
    body.appendChild(list);
  }

  function entryNeedsControlledFavoriteSize(entry) {
    if (["thermostat", "lock", "shade", "fan", "music"].includes(entry.type)) return true;
    return entry.type === "sensor" && entry.dev?.t === "valve";
  }

  // Semantic size profiles: persisted preset strings stay stable; UI shows names.
  const FAVORITE_SIZE_LABELS = {
    compact: { short: "Compact", long: "Compact" },
    standard: { short: "Standard", long: "Standard" },
    wide: { short: "Wide", long: "Wide" },
    square: { short: "Square", long: "Square" },
    portrait: { short: "Portrait", long: "Portrait" },
    full: { short: "Full row", long: "Full row" },
    tall: { short: "Tall", long: "Tall" },
    large: { short: "Large", long: "Large" },
    viewport: { short: "Fill screen", long: "Fill screen" },
  };
  // Legacy hub values for controlled tiles map to square.
  const CONTROLLED_FAVORITE_SIZE_ALIASES = {
    wide: "square",
    standard: "square",
    compact: "square",
  };
  const CONTROLLED_FAVORITE_SIZE_PROFILE = {
    default: "square",
    allowed: ["square", "full", "tall"],
  };
  const EMBED_FAVORITE_SIZE_PROFILE = {
    default: "tall",
    allowed: ["compact", "standard", "wide", "square", "portrait", "full", "tall", "large", "viewport"],
  };
  const HTML_FAVORITE_SIZE_PROFILE = {
    default: "tall",
    allowed: ["compact", "standard", "wide", "square", "portrait", "full", "tall", "large", "viewport"],
  };
  const TIME_FAVORITE_SIZE_PROFILE = {
    default: "square",
    allowed: ["compact", "standard", "square", "wide", "tall", "large"],
  };
  const NOTIFICATION_FAVORITE_SIZE_PROFILE = {
    default: "tall",
    allowed: ["compact", "standard", "square", "wide", "tall", "large", "full", "viewport"],
  };

  function favoriteSizeProfile(entry) {
    if (entry?.type === "embed") return EMBED_FAVORITE_SIZE_PROFILE;
    if (entry?.type === "html") return HTML_FAVORITE_SIZE_PROFILE;
    if (entry?.type === "time") return TIME_FAVORITE_SIZE_PROFILE;
    if (entry?.type === "notifications") return NOTIFICATION_FAVORITE_SIZE_PROFILE;
    // Locks keep square/full/tall plus compact toggle tiles (legacy wide/standard → square).
    if (entry?.type === "lock") return { default: "square", allowed: ["compact", "square", "full", "tall"] };
    // Thermostats keep square/full/tall plus compact readout tiles.
    if (entry?.type === "thermostat") return { default: "square", allowed: ["compact", "square", "full", "tall"] };
    if (entryNeedsControlledFavoriteSize(entry)) return CONTROLLED_FAVORITE_SIZE_PROFILE;
    const t = entry.type;
    if (t === "garage") return { default: "full", allowed: ["full", "square", "wide"] };
    if (t === "light") {
      return { default: "standard", allowed: ["standard", "wide", "compact"] };
    }
    if (t === "outlet") return { default: "standard", allowed: ["standard", "wide", "compact"] };
    if (t === "sensor") return { default: "standard", allowed: ["standard", "wide", "compact", "square"] };
    return { default: "standard", allowed: ["standard"] };
  }

  function coerceFavoriteSize(entry, size) {
    const profile = favoriteSizeProfile(entry);
    if (!size) return profile.default;
    if (profile.allowed.includes(size)) return size;
    if (entryNeedsControlledFavoriteSize(entry) && CONTROLLED_FAVORITE_SIZE_ALIASES[size]) {
      return CONTROLLED_FAVORITE_SIZE_ALIASES[size];
    }
    return profile.default;
  }

  function favoriteSizeShortLabel(size) {
    return FAVORITE_SIZE_LABELS[size]?.short || "Standard";
  }

  function favoriteSizeLongLabel(size) {
    return FAVORITE_SIZE_LABELS[size]?.long || "Standard";
  }

  function findDeviceFavoriteEntry(id) {
    const want = Number(id);
    return getFavoriteEntries().find((e) => e?.type !== "embed" && e?.type !== "html" && e?.type !== "time" && e?.type !== "notifications" && Number(e?.dev?.i) === want);
  }

  function normalizedFavoriteSizes(order) {
    const out = {};
    for (const id of order) {
      const size = favoriteSizes[id];
      const entry = findDeviceFavoriteEntry(id);
      if (entry) {
        if (!size) continue;
        const profile = favoriteSizeProfile(entry);
        const coerced = coerceFavoriteSize(entry, size);
        if (coerced !== profile.default && profile.allowed.includes(coerced)) out[id] = coerced;
      } else if (size && FAVORITE_SIZE_PRESET_SET.has(size)) {
        // Device metadata can lag — keep the known size for the hub save.
        out[id] = size;
      }
    }
    return out;
  }

  function applyFavoriteSizesFromConfig(d) {
    if (!d.config?.favoriteSizes || typeof d.config.favoriteSizes !== "object") return false;
    if (postCall("isFavoritesReorderActive")) return false;
    const prevSig = Object.keys(favoriteSizes).sort((a, b) => a - b)
      .map((id) => id + ":" + favoriteSizes[id]).join(",");
    const next = {};
    const favSet = new Set(favorites);
    for (const k of Object.keys(d.config.favoriteSizes)) {
      const id = Number(k);
      if (!favSet.has(id)) continue;
      const size = String(d.config.favoriteSizes[k]);
      const entry = findDeviceFavoriteEntry(id);
      if (entry) {
        const profile = favoriteSizeProfile(entry);
        const coerced = coerceFavoriteSize(entry, size);
        if (coerced !== profile.default && profile.allowed.includes(coerced)) next[id] = coerced;
      } else if (FAVORITE_SIZE_PRESET_SET.has(size)) {
        // Device metadata can lag on the first paint — keep the server size until the entry resolves.
        next[id] = size;
      }
    }
    favoriteSizes = next;
    const nextSig = Object.keys(next).sort((a, b) => a - b)
      .map((id) => id + ":" + next[id]).join(",");
    if (prevSig !== nextSig) saveFavoriteSizesCache(favoriteSizes);
    return prevSig !== nextSig;
  }

  // ---------- hub notifications (post.js; keeps post2 under hub limit) ----------
  function pruneNotifSnoozeMap(map) {
    const now = Date.now();
    const next = {};
    let changed = false;
    for (const [id, until] of Object.entries(map || {})) {
      const ts = Number(until);
      if (!id || !Number.isFinite(ts) || ts <= now) {
        changed = true;
        continue;
      }
      next[id] = ts;
    }
    return { map: next, changed };
  }

  function isNotifSnoozed(id) {
    if (!id) return false;
    const pruned = pruneNotifSnoozeMap(loadNotifSnoozeMap());
    if (pruned.changed) saveNotifSnoozeMap(pruned.map);
    const until = Number(pruned.map[id]);
    return Number.isFinite(until) && until > Date.now();
  }

  // Local snooze was removed from Dismiss/Escape (those now hub-ack). Keep
  // isNotifSnoozed/clearNotifSnooze so leftover localStorage entries still expire.

  function clearNotifSnooze(id) {
    if (!id) return;
    const map = loadNotifSnoozeMap();
    if (!(id in map)) return;
    delete map[id];
    saveNotifSnoozeMap(map);
  }

  function scheduleNotifSnoozeWake() {
    if (notifSnoozeTimer) {
      clearTimeout(notifSnoozeTimer);
      notifSnoozeTimer = null;
    }
    const map = pruneNotifSnoozeMap(loadNotifSnoozeMap()).map;
    let soonest = Infinity;
    for (const until of Object.values(map)) {
      const ts = Number(until);
      if (Number.isFinite(ts) && ts < soonest) soonest = ts;
    }
    if (!Number.isFinite(soonest) || soonest === Infinity) return;
    const delay = Math.max(250, soonest - Date.now() + 50);
    notifSnoozeTimer = setTimeout(() => {
      notifSnoozeTimer = null;
      syncNotificationPopup();
      scheduleNotifSnoozeWake();
    }, delay);
  }

  function nextUnreadNotification() {
    for (const item of hubNotifications) {
      if (!item?.id) continue;
      if (isNotifSnoozed(item.id)) continue;
      return item;
    }
    return null;
  }

  function ensureNotificationPopup() {
    if (notifPopup) return notifPopup;
    const el = ce("div", "notification-popup");
    notifPopup = el;
    el.hidden = true;
    el.setAttribute("role", "alertdialog");
    el.setAttribute("aria-modal", "false");
    el.setAttribute("aria-labelledby", "mld-notif-title");
    el.setAttribute("aria-describedby", "mld-notif-msg");
    const panel = ce("div", "notification-panel");
    const title = ce("h2", "notification-title");
    title.id = "mld-notif-title";
    title.textContent = "Notification";
    const time = ce("p", "notification-time");
    time.hidden = true;
    const from = ce("p", "notification-from");
    from.hidden = true;
    const msg = ce("p", "notification-msg");
    msg.id = "mld-notif-msg";
    const actions = ce("div", "notification-actions");
    const closeBtn = ce("button", "notification-close");
    closeBtn.type = "button";
    closeBtn.textContent = "Dismiss";
    const ackBtn = ce("button", "notification-ack");
    ackBtn.type = "button";
    ackBtn.textContent = "Mark as Read";
    actions.appendChild(closeBtn);
    actions.appendChild(ackBtn);
    panel.appendChild(title);
    panel.appendChild(time);
    panel.appendChild(from);
    panel.appendChild(msg);
    panel.appendChild(actions);
    el.appendChild(panel);
    appendPopup(el);

    closeBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      hapticTap();
      const id = notifShowingId;
      if (!id) return;
      void acknowledgeNotification(id);
    });
    ackBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      hapticTap();
      void acknowledgeNotification(notifShowingId);
    });
    document.addEventListener("keydown", (e) => {
      if (e.key !== "Escape") return;
      if (!el.classList.contains("open")) return;
      // Camera overlay owns Escape while open.
      if (activeCameraOverlayId) return;
      e.preventDefault();
      const id = notifShowingId;
      if (!id || notifAckInFlight) return;
      void acknowledgeNotification(id);
    });

    el._time = time;
    el._from = from;
    el._msg = msg;
    el._close = closeBtn;
    el._ack = ackBtn;
    return el;
  }

  function hideNotificationPopup() {
    const popup = notifPopup || document.querySelector(".notification-popup");
    if (!popup) return;
    popup.hidden = true;
    popup.classList.remove("open");
    notifShowingId = null;
  }

  function unlockNotifAudio() {
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;
      if (!notifAudioCtx) notifAudioCtx = new AC();
      if (notifAudioCtx.state === "suspended") void notifAudioCtx.resume();
      return true;
    } catch {
      return false;
    }
  }

  function playNotifWebChime() {
    try {
      if (!unlockNotifAudio() || !notifAudioCtx) return false;
      const ctx = notifAudioCtx;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.value = 880;
      gain.gain.value = 0.0001;
      osc.connect(gain);
      gain.connect(ctx.destination);
      const t = ctx.currentTime;
      gain.gain.exponentialRampToValueAtTime(0.12, t + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.45);
      osc.start(t);
      osc.stop(t + 0.5);
      return true;
    } catch {
      return false;
    }
  }

  function dismissNotifChimeNotifications(tag) {
    try {
      if (!navigator.serviceWorker?.ready) return;
      navigator.serviceWorker.ready.then((reg) => {
        reg.getNotifications({ tag }).then((list) => {
          for (const n of list) {
            try { n.close(); } catch {}
          }
        }).catch(() => {});
      }).catch(() => {});
    } catch {}
  }

  function playNotificationOsSound(item) {
    if (!cfg.enableNotifSound) return;
    if (!item?.id || item.id === notifLastSoundId) return;
    notifLastSoundId = item.id;

    // Dashboard popup is foreground UI — Web Audio is reliable here. OS notifications
    // are often silent while the page is focused, and closing them instantly blocked sound.
    if (!document.hidden && playNotifWebChime()) return;

    if (typeof Notification === "undefined" || Notification.permission !== "granted") {
      playNotifWebChime();
      return;
    }

    const tag = "mld-notif-chime";
    const title = "mDash";
    const opts = {
      body: " ",
      tag,
      renotify: true,
      silent: false,
      requireInteraction: false,
    };
    const dismissAfterMs = 1500;
    const scheduleDismiss = () => {
      setTimeout(() => dismissNotifChimeNotifications(tag), dismissAfterMs);
    };
    try {
      if (navigator.serviceWorker?.ready) {
        navigator.serviceWorker.ready.then((reg) => {
          reg.showNotification(title, opts)
            .then(() => scheduleDismiss())
            .catch(() => {
              try {
                const n = new Notification(title, opts);
                setTimeout(() => { try { n.close(); } catch {} }, dismissAfterMs);
              } catch {
                playNotifWebChime();
              }
            });
        }).catch(() => {
          try {
            const n = new Notification(title, opts);
            setTimeout(() => { try { n.close(); } catch {} }, dismissAfterMs);
          } catch {
            playNotifWebChime();
          }
        });
      } else {
        const n = new Notification(title, opts);
        setTimeout(() => { try { n.close(); } catch {} }, dismissAfterMs);
      }
    } catch {
      playNotifWebChime();
    }
  }

  function showNotificationPopup(item) {
    if (!item?.id) return;
    if (isDashboardGateOpen()) return;
    const popup = ensureNotificationPopup();
    const changed = notifShowingId !== item.id;
    notifShowingId = item.id;
    popup._msg.textContent = String(item.text || "");
    const when = formatNotificationTileTime(item.ts);
    if (when) {
      popup._time.hidden = false;
      popup._time.textContent = when;
    } else {
      popup._time.hidden = true;
      popup._time.textContent = "";
    }
    if (item.deviceName) {
      popup._from.hidden = false;
      popup._from.textContent = String(item.deviceName);
    } else {
      popup._from.hidden = true;
      popup._from.textContent = "";
    }
    popup._close.disabled = notifAckInFlight;
    popup._ack.disabled = notifAckInFlight;
    popup.hidden = false;
    popup.classList.add("open");
    if (changed) playNotificationOsSound(item);
  }

  function syncNotificationPopup() {
    if (isDashboardGateOpen()) {
      hideNotificationPopup();
      return;
    }
    if (activeCameraOverlayId) {
      hideNotificationPopup();
      return;
    }
    const next = nextUnreadNotification();
    if (!next) {
      hideNotificationPopup();
      scheduleNotifSnoozeWake();
      return;
    }
    showNotificationPopup(next);
    scheduleNotifSnoozeWake();
  }

  function applyNotificationsFromData(d) {
    const list = Array.isArray(d?.notifications) ? d.notifications : [];
    hubNotifications = list.map((n) => ({
      id: n?.id != null ? String(n.id) : "",
      text: n?.text != null ? String(n.text) : "",
      ts: Number(n?.ts) || 0,
      deviceId: n?.deviceId != null ? Number(n.deviceId) : null,
      deviceName: n?.deviceName != null ? String(n.deviceName) : "",
    })).filter((n) => n.id && n.text);
    const ids = Array.isArray(d?.notificationDeviceIds) ? d.notificationDeviceIds : [];
    if (ids.length || d?.notificationDeviceIds != null) {
      notificationDeviceIds = new Set(ids.map(Number).filter((n) => Number.isFinite(n)));
    }
    const alive = new Set(hubNotifications.map((n) => n.id));
    const snooze = loadNotifSnoozeMap();
    let snoozeChanged = false;
    for (const id of Object.keys(snooze)) {
      if (!alive.has(id)) {
        delete snooze[id];
        snoozeChanged = true;
      }
    }
    if (snoozeChanged) saveNotifSnoozeMap(snooze);
    if (notifShowingId && !alive.has(notifShowingId)) notifShowingId = null;
    syncNotificationPopup();
    applyTileNotificationsFromData(d);
  }

  function applyTileNotificationsFromData(d) {
    if (!d || (d.tileNotifications == null && d.tileNotificationDeviceIds == null)) return;
    const list = Array.isArray(d?.tileNotifications) ? d.tileNotifications : [];
    hubTileNotifications = list.map((n) => ({
      id: n?.id != null ? String(n.id) : "",
      text: n?.text != null ? String(n.text) : "",
      ts: Number(n?.ts) || 0,
      deviceId: n?.deviceId != null ? Number(n.deviceId) : null,
      deviceName: n?.deviceName != null ? String(n.deviceName) : "",
    })).filter((n) => n.id && n.text);
    hubTileNotifications.sort((a, b) => b.ts - a.ts);
    const ids = Array.isArray(d?.tileNotificationDeviceIds) ? d.tileNotificationDeviceIds : [];
    if (ids.length || d?.tileNotificationDeviceIds != null) {
      tileNotificationDeviceIds = new Set(ids.map(Number).filter((n) => Number.isFinite(n)));
    }
    refreshNotificationTiles();
  }

  function formatNotificationTileTime(ts) {
    const n = Number(ts);
    if (!Number.isFinite(n) || n <= 0) return "";
    try {
      const zone = typeof hubClockZone === "function" ? hubClockZone() : "";
      return typeof formatHubWall === "function" ? formatHubWall(n, zone, { month: true }) : "";
    } catch {
      return "";
    }
  }

  function refreshNotificationTiles() {
    const root = tabMode ? favoritesPersistEl : currentBody();
    if (!root) return;
    for (const card of root.querySelectorAll(".fav-notif-card")) {
      paintNotificationTileCard(card);
    }
  }

  function paintNotificationTileCard(cardEl) {
    if (!cardEl?._list) return;
    const listEl = cardEl._list;
    listEl.replaceChildren();
    const items = hubTileNotifications.slice().sort((a, b) => b.ts - a.ts);
    if (!items.length) {
      const empty = ce("li", "fav-notif-empty");
      empty.textContent = "No notifications";
      listEl.appendChild(empty);
      return;
    }
    for (const item of items) {
      const row = ce("li", "fav-notif-item");
      const bullet = ce("span", "fav-notif-bullet");
      bullet.setAttribute("aria-hidden", "true");
      bullet.textContent = "\u2022";
      const content = ce("div", "fav-notif-content");
      const text = ce("div", "fav-notif-text");
      text.textContent = item.text;
      const meta = ce("div", "fav-notif-meta");
      const parts = [];
      if (item.deviceName) parts.push(item.deviceName);
      const when = formatNotificationTileTime(item.ts);
      if (when) parts.push(when);
      meta.textContent = parts.join(" \u00b7 ");
      content.appendChild(text);
      content.appendChild(meta);
      const dismiss = ce("button", "fav-notif-dismiss");
      dismiss.type = "button";
      dismiss.setAttribute("aria-label", "Mark as read");
      dismiss.textContent = "\u00d7";
      dismiss.addEventListener("click", (e) => {
        e.stopPropagation();
        void acknowledgeTileNotification(item.id, dismiss);
      });
      row.appendChild(bullet);
      row.appendChild(content);
      row.appendChild(dismiss);
      listEl.appendChild(row);
    }
  }

  function makeNotificationsFavoriteCard(card) {
    const el = ce("article", "fav-notif-card");
    el.dataset.notifId = card.id;
    el.setAttribute("aria-label", "Notifications");

    const head = ce("div", "fav-notif-head");
    const title = ce("div", "fav-notif-title");
    title.textContent = "Notifications";
    head.appendChild(title);
    el.appendChild(head);

    const actions = ce("div", "fav-notif-actions");
    const menuBtn = ce("button", "fav-notif-menu-btn");
    menuBtn.type = "button";
    menuBtn.setAttribute("aria-label", "Notifications tile options");
    menuBtn.setAttribute("aria-haspopup", "menu");
    menuBtn.textContent = "\u22ef";
    const menu = ce("div", "fav-notif-menu");
    menu.hidden = true;
    menu.setAttribute("role", "menu");
    const delBtn = ce("button", "fav-notif-menu-item danger");
    delBtn.type = "button";
    delBtn.setAttribute("role", "menuitem");
    delBtn.textContent = "Delete";
    delBtn.addEventListener("click", async (e) => {
      e.stopPropagation();
      closeFavTileOverflowMenu(menu, menuBtn);
      const ok = await confirmAction({ message: "Delete this notifications tile?", confirmLabel: "Delete", danger: true });
      if (ok) await deleteNotificationCard(card.id);
    });
    menu.appendChild(delBtn);
    menuBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      toggleFavTileOverflowMenu(menuBtn, menu);
    });
    actions.appendChild(menuBtn);
    actions.appendChild(menu);
    el.appendChild(actions);

    const body = ce("div", "fav-notif-body");
    const list = ce("ul", "fav-notif-list");
    el._list = list;
    body.appendChild(list);
    el.appendChild(body);
    paintNotificationTileCard(el);
    return el;
  }

  async function notificationCardsApi(payload) {
    try {
      const r = await fetch(withToken("notification-cards"), {
        method: "POST",
        cache: "no-store",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify(payload),
      });
      const body = await r.json().catch(() => ({}));
      if (!r.ok) {
        flash(String(body?.error || "Could not save notifications tile"), true);
        return null;
      }
      applyEmbedConfigFromData({ config: body }, { allowDuringReorder: true });
      return body;
    } catch {
      flash("Could not save notifications tile", true);
      return null;
    }
  }

  async function deleteNotificationCard(id) {
    const body = await notificationCardsApi({ action: "delete", id });
    if (!body) return false;
    if (currentCategory() === "favorites") renderFavoritesPopup();
    updateQuickNavVisibility();
    flash("Notifications tile deleted");
    return true;
  }

  async function addNotificationTile() {
    if (notificationCards.length >= MAX_NOTIFICATION_CARDS) {
      flash("Notifications tile limit reached (" + MAX_NOTIFICATION_CARDS + ")", true);
      return false;
    }
    const body = await notificationCardsApi({ action: "create", size: "tall" });
    if (!body) return false;
    if (currentCategory() === "favorites") renderFavoritesPopup();
    updateQuickNavVisibility();
    flash("Notifications tile added");
    return true;
  }

  async function fetchNotifications() {
    if (isDashboardGateOpen()) return;
    if (notifFetchInFlight) {
      notifFetchQueued = true;
      return notifFetchInFlight;
    }
    notifFetchInFlight = (async () => {
      try {
        const r = await fetch(withToken("notifications"), {
          cache: "no-store",
          headers: { Accept: "application/json" },
        });
        const j = await r.json().catch(() => null);
        if (r.ok && j) applyNotificationsFromData(j);
      } catch {
        // Next poll /data still carries notifications as fallback.
      } finally {
        notifFetchInFlight = null;
        if (notifFetchQueued) {
          notifFetchQueued = false;
          void fetchNotifications();
        }
      }
    })();
    return notifFetchInFlight;
  }

  function scheduleNotificationFetchFromWs() {
    // eventsocket can beat the SmartApp subscribe handler; brief delay lets the
    // hub queue update before we pull the slim /notifications payload.
    if (notifWsFetchTimer) clearTimeout(notifWsFetchTimer);
    notifWsFetchTimer = setTimeout(() => {
      notifWsFetchTimer = null;
      void fetchNotifications();
      void fetchTileNotifications();
    }, 180);
  }

  function scheduleTileNotificationFetchFromWs() {
    if (notifTileWsFetchTimer) clearTimeout(notifTileWsFetchTimer);
    notifTileWsFetchTimer = setTimeout(() => {
      notifTileWsFetchTimer = null;
      void fetchTileNotifications();
    }, 180);
  }

  async function fetchTileNotifications() {
    if (isDashboardGateOpen()) return;
    if (!notificationCards.length && !tileNotificationDeviceIds.size) return;
    if (notifTileFetchInFlight) {
      notifTileFetchQueued = true;
      return notifTileFetchInFlight;
    }
    notifTileFetchInFlight = (async () => {
      try {
        const r = await fetch(withToken("tile-notifications"), {
          cache: "no-store",
          headers: { Accept: "application/json" },
        });
        const j = await r.json().catch(() => null);
        if (r.ok && j) applyTileNotificationsFromData(j);
      } catch {
        // Next poll /data still carries tile notifications as fallback.
      } finally {
        notifTileFetchInFlight = null;
        if (notifTileFetchQueued) {
          notifTileFetchQueued = false;
          void fetchTileNotifications();
        }
      }
    })();
    return notifTileFetchInFlight;
  }

  async function acknowledgeTileNotification(id, dismissBtn) {
    if (!id || notifTileAckIds.has(id)) return;
    notifTileAckIds.add(id);
    if (dismissBtn) {
      dismissBtn.disabled = true;
      dismissBtn.setAttribute("aria-busy", "true");
    }
    try {
      const r = await fetch(withToken("tile-notifications/ack"), {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ id }),
        cache: "no-store",
      });
      const j = await r.json().catch(() => null);
      if (!r.ok || !j?.ok) {
        flash((j && j.error) ? String(j.error) : "Could not mark as read", true);
        return;
      }
      if (Array.isArray(j.tileNotifications)) {
        applyTileNotificationsFromData({
          tileNotifications: j.tileNotifications,
          tileNotificationDeviceIds: [...tileNotificationDeviceIds],
        });
      } else {
        hubTileNotifications = hubTileNotifications.filter((n) => n.id !== id);
        refreshNotificationTiles();
      }
    } catch {
      flash("Could not mark as read", true);
    } finally {
      notifTileAckIds.delete(id);
      if (dismissBtn && dismissBtn.isConnected) {
        dismissBtn.disabled = false;
        dismissBtn.removeAttribute("aria-busy");
      }
    }
  }

  async function acknowledgeNotification(id) {
    if (!id || notifAckInFlight) return;
    notifAckInFlight = true;
    const popup = ensureNotificationPopup();
    popup._close.disabled = true;
    popup._ack.disabled = true;
    try {
      const r = await fetch(withToken("notifications/ack"), {
        method: "POST",
        headers: { "Content-Type": "application/json", "Accept": "application/json" },
        body: JSON.stringify({ id }),
        cache: "no-store",
      });
      const j = await r.json().catch(() => null);
      if (!r.ok || !j?.ok) {
        flash((j && j.error) ? String(j.error) : "Could not mark as read", true);
        return;
      }
      clearNotifSnooze(id);
      if (Array.isArray(j.notifications)) {
        applyNotificationsFromData({
          notifications: j.notifications,
          notificationDeviceIds: [...notificationDeviceIds],
        });
      } else {
        hubNotifications = hubNotifications.filter((n) => n.id !== id);
        syncNotificationPopup();
      }
    } catch {
      flash("Could not mark as read", true);
    } finally {
      notifAckInFlight = false;
      if (notifPopup) {
        notifPopup._close.disabled = false;
        notifPopup._ack.disabled = false;
      }
      syncNotificationPopup();
    }
  }

  async function requestNotifSoundPermission() {
    if (typeof Notification === "undefined") {
      flash("Notification sounds are not supported here", true);
      return false;
    }
    if (Notification.permission === "granted") return true;
    if (Notification.permission === "denied") {
      flash("Notification permission blocked in browser settings", true);
      return false;
    }
    try {
      const result = await Notification.requestPermission();
      return result === "granted";
    } catch {
      flash("Could not request notification permission", true);
      return false;
    }
  }

  // ---------- dashboard triggers (tones + action transport; camera overlay in post3) ----------
  function prunePlayedTriggerTones(nowMs) {
    for (const [id, exp] of playedTriggerToneIds) {
      if (!exp || exp <= nowMs) playedTriggerToneIds.delete(id);
    }
  }

  function stopAlertTone() {
    try { if (typeof alertToneStop === "function") alertToneStop(); } catch {}
    alertToneStop = null;
  }

  function playAlertTonePattern(toneId) {
    if (!cfg.enableNotifSound || !alertsArmed) return false;
    if (document.hidden) return false;
    if (!unlockNotifAudio() || !notifAudioCtx) return false;
    stopAlertTone();
    const ctx = notifAudioCtx;
    const nodes = [];
    const stopAll = () => {
      for (const n of nodes) {
        try { n.stop(); } catch {}
        try { n.disconnect(); } catch {}
      }
      nodes.length = 0;
    };
    alertToneStop = stopAll;
    try {
      const t0 = ctx.currentTime;
      const beep = (freq, start, dur, gainPeak) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.value = freq;
        gain.gain.value = 0.0001;
        osc.connect(gain);
        gain.connect(ctx.destination);
        gain.gain.exponentialRampToValueAtTime(gainPeak, start + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, start + dur);
        osc.start(start);
        osc.stop(start + dur + 0.02);
        nodes.push(osc);
      };
      if (toneId === "alert") {
        beep(660, t0, 0.18, 0.14);
        beep(880, t0 + 0.22, 0.18, 0.14);
        beep(660, t0 + 0.44, 0.28, 0.16);
      } else {
        // chime (default)
        beep(784, t0, 0.22, 0.12);
        beep(1046, t0 + 0.18, 0.35, 0.1);
      }
      setTimeout(() => {
        if (alertToneStop === stopAll) {
          stopAll();
          alertToneStop = null;
        }
      }, 1200);
      return true;
    } catch {
      stopAll();
      alertToneStop = null;
      return false;
    }
  }

  function applyAlertsArmed(next) {
    const on = !!next;
    if (alertsArmed && !on) stopAlertTone();
    alertsArmed = on;
    postCall("syncAlertsArmUi");
  }

  function captionTextForTriggerAction(action) {
    if (!action) return "";
    if (action.caption) return String(action.caption);
    if (action.notificationId) {
      const linked = hubNotifications.find((n) => n.id === action.notificationId);
      if (linked?.text) return String(linked.text);
    }
    const unread = nextUnreadNotification();
    return unread?.text ? String(unread.text) : "";
  }

  function applyTriggerActionsFromData(d) {
    if (!d) return;
    if (d.triggersEnabled != null) triggersEnabled = !!d.triggersEnabled;
    if (d.alertsArmed != null) applyAlertsArmed(d.alertsArmed);
    if (d.alertsArmSwitchId != null) {
      const n = Number(d.alertsArmSwitchId);
      alertsArmSwitchId = Number.isFinite(n) ? n : null;
    }
    if (Array.isArray(d.triggerSourceIds)) {
      triggerSourceIds = new Set(
        d.triggerSourceIds.map((x) => Number(x)).filter((n) => Number.isFinite(n))
      );
    }
    if (!Array.isArray(d.triggerActions)) return;
    const nowMs = Date.now();
    prunePlayedTriggerTones(nowMs);
    hubTriggerActions = d.triggerActions.filter((a) => a && a.id);
    const live = hubTriggerActions.filter((a) => {
      const camOk = a.cameraId != null && Number(a.cameraExpiresAt) > nowMs;
      const toneOk = a.toneId && Number(a.toneExpiresAt) > nowMs;
      return camOk || toneOk || a.notificationId;
    });
    hubTriggerActions = live;

    // Trigger rules often enqueue a linked notification; refresh that queue so
    // captions / post-overlay popups do not wait for the next /data poll.
    if (live.some((a) => a.notificationId)) {
      void fetchNotifications();
    }

    // Prefer newest camera action.
    let camAction = null;
    for (let i = live.length - 1; i >= 0; i--) {
      const a = live[i];
      if (a.cameraId != null && Number(a.cameraExpiresAt) > nowMs) {
        camAction = a;
        break;
      }
    }
    if (camAction && isLocalOrigin() && !isDashboardGateOpen()) {
      void (async () => {
        const ready = await postCall("ensurePost3Loaded");
        if (ready === false) {
          // Keep text alerts usable if the cameras/scheduler chunk fails to load.
          syncNotificationPopup();
          return;
        }
        postCall("showTriggerCameraOverlay", camAction);
        postCall("setTriggerCameraCaption", captionTextForTriggerAction(camAction));
      })();
      hideNotificationPopup();
    } else if (activeCameraOverlayId) {
      const still = live.some((a) => a.id === activeCameraOverlayId && Number(a.cameraExpiresAt) > nowMs);
      if (!still) postCall("teardownTriggerCameraOverlay", "hub");
      syncNotificationPopup();
    } else {
      syncNotificationPopup();
    }

    for (const a of live) {
      if (!a.toneId || Number(a.toneExpiresAt) <= nowMs) continue;
      if (playedTriggerToneIds.has(a.id)) continue;
      playedTriggerToneIds.set(a.id, Number(a.toneExpiresAt) || (nowMs + 15000));
      playAlertTonePattern(String(a.toneId));
      break; // one tone per reconcile
    }
  }

  async function fetchTriggerActions() {
    if (!triggersEnabled && hubTriggerActions.length === 0) return;
    if (isDashboardGateOpen()) return;
    if (triggerFetchInFlight) {
      triggerFetchQueued = true;
      return triggerFetchInFlight;
    }
    triggerFetchInFlight = (async () => {
      try {
        const r = await fetch(withToken("trigger-actions"), { cache: "no-store", headers: { Accept: "application/json" } });
        const j = await r.json().catch(() => null);
        if (!r.ok || !j?.ok) return;
        applyTriggerActionsFromData(j);
      } catch {}
      finally {
        triggerFetchInFlight = null;
        if (triggerFetchQueued) {
          triggerFetchQueued = false;
          void fetchTriggerActions();
        }
      }
    })();
    return triggerFetchInFlight;
  }

  function scheduleTriggerFetchFromWs() {
    if (triggerWsFetchTimer) clearTimeout(triggerWsFetchTimer);
    triggerWsFetchTimer = setTimeout(() => {
      triggerWsFetchTimer = null;
      void fetchTriggerActions();
      // Rules often enqueue popup text with the action.
      scheduleNotificationFetchFromWs();
    }, 180);
  }

  async function acknowledgeTriggerAction(id) {
    if (!id || triggerAckInFlight) return;
    triggerAckInFlight = true;
    try {
      const r = await fetch(withToken("trigger-actions/ack"), {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ id }),
        cache: "no-store",
      });
      const j = await r.json().catch(() => null);
      if (r.ok && j?.ok) applyTriggerActionsFromData(j);
      else hubTriggerActions = hubTriggerActions.filter((a) => a.id !== id);
    } catch {
      hubTriggerActions = hubTriggerActions.filter((a) => a.id !== id);
    } finally {
      triggerAckInFlight = false;
    }
  }

  async function setAlertsArmed(armed) {
    try {
      const r = await fetch(withToken("alerts/arm"), {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ armed: !!armed }),
        cache: "no-store",
      });
      const j = await r.json().catch(() => null);
      if (!r.ok || !j?.ok) {
        flash((j && j.error) ? String(j.error) : "Could not update alert arm", true);
        return;
      }
      applyAlertsArmed(!!j.alertsArmed);
      postCall("syncAlertsArmUi");
      flash(j.alertsArmed ? "Trigger tones armed" : "Trigger tones shunted");
    } catch {
      flash("Could not update alert arm", true);
    }
  }

  function cameraOverlayEmbedUrl(baseUrl) {
    if (!baseUrl) return "";
    try {
      const u = new URL(baseUrl, location.href);
      if (/stream\.html$/i.test(u.pathname)) u.pathname = u.pathname.replace(/stream\.html$/i, "webrtc.html");
      u.searchParams.set("media", "video");
      return u.toString();
    } catch {
      return baseUrl;
    }
  }

  function clearCameraOverlayDismissTimer() {
    if (cameraOverlayDismissTimer) {
      clearTimeout(cameraOverlayDismissTimer);
      cameraOverlayDismissTimer = null;
    }
  }

  function ensureTriggerCameraOverlay() {
    if (cameraOverlayPopup) return cameraOverlayPopup;
    const el = ce("div", "camera-overlay-popup");
    el.hidden = true;
    el.setAttribute("role", "dialog");
    el.setAttribute("aria-modal", "true");
    el.setAttribute("aria-labelledby", "mld-cam-overlay-title");
    const scrim = ce("div", "camera-overlay-scrim");
    const panel = ce("div", "camera-overlay-panel");
    const chrome = ce("div", "camera-overlay-chrome");
    const title = ce("h2", "camera-overlay-title");
    title.id = "mld-cam-overlay-title";
    const caption = ce("p", "camera-overlay-caption");
    caption.setAttribute("aria-live", "polite");
    caption.hidden = true;
    const dismiss = ce("button", "camera-overlay-dismiss");
    dismiss.type = "button";
    dismiss.textContent = "Dismiss";
    chrome.appendChild(title);
    chrome.appendChild(caption);
    chrome.appendChild(dismiss);
    const mediaHost = ce("div", "camera-overlay-media");
    panel.appendChild(chrome);
    panel.appendChild(mediaHost);
    el.appendChild(scrim);
    el.appendChild(panel);
    appendPopup(el);
    const dismissFn = () => {
      hapticTap();
      void dismissTriggerCameraOverlay();
    };
    dismiss.addEventListener("click", (e) => { e.stopPropagation(); dismissFn(); });
    scrim.addEventListener("click", dismissFn);
    document.addEventListener("keydown", (e) => {
      if (e.key !== "Escape") return;
      if (!el.classList.contains("open")) return;
      e.preventDefault();
      dismissFn();
    });
    el._title = title;
    el._caption = caption;
    el._dismiss = dismiss;
    el._mediaHost = mediaHost;
    cameraOverlayPopup = el;
    return el;
  }

  function stopTriggerOverlayMedia() {
    const el = cameraOverlayPopup;
    if (!el?._mediaHost) return;
    const iframe = el._mediaHost.querySelector("iframe");
    const img = el._mediaHost.querySelector("img");
    if (iframe) postCall("stopCameraMedia", iframe, "webrtc");
    if (img) postCall("stopCameraMedia", img, "mjpg");
    el._mediaHost.replaceChildren();
  }

  function teardownTriggerCameraOverlay(reason) {
    clearCameraOverlayDismissTimer();
    stopTriggerOverlayMedia();
    const el = cameraOverlayPopup;
    if (el) {
      el.hidden = true;
      el.classList.remove("open");
    }
    activeCameraOverlayId = null;
    activeCameraOverlayCamId = null;
    if (cameraOverlayFocusRestore) {
      try { cameraOverlayFocusRestore.focus?.(); } catch {}
      cameraOverlayFocusRestore = null;
    }
    if (reason !== "replace" && reason !== "pause") syncNotificationPopup();
  }

  function pauseTriggerCameraOverlay() {
    if (!activeCameraOverlayId) return;
    clearCameraOverlayDismissTimer();
    stopTriggerOverlayMedia();
  }

  function setTriggerCameraCaption(text) {
    const el = ensureTriggerCameraOverlay();
    const t = String(text || "").trim();
    if (!t) {
      el._caption.hidden = true;
      el._caption.textContent = "";
      return;
    }
    el._caption.hidden = false;
    el._caption.textContent = t;
  }

  function scheduleTriggerOverlayDismiss(action) {
    clearCameraOverlayDismissTimer();
    const exp = Number(action?.cameraExpiresAt);
    if (!Number.isFinite(exp)) return;
    const ms = Math.max(0, exp - Date.now());
    cameraOverlayDismissTimer = setTimeout(() => {
      cameraOverlayDismissTimer = null;
      void dismissTriggerCameraOverlay();
    }, ms);
  }

  function showTriggerCameraOverlay(action) {
    if (!action?.id || !isLocalOrigin() || isDashboardGateOpen()) return;
    const camId = Number(action.cameraId);
    if (!Number.isFinite(camId)) return;
    const exp = Number(action.cameraExpiresAt);
    if (!Number.isFinite(exp) || exp <= Date.now()) return;
    const cam = cameras.find((c) => Number(c.i) === camId);
    if (!cam) return;

    const sameCam = activeCameraOverlayId && activeCameraOverlayCamId === camId;
    if (activeCameraOverlayId && activeCameraOverlayId !== action.id && !sameCam) {
      teardownTriggerCameraOverlay("replace");
    }

    activeCameraOverlayId = action.id;
    activeCameraOverlayCamId = camId;
    const el = ensureTriggerCameraOverlay();
    const name = String(cam.n || "Camera");
    el._title.textContent = name;
    el.setAttribute("aria-label", name + " camera alert");
    setTriggerCameraCaption(action.caption || "");

    if (!sameCam || !el._mediaHost.querySelector("iframe, img")) {
      stopTriggerOverlayMedia();
      const streamType = postCall("cameraStreamType", cam) || (String(cam.u || "").includes(".mjpg") ? "mjpg" : "webrtc");
      let url = "";
      if (streamType === "mjpg") url = cam.u || "";
      else {
        const play = postCall("cameraTileStreamUrl", cam, true) || cam.u || "";
        url = cameraOverlayEmbedUrl(play);
      }
      if (!url) {
        teardownTriggerCameraOverlay("hub");
        return;
      }
      let media;
      if (streamType === "mjpg") {
        media = ce("img", "camera-overlay-mjpeg");
        media.alt = name;
      } else {
        media = ce("iframe", "camera-overlay-iframe");
        media.title = name;
        media.setAttribute("allow", "autoplay");
        media.setAttribute("loading", "eager");
      }
      el._mediaHost.appendChild(media);
      postCall("startCameraMedia", media, streamType, url);
    }

    el.hidden = false;
    el.classList.add("open");
    if (!cameraOverlayFocusRestore) cameraOverlayFocusRestore = document.activeElement;
    try { el._dismiss.focus(); } catch {}
    scheduleTriggerOverlayDismiss(action);
    hideNotificationPopup();
  }

  async function dismissTriggerCameraOverlay() {
    const id = activeCameraOverlayId;
    teardownTriggerCameraOverlay("dismiss");
    if (id) await acknowledgeTriggerAction(id);
  }


  async function removeHtmlFavoriteTile(id) {
    const key = htmlFavoriteKey(id);
    if (!favoritesLayout.includes(key)) return true;
    const previousLayout = favoritesLayout.slice();
    const nextLayout = favoritesLayout.filter((candidate) => candidate !== key);
    replaceList(favoritesLayout, nextLayout);
    if (currentCategory() === "favorites") renderFavoritesPopup();
    const saved = await persistFavoriteLayout(nextLayout);
    if (!saved) {
      replaceList(favoritesLayout, previousLayout);
      if (currentCategory() === "favorites") renderFavoritesPopup();
      return false;
    }
    updateQuickNavVisibility();
    flash("HTML tile removed");
    return true;
  }

  function makeHtmlFavoriteCard(tile) {
    const el = ce("article", "fav-html-card");
    el.dataset.htmlTileId = tile.id;
    const title = tile.title || tile.attribute || "HTML";
    const head = ce("div", "fav-embed-head");
    const titleEl = ce("div", "fav-embed-title");
    titleEl.textContent = title;
    head.appendChild(titleEl);
    const actions = ce("div", "fav-embed-actions");
    const expandBtn = ce("button", "fav-embed-expand");
    expandBtn.type = "button";
    expandBtn.textContent = "Expand";
    expandBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      hapticTap();
      ensureHtmlTileLoaded(el);
      expandEmbedCard(el, expandBtn);
    });
    const menuBtn = ce("button", "fav-embed-menu-btn fav-html-menu-btn");
    menuBtn.type = "button";
    menuBtn.setAttribute("aria-label", "HTML tile options");
    menuBtn.setAttribute("aria-haspopup", "menu");
    menuBtn.textContent = "\u22ef";
    const menu = ce("div", "fav-embed-menu fav-html-menu");
    menu.hidden = true;
    menu.setAttribute("role", "menu");
    const renameBtn = ce("button", "fav-embed-menu-item");
    renameBtn.type = "button";
    renameBtn.setAttribute("role", "menuitem");
    renameBtn.textContent = "Rename";
    renameBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      closeFavTileOverflowMenu(menu, menuBtn);
      openHtmlTileTitleEditor(tile);
    });
    const removeBtn = ce("button", "fav-embed-menu-item danger");
    removeBtn.type = "button";
    removeBtn.setAttribute("role", "menuitem");
    removeBtn.textContent = "Remove";
    removeBtn.addEventListener("click", async (e) => {
      e.stopPropagation();
      closeFavTileOverflowMenu(menu, menuBtn);
      const ok = await confirmAction({ message: "Remove this HTML tile from favorites?", confirmLabel: "Remove", danger: true });
      if (ok) await removeHtmlFavoriteTile(tile.id);
    });
    menu.appendChild(renameBtn);
    menu.appendChild(removeBtn);
    menuBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      toggleFavTileOverflowMenu(menuBtn, menu);
    });
    actions.appendChild(expandBtn);
    actions.appendChild(menuBtn);
    actions.appendChild(menu);
    head.appendChild(actions);
    el.appendChild(head);

    const media = ce("div", "fav-html-media");
    const iframe = ce("iframe", "fav-html-iframe");
    iframe.setAttribute("title", title);
    iframe.loading = "lazy";
    iframe.referrerPolicy = "no-referrer";
    iframe.src = "about:blank";
    const unavailable = ce("div", "fav-html-unavailable");
    unavailable.hidden = true;
    media.appendChild(iframe);
    media.appendChild(unavailable);
    el.appendChild(media);
    applyHtmlTileZoomToCard(el, tile.zoom);
    htmlTileIframes.set(tile.id, iframe);
    observeFavHtmlCard(el);
    return el;
  }



  function isFullFavoriteSize(size) {
    return size === "full" || size === "tall" || size === "large" || size === "viewport";
  }

  // __MLD_SPLIT2__

  function favoritesPopupSignature() {
    const entries = getFavoriteEntries();
    const sizes = entries.map((e) => {
      const size = resolveFavoriteSize(e);
      const zoom = e?.type === "html" ? normalizeHtmlZoom(e.tile?.zoom) : null;
      const title = e?.type === "html" ? String(e.tile?.title || "") : "";
      return favoriteEntryKey(e) + ":" + size + (zoom != null ? "@" + zoom : "") + (title ? "#" + title : "");
    }).join(",");
    return entries.map((e) => favoriteEntryKey(e)).join(",") + "|" + sizes;
  }

  function favoritesGridSizesMatch(entries, grid) {
    const rendered = new Map(
      Array.from(grid.querySelectorAll("[data-fav-key]"))
        .map((el) => [el.dataset.favKey, el])
    );
    if (rendered.size !== entries.length) return false;
    for (const entry of entries) {
      const tile = rendered.get(favoriteEntryKey(entry));
      const want = "fav-size-" + resolveFavoriteSize(entry);
      if (!tile?.classList.contains(want)) return false;
      if (entry.type === "html") {
        const htmlCard = tile.matches(".fav-html-card") ? tile : tile.querySelector(".fav-html-card");
        const wantZoom = String(normalizeHtmlZoom(entry.tile?.zoom));
        if (htmlCard && htmlCard.dataset.htmlZoom !== wantZoom) return false;
      }
    }
    return true;
  }

  let favoritesReorderActive = false;
  let favoritesReorderSnapshot = null;
  let favoritesReorderDraftOrder = null;
  let favoritesReorderSaving = false;
  const favoritesReorderEls = new Map();
  let favDragCleanup = null;
  let favAutoScrollRaf = null;
  let favSizeChooserEl = null;
  let favSizeChooserReturnFocus = null;

  function isFavoritesReorderActive() {
    return favoritesReorderActive;
  }

  const FAVORITE_SIZE_PRESETS = ["full", "square", "wide", "tall", "large", "portrait", "standard", "compact", "viewport"];

  function resolveFavoriteSize(entry) {
    const profile = favoriteSizeProfile(entry);
    if (entry?.type === "html") {
      return coerceFavoriteSize(entry, entry.tile?.size);
    }
    if (entry?.type === "embed" || entry?.type === "time" || entry?.type === "notifications") {
      return coerceFavoriteSize(entry, entry.card?.size);
    }
    const saved = favoriteSizes[entry.dev.i];
    if (saved) return coerceFavoriteSize(entry, saved);
    return profile.default;
  }

  function favoriteEntrySpan(type) {
    // Kept for compatibility with existing call sites; returns the default
    // size for a type (used as the fallback span when no size is stored).
    return favoriteSizeProfile({ type, dev: {} }).default === "full" ? "full" : "cell";
  }

  function clearFavoriteSizeClasses(el) {
    for (const p of FAVORITE_SIZE_PRESETS) el.classList.remove("fav-size-" + p);
  }

  function applyFavoriteSizeClass(el, entry) {
    const size = resolveFavoriteSize(entry);
    clearFavoriteSizeClasses(el);
    el.classList.add("fav-size-" + size);
    el.dataset.favSize = size;
    return size;
  }

  function setFavoriteSizeClasses(el, size) {
    clearFavoriteSizeClasses(el);
    el.classList.add("fav-size-" + size);
    el.dataset.favSize = size;
  }

  function makeFavoriteEntryElement(entry) {
    let tile = null;
    if (entry.type === "embed") tile = makeEmbedFavoriteCard(entry.card);
    else if (entry.type === "html") tile = postCall("makeHtmlFavoriteCard", entry.tile);
    else if (entry.type === "time") tile = makeTimeFavoriteCard(entry.card);
    else if (entry.type === "notifications") tile = makeNotificationsFavoriteCard(entry.card);
    else if (entry.type === "light") tile = makeTile(entry.dev, "favorites");
    else if (entry.type === "outlet") tile = makeOutletTile(entry.dev, "favorites");
    else if (entry.type === "thermostat") tile = makeQuickTstatCard(entry.dev, favTstatMap);
    else if (entry.type === "sensor") tile = makeFavoriteSensorCard(entry.dev);
    else if (entry.type === "music") tile = makeMusicRow(entry.dev, "favorites");
    else if (entry.type === "lock") tile = makeLockRow(entry.dev, "favorites");
    else if (entry.type === "garage") tile = makeGarageRow(entry.dev, "favorites");
    else if (entry.type === "shade") tile = makeShadeTile(entry.dev, "favorites");
    else if (entry.type === "fan") tile = makeFanTile(entry.dev, "favorites");
    if (!tile) return null;
    applyFavoriteSizeClass(tile, entry);
    return tile;
  }

  function appendFavoriteEntryTiles(grid, entries) {
    let compactStack = null;
    for (const entry of entries) {
      const tile = makeFavoriteEntryElement(entry);
      if (!tile) continue;
      tile.dataset.favKey = favoriteEntryKey(entry);
      if (!tile.dataset.name) {
        tile.dataset.name = String(
          entry.type === "time" ? (TIME_STYLE_LABELS[entry.card.style] || "Time")
            : entry.type === "notifications" ? "Notifications"
            : entry.type === "embed" ? (entry.card.title || "")
            : entry.type === "html" ? (entry.tile.title || entry.tile.attribute || "HTML")
            : (entry.dev?.n || "")
        ).toLowerCase();
      }
      const stackable = resolveFavoriteSize(entry) === "compact" && entry.type !== "embed" && entry.type !== "html" && entry.type !== "notifications";
      if (!stackable) {
        compactStack = null;
        grid.appendChild(tile);
        continue;
      }
      if (!compactStack) {
        compactStack = ce("div", "fav-compact-stack");
        grid.appendChild(compactStack);
      }
      compactStack.appendChild(tile);
      syncFavoriteCompactStack(compactStack);
      if (compactStack.children.length >= 2) compactStack = null;
    }
  }

  function syncFavoriteCompactStack(stack) {
    const children = Array.from(stack.children);
    stack.classList.toggle("fav-compact-stack-single", children.length === 1);
    stack.classList.toggle("fav-compact-stack-pair", children.length >= 2);
    stack.dataset.name = children
      .map((child) => child.dataset.name || "")
      .join(" ");
  }

  function flattenFavoriteReorderStacks(grid) {
    for (const stack of Array.from(grid.querySelectorAll(":scope > .fav-reorder-compact-stack"))) {
      while (stack.firstChild) grid.insertBefore(stack.firstChild, stack);
      stack.remove();
    }
  }

  function packFavoriteReorderStacks(grid) {
    flattenFavoriteReorderStacks(grid);
    let compactStack = null;
    for (const item of Array.from(grid.querySelectorAll(":scope > .fav-reorder-item"))) {
      if (item.dataset.favSize !== "compact") {
        compactStack = null;
        continue;
      }
      if (!compactStack) {
        compactStack = ce("div", "fav-compact-stack fav-reorder-compact-stack");
        grid.insertBefore(compactStack, item);
      }
      compactStack.appendChild(item);
      syncFavoriteCompactStack(compactStack);
      if (compactStack.children.length >= 2) compactStack = null;
    }
  }

  function currentFavoritesOrderFromDom() {
    const grid = currentBody()?.querySelector(".quick-fav-grid");
    if (!grid) return favoritesLayout.slice();
    return Array.from(grid.querySelectorAll(".fav-reorder-item"))
      .map((el) => el.dataset.favKey)
      .filter(Boolean);
  }

  function currentFavoritesDeviceOrderFromDom() {
    return currentFavoritesOrderFromDom()
      .filter((k) => k.startsWith("d:"))
      .map((k) => Number(k.slice(2)))
      .filter((id) => Number.isFinite(id));
  }

  function updateFavoritesDraftOrderFromDom() {
    favoritesReorderDraftOrder = currentFavoritesOrderFromDom();
  }

  function updateFavoritesMoveButtons() {
    if (!favoritesReorderActive) return;
    const grid = currentBody()?.querySelector(".quick-fav-grid");
    if (!grid) return;
    const items = Array.from(grid.querySelectorAll(".fav-reorder-item"));
    items.forEach((item, i) => {
      const rec = favoritesReorderEls.get(item.dataset.favKey);
      if (!rec?.moveEarlier || !rec?.moveLater) return;
      rec.moveEarlier.disabled = i === 0;
      rec.moveLater.disabled = i === items.length - 1;
    });
  }

  function moveFavorite(favKey, delta) {
    const grid = currentBody()?.querySelector(".quick-fav-grid");
    if (!grid) return;
    flattenFavoriteReorderStacks(grid);
    const items = Array.from(grid.querySelectorAll(":scope > .fav-reorder-item"));
    const idx = items.findIndex((el) => el.dataset.favKey === String(favKey));
    if (idx < 0) {
      packFavoriteReorderStacks(grid);
      return;
    }
    const newIdx = idx + delta;
    if (newIdx < 0 || newIdx >= items.length) {
      packFavoriteReorderStacks(grid);
      return;
    }
    const item = items[idx];
    const sibling = items[newIdx];
    if (delta < 0) grid.insertBefore(item, sibling);
    else grid.insertBefore(sibling, item);
    packFavoriteReorderStacks(grid);
    updateFavoritesDraftOrderFromDom();
    updateFavoritesMoveButtons();
    hapticTap();
  }

  function stopFavAutoScroll() {
    if (favAutoScrollRaf) {
      cancelAnimationFrame(favAutoScrollRaf);
      favAutoScrollRaf = null;
    }
  }

  function startFavAutoScroll(getClientY) {
    stopFavAutoScroll();
    const edge = 48;
    const step = 12;
    const tick = () => {
      const y = getClientY();
      if (typeof y === "number") {
        if (y < edge) window.scrollBy(0, -step);
        else if (y > window.innerHeight - edge) window.scrollBy(0, step);
      }
      favAutoScrollRaf = requestAnimationFrame(tick);
    };
    favAutoScrollRaf = requestAnimationFrame(tick);
  }

  function cleanupFavDragState() {
    stopFavAutoScroll();
    if (typeof favDragCleanup === "function") {
      favDragCleanup();
      favDragCleanup = null;
    }
    const grid = currentBody()?.querySelector(".quick-fav-grid");
    if (!grid) return;
    for (const item of grid.querySelectorAll(".fav-reorder-item.fav-dragging")) {
      item.classList.remove("fav-dragging");
      item.style.width = "";
      item.style.left = "";
      item.style.top = "";
    }
    grid.querySelectorAll(".fav-drag-placeholder").forEach((el) => el.remove());
  }

  function attachFavoriteReorder(wrapper, handle) {
    let active = false;
    let dragging = false;
    let startX = 0;
    let startY = 0;
    let floatOffsetX = 0;
    let floatOffsetY = 0;
    let placeholder = null;
    let lastClientY = 0;
    let lastOccupied = null;
    const grid = () => currentBody()?.querySelector(".quick-fav-grid");

    // tiles = other items in DOM order; phIdx = placeholder index among tiles+placeholder.
    // Pointer over a tile occupies that cell; pointer past the last tile appends.
    function favoriteReorderPlaceholderIndex(tiles, phIdx, x, y) {
      const n = tiles.length;
      if (!n) return 0;
      if (phIdx < 0) phIdx = n;
      for (let i = 0; i < n; i++) {
        const r = tiles[i];
        if (x >= r.left && x <= r.right && y >= r.top && y <= r.bottom) {
          return i < phIdx ? i : i + 1;
        }
      }
      const last = tiles[n - 1];
      if (y > last.bottom || (y >= last.top && x > last.right)) return n;
      return phIdx;
    }

    function visibleItems() {
      const el = grid();
      if (!el) return [];
      return Array.from(el.querySelectorAll(":scope > .fav-reorder-item:not(.fav-dragging):not(.search-hidden)"));
    }

    function reorderInsertRef(el, node) {
      if (!node) return null;
      if (node.parentNode === el) return node;
      const stack = node.closest(".fav-reorder-compact-stack");
      return stack?.parentNode === el ? stack : null;
    }

    function movePlaceholderForPoint(x, y) {
      if (!placeholder) return;
      const el = grid();
      if (!el) return;
      const items = visibleItems();
      let hit = null;
      const rects = items.map((item) => {
        const r = item.getBoundingClientRect();
        if (!hit && x >= r.left && x <= r.right && y >= r.top && y <= r.bottom) hit = item;
        return { left: r.left, top: r.top, right: r.right, bottom: r.bottom };
      });
      if (hit && hit === lastOccupied) return;
      const ordered = Array.from(el.children).filter((c) => c === placeholder || items.includes(c));
      const phIdx = ordered.indexOf(placeholder);
      const nextIdx = favoriteReorderPlaceholderIndex(rects, phIdx, x, y);
      if (phIdx >= 0 && nextIdx === phIdx) return;
      const target = reorderInsertRef(el, items[nextIdx] || null);
      if (target) el.insertBefore(placeholder, target);
      else el.appendChild(placeholder);
      lastOccupied = hit || null;
    }

    function positionFloat(clientX, clientY) {
      wrapper.style.left = (clientX - floatOffsetX) + "px";
      wrapper.style.top = (clientY - floatOffsetY) + "px";
    }

    function beginDrag(e) {
      const el = grid();
      if (!el) return;
      dragging = true;
      reorderBusy = true;
      lastOccupied = null;
      const rect = wrapper.getBoundingClientRect();
      floatOffsetX = e.clientX - rect.left;
      floatOffsetY = e.clientY - rect.top;
      const size = wrapper.dataset.favSize || "standard";
      const full = isFullFavoriteSize(size);
      wrapper.classList.add("fav-dragging");
      wrapper.style.width = rect.width + "px";
      wrapper.style.left = rect.left + "px";
      wrapper.style.top = rect.top + "px";
      positionFloat(e.clientX, e.clientY);
      flattenFavoriteReorderStacks(el);
      placeholder = ce("div", "fav-drag-placeholder fav-size-" + size);
      if (full) placeholder.classList.add("fav-drag-placeholder-full", "fav-reorder-full");
      placeholder.dataset.favSpan = full ? "full" : "cell";
      placeholder.dataset.favSize = size;
      placeholder.style.height = rect.height + "px";
      wrapper.parentNode.insertBefore(placeholder, wrapper);
      movePlaceholderForPoint(e.clientX, e.clientY);
      wrapper.setAttribute("aria-grabbed", "true");
      startFavAutoScroll(() => lastClientY);
    }

    function commitDrag() {
      const el = grid();
      if (placeholder?.parentNode && el) {
        placeholder.parentNode.insertBefore(wrapper, placeholder);
        placeholder.remove();
      }
      wrapper.classList.remove("fav-dragging");
      wrapper.style.width = "";
      wrapper.style.left = "";
      wrapper.style.top = "";
      wrapper.removeAttribute("aria-grabbed");
      placeholder = null;
      lastOccupied = null;
      stopFavAutoScroll();
      if (el) packFavoriteReorderStacks(el);
      updateFavoritesDraftOrderFromDom();
      updateFavoritesMoveButtons();
    }

    function onResize() {
      if (!grid() && typeof favDragCleanup === "function") favDragCleanup();
    }

    function onMove(e) {
      if (!active) return;
      lastClientY = e.clientY;
      if (!dragging) {
        const dx = e.clientX - startX;
        const dy = e.clientY - startY;
        if (Math.hypot(dx, dy) < REORDER_DRAG_THRESHOLD) return;
        beginDrag(e);
        if (!dragging) return;
      }
      positionFloat(e.clientX, e.clientY);
      movePlaceholderForPoint(e.clientX, e.clientY);
    }

    function onUp() {
      if (!active) return;
      if (dragging) commitDrag();
      active = false;
      dragging = false;
      reorderBusy = false;
      window.removeEventListener("resize", onResize);
      stopFavAutoScroll();
      favDragCleanup = null;
    }

    bindReorderPointer(handle, () => favoritesReorderActive, (e, stop) => {
      active = true;
      startX = e.clientX;
      startY = e.clientY;
      lastClientY = e.clientY;
      window.addEventListener("resize", onResize);
      favDragCleanup = stop;
    }, onMove, onUp);
  }

  function wrapFavoriteForReorder(grid, entry) {
    const tile = makeFavoriteEntryElement(entry);
    if (!tile) return;
    const favKey = favoriteEntryKey(entry);
    const profile = favoriteSizeProfile(entry);
    const size = resolveFavoriteSize(entry);
    const wrap = ce("div", "fav-reorder-item fav-size-" + size);
    wrap.dataset.favKey = favKey;
    wrap.dataset.favSpan = isFullFavoriteSize(size) ? "full" : "cell";
    wrap.dataset.favSize = size;
    wrap.dataset.name = String(
      entry.type === "embed" ? (entry.card.title || "")
        : entry.type === "html" ? (entry.tile.title || entry.tile.attribute || "HTML")
        : entry.type === "time" ? (TIME_STYLE_LABELS[entry.card.style] || "Time")
        : entry.type === "notifications" ? "Notifications"
        : (entry.dev?.n || "")
    ).toLowerCase();
    wrap.classList.toggle("fav-reorder-full", isFullFavoriteSize(size));
    tile.classList.add("fav-reorder-content");
    wrap.appendChild(tile);

    const overlay = ce("div", "fav-reorder-overlay");
    const dragHandle = ce("button", "fav-drag-handle");
    dragHandle.type = "button";
    dragHandle.setAttribute("aria-label", "Drag to reorder");
    dragHandle.innerHTML = DRAG_HANDLE_SVG;

    const sizeBtn = ce("button", "fav-size-btn");
    sizeBtn.type = "button";
    sizeBtn.setAttribute("aria-haspopup", "dialog");
    const sizeLabel = ce("span", "fav-size-btn-current");
    const sizeHint = ce("span", "fav-size-btn-label");
    sizeHint.textContent = "Size";
    sizeBtn.appendChild(sizeLabel);
    sizeBtn.appendChild(sizeHint);
    function syncSizeBtn() {
      const cur = wrap.dataset.favSize;
      sizeLabel.textContent = favoriteSizeShortLabel(cur);
      sizeBtn.setAttribute("aria-label", "Tile size " + favoriteSizeLongLabel(cur) + ". Choose size.");
      sizeBtn.disabled = profile.allowed.length <= 1;
    }
    sizeBtn.addEventListener("pointerdown", (e) => {
      e.stopPropagation();
    });
    sizeBtn.addEventListener("click", (e) => {
      e.preventDefault();
      e.stopPropagation();
      if (reorderBusy || sizeBtn.disabled) return;
      hapticTap();
      openFavoriteSizeChooser({ favKey, wrap, tile, entry, profile, sizeBtn });
    });
    syncSizeBtn();

    const moveBtns = ce("div", "fav-move-btns");
    const moveEarlier = ce("button", "fav-move-btn");
    moveEarlier.type = "button";
    moveEarlier.setAttribute("aria-label", "Move favorite earlier");
    moveEarlier.innerHTML = MOVE_UP_SVG;
    moveEarlier.addEventListener("click", (e) => {
      e.stopPropagation();
      moveFavorite(favKey, -1);
      moveEarlier.focus();
    });
    const moveLater = ce("button", "fav-move-btn");
    moveLater.type = "button";
    moveLater.setAttribute("aria-label", "Move favorite later");
    moveLater.innerHTML = MOVE_DOWN_SVG;
    moveLater.addEventListener("click", (e) => {
      e.stopPropagation();
      moveFavorite(favKey, 1);
      moveLater.focus();
    });
    moveBtns.appendChild(moveEarlier);
    moveBtns.appendChild(moveLater);
    overlay.appendChild(dragHandle);
    overlay.appendChild(sizeBtn);
    overlay.appendChild(moveBtns);
    wrap.appendChild(overlay);
    attachFavoriteReorder(wrap, dragHandle);
    favoritesReorderEls.set(favKey, { moveEarlier, moveLater, sizeBtn, syncSizeBtn });
    grid.appendChild(wrap);
  }

  function appendFavoriteReorderItems(grid, entries) {
    for (const entry of entries) wrapFavoriteForReorder(grid, entry);
    packFavoriteReorderStacks(grid);
  }

  function applyFavoriteSizeChoice(wrap, tile, entry, next) {
    const profile = favoriteSizeProfile(entry);
    const size = coerceFavoriteSize(entry, next);
    if (!profile.allowed.includes(size)) return null;
    setFavoriteSizeClasses(wrap, size);
    wrap.dataset.favSpan = isFullFavoriteSize(size) ? "full" : "cell";
    wrap.classList.toggle("fav-reorder-full", isFullFavoriteSize(size));
    setFavoriteSizeClasses(tile, size);
    if (entry.type === "lock") {
      const rec = favLockMap.get(entry.dev.i);
      if (rec?.meta) rec.meta.textContent = lockFavoriteMetaText(entry.dev, tile);
    }
    if (entry.type === "embed") {
      entry.card.size = size;
      const idx = embedCards.findIndex((c) => c.id === entry.card.id);
      if (idx >= 0) embedCards[idx] = { ...embedCards[idx], size };
    } else if (entry.type === "html") {
      entry.tile.size = size;
      const idx = htmlTiles.findIndex((tile) => tile.id === entry.tile.id);
      if (idx >= 0) htmlTiles[idx] = { ...htmlTiles[idx], size };
    } else if (entry.type === "time") {
      entry.card.size = size;
      const idx = timeCards.findIndex((c) => c.id === entry.card.id);
      if (idx >= 0) timeCards[idx] = { ...timeCards[idx], size };
    } else if (entry.type === "notifications") {
      entry.card.size = size;
      const idx = notificationCards.findIndex((c) => c.id === entry.card.id);
      if (idx >= 0) notificationCards[idx] = { ...notificationCards[idx], size };
    } else {
      const favId = Number(entry.dev.i);
      if (size === profile.default) delete favoriteSizes[favId];
      else favoriteSizes[favId] = size;
    }
    const grid = currentBody()?.querySelector(".quick-fav-grid");
    if (grid) packFavoriteReorderStacks(grid);
    updateFavoritesDraftOrderFromDom();
    return size;
  }

  function applyFavoriteHtmlZoom(wrap, tile, entry, nextZoom) {
    if (entry?.type !== "html") return null;
    const zoom = normalizeHtmlZoom(nextZoom);
    entry.tile.zoom = zoom;
    const idx = htmlTiles.findIndex((candidate) => candidate.id === entry.tile.id);
    if (idx >= 0) htmlTiles[idx] = { ...htmlTiles[idx], zoom };
    const htmlCard = tile?.classList?.contains("fav-html-card")
      ? tile
      : (wrap?.querySelector?.(".fav-html-card") || tile);
    postCall("applyHtmlTileZoomToCard", htmlCard, zoom);
    if (htmlCard?.dataset.htmlLoaded === "1") {
      const iframe = htmlCard.querySelector(".fav-html-iframe");
      const tileObj = htmlTiles.find((candidate) => candidate.id === entry.tile.id);
      if (iframe && tileObj) {
        postCall("configureHtmlTileIframe", iframe, tileObj, htmlCard.querySelector(".fav-html-unavailable"));
      }
    } else {
      postCall("ensureHtmlTileLoaded", htmlCard);
    }
    return zoom;
  }

  function closeFavoriteSizeChooser() {
    if (!favSizeChooserEl) return;
    const returnFocus = favSizeChooserReturnFocus;
    favSizeChooserEl.remove();
    favSizeChooserEl = null;
    favSizeChooserReturnFocus = null;
    if (returnFocus && typeof returnFocus.focus === "function") {
      try { returnFocus.focus(); } catch {}
    }
  }

  function openFavoriteSizeChooser({ favKey, wrap, tile, entry, profile, sizeBtn }) {
    closeFavoriteSizeChooser();
    if (!profile?.allowed?.length) return;
    favSizeChooserReturnFocus = sizeBtn || null;
    const name = entry.type === "embed"
      ? (entry.card?.title || "Embed")
      : entry.type === "html"
        ? (entry.tile?.title || entry.tile?.attribute || "HTML")
      : entry.type === "time"
        ? (TIME_STYLE_LABELS[entry.card?.style] || "Time")
      : entry.type === "notifications"
        ? "Notifications"
      : (entry.dev?.n || "Favorite");
    const overlay = ce("div", "fav-size-sheet open");
    overlay.setAttribute("role", "dialog");
    overlay.setAttribute("aria-modal", "true");
    overlay.setAttribute("aria-label", "Choose size for " + name);
    const panel = ce("div", "fav-size-sheet-panel");
    const head = ce("div", "fav-size-sheet-head");
    const title = ce("div", "fav-size-sheet-title");
    title.textContent = "Size · " + name;
    const closeBtn = ce("button", "fav-size-sheet-close");
    closeBtn.type = "button";
    closeBtn.textContent = "Done";
    head.appendChild(title);
    head.appendChild(closeBtn);
    panel.appendChild(head);

    const list = ce("div", "fav-size-sheet-options");
    list.setAttribute("role", "listbox");
    list.setAttribute("aria-label", "Available sizes");
    const optionBtns = [];
    for (const size of profile.allowed) {
      const btn = ce("button", "fav-size-option");
      btn.type = "button";
      btn.setAttribute("role", "option");
      btn.dataset.size = size;
      const preview = ce("span", "fav-size-option-preview fav-size-option-preview--" + size);
      preview.setAttribute("aria-hidden", "true");
      const label = ce("span", "fav-size-option-label");
      label.textContent = favoriteSizeLongLabel(size);
      btn.appendChild(preview);
      btn.appendChild(label);
      btn.addEventListener("click", (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (reorderBusy) return;
        const applied = applyFavoriteSizeChoice(wrap, tile, entry, size);
        if (!applied) return;
        const rec = favoritesReorderEls.get(favKey);
        rec?.syncSizeBtn?.();
        hapticTap();
        flash("Size: " + favoriteSizeLongLabel(applied));
        closeFavoriteSizeChooser();
      });
      list.appendChild(btn);
      optionBtns.push(btn);
    }

    function syncSelected() {
      const cur = wrap.dataset.favSize;
      for (const btn of optionBtns) {
        const selected = btn.dataset.size === cur;
        btn.classList.toggle("is-selected", selected);
        btn.setAttribute("aria-selected", selected ? "true" : "false");
      }
    }
    syncSelected();
    panel.appendChild(list);

    let zoomOptionBtns = [];
    if (entry.type === "html") {
      const zoomSection = ce("div", "fav-size-sheet-zoom");
      const zoomLabel = ce("div", "fav-size-sheet-zoom-label");
      zoomLabel.textContent = "Zoom";
      zoomSection.appendChild(zoomLabel);
      const zoomRow = ce("div", "fav-size-sheet-zoom-options");
      zoomRow.setAttribute("role", "listbox");
      zoomRow.setAttribute("aria-label", "Content zoom");
      for (const zoom of HTML_ZOOM_PRESETS) {
        const btn = ce("button", "fav-size-zoom-option");
        btn.type = "button";
        btn.setAttribute("role", "option");
        btn.dataset.zoom = String(zoom);
        btn.textContent = zoom + "%";
        btn.addEventListener("click", (e) => {
          e.preventDefault();
          e.stopPropagation();
          if (reorderBusy) return;
          const applied = applyFavoriteHtmlZoom(wrap, tile, entry, zoom);
          if (applied == null) return;
          syncZoomSelected();
          hapticTap();
        });
        zoomRow.appendChild(btn);
        zoomOptionBtns.push(btn);
      }
      function syncZoomSelected() {
        const cur = String(normalizeHtmlZoom(entry.tile?.zoom));
        for (const btn of zoomOptionBtns) {
          const selected = btn.dataset.zoom === cur;
          btn.classList.toggle("is-selected", selected);
          btn.setAttribute("aria-selected", selected ? "true" : "false");
        }
      }
      syncZoomSelected();
      zoomSection.appendChild(zoomRow);
      panel.appendChild(zoomSection);
    }

    overlay.appendChild(panel);

    const onKey = (e) => {
      if (e.key === "Escape") {
        e.preventDefault();
        closeFavoriteSizeChooser();
        return;
      }
      if (e.key !== "ArrowDown" && e.key !== "ArrowUp" && e.key !== "Home" && e.key !== "End") return;
      e.preventDefault();
      const idx = optionBtns.indexOf(document.activeElement);
      let next = idx;
      if (e.key === "ArrowDown") next = idx < 0 ? 0 : Math.min(optionBtns.length - 1, idx + 1);
      else if (e.key === "ArrowUp") next = idx < 0 ? optionBtns.length - 1 : Math.max(0, idx - 1);
      else if (e.key === "Home") next = 0;
      else if (e.key === "End") next = optionBtns.length - 1;
      optionBtns[next]?.focus();
    };
    overlay.addEventListener("keydown", onKey);
    closeBtn.addEventListener("click", () => {
      hapticTap();
      closeFavoriteSizeChooser();
    });
    bindPopupDismiss(overlay, panel, null, () => closeFavoriteSizeChooser());
    favSizeChooserEl = overlay;
    appendPopup(overlay);
    const selected = optionBtns.find((b) => b.classList.contains("is-selected")) || optionBtns[0];
    requestAnimationFrame(() => selected?.focus());
  }

  function enterFavoritesReorderMode() {
    if (!tabMode || activeTab !== "favorites") return;
    const entries = getFavoriteEntries();
    if (entries.length < 1) {
      flash("Add a favorite or tile first");
      return;
    }
    favoritesReorderSnapshot = favorites.slice();
    favoritesReorderSnapshotSizes = { ...favoriteSizes };
    favoritesReorderSnapshotLayout = favoritesLayout.slice();
    favoritesReorderSnapshotEmbeds = embedCards.map((c) => ({ ...c }));
    favoritesReorderSnapshotTimes = timeCards.map((c) => ({ ...c }));
    favoritesReorderSnapshotNotifs = notificationCards.map((c) => ({ ...c }));
    favoritesReorderSnapshotHtml = htmlTiles.map((tile) => ({ ...tile }));
    favoritesReorderSnapshotHtmlTitles = { ...htmlTileTitleOverrides };
    favoritesReorderDraftOrder = null;
    favoritesReorderEls.clear();
    stopPolling();
    reorderMode = true;
    favoritesReorderActive = true;
    APP_EL?.classList.add("reorder-mode", "favorites-reorder-mode");
    postCall("closeTopbarOverflowMenu");
    closeFavoriteTstatModeMenu();
    closeEmbedExpand();
    closeFavoriteSizeChooser();
    if (SEARCH_EL) {
      SEARCH_EL.value = "";
      applySearch();
    }
    if (REORDER_DONE_BTN) REORDER_DONE_BTN.hidden = false;
    if (REORDER_CANCEL_BTN) REORDER_CANCEL_BTN.hidden = false;
    renderFavoritesPopup();
    updateFavoritesMoveButtons();
    flash("Drag to reorder · tap Size to choose size");
  }

  function exitFavoritesReorderMode(resumePoll) {
    cleanupFavDragState();
    closeFavoriteSizeChooser();
    favoritesReorderActive = false;
    favoritesReorderDraftOrder = null;
    favoritesReorderSnapshot = null;
    favoritesReorderSnapshotSizes = null;
    favoritesReorderSnapshotLayout = null;
    favoritesReorderSnapshotEmbeds = null;
    favoritesReorderSnapshotTimes = null;
    favoritesReorderSnapshotNotifs = null;
    favoritesReorderSnapshotHtml = null;
    favoritesReorderSnapshotHtmlTitles = null;
    favoritesReorderEls.clear();
    favoritesReorderSaving = false;
    reorderMode = false;
    reorderBusy = false;
    APP_EL?.classList.remove("reorder-mode", "favorites-reorder-mode");
    if (REORDER_DONE_BTN) {
      REORDER_DONE_BTN.hidden = true;
      REORDER_DONE_BTN.disabled = false;
    }
    if (REORDER_CANCEL_BTN) REORDER_CANCEL_BTN.hidden = true;
    renderFavoritesPopup();
    if (resumePoll) {
      startPolling();
      refresh();
    }
  }

  async function saveFavoritesLayoutApi(layout, deviceSizes, embedSizes, htmlSizes, htmlZooms, htmlTitles, timeSizes, notificationSizes) {
    try {
      const r = await fetch(withToken("settings/favorites-layout"), {
        method: "POST",
        cache: "no-store",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({
          layout,
          favoriteSizes: deviceSizes,
          embedSizes,
          htmlSizes,
          htmlZooms,
          htmlTitles,
          timeSizes,
          notificationSizes,
        }),
      });
      if (!r.ok) {
        let msg = "Could not save favorites layout";
        try {
          const body = await r.json();
          if (body?.error) msg = String(body.error);
        } catch {}
        flash(msg, true);
        return false;
      }
      const body = await r.json();
      if (Array.isArray(body?.favorites)) replaceList(favorites, body.favorites.map(Number));
      if (body?.sizes && typeof body.sizes === "object") {
        favoriteSizes = {};
        for (const k of Object.keys(body.sizes)) favoriteSizes[Number(k)] = String(body.sizes[k]);
        saveFavoriteSizesCache(favoriteSizes);
      }
      applyHtmlCatalogFromData({ htmlTiles: htmlTiles.map((tile) => ({ ...tile })), config: body });
      if (Object.prototype.hasOwnProperty.call(body || {}, "htmlTitles") && body.htmlTitles && typeof body.htmlTitles === "object") {
        const liveTitlesById = Object.fromEntries(
          htmlTiles.map((tile) => [tile.id, tile.liveTitle || tile.attribute || tile.title])
        );
        applyHtmlTitleOverridesFromConfig(body.htmlTitles, liveTitlesById);
        for (const tile of htmlTiles) {
          const override = htmlTileTitleOverrides[tile.id];
          if (override) tile.title = override;
        }
      }
      applyEmbedConfigFromData({ config: body }, { allowDuringReorder: true });
      syncEmbedStateToMld();
      return true;
    } catch {
      flash("Could not save favorites layout", true);
      return false;
    }
  }

  function favoriteLayoutSizePayloads(layout = favoritesLayout) {
    const deviceOrder = layout.filter((key) => key.startsWith("d:")).map((key) => Number(key.slice(2)));
    const embedSizes = {};
    const htmlSizes = {};
    const htmlZooms = {};
    const timeSizes = {};
    const notificationSizes = {};
    for (const card of embedCards) embedSizes[card.id] = card.size || "tall";
    for (const tile of htmlTiles) {
      htmlSizes[tile.id] = tile.size || "tall";
      htmlZooms[tile.id] = normalizeHtmlZoom(tile.zoom);
    }
    for (const card of timeCards) timeSizes[card.id] = card.size || "square";
    for (const card of notificationCards) notificationSizes[card.id] = card.size || "tall";
    const htmlTitles = htmlTitleOverridesForLayout(layout);
    return {
      deviceSizes: normalizedFavoriteSizes(deviceOrder),
      embedSizes,
      htmlSizes,
      htmlZooms,
      htmlTitles,
      timeSizes,
      notificationSizes,
    };
  }

  async function persistFavoriteLayout(layout) {
    const sizes = favoriteLayoutSizePayloads(layout);
    return saveFavoritesLayoutApi(
      layout,
      sizes.deviceSizes,
      sizes.embedSizes,
      sizes.htmlSizes,
      sizes.htmlZooms,
      sizes.htmlTitles,
      sizes.timeSizes,
      sizes.notificationSizes
    );
  }

  async function finishFavoritesReorderMode() {
    if (favoritesReorderSaving) return false;
    cleanupFavDragState();
    const layout = currentFavoritesOrderFromDom();
    favoritesReorderSaving = true;
    if (REORDER_DONE_BTN) REORDER_DONE_BTN.disabled = true;
    const saved = await persistFavoriteLayout(layout);
    favoritesReorderSaving = false;
    if (REORDER_DONE_BTN) REORDER_DONE_BTN.disabled = false;
    if (!saved) return false;
    lastDataSig = "";
    exitFavoritesReorderMode(true);
    flash("Order & sizes saved");
    return true;
  }

  function cancelFavoritesReorderMode() {
    if (favoritesReorderSnapshot) replaceList(favorites, favoritesReorderSnapshot);
    if (favoritesReorderSnapshotSizes) favoriteSizes = { ...favoritesReorderSnapshotSizes };
    else favoriteSizes = {};
    if (favoritesReorderSnapshotLayout) replaceList(favoritesLayout, favoritesReorderSnapshotLayout.slice());
    if (favoritesReorderSnapshotEmbeds) replaceList(embedCards, favoritesReorderSnapshotEmbeds.map((c) => ({ ...c })));
    if (favoritesReorderSnapshotTimes) replaceList(timeCards, favoritesReorderSnapshotTimes.map((c) => ({ ...c })));
    if (favoritesReorderSnapshotNotifs) replaceList(notificationCards, favoritesReorderSnapshotNotifs.map((c) => ({ ...c })));
    if (favoritesReorderSnapshotHtml) replaceList(htmlTiles, favoritesReorderSnapshotHtml.map((tile) => ({ ...tile })));
    if (favoritesReorderSnapshotHtmlTitles) replaceMap(htmlTileTitleOverrides, favoritesReorderSnapshotHtmlTitles);
    syncEmbedStateToMld();
    lastDataSig = "";
    exitFavoritesReorderMode(false);
  }

  function makeQuickTstatCard(t, map) {
    const tm = String(t.tm || "").toLowerCase();
    const card = ce("div", "quick-fav-card quick-fav-tstat " + tstatCardModeClass(t));
    card.dataset.name = String(t.n || "").toLowerCase();
    card.dataset.tstatId = String(t.i);
    syncFavoriteTstatCompactState(card, t);

    const temps = favoriteTstatTemps(t);
    const stateInfo = favoriteTstatState(t);
    const { dial, temp: dialTemp } = makeFavoriteTstatCompactDial(temps.current);
    card.appendChild(dial);

    const nameBtn = ce("button", "quick-fav-tstat-name");
    nameBtn.type = "button";
    nameBtn.textContent = t.n || ("Thermostat " + t.i);
    nameBtn.setAttribute("aria-label", "Open full controls for " + (t.n || "thermostat"));
    nameBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      openFavoriteTstatPopup(t, null);
    });

    const info = ce("div", "quick-fav-tstat-info");
    info.appendChild(nameBtn);
    const stateEl = ce("div", tstatStateElClass(stateInfo, temps.tone));
    const dot = ce("span", "quick-fav-tstat-dot");
    const stateTxt = ce("span", "quick-fav-tstat-state-txt");
    paintTstatStateTxt(stateTxt, stateInfo);
    stateEl.appendChild(dot);
    stateEl.appendChild(stateTxt);
    info.appendChild(stateEl);

    const spEl = ce("div", "quick-fav-tstat-sp " + temps.tone);
    paintTstatSetpoint(spEl, temps);

    const compactMode = ce("div", "quick-fav-tstat-mode" + (tm === "off" ? " is-off" : ""));
    compactMode.textContent = tstatEcoOn(t) && tm !== "off"
      ? ("Eco · " + tstatModeDisplayLabel(t.tm))
      : tstatModeDisplayLabel(t.tm);

    const controls = ce("div", "quick-fav-tstat-controls");
    const minus = ce("button", "quick-fav-ctl quick-fav-step");
    minus.type = "button";
    minus.textContent = "−";
    minus.setAttribute("aria-label", "Decrease setpoint");
    const modeBtn = ce("button", "quick-fav-ctl quick-fav-ctl-mode");
    modeBtn.type = "button";
    const modeLabel = ce("span", "quick-fav-ctl-mode-label");
    modeLabel.textContent = tstatModeButtonLabel(t);
    const modeCaret = ce("span", "quick-fav-ctl-mode-caret");
    modeCaret.setAttribute("aria-hidden", "true");
    modeCaret.textContent = "▾";
    modeBtn.appendChild(modeLabel);
    modeBtn.appendChild(modeCaret);
    scheduleFitTstatModeLabel(modeBtn);
    modeBtn.setAttribute("aria-label", "Change thermostat mode");
    modeBtn.setAttribute("aria-haspopup", "listbox");
    modeBtn.setAttribute("aria-expanded", "false");
    const plus = ce("button", "quick-fav-ctl quick-fav-step");
    plus.type = "button";
    plus.textContent = "+";
    plus.setAttribute("aria-label", "Increase setpoint");
    const canAdjust = !!favoriteTstatTarget(t) && !tstatEcoOn(t);
    minus.disabled = !canAdjust;
    plus.disabled = !canAdjust;
    if (!canAdjust && tstatEcoOn(t)) {
      minus.setAttribute("aria-label", "Setpoint locked while Eco is on");
      plus.setAttribute("aria-label", "Setpoint locked while Eco is on");
    }
    minus.addEventListener("click", (e) => {
      e.stopPropagation();
      adjustFavoriteTstat(t.i, -1);
    });
    plus.addEventListener("click", (e) => {
      e.stopPropagation();
      adjustFavoriteTstat(t.i, 1);
    });
    modeBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      hapticTap();
      openFavoriteTstatModeMenu(modeBtn, t.i);
    });
    controls.appendChild(minus);
    controls.appendChild(modeBtn);
    controls.appendChild(plus);
    card.appendChild(info);
    card.appendChild(spEl);
    card.appendChild(compactMode);
    card.appendChild(controls);
    if (map === tstatsPopupMap) {
      const dragHandle = ce("button", "tstat-drag-handle");
      dragHandle.type = "button";
      dragHandle.setAttribute("aria-label", "Drag to reorder");
      dragHandle.innerHTML = DRAG_HANDLE_SVG;
      const moveBtns = ce("div", "tstat-move-btns");
      const moveUp = ce("button", "tstat-move-btn");
      moveUp.type = "button";
      moveUp.setAttribute("aria-label", "Move thermostat up");
      moveUp.innerHTML = MOVE_UP_SVG;
      moveUp.addEventListener("click", (e) => { e.stopPropagation(); moveTstat(t.i, -1); });
      const moveDown = ce("button", "tstat-move-btn");
      moveDown.type = "button";
      moveDown.setAttribute("aria-label", "Move thermostat down");
      moveDown.innerHTML = MOVE_DOWN_SVG;
      moveDown.addEventListener("click", (e) => { e.stopPropagation(); moveTstat(t.i, 1); });
      moveBtns.appendChild(moveUp);
      moveBtns.appendChild(moveDown);
      card.insertBefore(dragHandle, card.firstChild);
      card.insertBefore(moveBtns, dragHandle.nextSibling);
      attachTstatReorder(card, dragHandle);
      registerTstatReorderControls(t.i, moveUp, moveDown);
    }
    attachTstatTap(card, t);

    map.set(t.i, {
      el: card, card, spEl, stateEl, stateTxt, modeLabel, modeBtn, minus, plus,
      dialTemp, compactMode,
    });
    return card;
  }

  function updateQuickTstatCard(t, map) {
    const rec = map.get(t.i);
    if (!rec) return;
    const tm = String(t.tm || "").toLowerCase();
    const nextMode = tstatCardModeClass(t);
    for (const cls of rec.card.classList) {
      if (cls.startsWith("mode-")) rec.card.classList.remove(cls);
    }
    rec.card.classList.add(nextMode);
    syncFavoriteTstatCompactState(rec.card, t);
    const temps = favoriteTstatTemps(t);
    const stateInfo = favoriteTstatState(t);
    paintTstatSetpoint(rec.spEl, temps);
    rec.stateEl.className = tstatStateElClass(stateInfo, temps.tone);
    paintTstatStateTxt(rec.stateTxt, stateInfo);
    rec.modeLabel.textContent = tstatModeButtonLabel(t);
    fitTstatModeLabel(rec.modeBtn);
    if (rec.dialTemp) rec.dialTemp.textContent = temps.current;
    if (rec.compactMode) {
      rec.compactMode.textContent = tstatEcoOn(t) && tm !== "off"
        ? ("Eco · " + tstatModeDisplayLabel(t.tm))
        : tstatModeDisplayLabel(t.tm);
      rec.compactMode.classList.toggle("is-off", tm === "off");
    }
    const canAdjust = !!favoriteTstatTarget(t) && !tstatEcoOn(t);
    rec.minus.disabled = !canAdjust;
    rec.plus.disabled = !canAdjust;
    const locked = tstatEcoOn(t);
    rec.minus.setAttribute("aria-label", locked ? "Setpoint locked while Eco is on" : "Decrease setpoint");
    rec.plus.setAttribute("aria-label", locked ? "Setpoint locked while Eco is on" : "Increase setpoint");
    if (favTstatModeMenu && favTstatModeMenuId === t.i) syncFavoriteTstatModeMenu(t);
  }

  function disconnectFavEmbedObserver() {
    if (favEmbedObserver) {
      favEmbedObserver.disconnect();
      favEmbedObserver = null;
    }
  }

  function ensureFavoritesPersistPanel() {
    if (favoritesPersistEl) return favoritesPersistEl;
    favoritesPersistEl = ce("div", "favorites-persist tab-view quick-body quick-body-favorites tab-body");
    favoritesPersistEl.id = "favorites-persist";
    favoritesPersistEl.hidden = true;
    favoritesPersistEl.setAttribute("aria-label", "Favorites");
    const anchor = tabViewEl || ROOMS_EL;
    if (anchor?.parentNode) {
      anchor.parentNode.insertBefore(favoritesPersistEl, anchor.nextSibling);
    } else {
      (APP_EL || document.body).appendChild(favoritesPersistEl);
    }
    return favoritesPersistEl;
  }

  function setFavoritesPersistVisible(on) {
    const el = ensureFavoritesPersistPanel();
    el.hidden = !on;
    if (on) startFavoriteTimeTicker();
    else stopFavoriteTimeTicker();
  }

  function isFavoritesPersistActive() {
    return (tabMode && activeTab === "favorites") || quickPopupOpenType === "favorites";
  }

  function discardEmbedIframe(id) {
    if (!id) return;
    const roots = [favoritesPersistEl, document.getElementById("favorites-persist")].filter(Boolean);
    for (const root of roots) {
      for (const card of root.querySelectorAll(".fav-embed-card")) {
        if (card.dataset.embedId !== String(id)) continue;
        const iframe = card.querySelector(".fav-embed-iframe");
        if (iframe) {
          try { iframe.src = "about:blank"; } catch {}
        }
      }
    }
  }

  function stopFavEmbedStreams() {
    disconnectFavEmbedObserver();
    const roots = [favoritesPersistEl, currentBody()].filter(Boolean);
    for (const root of roots) {
      for (const iframe of root.querySelectorAll(".fav-embed-iframe")) {
        try { iframe.src = "about:blank"; } catch {}
      }
    }
  }

  function closeEmbedExpand() {
    if (!embedExpandState) return;
    const { cardEl, placeholder, restoreFocus } = embedExpandState;
    embedExpandState = null;
    document.body.classList.remove("fav-embed-expanded-open");
    cardEl.classList.remove("fav-embed-expanded");
    const closeBtn = cardEl.querySelector(".fav-embed-close-expand");
    if (closeBtn) closeBtn.hidden = true;
    if (placeholder?.parentNode) {
      placeholder.parentNode.insertBefore(cardEl, placeholder);
      placeholder.remove();
    }
    try { restoreFocus?.focus?.(); } catch {}
  }

  function expandEmbedCard(cardEl, triggerBtn) {
    if (!cardEl || embedExpandState) return;
    const placeholder = ce("div", "fav-embed-expand-placeholder");
    placeholder.style.height = cardEl.offsetHeight + "px";
    placeholder.className = "fav-embed-expand-placeholder " + Array.from(cardEl.classList).filter((c) => c.startsWith("fav-size-")).join(" ");
    cardEl.parentNode.insertBefore(placeholder, cardEl);
    document.body.appendChild(cardEl);
    cardEl.classList.add("fav-embed-expanded");
    document.body.classList.add("fav-embed-expanded-open");
    let closeBtn = cardEl.querySelector(".fav-embed-close-expand");
    if (!closeBtn) {
      closeBtn = ce("button", "fav-embed-close-expand");
      closeBtn.type = "button";
      closeBtn.textContent = "Close";
      closeBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        closeEmbedExpand();
      });
      cardEl.appendChild(closeBtn);
    }
    closeBtn.hidden = false;
    embedExpandState = { cardEl, placeholder, restoreFocus: triggerBtn || document.activeElement };
    closeBtn.focus();
  }

  function observeFavEmbedCard(card) {
    if (!("IntersectionObserver" in window)) {
      const iframe = card.querySelector(".fav-embed-iframe");
      const url = card.dataset.embedUrl;
      if (iframe && url && card.dataset.blocked !== "1") iframe.src = url;
      return;
    }
    if (!favEmbedObserver) {
      favEmbedObserver = new IntersectionObserver((entries) => {
        for (const entry of entries) {
          const tile = entry.target;
          const iframe = tile.querySelector(".fav-embed-iframe");
          const url = tile.dataset.embedUrl;
          if (!iframe || !url || tile.dataset.blocked === "1") continue;
          if (entry.isIntersecting) {
            if (!iframe.src || iframe.src === "about:blank" || iframe.src.endsWith("about:blank")) iframe.src = url;
          }
        }
      }, { root: null, rootMargin: "80px", threshold: 0.05 });
    }
    favEmbedObserver.observe(card);
  }

  function formatTimeCardParts(style, now = new Date()) {
    const withSeconds = style === "time_seconds";
    const hour24 = typeof browserHour24 === "function" && browserHour24();
    // One path for every clock: the hub's zone, or the hub's offset when a
    // phone ignores that zone. Never a second, offset-only path that would
    // skip daylight saving.
    const zone = typeof hubClockZone === "function" ? hubClockZone() : "";
    const bag = typeof hubWallBag === "function" ? hubWallBag(now.getTime(), zone, withSeconds) : null;
    if (!bag) return { time: "", ampm: "", date: "", showDate: style === "time_date" };
    const minute = bag.minute || "00";
    let time;
    let ampm = "";
    if (hour24) time = String(bag.hour24).padStart(2, "0") + ":" + minute;
    else {
      ampm = bag.hour24 >= 12 ? "PM" : "AM";
      time = (bag.hour24 % 12 || 12) + ":" + minute;
    }
    if (withSeconds && bag.second) time += ":" + bag.second;
    const date = style === "time_date" && bag.weekday
      ? bag.weekday + ", " + bag.month + " " + bag.day
      : "";
    return { time, ampm, date, showDate: style === "time_date" };
  }

  function paintTimeCardElements(root, style, now = new Date()) {
    if (!root) return;
    const parts = formatTimeCardParts(style, now);
    root.dataset.style = style;
    const clock = root.querySelector(".fav-time-clock");
    const dateEl = root.querySelector(".fav-time-date");
    if (clock) {
      clock.textContent = "";
      clock.appendChild(document.createTextNode(parts.time));
      if (parts.ampm) {
        const ampm = ce("span", "fav-time-ampm");
        ampm.textContent = parts.ampm;
        clock.appendChild(ampm);
      }
    }
    if (dateEl) {
      dateEl.hidden = !parts.showDate;
      dateEl.textContent = parts.date;
    }
  }

  function tickFavoriteTimeCards() {
    if (!isFavoritesPersistActive() || favoritesReorderActive) return;
    const now = new Date();
    const root = tabMode ? favoritesPersistEl : currentBody();
    if (!root) return;
    for (const card of root.querySelectorAll(".fav-time-card")) {
      paintTimeCardElements(card, card.dataset.style || "time", now);
    }
  }

  function stopFavoriteTimeTicker() {
    if (timeTickTimer) {
      clearInterval(timeTickTimer);
      timeTickTimer = null;
    }
  }

  function startFavoriteTimeTicker() {
    stopFavoriteTimeTicker();
    if (!timeCards.length) return;
    tickFavoriteTimeCards();
    timeTickTimer = setInterval(tickFavoriteTimeCards, 1000);
  }

  const FAV_TILE_MENU_SELECTOR = ".fav-time-menu, .fav-embed-menu, .fav-notif-menu, .fav-html-menu";

  function favTileMenuButtonFor(menu) {
    const actions = menu?.parentElement;
    if (!actions) return null;
    return actions.querySelector(".fav-time-menu-btn, .fav-embed-menu-btn, .fav-notif-menu-btn, .fav-html-menu-btn");
  }

  function closeFavTileOverflowMenu(menu, menuBtn) {
    if (!menu) return;
    menu.hidden = true;
    if (menuBtn) menuBtn.setAttribute("aria-expanded", "false");
    if (menu._outsideCleanup) {
      menu._outsideCleanup();
      menu._outsideCleanup = null;
    }
  }

  function closeAllOpenFavTileOverflowMenus() {
    for (const menu of document.querySelectorAll(FAV_TILE_MENU_SELECTOR)) {
      if (menu.hidden) continue;
      closeFavTileOverflowMenu(menu, favTileMenuButtonFor(menu));
    }
  }

  function toggleFavTileOverflowMenu(menuBtn, menu) {
    if (!menu.hidden) {
      closeFavTileOverflowMenu(menu, menuBtn);
      return;
    }
    closeAllOpenFavTileOverflowMenus();
    menu.hidden = false;
    menuBtn.setAttribute("aria-expanded", "true");
    const onOutside = (e) => {
      if (menu.contains(e.target) || menuBtn.contains(e.target)) return;
      closeFavTileOverflowMenu(menu, menuBtn);
    };
    const onKey = (e) => {
      if (e.key === "Escape") closeFavTileOverflowMenu(menu, menuBtn);
    };
    setTimeout(() => {
      document.addEventListener("click", onOutside);
      document.addEventListener("keydown", onKey);
    }, 0);
    menu._outsideCleanup = () => {
      document.removeEventListener("click", onOutside);
      document.removeEventListener("keydown", onKey);
    };
  }

  function makeTimeFavoriteCard(card) {
    const style = normalizeTimeStyle(card.style);
    const el = ce("article", "fav-time-card");
    el.dataset.timeId = card.id;
    el.dataset.style = style;
    el.setAttribute("aria-label", TIME_STYLE_LABELS[style] || "Time");

    const actions = ce("div", "fav-time-actions");
    const menuBtn = ce("button", "fav-time-menu-btn");
    menuBtn.type = "button";
    menuBtn.setAttribute("aria-label", "Time tile options");
    menuBtn.setAttribute("aria-haspopup", "menu");
    menuBtn.textContent = "\u22ef";
    const menu = ce("div", "fav-time-menu");
    menu.hidden = true;
    menu.setAttribute("role", "menu");
    const editBtn = ce("button", "fav-time-menu-item");
    editBtn.type = "button";
    editBtn.setAttribute("role", "menuitem");
    editBtn.textContent = "Edit";
    editBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      closeFavTileOverflowMenu(menu, menuBtn);
      openTimeTileEditor(card);
    });
    const delBtn = ce("button", "fav-time-menu-item danger");
    delBtn.type = "button";
    delBtn.setAttribute("role", "menuitem");
    delBtn.textContent = "Delete";
    delBtn.addEventListener("click", async (e) => {
      e.stopPropagation();
      closeFavTileOverflowMenu(menu, menuBtn);
      const ok = await confirmAction({ message: "Delete this time tile?", confirmLabel: "Delete", danger: true });
      if (ok) await deleteTimeCard(card.id);
    });
    menu.appendChild(editBtn);
    menu.appendChild(delBtn);
    menuBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      toggleFavTileOverflowMenu(menuBtn, menu);
    });
    actions.appendChild(menuBtn);
    actions.appendChild(menu);
    el.appendChild(actions);

    const body = ce("div", "fav-time-body");
    const clock = ce("div", "fav-time-clock");
    const dateEl = ce("div", "fav-time-date");
    body.appendChild(clock);
    body.appendChild(dateEl);
    el.appendChild(body);
    paintTimeCardElements(el, style);
    return el;
  }

  async function timeCardsApi(payload) {
    try {
      const r = await fetch(withToken("time-cards"), {
        method: "POST",
        cache: "no-store",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify(payload),
      });
      const body = await r.json().catch(() => ({}));
      if (!r.ok) {
        flash(String(body?.error || "Could not save time tile"), true);
        return null;
      }
      applyEmbedConfigFromData({ config: body }, { allowDuringReorder: true });
      return body;
    } catch {
      flash("Could not save time tile", true);
      return null;
    }
  }

  async function deleteTimeCard(id) {
    const body = await timeCardsApi({ action: "delete", id });
    if (!body) return false;
    if (currentCategory() === "favorites") renderFavoritesPopup();
    updateQuickNavVisibility();
    flash("Time tile deleted");
    return true;
  }

  function closeTimeTileEditor() {
    const popup = document.getElementById("fav-time-editor");
    if (!popup) return;
    timeEditorOpen = false;
    syncEmbedStateToMld();
    if (popup._previewTimer) {
      clearInterval(popup._previewTimer);
      popup._previewTimer = null;
    }
    popup.classList.remove("open");
    popup.hidden = true;
  }

  function openTimeTileEditor(existing) {
    let popup = document.getElementById("fav-time-editor");
    if (!popup) {
      popup = ce("div", "confirm-popup fav-time-editor");
      popup.id = "fav-time-editor";
      popup.hidden = true;
      popup.setAttribute("role", "dialog");
      popup.setAttribute("aria-modal", "true");
      popup.setAttribute("aria-labelledby", "fav-time-editor-title");
      const panel = ce("div", "confirm-panel fav-embed-editor-panel");
      const heading = ce("h2", "fav-embed-editor-heading");
      heading.id = "fav-time-editor-title";
      heading.textContent = "Time tile";
      const help = ce("p", "fav-embed-editor-help");
      help.textContent = "Uses this device\u2019s clock. Choose how the time should look.";
      const preview = ce("div", "fav-time-preview");
      const previewClock = ce("div", "fav-time-clock");
      const previewDate = ce("div", "fav-time-date");
      preview.appendChild(previewClock);
      preview.appendChild(previewDate);
      const list = ce("div", "fav-time-style-list");
      list.setAttribute("role", "radiogroup");
      list.setAttribute("aria-label", "Time style");
      const styleInputs = [];
      for (const key of ["time", "time_seconds", "time_date"]) {
        const opt = ce("label", "fav-time-style-option");
        opt.setAttribute("role", "radio");
        const input = ce("input");
        input.type = "radio";
        input.name = "fav-time-style";
        input.value = key;
        const label = ce("span", "fav-time-style-label");
        label.textContent = TIME_STYLE_LABELS[key];
        opt.appendChild(input);
        opt.appendChild(label);
        list.appendChild(opt);
        styleInputs.push({ opt, input });
      }
      const err = ce("div", "fav-embed-editor-error");
      err.hidden = true;
      const actions = ce("div", "confirm-actions");
      const cancel = ce("button", "ghost-btn confirm-cancel");
      cancel.type = "button";
      cancel.textContent = "Cancel";
      const save = ce("button", "confirm-btn");
      save.type = "button";
      save.textContent = "Save";
      actions.appendChild(cancel);
      actions.appendChild(save);
      panel.appendChild(heading);
      panel.appendChild(help);
      panel.appendChild(preview);
      panel.appendChild(list);
      panel.appendChild(err);
      panel.appendChild(actions);
      popup.appendChild(panel);
      appendPopup(popup);
      popup._preview = preview;
      popup._err = err;
      popup._save = save;
      popup._styleInputs = styleInputs;
      const selectedStyle = () => {
        const hit = styleInputs.find((x) => x.input.checked);
        return hit ? hit.input.value : "time";
      };
      const syncPreview = () => {
        const style = selectedStyle();
        for (const { opt, input } of styleInputs) {
          opt.setAttribute("aria-checked", input.checked ? "true" : "false");
        }
        paintTimeCardElements(preview, style);
      };
      popup._syncPreview = syncPreview;
      for (const { input } of styleInputs) {
        input.addEventListener("change", syncPreview);
      }
      cancel.addEventListener("click", () => closeTimeTileEditor());
      bindPopupDismiss(popup, null, null, () => closeTimeTileEditor());
      document.addEventListener("keydown", (e) => {
        if (e.key === "Escape" && popup.classList.contains("open")) closeTimeTileEditor();
      });
      save.addEventListener("click", async () => {
        const style = normalizeTimeStyle(selectedStyle());
        if (!popup._existing && timeCards.length >= MAX_TIME_CARDS) {
          err.hidden = false;
          err.textContent = "Time tile limit reached (" + MAX_TIME_CARDS + ")";
          return;
        }
        err.hidden = true;
        save.disabled = true;
        const payload = popup._existing
          ? { action: "update", id: popup._existing.id, style, size: popup._existing.size || "square" }
          : { action: "create", style, size: "square" };
        const body = await timeCardsApi(payload);
        save.disabled = false;
        if (!body) return;
        closeTimeTileEditor();
        if (currentCategory() === "favorites") renderFavoritesPopup();
        updateQuickNavVisibility();
        flash(popup._existing ? "Time tile updated" : "Time tile added");
      });
    }
    timeEditorOpen = true;
    syncEmbedStateToMld();
    popup._existing = existing || null;
    popup._err.hidden = true;
    const style = normalizeTimeStyle(existing?.style || "time");
    for (const { input } of popup._styleInputs) {
      input.checked = input.value === style;
    }
    popup._syncPreview();
    if (popup._previewTimer) clearInterval(popup._previewTimer);
    popup._previewTimer = setInterval(() => popup._syncPreview(), 1000);
    popup.hidden = false;
    popup.classList.add("open");
    const focusInput = popup._styleInputs.find((x) => x.input.checked)?.input || popup._styleInputs[0]?.input;
    focusInput?.focus();
  }

  function makeEmbedFavoriteCard(card) {
    const el = ce("article", "fav-embed-card");
    el.dataset.embedId = card.id;
    el.dataset.embedUrl = card.url;
    const title = normalizeEmbedTitle(card.title, card.url);
    const head = ce("div", "fav-embed-head");
    const titleEl = ce("div", "fav-embed-title");
    titleEl.textContent = title;
    head.appendChild(titleEl);
    const actions = ce("div", "fav-embed-actions");
    const openBtn = ce("a", "fav-embed-open");
    openBtn.href = card.url;
    openBtn.target = "_blank";
    openBtn.rel = "noopener noreferrer";
    openBtn.textContent = "Open";
    openBtn.setAttribute("aria-label", "Open " + title + " externally");
    const expandBtn = ce("button", "fav-embed-expand");
    expandBtn.type = "button";
    expandBtn.textContent = "Expand";
    expandBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      hapticTap();
      expandEmbedCard(el, expandBtn);
    });
    const menuBtn = ce("button", "fav-embed-menu-btn");
    menuBtn.type = "button";
    menuBtn.setAttribute("aria-label", "Embed options");
    menuBtn.setAttribute("aria-haspopup", "menu");
    menuBtn.textContent = "\u22ef";
    const menu = ce("div", "fav-embed-menu");
    menu.hidden = true;
    menu.setAttribute("role", "menu");
    const editBtn = ce("button", "fav-embed-menu-item");
    editBtn.type = "button";
    editBtn.setAttribute("role", "menuitem");
    editBtn.textContent = "Edit";
    editBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      closeFavTileOverflowMenu(menu, menuBtn);
      openEmbedEditor(card);
    });
    const delBtn = ce("button", "fav-embed-menu-item danger");
    delBtn.type = "button";
    delBtn.setAttribute("role", "menuitem");
    delBtn.textContent = "Delete";
    delBtn.addEventListener("click", async (e) => {
      e.stopPropagation();
      closeFavTileOverflowMenu(menu, menuBtn);
      const ok = await confirmAction({ message: "Delete this embed card?", confirmLabel: "Delete", danger: true });
      if (ok) await deleteEmbedCard(card.id);
    });
    menu.appendChild(editBtn);
    menu.appendChild(delBtn);
    menuBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      toggleFavTileOverflowMenu(menuBtn, menu);
    });
    actions.appendChild(openBtn);
    actions.appendChild(expandBtn);
    actions.appendChild(menuBtn);
    actions.appendChild(menu);
    head.appendChild(actions);
    el.appendChild(head);

    const media = ce("div", "fav-embed-media");
    const hint = ce("div", "fav-embed-hint");
    hint.textContent = "Blank or refused? Use the provider\u2019s iframe embed link, then Open.";
    const sameOrigin = isSameOriginEmbedUrl(card.url);
    if (sameOrigin) {
      el.dataset.blocked = "1";
      const blocked = ce("div", "fav-embed-blocked");
      blocked.textContent = "Same-origin URLs cannot be embedded here for security. Use Open instead.";
      media.appendChild(blocked);
      media.appendChild(hint);
    } else {
      const iframe = ce("iframe", "fav-embed-iframe");
      iframe.setAttribute("title", title);
      iframe.loading = "lazy";
      iframe.referrerPolicy = "no-referrer";
      iframe.setAttribute("sandbox", "allow-scripts allow-same-origin allow-forms allow-popups allow-popups-to-escape-sandbox");
      iframe.src = "about:blank";
      iframe.dataset.embedUrl = card.url;
      media.appendChild(iframe);
      media.appendChild(hint);
    }
    el.appendChild(media);
    if (!sameOrigin) observeFavEmbedCard(el);
    return el;
  }

  async function embedCardsApi(payload) {
    try {
      const r = await fetch(withToken("embed-cards"), {
        method: "POST",
        cache: "no-store",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify(payload),
      });
      const body = await r.json().catch(() => ({}));
      if (!r.ok) {
        flash(String(body?.error || "Could not save embed"), true);
        return null;
      }
      applyEmbedConfigFromData({ config: body }, { allowDuringReorder: true });
      return body;
    } catch {
      flash("Could not save embed", true);
      return null;
    }
  }

  async function deleteEmbedCard(id) {
    discardEmbedIframe(id);
    const body = await embedCardsApi({ action: "delete", id });
    if (!body) return false;
    closeEmbedExpand();
    if (currentCategory() === "favorites") renderFavoritesPopup();
    updateQuickNavVisibility();
    flash("Embed deleted");
    return true;
  }

  function closeEmbedEditor() {
    const popup = document.getElementById("fav-embed-editor");
    if (!popup) return;
    embedEditorOpen = false;
    syncEmbedStateToMld();
    popup.classList.remove("open");
    popup.hidden = true;
    if (popup._previewFrame) popup._previewFrame.src = "about:blank";
  }

  function openEmbedEditor(existing) {
    let popup = document.getElementById("fav-embed-editor");
    if (!popup) {
      popup = ce("div", "confirm-popup fav-embed-editor");
      popup.id = "fav-embed-editor";
      popup.hidden = true;
      popup.setAttribute("role", "dialog");
      popup.setAttribute("aria-modal", "true");
      popup.setAttribute("aria-labelledby", "fav-embed-editor-title");
      const panel = ce("div", "confirm-panel fav-embed-editor-panel");
      const heading = ce("h2", "fav-embed-editor-heading");
      heading.id = "fav-embed-editor-title";
      heading.textContent = "Embed card";
      const help = ce("p", "fav-embed-editor-help");
      help.textContent = "Paste an HTTPS iframe embed URL (or iframe code). Normal website pages often refuse embedding.";
      const titleLabel = ce("label", "fav-embed-field");
      const titleSpan = ce("span");
      titleSpan.textContent = "Title (optional)";
      const titleInput = ce("input", "topbar-overflow-input fav-embed-title-input");
      titleInput.type = "text";
      titleInput.maxLength = MAX_EMBED_TITLE;
      titleLabel.appendChild(titleSpan);
      titleLabel.appendChild(titleInput);
      const urlLabel = ce("label", "fav-embed-field");
      const urlSpan = ce("span");
      urlSpan.textContent = "HTTPS embed URL or iframe code";
      const urlInput = ce("textarea", "fav-embed-url-input");
      urlInput.rows = 4;
      urlLabel.appendChild(urlSpan);
      urlLabel.appendChild(urlInput);
      const err = ce("div", "fav-embed-editor-error");
      err.hidden = true;
      const previewWrap = ce("div", "fav-embed-editor-preview");
      previewWrap.hidden = true;
      const previewFrame = ce("iframe", "fav-embed-editor-preview-frame");
      previewFrame.setAttribute("sandbox", "allow-scripts allow-same-origin allow-forms allow-popups allow-popups-to-escape-sandbox");
      previewFrame.referrerPolicy = "no-referrer";
      previewFrame.title = "Embed preview";
      previewWrap.appendChild(previewFrame);
      const actions = ce("div", "confirm-actions");
      const cancel = ce("button", "ghost-btn confirm-cancel");
      cancel.type = "button";
      cancel.textContent = "Cancel";
      const save = ce("button", "confirm-btn");
      save.type = "button";
      save.textContent = "Save";
      actions.appendChild(cancel);
      actions.appendChild(save);
      panel.appendChild(heading);
      panel.appendChild(help);
      panel.appendChild(titleLabel);
      panel.appendChild(urlLabel);
      panel.appendChild(err);
      panel.appendChild(previewWrap);
      panel.appendChild(actions);
      popup.appendChild(panel);
      appendPopup(popup);
      popup._titleInput = titleInput;
      popup._urlInput = urlInput;
      popup._err = err;
      popup._previewWrap = previewWrap;
      popup._previewFrame = previewFrame;
      popup._save = save;
      cancel.addEventListener("click", () => closeEmbedEditor());
      bindPopupDismiss(popup, null, null, () => closeEmbedEditor());
      document.addEventListener("keydown", (e) => {
        if (e.key === "Escape" && popup.classList.contains("open")) closeEmbedEditor();
      });
      const refreshPreview = () => {
        const parsed = parseEmbedInput(urlInput.value);
        if (!parsed.ok) {
          err.hidden = false;
          err.textContent = parsed.error;
          previewWrap.hidden = true;
          previewFrame.src = "about:blank";
          return null;
        }
        if (isSameOriginEmbedUrl(parsed.url)) {
          err.hidden = false;
          err.textContent = "Same-origin URLs cannot be embedded for security.";
          previewWrap.hidden = true;
          previewFrame.src = "about:blank";
          return null;
        }
        err.hidden = true;
        previewWrap.hidden = false;
        previewFrame.src = parsed.url;
        return parsed.url;
      };
      urlInput.addEventListener("input", () => { refreshPreview(); });
      save.addEventListener("click", async () => {
        const parsed = parseEmbedInput(urlInput.value);
        if (!parsed.ok) {
          err.hidden = false;
          err.textContent = parsed.error;
          return;
        }
        if (isSameOriginEmbedUrl(parsed.url)) {
          err.hidden = false;
          err.textContent = "Same-origin URLs cannot be embedded for security.";
          return;
        }
        if (!popup._existing && embedCards.length >= MAX_EMBED_CARDS) {
          err.hidden = false;
          err.textContent = "Embed card limit reached (" + MAX_EMBED_CARDS + ")";
          return;
        }
        save.disabled = true;
        if (popup._existing && popup._existing.url !== parsed.url) {
          discardEmbedIframe(popup._existing.id);
        }
        const payload = popup._existing
          ? { action: "update", id: popup._existing.id, title: titleInput.value, url: parsed.url, size: popup._existing.size || "tall" }
          : { action: "create", title: titleInput.value, url: parsed.url, size: "tall" };
        const body = await embedCardsApi(payload);
        save.disabled = false;
        if (!body) return;
        closeEmbedEditor();
        if (currentCategory() === "favorites") renderFavoritesPopup();
        updateQuickNavVisibility();
        flash(popup._existing ? "Embed updated" : "Embed added");
      });
    }
    embedEditorOpen = true;
    syncEmbedStateToMld();
    popup._existing = existing || null;
    popup._titleInput.value = existing?.title || "";
    popup._urlInput.value = existing?.url || "";
    popup._err.hidden = true;
    popup._previewWrap.hidden = true;
    popup._previewFrame.src = "about:blank";
    popup.hidden = false;
    popup.classList.add("open");
    popup._urlInput.focus();
    if (existing?.url) popup._urlInput.dispatchEvent(new Event("input"));
  }

  function renderFavoritesEmptyState(body) {
    const wrap = ce("div", "fav-empty");
    const p = ce("p");
    p.textContent = "Tap the star on any device to add it here, or add an embedded, time, notifications, or HTML tile.";
    const actions = ce("div", "fav-empty-actions");
    const addEmbedBtn = ce("button", "confirm-btn fav-add-embed-btn");
    addEmbedBtn.type = "button";
    addEmbedBtn.textContent = "Add embedded";
    addEmbedBtn.addEventListener("click", () => {
      hapticTap();
      openEmbedEditor(null);
    });
    const addTimeBtn = ce("button", "ghost-btn fav-add-time-btn");
    addTimeBtn.type = "button";
    addTimeBtn.textContent = "Add time";
    addTimeBtn.addEventListener("click", () => {
      hapticTap();
      openTimeTileEditor(null);
    });
    const addNotifBtn = ce("button", "ghost-btn fav-add-notif-btn");
    addNotifBtn.type = "button";
    addNotifBtn.textContent = "Add notifications";
    addNotifBtn.addEventListener("click", () => {
      hapticTap();
      void addNotificationTile();
    });
    const addHtmlBtn = ce("button", "ghost-btn fav-add-html-btn");
    addHtmlBtn.type = "button";
    addHtmlBtn.textContent = "Add HTML";
    addHtmlBtn.addEventListener("click", () => {
      hapticTap();
      postCall("openHtmlTilePicker");
    });
    actions.appendChild(addEmbedBtn);
    actions.appendChild(addTimeBtn);
    actions.appendChild(addNotifBtn);
    actions.appendChild(addHtmlBtn);
    wrap.appendChild(p);
    wrap.appendChild(actions);
    body.appendChild(wrap);
  }

  function refreshFavoritesPopup() {
    if (!isFavoritesPersistActive()) return;
    if (favoritesReorderActive) return;
    if (embedEditorOpen || timeEditorOpen || embedExpandState) return;
    const entries = getFavoriteEntries();
    const sig = favoritesPopupSignature();
    const body = tabMode ? ensureFavoritesPersistPanel() : (currentBody());
    const grid = body.querySelector(".quick-fav-grid");
    if (!grid || sig !== favPopupSig || !favoritesGridSizesMatch(entries, grid)) {
      renderFavoritesPopup();
      return;
    }
    for (const entry of getFavoriteEntries()) {
      if (entry.type === "embed" || entry.type === "html" || entry.type === "time") continue;
      if (entry.type === "thermostat") {
        const t = thermostats.find((x) => x.i === entry.dev.i) || entry.dev;
        updateQuickTstatCard(t, favTstatMap);
      } else if (entry.type === "sensor") {
        const listFn = globalThis.__MLD?.mergedSensorList;
        const merged = typeof listFn === "function" ? listFn() : [];
        const dev = merged.find((x) => x.i === entry.dev.i) || entry.dev;
        if (typeof updateSensorCard === "function") updateSensorCard(dev);
        else globalThis.__MLD?.updateSensorCard?.(dev);
      } else if (entry.type === "music") {
        const mp = music.find((x) => x.i === entry.dev.i) || entry.dev;
        updateFavoriteMusicRow(mp);
      } else if (entry.type === "lock") {
        const lk = locks.find((x) => x.i === entry.dev.i) || entry.dev;
        updateFavoriteLockRow(lk);
      } else if (entry.type === "garage") {
        const door = garageDoors.find((x) => x.i === entry.dev.i) || entry.dev;
        updateFavoriteGarageRow(door);
      } else if (entry.type === "shade") {
        const sh = windowShades.find((x) => x.i === entry.dev.i) || entry.dev;
        updateFavoriteShadeTile(sh);
      } else if (entry.type === "fan") {
        const f = ceilingFans.find((x) => x.i === entry.dev.i) || entry.dev;
        updateFanTile(f);
      }
    }
    updateStates();
    if (favTstatModeMenu) repositionFavoriteTstatModeMenu();
  }

  /** Soft open: keep existing embed iframes when layout unchanged (tab mode). */
  function showFavoritesPanel() {
    if (!tabMode) {
      // Popup mode still uses the shared popup body (iframes reload on reopen).
      renderFavoritesPopup();
      return;
    }
    setFavoritesPersistVisible(true);
    const body = ensureFavoritesPersistPanel();
    const entries = getFavoriteEntries();
    const sig = favoritesPopupSignature();
    const grid = body.querySelector(".quick-fav-grid");
    if (
      !favoritesReorderActive &&
      !embedEditorOpen &&
      !timeEditorOpen &&
      !embedExpandState &&
      grid &&
      sig === favPopupSig &&
      favoritesGridSizesMatch(entries, grid)
    ) {
      refreshFavoritesPopup();
      startFavoriteTimeTicker();
      return;
    }
    renderFavoritesPopup();
  }

  function favoritesRenderTarget() {
    if (tabMode) return ensureFavoritesPersistPanel();
    const popup = ensureQuickPopup();
    syncQuickPopupWidthForOpen(popup);
    return popup._body;
  }

  function renderFavoritesPopup() {
    closeFavoriteTstatModeMenu();
    closeAllOpenFavTileOverflowMenus();
    if (!favoritesReorderActive) closeEmbedExpand();
    const body = favoritesRenderTarget();
    if (tabMode) setFavoritesPersistVisible(true);
    if (!tabMode || activeTab !== "favorites") {
      const popup = ensureQuickPopup();
      syncQuickPopupWidthForOpen(popup);
    }
    if (tabMode) {
      setQuickBodyClass(body, "quick-body quick-body-favorites");
      body.classList.add("favorites-persist", "tab-view", "tab-body");
    } else {
      setQuickBodyClass(body, "quick-body quick-body-favorites");
    }
    body.innerHTML = "";
    if (favHtmlObserver) {
      favHtmlObserver.disconnect();
      favHtmlObserver = null;
    }
    htmlTileIframes.clear();
    favDevMap.clear();
    favTstatMap.clear();
    favSensorMap.clear();
    sensorCardMap.clear();
    favMusicMap.clear();
    favLockMap.clear();
    favGarageMap.clear();
    favShadeMap.clear();
    favFanMap.clear();
    favoritesReorderEls.clear();
    const entries = getFavoriteEntries();
    if (!entries.length) {
      favPopupSig = favoritesPopupSignature();
      stopFavoriteTimeTicker();
      renderFavoritesEmptyState(body);
      return;
    }
    const grid = ce("div", "quick-fav-grid");
    if (favoritesReorderActive) {
      appendFavoriteReorderItems(grid, entries);
    } else {
      appendFavoriteEntryTiles(grid, entries);
    }
    body.appendChild(grid);
    if (favoritesReorderActive) {
      stopFavoriteTimeTicker();
      updateFavoritesMoveButtons();
    } else {
      startFavoriteTimeTicker();
    }
    updateStates();
    favPopupSig = favoritesPopupSignature();
  }

  function thermostatsListSignature() {
    return thermostats.map((t) => t.i).join(",");
  }

  function refreshThermostatsPopup() {
    if (currentCategory() !== "thermostats") return;
    if (isTstatReorderActive()) return;
    const listSig = thermostatsListSignature();
    const body = currentBody();
    if (!body.querySelector(".quick-fav-grid") || listSig !== tstatsPopupSig) {
      renderThermostatsPopup();
      return;
    }
    for (const t of thermostats) updateQuickTstatCard(t, tstatsPopupMap);
    if (favTstatModeMenu) repositionFavoriteTstatModeMenu();
  }

  function renderThermostatsPopup() {
    closeFavoriteTstatModeMenu();
    if (!inTabView()) {
      const popup = ensureQuickPopup();
      syncQuickPopupWidthForOpen(popup);
    }
    const body = currentBody();
    setQuickBodyClass(body, "quick-body quick-body-thermostats");
    body.innerHTML = "";
    tstatsPopupMap.clear();
    clearTstatReorderEls();
    tstatsPopupSig = thermostatsListSignature();
    if (!thermostats.length) {
      body.textContent = "No thermostats selected — add thermostats in the Hubitat app settings";
      return;
    }
    const sorted = sortThermostatsByOrder(thermostats, cfg.thermostatOrder);
    const grid = ce("div", "quick-fav-grid");
    for (const t of sorted) grid.appendChild(makeQuickTstatCard(t, tstatsPopupMap));
    body.appendChild(grid);
  }

  function quickNavPopupHasContent(popup) {
    switch (popup) {
      case "locks": return locks.length > 0 || garageDoors.length > 0;
      case "scenes": return scenesPopupEnabled && scenes.length > 0;
      case "hub-mode": return hubModePopupEnabled && hubModes.length > 0;
      case "security": return hsmEnabled;
      case "blinds": return windowShades.length > 0;
      case "fans": return ceilingFans.length > 0;
      case "outlets": return outletsSeparateTab && outlets.length > 0;
      case "scheduling": return schedulerEnabled;
      case "synagogue": return synagogueAvailable;
      case "sensors": {
        const listFn = globalThis.__MLD?.mergedSensorList;
        return typeof listFn === "function" && listFn().length > 0;
      }
      case "thermostats": return thermostatsPopupEnabled && thermostats.length > 0;
      case "music": return music.length > 0;
      case "cameras": return tabMode && isLocalOrigin() && cameras.length > 0;
      case "favorites": return true;
      default: return false;
    }
  }

  function updateQuickNavVisibility() {
    if (reorderMode) return;
    let anyVisible = false;
    for (const { id, popup } of QUICK_NAV) {
      const btn = document.getElementById(id);
      if (!btn) continue;
      const show = quickNavPopupHasContent(popup);
      btn.hidden = !show;
      const rec = navEls.get(popup);
      if (rec?.wrap) rec.wrap.hidden = !show;
      if (show) anyVisible = true;
    }
    // Lights tab is shown whenever tab mode is on (independent of content)
    if (tabMode && QUICK_LIGHTS_BTN) {
      QUICK_LIGHTS_BTN.hidden = false;
      const lightsRec = navEls.get("lights");
      if (lightsRec?.wrap) lightsRec.wrap.hidden = false;
      anyVisible = true;
    } else {
      const lightsRec = navEls.get("lights");
      if (lightsRec?.wrap) lightsRec.wrap.hidden = true;
    }
    const nav = document.querySelector(".quick-nav");
    if (nav) nav.hidden = !anyVisible;
    if (quickPopupOpenType && !quickNavPopupHasContent(quickPopupOpenType)) closeQuickPopup();
    if (tabMode && inTabView() && !quickNavPopupHasContent(activeTab)) showTab("lights");
    postCall("updateQuickNavScrollFade");
  }


  function refreshQuickPopupIfOpen() {
    if (inTabView()) {
      switch (activeTab) {
        case "music": renderMusicPopup(); break;
        case "cameras":
          if (isPost3Ready()) postCall("refreshCamerasPopup");
          else void activateDeferredModule("cameras");
          break;
        case "favorites": refreshFavoritesPopup(); break;
        case "thermostats": refreshThermostatsPopup(); break;
        case "sensors": refreshSensorsPopup(); break;
        case "blinds": refreshBlindsPopup(); break;
        case "fans": refreshFansPopup(); break;
        case "outlets": renderOutletsPopup(); break;
        case "scheduling":
          if (isPost3Ready()) postCall("renderSchedulerView");
          else void activateDeferredModule("scheduling");
          break;
        case "synagogue": renderSynagogueView(); break;
      }
      return;
    }
    if (!quickPopup?.classList.contains("open") || !quickPopupOpenType) return;
    switch (quickPopupOpenType) {
      case "hub-mode": renderHubModePopup(); break;
      case "locks": renderLocksPopup(); break;
      case "blinds": refreshBlindsPopup(); break;
      case "fans": refreshFansPopup(); break;
      case "music": renderMusicPopup(); break;
      case "favorites": refreshFavoritesPopup(); break;
      case "thermostats": refreshThermostatsPopup(); break;
      case "security": renderSecurityPopup(); break;
      case "sensors": refreshSensorsPopup(); break;
      case "scheduling":
        if (isPost3Ready()) postCall("renderSchedulerView");
        else void activateDeferredModule("scheduling");
        break;
      case "synagogue": renderSynagogueView(); break;
    }
  }

  function openQuickPopup(id, title) {
    cancelAllSlideGestures();
    if (colorSession) closeColorPopup(true);
    if (tstatSession) closeTstatPopup();
    closeMusicMasterPopup();
    closeFanMasterPopup();
    closeShadeMasterPopup();
    if (quickPopupOpenType === "favorites" && id !== "favorites") {
      closeEmbedExpand();
      closeEmbedEditor();
      setFavoritesPersistVisible(false);
    }
    const popup = ensureQuickPopup();
    syncQuickPopupRef(popup);
    syncQuickPopupWidth(popup, id);
    popup._title.textContent = title;
    popup.setAttribute("aria-label", title);
    quickPopupOpenType = id;
    switch (id) {
      case "hub-mode": renderHubModePopup(); break;
      case "scenes": renderScenesPopup(); break;
      case "favorites": showFavoritesPanel(); break;
      case "locks": renderLocksPopup(); break;
      case "blinds": refreshBlindsPopup(); break;
      case "fans": refreshFansPopup(); break;
      case "outlets": renderOutletsPopup(); break;
      case "music": renderMusicPopup(); break;
      case "security": renderSecurityPopup(); break;
      case "sensors": renderSensorsPopup(); break;
      case "thermostats": renderThermostatsPopup(); break;
      case "scheduling":
        void activateDeferredModule("scheduling");
        break;
      case "synagogue":
        renderSynagogueView();
        break;
      default:
        popup._body.className = "quick-body";
        popup._body.textContent = "Coming soon";
    }
    popup.hidden = false;
    popup.classList.add("open");
    popup.querySelector(".quick-close").focus();
    updateCurrentCategoryTitle();
    updateExpandAllBtn();
    updateReorderMenuLabel();
  }

  function closeQuickPopup() {
    closeFavoriteTstatModeMenu();
    const wasFavorites = quickPopupOpenType === "favorites";
    const popup = quickPopup || (globalThis.__MLD && globalThis.__MLD.quickPopup) || document.querySelector(".quick-popup");
    if (!popup) return;
    syncQuickPopupRef(popup);
    popup.hidden = true;
    popup.classList.remove("open");
    popup.classList.remove("quick-popup-wide");
    popup.classList.remove("quick-popup-hub-mode");
    quickPopupOpenType = null;
    updateReorderMenuLabel();
    if (wasFavorites) {
      closeEmbedExpand();
      closeEmbedEditor();
      setFavoritesPersistVisible(false);
      // Keep favPopupSig + panel DOM so embeds survive reopen / tab return.
    } else {
      favDevMap.clear();
      favTstatMap.clear();
      favSensorMap.clear();
      favMusicMap.clear();
      favLockMap.clear();
      favGarageMap.clear();
      favShadeMap.clear();
      favFanMap.clear();
      favPopupSig = "";
    }
    fansPopupMap.clear();
    fansPopupSig = "";
    shadePopupMap.clear();
    blindsPopupSig = "";
    tstatsPopupMap.clear();
    tstatsPopupSig = "";
    sensorCardMap.clear();
    sensorsPopupSig = "";
    sensorTypeFilter.clear();
    sensorFilterOpen = false;
    sensorFilterChipsEl = null;
    sensorFilterBtnEl = null;
    sensorFilterEmptyEl = null;
    updateCurrentCategoryTitle();
    updateExpandAllBtn();
  }

  // ---------- tab mode helpers ----------
  function ensureTabView() {
    if (tabViewEl) return tabViewEl;
    tabViewEl = ce("div", "tab-view");
    tabViewEl.hidden = true;
    // place it right after the rooms main element
    if (ROOMS_EL && ROOMS_EL.parentNode) ROOMS_EL.parentNode.insertBefore(tabViewEl, ROOMS_EL.nextSibling);
    return tabViewEl;
  }

  function setQuickBodyClass(body, classes) {
    if (body === tabViewEl || body === favoritesPersistEl) {
      body.className = (body === favoritesPersistEl ? "favorites-persist " : "") + "tab-view " + classes + " tab-body";
    } else {
      body.className = classes;
    }
  }

  function currentBody() {
    if (isFavoritesPersistActive()) return ensureFavoritesPersistPanel();
    if (tabMode && activeTab !== "lights") return ensureTabView();
    return ensureQuickPopup()._body;
  }

  function currentCategory() {
    // Locks / security / hub-mode / scenes are overlay popups, not tabs. When one is
    // open, prefer it over the underlying tab (e.g. Favorites) so optimistic UI
    // refreshes the visible popup instead of only the hidden tab.
    if (quickPopupOpenType && !TAB_CATEGORIES.has(quickPopupOpenType)) return quickPopupOpenType;
    if (tabMode && activeTab !== "lights") return activeTab;
    return quickPopupOpenType;
  }

  const POPUP_LABELS = {};
  for (const { popup, title } of QUICK_NAV) POPUP_LABELS[popup] = title;

  function currentCategoryLabel() {
    const cat = quickPopupOpenType || (tabMode && activeTab !== "lights" ? activeTab : null);
    if (!cat) return "Lights";
    return POPUP_LABELS[cat] || TAB_LABELS[cat] || cat;
  }

  function updateCurrentCategoryTitle() {
    if (CURRENT_CATEGORY_TITLE_EL) CURRENT_CATEGORY_TITLE_EL.textContent = currentCategoryLabel();
  }

  function renderSynagogueView() {
    const body = currentBody();
    if (!body) return;
    if (body.querySelector(".synagogue-slot")) return;
    setQuickBodyClass(body, "quick-body quick-body-synagogue");
    body.innerHTML = "";
    const host = ce("div", "synagogue-slot");
    body.appendChild(host);
    if (globalThis.mldSynagogue?.mount) globalThis.mldSynagogue.mount(host);
    else host.textContent = "Synagogue did not load. Install mDash Synagogue, then reload this page.";
  }

  function applyDefaultTabIfNeeded() {
    if (defaultTabApplied || !tabMode) return;
    defaultTabApplied = true;
    const id = normalizeDefaultTabId(cfg.defaultTab);
    if (id === "lights") return;
    if (quickNavPopupHasContent(id)) showTab(id);
  }

  function showTab(id) {
    if (id === "cameras" && !isLocalOrigin()) id = "lights";
    if (colorSession) closeColorPopup(true);
    if (tstatSession) closeTstatPopup();
    if (musicMasterPopup && musicMasterPopup.classList.contains("open")) closeMusicMasterPopup();
    if (fanMasterPopup && fanMasterPopup.classList.contains("open")) closeFanMasterPopup();
    if (shadeMasterPopup && shadeMasterPopup.classList.contains("open")) closeShadeMasterPopup();
    if (quickPopup && quickPopup.classList.contains("open")) closeQuickPopup();
    if (activeTab === "cameras" && id !== "cameras") postCall("stopCamerasStreams");
    if (activeTab === "favorites" && id !== "favorites") {
      closeEmbedExpand();
      closeEmbedEditor();
      setFavoritesPersistVisible(false);
    }
    const tabChanged = id !== activeTab;
    if (tabChanged && SEARCH_EL) {
      SEARCH_EL.value = "";
      collapsedBeforeSearch = null;
      sensorCollapsedBeforeSearch = null;
    }
    activeTab = id;
    ensureTabView();
    ensureFavoritesPersistPanel();
    const nonLights = id !== "lights";
    const showFav = nonLights && id === "favorites";
    if (ROOMS_EL) ROOMS_EL.hidden = nonLights;
    if (tabViewEl) tabViewEl.hidden = !nonLights || showFav;
    setFavoritesPersistVisible(showFav);
    if (ALL_ON_TRACK) ALL_ON_TRACK.hidden = nonLights;
    else if (ALL_ON_BTN) ALL_ON_BTN.hidden = nonLights;
    if (ALL_OFF_TRACK) ALL_OFF_TRACK.hidden = nonLights;
    else if (ALL_OFF_BTN) ALL_OFF_BTN.hidden = nonLights;
    if (CENTRAL_TSTAT_BTN) CENTRAL_TSTAT_BTN.hidden = !(tabMode && id === "thermostats");
    if (CENTRAL_MUSIC_BTN) CENTRAL_MUSIC_BTN.hidden = !(tabMode && id === "music");
    if (CENTRAL_BLINDS_BTN) CENTRAL_BLINDS_BTN.hidden = !(tabMode && id === "blinds");
    if (CENTRAL_FAN_BTN) CENTRAL_FAN_BTN.hidden = !(tabMode && id === "fans");
    if (SEARCH_EL) SEARCH_EL.placeholder = nonLights ? "Search " + (TAB_LABELS[id] || "items") : "Search lights or rooms";
    syncCamerasViewClass(tabMode && id === "cameras");
    updateCamerasLayoutMenuVisibility();
    updateSensorsOrgMenuVisibility();
    updateAddEmbedMenuVisibility();
    updateReorderMenuLabel();
    updateRenameMenuVisibility();
    updateTabActiveStates();
    if (isRenameMode() && !"lights,favorites,blinds,fans,sensors,thermostats,music".split(",").includes(id)) exitRenameMode();
    if (nonLights) {
      switch (id) {
        case "favorites": showFavoritesPanel(); break;
        case "sensors": renderSensorsPopup(); break;
        case "thermostats": renderThermostatsPopup(); break;
        case "music": renderMusicPopup(); break;
        case "cameras": void activateDeferredModule("cameras"); break;
        case "blinds": refreshBlindsPopup(); break;
        case "fans": refreshFansPopup(); break;
        case "outlets": renderOutletsPopup(); break;
        case "scheduling": void activateDeferredModule("scheduling"); break;
        case "synagogue": renderSynagogueView(); break;
      }
    }
    applySearch();
    updateExpandAllBtn();
    updateCurrentCategoryTitle();
  }

  function closeCurrentView() {
    if (tabMode && activeTab !== "lights") showTab("lights");
    else closeQuickPopup();
  }

  function setTabMode(on) {
    if (cfg.enableDrawer && !on) return; // drawer mode forces tab mode on
    cfg.enableTabs = on;
    tabMode = on;
    saveTabsPref(on);
    if (QUICK_LIGHTS_BTN) QUICK_LIGHTS_BTN.hidden = !on;
    if (!on) {
      if (activeTab === "cameras") postCall("stopCamerasStreams");
      syncCamerasViewClass(false);
      if (quickPopup && quickPopup.classList.contains("open")) closeQuickPopup();
      activeTab = "lights";
      if (ROOMS_EL) ROOMS_EL.hidden = false;
      if (tabViewEl) tabViewEl.hidden = true;
      setFavoritesPersistVisible(false);
      if (ALL_ON_TRACK) ALL_ON_TRACK.hidden = false;
      else if (ALL_ON_BTN) ALL_ON_BTN.hidden = false;
      if (ALL_OFF_TRACK) ALL_OFF_TRACK.hidden = false;
      else if (ALL_OFF_BTN) ALL_OFF_BTN.hidden = false;
      if (CENTRAL_TSTAT_BTN) CENTRAL_TSTAT_BTN.hidden = true;
      if (CENTRAL_MUSIC_BTN) CENTRAL_MUSIC_BTN.hidden = true;
      if (CENTRAL_BLINDS_BTN) CENTRAL_BLINDS_BTN.hidden = true;
      if (CENTRAL_FAN_BTN) CENTRAL_FAN_BTN.hidden = true;
      if (SEARCH_EL) SEARCH_EL.placeholder = "Search lights or rooms";
    } else {
      showTab("lights");
    }
    updateTabActiveStates();
    updateQuickNavVisibility();
    updateCurrentCategoryTitle();
    updateCamerasLayoutMenuVisibility();
    updateSensorsOrgMenuVisibility();
    updateReorderMenuLabel();
  }

  // ---------- navigation drawer ----------
  let drawerOpen = false;
  let drawerClosing = false;
  let priorTabsPref = cfg.enableTabs;
  let drawerDom = null;

  function resolveDrawerDom() {
    if (drawerDom) return drawerDom;
    const toggle = document.getElementById("drawer-toggle");
    const aside = document.getElementById("app-drawer");
    const backdrop = document.getElementById("drawer-backdrop");
    const searchSlot = aside?.querySelector(".drawer-search-slot");
    const navSlot = aside?.querySelector(".drawer-nav-slot");
    const topbar = document.querySelector(".topbar");
    if (!toggle || !aside || !backdrop || !searchSlot || !navSlot || !topbar) return null;
    drawerDom = { toggle, aside, backdrop, searchSlot, navSlot, topbar };
    return drawerDom;
  }

  function setDrawerLabels() {
    const nav = document.querySelector(".quick-nav");
    if (!nav) return;
    for (const btn of nav.querySelectorAll(".ghost-btn.icon-btn")) {
      const label = btn.getAttribute("title") || btn.getAttribute("aria-label") || "";
      if (label) btn.setAttribute("data-drawer-label", label);
    }
  }

  function openDrawer() {
    const d = resolveDrawerDom();
    if (!d || drawerOpen || drawerClosing) return;
    drawerOpen = true;
    d.aside.hidden = false;
    d.backdrop.hidden = false;
    d.toggle.setAttribute("aria-expanded", "true");
    requestAnimationFrame(() => requestAnimationFrame(() => {
      d.aside.classList.add("open");
      d.backdrop.classList.add("open");
    }));
  }

  function closeDrawer() {
    const d = resolveDrawerDom();
    if (!d || !drawerOpen) return;
    drawerOpen = false;
    drawerClosing = true;
    d.toggle.setAttribute("aria-expanded", "false");
    d.aside.classList.remove("open");
    d.backdrop.classList.remove("open");
    const finish = () => {
      if (drawerOpen) { drawerClosing = false; return; }
      d.aside.hidden = true;
      d.backdrop.hidden = true;
      drawerClosing = false;
    };
    d.aside.addEventListener("transitionend", finish, { once: true });
    setTimeout(finish, 280);
  }

  function toggleDrawer() {
    if (drawerOpen) closeDrawer();
    else { closeTopbarOverflowMenu(); openDrawer(); }
  }

  function setDrawerMode(on) {
    const d = resolveDrawerDom();
    if (!d) return;
    cfg.enableDrawer = on;
    saveDrawerPref(on);
    if (on) {
      priorTabsPref = cfg.enableTabs;
      // Relocate search + quick-nav into the drawer (listeners preserved).
      d.searchSlot.appendChild(document.querySelector(".search-wrap"));
      d.navSlot.appendChild(document.querySelector(".quick-nav"));
      setDrawerLabels();
      APP_EL?.classList.add("drawer-mode");
      d.toggle.hidden = false;
      // Force tab mode on; disable the tabs checkbox while drawer is active.
      setTabMode(true);
      if (MENU_TABS_EL) {
        MENU_TABS_EL.disabled = true;
        const label = MENU_TABS_EL.closest(".topbar-overflow-check");
        if (label) { label.setAttribute("aria-disabled", "true"); label.style.opacity = "0.5"; label.style.pointerEvents = "none"; }
      }
    } else {
      APP_EL?.classList.remove("drawer-mode");
      if (drawerOpen || drawerClosing) closeDrawer();
      d.toggle.hidden = true;
      // Move search + quick-nav back to the topbar (original order: topbar-row, quick-nav, search-wrap).
      const nav = document.querySelector(".quick-nav");
      const search = document.querySelector(".search-wrap");
      if (nav) d.topbar.appendChild(nav);
      if (search) d.topbar.appendChild(search);
      if (nav) for (const btn of nav.querySelectorAll(".ghost-btn.icon-btn")) btn.removeAttribute("data-drawer-label");
      // Restore prior tab preference.
      if (MENU_TABS_EL) {
        MENU_TABS_EL.disabled = false;
        const label = MENU_TABS_EL.closest(".topbar-overflow-check");
        if (label) { label.removeAttribute("aria-disabled"); label.style.opacity = ""; label.style.pointerEvents = ""; }
      }
      setTabMode(priorTabsPref);
    }
    if (MENU_DRAWER_EL) {
      MENU_DRAWER_EL.checked = on;
      const label = MENU_DRAWER_EL.closest(".topbar-overflow-check");
      if (label) label.setAttribute("aria-checked", on ? "true" : "false");
    }
    updateQuickNavVisibility();
  }

  function closeConfirm(result) {
    const popup = confirmPopup || document.querySelector(".confirm-popup");
    if (!popup) return;
    popup.hidden = true;
    popup.classList.remove("open");
    const resolve = confirmPending;
    confirmPending = null;
    if (resolve) resolve(result);
  }

  function ensureConfirmPopup() {
    if (confirmPopup) return confirmPopup;
    const el = ce("div", "confirm-popup");
    confirmPopup = el;
    el.hidden = true;
    el.setAttribute("role", "dialog");
    el.setAttribute("aria-modal", "true");
    const panel = ce("div", "confirm-panel");
    const msg = ce("div", "confirm-msg");
    const actions = ce("div", "confirm-actions");
    const cancel = ce("button", "ghost-btn confirm-cancel");
    cancel.type = "button";
    cancel.textContent = "Cancel";
    const ok = ce("button", "confirm-btn");
    ok.type = "button";
    el._cancel = cancel;
    panel.appendChild(msg);
    actions.appendChild(cancel);
    actions.appendChild(ok);
    panel.appendChild(actions);
    el.appendChild(panel);
    appendPopup(el);

    bindPopupDismiss(el, null, null, () => closeConfirm(false));
    cancel.addEventListener("click", (e) => { e.stopPropagation(); closeConfirm(false); });
    ok.addEventListener("click", (e) => { e.stopPropagation(); hapticTap(); closeConfirm(true); });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && el.classList.contains("open")) closeConfirm(false);
    });

    el._msg = msg;
    el._ok = ok;
    return el;
  }

  function confirmAction({ message, confirmLabel, danger = false, infoOnly = false }) {
    return new Promise((resolve) => {
      cancelAllSlideGestures();
      const popup = ensureConfirmPopup();
      popup._msg.textContent = message;
      popup._msg.classList.toggle("confirm-msg-multiline", !!infoOnly);
      popup._ok.textContent = confirmLabel;
      popup._ok.classList.toggle("danger", !!danger && !infoOnly);
      if (popup._cancel) popup._cancel.hidden = !!infoOnly;
      confirmPending = resolve;
      popup.hidden = false;
      popup.classList.add("open");
      popup._ok.focus();
    });
  }

  async function tapAllOn() {
    if (!devices.length) { flash("No lights configured", true); return; }
    if (await confirmAction({ message: "Turn on all lights?", confirmLabel: "All on" })) allLights("on");
  }

  async function tapAllOff() {
    if (!devices.length) { flash("No lights configured", true); return; }
    if (await confirmAction({ message: "Turn off all lights?", confirmLabel: "All off", danger: true })) allLights("off");
  }

  if (ALL_ON_BTN && ALL_ON_TRACK && ALL_ON_RESTORE_BTN) {
    attachRoomSlideAction(ALL_ON_TRACK, ALL_ON_BTN, ALL_ON_RESTORE_BTN, {
      direction: "right",
      clickFallback: true,
      onTap: () => { void tapAllOn(); },
      onCommit: () => {
        snapshotRestoreApi("house").then((ok) => {
          if (ok) flash("Restoring home…");
        });
      },
      canCommit: () => !!snapshots[snapshotHouseKey()],
    });
  } else if (ALL_ON_BTN) {
    ALL_ON_BTN.addEventListener("click", () => { void tapAllOn(); });
  }
  if (ALL_OFF_BTN && ALL_OFF_TRACK && ALL_OFF_SAVE_BTN) {
    attachRoomSlideAction(ALL_OFF_TRACK, ALL_OFF_BTN, ALL_OFF_SAVE_BTN, {
      direction: "left",
      clickFallback: true,
      onTap: () => { void tapAllOff(); },
      onCommit: () => {
        snapshotSaveApi("house").then((ok) => {
          if (!ok) return;
          snapshots[snapshotHouseKey()] = { ts: Date.now(), count: devices.length };
          updateRoomSnapshotUi();
          flash("Home saved");
        });
      },
      canCommit: () => true,
    });
  } else if (ALL_OFF_BTN) {
    ALL_OFF_BTN.addEventListener("click", () => { void tapAllOff(); });
  }

  // ---------- filter ----------
  let collapsedBeforeSearch = null;
  let sensorCollapsedBeforeSearch = null;

  function collapsedIdSet() {
    const set = new Set();
    for (const [rid, rec] of roomEls) if (rec.card.classList.contains("collapsed")) set.add(rid);
    return set;
  }

  function applyFilter() {
    if (!SEARCH_EL) return;
    const q = SEARCH_EL.value.trim().toLowerCase();
    if (!q) {
      for (const [, rec] of roomEls) rec.card.classList.remove("hidden");
      for (const [, rec] of devMap) rec.el.classList.remove("hidden");
      if (outletsInLightsRooms()) {
        for (const [, rec] of outletMap) rec.el.classList.remove("hidden");
      }
      if (collapsedBeforeSearch) {
        for (const [rid, rec] of roomEls) {
          rec.card.classList.toggle("collapsed", collapsedBeforeSearch.has(rid));
        }
        collapsedBeforeSearch = null;
        updateExpandAllBtn();
      }
      return;
    }

    if (!collapsedBeforeSearch) collapsedBeforeSearch = collapsedIdSet();

    for (const [, rec] of devMap) {
      rec.el.classList.toggle("hidden", !rec.el.dataset.name.includes(q));
    }
    if (outletsInLightsRooms()) {
      for (const [, rec] of outletMap) {
        rec.el.classList.toggle("hidden", !rec.el.dataset.name.includes(q));
      }
    }
    for (const [, rec] of roomEls) {
      const visible = rec.body.querySelectorAll(".tile:not(.hidden)");
      let show = visible.length > 0;
      if (rec.card.dataset.roomName.includes(q)) show = true;
      rec.card.classList.toggle("hidden", !show);
      if (show) rec.card.classList.remove("collapsed");
    }
  }

  function applyTabSearch(q) {
    const searchRoot = (activeTab === "favorites" && favoritesPersistEl) ? favoritesPersistEl : tabViewEl;
    if (!searchRoot && activeTab !== "sensors") return;
    if (activeTab === "sensors" && sensorRoomEls.size) {
      if (!q) {
        for (const [, rec] of sensorRoomEls) {
          for (const card of rec.body.querySelectorAll(".sensor-card")) card.classList.remove("search-hidden");
        }
        if (sensorCollapsedBeforeSearch) {
          for (const [rid, rec] of sensorRoomEls) {
            rec.card.classList.toggle("collapsed", sensorCollapsedBeforeSearch.has(rid));
          }
          sensorCollapsedBeforeSearch = null;
        }
        applySensorTypeFilter();
        return;
      }
      if (!sensorCollapsedBeforeSearch) sensorCollapsedBeforeSearch = sensorsCollapsedIdSet();
      for (const [, rec] of sensorRoomEls) {
        const roomMatch = rec.card.dataset.roomName.includes(q);
        let anyVisible = roomMatch;
        for (const card of rec.body.querySelectorAll(".sensor-card")) {
          const nameMatch = card.dataset.name.includes(q);
          const show = roomMatch || nameMatch;
          card.classList.toggle("search-hidden", !show);
          if (show) anyVisible = true;
        }
        if (anyVisible) rec.card.classList.remove("collapsed");
        rec.card.classList.toggle("hidden", !anyVisible);
      }
      return;
    }
    if (!searchRoot) return;
    const items = searchRoot.querySelectorAll("[data-name]");
    for (const el of items) {
      el.classList.toggle("search-hidden", !!q && !el.dataset.name.includes(q));
    }
  }

  function applySearch() {
    if (!SEARCH_EL) return;
    if (inTabView()) {
      applyTabSearch(SEARCH_EL.value.trim().toLowerCase());
    } else {
      applyFilter();
    }
  }
  if (SEARCH_EL) SEARCH_EL.addEventListener("input", applySearch);

  // ---------- collapse persistence ----------
  function sensorsCollapsedIdSet() {
    const set = new Set();
    for (const [rid, rec] of sensorRoomEls) if (rec.card.classList.contains("collapsed")) set.add(rid);
    return set;
  }

  function sensorsCollapsedSet() {
    const set = [];
    for (const [rid, rec] of sensorRoomEls) if (rec.card.classList.contains("collapsed")) set.push(rid);
    return set;
  }

  function persistSensorsCollapsed() {
    try { localStorage.setItem("mld_sensors_collapsed", sensorsCollapsedSet().join(",")); } catch {}
  }

  function allSensorRoomsCollapsed() {
    if (sensorRoomEls.size === 0) return true;
    for (const [, rec] of sensorRoomEls) if (!rec.card.classList.contains("collapsed")) return false;
    return true;
  }

  function expandAllSensorRooms() {
    for (const [, rec] of sensorRoomEls) rec.card.classList.remove("collapsed");
  }

  function collapseAllSensorRooms() {
    for (const [, rec] of sensorRoomEls) rec.card.classList.add("collapsed");
  }

  function restoreSensorsCollapsed() {
    for (const [, rec] of sensorRoomEls) rec.card.classList.remove("collapsed");
    let raw = null;
    try { raw = localStorage.getItem("mld_sensors_collapsed"); } catch {}
    if (!raw) return;
    const set = new Set(raw.split(",").filter(Boolean).map(Number));
    for (const [rid, rec] of sensorRoomEls) {
      if (set.has(rid)) rec.card.classList.add("collapsed");
    }
  }

  function collapsedSet() {
    const set = [];
    for (const [rid, rec] of roomEls) if (rec.card.classList.contains("collapsed")) set.push(rid);
    return set;
  }

  function persistCollapsed() {
    try { localStorage.setItem("mld_collapsed", collapsedSet().join(",")); } catch {}
  }

  function allRoomsCollapsed() {
    if (roomEls.size === 0) return true;
    for (const [, rec] of roomEls) if (!rec.card.classList.contains("collapsed")) return false;
    return true;
  }

  function hasCollapsibleRooms() {
    const cat = inTabView() ? activeTab : quickPopupOpenType;
    if (!cat || cat === "lights") return roomEls.size > 0;
    if (cat === "sensors") return sensorRoomEls.size > 0;
    return false;
  }

  function updateExpandAllBtn() {
    if (!EXPAND_ALL_BTN) return;
    const show = hasCollapsibleRooms();
    EXPAND_ALL_BTN.hidden = !show;
    if (!show) return;
    const useSensors = activeTab === "sensors" && sensorRoomEls.size > 0;
    const collapsed = useSensors ? allSensorRoomsCollapsed() : allRoomsCollapsed();
    const label = collapsed ? "Expand all rooms" : "Collapse all rooms";
    EXPAND_ALL_BTN.innerHTML = collapsed ? EXPAND_ALL_SVG : COLLAPSE_ALL_SVG;
    EXPAND_ALL_BTN.setAttribute("aria-label", label);
    EXPAND_ALL_BTN.setAttribute("title", label);
  }

  function collapseAllRooms() {
    for (const [, rec] of roomEls) rec.card.classList.add("collapsed");
    persistCollapsed();
    updateExpandAllBtn();
  }

  function expandAllRooms() {
    for (const [, rec] of roomEls) rec.card.classList.remove("collapsed");
    persistCollapsed();
    updateExpandAllBtn();
  }

  function restoreCollapsed() {
    let raw = null;
    try { raw = localStorage.getItem("mld_collapsed"); } catch {}
    if (raw === null) {
      collapseAllRooms();
      return;
    }
    const set = new Set(raw.split(",").filter(Boolean).map(Number));
    for (const [rid, rec] of roomEls) {
      rec.card.classList.toggle("collapsed", set.has(rid));
    }
    updateExpandAllBtn();
  }

  if (EXPAND_ALL_BTN) {
    EXPAND_ALL_BTN.addEventListener("click", () => {
      if (activeTab === "sensors" && sensorRoomEls.size) {
        if (allSensorRoomsCollapsed()) expandAllSensorRooms();
        else collapseAllSensorRooms();
        persistSensorsCollapsed();
        updateExpandAllBtn();
        return;
      }
      if (allRoomsCollapsed()) expandAllRooms();
      else collapseAllRooms();
    });
  }

  if (REORDER_DONE_BTN) {
    REORDER_DONE_BTN.addEventListener("click", () => {
      if (isRenameMode()) {
        exitRenameMode();
        return;
      }
      finishReorderMode();
    });
  }

  if (REORDER_CANCEL_BTN) {
    REORDER_CANCEL_BTN.addEventListener("click", cancelReorderMode);
  }

  if (OVERFLOW_BTN) {
    OVERFLOW_BTN.addEventListener("click", (e) => {
      e.stopPropagation();
      if (cfg.enableDrawer) closeDrawer();
      toggleTopbarOverflowMenu();
    });
  }

  if (MENU_REORDER_BTN) {
    MENU_REORDER_BTN.addEventListener("click", () => {
      closeTopbarOverflowMenu();
      enterReorderMode();
    });
  }

  const MENU_RENAME_BTN = document.getElementById("menu-rename");
  if (MENU_RENAME_BTN) {
    MENU_RENAME_BTN.addEventListener("click", () => {
      closeTopbarOverflowMenu();
      enterRenameMode();
    });
  }

  if (MENU_ADD_EMBED_BTN) {
    MENU_ADD_EMBED_BTN.addEventListener("click", () => {
      closeTopbarOverflowMenu();
      openEmbedEditor(null);
    });
  }

  if (MENU_ADD_TIME_BTN) {
    MENU_ADD_TIME_BTN.addEventListener("click", () => {
      closeTopbarOverflowMenu();
      openTimeTileEditor(null);
    });
  }

  if (MENU_ADD_NOTIF_BTN) {
    MENU_ADD_NOTIF_BTN.addEventListener("click", () => {
      closeTopbarOverflowMenu();
      void addNotificationTile();
    });
  }

  if (MENU_ADD_HTML_BTN) {
    MENU_ADD_HTML_BTN.addEventListener("click", () => {
      closeTopbarOverflowMenu();
      postCall("openHtmlTilePicker");
    });
  }

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && embedExpandState) {
      e.preventDefault();
      closeEmbedExpand();
    }
  });

  if (MENU_HAPTICS_EL) {
    const hapticsLabel = MENU_HAPTICS_EL.closest(".topbar-overflow-check");
    MENU_HAPTICS_EL.checked = cfg.enableHaptics;
    if (hapticsLabel) hapticsLabel.setAttribute("aria-checked", cfg.enableHaptics ? "true" : "false");
    MENU_HAPTICS_EL.addEventListener("click", (e) => e.stopPropagation());
    MENU_HAPTICS_EL.addEventListener("change", () => {
      cfg.enableHaptics = MENU_HAPTICS_EL.checked;
      saveHapticsPref(cfg.enableHaptics);
      if (hapticsLabel) hapticsLabel.setAttribute("aria-checked", cfg.enableHaptics ? "true" : "false");
      if (cfg.enableHaptics) testHaptics();
    });
  }

  if (MENU_NOTIF_SOUND_EL) {
    const soundLabel = MENU_NOTIF_SOUND_EL.closest(".topbar-overflow-check");
    MENU_NOTIF_SOUND_EL.checked = cfg.enableNotifSound;
    if (soundLabel) soundLabel.setAttribute("aria-checked", cfg.enableNotifSound ? "true" : "false");
    MENU_NOTIF_SOUND_EL.addEventListener("click", (e) => e.stopPropagation());
    MENU_NOTIF_SOUND_EL.addEventListener("change", () => {
      void (async () => {
        const on = MENU_NOTIF_SOUND_EL.checked;
        if (on) {
          unlockNotifAudio();
          await requestNotifSoundPermission();
          cfg.enableNotifSound = true;
          saveNotifSoundPref(true);
          if (soundLabel) soundLabel.setAttribute("aria-checked", "true");
          playNotifWebChime();
          if (typeof Notification !== "undefined" && Notification.permission === "granted") {
            flash("Notification & trigger sounds on");
          } else {
            flash("Notification & trigger sounds on in app");
          }
          return;
        }
        cfg.enableNotifSound = false;
        saveNotifSoundPref(false);
        if (soundLabel) soundLabel.setAttribute("aria-checked", "false");
        flash("Notification & trigger sounds off");
      })();
    });
  }

  function syncAlertsArmUi() {
    if (!MENU_ALERTS_ARM_WRAP || !MENU_ALERTS_ARM_EL) return;
    const show = !!triggersEnabled && alertsArmSwitchId != null;
    MENU_ALERTS_ARM_WRAP.hidden = !show;
    MENU_ALERTS_ARM_EL.checked = !!alertsArmed;
    MENU_ALERTS_ARM_WRAP.setAttribute("aria-checked", alertsArmed ? "true" : "false");
  }

  if (MENU_ALERTS_ARM_EL) {
    MENU_ALERTS_ARM_EL.addEventListener("click", (e) => e.stopPropagation());
    MENU_ALERTS_ARM_EL.addEventListener("change", () => {
      const want = MENU_ALERTS_ARM_EL.checked;
      void postCall("setAlertsArmed", want);
      // Re-sync from hub state after command; optimistic UI for responsiveness.
      MENU_ALERTS_ARM_WRAP?.setAttribute("aria-checked", want ? "true" : "false");
    });
    syncAlertsArmUi();
  }

  if (MENU_TABS_EL) {
    const tabsLabel = MENU_TABS_EL.closest(".topbar-overflow-check");
    MENU_TABS_EL.checked = cfg.enableTabs;
    if (tabsLabel) tabsLabel.setAttribute("aria-checked", cfg.enableTabs ? "true" : "false");
    MENU_TABS_EL.addEventListener("click", (e) => e.stopPropagation());
    MENU_TABS_EL.addEventListener("change", () => {
      setTabMode(MENU_TABS_EL.checked);
      if (tabsLabel) tabsLabel.setAttribute("aria-checked", cfg.enableTabs ? "true" : "false");
    });
  }

  if (MENU_DRAWER_EL) {
    const drawerLabel = MENU_DRAWER_EL.closest(".topbar-overflow-check");
    MENU_DRAWER_EL.checked = cfg.enableDrawer;
    if (drawerLabel) drawerLabel.setAttribute("aria-checked", cfg.enableDrawer ? "true" : "false");
    MENU_DRAWER_EL.addEventListener("click", (e) => e.stopPropagation());
    MENU_DRAWER_EL.addEventListener("change", () => {
      setDrawerMode(MENU_DRAWER_EL.checked);
    });
  }

  if (MENU_SENSORS_FLAT_EL) {
    const sensorsFlatLabel = MENU_SENSORS_FLAT_EL.closest(".topbar-overflow-check");
    MENU_SENSORS_FLAT_EL.checked = cfg.sensorsFlat;
    if (sensorsFlatLabel) sensorsFlatLabel.setAttribute("aria-checked", cfg.sensorsFlat ? "true" : "false");
    MENU_SENSORS_FLAT_EL.addEventListener("click", (e) => e.stopPropagation());
    MENU_SENSORS_FLAT_EL.addEventListener("change", () => {
      cfg.sensorsFlat = MENU_SENSORS_FLAT_EL.checked;
      saveSensorsFlatPref(cfg.sensorsFlat);
      if (sensorsFlatLabel) sensorsFlatLabel.setAttribute("aria-checked", cfg.sensorsFlat ? "true" : "false");
      if (currentCategory() === "sensors") renderSensorsPopup();
      hapticTap();
    });
  }

  const DRAWER_TOGGLE_BTN_REF = document.getElementById("drawer-toggle");
  const DRAWER_BACKDROP_REF = document.getElementById("drawer-backdrop");
  if (DRAWER_TOGGLE_BTN_REF) {
    DRAWER_TOGGLE_BTN_REF.addEventListener("click", (e) => {
      e.stopPropagation();
      toggleDrawer();
    });
  }
  if (DRAWER_BACKDROP_REF) {
    DRAWER_BACKDROP_REF.addEventListener("click", closeDrawer);
  }
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && drawerOpen) closeDrawer();
  });

  if (MENU_THEME_SEGMENT) {
    for (const btn of MENU_THEME_SEGMENT.querySelectorAll(".topbar-overflow-seg")) {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        const theme = btn.dataset.theme;
        if (!THEME_OPTIONS.includes(theme)) return;
        saveThemePref(theme);
        applyTheme(theme);
      });
    }
  }

  if (MENU_CAMERAS_COLS_SEGMENT) {
    for (const btn of MENU_CAMERAS_COLS_SEGMENT.querySelectorAll(".topbar-overflow-seg")) {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        const cols = Number(btn.dataset.cols);
        if (cols !== 1 && cols !== 2 && cols !== 3) return;
        applyCamerasCols(cols);
        hapticTap();
      });
    }
  }

  if (MENU_OPEN_LOCAL_BTN) {
    MENU_OPEN_LOCAL_BTN.addEventListener("click", () => {
      closeTopbarOverflowMenu();
      navigateToLocal();
    });
  }

  if (MENU_OPEN_CLOUD_BTN) {
    MENU_OPEN_CLOUD_BTN.addEventListener("click", () => {
      closeTopbarOverflowMenu();
      navigateToCloud();
    });
  }

  if (MENU_LOCAL_URL_EL) {
    MENU_LOCAL_URL_EL.addEventListener("click", (e) => e.stopPropagation());
    MENU_LOCAL_URL_EL.addEventListener("change", () => {
      const v = MENU_LOCAL_URL_EL.value.trim();
      saveStoredLocalUrl(v);
      cfg.localUrl = v;
      updateLocalModeMenuUI();
    });
    MENU_LOCAL_URL_EL.addEventListener("blur", () => {
      const v = MENU_LOCAL_URL_EL.value.trim();
      saveStoredLocalUrl(v);
      cfg.localUrl = v;
      updateLocalModeMenuUI();
    });
  }

  try {
    window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change", () => {
      if (cfg.theme === "auto") applyTheme("auto");
    });
  } catch {}

  applyTheme(cfg.theme);
  applyCamerasCols(cfg.camerasCols);
  updateCamerasLayoutMenuVisibility();
  updateSensorsOrgMenuVisibility();
  updateReorderMenuLabel();

  // ---------- polling ----------
  async function refresh() {
    if (isDashboardGateOpen()) return;
    const schedulerEpoch = postCall("schedulerResponseEpoch");
    try {
      const d = await fetchData();
      if (!isCurrentDataFetch(d)) return;
      refreshLocalUrlFromConfig();
      updateLocalModeMenuUI();
      render(d);
      retainPost3PendingData(d, schedulerEpoch);
      setStatus("");
    } catch (e) {
      setStatus("Cannot reach hub", true);
    }
  }

  function startPolling() {
    stopPolling();
    pollTimer = setInterval(refresh, effectivePollInterval());
  }

  function restartPolling() {
    if (!document.hidden && !reorderMode) startPolling();
  }

  function clearWsReconnectTimer() {
    if (wsReconnectTimer) {
      clearTimeout(wsReconnectTimer);
      wsReconnectTimer = null;
    }
  }

  function stopWS() {
    clearWsReconnectTimer();
    wsConnected = false;
    if (ws) {
      try { ws.close(); } catch {}
      ws = null;
    }
  }

  function pauseApp() {
    stopPolling();
    stopWS();
    postCall("stopAlertTone");
    postCall("pauseTriggerCameraOverlay");
  }

  function resetUiOnResume() {
    cancelAllSlideGestures();
    closeConfirm(false);
    if (drawerOpen) closeDrawer();
    if (colorSession) closeColorPopup(false);
  }

  function syncApp() {
    if (document.hidden) return;
    if (isDashboardGateOpen()) return;
    refresh();
    if (!reorderMode) startPolling();
    startWS();
  }

  function resumeApp() {
    if (document.hidden) return;
    resetUiOnResume();
    syncApp();
  }

  // ---------- websocket (local only) ----------
  function startWS() {
    if (!cfg.useWebSocket) return;
    if (ws) {
      if (ws.readyState === WebSocket.OPEN) return;
      try { ws.close(); } catch {}
      ws = null;
      wsConnected = false;
    }
    if (location.hostname === "cloud.hubitat.com" || location.protocol === "https:") return; // ws not available via cloud proxy
    const wsUrl = "ws://" + location.host + "/eventsocket";
    try { ws = new WebSocket(wsUrl); } catch { ws = null; return; }
    ws.onopen = () => { wsRetry = 0; wsConnected = true; restartPolling(); };
    ws.onmessage = (ev) => {
      try {
        const m = JSON.parse(ev.data);
        if (!m) return;
        if (m.source === "LOCATION") {
          if (m.name === "hsmStatus") {
            hsmStatus = String(m.value || "");
            clearHsmLock();
            if (currentCategory() === "security") renderSecurityPopup();
          } else if (m.name === "hsmAlert") {
            hsmAlert = String(m.value || "");
            if (m.descriptionText) hsmAlertDesc = String(m.descriptionText);
            clearHsmLock();
            if (currentCategory() === "security") renderSecurityPopup();
          } else if (m.name === "mode") {
            currentHubMode = String(m.value || "");
            clearHubModeLock();
            if (currentCategory() === "hub-mode") renderHubModePopup();
          }
          return;
        }
        if (m.source !== "DEVICE" || m.deviceId == null) return;
        const deviceId = Number(m.deviceId);
        const notifAttr = String(m.name || "");
        postCall("applyHtmlTileLiveAttr", deviceId, notifAttr, m.value);
        if (
          notificationDeviceIds.has(deviceId) &&
          (notifAttr === "notificationText" || notifAttr === "deviceNotification" || notifAttr === "lastMessage")
        ) {
          scheduleNotificationFetchFromWs();
          return;
        }
        if (
          tileNotificationDeviceIds.has(deviceId) &&
          (notifAttr === "notificationText" || notifAttr === "deviceNotification" || notifAttr === "lastMessage")
        ) {
          scheduleTileNotificationFetchFromWs();
          return;
        }
        if (alertsArmSwitchId != null && deviceId === alertsArmSwitchId && notifAttr === "switch") {
          postCall("applyAlertsArmed", String(m.value) === "on");
          postCall("scheduleTriggerFetchFromWs");
          return;
        }
        if (triggerSourceIds.has(deviceId)) {
          postCall("scheduleTriggerFetchFromWs");
        }
        const shade = windowShades.find(x => x.i === deviceId);
        const shadeName = String(m.name || "");
        const shadeEvt = shade && (shadeName === "windowShade" || shadeName === "windowBlind" || shadeName === "position" || shadeName === "level" || shadeName === "switch");
        if (shadeEvt && applyShadeWsEvent(shade, shadeName, m.value)) {
          refreshShadeViews();
          if (shadeName !== "switch" && shadeName !== "level") return;
        }
        const rec = devMap.get(deviceId) || favDevMap.get(deviceId);
        if (rec && !rec.isOutlet) {
          const dev = devices.find((x) => x.i === Number(m.deviceId));
          if (m.name === "switch") {
            const s = (m.value === "on") ? 1 : 0;
            const id = Number(m.deviceId);
            const opt = switchOptimistic.get(id);
            if (opt && !!s !== !!opt.s) return;
            if (dev) dev.s = s;
            if (opt) clearSwitchOptimistic(id);
            updateStates();
          }
          else if (m.name === "level" && rec.isDim) {
            const lvl = Math.round(Number(m.value));
            if (!isNaN(lvl)) {
              const id = Number(m.deviceId);
              const lv = levelOptimistic.get(id);
              const opt = switchOptimistic.get(id);
              if (lv && !optimisticNumsClose(lvl, lv.level, 2)) return;
              if (opt && opt.l != null && !optimisticNumsClose(lvl, opt.l, 2)) return;
              if (opt && opt.l == null && !!opt.s !== (lvl > 0)) return;
              if (dev) dev.l = lvl;
              if (lv) clearLevelOptimistic(id);
              if (opt) {
                const agrees = opt.l != null
                  ? optimisticNumsClose(lvl, opt.l, 2)
                  : (!!opt.s === (lvl > 0));
                if (agrees) clearSwitchOptimistic(id);
              }
              if (!rec.el.classList.contains("dragging")) updateStates();
            }
          }
          else if (m.name === "colorTemperature" && rec.data.ct) {
            const k = Math.round(Number(m.value));
            if (!isNaN(k) && (!colorSession || colorSession.id !== rec.data.i)) {
              rec.data.k = k;
              updateStates();
            }
          }
          else if (m.name === "hue" && rec.data.rgb) {
            const h = Math.round(Number(m.value));
            if (!isNaN(h) && (!colorSession || colorSession.id !== rec.data.i)) {
              rec.data.h = h;
              updateStates();
            }
          }
          else if (m.name === "saturation" && rec.data.rgb) {
            const sat = Math.round(Number(m.value));
            if (!isNaN(sat) && (!colorSession || colorSession.id !== rec.data.i)) {
              rec.data.sat = sat;
              updateStates();
            }
          }
          return;
        }
        const outletRec = outletMap.get(Number(m.deviceId)) || favDevMap.get(Number(m.deviceId));
        if (outletRec?.isOutlet && m.name === "switch") {
          const s = (m.value === "on") ? 1 : 0;
          const id = Number(m.deviceId);
          const opt = switchOptimistic.get(id);
          if (opt && !!s !== !!opt.s) return;
          const out = outlets.find((x) => x.i === id);
          if (out) out.s = s;
          if (opt) clearSwitchOptimistic(id);
          updateStates();
          return;
        }
        const lock = locks.find(x => x.i === Number(m.deviceId));
        if (lock && String(m.name || "") === "lock") {
          const val = String(m.value || "");
          lock.st = val;
          lock.lk = val === "locked" ? 1 : 0;
          const opt = lockOptimistic.get(lock.i);
          if (opt && lockOptimisticSatisfied(opt, lock)) clearLockOptimistic(lock.i);
          if (currentCategory() === "locks") renderLocksPopup();
          else if (currentCategory() === "favorites") postCall("refreshFavoritesPopup");
          return;
        }
        const garage = garageDoors.find(x => x.i === Number(m.deviceId));
        if (garage && String(m.name || "") === "door") {
          garage.st = String(m.value || "");
          const opt = garageOptimistic.get(garage.i);
          if (opt && garageOptimisticSatisfied(opt, garage)) clearGarageOptimistic(garage.i);
          if (currentCategory() === "locks") renderLocksPopup();
          else if (currentCategory() === "favorites") postCall("refreshFavoritesPopup");
          return;
        }
        const fan = ceilingFans.find(x => x.i === Number(m.deviceId));
        if (fan) {
          const name = String(m.name || "");
          const opt = fanOptimistic.get(fan.i);
          if (opt && opt.until > Date.now()) return;
          if (name === "switch") {
            fan.s = (m.value === "on") ? 1 : 0;
            if (fan.s === 0) fan.sp = "off";
          } else if (name === "speed") {
            fan.sp = String(m.value || "");
            const sp = fan.sp.toLowerCase();
            if (sp === "off") fan.s = 0;
            else if (sp) fan.s = 1;
          } else return;
          updateFanTile(fan);
          if (currentCategory() === "favorites") postCall("refreshFavoritesPopup");
          return;
        }
        // thermostat / sensor events
        const t = thermostats.find(x => x.i === Number(m.deviceId));
        if (t) {
          const name = String(m.name || "");
          const val = m.value;
          if (name === "thermostatMode" && !tstatModeLocked(t.i)) t.tm = val;
          else if (name === "comfortMode" && !tstatModeLocked(t.i)) t.tm = val;
          else if (name === "thermostatOperatingState" && !tstatModeLocked(t.i)) t.os = val;
          else if (name === "heatingSetpoint") applyTstatSetpoints(t, { hsp: val });
          else if (name === "coolingSetpoint") applyTstatSetpoints(t, { csp: val });
          else if (name === "temperature") { const n = Number(val); if (!isNaN(n)) t.temp = Math.round(n); }
          else if (name === "thermostatFanMode" && !tstatFanModeLocked(t.i)) {
            t.fm = val;
            if (t.hasCfs) t.cfs = val;
          }
          else if (name === "comfortFanSpeed" && !tstatFanModeLocked(t.i)) {
            t.cfs = val;
            t.fm = val;
          }
          else if (name === "fanSpeed") t.fs = val;
          else if (name === "vanePosition" && !tstatVaneLocked(t.i)) t.vp = val;
          else if (name === "ecoMode" && !tstatEcoLocked(t.i)) { t.hasEco = 1; t.eco = val; }
          else if (name === "ecoHeatPoint") { const n = Number(val); if (!isNaN(n)) t.ehsp = n; }
          else if (name === "ecoCoolPoint") { const n = Number(val); if (!isNaN(n)) t.ecsp = n; }
          else return;
          updateClimateWidgets();
          updateRoomMeta();
          refreshOpenTstatQuickPopups();
          return;
        }
        const s = tempSensors.find(x => x.i === Number(m.deviceId));
        const sen = sensors.find(x => x.i === Number(m.deviceId));
        if (s || sen) {
          if (applySensorLiveAttr(m.deviceId, m.name, m.value, m.unit)) refreshSensorViews();
          return;
        }
        const valve = valves.find(x => x.i === Number(m.deviceId));
        if (valve) {
          const nm = String(m.name || "").toLowerCase();
          if (nm === "valve") {
            valve.st = String(m.value || "");
            const opt = valveOptimistic.get(valve.i);
            if (opt?.st != null && valve.st === opt.st) clearValveOptimistic(valve.i);
            if (currentCategory() === "sensors") refreshSensorsPopup();
            else if (currentCategory() === "favorites") postCall("refreshFavoritesPopup");
          }
          return;
        }
      } catch {}
    };
    ws.onclose = () => {
      ws = null;
      wsConnected = false;
      restartPolling();
      if (!document.hidden) scheduleReconnect();
    };
    ws.onerror = () => { try { ws.close(); } catch {} };
  }
  function scheduleReconnect() {
    if (!cfg.useWebSocket || document.hidden) return;
    wsRetry = Math.min(wsRetry + 1, 6);
    const delay = Math.min(15000, 1000 * 2 ** wsRetry);
    clearWsReconnectTimer();
    wsReconnectTimer = setTimeout(() => {
      wsReconnectTimer = null;
      startWS();
    }, delay);
  }

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      pageWasHidden = true;
      pauseApp();
    } else if (pageWasHidden) {
      pageWasHidden = false;
      resumeApp();
    } else {
      syncApp();
    }
  });
  window.addEventListener("pageshow", (e) => {
    if (document.hidden) return;
    if (e.persisted) resumeApp();
  });

  // ---------- init ----------
  updateExpandAllBtn();
  QUICK_NAV.forEach(({ id, popup, title, svg }) => {
    const btn = document.getElementById(id);
    if (!btn) return;
    btn.innerHTML = svg;
    btn.addEventListener("click", () => {
      if (reorderMode) return;
      hapticTap();
      if (tabMode && TAB_CATEGORIES.has(popup)) showTab(popup);
      else openQuickPopup(popup, title);
      if (cfg.enableDrawer) closeDrawer();
    });
  });
  if (QUICK_LIGHTS_BTN) {
    QUICK_LIGHTS_BTN.innerHTML = LIGHTS_SVG;
    QUICK_LIGHTS_BTN.addEventListener("click", () => {
      if (reorderMode) return;
      hapticTap();
      if (tabMode) showTab("lights");
      if (cfg.enableDrawer) closeDrawer();
    });
    QUICK_LIGHTS_BTN.hidden = !tabMode;
  }
  postCall("setupIconTipAffordances");
  postCall("setupQuickNavScrollFade");
  setupNavReorderItems();
  postCall("applyNavOrder", postCall("getDisplayNavOrder"));
  if (CENTRAL_TSTAT_BTN) {
    CENTRAL_TSTAT_BTN.innerHTML = CENTRAL_TSTAT_SVG + '<span>All thermostats</span>';
    CENTRAL_TSTAT_BTN.addEventListener("click", () => {
      hapticTap();
      openCentralTstatPopup();
    });
  }
  if (CENTRAL_MUSIC_BTN) {
    CENTRAL_MUSIC_BTN.innerHTML = CENTRAL_MUSIC_SVG + '<span>All music</span>';
    CENTRAL_MUSIC_BTN.addEventListener("click", () => {
      hapticTap();
      openMusicMasterPopup();
    });
  }
  if (CENTRAL_BLINDS_BTN) {
    CENTRAL_BLINDS_BTN.innerHTML = CENTRAL_BLINDS_SVG + '<span>All blinds</span>';
    CENTRAL_BLINDS_BTN.addEventListener("click", () => {
      hapticTap();
      openShadeMasterPopup();
    });
  }
  if (CENTRAL_FAN_BTN) {
    CENTRAL_FAN_BTN.innerHTML = CENTRAL_FANS_SVG + '<span>All fans</span>';
    CENTRAL_FAN_BTN.addEventListener("click", () => {
      hapticTap();
      openFanMasterPopup();
    });
  }
  if (tabMode) { ensureTabView(); updateTabActiveStates(); }
  if (cfg.enableDrawer) setDrawerMode(true);
  updateCurrentCategoryTitle();

  // Password gate UI lives here (post2) so mld-app.js stays under Hubitat's 128 KB
  // File Manager limit — putting it in part1 previously left only ~3 KB headroom.
  let dashGateRecheckTimer = null;
  const DASH_GATE_RECHECK_MS = 8000;

  function stopDashGateRecheck() {
    if (dashGateRecheckTimer) {
      clearInterval(dashGateRecheckTimer);
      dashGateRecheckTimer = null;
    }
  }

  function syncDashboardAuthState(required) {
    if (required) {
      dashboardPasswordRequired = true;
      return;
    }
    dashboardPasswordRequired = false;
    clearDashSession();
    if (isDashboardGateOpen()) {
      const resolve = gateState?.resolve;
      stopDashGateRecheck();
      closeDashboardGate();
      resolve?.();
    }
  }

  async function fetchAuthStatus() {
    const r = await fetchWithTimeout(withToken("auth/status"), {
      cache: "no-store",
      headers: { Accept: "application/json" },
    });
    if (!r.ok) throw new Error("HTTP " + r.status);
    return r.json();
  }

  async function recheckDashboardAuthWhileGateOpen() {
    if (!isDashboardGateOpen()) {
      stopDashGateRecheck();
      return;
    }
    try {
      const status = await fetchAuthStatus();
      if (!status?.required) syncDashboardAuthState(false);
    } catch {}
  }

  function startDashGateRecheck() {
    stopDashGateRecheck();
    dashGateRecheckTimer = setInterval(recheckDashboardAuthWhileGateOpen, DASH_GATE_RECHECK_MS);
  }

  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible" && isDashboardGateOpen()) {
      recheckDashboardAuthWhileGateOpen();
    }
  });

  async function unlockDashboard(password) {
    async function parseUnlockResponse(r) {
      let data = {};
      try { data = await r.json(); } catch {}
      if (r.status === 403 || data.error === "wrong password") {
        return { ok: false, error: "wrong password" };
      }
      if (!r.ok) {
        const hubMsg = data?.detail || data?.message || data?.errorMessage || data?.msg;
        const err = data?.error;
        let msg = "Unlock failed";
        if (typeof hubMsg === "string" && hubMsg.trim()) msg = hubMsg.trim();
        else if (typeof err === "string" && err.trim()) msg = err.trim();
        else if (err != null && err !== true) msg = String(err);
        return { ok: false, error: msg };
      }
      if (data?.required === false) {
        syncDashboardAuthState(false);
        return { ok: true };
      }
      if (!data?.session && !data?.dashSession) {
        return { ok: false, error: "Unlock failed" };
      }
      applyDashSessionFromResponse(data);
      return { ok: true };
    }
    try {
      const postUrl = withToken("auth/unlock");
      let r = await fetchWithTimeout(postUrl, {
        method: "POST",
        cache: "no-store",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ password }),
      });
      let result = await parseUnlockResponse(r);
      if (result.ok || result.error === "wrong password" || r.status === 429) return result;
      const sep = postUrl.includes("?") ? "&" : "?";
      r = await fetchWithTimeout(postUrl + sep + "password=" + encodeURIComponent(password), {
        cache: "no-store",
        headers: { Accept: "application/json" },
      });
      return parseUnlockResponse(r);
    } catch {
      return { ok: false, error: "Unlock failed" };
    }
  }

  function ensureDashboardGatePopup() {
    if (gatePopup) return gatePopup;
    gatePopup = ce("div", "dash-gate-popup");
    gatePopup.hidden = true;
    gatePopup.setAttribute("role", "dialog");
    gatePopup.setAttribute("aria-modal", "true");
    gatePopup.setAttribute("aria-label", "Dashboard password");
    const panel = ce("div", "dash-gate-panel");
    const title = ce("h2", "dash-gate-title");
    title.textContent = "Enter dashboard password";
    const error = ce("p", "dash-gate-error");
    error.hidden = true;
    error.setAttribute("role", "alert");
    error.setAttribute("aria-live", "polite");
    const input = ce("input", "dash-gate-input");
    input.type = "password";
    input.autocomplete = "current-password";
    input.placeholder = "Password";
    input.spellcheck = false;
    const submit = ce("button", "confirm-btn dash-gate-submit");
    submit.type = "button";
    submit.textContent = "Unlock";
    panel.appendChild(title);
    panel.appendChild(error);
    panel.appendChild(input);
    panel.appendChild(submit);
    gatePopup.appendChild(panel);
    appendPopup(gatePopup);

    async function submitGate() {
      hapticTap();
      const password = input.value;
      if (!password) return;
      submit.disabled = true;
      const result = await unlockDashboard(password);
      submit.disabled = false;
      if (result.ok) {
        error.hidden = true;
        error.textContent = "";
        const resolve = gateState?.resolve;
        closeDashboardGate();
        resolve?.();
        return;
      }
      error.textContent = result.error === "wrong password" ? "Wrong password" : (result.error || "Unlock failed");
      error.hidden = false;
      gatePopup.classList.remove("shake");
      void gatePopup.offsetWidth;
      gatePopup.classList.add("shake");
      input.select();
    }

    submit.addEventListener("click", (e) => {
      e.stopPropagation();
      submitGate();
    });
    input.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        submitGate();
      }
    });

    gatePopup._title = title;
    gatePopup._error = error;
    gatePopup._input = input;
    gatePopup._submit = submit;
    return gatePopup;
  }

  function openDashboardGate() {
    const popup = ensureDashboardGatePopup();
    const alreadyOpen = popup.classList.contains("open") && gateState?.resolve;
    if (!alreadyOpen) {
      popup._error.hidden = true;
      popup._error.textContent = "";
      popup._input.value = "";
    }
    popup.hidden = false;
    popup.classList.remove("shake");
    popup.classList.add("open");
    startDashGateRecheck();
    if (!alreadyOpen) requestAnimationFrame(() => popup._input.focus());
  }

  function closeDashboardGate() {
    if (!gatePopup) return;
    stopDashGateRecheck();
    gatePopup.classList.remove("open", "shake");
    gatePopup.hidden = true;
    gateState = null;
    syncNotificationPopup();
    void postCall("fetchTriggerActions");
  }

  function promptDashboardPassword() {
    return new Promise((resolve) => {
      gateState = { resolve };
      openDashboardGate();
    });
  }

  async function ensureDashboardAccess() {
    if (ensureDashboardAccessTask) return ensureDashboardAccessTask;
    ensureDashboardAccessTask = (async () => {
      loadDashSession();
      let status;
      try {
        status = await fetchAuthStatus();
      } catch {
        try {
          status = await fetchAuthStatus();
        } catch {
          return;
        }
      }
      if (!status?.required) {
        syncDashboardAuthState(false);
        return;
      }
      syncDashboardAuthState(true);
      if (isDashSessionFresh()) {
        setupDashSessionActivityRenewal();
        return;
      }
      await promptDashboardPassword();
      // Unlock writes localStorage via applyDashSessionFromResponse; re-sync before /data.
      loadDashSession();
      setupDashSessionActivityRenewal();
    })();
    try {
      await ensureDashboardAccessTask;
    } finally {
      ensureDashboardAccessTask = null;
    }
  }

  let post3LoadPromise = null;
  let post3LoadFailed = false;
  let post3PendingData = null;

  function isPost3Ready() {
    return typeof globalThis.__MLD?.renderSchedulerView === "function"
      && typeof globalThis.__MLD?.refreshCamerasPopup === "function";
  }

  function resolvePost3Src() {
    const meta = document.querySelector('meta[name="mld-post3"]');
    const raw = (meta?.getAttribute("content") || "").trim();
    if (raw) {
      if (/^(https?:)?\/\//i.test(raw) || raw.startsWith("/local/")) return raw;
      return withToken(raw);
    }
    const sibling = document.querySelector('script[src*="app-post2.js"], script[src*="mld-app-post2.js"]');
    if (sibling?.src) {
      return sibling.src
        .replace("mld-app-post2.js", "mld-app-post3.js")
        .replace("app-post2.js", "app-post3.js");
    }
    return withToken("app-post3.js");
  }

  function ensurePost3Loaded() {
    if (isPost3Ready()) {
      post3LoadFailed = false;
      return Promise.resolve(true);
    }
    if (post3LoadPromise) return post3LoadPromise;
    post3LoadFailed = false;
    post3LoadPromise = new Promise((resolve) => {
      const script = document.createElement("script");
      script.src = resolvePost3Src();
      script.async = true;
      script.onload = () => {
        post3LoadPromise = null;
        post3LoadFailed = !isPost3Ready();
        resolve(isPost3Ready());
      };
      script.onerror = () => {
        post3LoadPromise = null;
        post3LoadFailed = true;
        resolve(false);
      };
      document.head.appendChild(script);
    });
    return post3LoadPromise;
  }

  function applySchedulesFromDataSafe(d, requestEpoch) {
    const apply = globalThis.__MLD?.applySchedulesFromData;
    if (typeof apply !== "function") return;
    try {
      apply(d, requestEpoch);
    } catch (e) {
      console.warn("Modern Dashboard: applySchedulesFromData failed", e);
    }
  }

  function retainPost3PendingData(d, requestEpoch) {
    if (!isPost3Ready()) {
      post3PendingData = d;
      return;
    }
    applySchedulesFromDataSafe(d, requestEpoch);
  }

  function applyPendingPost3Data() {
    const d = post3PendingData;
    post3PendingData = null;
    if (!d) return;
    applySchedulesFromDataSafe(d);
    updateQuickNavVisibility();
  }

  async function loadPost3AfterFirstRender() {
    const ok = await ensurePost3Loaded();
    if (!ok) {
      setStatus("Cameras/scheduler module failed to load — open those tabs to retry", true);
      return;
    }
    applyPendingPost3Data();
  }

  function showDeferredModuleLoading(label) {
    const body = currentBody();
    if (!body) return;
    if (body === tabViewEl) body.className = "tab-view tab-body";
    else body.className = "quick-body";
    body.innerHTML = '<div class="loading"><div class="spinner"></div>Loading ' + label + "…</div>";
  }

  function showDeferredModuleError(id, label) {
    const body = currentBody();
    if (!body) return;
    if (body === tabViewEl) body.className = "tab-view tab-body";
    else body.className = "quick-body";
    body.innerHTML =
      '<div class="empty"><h2>Could not load ' + label + "</h2>" +
      "<p>Check your connection and try again.</p>" +
      '<p><button type="button" class="ghost-btn" id="mld-retry-post3">Retry</button></p></div>';
    body.querySelector("#mld-retry-post3")?.addEventListener("click", () => {
      post3LoadFailed = false;
      void activateDeferredModule(id);
    });
  }

  function deferredModuleStillActive(id) {
    if (tabMode && activeTab === id) return true;
    if (quickPopupOpenType === id) return true;
    return false;
  }

  async function activateDeferredModule(id) {
    const label = id === "cameras" ? "cameras" : "scheduler";
    if (isPost3Ready()) {
      if (id === "cameras") postCall("refreshCamerasPopup");
      else postCall("renderSchedulerView");
      return;
    }
    showDeferredModuleLoading(label);
    const ok = await ensurePost3Loaded();
    if (!deferredModuleStillActive(id)) return;
    if (!ok) {
      showDeferredModuleError(id, label);
      setStatus("Failed to load " + label + " module", true);
      return;
    }
    applyPendingPost3Data();
    if (!deferredModuleStillActive(id)) return;
    if (id === "cameras") postCall("refreshCamerasPopup");
    else postCall("renderSchedulerView");
  }

  function finishDashboardBoot(d) {
    if (applyLocalModeStrategy()) return false;
    // /data reports password state; arm renewal when a saved session is active.
    if (dashboardPasswordRequired && isDashSessionFresh()) {
      setupDashSessionActivityRenewal();
    }
    render(d);
    applyDefaultTabIfNeeded();
    retainPost3PendingData(d);
    void loadPost3AfterFirstRender();
    initAndroidLocalImmersive();
    startPolling();
    startWS();
    return true;
  }

  // Data-first startup: skip /auth/status on the common path. Password-disabled
  // dashboards and valid sessions load /data immediately. On 401, getJson()
  // opens the gate via ensureDashboardAccess() and retries.
  (async function init() {
    syncEmbedStateToMld();
    consumePreferCloudParam();
    loadingState();
    try {
      const d = await fetchData();
      finishDashboardBoot(d);
    } catch (e) {
      console.error("Dashboard init failed:", e);
      // getJson already prompts on 401; only recover here if that path threw auth_required.
      if (e?.code === "auth_required" || /auth required/i.test(String(e?.message || ""))) {
        try {
          loadDashSession();
          if (!isDashSessionFresh()) await ensureDashboardAccess();
          const d = await fetchData();
          finishDashboardBoot(d);
          return;
        } catch (retryErr) {
          console.error("Dashboard auth retry failed:", retryErr);
        }
      }
      const cloud = String(cfg.cloudUrl || loadStoredCloudUrl() || "").trim();
      if (isLocalOrigin() && cloud) {
        cfg.cloudUrl = cloud;
        navigateToCloud();
        return;
      }
      const detail = e?.message ? String(e.message) : "";
      setStatus("Cannot reach hub. Make sure you opened the dashboard via the app URL.", true);
      emptyState(
        '<div class="empty"><h2>Connection error</h2>' +
        'Could not load /data. Open this page through the Modern Dashboard app URL on your hub.' +
        (detail ? '<p class="empty-detail">' + detail.replace(/</g, "&lt;") + '</p>' : '') +
        (cloud ? '<p class="empty-detail"><button type="button" class="ghost-btn" id="fallback-cloud-btn">Open cloud mode</button></p>' : '') +
        '</div>'
      );
      const fallbackBtn = document.getElementById("fallback-cloud-btn");
      if (fallbackBtn) {
        fallbackBtn.addEventListener("click", () => {
          cfg.cloudUrl = cloud;
          navigateToCloud();
        });
      }
    }
  })();

  if (globalThis.__MLD) globalThis.__MLD.updateQuickNavVisibility = updateQuickNavVisibility;

  // HTML title editor + picker live in post2; card helpers live in post.js so
  // post3 can keep scheduler/cameras under Hubitat Cloud's ~122 KB JS limit.
  function closeHtmlTileTitleEditor() {
    const popup = document.getElementById("fav-html-title-editor");
    if (popup) popup.remove();
    htmlTitleEditorOpen = false;
    syncEmbedStateToMld();
  }

  function openHtmlTileTitleEditor(tile) {
    if (postCall("isFavoritesReorderActive")) {
      flash("Finish reordering favorites first", true);
      return;
    }
    closeHtmlTileTitleEditor();
    const popup = ce("div", "confirm-popup open fav-html-title-editor");
    popup.id = "fav-html-title-editor";
    popup.setAttribute("role", "dialog");
    popup.setAttribute("aria-modal", "true");
    popup.setAttribute("aria-labelledby", "fav-html-title-editor-heading");
    const panel = ce("div", "confirm-panel fav-embed-editor-panel");
    const heading = ce("h2", "fav-embed-editor-heading");
    heading.id = "fav-html-title-editor-heading";
    heading.textContent = "Rename HTML tile";
    const help = ce("p", "fav-embed-editor-help");
    help.textContent = "Tile Builder names live in driver state and are not readable by mDash. Set a display name here (syncs across devices).";
    const titleLabel = ce("label", "fav-embed-field");
    const titleSpan = ce("span");
    titleSpan.textContent = "Display name";
    const titleInput = ce("input", "topbar-overflow-input fav-embed-title-input");
    titleInput.type = "text";
    titleInput.maxLength = MAX_EMBED_TITLE;
    titleInput.value = tile.title || tile.attribute || "HTML";
    titleLabel.appendChild(titleSpan);
    titleLabel.appendChild(titleInput);
    const err = ce("div", "fav-embed-editor-error");
    err.hidden = true;
    const actions = ce("div", "confirm-actions");
    const cancel = ce("button", "ghost-btn confirm-cancel");
    cancel.type = "button";
    cancel.textContent = "Cancel";
    const save = ce("button", "confirm-btn");
    save.type = "button";
    save.textContent = "Save";
    actions.appendChild(cancel);
    actions.appendChild(save);
    panel.appendChild(heading);
    panel.appendChild(help);
    panel.appendChild(titleLabel);
    panel.appendChild(err);
    panel.appendChild(actions);
    popup.appendChild(panel);
    appendPopup(popup);
    const close = () => closeHtmlTileTitleEditor();
    cancel.addEventListener("click", close);
    bindPopupDismiss(popup, panel, null, close);
    save.addEventListener("click", async () => {
      const nextTitle = normalizeHtmlTileTitle(titleInput.value, tile.attribute);
      if (!nextTitle) {
        err.hidden = false;
        err.textContent = "Enter a display name";
        return;
      }
      err.hidden = true;
      const idx = htmlTiles.findIndex((candidate) => candidate.id === tile.id);
      const prevTitle = idx >= 0 ? htmlTiles[idx].title : tile.title;
      const prevOverride = htmlTileTitleOverrides[tile.id];
      const liveTitle = tile.liveTitle || (idx >= 0 ? htmlTiles[idx].liveTitle : null) || tile.attribute;
      if (idx >= 0) htmlTiles[idx] = { ...htmlTiles[idx], title: nextTitle, liveTitle: liveTitle || htmlTiles[idx].liveTitle };
      tile.title = nextTitle;
      if (!tile.liveTitle && liveTitle) tile.liveTitle = liveTitle;
      if (nextTitle === liveTitle) delete htmlTileTitleOverrides[tile.id];
      else htmlTileTitleOverrides[tile.id] = nextTitle;
      syncEmbedStateToMld();
      save.disabled = true;
      const saved = await persistFavoriteLayout(favoritesLayout);
      save.disabled = false;
      if (!saved) {
        if (idx >= 0) htmlTiles[idx] = { ...htmlTiles[idx], title: prevTitle };
        tile.title = prevTitle;
        if (prevOverride == null) delete htmlTileTitleOverrides[tile.id];
        else htmlTileTitleOverrides[tile.id] = prevOverride;
        syncEmbedStateToMld();
        return;
      }
      close();
      lastDataSig = "";
      favPopupSig = "";
      if (currentCategory() === "favorites") renderFavoritesPopup();
      flash("HTML tile renamed");
    });
    htmlTitleEditorOpen = true;
    syncEmbedStateToMld();
    requestAnimationFrame(() => {
      titleInput.focus();
      titleInput.select();
    });
  }

  function openHtmlTilePicker() {
    if (postCall("isFavoritesReorderActive")) {
      flash("Finish reordering favorites first", true);
      return;
    }
    const popup = ce("div", "confirm-popup open");
    popup.setAttribute("role", "dialog");
    popup.setAttribute("aria-modal", "true");
    popup.setAttribute("aria-labelledby", "fav-html-picker-title");
    const panel = ce("div", "confirm-panel fav-html-picker-panel");
    const heading = ce("h2", "fav-embed-editor-heading");
    heading.id = "fav-html-picker-title";
    heading.textContent = "Add HTML tiles";
    panel.appendChild(heading);
    const selected = new Set();
    const existing = new Set(favoritesLayout.filter((key) => key.startsWith("h:")));
    const available = htmlTiles.filter((tile) => !existing.has(htmlFavoriteKey(tile.id)));
    const list = ce("div", "fav-html-picker-list");
    if (!htmlTiles.length) {
      const empty = ce("p", "fav-embed-editor-help");
      empty.textContent = "Select HTML source devices in the Modern Dashboard Hubitat app settings, then return here.";
      panel.appendChild(empty);
    } else if (!available.length) {
      const empty = ce("p", "fav-embed-editor-help");
      empty.textContent = "All configured HTML sources are already in Favorites.";
      panel.appendChild(empty);
    } else {
      const help = ce("p", "fav-embed-editor-help");
      help.textContent = "Choose one or more configured device attributes.";
      panel.appendChild(help);
      for (const tile of available) {
        const option = ce("label", "fav-html-picker-option");
        const input = ce("input");
        input.type = "checkbox";
        input.value = tile.id;
        const copy = ce("span", "fav-html-picker-copy");
        const name = ce("span", "fav-html-picker-name");
        name.textContent = tile.title || tile.attribute || "HTML";
        const meta = ce("span", "fav-html-picker-meta");
        meta.textContent = "Device " + tile.deviceId + " · " + tile.attribute;
        copy.appendChild(name);
        copy.appendChild(meta);
        option.appendChild(input);
        option.appendChild(copy);
        list.appendChild(option);
        input.addEventListener("change", () => {
          if (input.checked) selected.add(tile.id);
          else selected.delete(tile.id);
          addBtn.disabled = selected.size === 0;
        });
      }
      panel.appendChild(list);
    }
    const actions = ce("div", "confirm-actions");
    const cancel = ce("button", "ghost-btn confirm-cancel");
    cancel.type = "button";
    cancel.textContent = available.length ? "Cancel" : "Close";
    const addBtn = ce("button", "confirm-btn");
    addBtn.type = "button";
    addBtn.textContent = "Add selected";
    addBtn.disabled = true;
    if (available.length) actions.appendChild(addBtn);
    actions.appendChild(cancel);
    panel.appendChild(actions);
    popup.appendChild(panel);
    const close = () => popup.remove();
    cancel.addEventListener("click", close);
    bindPopupDismiss(popup, panel, null, close);
    addBtn.addEventListener("click", async () => {
      if (!selected.size) return;
      const previousLayout = favoritesLayout.slice();
      const nextLayout = favoritesLayout.slice();
      for (const id of selected) {
        const key = htmlFavoriteKey(id);
        if (!nextLayout.includes(key)) nextLayout.push(key);
      }
      replaceList(favoritesLayout, nextLayout);
      addBtn.disabled = true;
      const saved = await persistFavoriteLayout(nextLayout);
      if (!saved) {
        replaceList(favoritesLayout, previousLayout);
        addBtn.disabled = false;
        return;
      }
      close();
      try {
        const data = await fetchData();
        if (isCurrentDataFetch(data)) render(data);
      } catch {
        if (currentCategory() === "favorites") renderFavoritesPopup();
      }
      updateQuickNavVisibility();
      flash(selected.size === 1 ? "HTML tile added" : selected.size + " HTML tiles added");
    });
    appendPopup(popup);
    requestAnimationFrame(() => {
      const first = list.querySelector("input") || cancel;
      first.focus();
    });
  }

  async function postRename(path, body) {
    let result = await postJsonSilent(path, body);
    if (result.ok || result.error !== "missing params") return result;
    const q = new URLSearchParams();
    for (const [k, v] of Object.entries(body)) q.set(k, v == null ? "" : String(v));
    try {
      const r = await fetch(withToken(path + "?" + q), { cache: "no-store", headers: { Accept: "application/json" } });
      let data = {};
      try { data = await r.json(); } catch {}
      applyDashSessionFromResponse(data);
      return { ok: r.ok, data, error: data?.error };
    } catch {
      return { ok: false, error: "Request failed" };
    }
  }

  function enterRenameMode() {
    if (reorderMode) { flash("Finish reordering first", true); return; }
    const surface = renameSurface();
    if (!surface) { flash("Open a device tab to rename", true); return; }
    setRenameMode(true);
    APP_EL?.classList.add("rename-mode");
    closeTopbarOverflowMenu();
    if (REORDER_CANCEL_BTN) REORDER_CANCEL_BTN.hidden = true;
    if (REORDER_DONE_BTN) {
      REORDER_DONE_BTN.hidden = false;
      REORDER_DONE_BTN.setAttribute("aria-label", "Done renaming");
    }
    flash(surface === "lights" || surface === "sensors" ? "Tap a room or device name to rename" : "Tap a device name to rename");
  }

  // __MLD_SPLIT3__

  document.addEventListener("click", (e) => {
    if (!isRenameMode() || e.target?.closest?.(".confirm-popup")) return;
    const surface = renameSurface();
    if (!surface) return;
    const roomNameEl = e.target?.closest?.(".room-name");
    if (roomNameEl && (surface === "lights" || surface === "sensors")) {
      const card = roomNameEl.closest(".room");
      if (surface === "lights" && !card?.closest("#rooms")) return;
      if (surface === "sensors" && !card?.classList.contains("sensor-room")) return;
      const id = normalizeRoomId(card?.dataset.roomId);
      if (id === -1) return;
      e.preventDefault();
      e.stopPropagation();
      openRoomRenameDialog(id);
      return;
    }
    const nameEl = e.target?.closest?.(".tile-name, .quick-fav-name, .music-name, .sensor-card-name, .quick-fav-tstat-name");
    if (!nameEl) return;
    const host = nameEl.closest("[data-id], [data-tstat-id]");
    const rawId = host?.dataset.id || host?.dataset.tstatId;
    if (!rawId) return;
    if (surface === "favorites" ? !nameEl.closest(".quick-fav-grid") : !!nameEl.closest("[hidden]")) return;
    if (surface === "lights" && !nameEl.closest("#rooms")) return;
    const dev = renameableDevice(rawId);
    if (!dev) return;
    e.preventDefault();
    e.stopPropagation();
    openDeviceRenameDialog(dev);
  }, true);

  function openRenameDialog(opts) {
    closeRenameDialog();
    const popup = ce("div", "confirm-popup open");
    popup.setAttribute("role", "dialog");
    popup.setAttribute("aria-modal", "true");
    popup.setAttribute("aria-labelledby", "rename-dialog-heading");
    popup.innerHTML = '<div class="confirm-panel fav-embed-editor-panel"><h2 class="fav-embed-editor-heading" id="rename-dialog-heading"></h2><p class="fav-embed-editor-help"></p><label class="fav-embed-field"><span>Name</span><input class="topbar-overflow-input fav-embed-title-input" type="text" maxlength="255"></label><p class="rename-preview" hidden></p><div class="fav-embed-editor-error" hidden></div><div class="confirm-actions"><button type="button" class="ghost-btn confirm-cancel">Cancel</button><button type="button" class="confirm-btn">Save</button></div></div>';
    const panel = popup.firstElementChild;
    popup.querySelector("h2").textContent = opts.title;
    popup.querySelector(".fav-embed-editor-help").textContent = opts.help;
    const input = popup.querySelector("input");
    input.value = opts.value || "";
    const preview = popup.querySelector(".rename-preview");
    const err = popup.querySelector(".fav-embed-editor-error");
    const save = popup.querySelector(".confirm-btn");
    const paint = () => {
      if (!opts.previewFor) return;
      preview.hidden = false;
      preview.textContent = opts.previewFor(cleanRename(input.value));
    };
    paint();
    input.addEventListener("input", paint);
    const close = () => closeRenameDialog();
    popup.querySelector(".confirm-cancel").onclick = close;
    bindPopupDismiss(popup, panel, null, close);
    save.addEventListener("click", async () => {
      const next = cleanRename(input.value);
      if (opts.emptyInvalid && !next) {
        err.hidden = false;
        err.textContent = "Enter a name";
        return;
      }
      err.hidden = true;
      save.disabled = true;
      const ok = await opts.onSave(next, err);
      save.disabled = false;
      if (ok) close();
    });
    appendPopup(popup);
    setRenameDialog(popup);
    requestAnimationFrame(() => { input.focus(); input.select(); });
  }

  function openDeviceRenameDialog(dev) {
    const rid = normalizeRoomId(dev.r);
    const roomName = rid === -1 ? null : (roomMap.get(rid) ?? null);
    openRenameDialog({
      title: "Rename device",
      help: "Updates the Hubitat device label. Empty clears it.",
      value: dev.n || "",
      previewFor: renameSurface() === "lights" || renameSurface() === "sensors" ? ((label) => (
        "Room tiles: " + (stripRoomPrefix(label, roomName) || label || "device name")
      )) : null,
      onSave: async (label, err) => {
        const result = await postRename("device/label", { id: dev.i, label });
        if (!result.ok) {
          err.hidden = false;
          err.textContent = result.error || "Could not rename device";
          return false;
        }
        applyDeviceLabel(dev.i, result.data?.n != null ? String(result.data.n) : label);
        showRenamed(dev);
        flash("Device renamed");
        return true;
      },
    });
  }

  function openRoomRenameDialog(roomId) {
    const id = normalizeRoomId(roomId);
    if (id === -1) return;
    openRenameDialog({
      title: "Rename room",
      help: "This changes the room name in Hubitat. Devices stay in the room. Device labels are not changed.",
      value: roomMap.get(id) || "",
      emptyInvalid: true,
      onSave: async (name, err) => {
        const dup = rooms.some((r) => normalizeRoomId(r.id) !== id && String(r.name || "").trim().toLowerCase() === name.toLowerCase());
        if (dup) {
          err.hidden = false;
          err.textContent = "A room with that name already exists";
          return false;
        }
        const result = await postRename("room/name", { id, name });
        if (!result.ok) {
          err.hidden = false;
          err.textContent = result.error || "Could not rename room";
          return false;
        }
        applyRoomName(id, result.data?.name != null ? String(result.data.name) : name);
        flash("Room renamed");
        return true;
      },
    });
  }


  // ---------- shades / fans / music / sensors / scenes (post3; keeps post2 under cloud MQTT limit) ----------
  function makeShadeTile(shade, context) {
    const inFav = context === "favorites";
    const tile = ce("div", "shade-tile" + (inFav ? " quick-fav-span" : ""));
    tile.dataset.id = shade.i;
    tile.dataset.name = String(shade.n || "").toLowerCase();
    const head = ce("div", "quick-fav-row-head");
    const info = ce("div", "shade-info");
    const name = ce("span", "quick-fav-name");
    name.textContent = shade.n || ("Shade " + shade.i);
    const meta = ce("span", "quick-fav-meta");
    meta.textContent = roomLabel(shade.r) + " · " + shadeStatusLabel(shade);
    info.appendChild(name);
    info.appendChild(meta);
    head.appendChild(info);
    const fav = ce("button", "tile-fav");
    fav.type = "button";
    attachFavButton(fav, shade.i);
    head.appendChild(fav);
    tile.appendChild(head);

    const moving = shadeIsMoving(shade);
    const pos = effectiveShadePosition(shade);
    const hasPos = shadeHasPosition(shade);
    let levelLabel = null;
    let slider = null;
    if (hasPos) {
      const sliderWrap = ce("div", "shade-slider-wrap");
      levelLabel = ce("span", "shade-level-label");
      levelLabel.textContent = (pos != null ? pos : "—") + "%";
      slider = ce("div", "slider shade-slider");
      const inner = ce("div", "slider-inner");
      inner.appendChild(ce("div", "slider-fill"));
      slider.appendChild(inner);
      slider.appendChild(ce("div", "slider-thumb"));
      setSliderLevel(slider, pos != null ? pos : 0);
      if (moving) slider.classList.add("disabled");
      sliderWrap.appendChild(levelLabel);
      sliderWrap.appendChild(slider);
      tile.appendChild(sliderWrap);
      if (!moving) {
        attachShadeDrag(tile, slider, shade.i, (lvl) => { levelLabel.textContent = lvl + "%"; });
      }
    }

    const actions = ce("div", "shade-actions");
    const openBtn = ce("button", "quick-lock-btn shade-btn");
    openBtn.type = "button";
    openBtn.innerHTML = SHADE_OPEN_SVG + '<span class="quick-lock-btn-label">Open</span>';
    const closeBtn = ce("button", "quick-lock-btn shade-btn");
    closeBtn.type = "button";
    closeBtn.innerHTML = SHADE_CLOSE_SVG + '<span class="quick-lock-btn-label">Close</span>';
    const st = effectiveShadeState(shade);
    if (st === "open") openBtn.classList.add("active");
    else if (st === "closed") closeBtn.classList.add("active");
    if (moving) {
      openBtn.classList.add("moving");
      closeBtn.classList.add("moving");
      openBtn.disabled = true;
      closeBtn.disabled = true;
    }
    openBtn.addEventListener("click", () => {
      if (!shadeIsMoving(shade) && effectiveShadeState(shade) !== "open") sendShadeCmd(shade.i, "open");
    });
    closeBtn.addEventListener("click", () => {
      if (!shadeIsMoving(shade) && effectiveShadeState(shade) !== "closed") sendShadeCmd(shade.i, "close");
    });
    actions.appendChild(openBtn);
    let stopBtn = null;
    if (shadeHasStop(shade)) {
      stopBtn = ce("button", "quick-lock-btn shade-btn shade-stop-btn");
      stopBtn.type = "button";
      stopBtn.innerHTML = SHADE_STOP_SVG + '<span class="quick-lock-btn-label">Stop</span>';
      stopBtn.addEventListener("click", () => sendShadeCmd(shade.i, "stop"));
      actions.appendChild(stopBtn);
    }
    actions.appendChild(closeBtn);
    tile.appendChild(actions);

    const shadeRec = { el: tile, meta, levelLabel, slider, openBtn, closeBtn, stopBtn, favBtn: fav };
    if (inFav) favShadeMap.set(shade.i, shadeRec);
    else if (context === "popup") shadePopupMap.set(shade.i, shadeRec);
    return tile;
  }

  function updateShadeTile(shade) {
    const rec = shadePopupMap.get(shade.i) || favShadeMap.get(shade.i);
    if (!rec) return;
    const moving = shadeIsMoving(shade);
    const pos = effectiveShadePosition(shade);
    rec.meta.textContent = roomLabel(shade.r) + " · " + shadeStatusLabel(shade);
    if (rec.levelLabel) rec.levelLabel.textContent = (pos != null ? pos : "—") + "%";
    if (rec.slider) {
      setSliderLevel(rec.slider, pos != null ? pos : 0);
      rec.slider.classList.toggle("disabled", moving);
    }
    const st = effectiveShadeState(shade);
    rec.openBtn.classList.toggle("active", st === "open");
    rec.closeBtn.classList.toggle("active", st === "closed");
    rec.openBtn.classList.toggle("moving", moving);
    rec.closeBtn.classList.toggle("moving", moving);
    rec.openBtn.disabled = moving;
    rec.closeBtn.disabled = moving;
    if (rec.stopBtn) rec.stopBtn.classList.toggle("active", moving);
  }

  function updateFavoriteShadeTile(shade) {
    updateShadeTile(shade);
  }

  function shadesListSignature() {
    return windowShades.map((s) => s.i).join(",");
  }

  function refreshBlindsPopup() {
    if (currentCategory() !== "blinds") return;
    const listSig = shadesListSignature();
    const body = currentBody();
    if (!body.querySelector(".quick-list") || listSig !== blindsPopupSig) {
      renderBlindsPopup();
      return;
    }
    for (const shade of windowShades) updateShadeTile(shade);
  }

  function renderBlindsPopup() {
    const popup = ensureQuickPopup();
    syncQuickPopupWidthForOpen(popup);
    const body = currentBody();
    setQuickBodyClass(body, "quick-body quick-body-blinds");
    body.innerHTML = "";
    shadePopupMap.clear();
    blindsPopupSig = shadesListSignature();
    if (!windowShades.length) {
      body.textContent = "No shades selected — add shades in the Hubitat app settings";
      return;
    }
    const sorted = sortByRoomThenFullName(windowShades);
    const list = ce("div", "quick-list");
    for (const shade of sorted) list.appendChild(makeShadeTile(shade, "popup"));
    body.appendChild(list);
  }

  function toggleCeilingFan(id) {
    const fan = ceilingFans.find((f) => f.i === id);
    if (!fan) return;
    sendFanCmd(id, effectiveFanOn(fan) ? "off" : "on");
  }

  function stepCeilingFanSpeed(id, delta) {
    const fan = ceilingFans.find((f) => f.i === id);
    if (!fan) return;
    const speeds = ceilingFanSpeeds(fan);
    if (!speeds.length) return;
    const on = effectiveFanOn(fan);
    const cur = String(effectiveFanSpeed(fan) || "").toLowerCase();
    let idx = speeds.indexOf(cur);
    if (!on || cur === "off") {
      if (delta > 0) sendFanCmd(id, "on");
      return;
    }
    if (idx < 0) {
      if (delta < 0) sendFanCmd(id, "off");
      else sendFanCmd(id, "setSpeed", speeds[0]);
      return;
    }
    const next = idx + delta;
    if (next < 0) {
      sendFanCmd(id, "off");
      return;
    }
    if (next >= speeds.length) return;
    sendFanCmd(id, "setSpeed", speeds[next]);
  }

  function makeFanTile(fan, context) {
    const inFav = context === "favorites";
    const on = effectiveFanOn(fan);
    const sp = String(effectiveFanSpeed(fan) || "").toLowerCase();
    const speeds = ceilingFanSpeeds(fan);
    const idx = speeds.indexOf(sp);
    const tile = ce("div", "fan-tile" + (on ? " is-on" : "") + (inFav ? " quick-fav-span" : ""));
    tile.dataset.id = fan.i;
    tile.dataset.name = String(fan.n || "").toLowerCase();
    tile.dataset.speed = on ? sp : "off";

    const head = ce("div", "quick-fav-row-head");
    const info = ce("div", "shade-info");
    const name = ce("span", "quick-fav-name");
    name.textContent = fan.n || ("Fan " + fan.i);
    const meta = ce("span", "quick-fav-meta");
    meta.textContent = roomLabel(fan.r) + " · " + fanStatusLabel(fan);
    info.appendChild(name);
    info.appendChild(meta);
    head.appendChild(info);
    const fav = ce("button", "tile-fav");
    fav.type = "button";
    attachFavButton(fav, fan.i);
    head.appendChild(fav);
    tile.appendChild(head);

    const controls = ce("div", "fan-controls");
    const minus = ce("button", "fan-step");
    minus.type = "button";
    minus.textContent = "−";
    minus.setAttribute("aria-label", "Decrease fan speed");
    minus.disabled = !on;
    minus.addEventListener("click", () => stepCeilingFanSpeed(fan.i, -1));

    const power = ce("button", "fan-power");
    power.type = "button";
    power.innerHTML = FAN_BTN_SVG;
    power.setAttribute("aria-label", on ? "Turn fan off" : "Turn fan on");
    power.setAttribute("aria-pressed", on ? "true" : "false");
    power.addEventListener("click", () => toggleCeilingFan(fan.i));
    syncFanBladeSpin(power, fan, on, sp);

    const plus = ce("button", "fan-step");
    plus.type = "button";
    plus.textContent = "+";
    plus.setAttribute("aria-label", "Increase fan speed");
    plus.disabled = on && idx >= 0 && idx >= speeds.length - 1;
    plus.addEventListener("click", () => stepCeilingFanSpeed(fan.i, 1));

    controls.appendChild(minus);
    controls.appendChild(power);
    controls.appendChild(plus);
    tile.appendChild(controls);

    const speedLabel = ce("div", "fan-speed-label");
    speedLabel.textContent = fanStatusLabel(fan);
    tile.appendChild(speedLabel);

    if (inFav) {
      favFanMap.set(fan.i, { el: tile, meta, speedLabel, minus, plus, power, favBtn: fav });
    } else if (context === "popup") {
      fansPopupMap.set(fan.i, { el: tile, meta, speedLabel, minus, plus, power, favBtn: fav });
    }
    return tile;
  }

  function updateFanTile(fan) {
    const rec = fansPopupMap.get(fan.i) || favFanMap.get(fan.i);
    if (!rec) return;
    const on = effectiveFanOn(fan);
    const sp = String(effectiveFanSpeed(fan) || "").toLowerCase();
    const speeds = ceilingFanSpeeds(fan);
    const idx = speeds.indexOf(sp);
    rec.el.classList.toggle("is-on", on);
    rec.el.dataset.speed = on ? sp : "off";
    rec.meta.textContent = roomLabel(fan.r) + " · " + fanStatusLabel(fan);
    rec.speedLabel.textContent = fanStatusLabel(fan);
    rec.minus.disabled = !on;
    rec.plus.disabled = on && idx >= 0 && idx >= speeds.length - 1;
    rec.power.setAttribute("aria-label", on ? "Turn fan off" : "Turn fan on");
    rec.power.setAttribute("aria-pressed", on ? "true" : "false");
    syncFanBladeSpin(rec.power, fan, on, sp);
  }

  function fansListSignature() {
    return ceilingFans.map((f) => f.i).join(",");
  }

  function refreshFansPopup() {
    if (currentCategory() !== "fans") return;
    const listSig = fansListSignature();
    const body = currentBody();
    if (!body.querySelector(".quick-list") || listSig !== fansPopupSig) {
      renderFansPopup();
      return;
    }
    for (const fan of ceilingFans) updateFanTile(fan);
  }

  function renderFansPopup() {
    const popup = ensureQuickPopup();
    syncQuickPopupWidthForOpen(popup);
    const body = currentBody();
    setQuickBodyClass(body, "quick-body quick-body-fans");
    body.innerHTML = "";
    fansPopupMap.clear();
    fansPopupSig = fansListSignature();
    if (!ceilingFans.length) {
      body.textContent = "No fans selected — add ceiling fans in the Hubitat app settings";
      return;
    }
    const sorted = sortByRoomThenFullName(ceilingFans);
    const list = ce("div", "quick-list");
    for (const fan of sorted) list.appendChild(makeFanTile(fan, "popup"));
    body.appendChild(list);
  }

  function renderOutletsPopup() {
    const popup = ensureQuickPopup();
    syncQuickPopupWidthForOpen(popup);
    const body = currentBody();
    setQuickBodyClass(body, "quick-body quick-body-outlets");
    body.innerHTML = "";
    outletMap.clear();
    if (!outlets.length) {
      body.textContent = "No outlets configured — add outlets in the Hubitat app settings";
      return;
    }
    const sorted = sortByRoomThenFullName(outlets);
    const grid = ce("div", "quick-fav-grid");
    for (const out of sorted) grid.appendChild(makeOutletTile(out, "outlets"));
    body.appendChild(grid);
    updateStates();
  }

  function normalizeTempSensorForCard(s) {
    return tempPrimaryCardFromRec(s);
  }

  function syncDualSensorSources(s, sen, d) {
    if (sen && d) applySensorPayload(sen, d);
    if (s && d) {
      if (d.temp != null) s.temp = Number(d.temp);
      if (d.bat != null) s.bat = Number(d.bat);
      if (Array.isArray(d.ex) && !sen) {
        s.ex = d.ex.map((e) => ({ k: e.k, v: e.v, u: e.u ?? null }));
      }
    }
    if (s && sen) syncTempSensorFromSensorEntry(s, sen);
  }

  function applySensorLiveAttr(deviceId, attrName, value, unit) {
    const id = Number(deviceId);
    const s = tempSensors.find((x) => x.i === id);
    const sen = sensors.find((x) => x.i === id);
    const nm = String(attrName || "");
    let changed = false;
    let climate = false;
    if (s) {
      if (nm === "temperature") {
        const n = Number(value);
        if (!isNaN(n)) {
          s.temp = Math.round(n);
          changed = true;
          climate = true;
        }
      } else if (nm === "battery") {
        const n = Number(value);
        if (!isNaN(n)) {
          s.bat = Math.round(n);
          changed = true;
        }
      } else if (applyTempSensorWsAttr(s, nm, value, unit)) {
        changed = true;
      }
    }
    if (sen && applySensorWsAttr(sen, nm, value, unit)) {
      changed = true;
      if (nm === "temperature") climate = true;
    }
    if (s && sen && nm !== "temperature") syncTempSensorFromSensorEntry(s, sen);
    if (changed && climate) {
      updateClimateWidgets();
      updateRoomMeta();
    }
    return changed;
  }

  function refreshSensorViews() {
    if (currentCategory() === "sensors") refreshSensorsPopup();
    else if (currentCategory() === "favorites") postCall("refreshFavoritesPopup");
  }


  let musicVolTimer = null;

  function makeMusicRow(dev, context) {
    const inFav = context === "favorites";
    const ctrl = musicControls(dev);
    const playing = isMusicPlaying(effectiveMusicStatus(dev));
    const status = effectiveMusicStatus(dev);
    const vol = effectiveMusicVolume(dev);
    const muted = dev.m === "muted";
    const canPlayPause = ctrl.play || ctrl.pause;

    const row = ce("div", "music-row" + (playing ? " is-playing" : "") + (inFav ? " quick-fav-span" : ""));
    row.dataset.id = dev.i;
    row.dataset.name = String(dev.n || "").toLowerCase();

    const art = ce("div", "music-art" + (playing ? " playing" : ""));
    art.innerHTML = MUSIC_ART_SVG;
    const eq = ce("div", "music-eq");
    eq.setAttribute("aria-hidden", "true");
    for (let b = 0; b < 4; b++) {
      const bar = ce("span");
      bar.style.setProperty("animation-delay", (b * 140) + "ms");
      eq.appendChild(bar);
    }
    art.appendChild(eq);
    let muteBadge = null;
    if (muted && ctrl.mute) {
      muteBadge = ce("span", "music-muted-badge");
      muteBadge.textContent = "Muted";
      art.appendChild(muteBadge);
    }

    const infoHead = ce("div", "music-info-head");
    const info = ce("div", "music-info");
    const name = ce("span", "music-name");
    name.textContent = dev.n || ("Player " + dev.i);
    const track = ce("span", "music-track");
    track.textContent = dev.tr ? dev.tr : (playing ? "Streaming…" : "—");
    const meta = ce("span", "music-meta");
    meta.textContent = roomLabel(dev.r) + " · " + musicStatusLabel(dev);
    info.appendChild(name);
    info.appendChild(track);
    info.appendChild(meta);
    infoHead.appendChild(info);
    const favBtn = ce("button", "tile-fav");
    favBtn.type = "button";
    attachFavButton(favBtn, dev.i);
    infoHead.appendChild(favBtn);

    const transportCount = (ctrl.prev ? 1 : 0) + (canPlayPause ? 1 : 0) + (ctrl.stop ? 1 : 0) + (ctrl.next ? 1 : 0);
    const transport = ce("div", "music-transport" + (transportCount <= 3 ? " is-compact" : ""));
    let playPauseBtn = null;
    let stopBtn = null;
    if (ctrl.prev) {
      const prevBtn = ce("button", "music-btn");
      prevBtn.type = "button";
      prevBtn.setAttribute("aria-label", "Previous track");
      prevBtn.innerHTML = MUSIC_PREV_SVG;
      prevBtn.addEventListener("click", () => sendMusicCmd(dev.i, "previousTrack"));
      transport.appendChild(prevBtn);
    }
    if (canPlayPause) {
      playPauseBtn = ce("button", "music-btn music-btn-primary");
      playPauseBtn.type = "button";
      const isPlay = !playing;
      playPauseBtn.setAttribute("aria-label", isPlay ? "Play" : "Pause");
      playPauseBtn.innerHTML = isPlay ? MUSIC_PLAY_SVG : MUSIC_PAUSE_SVG;
      if (playing) playPauseBtn.classList.add("active");
      playPauseBtn.addEventListener("click", () => {
        const live = music.find((m) => m.i === dev.i) || dev;
        const liveCtrl = musicControls(live);
        const nowPlaying = isMusicPlaying(effectiveMusicStatus(live));
        if (!nowPlaying) sendMusicCmd(dev.i, "play");
        else if (liveCtrl.pause) sendMusicCmd(dev.i, "pause");
        else sendMusicCmd(dev.i, "stop");
      });
      transport.appendChild(playPauseBtn);
    }
    if (ctrl.stop) {
      stopBtn = ce("button", "music-btn");
      stopBtn.type = "button";
      stopBtn.setAttribute("aria-label", "Stop");
      stopBtn.innerHTML = MUSIC_STOP_SVG;
      if (status === "stopped") stopBtn.classList.add("active");
      stopBtn.addEventListener("click", () => sendMusicCmd(dev.i, "stop"));
      transport.appendChild(stopBtn);
    }
    if (ctrl.next) {
      const nextBtn = ce("button", "music-btn");
      nextBtn.type = "button";
      nextBtn.setAttribute("aria-label", "Next track");
      nextBtn.innerHTML = MUSIC_NEXT_SVG;
      nextBtn.addEventListener("click", () => sendMusicCmd(dev.i, "nextTrack"));
      transport.appendChild(nextBtn);
    }

    const volWrap = ce("div", "music-volume");
    const volIcon = ce("span", "music-volume-icon");
    volIcon.textContent = vol == null ? "♪" : (vol === 0 || muted ? "🔇" : (vol < 34 ? "🔈" : (vol < 67 ? "🔉" : "🔊")));
    const slider = document.createElement("input");
    slider.type = "range";
    slider.min = "0";
    slider.max = "100";
    slider.step = "1";
    slider.value = String(vol == null ? 0 : vol);
    slider.className = "music-volume-slider";
    slider.setAttribute("aria-label", "Volume");
    slider.style.setProperty("--vol", String(vol == null ? 0 : vol) + "%");
    if (vol == null || !ctrl.volume) slider.disabled = true;
    let pendingVol = null;
    slider.addEventListener("input", () => {
      pendingVol = Number(slider.value);
      slider.style.setProperty("--vol", String(pendingVol) + "%");
      setMusicOptimistic(dev.i, { v: pendingVol });
      const volNow = Number(slider.value);
      volIcon.textContent = volNow === 0 || muted ? "🔇" : (volNow < 34 ? "🔈" : (volNow < 67 ? "🔉" : "🔊"));
      if (musicVolTimer) clearTimeout(musicVolTimer);
      musicVolTimer = setTimeout(() => {
        const v = pendingVol;
        pendingVol = null;
        musicVolTimer = null;
        if (v == null) return;
        sendMusicCmd(dev.i, "setVolume", v);
      }, 280);
    });
    volWrap.appendChild(volIcon);
    volWrap.appendChild(slider);

    row.appendChild(art);
    row.appendChild(infoHead);
    if (transport.childElementCount || ctrl.volume) {
      const right = ce("div", "music-right");
      if (transport.childElementCount) right.appendChild(transport);
      if (ctrl.volume) right.appendChild(volWrap);
      row.appendChild(right);
    }

    if (inFav) {
      favMusicMap.set(dev.i, {
        el: row, art, track, meta, playPauseBtn, stopBtn, volIcon, slider, muteBadge, favBtn, i: dev.i,
      });
    }
    return row;
  }

  function updateFavoriteMusicRow(dev) {
    const rec = favMusicMap.get(dev.i);
    if (!rec) return;
    const ctrl = musicControls(dev);
    const playing = isMusicPlaying(effectiveMusicStatus(dev));
    const status = effectiveMusicStatus(dev);
    const vol = effectiveMusicVolume(dev);
    const muted = dev.m === "muted";
    rec.el.classList.toggle("is-playing", playing);
    rec.art.classList.toggle("playing", playing);
    rec.track.textContent = dev.tr ? dev.tr : (playing ? "Streaming…" : "—");
    rec.meta.textContent = roomLabel(dev.r) + " · " + musicStatusLabel(dev);
    if (rec.playPauseBtn) {
      rec.playPauseBtn.setAttribute("aria-label", playing ? "Pause" : "Play");
      rec.playPauseBtn.innerHTML = playing ? MUSIC_PAUSE_SVG : MUSIC_PLAY_SVG;
      rec.playPauseBtn.classList.toggle("active", playing);
    }
    if (rec.stopBtn) rec.stopBtn.classList.toggle("active", status === "stopped");
    if (rec.slider && vol != null) {
      rec.slider.value = String(vol);
      rec.slider.style.setProperty("--vol", String(vol) + "%");
    }
    if (rec.volIcon) {
      rec.volIcon.textContent = vol == null ? "♪" : (vol === 0 || muted ? "🔇" : (vol < 34 ? "🔈" : (vol < 67 ? "🔉" : "🔊")));
    }
    if (ctrl.mute) {
      if (muted && !rec.muteBadge) {
        rec.muteBadge = ce("span", "music-muted-badge");
        rec.muteBadge.textContent = "Muted";
        rec.art.appendChild(rec.muteBadge);
      } else if (!muted && rec.muteBadge) {
        rec.muteBadge.remove();
        rec.muteBadge = null;
      }
    }
  }

  function renderMusicPopup() {
    const popup = ensureQuickPopup();
    syncQuickPopupWidthForOpen(popup);
    const body = currentBody();
    setQuickBodyClass(body, "quick-body quick-body-music");
    body.innerHTML = "";
    const sorted = sortByRoomThenFullName(music).filter(musicHasControls);
    if (!sorted.length) {
      body.textContent = "No speakers selected — add music players, speakers, or media-transport devices in the Hubitat app settings";
      return;
    }
    const list = ce("div", "quick-list music-list");
    for (const dev of sorted) list.appendChild(makeMusicRow(dev, "popup"));
    body.appendChild(list);
  }

  function renderHubModePopup() {
    const popup = ensureQuickPopup();
    syncQuickPopupWidthForOpen(popup);
    const body = popup._body;
    body.className = "quick-body quick-body-hub-mode";
    body.innerHTML = "";
    if (!hubModes.length) {
      body.textContent = "No hub modes configured";
      return;
    }
    const grid = ce("div", "hub-mode-grid");
    for (const mode of hubModes) {
      const meta = hubModeMeta(mode);
      const b = ce("button", "hub-mode-btn");
      b.type = "button";
      b.innerHTML = meta.svg;
      const label = ce("span", "hub-mode-label");
      label.textContent = mode;
      b.appendChild(label);
      if (mode === currentHubMode) b.classList.add("active");
      b.addEventListener("click", async () => {
        if (mode === currentHubMode) return;
        hapticTap();
        const prev = currentHubMode;
        currentHubMode = mode;
        setHubModeLock();
        renderHubModePopup();
        const ok = await setHubModeApi(mode);
        if (!ok) {
          currentHubMode = prev;
          clearHubModeLock();
          renderHubModePopup();
        }
      });
      grid.appendChild(b);
    }
    body.appendChild(grid);
  }

  function ensurePinPadPopup() {
    if (pinPadPopup) return pinPadPopup;
    pinPadPopup = ce("div", "pin-pad-popup");
    pinPadPopup.hidden = true;
    pinPadPopup.setAttribute("role", "dialog");
    pinPadPopup.setAttribute("aria-modal", "true");
    const panel = ce("div", "pin-pad-panel");
    const title = ce("h2", "pin-pad-title");
    const error = ce("p", "pin-pad-error");
    error.hidden = true;
    error.setAttribute("role", "alert");
    error.setAttribute("aria-live", "polite");
    const dots = ce("div", "pin-dots");
    const keys = ce("div", "pin-keys");
    const actions = ce("div", "pin-actions");
    const cancel = ce("button", "ghost-btn pin-cancel");
    cancel.type = "button";
    cancel.textContent = "Cancel";
    const submit = ce("button", "confirm-btn pin-submit");
    submit.type = "button";
    submit.textContent = "Submit";
    actions.appendChild(cancel);
    actions.appendChild(submit);
    panel.appendChild(title);
    panel.appendChild(error);
    panel.appendChild(dots);
    panel.appendChild(keys);
    panel.appendChild(actions);
    pinPadPopup.appendChild(panel);
    appendPopup(pinPadPopup);

    bindPopupDismiss(pinPadPopup, panel, null, () => {
      pinPadState?.onCancel?.();
      closePinPad();
    });
    cancel.addEventListener("click", (e) => {
      e.stopPropagation();
      pinPadState?.onCancel?.();
      closePinPad();
    });
    submit.addEventListener("click", (e) => {
      e.stopPropagation();
      hapticTap();
      if (!pinPadState?.pin?.length) return;
      pinPadState?.onSubmit?.(pinPadState.pin);
    });
    document.addEventListener("keydown", (e) => {
      if (!pinPadPopup.classList.contains("open")) return;
      if (e.key === "Escape") {
        pinPadState?.onCancel?.();
        closePinPad();
        return;
      }
      if (e.key >= "0" && e.key <= "9") {
        e.preventDefault();
        appendPinDigit(e.key);
      } else if (e.key === "Backspace") {
        e.preventDefault();
        backspacePinDigit();
      } else if (e.key === "Enter") {
        e.preventDefault();
        if (pinPadState?.pin?.length) pinPadState.onSubmit?.(pinPadState.pin);
      }
    });

    pinPadPopup._title = title;
    pinPadPopup._error = error;
    pinPadPopup._dots = dots;
    pinPadPopup._keys = keys;
    pinPadPopup._submit = submit;
    return pinPadPopup;
  }

  function showPinPadError(message) {
    if (!pinPadPopup?._error) return;
    pinPadPopup._error.textContent = message;
    pinPadPopup._error.hidden = false;
  }

  function clearPinPadError() {
    if (!pinPadPopup?._error) return;
    pinPadPopup._error.textContent = "";
    pinPadPopup._error.hidden = true;
  }

  function renderPinPadDots() {
    if (!pinPadPopup || !pinPadState) return;
    const len = pinPadState.pin.length;
    pinPadPopup._dots.innerHTML = "";
    for (let i = 0; i < Math.max(4, len); i++) {
      const dot = ce("span", "pin-dot");
      if (i < len) dot.classList.add("filled");
      pinPadPopup._dots.appendChild(dot);
    }
    pinPadPopup._submit.disabled = len === 0;
  }

  function appendPinDigit(d) {
    if (!pinPadState || pinPadState.pin.length >= 8) return;
    hapticTap();
    clearPinPadError();
    pinPadState.pin += d;
    renderPinPadDots();
  }

  function backspacePinDigit() {
    if (!pinPadState || !pinPadState.pin.length) return;
    hapticTap();
    clearPinPadError();
    pinPadState.pin = pinPadState.pin.slice(0, -1);
    renderPinPadDots();
  }

  function closePinPad() {
    if (!pinPadPopup) return;
    pinPadPopup.hidden = true;
    pinPadPopup.classList.remove("open");
    pinPadPopup.classList.remove("shake");
    clearPinPadError();
    pinPadState = null;
  }

  function openPinPad({ title, onSubmit, onCancel }) {
    cancelAllSlideGestures();
    const popup = ensurePinPadPopup();
    pinPadState = { pin: "", onSubmit, onCancel };
    popup._title.textContent = title;
    popup.setAttribute("aria-label", title);
    popup._keys.innerHTML = "";
    for (let d = 1; d <= 9; d++) {
      const key = ce("button", "pin-key");
      key.type = "button";
      key.textContent = String(d);
      key.addEventListener("click", (e) => {
        e.stopPropagation();
        appendPinDigit(String(d));
      });
      popup._keys.appendChild(key);
    }
    const blank = ce("span", "pin-key-spacer");
    popup._keys.appendChild(blank);
    const zero = ce("button", "pin-key");
    zero.type = "button";
    zero.textContent = "0";
    zero.addEventListener("click", (e) => {
      e.stopPropagation();
      appendPinDigit("0");
    });
    popup._keys.appendChild(zero);
    const back = ce("button", "pin-key pin-key-back");
    back.type = "button";
    back.setAttribute("aria-label", "Backspace");
    back.textContent = "\u232b";
    back.addEventListener("click", (e) => {
      e.stopPropagation();
      backspacePinDigit();
    });
    popup._keys.appendChild(back);
    renderPinPadDots();
    clearPinPadError();
    popup.hidden = false;
    popup.classList.remove("shake");
    popup.classList.add("open");
    popup._submit.focus();

    return {
      close: closePinPad,
      shake() {
        popup.classList.remove("shake");
        void popup.offsetWidth;
        popup.classList.add("shake");
        showPinPadError("Wrong PIN. Try again.");
        if (pinPadState) pinPadState.pin = "";
        renderPinPadDots();
      },
    };
  }

  function promptGarageOpenPin(garageId, garageName) {
    hapticTap();
    const pad = openPinPad({
      title: "Enter PIN to open" + (garageName ? " " + garageName : ""),
      onSubmit: async (pin) => {
        const result = await sendGarageCmd(garageId, "open", pin);
        if (!result?.ok && (result?.status === 403 || result?.error === "wrong pin")) {
          pad.shake();
          return;
        }
        if (result?.ok) {
          pad.close();
          return;
        }
        if (result?.error === "pin not configured") flash("Set unlock PIN in Hubitat app settings", true);
        pad.close();
      },
    });
  }

  function promptUnlockPin(lockId, lockName) {
    hapticTap();
    const pad = openPinPad({
      title: "Enter PIN to unlock" + (lockName ? " " + lockName : ""),
      onSubmit: async (pin) => {
        const result = await sendLockCmd(lockId, "unlock", pin);
        if (!result?.ok && (result?.status === 403 || result?.error === "wrong pin")) {
          pad.shake();
          return;
        }
        if (result?.ok) {
          pad.close();
          return;
        }
        if (result?.error === "pin not configured") flash("Set unlock PIN in Hubitat app settings", true);
        pad.close();
      },
    });
  }

  function runHsmAction(title, cmd) {
    hapticTap();
    if (hsmPinRequired) {
      const pad = openPinPad({
        title: "Enter PIN to " + title,
        onSubmit: (pin) => setHsmApi(cmd, pin, pad),
      });
      return;
    }
    setHsmApi(cmd, null, null);
  }

  function appendHsmModeButtons(container, modes, { skipActive = true } = {}) {
    for (const mode of modes) {
      const b = ce("button", "tstat-mode quick-hsm-mode");
      b.type = "button";
      b.innerHTML = (mode.svg || "") + '<span class="quick-hsm-mode-label">' + mode.label + "</span>";
      if (hsmModeIsActive(hsmStatus, mode)) {
        b.classList.add("active");
        const activeClass = hsmModeActiveClass(mode, hsmStatus);
        if (activeClass) b.classList.add(activeClass);
      }
      b.addEventListener("click", () => {
        if (skipActive && hsmModeIsActive(hsmStatus, mode)) return;
        runHsmAction(mode.label, mode.cmd);
      });
      container.appendChild(b);
    }
  }

  function renderSecurityPopup() {
    const popup = ensureQuickPopup();
    syncQuickPopupWidthForOpen(popup);
    const body = popup._body;
    body.className = "quick-body quick-body-security";
    body.innerHTML = "";
    if (!hsmEnabled) {
      body.textContent = "Enable HSM control in the Hubitat app settings";
      return;
    }

    const statusTone = hsmStatusTone(hsmStatus, hsmAlert);
    const statusWrap = ce("div", "quick-hsm-status quick-hsm-status--" + statusTone);
    if (hsmHasActiveAlert(hsmAlert)) statusWrap.classList.add("alert");
    const statusLabel = ce("span", "quick-hsm-status-label");
    statusLabel.textContent = hsmStatusLabel(hsmStatus);
    statusWrap.appendChild(statusLabel);
    const monMeta = ce("span", "quick-hsm-status-meta quick-hsm-status-meta--" + hsmMonitoringTone(hsmStatus));
    monMeta.textContent = hsmMonitoringLabel(hsmStatus);
    statusWrap.appendChild(monMeta);
    body.appendChild(statusWrap);

    if (hsmHasActiveAlert(hsmAlert)) {
      const alertBanner = ce("div", "quick-hsm-alert-banner");
      const alertText = ce("span", "quick-hsm-alert");
      alertText.textContent = hsmAlertLabel(hsmAlert, hsmAlertDesc);
      alertBanner.appendChild(alertText);
      const cancelBtn = ce("button", "quick-hsm-cancel-btn");
      cancelBtn.type = "button";
      cancelBtn.innerHTML = HSM_CANCEL_ALERT_SVG + '<span class="quick-hsm-cancel-label">Cancel Alert</span>';
      cancelBtn.addEventListener("click", () => {
        runHsmAction("cancel alert", "cancelAlerts");
      });
      alertBanner.appendChild(cancelBtn);
      body.appendChild(alertBanner);
    }

    const intrSection = ce("div", "quick-hsm-section");
    const intrTitle = ce("h3", "quick-hsm-section-title");
    intrTitle.textContent = "Intrusion";
    intrSection.appendChild(intrTitle);
    if (hsmIntrusionArmed(hsmStatus)) {
      const intrMeta = ce("p", "quick-hsm-section-meta quick-hsm-section-meta--" + hsmIntrusionTone(hsmStatus));
      intrMeta.textContent = hsmStatusLabel(hsmStatus);
      intrSection.appendChild(intrMeta);
    }
    const intrModes = ce("div", "tstat-modes quick-hsm-modes");
    appendHsmModeButtons(intrModes, HSM_INTRUSION_MODES);
    intrSection.appendChild(intrModes);
    body.appendChild(intrSection);

    const monSection = ce("div", "quick-hsm-section");
    const monTitle = ce("h3", "quick-hsm-section-title");
    monTitle.textContent = "Leak & Environmental";
    monSection.appendChild(monTitle);
    const monDesc = ce("p", "quick-hsm-section-meta quick-hsm-section-meta--" + hsmMonitoringTone(hsmStatus));
    monDesc.textContent = hsmMonitoringLabel(hsmStatus);
    monSection.appendChild(monDesc);
    const monModes = ce("div", "tstat-modes quick-hsm-modes");
    appendHsmModeButtons(monModes, HSM_MONITORING_MODES);
    monSection.appendChild(monModes);
    body.appendChild(monSection);

    const ruleSection = ce("div", "quick-hsm-section");
    const ruleTitle = ce("h3", "quick-hsm-section-title");
    ruleTitle.textContent = "Custom Rules";
    ruleSection.appendChild(ruleTitle);
    const ruleDesc = ce("p", "quick-hsm-section-meta");
    ruleDesc.textContent = "Hubitat Safety Monitor custom monitoring rules";
    ruleSection.appendChild(ruleDesc);
    const ruleModes = ce("div", "tstat-modes quick-hsm-modes");
    appendHsmModeButtons(ruleModes, HSM_RULE_MODES, { skipActive: false });
    ruleSection.appendChild(ruleModes);
    body.appendChild(ruleSection);
  }

  async function sendValveCmd(id, cmd) {
    const valve = valves.find((v) => v.i === id);
    if (!valve) return { ok: false };
    hapticTap();
    const patch = cmd === "open" ? { st: "opening" } : cmd === "close" ? { st: "closing" } : null;
    if (patch) {
      setValveOptimistic(id, patch);
      if (currentCategory() === "sensors") refreshSensorsPopup();
      else if (currentCategory() === "favorites") postCall("refreshFavoritesPopup");
    }
    const result = await sendCmd(id, cmd);
    if (!result.ok) {
      reconcileValve(id);
      if (currentCategory() === "sensors") refreshSensorsPopup();
      else if (currentCategory() === "favorites") postCall("refreshFavoritesPopup");
    } else {
      reconcileValve(id);
    }
    return result;
  }

  function reconcileValve(id) {
    setTimeout(() => refreshDevice(id), 700);
    setTimeout(() => refreshDevice(id), 2200);
  }

  // ---------- sensors popup ----------
  const SENSOR_TYPE_ORDER = Object.keys(SENSOR_TYPE_META);

  function sensorTypeOrder(t) {
    const idx = SENSOR_TYPE_ORDER.indexOf(t);
    return idx >= 0 ? idx : SENSOR_TYPE_ORDER.length;
  }

  function sortSensorsInRoom(devs, roomName) {
    return devs.slice().sort((a, b) => {
      const ta = sensorTypeOrder(a.t) - sensorTypeOrder(b.t);
      if (ta !== 0) return ta;
      return compareDevicesInRoom(a, b, roomName);
    });
  }

  function groupSensorsByRoom(merged) {
    const groups = new Map();
    for (const dev of merged) {
      const rid = normalizeRoomId(dev.r);
      if (!groups.has(rid)) groups.set(rid, []);
      groups.get(rid).push(dev);
    }
    return groups;
  }

  function groupRoomSensorsByType(devs) {
    const types = [];
    let lastType = null;
    for (const dev of devs) {
      if (dev.t !== lastType) {
        types.push({ type: dev.t, devs: [] });
        lastType = dev.t;
      }
      types[types.length - 1].devs.push(dev);
    }
    return types;
  }

  function mergedSensorList() {
    const byId = new Map();
    for (const s of tempSensors) {
      byId.set(String(s.i), normalizeTempSensorForCard(s));
    }
    for (const s of sensors) {
      const tempRec = tempSensors.find((x) => x.i === s.i);
      byId.set(String(s.i), buildMergedSensorCard(tempRec, s));
    }
    // Valve controls take priority if a valve also exposes a sensor capability.
    for (const v of valves) byId.set(String(v.i), normalizeValveForCard(v));
    const out = [...byId.values()];
    out.sort((a, b) => {
      const ta = sensorTypeOrder(a.t) - sensorTypeOrder(b.t);
      if (ta !== 0) return ta;
      return String(a.n || "").localeCompare(String(b.n || ""), undefined, { sensitivity: "base", numeric: true });
    });
    return out;
  }

  function sensorsPopupSignature() {
    return mergedSensorList().map((d) => `${d.i}:${d.r}:${d.t}:${d.v}:${d.a}:${d.le ?? ""}:${sensorBatteryPct(d)}:${(d.ex || []).map((e) => e.k + e.v).join(".")}`).join("|");
  }

  function sensorTypesWithCounts() {
    const counts = new Map();
    for (const d of mergedSensorList()) {
      for (const t of sensorCardFilterTypes(d)) {
        counts.set(t, (counts.get(t) || 0) + 1);
      }
    }
    return [...counts.entries()].sort((a, b) => sensorTypeLabel(a[0]).localeCompare(sensorTypeLabel(b[0])));
  }

  function sensorMatchesFilter(dev) {
    if (!sensorTypeFilter.size) return true;
    const types = sensorCardFilterTypes(dev);
    for (const t of sensorTypeFilter) {
      if (types.has(t)) return true;
    }
    return false;
  }

  function syncSensorFilterBtn() {
    if (!sensorFilterBtnEl) return;
    const n = sensorTypeFilter.size;
    sensorFilterBtnEl.classList.toggle("is-active", n > 0 || sensorFilterOpen);
    let badge = sensorFilterBtnEl.querySelector(".sensor-filter-btn-badge");
    if (n > 0) {
      if (!badge) {
        badge = ce("span", "sensor-filter-btn-badge");
        sensorFilterBtnEl.appendChild(badge);
      }
      badge.textContent = String(n);
      badge.hidden = false;
    } else if (badge) badge.hidden = true;
  }

  function syncSensorFilterChips() {
    if (!sensorFilterChipsEl) return;
    for (const btn of sensorFilterChipsEl.querySelectorAll(".sensor-filter-chip")) {
      const t = btn.dataset.type;
      const on = t === "all" ? !sensorTypeFilter.size : sensorTypeFilter.has(t);
      btn.classList.toggle("active", on);
      btn.setAttribute("aria-pressed", on ? "true" : "false");
    }
  }

  function applySensorTypeFilter() {
    let visible = 0;
    for (const dev of mergedSensorList()) {
      const rec = sensorCardMap.get(dev.i);
      if (!rec) continue;
      const show = sensorMatchesFilter(dev);
      rec.el.hidden = !show;
      if (show && !rec.el.classList.contains("search-hidden")) visible++;
    }
    for (const [, rec] of sensorRoomEls) {
      const visibleCards = rec.body.querySelectorAll(".sensor-card:not([hidden]):not(.search-hidden)");
      rec.card.classList.toggle("hidden", visibleCards.length === 0);
    }
    if (sensorFilterEmptyEl) sensorFilterEmptyEl.hidden = visible > 0;
    syncSensorFilterBtn();
    syncSensorFilterChips();
  }

  function buildSensorFilterBar() {
    const toolbar = ce("div", "sensor-toolbar");
    const filterBtn = ce("button", "sensor-filter-btn");
    filterBtn.type = "button";
    filterBtn.innerHTML = FILTER_SVG + '<span class="sensor-filter-btn-label">Filter</span>';
    filterBtn.setAttribute("aria-expanded", sensorFilterOpen ? "true" : "false");
    filterBtn.setAttribute("aria-label", "Filter sensors by type");
    toolbar.appendChild(filterBtn);
    sensorFilterBtnEl = filterBtn;

    const chips = ce("div", "sensor-filter-chips");
    chips.hidden = !sensorFilterOpen;
    chips.classList.toggle("is-open", sensorFilterOpen);
    const allBtn = ce("button", "sensor-filter-chip");
    allBtn.type = "button";
    allBtn.dataset.type = "all";
    allBtn.textContent = "All";
    allBtn.setAttribute("aria-pressed", !sensorTypeFilter.size ? "true" : "false");
    if (!sensorTypeFilter.size) allBtn.classList.add("active");
    allBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      sensorTypeFilter.clear();
      applySensorTypeFilter();
    });
    chips.appendChild(allBtn);
    for (const [t, n] of sensorTypesWithCounts()) {
      const btn = ce("button", "sensor-filter-chip sensor-filter-chip--" + t);
      btn.type = "button";
      btn.dataset.type = t;
      btn.textContent = sensorTypeLabel(t) + " " + n;
      btn.setAttribute("aria-pressed", sensorTypeFilter.has(t) ? "true" : "false");
      if (sensorTypeFilter.has(t)) btn.classList.add("active");
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        if (sensorTypeFilter.has(t)) sensorTypeFilter.delete(t);
        else sensorTypeFilter.add(t);
        applySensorTypeFilter();
      });
      chips.appendChild(btn);
    }
    sensorFilterChipsEl = chips;
    filterBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      sensorFilterOpen = !sensorFilterOpen;
      chips.hidden = !sensorFilterOpen;
      chips.classList.toggle("is-open", sensorFilterOpen);
      filterBtn.setAttribute("aria-expanded", sensorFilterOpen ? "true" : "false");
      syncSensorFilterBtn();
    });
    syncSensorFilterBtn();
    return { toolbar, chips };
  }

  function sensorBatteryPct(dev) {
    const ex = dev.ex || [];
    const entry = ex.find((e) => e.k === "battery");
    if (entry?.v != null && entry.v !== "") {
      const n = Number(entry.v);
      if (!isNaN(n)) return Math.round(n);
    }
    const bat = dev.bat ?? dev._ref?.bat;
    if (bat != null && bat !== "") {
      const n = Number(bat);
      if (!isNaN(n)) return Math.round(n);
    }
    return null;
  }

  function sensorBatteryLabel(dev) {
    const pct = sensorBatteryPct(dev);
    return pct != null ? pct + "% battery" : "";
  }

  function sensorCompactKindLabel(dev, pill) {
    const t = dev.t || "generic";
    if (t === "illuminance") return "Lux";
    if (t === "humidity") return "Humidity";
    if (t === "temp") return "Temp";
    if (t === "generic") {
      const ex = sortSensorExForDisplay(dev.ex, sensorExFooterExcludeForType(t), t);
      if (ex.length) {
        const k = String(ex[0].k || "").toLowerCase();
        if (k === "illuminance") return "Lux";
        return humanizeAttr(ex[0].k);
      }
    }
    const typeLbl = sensorTypeLabel(t);
    if (typeLbl !== "Sensor") return typeLbl;
    const p = String(pill || "").trim();
    return p || typeLbl;
  }

  function sensorExFooter(dev) {
    const ex = sortSensorExForDisplay(dev.ex, sensorExFooterExcludeForType(dev.t), dev.t);
    if (!ex.length) return "";
    const parts = [];
    for (const e of ex.slice(0, 4)) {
      let txt = humanizeAttr(e.k);
      const v = e.v;
      if (v != null && v !== "") {
        if (e.k === "temperature") txt += " " + Math.round(Number(v)) + tstatTempSuffix(e.u);
        else if (e.k === "humidity") txt += " " + Math.round(Number(v)) + "%";
        else if (e.k === "illuminance") txt += " " + Math.round(Number(v)) + " lx";
        else txt += " " + v + (e.u ? " " + e.u : "");
      }
      parts.push(txt);
    }
    return parts.join(" · ");
  }

  function applySensorCardState(card, dev, rec) {
    const meta = SENSOR_TYPE_META[dev.t] || SENSOR_TYPE_META.generic;
    card.style.setProperty("--sensor-accent", meta.accent);
    let hero, pill, alert;
    if (dev.t === "temp") {
      hero = formatRoomTemp(dev._ref || dev);
      pill = "Temp";
      alert = false;
    } else if (dev.t === "valve") {
      const d = sensorDisplay({ ...dev, v: effectiveValveState(dev._ref || dev) });
      hero = d.hero; pill = d.pill; alert = d.alert;
    } else {
      const d = sensorDisplay(dev);
      hero = d.hero; pill = d.pill; alert = d.alert;
    }
    for (const cls of Array.from(card.classList)) {
      if (cls.startsWith("sensor-card--")) card.classList.remove(cls);
    }
    card.classList.add("sensor-card--" + (dev.t || "generic"));
    card.classList.toggle("is-alert", !!alert);
    rec.heroEl.textContent = hero;
    if (pill) {
      rec.pillEl.hidden = false;
      rec.pillTxt.textContent = pill;
      rec.dot.classList.toggle("is-active", !!alert);
    } else {
      rec.pillEl.hidden = true;
    }
    rec.footEl.textContent = sensorCardFootText(dev, sensorExFooter);
    rec.footEl.hidden = !rec.footEl.textContent;
    if (rec.kindEl) rec.kindEl.textContent = sensorCompactKindLabel(dev, pill);
    const batTxt = sensorBatteryLabel(dev);
    rec.batteryEl.textContent = batTxt;
    rec.batteryEl.hidden = !batTxt;
    if (rec.actionsEl) rec.actionsEl.hidden = !batTxt;
    const lastTxt = sensorLastEventLine(dev);
    card.setAttribute("aria-label", (dev.n || "Sensor") + ", " + roomLabel(dev.r) + ", " + sensorTypeLabel(dev.t) + (pill ? ", " + pill : "") + (lastTxt ? ", " + lastTxt : "") + (batTxt ? ", " + batTxt : ""));
    if (dev.t === "valve" && rec.openBtn && rec.closeBtn) {
      const valve = dev._ref || dev;
      const moving = valveIsMoving(valve);
      const st = effectiveValveState(valve);
      rec.openBtn.classList.toggle("active", st === "open");
      rec.closeBtn.classList.toggle("active", st === "closed");
      rec.openBtn.classList.toggle("moving", moving);
      rec.closeBtn.classList.toggle("moving", moving);
      rec.openBtn.disabled = moving;
      rec.closeBtn.disabled = moving;
    }
  }

  function makeSensorCard(dev, context) {
    const meta = SENSOR_TYPE_META[dev.t] || SENSOR_TYPE_META.generic;
    const card = ce("div", "sensor-card sensor-card--" + (dev.t || "generic"));
    card.style.setProperty("--sensor-accent", meta.accent);
    card.dataset.id = dev.i;
    card.dataset.name = String(dev.n || "").toLowerCase();
    const top = ce("div", "sensor-card-top");
    const icon = ce("span", "sensor-card-icon");
    icon.innerHTML = meta.svg;
    const pill = ce("span", "sensor-card-pill");
    const dot = ce("span", "sensor-card-dot");
    const pillTxt = ce("span", "sensor-card-pill-txt");
    pill.appendChild(dot);
    pill.appendChild(pillTxt);
    top.appendChild(icon);
    top.appendChild(pill);
    const fav = ce("button", "sensor-card-fav tile-fav");
    fav.type = "button";
    attachFavButton(fav, dev.i);
    top.appendChild(fav);
    const hero = ce("div", "sensor-card-value");
    const name = ce("div", "sensor-card-name");
    const fullName = dev.n || ("Sensor " + dev.i);
    const roomName = dev.r != null && dev.r !== -1 ? roomMap.get(dev.r) : null;
    const displayName = context === "sensors"
      ? ((dev.n ? stripRoomPrefix(dev.n, roomName) : null) || fullName)
      : fullName;
    name.textContent = displayName;
    if (dev.n && displayName !== dev.n) name.title = dev.n;
    const kind = ce("div", "sensor-card-kind");
    const metaRow = ce("div", "sensor-card-meta");
    metaRow.textContent = context === "sensors"
      ? (cfg.sensorsFlat ? roomLabel(dev.r) + " · " + sensorTypeLabel(dev.t) : sensorTypeLabel(dev.t))
      : roomLabel(dev.r) + " · " + sensorTypeLabel(dev.t);
    const foot = ce("div", "sensor-card-foot");
    const actions = ce("div", "sensor-card-actions");
    const battery = ce("div", "sensor-card-battery");
    actions.appendChild(battery);
    card.appendChild(top);
    card.appendChild(hero);
    card.appendChild(name);
    card.appendChild(kind);
    card.appendChild(metaRow);
    card.appendChild(foot);
    const rec = { el: card, heroEl: hero, pillEl: pill, pillTxt, dot, footEl: foot, batteryEl: battery, actionsEl: actions, favBtn: fav, kindEl: kind, t: dev.t, i: dev.i };
    if (dev.t === "valve") {
      const controls = ce("div", "sensor-card-controls");
      const openBtn = ce("button", "quick-lock-btn sensor-valve-btn");
      openBtn.type = "button";
      openBtn.innerHTML = SHADE_OPEN_SVG + '<span class="quick-lock-btn-label">Open</span>';
      const closeBtn = ce("button", "quick-lock-btn sensor-valve-btn");
      closeBtn.type = "button";
      closeBtn.innerHTML = SHADE_CLOSE_SVG + '<span class="quick-lock-btn-label">Close</span>';
      const valveRef = dev._ref || dev;
      openBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        if (!valveIsMoving(valveRef) && effectiveValveState(valveRef) !== "open") sendValveCmd(valveRef.i, "open");
      });
      closeBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        if (!valveIsMoving(valveRef) && effectiveValveState(valveRef) !== "closed") sendValveCmd(valveRef.i, "close");
      });
      controls.appendChild(openBtn);
      controls.appendChild(closeBtn);
      card.appendChild(controls);
      rec.openBtn = openBtn;
      rec.closeBtn = closeBtn;
    }
    card.appendChild(actions);
    applySensorCardState(card, dev, rec);
    if (context === "favorites") favSensorMap.set(dev.i, rec);
    else sensorCardMap.set(dev.i, rec);
    return card;
  }

  function makeFavoriteSensorCard(dev) {
    return makeSensorCard(dev, "favorites");
  }

  function updateSensorCard(dev) {
    // Update both maps: after visiting Sensors then Favorites, sensorCardMap can
    // still hold detached cards that would otherwise steal updates from fav cards.
    const sen = sensorCardMap.get(dev.i);
    if (sen) applySensorCardState(sen.el, dev, sen);
    const fav = favSensorMap.get(dev.i);
    if (fav && fav !== sen) applySensorCardState(fav.el, dev, fav);
  }

  function appendSensorGridsByType(body, devs) {
    const typeGroups = groupRoomSensorsByType(devs);
    for (const tg of typeGroups) {
      if (typeGroups.length > 1) {
        const label = ce("div", "sensor-type-label");
        label.textContent = sensorTypeLabel(tg.type);
        body.appendChild(label);
      }
      const grid = ce("div", "sensor-grid");
      for (const dev of tg.devs) grid.appendChild(makeSensorCard(dev, "sensors"));
      body.appendChild(grid);
    }
  }

  function buildSensorRoomSection(roomKey, devs) {
    const name = roomKey === -1 ? "Unassigned" : (roomMap.get(roomKey) || "Room");
    const card = ce("section", "room sensor-room");
    card.dataset.roomId = roomKey;
    card.dataset.roomName = String(name).toLowerCase();

    const head = ce("div", "room-head");
    const title = ce("div", "room-title");
    const nameEl = ce("div", "room-name");
    nameEl.textContent = name;
    const meta = ce("div", "room-meta");
    meta.textContent = devs.length + (devs.length === 1 ? " sensor" : " sensors");
    title.appendChild(nameEl);
    title.appendChild(meta);
    head.appendChild(title);

    const col = ce("button", "room-collapse");
    col.type = "button";
    col.setAttribute("aria-label", "Collapse room");
    col.innerHTML = '<svg viewBox="0 0 24 24"><path d="m6 9 6 6 6-6"/></svg>';
    col.addEventListener("click", (e) => {
      e.stopPropagation();
      card.classList.toggle("collapsed");
      persistSensorsCollapsed();
      updateExpandAllBtn();
    });
    head.appendChild(col);
    head.addEventListener("click", () => {
      card.classList.toggle("collapsed");
      persistSensorsCollapsed();
      updateExpandAllBtn();
    });

    const body = ce("div", "room-body sensor-room-body");
    card.appendChild(head);
    card.appendChild(body);

    const sorted = sortSensorsInRoom(devs, name);
    appendSensorGridsByType(body, sorted);

    sensorRoomEls.set(roomKey, { card, body, meta });
    return card;
  }

  function renderSensorsPopup() {
    const popup = ensureQuickPopup();
    syncQuickPopupWidthForOpen(popup);
    const body = currentBody();
    setQuickBodyClass(body, "quick-body quick-body-sensors");
    body.innerHTML = "";
    sensorCardMap.clear();
    sensorRoomEls.clear();
    sensorCollapsedBeforeSearch = null;
    favSensorMap.clear();
    sensorFilterChipsEl = null;
    sensorFilterBtnEl = null;
    sensorFilterEmptyEl = null;
    const merged = mergedSensorList();
    sensorsPopupSig = sensorsPopupSignature();
    if (!merged.length) {
      body.textContent = "No sensors selected — add temperature, other sensors, or valves in Hubitat app settings";
      return;
    }
    const wrap = ce("div", "sensor-popup-wrap");
    const { toolbar, chips } = buildSensorFilterBar();
    const roomsEl = ce("div", "sensor-rooms");
    if (cfg.sensorsFlat) {
      roomsEl.classList.add("sensor-rooms--flat");
      appendSensorGridsByType(roomsEl, merged);
    } else {
      const sensorGroups = groupSensorsByRoom(merged);
      const hasSensors = (rid) => (sensorGroups.get(normalizeRoomId(rid))?.length || 0) > 0;
      const orderedIds = getDisplayRoomIds(sensorGroups, hasSensors);
      for (const rid of orderedIds) {
        const roomKey = normalizeRoomId(rid);
        const devs = sensorGroups.get(roomKey) || [];
        if (!devs.length) continue;
        roomsEl.appendChild(buildSensorRoomSection(roomKey, devs));
      }
    }
    const empty = ce("div", "sensor-filter-empty");
    empty.textContent = "No sensors match this filter";
    empty.hidden = true;
    sensorFilterEmptyEl = empty;
    wrap.appendChild(toolbar);
    wrap.appendChild(chips);
    wrap.appendChild(roomsEl);
    wrap.appendChild(empty);
    body.appendChild(wrap);
    restoreSensorsCollapsed();
    applySensorTypeFilter();
    updateExpandAllBtn();
  }

  function refreshSensorsPopup() {
    if (currentCategory() !== "sensors") return;
    const sig = sensorsPopupSignature();
    const body = currentBody();
    if (!body.querySelector(".sensor-rooms") || sig !== sensorsPopupSig) {
      renderSensorsPopup();
      return;
    }
    for (const dev of mergedSensorList()) updateSensorCard(dev);
    applySensorTypeFilter();
  }



  function renderScenesPopup() {
    const popup = ensureQuickPopup();
    syncQuickPopupWidthForOpen(popup);
    const body = popup._body;
    body.className = "quick-body quick-body-scenes";
    body.innerHTML = "";
    if (!scenes.length) {
      body.textContent = "No scenes on this hub";
      return;
    }
    const list = ce("div", "quick-list");
    for (const sc of scenes) {
      const b = ce("button", "quick-list-btn");
      b.type = "button";
      b.textContent = sc.n || ("Scene " + sc.id);
      b.addEventListener("click", async () => {
        b.disabled = true;
        hapticTap();
        const ok = await activateSceneApi(sc.id);
        b.disabled = false;
        if (ok) flash("Scene activated");
      });
      list.appendChild(b);
    }
    body.appendChild(list);
  }


  // ---------- cameras module (ships as mld-app-post3.js) ----------
  let camerasObserver = null;
  const camerasStopTimers = new Map();
  let camerasRenderedSig = "";
  let cameraReorderActive = false;
  let cameraReorderSnapshot = null;
  let cameraReorderDraftOrder = null;
  const cameraReorderEls = new Map();

  function isCameraReorderActive() {
    return cameraReorderActive;
  }

  function currentCameraOrderFromDom() {
    const grid = tabViewEl?.querySelector(".cameras-grid");
    if (!grid) return cameras.map(c => Number(c.i));
    return Array.from(grid.querySelectorAll(".camera-tile"))
      .map(el => Number(el.dataset.camId))
      .filter(id => Number.isFinite(id));
  }

  function updateCameraDraftOrderFromDom() {
    cameraReorderDraftOrder = currentCameraOrderFromDom();
  }

  function updateCameraMoveButtons() {
    if (!cameraReorderActive) return;
    const grid = tabViewEl?.querySelector(".cameras-grid");
    if (!grid) return;
    const tiles = Array.from(grid.querySelectorAll(".camera-tile"));
    tiles.forEach((tile, i) => {
      const rec = cameraReorderEls.get(Number(tile.dataset.camId));
      if (!rec?.moveUp || !rec?.moveDown) return;
      rec.moveUp.disabled = i === 0;
      rec.moveDown.disabled = i === tiles.length - 1;
    });
  }

  function moveCamera(camId, delta) {
    const grid = tabViewEl?.querySelector(".cameras-grid");
    if (!grid) return;
    const tiles = Array.from(grid.querySelectorAll(".camera-tile"));
    const idx = tiles.findIndex(t => Number(t.dataset.camId) === camId);
    if (idx < 0) return;
    const newIdx = idx + delta;
    if (newIdx < 0 || newIdx >= tiles.length) return;
    const tile = tiles[idx];
    const sibling = tiles[newIdx];
    if (delta < 0) grid.insertBefore(tile, sibling);
    else grid.insertBefore(sibling, tile);
    updateCameraDraftOrderFromDom();
    updateCameraMoveButtons();
    hapticTap();
  }

  function attachCameraReorder(tile, handle) {
    let active = false;
    let dragging = false;
    let startX = 0;
    let startY = 0;
    let floatOffsetY = 0;
    let placeholder = null;
    const grid = () => tabViewEl?.querySelector(".cameras-grid");

    function visibleTiles() {
      const el = grid();
      if (!el) return [];
      return Array.from(el.querySelectorAll(".camera-tile:not(.camera-dragging)"));
    }

    function movePlaceholderForY(y) {
      if (!placeholder) return;
      const el = grid();
      if (!el) return;
      const tiles = visibleTiles();
      let insertBefore = null;
      for (const t of tiles) {
        const rect = t.getBoundingClientRect();
        if (y < rect.top + rect.height / 2) {
          insertBefore = t;
          break;
        }
      }
      if (insertBefore) el.insertBefore(placeholder, insertBefore);
      else el.appendChild(placeholder);
    }

    function positionFloat(clientY) {
      tile.style.top = (clientY - floatOffsetY) + "px";
    }

    function beginDrag(e) {
      dragging = true;
      reorderBusy = true;
      const rect = tile.getBoundingClientRect();
      floatOffsetY = e.clientY - rect.top;
      placeholder = ce("div", "camera-drag-placeholder");
      placeholder.style.height = rect.height + "px";
      tile.parentNode.insertBefore(placeholder, tile);
      tile.classList.add("camera-dragging");
      tile.style.width = rect.width + "px";
      tile.style.left = rect.left + "px";
      tile.style.top = rect.top + "px";
      positionFloat(e.clientY);
      movePlaceholderForY(e.clientY);
    }

    function commitDrag() {
      const el = grid();
      if (placeholder?.parentNode && el) {
        el.insertBefore(tile, placeholder);
        placeholder.remove();
      }
      tile.classList.remove("camera-dragging");
      tile.style.width = "";
      tile.style.left = "";
      tile.style.top = "";
      placeholder = null;
      updateCameraDraftOrderFromDom();
      updateCameraMoveButtons();
    }

    function onMove(e) {
      if (!active) return;
      if (!dragging) {
        const dx = e.clientX - startX;
        const dy = e.clientY - startY;
        if (Math.hypot(dx, dy) < REORDER_DRAG_THRESHOLD) return;
        beginDrag(e);
      }
      positionFloat(e.clientY);
      movePlaceholderForY(e.clientY);
    }

    function onUp() {
      if (!active) return;
      if (dragging) commitDrag();
      active = false;
      dragging = false;
      reorderBusy = false;
    }

    bindReorderPointer(handle, () => cameraReorderActive, (e) => {
      active = true;
      startX = e.clientX;
      startY = e.clientY;
    }, onMove, onUp);
  }

  function enterCameraReorderMode() {
    if (!isLocalOrigin()) {
      flash("Camera reorder requires the local dashboard URL", true);
      return;
    }
    cameraReorderSnapshot = cfg.cameraOrder?.length ? cfg.cameraOrder.map(Number) : null;
    cameraReorderDraftOrder = null;
    cameraReorderEls.clear();
    stopCamerasStreams();
    stopPolling();
    reorderMode = true;
    cameraReorderActive = true;
    APP_EL?.classList.add("reorder-mode", "cameras-reorder-mode");
    postCall("closeTopbarOverflowMenu");
    if (SEARCH_EL) {
      SEARCH_EL.value = "";
      applySearch();
    }
    if (REORDER_DONE_BTN) REORDER_DONE_BTN.hidden = false;
    if (REORDER_CANCEL_BTN) REORDER_CANCEL_BTN.hidden = false;
    camerasRenderedSig = "";
    renderCamerasPopup();
    updateCameraMoveButtons();
  }

  function exitCameraReorderMode(resumePoll) {
    cameraReorderActive = false;
    cameraReorderDraftOrder = null;
    cameraReorderSnapshot = null;
    cameraReorderEls.clear();
    reorderMode = false;
    reorderBusy = false;
    APP_EL?.classList.remove("reorder-mode", "cameras-reorder-mode");
    if (REORDER_DONE_BTN) REORDER_DONE_BTN.hidden = true;
    if (REORDER_CANCEL_BTN) REORDER_CANCEL_BTN.hidden = true;
    if (resumePoll) {
      startPolling();
      refresh();
    } else {
      camerasRenderedSig = "";
      renderCamerasPopup();
    }
  }

  async function finishCameraReorderMode() {
    const order = cameraReorderDraftOrder ?? currentCameraOrderFromDom();
    const saved = await saveCameraOrder(order);
    if (!saved) return false;
    cfg.cameraOrder = order.length ? order.slice() : null;
    replaceList(cameras, sortCamerasByOrder(cameras, cfg.cameraOrder));
    lastDataSig = "";
    exitCameraReorderMode(true);
    flash("Order saved");
    return true;
  }

  function cancelCameraReorderMode() {
    cfg.cameraOrder = cameraReorderSnapshot?.length ? cameraReorderSnapshot.slice() : null;
    replaceList(cameras, sortCamerasByOrder(cameras, cfg.cameraOrder));
    lastDataSig = "";
    exitCameraReorderMode(false);
  }

  function camerasListSig() {
    return cameras.map(c => `${c.i}:${c.n}:${c.t || ""}:${c.u || ""}:${c.uh || ""}`).join("|");
  }

  function cameraStreamType(cam) {
    if (cam?.t === "mjpg" || cam?.t === "webrtc") return cam.t;
    const u = cam?.u || "";
    return u.includes(".mjpg") ? "mjpg" : "webrtc";
  }

  function cameraTileStreamType(tile) {
    return tile?.dataset.streamType === "mjpg" ? "mjpg" : "webrtc";
  }

  function cameraTileMedia(tile) {
    if (!tile) return null;
    return cameraTileStreamType(tile) === "mjpg"
      ? tile.querySelector("img.camera-mjpeg")
      : tile.querySelector("iframe.camera-iframe");
  }

  function cameraTileStreamUrl(cam, hi) {
    if (!cam) return "";
    if (cameraStreamType(cam) === "mjpg") return cam.u || "";
    const base = hi ? (cam.uh || cam.u) : cam.u;
    return cameraEmbedUrl(base || "");
  }

  /** Normalize to go2rtc webrtc.html with audio track available (player starts muted; unmute in iframe). */
  function isBlankIframe(iframe) {
    const src = iframe?.src || "";
    return !src || src === "about:blank" || src.endsWith("about:blank");
  }

  function isStoppedCameraMedia(media, type) {
    if (!media) return true;
    if (type === "mjpg") return !media.getAttribute("src");
    return isBlankIframe(media);
  }

  function startCameraMedia(media, type, url) {
    if (!media || !url) return;
    if (type === "mjpg") media.setAttribute("src", url);
    else media.src = url;
  }

  function stopCameraMedia(media, type) {
    if (!media) return;
    if (type === "mjpg") media.removeAttribute("src");
    else media.src = "about:blank";
  }

  function cameraEmbedUrl(baseUrl) {
    if (!baseUrl) return "";
    try {
      const u = new URL(baseUrl, location.href);
      if (/stream\.html$/i.test(u.pathname)) u.pathname = u.pathname.replace(/stream\.html$/i, "webrtc.html");
      u.searchParams.set("media", "video+audio");
      return u.toString();
    } catch {
      return baseUrl;
    }
  }

  function cameraTilePlayUrl(tile) {
    if (!tile) return "";
    const onHi = tile.dataset.hdActive === "1";
    return onHi ? (tile.dataset.streamUrlHi || tile.dataset.streamUrl) : tile.dataset.streamUrl;
  }

  function syncCameraHdBtn(tile, btn) {
    const hdBtn = btn || tile?.querySelector(".camera-hd-btn");
    if (!hdBtn) return;
    const onHi = tile?.dataset.hdActive === "1";
    hdBtn.textContent = onHi ? "SD" : "HD";
    hdBtn.setAttribute("aria-pressed", onHi ? "true" : "false");
    hdBtn.classList.toggle("camera-hd-active", onHi);
    hdBtn.setAttribute("aria-label", onHi ? "Switch to standard definition stream" : "Switch to high definition stream");
  }

  function toggleCameraHd(tile) {
    if (!tile?.dataset.streamUrlHi || tile.dataset.streamUrlHi === tile.dataset.streamUrl) return;
    const onHi = tile.dataset.hdActive === "1";
    tile.dataset.hdActive = onHi ? "" : "1";
    syncCameraHdBtn(tile);
    const media = cameraTileMedia(tile);
    const url = cameraTilePlayUrl(tile);
    if (media && url) startCameraMedia(media, "webrtc", url);
    hapticTap();
  }

  function stopCamerasStreams() {
    if (camerasObserver) {
      camerasObserver.disconnect();
      camerasObserver = null;
    }
    for (const t of camerasStopTimers.values()) clearTimeout(t);
    camerasStopTimers.clear();
    const grid = tabViewEl?.querySelector(".cameras-grid");
    if (grid) {
      for (const tile of grid.querySelectorAll(".camera-tile")) {
        stopCameraMedia(cameraTileMedia(tile), cameraTileStreamType(tile));
      }
    }
    camerasRenderedSig = "";
  }

  function camerasRenderedSigKey() {
    return camerasListSig() + (isLocalOrigin() ? ":local" : ":remote");
  }

  function renderCamerasMessage(body, heading, message) {
    const wrap = ce("div", "cameras-empty");
    const h = ce("h2");
    h.textContent = heading;
    const p = ce("p");
    p.textContent = message;
    wrap.appendChild(h);
    wrap.appendChild(p);
    body.appendChild(wrap);
  }

  function armCameraNameHide(tile) {
    if (cameraReorderActive) return;
    const nameEl = tile?.querySelector(".camera-name");
    if (!nameEl) return;
    if (nameEl._nameHideTimer) clearTimeout(nameEl._nameHideTimer);
    nameEl.classList.remove("camera-name-hidden");
    nameEl._nameHideTimer = setTimeout(() => {
      nameEl.classList.add("camera-name-hidden");
      nameEl._nameHideTimer = null;
    }, 3000);
  }

  function refreshCamerasPopup() {
    if (!isLocalOrigin()) return;
    if (cameraReorderActive) return;
    const sig = camerasRenderedSigKey();
    if (sig === camerasRenderedSig && tabViewEl?.querySelector(".cameras-grid, .cameras-empty")) return;
    renderCamerasPopup();
  }

  function renderCamerasPopup() {
    stopCamerasStreams();
    if (!isLocalOrigin()) return;
    const body = currentBody();
    setQuickBodyClass(body, "cameras-tab tab-body");
    body.innerHTML = "";
    camerasRenderedSig = camerasRenderedSigKey();
    if (!cameras.length) {
      renderCamerasMessage(body, "No cameras", "Add go2rtc or native RTSP cameras in the Hubitat app settings.");
      return;
    }
    const grid = ce("div", "cameras-grid");
    grid.dataset.cols = cameraReorderActive
      ? "1"
      : String(cfg.camerasCols === 2 || cfg.camerasCols === 3 ? cfg.camerasCols : 1);
    const HYSTERESIS_MS = 200;
    cameraReorderEls.clear();
    for (const cam of cameras) {
      const tile = ce("article", "camera-tile");
      tile.dataset.camId = String(cam.i);
      tile.dataset.name = String(cam.n || "").toLowerCase();
      const streamType = cameraStreamType(cam);
      tile.dataset.streamType = streamType;
      const lowUrl = cameraTileStreamUrl(cam, false);
      const hiUrl = streamType === "webrtc" ? cameraTileStreamUrl(cam, true) : "";
      const streamAvailable = !!lowUrl;
      tile.dataset.streamUrl = lowUrl;
      tile.dataset.streamUrlHi = hiUrl || lowUrl;
      if (!streamAvailable) tile.classList.add("camera-tile-unavailable");
      const media = ce("div", "camera-media");
      let player;
      if (streamType === "mjpg") {
        player = ce("img", "camera-mjpeg");
        player.setAttribute("alt", cam.n || "Camera");
        player.loading = "lazy";
      } else {
        player = ce("iframe", "camera-iframe");
        player.setAttribute("title", cam.n || "Camera");
        player.setAttribute("allow", "autoplay; encrypted-media; fullscreen");
        player.loading = "lazy";
        player.src = "about:blank";
      }
      media.appendChild(player);
      if (!streamAvailable) {
        const unavail = ce("div", "camera-unavailable");
        unavail.textContent = "Stream unavailable";
        media.appendChild(unavail);
      }
      const nameEl = ce("span", "camera-name");
      nameEl.textContent = cam.n || "Camera";
      media.appendChild(nameEl);
      if (streamType === "webrtc" && hiUrl && hiUrl !== lowUrl && streamAvailable && !cameraReorderActive) {
        const hdBtn = ce("button", "camera-hd-btn");
        hdBtn.type = "button";
        hdBtn.addEventListener("click", (e) => {
          e.stopPropagation();
          toggleCameraHd(tile);
        });
        media.appendChild(hdBtn);
        syncCameraHdBtn(tile, hdBtn);
      }
      const reorderOverlay = ce("div", "camera-reorder-overlay");
      const dragHandle = ce("button", "camera-drag-handle");
      dragHandle.type = "button";
      dragHandle.setAttribute("aria-label", "Drag to reorder");
      dragHandle.innerHTML = DRAG_HANDLE_SVG;
      const moveBtns = ce("div", "camera-move-btns");
      const moveUp = ce("button", "camera-move-btn");
      moveUp.type = "button";
      moveUp.setAttribute("aria-label", "Move camera up");
      moveUp.innerHTML = MOVE_UP_SVG;
      moveUp.addEventListener("click", (e) => { e.stopPropagation(); moveCamera(Number(cam.i), -1); });
      const moveDown = ce("button", "camera-move-btn");
      moveDown.type = "button";
      moveDown.setAttribute("aria-label", "Move camera down");
      moveDown.innerHTML = MOVE_DOWN_SVG;
      moveDown.addEventListener("click", (e) => { e.stopPropagation(); moveCamera(Number(cam.i), 1); });
      moveBtns.appendChild(moveUp);
      moveBtns.appendChild(moveDown);
      reorderOverlay.appendChild(dragHandle);
      reorderOverlay.appendChild(moveBtns);
      attachCameraReorder(tile, dragHandle);
      cameraReorderEls.set(Number(cam.i), { moveUp, moveDown });
      tile.appendChild(media);
      tile.appendChild(reorderOverlay);
      grid.appendChild(tile);
    }
    body.appendChild(grid);
    if (cameraReorderActive) {
      updateCameraMoveButtons();
      return;
    }
    if (!("IntersectionObserver" in window)) {
      const tiles = grid.querySelectorAll(".camera-tile");
      for (let i = 0; i < tiles.length; i++) {
        const tile = tiles[i];
        const media = cameraTileMedia(tile);
        const type = cameraTileStreamType(tile);
        const url = cameraTilePlayUrl(tile);
        if (i < 3 && media && url) startCameraMedia(media, type, url);
        armCameraNameHide(tile);
      }
      return;
    }
    camerasObserver = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        const tile = entry.target;
        const media = cameraTileMedia(tile);
        const type = cameraTileStreamType(tile);
        const url = cameraTilePlayUrl(tile);
        const key = String(tile.dataset.camId || tile.dataset.name || url || "");
        if (entry.isIntersecting) {
          if (media && url) {
            const pending = camerasStopTimers.get(key);
            if (pending) { clearTimeout(pending); camerasStopTimers.delete(key); }
            if (isStoppedCameraMedia(media, type)) startCameraMedia(media, type, url);
          }
          armCameraNameHide(tile);
        } else if (media && url && !camerasStopTimers.has(key)) {
          camerasStopTimers.set(key, setTimeout(() => {
            camerasStopTimers.delete(key);
            stopCameraMedia(media, type);
          }, HYSTERESIS_MS));
        }
      }
    }, { root: null, rootMargin: "0px", threshold: 0.15 });
    for (const tile of grid.querySelectorAll(".camera-tile")) camerasObserver.observe(tile);
  }

  // ---------- scheduler module (ships as mld-app-post3.js) ----------
  const SCHED_DAYS = ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"];
  const SCHED_DAY_LABELS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  const SCHED_OFFSET_PRESETS = [-60, -45, -30, -15, 0, 15, 30, 45, 60];
  let schedules = [];
  let schedulesLoadState = "idle";
  let schedulesLoadedAt = 0;
  let schedulesLoadPromise = null;
  let schedulesRefreshEpoch = 0;
  let schedulesMutationChain = Promise.resolve();
  let schedulesMutationPending = 0;
  let schedulesCloudOmitted = false;
  let schedSaveInFlight = false;
  const schedRowInFlight = new Set();
  let hubTimeZone = "";
  let hubOffsetMin = null;
  let hubNowMs = 0;
  let sunTimes = { sunrise: null, sunset: null };
  let schedUse24Hour = false;
  let holidaysAvailable = false;
  globalThis.__MLD.holidayBridge = () => ({ schedules, use24: schedUse24Hour, tz: hubTimeZone, offsetMin: hubOffsetMin, now: hubNowMs });
  let schedDraft = null;     // in-progress create/edit draft
  let parkedHoliday = null;  // holiday view kept while a schedule editor is open
  let schedStep = 1;         // 1 | 2 | 3
  let schedEditingId = null;
  let schedNameCustom = false;

  function applySchedulesResponse(res) {
    const list = Array.isArray(res) ? res : res?.schedules;
    if (!Array.isArray(list)) return;
    schedules = list;
    schedulesLoadState = "loaded";
    schedulesLoadedAt = Date.now();
  }

  function applySchedulesFromData(data, requestEpoch) {
    if (!data) return;
    schedulerEnabled = data.schedulerEnabled !== false;
    if (typeof data.hubTimeZone === "string") {
      const raw = data.hubTimeZone.trim();
      hubTimeZone = typeof usableTimeZone === "function" ? (usableTimeZone(raw) || "") : raw;
    }
    if (data.hubOffsetMin != null && data.hubOffsetMin !== "") {
      const off = Number(data.hubOffsetMin);
      hubOffsetMin = Number.isFinite(off) ? off : null;
    }
    const hn = Number(data.hubNow);
    if (hn > 0) hubNowMs = hn;
    if (!schedulerEnabled) {
      schedDraft = null;
      parkedHoliday = null;
      schedEditingId = null;
      schedStep = 1;
      schedNameCustom = false;
      schedulesLoadState = "idle";
      schedulesLoadedAt = 0;
      schedulesCloudOmitted = false;
    }
    if (data.schedules === null) schedulesCloudOmitted = true;
    else if (Array.isArray(data.schedules)) {
      schedulesCloudOmitted = false;
      const stale = typeof requestEpoch === "number" && requestEpoch !== schedulesRefreshEpoch;
      if (!stale && !schedulesMutationPending) {
        if (data.schedulesError && !data.schedules.length) {
          schedules = [];
          schedulesLoadState = "error";
        } else applySchedulesResponse(data.schedules);
      }
    }
    if (data.sunTimes && typeof data.sunTimes === "object") {
      sunTimes = { sunrise: data.sunTimes.sunrise ?? null, sunset: data.sunTimes.sunset ?? null };
    }
    schedUse24Hour = data.schedUse24Hour === true;
    holidaysAvailable = data.holidaysAvailable === true;
    if (schedulerViewIsActive() && schedulerEnabled) {
      if (schedulesCloudOmitted) void ensureSchedulesLoaded();
      // A poll must not wipe an open editor. Cancel still shows the updated list.
      if (!schedDraft) renderSchedulerActive();
    }
  }

  async function ensureSchedulesLoaded(opts) {
    if (!schedulerEnabled) return;
    const force = !!(opts && opts.force);
    if (!force && schedulesLoadState === "loaded" && (!schedulesCloudOmitted || Date.now() - schedulesLoadedAt < 15e3)) return;
    if (schedulesMutationPending) return;
    if (schedulesLoadPromise) return schedulesLoadPromise;
    const had = schedulesLoadState === "loaded";
    const epoch = schedulesRefreshEpoch;
    if (!had) schedulesLoadState = "loading";
    schedulesLoadPromise = getJson("schedules").then((res) => {
      if (epoch !== schedulesRefreshEpoch) return;
      applySchedulesResponse(res);
      if (schedulesLoadState !== "loaded" && !had) schedulesLoadState = "error";
    }).catch((e) => {
      if (epoch !== schedulesRefreshEpoch) return;
      console.warn("Modern Dashboard: schedules fetch failed", e);
      if (!had) schedulesLoadState = "error";
    }).finally(() => { schedulesLoadPromise = null; });
    return schedulesLoadPromise;
  }

  function schedulerViewIsActive() {
    if (inTabView()) return activeTab === "scheduling";
    return quickPopupOpenType === "scheduling";
  }

  function schedulerHasContent() {
    return schedulerEnabled;
  }

  function schedulerResponseEpoch() {
    return schedulesRefreshEpoch;
  }

  function schedParseTime24(str) {
    const m = /^(\d{1,2}):(\d{2})$/.exec(String(str || "").trim());
    if (!m) return null;
    const h = Number(m[1]);
    const min = Number(m[2]);
    if (h < 0 || h > 23 || min < 0 || min > 59) return null;
    return { h, min };
  }

  function schedFormatTime24(h, min) {
    return String(h).padStart(2, "0") + ":" + String(min).padStart(2, "0");
  }

  function schedTime24To12(str) {
    const t = schedParseTime24(str);
    if (!t) return str || "";
    let h12 = t.h % 12;
    if (h12 === 0) h12 = 12;
    const ap = t.h < 12 ? "AM" : "PM";
    return h12 + ":" + String(t.min).padStart(2, "0") + " " + ap;
  }

  function schedTime12To24(h12, min, ap) {
    let h = Number(h12);
    const m = Number(min);
    if (!Number.isFinite(h) || !Number.isFinite(m)) return "";
    const mer = String(ap || "").toUpperCase();
    if (mer !== "AM" && mer !== "PM") return "";
    h = Math.round(h);
    const mm = Math.round(m);
    if (h < 1 || h > 12 || mm < 0 || mm > 59) return "";
    if (mer === "AM") { if (h === 12) h = 0; }
    else { if (h !== 12) h += 12; }
    return schedFormatTime24(h, mm);
  }

  function schedFmtClockTime(str24) {
    if (!str24) return "";
    return schedUse24Hour ? str24 : schedTime24To12(str24);
  }

  function schedFmtDateTimeLocal(iso) {
    const core = String(iso || "").slice(0, 16);
    if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(core)) return iso || "";
    return core.slice(0, 10) + " " + schedFmtClockTime(core.slice(11));
  }

  const SCHED_WHEEL_ITEM_H = 44;

  function schedCreateScrollWheel(min, max, fmtVal, initial, onSelect) {
    const col = ce("div", "sched-wheel-col");
    const viewport = ce("div", "sched-wheel-viewport");
    viewport.setAttribute("tabindex", "0");
    const list = ce("div", "sched-wheel-list");
    const pad = ce("div", "sched-wheel-pad");
    list.appendChild(pad);
    const values = [];
    const itemEls = [];
    for (let v = min; v <= max; v++) {
      values.push(v);
      const item = ce("div", "sched-wheel-item");
      item.textContent = fmtVal(v);
      list.appendChild(item);
      itemEls.push(item);
    }
    list.appendChild(pad.cloneNode());
    viewport.appendChild(list);
    col.appendChild(viewport);

    let lastVal = initial;
    let snapTimer = null;
    const paintCenter = () => {
      const idx = Math.max(0, Math.min(values.length - 1, Math.round(viewport.scrollTop / SCHED_WHEEL_ITEM_H)));
      itemEls.forEach((el, i) => el.classList.toggle("is-centered", i === idx));
    };
    const snap = () => {
      const idx = Math.max(0, Math.min(values.length - 1, Math.round(viewport.scrollTop / SCHED_WHEEL_ITEM_H)));
      const top = idx * SCHED_WHEEL_ITEM_H;
      if (Math.abs(viewport.scrollTop - top) > 1) viewport.scrollTo({ top, behavior: "smooth" });
      paintCenter();
      const v = values[idx];
      if (v !== lastVal) {
        lastVal = v;
        hapticTap(8);
        onSelect(v);
      }
    };
    const onScroll = () => {
      paintCenter();
      clearTimeout(snapTimer);
      snapTimer = setTimeout(snap, 90);
    };
    viewport.addEventListener("scroll", onScroll, { passive: true });
    viewport.addEventListener("scrollend", snap);

    const scrollTo = (v, smooth) => {
      const idx = values.indexOf(v);
      if (idx < 0) return;
      lastVal = v;
      viewport.scrollTo({ top: idx * SCHED_WHEEL_ITEM_H, behavior: smooth ? "smooth" : "auto" });
    };

    requestAnimationFrame(() => scrollTo(initial, false));
    return { col, scrollTo, destroy: () => { clearTimeout(snapTimer); viewport.removeEventListener("scroll", onScroll); viewport.removeEventListener("scrollend", snap); } };
  }

  function schedOpenTimeWheelSheet(state, onDone) {
    const overlay = ce("div", "sched-time-sheet open");
    overlay.setAttribute("role", "dialog");
    overlay.setAttribute("aria-modal", "true");
    overlay.setAttribute("aria-label", "Select time");
    const panel = ce("div", "sched-time-sheet-panel");
    const head = ce("div", "sched-time-sheet-head");
    const title = ce("div", "sched-time-sheet-title");
    title.textContent = "Select time";
    const doneBtn = ce("button", "sched-time-sheet-done");
    doneBtn.type = "button";
    doneBtn.textContent = "Done";
    head.appendChild(title);
    head.appendChild(doneBtn);
    panel.appendChild(head);

    const wheels = ce("div", "sched-time-wheels");
    let draftH24 = state.h24;
    let draftMin = state.min;
    let draftAp = state.ap;
    const wheelsCleanup = [];

    const applyHour12 = (h12) => {
      const mer = draftAp === "PM";
      draftH24 = h12 === 12 ? (mer ? 12 : 0) : (mer ? h12 + 12 : h12);
    };

    const hourWheel = schedCreateScrollWheel(
      state.use24h ? 0 : 1,
      state.use24h ? 23 : 12,
      (v) => state.use24h ? String(v).padStart(2, "0") : String(v),
      state.use24h ? draftH24 : (draftH24 % 12 || 12),
      (v) => { if (state.use24h) draftH24 = v; else applyHour12(v); }
    );
    wheels.appendChild(hourWheel.col);
    wheelsCleanup.push(hourWheel);

    const sep = ce("span", "sched-time-wheels-sep");
    sep.textContent = ":";
    sep.setAttribute("aria-hidden", "true");
    wheels.appendChild(sep);

    const minWheel = schedCreateScrollWheel(0, 59, (v) => String(v).padStart(2, "0"), draftMin, (v) => { draftMin = v; });
    wheels.appendChild(minWheel.col);
    wheelsCleanup.push(minWheel);

    if (!state.use24h) {
      const apWheel = schedCreateScrollWheel(0, 1, (v) => (v === 0 ? "AM" : "PM"), draftAp === "AM" ? 0 : 1, (v) => {
        draftAp = v === 0 ? "AM" : "PM";
        const h12 = draftH24 % 12 || 12;
        draftH24 = draftAp === "AM" ? (h12 === 12 ? 0 : h12) : (h12 === 12 ? 12 : h12 + 12);
        hourWheel.scrollTo(h12, true);
      });
      wheels.appendChild(apWheel.col);
      wheelsCleanup.push(apWheel);
    }

    panel.appendChild(wheels);
    overlay.appendChild(panel);

    const close = (apply) => {
      wheelsCleanup.forEach((w) => w.destroy());
      overlay.remove();
      if (apply) onDone({ h24: draftH24, min: draftMin, ap: draftAp });
    };
    doneBtn.addEventListener("click", () => { hapticTap(); close(true); });
    bindPopupDismiss(overlay, panel, null, () => close(false));
    appendPopup(overlay);
    if (state.focusCol === "minute") requestAnimationFrame(() => minWheel.col.querySelector(".sched-wheel-viewport")?.focus());
    else requestAnimationFrame(() => hourWheel.col.querySelector(".sched-wheel-viewport")?.focus());
  }

  function schedBindStepHold(btn, stepFn) {
    let delayTimer = null;
    let repeatTimer = null;
    const clear = () => {
      if (delayTimer) clearTimeout(delayTimer);
      if (repeatTimer) clearInterval(repeatTimer);
      delayTimer = repeatTimer = null;
    };
    const run = () => {
      hapticTap();
      stepFn();
    };
    btn.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      run();
      delayTimer = setTimeout(() => { repeatTimer = setInterval(run, 80); }, 400);
    });
    btn.addEventListener("pointerup", clear);
    btn.addEventListener("pointercancel", clear);
  }

  function schedAppendTimeStep(btnRow, glyph, ariaLabel, stepFn) {
    const b = ce("button", "sched-time-step");
    b.type = "button";
    b.textContent = glyph;
    b.setAttribute("aria-label", ariaLabel);
    schedBindStepHold(b, stepFn);
    btnRow.appendChild(b);
  }

  function schedAppendTimeColumn(parent, label, getVal, setVal, min, max, fmtVal, onTapVal) {
    const col = ce("div", "sched-time-col");
    const lbl = ce("span", "sched-time-col-label");
    lbl.textContent = label;
    col.appendChild(lbl);
    const valBtn = ce("button", "sched-time-val sched-time-val-btn");
    valBtn.type = "button";
    valBtn.setAttribute("aria-label", "Select " + label.toLowerCase());
    valBtn.setAttribute("aria-live", "polite");
    const refreshVal = () => { valBtn.textContent = fmtVal(getVal()); };
    refreshVal();
    valBtn.addEventListener("click", () => {
      hapticTap();
      onTapVal?.();
    });
    col.appendChild(valBtn);
    const btnRow = ce("div", "sched-time-step-row");
    schedAppendTimeStep(btnRow, "\u2212", "Decrease " + label.toLowerCase(), () => {
      const v = getVal();
      setVal(v <= min ? max : v - 1);
      refreshVal();
    });
    schedAppendTimeStep(btnRow, "+", "Increase " + label.toLowerCase(), () => {
      const v = getVal();
      setVal(v >= max ? min : v + 1);
      refreshVal();
    });
    col.appendChild(btnRow);
    parent.appendChild(col);
    return { refreshVal };
  }

  function schedAppendClockPicker(parent, time24, onTime24) {
    const parsed = schedParseTime24(time24) || { h: 19, min: 30 };
    let h24 = parsed.h;
    let min = parsed.min;
    let ap = h24 < 12 ? "AM" : "PM";
    const wrap = ce("div", "sched-time-stepper");
    const sync = () => {
      const t = schedUse24Hour
        ? schedFormatTime24(h24, min)
        : schedTime12To24(h24 % 12 || 12, min, ap);
      if (t) onTime24(t);
    };
    const openSheet = (focusCol) => {
      schedOpenTimeWheelSheet(
        { h24, min, ap, use24h: schedUse24Hour, focusCol },
        ({ h24: h, min: m, ap: a }) => {
          h24 = h;
          min = m;
          if (!schedUse24Hour) ap = a;
          hourCol.refreshVal();
          minCol.refreshVal();
          if (!schedUse24Hour) {
            apSeg.querySelectorAll(".sched-seg").forEach((btn) => {
              btn.classList.toggle("is-active", btn.textContent === ap);
            });
          }
          sync();
        }
      );
    };
    const hourCol = schedAppendTimeColumn(
      wrap,
      "Hour",
      () => schedUse24Hour ? h24 : (h24 % 12 || 12),
      (v) => {
        if (schedUse24Hour) h24 = v;
        else {
          const mer = ap === "PM";
          h24 = v === 12 ? (mer ? 12 : 0) : (mer ? v + 12 : v);
        }
        sync();
      },
      schedUse24Hour ? 0 : 1,
      schedUse24Hour ? 23 : 12,
      (v) => schedUse24Hour ? String(v).padStart(2, "0") : String(v),
      () => openSheet("hour")
    );
    const sep = ce("span", "sched-time-sep");
    sep.textContent = ":";
    sep.setAttribute("aria-hidden", "true");
    wrap.appendChild(sep);
    const minCol = schedAppendTimeColumn(
      wrap,
      "Minute",
      () => min,
      (v) => { min = v; sync(); },
      0,
      59,
      (v) => String(v).padStart(2, "0"),
      () => openSheet("minute")
    );
    let apSeg = null;
    if (!schedUse24Hour) {
      const apCol = ce("div", "sched-time-col sched-time-ap-col");
      const apLbl = ce("span", "sched-time-col-label");
      apLbl.textContent = "AM / PM";
      apCol.appendChild(apLbl);
      apSeg = ce("div", "sched-segment sched-time-ap");
      for (const p of ["AM", "PM"]) {
        const b = ce("button", "sched-seg " + (ap === p ? "is-active" : ""));
        b.type = "button";
        b.textContent = p;
        b.addEventListener("click", () => {
          hapticTap();
          ap = p;
          const h12 = h24 % 12 || 12;
          h24 = p === "AM" ? (h12 === 12 ? 0 : h12) : (h12 === 12 ? 12 : h12 + 12);
          apSeg.querySelectorAll(".sched-seg").forEach((btn) => {
            btn.classList.toggle("is-active", btn.textContent === ap);
          });
          hourCol.refreshVal();
          sync();
        });
        apSeg.appendChild(b);
      }
      apCol.appendChild(apSeg);
      wrap.appendChild(apCol);
    }
    parent.appendChild(wrap);
  }

  function schedHubTimeHint() {
    let browser = "";
    try { browser = Intl.DateTimeFormat().resolvedOptions().timeZone || ""; } catch {}
    if (!hubTimeZone || !browser || hubTimeZone === browser) return null;
    const hint = ce("p", "sched-hint");
    hint.textContent = "Times use hub time (" + hubTimeZone + ")";
    return hint;
  }

  function fmtSchedTime(ms, hm, on) {
    const clock = typeof formatHubHm === "function" ? formatHubHm(hm, schedUse24Hour) : "";
    if (clock) {
      const day = String(on || "").trim();
      if (day) return day + ", " + clock;
      const n = Number(ms);
      const zone = typeof usableTimeZone === "function" ? usableTimeZone(hubTimeZone) : hubTimeZone;
      const date = Number.isFinite(n) && typeof formatHubDate === "function" ? formatHubDate(n, zone) : "";
      return date ? date + ", " + clock : clock;
    }
    if (ms == null) return "\u2014";
    try {
      const n = Number(ms);
      if (!Number.isFinite(n)) return "\u2014";
      const zone = typeof usableTimeZone === "function" ? usableTimeZone(hubTimeZone) : hubTimeZone;
      const text = typeof formatHubWall === "function"
        ? formatHubWall(n, zone, { month: true, hour24: schedUse24Hour })
        : "";
      return text || "\u2014";
    } catch { return "\u2014"; }
  }

  function fmtSchedRelativeFuture(ms) {
    const n = Number(ms);
    if (ms == null || isNaN(n)) return "";
    const diff = n - Date.now();
    if (diff < 0) return "";
    if (diff < 45000) return "Soon";
    if (diff < 3600000) {
      const mins = Math.max(1, Math.floor(diff / 60000));
      return "in " + mins + " min";
    }
    if (diff < 86400000) {
      const hrs = Math.max(1, Math.floor(diff / 3600000));
      return "in " + hrs + " hr";
    }
    return "";
  }

  function schedSunLabel(which, offsetMin) {
    const base = which === "sunrise" ? "Sunrise" : "Sunset";
    const off = Number(offsetMin) || 0;
    if (off === 0) return base;
    if (off > 0) return base + " +" + off + "m";
    return base + " " + off + "m";
  }

  function schedTriggerWhen(tr) {
    const w = String(tr?.when || "").trim().toLowerCase();
    return w === "sunrise" || w === "sunset" ? w : "clock";
  }

  // Hubitat may unwrap a one-item JSON array to a scalar (e.g. devices: 37).
  // Never iterate a string: [..."37"] / new Set("37") becomes ["3","7"].
  function schedIdList(raw) {
    if (raw == null || raw === "") return [];
    const arr = Array.isArray(raw) ? raw : [raw];
    const out = [];
    const seen = new Set();
    for (const id of arr) {
      if (id == null || id === "") continue;
      if (typeof id === "object") continue;
      const sid = String(id).trim();
      if (!sid || sid === "null" || sid === "undefined") continue;
      if (seen.has(sid)) continue;
      seen.add(sid);
      out.push(sid);
    }
    return out;
  }

  function schedThermoThenBits(ac) {
    const mode = String(ac.mode || "").trim();
    const modeKey = mode.toLowerCase();
    const bits = [];
    const heat = ac.heat;
    const cool = ac.cool;
    if (modeKey === "off") bits.push("Off");
    else if (modeKey === "cool") bits.push(cool != null && cool !== "" ? "Cool " + cool + "\u00b0" : "Cool");
    else if (modeKey === "heat") bits.push(heat != null && heat !== "" ? "Heat " + heat + "\u00b0" : "Heat");
    else {
      if (modeKey === "auto") bits.push("Auto");
      else if (mode) bits.push(mode.charAt(0).toUpperCase() + mode.slice(1));
      if (heat != null && heat !== "") bits.push("Heat " + heat + "\u00b0");
      if (cool != null && cool !== "") bits.push("Cool " + cool + "\u00b0");
    }
    const fan = String(ac.fanMode || "").trim();
    if (fan) bits.push("Fan " + fan);
    return bits;
  }

  function schedActionDescription(action, catalogs) {
    const ac = action || {};
    const target = String(ac.target || "");
    if (target === "lights" || target === "outlets") {
      const states = Array.isArray(ac.states) ? ac.states : [];
      const n = states.length;
      const label = target === "lights" ? "light" : "outlet";
      const labelPl = target === "lights" ? "lights" : "outlets";
      if (!n) return "No " + labelPl + " selected";
      const allOn = states.every((st) => st.on === true);
      const allOff = states.every((st) => st.on !== true);
      const noun = n === 1 ? label : labelPl;
      if (allOn) {
        const withLevel = states.filter((st) => st.level != null);
        if (withLevel.length === states.length && withLevel.every((st) => st.level === withLevel[0].level)) {
          const lv = withLevel[0].level;
          return lv === 100 ? "Turn on " + n + " " + noun : "Turn on " + n + " " + noun + " \u00b7 " + lv + "%";
        }
        return "Turn on " + n + " " + noun;
      }
      if (allOff) return "Turn off " + n + " " + noun;
      return "Set " + n + " " + noun;
    }
    if (target === "thermostats") {
      const ids = schedIdList(ac.devices);
      if (!ids.length) return "No thermostats selected";
      const tstats = (catalogs && catalogs.thermostats) || [];
      const names = ids.map((id) => {
        const t = tstats.find((x) => String(x.i) === id);
        const nm = t && t.n ? String(t.n).trim() : "";
        return nm || ("Thermostat " + id);
      });
      let scope;
      if (names.length === 1) scope = names[0];
      else if (names.length === 2) scope = names[0] + " & " + names[1];
      else scope = ids.length + " thermostats";
      return [scope].concat(schedThermoThenBits(ac)).filter(Boolean).join(" \u00b7 ");
    }
    if (target === "locks" || target === "blinds" || target === "fans") {
      const states = schedStateRows(ac.states);
      const nouns = target === "locks" ? "locks" : target === "blinds" ? "blinds" : "fans";
      const catalog = target === "locks"
        ? (catalogs && catalogs.locks)
        : target === "blinds"
          ? (catalogs && catalogs.windowShades)
          : (catalogs && catalogs.ceilingFans);
      if (!states.length) return "No " + nouns + " selected";
      const nameOf = (st) => schedCatalogName(catalog, st.id, target === "locks" ? "Lock" : target === "blinds" ? "Blind" : "Fan");
      if (target === "locks") {
        const locked = states.every((st) => st.locked !== false);
        const unlocked = states.every((st) => st.locked === false);
        if (states.length === 1) return (unlocked ? "Unlock " : "Lock ") + nameOf(states[0]);
        if (locked) return "Lock " + states.length + " locks";
        if (unlocked) return "Unlock " + states.length + " locks";
        return "Set " + states.length + " locks";
      }
      if (target === "blinds") {
        const open = states.every((st) => st.open === true);
        const closed = states.every((st) => st.open !== true);
        const pos = states[0] && states[0].position;
        const samePos = open && pos != null && pos !== "" && states.every((st) => st.position === pos);
        if (states.length === 1) {
          const name = nameOf(states[0]);
          if (states[0].open !== true) return "Close " + name;
          return samePos ? ("Open " + name + " \u00b7 " + pos + "%") : ("Open " + name);
        }
        if (closed) return "Close " + states.length + " blinds";
        if (open && samePos) return "Open " + states.length + " blinds \u00b7 " + pos + "%";
        if (open) return "Open " + states.length + " blinds";
        return "Set " + states.length + " blinds";
      }
      const on = states.every((st) => st.on === true);
      const off = states.every((st) => st.on !== true);
      const speed = states[0] && states[0].speed != null ? String(states[0].speed).trim() : "";
      const sameSpeed = on && speed && states.every((st) => String(st.speed || "").trim().toLowerCase() === speed.toLowerCase());
      if (states.length === 1) {
        const name = nameOf(states[0]);
        if (states[0].on !== true) return "Turn off " + name;
        if (speed) return name + " \u00b7 " + schedFanSpeedWord(speed);
        return "Turn on " + name;
      }
      if (off) return "Turn off " + states.length + " fans";
      if (sameSpeed) return states.length + " fans \u00b7 " + schedFanSpeedWord(speed);
      if (on) return "Turn on " + states.length + " fans";
      return "Set " + states.length + " fans";
    }
    if (target === "hubMode") {
      const mode = ac.mode ? String(ac.mode).trim() : "";
      return mode ? "Set hub mode to " + mode : "Change hub mode";
    }
    return "No action";
  }

  function schedStateRows(raw) {
    if (raw == null || raw === "") return [];
    const arr = Array.isArray(raw) ? raw : [raw];
    return arr.filter((st) => st && typeof st === "object");
  }

  function schedCatalogName(list, id, fallback) {
    const d = (list || []).find((x) => String(x.i) === String(id));
    const nm = d && d.n ? String(d.n).trim() : "";
    return nm || (fallback + " " + id);
  }

  function schedFanSpeedWord(sp) {
    const key = String(sp || "").trim().toLowerCase();
    const labels = { low: "Low", "medium-low": "Med-Low", medium: "Medium", "medium-high": "Med-High", high: "High" };
    if (labels[key]) return labels[key];
    if (!key) return "";
    return key.charAt(0).toUpperCase() + key.slice(1);
  }

  function schedOnlyInModesList(s) {
    return Array.isArray(s?.onlyInModes)
      ? s.onlyInModes.map((m) => String(m || "").trim()).filter(Boolean)
      : [];
  }

  function schedModeRestrictionState(s) {
    const modes = schedOnlyInModesList(s);
    if (!modes.length) return "none";
    if (String(s?.trigger?.kind || "") === "mode") return "none";
    const cur = String(currentHubMode || "").trim();
    if (!cur) return "unknown";
    return modes.includes(cur) ? "allowed" : "blocked";
  }

  function schedNextRunText(s) {
    if (!s.enabled) return { primary: "Paused", secondary: "", muted: false };
    const tr = s.trigger || {};
    const kind = String(tr.kind || "");
    const restriction = schedModeRestrictionState(s);
    const modes = schedOnlyInModesList(s);
    if (kind === "mode") {
      const mode = tr.mode ? String(tr.mode).trim() : "";
      return { primary: mode ? ("When mode is " + mode) : "On mode change", secondary: "", muted: false };
    }
    if (s.nextFire != null) {
      const rel = fmtSchedRelativeFuture(s.nextFire);
      const abs = fmtSchedTime(s.nextFire, s.nextFireHm, s.nextFireOn);
      if (schedIsSkipped(s)) return { primary: "Skipped once", secondary: abs, muted: true };
      if (restriction === "blocked") {
        return {
          primary: "Won't run in " + currentHubMode + " mode",
          secondary: "Next check " + (rel || abs) + " · only " + modes.join(", "),
          muted: true,
        };
      }
      const secondary = rel ? abs : "";
      if (restriction === "unknown" && modes.length) {
        return {
          primary: rel || abs,
          secondary: (secondary ? secondary + " · " : "") + "Only in " + modes.join(", "),
          muted: false,
        };
      }
      return { primary: rel || abs, secondary, muted: false };
    }
    if ((kind === "daily" || kind === "weekly") && schedTriggerWhen(tr) !== "clock") {
      const sun = schedSunLabel(schedTriggerWhen(tr), tr.offsetMin);
      if (restriction === "blocked") {
        return {
          primary: "Won't run in " + currentHubMode + " mode",
          secondary: "At " + sun.toLowerCase() + " · only " + modes.join(", "),
          muted: true,
        };
      }
      return { primary: sun, secondary: "", muted: false };
    }
    if (kind === "once") return { primary: "Past or invalid", secondary: "", muted: false };
    return { primary: "Pending", secondary: "", muted: false };
  }

  function schedLastResultNote(s) {
    const lr = s?.lastResult;
    if (!lr || lr.ok) return "";
    const m = (lr.missing || []).length, f = (lr.failed || []).length;
    return [m && (m + " missing"), f && (f + " failed"), !lr.succeeded && "no devices ran"].filter(Boolean).join(" \u00b7 ");
  }

  function schedLastRunText(s) {
    if (s?.lastResult?.skipped === "once" && s.lastFired != null) {
      return { primary: "Skipped", secondary: fmtSchedTime(s.lastFired, s.lastFiredHm, s.lastFiredOn) + " \u00b7 As you asked", muted: true, skipped: true };
    }
    if (s?.lastResult?.skipped === "mode" && s.lastFired != null) {
      const rel = typeof formatSensorLastEvent === "function" ? formatSensorLastEvent(s.lastFired) : "";
      const when = fmtSchedTime(s.lastFired, s.lastFiredHm, s.lastFiredOn);
      return {
        primary: "Skipped",
        secondary: [rel || when, rel ? when : "", "Hub mode was not allowed"].filter(Boolean).join(" \u00b7 "),
        muted: true,
        skipped: true,
      };
    }
    if (s.lastFired == null) return { primary: "Not yet run", secondary: "", muted: false };
    const rel = typeof formatSensorLastEvent === "function" ? formatSensorLastEvent(s.lastFired) : "";
    const note = schedLastResultNote(s);
    const secondary = [rel ? fmtSchedTime(s.lastFired, s.lastFiredHm, s.lastFiredOn) : "", note].filter(Boolean).join(" \u00b7 ");
    return { primary: rel || fmtSchedTime(s.lastFired, s.lastFiredHm, s.lastFiredOn), secondary, muted: !!note };
  }

  function schedSearchText(s) {
    const parts = [s?.name || "Untitled schedule"];
    if (s?.summary) parts.push(s.summary);
    const tr = s?.trigger || {};
    if (tr.time) {
      parts.push(tr.time);
      const t12 = schedTime24To12(tr.time);
      if (t12 && t12 !== tr.time) parts.push(t12);
    }
    if (schedTriggerWhen(tr) !== "clock") {
      parts.push(schedSunLabel(schedTriggerWhen(tr), tr.offsetMin));
    }
    if (tr.at) {
      parts.push(tr.at);
      const atFmt = schedFmtDateTimeLocal(tr.at);
      if (atFmt && atFmt !== tr.at) parts.push(atFmt);
    }
    if (s?.nextFire != null) {
      parts.push(fmtSchedTime(s.nextFire, s.nextFireHm, s.nextFireOn));
      parts.push(fmtSchedRelativeFuture(s.nextFire));
    }
    if (s?.lastFired != null) parts.push(fmtSchedTime(s.lastFired, s.lastFiredHm, s.lastFiredOn));
    parts.push(schedActionDescription(s.action, { thermostats, locks, windowShades, ceilingFans }));
    const actionTarget = String(s?.action?.target || "");
    const nameCatalog = actionTarget === "locks" ? locks
      : actionTarget === "blinds" ? windowShades
      : actionTarget === "fans" ? ceilingFans
      : null;
    if (nameCatalog) {
      for (const st of schedStateRows(s?.action?.states)) parts.push(schedCatalogName(nameCatalog, st.id, ""));
    }
    return parts.join(" ").trim().toLowerCase();
  }

  function schedAppendRuleLine(parent, key, value) {
    const line = ce("div", "sched-rule-line");
    const keyEl = ce("span", "sched-rule-key");
    keyEl.textContent = key;
    const valEl = ce("span", "sched-rule-val");
    valEl.textContent = value;
    line.appendChild(keyEl);
    line.appendChild(valEl);
    parent.appendChild(line);
  }

  function schedAppendStatusItem(parent, label, text, alignEnd) {
    const item = ce("div", "sched-status-item" + (text.muted ? " is-muted" : "") + (alignEnd ? " is-end" : ""));
    const lbl = ce("span", "sched-status-lbl");
    lbl.textContent = label;
    const val = ce("span", "sched-status-val");
    val.textContent = text.primary;
    item.appendChild(lbl);
    item.appendChild(val);
    if (text.secondary) {
      const sub = ce("span", "sched-status-sub");
      sub.textContent = text.secondary;
      item.appendChild(sub);
    }
    parent.appendChild(item);
  }

  function openSchedForEdit(s) {
    schedDraft = JSON.parse(JSON.stringify(s));
    schedDraft.trigger = schedDraft.trigger || { kind: "daily", when: "clock", time: "19:30", offsetMin: 0, mode: "" };
    if (!schedDraft.trigger.when) schedDraft.trigger.when = "clock";
    if (schedDraft.trigger.offsetMin == null) schedDraft.trigger.offsetMin = 0;
    if (!schedDraft.trigger.mode) schedDraft.trigger.mode = "";
    schedDraft.onlyInModes = Array.isArray(schedDraft.onlyInModes) ? schedDraft.onlyInModes : [];
    schedDraft.action = schedDraft.action || { target: "lights", states: [] };
    schedEnsureStateList(schedDraft.action);
    schedEditingId = s.id;
    schedStep = 1;
    schedNameCustom = !!(schedDraft.name && String(schedDraft.name).trim());
    renderSchedulerActive();
  }

  function newSchedDraft() {
    return {
      name: "",
      enabled: true,
      trigger: { kind: "daily", when: "clock", time: "19:30", offsetMin: 0, days: [], at: "", mode: "" },
      onlyInModes: [],
      action: { target: "lights", states: [], "devices": [], mode: null, heat: null, cool: null, fanMode: null }
    };
  }

  function schedEnsureStateList(action) {
    const ac = action || schedDraft?.action;
    if (!ac) return;
    const target = String(ac.target || "");
    if (!["lights", "outlets", "locks", "blinds", "fans"].includes(target)) return;
    if (Array.isArray(ac.states)) return;
    if (ac.states && typeof ac.states === "object") ac.states = [ac.states];
    else ac.states = [];
  }

  function schedBlankAction(target) {
    if (target === "thermostats") return { target, devices: [], mode: null, heat: null, cool: null, fanMode: null };
    if (target === "hubMode") return { target, mode: "" };
    return { target, states: [] };
  }

  async function schedApi(path, body) {
    try {
      const r = await fetch(withToken("schedules/" + path), {
        method: "POST",
        cache: "no-store",
        headers: { "Content-Type": "application/json", "Accept": "application/json" },
        body: JSON.stringify(body || {})
      });
      return await r.json();
    } catch (e) { return { ok: false, error: String(e?.message || e) }; }
  }

  function schedMutationApi(path, body) {
    schedulesRefreshEpoch++;
    schedulesMutationPending++;
    const task = schedulesMutationChain.then(() => schedApi(path, body));
    schedulesMutationChain = task.catch(() => {});
    return task.finally(() => {
      schedulesMutationPending = Math.max(0, schedulesMutationPending - 1);
      // Invalidate /data polls that began while this mutation was in flight.
      schedulesRefreshEpoch++;
    });
  }

  function schedIsSkipped(s) { return !!s.skipAt && s.skipAt === s.nextFire; }

  // Leaves out the next run of a schedule, or takes that back.
  async function skipSchedule(s, skip) {
    const at = fmtSchedTime(s.nextFire, s.nextFireHm, s.nextFireOn);
    const res = await schedMutationApi("skip", { id: s.id, skip });
    applySchedulesResponse(res);
    if (!res?.ok) flash(res?.error || "The schedule did not change", true);
    else flash(skip ? s.name + " skips " + at + ", then runs as usual" : s.name + " runs at " + at);
  }

  function schedBeginRowOp(id) {
    const key = String(id || "");
    if (!key || schedRowInFlight.has(key)) return false;
    schedRowInFlight.add(key);
    return true;
  }

  function schedEndRowOp(id) {
    schedRowInFlight.delete(String(id || ""));
  }

  // A poll must not detach an open Shabbat screen. Moving that node flashes
  // "Edit usual schedule" and resets the page scroll.
  function holidaySubviewIsSettled() {
    if (schedDraft) return false;
    if (!holidaysAvailable || !globalThis.mldHoliday?.shouldPreserve?.()) return false;
    const wrap = currentBody()?.querySelector(".sched-list-wrap");
    if (!wrap) return false;
    let slot = false;
    let scheduleChrome = false;
    for (const child of wrap.children) {
      if (child.classList.contains("holiday-slot")) slot = true;
      if (child.classList.contains("sched-section-head")) scheduleChrome = true;
    }
    return slot && !scheduleChrome;
  }

  function renderSchedulerView() {
    if (holidaySubviewIsSettled()) return;
    void ensureSchedulesLoaded({ force: true }).then(() => {
      if (schedulerViewIsActive()) renderSchedulerActive();
    });
    renderSchedulerActive();
  }

  function renderSchedulerActive() {
    if (!schedulerViewIsActive()) return;
    if (holidaySubviewIsSettled()) return;
    const popup = ensureQuickPopup();
    syncQuickPopupRef(popup);
    syncQuickPopupWidthForOpen(popup);
    const body = currentBody();
    const keepHoliday = holidaysAvailable && globalThis.mldHoliday?.shouldPreserve?.();
    const keptHoliday = keepHoliday ? (body.querySelector(".holiday-slot") || parkedHoliday) : null;
    if (!keepHoliday) parkedHoliday = null;
    if (keptHoliday?.isConnected) keptHoliday.remove();
    setQuickBodyClass(body, "quick-body quick-body-scheduler");
    body.innerHTML = "";
    if (schedDraft) {
      parkedHoliday = keptHoliday;
      body.appendChild(renderSchedWorkflow());
    } else {
      parkedHoliday = null;
      body.appendChild(renderSchedList(keptHoliday));
    }
    applySearch();
  }

  // ---------- saved schedules list ----------
  function renderSchedList(keptHoliday) {
    const wrap = ce("div", "sched-list-wrap");
    if (holidaysAvailable) {
      if (keptHoliday && globalThis.mldHoliday?.reattach) {
        wrap.appendChild(keptHoliday);
        globalThis.mldHoliday.reattach(keptHoliday);
      } else {
        const holidayHost = ce("div", "holiday-slot");
        wrap.appendChild(holidayHost);
        if (globalThis.mldHoliday) globalThis.mldHoliday.mount(holidayHost);
        else holidayHost.textContent = "Shabbat & holidays did not load. Reload the page.";
      }
    }
    if (holidaysAvailable && globalThis.mldHoliday?.shouldPreserve?.()) return wrap;
    const header = ce("div", "sched-section-head");
    const title = ce("h3", "sched-section-title");
    title.textContent = "Schedules";
    header.appendChild(title);
    const addBtn = ce("button", "ghost-btn sched-add-btn");
    addBtn.type = "button";
    addBtn.textContent = "+ New schedule";
    addBtn.addEventListener("click", () => {
      schedDraft = newSchedDraft();
      schedEditingId = null;
      schedStep = 1;
      schedNameCustom = false;
      renderSchedulerActive();
    });
    header.appendChild(addBtn);
    wrap.appendChild(header);

    if (schedulesLoadState === "loading" && !schedules.length) {
      const empty = ce("div", "empty");
      empty.textContent = "Loading schedules\u2026";
      wrap.appendChild(empty);
      return wrap;
    }
    if (schedulesLoadState === "error" && !schedules.length) {
      const empty = ce("p", "sched-empty");
      empty.textContent = "Couldn\u2019t load schedules. ";
      const retry = ce("button", "ghost-btn");
      retry.type = "button";
      retry.textContent = "Retry";
      retry.addEventListener("click", () => {
        schedulesLoadState = "idle";
        void ensureSchedulesLoaded({ force: true }).then(() => {
          if (schedulerViewIsActive()) renderSchedulerActive();
        });
      });
      empty.appendChild(retry);
      wrap.appendChild(empty);
      return wrap;
    }
    if (!schedules.length) {
      const empty = ce("p", "sched-empty");
      empty.textContent = "No schedules yet. Tap \u201cNew schedule\u201d to create one.";
      wrap.appendChild(empty);
      return wrap;
    }

    const list = ce("div", "sched-list");
    for (const s of schedules) {
      list.appendChild(renderSchedRow(s));
    }
    wrap.appendChild(list);
    return wrap;
  }

  function renderSchedRow(s) {
    const row = ce("div", "sched-row" + (s.enabled ? "" : " is-off"));
    row.dataset.name = schedSearchText(s);
    const rowBusy = schedRowInFlight.has(String(s.id || ""));

    const head = ce("div", "sched-row-head");
    const nameEl = ce("div", "sched-row-name");
    nameEl.textContent = s.name || "Untitled schedule";
    head.appendChild(nameEl);

    const toggle = ce("button", "sched-toggle " + (s.enabled ? "is-on" : "is-off"));
    toggle.type = "button";
    toggle.setAttribute("aria-pressed", s.enabled ? "true" : "false");
    toggle.textContent = s.enabled ? "Enabled" : "Disabled";
    toggle.disabled = rowBusy;
    toggle.addEventListener("click", async (e) => {
      e.stopPropagation();
      if (!schedBeginRowOp(s.id)) return;
      hapticTap();
      renderSchedulerActive();
      try {
        const res = await schedMutationApi("toggle", { id: s.id });
        applySchedulesResponse(res);
        if (!res?.ok) flash(res?.error || "Toggle failed", true);
      } finally {
        schedEndRowOp(s.id);
        renderSchedulerActive();
      }
    });
    head.appendChild(toggle);
    row.appendChild(head);

    const rule = ce("div", "sched-row-rule");
    schedAppendRuleLine(rule, "When", s.summary || "");
    schedAppendRuleLine(rule, "Then", schedActionDescription(s.action, { thermostats, locks, windowShades, ceilingFans }));
    row.appendChild(rule);

    const onlyModes = Array.isArray(s.onlyInModes) ? s.onlyInModes.filter(Boolean) : [];
    if (onlyModes.length) {
      const modesEl = ce("div", "sched-row-modes");
      modesEl.textContent = "Only in: " + onlyModes.join(", ");
      row.appendChild(modesEl);
    }

    const status = ce("div", "sched-row-status");
    const lastRun = schedLastRunText(s);
    schedAppendStatusItem(status, lastRun.skipped ? "Last trigger" : "Last ran", lastRun);
    schedAppendStatusItem(status, onlyModes.length ? "Next trigger" : "Next run", schedNextRunText(s), true);
    row.appendChild(status);

    const foot = ce("div", "sched-row-foot");
    const editBtn = ce("button", "ghost-btn sched-icon-btn");
    editBtn.type = "button";
    editBtn.textContent = "Edit";
    editBtn.disabled = rowBusy;
    editBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      hapticTap();
      openSchedForEdit(s);
    });
    foot.appendChild(editBtn);

    const testBtn = ce("button", "ghost-btn sched-icon-btn");
    testBtn.type = "button";
    testBtn.textContent = "Run actions now";
    testBtn.title = "Ignores pause and mode rules";
    testBtn.disabled = rowBusy;
    testBtn.addEventListener("click", async (e) => {
      e.stopPropagation();
      if (!schedBeginRowOp(s.id)) return;
      hapticTap();
      renderSchedulerActive();
      try {
        const res = await schedApi("test", { id: s.id });
        const resultOk = res?.ok === true && res?.lastResult?.ok !== false;
        flash(resultOk ? "Ran actions now" : (res?.error || "Actions did not complete"), !resultOk);
      } finally {
        schedEndRowOp(s.id);
        renderSchedulerActive();
      }
    });
    foot.appendChild(testBtn);

    if ("skipAt" in s && s.enabled && s.nextFire) {
      const skipBtn = ce("button", "ghost-btn sched-icon-btn");
      skipBtn.type = "button";
      skipBtn.textContent = schedIsSkipped(s) ? "Undo skip" : "Skip once";
      skipBtn.disabled = rowBusy;
      skipBtn.addEventListener("click", async (e) => {
        e.stopPropagation();
        if (!schedBeginRowOp(s.id)) return;
        hapticTap();
        renderSchedulerActive();
        try { await skipSchedule(s, !schedIsSkipped(s)); } finally {
          schedEndRowOp(s.id);
          renderSchedulerActive();
        }
      });
      foot.appendChild(skipBtn);
    }

    const delBtn = ce("button", "ghost-btn sched-icon-btn sched-del-btn");
    delBtn.type = "button";
    delBtn.textContent = "Delete";
    delBtn.disabled = rowBusy;
    delBtn.addEventListener("click", async (e) => {
      e.stopPropagation();
      hapticTap();
      const ok = await confirmAction({ message: "Delete this schedule?", confirmLabel: "Delete", danger: true });
      if (!ok) return;
      if (!schedBeginRowOp(s.id)) return;
      renderSchedulerActive();
      try {
        const res = await schedMutationApi("delete", { id: s.id });
        applySchedulesResponse(res);
        if (!res?.ok) flash(res?.error || "Delete failed", true);
      } finally {
        schedEndRowOp(s.id);
        renderSchedulerActive();
      }
    });
    foot.appendChild(delBtn);
    row.appendChild(foot);

    row.addEventListener("click", (e) => {
      if (e.target.closest("button")) return;
      if (schedRowInFlight.has(String(s.id || ""))) return;
      hapticTap();
      openSchedForEdit(s);
    });
    return row;
  }

  // ---------- workflow ----------
  function renderSchedWorkflow() {
    const wrap = ce("div", "sched-workflow");
    const head = ce("div", "sched-workflow-head");
    const title = ce("h3", "sched-section-title");
    title.textContent = schedEditingId ? "Edit schedule" : "New schedule";
    head.appendChild(title);
    const cancelBtn = ce("button", "ghost-btn sched-cancel-btn");
    cancelBtn.type = "button";
    cancelBtn.textContent = "Cancel";
    cancelBtn.addEventListener("click", () => {
      schedDraft = null;
      schedEditingId = null;
      schedNameCustom = false;
      renderSchedulerActive();
    });
    head.appendChild(cancelBtn);
    wrap.appendChild(head);

    const steps = ce("div", "sched-step-indicator");
    for (let i = 1; i <= 3; i++) {
      const dot = ce("div", "sched-step-dot " + (i === schedStep ? "is-active" : (i < schedStep ? "is-done" : "")));
      dot.textContent = String(i);
      steps.appendChild(dot);
      if (i < 3) steps.appendChild(ce("div", "sched-step-line"));
    }
    wrap.appendChild(steps);
    if (schedDraft.action.target === "thermostats") schedTstatNormalize(schedDraft.action, schedTstatList(schedDraft.action.devices));
    wrap.appendChild(renderSchedNameField());

    if (schedStep === 1) wrap.appendChild(renderSchedStep1());
    else if (schedStep === 2) wrap.appendChild(renderSchedStep2());
    else wrap.appendChild(renderSchedStep3());
    return wrap;
  }

  function schedNavRow(backLabel, backCb, fwdLabel, fwdCb, extraClass) {
    const nav = ce("div", "sched-nav" + (extraClass ? " " + extraClass : ""));
    if (backLabel) {
      const b = ce("button", "ghost-btn");
      b.type = "button";
      b.textContent = backLabel;
      b.addEventListener("click", backCb);
      nav.appendChild(b);
    }
    if (fwdLabel) {
      const f = ce("button", "ghost-btn sched-primary-btn");
      f.type = "button";
      f.textContent = fwdLabel;
      if (schedSaveInFlight && (fwdLabel === "Create" || fwdLabel === "Save")) f.disabled = true;
      f.addEventListener("click", fwdCb);
      nav.appendChild(f);
    }
    return nav;
  }

  function schedBindPickRow(row, toggle) {
    row.classList.add("sched-pick-row");
    row.addEventListener("click", (e) => {
      if (e.target.closest("button")) return;
      toggle();
    });
  }

  function schedBindPickRoom(hdr, checkBtn) {
    hdr.classList.add("sched-pick-room");
    hdr.addEventListener("click", (e) => {
      if (e.target.closest("button")) return;
      checkBtn.click();
    });
  }

  // Step 1: When
  function renderSchedStep1() {
    const wrap = ce("div", "sched-step");
    const q = ce("p", "sched-question");
    q.textContent = "When would you like this automation to occur?";
    wrap.appendChild(q);

    const tr = schedDraft.trigger;
    const kinds = [
      { k: "daily", label: "Daily" },
      { k: "weekly", label: "Weekly" },
      { k: "once", label: "One-time" },
      { k: "mode", label: "When mode changes" }
    ];
    const seg = ce("div", "sched-segment");
    for (const { k, label } of kinds) {
      const b = ce("button", "sched-seg " + (tr.kind === k ? "is-active" : ""));
      b.type = "button";
      b.textContent = label;
      b.addEventListener("click", () => {
        tr.kind = k;
        if (k === "weekly" && (!tr.days || !tr.days.length)) tr.days = ["MON"];
        if (k === "once" && !tr.at) tr.at = defaultOnceAt();
        if (k === "mode") {
          schedDraft.onlyInModes = [];
          if (!tr.mode && hubModes.length) tr.mode = hubModes[0];
        }
        renderSchedulerActive();
      });
      seg.appendChild(b);
    }
    wrap.appendChild(seg);

    if (tr.kind === "daily" || tr.kind === "weekly") {
      wrap.appendChild(renderSchedWhenPicker(tr));
      if ((tr.when || "clock") === "clock") {
        wrap.appendChild(renderSchedTimePicker(tr));
      } else {
        wrap.appendChild(renderSchedOffsetPicker(tr));
        wrap.appendChild(renderSchedSunPreview(tr));
      }
    }
    if (tr.kind === "weekly") {
      wrap.appendChild(renderSchedDayPicker(tr));
    }
    if (tr.kind === "once") {
      wrap.appendChild(renderSchedOncePicker(tr));
    }
    if (tr.kind === "mode") {
      const modePick = renderSchedModeTriggerPicker(tr);
      if (modePick) wrap.appendChild(modePick);
    }
    if (tr.kind !== "mode" && (tr.kind === "daily" || tr.kind === "weekly" || tr.kind === "once")) {
      const modeCond = renderSchedModeCondition();
      if (modeCond) wrap.appendChild(modeCond);
    }

    wrap.appendChild(schedNavRow(null, null, "Next", () => {
      if (!validateStep1()) return;
      schedStep = 2;
      renderSchedulerActive();
    }, "sched-nav-hero"));
    return wrap;
  }

  function validateStep1() {
    const tr = schedDraft.trigger;
    const when = tr.when || "clock";
    if (tr.kind === "daily" || tr.kind === "weekly") {
      if (when === "clock") {
        if (!schedParseTime24(tr.time || "")) { flash("Enter a valid time", true); return false; }
      } else {
        const off = Number(tr.offsetMin);
        if (!Number.isFinite(off) || off < -720 || off > 720) { flash("Offset must be between -720 and 720 minutes", true); return false; }
      }
    }
    if (tr.kind === "weekly" && (!tr.days || !tr.days.length)) { flash("Pick at least one day", true); return false; }
    if (tr.kind === "once") {
      if (!tr.at) { flash("Pick a date and time", true); return false; }
      const core = tr.at.length >= 16 ? tr.at.substring(0, 16) : tr.at;
      if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(core)) { flash("Invalid one-time date", true); return false; }
      if (!schedParseTime24(core.substring(11, 16))) { flash("Invalid one-time date", true); return false; }
    }
    if (tr.kind === "mode" && !tr.mode) { flash("Pick a hub mode", true); return false; }
    return true;
  }

  function renderSchedModeTriggerPicker(tr) {
    if (!hubModes.length) return null;
    const wrap = ce("div", "sched-field");
    const lbl = ce("label", "sched-field-label");
    lbl.textContent = "When hub mode becomes";
    wrap.appendChild(lbl);
    const grid = ce("div", "sched-mode-grid");
    for (const m of hubModes) {
      const b = ce("button", "sched-type-card " + (tr.mode === m ? "is-active" : ""));
      b.type = "button";
      b.textContent = m;
      b.addEventListener("click", () => { tr.mode = m; renderSchedulerActive(); });
      grid.appendChild(b);
    }
    wrap.appendChild(grid);
    return wrap;
  }

  function renderSchedModeCondition() {
    if (!hubModes.length) return null;
    const wrap = ce("div", "sched-field");
    const lbl = ce("label", "sched-field-label");
    lbl.textContent = "Restrict to modes (optional)";
    wrap.appendChild(lbl);
    const hint = ce("p", "sched-hint");
    hint.textContent = "Only run when the hub is in one of these modes. Leave all unselected to always run.";
    wrap.appendChild(hint);
    const selected = new Set(schedDraft.onlyInModes || []);
    const grid = ce("div", "sched-mode-grid");
    for (const m of hubModes) {
      const b = ce("button", "sched-type-card " + (selected.has(m) ? "is-active" : ""));
      b.type = "button";
      b.textContent = m;
      b.addEventListener("click", () => {
        hapticTap();
        if (selected.has(m)) {
          selected.delete(m);
        } else {
          selected.add(m);
        }
        schedDraft.onlyInModes = [...selected];
        renderSchedulerActive();
      });
      grid.appendChild(b);
    }
    wrap.appendChild(grid);
    return wrap;
  }

  function schedOffsetLabel(min) {
    const n = Number(min) || 0;
    if (n === 0) return "At time";
    if (n > 0) return "+" + n + " min";
    return String(n) + " min";
  }

  function renderSchedWhenPicker(tr) {
    const field = ce("div", "sched-field");
    const lbl = ce("label", "sched-field-label");
    lbl.textContent = "Time of day";
    field.appendChild(lbl);
    const when = tr.when || "clock";
    const seg = ce("div", "sched-segment");
    for (const { k, label } of [{ k: "clock", label: "Clock" }, { k: "sunrise", label: "Sunrise" }, { k: "sunset", label: "Sunset" }]) {
      const b = ce("button", "sched-seg " + (when === k ? "is-active" : ""));
      b.type = "button";
      b.textContent = label;
      b.addEventListener("click", () => {
        tr.when = k;
        if (k === "clock" && !tr.time) tr.time = "19:30";
        if (k !== "clock" && tr.offsetMin == null) tr.offsetMin = 0;
        renderSchedulerActive();
      });
      seg.appendChild(b);
    }
    field.appendChild(seg);
    return field;
  }

  function renderSchedOffsetPicker(tr) {
    const field = ce("div", "sched-field");
    const when = tr.when || "sunrise";
    const lbl = ce("label", "sched-field-label");
    lbl.textContent = when === "sunset" ? "Offset from sunset" : "Offset from sunrise";
    field.appendChild(lbl);
    const presets = ce("div", "sched-offset-row");
    const cur = Number(tr.offsetMin) || 0;
    for (const off of SCHED_OFFSET_PRESETS) {
      const b = ce("button", "sched-offset " + (cur === off ? "is-on" : ""));
      b.type = "button";
      b.textContent = schedOffsetLabel(off);
      b.addEventListener("click", () => {
        tr.offsetMin = off;
        renderSchedulerActive();
      });
      presets.appendChild(b);
    }
    field.appendChild(presets);
    const custom = ce("div", "sched-offset-custom");
    const clbl = ce("label", "sched-field-label");
    clbl.textContent = "Custom offset (minutes, negative = before)";
    custom.appendChild(clbl);
    const inp = ce("input", "sched-input");
    inp.type = "number";
    inp.min = "-720";
    inp.max = "720";
    inp.step = "5";
    inp.value = String(cur);
    inp.addEventListener("input", () => { tr.offsetMin = Number(inp.value) || 0; schedSyncNameField(); });
    custom.appendChild(inp);
    field.appendChild(custom);
    return field;
  }

  function renderSchedSunPreview(tr) {
    const when = tr.when || "sunrise";
    const base = when === "sunset" ? sunTimes.sunset : sunTimes.sunrise;
    if (base == null) return ce("div");
    const off = (Number(tr.offsetMin) || 0) * 60 * 1000;
    const at = Number(base) + off;
    const field = ce("div", "sched-field sched-sun-preview");
    const lbl = ce("label", "sched-field-label");
    lbl.textContent = "Today's time";
    field.appendChild(lbl);
    const val = ce("div", "sched-sun-preview-val");
    val.textContent = fmtSchedTime(at);
    field.appendChild(val);
    return field;
  }

  function renderSchedTimePicker(tr) {
    const field = ce("div", "sched-field");
    const lbl = ce("label", "sched-field-label");
    lbl.textContent = "Time";
    field.appendChild(lbl);
    const hubHint = schedHubTimeHint();
    if (hubHint) field.appendChild(hubHint);
    schedAppendClockPicker(field, tr.time || "19:30", (t) => { tr.time = t; schedSyncNameField(); });
    return field;
  }

  function renderSchedDayPicker(tr) {
    const field = ce("div", "sched-field");
    const lbl = ce("label", "sched-field-label");
    lbl.textContent = "Days";
    field.appendChild(lbl);
    const row = ce("div", "sched-day-row");
    const selected = new Set(tr.days || []);
    for (let i = 0; i < 7; i++) {
      const d = SCHED_DAYS[i];
      const b = ce("button", "sched-day " + (selected.has(d) ? "is-on" : ""));
      b.type = "button";
      b.textContent = SCHED_DAY_LABELS[i];
      b.addEventListener("click", () => {
        if (selected.has(d)) selected.delete(d); else selected.add(d);
        tr.days = [...selected];
        renderSchedulerActive();
      });
      row.appendChild(b);
    }
    field.appendChild(row);
    return field;
  }

  function defaultOnceAt() {
    const ms = (hubNowMs || Date.now()) + 36e5;
    const o = { hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit" };
    const zone = typeof usableTimeZone === "function" ? usableTimeZone(hubTimeZone) : hubTimeZone;
    if (zone) o.timeZone = zone;
    try {
      const p = {};
      for (const x of new Intl.DateTimeFormat("en-US", o).formatToParts(new Date(ms))) p[x.type] = x.value;
      return p.year + "-" + p.month + "-" + p.day + "T" + p.hour + ":" + p.minute;
    } catch {}
    const bag = typeof hubWallBag === "function" ? hubWallBag(ms, zone, false) : null;
    if (bag) {
      const month = String(HUB_MONTHS.indexOf(String(bag.month)) + 1).padStart(2, "0");
      return bag.year + "-" + month + "-" + String(bag.day).padStart(2, "0") + "T" +
        String(bag.hour24).padStart(2, "0") + ":" + bag.minute;
    }
    const d = new Date(ms);
    const z = (n) => String(n).padStart(2, "0");
    return d.getFullYear() + "-" + z(d.getMonth() + 1) + "-" + z(d.getDate()) + "T" + z(d.getHours()) + ":" + z(d.getMinutes());
  }

  function renderSchedOncePicker(tr) {
    const wrap = ce("div", "sched-once-fields");
    if (!tr.at || tr.at.length < 16) tr.at = defaultOnceAt();

    const dateField = ce("div", "sched-field");
    const dlbl = ce("label", "sched-field-label");
    dlbl.textContent = "Date";
    dateField.appendChild(dlbl);
    const dateIn = ce("input", "sched-input");
    dateIn.type = "date";
    dateIn.value = tr.at.substring(0, 10);
    dateIn.addEventListener("input", () => {
      const timePart = tr.at.length >= 16 ? tr.at.substring(11, 16) : "19:30";
      tr.at = dateIn.value + "T" + timePart;
      schedSyncNameField();
    });
    dateField.appendChild(dateIn);
    wrap.appendChild(dateField);

    const hubHint = schedHubTimeHint();
    if (hubHint) wrap.appendChild(hubHint);

    const timeField = ce("div", "sched-field");
    const tlbl = ce("label", "sched-field-label");
    tlbl.textContent = "Time";
    timeField.appendChild(tlbl);
    const timePart = tr.at.length >= 16 ? tr.at.substring(11, 16) : "19:30";
    schedAppendClockPicker(timeField, timePart, (t) => {
      const datePart = tr.at.length >= 10 ? tr.at.substring(0, 10) : defaultOnceAt().substring(0, 10);
      tr.at = datePart + "T" + t;
      schedSyncNameField();
    });
    wrap.appendChild(timeField);
    return wrap;
  }

  // Step 2: device type
  function renderSchedStep2() {
    const wrap = ce("div", "sched-step");
    const q = ce("p", "sched-question");
    q.textContent = "What type of device would you like to control?";
    wrap.appendChild(q);
    const currentTarget = String(schedDraft.action?.target || "");
    const deviceOpts = [
      { k: "locks", label: "Locks", list: locks },
      { k: "blinds", label: "Blinds", list: windowShades },
      { k: "fans", label: "Fans", list: ceilingFans },
    ].filter((o) => o.list.length || currentTarget === o.k);
    const opts = [
      { k: "lights", label: "Lights" },
      ...(outlets.length ? [{ k: "outlets", label: "Outlets" }] : []),
      { k: "thermostats", label: "Thermostats" },
      ...deviceOpts.map(({ k, label }) => ({ k, label })),
      { k: "hubMode", label: "Hub mode" }
    ];
    if (!opts.some((o) => o.k === currentTarget)) {
      schedDraft.action = schedBlankAction("lights");
    }
    const grid = ce("div", "sched-type-grid");
    for (const { k, label } of opts) {
      const b = ce("button", "sched-type-card " + (schedDraft.action.target === k ? "is-active" : ""));
      b.type = "button";
      b.textContent = label;
      b.addEventListener("click", () => {
        if (schedDraft.action.target !== k) schedDraft.action = schedBlankAction(k);
        renderSchedulerActive();
      });
      grid.appendChild(b);
    }
    wrap.appendChild(grid);
    wrap.appendChild(schedNavRow("Back", () => { schedStep = 1; renderSchedulerActive(); }, "Next", () => {
      if (!schedDraft.action.target) { flash("Pick a type", true); return; }
      schedStep = 3;
      renderSchedulerActive();
    }));
    return wrap;
  }

  // Step 3: action
  function schedMountDeviceActionsSection(wrap, oldActionsEl, selList, hintText) {
    if (!selList.childNodes.length) {
      if (oldActionsEl) oldActionsEl.remove();
      return;
    }
    const section = ce("div", "sched-device-actions");
    const head = ce("div", "sched-device-actions-head");
    const title = ce("h4", "sched-device-actions-title");
    title.textContent = "Set action for each device";
    const hint = ce("p", "sched-device-actions-hint");
    hint.textContent = hintText;
    head.appendChild(title);
    head.appendChild(hint);
    section.appendChild(head);
    section.appendChild(selList);
    if (oldActionsEl) oldActionsEl.replaceWith(section);
    else wrap.appendChild(section);
  }

  function renderSchedStep3() {
    const wrap = ce("div", "sched-step");
    const t = schedDraft.action.target;
    if (t === "lights") wrap.appendChild(renderSchedLightAction());
    else if (t === "outlets") wrap.appendChild(renderSchedOnOffDeviceAction(outlets, "Select outlets", "No outlets configured. Add outlets in the companion app device settings."));
    else if (t === "locks") wrap.appendChild(renderSchedLockAction());
    else if (t === "blinds") wrap.appendChild(renderSchedBlindAction());
    else if (t === "fans") wrap.appendChild(renderSchedFanAction());
    else if (t === "thermostats") wrap.appendChild(renderSchedThermostatAction());
    else if (t === "hubMode") {
      const hubModeAction = renderSchedHubModeAction();
      if (hubModeAction) wrap.appendChild(hubModeAction);
    }
    wrap.appendChild(schedNavRow("Back", () => { schedStep = 2; renderSchedulerActive(); }, schedEditingId ? "Save" : "Create", saveSchedule));
    return wrap;
  }

  function renderSchedOnOffDeviceAction(devList, question, emptyMsg, opts) {
    const options = opts || {};
    const makeState = options.makeState || ((d) => ({ id: d.i, on: true }));
    const hintText = options.hint || "Choose on or off for every selected device below.";
    schedEnsureStateList(schedDraft.action);
    const wrap = ce("div", "sched-action");
    const q = ce("p", "sched-question");
    q.textContent = question;
    wrap.appendChild(q);
    if (!devList.length) {
      const empty = ce("p", "sched-empty");
      empty.textContent = emptyMsg;
      wrap.appendChild(empty);
      return wrap;
    }

    const selectedIds = new Set((schedDraft.action.states || []).map((s) => String(s.id)));
    const byRoom = new Map();
    for (const d of sortByRoomThenFullName(devList)) {
      const rid = d.r == null ? "none" : String(d.r);
      if (!byRoom.has(rid)) byRoom.set(rid, []);
      byRoom.get(rid).push(d);
    }
    const findState = (id) => (schedDraft.action.states || []).find((s) => String(s.id) === String(id));

    function renderRow(d) {
      const st = findState(d.i);
      const row = ce("div", "sched-light-row");
      const head = ce("div", "sched-light-row-head");
      const nm = ce("div", "sched-light-name");
      nm.textContent = d.n || ("Device " + d.i);
      head.appendChild(nm);
      const removeBtn = ce("button", "ghost-btn sched-mini-btn");
      removeBtn.type = "button";
      removeBtn.textContent = "Remove";
      removeBtn.addEventListener("click", () => {
        selectedIds.delete(String(d.i));
        schedDraft.action.states = (schedDraft.action.states || []).filter((s) => String(s.id) !== String(d.i));
        refreshOnOffAction();
      });
      head.appendChild(removeBtn);
      row.appendChild(head);
      const onOff = ce("div", "sched-onoff");
      const onBtn = ce("button", "sched-seg " + (st.on ? "is-active" : ""));
      onBtn.type = "button"; onBtn.textContent = "On";
      onBtn.addEventListener("click", () => { st.on = true; refreshOnOffAction(); });
      const offBtn = ce("button", "sched-seg " + (!st.on ? "is-active" : ""));
      offBtn.type = "button"; offBtn.textContent = "Off";
      offBtn.addEventListener("click", () => { st.on = false; refreshOnOffAction(); });
      onOff.appendChild(onBtn); onOff.appendChild(offBtn);
      row.appendChild(onOff);
      return row;
    }

    function refreshOnOffAction() {
      selectedIds.clear();
      for (const s of schedDraft.action.states || []) {
        if (s && s.id != null && s.id !== "") selectedIds.add(String(s.id));
      }
      const paintRow = (d) => options.renderRow
        ? options.renderRow(d, findState(d.i), refreshOnOffAction)
        : renderRow(d);
      const oldPicker = wrap.querySelector(".sched-light-picker");
      const oldActions = wrap.querySelector(".sched-device-actions");
      const next = ce("div", "sched-light-picker");
      const roomOrder = [...(rooms || [])].sort((a, b) => String(a.name || "").localeCompare(String(b.name || "")));
      for (const r of roomOrder) {
        const rid = String(r.id);
        const roomDevs = byRoom.get(rid) || [];
        if (!roomDevs.length) continue;
        const hdr = ce("div", "sched-room-header");
        const allOn = roomDevs.every((d) => selectedIds.has(String(d.i)));
        const check = ce("button", "sched-check " + (allOn ? "is-on" : ""));
        check.type = "button";
        check.textContent = allOn ? "\u2713" : "";
        check.addEventListener("click", () => {
          hapticTap();
          if (allOn) {
            for (const d of roomDevs) {
              selectedIds.delete(String(d.i));
              schedDraft.action.states = (schedDraft.action.states || []).filter((s) => String(s.id) !== String(d.i));
            }
          } else {
            for (const d of roomDevs) {
              selectedIds.add(String(d.i));
              if (!findState(d.i)) schedDraft.action.states.push(makeState(d));
            }
          }
          refreshOnOffAction();
        });
        hdr.appendChild(check);
        const nm = ce("div", "sched-room-name");
        nm.textContent = r.name || "Room";
        hdr.appendChild(nm);
        schedBindPickRoom(hdr, check);
        next.appendChild(hdr);
        for (const d of roomDevs) {
          const row = ce("div", "sched-light-toggle-row");
          const sel = selectedIds.has(String(d.i));
          const cbtn = ce("button", "sched-check " + (sel ? "is-on" : ""));
          cbtn.type = "button";
          cbtn.textContent = sel ? "\u2713" : "";
          const toggle = () => {
            hapticTap();
            if (sel) {
              selectedIds.delete(String(d.i));
              schedDraft.action.states = (schedDraft.action.states || []).filter((s) => String(s.id) !== String(d.i));
            } else {
              selectedIds.add(String(d.i));
              schedDraft.action.states.push(makeState(d));
            }
            refreshOnOffAction();
          };
          cbtn.addEventListener("click", toggle);
          schedBindPickRow(row, toggle);
          row.appendChild(cbtn);
          const dnm = ce("div", "sched-light-name");
          dnm.textContent = d.n || ("Device " + d.i);
          row.appendChild(dnm);
          next.appendChild(row);
        }
      }
      const unroomed = byRoom.get("none") || [];
      if (unroomed.length) {
        const hdr = ce("div", "sched-room-header");
        const h = ce("div", "sched-room-name");
        h.textContent = "No room";
        hdr.appendChild(h);
        next.appendChild(hdr);
        for (const d of unroomed) {
          const row = ce("div", "sched-light-toggle-row");
          const sel = selectedIds.has(String(d.i));
          const cbtn = ce("button", "sched-check " + (sel ? "is-on" : ""));
          cbtn.type = "button";
          cbtn.textContent = sel ? "\u2713" : "";
          const toggle = () => {
            hapticTap();
            if (sel) {
              selectedIds.delete(String(d.i));
              schedDraft.action.states = (schedDraft.action.states || []).filter((s) => String(s.id) !== String(d.i));
            } else {
              selectedIds.add(String(d.i));
              schedDraft.action.states.push(makeState(d));
            }
            refreshOnOffAction();
          };
          cbtn.addEventListener("click", toggle);
          schedBindPickRow(row, toggle);
          row.appendChild(cbtn);
          const dnm = ce("div", "sched-light-name");
          dnm.textContent = d.n || ("Device " + d.i);
          row.appendChild(dnm);
          next.appendChild(row);
        }
      }
      if (oldPicker) oldPicker.replaceWith(next); else wrap.appendChild(next);

      const selList = ce("div", "sched-lights");
      for (const r of roomOrder) {
        const rid = String(r.id);
        const selDevs = (byRoom.get(rid) || []).filter((d) => selectedIds.has(String(d.i)));
        if (!selDevs.length) continue;
        const hdr = ce("div", "sched-actions-room-head");
        const nm = ce("div", "sched-room-name");
        nm.textContent = r.name || "Room";
        hdr.appendChild(nm);
        selList.appendChild(hdr);
        for (const d of selDevs) selList.appendChild(paintRow(d));
      }
      const unroomedSel = unroomed.filter((d) => selectedIds.has(String(d.i)));
      if (unroomedSel.length) {
        const hdr = ce("div", "sched-actions-room-head");
        const nm = ce("div", "sched-room-name");
        nm.textContent = "No room";
        hdr.appendChild(nm);
        selList.appendChild(hdr);
        for (const d of unroomedSel) selList.appendChild(paintRow(d));
      }
      schedMountDeviceActionsSection(wrap, oldActions, selList, hintText);
      schedSyncNameField();
    }

    refreshOnOffAction();
    return wrap;
  }

  function schedDeviceActionRow(d, redraw, paintBody) {
    const row = ce("div", "sched-light-row");
    const head = ce("div", "sched-light-row-head");
    const nm = ce("div", "sched-light-name");
    nm.textContent = d.n || ("Device " + d.i);
    head.appendChild(nm);
    const removeBtn = ce("button", "ghost-btn sched-mini-btn");
    removeBtn.type = "button";
    removeBtn.textContent = "Remove";
    removeBtn.addEventListener("click", () => {
      schedDraft.action.states = (schedDraft.action.states || []).filter((s) => String(s.id) !== String(d.i));
      redraw();
    });
    head.appendChild(removeBtn);
    row.appendChild(head);
    paintBody(row);
    return row;
  }

  function schedTwoWay(row, leftOn, leftLabel, rightLabel, onLeft, onRight, tones) {
    const onOff = ce("div", "sched-onoff");
    const leftTone = leftOn && tones ? " " + tones[0] : "";
    const rightTone = !leftOn && tones ? " " + tones[1] : "";
    const left = ce("button", "sched-seg" + (leftOn ? " is-active" + leftTone : ""));
    left.type = "button";
    left.textContent = leftLabel;
    left.addEventListener("click", onLeft);
    const right = ce("button", "sched-seg" + (!leftOn ? " is-active" + rightTone : ""));
    right.type = "button";
    right.textContent = rightLabel;
    right.addEventListener("click", onRight);
    onOff.appendChild(left);
    onOff.appendChild(right);
    row.appendChild(onOff);
  }

  function schedDefaultFanSpeed(d) {
    const speeds = ceilingFanSpeeds(d);
    const cur = String(d.sp || "").trim().toLowerCase();
    return speeds.find((sp) => String(sp).toLowerCase() === cur) || null;
  }

  function renderSchedLockAction() {
    return renderSchedOnOffDeviceAction(locks, "Select locks", "No locks configured. Add locks in the companion app device settings.", {
      hint: "Choose lock or unlock for every selected device below.",
      makeState: (d) => ({ id: d.i, locked: true }),
      renderRow: (d, st, redraw) => schedDeviceActionRow(d, redraw, (row) => {
        const isLocked = st.locked !== false;
        schedTwoWay(row, isLocked, "Lock", "Unlock", () => { st.locked = true; redraw(); }, () => { st.locked = false; redraw(); }, ["is-lock", "is-unlock"]);
        if (!isLocked) {
          const hint = ce("p", "sched-hint");
          hint.textContent = "A saved schedule unlocks this door without asking for the PIN.";
          row.appendChild(hint);
        }
      }),
    });
  }

  function renderSchedBlindAction() {
    return renderSchedOnOffDeviceAction(windowShades, "Select blinds", "No blinds configured. Add shades and blinds in the companion app device settings.", {
      hint: "Choose open or close for every selected blind below.",
      makeState: (d) => ({ id: d.i, open: true, position: d.hasPos ? 100 : null }),
      renderRow: (d, st, redraw) => schedDeviceActionRow(d, redraw, (row) => {
        const isOpen = st.open === true;
        schedTwoWay(row, isOpen, "Open", "Close", () => {
          st.open = true;
          if (d.hasPos && (st.position == null || st.position === "")) st.position = 100;
          redraw();
        }, () => {
          st.open = false;
          st.position = null;
          redraw();
        });
        if (isOpen && d.hasPos) {
          if (st.position == null || st.position === "") st.position = 100;
          const field = ce("div", "sched-field");
          const fieldHead = ce("div", "sched-field-head");
          const lbl = ce("label", "sched-field-label");
          lbl.textContent = "Position";
          const val = ce("span", "sched-slider-val");
          val.textContent = (st.position ?? 100) + "%";
          fieldHead.appendChild(lbl);
          fieldHead.appendChild(val);
          field.appendChild(fieldHead);
          const { el: levelTrack } = makeLevelTrackSlider({
            value: st.position ?? 100,
            min: 1,
            max: 100,
            onChange: (level) => { st.position = level; val.textContent = level + "%"; },
          });
          field.appendChild(levelTrack);
          row.appendChild(field);
        }
      }),
    });
  }

  function renderSchedFanAction() {
    return renderSchedOnOffDeviceAction(ceilingFans, "Select fans", "No fans configured. Add ceiling fans in the companion app device settings.", {
      hint: "Choose on or off for every selected fan below. Set a speed when the fan is on.",
      makeState: (d) => ({ id: d.i, on: true, speed: schedDefaultFanSpeed(d) }),
      renderRow: (d, st, redraw) => schedDeviceActionRow(d, redraw, (row) => {
        const isOn = st.on === true;
        schedTwoWay(row, isOn, "On", "Off", () => {
          st.on = true;
          if (!st.speed) st.speed = schedDefaultFanSpeed(d);
          redraw();
        }, () => {
          st.on = false;
          st.speed = null;
          redraw();
        });
        const speeds = ceilingFanSpeeds(d);
        if (isOn && speeds.length) {
          const seg = ce("div", "sched-segment");
          for (const sp of speeds) {
            const active = String(st.speed || "").toLowerCase() === String(sp).toLowerCase();
            const b = ce("button", "sched-seg" + (active ? " is-active" : ""));
            b.type = "button";
            b.textContent = ceilingFanSpeedLabel(sp);
            b.addEventListener("click", () => { st.speed = sp; redraw(); });
            seg.appendChild(b);
          }
          row.appendChild(seg);
        }
      }),
    });
  }

  function renderSchedLightAction() {
    const wrap = ce("div", "sched-action");
    const q = ce("p", "sched-question");
    q.textContent = "Select lights";
    wrap.appendChild(q);

    const selectedIds = new Set((schedDraft.action.states || []).map((s) => String(s.id)));
    const byRoom = new Map();
    for (const d of sortByRoomThenFullName(devices)) {
      const rid = d.r == null ? "none" : String(d.r);
      if (!byRoom.has(rid)) byRoom.set(rid, []);
      byRoom.get(rid).push(d);
    }

    const findState = (id) => (schedDraft.action.states || []).find((s) => String(s.id) === String(id));

    function renderSchedRoomToggle(r, roomDevs) {
      const hdr = ce("div", "sched-room-header");
      const allOn = roomDevs.every((d) => selectedIds.has(String(d.i)));
      const check = ce("button", "sched-check " + (allOn ? "is-on" : ""));
      check.type = "button";
      check.setAttribute("aria-pressed", allOn ? "true" : "false");
      check.textContent = allOn ? "\u2713" : "";
      check.addEventListener("click", () => {
        hapticTap();
        if (allOn) {
          for (const d of roomDevs) {
            selectedIds.delete(String(d.i));
            schedDraft.action.states = (schedDraft.action.states || []).filter((s) => String(s.id) !== String(d.i));
          }
        } else {
          for (const d of roomDevs) {
            selectedIds.add(String(d.i));
            if (!findState(d.i)) schedDraft.action.states.push({ id: d.i, on: true, level: d.d ? 100 : null, ct: d.ct ? 3000 : null });
          }
        }
        refreshLightAction();
      });
      hdr.appendChild(check);
      const nm = ce("div", "sched-room-name");
      nm.textContent = r.name || "Room";
      hdr.appendChild(nm);
      schedBindPickRoom(hdr, check);
      return hdr;
    }

    function renderSchedLightToggle(d) {
      const row = ce("div", "sched-light-toggle-row");
      const sel = selectedIds.has(String(d.i));
      const check = ce("button", "sched-check " + (sel ? "is-on" : ""));
      check.type = "button";
      check.textContent = sel ? "\u2713" : "";
      const toggle = () => {
        hapticTap();
        if (sel) {
          selectedIds.delete(String(d.i));
          schedDraft.action.states = (schedDraft.action.states || []).filter((s) => String(s.id) !== String(d.i));
        } else {
          selectedIds.add(String(d.i));
          schedDraft.action.states.push({ id: d.i, on: true, level: d.d ? 100 : null, ct: d.ct ? 3000 : null });
        }
        refreshLightAction();
      };
      check.addEventListener("click", toggle);
      schedBindPickRow(row, toggle);
      row.appendChild(check);
      const nm = ce("div", "sched-light-name");
      nm.textContent = d.n || ("Device " + d.i);
      row.appendChild(nm);
      return row;
    }

    function renderSchedLightRow(d) {
      const st = findState(d.i);
      const row = ce("div", "sched-light-row");
      const head = ce("div", "sched-light-row-head");
      const nm = ce("div", "sched-light-name");
      nm.textContent = d.n || ("Device " + d.i);
      head.appendChild(nm);
      const removeBtn = ce("button", "ghost-btn sched-mini-btn");
      removeBtn.type = "button";
      removeBtn.textContent = "Remove";
      removeBtn.addEventListener("click", () => {
        selectedIds.delete(String(d.i));
        schedDraft.action.states = (schedDraft.action.states || []).filter((s) => String(s.id) !== String(d.i));
        refreshLightAction();
      });
      head.appendChild(removeBtn);
      row.appendChild(head);

      const onOff = ce("div", "sched-onoff");
      const onBtn = ce("button", "sched-seg " + (st.on ? "is-active" : ""));
      onBtn.type = "button"; onBtn.textContent = "On";
      onBtn.addEventListener("click", () => { st.on = true; refreshLightAction(); });
      const offBtn = ce("button", "sched-seg " + (!st.on ? "is-active" : ""));
      offBtn.type = "button"; offBtn.textContent = "Off";
      offBtn.addEventListener("click", () => { st.on = false; refreshLightAction(); });
      onOff.appendChild(onBtn); onOff.appendChild(offBtn);
      row.appendChild(onOff);

      if (d.d && st.on) {
        const field = ce("div", "sched-field");
        const fieldHead = ce("div", "sched-field-head");
        const lbl = ce("label", "sched-field-label");
        lbl.textContent = "Brightness";
        const val = ce("span", "sched-slider-val");
        val.textContent = (st.level ?? 100) + "%";
        fieldHead.appendChild(lbl);
        fieldHead.appendChild(val);
        field.appendChild(fieldHead);
        const { el: levelTrack } = makeLevelTrackSlider({
          value: st.level ?? 100,
          min: 1,
          max: 100,
          onChange: (l) => { st.level = l; val.textContent = l + "%"; },
        });
        field.appendChild(levelTrack);
        row.appendChild(field);
      }
      if (d.ct && st.on) {
        const field = ce("div", "sched-field");
        const fieldHead = ce("div", "sched-field-head");
        const lbl = ce("label", "sched-field-label");
        lbl.textContent = "White balance (K)";
        const val = ce("span", "sched-slider-val");
        val.textContent = (st.ct ?? 3000) + "K";
        fieldHead.appendChild(lbl);
        fieldHead.appendChild(val);
        field.appendChild(fieldHead);
        const { el: ctTrack } = makeCtTrackSlider({
          value: st.ct ?? 3000,
          onChange: (k) => { st.ct = k; val.textContent = k + "K"; },
        });
        field.appendChild(ctTrack);
        row.appendChild(field);
      }
      return row;
    }

    function refreshLightAction() {
      const oldPicker = wrap.querySelector(".sched-light-picker");
      const oldActions = wrap.querySelector(".sched-device-actions");
      const next = ce("div", "sched-light-picker");
      const roomOrder = [...(rooms || [])].sort((a, b) => String(a.name || "").localeCompare(String(b.name || "")));
      for (const r of roomOrder) {
        const rid = String(r.id);
        const roomDevs = byRoom.get(rid) || [];
        if (!roomDevs.length) continue;
        next.appendChild(renderSchedRoomToggle(r, roomDevs));
        for (const d of roomDevs) next.appendChild(renderSchedLightToggle(d));
      }
      const unroomed = byRoom.get("none") || [];
      if (unroomed.length) {
        const hdr = ce("div", "sched-room-header");
        const h = ce("div", "sched-room-name");
        h.textContent = "No room";
        hdr.appendChild(h);
        next.appendChild(hdr);
        for (const d of unroomed) next.appendChild(renderSchedLightToggle(d));
      }
      if (oldPicker) oldPicker.replaceWith(next); else wrap.appendChild(next);

      const selList = ce("div", "sched-lights");
      for (const r of roomOrder) {
        const rid = String(r.id);
        const roomDevs = byRoom.get(rid) || [];
        const selDevs = roomDevs.filter((d) => selectedIds.has(String(d.i)));
        if (!selDevs.length) continue;
        const hdr = ce("div", "sched-actions-room-head");
        const nm = ce("div", "sched-room-name");
        nm.textContent = r.name || "Room";
        hdr.appendChild(nm);
        const allOn = roomDevs.every((d) => selectedIds.has(String(d.i)));
        const allBtn = ce("button", "ghost-btn sched-mini-btn");
        allBtn.type = "button";
        allBtn.textContent = allOn ? "Deselect all" : "Select all";
        allBtn.addEventListener("click", () => {
          hapticTap();
          if (allOn) {
            for (const d of roomDevs) {
              selectedIds.delete(String(d.i));
              schedDraft.action.states = (schedDraft.action.states || []).filter((s) => String(s.id) !== String(d.i));
            }
          } else {
            for (const d of roomDevs) {
              selectedIds.add(String(d.i));
              if (!findState(d.i)) schedDraft.action.states.push({ id: d.i, on: true, level: d.d ? 100 : null, ct: d.ct ? 3000 : null });
            }
          }
          refreshLightAction();
        });
        hdr.appendChild(allBtn);
        selList.appendChild(hdr);
        for (const d of selDevs) selList.appendChild(renderSchedLightRow(d));
      }
      const unroomedSel = unroomed.filter((d) => selectedIds.has(String(d.i)));
      if (unroomedSel.length) {
        const hdr = ce("div", "sched-actions-room-head");
        const nm = ce("div", "sched-room-name");
        nm.textContent = "No room";
        hdr.appendChild(nm);
        selList.appendChild(hdr);
        for (const d of unroomedSel) selList.appendChild(renderSchedLightRow(d));
      }
      schedMountDeviceActionsSection(wrap, oldActions, selList, "Choose on/off and brightness for every selected device below.");
      schedSyncNameField();
    }

    refreshLightAction();
    return wrap;
  }

  const SCHED_TSTAT_MODE_ORDER = ["heat", "cool", "auto", "emergencyheat", "off"];
  const SCHED_TSTAT_DEFAULTS = { F: { heat: 68, cool: 72 }, C: { heat: 20, cool: 24 } };

  // Same rules as thermostatSetpointsForMode / thermostatSettingError in the hub app and lib/scheduler-core.mjs.
  function thermostatSetpointsForMode(mode) {
    const key = normalizeTstatModeKey(mode);
    if (!key) return { heat: true, cool: true };
    return { heat: key === "heat" || key === "emergencyheat" || key === "auto", cool: key === "cool" || key === "auto" };
  }

  function thermostatSettingError(raw, unit) {
    const num = (v) => (v == null || String(v).trim() === "" || !Number.isFinite(Number(v)) ? null : Math.round(Number(v)));
    const mode = String(raw?.mode ?? "").trim();
    const needs = thermostatSetpointsForMode(mode);
    const heat = needs.heat ? num(raw?.heat) : null;
    const cool = needs.cool ? num(raw?.cool) : null;
    if (mode) {
      if (needs.heat && heat == null) return "enter a heat setpoint";
      if (needs.cool && cool == null) return "enter a cool setpoint";
    } else if (heat == null && cool == null && !String(raw?.fanMode ?? "").trim()) {
      return "choose a mode, setpoint, or fan mode";
    }
    if (heat != null && cool != null && heat >= cool) return "heat setpoint must be below cool setpoint";
    const key = String(unit || "").replace(/°/g, "").trim().toUpperCase();
    const range = key === "C" ? { min: 10, max: 32 } : (key === "F" ? { min: 50, max: 90 } : null);
    if (range && heat != null && (heat < range.min || heat > range.max)) return "heat setpoint must be between " + range.min + " and " + range.max;
    if (range && cool != null && (cool < range.min || cool > range.max)) return "cool setpoint must be between " + range.min + " and " + range.max;
    return null;
  }

  function schedTstatList(ids) {
    const want = new Set(schedIdList(ids));
    return thermostats.filter((t) => want.has(String(t.i)));
  }

  /** Every selected thermostat's dial must accept the setpoints. No catalog falls back to °F. */
  function schedTstatRangeError(ac) {
    const selected = schedTstatList(ac?.devices);
    const units = [...new Set((selected.length ? selected : [{ u: "F" }]).map((t) => normalizeTstatUnit(t.u)))];
    for (const unit of units) {
      const err = thermostatSettingError(ac, unit);
      if (err) return err;
    }
    return null;
  }

  function schedTstatUnit(list) {
    return normalizeTstatUnit(list?.[0]?.u);
  }

  function schedTstatMixedUnits(list) {
    return new Set((list || []).map((t) => normalizeTstatUnit(t.u))).size > 1;
  }

  /** Values every selected device accepts, spelled as the first device spells them. */
  function schedTstatShared(list, valuesOf, keyOf) {
    if (!list?.length) return [];
    const [first, ...rest] = list.map(valuesOf);
    return first.filter((v) => rest.every((vals) => vals.some((o) => keyOf(o) === keyOf(v))));
  }

  function schedTstatModeChoices(list) {
    const modes = schedTstatShared(list, supportedModes, normalizeTstatModeKey);
    const rank = (m) => {
      const i = SCHED_TSTAT_MODE_ORDER.indexOf(normalizeTstatModeKey(m));
      return i < 0 ? SCHED_TSTAT_MODE_ORDER.length : i;
    };
    return modes.slice().sort((a, b) => rank(a) - rank(b));
  }

  function schedTstatFanChoices(list) {
    return schedTstatShared(list, supportedFanModes, (v) => String(v).toLowerCase());
  }

  function schedTstatModeLabel(mode) {
    return normalizeTstatModeKey(mode) === "emergencyheat" ? "Emergency heat" : tstatModeDisplayLabel(mode);
  }

  /** Sets the mode and fills any empty setpoint it uses from the first device (or a default). */
  function schedTstatSetMode(ac, list, mode) {
    ac.mode = mode;
    const needs = thermostatSetpointsForMode(mode);
    const unit = schedTstatUnit(list);
    const seed = (sp, fallback) => clampSetpoint(sp != null && Number.isFinite(Number(sp)) ? Number(sp) : fallback, unit);
    if (needs.heat && ac.heat == null) ac.heat = seed(list?.[0]?.hsp, SCHED_TSTAT_DEFAULTS[unit].heat);
    if (needs.cool && ac.cool == null) ac.cool = seed(list?.[0]?.csp, SCHED_TSTAT_DEFAULTS[unit].cool);
  }

  /** Picks a mode every device supports, clears setpoints it doesn't use, and drops a fan mode the devices lack. */
  function schedTstatNormalize(ac, list) {
    if (!list?.length) return;
    const choices = schedTstatModeChoices(list);
    const modeKey = normalizeTstatModeKey(ac.mode);
    if (!modeKey || !choices.some((m) => normalizeTstatModeKey(m) === modeKey)) {
      const current = choices.find((m) => {
        const k = normalizeTstatModeKey(m);
        return k === normalizeTstatModeKey(list[0].tm) && k !== "off" && !tstatAuxMode(k);
      });
      const start = current || choices.find((m) => normalizeTstatModeKey(m) === "heat") || choices[0] || null;
      if (start || modeKey || (ac.heat == null && ac.cool == null)) schedTstatSetMode(ac, list, start);
    }
    const needs = thermostatSetpointsForMode(ac.mode);
    if (!needs.heat) ac.heat = null;
    if (!needs.cool) ac.cool = null;
    if (ac.fanMode && !schedTstatFanChoices(list).some((f) => String(f).toLowerCase() === String(ac.fanMode).toLowerCase())) {
      ac.fanMode = null;
    }
  }

  function renderSchedTstatSetpoint(label, key, unit) {
    const field = ce("div", "sched-field");
    const lbl = ce("label", "sched-field-label");
    lbl.textContent = label + " (" + tstatTempSuffix(unit) + ")";
    field.appendChild(lbl);
    const range = tstatRange(unit);
    const input = ce("input", "sched-input");
    input.type = "number";
    input.min = String(range.min);
    input.max = String(range.max);
    input.step = "1";
    input.value = schedDraft.action[key] == null ? "" : String(schedDraft.action[key]);
    input.addEventListener("input", () => {
      const v = input.value.trim();
      schedDraft.action[key] = v === "" || !Number.isFinite(Number(v)) ? null : Math.round(Number(v));
      schedSyncNameField();
    });
    input.addEventListener("blur", () => {
      const v = input.value.trim();
      if (v === "" || !Number.isFinite(Number(v))) return;
      const clamped = clampSetpoint(Math.round(Number(v)), unit);
      schedDraft.action[key] = clamped;
      input.value = String(clamped);
      schedSyncNameField();
    });
    field.appendChild(input);
    return field;
  }

  function schedTstatStateClass(mode) {
    const key = normalizeTstatModeKey(mode);
    if (key === "heat" || key === "emergencyheat") return "is-theat";
    if (key === "cool") return "is-tcool";
    if (key === "auto") return "is-tauto";
    if (key === "off") return "is-toff";
    if (tstatAuxMode(mode)) return "is-tfan";
    return "";
  }

  function renderSchedThermostatAction() {
    const wrap = ce("div", "sched-action");
    const q = ce("p", "sched-question");
    q.textContent = "Select thermostats and settings";
    wrap.appendChild(q);
    const selected = schedTstatList(schedDraft.action.devices);

    const selectedIds = new Set(schedIdList(schedDraft.action.devices));
    if (thermostats.length) {
      const head = ce("div", "sched-actions-room-head");
      const nm = ce("div", "sched-room-name");
      nm.textContent = "Thermostats";
      head.appendChild(nm);
      const allOn = thermostats.every((t) => selectedIds.has(String(t.i)));
      const allBtn = ce("button", "ghost-btn sched-mini-btn");
      allBtn.type = "button";
      allBtn.textContent = allOn ? "Deselect all" : "Select all";
      allBtn.addEventListener("click", () => {
        hapticTap();
        schedDraft.action.devices = allOn ? [] : thermostats.map((t) => t.i);
        renderSchedulerActive();
      });
      head.appendChild(allBtn);
      wrap.appendChild(head);
    }
    const list = ce("div", "sched-lights");
    for (const t of thermostats) {
      const sel = selectedIds.has(String(t.i));
      const row = ce("div", "sched-light-toggle-row");
      const check = ce("button", "sched-check " + (sel ? "is-on" : ""));
      check.type = "button";
      check.textContent = sel ? "\u2713" : "";
      const toggle = () => {
        hapticTap();
        if (sel) selectedIds.delete(String(t.i));
        else selectedIds.add(String(t.i));
        schedDraft.action.devices = [...selectedIds];
        renderSchedulerActive();
      };
      check.addEventListener("click", toggle);
      schedBindPickRow(row, toggle);
      row.appendChild(check);
      const nm = ce("div", "sched-light-name");
      nm.textContent = t.n || ("Thermostat " + t.i);
      row.appendChild(nm);
      list.appendChild(row);
    }
    wrap.appendChild(list);

    if (!selected.length) {
      const note = ce("p", "sched-empty");
      note.textContent = "No thermostats selected.";
      wrap.appendChild(note);
      return wrap;
    }
    const ac = schedDraft.action;
    const unit = schedTstatUnit(selected);
    const modes = schedTstatModeChoices(selected);
    if (modes.length) {
      const modeField = ce("div", "sched-field");
      const mlbl = ce("label", "sched-field-label");
      mlbl.textContent = "System mode";
      modeField.appendChild(mlbl);
      const seg = ce("div", "sched-segment");
      for (const m of modes) {
        const active = normalizeTstatModeKey(ac.mode) === normalizeTstatModeKey(m);
        const tone = active ? schedTstatStateClass(m) : "";
        const b = ce("button", "sched-seg" + (active ? " is-active" + (tone ? " " + tone : "") : ""));
        b.type = "button";
        b.textContent = schedTstatModeLabel(m);
        b.addEventListener("click", () => {
          schedTstatSetMode(ac, selected, m);
          renderSchedulerActive();
        });
        seg.appendChild(b);
      }
      modeField.appendChild(seg);
      wrap.appendChild(modeField);
    } else {
      const note = ce("p", "sched-empty");
      note.textContent = selected.length > 1
        ? "These thermostats don't share a system mode, so only setpoints will change."
        : "This thermostat doesn't report its system modes, so only setpoints will change.";
      wrap.appendChild(note);
    }

    const needs = thermostatSetpointsForMode(ac.mode);
    if (needs.heat) wrap.appendChild(renderSchedTstatSetpoint("Heat setpoint", "heat", unit));
    if (needs.cool) wrap.appendChild(renderSchedTstatSetpoint("Cool setpoint", "cool", unit));
    if (schedTstatMixedUnits(selected)) {
      const note = ce("p", "sched-empty");
      note.textContent = "These thermostats use different temperature units, but each one gets the same setpoint number. Schedule them separately.";
      wrap.appendChild(note);
    }

    const fanModes = schedTstatFanChoices(selected);
    if (fanModes.length) {
      const fanField = ce("div", "sched-field");
      const flbl = ce("label", "sched-field-label");
      flbl.textContent = "Fan mode";
      fanField.appendChild(flbl);
      const fseg = ce("div", "sched-segment");
      const fanLabels = [...FAN_MODE_OPTS, ...COMFORT_FAN_SPEED_OPTS];
      for (const m of [null, ...fanModes]) {
        const active = m == null ? !ac.fanMode : String(ac.fanMode || "").toLowerCase() === String(m).toLowerCase();
        const b = ce("button", "sched-seg " + (active ? "is-active" : ""));
        b.type = "button";
        b.textContent = m == null ? "No change" : tstatChoiceLabel(fanLabels, m);
        b.addEventListener("click", () => { ac.fanMode = m; renderSchedulerActive(); });
        fseg.appendChild(b);
      }
      fanField.appendChild(fseg);
      wrap.appendChild(fanField);
    }
    return wrap;
  }

  function renderSchedHubModeAction() {
    if (!hubModes.length) return null;
    const wrap = ce("div", "sched-action");
    const q = ce("p", "sched-question");
    q.textContent = "Which hub mode should be set?";
    wrap.appendChild(q);
    const grid = ce("div", "sched-mode-grid");
    for (const m of hubModes) {
      const b = ce("button", "sched-type-card " + (schedDraft.action.mode === m ? "is-active" : ""));
      b.type = "button"; b.textContent = m;
      b.addEventListener("click", () => { schedDraft.action.mode = m; renderSchedulerActive(); });
      grid.appendChild(b);
    }
    wrap.appendChild(grid);
    return wrap;
  }

  function autoSchedName() {
    const fn = globalThis.autoScheduleName;
    if (typeof fn !== "function") return "";
    return fn(schedDraft, { rooms, devices, outlets, thermostats, locks, windowShades, ceilingFans }, {
      clockTime: schedFmtClockTime,
      dateTimeLocal: schedFmtDateTimeLocal,
    });
  }

  function schedLiveName() {
    if (schedNameCustom && (schedDraft?.name || "").trim()) return schedDraft.name;
    return autoSchedName();
  }

  function schedSyncNameField() {
    const nin = document.querySelector(".sched-name-input");
    if (!nin || !schedDraft) return;
    const auto = autoSchedName();
    nin.placeholder = auto;
    if (schedNameCustom) return;
    if (document.activeElement === nin) return;
    nin.value = auto;
  }

  function renderSchedNameField() {
    const nameField = ce("div", "sched-field sched-name-field");
    const nlbl = ce("label", "sched-field-label");
    nlbl.textContent = "Schedule name";
    nameField.appendChild(nlbl);
    const nin = ce("input", "sched-input sched-name-input");
    nin.type = "text";
    nin.value = schedLiveName();
    nin.placeholder = autoSchedName();
    nin.addEventListener("input", () => {
      const auto = autoSchedName();
      const v = nin.value;
      if (!v.trim() || v === auto) {
        schedNameCustom = false;
        schedDraft.name = "";
        nin.placeholder = auto;
      } else {
        schedNameCustom = true;
        schedDraft.name = v;
      }
    });
    nin.addEventListener("blur", () => {
      if (!schedNameCustom) nin.value = autoSchedName();
    });
    nameField.appendChild(nin);
    return nameField;
  }

  async function saveSchedule(e) {
    if (schedSaveInFlight) return;
    if (!validateStep1()) { schedStep = 1; renderSchedulerActive(); return; }
    schedEnsureStateList(schedDraft.action);
    const ac = schedDraft.action;
    if (ac.target === "lights" && (!ac.states || !ac.states.length)) { flash("Select at least one light", true); return; }
    if (ac.target === "outlets" && (!ac.states || !ac.states.length)) { flash("Select at least one outlet", true); return; }
    if (ac.target === "locks" && (!ac.states || !ac.states.length)) { flash("Select at least one lock", true); return; }
    if (ac.target === "blinds" && (!ac.states || !ac.states.length)) { flash("Select at least one blind", true); return; }
    if (ac.target === "fans" && (!ac.states || !ac.states.length)) { flash("Select at least one fan", true); return; }
    if (ac.target === "thermostats") {
      ac.devices = schedIdList(ac.devices);
      if (!ac.devices.length) { flash("Select at least one thermostat", true); return; }
      const tstatErr = thermostatSettingError(ac) || schedTstatRangeError(ac);
      if (tstatErr) { flash(tstatErr.charAt(0).toUpperCase() + tstatErr.slice(1), true); return; }
    }
    if (ac.target === "hubMode" && !ac.mode) { flash("Pick a hub mode", true); return; }
    const payload = {
      id: schedEditingId || undefined,
      name: (schedNameCustom ? (schedDraft.name || "").trim() : "") || autoSchedName(),
      enabled: schedDraft.enabled,
      trigger: schedDraft.trigger,
      onlyInModes: schedDraft.onlyInModes || [],
      action: schedDraft.action
    };
    schedSaveInFlight = true;
    if (e?.currentTarget) e.currentTarget.disabled = true;
    try {
      const res = await schedMutationApi("save", payload);
      applySchedulesResponse(res);
      if (res?.ok) {
        schedDraft = null;
        schedEditingId = null;
        flash("Schedule saved");
      } else flash(res?.error || "Save failed", true);
    } finally {
      schedSaveInFlight = false;
      renderSchedulerActive();
    }
  }

  Object.assign(globalThis.__MLD, { applySchedulesFromData, schedulerHasContent, schedulerResponseEpoch, renderSchedulerView });
  globalThis.__MLD.updateQuickNavVisibility?.();

})();
