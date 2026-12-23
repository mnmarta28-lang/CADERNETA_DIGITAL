const pool = require('../config/database');

const turmaRepository = {
    // Registar turma
    async create(dados) {
        const query = `
            INSERT INTO turmas (
                nome,
                classe,
                curso,
                turno,
                ano_letivo
            )
            VALUES ($1, $2, $3, $4, $5)
            RETURNING *
        `;

        const values = [
            dados.nome,
            dados.classe,
            dados.curso,
            dados.turno,
            dados.ano_letivo
        ];

        const result = await pool.query(query, values);
        return result.rows[0];
    },

    // Listar turmas activas
    async findAll() {
        const query = `
            SELECT *
            FROM turmas
            WHERE deleted_at IS NULL
            ORDER BY nome ASC
        `;

        const result = await pool.query(query);
        return result.rows;
    },

    // Consultar turma pelo ID
    async findById(id) {
        const query = `
            SELECT *
            FROM turmas
            WHERE id = $1
              AND deleted_at IS NULL
        `;

        const result = await pool.query(query, [id]);
        return result.rows[0];
    },

    // Actualizar turma
    async update(id, dados) {
        const query = `
            UPDATE turmas
            SET
                nome = $1,
                classe = $2,
                curso = $3,
                turno = $4,
                ano_letivo = $5,
                updated_at = CURRENT_TIMESTAMP
            WHERE id = $6
              AND deleted_at IS NULL
            RETURNING *
        `;

        const values = [
            dados.nome,
            dados.classe,
            dados.curso,
            dados.turno,
            dados.ano_letivo,
            id
        ];

        const result = await pool.query(query, values);
        return result.rows[0];
    },

    // Verificar se existem alunos associados
    async hasStudents(id) {
        const query = `
            SELECT EXISTS (
                SELECT 1
                FROM alunos
                WHERE turma_id = $1
            ) AS exists
        `;

        const result = await pool.query(query, [id]);
        return result.rows[0].exists;
    },

    // Eliminar turma logicamente
    async softDelete(id) {
        const query = `
            UPDATE turmas
            SET
                deleted_at = CURRENT_TIMESTAMP,
                updated_at = CURRENT_TIMESTAMP
            WHERE id = $1
              AND deleted_at IS NULL
              AND NOT EXISTS (
                  SELECT 1
                  FROM alunos
                  WHERE turma_id = $1
              )
            RETURNING *
        `;

        const result = await pool.query(query, [id]);
        return result.rows[0];
    }
};

module.exports = turmaRepository;