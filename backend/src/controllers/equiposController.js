const { Equipo } = require('../models');

// Obtener todos los equipos (con soporte para filtros por query)
exports.getAll = async (req, res, next) => {
  try {
    const { estado, categoria } = req.query;
    const whereClause = {};

    // Si el usuario envía filtros por URL (?estado=disponible)
    if (estado) {
      whereClause.estado = estado;
    }
    if (categoria) {
      whereClause.categoria = categoria;
    }

    const equipos = await Equipo.findAll({
      where: whereClause
    });

    res.json(equipos);
  } catch (error) {
    next(error);
  }
};