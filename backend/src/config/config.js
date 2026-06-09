// Configuración centralizada del backend
require('dotenv').config();

module.exports = {
  PORT: process.env.PORT || 3001,
  JWT_SECRET: process.env.JWT_SECRET || 'clave_secreta_desarrollo',
  JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || '24h',
};
