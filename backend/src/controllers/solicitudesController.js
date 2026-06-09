const { Solicitud, Equipo, Usuario, HistorialSolicitud, sequelize } = require('../models');

// Obtener todas las solicitudes (con filtros opcionales)
exports.getAll = async (req, res, next) => {
  try {
    const { estado } = req.query;
    const whereClause = {};

    // Si el usuario no es admin/encargado, solo ve SUS solicitudes
    if (req.user.rol === 'usuario') {
      whereClause.usuarioId = req.user.id;
    }

    if (estado) {
      whereClause.estado = estado;
    }

    const solicitudes = await Solicitud.findAll({
      where: whereClause,
      include: [
        { model: Equipo, as: 'equipo', attributes: ['nombre', 'codigoInventario'] },
        { model: Usuario, as: 'usuario', attributes: ['nombre', 'email'] }
      ]
    });

    res.json(solicitudes);
  } catch (error) {
    next(error);
  }
};

// Resumen para panel admin (conteo de solicitudes por estado)
exports.getResumen = async (req, res, next) => {
  try {
    const resumen = await Solicitud.findAll({
      attributes: ['estado', [sequelize.fn('COUNT', sequelize.col('id')), 'total']],
      group: ['estado']
    });
    res.json(resumen);
  } catch (error) {
    next(error);
  }
};

// Obtener detalle de una solicitud por su ID
exports.getById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const solicitud = await Solicitud.findByPk(id, {
      include: [
        { model: Equipo, as: 'equipo', attributes: ['nombre', 'codigoInventario', 'ubicacion'] },
        { model: Usuario, as: 'usuario', attributes: ['nombre', 'email'] }
      ]
    });

    if (!solicitud) return res.status(404).json({ message: 'Solicitud no encontrada' });
    if (req.user.rol === 'usuario' && solicitud.usuarioId !== req.user.id) {
      return res.status(403).json({ message: 'No tienes permiso para ver esta solicitud' });
    }

    res.json(solicitud);
  } catch (error) {
    next(error);
  }
};

// Obtener el historial de cambios de una solicitud
exports.getHistorial = async (req, res, next) => {
  try {
    const { id } = req.params;
    const historial = await HistorialSolicitud.findAll({
      where: { solicitudId: id },
      order: [['fechaHora', 'DESC']],
      include: [{ model: Usuario, as: 'usuario', attributes: ['nombre', 'rol'] }]
    });
    res.json(historial);
  } catch (error) {
    next(error);
  }
};

// Editar una solicitud (solo si está pendiente)
exports.update = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { fechaRetiro, fechaDevolucion, motivo } = req.body;
    
    const solicitud = await Solicitud.findByPk(id);
    if (!solicitud) return res.status(404).json({ message: 'Solicitud no encontrada' });
    if (solicitud.usuarioId !== req.user.id && req.user.rol === 'usuario') return res.status(403).json({ message: 'No puedes editar esto' });
    if (solicitud.estado !== 'pendiente') return res.status(400).json({ message: 'Solo se pueden editar solicitudes pendientes' });

    await sequelize.transaction(async (t) => {
      solicitud.fechaRetiro = fechaRetiro || solicitud.fechaRetiro;
      solicitud.fechaDevolucion = fechaDevolucion || solicitud.fechaDevolucion;
      solicitud.motivo = motivo || solicitud.motivo;
      await solicitud.save({ transaction: t });

      await HistorialSolicitud.create(
        { solicitudId: id, usuarioId: req.user.id, accion: 'edicion', valorAnterior: 'N/A', valorNuevo: 'Datos actualizados' },
        { transaction: t }
      );
    });

    res.json({ message: 'Solicitud actualizada', solicitud });
  } catch (error) {
    next(error);
  }
};

// Crear una nueva solicitud
exports.create = async (req, res, next) => {
  try {
    const { equipoId, fechaRetiro, fechaDevolucion, motivo } = req.body;
    const usuarioId = req.user.id; // Lo sacamos del token!

    const equipo = await Equipo.findByPk(equipoId);
    if (!equipo) return res.status(404).json({ message: 'Equipo no encontrado' });
    if (equipo.estado !== 'disponible') return res.status(400).json({ message: 'El equipo no está disponible' });

    // Usamos una transacción para asegurar que la solicitud y su historial se guarden juntos
    const result = await sequelize.transaction(async (t) => {
      const nuevaSolicitud = await Solicitud.create(
        { equipoId, usuarioId, fechaRetiro, fechaDevolucion, motivo, estado: 'pendiente' },
        { transaction: t }
      );

      await HistorialSolicitud.create(
        { solicitudId: nuevaSolicitud.id, usuarioId, accion: 'creacion', valorNuevo: 'pendiente' },
        { transaction: t }
      );

      return nuevaSolicitud;
    });

    res.status(201).json({ message: 'Solicitud creada con éxito', solicitud: result });
  } catch (error) {
    next(error);
  }
};

