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
