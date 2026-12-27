# Cash Fluence

[English](README.md) | **Português (Brasil)**

[![publish](https://github.com/andrelmd/cash-fluence-app/actions/workflows/publish.yml/badge.svg)](https://github.com/andrelmd/cash-fluence-app/actions/workflows/publish.yml)
[![Última Release](https://img.shields.io/github/v/release/andrelmd/cash-fluence-app)](https://github.com/andrelmd/cash-fluence-app/releases/latest)
[![Licença](https://img.shields.io/github/license/andrelmd/cash-fluence-app)](LICENSE)

> Aplicativo desktop de gerência financeira pessoal, focado em clareza, privacidade e simplicidade.

O Cash Fluence ajuda você a organizar seu dinheiro: crie categorias de gastos, planeje orçamentos mensais e acompanhe entradas e saídas de capital com gráficos que facilitam a visualização. É um aplicativo desktop nativo para Linux e Windows, com todos os dados armazenados localmente em SQLite — sem conta e sem sincronização com a nuvem.

## ✨ Funcionalidades

- **Dashboard** — visão mensal de entradas, saídas e saldo (pago vs. previsto), gráfico de evolução do saldo, resumo de gastos por categoria com progresso do orçamento e tabela de lançamentos pendentes com ação rápida de "marcar como pago".
- **Transações** — cadastre entradas e saídas com valor, descrição, categorias, meio de pagamento, data da transação, vencimento e pagamento. Suporta compras parceladas, que geram automaticamente as parcelas futuras, e filtros por vencimento ou data da compra.
- **Categorias** — organize as transações com nome e cor personalizados e defina um limite mensal de gastos opcional por categoria.
- **Planejamentos** — defina um orçamento mensal por categoria e acompanhe o planejado vs. o realizado. No dashboard, o planejamento do mês tem prioridade sobre o limite da categoria.
- **Recorrências** — configure entradas e saídas mensais recorrentes; as ocorrências do período são processadas automaticamente na inicialização do aplicativo (com lock para evitar processamento duplicado).
- **Configurações** — consulte o local do banco de dados, mova ou exclua o arquivo do banco e verifique atualizações do aplicativo.
- **Experiência** — interface em português (pt-BR), tema claro/escuro/sistema e atualizações automáticas via GitHub Releases.

## 📥 Download

Baixe o instalador mais recente na página de [Releases](https://github.com/andrelmd/cash-fluence-app/releases/latest). Há binários disponíveis para Linux e Windows.

## 🧱 Tecnologias

| Camada    | Tecnologias                                                                                                     |
| --------- | --------------------------------------------------------------------------------------------------------------- |
| Frontend  | React 19, TypeScript, Vite 7, Tailwind CSS 4, shadcn/ui, TanStack Query, React Hook Form, Zod, Recharts        |
| Desktop   | Tauri 2                                                                                                         |
| Backend   | Rust, SQLite (`tauri-plugin-sql`), migrações SQL                                                                |
| Testes    | Vitest, Testing Library, jsdom                                                                                  |

## 🔒 Dados e Privacidade

- **Local-first:** tudo fica em um único banco de dados SQLite na sua máquina. Não há conta, sincronização com a nuvem nem envio de dados do usuário para serviços externos.
- **Local configurável:** por padrão, o banco fica em `${VITE_DB_HOST || "cash_fluence"}.db` no diretório de configuração do aplicativo do sistema operacional. Ele pode ser movido ou excluído em **Configurações**.
- **Migrações:** o backend em Rust resolve o caminho do banco e executa as migrações SQL automaticamente ao iniciar.
- **Atualizações:** o aplicativo verifica atualizações assinadas no GitHub Releases por meio do updater do Tauri.

## 🛠️ Desenvolvimento (Como Compilar da Fonte)

### Pré-requisitos

- [mise](https://mise.jdx.dev/) para gerenciar a toolchain. [Node.js](https://nodejs.org/) **26.15.1** e [Rust](https://www.rust-lang.org/) **1.101.0** estão fixados em `mise.toml` (também é possível instalá-los manualmente nessas versões).
- Dependências de sistema do Tauri 2:
  - **Linux:** WebKitGTK 4.1, JavaScriptCoreGTK 4.1, `libappindicator3-dev`, `librsvg2-dev`, `patchelf` (veja os pacotes exatos usados na CI em [publish.yml](.github/workflows/publish.yml)).
  - **Windows:** WebView2 e Microsoft C++ Build Tools.
  - Consulte o [guia de pré-requisitos do Tauri](https://tauri.app/start/prerequisites/) para mais detalhes.

### Como rodar

1.  **Clone o repositório:**

    ```sh
    git clone https://github.com/andrelmd/cash-fluence-app.git
    cd cash-fluence-app
    ```

2.  **Instale a toolchain fixada com o mise** (pule se o Node.js e o Rust já estiverem nas versões necessárias):

    ```sh
    mise install
    ```

3.  **Instale as dependências do frontend:**

    ```sh
    npm install
    ```

4.  **Execute o ambiente de desenvolvimento:**

    O Tauri irá instalar as dependências do Rust e compilar o backend automaticamente. O frontend fica disponível em `http://localhost:1420`.

    ```sh
    npm run tauri dev
    ```

### Scripts disponíveis

| Comando               | Descrição                                                |
| --------------------- | -------------------------------------------------------- |
| `npm run dev`         | Inicia apenas o servidor de desenvolvimento do Vite      |
| `npm run tauri dev`   | Inicia o ambiente completo de desenvolvimento desktop    |
| `npm test`            | Executa a suíte de testes uma vez (Vitest)               |
| `npm run test:watch`  | Executa os testes em modo watch                          |
| `npm run build`       | Verifica os tipos e compila o frontend em `dist/`        |
| `npm run tauri build` | Gera os pacotes de produção do aplicativo desktop        |
| `npm run prettier`    | Formata os arquivos de `src/` com Prettier               |

### Estrutura do projeto

```text
src/                       # Frontend React
├── categories/            # feature: categorias
├── dashboard/             # feature: dashboard e gráficos
├── transactions/          # feature: transações
├── plannings/             # feature: planejamentos mensais
├── recurrences/           # feature: recorrências
├── settings/              # feature: configurações
├── lock/                  # feature: locks de execução
├── database/              # adapter SQLite genérico, query builder e serviço
├── components/            # shell do app e primitivos shadcn/ui
├── contexts/              # contextos de tema, filtro de período e updater
├── hooks/                 # hooks de TanStack Query
├── helpers/ utils/ types/ # utilitários e contratos compartilhados
src-tauri/                 # Backend Rust
├── src/database.rs        # resolução do caminho do banco e comandos
├── src/migrations/        # migrações SQL (v1..v4)
└── src/lib.rs             # configuração do app, plugins e comandos
```

### Testes

Os testes unitários e de componentes ficam ao lado dos arquivos-fonte, no formato `*.spec.ts(x)`, e usam Vitest com Testing Library. Execute `npm test` antes de compilar ou abrir um pull request. O TypeScript também verifica os testes durante `npm run build`.

## 🤝 Contribuição

Contribuições, relatos de bugs e sugestões de funcionalidades são bem-vindos!

1. Abra uma issue para discutir mudanças maiores antes de começar.
2. Crie uma branch a partir da `main` usando prefixos de Conventional Commits (por exemplo `feat/...`, `fix/...`, `docs/...` ou `refactor/...`).
3. Mantenha os commits semânticos e focados, execute `npm test` e abra um pull request.
4. Não faça commits diretamente em `main` ou `release`.

O push para a branch `release` dispara o workflow de publicação, que gera os artefatos para Linux e Windows em um draft de release do GitHub. Ao subir a versão, atualize juntos `package.json`, `package-lock.json`, `src-tauri/Cargo.toml`, `src-tauri/Cargo.lock` e `src-tauri/tauri.conf.json`.

## 🤖 Declaração de uso de IA

Parte do código, dos testes, da documentação e das revisões deste projeto foi produzida com o auxílio de ferramentas de inteligência artificial (assistentes de programação baseados em grandes modelos de linguagem). Todo o conteúdo gerado por IA foi revisado, testado e validado por pessoas antes de ser incorporado ao projeto. O mantenedor do projeto é o responsável final pela arquitetura, pelas decisões técnicas e pelo funcionamento do aplicativo.

O Cash Fluence não utiliza IA em tempo de execução e não envia dados do usuário para serviços de IA.

## 📜 Licença

Este projeto está licenciado sob a GNU General Public License v3.0 (GPL-3.0). Veja o arquivo [LICENSE](LICENSE) para mais detalhes.
