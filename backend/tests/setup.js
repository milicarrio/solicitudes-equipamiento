const { sequelize, Usuario, Equipo, Solicitud } = require('../src/models');
const bcrypt = require('bcryptjs');

async function setupTestDb() {
  // Sincronizar en memoria
  await sequelize.sync({ force: true });

  const salt = await bcrypt.genSalt(10);
  const passwordHash = await bcrypt.hash('123456', salt);

  // 1. Crear usuarios
  await Usuario.bulkCreate([
    { id: 1, nombre: 'Admin', email: 'admin@test.com', passwordHash, rol: 'admin' },
    { id: 2, nombre: 'Encargado', email: 'encargado@test.com', passwordHash, rol: 'encargado' },
    { id: 3, nombre: 'Usuario1', email: 'usuario1@test.com', passwordHash, rol: 'usuario' },
    { id: 4, nombre: 'Usuario2', email: 'usuario2@test.com', passwordHash, rol: 'usuario' }
  ]);

  // 2. Crear equipos
  await Equipo.bulkCreate([
    { id: 1, codigoInventario: 'EQ-001', nombre: 'Equipo 1', categoria: 'Computación', estado: 'disponible', ubicacion: 'A1', requiereAutorizacion: false },
    { id: 2, codigoInventario: 'EQ-002', nombre: 'Equipo 2', categoria: 'Audio', estado: 'disponible', ubicacion: 'A2', requiereAutorizacion: true },
    { id: 3, codigoInventario: 'EQ-003', nombre: 'Equipo 3', categoria: 'Audiovisual', estado: 'prestado', ubicacion: 'A3', requiereAutorizacion: false }
  ]);

  // 3. Crear algunas solicitudes iniciales
  await Solicitud.bulkCreate([
    { id: 1, equipoId: 3, usuarioId: 3, fechaRetiro: '2026-06-10', fechaDevolucion: '2026-06-15', motivo: 'Uso normal', estado: 'aprobada' },
    { id: 2, equipoId: 1, usuarioId: 4, fechaRetiro: '2026-06-20', fechaDevolucion: '2026-06-25', motivo: 'Prueba cancelada', estado: 'cancelada' }
  ]);
}

async function teardownTestDb() {
  await sequelize.close();
}

module.exports = { setupTestDb, teardownTestDb };
