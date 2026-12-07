// Test-only seed helper for local HTML fixtures (not packaged in src/ or dist/)
(function () {
  const params = new URLSearchParams(location.search);
  if (!params.toString()) return;

  const seed = {
    enabled: params.get("enabled") !== "0",
    theme: params.get("theme") || "light",
    legacyEnabled: params.get("legacy") !== "0",
    hideRuBalance: params.get("blur") === "1",
    favorites:
      params.get("favs") === "1"
        ? [
            {
              id: "app-164",
              title: "Moodle Graduação Presencial 2026/2",
              category: "Graduação",
              href: "/minhaufop/carregar-aplicacao?codAplicacao=164"
            },
            {
              id: "app-116",
              title: "Atestado de Matrícula Individual",
              category: "Graduação",
              href: "/minhaufop/carregar-aplicacao?codAplicacao=116"
            },
            {
              id: "app-115",
              title: "Histórico Escolar",
              category: "Graduação",
              href: "/minhaufop/carregar-aplicacao?codAplicacao=115"
            },
            {
              id: "app-211",
              title: "Serviço RU · Recarga",
              category: "Serviços",
              href: "/minhaufop/carregar-aplicacao?codAplicacao=211"
            }
          ]
        : []
  };

  try {
    localStorage.setItem("va_ufop_sync_cache_v1", JSON.stringify(seed));
    localStorage.setItem("va_ufop_sync_cache_v1_full", JSON.stringify(seed));
  } catch (_) {}

  if (params.get("cmd") === "1") {
    window.addEventListener("DOMContentLoaded", () => {
      setTimeout(() => {
        if (window.VACommandPalette) window.VACommandPalette.open();
      }, 250);
    });
  }
})();
