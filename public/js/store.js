const KEY = 'aybo-party-v1';
const EMPTY = () => ({ tournament: null, santa: null });

export function createStore(backend = globalThis.localStorage) {
  let persistent = true;
  let state = EMPTY();
  try {
    const raw = backend.getItem(KEY);
    if (raw) state = { ...EMPTY(), ...JSON.parse(raw) };
    backend.setItem(KEY + '-probe', '1');
    backend.removeItem(KEY + '-probe');
  } catch {
    persistent = false;
  }
  const write = () => {
    if (!persistent) return;
    try { backend.setItem(KEY, JSON.stringify(state)); } catch { persistent = false; }
  };
  return {
    get: () => state,
    set(patch) { state = { ...state, ...patch }; write(); },
    reset() { state = EMPTY(); write(); },
    get persistent() { return persistent; },
  };
}
