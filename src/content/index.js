/* ==========================================================================
   Content Script Entrypoint (document_idle)
   Dispatches MinhaUFOP SPA enhancer, RU Tickets SPA mode, or Legacy JSF enhancer.
   ========================================================================== */
(function () {
  "use strict";

  function isRuTicketsPage() {
    const path = (location.pathname || "").toLowerCase();
    return Boolean(
      path.startsWith("/vendaonlineticketsru") ||
        document.querySelector("app-saldo-atual, app-recarga, app-historico-pagamentos")
    );
  }

  if (isRuTicketsPage()) {
    document.documentElement.setAttribute("data-va-mode", "ru-tickets");
  } else if (globalThis.VAMinhaUfopEnhancer?.isMinhaUfopPage()) {
    globalThis.VAMinhaUfopEnhancer.init();
  } else if (globalThis.VALegacyEnhancer) {
    globalThis.VALegacyEnhancer.init();
  }
})();
