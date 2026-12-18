function finiteNumber(value, fallback=0) {
  const n = Number(value);
  return Number.isFinite(n) ? n : fallback;
}

export function betaPosterior(successes, attempts, priorAlpha=2, priorBeta=2, priorMeta={}) {
  const nRaw = finiteNumber(attempts, 0);
  const sRaw = finiteNumber(successes, 0);
  const n = Math.max(0, nRaw);
  const s = Math.max(0, Math.min(n, sRaw));
  const pa = Math.max(0.0001, finiteNumber(priorAlpha, 2));
  const pb = Math.max(0.0001, finiteNumber(priorBeta, 2));
  const alpha = pa + s;
  const beta = pb + Math.max(0, n - s);
  const mean = alpha / (alpha + beta);
  const variance = (alpha * beta) / (Math.pow(alpha + beta, 2) * (alpha + beta + 1));
  const sd = Math.sqrt(Math.max(0, variance));
  return {
    alpha,
    beta,
    attempts:n,
    recentSessions:priorMeta.recentSessions ?? null,
    daysSinceLast:priorMeta.daysSinceLast ?? null,
    rawAttempts:Math.max(0, finiteNumber(priorMeta?.rawAttempts, n)),
    successes:s,
    rawSuccesses:Math.max(0, finiteNumber(priorMeta?.rawSuccesses, s)),
    priorAlpha:pa,
    priorBeta:pb,
    priorStrength:pa + pb,
    priorMean:pa / (pa + pb),
    priorSource:priorMeta?.source || "generic",
    priorLabel:priorMeta?.label || "Generic Beta(2,2) prior",
    priorDetail:priorMeta?.detail || "Used when personalized evidence is insufficient.",
    mean,
    lower:Math.max(0, mean - 1.96 * sd),
    upper:Math.min(1, mean + 1.96 * sd),
    sd
  };
}

function bayesianLogUsesSideSplit(log) {
  const mode = log?.sideMode || log?.sideSplitMode || log?.sideSplit;
  return !!(log?.sideSplitEnabled || mode === "left_right" || mode === "lr" || mode === "side_split" || log?.sideScores || log?.leftSideScore !== undefined || log?.rightSideScore !== undefined || log?.sideLeftScore !== undefined || log?.sideRightScore !== undefined);
}

function bayesianAttemptMode(log) {
  const mode = log?.attemptMode || log?.sideAttemptMode || log?.leftRightAttemptMode;
  return mode === "per_side" || mode === "perSide" || mode === "side" ? "per_side" : "shared";
}

function bayesianEffectiveAttempts(log) {
  const attempts = Math.max(0, Number(log?.attempts || 0));
  return bayesianLogUsesSideSplit(log) && bayesianAttemptMode(log) === "per_side" ? attempts * 2 : attempts;
}

export const BAYESIAN_DECAY_HALF_LIFE_DAYS = 30;

export function bayesianProximityWeights(logs = [], options = {}) {
  const sorted = (logs || [])
    .map((log, originalIndex) => ({ log, originalIndex, t: Date.parse(log?.createdAt || 0) }))
    .filter(row => Number.isFinite(row.t))
    .sort((a, b) => a.t - b.t);
  const weightsByIndex = new Map();
  let previous = null;
  let sameDayClusters = 0;
  let closeSessionLinks = 0;
  const sameSessionFactor = Number.isFinite(Number(options.sameSessionFactor)) ? Number(options.sameSessionFactor) : 0.38;
  const twoHourFactor = Number.isFinite(Number(options.twoHourFactor)) ? Number(options.twoHourFactor) : 0.48;
  const fourHourFactor = Number.isFinite(Number(options.fourHourFactor)) ? Number(options.fourHourFactor) : 0.65;
  const sameDayFactor = Number.isFinite(Number(options.sameDayFactor)) ? Number(options.sameDayFactor) : 0.82;
  const dayKey = t => {
    const d = new Date(t);
    return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;
  };
  sorted.forEach(row => {
    let factor = 1;
    if (previous) {
      const hoursGap = Math.max(0, (row.t - previous.t) / 3600000);
      const sameDay = dayKey(row.t) === dayKey(previous.t);
      const sameSession = row.log?.sessionId && previous.log?.sessionId && row.log.sessionId === previous.log.sessionId;
      if (sameSession) { factor = Math.min(factor, sameSessionFactor); closeSessionLinks += 1; }
      else if (sameDay && hoursGap <= 2) { factor = Math.min(factor, twoHourFactor); closeSessionLinks += 1; }
      else if (sameDay && hoursGap <= 4) { factor = Math.min(factor, fourHourFactor); closeSessionLinks += 1; }
      else if (sameDay) { factor = Math.min(factor, sameDayFactor); sameDayClusters += 1; }
    }
    weightsByIndex.set(row.originalIndex, Math.max(0.15, Math.min(1, factor)));
    previous = row;
  });
  const weights = (logs || []).map((_, index) => weightsByIndex.get(index) ?? 1);
  const effectiveN = weights.reduce((a, b) => a + b, 0);
  const rawN = (logs || []).length;
  return {
    weights,
    rawN,
    effectiveN,
    independenceRatio: rawN ? effectiveN / rawN : 0,
    closeSessionLinks,
    sameDayClusters,
    label: rawN ? `${effectiveN.toFixed(1)} effective observations from ${rawN} logs` : "No observations",
    detail: closeSessionLinks || sameDayClusters
      ? "Same-day and close-session logs are down-weighted because they are not fully independent evidence."
      : "Logs are treated as broadly independent for Bayesian evidence weighting."
  };
}


