const express = require('express');
const router = express.Router();

const equiposController = require('../controllers/equiposController');
const authMiddleware = require('../middlewares/authMiddleware');

// Rutas de equipos
router.get('/', authMiddleware, equiposController.getAll);

module.exports = router;