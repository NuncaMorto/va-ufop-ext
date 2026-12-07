<p align="center">
  <img src="src/assets/icons/brand-icon.svg" alt="Ícone Vida Acadêmica · Extensão Web" width="84" height="84" />
</p>

<h1 align="center">Vida Acadêmica · Extensão Web (UFOP)</h1>

Extensão de navegador (**Manifest V3**, compatível com **Chrome, Edge, Brave, Opera e Firefox**) que traz o Design System oficial, tipografia (**Onest**), **Modo Claro / Escuro / Sistema** e as **9 paletas tonais** do aplicativo [**Vida Acadêmica**](https://github.com/NuncaMorto/Vida-Academica) para o **Portal MinhaUFOP**, **Venda Online de Tickets do RU** e **subsistemas acadêmicos legados da UFOP** (`*.ufop.br`).

> [!NOTE]
> **Projeto Independente:** Extensão estudantil de código aberto (**GNU GPLv3**), **sem qualquer vínculo oficial, endosso ou afiliação com a Universidade Federal de Ouro Preto (UFOP)**. Opera 100% localmente no navegador de forma não destrutiva, sem coletar dados nem interferir no funcionamento interno dos sistemas.

---

## Principais Recursos

- **9 Paletas Tonais + Modo Claro, Escuro e Automático:** Mesmas paletas oficiais do app *Vida Acadêmica* (**Vinho**, **Mata**, **Terracota**, **Ametista**, **Ouro Velho**, **Mineral**, **Cacau**, **Rubi** e **Cobalto**) acessíveis por um seletor compacto no popup da extensão ou direto na barra superior do portal.
- **Fonte Onest Local & Zero-FOUC:** Os 5 pesos da fonte **Onest** (`Regular` a `ExtraBold`, com `tabular-nums`) são carregados localmente via `document_start`, evitando piscadas de layout antigo e bloqueios de *Content-Security-Policy (CSP)*.
- **Popovers Fluidos em 1 Clique no MinhaUFOP:** Corrige os submenus originais dos quadros de categorias (*Assistência Estudantil*, *Biblioteca Digital*, *Graduação*, *Pesquisa e Pós-Graduação* e *Serviços*), abrindo no primeiro clique sem engasgar e sem empurrar os demais blocos da grade para baixo.
- **Busca Instantânea (`Ctrl + K`):** Pressione `Ctrl + K` (ou clique em `Ctrl K` na caixa de pesquisa) para filtrar e abrir qualquer aplicação do portal pelo teclado.
- **Acesso Rápido (Favoritos ★):** Fixe seus serviços mais utilizados (*Moodle*, *Atestado de Matrícula*, *Histórico Escolar*, *Recarga RU*) no topo do painel com 1 clique.
- **Legibilidade Natural (*Smart Title Case*):** Converte títulos em `CAIXA ALTA` exagerada para *Title Case* em português natural, preservando siglas acadêmicas (`UFOP`, `RU`, `SISRU`, `TCC`, `CAPES`, `CEAD`, `SIOF`, `NTI`, `DICIEN`).
- **Saldo RU com Modo Privacidade & Recarga Online:** Botão **Ocultar/Mostrar** (blur no saldo e QR Code), superfície branca isolada no QR Code para leitura nas catracas do RU mesmo no Tema Escuro, e tema dedicado para a página de **Venda Online de Tickets do RU** (`/vendaonlineticketsru/`).
- **Sistemas Legados JSF / PrimeFaces (`*.ufop.br`):** Moderniza automaticamente telas como *Emissão de Documentos*, *Documentos Digitais Emitidos*, *Acompanhamento de Ajuste de Matrícula* e *Acompanhamento de Requerimento* (com suporte a atualizações AJAX do JSF e desativação automática em `@media print` ao imprimir PDFs oficiais).
- **Reversível em Tempo Real:** Desative o switch no popup a qualquer momento para visualizar o site original instantaneamente, sem precisar recarregar a aba.

---

## Instalação (Modo Desenvolvedor)

### 1. Gerar os pacotes em `dist/`
```powershell
powershell -ExecutionPolicy Bypass -File .\scripts\package.ps1
```

### 2. Chrome, Edge, Brave ou Opera
1. Acesse `chrome://extensions` (ou `edge://extensions` / `brave://extensions`).
2. Ative a chave **Modo do desenvolvedor** no canto superior direito.
3. Clique em **Carregar sem compactação** (*Load unpacked*).
4. Selecione a pasta `dist/chromium` (ou `src/`).

### 3. Mozilla Firefox (128+)
1. Acesse `about:debugging#/runtime/this-firefox`.
2. Clique em **Carregar extensão temporária...** (*Load Temporary Add-on...*).
3. Selecione `dist/firefox/manifest.json` (ou `dist/va-ufop-ext-firefox.zip`).

---

## Estrutura do Repositório

```text
.
├── scripts/
│   └── package.ps1                  # Validador de manifesto e empacotador Chromium + Firefox
├── src/
│   ├── manifest.json                # Manifest V3 unificado
│   ├── assets/
│   │   ├── fonts/                   # Fonte Onest local (Regular, Medium, SemiBold, Bold, ExtraBold)
│   │   └── icons/                   # Ícones da extensão (16, 32, 48, 128 e SVG)
│   ├── shared/
│   │   └── storage.js               # Persistência multi-navegador + catálogo das 9 paletas tonais
│   ├── content/
│   │   ├── boot.js                  # Inicialização em document_start (Zero-FOUC + @font-face)
│   │   ├── title-case.js            # Formatador inteligente PT-BR com preservação de siglas UFOP
│   │   ├── command-palette.js       # Modal de busca rápida (Ctrl+K)
│   │   ├── minhaufop-enhancer.js    # Popovers 1-clique, Favoritos, seletor de cor e MutationObserver
│   │   ├── legacy-enhancer.js       # Detector e adaptador com suporte AJAX para JSF/tabelas *.ufop.br
│   │   └── index.js                 # Roteador de modo (minhaufop, ru-tickets ou legacy)
│   ├── styles/
│   │   ├── tokens.css               # Tokens canônicos e 9 paletas tonais (Light & Dark)
│   │   ├── minhaufop-login.css      # Redesign da tela de Login
│   │   ├── minhaufop-dashboard.css  # Header, Perfis, Cards com Popovers e Saldo RU
│   │   ├── ru-tickets.css           # Redesign da Venda Online de Tickets do RU
│   │   ├── components.css           # Favoritos, Command Palette e seletor compacto de paleta
│   │   └── legacy.css               # Redesign de formulários/tabelas JSF (com proteção @media print)
│   └── popup/
│       ├── popup.html               # Interface do popup da extensão
│       ├── popup.css                # Estilos adaptativos às 9 paletas
│       └── popup.js                 # Controle em tempo real (Liga/Desliga, Tema e Paleta Tonal)
└── tests/
    ├── verify.js                    # Suíte de verificação automatizada (Node.js)
    └── fixtures/                    # Snapshots HTML anonimizados para testes locais
```

---

## Licença

Distribuído sob a licença **GNU General Public License v3.0 (GPLv3)** — veja [LICENSE](./LICENSE) para mais detalhes.