const DAY = 86400000;
export const RETURN_GAP_DAYS = 60;

// Group split entries before weighting. Without a session ID, one local
// practice day counts as one visit. Only valid dated results are evidence.
export function successSessions(logs, now = Date.now()) {
  const groups = new Map();
  for (const log of logs || []) {
    if (!log || (log.scoring && log.scoring !== "success_rate")) continue;
    const time = Date.parse(log.createdAt);
    const attempts = bayesianEffectiveAttempts(log);
    const score = Number(log.score);
    if (!Number.isFinite(time) || time > now || !Number.isSafeInteger(attempts) || attempts <= 0 ||
        log.score == null || String(log.score).trim() === "" || !Number.isSafeInteger(score) || score < 0 || score > attempts) continue;
    const key = log.sessionId ? "s:" + log.sessionId : "d:" + new Date(time).toDateString();
    let row = groups.get(key);
    if (!row) groups.set(key, row = {sessionId:key, start:time, end:time, attempts:0, score:0});
    row.start = Math.min(row.start, time);
    row.end = Math.max(row.end, time);
    row.attempts += attempts;
    row.score += score;
  }
  return Array.from(groups.values()).sort((a,b) => a.end-b.end);
}

export function aggregateSuccessRateLogs(logs, options = {}) {
  const now = finiteNumber(options.now ?? Date.now(), Date.now());
  return sessionEvidence(successSessions(logs, now), now, options);
}

export function sessionEvidence(rows, now, options = {}) {
  const halfLifeDays = Number(options.halfLifeDays)>0 ? Number(options.halfLifeDays) : BAYESIAN_DECAY_HALF_LIFE_DAYS;
  const decayCutoffDays = Number(options.decayCutoffDays)>0 ? Number(options.decayCutoffDays) : halfLifeDays * 8;
  const recent = rows.filter(row => row.end <= now && now-row.end <= decayCutoffDays*DAY);
  const proximity = bayesianProximityWeights(recent.map(row => ({sessionId:row.sessionId,createdAt:new Date(row.end).toISOString()})),options.proximity || {});
  const result = {
    attempts:0, successes:0, rawAttempts:0, rawSuccesses:0, sessions:recent.length,
    lifetimeAttempts:0, lifetimeSuccesses:0, lifetimeSessions:rows.length,
    daysSinceLast:rows.length ? (now-rows.at(-1).end)/DAY : null,
    recentSessions:0, recentAttempts:0, effectiveWeight:0, proximityEffectiveN:proximity.effectiveN,
    proximity, halfLifeDays, decayCutoffDays
  };
  for (const row of rows) {
    result.lifetimeAttempts += row.attempts;
    result.lifetimeSuccesses += row.score;
  }
  recent.forEach((row,i) => {
    const age = (now-row.end)/DAY;
    const weight = proximity.weights[i] * Math.pow(0.5, age/halfLifeDays);
    result.attempts += row.attempts*weight;
    result.successes += row.score*weight;
    result.rawAttempts += row.attempts;
    result.rawSuccesses += row.score;
    result.effectiveWeight += weight;
    if (age < RETURN_GAP_DAYS) {
      result.recentSessions++;
      result.recentAttempts += row.attempts*weight;
    }
  });
  return result;
}

export function supportsPrior(agg, source) {
  const family = source === "skill_family";
  return agg.recentSessions >= (family ? 2 : 3) && agg.recentAttempts >= (family ? 10 : 15) &&
    agg.rawAttempts >= (family ? 20 : 30);
}

