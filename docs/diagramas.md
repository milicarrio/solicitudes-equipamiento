# Diagrama Entidad-Relación

```mermaid
erDiagram
    USUARIOS ||--o{ SOLICITUDES : "crea"
    USUARIOS ||--o{ SOLICITUDES : "autoriza"
    USUARIOS ||--o{ HISTORIAL_SOLICITUDES : "realiza acción"
    EQUIPOS ||--o{ SOLICITUDES : "es solicitado en"
    SOLICITUDES ||--o{ HISTORIAL_SOLICITUDES : "tiene registros de"

    USUARIOS {
        int id PK
        string nombre
        string email UK
        string passwordHash
        string rol "usuario | encargado | admin"
        boolean activo
    }

    EQUIPOS {
        int id PK
        string codigoInventario UK
        string nombre
        string categoria "notebook | proyector | camara | kit_de_red"
        string estado "disponible | prestado | mantenimiento | baja"
        string ubicacion
        boolean requiereAutorizacion
    }

    SOLICITUDES {
        int id PK
        int equipoId FK
        int usuarioId FK
        date fechaRetiro
        date fechaDevolucion
        string motivo
        string estado "pendiente | aprobada | rechazada | cancelada | devuelta"
        int autorizadoPor FK "nullable"
    }

    HISTORIAL_SOLICITUDES {
        int id PK
        int solicitudId FK
        int usuarioId FK
        string accion "creacion | edicion | aprobacion | rechazo | cancelacion | devolucion"
        datetime fechaHora
        string valorAnterior "JSON nullable"
        string valorNuevo "JSON nullable"
    }
```

# Flujo de Estados de una Solicitud

```mermaid
stateDiagram-v2
    [*] --> pendiente : Creación
    pendiente --> aprobada : Aprobar (admin/encargado)
    pendiente --> rechazada : Rechazar (admin/encargado)
    pendiente --> cancelada : Cancelar (propietario)
    aprobada --> devuelta : Devolver (admin/encargado)
    aprobada --> cancelada : Cancelar (propietario)
    rechazada --> [*]
    cancelada --> [*]
    devuelta --> [*]
```
