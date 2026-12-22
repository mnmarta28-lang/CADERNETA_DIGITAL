
const express = require('express');
const authController = require('../controllers/auth.controller');
const validateLogin = require('../middlewares/validate-login.middleware');
const authenticate = require('../middlewares/auth.middleware');
const authorizeRole = require('../middlewares/authorize-role.middleware');

const router = express.Router();

router.post('/login', validateLogin, authController.login);

// Rota para qualquer utilizador autenticado
router.get('/perfil', authenticate, (req, res) => {
    return res.status(200).json({
        status: 'success',
        message: 'Acesso autorizado.',
        data: {
            id: req.user.id,
            perfil: req.user.perfil
        }
    });
});

// Rota exclusiva do coordenador de turno
router.get(
    '/coordenador',
    authenticate,
    authorizeRole('COORDENADOR_DE_TURNO'),
    (req, res) => {
        return res.status(200).json({
            status: 'success',
            message: 'Acesso autorizado ao coordenador.'
        });
    }
);

// Rota exclusiva do director de turma
router.get(
    '/director',
    authenticate,
    authorizeRole('DIRECTOR_DE_TURMA'),
    (req, res) => {
        return res.status(200).json({
            status: 'success',
            message: 'Acesso autorizado ao director de turma.'
        });
    }
);

module.exports = router;
