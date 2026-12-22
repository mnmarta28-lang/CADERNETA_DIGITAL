
const db = require('../config/database');

async function findByEmail(email) {
    const result = await db.query(
        `SELECT
            id,
            nome,
            email,
            password_hash,
            perfil,
            ativo,
            created_at
         FROM utilizador
         WHERE email = $1
         LIMIT 1`,
        [email]
    );

    return result.rows[0] || null;
}

module.exports = {
    findByEmail
};
