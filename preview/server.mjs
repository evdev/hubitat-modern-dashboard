#!/usr/bin/env node
// Local preview server (no deps) so you can develop the UI in a normal browser
// against fake /data without a hub. Generates ~130 lights across several rooms.
// Run:  node preview/server.mjs   then open http://localhost:4321/

import { readFileSync, existsSync } from "node:fs";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { createServer } from "node:http";
import { createIconPng } from "../lib/pwa-icons.mjs";
import {
  WEEKLY_DAY_NAMES,
  scheduleCronForTrigger,
  validateSchedulePayload,
  recomputeNextFire,
  scheduleOffsetMin,
  scheduleTriggerWhen,
  modeCycleError,
  thermostatSettingNormalized,
  deviceStatesNormalized,
  scheduleStateList,
  scheduleFanSpeedMatch,
} from "../lib/scheduler-core.mjs";
import {
  HOLIDAY_API_VERSION,
  emptyConfig,
  expandUpcoming,
  isListedNear,
  preflight,
  conflictingSchedules,
  sameMinuteWarnings,
  devicesInActions,
  templateBadge,
  zonedMs,
  zonedParts,
  addDays,
} from "../lib/holiday-core.mjs";

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = join(__dirname, "..");
const read = (p) => readFileSync(join(root, p), "utf8");
// Always render from lib/pwa-icons.mjs so preview reflects icon source edits
// even when dist/ still has an older PNG from a previous build.
const readB64Icon = (_name, size) => createIconPng(size);

const ROOM_NAMES = ["Living Room", "Kitchen", "Master Bedroom", "Office", "Hallway", "Garage", "Backyard", "Bathroom", "Kids Room", "Dining Room", "Foyer", "Basement"];
const NAMES = ["Ceiling", "Recessed", "Pendant", "Lamp", "Sconce", "Strip", "Spot", "Track", "Vanity", "Porch", "Flood", "Cabinet"];
const MOCK_HSM_PIN = "1234";
const MOCK_UNLOCK_PIN = "5678";
const MOCK_DASH_PASSWORD = "dashpass";
const DASH_SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000;
const HTML_SIZE_PRESETS = new Set(["compact", "standard", "wide", "square", "portrait", "full", "tall", "large", "viewport"]);
const HTML_ZOOM_PRESETS = new Set([50, 75, 100, 125, 150]);
const MOCK_HTML_TILES = [
  {
    id: "9001:tile5",
    deviceId: 9001,
    attribute: "tile5",
    title: "Battery Monitor",
    html: '<table style="width:100%;border-collapse:collapse"><tr><th>Device</th><th>Battery</th></tr><tr><td>Front Door</td><td>92%</td></tr><tr><td>Garage Motion</td><td>74%</td></tr></table>',
  },
  {
    id: "9002:html",
    deviceId: 9002,
    attribute: "html",
    title: "2022 PALISADE",
    html: '<div style="display:grid;gap:.4rem"><strong>2022 PALISADE</strong><span>Locked · Parked at Home</span><span>Fuel 68% · Range 247 mi</span></div>',
  },
  {
    id: "9003:tile3",
    deviceId: 9003,
    attribute: "tile3",
    title: "Tile 3",
    html: '<div>Sprinkler zones</div>',
  },
];

function mockHtmlTilesCatalog() {
  return MOCK_HTML_TILES.map((tile) => ({ ...tile }));
}

function normalizeHtmlTileTitle(raw, fallback = "HTML") {
  let t = raw == null ? "" : String(raw).replace(/[\u0000-\u001F\u007F]/g, " ").trim();
  if (t.length > 80) t = t.slice(0, 80).trim();
  return t || String(fallback || "HTML").trim() || "HTML";
}
const MOCK_TRACKS = [
  "Daft Punk — Get Lucky",
  "Fleetwood Mac — Dreams",
  "Tame Impala — The Less I Know the Better",
  "Khruangbin — Texas Sun",
  "The Weeknd — Blinding Lights",
  "Stevie Wonder — Sir Duke",
];
const AUDIO_F_FULL = 127;
const AUDIO_F_CHROMECAST = 39; // play|pause|stop|volume
const AUDIO_F_AIRPLAY = 111;   // play|pause|stop|next|volume|mute (no prev)
const AUDIO_F_TRANSPORT = 7;   // play|pause|stop (HomeKit / mediaTransport)
const HSM_VALID_MODES = new Set([
  "disarm", "armAway", "armHome", "armNight",
  "armAll", "disarmAll", "armRules", "disarmRules", "cancelAlerts",
]);
const HSM_MODE_TO_STATUS = {
  disarm: "disarmed",
  armAway: "armedAway",
  armHome: "armedHome",
  armNight: "armedNight",
  armAll: "disarmed",
  disarmAll: "allDisarmed",
  armRules: "disarmed",
  disarmRules: "allDisarmed",
  cancelAlerts: "disarmed",
};

let state = buildMockData(130);
// Public snapshot summary ({ ts, count }) rides along on /data. Full device
// states stay in previewSnapshots so a restore can put the lights back.
state.snapshots = {};
const previewSnapshots = {};
// seed one sample schedule so the Scheduler nav is visible in preview
state.schedules = [{
  id: "sc-demo-1", name: "Evening lights", enabled: true,
  trigger: { kind: "daily", when: "clock", time: "19:30", offsetMin: 0, days: [], at: "" },
  onlyInModes: [], action: { target: "lights", states: [{ id: 1, on: true, level: 80, ct: null }] },
  lastFired: Date.now() - 3 * 3600 * 1000, nextFire: Date.now() + 3600 * 1000, ts: Date.now(),
  summary: "Daily 19:30",
}, {
  id: "sc-demo-2", name: "Sunset porch", enabled: true,
  trigger: { kind: "daily", when: "sunset", time: "", offsetMin: -15, days: [], at: "" },
  onlyInModes: [], action: { target: "lights", states: [{ id: 502, on: true }] },
  lastFired: null, nextFire: null, ts: Date.now(),
  summary: "Daily Sunset -15m",
}, {
  id: "sc-demo-3", name: "Away lights off", enabled: true,
  trigger: { kind: "mode", when: "clock", time: "", offsetMin: 0, days: [], at: "", mode: "Away" },
  onlyInModes: [], action: { target: "lights", states: [{ id: 1, on: false }] },
  lastFired: null, nextFire: null, ts: Date.now(),
  summary: "When mode is Away",
}];
for (const s of state.schedules) mockRecomputeNextFire(s);
state.holidaysAvailable = true;
state.synagogueAvailable = true;
state.holiday = emptyConfig();
state.holiday.occasions = {
  roshHashana: "shabbat",
  yomKippur: "shabbat",
  sukkot: "shabbat",
  shemini: "shabbat",
  pesachFirst: "shabbat",
  pesachLast: "shabbat",
  shavuot: "shabbat",
};
state.holiday.settings.holidayMode = "Night";
state.holiday.settings.endMode = "Day";
state.holiday.settings.doNotStartModes = ["Away"];
state.holiday.revision = 1;
state.holiday.skipped = [];
state.holiday.pausedOccasions = [];
state.holiday.spanOverrides = {};
state.holiday.showMissed = false;
state.holiday.templates.shabbat = {
  start: {
    states: [
      { id: "1", kind: "light", on: true, level: 80 },
      { id: "2", kind: "light", on: false },
      { id: "5001", kind: "blind", open: true, position: 40 },
      { id: "5003", kind: "blind", open: false },
      { id: "5101", kind: "fan", on: true, speed: "medium" },
      { id: "3001", kind: "lock", locked: false },
      { id: "1005", kind: "thermostat", mode: "cool", cool: 72, fanMode: "quiet" },
    ],
    repeatLaterNights: false,
  },
  night: [{ time: "23:00", states: [{ id: "1", kind: "light", on: false }, { id: "1005", kind: "thermostat", mode: "heat", heat: 68 }] }],
  morning: [{ time: "08:00", states: [{ id: "3", kind: "light", on: true }] }],
  afternoon: [],
  evening: [],
  end: { states: [], offStillOn: true },
  custom: [],
};
state.notifications = [{
  id: "n_demo_1",
  text: "Washer cycle finished — demo notification. Dismiss or Mark as Read clears it on every tablet.",
  ts: Date.now() - 60_000,
  deviceId: 9001,
  deviceName: "Dashboard Alerts",
}];
state.tileNotifications = [{
  id: "tn_demo_1",
  text: "Garage door left open — tile notification demo.",
  ts: Date.now() - 120_000,
  deviceId: 9002,
  deviceName: "Tile Alerts",
}];
state.notificationDeviceIds = [9001];
state.tileNotificationDeviceIds = [9002];
state.triggersEnabled = true;
state.alertsArmed = true;
state.alertsArmSwitchId = 9100;
state.triggerSourceIds = [101, 201];
state.triggerActions = [];
let notifSeq = 1;
let tileNotifSeq = 1;
let triggerActionSeq = 1;

function mockSunTimes() {
  const d = new Date();
  const rise = new Date(d.getFullYear(), d.getMonth(), d.getDate(), 6, 42, 0, 0);
  const set = new Date(d.getFullYear(), d.getMonth(), d.getDate(), 19, 18, 0, 0);
  return { sunrise: rise.getTime(), sunset: set.getTime() };
}

function mockSunLabel(which, offsetMin) {
  const base = which === "sunrise" ? "Sunrise" : "Sunset";
  const off = Number(offsetMin) || 0;
  if (off === 0) return base;
  if (off > 0) return `${base} +${off}m`;
  return `${base} ${off}m`;
}

function mockSunProvider(which, offsetMin, dayDate) {
  const rise = new Date(dayDate.getFullYear(), dayDate.getMonth(), dayDate.getDate(), 6, 42, 0, 0);
  const set = new Date(dayDate.getFullYear(), dayDate.getMonth(), dayDate.getDate(), 19, 18, 0, 0);
  const base = which === "sunset" ? set.getTime() : rise.getTime();
  return base + (Number(offsetMin) || 0) * 60 * 1000;
}

function buildMockData(count) {
  const rooms = ROOM_NAMES.map((name, i) => ({ id: i + 1, name }));
  const devices = [];
  for (let i = 1; i <= count; i++) {
    const rIdx = (i - 1) % rooms.length;
    const isDim = (i % 3 !== 0); // ~2/3 dimmers
    const hasCt = (i % 5 === 0); // ~1/5 support white balance
    const hasRgb = (i % 7 === 0); // ~1/7 support RGB
    const on = (i % 2 === 0);
    const lvl = isDim ? (on ? 10 + ((i * 7) % 90) : 0) : null;
    const kelvin = hasCt ? (2500 + ((i * 137) % 3501)) : null;
    const hue = hasRgb ? ((i * 23) % 101) : null;
    const sat = hasRgb ? (50 + ((i * 11) % 51)) : null;
    const cmode = (hasCt && hasRgb) ? (on ? "RGB" : "CT") : null;
    devices.push({
      i,
      n: `${ROOM_NAMES[rIdx]} ${NAMES[i % NAMES.length]} ${Math.floor(i / NAMES.length) + 1}`.trim(),
      r: rooms[rIdx].id,
      d: isDim ? 1 : 0,
      ct: hasCt ? 1 : 0,
      rgb: hasRgb ? 1 : 0,
      s: on ? 1 : 0,
      l: lvl,
      k: kelvin,
      h: hue,
      sat: sat,
      cm: cmode,
    });
  }
  const thermostats = [
    { i: 1001, n: "Living Room Thermostat", r: 1, tm: "heat", os: "heating", hsp: 70, csp: 74, temp: 68, u: "F", hasFm: 1, fm: "auto", hasFs: 1, fs: "medium", supM: "auto,heat,cool,off", supFM: "auto,circulate,on", fsLev: "low,medium,high" },
    { i: 1002, n: "Master Bedroom Thermostat", r: 3, tm: "cool", os: "cooling", hsp: 68, csp: 72, temp: 74, u: "F", hasFm: 1, fm: "on", hasFs: 1, fs: "low", supM: ["cool", "off"], supFM: ["auto", "on"], fsLev: "low,medium,high" },
    { i: 1003, n: "Office Thermostat", r: 4, tm: "off", os: "idle", hsp: 65, csp: 75, temp: 70, u: "F", hasFm: 1, fm: "circulate", hasFs: 0, fs: null, supM: "heat,off", supFM: "", fsLev: null },
    { i: 1004, n: "Basement Thermostat", r: 9, tm: "heat", os: "idle", hsp: 68, csp: 72, temp: 67, u: "F", hasFm: 1, fm: "auto", hasFs: 0, fs: null, supM: "heat,off", fsLev: null },
    { i: 1005, n: "Dining Mini-Split", r: 10, tm: "cool", os: "cooling", hsp: 68, csp: 72, temp: 73, u: "F", hasFm: 1, fm: "auto", hasFs: 0, fs: null, supM: "off,heat,cool,dry,fan,auto", supFM: "auto,quiet,low,medium,high,powerful", fsLev: null, hasCm: 1, hasCfs: 1, cfs: "auto", hasVp: 1, vp: "auto", vpLev: "auto,swing,lowest,low,middle,high,highest" },
    { i: 1006, n: "Hall Nest", r: 5, tm: "cool", os: "idle", hsp: 68, csp: 72, temp: 71, u: "F", hasFm: 1, fm: "auto", hasFs: 0, fs: null, supM: "heat,cool,auto,off", supFM: "auto,on", fsLev: null, hasEco: 1, eco: "MANUAL_ECO", ehsp: 60, ecsp: 76 },
  ];
  const tempSensors = [
    { i: 2001, n: "Kitchen Sensor", r: 2, temp: 71, u: "F", bat: 85, ex: [{ k: "battery", v: 85, u: "%" }, { k: "humidity", v: 48, u: null }] },
    { i: 2002, n: "Hallway Sensor", r: 5, temp: 69, u: "F", bat: 91, ex: [{ k: "battery", v: 91, u: "%" }] },
    { i: 2010, n: "Bedroom Climate", r: 3, temp: 70, u: "F", bat: 77, ex: [{ k: "battery", v: 77, u: "%" }, { k: "humidity", v: 52, u: null }, { k: "illuminance", v: 140, u: "lx" }] },
    { i: 2105, n: "Attic Humidity", r: 9, temp: 78, u: "F", bat: 80, ex: [{ k: "battery", v: 80, u: "%" }, { k: "humidity", v: 54, u: null }] },
    { i: 2106, n: "Desk Light Sensor", r: 4, temp: 72, u: "F", bat: 88, ex: [{ k: "battery", v: 88, u: "%" }] },
    { i: 2199, n: "Air Quality Monitor", r: 4, temp: 71, u: "F", bat: 60, ex: [{ k: "battery", v: 60, u: "%" }, { k: "humidity", v: 44, u: null }] },
  ];
  const sensors = [
    { i: 2101, n: "Front Door", r: 11, t: "contact", v: "closed", a: 0, le: Date.now() - 12 * 60 * 1000, ex: [{ k: "battery", v: 92, u: "%" }, { k: "enrollment", v: "enrolled", u: null }] },
    { i: 2102, n: "Back Door", r: 7, t: "contact", v: "open", a: 1, le: Date.now() - 3 * 60 * 1000, ex: [{ k: "battery", v: 88, u: "%" }] },
    { i: 2103, n: "Garage Motion", r: 6, t: "motion", v: "active", a: 1, le: Date.now() - 90 * 1000, ex: [{ k: "battery", v: 74, u: "%" }, { k: "temperature", v: 68, u: "F" }, { k: "humidity", v: 45, u: null }, { k: "illuminance", v: 210, u: "lx" }] },
    { i: 2104, n: "Basement Leak", r: 8, t: "leak", v: "dry", a: 0, le: Date.now() - 25 * 60 * 1000, ex: [{ k: "battery", v: 99, u: "%" }, { k: "enrollment", v: "enrolled", u: null }] },
    { i: 2110, n: "Living Room Glass", r: 1, t: "shock", v: "inactive", a: 0, le: Date.now() - 45 * 60 * 1000, ex: [{ k: "battery", v: 81, u: "%" }] },
    { i: 2105, n: "Attic Humidity", r: 9, t: "humidity", v: 54, a: 0, ex: [{ k: "temperature", v: 78, u: "F" }] },
    { i: 2106, n: "Desk Light Sensor", r: 4, t: "illuminance", v: 320, a: 0, ex: [] },
    { i: 2107, n: "Car Presence", r: 11, t: "presence", v: "present", a: 1, ex: [] },
    { i: 2108, n: "Kitchen Smoke", r: 2, t: "smoke", v: "clear", a: 0, ex: [{ k: "battery", v: 95, u: "%" }] },
    { i: 2109, n: "Guest Presence", r: 5, t: "presence", v: "home", a: 1, ex: [] },
    { i: 2199, n: "Air Quality Monitor", r: 4, t: "generic", v: "82", a: 0, ex: [{ k: "battery", v: 60, u: "%" }, { k: "temperature", v: 71, u: "F" }, { k: "humidity", v: 44, u: null }, { k: "pressure", v: 29.9, u: "inHg" }, { k: "co2", v: 612, u: "ppm" }] },
  ];
  const valves = [
    { i: 2201, n: "Main Water Shutoff", r: 8, st: "closed" },
    { i: 2202, n: "Irrigation Zone 1", r: 7, st: "open" },
  ];
  const locks = [
    { i: 3001, n: "Front Door", r: 11, lk: 1, st: "locked" },
    { i: 3002, n: "Garage Entry", r: 6, lk: 0, st: "unlocked" },
    { i: 3003, n: "Back Door", r: 7, lk: 1, st: "locked" },
  ];
  const garageDoors = [
    { i: 3101, n: "Main Garage", r: 6, st: "closed" },
    { i: 3102, n: "Shop Garage", r: 7, st: "open" },
  ];
  const music = [
    { i: 4001, n: "Living Room Sonos", r: 1, st: "playing", v: 35, tr: "Daft Punk — Get Lucky", m: "unmuted", trackIdx: 0, f: AUDIO_F_FULL },
    { i: 4002, n: "Kitchen Echo", r: 2, st: "paused", v: 50, tr: "Fleetwood Mac — Dreams", m: "unmuted", trackIdx: 1, f: AUDIO_F_FULL },
    { i: 4003, n: "Living Room Chromecast", r: 1, st: "playing", v: 60, tr: "YouTube", m: "unmuted", f: AUDIO_F_CHROMECAST },
    { i: 4004, n: "Office HomePod", r: 4, st: "playing", v: 28, tr: "Khruangbin — Texas Sun", m: "unmuted", trackIdx: 3, f: AUDIO_F_AIRPLAY },
    { i: 4005, n: "Patio Speaker", r: 7, st: "stopped", v: 0, tr: "", m: "muted", trackIdx: 2, f: AUDIO_F_FULL },
    { i: 4007, n: "Living Room TV", r: 1, st: "paused", v: null, tr: "", m: "unmuted", f: AUDIO_F_TRANSPORT },
  ];
  const cameras = [
    { i: 4201, n: "Front Door", u: "http://127.0.0.1:1984/webrtc.html?src=front_door_sub&media=video+audio", uh: "http://127.0.0.1:1984/webrtc.html?src=front_door&media=video+audio", t: "webrtc" },
    { i: 4202, n: "Driveway", u: "http://127.0.0.1:1984/webrtc.html?src=driveway_sub&media=video+audio", uh: "http://127.0.0.1:1984/webrtc.html?src=driveway&media=video+audio", t: "webrtc" },
    { i: 4203, n: "Back Yard", u: "http://127.0.0.1:1984/webrtc.html?src=backyard_sub&media=video+audio", uh: "http://127.0.0.1:1984/webrtc.html?src=backyard&media=video+audio", t: "webrtc" },
    { i: 4204, n: "Garage", u: "http://127.0.0.1:1984/webrtc.html?src=garage_sub&media=video+audio", uh: "http://127.0.0.1:1984/webrtc.html?src=garage&media=video+audio", t: "webrtc" },
    { i: 4205, n: "Side Gate", u: "http://127.0.0.1:1984/webrtc.html?src=sidegate_sub&media=video+audio", uh: "http://127.0.0.1:1984/webrtc.html?src=sidegate&media=video+audio", t: "webrtc" },
    { i: 4206, n: "RTSP Porch", u: "/hub2/videoStream/4206.mjpg", t: "mjpg" },
  ];
  const windowShades = [
    { i: 5001, n: "Living Room Shade", r: 1, st: "open", pos: 100, hasPos: 1, hasStop: 1 },
    { i: 5002, n: "Master Bedroom Shade", r: 3, st: "closed", pos: 0, hasPos: 1, hasStop: 1 },
    { i: 5003, n: "Garage Door Shade", r: 9, st: "closed", pos: null, hasPos: 0, hasStop: 1 },
  ];
  const ceilingFans = [
    { i: 5101, n: "Living Room Fan", r: 1, s: 1, sp: "medium", supSp: "low,medium,high", hasSw: 1 },
    { i: 5102, n: "Master Bedroom Fan", r: 3, s: 0, sp: "off", supSp: "low,medium-low,medium,medium-high,high", hasSw: 1 },
    { i: 5103, n: "Patio DC Fan", r: 7, s: 1, sp: "4", supSp: "1,2,3,4,5,6", hasSw: 1 },
  ];
  return { config: { pollIntervalMs: 5000, useWebSocket: false, dashboardName: "mDash", defaultTab: "lights", roomOrder: [], navOrder: [], cameraOrder: [], thermostatOrder: [], favorites: [1, 5, 1001, 2103, 2201, 5101], favoriteSizes: {}, htmlSizes: {}, htmlZooms: {}, htmlTitles: {}, embedCards: [], timeCards: [], notificationCards: [], favoritesLayout: [] }, htmlTiles: mockHtmlTilesCatalog(), rooms, devices, outlets: [
    { i: 601, n: "Kitchen Outlet", r: 2, s: 1 },
    { i: 602, n: "Office Outlet", r: 4, s: 0 },
  ], thermostats, tempSensors, sensors, valves, locks, garageDoors, music, cameras, windowShades, ceilingFans, hubModes: ["Day", "Evening", "Night", "Away"], currentHubMode: "Day", hsmStatus: "disarmed", hsmAlert: "water", hsmAlertDesc: "Basement leak sensor", hsmEnabled: true, hsmPinEnabled: true, hsmPinRequired: true, thermostatsPopupEnabled: true, outletsSeparateTab: false, roomClimateEnabled: true, schedulerEnabled: true, schedUse24Hour: false, hubTimeZone: (Intl.DateTimeFormat().resolvedOptions().timeZone || "America/Denver"), hubNow: Date.now(), triggersEnabled: true, alertsArmed: true, alertsArmSwitchId: 9100, triggerSourceIds: [101, 201], triggerActions: [], unlockPinEnabled: true, unlockPinRequired: true, dashboardPasswordEnabled: false, dashboardPasswordRequired: false, scenes: [{ id: 1, n: "Good Morning" }, { id: 2, n: "Movie Time" }, { id: 3, n: "Good Night" }, { id: 4, n: "Away" }], schedules: [], sunTimes: mockSunTimes(), notifications: [], tileNotifications: [], notificationDeviceIds: [9001], tileNotificationDeviceIds: [9002] };
}

