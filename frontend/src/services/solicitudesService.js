import api from './api'

export async function getSolicitudes({ estado = '', categoria = '', desde = '', hasta = '', sortBy = 'id', order = 'ASC', page = 1, limit = 10 } = {}) {
  const params = { page, limit, sortBy, order }
  if (estado) params.estado = estado
  if (categoria) params.categoria = categoria
  if (desde) params.desde = desde
  if (hasta) params.hasta = hasta
  const { data } = await api.get('/solicitudes', { params })
  return data
}

export async function getSolicitudById(id) {
  const { data } = await api.get(`/solicitudes/${id}`)
  return data
}

export async function getHistorialSolicitud(id) {
  const { data } = await api.get(`/solicitudes/${id}/historial`)
  return data
}

export async function crearSolicitud(solicitudData) {
  const { data } = await api.post('/solicitudes', solicitudData)
  return data
}

export async function editarSolicitud(id, solicitudData) {
  const { data } = await api.put(`/solicitudes/${id}`, solicitudData)
  return data
}

export async function cancelarSolicitud(id) {
  const { data } = await api.patch(`/solicitudes/${id}/cancelar`)
  return data
}

export async function aprobarSolicitud(id) {
  const { data } = await api.patch(`/solicitudes/${id}/aprobar`)
  return data
}

export async function rechazarSolicitud(id) {
  const { data } = await api.patch(`/solicitudes/${id}/rechazar`)
  return data
}

export async function devolverSolicitud(id) {
  const { data } = await api.patch(`/solicitudes/${id}/devolver`)
  return data
}

export async function getResumen() {
  const { data } = await api.get('/solicitudes/resumen')
  return data
}
