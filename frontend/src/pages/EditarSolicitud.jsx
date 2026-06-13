import { useState, useEffect } from 'react'
import { useNavigate, useParams, Link } from 'react-router-dom'
import { getSolicitudById, editarSolicitud } from '../services/solicitudesService'

export default function EditarSolicitud() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [loading, setLoading] = useState(true)
  const [guardando, setGuardando] = useState(false)
  const [error, setError] = useState(null)
  const [formData, setFormData] = useState({
    fechaRetiro: '',
    fechaDevolucion: '',
    motivo: '',
  })

  useEffect(() => {
    getSolicitudById(id)
      .then((data) => {
        if (data.estado !== 'pendiente') {
          setError('Solo se pueden editar solicitudes pendientes.')
        } else {
          setFormData({ fechaRetiro: data.fechaRetiro, fechaDevolucion: data.fechaDevolucion, motivo: data.motivo })
        }
      })
      .catch(() => setError('Error al cargar la solicitud'))
      .finally(() => setLoading(false))
  }, [id])

  function handleChange(e) {
    setFormData({ ...formData, [e.target.name]: e.target.value })
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setGuardando(true)
    setError(null)
    try {
      await editarSolicitud(id, formData)
      navigate(`/solicitudes/${id}`)
    } catch (err) {
      setError(err.response?.data?.error || err.response?.data?.message || 'Error al guardar')
    } finally {
      setGuardando(false)
    }
  }

  if (loading) return <main className="main-content"><div className="page-container"><p className="loading-text">Cargando...</p></div></main>

  return (
    <main className="main-content">
      <div className="page-container">
        <div className="page-header">
          <div>
            <Link to={`/solicitudes/${id}`} className="text-muted small d-block mb-1">← Volver al detalle</Link>
            <h1>Editar solicitud #{id}</h1>
          </div>
        </div>

        {error && <div className="alert alert-danger">{error}</div>}

        {!error && (
          <div className="form-card">
            <form onSubmit={handleSubmit}>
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
                <button type="submit" className="btn btn-primary" disabled={guardando}>
                  {guardando ? 'Guardando...' : 'Guardar cambios'}
                </button>
                <button type="button" className="btn btn-outline-secondary" onClick={() => navigate(`/solicitudes/${id}`)} disabled={guardando}>
                  Cancelar
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </main>
  )
}
