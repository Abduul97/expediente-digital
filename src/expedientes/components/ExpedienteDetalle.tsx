import { useParams, useNavigate } from 'react-router-dom';
import { useExpediente } from '../hooks/useExpedientes';
import { EstadoBadge } from './EstadoBadge';
import { HistorialMovimientos } from './HistorialMovimientos';
import { TIPO_TRAMITE_CONFIG } from '../types';
import { VerDocumentoBtn } from '../../documentos';
import { NavBar } from '../../components/common';
import './ExpedienteDetalle.css';

export function ExpedienteDetalle() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { expediente, isLoading, error } = useExpediente(id);

  if (isLoading) {
    return <div className="loading-state">Cargando expediente...</div>;
  }

  if (error || !expediente) {
    return (
      <div className="error-state">
        <p>{error || 'Expediente no encontrado'}</p>
        <button onClick={() => navigate('/expedientes')}>Volver</button>
      </div>
    );
  }

  const formatFechaHora = (fecha: string) => {
    return new Date(fecha).toLocaleString('es-AR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <div className="expediente-detalle">
      <NavBar volverA="/expedientes" volverLabel="Volver a mis trámites" />

      <div className="detalle-header">
        <div className="header-info">
          <span className="exp-numero">{expediente.numero}</span>
          <h2>{expediente.asunto}</h2>
          <span className="exp-tipo">
            {TIPO_TRAMITE_CONFIG[expediente.tipo_tramite].label}
          </span>
        </div>
        <EstadoBadge estado={expediente.estado} />
      </div>

      <div className="detalle-grid">
        <section className="detalle-section">
          <h3>Descripción</h3>
          <p>{expediente.descripcion}</p>
        </section>

        <section className="detalle-section">
          <h3>Información</h3>
          <dl className="info-list">
            <dt>Fecha de inicio</dt>
            <dd>{formatFechaHora(expediente.fecha_inicio)}</dd>
            <dt>Última actualización</dt>
            <dd>{formatFechaHora(expediente.fecha_actualizacion)}</dd>
            {expediente.area_actual && (
              <>
                <dt>Área actual</dt>
                <dd>{expediente.area_actual}</dd>
              </>
            )}
          </dl>
        </section>

        <section className="detalle-section">
          <h3>Documentos ({expediente.documentos.length})</h3>
          {expediente.documentos.length === 0 ? (
            <p className="empty-docs">Sin documentos adjuntos</p>
          ) : (
            <ul className="docs-list">
              {expediente.documentos.map(doc => (
                <li key={doc.id}>
                  <span className="doc-icon">
                    {doc.tipo_mime?.startsWith('image/') ? '🖼️' : 
                     doc.tipo_mime === 'application/pdf' ? '📕' : '📄'}
                  </span>
                  <span className="doc-nombre">{doc.nombre_original || doc.nombre}</span>
                  <span className="doc-fecha">
                    {formatFechaHora(doc.fecha_carga)}
                    {doc.tamaño && ` · ${(doc.tamaño / 1024).toFixed(0)} KB`}
                  </span>
                  <VerDocumentoBtn
                    url={doc.url}
                    nombre={doc.nombre_original || doc.nombre}
                    tipoMime={doc.tipo_mime}
                    className="btn-ver-doc"
                  />
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="detalle-section timeline-section">
          <h3>Historial de Movimientos</h3>
          <HistorialMovimientos movimientos={expediente.movimientos} />
        </section>
      </div>
    </div>
  );
}
