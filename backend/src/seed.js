const { sequelize, Usuario, Equipo } = require('./models');

async function seed() {
  try {
    // Sincronizar la base de datos (force: true borra y recrea las tablas cada vez que lo corres)
    await sequelize.sync({ force: true });
    console.log('✅ Tablas creadas correctamente.');

    // Crear usuarios de prueba (con contraseñas simuladas por ahora)
    await Usuario.bulkCreate([
      { nombre: 'Administrador', email: 'admin@test.com', passwordHash: '123456', rol: 'admin' },
      { nombre: 'Encargado Laboratorio', email: 'encargado@test.com', passwordHash: '123456', rol: 'encargado' },
      { nombre: 'Estudiante Normal', email: 'usuario@test.com', passwordHash: '123456', rol: 'usuario' }
    ]);
    console.log('👤 Usuarios creados.');

    // Crear equipos de prueba
    await Equipo.bulkCreate([
      { codigoInventario: 'PRJ-001', nombre: 'Proyector Epson', categoria: 'Audiovisual', estado: 'disponible', ubicacion: 'Aula 101', requiereAutorizacion: true },
      { codigoInventario: 'LAP-001', nombre: 'Notebook ThinkPad', categoria: 'Computación', estado: 'disponible', ubicacion: 'Laboratorio A', requiereAutorizacion: false },
      { codigoInventario: 'MIC-001', nombre: 'Micrófono Inalámbrico', categoria: 'Audio', estado: 'mantenimiento', ubicacion: 'Depósito', requiereAutorizacion: false }
    ]);
    console.log('💻 Equipos creados.');

    console.log('🚀 ¡Base de datos inicializada con éxito!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error al inicializar la base de datos:', error);
    process.exit(1);
  }
}

seed();