import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../auth';
import { useNotificaciones } from '../hooks/useNotificaciones';
import { NOTIFICACION_CONFIG } from '../types';
import { NavBar } from '../../components/common';
import './NotificacionesPage.css';

export function NotificacionesPage() {
  const { usuario } = useAuth();
  const navigate = useNavigate();
  const { 
    notificaciones, 
    noLeidas,
    isLoading, 
    marcarLeida, 
    marcarTodasLeidas 
  } = useNotificaciones(usuario?.cuil);

  const handleClick = async (notif: typeof notificaciones[0]) => {
    if (!notif.leida) {
      await marcarLeida(notif.id);
    }
    navigate(`/expedientes/${notif.expediente_id}`);
  };

  const formatFecha = (fecha: string) => {
    return new Date(fecha).toLocaleString('es-AR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  if (isLoading) {
    return <div className="loading-state">Cargando notificaciones...</div>;
  }

  return (
    <div className="notificaciones-page">
      <NavBar />
      <div className="page-header">
        <div>
          <h2>Notificaciones</h2>
          {noLeidas > 0 && (
            <span className="no-leidas-count">{noLeidas} sin leer</span>
          )}
        </div>
        {noLeidas > 0 && (
          <button className="btn-marcar-todas" onClick={marcarTodasLeidas}>
            Marcar todas como leídas
          </button>
        )}
      </div>

      {notificaciones.length === 0 ? (
        <div className="empty-state">
          <p>No tenés notificaciones</p>
        </div>
      ) : (
        <div className="notificaciones-lista">
          {notificaciones.map(notif => {
            const config = NOTIFICACION_CONFIG[notif.tipo];
            return (
              <div 
                key={notif.id}
                className={`notificacion-card ${!notif.leida ? 'no-leida' : ''}`}
                onClick={() => handleClick(notif)}
              >
                <div className="notif-icono" style={{ backgroundColor: config.color }}>
                  {config.icono}
                </div>
                <div className="notif-body">
                  <div className="notif-titulo">{notif.titulo}</div>
                  <div className="notif-mensaje">{notif.mensaje}</div>
                  <div className="notif-meta">
                    <span className="notif-expediente">{notif.expediente_numero}</span>
                    <span className="notif-fecha">{formatFecha(notif.fecha)}</span>
                  </div>
                </div>
                {!notif.leida && <div className="notif-indicador" />}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
