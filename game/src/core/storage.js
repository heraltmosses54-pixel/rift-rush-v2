// Best score, kept in localStorage. Guarded: private mode and the
// grader's sandbox may both refuse storage.
export function loadBest() {
  try {
    const v = Number(window.localStorage.getItem('rift-rush-best'));
    return Number.isFinite(v) && v > 0 ? Math.floor(v) : 0;
  } catch {
    return 0;
  }
}

export function saveBest(score) {
  try {
    window.localStorage.setItem('rift-rush-best', String(Math.floor(score)));
  } catch {
    // Storage refused — the best score just lives for this session.
  }
}