function tstatOstateForMode(tm) {
  if (tm === "heat") return "heating";
  if (tm === "cool" || tm === "dry") return "cooling";
  if (tm === "fan") return "fan";
  if (tm === "off") return "idle";
  return "idle";
}

function musicCmdAllowed(mp, c) {
  const f = mp.f ?? AUDIO_F_FULL;
  if (c === "play") return !!(f & 1);
  if (c === "pause") return !!(f & 2);
  if (c === "stop") return !!(f & 4);
  if (c === "previousTrack") return !!(f & 8);
  if (c === "nextTrack") return !!(f & 16);
  if (c === "setVolume") return !!(f & 32);
  if (c === "mute" || c === "unmute") return !!(f & 64);
  return false;
}

function validateUnlockPin(pin) {
  if (!state.unlockPinEnabled) return { ok: true };
  if (!state.unlockPinRequired) return { ok: false, error: "pin not configured" };
  if (pin !== MOCK_UNLOCK_PIN) return { ok: false, error: "wrong pin" };
  return { ok: true };
}

const EMBED_SIZE_PRESETS = new Set(["compact", "standard", "wide", "square", "portrait", "full", "tall", "large", "viewport"]);
const MAX_EMBED_CARDS = 12;
const MAX_TIME_CARDS = 12;
const MAX_NOTIFICATION_CARDS = 12;
const MAX_EMBED_TITLE = 80;
const MAX_EMBED_URL = 4096;
const MAX_EMBED_STATE_BYTES = 32768;
const MAX_TIME_STATE_BYTES = 8192;
const MAX_NOTIFICATION_STATE_BYTES = 8192;
const TIME_SIZE_PRESETS = new Set(["compact", "standard", "square", "wide", "tall", "large"]);
const NOTIFICATION_SIZE_PRESETS = new Set(["compact", "standard", "square", "wide", "tall", "large", "full", "viewport"]);
const TIME_STYLE_SET = new Set(["time", "time_seconds", "time_date"]);

function ensureEmbedConfig() {
  if (!Array.isArray(state.config.embedCards)) state.config.embedCards = [];
  if (!Array.isArray(state.config.timeCards)) state.config.timeCards = [];
  if (!Array.isArray(state.config.notificationCards)) state.config.notificationCards = [];
  if (!Array.isArray(state.config.favoritesLayout)) state.config.favoritesLayout = [];
  if (!state.config.favoriteSizes || typeof state.config.favoriteSizes !== "object") state.config.favoriteSizes = {};
  if (!state.config.htmlSizes || typeof state.config.htmlSizes !== "object") state.config.htmlSizes = {};
  if (!state.config.htmlZooms || typeof state.config.htmlZooms !== "object") state.config.htmlZooms = {};
  if (!state.config.htmlTitles || typeof state.config.htmlTitles !== "object") state.config.htmlTitles = {};
  if (!Array.isArray(state.htmlTiles)) state.htmlTiles = [];
}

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

function normalizeLayoutKey(raw) {
  const s = String(raw || "").trim();
  if (!s) return null;
  if (s.startsWith("d:")) {
    const rest = s.slice(2);
    if (!/^\d+$/.test(rest)) return null;
    return "d:" + rest;
  }
  if (s.startsWith("e:")) {
    let rest = s.slice(2).trim();
    if (rest.startsWith("e_")) rest = rest.slice(2);
    if (!/^[A-Za-z0-9_-]+$/.test(rest)) return null;
    return "e:" + rest;
  }
  if (s.startsWith("e_")) {
    const rest = s.slice(2);
    if (!/^[A-Za-z0-9_-]+$/.test(rest)) return null;
    return "e:" + rest;
  }
  if (s.startsWith("t:")) {
    let rest = s.slice(2).trim();
    if (rest.startsWith("t_")) rest = rest.slice(2);
    if (!/^[A-Za-z0-9_-]+$/.test(rest)) return null;
    return "t:" + rest;
  }
  if (s.startsWith("t_")) {
    const rest = s.slice(2);
    if (!/^[A-Za-z0-9_-]+$/.test(rest)) return null;
    return "t:" + rest;
  }
  if (s.startsWith("n:")) {
    let rest = s.slice(2).trim();
    if (rest.startsWith("n_")) rest = rest.slice(2);
    if (!/^[A-Za-z0-9_-]+$/.test(rest)) return null;
    return "n:" + rest;
  }
  if (s.startsWith("n_")) {
    const rest = s.slice(2);
    if (!/^[A-Za-z0-9_-]+$/.test(rest)) return null;
    return "n:" + rest;
  }
  if (s.startsWith("h:")) {
    const match = /^h:(\d+):([A-Za-z0-9_.-]+)$/.exec(s);
    if (!match) return null;
    return `h:${match[1]}:${match[2]}`;
  }
  return null;
}

function embedIdFromLayoutKey(key) {
  const k = normalizeLayoutKey(key);
  if (!k || !k.startsWith("e:")) return null;
  return "e_" + k.slice(2);
}

function timeIdFromLayoutKey(key) {
  const k = normalizeLayoutKey(key);
  if (!k || !k.startsWith("t:")) return null;
  return "t_" + k.slice(2);
}

function notificationIdFromLayoutKey(key) {
  const k = normalizeLayoutKey(key);
  if (!k || !k.startsWith("n:")) return null;
  return "n_" + k.slice(2);
}

function htmlIdFromLayoutKey(key) {
  const k = normalizeLayoutKey(key);
  if (!k || !k.startsWith("h:")) return null;
  return k.slice(2);
}

function htmlTilesForPayload() {
  ensureEmbedConfig();
  const activeIds = new Set(
    (state.config.favoritesLayout || [])
      .map(htmlIdFromLayoutKey)
      .filter(Boolean)
  );
  return state.htmlTiles.map((tile) => {
    const id = String(tile.id);
    const liveTitle = tile.title || tile.attribute || "HTML";
    const override = state.config.htmlTitles[id];
    const displayTitle = override && override !== liveTitle ? override : liveTitle;
    const entry = {
      ...tile,
      liveTitle,
      title: displayTitle,
      size: state.config.htmlSizes[id] || tile.size || "tall",
      zoom: state.config.htmlZooms[id] || tile.zoom || 100,
    };
    if (activeIds.has(id)) return entry;
    const { html: _html, ...catalogEntry } = entry;
    return catalogEntry;
  });
}

function normalizeTimeStyle(raw) {
  const s = String(raw || "").trim();
  return TIME_STYLE_SET.has(s) ? s : "time";
}

function normalizeTimeSize(raw) {
  const s = String(raw || "").trim();
  return TIME_SIZE_PRESETS.has(s) ? s : "square";
}

function normalizeNotificationSize(raw) {
  const s = String(raw || "").trim();
  return NOTIFICATION_SIZE_PRESETS.has(s) ? s : "tall";
}

function persistEmbedCards(cards) {
  const json = JSON.stringify(cards);
  if (json.length > MAX_EMBED_STATE_BYTES) return { ok: false, error: "embed cards too large" };
  state.config.embedCards = cards;
  return { ok: true };
}

function persistTimeCards(cards) {
  const json = JSON.stringify(cards);
  if (json.length > MAX_TIME_STATE_BYTES) return { ok: false, error: "time cards too large" };
  state.config.timeCards = cards;
  return { ok: true };
}

function persistNotificationCards(cards) {
  const json = JSON.stringify(cards);
  if (json.length > MAX_NOTIFICATION_STATE_BYTES) return { ok: false, error: "notification cards too large" };
  state.config.notificationCards = cards;
  return { ok: true };
}

function reconcileFavoritesLayout(deviceIds, embedCards, preferredLayout = null, timeCards = null, notificationCards = null) {
  ensureEmbedConfig();
  const validDevices = new Set(deviceIds.map(String));
  const validEmbeds = new Set(embedCards.map((c) => c.id));
  const validHtml = new Set(state.htmlTiles.map((tile) => String(tile.id)));
  const times = Array.isArray(timeCards) ? timeCards : (state.config.timeCards || []);
  const notifs = Array.isArray(notificationCards) ? notificationCards : (state.config.notificationCards || []);
  const validTimes = new Set(times.map((c) => c.id));
  const validNotifs = new Set(notifs.map((c) => c.id));
  const source = preferredLayout != null ? preferredLayout : (state.config.favoritesLayout || []);
  const out = [];
  const seen = new Set();
  for (const raw of source) {
    let key = normalizeLayoutKey(raw);
    if (!key || seen.has(key)) continue;
    if (key.startsWith("d:")) {
      if (!validDevices.has(key.slice(2))) continue;
    } else if (key.startsWith("e:")) {
      const eid = embedIdFromLayoutKey(key);
      if (!eid || !validEmbeds.has(eid)) continue;
      key = "e:" + eid.slice(2);
    } else if (key.startsWith("t:")) {
      const tid = timeIdFromLayoutKey(key);
      if (!tid || !validTimes.has(tid)) continue;
      key = "t:" + tid.slice(2);
    } else if (key.startsWith("n:")) {
      const nid = notificationIdFromLayoutKey(key);
      if (!nid || !validNotifs.has(nid)) continue;
      key = "n:" + nid.slice(2);
    } else if (key.startsWith("h:")) {
      const hid = htmlIdFromLayoutKey(key);
      if (!hid || !validHtml.has(hid)) continue;
      key = "h:" + hid;
    } else continue;
    seen.add(key);
    out.push(key);
  }
  for (const id of deviceIds) {
    const key = "d:" + id;
    if (!seen.has(key)) {
      seen.add(key);
      out.push(key);
    }
  }
  for (const card of embedCards) {
    const key = "e:" + String(card.id).slice(2);
    if (!seen.has(key)) {
      seen.add(key);
      out.push(key);
    }
  }
  for (const card of times) {
    const key = "t:" + String(card.id).slice(2);
    if (!seen.has(key)) {
      seen.add(key);
      out.push(key);
    }
  }
  for (const card of notifs) {
    const key = "n:" + String(card.id).slice(2);
    if (!seen.has(key)) {
      seen.add(key);
      out.push(key);
    }
  }
  state.config.favoritesLayout = out;
  return out;
}

function replaceDeviceSlotsInLayout(deviceIds) {
  ensureEmbedConfig();
  const cards = state.config.embedCards || [];
  const times = state.config.timeCards || [];
  const notifs = state.config.notificationCards || [];
  const htmlIds = new Set(state.htmlTiles.map((tile) => String(tile.id)));
  const prev = state.config.favoritesLayout || [];
  const deviceQueue = deviceIds.map((id) => "d:" + id);
  const next = [];
  let di = 0;
  for (const raw of prev) {
    const key = normalizeLayoutKey(raw);
    if (!key) continue;
    if (key.startsWith("d:")) {
      if (di < deviceQueue.length) {
        next.push(deviceQueue[di]);
        di++;
      }
    } else if (key.startsWith("e:")) {
      const eid = embedIdFromLayoutKey(key);
      if (eid && cards.some((c) => c.id === eid)) next.push("e:" + eid.slice(2));
    } else if (key.startsWith("t:")) {
      const tid = timeIdFromLayoutKey(key);
      if (tid && times.some((c) => c.id === tid)) next.push("t:" + tid.slice(2));
    } else if (key.startsWith("n:")) {
      const nid = notificationIdFromLayoutKey(key);
      if (nid && notifs.some((c) => c.id === nid)) next.push("n:" + nid.slice(2));
    } else if (key.startsWith("h:")) {
      const hid = htmlIdFromLayoutKey(key);
      if (hid && htmlIds.has(hid)) next.push("h:" + hid);
    }
  }
  while (di < deviceQueue.length) {
    next.push(deviceQueue[di]);
    di++;
  }
  return reconcileFavoritesLayout(deviceIds, cards, next, times, notifs);
}

function validFavoriteDeviceIds() {
  return new Set([
    ...state.devices.map((d) => d.i),
    ...(state.outlets || []).map((o) => o.i),
    ...(state.thermostats || []).map((t) => t.i),
    ...(state.tempSensors || []).map((s) => s.i),
    ...(state.sensors || []).map((s) => s.i),
    ...(state.valves || []).map((v) => v.i),
    ...(state.music || []).map((m) => m.i),
    ...(state.locks || []).map((l) => l.i),
    ...(state.garageDoors || []).map((g) => g.i),
    ...(state.windowShades || []).map((s) => s.i),
    ...(state.ceilingFans || []).map((f) => f.i),
  ]);
}

function lightsInScope(scope, roomId) {
  if (scope === "house") return state.devices.slice();
  if (scope !== "room") return [];
  const rid = roomId == null ? "" : String(roomId).trim();
  if (rid === "-1") return state.devices.filter((d) => d.r == null || Number(d.r) === -1);
  const n = Number(rid);
  return state.devices.filter((d) => d.r === n || String(d.r) === rid);
}

function capturePreviewLight(dev) {
  const snap = { s: dev.s ? 1 : 0 };
  if (dev.d && dev.l != null) snap.l = dev.l;
  if (dev.ct && dev.k != null) snap.k = dev.k;
  if (dev.rgb) {
    if (dev.h != null) snap.h = dev.h;
    if (dev.sat != null) snap.sat = dev.sat;
    if (dev.cm) snap.cm = dev.cm;
  }
  return snap;
}

function publishPreviewSnapshots() {
  const pub = {};
  for (const [key, snap] of Object.entries(previewSnapshots)) {
    pub[key] = { ts: snap.ts, count: Array.isArray(snap.deviceIds) ? snap.deviceIds.length : 0 };
  }
  state.snapshots = pub;
}

function parsePreviewScope(body, url) {
  const scope = String((body && body.scope != null ? body.scope : url.searchParams.get("scope")) ?? "").trim();
  const hasRoom = !!(body && Object.prototype.hasOwnProperty.call(body, "roomId"));
  const roomId = hasRoom ? body.roomId : url.searchParams.get("roomId");
  if (!scope) return { error: "missing scope" };
  if (scope !== "house" && scope !== "room") return { error: "invalid scope" };
  if (scope === "room" && (roomId == null || String(roomId).trim() === "")) return { error: "missing roomId" };
  const key = scope === "house" ? "house" : "room:" + String(roomId).trim();
  return { scope, roomId, key };
}

function restorePreviewLight(dev, snap) {
  if (!snap) return false;
  if (Number(snap.s) === 0) {
    applyCmd(dev.i, "off");
    return true;
  }
  applyCmd(dev.i, "on");
  if (snap.l != null && dev.d) applyCmd(dev.i, "setLevel", snap.l);
  if (snap.k != null && dev.ct) applyCmd(dev.i, "setCT", snap.k);
  if (snap.h != null && snap.sat != null && dev.rgb) applyCmd(dev.i, "setColor", snap.h + "," + snap.sat);
  return true;
}

