import { useState, useEffect } from 'react'
import { listarEquipos } from '../services/equiposService'

const ESTADOS = ['disponible', 'prestado', 'mantenimiento', 'baja']

export default function ListaEquipos() {
  const [equipos, setEquipos] = useState([])
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState(null)
  const [filtros, setFiltros] = useState({ estado: '', categoria: '' })

  useEffect(() => {
    setCargando(true)
    setError(null)
    const params = {}
    if (filtros.estado) params.estado = filtros.estado
    if (filtros.categoria) params.categoria = filtros.categoria

    listarEquipos(params)
      .then(setEquipos)
      .catch(() => setError('No se pudo cargar la lista de equipos.'))
      .finally(() => setCargando(false))
  }, [filtros])

  function handleFiltro(e) {
    setFiltros((prev) => ({ ...prev, [e.target.name]: e.target.value }))
  }

  return (
    <main className="main-content">
      <div className="page-container">
        <div className="page-header">
          <h1>Equipos</h1>
        </div>

        <div className="filters-bar">
          <div>
            <label htmlFor="estado" className="form-label mb-1">Estado</label>
            <select id="estado" name="estado" className="form-select form-select-sm" value={filtros.estado} onChange={handleFiltro}>
              <option value="">Todos</option>
              {ESTADOS.map((e) => <option key={e} value={e}>{e.charAt(0).toUpperCase() + e.slice(1)}</option>)}
            </select>
          </div>
          <div>
            <label htmlFor="categoria" className="form-label mb-1">Categoría</label>
            <input
              id="categoria"
              name="categoria"
              type="text"
              className="form-control form-control-sm"
              placeholder="ej: cámara"
              value={filtros.categoria}
              onChange={handleFiltro}
            />
          </div>
          <div className="align-self-end">
            <button className="btn btn-outline-secondary btn-sm" onClick={() => setFiltros({ estado: '', categoria: '' })}>
              Limpiar filtros
            </button>
          </div>
        </div>

        {cargando && <p className="loading-text">Cargando equipos...</p>}
        {error && <div className="alert alert-danger">{error}</div>}

        {!cargando && !error && equipos.length === 0 && (
          <div className="empty-state"><p>No hay equipos que coincidan con los filtros.</p></div>
        )}

        {!cargando && !error && equipos.length > 0 && (
          <div className="card equipos-table">
            <table className="table table-hover mb-0">
              <thead>
                <tr>
                  <th>Código</th>
                  <th>Nombre</th>
                  <th>Categoría</th>
                  <th>Estado</th>
                  <th>Ubicación</th>
                  <th>Autorización</th>
                </tr>
              </thead>
              <tbody>
                {equipos.map((eq) => (
                  <tr key={eq.id}>
                    <td className="text-muted">{eq.codigoInventario}</td>
                    <td>{eq.nombre}</td>
                    <td>{eq.categoria}</td>
                    <td>
                      <span className={`badge-estado badge-${eq.estado}`}>{eq.estado}</span>
                    </td>
                    <td>{eq.ubicacion}</td>
                    <td>{eq.requiereAutorizacion ? 'Sí' : 'No'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </main>
  )
}
