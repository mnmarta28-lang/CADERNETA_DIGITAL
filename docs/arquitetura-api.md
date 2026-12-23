# Arquitectura da API — Caderneta Digital

## 1. Introdução

Este documento apresenta a arquitectura interna do backend da aplicação Caderneta Digital, descrevendo a organização dos ficheiros, as tecnologias utilizadas e a responsabilidade de cada componente.

O backend foi desenvolvido com Node.js e Express.js, seguindo uma organização por camadas para facilitar a manutenção, a reutilização de código e a evolução da aplicação.

A arquitectura actual inclui os módulos de autenticação e gestão de alunos.

## 2. Tecnologias utilizadas

| Tecnologia | Finalidade |
|---|---|
| Node.js | Ambiente de execução JavaScript no servidor. |
| Express.js | Criação e gestão das rotas HTTP. |
| PostgreSQL | Sistema de gestão de base de dados relacional. |
| pg | Comunicação entre Node.js e PostgreSQL. |
| bcrypt | Protecção das palavras-passe através de hashing. |
| jsonwebtoken | Geração e validação de tokens JWT. |
| dotenv | Gestão das variáveis de ambiente. |
| Helmet | Configuração de cabeçalhos HTTP de segurança. |
| CORS | Controlo de pedidos entre diferentes origens. |
| express-rate-limit | Limitação da frequência dos pedidos. |
| Jest | Execução dos testes automatizados. |
| Supertest | Testes dos endpoints HTTP. |

## 3. Organização do backend

A estrutura actual do backend é a seguinte:

```text
backend/
│
├── src/
│   ├── config/
│   │   ├── database.js
│   │   └── schema.sql
│   │
│   ├── controllers/
│   │   ├── auth.controller.js
│   │   └── aluno.controller.js
│   │
│   ├── middlewares/
│   │   ├── auth.middleware.js
│   │   ├── authorize-role.middleware.js
│   │   └── validate-login.middleware.js
│   │
│   ├── repositories/
│   │   ├── user.repository.js
│   │   └── aluno.repository.js
│   │
│   ├── routes/
│   │   ├── auth.routes.js
│   │   └── aluno.routes.js
│   │
│   ├── services/
│   │   ├── auth.service.js
│   │   └── aluno.service.js
│   │
│   ├── app.js
│   └── server.js
│
├── tests/
│   ├── auth.test.js
│   └── middleware.test.js
│
├── .env
├── .env.example
└── package.json
```

## 4. Organização por camadas

### 4.1. Configuração (config)

Contém as configurações necessárias para o funcionamento dos serviços externos.

- `database.js`: configura a ligação à base de dados PostgreSQL através do módulo `pg`, utilizando um pool de conexões.
- `schema.sql`: contém a definição das tabelas e dos relacionamentos da base de dados.

### 4.2. Rotas (routes)

Define os endpoints disponíveis e encaminha os pedidos para os respectivos controllers.

- `auth.routes.js`: define a rota de autenticação `/login`.
- `aluno.routes.js`: define as rotas de cadastro, consulta, actualização e eliminação de alunos, incluindo a aplicação dos middlewares de autenticação e autorização.

### 4.3. Controllers (controllers)

Recebem os pedidos HTTP, comunicam com os serviços e devolvem as respostas ao cliente.

- `auth.controller.js`: trata os pedidos de login e devolve as respostas correspondentes.
- `aluno.controller.js`: trata os pedidos relacionados com a gestão de alunos.

### 4.4. Services (services)

Contém a lógica de negócio da aplicação.

- `auth.service.js`: verifica as credenciais do utilizador, valida o estado da conta e gera o token JWT.
- `aluno.service.js`: valida os dados dos alunos, verifica a existência de turmas activas e coordena as operações de gestão de alunos.

### 4.5. Repositories (repositories)

Responsável pelo acesso e consulta dos dados na base de dados.

- `user.repository.js`: procura um utilizador pelo email na tabela `utilizador`.
- `aluno.repository.js`: executa as operações de consulta, cadastro, actualização e eliminação lógica na tabela `alunos`.

### 4.6. Middlewares (middlewares)

Contém funções executadas durante o processamento dos pedidos.

- `validate-login.middleware.js`: valida os dados enviados no login.
- `auth.middleware.js`: verifica a validade do token JWT.
- `authorize-role.middleware.js`: verifica se o perfil do utilizador tem autorização para aceder a determinado recurso.

## 5. Fluxo de autenticação

O processo de autenticação segue a seguinte sequência:

