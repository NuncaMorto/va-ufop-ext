/* ==========================================================================
   UFOP Legacy Academic Subsystems Detector & Non-Destructive Enhancer
   Targets JSF / PrimeFaces / Mojarra / JSP portals (Emissão de Documentos,
   Documentos Digitais Emitidos, Acompanhamento de Ajuste de Matrícula,
   Acompanhamento de Requerimento, Zeppelin, SIS) with live AJAX observer.
   ========================================================================== */
(function () {
  "use strict";

  const EXCLUDED_HOSTS = new Set([
    "ufop.br",
    "www.ufop.br",
    "repositorio.ufop.br",
    "periodicos.ufop.br",
    "sisbin.ufop.br"
  ]);

  const KNOWN_LEGACY_HOSTS = [
    "zeppelin.ufop.br",
    "sis.ufop.br",
    "www.sis.ufop.br",
    "monografia.ufop.br",
    "cetec.ufop.br"
  ];

  let observer = null;
  let rafPending = false;
  let legacyActive = false;

  function isModernExcludedPlatform() {
    const host = (location.hostname || "").toLowerCase();
    const path = (location.pathname || "").toLowerCase();
    if (EXCLUDED_HOSTS.has(host)) return true;
    if (host.includes("moodle")) return true;
    if (path.startsWith("/minhaufop") || path.startsWith("/vendaonlineticketsru")) return true;

    const generator =
      document.querySelector('meta[name="Generator"], meta[name="generator"]')?.getAttribute("content") || "";
    if (/drupal|wordpress|joomla|dspace|moodle/i.test(generator)) return true;

    if (document.querySelector("app-root")) return true;
    if (document.body?.id?.startsWith("page-site") || document.body?.classList?.contains("path-frontpage")) {
      return true;
    }

    return false;
  }

  function hasLegacyAcademicSignature() {
    const host = (location.hostname || "").toLowerCase();
    if (KNOWN_LEGACY_HOSTS.includes(host)) return true;

    if (document.getElementById("topo") && document.getElementById("formPrincipal")) {
      return true;
    }

    const bodyText = (document.body?.innerText || "").slice(0, 2000);
    const hasUfopTitle = /Universidade Federal de Ouro Preto/i.test(bodyText);
    const hasUserStrip = /Usu[áa]rio\s*:/i.test(bodyText) || /Minha\s*Ufop/i.test(bodyText);

    if (hasUfopTitle && hasUserStrip) return true;

    if (document.querySelector('table[bgcolor], tr[bgcolor], td[bgcolor="#800000"], td[bgcolor="#990000"]')) {
      return hasUfopTitle;
    }

    return false;
  }

  function isDarkMaroonBg(el) {
    const bgAttr = (el.getAttribute("bgcolor") || "").toLowerCase();
    if (bgAttr === "#800000" || bgAttr === "#8b0000" || bgAttr === "#990000" || bgAttr === "darkred") {
      return true;
    }
    const inlineBg = (el.style?.backgroundColor || "").toLowerCase();
    if (inlineBg.includes("139, 0, 0") || inlineBg.includes("128, 0, 0") || inlineBg === "darkred") {
      return true;
    }
    return false;
  }

  function classifyAndTagTable(table) {
    if (table.classList.contains("va-legacy-header")) return;
    if (table.querySelector("table")) return; // Skip outer layout wrapper tables

    // Reset previous dynamic classification before re-evaluating (important after JSF AJAX!)
    table.classList.remove(
      "va-legacy-empty-table",
      "va-legacy-data-table",
      "va-legacy-form-table",
      "va-legacy-actions-table"
    );

    const rows = Array.from(table.querySelectorAll("tr"));
    if (rows.length === 0) {
      table.classList.add("va-legacy-empty-table");
      return;
    }

    const cleanText = (table.textContent || "").replace(/\s+/g, "").trim();
    const controls = table.querySelectorAll("input, select, textarea, button, img, a");

    // 1. Completely empty JSF AJAX placeholder tables -> hide them!
    if (cleanText.length === 0 && controls.length === 0) {
      table.classList.add("va-legacy-empty-table");
      return;
    }

    // 2. Top banner table if built with <table>
    if (/^UniversidadeFederaldeOuroPreto/i.test(cleanText) && rows.length <= 3 && controls.length === 0) {
      table.classList.add("va-legacy-header");
      return;
    }

    // 3. Pure action-button row table (e.g. [Gerar] [Sair] or [Preencher Agora] [Depois])
    const buttonsOnly = table.querySelectorAll(
      'input[type="submit"], input[type="button"], input[type="reset"], button, a.botaoPesquisa'
    );
    const hasFormFields = table.querySelectorAll(
      'select, textarea, input:not([type="submit"]):not([type="button"]):not([type="reset"]):not([type="hidden"])'
    );
    if (rows.length === 1 && buttonsOnly.length > 0 && hasFormFields.length === 0) {
      table.classList.add("va-legacy-actions-table");
      return;
    }

    // 4. Real multi-row/header Data Grid Table vs. 1-2 row Key-Value / Form Field Table
    const firstRowCells = Array.from(rows[0].children);
    const hasExplicitHeader =
      Boolean(table.querySelector("thead, th")) ||
      table.classList.contains("geral") ||
      isDarkMaroonBg(rows[0]) ||
      firstRowCells.some((c) => isDarkMaroonBg(c));

    if (hasExplicitHeader || (rows.length >= 3 && hasFormFields.length === 0 && !table.querySelector(".posicaoLabelFrasesInfo"))) {
      table.classList.add("va-legacy-data-table");
      rows.forEach((tr, idx) => {
        const cells = Array.from(tr.children);
        if (
          idx === 0 &&
          (tr.querySelector("th") || isDarkMaroonBg(tr) || cells.some((c) => isDarkMaroonBg(c)))
        ) {
          tr.classList.add("va-legacy-thead");
        }
      });
      return;
    }

    // 5. Otherwise it is a Form Field row, Student Metadata strip (Aluno/Curso), or Quota Info notice
    table.classList.add("va-legacy-form-table");
  }

  function tagLegacyStructure() {
    rafPending = false;
    if (!legacyActive || !document.body) return;

    // 1. Tag JSF #topo or classic gray top bars
    const topo = document.getElementById("topo");
    if (topo) {
      topo.classList.remove("va-legacy-subbar");
      topo.classList.add("va-legacy-jsf-topo");
    } else {
      const topElements = Array.from(document.body.children).slice(0, 5);
      topElements.forEach((el) => {
        if (el.tagName === "FORM" || el.tagName === "TABLE") return;
        const txt = (el.textContent || "").trim();
        if (/Universidade Federal de Ouro Preto/i.test(txt) && txt.length < 400) {
          el.classList.add("va-legacy-header");
        } else if (/Usu[áa]rio\s*:/i.test(txt) && txt.length < 350) {
          el.classList.add("va-legacy-subbar");
        }
      });
    }

    // 2. Classify all tables accurately (handles initial load + JSF Mojarra AJAX updates!)
    document.querySelectorAll("table").forEach(classifyAndTagTable);

    // 3. Tag semantic status cells in Adjustment / Requerimento tables (DEFERIDO, INDEFERIDO, S, N)
    document.querySelectorAll("table.va-legacy-data-table tbody td").forEach((td) => {
      const val = (td.textContent || "").trim().toUpperCase();
      td.removeAttribute("data-va-status");
      if (val === "DEFERIDO" || val === "DEFERIDO C/RESSALVA" || val === "ATENDIDO") {
        td.setAttribute("data-va-status", "ok");
      } else if (val === "INDEFERIDO" || val === "FALTA VAGA" || val === "EXCEDE PC" || val === "BATE HORÁRIO" || val === "EXCEDE HORA-AULA") {
        td.setAttribute("data-va-status", "err");
      }
    });

    // 4. Tag standalone legacy pseudo-buttons ("Sair", "Voltar", etc.)
    document.querySelectorAll("a, div, span, td").forEach((el) => {
      if (el.children.length > 1) return;
      const label = (el.textContent || "").trim();
      if (/^(Sair|Voltar|Fechar|Imprimir|Emitir)$/i.test(label)) {
        if (el.tagName === "A" || el.classList.contains("btn-sair-old") || el.classList.contains("botao")) {
          el.classList.add("va-legacy-btn");
        }
      }
    });
  }

  function scheduleTagging() {
    if (rafPending) return;
    rafPending = true;
    requestAnimationFrame(tagLegacyStructure);
  }

  function startObserver() {
    if (observer || !document.body) return;
    observer = new MutationObserver(() => {
      if (legacyActive) {
        scheduleTagging();
      }
    });
    observer.observe(document.body, {
      childList: true,
      subtree: true
    });
  }

  async function init() {
    if (isModernExcludedPlatform()) return;
    if (!hasLegacyAcademicSignature()) return;

    const settings = await VAStorage.getSettings();
    legacyActive = settings.legacyEnabled !== false;

    if (legacyActive) {
      document.documentElement.setAttribute("data-va-mode", "legacy");
      tagLegacyStructure();
    }

    startObserver();

    globalThis.addEventListener("va:settings-applied", (e) => {
      const next = e.detail;
      if (!next) return;
      legacyActive = next.legacyEnabled !== false;
      if (!legacyActive) {
        document.documentElement.removeAttribute("data-va-mode");
      } else {
        document.documentElement.setAttribute("data-va-mode", "legacy");
        scheduleTagging();
      }
    });
  }

  globalThis.VALegacyEnhancer = {
    init
  };
})();
