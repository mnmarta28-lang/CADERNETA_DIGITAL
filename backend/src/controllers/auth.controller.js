
const authService = require('../services/auth.service');

async function login(req, res) {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                status: 'error',
                message: 'Email e palavra-passe são obrigatórios.'
            });
        }

        const result = await authService.login(email, password);

        return res.status(200).json({
            status: 'success',
            message: 'Autenticação realizada com sucesso.',
            data: result
        });

    } catch (error) {
        if (error.message === 'Credenciais inválidas.') {
            return res.status(401).json({
                status: 'error',
                message: error.message
            });
        }

        console.error('Erro no login:', error);

        return res.status(500).json({
            status: 'error',
            message: 'Erro interno do servidor.'
        });
    }
}

module.exports = {
    login
};
