// Middleware de autorización por rol
// Es una factory: recibe los roles permitidos y devuelve el middleware
// Uso: roleMiddleware('admin', 'encargado')
const roleMiddleware = (...rolesPermitidos) => {
  return (req, res, next) => {
    // Verificar que req.user existe (authMiddleware debió correr antes)
    if (!req.user) {
      return res.status(401).json({ error: 'No autenticado' });
    }

    // Verificar que el rol del usuario esté en la lista de roles permitidos
    if (!rolesPermitidos.includes(req.user.rol)) {
      return res.status(403).json({
        error: 'No tenés permisos para realizar esta acción'
      });
    }

    next();
  };
};

module.exports = roleMiddleware;
