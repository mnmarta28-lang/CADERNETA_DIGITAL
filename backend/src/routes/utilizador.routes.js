const express = require('express');
const controller = require('../controllers/utilizador.controller');
const authenticate = require('../middlewares/auth.middleware');
const authorizeRole = require('../middlewares/authorize-role.middleware');

const router = express.Router();
router.use(authenticate, authorizeRole('COORDENADOR_DE_TURNO'));
router.post('/', controller.create);
router.get('/', controller.findAll);
router.get('/:id', controller.findById);
router.put('/:id', controller.update);
router.patch('/:id/desativar', controller.deactivate);
module.exports = router;
