# API — Ocorrências e medidas

Todas as rotas exigem `Authorization: Bearer <token>`.

## Ocorrências

### POST `/api/ocorrencias`
Perfil: `COORDENADOR_DE_TURNO`

```json
{
  "data_ocorrencia": "2026-12-27",
  "descricao": "Descrição da ocorrência",
  "tipo": "Comportamental",
  "local": "Sala 5",
  "alunos_ids": [1, 2]
}
```

`alunos_ids` é opcional. O utilizador que regista é obtido do token JWT.

### GET `/api/ocorrencias`
Perfis: `COORDENADOR_DE_TURNO`, `DIRECTOR_DE_TURMA`.

Devolve as ocorrências ativas e a quantidade de alunos associados.

### GET `/api/ocorrencias/:id`
Perfis: `COORDENADOR_DE_TURNO`, `DIRECTOR_DE_TURMA`.

Devolve os dados da ocorrência e a propriedade `alunos`, com os alunos associados.

### PUT `/api/ocorrencias/:id`
Perfil: `COORDENADOR_DE_TURNO`

```json
{
  "data_ocorrencia": "2026-12-27",
  "descricao": "Descrição atualizada",
  "tipo": "Comportamental",
  "local": "Sala 7",
  "alunos_ids": [1, 3]
}
```

Se `alunos_ids` for omitido, as associações existentes são mantidas. Se for enviado como lista vazia, todos os alunos são removidos da associação. A atualização da ocorrência e das associações é transacional.

## Medidas

### POST `/api/ocorrencias/:id/medidas`
Perfil: `COORDENADOR_DE_TURNO`

```json
{
  "aluno_id": 1,
  "descricao": "Medida aplicada",
  "data_aplicacao": "2026-12-27"
}
```

O aluno tem de estar associado à ocorrência.

### GET `/api/ocorrencias/:id/medidas`
Perfil: `COORDENADOR_DE_TURNO`.

Devolve as medidas ativas da ocorrência, incluindo nome e número de processo do aluno.

## Códigos HTTP

- `200`: consulta ou atualização concluída.
- `201`: registo concluído.
- `400`: dados ou identificadores inválidos; aluno não associado.
- `401`: token ausente, inválido ou expirado.
- `403`: perfil sem autorização.
- `404`: ocorrência inexistente ou inativa.
- `500`: erro interno inesperado.

## Testes manuais no Postman

1. Fazer login e copiar o token.
2. Testar POST de ocorrência com dois IDs de alunos existentes.
3. Consultar GET `/api/ocorrencias/:id` e confirmar a lista `alunos`.
4. Fazer PUT com uma lista diferente e confirmar a substituição das associações.
5. Registar uma medida para um aluno associado.
6. Consultar as medidas.
7. Repetir com token do perfil `DIRECTOR_DE_TURMA`: operações de escrita e rotas de medidas devem devolver `403`.
8. Testar sem token: deve devolver `401`.
9. Testar ID inexistente: deve devolver `404`.


# API — Sprint 3

Todas as rotas exigem `Authorization: Bearer <token>`.

## #57 — Histórico e pesquisa de alunos

### GET `/api/alunos?q=texto`
Perfis: `COORDENADOR_DE_TURNO`, `DIRECTOR_DE_TURMA`.
Pesquisa parcial, sem distinção entre maiúsculas/minúsculas, por nome completo ou número de processo. Sem `q`, lista todos os alunos activos.

### GET `/api/alunos/:id/historico`
Perfil: `COORDENADOR_DE_TURNO`.
Devolve identificação do aluno, ocorrências associadas e medidas aplicadas a esse aluno.

## #62 — Gestão de utilizadores

Todas as rotas são exclusivas de `COORDENADOR_DE_TURNO`. Nenhuma resposta inclui `password_hash`.

### POST `/api/utilizadores`
```json
{"nome":"Maria","email":"maria@escola.ao","password":"SenhaSegura123","perfil":"DIRECTOR_DE_TURMA"}
```
Cria conta; palavra-passe mínima de 8 caracteres.

### GET `/api/utilizadores?q=maria&perfil=DIRECTOR_DE_TURMA&ativo=true`
Lista contas. Filtros opcionais: `q`, `perfil`, `ativo`.

### GET `/api/utilizadores/:id`
Consulta por UUID.

### PUT `/api/utilizadores/:id`
Actualiza um ou mais campos: `nome`, `email`, `perfil`, `password`. Campos omitidos mantêm-se.

### PATCH `/api/utilizadores/:id/desativar`
Desactiva a conta; não permite desactivar a própria conta autenticada.

## #66 — Intervenientes

### POST `/api/ocorrencias/:id/intervenientes`
Perfil: `COORDENADOR_DE_TURNO`.
```json
{"nome":"João Manuel","papel":"Testemunha","contacto":"923000000","observacao":"Estava presente no local."}
```
`nome` e `papel` são obrigatórios; contacto e observação opcionais.

### GET `/api/ocorrencias/:id/intervenientes`
Perfis: `COORDENADOR_DE_TURNO`, `DIRECTOR_DE_TURMA`.

## Códigos HTTP
`200` consulta/actualização; `201` criação; `400` dados inválidos; `401` sem autenticação; `403` sem permissão; `404` recurso inexistente; `409` conflito; `500` erro interno.

