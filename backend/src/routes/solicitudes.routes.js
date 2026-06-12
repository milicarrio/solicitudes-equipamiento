const express = require('express');
const router = express.Router();

const solicitudesController = require('../controllers/solicitudesController');
const authMiddleware = require('../middlewares/authMiddleware');
const roleMiddleware = require('../middlewares/roleMiddleware');
const { validarSolicitud, validarEdicionSolicitud, validarId } = require('../middlewares/validationMiddleware');

// Rutas de solicitudes
// Aplicamos authMiddleware a TODAS las rutas de solicitudes
router.use(authMiddleware);

router.get('/', solicitudesController.getAll);
router.post('/', validarSolicitud, solicitudesController.create);

router.get('/resumen', roleMiddleware('admin', 'encargado'), solicitudesController.getResumen);
router.get('/:id', validarId, solicitudesController.getById);
router.get('/:id/historial', validarId, solicitudesController.getHistorial);
router.put('/:id', validarId, validarEdicionSolicitud, solicitudesController.update);
router.patch('/:id/cancelar', solicitudesController.cancelar);
router.patch('/:id/aprobar', roleMiddleware('admin', 'encargado'), solicitudesController.aprobar);
router.patch('/:id/rechazar', roleMiddleware('admin', 'encargado'), solicitudesController.rechazar);
router.patch('/:id/devolver', roleMiddleware('admin', 'encargado'), solicitudesController.devolver);

module.exports = router;