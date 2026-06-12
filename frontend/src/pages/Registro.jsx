import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { registrar, login as loginService } from '../services/authService'

export default function Registro() {
  const { register, handleSubmit, watch, formState: { errors } } = useForm()
  const { login } = useAuth()
  const navigate = useNavigate()
  const [error, setError] = useState(null)
  const [cargando, setCargando] = useState(false)

  async function onSubmit({ confirmarPassword: _, ...datos }) {
    setError(null)
    setCargando(true)
    try {
      await registrar({ nombre: datos.nombre, email: datos.email, password: datos.password })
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
            <input
              id="password"
              type="password"
              className={`form-control${errors.password ? ' is-invalid' : ''}`}
              {...register('password', {
                required: 'La contraseña es obligatoria',
                minLength: { value: 6, message: 'Mínimo 6 caracteres' },
              })}
            />
            {errors.password && <div className="invalid-feedback">{errors.password.message}</div>}
          </div>

          <div className="mb-4">
            <label htmlFor="confirmarPassword" className="form-label">Repetir contraseña</label>
            <input
              id="confirmarPassword"
              type="password"
              className={`form-control${errors.confirmarPassword ? ' is-invalid' : ''}`}
              {...register('confirmarPassword', {
                required: 'Repetí la contraseña',
                validate: (val) => val === watch('password') || 'Las contraseñas no coinciden',
              })}
            />
            {errors.confirmarPassword && <div className="invalid-feedback">{errors.confirmarPassword.message}</div>}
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
