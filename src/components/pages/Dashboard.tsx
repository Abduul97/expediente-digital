import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../auth';
import './Dashboard.css';

export function Dashboard() {
  const { usuario } = useAuth();
  const navigate = useNavigate();

  return (
    <div className="dashboard">
      <h2>Bienvenido, {usuario?.nombre}</h2>
      <p className="dashboard-intro">
        Sistema de gestión de expedientes municipales.
      </p>
      
      <div className="dashboard-cards">
        {usuario?.rol === 'CIUDADANO' && (
          <>
            <DashboardCard
              titulo="Mis Trámites"
              descripcion="Ver el estado de tus trámites iniciados"
              accion="Ver trámites"
              onClick={() => navigate('/expedientes')}
            />
            <DashboardCard
              titulo="Nuevo Trámite"
              descripcion="Iniciar un nuevo trámite municipal"
              accion="Iniciar"
              onClick={() => navigate('/expedientes/nuevo')}
            />
          </>
        )}
        
        {usuario?.rol === 'MESA_ENTRADAS' && (
          <>
            <DashboardCard
              titulo="Bandeja de Entrada"
              descripcion="Trámites pendientes de revisión"
              accion="Ver bandeja"
              contador={5}
              onClick={() => navigate('/mesa-entradas')}
            />
            <DashboardCard
              titulo="En Revisión"
              descripcion="Trámites que estás gestionando"
              accion="Ver en revisión"
              onClick={() => navigate('/mesa-entradas')}
            />
          </>
        )}
        
        {usuario?.rol === 'OPERADOR_AREA' && (
          <>
            <DashboardCard
              titulo="Expedientes Derivados"
              descripcion="Expedientes pendientes de tomar"
              accion="Ver derivados"
              contador={3}
              onClick={() => navigate('/operador')}
            />
            <DashboardCard
              titulo="En Proceso"
              descripcion="Expedientes que estás gestionando"
              accion="Ver en proceso"
              onClick={() => navigate('/operador')}
            />
          </>
        )}
        
        {usuario?.rol === 'ADMINISTRADOR' && (
          <>
            <DashboardCard
              titulo="📊 Reportes"
              descripcion="Dashboard de métricas y rendimiento"
              accion="Ver métricas"
              onClick={() => navigate('/reportes')}
              destacado
            />
            <DashboardCard
              titulo="Mesa de Entradas"
              descripcion="Gestionar trámites entrantes"
              accion="Ir a Mesa"
              onClick={() => navigate('/mesa-entradas')}
            />
            <DashboardCard
              titulo="Áreas"
              descripcion="Ver expedientes por área"
              accion="Ver áreas"
              onClick={() => navigate('/operador')}
            />
            <DashboardCard
              titulo="Auditoría"
              descripcion="Registro de acciones del sistema"
              accion="Ver registros"
              onClick={() => navigate('/auditoria')}
            />
          </>
        )}
      </div>
    </div>
  );
}

interface DashboardCardProps {
  titulo: string;
  descripcion: string;
  accion: string;
  contador?: number;
  destacado?: boolean;
  onClick?: () => void;
}

function DashboardCard({ titulo, descripcion, accion, contador, destacado, onClick }: DashboardCardProps) {
  return (
    <div className={`dashboard-card ${destacado ? 'destacado' : ''}`}>
      <div className="card-header">
        <h3>{titulo}</h3>
        {contador !== undefined && <span className="card-badge">{contador}</span>}
      </div>
      <p>{descripcion}</p>
      <button className="card-action" onClick={onClick}>{accion}</button>
    </div>
  );
}
