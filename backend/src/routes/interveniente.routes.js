const express = require('express');
const router = express.Router();

const authenticateToken = require('../middlewares/auth.middleware');
const authorizeRole = require('../middlewares/authorize-role.middleware');

const intervenienteController = require('../controllers/interveniente.controller');

router.use(authenticateToken);

router.post(
    '/ocorrencias/:id/intervenientes',
    authorizeRole('COORDENADOR_DE_TURNO'),
    intervenienteController.create
);

router.get(
    '/ocorrencias/:id/intervenientes',
    authorizeRole('COORDENADOR_DE_TURNO', 'DIRECTOR_DE_TURMA'),
    intervenienteController.findByOcorrencia
);

module.exports = router;