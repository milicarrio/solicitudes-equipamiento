import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { getSolicitudes } from '../services/solicitudesService'

const ESTADOS = ['pendiente', 'aprobada', 'rechazada', 'cancelada', 'devuelta']
const OPCIONES_LIMIT = [5, 10, 20]

export default function ListaSolicitudes() {
  const [solicitudes, setSolicitudes] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [estadoFiltro, setEstadoFiltro] = useState('')
  const [paginaActual, setPaginaActual] = useState(1)
  const [totalPaginas, setTotalPaginas] = useState(1)
  const [limit, setLimit] = useState(10)

  useEffect(() => {
    setLoading(true)
    getSolicitudes({ estado: estadoFiltro, page: paginaActual, limit })
      .then((data) => {
        setSolicitudes(data.solicitudes || [])
        setTotalPaginas(data.totalPaginas || 1)
      })
      .catch((err) => setError(err.response?.data?.message || 'Error al cargar las solicitudes'))
      .finally(() => setLoading(false))
  }, [estadoFiltro, paginaActual, limit])

  function handleLimit(e) {
    setLimit(Number(e.target.value))
    setPaginaActual(1)
  }

  return (
    <main className="main-content">
      <div className="page-container">
        <div className="page-header">
          <h1>Solicitudes</h1>
          <Link to="/solicitudes/nueva" className="btn btn-primary btn-sm">
            + Nueva solicitud
          </Link>
        </div>

        <div className="filters-bar">
          <div>
            <label htmlFor="estadoFiltro" className="form-label mb-1">Estado</label>
            <select
              id="estadoFiltro"
              className="form-select form-select-sm"
              value={estadoFiltro}
              onChange={(e) => { setEstadoFiltro(e.target.value); setPaginaActual(1) }}
            >
              <option value="">Todos</option>
              {ESTADOS.map((e) => <option key={e} value={e}>{e.charAt(0).toUpperCase() + e.slice(1)}</option>)}
            </select>
          </div>
        </div>

        {loading && <p className="loading-text">Cargando solicitudes...</p>}
        {error && <div className="alert alert-danger">{error}</div>}

        {!loading && !error && solicitudes.length === 0 && (
          <div className="empty-state"><p>No se encontraron solicitudes.</p></div>
        )}

        {!loading && !error && solicitudes.length > 0 && (
          <>
            <div className="card">
              <table className="table table-hover mb-0">
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Equipo</th>
                    <th>Fecha retiro</th>
                    <th>Fecha devolución</th>
                    <th>Estado</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  {solicitudes.map((sol) => (
                    <tr key={sol.id}>
                      <td className="text-muted">{sol.id}</td>
                      <td>{sol.equipo?.nombre ?? '—'}</td>
                      <td>{sol.fechaRetiro}</td>
                      <td>{sol.fechaDevolucion}</td>
                      <td>
                        <span className={`badge-estado badge-${sol.estado}`}>
                          {sol.estado}
                        </span>
                      </td>
                      <td>
                        <Link to={`/solicitudes/${sol.id}`} className="btn btn-outline-secondary btn-sm">
                          Ver
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="d-flex align-items-center justify-content-between mt-4 flex-wrap gap-3">
              {totalPaginas > 1 ? (
                <nav>
                  <ul className="pagination mb-0">
                    <li className={`page-item${paginaActual === 1 ? ' disabled' : ''}`}>
                      <button className="page-link" onClick={() => setPaginaActual((p) => p - 1)}>
                        Anterior
                      </button>
                    </li>
                    {Array.from({ length: totalPaginas }, (_, i) => i + 1).map((n) => (
                      <li key={n} className={`page-item${n === paginaActual ? ' active' : ''}`}>
                        <button className="page-link" onClick={() => setPaginaActual(n)}>{n}</button>
                      </li>
                    ))}
                    <li className={`page-item${paginaActual === totalPaginas ? ' disabled' : ''}`}>
                      <button className="page-link" onClick={() => setPaginaActual((p) => p + 1)}>
                        Siguiente
                      </button>
                    </li>
                  </ul>
                </nav>
              ) : <div />}

              <div className="d-flex align-items-center gap-2">
                <label htmlFor="limitSelect" className="form-label mb-0 text-muted" style={{ whiteSpace: 'nowrap', fontSize: '.875rem' }}>
                  Mostrar:
                </label>
                <select
                  id="limitSelect"
                  className="form-select form-select-sm"
                  style={{ width: '72px' }}
                  value={limit}
                  onChange={handleLimit}
                >
                  {OPCIONES_LIMIT.map((n) => (
                    <option key={n} value={n}>{n}</option>
                  ))}
                </select>
              </div>
            </div>
          </>
        )}
      </div>
    </main>
  )
}
