import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getSolicitudes } from '../services/solicitudesService';

const ListaSolicitudes = () => {
  const [solicitudes, setSolicitudes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Estados para filtros y paginación
  const [estadoFiltro, setEstadoFiltro] = useState('');
  const [paginaActual, setPaginaActual] = useState(1);
  const [totalPaginas, setTotalPaginas] = useState(1);

  useEffect(() => {
    const fetchSolicitudes = async () => {
      try {
        setLoading(true);
        // Le pasamos los filtros a nuestro servicio
        const data = await getSolicitudes({ estado: estadoFiltro, page: paginaActual }); 
        setSolicitudes(data.solicitudes || []);
        setTotalPaginas(data.totalPaginas || 1);
      } catch (err) {
        setError(err.response?.data?.message || err.message || 'Error al cargar las solicitudes');
      } finally {
        setLoading(false);
      }
    };

    fetchSolicitudes();
  }, [estadoFiltro, paginaActual]); // Volver a ejecutar si cambia el filtro o la página

  if (loading) return <p>Cargando solicitudes...</p>;
  if (error) return <p style={{ color: 'red' }}>{error}</p>;

  return (
    <div>
      <h2>Mis Solicitudes</h2>
      <Link to="/solicitudes/nueva" style={{ display: 'block', marginBottom: '1rem' }}>+ Crear Solicitud</Link>

      {/* Filtro por estado */}
      <div style={{ marginBottom: '1rem' }}>
        <label htmlFor="estadoFiltro">Filtrar por estado: </label>
        <select 
          id="estadoFiltro" 
          value={estadoFiltro} 
          onChange={(e) => {
            setEstadoFiltro(e.target.value);
            setPaginaActual(1); // Resetear a la primera página si cambiamos el filtro
          }}
        >
          <option value="">Todos</option>
          <option value="pendiente">Pendiente</option>
          <option value="aprobada">Aprobada</option>
          <option value="rechazada">Rechazada</option>
          <option value="cancelada">Cancelada</option>
          <option value="devuelta">Devuelta</option>
        </select>
      </div>

      {solicitudes.length === 0 ? (
        <p>No se encontraron solicitudes.</p>
      ) : (
        <>
          <ul>
            {solicitudes.map((sol) => (
              <li key={sol.id}>
                <strong>Solicitud #{sol.id}</strong> - Estado: {sol.estado} 
                <Link to={`/solicitudes/${sol.id}`} style={{ marginLeft: '10px' }}>Ver Detalle</Link>
              </li>
            ))}
          </ul>

          {/* Controles de paginación */}
          {totalPaginas > 1 && (
            <div style={{ marginTop: '1rem' }}>
              <button 
                disabled={paginaActual === 1} 
                onClick={() => setPaginaActual(prev => prev - 1)}
              >
                Anterior
              </button>
              <span style={{ margin: '0 10px' }}>
                Página {paginaActual} de {totalPaginas}
              </span>
              <button 
                disabled={paginaActual === totalPaginas} 
                onClick={() => setPaginaActual(prev => prev + 1)}
              >
                Siguiente
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default ListaSolicitudes;
