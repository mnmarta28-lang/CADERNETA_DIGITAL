
CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TABLE IF NOT EXISTS utilizador (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    nome VARCHAR(150) NOT NULL,
    email VARCHAR(150) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    perfil VARCHAR(30) NOT NULL CHECK (
        perfil IN ('COORDENADOR_DE_TURNO', 'DIRECTOR_DE_TURMA')
    ),
    ativo BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- =========================================
-- TABELA: TURMAS
-- =========================================

CREATE TABLE IF NOT EXISTS turmas (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    nome VARCHAR(100) NOT NULL,
    classe VARCHAR(30) NOT NULL,
    curso VARCHAR(100),
    turno VARCHAR(30),
    ano_letivo VARCHAR(9) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP WITH TIME ZONE
);

-- =========================================
-- AJUSTES
-- =========================================

ALTER TABLE utilizador
    ADD COLUMN IF NOT EXISTS updated_at
    TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP;

ALTER TABLE utilizador DROP CONSTRAINT IF EXISTS chk_utilizador_nome;
ALTER TABLE utilizador ADD CONSTRAINT chk_utilizador_nome
    CHECK (length(trim(nome)) > 0);

ALTER TABLE utilizador ENABLE ROW LEVEL SECURITY;

ALTER TABLE turmas DROP CONSTRAINT IF EXISTS chk_turmas_obrigatorios;
ALTER TABLE turmas ADD CONSTRAINT chk_turmas_obrigatorios
    CHECK (
        length(trim(nome)) > 0
        AND length(trim(classe)) > 0
        AND length(trim(ano_letivo)) > 0
    );
