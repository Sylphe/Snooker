export function validateBackupShape(candidate) {
  if (!candidate || typeof candidate !== "object" || Array.isArray(candidate)) return {ok:false, message:"Backup is not a JSON object."};
  const requiredArrays = ["routines", "plans", "logs", "sessions"];
  const missing = requiredArrays.filter(k => !Array.isArray(candidate[k]));
  if (missing.length) return {ok:false, message:`Backup is missing required array(s): ${missing.join(", ")}.`};
  const badRoutine = candidate.routines.find(r => !r || typeof r !== "object" || !r.id || !r.name);
  if (badRoutine) return {ok:false, message:"At least one routine is missing an id or name."};
  const badLog = candidate.logs.find(l => !l || typeof l !== "object" || !l.id);
  if (badLog) return {ok:false, message:"At least one log is missing an id."};
  for (const key of requiredArrays) {
    const ids = new Set();
    for (const row of candidate[key]) {
      if (!row || !["number","string"].includes(typeof row.id) || !row.id || !String(row.id).trim())
        return {ok:false, message:"Invalid or missing ID in " + key};
      if (ids.has(String(row.id))) return {ok:false, message:"Duplicate ID in " + key};
      ids.add(String(row.id));
    }
  }
  const missingLogDates = candidate.logs.filter(l => l && !l.createdAt).length;
  const routineIds = new Set(candidate.routines.map(r => String(r.id)));
  const orphanLogs = candidate.logs.filter(l => l?.routineId && !routineIds.has(String(l.routineId))).length;
  const warnings = [];
  const sessions = new Set(candidate.sessions.map(row => String(row.id)));
  const unlinked = candidate.logs.filter(row => row.sessionId && !sessions.has(String(row.sessionId))).length;
  const invalidDates = candidate.logs.filter(row => row.createdAt && !Number.isFinite(Date.parse(row.createdAt))).length;
  const oddScores = candidate.logs.filter(row => row.scoring === "success_rate" &&
    (!(Number(row.attempts)>0) || !Number.isFinite(Number(row.score)) || row.score == null ||
     Number(row.score)<0 || Number(row.score)>Number(row.attempts)*(row.attemptMode === "per_side" ? 2 : 1))).length;
  if (unlinked) warnings.push(unlinked + " log(s) reference missing sessions.");
  if (invalidDates) warnings.push(invalidDates + " log(s) have invalid dates.");
  if (oddScores) warnings.push(oddScores + " success-rate score(s) need review.");
  if (orphanLogs) warnings.push(`${orphanLogs} log(s) reference routines that are not present in the backup. They will be kept and shown as deleted exercises.`);
  if (missingLogDates) warnings.push(`${missingLogDates} log(s) are missing timestamps and will be repaired during migration where possible.`);
  return {ok:true, warnings};
}
