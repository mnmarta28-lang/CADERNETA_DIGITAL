
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const userRepository = require('../repositories/user.repository');

async function login(email, password) {
    const user = await userRepository.findByEmail(email);

    if (!user || !user.ativo) {
        throw new Error('Credenciais inválidas.');
    }

    const passwordIsValid = await bcrypt.compare(
        password,
        user.password_hash
    );

    if (!passwordIsValid) {
        throw new Error('Credenciais inválidas.');
    }

    const token = jwt.sign(
        {
            id: user.id,
            perfil: user.perfil
        },
        process.env.JWT_SECRET,
        {
            expiresIn: '1h'
        }
    );

    return {
        token,
        user: {
            id: user.id,
            nome: user.nome,
            email: user.email,
            perfil: user.perfil
        }
    };
}

module.exports = {
    login
};