function applyCmd(id, c, v, pin) {
  const dev = state.devices.find(d => d.i === id);
  if (dev) {
    if (c === "on") { dev.s = 1; if (dev.d && (dev.l == null || dev.l === 0)) dev.l = 100; }
    else if (c === "off") { dev.s = 0; }
    else if (c === "setLevel") { const lvl = Math.max(0, Math.min(100, Number(v))); dev.l = lvl; dev.s = lvl > 0 ? 1 : 0; }
    else if (c === "setCT") {
      const k = Math.max(2500, Math.min(6000, Math.round(Number(v))));
      dev.k = k;
      dev.s = 1;
    }
    else if (c === "setColor") {
      const parts = String(v || "0,100").split(",");
      dev.h = Math.max(0, Math.min(100, Math.round(Number(parts[0]))));
      dev.sat = Math.max(0, Math.min(100, Math.round(Number(parts[1] ?? 100))));
      dev.s = 1;
      dev.cm = "RGB";
    }
    return { ok: true };
  }
  const outlet = state.outlets?.find(d => d.i === id);
  if (outlet) {
    if (c === "on") outlet.s = 1;
    else if (c === "off") outlet.s = 0;
    else return { ok: false, error: "unknown command" };
    return { ok: true };
  }
  const t = state.thermostats?.find(d => d.i === id);
  if (t) {
    if (c === "setMode" || c === "setComfortMode" || c === "modeAuto" || c === "modeHeat" || c === "modeCool" || c === "off") {
      if (c === "setMode" || c === "setComfortMode") t.tm = v;
      else if (c === "modeAuto") t.tm = "auto";
      else if (c === "modeHeat") t.tm = "heat";
      else if (c === "modeCool") t.tm = "cool";
      else if (c === "off") t.tm = "off";
      t.os = tstatOstateForMode(t.tm);
    } else if (c === "setEcoMode" && t.hasEco) {
      if (v === "MANUAL_ECO" || v === "OFF") {
        if (String(t.tm || "").toLowerCase() === "off" && v === "MANUAL_ECO") return { ok: false, error: "Command not allowed in current thermostat mode." };
        t.eco = v;
        if (v !== "OFF") t.os = "idle";
      }
    } else if ((c === "setHeat" || c === "setCool") && t.hasEco && t.eco && String(t.eco).toUpperCase() !== "OFF") {
      return { ok: true };
    } else if (c === "setHeat") { t.hsp = Math.round(Number(v)); if (t.tm === "heat") t.os = t.temp < t.hsp ? "heating" : "idle"; }
    else if (c === "setCool") { t.csp = Math.round(Number(v)); if (t.tm === "cool" || t.tm === "dry") t.os = t.temp > t.csp ? "cooling" : "idle"; }
    else if (c === "setFanMode" && t.hasFm) {
      t.fm = v;
      if (t.hasCfs) t.cfs = v;
      if (t.tm === "off" && (v === "on" || v === "circulate")) t.os = "fan";
      else if (t.tm === "off") t.os = "idle";
    }
    else if (c === "setFanSpeed" && t.hasFs) { t.fs = v; }
    else if (c === "setComfortFanSpeed" && (t.hasCfs || t.hasFm)) {
      t.cfs = v;
      t.fm = v;
    }
    else if (c === "setVanePosition" && t.hasVp) { t.vp = v; }
    return { ok: true };
  }
  const lock = state.locks?.find(d => d.i === id);
  if (lock) {
    if (c === "lock") { lock.lk = 1; lock.st = "locked"; }
    else if (c === "unlock") {
      const pinResult = validateUnlockPin(pin ?? "");
      if (!pinResult.ok) return pinResult;
      lock.lk = 0; lock.st = "unlocked";
    }
    else return { ok: false, error: "unknown command" };
    return { ok: true };
  }
  const garage = state.garageDoors?.find(d => d.i === id);
  if (garage) {
    if (c === "open") {
      const pinResult = validateUnlockPin(pin ?? "");
      if (!pinResult.ok) return pinResult;
      garage.st = "open";
    }
    else if (c === "close") garage.st = "closed";
    else return { ok: false, error: "unknown command" };
    return { ok: true };
  }
  const mp = state.music?.find(d => d.i === id);
  if (mp) {
    if (!musicCmdAllowed(mp, c)) return { ok: false, error: "unsupported command" };
    if (c === "play") { mp.st = "playing"; if (!mp.tr) mp.tr = MOCK_TRACKS[mp.trackIdx ?? 0] ?? ""; }
    else if (c === "pause") { mp.st = "paused"; }
    else if (c === "stop") { mp.st = "stopped"; }
    else if (c === "nextTrack") { mp.trackIdx = ((mp.trackIdx ?? 0) + 1) % MOCK_TRACKS.length; mp.tr = MOCK_TRACKS[mp.trackIdx]; }
    else if (c === "previousTrack") { mp.trackIdx = ((mp.trackIdx ?? 0) - 1 + MOCK_TRACKS.length) % MOCK_TRACKS.length; mp.tr = MOCK_TRACKS[mp.trackIdx]; }
    else if (c === "mute") { mp.m = "muted"; }
    else if (c === "unmute") { mp.m = "unmuted"; }
    else if (c === "setVolume") { mp.v = Math.max(0, Math.min(100, Math.round(Number(v)))); if (mp.v > 0) mp.m = "unmuted"; }
    else return { ok: false, error: "unknown command" };
    return { ok: true };
  }
  const valve = state.valves?.find(d => d.i === id);
  if (valve) {
    if (c === "open") valve.st = "open";
    else if (c === "close") valve.st = "closed";
    else return { ok: false, error: "unknown command" };
    return { ok: true };
  }
  const shade = state.windowShades?.find(d => d.i === id);
  if (shade) {
    if (c === "open") { shade.st = "open"; shade.pos = 100; }
    else if (c === "close") { shade.st = "closed"; shade.pos = 0; }
    else if (c === "setPosition") {
      const pos = Math.max(0, Math.min(100, Math.round(Number(v))));
      shade.pos = pos;
      shade.st = pos <= 0 ? "closed" : pos >= 100 ? "open" : "partially open";
    }
    else if (c === "stop") { /* no-op in mock */ }
    else return { ok: false, error: "unknown command" };
    return { ok: true };
  }
  const fan = state.ceilingFans?.find(d => d.i === id);
  if (fan) {
    const speeds = String(fan.supSp || "low,medium,high").split(",").map(s => s.trim()).filter(Boolean);
    if (c === "on") {
      fan.s = 1;
      if (!fan.sp || fan.sp === "off") fan.sp = fan._lastSp || speeds[0] || "medium";
    } else if (c === "off") {
      if (fan.sp && fan.sp !== "off") fan._lastSp = fan.sp;
      fan.s = 0;
      fan.sp = "off";
    } else if (c === "setSpeed") {
      const sp = String(v || "").trim();
      fan.sp = sp;
      fan.s = sp.toLowerCase() === "off" ? 0 : 1;
      if (fan.s) fan._lastSp = sp;
    } else return { ok: false, error: "unknown command" };
    return { ok: true };
  }
  return { ok: false, error: "device not found" };
}

const mockHardwareNames = new Map();
let mockHardwareSeeded = false;

function mockDeviceLists() {
  return [
    state.devices, state.outlets, state.thermostats, state.tempSensors, state.sensors,
    state.locks, state.garageDoors, state.windowShades, state.ceilingFans, state.music,
    state.cameras, state.valves,
  ];
}

function seedMockHardwareNames() {
  if (mockHardwareSeeded) return;
  mockHardwareSeeded = true;
  for (const list of mockDeviceLists()) {
    for (const dev of list || []) {
      if (dev?.i == null || mockHardwareNames.has(dev.i)) continue;
      mockHardwareNames.set(dev.i, String(dev.n || ("Device " + dev.i)));
    }
  }
}

function findMockNamedDevice(id) {
  seedMockHardwareNames();
  const nid = Number(id);
  for (const list of mockDeviceLists()) {
    const dev = (list || []).find((d) => Number(d.i) === nid);
    if (dev) return dev;
  }
  return null;
}

function mockRoomMemberIds(roomId) {
  const ids = [];
  for (const list of mockDeviceLists()) {
    for (const dev of list || []) {
      if (Number(dev.r) === Number(roomId)) ids.push(Number(dev.i));
    }
  }
  return ids.sort((a, b) => a - b);
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    req.on("data", (c) => chunks.push(c));
    req.on("end", () => {
      try {
        const raw = Buffer.concat(chunks).toString("utf8");
        resolve(raw ? JSON.parse(raw) : null);
      } catch (e) { reject(e); }
    });
    req.on("error", reject);
  });
}

function dashboardPasswordRequired() {
  return state.dashboardPasswordEnabled === true && state.dashboardPasswordRequired === true;
}

const dashSessions = new Map(); // token -> expiresAt
let dashSessionSeq = 0;
let dashPwFp = "";

function syncDashPasswordEpoch() {
  const enabled = state.dashboardPasswordEnabled === true ? "1" : "0";
  const fp = enabled + "|" + MOCK_DASH_PASSWORD;
  if (dashPwFp !== fp) {
    dashPwFp = fp;
    dashSessions.clear();
  }
}

function pruneDashSessions(nowMs = Date.now()) {
  for (const [token, exp] of dashSessions) {
    if (!exp || exp <= nowMs) dashSessions.delete(token);
  }
}

function issueDashboardSession() {
  syncDashPasswordEpoch();
  const nowMs = Date.now();
  pruneDashSessions(nowMs);
  dashSessionSeq += 1;
  const expiresAt = nowMs + DASH_SESSION_TTL_MS;
  const session = `ds-${nowMs}-${dashSessionSeq}`;
  dashSessions.set(session, expiresAt);
  return { session, expiresAt };
}

function validateAndRenewDashboardSession(token) {
  if (!token || !dashboardPasswordRequired()) return null;
  syncDashPasswordEpoch();
  const key = String(token).trim();
  if (!key) return null;
  const nowMs = Date.now();
  pruneDashSessions(nowMs);
  const expiry = dashSessions.get(key);
  if (!expiry || expiry <= nowMs) {
    dashSessions.delete(key);
    return null;
  }
  const renewedExpiry = nowMs + DASH_SESSION_TTL_MS;
  dashSessions.set(key, renewedExpiry);
  return { session: key, expiresAt: renewedExpiry };
}

function dashSessionFromUrl(url, body) {
  const fromQuery = url.searchParams.get("dash_session");
  if (fromQuery) return fromQuery.trim();
  if (body?.dash_session) return String(body.dash_session).trim();
  return "";
}

function checkDashboardAccess(url, body) {
  if (!dashboardPasswordRequired()) return { allowed: true, renewed: null };
  const token = dashSessionFromUrl(url, body);
  const renewed = validateAndRenewDashboardSession(token);
  if (!renewed) return { allowed: false, renewed: null };
  return { allowed: true, renewed };
}

function appendDashSession(payload, renewed) {
  if (!renewed) return payload;
  return { ...payload, dashSession: renewed.session, dashSessionExpiresAt: renewed.expiresAt };
}

function schedulerMockEnabled() {
  return state.schedulerEnabled !== false;
}

function sendSchedulerDisabled(res) {
  res.writeHead(403, { "Content-Type": "application/json" });
  return res.end('{"ok":false,"error":"scheduler disabled"}');
}

function sendAuthRequired(res) {
  res.writeHead(401, { "Content-Type": "application/json", "Cache-Control": "no-store" });
  return res.end(JSON.stringify({ ok: false, error: "auth required" }));
}

function requireDashAuth(res, url, body) {
  const auth = checkDashboardAccess(url, body);
  if (!auth.allowed) {
    sendAuthRequired(res);
    return null;
  }
  return auth;
}

const distUpload = join(root, "dist", "upload");
const readDist = (name) => readFileSync(join(distUpload, name), "utf8");

// Minimal 1x1 JPEG for native RTSP camera preview tiles.
const MOCK_MJPEG_JPEG = Buffer.from(
  "/9j/4AAQSkZJRgABAQEASABIAAD/2wBDAP//////////////////////////////////////////////////////////////////////////////////////2wBDAf//////////////////////////////////////////////////////////////////////////////////////wAARCAABAAEDASIAAhEBAxEB/8QAFQABAQAAAAAAAAAAAAAAAAAAAAb/xAAUEAEAAAAAAAAAAAAAAAAAAAAA/8QAFQEBAQAAAAAAAAAAAAAAAAAAAAX/xAAUEQEAAAAAAAAAAAAAAAAAAAAA/9oADAMBAAIRAxEAPwCdABmX/9k=",
  "base64"
);

const mime = {
  "/": "text/html",
  "/app.css": "text/css",
  "/app.js": "application/javascript",
};

function holidayNextWeekday(startDate, weekday, tz) {
  let date = startDate;
  for (let i = 0; i < 21; i++) {
    if (zonedParts(zonedMs(date, "12:00", tz), tz).weekday === weekday) return date;
    date = addDays(date, 1);
  }
  return startDate;
}

function holidayIso(date, hhmm, tz) {
  return new Date(zonedMs(date, hhmm, tz)).toISOString();
}

function holidayFixtureItems(now = Date.now()) {
  const tz = "America/New_York";
  const today = zonedParts(now, tz).date;
  const friday = holidayNextWeekday(today, "Fri", tz);
  const saturday = addDays(friday, 1);
  const wed = holidayNextWeekday(addDays(saturday, 1), "Wed", tz);
  const thu = addDays(wed, 1);
  const tue = addDays(wed, -1);
  return [
    { category: "candles", date: holidayIso(friday, "18:30", tz) },
    { category: "havdalah", date: holidayIso(saturday, "19:40", tz) },
    { category: "candles", date: holidayIso(tue, "18:20", tz) },
    { category: "holiday", date: wed, hdate: "15 Nisan 5787", yomtov: true },
    { category: "candles", date: holidayIso(wed, "18:19", tz) },
    { category: "holiday", date: thu, hdate: "16 Nisan 5787", yomtov: true },
    { category: "havdalah", date: holidayIso(thu, "19:30", tz) },
    ...holidayBlock(tz, addDays(today, 45), ["1 Tishrei 5788", "2 Tishrei 5788"]),
    ...holidayBlock(tz, addDays(today, 55), ["10 Tishrei 5788"]),
    ...holidayBlock(tz, addDays(today, 65), ["15 Tishrei 5788", "16 Tishrei 5788"]),
    ...holidayBlock(tz, addDays(today, 78), ["22 Tishrei 5788", "23 Tishrei 5788"]),
    ...holidayBlock(tz, addDays(today, 95), ["21 Nisan 5788", "22 Nisan 5788"]),
    ...holidayBlock(tz, addDays(today, 115), ["6 Sivan 5788", "7 Sivan 5788"]),
  ];
}

function holidayBlock(tz, firstDate, hdates) {
  const items = [{ category: "candles", date: holidayIso(addDays(firstDate, -1), "18:05", tz) }];
  hdates.forEach((hdate, i) => {
    const date = addDays(firstDate, i);
    items.push({ category: "holiday", date, hdate, yomtov: true });
    if (i < hdates.length - 1) items.push({ category: "candles", date: holidayIso(date, "18:10", tz) });
    else items.push({ category: "havdalah", date: holidayIso(date, "19:15", tz) });
  });
  return items;
}

function holidayPreviewPayload(draft) {
  const tz = "America/New_York";
  const config = {
    settings: { ...state.holiday.settings, ...(draft?.settings || {}) },
    templates: { ...state.holiday.templates },
    occasions: { ...state.holiday.occasions },
    spanOverrides: { ...(state.holiday.spanOverrides || {}) },
  };
  if (draft?.spanId && draft?.template) config.spanOverrides[String(draft.spanId)] = draft.template;
  if (draft?.occasion && draft?.choice) config.occasions[draft.occasion] = draft.choice;
  if (draft?.occasion && draft?.template) config.templates[draft.occasion] = draft.template;
  const now = Date.now();
  const { spans, actions } = expandUpcoming(holidayFixtureItems(now), config, tz, now);
  const skipped = new Set(state.holiday.skipped || []);
  const overrides = config.spanOverrides || {};
  const packed = spans.map((span) => ({
    ...span,
    skipped: skipped.has(span.id),
    once: !!overrides[span.id],
    onceTemplate: overrides[span.id] || null,
    actions: actions.filter((a) => a.spanId === span.id),
    warnings: sameMinuteWarnings((actions || []).filter((a) => a.spanId === span.id)),
  }));
  const rows = packed.map((span, index) => ({
    spanId: span.id,
    name: span.name,
    start: span.start,
    end: span.end,
    occasion: span.occasion,
    skipped: span.skipped,
    paused: (state.holiday.pausedOccasions || []).includes(span.occasion),
    once: span.once,
    badge: span.skipped ? "skipped" : templateBadge(span.days?.[0]?.occasion || span.occasion, config),
    inProgress: !span.skipped && span.start <= now && span.end > now,
    warning: index === 0 && state.holiday.showMissed ? "Missed while the hub was offline" : "",
  }));
  return {
    ok: true,
    apiVersion: HOLIDAY_API_VERSION,
    tz,
    now,
    revision: state.holiday.revision,
    paused: false,
    preflight: preflight(config.settings, { lat: 40.7, lon: -74, tz }, ["Day", "Evening", "Night", "Away"]),
    settings: state.holiday.settings,
    occasions: state.holiday.occasions,
    templates: state.holiday.templates,
    calendar: { fetchedAt: now, error: "", query: "preview" },
    rows,
    spans: packed,
    conflicts: conflictingSchedules(state.schedules, config.settings.holidayMode),
    deviceKinds: ["light", "outlet", "blind", "fan", "lock", "thermostat"],
    modes: ["Day", "Evening", "Night", "Away"],
  };
}

function partitionHolidayList(payload) {
  const nearRows = [];
  const laterRows = [];
  const nearSpans = [];
  const laterSpans = [];
  (payload.spans || []).forEach((span, i) => {
    const row = payload.rows?.[i];
    if (isListedNear(span.start, payload.now, payload.tz)) {
      nearSpans.push(span);
      if (row) nearRows.push(row);
    } else {
      laterSpans.push(span);
      if (row) laterRows.push(row);
    }
  });
  return { nearRows, laterRows, nearSpans, laterSpans };
}

