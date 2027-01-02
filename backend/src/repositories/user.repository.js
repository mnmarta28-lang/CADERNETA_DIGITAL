const db = require('../config/database');

async function findByEmail(email) {
    const result = await db.query(
        `SELECT id, nome, email, password_hash, perfil, ativo, created_at
         FROM utilizador WHERE lower(email) = lower($1) LIMIT 1`, [email]
    );
    return result.rows[0] || null;
}

async function create(dados) {
    const result = await db.query(
        `INSERT INTO utilizador (nome, email, password_hash, perfil)
         VALUES ($1, lower($2), $3, $4)
         RETURNING id, nome, email, perfil, ativo, created_at, updated_at`,
        [dados.nome, dados.email, dados.password_hash, dados.perfil]
    );
    return result.rows[0];
}

async function findAll(filtros = {}) {
    const result = await db.query(
        `SELECT id, nome, email, perfil, ativo, created_at, updated_at
         FROM utilizador
         WHERE ($1::text IS NULL OR nome ILIKE '%' || $1 || '%' OR email ILIKE '%' || $1 || '%')
           AND ($2::text IS NULL OR perfil = $2)
           AND ($3::boolean IS NULL OR ativo = $3)
         ORDER BY nome ASC`,
        [filtros.q || null, filtros.perfil || null,
            filtros.ativo === undefined ? null : filtros.ativo]
    );
    return result.rows;
}

async function findById(id) {
    const result = await db.query(
        `SELECT id, nome, email, perfil, ativo, created_at, updated_at FROM utilizador WHERE id = $1`, [id]
    );
    return result.rows[0] || null;
}

async function update(id, dados) {
    const result = await db.query(
        `UPDATE utilizador SET nome = $1, email = lower($2), perfil = $3,
             password_hash = COALESCE($4, password_hash), updated_at = CURRENT_TIMESTAMP
         WHERE id = $5
         RETURNING id, nome, email, perfil, ativo, created_at, updated_at`,
        [dados.nome, dados.email, dados.perfil, dados.password_hash || null, id]
    );
    return result.rows[0] || null;
}

async function deactivate(id) {
    const result = await db.query(
        `UPDATE utilizador SET ativo = FALSE, updated_at = CURRENT_TIMESTAMP
         WHERE id = $1 AND ativo = TRUE
         RETURNING id, nome, email, perfil, ativo, created_at, updated_at`, [id]
    );
    return result.rows[0] || null;
}

module.exports = { findByEmail, create, findAll, findById, update, deactivate };
