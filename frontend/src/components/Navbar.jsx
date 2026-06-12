import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function Navbar() {
  const { usuario, logout } = useAuth()
  const navigate = useNavigate()

  function handleLogout() {
    logout()
    navigate('/login')
  }

  if (!usuario) return null

  const esAdminOEncargado = usuario.rol === 'admin' || usuario.rol === 'encargado'

  return (
    <nav style={{ background: '#333', color: '#fff', padding: '0.75rem 1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
      <div style={{ display: 'flex', gap: '1.5rem', alignItems: 'center' }}>
        <Link to="/solicitudes" style={linkStyle}>Solicitudes</Link>
        <Link to="/equipos" style={linkStyle}>Equipos</Link>
        {esAdminOEncargado && <Link to="/admin" style={linkStyle}>Panel Admin</Link>}
      </div>
      <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
        <span style={{ fontSize: '0.9rem' }}>{usuario.nombre} ({usuario.rol})</span>
        <button onClick={handleLogout} style={btnStyle}>Cerrar sesión</button>
      </div>
    </nav>
  )
}

const linkStyle = { color: '#fff', textDecoration: 'none', fontWeight: '500' }
const btnStyle = { background: '#dc3545', color: '#fff', border: 'none', padding: '0.35rem 0.8rem', borderRadius: '4px', cursor: 'pointer' }
