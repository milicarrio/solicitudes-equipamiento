# Contexto del proyecto - TP Final DDS 3K3B (Grupo 07)

## Qué es
App full stack para controlar solicitudes de préstamo de equipamiento.
NO es un CRUD genérico: una solicitud depende del estado del equipo y del rol del usuario.
Este TP es la base del Parcial 2 teórico: hay que poder explicar cada decisión del código.

## Stack y convenciones
- Backend: Node.js + Express + Sequelize + SQLite
- Frontend: React + Vite + Axios + React Router
- Auth: JWT
- Testing: Jest + Supertest
- Rama principal del repo: main (NO master)
- Repo: https://labsys.frc.utn.edu.ar/gitlab/desarrollo-de-software1/proyectos2026/3k3b/94410/tp_parcial_grupo07.git
- Errores siempre con JSON: { "error": "mensaje claro" }
- Status HTTP: 200, 201, 400, 401, 403, 404, 500
- Reglas de negocio SIEMPRE en services/, nunca solo en controllers ni en formularios

## Estructura de carpetas
backend/
  src/
    controllers/
    middlewares/
    models/
    routes/
    seeders/
    services/
    app.js          (arma Express, se exporta para Supertest)
  tests/            (afuera de src/)
  server.js         (punto de entrada: app.listen)
  package.json
  .env
frontend/
  src/
    components/
    context/
    pages/
    routes/
    services/       (Axios separado por recurso)

## Regla central del dominio
Una solicitud solo se aprueba si el equipo: existe, está disponible,
no tiene otro préstamo APROBADO superpuesto en fechas, y si requiereAutorizacion=true
la aprueba un usuario con rol admin o encargado.

## Entidades (4)
- usuarios: id, nombre, email (único), passwordHash, rol, activo
- equipos: id, codigoInventario (único), nombre, categoria, estado, ubicacion, requiereAutorizacion
- solicitudes: id, equipoId, usuarioId, fechaRetiro, fechaDevolucion, motivo, estado, autorizadoPor
- historial_solicitudes: id, solicitudId, usuarioId, accion, fechaHora, valorAnterior, valorNuevo

## Estados válidos
- Solicitud: pendiente, aprobada, rechazada, cancelada, devuelta
- Equipo: disponible, prestado, mantenimiento, baja
- Rol usuario: usuario, encargado, admin
- Acción historial: creacion, edicion, aprobacion, rechazo, cancelacion, devolucion

## Transiciones de estado permitidas
- pendiente -> aprobada | rechazada
- pendiente | aprobada -> cancelada
- aprobada -> devuelta
- NO se puede devolver una solicitud que no esté aprobada

## Reglas adicionales
- Solo las solicitudes APROBADAS bloquean disponibilidad por superposición
- Al aprobar: equipo pasa a prestado. Al devolver: equipo vuelve a disponible
- Rechazar si fechaRetiro >= fechaDevolucion
- Solicitud vencida: fechaDevolucion < hoy y estado sigue aprobada
- Guardar historial en cada accion con valorAnterior y valorNuevo
- JWT NO lleva contraseña ni datos sensibles (solo id y rol)
- Contraseñas hasheadas con bcrypt

## Rutas backend mínimas
POST   /api/auth/register
POST   /api/auth/login
GET    /api/equipos
GET    /api/solicitudes?estado=&equipoId=&categoria=&desde=&hasta=
GET    /api/solicitudes/resumen
GET    /api/solicitudes/:id
GET    /api/solicitudes/:id/historial
POST   /api/solicitudes
PUT    /api/solicitudes/:id
PATCH  /api/solicitudes/:id/cancelar
PATCH  /api/solicitudes/:id/aprobar
PATCH  /api/solicitudes/:id/rechazar
PATCH  /api/solicitudes/:id/devolver

## Listado de solicitudes
Filtros combinables: estado, equipoId, categoria, rango de fechas (desde/hasta).
Paginación y orden resueltos en backend: page, limit, sortBy, order.

## Middlewares (orden importa)
1. authenticateToken: valida JWT (401 si no hay token, 403 si es inválido), llena req.user
2. authorizeRole(...roles): corre DESPUÉS, lee req.user.rol (403 si no alcanza)
- Propiedad del recurso (cancelar solo lo propio): se valida en servicio comparando req.user.id
- El middleware de errores con firma (err, req, res, next) va SIEMPRE al final

## Rutas frontend mínimas
- /login y /registro
- /solicitudes (listado con filtros)
- /solicitudes/:id (detalle, leer con useParams, incluye historial)
- alta/edición de solicitud (transaccional, confirma contra API)
- /resumen (protegido para admin/encargado)
- * (ruta comodín 404)

## Permisos
- usuario: crea solicitudes, ve las suyas, cancela las propias
- admin/encargado: ve todas, aprueba, rechaza, marca devolución
- 401 si no hay JWT, 403 si está autenticado pero sin permiso

## Frontend
- Context o hook para guardar usuario + token + rol (persistencia de sesión)
- Rutas protegidas en frontend Y backend (no solo botones ocultos)
- Axios en capa de servicios separada por recurso, con baseURL y header Authorization: Bearer <token>
- Estados de carga, vacío, error y éxito en operaciones principales

## Seed obligatorio
8 equipos, 2 usuarios comunes, 1 encargado/admin, 12 solicitudes en distintos estados.
Las solicitudes deben ser coherentes: las aprobadas con autorizadoPor y equipo prestado;
al menos una vencida (fechaDevolucion pasada, estado aprobada); al menos un equipo con
requiereAutorizacion=true; al menos una superposición de fechas para probar el bloqueo.

## Testing (Jest + Supertest, obligatorio backend)
Login ok/inválido, listado con/sin filtros, detalle existente/inexistente,
creación válida, creación inválida por fechas, creación inválida por equipo no disponible,
acceso sin JWT, acceso con rol insuficiente, devolución inválida, transición no permitida.
Cada test valida status HTTP + cuerpo JSON. app.js debe exportarse para Supertest.

## Entrega
Sábado 13/06 23:55. Subir a Moodle (portafolio individual + entrega grupal).
NO incluir node_modules. Sí package.json, código, tests y README.
