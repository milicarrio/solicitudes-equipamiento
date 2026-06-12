import { Link, NavLink, useNavigate } from 'react-router-dom'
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
    <nav className="navbar navbar-expand-md">
      <div className="container-fluid px-4">
        <Link to="/solicitudes" className="navbar-brand">
          Gestión de Equipos
        </Link>

        <button
          className="navbar-toggler"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#navMenu"
          aria-controls="navMenu"
          aria-expanded="false"
          aria-label="Toggle navigation"
        >
          <span className="navbar-toggler-icon" />
        </button>

        <div className="collapse navbar-collapse" id="navMenu">
          <ul className="navbar-nav me-auto gap-1">
            <li className="nav-item">
              <NavLink to="/solicitudes" className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>
                Solicitudes
              </NavLink>
            </li>
            <li className="nav-item">
              <NavLink to="/equipos" className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>
                Equipos
              </NavLink>
            </li>
            {esAdminOEncargado && (
              <li className="nav-item">
                <NavLink to="/admin" className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>
                  Panel Admin
                </NavLink>
              </li>
            )}
          </ul>

          <div className="d-flex align-items-center gap-3">
            <span className="navbar-user-name d-none d-md-inline">
              {usuario.nombre}
              <span className={`badge-rol badge-rol-${usuario.rol} ms-2`}>{usuario.rol}</span>
            </span>
            <button className="btn btn-outline-secondary btn-sm" onClick={handleLogout}>
              Cerrar sesión
            </button>
          </div>
        </div>
      </div>
    </nav>
  )
}
