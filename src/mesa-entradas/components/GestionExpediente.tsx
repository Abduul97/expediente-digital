import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../../auth';
import { useExpediente, expedientesService, EstadoBadge, TIPO_TRAMITE_CONFIG } from '../../expedientes';
import { AREAS_MUNICIPALES } from '../../types/areas';
import { VerDocumentoBtn } from '../../documentos';
import { NavBar } from '../../components/common';
import './GestionExpediente.css';

type AccionActiva = null | 'derivar' | 'observar';

export function GestionExpediente() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { usuario } = useAuth();
  const { expediente, isLoading, error, recargar } = useExpediente(id);
  
  const [accionActiva, setAccionActiva] = useState<AccionActiva>(null);
  const [areaDestino, setAreaDestino] = useState('');
  const [observacion, setObservacion] = useState('');
  const [procesando, setProcesando] = useState(false);
  const [mensajeExito, setMensajeExito] = useState('');

  if (isLoading) {
    return <div className="loading-state">Cargando expediente...</div>;
  }

  if (error || !expediente) {
    return (
      <div className="error-state">
        <p>{error || 'Expediente no encontrado'}</p>
        <button onClick={() => navigate('/mesa-entradas')}>Volver</button>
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

  const handleDerivar = async () => {
    if (!areaDestino || !observacion.trim() || !usuario) return;
    
    setProcesando(true);
    try {
      await expedientesService.derivar(
        expediente.id,
        areaDestino,
        observacion,
        `${usuario.nombre} ${usuario.apellido}`
      );
      setMensajeExito('Expediente derivado correctamente');
      setAccionActiva(null);
      setAreaDestino('');
      setObservacion('');
      recargar();
    } finally {
      setProcesando(false);
    }
  };

  const handleObservar = async () => {
    if (!observacion.trim() || !usuario) return;
    
    setProcesando(true);
    try {
      await expedientesService.observar(
        expediente.id,
        observacion,
        `${usuario.nombre} ${usuario.apellido}`
      );
      setMensajeExito('Observación enviada al ciudadano');
      setAccionActiva(null);
      setObservacion('');
      recargar();
    } finally {
      setProcesando(false);
    }
  };

  const puedeGestionar = expediente.estado === 'EN_REVISION';

  return (
    <div className="gestion-expediente">
      <NavBar volverA="/mesa-entradas" volverLabel="Volver a bandeja" />

      {mensajeExito && (
        <div className="mensaje-exito">
          ✓ {mensajeExito}
        </div>
      )}

      <div className="gestion-header">
        <div className="header-info">
          <span className="exp-numero">{expediente.numero}</span>
          <h2>{expediente.asunto}</h2>
          <span className="exp-tipo">
            {TIPO_TRAMITE_CONFIG[expediente.tipo_tramite].label}
          </span>
        </div>
        <EstadoBadge estado={expediente.estado} />
      </div>

      <div className="gestion-grid">
        <section className="gestion-section">
          <h3>Descripción del Trámite</h3>
          <p>{expediente.descripcion}</p>
        </section>

        <section className="gestion-section">
          <h3>Datos del Solicitante</h3>
          <dl className="datos-ciudadano">
            <dt>Nombre</dt>
            <dd>{expediente.ciudadano.nombre} {expediente.ciudadano.apellido}</dd>
            <dt>CUIL</dt>
            <dd>{expediente.ciudadano.cuil}</dd>
          </dl>
        </section>

        <section className="gestion-section">
          <h3>Documentación Adjunta</h3>
          {expediente.documentos.length === 0 ? (
            <p className="sin-docs">Sin documentos adjuntos</p>
          ) : (
            <ul className="docs-list">
              {expediente.documentos.map(doc => (
                <li key={doc.id}>
                  <span className="doc-icon">
                    {doc.tipo_mime?.startsWith('image/') ? '🖼️' : 
                     doc.tipo_mime === 'application/pdf' ? '📕' : '📄'}
                  </span>
                  <span className="doc-info">
                    <span className="doc-nombre">{doc.nombre_original || doc.nombre}</span>
                    <span className="doc-fecha">
                      {formatFechaHora(doc.fecha_carga)}
                      {doc.tamaño && ` · ${(doc.tamaño / 1024).toFixed(0)} KB`}
                    </span>
                  </span>
                  <VerDocumentoBtn
                    url={doc.url}
                    nombre={doc.nombre_original || doc.nombre}
                    tipoMime={doc.tipo_mime}
                    className="btn-doc"
                  />
                </li>
              ))}
            </ul>
          )}
        </section>

        {puedeGestionar && (
          <section className="gestion-section acciones-section">
            <h3>Acciones</h3>
            
            {accionActiva === null && (
              <div className="acciones-botones">
                <button 
                  className="btn-accion btn-derivar"
                  onClick={() => setAccionActiva('derivar')}
                >
                  Derivar a Área
                </button>
                <button 
                  className="btn-accion btn-observar"
                  onClick={() => setAccionActiva('observar')}
                >
                  Solicitar Corrección
                </button>
              </div>
            )}

            {accionActiva === 'derivar' && (
              <div className="accion-form">
                <h4>Derivar Expediente</h4>
                <div className="form-group">
                  <label>Área de destino</label>
                  <select 
                    value={areaDestino} 
                    onChange={e => setAreaDestino(e.target.value)}
                    disabled={procesando}
                  >
                    <option value="">Seleccionar área...</option>
                    {AREAS_MUNICIPALES.map(area => (
                      <option key={area.id} value={area.nombre}>
                        {area.nombre}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label>Observaciones para el área</label>
                  <textarea
                    value={observacion}
                    onChange={e => setObservacion(e.target.value)}
                    placeholder="Indicaciones o comentarios para el área destino..."
                    rows={3}
                    disabled={procesando}
                  />
                </div>
                <div className="form-actions">
                  <button 
                    className="btn-cancelar"
                    onClick={() => { setAccionActiva(null); setObservacion(''); setAreaDestino(''); }}
                    disabled={procesando}
                  >
                    Cancelar
                  </button>
                  <button 
                    className="btn-confirmar"
                    onClick={handleDerivar}
                    disabled={!areaDestino || !observacion.trim() || procesando}
                  >
                    {procesando ? 'Derivando...' : 'Confirmar Derivación'}
                  </button>
                </div>
              </div>
            )}

            {accionActiva === 'observar' && (
              <div className="accion-form">
                <h4>Solicitar Corrección al Ciudadano</h4>
                <p className="accion-descripcion">
                  El ciudadano recibirá una notificación y podrá realizar las correcciones solicitadas.
                </p>
                <div className="form-group">
                  <label>Detalle de la observación</label>
                  <textarea
                    value={observacion}
                    onChange={e => setObservacion(e.target.value)}
                    placeholder="Describa qué información o documentación falta o debe corregirse..."
                    rows={4}
                    disabled={procesando}
                  />
                </div>
                <div className="form-actions">
                  <button 
                    className="btn-cancelar"
                    onClick={() => { setAccionActiva(null); setObservacion(''); }}
                    disabled={procesando}
                  >
                    Cancelar
                  </button>
                  <button 
                    className="btn-confirmar btn-observar-confirmar"
                    onClick={handleObservar}
                    disabled={!observacion.trim() || procesando}
                  >
                    {procesando ? 'Enviando...' : 'Enviar Observación'}
                  </button>
                </div>
              </div>
            )}
          </section>
        )}

        <section className="gestion-section historial-section">
          <h3>Historial de Movimientos</h3>
          <div className="historial">
            {expediente.movimientos
              .slice()
              .reverse()
              .map(mov => (
                <div key={mov.id} className="historial-item">
                  <div className="historial-fecha">{formatFechaHora(mov.fecha)}</div>
                  <div className="historial-contenido">
                    <EstadoBadge estado={mov.estado_nuevo} />
                    <p className="historial-obs">{mov.observacion}</p>
                    <span className="historial-usuario">Por: {mov.usuario}</span>
                  </div>
                </div>
              ))}
          </div>
        </section>
      </div>
    </div>
  );
}
