/* ==========================================================================
   Command Palette (Ctrl+K / Cmd+K) for MinhaUFOP
   Instant fuzzy/accent-insensitive search across all portal applications.
   ========================================================================== */
(function () {
  "use strict";

  let backdropEl = null;
  let inputEl = null;
  let listEl = null;
  let activeIndex = 0;
  let currentResults = [];
  let getCatalogFn = () => [];

  function ensureModal() {
    if (backdropEl && document.body.contains(backdropEl)) {
      return;
    }

    backdropEl = document.createElement("div");
    backdropEl.className = "va-cmd-backdrop va-injected";
    backdropEl.hidden = true;
    backdropEl.setAttribute("role", "dialog");
    backdropEl.setAttribute("aria-modal", "true");
    backdropEl.setAttribute("aria-label", "Busca rápida de aplicações MinhaUFOP");

    backdropEl.innerHTML = `
      <div class="va-cmd-dialog">
        <div class="va-cmd-search-bar">
          <svg class="va-cmd-search-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <circle cx="11" cy="11" r="8"></circle>
            <path d="m21 21-4.3-4.3"></path>
          </svg>
          <input type="text" class="va-cmd-input" placeholder="Buscar aplicação no MinhaUFOP (ex: Moodle, Histórico, RU, Atestado)..." autocomplete="off" spellcheck="false" />
          <button type="button" class="va-cmd-esc" aria-label="Fechar busca">ESC</button>
        </div>
        <ul class="va-cmd-results" role="listbox"></ul>
        <div class="va-cmd-footer">
          <span>↑↓ para navegar · Enter para abrir</span>
          <span>Vida Acadêmica · MinhaUFOP</span>
        </div>
      </div>
    `;

    document.body.appendChild(backdropEl);

    inputEl = backdropEl.querySelector(".va-cmd-input");
    listEl = backdropEl.querySelector(".va-cmd-results");
    const escBtn = backdropEl.querySelector(".va-cmd-esc");

    backdropEl.addEventListener("mousedown", (e) => {
      if (e.target === backdropEl) close();
    });
    escBtn.addEventListener("click", close);

    inputEl.addEventListener("input", () => {
      activeIndex = 0;
      renderResults();
    });

    inputEl.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        e.preventDefault();
        close();
        return;
      }
      if (e.key === "ArrowDown") {
        e.preventDefault();
        if (currentResults.length > 0) {
          activeIndex = (activeIndex + 1) % currentResults.length;
          updateSelectionUI();
        }
        return;
      }
      if (e.key === "ArrowUp") {
        e.preventDefault();
        if (currentResults.length > 0) {
          activeIndex = (activeIndex - 1 + currentResults.length) % currentResults.length;
          updateSelectionUI();
        }
        return;
      }
      if (e.key === "Enter") {
        e.preventDefault();
        const chosen = currentResults[activeIndex];
        if (chosen) {
          activateItem(chosen);
        }
      }
    });
  }

  function activateItem(item) {
    close();
    if (item.anchorEl && document.body.contains(item.anchorEl)) {
      item.anchorEl.click();
      return;
    }
    if (item.href) {
      window.open(item.href, item.target || "_blank", "noopener");
    }
  }

  function updateSelectionUI() {
    if (!listEl) return;
    const nodes = listEl.querySelectorAll(".va-cmd-item");
    nodes.forEach((node, idx) => {
      const selected = idx === activeIndex;
      node.setAttribute("aria-selected", selected ? "true" : "false");
      if (selected) {
        node.scrollIntoView({ block: "nearest" });
      }
    });
  }

  function renderResults() {
    if (!listEl || !inputEl) return;
    const query = VATitleCase.stripDiacritics(inputEl.value.trim());
    const catalog = getCatalogFn();

    if (!query) {
      // Prioritize favorites at top when query is empty
      currentResults = [...catalog].sort((a, b) => Number(b.isFavorite) - Number(a.isFavorite));
    } else {
      const terms = query.split(/\s+/).filter(Boolean);
      currentResults = catalog.filter((item) => {
        const hay = item.searchKey;
        return terms.every((t) => hay.includes(t));
      });
    }

    listEl.innerHTML = "";

    if (currentResults.length === 0) {
      const empty = document.createElement("li");
      empty.className = "va-cmd-empty";
      empty.textContent = "Nenhuma aplicação encontrada para essa busca.";
      listEl.appendChild(empty);
      return;
    }

    currentResults.forEach((item, idx) => {
      const li = document.createElement("li");
      li.className = "va-cmd-item";
      li.setAttribute("role", "option");
      li.setAttribute("aria-selected", idx === activeIndex ? "true" : "false");

      const main = document.createElement("div");
      main.className = "va-cmd-item-main";

      const title = document.createElement("span");
      title.className = "va-cmd-item-title";
      title.textContent = (item.isFavorite ? "★ " : "") + item.title;

      const cat = document.createElement("span");
      cat.className = "va-cmd-item-cat";
      cat.textContent = item.category;

      main.appendChild(title);
      main.appendChild(cat);

      const enterHint = document.createElement("span");
      enterHint.className = "va-cmd-item-enter";
      enterHint.textContent = "Abrir ↵";

      li.appendChild(main);
      li.appendChild(enterHint);

      li.addEventListener("mouseenter", () => {
        activeIndex = idx;
        updateSelectionUI();
      });
      li.addEventListener("click", () => activateItem(item));

      listEl.appendChild(li);
    });
  }

  function open() {
    if (document.documentElement.getAttribute("data-va-enabled") !== "true") return;
    const catalog = getCatalogFn();
    if (!catalog || catalog.length === 0) return;

    ensureModal();
    backdropEl.hidden = false;
    inputEl.value = "";
    activeIndex = 0;
    renderResults();
    requestAnimationFrame(() => inputEl?.focus());
  }

  function close() {
    if (!backdropEl) return;
    backdropEl.hidden = true;
  }

  function isOpen() {
    return Boolean(backdropEl && !backdropEl.hidden);
  }

  function init(catalogProvider) {
    getCatalogFn = catalogProvider;

    document.addEventListener("keydown", (e) => {
      if (document.documentElement.getAttribute("data-va-enabled") !== "true") return;
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        // Only open on pages that actually have MinhaUFOP menu items
        if (getCatalogFn().length > 0) {
          e.preventDefault();
          if (isOpen()) {
            close();
          } else {
            open();
          }
        }
      } else if (e.key === "Escape" && isOpen()) {
        e.preventDefault();
        close();
      }
    });
  }

  globalThis.VACommandPalette = {
    init,
    open,
    close
  };
})();
