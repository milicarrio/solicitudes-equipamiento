const express = require('express');
const router = express.Router();

const authController = require('../controllers/authController');
const { validarRegistro, validarLogin } = require('../middlewares/validationMiddleware');

router.post('/register', validarRegistro, authController.register);
router.post('/login', validarLogin, authController.login);

module.exports = router;