const assert = require("assert");
const fs = require("fs");
const path = require("path");

require("../src/shared/storage.js");
require("../src/content/title-case.js");
const { toSmartTitleCase, stripDiacritics } = globalThis.VATitleCase;
const { PALETTES, normalizeAccent } = globalThis.VAStorage;

console.log("==> Testing Smart Title-Case Formatter...");

const cases = [
  ["ASSISTÊNCIA ESTUDANTIL", "Assistência Estudantil"],
  [
    "CADASTRO PARA PROGRAMAS DE ASSISTÊNCIA ESTUDANTIL",
    "Cadastro para Programas de Assistência Estudantil"
  ],
  [
    "SIOF - SISTEMA INTEGRADO DE SOLICITAÇÃO ONLINE DE FICHAS",
    "SIOF · Sistema Integrado de Solicitação Online de Fichas"
  ],
  ["MOODLE GRADUAÇÃO PRESENCIAL 2026/2", "Moodle Graduação Presencial 2026/2"],
  [
    "MOODLE GRADUAÇÃO A DISTANCIA (CEAD) 2026/2",
    "Moodle Graduação a Distância (CEAD) 2026/2"
  ],
  [
    "ACESSO DIPLOMA DIGITAL (para diplomas emitidos a partir de 1º de janeiro de 2022)",
    "Acesso Diploma Digital (para diplomas emitidos a partir de 1º de janeiro de 2022)"
  ],
  ["SISRU - ÁREA DO USUARIO", "SISRU · Área do Usuário"],
  ["PESQUISA E PÓS-GRADUAÇÃO", "Pesquisa e Pós-Graduação"]
];

for (const [input, expected] of cases) {
  const actual = toSmartTitleCase(input);
  assert.strictEqual(actual, expected, `Expected "${expected}", got "${actual}"`);
}

assert.strictEqual(stripDiacritics("Histórico Escolar"), "historico escolar");
console.log(`    Passed ${cases.length + 1} formatter assertions!`);

console.log("==> Verifying 9 Vida Acadêmica Tonal Palettes...");
assert.strictEqual(PALETTES.length, 9, "Expected all 9 Vida Acadêmica palettes");
assert.strictEqual(normalizeAccent("green"), "GREEN");
assert.strictEqual(normalizeAccent("invalid"), "RED");

const tokensCss = fs.readFileSync(path.join(__dirname, "..", "src", "styles", "tokens.css"), "utf8");
const popupCss = fs.readFileSync(path.join(__dirname, "..", "src", "popup", "popup.css"), "utf8");
for (const p of PALETTES) {
  assert.ok(
    tokensCss.includes(`[data-va-accent="${p.id}"]`),
    `Missing light palette ${p.id} in tokens.css`
  );
  assert.ok(
    tokensCss.includes(`[data-va-theme="dark"][data-va-accent="${p.id}"]`),
    `Missing dark palette ${p.id} in tokens.css`
  );
  assert.ok(
    popupCss.includes(`[data-accent="${p.id}"]`),
    `Missing palette ${p.id} in popup.css`
  );
}
console.log("    All 9 Light + 9 Dark palettes verified across tokens.css and popup.css!");

console.log("==> Verifying CSS anti-fragility (zero volatile _ngcontent selectors)...");
const cssDir = path.join(__dirname, "..", "src", "styles");
for (const file of fs.readdirSync(cssDir)) {
  if (!file.endsWith(".css")) continue;
  const content = fs.readFileSync(path.join(cssDir, file), "utf8");
  assert.ok(!content.includes("_ngcontent"), `Volatile [_ngcontent] selector found in ${file}!`);
  assert.ok(!content.includes("_nghost"), `Volatile [_nghost] selector found in ${file}!`);
}
console.log("    All 6 CSS stylesheets are free of volatile Angular build attributes!");

console.log("==> Verifying Chromium & Firefox packaged manifests...");
const chromiumManifest = JSON.parse(
  fs.readFileSync(path.join(__dirname, "..", "dist", "chromium", "manifest.json"), "utf8")
);
const firefoxManifest = JSON.parse(
  fs.readFileSync(path.join(__dirname, "..", "dist", "firefox", "manifest.json"), "utf8")
);

assert.strictEqual(chromiumManifest.manifest_version, 3);
assert.strictEqual(chromiumManifest.version, "1.2.0");
assert.strictEqual(chromiumManifest.homepage_url, "https://github.com/NuncaMorto/va-ufop-ext");
assert.strictEqual(chromiumManifest.browser_specific_settings, undefined);
assert.strictEqual(firefoxManifest.homepage_url, "https://github.com/NuncaMorto/va-ufop-ext");
assert.strictEqual(
  firefoxManifest.browser_specific_settings.gecko.id,
  "minhaufop-theme@vidaacademica.ufop"
);
assert.deepStrictEqual(
  firefoxManifest.browser_specific_settings.gecko.data_collection_permissions,
  { required: ["none"] }
);
console.log("    Both Chromium and Firefox dist packages verified!");

console.log("==> Verifying zero innerHTML assignments across src/**/*.js (AMO compliance)...");
function walkJs(dir) {
  let results = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results = results.concat(walkJs(full));
    } else if (entry.name.endsWith(".js")) {
      results.push(full);
    }
  }
  return results;
}
for (const jsFile of walkJs(path.join(__dirname, "..", "src"))) {
  const code = fs.readFileSync(jsFile, "utf8");
  assert.ok(
    !/\.innerHTML\s*=/.test(code),
    `Unsafe innerHTML assignment found in ${path.relative(path.join(__dirname, ".."), jsFile)}`
  );
}
console.log("    All source JS files are free of innerHTML assignments!");
