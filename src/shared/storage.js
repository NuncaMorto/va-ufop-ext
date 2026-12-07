/* ==========================================================================
   Cross-Browser Storage Layer (Chromium + Firefox + Local Fixture Fallback)
   Includes canonical Vida Acadêmica 9 Tonal Palettes metadata.
   ========================================================================== */
(function () {
  "use strict";

  const SYNC_CACHE_KEY = "va_ufop_sync_cache_v1";

  const PALETTES = [
    { id: "RED",    label: "Vinho",      swatch: "#8c1d35", darkSwatch: "#a82e42" },
    { id: "GREEN",  label: "Mata",       swatch: "#216b4a", darkSwatch: "#267a54" },
    { id: "ORANGE", label: "Terracota",  swatch: "#b54717", darkSwatch: "#bd501e" },
    { id: "PURPLE", label: "Ametista",   swatch: "#5f3dc4", darkSwatch: "#7554d1" },
    { id: "YELLOW", label: "Ouro Velho", swatch: "#9a680e", darkSwatch: "#e0ae43" },
    { id: "CYAN",   label: "Mineral",    swatch: "#126e7b", darkSwatch: "#177c8a" },
    { id: "BROWN",  label: "Cacau",      swatch: "#734a34", darkSwatch: "#8f6249" },
    { id: "PINK",   label: "Rubi",       swatch: "#a62660", darkSwatch: "#c43e78" },
    { id: "BLUE",   label: "Cobalto",    swatch: "#2557b8", darkSwatch: "#356ad1" }
  ];

  const VALID_ACCENTS = new Set(PALETTES.map((p) => p.id));

  const DEFAULTS = {
    enabled: true,
    theme: "system", // 'light' | 'dark' | 'system'
    accent: "RED",   // One of the 9 Vida Acadêmica palettes
    legacyEnabled: true,
    hideRuBalance: false,
    favorites: []
  };

  const extApi =
    typeof globalThis.browser !== "undefined" && globalThis.browser?.storage
      ? globalThis.browser
      : typeof globalThis.chrome !== "undefined" && globalThis.chrome?.storage
      ? globalThis.chrome
      : null;

  function normalizeAccent(accent) {
    const upper = String(accent || "RED").toUpperCase();
    return VALID_ACCENTS.has(upper) ? upper : "RED";
  }

  function readSyncCache() {
    try {
      const raw = globalThis.localStorage?.getItem(SYNC_CACHE_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      return { ...DEFAULTS, ...parsed, accent: normalizeAccent(parsed?.accent) };
    } catch (_) {
      return null;
    }
  }

  function writeSyncCache(settings) {
    try {
      const subset = {
        enabled: Boolean(settings.enabled),
        theme: settings.theme || "system",
        accent: normalizeAccent(settings.accent),
        legacyEnabled: settings.legacyEnabled !== false,
        hideRuBalance: Boolean(settings.hideRuBalance)
      };
      globalThis.localStorage?.setItem(SYNC_CACHE_KEY, JSON.stringify(subset));
    } catch (_) {
      // Ignore storage quota or sandboxed iframe errors
    }
  }

  function getSettings() {
    if (!extApi?.storage?.local) {
      try {
        const raw = globalThis.localStorage?.getItem(SYNC_CACHE_KEY + "_full");
        const parsed = raw ? JSON.parse(raw) : {};
        const merged = { ...DEFAULTS, ...parsed };
        merged.accent = normalizeAccent(merged.accent);
        return Promise.resolve(merged);
      } catch (_) {
        return Promise.resolve({ ...DEFAULTS });
      }
    }

    return new Promise((resolve) => {
      try {
        const maybePromise = extApi.storage.local.get(DEFAULTS, (items) => {
          if (extApi.runtime?.lastError) {
            resolve({ ...DEFAULTS });
            return;
          }
          const merged = { ...DEFAULTS, ...(items || {}) };
          merged.accent = normalizeAccent(merged.accent);
          writeSyncCache(merged);
          resolve(merged);
        });
        if (maybePromise && typeof maybePromise.then === "function") {
          maybePromise
            .then((items) => {
              const merged = { ...DEFAULTS, ...(items || {}) };
              merged.accent = normalizeAccent(merged.accent);
              writeSyncCache(merged);
              resolve(merged);
            })
            .catch(() => resolve({ ...DEFAULTS }));
        }
      } catch (_) {
        resolve({ ...DEFAULTS });
      }
    });
  }

  async function updateSettings(patch) {
    const current = await getSettings();
    const next = { ...current, ...patch };
    next.accent = normalizeAccent(next.accent);
    writeSyncCache(next);

    if (!extApi?.storage?.local) {
      try {
        globalThis.localStorage?.setItem(SYNC_CACHE_KEY + "_full", JSON.stringify(next));
      } catch (_) {}
      globalThis.dispatchEvent(new CustomEvent("va:local-storage-fallback", { detail: next }));
      return next;
    }

    return new Promise((resolve) => {
      try {
        const maybePromise = extApi.storage.local.set(patch, () => resolve(next));
        if (maybePromise && typeof maybePromise.then === "function") {
          maybePromise.then(() => resolve(next)).catch(() => resolve(next));
        }
      } catch (_) {
        resolve(next);
      }
    });
  }

  function onChanged(callback) {
    if (extApi?.storage?.onChanged) {
      extApi.storage.onChanged.addListener((changes, areaName) => {
        if (areaName !== "local") return;
        getSettings().then((settings) => callback(settings, changes));
      });
    }
    globalThis.addEventListener("va:local-storage-fallback", (e) => {
      if (e.detail) callback(e.detail, {});
    });
  }

  function resolveEffectiveTheme(themeSetting) {
    if (themeSetting === "dark" || themeSetting === "light") {
      return themeSetting;
    }
    try {
      return globalThis.matchMedia?.("(prefers-color-scheme: dark)").matches ? "dark" : "light";
    } catch (_) {
      return "light";
    }
  }

  function getRuntimeUrl(relativePath) {
    if (extApi?.runtime?.getURL) {
      return extApi.runtime.getURL(relativePath);
    }
    if (globalThis.__VA_ASSET_BASE__) {
      return globalThis.__VA_ASSET_BASE__.replace(/\/$/, "") + "/" + relativePath;
    }
    return relativePath;
  }

  globalThis.VAStorage = {
    PALETTES,
    DEFAULTS,
    normalizeAccent,
    readSyncCache,
    writeSyncCache,
    getSettings,
    updateSettings,
    onChanged,
    resolveEffectiveTheme,
    getRuntimeUrl
  };
})();
