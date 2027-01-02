const pool = require('../config/database');

module.exports = {
    async create(ocorrenciaId, dados, utilizadorId) {
        const result = await pool.query(
            `INSERT INTO intervenientes (ocorrencia_id, nome, papel, contacto, observacao, registado_por)
             VALUES ($1, $2, $3, $4, $5, $6)
             RETURNING id, ocorrencia_id, nome, papel, contacto, observacao, created_at`,
            [ocorrenciaId, dados.nome, dados.papel, dados.contacto || null, dados.observacao || null, utilizadorId]
        );
        return result.rows[0];
    },
    async findByOcorrencia(id) {
        const result = await pool.query(
            `SELECT id, ocorrencia_id, nome, papel, contacto, observacao, created_at
             FROM intervenientes WHERE ocorrencia_id = $1 AND deleted_at IS NULL
             ORDER BY created_at, id`, [id]
        );
        return result.rows;
    }
};
