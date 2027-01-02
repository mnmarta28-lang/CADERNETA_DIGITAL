
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- =========================================
-- TABELA: UTILIZADOR
-- =========================================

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
-- AJUSTES
-- =========================================

ALTER TABLE utilizador
    ADD COLUMN IF NOT EXISTS updated_at
    TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP;

ALTER TABLE utilizador DROP CONSTRAINT IF EXISTS chk_utilizador_nome;
ALTER TABLE utilizador ADD CONSTRAINT chk_utilizador_nome
    CHECK (length(trim(nome)) > 0);


ALTER TABLE turmas DROP CONSTRAINT IF EXISTS chk_turmas_obrigatorios;
ALTER TABLE turmas ADD CONSTRAINT chk_turmas_obrigatorios
    CHECK (
        length(trim(nome)) > 0
        AND length(trim(classe)) > 0
        AND length(trim(ano_letivo)) > 0
    );

ALTER TABLE alunos DROP CONSTRAINT IF EXISTS chk_alunos_obrigatorios;
ALTER TABLE alunos ADD CONSTRAINT chk_alunos_obrigatorios
    CHECK (
        length(trim(numero_processo)) > 0
        AND length(trim(nome_completo)) > 0
    );

-- =========================================
-- ÍNDICES
-- =========================================

CREATE UNIQUE INDEX IF NOT EXISTS idx_utilizador_email_lower
    ON utilizador (lower(email));

CREATE INDEX IF NOT EXISTS idx_turmas_nome
    ON turmas(nome);

CREATE INDEX IF NOT EXISTS idx_turmas_ano_letivo
    ON turmas(ano_letivo);

CREATE INDEX IF NOT EXISTS idx_alunos_nome
    ON alunos(nome_completo);

CREATE INDEX IF NOT EXISTS idx_alunos_turma_id
    ON alunos(turma_id);




CREATE TABLE IF NOT EXISTS ocorrencias (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    data_ocorrencia DATE NOT NULL,
    descricao TEXT NOT NULL CHECK (length(trim(descricao)) > 0),
    tipo VARCHAR(50),
    local VARCHAR(100),
    registado_por UUID NOT NULL REFERENCES utilizador(id) ON DELETE RESTRICT,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP WITH TIME ZONE
);




CREATE TABLE IF NOT EXISTS ocorrencia_alunos (
    ocorrencia_id BIGINT NOT NULL REFERENCES ocorrencias(id) ON DELETE CASCADE,
    aluno_id BIGINT NOT NULL REFERENCES alunos(id) ON DELETE RESTRICT,
    PRIMARY KEY (ocorrencia_id, aluno_id)
);


CREATE TABLE IF NOT EXISTS medidas (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    ocorrencia_id BIGINT NOT NULL,
    aluno_id BIGINT NOT NULL,
    descricao TEXT NOT NULL CHECK (length(trim(descricao)) > 0),
    data_aplicacao DATE NOT NULL,
    registado_por UUID NOT NULL REFERENCES utilizador(id) ON DELETE RESTRICT,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP WITH TIME ZONE,

    CONSTRAINT fk_medidas_ocorrencia_aluno
        FOREIGN KEY (ocorrencia_id, aluno_id)
        REFERENCES ocorrencia_alunos(ocorrencia_id, aluno_id)
        ON DELETE RESTRICT
);

CREATE INDEX IF NOT EXISTS idx_medidas_ocorrencia_aluno
    ON medidas(ocorrencia_id, aluno_id);

--INTERVENIENTES

    CREATE TABLE IF NOT EXISTS intervenientes (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    ocorrencia_id BIGINT NOT NULL REFERENCES ocorrencias(id) ON DELETE CASCADE,
    nome VARCHAR(150) NOT NULL CHECK (length(trim(nome)) > 0),
    papel VARCHAR(80) NOT NULL CHECK (length(trim(papel)) > 0),
    contacto VARCHAR(100),
    observacao VARCHAR(1000),
    registado_por UUID NOT NULL REFERENCES utilizador(id) ON DELETE RESTRICT,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP WITH TIME ZONE
);
CREATE INDEX IF NOT EXISTS idx_intervenientes_ocorrencia
    ON intervenientes(ocorrencia_id) WHERE deleted_at IS NULL;
