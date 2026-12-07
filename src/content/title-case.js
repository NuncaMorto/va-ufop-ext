/* ==========================================================================
   Smart Portuguese Academic Title-Case Formatter
   Transforms SHOUTING ALL-CAPS strings into calm, readable Portuguese Title Case
   while preserving UFOP academic acronyms, Roman numerals, and lowercase prepositions.
   ========================================================================== */
(function () {
  "use strict";

  const UPPERCASE_ACRONYMS = new Set([
    "UFOP",
    "RU",
    "SISRU",
    "TCC",
    "CAPES",
    "SIOF",
    "CEAD",
    "NTI",
    "EAD",
    "CPF",
    "RG",
    "QR",
    "TI",
    "PDF",
    "PROGRAD",
    "PRACE",
    "PROPPI",
    "PROEX",
    "DECOM",
    "DECSI",
    "DECEA",
    "DICIEN",
    "CAINT",
    "SISBIN",
    "ICEB",
    "ICEA",
    "ICSA",
    "IFAC",
    "EDTM",
    "EM",
    "CNPQ",
    "FAPEMIG",
    "MEC",
    "ENADE",
    "SISU",
    "IBGE",
    "SUS",
    "COVID",
    "II",
    "III",
    "IV",
    "VI",
    "VII"
  ]);

  const SPECIAL_MIXED = {
    "E-BOOKS": "E-Books",
    "E-BOOK": "E-Book",
    "E-MAILS": "E-mails",
    "E-MAIL": "E-mail",
    "ON-LINE": "Online",
    "ONLINE": "Online",
    "BVIRTUAL": "BVirtual",
    "UPTODATE": "UpToDate",
    "MULTIUSUARIO": "Multiusuário",
    "USUARIO": "Usuário",
    "DISTANCIA": "Distância",
    "MINHAUFOP": "MinhaUFOP"
  };

  const LOWERCASE_WORDS = new Set([
    "a",
    "o",
    "as",
    "os",
    "de",
    "da",
    "do",
    "das",
    "dos",
    "em",
    "no",
    "na",
    "nos",
    "nas",
    "por",
    "para",
    "com",
    "sem",
    "sob",
    "sobre",
    "e",
    "ou",
    "ao",
    "aos",
    "à",
    "às"
  ]);

  function capitalizeWord(lower) {
    if (!lower) return lower;
    return lower.charAt(0).toUpperCase() + lower.slice(1);
  }

  function formatSingleToken(token, forceCapitalize) {
    if (!token) return token;

    // Extract leading/trailing punctuation such as parentheses or quotes
    const match = token.match(/^([("'[\]«»]*)(.+?)([)"'[\],.;:!?»«]*)$/);
    if (!match) return token;

    const [, prefix, core, suffix] = match;
    const upperCore = core.toUpperCase();

    // Keep tokens with digits/ordinals like 2026/2, 1º, 2ª as-is (lowercasing ordinal suffix)
    if (/\d/.test(core)) {
      return prefix + core.toLowerCase() + suffix;
    }

    if (SPECIAL_MIXED[upperCore]) {
      return prefix + SPECIAL_MIXED[upperCore] + suffix;
    }

    if (UPPERCASE_ACRONYMS.has(upperCore)) {
      return prefix + upperCore + suffix;
    }

    // Handle slash-separated words: "VACINAL/NOTIFICAÇÃO" -> "Vacinal / Notificação"
    if (core.includes("/")) {
      const parts = core.split("/").map((part) => formatSingleToken(part, true));
      return prefix + parts.join("/") + suffix;
    }

    // Handle hyphenated words: "PÓS-GRADUAÇÃO" -> "Pós-Graduação"
    if (core.includes("-")) {
      const parts = core
        .split("-")
        .map((part, idx) => formatSingleToken(part, idx === 0 || part.length > 2));
      return prefix + parts.join("-") + suffix;
    }

    // If token already has intentional lowercase or mixed case (e.g., "(para", "emitidos"), preserve it
    const hasLower = /[a-záàâãéêíóôõúç]/.test(core);
    const hasUpper = /[A-ZÁÀÂÃÉÊÍÓÔÕÚÇ]/.test(core);
    if (hasLower) {
      return prefix + core + suffix;
    }

    const lower = core.toLowerCase();
    if (!forceCapitalize && LOWERCASE_WORDS.has(lower)) {
      return prefix + lower + suffix;
    }

    return prefix + capitalizeWord(lower) + suffix;
  }

  function toSmartTitleCase(input) {
    if (!input || typeof input !== "string") return input;
    const trimmed = input.replace(/\s+/g, " ").trim();
    if (!trimmed) return input;

    const tokens = trimmed.split(" ");
    let forceNext = true;

    const formatted = tokens.map((tok, index) => {
      if (tok === "-" || tok === "–" || tok === "—") {
        forceNext = true;
        return "·";
      }
      const shouldCap = index === 0 || forceNext || tok.startsWith("(");
      const result = formatSingleToken(tok, shouldCap);
      forceNext = /[:\-–—/]$/.test(tok);
      return result;
    });

    return formatted.join(" ");
  }

  function stripDiacritics(str) {
    return (str || "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase();
  }

  globalThis.VATitleCase = {
    toSmartTitleCase,
    stripDiacritics
  };
})();
