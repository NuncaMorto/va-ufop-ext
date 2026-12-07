/* ==========================================================================
   MinhaUFOP Angular 9 SPA Non-Destructive UX Enhancer
   - Reversible Smart Title-Case formatting (categories, apps, user name, sidebar)
   - Pinned Favorites ("Acesso Rápido") strip + per-item Star toggle
   - Ctrl+K Command Palette trigger + Header Quick Theme button
   - Saldo RU & QR Code privacy blur toggle
   - MutationObserver for seamless profile switching & SPA navigation
   ========================================================================== */
(function () {
  "use strict";

  let settingsCache = { ...VAStorage.DEFAULTS };
  let observer = null;
  let rafPending = false;

  const SVG_NS = "http://www.w3.org/2000/svg";

  function createSvgIcon(size, strokeWidth, children, fill = "none", className = "") {
    const svg = document.createElementNS(SVG_NS, "svg");
    if (className) svg.setAttribute("class", className);
    svg.setAttribute("width", String(size));
    svg.setAttribute("height", String(size));
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("fill", fill);
    svg.setAttribute("stroke", "currentColor");
    svg.setAttribute("stroke-width", String(strokeWidth));
    svg.setAttribute("stroke-linecap", "round");
    svg.setAttribute("stroke-linejoin", "round");
    svg.setAttribute("aria-hidden", "true");
    children.forEach(([tag, attrs]) => {
      const node = document.createElementNS(SVG_NS, tag);
      Object.entries(attrs).forEach(([k, v]) => node.setAttribute(k, String(v)));
      svg.appendChild(node);
    });
    return svg;
  }

  function createStarIcon(filled) {
    return createSvgIcon(
      15,
      2,
      [["polygon", { points: "12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" }]],
      filled ? "currentColor" : "none"
    );
  }

  function createMoonIcon() {
    return createSvgIcon(16, 2, [["path", { d: "M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" }]]);
  }

  function createSunIcon() {
    return createSvgIcon(16, 2, [
      ["circle", { cx: 12, cy: 12, r: 4 }],
      ["path", { d: "M12 2v2M12 20v2m-7.07-14.93 1.41 1.41m11.32 11.32 1.41 1.41M2 12h2m16 0h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" }]
    ]);
  }

  function createChevronIcon() {
    return createSvgIcon(13, 2.3, [["path", { d: "m6 9 6 6 6-6" }]], "none", "va-accent-chevron");
  }

  function isMinhaUfopPage() {
    const path = (location.pathname || "").toLowerCase();
    if (path.startsWith("/vendaonlineticketsru")) return false;
    return Boolean(
      document.querySelector("app-minha-ufop") ||
        document.querySelector("#header-minhaUfop") ||
        document.querySelector(".container-minhaufop") ||
        path.startsWith("/minhaufop")
    );
  }

  function closeAllCategoryPopovers(exceptCard) {
    document.querySelectorAll(".itemMenu-minhaUfop").forEach((otherCard) => {
      if (otherCard === exceptCard) return;
      const sub = otherCard.querySelector(".submenu-minhaUfop");
      const trig = otherCard.querySelector("a.linkMenuPrincipal");
      if (sub) {
        sub.classList.remove("show", "collapsing");
        sub.style.height = "";
      }
      if (trig) {
        trig.setAttribute("aria-expanded", "false");
        trig.classList.add("collapsed");
      }
      otherCard.classList.remove("va-card-open");
    });
  }

  function closeHeaderAccentMenu() {
    document.querySelectorAll(".va-accent-picker").forEach((picker) => {
      const menu = picker.querySelector(".va-accent-menu");
      const trig = picker.querySelector(".va-accent-trigger");
      if (menu) menu.hidden = true;
      if (trig) trig.setAttribute("aria-expanded", "false");
    });
  }

  let globalPopoverListenersBound = false;
  function bindGlobalPopoverDismiss() {
    if (globalPopoverListenersBound) return;
    globalPopoverListenersBound = true;

    document.addEventListener("click", (e) => {
      if (!settingsCache.enabled) return;
      const target = e.target instanceof Element ? e.target : null;
      if (!target || !target.closest(".itemMenu-minhaUfop")) {
        closeAllCategoryPopovers(null);
      }
      if (!target || !target.closest(".va-accent-picker")) {
        closeHeaderAccentMenu();
      }
    });

    document.addEventListener("keydown", (e) => {
      if (!settingsCache.enabled) return;
      if (e.key === "Escape") {
        closeAllCategoryPopovers(null);
        closeHeaderAccentMenu();
      }
    });
  }

  function getAppId(href, rawTitle) {
    if (href) {
      const match = href.match(/codAplicacao=(\d+)/i);
      if (match) return "app-" + match[1];
      return "href-" + href.replace(/^https?:\/\/[^/]+/i, "");
    }
    return "title-" + VATitleCase.stripDiacritics(rawTitle).replace(/\W+/g, "-");
  }

  function isFavorited(appId) {
    return Array.isArray(settingsCache.favorites) && settingsCache.favorites.some((f) => f.id === appId);
  }

  async function toggleFavorite(item) {
    const list = Array.isArray(settingsCache.favorites) ? [...settingsCache.favorites] : [];
    const idx = list.findIndex((f) => f.id === item.id);
    if (idx >= 0) {
      list.splice(idx, 1);
    } else {
      list.push({
        id: item.id,
        title: item.title,
        category: item.category,
        href: item.href
      });
    }
    settingsCache = await VAStorage.updateSettings({ favorites: list });
    scheduleEnhance();
  }

  function formatTextElement(el) {
    if (!el) return;
    if (!el.hasAttribute("data-va-orig-text")) {
      el.setAttribute("data-va-orig-text", el.textContent);
    }
    const orig = el.getAttribute("data-va-orig-text") || "";
    const formatted = VATitleCase.toSmartTitleCase(orig);
    if (el.textContent !== formatted) {
      el.textContent = formatted;
    }
  }

  function restoreOriginalTexts() {
    document.querySelectorAll("[data-va-orig-text]").forEach((el) => {
      const orig = el.getAttribute("data-va-orig-text");
      if (orig !== null && el.textContent !== orig) {
        el.textContent = orig;
      }
    });

    document.querySelectorAll("[data-va-orig-user]").forEach((li) => {
      const name = li.getAttribute("data-va-orig-name");
      const email = li.getAttribute("data-va-orig-email");
      if (name && email) {
        li.textContent = "";
        li.appendChild(document.createTextNode(" " + name + " "));
        li.appendChild(document.createElement("br"));
        li.appendChild(document.createTextNode(" " + email + " "));
        li.removeAttribute("data-va-orig-user");
      }
    });
  }

  function enhanceHeader() {
    // 1. Format Student Name & Email neatly
    const userLi = document.querySelector(".links-cabecalho ul li:nth-child(2)");
    if (userLi && !userLi.querySelector(".va-user-name")) {
      const parts = userLi.innerText
        .split(/\r?\n/)
        .map((s) => s.trim())
        .filter(Boolean);
      if (parts.length >= 2 && parts[1].includes("@")) {
        userLi.setAttribute("data-va-orig-user", "true");
        userLi.setAttribute("data-va-orig-name", parts[0]);
        userLi.setAttribute("data-va-orig-email", parts[1]);

        userLi.textContent = "";
        const nameSpan = document.createElement("span");
        nameSpan.className = "va-user-name";
        nameSpan.textContent = VATitleCase.toSmartTitleCase(parts[0]);

        const emailSpan = document.createElement("span");
        emailSpan.className = "va-user-email";
        emailSpan.textContent = parts[1].toLowerCase();

        userLi.appendChild(nameSpan);
        userLi.appendChild(emailSpan);
      }
    }

    // 2. Inject Ctrl+K Shortcut Badge inside Search Bar
    const searchBox = document.getElementById("pesquisar-aplicacao");
    if (searchBox && !searchBox.querySelector(".va-kbd-trigger")) {
      const kbd = document.createElement("button");
      kbd.type = "button";
      kbd.className = "va-kbd-trigger va-injected";
      kbd.title = "Busca rápida em todas as aplicações (Ctrl+K)";
      kbd.textContent = "Ctrl K";
      kbd.addEventListener("click", (e) => {
        e.preventDefault();
        e.stopPropagation();
        VACommandPalette.open();
      });
      searchBox.appendChild(kbd);
    }

    // 3. Inject Compact Accent Palette Selector & Quick Theme Toggle next to Profile Menu
    const headerRight = document.querySelector(".perfil-cabecalho");
    if (headerRight) {
      const effectiveTheme = document.documentElement.getAttribute("data-va-theme") || "light";
      const activeAccent = VAStorage.normalizeAccent(settingsCache.accent);
      const activePalette =
        VAStorage.PALETTES.find((p) => p.id === activeAccent) || VAStorage.PALETTES[0];
      const profileComp = headerRight.querySelector("app-menu-perfil");

      // 3a. Compact Accent Dropdown ([ ● ▾ ])
      let picker = headerRight.querySelector(".va-accent-picker");
      if (!picker) {
        picker = document.createElement("div");
        picker.className = "va-accent-picker va-injected";

        const triggerBtn = document.createElement("button");
        triggerBtn.type = "button";
        triggerBtn.className = "va-accent-trigger";
        triggerBtn.setAttribute("aria-haspopup", "listbox");
        triggerBtn.setAttribute("aria-expanded", "false");

        const dot = document.createElement("span");
        dot.className = "va-accent-dot";
        dot.setAttribute("aria-hidden", "true");
        triggerBtn.appendChild(dot);
        triggerBtn.appendChild(createChevronIcon());

        const menuEl = document.createElement("div");
        menuEl.className = "va-accent-menu";
        menuEl.setAttribute("role", "listbox");
        menuEl.setAttribute("aria-label", "Paleta de cores");
        menuEl.hidden = true;

        picker.appendChild(triggerBtn);
        picker.appendChild(menuEl);

        triggerBtn.addEventListener("click", (e) => {
          e.preventDefault();
          e.stopPropagation();
          const willOpen = menuEl.hidden;
          menuEl.hidden = !willOpen;
          triggerBtn.setAttribute("aria-expanded", willOpen ? "true" : "false");
        });

        if (profileComp) {
          headerRight.insertBefore(picker, profileComp);
        } else {
          headerRight.appendChild(picker);
        }
      }

      const triggerBtn = picker.querySelector(".va-accent-trigger");
      const menuEl = picker.querySelector(".va-accent-menu");
      triggerBtn.title = `Cor de destaque: ${activePalette.label}`;
      triggerBtn.setAttribute("aria-label", triggerBtn.title);

      menuEl.replaceChildren();
      VAStorage.PALETTES.forEach((pal) => {
        const opt = document.createElement("button");
        opt.type = "button";
        opt.className = "va-accent-option";
        opt.setAttribute("role", "option");
        const isSelected = pal.id === activeAccent;
        opt.setAttribute("aria-selected", isSelected ? "true" : "false");

        const swatchColor = effectiveTheme === "dark" ? pal.darkSwatch : pal.swatch;
        const swatchEl = document.createElement("span");
        swatchEl.className = "va-accent-option-swatch";
        swatchEl.style.backgroundColor = swatchColor;

        const labelEl = document.createElement("span");
        labelEl.textContent = pal.label;

        opt.appendChild(swatchEl);
        opt.appendChild(labelEl);

        if (isSelected) {
          const checkEl = document.createElement("span");
          checkEl.className = "va-accent-option-check";
          checkEl.textContent = "✓";
          opt.appendChild(checkEl);
        }

        opt.addEventListener("click", async (e) => {
          e.preventDefault();
          e.stopPropagation();
          closeHeaderAccentMenu();
          settingsCache = await VAStorage.updateSettings({ accent: pal.id });
        });
        menuEl.appendChild(opt);
      });

      // 3b. Quick Light/Dark Toggle Button
      let themeBtn = headerRight.querySelector(".va-theme-quick-btn");
      if (!themeBtn) {
        themeBtn = document.createElement("button");
        themeBtn.type = "button";
        themeBtn.className = "va-theme-quick-btn va-injected";
        themeBtn.addEventListener("click", async () => {
          const cur = document.documentElement.getAttribute("data-va-theme") || "light";
          const next = cur === "dark" ? "light" : "dark";
          settingsCache = await VAStorage.updateSettings({ theme: next });
        });
        if (profileComp) {
          headerRight.insertBefore(themeBtn, profileComp);
        } else {
          headerRight.appendChild(themeBtn);
        }
      }
      themeBtn.replaceChildren(effectiveTheme === "dark" ? createSunIcon() : createMoonIcon());
      themeBtn.title =
        effectiveTheme === "dark" ? "Mudar para Tema Claro" : "Mudar para Tema Escuro";
      themeBtn.setAttribute("aria-label", themeBtn.title);
    }

    // 4. Hide single-item redundant breadcrumb on Home
    const breadNav = document.querySelector('nav[aria-label*="Breadcrumbs"]');
    if (breadNav) {
      const items = breadNav.querySelectorAll(".breadcrumb-item");
      breadNav.classList.toggle("va-breadcrumb-root", items.length <= 1);
    }
  }

  function buildCatalogAndEnhanceMenus() {
    const catalog = [];
    const cards = document.querySelectorAll(".itemMenu-minhaUfop");

    cards.forEach((card) => {
      const trigger = card.querySelector("a.linkMenuPrincipal");
      const titleSpan = trigger?.querySelector("span:not(.icone-aplicacao):not(.va-cat-count)");
      if (titleSpan) {
        formatTextElement(titleSpan);
      }

      const categoryName = titleSpan ? titleSpan.textContent.trim() : "Aplicações";
      const submenu = card.querySelector(".submenu-minhaUfop");
      const appLinks = submenu ? submenu.querySelectorAll("a.list-group-item") : [];

      // Inject or update service count under category title
      if (titleSpan && titleSpan.parentElement) {
        let countEl = titleSpan.parentElement.querySelector(".va-cat-count");
        if (!countEl) {
          countEl = document.createElement("span");
          countEl.className = "va-cat-count va-injected";
          titleSpan.parentElement.appendChild(countEl);
        }
        const n = appLinks.length;
        const countLabel = n === 1 ? "1 serviço" : `${n} serviços`;
        if (countEl.textContent !== countLabel) {
          countEl.textContent = countLabel;
        }
      }

      // Deterministic 1-click popover toggle (capture phase prevents Bootstrap .collapsing race!)
      if (trigger && submenu && !trigger.hasAttribute("data-va-collapse-bound")) {
        trigger.setAttribute("data-va-collapse-bound", "true");
        trigger.addEventListener(
          "click",
          (e) => {
            if (!settingsCache.enabled) return;
            e.preventDefault();
            e.stopPropagation();
            e.stopImmediatePropagation();

            const willOpen = !submenu.classList.contains("show");
            closeAllCategoryPopovers(card);

            submenu.classList.remove("collapsing");
            submenu.style.height = "";
            submenu.classList.toggle("show", willOpen);
            trigger.setAttribute("aria-expanded", willOpen ? "true" : "false");
            trigger.classList.toggle("collapsed", !willOpen);
            card.classList.toggle("va-card-open", willOpen);
          },
          true
        );
      }
      card.classList.toggle("va-card-open", Boolean(submenu?.classList.contains("show")));

      appLinks.forEach((anchor) => {
        const spans = anchor.querySelectorAll("span");
        const labelSpan = spans.length > 0 ? spans[spans.length - 1] : null;
        if (labelSpan) {
          formatTextElement(labelSpan);
        }

        const formattedTitle = (labelSpan ? labelSpan.textContent : anchor.textContent).trim();
        const rawOrig = labelSpan?.getAttribute("data-va-orig-text") || formattedTitle;
        const href = anchor.getAttribute("href") || "";
        const appId = getAppId(href, rawOrig);
        const fav = isFavorited(appId);

        const itemData = {
          id: appId,
          title: formattedTitle,
          category: categoryName,
          href,
          target: anchor.getAttribute("target") || "_blank",
          anchorEl: anchor,
          isFavorite: fav,
          searchKey: VATitleCase.stripDiacritics(`${formattedTitle} ${rawOrig} ${categoryName}`)
        };
        catalog.push(itemData);

        // Star favorite button inside <li>
        const li = anchor.closest("li");
        if (li) {
          let favBtn = li.querySelector(".va-fav-btn");
          if (!favBtn) {
            favBtn = document.createElement("button");
            favBtn.type = "button";
            favBtn.className = "va-fav-btn va-injected";
            favBtn.addEventListener("click", (e) => {
              e.preventDefault();
              e.stopPropagation();
              toggleFavorite(itemData);
            });
            li.appendChild(favBtn);
          }
          favBtn.setAttribute("aria-pressed", fav ? "true" : "false");
          favBtn.title = fav ? "Remover do Acesso Rápido" : "Fixar no Acesso Rápido";
          favBtn.setAttribute("aria-label", favBtn.title);
          favBtn.replaceChildren(createStarIcon(fav));
        }
      });
    });

    renderFavoritesBar(catalog);
    return catalog;
  }

  function renderFavoritesBar(catalog) {
    const menuRoot = document.getElementById("menuPrincipalMinhaUfop");
    if (!menuRoot) return;

    let section = menuRoot.querySelector(".va-favorites-section");
    const savedFavs = Array.isArray(settingsCache.favorites) ? settingsCache.favorites : [];

    if (savedFavs.length === 0) {
      if (section) section.hidden = true;
      return;
    }

    if (!section) {
      section = document.createElement("section");
      section.className = "va-favorites-section va-injected";
      section.setAttribute("aria-label", "Aplicações fixadas em Acesso Rápido");

      const favHeader = document.createElement("div");
      favHeader.className = "va-favorites-header";

      const favTitle = document.createElement("span");
      favTitle.className = "va-favorites-title";
      favTitle.appendChild(createStarIcon(true));
      favTitle.appendChild(document.createTextNode(" Acesso Rápido"));

      const favHint = document.createElement("span");
      favHint.className = "va-favorites-hint";
      favHint.textContent = "Seus serviços fixados";

      favHeader.appendChild(favTitle);
      favHeader.appendChild(favHint);

      const favGrid = document.createElement("div");
      favGrid.className = "va-favorites-grid";

      section.appendChild(favHeader);
      section.appendChild(favGrid);
      menuRoot.insertBefore(section, menuRoot.firstChild);
    }

    section.hidden = false;
    const grid = section.querySelector(".va-favorites-grid");
    grid.replaceChildren();

    savedFavs.forEach((fav) => {
      const liveMatch = catalog.find((c) => c.id === fav.id);
      const chip = document.createElement("a");
      chip.className = "va-fav-chip";
      chip.href = liveMatch?.href || fav.href || "#";
      chip.target = liveMatch?.target || "_blank";
      chip.rel = "noopener";
      chip.title = `${fav.category || "MinhaUFOP"} · ${fav.title}`;

      if (liveMatch?.anchorEl) {
        chip.addEventListener("click", (e) => {
          if (e.target.closest(".va-fav-chip-remove")) return;
          e.preventDefault();
          liveMatch.anchorEl.click();
        });
      }

      const label = document.createElement("span");
      label.textContent = liveMatch?.title || fav.title;

      const removeBtn = document.createElement("button");
      removeBtn.type = "button";
      removeBtn.className = "va-fav-chip-remove";
      removeBtn.title = "Desafixar";
      removeBtn.setAttribute("aria-label", `Desafixar ${fav.title}`);
      removeBtn.textContent = "×";
      removeBtn.addEventListener("click", (e) => {
        e.preventDefault();
        e.stopPropagation();
        toggleFavorite(fav);
      });

      chip.appendChild(label);
      chip.appendChild(removeBtn);
      grid.appendChild(chip);
    });
  }

  function enhanceSidebar() {
    // 1. Format "Últimas Aplicações Acessadas" text nodes without losing trailing <i> icon
    document.querySelectorAll("#ultimasAplicacoes-minhaUfop a").forEach((anchor) => {
      const textNodes = Array.from(anchor.childNodes).filter(
        (n) => n.nodeType === Node.TEXT_NODE && n.nodeValue.trim().length > 0
      );
      if (textNodes.length > 0) {
        const tn = textNodes[0];
        if (!anchor.hasAttribute("data-va-orig-recent")) {
          anchor.setAttribute("data-va-orig-recent", tn.nodeValue);
        }
        const orig = anchor.getAttribute("data-va-orig-recent") || "";
        const formatted = " " + VATitleCase.toSmartTitleCase(orig) + " ";
        if (tn.nodeValue !== formatted) {
          tn.nodeValue = formatted;
        }
      }
    });

    // 2. Format Message Subjects neatly
    document.querySelectorAll("#mensagens-minhaufop a.link-mensagem strong").forEach((strong) => {
      formatTextElement(strong);
    });

    // 3. Inject Saldo RU Privacy Blur Toggle
    const ruTitle = document.getElementById("titulo-saldo-ru");
    if (ruTitle) {
      let btn = ruTitle.querySelector(".va-ru-privacy-btn");
      const hidden = Boolean(settingsCache.hideRuBalance);
      if (!btn) {
        btn = document.createElement("button");
        btn.type = "button";
        btn.className = "va-ru-privacy-btn va-injected";
        btn.addEventListener("click", async (e) => {
          e.preventDefault();
          settingsCache = await VAStorage.updateSettings({
            hideRuBalance: !settingsCache.hideRuBalance
          });
        });
        ruTitle.appendChild(btn);
      }
      btn.textContent = hidden ? "Mostrar" : "Ocultar";
      btn.setAttribute(
        "aria-label",
        hidden ? "Mostrar saldo e QR Code do RU" : "Ocultar saldo e QR Code do RU"
      );
    }
  }

  let latestCatalog = [];

  function runEnhancements() {
    rafPending = false;
    if (!isMinhaUfopPage()) return;

    document.documentElement.setAttribute("data-va-mode", "minhaufop");

    if (!settingsCache.enabled) {
      restoreOriginalTexts();
      document.querySelectorAll("#ultimasAplicacoes-minhaUfop a[data-va-orig-recent]").forEach((a) => {
        const tn = Array.from(a.childNodes).find(
          (n) => n.nodeType === Node.TEXT_NODE && n.nodeValue.trim().length > 0
        );
        if (tn) tn.nodeValue = a.getAttribute("data-va-orig-recent");
      });
      return;
    }

    enhanceHeader();
    latestCatalog = buildCatalogAndEnhanceMenus();
    enhanceSidebar();
  }

  function scheduleEnhance() {
    if (rafPending) return;
    rafPending = true;
    requestAnimationFrame(runEnhancements);
  }

  function startObserver() {
    if (observer || !document.body) return;
    observer = new MutationObserver((mutations) => {
      // Ignore mutations originated solely by our own injected elements
      const externalChange = mutations.some((m) => {
        if (m.target instanceof Element && m.target.closest(".va-injected")) {
          return false;
        }
        return true;
      });
      if (externalChange) {
        scheduleEnhance();
      }
    });

    observer.observe(document.body, {
      childList: true,
      subtree: true
    });
  }

  async function init() {
    if (!isMinhaUfopPage()) return;

    settingsCache = await VAStorage.getSettings();
    bindGlobalPopoverDismiss();
    VACommandPalette.init(() => latestCatalog);
    runEnhancements();
    startObserver();

    globalThis.addEventListener("va:settings-applied", (e) => {
      if (e.detail) {
        settingsCache = { ...settingsCache, ...e.detail };
        scheduleEnhance();
      }
    });
  }

  globalThis.VAMinhaUfopEnhancer = {
    isMinhaUfopPage,
    init,
    scheduleEnhance
  };
})();
