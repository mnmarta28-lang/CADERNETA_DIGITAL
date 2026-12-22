
const express = require('express');

const alunoController = require('../controllers/aluno.controller');
const authenticate = require('../middlewares/auth.middleware');
const authorizeRole = require('../middlewares/authorize-role.middleware');

const router = express.Router();

// Todas as rotas exigem autenticação
router.use(authenticate);

// Gestão de alunos: apenas coordenador
router.post(
    '/',
    authorizeRole('COORDENADOR_DE_TURNO'),
    alunoController.create
);

router.put(
    '/:id',
    authorizeRole('COORDENADOR_DE_TURNO'),
    alunoController.update
);

router.delete(
    '/:id',
    authorizeRole('COORDENADOR_DE_TURNO'),
    alunoController.delete
);

// Consulta: coordenador e diretor de turma
router.get(
    '/',
    authorizeRole('COORDENADOR_DE_TURNO', 'DIRECTOR_DE_TURMA'),
    alunoController.findAll
);

router.get(
    '/turma/:turmaId',
    authorizeRole('COORDENADOR_DE_TURNO', 'DIRECTOR_DE_TURMA'),
    alunoController.findByTurma
);

router.get(
    '/:id',
    authorizeRole('COORDENADOR_DE_TURNO', 'DIRECTOR_DE_TURMA'),
    alunoController.findById
);

module.exports = router;
