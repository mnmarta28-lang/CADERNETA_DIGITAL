const pool = require('../config/database');

const alunoRepository = {
    async create(dados) {
        const result = await pool.query(
            `INSERT INTO alunos (numero_processo, nome_completo, data_nascimento, sexo, turma_id)
             VALUES ($1, $2, $3, $4, $5) RETURNING *`,
            [dados.numero_processo, dados.nome_completo, dados.data_nascimento, dados.sexo, dados.turma_id]
        );
        return result.rows[0];
    },

    async findAll(termo = null) {
        const result = await pool.query(
            `SELECT * FROM alunos
             WHERE deleted_at IS NULL
               AND ($1::text IS NULL OR nome_completo ILIKE '%' || $1 || '%'
                    OR numero_processo ILIKE '%' || $1 || '%')
             ORDER BY nome_completo ASC`,
            [termo]
        );
        return result.rows;
    },

    async findById(id) {
        const result = await pool.query(
            `SELECT * FROM alunos WHERE id = $1 AND deleted_at IS NULL`, [id]
        );
        return result.rows[0];
    },

    async update(id, dados) {
        const result = await pool.query(
            `UPDATE alunos SET numero_processo = $1, nome_completo = $2, data_nascimento = $3,
                sexo = $4, turma_id = $5, updated_at = CURRENT_TIMESTAMP
             WHERE id = $6 AND deleted_at IS NULL RETURNING *`,
            [dados.numero_processo, dados.nome_completo, dados.data_nascimento, dados.sexo, dados.turma_id, id]
        );
        return result.rows[0];
    },

    async softDelete(id) {
        const result = await pool.query(
            `UPDATE alunos SET deleted_at = CURRENT_TIMESTAMP, updated_at = CURRENT_TIMESTAMP
             WHERE id = $1 AND deleted_at IS NULL RETURNING *`, [id]
        );
        return result.rows[0];
    },

    async findByTurma(turmaId) {
        const result = await pool.query(
            `SELECT * FROM alunos WHERE turma_id = $1 AND deleted_at IS NULL ORDER BY nome_completo ASC`,
            [turmaId]
        );
        return result.rows;
    },

    async findHistorico(id) {
        const result = await pool.query(
            `SELECT a.id AS aluno_id, a.numero_processo, a.nome_completo,
                    o.id AS ocorrencia_id, o.data_ocorrencia, o.descricao AS ocorrencia_descricao,
                    o.tipo, o.local, o.created_at AS ocorrencia_registada_em,
                    COALESCE((
                        SELECT json_agg(json_build_object(
                            'id', m.id, 'descricao', m.descricao,
                            'data_aplicacao', m.data_aplicacao, 'created_at', m.created_at
                        ) ORDER BY m.data_aplicacao DESC, m.id DESC)
                        FROM medidas m
                        WHERE m.ocorrencia_id = o.id AND m.aluno_id = a.id AND m.deleted_at IS NULL
                    ), '[]'::json) AS medidas
             FROM alunos a
             LEFT JOIN ocorrencia_alunos oa ON oa.aluno_id = a.id
             LEFT JOIN ocorrencias o ON o.id = oa.ocorrencia_id AND o.deleted_at IS NULL
             WHERE a.id = $1 AND a.deleted_at IS NULL
             ORDER BY o.data_ocorrencia DESC NULLS LAST, o.id DESC NULLS LAST`,
            [id]
        );
        if (!result.rowCount) return null;
        return {
            id: result.rows[0].aluno_id,
            numero_processo: result.rows[0].numero_processo,
            nome_completo: result.rows[0].nome_completo,
            historico: result.rows.filter(r => r.ocorrencia_id !== null).map(r => ({
                id: r.ocorrencia_id,
                data_ocorrencia: r.data_ocorrencia,
                descricao: r.ocorrencia_descricao,
                tipo: r.tipo,
                local: r.local,
                registada_em: r.ocorrencia_registada_em,
                medidas: r.medidas
            }))
        };
    }
};

module.exports = alunoRepository;
