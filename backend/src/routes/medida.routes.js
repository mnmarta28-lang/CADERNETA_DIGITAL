const express = require('express');
const controller = require('../controllers/medida.controller');
const authenticate = require('../middlewares/auth.middleware');
const authorizeRole = require('../middlewares/authorize-role.middleware');

const router = express.Router();

router.use(authenticate);
router.use(authorizeRole('COORDENADOR_DE_TURNO'));

router.post('/ocorrencias/:id/medidas', controller.create);
router.get('/ocorrencias/:id/medidas', controller.findByOcorrencia);

module.exports = router;