const server = createServer(async (req, res) => {
  const url = new URL(req.url, "http://localhost");
  const p = url.pathname;

  if (p === "/" ) {
    res.writeHead(200, { "Content-Type": "text/html" });
  const indexPath = join(distUpload, "mld-index.html");
    return res.end(existsSync(indexPath) ? readFileSync(indexPath, "utf8") : read("src/index.html"));
  }
  if (p === "/app.css") {
    res.writeHead(200, { "Content-Type": "text/css" });
    if (existsSync(join(distUpload, "mld-app.css"))) return res.end(readDist("mld-app.css"));
    const css = read("src/styles.css");
    const marker = "/* __MLD_CSS_SPLIT__ */";
    const idx = css.indexOf(marker);
    return res.end(idx >= 0 ? css.slice(0, idx) : css);
  }
  if (p === "/app-post.css") {
    res.writeHead(200, { "Content-Type": "text/css" });
    if (existsSync(join(distUpload, "mld-app-post.css"))) return res.end(readDist("mld-app-post.css"));
    const css = read("src/styles.css");
    const marker = "/* __MLD_CSS_SPLIT__ */";
    const idx = css.indexOf(marker);
    return res.end(idx >= 0 ? css.slice(idx + marker.length) : "");
  }
  if (p === "/app.js") {
    res.writeHead(200, { "Content-Type": "application/javascript" });
    if (existsSync(join(distUpload, "mld-app.js"))) return res.end(readDist("mld-app.js"));
    // Fallback for unbuilt trees: constants + main IIFE in one response (matches production).
    return res.end(read("src/app-pre.js") + "\n" + read("src/app.js"));
  }
  if (p === "/app-core.js") {
    res.writeHead(200, { "Content-Type": "application/javascript" });
    return res.end(readDist("mld-app-core.js"));
  }
  if (p === "/app-post.js") {
    res.writeHead(200, { "Content-Type": "application/javascript" });
    return res.end(readDist("mld-app-post.js"));
  }
  if (p === "/app-post2.js") {
    res.writeHead(200, { "Content-Type": "application/javascript" });
    return res.end(readDist("mld-app-post2.js"));
  }
  if (p === "/app-post3.js") {
    res.writeHead(200, { "Content-Type": "application/javascript" });
    return res.end(readDist("mld-app-post3.js"));
  }
  if (p === "/app-holiday.js") {
    res.writeHead(200, { "Content-Type": "application/javascript" });
    return res.end(readDist("mld-holiday.js"));
  }
  if (p === "/app-synagogue.js") {
    res.writeHead(200, { "Content-Type": "application/javascript" });
    return res.end(readDist("mld-synagogue.js"));
  }
  if (p === "/manifest.webmanifest") {
    res.writeHead(200, { "Content-Type": "application/manifest+json" });
    return res.end(read("src/manifest.webmanifest"));
  }
  if (p === "/sw.js") {
    res.writeHead(200, { "Content-Type": "application/javascript" });
    return res.end(read("src/sw.js"));
  }
  if (p === "/icons/icon-192.png") {
    res.writeHead(200, { "Content-Type": "image/png" });
    return res.end(readB64Icon("mld-icon-192.png", 192));
  }
  if (p === "/icons/icon-512.png") {
    res.writeHead(200, { "Content-Type": "image/png" });
    return res.end(readB64Icon("mld-icon-512.png", 512));
  }
  if (p === "/icons/icon-1024.png") {
    res.writeHead(200, { "Content-Type": "image/png" });
    return res.end(readB64Icon("mld-icon-1024.png", 1024));
  }
  if (/^\/hub2\/videoStream\/\d+\.mjpg$/.test(p)) {
    res.writeHead(200, { "Content-Type": "image/jpeg", "Cache-Control": "no-store" });
    return res.end(MOCK_MJPEG_JPEG);
  }
  if (p === "/__preview/dash-password") {
    if (req.method !== "POST") {
      res.writeHead(405, { "Content-Type": "application/json", "Cache-Control": "no-store" });
      return res.end(JSON.stringify({ ok: false, error: "method not allowed" }));
    }
    let body = null;
    try { body = await readJsonBody(req); } catch {
      res.writeHead(400, { "Content-Type": "application/json", "Cache-Control": "no-store" });
      return res.end(JSON.stringify({ ok: false, error: "invalid json" }));
    }
    const enabled = body?.enabled === true;
    state.dashboardPasswordEnabled = enabled;
    state.dashboardPasswordRequired = enabled;
    syncDashPasswordEpoch();
    const required = dashboardPasswordRequired();
    res.writeHead(200, { "Content-Type": "application/json", "Cache-Control": "no-store" });
    return res.end(JSON.stringify({
      ok: true,
      enabled: state.dashboardPasswordEnabled === true,
      required,
    }));
  }
  if (p === "/auth/status") {
    if (!dashboardPasswordRequired()) syncDashPasswordEpoch();
    res.writeHead(200, { "Content-Type": "application/json", "Cache-Control": "no-store" });
    return res.end(JSON.stringify({ required: dashboardPasswordRequired() }));
  }
  if (p === "/auth/unlock") {
    let body = null;
    if (req.method === "POST") {
      try { body = await readJsonBody(req); } catch {
        res.writeHead(400, { "Content-Type": "application/json" });
        return res.end(JSON.stringify({ ok: false, error: "invalid json" }));
      }
    }
    if (!dashboardPasswordRequired()) {
      res.writeHead(200, { "Content-Type": "application/json", "Cache-Control": "no-store" });
      return res.end(JSON.stringify({ ok: true, required: false }));
    }
    const password = String(body?.password ?? url.searchParams.get("password") ?? "");
    if (password !== MOCK_DASH_PASSWORD) {
      res.writeHead(403, { "Content-Type": "application/json", "Cache-Control": "no-store" });
      return res.end(JSON.stringify({ ok: false, error: "wrong password" }));
    }
    const issued = issueDashboardSession();
    res.writeHead(200, { "Content-Type": "application/json", "Cache-Control": "no-store" });
    return res.end(JSON.stringify({ ok: true, session: issued.session, expiresAt: issued.expiresAt }));
  }
  if (p === "/auth/renew") {
    if (!dashboardPasswordRequired()) {
      syncDashPasswordEpoch();
      res.writeHead(200, { "Content-Type": "application/json", "Cache-Control": "no-store" });
      return res.end(JSON.stringify({ ok: true, required: false }));
    }
    const auth = requireDashAuth(res, url, null);
    if (!auth) return;
    res.writeHead(200, { "Content-Type": "application/json", "Cache-Control": "no-store" });
    return res.end(JSON.stringify({
      ok: true,
      session: auth.renewed.session,
      expiresAt: auth.renewed.expiresAt,
    }));
  }
  if (p === "/data") {
    const auth = requireDashAuth(res, url, null);
    if (!auth) return;
    // occasionally flip a random light to simulate real activity
    if (state.devices.length && Math.random() < 0.15) {
      const d = state.devices[Math.floor(Math.random() * state.devices.length)];
      d.s = d.s ? 0 : 1;
      if (d.d) d.l = d.s ? 20 + Math.floor(Math.random() * 80) : 0;
    }
    // nudge thermostats so the room icon color / temp change during preview
    if (state.thermostats?.length && Math.random() < 0.25) {
      const t = state.thermostats[Math.floor(Math.random() * state.thermostats.length)];
      const ecoOn = t.hasEco && String(t.eco || "").toUpperCase() !== "OFF" && t.eco;
      if (ecoOn) {
        t.os = "idle";
      } else if (t.tm === "heat") { t.temp = Math.max(t.hsp - 4, t.temp + (Math.random() < 0.5 ? -1 : 1)); t.os = t.temp >= t.hsp ? "idle" : "heating"; }
      else if (t.tm === "cool") { t.temp = Math.min(t.csp + 4, t.temp + (Math.random() < 0.5 ? -1 : 1)); t.os = t.temp <= t.csp ? "idle" : "cooling"; }
      else if (t.fm === "on" || t.fm === "circulate") { t.os = "fan"; }
      else { t.os = "idle"; }
    }
    if (state.tempSensors?.length && Math.random() < 0.2) {
      const s = state.tempSensors[Math.floor(Math.random() * state.tempSensors.length)];
      s.temp = Math.max(60, Math.min(80, s.temp + (Math.random() < 0.5 ? -1 : 1)));
    }
    // nudge sensor readings / flip binary sensors to simulate live updates
    if (state.sensors?.length && Math.random() < 0.3) {
      const sen = state.sensors[Math.floor(Math.random() * state.sensors.length)];
      if (sen.t === "motion") { const on = Math.random() < 0.5; sen.v = on ? "active" : "inactive"; sen.a = on ? 1 : 0; }
      else if (sen.t === "contact") { const op = Math.random() < 0.3; sen.v = op ? "open" : "closed"; sen.a = op ? 1 : 0; }
      else if (sen.t === "leak") { const wet = Math.random() < 0.15; sen.v = wet ? "wet" : "dry"; sen.a = wet ? 1 : 0; }
      else if (sen.t === "presence") { const p = Math.random() < 0.4; sen.v = p ? "present" : "not present"; sen.a = p ? 1 : 0; }
      else if (sen.t === "humidity") { sen.v = Math.max(20, Math.min(90, Math.round(Number(sen.v)) + (Math.random() < 0.5 ? -1 : 1))); }
      else if (sen.t === "illuminance") { sen.v = Math.max(0, Math.min(1000, Math.round(Number(sen.v)) + Math.round((Math.random() - 0.5) * 60))); }
      else if (sen.t === "smoke") { const det = Math.random() < 0.05; sen.v = det ? "detected" : "clear"; sen.a = det ? 1 : 0; }
    }
    if (state.valves?.length && Math.random() < 0.12) {
      const valve = state.valves[Math.floor(Math.random() * state.valves.length)];
      if (valve.st === "opening") valve.st = Math.random() < 0.5 ? "open" : "closed";
      else if (valve.st === "closing") valve.st = Math.random() < 0.5 ? "closed" : "open";
      else valve.st = valve.st === "open" ? "closed" : "open";
    }
    // advance a playing music player's track occasionally to simulate live updates
    if (state.music?.length && Math.random() < 0.18) {
      const playing = state.music.filter(m => m.st === "playing");
      if (playing.length) {
        const m = playing[Math.floor(Math.random() * playing.length)];
        m.trackIdx = ((m.trackIdx ?? 0) + 1) % MOCK_TRACKS.length;
        m.tr = MOCK_TRACKS[m.trackIdx];
      }
    }
    res.writeHead(200, { "Content-Type": "application/json", "Cache-Control": "no-store" });
    state.sunTimes = mockSunTimes();
    ensureEmbedConfig();
    reconcileFavoritesLayout(
      Array.isArray(state.config.favorites) ? state.config.favorites.map(Number) : [],
      state.config.embedCards || [],
      state.config.favoritesLayout || [],
      state.config.timeCards || [],
      state.config.notificationCards || []
    );
    const payload = appendDashSession({ ...state, htmlTiles: htmlTilesForPayload(), hubNow: Date.now() }, auth.renewed);
    if (!schedulerMockEnabled()) payload.schedules = [];
    else if (url.searchParams.get("omitSchedules") === "1") payload.schedules = null;
    return res.end(JSON.stringify(payload));
  }
  if (p === "/device") {
    const auth = requireDashAuth(res, url, null);
    if (!auth) return;
    const id = Number(url.searchParams.get("id"));
    const dev = state.devices.find(d => d.i === id);
    if (dev) {
      // simulate a dimmer restoring to a previous level when turned on
      res.writeHead(200, { "Content-Type": "application/json", "Cache-Control": "no-store" });
      return res.end(JSON.stringify({
        i: dev.i, d: dev.d, ct: dev.ct || 0, rgb: dev.rgb || 0,
        s: dev.s, l: dev.l, k: dev.k ?? null, h: dev.h ?? null, sat: dev.sat ?? null,
      }));
    }
    const outlet = state.outlets?.find(d => d.i === id);
    if (outlet) {
      res.writeHead(200, { "Content-Type": "application/json", "Cache-Control": "no-store" });
      return res.end(JSON.stringify({ i: outlet.i, s: outlet.s }));
    }
    const t = state.thermostats?.find(d => d.i === id);
    if (t) {
      res.writeHead(200, { "Content-Type": "application/json", "Cache-Control": "no-store" });
      return res.end(JSON.stringify({
        i: t.i, tm: t.tm, os: t.os, hsp: t.hsp, csp: t.csp, temp: t.temp,
        hasFm: t.hasFm, fm: t.fm, hasFs: t.hasFs, fs: t.fs,
        hasCm: t.hasCm || 0, hasCfs: t.hasCfs || 0, cfs: t.cfs ?? null,
        hasVp: t.hasVp || 0, vp: t.vp ?? null, vpLev: t.vpLev ?? null,
        hasEco: t.hasEco || 0,
        ...(t.hasEco ? { eco: t.eco ?? null, ehsp: t.ehsp ?? null, ecsp: t.ecsp ?? null } : {}),
      }));
    }
    const s = state.tempSensors?.find(d => d.i === id);
    if (s) {
      res.writeHead(200, { "Content-Type": "application/json", "Cache-Control": "no-store" });
      return res.end(JSON.stringify({ i: s.i, temp: s.temp, bat: s.bat ?? null, ex: s.ex || [] }));
    }
    const sen = state.sensors?.find(d => d.i === id);
    if (sen) {
      res.writeHead(200, { "Content-Type": "application/json", "Cache-Control": "no-store" });
      return res.end(JSON.stringify({ i: sen.i, t: sen.t, v: sen.v, a: sen.a ?? 0, le: sen.le ?? null, ex: sen.ex || [] }));
    }
    const valve = state.valves?.find(d => d.i === id);
    if (valve) {
      res.writeHead(200, { "Content-Type": "application/json", "Cache-Control": "no-store" });
      return res.end(JSON.stringify({ i: valve.i, st: valve.st }));
    }
    const lock = state.locks?.find(d => d.i === id);
    if (lock) {
      res.writeHead(200, { "Content-Type": "application/json", "Cache-Control": "no-store" });
      return res.end(JSON.stringify({ i: lock.i, lk: lock.lk, st: lock.st }));
    }
    const garage = state.garageDoors?.find(d => d.i === id);
    if (garage) {
      res.writeHead(200, { "Content-Type": "application/json", "Cache-Control": "no-store" });
      return res.end(JSON.stringify({ i: garage.i, st: garage.st }));
    }
    const shade = state.windowShades?.find(d => d.i === id);
    if (shade) {
      res.writeHead(200, { "Content-Type": "application/json", "Cache-Control": "no-store" });
      return res.end(JSON.stringify({ i: shade.i, st: shade.st, pos: shade.pos }));
    }
    const fan = state.ceilingFans?.find(d => d.i === id);
    if (fan) {
      res.writeHead(200, { "Content-Type": "application/json", "Cache-Control": "no-store" });
      return res.end(JSON.stringify({ i: fan.i, s: fan.s, sp: fan.sp }));
    }
    const mp = state.music?.find(d => d.i === id);
    if (mp) {
      res.writeHead(200, { "Content-Type": "application/json", "Cache-Control": "no-store" });
      return res.end(JSON.stringify({ i: mp.i, st: mp.st, v: mp.v, tr: mp.tr, m: mp.m, f: mp.f ?? AUDIO_F_FULL }));
    }
    res.writeHead(404, { "Content-Type": "application/json" });
    return res.end('{"error":"not found"}');
  }
  if (p === "/cmd") {
    const auth = requireDashAuth(res, url, null);
    if (!auth) return;
    const id = Number(url.searchParams.get("id"));
    const c = url.searchParams.get("c");
    const v = url.searchParams.get("v");
    const pin = url.searchParams.get("pin");
    const result = applyCmd(id, c, v, pin);
    const status = result.ok ? 200 : (result.error === "device not found" ? 404 : result.error === "wrong pin" ? 403 : 400);
    res.writeHead(status, { "Content-Type": "application/json" });
    return res.end(result.ok ? '{"ok":true}' : JSON.stringify({ ok: false, error: result.error }));
  }
  if (p === "/cmd/batch" && req.method === "POST") {
    let body;
    try { body = await readJsonBody(req); } catch {
      res.writeHead(400, { "Content-Type": "application/json" });
      return res.end('{"ok":false,"error":"invalid json"}');
    }
    const auth = requireDashAuth(res, url, body);
    if (!auth) return;
    const commands = body?.commands;
    if (!Array.isArray(commands) || !commands.length) {
      res.writeHead(400, { "Content-Type": "application/json" });
      return res.end('{"ok":false,"error":"missing commands"}');
    }
    const errors = [];
    for (const item of commands) {
      const result = applyCmd(Number(item.id), item.c, item.v ?? null, item.pin ?? null);
      if (!result.ok) errors.push({ id: item.id, error: result.error });
    }
    res.writeHead(200, { "Content-Type": "application/json" });
    return res.end(JSON.stringify({
      ok: errors.length === 0,
      total: commands.length,
      failed: errors.length,
      errors,
    }));
  }
  // Room and whole-house on/off, plus save/restore. The hub serves these;
  // without them the preview 404s and the dashboard flashes "Could not control lights".
  if (p === "/lights/bulk" || p === "/snapshot/save" || p === "/snapshot/restore") {
    let body = null;
    if (req.method === "POST") {
      try { body = await readJsonBody(req); } catch {
        res.writeHead(400, { "Content-Type": "application/json" });
        return res.end('{"ok":false,"error":"invalid json"}');
      }
    } else if (req.method !== "GET") {
      res.writeHead(405, { "Content-Type": "application/json" });
      return res.end('{"ok":false,"error":"method not allowed"}');
    }
    const auth = requireDashAuth(res, url, body);
    if (!auth) return;
    const parsed = parsePreviewScope(body, url);
    if (parsed.error) {
      res.writeHead(400, { "Content-Type": "application/json" });
      return res.end(JSON.stringify({ ok: false, error: parsed.error }));
    }
    const lights = lightsInScope(parsed.scope, parsed.roomId);
    if (p === "/lights/bulk") {
      const cmd = String((body && body.cmd != null ? body.cmd : url.searchParams.get("cmd")) ?? "").trim();
      if (cmd !== "on" && cmd !== "off") {
        res.writeHead(400, { "Content-Type": "application/json" });
        return res.end('{"ok":false,"error":"invalid cmd"}');
      }
      let changed = 0;
      for (const dev of lights) {
        if ((cmd === "on" && dev.s) || (cmd === "off" && !dev.s)) continue;
        applyCmd(dev.i, cmd);
        changed++;
      }
      res.writeHead(200, { "Content-Type": "application/json" });
      return res.end(JSON.stringify({ ok: true, async: false, total: changed, cmd, scope: parsed.scope }));
    }
    if (p === "/snapshot/save") {
      const devices = {};
      const deviceIds = [];
      for (const dev of lights) {
        deviceIds.push(dev.i);
        devices[String(dev.i)] = capturePreviewLight(dev);
      }
      const ts = Date.now();
      previewSnapshots[parsed.key] = { ts, deviceIds, devices };
      publishPreviewSnapshots();
      res.writeHead(200, { "Content-Type": "application/json" });
      return res.end(JSON.stringify({ ok: true, ts, count: deviceIds.length, scope: parsed.key }));
    }
    const snap = previewSnapshots[parsed.key];
    if (!snap) {
      res.writeHead(404, { "Content-Type": "application/json" });
      return res.end('{"ok":false,"error":"no snapshot"}');
    }
    let restored = 0;
    for (const id of snap.deviceIds) {
      const dev = state.devices.find((d) => d.i === id);
      if (dev && restorePreviewLight(dev, snap.devices[String(id)])) restored++;
    }
    res.writeHead(200, { "Content-Type": "application/json" });
    return res.end(JSON.stringify({ ok: true, async: false, total: restored, scope: parsed.key }));
  }
  if (p === "/settings/room-order" || p === "/room-order") {
    const orderParam = url.searchParams.get("order");
    if (req.method === "GET" && orderParam) {
      const order = orderParam.split(",").map(s => s.trim()).filter(Boolean);
      const valid = new Set(state.rooms.map(r => String(r.id)));
      valid.add("-1");
      const validated = [];
      const seen = new Set();
      for (const item of order) {
        const key = String(item);
        if (!valid.has(key) || seen.has(key)) continue;
        seen.add(key);
        validated.push(key === "-1" ? -1 : Number(key));
      }
      if (!validated.length) {
        res.writeHead(400, { "Content-Type": "application/json" });
        return res.end('{"ok":false,"error":"empty order"}');
      }
      state.config.roomOrder = validated;
      res.writeHead(200, { "Content-Type": "application/json" });
      return res.end(JSON.stringify({ ok: true, order: validated }));
    }
    if (req.method === "POST") {
      let body;
      try { body = await readJsonBody(req); } catch {
        res.writeHead(400, { "Content-Type": "application/json" });
        return res.end('{"ok":false,"error":"invalid json"}');
      }
      const order = body?.order;
      if (!Array.isArray(order) || !order.length) {
        res.writeHead(400, { "Content-Type": "application/json" });
        return res.end('{"ok":false,"error":"missing order"}');
      }
      const valid = new Set(state.rooms.map(r => String(r.id)));
      valid.add("-1");
      const validated = [];
      const seen = new Set();
      for (const item of order) {
        const key = String(item);
        if (!valid.has(key) || seen.has(key)) continue;
        seen.add(key);
        validated.push(key === "-1" ? -1 : Number(key));
      }
      if (!validated.length) {
        res.writeHead(400, { "Content-Type": "application/json" });
        return res.end('{"ok":false,"error":"empty order"}');
      }
      state.config.roomOrder = validated;
      res.writeHead(200, { "Content-Type": "application/json" });
      return res.end(JSON.stringify({ ok: true, order: validated }));
    }
  }
  const VALID_NAV_KEYS = new Set(["lights", "locks", "scenes", "hub-mode", "security", "blinds", "fans", "outlets", "scheduling", "sensors", "thermostats", "music", "cameras", "favorites", "synagogue"]);
  if (p === "/settings/nav-order" || p === "/nav-order") {
    const orderParam = url.searchParams.get("order");
    if (req.method === "GET" && orderParam) {
      const order = orderParam.split(",").map(s => s.trim()).filter(Boolean);
      const validated = [];
      const seen = new Set();
      for (const key of order) {
        if (!VALID_NAV_KEYS.has(key) || seen.has(key)) continue;
        seen.add(key);
        validated.push(key);
      }
      if (!validated.length) {
        res.writeHead(400, { "Content-Type": "application/json" });
        return res.end('{"ok":false,"error":"empty order"}');
      }
      state.config.navOrder = validated;
      res.writeHead(200, { "Content-Type": "application/json" });
      return res.end(JSON.stringify({ ok: true, order: validated }));
    }
    if (req.method === "POST") {
      let body;
      try { body = await readJsonBody(req); } catch {
        res.writeHead(400, { "Content-Type": "application/json" });
        return res.end('{"ok":false,"error":"invalid json"}');
      }
      const order = body?.order;
      if (!Array.isArray(order) || !order.length) {
        res.writeHead(400, { "Content-Type": "application/json" });
        return res.end('{"ok":false,"error":"missing order"}');
      }
      const validated = [];
      const seen = new Set();
      for (const item of order) {
        const key = String(item).trim();
        if (!VALID_NAV_KEYS.has(key) || seen.has(key)) continue;
        seen.add(key);
        validated.push(key);
      }
      if (!validated.length) {
        res.writeHead(400, { "Content-Type": "application/json" });
        return res.end('{"ok":false,"error":"empty order"}');
      }
      state.config.navOrder = validated;
      res.writeHead(200, { "Content-Type": "application/json" });
      return res.end(JSON.stringify({ ok: true, order: validated }));
    }
  }
  if (p === "/settings/camera-order" || p === "/camera-order") {
    const orderParam = url.searchParams.get("order");
    const validCam = new Set((state.cameras || []).map(c => String(c.i)));
    const validateOrder = (order) => {
      const validated = [];
      const seen = new Set();
      for (const item of order) {
        const key = String(item);
        if (!validCam.has(key) || seen.has(key)) continue;
        seen.add(key);
        validated.push(Number(key));
      }
      return validated;
    };
    if (req.method === "GET" && orderParam) {
      const validated = validateOrder(orderParam.split(",").map(s => s.trim()).filter(Boolean));
      if (!validated.length) {
        res.writeHead(400, { "Content-Type": "application/json" });
        return res.end('{"ok":false,"error":"empty order"}');
      }
      state.config.cameraOrder = validated;
      res.writeHead(200, { "Content-Type": "application/json" });
      return res.end(JSON.stringify({ ok: true, order: validated }));
    }
    if (req.method === "POST") {
      let body;
      try { body = await readJsonBody(req); } catch {
        res.writeHead(400, { "Content-Type": "application/json" });
        return res.end('{"ok":false,"error":"invalid json"}');
      }
      const order = body?.order;
      if (!Array.isArray(order) || !order.length) {
        res.writeHead(400, { "Content-Type": "application/json" });
        return res.end('{"ok":false,"error":"missing order"}');
      }
      const validated = validateOrder(order);
      if (!validated.length) {
        res.writeHead(400, { "Content-Type": "application/json" });
        return res.end('{"ok":false,"error":"empty order"}');
      }
      state.config.cameraOrder = validated;
      res.writeHead(200, { "Content-Type": "application/json" });
      return res.end(JSON.stringify({ ok: true, order: validated }));
    }
  }
  if (p === "/settings/thermostat-order" || p === "/thermostat-order") {
    const orderParam = url.searchParams.get("order");
    const validTstat = new Set((state.thermostats || []).map(t => String(t.i)));
    const validateOrder = (order) => {
      const validated = [];
      const seen = new Set();
      for (const item of order) {
        const key = String(item);
        if (!validTstat.has(key) || seen.has(key)) continue;
        seen.add(key);
        validated.push(Number(key));
      }
      return validated;
    };
    if (req.method === "GET" && orderParam) {
      const validated = validateOrder(orderParam.split(",").map(s => s.trim()).filter(Boolean));
      if (!validated.length) {
        res.writeHead(400, { "Content-Type": "application/json" });
        return res.end('{"ok":false,"error":"empty order"}');
      }
      state.config.thermostatOrder = validated;
      res.writeHead(200, { "Content-Type": "application/json" });
      return res.end(JSON.stringify({ ok: true, order: validated }));
    }
    if (req.method === "POST") {
      let body;
      try { body = await readJsonBody(req); } catch {
        res.writeHead(400, { "Content-Type": "application/json" });
        return res.end('{"ok":false,"error":"invalid json"}');
      }
      const order = body?.order;
      if (!Array.isArray(order) || !order.length) {
        res.writeHead(400, { "Content-Type": "application/json" });
        return res.end('{"ok":false,"error":"missing order"}');
      }
      const validated = validateOrder(order);
      if (!validated.length) {
        res.writeHead(400, { "Content-Type": "application/json" });
        return res.end('{"ok":false,"error":"empty order"}');
      }
      state.config.thermostatOrder = validated;
      res.writeHead(200, { "Content-Type": "application/json" });
      return res.end(JSON.stringify({ ok: true, order: validated }));
    }
  }
  if (p === "/hub-mode") {
    const modeParam = url.searchParams.get("mode");
    if (req.method === "GET" && modeParam) {
      if (!state.hubModes.includes(modeParam)) {
        res.writeHead(400, { "Content-Type": "application/json" });
        return res.end('{"ok":false,"error":"unknown mode"}');
      }
      state.currentHubMode = modeParam;
      res.writeHead(200, { "Content-Type": "application/json" });
      return res.end(JSON.stringify({ ok: true, mode: modeParam }));
    }
    if (req.method === "POST") {
      let body;
      try { body = await readJsonBody(req); } catch {
        res.writeHead(400, { "Content-Type": "application/json" });
        return res.end('{"ok":false,"error":"invalid json"}');
      }
      const mode = body?.mode;
      if (!mode || !state.hubModes.includes(mode)) {
        res.writeHead(400, { "Content-Type": "application/json" });
        return res.end('{"ok":false,"error":"unknown mode"}');
      }
      state.currentHubMode = mode;
      res.writeHead(200, { "Content-Type": "application/json" });
      return res.end(JSON.stringify({ ok: true, mode }));
    }
  }
  if (p === "/hsm") {
    const auth = requireDashAuth(res, url, null);
    if (!auth) return;
    const modeParam = url.searchParams.get("mode");
    const pinParam = url.searchParams.get("pin");
    const applyHsm = (mode, pin) => {
      if (!state.hsmEnabled) {
        return { ok: false, status: 400, error: "HSM control disabled" };
      }
      if (!HSM_VALID_MODES.has(mode)) {
        return { ok: false, status: 400, error: "unknown mode" };
      }
      if (state.hsmPinEnabled) {
        if (!state.hsmPinRequired) {
          return { ok: false, status: 400, error: "pin not configured" };
        }
        if (pin !== MOCK_HSM_PIN) {
          return { ok: false, status: 403, error: "wrong pin" };
        }
      }
      if (mode === "cancelAlerts") {
        state.hsmAlert = "";
        state.hsmAlertDesc = "";
      } else if (HSM_MODE_TO_STATUS[mode]) {
        state.hsmStatus = HSM_MODE_TO_STATUS[mode];
        if (mode !== "armRules" && mode !== "disarmRules") {
          state.hsmAlert = "";
          state.hsmAlertDesc = "";
        }
      }
      return {
        ok: true,
        mode,
        status: state.hsmStatus,
        alert: state.hsmAlert,
        alertDesc: state.hsmAlertDesc,
      };
    };
    if (req.method === "GET" && modeParam) {
      const result = applyHsm(modeParam, pinParam ?? "");
      res.writeHead(result.ok ? 200 : result.status, { "Content-Type": "application/json" });
      return res.end(JSON.stringify(result.ok
        ? { ok: true, mode: result.mode, status: result.status, alert: result.alert, alertDesc: result.alertDesc }
        : { ok: false, error: result.error }));
    }
    if (req.method === "POST") {
      let body;
      try { body = await readJsonBody(req); } catch {
        res.writeHead(400, { "Content-Type": "application/json" });
        return res.end('{"ok":false,"error":"invalid json"}');
      }
      const mode = body?.mode;
      const pin = body?.pin ?? "";
      if (!mode) {
        res.writeHead(400, { "Content-Type": "application/json" });
        return res.end('{"ok":false,"error":"missing mode"}');
      }
      const result = applyHsm(mode, pin);
      res.writeHead(result.ok ? 200 : result.status, { "Content-Type": "application/json" });
      return res.end(JSON.stringify(result.ok
        ? { ok: true, mode: result.mode, status: result.status, alert: result.alert, alertDesc: result.alertDesc }
        : { ok: false, error: result.error }));
    }
  }
  if (p === "/scene/activate") {
    const idParam = url.searchParams.get("id");
    if (req.method === "GET" && idParam) {
      const sceneId = Number(idParam);
      if (!state.scenes?.some(s => s.id === sceneId)) {
        res.writeHead(404, { "Content-Type": "application/json" });
        return res.end('{"ok":false,"error":"scene not found"}');
      }
      res.writeHead(200, { "Content-Type": "application/json" });
      return res.end(JSON.stringify({ ok: true, id: sceneId }));
    }
    if (req.method === "POST") {
      let body;
      try { body = await readJsonBody(req); } catch {
        res.writeHead(400, { "Content-Type": "application/json" });
        return res.end('{"ok":false,"error":"invalid json"}');
      }
      const sceneId = Number(body?.id);
      if (!state.scenes?.some(s => s.id === sceneId)) {
        res.writeHead(404, { "Content-Type": "application/json" });
        return res.end('{"ok":false,"error":"scene not found"}');
      }
      res.writeHead(200, { "Content-Type": "application/json" });
      return res.end(JSON.stringify({ ok: true, id: sceneId }));
    }
  }
  if (p === "/notifications") {
    const auth = requireDashAuth(res, url, null);
    if (!auth) return;
    res.writeHead(200, { "Content-Type": "application/json", "Cache-Control": "no-store" });
    return res.end(JSON.stringify({
      ok: true,
      notifications: state.notifications || [],
      notificationDeviceIds: state.notificationDeviceIds || [9001],
    }));
  }
  if (p === "/notifications/ack") {
    let body = null;
    if (req.method === "POST") {
      try { body = await readJsonBody(req); } catch {
        res.writeHead(400, { "Content-Type": "application/json" });
        return res.end(JSON.stringify({ ok: false, error: "invalid json" }));
      }
    }
    const auth = requireDashAuth(res, url, body);
    if (!auth) return;
    const id = String(body?.id ?? url.searchParams.get("id") ?? "").trim();
    if (!id) {
      res.writeHead(400, { "Content-Type": "application/json" });
      return res.end(JSON.stringify({ ok: false, error: "missing id" }));
    }
    state.notifications = (state.notifications || []).filter((n) => n.id !== id);
    // Mirror hub: drop text-only trigger actions linked to this notification.
    state.triggerActions = (state.triggerActions || []).flatMap((a) => {
      if (a.notificationId !== id) return [a];
      if (!a.cameraId && !a.toneId) return [];
      return [{ ...a, notificationId: null }];
    });
    res.writeHead(200, { "Content-Type": "application/json", "Cache-Control": "no-store" });
    return res.end(JSON.stringify({
      ok: true,
      id,
      notifications: state.notifications,
    }));
  }
  if (p === "/notifications/push" && req.method === "POST") {
    // Preview-only helper to enqueue a test notification
    let body = null;
    try { body = await readJsonBody(req); } catch {
      res.writeHead(400, { "Content-Type": "application/json" });
      return res.end(JSON.stringify({ ok: false, error: "invalid json" }));
    }
    const auth = requireDashAuth(res, url, body);
    if (!auth) return;
    const text = String(body?.text || "Test notification");
    notifSeq += 1;
    const entry = {
      id: `n_preview_${Date.now()}_${notifSeq}`,
      text,
      ts: Date.now(),
      deviceId: 9001,
      deviceName: "Dashboard Alerts",
    };
    state.notifications = [...(state.notifications || []), entry].slice(-20);
    res.writeHead(200, { "Content-Type": "application/json" });
    return res.end(JSON.stringify({ ok: true, notifications: state.notifications }));
  }
  if (p === "/tile-notifications") {
    const auth = requireDashAuth(res, url, null);
    if (!auth) return;
    res.writeHead(200, { "Content-Type": "application/json", "Cache-Control": "no-store" });
    return res.end(JSON.stringify({
      ok: true,
      tileNotifications: state.tileNotifications || [],
      tileNotificationDeviceIds: state.tileNotificationDeviceIds || [9002],
    }));
  }
  if (p === "/tile-notifications/ack") {
    let body = null;
    if (req.method === "POST") {
      try { body = await readJsonBody(req); } catch {
        res.writeHead(400, { "Content-Type": "application/json" });
        return res.end(JSON.stringify({ ok: false, error: "invalid json" }));
      }
    }
    const auth = requireDashAuth(res, url, body);
    if (!auth) return;
    const id = String(body?.id ?? url.searchParams.get("id") ?? "").trim();
    if (!id) {
      res.writeHead(400, { "Content-Type": "application/json" });
      return res.end(JSON.stringify({ ok: false, error: "missing id" }));
    }
    state.tileNotifications = (state.tileNotifications || []).filter((n) => n.id !== id);
    res.writeHead(200, { "Content-Type": "application/json", "Cache-Control": "no-store" });
    return res.end(JSON.stringify({
      ok: true,
      id,
      tileNotifications: state.tileNotifications,
    }));
  }
  if (p === "/trigger-actions") {
    const auth = requireDashAuth(res, url, null);
    if (!auth) return;
    const now = Date.now();
    const liveNotifIds = new Set((state.notifications || []).map((n) => n.id));
    state.triggerActions = (state.triggerActions || []).filter((a) => {
      const camOk = a.cameraId != null && Number(a.cameraExpiresAt) > now;
      const toneOk = a.toneId && Number(a.toneExpiresAt) > now;
      const textOnly = a.notificationId && a.cameraId == null && !a.toneId;
      if (textOnly) return liveNotifIds.has(a.notificationId);
      return camOk || toneOk;
    });
    res.writeHead(200, { "Content-Type": "application/json", "Cache-Control": "no-store" });
    return res.end(JSON.stringify({
      ok: true,
      alertsArmed: !!state.alertsArmed,
      triggersEnabled: state.triggersEnabled !== false,
      triggerActions: state.triggerActions,
    }));
  }
  if (p === "/trigger-actions/ack") {
    let body = null;
    if (req.method === "POST") {
      try { body = await readJsonBody(req); } catch {
        res.writeHead(400, { "Content-Type": "application/json" });
        return res.end(JSON.stringify({ ok: false, error: "invalid json" }));
      }
    }
    const auth = requireDashAuth(res, url, body);
    if (!auth) return;
    const id = String(body?.id ?? url.searchParams.get("id") ?? "").trim();
    if (!id) {
      res.writeHead(400, { "Content-Type": "application/json" });
      return res.end(JSON.stringify({ ok: false, error: "missing id" }));
    }
    state.triggerActions = (state.triggerActions || []).filter((a) => a.id !== id);
    res.writeHead(200, { "Content-Type": "application/json", "Cache-Control": "no-store" });
    return res.end(JSON.stringify({
      ok: true,
      id,
      alertsArmed: !!state.alertsArmed,
      triggerActions: state.triggerActions,
    }));
  }
  if (p === "/trigger-actions/push" && req.method === "POST") {
    let body = null;
    try { body = await readJsonBody(req); } catch {
      res.writeHead(400, { "Content-Type": "application/json" });
      return res.end(JSON.stringify({ ok: false, error: "invalid json" }));
    }
    const auth = requireDashAuth(res, url, body);
    if (!auth) return;
    const now = Date.now();
    // Explicit null/false/"" disables camera; omitted key defaults to first mock camera.
    let cameraId = null;
    if (Object.prototype.hasOwnProperty.call(body || {}, "cameraId")) {
      if (body.cameraId != null && body.cameraId !== "" && body.cameraId !== false) {
        cameraId = Number(body.cameraId);
        if (Number.isNaN(cameraId)) cameraId = null;
      }
    } else {
      cameraId = state.cameras?.[0]?.i ?? null;
    }
    const durationSec = Number(body?.durationSec) || 60;
    const toneId = body?.toneId === "none" ? null : (body?.toneId || (state.alertsArmed ? "chime" : null));
    const caption = String(body?.text || body?.caption || "Front door motion — preview trigger");
    let notificationId = null;
    if (caption) {
      notifSeq += 1;
      notificationId = `n_preview_${Date.now()}_${notifSeq}`;
      state.notifications = [...(state.notifications || []), {
        id: notificationId,
        text: caption,
        ts: now,
        deviceId: 9001,
        deviceName: "Dashboard Alerts",
      }].slice(-20);
    }
    if (cameraId != null) {
      state.triggerActions = (state.triggerActions || []).filter((a) => a.cameraId == null);
    }
    triggerActionSeq += 1;
    const entry = {
      id: `ta_preview_${now}_${triggerActionSeq}`,
      ts: now,
      ruleId: "preview",
      cameraId,
      toneId: toneId && state.alertsArmed ? toneId : null,
      caption,
      notificationId,
      cameraExpiresAt: cameraId != null ? now + durationSec * 1000 : null,
      toneExpiresAt: toneId && state.alertsArmed ? now + 15000 : null,
    };
    state.triggerActions = [...(state.triggerActions || []), entry].slice(-20);
    res.writeHead(200, { "Content-Type": "application/json" });
    return res.end(JSON.stringify({ ok: true, triggerActions: state.triggerActions, notifications: state.notifications }));
  }
  if (p === "/alerts/arm") {
    let body = null;
    if (req.method === "POST") {
      try { body = await readJsonBody(req); } catch {
        res.writeHead(400, { "Content-Type": "application/json" });
        return res.end(JSON.stringify({ ok: false, error: "invalid json" }));
      }
    }
    const auth = requireDashAuth(res, url, body);
    if (!auth) return;
    const raw = body?.armed ?? url.searchParams.get("armed");
    let want = null;
    if (raw === true || raw === "true" || raw === "1" || raw === "on") want = true;
    else if (raw === false || raw === "false" || raw === "0" || raw === "off") want = false;
    if (want == null) {
      res.writeHead(400, { "Content-Type": "application/json" });
      return res.end(JSON.stringify({ ok: false, error: "missing armed" }));
    }
    state.alertsArmed = want;
    res.writeHead(200, { "Content-Type": "application/json", "Cache-Control": "no-store" });
    return res.end(JSON.stringify({
      ok: true,
      alertsArmed: state.alertsArmed,
      alertsArmSwitchId: state.alertsArmSwitchId ?? 9100,
    }));
  }
  if (p === "/tile-notifications/push" && req.method === "POST") {
    let body = null;
    try { body = await readJsonBody(req); } catch {
      res.writeHead(400, { "Content-Type": "application/json" });
      return res.end(JSON.stringify({ ok: false, error: "invalid json" }));
    }
    const auth = requireDashAuth(res, url, body);
    if (!auth) return;
    const text = String(body?.text || "Test tile notification");
    tileNotifSeq += 1;
    const entry = {
      id: `tn_preview_${Date.now()}_${tileNotifSeq}`,
      text,
      ts: Date.now(),
      deviceId: 9002,
      deviceName: "Tile Alerts",
    };
    state.tileNotifications = [...(state.tileNotifications || []), entry].slice(-20);
    res.writeHead(200, { "Content-Type": "application/json" });
    return res.end(JSON.stringify({ ok: true, tileNotifications: state.tileNotifications }));
  }
  if (p === "/device/label") {
    let body = null;
    if (req.method === "POST") {
      try { body = await readJsonBody(req); } catch {
        res.writeHead(400, { "Content-Type": "application/json", "Cache-Control": "no-store" });
        return res.end(JSON.stringify({ ok: false, error: "invalid json" }));
      }
    }
    const hasLabel = body && Object.prototype.hasOwnProperty.call(body, "label")
      || url.searchParams.has("label");
    const id = body?.id ?? url.searchParams.get("id");
    if (id == null || !hasLabel) {
      res.writeHead(400, { "Content-Type": "application/json", "Cache-Control": "no-store" });
      return res.end(JSON.stringify({ ok: false, error: "missing params" }));
    }
    const dev = findMockNamedDevice(id);
    if (!dev) {
      res.writeHead(404, { "Content-Type": "application/json", "Cache-Control": "no-store" });
      return res.end(JSON.stringify({ ok: false, error: "device not found" }));
    }
    const label = String((body && Object.prototype.hasOwnProperty.call(body, "label") ? body.label : url.searchParams.get("label")) ?? "")
      .replace(/[\u0000-\u001F\u007F]/g, " ")
      .trim();
    if (label.length > 255) {
      res.writeHead(400, { "Content-Type": "application/json", "Cache-Control": "no-store" });
      return res.end(JSON.stringify({ ok: false, error: "label too long" }));
    }
    dev.n = label || mockHardwareNames.get(dev.i) || ("Device " + dev.i);
    res.writeHead(200, { "Content-Type": "application/json", "Cache-Control": "no-store" });
    return res.end(JSON.stringify({ ok: true, id: dev.i, n: dev.n }));
  }
  if (p === "/room/name") {
    let body = null;
    if (req.method === "POST") {
      try { body = await readJsonBody(req); } catch {
        res.writeHead(400, { "Content-Type": "application/json", "Cache-Control": "no-store" });
        return res.end(JSON.stringify({ ok: false, error: "invalid json" }));
      }
    }
    const hasName = body && Object.prototype.hasOwnProperty.call(body, "name")
      || url.searchParams.has("name");
    const idRaw = body?.id ?? url.searchParams.get("id");
    if (idRaw == null || !hasName) {
      res.writeHead(400, { "Content-Type": "application/json", "Cache-Control": "no-store" });
      return res.end(JSON.stringify({ ok: false, error: "missing params" }));
    }
    const id = Number(idRaw);
    if (id === -1) {
      res.writeHead(400, { "Content-Type": "application/json", "Cache-Control": "no-store" });
      return res.end(JSON.stringify({ ok: false, error: "unassigned is not a room" }));
    }
    const name = String((body && Object.prototype.hasOwnProperty.call(body, "name") ? body.name : url.searchParams.get("name")) ?? "")
      .replace(/[\u0000-\u001F\u007F]/g, " ")
      .trim();
    if (!name) {
      res.writeHead(400, { "Content-Type": "application/json", "Cache-Control": "no-store" });
      return res.end(JSON.stringify({ ok: false, error: "room name required" }));
    }
    if (name.length > 255) {
      res.writeHead(400, { "Content-Type": "application/json", "Cache-Control": "no-store" });
      return res.end(JSON.stringify({ ok: false, error: "room name too long" }));
    }
    const room = (state.rooms || []).find((r) => Number(r.id) === id);
    if (!room) {
      res.writeHead(404, { "Content-Type": "application/json", "Cache-Control": "no-store" });
      return res.end(JSON.stringify({ ok: false, error: "room not found" }));
    }
    const dup = (state.rooms || []).find((r) => Number(r.id) !== id && String(r.name || "").trim().toLowerCase() === name.toLowerCase());
    if (dup) {
      res.writeHead(400, { "Content-Type": "application/json", "Cache-Control": "no-store" });
      return res.end(JSON.stringify({ ok: false, error: "a room with that name already exists" }));
    }
    const before = mockRoomMemberIds(id);
    if (String(room.name || "").trim() !== name) room.name = name;
    const after = mockRoomMemberIds(id);
    if (before.join(",") !== after.join(",")) {
      res.writeHead(500, { "Content-Type": "application/json", "Cache-Control": "no-store" });
      return res.end(JSON.stringify({ ok: false, error: "room membership changed unexpectedly" }));
    }
    res.writeHead(200, { "Content-Type": "application/json", "Cache-Control": "no-store" });
    return res.end(JSON.stringify({ ok: true, id: room.id, name: room.name }));
  }
  if (p === "/favorites") {
    ensureEmbedConfig();
    const idsParam = url.searchParams.get("ids");
    const validIds = validFavoriteDeviceIds();
    const validSizes = new Set(["full", "square", "wide", "tall", "standard", "compact"]);
    const validateIds = (raw) => {
      const validated = [];
      const seen = new Set();
      for (const item of raw) {
        const id = Number(item);
        if (!validIds.has(id) || seen.has(id)) continue;
        seen.add(id);
        validated.push(id);
      }
      return validated;
    };
    const normalizeSizes = (ids, sizes) => {
      const out = {};
      const idSet = new Set(ids.map(String));
      if (sizes && typeof sizes === "object") {
        for (const [k, v] of Object.entries(sizes)) {
          if (!idSet.has(String(k))) continue;
          if (!validSizes.has(String(v))) continue;
          out[String(k)] = String(v);
        }
      } else {
        const prev = state.config.favoriteSizes || {};
        for (const [k, v] of Object.entries(prev)) {
          if (idSet.has(String(k))) out[String(k)] = String(v);
        }
      }
      return out;
    };
    const respondOk = (ids) => {
      const layout = replaceDeviceSlotsInLayout(ids);
      res.writeHead(200, { "Content-Type": "application/json" });
      return res.end(JSON.stringify({
        ok: true,
        ids,
        sizes: state.config.favoriteSizes,
        favoritesLayout: layout,
        embedCards: state.config.embedCards,
        timeCards: state.config.timeCards,
        notificationCards: state.config.notificationCards || [],
        htmlSizes: state.config.htmlSizes || {},
        htmlZooms: state.config.htmlZooms || {},
      }));
    };
    if (req.method === "GET" && idsParam != null) {
      const ids = validateIds(idsParam.split(",").map((s) => s.trim()).filter(Boolean));
      state.config.favorites = ids;
      state.config.favoriteSizes = normalizeSizes(ids, null);
      return respondOk(ids);
    }
    if (req.method === "POST") {
      let body;
      try { body = await readJsonBody(req); } catch {
        res.writeHead(400, { "Content-Type": "application/json" });
        return res.end('{"ok":false,"error":"invalid json"}');
      }
      const ids = validateIds(body?.ids || []);
      state.config.favorites = ids;
      state.config.favoriteSizes = normalizeSizes(ids, body?.sizes);
      return respondOk(ids);
    }
  }
  if (p === "/embed-cards" && req.method === "POST") {
    ensureEmbedConfig();
    let body;
    try { body = await readJsonBody(req); } catch {
      res.writeHead(400, { "Content-Type": "application/json" });
      return res.end('{"ok":false,"error":"invalid json"}');
    }
    const action = String(body?.action || "").trim().toLowerCase();
    let cards = Array.isArray(state.config.embedCards) ? state.config.embedCards.slice() : [];
    const deviceIds = Array.isArray(state.config.favorites) ? state.config.favorites.map(Number) : [];
    if (action === "create") {
      if (cards.length >= MAX_EMBED_CARDS) {
        res.writeHead(400, { "Content-Type": "application/json" });
        return res.end('{"ok":false,"error":"embed card limit reached"}');
      }
      const url = validateHttpsEmbedUrl(body?.url);
      if (!url) {
        res.writeHead(400, { "Content-Type": "application/json" });
        return res.end('{"ok":false,"error":"invalid https url"}');
      }
      let size = String(body?.size || "").trim();
      if (!EMBED_SIZE_PRESETS.has(size)) size = "tall";
      const id = "e_" + crypto.randomUUID().replace(/-/g, "");
      const title = normalizeEmbedTitle(body?.title, url);
      cards.push({ id, title, url, size });
      const persisted = persistEmbedCards(cards);
      if (!persisted.ok) {
        res.writeHead(400, { "Content-Type": "application/json" });
        return res.end(JSON.stringify({ ok: false, error: persisted.error }));
      }
      const layout = [...(state.config.favoritesLayout || []), "e:" + id.slice(2)];
      const reconciled = reconcileFavoritesLayout(deviceIds, cards, layout, state.config.timeCards || []);
      res.writeHead(200, { "Content-Type": "application/json" });
      return res.end(JSON.stringify({ ok: true, id, embedCards: cards, timeCards: state.config.timeCards || [], notificationCards: state.config.notificationCards || [], favoritesLayout: reconciled }));
    }
    if (action === "update") {
      const id = String(body?.id || "").trim();
      const idx = cards.findIndex((c) => c.id === id);
      if (!id.startsWith("e_") || idx < 0) {
        res.writeHead(idx < 0 ? 404 : 400, { "Content-Type": "application/json" });
        return res.end(JSON.stringify({ ok: false, error: idx < 0 ? "not found" : "missing id" }));
      }
      const url = body?.url != null ? validateHttpsEmbedUrl(body.url) : cards[idx].url;
      if (!url) {
        res.writeHead(400, { "Content-Type": "application/json" });
        return res.end('{"ok":false,"error":"invalid https url"}');
      }
      const title = body?.title != null ? normalizeEmbedTitle(body.title, url) : normalizeEmbedTitle(cards[idx].title, url);
      let size = body?.size != null ? String(body.size).trim() : cards[idx].size;
      if (!EMBED_SIZE_PRESETS.has(size)) size = cards[idx].size;
      cards[idx] = { id, title, url, size };
      const persisted = persistEmbedCards(cards);
      if (!persisted.ok) {
        res.writeHead(400, { "Content-Type": "application/json" });
        return res.end(JSON.stringify({ ok: false, error: persisted.error }));
      }
      const reconciled = reconcileFavoritesLayout(deviceIds, cards, null, state.config.timeCards || []);
      res.writeHead(200, { "Content-Type": "application/json" });
      return res.end(JSON.stringify({ ok: true, id, embedCards: cards, timeCards: state.config.timeCards || [], notificationCards: state.config.notificationCards || [], favoritesLayout: reconciled }));
    }
    if (action === "delete") {
      const id = String(body?.id || "").trim();
      const next = cards.filter((c) => c.id !== id);
      if (!id.startsWith("e_") || next.length === cards.length) {
        res.writeHead(next.length === cards.length ? 404 : 400, { "Content-Type": "application/json" });
        return res.end(JSON.stringify({ ok: false, error: next.length === cards.length ? "not found" : "missing id" }));
      }
      const persisted = persistEmbedCards(next);
      if (!persisted.ok) {
        res.writeHead(400, { "Content-Type": "application/json" });
        return res.end(JSON.stringify({ ok: false, error: persisted.error }));
      }
      const reconciled = reconcileFavoritesLayout(deviceIds, next, null, state.config.timeCards || []);
      res.writeHead(200, { "Content-Type": "application/json" });
      return res.end(JSON.stringify({ ok: true, id, embedCards: next, timeCards: state.config.timeCards || [], notificationCards: state.config.notificationCards || [], favoritesLayout: reconciled }));
    }
    res.writeHead(400, { "Content-Type": "application/json" });
    return res.end('{"ok":false,"error":"invalid action"}');
  }
  if (p === "/time-cards" && req.method === "POST") {
    ensureEmbedConfig();
    let body;
    try { body = await readJsonBody(req); } catch {
      res.writeHead(400, { "Content-Type": "application/json" });
      return res.end('{"ok":false,"error":"invalid json"}');
    }
    const action = String(body?.action || "").trim().toLowerCase();
    let cards = Array.isArray(state.config.timeCards) ? state.config.timeCards.slice() : [];
    const embeds = Array.isArray(state.config.embedCards) ? state.config.embedCards : [];
    const deviceIds = Array.isArray(state.config.favorites) ? state.config.favorites.map(Number) : [];
    if (action === "create") {
      if (cards.length >= MAX_TIME_CARDS) {
        res.writeHead(400, { "Content-Type": "application/json" });
        return res.end('{"ok":false,"error":"time card limit reached"}');
      }
      const style = normalizeTimeStyle(body?.style);
      let size = normalizeTimeSize(body?.size);
      const id = "t_" + crypto.randomUUID().replace(/-/g, "");
      cards.push({ id, style, size });
      const persisted = persistTimeCards(cards);
      if (!persisted.ok) {
        res.writeHead(400, { "Content-Type": "application/json" });
        return res.end(JSON.stringify({ ok: false, error: persisted.error }));
      }
      const layout = [...(state.config.favoritesLayout || []), "t:" + id.slice(2)];
      const reconciled = reconcileFavoritesLayout(deviceIds, embeds, layout, cards);
      res.writeHead(200, { "Content-Type": "application/json" });
      return res.end(JSON.stringify({ ok: true, id, timeCards: cards, embedCards: embeds, notificationCards: state.config.notificationCards || [], favoritesLayout: reconciled }));
    }
    if (action === "update") {
      const id = String(body?.id || "").trim();
      const idx = cards.findIndex((c) => c.id === id);
      if (!id.startsWith("t_") || idx < 0) {
        res.writeHead(idx < 0 ? 404 : 400, { "Content-Type": "application/json" });
        return res.end(JSON.stringify({ ok: false, error: idx < 0 ? "not found" : "missing id" }));
      }
      const style = body?.style != null ? normalizeTimeStyle(body.style) : cards[idx].style;
      let size = body?.size != null ? normalizeTimeSize(body.size) : cards[idx].size;
      if (!TIME_SIZE_PRESETS.has(size)) size = cards[idx].size;
      cards[idx] = { id, style, size };
      const persisted = persistTimeCards(cards);
      if (!persisted.ok) {
        res.writeHead(400, { "Content-Type": "application/json" });
        return res.end(JSON.stringify({ ok: false, error: persisted.error }));
      }
      const reconciled = reconcileFavoritesLayout(deviceIds, embeds, null, cards);
      res.writeHead(200, { "Content-Type": "application/json" });
      return res.end(JSON.stringify({ ok: true, id, timeCards: cards, embedCards: embeds, notificationCards: state.config.notificationCards || [], favoritesLayout: reconciled }));
    }
    if (action === "delete") {
      const id = String(body?.id || "").trim();
      const next = cards.filter((c) => c.id !== id);
      if (!id.startsWith("t_") || next.length === cards.length) {
        res.writeHead(next.length === cards.length ? 404 : 400, { "Content-Type": "application/json" });
        return res.end(JSON.stringify({ ok: false, error: next.length === cards.length ? "not found" : "missing id" }));
      }
      const persisted = persistTimeCards(next);
      if (!persisted.ok) {
        res.writeHead(400, { "Content-Type": "application/json" });
        return res.end(JSON.stringify({ ok: false, error: persisted.error }));
      }
      const reconciled = reconcileFavoritesLayout(deviceIds, embeds, null, next);
      res.writeHead(200, { "Content-Type": "application/json" });
      return res.end(JSON.stringify({ ok: true, id, timeCards: next, embedCards: embeds, notificationCards: state.config.notificationCards || [], favoritesLayout: reconciled }));
    }
    res.writeHead(400, { "Content-Type": "application/json" });
    return res.end('{"ok":false,"error":"invalid action"}');
  }
  if (p === "/notification-cards" && req.method === "POST") {
    ensureEmbedConfig();
    let body;
    try { body = await readJsonBody(req); } catch {
      res.writeHead(400, { "Content-Type": "application/json" });
      return res.end('{"ok":false,"error":"invalid json"}');
    }
    const action = String(body?.action || "").trim().toLowerCase();
    let cards = Array.isArray(state.config.notificationCards) ? state.config.notificationCards.slice() : [];
    const embeds = Array.isArray(state.config.embedCards) ? state.config.embedCards : [];
    const times = Array.isArray(state.config.timeCards) ? state.config.timeCards : [];
    const deviceIds = Array.isArray(state.config.favorites) ? state.config.favorites.map(Number) : [];
    if (action === "create") {
      if (cards.length >= MAX_NOTIFICATION_CARDS) {
        res.writeHead(400, { "Content-Type": "application/json" });
        return res.end('{"ok":false,"error":"notification card limit reached"}');
      }
      let size = normalizeNotificationSize(body?.size);
      const id = "n_" + crypto.randomUUID().replace(/-/g, "");
      cards.push({ id, size });
      const persisted = persistNotificationCards(cards);
      if (!persisted.ok) {
        res.writeHead(400, { "Content-Type": "application/json" });
        return res.end(JSON.stringify({ ok: false, error: persisted.error }));
      }
      const layout = [...(state.config.favoritesLayout || []), "n:" + id.slice(2)];
      const reconciled = reconcileFavoritesLayout(deviceIds, embeds, layout, times, cards);
      res.writeHead(200, { "Content-Type": "application/json" });
      return res.end(JSON.stringify({ ok: true, id, notificationCards: cards, embedCards: embeds, timeCards: times, favoritesLayout: reconciled }));
    }
    if (action === "update") {
      const id = String(body?.id || "").trim();
      const idx = cards.findIndex((c) => c.id === id);
      if (!id.startsWith("n_") || idx < 0) {
        res.writeHead(idx < 0 ? 404 : 400, { "Content-Type": "application/json" });
        return res.end(JSON.stringify({ ok: false, error: idx < 0 ? "not found" : "missing id" }));
      }
      let size = body?.size != null ? normalizeNotificationSize(body.size) : cards[idx].size;
      if (!NOTIFICATION_SIZE_PRESETS.has(size)) size = cards[idx].size;
      cards[idx] = { id, size };
      const persisted = persistNotificationCards(cards);
      if (!persisted.ok) {
        res.writeHead(400, { "Content-Type": "application/json" });
        return res.end(JSON.stringify({ ok: false, error: persisted.error }));
      }
      const reconciled = reconcileFavoritesLayout(deviceIds, embeds, null, times, cards);
      res.writeHead(200, { "Content-Type": "application/json" });
      return res.end(JSON.stringify({ ok: true, id, notificationCards: cards, embedCards: embeds, timeCards: times, favoritesLayout: reconciled }));
    }
    if (action === "delete") {
      const id = String(body?.id || "").trim();
      const next = cards.filter((c) => c.id !== id);
      if (!id.startsWith("n_") || next.length === cards.length) {
        res.writeHead(next.length === cards.length ? 404 : 400, { "Content-Type": "application/json" });
        return res.end(JSON.stringify({ ok: false, error: next.length === cards.length ? "not found" : "missing id" }));
      }
      const persisted = persistNotificationCards(next);
      if (!persisted.ok) {
        res.writeHead(400, { "Content-Type": "application/json" });
        return res.end(JSON.stringify({ ok: false, error: persisted.error }));
      }
      const reconciled = reconcileFavoritesLayout(deviceIds, embeds, null, times, next);
      res.writeHead(200, { "Content-Type": "application/json" });
      return res.end(JSON.stringify({ ok: true, id, notificationCards: next, embedCards: embeds, timeCards: times, favoritesLayout: reconciled }));
    }
    res.writeHead(400, { "Content-Type": "application/json" });
    return res.end('{"ok":false,"error":"invalid action"}');
  }
  if (p === "/settings/favorites-layout" && req.method === "POST") {
    ensureEmbedConfig();
    let body;
    try { body = await readJsonBody(req); } catch {
      res.writeHead(400, { "Content-Type": "application/json" });
      return res.end('{"ok":false,"error":"invalid json"}');
    }
    if (!Array.isArray(body?.layout)) {
      res.writeHead(400, { "Content-Type": "application/json" });
      return res.end('{"ok":false,"error":"missing layout"}');
    }
    if (body.embedSizes != null && (typeof body.embedSizes !== "object" || Array.isArray(body.embedSizes))) {
      res.writeHead(400, { "Content-Type": "application/json" });
      return res.end('{"ok":false,"error":"invalid embedSizes"}');
    }
    if (body.timeSizes != null && (typeof body.timeSizes !== "object" || Array.isArray(body.timeSizes))) {
      res.writeHead(400, { "Content-Type": "application/json" });
      return res.end('{"ok":false,"error":"invalid timeSizes"}');
    }
    if (body.favoriteSizes != null && (typeof body.favoriteSizes !== "object" || Array.isArray(body.favoriteSizes))) {
      res.writeHead(400, { "Content-Type": "application/json" });
      return res.end('{"ok":false,"error":"invalid favoriteSizes"}');
    }
    if (body.notificationSizes != null && (typeof body.notificationSizes !== "object" || Array.isArray(body.notificationSizes))) {
      res.writeHead(400, { "Content-Type": "application/json" });
      return res.end('{"ok":false,"error":"invalid notificationSizes"}');
    }
    if (body.htmlSizes != null && (typeof body.htmlSizes !== "object" || Array.isArray(body.htmlSizes))) {
      res.writeHead(400, { "Content-Type": "application/json" });
      return res.end('{"ok":false,"error":"invalid htmlSizes"}');
    }
    if (body.htmlZooms != null && (typeof body.htmlZooms !== "object" || Array.isArray(body.htmlZooms))) {
      res.writeHead(400, { "Content-Type": "application/json" });
      return res.end('{"ok":false,"error":"invalid htmlZooms"}');
    }
    if (body.htmlTitles != null && (typeof body.htmlTitles !== "object" || Array.isArray(body.htmlTitles))) {
      res.writeHead(400, { "Content-Type": "application/json" });
      return res.end('{"ok":false,"error":"invalid htmlTitles"}');
    }
    let cards = (state.config.embedCards || []).slice();
    let times = (state.config.timeCards || []).slice();
    let notifs = (state.config.notificationCards || []).slice();
    let deviceIds = Array.isArray(state.config.favorites) ? state.config.favorites.map(Number) : [];
    const validDevices = new Set(deviceIds.map(String));
    const cardById = new Map(cards.map((c) => [c.id, c]));
    const timeById = new Map(times.map((c) => [c.id, c]));
    const notifById = new Map(notifs.map((c) => [c.id, c]));
    const htmlById = new Map(state.htmlTiles.map((tile) => [String(tile.id), tile]));
    const nextLayout = [];
    const seen = new Set();
    const nextDevices = [];
    for (const raw of body.layout) {
      const key = normalizeLayoutKey(raw);
      if (!key || seen.has(key)) continue;
      if (key.startsWith("d:")) {
        const id = key.slice(2);
        if (!validDevices.has(id)) continue;
        seen.add(key);
        nextLayout.push(key);
        nextDevices.push(Number(id));
      } else if (key.startsWith("e:")) {
        const eid = embedIdFromLayoutKey(key);
        if (!eid || !cardById.has(eid)) continue;
        const nk = "e:" + eid.slice(2);
        seen.add(nk);
        nextLayout.push(nk);
      } else if (key.startsWith("t:")) {
        const tid = timeIdFromLayoutKey(key);
        if (!tid || !timeById.has(tid)) continue;
        const nk = "t:" + tid.slice(2);
        seen.add(nk);
        nextLayout.push(nk);
      } else if (key.startsWith("n:")) {
        const nid = notificationIdFromLayoutKey(key);
        if (!nid || !notifById.has(nid)) continue;
        const nk = "n:" + nid.slice(2);
        seen.add(nk);
        nextLayout.push(nk);
      } else if (key.startsWith("h:")) {
        const hid = htmlIdFromLayoutKey(key);
        if (!hid || !htmlById.has(hid)) continue;
        const nk = "h:" + hid;
        seen.add(nk);
        nextLayout.push(nk);
      }
    }
    if (nextDevices.length) {
      state.config.favorites = nextDevices;
      deviceIds = nextDevices;
    }
    let reconciled = reconcileFavoritesLayout(deviceIds, cards, nextLayout, times, notifs);
    if (body.favoriteSizes != null) {
      const validSizes = new Set(["full", "square", "wide", "tall", "standard", "compact"]);
      const idSet = new Set(deviceIds.map(String));
      const nextSizes = {};
      for (const [k, v] of Object.entries(body.favoriteSizes)) {
        if (!idSet.has(String(k))) continue;
        if (!validSizes.has(String(v))) continue;
        nextSizes[String(k)] = String(v);
      }
      state.config.favoriteSizes = nextSizes;
    }
    if (body.embedSizes != null) {
      const nextCards = cards.map((card) => {
        let size = card.size;
        const cand = body.embedSizes[card.id] ?? body.embedSizes[String(card.id).slice(2)];
        if (cand != null && EMBED_SIZE_PRESETS.has(String(cand))) size = String(cand);
        return { ...card, size };
      });
      const persisted = persistEmbedCards(nextCards);
      if (!persisted.ok) {
        res.writeHead(400, { "Content-Type": "application/json" });
        return res.end(JSON.stringify({ ok: false, error: persisted.error }));
      }
      cards = nextCards;
      reconciled = reconcileFavoritesLayout(deviceIds, cards, reconciled, times, notifs);
    }
    if (body.timeSizes != null) {
      const nextTimes = times.map((card) => {
        let size = card.size;
        const cand = body.timeSizes[card.id] ?? body.timeSizes[String(card.id).slice(2)];
        if (cand != null && TIME_SIZE_PRESETS.has(String(cand))) size = String(cand);
        return { ...card, size };
      });
      const persisted = persistTimeCards(nextTimes);
      if (!persisted.ok) {
        res.writeHead(400, { "Content-Type": "application/json" });
        return res.end(JSON.stringify({ ok: false, error: persisted.error }));
      }
      times = nextTimes;
      reconciled = reconcileFavoritesLayout(deviceIds, cards, reconciled, times, notifs);
    }
    if (body.notificationSizes != null) {
      const nextNotifs = notifs.map((card) => {
        let size = card.size;
        const cand = body.notificationSizes[card.id] ?? body.notificationSizes[String(card.id).slice(2)];
        if (cand != null && NOTIFICATION_SIZE_PRESETS.has(String(cand))) size = String(cand);
        return { ...card, size };
      });
      const persisted = persistNotificationCards(nextNotifs);
      if (!persisted.ok) {
        res.writeHead(400, { "Content-Type": "application/json" });
        return res.end(JSON.stringify({ ok: false, error: persisted.error }));
      }
      notifs = nextNotifs;
      reconciled = reconcileFavoritesLayout(deviceIds, cards, reconciled, times, notifs);
    }
    if (body.htmlSizes != null) {
      const nextHtmlSizes = {};
      const previousHtmlSizes = state.config.htmlSizes || {};
      const activeHtmlIds = new Set(reconciled.map(htmlIdFromLayoutKey).filter(Boolean));
      for (const id of activeHtmlIds) {
        let size = "tall";
        if (Object.hasOwn(body.htmlSizes, id)) {
          const candidate = String(body.htmlSizes[id]).trim();
          if (HTML_SIZE_PRESETS.has(candidate)) size = candidate;
        } else {
          const previous = String(previousHtmlSizes[id] || "").trim();
          if (HTML_SIZE_PRESETS.has(previous)) size = previous;
        }
        nextHtmlSizes[id] = size;
      }
      state.config.htmlSizes = nextHtmlSizes;
    } else {
      const activeHtmlIds = new Set(reconciled.map(htmlIdFromLayoutKey).filter(Boolean));
      state.config.htmlSizes = Object.fromEntries(
        Object.entries(state.config.htmlSizes || {}).filter(([id]) => activeHtmlIds.has(id))
      );
    }
    if (body.htmlZooms != null) {
      const nextHtmlZooms = {};
      const previousHtmlZooms = state.config.htmlZooms || {};
      const activeHtmlIds = new Set(reconciled.map(htmlIdFromLayoutKey).filter(Boolean));
      for (const id of activeHtmlIds) {
        let zoom = 100;
        if (Object.hasOwn(body.htmlZooms, id)) {
          const candidate = Number(body.htmlZooms[id]);
          if (HTML_ZOOM_PRESETS.has(candidate)) zoom = candidate;
        } else {
          const previous = Number(previousHtmlZooms[id]);
          if (HTML_ZOOM_PRESETS.has(previous)) zoom = previous;
        }
        nextHtmlZooms[id] = zoom;
      }
      state.config.htmlZooms = nextHtmlZooms;
    } else {
      const activeHtmlIds = new Set(reconciled.map(htmlIdFromLayoutKey).filter(Boolean));
      state.config.htmlZooms = Object.fromEntries(
        Object.entries(state.config.htmlZooms || {}).filter(([id]) => activeHtmlIds.has(id))
      );
    }
    if (body.htmlTitles != null) {
      const nextHtmlTitles = {};
      const activeHtmlIds = new Set(reconciled.map(htmlIdFromLayoutKey).filter(Boolean));
      for (const id of activeHtmlIds) {
        if (!Object.hasOwn(body.htmlTitles, id)) continue;
        const title = normalizeHtmlTileTitle(body.htmlTitles[id], id.split(":").slice(1).join(":"));
        if (!title) continue;
        const tile = state.htmlTiles.find((candidate) => String(candidate.id) === id);
        const live = normalizeHtmlTileTitle(tile?.title, id.split(":").slice(1).join(":"));
        if (live && title === live) continue;
        nextHtmlTitles[id] = title;
      }
      state.config.htmlTitles = nextHtmlTitles;
    } else {
      const activeHtmlIds = new Set(reconciled.map(htmlIdFromLayoutKey).filter(Boolean));
      state.config.htmlTitles = Object.fromEntries(
        Object.entries(state.config.htmlTitles || {}).filter(([id]) => activeHtmlIds.has(id))
      );
    }
    res.writeHead(200, { "Content-Type": "application/json" });
    return res.end(JSON.stringify({
      ok: true,
      favorites: deviceIds,
      sizes: state.config.favoriteSizes || {},
      embedCards: cards,
      timeCards: times,
      notificationCards: notifs,
      htmlSizes: state.config.htmlSizes || {},
      htmlZooms: state.config.htmlZooms || {},
      htmlTitles: state.config.htmlTitles || {},
      favoritesLayout: reconciled,
    }));
  }
  if (p.startsWith("/synagogue")) {
    const auth = requireDashAuth(res, url, null);
    if (!auth) return;
    const sub = p.replace(/^\/synagogue\/?/, "");
    let body = null;
    if (req.method !== "GET") {
      try { body = await readJsonBody(req); } catch { body = {}; }
    }
    const op = sub === "preview" ? "preview" : sub === "skip" ? "skip" : sub === "save" ? "save" : "status";
    if ((op === "save" || op === "skip" || op === "preview") && body?.revision != null && Number(body.revision) !== synagoguePreviewState.revision) {
      res.writeHead(200, { "Content-Type": "application/json", "Cache-Control": "no-store" });
      return res.end(JSON.stringify({ ok: false, error: "Changed on another device. Reload.", revision: synagoguePreviewState.revision }));
    }
    if (sub === "skip" && body && !body.op) body.op = "skip";
    try {
      const ics = await synagoguePreviewIcs(synagoguePreviewState.config, body);
      const data = await synagoguePreviewCall({
        op,
        tz: state.hubTimeZone,
        now: Number(process.env.SYNAGOGUE_PREVIEW_AT) || Date.now(),
        revision: synagoguePreviewState.revision,
        config: synagoguePreviewState.config,
        body,
        ics,
        demo: true,
      agendaDays: [7, 14, 21].includes(Number(url.searchParams.get("days"))) ? Number(url.searchParams.get("days")) : 7,
      });
      if (data?.config && (op === "save" || op === "skip")) {
        synagoguePreviewState.config = data.config;
        synagoguePreviewState.revision += 1;
        data.revision = synagoguePreviewState.revision;
      } else if (data && !synagoguePreviewState.config && data.config) {
        synagoguePreviewState.config = data.config;
        data.revision = synagoguePreviewState.revision;
      } else if (data) {
        data.revision = synagoguePreviewState.revision;
      }
      const client = data && typeof data === "object" ? { ...data } : data;
      if (client && typeof client === "object") delete client.config;
      res.writeHead(200, { "Content-Type": "application/json", "Cache-Control": "no-store" });
      return res.end(JSON.stringify(client));
    } catch (err) {
      res.writeHead(500, { "Content-Type": "application/json" });
      return res.end(JSON.stringify({ ok: false, error: err.message || "Synagogue preview failed" }));
    }
  }
  if (p.startsWith("/holidays")) {
    const sub = p.replace(/^\/holidays\/?/, "");
    let body = null;
    if (req.method !== "GET") {
      try { body = await readJsonBody(req); } catch { body = {}; }
    }
    if (sub === "save" && body) {
      if (body.revision != null && Number(body.revision) !== state.holiday.revision) {
        res.writeHead(409, { "Content-Type": "application/json" });
        return res.end(JSON.stringify({ ok: false, error: "Changed on another device — reload.", revision: state.holiday.revision }));
      }
      if (body.settings) state.holiday.settings = { ...state.holiday.settings, ...body.settings };
      if (body.pauseOccasion) {
        const id = String(body.pauseOccasion);
        const list = state.holiday.pausedOccasions || [];
        state.holiday.pausedOccasions = list.includes(id) ? list.filter((x) => x !== id) : [...list, id];
      }
      if (body.spanId && body.clearOnce) {
        const id = String(body.spanId);
        state.holiday.spanOverrides = { ...(state.holiday.spanOverrides || {}) };
        delete state.holiday.spanOverrides[id];
      } else if (body.spanId && body.once && body.template) {
        const id = String(body.spanId);
        state.holiday.spanOverrides = { ...(state.holiday.spanOverrides || {}), [id]: body.template };
      } else if (body.occasion && body.choice) {
        state.holiday.occasions[body.occasion] = body.choice || "own";
        if (body.template) state.holiday.templates[body.occasion] = body.template;
      }
      state.holiday.revision += 1;
    }
    if (sub === "skip" && body?.spanId) {
      const id = String(body.spanId);
      if (body.undo) state.holiday.skipped = state.holiday.skipped.filter((x) => x !== id);
      else if (!state.holiday.skipped.includes(id)) state.holiday.skipped.push(id);
      state.holiday.revision += 1;
    }
    if (url.searchParams.get("missed") === "1") state.holiday.showMissed = true;
    const payload = holidayPreviewPayload(body && sub === "preview" ? body : null);
    if (sub === "preview") {
      const wantedId = body?.spanId ? String(body.spanId) : "";
      const wanted = body?.occasion;
      const span = wantedId
        ? (payload.spans.find((s) => s.id === wantedId) || null)
        : (payload.spans.find((s) => (s.days || []).some((d) => d.occasion === wanted)) || payload.spans[0] || null);
      res.writeHead(200, { "Content-Type": "application/json" });
      return res.end(JSON.stringify({ ok: true, apiVersion: HOLIDAY_API_VERSION, tz: "America/New_York", span, warnings: span?.warnings || [] }));
    }
    const split = partitionHolidayList(payload);
    if (sub === "later") {
      const spanId = url.searchParams.get("span");
      if (spanId) {
        const span = split.laterSpans.find((s) => s.id === spanId) || null;
        res.writeHead(200, { "Content-Type": "application/json" });
        return res.end(JSON.stringify(span
          ? { ok: true, apiVersion: payload.apiVersion, tz: payload.tz, now: payload.now, revision: payload.revision, span }
          : { ok: false, error: "That holiday is no longer on the calendar.", revision: payload.revision, apiVersion: payload.apiVersion }));
      }
      res.writeHead(200, { "Content-Type": "application/json" });
      return res.end(JSON.stringify({
        ok: true,
        apiVersion: payload.apiVersion,
        tz: payload.tz,
        now: payload.now,
        revision: payload.revision,
        rows: split.laterRows.map((row) => {
          const span = split.laterSpans.find((s) => s.id === row.spanId);
          return { ...row, deviceCount: devicesInActions(span?.actions || []).length };
        }),
        spans: split.laterSpans.map((span) => ({
          id: span.id,
          name: span.name,
          start: span.start,
          end: span.end,
          occasion: span.occasion,
          days: span.days,
          skipped: span.skipped === true,
          paused: span.paused === true,
          once: span.once === true,
        })),
        laterCount: split.laterRows.length,
      }));
    }
    payload.rows = split.nearRows;
    payload.spans = split.nearSpans;
    payload.laterCount = split.laterRows.length;
    res.writeHead(200, { "Content-Type": "application/json" });
    return res.end(JSON.stringify(payload));
  }
  // ---------- scheduler mock ----------
  if (p.startsWith("/schedules")) {
    if (!schedulerMockEnabled()) return sendSchedulerDisabled(res);
    const sub = p.replace(/^\/schedules\/?/, "");
    if (req.method === "GET" && (sub === "" || sub === "/")) {
      if (url.searchParams.get("fail") === "1") {
        res.writeHead(500, { "Content-Type": "application/json" });
        return res.end(JSON.stringify({ ok: false, error: "schedule store unreadable" }));
      }
      res.writeHead(200, { "Content-Type": "application/json" });
      return res.end(JSON.stringify({ ok: true, schedules: mockSchedulesList() }));
    }
    let body;
    try { body = await readJsonBody(req); } catch {
      res.writeHead(400, { "Content-Type": "application/json" });
      return res.end('{"ok":false,"error":"invalid json"}');
    }
    if (sub === "save") {
      const id = body?.id || ("sc-" + Date.now() + "-" + Math.floor(Math.random() * 100000));
      const existing = state.schedules.find((s) => s.id === id);
      const s = mockNormalizeSchedule(body, id, existing);
      const validationError = validateSchedulePayload(s) || mockUnknownDeviceError(s) || modeCycleError(state.schedules, s);
      if (validationError) {
        res.writeHead(422, { "Content-Type": "application/json" });
        return res.end(JSON.stringify({ ok: false, error: validationError, schedules: mockSchedulesList() }));
      }
      mockRecomputeNextFire(s);
      if (s.enabled && (s.trigger?.kind === "daily" || s.trigger?.kind === "weekly") && scheduleTriggerWhen(s.trigger) === "clock") {
        const cron = scheduleCronForTrigger(s.trigger.kind, s.trigger.time, s.trigger.days);
        if (!cron || s.nextFire == null) {
          res.writeHead(422, { "Content-Type": "application/json" });
          return res.end(JSON.stringify({ ok: false, error: "could not compute next run time", schedules: mockSchedulesList() }));
        }
      }
      if (existing) Object.assign(existing, s);
      else state.schedules.push(s);
      res.writeHead(200, { "Content-Type": "application/json" });
      return res.end(JSON.stringify({ ok: true, id, schedules: mockSchedulesList() }));
    }
    if (sub === "delete") {
      const id = body?.id;
      state.schedules = state.schedules.filter((s) => s.id !== id);
      res.writeHead(200, { "Content-Type": "application/json" });
      return res.end(JSON.stringify({ ok: true, id, schedules: mockSchedulesList() }));
    }
    if (sub === "toggle") {
      const id = body?.id;
      const s = state.schedules.find((x) => x.id === id);
      if (!s) {
        res.writeHead(404, { "Content-Type": "application/json" });
        return res.end('{"ok":false,"error":"not found"}');
      }
      if (!s.enabled) {
        const validationError = validateSchedulePayload({ ...s, enabled: true });
        if (validationError) {
          res.writeHead(422, { "Content-Type": "application/json" });
          return res.end(JSON.stringify({ ok: false, error: validationError, schedules: mockSchedulesList() }));
        }
      }
      const prior = { ...s, trigger: { ...s.trigger }, action: { ...s.action } };
      s.enabled = !s.enabled;
      s.skipAt = null;
      const cycleErr = modeCycleError(state.schedules);
      if (cycleErr) {
        s.enabled = !s.enabled;
        res.writeHead(422, { "Content-Type": "application/json" });
        return res.end(JSON.stringify({ ok: false, error: cycleErr, schedules: mockSchedulesList() }));
      }
      mockRecomputeNextFire(s);
      if (s.enabled && (s.trigger?.kind === "daily" || s.trigger?.kind === "weekly") && scheduleTriggerWhen(s.trigger) === "clock" && s.nextFire == null) {
        Object.assign(s, prior);
        mockRecomputeNextFire(s);
        res.writeHead(422, { "Content-Type": "application/json" });
        return res.end(JSON.stringify({ ok: false, error: "could not compute next run time", schedules: mockSchedulesList() }));
      }
      res.writeHead(200, { "Content-Type": "application/json" });
      return res.end(JSON.stringify({ ok: true, id, enabled: s.enabled, schedules: mockSchedulesList() }));
    }
    if (sub === "skip") {
      const s = state.schedules.find((x) => x.id === body?.id);
      const ok = !!s && (!body.skip || (!!s.enabled && !!s.nextFire));
      if (ok) s.skipAt = body.skip ? s.nextFire : null;
      res.writeHead(ok ? 200 : s ? 422 : 404, { "Content-Type": "application/json" });
      return res.end(JSON.stringify({ ok, error: ok ? undefined : s ? "This schedule has no next run to skip" : "not found", schedules: mockSchedulesList() }));
    }
    if (sub === "upload") {
      const items = mockBundleItems(body);
      if (!items) {
        res.writeHead(400, { "Content-Type": "application/json" });
        return res.end(JSON.stringify({ ok: false, error: "expected a schedules array" }));
      }
      const skipped = [];
      const importedIds = new Set();
      for (const raw of items) {
        if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
          skipped.push({ name: "", error: "each schedule must be an object" });
          continue;
        }
        const named = mockApplyDeviceNames(raw);
        if (named.error) {
          skipped.push({ name: String(raw.name || ""), error: named.error });
          continue;
        }
        const name = String(raw.name || "").trim();
        const same = name
          ? state.schedules.filter((s) => String(s.name || "").trim().toLowerCase() === name.toLowerCase())
          : [];
        if (same.length > 1) {
          skipped.push({ name, error: "more than one schedule is named " + name });
          continue;
        }
        const id = (raw.id && String(raw.id).trim()) || (same.length === 1 ? same[0].id : ("sc-" + Date.now() + "-" + Math.floor(Math.random() * 100000)));
        const existing = state.schedules.find((s) => s.id === id);
        const prepared = {
          ...raw,
          action: named.action,
          enabled: raw.enabled == null ? true : (raw.enabled === true || String(raw.enabled).toLowerCase() === "true"),
        };
        const s = mockNormalizeSchedule(prepared, id, existing);
        const validationError = validateSchedulePayload(s) || mockUnknownDeviceError(s) || modeCycleError(state.schedules, s);
        if (validationError) {
          skipped.push({ name: s.name, error: validationError });
          continue;
        }
        mockRecomputeNextFire(s);
        if (existing) Object.assign(existing, s);
        else state.schedules.push(s);
        importedIds.add(String(id));
      }
      const imported = importedIds.size;
      if (!imported) {
        res.writeHead(422, { "Content-Type": "application/json" });
        return res.end(JSON.stringify({
          ok: false,
          error: skipped[0]?.error || "nothing to import",
          imported: 0,
          skipped,
          schedules: mockSchedulesList(),
        }));
      }
      res.writeHead(200, { "Content-Type": "application/json" });
      return res.end(JSON.stringify({ ok: true, imported, skipped, schedules: mockSchedulesList() }));
    }
    if (sub === "test") {
      const forced = body?.simulateResult;
      const lastResult = forced === "missing"
        ? { ok: false, attempted: 1, succeeded: 0, missing: ["999999"], failed: [] }
        : forced === "failed"
          ? { ok: false, attempted: 1, succeeded: 0, missing: [], failed: ["1"] }
          : { ok: true, attempted: 1, succeeded: 1, missing: [], failed: [] };
      res.writeHead(200, { "Content-Type": "application/json" });
      return res.end(JSON.stringify({
        ok: lastResult.ok,
        ...(lastResult.ok ? {} : { error: forced === "missing" ? "1 missing, no actions succeeded" : "1 failed, no actions succeeded" }),
        lastResult,
      }));
    }
  }
  res.writeHead(404, { "Content-Type": "text/plain" });
  res.end("not found");
});

