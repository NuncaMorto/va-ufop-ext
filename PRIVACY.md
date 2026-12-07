# Política de Privacidade — Vida Acadêmica · Extensão Web

**Última atualização:** 2026

A extensão **Vida Acadêmica · Extensão Web** é um projeto estudantil independente e de código aberto (licença **GNU GPLv3**), **sem vínculo oficial, endosso ou afiliação com a Universidade Federal de Ouro Preto (UFOP)**.

## 1. Coleta de Dados

**Esta extensão não coleta, armazena em servidores externos, vende nem compartilha nenhum dado pessoal ou de navegação.**

- Nenhuma credencial (CPF, senha, matrícula, cookies ou tokens de sessão) é lida para envio externo ou registrada pela extensão.
- Nenhuma informação acadêmica exibida nos portais (`*.ufop.br` e `*.ufop.edu.br`) é enviada para servidores de terceiros.
- A extensão não possui telemetria, analytics, rastreadores ou carregamento de código remoto.

## 2. Armazenamento Local no Navegador

A extensão utiliza exclusivamente a API local do navegador (`storage.local`) e um espelho local no `localStorage` do próprio domínio (para evitar piscadas de tema antes da renderização) apenas para salvar as preferências visuais escolhidas por você:

- Estado ligado/desligado da extensão (`enabled`);
- Preferência de tema (`light`, `dark` ou `system`);
- Paleta tonal selecionada (`accent`);
- Ativação do estilo em sistemas legados (`legacyEnabled`);
- Preferência de ocultar/mostrar o saldo e QR Code do RU (`hideRuBalance`);
- Lista de atalhos fixados em *Acesso Rápido* (`favorites` — apenas título, categoria e link da aplicação do portal).

Esses dados permanecem **100% no seu dispositivo** e podem ser apagados a qualquer momento removendo a extensão ou limpando os dados do navegador.

## 3. Permissões Utilizadas

- **`storage`**: necessária para salvar localmente as preferências visuais e favoritos descritos acima.
- **Acesso aos domínios `*://*.ufop.br/*` e `*://*.ufop.edu.br/*`**: necessário exclusivamente para aplicar as folhas de estilo (CSS) e melhorias de interface nos portais acadêmicos web da UFOP. A extensão não executa em nenhum outro site.

## 4. Código Aberto e Contato

Todo o código-fonte é público e auditável em:
https://github.com/NuncaMorto/va-ufop-ext

Para dúvidas, sugestões ou relatos de problemas, abra uma *issue* no repositório acima.

---

## Privacy Policy Summary (English)

**Vida Acadêmica · Extensão Web** is an independent, open-source (GPLv3) student browser extension with no official affiliation with Universidade Federal de Ouro Preto (UFOP).

- **No data collection:** We do not collect, transmit, sell, or share any personal data, credentials, browsing history, or academic content.
- **No remote code or analytics:** All code and fonts are bundled locally inside the extension package.
- **Local-only storage:** Only visual preferences (theme, color palette, toggle states, and pinned portal shortcuts) are stored locally in the browser via `storage.local` and domain `localStorage`.
- **Scoped host access:** Content scripts run strictly on `*.ufop.br` and `*.ufop.edu.br` to apply visual redesign styles and UI enhancements.
