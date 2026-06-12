import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { crearSolicitud } from '../services/solicitudesService';
import api from '../services/api'; // Necesitamos esto para traer los equipos

export default function FormularioSolicitud() {
  const navigate = useNavigate();
  const [equipos, setEquipos] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const [formData, setFormData] = useState({
    equipoId: '',
    fechaRetiro: '',
    fechaDevolucion: '',
    motivo: ''
  });

  // Cargar los equipos disponibles apenas entramos a la pantalla
  useEffect(() => {
    const fetchEquipos = async () => {
      try {
        // Pedimos solo los equipos que están 'disponibles'
        const { data } = await api.get('/equipos?estado=disponible');
        setEquipos(Array.isArray(data) ? data : data.equipos || []);
      } catch (err) {
        console.error('Error al cargar equipos:', err);
        setError('No se pudieron cargar los equipos disponibles.');
      }
    };
    fetchEquipos();
  }, []);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      await crearSolicitud(formData);
      navigate('/solicitudes'); // Si sale bien, lo mandamos de vuelta al listado
    } catch (err) {
      setError(err.response?.data?.error || err.response?.data?.message || 'Error al crear la solicitud');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <h2>Nueva Solicitud</h2>
      {error && <p style={{ color: 'red', marginBottom: '1rem' }}>{error}</p>}
      
      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem', maxWidth: '400px' }}>
        <div>
          <label htmlFor="equipoId">Equipo: </label>
          <select id="equipoId" name="equipoId" value={formData.equipoId} onChange={handleChange} required>
            <option value="">Seleccione un equipo</option>
            {equipos.map(eq => (
              <option key={eq.id} value={eq.id}>{eq.nombre}</option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="fechaRetiro">Fecha de Retiro: </label>
          <input type="date" id="fechaRetiro" name="fechaRetiro" value={formData.fechaRetiro} onChange={handleChange} required />
        </div>

        <div>
          <label htmlFor="fechaDevolucion">Fecha de Devolución: </label>
          <input type="date" id="fechaDevolucion" name="fechaDevolucion" value={formData.fechaDevolucion} onChange={handleChange} required />
        </div>

        <div>
          <label htmlFor="motivo">Motivo: </label>
          <textarea id="motivo" name="motivo" value={formData.motivo} onChange={handleChange} rows="4" required />
        </div>

        <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem' }}>
          <button type="submit" disabled={loading}>
            {loading ? 'Enviando...' : 'Crear Solicitud'}
          </button>
          <button type="button" onClick={() => navigate('/solicitudes')} disabled={loading}>
            Cancelar
          </button>
        </div>
      </form>
    </div>
  );
}
