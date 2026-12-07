/* ==========================================================================
   Zero-FOUC Early Bootloader (runs at document_start)
   Applies theme attributes to <html> before first paint and registers local
   Onest font faces via extension web_accessible_resources.
   ========================================================================== */
(function () {
  "use strict";

  const root = document.documentElement;
  if (!root || !globalThis.VAStorage) return;

  let currentSettings = VAStorage.readSyncCache() || { ...VAStorage.DEFAULTS };

  function detectEarlyModeByUrl() {
    const path = (location.pathname || "").toLowerCase();
    const host = (location.hostname || "").toLowerCase();
    if (path.startsWith("/minhaufop") || host === "minha.ufop.br") {
      return "minhaufop";
    }
    if (path.startsWith("/vendaonlineticketsru")) {
      return "ru-tickets";
    }
    return null;
  }

  function applyRootAttributes(settings) {
    currentSettings = settings;
    const enabled = Boolean(settings.enabled);

    if (enabled) {
      root.setAttribute("data-va-enabled", "true");
    } else {
      root.removeAttribute("data-va-enabled");
    }

    const effectiveTheme = VAStorage.resolveEffectiveTheme(settings.theme);
    const accent = VAStorage.normalizeAccent(settings.accent);
    root.setAttribute("data-va-theme", effectiveTheme);
    root.setAttribute("data-va-theme-pref", settings.theme || "system");
    root.setAttribute("data-va-accent", accent);

    if (settings.hideRuBalance) {
      root.setAttribute("data-va-hide-ru", "true");
    } else {
      root.removeAttribute("data-va-hide-ru");
    }

    // Pre-mark known Angular SPA modes by URL at document_start so first paint is already styled
    const earlyMode = detectEarlyModeByUrl();
    if (earlyMode && !root.getAttribute("data-va-mode")) {
      root.setAttribute("data-va-mode", earlyMode);
    }

    // If legacy styling was toggled off while viewing a legacy page, disable mode
    if (root.getAttribute("data-va-mode") === "legacy" && settings.legacyEnabled === false) {
      root.removeAttribute("data-va-mode");
    }

    globalThis.dispatchEvent(
      new CustomEvent("va:settings-applied", {
        detail: { ...settings, effectiveTheme }
      })
    );
  }

  function injectLocalFonts() {
    if (document.getElementById("va-local-fonts")) return;
    const fonts = [
      { file: "Onest-Regular.ttf", weight: 400 },
      { file: "Onest-Medium.ttf", weight: 500 },
      { file: "Onest-SemiBold.ttf", weight: 600 },
      { file: "Onest-Bold.ttf", weight: 700 },
      { file: "Onest-ExtraBold.ttf", weight: 800 }
    ];

    const css = fonts
      .map(
        (f) => `@font-face {
  font-family: "Onest";
  src: url("${VAStorage.getRuntimeUrl("assets/fonts/" + f.file)}") format("truetype");
  font-weight: ${f.weight};
  font-style: normal;
  font-display: swap;
}`
      )
      .join("\n");

    const style = document.createElement("style");
    style.id = "va-local-fonts";
    style.textContent = css;

    (document.head || root).appendChild(style);
  }

  // 1. Synchronous first-frame application from domain mirror cache
  applyRootAttributes(currentSettings);
  injectLocalFonts();

  // 2. Reconcile asynchronously with authoritative extension storage
  VAStorage.getSettings().then((saved) => {
    applyRootAttributes(saved);
  });

  // 3. Live updates from popup or other tabs
  VAStorage.onChanged((nextSettings) => {
    applyRootAttributes(nextSettings);
  });

  // 4. Live OS theme change listener when preference === 'system'
  try {
    const media = globalThis.matchMedia("(prefers-color-scheme: dark)");
    if (media?.addEventListener) {
      media.addEventListener("change", () => {
        if ((currentSettings.theme || "system") === "system") {
          applyRootAttributes(currentSettings);
        }
      });
    }
  } catch (_) {}
})();
