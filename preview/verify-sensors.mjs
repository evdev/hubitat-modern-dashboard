#!/usr/bin/env node
// Smoke-test sensor + valve API shapes against the local preview server.
// Run:  node preview/verify-sensors.mjs

import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { buildMergedSensorCard, sensorCardFilterTypes, sensorTemperatureReading, climateSensorsByRoom } from "./merge-sensor-card.mjs";
import { filterSensorExForType, sensorLastEventLine, sensorCardFootText, mockSensorExFooter } from "./sensor-ex-display.mjs";
import { unlockPreview as previewUnlock } from "./preview-auth.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const PORT = String(18000 + Math.floor(Math.random() * 2000));

const failures = [];

function fail(msg) {
  failures.push(msg);
  console.error("FAIL:", msg);
}

function ok(msg) {
  console.log("ok:", msg);
}

function assert(cond, msg) {
  if (!cond) fail(msg);
  else ok(msg);
}

async function wait(ms) {
  await new Promise((r) => setTimeout(r, ms));
}

let dashSessionQuery = "";

async function getJson(path) {
  const sep = path.includes("?") ? "&" : "?";
  const url = dashSessionQuery
    ? `http://127.0.0.1:${PORT}${path}${sep}${dashSessionQuery}`
    : `http://127.0.0.1:${PORT}${path}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`${path} -> HTTP ${res.status}`);
  return res.json();
}

async function waitForServer(child) {
  for (let i = 0; i < 40; i++) {
    if (child.exitCode != null) throw new Error("preview server exited early");
    try {
      await getJson("/auth/status");
      return;
    } catch {
      await wait(100);
    }
  }
  throw new Error("preview server did not become ready");
}

async function unlockPreview() {
  dashSessionQuery = await previewUnlock(PORT);
}

async function main() {
  const child = spawn("node", ["preview/server.mjs"], {
    cwd: root,
    env: { ...process.env, PORT },
    stdio: ["ignore", "pipe", "pipe"],
  });

  try {
    await waitForServer(child);
    await unlockPreview();
    const data = await getJson("/data");

    assert(Array.isArray(data.tempSensors) && data.tempSensors.length >= 1, "tempSensors present");
    assert(Array.isArray(data.sensors) && data.sensors.length >= 1, "sensors present");
    assert(Array.isArray(data.valves) && data.valves.length >= 2, "valves present");

    const types = new Set(data.sensors.map((s) => s.t));
    for (const t of ["motion", "shock", "contact", "leak", "presence", "humidity", "illuminance", "smoke", "generic"]) {
      assert(types.has(t), `sensor type "${t}" in /data`);
    }

    for (const s of data.tempSensors) {
      assert(s.temp != null && !Number.isNaN(Number(s.temp)), `temp sensor ${s.i} has numeric temp`);
      assert(Array.isArray(s.ex), `temp sensor ${s.i} has ex[] array`);
    }
    const contactJunk = data.sensors.find((s) => s.i === 2101);
    assert(contactJunk?.ex?.some((e) => e.k === "enrollment"), "contact mock includes enrollment junk in raw ex[]");
    const contactFiltered = filterSensorExForType(contactJunk.ex, contactJunk.t);
    assert(!contactFiltered.some((e) => e.k === "enrollment"), "typed sensor ex[] filters enrollment");
    const contactFoot = sensorCardFootText(contactJunk, mockSensorExFooter(contactJunk));
    assert(!/enroll/i.test(contactFoot), "contact footer never shows enrollment");
    assert(sensorLastEventLine(contactJunk).includes("Last activity"), "contact last-activity label");
    const leak = data.sensors.find((s) => s.i === 2104);
    assert(leak?.le != null && leak.le > 0, "leak sensor exposes last event timestamp");
    const leakFoot = sensorCardFootText(leak, mockSensorExFooter(leak));
    assert(!/enroll/i.test(leakFoot), "leak footer never shows enrollment");
    assert(sensorLastEventLine(leak).includes("Last activity"), "leak last-activity label");

    const motionMulti = data.sensors.find((s) => s.i === 2103);
    assert(motionMulti && motionMulti.ex.filter((e) => e.k !== "battery").length >= 3, "motion multisensor carries multiple secondary readings");
    assert(motionMulti?.le != null && motionMulti.le > 0, "motion sensor exposes last event timestamp");
    const contact = data.sensors.find((s) => s.i === 2101);
    assert(contact?.le != null && contact.le > 0, "contact sensor exposes last event timestamp");
    const shock = data.sensors.find((s) => s.i === 2110);
    assert(shock?.le != null && shock.le > 0, "shock sensor exposes last event timestamp");
    const tempOnlyMulti = data.tempSensors.find((s) => s.i === 2010);
    assert(tempOnlyMulti?.ex?.some((e) => e.k === "humidity"), "temp-only multisensor exposes humidity in ex[]");
    const genericMulti = data.sensors.find((s) => s.i === 2199);
    assert(genericMulti && genericMulti.ex.length >= 4, "generic multisensor exposes expanded ex[]");
    for (const s of data.sensors) {
      assert(s.v != null && s.v !== "", `sensor ${s.i} (${s.t}) has primary value`);
      assert(Array.isArray(s.ex), `sensor ${s.i} has ex[] array`);
    }
    for (const v of data.valves) {
      assert(v.st != null && v.st !== "", `valve ${v.i} has st`);
    }

    const dualTemp = data.tempSensors.find((t) => t.i === 2105);
    const dualHum = data.sensors.find((s) => s.i === 2105 && s.t === "humidity");
    assert(dualTemp && dualHum, "dual temp+humidity device in both arrays");
    const mergedHum = buildMergedSensorCard(dualTemp, dualHum);
    assert(mergedHum.t === "temp", "merged temp+humidity card is temperature-primary");
    assert(mergedHum.ex.some((e) => e.k === "humidity" && e.v === dualHum.v), "merged card carries humidity as secondary");
    const mergedHumTypes = sensorCardFilterTypes(mergedHum);
    assert(mergedHumTypes.has("temp") && mergedHumTypes.has("humidity"), "temp+humidity tile counts in both filter categories");

    const dualIllTemp = data.tempSensors.find((t) => t.i === 2106);
    const dualIll = data.sensors.find((s) => s.i === 2106 && s.t === "illuminance");
    assert(dualIllTemp && dualIll, "dual temp+illuminance device in both arrays");
    const mergedIll = buildMergedSensorCard(dualIllTemp, dualIll);
    assert(mergedIll.t === "temp", "merged temp+illuminance card is temperature-primary");
    assert(mergedIll.ex.some((e) => e.k === "illuminance" && e.v === dualIll.v), "merged card carries illuminance as secondary");

    const dualGenericTemp = data.tempSensors.find((t) => t.i === 2199);
    const dualGeneric = data.sensors.find((s) => s.i === 2199 && s.t === "generic");
    assert(dualGenericTemp && dualGeneric, "dual temp+generic device in both arrays");
    const mergedGeneric = buildMergedSensorCard(dualGenericTemp, dualGeneric);
    assert(mergedGeneric.t === "generic", "merged temp+generic card keeps generic primary");
    assert(mergedGeneric.ex.some((e) => e.k === "temperature" && e.v === dualGenericTemp.temp), "merged generic card folds temperature into ex[]");
    const mergedGenericTypes = sensorCardFilterTypes(mergedGeneric);
    assert(mergedGenericTypes.has("generic") && mergedGenericTypes.has("temp"), "temp+generic tile counts in both filter categories");

    const motionClimate = sensorTemperatureReading(motionMulti);
    assert(motionClimate && Math.round(motionClimate.temp) === 68, "motion multisensor temperature reading for Lights room climate");
    const climateByRoom = climateSensorsByRoom(data.tempSensors, data.sensors);
    const garageClimate = climateByRoom.get(6);
    assert(garageClimate?.some((s) => s.i === 2103), "Garage room climate falls back to motion multisensor 2103");
    const kitchenClimate = climateByRoom.get(2);
    assert(kitchenClimate?.some((s) => s.i === 2001), "Kitchen keeps dedicated temp sensor");
    assert(!kitchenClimate?.some((s) => s.i === 2108), "dedicated temp sensor is not overridden by other kitchen sensors");
    const dedicatedWins = climateSensorsByRoom(
      [{ i: 1, n: "Dedicated", r: 42, temp: 70, u: "F" }],
      [{ i: 2, n: "Motion", r: 42, t: "motion", ex: [{ k: "temperature", v: 68, u: "F" }] }],
    );
    assert(dedicatedWins.get(42)?.[0]?.i === 1, "dedicated temp sensor wins over motion extra in the same room");

    const motion = data.sensors.find((s) => s.t === "motion");
    const motionDev = await getJson(`/device?id=${motion.i}`);
    assert(motionDev.t === "motion" && motionDev.v != null && Array.isArray(motionDev.ex), "/device returns full sensor shape");

    const valve = data.valves[0];
    const valveBefore = (await getJson(`/device?id=${valve.i}`)).st;
    const openRes = await fetch(`http://127.0.0.1:${PORT}/cmd?id=${valve.i}&c=open&${dashSessionQuery}`);
    assert(openRes.ok, "valve open /cmd succeeds");
    const valveOpen = await getJson(`/device?id=${valve.i}`);
    assert(valveOpen.st === "open", "valve /device reflects open after /cmd");

    const closeRes = await fetch(`http://127.0.0.1:${PORT}/cmd?id=${valve.i}&c=close&${dashSessionQuery}`);
    assert(closeRes.ok, "valve close /cmd succeeds");
    const valveClosed = await getJson(`/device?id=${valve.i}`);
    assert(valveClosed.st === "closed", "valve /device reflects closed after /cmd");

    assert((data.config?.favorites || []).includes(valve.i), "mock favorites includes a valve");

    const favRes = await fetch(`http://127.0.0.1:${PORT}/favorites?ids=${valve.i}&${dashSessionQuery}`);
    assert(favRes.ok, "favorites endpoint accepts valve id");

    ok(`valve state exercised: ${valveBefore} -> ${valveOpen.st} -> ${valveClosed.st}`);

    const sessionQs = dashSessionQuery ? "&" + dashSessionQuery : "";
    const roomId = data.devices[0].r;
    const bulkOff = await fetch(`http://127.0.0.1:${PORT}/lights/bulk?cmd=off&scope=room&roomId=${roomId}${sessionQs}`);
    assert(bulkOff.ok, "room lights/bulk off succeeds");
    const afterOff = await getJson("/data");
    assert(afterOff.devices.filter((d) => d.r === roomId).every((d) => !d.s), "room lights are off after bulk off");
    const bulkOn = await fetch(`http://127.0.0.1:${PORT}/lights/bulk`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({ cmd: "on", scope: "room", roomId }),
    });
    assert(bulkOn.ok, "room lights/bulk on succeeds");
    const afterOn = await getJson("/data");
    assert(afterOn.devices.filter((d) => d.r === roomId).every((d) => d.s), "room lights are on after bulk on");

    const dimmer = data.devices.find((d) => d.r === roomId && d.d);
    assert(dimmer, "room has a dimmer to snapshot");
    const setLevel = await fetch(`http://127.0.0.1:${PORT}/cmd?id=${dimmer.i}&c=setLevel&v=37${sessionQs}`);
    assert(setLevel.ok, "setLevel before snapshot succeeds");
    const saveRes = await fetch(`http://127.0.0.1:${PORT}/snapshot/save`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({ scope: "room", roomId }),
    });
    const saveJson = await saveRes.json();
    assert(saveRes.ok && saveJson.ok && saveJson.count > 0, "snapshot save stores the room");
    const listed = await getJson("/data");
    assert(listed.snapshots?.["room:" + roomId]?.count === saveJson.count, "snapshot summary is on /data");
    await fetch(`http://127.0.0.1:${PORT}/cmd?id=${dimmer.i}&c=setLevel&v=80${sessionQs}`);
    const restoreRes = await fetch(`http://127.0.0.1:${PORT}/snapshot/restore?scope=room&roomId=${roomId}${sessionQs}`);
    assert(restoreRes.ok, "snapshot restore succeeds");
    const restoredDimmer = await getJson(`/device?id=${dimmer.i}`);
    assert(restoredDimmer.s === 1 && restoredDimmer.l === 37, "restore puts the saved level back");
    const missingSnap = await fetch(`http://127.0.0.1:${PORT}/snapshot/restore?scope=house${sessionQs}`);
    assert(missingSnap.status === 404, "restore without a snapshot is 404");

    const syn = await fetch(`http://127.0.0.1:${PORT}/synagogue${dashSessionQuery ? "?" + dashSessionQuery : ""}`);
    assert(syn.status === 200 || syn.status === 500, "synagogue preview answers instead of dropping the server, got HTTP " + syn.status);
    const stillUp = await fetch(`http://127.0.0.1:${PORT}/auth/status`);
    assert(stillUp.ok, "preview server stays up after a synagogue request");

    if (failures.length) {
      console.error(`\n${failures.length} verification failure(s)`);
      process.exitCode = 1;
    } else {
      console.log("\nAll sensor/valve preview checks passed.");
    }
  } finally {
    child.kill("SIGTERM");
  }
}

main().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
