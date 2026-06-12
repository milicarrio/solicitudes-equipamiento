import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import api from '../services/api'

export default function PanelAdmin() {
  const [resumen, setResumen] = useState(null)
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    api
      .get('/solicitudes/resumen')
      .then((res) => setResumen(res.data))
      .catch(() => setError('No se pudo cargar el resumen.'))
      .finally(() => setCargando(false))
  }, [])

  return (
    <div style={{ padding: '1.5rem', maxWidth: '700px', margin: '0 auto' }}>
      <h1>Panel de administración</h1>

      {cargando && <p>Cargando resumen...</p>}
      {error && <p style={{ color: 'red' }}>{error}</p>}

      {resumen && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: '1rem', marginTop: '1rem' }}>
          <Tarjeta titulo="Pendientes" valor={resumen.pendientes} color="#fff3cd" />
          <Tarjeta titulo="Aprobadas" valor={resumen.aprobadas} color="#d4edda" />
          <Tarjeta titulo="Rechazadas" valor={resumen.rechazadas} color="#f8d7da" />
          <Tarjeta titulo="Canceladas" valor={resumen.canceladas} color="#e2e3e5" />
          <Tarjeta titulo="Devueltas" valor={resumen.devueltas} color="#cce5ff" />
          <Tarjeta titulo="Vencidas" valor={resumen.vencidas} color="#f5c6cb" />
        </div>
      )}

      <div style={{ marginTop: '2rem', display: 'flex', gap: '1rem' }}>
        <Link to="/solicitudes">Ver todas las solicitudes</Link>
        <Link to="/equipos">Ver equipos</Link>
      </div>
    </div>
  )
}

function Tarjeta({ titulo, valor, color }) {
  return (
    <div style={{ background: color, borderRadius: '8px', padding: '1rem', textAlign: 'center' }}>
      <div style={{ fontSize: '2rem', fontWeight: 'bold' }}>{valor}</div>
      <div style={{ fontSize: '0.9rem', marginTop: '0.25rem' }}>{titulo}</div>
    </div>
  )
}
