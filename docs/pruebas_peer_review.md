# Pruebas de Evaluación de Pares (Peer Review)

Este documento detalla las pruebas típicas y los casos límite que otro grupo de trabajo podría realizar sobre nuestro proyecto durante la evaluación cruzada, y explica cómo nuestro sistema está preparado para superarlas exitosamente.

---

## 1. Pruebas de Lógica de Negocio (Casos Límite)
El grupo evaluador intentará realizar acciones ilógicas para verificar la robustez del backend:

- **Viaje en el tiempo:** Intentarán crear una solicitud donde la *fecha de retiro* sea posterior a la *fecha de devolución* (ej. retirar el 20 y devolver el 10). 
  ✅ *Cómo lo superamos:* Nuestro backend lo bloquea devolviendo un error `400` con el mensaje "fechaRetiro debe ser anterior a fechaDevolucion".
- **Superposición maliciosa:** Intentarán solicitar un equipo en fechas que se crucen con un préstamo que ya se encuentra `aprobado`. 
  ✅ *Cómo lo superamos:* La función `verificarSuperposicion` lanzará un error 400 avisando que el equipo ya está prestado en ese período.
- **Transiciones imposibles:** Ingresando como Admin, intentarán "Aprobar" o "Rechazar" una solicitud que ya está `cancelada` o `devuelta`. 
  ✅ *Cómo lo superamos:* Nuestro servicio exige que el estado sea estrictamente `pendiente` para ejecutar esas acciones.

## 2. Pruebas de Seguridad y Roles (Hacking básico)
Verificarán si el JWT y el control de roles (admin vs usuario) realmente funcionan:

- **El fisgón:** Entrarán con una cuenta de estudiante común e intentarán editar o cancelar una solicitud perteneciente a otro estudiante (cambiando el ID en la URL). 
  ✅ *Cómo lo superamos:* Nuestro controlador valida la propiedad con un `if (solicitud.usuarioId !== usuarioActual.id)` y lanza un error `403 Forbidden`.
- **El falso Admin:** Intentarán enviar una petición forzada (usando Postman o Insomnia) a la ruta de aprobación (`PATCH /api/solicitudes/:id/aprobar`) usando el token de un usuario común. 
  ✅ *Cómo lo superamos:* El `roleMiddleware` interceptará la petición y la rechazará por falta de privilegios.
- **El sin-token:** Intentarán navegar a rutas protegidas del frontend borrando el token del LocalStorage.
  ✅ *Cómo lo superamos:* Nuestro sistema de rutas protegidas en React los redirigirá automáticamente a la pantalla de Login.

## 3. Pruebas de Instalación ("Funciona en mi máquina")
Esta es la prueba fundamental de cualquier evaluación. El otro grupo clonará el repositorio vacío y seguirá el `README.md`.

- Intentarán levantar la base de datos y correr el sistema.
  ✅ *Cómo lo superamos:* Nuestro archivo `README.md` está detallado paso a paso, utilizamos SQLite (que no requiere instalación de motores externos) y contamos con el script `npm run seed` para dejar la base de datos lista y con usuarios de prueba.

## 4. Pruebas de Frontend y Usabilidad (UI/UX)
Usarán la página web buscando errores de interacción:

- **Formularios vacíos:** Harán clic en "Registrarse" o "Crear Solicitud" sin llenar datos. 
  ✅ *Cómo lo superamos:* Usamos `react-hook-form` con validaciones `required`, que muestran mensajes en rojo impidiendo el envío.
- **Feedback visual:** Harán clics múltiples en los botones de "Aprobar" o "Enviar". 
  ✅ *Cómo lo superamos:* Implementamos estados de `loading` y `cargando` que deshabilitan los botones temporalmente y muestran el texto "Procesando...".
- **Manejo de caídas:** Apagarán el backend e intentarán usar la web. 
  ✅ *Cómo lo superamos:* En lugar de "congelarse", el frontend atrapa el error de red en el bloque `catch` y muestra el texto del error en un bloque rojo (`<div className="alert alert-danger">`).

## 5. Revisión de Código y Documentación (Code Review)
Revisarán las buenas prácticas en el repositorio:

- **Carpetas basura:** Buscarán si subimos la carpeta `node_modules`. 
  ✅ *Cómo lo superamos:* Tenemos configurado correctamente nuestro archivo `.gitignore`.
- **Hardcoding:** Revisarán si expusimos contraseñas o secretos. 
  ✅ *Cómo lo superamos:* Usamos variables de entorno (`.env`) tanto en el frontend como en el backend.
- **Trazabilidad:** Revisarán si las acciones de los administradores quedan registradas. 
  ✅ *Cómo lo superamos:* Implementamos la función `registrarHistorial()` que graba automáticamente el usuario, la acción y los valores anteriores/nuevos en cada cambio de estado.