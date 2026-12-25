"use strict";
// Preload: pure SVG/data constants and stateless helpers for Modern Dashboard.
// Loaded before app.js so the main IIFE can reference these by bare name.
// Kept in a separate file to stay under the hub's single-file serving limit.

const EXPAND_ALL_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 8 6 6 6-6"/><path d="m6 13 6 6 6-6"/></svg>';
const COLLAPSE_ALL_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 16 6-6 6 6"/><path d="m6 11 6-6 6 6"/></svg>';
const DRAG_HANDLE_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="9" cy="7" r="1.5"/><circle cx="15" cy="7" r="1.5"/><circle cx="9" cy="12" r="1.5"/><circle cx="15" cy="12" r="1.5"/><circle cx="9" cy="17" r="1.5"/><circle cx="15" cy="17" r="1.5"/></svg>';
const MOVE_UP_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 14 6-6 6 6"/></svg>';
const MOVE_DOWN_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 10 6 6 6-6"/></svg>';
const LOCK_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><defs><linearGradient id="qnLock" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffd08a"/><stop offset="1" stop-color="#e0913a"/></linearGradient></defs><path d="M8.5 11.2V7.5a3.5 3.5 0 0 1 7 0v3.7" fill="none" stroke="#c9cedb" stroke-width="2" stroke-linecap="round"/><rect x="5" y="11" width="14" height="9.6" rx="2.6" fill="url(#qnLock)" stroke="#a96a22" stroke-width="0.9"/><circle cx="12" cy="15" r="1.5" fill="#3a2410"/><path d="M12 16.3v2" stroke="#3a2410" stroke-width="1.6" stroke-linecap="round"/></svg>';
// Simple blue lock icons for the lock favorite tile (tinted via currentColor).
// Closed shackle = locked, open shackle = unlocked.
const LOCK_CLOSED_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8.5 11V7.5a3.5 3.5 0 0 1 7 0V11" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><rect x="5" y="11" width="14" height="9" rx="2.4" fill="currentColor"/></svg>';
const LOCK_OPEN_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8.5 11V7.5a3.5 3.5 0 0 1 6.5-1.2" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><rect x="5" y="11" width="14" height="9" rx="2.4" fill="currentColor"/></svg>';
const LIGHTS_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><defs><linearGradient id="qnLights" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe27a"/><stop offset="1" stop-color="#f0a93a"/></linearGradient></defs><path d="M12 2.5a6.5 6.5 0 0 0-3.8 11.8c.7.55 1.2 1.35 1.35 2.3h4.9c.15-.95.65-1.75 1.35-2.3A6.5 6.5 0 0 0 12 2.5z" fill="url(#qnLights)" stroke="#c98a2a" stroke-width="0.8" stroke-linejoin="round"/><path d="M8.8 18.5h6.4M9.8 21h4.4" stroke="#c98a2a" stroke-width="1.4" stroke-linecap="round"/></svg>';
const SCENES_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><defs><linearGradient id="qnScenes" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe27a"/><stop offset="1" stop-color="#f0a93a"/></linearGradient></defs><path d="M12 3l1.3 4.3L17.6 8.6 13.3 9.9 12 14.2l-1.3-4.3L6.4 8.6l4.3-1.3L12 3z" fill="url(#qnScenes)" stroke="#c98a2a" stroke-width="0.6" stroke-linejoin="round"/><path d="M5 15l.8 2.7L8.5 18.5l-2.7.8L5 22l-.8-2.7L1.5 18.5l2.7-.8L5 15z" fill="url(#qnScenes)" stroke="#c98a2a" stroke-width="0.5" stroke-linejoin="round"/><path d="M19 15l.8 2.7L22.5 18.5l-2.7.8L19 22l-.8-2.7L15.5 18.5l2.7-.8L19 15z" fill="url(#qnScenes)" stroke="#c98a2a" stroke-width="0.5" stroke-linejoin="round"/></svg>';
const MUSIC_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><defs><linearGradient id="qnMusic" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#c4b5ff"/><stop offset="1" stop-color="#7b5cff"/></linearGradient></defs><path d="M9.5 17.6V5.4l9-2v12.2" fill="none" stroke="url(#qnMusic)" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/><path d="M9.5 5.4l9-2" stroke="url(#qnMusic)" stroke-width="3" stroke-linecap="round"/><ellipse cx="6.9" cy="17.6" rx="2.7" ry="2.1" fill="url(#qnMusic)" stroke="#5a3df0" stroke-width="0.6" transform="rotate(-22 6.9 17.6)"/><ellipse cx="15.8" cy="15.6" rx="2.4" ry="1.8" fill="url(#qnMusic)" stroke="#5a3df0" stroke-width="0.6" transform="rotate(-22 15.8 15.6)"/></svg>';
const CAMERAS_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><defs><linearGradient id="qnCam" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9fe7ff"/><stop offset="1" stop-color="#2b9bd6"/></linearGradient></defs><rect x="2.5" y="6.5" width="19" height="13" rx="2.8" fill="url(#qnCam)" stroke="#1f7aa8" stroke-width="0.9"/><circle cx="12" cy="13" r="4.2" fill="#0d2230" stroke="#ffffff" stroke-width="0.8" opacity="0.9"/><circle cx="12" cy="13" r="2.1" fill="#1f7aa8"/><path d="M8.5 8.5 10.2 6.5h3.6l1.7 2" fill="none" stroke="#ffffff" stroke-width="0.9" stroke-linejoin="round" opacity="0.75"/></svg>';
const SCHEDULE_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><defs><linearGradient id="qnSched" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7aa2ff"/><stop offset="1" stop-color="#3b6bff"/></linearGradient></defs><rect x="3.5" y="5" width="17" height="15.5" rx="2.6" fill="var(--panel-2)" stroke="url(#qnSched)" stroke-width="1.5"/><path d="M3.5 9.2h17" stroke="url(#qnSched)" stroke-width="1.5"/><path d="M8 3.3v3.4M16 3.3v3.4" stroke="#5b8cff" stroke-width="2" stroke-linecap="round"/><path d="M7 13h3M7 15.5h6M14 13h3" stroke="#9aa4b8" stroke-width="1.5" stroke-linecap="round"/></svg>';
const HUB_MODE_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><defs><radialGradient id="qnSun" cx="42%" cy="38%" r="65%"><stop offset="0" stop-color="#ffe27a"/><stop offset="1" stop-color="#ff9d3c"/></radialGradient></defs><g stroke="#ffb86b" stroke-width="2" stroke-linecap="round"><path d="M12 2.4v2.4M12 19.2v2.4M4.8 4.8l1.7 1.7M17.5 17.5l1.7 1.7M2.4 12h2.4M19.2 12h2.4M4.8 19.2l1.7-1.7M17.5 6.5l1.7-1.7"/></g><circle cx="12" cy="12" r="4.1" fill="url(#qnSun)" stroke="#e0832a" stroke-width="0.8"/></svg>';

// Hub location mode icons for the mode popup (Hubitat API exposes names only, not icons).
const HUB_MODE_DAY_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><defs><radialGradient id="hmDay" cx="42%" cy="38%" r="65%"><stop offset="0" stop-color="#ffe27a"/><stop offset="1" stop-color="#ff9d3c"/></radialGradient></defs><g stroke="#ffb86b" stroke-width="2" stroke-linecap="round"><path d="M12 2.4v2.4M12 19.2v2.4M4.8 4.8l1.7 1.7M17.5 17.5l1.7 1.7M2.4 12h2.4M19.2 12h2.4M4.8 19.2l1.7-1.7M17.5 6.5l1.7-1.7"/></g><circle cx="12" cy="12" r="4.1" fill="url(#hmDay)" stroke="#e0832a" stroke-width="0.8"/></svg>';
const HUB_MODE_EVENING_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><defs><linearGradient id="hmEvening" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff9d5c"/><stop offset="1" stop-color="#e05858"/></linearGradient></defs><path d="M3 17.5h18" stroke="#c96a4a" stroke-width="1.5" stroke-linecap="round"/><path d="M12 14.5a5.5 5.5 0 0 1 0-11 5.5 5.5 0 0 1 0 11Z" fill="url(#hmEvening)" stroke="#c96a4a" stroke-width="0.8"/></svg>';
const HUB_MODE_NIGHT_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><defs><linearGradient id="hmNight" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#c4b5ff"/><stop offset="1" stop-color="#6b5cff"/></linearGradient></defs><path d="M20 14.5A8.5 8.5 0 0 1 9.5 4 8.5 8.5 0 1 0 20 14.5Z" fill="url(#hmNight)" stroke="#5a4de0" stroke-width="0.8"/><circle cx="17" cy="7" r="0.9" fill="#fff" opacity="0.85"/><circle cx="19.5" cy="10.5" r="0.6" fill="#fff" opacity="0.65"/></svg>';
const HUB_MODE_AWAY_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><defs><linearGradient id="hmAway" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#7aa2ff"/><stop offset="1" stop-color="#3b6bff"/></linearGradient></defs><path d="M5 17.5h14l-1.4-4.2H6.4L5 17.5Z" fill="url(#hmAway)" stroke="#2b54e6" stroke-width="0.8" stroke-linejoin="round"/><path d="M7.2 13.3l1.8-5.4h6l1.8 5.4" fill="none" stroke="#2b54e6" stroke-width="1.4" stroke-linejoin="round"/><circle cx="8.5" cy="17.5" r="1.4" fill="var(--panel-2)" stroke="#2b54e6" stroke-width="1.2"/><circle cx="15.5" cy="17.5" r="1.4" fill="var(--panel-2)" stroke="#2b54e6" stroke-width="1.2"/></svg>';
const HUB_MODE_GENERIC_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><defs><linearGradient id="hmGeneric" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffd08a"/><stop offset="1" stop-color="#cf8f3a"/></linearGradient></defs><path d="M4 10.5 12 4l8 6.5V19a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 19V10.5Z" fill="url(#hmGeneric)" stroke="#a96a22" stroke-width="0.8" stroke-linejoin="round"/><path d="M10 20.5v-6h4v6" fill="var(--panel-2)" stroke="#a96a22" stroke-width="0.8" stroke-linejoin="round"/></svg>';

