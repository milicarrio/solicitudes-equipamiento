import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { getSolicitudById, getHistorialSolicitud, cancelarSolicitud } from '../services/solicitudesService';

export default function DetalleSolicitud() {
  const { id } = useParams(); // Obtenemos el ID de la URL
  const navigate = useNavigate();
  
  const [solicitud, setSolicitud] = useState(null);
  const [historial, setHistorial] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [cancelando, setCancelando] = useState(false);

  useEffect(() => {
    const fetchDatos = async () => {
      try {
        setLoading(true);
        // Traemos la solicitud y el historial al mismo tiempo
        const [solicitudData, historialData] = await Promise.all([
          getSolicitudById(id),
          getHistorialSolicitud(id)
        ]);
        setSolicitud(solicitudData);
        setHistorial(historialData);
      } catch (err) {
        setError(err.response?.data?.message || 'Error al cargar el detalle de la solicitud');
      } finally {
        setLoading(false);
      }
    };

    fetchDatos();
  }, [id]);

  const handleCancelar = async () => {
    if (!window.confirm('¿Estás seguro de que deseas cancelar esta solicitud?')) return;
    
    try {
      setCancelando(true);
      await cancelarSolicitud(id);
      // Recargamos los datos para que se actualice el estado y el historial
      const [solicitudData, historialData] = await Promise.all([
        getSolicitudById(id),
        getHistorialSolicitud(id)
      ]);
      setSolicitud(solicitudData);
      setHistorial(historialData);
    } catch (err) {
      alert(err.response?.data?.message || 'Error al cancelar la solicitud');
    } finally {
      setCancelando(false);
    }
  };

  if (loading) return <p>Cargando detalle...</p>;
  if (error) return <p style={{ color: 'red' }}>{error}</p>;
  if (!solicitud) return <p>No se encontró la solicitud.</p>;

  const puedeCancelar = solicitud.estado === 'pendiente' || solicitud.estado === 'aprobada';
  const puedeEditar = solicitud.estado === 'pendiente';

  return (
    <div>
      <Link to="/solicitudes" style={{ marginBottom: '1rem', display: 'inline-block' }}>&larr; Volver al listado</Link>
      
      <h2>Detalle de Solicitud #{solicitud.id}</h2>
      <div style={{ border: '1px solid #ccc', padding: '1rem', marginBottom: '1rem', borderRadius: '5px' }}>
        <p><strong>Equipo:</strong> {solicitud.equipo?.nombre} (Inventario: {solicitud.equipo?.codigoInventario})</p>
        <p><strong>Estado:</strong> <span style={{ fontWeight: 'bold', textTransform: 'uppercase' }}>{solicitud.estado}</span></p>
        <p><strong>Fecha Retiro:</strong> {solicitud.fechaRetiro}</p>
        <p><strong>Fecha Devolución:</strong> {solicitud.fechaDevolucion}</p>
        <p><strong>Motivo:</strong> {solicitud.motivo}</p>
      </div>

      {puedeEditar && (
        <Link to={`/solicitudes/${solicitud.id}/editar`} style={{ display: 'inline-block', padding: '0.5rem 1rem', backgroundColor: '#007BFF', color: 'white', textDecoration: 'none', borderRadius: '4px', marginRight: '1rem', marginBottom: '2rem' }}>
          Editar Solicitud
        </Link>
      )}

      {puedeCancelar && (
        <button onClick={handleCancelar} disabled={cancelando} style={{ padding: '0.5rem 1rem', backgroundColor: 'red', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', marginBottom: '2rem' }}>
          {cancelando ? 'Cancelando...' : 'Cancelar Solicitud'}
        </button>
      )}

      <h3>Historial de Cambios</h3>
      {historial.length === 0 ? <p>No hay historial registrado.</p> : (
        <table style={{ width: '100%', borderCollapse: 'collapse', marginTop: '1rem' }}>
          <thead>
            <tr>
              <th style={{ border: '1px solid #ddd', padding: '8px' }}>Fecha</th>
              <th style={{ border: '1px solid #ddd', padding: '8px' }}>Usuario</th>
              <th style={{ border: '1px solid #ddd', padding: '8px' }}>Acción</th>
              <th style={{ border: '1px solid #ddd', padding: '8px' }}>Estado Nuevo</th>
            </tr>
          </thead>
          <tbody>
            {historial.map((item) => (
              <tr key={item.id}>
                <td style={{ border: '1px solid #ddd', padding: '8px' }}>{new Date(item.fechaHora).toLocaleString()}</td>
                <td style={{ border: '1px solid #ddd', padding: '8px' }}>{item.usuario?.nombre}</td>
                <td style={{ border: '1px solid #ddd', padding: '8px', textTransform: 'capitalize' }}>{item.accion}</td>
                <td style={{ border: '1px solid #ddd', padding: '8px', textTransform: 'capitalize' }}>{JSON.parse(item.valorNuevo)?.estado || item.valorNuevo}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
