import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './LoginForm.css';

export function LoginForm() {
  const [cuil, setCuil] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const { login, isLoading } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');

    try {
      await login({ cuil, password });
      navigate('/dashboard');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al iniciar sesión');
    }
  };

  return (
    <div className="login-container">
      <form className="login-form" onSubmit={handleSubmit}>
        <h1>Expediente Digital</h1>
        <p className="login-subtitle">Sistema de Gestión Municipal</p>

        {error && <div className="login-error">{error}</div>}

        <div className="form-group">
          <label htmlFor="cuil">CUIL</label>
          <input
            id="cuil"
            type="text"
            value={cuil}
            onChange={e => setCuil(e.target.value)}
            placeholder="20304050607"
            required
            disabled={isLoading}
          />
        </div>

        <div className="form-group">
          <label htmlFor="password">Contraseña</label>
          <input
            id="password"
            type="password"
            value={password}
            onChange={e => setPassword(e.target.value)}
            required
            disabled={isLoading}
          />
        </div>

        <button type="submit" disabled={isLoading}>
          {isLoading ? 'Ingresando...' : 'Ingresar'}
        </button>

        <div className="login-mock-info">
          <p><strong>Usuarios de prueba:</strong></p>
          <ul>
            <li>Ciudadano: 20304050607 / 123456</li>
            <li>Mesa Entradas: 20112233445 / 123456</li>
            <li>Operador: 20556677889 / 123456</li>
            <li>Admin: 20998877665 / admin123</li>
          </ul>
        </div>
      </form>
    </div>
  );
}
