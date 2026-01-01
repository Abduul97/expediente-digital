import { useNavigate } from 'react-router-dom';

export function SinAcceso() {
  const navigate = useNavigate();

  return (
    <div style={{ textAlign: 'center', padding: '3rem' }}>
      <h2>Acceso Denegado</h2>
      <p>No tenés permisos para acceder a esta sección.</p>
      <button
        onClick={() => navigate('/dashboard')}
        style={{
          background: '#1e3a5f',
          color: 'white',
          border: 'none',
          padding: '0.75rem 1.5rem',
          borderRadius: '4px',
          cursor: 'pointer',
          marginTop: '1rem',
        }}
      >
        Volver al inicio
      </button>
    </div>
  );
}