// Cancelar una solicitud (solo el usuario creador si está pendiente)
exports.cancelar = async (req, res, next) => {
  try {
    const { id } = req.params;
    const usuarioId = req.user.id;

    const solicitud = await Solicitud.findByPk(id);
    if (!solicitud) return res.status(404).json({ message: 'Solicitud no encontrada' });
    if (solicitud.usuarioId !== usuarioId && req.user.rol === 'usuario') {
      return res.status(403).json({ message: 'No puedes cancelar una solicitud que no es tuya' });
    }
    if (solicitud.estado !== 'pendiente') return res.status(400).json({ message: 'Solo se pueden cancelar solicitudes pendientes' });

    await sequelize.transaction(async (t) => {
      solicitud.estado = 'cancelada';
      await solicitud.save({ transaction: t });

      await HistorialSolicitud.create(
        { solicitudId: id, usuarioId, accion: 'cancelacion', valorAnterior: 'pendiente', valorNuevo: 'cancelada' },
        { transaction: t }
      );
    });

    res.json({ message: 'Solicitud cancelada con éxito', solicitud });
  } catch (error) {
    next(error);
  }
};

// Aprobar una solicitud (Solo Admin/Encargado)
exports.aprobar = async (req, res, next) => {
  try {
    const { id } = req.params;
    const usuarioId = req.user.id;

    const solicitud = await Solicitud.findByPk(id);
    if (!solicitud) return res.status(404).json({ message: 'Solicitud no encontrada' });
    if (solicitud.estado !== 'pendiente') return res.status(400).json({ message: 'Solo se pueden aprobar solicitudes pendientes' });

    await sequelize.transaction(async (t) => {
      solicitud.estado = 'aprobada';
      solicitud.autorizadoPor = usuarioId;
      await solicitud.save({ transaction: t });

      await HistorialSolicitud.create(
        { solicitudId: id, usuarioId, accion: 'aprobacion', valorAnterior: 'pendiente', valorNuevo: 'aprobada' },
        { transaction: t }
      );
    });

    res.json({ message: 'Solicitud aprobada', solicitud });
  } catch (error) {
    next(error);
  }
};

// Rechazar una solicitud (Solo Admin/Encargado)
exports.rechazar = async (req, res, next) => {
  try {
    const { id } = req.params;
    const usuarioId = req.user.id;

    const solicitud = await Solicitud.findByPk(id);
    if (!solicitud) return res.status(404).json({ message: 'Solicitud no encontrada' });
    if (solicitud.estado !== 'pendiente') return res.status(400).json({ message: 'Solo se pueden rechazar solicitudes pendientes' });

    await sequelize.transaction(async (t) => {
      solicitud.estado = 'rechazada';
      solicitud.autorizadoPor = usuarioId;
      await solicitud.save({ transaction: t });

      await HistorialSolicitud.create(
        { solicitudId: id, usuarioId, accion: 'rechazo', valorAnterior: 'pendiente', valorNuevo: 'rechazada' },
        { transaction: t }
      );
    });

    res.json({ message: 'Solicitud rechazada', solicitud });
  } catch (error) {
    next(error);
  }
};

<<<<<<< HEAD
// Devolver una solicitud (Solo Admin/Encargado)
=======
// Devolver un equipo (Solo Admin/Encargado)
>>>>>>> 3b119b89ebd1d6bde30445853e7a25700d6ad63e
exports.devolver = async (req, res, next) => {
  try {
    const { id } = req.params;
    const usuarioId = req.user.id;

    const solicitud = await Solicitud.findByPk(id);
    if (!solicitud) return res.status(404).json({ message: 'Solicitud no encontrada' });
<<<<<<< HEAD
    if (solicitud.estado !== 'aprobada') return res.status(400).json({ message: 'Solo se pueden devolver solicitudes aprobadas' });
=======
    if (solicitud.estado !== 'aprobada') return res.status(400).json({ message: 'Solo se pueden devolver equipos de solicitudes aprobadas' });
>>>>>>> 3b119b89ebd1d6bde30445853e7a25700d6ad63e

    await sequelize.transaction(async (t) => {
      solicitud.estado = 'devuelta';
      await solicitud.save({ transaction: t });

      await HistorialSolicitud.create(
        { solicitudId: id, usuarioId, accion: 'devolucion', valorAnterior: 'aprobada', valorNuevo: 'devuelta' },
        { transaction: t }
      );
<<<<<<< HEAD
      
      const equipo = await Equipo.findByPk(solicitud.equipoId);
      equipo.estado = 'disponible';
      await equipo.save({ transaction: t });
    });

    res.json({ message: 'Solicitud devuelta', solicitud });
  } catch (error) {
    next(error);
  }
};// Obtener solicitud por ID
exports.getById = async (req, res, next) => {
  try {
    const solicitud = await Solicitud.findByPk(req.params.id, {
      include: [
        { model: Equipo, as: 'equipo' },
        { model: Usuario, as: 'usuario' }
      ]
    });
    if (!solicitud) return res.status(404).json({ message: 'Solicitud no encontrada' });

    if (req.user.rol === 'usuario' && solicitud.usuarioId !== req.user.id) {
      return res.status(403).json({ message: 'No puedes ver esta solicitud' });
    }

    res.json(solicitud);
  } catch (error) {
    next(error);
  }
};
=======
    });

    res.json({ message: 'Equipo devuelto con éxito', solicitud });
  } catch (error) {
    next(error);
  }
};
>>>>>>> 3b119b89ebd1d6bde30445853e7a25700d6ad63e
