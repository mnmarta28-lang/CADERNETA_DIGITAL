
const jwt = require('jsonwebtoken');

function authenticateToken(req, res, next) {
    const authHeader = req.headers.authorization;

    // Verificar se o token foi enviado
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({
            status: 'error',
            message: 'Autenticação necessária.'
        });
    }

    const token = authHeader.split(' ')[1];

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        req.user = {
            id: decoded.id,
            perfil: decoded.perfil
        };

        next();

    } catch (error) {
        return res.status(401).json({
            status: 'error',
            message: 'Token inválido ou expirado.'
        });
    }
}

module.exports = authenticateToken;
