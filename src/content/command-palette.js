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

    const SVG_NS = "http://www.w3.org/2000/svg";
    const dialog = document.createElement("div");
    dialog.className = "va-cmd-dialog";

    const searchBar = document.createElement("div");
    searchBar.className = "va-cmd-search-bar";

    const searchIcon = document.createElementNS(SVG_NS, "svg");
    searchIcon.setAttribute("class", "va-cmd-search-icon");
    searchIcon.setAttribute("width", "18");
    searchIcon.setAttribute("height", "18");
    searchIcon.setAttribute("viewBox", "0 0 24 24");
    searchIcon.setAttribute("fill", "none");
    searchIcon.setAttribute("stroke", "currentColor");
    searchIcon.setAttribute("stroke-width", "2.2");
    searchIcon.setAttribute("stroke-linecap", "round");
    searchIcon.setAttribute("stroke-linejoin", "round");
    searchIcon.setAttribute("aria-hidden", "true");

    const circle = document.createElementNS(SVG_NS, "circle");
    circle.setAttribute("cx", "11");
    circle.setAttribute("cy", "11");
    circle.setAttribute("r", "8");
    const path = document.createElementNS(SVG_NS, "path");
    path.setAttribute("d", "m21 21-4.3-4.3");
    searchIcon.appendChild(circle);
    searchIcon.appendChild(path);

    inputEl = document.createElement("input");
    inputEl.type = "text";
    inputEl.className = "va-cmd-input";
    inputEl.placeholder = "Buscar aplicação no MinhaUFOP (ex: Moodle, Histórico, RU, Atestado)...";
    inputEl.autocomplete = "off";
    inputEl.spellcheck = false;

    const escBtn = document.createElement("button");
    escBtn.type = "button";
    escBtn.className = "va-cmd-esc";
    escBtn.setAttribute("aria-label", "Fechar busca");
    escBtn.textContent = "ESC";

    searchBar.appendChild(searchIcon);
    searchBar.appendChild(inputEl);
    searchBar.appendChild(escBtn);

    listEl = document.createElement("ul");
    listEl.className = "va-cmd-results";
    listEl.setAttribute("role", "listbox");

    const footer = document.createElement("div");
    footer.className = "va-cmd-footer";
    const hintLeft = document.createElement("span");
    hintLeft.textContent = "↑↓ para navegar · Enter para abrir";
    const hintRight = document.createElement("span");
    hintRight.textContent = "Vida Acadêmica · MinhaUFOP";
    footer.appendChild(hintLeft);
    footer.appendChild(hintRight);

    dialog.appendChild(searchBar);
    dialog.appendChild(listEl);
    dialog.appendChild(footer);
    backdropEl.appendChild(dialog);

    document.body.appendChild(backdropEl);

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

    listEl.replaceChildren();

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
