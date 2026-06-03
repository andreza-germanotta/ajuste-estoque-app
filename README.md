# 📦 Aplicativo de Ajuste de Estoque

Bem-vindo ao repositório do **Ajuste de Estoque**, uma aplicação web corporativa desenvolvida para digitalizar e otimizar a comunicação entre as lojas (Gestoras) e a central de abastecimento (Suprimentos). 

A aplicação substitui processos manuais (como planilhas avulsas e e-mails) por um fluxo de aprovação e registro centralizado em tempo real.

---

## 🚀 Tecnologias Utilizadas

- **Front-end:** React.js, configurado com [Vite](https://vitejs.dev/) para máxima performance e *Hot Module Replacement* ultrarrápido.
- **Back-end & Banco de Dados:** Firebase (Firestore) para armazenamento de dados NoSQL em tempo real.
- **Autenticação:** Firebase Authentication.
- **Estilização:** CSS Modular / Vanilla CSS focado na usabilidade de operações de retaguarda de loja.

---

## 🎯 Arquitetura de Perfis (RBAC)

O sistema foi desenhado com controle de acesso baseado em papéis (Role-Based Access Control). Ao realizar o login, a interface e as permissões se adaptam automaticamente ao perfil do usuário:

1. **Gestora de Loja:**
   - Pode visualizar o estoque atual da sua unidade.
   - Solicita ajustes (sobras, avarias, furtos, etc).
   - Acompanha o status das suas solicitações (Pendente, Aprovado, Recusado).

2. **Equipe de Suprimentos (Backoffice):**
   - Possui uma visão macro de todas as lojas.
   - Avalia, aprova ou recusa as solicitações de ajuste feitas pelas gestoras.
   - Audita e exporta os dados para conciliação com o ERP.

> **Segurança adicional:** O sistema conta com uma regra de segurança que intercepta o primeiro acesso (`primeiroAcesso`) do usuário, forçando-o a trocar a senha padrão antes de acessar qualquer dashboard corporativo.

---

## 📈 Integração com Google Workspace (Sheets & Apps Script)

O aplicativo resolveu o desafio de manter as listas de Lojas e SKUs atualizadas sem precisar criar interfaces administrativas complexas no sistema:

1. **Gestão Descentralizada (Google Sheets via CSV):** As listas de `Produtos` e `Lojas` são consumidas diretamente de links públicos do Google Sheets em formato `.csv`.
   - Isso permite que o Backoffice atualize produtos e adicione gerentes de loja em uma planilha familiar, e o sistema reflete essas mudanças instantaneamente.
   - Filtros inteligentes cruzam o E-mail de login com as planilhas para garantir que cada Gestora só possa abrir ajustes para as suas respectivas lojas.

2. **Google Apps Script:** O sistema faz chamadas para um Webhook no Apps Script para executar ações pesadas fora do frontend:
   - **Upload de Fotos:** As imagens das avarias não lotam o banco de dados principal. O frontend converte a foto em Base64 e o Apps Script faz o upload silencioso no Google Drive, devolvendo apenas a URL.
   - **E-mails Automáticos:** Envia notificações por e-mail para a área de Suprimentos no momento em que uma Gestora envia uma solicitação com foto e justificativa.

---

## 📊 Estatísticas e Exportação de Dados (CSV)

O Dashboard de Suprimentos não serve apenas para aprovar ou recusar pedidos. Ele conta com uma aba dedicada a **Estatísticas e Relatórios**, onde a equipe pode:
- Visualizar de forma agregada (por ano e por mês) o volume total de ajustes de estoque.
- Observar o detalhamento por Canal (Lojas Físicas vs. Venda Direta) e por PDV individual, com indicadores de requisições Aceitas, Recusadas e Pendentes.
- **Exportação Nativa em CSV:** Com apenas um clique no botão "Exportar CSV", todo esse painel analítico do ano filtrado é baixado. Isso é fundamental para que a equipe de Suprimentos importe os dados de ajuste da web e faça o cruzamento com o ERP principal da empresa (dar baixa sistêmica no estoque, abater prejuízos etc.).

---

## 🛠️ Como Instalar e Rodar Localmente

Se você deseja contribuir ou testar o projeto localmente:

### 1. Clonar e Instalar Dependências
```bash
git clone https://github.com/SEU_USUARIO/ajuste-estoque-app.git
cd ajuste-estoque-app
npm install
```

### 2. Configurar as Variáveis de Ambiente
O projeto precisa se conectar ao Firebase. Para segurança, as chaves não estão expostas no código.
1. Crie um arquivo chamado `.env` na raiz do projeto.
2. Copie o conteúdo do arquivo `.env.example` que deixamos no repositório.
3. Preencha com as chaves do seu projeto Firebase.

```env
VITE_FIREBASE_API_KEY=sua_api_key
VITE_FIREBASE_AUTH_DOMAIN=seu_auth_domain
VITE_FIREBASE_PROJECT_ID=seu_project_id
...
```

### 3. Executar o Servidor de Desenvolvimento
```bash
npm run dev
```
O Vite iniciará o servidor local, normalmente acessível via `http://localhost:5173`.

---

## 🏗️ Fluxo de Compilação (Build para Produção)

Quando estiver pronto para enviar para produção (como para o Firebase Hosting, Vercel ou Netlify):

```bash
npm run build
```
Isso criará uma pasta `dist` otimizada com seus arquivos minificados, prontos para implantação.