// ---------- scheduler mock helpers ----------
function mockFmtClockTime(time24) {
  const t = String(time24 || "").trim();
  if (!t || state.schedUse24Hour) return t;
  const m = /^(\d{1,2}):(\d{2})$/.exec(t);
  if (!m) return t;
  let h = Number(m[1]);
  const min = Number(m[2]);
  let h12 = h % 12;
  if (h12 === 0) h12 = 12;
  return h12 + ":" + String(min).padStart(2, "0") + " " + (h < 12 ? "AM" : "PM");
}

function mockFmtDateTimeLocal(at) {
  const s = String(at || "").trim();
  if (!s || state.schedUse24Hour) return s;
  const d = new Date(s.length >= 16 ? s.substring(0, 16) : s);
  if (isNaN(d.getTime())) return s;
  return d.toLocaleString([], { month: "short", day: "numeric", year: "numeric", hour: "numeric", minute: "2-digit", hour12: true });
}

function mockScheduleSummary(s) {
  const tr = s?.trigger || {};
  const when = tr.when || "clock";
  if (tr.kind === "daily") {
    if (when !== "clock") return "Daily " + mockSunLabel(when, tr.offsetMin);
    return "Daily " + mockFmtClockTime(tr.time || "");
  }
  if (tr.kind === "weekly") {
    const days = (tr.days || []).join(",");
    if (when !== "clock") return "Weekly " + days + " " + mockSunLabel(when, tr.offsetMin);
    return "Weekly " + days + " " + mockFmtClockTime(tr.time || "");
  }
  if (tr.kind === "once") return "Once " + mockFmtDateTimeLocal(tr.at || "");
  if (tr.kind === "mode") return "When mode is " + (tr.mode || "");
  return tr.kind || "";
}

