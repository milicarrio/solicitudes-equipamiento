import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { getSolicitudes } from '../services/solicitudesService'

const ESTADOS    = ['pendiente', 'aprobada', 'rechazada', 'cancelada', 'devuelta']
const CATEGORIAS = ['Audiovisual', 'Computacion', 'Audio', 'Redes']
const OPCIONES_LIMIT  = [5, 10, 20]
const OPCIONES_SORTBY = [
  { value: 'id',              label: 'Por defecto'        },
  { value: 'fechaRetiro',     label: 'Fecha de retiro'    },
  { value: 'fechaDevolucion', label: 'Fecha de devolución'},
  { value: 'estado',          label: 'Estado'             },
]

const FILTROS_DEFAULT = {
  estadoFiltro: '',
  categoria:    '',
  desde:        '',
  hasta:        '',
  sortBy:       'id',
  order:        'ASC',
}

export default function ListaSolicitudes() {
  const [solicitudes,  setSolicitudes]  = useState([])
  const [loading,      setLoading]      = useState(true)
  const [error,        setError]        = useState(null)
  const [paginaActual, setPaginaActual] = useState(1)
  const [totalPaginas, setTotalPaginas] = useState(1)
  const [limit,        setLimit]        = useState(10)

  const [estadoFiltro, setEstadoFiltro] = useState(FILTROS_DEFAULT.estadoFiltro)
  const [categoria,    setCategoria]    = useState(FILTROS_DEFAULT.categoria)
  const [desde,        setDesde]        = useState(FILTROS_DEFAULT.desde)
  const [hasta,        setHasta]        = useState(FILTROS_DEFAULT.hasta)
  const [sortBy,       setSortBy]       = useState(FILTROS_DEFAULT.sortBy)
  const [order,        setOrder]        = useState(FILTROS_DEFAULT.order)

  useEffect(() => {
    setLoading(true)
    getSolicitudes({ estado: estadoFiltro, categoria, desde, hasta, sortBy, order, page: paginaActual, limit })
      .then((data) => {
        setSolicitudes(data.solicitudes || [])
        setTotalPaginas(data.totalPaginas || 1)
      })
      .catch((err) => setError(err.response?.data?.error || err.response?.data?.message || 'Error al cargar las solicitudes'))
      .finally(() => setLoading(false))
  }, [estadoFiltro, categoria, desde, hasta, sortBy, order, paginaActual, limit])

  function resetPagina() { setPaginaActual(1) }

  function limpiarFiltros() {
    setEstadoFiltro(FILTROS_DEFAULT.estadoFiltro)
    setCategoria(FILTROS_DEFAULT.categoria)
    setDesde(FILTROS_DEFAULT.desde)
    setHasta(FILTROS_DEFAULT.hasta)
    setSortBy(FILTROS_DEFAULT.sortBy)
    setOrder(FILTROS_DEFAULT.order)
    setPaginaActual(1)
  }

  function handleLimit(e) {
    setLimit(Number(e.target.value))
    setPaginaActual(1)
  }

  const hayFiltrosActivos = estadoFiltro || categoria || desde || hasta ||
                            sortBy !== 'id' || order !== 'ASC'

  return (
    <main className="main-content">
      <div className="page-container">
        <div className="page-header">
          <h1>Solicitudes</h1>
          <Link to="/solicitudes/nueva" className="btn btn-primary btn-sm">
            + Nueva solicitud
          </Link>
        </div>

        {/* ── Barra de filtros ── */}
        <div className="filters-bar">
          {/* Estado */}
          <div>
            <label htmlFor="estadoFiltro" className="form-label mb-1">Estado</label>
            <select
              id="estadoFiltro"
              className="form-select form-select-sm"
              value={estadoFiltro}
              onChange={(e) => { setEstadoFiltro(e.target.value); resetPagina() }}
            >
              <option value="">Todos</option>
              {ESTADOS.map((e) => <option key={e} value={e}>{e.charAt(0).toUpperCase() + e.slice(1)}</option>)}
            </select>
          </div>

          {/* Categoría */}
          <div>
            <label htmlFor="categoriaFiltro" className="form-label mb-1">Categoría</label>
            <select
              id="categoriaFiltro"
              className="form-select form-select-sm"
              value={categoria}
              onChange={(e) => { setCategoria(e.target.value); resetPagina() }}
            >
              <option value="">Todas</option>
              {CATEGORIAS.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>

          {/* Fecha desde */}
          <div>
            <label htmlFor="desde" className="form-label mb-1">Desde</label>
            <input
              id="desde"
              type="date"
              className="form-control form-control-sm"
              value={desde}
              onChange={(e) => { setDesde(e.target.value); resetPagina() }}
            />
          </div>

          {/* Fecha hasta */}
          <div>
            <label htmlFor="hasta" className="form-label mb-1">Hasta</label>
            <input
              id="hasta"
              type="date"
              className="form-control form-control-sm"
              value={hasta}
              onChange={(e) => { setHasta(e.target.value); resetPagina() }}
            />
          </div>

          {/* Ordenar por */}
          <div>
            <label htmlFor="sortBy" className="form-label mb-1">Ordenar por</label>
            <select
              id="sortBy"
              className="form-select form-select-sm"
              value={sortBy}
              onChange={(e) => { setSortBy(e.target.value); resetPagina() }}
            >
              {OPCIONES_SORTBY.map(({ value, label }) => (
                <option key={value} value={value}>{label}</option>
              ))}
            </select>
          </div>

          {/* Dirección */}
          <div>
            <label htmlFor="order" className="form-label mb-1">Dirección</label>
            <select
              id="order"
              className="form-select form-select-sm"
              value={order}
              onChange={(e) => { setOrder(e.target.value); resetPagina() }}
            >
              <option value="ASC">Ascendente</option>
              <option value="DESC">Descendente</option>
            </select>
          </div>

          {/* Limpiar */}
          {hayFiltrosActivos && (
            <div className="align-self-end">
              <button className="btn btn-outline-secondary btn-sm" onClick={limpiarFiltros}>
                Limpiar filtros
              </button>
            </div>
          )}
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
                        <span className={`badge-estado badge-${sol.estado}`}>{sol.estado}</span>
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
                  {OPCIONES_LIMIT.map((n) => <option key={n} value={n}>{n}</option>)}
                </select>
              </div>
            </div>
          </>
        )}
      </div>
    </main>
  )
}
