import api from './api'

export async function login(email, password) {
  const res = await api.post('/auth/login', { email, password })
  return res.data // { token, usuario }
}

export async function registrar(datos) {
  const res = await api.post('/auth/register', datos)
  return res.data // { usuario }
}