function mockNormalizeAction(action) {
  if (!action) return { target: "lights", states: [] };
  const target = String(action.target || "lights");
  if (target === "thermostats") return { target: "thermostats", devices: action.devices, ...thermostatSettingNormalized(action) };
  if (target === "locks" || target === "blinds" || target === "fans") {
    const normalized = deviceStatesNormalized(target, action.states);
    if (normalized.error) return { target, states: scheduleStateList(action.states) };
    if (target === "blinds") {
      for (const st of normalized.states) {
        const shade = (state.windowShades || []).find((s) => String(s.i) === String(st.id));
        if (shade && !shade.hasPos) delete st.position;
      }
    }
    if (target === "fans") {
      for (const st of normalized.states) {
        if (st.on !== true || !st.speed) continue;
        const fan = (state.ceilingFans || []).find((f) => String(f.i) === String(st.id));
        if (!fan) continue;
        const match = scheduleFanSpeedMatch(fan.supSp, st.speed);
        if (match) st.speed = match;
      }
    }
    return { target, states: normalized.states };
  }
  return action;
}

function mockNormalizeSchedule(body, id, existing) {
  const tr = body?.trigger || {};
  let when = String(tr.when || "clock").toLowerCase();
  if (when !== "sunrise" && when !== "sunset") when = "clock";
  const validDays = new Set(WEEKLY_DAY_NAMES);
  const days = Array.isArray(tr.days)
    ? tr.days.map((d) => String(d || "").trim().toUpperCase()).filter((d) => validDays.has(d))
    : [];
  const kind = tr.kind || "daily";
  const s = {
    id,
    name: (body?.name || "").trim() || ("Schedule " + (state.schedules.length + 1)),
    enabled: body?.enabled !== false,
    trigger: {
      kind,
      when,
      time: when === "clock" ? (tr.time || "19:30") : "",
      offsetMin: when === "clock" ? 0 : scheduleOffsetMin(tr),
      days: kind === "weekly" ? days : [],
      at: tr.at || "",
      mode: tr.mode || "",
    },
    onlyInModes: kind === "mode" ? [] : (body?.onlyInModes || []),
    action: mockNormalizeAction(body?.action),
    lastFired: existing?.lastFired ?? null,
    lastResult: existing?.lastResult ?? null,
    nextFire: null,
    ts: Date.now(),
  };
  return s;
}

