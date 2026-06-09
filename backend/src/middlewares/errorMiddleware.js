// Middleware centralizado de manejo de errores
// IMPORTANTE: debe tener 4 parámetros para que Express lo reconozca como error handler
const errorMiddleware = (err, req, res, next) => {
  console.error(`[ERROR] ${err.message}`);

  const statusCode = err.status || 500;

  res.status(statusCode).json({
    error: err.message || 'Error interno del servidor'
  });
};

module.exports = errorMiddleware;
