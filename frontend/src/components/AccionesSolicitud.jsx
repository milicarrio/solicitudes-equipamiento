import { useState } from 'react'
import { useAuth } from '../context/AuthContext'
import api from '../services/api'

export default function AccionesSolicitud({ solicitud, onActualizar }) {
  const { usuario } = useAuth()
  const [cargando, setCargando] = useState(false)
  const [error, setError] = useState(null)

  if (!solicitud || !usuario) return null

  const esAdminOEncargado = usuario.rol === 'admin' || usuario.rol === 'encargado'
  const esPropietario = solicitud.usuarioId === usuario.id

  async function ejecutarAccion(endpoint) {
    setCargando(true)
    setError(null)
    try {
      await api.patch(`/solicitudes/${solicitud.id}/${endpoint}`)
      onActualizar()
    } catch (err) {
      setError(err.response?.data?.error || 'Error al ejecutar la acción.')
    } finally {
      setCargando(false)
    }
  }

  const { estado } = solicitud
  const botones = []

  if (esAdminOEncargado) {
    if (estado === 'pendiente') {
      botones.push(
        <button key="aprobar" onClick={() => ejecutarAccion('aprobar')} disabled={cargando} className="btn btn-success btn-sm">
          Aprobar
        </button>,
        <button key="rechazar" onClick={() => ejecutarAccion('rechazar')} disabled={cargando} className="btn btn-outline-danger btn-sm">
          Rechazar
        </button>
      )
    }
    if (estado === 'aprobada') {
      botones.push(
        <button key="devolver" onClick={() => ejecutarAccion('devolver')} disabled={cargando} className="btn btn-outline-secondary btn-sm">
          Marcar como devuelta
        </button>
      )
    }
  }

  if (esPropietario && (estado === 'pendiente' || estado === 'aprobada')) {
    botones.push(
      <button key="cancelar" onClick={() => ejecutarAccion('cancelar')} disabled={cargando} className="btn btn-outline-danger btn-sm">
        Cancelar solicitud
      </button>
    )
  }

  if (botones.length === 0) return null

  return (
    <>
      {botones}
      {error && <p className="error-text mb-0 align-self-center">{error}</p>}
    </>
  )
}
