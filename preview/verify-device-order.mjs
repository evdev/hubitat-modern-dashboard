#!/usr/bin/env node
// Devices with a number in their name are listed in number order.
// Run: node preview/verify-device-order.mjs

import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const read = (file) => readFileSync(join(root, file), "utf8");

function assert(cond, msg) {
  if (!cond) throw new Error(msg);
}

function functionSource(src, name) {
  const start = src.indexOf(`function ${name}(`);
  assert(start >= 0, `${name} missing`);
  const end = src.slice(start).match(/\n( *)\}\r?\n/);
  assert(end, `${name} has no end`);
  return src.slice(start, start + end.index + end[0].length);
}

const pre = read("src/app-pre.js");
const app = read("src/app.js");
const inRoom = ["stripRoomPrefix", "deviceTruncatedName", "compareDevicesInRoom", "sortDevicesInRoom"].map((n) => functionSource(pre, n)).join("\n");
const { sortDevicesInRoom, sortByRoomThenFullName } = new Function(`
  const roomLabel = (r) => "Room " + r;
  ${inRoom}
  ${functionSource(app, "compareByRoomThenFullName")}
  ${functionSource(app, "sortByRoomThenFullName")}
  return { sortDevicesInRoom, sortByRoomThenFullName };
`)();

const devs = ["Backyard Track 10", "Backyard Track 2", "Backyard Lamp", "Backyard Track 1"].map((n, i) => ({ i, n, r: 1 }));
const expected = "Backyard Lamp,Backyard Track 1,Backyard Track 2,Backyard Track 10";
const names = (list) => list.map((d) => d.n).join();
assert(names(sortDevicesInRoom(devs, "Backyard")) === expected, "lights in a room: " + names(sortDevicesInRoom(devs, "Backyard")));
assert(names(sortByRoomThenFullName(devs)) === expected, "device lists: " + names(sortByRoomThenFullName(devs)));

const pickers = app.match(/const byRoom = new Map\(\);\s+for \(const d of [^{]+\{/g) || [];
assert(pickers.length === 2 && pickers.every((p) => p.includes("sortByRoomThenFullName(")), "choosing devices for a schedule uses the same order");

console.log("Device order checks passed.");