const HUB_MODE_META = {
  day: HUB_MODE_DAY_SVG,
  home: HUB_MODE_DAY_SVG,
  evening: HUB_MODE_EVENING_SVG,
  dusk: HUB_MODE_EVENING_SVG,
  sunset: HUB_MODE_EVENING_SVG,
  night: HUB_MODE_NIGHT_SVG,
  sleep: HUB_MODE_NIGHT_SVG,
  asleep: HUB_MODE_NIGHT_SVG,
  bedtime: HUB_MODE_NIGHT_SVG,
  away: HUB_MODE_AWAY_SVG,
  vacation: HUB_MODE_AWAY_SVG,
  holiday: HUB_MODE_AWAY_SVG,
};

function hubModeMeta(name) {
  const key = String(name || "").trim().toLowerCase();
  return { svg: HUB_MODE_META[key] || HUB_MODE_GENERIC_SVG };
}
const FAVORITES_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2l3.1 6.3 6.9 1-5 4.9 1.2 6.9L12 17.8 5.8 21.1 7 14.2 2 9.3l6.9-1L12 2z"/></svg>';
const FAV_NAV_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><defs><linearGradient id="qnFav" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe27a"/><stop offset="1" stop-color="#f0a93a"/></linearGradient></defs><path d="M12 2.6l2.9 5.9 6.5.95-4.7 4.58 1.1 6.47L12 17.5l-5.8 3.05 1.1-6.47L2.6 9.45l6.5-.95L12 2.6z" fill="url(#qnFav)" stroke="#c98a2a" stroke-width="0.7" stroke-linejoin="round"/><path d="M12 2.6l2.9 5.9 3.1.46" fill="none" stroke="#fff4cc" stroke-width="1" stroke-linecap="round" opacity="0.75"/></svg>';
const SECURITY_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><defs><linearGradient id="qnSec" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7aa2ff"/><stop offset="1" stop-color="#3b6bff"/></linearGradient></defs><path d="M12 2.2l8 3.8v6c0 5-3.5 9.3-8 9.8-4.5-.5-8-4.8-8-9.8V6l8-3.8z" fill="url(#qnSec)" stroke="#2b54e6" stroke-width="0.8" stroke-linejoin="round"/><path d="M8.5 12l2.4 2.4L15.8 9.6" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const BLINDS_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><defs><linearGradient id="qnBlinds" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffd08a"/><stop offset="1" stop-color="#cf8f3a"/></linearGradient></defs><rect x="4" y="4.5" width="16" height="14.8" rx="1.4" fill="url(#qnBlinds)" stroke="#a96a22" stroke-width="0.8"/><path d="M4 8.1h16M4 11.1h16M4 14.1h16" stroke="#9c5f24" stroke-width="0.9" opacity="0.65"/><path d="M12 19.3v1.9" stroke="#c9cedb" stroke-width="1.2" stroke-linecap="round"/><circle cx="12" cy="21.7" r="0.95" fill="#c9cedb"/></svg>';
const FANS_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><defs><linearGradient id="qnFans" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6ee7c5"/><stop offset="1" stop-color="#0d9488"/></linearGradient></defs><g fill="url(#qnFans)" stroke="#0f766e" stroke-width="0.55" stroke-linejoin="round"><ellipse cx="12" cy="6.2" rx="2.6" ry="5.4"/><ellipse cx="12" cy="6.2" rx="2.6" ry="5.4" transform="rotate(120 12 12)"/><ellipse cx="12" cy="6.2" rx="2.6" ry="5.4" transform="rotate(240 12 12)"/></g><circle cx="12" cy="12" r="2.35" fill="#134e4a" stroke="#0f766e" stroke-width="0.6"/><circle cx="12" cy="12" r="0.85" fill="#99f6e4"/></svg>';
const FAN_BTN_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><g class="fan-blades" fill="currentColor" opacity="0.92"><ellipse cx="12" cy="5.8" rx="2.5" ry="5.2"/><ellipse cx="12" cy="5.8" rx="2.5" ry="5.2" transform="rotate(120 12 12)"/><ellipse cx="12" cy="5.8" rx="2.5" ry="5.2" transform="rotate(240 12 12)"/></g><circle cx="12" cy="12" r="2.2" fill="currentColor"/><circle cx="12" cy="12" r="0.8" fill="var(--panel-2, #1a1f2e)"/></svg>';
const SENSORS_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><defs><linearGradient id="qnSensors" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7aa2ff"/><stop offset="1" stop-color="#3b6bff"/></linearGradient></defs><path d="M6 9a9 9 0 0 1 12 0" fill="none" stroke="url(#qnSensors)" stroke-width="2" stroke-linecap="round"/><path d="M9 12.5a4.5 4.5 0 0 1 6 0" fill="none" stroke="url(#qnSensors)" stroke-width="2" stroke-linecap="round"/><circle cx="12" cy="17" r="1.9" fill="url(#qnSensors)" stroke="#2b54e6" stroke-width="0.5"/></svg>';
const TSTAT_NAV_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><defs><linearGradient id="qnTstat" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5fd3b0"/><stop offset="1" stop-color="#2b6bff"/></linearGradient></defs><circle cx="12" cy="12" r="10.5" fill="url(#qnTstat)" stroke="#2b54e6" stroke-width="0.7"/><circle cx="12" cy="12" r="8.8" fill="none" stroke="#ffffff" stroke-width="0.9" opacity="0.7"/><text x="12" y="12.2" font-size="8.4" font-weight="800" fill="#ffffff" stroke="none" text-anchor="middle" dominant-baseline="central" font-family="system-ui, sans-serif">72°</text></svg>';
const CENTRAL_TSTAT_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><defs><linearGradient id="qnCentralTstat" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5fd3b0"/><stop offset="1" stop-color="#2b6bff"/></linearGradient></defs><circle cx="12" cy="12" r="10.5" fill="url(#qnCentralTstat)" stroke="#2b54e6" stroke-width="0.7"/><circle cx="12" cy="12" r="8.8" fill="none" stroke="#ffffff" stroke-width="0.9" opacity="0.7"/><text x="12" y="12.2" font-size="8.4" font-weight="800" fill="#ffffff" stroke="none" text-anchor="middle" dominant-baseline="central" font-family="system-ui, sans-serif">72°</text></svg>';
const CENTRAL_MUSIC_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><defs><linearGradient id="qnCentralMusic" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#c4b5ff"/><stop offset="1" stop-color="#7b5cff"/></linearGradient></defs><path d="M9.5 17.8V6.2l9-2v11.6" fill="none" stroke="url(#qnCentralMusic)" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/><ellipse cx="6.9" cy="17.8" rx="2.6" ry="2" fill="url(#qnCentralMusic)" stroke="#5a3df0" stroke-width="0.5" transform="rotate(-22 6.9 17.8)"/><ellipse cx="15.8" cy="15.8" rx="2.3" ry="1.7" fill="url(#qnCentralMusic)" stroke="#5a3df0" stroke-width="0.5" transform="rotate(-22 15.8 15.8)"/></svg>';
const CENTRAL_BLINDS_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><defs><linearGradient id="qnCentralBlinds" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffd08a"/><stop offset="1" stop-color="#cf8f3a"/></linearGradient></defs><rect x="4" y="4.5" width="16" height="14.8" rx="1.4" fill="url(#qnCentralBlinds)" stroke="#a96a22" stroke-width="0.8"/><path d="M4 8.1h16M4 11.1h16M4 14.1h16" stroke="#9c5f24" stroke-width="0.9" opacity="0.65"/><path d="M12 19.3v1.9" stroke="#c9cedb" stroke-width="1.2" stroke-linecap="round"/><circle cx="12" cy="21.7" r="0.95" fill="#c9cedb"/></svg>';
const CENTRAL_FANS_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><defs><linearGradient id="qnCentralFans" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6ee7c5"/><stop offset="1" stop-color="#0d9488"/></linearGradient></defs><g fill="url(#qnCentralFans)" stroke="#0f766e" stroke-width="0.55" stroke-linejoin="round"><ellipse cx="12" cy="6.2" rx="2.6" ry="5.4"/><ellipse cx="12" cy="6.2" rx="2.6" ry="5.4" transform="rotate(120 12 12)"/><ellipse cx="12" cy="6.2" rx="2.6" ry="5.4" transform="rotate(240 12 12)"/></g><circle cx="12" cy="12" r="2.35" fill="#134e4a" stroke="#0f766e" stroke-width="0.6"/><circle cx="12" cy="12" r="0.85" fill="#99f6e4"/></svg>';