function mockBundleItems(body) {
  if (Array.isArray(body)) return body;
  if (body && Array.isArray(body.schedules)) return body.schedules;
  if (body && (body.trigger || body.action)) return [body];
  return null;
}

function mockResolveDeviceToken(token, devices) {
  let id = null;
  let name = null;
  if (token && typeof token === "object") {
    if (token.id != null && String(token.id).trim()) id = String(token.id).trim();
    else name = String(token.name || token.label || "").trim();
  } else {
    const text = String(token ?? "").trim();
    if (!text) return { error: "device needs a name or id" };
    if (/^\d+$/.test(text)) id = text;
    else name = text;
  }
  const list = devices || [];
  if (id) {
    const dev = list.find((d) => String(d.i) === id);
    if (!dev) return { error: "device " + id + " is not selected in this app" };
    return { id: dev.i };
  }
  if (!name) return { error: "device needs a name or id" };
  const label = (d) => String(d.n || "");
  const exact = list.filter((d) => label(d) === name);
  if (exact.length === 1) return { id: exact[0].i };
  const folded = list.filter((d) => label(d).toLowerCase() === name.toLowerCase());
  if (folded.length === 1) return { id: folded[0].i };
  const needle = name.toLowerCase();
  const partial = list.filter((d) => label(d).toLowerCase().includes(needle));
  if (partial.length === 1) return { id: partial[0].i };
  const pool = partial.length ? partial : (folded.length ? folded : exact);
  if (!pool.length) return { error: "no device named " + name };
  return { error: "more than one device matches " + name + ": " + pool.slice(0, 8).map(label).join(", ") };
}

