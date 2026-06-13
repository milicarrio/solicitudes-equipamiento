import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { registrar, login as loginService } from '../services/authService'

const EyeIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" viewBox="0 0 16 16">
    <path d="M16 8s-3-5.5-8-5.5S0 8 0 8s3 5.5 8 5.5S16 8 16 8M1.173 8a13 13 0 0 1 1.66-2.043C4.12 4.668 5.88 3.5 8 3.5s3.879 1.168 5.168 2.457A13 13 0 0 1 14.828 8q-.086.13-.195.288c-.335.48-.83 1.12-1.465 1.755C11.879 11.332 10.119 12.5 8 12.5s-3.879-1.168-5.168-2.457A13 13 0 0 1 1.172 8z"/>
    <path d="M8 5.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5M4.5 8a3.5 3.5 0 1 1 7 0 3.5 3.5 0 0 1-7 0"/>
  </svg>
)

const EyeSlashIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" viewBox="0 0 16 16">
    <path d="M13.359 11.238C15.06 9.72 16 8 16 8s-3-5.5-8-5.5a7 7 0 0 0-2.79.588l.77.771A6 6 0 0 1 8 3.5c2.12 0 3.879 1.168 5.168 2.457A13 13 0 0 1 14.828 8q-.086.13-.195.288c-.335.48-.83 1.12-1.465 1.755q-.247.248-.517.486z"/>
    <path d="M11.297 9.176a3.5 3.5 0 0 0-4.474-4.474l.823.823a2.5 2.5 0 0 1 2.829 2.829zm-2.943 1.299.822.822a3.5 3.5 0 0 1-4.474-4.474l.823.823a2.5 2.5 0 0 0 2.829 2.829"/>
    <path d="M3.35 5.47q-.27.24-.518.487A13 13 0 0 0 1.172 8l.195.288c.335.48.83 1.12 1.465 1.755C4.121 11.332 5.881 12.5 8 12.5c.716 0 1.39-.133 2.02-.36l.77.772A7 7 0 0 1 8 13.5C3 13.5 0 8 0 8s.939-1.721 2.641-3.238l.708.709zm10.296 8.884-12-12 .708-.708 12 12z"/>
  </svg>
)

function TogglePassword({ visible, onClick }) {
  return (
    <button
      type="button"
      className="btn btn-link position-absolute top-50 end-0 translate-middle-y px-3"
      style={{ color: 'var(--color-text-muted)', zIndex: 5 }}
      onClick={onClick}
      aria-label={visible ? 'Ocultar contraseña' : 'Mostrar contraseña'}
      tabIndex={-1}
    >
      {visible ? <EyeSlashIcon /> : <EyeIcon />}
    </button>
  )
}

export default function Registro() {
  const { register, handleSubmit, watch, formState: { errors } } = useForm()
  const { login } = useAuth()
  const navigate = useNavigate()
  const [error, setError] = useState(null)
  const [cargando, setCargando] = useState(false)
  const [mostrarPassword, setMostrarPassword] = useState(false)
  const [mostrarConfirmar, setMostrarConfirmar] = useState(false)

  async function onSubmit(datos) {
    setError(null)
    setCargando(true)
    try {
      await registrar({ nombre: datos.nombre, email: datos.email, password: datos.password, confirmarPassword: datos.confirmarPassword })
      const { token, usuario } = await loginService(datos.email, datos.password)
      login(token, usuario)
      navigate('/solicitudes')
    } catch (err) {
      console.error('Detalle del error al registrar:', err)
      setError(err.response?.data?.error || err.response?.data?.message || err.message || 'Error al registrarse')
    } finally {
      setCargando(false)
    }
  }

  return (
    <div className="auth-wrapper">
      <div className="auth-card">
        <h1 className="auth-title">Crear cuenta</h1>

        <form onSubmit={handleSubmit(onSubmit)} noValidate>
          <div className="mb-3">
            <label htmlFor="nombre" className="form-label">Nombre</label>
            <input
              id="nombre"
              type="text"
              className={`form-control${errors.nombre ? ' is-invalid' : ''}`}
              {...register('nombre', { required: 'El nombre es obligatorio' })}
            />
            {errors.nombre && <div className="invalid-feedback">{errors.nombre.message}</div>}
          </div>

          <div className="mb-3">
            <label htmlFor="email" className="form-label">Email</label>
            <input
              id="email"
              type="email"
              className={`form-control${errors.email ? ' is-invalid' : ''}`}
              {...register('email', {
                required: 'El email es obligatorio',
                pattern: { value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: 'Email inválido' },
              })}
            />
            {errors.email && <div className="invalid-feedback">{errors.email.message}</div>}
          </div>

          <div className="mb-3">
            <label htmlFor="password" className="form-label">Contraseña</label>
            <div className="position-relative">
              <input
                id="password"
                type={mostrarPassword ? 'text' : 'password'}
                className={`form-control pe-5${errors.password ? ' is-invalid' : ''}`}
                {...register('password', {
                  required: 'La contraseña es obligatoria',
                  minLength: { value: 6, message: 'Mínimo 6 caracteres' },
                })}
              />
              <TogglePassword visible={mostrarPassword} onClick={() => setMostrarPassword(v => !v)} />
              {errors.password && <div className="invalid-feedback">{errors.password.message}</div>}
            </div>
          </div>

          <div className="mb-4">
            <label htmlFor="confirmarPassword" className="form-label">Repetir contraseña</label>
            <div className="position-relative">
              <input
                id="confirmarPassword"
                type={mostrarConfirmar ? 'text' : 'password'}
                className={`form-control pe-5${errors.confirmarPassword ? ' is-invalid' : ''}`}
                {...register('confirmarPassword', {
                  required: 'Repetí la contraseña',
                  validate: (val) => val === watch('password') || 'Las contraseñas no coinciden',
                })}
              />
              <TogglePassword visible={mostrarConfirmar} onClick={() => setMostrarConfirmar(v => !v)} />
              {errors.confirmarPassword && <div className="invalid-feedback">{errors.confirmarPassword.message}</div>}
            </div>
          </div>

          {error && <div className="alert alert-danger py-2 mb-3">{error}</div>}

          <button type="submit" className="btn btn-primary w-100" disabled={cargando}>
            {cargando ? 'Registrando...' : 'Registrarse'}
          </button>
        </form>

        <p className="auth-footer">
          ¿Ya tenés cuenta? <Link to="/login">Iniciá sesión</Link>
        </p>
      </div>
    </div>
  )
}
