// Almacén: en la app de escritorio guarda en archivos (window.pdm, ver electron/); en el navegador, localStorage.
const STORE = (() => {
  const ls = (() => { try { return window.localStorage; } catch (e) { return null; } })();
  if (!window.pdm || !window.pdm.save) return {getItem: k => ls ? ls.getItem(k) : null, setItem: (k, v) => ls && ls.setItem(k, v), removeItem: k => ls && ls.removeItem(k)};
  const cache = window.pdm.save.readAll();
  // primera vez en escritorio: trae lo que hubiera en localStorage
  if (ls) for (const k of ['pdm-meta-v4', 'pdm-run-v4']) if (cache[k] == null && ls.getItem(k) != null) { cache[k] = ls.getItem(k); window.pdm.save.write(k, cache[k]); }
  return {getItem: k => cache[k] ?? null, setItem: (k, v) => { v = String(v); if (cache[k] === v) return; cache[k] = v; window.pdm.save.write(k, v); }, removeItem: k => { delete cache[k]; window.pdm.save.remove(k); }};
})();
// ---------- Persistencia ----------
const META_KEY = 'pdm-meta-v4', RUN_KEY = 'pdm-run-v4';
const DEF_OPTS = {sfx: .7, music: .4, shake: true, speed: 1};
let META = {souls: 0, upg: {}, packs: [], chars: ['exploradora'], found: [], seen: [], best: 0, runs: 0, wins: 0, threatMax: 0, threat: 0, tutDone: false, opts: {...DEF_OPTS}};
try { const m = JSON.parse(STORE.getItem(META_KEY) || '{}'); Object.assign(META, m); META.opts = Object.assign({...DEF_OPTS}, m.opts || {}); } catch (e) {}
const OPT = META.opts;
const saveMeta = () => { try { if (G && G.creative) return; } catch (e) {} try { STORE.setItem(META_KEY, JSON.stringify(META)); } catch (e) {} };
const saveRun = () => { try { if (G && !G.creative) STORE.setItem(RUN_KEY, JSON.stringify(G)); } catch (e) {} };
const loadRun = () => { try { return JSON.parse(STORE.getItem(RUN_KEY) || 'null'); } catch (e) { return null; } };
const clearRun = () => { try { STORE.removeItem(RUN_KEY); } catch (e) {} };
const seeItem = id => { if (id.startsWith('fx') || META.seen.includes(id)) return; META.seen.push(id); saveMeta(); };

