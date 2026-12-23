# Documentação da API — Caderneta Digital

## 1. Introdução

Este documento descreve os endpoints disponibilizados pela API da aplicação Caderneta Digital.

A API é responsável por processar os pedidos do frontend, autenticar os utilizadores, controlar permissões e gerir os recursos da aplicação.

Actualmente, encontram-se implementados os módulos de autenticação e gestão de alunos.

## 2. Tecnologias utilizadas

- Node.js
- Express.js
- PostgreSQL
- JSON Web Token (JWT)
- bcrypt
- pg

## 3. Configuração geral

**URL base (desenvolvimento):**

```text
http://localhost:4000
```

**Formato dos dados:** JSON

**Cabeçalho para pedidos JSON:**

```http
Content-Type: application/json
```

## 4. Endpoints

### 4.1. Verificar estado da API

- **Método:** GET
- **Endpoint:** `/api/health`
- **Autenticação:** Não necessária.

**Resposta de sucesso — 200 OK**

```json
{
  "status": "success",
  "message": "API da Caderneta Digital está operacional."
}
```

### 4.2. Autenticar utilizador (Login)

Permite autenticar um utilizador através do email e da palavra-passe.

- **Método:** POST
- **Endpoint:** `/api/auth/login`
- **Autenticação:** Não necessária.

**Corpo do pedido:**

```json
{
  "email": "utilizador@exemplo.com",
  "password": "palavra-passe"
}
```

**Resposta de sucesso — 200 OK**

```json
{
  "status": "success",
  "message": "Autenticação realizada com sucesso.",
  "data": {
    "token": "JWT_TOKEN",
    "user": {
      "id": "uuid-do-utilizador",
      "nome": "João Silva",
      "email": "utilizador@exemplo.com",
      "perfil": "COORDENADOR_DE_TURNO"
    }
  }
}
```

O token JWT deve ser enviado pelo frontend nos pedidos protegidos.

### 4.3. Listar alunos

Permite consultar os alunos activos registados na aplicação.

- **Método:** GET
- **Endpoint:** `/api/alunos`
- **Autenticação:** Obrigatória.
- **Perfis autorizados:** Coordenador de turno e director de turma.

### 4.4. Consultar aluno por identificador

Permite consultar os dados de um aluno específico.

- **Método:** GET
- **Endpoint:** `/api/alunos/:id`
- **Autenticação:** Obrigatória.
- **Perfis autorizados:** Coordenador de turno e director de turma.

### 4.5. Consultar alunos por turma

Permite consultar os alunos pertencentes a uma determinada turma.

- **Método:** GET
- **Endpoint:** `/api/alunos/turma/:turmaId`
- **Autenticação:** Obrigatória.
- **Perfis autorizados:** Coordenador de turno e director de turma.

### 4.6. Cadastrar aluno

Permite registar um novo aluno e associá-lo a uma turma existente.

- **Método:** POST
- **Endpoint:** `/api/alunos`
- **Autenticação:** Obrigatória.
- **Perfil autorizado:** Coordenador de turno.

**Corpo do pedido:**

```json
{
  "numero_processo": "20260001",
  "nome_completo": "João Manuel",
  "data_nascimento": "2008-05-15",
  "sexo": "Masculino",
  "turma_id": 1
}
```

O número de processo deve ser único e a turma indicada deve existir e estar activa.

### 4.7. Actualizar aluno

Permite actualizar os dados de um aluno registado.

- **Método:** PUT
- **Endpoint:** `/api/alunos/:id`
- **Autenticação:** Obrigatória.
- **Perfil autorizado:** Coordenador de turno.

**Corpo do pedido:**

```json
{
  "numero_processo": "20260001",
  "nome_completo": "João Manuel Actualizado",
  "data_nascimento": "2008-05-15",
  "sexo": "Masculino",
  "turma_id": 1
}
```

### 4.8. Eliminar aluno

Permite efectuar a eliminação lógica de um aluno.

- **Método:** DELETE
- **Endpoint:** `/api/alunos/:id`
- **Autenticação:** Obrigatória.
- **Perfil autorizado:** Coordenador de turno.

A eliminação lógica actualiza o campo `deleted_at`, mantendo o registo na base de dados. Os alunos eliminados deixam de aparecer nas consultas normais.

## 5. Perfis de utilizador

A aplicação prevê dois perfis de acesso:

| Perfil | Descrição |
|---|---|
| `COORDENADOR_DE_TURNO` | Responsável pela gestão dos recursos e operações atribuídos à coordenação. |
| `DIRECTOR_DE_TURMA` | Responsável pelas operações atribuídas ao director de turma, incluindo a consulta de informações e a actualização das medidas aplicadas aos alunos. |

No módulo de alunos, o coordenador pode cadastrar, consultar, actualizar e eliminar registos. O director de turma pode consultar os alunos, mas não gerir os seus registos.

## 6. Autenticação dos pedidos

Os endpoints protegidos recebem o token JWT no cabeçalho `Authorization`.

**Exemplo:**

```http
Authorization: Bearer JWT_TOKEN
```

O middleware de autenticação verifica a validade do token antes de permitir o acesso ao recurso solicitado.

## 7. Respostas de erro

| Código HTTP | Significado | Situação |
|---|---|---|
| 400 | Bad Request | Dados obrigatórios em falta ou inválidos. |
| 401 | Unauthorized | Credenciais inválidas ou token ausente, inválido ou expirado. |
| 403 | Forbidden | Utilizador autenticado sem permissão para aceder ao recurso. |
| 404 | Not Found | Recurso não encontrado ou inactivo. |
| 409 | Conflict | Conflito com um registo existente, como número de processo duplicado. |
| 500 | Internal Server Error | Erro interno do servidor. |

**Exemplo de erro — 401**

```json
{
  "status": "error",
  "message": "Credenciais inválidas."
}
```

## 8. Segurança

A API implementa as seguintes medidas:

- Hash das palavras-passe com bcrypt.
- Autenticação baseada em JWT.
- Validação dos dados recebidos no login.
- Verificação do estado activo da conta.
- Middleware de autenticação.
- Middleware de autorização por perfil.
- Limitação do número de pedidos.
- Utilização de variáveis de ambiente para configurações sensíveis.

O token JWT tem uma validade de uma hora.

## 9. Estado de implementação

| Funcionalidade | Estado |
|---|---|
| Verificação do estado da API | Implementada |
| Endpoint de login | Implementado |
| Validação dos dados de login | Implementada |
| Verificação das credenciais | Implementada |
| Geração de token JWT | Implementada |
| Middleware de autenticação | Implementado |
| Middleware de autorização por perfil | Implementado |
| Testes automatizados de autenticação e middleware | Implementados |
| Ligação ao PostgreSQL | Testada manualmente |
| Cadastro de alunos | Implementado e testado manualmente |
| Consulta de alunos | Implementada e testada manualmente |
| Actualização de alunos | Implementada e testada manualmente |
| Eliminação lógica de alunos | Implementada e testada manualmente |
| Testes automatizados da API de alunos | Pendentes |
| Restantes módulos da aplicação | Por desenvolver |

## 10. Observação

A documentação será actualizada à medida que novos endpoints e funcionalidades forem desenvolvidos. Os exemplos de pedidos e respostas apresentados neste documento servem de referência para a integração com o frontend.