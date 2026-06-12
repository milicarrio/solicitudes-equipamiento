import { useEffect, useState, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import { getSolicitudById, getHistorialSolicitud } from '../services/solicitudesService';
import AccionesSolicitud from '../components/AccionesSolicitud';

export default function DetalleSolicitud() {
  const { id } = useParams();

  const [solicitud, setSolicitud] = useState(null);
  const [historial, setHistorial] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchDatos = useCallback(async () => {
    try {
      setLoading(true);
      const [solicitudData, historialData] = await Promise.all([
        getSolicitudById(id),
        getHistorialSolicitud(id),
      ]);
      setSolicitud(solicitudData);
      setHistorial(historialData);
    } catch (err) {
      setError(err.response?.data?.message || 'Error al cargar el detalle de la solicitud');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchDatos();
  }, [fetchDatos]);

  if (loading) return <p>Cargando detalle...</p>;
  if (error) return <p style={{ color: 'red' }}>{error}</p>;
  if (!solicitud) return <p>No se encontró la solicitud.</p>;

  const puedeEditar = solicitud.estado === 'pendiente';

  return (
    <div style={{ padding: '1.5rem', maxWidth: '800px', margin: '0 auto' }}>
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
        <Link
          to={`/solicitudes/${solicitud.id}/editar`}
          style={{ display: 'inline-block', padding: '0.5rem 1rem', backgroundColor: '#007BFF', color: 'white', textDecoration: 'none', borderRadius: '4px', marginBottom: '1rem' }}
        >
          Editar Solicitud
        </Link>
      )}

      <AccionesSolicitud solicitud={solicitud} onActualizar={fetchDatos} />

      <h3 style={{ marginTop: '2rem' }}>Historial de Cambios</h3>
      {historial.length === 0 ? <p>No hay historial registrado.</p> : (
        <table style={{ width: '100%', borderCollapse: 'collapse', marginTop: '1rem' }}>
          <thead>
            <tr>
              <th style={th}>Fecha</th>
              <th style={th}>Usuario</th>
              <th style={th}>Acción</th>
              <th style={th}>Estado Nuevo</th>
            </tr>
          </thead>
          <tbody>
            {historial.map((item) => (
              <tr key={item.id}>
                <td style={td}>{new Date(item.fechaHora).toLocaleString()}</td>
                <td style={td}>{item.usuario?.nombre}</td>
                <td style={{ ...td, textTransform: 'capitalize' }}>{item.accion}</td>
                <td style={{ ...td, textTransform: 'capitalize' }}>
                  {(() => { try { return JSON.parse(item.valorNuevo)?.estado } catch { return item.valorNuevo } })()}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

const th = { border: '1px solid #ddd', padding: '8px', textAlign: 'left' }
const td = { border: '1px solid #ddd', padding: '8px' }
