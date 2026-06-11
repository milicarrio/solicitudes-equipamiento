const { Equipo } = require('../models');

const listarEquipos = async () => {
  return await Equipo.findAll({ order: [['nombre', 'ASC']] });
};

const getAll = async (query) => {
  const { estado, categoria } = query;
  const where = {};
  if (estado) where.estado = estado;
  if (categoria) where.categoria = categoria;
  return await Equipo.findAll({ where });
};

module.exports = { listarEquipos, getAll };
