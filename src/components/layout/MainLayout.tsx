import { Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../../auth';
import { NotificacionesDropdown } from '../../notificaciones';
import { QuickSearch } from '../../busqueda';
import './MainLayout.css';

const rolLabels: Record<string, string> = {
  CIUDADANO: 'Ciudadano',
  MESA_ENTRADAS: 'Mesa de Entradas',
  OPERADOR_AREA: 'Operador de Área',
  SUPERVISOR: 'Supervisor',
  ADMINISTRADOR: 'Administrador',
};

export function MainLayout() {
  const { usuario, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const mostrarBusqueda = usuario?.rol !== 'CIUDADANO';

  return (
    <div className="main-layout">
      <header className="main-header">
        <div className="header-brand">
          <h1>Expediente Digital</h1>
        </div>
        <div className="header-center">
          {mostrarBusqueda && <QuickSearch />}
        </div>
        <div className="header-user">
          {usuario?.rol === 'CIUDADANO' && <NotificacionesDropdown />}
          <span className="user-info">
            {usuario?.nombre} {usuario?.apellido}
            <span className="user-rol">{rolLabels[usuario?.rol || '']}</span>
          </span>
          <button onClick={handleLogout} className="btn-logout">
            Cerrar sesión
          </button>
        </div>
      </header>
      <main className="main-content">
        <Outlet />
      </main>
    </div>
  );
}
