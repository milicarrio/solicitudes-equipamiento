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
    const { name, value } = e.target
    setFiltros((prev) => ({ ...prev, [name]: value }))
  }

  return (
    <div style={{ padding: '1.5rem', maxWidth: '900px', margin: '0 auto' }}>
      <h1>Equipos</h1>

      <div style={{ display: 'flex', gap: '1rem', marginBottom: '1rem', flexWrap: 'wrap' }}>
        <div>
          <label htmlFor="estado">Estado</label>
          <br />
          <select id="estado" name="estado" value={filtros.estado} onChange={handleFiltro}>
            <option value="">Todos</option>
            {ESTADOS.map((e) => (
              <option key={e} value={e}>{e}</option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="categoria">Categoría</label>
          <br />
          <input
            id="categoria"
            name="categoria"
            type="text"
            placeholder="ej: cámara"
            value={filtros.categoria}
            onChange={handleFiltro}
          />
        </div>

        <div style={{ alignSelf: 'flex-end' }}>
          <button onClick={() => setFiltros({ estado: '', categoria: '' })}>
            Limpiar filtros
          </button>
        </div>
      </div>

      {cargando && <p>Cargando equipos...</p>}
      {error && <p style={{ color: 'red' }}>{error}</p>}

      {!cargando && !error && equipos.length === 0 && (
        <p>No hay equipos que coincidan con los filtros.</p>
      )}

      {!cargando && !error && equipos.length > 0 && (
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ background: '#f0f0f0' }}>
              <th style={th}>Código</th>
              <th style={th}>Nombre</th>
              <th style={th}>Categoría</th>
              <th style={th}>Estado</th>
              <th style={th}>Ubicación</th>
              <th style={th}>Requiere autorización</th>
            </tr>
          </thead>
          <tbody>
            {equipos.map((eq) => (
              <tr key={eq.id} style={{ borderBottom: '1px solid #ddd' }}>
                <td style={td}>{eq.codigoInventario}</td>
                <td style={td}>{eq.nombre}</td>
                <td style={td}>{eq.categoria}</td>
                <td style={td}>
                  <span style={{ ...badge, ...colorEstado(eq.estado) }}>{eq.estado}</span>
                </td>
                <td style={td}>{eq.ubicacion}</td>
                <td style={td}>{eq.requiereAutorizacion ? 'Sí' : 'No'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  )
}

const th = { padding: '0.5rem 0.75rem', textAlign: 'left', borderBottom: '2px solid #ccc' }
const td = { padding: '0.5rem 0.75rem' }
const badge = { padding: '0.2rem 0.5rem', borderRadius: '4px', fontSize: '0.85rem' }

function colorEstado(estado) {
  const colores = {
    disponible: { background: '#d4edda', color: '#155724' },
    prestado: { background: '#fff3cd', color: '#856404' },
    mantenimiento: { background: '#cce5ff', color: '#004085' },
    baja: { background: '#f8d7da', color: '#721c24' },
  }
  return colores[estado] || {}
}
