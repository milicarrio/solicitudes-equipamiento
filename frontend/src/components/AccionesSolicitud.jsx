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
        <button key="aprobar" onClick={() => ejecutarAccion('aprobar')} disabled={cargando} style={btn('#28a745')}>
          Aprobar
        </button>,
        <button key="rechazar" onClick={() => ejecutarAccion('rechazar')} disabled={cargando} style={btn('#dc3545')}>
          Rechazar
        </button>
      )
    }
    if (estado === 'aprobada') {
      botones.push(
        <button key="devolver" onClick={() => ejecutarAccion('devolver')} disabled={cargando} style={btn('#17a2b8')}>
          Devolver
        </button>
      )
    }
  }

  if (esPropietario && (estado === 'pendiente' || estado === 'aprobada')) {
    botones.push(
      <button key="cancelar" onClick={() => ejecutarAccion('cancelar')} disabled={cargando} style={btn('#6c757d')}>
        Cancelar
      </button>
    )
  }

  if (botones.length === 0) return null

  return (
    <div style={{ marginTop: '1rem' }}>
      <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
        {botones}
      </div>
      {error && <p style={{ color: 'red', marginTop: '0.5rem' }}>{error}</p>}
    </div>
  )
}

function btn(color) {
  return {
    background: color,
    color: '#fff',
    border: 'none',
    padding: '0.4rem 0.9rem',
    borderRadius: '4px',
    cursor: 'pointer',
    fontWeight: 'bold',
  }
}
