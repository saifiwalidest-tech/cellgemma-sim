import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  INTERVENTIONS,
  computeTargetGpnmb,
  computeCarTBinding,
  createInitialSimState,
  stepSimState,
  runVirtualScreen
} from "../sim-model.js";
import {
  VIDEO_DURATION,
  DUB_LANGUAGES,
  CHAPTERS,
  formatTimestamp,
  getChapterAtTime
} from "../explainer-data.js";

// 1. All 4 CellGemma intervention categories exist with valid candidates
assert.deepEqual(Object.keys(INTERVENTIONS).sort(), ["crispr", "cytokine", "molecule", "patient"]);

// 2. Baseline cancer cell evades CAR-T due to low GPNMB
const baseline = createInitialSimState();
for (let i = 0; i < 40; i++) stepSimState(baseline, 0.1);
assert.equal(Math.round(baseline.gpnmbPct), 8);
assert.ok(baseline.bindingPct < 10, `expected low CAR-T binding at baseline, got ${baseline.bindingPct}`);
assert.equal(Math.round(baseline.viabilityPct), 100);

// 3. Applying CellGemma small-molecule hit raises GPNMB, enables CAR-T synapse, and reduces tumor viability
const treated = createInitialSimState();
treated.category = "molecule";
treated.agentId = "cg-sensitizer-a";
treated.dose = 85;
treated.hours = 24;
treated.treatmentApplied = true;
for (let i = 0; i < 160; i++) stepSimState(treated, 0.1);
assert.ok(treated.gpnmbPct >= 55, `expected high GPNMB after priming, got ${treated.gpnmbPct}`);
assert.ok(treated.bindingPct >= 50, `expected strong CAR-T binding, got ${treated.bindingPct}`);
assert.ok(treated.viabilityPct < 45, `expected tumor lysis, got ${treated.viabilityPct}`);

// 4. Zero dose or decoy compound fails to sensitize the cancer cell
assert.equal(computeTargetGpnmb({ potency: 0.92, dose: 0, hours: 24, onsetHours: 12 }), 8);
assert.equal(computeCarTBinding(8, false), 0);

// 5. Virtual screen ranks active sensitizers above negative controls
const screen = runVirtualScreen(75, 24);
assert.equal(screen.length, 8);
assert.ok(screen[0].gpnmb > screen[screen.length - 1].gpnmb);
assert.equal(screen[0].hit, true);
assert.equal(screen[screen.length - 1].hit, false);

// 6. Explainer video covers exact 180s (3 min) in 6 contiguous chapters with all 4 dubbing languages
assert.equal(VIDEO_DURATION, 180);
assert.equal(CHAPTERS.length, 6);
assert.deepEqual(Object.keys(DUB_LANGUAGES).sort(), ["ar", "en", "fr", "zgh"]);
let cursor = 0;
for (const ch of CHAPTERS) {
  assert.equal(ch.startSec, cursor);
  assert.ok(ch.endSec > ch.startSec);
  for (const lang of ["ar", "fr", "en", "zgh"]) {
    assert.ok(ch.title[lang] && ch.title[lang].length > 5, `missing title for ${ch.id}:${lang}`);
    assert.ok(ch.text[lang] && ch.text[lang].length > 20, `missing narration for ${ch.id}:${lang}`);
    assert.ok(ch.ttsText[lang] && ch.ttsText[lang].length > 20, `missing ttsText for ${ch.id}:${lang}`);
  }
  cursor = ch.endSec;
}
assert.equal(cursor, VIDEO_DURATION);
assert.equal(formatTimestamp(0), "00:00");
assert.equal(formatTimestamp(180), "03:00");
assert.equal(getChapterAtTime(95).id, "screening");

// 7. All 4 real human neural audio dubs and FFmpeg HD MP4 exist and are non-empty
const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
for (const cfg of Object.values(DUB_LANGUAGES)) {
  const audioPath = path.join(rootDir, cfg.audioUrl);
  assert.ok(fs.existsSync(audioPath), `missing audio file ${cfg.audioUrl}`);
  assert.ok(fs.statSync(audioPath).size > 500_000, `audio file too small: ${cfg.audioUrl}`);
}
const mp4Path = path.join(rootDir, "media/cellgemma-explainer-saifistudio.mp4");
assert.ok(fs.existsSync(mp4Path), "missing FFmpeg MP4 video");
assert.ok(fs.statSync(mp4Path).size > 1_000_000, "FFmpeg MP4 too small");

console.log("All 7 CellGemma simulation, neural audio & FFmpeg video tests passed.");
