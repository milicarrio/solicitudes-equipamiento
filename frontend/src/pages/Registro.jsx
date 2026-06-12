import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { registrar, login as loginService } from '../services/authService'

export default function Registro() {
  const { register, handleSubmit, formState: { errors } } = useForm()
  const { login } = useAuth()
  const navigate = useNavigate()
  const [error, setError] = useState(null)
  const [cargando, setCargando] = useState(false)

  async function onSubmit(datos) {
    setError(null)
    setCargando(true)
    try {
      await registrar({ nombre: datos.nombre, email: datos.email, password: datos.password })
      // El registro no devuelve token, hacemos login automático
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
    <div>
      <h1>Crear cuenta</h1>

      <form onSubmit={handleSubmit(onSubmit)} noValidate>
        <div>
          <label htmlFor="nombre">Nombre</label>
          <input
            id="nombre"
            type="text"
            {...register('nombre', {
              required: 'El nombre es obligatorio',
            })}
          />
          {errors.nombre && <p>{errors.nombre.message}</p>}
        </div>

        <div>
          <label htmlFor="email">Email</label>
          <input
            id="email"
            type="email"
            {...register('email', {
              required: 'El email es obligatorio',
              pattern: {
                value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                message: 'El email no tiene un formato válido',
              },
            })}
          />
          {errors.email && <p>{errors.email.message}</p>}
        </div>

        <div>
          <label htmlFor="password">Contraseña</label>
          <input
            id="password"
            type="password"
            {...register('password', {
              required: 'La contraseña es obligatoria',
              minLength: {
                value: 6,
                message: 'La contraseña debe tener al menos 6 caracteres',
              },
            })}
          />
          {errors.password && <p>{errors.password.message}</p>}
        </div>

        {error && <p>{error}</p>}

        <button type="submit" disabled={cargando}>
          {cargando ? 'Registrando...' : 'Registrarse'}
        </button>
      </form>

      <p>
        ¿Ya tenés cuenta? <Link to="/login">Iniciá sesión</Link>
      </p>
    </div>
  )
}
