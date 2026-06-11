const { Op } = require('sequelize');
const { Solicitud, Equipo, Usuario, HistorialSolicitud } = require('../models');

const crearError = (mensaje, status) => {
  const err = new Error(mensaje);
  err.status = status;
  return err;
};

const registrarHistorial = async (solicitudId, usuarioId, accion, valorAnterior, valorNuevo) => {
  await HistorialSolicitud.create({
    solicitudId,
    usuarioId,
    accion,
    valorAnterior: valorAnterior ? JSON.stringify(valorAnterior) : null,
    valorNuevo: JSON.stringify(valorNuevo),
  });
};

// ── Listar con filtros y paginación ──────────────────────────────────────────

const listarSolicitudes = async (query, usuarioActual) => {
  const { estado, equipoId, categoria, desde, hasta, page = 1, limit = 10, sortBy = 'id', order = 'ASC' } = query;

  const where = {};

  // Usuarios comunes solo ven sus propias solicitudes
  if (usuarioActual.rol === 'usuario') {
    where.usuarioId = usuarioActual.id;
  }

  if (estado) where.estado = estado;
  if (equipoId) where.equipoId = equipoId;
  if (desde || hasta) {
    where.fechaRetiro = {};
    if (desde) where.fechaRetiro[Op.gte] = desde;
    if (hasta) where.fechaRetiro[Op.lte] = hasta;
  }

  const equipoWhere = {};
  if (categoria) equipoWhere.categoria = categoria;

  const columnaOrden = ['id', 'fechaRetiro', 'fechaDevolucion', 'estado'].includes(sortBy) ? sortBy : 'id';
  const direccion = order.toUpperCase() === 'DESC' ? 'DESC' : 'ASC';

  const offset = (Number(page) - 1) * Number(limit);

  const { count, rows } = await Solicitud.findAndCountAll({
    where,
    include: [
      { model: Equipo, as: 'equipo', where: Object.keys(equipoWhere).length ? equipoWhere : undefined, attributes: ['id', 'nombre', 'categoria', 'estado', 'requiereAutorizacion'] },
      { model: Usuario, as: 'usuario', attributes: ['id', 'nombre', 'email'] },
    ],
    order: [[columnaOrden, direccion]],
    limit: Number(limit),
    offset,
  });

  return {
    total: count,
    pagina: Number(page),
    totalPaginas: Math.ceil(count / Number(limit)),
    solicitudes: rows,
  };
};

// ── Obtener una solicitud ────────────────────────────────────────────────────

const obtenerSolicitud = async (id) => {
  const solicitud = await Solicitud.findByPk(id, {
    include: [
      { model: Equipo, as: 'equipo' },
      { model: Usuario, as: 'usuario', attributes: ['id', 'nombre', 'email'] },
      { model: Usuario, as: 'autorizador', attributes: ['id', 'nombre', 'email'] },
    ],
  });
  if (!solicitud) throw crearError('Solicitud no encontrada', 404);
  return solicitud;
};

// ── Historial de una solicitud ───────────────────────────────────────────────

const obtenerHistorial = async (solicitudId) => {
  const solicitud = await Solicitud.findByPk(solicitudId);
  if (!solicitud) throw crearError('Solicitud no encontrada', 404);

  return await HistorialSolicitud.findAll({
    where: { solicitudId },
    include: [{ model: Usuario, as: 'usuario', attributes: ['id', 'nombre', 'email'] }],
    order: [['fechaHora', 'ASC']],
  });
};

// ── Crear solicitud ──────────────────────────────────────────────────────────

const crearSolicitud = async (datos, usuarioId) => {
  const { equipoId, fechaRetiro, fechaDevolucion, motivo } = datos;

  if (new Date(fechaRetiro) >= new Date(fechaDevolucion)) {
    throw crearError('fechaRetiro debe ser anterior a fechaDevolucion', 400);
  }

  const equipo = await Equipo.findByPk(equipoId);
  if (!equipo) throw crearError('Equipo no encontrado', 404);
  if (equipo.estado !== 'disponible') throw crearError('El equipo no está disponible', 400);

  await verificarSuperposicion(equipoId, fechaRetiro, fechaDevolucion, null);

  const solicitud = await Solicitud.create({ equipoId, usuarioId, fechaRetiro, fechaDevolucion, motivo, estado: 'pendiente' });

  await registrarHistorial(solicitud.id, usuarioId, 'creacion', null, solicitud.toJSON());

  return solicitud;
};

// ── Editar solicitud (solo si pendiente y es el dueño) ───────────────────────

const editarSolicitud = async (id, datos, usuarioActual) => {
  const solicitud = await Solicitud.findByPk(id);
  if (!solicitud) throw crearError('Solicitud no encontrada', 404);
  if (solicitud.usuarioId !== usuarioActual.id) throw crearError('No tenés permiso para editar esta solicitud', 403);
  if (solicitud.estado !== 'pendiente') throw crearError('Solo se pueden editar solicitudes pendientes', 400);

  const { fechaRetiro, fechaDevolucion, motivo } = datos;
  const nuevaFechaRetiro = fechaRetiro || solicitud.fechaRetiro;
  const nuevaFechaDevolucion = fechaDevolucion || solicitud.fechaDevolucion;

  if (new Date(nuevaFechaRetiro) >= new Date(nuevaFechaDevolucion)) {
    throw crearError('fechaRetiro debe ser anterior a fechaDevolucion', 400);
  }

  await verificarSuperposicion(solicitud.equipoId, nuevaFechaRetiro, nuevaFechaDevolucion, id);

  const anterior = solicitud.toJSON();
  await solicitud.update({ fechaRetiro: nuevaFechaRetiro, fechaDevolucion: nuevaFechaDevolucion, motivo: motivo || solicitud.motivo });

  await registrarHistorial(id, usuarioActual.id, 'edicion', anterior, solicitud.toJSON());

  return solicitud;
};

