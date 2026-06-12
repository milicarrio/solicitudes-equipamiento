import { useState, useEffect } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { getSolicitudById, editarSolicitud } from '../services/solicitudesService';

export default function EditarSolicitud() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState(null);

  const [formData, setFormData] = useState({
    fechaRetiro: '',
    fechaDevolucion: '',
    motivo: ''
  });

  useEffect(() => {
    const fetchSolicitud = async () => {
      try {
        const data = await getSolicitudById(id);
        if (data.estado !== 'pendiente') {
          setError('Solo se pueden editar solicitudes pendientes.');
        } else {
          setFormData({
            fechaRetiro: data.fechaRetiro,
            fechaDevolucion: data.fechaDevolucion,
            motivo: data.motivo
          });
        }
      } catch (err) {
        setError('Error al cargar la solicitud');
      } finally {
        setLoading(false);
      }
    };
    fetchSolicitud();
  }, [id]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setGuardando(true);
    setError(null);

    try {
      await editarSolicitud(id, formData);
      navigate(`/solicitudes/${id}`); // Lo devolvemos al detalle para ver los cambios
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Error al editar');
    } finally {
      setGuardando(false);
    }
  };

  if (loading) return <p>Cargando datos...</p>;

  return (
    <div>
      <Link to={`/solicitudes/${id}`} style={{ marginBottom: '1rem', display: 'inline-block' }}>&larr; Volver al detalle</Link>
      <h2>Editar Solicitud #{id}</h2>
      {error && <p style={{ color: 'red' }}>{error}</p>}

      {!error && (
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem', maxWidth: '400px' }}>
          <label>Fecha de Retiro: <input type="date" name="fechaRetiro" value={formData.fechaRetiro} onChange={handleChange} required /></label>
          <label>Fecha de Devolución: <input type="date" name="fechaDevolucion" value={formData.fechaDevolucion} onChange={handleChange} required /></label>
          <label>Motivo: <textarea name="motivo" value={formData.motivo} onChange={handleChange} rows="4" required /></label>
          <button type="submit" disabled={guardando}>{guardando ? 'Guardando...' : 'Guardar Cambios'}</button>
        </form>
      )}
    </div>
  );
}