const { Sequelize } = require('sequelize');
const path = require('path');

const sequelize = new Sequelize({
  dialect: 'sqlite',
  storage: path.join(__dirname, '../data/database.sqlite'),
  logging: false,
});

const Usuario = require('./Usuario')(sequelize);
const Equipo = require('./Equipo')(sequelize);
const Solicitud = require('./Solicitud')(sequelize);
const HistorialSolicitud = require('./HistorialSolicitud')(sequelize);

// Solicitud pertenece a un equipo
Solicitud.belongsTo(Equipo, { foreignKey: 'equipoId', as: 'equipo' });
Equipo.hasMany(Solicitud, { foreignKey: 'equipoId', as: 'solicitudes' });

// Solicitud pertenece al usuario que la creó
Solicitud.belongsTo(Usuario, { foreignKey: 'usuarioId', as: 'usuario' });
Usuario.hasMany(Solicitud, { foreignKey: 'usuarioId', as: 'solicitudes' });

// Solicitud puede haber sido autorizada por un usuario admin/encargado
Solicitud.belongsTo(Usuario, { foreignKey: 'autorizadoPor', as: 'autorizador' });

// Historial pertenece a una solicitud
HistorialSolicitud.belongsTo(Solicitud, { foreignKey: 'solicitudId', as: 'solicitud' });
Solicitud.hasMany(HistorialSolicitud, { foreignKey: 'solicitudId', as: 'historial' });

// Historial registra la acción de un usuario
HistorialSolicitud.belongsTo(Usuario, { foreignKey: 'usuarioId', as: 'usuario' });

const syncDatabase = async () => {
  await sequelize.sync({ alter: true });
};

module.exports = { sequelize, syncDatabase, Usuario, Equipo, Solicitud, HistorialSolicitud };
