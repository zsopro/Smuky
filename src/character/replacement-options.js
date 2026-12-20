/**
 * Picks distinct replacement slots for a user-created Smuki.
 * The caller supplies the complete 50-character roster and may inject RNG for tests.
 * No roster entry is changed here; selection and final confirmation remain UI concerns.
 */
export function chooseReplacementCandidates(roster, random = Math.random, count = 3) {
  if (!Array.isArray(roster)) throw new TypeError("Roster must be an array.");
  if (!Number.isInteger(count) || count < 1) throw new RangeError("Count must be a positive integer.");
  if (typeof random !== "function") throw new TypeError("Random source must be a function.");
  const ids = roster.map(item => item?.id);
  if (ids.some(id => typeof id !== "string" || !id.trim())) throw new TypeError("Every roster entry needs a non-empty id.");
  if (new Set(ids).size !== ids.length) throw new Error("Roster ids must be unique.");
  if (roster.length < count) throw new RangeError("Roster contains fewer entries than requested candidates.");
  const pool = roster.slice();
  for (let i = 0; i < count; i++) {
    const value = random();
    if (!Number.isFinite(value) || value < 0 || value >= 1) throw new RangeError("Random source must return a number in [0, 1).");
    const j = i + Math.floor(value * (pool.length - i));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool.slice(0, count);
}
