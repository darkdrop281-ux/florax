/**
 * window.storage polyfill
 * -------------------------------------------------------------------------
 * App.jsx was originally built to run inside an environment that provides
 * a built-in `window.storage` key-value API (get/set/delete/list), shared
 * across visitors. That built-in API is NOT available once this project is
 * deployed on its own — so this file re-implements the same interface on
 * top of the browser's localStorage, with zero changes required to App.jsx.
 *
 * IMPORTANT LIMITATION:
 * localStorage is per-browser, per-device. That means:
 *   - Products/orders/content you edit in the Admin dashboard will persist
 *     for YOU, in YOUR browser, across page reloads.
 *   - A different customer, on a different device/browser, will NOT see
 *     the products or orders you created — they'll see the seeded
 *     defaults, and their own orders will only save to their own browser.
 *
 * This is fine for local development, demos, and previews. To actually
 * launch FLORAX for real customers with one shared product catalog and a
 * real order inbox, replace this file with calls to a real backend
 * (e.g. Supabase, Firebase, a small Node/Express API, etc.) that
 * implements the same four methods below. Nothing else in the codebase
 * needs to change — App.jsx only ever calls window.storage.get/set.
 * -------------------------------------------------------------------------
 */

const PREFIX = "florax_store::";

function readAll() {
  try {
    const raw = localStorage.getItem(PREFIX + "__data__");
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function writeAll(data) {
  localStorage.setItem(PREFIX + "__data__", JSON.stringify(data));
}

window.storage = {
  async get(key /*, shared */) {
    const data = readAll();
    if (!(key in data)) return null;
    return { key, value: data[key], shared: false };
  },

  async set(key, value /*, shared */) {
    const data = readAll();
    data[key] = value;
    writeAll(data);
    return { key, value, shared: false };
  },

  async delete(key /*, shared */) {
    const data = readAll();
    const existed = key in data;
    delete data[key];
    writeAll(data);
    return { key, deleted: existed, shared: false };
  },

  async list(prefix = "" /*, shared */) {
    const data = readAll();
    const keys = Object.keys(data).filter((k) => k.startsWith(prefix));
    return { keys, prefix, shared: false };
  },
};
