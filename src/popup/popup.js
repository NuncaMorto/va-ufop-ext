(function () {
  "use strict";

  const toggleEnabled = document.getElementById("toggle-enabled");
  const toggleLegacy = document.getElementById("toggle-legacy");
  const controlsCard = document.getElementById("controls-card");
  const themeButtons = Array.from(document.querySelectorAll(".seg-btn[data-theme-opt]"));

  const accentTrigger = document.getElementById("accent-trigger");
  const accentListbox = document.getElementById("accent-listbox");
  const accentCurrentName = document.getElementById("accent-current-name");

  function closeAccentDropdown() {
    accentListbox.hidden = true;
    accentTrigger.setAttribute("aria-expanded", "false");
  }

  function renderAccentOptions(activeAccent, effectiveTheme) {
    accentListbox.replaceChildren();
    VAStorage.PALETTES.forEach((pal) => {
      const li = document.createElement("li");
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "accent-option";
      btn.setAttribute("role", "option");
      const selected = pal.id === activeAccent;
      btn.setAttribute("aria-selected", selected ? "true" : "false");

      const swatchColor = effectiveTheme === "dark" ? pal.darkSwatch : pal.swatch;
      const swatchSpan = document.createElement("span");
      swatchSpan.className = "accent-option-swatch";
      swatchSpan.style.backgroundColor = swatchColor;

      const labelSpan = document.createElement("span");
      labelSpan.textContent = pal.label + (pal.id === "RED" ? " (Padrão)" : "");

      btn.appendChild(swatchSpan);
      btn.appendChild(labelSpan);

      if (selected) {
        const checkSpan = document.createElement("span");
        checkSpan.className = "accent-option-check";
        checkSpan.textContent = "✓";
        btn.appendChild(checkSpan);
      }

      btn.addEventListener("click", async () => {
        closeAccentDropdown();
        const next = await VAStorage.updateSettings({ accent: pal.id });
        renderUI(next);
      });

      li.appendChild(btn);
      accentListbox.appendChild(li);
    });
  }

  function renderUI(settings) {
    const enabled = Boolean(settings.enabled);
    const themePref = settings.theme || "system";
    const effective = VAStorage.resolveEffectiveTheme(themePref);
    const accent = VAStorage.normalizeAccent(settings.accent);
    const paletteObj = VAStorage.PALETTES.find((p) => p.id === accent) || VAStorage.PALETTES[0];

    document.documentElement.setAttribute("data-theme", effective);
    document.documentElement.setAttribute("data-accent", accent);

    toggleEnabled.checked = enabled;
    toggleLegacy.checked = settings.legacyEnabled !== false;
    controlsCard.classList.toggle("is-disabled", !enabled);

    themeButtons.forEach((btn) => {
      const active = btn.getAttribute("data-theme-opt") === themePref;
      btn.setAttribute("aria-checked", active ? "true" : "false");
    });

    accentCurrentName.textContent =
      paletteObj.label + (paletteObj.id === "RED" ? " (Padrão)" : "");
    renderAccentOptions(accent, effective);
  }

  accentTrigger.addEventListener("click", (e) => {
    e.stopPropagation();
    const willOpen = accentListbox.hidden;
    accentListbox.hidden = !willOpen;
    accentTrigger.setAttribute("aria-expanded", willOpen ? "true" : "false");
  });

  document.addEventListener("click", (e) => {
    if (!e.target.closest("#accent-select")) {
      closeAccentDropdown();
    }
  });

  toggleEnabled.addEventListener("change", async () => {
    const next = await VAStorage.updateSettings({ enabled: toggleEnabled.checked });
    renderUI(next);
  });

  toggleLegacy.addEventListener("change", async () => {
    const next = await VAStorage.updateSettings({ legacyEnabled: toggleLegacy.checked });
    renderUI(next);
  });

  themeButtons.forEach((btn) => {
    btn.addEventListener("click", async () => {
      const chosen = btn.getAttribute("data-theme-opt") || "system";
      const next = await VAStorage.updateSettings({ theme: chosen });
      renderUI(next);
    });
  });

  VAStorage.getSettings().then(renderUI);
  VAStorage.onChanged(renderUI);
})();
