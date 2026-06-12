import { useEffect, useState, useCallback } from 'react'
import { useParams, Link } from 'react-router-dom'
import { getSolicitudById, getHistorialSolicitud } from '../services/solicitudesService'
import AccionesSolicitud from '../components/AccionesSolicitud'

export default function DetalleSolicitud() {
  const { id } = useParams()
  const [solicitud, setSolicitud] = useState(null)
  const [historial, setHistorial] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const fetchDatos = useCallback(async () => {
    try {
      setLoading(true)
      const [solicitudData, historialData] = await Promise.all([
        getSolicitudById(id),
        getHistorialSolicitud(id),
      ])
      setSolicitud(solicitudData)
      setHistorial(historialData)
    } catch (err) {
<<<<<<< HEAD
      setError(err.response?.data?.error || err.response?.data?.message || 'Error al cargar el detalle de la solicitud');
=======
      setError(err.response?.data?.message || 'Error al cargar la solicitud')
>>>>>>> d8ac2b4948c7634517f89d117062c8a0a6d7ec9c
    } finally {
      setLoading(false)
    }
  }, [id])

  useEffect(() => { fetchDatos() }, [fetchDatos])

<<<<<<< HEAD
  // Manejador genérico para acciones de administrador
  const handleAccionAdmin = async (accion, funcService) => {
    if (!window.confirm(`¿Estás seguro de que deseas ${accion} esta solicitud?`)) return;
    
    try {
      setProcesandoAdmin(true);
      await funcService(id);
      
      // Recargamos los datos tras la acción
      const [solicitudData, historialData] = await Promise.all([
        getSolicitudById(id),
        getHistorialSolicitud(id)
      ]);
      setSolicitud(solicitudData);
      setHistorial(historialData);
    } catch (err) {
      alert(err.response?.data?.error || err.response?.data?.message || `Error al ${accion} la solicitud`);
    } finally {
      setProcesandoAdmin(false);
    }
  };
=======
  if (loading) return <main className="main-content"><div className="page-container"><p className="loading-text">Cargando detalle...</p></div></main>
  if (error) return <main className="main-content"><div className="page-container"><div className="alert alert-danger">{error}</div></div></main>
  if (!solicitud) return null
>>>>>>> d8ac2b4948c7634517f89d117062c8a0a6d7ec9c

  const puedeEditar = solicitud.estado === 'pendiente'

  function parseEstado(valor) {
    try { return JSON.parse(valor)?.estado ?? valor } catch { return valor }
  }

  return (
    <main className="main-content">
      <div className="page-container">
        <div className="page-header">
          <div>
            <Link to="/solicitudes" className="text-muted small d-block mb-1">← Volver al listado</Link>
            <h1>Solicitud #{solicitud.id}</h1>
          </div>
          <span className={`badge-estado badge-${solicitud.estado}`}>{solicitud.estado}</span>
        </div>

        <div className="detail-card mb-3">
          <div className="row g-3">
            <div className="col-md-6">
              <div className="detail-field">
                <span className="detail-label">Equipo</span>
                <span className="detail-value">{solicitud.equipo?.nombre ?? '—'}</span>
              </div>
            </div>
            <div className="col-md-6">
              <div className="detail-field">
                <span className="detail-label">Código inventario</span>
                <span className="detail-value">{solicitud.equipo?.codigoInventario ?? '—'}</span>
              </div>
            </div>
            <div className="col-md-6">
              <div className="detail-field">
                <span className="detail-label">Fecha de retiro</span>
                <span className="detail-value">{solicitud.fechaRetiro}</span>
              </div>
            </div>
            <div className="col-md-6">
              <div className="detail-field">
                <span className="detail-label">Fecha de devolución</span>
                <span className="detail-value">{solicitud.fechaDevolucion}</span>
              </div>
            </div>
            <div className="col-12">
              <div className="detail-field mb-0">
                <span className="detail-label">Motivo</span>
                <span className="detail-value">{solicitud.motivo}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="action-bar">
          {puedeEditar && (
            <Link to={`/solicitudes/${solicitud.id}/editar`} className="btn btn-primary btn-sm">
              Editar
            </Link>
          )}
          <AccionesSolicitud solicitud={solicitud} onActualizar={fetchDatos} />
        </div>

        <h2 className="mt-4 mb-3">Historial</h2>
        {historial.length === 0 ? (
          <div className="empty-state"><p>No hay historial registrado.</p></div>
        ) : (
          <div className="card">
            <table className="table mb-0">
              <thead>
                <tr>
                  <th>Fecha</th>
                  <th>Usuario</th>
                  <th>Acción</th>
                  <th>Estado nuevo</th>
                </tr>
              </thead>
              <tbody>
                {historial.map((item) => (
                  <tr key={item.id}>
                    <td>{new Date(item.fechaHora).toLocaleString()}</td>
                    <td>{item.usuario?.nombre ?? '—'}</td>
                    <td className="text-capitalize">{item.accion}</td>
                    <td>
                      <span className={`badge-estado badge-${parseEstado(item.valorNuevo)}`}>
                        {parseEstado(item.valorNuevo)}
                      </span>
                    </td>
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
