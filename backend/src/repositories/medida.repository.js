const pool = require('../config/database');

const repository = {
    async create(dados) {
        const result = await pool.query(
            `INSERT INTO medidas
                (ocorrencia_id, aluno_id, descricao, data_aplicacao, registado_por)
             VALUES ($1, $2, $3, $4, $5)
             RETURNING *`,
            [
                dados.ocorrencia_id,
                dados.aluno_id,
                dados.descricao,
                dados.data_aplicacao,
                dados.registado_por
            ]
        );
        return result.rows[0];
    },

    async findByOcorrencia(ocorrenciaId) {
        const result = await pool.query(
            `SELECT m.*, a.nome_completo, a.numero_processo
             FROM medidas m
             INNER JOIN alunos a ON a.id = m.aluno_id
             WHERE m.ocorrencia_id = $1
               AND m.deleted_at IS NULL
             ORDER BY m.data_aplicacao DESC, m.id DESC`,
            [ocorrenciaId]
        );
        return result.rows;
    }
};

module.exports = repository;
