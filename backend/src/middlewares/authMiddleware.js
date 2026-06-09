// Middleware de autenticación JWT
// Verifica que el request tenga un token válido y lo decodifica en req.user
const jwt = require('jsonwebtoken');
const { JWT_SECRET } = require('../config/config');

const authMiddleware = (req, res, next) => {
  // Obtener el header Authorization
  const authHeader = req.headers['authorization'];

  if (!authHeader) {
    return res.status(401).json({ error: 'Token no proporcionado' });
  }

  // Extraer el token (formato esperado: "Bearer <token>")
  const parts = authHeader.split(' ');

  if (parts.length !== 2 || parts[0] !== 'Bearer') {
    return res.status(401).json({ error: 'Formato de token inválido' });
  }

  const token = parts[1];

  try {
    // Verificar firma y expiración del token
    const decoded = jwt.verify(token, JWT_SECRET);

    // Guardar datos del usuario en req.user para uso posterior
    // decoded contiene: { id, email, rol, iat, exp }
    req.user = decoded;

    next();
  } catch (err) {
    return res.status(401).json({ error: 'Token inválido o expirado' });
  }
};

module.exports = authMiddleware;
