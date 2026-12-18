// Calendar days use the player's local timezone, including DST boundaries.
export function localDateKey(dateLike = new Date()) {
  const d = dateLike instanceof Date ? dateLike : new Date(dateLike);
  if (!Number.isFinite(d.getTime())) return "";
  return [d.getFullYear(), String(d.getMonth()+1).padStart(2,"0"), String(d.getDate()).padStart(2,"0")].join("-");
}

export function dailyLoad(logs, days, fallback = new Date()) {
  const totals = new Map();
  let latest = -Infinity;
  for (const log of logs) {
    if (!log) continue;
    const date = new Date(log.createdAt);
    if (!Number.isFinite(date.getTime())) continue;
    if (log.createdAt) latest = Math.max(latest, date.getTime());
    const key = localDateKey(date);
    let entry = totals.get(key);
    if (!entry) totals.set(key, entry = {time:0, count:0});
    entry.time += Number(log.timeMinutes || 0);
    entry.count++;
  }
  const anchor = new Date(Number.isFinite(latest) ? latest : fallback);
  anchor.setHours(0,0,0,0);
  const rows = [];
  for (let i=days-1; i>=0; i--) {
    const day = new Date(anchor);
    day.setDate(anchor.getDate()-i);
    const key = localDateKey(day);
    rows.push({key, label:key.slice(5), ...(totals.get(key) || {time:0,count:0})});
  }
  return rows;
}

// Filtered arrays can have identical endpoints and different contents.
export function createRoutineIndex() {
  let cache = new WeakMap();
  function group(logs, revision) {
    const hit = cache.get(logs);
    if (hit && hit.revision === revision && hit.length === logs.length) return hit.rows;
    const rows = Object.create(null);
    for (const log of logs) {
      const id = String(log?.routineId || "");
      if (id) (rows[id] ||= []).push(log);
    }
    cache.set(logs, {rows, revision, length:logs.length});
    return rows;
  }
  return {group, clear() { cache = new WeakMap(); }};
}

export function mergeById(primary, fallback) {
  const rows = new Map();
  for (const list of [fallback, primary]) {
    for (const row of list || []) if (row?.id) rows.set(row.id, row);
  }
  return [...rows.values()];
}

// Parse each stored timestamp once rather than once per comparison.
export function mergeHistory(local, stored, pending, timestamp) {
  const rows = new Map();
  for (const list of [local, stored, pending]) {
    for (const item of list) if (item?.id) rows.set(item.id, item);
  }
  const ordered = Array.from(rows.values(), item => {
    const t = Date.parse(timestamp(item) || "");
    return {item, time:Number.isFinite(t) ? t : Infinity};
  });
  ordered.sort((a,b) => a.time-b.time);
  return ordered.map(entry => entry.item);
}
