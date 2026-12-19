const colors = new Set(["white", "red", "black", "pink", "blue", "yellow", "green", "brown"]);
const scoringModes = new Set(["raw", "success_rate", "highest_break", "progressive_completion"]);

function record(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function numberIn(value, min, max, integer = false) {
  if (!Number.isFinite(value) || value < min || value > max || (integer && !Number.isInteger(value))) {
    throw new Error("Invalid number in exercise diagram or settings.");
  }
  return value;
}

function point(x, y) {
  return {x: numberIn(x, 0, 1778), y: numberIn(y, 0, 3569)};
}

export function cleanDiagram(input) {
  if (!record(input) || !Array.isArray(input.items) || input.items.length > 100) {
    throw new Error("A diagram must contain an items array of at most 100 items.");
  }
  const items = Array.from(input.items, item => {
    if (!record(item)) throw new Error("Invalid diagram item.");
    const position = point(item.x, item.y);
    switch (item.type) {
      case "ball":
        if (!colors.has(item.color)) throw new Error("Invalid ball color.");
        return {type: "ball", ...position, color: item.color};
      case "line": {
        if (!["shot", "cushion"].includes(item.kind)) throw new Error("Invalid line kind.");
        const end = point(item.x2, item.y2);
        return {type: "line", ...position, x2: end.x, y2: end.y, kind: item.kind};
      }
      case "zone":
        return {type: "zone", ...position, r: numberIn(item.r, 20, 900)};
      case "step":
        return {type: "step", ...position, n: numberIn(item.n, 1, 99, true)};
      default:
        throw new Error("Unknown diagram item type.");
    }
  });
  return {items};
}

function plainText(value, limit) {
  if (typeof value !== "string" || /[<>\u0000-\u0008\u000B\u000C\u000E-\u001F]/.test(value)) {
    throw new Error("Exercise text must be plain text.");
  }
  const trimmed = value.trim();
  if (!trimmed || trimmed.length > limit) throw new Error("Exercise text is missing or too long.");
  return trimmed;
}

export function readExercise(input) {
  const value = typeof input === "string" ? JSON.parse(input) : input;
  if (!record(value) || value.format !== "snooker-exercise/1" || !scoringModes.has(value.scoring)) {
    throw new Error("Invalid exercise format or scoring mode.");
  }
  return {
    format: "snooker-exercise/1",
    name: plainText(value.name, 90),
    description: plainText(value.description, 1800),
    progression: value.progression == null ? undefined : plainText(value.progression, 400),
    scoring: value.scoring,
    duration: numberIn(value.duration, 1, 180, true),
    attempts: numberIn(value.attempts, 1, 200, true),
    target: numberIn(value.target, Number.MIN_VALUE, ["success_rate", "progressive_completion"].includes(value.scoring) ? 100 : 10000),
    diagram: cleanDiagram(value.diagram)
  };
}
