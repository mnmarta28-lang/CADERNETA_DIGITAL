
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
-- TABELA: ALUNOS
-- =========================================

CREATE TABLE IF NOT EXISTS alunos (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    numero_processo VARCHAR(50) NOT NULL UNIQUE,
    nome_completo VARCHAR(150) NOT NULL,
    data_nascimento DATE,
    sexo VARCHAR(20),
    turma_id BIGINT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP WITH TIME ZONE,

    CONSTRAINT fk_alunos_turmas
        FOREIGN KEY (turma_id)
        REFERENCES turmas(id)
        ON UPDATE CASCADE
        ON DELETE RESTRICT,

    CONSTRAINT chk_alunos_sexo
        CHECK (sexo IS NULL OR sexo IN ('Masculino', 'Feminino', 'Outro'))
);

-- =========================================
-- ÍNDICES
-- =========================================

CREATE INDEX IF NOT EXISTS idx_turmas_nome
    ON turmas(nome);

CREATE INDEX IF NOT EXISTS idx_turmas_ano_letivo
    ON turmas(ano_letivo);

CREATE INDEX IF NOT EXISTS idx_alunos_nome
    ON alunos(nome_completo);

CREATE INDEX IF NOT EXISTS idx_alunos_turma_id
    ON alunos(turma_id);
