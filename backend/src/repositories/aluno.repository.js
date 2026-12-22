
const pool = require('../config/database');

const alunoRepository = {
    // Registar aluno
    async create(dados) {
        const query = `
            INSERT INTO alunos (
                numero_processo,
                nome_completo,
                data_nascimento,
                sexo,
                turma_id
            )
            VALUES ($1, $2, $3, $4, $5)
            RETURNING *
        `;

        const values = [
            dados.numero_processo,
            dados.nome_completo,
            dados.data_nascimento,
            dados.sexo,
            dados.turma_id
        ];

        const result = await pool.query(query, values);
        return result.rows[0];
    },

    // Listar todos os alunos ativos
    async findAll() {
        const query = `
            SELECT *
            FROM alunos
            WHERE deleted_at IS NULL
            ORDER BY nome_completo ASC
        `;

        const result = await pool.query(query);
        return result.rows;
    },

    // Consultar aluno pelo ID
    async findById(id) {
        const query = `
            SELECT *
            FROM alunos
            WHERE id = $1
              AND deleted_at IS NULL
        `;

        const result = await pool.query(query, [id]);
        return result.rows[0];
    },

    // Atualizar aluno
    async update(id, dados) {
        const query = `
            UPDATE alunos
            SET
                numero_processo = $1,
                nome_completo = $2,
                data_nascimento = $3,
                sexo = $4,
                turma_id = $5,
                updated_at = CURRENT_TIMESTAMP
            WHERE id = $6
              AND deleted_at IS NULL
            RETURNING *
        `;

        const values = [
            dados.numero_processo,
            dados.nome_completo,
            dados.data_nascimento,
            dados.sexo,
            dados.turma_id,
            id
        ];

        const result = await pool.query(query, values);
        return result.rows[0];
    },

    // Desativar aluno (soft delete)
    async softDelete(id) {
        const query = `
            UPDATE alunos
            SET
                deleted_at = CURRENT_TIMESTAMP,
                updated_at = CURRENT_TIMESTAMP
            WHERE id = $1
              AND deleted_at IS NULL
            RETURNING *
        `;

        const result = await pool.query(query, [id]);
        return result.rows[0];
    },

    // Listar alunos de uma turma
    async findByTurma(turmaId) {
        const query = `
            SELECT *
            FROM alunos
            WHERE turma_id = $1
              AND deleted_at IS NULL
            ORDER BY nome_completo ASC
        `;

        const result = await pool.query(query, [turmaId]);
        return result.rows;
    }
};

module.exports = alunoRepository;
