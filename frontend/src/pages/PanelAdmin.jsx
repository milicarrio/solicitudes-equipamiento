import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { getResumen } from '../services/solicitudesService'

const TARJETAS = [
  { key: 'pendientes',  label: 'Pendientes',  mod: 'pendiente'  },
  { key: 'aprobadas',   label: 'Aprobadas',   mod: 'aprobada'   },
  { key: 'rechazadas',  label: 'Rechazadas',  mod: 'rechazada'  },
  { key: 'canceladas',  label: 'Canceladas',  mod: 'cancelada'  },
  { key: 'devueltas',   label: 'Devueltas',   mod: 'devuelta'   },
  { key: 'vencidas',    label: 'Vencidas',    mod: 'vencida'    },
]

export default function PanelAdmin() {
  const [resumen, setResumen] = useState(null)
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    getResumen()
      .then(setResumen)
      .catch(() => setError('No se pudo cargar el resumen.'))
      .finally(() => setCargando(false))
  }, [])

  return (
    <main className="main-content">
      <div className="page-container">
        <div className="page-header">
          <h1>Panel de administración</h1>
        </div>

        {cargando && <p className="loading-text">Cargando resumen...</p>}
        {error && <div className="alert alert-danger">{error}</div>}

        {resumen && (
          <div className="row g-3 mb-4">
            {TARJETAS.map(({ key, label, mod }) => (
              <div key={key} className="col-6 col-md-4 col-lg-2">
                <div className={`stat-card stat-${mod}`}>
                  <div className="stat-value">{resumen[key] ?? 0}</div>
                  <div className="stat-label">{label}</div>
                </div>
              </div>
            ))}
          </div>
        )}

        <div className="d-flex gap-2">
          <Link to="/solicitudes" className="btn btn-outline-secondary btn-sm">Ver todas las solicitudes</Link>
          <Link to="/equipos" className="btn btn-outline-secondary btn-sm">Ver equipos</Link>
        </div>
      </div>
    </main>
  )
}
