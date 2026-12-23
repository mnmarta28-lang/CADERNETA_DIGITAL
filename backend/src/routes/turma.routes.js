const express = require('express');

const turmaController = require('../controllers/turma.controller');
const authenticate = require('../middlewares/auth.middleware');
const authorizeRole = require('../middlewares/authorize-role.middleware');

const router = express.Router();

// Todas as rotas exigem autenticação
router.use(authenticate);

// Registar turma
router.post(
    '/',
    authorizeRole('COORDENADOR_DE_TURNO'),
    turmaController.create
);

// Actualizar turma
router.put(
    '/:id',
    authorizeRole('COORDENADOR_DE_TURNO'),
    turmaController.update
);

// Eliminar turma
router.delete(
    '/:id',
    authorizeRole('COORDENADOR_DE_TURNO'),
    turmaController.delete
);

// Consultar turmas
router.get(
    '/',
    authorizeRole('COORDENADOR_DE_TURNO', 'DIRECTOR_DE_TURMA'),
    turmaController.findAll
);

// Consultar turma específica
router.get(
    '/:id',
    authorizeRole('COORDENADOR_DE_TURNO', 'DIRECTOR_DE_TURMA'),
    turmaController.findById
);

module.exports = router;