1. O utilizador introduz o email e a palavra-passe no frontend.
2. O frontend envia um pedido POST para `/api/auth/login`.
3. A rota encaminha o pedido para o middleware de validação.
4. O middleware verifica os dados recebidos.
5. O controller recebe o pedido e chama o serviço de autenticação.
6. O serviço solicita ao repository a pesquisa do utilizador na tabela `utilizador`.
7. O repository consulta a base de dados.
8. O serviço verifica a palavra-passe através do bcrypt e confirma se a conta está activa.
9. Caso as credenciais sejam válidas, é gerado um token JWT.
10. O servidor devolve o token e os dados básicos do utilizador ao frontend.

Se as credenciais forem inválidas, o servidor devolve HTTP 401.

## 6. Fluxo de autorização

Para os recursos que exigem autenticação:

1. O frontend envia o token JWT no cabeçalho `Authorization`.
2. O middleware de autenticação verifica o token.
3. Se o token for válido, os dados do utilizador são disponibilizados em `req.user`.
4. O middleware de autorização verifica o perfil quando a rota exige permissões específicas.
5. Se o perfil estiver autorizado, o pedido prossegue.
6. Caso contrário, o servidor devolve HTTP 403.

Os perfis utilizados são:

- `COORDENADOR_DE_TURNO`
- `DIRECTOR_DE_TURMA`

No módulo de alunos, o coordenador pode executar operações de gestão. O director de turma tem acesso às operações de consulta.

## 7. Fluxo de gestão de alunos

O módulo de alunos segue a mesma arquitectura por camadas:

1. O frontend envia um pedido HTTP para `/api/alunos`.
2. A rota aplica o middleware de autenticação.
3. O middleware de autorização verifica o perfil quando necessário.
4. O controller recebe o pedido e chama o serviço de alunos.
5. O serviço valida os dados recebidos e verifica se a turma associada existe e está activa.
6. O serviço solicita ao repository a operação correspondente.
7. O repository executa a consulta ou alteração na tabela `alunos`.
8. O controller devolve a resposta HTTP ao frontend.

A eliminação de alunos é lógica: o campo `deleted_at` é preenchido, preservando o registo na base de dados.

## 8. Base de dados

A aplicação utiliza PostgreSQL como sistema de gestão de base de dados.

A estrutura inicial contempla, entre outras, as seguintes tabelas:

- `utilizador`: armazena os dados necessários à autenticação e identificação dos utilizadores.
- `turmas`: armazena os dados das turmas.
- `alunos`: armazena os dados dos alunos e a associação à respectiva turma.

A tabela `alunos` possui uma chave estrangeira `turma_id` que referencia a tabela `turmas`.

Os registos de alunos e turmas utilizam eliminação lógica através do campo `deleted_at`.

A ligação à base de dados é gerida pelo módulo `database.js`, através de um pool de conexões PostgreSQL.

## 9. Segurança

A arquitectura adopta as seguintes medidas:

- As palavras-passe não são armazenadas em texto simples.
- As credenciais são verificadas através de bcrypt.
- Os tokens são assinados com uma chave secreta definida em variável de ambiente.
- Os tokens têm validade limitada a uma hora.
- Os recursos protegidos exigem autenticação e, quando aplicável, autorização.
- Os dados sensíveis são mantidos em variáveis de ambiente.
- Os ficheiros `.env` não devem ser enviados para o repositório.
- Os pedidos são sujeitos a limitação de frequência.

## 10. Variáveis de ambiente

O backend utiliza variáveis de ambiente para gerir configurações:

| Variável | Finalidade |
|---|---|
| `PORT` | Porta em que o servidor será executado. |
| `DATABASE_URL` | Endereço de ligação à base de dados PostgreSQL. |
| `JWT_SECRET` | Chave secreta utilizada para assinar os tokens JWT. |
| `DB_SSL` | Define se a ligação PostgreSQL utiliza SSL. |

Os valores reais devem ser definidos no ficheiro `.env`, que não deve ser versionado.

## 11. Testes

O backend utiliza Jest e Supertest para os testes automatizados.

Os testes actualmente existentes verificam:

- Autenticação com credenciais válidas.
- Tentativa de login com utilizador inexistente.
- Tentativa de login com palavra-passe incorrecta.
- Bloqueio de contas inactivas.
- Acesso com token válido.
- Rejeição de tokens ausentes, inválidos ou expirados.
- Autorização e restrição de acesso com base no perfil.

Os testes de autenticação utilizam mocks do repository, pelo que não dependem de uma ligação real à base de dados.

O módulo de alunos foi validado manualmente através de pedidos no Postman, incluindo cadastro, consulta, actualização e eliminação lógica. Os respectivos testes automatizados ainda estão pendentes.

## 12. Estado actual da arquitectura

A arquitectura inicial do backend, o módulo de autenticação e o módulo de gestão de alunos encontram-se implementados.

A arquitectura está preparada para a integração progressiva dos restantes módulos da Caderneta Digital.