import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../auth';
import { useExpedientes } from '../hooks/useExpedientes';
import { EstadoBadge } from './EstadoBadge';
import { TIPO_TRAMITE_CONFIG } from '../types';
import { NavBar } from '../../components/common';
import './ExpedientesList.css';

export function ExpedientesList() {
  const { usuario } = useAuth();
  const navigate = useNavigate();
  const { expedientes, isLoading, error } = useExpedientes({ 
    cuil: usuario?.rol === 'CIUDADANO' ? usuario.cuil : undefined 
  });

  if (isLoading) {
    return <div className="loading-state">Cargando expedientes...</div>;
  }

  if (error) {
    return <div className="error-state">{error}</div>;
  }

  const formatFecha = (fecha: string) => {
    return new Date(fecha).toLocaleDateString('es-AR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    });
  };

  return (
    <div className="expedientes-list">
      <NavBar />
      <div className="list-header">
        <h2>Mis Trámites</h2>
        {usuario?.rol === 'CIUDADANO' && (
          <button 
            className="btn-nuevo"
            onClick={() => navigate('/expedientes/nuevo')}
          >
            + Nuevo Trámite
          </button>
        )}
      </div>

      {expedientes.length === 0 ? (
        <div className="empty-state">
          <p>No tenés trámites registrados.</p>
          {usuario?.rol === 'CIUDADANO' && (
            <button 
              className="btn-nuevo"
              onClick={() => navigate('/expedientes/nuevo')}
            >
              Iniciar mi primer trámite
            </button>
          )}
        </div>
      ) : (
        <div className="expedientes-table-container">
          <table className="expedientes-table">
            <thead>
              <tr>
                <th>Número</th>
                <th>Tipo</th>
                <th>Asunto</th>
                <th>Estado</th>
                <th>Fecha Inicio</th>
                <th>Última Actualización</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {expedientes.map(exp => (
                <tr key={exp.id}>
                  <td className="col-numero">{exp.numero}</td>
                  <td>{TIPO_TRAMITE_CONFIG[exp.tipo_tramite].label}</td>
                  <td className="col-asunto">{exp.asunto}</td>
                  <td><EstadoBadge estado={exp.estado} /></td>
                  <td>{formatFecha(exp.fecha_inicio)}</td>
                  <td>{formatFecha(exp.fecha_actualizacion)}</td>
                  <td>
                    <button 
                      className="btn-ver"
                      onClick={() => navigate(`/expedientes/${exp.id}`)}
                    >
                      Ver
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
