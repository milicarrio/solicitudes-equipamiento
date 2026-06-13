# Guía de Estudio y Defensa del TP Final

Este documento recopila las preguntas teóricas y técnicas más frecuentes que un profesor podría hacer en la defensa del TP, además de posibles pruebas a superar en una evaluación cruzada (Peer Review).

---

## 1. Preguntas Técnicas y Arquitectónicas (Simulacro)

### P1: "Decidieron separar el código en `solicitudesController.js` y `solicitudesService.js`. ¿Por qué tomaron esta decisión arquitectónica?"
**Respuesta:** Porque seguimos el principio de Responsabilidad Única (Arquitectura en Capas). El Controlador solo debe encargarse de recibir la petición HTTP (`req`, `res`), extraer los datos y devolver la respuesta. Toda la **lógica de negocio** (validar fechas, buscar en la base de datos, chequear superposiciones) se delega al Servicio. Si pusiéramos todo en el Controlador, el código sería inmanejable, difícil de testear y no podríamos reutilizar la lógica desde otras partes del sistema.

### P2: "Explicá el flujo de seguridad cuando un administrador aprueba una solicitud."
**Respuesta:** Antes de que la petición llegue a nuestro código, pasa por dos "aduanas" (Middlewares):
1. `authMiddleware`: Verifica que exista un Token JWT válido en el header, lo decodifica y extrae el `id` y `rol` del usuario.
2. `roleMiddleware`: Verifica que el rol del usuario extraído coincida con los permitidos (en este caso, `admin` o `encargado`). Si es un usuario común, rechaza la petición con un error 403 (Forbidden) antes de que siquiera toque la base de datos.

### P3: "¿Cómo funciona la función `verificarSuperposicion` y por qué es tan importante?"
**Respuesta:** Funciona como una protección contra préstamos duplicados. Consulta en la base de datos si existe alguna solicitud para el mismo equipo en estado **"aprobada"** donde las fechas se crucen (la fecha de retiro nueva sea menor a la de devolución existente, y viceversa). Solo buscamos las "aprobadas" porque si una solicitud está "cancelada" o "rechazada", el equipo realmente sí está disponible para esas fechas.

### P4: "En React, al recargar la página (F5) los estados vuelven a cero. ¿Cómo lograron que el usuario no tenga que volver a loguearse?"
**Respuesta:** Utilizamos el `localStorage` del navegador en combinación con el Contexto de React (`AuthContext`). Cuando el usuario hace login, guardamos el Token JWT en el `localStorage`. Al recargar la página, nuestro Contexto lee el disco del navegador; si encuentra el token, auto-restaura la sesión sin pedir los datos de nuevo.

### P5: "¿Qué es un Interceptor de Axios y por qué lo usaron?"
**Respuesta:** En `api.js` configuramos un *Request Interceptor*. Es una función que atrapa todas las peticiones un milisegundo antes de que salgan hacia el backend. Su trabajo es buscar el Token JWT en el `localStorage` y, si existe, inyectarlo automáticamente en los Headers (`Authorization: Bearer <token>`). Es una buena práctica porque nos evita tener que enviar el token a mano en cada una de las peticiones que hacemos en los servicios.

---

## 2. Decisiones de Código Específicas

### ¿Por qué `useCallback` en `DetalleSolicitud.jsx`?
Envolvimos la función `fetchDatos` en un `useCallback` porque se la pasamos como propiedad (prop) al componente hijo `<AccionesSolicitud onActualizar={fetchDatos} />`. Si no usáramos `useCallback`, React crearía una versión nueva en memoria de esta función en cada renderizado, lo que podría provocar que el componente hijo se renderice innecesariamente o crear bucles infinitos en los `useEffect`.

### ¿Por qué usar SQLite?
Se eligió SQLite junto con el ORM Sequelize porque es ideal para entornos de desarrollo y pruebas. Al guardar toda la base de datos en un simple archivo local, no requiere que otros estudiantes o profesores instalen motores pesados como MySQL o PostgreSQL para probar el TP. Funciona "Out of the box" (listo para usar).

---

## 3. Preparación para el Peer Review (Evaluación de Pares)

¿Qué intentarán hacer los otros grupos para romper el sistema?

1. **Viaje en el tiempo (Fechas):** Intentarán poner una fecha de retiro posterior a la de devolución.
   * *Nuestro escudo:* El backend lo frena con un error 400 (`fechaRetiro debe ser anterior a fechaDevolucion`).
2. **El fisgón (Seguridad):** Un usuario estudiante intentará acceder a la URL para editar o cancelar la solicitud de *otro* estudiante.
   * *Nuestro escudo:* El backend valida `if (solicitud.usuarioId !== usuarioActual.id)` y lanza error 403.
3. **El falso Admin (Seguridad):** Un estudiante intentará aprobar una solicitud usando herramientas como Postman.
   * *Nuestro escudo:* El `roleMiddleware` bloquea el acceso.
4. **Errores de Red (UI/UX):** Bajarán el backend y apretarán botones en el frontend.
   * *Nuestro escudo:* El frontend usa bloques `try/catch` y atrapará el error mostrando un mensaje rojo amigable (ej: "Network Error" o "Error al procesar") en lugar de quedarse congelado.
5. **Transiciones Imposibles:** Un admin intentará "Aprobar" una solicitud que ya está "Cancelada".
   * *Nuestro escudo:* El servicio de aprobación exige que la solicitud esté estrictamente en estado `pendiente`.