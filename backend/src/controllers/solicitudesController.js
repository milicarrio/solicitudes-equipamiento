const service = require('../services/solicitudesService');

exports.getAll = async (req, res, next) => {
  try {
    const result = await service.listarSolicitudes(req.query, req.user);
    res.json(result);
  } catch (error) {
    next(error);
  }
};

exports.getResumen = async (req, res, next) => {
  try {
    const resumen = await service.obtenerResumen();
    res.json(resumen);
  } catch (error) {
    next(error);
  }
};

exports.getById = async (req, res, next) => {
  try {
    const solicitud = await service.obtenerSolicitud(req.params.id);
    if (req.user.rol === 'usuario' && solicitud.usuarioId !== req.user.id) {
      return res.status(403).json({ error: 'No tenés permiso para ver esta solicitud' });
    }
    res.json(solicitud);
  } catch (error) {
    next(error);
  }
};

exports.getHistorial = async (req, res, next) => {
  try {
    const historial = await service.obtenerHistorial(req.params.id);
    res.json(historial);
  } catch (error) {
    next(error);
  }
};

exports.create = async (req, res, next) => {
  try {
    const solicitud = await service.crearSolicitud(req.body, req.user.id);
    res.status(201).json({ message: 'Solicitud creada con éxito', solicitud });
  } catch (error) {
    next(error);
  }
};

exports.update = async (req, res, next) => {
  try {
    const solicitud = await service.editarSolicitud(req.params.id, req.body, req.user);
    res.json({ message: 'Solicitud actualizada', solicitud });
  } catch (error) {
    next(error);
  }
};

exports.cancelar = async (req, res, next) => {
  try {
    const solicitud = await service.cancelarSolicitud(req.params.id, req.user);
    res.json({ message: 'Solicitud cancelada con éxito', solicitud });
  } catch (error) {
    next(error);
  }
};

exports.aprobar = async (req, res, next) => {
  try {
    const solicitud = await service.aprobarSolicitud(req.params.id, req.user);
    res.json({ message: 'Solicitud aprobada', solicitud });
  } catch (error) {
    next(error);
  }
};

exports.rechazar = async (req, res, next) => {
  try {
    const solicitud = await service.rechazarSolicitud(req.params.id, req.user);
    res.json({ message: 'Solicitud rechazada', solicitud });
  } catch (error) {
    next(error);
  }
};

// Devolver una solicitud (Solo Admin/Encargado)
exports.devolver = async (req, res, next) => {
  try {
    const solicitud = await service.devolverSolicitud(req.params.id, req.user);
    res.json({ message: 'Solicitud devuelta', solicitud });
  } catch (error) {
    next(error);
  }
};
