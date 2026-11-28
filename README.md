# 🍌 BananaGoal — Dashboard de Metas Pessoais

Aplicação full stack de **gestão de metas pessoais** desenvolvida com **Java + Spring Boot (Spring Security + JWT)** no backend, **PostgreSQL** no banco de dados e **Node.js (React + TypeScript + Vite + Tailwind CSS)** no frontend.

---

## ✨ Funcionalidades

- **Landing Page BananaGoal**: visual fiel ao design amarelo banana, preto carvão e creme, com prévia interativa do dashboard (`Semana | Mês | Ano`), benefícios, passo a passo e FAQ.
- **Proteção com Spring Boot Security + JWT**: cadastro de usuários, login com senha criptografada em `BCrypt`, endpoints protegidos com token `Bearer` stateless e isolamento de metas por usuário autenticado.
- **Cadastro e Edição de Metas Pessoais**: criação, edição e exclusão de metas com ícone, categoria, descrição, datas de início/prazo, prioridade e checklists.
- **Acompanhamento de Progresso com Barras**: barras dinâmicas por meta e progresso geral calculado automaticamente conforme os itens da checklist são concluídos (ou progresso manual).
- **Checklists Interativas**: adicione, marque/desmarque e remova passos diretamente nos cartões ou na aba dedicada de checklists.
- **Sistema de Prioridades e Prazos**: níveis `Alta`, `Média` e `Baixa`, filtros combinados, ordenação por prazo/prioridade/progresso e alertas de metas atrasadas ou próximas do vencimento.
- **Visualização Semanal e Mensal**: calendário semanal de 7 dias e calendário mensal completo com navegação entre períodos, chips de prazo e painel de detalhes por dia.

---

## 🧱 Arquitetura do Projeto

```text
DashBoardMetasPessoais/
├── backend/            # Java 21+ / Spring Boot 3.4 / Spring Security + JWT / Spring Data JPA
├── frontend/           # Node.js / React 19 / TypeScript / Vite / Tailwind CSS
├── database/           # Script SQL de referência para PostgreSQL (schema.sql)
├── docker-compose.yml  # Banco PostgreSQL pronto para subir via Docker (opcional)
└── .env.example        # Variáveis de ambiente de exemplo
```

---

## 🚀 Como executar localmente

### Opção rápida no Windows (`.bat`)

Dê um duplo clique em **`iniciar-bananagoal.bat`** na raiz do projeto:
- Carrega automaticamente as variáveis de `.env` (se existir).
- Permite escolher entre **PostgreSQL** (`[1]`) ou **modo rápido em memória H2** (`[2]`).
- Detecta automaticamente se a porta `8080` ou `5173` estiver ocupada, sobe Backend + Frontend em janelas separadas e abre o navegador automaticamente.

### 1. Banco de Dados (PostgreSQL)

Crie um banco chamado `bananagoal` no PostgreSQL (ou use `docker compose up -d`):

```sql
CREATE DATABASE bananagoal;
```

*(As tabelas `users`, `goals` e `checklist_items` são criadas automaticamente pelo Hibernate ao subir o Spring Boot, e o DDL completo também está em `database/schema.sql`.)*

### 2. Backend (Java + Spring Boot)

Configure as variáveis de ambiente (opcional, padrões em `backend/src/main/resources/application.yml`):

```bash
DB_URL=jdbc:postgresql://localhost:5432/bananagoal
DB_USERNAME=postgres
DB_PASSWORD=postgres
JWT_SECRET=sua_chave_secreta_com_pelo_menos_32_caracteres
```

Execute o backend:

```bash
cd backend
mvn spring-boot:run
```

> **Conta demo criada automaticamente:** `demo@bananagoal.app` / `banana123`

Para rodar os testes automatizados (Spring Security + CRUD + Checklists + Resumo Semanal/Mensal):

```bash
cd backend
mvn test
```

### 3. Frontend (Node.js + React + Vite)

```bash
cd frontend
npm install
npm run dev
```

Acesse em **http://localhost:5173** (o Vite faz proxy automático de `/api` para `http://localhost:8080`).

---

## 🔐 Endpoints Principais da API

| Método | Rota | Protegida | Descrição |
| :--- | :--- | :---: | :--- |
| `POST` | `/api/auth/register` | Não | Cadastra usuário e retorna JWT |
| `POST` | `/api/auth/login` | Não | Autentica usuário e retorna JWT |
| `GET` | `/api/auth/me` | Sim | Retorna usuário autenticado |
| `GET` | `/api/goals` | Sim | Lista metas com filtros de prioridade, status, busca e ordenação |
| `GET` | `/api/goals/summary` | Sim | Métricas gerais e agrupamento semanal, mensal ou anual |
| `POST` | `/api/goals` | Sim | Cria nova meta pessoal (com checklists opcionais) |
| `PUT` | `/api/goals/{id}` | Sim | Atualiza meta pessoal e checklists |
| `DELETE` | `/api/goals/{id}` | Sim | Exclui meta pessoal |
| `POST` | `/api/goals/{id}/checklists` | Sim | Adiciona item à checklist da meta |
| `PATCH` | `/api/goals/{id}/checklists/{itemId}` | Sim | Marca/desmarca ou edita item e recalcula progresso |
| `DELETE` | `/api/goals/{id}/checklists/{itemId}` | Sim | Remove item da checklist e recalcula progresso |