function mockApplyDeviceNames(raw) {
  const action = raw?.action && typeof raw.action === "object" ? { ...raw.action } : {};
  const target = String(action.target || "lights");
  if (target === "lights" || target === "outlets") {
    const devices = target === "lights" ? state.devices : state.outlets;
    const states = Array.isArray(action.states) ? action.states.map((st) => ({ ...st })) : null;
    if (!states) return { action };
    const next = [];
    for (const st of states) {
      if (!st || typeof st !== "object") return { error: "each device state must be an object" };
      const token = st.id != null && String(st.id).trim() ? st.id : (st.name || st.label);
      const resolved = mockResolveDeviceToken(token, devices);
      if (resolved.error) return { error: resolved.error };
      next.push({ ...st, id: resolved.id });
    }
    action.states = next;
  } else if (target === "thermostats") {
    const list = Array.isArray(action.devices) ? action.devices : (action.devices != null && String(action.devices).trim() ? [action.devices] : []);
    const ids = [];
    for (const item of list) {
      const resolved = mockResolveDeviceToken(item, state.thermostats);
      if (resolved.error) return { error: resolved.error };
      ids.push(String(resolved.id));
    }
    action.devices = ids;
  } else if (target === "locks" || target === "blinds" || target === "fans") {
    const devices = target === "locks" ? state.locks : target === "blinds" ? state.windowShades : state.ceilingFans;
    const states = scheduleStateList(action.states).map((st) => ({ ...st }));
    if (!states.length && action.states == null) return { action };
    const next = [];
    for (const st of states) {
      const token = st.id != null && String(st.id).trim() ? st.id : (st.name || st.label);
      const resolved = mockResolveDeviceToken(token, devices);
      if (resolved.error) return { error: resolved.error };
      next.push({ ...st, id: resolved.id });
    }
    action.states = next;
  }
  return { action };
}

function mockUnknownDeviceError(s) {
  const ac = s?.action || {};
  const target = String(ac.target || "");
  if (target === "lights") {
    const ids = new Set((state.devices || []).map((d) => String(d.i)));
    for (const st of ac.states || []) {
      if (st?.id != null && !ids.has(String(st.id))) return "device " + st.id + " is not available in the lights picker";
    }
  } else if (target === "outlets") {
    const ids = new Set((state.outlets || []).map((d) => String(d.i)));
    for (const st of ac.states || []) {
      if (st?.id != null && !ids.has(String(st.id))) return "device " + st.id + " is not available in the outlets picker";
    }
  } else if (target === "thermostats") {
    const ids = new Set((state.thermostats || []).map((d) => String(d.i)));
    const raw = Array.isArray(ac.devices) ? ac.devices : (ac.devices != null && ac.devices !== "" ? [ac.devices] : []);
    for (const id of raw) {
      if (id != null && !ids.has(String(id))) return "thermostat " + id + " is not available in the thermostats picker";
    }
  } else if (target === "locks" || target === "blinds" || target === "fans") {
    const list = target === "locks" ? state.locks : target === "blinds" ? state.windowShades : state.ceilingFans;
    const ids = new Set((list || []).map((d) => String(d.i)));
    for (const st of scheduleStateList(ac.states)) {
      if (st?.id != null && !ids.has(String(st.id))) return "device " + st.id + " is not available in the " + target + " picker";
    }
    if (target === "fans") {
      for (const st of scheduleStateList(ac.states)) {
        if (st?.on !== true || !st.speed) continue;
        const fan = (list || []).find((d) => String(d.i) === String(st.id));
        if (fan && !scheduleFanSpeedMatch(fan.supSp, st.speed)) return "fan speed " + st.speed + " is not supported";
      }
    }
  }
  return null;
}

function mockRecomputeNextFire(s) {
  s.summary = mockScheduleSummary(s);
  recomputeNextFire(s, Date.now(), { sunProvider: mockSunProvider });
}

function mockSchedulesList() {
  return state.schedules.map((s) => ({
    id: s.id, name: s.name, enabled: s.enabled,
    summary: mockScheduleSummary(s),
    lastFired: s.lastFired, nextFire: s.nextFire, skipAt: s.skipAt || null, lastResult: s.lastResult || null,
    trigger: s.trigger, action: s.action,
    onlyInModes: s.onlyInModes || [],
    ts: s.ts,
  }));
}

const PREVIEW_SHUL_ICS = `BEGIN:VCALENDAR
BEGIN:VEVENT
UID:preview-mincha
SUMMARY:Weekday Mincha
DTSTART;TZID=America/Denver:20261014T174000
DTEND;TZID=America/Denver:20261014T181000
RRULE:FREQ=WEEKLY;BYDAY=MO,TU,WE,TH
END:VEVENT
BEGIN:VEVENT
UID:preview-board
SUMMARY:Board meeting
LOCATION:Ballroom
DTSTART;TZID=America/Denver:20261015T190000
DTEND;TZID=America/Denver:20261015T203000
RRULE:FREQ=WEEKLY;BYDAY=TH
END:VEVENT
BEGIN:VEVENT
UID:preview-kiddush
SUMMARY:Kiddush
DTSTART;TZID=America/Denver:20261017T120000
DTEND;TZID=America/Denver:20261017T130000
RRULE:FREQ=WEEKLY;BYDAY=SA
END:VEVENT
BEGIN:VEVENT
UID:preview-rental
SUMMARY:Rental - Cohen
LOCATION:Social hall
DTSTART;TZID=America/Denver:20261018T180000
DTEND;TZID=America/Denver:20261018T200000
END:VEVENT
END:VCALENDAR
`;

async function loadPreviewIcs(url) {
  const text = String(url || "");
  if (text === "https://preview.local/shul.ics") return PREVIEW_SHUL_ICS;
  if (!text.startsWith("https://")) return "";
  try {
    const res = await fetch(text, { redirect: "follow", signal: AbortSignal.timeout(8000) });
    if (!res.ok || !String(res.url || "").startsWith("https://")) return "";
    return await res.text();
  } catch {
    return "";
  }
}

async function synagoguePreviewIcs(config, body) {
  const list = [...(config?.calendars || [])];
  if ((body?.op === "calendar" || body?.op === "checkCalendar") && body.calendar?.id) {
    const incoming = { ...body.calendar };
    const idx = list.findIndex((cal) => cal.id === incoming.id);
    if (idx >= 0) list[idx] = { ...list[idx], ...incoming, url: incoming.url || list[idx].url };
    else list.push(incoming);
  }
  if (body?.op === "deleteCalendar" && body.id) {
    const id = String(body.id);
    for (let i = list.length - 1; i >= 0; i -= 1) if (list[i].id === id) list.splice(i, 1);
  }
  const ics = {};
  for (const cal of list) {
    if (!cal?.id || !cal.url) continue;
    ics[cal.id] = await loadPreviewIcs(cal.url);
  }
  return ics;
}

const synagoguePreviewState = { revision: 1, config: null };
let synagogueProc = null;
let synagogueQueue = Promise.resolve();
let synagogueBuf = "";
let synagogueWait = null;

function ensureSynagogueProc() {
  if (synagogueProc) return;
  // Attach the error listener before the child can fail. A missing `groovy`
  // binary emits "error" on the next tick, and with no listener Node exits.
  const proc = spawn("groovy", ["preview/verify-synagogue.groovy", "serve"], { cwd: root });
  proc.on("error", (err) => {
    if (synagogueProc === proc) synagogueProc = null;
    const wait = synagogueWait;
    synagogueWait = null;
    if (wait) wait.reject(new Error("Synagogue preview needs Groovy on PATH (" + (err.code || err.message) + ")"));
  });
  synagogueProc = proc;
  synagogueProc.stdout.setEncoding("utf8");
  synagogueProc.stderr.setEncoding("utf8");
  synagogueProc.stdout.on("data", (chunk) => {
    synagogueBuf += chunk;
    let nl = synagogueBuf.indexOf("\n");
    while (nl >= 0) {
      const line = synagogueBuf.slice(0, nl).trim();
      synagogueBuf = synagogueBuf.slice(nl + 1);
      if (line && synagogueWait) {
        const wait = synagogueWait;
        synagogueWait = null;
        try { wait.resolve(JSON.parse(line)); }
        catch (err) { wait.reject(err); }
      }
      nl = synagogueBuf.indexOf("\n");
    }
  });
  synagogueProc.on("exit", () => { synagogueProc = null; });
}

function synagoguePreviewCall(payload) {
  const run = synagogueQueue.catch(() => {}).then(() => new Promise((resolve, reject) => {
    ensureSynagogueProc();
    if (!synagogueProc) {
      reject(new Error("Synagogue preview needs Groovy on PATH"));
      return;
    }
    synagogueWait = { resolve, reject };
    try {
      synagogueProc.stdin.write(JSON.stringify(payload) + "\n");
    } catch (err) {
      synagogueWait = null;
      reject(err);
      return;
    }
    setTimeout(() => {
      if (synagogueWait && synagogueWait.resolve === resolve) {
        synagogueWait = null;
        reject(new Error("Synagogue preview timed out"));
      }
    }, 60000);
  }));
  // Keep later calls alive after one preview failure (for example, no Groovy).
  synagogueQueue = run.catch(() => {});
  return run;
}

const PORT = process.env.PORT || 4321;
server.listen(PORT, () => {
  console.log(`Preview: http://localhost:${PORT}/  (${state.devices.length} mock lights, ${state.thermostats?.length || 0} thermostats, ${state.locks?.length || 0} locks, ${state.music?.length || 0} music players, ${state.tempSensors?.length || 0} temp sensors, ${state.sensors?.length || 0} other sensors, ${state.valves?.length || 0} valves, ${state.rooms.length} rooms)`);
  console.log(`data payload: ${(JSON.stringify(state).length / 1024).toFixed(1)} KB`);
});
