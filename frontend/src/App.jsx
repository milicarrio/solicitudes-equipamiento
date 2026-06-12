import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import ProtectedRoute from './components/ProtectedRoute'
import Navbar from './components/Navbar'

import Login from './pages/Login'
import Registro from './pages/Registro'
import ListaSolicitudes from './pages/ListaSolicitudes'
import DetalleSolicitud from './pages/DetalleSolicitud'
import FormularioSolicitud from './pages/FormularioSolicitud'
import EditarSolicitud from './pages/EditarSolicitud'
import ListaEquipos from './pages/ListaEquipos'
import PanelAdmin from './pages/PanelAdmin'
import NotFound from './pages/NotFound'

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Navbar />
        <Routes>
          {/* Públicas */}
          <Route path="/login" element={<Login />} />
          <Route path="/registro" element={<Registro />} />

          {/* Protegidas — cualquier usuario logueado */}
          <Route
            path="/solicitudes"
            element={
              <ProtectedRoute>
                <ListaSolicitudes />
              </ProtectedRoute>
            }
          />
          <Route
            path="/solicitudes/nueva"
            element={
              <ProtectedRoute>
                <FormularioSolicitud />
              </ProtectedRoute>
            }
          />
          <Route
            path="/solicitudes/:id"
            element={
              <ProtectedRoute>
                <DetalleSolicitud />
              </ProtectedRoute>
            }
          />
          <Route
            path="/solicitudes/:id/editar"
            element={
              <ProtectedRoute>
                <EditarSolicitud />
              </ProtectedRoute>
            }
          />
          <Route
            path="/equipos"
            element={
              <ProtectedRoute>
                <ListaEquipos />
              </ProtectedRoute>
            }
          />

          {/* Protegida — solo admin/encargado */}
          <Route
            path="/admin"
            element={
              <ProtectedRoute roles={['admin', 'encargado']}>
                <PanelAdmin />
              </ProtectedRoute>
            }
          />

          {/* Raíz redirige al listado */}
          <Route path="/" element={<Navigate to="/solicitudes" replace />} />

          {/* 404 */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}
