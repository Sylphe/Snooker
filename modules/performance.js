// Results live only for a synchronous render or ranking call. Nested work shares
// the same snapshot. Nothing survives a return, exception or asynchronous yield.
export function createAnalysisPass() {
  let current;
  function run(compute) {
    if (current) return compute();
    current = new Map();
    try { return compute(); }
    finally { current = undefined; }
  }
  function once(compute, key, ...args) {
    if (!current) return compute(...args);
    let entries = current.get(compute);
    if (!entries) current.set(compute, entries = new Map());
    if (!entries.has(key)) entries.set(key, compute(...args));
    return entries.get(key);
  }
  return {run, once};
}

// A new full render supersedes unfinished work from the previous snapshot.
export function createRenderQueue(schedule, now, budget = 8) {
  let generation = 0;
  return function enqueue(steps, invoke) {
    const id = ++generation;
    let index = 0;
    function frame() {
      if (id !== generation) return;
      const deadline = now() + budget;
      do {
        const [label, fn] = steps[index++];
        invoke(label, fn);
        if (id !== generation) return;
      } while (index < steps.length && now() < deadline);
      if (index < steps.length) schedule(frame);
    }
    if (steps.length) schedule(frame);
  };
}
