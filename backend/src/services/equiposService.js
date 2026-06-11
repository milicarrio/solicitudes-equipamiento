const { Equipo } = require('../models');

const listarEquipos = async () => {
  return await Equipo.findAll({ order: [['nombre', 'ASC']] });
};

module.exports = { listarEquipos };
