const pool = require('../config/database');

const repository = {
    async create(dados, client = pool) {
        const { data_ocorrencia, descricao, tipo, local, registado_por } = dados;
        const result = await client.query(
            `INSERT INTO ocorrencias
                (data_ocorrencia, descricao, tipo, local, registado_por)
             VALUES ($1, $2, $3, $4, $5)
             RETURNING *`,
            [data_ocorrencia, descricao, tipo || null, local || null, registado_por]
        );
        return result.rows[0];
    },

    async addAlunos(ocorrenciaId, alunosIds, client = pool) {
        if (!alunosIds.length) return;
        const values = [];
        const placeholders = alunosIds.map((alunoId, index) => {
            values.push(ocorrenciaId, alunoId);
            return `($${index * 2 + 1}, $${index * 2 + 2})`;
        });
        await client.query(
            `INSERT INTO ocorrencia_alunos (ocorrencia_id, aluno_id)
             VALUES ${placeholders.join(', ')}`,
            values
        );
    },

    async findAll() {
        const result = await pool.query(
            `SELECT o.*,
                    COUNT(DISTINCT oa.aluno_id)::int AS total_alunos
             FROM ocorrencias o
             LEFT JOIN ocorrencia_alunos oa ON oa.ocorrencia_id = o.id
             WHERE o.deleted_at IS NULL
             GROUP BY o.id
             ORDER BY o.data_ocorrencia DESC, o.id DESC`
        );
        return result.rows;
    },

    async findById(id, client = pool) {
        const result = await client.query(
            `SELECT o.*,
                    COALESCE(
                        json_agg(
                            json_build_object(
                                'id', a.id,
                                'numero_processo', a.numero_processo,
                                'nome_completo', a.nome_completo,
                                'turma_id', a.turma_id
                            )
                        ) FILTER (WHERE a.id IS NOT NULL),
                        '[]'::json
                    ) AS alunos
             FROM ocorrencias o
             LEFT JOIN ocorrencia_alunos oa ON oa.ocorrencia_id = o.id
             LEFT JOIN alunos a
                    ON a.id = oa.aluno_id AND a.deleted_at IS NULL
             WHERE o.id = $1 AND o.deleted_at IS NULL
             GROUP BY o.id`,
            [id]
        );
        return result.rows[0] || null;
    },

    async update(id, dados, client = pool) {
        const result = await client.query(
            `UPDATE ocorrencias
             SET data_ocorrencia = $1,
                 descricao = $2,
                 tipo = $3,
                 local = $4,
                 updated_at = CURRENT_TIMESTAMP
             WHERE id = $5 AND deleted_at IS NULL
             RETURNING *`,
            [dados.data_ocorrencia, dados.descricao, dados.tipo || null, dados.local || null, id]
        );
        return result.rows[0] || null;
    },

    async removeAlunos(id, client = pool) {
        await client.query(
            'DELETE FROM ocorrencia_alunos WHERE ocorrencia_id = $1',
            [id]
        );
    }
};

module.exports = repository;
