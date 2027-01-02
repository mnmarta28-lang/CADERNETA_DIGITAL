const express = require('express');
const controller = require('../controllers/aluno.controller');
const authenticate = require('../middlewares/auth.middleware');
const authorizeRole = require('../middlewares/authorize-role.middleware');

const router = express.Router();
router.use(authenticate);
//moddificacoes so pelo coordenador
router.post('/', authorizeRole('COORDENADOR_DE_TURNO'), controller.create);
router.put('/:id', authorizeRole('COORDENADOR_DE_TURNO'), controller.update);
router.delete('/:id', authorizeRole('COORDENADOR_DE_TURNO'), controller.delete);

// Colocar antes de /:id para o Express não interpretar "historico" como outro ID.
router.get('/:id/historico', authorizeRole('COORDENADOR_DE_TURNO'), controller.findHistorico);
router.get('/', authorizeRole('COORDENADOR_DE_TURNO', 'DIRECTOR_DE_TURMA'), controller.findAll);
router.get('/turma/:turmaId', authorizeRole('COORDENADOR_DE_TURNO', 'DIRECTOR_DE_TURMA'), controller.findByTurma);
router.get('/:id', authorizeRole('COORDENADOR_DE_TURNO', 'DIRECTOR_DE_TURMA'), controller.findById);

module.exports = router;