// Sensor type metadata for the Sensors popup. accent = alert/active color.
// Each svg uses currentColor so the card tint applies via CSS color.
const SENSOR_TYPE_META = {
  temp: { label: "Temperature", accent: "#5b9cff", svg: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 13.6V5a2 2 0 1 0-4 0v8.6a4.5 4.5 0 1 0 4 0Z" fill="none" stroke="currentColor" stroke-width="1.8"/><circle cx="12" cy="17" r="2.1" fill="currentColor"/></svg>' },
  motion: { label: "Motion", accent: "#f0a93a", svg: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 18a8 8 0 0 1 16 0" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><circle cx="12" cy="15" r="1.8" fill="currentColor"/></svg>' },
  shock: { label: "Shock", accent: "#f0a93a", svg: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3 5 14h5l-1 7 7-12h-5l1-6z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>' },
  contact: { label: "Contact", accent: "#ff6b4a", svg: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="4" width="7" height="16" rx="1.5" fill="none" stroke="currentColor" stroke-width="1.8"/><rect x="13" y="4" width="7" height="16" rx="1.5" fill="currentColor" opacity="0.25"/><path d="M11 12h2" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>' },
  leak: { label: "Water", accent: "#ff6b4a", svg: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11Z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>' },
  smoke: { label: "Smoke", accent: "#ff6b4a", svg: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 14a4 4 0 0 1 1-7.5A5 5 0 0 1 16 6a4 4 0 0 1 1 8" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><path d="M7 18h2M11 18h2M15 18h2" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>' },
  humidity: { label: "Humidity", accent: "#5b9cff", svg: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11Z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>' },
  illuminance: { label: "Illuminance", accent: "#b58cff", svg: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M18.4 5.6L17 7M7 17l-1.4 1.4" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>' },
  presence: { label: "Presence", accent: "#3fbf7f", svg: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="3.5" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M5 20a7 7 0 0 1 14 0" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>' },
  valve: { label: "Valve", accent: "#4a9eff", svg: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 8h8v3l4 4-4 4v3H8v-3l-4-4 4-4V8Z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M12 8v8" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>' },
  generic: { label: "Sensor", accent: "#9aa4b8", svg: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 12h3l2-5 4 12 2-7h7" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>' },
};

const SENSOR_ALERT_WORDS = { wet: 1, open: 1, active: 1, detected: 1, present: 1 };

const SECONDARY_ATTR_ORDER = ["temperature", "humidity", "illuminance", "pressure", "co2", "carbonmonoxide"];
const SENSOR_EX_MAX = 6;
const SENSOR_ALERT_TYPES = new Set(["smoke", "leak", "contact", "motion", "presence", "shock"]);
const SENSOR_LAST_EVENT_TYPES = new Set(["smoke", "leak", "contact", "motion", "presence", "shock"]);
const SENSOR_TEMP_PROMOTE_TYPES = new Set(["humidity", "illuminance"]);

const SENSOR_CARDWORTHY_EX_ATTRS = new Set(["battery", ...SECONDARY_ATTR_ORDER]);
const SENSOR_SKIP_ATTRS = new Set([
  "lastupdate", "lastevent", "epevent", "devicewatch-devicestatus", "checkinterval", "status", "name",
  "switch", "power", "energy", "rssi", "lqi", "lastactivity", "lastopened", "lastclosed", "datatype", "level", "healthstatus",
  "tamper", "enrollment", "encap", "destinationendpoint", "cluster", "fccdeviceclass", "firmware",
  "hardware", "software", "supportedthermostatmodes", "supportedfanmodes",
]);

function sensorExKeyAllowed(key, sensorType) {
  const k = String(key || "").toLowerCase();
  if (!k) return false;
  if (sensorType === "generic") return !SENSOR_SKIP_ATTRS.has(k);
  return SENSOR_CARDWORTHY_EX_ATTRS.has(k);
}

function filterSensorExForType(ex, sensorType) {
  return (ex || []).filter((e) => e && sensorExKeyAllowed(e.k, sensorType));
}


const SENSOR_EX_KEY_TO_FILTER_TYPE = {
  temperature: "temp",
  humidity: "humidity",
  illuminance: "illuminance",
  motion: "motion",
  contact: "contact",
  water: "leak",
  smoke: "smoke",
  presence: "presence",
  acceleration: "shock",
  shock: "shock",
  vibration: "shock",
};

function sensorCardFilterTypes(dev) {
  const types = new Set();
  const add = (t) => {
    if (t && SENSOR_TYPE_META[t]) types.add(t);
  };
  add(dev.t);
  add(dev._senRef?.t);
  if (dev._tempRef) add("temp");
  for (const e of dev.ex || []) {
    const k = String(e.k || "").toLowerCase();
    add(SENSOR_EX_KEY_TO_FILTER_TYPE[k] || (SENSOR_TYPE_META[k] ? k : null));
  }
  return types;
}

function secondaryAttrRank(k) {
  const n = String(k || "").toLowerCase();
  const idx = SECONDARY_ATTR_ORDER.indexOf(n);
  return idx >= 0 ? idx : SECONDARY_ATTR_ORDER.length;
}

function sortSensorExForDisplay(ex, excludeKeys, sensorType) {
  const skip = new Set([...(excludeKeys || []), "battery"]);
  return (ex || [])
    .filter((e) => e && !skip.has(String(e.k || "").toLowerCase()) && sensorExKeyAllowed(e.k, sensorType))
    .slice()
    .sort((a, b) => {
      const ra = secondaryAttrRank(a.k) - secondaryAttrRank(b.k);
      if (ra !== 0) return ra;
      return String(a.k || "").localeCompare(String(b.k || ""));
    });
}

function sensorExFooterExcludeForType(t) {
  if (t === "temp") return ["temperature"];
  if (t === "humidity") return ["humidity"];
  if (t === "illuminance") return ["illuminance"];
  return [];
}

function mergeSensorExEntries(parts, excludeKeys) {
  const exclude = new Set((excludeKeys || []).map((k) => String(k).toLowerCase()));
  const out = [];
  const seen = new Set();
  for (const list of parts) {
    for (const e of list || []) {
      const k = String(e.k || "").toLowerCase();
      if (!k || exclude.has(k) || seen.has(k)) continue;
      seen.add(k);
      out.push({ k: e.k, v: e.v, u: e.u ?? null });
    }
  }
  return out;
}

function resolveMergedSensorBattery(tempRec, sensorRec, ex) {
  const batEx = (ex || []).find((e) => e.k === "battery");
  const bat = tempRec?.bat ?? sensorRec?.bat ?? (batEx ? batEx.v : null);
  return bat != null && bat !== "" ? bat : null;
}

function tempPrimaryCardFromRec(tempRec) {
  return {
    i: tempRec.i,
    n: tempRec.n,
    r: tempRec.r,
    t: "temp",
    v: tempRec.temp,
    u: tempRec.u,
    a: 0,
    ex: tempRec.ex || [],
    bat: tempRec.bat ?? null,
    _ref: tempRec,
  };
}

function environmentalTempPrimaryCard(tempRec, sensorRec) {
  const exclude = ["temperature"];
  const exParts = [];
  if (sensorRec.v != null && sensorRec.v !== "") {
    exParts.push([{ k: sensorRec.t, v: sensorRec.v, u: sensorRec.u ?? null }]);
  }
  exParts.push(sensorRec.ex || [], tempRec.ex || []);
  const ex = mergeSensorExEntries(exParts, exclude);
  return {
    i: tempRec.i,
    n: tempRec.n || sensorRec.n,
    r: tempRec.r ?? sensorRec.r,
    t: "temp",
    v: tempRec.temp,
    u: tempRec.u,
    a: 0,
    ex,
    bat: resolveMergedSensorBattery(tempRec, sensorRec, ex),
    le: sensorRec.le ?? null,
    _ref: tempRec,
    _senRef: sensorRec,
  };
}

function sensorPrimaryCard(sensorRec, tempRec) {
  const exclude = sensorExFooterExcludeForType(sensorRec.t);
  const exParts = [sensorRec.ex || []];
  if (tempRec) {
    exParts.push([{ k: "temperature", v: tempRec.temp, u: tempRec.u ?? null }]);
    exParts.push(tempRec.ex || []);
  }
  const ex = mergeSensorExEntries(exParts, exclude);
  return {
    i: sensorRec.i,
    n: sensorRec.n || tempRec?.n,
    r: sensorRec.r ?? tempRec?.r,
    t: sensorRec.t,
    v: sensorRec.v,
    a: sensorRec.a,
    ex,
    bat: resolveMergedSensorBattery(tempRec, sensorRec, ex),
    le: sensorRec.le ?? null,
    _ref: sensorRec,
    _tempRef: tempRec || null,
  };
}

function buildMergedSensorCard(tempRec, sensorRec) {
  if (tempRec && sensorRec && SENSOR_TEMP_PROMOTE_TYPES.has(sensorRec.t)) {
    return environmentalTempPrimaryCard(tempRec, sensorRec);
  }
  if (sensorRec) return sensorPrimaryCard(sensorRec, tempRec);
  if (tempRec) return tempPrimaryCardFromRec(tempRec);
  return null;
}

function syncTempSensorFromSensorEntry(tempRec, sensorRec) {
  if (!tempRec || !sensorRec) return;
  const tempEx = (sensorRec.ex || []).find((e) => e.k === "temperature");
  if (tempEx?.v == null || tempEx.v === "") return;
  tempRec.temp = Number(tempEx.v);
}

function sensorTemperatureReading(dev) {
  if (dev?.temp != null && dev.temp !== "") {
    const n = Number(dev.temp);
    if (!isNaN(n)) return { temp: n, u: dev.u ?? null };
  }
  const ex = (dev?.ex || []).find((e) => String(e.k || "").toLowerCase() === "temperature");
  if (ex?.v == null || ex.v === "") return null;
  const n = Number(ex.v);
  if (isNaN(n)) return null;
  return { temp: n, u: ex.u ?? dev.u ?? null };
}

function climateSensorsByRoom(tempSensors, sensors) {
  const map = new Map();
  const dedicatedRooms = new Set();
  const seenIds = new Set();
  for (const s of tempSensors || []) {
    const rid = normalizeRoomId(s.r);
    if (!map.has(rid)) map.set(rid, []);
    map.get(rid).push(s);
    dedicatedRooms.add(rid);
    seenIds.add(Number(s.i));
  }
  for (const s of sensors || []) {
    if (seenIds.has(Number(s.i))) continue;
    if (!sensorTemperatureReading(s)) continue;
    const rid = normalizeRoomId(s.r);
    if (dedicatedRooms.has(rid)) continue;
    if (!map.has(rid)) map.set(rid, []);
    map.get(rid).push(s);
  }
  return map;
}

function sensorTypeLabel(t) {
  return (SENSOR_TYPE_META[t] || SENSOR_TYPE_META.generic).label;
}

const FILTER_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6h16M7 12h10M10 18h4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';

function humanizeAttr(k) {
  const map = { battery: "Battery", temperature: "Temp", humidity: "Humidity", illuminance: "Light", motion: "Motion", contact: "Contact", water: "Water", presence: "Presence", smoke: "Smoke", pressure: "Pressure", co2: "CO₂", carbonmonoxide: "CO" };
  const n = String(k || "").toLowerCase();
  if (map[n]) return map[n];
  return k ? (k.charAt(0).toUpperCase() + k.slice(1)) : "";
}

// Returns { hero, pill, alert } for a sensor device object.
const SENSOR_PRIMARY_ATTRS = {
  motion: new Set(["motion", "motionstatus"]),
  shock: new Set(["acceleration", "shock", "vibration", "moving"]),
  contact: new Set(["contact"]),
  leak: new Set(["water"]),
  presence: new Set(["presence"]),
  humidity: new Set(["humidity", "relativehumidity"]),
  illuminance: new Set(["illuminance"]),
  smoke: new Set(["smoke", "carbonmonoxide"]),
  valve: new Set(["valve"]),
};

function sensorIsPrimaryAttr(t, attrName) {
  const set = SENSOR_PRIMARY_ATTRS[t];
  if (!set) return false;
  return set.has(String(attrName || "").toLowerCase());
}

function normalizeSensorWsValue(t, attr, val) {
  if (val == null) return val;
  const lower = String(val).trim().toLowerCase();
  const attrL = String(attr || "").toLowerCase();
  switch (t) {
    case "motion":
      if (lower === "on" || lower === "true") return "active";
      if (lower === "off" || lower === "false") return "inactive";
      return lower;
    case "shock":
      if (lower === "on" || lower === "true" || lower === "active") return "active";
      if (lower === "off" || lower === "false" || lower === "inactive") return "inactive";
      return lower;
    case "contact":
      if (lower === "on" || lower === "true") return "open";
      if (lower === "off" || lower === "false") return "closed";
      return lower;
    case "leak":
      if (lower === "true" || lower === "wet") return "wet";
      if (lower === "false" || lower === "dry") return "dry";
      return lower;
    case "presence":
      if (lower === "home" || lower === "true") return "present";
      if (lower === "away" || lower === "false" || lower === "not home" || lower === "not present") return "not present";
      return lower;
    case "smoke":
      if (lower === "tested" || lower === "monitored") return "clear";
      if (attrL === "carbonmonoxide" && (lower === "detected" || lower === "co")) return "detected";
      return lower;
    default:
      return val;
  }
}

function sensorAlertFlag(t, v) {
  const s = String(v || "").toLowerCase();
  const alerts = { motion: ["active"], shock: ["active"], contact: ["open"], leak: ["wet"], smoke: ["detected"], presence: ["present"], valve: ["open"] };
  return (alerts[t] || []).includes(s) ? 1 : 0;
}

function applySensorPayload(sen, d) {
  if (d.t != null) sen.t = d.t;
  if (d.v !== undefined) sen.v = d.v;
  if (d.a != null) sen.a = d.a ? 1 : 0;
  if (d.le != null) sen.le = Number(d.le);
  if (Array.isArray(d.ex)) {
    const t = d.t ?? sen.t ?? "generic";
    sen.ex = filterSensorExForType(d.ex, t).map((e) => ({ k: e.k, v: e.v, u: e.u ?? null }));
  }
}

function sensorLastEventFromRef(dev) {
  return dev.le ?? dev._ref?.le ?? dev._senRef?.le ?? null;
}

function parseSensorEventTimeMsClient(raw) {
  if (raw == null) return null;
  const v = String(raw).trim();
  if (!v) return null;
  if (/^\d+$/.test(v)) {
    const n = Number(v);
    if (isNaN(n)) return null;
    return n < 10000000000 ? n * 1000 : n;
  }
  const t = Date.parse(v);
  return isNaN(t) ? null : t;
}

// Java zone ids Hubitat still returns. Browsers want the IANA name.
const HUB_ZONE_ALIASES = {
  "US/Eastern": "America/New_York",
  "US/Central": "America/Chicago",
  "US/Mountain": "America/Denver",
  "US/Pacific": "America/Los_Angeles",
  "US/Alaska": "America/Anchorage",
  "US/Aleutian": "America/Adak",
  "US/Hawaii": "Pacific/Honolulu",
  "US/Arizona": "America/Phoenix",
  "US/East-Indiana": "America/Indiana/Indianapolis",
  "US/Michigan": "America/Detroit",
  "US/Samoa": "Pacific/Pago_Pago",
  EST5EDT: "America/New_York",
  CST6CDT: "America/Chicago",
  MST7MDT: "America/Denver",
  PST8PDT: "America/Los_Angeles",
  "SystemV/EST5EDT": "America/New_York",
  "SystemV/CST6CDT": "America/Chicago",
  "SystemV/MST7MDT": "America/Denver",
  "SystemV/PST8PDT": "America/Los_Angeles",
  "SystemV/AST4ADT": "America/Halifax",
  "SystemV/YST9YDT": "America/Anchorage",
  "SystemV/HST10": "Pacific/Honolulu",
  EST: "America/New_York",
  CST: "America/Chicago",
  MST: "America/Denver",
  PST: "America/Los_Angeles",
  HST: "Pacific/Honolulu",
  AST: "America/Halifax",
  AKST: "America/Anchorage",
};

function usableTimeZone(value) {
  const raw = String(value == null ? "" : value).trim();
  if (!raw) return "";
  const candidates = [];
  if (HUB_ZONE_ALIASES[raw]) candidates.push(HUB_ZONE_ALIASES[raw]);
  candidates.push(raw);
  for (const id of candidates) {
    try {
      const resolved = new Intl.DateTimeFormat("en-US", {
        timeZone: id,
        hour: "2-digit",
        minute: "2-digit",
        hourCycle: "h23",
      }).resolvedOptions().timeZone;
      if (resolved) return resolved;
    } catch (e) {}
  }
  return "";
}

// The hub stays put. Clock displays use its zone, not the phone's UTC offset.
function hubClockZone() {
  try {
    const bridge = globalThis.__MLD && globalThis.__MLD.holidayBridge;
    const tz = typeof bridge === "function" ? bridge().tz : "";
    return usableTimeZone(tz);
  } catch (e) {
    return "";
  }
}

function hubClockInfo() {
  try {
    const bridge = globalThis.__MLD && globalThis.__MLD.holidayBridge;
    if (typeof bridge !== "function") return null;
    const data = bridge() || {};
    const zone = usableTimeZone(data.tz);
    let offsetMin = null;
    if (data.offsetMin != null && data.offsetMin !== "") {
      const n = Number(data.offsetMin);
      if (Number.isFinite(n)) offsetMin = n;
    }
    const now = Number(data.now);
    return { zone, offsetMin, now: Number.isFinite(now) && now > 0 ? now : 0 };
  } catch (e) {
    return null;
  }
}

function zoneOffsetMinAt(zone, ms) {
  if (!zone) return null;
  try {
    const fmt = new Intl.DateTimeFormat("en-US", {
      timeZone: zone,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hourCycle: "h23",
    });
    const bag = {};
    for (const part of fmt.formatToParts(new Date(ms))) {
      if (part.type !== "literal") bag[part.type] = part.value;
    }
    let hour = Number(bag.hour);
    if (hour === 24) hour = 0;
    const stamp = Date.UTC(
      Number(bag.year),
      Number(bag.month) - 1,
      Number(bag.day),
      hour,
      Number(bag.minute),
      Number(bag.second)
    );
    return Math.round((stamp - Math.floor(ms / 1000) * 1000) / 60000);
  } catch (e) {
    return null;
  }
}

// A phone can quietly ignore a time zone and use its own. Compare the zone
// against the offset the hub reported for its current time; only trust the zone
// when they agree, so future dates still follow daylight saving.
let hubZoneCheck = { key: "", ok: false };
function hubZoneHonored(info) {
  if (!info || !info.zone || info.offsetMin == null) return false;
  const key = info.zone + "|" + info.offsetMin + "|" + Math.floor((info.now || 0) / 60000);
  if (hubZoneCheck.key === key) return hubZoneCheck.ok;
  const at = info.now || Date.now();
  const got = zoneOffsetMinAt(info.zone, at);
  const ok = got != null && Math.abs(got - info.offsetMin) <= 1;
  hubZoneCheck = { key, ok };
  return ok;
}

const HUB_WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const HUB_MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

// Fallback for a phone that ignores the time zone: shift the instant by the
// offset the hub reported, then read the parts as if they were UTC.
function offsetWallBag(ms, offsetMin, withSeconds) {
  const n = Number(ms);
  if (!Number.isFinite(n) || !Number.isFinite(offsetMin)) return null;
  const d = new Date(n + offsetMin * 60000);
  const bag = {
    year: String(d.getUTCFullYear()),
    month: HUB_MONTHS[d.getUTCMonth()],
    day: String(d.getUTCDate()),
    weekday: HUB_WEEKDAYS[d.getUTCDay()],
    hour: String(d.getUTCHours()).padStart(2, "0"),
    minute: String(d.getUTCMinutes()).padStart(2, "0"),
    hour24: d.getUTCHours(),
    fromOffset: true,
  };
  if (withSeconds) bag.second = String(d.getUTCSeconds()).padStart(2, "0");
  return bag;
}

const hubWallFormatters = new Map();

function hubWallFormatter(zone, withSeconds) {
  const key = (zone || "") + (withSeconds ? "|s" : "");
  let fmt = hubWallFormatters.get(key);
  if (fmt) return fmt;
  const options = {
    year: "numeric",
    weekday: "short",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
    dayPeriod: "short",
  };
  if (withSeconds) options.second = "2-digit";
  if (zone) options.timeZone = zone;
  fmt = new Intl.DateTimeFormat("en-US", options);
  hubWallFormatters.set(key, fmt);
  return fmt;
}
function hubHour24(bag) {
  let hour = Number(bag.hour);
  if (!Number.isFinite(hour)) return null;
  if (hour === 24) hour = 0;
  const period = String(bag.dayPeriod || "");
  if (period) {
    const pm = /^p/i.test(period);
    if (pm && hour < 12) hour += 12;
    if (!pm && hour === 12) hour = 0;
  }
  return hour;
}

function hubWallBag(ms, zone, withSeconds) {
  const n = Number(ms);
  if (!Number.isFinite(n)) return null;
  const info = hubClockInfo();
  let resolved = zone || "";
  if (info && info.zone) {
    if (!resolved) resolved = info.zone;
    else if (resolved === info.zone && !hubZoneHonored(info) && info.offsetMin != null) {
      const shifted = offsetWallBag(n, info.offsetMin, withSeconds);
      if (shifted) return shifted;
    }
  }
  if (!resolved && info && info.offsetMin != null) {
    const shifted = offsetWallBag(n, info.offsetMin, withSeconds);
    if (shifted) return shifted;
  }
  let parts;
  try {
    parts = hubWallFormatter(resolved, withSeconds).formatToParts(new Date(n));
  } catch (e) {
    return null;
  }
  const bag = {};
  for (const part of parts) if (part.type !== "literal") bag[part.type] = part.value;
  const hour = hubHour24(bag);
  if (hour == null) return null;
  bag.hour24 = hour;
  return bag;
}

// 12-hour text is built here. Asking the browser for a 12-hour clock makes some
// phones ignore the hub time zone and show their own hour.
function formatHubWall(ms, zone, opts) {
  const bag = hubWallBag(ms, zone, !!(opts && opts.seconds));
  if (!bag) return "";
  const minute = bag.minute || "00";
  const second = opts && opts.seconds && bag.second ? ":" + bag.second : "";
  let time;
  if (opts && opts.hour24) time = String(bag.hour24).padStart(2, "0") + ":" + minute + second;
  else time = (bag.hour24 % 12 || 12) + ":" + minute + second + " " + (bag.hour24 >= 12 ? "PM" : "AM");
  const bits = [];
  if (opts && opts.weekday && bag.weekday) bits.push(bag.weekday);
  if (opts && opts.month && bag.month) bits.push(bag.month + " " + bag.day);
  if (!bits.length) return time;
  return bits.join(", ") + ", " + time;
}

function formatHubDate(ms, zone) {
  const bag = hubWallBag(ms, zone, false);
  if (!bag || !bag.month) return "";
  return bag.month + " " + bag.day;
}

function formatHubDay(ms, zone) {
  const bag = hubWallBag(ms, zone, false);
  if (!bag || !bag.month) return "";
  return (bag.weekday ? bag.weekday + ", " : "") + bag.month + " " + bag.day;
}

function browserHour24() {
  try {
    return new Intl.DateTimeFormat(undefined, { hour: "numeric" }).resolvedOptions().hour12 === false;
  } catch (e) {
    return false;
  }
}

function formatHubHm(hm, hour24) {
  const match = /^(\d{1,2}):(\d{2})$/.exec(String(hm || "").trim());
  if (!match) return "";
  const hh = Number(match[1]);
  if (hh > 23) return "";
  const minute = match[2];
  if (hour24) return String(hh).padStart(2, "0") + ":" + minute;
  return (hh % 12 || 12) + ":" + minute + " " + (hh >= 12 ? "PM" : "AM");
}

function formatSensorLastEvent(ms) {
  const n = Number(ms);
  if (ms == null || isNaN(n)) return "";
  const now = Date.now();
  const diff = now - n;
  if (diff < 45000) return "Just now";
  if (diff < 3600000) {
    const mins = Math.max(1, Math.floor(diff / 60000));
    return mins + " min ago";
  }
  if (diff < 86400000) {
    const hrs = Math.max(1, Math.floor(diff / 3600000));
    return hrs + " hr ago";
  }
  const zone = hubClockZone();
  const sameDay = hubDayKey(n, zone) === hubDayKey(now, zone);
  return formatHubWall(n, zone, sameDay ? { hour24: browserHour24() } : { month: true, hour24: browserHour24() });
}

function hubDayKey(ms, zone) {
  const bag = hubWallBag(ms, zone, false);
  if (!bag || !bag.day) return "";
  const month = String(HUB_MONTHS.indexOf(String(bag.month)) + 1).padStart(2, "0");
  return bag.year + "-" + month + "-" + String(bag.day).padStart(2, "0");
}

function sensorLastEventLine(dev) {
  if (!SENSOR_LAST_EVENT_TYPES.has(dev.t)) return "";
  const txt = formatSensorLastEvent(sensorLastEventFromRef(dev));
  return txt ? "Last activity · " + txt : "";
}

function sensorCardFootText(dev, exFooterFn) {
  const parts = [];
  const last = sensorLastEventLine(dev);
  if (last) parts.push(last);
  const ex = exFooterFn(dev);
  if (ex) parts.push(ex);
  return parts.join(" · ");
}

function applyTempSensorPayload(s, d) {
  if (d.temp != null) s.temp = d.temp;
  if (d.bat != null) s.bat = d.bat;
  if (Array.isArray(d.ex)) {
    s.ex = filterSensorExForType(d.ex, "temp").map((e) => ({ k: e.k, v: e.v, u: e.u ?? null }));
  }
}

function applyTempSensorWsAttr(s, attrName, val, unit) {
  const nm = String(attrName || "").toLowerCase();
  if (nm === "temperature") {
    const n = Number(val);
    if (!isNaN(n)) s.temp = Math.round(n);
    return true;
  }
  const key = nm === "relativehumidity" ? "humidity" : nm;
  if (key === "battery") {
    const n = Number(val);
    if (!isNaN(n)) s.bat = Math.round(n);
  }
  if (!sensorExKeyAllowed(key, "temp")) return false;
  const ex = s.ex || (s.ex = []);
  let entry = ex.find((e) => e.k === key);
  const stored = key === "battery" && !isNaN(Number(val)) ? Math.round(Number(val)) : val;
  if (entry) {
    entry.v = stored;
    if (unit) entry.u = unit;
    return true;
  }
  if (ex.length >= SENSOR_EX_MAX) return false;
  ex.push({ k: key, v: stored, u: unit || null });
  return true;
}

function applySensorWsAttr(sen, attrName, val, unit) {
  const nm = String(attrName || "").toLowerCase();
  const key = nm === "relativehumidity" ? "humidity" : nm;
  const t = sen.t || "generic";
  const lastEventAttrs = new Set(["lastactivity", "lastevent", "lastopened", "lastclosed"]);
  if (lastEventAttrs.has(key) && SENSOR_LAST_EVENT_TYPES.has(t)) {
    const ms = parseSensorEventTimeMsClient(val);
    if (ms != null) {
      sen.le = ms;
      return true;
    }
    return false;
  }
  if (sensorExKeyAllowed(key, t) && (t === "generic" || !sensorIsPrimaryAttr(t, key))) {
    const ex = sen.ex || (sen.ex = []);
    let entry = ex.find((e) => e.k === key);
    if (entry) {
      entry.v = val;
      if (unit) entry.u = unit;
      return true;
    }
    if (ex.length < SENSOR_EX_MAX) {
      ex.push({ k: key, v: val, u: unit || null });
      return true;
    }
    return false;
  }
  if (sensorIsPrimaryAttr(t, key) || t === "generic") {
    sen.v = t === "generic" ? val : normalizeSensorWsValue(t, key, val);
    sen.a = sensorAlertFlag(t, sen.v);
    if (SENSOR_LAST_EVENT_TYPES.has(t)) sen.le = Date.now();
    return true;
  }
  return false;
}

function sensorDisplay(dev) {
  const t = dev.t || "generic";
  const v = dev.v;
  switch (t) {
    case "motion": return v === "active" ? { hero: "Motion", pill: "Motion", alert: true } : { hero: "Clear", pill: "Clear", alert: false };
    case "shock": return v === "active" ? { hero: "Shock", pill: "Shock", alert: true } : { hero: "Clear", pill: "Clear", alert: false };
    case "contact": return v === "open" ? { hero: "Open", pill: "Open", alert: true } : { hero: "Closed", pill: "Closed", alert: false };
    case "leak": return v === "wet" ? { hero: "Wet", pill: "Wet", alert: true } : { hero: "Dry", pill: "Dry", alert: false };
    case "smoke": {
      const s = String(v || "").toLowerCase();
      if (s === "detected" || s === "co" || s === "carbonmonoxide") return { hero: "Detected", pill: (s === "co" || s === "carbonmonoxide") ? "CO" : "Detected", alert: true };
      return { hero: "Clear", pill: "Clear", alert: false };
    }
    case "presence": {
      const s = String(v || "").toLowerCase();
      const home = s === "present" || s === "home" || s === "true";
      return home ? { hero: "Present", pill: "Present", alert: true } : { hero: "Away", pill: "Away", alert: false };
    }
    case "humidity": { const n = Math.round(Number(v)); return { hero: isNaN(n) ? "—" : (n + "%"), pill: "Humidity", alert: false }; }
    case "illuminance": { const n = Math.round(Number(v)); return { hero: isNaN(n) ? "—" : (n + " lx"), pill: "Light", alert: false }; }
    case "valve": {
      const s = String(v || "").toLowerCase();
      if (s === "opening") return { hero: "Opening…", pill: "Opening", alert: false };
      if (s === "closing") return { hero: "Closing…", pill: "Closing", alert: false };
      if (s === "open") return { hero: "Open", pill: "Open", alert: true };
      return { hero: "Closed", pill: "Closed", alert: false };
    }
    case "temp": return { hero: "—", pill: "Temp", alert: false }; // temp hero computed in app.js via formatRoomTemp
    default: return { hero: (v != null && v !== "") ? String(v) : dev.n, pill: "", alert: !!(v && SENSOR_ALERT_WORDS[String(v).toLowerCase()]) };
  }
}

const TSTAT_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 13.6V5a2 2 0 1 0-4 0v8.6a4.5 4.5 0 1 0 4 0Z"/><path d="M12 9v5"/><circle cx="12" cy="17" r="2.1"/></svg>';
const LOCK_BTN_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8.5 11V7.5a3.5 3.5 0 0 1 7 0V11" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><rect x="5" y="11" width="14" height="9" rx="2" fill="none" stroke="currentColor" stroke-width="2"/></svg>';
const UNLOCK_BTN_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8.5 11V7.5a3.5 3.5 0 0 1 6.5-1.2" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><rect x="5" y="11" width="14" height="9" rx="2" fill="none" stroke="currentColor" stroke-width="2"/></svg>';
const SHADE_OPEN_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 16l6-6 6 6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/><path d="M4 6h16M4 9.5h16M4 13h16" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" opacity="0.55"/></svg>';
const SHADE_CLOSE_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 10l6 6 6-6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/><path d="M4 6h16M4 9.5h16M4 13h16" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" opacity="0.55"/></svg>';
const SHADE_STOP_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="7" y="7" width="10" height="10" rx="2" fill="currentColor"/></svg>';
const MUSIC_PREV_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M18 6v12L9 12l9-6z" fill="currentColor"/><rect x="6" y="6" width="2.2" height="12" rx="1" fill="currentColor"/></svg>';
const MUSIC_NEXT_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6v12l9-6-9-6z" fill="currentColor"/><rect x="15.8" y="6" width="2.2" height="12" rx="1" fill="currentColor"/></svg>';
const MUSIC_PLAY_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l11-6.5-11-6.5z" fill="currentColor"/></svg>';
const MUSIC_PAUSE_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="7" y="5.5" width="3.4" height="13" rx="1.4" fill="currentColor"/><rect x="13.6" y="5.5" width="3.4" height="13" rx="1.4" fill="currentColor"/></svg>';
const MUSIC_STOP_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="6.5" y="6.5" width="11" height="11" rx="2" fill="currentColor"/></svg>';
const MUSIC_ART_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><defs><linearGradient id="mlMusicArt" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#c4b5ff"/><stop offset="1" stop-color="#7b5cff"/></linearGradient></defs><path d="M9.5 17.6V5.4l9-2v12.2" fill="none" stroke="url(#mlMusicArt)" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/><ellipse cx="6.9" cy="17.6" rx="2.7" ry="2.1" fill="url(#mlMusicArt)" stroke="#5a3df0" stroke-width="0.6" transform="rotate(-22 6.9 17.6)"/><ellipse cx="15.8" cy="15.6" rx="2.4" ry="1.8" fill="url(#mlMusicArt)" stroke="#5a3df0" stroke-width="0.6" transform="rotate(-22 15.8 15.6)"/></svg>';

const OUTLET_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><defs><linearGradient id="qnOutlet" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9fe7ff"/><stop offset="1" stop-color="#2b9bd6"/></linearGradient></defs><rect x="3.8" y="2.7" width="16.4" height="18.6" rx="3.4" fill="url(#qnOutlet)" stroke="#1f7aa8" stroke-width="0.9"/><rect x="3.8" y="2.7" width="16.4" height="18.6" rx="3.4" fill="none" stroke="#ffffff" stroke-width="0.5" opacity="0.45"/><circle cx="12" cy="5.4" r="0.55" fill="#1f7aa8" opacity="0.55"/><rect x="8.1" y="8" width="1.7" height="5.4" rx="0.85" fill="#ffffff"/><rect x="14.2" y="8" width="1.7" height="5.4" rx="0.85" fill="#ffffff"/><circle cx="12" cy="17.1" r="1.55" fill="#ffffff"/></svg>';

const SYNAGOGUE_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true" overflow="visible"><defs><linearGradient id="qnSyn" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9eb6ff"/><stop offset="1" stop-color="#3b6bff"/></linearGradient><linearGradient id="qnSynGold" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe27a"/><stop offset="1" stop-color="#e0913a"/></linearGradient></defs><path fill="url(#qnSynGold)" stroke="#c98a2a" stroke-width="0.4" stroke-linejoin="round" fill-rule="evenodd" d="M12 .65 15.2 6.2H8.8ZM12 7.45 8.8 1.9h6.4Z"/><path d="M4.2 21.5V12.1L12 8.4l7.8 3.7v9.4H4.2z" fill="url(#qnSyn)" stroke="#2b54e6" stroke-width="0.7" stroke-linejoin="round"/><path d="M10.05 21.5v-3.7a1.95 1.95 0 0 1 3.9 0v3.7z" fill="#10224a" stroke="#d6e2ff" stroke-width="0.35"/></svg>';
const QUICK_NAV = [
  { id: "quick-locks", popup: "locks", title: "Locks", svg: LOCK_SVG },
  { id: "quick-scenes", popup: "scenes", title: "Scenes", svg: SCENES_SVG },
  { id: "quick-hub-mode", popup: "hub-mode", title: "Hub mode", svg: HUB_MODE_SVG },
  { id: "quick-security", popup: "security", title: "Security", svg: SECURITY_SVG },
  { id: "quick-blinds", popup: "blinds", title: "Blinds", svg: BLINDS_SVG },
  { id: "quick-fans", popup: "fans", title: "Fans", svg: FANS_SVG },
  { id: "quick-outlets", popup: "outlets", title: "Outlets", svg: OUTLET_SVG },
  { id: "quick-scheduling", popup: "scheduling", title: "Scheduling", svg: SCHEDULE_SVG },
  { id: "quick-synagogue", popup: "synagogue", title: "Synagogue", svg: SYNAGOGUE_SVG },
  { id: "quick-sensors", popup: "sensors", title: "Sensors", svg: SENSORS_SVG },
  { id: "quick-thermostats", popup: "thermostats", title: "Thermostats", svg: TSTAT_NAV_SVG },
  { id: "quick-music", popup: "music", title: "Music", svg: MUSIC_SVG },
  { id: "quick-cameras", popup: "cameras", title: "Cameras", svg: CAMERAS_SVG },
  { id: "quick-favorites", popup: "favorites", title: "Favorites", svg: FAV_NAV_SVG },
];

const CT_K_MIN = 2500;
const CT_K_MAX = 6000;
const CT_K_DEFAULT = 3000;
const CT_PRESETS = [2700, 3000, 3500, 4000, 4500, 5000, 5500, 6000];
const LEVEL_PRESETS = [25, 50, 75, 100, 1, 5];
const LEVEL_OPTIMISTIC_MS = 4000;
const LOCK_OPTIMISTIC_MS = 7000;
// Residential openers are typically ~8–20s travel; hold Opening…/Closing… through that.
const GARAGE_OPTIMISTIC_MS = 15000;

const RGB_PRESETS = [
  { label: "Red", h: 0, s: 100 },
  { label: "Orange", h: 8, s: 100 },
  { label: "Yellow", h: 17, s: 100 },
  { label: "Green", h: 33, s: 100 },
  { label: "Cyan", h: 50, s: 100 },
  { label: "Blue", h: 67, s: 100 },
  { label: "Purple", h: 83, s: 100 },
  { label: "White", h: 0, s: 0 },
];
const RGB_WHEEL_SIZE = 280;

const TSTAT_ANGLE_MIN = -135;     // dial start (bottom-left)
const TSTAT_ANGLE_MAX = 135;      // dial end (bottom-right) -> 270° sweep
const TSTAT_RANGES = { F: { min: 50, max: 90 }, C: { min: 10, max: 32 } };
const TSTAT_DIAL_SIZE = 280;
const TSTAT_DIAL_R = 122;

const TSTAT_DEFAULT_MODES = ["auto", "heat", "cool", "off"];
const FAN_MODE_OPTS = [
  { key: "auto", label: "Auto", aria: "Fan runs automatically" },
  { key: "circulate", label: "Circulate", aria: "Fan circulates air" },
  { key: "on", label: "On", aria: "Fan always on" },
];
const FAN_SPEED_OPTS = [
  { key: "low", label: "Low", aria: "Fan speed low" },
  { key: "medium", label: "Med", aria: "Fan speed medium" },
  { key: "high", label: "High", aria: "Fan speed high" },
];
const STANDARD_FAN_MODE_KEYS = ["auto", "on", "circulate"];
const COMFORT_FAN_SPEED_OPTS = [
  { key: "auto", label: "Auto", aria: "Fan speed auto" },
  { key: "quiet", label: "Quiet", aria: "Fan speed quiet" },
  { key: "low", label: "Low", aria: "Fan speed low" },
  { key: "medium", label: "Medium", aria: "Fan speed medium" },
  { key: "high", label: "High", aria: "Fan speed high" },
  { key: "powerful", label: "Powerful", aria: "Fan speed powerful" },
];
const VANE_POSITION_OPTS = [
  { key: "auto", label: "Auto", aria: "Vane auto" },
  { key: "swing", label: "Swing", aria: "Vane swing" },
  { key: "lowest", label: "Lowest", aria: "Vane lowest" },
  { key: "low", label: "Low", aria: "Vane low" },
  { key: "middle", label: "Middle", aria: "Vane middle" },
  { key: "high", label: "High", aria: "Vane high" },
  { key: "highest", label: "Highest", aria: "Vane highest" },
];
const CEILING_FAN_SPEED_ORDER = ["low", "medium-low", "medium", "medium-high", "high"];
const CEILING_FAN_SPEED_LABELS = {
  off: "Off",
  on: "On",
  auto: "Auto",
  low: "Low",
  "medium-low": "Med-Low",
  medium: "Medium",
  "medium-high": "Med-High",
  high: "High",
};
const TSTAT_MODE_DEFS = [
  { key: "auto", label: "Auto", cmd: "modeAuto" },
  { key: "heat", label: "Heat", cmd: "modeHeat" },
  { key: "cool", label: "Cool", cmd: "modeCool" },
];

const HSM_SHIELD = '<path d="M12 3 5 6v5c0 4.4 3 8.5 7 9.8 4-1.3 7-5.4 7-9.8V6l-7-3Z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>';
const HSM_DISARM_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true">' + HSM_SHIELD + '<path d="m6 6.4 12 11.2" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
const HSM_ARM_AWAY_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true">' + HSM_SHIELD + '<path d="M9.5 12.6v-1.5a2.5 2.5 0 0 1 5 0v1.5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><rect x="8.6" y="12.6" width="6.8" height="5" rx="1.1" fill="none" stroke="currentColor" stroke-width="1.8"/></svg>';
const HSM_ARM_HOME_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true">' + HSM_SHIELD + '<path d="M8.8 16.6v-3.1l3.2-2.4 3.2 2.4v3.1" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M11 16.6v-1.5h2v1.5" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/></svg>';
const HSM_ARM_NIGHT_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true">' + HSM_SHIELD + '<path d="M15.6 10.8a3.6 3.6 0 1 1-3.5-3.5 2.9 2.9 0 0 0 3.5 3.5Z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>';
const HSM_ARM_MONITORING_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true">' + HSM_SHIELD + '<path d="M12 9.3s3 3.3 3 5.3a3 3 0 0 1-6 0c0-2 3-5.3 3-5.3Z" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/></svg>';
const HSM_DISARM_ALL_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true">' + HSM_SHIELD + '<path d="m6.5 7 11 10M17.5 7 6.5 17" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
const HSM_ARM_RULES_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M4 12h10M4 17h7" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><circle cx="17" cy="12" r="2" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="14" cy="17" r="2" fill="none" stroke="currentColor" stroke-width="2"/></svg>';
const HSM_DISARM_RULES_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M4 12h10M4 17h7" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><circle cx="17" cy="12" r="2" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="14" cy="17" r="2" fill="none" stroke="currentColor" stroke-width="2"/><path d="m7 5 10 14" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
const HSM_CANCEL_ALERT_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4a5 5 0 0 1 5 5v2.5l1.5 2.5H5.5L7 11.5V9a5 5 0 0 1 5-5Z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M10 19a2 2 0 0 0 4 0" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><path d="m8 8 8 8" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';

const HSM_INTRUSION_MODES = [
  { cmd: "disarm", label: "Disarm", status: "disarmed", svg: HSM_DISARM_SVG },
  { cmd: "armAway", label: "Arm Away", status: "armedAway", svg: HSM_ARM_AWAY_SVG },
  { cmd: "armHome", label: "Arm Home", status: "armedHome", svg: HSM_ARM_HOME_SVG },
  { cmd: "armNight", label: "Arm Night", status: "armedNight", svg: HSM_ARM_NIGHT_SVG },
];

const HSM_MONITORING_MODES = [
  { cmd: "armAll", label: "Arm Monitoring", status: "disarmed", svg: HSM_ARM_MONITORING_SVG },
  { cmd: "disarmAll", label: "Disarm All", status: "allDisarmed", svg: HSM_DISARM_ALL_SVG },
];

const HSM_RULE_MODES = [
  { cmd: "armRules", label: "Arm Custom Rules", svg: HSM_ARM_RULES_SVG },
  { cmd: "disarmRules", label: "Disarm Custom Rules", svg: HSM_DISARM_RULES_SVG },
];

const HSM_MODES = HSM_INTRUSION_MODES;

function hsmStatusLabel(status) {
  const s = String(status || "").toLowerCase();
  if (s === "alldisarmed") return "All Disarmed";
  if (!s || s === "disarmed") return "Intrusion Disarmed";
  if (s === "armedaway" || s === "armingaway") return "Armed Away";
  if (s === "armedhome" || s === "arminghome") return "Armed Home";
  if (s === "armednight" || s === "armingnight") return "Armed Night";
  return status || "Unknown";
}

function hsmModeIsActive(status, modeDef) {
  const s = String(status || "").toLowerCase();
  if (modeDef.cmd === "disarm") {
    return s === "disarmed";
  }
  if (modeDef.cmd === "disarmAll") {
    return s === "alldisarmed";
  }
  if (modeDef.cmd === "armAll") {
    return s !== "alldisarmed";
  }
  if (!modeDef.status) return false;
  const armed = modeDef.status.toLowerCase();
  const arming = ("arming" + modeDef.cmd.slice(3)).toLowerCase();
  return s === armed || s === arming;
}

function hsmIntrusionArmed(status) {
  const s = String(status || "").toLowerCase();
  return s.startsWith("armed") || s.startsWith("arming");
}

function hsmStatusTone(status, alert) {
  if (hsmHasActiveAlert(alert)) return "alert";
  const s = String(status || "").toLowerCase();
  if (s === "alldisarmed") return "all-safe";
  if (s.startsWith("arming")) return "arming";
  if (s.startsWith("armed")) return "armed";
  return "safe";
}

function hsmIntrusionTone(status) {
  const s = String(status || "").toLowerCase();
  if (s === "alldisarmed") return "all-safe";
  if (s.startsWith("arming")) return "arming";
  if (s.startsWith("armed")) return "armed";
  return "safe";
}

function hsmMonitoringTone(status) {
  return hsmMonitoringArmed(status) ? "mon-armed" : "mon-disarmed";
}

function hsmModeActiveClass(modeDef, status) {
  if (!hsmModeIsActive(status, modeDef)) return "";
  const s = String(status || "").toLowerCase();
  const cmd = modeDef.cmd;
  if (cmd === "disarm") return "hsm-active-disarm";
  if (cmd === "disarmAll") return "hsm-active-disarm-all";
  if (cmd === "armAll") return "hsm-active-mon-armed";
  if (s.startsWith("arming") && (cmd === "armAway" || cmd === "armHome" || cmd === "armNight")) {
    return "hsm-active-arming";
  }
  if (cmd === "armAway") return "hsm-active-away";
  if (cmd === "armHome") return "hsm-active-home";
  if (cmd === "armNight") return "hsm-active-night";
  return "";
}

function hsmMonitoringArmed(status) {
  return String(status || "").toLowerCase() !== "alldisarmed";
}

function hsmMonitoringLabel(status) {
  return hsmMonitoringArmed(status)
    ? "Water, smoke & leak monitoring armed"
    : "Environmental monitoring disarmed";
}

function hsmHasActiveAlert(alert) {
  const a = String(alert || "").toLowerCase();
  return !!a && a !== "none" && a !== "cancel";
}

function hsmAlertLabel(alert, desc) {
  const a = String(alert || "").toLowerCase();
  if (!a || a === "none" || a === "cancel") return "";
  if (a === "water") return "Water leak detected";
  if (a === "smoke") return "Smoke / CO detected";
  if (a === "rule") return desc ? ("Custom rule: " + desc) : "Custom rule alert";
  if (a === "intrusion" || a === "intrusion-away") return "Intrusion — Away";
  if (a === "intrusion-home") return "Intrusion — Home";
  if (a === "intrusion-night") return "Intrusion — Night";
  if (a.includes("water") || a.includes("leak")) return "Water leak detected";
  if (a.includes("smoke") || a.includes("co")) return "Smoke / CO detected";
  return alert;
}

function kelvinSwatchColor(k) {
  const pct = (k - CT_K_MIN) / (CT_K_MAX - CT_K_MIN);
  const r = Math.round(255 + (168 - 255) * pct);
  const g = Math.round(154 + (212 - 154) * pct);
  const b = Math.round(60 + (255 - 60) * pct);
  return "rgb(" + r + "," + g + "," + b + ")";
}

function formatFootText(dev, isDim) {
  const parts = [];
  if (isDim) parts.push(dev.l == null ? "—" : dev.l + "%");
  if (dev.ct && dev.k != null) parts.push(dev.k + "K");
  return parts.join(" · ");
}

function hsToRgb(h, s) {
  const H = (h / 100) * 360;
  const S = s / 100;
  const V = 1;
  const C = V * S;
  const X = C * (1 - Math.abs((H / 60) % 2 - 1));
  const m = V - C;
  let rp = 0, gp = 0, bp = 0;
  if (H < 60) { rp = C; gp = X; }
  else if (H < 120) { rp = X; gp = C; }
  else if (H < 180) { gp = C; bp = X; }
  else if (H < 240) { gp = X; bp = C; }
  else if (H < 300) { rp = X; bp = C; }
  else { rp = C; bp = X; }
  return [Math.round((rp + m) * 255), Math.round((gp + m) * 255), Math.round((bp + m) * 255)];
}

function hsToHex(h, s) {
  const [r, g, b] = hsToRgb(h, s);
  return "#" + [r, g, b].map(x => x.toString(16).padStart(2, "0")).join("");
}

function posToHs(cx, cy, x, y, radius) {
  const dx = x - cx;
  const dy = y - cy;
  let dist = Math.sqrt(dx * dx + dy * dy);
  if (dist > radius) dist = radius;
  let angle = Math.atan2(dx, -dy);
  if (angle < 0) angle += Math.PI * 2;
  const h = Math.round((angle / (Math.PI * 2)) * 100) % 100;
  const sat = Math.round((dist / radius) * 100);
  return { h, s: sat };
}

function stripListToken(s) {
  let t = String(s ?? "").trim();
  if ((t.startsWith('"') && t.endsWith('"')) || (t.startsWith("'") && t.endsWith("'"))) {
    t = t.slice(1, -1).trim();
  }
  return t.toLowerCase();
}

function parseList(csv) {
  if (csv == null || csv === "") return [];
  if (Array.isArray(csv)) {
    return csv.map(stripListToken).filter(Boolean);
  }
  const raw = String(csv).trim();
  if (!raw) return [];
  if (raw.startsWith("[")) {
    try {
      const arr = JSON.parse(raw);
      if (Array.isArray(arr)) return arr.map(stripListToken).filter(Boolean);
    } catch {}
    const inner = raw.slice(1, -1).trim();
    if (!inner) return [];
    return inner.split(/,\s*/).map(stripListToken).filter(Boolean);
  }
  return raw.split(/[,;|]/).map(stripListToken).filter(Boolean);
}

function stripRoomPrefix(deviceName, roomName) {
  if (deviceName == null || deviceName === "") return deviceName;
  const room = roomName == null ? "" : String(roomName).trim();
  if (!room || room === "Unassigned") return deviceName;
  const name = String(deviceName);
  const nameLower = name.toLowerCase();
  const roomLower = room.toLowerCase();
  if (!nameLower.startsWith(roomLower)) return deviceName;
  if (roomLower.length < nameLower.length && /[a-zA-Z0-9]/.test(name[room.length])) return deviceName;
  const remainder = name.slice(room.length).replace(/^[\s\-_:,·]+/, "").trim();
  return remainder || deviceName;
}

function deviceTruncatedName(dev, roomName) {
  const full = dev?.n || ("Device " + dev?.i);
  return (dev?.n ? stripRoomPrefix(dev.n, roomName) : null) || full;
}

function compareDevicesInRoom(a, b, roomName) {
  return String(deviceTruncatedName(a, roomName))
    .localeCompare(String(deviceTruncatedName(b, roomName)), undefined, { sensitivity: "base", numeric: true });
}

function sortDevicesInRoom(devs, roomName) {
  return devs.slice().sort((a, b) => compareDevicesInRoom(a, b, roomName));
}

function normalizeRoomId(rid) {
  if (rid == null || rid === "null" || rid === "") return -1;
  if (rid === -1 || rid === "-1") return -1;
  const n = Number(rid);
  return Number.isFinite(n) ? n : -1;
}

function normalizeTstatUnit(unit) {
  const u = String(unit || "F").replace(/°/g, "").trim().toUpperCase();
  return u === "C" ? "C" : "F";
}

function tstatTempSuffix(unit) {
  return "°" + normalizeTstatUnit(unit);
}

function tstatRange(unit) {
  return TSTAT_RANGES[normalizeTstatUnit(unit) === "C" ? "C" : "F"];
}

function polar(cx, cy, r, angleDeg) {
  const a = angleDeg * Math.PI / 180; // 0 at top, clockwise
  return { x: cx + r * Math.sin(a), y: cy - r * Math.cos(a) };
}

function describeArc(cx, cy, r, a0, a1) {
  if (Math.abs(a1 - a0) < 0.01) return "";
  const start = polar(cx, cy, r, a0);
  const end = polar(cx, cy, r, a1);
  const large = (a1 - a0) > 180 ? 1 : 0;
  return `M ${start.x.toFixed(2)} ${start.y.toFixed(2)} A ${r} ${r} 0 ${large} 1 ${end.x.toFixed(2)} ${end.y.toFixed(2)}`;
}

function valToAngle(v, unit) {
  const { min, max } = tstatRange(unit);
  const clamped = Math.max(min, Math.min(max, v));
  return TSTAT_ANGLE_MIN + (clamped - min) / (max - min) * (TSTAT_ANGLE_MAX - TSTAT_ANGLE_MIN);
}

function angleToVal(angle, unit) {
  const { min, max } = tstatRange(unit);
  let v = min + (angle - TSTAT_ANGLE_MIN) / (TSTAT_ANGLE_MAX - TSTAT_ANGLE_MIN) * (max - min);
  return Math.round(v);
}

function clampSetpoint(v, unit) {
  const { min, max } = tstatRange(unit);
  return Math.max(min, Math.min(max, Math.round(v)));
}

/** Default dashboard schedule name: "{Scope} {State} at {Time}[ on Days]". */
function autoScheduleName(draft, catalogs, formatters) {
  function findById(list, id) {
    const sid = String(id);
    return (list || []).find((d) => String(d.i) === sid) || null;
  }
  function roomIdOf(dev) {
    if (dev == null || dev.r == null || dev.r === "") return "";
    return String(dev.r);
  }
  function uniqueIds(raw) {
    const out = [];
    const seen = new Set();
    for (const id of raw || []) {
      if (id == null || id === "") continue;
      const sid = String(id);
      if (seen.has(sid)) continue;
      seen.add(sid);
      out.push(sid);
    }
    return out;
  }
  function scopeFrom(ids, catalog, singular, plural) {
    const uniq = uniqueIds(ids);
    if (uniq.length === 1) {
      const d = findById(catalog, uniq[0]);
      const nm = d && d.n ? String(d.n).trim() : "";
      return nm || (singular + " " + uniq[0]);
    }
    if (uniq.length > 1) {
      const roomIds = uniq.map((id) => roomIdOf(findById(catalog, id)));
      const first = roomIds[0];
      if (first && roomIds.every((r) => r === first)) {
        const room = (catalogs?.rooms || []).find((r) => String(r.id) === first);
        const roomName = room && room.name ? String(room.name).trim() : "";
        if (roomName) return roomName + " " + plural;
      }
    }
    return plural;
  }
  function switchState(states) {
    if (!states || !states.length) return "";
    const flags = states.map((st) => !!(st && st.on === true));
    if (flags.every(Boolean)) return "On";
    if (flags.every((on) => !on)) return "Off";
    return "Set";
  }
  function thermoState(action) {
    const mode = String(action?.mode || "").trim();
    const modeKey = mode.toLowerCase();
    const modeLabel = mode ? (mode.charAt(0).toUpperCase() + mode.slice(1)) : "";
    const heat = action?.heat;
    const cool = action?.cool;
    const bits = [];
    if (modeLabel) bits.push(modeLabel);
    let range = "";
    if (modeKey === "heat" && heat != null && heat !== "") range = heat + "\u00b0";
    else if (modeKey === "cool" && cool != null && cool !== "") range = cool + "\u00b0";
    else if (modeKey !== "off") {
      if (heat != null && heat !== "" && cool != null && cool !== "") range = heat + "\u00b0-" + cool + "\u00b0";
      else if (heat != null && heat !== "") range = heat + "\u00b0";
      else if (cool != null && cool !== "") range = cool + "\u00b0";
    }
    if (range) bits.push(range);
    return bits.join(" ");
  }
  function sunLabel(which, offsetMin) {
    const base = which === "sunrise" ? "Sunrise" : "Sunset";
    const off = Number(offsetMin) || 0;
    if (off === 0) return base;
    if (off > 0) return base + " +" + off + "m";
    return base + " " + off + "m";
  }
  function timePhrase(tr) {
    const kind = String(tr?.kind || "");
    const when = String(tr?.when || "").trim().toLowerCase();
    const isSun = when === "sunrise" || when === "sunset";
    const fmtClock = formatters?.clockTime || ((t) => t || "");
    const fmtDate = formatters?.dateTimeLocal || ((t) => t || "");
    if (kind === "mode") {
      const mode = String(tr.mode || "").trim();
      return mode ? ("when mode is " + mode) : "";
    }
    let time = "";
    if (kind === "once") time = fmtDate(tr.at || "");
    else if (isSun) time = sunLabel(when, tr.offsetMin);
    else time = fmtClock(tr.time || "");
    const order = ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"];
    const labels = { SUN: "Sun", MON: "Mon", TUE: "Tue", WED: "Wed", THU: "Thu", FRI: "Fri", SAT: "Sat" };
    const selected = new Set((tr.days || []).map((d) => String(d || "").trim().toUpperCase()));
    const days = kind === "weekly"
      ? order.filter((d) => selected.has(d)).map((d) => labels[d]).join(", ")
      : "";
    if (time && days) return "at " + time + " on " + days;
    if (days) return "on " + days;
    return time ? ("at " + time) : "";
  }

  const ac = draft?.action || {};
  const tr = draft?.trigger || {};
  const target = String(ac.target || "");
  let scope = "Devices";
  let state = "";
  if (target === "lights" || target === "outlets") {
    const catalog = target === "lights" ? (catalogs?.devices || []) : (catalogs?.outlets || []);
    const plural = target === "lights" ? "Lights" : "Outlets";
    const states = (Array.isArray(ac.states) ? ac.states : []).filter((s) => s && s.id != null && s.id !== "");
    scope = scopeFrom(states.map((s) => s.id), catalog, "Device", plural);
    state = switchState(states);
  } else if (target === "thermostats") {
    const raw = ac.devices;
    const ids = Array.isArray(raw) ? raw : (raw != null && raw !== "" ? [raw] : []);
    scope = scopeFrom(ids, catalogs?.thermostats || [], "Thermostat", "Thermostats");
    state = thermoState(ac);
  } else if (target === "locks" || target === "blinds" || target === "fans") {
    const states = (Array.isArray(ac.states) ? ac.states : (ac.states && typeof ac.states === "object" ? [ac.states] : []))
      .filter((s) => s && s.id != null && s.id !== "");
    if (target === "locks") {
      scope = scopeFrom(states.map((s) => s.id), catalogs?.locks || [], "Lock", "Locks");
      state = states.length && states.every((s) => s.locked === false) ? "Unlocked"
        : states.length && states.every((s) => s.locked !== false) ? "Locked"
        : states.length ? "Set" : "";
    } else if (target === "blinds") {
      scope = scopeFrom(states.map((s) => s.id), catalogs?.windowShades || [], "Blind", "Blinds");
      state = states.length && states.every((s) => s.open === true) ? "Open"
        : states.length && states.every((s) => s.open !== true) ? "Closed"
        : states.length ? "Set" : "";
    } else {
      scope = scopeFrom(states.map((s) => s.id), catalogs?.ceilingFans || [], "Fan", "Fans");
      const ons = states.filter((s) => s.on === true);
      const speed = ons.length && String(ons[0].speed || "").trim();
      const sameSpeed = ons.length === states.length && speed
        && ons.every((s) => String(s.speed || "").trim().toLowerCase() === speed.toLowerCase());
      if (states.length && states.every((s) => s.on !== true)) state = "Off";
      else if (sameSpeed) {
        const key = speed.toLowerCase();
        const labels = { low: "Low", "medium-low": "Med-Low", medium: "Medium", "medium-high": "Med-High", high: "High" };
        state = labels[key] || (key.charAt(0).toUpperCase() + key.slice(1));
      } else if (states.length && states.every((s) => s.on === true)) state = "On";
      else if (states.length) state = "Set";
    }
  } else if (target === "hubMode") {
    scope = "Hub Mode";
    state = String(ac.mode || "").trim();
  }
  return [scope, state, timePhrase(tr)].filter(Boolean).join(" ");
}
globalThis.autoScheduleName = autoScheduleName;

function svgEl(name, attrs) {
  const e = document.createElementNS("http://www.w3.org/2000/svg", name);
  if (attrs) for (const k in attrs) e.setAttribute(k, attrs[k]);
  return e;
}

const qs = (s, r = document) => r.querySelector(s);
const ce = (t, c) => { const e = document.createElement(t); if (c) e.className = c; return e; };