// ── Cancelar ─────────────────────────────────────────────────────────────────

const cancelarSolicitud = async (id, usuarioActual) => {
  const solicitud = await Solicitud.findByPk(id);
  if (!solicitud) throw crearError('Solicitud no encontrada', 404);
  if (solicitud.usuarioId !== usuarioActual.id) throw crearError('No tenés permiso para cancelar esta solicitud', 403);
  if (!['pendiente', 'aprobada'].includes(solicitud.estado)) {
    throw crearError('Solo se pueden cancelar solicitudes pendientes o aprobadas', 400);
  }

  const anterior = solicitud.toJSON();
  await solicitud.update({ estado: 'cancelada' });

  await registrarHistorial(id, usuarioActual.id, 'cancelacion', anterior, solicitud.toJSON());

  return solicitud;
};

// ── Aprobar ───────────────────────────────────────────────────────────────────

const aprobarSolicitud = async (id, usuarioActual) => {
  const solicitud = await Solicitud.findByPk(id, { include: [{ model: Equipo, as: 'equipo' }] });
  if (!solicitud) throw crearError('Solicitud no encontrada', 404);
  if (solicitud.estado !== 'pendiente') throw crearError('Solo se pueden aprobar solicitudes pendientes', 400);

  const equipo = solicitud.equipo;
  if (equipo.estado !== 'disponible') throw crearError('El equipo no está disponible', 400);

  if (equipo.requiereAutorizacion && !['admin', 'encargado'].includes(usuarioActual.rol)) {
    throw crearError('Este equipo requiere autorización de admin o encargado', 403);
  }

  await verificarSuperposicion(solicitud.equipoId, solicitud.fechaRetiro, solicitud.fechaDevolucion, id);

  const anterior = solicitud.toJSON();
  await solicitud.update({ estado: 'aprobada', autorizadoPor: usuarioActual.id });
  await equipo.update({ estado: 'prestado' });

  await registrarHistorial(id, usuarioActual.id, 'aprobacion', anterior, solicitud.toJSON());

  return solicitud;
};

// ── Rechazar ──────────────────────────────────────────────────────────────────

const rechazarSolicitud = async (id, usuarioActual) => {
  const solicitud = await Solicitud.findByPk(id);
  if (!solicitud) throw crearError('Solicitud no encontrada', 404);
  if (solicitud.estado !== 'pendiente') throw crearError('Solo se pueden rechazar solicitudes pendientes', 400);

  const anterior = solicitud.toJSON();
  await solicitud.update({ estado: 'rechazada' });

  await registrarHistorial(id, usuarioActual.id, 'rechazo', anterior, solicitud.toJSON());

  return solicitud;
};

// ── Devolver ──────────────────────────────────────────────────────────────────

const devolverSolicitud = async (id, usuarioActual) => {
  const solicitud = await Solicitud.findByPk(id, { include: [{ model: Equipo, as: 'equipo' }] });
  if (!solicitud) throw crearError('Solicitud no encontrada', 404);
  if (solicitud.estado !== 'aprobada') throw crearError('Solo se pueden devolver solicitudes aprobadas', 400);

  const anterior = solicitud.toJSON();
  await solicitud.update({ estado: 'devuelta' });
  await solicitud.equipo.update({ estado: 'disponible' });

  await registrarHistorial(id, usuarioActual.id, 'devolucion', anterior, solicitud.toJSON());

  return solicitud;
};

// ── Resumen (admin/encargado) ─────────────────────────────────────────────────

const obtenerResumen = async () => {
  const hoy = new Date().toISOString().split('T')[0];

  const [pendientes, aprobadas, rechazadas, canceladas, devueltas, vencidas] = await Promise.all([
    Solicitud.count({ where: { estado: 'pendiente' } }),
    Solicitud.count({ where: { estado: 'aprobada' } }),
    Solicitud.count({ where: { estado: 'rechazada' } }),
    Solicitud.count({ where: { estado: 'cancelada' } }),
    Solicitud.count({ where: { estado: 'devuelta' } }),
    Solicitud.count({ where: { estado: 'aprobada', fechaDevolucion: { [Op.lt]: hoy } } }),
  ]);

  return { pendientes, aprobadas, rechazadas, canceladas, devueltas, vencidas };
};

// ── Helper de superposición ───────────────────────────────────────────────────

const verificarSuperposicion = async (equipoId, fechaRetiro, fechaDevolucion, excluirId) => {
  const where = {
    equipoId,
    estado: 'aprobada',
    fechaRetiro: { [Op.lt]: fechaDevolucion },
    fechaDevolucion: { [Op.gt]: fechaRetiro },
  };
  if (excluirId) where.id = { [Op.ne]: excluirId };

  const superpuesta = await Solicitud.findOne({ where });
  if (superpuesta) throw crearError('El equipo ya tiene un préstamo aprobado en ese período', 400);
};

module.exports = {
  listarSolicitudes,
  obtenerSolicitud,
  obtenerHistorial,
  crearSolicitud,
  editarSolicitud,
  cancelarSolicitud,
  aprobarSolicitud,
  rechazarSolicitud,
  devolverSolicitud,
  obtenerResumen,
};
