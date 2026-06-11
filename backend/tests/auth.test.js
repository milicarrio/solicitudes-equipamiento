const request = require('supertest');
const app = require('../src/app');
const { setupTestDb, teardownTestDb } = require('./setup');

beforeAll(async () => {
  await setupTestDb();
});

afterAll(async () => {
  await teardownTestDb();
});

describe('Pruebas de Autenticación', () => {
  it('Debería devolver 200 y un token JWT al hacer un login correcto', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'admin@test.com', password: '123456' });

    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty('token');
    expect(res.body.usuario).toHaveProperty('rol', 'admin');
  });

  it('Debería devolver 401 si se proporcionan credenciales inválidas', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'admin@test.com', password: 'wrongpassword' });

    expect(res.status).toBe(401);
    expect(res.body).toHaveProperty('message', 'Credenciales inválidas');
  });

  it('Debería devolver 401 al intentar acceder a una ruta protegida sin JWT', async () => {
    const res = await request(app)
      .get('/api/equipos'); // Asumiendo que equipos requiere auth según el código, si no, usar /api/solicitudes

    expect(res.status).toBe(401);
  });
});
