# TP Final DDS 2026 - Curso 3K3B

Aplicación full stack para control de solicitudes de equipamiento.

## Integrantes
| Nombre | Legajo | Responsabilidad principal |
|---|---|---|
| Carrio, Milagros Antonella |409231| (Backend: Controllers y Seed, Frontend: Solicitudes) |
| Moyano, Juan |94410| (Backend: Middlewares y Rutes ,Frontend: Equipos + Panel Admin) |
| Torres, Kevin |408576| (Backend: Models y Services  ,Frontend: Autenticacion) |

## Stack
- Backend: Node.js + Express + Sequelize + SQLite
- Frontend: React + Vite + Axios + React Router
- Auth: JWT
- Testing: Jest + Supertest

## Cómo ejecutar
### Backend
1. Abrir una terminal y navegar a la carpeta del backend: `cd backend`
2. Instalar dependencias: `npm install`
3. Cargar la base de datos con datos de prueba: `npm run seed`
4. Iniciar el servidor: `npm run dev` (Correrá en http://localhost:3001)

### Frontend
1. Abrir una nueva terminal y navegar a la carpeta del frontend: `cd frontend`
2. Instalar dependencias: `npm install`
3. Crear un archivo `.env` en la raíz de `frontend` con la variable: `VITE_API_URL=http://localhost:3001/api`
4. Iniciar la aplicación web: `npm run dev`

## Usuarios de prueba
Gracias al script de seed, la base de datos ya cuenta con los siguientes usuarios (todos tienen la contraseña **`123456`**):
- **Admin:** admin@test.com
- **Encargado:** encargado@test.com
- **Estudiante 1:** usuario1@test.com
- **Estudiante 2:** usuario2@test.com

## Endpoints principales
- **Auth:** `POST /api/auth/login`, `POST /api/auth/register`
- **Equipos:** `GET /api/equipos`
- **Solicitudes:**
  - `GET /api/solicitudes` (lista con filtros)
  - `POST /api/solicitudes` (crear nueva)
  - `GET /api/solicitudes/:id` (detalle)
  - `PATCH /api/solicitudes/:id/aprobar` (admin/encargado)
  - `PATCH /api/solicitudes/:id/rechazar` (admin/encargado)
  - `PATCH /api/solicitudes/:id/devolver` (admin/encargado)
  - `PATCH /api/solicitudes/:id/cancelar` (usuario dueño)

## Rutas frontend
- `/login` y `/registro`: Autenticación.
- `/solicitudes`: Listado principal de solicitudes (Dashboard).
- `/solicitudes/nueva`: Formulario de creación de solicitud.
- `/solicitudes/:id`: Vista de detalle y auditoría.
- `/solicitudes/:id/editar`: Formulario de edición (solo en estado pendiente).

## Disponibilidad de equipos y autorización
El sistema valida antes de crear o editar una solicitud que el equipo se encuentre en estado `disponible`. Además, se ejecuta una función (`verificarSuperposicion`) que cruza las fechas de retiro y devolución solicitadas contra los préstamos ya aprobados para evitar superposiciones en un mismo equipo.

## JWT, roles y permisos
La API está protegida por un middleware de autenticación (`authMiddleware`) y un middleware de roles (`roleMiddleware`). 
- **Usuarios normales:** Solo pueden ver, editar o cancelar las solicitudes que ellos mismos crearon.
- **Admins / Encargados:** Tienen permisos globales para ver todas las solicitudes del sistema, aprobarlas, rechazarlas y registrar la devolución de equipos. 

## Comando para ejecutar pruebas
Para correr la suite completa de pruebas unitarias y de integración (autenticación y lógica de solicitudes):
1. Navegar a la carpeta `backend`
2. Ejecutar el comando: `npm test`
*(Se correrá Jest con Supertest verificando los casos felices y de error, creando una base de datos en memoria para no afectar los datos locales).*

## Limitaciones conocidas
- La base de datos es SQLite en archivo local, por lo que no es apta para entornos de producción con alta concurrencia o despliegues serverless efímeros sin volúmenes persistentes.
- La edición de fechas en solicitudes está restringida a que el estado sea estrictamente "pendiente".

## Estructura del proyecto
```text
tp_parcial_grupo07/
├── backend/           # API REST con Node.js + Express
│   ├── src/           # Controladores, modelos, rutas y servicios
│   └── tests/         # Tests automatizados (Jest + Supertest)
├── frontend/          # SPA con React + Vite
│   ├── src/pages/     # Vistas de la aplicación
│   └── src/services/  # Integración con Axios
└── README.md          # Documentación principal
```

## Decisiones técnicas
### Persistencia elegida
Se eligió **SQLite** con **Sequelize** por su simplicidad para el entorno de desarrollo y pruebas. Permite inicializar la base de datos rápidamente sin depender de un motor externo como MySQL o PostgreSQL, facilitando la corrección entre pares.
### División de responsabilidades
Para el desarrollo del trabajo, el equipo se dividió en ramas de Git separadas (`feature/auth-frontend`, `feature/solicitudes-frontend`, etc.), integrando el trabajo mediante Pull Requests.

## Tecnologías de seguridad implementadas

### Autenticación
- **JWT** (`jsonwebtoken`): tokens firmados con secret vía variable de entorno, con expiración de 24h, enviados en el header `Authorization: Bearer <token>`.
- **Middleware de verificación** (`authMiddleware.js`): valida la firma y la expiración del token en cada ruta protegida.

### Hashing de contraseñas
- **bcryptjs**: las contraseñas se almacenan hasheadas con sal de 10 rounds, tanto en el registro de usuarios como en el seed de datos de prueba. Nunca se guardan ni se devuelven en texto plano.

### Control de acceso (RBAC)
- **Middleware por roles** (`roleMiddleware.js`): control de acceso basado en 3 roles (`usuario`, `encargado`, `admin`).
- **Validación de ownership** a nivel de controller: un usuario común solo puede ver y operar sobre sus propias solicitudes, no las de otros.

### Validación de entradas
- **Middleware propio** (`validationMiddleware.js`): valida formato de email, longitud de contraseña, campos requeridos, fechas y parámetros numéricos antes de llegar a la lógica de negocio.
- **Sequelize ORM**: protección contra inyección SQL mediante queries parametrizadas (los valores del usuario viajan como parámetros, separados del comando SQL).

### Configuración de entorno
- **dotenv**: las variables sensibles (`JWT_SECRET`, `PORT`) se mantienen fuera del código y excluidas del repositorio mediante `.gitignore`.

### CORS
- **cors**: habilitado en `app.js` con configuración abierta, aceptable para un entorno académico.