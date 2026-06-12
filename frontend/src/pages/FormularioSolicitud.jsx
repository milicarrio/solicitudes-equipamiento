import { useState, useEffect } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { crearSolicitud } from '../services/solicitudesService'
import api from '../services/api'

export default function FormularioSolicitud() {
  const navigate = useNavigate()
  const [equipos, setEquipos] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [formData, setFormData] = useState({
    equipoId: '',
    fechaRetiro: '',
    fechaDevolucion: '',
    motivo: '',
  })

  useEffect(() => {
    api.get('/equipos?estado=disponible')
      .then(({ data }) => setEquipos(Array.isArray(data) ? data : data.equipos || []))
      .catch(() => setError('No se pudieron cargar los equipos disponibles.'))
  }, [])

  function handleChange(e) {
    setFormData({ ...formData, [e.target.name]: e.target.value })
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setLoading(true)
    setError(null)
    try {
      await crearSolicitud(formData)
      navigate('/solicitudes')
    } catch (err) {
<<<<<<< HEAD
      setError(err.response?.data?.error || err.response?.data?.message || 'Error al crear la solicitud');
=======
      setError(err.response?.data?.message || 'Error al crear la solicitud')
>>>>>>> d8ac2b4948c7634517f89d117062c8a0a6d7ec9c
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="main-content">
      <div className="page-container">
        <div className="page-header">
          <div>
            <Link to="/solicitudes" className="text-muted small d-block mb-1">← Volver</Link>
            <h1>Nueva solicitud</h1>
          </div>
        </div>

        <div className="form-card">
          {error && <div className="alert alert-danger mb-3">{error}</div>}

          <form onSubmit={handleSubmit}>
            <div className="mb-3">
              <label htmlFor="equipoId" className="form-label">Equipo</label>
              <select
                id="equipoId"
                name="equipoId"
                className="form-select"
                value={formData.equipoId}
                onChange={handleChange}
                required
              >
                <option value="">Seleccioná un equipo</option>
                {equipos.map((eq) => (
                  <option key={eq.id} value={eq.id}>{eq.nombre}</option>
                ))}
              </select>
            </div>

            <div className="mb-3">
              <label htmlFor="fechaRetiro" className="form-label">Fecha de retiro</label>
              <input
                type="date"
                id="fechaRetiro"
                name="fechaRetiro"
                className="form-control"
                value={formData.fechaRetiro}
                onChange={handleChange}
                required
              />
            </div>

            <div className="mb-3">
              <label htmlFor="fechaDevolucion" className="form-label">Fecha de devolución</label>
              <input
                type="date"
                id="fechaDevolucion"
                name="fechaDevolucion"
                className="form-control"
                value={formData.fechaDevolucion}
                onChange={handleChange}
                required
              />
            </div>

            <div className="mb-3">
              <label htmlFor="motivo" className="form-label">Motivo</label>
              <textarea
                id="motivo"
                name="motivo"
                className="form-control"
                rows={4}
                value={formData.motivo}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-actions">
              <button type="submit" className="btn btn-primary" disabled={loading}>
                {loading ? 'Enviando...' : 'Crear solicitud'}
              </button>
              <button type="button" className="btn btn-outline-secondary" onClick={() => navigate('/solicitudes')} disabled={loading}>
                Cancelar
              </button>
            </div>
          </form>
        </div>
      </div>
    </main>
  )
}
