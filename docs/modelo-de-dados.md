## Tabela utilizador

| Campo | Tipo | Restrições |
|---|---|---|
| id | UUID | PK, gerado automaticamente |
| nome | VARCHAR(150) | obrigatório, não vazio |
| email | VARCHAR(150) | obrigatório, único (ignora maiúsculas) |
| password_hash | VARCHAR(255) | obrigatório |
| perfil | VARCHAR(30) | COORDENADOR_DE_TURNO ou DIRECTOR_DE_TURMA |
| ativo | BOOLEAN | obrigatório, TRUE por omissão |
| created_at | TIMESTAMPTZ | automático |
| updated_at | TIMESTAMPTZ | atualizado pelo backend |

## Permissões

| Ação | Coordenador de turno | Director de turma |
|---|---|---|
| Gerir utilizadores | Sim | Não |
| Gerir turmas | Sim | Não |
| Consultar alunos | Todos | Só da sua turma |
| Registar ocorrências | Sim | Só da sua turma |
| Aplicar medidas | Sim | Só da sua turma |
| Consultar histórico | Todos | Só da sua turma |


## Tabela turmas

| Campo | Tipo | Restrições | Descrição |
|---|---|---|---|
| id | BIGINT | PK, gerado automaticamente | Identificador da turma |
| nome | VARCHAR(100) | obrigatório | Nome da turma |
| classe | VARCHAR(30) | obrigatório | Classe |
| curso | VARCHAR(100) | opcional | Curso |
| turno | VARCHAR(30) | opcional | Turno |
| ano_letivo | VARCHAR(9) | obrigatório | Ano letivo (ex.: 2026/2027) |
| created_at | TIMESTAMPTZ | obrigatório, automático | Data de criação |
| updated_at | TIMESTAMPTZ | obrigatório, atualizado pelo backend | Última alteração |
| deleted_at | TIMESTAMPTZ | opcional | Desativação (soft delete) |

### Regras das turmas

| Operação | Regra |
|---|---|
| Registar | `nome`, `classe` e `ano_letivo` são obrigatórios e não podem estar vazios |
| Consultar | A lista mostra apenas turmas com `deleted_at` nulo |
| Actualizar | Valida os campos obrigatórios e actualiza `updated_at` |
| Eliminar | Soft delete (preenche `deleted_at`), só se a turma não tiver alunos activos |

`curso` e `turno` são opcionais.

A validação é feita no backend (mensagens ao utilizador) e na base de dados
(`NOT NULL` e `chk_turmas_obrigatorios`).


## Tabela alunos

| Campo | Tipo | Restrições | Descrição |
|---|---|---|---|
| id | BIGINT | PK, gerado automaticamente | Identificador do aluno |
| numero_processo | VARCHAR(50) | obrigatório, único | Número de processo |
| nome_completo | VARCHAR(150) | obrigatório | Nome completo |
| data_nascimento | DATE | opcional | Data de nascimento |
| sexo | VARCHAR(20) | opcional: Masculino, Feminino ou Outro | Sexo |
| turma_id | BIGINT | obrigatório, FK para turmas(id) | Turma do aluno |
| created_at | TIMESTAMPTZ | obrigatório, automático | Data de criação |
| updated_at | TIMESTAMPTZ | obrigatório, atualizado pelo backend | Última alteração |
| deleted_at | TIMESTAMPTZ | opcional | Desativação (soft delete) |

### Regras dos alunos

| Operação | Regra |
|---|---|
| Registar | `numero_processo`, `nome_completo` e `turma_id` são obrigatórios |
| Consultar | Mostra apenas alunos com `deleted_at` nulo |
| Actualizar | Valida os campos obrigatórios e actualiza `updated_at` |
| Associar a turma | `turma_id` tem de indicar uma turma existente e activa |

`data_nascimento` e `sexo` são opcionais.

O `numero_processo` é único, incluindo entre alunos desactivados.

A validação é feita no backend e na base de dados
(`NOT NULL`, `UNIQUE`, chave estrangeira e `chk_alunos_obrigatorios`).


## Relações

- **turmas 1:N alunos:** uma turma pode ter vários alunos e cada aluno pertence a uma única turma.
- `ON UPDATE CASCADE`: se o id da turma mudar, o `turma_id` dos alunos é atualizado.
- `ON DELETE RESTRICT`: não é possível apagar fisicamente uma turma que tenha alunos.
- O `RESTRICT` não se aplica ao soft delete. O backend deve decidir se permite desativar uma turma com alunos ativos.


## Tabela ocorrencias

| Campo | Tipo | Restrições | Descrição |
|---|---|---|---|
| id | BIGINT | PK, gerado automaticamente | Identificador da ocorrência |
| data_ocorrencia | DATE | obrigatório | Data em que aconteceu |
| descricao | TEXT | obrigatório, não vazio | O que aconteceu |
| tipo | VARCHAR(50) | opcional | Tipo de ocorrência |
| local | VARCHAR(100) | opcional | Onde aconteceu |
| registado_por | UUID | obrigatório, FK para utilizador(id), ON DELETE RESTRICT | Quem registou |
| created_at | TIMESTAMPTZ | obrigatório, automático | Data do registo |
| updated_at | TIMESTAMPTZ | obrigatório, atualizado pelo backend | Última alteração |
| deleted_at | TIMESTAMPTZ | opcional | Desativação (soft delete) |


## Tabela ocorrencia_alunos

| Campo | Tipo | Restrições | Descrição |
|---|---|---|---|
| ocorrencia_id | BIGINT | PK composta, FK para ocorrencias(id), ON DELETE CASCADE | Ocorrência |
| aluno_id | BIGINT | PK composta, FK para alunos(id), ON DELETE RESTRICT | Aluno envolvido |

## Relações das ocorrências

- **coordenador de turno 1:N ocorrencias:** um coordenador de turno pode registar várias ocorrências.
- **ocorrencias N:N alunos:** através de `ocorrencia_alunos`; uma ocorrência pode
  envolver alunos de turmas diferentes.
- A chave primária composta impede repetir o mesmo aluno numa ocorrência.
- O backend exige pelo menos um aluno por ocorrência.


## Tabela medidas

| Campo | Tipo | Restrições | Descrição |
|---|---|---|---|
| id | BIGINT | PK, gerado automaticamente | Identificador da medida |
| ocorrencia_id | BIGINT | obrigatório, FK composta | Ocorrência |
| aluno_id | BIGINT | obrigatório, FK composta | Aluno a quem se aplica |
| descricao | TEXT | obrigatório, não vazio | Medida aplicada |
| data_aplicacao | DATE | obrigatório | Data da aplicação |
| registado_por | UUID | obrigatório, FK para utilizador(id) | Coordenador de Turno que registou |
| created_at | TIMESTAMPTZ | obrigatório, automático | Data do registo |
| updated_at | TIMESTAMPTZ | obrigatório, atualizado pelo backend | Última alteração |
| deleted_at | TIMESTAMPTZ | opcional | Desativação (soft delete) |

A FK composta (ocorrencia_id, aluno_id) referencia ocorrencia_alunos.

### Regras das medidas

- Só o Coordenador de Turno regista medidas.
- Uma ocorrência pode ter várias medidas.
- Cada medida aplica-se a um único aluno envolvido na ocorrência.
- A consulta mostra apenas medidas com `deleted_at` nulo.
