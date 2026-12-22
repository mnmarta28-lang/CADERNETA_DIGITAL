
function authorizeRole(...allowedRoles) {
    return (req, res, next) => {
        if (!req.user) {
            return res.status(401).json({
                status: 'error',
                message: 'Autenticação necessária.'
            });
        }

        if (!allowedRoles.includes(req.user.perfil)) {
            return res.status(403).json({
                status: 'error',
                message: 'Não tens permissão para aceder a este recurso.'
            });
        }

        next();
    };
}

module.exports = authorizeRole;
