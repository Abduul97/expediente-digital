import { useNavigate } from 'react-router-dom';
import './NavBar.css';

interface NavBarProps {
  volverA?: string;
  volverLabel?: string;
}

export function NavBar({ volverA, volverLabel }: NavBarProps) {
  const navigate = useNavigate();

  return (
    <nav className="nav-bar">
      <button className="nav-btn home" onClick={() => navigate('/dashboard')}>
        🏠 Inicio
      </button>
      {volverA && (
        <button className="nav-btn volver" onClick={() => navigate(volverA)}>
          ← {volverLabel || 'Volver'}
        </button>
      )}
    </nav>
  );
}
