// Middlewares de validación de entrada
// Cada función valida un tipo de operación específica

// Validación para CREAR o EDITAR una solicitud
const validarSolicitud = (req, res, next) => {
  const { equipoId, fechaRetiro, fechaDevolucion, motivo } = req.body;
  const errores = [];

  if (!equipoId) errores.push('El campo equipoId es obligatorio');
  if (!fechaRetiro) errores.push('El campo fechaRetiro es obligatorio');
  if (!fechaDevolucion) errores.push('El campo fechaDevolucion es obligatorio');
  if (!motivo || motivo.trim() === '') errores.push('El campo motivo es obligatorio');

  // Verificar coherencia de fechas
  if (fechaRetiro && fechaDevolucion) {
    const retiro = new Date(fechaRetiro);
    const devolucion = new Date(fechaDevolucion);

    if (isNaN(retiro.getTime())) errores.push('fechaRetiro no es una fecha válida');
    if (isNaN(devolucion.getTime())) errores.push('fechaDevolucion no es una fecha válida');

    // Regla del enunciado (punto 9): fechaRetiro debe ser anterior a fechaDevolucion
    if (!isNaN(retiro.getTime()) && !isNaN(devolucion.getTime()) && retiro >= devolucion) {
      errores.push('fechaRetiro debe ser anterior a fechaDevolucion');
    }
  }

  if (errores.length > 0) {
    return res.status(400).json({ error: errores.join('. ') });
  }

  next();
};

// Validación para REGISTRO de usuario
const validarRegistro = (req, res, next) => {
  const { nombre, email, password } = req.body;
  const errores = [];

  if (!nombre || nombre.trim() === '') errores.push('El nombre es obligatorio');
  if (!email || email.trim() === '') errores.push('El email es obligatorio');
  if (!password || password.length < 4) errores.push('La contraseña debe tener al menos 4 caracteres');

  if (email && !email.includes('@')) {
    errores.push('El email no tiene un formato válido');
  }

  if (errores.length > 0) {
    return res.status(400).json({ error: errores.join('. ') });
  }

  next();
};

// Validación para LOGIN
const validarLogin = (req, res, next) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ error: 'Email y contraseña son obligatorios' });
  }

  next();
};

// Validación de parámetro ID en la URL
const validarId = (req, res, next) => {
  const { id } = req.params;

  if (!id || (isNaN(id) && id.trim() === '')) {
    return res.status(400).json({ error: 'ID inválido' });
  }

  next();
};

// Validación para EDITAR una solicitud (equipoId no requerido)
const validarEdicionSolicitud = (req, res, next) => {
  const { fechaRetiro, fechaDevolucion } = req.body;
  const errores = [];

  if (fechaRetiro && fechaDevolucion) {
    const retiro = new Date(fechaRetiro);
    const devolucion = new Date(fechaDevolucion);

    if (isNaN(retiro.getTime())) errores.push('fechaRetiro no es una fecha válida');
    if (isNaN(devolucion.getTime())) errores.push('fechaDevolucion no es una fecha válida');

    if (!isNaN(retiro.getTime()) && !isNaN(devolucion.getTime()) && retiro >= devolucion) {
      errores.push('fechaRetiro debe ser anterior a fechaDevolucion');
    }
  }

  if (errores.length > 0) {
    return res.status(400).json({ error: errores.join('. ') });
  }

  next();
};

module.exports = {
  validarSolicitud,
  validarEdicionSolicitud,
  validarRegistro,
  validarLogin,
  validarId
};
