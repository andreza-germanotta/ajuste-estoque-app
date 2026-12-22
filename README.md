# 📦 Sistema Web de Governança e Conciliação de Ajustes de Estoque

![React](https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=black)
![Vite](https://img.shields.io/badge/Vite-Build_Tool-646CFF?style=for-the-badge&logo=vite&logoColor=white)
![Firebase](https://img.shields.io/badge/Firebase-Auth_%26_Firestore-FFCA28?style=for-the-badge&logo=firebase&logoColor=black)
![Google Workspace](https://img.shields.io/badge/Apps_Script-Serverless_Webhook-4285F4?style=for-the-badge&logo=google&logoColor=white)

Aplicação web *full-stack serverless* desenvolvida para **estruturar, auditar e automatizar o fluxo de solicitações de ajuste de inventário** entre unidades de negócio (**Lojas Físicas** e **Polos de Venda Direta**) e a central de **Suprimentos / Controle de Estoque**. Substitui solicitações informais por e-mail e planilhas descentralizadas por um pipeline rastreável em tempo real, pronto para **conciliação com o ERP e análise de perdas**.

---

## 🖥️ Preview da Aplicação (Modo Demonstração)

### Painel Central de Suprimentos (Aprovação & Auditoria)
![Painel Central de Suprimentos](./docs/screenshots/suprimentos-dashboard.png)

### Módulo Analítico de Estatísticas & Exportação CSV para ERP
![Estatísticas e Relatórios por Canal e PDV](./docs/screenshots/suprimentos-analytics.png)

### Visão da Gestora de Unidade (Abertura com Evidência Fotográfica)
![Painel da Gestora](./docs/screenshots/gestora-dashboard.png)

---

## 🏗️ Arquitetura Serverless & Integração de Dados

```mermaid
flowchart LR
    subgraph Front["Frontend React 19 + Vite"]
        LOG["Autenticação & Troca de Senha no 1º Acesso"]
        GES["Painel Gestora (Filtro por PDV)"]
        SUP["Painel Suprimentos & Analytics"]
    end

    subgraph Cloud["Backend Serverless & Dados"]
        AUTH["Firebase Authentication"]
        FS[("Cloud Firestore (Real-time NoSQL)")]
        GAS["Google Apps Script (Webhook Serverless)"]
        DRV["Google Drive (Evidências Fotográficas)"]
        SHT["Google Sheets CSV (Catálogo Mestre SKUs/Lojas)"]
    end

    subgraph Out["Saída Analítica"]
        ERP["Exportação CSV UTF-8 BOM (Conciliação ERP / BI)"]
    end

    LOG --> AUTH
    SHT -->|"PapaParse Streaming"| GES
    GES -->|"Upload Base64 & Alerta E-mail"| GAS --> DRV
    GES <-->|"onSnapshot Real-time"| FS <--> SUP
    SUP --> ERP
```

---

## 🧠 Destaques de Engenharia, Governança de Dados & Automação

1. **Controle de Acesso Baseado em Papéis (RBAC) & Segurança de Onboarding:**
   - Segregação dinâmica entre **Gestoras de Ponta** (visualizam e operam estritamente os PDVs vinculados ao seu e-mail no cadastro mestre), **Gerências Regionais de Canal** (`Loja` ou `VD`) e **Backoffice de Suprimentos**.
   - Interceptação automática de primeiro acesso (`TrocarSenha.jsx`), exigindo redefinição imediata da senha temporária inicial antes de liberar o painel operacional.
2. **Desacoplamento de Armazenamento via Webhook Serverless (Google Apps Script):**
   - Em vez de onerar o banco transacional com binários pesados, as fotos de avarias são convertidas no cliente e processadas por um endpoint serverless no Apps Script, que armazena a evidência no Google Drive corporativo, retorna apenas a URL assinada para gravação no Firestore e dispara notificações automáticas de *workflow* por e-mail.
3. **Catálogo Mestre Descentralizado (`Business-Friendly`):**
   - Consumo assíncrono de catálogos de Produtos e Unidades via `PapaParse` a partir de visões CSV publicadas, permitindo que a equipe de Cadastro atualize SKUs sem necessidade de *redeploy* da aplicação.
4. **Camada Analítica Integrada & Conciliação com ERP (`SuprimentosEstatisticas.jsx`):**
   - Agregação em memória (`useMemo`) por **Ano → Mês → Canal (Loja Física vs. Venda Direta) → Unidade**, contabilizando solicitações *Aceitas*, *Recusadas* e *Pendentes*.
   - Exportação nativa em `.csv` com codificação `UTF-8 BOM` (`;`), estruturada para ingestão direta no ERP ou em ferramentas de BI (Power BI / Excel).

---

## ⚡ Como Executar Localmente (Com Modo Demonstração Integrado)

A aplicação possui um **Modo Demonstração Interativo** na tela inicial: você pode testar imediatamente tanto a **Visão Gestora (PDV)** quanto a **Visão Suprimentos (Admin & Analytics)** com dados sintéticos pré-carregados, **sem precisar configurar chaves do Firebase**:

```bash
# 1. Clone o repositório
git clone https://github.com/andreza-germanotta/ajuste-estoque-app.git
cd ajuste-estoque-app

# 2. Instale as dependências
npm install

# 3. Inicie o servidor de desenvolvimento
npm run dev
```

Acesse `http://localhost:5173` e clique em **"Visão Gestora (PDV)"** ou **"Visão Suprimentos"** no rodapé do card de login para navegar pelos fluxos completos.

### Configuração para Produção
Copie `.env.example` para `.env` e preencha as credenciais do seu projeto Firebase, a URL do Webhook do Google Apps Script, os links CSV dos catálogos (veja modelos em `./examples/`) e os e-mails de governança RBAC.

---

## 📂 Estrutura do Repositório

```text
ajuste-estoque-app/
├── docs/screenshots/                       # Capturas reais das telas em Modo Demonstração
├── examples/                               # Modelos CSV de Lojas e Produtos
├── src/
│   ├── components/
│   │   ├── Login.jsx                       # Autenticação Firebase, Reset de Senha e Modo Demo
│   │   ├── TrocarSenha.jsx                 # Fluxo obrigatório de segurança no primeiro acesso
│   │   ├── GestoraDashboard.jsx            # Solicitação de ajustes com filtro por PDV e upload de foto
│   │   ├── SuprimentosDashboard.jsx        # Fila em tempo real de auditoria, aprovação e recusa motivada
│   │   └── SuprimentosEstatisticas.jsx     # Painel analítico mensal/anual por canal e exportação CSV
│   ├── demoData.js                         # Massa de dados fictícia para simulação de portfólio
│   ├── firebase.js                         # Inicialização resiliente do Firebase SDK
│   └── App.jsx
├── .env.example                            # Variáveis de ambiente documentadas
├── package.json
└── README.md
```
