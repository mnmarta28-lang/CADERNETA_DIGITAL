
function validateLogin(req, res, next) {
    const { email, password } = req.body;

    if (!email || !password) {
        return res.status(400).json({
            status: 'error',
            message: 'Email e palavra-passe são obrigatórios.'
        });
    }

    if (
        typeof email !== 'string' ||
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
    ) {
        return res.status(400).json({
            status: 'error',
            message: 'O email fornecido é inválido.'
        });
    }

    if (typeof password !== 'string' || password.length < 1) {
        return res.status(400).json({
            status: 'error',
            message: 'A palavra-passe é inválida.'
        });
    }

    req.body.email = email.trim().toLowerCase();

    next();
}

module.exports = validateLogin;
