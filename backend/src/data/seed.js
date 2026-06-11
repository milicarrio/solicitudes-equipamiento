const { sequelize, Usuario, Equipo, Solicitud, HistorialSolicitud } = require('../models');
const bcrypt = require('bcryptjs');

async function seed() {
  try {
    // Sincronizar la base de datos (force: true borra y recrea las tablas cada vez)
    await sequelize.sync({ force: true });
    console.log('Tablas creadas correctamente.');

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash('123456', salt);

    // ---------- USUARIOS (3) ----------
    // ids: 1=admin, 2=encargado, 3 y 4=usuarios comunes
    await Usuario.bulkCreate([
      { nombre: 'Administrador', email: 'admin@test.com', passwordHash, rol: 'admin', activo: true },
      { nombre: 'Encargado Laboratorio', email: 'encargado@test.com', passwordHash, rol: 'encargado', activo: true },
      { nombre: 'Estudiante Uno', email: 'usuario1@test.com', passwordHash, rol: 'usuario', activo: true },
      { nombre: 'Estudiante Dos', email: 'usuario2@test.com', passwordHash, rol: 'usuario', activo: true },
    ]);
    console.log('Usuarios creados.');

    // ---------- EQUIPOS (8) ----------
    // ids: 1..8
    await Equipo.bulkCreate([
      { codigoInventario: 'PRJ-001', nombre: 'Proyector Epson', categoria: 'Audiovisual', estado: 'prestado', ubicacion: 'Aula 101', requiereAutorizacion: true },
      { codigoInventario: 'LAP-001', nombre: 'Notebook ThinkPad', categoria: 'Computacion', estado: 'prestado', ubicacion: 'Laboratorio A', requiereAutorizacion: false },
      { codigoInventario: 'MIC-001', nombre: 'Microfono Inalambrico', categoria: 'Audio', estado: 'mantenimiento', ubicacion: 'Deposito', requiereAutorizacion: false },
      { codigoInventario: 'CAM-001', nombre: 'Camara Sony', categoria: 'Audiovisual', estado: 'disponible', ubicacion: 'Aula 102', requiereAutorizacion: true },
      { codigoInventario: 'LAP-002', nombre: 'Notebook Dell', categoria: 'Computacion', estado: 'disponible', ubicacion: 'Laboratorio B', requiereAutorizacion: false },
      { codigoInventario: 'RED-001', nombre: 'Kit de Red', categoria: 'Redes', estado: 'disponible', ubicacion: 'Laboratorio C', requiereAutorizacion: false },
      { codigoInventario: 'TAB-001', nombre: 'Tablet Samsung', categoria: 'Computacion', estado: 'prestado', ubicacion: 'Biblioteca', requiereAutorizacion: false },
      { codigoInventario: 'PRJ-002', nombre: 'Proyector BenQ', categoria: 'Audiovisual', estado: 'baja', ubicacion: 'Deposito', requiereAutorizacion: true },
    ]);
    console.log('Equipos creados.');

    // ---------- SOLICITUDES (12, en distintos estados) ----------
    await Solicitud.bulkCreate([
      // --- APROBADAS (equipo en prestado, con autorizadoPor) ---
      { equipoId: 1, usuarioId: 3, fechaRetiro: '2026-06-10', fechaDevolucion: '2026-06-15', motivo: 'Clase de fotografia', estado: 'aprobada', autorizadoPor: 2 },
      { equipoId: 2, usuarioId: 4, fechaRetiro: '2026-06-12', fechaDevolucion: '2026-06-20', motivo: 'Trabajo practico', estado: 'aprobada', autorizadoPor: 1 },
      { equipoId: 7, usuarioId: 3, fechaRetiro: '2026-06-08', fechaDevolucion: '2026-06-18', motivo: 'Lectura en biblioteca', estado: 'aprobada', autorizadoPor: 2 },

      // --- VENCIDA (aprobada con fechaDevolucion ya pasada) ---
      { equipoId: 2, usuarioId: 3, fechaRetiro: '2026-05-20', fechaDevolucion: '2026-05-28', motivo: 'Proyecto vencido sin devolver', estado: 'aprobada', autorizadoPor: 1 },

      // --- PENDIENTES ---
      { equipoId: 4, usuarioId: 4, fechaRetiro: '2026-06-25', fechaDevolucion: '2026-06-28', motivo: 'Grabacion de video', estado: 'pendiente', autorizadoPor: null },
      { equipoId: 5, usuarioId: 3, fechaRetiro: '2026-06-22', fechaDevolucion: '2026-06-24', motivo: 'Practica de laboratorio', estado: 'pendiente', autorizadoPor: null },
      // pendiente superpuesta con la aprobada del equipo 1 (para probar el bloqueo al aprobar)
      { equipoId: 1, usuarioId: 4, fechaRetiro: '2026-06-12', fechaDevolucion: '2026-06-14', motivo: 'Presentacion superpuesta', estado: 'pendiente', autorizadoPor: null },

      // --- RECHAZADAS ---
      { equipoId: 3, usuarioId: 3, fechaRetiro: '2026-06-05', fechaDevolucion: '2026-06-09', motivo: 'Equipo en mantenimiento', estado: 'rechazada', autorizadoPor: 2 },
      { equipoId: 6, usuarioId: 4, fechaRetiro: '2026-06-01', fechaDevolucion: '2026-05-30', motivo: 'Fechas invalidas', estado: 'rechazada', autorizadoPor: 1 },

      // --- CANCELADAS ---
      { equipoId: 5, usuarioId: 3, fechaRetiro: '2026-06-18', fechaDevolucion: '2026-06-19', motivo: 'Ya no la necesito', estado: 'cancelada', autorizadoPor: null },
      { equipoId: 6, usuarioId: 4, fechaRetiro: '2026-06-20', fechaDevolucion: '2026-06-21', motivo: 'Cambio de planes', estado: 'cancelada', autorizadoPor: null },

      // --- DEVUELTA ---
      { equipoId: 5, usuarioId: 3, fechaRetiro: '2026-05-10', fechaDevolucion: '2026-05-15', motivo: 'Practica ya finalizada', estado: 'devuelta', autorizadoPor: 1 },
    ]);
    console.log('Solicitudes creadas.');

    // ---------- HISTORIAL (ejemplo para la primera solicitud aprobada) ----------
    await HistorialSolicitud.bulkCreate([
      { solicitudId: 1, usuarioId: 3, accion: 'creacion', fechaHora: new Date(), valorAnterior: null, valorNuevo: JSON.stringify({ estado: 'pendiente' }) },
      { solicitudId: 1, usuarioId: 2, accion: 'aprobacion', fechaHora: new Date(), valorAnterior: JSON.stringify({ estado: 'pendiente' }), valorNuevo: JSON.stringify({ estado: 'aprobada' }) },
    ]);
    console.log('Historial creado.');

    console.log('Base de datos inicializada con exito!');
    process.exit(0);
  } catch (error) {
    console.error('Error al inicializar la base de datos:', error);
    process.exit(1);
  }
}

seed();