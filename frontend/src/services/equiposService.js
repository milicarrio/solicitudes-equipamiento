import api from './api'

export function listarEquipos(filtros = {}) {
  return api.get('/equipos', { params: filtros }).then((res) => res.data)
}
