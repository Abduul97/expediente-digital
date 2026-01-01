import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../auth';
import { useNotificaciones } from '../hooks/useNotificaciones';
import { NOTIFICACION_CONFIG } from '../types';
import './NotificacionesDropdown.css';

export function NotificacionesDropdown() {
  const { usuario } = useAuth();
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  
  const { 
    notificaciones, 
    noLeidas, 
    isLoading, 
    marcarLeida, 
    marcarTodasLeidas 
  } = useNotificaciones(usuario?.cuil);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleNotificacionClick = async (notif: typeof notificaciones[0]) => {
    if (!notif.leida) {
      await marcarLeida(notif.id);
    }
    setIsOpen(false);
    navigate(`/expedientes/${notif.expediente_id}`);
  };

  const formatFecha = (fecha: string) => {
    const date = new Date(fecha);
    const ahora = new Date();
    const diffMs = ahora.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHoras = Math.floor(diffMs / 3600000);
    const diffDias = Math.floor(diffMs / 86400000);

    if (diffMins < 60) return `Hace ${diffMins} min`;
    if (diffHoras < 24) return `Hace ${diffHoras}h`;
    if (diffDias < 7) return `Hace ${diffDias}d`;
    return date.toLocaleDateString('es-AR');
  };

  return (
    <div className="notificaciones-dropdown" ref={dropdownRef}>
      <button 
        className="notif-trigger"
        onClick={() => setIsOpen(!isOpen)}
        aria-label="Notificaciones"
      >
        <span className="notif-icon">🔔</span>
        {noLeidas > 0 && (
          <span className="notif-badge">{noLeidas > 9 ? '9+' : noLeidas}</span>
        )}
      </button>

      {isOpen && (
        <div className="notif-panel">
          <div className="notif-header">
            <h3>Notificaciones</h3>
            {noLeidas > 0 && (
              <button className="btn-marcar-todas" onClick={marcarTodasLeidas}>
                Marcar todas como leídas
              </button>
            )}
          </div>

          <div className="notif-list">
            {isLoading ? (
              <div className="notif-empty">Cargando...</div>
            ) : notificaciones.length === 0 ? (
              <div className="notif-empty">No tenés notificaciones</div>
            ) : (
              notificaciones.slice(0, 10).map(notif => {
                const config = NOTIFICACION_CONFIG[notif.tipo];
                return (
                  <div 
                    key={notif.id}
                    className={`notif-item ${!notif.leida ? 'no-leida' : ''}`}
                    onClick={() => handleNotificacionClick(notif)}
                  >
                    <span className="notif-item-icon" style={{ backgroundColor: config.color }}>
                      {config.icono}
                    </span>
                    <div className="notif-item-content">
                      <div className="notif-item-titulo">{notif.titulo}</div>
                      <div className="notif-item-mensaje">{notif.mensaje}</div>
                      <div className="notif-item-meta">
                        <span className="notif-exp">{notif.expediente_numero}</span>
                        <span className="notif-fecha">{formatFecha(notif.fecha)}</span>
                      </div>
                    </div>
                    {!notif.leida && <span className="notif-dot" />}
                  </div>
                );
              })
            )}
          </div>

          {notificaciones.length > 0 && (
            <div className="notif-footer">
              <button onClick={() => { setIsOpen(false); navigate('/notificaciones'); }}>
                Ver todas las notificaciones
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
