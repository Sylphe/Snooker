import assert from "node:assert/strict";
import {cleanDiagram, readExercise} from "../modules/diagram-data.js";

const diagram = {items: [
  {type: "ball", x: 0, y: 3569, color: "white", extra: "ignored"},
  {type: "line", x: 1.5, y: 2, x2: 1778, y2: 0, kind: "cushion"},
  {type: "zone", x: 5, y: 6, r: 900},
  {type: "step", x: 7, y: 8, n: 99}
]};
const cleaned = cleanDiagram(diagram);
assert.equal(cleaned.items.length, 4);
assert.equal(cleaned.items[0].extra, undefined);
assert.notEqual(cleaned.items[0], diagram.items[0]);
assert.deepEqual(cleanDiagram({items: []}), {items: []});
for (const item of [
  {type: "ball", x: -1, y: 0, color: "red"},
  {type: "ball", x: 0, y: Infinity, color: "red"},
  {type: "ball", x: 0, y: 0, color: "purple"},
  {type: "line", x: 0, y: 0, x2: 1779, y2: 0, kind: "shot"},
  {type: "line", x: 0, y: 0, x2: 0, y2: 0, kind: "other"},
  {type: "zone", x: 0, y: 0, r: 19},
  {type: "step", x: 0, y: 0, n: 1.5},
  {type: "unknown", x: 0, y: 0}, null
]) assert.throws(() => cleanDiagram({items: [item]}));
assert.throws(() => cleanDiagram({items: Array(101).fill(diagram.items[0])}));
assert.throws(() => cleanDiagram({items: Array(1)}));

const exercise = {format: "snooker-exercise/1", name: " Drill ", description: " Aim ", scoring: "success_rate", duration: 10, attempts: 20, target: 75, diagram, extra: true};
const parsed = readExercise(JSON.stringify(exercise));
assert.equal(parsed.name, "Drill");
assert.equal(parsed.description, "Aim");
assert.equal(parsed.extra, undefined);
assert.deepEqual(parsed.diagram, cleaned);
for (const change of [
  {format: "other"}, {name: "<b>Drill</b>"}, {name: "x".repeat(91)},
  {description: "x".repeat(1801)}, {description: ""}, {scoring: "other"},
  {duration: 0}, {duration: 1.5}, {duration: 181}, {attempts: 201},
  {target: 0}, {target: 101}, {target: "75"}, {diagram: null}
]) assert.throws(() => readExercise({...exercise, ...change}));
assert.equal(readExercise({...exercise, scoring: "raw", target: 10000}).target, 10000);
assert.throws(() => readExercise({...exercise, scoring: "raw", target: 10001}));
assert.throws(() => readExercise({...exercise, scoring: "progressive_completion", target: 101}));
assert.throws(() => readExercise("{invalid"));
console.log("Diagram data tests passed.");