export function bayesianReliabilityLabel(posterior) {
  if (posterior?.daysSinceLast >= RETURN_GAP_DAYS) return {level:"low", label:"Refresh needed", detail:"Repeat the same setup to measure current form."};
  if (posterior?.recentSessions != null && posterior.recentSessions < 2)
    return {level:"low", label:"Low confidence", detail:"Collect results from two recent sessions."};
  const effective = Number(posterior?.attempts ?? 0);
  if (!posterior || effective < 10) return {level:"low", label:"Low confidence", detail:"Not enough attempts yet."};
  const width = posterior.upper - posterior.lower;
  if (effective >= 80 && (posterior.recentSessions ?? 3) >= 3 && width <= 0.18) return {level:"high", label:"High confidence", detail:"Stable enough for target decisions."};
  if (effective >= 30 && width <= 0.28) return {level:"medium", label:"Medium confidence", detail:"Usable, but keep collecting data."};
  return {level:"low", label:"Low confidence", detail:"Wide uncertainty band."};
}

export function formatPercent(value, digits=1) {
  return `${(Number(value || 0) * 100).toFixed(digits)}%`;
}

export function bayesianAdvice(posterior, targetPct=0) {
  if (!posterior || !posterior.attempts) return "Log more attempts before interpreting this drill.";
  const target = Number(targetPct || 0) / 100;
  const reliability = bayesianReliabilityLabel(posterior);
  if (reliability.level === "low") return "Repeat this drill to reduce uncertainty before changing difficulty.";
  if (target && posterior.lower >= target) return "Posterior confidence is above target; consider increasing difficulty or stretch target.";
  if (target && posterior.upper < target) return "Posterior confidence is below target; keep difficulty stable and rebuild consistency.";
  if (target) return "Credible interval overlaps target; keep the same target and collect more data.";
  return "Use this as a baseline ability estimate.";
}


export function bayesianRecommendationSignal({posterior, targetPct=0}) {
  if (!posterior || !posterior.attempts) {
    return {scoreDelta:8, label:"baseline needed", action:"repeat", reason:"no Bayesian baseline yet"};
  }
  const reliability = bayesianReliabilityLabel(posterior);
  const target = Number(targetPct || 0) / 100;
  const width = posterior.upper - posterior.lower;

  if (reliability.level === "low") {
    return {
      scoreDelta:16,
      label:"uncertainty high",
      action:"repeat",
      reason:`Bayesian uncertainty is high (${formatPercent(width)} interval width)`
    };
  }

  if (target && posterior.lower >= target) {
    return {
      scoreDelta:-6,
      label:"ready to progress",
      action:"progress",
      reason:"credible interval is above target"
    };
  }

  if (target && posterior.upper < target) {
    return {
      scoreDelta:14,
      label:"rebuild consistency",
      action:"stabilize",
      reason:"credible interval is below target"
    };
  }

  if (target) {
    return {
      scoreDelta:6,
      label:"target overlap",
      action:"hold",
      reason:"credible interval overlaps target"
    };
  }

  return {
    scoreDelta:0,
    label:"baseline valid",
    action:"hold",
    reason:"Bayesian baseline available"
  };
}


export function bayesianActionPolicy(signal, posterior, targetPct=0) {
  if (posterior?.daysSinceLast >= RETURN_GAP_DAYS) return {
    action:"repeat", title:"Refresh your baseline", badge:"Recheck",
    instruction:"Repeat the same setup in two sessions before changing the target.",
    coaching:"Keep your previous result for comparison.", detail:"Current form is unknown after a long gap."
  };
  const action = signal?.action || "hold";
  const target = Number(targetPct || 0);
  const ability = posterior ? formatPercent(posterior.mean) : "N/A";
  const interval = posterior ? `${formatPercent(posterior.lower)}–${formatPercent(posterior.upper)}` : "N/A";

  if (action === "repeat") {
    return {
      action,
      title:"Repeat drill",
      instruction:"Repeat this drill before changing difficulty. The current evidence base is still too uncertain.",
      coaching:"Collect more attempts under the same setup so the estimate can tighten.",
      badge:"Repeat",
      detail:`Posterior ability ${ability}; credible interval ${interval}.`
    };
  }

  if (action === "progress") {
    return {
      action,
      title:"Increase difficulty",
      instruction:"Increase difficulty slightly: harder position, tighter constraint, fewer attempts, or higher target.",
      coaching:"Progress only one variable at a time so the next logs remain interpretable.",
      badge:"Progress",
      detail:`Posterior ability ${ability} is confidently above the ${target || "current"} target.`
    };
  }

  if (action === "stabilize" || action === "rebuild") {
    return {
      action:"rebuild",
      title:"Deload / rebuild",
      instruction:"Simplify the drill or deload the target until consistency recovers.",
      coaching:"Use easier positions or reduce constraints; rebuild mechanics before increasing pressure.",
      badge:"Rebuild",
      detail:`Posterior credible interval ${interval} is below target.`
    };
  }

  return {
    action:"hold",
    title:"Keep target",
    instruction:"Keep the current target and continue logging. The credible interval overlaps the target.",
    coaching:"Do not raise difficulty yet; collect more evidence at the same setup.",
    badge:"Hold",
    detail:`Posterior ability ${ability}; credible interval ${interval}.`
  };
}



