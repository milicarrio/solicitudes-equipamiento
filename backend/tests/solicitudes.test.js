const request = require('supertest');
const app = require('../src/app');
const { setupTestDb, teardownTestDb } = require('./setup');

let tokenUsuario = '';
let tokenAdmin = '';

beforeAll(async () => {
  await setupTestDb();

  // Obtener un token para un usuario normal
  const resUser = await request(app)
    .post('/api/auth/login')
    .send({ email: 'usuario1@test.com', password: '123456' });
  tokenUsuario = resUser.body.token;

  // Obtener un token para un admin
  const resAdmin = await request(app)
    .post('/api/auth/login')
    .send({ email: 'admin@test.com', password: '123456' });
  tokenAdmin = resAdmin.body.token;
});

afterAll(async () => {
  await teardownTestDb();
});

describe('Pruebas de Solicitudes y Equipos', () => {

  it('Debería listar todas las solicitudes correctamente (200)', async () => {
    const res = await request(app)
      .get('/api/solicitudes')
      .set('Authorization', `Bearer ${tokenUsuario}`);

    expect(res.status).toBe(200);
    expect(Array.isArray(res.body.solicitudes)).toBe(true);
  });

  it('Debería obtener un detalle de una solicitud existente (200)', async () => {
    const res = await request(app)
      .get('/api/solicitudes/1')
      .set('Authorization', `Bearer ${tokenUsuario}`);

    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty('id', 1);
  });

  it('Debería retornar 404 para el detalle de una solicitud inexistente', async () => {
    const res = await request(app)
      .get('/api/solicitudes/999')
      .set('Authorization', `Bearer ${tokenUsuario}`);

    expect(res.status).toBe(404);
  });

  it('Debería crear una solicitud válida (201)', async () => {
    const res = await request(app)
      .post('/api/solicitudes')
      .set('Authorization', `Bearer ${tokenUsuario}`)
      .send({
        equipoId: 1, // Equipo disponible
        fechaRetiro: '2026-07-01',
        fechaDevolucion: '2026-07-05',
        motivo: 'Proyecto final'
      });

    // Permitimos 201 o 200 por si lo hicieron diferente
    expect([200, 201]).toContain(res.status);
    expect(res.body).toHaveProperty('solicitud.id');
  });

  it('Debería fallar al crear una solicitud con fechas inconsistentes (400)', async () => {
    const res = await request(app)
      .post('/api/solicitudes')
      .set('Authorization', `Bearer ${tokenUsuario}`)
      .send({
        equipoId: 1,
        fechaRetiro: '2026-07-10',
        fechaDevolucion: '2026-07-05', // Fecha anterior a retiro
        motivo: 'Proyecto final'
      });

    expect(res.status).toBe(400);
  });

  it('Debería fallar al solicitar un equipo prestado/no disponible o superpuesto (400 o 409)', async () => {
    const res = await request(app)
      .post('/api/solicitudes')
      .set('Authorization', `Bearer ${tokenUsuario}`)
      .send({
        equipoId: 3, // Equipo 3 está 'prestado' según setup.js
        fechaRetiro: '2026-06-11',
        fechaDevolucion: '2026-06-12',
        motivo: 'Quiero usarlo ahora'
      });

    expect([400, 404, 409]).toContain(res.status); // 400 por validación, 404 si no lo encuentra disponible
  });

  it('Debería devolver 403 al intentar acceder a una acción de administrador como usuario normal', async () => {
    const res = await request(app)
      .patch('/api/solicitudes/1/aprobar') // Acción de aprobar (requiere rol admin)
      .set('Authorization', `Bearer ${tokenUsuario}`);

    expect(res.status).toBe(403);
  });

  it('Debería devolver 400 al intentar devolver una solicitud no aprobada', async () => {
    const res = await request(app)
      .patch('/api/solicitudes/2/devolver') // La 2 está 'cancelada'
      .set('Authorization', `Bearer ${tokenAdmin}`);

    expect(res.status).toBe(400);
  });

  it('Debería fallar por transición de estado no permitida (ej: aprobar una cancelada)', async () => {
    const res = await request(app)
      .patch('/api/solicitudes/2/aprobar') // La 2 está cancelada, no se puede aprobar
      .set('Authorization', `Bearer ${tokenAdmin}`);

    expect(res.status).toBe(400);
  });

});
