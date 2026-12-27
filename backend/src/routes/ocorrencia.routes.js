const express = require('express');
const controller = require('../controllers/ocorrencia.controller');
const authenticate = require('../middlewares/auth.middleware');
const authorizeRole = require('../middlewares/authorize-role.middleware');

const router = express.Router();

router.use(authenticate);

// Registo e edição: Coordenador de Turno.
router.post('/', authorizeRole('COORDENADOR_DE_TURNO'), controller.create);
router.put('/:id', authorizeRole('COORDENADOR_DE_TURNO'), controller.update);

// Consulta: Coordenador de Turno e Director de Turma.
router.get('/', authorizeRole('COORDENADOR_DE_TURNO', 'DIRECTOR_DE_TURMA'), controller.findAll);
router.get('/:id', authorizeRole('COORDENADOR_DE_TURNO', 'DIRECTOR_DE_TURMA'), controller.findById);

module.exports = router;
