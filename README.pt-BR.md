# Cash Fluence

[English](README.md) | **Português (Brasil)**

[![publish](https://github.com/andrelmd/cash-fluence-app/actions/workflows/publish.yml/badge.svg)](https://github.com/andrelmd/cash-fluence-app/actions/workflows/publish.yml)
[![Última Release](https://img.shields.io/github/v/release/andrelmd/cash-fluence-app)](https://github.com/andrelmd/cash-fluence-app/releases/latest)
[![Licença](https://img.shields.io/github/license/andrelmd/cash-fluence-app)](LICENSE)

> Aplicativo desktop e mobile de gerência financeira pessoal, focado em clareza, privacidade e simplicidade.

O Cash Fluence ajuda você a organizar seu dinheiro: crie categorias de gastos, planeje orçamentos mensais e acompanhe entradas e saídas de capital com gráficos que facilitam a visualização. Estruturado como um monorepo com núcleo de domínio compartilhado (`@cash-fluence/core`), ele roda nativamente no Desktop (Linux e Windows via Tauri) e no Android (via Expo / React Native), com todos os dados armazenados localmente em SQLite — sem conta e sem sincronização com a nuvem.

## ✨ Funcionalidades

- **Dashboard** — visão mensal de entradas, saídas e saldo (pago vs. previsto), gráfico interativo de evolução do saldo (`Saldo em conta` / `Resultado do mês`), resumo de gastos por categoria com progresso do orçamento e lançamentos pendentes com ação rápida de "marcar como pago".
- **Transações** — cadastre entradas e saídas com valor, descrição, categorias, meio de pagamento, data da transação, vencimento e pagamento. Suporta compras parceladas, que geram automaticamente as parcelas futuras, e filtros por vencimento, data da compra, categoria e status de pagamento.
- **Categorias** — organize as transações com nome e cor personalizados e defina um limite mensal de gastos opcional por categoria.
- **Planejamentos** — defina um orçamento mensal por categoria e acompanhe o planejado vs. o realizado. No dashboard, o planejamento do mês tem prioridade sobre o limite da categoria.
- **Recorrências** — configure entradas e saídas mensais recorrentes; as ocorrências do período são processadas automaticamente ao iniciar o app (e ao retornar ao primeiro plano no mobile), protegidas por lock para evitar processamento duplicado.
- **Backup JSON portável** — exporte e importe snapshots completos em JSON (`cash-fluence-backup-*.json`) entre Desktop e Android, com validação de schema, checagem de integridade referencial e substituição atômica em transação.
- **Configurações** — gerencie exportação/importação de backup JSON, tema (`Claro` / `Escuro` / `Sistema`), verificação de versão/atualizações e, no Desktop, consulte, mova ou exclua o arquivo do banco SQLite.
- **Experiência** — interface em português (pt-BR), tema claro/escuro/sistema, atualizações automáticas assinadas no Desktop via updater do Tauri e atualizações automáticas no Android via [Obtainium](docs/obtainium.md).

## 📥 Download

Baixe os instaladores mais recentes para Desktop (Linux e Windows) e o APK para Android (`cash-fluence-android-vX.Y.Z.apk`) na página de [Releases](https://github.com/andrelmd/cash-fluence-app/releases/latest).

- **Android (Obtainium):** siga o [guia de instalação e atualização automática via Obtainium](docs/obtainium.md) para acompanhar as atualizações de `cash-fluence-android-v*.apk` diretamente pelo GitHub Releases mantendo o seu banco SQLite local.

## 🧱 Tecnologias

| Camada  | Tecnologias                                                                                                        |
| ------- | ------------------------------------------------------------------------------------------------------------------ |
| Core    | TypeScript, Zod, dayjs, TanStack Query (`@cash-fluence/core` e `@cash-fluence/core/react`), SQL canônico `v1..v4`  |
| Desktop | React 19, Vite 7, Tailwind CSS 4, shadcn/ui, React Hook Form, Recharts, Tauri 2, Rust, SQLite (`tauri-plugin-sql`) |
| Mobile  | Expo SDK 58, React Native, `expo-router`, NativeWind v5 (Tailwind 4), `expo-sqlite`, `react-native-gifted-charts`  |
| Testes  | Vitest, Jest (`jest-expo`), Testing Library (React e React Native), jsdom, `node:sqlite`, `cargo test`             |

## 🔒 Dados e Privacidade

- **Local-first:** tudo fica em um banco de dados SQLite local no seu dispositivo. Não há conta, sincronização com a nuvem nem envio de dados do usuário para serviços externos.
- **Local configurável no Desktop e isolamento no Android:** no Desktop, o banco padrão fica em `${VITE_DB_HOST || "cash_fluence"}.db` no diretório de configuração do sistema operacional (podendo ser movido ou excluído em **Configurações**). No Android, o banco fica no armazenamento privado do aplicativo (`cash_fluence.db`) com `android:allowBackup="false"`.
- **Migrações SQL compartilhadas:** os arquivos SQL canônicos em `packages/core/src/database/sql/` (`v1.sql`–`v4.sql`) alimentam tanto o Desktop (embutidos no Rust via `sqlx`) quanto o Android (via `SqlMigrationRunner` e `migrations.generated.ts`).
- **Backups portáveis e atualizações assinadas:** backups JSON transferem seus dados entre Desktop e Android. O Desktop verifica atualizações assinadas (`latest.json`) no GitHub Releases via updater do Tauri, e os APKs Android são assinados com um único keystore de release para garantir atualizações contínuas pelo Obtainium.

## 🛠️ Desenvolvimento (Como Compilar da Fonte)

### Pré-requisitos

- [mise](https://mise.jdx.dev/) para gerenciar a toolchain. [Node.js](https://nodejs.org/) **26.15.1**, [Rust](https://www.rust-lang.org/) **1.101.0** e [Java](https://adoptium.net/) **temurin-21** estão fixados em `mise.toml` (também é possível instalá-los manualmente nessas versões).
- Dependências de sistema do Tauri 2 (Desktop):
    - **Linux:** WebKitGTK 4.1, JavaScriptCoreGTK 4.1, `libappindicator3-dev`, `librsvg2-dev`, `patchelf` (veja os pacotes exatos usados na CI em [publish.yml](.github/workflows/publish.yml)).
    - **Windows:** WebView2 e Microsoft C++ Build Tools.
    - Consulte o [guia de pré-requisitos do Tauri](https://tauri.app/start/prerequisites/) para mais detalhes.
- Android SDK e emulador/dispositivo (builds nativos Mobile): Android Studio / SDK Build-Tools (`ANDROID_HOME` configurado) para `expo run:android`.

### Como rodar

1.  **Clone o repositório:**

    ```sh
    git clone https://github.com/andrelmd/cash-fluence-app.git
    cd cash-fluence-app
    ```

2.  **Instale a toolchain fixada com o mise** (pule se Node.js, Rust e Java 21 já estiverem nas versões necessárias):

    ```sh
    mise install
    ```

3.  **Instale as dependências do monorepo:**

    ```sh
    npm install
    ```

4.  **Execute o ambiente de desenvolvimento:**
    - **Desktop (Tauri + Vite em `http://localhost:1420`):**

        ```sh
        npm --workspace @cash-fluence/desktop run tauri dev
        ```

    - **Mobile (Expo Metro / Android):**

        ```sh
        npm run mobile
        # ou para compilar/executar no emulador ou dispositivo Android:
        npm --workspace @cash-fluence/mobile run android
        ```

### Scripts disponíveis

| Comando                                                 | Descrição                                                                           |
| ------------------------------------------------------- | ----------------------------------------------------------------------------------- |
| `npm run dev:desktop`                                   | Inicia apenas o servidor de desenvolvimento do Vite para o Desktop                  |
| `npm run build:desktop`                                 | Verifica os tipos e compila o frontend Desktop em `apps/desktop/dist/`              |
| `npm --workspace @cash-fluence/desktop run tauri dev`   | Inicia o ambiente completo de desenvolvimento Desktop (Rust + Vite)                 |
| `npm --workspace @cash-fluence/desktop run tauri build` | Gera os pacotes de produção do aplicativo Desktop                                   |
| `npm run mobile`                                        | Inicia o servidor de desenvolvimento do Expo para `@cash-fluence/mobile`            |
| `npm --workspace @cash-fluence/mobile run android`      | Compila e executa o app Android localmente                                          |
| `npm --workspace @cash-fluence/mobile test`             | Executa a suíte de testes Mobile (Jest + Testing Library)                           |
| `npm --workspace @cash-fluence/mobile run typecheck`    | Verifica os tipos de `@cash-fluence/mobile` (`tsc --noEmit`)                        |
| `npm --workspace @cash-fluence/mobile exec expo-doctor` | Valida a integridade do projeto Expo SDK 58                                         |
| `npm test`                                              | Executa as suítes Vitest de `@cash-fluence/core` e `@cash-fluence/desktop`          |
| `npm run lint`                                          | Executa o ESLint em todos os workspaces do monorepo                                 |
| `npm run format:check`                                  | Verifica a formatação com Prettier                                                  |
| `npm run sync:migrations`                               | Regenera `migrations.generated.ts` a partir de `packages/core/src/database/sql/`    |
| `npm run check:migrations`                              | Verifica se `migrations.generated.ts` está sincronizado (`--check`)                 |
| `npm run check:release`                                 | Valida paridade de versão, migrações, config Obtainium/updater e hooks de release   |
| `npm run bump:version -- <X.Y.Z>`                       | Atualiza a versão em todos os pacotes, lockfile, Cargo e configurações Tauri juntos |

### Estrutura do projeto

```text
packages/core/             # @cash-fluence/core (domínio compartilhado, SQL e hooks React)
├── src/
│   ├── backup/            # schema Zod de backup JSON e BackupService
│   ├── categories/        # domínio, repositórios e helpers de categorias
│   ├── database/          # DatabaseService, QueryBuilder, DataMapper, migrations/ e sql/
│   ├── lock/              # entidade, repositório e serviço de lock de execução
│   ├── logger/            # interfaces de Logger, LoggerService e ConsoleLoggerAdapter
│   ├── plannings/         # domínio, repositório e serviço de planejamentos
│   ├── react/             # @cash-fluence/core/react (CoreServicesProvider, PeriodFilterContext, hooks/)
│   ├── recurrences/       # domínio, helper de agendamento e processador de recorrências
│   ├── services/          # contrato CoreServices e wiring createCoreServices
│   └── transactions/      # domínio, repositório e serviço de transações
apps/desktop/              # @cash-fluence/desktop (aplicativo desktop Tauri v2)
├── src/                   # UI React 19, adapters SQLite/Logger Tauri, configurações e testes
└── src-tauri/             # backend Rust (caminho do banco, sql_transaction, backup I/O, migrações)
apps/mobile/               # @cash-fluence/mobile (aplicativo Expo SDK 58 + NativeWind v5)
├── app/                   # rotas baseadas em arquivos do expo-router ((tabs)/, settings.tsx)
├── plugins/               # plugins de configuração Expo (*.plugin.js, ex.: assinatura Android)
└── src/                   # telas React Native, ExpoSqliteAdapter, configurações e specs Jest
scripts/                   # sync-migrations.mjs, check-release-readiness.mjs, bump-version.mjs
docs/                      # documentação (ex.: docs/obtainium.md)
```

### Testes

Os testes unitários, de hooks, de migrações e de componentes ficam ao lado dos arquivos-fonte no formato `*.spec.ts(x)`. Execute `npm test` (Vitest de Core + Desktop), `npm --workspace @cash-fluence/mobile test` (Jest Mobile) e `cargo test --manifest-path apps/desktop/src-tauri/Cargo.toml` (backend Rust) antes de abrir um pull request.

## 🤝 Contribuição

Contribuições, relatos de bugs e sugestões de funcionalidades são bem-vindos!

1. Abra uma issue para discutir mudanças maiores antes de começar.
2. Crie uma branch a partir da `main` usando prefixos de Conventional Commits (por exemplo `feat/...`, `fix/...`, `docs/...` ou `refactor/...`).
3. Mantenha os commits semânticos e focados (`commitlint` + `lint-staged` rodam pelos hooks do Husky) e abra um pull request.
4. Não faça commits diretamente em `main`.

### Fluxo de Release Unificado

O push de uma tag `cash-fluence-vX.Y.Z` apontando para um commit na `main` dispara o workflow `.github/workflows/publish.yml`, que executa validações de preflight (incluindo verificar se a tag está na `main` e corresponde ao `package.json`), gera os instaladores Desktop para Linux e Windows (`latest.json` + `.sig`) e o APK Android assinado (`cash-fluence-android-vX.Y.Z.apk`), e verifica se todos os artefatos estão anexados ao draft de release unificado `cash-fluence-vX.Y.Z`.

- Use `npm run bump:version -- <X.Y.Z>` para atualizar juntos `package.json` raiz, `packages/core/package.json`, `apps/desktop/package.json`, `apps/mobile/package.json`, `package-lock.json`, `apps/desktop/src-tauri/Cargo.toml`, `apps/desktop/src-tauri/Cargo.lock` e `apps/desktop/src-tauri/tauri.conf.json`.
- O hook `.husky/pre-push` executa `npm run check:release` (além de verificar árvore limpa, paridade de tag e se o commit da tag está na `main`) antes de permitir pushes para `main` ou tags `cash-fluence-v*`, evitando releases incompletos ou dessincronizados.

## 🤖 Declaração de uso de IA

Parte do código, dos testes, da documentação e das revisões deste projeto foi produzida com o auxílio de ferramentas de inteligência artificial (assistentes de programação baseados em grandes modelos de linguagem). Todo o conteúdo gerado por IA foi revisado, testado e validado por pessoas antes de ser incorporado ao projeto. O mantenedor do projeto é o responsável final pela arquitetura, pelas decisões técnicas e pelo funcionamento do aplicativo.

O Cash Fluence não utiliza IA em tempo de execução e não envia dados do usuário para serviços de IA.

## 📜 Licença

Este projeto está licenciado sob a GNU General Public License v3.0 (GPL-3.0). Veja o arquivo [LICENSE](LICENSE) para mais detalhes.
