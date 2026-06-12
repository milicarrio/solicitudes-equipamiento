import api from './api';

// Obtener todas las solicitudes (con filtros y paginación)
export async function getSolicitudes(filtros = {}) {
  const res = await api.get('/solicitudes', { params: filtros });
  return res.data;
}

// Obtener detalle de una solicitud
export async function getSolicitudById(id) {
  const res = await api.get(`/solicitudes/${id}`);
  return res.data;
}

// Obtener historial de una solicitud
export async function getHistorialSolicitud(id) {
  const res = await api.get(`/solicitudes/${id}/historial`);
  return res.data;
}

// Crear nueva solicitud
export async function crearSolicitud(datos) {
  const res = await api.post('/solicitudes', datos);
  return res.data;
}

// Editar solicitud (solo si está pendiente)
export async function editarSolicitud(id, datos) {
  const res = await api.put(`/solicitudes/${id}`, datos);
  return res.data;
}

// Cancelar solicitud
export async function cancelarSolicitud(id) {
  const res = await api.patch(`/solicitudes/${id}/cancelar`);
  return res.data;
}

// Aprobar solicitud (solo admin/encargado)
export async function aprobarSolicitud(id) {
  const res = await api.patch(`/solicitudes/${id}/aprobar`);
  return res.data;
}

// Rechazar solicitud (solo admin/encargado)
export async function rechazarSolicitud(id) {
  const res = await api.patch(`/solicitudes/${id}/rechazar`);
  return res.data;
}

// Devolver equipo (pasar de aprobada a devuelta)
export async function devolverSolicitud(id) {
  const res = await api.patch(`/solicitudes/${id}/devolver`);
  return res.data;
}

// Obtener resumen (cantidades por estado) para dashboard
export async function getResumenSolicitudes() {
  const res = await api.get('/solicitudes/resumen');
  return res.data;
}