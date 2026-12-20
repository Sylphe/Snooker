import "./upgrade84.mjs";
import "./scoring82.mjs";
import "./update81.mjs";
import "./exchange79.mjs";
import "./diagram-data.mjs";
import "./practice72.mjs";
import "./coach.mjs";
import "./health.mjs";
import "./comeback.mjs";
import "./smart-plan.mjs";
import "./forecast.mjs";
import "./performance.mjs";
import assert from "node:assert/strict";
import fs from "node:fs";
import {execFileSync} from "node:child_process";
import {APP_VERSION, APP_BUILD_TIMESTAMP} from "../modules/version.js";
import {createPressureSession,recordPressureEvent,undoPressureEvent} from "../modules/pressure.js";
import {elapsedMsFromState} from "../modules/session.js";

const read=file=>fs.readFileSync(file,"utf8");
const files=fs.readdirSync(".", {recursive:true}).filter(file=>!file.split(/[\\/]/).some(part=>[".git","node_modules","_site"].includes(part)));
const worker=read("service-worker.js");
const html=read("index.html");
const version=APP_VERSION.split("-")[0];
assert.ok(worker.includes(JSON.stringify(APP_VERSION)));
assert.ok(html.includes(version+" · Build "+APP_BUILD_TIMESTAMP));
for(const file of files) {
  if(file.endsWith(".json")) JSON.parse(read(file));
  if(!file.endsWith(".js")) continue;
  execFileSync(process.execPath,["--check",file]);
  const source=read(file);
  assert.ok(!source.includes("indexedDB.deleteDatabase("),file);
  if(file!=="service-worker.js")
    assert.ok(worker.includes("./"+file.replaceAll("\\","/")+"?v="+version+'"'),file);
}
for(const file of ["app.js","modules/app-core.js","modules/forecast.js","modules/smart-plan.js","service-worker.js","index.html"])
  for(const [,v] of read(file).replaceAll('manifest.json?v=8.1.0','manifest.json').matchAll(/\?v=([\d.]+)/g)) assert.equal(v,version,file);
assert.equal(elapsedMsFromState(1000,2500,3500),5000);
const first=recordPressureEvent(createPressureSession({routineId:"test"}),"make");
const restored=undoPressureEvent(recordPressureEvent(first,"miss"));
assert.deepEqual([restored.attempts,restored.makes,restored.misses,restored.streak],[1,1,0,1]);
console.log("OK syntax, JSON, release versions, offline assets, timer and pressure undo");

// The installed Android app checks the original manifest URL across upgrades.
assert(html.includes('href="manifest.json?v=8.1.0"')&&worker.includes("manifest.json?v=8.1.0"));
for(const icon of JSON.parse(read("manifest.json")).icons)assert(fs.existsSync(icon.src)&&worker.includes(icon.src));
