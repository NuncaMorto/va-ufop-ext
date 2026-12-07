# Guia de Submissão — Lojas Gratuitas (Firefox AMO e Microsoft Edge Add-ons)

Este arquivo reúne os textos prontos, respostas de privacidade e o passo a passo para publicar a extensão nas **lojas gratuitas**.

> **Pré-requisito:** Antes de enviar, faça push do `PRIVACY.md` para a branch `main` do repositório público `https://github.com/NuncaMorto/va-ufop-ext`, para que a URL da Política de Privacidade fique acessível publicamente.

---

## Dados Comuns para Ambas as Lojas

- **Nome:** `Vida Acadêmica · Extensão Web`
- **Resumo curto (≤ 132 caracteres):**
  `Redesign moderno com 9 paletas tonais, Modo Claro/Escuro, busca Ctrl+K e favoritos para os portais web da UFOP.`
- **Categoria:** Aparência / Produtividade (*Appearance* / *Productivity*)
- **Site / Página inicial:** `https://github.com/NuncaMorto/va-ufop-ext`
- **URL de Suporte:** `https://github.com/NuncaMorto/va-ufop-ext/issues`
- **URL da Política de Privacidade:** `https://github.com/NuncaMorto/va-ufop-ext/blob/main/PRIVACY.md`
- **Licença:** GNU General Public License v3.0 (GPL-3.0)

### Descrição Completa (copiar e colar)

```text
Modernize os portais acadêmicos web da UFOP (Portal MinhaUFOP, Venda Online de Tickets do RU e sistemas legados em *.ufop.br) com o Design System, tipografia Onest, Modo Claro/Escuro e as 9 paletas tonais do projeto Vida Acadêmica.

Aviso de independência: este é um projeto estudantil independente e de código aberto (GNU GPLv3), sem qualquer vínculo oficial, endosso ou afiliação com a Universidade Federal de Ouro Preto (UFOP). A extensão opera 100% localmente no navegador, sem coletar dados nem alterar o funcionamento interno dos sistemas.

Principais recursos:
• 9 paletas tonais + Modo Claro, Escuro e Automático (Sistema), configuráveis pelo popup ou diretamente no cabeçalho do portal.
• Popovers fluidos em 1 clique nas categorias do MinhaUFOP, sem deslocar o layout.
• Busca rápida (Ctrl + K) para encontrar e abrir qualquer aplicação do portal pelo teclado.
• Acesso Rápido (Favoritos ★) para fixar seus serviços mais usados no topo do painel.
• Legibilidade natural (Smart Title Case) em títulos em caixa alta, preservando siglas acadêmicas (UFOP, RU, SISRU, TCC, CEAD, etc.).
• Modo privacidade no saldo e QR Code do RU (botão Ocultar/Mostrar), mantendo fundo branco no QR Code mesmo no tema escuro.
• Suporte a sistemas legados JSF/PrimeFaces em *.ufop.br, com desativação automática na impressão (@media print).
• Reversível em tempo real: desative no popup a qualquer momento para voltar ao visual original instantaneamente.

Privacidade:
Nenhum dado pessoal, credencial ou informação acadêmica é coletado ou enviado a servidores externos. Apenas suas preferências visuais e atalhos fixados ficam salvos localmente no navegador.
```

---

## 1. Mozilla Firefox Add-ons (AMO) — Gratuito

**Painel:** https://addons.mozilla.org/developers/

1. Crie ou acesse sua conta Mozilla no Developer Hub.
2. Clique em **Submit a New Add-on** → escolha **On this site** (listado publicamente).
3. Envie o arquivo **`dist/va-ufop-ext-firefox.zip`**.
4. O AMO rodará a validação automática (`addons-linter`). O pacote já inclui `data_collection_permissions: { "required": ["none"] }` e zero `innerHTML` dinâmico.
5. Quando perguntar *"Do you need to submit source code?"*, selecione **No** (o código não é minificado nem transpilado; é JavaScript puro e legível).
6. Preencha os metadados com os textos acima.
   - **Screenshots:** no Firefox AMO, capturas de tela são **opcionais** — você pode publicar sem elas agora e adicionar depois se quiser.
7. Envie para revisão. Extensões MV3 limpas sem código remoto costumam ser aprovadas rapidamente.

---

## 2. Microsoft Edge Add-ons — Gratuito

**Painel:** https://partner.microsoft.com/dashboard/microsoftedge

1. Crie ou acesse sua conta gratuita no **Microsoft Partner Center** (programa *Microsoft Edge*).
2. Clique em **New extension** → envie o arquivo **`dist/va-ufop-ext-chromium.zip`**.
3. Na aba **Properties / Store listings**, preencha:
   - Nome, resumo curto, descrição completa, categoria e URL da Política de Privacidade acima.
   - **Notas para o revisor (Notes for certification):**
     ```text
     Esta extensão aplica apenas estilos visuais (CSS) e melhorias locais de interface nos portais acadêmicos da Universidade Federal de Ouro Preto (*.ufop.br e *.ufop.edu.br). O acesso completo ao dashboard requer credenciais estudantis da UFOP, mas a tela pública de login (https://zeppelin10.ufop.br/minhaufop/ ou https://minha.ufop.br) e o popup da extensão podem ser testados livremente sem login. A extensão não coleta nem transmite nenhum dado do usuário.
     ```
4. **Atenção sobre imagens no Edge Add-ons:**
   - O Edge Add-ons exige um **ícone de loja 300×300 PNG** (você pode exportar `src/assets/icons/brand-icon.svg` em 300×300) e **pelo menos 1 screenshot (1280×800 ou 640×400 PNG/JPG)**.
   - Como você não quer expor a tela inicial com CPF agora, quando for enviar ao Edge você pode usar um screenshot apenas do **popup da extensão** ou de uma **página de fixture anonimizada** (`tests/fixtures/minhaufop-dashboard.html`, que usa apenas `ESTUDANTE EXEMPLO DA SILVA` e `00.0.0000`).
5. Clique em **Publish** para enviar à revisão.
